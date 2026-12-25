import * as THREE from 'three';
import { createCanvasTexture } from './materialLibrary.js';

/**
 * Outdoor Stadium Environment: SVĐ Học viện An ninh nhân dân (C500), Hà Nội.
 * Realistic artificial turf pitch with mowing stripes & yard lines, EPDM terracotta
 * running track apron, concrete bleachers grandstand, perimeter trees, festival tents,
 * floodlight masts, and procedural daytime sky dome with soft drifting clouds.
 */
export function createStadiumEnvironment() {
  const group = new THREE.Group();
  const disposableGeos = [];
  const disposableMats = [];
  const disposableTexs = [];

  const trackGeo = (g) => {
    disposableGeos.push(g);
    return g;
  };
  const trackMat = (m) => {
    disposableMats.push(m);
    return m;
  };
  const trackTex = (t) => {
    disposableTexs.push(t);
    return t;
  };

  // =========================================================
  // 1. PROCEDURAL ATMOSPHERIC DAYTIME SKY DOME + CLOUDS
  // =========================================================
  const skyUniforms = {
    uTopColor: { value: new THREE.Color('#2d72cc') },
    uMidColor: { value: new THREE.Color('#7db8f0') },
    uHorizonColor: { value: new THREE.Color('#e4f1fc') },
    uGroundColor: { value: new THREE.Color('#b8cbe0') },
    uSunDir: { value: new THREE.Vector3(0.58, 0.56, 0.59).normalize() },
    uSunColor: { value: new THREE.Color('#fff7e2') },
    uCloudOpacity: { value: 0.42 },
    uTime: { value: 0 }
  };

  const skyMat = trackMat(
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: skyUniforms,
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 uTopColor;
        uniform vec3 uMidColor;
        uniform vec3 uHorizonColor;
        uniform vec3 uGroundColor;
        uniform vec3 uSunDir;
        uniform vec3 uSunColor;
        uniform float uCloudOpacity;
        uniform float uTime;
        varying vec3 vWorldPos;

        float hash(vec2 p) {
          return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
        }

        float noise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          float a = hash(i);
          float b = hash(i + vec2(1.0, 0.0));
          float c = hash(i + vec2(0.0, 1.0));
          float d = hash(i + vec2(1.0, 1.0));
          return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
        }

        float fbm(vec2 p) {
          float v = 0.0;
          float a = 0.5;
          for (int i = 0; i < 4; i++) {
            v += a * noise(p);
            p *= 2.05;
            a *= 0.5;
          }
          return v;
        }

        void main() {
          vec3 dir = normalize(vWorldPos);
          float h = dir.y;
          vec3 col;
          if (h >= 0.0) {
            vec3 lower = mix(uHorizonColor, uMidColor, smoothstep(0.0, 0.32, h));
            col = mix(lower, uTopColor, smoothstep(0.22, 0.85, h));
          } else {
            col = mix(uHorizonColor, uGroundColor, smoothstep(0.0, 0.25, -h));
          }

          // Subtle soft cumulus / cirrus cloud wisps above horizon
          if (h > 0.03 && uCloudOpacity > 0.01) {
            vec2 uv = dir.xz / (h + 0.16) * 0.95 + vec2(uTime * 0.008, uTime * 0.003);
            float c = fbm(uv * 1.45);
            float mask = smoothstep(0.50, 0.78, c) * smoothstep(0.03, 0.24, h) * smoothstep(0.95, 0.45, h);
            vec3 cloudCol = mix(vec3(0.95, 0.97, 1.0), uSunColor, 0.22);
            col = mix(col, cloudCol, mask * uCloudOpacity);
          }

          // Sun atmospheric glow + soft disc
          float sunDot = max(dot(dir, normalize(uSunDir)), 0.0);
          col += uSunColor * (pow(sunDot, 16.0) * 0.24 + pow(sunDot, 240.0) * 0.95);

          gl_FragColor = vec4(col, 1.0);
        }
      `
    })
  );
  const skyDome = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(95, 36, 24)), skyMat);
  group.add(skyDome);

  // =========================================================
  // 2. REALISTIC STADIUM ARTIFICIAL TURF (MOWING STRIPES + GRAIN + LINES)
  // =========================================================
  const turfColorTex = trackTex(
    createCanvasTexture(
      1024,
      1024,
      (ctx, w, h) => {
        // Desaturated realistic stadium artificial turf base (NOT cartoon neon!)
        ctx.fillStyle = '#4c7b46';
        ctx.fillRect(0, 0, w, h);

        // Alternating natural mowing stripes (4 bands per tile)
        const stripeCount = 4;
        const stripeH = h / stripeCount;
        for (let i = 0; i < stripeCount; i++) {
          ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 255, 245, 0.048)' : 'rgba(18, 38, 18, 0.052)';
          ctx.fillRect(0, i * stripeH, w, stripeH);
        }

        // Synthetic grass blade & black rubber-crumb infill micro-speckle
        for (let i = 0; i < 28000; i++) {
          const x = (i * 199 + Math.floor(i / 40) * 37) % w;
          const y = (i * 421 + Math.floor(i / 90) * 19) % h;
          const pick = i % 5;
          if (pick === 0) ctx.fillStyle = 'rgba(25, 32, 26, 0.14)'; // rubber infill crumb
          else if (pick === 1) ctx.fillStyle = 'rgba(124, 168, 92, 0.14)'; // dry sunlit blade
          else if (pick === 2) ctx.fillStyle = 'rgba(54, 96, 48, 0.15)'; // deep green blade
          else ctx.fillStyle = 'rgba(92, 134, 72, 0.11)';
          ctx.fillRect(x, y, 2, 2);
        }
      },
      { srgb: true, repeatX: 11, repeatY: 11, wrap: THREE.RepeatWrapping, anisotropy: 8 }
    )
  );

  const turfBumpTex = trackTex(
    createCanvasTexture(
      256,
      256,
      (ctx, w, h) => {
        ctx.fillStyle = '#808080';
        ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 6000; i++) {
          const x = (i * 53) % w;
          const y = (i * 131 + Math.floor(i / 25) * 11) % h;
          const v = i % 2 === 0 ? 172 : 92;
          ctx.fillStyle = `rgb(${v},${v},${v})`;
          ctx.fillRect(x, y, 2, 2);
        }
      },
      { srgb: false, repeatX: 28, repeatY: 28, wrap: THREE.RepeatWrapping, anisotropy: 4 }
    )
  );

  const turfMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: turfColorTex,
      bumpMap: turfBumpTex,
      bumpScale: 0.018,
      roughness: 0.94,
      metalness: 0.0
    })
  );
  const turfGround = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(140, 140)), turfMat);
  turfGround.rotation.x = -Math.PI / 2;
  turfGround.receiveShadow = true;
  group.add(turfGround);

  // Subtle painted white football field touchlines & yard markings
  const pitchLineMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#eef4f8',
      roughness: 0.88,
      transparent: true,
      opacity: 0.58,
      polygonOffset: true,
      polygonOffsetFactor: -1
    })
  );
  const addPitchLine = (x, z, w, d) => {
    const m = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(w, d)), pitchLineMat);
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, 0.004, z);
    m.receiveShadow = true;
    group.add(m);
  };
  addPitchLine(0, 6.2, 64, 0.14); // Front field line
  addPitchLine(0, -6.8, 64, 0.14); // Rear touchline before running track
  addPitchLine(-11.5, -0.3, 0.14, 13.0);
  addPitchLine(11.5, -0.3, 0.14, 13.0);

  // =========================================================
  // 3. SURROUNDING TERRACOTTA EPDM RUNNING TRACK & CONCRETE CURB
  // =========================================================
  const runningTrackTex = trackTex(
    createCanvasTexture(
      512,
      512,
      (ctx, w, h) => {
        ctx.fillStyle = '#9c4e41';
        ctx.fillRect(0, 0, w, h);
        // Granular EPDM rubber speckle
        for (let i = 0; i < 6500; i++) {
          const x = (i * 89) % w;
          const y = (i * 211) % h;
          ctx.fillStyle = i % 2 === 0 ? 'rgba(255,215,200,0.06)' : 'rgba(50,18,14,0.09)';
          ctx.fillRect(x, y, 2, 2);
        }
        // Crisp white running lanes
        ctx.fillStyle = 'rgba(248, 250, 252, 0.78)';
        [84, 168, 252, 336, 420].forEach((ly) => {
          ctx.fillRect(0, ly, w, 5);
        });
      },
      { srgb: true, repeatX: 12, repeatY: 1, wrap: THREE.RepeatWrapping, anisotropy: 8 }
    )
  );

  const runningTrackMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: runningTrackTex,
      roughness: 0.88,
      metalness: 0.02
    })
  );
  const runningTrack = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(110, 7.6)), runningTrackMat);
  runningTrack.rotation.x = -Math.PI / 2;
  runningTrack.position.set(0, 0.008, -11.4);
  runningTrack.receiveShadow = true;
  group.add(runningTrack);

  // Light concrete curb separating turf from running track & outer apron
  const concreteMat = trackMat(
    new THREE.MeshStandardMaterial({ color: '#cfd6df', roughness: 0.86, metalness: 0.02 })
  );
  const curbFront = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(110, 0.07, 0.24)), concreteMat);
  curbFront.position.set(0, 0.035, -7.52);
  curbFront.receiveShadow = true;
  const curbBack = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(110, 0.09, 0.35)), concreteMat);
  curbBack.position.set(0, 0.045, -15.3);
  const concreteApron = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(110, 12)), concreteMat);
  concreteApron.rotation.x = -Math.PI / 2;
  concreteApron.position.set(0, 0.006, -21.2);
  group.add(curbFront, curbBack, concreteApron);

  // =========================================================
  // 4. DISTANT STADIUM GRANDSTAND BLEACHERS (C500 STYLE)
  // =========================================================
  const grandstandGroup = new THREE.Group();
  grandstandGroup.position.set(0, 0, -21.5);

  const standWallMat = trackMat(
    new THREE.MeshStandardMaterial({ color: '#dde4ed', roughness: 0.85, metalness: 0.02 })
  );
  const seatCobaltMat = trackMat(
    new THREE.MeshStandardMaterial({ color: '#1b4999', roughness: 0.72, metalness: 0.04 })
  );
  const seatWhiteMat = trackMat(
    new THREE.MeshStandardMaterial({ color: '#f1f5f9', roughness: 0.72, metalness: 0.04 })
  );
  const standSteelMat = trackMat(
    new THREE.MeshStandardMaterial({ color: '#94a3b8', metalness: 0.65, roughness: 0.38 })
  );

  // Front concrete perimeter barrier wall
  const frontWall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(62, 1.15, 0.32)), standWallMat);
  frontWall.position.set(0, 0.575, 4.4);
  grandstandGroup.add(frontWall);

  // 7 Stepped bleacher tiers
  for (let i = 0; i < 7; i++) {
    const tierY = 0.85 + i * 0.62;
    const tierZ = 3.6 - i * 0.92;
    const step = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(60, 0.58, 0.92)), standWallMat);
    step.position.set(0, tierY, tierZ);
    grandstandGroup.add(step);

    // Stadium seat rows (alternating cobalt blue & white accent stripe)
    const seatStrip = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(58, 0.22, 0.32)),
      i === 3 ? seatWhiteMat : seatCobaltMat
    );
    seatStrip.position.set(0, tierY + 0.36, tierZ - 0.14);
    grandstandGroup.add(seatStrip);
  }

  // Rear grandstand facade wall + cantilevered arched steel canopy roof
  const backWall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(62, 7.6, 0.45)), standWallMat);
  backWall.position.set(0, 3.8, -3.2);
  grandstandGroup.add(backWall);

  const canopyRoof = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(62, 0.26, 7.8)), seatWhiteMat);
  canopyRoof.position.set(0, 8.2, 0.2);
  canopyRoof.rotation.x = 0.12;
  grandstandGroup.add(canopyRoof);

  const canopyFascia = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(62, 0.42, 0.18)), seatCobaltMat);
  canopyFascia.position.set(0, 7.72, 4.05);
  grandstandGroup.add(canopyFascia);

  // Cantilever steel support columns along grandstand
  for (let sx = -27; sx <= 27; sx += 9) {
    const col = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.14, 0.18, 7.9, 8)), standSteelMat);
    col.position.set(sx, 3.95, -2.7);
    const truss = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.22, 7.2)), standSteelMat);
    truss.position.set(sx, 7.85, 0.3);
    truss.rotation.x = 0.12;
    grandstandGroup.add(col, truss);
  }

  group.add(grandstandGroup);

  // =========================================================
  // 5. PERIMETER TREES (LUSH HANOI CAMPUS TREE LINE)
  // =========================================================
  const trunkMat = trackMat(new THREE.MeshStandardMaterial({ color: '#5c4b3b', roughness: 0.94 }));
  const foliageMats = [
    trackMat(new THREE.MeshStandardMaterial({ color: '#3b6637', roughness: 0.88 })),
    trackMat(new THREE.MeshStandardMaterial({ color: '#497a42', roughness: 0.88 })),
    trackMat(new THREE.MeshStandardMaterial({ color: '#588a4e', roughness: 0.88 }))
  ];
  const trunkGeo = trackGeo(new THREE.CylinderGeometry(0.16, 0.24, 2.8, 7));
  const crownGeo = trackGeo(new THREE.DodecahedronGeometry(1.55, 1));

  const treeCoords = [
    [-33, -17, 1.1], [-27, -18, 0.95], [-21, -24, 1.25], [-14, -26, 1.15],
    [14, -26, 1.1], [21, -24, 1.2], [27, -18, 1.0], [33, -17, 1.15],
    [-34, -8, 1.05], [-35, 2, 1.15], [34, -8, 1.0], [35, 3, 1.2]
  ];
  treeCoords.forEach(([tx, tz, sc], idx) => {
    const tGroup = new THREE.Group();
    const trunk = new THREE.Mesh(trunkGeo, trunkMat);
    trunk.position.y = 1.4;
    const crown1 = new THREE.Mesh(crownGeo, foliageMats[idx % 3]);
    crown1.position.set(0, 3.6, 0);
    crown1.scale.set(1.15, 0.92, 1.1);
    const crown2 = new THREE.Mesh(crownGeo, foliageMats[(idx + 1) % 3]);
    crown2.position.set(0.75, 3.05, 0.45);
    crown2.scale.set(0.76, 0.72, 0.76);
    const crown3 = new THREE.Mesh(crownGeo, foliageMats[(idx + 2) % 3]);
    crown3.position.set(-0.7, 3.15, -0.35);
    crown3.scale.set(0.72, 0.76, 0.72);
    tGroup.add(trunk, crown1, crown2, crown3);
    tGroup.position.set(tx, 0, tz);
    tGroup.scale.setScalar(sc);
    group.add(tGroup);
  });

  // =========================================================
  // 6. REALISTIC NEIGHBORING STUDENT FESTIVAL TENTS (SUBTLE CONTEXT)
  // =========================================================
  const neighborRoofMat = trackMat(
    new THREE.MeshStandardMaterial({ color: '#f3f6fa', roughness: 0.62, metalness: 0.02 })
  );
  const neighborPoleMat = trackMat(
    new THREE.MeshStandardMaterial({ color: '#b4c0ce', metalness: 0.75, roughness: 0.35 })
  );
  const neighborBackMat = trackMat(
    new THREE.MeshStandardMaterial({ color: '#dce6f2', roughness: 0.85 })
  );
  const neighborValanceColors = ['#3b82f6', '#ef4444', '#10b981', '#6366f1'];

  const neighborConfigs = [
    { x: -7.8, z: -0.35, w: 4.4, d: 2.8, valance: neighborValanceColors[0] },
    { x: 7.8, z: -0.35, w: 4.4, d: 2.8, valance: neighborValanceColors[1] },
    { x: -13.6, z: -0.35, w: 4.4, d: 2.8, valance: neighborValanceColors[2] },
    { x: 13.6, z: -0.35, w: 4.4, d: 2.8, valance: neighborValanceColors[3] }
  ];

  neighborConfigs.forEach((cfg) => {
    const ng = new THREE.Group();
    const hw = cfg.w / 2;
    const hd = cfg.d / 2;
    const eaveH = 2.65;

    // 4 slender steel poles
    [
      [-hw, -hd],
      [hw, -hd],
      [-hw, hd],
      [hw, hd]
    ].forEach(([px, pz]) => {
      const pole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.028, 0.028, eaveH, 8)), neighborPoleMat);
      pole.position.set(px, eaveH / 2, pz);
      ng.add(pole);
    });

    // Pyramid pitched white tent roof
    const pyramid = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(Math.hypot(hw, hd) * 1.02, 0.92, 4)), neighborRoofMat);
    pyramid.position.y = eaveH + 0.46;
    pyramid.rotation.y = Math.PI / 4;
    pyramid.scale.set(cfg.w / cfg.d * 0.72, 1, 0.92);
    ng.add(pyramid);

    // Muted university club valance strip
    const valMat = trackMat(new THREE.MeshStandardMaterial({ color: cfg.valance, roughness: 0.75 }));
    const valanceFront = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(cfg.w + 0.04, 0.28, 0.03)), valMat);
    valanceFront.position.set(0, eaveH - 0.06, hd);
    ng.add(valanceFront);

    // Light back curtain & draped table silhouette inside
    const backCurtain = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(cfg.w - 0.1, eaveH - 0.1)), neighborBackMat);
    backCurtain.position.set(0, eaveH / 2, -hd + 0.04);
    const tableSil = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.0, 0.74, 0.7)), neighborBackMat);
    tableSil.position.set(0, 0.37, -0.4);
    ng.add(backCurtain, tableSil);

    ng.position.set(cfg.x, 0, cfg.z);
    group.add(ng);
  });

  // =========================================================
  // 7. STADIUM FLOODLIGHT TOWERS & FESTIVAL PERIMETER FLAGS
  // =========================================================
  const floodlightLampMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#e2e8f0',
      emissive: '#e0f2fe',
      emissiveIntensity: 0.08,
      roughness: 0.3,
      metalness: 0.2
    })
  );
  const mastMat = trackMat(
    new THREE.MeshStandardMaterial({ color: '#94a3b8', metalness: 0.78, roughness: 0.32 })
  );

  [
    [-26, -18.5],
    [26, -18.5]
  ].forEach(([tx, tz]) => {
    const tower = new THREE.Group();
    const mast = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.14, 0.28, 16.5, 10)), mastMat);
    mast.position.y = 8.25;
    const head = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.6, 1.15, 0.42)), mastMat);
    head.position.set(0, 16.7, 0);
    head.lookAt(0, 2.0, 0);
    const lampFace = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(2.3, 0.85)), floodlightLampMat);
    lampFace.position.z = 0.22;
    head.add(lampFace);
    tower.add(mast, head);
    tower.position.set(tx, 0, tz);
    group.add(tower);
  });

  // Distant fluttering festival feather flags along the running track edge
  const festivalFlags = [];
  const flagPalette = ['#0a2f7a', '#29b6f6', '#f5b700', '#ffffff'];
  const flagPoleGeo = trackGeo(new THREE.CylinderGeometry(0.022, 0.026, 3.8, 8));
  const flagClothGeo = trackGeo(new THREE.PlaneGeometry(0.55, 1.85, 4, 8));
  flagClothGeo.translate(0.29, -0.92, 0);

  [-18, -12, -6, 6, 12, 18].forEach((fx, idx) => {
    const fg = new THREE.Group();
    const pole = new THREE.Mesh(flagPoleGeo, neighborPoleMat);
    pole.position.y = 1.9;
    const clothMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: flagPalette[idx % flagPalette.length],
        roughness: 0.72,
        side: THREE.DoubleSide
      })
    );
    const cloth = new THREE.Mesh(flagClothGeo, clothMat);
    cloth.position.set(0, 3.65, 0);
    fg.add(pole, cloth);
    fg.position.set(fx, 0, -7.25);
    group.add(fg);
    festivalFlags.push({ mesh: cloth, phase: idx * 1.1 });
  });

  function setLightingMode(mode = 'morning') {
    if (mode === 'night') {
      skyUniforms.uTopColor.value.set('#050d20');
      skyUniforms.uMidColor.value.set('#0c1f40');
      skyUniforms.uHorizonColor.value.set('#183059');
      skyUniforms.uGroundColor.value.set('#0b1526');
      skyUniforms.uSunDir.value.set(0.4, 0.25, -0.8).normalize();
      skyUniforms.uSunColor.value.set('#60a5fa');
      skyUniforms.uCloudOpacity.value = 0.08;
      floodlightLampMat.emissiveIntensity = 2.4;
    } else if (mode === 'sunset' || mode === 'afternoon') {
      skyUniforms.uTopColor.value.set('#285ea8');
      skyUniforms.uMidColor.value.set('#7faad8');
      skyUniforms.uHorizonColor.value.set('#f8cfa0');
      skyUniforms.uGroundColor.value.set('#c4b49a');
      skyUniforms.uSunDir.value.set(-0.74, 0.24, 0.62).normalize();
      skyUniforms.uSunColor.value.set('#ffce85');
      skyUniforms.uCloudOpacity.value = 0.45;
      floodlightLampMat.emissiveIntensity = 0.85;
    } else if (mode === 'noon') {
      skyUniforms.uTopColor.value.set('#1f63c7');
      skyUniforms.uMidColor.value.set('#6fb1f2');
      skyUniforms.uHorizonColor.value.set('#e5f2fe');
      skyUniforms.uGroundColor.value.set('#c5d8eb');
      skyUniforms.uSunDir.value.set(0.24, 0.89, 0.38).normalize();
      skyUniforms.uSunColor.value.set('#ffffff');
      skyUniforms.uCloudOpacity.value = 0.38;
      floodlightLampMat.emissiveIntensity = 0.05;
    } else {
      // 'morning' / 'day' — Crisp 09:00 Hanoi outdoor festival daylight
      skyUniforms.uTopColor.value.set('#2d72cc');
      skyUniforms.uMidColor.value.set('#7db8f0');
      skyUniforms.uHorizonColor.value.set('#e6f2fd');
      skyUniforms.uGroundColor.value.set('#bfd1e2');
      skyUniforms.uSunDir.value.set(0.58, 0.56, 0.59).normalize();
      skyUniforms.uSunColor.value.set('#fff7e2');
      skyUniforms.uCloudOpacity.value = 0.42;
      floodlightLampMat.emissiveIntensity = 0.05;
    }
  }

  function update(elapsed) {
    skyUniforms.uTime.value = elapsed;
    festivalFlags.forEach((f) => {
      f.mesh.rotation.y = Math.sin(elapsed * 2.4 + f.phase) * 0.24;
    });
  }

  return {
    group,
    skyUniforms,
    setLightingMode,
    update,
    dispose() {
      disposableGeos.forEach((g) => g.dispose());
      disposableMats.forEach((m) => m.dispose());
      disposableTexs.forEach((t) => t.dispose());
    }
  };
}
