import './styles.css';
import {
  CAMERA_PRESETS,
  CLUB_ASSETS,
  TIMELINE_ITEMS,
  BUDGET_ITEMS,
  RISKS,
  PITCH_SEGMENTS
} from './data/boothData.js';
import { initBoothScene } from './scene/boothScene.js';

const formatVND = (n) => `${Math.round(n).toLocaleString('vi-VN')}đ`;

// =========================================================
// 1. PRESET BAR + INSPECTOR + 3D SCENE INIT
// =========================================================
const presetBar = document.getElementById('presetBar');
const inspBadge = document.getElementById('inspBadge');
const inspClub = document.getElementById('inspClub');
const inspTitle = document.getElementById('inspTitle');
const inspSummary = document.getElementById('inspSummary');
const inspSpecs = document.getElementById('inspSpecs');
const inspJudge = document.getElementById('inspJudge');

let activePreset = 'overview';
let sceneApi = null;

function renderInspector(presetId) {
  const data = CAMERA_PRESETS[presetId] || CAMERA_PRESETS.overview;
  activePreset = data.id;
  inspBadge.textContent = data.badge;
  inspClub.textContent = data.club;
  inspTitle.textContent = data.title;
  inspSummary.textContent = data.summary;
  inspSpecs.innerHTML = data.specs.map((s) => `<li>${s}</li>`).join('');
  inspJudge.textContent = data.judgePoint;

  presetBar.querySelectorAll('.preset-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.preset === activePreset);
  });
}

