import * as THREE from 'three';
import {
  createWoodGrainTexture,
  createCarbonFiberTexture,
  createPCBTexture,
  createWovenBasketTexture,
  createSoilTexture,
  createMazeFloorTexture,
  createLaptopTelemetryTexture,
  createLiPoLabelTexture,
  createSteadyHandBaseTexture,
  createSpeedcubeMatTexture,
  createSpeedcubeTimerLCDTexture,
  createSpinWheelTexture,
  createPassportCoverTexture,
  createHelloWorldBoardTexture,
  createGreetingCardTexture,
  createOledDisplayTexture,
  createSeedPacketTexture,
  createAstronautStandeeTexture,
  createAstronautBackTexture,
  createQRVoteStandeeTexture,
  createStationTentCardTexture,
  createBrochureTexture,
  createLanyardBadgeTexture
} from './propTextures.js';

// ============================================================================
// GEOMETRY & MATERIAL HELPERS
// ============================================================================

function createRoundedRectShape(w, h, r) {
  const rr = Math.min(r, w * 0.45, h * 0.45);
  const hw = w / 2;
  const hh = h / 2;
  const s = new THREE.Shape();
  s.moveTo(-hw + rr, -hh);
  s.lineTo(hw - rr, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + rr);
  s.lineTo(hw, hh - rr);
  s.quadraticCurveTo(hw, hh, hw - rr, hh);
  s.lineTo(-hw + rr, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - rr);
  s.lineTo(-hw, -hh + rr);
  s.quadraticCurveTo(-hw, -hh, -hw + rr, -hh);
  return s;
}

function createBeveledSlabGeometry(w, thickness, d, cornerR = 0.01, bevel = 0.003) {
  const effBevel = Math.min(bevel, thickness * 0.35);
  const shape = createRoundedRectShape(
    Math.max(0.004, w - effBevel * 2),
    Math.max(0.004, d - effBevel * 2),
    cornerR
  );
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.002, thickness - effBevel * 2),
    bevelEnabled: true,
    bevelThickness: effBevel,
    bevelSize: effBevel,
    bevelSegments: 2,
    curveSegments: 8
  });
  // Extrude is along +Z; rotate so thickness is along +Y and bottom sits flush at y = 0
  geo.rotateX(-Math.PI / 2);
  geo.computeBoundingBox();
  const minY = geo.boundingBox.min.y;
  geo.translate(0, -minY, 0);
  geo.computeVertexNormals();
  return geo;
}

function createStarShape(outerR, innerR, points = 5) {
  const s = new THREE.Shape();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = (i * Math.PI) / points + Math.PI / 2;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) s.moveTo(x, y);
    else s.lineTo(x, y);
  }
  s.closePath();
  return s;
}

function createLeafShape(length = 0.085, width = 0.052) {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.bezierCurveTo(width * 0.72, length * 0.28, width * 0.65, length * 0.78, 0, length);
  s.bezierCurveTo(-width * 0.65, length * 0.78, -width * 0.72, length * 0.28, 0, 0);
  return s;
}

function enableShadows(obj, cast = true, receive = true) {
  obj.traverse((child) => {
    if (child.isMesh) {
      if (!child.userData.noCastShadow) child.castShadow = cast;
      child.receiveShadow = receive;
    }
  });
  return obj;
}

function tagInteractable(obj, presetId, name, bucket) {
  obj.traverse((child) => {
    if (child.isMesh && !child.userData.ignoreRaycast) {
      child.userData.presetId = presetId;
      child.userData.name = name;
      bucket.push(child);
    }
  });
}

function createSharedPropMaterials(ext = {}) {
  const woodTex = createWoodGrainTexture('#d8b484', '#a87d4c');
  const darkWoodTex = createWoodGrainTexture('#9c6e44', '#6b4523');
  const carbonTex = createCarbonFiberTexture();
  const pcbGreenTex = createPCBTexture('#0d613b', '#2eb376');
  const pcbBlueTex = createPCBTexture('#0e3c78', '#38bdf8');

  return {
    brushedAluminum:
      ext.brushedAluminum ||
      new THREE.MeshStandardMaterial({ color: '#dbe4ef', metalness: 0.85, roughness: 0.24 }),
    anodizedDarkMetal:
      ext.anodizedDarkMetal ||
      new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.78, roughness: 0.32 }),
    cobaltBlue:
      ext.cobaltBlue ||
      new THREE.MeshStandardMaterial({ color: '#0b2a6f', metalness: 0.14, roughness: 0.42 }),
    cobaltAccent: new THREE.MeshStandardMaterial({
      color: '#1d4ed8',
      metalness: 0.22,
      roughness: 0.34
    }),
    iceCyan:
      ext.iceCyan ||
      new THREE.MeshStandardMaterial({ color: '#38bdf8', metalness: 0.18, roughness: 0.28 }),
    iceCyanGlow: new THREE.MeshStandardMaterial({
      color: '#e0f2fe',
      emissive: '#38bdf8',
      emissiveIntensity: 1.5,
      roughness: 0.2
    }),
    goldMetallic:
      ext.goldMetallic ||
      new THREE.MeshStandardMaterial({ color: '#f5b82e', metalness: 0.84, roughness: 0.22 }),
    copperMetallic: new THREE.MeshStandardMaterial({
      color: '#d97736',
      metalness: 0.88,
      roughness: 0.22
    }),
    brassMetallic: new THREE.MeshStandardMaterial({
      color: '#d4a648',
      metalness: 0.82,
      roughness: 0.26
    }),
    matteWhite:
      ext.matteWhite ||
      new THREE.MeshStandardMaterial({ color: '#f4f7fb', metalness: 0.04, roughness: 0.48 }),
    matteBlack: new THREE.MeshStandardMaterial({
      color: '#171c26',
      metalness: 0.1,
      roughness: 0.62
    }),
    rubberTire: new THREE.MeshStandardMaterial({
      color: '#1c1f24',
      metalness: 0.02,
      roughness: 0.88
    }),
    naturalWood:
      ext.naturalWood ||
      new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.62, metalness: 0.02 }),
    darkWood: new THREE.MeshStandardMaterial({ map: darkWoodTex, roughness: 0.58, metalness: 0.04 }),
    carbonFiber: new THREE.MeshStandardMaterial({
      map: carbonTex,
      roughness: 0.34,
      metalness: 0.28
    }),
    pcbGreen: new THREE.MeshStandardMaterial({ map: pcbGreenTex, roughness: 0.38, metalness: 0.18 }),
    pcbBlue: new THREE.MeshStandardMaterial({ map: pcbBlueTex, roughness: 0.38, metalness: 0.18 }),
    clearAcrylic:
      ext.clearAcrylic ||
      new THREE.MeshPhysicalMaterial({
        color: '#f0f9ff',
        transparent: true,
        opacity: 0.34,
        roughness: 0.08,
        metalness: 0.0,
        transmission: 0.72,
        ior: 1.49,
        thickness: 0.02,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08
      }),
    acrylicCardHolder: new THREE.MeshPhysicalMaterial({
      color: '#e0f2fe',
      transparent: true,
      opacity: 0.38,
      roughness: 0.1,
      metalness: 0.0,
      clearcoat: 0.9,
      side: THREE.DoubleSide
    }),
    redPlastic: new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.36, metalness: 0.05 }),
    yellowHub: new THREE.MeshStandardMaterial({ color: '#facc15', roughness: 0.34, metalness: 0.08 }),
    paperWhite: new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.85, metalness: 0.0 }),
    kraftPaper: new THREE.MeshStandardMaterial({ color: '#c9a06c', roughness: 0.88, metalness: 0.0 }),
    redWallCap: new THREE.MeshStandardMaterial({ color: '#c81e1e', roughness: 0.45, metalness: 0.05 })
  };
}

// ============================================================================
// SMALL REALISM DETAILS (TENT CARDS, BROCHURE HOLDERS, LANYARDS)
// ============================================================================

function createAcrylicTentCard(numStr, title, clubTag, accentHex, mats) {
  const g = new THREE.Group();
  const tex = createStationTentCardTexture(numStr, title, clubTag, accentHex);
  const printMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.35, metalness: 0.02 });

  const w = 0.115;
  const h = 0.078;
  const tilt = 0.32; // ~18 deg A-tent angle

  // Front & back slanted clear acrylic faces
  const frontPanel = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.004), mats.acrylicCardHolder);
  frontPanel.position.set(0, Math.cos(tilt) * (h / 2), Math.sin(tilt) * (h / 2));
  frontPanel.rotation.x = -tilt;
  frontPanel.userData.noCastShadow = true;

  const frontPrint = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.008, h - 0.008), printMat);
  frontPrint.position.set(0, 0, 0.0024);
  frontPanel.add(frontPrint);

  const backPanel = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.004), mats.acrylicCardHolder);
  backPanel.position.set(0, Math.cos(tilt) * (h / 2), -Math.sin(tilt) * (h / 2));
  backPanel.rotation.x = tilt;
  backPanel.userData.noCastShadow = true;

  const backPrint = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.008, h - 0.008), printMat);
  backPrint.position.set(0, 0, -0.0024);
  backPrint.rotation.y = Math.PI;
  backPanel.add(backPrint);

  // Subtle folded acrylic base lips so tent sits flush at y = 0
  const baseBar = new THREE.Mesh(new THREE.BoxGeometry(w, 0.004, Math.sin(tilt) * h + 0.01), mats.cobaltBlue);
  baseBar.position.set(0, 0.002, 0);

  g.add(frontPanel, backPanel, baseBar);
  return enableShadows(g);
}

function createBrochureHolder(mats, brochureTex) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(createBeveledSlabGeometry(0.11, 0.008, 0.085, 0.006, 0.002), mats.acrylicCardHolder);
  base.userData.noCastShadow = true;
  g.add(base);

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(0.106, 0.165, 0.005), mats.acrylicCardHolder);
  backWall.position.set(0, 0.085, -0.025);
  backWall.rotation.x = -0.18;
  backWall.userData.noCastShadow = true;
  g.add(backWall);

  const frontLip = new THREE.Mesh(new THREE.BoxGeometry(0.106, 0.068, 0.004), mats.acrylicCardHolder);
  frontLip.position.set(0, 0.036, 0.032);
  frontLip.rotation.x = -0.14;
  frontLip.userData.noCastShadow = true;
  g.add(frontLip);

  const leafletMat = new THREE.MeshStandardMaterial({ map: brochureTex, roughness: 0.55 });
  for (let i = 0; i < 4; i++) {
    const leaflet = new THREE.Mesh(
      new THREE.BoxGeometry(0.094, 0.175, 0.003),
      [
        mats.paperWhite,
        mats.paperWhite,
        mats.paperWhite,
        mats.paperWhite,
        leafletMat,
        mats.paperWhite
      ]
    );
    leaflet.position.set(0, 0.094, -0.012 + i * 0.007);
    leaflet.rotation.x = -0.18;
    g.add(leaflet);
  }
  return enableShadows(g);
}

function createLanyardBadge(role, sub, mats) {
  const g = new THREE.Group();
  const badgeTex = createLanyardBadgeTexture(role, sub);
  const badgeMat = new THREE.MeshStandardMaterial({ map: badgeTex, roughness: 0.45 });

  // Badge card lying flush on tabletop
  const card = new THREE.Mesh(
    new THREE.BoxGeometry(0.068, 0.003, 0.092),
    [
      mats.paperWhite,
      mats.paperWhite,
      badgeMat,
      mats.paperWhite,
      mats.paperWhite,
      mats.paperWhite
    ]
  );
  card.position.set(0, 0.0015, 0);
  g.add(card);

  // Silver metal swivel clip
  const clip = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.016, 8), mats.brushedAluminum);
  clip.rotation.x = Math.PI / 2;
  clip.position.set(0, 0.005, -0.052);
  g.add(clip);

  // Coiled cobalt fabric lanyard strap resting on table
  const strapCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.004, -0.06),
    new THREE.Vector3(-0.045, 0.004, -0.095),
    new THREE.Vector3(-0.075, 0.004, -0.045),
    new THREE.Vector3(-0.055, 0.004, 0.025),
    new THREE.Vector3(0.015, 0.005, -0.085),
    new THREE.Vector3(0.052, 0.004, -0.055),
    new THREE.Vector3(0.005, 0.004, -0.06)
  ]);
  const strap = new THREE.Mesh(new THREE.TubeGeometry(strapCurve, 36, 0.0035, 6, false), mats.cobaltBlue);
  strap.scale.y = 0.45;
  g.add(strap);

  return enableShadows(g);
}

// ============================================================================
// STATION 1 (uetX — MICROMOUSE MAZE, DRONE, LAPTOP, TOOL TRAY & LIPO)
// ============================================================================

