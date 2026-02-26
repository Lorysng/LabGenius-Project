// ── DATA ──────────────────────────────────────────────────────────────────────
const BASES = 'ATCG';
const BASE_COLORS = { A: '#3dffd0', T: '#ff5f7e', C: '#ffe156', G: '#a78bfa' };

function randSeq(n) {
  return Array.from({length: n}, () => BASES[Math.floor(Math.random() * 4)]).join('');
}

const PROJECTS = [
  { name: 'Étude BRCA1 — Cancer du sein', seqs: 214, progress: 78, tag: 'active', org: 'CHU Lyon' },
  { name: 'Résistance antibiotique E.coli', seqs: 87, progress: 45, tag: 'analysis', org: 'INSERM' },
  { name: 'Séquençage viral COVID-24', seqs: 412, progress: 92, tag: 'active', org: 'Pasteur' },
  { name: 'Génome de référence Homo s.', seqs: 58, progress: 23, tag: 'pending', org: 'ENS Paris' },
  { name: 'Mutation TP53 — Mélanome', seqs: 133, progress: 61, tag: 'analysis', org: 'Curie' },
  { name: 'Archivage Biodiversité marine', seqs: 380, progress: 99, tag: 'complete', org: 'CNRS' },
];

const SEQUENCES = [
  { id: 'SEQ-0042', name: 'BRCA1 exon 11', seq: randSeq(20), len: 1863, quality: 97 },
  { id: 'SEQ-0041', name: 'TP53 codon 248', seq: randSeq(20), len: 742, quality: 91 },
  { id: 'SEQ-0040', name: 'E.coli blaKPC-2', seq: randSeq(20), len: 3241, quality: 88 },
  { id: 'SEQ-0039', name: 'SARS-CoV-2 spike', seq: randSeq(20), len: 3822, quality: 95 },
  { id: 'SEQ-0038', name: 'KRAS G12C mut', seq: randSeq(20), len: 567, quality: 93 },
];

const ACTIVITIES = [
  { text: '<strong>SEQ-0042</strong> importée — BRCA1 exon 11', time: 'il y a 4 min', color: '#3dffd0' },
  { text: 'Analyse qualité terminée — <strong>Projet SARS-CoV-2</strong>', time: 'il y a 18 min', color: '#a78bfa' },
  { text: '<strong>Dr. Moreau</strong> a partagé 3 séquences', time: 'il y a 32 min', color: '#ffe156' },
  { text: 'Alerte qualité sur <strong>SEQ-0038</strong> (Q < 90)', time: 'il y a 1h', color: '#ff5f7e' },
  { text: 'Export FASTA — <strong>Biodiversité marine</strong>', time: 'il y a 2h', color: '#3dffd0' },
  { text: 'Nouveau projet créé : <strong>Génome de référence</strong>', time: 'il y a 3h', color: '#a78bfa' },
];

const GC_DATA = [
  { name: 'BRCA1', gc: 58, color: '#3dffd0' },
  { name: 'TP53', gc: 53, color: '#a78bfa' },
  { name: 'E.coli', gc: 51, color: '#ffe156' },
  { name: 'SARS-CoV-2', gc: 38, color: '#ff5f7e' },
  { name: 'KRAS', gc: 62, color: '#3dffd0' },
  { name: 'Biodiversité', gc: 45, color: '#ffe156' },
];

const BASE_DIST = { A: 312, T: 298, C: 341, G: 333 };

// ── RENDER ───────────────────────────────────────────────────────────────────

// Date
document.getElementById('dateDisplay').textContent = new Date().toLocaleDateString('fr-FR', {
  weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
});

// Animated counters
function animateCounter(el, target) {
  let start = 0;
  const duration = 1200;
  const step = timestamp => {
    if (!start) start = timestamp;
    const progress = Math.min((timestamp - start) / duration, 1);
    const ease = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.floor(ease * target);
    if (progress < 1) requestAnimationFrame(step);
    else el.textContent = target;
  };
  requestAnimationFrame(step);
}

document.querySelectorAll('.count-anim').forEach(el => {
  animateCounter(el, parseInt(el.dataset.target));
});

// Sidebar DNA mini strip
const sidebarDna = document.getElementById('sidebarDna');
const sampleSeq = randSeq(40);
sampleSeq.split('').forEach(b => {
  const d = document.createElement('div');
  d.className = 'mini-base';
  d.style.background = BASE_COLORS[b] + '33';
  d.style.border = `1px solid ${BASE_COLORS[b]}66`;
  sidebarDna.appendChild(d);
});

// Projects
const pList = document.getElementById('projectList');
const tagMap = {
  active: ['Actif', 'tag-active'],
  analysis: ['Analyse', 'tag-analysis'],
  pending: ['En attente', 'tag-pending'],
  complete: ['Terminé', 'tag-complete'],
};

