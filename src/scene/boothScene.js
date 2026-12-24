import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

function createCanvasTexture(width, height, drawFn) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  drawFn(ctx, width, height);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function createStarShape(outerR, innerR, points = 5) {
  const shape = new THREE.Shape();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / points + Math.PI / 2;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
}

function drawCanvasStar(ctx, cx, cy, outerR, innerR, points = 5) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / points - Math.PI / 2;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function makeTextBadgeSprite(text, bg = '#0b1f4b', fg = '#ffffff') {
  const tex = createCanvasTexture(256, 84, (ctx, w, h) => {
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.roundRect(6, 10, w - 12, h - 20, 20);
    ctx.fill();
    ctx.strokeStyle = '#00d2ff';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = fg;
    ctx.font = 'bold 34px "Be Vietnam Pro", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, w / 2, h / 2 + 1);
  });
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: true });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(0.92, 0.3, 1);
  return sprite;
}

function makeHotspotMarker(label, colorHex) {
  const tex = createCanvasTexture(128, 128, (ctx, w, h) => {
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, 52, 0, Math.PI * 2);
    ctx.fillStyle = colorHex;
    ctx.fill();
    ctx.lineWidth = 8;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 48px "Be Vietnam Pro", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, w / 2, h / 2 + 2);
  });
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(0.36, 0.36, 1);
  sprite.renderOrder = 15;
  return sprite;
}

function createBuntingLine(p1, p2, sag, flagCount, colors, flagW = 0.14, flagH = 0.2) {
  const group = new THREE.Group();
  const mid = new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5);
  mid.y -= sag;
  const curve = new THREE.QuadraticBezierCurve3(p1, mid, p2);

  const rope = new THREE.Mesh(
    new THREE.TubeGeometry(curve, 24, 0.008, 6, false),
    new THREE.MeshStandardMaterial({ color: '#fef3c7', roughness: 0.9 })
  );
  group.add(rope);

  const triShape = new THREE.Shape();
  triShape.moveTo(-flagW / 2, 0);
  triShape.lineTo(flagW / 2, 0);
  triShape.lineTo(0, -flagH);
  triShape.closePath();
  const triGeo = new THREE.ShapeGeometry(triShape);

  const dir = new THREE.Vector3().subVectors(p2, p1);
  const yaw = Math.atan2(dir.x, dir.z) - Math.PI / 2;

  for (let i = 0; i < flagCount; i++) {
    const t = (i + 0.5) / flagCount;
    const pt = curve.getPoint(t);
    const mat = new THREE.MeshStandardMaterial({
      color: colors[i % colors.length],
      roughness: 0.75,
      side: THREE.DoubleSide
    });
    const flag = new THREE.Mesh(triGeo, mat);
    flag.position.copy(pt);
    flag.rotation.y = yaw;
    flag.castShadow = true;
    group.add(flag);
  }
  return group;
}

function createSpiralRibbonPole(x, z, height, color1, color2) {
  const group = new THREE.Group();
  const turns = 6;
  const points1 = [];
  const points2 = [];
  const steps = 64;
  const radius = 0.056;

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const y = 0.12 + t * (height - 0.22);
    const a1 = t * Math.PI * 2 * turns;
    const a2 = a1 + Math.PI;
    points1.push(new THREE.Vector3(Math.cos(a1) * radius, y, Math.sin(a1) * radius));
    points2.push(new THREE.Vector3(Math.cos(a2) * radius, y, Math.sin(a2) * radius));
  }

  const r1 = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points1), 64, 0.014, 6, false),
    new THREE.MeshStandardMaterial({ color: color1, roughness: 0.65 })
  );
  const r2 = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points2), 64, 0.014, 6, false),
    new THREE.MeshStandardMaterial({ color: color2, roughness: 0.65 })
  );
  group.add(r1, r2);
  group.position.set(x, 0, z);
  return group;
}

function createHangingClubFlag({ width, height, texture, rodColor = '#d97706' }) {
  const pivot = new THREE.Group();

  const rod = new THREE.Mesh(
    new THREE.CylinderGeometry(0.015, 0.015, width + 0.12, 10),
    new THREE.MeshStandardMaterial({ color: rodColor, roughness: 0.6 })
  );
  rod.rotation.z = Math.PI / 2;
  pivot.add(rod);

  const cordCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-width * 0.42, 0, 0),
    new THREE.Vector3(0, 0.16, 0),
    new THREE.Vector3(width * 0.42, 0, 0)
  ]);
  const cord = new THREE.Mesh(
    new THREE.TubeGeometry(cordCurve, 12, 0.006, 6, false),
    new THREE.MeshStandardMaterial({ color: '#fef08a', roughness: 0.8 })
  );
  pivot.add(cord);

  const flagGeo = new THREE.PlaneGeometry(width, height, 6, 8);
  flagGeo.translate(0, -height / 2, 0);
  const flagMat = new THREE.MeshStandardMaterial({
    map: texture,
    roughness: 0.72,
    side: THREE.DoubleSide
  });
  const flagMesh = new THREE.Mesh(flagGeo, flagMat);
  flagMesh.castShadow = true;
  pivot.add(flagMesh);

  const fringe = new THREE.Mesh(
    new THREE.BoxGeometry(width, 0.035, 0.012),
    new THREE.MeshStandardMaterial({ color: '#ffc82c', roughness: 0.6 })
  );
  fringe.position.set(0, -height - 0.015, 0);
  pivot.add(fringe);

  return pivot;
}

/**
 * Create a flagpole with handle (cờ có chuôi) to cross diagonally on the background wall
 */
function createPoleFlag({ poleLength, flagW, flagH, texture, side = 'left', poleColor = '#d4af37', gripColor = '#1e293b' }) {
  const group = new THREE.Group();

  // Main pole shaft (local origin at bottom of pole)
  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.026, poleLength, 12),
    new THREE.MeshStandardMaterial({ color: poleColor, metalness: 0.55, roughness: 0.3 })
  );
  shaft.position.y = poleLength / 2;
  shaft.castShadow = true;
  group.add(shaft);

  // Wrapped handle grip at bottom of pole (chuôi cờ)
  const grip = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.032, 0.36, 12),
    new THREE.MeshStandardMaterial({ color: gripColor, roughness: 0.75 })
  );
  grip.position.y = 0.18;
  group.add(grip);

  // Bottom rounded pommel cap
  const pommel = new THREE.Mesh(
    new THREE.SphereGeometry(0.038, 12, 10),
    new THREE.MeshStandardMaterial({ color: '#f59e0b', metalness: 0.6, roughness: 0.25 })
  );
  pommel.position.y = 0;
  group.add(pommel);

  // Decorative top spear/orb finial
  const finial = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.068, 0),
    new THREE.MeshStandardMaterial({ color: '#ffc82c', metalness: 0.7, roughness: 0.2 })
  );
  finial.position.y = poleLength + 0.05;
  finial.scale.set(0.75, 1.35, 0.75);
  group.add(finial);

  // Flag cloth attached near top of pole, extending outward (left or right)
  const clothPivot = new THREE.Group();
  clothPivot.position.set(0, poleLength - 0.12, 0.01);

  const flagGeo = new THREE.PlaneGeometry(flagW, flagH, 10, 6);
  // Shift geometry so one edge is attached to the pole
  const xOffset = side === 'left' ? -flagW / 2 - 0.02 : flagW / 2 + 0.02;
  flagGeo.translate(xOffset, -flagH / 2, 0);

  const flagMat = new THREE.MeshStandardMaterial({
    map: texture,
    roughness: 0.68,
    side: THREE.DoubleSide
  });
  const flagMesh = new THREE.Mesh(flagGeo, flagMat);
  flagMesh.castShadow = true;

  // Golden border edge accent near pole sleeve
  const sleeve = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.032, flagH + 0.04, 10),
    new THREE.MeshStandardMaterial({ color: '#ffc82c', roughness: 0.45 })
  );
  sleeve.position.set(0, -flagH / 2, 0);
  clothPivot.add(sleeve, flagMesh);

  group.add(clothPivot);
  return { group, clothMesh: flagMesh, clothPivot };
}

function createBalloonCluster(colors) {
  const group = new THREE.Group();
  const offsets = [
    [-0.12, 0.18, 0.04],
    [0.12, 0.12, -0.02],
    [0.0, 0.34, 0.06]
  ];
  offsets.forEach(([bx, by, bz], idx) => {
    const balloon = new THREE.Mesh(
      new THREE.SphereGeometry(0.135, 16, 14),
      new THREE.MeshStandardMaterial({
        color: colors[idx % colors.length],
        roughness: 0.28,
        metalness: 0.08
      })
    );
    balloon.scale.set(0.92, 1.12, 0.92);
    balloon.position.set(bx, by, bz);
    balloon.castShadow = true;
    group.add(balloon);

    const stringGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, -0.18, 0),
      new THREE.Vector3(bx, by - 0.13, bz)
    ]);
    group.add(new THREE.Line(stringGeo, new THREE.LineBasicMaterial({ color: '#e2e8f0' })));
  });
  return group;
}

