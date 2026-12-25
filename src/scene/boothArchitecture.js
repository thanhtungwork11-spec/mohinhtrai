import * as THREE from 'three';
import { createCanvasTexture, PALETTE } from './materialLibrary.js';

/**
 * Shared exact booth coordinates & table/zone anchors (meters).
 * Passed to stationProps.js so every hero prop sits 100% flush with zero floating/clipping.
 */
export const BOOTH_ANCHORS = {
  floorY: 0.0,
  carpetTopY: 0.025,
  tableTopY: 0.785,
  booth: {
    width: 5.0,
    depth: 3.0,
    eaveY: 2.76,
    ridgeY: 3.6
  },
  tables: {
    station1: { x: -1.86, y: 0.785, z: 0.08, width: 0.86, depth: 1.84, facing: '+x' },
    station2: { x: 1.86, y: 0.785, z: -0.38, width: 0.86, depth: 0.96, facing: '-x' },
    station3: { x: 1.86, y: 0.785, z: 0.58, width: 0.86, depth: 0.96, facing: '-x' },
    station4: { x: 0.0, y: 0.785, z: -0.94, width: 2.0, depth: 0.74, facing: '+z' },
    station5: { x: 0.46, y: 0.785, z: 1.08, width: 0.9, depth: 0.46, facing: '+z' }
  },
  zones: {
    frontMat: { x: -0.3, y: 0.014, z: 2.35, width: 2.5, depth: 1.3 },
    leftStandee: { x: -2.92, y: 0.0, z: 1.62, rotY: 0.28 },
    rightStandee: { x: 2.92, y: 0.0, z: 1.62, rotY: -0.28 },
    circuitTreeWall: { x: 0.0, y: 1.48, z: -1.405, width: 1.7, height: 1.3 }
  }
};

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

/**
 * Helper to create a strut between two 3D points (for authentic scissor trusses & rafters).
 */
function createStrut(p1, p2, radiusX, radiusY, mat) {
  const dir = new THREE.Vector3().subVectors(p2, p1);
  const len = dir.length();
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(radiusX, len, radiusY), mat);
  mesh.position.copy(p1).add(p2).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/**
 * Sculpted draped fabric skirt plane with natural vertical pleats and slight hem flare.
 */
function createPleatedSkirtGeometry(width, height, pleatFreq = 7, amp = 0.016, flare = 0.012) {
  const segX = Math.max(18, Math.round(width * 24));
  const segY = 8;
  const geo = new THREE.PlaneGeometry(width, height, segX, segY);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    // Clamp strictly to [0, 1] so floating-point -1e-16 never causes Math.pow(neg, 1.15) -> NaN!
    const dropT = Math.max(0, Math.min(1, (height / 2 - y) / height));
    const u = Math.max(0, Math.min(1, (x + width / 2) / width));

    // Corner box-pleat flare near u=0 and u=1 + natural sinusoidal drapery folds
    const edgeWeight = Math.min(1, Math.min(u, 1 - u) * 7);
    const wave =
      Math.sin(u * Math.PI * 2 * pleatFreq) * amp * 0.65 +
      Math.sin(u * Math.PI * 2 * (pleatFreq * 0.45) + 1.1) * amp * 0.35;
    const cornerFold = (1 - edgeWeight) * 0.01;
    const zOffset = (wave * edgeWeight + cornerFold) * Math.pow(dropT, 1.15);

    // Slight gentle flare outward at bottom hem
    const hemFlare = dropT * dropT * flare;
    pos.setZ(i, zOffset + hemFlare);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Build a realistic folding banquet table with draped tablecloth, corner pleats,
 * visible steel folding legs tucked below hem, and front branded runner.
 */
function createDrapedTable({
  width,
  depth,
  baseY,
  topY,
  clothMat,
  runnerTex,
  facing = '+z',
  steelMat,
  darkHardwareMat
}) {
  const g = new THREE.Group();
  const totalH = topY - baseY; // 0.76m
  const slabH = 0.028;
  const skirtH = totalH - 0.022; // Leaves ~2cm realistic clearance above carpet

  // 1. Real tubular folding steel legs underneath (visible from low angles)
  const legInsetX = Math.min(0.12, width * 0.18);
  const legInsetZ = Math.min(0.12, depth * 0.22);
  [
    [-width / 2 + legInsetX, -depth / 2 + legInsetZ],
    [width / 2 - legInsetX, -depth / 2 + legInsetZ],
    [-width / 2 + legInsetX, depth / 2 - legInsetZ],
    [width / 2 - legInsetX, depth / 2 - legInsetZ]
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.014, 0.014, totalH - 0.02, 8),
      steelMat
    );
    leg.position.set(lx, baseY + (totalH - 0.02) / 2, lz);
    const footCap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.02, 0.022, 8),
      darkHardwareMat
    );
    footCap.position.set(lx, baseY + 0.011, lz);
    g.add(leg, footCap);
  });

  // 2. Crisp tabletop cloth slab (exact flush surface at topY = 0.785)
  const topSlab = new THREE.Mesh(
    new THREE.BoxGeometry(width, slabH, depth),
    clothMat
  );
  topSlab.position.set(0, topY - slabH / 2, 0);
  topSlab.castShadow = true;
  topSlab.receiveShadow = true;
  g.add(topSlab);

  // 3. Soft corner edge piping / beveled overhang along top perimeter
  const edgePipeGeoX = new THREE.CylinderGeometry(0.011, 0.011, width, 8);
  edgePipeGeoX.rotateZ(Math.PI / 2);
  const edgePipeGeoZ = new THREE.CylinderGeometry(0.011, 0.011, depth, 8);
  edgePipeGeoZ.rotateX(Math.PI / 2);

  [-depth / 2, depth / 2].forEach((ez) => {
    const p = new THREE.Mesh(edgePipeGeoX, clothMat);
    p.position.set(0, topY - 0.011, ez);
    g.add(p);
  });
  [-width / 2, width / 2].forEach((ex) => {
    const p = new THREE.Mesh(edgePipeGeoZ, clothMat);
    p.position.set(ex, topY - 0.011, 0);
    g.add(p);
  });

  // 4. Sculpted pleated fabric skirts on all 4 sides
  const skirtCenterY = topY - 0.012 - skirtH / 2;
  const frontSkirt = new THREE.Mesh(
    createPleatedSkirtGeometry(width, skirtH, Math.max(4, Math.round(width * 4.5)), 0.015),
    clothMat
  );
  frontSkirt.position.set(0, skirtCenterY, depth / 2 + 0.002);
  frontSkirt.castShadow = true;
  frontSkirt.receiveShadow = true;

  const backSkirt = new THREE.Mesh(
    createPleatedSkirtGeometry(width, skirtH, Math.max(4, Math.round(width * 4.5)), 0.012),
    clothMat
  );
  backSkirt.position.set(0, skirtCenterY, -depth / 2 - 0.002);
  backSkirt.rotation.y = Math.PI;
  backSkirt.castShadow = true;
  backSkirt.receiveShadow = true;

  const rightSkirt = new THREE.Mesh(
    createPleatedSkirtGeometry(depth, skirtH, Math.max(4, Math.round(depth * 4.5)), 0.015),
    clothMat
  );
  rightSkirt.position.set(width / 2 + 0.002, skirtCenterY, 0);
  rightSkirt.rotation.y = Math.PI / 2;
  rightSkirt.castShadow = true;
  rightSkirt.receiveShadow = true;

  const leftSkirt = new THREE.Mesh(
    createPleatedSkirtGeometry(depth, skirtH, Math.max(4, Math.round(depth * 4.5)), 0.015),
    clothMat
  );
  leftSkirt.position.set(-width / 2 - 0.002, skirtCenterY, 0);
  leftSkirt.rotation.y = -Math.PI / 2;
  leftSkirt.castShadow = true;
  leftSkirt.receiveShadow = true;

  g.add(frontSkirt, backSkirt, rightSkirt, leftSkirt);

  // 5. Crisp Front Brand Runner Drop (offset +0.042m proud of skirt pleats -> ZERO cloth poke-through / z-fighting!)
  if (runnerTex) {
    const runnerMat = new THREE.MeshStandardMaterial({
      map: runnerTex,
      roughness: 0.72,
      metalness: 0.04,
      side: THREE.FrontSide
    });
    const runnerLipMat = new THREE.MeshStandardMaterial({
      color: PALETTE.cobaltDeep,
      roughness: 0.65,
      metalness: 0.04
    });
    const span = facing === '+x' || facing === '-x' ? depth : width;
    const runnerW = Math.min(span * 0.62, 0.96);
    const runnerH = skirtH * 0.84;
    const runnerGeo = createPleatedSkirtGeometry(runnerW, runnerH, 3, 0.004, 0.014);
    const runnerMesh = new THREE.Mesh(runnerGeo, runnerMat);
    const runnerY = topY - 0.014 - runnerH / 2;
    const runnerClearance = 0.042; // well outside max skirt pleat amplitude (0.024)

    // Neat fold-over top edge lip connecting runner smoothly over tabletop bevel (below topY = 0.785)
    const lipMesh = new THREE.Mesh(
      new THREE.BoxGeometry(runnerW, 0.016, runnerClearance + 0.012),
      runnerLipMat
    );

    if (facing === '+z') {
      runnerMesh.position.set(0, runnerY, depth / 2 + runnerClearance);
      lipMesh.position.set(0, topY - 0.009, depth / 2 + runnerClearance / 2);
    } else if (facing === '+x') {
      runnerMesh.position.set(width / 2 + runnerClearance, runnerY, 0);
      runnerMesh.rotation.y = Math.PI / 2;
      lipMesh.rotation.y = Math.PI / 2;
      lipMesh.position.set(width / 2 + runnerClearance / 2, topY - 0.009, 0);
    } else if (facing === '-x') {
      runnerMesh.position.set(-width / 2 - runnerClearance, runnerY, 0);
      runnerMesh.rotation.y = -Math.PI / 2;
      lipMesh.rotation.y = -Math.PI / 2;
      lipMesh.position.set(-width / 2 - runnerClearance / 2, topY - 0.009, 0);
    }
    runnerMesh.receiveShadow = true;
    runnerMesh.castShadow = true;
    g.add(runnerMesh, lipMesh);
  }

  return g;
}

