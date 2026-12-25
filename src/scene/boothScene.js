import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  createCanvasTexture,
  createDaylightEnvMap,
  createMaterialLibrary,
  PALETTE
} from './materialLibrary.js';
import { createStadiumEnvironment } from './stadiumEnvironment.js';
import { createBoothArchitecture, BOOTH_ANCHORS } from './boothArchitecture.js';
import { createAllStationProps } from './stationProps.js';

/**
 * Clean architectural pill badge sprite for 3D CAD dimension callouts.
 */
function makeDimBadgeSprite(text) {
  const tex = createCanvasTexture(
    280,
    84,
    (ctx, w, h) => {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
      ctx.beginPath();
      ctx.roundRect(6, 10, w - 12, h - 20, 22);
      ctx.fill();
      ctx.strokeStyle = PALETTE.cobaltDeep;
      ctx.lineWidth = 4;
      ctx.stroke();

      ctx.fillStyle = PALETTE.cobaltDeep;
      ctx.font = '800 32px "Be Vietnam Pro", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, w / 2, h / 2 + 1);
    },
    { srgb: true, anisotropy: 4 }
  );
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: true });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(0.84, 0.25, 1);
  return sprite;
}

/**
 * Clean architectural numbered station pin sprite (White + Cobalt + Gold accent).
 */
function makeHotspotMarker(label, accentHex) {
  const tex = createCanvasTexture(
    144,
    144,
    (ctx, w, h) => {
      // Soft drop shadow ring
      ctx.beginPath();
      ctx.arc(w / 2, h / 2 + 4, 54, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(10, 47, 122, 0.22)';
      ctx.fill();

      // White architectural disc
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, 52, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();

      // Cobalt/accent outer ring
      ctx.lineWidth = 9;
      ctx.strokeStyle = accentHex;
      ctx.stroke();

      // Inner hairline gold accent
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, 41, 0, Math.PI * 2);
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = PALETTE.goldStar;
      ctx.stroke();

      // Crisp station digit
      ctx.fillStyle = PALETTE.cobaltDeep;
      ctx.font = '800 50px "Be Vietnam Pro", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, w / 2, h / 2 + 2);
    },
    { srgb: true, anisotropy: 4 }
  );
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(0.32, 0.32, 1);
  sprite.renderOrder = 12;
  return sprite;
}

/**
 * Create a flat architectural wayfinding chevron marker that lies flush on the floor.
 */
function createChevronGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0.12);
  shape.lineTo(0.11, -0.06);
  shape.lineTo(0.055, -0.09);
  shape.lineTo(0, 0.01);
  shape.lineTo(-0.055, -0.09);
  shape.lineTo(-0.11, -0.06);
  shape.closePath();
  const geo = new THREE.ShapeGeometry(shape);
  geo.rotateX(-Math.PI / 2);
  return geo;
}