function buildMicromouseMaze(mats) {
  const group = new THREE.Group();
  const baseW = 0.66;
  const baseH = 0.018;
  const cells = 6;
  const gridSpan = 0.63;
  const cellSize = gridSpan / cells; // 0.105m
  const halfGrid = gridSpan / 2; // 0.315m

  // Grid baseplate (flush at y = 0)
  const floorTex = createMazeFloorTexture();
  const basePlate = new THREE.Mesh(
    new THREE.BoxGeometry(baseW, baseH, baseW),
    [
      mats.naturalWood,
      mats.naturalWood,
      new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.72, metalness: 0.05 }),
      mats.anodizedDarkMetal,
      mats.naturalWood,
      mats.naturalWood
    ]
  );
  basePlate.position.y = baseH / 2;
  group.add(basePlate);

  // Precision beveled outer wood trim frame
  const wallH = 0.052;
  const wallT = 0.011;
  const postSize = 0.015;

  function addWallSegment(x, z, len, alongX) {
    const w = alongX ? len : wallT;
    const d = alongX ? wallT : len;
    const seg = new THREE.Mesh(createBeveledSlabGeometry(w, wallH - 0.005, d, 0.002, 0.0015), mats.matteWhite);
    seg.position.set(x, baseH, z);
    group.add(seg);

    // Classic Micromouse crimson top stripe for optical sensor contrast
    const cap = new THREE.Mesh(new THREE.BoxGeometry(w - 0.001, 0.005, d - 0.001), mats.redWallCap);
    cap.position.set(x, baseH + wallH - 0.0025, z);
    group.add(cap);
  }

  // Outer perimeter walls
  addWallSegment(0, -halfGrid, gridSpan, true);
  addWallSegment(0, halfGrid, gridSpan, true);
  addWallSegment(-halfGrid, 0, gridSpan, false);
  addWallSegment(halfGrid, 0, gridSpan, false);

  // Interior walls (mathematically guaranteed clear of the patrol loop!)
  const vertWalls = [
    [1, [2, 3, 4]],
    [2, [0, 2, 3]],
    [3, [0, 1, 3, 5]],
    [4, [1, 3, 5]],
    [5, [0, 2, 3, 4]]
  ];
  vertWalls.forEach(([colEdge, rows]) => {
    const x = -halfGrid + colEdge * cellSize;
    rows.forEach((r) => {
      const z = -halfGrid + (r + 0.5) * cellSize;
      addWallSegment(x, z, cellSize - 0.006, false);
    });
  });

  const horizWalls = [
    [1, [0, 1, 3, 4]],
    [2, [1, 3]],
    [3, [2, 3, 5]],
    [4, [1, 2, 3]],
    [5, [2, 3, 4]]
  ];
  horizWalls.forEach(([rowEdge, cols]) => {
    const z = -halfGrid + rowEdge * cellSize;
    cols.forEach((c) => {
      const x = -halfGrid + (c + 0.5) * cellSize;
      addWallSegment(x, z, cellSize - 0.006, true);
    });
  });

  // Grid intersection posts (InstancedMesh for crisp architectural precision at 1 draw call)
  const postGeo = new THREE.BoxGeometry(postSize, wallH + 0.002, postSize);
  const postCount = (cells + 1) * (cells + 1);
  const postsInst = new THREE.InstancedMesh(postGeo, mats.naturalWood, postCount);
  postsInst.castShadow = true;
  postsInst.receiveShadow = true;
  const dummy = new THREE.Object3D();
  let pIdx = 0;
  for (let r = 0; r <= cells; r++) {
    for (let c = 0; c <= cells; c++) {
      dummy.position.set(
        -halfGrid + c * cellSize,
        baseH + (wallH + 0.002) / 2,
        -halfGrid + r * cellSize
      );
      dummy.updateMatrix();
      postsInst.setMatrixAt(pIdx++, dummy.matrix);
    }
  }
  postsInst.instanceMatrix.needsUpdate = true;
  group.add(postsInst);

  // Detailed Micromouse PCB Robot (sits flush on baseplate at y = baseH)
  const mouse = new THREE.Group();
  mouse.position.y = baseH;

  // Rounded PCB body
  const wheelR = 0.014;
  const pcb = new THREE.Mesh(createBeveledSlabGeometry(0.056, 0.004, 0.068, 0.012, 0.001), mats.pcbGreen);
  pcb.position.y = 0.009;
  mouse.add(pcb);

  // Dual rubber tires + brushed aluminum rims + brass motor gearboxes
  const tireGeo = new THREE.CylinderGeometry(wheelR, wheelR, 0.009, 18);
  tireGeo.rotateZ(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(wheelR * 0.62, wheelR * 0.62, 0.01, 14);
  rimGeo.rotateZ(Math.PI / 2);

  [-0.031, 0.031].forEach((wx) => {
    const tire = new THREE.Mesh(tireGeo, mats.rubberTire);
    tire.position.set(wx, wheelR, 0.006);
    const rim = new THREE.Mesh(rimGeo, mats.brushedAluminum);
    rim.position.set(wx, wheelR, 0.006);
    mouse.add(tire, rim);
  });

  // Rear miniature brass motor cans
  [-0.015, 0.015].forEach((mx) => {
    const motor = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.012, 0.022), mats.brassMetallic);
    motor.position.set(mx, 0.014, 0.008);
    mouse.add(motor);
  });

  // STM32 QFP MCU chip centered on PCB
  const mcu = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.004, 0.016), mats.matteBlack);
  mcu.position.set(0, 0.015, -0.004);
  mouse.add(mcu);

  // Compact LiPo battery module on rear deck
  const miniBat = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.01, 0.018), mats.cobaltAccent);
  miniBat.position.set(0, 0.018, 0.018);
  mouse.add(miniBat);

  // 4 Front/Diagonal IR emitter/receiver sensor pods
  const irAngles = [-0.7, -0.22, 0.22, 0.7];
  irAngles.forEach((ang) => {
    const pod = new THREE.Group();
    pod.position.set(Math.sin(ang) * 0.022, 0.016, -0.026 + Math.abs(ang) * 0.006);
    pod.rotation.y = -ang;
    const diode = new THREE.Mesh(new THREE.CylinderGeometry(0.0026, 0.0026, 0.007, 8), mats.anodizedDarkMetal);
    diode.rotation.x = Math.PI / 2;
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.0024, 8, 6), mats.iceCyanGlow);
    tip.position.z = -0.004;
    pod.add(diode, tip);
    mouse.add(pod);
  });

  // Glowing cyan status LED on PCB
  const led = new THREE.Mesh(new THREE.BoxGeometry(0.005, 0.003, 0.005), mats.iceCyanGlow);
  led.position.set(-0.012, 0.015, -0.016);
  mouse.add(led);

  group.add(mouse);

  // Smooth closed-loop patrol waypoints (in cell coordinates)
  const cellCenter = (idx) => -halfGrid + (idx + 0.5) * cellSize;
  const loopCells = [
    [0, 5],
    [0, 1],
    [2, 1],
    [2, 2],
    [4, 2],
    [4, 4],
    [1, 4],
    [1, 5]
  ];
  const waypoints = loopCells.map(([c, r]) => new THREE.Vector3(cellCenter(c), baseH, cellCenter(r)));

  // Precompute segment lengths for uniform constant-speed patrol
  const segLengths = [];
  let totalLen = 0;
  for (let i = 0; i < waypoints.length; i++) {
    const a = waypoints[i];
    const b = waypoints[(i + 1) % waypoints.length];
    const d = a.distanceTo(b);
    segLengths.push(d);
    totalLen += d;
  }

  function updateMouse(elapsed) {
    const speed = 0.14; // realistic smooth demo pace (m/s)
    let dist = (elapsed * speed) % totalLen;
    let segIdx = 0;
    while (dist > segLengths[segIdx] && segIdx < segLengths.length - 1) {
      dist -= segLengths[segIdx];
      segIdx++;
    }
    const a = waypoints[segIdx];
    const b = waypoints[(segIdx + 1) % waypoints.length];
    const t = dist / segLengths[segIdx];

    mouse.position.x = THREE.MathUtils.lerp(a.x, b.x, t);
    mouse.position.z = THREE.MathUtils.lerp(a.z, b.z, t);

    const targetYaw = Math.atan2(-(b.x - a.x), -(b.z - a.z));
    // Smooth angular wrap interpolation
    let diff = targetYaw - mouse.rotation.y;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    mouse.rotation.y += diff * 0.18;
  }

  // Initial pose
  updateMouse(0);
  return { group: enableShadows(group), update: updateMouse };
}

function buildQuadcopterDrone(mats) {
  const root = new THREE.Group();

  // Sleek aluminum/acrylic display stand sitting flush at y = 0
  const standBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.068, 0.082, 0.012, 24),
    mats.anodizedDarkMetal
  );
  standBase.position.y = 0.006;
  const standRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.072, 0.003, 8, 28),
    mats.iceCyan
  );
  standRing.rotation.x = Math.PI / 2;
  standRing.position.y = 0.012;
  const standPillar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.011, 0.015, 0.135, 16),
    mats.brushedAluminum
  );
  standPillar.position.y = 0.078;
  const standCradle = new THREE.Mesh(createBeveledSlabGeometry(0.075, 0.008, 0.075, 0.01, 0.002), mats.cobaltBlue);
  standCradle.position.y = 0.142;
  root.add(standBase, standRing, standPillar, standCradle);

  // Carbon-Fiber Quadcopter Assembly perched on stand cradle
  const drone = new THREE.Group();
  drone.position.y = 0.172;
  drone.rotation.x = 0.08; // Slight hero display pitch toward visitor
  drone.rotation.y = 0.35;

  // Carbon bottom & top decks with brass standoffs
  const bottomDeck = new THREE.Mesh(createBeveledSlabGeometry(0.11, 0.005, 0.13, 0.02, 0.0015), mats.carbonFiber);
  bottomDeck.position.y = -0.014;
  const topDeck = new THREE.Mesh(createBeveledSlabGeometry(0.092, 0.005, 0.112, 0.018, 0.0015), mats.carbonFiber);
  topDeck.position.y = 0.014;
  drone.add(bottomDeck, topDeck);

  // Flight controller PCB & 3S battery block between decks
  const fcBoard = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.008, 0.052), mats.pcbBlue);
  fcBoard.position.y = -0.002;
  const battery = new THREE.Mesh(createBeveledSlabGeometry(0.05, 0.022, 0.084, 0.005, 0.002), mats.cobaltBlue);
  battery.position.y = 0.019;
  const batStrap = new THREE.Mesh(new THREE.BoxGeometry(0.054, 0.024, 0.014), mats.goldMetallic);
  batStrap.position.y = 0.03;
  drone.add(fcBoard, battery, batStrap);

  // Brass standoffs
  [
    [-0.036, -0.044],
    [0.036, -0.044],
    [-0.036, 0.044],
    [0.036, 0.044]
  ].forEach(([sx, sz]) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.028, 8), mats.brassMetallic);
    post.position.set(sx, 0.0, sz);
    drone.add(post);
  });

  // GPS puck mast on rear top
  const gpsMast = new THREE.Mesh(new THREE.CylinderGeometry(0.0025, 0.0025, 0.034, 8), mats.carbonFiber);
  gpsMast.position.set(0, 0.036, -0.046);
  const gpsPuck = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.016, 0.008, 16), mats.matteWhite);
  gpsPuck.position.set(0, 0.054, -0.046);
  drone.add(gpsMast, gpsPuck);

  // Underside 2-axis camera gimbal
  const gimbalYoke = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.022, 0.022), mats.anodizedDarkMetal);
  gimbalYoke.position.set(0, -0.025, 0.045);
  const camBody = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.02, 0.026), mats.matteBlack);
  camBody.position.set(0, -0.028, 0.052);
  const camLens = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.009, 0.009, 16), mats.brushedAluminum);
  camLens.rotation.x = Math.PI / 2;
  camLens.position.set(0, -0.028, 0.066);
  const camGlass = new THREE.Mesh(
    new THREE.CircleGeometry(0.0065, 16),
    new THREE.MeshStandardMaterial({ color: '#0ea5e9', metalness: 0.9, roughness: 0.05 })
  );
  camGlass.position.set(0, -0.028, 0.071);
  drone.add(gimbalYoke, camBody, camLens, camGlass);

  // Carbon landing skids
  [-0.046, 0.046].forEach((lx) => {
    const legCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(lx * 0.7, -0.012, -0.035),
      new THREE.Vector3(lx, -0.042, -0.045),
      new THREE.Vector3(lx, -0.042, 0.045),
      new THREE.Vector3(lx * 0.7, -0.012, 0.035)
    ]);
    const skid = new THREE.Mesh(new THREE.TubeGeometry(legCurve, 20, 0.0032, 6, false), mats.carbonFiber);
    drone.add(skid);
  });

  // 4 Carbon Arms + Brushless Motors + Ducted Prop Guards + 3-Blade Propellers
  const props = [];
  const armReach = 0.135;
  const ductProfile = [
    new THREE.Vector2(0.058, -0.013),
    new THREE.Vector2(0.063, -0.013),
    new THREE.Vector2(0.064, 0.014),
    new THREE.Vector2(0.059, 0.014),
    new THREE.Vector2(0.058, -0.013)
  ];
  const ductGeo = new THREE.LatheGeometry(ductProfile, 24);
  const bladeGeo = new THREE.BoxGeometry(0.046, 0.0018, 0.009);
  bladeGeo.translate(0.023, 0, 0);

  [
    [-1, -1, 1],
    [1, -1, -1],
    [-1, 1, -1],
    [1, 1, 1]
  ].forEach(([sx, sz, spinDir]) => {
    const mx = sx * armReach;
    const mz = sz * armReach;

    // Carbon tube arm
    const armCurve = new THREE.LineCurve3(
      new THREE.Vector3(sx * 0.035, 0, sz * 0.04),
      new THREE.Vector3(mx, 0.004, mz)
    );
    const armMesh = new THREE.Mesh(new THREE.TubeGeometry(armCurve, 4, 0.0065, 8, false), mats.carbonFiber);
    drone.add(armMesh);

    // Ducted prop guard around motor
    const duct = new THREE.Mesh(ductGeo, mats.matteBlack);
    duct.position.set(mx, 0.014, mz);
    drone.add(duct);

    // Cobalt accent ring on duct top
    const ductTrim = new THREE.Mesh(new THREE.TorusGeometry(0.0615, 0.0022, 8, 24), mats.iceCyan);
    ductTrim.rotation.x = Math.PI / 2;
    ductTrim.position.set(mx, 0.028, mz);
    drone.add(ductTrim);

    // Brushless motor housing (stator bell + silver shaft nut)
    const motorBase = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.014, 0.012, 14), mats.cobaltAccent);
    motorBase.position.set(mx, 0.008, mz);
    const motorBell = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.013, 0.009, 14), mats.anodizedDarkMetal);
    motorBell.position.set(mx, 0.018, mz);
    const shaftNut = new THREE.Mesh(new THREE.ConeGeometry(0.0045, 0.008, 10), mats.brushedAluminum);
    shaftNut.position.set(mx, 0.027, mz);
    drone.add(motorBase, motorBell, shaftNut);

    // 3-blade propeller assembly
    const propPivot = new THREE.Group();
    propPivot.position.set(mx, 0.022, mz);
    for (let b = 0; b < 3; b++) {
      const blade = new THREE.Mesh(bladeGeo, mats.goldMetallic);
      blade.rotation.y = (b * Math.PI * 2) / 3;
      blade.rotation.x = 0.22 * spinDir;
      propPivot.add(blade);
    }
    drone.add(propPivot);
    props.push({ pivot: propPivot, dir: spinDir });
  });

  root.add(drone);

  function updateDrone(elapsed, dt) {
    // Gentle safe display spin of propellers + micro telemetry LED pulse
    props.forEach((p) => {
      p.pivot.rotation.y += dt * 7.5 * p.dir;
    });
    drone.position.y = 0.172 + Math.sin(elapsed * 2.2) * 0.0025;
  }

  return { group: enableShadows(root), update: updateDrone };
}

function buildTelemetryLaptop(mats) {
  const g = new THREE.Group();
  const w = 0.305;
  const d = 0.21;
  const baseH = 0.011;

  // Machined aluminum unibody base flush at y = 0
  const base = new THREE.Mesh(createBeveledSlabGeometry(w, baseH, d, 0.012, 0.0025), mats.brushedAluminum);
  g.add(base);

  // Recessed matte-black keyboard deck
  const kbDeck = new THREE.Mesh(new THREE.BoxGeometry(w - 0.036, 0.0015, d * 0.48), mats.matteBlack);
  kbDeck.position.set(0, baseH + 0.0004, -0.026);
  g.add(kbDeck);

  // Subtle glass trackpad
  const trackpad = new THREE.Mesh(
    new THREE.BoxGeometry(0.095, 0.001, 0.058),
    new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.4, roughness: 0.2 })
  );
  trackpad.position.set(0, baseH + 0.0004, 0.058);
  g.add(trackpad);

  // Hinge barrel
  const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.0055, 0.0055, w * 0.72, 12), mats.anodizedDarkMetal);
  hinge.rotation.z = Math.PI / 2;
  hinge.position.set(0, baseH + 0.002, -d / 2 + 0.008);
  g.add(hinge);

  // Open aluminum screen lid tilted at ~108 degrees
  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, baseH + 0.003, -d / 2 + 0.008);
  lidPivot.rotation.x = -0.34; // leans slightly back from vertical

  const lidH = 0.202;
  const lidShell = new THREE.Mesh(createBeveledSlabGeometry(w, 0.006, lidH, 0.012, 0.002), mats.brushedAluminum);
  lidShell.rotation.x = Math.PI / 2;
  lidShell.position.set(0, lidH / 2, 0);
  lidPivot.add(lidShell);

  // Dark bezel
  const bezel = new THREE.Mesh(new THREE.BoxGeometry(w - 0.008, lidH - 0.008, 0.002), mats.matteBlack);
  bezel.position.set(0, lidH / 2, 0.0035);
  lidPivot.add(bezel);

  // Live Telemetry Screen
  const screenTex = createLaptopTelemetryTexture();
  const screenMat = new THREE.MeshStandardMaterial({
    map: screenTex,
    emissive: '#ffffff',
    emissiveMap: screenTex,
    emissiveIntensity: 0.65,
    roughness: 0.16,
    metalness: 0.05
  });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.022, lidH - 0.026), screenMat);
  screen.position.set(0, lidH / 2 + 0.002, 0.0048);
  lidPivot.add(screen);

  g.add(lidPivot);
  return enableShadows(g);
}

