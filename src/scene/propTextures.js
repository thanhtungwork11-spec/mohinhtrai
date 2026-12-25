import * as THREE from 'three';

/**
 * Procedural high-DPI canvas textures for all 5 interactive stations & front magnet props.
 * Visual language harmonized with 5SS UET brand identity:
 * Crisp White (#F8FAFC) + Deep Cobalt-Blue (#0B2A6F) + Ice-Cyan (#38BDF8) + Gold-Star (#F59E0B/#FFC82C).
 */

const FONT_SANS = '"Be Vietnam Pro", "Segoe UI", system-ui, -apple-system, sans-serif';
const FONT_MONO = '"JetBrains Mono", "Cascadia Code", "Consolas", monospace';

export function makeCanvasTexture(width, height, drawFn, options = {}) {
  const {
    srgb = true,
    anisotropy = 4,
    repeat = null,
    wrap = THREE.ClampToEdgeWrapping
  } = options;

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
  if (repeat) {
    tex.repeat.set(repeat[0], repeat[1]);
  }
  tex.needsUpdate = true;
  return tex;
}

function drawStar(ctx, cx, cy, outerR, innerR, points = 5) {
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

function drawCircuitCorner(ctx, x, y, dx, dy, color = 'rgba(56, 189, 248, 0.55)') {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + dx * 0.55, y);
  ctx.lineTo(x + dx * 0.72, y + dy * 0.25);
  ctx.lineTo(x + dx, y + dy * 0.25);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(x + dx, y + dy * 0.25, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawHexSubtlePattern(ctx, w, h, alpha = 0.05) {
  ctx.save();
  ctx.strokeStyle = `rgba(11, 42, 111, ${alpha})`;
  ctx.lineWidth = 1.2;
  const r = 24;
  const dx = r * 1.5;
  const dy = r * Math.sqrt(3);
  for (let row = -1; row < h / dy + 2; row++) {
    for (let col = -1; col < w / dx + 2; col++) {
      const cx = col * dx;
      const cy = row * dy + (col % 2 === 0 ? 0 : dy / 2);
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 3) * i;
        const px = cx + Math.cos(a) * r;
        const py = cy + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
    }
  }
  ctx.restore();
}

// ============================================================================
// 1. SHARED PHYSICAL SURFACE TEXTURES
// ============================================================================

export function createWoodGrainTexture(baseColor = '#d4ad7d', grainColor = '#a67b4b') {
  return makeCanvasTexture(
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = baseColor;
      ctx.fillRect(0, 0, w, h);

      // Soft warm tonal bands
      for (let i = 0; i < 14; i++) {
        const y = (i / 14) * h;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(92,58,24,0.045)';
        ctx.fillRect(0, y, w, h / 14);
      }

      // Organic wood fibers
      ctx.strokeStyle = grainColor;
      for (let i = 0; i < 95; i++) {
        ctx.globalAlpha = 0.08 + ((i * 37) % 10) * 0.018;
        ctx.lineWidth = 1 + (i % 3);
        const yBase = (i / 95) * h;
        ctx.beginPath();
        ctx.moveTo(0, yBase);
        for (let x = 0; x <= w; x += 32) {
          const wave = Math.sin(x * 0.015 + i * 0.7) * 5 + Math.cos(x * 0.04 - i) * 2;
          ctx.lineTo(x, yBase + wave);
        }
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    },
    { wrap: THREE.RepeatWrapping, repeat: [1, 1] }
  );
}

export function createCarbonFiberTexture() {
  return makeCanvasTexture(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#141820';
      ctx.fillRect(0, 0, w, h);
      const cell = 16;
      for (let y = 0; y < h; y += cell) {
        for (let x = 0; x < w; x += cell) {
          const phase = ((x / cell) + (y / cell)) % 2;
          const grad = ctx.createLinearGradient(x, y, x + cell, y + cell);
          if (phase === 0) {
            grad.addColorStop(0, '#2a313d');
            grad.addColorStop(0.5, '#1b2029');
            grad.addColorStop(1, '#101319');
          } else {
            grad.addColorStop(0, '#101319');
            grad.addColorStop(0.5, '#252c38');
            grad.addColorStop(1, '#181d25');
          }
          ctx.fillStyle = grad;
          ctx.fillRect(x + 0.5, y + 0.5, cell - 1, cell - 1);
        }
      }
    },
    { wrap: THREE.RepeatWrapping, repeat: [3, 3] }
  );
}

export function createPCBTexture(maskColor = '#0c5c38', traceColor = '#28a86b') {
  return makeCanvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = maskColor;
    ctx.fillRect(0, 0, w, h);

    // Copper traces under solder mask
    ctx.strokeStyle = traceColor;
    ctx.lineWidth = 4;
    for (let i = 0; i < 16; i++) {
      const y = 32 + i * 28;
      ctx.beginPath();
      ctx.moveTo(20, y);
      ctx.lineTo(140 + (i % 5) * 30, y);
      ctx.lineTo(170 + (i % 5) * 30, y + (i % 2 === 0 ? 18 : -18));
      ctx.lineTo(w - 24, y + (i % 2 === 0 ? 18 : -18));
      ctx.stroke();
    }

    // Gold plated vias & pads
    for (let i = 0; i < 28; i++) {
      const vx = 36 + ((i * 73) % (w - 72));
      const vy = 36 + ((i * 119) % (h - 72));
      ctx.beginPath();
      ctx.arc(vx, vy, 7, 0, Math.PI * 2);
      ctx.fillStyle = '#eab308';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(vx, vy, 3, 0, Math.PI * 2);
      ctx.fillStyle = '#0f172a';
      ctx.fill();
    }

    // Silkscreen border & UETX-PCB label
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 4;
    ctx.strokeRect(14, 14, w - 28, h - 28);
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.font = `700 22px ${FONT_MONO}`;
    ctx.fillText('uetX-MM v4.2', 28, 48);
    ctx.fillText('STM32F405', 28, h - 28);
  });
}

export function createWovenBasketTexture() {
  return makeCanvasTexture(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#b98b56';
      ctx.fillRect(0, 0, w, h);
      const step = 16;
      for (let y = 0; y < h; y += step) {
        for (let x = 0; x < w; x += step) {
          const isHoriz = ((x / step) + (y / step)) % 2 === 0;
          ctx.fillStyle = isHoriz ? '#cfa36e' : '#9c6e3b';
          ctx.fillRect(x + 1, y + 1, step - 2, step - 2);
          ctx.fillStyle = isHoriz ? 'rgba(255,255,255,0.14)' : 'rgba(0,0,0,0.14)';
          ctx.fillRect(x + 1, y + (isHoriz ? 1 : step - 4), step - 2, 3);
        }
      }
    },
    { wrap: THREE.RepeatWrapping, repeat: [2, 2] }
  );
}