function selectPreset(presetId, shouldScroll = false) {
  renderInspector(presetId);
  if (sceneApi) sceneApi.flyTo(presetId);
  if (shouldScroll) {
    document.getElementById('stage')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

Object.values(CAMERA_PRESETS).forEach((p) => {
  const btn = document.createElement('button');
  btn.className = `preset-btn${p.id === activePreset ? ' active' : ''}`;
  btn.dataset.preset = p.id;
  btn.textContent = p.label;
  btn.addEventListener('click', () => selectPreset(p.id));
  presetBar.appendChild(btn);
});

sceneApi = initBoothScene({
  container: document.getElementById('canvasWrap'),
  tooltipEl: document.getElementById('hoverTooltip'),
  fallbackEl: document.getElementById('webglFallback'),
  presets: CAMERA_PRESETS,
  onSelectPreset: (id) => selectPreset(id)
});
renderInspector('overview');

// Viewer toggle controls
let flowOn = true;
let dimsOn = true;
let roofOpen = false;

const btnFlow = document.getElementById('toggleFlow');
const btnDims = document.getElementById('toggleDims');
const btnRoof = document.getElementById('toggleRoof');

btnFlow.addEventListener('click', () => {
  flowOn = !flowOn;
  btnFlow.classList.toggle('active', flowOn);
  sceneApi?.setFlowVisible(flowOn);
});

btnDims.addEventListener('click', () => {
  dimsOn = !dimsOn;
  btnDims.classList.toggle('active', dimsOn);
  sceneApi?.setDimsVisible(dimsOn);
});

btnRoof.addEventListener('click', () => {
  roofOpen = !roofOpen;
  btnRoof.classList.toggle('active', roofOpen);
  btnRoof.textContent = roofOpen ? '⛺ Đóng mái bạt lại' : '⛺ Mở mái xem bên trong';
  sceneApi?.setRoofOpen(roofOpen);
});

document.getElementById('btnZoomIn').addEventListener('click', () => sceneApi?.zoomIn());
document.getElementById('btnZoomOut').addEventListener('click', () => sceneApi?.zoomOut());
document.getElementById('btnResetCam').addEventListener('click', () => selectPreset('overview'));

// =========================================================
// 2. CLUB ASSET CARDS
// =========================================================
const clubCardsEl = document.getElementById('clubCards');
clubCardsEl.innerHTML = CLUB_ASSETS.map(
  (c) => `
  <article class="card club-card">
    <div class="club-card-top">
      <span class="club-badge" style="background:${c.bgSoft};color:${c.color};">${c.short} • ${c.count} người</span>
      <span style="font-size:0.75rem;color:var(--text-muted);font-weight:600;">${c.followers}</span>
    </div>
    <h3 style="margin:0 0 4px;font-size:1.02rem;color:var(--navy);">${c.name}</h3>
    <p style="margin:0;font-size:0.82rem;color:var(--cyan);font-weight:700;">${c.role}</p>
    <ul>
      ${c.assets.map((a) => `<li>${a}</li>`).join('')}
    </ul>
  </article>
`
).join('');

// =========================================================
// 3. 5 STATION DETAIL CARDS
// =========================================================
const stationKeys = ['station1', 'station2', 'station3', 'station4', 'station5'];
const stationCardsEl = document.getElementById('stationCards');
stationCardsEl.innerHTML = stationKeys
  .map((key, idx) => {
    const s = CAMERA_PRESETS[key];
    return `
      <article class="station-card">
        <div>
          <div class="station-num">⭐ Trạm ${idx + 1} • ${s.club}</div>
          <h3>${s.title.replace(/^Trạm \d:\s*/, '')}</h3>
          <p>${s.summary}</p>
          <ul style="margin:10px 0 0;padding-left:16px;font-size:0.8rem;color:var(--text);">
            ${s.specs.slice(0, 2).map((sp) => `<li style="margin-bottom:4px;">${sp}</li>`).join('')}
          </ul>
        </div>
        <button class="fly-btn" data-fly="${key}">Xem vị trí trên mô hình 3D ↑</button>
      </article>
    `;
  })
  .join('');

document.querySelectorAll('[data-fly]').forEach((btn) => {
  btn.addEventListener('click', () => selectPreset(btn.dataset.fly, true));
});

// =========================================================
// 4. INTERACTIVE 90s THROUGHPUT CALCULATOR
// =========================================================
const inpRate = document.getElementById('inpRate');
const inpConv = document.getElementById('inpConv');
const lblRate = document.getElementById('lblRate');
const lblConv = document.getElementById('lblConv');
const outVisitors = document.getElementById('outVisitors');
const outVotes = document.getElementById('outVotes');
const outGifts = document.getElementById('outGifts');

function updateThroughput() {
  const rate = parseFloat(inpRate.value);
  const conv = parseInt(inpConv.value, 10);
  const activeMinutes = 480; // 8 peak hours out of 9.5h festival
  const visitors = Math.round(rate * activeMinutes);
  const votes = Math.round((visitors * conv) / 100);
  const gifts = Math.ceil((votes * 1.1) / 50) * 50;

  lblRate.textContent = `${rate.toString().replace('.', ',')} khách / phút`;
  lblConv.textContent = `${conv}%`;
  outVisitors.textContent = visitors.toLocaleString('vi-VN');
  outVotes.textContent = votes.toLocaleString('vi-VN');
  outGifts.textContent = gifts.toLocaleString('vi-VN');
}

inpRate.addEventListener('input', updateThroughput);
inpConv.addEventListener('input', updateThroughput);
updateThroughput();

// =========================================================
// 5. TEAM 20 ROSTER FILTER & 17-DAY TIMELINE
// =========================================================
const rosterDisplay = document.getElementById('rosterDisplay');
const filterTabs = document.getElementById('clubFilterTabs');

function renderRoster(clubId) {
  const list = clubId === 'all' ? CLUB_ASSETS : CLUB_ASSETS.filter((c) => c.id === clubId);
  rosterDisplay.style.gridTemplateColumns = list.length === 1 ? '1fr' : '';
  rosterDisplay.innerHTML = list
    .map(
      (c) => `
      <div class="card">
        <div class="club-card-top">
          <span class="club-badge" style="background:${c.bgSoft};color:${c.color};">${c.short} — ${c.count} thành viên</span>
          <span style="font-size:0.76rem;color:var(--text-muted);font-weight:600;">Chia 2 ca (Sáng / Chiều)</span>
        </div>
        <h4 style="margin:0 0 6px;color:var(--navy);">${c.name}</h4>
        <p style="margin:0;font-size:0.84rem;color:var(--text);">${c.shifts}</p>
      </div>
    `
    )
    .join('');
}

filterTabs.querySelectorAll('.filter-tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    filterTabs.querySelectorAll('.filter-tab').forEach((t) => t.classList.remove('active'));
    tab.classList.add('active');
    renderRoster(tab.dataset.club);
  });
});
renderRoster('all');

document.getElementById('timelineGrid').innerHTML = TIMELINE_ITEMS.map(
  (t) => `
  <div class="timeline-item${t.urgent ? ' urgent' : ''}">
    <div class="timeline-date">${t.date} • ${t.owner}</div>
    <h4>${t.phase}</h4>
    <p>${t.tasks}</p>
  </div>
`
).join('');

// =========================================================
// 6. INTERACTIVE BUDGET CALCULATOR & RISK MATRIX
// =========================================================
const budgetTbody = document.getElementById('budgetTbody');
budgetTbody.innerHTML = BUDGET_ITEMS.map(
  (b) => `
  <tr>
    <td><strong>${b.category}</strong></td>
    <td style="color:var(--text-muted);">${b.detail}</td>
    <td class="mono"><strong>${formatVND(b.cost)}</strong></td>
  </tr>
`
).join('');