PROJECTS.forEach(p => {
  const [tagLabel, tagClass] = tagMap[p.tag];
  const item = document.createElement('div');
  item.className = 'project-item';
  item.innerHTML = `
    <div class="project-left">
      <div class="project-name">${p.name}</div>
      <div class="project-meta">
        <span>${p.org}</span>
        <span>${p.seqs} séq.</span>
        <span class="project-tag ${tagClass}">${tagLabel}</span>
      </div>
    </div>
    <div class="project-progress-wrap">
      <div class="progress-pct">${p.progress}%</div>
      <div class="progress-bar-thin">
        <div class="progress-fill-thin" style="width:0" data-w="${p.progress}%"></div>
      </div>
    </div>
  `;
  pList.appendChild(item);
});

// Activity feed
const feed = document.getElementById('activityFeed');
ACTIVITIES.forEach(a => {
  const item = document.createElement('div');
  item.className = 'activity-item';
  item.innerHTML = `
    <div class="activity-dot" style="background:${a.color};box-shadow:0 0 6px ${a.color}"></div>
    <div class="activity-text">${a.text}</div>
    <div class="activity-time">${a.time}</div>
  `;
  feed.appendChild(item);
});

// DNA strip
const strip = document.getElementById('dnaStrip');
const displaySeq = randSeq(80);
displaySeq.split('').forEach((b, i) => {
  const block = document.createElement('div');
  block.className = 'dna-block';
  block.dataset.b = b;
  block.textContent = b;
  block.style.animationDelay = (i * 0.012) + 's';
  strip.appendChild(block);
});

// Base stats rings
const total = Object.values(BASE_DIST).reduce((a, b) => a + b, 0);
const bsContainer = document.getElementById('baseStats');
const CIRC = 2 * Math.PI * 26; // r=26

Object.entries(BASE_DIST).forEach(([base, count]) => {
  const pct = Math.round(count / total * 100);
  const offset = CIRC - (pct / 100) * CIRC;
  const color = BASE_COLORS[base];

  const item = document.createElement('div');
  item.className = 'base-stat-item';
  item.innerHTML = `
    <div class="ring-wrap">
      <svg viewBox="0 0 64 64">
        <circle class="ring-bg" cx="32" cy="32" r="26"/>
        <circle class="ring-fill" cx="32" cy="32" r="26"
          stroke="${color}" stroke-dasharray="${CIRC}" stroke-dashoffset="${CIRC}"
          data-offset="${offset}" id="ring-${base}"/>
      </svg>
      <div class="ring-center" style="color:${color}">${pct}%</div>
    </div>
    <div class="base-stat-label" style="color:${color}">${base}</div>
    <div class="base-stat-count">${count} bases</div>
  `;
  bsContainer.appendChild(item);
});

// Seq table
const tbody = document.getElementById('seqTableBody');
SEQUENCES.forEach(s => {
  const preview = s.seq.split('').map(b =>
    `<div class="seq-preview-block" style="background:${BASE_COLORS[b]}55;border:1px solid ${BASE_COLORS[b]}88"></div>`
  ).join('');
  const qColor = s.quality >= 95 ? '#3dffd0' : s.quality >= 88 ? '#ffe156' : '#ff5f7e';
  const qPct = s.quality;

  const tr = document.createElement('tr');
  tr.innerHTML = `
    <td><span class="seq-id">${s.id}</span></td>
    <td style="font-size:0.78rem">${s.name}</td>
    <td><div class="seq-preview">${preview}</div></td>
    <td><span style="font-family:'DM Mono',monospace;font-size:0.7rem">${s.len.toLocaleString()} pb</span></td>
    <td>
      <div style="display:flex;align-items:center;gap:6px">
        <div class="quality-bar"><div class="quality-fill" style="width:${qPct}%;background:${qColor}"></div></div>
        <span style="font-family:'DM Mono',monospace;font-size:0.65rem;color:${qColor}">Q${qPct}</span>
      </div>
    </td>
    <td><span class="project-tag tag-active">OK</span></td>
  `;
  tbody.appendChild(tr);
});

// GC timeline
const gcContainer = document.getElementById('gcTimeline');
GC_DATA.forEach(g => {
  const row = document.createElement('div');
  row.className = 'gc-row';
  row.innerHTML = `
    <div class="gc-name">${g.name}</div>
    <div class="gc-bar-track">
      <div class="gc-bar-fill" style="width:0%;background:${g.color};box-shadow:0 0 8px ${g.color}55" data-w="${g.gc}%"></div>
    </div>
    <div class="gc-pct" style="color:${g.color}">${g.gc}%</div>
  `;
  gcContainer.appendChild(row);
});

// ── DELAYED ANIMATIONS ────────────────────────────────────────────────────────
setTimeout(() => {
  // Animate progress bars
  document.querySelectorAll('.progress-fill-thin').forEach(el => {
    el.style.width = el.dataset.w;
  });
  document.querySelectorAll('.gc-bar-fill').forEach(el => {
    el.style.width = el.dataset.w;
  });
  // Animate rings
  document.querySelectorAll('.ring-fill').forEach(el => {
    const offset = parseFloat(el.dataset.offset);
    el.style.transition = 'stroke-dashoffset 1.2s cubic-bezier(0.34, 1.56, 0.64, 1)';
    el.style.strokeDashoffset = offset;
  });
}, 500);