function buildToolTrayAndLiPo(mats) {
  const g = new THREE.Group();

  // Anodized magnetic aluminum tool tray flush at y = 0
  const trayFloor = new THREE.Mesh(createBeveledSlabGeometry(0.18, 0.006, 0.13, 0.012, 0.002), mats.anodizedDarkMetal);
  g.add(trayFloor);

  // Raised tray rim walls
  const rimH = 0.014;
  [
    [0, -0.062, 0.172, 0.006],
    [0, 0.062, 0.172, 0.006],
    [-0.087, 0, 0.006, 0.124],
    [0.087, 0, 0.006, 0.124]
  ].forEach(([rx, rz, rw, rd]) => {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(rw, rimH, rd), mats.brushedAluminum);
    wall.position.set(rx, 0.006 + rimH / 2, rz);
    g.add(wall);
  });

  // 2 Precision Hex Drivers inside tray
  [
    { z: -0.032, mat: mats.cobaltAccent },
    { z: -0.008, mat: mats.goldMetallic }
  ].forEach(({ z, mat }) => {
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.0065, 0.007, 0.068, 12), mat);
    handle.rotation.z = Math.PI / 2;
    handle.position.set(-0.032, 0.013, z);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.0018, 0.0018, 0.065, 8), mats.brushedAluminum);
    shaft.rotation.z = Math.PI / 2;
    shaft.position.set(0.032, 0.013, z);
    g.add(handle, shaft);
  });

  // 3S 2200mAh LiPo Battery Pack sitting neatly beside drivers
  const lipoTex = createLiPoLabelTexture();
  const lipoLabelMat = new THREE.MeshStandardMaterial({ map: lipoTex, roughness: 0.45 });
  const lipo = new THREE.Mesh(
    new THREE.BoxGeometry(0.098, 0.022, 0.036),
    [
      mats.matteBlack,
      mats.matteBlack,
      lipoLabelMat,
      mats.matteBlack,
      mats.matteBlack,
      mats.matteBlack
    ]
  );
  lipo.position.set(-0.018, 0.006 + 0.011, 0.03);
  g.add(lipo);

  // Red & Black XT60 silicone power leads + yellow XT60 plug
  [
    { dy: 0.004, dz: 0.022, mat: mats.redPlastic },
    { dy: -0.004, dz: 0.038, mat: mats.matteBlack }
  ].forEach(({ dz, mat }) => {
    const wire = new THREE.Mesh(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(0.031, 0.017, dz),
          new THREE.Vector3(0.056, 0.021, dz + 0.004),
          new THREE.Vector3(0.068, 0.015, 0.03)
        ]),
        12,
        0.0022,
        6,
        false
      ),
      mat
    );
    g.add(wire);
  });
  const xt60 = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.012, 0.016), mats.yellowHub);
  xt60.position.set(0.072, 0.014, 0.03);
  g.add(xt60);

  return enableShadows(g);
}

// ============================================================================
// STATION 2 (RC — STEADY-HAND, RUBIK'S CUBE + MAT, 4-DOF ROBOTIC ARM)
// ============================================================================

function buildSteadyHandGame(mats) {
  const g = new THREE.Group();
  const baseW = 0.21;
  const baseH = 0.028;
  const baseD = 0.44;

  // Solid birch wood base + crisp acrylic top overlay (flush at y = 0)
  const woodBase = new THREE.Mesh(createBeveledSlabGeometry(baseW, baseH, baseD, 0.014, 0.004), mats.naturalWood);
  g.add(woodBase);

  const topOverlayTex = createSteadyHandBaseTexture();
  const topPlate = new THREE.Mesh(
    new THREE.PlaneGeometry(baseW - 0.02, baseD - 0.02),
    new THREE.MeshStandardMaterial({ map: topOverlayTex, roughness: 0.26, metalness: 0.05 })
  );
  topPlate.rotation.x = -Math.PI / 2;
  topPlate.position.y = baseH + 0.0008;
  g.add(topPlate);

  // Two brass terminal binding posts at Start & Finish
  [-0.165, 0.165].forEach((pz) => {
    const flange = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.019, 0.008, 16), mats.cobaltBlue);
    flange.position.set(0.01, baseH + 0.004, pz);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.048, 12), mats.brassMetallic);
    post.position.set(0.01, baseH + 0.028, pz);
    g.add(flange, post);
  });

  // Sculpted 3D Undulating Copper Wire Track (TubeGeometry)
  const copperCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.01, baseH + 0.042, -0.165),
    new THREE.Vector3(0.01, baseH + 0.145, -0.145),
    new THREE.Vector3(-0.045, baseH + 0.235, -0.095),
    new THREE.Vector3(0.052, baseH + 0.165, -0.035),
    new THREE.Vector3(-0.038, baseH + 0.255, 0.035),
    new THREE.Vector3(0.042, baseH + 0.155, 0.105),
    new THREE.Vector3(0.01, baseH + 0.14, 0.148),
    new THREE.Vector3(0.01, baseH + 0.042, 0.165)
  ]);
  const copperWire = new THREE.Mesh(
    new THREE.TubeGeometry(copperCurve, 64, 0.0055, 10, false),
    mats.copperMetallic
  );
  g.add(copperWire);

  // Red Indicator Dome Lamp + Chrome Bezel + Piezo Buzzer Module on side
  const bezel = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.027, 0.014, 18), mats.brushedAluminum);
  bezel.position.set(-0.062, baseH + 0.007, -0.04);
  const redDomeMat = new THREE.MeshStandardMaterial({
    color: '#ef4444',
    emissive: '#dc2626',
    emissiveIntensity: 0.75,
    roughness: 0.18,
    metalness: 0.05
  });
  const redDome = new THREE.Mesh(
    new THREE.SphereGeometry(0.02, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2),
    redDomeMat
  );
  redDome.position.set(-0.062, baseH + 0.014, -0.04);
  g.add(bezel, redDome);

  // Piezo Buzzer cylinder with top acoustic aperture
  const buzzer = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.02, 0.018, 18), mats.matteBlack);
  buzzer.position.set(-0.062, baseH + 0.009, 0.045);
  const buzzerHole = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.003, 12), mats.brushedAluminum);
  buzzerHole.position.set(-0.062, baseH + 0.0185, 0.045);
  g.add(buzzer, buzzerHole);

  // Handheld Brass Loop Wand positioned neatly around the copper track near start!
  const wandGroup = new THREE.Group();
  wandGroup.position.set(-0.045, baseH + 0.155, -0.145);
  wandGroup.rotation.z = 0.25;

  // Ergonomic lathe-turned wooden/cobalt handle
  const handleProfile = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.009, 0.004),
    new THREE.Vector2(0.011, 0.045),
    new THREE.Vector2(0.0085, 0.085),
    new THREE.Vector2(0.005, 0.095),
    new THREE.Vector2(0, 0.095)
  ];
  const wandHandle = new THREE.Mesh(new THREE.LatheGeometry(handleProfile, 16), mats.cobaltBlue);
  wandHandle.rotation.z = Math.PI / 2;
  wandHandle.position.set(-0.005, 0, 0);
  const wandShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.0024, 0.0024, 0.048, 8), mats.brassMetallic);
  wandShaft.rotation.z = Math.PI / 2;
  wandShaft.position.set(0.022, 0, 0);
  const wandLoop = new THREE.Mesh(new THREE.TorusGeometry(0.016, 0.0026, 8, 22), mats.brassMetallic);
  wandLoop.rotation.y = Math.PI / 2;
  wandLoop.position.set(0.056, 0, 0);
  wandGroup.add(wandHandle, wandShaft, wandLoop);
  g.add(wandGroup);

  // Coiled black spiral wire from wand handle down to base socket
  const coilPts = [];
  const coilTurns = 10;
  for (let i = 0; i <= 70; i++) {
    const t = i / 70;
    const baseX = THREE.MathUtils.lerp(-0.135, -0.065, t);
    const baseY = THREE.MathUtils.lerp(baseH + 0.13, baseH + 0.008, t) - Math.sin(t * Math.PI) * 0.035;
    const baseZ = THREE.MathUtils.lerp(-0.145, -0.11, t);
    const ang = t * Math.PI * 2 * coilTurns;
    const r = 0.0075 * Math.sin(t * Math.PI);
    coilPts.push(new THREE.Vector3(baseX + Math.cos(ang) * r, baseY, baseZ + Math.sin(ang) * r));
  }
  const coiledCord = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(coilPts), 64, 0.0018, 6, false),
    mats.matteBlack
  );
  g.add(coiledCord);

  function updateSteadyHand(elapsed) {
    redDomeMat.emissiveIntensity = 0.45 + 0.65 * Math.pow(Math.sin(elapsed * 2.4) * 0.5 + 0.5, 2);
    wandGroup.position.y = baseH + 0.155 + Math.sin(elapsed * 1.8) * 0.005;
  }

  return { group: enableShadows(g), update: updateSteadyHand };
}

function buildSpeedcubeStation(mats) {
  const g = new THREE.Group();

  // Neoprene Speedcubing Mat flush at y = 0 (built facing +Z, then rotated by caller toward visitor)
  const matW = 0.40;
  const matD = 0.26;
  const matH = 0.005;
  const matTex = createSpeedcubeMatTexture();
  const matSlab = new THREE.Mesh(
    new THREE.BoxGeometry(matW, matH, matD),
    [
      mats.cobaltBlue,
      mats.cobaltBlue,
      new THREE.MeshStandardMaterial({ map: matTex, roughness: 0.82, metalness: 0.02 }),
      mats.matteBlack,
      mats.cobaltBlue,
      mats.cobaltBlue
    ]
  );
  matSlab.position.y = matH / 2;
  g.add(matSlab);

  // Stackmat-style digital timer clipped along +Z edge (facing visitor)
  const timerGroup = new THREE.Group();
  timerGroup.position.set(0, matH, 0.088);
  const timerBody = new THREE.Mesh(createBeveledSlabGeometry(0.14, 0.016, 0.044, 0.014, 0.003), mats.matteBlack);
  const lcdTex = createSpeedcubeTimerLCDTexture();
  const lcd = new THREE.Mesh(
    new THREE.PlaneGeometry(0.068, 0.024),
    new THREE.MeshStandardMaterial({ map: lcdTex, roughness: 0.25 })
  );
  lcd.rotation.x = -Math.PI / 2;
  lcd.position.set(0, 0.0165, 0);
  const readyLed = new THREE.Mesh(
    new THREE.CircleGeometry(0.0035, 10),
    new THREE.MeshStandardMaterial({ color: '#22c55e', emissive: '#22c55e', emissiveIntensity: 1.2 })
  );
  readyLed.rotation.x = -Math.PI / 2;
  readyLed.position.set(0.046, 0.0165, 0);
  timerGroup.add(timerBody, lcd, readyLed);
  g.add(timerGroup);

  // Ultra-detailed Beveled 3x3 Rubik's Cube sitting flush on mat (y = matH)
  const cubeGroup = new THREE.Group();
  const cubieSize = 0.0205;
  const pitch = 0.0212;
  const cubeHalf = pitch + cubieSize / 2; // ~0.0315m
  cubeGroup.position.set(0.015, matH + cubeHalf, -0.032);
  cubeGroup.rotation.y = 0.42;

  const cubieGeo = createBeveledSlabGeometry(cubieSize, cubieSize, cubieSize, 0.0028, 0.0018);
  cubieGeo.translate(0, -cubieSize / 2, 0); // center cubie at origin

  const stickerColors = {
    px: new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.22 }), // Red
    nx: new THREE.MeshStandardMaterial({ color: '#f97316', roughness: 0.22 }), // Orange
    py: new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.22 }), // White
    ny: new THREE.MeshStandardMaterial({ color: '#facc15', roughness: 0.22 }), // Yellow
    pz: new THREE.MeshStandardMaterial({ color: '#16a34a', roughness: 0.22 }), // Green
    nz: new THREE.MeshStandardMaterial({ color: '#1d4ed8', roughness: 0.22 }) // Blue
  };
  const stickerGeo = new THREE.PlaneGeometry(cubieSize * 0.78, cubieSize * 0.78);
  const topLayer = new THREE.Group();
  topLayer.rotation.y = 0.36; // Realistic mid-turn speedcube twist!
  cubeGroup.add(topLayer);

  for (let ix = -1; ix <= 1; ix++) {
    for (let iy = -1; iy <= 1; iy++) {
      for (let iz = -1; iz <= 1; iz++) {
        if (ix === 0 && iy === 0 && iz === 0) continue;
        const cHolder = new THREE.Group();
        cHolder.position.set(ix * pitch, iy * pitch, iz * pitch);
        const body = new THREE.Mesh(cubieGeo, mats.matteBlack);
        cHolder.add(body);

        const off = cubieSize / 2 + 0.0005;
        if (ix === 1) {
          const st = new THREE.Mesh(stickerGeo, stickerColors.px);
          st.rotation.y = Math.PI / 2;
          st.position.x = off;
          cHolder.add(st);
        } else if (ix === -1) {
          const st = new THREE.Mesh(stickerGeo, stickerColors.nx);
          st.rotation.y = -Math.PI / 2;
          st.position.x = -off;
          cHolder.add(st);
        }
        if (iy === 1) {
          const st = new THREE.Mesh(stickerGeo, stickerColors.py);
          st.rotation.x = -Math.PI / 2;
          st.position.y = off;
          cHolder.add(st);
        } else if (iy === -1) {
          const st = new THREE.Mesh(stickerGeo, stickerColors.ny);
          st.rotation.x = Math.PI / 2;
          st.position.y = -off;
          cHolder.add(st);
        }
        if (iz === 1) {
          const st = new THREE.Mesh(stickerGeo, stickerColors.pz);
          st.position.z = off;
          cHolder.add(st);
        } else if (iz === -1) {
          const st = new THREE.Mesh(stickerGeo, stickerColors.nz);
          st.rotation.y = Math.PI;
          st.position.z = -off;
          cHolder.add(st);
        }

        if (iy === 1) topLayer.add(cHolder);
        else cubeGroup.add(cHolder);
      }
    }
  }

  g.add(cubeGroup);
  return enableShadows(g);
}