const chkSeeds = document.getElementById('chkSeeds');
const inpSupport = document.getElementById('inpSupport');
const lblSupport = document.getElementById('lblSupport');
const outTotalCost = document.getElementById('outTotalCost');
const outNetCost = document.getElementById('outNetCost');
const outPerClub = document.getElementById('outPerClub');

const baseBudget = BUDGET_ITEMS.reduce((acc, item) => acc + item.cost, 0);

function updateBudget() {
  const seedsExtra = chkSeeds.checked ? 450000 : 0;
  const total = baseBudget + seedsExtra;
  const support = parseInt(inpSupport.value, 10);
  const net = Math.max(0, total - support);
  const perClub = Math.round(net / 3);

  lblSupport.textContent = formatVND(support);
  outTotalCost.textContent = formatVND(total);
  outNetCost.textContent = formatVND(net);
  outPerClub.textContent = formatVND(perClub);
}

chkSeeds.addEventListener('change', updateBudget);
inpSupport.addEventListener('input', updateBudget);
updateBudget();

document.getElementById('riskList').innerHTML = RISKS.map(
  (r) => `
  <div class="risk-item">
    <div class="risk-head">
      <strong>${r.title}</strong>
      <span class="risk-level${r.level === 'Đã triệt tiêu' ? ' done' : ''}">${r.level}</span>
    </div>
    <p>${r.fix}</p>
  </div>
`
).join('');

// =========================================================
// 7. INTERACTIVE 3-MINUTE JUDGE PITCH SCRIPT & TIMER
// =========================================================
const pitchGrid = document.getElementById('pitchGrid');
const timerDisplay = document.getElementById('timerDisplay');
const btnPitchStart = document.getElementById('btnPitchStart');
const btnPitchReset = document.getElementById('btnPitchReset');

pitchGrid.innerHTML = PITCH_SEGMENTS.map(
  (seg, idx) => `
  <article class="pitch-card" data-seg="${idx}">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
      <span class="badge-pill mono">${seg.time}</span>
      <button class="fly-btn" data-pitch-cam="${seg.camera}">Góc 3D tương ứng ↑</button>
    </div>
    <h4 style="margin:0 0 8px;color:var(--navy);font-size:0.98rem;">${seg.title}</h4>
    <p style="margin:0;font-size:0.84rem;color:var(--text);font-style:italic;">${seg.script}</p>
    <div class="pitch-cue">🎬 Hành động minh họa: ${seg.cue}</div>
  </article>
`
).join('');

pitchGrid.querySelectorAll('[data-pitch-cam]').forEach((btn) => {
  btn.addEventListener('click', () => selectPreset(btn.dataset.pitchCam, true));
});

let pitchSec = 0;
let pitchTimer = null;
let lastSegmentIdx = -1;

function getSegmentIndex(sec) {
  let acc = 0;
  for (let i = 0; i < PITCH_SEGMENTS.length; i++) {
    acc += PITCH_SEGMENTS[i].seconds;
    if (sec < acc) return i;
  }
  return PITCH_SEGMENTS.length - 1;
}

function updatePitchUI() {
  const mm = String(Math.floor(pitchSec / 60)).padStart(2, '0');
  const ss = String(pitchSec % 60).padStart(2, '0');
  timerDisplay.textContent = `${mm}:${ss} / 03:00`;

  const segIdx = getSegmentIndex(pitchSec);
  pitchGrid.querySelectorAll('.pitch-card').forEach((card, i) => {
    card.classList.toggle('active', i === segIdx && pitchSec > 0);
  });

  if (pitchTimer && segIdx !== lastSegmentIdx) {
    lastSegmentIdx = segIdx;
    selectPreset(PITCH_SEGMENTS[segIdx].camera, false);
  }
}

btnPitchStart.addEventListener('click', () => {
  if (pitchTimer) {
    clearInterval(pitchTimer);
    pitchTimer = null;
    btnPitchStart.textContent = '▶ Tiếp tục bấm giờ';
    return;
  }
  if (pitchSec >= 180) pitchSec = 0;
  btnPitchStart.textContent = '⏸ Tạm dừng';
  updatePitchUI();
  pitchTimer = setInterval(() => {
    pitchSec += 1;
    updatePitchUI();
    if (pitchSec >= 180) {
      clearInterval(pitchTimer);
      pitchTimer = null;
      btnPitchStart.textContent = '✓ Hoàn thành 03:00';
    }
  }, 1000);
});

btnPitchReset.addEventListener('click', () => {
  if (pitchTimer) {
    clearInterval(pitchTimer);
    pitchTimer = null;
  }
  pitchSec = 0;
  lastSegmentIdx = -1;
  btnPitchStart.textContent = '▶ Bắt đầu bấm giờ';
  updatePitchUI();
});