/**
 * Create a tensioned PVC pitched roof panel with realistic subtle gravity sag
 * between trusses & heat-welded seam ribs.
 */
function createTensionedRoofSlope(width, slopeLen, sagAmount = 0.032) {
  const segX = 24;
  const segZ = 10;
  const geo = new THREE.PlaneGeometry(width, slopeLen, segX, segZ);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const u = (x + width / 2) / width; // 0..1 across 5m width (supported at u=0, 0.5, 1)
    const v = (z + slopeLen / 2) / slopeLen; // 0..1 ridge to eave
    // Subtle catenary sag inside each of the two 2.5m bays
    const bayWave = Math.sin(u * Math.PI * 2);
    const spanSag = Math.abs(bayWave) * Math.sin(v * Math.PI) * sagAmount;
    pos.setY(i, -spanSag);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Create a realistic sculpted canvas sandbag weight wrapped around a tent leg base.
 */
function createSandbagWeight(canvasMat, strapMat) {
  const g = new THREE.Group();
  [-0.085, 0.085].forEach((ox) => {
    const bag = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.082, 0.34, 12), canvasMat);
    bag.position.set(ox, 0.17, 0);
    bag.scale.set(0.95, 1, 1.15);
    bag.castShadow = true;
    bag.receiveShadow = true;
    g.add(bag);

    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 8), canvasMat);
    cap.position.set(ox, 0.33, 0);
    cap.scale.set(0.95, 0.42, 1.15);
    g.add(cap);
  });
  // Velcro saddle straps connecting the twin sandbags around the post
  [0.11, 0.25].forEach((sy) => {
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.032, 0.16), strapMat);
    strap.position.set(0, sy, 0);
    g.add(strap);
  });
  return g;
}

/**
 * Create a crisp white/cobalt/cyan brand runner texture for draped tables.
 */
function createTableRunnerTexture(stationLabel, titleText, accentColor = PALETTE.iceCyan) {
  return createCanvasTexture(
    512,
    420,
    (ctx, w, h) => {
      // Crisp white top-fade panel with cobalt lower band
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#ffffff');
      bg.addColorStop(0.76, '#f1f7fe');
      bg.addColorStop(1, '#dcebfa');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Left & right subtle diagonal geometric accent bands (5ss-brand-keyvisual.jpg language)
      ctx.fillStyle = 'rgba(41, 182, 246, 0.14)';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(115, 0);
      ctx.lineTo(50, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = 'rgba(10, 47, 122, 0.1)';
      ctx.beginPath();
      ctx.moveTo(w, h);
      ctx.lineTo(w - 125, h);
      ctx.lineTo(w - 55, 0);
      ctx.lineTo(w, 0);
      ctx.closePath();
      ctx.fill();

      // Top cobalt & gold accent stripe
      ctx.fillStyle = PALETTE.cobaltDeep;
      ctx.fillRect(0, 0, w, 16);
      ctx.fillStyle = accentColor;
      ctx.fillRect(0, 16, w, 6);

      // Subtle technical inner border
      ctx.strokeStyle = 'rgba(10, 47, 122, 0.22)';
      ctx.lineWidth = 3;
      ctx.strokeRect(18, 36, w - 36, h - 54);

      // Gold 5-point star badge
      ctx.fillStyle = PALETTE.goldStar;
      drawCanvasStar(ctx, w / 2, 92, 26, 11, 5);
      ctx.fill();

      // Station pill
      ctx.fillStyle = PALETTE.cobaltDeep;
      ctx.beginPath();
      ctx.roundRect(w / 2 - 115, 136, 230, 44, 22);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 22px "Be Vietnam Pro", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(stationLabel, w / 2, 159);

      // Station Title
      ctx.fillStyle = PALETTE.cobaltDeep;
      ctx.font = '800 32px "Be Vietnam Pro", sans-serif';
      ctx.fillText(titleText, w / 2, 242);

      // Coalition footer hairline
      ctx.fillStyle = '#3b82f6';
      ctx.fillRect(w / 2 - 90, 290, 180, 3);
      ctx.fillStyle = '#334155';
      ctx.font = '700 18px "Be Vietnam Pro", sans-serif';
      ctx.fillText('VNU-UET  •  5SS × RC × uetX × ACUET', w / 2, 338);

      // Bottom gold hem bar
      ctx.fillStyle = PALETTE.cobaltDeep;
      ctx.fillRect(0, h - 14, w, 14);
    },
    { srgb: true, anisotropy: 8 }
  );
}

/**
 * Create a realistic club flag on a slender brushed-aluminum angled wall pole.
 */
function createMountedWallFlag({ poleLen, flagW, flagH, texture, side = 'left', aluminumMat, goldMat }) {
  const group = new THREE.Group();

  // Wall bracket collar
  const bracket = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.08, 10), aluminumMat);
  bracket.position.y = 0.04;
  group.add(bracket);

  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.017, poleLen, 12), aluminumMat);
  shaft.position.y = poleLen / 2;
  shaft.castShadow = true;
  group.add(shaft);

  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.028, 12, 10), goldMat);
  finial.position.y = poleLen + 0.02;
  group.add(finial);

  const clothPivot = new THREE.Group();
  clothPivot.position.set(0, poleLen - 0.06, 0.008);

  const geo = new THREE.PlaneGeometry(flagW, flagH, 12, 6);
  const xOff = side === 'left' ? -flagW / 2 - 0.015 : flagW / 2 + 0.015;
  geo.translate(xOff, -flagH / 2, 0);
  // Subtle natural cloth drape curve baked into geometry
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const px = Math.abs(pos.getX(i)) / flagW;
    const py = pos.getY(i);
    pos.setZ(i, Math.sin(px * Math.PI * 1.6 + py * 2.2) * 0.018 * px);
  }
  geo.computeVertexNormals();

  const clothMat = new THREE.MeshStandardMaterial({
    map: texture,
    roughness: 0.72,
    metalness: 0.02,
    side: THREE.DoubleSide
  });
  const cloth = new THREE.Mesh(geo, clothMat);
  cloth.castShadow = true;
  clothPivot.add(cloth);
  group.add(clothPivot);

  return { group, clothPivot, clothMat, clothGeo: geo };
}

/**
 * Main Booth Architecture Builder:
 * 5.0m W x 3.0m D x 3.6m H outdoor galvanized aluminum folding truss booth,
 * tensioned white PVC canopy (toggleable), multi-layered 3D CNC front arch fascia,
 * high-res composite Hiflex backdrop, side valances, draped folding tables,
 * event carpet, front racing mat, sandbags, guy ropes & cable protectors.
 */