function buildRoboticArm4DOF(mats) {
  const root = new THREE.Group();

  // Heavy octagonal 3D-printed & anodized stepper base flush at y = 0
  const baseFlange = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.105, 0.018, 8), mats.anodizedDarkMetal);
  baseFlange.position.y = 0.009;
  root.add(baseFlange);

  // 4 mounting bolt heads around flange
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.006, 6), mats.brushedAluminum);
    bolt.position.set(Math.cos(a) * 0.082, 0.02, Math.sin(a) * 0.082);
    root.add(bolt);
  }

  // Stepper motor housing drum
  const stepperDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.072, 0.044, 24), mats.cobaltBlue);
  stepperDrum.position.y = 0.04;
  const bearingRing = new THREE.Mesh(new THREE.TorusGeometry(0.064, 0.0045, 10, 28), mats.brushedAluminum);
  bearingRing.rotation.x = Math.PI / 2;
  bearingRing.position.y = 0.064;
  root.add(stepperDrum, bearingRing);

  // DOF 1: Waist Rotating Turret
  const waistPivot = new THREE.Group();
  waistPivot.position.y = 0.066;
  root.add(waistPivot);

  const turretPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.066, 0.018, 20), mats.matteWhite);
  turretPlate.position.y = 0.009;
  waistPivot.add(turretPlate);

  // Dual U-bracket cheeks for shoulder servo
  [-0.032, 0.032].forEach((bx) => {
    const cheek = new THREE.Mesh(createBeveledSlabGeometry(0.01, 0.056, 0.046, 0.008, 0.002), mats.anodizedDarkMetal);
    cheek.position.set(bx, 0.016, 0);
    waistPivot.add(cheek);
  });

  // Shoulder servo box & gold aluminum horn
  const shoulderServo = new THREE.Mesh(new THREE.BoxGeometry(0.054, 0.038, 0.036), mats.matteBlack);
  shoulderServo.position.set(0, 0.042, 0);
  const shoulderCapL = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.078, 16), mats.goldMetallic);
  shoulderCapL.rotation.z = Math.PI / 2;
  shoulderCapL.position.set(0, 0.052, 0);
  waistPivot.add(shoulderServo, shoulderCapL);

  // DOF 2: Shoulder Pitch Link (Upper Arm)
  const shoulderPivot = new THREE.Group();
  shoulderPivot.position.set(0, 0.052, 0);
  waistPivot.add(shoulderPivot);

  // Sculpted dual-rail 3D-printed white/cobalt upper linkage
  [-0.022, 0.022].forEach((lx) => {
    const rail = new THREE.Mesh(createBeveledSlabGeometry(0.012, 0.195, 0.032, 0.008, 0.002), mats.matteWhite);
    rail.position.set(lx, -0.006, 0);
    shoulderPivot.add(rail);
  });
  const upperBrace = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.085, 0.018), mats.cobaltAccent);
  upperBrace.position.set(0, 0.095, 0);
  shoulderPivot.add(upperBrace);

  // Elbow servo cylinder & bracket
  const elbowJointCap = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.068, 16), mats.goldMetallic);
  elbowJointCap.rotation.z = Math.PI / 2;
  elbowJointCap.position.set(0, 0.182, 0);
  const elbowServo = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.032, 0.032), mats.matteBlack);
  elbowServo.position.set(0, 0.182, -0.006);
  shoulderPivot.add(elbowJointCap, elbowServo);

  // DOF 3: Elbow Pitch Link (Forearm)
  const elbowPivot = new THREE.Group();
  elbowPivot.position.set(0, 0.182, 0);
  shoulderPivot.add(elbowPivot);

  [-0.016, 0.016].forEach((lx) => {
    const foreRail = new THREE.Mesh(createBeveledSlabGeometry(0.009, 0.165, 0.024, 0.006, 0.002), mats.anodizedDarkMetal);
    foreRail.position.set(lx, -0.005, 0);
    elbowPivot.add(foreRail);
  });
  const foreStripe = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.09, 0.016), mats.iceCyan);
  foreStripe.position.set(0, 0.082, 0);
  elbowPivot.add(foreStripe);

  // Flexible servo cable arch along arm
  const cableCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.02, -0.018),
    new THREE.Vector3(0, 0.085, -0.034),
    new THREE.Vector3(0, 0.145, -0.016)
  ]);
  const cable = new THREE.Mesh(new THREE.TubeGeometry(cableCurve, 14, 0.0032, 6, false), mats.matteBlack);
  elbowPivot.add(cable);

  // DOF 4: Wrist & Dual Parallel Gripper Fingers
  const wristPivot = new THREE.Group();
  wristPivot.position.set(0, 0.158, 0);
  elbowPivot.add(wristPivot);

  const wristHousing = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.02, 0.028, 16), mats.cobaltBlue);
  wristHousing.position.y = 0.014;
  const gripperPalm = new THREE.Mesh(createBeveledSlabGeometry(0.068, 0.014, 0.028, 0.005, 0.002), mats.brushedAluminum);
  gripperPalm.position.y = 0.028;
  wristPivot.add(wristHousing, gripperPalm);

  // Articulated Dual Fingers (L/R)
  const fingerL = new THREE.Group();
  const fingerR = new THREE.Group();
  fingerL.position.set(-0.024, 0.04, 0);
  fingerR.position.set(0.024, 0.04, 0);

  function buildFinger(sign) {
    const fg = new THREE.Group();
    const prox = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.036, 0.014), mats.goldMetallic);
    prox.position.set(sign * 0.004, 0.018, 0);
    prox.rotation.z = -sign * 0.22;
    const tip = new THREE.Mesh(new THREE.BoxGeometry(0.007, 0.026, 0.012), mats.matteBlack);
    tip.position.set(sign * 0.002, 0.044, 0);
    tip.rotation.z = sign * 0.18;
    fg.add(prox, tip);
    return fg;
  }
  fingerL.add(buildFinger(-1));
  fingerR.add(buildFinger(1));
  wristPivot.add(fingerL, fingerR);

  // Small calibration target puck sitting flush on table in front of arm
  const puckBase = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.03, 0.004, 20), mats.iceCyan);
  puckBase.position.set(0, 0.002, 0.15);
  const targetCube = new THREE.Mesh(createBeveledSlabGeometry(0.026, 0.026, 0.026, 0.003, 0.002), mats.goldMetallic);
  targetCube.position.set(0, 0.004, 0.15);
  root.add(puckBase, targetCube);

  function updateArm(elapsed) {
    const sweep = Math.sin(elapsed * 0.65);
    waistPivot.rotation.y = sweep * 0.48;
    const shoulderAng = 0.28 + Math.sin(elapsed * 1.15) * 0.18;
    const elbowAng = 1.05 + Math.cos(elapsed * 1.15) * 0.22;
    shoulderPivot.rotation.x = shoulderAng;
    elbowPivot.rotation.x = elbowAng;
    // Keep wrist gracefully pitched downward toward workspace
    wristPivot.rotation.x = Math.PI * 0.68 - (shoulderAng + elbowAng) * 0.65;

    const grip = 0.018 + (Math.sin(elapsed * 1.7) * 0.5 + 0.5) * 0.01;
    fingerL.position.x = -grip;
    fingerR.position.x = grip;
  }

  updateArm(0);
  return { group: enableShadows(root), update: updateArm };
}

// ============================================================================
// STATION 3 (5SS — 8-LANGUAGE SPIN WHEEL, PASSPORTS, STAMP, HELLO WORLD BOARD)
// ============================================================================

function buildSpinWheel(mats) {
  const root = new THREE.Group();

  // Solid birch-wood A-frame stand with curved sled feet flush at y = 0
  const footGeo = createBeveledSlabGeometry(0.036, 0.02, 0.22, 0.008, 0.003);
  [-0.125, 0.125].forEach((fx) => {
    const foot = new THREE.Mesh(footGeo, mats.naturalWood);
    foot.position.set(fx, 0, 0);
    root.add(foot);
  });

  // Bottom cross-stretcher bar
  const crossBar = new THREE.Mesh(createBeveledSlabGeometry(0.28, 0.016, 0.032, 0.004, 0.002), mats.naturalWood);
  crossBar.position.set(0, 0.006, 0);
  root.add(crossBar);

  // Solid wooden A-frame angled upright legs (front & rear pairs meeting at top apex y = 0.48)
  const apexY = 0.47;
  const wheelY = 0.265;
  const wheelR = 0.195;

  [-1, 1].forEach((side) => {
    const strutCurve = new THREE.LineCurve3(
      new THREE.Vector3(side * 0.125, 0.015, -0.022),
      new THREE.Vector3(side * 0.018, apexY, -0.022)
    );
    const strut = new THREE.Mesh(new THREE.TubeGeometry(strutCurve, 4, 0.013, 8, false), mats.naturalWood);
    root.add(strut);
  });

  // Back center stability brace
  const backBraceCurve = new THREE.LineCurve3(
    new THREE.Vector3(0, 0.016, -0.095),
    new THREE.Vector3(0, apexY - 0.04, -0.022)
  );
  const backBrace = new THREE.Mesh(new THREE.TubeGeometry(backBraceCurve, 4, 0.011, 8, false), mats.naturalWood);
  root.add(backBrace);

  // Horizontal axle block & spindle
  const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.068, 14), mats.brassMetallic);
  axle.rotation.x = Math.PI / 2;
  axle.position.set(0, wheelY, 0.005);
  root.add(axle);

  // Spinning Wheel Disc + 16 Brass Edge Pins
  const wheelPivot = new THREE.Group();
  wheelPivot.position.set(0, wheelY, 0.016);
  root.add(wheelPivot);

  const wheelTex = createSpinWheelTexture();
  const faceMat = new THREE.MeshStandardMaterial({ map: wheelTex, roughness: 0.42, metalness: 0.04 });
  const discGeo = new THREE.CylinderGeometry(wheelR, wheelR, 0.018, 48);
  discGeo.rotateX(Math.PI / 2);
  // Rotate so top slice aligns cleanly
  const disc = new THREE.Mesh(discGeo, [mats.naturalWood, faceMat, mats.naturalWood]);
  wheelPivot.add(disc);

  // Turned wooden/brass front hub cap
  const hubCap = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.014, 20), mats.brassMetallic);
  hubCap.rotation.x = Math.PI / 2;
  hubCap.position.z = 0.014;
  wheelPivot.add(hubCap);

  // 16 Brass Edge Pins around outer perimeter (InstancedMesh)
  const pinCount = 16;
  const pinGeo = new THREE.CylinderGeometry(0.0028, 0.0028, 0.016, 8);
  pinGeo.rotateX(Math.PI / 2);
  const pinsInst = new THREE.InstancedMesh(pinGeo, mats.brassMetallic, pinCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < pinCount; i++) {
    const a = (i / pinCount) * Math.PI * 2;
    dummy.position.set(Math.cos(a) * (wheelR - 0.012), Math.sin(a) * (wheelR - 0.012), 0.014);
    dummy.updateMatrix();
    pinsInst.setMatrixAt(i, dummy.matrix);
  }
  pinsInst.instanceMatrix.needsUpdate = true;
  wheelPivot.add(pinsInst);

  // Top Apex Bracket + Pointer Flapper that ticks over pins
  const topCap = new THREE.Mesh(createBeveledSlabGeometry(0.068, 0.022, 0.056, 0.008, 0.002), mats.naturalWood);
  topCap.position.set(0, apexY - 0.012, -0.002);
  root.add(topCap);

  const flapperPivot = new THREE.Group();
  flapperPivot.position.set(0, apexY - 0.006, 0.024);
  const flapperShape = new THREE.Shape();
  flapperShape.moveTo(-0.012, 0);
  flapperShape.lineTo(0.012, 0);
  flapperShape.lineTo(0, -0.052);
  flapperShape.closePath();
  const flapperGeo = new THREE.ExtrudeGeometry(flapperShape, {
    depth: 0.006,
    bevelEnabled: true,
    bevelThickness: 0.0015,
    bevelSize: 0.0015,
    bevelSegments: 2
  });
  const flapperMesh = new THREE.Mesh(flapperGeo, mats.redPlastic);
  flapperMesh.position.z = -0.003;
  flapperPivot.add(flapperMesh);
  root.add(flapperPivot);

  function updateWheel(elapsed) {
    const angle = elapsed * 0.55;
    wheelPivot.rotation.z = -angle;
    // Subtle realistic tick deflection as each of the 16 brass pins passes top
    const pinPhase = ((angle * pinCount) / (Math.PI * 2)) % 1;
    flapperPivot.rotation.z = pinPhase < 0.22 ? Math.sin((pinPhase / 0.22) * Math.PI) * 0.28 : 0;
  }

  return { group: enableShadows(root), update: updateWheel };
}

function buildPassportAndStampSet(mats) {
  const g = new THREE.Group();

  const coverTex = createPassportCoverTexture();
  const coverMat = new THREE.MeshStandardMaterial({ map: coverTex, roughness: 0.52, metalness: 0.06 });

  // Stack of 6 crisp "5-STAR PASSPORT" booklets (slightly fanned organically)
  const bookW = 0.095;
  const bookH = 0.0045;
  const bookD = 0.132;
  for (let i = 0; i < 6; i++) {
    const book = new THREE.Mesh(
      new THREE.BoxGeometry(bookW, bookH, bookD),
      [
        mats.paperWhite,
        mats.cobaltBlue, // spine
        coverMat,
        mats.cobaltBlue,
        mats.paperWhite,
        mats.paperWhite
      ]
    );
    book.position.set(
      -0.06 + (i % 2 === 0 ? 0.002 : -0.002),
      bookH / 2 + i * bookH,
      0.04 + (i - 2.5) * 0.0015
    );
    book.rotation.y = 0.14 + (i - 2.5) * 0.025;
    g.add(book);
  }

  // Open Passport lying flat ready for stamping
  const openBook = new THREE.Group();
  openBook.position.set(0.055, 0.002, 0.065);
  openBook.rotation.y = -0.18;
  const leftPage = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.003, 0.125), mats.paperWhite);
  leftPage.position.set(-0.045, 0.0015, 0);
  const rightPage = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.003, 0.125), mats.paperWhite);
  rightPage.position.set(0.045, 0.0015, 0);
  // Crisp cobalt circular visa stamp imprint on right page
  const stampMark = new THREE.Mesh(
    new THREE.RingGeometry(0.012, 0.017, 18),
    new THREE.MeshStandardMaterial({ color: '#1d4ed8', roughness: 0.85, side: THREE.DoubleSide })
  );
  stampMark.rotation.x = -Math.PI / 2;
  stampMark.position.set(0.042, 0.0035, 0.012);
  openBook.add(leftPage, rightPage, stampMark);
  g.add(openBook);

  // Turned Hardwood Wooden Visa Stamp (LatheGeometry knob + wood block + red rubber die)
  const stampGroup = new THREE.Group();
  stampGroup.position.set(0.075, 0, -0.055);
  const rubberPad = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.004, 0.032), mats.redPlastic);
  rubberPad.position.y = 0.002;
  const woodBlock = new THREE.Mesh(createBeveledSlabGeometry(0.052, 0.014, 0.036, 0.004, 0.002), mats.naturalWood);
  woodBlock.position.y = 0.004;
  const knobProfile = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.008, 0),
    new THREE.Vector2(0.006, 0.018),
    new THREE.Vector2(0.014, 0.034),
    new THREE.Vector2(0.0145, 0.044),
    new THREE.Vector2(0.009, 0.052),
    new THREE.Vector2(0, 0.055)
  ];
  const knob = new THREE.Mesh(new THREE.LatheGeometry(knobProfile, 20), mats.darkWood);
  knob.position.y = 0.018;
  stampGroup.add(rubberPad, woodBlock, knob);
  g.add(stampGroup);

  // Blue Ink Pad Box (opened hinged case showing rich cobalt felt)
  const inkPadGroup = new THREE.Group();
  inkPadGroup.position.set(-0.04, 0, -0.078);
  inkPadGroup.rotation.y = 0.22;
  const inkTray = new THREE.Mesh(createBeveledSlabGeometry(0.078, 0.012, 0.054, 0.005, 0.002), mats.matteBlack);
  const inkFelt = new THREE.Mesh(
    new THREE.BoxGeometry(0.066, 0.004, 0.042),
    new THREE.MeshStandardMaterial({ color: '#1e40af', roughness: 0.92 })
  );
  inkFelt.position.y = 0.0125;
  const inkLid = new THREE.Mesh(createBeveledSlabGeometry(0.078, 0.005, 0.054, 0.005, 0.0015), mats.cobaltBlue);
  inkLid.position.set(0, 0.012, -0.027);
  inkLid.rotation.x = -2.1; // tilted open
  inkLid.translateZ(0.027);
  inkPadGroup.add(inkTray, inkFelt, inkLid);
  g.add(inkPadGroup);

  // 4 Fanned Colorful Greeting Cards on table surface
  const cardDefs = [
    { code: 'EN', text: 'Hello!', sub: 'English', c: '#1d4ed8', x: -0.145, z: -0.025, r: 0.35 },
    { code: 'JP', text: 'こんにちは', sub: 'Konnichiwa', c: '#dc2626', x: -0.135, z: 0.055, r: -0.12 },
    { code: 'FR', text: 'Bonjour!', sub: 'Français', c: '#0b2a6f', x: -0.11, z: -0.095, r: 0.52 },
    { code: 'KR', text: '안녕하세요', sub: 'Annyeong', c: '#0284c7', x: 0.015, z: -0.135, r: -0.28 }
  ];
  cardDefs.forEach((cd, idx) => {
    const tex = createGreetingCardTexture(cd.code, cd.text, cd.sub, cd.c);
    const card = new THREE.Mesh(
      new THREE.BoxGeometry(0.068, 0.002, 0.044),
      [
        mats.paperWhite,
        mats.paperWhite,
        new THREE.MeshStandardMaterial({ map: tex, roughness: 0.55 }),
        mats.paperWhite,
        mats.paperWhite,
        mats.paperWhite
      ]
    );
    card.position.set(cd.x, 0.001 + idx * 0.0005, cd.z);
    card.rotation.y = cd.r;
    g.add(card);
  });

  return enableShadows(g);
}