export function createSoilTexture() {
  return makeCanvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#2d1e15';
    ctx.fillRect(0, 0, w, h);
    // Organic soil clods
    for (let i = 0; i < 900; i++) {
      const x = ((i * 197) % w);
      const y = ((i * 353) % h);
      const r = 2 + (i % 7);
      const shade = i % 5 === 0 ? '#4a3527' : i % 3 === 0 ? '#22150e' : '#3a271c';
      ctx.fillStyle = shade;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    // White perlite / vermiculite grains for realism
    for (let i = 0; i < 95; i++) {
      const x = ((i * 271 + 43) % w);
      const y = ((i * 409 + 19) % h);
      ctx.fillStyle = i % 3 === 0 ? '#d6cfc2' : '#9c8c74';
      ctx.beginPath();
      ctx.arc(x, y, 1.8 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

// ============================================================================
// 2. STATION 1 (uetX — MICROMOUSE, DRONE, LAPTOP, LIPO)
// ============================================================================

export function createMazeFloorTexture() {
  return makeCanvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#1b2432';
    ctx.fillRect(0, 0, w, h);

    const cells = 6;
    const step = w / cells;

    // Subtle alternating matte calibration tiles
    for (let r = 0; r < cells; r++) {
      for (let c = 0; c < cells; c++) {
        if ((r + c) % 2 === 0) {
          ctx.fillStyle = 'rgba(255,255,255,0.025)';
          ctx.fillRect(c * step, r * step, step, step);
        }
      }
    }

    // Crisp calibration grid lines
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
    ctx.lineWidth = 2;
    for (let i = 0; i <= cells; i++) {
      const p = i * step;
      ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, h); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, p); ctx.lineTo(w, p); ctx.stroke();
    }

    // Start zone (bottom-left cell)
    ctx.fillStyle = 'rgba(56, 189, 248, 0.22)';
    ctx.fillRect(6, (cells - 1) * step + 6, step - 12, step - 12);
    ctx.fillStyle = '#38bdf8';
    ctx.font = `800 32px ${FONT_MONO}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('S', step * 0.5, (cells - 0.5) * step);

    // Goal zone (center 2x2)
    ctx.fillStyle = 'rgba(250, 204, 21, 0.16)';
    ctx.fillRect(step * 2 + 6, step * 2 + 6, step * 2 - 12, step * 2 - 12);
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.55)';
    ctx.lineWidth = 3;
    ctx.strokeRect(step * 2 + 8, step * 2 + 8, step * 2 - 16, step * 2 - 16);
    ctx.fillStyle = '#facc15';
    ctx.font = `800 26px ${FONT_MONO}`;
    ctx.fillText('GOAL', w / 2, h / 2);
  });
}

export function createLaptopTelemetryTexture() {
  return makeCanvasTexture(1024, 640, (ctx, w, h) => {
    // Dark IDE / telemetry shell
    ctx.fillStyle = '#091426';
    ctx.fillRect(0, 0, w, h);

    // Top bar
    ctx.fillStyle = '#0f2447';
    ctx.fillRect(0, 0, w, 54);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(0, 52, w, 3);

    // Window dots
    ['#ef4444', '#facc15', '#22c55e'].forEach((c, idx) => {
      ctx.beginPath();
      ctx.arc(28 + idx * 24, 27, 7, 0, Math.PI * 2);
      ctx.fillStyle = c;
      ctx.fill();
    });

    ctx.fillStyle = '#f8fafc';
    ctx.font = `700 20px ${FONT_SANS}`;
    ctx.textAlign = 'left';
    ctx.fillText('uetX TELEMETRY STUDIO  •  MICROMOUSE FLOOD-FILL & UAV IMU', 112, 34);

    ctx.fillStyle = '#22c55e';
    ctx.font = `700 18px ${FONT_MONO}`;
    ctx.textAlign = 'right';
    ctx.fillText('● LIVE 60Hz  BAT 11.8V', w - 24, 34);

    // Left panel: Flood-fill maze solver map
    ctx.fillStyle = '#0d1d38';
    ctx.strokeStyle = '#1e3a6d';
    ctx.lineWidth = 2;
    ctx.fillRect(24, 76, 330, 340);
    ctx.strokeRect(24, 76, 330, 340);

    ctx.fillStyle = '#7dd3fc';
    ctx.font = `700 16px ${FONT_MONO}`;
    ctx.textAlign = 'left';
    ctx.fillText('MAZE SOLVER MAP [6x6]', 40, 104);

    const gx = 46;
    const gy = 122;
    const gs = 46;
    for (let r = 0; r < 6; r++) {
      for (let c = 0; c < 6; c++) {
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
        ctx.strokeRect(gx + c * gs, gy + r * gs, gs, gs);
        const dist = Math.abs(r - 2.5) + Math.abs(c - 2.5);
        ctx.fillStyle = 'rgba(148, 163, 184, 0.65)';
        ctx.font = `600 14px ${FONT_MONO}`;
        ctx.textAlign = 'center';
        ctx.fillText(Math.floor(dist), gx + c * gs + gs / 2, gy + r * gs + gs / 2 + 5);
      }
    }
    // Optimal glowing path trace
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(gx + 0.5 * gs, gy + 5.5 * gs);
    ctx.lineTo(gx + 0.5 * gs, gy + 3.5 * gs);
    ctx.lineTo(gx + 1.5 * gs, gy + 3.5 * gs);
    ctx.lineTo(gx + 1.5 * gs, gy + 1.5 * gs);
    ctx.lineTo(gx + 2.5 * gs, gy + 1.5 * gs);
    ctx.lineTo(gx + 2.5 * gs, gy + 2.5 * gs);
    ctx.stroke();

    // Right panel: Real-time PID & IR Sensor Waveform Graphs
    ctx.fillStyle = '#0d1d38';
    ctx.strokeStyle = '#1e3a6d';
    ctx.fillRect(376, 76, 624, 340);
    ctx.strokeRect(376, 76, 624, 340);

    ctx.fillStyle = '#7dd3fc';
    ctx.font = `700 16px ${FONT_MONO}`;
    ctx.textAlign = 'left';
    ctx.fillText('PID VELOCITY (m/s) & GYRO YAW RESPONSE', 396, 104);

    // Graph grid
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 5; i++) {
      const y = 130 + i * 52;
      ctx.beginPath(); ctx.moveTo(396, y); ctx.lineTo(980, y); ctx.stroke();
    }

    // Cyan curve (Target velocity)
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    for (let x = 0; x <= 580; x += 8) {
      const py = 245 - Math.sin(x * 0.025) * 68 - Math.cos(x * 0.06) * 20;
      if (x === 0) ctx.moveTo(396 + x, py);
      else ctx.lineTo(396 + x, py);
    }
    ctx.stroke();

    // Gold curve (Actual encoder velocity)
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let x = 0; x <= 580; x += 8) {
      const py = 250 - Math.sin((x - 14) * 0.025) * 62 - Math.cos((x - 10) * 0.06) * 18;
      if (x === 0) ctx.moveTo(396 + x, py);
      else ctx.lineTo(396 + x, py);
    }
    ctx.stroke();

    // Emerald curve (IR wall error)
    ctx.strokeStyle = '#4ade80';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let x = 0; x <= 580; x += 8) {
      const py = 325 + Math.sin(x * 0.045) * 28;
      if (x === 0) ctx.moveTo(396 + x, py);
      else ctx.lineTo(396 + x, py);
    }
    ctx.stroke();

    // Bottom metric cards
    const cards = [
      { k: 'RUN TIME', v: '08.42 s', c: '#38bdf8' },
      { k: 'TOP SPEED', v: '2.45 m/s', c: '#facc15' },
      { k: 'IR SENSORS', v: '4/4 OK', c: '#4ade80' },
      { k: 'UAV GIMBAL', v: 'LOCKED 0.2°', c: '#a78bfa' }
    ];
    cards.forEach((m, idx) => {
      const bx = 24 + idx * 248;
      ctx.fillStyle = '#0d1d38';
      ctx.strokeStyle = '#1e3a6d';
      ctx.fillRect(bx, 438, 232, 174);
      ctx.strokeRect(bx, 438, 232, 174);

      ctx.fillStyle = m.c;
      ctx.fillRect(bx, 438, 232, 6);

      ctx.fillStyle = '#94a3b8';
      ctx.font = `700 16px ${FONT_MONO}`;
      ctx.textAlign = 'left';
      ctx.fillText(m.k, bx + 18, 480);

      ctx.fillStyle = '#ffffff';
      ctx.font = `800 34px ${FONT_MONO}`;
      ctx.fillText(m.v, bx + 18, 540);

      ctx.fillStyle = '#64748b';
      ctx.font = `600 14px ${FONT_MONO}`;
      ctx.fillText('NOMINAL • VNU-UET', bx + 18, 586);
    });
  });
}

export function createLiPoLabelTexture() {
  return makeCanvasTexture(256, 128, (ctx, w, h) => {
    ctx.fillStyle = '#111827';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(0, 0, w, 24);
    ctx.fillRect(0, h - 14, w, 14);
    ctx.fillStyle = '#0f172a';
    ctx.font = `800 16px ${FONT_SANS}`;
    ctx.fillText('uetX POWER • 3S LiPo', 12, 18);
    ctx.fillStyle = '#ffffff';
    ctx.font = `800 30px ${FONT_MONO}`;
    ctx.fillText('2200mAh', 14, 68);
    ctx.fillStyle = '#38bdf8';
    ctx.font = `700 18px ${FONT_MONO}`;
    ctx.fillText('11.1V  •  45C', 14, 98);
  });
}

// ============================================================================
// 3. STATION 2 (RC — STEADY-HAND, RUBIK MAT, SERVO DECAL)
// ============================================================================

export function createSteadyHandBaseTexture() {
  return makeCanvasTexture(512, 1024, (ctx, w, h) => {
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, w, h);
    drawHexSubtlePattern(ctx, w, h, 0.045);

    // Cobalt border
    ctx.strokeStyle = '#0b2a6f';
    ctx.lineWidth = 14;
    ctx.strokeRect(14, 14, w - 28, h - 28);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 4;
    ctx.strokeRect(28, 28, w - 56, h - 56);

    // Top & bottom terminal circles
    ctx.fillStyle = '#0b2a6f';
    ctx.fillRect(48, 52, w - 96, 86);
    ctx.fillStyle = '#ffc82c';
    ctx.font = `800 34px ${FONT_SANS}`;
    ctx.textAlign = 'center';
    ctx.fillText('START', w / 2, 107);

    ctx.fillStyle = '#0b2a6f';
    ctx.fillRect(48, h - 138, w - 96, 86);
    ctx.fillStyle = '#38bdf8';
    ctx.fillText('FINISH ★', w / 2, h - 83);

    // Center title rotated vertically along edge
    ctx.save();
    ctx.translate(w - 64, h / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = '#0b2a6f';
    ctx.font = `800 28px ${FONT_SANS}`;
    ctx.fillText('STEADY-HAND PRECISION  •  RC × UET', 0, 0);
    ctx.restore();
  });
}

export function createSpeedcubeMatTexture() {
  return makeCanvasTexture(512, 320, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#0a1f4d');
    grad.addColorStop(1, '#12367c');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 6;
    ctx.strokeRect(12, 12, w - 24, h - 24);

    // Dual hand sensor outlines
    [125, w - 125].forEach((hx) => {
      ctx.strokeStyle = 'rgba(255, 200, 44, 0.72)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(hx, 200, 56, 72, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
      ctx.fill();
    });

    // Center branding
    ctx.fillStyle = '#ffffff';
    ctx.font = `800 22px ${FONT_SANS}`;
    ctx.textAlign = 'center';
    ctx.fillText('SPEEDCUBE TIMER', w / 2, 54);
    ctx.fillStyle = '#38bdf8';
    ctx.font = `700 15px ${FONT_MONO}`;
    ctx.fillText('RC × 5SS PRECISION', w / 2, 82);
  });
}

export function createSpeedcubeTimerLCDTexture() {
  return makeCanvasTexture(256, 96, (ctx, w, h) => {
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 6;
    ctx.strokeRect(4, 4, w - 8, h - 8);
    ctx.fillStyle = '#0f172a';
    ctx.font = `800 48px ${FONT_MONO}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('00:14.82', w / 2, h / 2 + 2);
  });
}