export function initBoothScene({
  container,
  tooltipEl,
  fallbackEl,
  presets,
  onSelectPreset,
  onReady
}) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance'
    });
  } catch {
    if (fallbackEl) fallbackEl.style.display = 'block';
    return null;
  }

  const width = container.clientWidth || 800;
  const height = container.clientHeight || 480;
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#d8ebfb');
  scene.fog = new THREE.FogExp2('#ddebfa', 0.0082);

  // Procedural Outdoor Hanoi Sky PMREM Environment Map (crisp reflections on metal, gold, acrylic)
  let currentEnvRT = createDaylightEnvMap(renderer, 'morning');
  scene.environment = currentEnvRT.texture;
  scene.environmentIntensity = 0.85;

  const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 180);
  const initialPreset = presets?.overview || { pos: [5.4, 3.2, 6.6], target: [0, 1.45, 0.15] };
  camera.position.set(...initialPreset.pos);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.065;
  controls.enableZoom = false;
  controls.enablePan = true;
  controls.autoRotate = false;
  controls.autoRotateSpeed = 0.72;
  controls.maxPolarAngle = Math.PI / 2 - 0.035;
  controls.minPolarAngle = 0.1;
  controls.minDistance = 2.4;
  controls.maxDistance = 16.5;
  controls.target.set(...initialPreset.target);
  controls.update();

  // =========================================================
  // 1. OUTDOOR DAYTIME LIGHTING RIG (TUNED ZERO-ACNE SOFT SHADOWS)
  // =========================================================
  const hemiLight = new THREE.HemisphereLight('#dff0ff', '#53734f', 0.96);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight('#fff5e4', 2.65);
  sunLight.position.set(9.5, 11.5, 9.0);
  sunLight.target.position.set(0, 1.0, 0.2);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 1.5;
  sunLight.shadow.camera.far = 34;
  sunLight.shadow.camera.left = -6.8;
  sunLight.shadow.camera.right = 6.8;
  sunLight.shadow.camera.top = 6.8;
  sunLight.shadow.camera.bottom = -6.8;
  sunLight.shadow.bias = -0.00025;
  sunLight.shadow.normalBias = 0.025;
  sunLight.shadow.radius = 2.4;
  scene.add(sunLight);
  scene.add(sunLight.target);

  // Subtle cool sky bounce fill from opposite azimuth (no shadows)
  const skyFillLight = new THREE.DirectionalLight('#cbe5ff', 0.55);
  skyFillLight.position.set(-8.5, 6.5, -6.5);
  scene.add(skyFillLight);

  // Soft interior pavilion fill lights (OFF in daytime, gently active in sunset/night)
  const interiorLightCenter = new THREE.PointLight('#fff4db', 0, 8.0, 1.8);
  interiorLightCenter.position.set(0, 2.58, -0.15);
  const interiorLightLeft = new THREE.PointLight('#e0f2fe', 0, 6.5, 1.8);
  interiorLightLeft.position.set(-1.65, 2.52, 0.2);
  const interiorLightRight = new THREE.PointLight('#e0f2fe', 0, 6.5, 1.8);
  interiorLightRight.position.set(1.65, 2.52, 0.2);
  scene.add(interiorLightCenter, interiorLightLeft, interiorLightRight);

  // =========================================================
  // 2. MODULAR SCENE ASSEMBLY (MATERIALS + STADIUM + BOOTH + PROPS)
  // =========================================================
  const materials = createMaterialLibrary();
  const stadiumEnv = createStadiumEnvironment();
  scene.add(stadiumEnv.group);

  const boothArch = createBoothArchitecture(materials);
  scene.add(boothArch.boothGroup);

  // Integrate @props-artist's ultra-detailed Stations 1–5 physical props
  let stationProps = null;
  const propInteractables = [];
  try {
    stationProps = createAllStationProps(BOOTH_ANCHORS, materials);
    if (stationProps?.group) {
      boothArch.boothGroup.add(stationProps.group);
    }
    if (Array.isArray(stationProps?.interactables)) {
      propInteractables.push(...stationProps.interactables);
    }
  } catch (err) {
    console.error('[boothScene] Failed to initialize stationProps:', err);
  }

  // =========================================================
  // 3. DAYTIME / TIME-OF-DAY LIGHTING CONTROLLER
  // =========================================================
  let currentLightMode = 'morning';

  function setLightingMode(mode = 'morning') {
    const normalized = mode === 'day' ? 'morning' : mode;
    currentLightMode = normalized;
    stadiumEnv.setLightingMode(normalized);

    // Rebuild PMREM sky reflections for the chosen time of day
    const nextEnvRT = createDaylightEnvMap(renderer, normalized);
    scene.environment = nextEnvRT.texture;
    if (currentEnvRT) currentEnvRT.dispose();
    currentEnvRT = nextEnvRT;

    if (normalized === 'night') {
      scene.background.set('#0a1830');
      scene.fog = new THREE.FogExp2('#0d1d38', 0.014);
      scene.environmentIntensity = 0.45;
      hemiLight.color.set('#5b8ec9');
      hemiLight.groundColor.set('#142033');
      hemiLight.intensity = 0.52;
      sunLight.color.set('#a8ccff');
      sunLight.intensity = 1.15;
      sunLight.position.set(8.0, 12.0, 6.5);
      skyFillLight.color.set('#38bdf8');
      skyFillLight.intensity = 0.45;
      interiorLightCenter.intensity = 28;
      interiorLightLeft.intensity = 16;
      interiorLightRight.intensity = 16;
      renderer.toneMappingExposure = 1.1;
    } else if (normalized === 'sunset' || normalized === 'afternoon') {
      scene.background.set('#f2d6b3');
      scene.fog = new THREE.FogExp2('#ebd4ba', 0.0095);
      scene.environmentIntensity = 0.78;
      hemiLight.color.set('#ffe4c4');
      hemiLight.groundColor.set('#5d6146');
      hemiLight.intensity = 0.82;
      sunLight.color.set('#ffcf8c');
      sunLight.intensity = 2.6;
      sunLight.position.set(-11.5, 5.8, 8.5);
      skyFillLight.color.set('#93c5fd');
      skyFillLight.intensity = 0.62;
      interiorLightCenter.intensity = 10;
      interiorLightLeft.intensity = 5;
      interiorLightRight.intensity = 5;
      renderer.toneMappingExposure = 1.06;
    } else if (normalized === 'noon') {
      scene.background.set('#d5e9fc');
      scene.fog = new THREE.FogExp2('#dcecfc', 0.0075);
      scene.environmentIntensity = 0.92;
      hemiLight.color.set('#eef7ff');
      hemiLight.groundColor.set('#5c7c54');
      hemiLight.intensity = 1.05;
      sunLight.color.set('#ffffff');
      sunLight.intensity = 2.85;
      sunLight.position.set(3.2, 16.5, 5.2);
      skyFillLight.color.set('#bae6fd');
      skyFillLight.intensity = 0.48;
      interiorLightCenter.intensity = 0;
      interiorLightLeft.intensity = 0;
      interiorLightRight.intensity = 0;
      renderer.toneMappingExposure = 1.03;
    } else {
      // Default: 'morning' — Crisp 09:00 Hanoi outdoor festival daylight
      scene.background.set('#d8ebfb');
      scene.fog = new THREE.FogExp2('#ddebfa', 0.0082);
      scene.environmentIntensity = 0.85;
      hemiLight.color.set('#dff0ff');
      hemiLight.groundColor.set('#53734f');
      hemiLight.intensity = 0.96;
      sunLight.color.set('#fff5e4');
      sunLight.intensity = 2.65;
      sunLight.position.set(9.5, 11.5, 9.0);
      skyFillLight.color.set('#cbe5ff');
      skyFillLight.intensity = 0.55;
      interiorLightCenter.intensity = 0;
      interiorLightLeft.intensity = 0;
      interiorLightRight.intensity = 0;
      renderer.toneMappingExposure = 1.05;
    }
    sunLight.shadow.camera.updateProjectionMatrix();
  }

  // Apply crisp morning default immediately
  setLightingMode('morning');

  // =========================================================
  // 4. SUBTLE ARCHITECTURAL FLOOR WAYFINDING ARROWS (90s FLOW)
  // =========================================================
  const flowGroup = new THREE.Group();
  const flowPoints = [
    new THREE.Vector3(-1.35, 0.022, 2.95),
    new THREE.Vector3(-0.95, 0.028, 1.95),
    new THREE.Vector3(-1.02, 0.032, 0.55),
    new THREE.Vector3(-0.62, 0.032, -0.22),
    new THREE.Vector3(0.55, 0.032, -0.22),
    new THREE.Vector3(1.06, 0.032, 0.42),
    new THREE.Vector3(0.85, 0.032, 1.48),
    new THREE.Vector3(1.75, 0.022, 2.15)
  ];
  const flowCurve = new THREE.CatmullRomCurve3(flowPoints);

  // Subtle dashed architectural floor guide line (flat on floor, never obstructing view)
  const guideSamples = flowCurve.getPoints(72);
  const guideLineGeo = new THREE.BufferGeometry().setFromPoints(guideSamples);
  const guideLineMat = new THREE.LineDashedMaterial({
    color: PALETTE.iceCyan,
    dashSize: 0.16,
    gapSize: 0.11,
    transparent: true,
    opacity: 0.78
  });
  const guideLine = new THREE.Line(guideLineGeo, guideLineMat);
  guideLine.computeLineDistances();
  flowGroup.add(guideLine);

  // Static subtle directional floor chevrons spaced neatly along the path
  const chevronGeo = createChevronGeometry();
  const chevronMat = new THREE.MeshBasicMaterial({
    color: PALETTE.skyCyan,
    transparent: true,
    opacity: 0.72,
    depthWrite: false
  });
  const chevronCount = 12;
  const tangentTmp = new THREE.Vector3();
  for (let i = 0; i < chevronCount; i++) {
    const u = (i + 0.5) / chevronCount;
    const pt = flowCurve.getPointAt(u);
    flowCurve.getTangentAt(u, tangentTmp);
    const ch = new THREE.Mesh(chevronGeo, chevronMat);
    ch.position.set(pt.x, pt.y + 0.004, pt.z);
    ch.rotation.y = Math.atan2(tangentTmp.x, tangentTmp.z);
    flowGroup.add(ch);
  }

  // Smooth gliding warm-gold pulse chevrons tracing the 90s journey
  const flowArrows = [];
  const activeChevronMat = new THREE.MeshBasicMaterial({
    color: PALETTE.goldBright,
    transparent: true,
    opacity: 0.95,
    depthWrite: false
  });
  for (let i = 0; i < 4; i++) {
    const arrow = new THREE.Mesh(chevronGeo, activeChevronMat);
    arrow.scale.setScalar(1.22);
    flowGroup.add(arrow);
    flowArrows.push({ mesh: arrow, offset: i / 4 });
  }
  scene.add(flowGroup);

  // =========================================================
  // 5. ARCHITECTURAL CAD DIMENSION LINES (5.0m x 3.0m x 3.6m)
  // =========================================================
  const dimsGroup = new THREE.Group();
  const dimLineMat = new THREE.LineBasicMaterial({
    color: PALETTE.cobaltDeep,
    transparent: true,
    opacity: 0.78
  });

  function addCadDimension(p1, p2, tickAxis, labelText, labelPos) {
    const a = new THREE.Vector3(...p1);
    const b = new THREE.Vector3(...p2);
    const tick = new THREE.Vector3(...tickAxis).multiplyScalar(0.12);

    const pts = [
      a,
      b,
      a.clone().sub(tick),
      a.clone().add(tick),
      b.clone().sub(tick),
      b.clone().add(tick)
    ];
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    dimsGroup.add(new THREE.LineSegments(geo, dimLineMat));

    const badge = makeDimBadgeSprite(labelText);
    badge.position.set(...labelPos);
    dimsGroup.add(badge);
  }

  addCadDimension([-2.5, 0.04, 3.32], [2.5, 0.04, 3.32], [0, 0, 1], '5,0m NGANG', [0, 0.24, 3.36]);
  addCadDimension([-3.65, 0.04, -1.5], [-3.65, 0.04, 1.5], [1, 0, 0], '3,0m SÂU', [-3.92, 0.26, 0]);
  addCadDimension([3.28, 0.0, -1.5], [3.28, 3.6, -1.5], [1, 0, 0], '3,6m CAO', [3.72, 1.85, -1.5]);
  scene.add(dimsGroup);

  // =========================================================
  // 6. INTERACTIVE STATION HOTSPOTS & RAYCASTING
  // =========================================================
  const hotspotData = [
    {
      id: 'station1',
      label: '1',
      name: 'Trạm 1: Học tập tốt (Micromouse, UAV & Telemetry)',
      pos: [-1.86, 1.62, 0.08],
      color: '#0284c7'
    },
    {
      id: 'station2',
      label: '2',
      name: 'Trạm 2: Thể lực & Kỹ thuật (Steady-Hand, Rubik & Robotic Arm)',
      pos: [1.86, 1.62, -0.38],
      color: '#d97706'
    },
    {
      id: 'station3',
      label: '3',
      name: 'Trạm 3: Hội nhập tốt (Vòng quay Visa 8 ngôn ngữ & Code)',
      pos: [1.86, 1.62, 0.58],
      color: '#2563eb'
    },
    {
      id: 'station4',
      label: '4',
      name: 'Trạm 4: Tình nguyện xanh (Lồng ươm IoT, Rover & Cây Công Nghệ)',
      pos: [0.0, 1.68, -0.94],
      color: '#16a34a'
    },
    {
      id: 'station5',
      label: '5',
      name: 'Trạm 5: Đạo đức & Vote (Robot Nhện, Check-in & Quét QR)',
      pos: [0.46, 1.44, 1.08],
      color: PALETTE.cobaltDeep
    }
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

  function resolvePresetUserData(obj) {
    let cur = obj;
    while (cur) {
      if (cur.userData && cur.userData.presetId) return cur.userData;
      cur = cur.parent;
    }
    return null;
  }

  function pickInteractiveTarget() {
    raycaster.setFromCamera(pointer, camera);
    // Prioritize floating station pins, then direct 3D hero props
    const pinHits = raycaster.intersectObjects(hotspotSprites, false);
    if (pinHits.length > 0) return pinHits[0].object.userData;

    if (propInteractables.length > 0) {
      const propHits = raycaster.intersectObjects(propInteractables, true);
      if (propHits.length > 0) {
        return resolvePresetUserData(propHits[0].object);
      }
    }
    return null;
  }

  const onPointerMove = (ev) => {
    const rect = updatePointer(ev);
    const meta = pickInteractiveTarget();
    if (meta) {
      renderer.domElement.style.cursor = 'pointer';
      if (tooltipEl) {
        tooltipEl.textContent = meta.name || meta.label || meta.presetId;
        tooltipEl.style.left = `${ev.clientX - rect.left}px`;
        tooltipEl.style.top = `${ev.clientY - rect.top}px`;
        tooltipEl.classList.add('visible');
      }
    } else {
      renderer.domElement.style.cursor = 'grab';
      if (tooltipEl) tooltipEl.classList.remove('visible');
    }
  };

  const onPointerDown = (ev) => {
    pointerDownPos = { x: ev.clientX, y: ev.clientY };
    cameraTween = null;
  };

  const onPointerUp = (ev) => {
    const dx = ev.clientX - pointerDownPos.x;
    const dy = ev.clientY - pointerDownPos.y;
    if (Math.hypot(dx, dy) > 6) return;
    updatePointer(ev);
    const meta = pickInteractiveTarget();
    if (meta?.presetId && onSelectPreset) {
      onSelectPreset(meta.presetId);
    }
  };

  renderer.domElement.addEventListener('pointermove', onPointerMove);
  renderer.domElement.addEventListener('pointerdown', onPointerDown);
  renderer.domElement.addEventListener('pointerup', onPointerUp);

  // =========================================================
  // 7. SMOOTH CAMERA FLIGHT & 60FPS ANIMATION LOOP
  // =========================================================
  let cameraTween = null;
  const reducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function flyTo(presetId) {
    const p = presets?.[presetId];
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
    const newLen = THREE.MathUtils.clamp(
      dir.length() * factor,
      controls.minDistance,
      controls.maxDistance
    );
    dir.setLength(newLen);
    camera.position.copy(controls.target).add(dir);
  }

  const clock = new THREE.Clock();
  let rafId = 0;
  let readyFired = false;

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
      stadiumEnv.update(elapsed, dt);
      boothArch.update(elapsed, dt);
      if (stationProps?.update) {
        stationProps.update(elapsed, dt);
      }

      if (flowGroup.visible) {
        flowArrows.forEach((a) => {
          const u = (elapsed * 0.11 + a.offset) % 1;
          const pt = flowCurve.getPointAt(u);
          flowCurve.getTangentAt(u, tangentTmp);
          a.mesh.position.set(pt.x, pt.y + 0.008, pt.z);
          a.mesh.rotation.y = Math.atan2(tangentTmp.x, tangentTmp.z);
        });
      }

      hotspotSprites.forEach((sp, idx) => {
        sp.position.y = sp.userData.baseY + Math.sin(elapsed * 2.0 + idx * 0.9) * 0.032;
      });
    }

    controls.update();
    renderer.render(scene, camera);

    if (!readyFired) {
      readyFired = true;
      if (typeof onReady === 'function') {
        try {
          onReady();
        } catch (err) {
          console.error('[boothScene] onReady callback error:', err);
        }
      }
    }
  }
  animate();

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
    setFlowVisible: (v) => {
      flowGroup.visible = Boolean(v);
    },
    setDimsVisible: (v) => {
      dimsGroup.visible = Boolean(v);
    },
    setRoofOpen: (open) => {
      boothArch.roofGroup.visible = !open;
    },
    setLightingMode,
    getLightingMode: () => currentLightMode,
    setAutoOrbit: (on) => {
      controls.autoRotate = Boolean(on);
    },
    dispose: () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      if (currentEnvRT) currentEnvRT.dispose();
      stadiumEnv.dispose();
      boothArch.dispose();
      materials.dispose();
      guideLineGeo.dispose();
      guideLineMat.dispose();
      chevronGeo.dispose();
      chevronMat.dispose();
      activeChevronMat.dispose();
      dimLineMat.dispose();
      renderer.dispose();
    }
  };
}