function buildHelloWorldEasel(mats) {
  const g = new THREE.Group();
  const boardW = 0.31;
  const boardH = 0.40;
  const tilt = 0.24; // ~14 deg lean-back

  // Bottom horizontal wooden/aluminum support rail flush at y = 0
  const frontRail = new THREE.Mesh(createBeveledSlabGeometry(boardW + 0.02, 0.012, 0.042, 0.004, 0.002), mats.cobaltBlue);
  frontRail.position.set(0, 0, 0.036);
  g.add(frontRail);

  // Angled Foamex Board with crisp Hello World × Code artwork
  const boardPivot = new THREE.Group();
  boardPivot.position.set(0, 0.01, 0.04);
  boardPivot.rotation.x = -tilt;

  const boardTex = createHelloWorldBoardTexture();
  const boardFaceMat = new THREE.MeshStandardMaterial({ map: boardTex, roughness: 0.34, metalness: 0.03 });
  const boardSlab = new THREE.Mesh(
    new THREE.BoxGeometry(boardW, boardH, 0.016),
    [
      mats.cobaltBlue,
      mats.cobaltBlue,
      mats.cobaltBlue,
      mats.cobaltBlue,
      boardFaceMat,
      mats.matteWhite
    ]
  );
  boardSlab.position.y = boardH / 2;
  boardPivot.add(boardSlab);

  // Dry-erase marker tray attached to bottom front of board
  const tray = new THREE.Mesh(new THREE.BoxGeometry(boardW - 0.03, 0.006, 0.028), mats.brushedAluminum);
  tray.position.set(0, 0.012, 0.021);
  const trayLip = new THREE.Mesh(new THREE.BoxGeometry(boardW - 0.03, 0.012, 0.004), mats.brushedAluminum);
  trayLip.position.set(0, 0.016, 0.034);
  boardPivot.add(tray, trayLip);

  // 3 Detailed Dry-Erase Markers + Felt Eraser sitting on tray
  [
    { x: -0.075, capMat: mats.cobaltAccent },
    { x: -0.005, capMat: mats.matteBlack },
    { x: 0.065, capMat: mats.redPlastic }
  ].forEach(({ x, capMat }) => {
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.0055, 0.0055, 0.052, 10), mats.matteWhite);
    barrel.rotation.z = Math.PI / 2;
    barrel.position.set(x - 0.006, 0.021, 0.021);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.0058, 0.018, 10), capMat);
    cap.rotation.z = Math.PI / 2;
    cap.position.set(x + 0.026, 0.021, 0.021);
    boardPivot.add(barrel, cap);
  });

  // Foam dry-erase block eraser
  const eraser = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.014, 0.018), mats.goldMetallic);
  eraser.position.set(0.115, 0.022, 0.021);
  boardPivot.add(eraser);

  g.add(boardPivot);

  // Rear Hinged Easel Support Leg touching table flush at y = 0
  const rearLegCurve = new THREE.LineCurve3(
    new THREE.Vector3(0, 0.30, -0.038),
    new THREE.Vector3(0, 0.006, -0.145)
  );
  const rearLeg = new THREE.Mesh(new THREE.TubeGeometry(rearLegCurve, 4, 0.008, 8, false), mats.anodizedDarkMetal);
  const rearFoot = new THREE.Mesh(createBeveledSlabGeometry(0.09, 0.008, 0.022, 0.003, 0.0015), mats.anodizedDarkMetal);
  rearFoot.position.set(0, 0, -0.145);
  g.add(rearLeg, rearFoot);

  return enableShadows(g);
}

// ============================================================================
// STATION 4 (uetX × 5SS — IoT SEEDLING DOME, 4W ROVER, SEED BASKET, TREE LEAVES)
// ============================================================================

function buildIoTSeedlingDome(mats) {
  const root = new THREE.Group();
  const baseR = 0.24;
  const baseH = 0.072;

  // Sculpted LatheGeometry dark anodized aluminum planter tray flush at y = 0
  const trayProfile = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(baseR * 0.88, 0),
    new THREE.Vector2(baseR * 0.96, 0.012),
    new THREE.Vector2(baseR, baseH - 0.008),
    new THREE.Vector2(baseR + 0.012, baseH),
    new THREE.Vector2(baseR - 0.006, baseH),
    new THREE.Vector2(baseR - 0.014, baseH - 0.014),
    new THREE.Vector2(0, baseH - 0.014)
  ];
  const trayMesh = new THREE.Mesh(new THREE.LatheGeometry(trayProfile, 36), mats.anodizedDarkMetal);
  root.add(trayMesh);

  // Brushed aluminum locking rim collar
  const aluRim = new THREE.Mesh(new THREE.TorusGeometry(baseR + 0.004, 0.006, 10, 40), mats.brushedAluminum);
  aluRim.rotation.x = Math.PI / 2;
  aluRim.position.y = baseH + 0.002;
  root.add(aluRim);

  // Subtle cyan moisture status ring on planter side
  const statusBand = new THREE.Mesh(new THREE.TorusGeometry(baseR - 0.002, 0.0022, 8, 36), mats.iceCyanGlow);
  statusBand.rotation.x = Math.PI / 2;
  statusBand.position.y = baseH * 0.48;
  root.add(statusBand);

  // Rich textured organic soil mound inside tray
  const soilTex = createSoilTexture();
  const soilMat = new THREE.MeshStandardMaterial({ map: soilTex, roughness: 0.95, metalness: 0.0 });
  const soilDisc = new THREE.Mesh(new THREE.CylinderGeometry(baseR - 0.016, baseR - 0.022, 0.022, 32), soilMat);
  soilDisc.position.y = baseH - 0.016;
  root.add(soilDisc);

  // Dense Lush Multi-Leaf Green Seedlings (InstancedMesh: 105 stems + 210 leaves = 2 draw calls!)
  const stemCount = 105;
  const stemGeo = new THREE.CylinderGeometry(0.0014, 0.0022, 0.068, 5);
  stemGeo.translate(0, 0.034, 0);
  const stemMat = new THREE.MeshStandardMaterial({ color: '#4d7c0f', roughness: 0.72 });
  const stemsInst = new THREE.InstancedMesh(stemGeo, stemMat, stemCount);

  const leafGeo = new THREE.ShapeGeometry(createLeafShape(0.026, 0.016), 5);
  leafGeo.rotateX(-Math.PI / 2 + 0.35);
  const leafMat = new THREE.MeshStandardMaterial({
    color: '#ffffff', // multiplied by per-instance green shades
    roughness: 0.55,
    side: THREE.DoubleSide
  });
  const leavesInst = new THREE.InstancedMesh(leafGeo, leafMat, stemCount * 2);

  const dummy = new THREE.Object3D();
  const leafPalette = [new THREE.Color('#22c55e'), new THREE.Color('#4ade80'), new THREE.Color('#16a34a'), new THREE.Color('#65a30d')];
  const goldenAngle = 2.3999632;

  const sproutGroup = new THREE.Group();
  sproutGroup.position.y = baseH - 0.008;

  for (let i = 0; i < stemCount; i++) {
    // Vogel sunflower spiral distribution for natural dense coverage
    const frac = (i + 0.5) / stemCount;
    const rad = Math.sqrt(frac) * (baseR - 0.042);
    const theta = i * goldenAngle;
    const sx = Math.cos(theta) * rad;
    const sz = Math.sin(theta) * rad;
    const hScale = 0.72 + ((i * 29) % 10) * 0.058 * (1 - frac * 0.35);

    dummy.position.set(sx, 0, sz);
    dummy.rotation.set(
      (((i * 17) % 11) - 5) * 0.045,
      theta,
      (((i * 23) % 11) - 5) * 0.045
    );
    dummy.scale.set(1, hScale, 1);
    dummy.updateMatrix();
    stemsInst.setMatrixAt(i, dummy.matrix);

    const tipY = 0.068 * hScale;
    const col = leafPalette[i % leafPalette.length];
    for (let side = 0; side < 2; side++) {
      const idx = i * 2 + side;
      dummy.position.set(sx, tipY, sz);
      dummy.rotation.set(0.18, theta + side * Math.PI + (side ? 0.25 : -0.25), 0);
      const lScale = 0.8 + ((i * 13 + side * 7) % 7) * 0.08;
      dummy.scale.setScalar(lScale);
      dummy.updateMatrix();
      leavesInst.setMatrixAt(idx, dummy.matrix);
      leavesInst.setColorAt(idx, col);
    }
  }
  stemsInst.instanceMatrix.needsUpdate = true;
  leavesInst.instanceMatrix.needsUpdate = true;
  if (leavesInst.instanceColor) leavesInst.instanceColor.needsUpdate = true;
  sproutGroup.add(stemsInst, leavesInst);
  root.add(sproutGroup);

  // Curved Mini Acrylic Mist Tube + Brass Nozzle arching inside dome
  const mistCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-baseR + 0.032, baseH - 0.01, -0.02),
    new THREE.Vector3(-baseR + 0.048, baseH + 0.12, -0.02),
    new THREE.Vector3(-0.08, baseH + 0.175, -0.01),
    new THREE.Vector3(0.0, baseH + 0.185, 0.0)
  ]);
  const mistTube = new THREE.Mesh(
    new THREE.TubeGeometry(mistCurve, 24, 0.0042, 8, false),
    mats.acrylicCardHolder
  );
  mistTube.userData.noCastShadow = true;
  const mistNozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.008, 0.012, 12), mats.brassMetallic);
  mistNozzle.position.set(0, baseH + 0.182, 0);
  root.add(mistTube, mistNozzle);

  // Crystal-Clear Acrylic Hemisphere Incubator Dome (MeshPhysicalMaterial)
  const domeMat = new THREE.MeshPhysicalMaterial({
    color: '#f4fbff',
    roughness: 0.05,
    metalness: 0.0,
    transmission: 0.86,
    ior: 1.49,
    thickness: 0.016,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04
  });
  const glassDome = new THREE.Mesh(
    new THREE.SphereGeometry(baseR - 0.004, 36, 20, 0, Math.PI * 2, 0, Math.PI / 2),
    domeMat
  );
  glassDome.position.y = baseH + 0.002;
  glassDome.userData.noCastShadow = true;
  root.add(glassDome);

  // Top aluminum air-vent cap on dome apex
  const ventCap = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 0.012, 20), mats.brushedAluminum);
  ventCap.position.y = baseH + baseR - 0.002;
  root.add(ventCap);

  // External Angled PCB OLED Display Module reading "24.5°C | 78% RH" sitting flush in front!
  const oledGroup = new THREE.Group();
  oledGroup.position.set(0.02, 0, baseR + 0.072);
  const oledStand = new THREE.Mesh(createBeveledSlabGeometry(0.138, 0.009, 0.048, 0.005, 0.002), mats.anodizedDarkMetal);
  oledGroup.add(oledStand);

  const oledBoard = new THREE.Group();
  oledBoard.position.set(0, 0.009, 0.004);
  oledBoard.rotation.x = -0.63; // Tilted ~36° upward for crisp readability in Station 4 close-up

  const pcbFrame = new THREE.Mesh(new THREE.BoxGeometry(0.144, 0.078, 0.006), mats.pcbGreen);
  pcbFrame.position.y = 0.039;
  const oledTex = createOledDisplayTexture();
  const oledScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.130, 0.066),
    new THREE.MeshStandardMaterial({
      map: oledTex,
      emissive: '#ffffff',
      emissiveMap: oledTex,
      emissiveIntensity: 1.25,
      roughness: 0.12
    })
  );
  oledScreen.position.set(0, 0.039, 0.0038);
  oledBoard.add(pcbFrame, oledScreen);
  oledGroup.add(oledBoard);
  root.add(oledGroup);

  // Thin sensor jumper wires connecting OLED module back into dome planter
  [
    { dx: -0.024, mat: mats.redPlastic },
    { dx: 0.0, mat: mats.iceCyan },
    { dx: 0.024, mat: mats.matteBlack }
  ].forEach(({ dx, mat }) => {
    const wCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.02 + dx, 0.016, baseR + 0.052),
      new THREE.Vector3(0.02 + dx * 1.1, 0.008, baseR + 0.025),
      new THREE.Vector3(0.02 + dx * 0.8, 0.024, baseR - 0.005)
    ]);
    const wMesh = new THREE.Mesh(new THREE.TubeGeometry(wCurve, 12, 0.0018, 6, false), mat);
    root.add(wMesh);
  });

  function updateDome(elapsed) {
    // Gentle micro-pulse on IoT moisture ring
    statusBand.material.emissiveIntensity = 1.15 + Math.sin(elapsed * 2.2) * 0.35;
  }

  return { group: enableShadows(root), update: updateDome };
}