// ============================================================================
// 4. STATION 3 (5SS — SPIN WHEEL, PASSPORT, HELLO WORLD EASEL, GREETING CARDS)
// ============================================================================

function drawMiniFlag(ctx, code, cx, cy, fw, fh) {
  ctx.save();
  ctx.translate(cx - fw / 2, cy - fh / 2);

  // Subtle shadow behind flag
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(2, 3, fw, fh);

  ctx.beginPath();
  ctx.rect(0, 0, fw, fh);
  ctx.clip();

  if (code === 'EN') {
    // UK Union Jack
    ctx.fillStyle = '#012169';
    ctx.fillRect(0, 0, fw, fh);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = fh * 0.22;
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(fw, fh);
    ctx.moveTo(fw, 0); ctx.lineTo(0, fh);
    ctx.stroke();
    ctx.strokeStyle = '#c8102e';
    ctx.lineWidth = fh * 0.1;
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(fw, fh);
    ctx.moveTo(fw, 0); ctx.lineTo(0, fh);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(fw * 0.4, 0, fw * 0.2, fh);
    ctx.fillRect(0, fh * 0.36, fw, fh * 0.28);
    ctx.fillStyle = '#c8102e';
    ctx.fillRect(fw * 0.44, 0, fw * 0.12, fh);
    ctx.fillRect(0, fh * 0.42, fw, fh * 0.16);
  } else if (code === 'JP') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, fw, fh);
    ctx.fillStyle = '#bc002d';
    ctx.beginPath();
    ctx.arc(fw / 2, fh / 2, fh * 0.29, 0, Math.PI * 2);
    ctx.fill();
  } else if (code === 'KR') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, fw, fh);
    ctx.fillStyle = '#cd2e3a';
    ctx.beginPath();
    ctx.arc(fw / 2, fh / 2, fh * 0.26, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#0047a0';
    ctx.beginPath();
    ctx.arc(fw / 2, fh / 2, fh * 0.26, 0, Math.PI);
    ctx.fill();
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 3;
    [
      [fw * 0.2, fh * 0.24], [fw * 0.8, fh * 0.24],
      [fw * 0.2, fh * 0.76], [fw * 0.8, fh * 0.76]
    ].forEach(([tx, ty]) => {
      ctx.beginPath();
      ctx.moveTo(tx - 8, ty - 4); ctx.lineTo(tx + 8, ty + 4);
      ctx.moveTo(tx - 8, ty + 2); ctx.lineTo(tx + 8, ty + 10);
      ctx.stroke();
    });
  } else if (code === 'CN') {
    ctx.fillStyle = '#de2910';
    ctx.fillRect(0, 0, fw, fh);
    ctx.fillStyle = '#ffde00';
    drawStar(ctx, fw * 0.24, fh * 0.34, fh * 0.18, fh * 0.08, 5);
    ctx.fill();
    [
      [0.44, 0.18], [0.5, 0.3], [0.49, 0.45], [0.42, 0.56]
    ].forEach(([sx, sy]) => {
      drawStar(ctx, fw * sx, fh * sy, fh * 0.06, fh * 0.025, 5);
      ctx.fill();
    });
  } else if (code === 'FR') {
    ctx.fillStyle = '#002395'; ctx.fillRect(0, 0, fw / 3, fh);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(fw / 3, 0, fw / 3, fh);
    ctx.fillStyle = '#ed2939'; ctx.fillRect((fw * 2) / 3, 0, fw / 3, fh);
  } else if (code === 'DE') {
    ctx.fillStyle = '#111827'; ctx.fillRect(0, 0, fw, fh / 3);
    ctx.fillStyle = '#dd0000'; ctx.fillRect(0, fh / 3, fw, fh / 3);
    ctx.fillStyle = '#ffce00'; ctx.fillRect(0, (fh * 2) / 3, fw, fh / 3);
  } else if (code === 'ES') {
    ctx.fillStyle = '#aa151b'; ctx.fillRect(0, 0, fw, fh * 0.25);
    ctx.fillStyle = '#f1bf00'; ctx.fillRect(0, fh * 0.25, fw, fh * 0.5);
    ctx.fillStyle = '#aa151b'; ctx.fillRect(0, fh * 0.75, fw, fh * 0.25);
    ctx.fillStyle = '#aa151b'; ctx.fillRect(fw * 0.24, fh * 0.38, fw * 0.12, fh * 0.24);
  } else if (code === 'RU') {
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, fw, fh / 3);
    ctx.fillStyle = '#0039a6'; ctx.fillRect(0, fh / 3, fw, fh / 3);
    ctx.fillStyle = '#d52b1e'; ctx.fillRect(0, (fh * 2) / 3, fw, fh / 3);
  }

  ctx.strokeStyle = 'rgba(15, 23, 42, 0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(0, 0, fw, fh);
  ctx.restore();
}

