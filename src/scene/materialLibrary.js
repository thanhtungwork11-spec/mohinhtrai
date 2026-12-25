import * as THREE from 'three';

/**
 * 5SS × UET Official Daytime Brand Palette
 * Harmonized with public/assets/5ss-brand-keyvisual.jpg
 */
export const PALETTE = {
  iceWhite: '#f6f9fd',
  pureWhite: '#ffffff',
  softSilver: '#e3ebf5',
  cobaltDeep: '#0a2f7a',
  cobaltMid: '#1346a8',
  cobaltDark: '#071f52',
  iceCyan: '#29b6f6',
  skyCyan: '#7dd3fc',
  cyanPale: '#e0f2fe',
  goldStar: '#f5b700',
  goldBright: '#ffc82c',
  slateDark: '#1e293b',
  slateMid: '#475569',
  aluminum: '#d7e0ea',
  steelGalv: '#b8c4d0',
  sandbagTan: '#b89b72',
  turfBase: '#4c7c45',
  trackTerracotta: '#a25042',
  woodNatural: '#c89e6e'
};

/**
 * Create a Three.js CanvasTexture with proper colorSpace and anisotropy.
 */
export function createCanvasTexture(
  width,
  height,
  drawFn,
  {
    srgb = true,
    anisotropy = 8,
    repeatX = 1,
    repeatY = 1,
    wrap = THREE.ClampToEdgeWrapping
  } = {}
) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  drawFn(ctx, width, height);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = anisotropy;
  tex.wrapS = wrap;
  tex.wrapT = wrap;
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

/**
 * Procedural fine fabric weave bump map (grayscale data texture -> NoColorSpace).
 */
function createFabricBumpMap(repeatX = 10, repeatY = 10) {
  return createCanvasTexture(
    128,
    128,
    (ctx, w, h) => {
      ctx.fillStyle = '#808080';
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 4) {
        for (let x = 0; x < w; x += 4) {
          const v = ((x + y) / 4) % 2 === 0 ? 155 : 108;
          ctx.fillStyle = `rgb(${v},${v},${v})`;
          ctx.fillRect(x, y, 2, 2);
          ctx.fillStyle = `rgb(${255 - v},${255 - v},${255 - v})`;
          ctx.fillRect(x + 2, y + 2, 2, 2);
        }
      }
    },
    { srgb: false, repeatX, repeatY, wrap: THREE.RepeatWrapping, anisotropy: 4 }
  );
}

/**
 * Procedural brushed aluminum linear streak bump map.
 */
function createBrushedMetalBumpMap() {
  return createCanvasTexture(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#808080';
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y++) {
        const shade = 112 + Math.floor(Math.sin(y * 1.7) * 14 + Math.cos(y * 5.3) * 10);
        ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
        ctx.fillRect(0, y, w, 1);
      }
    },
    { srgb: false, repeatX: 2, repeatY: 6, wrap: THREE.RepeatWrapping, anisotropy: 4 }
  );
}

/**
 * Procedural subtle carpet micro-tuft texture + bump.
 */
function createCarpetTextures() {
  const colorMap = createCanvasTexture(
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = '#18376e';
      ctx.fillRect(0, 0, w, h);
      // Subtle woven heather threads
      for (let i = 0; i < 6500; i++) {
        const x = (i * 73) % w;
        const y = (i * 197 + Math.floor(i / 20) * 13) % h;
        ctx.fillStyle = i % 3 === 0 ? 'rgba(255,255,255,0.045)' : 'rgba(6,18,45,0.075)';
        ctx.fillRect(x, y, 2, 3);
      }
      // Subtle ribbed exhibition carpet stripes
      ctx.fillStyle = 'rgba(255,255,255,0.025)';
      for (let x = 0; x < w; x += 8) {
        ctx.fillRect(x, 0, 2, h);
      }
    },
    { srgb: true, repeatX: 5, repeatY: 3, wrap: THREE.RepeatWrapping, anisotropy: 8 }
  );

  const bumpMap = createCanvasTexture(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#808080';
      ctx.fillRect(0, 0, w, h);
      for (let x = 0; x < w; x += 4) {
        ctx.fillStyle = x % 8 === 0 ? '#a4a4a4' : '#646464';
        ctx.fillRect(x, 0, 2, h);
      }
    },
    { srgb: false, repeatX: 10, repeatY: 6, wrap: THREE.RepeatWrapping, anisotropy: 4 }
  );

  return { colorMap, bumpMap };
}

/**
 * Procedural warm natural plywood/maple texture for wooden stands & props.
 */
function createWoodColorMap() {
  return createCanvasTexture(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#cfa97a';
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 2) {
        const alpha = 0.04 + 0.05 * Math.sin(y * 0.14);
        ctx.fillStyle = `rgba(115, 72, 34, ${alpha.toFixed(3)})`;
        ctx.fillRect(0, y, w, 2);
      }
    },
    { srgb: true, repeatX: 2, repeatY: 2, wrap: THREE.RepeatWrapping, anisotropy: 4 }
  );
}