function buildEducationalRover(mats) {
  const g = new THREE.Group();
  const wheelR = 0.036;
  const wheelW = 0.026;

  // 4 Treaded Rubber Tires + Bright Yellow 5-Spoke Rims flush at y = 0
  const tireGeo = new THREE.CylinderGeometry(wheelR, wheelR, wheelW, 22);
  tireGeo.rotateZ(Math.PI / 2);
  const hubGeo = new THREE.CylinderGeometry(wheelR * 0.66, wheelR * 0.66, wheelW + 0.002, 16);
  hubGeo.rotateZ(Math.PI / 2);
  const treadGeo = new THREE.BoxGeometry(wheelW + 0.001, 0.004, 0.005);

  const wheelPositions = [
    [-0.088, 0.068],
    [0.088, 0.068],
    [-0.088, -0.068],
    [0.088, -0.068]
  ];
  wheelPositions.forEach(([wx, wz]) => {
    const wGroup = new THREE.Group();
    wGroup.position.set(wx, wheelR, wz);
    wGroup.add(new THREE.Mesh(tireGeo, mats.rubberTire));
    wGroup.add(new THREE.Mesh(hubGeo, mats.yellowHub));
    // Sculpted tire tread lugs
    for (let t = 0; t < 12; t++) {
      const a = (t / 12) * Math.PI * 2;
      const lug = new THREE.Mesh(treadGeo, mats.rubberTire);
      lug.position.set(0, Math.sin(a) * wheelR, Math.cos(a) * wheelR);
      lug.rotation.x = -a;
      wGroup.add(lug);
    }
    // Yellow TT gear motor housing inboard of wheel
    const ttMotor = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.022, 0.044), mats.yellowHub);
    ttMotor.position.set(-Math.sign(wx) * 0.032, 0.0, 0);
    wGroup.add(ttMotor);
    g.add(wGroup);
  });

  // Dual-Deck Layered Acrylic + Cobalt Chassis
  const lowerDeck = new THREE.Mesh(createBeveledSlabGeometry(0.142, 0.005, 0.215, 0.016, 0.0015), mats.anodizedDarkMetal);
  lowerDeck.position.y = 0.046;
  const upperDeck = new THREE.Mesh(createBeveledSlabGeometry(0.136, 0.005, 0.195, 0.016, 0.0015), mats.acrylicCardHolder);
  upperDeck.position.y = 0.086;
  upperDeck.userData.noCastShadow = true;
  g.add(lowerDeck, upperDeck);

  // 6 Brass hex standoffs connecting decks
  [
    [-0.056, -0.075],
    [0.056, -0.075],
    [-0.056, 0.0],
    [0.056, 0.0],
    [-0.056, 0.075],
    [0.056, 0.075]
  ].forEach(([sx, sz]) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.0032, 0.0032, 0.038, 6), mats.brassMetallic);
    post.position.set(sx, 0.068, sz);
    g.add(post);
  });

  // Top Deck Electronics: Blue Arduino/ESP32 PCB + Red L298N Driver + Battery Holder
  const mcuBoard = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.006, 0.082), mats.pcbBlue);
  mcuBoard.position.set(-0.018, 0.094, 0.02);
  const driverBoard = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.006, 0.044), mats.redPlastic);
  driverBoard.position.set(0.032, 0.094, -0.042);
  const heatsink = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.022, 0.024), mats.anodizedDarkMetal);
  heatsink.position.set(0.036, 0.106, -0.042);
  const batteryPack = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.02, 0.072), mats.matteBlack);
  batteryPack.position.set(-0.025, 0.064, -0.035);
  g.add(mcuBoard, driverBoard, heatsink, batteryPack);

  // Front HC-SR04 Ultrasonic Sensor Eyes on vertical cobalt bracket
  const sensorGroup = new THREE.Group();
  sensorGroup.position.set(0, 0.108, 0.096);
  const sensorPcb = new THREE.Mesh(new THREE.BoxGeometry(0.054, 0.024, 0.005), mats.pcbBlue);
  sensorGroup.add(sensorPcb);
  [-0.014, 0.014].forEach((ex) => {
    const eyeCan = new THREE.Mesh(new THREE.CylinderGeometry(0.0095, 0.0095, 0.014, 16), mats.brushedAluminum);
    eyeCan.rotation.x = Math.PI / 2;
    eyeCan.position.set(ex, 0, 0.008);
    const eyeMesh = new THREE.Mesh(new THREE.CircleGeometry(0.0078, 14), mats.anodizedDarkMetal);
    eyeMesh.position.set(ex, 0, 0.0155);
    sensorGroup.add(eyeCan, eyeMesh);
  });
  g.add(sensorGroup);

  // Colorful Arched Jumper Wire Loops (classic educational robotics detail!)
  const jumperDefs = [
    { p0: [-0.03, 0.097, 0.04], mid: [-0.01, 0.155, 0.01], p1: [0.02, 0.097, -0.03], color: '#ef4444' },
    { p0: [-0.01, 0.097, 0.05], mid: [0.02, 0.148, 0.03], p1: [0.03, 0.097, -0.02], color: '#facc15' },
    { p0: [-0.035, 0.097, 0.01], mid: [-0.045, 0.142, 0.05], p1: [-0.01, 0.108, 0.09], color: '#38bdf8' },
    { p0: [0.005, 0.097, 0.02], mid: [0.035, 0.138, 0.06], p1: [0.012, 0.108, 0.09], color: '#22c55e' },
    { p0: [-0.02, 0.097, -0.01], mid: [0.01, 0.144, -0.045], p1: [0.04, 0.097, -0.055], color: '#f97316' }
  ];
  jumperDefs.forEach((jd) => {
    const wireMat = new THREE.MeshStandardMaterial({ color: jd.color, roughness: 0.45 });
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(...jd.p0),
      new THREE.Vector3(...jd.mid),
      new THREE.Vector3(...jd.p1)
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.0018, 6, false), wireMat));
  });

  return enableShadows(g);
}

function buildSeedPacketBasket(mats) {
  const g = new THREE.Group();
  const basketTex = createWovenBasketTexture();
  const basketMat = new THREE.MeshStandardMaterial({ map: basketTex, roughness: 0.86, metalness: 0.02 });

  const w = 0.22;
  const h = 0.088;
  const d = 0.165;
  const t = 0.012;

  // Woven bottom + 4 walls flush at y = 0
  const floor = new THREE.Mesh(new THREE.BoxGeometry(w, t, d), basketMat);
  floor.position.y = t / 2;
  g.add(floor);

  const wallFront = new THREE.Mesh(new THREE.BoxGeometry(w, h, t), basketMat);
  wallFront.position.set(0, h / 2, d / 2 - t / 2);
  const wallBack = wallFront.clone();
  wallBack.position.z = -d / 2 + t / 2;
  const wallLeft = new THREE.Mesh(new THREE.BoxGeometry(t, h, d - t * 2), basketMat);
  wallLeft.position.set(-w / 2 + t / 2, h / 2, 0);
  const wallRight = wallLeft.clone();
  wallRight.position.x = w / 2 - t / 2;
  g.add(wallFront, wallBack, wallLeft, wallRight);

  // Braided top rim lip
  const rimPts = [
    new THREE.Vector3(-w / 2 + 0.006, h, -d / 2 + 0.006),
    new THREE.Vector3(w / 2 - 0.006, h, -d / 2 + 0.006),
    new THREE.Vector3(w / 2 - 0.006, h, d / 2 - 0.006),
    new THREE.Vector3(-w / 2 + 0.006, h, d / 2 - 0.006),
    new THREE.Vector3(-w / 2 + 0.006, h, -d / 2 + 0.006)
  ];
  const rimCurve = new THREE.CatmullRomCurve3(rimPts, false, 'catmullrom', 0.12);
  const rimTube = new THREE.Mesh(new THREE.TubeGeometry(rimCurve, 32, 0.0085, 8, false), mats.naturalWood);
  g.add(rimTube);

  // Stacked Kraft Seed Packets standing inside basket
  const seedTex = createSeedPacketTexture();
  const seedFrontMat = new THREE.MeshStandardMaterial({ map: seedTex, roughness: 0.78 });
  const pktMats = [mats.kraftPaper, mats.kraftPaper, mats.kraftPaper, mats.kraftPaper, seedFrontMat, mats.kraftPaper];

  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 3; col++) {
      const pkt = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.095, 0.006), pktMats);
      pkt.position.set(
        (col - 1) * 0.062 + (row === 1 ? 0.006 : -0.004),
        t + 0.048,
        (row === 0 ? 0.025 : -0.028)
      );
      pkt.rotation.x = -0.22 - row * 0.06;
      pkt.rotation.y = (col - 1) * 0.08;
      g.add(pkt);
    }
  }

  return enableShadows(g);
}

function buildCircuitTreeStickyNotes(zone, mats) {
  const g = new THREE.Group();
  // Positioned at zone center (z = -1.405, 15mm proud of backdrop -1.420)
  g.position.set(zone.x, zone.y, zone.z);

  const leafGeo = new THREE.ExtrudeGeometry(createLeafShape(0.115, 0.068), {
    depth: 0.004,
    bevelEnabled: true,
    bevelThickness: 0.0012,
    bevelSize: 0.0012,
    bevelSegments: 1
  });
  const starGeo = new THREE.ExtrudeGeometry(createStarShape(0.052, 0.023, 5), {
    depth: 0.006,
    bevelEnabled: true,
    bevelThickness: 0.0015,
    bevelSize: 0.0015,
    bevelSegments: 2
  });

  const leafMats = [
    new THREE.MeshStandardMaterial({ color: '#4ade80', roughness: 0.65 }),
    new THREE.MeshStandardMaterial({ color: '#22c55e', roughness: 0.65 }),
    new THREE.MeshStandardMaterial({ color: '#38bdf8', roughness: 0.52 }),
    new THREE.MeshStandardMaterial({ color: '#fde047', roughness: 0.58 })
  ];

  // Organic canopy arrangement of 34 layered 3D leaf sticky notes across the Circuit Tree branches
  const leafCoords = [
    // Upper crown
    [-0.22, 0.44, -0.35], [0.0, 0.50, 0.05], [0.22, 0.44, 0.35],
    [-0.42, 0.34, -0.62], [-0.14, 0.36, -0.22], [0.14, 0.36, 0.22], [0.42, 0.34, 0.62],
    // Mid-upper branches
    [-0.64, 0.22, -0.88], [-0.48, 0.20, -0.55], [-0.30, 0.24, -0.32],
    [0.30, 0.24, 0.32], [0.48, 0.20, 0.55], [0.64, 0.22, 0.88],
    // Center foliage
    [-0.58, 0.04, -0.95], [-0.36, 0.08, -0.48], [-0.18, 0.14, -0.25],
    [0.0, 0.18, 0.08], [0.18, 0.14, 0.25], [0.36, 0.08, 0.48], [0.58, 0.04, 0.95],
    // Lower canopy wings
    [-0.70, -0.10, -1.05], [-0.46, -0.12, -0.68], [-0.26, -0.06, -0.40],
    [0.26, -0.06, 0.40], [0.46, -0.12, 0.68], [0.70, -0.10, 1.05],
    // Inner warm accents
    [-0.54, -0.26, -0.78], [-0.32, -0.24, -0.45], [0.32, -0.24, 0.45], [0.54, -0.26, 0.78],
    [-0.12, -0.02, -0.18], [0.12, -0.02, 0.18], [-0.24, 0.30, -0.42], [0.24, 0.30, 0.42]
  ];

  leafCoords.forEach(([lx, ly, rotZ], idx) => {
    const leaf = new THREE.Mesh(leafGeo, leafMats[idx % leafMats.length]);
    leaf.position.set(lx, ly, 0.004 + (idx % 3) * 0.003);
    leaf.rotation.z = rotZ;
    // Slight paper curl outward away from wall (+Z) for real depth & shadows
    leaf.rotation.x = 0.08 + (idx % 4) * 0.035;
    leaf.rotation.y = ((idx % 5) - 2) * 0.05;
    g.add(leaf);
  });

  // 7 Beveled Gold 5-Point Star Commitment Badges nestled in the Circuit Tree
  const starCoords = [
    [-0.36, 0.26],
    [0.0, 0.35],
    [0.36, 0.26],
    [-0.48, -0.02],
    [0.48, -0.02],
    [-0.22, -0.16],
    [0.22, -0.16]
  ];
  starCoords.forEach(([sx, sy], idx) => {
    const star = new THREE.Mesh(starGeo, mats.goldMetallic);
    star.position.set(sx, sy, 0.012);
    star.rotation.z = ((idx % 3) - 1) * 0.12;
    g.add(star);
  });

  return enableShadows(g);
}

// ============================================================================
// STATION 5 & FRONT MAGNET (SPIDER ROBOT, ASTRONAUT STANDEE, QR A-FRAME, PRIZE BOX)
// ============================================================================

function buildQuadrupedSpiderRobot(mats) {
  const root = new THREE.Group();

  // Body elevation so all 4 rubber foot tips touch local y = 0.000 cleanly!
  const bodyBaseY = 0.118;
  const torso = new THREE.Group();
  torso.position.y = bodyBaseY;
  root.add(torso);

  // Layered beveled octagonal carbon + matte-white spider chassis
  const lowerPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.112, 0.118, 0.012, 8), mats.carbonFiber);
  lowerPlate.position.y = -0.016;
  lowerPlate.rotation.y = Math.PI / 8;
  const midCore = new THREE.Mesh(new THREE.CylinderGeometry(0.096, 0.102, 0.026, 8), mats.cobaltBlue);
  midCore.position.y = 0.002;
  midCore.rotation.y = Math.PI / 8;
  const topShell = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.108, 0.014, 8), mats.matteWhite);
  topShell.position.y = 0.022;
  topShell.rotation.y = Math.PI / 8;
  torso.add(lowerPlate, midCore, topShell);

  // Top cobalt LiPo pack + anodized aluminum handle rail + telemetry antenna
  const topPack = new THREE.Mesh(createBeveledSlabGeometry(0.072, 0.018, 0.092, 0.01, 0.002), mats.anodizedDarkMetal);
  topPack.position.set(0, 0.029, -0.006);
  const goldAccent = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.004, 0.068), mats.goldMetallic);
  goldAccent.position.set(0, 0.048, -0.006);
  const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.002, 0.003, 0.088, 8), mats.matteBlack);
  antenna.position.set(-0.042, 0.072, -0.048);
  antenna.rotation.x = -0.18;
  torso.add(topPack, goldAccent, antenna);

  // Sculpted Front Optical Sensor Head Visor (+Z front) with Glowing Ice-Cyan Eyes
  const visorHousing = new THREE.Mesh(createBeveledSlabGeometry(0.102, 0.032, 0.034, 0.008, 0.003), mats.anodizedDarkMetal);
  visorHousing.position.set(0, -0.008, 0.102);
  torso.add(visorHousing);

  [-0.025, 0.025].forEach((ex) => {
    const eyeRing = new THREE.Mesh(new THREE.TorusGeometry(0.0105, 0.0022, 8, 18), mats.brushedAluminum);
    eyeRing.position.set(ex, 0.008, 0.119);
    const eyeGlow = new THREE.Mesh(new THREE.CircleGeometry(0.0088, 16), mats.iceCyanGlow);
    eyeGlow.position.set(ex, 0.008, 0.1202);
    torso.add(eyeRing, eyeGlow);
  });

  // 4 Articulated Dual-Segment Legs (Coxa Servo -> Femur -> Knee Servo -> Tibia -> Rubber Foot Pad)
  // Kinematics calibrated so foot bottom rests at y = 0.000 when bodyBaseY = 0.118!
  const legConfigs = [
    { ang: Math.PI * 0.25, diag: 0 }, // Front-Right
    { ang: Math.PI * 0.75, diag: 1 }, // Back-Right
    { ang: -Math.PI * 0.75, diag: 0 }, // Back-Left
    { ang: -Math.PI * 0.25, diag: 1 } // Front-Left
  ];

  const legs = [];
  legConfigs.forEach(({ ang, diag }) => {
    // Hip yaw pivot mounted on octagon corner
    const hipYaw = new THREE.Group();
    const mountR = 0.098;
    hipYaw.position.set(Math.sin(ang) * mountR, 0.0, Math.cos(ang) * mountR);
    hipYaw.rotation.y = ang; // local +Z points radially outward from torso!
    torso.add(hipYaw);

    // Coxa servo housing
    const coxaServo = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.032, 0.034), mats.matteBlack);
    coxaServo.position.set(0, 0, 0.012);
    const coxaBracket = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.038, 12), mats.goldMetallic);
    coxaBracket.position.set(0, 0, 0.026);
    hipYaw.add(coxaServo, coxaBracket);

    // Femur pitch pivot
    const femurPivot = new THREE.Group();
    femurPivot.position.set(0, 0, 0.032);
    hipYaw.add(femurPivot);

    // Sculpted upper leg (femur) angling slightly upward-outward
    const femurLen = 0.088;
    const femurMesh = new THREE.Mesh(createBeveledSlabGeometry(0.022, 0.018, femurLen, 0.006, 0.002), mats.matteWhite);
    femurMesh.position.set(0, -0.009, femurLen / 2);
    const femurStripe = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.006, femurLen * 0.65), mats.cobaltAccent);
    femurStripe.position.set(0, 0, femurLen / 2);
    femurPivot.add(femurMesh, femurStripe);

    // Knee servo cylinder at tip of femur
    const kneeServo = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.03, 14), mats.anodizedDarkMetal);
    kneeServo.rotation.z = Math.PI / 2;
    kneeServo.position.set(0, 0, femurLen);
    const kneeCap = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.034, 12), mats.iceCyan);
    kneeCap.rotation.z = Math.PI / 2;
    kneeCap.position.set(0, 0, femurLen);
    femurPivot.add(kneeServo, kneeCap);

    // Tibia lower segment extending downward to touch y = 0.000
    const tibiaPivot = new THREE.Group();
    tibiaPivot.position.set(0, 0, femurLen);
    femurPivot.add(tibiaPivot);

    // With femurPitch = -0.22 rad (angled slightly up: dy = +sin(0.22)*0.088 = +0.0192),
    // knee height above ground is 0.118 + 0.0192 = 0.1372m.
    // Tibia angled slightly outward (0.14 rad from vertical): length = 0.1372 / cos(0.14) - footR(0.010) = 0.1285m!
    const tibiaLen = 0.1285;
    const tibiaMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0105, 0.006, tibiaLen, 10),
      mats.carbonFiber
    );
    tibiaMesh.position.set(0, -tibiaLen / 2, 0);
    const tibiaAccent = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0092, 0.0082, 0.024, 10),
      mats.goldMetallic
    );
    tibiaAccent.position.set(0, -tibiaLen * 0.35, 0);
    const footPad = new THREE.Mesh(new THREE.SphereGeometry(0.0105, 12, 10), mats.rubberTire);
    footPad.position.set(0, -tibiaLen, 0);
    tibiaPivot.add(tibiaMesh, tibiaAccent, footPad);

    femurPivot.rotation.x = -0.22;
    tibiaPivot.rotation.x = 0.22 + 0.14; // tilts slightly outward from vertical

    legs.push({ hipYaw, femurPivot, tibiaPivot, baseAng: ang, diag });
  });

  function updateSpider(elapsed) {
    // Gentle patrol across demo mat without ever floating or clipping below y = 0
    const patrolPhase = elapsed * 0.55;
    const px = Math.sin(patrolPhase) * 0.24;
    const vx = Math.cos(patrolPhase);
    root.position.x = px;
    root.rotation.y = Math.sin(patrolPhase * 0.5) * 0.16;

    // Lifelike breathing & micro gait bob (always >= 0 so feet never sink!)
    const stepFreq = 3.6;
    const breath = (Math.sin(elapsed * 2.4) * 0.5 + 0.5) * 0.005;
    torso.position.y = bodyBaseY + breath;

    legs.forEach((leg) => {
      const phase = elapsed * stepFreq + leg.diag * Math.PI;
      const swing = Math.sin(phase);
      const lift = Math.max(0, Math.cos(phase)); // 0 when planted on mat, >0 only during swing lift!
      const strideAmp = 0.14 * (0.45 + 0.55 * Math.abs(vx));

      leg.hipYaw.rotation.y = leg.baseAng + swing * strideAmp;
      leg.femurPivot.rotation.x = -0.22 - lift * 0.18;
      leg.tibiaPivot.rotation.x = 0.36 + lift * 0.12;
    });
  }

  updateSpider(0);
  return { group: enableShadows(root), update: updateSpider };
}