export function createBoothArchitecture(materials) {
  const boothGroup = new THREE.Group();
  const roofGroup = new THREE.Group();
  const animatedFlags = [];
  const localTextures = [];
  const localMaterials = [];

  const trackTex = (t) => {
    localTextures.push(t);
    return t;
  };
  const trackMat = (m) => {
    localMaterials.push(m);
    return m;
  };

  const { width: W, depth: D, eaveY, ridgeY } = BOOTH_ANCHORS.booth;
  const hw = W / 2; // 2.50
  const hd = D / 2; // 1.50
  const postX = 2.46;
  const postZ = 1.46;

  // =========================================================
  // 1. EXHIBITION CARPET, GAFFER TAPE TRIM & CABLE PROTECTOR
  // =========================================================
  const carpet = new THREE.Mesh(
    new THREE.BoxGeometry(W, BOOTH_ANCHORS.carpetTopY, D),
    materials.carpetSlateBlue
  );
  carpet.position.set(0, BOOTH_ANCHORS.carpetTopY / 2, 0);
  carpet.receiveShadow = true;
  boothGroup.add(carpet);

  // Subtle dark-slate gaffer tape perimeter edging (zero neon!)
  const tapeH = 0.005;
  const tapeW = 0.055;
  const tapeFront = new THREE.Mesh(new THREE.BoxGeometry(W + 0.04, tapeH, tapeW), materials.gafferTapeMat);
  tapeFront.position.set(0, BOOTH_ANCHORS.carpetTopY + tapeH / 2 - 0.001, hd);
  const tapeBack = tapeFront.clone();
  tapeBack.position.z = -hd;
  const tapeLeft = new THREE.Mesh(new THREE.BoxGeometry(tapeW, tapeH, D + 0.04), materials.gafferTapeMat);
  tapeLeft.position.set(-hw, BOOTH_ANCHORS.carpetTopY + tapeH / 2 - 0.001, 0);
  const tapeRight = tapeLeft.clone();
  tapeRight.position.x = hw;
  boothGroup.add(tapeFront, tapeBack, tapeLeft, tapeRight);

  // Realistic rubber floor cable-protector mat running along rear-left power feed
  const cableRamp = new THREE.Group();
  const rampBase = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.026, 0.16), materials.cableProtectorBlack);
  rampBase.position.y = 0.013;
  const rampLid = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.008, 0.075), materials.cableProtectorYellow);
  rampLid.position.y = 0.027;
  cableRamp.add(rampBase, rampLid);
  cableRamp.position.set(-1.35, 0.025, -1.26);
  boothGroup.add(cableRamp);

  // =========================================================
  // 2. FRONT ROBOT DEMO / RACING TRACK MAT (TOP AT Y = 0.014m)
  // =========================================================
  const fm = BOOTH_ANCHORS.zones.frontMat;
  const frontMatTex = trackTex(
    createCanvasTexture(
      1024,
      512,
      (ctx, w, h) => {
        // Matte technical slate-navy vinyl mat matching 5SS white+cobalt+cyan identity
        ctx.fillStyle = '#182b4d';
        ctx.fillRect(0, 0, w, h);

        // Subtle technical dot grid
        ctx.fillStyle = 'rgba(148, 197, 255, 0.12)';
        for (let x = 24; x < w; x += 32) {
          for (let y = 24; y < h; y += 32) {
            ctx.fillRect(x, y, 2, 2);
          }
        }

        // Crisp white outer track lane + ice-cyan dashed inner track
        ctx.strokeStyle = '#f8fafc';
        ctx.lineWidth = 10;
        ctx.strokeRect(20, 20, w - 40, h - 40);

        ctx.strokeStyle = PALETTE.iceCyan;
        ctx.lineWidth = 5;
        ctx.setLineDash([28, 18]);
        ctx.strokeRect(56, 56, w - 112, h - 112);
        ctx.setLineDash([]);

        // Gold corner brackets
        ctx.strokeStyle = PALETTE.goldBright;
        ctx.lineWidth = 7;
        const b = 36;
        [
          [34, 34, 1, 1],
          [w - 34, 34, -1, 1],
          [34, h - 34, 1, -1],
          [w - 34, h - 34, -1, -1]
        ].forEach(([cx, cy, dx, dy]) => {
          ctx.beginPath();
          ctx.moveTo(cx, cy + dy * b);
          ctx.lineTo(cx, cy);
          ctx.lineTo(cx + dx * b, cy);
          ctx.stroke();
        });

        // Crisp typography
        ctx.fillStyle = 'rgba(248, 250, 252, 0.9)';
        ctx.font = '800 34px "Be Vietnam Pro", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('ROBOT DEMO ARENA  •  RC × UET', w / 2, h * 0.5);
        ctx.fillStyle = '#7dd3fc';
        ctx.font = '600 18px "Be Vietnam Pro", sans-serif';
        ctx.fillText('5SS  ×  UET ROBOTICS CLUB  •  LIVE QUADRUPED ZONE', w / 2, h * 0.64);
      },
      { srgb: true, anisotropy: 8 }
    )
  );

  const frontMatMesh = new THREE.Mesh(
    new THREE.BoxGeometry(fm.width, fm.y, fm.depth),
    [
      materials.gafferTapeMat,
      materials.gafferTapeMat,
      trackMat(new THREE.MeshStandardMaterial({ map: frontMatTex, roughness: 0.78, metalness: 0.04 })),
      materials.gafferTapeMat,
      materials.gafferTapeMat,
      materials.gafferTapeMat
    ]
  );
  frontMatMesh.position.set(fm.x, fm.y / 2, fm.z);
  frontMatMesh.receiveShadow = true;
  boothGroup.add(frontMatMesh);

  // =========================================================
  // 3. REAL GALVANIZED ALUMINUM FOLDING TENT TRUSS, SANDBAGS & GUY ROPES
  // =========================================================
  const cornerPosts = [
    [-postX, postZ],
    [postX, postZ],
    [-postX, -postZ],
    [postX, -postZ]
  ];

  // Telescoping hexagonal/square aluminum corner posts + bolted steel baseplates + sandbags
  cornerPosts.forEach(([px, pz]) => {
    const legGroup = new THREE.Group();
    legGroup.position.set(px, 0, pz);

    // Lower telescoping inner steel leg
    const lowerLeg = new THREE.Mesh(
      new THREE.BoxGeometry(0.042, 1.35, 0.042),
      materials.galvanizedSteel
    );
    lowerLeg.position.y = 0.68;
    lowerLeg.castShadow = true;
    lowerLeg.receiveShadow = true;

    // Upper outer aluminum leg
    const upperLeg = new THREE.Mesh(
      new THREE.BoxGeometry(0.054, 1.48, 0.054),
      materials.brushedAluminum
    );
    upperLeg.position.y = 2.04;
    upperLeg.castShadow = true;
    upperLeg.receiveShadow = true;

    // Telescoping lock collar & pull-pin ring at Y=1.32
    const lockCollar = new THREE.Mesh(
      new THREE.BoxGeometry(0.068, 0.065, 0.068),
      materials.darkSteelHardware
    );
    lockCollar.position.y = 1.32;

    // Upper truss slider bracket at Y=2.46 & corner crown cap at Y=2.76
    const sliderBracket = new THREE.Mesh(
      new THREE.BoxGeometry(0.072, 0.08, 0.072),
      materials.darkSteelHardware
    );
    sliderBracket.position.y = 2.46;

    const topCap = new THREE.Mesh(
      new THREE.BoxGeometry(0.074, 0.06, 0.074),
      materials.darkSteelHardware
    );
    topCap.position.y = eaveY;

    // Heavy galvanized steel baseplate (sits flush at carpet/turf level)
    const basePlate = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.014, 0.22),
      materials.galvanizedSteel
    );
    basePlate.position.y = 0.032;
    basePlate.receiveShadow = true;

    // 4 corner bolt heads on baseplate
    [
      [-0.075, -0.075],
      [0.075, -0.075],
      [-0.075, 0.075],
      [0.075, 0.075]
    ].forEach(([bx, bz]) => {
      const bolt = new THREE.Mesh(
        new THREE.CylinderGeometry(0.01, 0.01, 0.012, 6),
        materials.darkSteelHardware
      );
      bolt.position.set(bx, 0.043, bz);
      legGroup.add(bolt);
    });

    // Authentic 2-part canvas sandbag weight strapped around base of every corner leg
    const sandbag = createSandbagWeight(materials.sandbagCanvas, materials.sandbagStrap);
    sandbag.position.y = 0.036;
    sandbag.rotation.y = Math.atan2(px, pz);
    legGroup.add(lowerLeg, upperLeg, lockCollar, sliderBracket, topCap, basePlate, sandbag);

    // Subtle velcro canopy strap near top of each leg
    const velcro = new THREE.Mesh(new THREE.BoxGeometry(0.064, 0.04, 0.064), materials.sandbagStrap);
    velcro.position.y = 2.66;
    legGroup.add(velcro);

    boothGroup.add(legGroup);

    // Outdoor wind-anchoring guy rope & steel ground stake at outer diagonal
    const sx = Math.sign(px);
    const sz = Math.sign(pz);
    const ropeTop = new THREE.Vector3(px, eaveY - 0.04, pz);
    const stakePos = new THREE.Vector3(px + sx * 0.65, 0.02, pz + sz * 0.55);
    const guyRope = createStrut(ropeTop, stakePos, 0.006, 0.006, materials.guyRopeMat);
    guyRope.castShadow = false;
    const stake = new THREE.Mesh(
      new THREE.CylinderGeometry(0.01, 0.007, 0.16, 6),
      materials.galvanizedSteel
    );
    stake.position.set(stakePos.x, 0.06, stakePos.z);
    stake.rotation.z = -sx * 0.25;
    boothGroup.add(guyRope, stake);
  });

  // Rear center support post (structural realism behind 5m wide backdrop)
  const rearCenterPost = new THREE.Mesh(
    new THREE.BoxGeometry(0.046, eaveY, 0.046),
    materials.galvanizedSteel
  );
  rearCenterPost.position.set(0, eaveY / 2, -postZ);
  rearCenterPost.castShadow = true;
  boothGroup.add(rearCenterPost);

  // Scissor Cross-Brace Eave Trusses (authentic folding event tent X-bars!)
  function addScissorTrussSpan(pStart, pEnd, bays, yBottom, yTop) {
    const spanVec = new THREE.Vector3().subVectors(pEnd, pStart);
    for (let i = 0; i < bays; i++) {
      const t0 = i / bays;
      const t1 = (i + 1) / bays;
      const aBot = pStart.clone().addScaledVector(spanVec, t0);
      aBot.y = yBottom;
      const aTop = aBot.clone();
      aTop.y = yTop;
      const bBot = pStart.clone().addScaledVector(spanVec, t1);
      bBot.y = yBottom;
      const bTop = bBot.clone();
      bTop.y = yTop;

      // Crossed X-bars
      boothGroup.add(createStrut(aBot, bTop, 0.018, 0.028, materials.brushedAluminum));
      boothGroup.add(createStrut(aTop, bBot, 0.018, 0.028, materials.brushedAluminum));

      // Center scissor pivot rivet
      const mid = aBot.clone().add(bTop).multiplyScalar(0.5);
      const rivet = new THREE.Mesh(
        new THREE.CylinderGeometry(0.014, 0.014, 0.036, 8),
        materials.darkSteelHardware
      );
      rivet.position.copy(mid);
      rivet.rotation.x = Math.abs(spanVec.x) > Math.abs(spanVec.z) ? Math.PI / 2 : 0;
      rivet.rotation.z = Math.abs(spanVec.z) > Math.abs(spanVec.x) ? Math.PI / 2 : 0;
      boothGroup.add(rivet);
    }
    // Top & bottom light perimeter rail
    const topA = pStart.clone();
    topA.y = yTop;
    const topB = pEnd.clone();
    topB.y = yTop;
    boothGroup.add(createStrut(topA, topB, 0.026, 0.026, materials.brushedAluminum));
  }

  addScissorTrussSpan(new THREE.Vector3(-postX, 0, postZ), new THREE.Vector3(postX, 0, postZ), 4, 2.46, eaveY);
  addScissorTrussSpan(new THREE.Vector3(-postX, 0, -postZ), new THREE.Vector3(postX, 0, -postZ), 4, 2.46, eaveY);
  addScissorTrussSpan(new THREE.Vector3(-postX, 0, -postZ), new THREE.Vector3(-postX, 0, postZ), 2, 2.46, eaveY);
  addScissorTrussSpan(new THREE.Vector3(postX, 0, -postZ), new THREE.Vector3(postX, 0, postZ), 2, 2.46, eaveY);

  // Interior Roof Truss Rafters + Central Steel Ridge Beam (visible when "Mở mái" is toggled!)
  const ridgeLeft = new THREE.Vector3(-postX, ridgeY - 0.04, 0);
  const ridgeRight = new THREE.Vector3(postX, ridgeY - 0.04, 0);
  boothGroup.add(createStrut(ridgeLeft, ridgeRight, 0.038, 0.038, materials.brushedAluminum));

  // Diagonal rafters from all 4 corners + center bay to the ridge beam
  [-postX, 0, postX].forEach((rx) => {
    const ridgePt = new THREE.Vector3(rx, ridgeY - 0.04, 0);
    boothGroup.add(createStrut(new THREE.Vector3(rx, eaveY, postZ), ridgePt, 0.026, 0.026, materials.brushedAluminum));
    boothGroup.add(createStrut(new THREE.Vector3(rx, eaveY, -postZ), ridgePt, 0.026, 0.026, materials.brushedAluminum));

    // Horizontal collar tie & king-post strut inside gable trusses
    const tieA = new THREE.Vector3(rx, eaveY, postZ);
    const tieB = new THREE.Vector3(rx, eaveY, -postZ);
    boothGroup.add(createStrut(tieA, tieB, 0.02, 0.02, materials.galvanizedSteel));
    const kingPost = createStrut(
      new THREE.Vector3(rx, eaveY, 0),
      ridgePt,
      0.024,
      0.024,
      materials.galvanizedSteel
    );
    boothGroup.add(kingPost);
  });

  // =========================================================
  // 4. TENSIONED WHITE PVC PITCHED CANOPY & SIDE VALANCES (TOGGLEABLE roofGroup)
  // =========================================================
  const slopeRise = ridgeY - eaveY; // 0.84m
  const slopeRun = hd + 0.04; // 1.54m — tucks cleanly behind front CNC fascia parapet (Z = 1.578)
  const slopeLen = Math.hypot(slopeRise, slopeRun);
  const slopeAngle = Math.atan2(slopeRise, slopeRun);

  const frontSlopeGeo = createTensionedRoofSlope(W + 0.14, slopeLen, 0.034);
  const frontSlope = new THREE.Mesh(frontSlopeGeo, materials.pvcCanopy);
  frontSlope.position.set(0, eaveY + slopeRise / 2 + 0.02, slopeRun / 2);
  frontSlope.rotation.x = slopeAngle;
  frontSlope.castShadow = true;
  frontSlope.receiveShadow = true;

  const backSlopeGeo = createTensionedRoofSlope(W + 0.14, slopeLen, 0.034);
  const backSlope = new THREE.Mesh(backSlopeGeo, materials.pvcCanopy);
  backSlope.position.set(0, eaveY + slopeRise / 2 + 0.02, -slopeRun / 2);
  backSlope.rotation.x = -slopeAngle;
  backSlope.castShadow = true;
  backSlope.receiveShadow = true;

  // Triangular white PVC gable end panels closing left & right roof triangles cleanly
  const gableShape = new THREE.Shape();
  gableShape.moveTo(-slopeRun, 0);
  gableShape.lineTo(slopeRun, 0);
  gableShape.lineTo(0, slopeRise + 0.02);
  gableShape.closePath();
  const gableGeo = new THREE.ShapeGeometry(gableShape);

  const leftGable = new THREE.Mesh(gableGeo, materials.pvcCanopy);
  leftGable.rotation.y = -Math.PI / 2;
  leftGable.position.set(-hw - 0.05, eaveY, 0);
  leftGable.castShadow = true;

  const rightGable = new THREE.Mesh(gableGeo, materials.pvcCanopy);
  rightGable.rotation.y = Math.PI / 2;
  rightGable.position.set(hw + 0.05, eaveY, 0);
  rightGable.castShadow = true;

  // Heat-welded PVC ridge seam cap + rafter seam ribs
  const ridgeCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.032, W + 0.16, 10),
    materials.pvcSeamTrim
  );
  ridgeCap.rotation.z = Math.PI / 2;
  ridgeCap.position.set(0, ridgeY + 0.025, 0);

  [-hw, 0, hw].forEach((rx) => {
    const seamF = createStrut(
      new THREE.Vector3(rx, eaveY + 0.02, slopeRun),
      new THREE.Vector3(rx, ridgeY + 0.025, 0),
      0.016,
      0.012,
      materials.pvcSeamTrim
    );
    const seamB = createStrut(
      new THREE.Vector3(rx, eaveY + 0.02, -slopeRun),
      new THREE.Vector3(rx, ridgeY + 0.025, 0),
      0.016,
      0.012,
      materials.pvcSeamTrim
    );
    roofGroup.add(seamF, seamB);
  });

  // Side Valance Banners hanging cleanly from the left & right roof eaves
  const sideValanceTex = trackTex(
    createCanvasTexture(
      1024,
      160,
      (ctx, w, h) => {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);

        // Cobalt diagonal bands at ends
        ctx.fillStyle = PALETTE.cobaltDeep;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(155, 0);
        ctx.lineTo(110, h);
        ctx.lineTo(0, h);
        ctx.closePath();
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(w, 0);
        ctx.lineTo(w - 155, 0);
        ctx.lineTo(w - 110, h);
        ctx.lineTo(w, h);
        ctx.closePath();
        ctx.fill();

        // Ice-cyan secondary diagonal stripe
        ctx.fillStyle = PALETTE.iceCyan;
        ctx.fillRect(0, h - 14, w, 14);
        ctx.fillStyle = PALETTE.goldStar;
        ctx.fillRect(0, 0, w, 6);

        ctx.fillStyle = PALETTE.cobaltDeep;
        ctx.font = '800 38px "Be Vietnam Pro", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('VNU-UET  •  UET S-TECH STATION', w / 2, h * 0.44);
        ctx.fillStyle = '#0284c7';
        ctx.font = '700 22px "Be Vietnam Pro", sans-serif';
        ctx.fillText('5SS  ×  RC  ×  uetX  ×  ACUET   |   S-CREATIVE ZONE 2027', w / 2, h * 0.74);
      },
      { srgb: true, anisotropy: 8 }
    )
  );
  const sideValanceFrontMat = trackMat(
    new THREE.MeshStandardMaterial({ map: sideValanceTex, roughness: 0.56, side: THREE.FrontSide })
  );
  const sideValanceBackMat = trackMat(
    new THREE.MeshStandardMaterial({ color: '#f3f7fc', roughness: 0.62, side: THREE.FrontSide })
  );

  // Two-sided valance panels (printed outside, clean matte white inside -> zero mirrored text bleed!)
  const leftValance = new THREE.Mesh(
    new THREE.BoxGeometry(0.014, 0.34, D + 0.14),
    [
      sideValanceBackMat, // +X (inner face)
      sideValanceFrontMat, // -X (outer face)
      materials.pvcSeamTrim,
      materials.pvcSeamTrim,
      materials.pvcSeamTrim,
      materials.pvcSeamTrim
    ]
  );
  leftValance.position.set(-hw - 0.055, eaveY - 0.14, 0);
  leftValance.castShadow = true;

  const rightValance = new THREE.Mesh(
    new THREE.BoxGeometry(0.014, 0.34, D + 0.14),
    [
      sideValanceFrontMat, // +X (outer face)
      sideValanceBackMat, // -X (inner face)
      materials.pvcSeamTrim,
      materials.pvcSeamTrim,
      materials.pvcSeamTrim,
      materials.pvcSeamTrim
    ]
  );
  rightValance.position.set(hw + 0.055, eaveY - 0.14, 0);
  rightValance.castShadow = true;

  const rearValance = new THREE.Mesh(
    new THREE.PlaneGeometry(W + 0.14, 0.32),
    materials.pvcCanopy
  );
  rearValance.rotation.y = Math.PI;
  rearValance.position.set(0, eaveY - 0.13, -hd - 0.055);

  roofGroup.add(frontSlope, backSlope, leftGable, rightGable, ridgeCap, leftValance, rightValance, rearValance);
  boothGroup.add(roofGroup);

  // =========================================================
  // 5. MULTI-LAYERED 3D CNC FOMEX / ALUMINUM FRONT ARCH FASCIA
  // =========================================================
  const archGroup = new THREE.Group();

  // Dynamic high-DPI fascia canvas texture (loads real UET & 5SS logos cleanly)
  const fasciaCanvas = document.createElement('canvas');
  fasciaCanvas.width = 2048;
  fasciaCanvas.height = 300;
  const fasciaCtx = fasciaCanvas.getContext('2d');
  const fasciaTex = trackTex(new THREE.CanvasTexture(fasciaCanvas));
  fasciaTex.colorSpace = THREE.SRGBColorSpace;
  fasciaTex.anisotropy = 8;

  let loadedUetLogo = null;
  let loaded5ssLogo = null;
  let loadedKeyVisual = null;
  let loaded5ssFlag = null;

  function drawFasciaArtwork() {
    const ctx = fasciaCtx;
    const w = fasciaCanvas.width;
    const h = fasciaCanvas.height;

    // 1. Crisp Ice-White architectural CNC base (matching 5ss-brand-keyvisual.jpg)
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#f3f8ff');
    bg.addColorStop(0.5, '#ffffff');
    bg.addColorStop(1, '#eef6ff');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle technical dot-matrix & hex pattern across white field
    ctx.fillStyle = 'rgba(19, 70, 168, 0.07)';
    for (let x = 220; x < w - 220; x += 28) {
      for (let y = 26; y < h - 26; y += 28) {
        ctx.beginPath();
        ctx.arc(x, y, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Left & Right diagonal cobalt + ice-cyan architectural bands
    ctx.fillStyle = PALETTE.cobaltDeep;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(310, 0);
    ctx.lineTo(235, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = 'rgba(41, 182, 246, 0.35)';
    ctx.beginPath();
    ctx.moveTo(310, 0);
    ctx.lineTo(368, 0);
    ctx.lineTo(293, h);
    ctx.lineTo(235, h);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = PALETTE.cobaltDeep;
    ctx.beginPath();
    ctx.moveTo(w, 0);
    ctx.lineTo(w - 310, 0);
    ctx.lineTo(w - 235, h);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = 'rgba(41, 182, 246, 0.35)';
    ctx.beginPath();
    ctx.moveTo(w - 310, 0);
    ctx.lineTo(w - 368, 0);
    ctx.lineTo(w - 293, h);
    ctx.lineTo(w - 235, h);
    ctx.closePath();
    ctx.fill();

    // Precision top & bottom accent lines (cobalt + ice-cyan + gold center notch)
    ctx.fillStyle = PALETTE.cobaltDeep;
    ctx.fillRect(0, 0, w, 10);
    ctx.fillStyle = PALETTE.iceCyan;
    ctx.fillRect(0, h - 10, w, 10);
    ctx.fillStyle = PALETTE.goldStar;
    ctx.fillRect(w / 2 - 220, 0, 440, 10);
    ctx.fillRect(w / 2 - 220, h - 10, 440, 10);

    // Subtle circuit trace hairlines flanking typography (logos are now physical 3D medallions proud on the front-most CNC layer!)
    ctx.strokeStyle = 'rgba(41, 182, 246, 0.55)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(395, 78);
    ctx.lineTo(475, 78);
    ctx.lineTo(500, 52);
    ctx.moveTo(w - 395, 78);
    ctx.lineTo(w - 475, 78);
    ctx.lineTo(w - 500, 52);
    ctx.stroke();

    // Center Monumental Typography (ultra-crisp outdoor legibility!)
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';

    // Top kicker
    ctx.fillStyle = '#0284c7';
    ctx.font = '700 22px "Be Vietnam Pro", sans-serif';
    ctx.fillText('TRƯỜNG ĐẠI HỌC CÔNG NGHỆ – ĐHQGHN   •   S-CREATIVE ZONE 2027', w / 2, 62);

    // Primary Title: UET S-TECH STATION
    ctx.font = '900 94px "Be Vietnam Pro", sans-serif';
    const partA = 'UET ';
    const partB = 'S-TECH ';
    const partC = 'STATION';
    const wA = ctx.measureText(partA).width;
    const wB = ctx.measureText(partB).width;
    const wC = ctx.measureText(partC).width;
    const startX = w / 2 - (wA + wB + wC) / 2;

    ctx.textAlign = 'left';
    ctx.fillStyle = PALETTE.cobaltDeep;
    ctx.fillText(partA, startX, 166);
    ctx.fillStyle = '#0284c7';
    ctx.fillText(partB, startX + wA, 166);
    ctx.fillStyle = PALETTE.cobaltDeep;
    ctx.fillText(partC, startX + wA + wB, 166);

    // Coalition + Slogan Pill Strip
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.cobaltDeep;
    ctx.beginPath();
    ctx.roundRect(w / 2 - 470, 198, 940, 56, 28);
    ctx.fill();

    // Gold stars flanking coalition bar
    ctx.fillStyle = PALETTE.goldBright;
    drawCanvasStar(ctx, w / 2 - 432, 226, 14, 6, 5);
    ctx.fill();
    drawCanvasStar(ctx, w / 2 + 432, 226, 14, 6, 5);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = '800 26px "Be Vietnam Pro", sans-serif';
    ctx.fillText('5SS  ×  RC  ×  uetX  ×  ACUET   |   ONE UET FOR THE FUTURE', w / 2, 235);

    fasciaTex.needsUpdate = true;
  }

  drawFasciaArtwork();

  // Main CNC aluminum-composite fascia board (mounted proud of eave truss on steel standoffs -> zero roof clip)
  // Front face (+Z) is printed fascia; back face (-Z) is clean opaque matte silver-white aluminum backing.
  const fasciaZ = 1.6;
  const fasciaFrontMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: fasciaTex,
      roughness: 0.36,
      metalness: 0.06,
      side: THREE.FrontSide
    })
  );
  const fasciaBackMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#edf3fa',
      roughness: 0.52,
      metalness: 0.14,
      side: THREE.FrontSide
    })
  );
  const fasciaBoard = new THREE.Mesh(
    new THREE.BoxGeometry(5.02, 0.68, 0.044),
    [
      materials.brushedAluminum,
      materials.brushedAluminum,
      materials.fomexCobalt,
      materials.fomexCobalt,
      fasciaFrontMat,
      fasciaBackMat
    ]
  );
  fasciaBoard.position.set(0, 3.02, fasciaZ);
  fasciaBoard.castShadow = true;
  fasciaBoard.receiveShadow = true;
  archGroup.add(fasciaBoard);

  // Layer 2: Physical 3D Beveled CNC Diagonal Accent Planes on Left & Right Flanks
  function createDiagonalWingPlane(isRight) {
    const s = isRight ? 1 : -1;
    const shape = new THREE.Shape();
    shape.moveTo(0, -0.35);
    shape.lineTo(s * 0.48, -0.35);
    shape.lineTo(s * 0.34, 0.35);
    shape.lineTo(-s * 0.12, 0.35);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.02,
      bevelEnabled: true,
      bevelThickness: 0.006,
      bevelSize: 0.006,
      bevelSegments: 2
    });
    return geo;
  }

  [-1, 1].forEach((dir) => {
    const cobaltWing = new THREE.Mesh(createDiagonalWingPlane(dir > 0), materials.fomexCobalt);
    cobaltWing.position.set(dir * 2.02, 3.02, fasciaZ + 0.018);
    cobaltWing.castShadow = true;

    const cyanAccentBar = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 0.72, 0.026),
      materials.fomexCyan
    );
    cyanAccentBar.position.set(dir * 1.72, 3.02, fasciaZ + 0.026);
    cyanAccentBar.rotation.z = dir * 0.2;
    cyanAccentBar.castShadow = true;

    // Real rear galvanized C-clamp standoff brackets securing fascia back to front truss (Z = 1.46..1.58)
    const clampOuter = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.14, 0.16), materials.darkSteelHardware);
    clampOuter.position.set(dir * 2.25, 2.77, 1.52);
    const clampInner = clampOuter.clone();
    clampInner.position.set(dir * 0.85, 2.77, 1.52);

    archGroup.add(cobaltWing, cyanAccentBar, clampOuter, clampInner);
  });

  // Layer 2B: Physical 3D Circular Logo Medallions mounted PROUD on the front-most CNC layer (100% unclipped!)
  const makeLogoMedallion = (xPos, rimColor, fallbackLabel) => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    const tex = trackTex(new THREE.CanvasTexture(canvas));
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;

    const paint = (img) => {
      ctx.clearRect(0, 0, 512, 512);
      ctx.beginPath();
      ctx.arc(256, 256, 250, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.save();
      ctx.beginPath();
      ctx.arc(256, 256, 232, 0, Math.PI * 2);
      ctx.clip();
      if (img) {
        const pad = fallbackLabel === 'UET' ? 24 : 0;
        ctx.drawImage(img, pad, pad, 512 - pad * 2, 512 - pad * 2);
      } else {
        ctx.fillStyle = PALETTE.cobaltDeep;
        ctx.font = '900 140px "Be Vietnam Pro", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(fallbackLabel, 256, 262);
      }
      ctx.restore();
      ctx.beginPath();
      ctx.arc(256, 256, 244, 0, Math.PI * 2);
      ctx.lineWidth = 16;
      ctx.strokeStyle = rimColor;
      ctx.stroke();
      tex.needsUpdate = true;
    };
    paint(null);

    const medallionGroup = new THREE.Group();
    medallionGroup.position.set(xPos, 3.02, fasciaZ + 0.048);

    const discGeo = new THREE.CylinderGeometry(0.228, 0.228, 0.018, 36);
    discGeo.rotateX(Math.PI / 2);
    const rimMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: rimColor,
        metalness: rimColor === PALETTE.goldStar ? 0.78 : 0.22,
        roughness: 0.28
      })
    );
    const discBody = new THREE.Mesh(discGeo, rimMat);
    discBody.castShadow = true;

    // CircleGeometry lies natively in XY facing +Z with upright non-rotated UVs
    const faceMat = trackMat(
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.26, metalness: 0.04 })
    );
    const frontFace = new THREE.Mesh(new THREE.CircleGeometry(0.224, 36), faceMat);
    frontFace.position.z = 0.0105;

    medallionGroup.add(discBody, frontFace);
    archGroup.add(medallionGroup);
    return paint;
  };

  const paintUetMedallion = makeLogoMedallion(-2.14, PALETTE.iceCyan, 'UET');
  const paint5ssMedallion = makeLogoMedallion(2.14, PALETTE.goldStar, '5SS');

  // Layer 3: Sculpted Brushed-Gold 5-Point Star Crown raised cleanly on a pedestal mount above the top rail
  const crownPedestal = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.085, 0.036),
    materials.fomexCobalt
  );
  crownPedestal.position.set(0, 3.395, fasciaZ + 0.012);
  crownPedestal.castShadow = true;
  archGroup.add(crownPedestal);

  const crownStarGeo = new THREE.ExtrudeGeometry(createStarShape(0.235, 0.098, 5), {
    depth: 0.038,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.013,
    bevelSegments: 3
  });
  crownStarGeo.center();
  const crownStar = new THREE.Mesh(crownStarGeo, materials.goldMetallic);
  crownStar.position.set(0, 3.605, fasciaZ + 0.032);
  crownStar.castShadow = true;
  archGroup.add(crownStar);

  // Sleek beveled white + ice-cyan geometric aerodynamic wing blades flanking the crown star cleanly above fascia
  [-1, 1].forEach((dir) => {
    const wingShape = new THREE.Shape();
    wingShape.moveTo(0, -0.05);
    wingShape.lineTo(dir * 0.56, 0.045);
    wingShape.lineTo(dir * 0.44, 0.11);
    wingShape.lineTo(0, 0.045);
    wingShape.closePath();

    const wingGeo = new THREE.ExtrudeGeometry(wingShape, {
      depth: 0.02,
      bevelEnabled: true,
      bevelThickness: 0.006,
      bevelSize: 0.006,
      bevelSegments: 2
    });
    const wingUpper = new THREE.Mesh(wingGeo, materials.fomexWhite);
    wingUpper.position.set(dir * 0.2, 3.55, fasciaZ + 0.014);
    wingUpper.castShadow = true;

    const wingLower = new THREE.Mesh(wingGeo, materials.fomexCyan);
    wingLower.position.set(dir * 0.23, 3.475, fasciaZ + 0.026);
    wingLower.scale.set(0.76, 0.72, 1);
    wingLower.castShadow = true;

    archGroup.add(wingUpper, wingLower);
  });

  boothGroup.add(archGroup);

  // =========================================================
  // 6. HIGH-RES MATTE HIFLEX BACKDROP WALL + CIRCUIT TREE + CLUB FLAGS
  // =========================================================
  const backdropCanvas = document.createElement('canvas');
  backdropCanvas.width = 2048;
  backdropCanvas.height = 1152;
  const backdropCtx = backdropCanvas.getContext('2d');
  const backdropTex = trackTex(new THREE.CanvasTexture(backdropCanvas));
  backdropTex.colorSpace = THREE.SRGBColorSpace;
  backdropTex.anisotropy = 8;

  function drawBackdropArtwork() {
    const ctx = backdropCtx;
    const w = backdropCanvas.width;
    const h = backdropCanvas.height;

    // 1. Base crisp white + key visual blend
    ctx.fillStyle = '#f6faff';
    ctx.fillRect(0, 0, w, h);

    if (loadedKeyVisual) {
      // Draw subtle full-bleed keyvisual background for authentic hex grid & diagonal blue planes
      ctx.save();
      ctx.globalAlpha = 0.42;
      ctx.drawImage(loadedKeyVisual, 0, 0, w, h);
      ctx.restore();

      // Soft radial white clear veil in center so the Circuit Tree & typography stay razor sharp
      const veil = ctx.createRadialGradient(w / 2, h * 0.48, 120, w / 2, h * 0.48, w * 0.44);
      veil.addColorStop(0, 'rgba(248, 251, 255, 0.92)');
      veil.addColorStop(0.65, 'rgba(248, 251, 255, 0.65)');
      veil.addColorStop(1, 'rgba(248, 251, 255, 0.15)');
      ctx.fillStyle = veil;
      ctx.fillRect(0, 0, w, h);
    } else {
      // Crisp geometric fallback while image loads
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, '#eef5ff');
      g.addColorStop(0.5, '#ffffff');
      g.addColorStop(1, '#e6f2ff');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }

    // 2. Signature Diagonal Blue/Cyan Corner Accents (5ss-brand-keyvisual.jpg)
    ctx.fillStyle = 'rgba(10, 47, 122, 0.14)';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(440, 0);
    ctx.lineTo(0, 390);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = 'rgba(41, 182, 246, 0.22)';
    ctx.beginPath();
    ctx.moveTo(440, 0);
    ctx.lineTo(520, 0);
    ctx.lineTo(0, 465);
    ctx.lineTo(0, 390);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = 'rgba(10, 47, 122, 0.14)';
    ctx.beginPath();
    ctx.moveTo(w, h);
    ctx.lineTo(w - 440, h);
    ctx.lineTo(w, h - 390);
    ctx.closePath();
    ctx.fill();

    // Precision inner blueprint frame
    ctx.strokeStyle = 'rgba(10, 47, 122, 0.35)';
    ctx.lineWidth = 4;
    ctx.strokeRect(42, 42, w - 84, h - 84);

    // 3. Top Header Banner inside Backdrop
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = PALETTE.cobaltDeep;
    ctx.font = '800 32px "Be Vietnam Pro", sans-serif';
    ctx.fillText('—  5SS  ×  RC  ×  uetX  ×  ACUET   |   VNU-UET  —', w / 2, 102);

    ctx.fillStyle = '#0284c7';
    ctx.font = '900 54px "Be Vietnam Pro", sans-serif';
    ctx.fillText('CÂY CÔNG NGHỆ 5 TỐT  •  TECH FOR GOOD', w / 2, 166);

    // Small UET & 5SS logos in top corners of backdrop
    if (loadedUetLogo) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(145, 138, 62, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = PALETTE.iceCyan;
      ctx.stroke();
      ctx.clip();
      ctx.drawImage(loadedUetLogo, 93, 86, 104, 104);
      ctx.restore();
    }
    if (loaded5ssLogo) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(w - 145, 138, 62, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = PALETTE.goldStar;
      ctx.stroke();
      ctx.clip();
      ctx.drawImage(loaded5ssLogo, w - 207, 76, 124, 124);
      ctx.restore();
    }

    // 4. Central CIRCUIT TREE Graphic Zone (matches BOOTH_ANCHORS.zones.circuitTreeWall)
    // Backdrop covers X[-2.44..+2.44] (4.88m), Y[0.025..2.745] (2.72m).
    // Center X = 0 -> canvas w/2 = 1024; Y = 1.48 -> canvas y ≈ 535.
    const cx = w / 2;
    const treeBaseY = h - 195;
    const treeTopY = 275;

    // Soft halo ring behind Circuit Tree (echoing 5ss-brand-keyvisual.jpg central medallion)
    ctx.save();
    ctx.strokeStyle = 'rgba(41, 182, 246, 0.34)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(cx, 530, 265, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([14, 10]);
    ctx.strokeStyle = 'rgba(10, 47, 122, 0.25)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, 530, 296, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // Circuit Tree PCB Trunk & Branches
    ctx.save();
    ctx.strokeStyle = PALETTE.cobaltDeep;
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(cx, treeBaseY);
    ctx.lineTo(cx, treeTopY + 70);
    ctx.stroke();

    // Parallel ice-cyan trace lines
    ctx.strokeStyle = PALETTE.iceCyan;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(cx - 18, treeBaseY - 10);
    ctx.lineTo(cx - 18, 570);
    ctx.moveTo(cx + 18, treeBaseY - 10);
    ctx.lineTo(cx + 18, 570);
    ctx.stroke();

    // 6 symmetric PCB-angle branches (left & right)
    const branches = [
      // Left branches
      [
        [cx, 720],
        [cx - 125, 610],
        [cx - 280, 610]
      ],
      [
        [cx, 600],
        [cx - 140, 480],
        [cx - 315, 480]
      ],
      [
        [cx, 480],
        [cx - 110, 365],
        [cx - 220, 365]
      ],
      // Right branches
      [
        [cx, 720],
        [cx + 125, 610],
        [cx + 280, 610]
      ],
      [
        [cx, 600],
        [cx + 140, 480],
        [cx + 315, 480]
      ],
      [
        [cx, 480],
        [cx + 110, 365],
        [cx + 220, 365]
      ]
    ];

    branches.forEach((pts, idx) => {
      ctx.strokeStyle = idx % 2 === 0 ? PALETTE.cobaltDeep : '#0284c7';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      ctx.lineTo(pts[1][0], pts[1][1]);
      ctx.lineTo(pts[2][0], pts[2][1]);
      ctx.stroke();

      // PCB Solder pad node at branch tips
      const tip = pts[2];
      ctx.beginPath();
      ctx.arc(tip[0], tip[1], 14, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = idx % 3 === 0 ? PALETTE.goldStar : PALETTE.iceCyan;
      ctx.stroke();
    });

    // Gold 5-Point Star Crown at top of Circuit Tree
    ctx.fillStyle = PALETTE.goldStar;
    drawCanvasStar(ctx, cx, treeTopY + 32, 42, 18, 5);
    ctx.fill();
    ctx.restore();

    // 5. Left & Right Information Side Panels on Backdrop
    const drawSideInfoBlock = (bx, title, lines) => {
      ctx.save();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.beginPath();
      ctx.roundRect(bx, 680, 420, 260, 18);
      ctx.fill();
      ctx.strokeStyle = 'rgba(10, 47, 122, 0.28)';
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.fillStyle = PALETTE.cobaltDeep;
      ctx.fillRect(bx, 680, 420, 48);
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 22px "Be Vietnam Pro", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(title, bx + 210, 706);

      ctx.fillStyle = '#1e293b';
      ctx.font = '600 20px "Be Vietnam Pro", sans-serif';
      ctx.textAlign = 'left';
      lines.forEach((ln, i) => {
        ctx.fillText(`•  ${ln}`, bx + 26, 766 + i * 42);
      });
      ctx.restore();
    };

    drawSideInfoBlock(95, 'TRẠM 1 • HỌC TẬP TỐT', [
      'Micromouse AI Maze (uetX)',
      'Mô hình UAV / Drone (ACUET)',
      'Sáng tạo Công nghệ ĐHQGHN'
    ]);
    drawSideInfoBlock(w - 515, 'TRẠM 2 & 3 • 5SS UET', [
      'Khéo tay Steady-Hand LED đỏ',
      'Hộ chiếu 5 Sao • 8 Ngôn ngữ',
      'Quét QR Vote — Nhận quà ngay'
    ]);

    // 6. Bottom 5-Good Criteria Strip
    ctx.fillStyle = PALETTE.cobaltDeep;
    ctx.fillRect(42, h - 122, w - 84, 76);
    ctx.fillStyle = PALETTE.goldBright;
    ctx.font = '800 26px "Be Vietnam Pro", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      '★  ĐẠO ĐỨC TỐT   •   HỌC TẬP TỐT   •   THỂ LỰC TỐT   •   TÌNH NGUYỆN TỐT   •   HỘI NHẬP TỐT  ★',
      w / 2,
      h - 84
    );

    backdropTex.needsUpdate = true;
  }

  drawBackdropArtwork();

  // Load real brand assets asynchronously and repaint backdrop & fascia once ready
  const loadBrandImage = (url, cb) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => cb(img);
    img.src = url;
  };

  loadBrandImage('./assets/uet-logo.png', (img) => {
    loadedUetLogo = img;
    paintUetMedallion(img);
    drawFasciaArtwork();
    drawBackdropArtwork();
  });
  loadBrandImage('./assets/5ss-logo.jpg', (img) => {
    loaded5ssLogo = img;
    paint5ssMedallion(img);
    drawFasciaArtwork();
    drawBackdropArtwork();
  });
  loadBrandImage('./assets/5ss-brand-keyvisual.jpg', (img) => {
    loadedKeyVisual = img;
    drawBackdropArtwork();
  });

  // Main Backdrop Matte Hiflex Panel (front face sits at exact Z = -1.420)
  const backdropPanel = new THREE.Mesh(
    new THREE.BoxGeometry(4.86, 2.7, 0.036),
    [
      materials.galvanizedSteel,
      materials.galvanizedSteel,
      materials.galvanizedSteel,
      materials.galvanizedSteel,
      trackMat(
        new THREE.MeshStandardMaterial({
          map: backdropTex,
          roughness: 0.78, // Matte Hiflex / PP print — zero plastic glare
          metalness: 0.02
        })
      ),
      materials.matteWhite
    ]
  );
  backdropPanel.position.set(0, 1.385, -1.438); // front face = -1.438 + 0.018 = -1.420!
  backdropPanel.receiveShadow = true;
  boothGroup.add(backdropPanel);

  // Real perimeter aluminum backdrop frame rails & grommet ties
  const bdFrameTop = new THREE.Mesh(new THREE.BoxGeometry(4.92, 0.032, 0.045), materials.galvanizedSteel);
  bdFrameTop.position.set(0, 2.74, -1.44);
  const bdFrameBot = bdFrameTop.clone();
  bdFrameBot.position.set(0, 0.038, -1.44);
  boothGroup.add(bdFrameTop, bdFrameBot);

  // Mounted Club Flags on Upper Backdrop Flanks (X = ±1.82 so central Circuit Tree is 100% clear!)
  const flag5ssCanvas = document.createElement('canvas');
  flag5ssCanvas.width = 512;
  flag5ssCanvas.height = 340;
  const flag5ssCtx = flag5ssCanvas.getContext('2d');
  const flag5ssTex = trackTex(new THREE.CanvasTexture(flag5ssCanvas));
  flag5ssTex.colorSpace = THREE.SRGBColorSpace;
  flag5ssTex.anisotropy = 8;

  const paint5ssFlag = (img) => {
    const ctx = flag5ssCtx;
    const w = flag5ssCanvas.width;
    const h = flag5ssCanvas.height;
    if (img) {
      ctx.drawImage(img, 0, 0, w, h);
    } else {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = PALETTE.cobaltDeep;
      ctx.lineWidth = 12;
      ctx.strokeRect(8, 8, w - 16, h - 16);
      ctx.fillStyle = PALETTE.cobaltDeep;
      ctx.font = '900 52px "Be Vietnam Pro", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('5SS UET', w / 2, h / 2);
    }
    flag5ssTex.needsUpdate = true;
  };
  paint5ssFlag(null);
  loadBrandImage('./assets/5ss-flag.png', (img) => {
    loaded5ssFlag = img;
    paint5ssFlag(loaded5ssFlag);
  });

  const flagRcTex = trackTex(
    createCanvasTexture(
      512,
      340,
      (ctx, w, h) => {
        ctx.fillStyle = '#0c234d';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = PALETTE.goldBright;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(w * 0.44, 0);
        ctx.lineTo(w * 0.3, h);
        ctx.lineTo(0, h);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = PALETTE.iceCyan;
        ctx.lineWidth = 10;
        ctx.strokeRect(8, 8, w - 16, h - 16);

        ctx.fillStyle = '#0c234d';
        ctx.font = '900 66px "Be Vietnam Pro", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('RC', w * 0.19, h / 2);

        ctx.fillStyle = '#ffffff';
        ctx.font = '800 38px "Be Vietnam Pro", sans-serif';
        ctx.fillText('ROBOTICS', w * 0.68, h * 0.38);
        ctx.fillStyle = '#7dd3fc';
        ctx.font = '700 24px "Be Vietnam Pro", sans-serif';
        ctx.fillText('VNU-UET CLUB', w * 0.68, h * 0.58);
      },
      { srgb: true, anisotropy: 8 }
    )
  );

  const leftWallFlag = createMountedWallFlag({
    poleLen: 0.92,
    flagW: 0.66,
    flagH: 0.44,
    texture: flag5ssTex,
    side: 'right',
    aluminumMat: materials.brushedAluminum,
    goldMat: materials.goldMetallic
  });
  leftWallFlag.group.position.set(-2.18, 1.56, -1.39);
  leftWallFlag.group.rotation.z = -0.26;
  leftWallFlag.group.rotation.x = 0.16;
  boothGroup.add(leftWallFlag.group);
  animatedFlags.push({ obj: leftWallFlag.clothPivot, phase: 0.2, amp: 0.065 });

  const rightWallFlag = createMountedWallFlag({
    poleLen: 0.92,
    flagW: 0.66,
    flagH: 0.44,
    texture: flagRcTex,
    side: 'left',
    aluminumMat: materials.brushedAluminum,
    goldMat: materials.goldMetallic
  });
  rightWallFlag.group.position.set(2.18, 1.56, -1.39);
  rightWallFlag.group.rotation.z = 0.26;
  rightWallFlag.group.rotation.x = 0.16;
  boothGroup.add(rightWallFlag.group);
  animatedFlags.push({ obj: rightWallFlag.clothPivot, phase: 2.1, amp: 0.065 });

  // Crisp White & Ice-Cyan Side Wind-Shade Half-Panels (provides shade for Station 1 & 2!)
  const sideCurtainTex = trackTex(
    createCanvasTexture(
      512,
      768,
      (ctx, w, h) => {
        ctx.fillStyle = '#f6faff';
        ctx.fillRect(0, 0, w, h);

        // Diagonal cobalt/cyan band at bottom
        ctx.fillStyle = 'rgba(10, 47, 122, 0.12)';
        ctx.beginPath();
        ctx.moveTo(0, h * 0.72);
        ctx.lineTo(w, h * 0.54);
        ctx.lineTo(w, h);
        ctx.lineTo(0, h);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = 'rgba(41, 182, 246, 0.24)';
        ctx.beginPath();
        ctx.moveTo(0, h * 0.72);
        ctx.lineTo(w, h * 0.54);
        ctx.lineTo(w, h * 0.59);
        ctx.lineTo(0, h * 0.77);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = 'rgba(10, 47, 122, 0.25)';
        ctx.lineWidth = 4;
        ctx.strokeRect(18, 18, w - 36, h - 36);
      },
      { srgb: true, anisotropy: 4 }
    )
  );
  const sideCurtainMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: sideCurtainTex,
      roughness: 0.8,
      metalness: 0.02,
      side: THREE.DoubleSide
    })
  );

  const leftSideCurtain = new THREE.Mesh(new THREE.BoxGeometry(0.024, 2.58, 1.15), sideCurtainMat);
  leftSideCurtain.position.set(-postX, 1.33, -0.88);
  leftSideCurtain.castShadow = true;
  leftSideCurtain.receiveShadow = true;

  const rightSideCurtain = leftSideCurtain.clone();
  rightSideCurtain.position.x = postX;
  boothGroup.add(leftSideCurtain, rightSideCurtain);

  // =========================================================
  // 7. REALISTIC DRAPED FOLDING BANQUET TABLES (EXACT CONTRACT COORDINATES)
  // =========================================================
  const tSpec = BOOTH_ANCHORS.tables;
  const baseY = BOOTH_ANCHORS.carpetTopY;
  const topY = BOOTH_ANCHORS.tableTopY;

  const runnerSt1 = trackTex(createTableRunnerTexture('TRẠM 1 • uetX × ACUET', 'HỌC TẬP TỐT', '#29b6f6'));
  const runnerSt2 = trackTex(createTableRunnerTexture('TRẠM 2 • 5SS UET', 'THỂ LỰC • STEADY HAND', '#f5b700'));
  const runnerSt3 = trackTex(createTableRunnerTexture('TRẠM 3 • 5SS UET', 'HỘI NHẬP TỐT', '#38bdf8'));
  const runnerSt4 = trackTex(createTableRunnerTexture('TRẠM 4 • RC × 5SS', 'ROBOT PHÂN LOẠI RÁC', '#22c55e'));
  const runnerSt5 = trackTex(createTableRunnerTexture('TRẠM 5 • 5SS × RC', 'ĐỔI QUÀ & VOTE', '#f5b700'));

  const tableConfigs = [
    { key: 'station1', clothMat: materials.tableclothCobalt, runnerTex: runnerSt1, shrinkD: 0.0 },
    { key: 'station2', clothMat: materials.tableclothCobalt, runnerTex: runnerSt2, shrinkD: 0.02 },
    { key: 'station3', clothMat: materials.tableclothCobalt, runnerTex: runnerSt3, shrinkD: 0.02 },
    { key: 'station4', clothMat: materials.tableclothCobalt, runnerTex: runnerSt4, shrinkD: 0.0 },
    { key: 'station5', clothMat: materials.tableclothCobalt, runnerTex: runnerSt5, shrinkD: 0.0 }
  ];

  tableConfigs.forEach(({ key, clothMat, runnerTex, shrinkD }) => {
    const a = tSpec[key];
    const table = createDrapedTable({
      width: a.width,
      depth: a.depth - shrinkD,
      baseY,
      topY,
      clothMat,
      runnerTex,
      facing: a.facing,
      steelMat: materials.galvanizedSteel,
      darkHardwareMat: materials.darkSteelHardware
    });
    table.position.set(a.x, 0, a.z);
    boothGroup.add(table);
  });

  function update(elapsed) {
    animatedFlags.forEach((f) => {
      f.obj.rotation.y = Math.sin(elapsed * 2.2 + f.phase) * f.amp;
    });
  }

  return {
    boothGroup,
    roofGroup,
    anchors: BOOTH_ANCHORS,
    update,
    dispose() {
      localTextures.forEach((t) => t.dispose());
      localMaterials.forEach((m) => m.dispose());
      leftWallFlag.clothMat.dispose();
      leftWallFlag.clothGeo.dispose();
      rightWallFlag.clothMat.dispose();
      rightWallFlag.clothGeo.dispose();
    }
  };
}