/**
 * Procedural Outdoor Hanoi Daylight Sky HDRI Environment Map via PMREMGenerator.
 * Gives crisp realistic sky + sun + turf reflections on aluminum trusses, gold emblems, and acrylic.
 */
export function createDaylightEnvMap(renderer, mode = 'morning') {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();

  const palette =
    mode === 'night'
      ? { top: '#08152e', horizon: '#1c355c', ground: '#14202e', sun: '#7dd3fc', sunY: 14, sunInt: 1.8 }
      : mode === 'sunset' || mode === 'afternoon'
      ? { top: '#2b6cb0', horizon: '#ffd2a1', ground: '#4e6347', sun: '#ffe1a8', sunY: 6.5, sunInt: 5.5 }
      : mode === 'noon'
      ? { top: '#2563c4', horizon: '#e2f1ff', ground: '#5c7c52', sun: '#ffffff', sunY: 22, sunInt: 5.0 }
      : { top: '#3278d4', horizon: '#e5f2ff', ground: '#55784d', sun: '#fff8e6', sunY: 14, sunInt: 4.8 };

  // Large sky dome with smooth zenith-to-horizon-to-ground gradient
  const domeMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    uniforms: {
      uTop: { value: new THREE.Color(palette.top) },
      uHorizon: { value: new THREE.Color(palette.horizon) },
      uGround: { value: new THREE.Color(palette.ground) }
    },
    vertexShader: `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uTop;
      uniform vec3 uHorizon;
      uniform vec3 uGround;
      varying vec3 vDir;
      void main() {
        float y = vDir.y;
        vec3 col = y >= 0.0
          ? mix(uHorizon, uTop, pow(y, 0.55))
          : mix(uHorizon, uGround, pow(clamp(-y * 2.2, 0.0, 1.0), 0.7));
        gl_FragColor = vec4(col, 1.0);
      }
    `
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(30, 24, 16), domeMat);
  envScene.add(dome);

  // Bright sun disc in env map for crisp specular glints on metal & acrylic
  const sunDisc = new THREE.Mesh(
    new THREE.SphereGeometry(3.2, 16, 12),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color(palette.sun).multiplyScalar(palette.sunInt)
    })
  );
  sunDisc.position.set(16, palette.sunY, 12);
  envScene.add(sunDisc);

  // Soft white daytime sky bounce panels (mimics bright cumulus clouds)
  const cloudMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffffff').multiplyScalar(1.35) });
  [
    [-14, 12, 10, 10, 4],
    [10, 13, -14, 12, 4.5],
    [-10, 10, -14, 9, 3.5]
  ].forEach(([cx, cy, cz, sx, sy]) => {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(sx, sy), cloudMat);
    p.position.set(cx, cy, cz);
    p.lookAt(0, 0, 0);
    envScene.add(p);
  });

  const rt = pmrem.fromScene(envScene, 0.04);

  // Clean up temporary envScene resources
  dome.geometry.dispose();
  domeMat.dispose();
  sunDisc.geometry.dispose();
  sunDisc.material.dispose();
  cloudMat.dispose();
  envScene.traverse((obj) => {
    if (obj.isMesh && obj.geometry && obj !== dome && obj !== sunDisc) {
      obj.geometry.dispose();
    }
  });
  pmrem.dispose();

  return rt;
}

/**
 * Shared PBR Material Library for both boothArchitecture and stationProps.
 */