function buildAstronautStandee(mats) {
  const g = new THREE.Group();
  const standeeW = 0.96;
  const standeeH = 1.66;
  const leanBack = 0.09; // Realistic ~5 deg backward stability lean

  const tex = createAstronautStandeeTexture();
  const backTex = createAstronautBackTexture();
  const frontMat = new THREE.MeshStandardMaterial({
    map: tex,
    alphaTest: 0.45,
    roughness: 0.42,
    metalness: 0.04,
    side: THREE.FrontSide
  });
  const backFoamexMat = new THREE.MeshStandardMaterial({
    map: backTex,
    alphaTest: 0.45,
    roughness: 0.72,
    metalness: 0.02,
    side: THREE.BackSide
  });
  const panelPivot = new THREE.Group();
  panelPivot.rotation.x = -leanBack;

  const frontPlane = new THREE.Mesh(new THREE.PlaneGeometry(standeeW, standeeH), frontMat);
  frontPlane.position.set(0, standeeH / 2, 0.005);
  panelPivot.add(frontPlane);

  const rearPlane = new THREE.Mesh(new THREE.PlaneGeometry(standeeW, standeeH), backFoamexMat);
  rearPlane.position.set(0, standeeH / 2, -0.004);
  panelPivot.add(rearPlane);

  // Subtle solid plinth reinforcement bar along bottom edge (sits flush on floor y = 0)
  const baseBar = new THREE.Mesh(createBeveledSlabGeometry(0.74, 0.018, 0.026, 0.004, 0.002), mats.cobaltBlue);
  baseBar.position.set(0, 0.0, 0.0);
  g.add(baseBar);
  g.add(panelPivot);

  // Realistic Rear Cardboard/Steel Folding Easel Support Leg (attached to back of standee -> floor y=0!)
  const easelGroup = new THREE.Group();
  // Vertical spine glued to back of foamex panel
  const spine = new THREE.Mesh(new THREE.BoxGeometry(0.075, 1.18, 0.014), mats.anodizedDarkMetal);
  spine.position.set(0, 0.62, -0.068);
  spine.rotation.x = -leanBack;
  easelGroup.add(spine);

  // Diagonal triangular easel strut angling rearward to floor at z = -0.44
  const strutCurve = new THREE.LineCurve3(
    new THREE.Vector3(0, 1.14, -0.115),
    new THREE.Vector3(0, 0.012, -0.44)
  );
  const strut = new THREE.Mesh(new THREE.TubeGeometry(strutCurve, 4, 0.014, 8, false), mats.anodizedDarkMetal);
  easelGroup.add(strut);

  // Horizontal spreader brace linking spine & diagonal leg
  const braceCurve = new THREE.LineCurve3(
    new THREE.Vector3(0, 0.42, -0.052),
    new THREE.Vector3(0, 0.34, -0.325)
  );
  const brace = new THREE.Mesh(new THREE.TubeGeometry(braceCurve, 4, 0.008, 6, false), mats.brushedAluminum);
  easelGroup.add(brace);

  // Wide rear weighted steel T-footplate + outdoor wind ballast sandbag flush at y = 0!
  const rearFoot = new THREE.Mesh(createBeveledSlabGeometry(0.46, 0.014, 0.14, 0.01, 0.002), mats.anodizedDarkMetal);
  rearFoot.position.set(0, 0, -0.44);
  easelGroup.add(rearFoot);

  const ballastBag = new THREE.Mesh(createBeveledSlabGeometry(0.24, 0.055, 0.12, 0.025, 0.016), mats.cobaltBlue);
  ballastBag.position.set(0, 0.012, -0.44);
  easelGroup.add(ballastBag);

  g.add(easelGroup);
  return enableShadows(g);
}

function buildAluminumAFrameQRStandee(mats) {
  const g = new THREE.Group();
  const frameW = 0.68;
  const frameH = 1.16;
  const splay = 0.19; // ~11 deg A-frame leg angle
  const legSpreadZ = Math.sin(splay) * frameH; // ~0.22m from center
  const topY = Math.cos(splay) * frameH; // ~1.138m
  const railW = 0.032;
  const railD = 0.022;

  const qrTex = createQRVoteStandeeTexture();
  const posterMat = new THREE.MeshPhysicalMaterial({
    map: qrTex,
    roughness: 0.22,
    metalness: 0.02,
    clearcoat: 0.55,
    clearcoatRoughness: 0.14
  });

  function buildLeaf(signZ) {
    const leaf = new THREE.Group();
    // Pivot at top apex so feet rest exactly at y = 0.000!
    leaf.position.set(0, topY, 0);
    leaf.rotation.x = -signZ * splay;

    // 2 vertical brushed-aluminum side rails
    [-frameW / 2 + railW / 2, frameW / 2 - railW / 2].forEach((rx) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(railW, frameH, railD), mats.brushedAluminum);
      rail.position.set(rx, -frameH / 2, 0);
      leaf.add(rail);

      // Black non-slip rubber foot cap at bottom of each leg
      const cap = new THREE.Mesh(new THREE.BoxGeometry(railW + 0.006, 0.028, railD + 0.008), mats.rubberTire);
      cap.position.set(rx, -frameH + 0.014, 0);
      leaf.add(cap);
    });

    // Top & bottom horizontal snap-frame rails (leaving 16cm open leg clearance at bottom like real A-boards!)
    const posterTopY = -0.02;
    const posterH = 0.94;
    const posterMidY = posterTopY - posterH / 2;

    const topRail = new THREE.Mesh(new THREE.BoxGeometry(frameW, railW, railD), mats.brushedAluminum);
    topRail.position.set(0, posterTopY - railW / 2, 0);
    const botRail = new THREE.Mesh(new THREE.BoxGeometry(frameW, railW, railD), mats.brushedAluminum);
    botRail.position.set(0, posterTopY - posterH + railW / 2, 0);
    leaf.add(topRail, botRail);

    // Backing galvanized steel sheet
    const backing = new THREE.Mesh(
      new THREE.BoxGeometry(frameW - railW * 1.6, posterH - railW * 1.6, 0.006),
      mats.anodizedDarkMetal
    );
    backing.position.set(0, posterMidY, 0);
    leaf.add(backing);

    // Crisp QR Poster face on outer side
    const poster = new THREE.Mesh(
      new THREE.PlaneGeometry(frameW - railW * 1.8, posterH - railW * 1.8),
      posterMat
    );
    poster.position.set(0, posterMidY, signZ * 0.0065);
    if (signZ < 0) poster.rotation.y = Math.PI;
    leaf.add(poster);

    return leaf;
  }

  g.add(buildLeaf(1), buildLeaf(-1));

  // Top stainless steel hinge knuckles
  [-0.24, 0.24].forEach((hx) => {
    const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.045, 12), mats.anodizedDarkMetal);
    hinge.rotation.z = Math.PI / 2;
    hinge.position.set(hx, topY + 0.004, 0);
    g.add(hinge);
  });

  // Side folding locking stays (horizontal hinged metal struts linking front & rear legs)
  const stayY = 0.42;
  const halfSpan = ((topY - stayY) / topY) * legSpreadZ;
  [-frameW / 2 + 0.008, frameW / 2 - 0.008].forEach((sx) => {
    const stay = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.016, halfSpan * 2), mats.brushedAluminum);
    stay.position.set(sx, stayY, 0);
    const rivet = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.01, 10), mats.anodizedDarkMetal);
    rivet.rotation.z = Math.PI / 2;
    rivet.position.set(sx, stayY, 0);
    g.add(stay, rivet);
  });

  return enableShadows(g);
}

function buildMysteryPrizeBoxAndGifts(mats) {
  const g = new THREE.Group();
  const boxW = 0.25;
  const boxH = 0.23;
  const boxD = 0.25;

  // Solid cobalt base plinth flush at y = 0
  const plinth = new THREE.Mesh(createBeveledSlabGeometry(boxW + 0.012, 0.014, boxD + 0.012, 0.008, 0.002), mats.cobaltBlue);
  g.add(plinth);

  // Inner Mystery Gift Capsules & Wrapped Mini Cubes visible through acrylic!
  const giftColors = [mats.goldMetallic, mats.iceCyan, mats.cobaltAccent, mats.matteWhite, mats.redPlastic];
  for (let i = 0; i < 14; i++) {
    const gx = (((i * 47) % 10) / 10 - 0.5) * 0.16;
    const gz = (((i * 73) % 10) / 10 - 0.5) * 0.16;
    const gy = 0.028 + Math.floor(i / 5) * 0.036;
    const isCapsule = i % 2 === 0;
    const item = new THREE.Mesh(
      isCapsule ? new THREE.SphereGeometry(0.022, 12, 10) : new THREE.BoxGeometry(0.042, 0.034, 0.042),
      giftColors[i % giftColors.length]
    );
    item.position.set(gx, gy, gz);
    item.rotation.set(i * 0.4, i * 0.9, i * 0.3);
    g.add(item);
  }

  // Transparent Acrylic Walls (MeshPhysicalMaterial)
  const acrylicMat = new THREE.MeshPhysicalMaterial({
    color: '#f8fcff',
    roughness: 0.05,
    metalness: 0.0,
    transmission: 0.86,
    ior: 1.49,
    thickness: 0.012,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05
  });
  const shell = new THREE.Mesh(new THREE.BoxGeometry(boxW, boxH, boxD), acrylicMat);
  shell.position.y = 0.014 + boxH / 2;
  shell.userData.noCastShadow = true;
  g.add(shell);

  // Gold-metallic corner edge trim posts + top collar frame
  const postGeo = new THREE.BoxGeometry(0.008, boxH, 0.008);
  [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1]
  ].forEach(([sx, sz]) => {
    const post = new THREE.Mesh(postGeo, mats.goldMetallic);
    post.position.set(sx * (boxW / 2), 0.014 + boxH / 2, sz * (boxD / 2));
    g.add(post);
  });

  // Top circular hand-reach gold rim ring
  const reachRing = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.0055, 10, 28), mats.goldMetallic);
  reachRing.rotation.x = Math.PI / 2;
  reachRing.position.y = 0.014 + boxH + 0.003;
  g.add(reachRing);

  // Sculpted Gold Satin Ribbon Bands + Multi-Loop Bow on Front-Top Corner
  const ribbonX = new THREE.Mesh(new THREE.BoxGeometry(boxW + 0.006, 0.022, 0.004), mats.goldMetallic);
  ribbonX.position.set(0, 0.014 + boxH * 0.72, boxD / 2 + 0.002);
  const ribbonZ = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.022, boxD + 0.006), mats.goldMetallic);
  ribbonZ.position.set(boxW / 2 + 0.002, 0.014 + boxH * 0.72, 0);
  g.add(ribbonX, ribbonZ);

  const bowGroup = new THREE.Group();
  bowGroup.position.set(0, 0.014 + boxH * 0.72, boxD / 2 + 0.012);
  [-1, 1].forEach((dir) => {
    const loop = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.007, 8, 18), mats.goldMetallic);
    loop.scale.set(1.25, 0.75, 0.55);
    loop.position.set(dir * 0.026, 0.006, 0);
    loop.rotation.z = dir * 0.35;
    bowGroup.add(loop);

    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.048, 0.004), mats.goldMetallic);
    tail.position.set(dir * 0.016, -0.026, -0.002);
    tail.rotation.z = -dir * 0.28;
    bowGroup.add(tail);
  });
  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.011, 12, 10), mats.goldMetallic);
  bowGroup.add(knot);
  g.add(bowGroup);

  // Neat Stack of Wrapped Mini Gift Packs beside prize box
  const gifts = [
    { x: 0.22, y: 0, z: 0.03, w: 0.11, h: 0.055, d: 0.09, mat: mats.cobaltBlue, rib: mats.goldMetallic, r: 0.12 },
    { x: 0.22, y: 0.055, z: 0.025, w: 0.088, h: 0.044, d: 0.078, mat: mats.matteWhite, rib: mats.iceCyan, r: -0.18 },
    { x: 0.21, y: 0, z: -0.08, w: 0.092, h: 0.042, d: 0.082, mat: mats.iceCyan, rib: mats.cobaltBlue, r: 0.25 }
  ];
  gifts.forEach((gf) => {
    const p = new THREE.Group();
    p.position.set(gf.x, gf.y, gf.z);
    p.rotation.y = gf.r;
    const box = new THREE.Mesh(createBeveledSlabGeometry(gf.w, gf.h, gf.d, 0.005, 0.002), gf.mat);
    const ribA = new THREE.Mesh(new THREE.BoxGeometry(gf.w + 0.003, gf.h + 0.002, 0.012), gf.rib);
    ribA.position.y = gf.h / 2;
    const ribB = new THREE.Mesh(new THREE.BoxGeometry(0.012, gf.h + 0.002, gf.d + 0.003), gf.rib);
    ribB.position.y = gf.h / 2;
    p.add(box, ribA, ribB);
    g.add(p);
  });

  return enableShadows(g);
}

// ============================================================================
// MAIN EXPORTED ENTRYPOINT (CONTRACT WITH @booth-architect)
// ============================================================================

