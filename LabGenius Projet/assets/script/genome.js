let sequence = '';
let insertBase = 'A';
let filterActive = null;

const complement = { A: 'T', T: 'A', C: 'G', G: 'C' };

// Set insert base
function setInsertBase(b) {
  insertBase = b;
  document.querySelectorAll('.btn-base').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.base === b);
  });
}

setInsertBase('A');

// Load sequence from input
function loadFromInput() {
  const val = document.getElementById('seqInput').value.toUpperCase().replace(/[^ATCG]/g, '');
  if (val) {
    sequence = val;
    render();
  }
}

function clearSeq() {
  sequence = '';
  document.getElementById('seqInput').value = '';
  render();
}

function randomSeq(n) {
  const bases = 'ATCG';
  sequence = Array.from({length: n}, () => bases[Math.floor(Math.random() * 4)]).join('');
  document.getElementById('seqInput').value = sequence;
  render();
}

function doComplement() {
  if (!sequence) return;
  sequence = sequence.split('').map(b => complement[b] || b).join('');
  document.getElementById('seqInput').value = sequence;
  render();
}

function doReverse() {
  if (!sequence) return;
  sequence = sequence.split('').reverse().join('');
  document.getElementById('seqInput').value = sequence;
  render();
}

function doRevComp() {
  if (!sequence) return;
  sequence = sequence.split('').reverse().map(b => complement[b] || b).join('');
  document.getElementById('seqInput').value = sequence;
  render();
}

function loadSampleBRCA() {
  sequence = 'ATGGATTTATCTGCTCTTCGCGTTGAAGAAGTACAAAATGTCATTAATGCTATGCAGAAAATCTTAG';
  document.getElementById('seqInput').value = sequence;
  render();
}

function loadSampleTP53() {
  sequence = 'ATGGAGGAGCCGCAGTCAGATCCTAGCGTTGACCCCTGCACCTCCTGCACCAGCCAGACTCGGGTTGCCCCGAGGGCAGCTCAGGAT';
  document.getElementById('seqInput').value = sequence;
  render();
}

function filterBase(b) {
  filterActive = filterActive === b ? null : b;
  render();
}

function render() {
  updateStats();
  renderSeq();
  renderHistogram();
}

function updateStats() {
  const len = sequence.length;
  const gc = len ? ((sequence.split('').filter(b => b === 'G' || b === 'C').length / len) * 100).toFixed(1) : 0;
  const mw = (len * 330 / 1000).toFixed(1);

  document.getElementById('statLen').textContent = len;
  document.getElementById('statGC').textContent = gc + '%';
  document.getElementById('statMw').textContent = mw;
  document.getElementById('gcPct').textContent = gc + '%';
  document.getElementById('gcFill').style.width = gc + '%';
  document.getElementById('seqLen').textContent = len + ' pb';
}

function renderSeq() {
  const track = document.getElementById('seqTrack');
  if (!sequence) {
    track.innerHTML = '<div style="color:var(--dim);font-size:0.75rem;padding:1rem">Aucune séquence chargée.</div>';
    return;
  }

  const frag = document.createDocumentFragment();

  // Position numbers
  const posRow = document.createElement('div');
  posRow.className = 'pos-track';
  sequence.split('').forEach((_, i) => {
    const p = document.createElement('div');
    p.className = 'pos-num';
    if (i % 5 === 0) p.textContent = i + 1;
    posRow.appendChild(p);
  });

  // 5'→3' strand
  const label5 = document.createElement('div');
  label5.className = 'track-label';
  label5.textContent = "5' → 3'  (Brin sens)";

  const row = document.createElement('div');
  row.className = 'nucleotides';

  sequence.split('').forEach((base, i) => {
    const nuc = document.createElement('div');
    nuc.className = 'nuc' + (filterActive && base !== filterActive ? '' : '');
    nuc.dataset.base = base;
    nuc.dataset.pos = i;
    nuc.textContent = base;
    nuc.style.animationDelay = Math.min(i * 0.02, 1) + 's';
    if (filterActive && base !== filterActive) {
      nuc.style.opacity = '0.15';
    } else {
      nuc.style.opacity = '1';
    }
    nuc.addEventListener('click', () => onNucClick(i));
    nuc.addEventListener('mouseenter', (e) => showTooltip(e, base, i));
    nuc.addEventListener('mouseleave', hideTooltip);
    row.appendChild(nuc);
  });

  // Bridge
  const bridge = document.createElement('div');
  bridge.className = 'bridge';
  sequence.split('').forEach(() => {
    const b = document.createElement('div');
    b.className = 'bridge-line';
    b.innerHTML = '<span></span>';
    bridge.appendChild(b);
  });

  // Complement strand
  const label3 = document.createElement('div');
  label3.className = 'track-label';
  label3.textContent = "3' ← 5'  (Brin antisens)";

  const rowComp = document.createElement('div');
  rowComp.className = 'nucleotides';

  sequence.split('').forEach((base, i) => {
    const c = complement[base] || base;
    const nuc = document.createElement('div');
    nuc.className = 'nuc nuc-comp';
    nuc.dataset.base = c;
    nuc.textContent = c;
    nuc.style.animationDelay = Math.min(i * 0.02, 1) + 's';
    if (filterActive && c !== filterActive) {
      nuc.style.opacity = '0.1';
    } else {
      nuc.style.opacity = '0.65';
    }
    rowComp.appendChild(nuc);
  });

  frag.appendChild(posRow);
  frag.appendChild(label5);
  frag.appendChild(row);
  frag.appendChild(bridge);
  frag.appendChild(label3);
  frag.appendChild(rowComp);
  track.innerHTML = '';
  track.appendChild(frag);
}