export function createMaterialLibrary() {
  const disposableTextures = [];
  const disposableMaterials = [];

  const trackTex = (t) => {
    disposableTextures.push(t);
    return t;
  };
  const trackMat = (m) => {
    disposableMaterials.push(m);
    return m;
  };

  const fabricBump = trackTex(createFabricBumpMap(12, 12));
  const fineWeaveBump = trackTex(createFabricBumpMap(6, 6));
  const brushedBump = trackTex(createBrushedMetalBumpMap());
  const carpetTex = createCarpetTextures();
  trackTex(carpetTex.colorMap);
  trackTex(carpetTex.bumpMap);
  const woodMap = trackTex(createWoodColorMap());

  // --- Shared Contract Materials (passed to @props-artist) ---
  const brushedAluminum = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#dce4ee',
      metalness: 0.86,
      roughness: 0.26,
      bumpMap: brushedBump,
      bumpScale: 0.0025
    })
  );

  const anodizedDarkMetal = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#1e293b',
      metalness: 0.78,
      roughness: 0.34
    })
  );

  const cobaltBlue = trackMat(
    new THREE.MeshStandardMaterial({
      color: PALETTE.cobaltDeep,
      metalness: 0.08,
      roughness: 0.42
    })
  );

  const iceCyan = trackMat(
    new THREE.MeshStandardMaterial({
      color: PALETTE.iceCyan,
      metalness: 0.12,
      roughness: 0.32
    })
  );

  const goldMetallic = trackMat(
    new THREE.MeshStandardMaterial({
      color: PALETTE.goldBright,
      metalness: 0.88,
      roughness: 0.22
    })
  );

  const matteWhite = trackMat(
    new THREE.MeshStandardMaterial({
      color: PALETTE.iceWhite,
      metalness: 0.03,
      roughness: 0.52
    })
  );

  const clearAcrylic = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: '#f0f9ff',
      metalness: 0.0,
      roughness: 0.08,
      transmission: 0.84,
      thickness: 0.015,
      ior: 1.49,
      transparent: true,
      opacity: 0.92
    })
  );

  const naturalWood = trackMat(
    new THREE.MeshStandardMaterial({
      map: woodMap,
      roughness: 0.68,
      metalness: 0.02
    })
  );

  // --- Architectural Booth Materials ---
  const galvanizedSteel = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#c7d2de',
      metalness: 0.82,
      roughness: 0.32,
      bumpMap: brushedBump,
      bumpScale: 0.002
    })
  );

  const darkSteelHardware = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#253041',
      metalness: 0.65,
      roughness: 0.44
    })
  );

  const pvcCanopy = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: '#fbfdff',
      roughness: 0.46,
      metalness: 0.02,
      sheen: 0.22,
      sheenColor: new THREE.Color('#dbeafe'),
      sheenRoughness: 0.72,
      bumpMap: fineWeaveBump,
      bumpScale: 0.002,
      side: THREE.DoubleSide
    })
  );

  const pvcSeamTrim = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#e5edf7',
      roughness: 0.52,
      metalness: 0.02
    })
  );

  const tableclothCobalt = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: '#0e3682',
      roughness: 0.84,
      metalness: 0.0,
      sheen: 0.35,
      sheenColor: new THREE.Color('#60a5fa'),
      sheenRoughness: 0.82,
      bumpMap: fabricBump,
      bumpScale: 0.004,
      side: THREE.DoubleSide
    })
  );

  const tableclothWhite = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: '#f4f8fd',
      roughness: 0.82,
      metalness: 0.0,
      sheen: 0.25,
      sheenColor: new THREE.Color('#ffffff'),
      sheenRoughness: 0.85,
      bumpMap: fabricBump,
      bumpScale: 0.0035,
      side: THREE.DoubleSide
    })
  );

  const tableRunnerCyan = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: '#1b6dc8',
      roughness: 0.78,
      metalness: 0.02,
      sheen: 0.32,
      sheenColor: new THREE.Color('#7dd3fc'),
      sheenRoughness: 0.75,
      bumpMap: fabricBump,
      bumpScale: 0.003
    })
  );

  const carpetSlateBlue = trackMat(
    new THREE.MeshStandardMaterial({
      map: carpetTex.colorMap,
      bumpMap: carpetTex.bumpMap,
      bumpScale: 0.006,
      roughness: 0.92,
      metalness: 0.02
    })
  );

  const gafferTapeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#2c384a',
      roughness: 0.72,
      metalness: 0.04
    })
  );

  const sandbagCanvas = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#324156',
      roughness: 0.92,
      metalness: 0.0,
      bumpMap: fineWeaveBump,
      bumpScale: 0.008
    })
  );

  const sandbagStrap = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#111827',
      roughness: 0.85,
      metalness: 0.0
    })
  );

  const guyRopeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#e2e8f0',
      roughness: 0.85
    })
  );

  const cableProtectorBlack = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#1f242c',
      roughness: 0.82,
      metalness: 0.05
    })
  );

  const cableProtectorYellow = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#eab308',
      roughness: 0.58,
      metalness: 0.05
    })
  );

  const fomexWhite = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#f8fbff',
      roughness: 0.38,
      metalness: 0.04
    })
  );

  const fomexCobalt = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#0c3787',
      roughness: 0.35,
      metalness: 0.1
    })
  );

  const fomexCyan = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: '#38bdf8',
      roughness: 0.24,
      metalness: 0.08,
      clearcoat: 0.45,
      clearcoatRoughness: 0.22
    })
  );

  return {
    // Contract materials
    brushedAluminum,
    anodizedDarkMetal,
    cobaltBlue,
    iceCyan,
    goldMetallic,
    matteWhite,
    clearAcrylic,
    naturalWood,
    // Architectural materials
    galvanizedSteel,
    darkSteelHardware,
    pvcCanopy,
    pvcSeamTrim,
    tableclothCobalt,
    tableclothWhite,
    tableRunnerCyan,
    carpetSlateBlue,
    gafferTapeMat,
    sandbagCanvas,
    sandbagStrap,
    guyRopeMat,
    cableProtectorBlack,
    cableProtectorYellow,
    fomexWhite,
    fomexCobalt,
    fomexCyan,
    dispose() {
      disposableMaterials.forEach((m) => m.dispose());
      disposableTextures.forEach((t) => t.dispose());
    }
  };
}
