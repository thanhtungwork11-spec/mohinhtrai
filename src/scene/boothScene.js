import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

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

/**
 * Create a string of colorful handmade triangular bunting flags between p1 and p2 with sag
 */
function createBuntingLine(p1, p2, sag, flagCount, colors, flagW = 0.16, flagH = 0.22) {
  const group = new THREE.Group();
  const mid = new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5);
  mid.y -= sag;
  const curve = new THREE.QuadraticBezierCurve3(p1, mid, p2);

  // Thin cotton rope
  const rope = new THREE.Mesh(
    new THREE.TubeGeometry(curve, 24, 0.008, 6, false),
    new THREE.MeshStandardMaterial({ color: '#fef3c7', roughness: 0.9 })
  );
  group.add(rope);

  // Triangle shape pointing downward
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

/**
 * Create a spiral ribbon wrap around a vertical aluminum booth pole (handmade decoration)
 */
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

/**
 * Create a handmade club flag with wooden/PVC dowel and hanging cord (returns mesh for wind sway)
 */
function createHangingClubFlag({ width, height, texture, rodColor = '#d97706' }) {
  const pivot = new THREE.Group();

  // Top hanging rod
  const rod = new THREE.Mesh(
    new THREE.CylinderGeometry(0.015, 0.015, width + 0.12, 10),
    new THREE.MeshStandardMaterial({ color: rodColor, roughness: 0.6 })
  );
  rod.rotation.z = Math.PI / 2;
  pivot.add(rod);

  // Hanging cord triangle above rod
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

  // Flag fabric (hanging down from y = 0 to y = -height)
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

  // Bottom golden fringe bar
  const fringe = new THREE.Mesh(
    new THREE.BoxGeometry(width, 0.035, 0.012),
    new THREE.MeshStandardMaterial({ color: '#ffc82c', roughness: 0.6 })
  );
  fringe.position.set(0, -height - 0.015, 0);
  pivot.add(fringe);

  return pivot;
}