function onNucClick(i) {
  const newSeq = sequence.split('');
  newSeq[i] = insertBase;
  sequence = newSeq.join('');
  document.getElementById('seqInput').value = sequence;
  render();
  // Highlight the changed nuc
  setTimeout(() => {
    const nucs = document.querySelectorAll('#seqTrack .nucleotides:first-of-type .nuc');
    if (nucs[i]) {
      nucs[i].classList.add('highlighted');
      setTimeout(() => nucs[i].classList.remove('highlighted'), 600);
    }
  }, 50);
}

function showTooltip(e, base, pos) {
  const names = { A: 'Adénine', T: 'Thymine', C: 'Cytosine', G: 'Guanine' };
  const pairs = { A: 'T', T: 'A', C: 'G', G: 'C' };
  const tt = document.getElementById('tooltip');
  tt.innerHTML = `<strong style="color:var(--${base})">${base}</strong> — ${names[base]}<br><span style="color:var(--dim)">Position: ${pos + 1} | Paire: ${pairs[base]}</span>`;
  tt.style.display = 'block';
  tt.style.left = (e.clientX + 12) + 'px';
  tt.style.top = (e.clientY - 40) + 'px';
}

function hideTooltip() {
  document.getElementById('tooltip').style.display = 'none';
}

function renderHistogram() {
  const counts = { A: 0, T: 0, C: 0, G: 0 };
  sequence.split('').forEach(b => { if (counts[b] !== undefined) counts[b]++; });
  const total = sequence.length || 1;
  const max = Math.max(...Object.values(counts), 1);

  ['A', 'T', 'C', 'G'].forEach(b => {
    const pct = Math.round(counts[b] / total * 100);
    const h = Math.round(counts[b] / max * 60);
    const bar = document.getElementById('bar' + b);
    bar.style.height = h + 'px';
    bar.dataset.pct = pct;
    document.getElementById('cnt' + b).textContent = counts[b];
  });
}

function searchMotif() {
  const motif = document.getElementById('motifInput').value.toUpperCase().replace(/[^ATCG]/g, '');
  const result = document.getElementById('motifResult');
  if (!motif || !sequence) { result.textContent = ''; return; }

  const positions = [];
  let idx = 0;
  while ((idx = sequence.indexOf(motif, idx)) !== -1) {
    positions.push(idx + 1);
    idx++;
  }

  if (positions.length === 0) {
    result.innerHTML = `Motif <span>${motif}</span> introuvable dans la séquence.`;
  } else {
    result.innerHTML = `Motif <span>${motif}</span> trouvé <span>${positions.length}×</span> — Positions : <span>${positions.join(', ')}</span>`;
    // Highlight in display
    highlightMotifInDisplay(motif, positions);
  }
}

function highlightMotifInDisplay(motif, positions) {
  const nucs = document.querySelectorAll('#seqTrack .nucleotides:first-of-type .nuc');
  // Reset
  nucs.forEach(n => n.classList.remove('highlighted'));
  positions.forEach(pos => {
    for (let j = 0; j < motif.length; j++) {
      if (nucs[pos - 1 + j]) nucs[pos - 1 + j].classList.add('highlighted');
    }
  });
}

function clearMotif() {
  document.getElementById('motifInput').value = '';
  document.getElementById('motifResult').textContent = '';
  document.querySelectorAll('.nuc.highlighted').forEach(n => n.classList.remove('highlighted'));
}

// Keyboard support on input
document.getElementById('seqInput').addEventListener('keydown', e => {
  if (e.key === 'Enter') { e.preventDefault(); loadFromInput(); }
});

document.getElementById('motifInput').addEventListener('keydown', e => {
  if (e.key === 'Enter') searchMotif();
});

// Initialize with a sample
loadSampleBRCA();