export function createSpinWheelTexture() {
  return makeCanvasTexture(1024, 1024, (ctx, w, h) => {
    const cx = w / 2;
    const cy = h / 2;
    const r = 472;

    ctx.fillStyle = '#d9b382';
    ctx.fillRect(0, 0, w, h);

    const slices = [
      { code: 'EN', label: 'ENGLISH', bg: '#1d4ed8', fg: '#ffffff' },
      { code: 'JP', label: '日本語', bg: '#f8fafc', fg: '#0b2a6f' },
      { code: 'KR', label: '한국어', bg: '#38bdf8', fg: '#0b2a6f' },
      { code: 'CN', label: '中文', bg: '#dc2626', fg: '#ffffff' },
      { code: 'FR', label: 'FRANÇAIS', bg: '#0b2a6f', fg: '#ffffff' },
      { code: 'DE', label: 'DEUTSCH', bg: '#facc15', fg: '#0f172a' },
      { code: 'ES', label: 'ESPAÑOL', bg: '#ea580c', fg: '#ffffff' },
      { code: 'RU', label: 'РУССКИЙ', bg: '#e0f2fe', fg: '#0b2a6f' }
    ];

    slices.forEach((s, i) => {
      const a0 = (i / slices.length) * Math.PI * 2 - Math.PI / 2;
      const a1 = ((i + 1) / slices.length) * Math.PI * 2 - Math.PI / 2;
      const mid = (a0 + a1) / 2;

      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, a0, a1);
      ctx.closePath();
      ctx.fillStyle = s.bg;
      ctx.fill();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 6;
      ctx.stroke();

      // Draw crisp flag + language label inside wedge
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(mid + Math.PI / 2);
      drawMiniFlag(ctx, s.code, 0, -r * 0.67, 114, 74);

      ctx.fillStyle = s.fg;
      ctx.font = `800 28px ${FONT_SANS}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(s.label, 0, -r * 0.42);
      ctx.restore();
    });

    // Outer wooden/gold rim ring
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = '#c49a6c';
    ctx.lineWidth = 24;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, r - 12, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffc82c';
    ctx.lineWidth = 5;
    ctx.stroke();

    // Center cobalt/gold 5SS medallion
    ctx.beginPath();
    ctx.arc(cx, cy, 78, 0, Math.PI * 2);
    ctx.fillStyle = '#0b2a6f';
    ctx.fill();
    ctx.strokeStyle = '#ffc82c';
    ctx.lineWidth = 10;
    ctx.stroke();

    ctx.fillStyle = '#ffc82c';
    drawStar(ctx, cx, cy - 12, 26, 11, 5);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = `800 24px ${FONT_SANS}`;
    ctx.textAlign = 'center';
    ctx.fillText('5SS VISA', cx, cy + 40);
  });
}

export function createPassportCoverTexture() {
  return makeCanvasTexture(384, 512, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#0a235e');
    grad.addColorStop(1, '#06153b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle gold foil border
    ctx.strokeStyle = '#f5c542';
    ctx.lineWidth = 6;
    ctx.strokeRect(20, 20, w - 40, h - 40);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
    ctx.lineWidth = 2;
    ctx.strokeRect(32, 32, w - 64, h - 64);

    // Header
    ctx.fillStyle = '#f5c542';
    ctx.font = `800 32px ${FONT_SANS}`;
    ctx.textAlign = 'center';
    ctx.fillText('5-STAR', w / 2, 102);
    ctx.font = `800 38px ${FONT_SANS}`;
    ctx.fillText('PASSPORT', w / 2, 148);

    // Center emblem circle + gold star
    ctx.strokeStyle = '#f5c542';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(w / 2, 272, 74, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(w / 2, 272, 86, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#f5c542';
    drawStar(ctx, w / 2, 272, 46, 20, 5);
    ctx.fill();

    // Footer
    ctx.fillStyle = '#e0f2fe';
    ctx.font = `700 20px ${FONT_SANS}`;
    ctx.fillText('CLB SINH VIÊN 5 TỐT', w / 2, 408);
    ctx.fillStyle = '#f5c542';
    ctx.font = `700 18px ${FONT_MONO}`;
    ctx.fillText('VNU-UET  •  09/01/2027', w / 2, 444);
  });
}

export function createHelloWorldBoardTexture() {
  return makeCanvasTexture(640, 820, (ctx, w, h) => {
    // Crisp White + Cobalt-Blue + Ice-Cyan board matching 5SS brand aesthetic
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, w, h);
    drawHexSubtlePattern(ctx, w, h, 0.04);

    // Cobalt header banner
    const hGrad = ctx.createLinearGradient(0, 0, w, 130);
    hGrad.addColorStop(0, '#0b2a6f');
    hGrad.addColorStop(1, '#1d4ed8');
    ctx.fillStyle = hGrad;
    ctx.fillRect(0, 0, w, 126);

    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(0, 122, w, 6);

    ctx.fillStyle = '#ffc82c';
    ctx.font = `800 20px ${FONT_SANS}`;
    ctx.textAlign = 'center';
    ctx.fillText('★  5SS GLOBAL VISA × CODE  ★', w / 2, 44);

    ctx.fillStyle = '#ffffff';
    ctx.font = `900 40px ${FONT_SANS}`;
    ctx.fillText('Hello, World!', w / 2, 96);

    // 4 crisp rounded phrase/code strips inspired by stations-3-4-mockup.jpg
    const strips = [
      { tag: 'EN / FR', text: 'Hello, World!  •  Bonjour!', bg: '#ffffff', border: '#0b2a6f', color: '#0b2a6f', mono: false },
      { tag: 'JP / KR', text: 'こんにちは  •  안녕하세요', bg: '#eff6ff', border: '#38bdf8', color: '#0369a1', mono: false },
      { tag: '5SS SPIRIT', text: 'Never Give Up  ★  UET', bg: '#fffbeb', border: '#f59e0b', color: '#92400e', mono: false },
      { tag: 'PYTHON 3', text: 'print("Hello 09/01!")', bg: '#0f172a', border: '#38bdf8', color: '#38bdf8', mono: true }
    ];

    strips.forEach((s, idx) => {
      const y = 166 + idx * 144;
      ctx.fillStyle = s.bg;
      ctx.beginPath();
      ctx.roundRect(42, y, w - 84, 114, 16);
      ctx.fill();
      ctx.strokeStyle = s.border;
      ctx.lineWidth = 4;
      ctx.stroke();

      // Tag pill
      ctx.fillStyle = s.border;
      ctx.beginPath();
      ctx.roundRect(62, y - 14, 128, 28, 12);
      ctx.fill();
      ctx.fillStyle = s.border === '#f59e0b' ? '#0f172a' : '#ffffff';
      ctx.font = `800 14px ${FONT_MONO}`;
      ctx.textAlign = 'center';
      ctx.fillText(s.tag, 126, y + 5);

      ctx.fillStyle = s.color;
      ctx.font = s.mono ? `700 30px ${FONT_MONO}` : `800 32px ${FONT_SANS}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(s.text, w / 2, y + 64);
    });

    // Subtle footer line
    ctx.fillStyle = '#0b2a6f';
    ctx.font = `700 18px ${FONT_SANS}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('QUAY BÁNH XE  →  ĐỌC CÂU CHÀO  →  ĐÓNG DẤU VISA', w / 2, h - 32);

    // Outer frame
    ctx.strokeStyle = '#0b2a6f';
    ctx.lineWidth = 14;
    ctx.strokeRect(7, 7, w - 14, h - 14);
  });
}

export function createGreetingCardTexture(code, greeting, sub, accent = '#1d4ed8') {
  return makeCanvasTexture(256, 160, (ctx, w, h) => {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = accent;
    ctx.fillRect(0, 0, w, 34);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, w - 6, h - 6);

    ctx.fillStyle = '#ffffff';
    ctx.font = `800 16px ${FONT_MONO}`;
    ctx.textAlign = 'left';
    ctx.fillText(`VISA • ${code}`, 14, 23);

    ctx.fillStyle = '#0b2a6f';
    ctx.font = `800 28px ${FONT_SANS}`;
    ctx.textAlign = 'center';
    ctx.fillText(greeting, w / 2, 92);

    ctx.fillStyle = '#475569';
    ctx.font = `600 16px ${FONT_MONO}`;
    ctx.fillText(sub, w / 2, 132);
  });
}

// ============================================================================
// 5. STATION 4 (uetX × 5SS — ECO-TECH INCUBATOR OLED, SEED PACKETS, BINS)
// ============================================================================

export function createOledDisplayTexture() {
  return makeCanvasTexture(512, 256, (ctx, w, h) => {
    // High-contrast deep OLED black background so text pops sharply in outdoor daylight
    ctx.fillStyle = '#020912';
    ctx.fillRect(0, 0, w, h);

    // Crisp luminous ice-cyan outer frame
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 8;
    ctx.strokeRect(10, 10, w - 20, h - 20);

    // Top telemetry status bar
    ctx.fillStyle = 'rgba(14, 165, 233, 0.24)';
    ctx.fillRect(14, 14, w - 28, 48);
    ctx.fillStyle = '#bae6fd';
    ctx.font = `800 22px ${FONT_MONO}`;
    ctx.textAlign = 'left';
    ctx.fillText('uetX ECO-POD IoT', 26, 46);
    ctx.fillStyle = '#4ade80';
    ctx.textAlign = 'right';
    ctx.fillText('● MIST ON', w - 26, 46);

    // Main bright OLED readout: 24.5°C | 78% RH
    ctx.save();
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 10;
    ctx.fillStyle = '#ffffff';
    ctx.font = `900 58px ${FONT_MONO}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('24.5°C | 78% RH', w / 2, 134);
    ctx.restore();

    // Bottom sensor bar
    ctx.fillStyle = '#7dd3fc';
    ctx.font = `800 22px ${FONT_MONO}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('SOIL: 82%  •  640 LUX', w / 2, 218);
  });
}

export function createSeedPacketTexture() {
  return makeCanvasTexture(256, 320, (ctx, w, h) => {
    ctx.fillStyle = '#d4b287';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#8c6239';
    ctx.lineWidth = 6;
    ctx.strokeRect(10, 10, w - 20, h - 20);

    // White botanical label sticker
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(28, 32, w - 56, h - 64);
    ctx.strokeStyle = '#16a34a';
    ctx.lineWidth = 4;
    ctx.strokeRect(32, 36, w - 64, h - 72);

    // Drawn sprout icon
    ctx.strokeStyle = '#15803d';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(w / 2, 178);
    ctx.lineTo(w / 2, 114);
    ctx.stroke();

    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.ellipse(w / 2 - 22, 120, 22, 11, -0.5, 0, Math.PI * 2);
    ctx.ellipse(w / 2 + 22, 114, 22, 11, 0.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#0b2a6f';
    ctx.font = `800 20px ${FONT_SANS}`;
    ctx.textAlign = 'center';
    ctx.fillText('ECO-SEEDS', w / 2, 218);
    ctx.fillStyle = '#15803d';
    ctx.font = `700 15px ${FONT_SANS}`;
    ctx.fillText('UET GREEN 09/01', w / 2, 248);
  });
}

export function createRecyclingBinLabelTexture(title, sub, bgHex) {
  return makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 8;
    ctx.strokeRect(10, 10, w - 20, h - 20);

    // Recycling triangle emblem
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(w / 2, 48);
    ctx.lineTo(w / 2 + 34, 106);
    ctx.lineTo(w / 2 - 34, 106);
    ctx.closePath();
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = `900 32px ${FONT_SANS}`;
    ctx.textAlign = 'center';
    ctx.fillText(title, w / 2, 168);

    ctx.fillStyle = 'rgba(255,255,255,0.88)';
    ctx.font = `700 18px ${FONT_SANS}`;
    ctx.fillText(sub, w / 2, 208);
  });
}

// ============================================================================
// 6. STATION 5 & FRONT MAGNET (ASTRONAUT STANDEE, QR A-FRAME, TENT CARDS, BROCHURES)
// ============================================================================

export function createAstronautStandeeTexture() {
  return makeCanvasTexture(768, 1280, (ctx, w, h) => {
    // Transparent outer canvas so alphaTest creates a crisp die-cut foamex silhouette!
    ctx.clearRect(0, 0, w, h);

    // Helper to draw the white foamex die-cut silhouette backing first
    function drawAstronautSilhouette(pad = 0) {
      ctx.beginPath();
      // Helmet top
      ctx.arc(w * 0.5, 255, 138 + pad, Math.PI * 0.92, Math.PI * 2.08);
      // Right raised arm holding gold star
      ctx.lineTo(w * 0.82 + pad, 345 - pad);
      ctx.arc(w * 0.82, 265, 62 + pad, Math.PI * 0.2, Math.PI * 1.6, true);
      ctx.lineTo(w * 0.72 + pad, 445);
      // Right torso & leg
      ctx.lineTo(w * 0.73 + pad, 740);
      ctx.lineTo(w * 0.78 + pad, 1070);
      // Plinth banner base
      ctx.lineTo(w * 0.90 + pad, 1070);
      ctx.lineTo(w * 0.90 + pad, 1245 + pad * 0.5);
      ctx.lineTo(w * 0.10 - pad, 1245 + pad * 0.5);
      ctx.lineTo(w * 0.10 - pad, 1070);
      // Left leg & torso
      ctx.lineTo(w * 0.22 - pad, 1070);
      ctx.lineTo(w * 0.25 - pad, 740);
      ctx.lineTo(w * 0.16 - pad, 560);
      ctx.lineTo(w * 0.24 - pad, 390);
      ctx.closePath();
    }

    // Crisp White Foamex Die-Cut Outer Border
    drawAstronautSilhouette(16);
    ctx.fillStyle = '#f8fafc';
    ctx.fill();
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 4;
    ctx.stroke();

    // Inner Cobalt-Cyan-White Astronaut Suit Artwork
    // Backpack (PLSS)
    ctx.fillStyle = '#0b2a6f';
    ctx.beginPath();
    ctx.roundRect(w * 0.24, 385, w * 0.52, 285, 36);
    ctx.fill();

    // Legs
    ctx.fillStyle = '#f1f5f9';
    ctx.strokeStyle = '#0b2a6f';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(w * 0.29, 710, 126, 365, 34);
    ctx.roundRect(w * 0.53, 710, 126, 365, 34);
    ctx.fill();
    ctx.stroke();

    // Cobalt knee bands & boots
    ctx.fillStyle = '#1d4ed8';
    ctx.fillRect(w * 0.29 + 4, 835, 118, 36);
    ctx.fillRect(w * 0.53 + 4, 835, 118, 36);
    ctx.fillStyle = '#0b2a6f';
    ctx.beginPath();
    ctx.roundRect(w * 0.27, 995, 150, 82, 24);
    ctx.roundRect(w * 0.52, 995, 150, 82, 24);
    ctx.fill();
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(w * 0.28, 1052, 134, 14);
    ctx.fillRect(w * 0.53, 1052, 134, 14);

    // Torso white suit
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#0b2a6f';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(w * 0.28, 405, w * 0.44, 330, 48);
    ctx.fill();
    ctx.stroke();

    // Diagonal Ice-Cyan & Cobalt tech stripe on chest
    ctx.fillStyle = '#0b2a6f';
    ctx.fillRect(w * 0.29, 650, w * 0.42, 46);
    ctx.fillStyle = '#ffc82c';
    ctx.fillRect(w * 0.29, 668, w * 0.42, 10);

    // Chest Control Module (5SS × UET badge)
    ctx.fillStyle = '#0f2557';
    ctx.beginPath();
    ctx.roundRect(w * 0.35, 465, w * 0.30, 142, 18);
    ctx.fill();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.fillStyle = '#ffc82c';
    drawStar(ctx, w * 0.43, 514, 24, 10, 5);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = `900 28px ${FONT_SANS}`;
    ctx.textAlign = 'left';
    ctx.fillText('5SS', w * 0.48, 524);
    ctx.fillStyle = '#38bdf8';
    ctx.font = `800 18px ${FONT_MONO}`;
    ctx.textAlign = 'center';
    ctx.fillText('UET • S-TECH', w * 0.5, 578);

    // Left arm (bent on hip)
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = '#0b2a6f';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(w * 0.28, 435);
    ctx.lineTo(w * 0.17, 560);
    ctx.lineTo(w * 0.27, 665);
    ctx.lineTo(w * 0.31, 610);
    ctx.lineTo(w * 0.24, 555);
    ctx.lineTo(w * 0.31, 485);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Right raised arm holding glowing gold 5-Star emblem
    ctx.beginPath();
    ctx.moveTo(w * 0.70, 435);
    ctx.lineTo(w * 0.82, 345);
    ctx.lineTo(w * 0.77, 300);
    ctx.lineTo(w * 0.68, 395);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing Gold Star held in right hand
    ctx.fillStyle = '#ffc82c';
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 5;
    drawStar(ctx, w * 0.82, 260, 56, 24, 5);
    ctx.fill();
    ctx.stroke();

    // Helmet outer shell
    ctx.beginPath();
    ctx.arc(w * 0.5, 258, 126, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = '#0b2a6f';
    ctx.lineWidth = 7;
    ctx.stroke();

    // Collar ring
    ctx.fillStyle = '#1d4ed8';
    ctx.beginPath();
    ctx.roundRect(w * 0.35, 368, w * 0.30, 38, 16);
    ctx.fill();

    // Reflective Gold-Cyan Curved Visor
    const visorGrad = ctx.createLinearGradient(w * 0.36, 175, w * 0.64, 330);
    visorGrad.addColorStop(0, '#0a1e4a');
    visorGrad.addColorStop(0.45, '#1d4ed8');
    visorGrad.addColorStop(0.75, '#38bdf8');
    visorGrad.addColorStop(1, '#f59e0b');
    ctx.fillStyle = visorGrad;
    ctx.beginPath();
    ctx.ellipse(w * 0.5, 258, 92, 76, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffc82c';
    ctx.lineWidth = 5;
    ctx.stroke();

    // Crisp specular glare crescent on visor
    ctx.fillStyle = 'rgba(255, 255, 255, 0.38)';
    ctx.beginPath();
    ctx.ellipse(w * 0.45, 224, 34, 16, -0.45, 0, Math.PI * 2);
    ctx.fill();

    // Check-in Base Banner
    const bGrad = ctx.createLinearGradient(w * 0.1, 1070, w * 0.9, 1242);
    bGrad.addColorStop(0, '#0b2a6f');
    bGrad.addColorStop(0.5, '#15429e');
    bGrad.addColorStop(1, '#0b2a6f');
    ctx.fillStyle = bGrad;
    ctx.beginPath();
    ctx.roundRect(w * 0.11, 1072, w * 0.78, 168, 18);
    ctx.fill();
    ctx.strokeStyle = '#ffc82c';
    ctx.lineWidth = 6;
    ctx.stroke();

    ctx.fillStyle = '#ffc82c';
    ctx.font = `900 42px ${FONT_SANS}`;
    ctx.textAlign = 'center';
    ctx.fillText('CHECK-IN #ONEUET', w / 2, 1142);

    ctx.fillStyle = '#e0f2fe';
    ctx.font = `700 24px ${FONT_SANS}`;
    ctx.fillText('5SS  ×  RC  ×  uetX  •  VNU-UET', w / 2, 1196);
  });
}

export function createAstronautBackTexture() {
  return makeCanvasTexture(512, 854, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const s = w / 768;
    const pad = 16 * s;

    ctx.beginPath();
    ctx.arc(w * 0.5, 255 * s, 138 * s + pad, Math.PI * 0.92, Math.PI * 2.08);
    ctx.lineTo(w * 0.82 + pad, 345 * s - pad);
    ctx.arc(w * 0.82, 265 * s, 62 * s + pad, Math.PI * 0.2, Math.PI * 1.6, true);
    ctx.lineTo(w * 0.72 + pad, 445 * s);
    ctx.lineTo(w * 0.73 + pad, 740 * s);
    ctx.lineTo(w * 0.78 + pad, 1070 * s);
    ctx.lineTo(w * 0.90 + pad, 1070 * s);
    ctx.lineTo(w * 0.90 + pad, 1245 * s + pad * 0.5);
    ctx.lineTo(w * 0.10 - pad, 1245 * s + pad * 0.5);
    ctx.lineTo(w * 0.10 - pad, 1070 * s);
    ctx.lineTo(w * 0.22 - pad, 1070 * s);
    ctx.lineTo(w * 0.25 - pad, 740 * s);
    ctx.lineTo(w * 0.16 - pad, 560 * s);
    ctx.lineTo(w * 0.24 - pad, 390 * s);
    ctx.closePath();

    // Matte white PVC/Foamex backing board
    ctx.fillStyle = '#e8eef5';
    ctx.fill();
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Subtle mounting tape strips where the easel leg glues on
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(w * 0.44, h * 0.34, w * 0.12, h * 0.42);
  });
}

export function createQRVoteStandeeTexture() {
  return makeCanvasTexture(640, 960, (ctx, w, h) => {
    // Crisp White + Cobalt-Blue + Ice-Cyan + Gold-Star poster matching 5ss-brand-keyvisual.jpg
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, w, h);
    drawHexSubtlePattern(ctx, w, h, 0.055);

    // Top-left & bottom-right diagonal cobalt/ice-cyan ribbons (from reference!)
    ctx.fillStyle = 'rgba(29, 78, 216, 0.14)';
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(220, 0); ctx.lineTo(0, 220); ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(56, 189, 248, 0.2)';
    ctx.beginPath();
    ctx.moveTo(w, h); ctx.lineTo(w - 220, h); ctx.lineTo(w, h - 220); ctx.closePath();
    ctx.fill();

    // Precision outer cobalt & cyan border
    ctx.strokeStyle = '#0b2a6f';
    ctx.lineWidth = 10;
    ctx.strokeRect(20, 20, w - 40, h - 40);
    drawCircuitCorner(ctx, 36, 44, 110, 44, '#38bdf8');
    drawCircuitCorner(ctx, w - 36, 44, -110, 44, '#38bdf8');

    // Header badge
    ctx.fillStyle = '#0b2a6f';
    ctx.beginPath();
    ctx.roundRect(120, 48, w - 240, 48, 24);
    ctx.fill();
    ctx.fillStyle = '#ffc82c';
    ctx.font = `800 22px ${FONT_SANS}`;
    ctx.textAlign = 'center';
    ctx.fillText('★  5SS  ×  RC  ×  uetX  ★', w / 2, 80);

    // Main title
    ctx.fillStyle = '#0b2a6f';
    ctx.font = `900 54px ${FONT_SANS}`;
    ctx.fillText('SCAN QR VOTE', w / 2, 168);

    ctx.fillStyle = '#0284c7';
    ctx.font = `800 32px ${FONT_SANS}`;
    ctx.fillText('#UET  •  S-CREATIVE ZONE', w / 2, 214);

    // Crisp White QR card with Cobalt shadow frame
    const qrSize = 384;
    const qrX = (w - qrSize) / 2;
    const qrY = 256;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(qrX - 18, qrY - 18, qrSize + 36, qrSize + 36, 22);
    ctx.fill();
    ctx.strokeStyle = '#0b2a6f';
    ctx.lineWidth = 6;
    ctx.stroke();

    // Deterministic scannable-looking 21x21 QR matrix
    const cells = 21;
    const mod = qrSize / cells;

    function drawFinder(gx, gy) {
      ctx.fillStyle = '#0b1f4b';
      ctx.fillRect(qrX + gx * mod, qrY + gy * mod, 7 * mod, 7 * mod);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(qrX + (gx + 1) * mod, qrY + (gy + 1) * mod, 5 * mod, 5 * mod);
      ctx.fillStyle = '#0b1f4b';
      ctx.fillRect(qrX + (gx + 2) * mod, qrY + (gy + 2) * mod, 3 * mod, 3 * mod);
    }
    drawFinder(0, 0);
    drawFinder(cells - 7, 0);
    drawFinder(0, cells - 7);

    // Data modules
    ctx.fillStyle = '#0b1f4b';
    for (let r = 0; r < cells; r++) {
      for (let c = 0; c < cells; c++) {
        // Skip finder regions + quiet separators
        if ((r < 8 && c < 8) || (r < 8 && c >= cells - 8) || (r >= cells - 8 && c < 8)) continue;
        // Skip center logo badge
        if (r >= 8 && r <= 12 && c >= 8 && c <= 12) continue;
        // Timing pattern
        if (r === 6 || c === 6) {
          if ((r + c) % 2 === 0) ctx.fillRect(qrX + c * mod, qrY + r * mod, mod + 0.5, mod + 0.5);
          continue;
        }
        // Deterministic hash
        const hash = ((r * 31 + c * 17 + r * c * 7) ^ (r * 13)) % 11;
        if (hash < 6) {
          ctx.fillRect(qrX + c * mod, qrY + r * mod, mod + 0.5, mod + 0.5);
        }
      }
    }

    // Center 5SS Gold Star badge inside QR
    ctx.fillStyle = '#0b2a6f';
    ctx.beginPath();
    ctx.roundRect(qrX + 8 * mod, qrY + 8 * mod, 5 * mod, 5 * mod, 12);
    ctx.fill();
    ctx.fillStyle = '#ffc82c';
    drawStar(ctx, w / 2, qrY + qrSize / 2, 28, 12, 5);
    ctx.fill();

    // Call-to-action footer strip
    ctx.fillStyle = '#0b2a6f';
    ctx.beginPath();
    ctx.roundRect(54, 696, w - 108, 124, 18);
    ctx.fill();

    ctx.fillStyle = '#ffc82c';
    ctx.font = `900 32px ${FONT_SANS}`;
    ctx.fillText('CHƠI 2 TRẠM • NHẬN QUÀ NGAY', w / 2, 748);
    ctx.fillStyle = '#e0f2fe';
    ctx.font = `700 22px ${FONT_SANS}`;
    ctx.fillText('Bình chọn trực tiếp gian trại VNU-UET', w / 2, 792);

    ctx.fillStyle = '#0b2a6f';
    ctx.font = `700 20px ${FONT_SANS}`;
    ctx.fillText('Mỗi bước rèn luyện, một bước tỏa sáng.', w / 2, 882);
  });
}

export function createStationTentCardTexture(numStr, title, clubTag, accentHex = '#1d4ed8') {
  return makeCanvasTexture(384, 256, (ctx, w, h) => {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);
    drawHexSubtlePattern(ctx, w, h, 0.04);

    // Top accent bar
    ctx.fillStyle = '#0b2a6f';
    ctx.fillRect(0, 0, w, 58);
    ctx.fillStyle = accentHex;
    ctx.fillRect(0, 54, w, 8);

    ctx.fillStyle = '#ffc82c';
    ctx.font = `800 22px ${FONT_SANS}`;
    ctx.textAlign = 'left';
    ctx.fillText(`TRẠM ${numStr}`, 22, 38);

    ctx.fillStyle = '#e0f2fe';
    ctx.font = `700 18px ${FONT_MONO}`;
    ctx.textAlign = 'right';
    ctx.fillText(clubTag, w - 22, 38);

    // Big station number watermark + crisp title
    ctx.fillStyle = accentHex;
    ctx.font = `900 72px ${FONT_SANS}`;
    ctx.textAlign = 'left';
    ctx.fillText(numStr, 22, 152);

    ctx.fillStyle = '#0b2a6f';
    ctx.font = `800 26px ${FONT_SANS}`;
    ctx.fillText(title, 122, 128);

    ctx.fillStyle = '#475569';
    ctx.font = `700 17px ${FONT_SANS}`;
    ctx.fillText('ONE UET • S-CREATIVE ZONE', 122, 162);

    // Bottom thin bar
    ctx.fillStyle = '#ffc82c';
    ctx.fillRect(22, h - 30, w - 44, 6);
  });
}

export function createBrochureTexture() {
  return makeCanvasTexture(256, 384, (ctx, w, h) => {
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#0b2a6f';
    ctx.fillRect(0, 0, w, 120);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(0, 116, w, 8);

    ctx.fillStyle = '#ffc82c';
    drawStar(ctx, w / 2, 54, 28, 12, 5);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = `800 18px ${FONT_SANS}`;
    ctx.textAlign = 'center';
    ctx.fillText('SINH VIÊN 5 TỐT', w / 2, 102);

    ctx.fillStyle = '#0b2a6f';
    ctx.font = `800 20px ${FONT_SANS}`;
    ctx.fillText('UET S-TECH', w / 2, 174);
    ctx.fillStyle = '#475569';
    ctx.font = `600 14px ${FONT_SANS}`;
    ctx.fillText('5SS × RC × uetX', w / 2, 206);

    // Fake printed paragraph lines
    ctx.fillStyle = '#cbd5e1';
    for (let i = 0; i < 6; i++) {
      ctx.fillRect(28, 240 + i * 18, w - 56 - (i % 3) * 24, 8);
    }
  });
}

export function createLanyardBadgeTexture(role = 'CREW • 5SS', sub = 'VNU-UET') {
  return makeCanvasTexture(192, 256, (ctx, w, h) => {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#0b2a6f';
    ctx.fillRect(0, 0, w, 72);
    ctx.fillStyle = '#ffc82c';
    ctx.fillRect(0, 68, w, 8);

    ctx.fillStyle = '#ffffff';
    ctx.font = `800 18px ${FONT_SANS}`;
    ctx.textAlign = 'center';
    ctx.fillText('S-CREATIVE 2027', w / 2, 42);

    ctx.fillStyle = '#0b2a6f';
    ctx.font = `900 22px ${FONT_SANS}`;
    ctx.fillText(role, w / 2, 140);

    ctx.fillStyle = '#0284c7';
    ctx.font = `700 16px ${FONT_MONO}`;
    ctx.fillText(sub, w / 2, 178);

    ctx.fillStyle = '#1e293b';
    for (let x = 28; x < w - 28; x += 6) {
      ctx.fillRect(x, 204, (x % 12 === 0) ? 4 : 2, 32);
    }
  });
}