/**
 * Create a cluster of 3 festive balloons for gate corners (very cheap & vibrant)
 */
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
  // Check WebGL availability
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

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#dceeff');
  scene.fog = new THREE.Fog('#dceeff', 18, 42);

  const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 80);
  camera.position.set(...presets.overview.pos);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.enableZoom = false; // Prevent hijacking page scroll; zoom via +/- buttons
  controls.enablePan = true;
  controls.maxPolarAngle = Math.PI / 2 - 0.04;
  controls.minPolarAngle = 0.12;
  controls.minDistance = 2.6;
  controls.maxDistance = 15.5;
  controls.target.set(...presets.overview.target);
  controls.update();

  // Daylight Stadium Lighting
  const hemiLight = new THREE.HemisphereLight('#f0f9ff', '#4d7c4f', 1.15);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight('#fff8eb', 2.0);
  sunLight.position.set(7.5, 11.5, 6.5);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 1;
  sunLight.shadow.camera.far = 28;
  sunLight.shadow.camera.left = -7.5;
  sunLight.shadow.camera.right = 7.5;
  sunLight.shadow.camera.top = 7.5;
  sunLight.shadow.camera.bottom = -7.5;
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight);

  const fillLight = new THREE.DirectionalLight('#bae6fd', 0.55);
  fillLight.position.set(-6, 5, -4);
  scene.add(fillLight);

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

  // Subtle neighboring festival tents (for realistic stadium scale)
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
  // 2. BOOTH STRUCTURE (5.0m W x 3.0m D x 3.6m H) - BUDGET FLOOR
  // =========================================================
  const boothGroup = new THREE.Group();
  scene.add(boothGroup);

  // Low-cost Reusable Picnic Tarp / Borrowed Navy Mat (5.0m x 3.0m)
  const carpet = new THREE.Mesh(
    new THREE.BoxGeometry(5.02, 0.02, 3.02),
    new THREE.MeshStandardMaterial({ color: '#162d63', roughness: 0.88 })
  );
  carpet.position.set(0, 0.01, 0);
  carpet.receiveShadow = true;
  boothGroup.add(carpet);

  // Yellow-Cyan masking tape border (handmade floor trim)
  const floorTrim = new THREE.Mesh(
    new THREE.BoxGeometry(5.08, 0.01, 3.08),
    new THREE.MeshStandardMaterial({ color: '#ffc82c', roughness: 0.65 })
  );
  floorTrim.position.set(0, 0.005, 0);
  boothGroup.add(floorTrim);

  // White Aluminum Frame Posts (4 corners)
  const poleMat = new THREE.MeshStandardMaterial({ color: '#f1f5f9', metalness: 0.35, roughness: 0.35 });
  const polePositions = [
    [-2.46, 1.46],
    [2.46, 1.46],
    [-2.46, -1.46],
    [2.46, -1.46]
  ];
  polePositions.forEach(([px, pz]) => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 2.78, 12), poleMat);
    pole.position.set(px, 1.39, pz);
    pole.castShadow = true;
    boothGroup.add(pole);
  });

  // Top horizontal frame bars at y = 2.76
  const barFront = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.07, 0.07), poleMat);
  barFront.position.set(0, 2.76, 1.46);
  const barBack = barFront.clone();
  barBack.position.set(0, 2.76, -1.46);
  const barLeft = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 3.0), poleMat);
  barLeft.position.set(-2.46, 2.76, 0);
  const barRight = barLeft.clone();
  barRight.position.set(2.46, 2.76, 0);
  boothGroup.add(barFront, barBack, barLeft, barRight);

  // Pitched Canopy Roof (toggleable cutaway!)
  const roofGroup = new THREE.Group();
  const roofMat = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    roughness: 0.65,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.94
  });
  const roofLeftSlope = new THREE.Mesh(new THREE.BoxGeometry(5.12, 0.05, 1.72), roofMat);
  roofLeftSlope.position.set(0, 3.16, -0.78);
  roofLeftSlope.rotation.x = -0.46;
  roofLeftSlope.castShadow = true;
  const roofRightSlope = new THREE.Mesh(new THREE.BoxGeometry(5.12, 0.05, 1.72), roofMat);
  roofRightSlope.position.set(0, 3.16, 0.78);
  roofRightSlope.rotation.x = 0.46;
  roofRightSlope.castShadow = true;
  roofGroup.add(roofLeftSlope, roofRightSlope);
  boothGroup.add(roofGroup);

  // Simple light-weight fabric side curtains (back half only, saves cost & adds shade for Station 1)
  const sidePanelMat = new THREE.MeshStandardMaterial({ color: '#0f2557', roughness: 0.9, side: THREE.DoubleSide });
  const sideLeft = new THREE.Mesh(new THREE.BoxGeometry(0.025, 2.7, 1.5), sidePanelMat);
  sideLeft.position.set(-2.46, 1.37, -0.72);
  const sideRight = sideLeft.clone();
  sideRight.position.set(2.46, 1.37, -0.72);
  boothGroup.add(sideLeft, sideRight);

  // =========================================================
  // 3. HANDMADE BUDGET GATE HEADER + BUNTING + PAPER STAR (NO CNC!)
  // =========================================================
  const archGroup = new THREE.Group();

  // Handmade Cardboard/Kraft-Bordered Header Banner tied to front top bar
  const archTex = createCanvasTexture(1024, 200, (ctx, w, h) => {
    // Deep navy hand-painted / fabric banner base
    ctx.fillStyle = '#0b1f4b';
    ctx.fillRect(0, 0, w, h);

    // Kraft cardboard stitched border effect (handmade craft feel!)
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 14;
    ctx.strokeRect(7, 7, w - 14, h - 14);
    ctx.setLineDash([16, 10]);
    ctx.strokeStyle = '#ffc82c';
    ctx.lineWidth = 4;
    ctx.strokeRect(20, 20, w - 40, h - 40);
    ctx.setLineDash([]);

    // Corner handmade stars
    ctx.fillStyle = '#ffc82c';
    drawCanvasStar(ctx, 72, 100, 30, 13, 5);
    ctx.fill();
    drawCanvasStar(ctx, w - 72, 100, 30, 13, 5);
    ctx.fill();

    // Main title (cut-out white paper letters look)
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 56px "Be Vietnam Pro", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('UET S-TECH STATION', w / 2, 98);

    // Subtitle
    ctx.fillStyle = '#ffc82c';
    ctx.font = '700 28px "Be Vietnam Pro", sans-serif';
    ctx.fillText('5SS × RC × uetX  •  GIAN TRẠI SÁNG TẠO HANDMADE', w / 2, 152);
  });

  // Lightweight cardboard/fabric header board (4.7m x 0.62m) tied to top bar
  const archBoard = new THREE.Mesh(
    new THREE.BoxGeometry(4.72, 0.62, 0.04),
    [
      new THREE.MeshStandardMaterial({ color: '#b45309' }),
      new THREE.MeshStandardMaterial({ color: '#b45309' }),
      new THREE.MeshStandardMaterial({ color: '#b45309' }),
      new THREE.MeshStandardMaterial({ color: '#b45309' }),
      new THREE.MeshStandardMaterial({ map: archTex, roughness: 0.78 }),
      new THREE.MeshStandardMaterial({ color: '#92400e', roughness: 0.9 })
    ]
  );
  archBoard.position.set(0, 3.06, 1.5);
  archBoard.castShadow = true;
  archGroup.add(archBoard);

  // Handmade Origami / Cut-paper 3D Gold 5-Point Star on top center
  const starGeo = new THREE.ExtrudeGeometry(createStarShape(0.28, 0.12, 5), {
    depth: 0.04,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.015,
    bevelSegments: 1
  });
  const starMesh = new THREE.Mesh(
    starGeo,
    new THREE.MeshStandardMaterial({ color: '#ffc82c', roughness: 0.45, metalness: 0.15 })
  );
  starMesh.position.set(0, 3.56, 1.52);
  starMesh.castShadow = true;
  archGroup.add(starMesh);

  // Cut-paper White Dove Wings flanking the star (77th Student Day handmade motif)
  const wingMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.75 });
  [-1, 1].forEach((dir) => {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.11, 0.025), wingMat);
    wing.position.set(dir * 0.42, 3.53, 1.52);
    wing.rotation.z = dir * 0.25;
    archGroup.add(wing);
  });

  // Colorful Triangle Bunting Garland strung under the front header!
  const frontBunting = createBuntingLine(
    new THREE.Vector3(-2.45, 2.74, 1.52),
    new THREE.Vector3(2.45, 2.74, 1.52),
    0.26,
    18,
    ['#ffc82c', '#00d2ff', '#ffffff', '#0b1f4b', '#22c55e']
  );
  archGroup.add(frontBunting);
  boothGroup.add(archGroup);

  // =========================================================
  // 3B. REDESIGNED 2 GATE SIDES (LEFT: 5SS CHECK-IN & RIBBON | RIGHT: RC SIGNPOST & QR)
  // =========================================================
  const animatedFlags = [];

  // 1) Spiral ribbon wraps on both front gate pillars (very cheap, instant festival vibe!)
  boothGroup.add(createSpiralRibbonPole(-2.46, 1.46, 2.76, '#0b1f4b', '#ffc82c')); // Left: 5SS Navy + Gold
  boothGroup.add(createSpiralRibbonPole(2.46, 1.46, 2.76, '#ffc82c', '#111827'));  // Right: RC Yellow + Black

  // 2) Corner Balloon Clusters on top of both gate pillars
  const leftBalloons = createBalloonCluster(['#0b1f4b', '#ffc82c', '#00d2ff']);
  leftBalloons.position.set(-2.55, 2.72, 1.52);
  boothGroup.add(leftBalloons);

  const rightBalloons = createBalloonCluster(['#ffc82c', '#111827', '#00d2ff']);
  rightBalloons.position.set(2.55, 2.72, 1.52);
  boothGroup.add(rightBalloons);

  // 3) LEFT GATE PILLAR: Vertical 5SS Pennant Banner + Handmade Hollow Cardboard Check-in Frame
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
  animatedFlags.push({ obj: leftPennant, phase: 0.4, amp: 0.045 });

  // Handmade Hollow Cardboard Check-in Frame (replaces expensive 1.7m printed standee!)
  const checkinGroup = new THREE.Group();
  checkinGroup.position.set(-2.96, 0, 1.55);
  checkinGroup.rotation.y = 0.3;

  const kraftMat = new THREE.MeshStandardMaterial({ color: '#c68b59', roughness: 0.88 });
  const frameNavyMat = new THREE.MeshStandardMaterial({ color: '#0b1f4b', roughness: 0.72 });

  // Simple wooden/cardboard easel legs
  const legL = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.45, 0.05), kraftMat);
  legL.position.set(-0.32, 0.72, -0.08);
  legL.rotation.x = 0.14;
  const legR = legL.clone();
  legR.position.x = 0.32;
  checkinGroup.add(legL, legR);

  // Hollow rectangular frame (4 bars so visitors can stick their face/body behind it!)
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
    ctx.font = '800 22px "Be Vietnam Pro", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('UET S-TECH • 5SS × RC × uetX', w / 2, 44);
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

  // Little handmade paper star glued to top-right corner of check-in frame
  const miniStar = new THREE.Mesh(
    new THREE.ExtrudeGeometry(createStarShape(0.09, 0.04, 5), { depth: 0.015, bevelEnabled: false }),
    new THREE.MeshStandardMaterial({ color: '#ffc82c', roughness: 0.5 })
  );
  miniStar.position.set(0.38, 1.62, 0.05);
  checkinGroup.add(frameTop, frameBot, frameLeft, frameRight, miniStar);
  boothGroup.add(checkinGroup);

  // 4) RIGHT GATE PILLAR: Vertical RC Pennant Banner + Handmade Directional Signpost + A-Frame QR Board
  const rightPennantTex = createCanvasTexture(180, 480, (ctx, w, h) => {
    ctx.fillStyle = '#111827';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#ffc82c';
    ctx.fillRect(0, 0, w, 145);
    ctx.strokeStyle = '#ffc82c';
    ctx.lineWidth = 10;
    ctx.strokeRect(8, 8, w - 16, h - 16);

    // Gear icon for Robotics
    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.arc(w / 2, 74, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffc82c';
    ctx.beginPath();
    ctx.arc(w / 2, 74, 15, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffc82c';
    ctx.font = '800 36px "Be Vietnam Pro", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('RC', w / 2, 215);
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 22px "Be Vietnam Pro", sans-serif';
    ctx.fillText('ROBOTICS', w / 2, 260);
    ctx.fillStyle = '#00d2ff';
    ctx.font = '800 26px "Be Vietnam Pro", sans-serif';
    ctx.fillText('× uetX', w / 2, 325);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '700 18px "Be Vietnam Pro", sans-serif';
    ctx.fillText('MAKE IN UET', w / 2, 395);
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
  animatedFlags.push({ obj: rightPennant, phase: 1.9, amp: 0.045 });

  // Handmade 3-tier Directional Cardboard Signpost attached to right gate pillar
  const signEntries = [
    { text: '← TRẠM 1: MAZE (uetX)', y: 1.25, bg: '#0284c7', rot: 0.14 },
    { text: '↑ TRẠM 4: ECO-TECH', y: 1.02, bg: '#16a34a', rot: -0.08 },
    { text: '→ TRẠM 2-3: RC & VISA', y: 0.79, bg: '#d97706', rot: 0.1 }
  ];
  signEntries.forEach((s) => {
    const sTex = createCanvasTexture(320, 64, (ctx, w, h) => {
      ctx.fillStyle = s.bg;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 5;
      ctx.strokeRect(4, 4, w - 8, h - 8);
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 22px "Be Vietnam Pro", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(s.text, w / 2, h / 2 + 1);
    });
    const signBoard = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, 0.15, 0.025),
      new THREE.MeshStandardMaterial({ map: sTex, roughness: 0.75 })
    );
    signBoard.position.set(2.36, s.y, 1.54);
    signBoard.rotation.z = s.rot * 0.35;
    signBoard.rotation.y = -0.18;
    boothGroup.add(signBoard);
  });

  // Handmade A-Frame QR Vote Board (cardboard + laminated A3 print, super cheap!)
  const qrGroup = new THREE.Group();
  qrGroup.position.set(2.96, 0, 1.54);
  qrGroup.rotation.y = -0.28;

  const qrTex = createCanvasTexture(256, 380, (ctx, w, h) => {
    ctx.fillStyle = '#c68b59'; // kraft cardboard frame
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
  // 4. HANDMADE BACKGROUND WALL + HANGING SV5T (5SS) & RC FLAGS
  // =========================================================
  // Simple dark-navy fabric backdrop with handmade paper-tape Circuit Tree in the center!
  const backdropTex = createCanvasTexture(1024, 640, (ctx, w, h) => {
    // Plain affordable dark navy fabric/cloth background
    ctx.fillStyle = '#0d2252';
    ctx.fillRect(0, 0, w, h);

    // Subtle fabric texture stripes
    ctx.fillStyle = 'rgba(255,255,255,0.025)';
    for (let x = 0; x < w; x += 28) {
      ctx.fillRect(x, 0, 12, h);
    }

    // Handmade kraft/paper header strip at center-top
    ctx.fillStyle = '#c68b59';
    ctx.fillRect(w * 0.24, 34, w * 0.52, 68);
    ctx.strokeStyle = '#ffc82c';
    ctx.lineWidth = 4;
    ctx.strokeRect(w * 0.24 + 6, 40, w * 0.52 - 12, 56);
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 28px "Be Vietnam Pro", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('CÂY CÔNG NGHỆ 5 TỐT • HANDMADE', w / 2, 78);

    // Center Handmade Circuit Tree (made from cyan colored tape / yarn)
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(w / 2, h - 80);
    ctx.lineTo(w / 2, 225);
    const branches = [
      [w / 2, 430, 390, 345, 325, 345],
      [w / 2, 430, 634, 345, 699, 345],
      [w / 2, 335, 415, 240, 355, 200],
      [w / 2, 335, 609, 240, 669, 200],
      [w / 2, 250, w / 2 - 55, 170, w / 2 - 85, 155],
      [w / 2, 250, w / 2 + 55, 170, w / 2 + 85, 155]
    ];
    branches.forEach(([x1, y1, x2, y2, x3, y3]) => {
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.lineTo(x3, y3);
    });
    ctx.stroke();

    // Handmade paper leaves & sticky notes glued by visitors
    const leaves = [
      [330, 335, '#4ade80'], [375, 295, '#facc15'], [415, 355, '#86efac'],
      [360, 195, '#4ade80'], [420, 220, '#facc15'], [455, 165, '#4ade80'],
      [512, 150, '#ffc82c'], [565, 170, '#4ade80'], [605, 220, '#fde047'],
      [665, 195, '#4ade80'], [645, 340, '#86efac'], [695, 330, '#facc15'],
      [460, 290, '#4ade80'], [565, 285, '#4ade80'], [512, 240, '#fde047']
    ];
    leaves.forEach(([lx, ly, col]) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.ellipse(lx, ly, 20, 13, -0.35, 0, Math.PI * 2);
      ctx.fill();
    });

    // Bottom handmade slogan strip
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

  // LEFT BACKGROUND FLAG: CLB SINH VIÊN 5 TỐT (SV5T / 5SS) — Real Club Flag!
  const flag5SSTex = createCanvasTexture(360, 520, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#091a42');
    grad.addColorStop(1, '#153478');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Gold border
    ctx.strokeStyle = '#ffc82c';
    ctx.lineWidth = 14;
    ctx.strokeRect(12, 12, w - 24, h - 24);

    // Big Golden 5-Point Star (SV5T emblem)
    ctx.fillStyle = '#ffc82c';
    drawCanvasStar(ctx, w / 2, 175, 92, 39, 5);
    ctx.fill();

    // Inner blue circle with "5SS"
    ctx.fillStyle = '#0b1f4b';
    ctx.beginPath();
    ctx.arc(w / 2, 178, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 26px "Be Vietnam Pro", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('5SS', w / 2, 180);

    // Club name text
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 32px "Be Vietnam Pro", sans-serif';
    ctx.fillText('CỜ SV5T', w / 2, 325);
    ctx.fillStyle = '#ffc82c';
    ctx.font = '700 24px "Be Vietnam Pro", sans-serif';
    ctx.fillText('SINH VIÊN 5 TỐT', w / 2, 375);
    ctx.fillStyle = '#93c5fd';
    ctx.font = '700 22px "Be Vietnam Pro", sans-serif';
    ctx.fillText('VNU - UET', w / 2, 425);
  });

  const flag5SS = createHangingClubFlag({
    width: 1.05,
    height: 1.48,
    texture: flag5SSTex,
    rodColor: '#ffc82c'
  });
  flag5SS.position.set(-1.68, 2.5, -1.34);
  boothGroup.add(flag5SS);
  animatedFlags.push({ obj: flag5SS, phase: 0, amp: 0.03 });

  // RIGHT BACKGROUND FLAG: UET ROBOTICS CLUB (RC) — Real Club Flag!
  const flagRCTex = createCanvasTexture(360, 520, (ctx, w, h) => {
    // High-contrast RC Yellow & Black
    ctx.fillStyle = '#111827';
    ctx.fillRect(0, 0, w, h);

    // Diagonal yellow band
    ctx.fillStyle = '#ffc82c';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(w, 0);
    ctx.lineTo(w, 250);
    ctx.lineTo(0, 290);
    ctx.closePath();
    ctx.fill();

    // Red accent stripe (RC identity)
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(0, 278, w, 14);

    // Border
    ctx.strokeStyle = '#ffc82c';
    ctx.lineWidth = 14;
    ctx.strokeRect(12, 12, w - 24, h - 24);

    // Robotics Gear / Emblem in center top
    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.arc(w / 2, 140, 68, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.fillStyle = '#ffc82c';
    ctx.font = '800 54px "Be Vietnam Pro", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('RC', w / 2, 144);

    // Bottom text
    ctx.fillStyle = '#ffc82c';
    ctx.font = '800 32px "Be Vietnam Pro", sans-serif';
    ctx.fillText('UET ROBOTICS', w / 2, 355);
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 22px "Be Vietnam Pro", sans-serif';
    ctx.fillText('CLB ROBOTICS UET', w / 2, 405);
    ctx.fillStyle = '#38bdf8';
    ctx.font = '700 20px "Be Vietnam Pro", sans-serif';
    ctx.fillText('GEN 5.0 • VNU-UET', w / 2, 450);
  });

  const flagRC = createHangingClubFlag({
    width: 1.05,
    height: 1.48,
    texture: flagRCTex,
    rodColor: '#f59e0b'
  });
  flagRC.position.set(1.68, 2.5, -1.34);
  boothGroup.add(flagRC);
  animatedFlags.push({ obj: flagRC, phase: 2.2, amp: 0.03 });

  // Handmade Paper Star Bunting connecting 5SS Flag & RC Flag across the backdrop!
  const backBunting = createBuntingLine(
    new THREE.Vector3(-2.35, 2.66, -1.32),
    new THREE.Vector3(2.35, 2.66, -1.32),
    0.22,
    16,
    ['#ffc82c', '#ffffff', '#00d2ff', '#4ade80']
  );
  boothGroup.add(backBunting);

  // Helper to build neat draped festival tables (borrowed from school / Youth Union: 0 VND!)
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
  // 5. STATION 1 (LEFT, uetX): MICROMOUSE MAZE + DRONE
  // =========================================================
  const st1Table = makeDrapedTable(0.85, 0.76, 1.75, '#17367a');
  st1Table.position.set(-1.85, 0.02, 0.08);
  boothGroup.add(st1Table);

  // Wooden Micromouse Maze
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

  // Animated tiny Micromouse robot
  const mouseBot = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.045, 0.09),
    new THREE.MeshStandardMaterial({ color: '#22c55e', emissive: '#16a34a', emissiveIntensity: 0.35 })
  );
  mouseBot.position.set(-0.22, 0.04, 0.22);
  mazeGroup.add(mouseBot);
  boothGroup.add(mazeGroup);

  // Quadcopter Drone on display stand (uetX)
  const droneGroup = new THREE.Group();
  droneGroup.position.set(-1.85, 1.07, -0.45);
  const droneBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.06, 0.16),
    new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.5, roughness: 0.3 })
  );
  droneGroup.add(droneBody);
  const droneProps = [];
  [
    [-0.18, -0.18],
    [0.18, -0.18],
    [-0.18, 0.18],
    [0.18, 0.18]
  ].forEach(([dx, dz]) => {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.02, 0.025), new THREE.MeshStandardMaterial({ color: '#00d2ff' }));
    arm.position.set(dx * 0.55, 0, dz * 0.55);
    arm.rotation.y = dx * dz > 0 ? -Math.PI / 4 : Math.PI / 4;
    const prop = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.008, 0.02), new THREE.MeshStandardMaterial({ color: '#facc15' }));
    prop.position.set(dx, 0.035, dz);
    droneProps.push(prop);
    droneGroup.add(arm, prop);
  });
  boothGroup.add(droneGroup);

  // =========================================================
  // 6. STATION 4 (CENTER-BACK, uetX + 5SS): IoT SPROUT DOME + ROVER
  // =========================================================
  const st4Table = makeDrapedTable(1.65, 0.76, 0.68, '#134e4a');
  st4Table.position.set(0, 0.02, -0.92);
  boothGroup.add(st4Table);

  // Transparent Acrylic Seedling Incubator Dome with Real Green Sprouts
  const domeGroup = new THREE.Group();
  domeGroup.position.set(0.08, 0.8, -0.9);
  const domeBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.26, 0.28, 0.09, 24),
    new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.5 })
  );
  domeBase.position.y = 0.045;
  const soil = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.24, 0.03, 20),
    new THREE.MeshStandardMaterial({ color: '#3f2e21', roughness: 0.95 })
  );
  soil.position.y = 0.095;
  domeGroup.add(domeBase, soil);

  // Procedural lush green sprouts inside dome
  const sproutMat = new THREE.MeshStandardMaterial({ color: '#22c55e', roughness: 0.65 });
  for (let i = 0; i < 24; i++) {
    const angle = (i / 24) * Math.PI * 2 * 2.4;
    const rad = 0.04 + (i / 24) * 0.16;
    const stem = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.09, 5), sproutMat);
    stem.position.set(Math.cos(angle) * rad, 0.145, Math.sin(angle) * rad);
    domeGroup.add(stem);
  }

  const glassDome = new THREE.Mesh(
    new THREE.SphereGeometry(0.26, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshPhysicalMaterial({
      color: '#ecfeff',
      transparent: true,
      opacity: 0.36,
      roughness: 0.1,
      metalness: 0.05
    })
  );
  glassDome.position.y = 0.09;
  domeGroup.add(glassDome);

  // Mini OLED Display ("24C | 78%")
  const oledTex = createCanvasTexture(128, 64, (ctx, w, h) => {
    ctx.fillStyle = '#020617';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, w - 4, h - 4);
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 24px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('24C|78%', w / 2, h / 2);
  });
  const oledMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.08, 0.02),
    new THREE.MeshStandardMaterial({ map: oledTex, emissive: '#0284c7', emissiveIntensity: 0.3 })
  );
  oledMesh.position.set(0.02, 0.06, 0.29);
  oledMesh.rotation.x = -0.35;
  domeGroup.add(oledMesh);
  boothGroup.add(domeGroup);

  // Small 4-wheel educational Rover next to dome
  const roverGroup = new THREE.Group();
  roverGroup.position.set(-0.48, 0.84, -0.88);
  const roverBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.26, 0.08, 0.18),
    new THREE.MeshStandardMaterial({ color: '#f59e0b', roughness: 0.45 })
  );
  roverGroup.add(roverBody);
  const wheelMat = new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.85 });
  [
    [-0.1, 0.1],
    [0.1, 0.1],
    [-0.1, -0.1],
    [0.1, -0.1]
  ].forEach(([wx, wz]) => {
    const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.035, 14), wheelMat);
    wh.rotation.x = Math.PI / 2;
    wh.position.set(wx, -0.02, wz);
    roverGroup.add(wh);
  });
  boothGroup.add(roverGroup);

  // Basket of Handmade Paper Leaves & Pens for the Tech Tree
  const leafBasket = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.09, 0.18),
    new THREE.MeshStandardMaterial({ color: '#b45309', roughness: 0.9 })
  );
  leafBasket.position.set(0.54, 0.84, -0.88);
  boothGroup.add(leafBasket);

  // =========================================================
  // 7. STATION 2 (RIGHT-BACK, RC): WIRE BUZZ + RUBIK + ROBOTIC ARM
  // =========================================================
  const st23Table = makeDrapedTable(0.85, 0.76, 1.85, '#17367a');
  st23Table.position.set(1.85, 0.02, 0.12);
  boothGroup.add(st23Table);

  // Steady-hand Wire Buzz Game + Glowing Red LED
  const wireCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(1.85, 0.81, -0.72),
    new THREE.Vector3(1.78, 1.14, -0.58),
    new THREE.Vector3(1.94, 0.99, -0.42),
    new THREE.Vector3(1.82, 1.17, -0.28),
    new THREE.Vector3(1.85, 0.81, -0.14)
  ]);
  const wireMesh = new THREE.Mesh(
    new THREE.TubeGeometry(wireCurve, 28, 0.012, 8, false),
    new THREE.MeshStandardMaterial({ color: '#f59e0b', metalness: 0.7, roughness: 0.25 })
  );
  boothGroup.add(wireMesh);

  const buzzLed = new THREE.Mesh(
    new THREE.SphereGeometry(0.042, 12, 12),
    new THREE.MeshStandardMaterial({ color: '#ef4444', emissive: '#dc2626', emissiveIntensity: 0.9 })
  );
  buzzLed.position.set(1.62, 0.85, -0.42);
  boothGroup.add(buzzLed);

  // Articulated 3D-printed Robotic Arm (gently animated)
  const armBaseGroup = new THREE.Group();
  armBaseGroup.position.set(1.88, 0.8, -0.02);
  const armPedestal = new THREE.Mesh(
    new THREE.CylinderGeometry(0.09, 0.11, 0.08, 16),
    new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.4 })
  );
  armPedestal.position.y = 0.04;
  armBaseGroup.add(armPedestal);

  const armJoint1 = new THREE.Group();
  armJoint1.position.y = 0.08;
  const link1 = new THREE.Mesh(
    new THREE.BoxGeometry(0.055, 0.28, 0.055),
    new THREE.MeshStandardMaterial({ color: '#facc15', roughness: 0.35 })
  );
  link1.position.y = 0.14;
  armJoint1.add(link1);

  const armJoint2 = new THREE.Group();
  armJoint2.position.y = 0.28;
  const link2 = new THREE.Mesh(
    new THREE.BoxGeometry(0.045, 0.24, 0.045),
    new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.4 })
  );
  link2.position.set(0, 0.1, 0.05);
  link2.rotation.x = 0.65;
  const claw = new THREE.Mesh(
    new THREE.BoxGeometry(0.09, 0.03, 0.07),
    new THREE.MeshStandardMaterial({ color: '#00d2ff', metalness: 0.4 })
  );
  claw.position.set(0, 0.19, 0.14);
  armJoint2.add(link2, claw);
  armJoint1.add(armJoint2);
  armBaseGroup.add(armJoint1);
  boothGroup.add(armBaseGroup);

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

  // Upright Handmade Cardboard "Hello, World! x Code" Board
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
  // Compact Exit / Mystery Prize Desk inside front-center-right
  const exitDesk = makeDrapedTable(0.95, 0.74, 0.48, '#0b1f4b');
  exitDesk.position.set(0.35, 0.02, 1.05);
  boothGroup.add(exitDesk);

  // Handmade Cardboard Mystery Prize Box
  const prizeBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.24, 0.28),
    new THREE.MeshStandardMaterial({ color: '#ffc82c', roughness: 0.5 })
  );
  prizeBox.position.set(0.35, 0.89, 1.05);
  prizeBox.castShadow = true;
  boothGroup.add(prizeBox);

  // Low-cost Tarp + Masking-Tape Robot Zone in front of gate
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

  // Animated 4-legged Quadruped Spider Robot on Front Mat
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

  // =========================================================
  // 12. INTERACTIVE HOTSPOTS & RAYCASTING
  // =========================================================
  const hotspotData = [
    { id: 'station1', label: '1', name: 'Trạm 1: Học tập (Micromouse • uetX)', pos: [-1.85, 1.6, 0.1], color: '#0284c7' },
    { id: 'station2', label: '2', name: 'Trạm 2: Thể lực (Luồn dây & Robot • RC)', pos: [1.85, 1.6, -0.35], color: '#d97706' },
    { id: 'station3', label: '3', name: 'Trạm 3: Hội nhập (Visa 8 ngôn ngữ • 5SS)', pos: [1.85, 1.65, 0.72], color: '#4f46e5' },
    { id: 'station4', label: '4', name: 'Trạm 4: Cây Handmade, Cờ SV5T+RC & IoT', pos: [0, 1.68, -0.88], color: '#16a34a' },
    { id: 'station5', label: '5', name: 'Trạm 5: Robot Nhện, Cổng Handmade & QR Vote', pos: [-0.25, 0.85, 2.05], color: '#0b1f4b' }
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
      // Gentle stadium breeze on SV5T & RC flags + side pennants
      animatedFlags.forEach((f) => {
        f.obj.rotation.x = Math.sin(elapsed * 2.1 + f.phase) * f.amp;
      });

      // Gentle spinning language wheel
      spinWheelMesh.rotation.x = elapsed * 0.45;

      // Micromouse patrolling maze
      const mPhase = (elapsed * 0.35) % 4;
      if (mPhase < 1) mouseBot.position.set(-0.22, 0.04, 0.22 - mPhase * 0.42);
      else if (mPhase < 2) mouseBot.position.set(-0.22 + (mPhase - 1) * 0.22, 0.04, -0.2);
      else if (mPhase < 3) mouseBot.position.set(0, 0.04, -0.2 + (mPhase - 2) * 0.42);
      else mouseBot.position.set(-(mPhase - 3) * 0.22, 0.04, 0.22);

      // Drone subtle hover + props spin
      droneGroup.position.y = 1.07 + Math.sin(elapsed * 2.5) * 0.03;
      droneProps.forEach((p) => { p.rotation.y += dt * 18; });

      // Robotic arm smooth wave
      armJoint1.rotation.y = Math.sin(elapsed * 1.1) * 0.55;
      armJoint2.rotation.x = Math.sin(elapsed * 1.6) * 0.22;

      // Spider robot gentle step
      spiderGroup.position.x = -0.55 + Math.sin(elapsed * 0.7) * 0.28;
      spiderGroup.position.y = 0.14 + Math.abs(Math.sin(elapsed * 4.5)) * 0.015;
      spiderLegs.forEach((l) => {
        l.pivot.rotation.y = Math.sin(elapsed * 4.5 + l.phase) * 0.24;
      });

      // Red LED subtle blink
      buzzLed.material.emissiveIntensity = 0.45 + 0.55 * Math.abs(Math.sin(elapsed * 3.0));

      // Flowing visitor dots along 90s funnel
      if (flowGroup.visible) {
        flowDots.forEach((d) => {
          const u = (elapsed * 0.1 + d.offset) % 1;
          flowCurve.getPointAt(u, d.mesh.position);
        });
      }

      // Hotspots gentle bob
      hotspotSprites.forEach((sp, idx) => {
        sp.position.y = sp.userData.baseY + Math.sin(elapsed * 2.2 + idx) * 0.04;
      });
    }

    controls.update();
    renderer.render(scene, camera);
  }
  animate();

  // Responsive ResizeObserver
  const ro = new ResizeObserver(() => {
    const w = container.clientWidth;
    const h = container.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  });
  ro.observe(container);

  return {
    flyTo,
    zoomIn: () => zoomBy(0.84),
    zoomOut: () => zoomBy(1.18),
    setFlowVisible: (v) => { flowGroup.visible = v; },
    setDimsVisible: (v) => { dimsGroup.visible = v; },
    setRoofOpen: (open) => { roofGroup.visible = !open; },
    dispose: () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      renderer.dispose();
    }
  };
}