export function initBoothScene({ container, tooltipEl, fallbackEl, presets, onSelectPreset }) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  } catch {
    if (fallbackEl) fallbackEl.style.display = 'block';
    return null;
  }

  const width = container.clientWidth || 800;
  const height = container.clientHeight || 480;
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  container.appendChild(renderer.domElement);

  renderer.toneMappingExposure = 1.12;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#091428');
  scene.fog = new THREE.FogExp2('#0d1b34', 0.022);

  // AAA Real-time PBR IBL reflections (metallic poles, gold finials, robot chassis)
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.65;

  const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 140);
  camera.position.set(...presets.overview.pos);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.065;
  controls.enableZoom = false;
  controls.enablePan = true;
  controls.autoRotate = false;
  controls.autoRotateSpeed = 0.85;
  controls.maxPolarAngle = Math.PI / 2 - 0.04;
  controls.minPolarAngle = 0.12;
  controls.minDistance = 2.6;
  controls.maxDistance = 15.5;
  controls.target.set(...presets.overview.target);
  controls.update();

  // AAA Post-Processing Pipeline (RenderPass + Selective HDR UnrealBloomPass + OutputPass)
  const composer = new EffectComposer(renderer);
  const renderPass = new RenderPass(scene, camera);
  composer.addPass(renderPass);
  const bloomPass = new UnrealBloomPass(new THREE.Vector2(width, height), 0.38, 0.55, 0.84);
  composer.addPass(bloomPass);
  const outputPass = new OutputPass();
  composer.addPass(outputPass);

  // Procedural Atmospheric GLSL Sky Dome (dynamic across Sunset / Cyber Night / Daylight)
  const skyUniforms = {
    uTopColor: { value: new THREE.Color('#061229') },
    uHorizonColor: { value: new THREE.Color('#3b2c4e') },
    uBottomColor: { value: new THREE.Color('#0c1b2a') },
    uSunDir: { value: new THREE.Vector3(0.65, 0.24, -0.72).normalize() },
    uSunColor: { value: new THREE.Color('#ffae42') }
  };
  const skyDome = new THREE.Mesh(
    new THREE.SphereGeometry(68, 32, 20),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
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
        uniform vec3 uHorizonColor;
        uniform vec3 uBottomColor;
        uniform vec3 uSunDir;
        uniform vec3 uSunColor;
        varying vec3 vWorldPos;
        void main() {
          vec3 dir = normalize(vWorldPos);
          float h = dir.y;
          vec3 col = h >= 0.0
            ? mix(uHorizonColor, uTopColor, pow(clamp(h, 0.0, 1.0), 0.55))
            : mix(uHorizonColor, uBottomColor, clamp(-h * 3.0, 0.0, 1.0));
          float sunDot = max(dot(dir, uSunDir), 0.0);
          col += uSunColor * (pow(sunDot, 22.0) * 0.55 + pow(sunDot, 160.0) * 1.15);
          gl_FragColor = vec4(col, 1.0);
        }
      `
    })
  );
  scene.add(skyDome);

  // Twinkling Starfield (visible in Sunset & Cyber Night)
  const starCount = 520;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(0.18 + Math.random() * 0.82);
    const r = 56;
    starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPos[i * 3 + 1] = r * Math.cos(phi);
    starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  const starGeoPts = new THREE.BufferGeometry();
  starGeoPts.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({
    color: '#e0f2fe',
    size: 0.24,
    transparent: true,
    opacity: 0.55,
    depthWrite: false
  });
  const starField = new THREE.Points(starGeoPts, starMat);
  scene.add(starField);

  // Three-Point Cinematic + Stadium Lighting Rig
  const hemiLight = new THREE.HemisphereLight('#93c5fd', '#1e293b', 0.85);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight('#ffd08a', 2.45);
  sunLight.position.set(8.5, 9.5, 6.0);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 1;
  sunLight.shadow.camera.far = 32;
  sunLight.shadow.camera.left = -8;
  sunLight.shadow.camera.right = 8;
  sunLight.shadow.camera.top = 8;
  sunLight.shadow.camera.bottom = -8;
  sunLight.shadow.bias = -0.0004;
  sunLight.shadow.normalBias = 0.02;
  scene.add(sunLight);

  const fillLight = new THREE.DirectionalLight('#38bdf8', 0.95);
  fillLight.position.set(-7.5, 5.5, -5.0);
  scene.add(fillLight);

  // Interior Booth Accent Uplights (dramatic AAA depth on stations & crossed flags)
  const boothWarmSpot = new THREE.PointLight('#ffcf70', 1.4, 7.5, 1.4);
  boothWarmSpot.position.set(0, 2.65, -0.3);
  scene.add(boothWarmSpot);

  const boothCyanSpotL = new THREE.PointLight('#38bdf8', 1.15, 6.2, 1.5);
  boothCyanSpotL.position.set(-1.75, 2.35, 0.3);
  scene.add(boothCyanSpotL);

  const boothCyanSpotR = new THREE.PointLight('#38bdf8', 1.15, 6.2, 1.5);
  boothCyanSpotR.position.set(1.75, 2.35, 0.3);
  scene.add(boothCyanSpotR);

  // 4 Distant Stadium Floodlight Towers + Soft Volumetric Light Cones
  const floodlightGroup = new THREE.Group();
  const volumetricCones = [];
  const towerMat = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.75, roughness: 0.35 });
  const lampEmissiveMat = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    emissive: '#e0f2fe',
    emissiveIntensity: 2.2
  });
  const coneGeo = new THREE.ConeGeometry(4.2, 13.5, 24, 1, true);
  coneGeo.translate(0, -6.75, 0);

  [
    [-14.5, -11.5],
    [14.5, -11.5],
    [-15.5, 9.5],
    [15.5, 9.5]
  ].forEach(([tx, tz]) => {
    const tGroup = new THREE.Group();
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, 13.5, 8), towerMat);
    mast.position.y = 6.75;
    const head = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.85, 0.45), towerMat);
    head.position.set(0, 13.6, 0);
    head.lookAt(0, 2.0, 0);
    const lamps = new THREE.Mesh(new THREE.PlaneGeometry(1.95, 0.62), lampEmissiveMat);
    lamps.position.set(0, 0, 0.24);
    head.add(lamps);

    const coneMat = new THREE.MeshBasicMaterial({
      color: '#7dd3fc',
      transparent: true,
      opacity: 0.055,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const cone = new THREE.Mesh(coneGeo, coneMat);
    cone.position.set(0, 13.4, 0);
    cone.lookAt(0, 0.5, 0);
    cone.rotateX(-Math.PI / 2);
    volumetricCones.push(coneMat);

    tGroup.add(mast, head, cone);
    tGroup.position.set(tx, 0, tz);
    floodlightGroup.add(tGroup);
  });
  scene.add(floodlightGroup);

  // Floating Cinematic Bokeh / Energy Dust Motes around the booth
  const moteCount = 240;
  const motePositions = new Float32Array(moteCount * 3);
  const motePhases = new Float32Array(moteCount);
  for (let i = 0; i < moteCount; i++) {
    motePositions[i * 3] = (Math.random() - 0.5) * 14;
    motePositions[i * 3 + 1] = 0.25 + Math.random() * 5.2;
    motePositions[i * 3 + 2] = (Math.random() - 0.5) * 11;
    motePhases[i] = Math.random() * Math.PI * 2;
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePositions, 3));
  const moteMat = new THREE.PointsMaterial({
    color: '#fde68a',
    size: 0.055,
    transparent: true,
    opacity: 0.55,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const ambientMotes = new THREE.Points(moteGeo, moteMat);
  scene.add(ambientMotes);

  // AAA Lighting Mode Controller (sunset | night | day)
  function setLightingMode(mode = 'sunset') {
    if (mode === 'night') {
      scene.background.set('#040914');
      scene.fog = new THREE.FogExp2('#060d1d', 0.026);
      scene.environmentIntensity = 0.48;
      skyUniforms.uTopColor.value.set('#020611');
      skyUniforms.uHorizonColor.value.set('#0f2347');
      skyUniforms.uBottomColor.value.set('#030812');
      skyUniforms.uSunColor.value.set('#38bdf8');
      starMat.opacity = 0.92;
      hemiLight.color.set('#38bdf8');
      hemiLight.groundColor.set('#0f172a');
      hemiLight.intensity = 0.55;
      sunLight.color.set('#93c5fd');
      sunLight.intensity = 1.1;
      fillLight.color.set('#38bdf8');
      fillLight.intensity = 1.25;
      boothWarmSpot.intensity = 2.1;
      boothCyanSpotL.intensity = 1.85;
      boothCyanSpotR.intensity = 1.85;
      lampEmissiveMat.emissiveIntensity = 3.2;
      volumetricCones.forEach((m) => { m.opacity = 0.085; m.color.set('#38bdf8'); });
      moteMat.opacity = 0.78;
      moteMat.color.set('#7dd3fc');
      bloomPass.strength = 0.52;
      bloomPass.threshold = 0.78;
      renderer.toneMappingExposure = 1.15;
    } else if (mode === 'day') {
      scene.background.set('#cfe6ff');
      scene.fog = new THREE.FogExp2('#d8ecff', 0.014);
      scene.environmentIntensity = 0.9;
      skyUniforms.uTopColor.value.set('#2b6cb0');
      skyUniforms.uHorizonColor.value.set('#dbeefe');
      skyUniforms.uBottomColor.value.set('#9ec5e8');
      skyUniforms.uSunColor.value.set('#fff5d6');
      starMat.opacity = 0.0;
      hemiLight.color.set('#f0f9ff');
      hemiLight.groundColor.set('#3f6e47');
      hemiLight.intensity = 1.25;
      sunLight.color.set('#fff8eb');
      sunLight.intensity = 2.35;
      fillLight.color.set('#bae6fd');
      fillLight.intensity = 0.65;
      boothWarmSpot.intensity = 0.45;
      boothCyanSpotL.intensity = 0.35;
      boothCyanSpotR.intensity = 0.35;
      lampEmissiveMat.emissiveIntensity = 0.4;
      volumetricCones.forEach((m) => { m.opacity = 0.0; });
      moteMat.opacity = 0.16;
      moteMat.color.set('#ffffff');
      bloomPass.strength = 0.18;
      bloomPass.threshold = 0.94;
      renderer.toneMappingExposure = 1.06;
    } else {
      // Default: Golden Hour AAA Showcase
      scene.background.set('#091428');
      scene.fog = new THREE.FogExp2('#0e1c36', 0.02);
      scene.environmentIntensity = 0.68;
      skyUniforms.uTopColor.value.set('#061229');
      skyUniforms.uHorizonColor.value.set('#3b2c4e');
      skyUniforms.uBottomColor.value.set('#0c1b2a');
      skyUniforms.uSunColor.value.set('#ffae42');
      starMat.opacity = 0.55;
      hemiLight.color.set('#93c5fd');
      hemiLight.groundColor.set('#1e293b');
      hemiLight.intensity = 0.85;
      sunLight.color.set('#ffd08a');
      sunLight.intensity = 2.45;
      fillLight.color.set('#38bdf8');
      fillLight.intensity = 0.95;
      boothWarmSpot.intensity = 1.45;
      boothCyanSpotL.intensity = 1.15;
      boothCyanSpotR.intensity = 1.15;
      lampEmissiveMat.emissiveIntensity = 2.2;
      volumetricCones.forEach((m) => { m.opacity = 0.055; m.color.set('#7dd3fc'); });
      moteMat.opacity = 0.55;
      moteMat.color.set('#fde68a');
      bloomPass.strength = 0.38;
      bloomPass.threshold = 0.84;
      renderer.toneMappingExposure = 1.12;
    }
  }

  // =========================================================
  // 1. STADIUM ARTIFICIAL TURF & CONTEXT TENTS
  // =========================================================
  const grassTex = createCanvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#4f9a58';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.035)';
      ctx.fillRect(0, i * (h / 8), w, h / 8);
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 4;
    ctx.strokeRect(12, 12, w - 24, h - 24);
  });
  grassTex.wrapS = grassTex.wrapT = THREE.RepeatWrapping;
  grassTex.repeat.set(8, 8);

  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(54, 54),
    new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.92 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const ghostTentMat = new THREE.MeshStandardMaterial({ color: '#eef2f6', roughness: 0.85, transparent: true, opacity: 0.72 });
  [-7.2, 7.2].forEach((tx) => {
    const g = new THREE.Group();
    const box = new THREE.Mesh(new THREE.BoxGeometry(4.6, 2.5, 2.8), ghostTentMat);
    box.position.y = 1.25;
    const top = new THREE.Mesh(new THREE.ConeGeometry(3.2, 1.0, 4), ghostTentMat);
    top.position.y = 3.0;
    top.rotation.y = Math.PI / 4;
    g.add(box, top);
    g.position.set(tx, 0, -0.4);
    scene.add(g);
  });

  // =========================================================
  // 2. BOOTH STRUCTURE (5.0m W x 3.0m D x 3.6m H)
  // =========================================================
  const boothGroup = new THREE.Group();
  scene.add(boothGroup);

  // AAA Woven Tech Exhibition Carpet Texture (subtle runway guides + fiber grain)
  const carpetTex = createCanvasTexture(1024, 640, (ctx, w, h) => {
    const cGrad = ctx.createLinearGradient(0, 0, w, h);
    cGrad.addColorStop(0, '#0d1d42');
    cGrad.addColorStop(0.5, '#132859');
    cGrad.addColorStop(1, '#0b1838');
    ctx.fillStyle = cGrad;
    ctx.fillRect(0, 0, w, h);

    // Subtle woven micro-grid
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.07)';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 24) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    }
    for (let y = 0; y < h; y += 24) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }

    // Precision architectural perimeter border & center runway accent
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.32)';
    ctx.lineWidth = 5;
    ctx.strokeRect(22, 22, w - 44, h - 44);
    ctx.strokeStyle = 'rgba(255, 200, 44, 0.25)';
    ctx.lineWidth = 2;
    ctx.strokeRect(36, 36, w - 72, h - 72);

    // Subtle glowing center tech emblem circle on carpet
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.18)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(w / 2, h * 0.56, 110, 0, Math.PI * 2);
    ctx.stroke();
  });

  const carpet = new THREE.Mesh(
    new THREE.BoxGeometry(5.02, 0.03, 3.02),
    new THREE.MeshStandardMaterial({ map: carpetTex, roughness: 0.78, metalness: 0.1 })
  );
  carpet.position.set(0, 0.015, 0);
  carpet.receiveShadow = true;
  boothGroup.add(carpet);

  // AAA Emissive Perimeter Floor Frame (brushed dark aluminum + glowing cyan-gold LED edge)
  const floorTrim = new THREE.Mesh(
    new THREE.BoxGeometry(5.14, 0.02, 3.14),
    new THREE.MeshStandardMaterial({
      color: '#ffc82c',
      emissive: '#38bdf8',
      emissiveIntensity: 0.95,
      metalness: 0.55,
      roughness: 0.22
    })
  );
  floorTrim.position.set(0, 0.008, 0);
  boothGroup.add(floorTrim);

  // AAA Brushed Steel Truss Columns + Flanged Base Anchor Plates + Corner Gussets
  const poleMat = new THREE.MeshStandardMaterial({ color: '#dbe4f0', metalness: 0.82, roughness: 0.24 });
  const darkSteelMat = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.85, roughness: 0.28 });
  const ledTubeMat = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    emissive: '#bae6fd',
    emissiveIntensity: 1.65,
    roughness: 0.2
  });

  const polePositions = [
    [-2.46, 1.46],
    [2.46, 1.46],
    [-2.46, -1.46],
    [2.46, -1.46]
  ];
  polePositions.forEach(([px, pz]) => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 2.78, 16), poleMat);
    pole.position.set(px, 1.39, pz);
    pole.castShadow = true;
    boothGroup.add(pole);

    // Flanged steel anchor base plate
    const basePlate = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.04, 12), darkSteelMat);
    basePlate.position.set(px, 0.03, pz);
    boothGroup.add(basePlate);

    // Top truss collar ring
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.08, 12), darkSteelMat);
    collar.position.set(px, 2.74, pz);
    boothGroup.add(collar);

    // Angled structural gusset brace toward center
    const brace = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.035, 0.035), darkSteelMat);
    brace.position.set(px - Math.sign(px) * 0.14, 2.58, pz);
    brace.rotation.z = Math.sign(px) * 0.72;
    boothGroup.add(brace);
  });

  const barFront = new THREE.Mesh(new THREE.BoxGeometry(5.04, 0.075, 0.075), poleMat);
  barFront.position.set(0, 2.76, 1.46);
  const barBack = barFront.clone();
  barBack.position.set(0, 2.76, -1.46);
  const barLeft = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.075, 3.04), poleMat);
  barLeft.position.set(-2.46, 2.76, 0);
  const barRight = barLeft.clone();
  barRight.position.set(2.46, 2.76, 0);
  boothGroup.add(barFront, barBack, barLeft, barRight);

  // Under-truss Architectural LED Light Bars (gives booth real AAA pavilion illumination)
  const frontLedBar = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.018, 0.022), ledTubeMat);
  frontLedBar.position.set(0, 2.71, 1.43);
  const leftLedBar = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.018, 2.55), ledTubeMat);
  leftLedBar.position.set(-2.42, 2.71, 0);
  const rightLedBar = leftLedBar.clone();
  rightLedBar.position.set(2.42, 2.71, 0);
  boothGroup.add(frontLedBar, leftLedBar, rightLedBar);

  // AAA Tensioned Architectural Roof Canopy + Central Steel Ridge Beam
  const roofGroup = new THREE.Group();
  const roofMat = new THREE.MeshStandardMaterial({
    color: '#f8fafc',
    roughness: 0.44,
    metalness: 0.06,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.95
  });
  const roofLeftSlope = new THREE.Mesh(new THREE.BoxGeometry(5.16, 0.045, 1.74), roofMat);
  roofLeftSlope.position.set(0, 3.16, -0.78);
  roofLeftSlope.rotation.x = -0.46;
  roofLeftSlope.castShadow = true;
  const roofRightSlope = new THREE.Mesh(new THREE.BoxGeometry(5.16, 0.045, 1.74), roofMat);
  roofRightSlope.position.set(0, 3.16, 0.78);
  roofRightSlope.rotation.x = 0.46;
  roofRightSlope.castShadow = true;

  const ridgeBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 5.22, 12), darkSteelMat);
  ridgeBeam.rotation.z = Math.PI / 2;
  ridgeBeam.position.set(0, 3.55, 0);
  roofGroup.add(roofLeftSlope, roofRightSlope, ridgeBeam);
  boothGroup.add(roofGroup);

  // AAA Architectural Tech Side Panels with Subtle Cyan Edge Trim
  const sidePanelTex = createCanvasTexture(512, 768, (ctx, w, h) => {
    const sg = ctx.createLinearGradient(0, 0, 0, h);
    sg.addColorStop(0, '#091838');
    sg.addColorStop(1, '#0e2454');
    ctx.fillStyle = sg;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
    ctx.lineWidth = 4;
    ctx.strokeRect(18, 18, w - 36, h - 36);
    ctx.strokeStyle = 'rgba(255, 200, 44, 0.16)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.72);
    ctx.lineTo(w, h * 0.56);
    ctx.stroke();
  });
  const sidePanelMat = new THREE.MeshStandardMaterial({ map: sidePanelTex, roughness: 0.62, metalness: 0.18, side: THREE.DoubleSide });
  const sideLeft = new THREE.Mesh(new THREE.BoxGeometry(0.032, 2.7, 1.5), sidePanelMat);
  sideLeft.position.set(-2.46, 1.37, -0.72);
  const sideRight = sideLeft.clone();
  sideRight.position.set(2.46, 1.37, -0.72);
  boothGroup.add(sideLeft, sideRight);

  // =========================================================
  // 3. REDESIGNED HORIZONTAL HEADER (WITH OFFICIAL UET LOGO & SLOGAN)
  // =========================================================
  const archGroup = new THREE.Group();

  const headerCanvas = document.createElement('canvas');
  headerCanvas.width = 1280;
  headerCanvas.height = 240;
  const headerCtx = headerCanvas.getContext('2d');
  const archTex = new THREE.CanvasTexture(headerCanvas);
  archTex.colorSpace = THREE.SRGBColorSpace;
  archTex.anisotropy = 4;

  function drawHeaderBanner(logoImg = null) {
    const w = headerCanvas.width;
    const h = headerCanvas.height;
    const ctx = headerCtx;

    // Deep architectural midnight-navy gradient (high-taste UET tech identity)
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#051024');
    grad.addColorStop(0.48, '#0a2558');
    grad.addColorStop(1, '#06132b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle diagonal architectural light plane (clean negative space, zero clutter)
    ctx.save();
    ctx.fillStyle = 'rgba(56, 189, 248, 0.065)';
    ctx.beginPath();
    ctx.moveTo(w * 0.52, 0);
    ctx.lineTo(w * 0.78, 0);
    ctx.lineTo(w * 0.64, h);
    ctx.lineTo(w * 0.38, h);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Precision aerospace-tech hairline traces on right flank
    ctx.save();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.28)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(w - 200, 38);
    ctx.lineTo(w - 110, 38);
    ctx.lineTo(w - 78, 70);
    ctx.lineTo(w - 28, 70);
    ctx.moveTo(w - 175, h - 42);
    ctx.lineTo(w - 95, h - 42);
    ctx.lineTo(w - 68, h - 72);
    ctx.lineTo(w - 28, h - 72);
    ctx.stroke();

    // Small glowing optical nodes on right tech traces
    [
      [w - 200, 38, '#38bdf8'],
      [w - 28, 70, '#ffc82c'],
      [w - 175, h - 42, '#ffc82c'],
      [w - 28, h - 72, '#38bdf8']
    ].forEach(([nx, ny, col]) => {
      ctx.beginPath();
      ctx.arc(nx, ny, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = col;
      ctx.fill();
    });
    ctx.restore();

    // Top & bottom precision brushed-gold & cyan accent bars (replaces clunky thick border)
    const topBarGrad = ctx.createLinearGradient(0, 0, w, 0);
    topBarGrad.addColorStop(0, '#00d2ff');
    topBarGrad.addColorStop(0.35, '#ffc82c');
    topBarGrad.addColorStop(0.7, '#ffc82c');
    topBarGrad.addColorStop(1, '#00d2ff');
    ctx.fillStyle = topBarGrad;
    ctx.fillRect(0, 0, w, 7);
    ctx.fillRect(0, h - 7, w, 7);

    // Subtle inner hairline frame
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(16, 16, w - 32, h - 32);

    // Left White Circle Badge holding official VNU-UET Logo
    const logoCx = 136;
    const logoCy = h / 2;
    const logoR = 80;
    ctx.save();
    // Soft ambient sapphire glow behind UET logo badge
    const glowGrad = ctx.createRadialGradient(logoCx, logoCy, logoR * 0.6, logoCx, logoCy, logoR * 1.45);
    glowGrad.addColorStop(0, 'rgba(56, 189, 248, 0.35)');
    glowGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = glowGrad;
    ctx.beginPath();
    ctx.arc(logoCx, logoCy, logoR * 1.45, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(logoCx, logoCy, logoR, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#38bdf8';
    ctx.stroke();

    if (logoImg && logoImg.complete && logoImg.naturalWidth > 0) {
      ctx.beginPath();
      ctx.arc(logoCx, logoCy, logoR - 4, 0, Math.PI * 2);
      ctx.clip();
      const pad = 10;
      const drawSize = (logoR - pad) * 2;
      ctx.drawImage(logoImg, logoCx - drawSize / 2, logoCy - drawSize / 2, drawSize, drawSize);
    } else {
      ctx.fillStyle = '#00427a';
      ctx.font = '800 44px "Be Vietnam Pro", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('UET', logoCx, logoCy);
    }
    ctx.restore();

    // Sleek vertical brushed-gold divider between logo and typography
    const divGrad = ctx.createLinearGradient(0, 38, 0, h - 38);
    divGrad.addColorStop(0, 'rgba(255, 200, 44, 0.15)');
    divGrad.addColorStop(0.5, '#ffc82c');
    divGrad.addColorStop(1, 'rgba(255, 200, 44, 0.15)');
    ctx.fillStyle = divGrad;
    ctx.fillRect(246, 38, 3.5, h - 76);

    // Center-aligned architectural typography block (NO "S-TECH STATION")
    const textCenterX = 710;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';

    // 1. Subtle university kicker
    ctx.fillStyle = '#93c5fd';
    ctx.font = '600 18px "Be Vietnam Pro", sans-serif';
    ctx.fillText('TRƯỜNG ĐẠI HỌC CÔNG NGHỆ – ĐHQGHN  •  VNU-UET', textCenterX, 54);

    // 2. Monumental primary title: "ONE UET" (two-tone crisp white + warm gold)
    ctx.font = '900 76px "Be Vietnam Pro", sans-serif';
    const oneW = ctx.measureText('ONE ').width;
    const uetW = ctx.measureText('UET').width;
    const totalTitleW = oneW + uetW;
    const startX = textCenterX - totalTitleW / 2;

    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffffff';
    ctx.fillText('ONE ', startX, 130);
    ctx.fillStyle = '#ffc82c';
    ctx.fillText('UET', startX + oneW, 130);

    // 3. Official English slogan right beneath
    ctx.textAlign = 'center';
    ctx.fillStyle = '#e0f2fe';
    ctx.font = '700 28px "Be Vietnam Pro", sans-serif';
    ctx.fillText('INNOVATIVE THINKING FOR THE FUTURE', textCenterX, 174);

    // 4. Coalition signature bar
    ctx.fillStyle = '#7dd3fc';
    ctx.font = '600 17px "Be Vietnam Pro", sans-serif';
    ctx.fillText('5SS  ×  RC  ×  uetX  ×  ACUET   |   S-CREATIVE ZONE 2027', textCenterX, 208);

    archTex.needsUpdate = true;
  }

  // Initial draw + load real official UET logo from /assets/uet-logo.png
  drawHeaderBanner(null);
  const uetLogoImg = new Image();
  uetLogoImg.crossOrigin = 'anonymous';
  uetLogoImg.onload = () => drawHeaderBanner(uetLogoImg);
  uetLogoImg.src = './assets/uet-logo.png';

  const archBoard = new THREE.Mesh(
    new THREE.BoxGeometry(4.84, 0.72, 0.065),
    [
      new THREE.MeshStandardMaterial({ color: '#ffc82c', metalness: 0.75, roughness: 0.25 }),
      new THREE.MeshStandardMaterial({ color: '#ffc82c', metalness: 0.75, roughness: 0.25 }),
      new THREE.MeshStandardMaterial({ color: '#0b1f4b', metalness: 0.6, roughness: 0.35 }),
      new THREE.MeshStandardMaterial({ color: '#0b1f4b', metalness: 0.6, roughness: 0.35 }),
      new THREE.MeshStandardMaterial({
        map: archTex,
        emissive: '#ffffff',
        emissiveMap: archTex,
        emissiveIntensity: 0.36,
        roughness: 0.28,
        metalness: 0.12
      }),
      new THREE.MeshStandardMaterial({ color: '#071a3e', roughness: 0.85 })
    ]
  );
  archBoard.position.set(0, 3.12, 1.5);
  archBoard.castShadow = true;
  archGroup.add(archBoard);

  // Twin Architectural Banner Spotlights mounted above the ONE UET header
  [-1.55, 1.55].forEach((sx) => {
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.26, 8), darkSteelMat);
    arm.rotation.x = Math.PI / 2;
    arm.position.set(sx, 3.48, 1.62);
    const lampHead = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.05, 0.08, 12), darkSteelMat);
    lampHead.position.set(sx, 3.45, 1.74);
    lampHead.rotation.x = 0.65;
    const bulb = new THREE.Mesh(
      new THREE.CircleGeometry(0.038, 12),
      new THREE.MeshStandardMaterial({ color: '#fffbeb', emissive: '#fde68a', emissiveIntensity: 2.6 })
    );
    bulb.position.set(0, -0.042, 0);
    bulb.rotation.x = Math.PI / 2;
    lampHead.add(bulb);
    archGroup.add(arm, lampHead);
  });

  // Polished Brushed-Gold 5-Point Star on top center of header
  const starGeo = new THREE.ExtrudeGeometry(createStarShape(0.26, 0.11, 5), {
    depth: 0.045,
    bevelEnabled: true,
    bevelThickness: 0.018,
    bevelSize: 0.016,
    bevelSegments: 2
  });
  const starMesh = new THREE.Mesh(
    starGeo,
    new THREE.MeshStandardMaterial({
      color: '#ffc82c',
      emissive: '#f59e0b',
      emissiveIntensity: 0.28,
      roughness: 0.18,
      metalness: 0.86
    })
  );
  starMesh.position.set(0, 3.62, 1.52);
  starMesh.castShadow = true;
  archGroup.add(starMesh);

  const wingMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.7 });
  [-1, 1].forEach((dir) => {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.1, 0.025), wingMat);
    wing.position.set(dir * 0.4, 3.59, 1.52);
    wing.rotation.z = dir * 0.24;
    archGroup.add(wing);
  });

  // =========================================================
  // 3A. HANGING LED "UET X" SIGNBOARD ON THE FRONT ROOF CROSSBAR
  // =========================================================
  const uetxLedGroup = new THREE.Group();
  uetxLedGroup.position.set(0, 2.48, 1.48);

  const uetxTex = createCanvasTexture(640, 200, (ctx, w, h) => {
    // Dark slate-teal panel matching reference photo
    ctx.fillStyle = '#18323e';
    ctx.beginPath();
    ctx.roundRect(6, 6, w - 12, h - 12, 18);
    ctx.fill();

    // Subtle LED inner glow border
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.lineWidth = 4;
    ctx.stroke();

    // Crisp bright white "UET" + yellow "X" with LED glow
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 132px "Be Vietnam Pro", sans-serif';

    // White "UET" with subtle soft glow
    ctx.save();
    ctx.shadowColor = '#e0f2fe';
    ctx.shadowBlur = 18;
    ctx.fillStyle = '#f8fafc';
    ctx.fillText('UET', w * 0.37, h / 2 + 8);
    ctx.restore();

    // Yellow "X" with warm LED glow
    ctx.save();
    ctx.shadowColor = '#facc15';
    ctx.shadowBlur = 22;
    ctx.fillStyle = '#facc15';
    ctx.fillText('X', w * 0.78, h / 2 + 8);
    ctx.restore();

    // Thin dark outline for sharp outdoor daytime readability
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.45)';
    ctx.strokeText('UET', w * 0.37, h / 2 + 8);
    ctx.strokeText('X', w * 0.78, h / 2 + 8);
  });

  const uetxFaceMat = new THREE.MeshStandardMaterial({
    map: uetxTex,
    emissive: '#f8fafc',
    emissiveMap: uetxTex,
    emissiveIntensity: 0.75,
    roughness: 0.28
  });

  const uetxPanel = new THREE.Mesh(
    new THREE.BoxGeometry(1.18, 0.36, 0.045),
    [
      new THREE.MeshStandardMaterial({ color: '#0f232c', roughness: 0.5 }),
      new THREE.MeshStandardMaterial({ color: '#0f232c', roughness: 0.5 }),
      new THREE.MeshStandardMaterial({ color: '#0f232c', roughness: 0.5 }),
      new THREE.MeshStandardMaterial({ color: '#0f232c', roughness: 0.5 }),
      uetxFaceMat,
      new THREE.MeshStandardMaterial({ color: '#0f232c', roughness: 0.8 })
    ]
  );
  uetxPanel.castShadow = true;
  uetxLedGroup.add(uetxPanel);

  // Two metal hanging wires connecting UET X sign up to front roof crossbar (y=2.76)
  const wireMat = new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.7, roughness: 0.3 });
  [-0.44, 0.44].forEach((wx) => {
    const hanger = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.14, 8), wireMat);
    hanger.position.set(wx, 0.23, 0);
    uetxLedGroup.add(hanger);
  });

  // Subtle LED wash light underneath the hanging UET X sign
  const uetxGlowLight = new THREE.PointLight('#bae6fd', 0.45, 2.2);
  uetxGlowLight.position.set(0, -0.08, 0.18);
  uetxLedGroup.add(uetxGlowLight);

  archGroup.add(uetxLedGroup);

  // Split front bunting neatly to left & right of the hanging UET X LED sign
  archGroup.add(
    createBuntingLine(
      new THREE.Vector3(-2.45, 2.74, 1.52),
      new THREE.Vector3(-0.66, 2.74, 1.52),
      0.19,
      8,
      ['#ffc82c', '#00d2ff', '#ffffff', '#0b1f4b']
    )
  );
  archGroup.add(
    createBuntingLine(
      new THREE.Vector3(0.66, 2.74, 1.52),
      new THREE.Vector3(2.45, 2.74, 1.52),
      0.19,
      8,
      ['#ffc82c', '#00d2ff', '#ffffff', '#22c55e']
    )
  );
  boothGroup.add(archGroup);

  // =========================================================
  // 3B. REDESIGNED 2 GATE SIDES (LEFT: 5SS CHECK-IN | RIGHT: RC×uetX×ACUET & QR)
  // =========================================================
  const animatedFlags = [];

  boothGroup.add(createSpiralRibbonPole(-2.46, 1.46, 2.76, '#0b1f4b', '#ffc82c'));
  boothGroup.add(createSpiralRibbonPole(2.46, 1.46, 2.76, '#ffc82c', '#111827'));

  const leftBalloons = createBalloonCluster(['#0b1f4b', '#ffc82c', '#00d2ff']);
  leftBalloons.position.set(-2.55, 2.72, 1.52);
  boothGroup.add(leftBalloons);

  const rightBalloons = createBalloonCluster(['#ffc82c', '#111827', '#00d2ff']);
  rightBalloons.position.set(2.55, 2.72, 1.52);
  boothGroup.add(rightBalloons);

  const leftPennantTex = createCanvasTexture(180, 480, (ctx, w, h) => {
    ctx.fillStyle = '#0b1f4b';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#ffc82c';
    ctx.lineWidth = 10;
    ctx.strokeRect(8, 8, w - 16, h - 16);

    ctx.fillStyle = '#ffc82c';
    drawCanvasStar(ctx, w / 2, 95, 48, 20, 5);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = '800 32px "Be Vietnam Pro", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('5SS', w / 2, 195);
    ctx.fillStyle = '#38bdf8';
    ctx.font = '700 22px "Be Vietnam Pro", sans-serif';
    ctx.fillText('SINH VIÊN', w / 2, 248);
    ctx.fillText('5 TỐT', w / 2, 282);
    ctx.fillStyle = '#ffc82c';
    ctx.font = '800 24px "Be Vietnam Pro", sans-serif';
    ctx.fillText('VNU-UET', w / 2, 348);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '700 18px "Be Vietnam Pro", sans-serif';
    ctx.fillText('77 NĂM 09/01', w / 2, 415);
  });
  const leftPennant = createHangingClubFlag({
    width: 0.44,
    height: 1.18,
    texture: leftPennantTex,
    rodColor: '#ffc82c'
  });
  leftPennant.position.set(-2.54, 2.58, 1.56);
  leftPennant.rotation.y = 0.22;
  boothGroup.add(leftPennant);
  animatedFlags.push({ obj: leftPennant, phase: 0.4, amp: 0.045, axis: 'x' });

  // Handmade Hollow Cardboard Check-in Frame (Left)
  const checkinGroup = new THREE.Group();
  checkinGroup.position.set(-2.96, 0, 1.55);
  checkinGroup.rotation.y = 0.3;

  const kraftMat = new THREE.MeshStandardMaterial({ color: '#c68b59', roughness: 0.88 });
  const frameNavyMat = new THREE.MeshStandardMaterial({ color: '#0b1f4b', roughness: 0.72 });

  const legL = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.45, 0.05), kraftMat);
  legL.position.set(-0.32, 0.72, -0.08);
  legL.rotation.x = 0.14;
  const legR = legL.clone();
  legR.position.x = 0.32;
  checkinGroup.add(legL, legR);

  const fTopTex = createCanvasTexture(320, 72, (ctx, w, h) => {
    ctx.fillStyle = '#0b1f4b';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#ffc82c';
    ctx.lineWidth = 6;
    ctx.strokeRect(4, 4, w - 8, h - 8);
    ctx.fillStyle = '#ffc82c';
    ctx.font = '800 24px "Be Vietnam Pro", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('★ CHECK-IN 77 NĂM 09/01 ★', w / 2, 44);
  });
  const fBotTex = createCanvasTexture(320, 72, (ctx, w, h) => {
    ctx.fillStyle = '#0b1f4b';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 19px "Be Vietnam Pro", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('5SS × RC × uetX × ACUET', w / 2, 44);
  });

  const frameTop = new THREE.Mesh(
    new THREE.BoxGeometry(0.84, 0.16, 0.04),
    new THREE.MeshStandardMaterial({ map: fTopTex, roughness: 0.7 })
  );
  frameTop.position.set(0, 1.56, 0.02);
  const frameBot = new THREE.Mesh(
    new THREE.BoxGeometry(0.84, 0.16, 0.04),
    new THREE.MeshStandardMaterial({ map: fBotTex, roughness: 0.7 })
  );
  frameBot.position.set(0, 0.72, 0.02);
  const frameLeft = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.84, 0.04), frameNavyMat);
  frameLeft.position.set(-0.365, 1.14, 0.02);
  const frameRight = frameLeft.clone();
  frameRight.position.x = 0.365;

  const miniStar = new THREE.Mesh(
    new THREE.ExtrudeGeometry(createStarShape(0.09, 0.04, 5), { depth: 0.015, bevelEnabled: false }),
    new THREE.MeshStandardMaterial({ color: '#ffc82c', roughness: 0.5 })
  );
  miniStar.position.set(0.38, 1.62, 0.05);
  checkinGroup.add(frameTop, frameBot, frameLeft, frameRight, miniStar);
  boothGroup.add(checkinGroup);

  // Right Pennant: RC × uetX × ACUET
  const rightPennantTex = createCanvasTexture(180, 480, (ctx, w, h) => {
    ctx.fillStyle = '#111827';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#ffc82c';
    ctx.fillRect(0, 0, w, 138);
    ctx.strokeStyle = '#ffc82c';
    ctx.lineWidth = 10;
    ctx.strokeRect(8, 8, w - 16, h - 16);

    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.arc(w / 2, 70, 32, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffc82c';
    ctx.beginPath();
    ctx.arc(w / 2, 70, 14, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffc82c';
    ctx.font = '800 32px "Be Vietnam Pro", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('RC', w / 2, 200);
    ctx.fillStyle = '#00d2ff';
    ctx.font = '800 26px "Be Vietnam Pro", sans-serif';
    ctx.fillText('uetX', w / 2, 255);
    ctx.fillStyle = '#a78bfa';
    ctx.font = '800 26px "Be Vietnam Pro", sans-serif';
    ctx.fillText('ACUET', w / 2, 312);
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 18px "Be Vietnam Pro", sans-serif';
    ctx.fillText('TECH × SPACE', w / 2, 385);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillText('MAKE IN UET', w / 2, 422);
  });
  const rightPennant = createHangingClubFlag({
    width: 0.44,
    height: 1.18,
    texture: rightPennantTex,
    rodColor: '#111827'
  });
  rightPennant.position.set(2.54, 2.58, 1.56);
  rightPennant.rotation.y = -0.22;
  boothGroup.add(rightPennant);
  animatedFlags.push({ obj: rightPennant, phase: 1.9, amp: 0.045, axis: 'x' });

  const signEntries = [
    { text: '← TRẠM 1: MAZE & UAV', y: 1.25, bg: '#0284c7', rot: 0.14 },
    { text: '↑ TRẠM 4: ROBOT PHÂN RÁC', y: 1.02, bg: '#16a34a', rot: -0.08 },
    { text: '→ TRẠM 2-3: DÂY & VISA', y: 0.79, bg: '#d97706', rot: 0.1 }
  ];
  signEntries.forEach((s) => {
    const sTex = createCanvasTexture(340, 64, (ctx, w, h) => {
      ctx.fillStyle = s.bg;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 5;
      ctx.strokeRect(4, 4, w - 8, h - 8);
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 21px "Be Vietnam Pro", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(s.text, w / 2, h / 2 + 1);
    });
    const signBoard = new THREE.Mesh(
      new THREE.BoxGeometry(0.7, 0.15, 0.025),
      new THREE.MeshStandardMaterial({ map: sTex, roughness: 0.75 })
    );
    signBoard.position.set(2.36, s.y, 1.54);
    signBoard.rotation.z = s.rot * 0.35;
    signBoard.rotation.y = -0.18;
    boothGroup.add(signBoard);
  });

  // Handmade A-Frame QR Vote Board (Right)
  const qrGroup = new THREE.Group();
  qrGroup.position.set(2.96, 0, 1.54);
  qrGroup.rotation.y = -0.28;

  const qrTex = createCanvasTexture(256, 380, (ctx, w, h) => {
    ctx.fillStyle = '#c68b59';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#0b1f4b';
    ctx.fillRect(14, 14, w - 28, h - 28);
    ctx.strokeStyle = '#ffc82c';
    ctx.lineWidth = 6;
    ctx.strokeRect(18, 18, w - 36, h - 36);

    ctx.fillStyle = '#ffc82c';
    ctx.font = '800 26px "Be Vietnam Pro", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('QUÉT QR VOTE', w / 2, 56);

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(42, 78, 172, 172);
    ctx.fillStyle = '#0b1f4b';
    const blocks = [
      [54, 90, 40, 40], [162, 90, 40, 40], [54, 198, 40, 40],
      [110, 108, 20, 20], [108, 144, 34, 34], [160, 156, 26, 26],
      [112, 198, 26, 26], [154, 202, 38, 30]
    ];
    blocks.forEach(([x, y, bw, bh]) => ctx.fillRect(x, y, bw, bh));

    ctx.fillStyle = '#ffffff';
    ctx.font = '800 22px "Be Vietnam Pro", sans-serif';
    ctx.fillText('GIAN TRẠI UET', w / 2, 294);
    ctx.fillStyle = '#38bdf8';
    ctx.font = '700 17px "Be Vietnam Pro", sans-serif';
    ctx.fillText('CHƠI 60s • NHẬN QUÀ', w / 2, 330);
  });

  const qrFront = new THREE.Mesh(
    new THREE.BoxGeometry(0.64, 1.12, 0.035),
    new THREE.MeshStandardMaterial({ map: qrTex, roughness: 0.65 })
  );
  qrFront.position.set(0, 0.56, 0.12);
  qrFront.rotation.x = -0.18;
  qrFront.castShadow = true;

  const qrBack = new THREE.Mesh(new THREE.BoxGeometry(0.64, 1.12, 0.035), kraftMat);
  qrBack.position.set(0, 0.56, -0.12);
  qrBack.rotation.x = 0.18;
  qrGroup.add(qrFront, qrBack);
  boothGroup.add(qrGroup);

  // =========================================================
  // 4. HANDMADE BACKGROUND WALL + 2 CROSSED POLE FLAGS (CỜ CÓ CHUÔI ĐỂ CHÉO)
  // =========================================================
  const backdropTex = createCanvasTexture(1024, 640, (ctx, w, h) => {
    ctx.fillStyle = '#0d2252';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = 'rgba(255,255,255,0.025)';
    for (let x = 0; x < w; x += 28) {
      ctx.fillRect(x, 0, 12, h);
    }

    ctx.fillStyle = '#c68b59';
    ctx.fillRect(w * 0.24, 34, w * 0.52, 68);
    ctx.strokeStyle = '#ffc82c';
    ctx.lineWidth = 4;
    ctx.strokeRect(w * 0.24 + 6, 40, w * 0.52 - 12, 56);
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 28px "Be Vietnam Pro", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('CÂY CÔNG NGHỆ 5 TỐT • ECO-BOT', w / 2, 78);

    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(w / 2, h - 80);
    ctx.lineTo(w / 2, 240);
    const branches = [
      [w / 2, 430, 390, 355, 325, 355],
      [w / 2, 430, 634, 355, 699, 355],
      [w / 2, 345, 415, 270, 355, 240],
      [w / 2, 345, 609, 270, 669, 240]
    ];
    branches.forEach(([x1, y1, x2, y2, x3, y3]) => {
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.lineTo(x3, y3);
    });
    ctx.stroke();

    const leaves = [
      [330, 345, '#4ade80'], [375, 305, '#facc15'], [415, 365, '#86efac'],
      [360, 235, '#4ade80'], [420, 255, '#facc15'], [605, 255, '#fde047'],
      [665, 235, '#4ade80'], [645, 350, '#86efac'], [695, 340, '#facc15'],
      [460, 305, '#4ade80'], [565, 300, '#4ade80'], [512, 270, '#fde047']
    ];
    leaves.forEach(([lx, ly, col]) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.ellipse(lx, ly, 20, 13, -0.35, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.fillStyle = '#93c5fd';
    ctx.font = '700 20px "Be Vietnam Pro", sans-serif';
    ctx.fillText('ĐẠO ĐỨC  •  HỌC TẬP  •  THỂ LỰC  •  TÌNH NGUYỆN  •  HỘI NHẬP', w / 2, h - 26);
  });

  const backdropMesh = new THREE.Mesh(
    new THREE.BoxGeometry(4.88, 2.7, 0.05),
    new THREE.MeshStandardMaterial({ map: backdropTex, roughness: 0.88 })
  );
  backdropMesh.position.set(0, 1.38, -1.42);
  backdropMesh.receiveShadow = true;
  boothGroup.add(backdropMesh);

  // Decorative Crossed-Flag Wall Bracket / Gold Medallion at intersection
  const crossedFlagsGroup = new THREE.Group();
  crossedFlagsGroup.position.set(0, 1.48, -1.32);

  // Horizontal SV5T Flag Texture (landscape 3:2)
  const flag5SSTex = createCanvasTexture(480, 320, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#091a42');
    grad.addColorStop(1, '#153478');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = '#ffc82c';
    ctx.lineWidth = 14;
    ctx.strokeRect(10, 10, w - 20, h - 20);

    ctx.fillStyle = '#ffc82c';
    drawCanvasStar(ctx, w * 0.34, h / 2, 74, 32, 5);
    ctx.fill();

    ctx.fillStyle = '#0b1f4b';
    ctx.beginPath();
    ctx.arc(w * 0.34, h / 2 + 2, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 20px "Be Vietnam Pro", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('5SS', w * 0.34, h / 2 + 3);

    ctx.fillStyle = '#ffffff';
    ctx.font = '800 40px "Be Vietnam Pro", sans-serif';
    ctx.fillText('SV5T', w * 0.72, h * 0.38);
    ctx.fillStyle = '#ffc82c';
    ctx.font = '700 22px "Be Vietnam Pro", sans-serif';
    ctx.fillText('SINH VIÊN 5 TỐT', w * 0.72, h * 0.56);
    ctx.fillStyle = '#93c5fd';
    ctx.font = '700 20px "Be Vietnam Pro", sans-serif';
    ctx.fillText('VNU-UET', w * 0.72, h * 0.72);
  });

  // Horizontal RC Flag Texture (landscape 3:2)
  const flagRCTex = createCanvasTexture(480, 320, (ctx, w, h) => {
    ctx.fillStyle = '#111827';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#ffc82c';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(w * 0.58, 0);
    ctx.lineTo(w * 0.42, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.moveTo(w * 0.56, 0);
    ctx.lineTo(w * 0.6, 0);
    ctx.lineTo(w * 0.44, h);
    ctx.lineTo(w * 0.4, h);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#ffc82c';
    ctx.lineWidth = 14;
    ctx.strokeRect(10, 10, w - 20, h - 20);

    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.arc(w * 0.28, h / 2, 58, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.fillStyle = '#ffc82c';
    ctx.font = '800 44px "Be Vietnam Pro", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('RC', w * 0.28, h / 2 + 2);

    ctx.fillStyle = '#ffc82c';
    ctx.font = '800 34px "Be Vietnam Pro", sans-serif';
    ctx.fillText('ROBOTICS', w * 0.74, h * 0.38);
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 22px "Be Vietnam Pro", sans-serif';
    ctx.fillText('UET CLUB', w * 0.74, h * 0.56);
    ctx.fillStyle = '#38bdf8';
    ctx.font = '700 18px "Be Vietnam Pro", sans-serif';
    ctx.fillText('GEN 5.0', w * 0.74, h * 0.72);
  });

  // SV5T Flag on pole angled up-left
  const sv5tPoleFlag = createPoleFlag({
    poleLength: 2.08,
    flagW: 1.05,
    flagH: 0.7,
    texture: flag5SSTex,
    side: 'left',
    poleColor: '#d4af37',
    gripColor: '#0b1f4b'
  });
  sv5tPoleFlag.group.position.set(0.68, -0.78, 0.0);
  sv5tPoleFlag.group.rotation.z = 0.62; // leans toward top-left
  crossedFlagsGroup.add(sv5tPoleFlag.group);
  animatedFlags.push({ obj: sv5tPoleFlag.clothPivot, phase: 0, amp: 0.07, axis: 'y' });

  // RC Flag on pole angled up-right (crosses SV5T pole right in the center!)
  const rcPoleFlag = createPoleFlag({
    poleLength: 2.08,
    flagW: 1.05,
    flagH: 0.7,
    texture: flagRCTex,
    side: 'right',
    poleColor: '#d4af37',
    gripColor: '#111827'
  });
  rcPoleFlag.group.position.set(-0.68, -0.78, 0.04);
  rcPoleFlag.group.rotation.z = -0.62; // leans toward top-right
  crossedFlagsGroup.add(rcPoleFlag.group);
  animatedFlags.push({ obj: rcPoleFlag.clothPivot, phase: 2.2, amp: 0.07, axis: 'y' });

  // Small brass holder rosette where the two poles cross
  const crossHolder = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.11, 0.06, 20),
    new THREE.MeshStandardMaterial({ color: '#ffc82c', metalness: 0.65, roughness: 0.25 })
  );
  crossHolder.rotation.x = Math.PI / 2;
  crossHolder.position.set(0, -0.02, 0.04);
  crossedFlagsGroup.add(crossHolder);

  boothGroup.add(crossedFlagsGroup);

  const backBunting = createBuntingLine(
    new THREE.Vector3(-2.35, 2.66, -1.32),
    new THREE.Vector3(2.35, 2.66, -1.32),
    0.2,
    16,
    ['#ffc82c', '#ffffff', '#00d2ff', '#4ade80']
  );
  boothGroup.add(backBunting);

  function makeDrapedTable(w, h, d, clothColor = '#17367a') {
    const g = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      new THREE.MeshStandardMaterial({ color: clothColor, roughness: 0.85 })
    );
    body.position.y = h / 2;
    body.castShadow = true;
    body.receiveShadow = true;
    const top = new THREE.Mesh(
      new THREE.BoxGeometry(w + 0.03, 0.03, d + 0.03),
      new THREE.MeshStandardMaterial({ color: '#1e40af', roughness: 0.65 })
    );
    top.position.y = h + 0.015;
    top.receiveShadow = true;
    g.add(body, top);
    return g;
  }

  // =========================================================
  // 5. STATION 1 (LEFT, uetX × ACUET): MICROMOUSE MAZE + ACUET UAV/DRONE
  // =========================================================
  const st1Table = makeDrapedTable(0.85, 0.76, 1.75, '#17367a');
  st1Table.position.set(-1.85, 0.02, 0.08);
  boothGroup.add(st1Table);

  const mazeGroup = new THREE.Group();
  mazeGroup.position.set(-1.85, 0.8, 0.35);
  const mazeBase = new THREE.Mesh(
    new THREE.BoxGeometry(0.68, 0.03, 0.68),
    new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.7 })
  );
  mazeGroup.add(mazeBase);
  const wallMat = new THREE.MeshStandardMaterial({ color: '#f5d08a', roughness: 0.6 });
  const walls = [
    [0, 0.045, -0.33, 0.68, 0.07, 0.025],
    [0, 0.045, 0.33, 0.68, 0.07, 0.025],
    [-0.33, 0.045, 0, 0.025, 0.07, 0.68],
    [0.33, 0.045, 0, 0.025, 0.07, 0.68],
    [-0.12, 0.045, -0.08, 0.025, 0.07, 0.42],
    [0.12, 0.045, 0.08, 0.025, 0.07, 0.42],
    [0, 0.045, 0, 0.24, 0.07, 0.025]
  ];
  walls.forEach(([x, y, z, sx, sy, sz]) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), wallMat);
    m.position.set(x, y, z);
    mazeGroup.add(m);
  });

  const mouseBot = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.045, 0.09),
    new THREE.MeshStandardMaterial({ color: '#22c55e', emissive: '#16a34a', emissiveIntensity: 0.35 })
  );
  mouseBot.position.set(-0.22, 0.04, 0.22);
  mazeGroup.add(mouseBot);
  boothGroup.add(mazeGroup);

  const uavStand = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.1, 0.22, 14),
    new THREE.MeshStandardMaterial({ color: '#4f46e5', roughness: 0.5 })
  );
  uavStand.position.set(-1.85, 0.9, -0.45);
  boothGroup.add(uavStand);

  const droneGroup = new THREE.Group();
  droneGroup.position.set(-1.85, 1.07, -0.45);
  const droneBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.06, 0.18),
    new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.5, roughness: 0.3 })
  );
  droneGroup.add(droneBody);
  const droneProps = [];
  [
    [-0.2, -0.2],
    [0.2, -0.2],
    [-0.2, 0.2],
    [0.2, 0.2]
  ].forEach(([dx, dz]) => {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.02, 0.025), new THREE.MeshStandardMaterial({ color: '#818cf8' }));
    arm.position.set(dx * 0.55, 0, dz * 0.55);
    arm.rotation.y = dx * dz > 0 ? -Math.PI / 4 : Math.PI / 4;
    const prop = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.008, 0.022), new THREE.MeshStandardMaterial({ color: '#facc15' }));
    prop.position.set(dx, 0.035, dz);
    droneProps.push(prop);
    droneGroup.add(arm, prop);
  });
  boothGroup.add(droneGroup);

  // =========================================================
  // 6. STATION 4 (CENTER-BACK, RC × 5SS): ROBOTIC ARM WASTE SORTER + 3 MINI BINS
  // =========================================================
  const st4Table = makeDrapedTable(1.75, 0.76, 0.72, '#134e4a');
  st4Table.position.set(0, 0.02, -0.92);
  boothGroup.add(st4Table);

  const armBaseGroup = new THREE.Group();
  armBaseGroup.position.set(0.0, 0.8, -1.04);
  const armPedestal = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.13, 0.09, 18),
    new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.4 })
  );
  armPedestal.position.y = 0.045;
  armBaseGroup.add(armPedestal);

  const armJoint1 = new THREE.Group();
  armJoint1.position.y = 0.09;
  const link1 = new THREE.Mesh(
    new THREE.BoxGeometry(0.065, 0.32, 0.065),
    new THREE.MeshStandardMaterial({ color: '#facc15', roughness: 0.35 })
  );
  link1.position.y = 0.16;
  armJoint1.add(link1);

  const armJoint2 = new THREE.Group();
  armJoint2.position.y = 0.32;
  const link2 = new THREE.Mesh(
    new THREE.BoxGeometry(0.052, 0.28, 0.052),
    new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.4 })
  );
  link2.position.set(0, 0.11, 0.07);
  link2.rotation.x = 0.75;
  const claw = new THREE.Mesh(
    new THREE.BoxGeometry(0.1, 0.035, 0.08),
    new THREE.MeshStandardMaterial({ color: '#00d2ff', metalness: 0.4 })
  );
  claw.position.set(0, 0.21, 0.17);
  const heldWaste = new THREE.Mesh(
    new THREE.BoxGeometry(0.05, 0.05, 0.05),
    new THREE.MeshStandardMaterial({ color: '#4ade80', roughness: 0.6 })
  );
  heldWaste.position.set(0, 0.17, 0.19);
  armJoint2.add(link2, claw, heldWaste);
  armJoint1.add(armJoint2);
  armBaseGroup.add(armJoint1);
  boothGroup.add(armBaseGroup);

  const binSpecs = [
    { x: -0.28, color: '#16a34a', label: 'HỮU CƠ' },
    { x: 0.0, color: '#eab308', label: 'TÁI CHẾ' },
    { x: 0.28, color: '#64748b', label: 'VÔ CƠ' }
  ];
  binSpecs.forEach((b) => {
    const binTex = createCanvasTexture(128, 128, (ctx, w, h) => {
      ctx.fillStyle = b.color;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 6;
      ctx.strokeRect(6, 6, w - 12, h - 12);
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 22px "Be Vietnam Pro", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(b.label, w / 2, h / 2);
    });
    const binMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.19, 0.18, 0.16),
      [
        new THREE.MeshStandardMaterial({ color: b.color }),
        new THREE.MeshStandardMaterial({ color: b.color }),
        new THREE.MeshStandardMaterial({ color: '#0f172a' }),
        new THREE.MeshStandardMaterial({ color: b.color }),
        new THREE.MeshStandardMaterial({ map: binTex }),
        new THREE.MeshStandardMaterial({ color: b.color })
      ]
    );
    binMesh.position.set(b.x, 0.89, -0.72);
    binMesh.castShadow = true;
    boothGroup.add(binMesh);
  });

  const domeGroup = new THREE.Group();
  domeGroup.position.set(-0.62, 0.8, -0.92);
  const domeBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.18, 0.07, 18),
    new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.5 })
  );
  domeBase.position.y = 0.035;
  const sproutMat = new THREE.MeshStandardMaterial({ color: '#22c55e', roughness: 0.65 });
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2;
    const rad = 0.04 + (i % 3) * 0.035;
    const stem = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.07, 5), sproutMat);
    stem.position.set(Math.cos(angle) * rad, 0.095, Math.sin(angle) * rad);
    domeGroup.add(stem);
  }
  const glassDome = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshPhysicalMaterial({ color: '#ecfeff', transparent: true, opacity: 0.36, roughness: 0.1 })
  );
  glassDome.position.y = 0.07;
  domeGroup.add(domeBase, glassDome);
  boothGroup.add(domeGroup);

  const leafBasket = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.09, 0.18),
    new THREE.MeshStandardMaterial({ color: '#b45309', roughness: 0.9 })
  );
  leafBasket.position.set(0.62, 0.84, -0.88);
  boothGroup.add(leafBasket);

  // =========================================================
  // 7. STATION 2 (RIGHT-BACK, 5SS): STEADY-HAND WIRE BUZZ ONLY (5SS DIY)
  // =========================================================
  const st23Table = makeDrapedTable(0.85, 0.76, 1.85, '#17367a');
  st23Table.position.set(1.85, 0.02, 0.12);
  boothGroup.add(st23Table);

  const wireBase = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.04, 0.76),
    new THREE.MeshStandardMaterial({ color: '#b45309', roughness: 0.8 })
  );
  wireBase.position.set(1.85, 0.81, -0.35);
  boothGroup.add(wireBase);

  const wireCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(1.85, 0.83, -0.68),
    new THREE.Vector3(1.76, 1.18, -0.52),
    new THREE.Vector3(1.96, 1.02, -0.35),
    new THREE.Vector3(1.80, 1.22, -0.18),
    new THREE.Vector3(1.85, 0.83, -0.02)
  ]);
  const wireMesh = new THREE.Mesh(
    new THREE.TubeGeometry(wireCurve, 30, 0.013, 8, false),
    new THREE.MeshStandardMaterial({ color: '#f59e0b', metalness: 0.7, roughness: 0.25 })
  );
  boothGroup.add(wireMesh);

  const buzzLed = new THREE.Mesh(
    new THREE.SphereGeometry(0.046, 12, 12),
    new THREE.MeshStandardMaterial({ color: '#ef4444', emissive: '#dc2626', emissiveIntensity: 0.9 })
  );
  buzzLed.position.set(1.64, 0.88, -0.35);
  boothGroup.add(buzzLed);

  // =========================================================
  // 8. STATION 3 (RIGHT-FRONT, 5SS): 8-LANGUAGE SPIN WHEEL + CODE BOARD
  // =========================================================
  const wheelTex = createCanvasTexture(512, 512, (ctx, w, h) => {
    const cx = w / 2;
    const cy = h / 2;
    const r = 240;
    const slices = [
      { label: 'EN', color: '#1d4ed8' },
      { label: 'JP', color: '#ef4444' },
      { label: 'KR', color: '#0ea5e9' },
      { label: 'CN', color: '#dc2626' },
      { label: 'FR', color: '#2563eb' },
      { label: 'DE', color: '#eab308' },
      { label: 'ES', color: '#f97316' },
      { label: 'RU', color: '#6366f1' }
    ];
    slices.forEach((s, i) => {
      const a0 = (i / slices.length) * Math.PI * 2;
      const a1 = ((i + 1) / slices.length) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, a0, a1);
      ctx.closePath();
      ctx.fillStyle = s.color;
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 6;
      ctx.stroke();

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate((a0 + a1) / 2);
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 38px "Be Vietnam Pro", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(s.label, r * 0.65, 0);
      ctx.restore();
    });
    ctx.beginPath();
    ctx.arc(cx, cy, 34, 0, Math.PI * 2);
    ctx.fillStyle = '#0b1f4b';
    ctx.fill();
    ctx.strokeStyle = '#ffc82c';
    ctx.lineWidth = 6;
    ctx.stroke();
  });

  const spinWheelStand = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.22, 0.14),
    new THREE.MeshStandardMaterial({ color: '#b45309', roughness: 0.7 })
  );
  spinWheelStand.position.set(1.75, 0.9, 0.62);
  boothGroup.add(spinWheelStand);

  const spinWheelMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.24, 0.035, 32),
    [
      new THREE.MeshStandardMaterial({ color: '#facc15' }),
      new THREE.MeshStandardMaterial({ map: wheelTex }),
      new THREE.MeshStandardMaterial({ map: wheelTex })
    ]
  );
  spinWheelMesh.rotation.z = Math.PI / 2;
  spinWheelMesh.rotation.y = Math.PI / 2;
  spinWheelMesh.position.set(1.75, 1.11, 0.62);
  spinWheelMesh.castShadow = true;
  boothGroup.add(spinWheelMesh);

  const codeBoardTex = createCanvasTexture(256, 320, (ctx, w, h) => {
    ctx.fillStyle = '#c68b59';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(14, 14, w - 28, h - 28);
    ctx.fillStyle = '#0b1f4b';
    ctx.font = '800 24px "Be Vietnam Pro", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HELLO, WORLD!', w / 2, 60);
    ctx.font = '700 20px "Be Vietnam Pro", sans-serif';
    ctx.fillStyle = '#0284c7';
    ctx.fillText('Bonjour • こんにちは', w / 2, 118);
    ctx.fillStyle = '#16a34a';
    ctx.fillText('Never Give Up', w / 2, 178);
    ctx.fillStyle = '#0f172a';
    ctx.font = '700 18px monospace';
    ctx.fillText('print("Hello 9/1")', w / 2, 240);
  });
  const codeBoard = new THREE.Mesh(
    new THREE.BoxGeometry(0.03, 0.42, 0.34),
    new THREE.MeshStandardMaterial({ map: codeBoardTex, roughness: 0.6 })
  );
  codeBoard.position.set(2.08, 1.01, 0.85);
  codeBoard.rotation.y = -0.35;
  boothGroup.add(codeBoard);

  // =========================================================
  // 9. STATION 5 & OUTSIDE FRONT MAGNET (SPIDER ROBOT + DIY TAPE TRACK)
  // =========================================================
  const exitDesk = makeDrapedTable(0.95, 0.74, 0.48, '#0b1f4b');
  exitDesk.position.set(0.35, 0.02, 1.05);
  boothGroup.add(exitDesk);

  const prizeBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.24, 0.28),
    new THREE.MeshStandardMaterial({ color: '#ffc82c', roughness: 0.5 })
  );
  prizeBox.position.set(0.35, 0.89, 1.05);
  prizeBox.castShadow = true;
  boothGroup.add(prizeBox);

  const matTex = createCanvasTexture(512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#ffc82c';
    ctx.lineWidth = 12;
    ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.setLineDash([22, 14]);
    ctx.strokeStyle = '#00d2ff';
    ctx.lineWidth = 6;
    ctx.strokeRect(42, 42, w - 84, h - 84);
    ctx.setLineDash([]);
    ctx.fillStyle = '#e0f2fe';
    ctx.font = '800 30px "Be Vietnam Pro", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ROBOT ZONE • RC × UET', w / 2, h / 2 + 10);
  });
  const frontMat = new THREE.Mesh(
    new THREE.BoxGeometry(2.5, 0.015, 1.25),
    new THREE.MeshStandardMaterial({ map: matTex, roughness: 0.85 })
  );
  frontMat.position.set(-0.35, 0.008, 2.32);
  frontMat.receiveShadow = true;
  boothGroup.add(frontMat);

  const spiderGroup = new THREE.Group();
  spiderGroup.position.set(-0.55, 0.14, 2.3);
  const spiderBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.15, 0.07, 8),
    new THREE.MeshStandardMaterial({ color: '#facc15', roughness: 0.35, metalness: 0.25 })
  );
  spiderBody.castShadow = true;
  spiderGroup.add(spiderBody);
  const spiderLegs = [];
  [
    [1, 1],
    [-1, 1],
    [1, -1],
    [-1, -1]
  ].forEach(([sx, sz]) => {
    const legPivot = new THREE.Group();
    legPivot.position.set(sx * 0.12, 0, sz * 0.12);
    const femur = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 0.025, 0.025),
      new THREE.MeshStandardMaterial({ color: '#111827' })
    );
    femur.position.set(sx * 0.08, -0.02, 0);
    femur.rotation.z = -sx * 0.35;
    const tibia = new THREE.Mesh(
      new THREE.BoxGeometry(0.025, 0.13, 0.025),
      new THREE.MeshStandardMaterial({ color: '#00d2ff' })
    );
    tibia.position.set(sx * 0.15, -0.08, 0);
    legPivot.add(femur, tibia);
    spiderLegs.push({ pivot: legPivot, phase: sx * sz > 0 ? 0 : Math.PI });
    spiderGroup.add(legPivot);
  });
  boothGroup.add(spiderGroup);

  // =========================================================
  // 10. ANIMATED 90s VISITOR FLOW RIBBON (TOGGLEABLE)
  // =========================================================
  const flowGroup = new THREE.Group();
  const flowCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.3, 0.14, 3.05),
    new THREE.Vector3(-0.7, 0.14, 2.2),
    new THREE.Vector3(-1.1, 0.14, 0.5),
    new THREE.Vector3(-0.5, 0.14, -0.25),
    new THREE.Vector3(0.6, 0.14, -0.25),
    new THREE.Vector3(1.15, 0.14, 0.45),
    new THREE.Vector3(0.75, 0.14, 1.6),
    new THREE.Vector3(1.85, 0.14, 2.35)
  ]);
  const flowRibbon = new THREE.Mesh(
    new THREE.TubeGeometry(flowCurve, 64, 0.035, 8, false),
    new THREE.MeshStandardMaterial({ color: '#00d2ff', emissive: '#0284c7', emissiveIntensity: 0.6, transparent: true, opacity: 0.85 })
  );
  flowGroup.add(flowRibbon);

  const flowDots = [];
  for (let i = 0; i < 8; i++) {
    const dot = new THREE.Mesh(
      new THREE.SphereGeometry(0.08, 12, 12),
      new THREE.MeshStandardMaterial({ color: '#ffc82c', emissive: '#f59e0b', emissiveIntensity: 0.8 })
    );
    flowGroup.add(dot);
    flowDots.push({ mesh: dot, offset: i / 8 });
  }
  scene.add(flowGroup);

  // =========================================================
  // 11. 3D ARCHITECTURAL DIMENSION LINES (5.0m x 3.0m x 3.6m)
  // =========================================================
  const dimsGroup = new THREE.Group();
  const dimLineMat = new THREE.LineBasicMaterial({ color: '#0b1f4b' });

  function addDimLine(p1, p2, labelText, labelPos) {
    const geo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(...p1), new THREE.Vector3(...p2)]);
    dimsGroup.add(new THREE.Line(geo, dimLineMat));
    const badge = makeTextBadgeSprite(labelText);
    badge.position.set(...labelPos);
    dimsGroup.add(badge);
  }

  addDimLine([-2.5, 0.08, 3.25], [2.5, 0.08, 3.25], '5,0m NGANG', [0, 0.28, 3.3]);
  addDimLine([-3.55, 0.08, -1.5], [-3.55, 0.08, 1.5], '3,0m SÂU', [-3.85, 0.32, 0]);
  addDimLine([2.95, 0, -1.5], [2.95, 3.6, -1.5], '3,6m CAO', [3.48, 2.05, -1.5]);
  scene.add(dimsGroup);

  // AAA Subtle Holographic Floor Rings under Hero Hardware (Station 4 Robotic Arm & Station 5 Spider Robot)
  const holoRingMat = new THREE.MeshBasicMaterial({
    color: '#38bdf8',
    transparent: true,
    opacity: 0.42,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const spiderHoloRing = new THREE.Mesh(new THREE.RingGeometry(0.58, 0.64, 48), holoRingMat);
  spiderHoloRing.rotation.x = -Math.PI / 2;
  spiderHoloRing.position.set(-0.55, 0.036, 2.08);
  boothGroup.add(spiderHoloRing);

  const armHoloRing = new THREE.Mesh(new THREE.RingGeometry(0.32, 0.36, 40), holoRingMat);
  armHoloRing.rotation.x = -Math.PI / 2;
  armHoloRing.position.set(0, 0.79, -0.78);
  boothGroup.add(armHoloRing);

  // =========================================================
  // 12. INTERACTIVE HOTSPOTS & RAYCASTING
  // =========================================================
  const hotspotData = [
    { id: 'station1', label: '1', name: 'Trạm 1: Học tập (Micromouse & UAV • uetX × ACUET)', pos: [-1.85, 1.6, 0.1], color: '#0284c7' },
    { id: 'station2', label: '2', name: 'Trạm 2: Thể lực (Luồn dây khéo léo • 5SS)', pos: [1.85, 1.6, -0.35], color: '#d97706' },
    { id: 'station3', label: '3', name: 'Trạm 3: Hội nhập (Visa 8 ngôn ngữ • 5SS)', pos: [1.85, 1.65, 0.72], color: '#4f46e5' },
    { id: 'station4', label: '4', name: 'Trạm 4: Tay Robot phân loại rác & 2 Cờ chéo SV5T×RC', pos: [0, 1.68, -0.88], color: '#16a34a' },
    { id: 'station5', label: '5', name: 'Trạm 5: Robot Nhện, Biển LED UET X & QR Vote', pos: [-0.25, 0.85, 2.05], color: '#0b1f4b' }
  ];

  const hotspotSprites = [];
  hotspotData.forEach((h) => {
    const sp = makeHotspotMarker(h.label, h.color);
    sp.position.set(...h.pos);
    sp.userData = { presetId: h.id, name: h.name, baseY: h.pos[1] };
    scene.add(sp);
    hotspotSprites.push(sp);
  });

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let pointerDownPos = { x: 0, y: 0 };

  function updatePointer(ev) {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
    return rect;
  }

  renderer.domElement.addEventListener('pointermove', (ev) => {
    const rect = updatePointer(ev);
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(hotspotSprites, false);
    if (hits.length > 0) {
      const hit = hits[0].object;
      renderer.domElement.style.cursor = 'pointer';
      if (tooltipEl) {
        tooltipEl.textContent = hit.userData.name;
        tooltipEl.style.left = `${ev.clientX - rect.left}px`;
        tooltipEl.style.top = `${ev.clientY - rect.top}px`;
        tooltipEl.classList.add('visible');
      }
    } else {
      renderer.domElement.style.cursor = 'grab';
      if (tooltipEl) tooltipEl.classList.remove('visible');
    }
  });

  renderer.domElement.addEventListener('pointerdown', (ev) => {
    pointerDownPos = { x: ev.clientX, y: ev.clientY };
    cameraTween = null;
  });

  renderer.domElement.addEventListener('pointerup', (ev) => {
    const dx = ev.clientX - pointerDownPos.x;
    const dy = ev.clientY - pointerDownPos.y;
    if (Math.hypot(dx, dy) > 6) return;
    updatePointer(ev);
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(hotspotSprites, false);
    if (hits.length > 0 && onSelectPreset) {
      onSelectPreset(hits[0].object.userData.presetId);
    }
  });

  // =========================================================
  // 13. SMOOTH CAMERA FLIGHT & ANIMATION LOOP
  // =========================================================
  let cameraTween = null;
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function flyTo(presetId) {
    const p = presets[presetId];
    if (!p) return;
    if (reducedMotion) {
      camera.position.set(...p.pos);
      controls.target.set(...p.target);
      controls.update();
      return;
    }
    cameraTween = {
      startPos: camera.position.clone(),
      endPos: new THREE.Vector3(...p.pos),
      startTarget: controls.target.clone(),
      endTarget: new THREE.Vector3(...p.target),
      t: 0
    };
  }

  function zoomBy(factor) {
    cameraTween = null;
    const dir = camera.position.clone().sub(controls.target);
    const newLen = THREE.MathUtils.clamp(dir.length() * factor, controls.minDistance, controls.maxDistance);
    dir.setLength(newLen);
    camera.position.copy(controls.target).add(dir);
  }

  const clock = new THREE.Clock();
  let rafId = 0;

  function animate() {
    rafId = requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.getElapsedTime();

    if (cameraTween) {
      cameraTween.t = Math.min(1, cameraTween.t + dt * 2.1);
      const ease = 1 - Math.pow(1 - cameraTween.t, 3);
      camera.position.lerpVectors(cameraTween.startPos, cameraTween.endPos, ease);
      controls.target.lerpVectors(cameraTween.startTarget, cameraTween.endTarget, ease);
      if (cameraTween.t >= 1) cameraTween = null;
    }

    if (!reducedMotion) {
      animatedFlags.forEach((f) => {
        const val = Math.sin(elapsed * 2.1 + f.phase) * f.amp;
        if (f.axis === 'y') f.obj.rotation.y = val;
        else f.obj.rotation.x = val;
      });

      // Subtle LED pulse on hanging UET X signboard
      uetxFaceMat.emissiveIntensity = 0.65 + Math.sin(elapsed * 2.6) * 0.22;
      uetxGlowLight.intensity = 0.38 + Math.sin(elapsed * 2.6) * 0.14;

      spinWheelMesh.rotation.x = elapsed * 0.45;

      const mPhase = (elapsed * 0.35) % 4;
      if (mPhase < 1) mouseBot.position.set(-0.22, 0.04, 0.22 - mPhase * 0.42);
      else if (mPhase < 2) mouseBot.position.set(-0.22 + (mPhase - 1) * 0.22, 0.04, -0.2);
      else if (mPhase < 3) mouseBot.position.set(0, 0.04, -0.2 + (mPhase - 2) * 0.42);
      else mouseBot.position.set(-(mPhase - 3) * 0.22, 0.04, 0.22);

      droneGroup.position.y = 1.07 + Math.sin(elapsed * 2.5) * 0.025;
      droneProps.forEach((p) => { p.rotation.y += dt * 18; });

      armJoint1.rotation.y = Math.sin(elapsed * 0.95) * 0.65;
      armJoint2.rotation.x = Math.sin(elapsed * 1.9) * 0.22;

      spiderGroup.position.x = -0.55 + Math.sin(elapsed * 0.7) * 0.28;
      spiderGroup.position.y = 0.14 + Math.abs(Math.sin(elapsed * 4.5)) * 0.015;
      spiderLegs.forEach((l) => {
        l.pivot.rotation.y = Math.sin(elapsed * 4.5 + l.phase) * 0.24;
      });

      buzzLed.material.emissiveIntensity = 0.45 + 0.55 * Math.abs(Math.sin(elapsed * 3.0));

      if (flowGroup.visible) {
        flowDots.forEach((d) => {
          const u = (elapsed * 0.1 + d.offset) % 1;
          flowCurve.getPointAt(u, d.mesh.position);
        });
      }

      hotspotSprites.forEach((sp, idx) => {
        sp.position.y = sp.userData.baseY + Math.sin(elapsed * 2.2 + idx) * 0.04;
      });

      // Drift cinematic floating bokeh motes gently upward
      const posAttr = moteGeo.attributes.position;
      for (let i = 0; i < moteCount; i++) {
        let py = posAttr.getY(i) + dt * 0.14;
        if (py > 5.4) py = 0.25;
        posAttr.setY(i, py);
        posAttr.setX(i, posAttr.getX(i) + Math.sin(elapsed * 0.7 + motePhases[i]) * dt * 0.04);
      }
      posAttr.needsUpdate = true;
    }

    controls.update();
    composer.render();
  }
  animate();

  const ro = new ResizeObserver(() => {
    const w = container.clientWidth;
    const h = container.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    composer.setSize(w, h);
  });
  ro.observe(container);

  return {
    flyTo,
    zoomIn: () => zoomBy(0.84),
    zoomOut: () => zoomBy(1.18),
    setFlowVisible: (v) => { flowGroup.visible = v; },
    setDimsVisible: (v) => { dimsGroup.visible = v; },
    setRoofOpen: (open) => { roofGroup.visible = !open; },
    setLightingMode,
    setAutoOrbit: (on) => { controls.autoRotate = Boolean(on); },
    dispose: () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      pmremGenerator.dispose();
      envTex.dispose();
      renderer.dispose();
    }
  };
}