export function createAllStationProps(anchors, materials = {}) {
  const root = new THREE.Group();
  root.name = 'StationPropsRoot';

  const mats = createSharedPropMaterials(materials);
  const brochureTex = createBrochureTexture();
  const interactables = [];
  const updaters = [];

  const tables = anchors?.tables || {};
  const zones = anchors?.zones || {};

  // --------------------------------------------------------------------------
  // TRẠM 1 (uetX — Micromouse & Tech Hub)
  // Table: x:-1.86, y:0.785, z:0.08, width:0.86, depth:1.84, facing:'+x'
  // --------------------------------------------------------------------------
  if (tables.station1) {
    const t = tables.station1;
    const st1 = new THREE.Group();
    st1.name = 'Station1_uetX_Props';
    st1.position.set(t.x, t.y, t.z);

    // 1. Wooden Micromouse Maze + Patrol PCB Robot (front-half of table)
    const maze = buildMicromouseMaze(mats);
    maze.group.position.set(-0.02, 0, 0.34);
    st1.add(maze.group);
    updaters.push(maze.update);

    // 2. Carbon-Fiber Quadcopter Drone on Display Stand (center-back)
    const drone = buildQuadcopterDrone(mats);
    drone.group.position.set(-0.05, 0, -0.26);
    st1.add(drone.group);
    updaters.push(drone.update);

    // 3. Sleek Aluminum Telemetry Laptop (angled toward aisle & overview camera)
    const laptop = buildTelemetryLaptop(mats);
    laptop.position.set(-0.04, 0, -0.68);
    laptop.rotation.y = 1.18;
    st1.add(laptop);

    // 4. Precision Tool Tray + 3S LiPo Pack
    const tools = buildToolTrayAndLiPo(mats);
    tools.position.set(0.18, 0, 0.78);
    tools.rotation.y = -0.14;
    st1.add(tools);

    // 5. Acrylic Station Tent Card 01 + Brochure Holder
    const tent1 = createAcrylicTentCard('01', 'MICROMOUSE & UAV', 'uetX × ACUET', '#0284c7', mats);
    tent1.position.set(0.33, 0, -0.04);
    tent1.rotation.y = Math.PI / 2;
    st1.add(tent1);

    const holder1 = createBrochureHolder(mats, brochureTex);
    holder1.position.set(-0.28, 0, 0.78);
    holder1.rotation.y = 1.25;
    st1.add(holder1);

    tagInteractable(st1, 'station1', 'Trạm 1: Micromouse, UAV Drone & Telemetry (uetX)', interactables);
    root.add(st1);
  }

// Helper: 3 Color-Coded Mini Waste Sorting Bins + Lightweight Foam Blocks (Station 4)
function buildWasteSortingBinsAndBlocks(mats) {
  const g = new THREE.Group();

  const binDefs = [
    { label: 'HỮU CƠ', sub: 'ORGANIC', color: '#16a34a', x: -0.16 },
    { label: 'TÁI CHẾ', sub: 'RECYCLE', color: '#0284c7', x: 0.0 },
    { label: 'VÔ CƠ', sub: 'INORGANIC', color: '#d97706', x: 0.16 }
  ];

  binDefs.forEach(({ label, sub, color, x }) => {
    const binGroup = new THREE.Group();
    binGroup.position.set(x, 0, 0);

    // Crisp canvas label texture for bin front
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(16, 22, 224, 152);
    ctx.fillStyle = color;
    ctx.font = '900 34px "Be Vietnam Pro", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 128, 80);
    ctx.fillStyle = '#334155';
    ctx.font = '700 22px "Be Vietnam Pro", sans-serif';
    ctx.fillText(sub, 128, 130);
    // Recycling triangle / icon bar at bottom
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.font = '800 26px "Be Vietnam Pro", sans-serif';
    ctx.fillText('♻ 5SS × RC', 128, 214);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;

    const bodyMat = new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.05 });
    const frontMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5, metalness: 0.04 });

    const bw = 0.125;
    const bh = 0.165;
    const bd = 0.125;

    // Bin body flush at y = 0
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(bw, bh, bd),
      [bodyMat, bodyMat, mats.anodizedDarkMetal, bodyMat, frontMat, bodyMat]
    );
    body.position.y = bh / 2;
    binGroup.add(body);

    // Slanted sorting rim collar
    const rim = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.012, 0.014, bd + 0.012), mats.matteWhite);
    rim.position.y = bh + 0.007;
    binGroup.add(rim);

    // Open angled rear flap lid
    const lid = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.006, 0.008, bd * 0.72), bodyMat);
    lid.position.set(0, bh + 0.036, -bd * 0.36);
    lid.rotation.x = -0.95;
    binGroup.add(lid);

    g.add(binGroup);
  });

  // Small pickup tray with lightweight color-coded foam blocks in front of bins
  const tray = new THREE.Mesh(createBeveledSlabGeometry(0.24, 0.008, 0.10, 0.006, 0.002), mats.matteWhite);
  tray.position.set(-0.26, 0, 0.14);
  g.add(tray);

  const blockColors = ['#22c55e', '#0ea5e9', '#f59e0b', '#22c55e', '#0ea5e9'];
  blockColors.forEach((col, i) => {
    const blk = new THREE.Mesh(
      new THREE.BoxGeometry(0.032, 0.032, 0.032),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.65, metalness: 0.02 })
    );
    blk.position.set(-0.34 + i * 0.042, 0.024, 0.14 + (i % 2 === 0 ? -0.014 : 0.014));
    blk.rotation.y = i * 0.38;
    g.add(blk);
  });

  return enableShadows(g);
}

  // --------------------------------------------------------------------------
  // TRẠM 2 (5SS — Thể lực tốt: Steady-Hand LED đỏ tự chuẩn bị)
  // Table: x:+1.86, y:0.785, z:-0.38, width:0.86, depth:0.96, facing:'-x'
  // --------------------------------------------------------------------------
  if (tables.station2) {
    const t = tables.station2;
    const st2 = new THREE.Group();
    st2.name = 'Station2_5SS_SteadyHand_Props';
    st2.position.set(t.x, t.y, t.z);

    // 1. Hero Steady-Hand Copper Wire Buzz Game w/ Red LED Dome (centered & spacious)
    const steady = buildSteadyHandGame(mats);
    steady.group.position.set(0.04, 0, 0.02);
    steady.group.scale.setScalar(1.12);
    st2.add(steady.group);
    updaters.push(steady.update);

    // 2. Station Tent Card 02 + Crew Lanyard Badge
    const tent2 = createAcrylicTentCard('02', 'STEADY HAND LED', '5SS UET', '#d97706', mats);
    tent2.position.set(-0.31, 0, -0.34);
    tent2.rotation.y = -Math.PI / 2;
    st2.add(tent2);

    const lanyard2 = createLanyardBadge('5SS • TRẠM 2', 'THỂ LỰC', mats);
    lanyard2.position.set(-0.24, 0, 0.34);
    lanyard2.rotation.y = 0.65;
    st2.add(lanyard2);

    tagInteractable(st2, 'station2', 'Trạm 2: Luồn dây điện khéo léo LED đỏ (5SS)', interactables);
    root.add(st2);
  }

  // --------------------------------------------------------------------------
  // TRẠM 3 (5SS — Global Visa & Code)
  // Table: x:+1.86, y:0.785, z:+0.58, width:0.86, depth:0.96, facing:'-x'
  // --------------------------------------------------------------------------
  if (tables.station3) {
    const t = tables.station3;
    const st3 = new THREE.Group();
    st3.name = 'Station3_5SS_Props';
    st3.position.set(t.x, t.y, t.z);

    // 1. Wooden Tabletop 8-Language Spin Wheel (center-back facing aisle)
    const wheel = buildSpinWheel(mats);
    wheel.group.position.set(0.08, 0, -0.18);
    wheel.group.rotation.y = -Math.PI * 0.44;
    st3.add(wheel.group);
    updaters.push(wheel.update);

    // 2. Angled Foamex "Hello, World! × Code" Tabletop Easel Board
    const easel = buildHelloWorldEasel(mats);
    easel.position.set(0.15, 0, 0.25);
    easel.rotation.y = -Math.PI * 0.38;
    st3.add(easel);

    // 3. 5-Star Passport Stack + Wooden Visa Stamp + Blue Ink Pad + Greeting Cards
    const passports = buildPassportAndStampSet(mats);
    passports.position.set(-0.22, 0, 0.12);
    passports.rotation.y = -Math.PI / 2;
    st3.add(passports);

    // 4. Station Tent Card 03 + Acrylic Brochure Holder
    const tent3 = createAcrylicTentCard('03', 'GLOBAL VISA × CODE', '5SS UET', '#1d4ed8', mats);
    tent3.position.set(-0.33, 0, -0.35);
    tent3.rotation.y = -Math.PI / 2;
    st3.add(tent3);

    const holder3 = createBrochureHolder(mats, brochureTex);
    holder3.position.set(0.28, 0, -0.36);
    holder3.rotation.y = -Math.PI * 0.42;
    st3.add(holder3);

    tagInteractable(st3, 'station3', 'Trạm 3: Vòng quay Visa 8 ngôn ngữ & Hello, World! (5SS)', interactables);
    root.add(st3);
  }

  // --------------------------------------------------------------------------
  // TRẠM 4 (RC × 5SS × uetX — Cánh tay Robot phân loại rác, 3 thùng rác mini & Lồng IoT)
  // Table: x:0.00, y:0.785, z:-0.94, width:2.00, depth:0.74, facing:'+z'
  // --------------------------------------------------------------------------
  if (tables.station4) {
    const t = tables.station4;
    const st4 = new THREE.Group();
    st4.name = 'Station4_EcoTech_Props';
    st4.position.set(t.x, t.y, t.z);

    // 1. Hero 4-DOF 3D-Printed Robotic Arm sorting waste (center-front, facing +Z)
    const arm = buildRoboticArm4DOF(mats);
    arm.group.position.set(-0.04, 0, -0.06);
    arm.group.rotation.y = 0.18;
    arm.group.scale.setScalar(1.08);
    st4.add(arm.group);
    updaters.push(arm.update);

    // 2. 3 Color-Coded Mini Waste Sorting Bins (Hữu cơ - Tái chế - Vô cơ) + Foam Blocks
    const bins = buildWasteSortingBinsAndBlocks(mats);
    bins.position.set(0.42, 0, 0.02);
    st4.add(bins);

    // 3. Transparent Acrylic IoT Seedling Incubator Dome + OLED Display (uetX complementary model, left)
    const dome = buildIoTSeedlingDome(mats);
    dome.group.position.set(-0.56, 0, -0.04);
    dome.group.scale.setScalar(0.86);
    st4.add(dome.group);
    updaters.push(dome.update);

    // 4. Woven Kraft Seed-Packet Basket (far right)
    const basket = buildSeedPacketBasket(mats);
    basket.position.set(0.82, 0, -0.10);
    basket.rotation.y = -0.24;
    basket.scale.setScalar(0.82);
    st4.add(basket);

    // 5. Station Tent Card 04 + Lanyard Badge
    const tent4 = createAcrylicTentCard('04', 'PHÂN LOẠI RÁC • IoT', 'RC × 5SS × uetX', '#16a34a', mats);
    tent4.position.set(-0.84, 0, 0.24);
    tent4.rotation.y = 0.16;
    st4.add(tent4);

    const lanyard4 = createLanyardBadge('RC × 5SS', 'ECO-TECH', mats);
    lanyard4.position.set(0.84, 0, 0.22);
    lanyard4.rotation.y = -0.35;
    st4.add(lanyard4);

    tagInteractable(st4, 'station4', 'Trạm 4: Cánh tay Robot phân loại rác, 3 thùng rác mini & Lồng IoT (RC × 5SS)', interactables);
    root.add(st4);
  }

  // Backdrop Circuit Tree 3D Sticky-Notes Cluster
  if (zones.circuitTreeWall) {
    const treeLeaves = buildCircuitTreeStickyNotes(zones.circuitTreeWall, mats);
    tagInteractable(treeLeaves, 'station4', 'Cây Công Nghệ 5 Tốt — Lá cam kết sống xanh', interactables);
    root.add(treeLeaves);
  }

  // --------------------------------------------------------------------------
  // TRẠM 5 & FRONT MAGNET (Check-in, Quadruped, Prize Box & QR Vote)
  // --------------------------------------------------------------------------
  if (tables.station5) {
    const t = tables.station5;
    const st5 = new THREE.Group();
    st5.name = 'Station5_PrizeDesk_Props';
    st5.position.set(t.x, t.y, t.z);

    // Transparent Acrylic Mystery Prize Box with Gold Bow + Gift Packs
    const prizeSet = buildMysteryPrizeBoxAndGifts(mats);
    prizeSet.position.set(-0.12, 0, 0.0);
    st5.add(prizeSet);

    // Acrylic Station Tent Card 05 + Brochure Holder
    const tent5 = createAcrylicTentCard('05', 'CHECK-IN & QUÀ', '5SS × RC', '#0b2a6f', mats);
    tent5.position.set(-0.35, 0, 0.12);
    tent5.rotation.y = 0.12;
    st5.add(tent5);

    const holder5 = createBrochureHolder(mats, brochureTex);
    holder5.position.set(0.34, 0, -0.06);
    holder5.rotation.y = -0.22;
    st5.add(holder5);

    tagInteractable(st5, 'station5', 'Trạm 5: Hộp Quà Bí Ẩn, Check-in & QR Vote', interactables);
    root.add(st5);
  }

  // Front Demo Mat: Articulated 4-Legged Quadruped Spider Robot + Corner Tech Pucks
  if (zones.frontMat) {
    const fm = zones.frontMat;
    const matGroup = new THREE.Group();
    matGroup.name = 'FrontMat_Quadruped';
    matGroup.position.set(fm.x, fm.y, fm.z);

    const spider = buildQuadrupedSpiderRobot(mats);
    matGroup.add(spider.group);
    updaters.push(spider.update);

    // 4 low-profile cobalt/gold demo boundary puck markers at inner corners of mat
    const puckGeo = new THREE.CylinderGeometry(0.032, 0.042, 0.022, 16);
    const puckRingGeo = new THREE.TorusGeometry(0.034, 0.003, 6, 18);
    puckRingGeo.rotateX(Math.PI / 2);
    const hw = fm.width * 0.42;
    const hd = fm.depth * 0.38;
    [
      [-hw, -hd],
      [hw, -hd],
      [-hw, hd],
      [hw, hd]
    ].forEach(([cx, cz]) => {
      const puck = new THREE.Mesh(puckGeo, mats.cobaltBlue);
      puck.position.set(cx, 0.011, cz);
      const ring = new THREE.Mesh(puckRingGeo, mats.goldMetallic);
      ring.position.set(cx, 0.022, cz);
      matGroup.add(puck, ring);
    });

    enableShadows(matGroup);
    tagInteractable(matGroup, 'station5', 'Robot Nhện 4 chân (Quadruped) — Trình diễn trước cổng', interactables);
    root.add(matGroup);
  }

  // Left Standee: Crisp Foamex Astronaut Check-in Standee w/ Rear Easel Leg
  if (zones.leftStandee) {
    const ls = zones.leftStandee;
    const astro = buildAstronautStandee(mats);
    astro.position.set(ls.x, ls.y, ls.z);
    astro.rotation.y = ls.rotY || 0;
    tagInteractable(astro, 'station5', 'Standee Phi hành gia Check-in #ONEUET (5SS)', interactables);
    root.add(astro);
  }

  // Right Standee: Silver Aluminum A-Frame "SCAN QR VOTE #UET" Standee
  if (zones.rightStandee) {
    const rs = zones.rightStandee;
    const qrFrame = buildAluminumAFrameQRStandee(mats);
    qrFrame.position.set(rs.x, rs.y, rs.z);
    qrFrame.rotation.y = rs.rotY || 0;
    tagInteractable(qrFrame, 'station5', 'Bảng chữ A Nhôm — SCAN QR VOTE #UET', interactables);
    root.add(qrFrame);
  }

  function update(elapsed, dt) {
    const safeDt = Math.min(dt || 0.016, 0.05);
    for (let i = 0; i < updaters.length; i++) {
      updaters[i](elapsed, safeDt);
    }
  }

  return {
    group: root,
    interactables,
    update
  };
}
