const BASES = ['A','T','G','C'];
const COMPLEMENTS = {A:'T',T:'A',G:'C',C:'G'};
const STAGE_LABELS = [
  ['DÉNATURATION','Rupture liaisons H · 95°C'],
  ['HYBRIDATION','Appariement amorces · 55°C'],
  ['ÉLONGATION','Polymérase ADN · 72°C'],
  ['REFROIDISSEMENT','Stabilisation chaîne · 4°C'],
  ['VÉRIFICATION','Contrôle qualité · analyse'],
  ['ASSEMBLAGE','Encodage & packaging'],
];
const RELIABILITY = { high: 0.98, medium: 0.85, low: 0.60 };

let state = 'idle'; // idle | running | aborted
let animFrame = null;
let startTime = null;
let sequence = [];
let progress = 0;
let errors = 0;
let bpSynth = 0;
let currentStage = -1;
let timerInterval = null;
let tempInterval = null;
let aborted = false;

// Generate helix
function buildHelix() {
  const track = document.getElementById('helixTrack');
  track.innerHTML = '';
  const pairs = 20;
  const bases = ['A','T','G','C','A','T','G','C','A','T','G','C','A','T','G','C','A','T','G','C'];
  for(let i=0;i<pairs;i++){
    const b = bases[i % bases.length];
    const bc = COMPLEMENTS[b];
    const pair = document.createElement('div');
    pair.className = 'helix-pair';
    pair.innerHTML = `
      <div class="helix-base base-bg-${b}">${b}</div>
      <div class="helix-connector"></div>
      <div class="helix-base base-bg-${bc}">${bc}</div>
    `;
    track.appendChild(pair);
  }
}
buildHelix();

// Generate random sequence
function generateSequence(len) {
  return Array.from({length:len}, ()=>BASES[Math.floor(Math.random()*4)]);
}

// Render sequence
function renderSequence(seq, synthIdx = -1) {
  const el = document.getElementById('seqDisplay');
  let html = '';
  for(let i=0;i<seq.length;i++){
    if(i > 0 && i % 10 === 0) html += ' ';
    const cls = i < synthIdx ? `base-${seq[i]}` : i === synthIdx ? `base-${seq[i]}` : 'style="opacity:0.25"';
    if(i < synthIdx) {
      html += `<span class="base-${seq[i]}">${seq[i]}</span>`;
    } else if(i === synthIdx) {
      html += `<span class="base-${seq[i]}" style="text-shadow:0 0 8px currentColor;font-size:15px">${seq[i]}</span>`;
    } else {
      html += `<span style="opacity:0.2;color:#3a6070">${seq[i]}</span>`;
    }
  }
  el.innerHTML = html;
}

// Log
function log(msg, type='') {
  const area = document.getElementById('logArea');
  const now = new Date();
  const ts = String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0')+':'+String(now.getSeconds()).padStart(2,'0');
  const line = document.createElement('div');
  line.className = 'log-line';
  line.innerHTML = `<span class="log-time">[${ts}]</span><span class="log-msg ${type}">${msg}</span>`;
  area.appendChild(line);
  area.scrollTop = area.scrollHeight;
}

// Stage update
function setStage(idx) {
  for(let i=0;i<6;i++){
    const el = document.getElementById('s'+i);
    if(i < idx) { el.className='stage done'; }
    else if(i === idx) { el.className='stage active'; }
    else { el.className='stage'; }
  }
  currentStage = idx;
  const sub = document.getElementById('subLabel');
  if(STAGE_LABELS[idx]) sub.textContent = STAGE_LABELS[idx][0]+' · '+STAGE_LABELS[idx][1];
}

function setFailStage(idx) {
  for(let i=0;i<=idx;i++){
    const el = document.getElementById('s'+i);
    el.className = i < idx ? 'stage done' : 'stage failed';
  }
}

// Temperature animation
let baseTemp = 72;
function startTempAnim() {
  const temps = [95, 55, 72, 4, 22, 22];
  tempInterval = setInterval(()=>{
    const t = temps[currentStage] || 22;
    const wobble = (Math.random()-0.5)*2;
    document.getElementById('tempVal').textContent = (t+wobble).toFixed(1)+'°C';
  }, 300);
}

// Particles
function spawnParticles(x, y, color, count=6) {
  for(let i=0;i<count;i++){
    const p = document.createElement('div');
    p.className = 'particle';
    p.style.left = (x + (Math.random()-0.5)*60)+'px';
    p.style.top = (y + (Math.random()-0.5)*30)+'px';
    p.style.background = color;
    p.style.boxShadow = `0 0 8px ${color}`;
    p.style.animationDuration = (1.5+Math.random())+'s';
    document.body.appendChild(p);
    setTimeout(()=>p.remove(), 2500);
  }
}

// Main synthesis
async function startSynthesis() {
  if(state === 'running') return;
  state = 'running';
  aborted = false;

  document.getElementById('btnStart').disabled = true;
  document.getElementById('btnAbort').disabled = false;

  const len = parseInt(document.getElementById('seqLen').value);
  const speed = parseInt(document.getElementById('speedSlider').value);
  const reliability = RELIABILITY[document.getElementById('reliabilityMode').value];

  sequence = generateSequence(len);
  renderSequence(sequence, -1);
  progress = 0; errors = 0; bpSynth = 0;
  startTime = Date.now();

  document.getElementById('mainFill').className = 'progress-fill';
  document.getElementById('mainFill').style.width = '0%';
  document.getElementById('pctDisplay').textContent = '0%';
  document.getElementById('valBP').textContent = '0';
  document.getElementById('valErr').textContent = '0';
  document.getElementById('valFide').textContent = '—';

  // Reset stages
  for(let i=0;i<6;i++) document.getElementById('s'+i).className='stage';
  document.getElementById('helixTrack').classList.add('running');

  startTempAnim();

  log('═══ DÉMARRAGE SYNTHÈSE ═══', 'info');
  log(`Séquence: ${len} bp · Mode: ${document.getElementById('reliabilityMode').value.toUpperCase()}`);
  log(`Fiabilité: ${(reliability*100).toFixed(0)}% · Vitesse: ×${speed}`);

  // Timer
  timerInterval = setInterval(()=>{
    if(state !== 'running') return;
    document.getElementById('valTime').textContent = ((Date.now()-startTime)/1000).toFixed(1)+'s';
  }, 100);

  // STAGE 0: Denaturation
  setStage(0);
  log('Phase 1/6 · Dénaturation · 95°C', 'info');
  await stageProgress(0, 15, speed);
  if(aborted) return finishAborted();

  // STAGE 1: Annealing
  setStage(1);
  log('Phase 2/6 · Hybridation amorces · 55°C');
  await stageProgress(15, 28, speed);
  if(aborted) return finishAborted();

  // STAGE 2: Elongation (main synthesis)
  setStage(2);
  log('Phase 3/6 · Élongation · 72°C', 'info');
  
  const bpDelay = Math.max(20, 200 / speed);
  for(let i=0;i<len;i++){
    if(aborted) return finishAborted();

    await sleep(bpDelay + Math.random()*bpDelay*0.5);
    
    // Error injection
    const hasError = Math.random() > reliability;
    if(hasError) {
      errors++;
      document.getElementById('valErr').textContent = errors;
      document.getElementById('valErr').style.color = 'var(--accent3)';
      log(`⚠ Erreur d'incorporation · position ${i+1}/${len}`, 'warn');
    }

    bpSynth++;
    document.getElementById('valBP').textContent = bpSynth;
    
    // Update progress (stage 2 = 28% to 75%)
    const stageProgress2 = i / (len-1);
    progress = 28 + stageProgress2 * 47;
    updateProgress(progress);
    renderSequence(sequence, i);

    if(i % 10 === 9) log(`Incorporation ${bpSynth}/${len} bp`);

    // Check critical failure
    if(errors > len * 0.3) {
      await sleep(400);
      return finishError(`Trop d'erreurs détectées (${errors} sur ${len} bp). Chaîne instable.`);
    }
  }

  renderSequence(sequence, len);

  if(aborted) return finishAborted();

  // STAGE 3: Cooling
  setStage(3);
  log('Phase 4/6 · Refroidissement · 4°C');
  await stageProgress(75, 85, speed);
  if(aborted) return finishAborted();

  // STAGE 4: Verification
  setStage(4);
  log('Phase 5/6 · Vérification séquence', 'info');
  await stageProgress(85, 95, speed);
  if(aborted) return finishAborted();
  
  // Random fail during verification
  if(errors > 0 && Math.random() < 0.3) {
    log('❌ ERREUR CRITIQUE · Contrôle qualité échoué', 'err');
    setFailStage(4);
    return finishError(`Vérification échouée · ${errors} erreur(s) détectée(s). La séquence ne correspond pas au profil cible.`);
  }

  // STAGE 5: Assembly
  setStage(5);
  log('Phase 6/6 · Assemblage final', 'info');
  await stageProgress(95, 100, speed);
  if(aborted) return finishAborted();

  finishSuccess();
}

function updateProgress(pct) {
  document.getElementById('mainFill').style.width = pct+'%';
  document.getElementById('pctDisplay').textContent = Math.round(pct)+'%';
  document.getElementById('subFill').style.width = pct+'%';

  const elapsed = (Date.now() - startTime) / 1000;
  const fidelity = bpSynth > 0 ? ((bpSynth - errors) / bpSynth * 100).toFixed(1) : '—';
  document.getElementById('valFide').textContent = fidelity + (bpSynth > 0 ? '%' : '');
}

async function stageProgress(from, to, speed) {
  const steps = 30;
  const delay = Math.max(10, (400/speed));
  for(let i=0;i<=steps;i++){
    if(aborted) return;
    progress = from + (to-from)*(i/steps);
    updateProgress(progress);
    await sleep(delay);
  }
}

function sleep(ms) { return new Promise(r=>setTimeout(r,ms)); }

function finishSuccess() {
  clearTimers();
  state = 'done';
  document.getElementById('mainFill').className = 'progress-fill success';
  document.getElementById('helixTrack').classList.remove('running');
  document.getElementById('btnAbort').disabled = true;
  
  // Stages all done
  for(let i=0;i<6;i++) document.getElementById('s'+i).className='stage done';

  const elapsed = ((Date.now()-startTime)/1000).toFixed(1);
  const fidelity = ((bpSynth-errors)/bpSynth*100).toFixed(2);
  
  log('═══ SYNTHÈSE RÉUSSIE ═══', 'ok');
  log(`Durée: ${elapsed}s · Fidélité: ${fidelity}%`, 'ok');

  // Particles
  for(let i=0;i<8;i++) {
    setTimeout(()=>{
      spawnParticles(
        window.innerWidth/2 + (Math.random()-0.5)*300,
        window.innerHeight/2,
        '#00ff88', 8
      );
    }, i*150);
  }

  setTimeout(()=>{
    document.getElementById('resultCard').className = 'result-card success-card';
    document.getElementById('resultIcon').textContent = '🧬';
    document.getElementById('resultTitle').className = 'result-title success-text';
    document.getElementById('resultTitle').textContent = 'SYNTHÈSE RÉUSSIE';
    document.getElementById('resultDetail').innerHTML = `
      Séquence de <span>${bpSynth} bp</span> synthétisée avec succès<br>
      Fidélité finale · <span>${fidelity}%</span><br>
      Erreurs détectées · <span>${errors}</span><br>
      Durée totale · <span>${elapsed}s</span>
    `;
    document.getElementById('resultOverlay').classList.add('show');
  }, 600);
}

function finishError(reason) {
  clearTimers();
  state = 'error';
  document.getElementById('mainFill').className = 'progress-fill error';
  document.getElementById('helixTrack').classList.remove('running');
  document.getElementById('btnAbort').disabled = true;
  
  log('═══ ÉCHEC CRITIQUE ═══', 'err');
  log(reason, 'err');

  for(let i=0;i<4;i++) {
    setTimeout(()=>{
      spawnParticles(window.innerWidth/2, window.innerHeight/2, '#ff3d6e', 6);
    }, i*100);
  }

  setTimeout(()=>{
    const elapsed = ((Date.now()-startTime)/1000).toFixed(1);
    document.getElementById('resultCard').className = 'result-card error-card';
    document.getElementById('resultIcon').textContent = '⚠️';
    document.getElementById('resultTitle').className = 'result-title error-text';
    document.getElementById('resultTitle').textContent = 'SYNTHÈSE ÉCHOUÉE';
    document.getElementById('resultDetail').innerHTML = `
      <span style="color:var(--accent3)">${reason}</span><br><br>
      BP synthétisés · <span>${bpSynth}</span><br>
      Erreurs · <span>${errors}</span><br>
      Durée · <span>${elapsed}s</span>
    `;
    document.getElementById('resultOverlay').classList.add('show');
  }, 600);
}

function finishAborted() {
  clearTimers();
  state = 'aborted';
  document.getElementById('mainFill').className = 'progress-fill error';
  document.getElementById('helixTrack').classList.remove('running');
  document.getElementById('btnAbort').disabled = true;
  log('═══ ARRÊT D\'URGENCE ACTIVÉ ═══', 'err');
}

function abortSynthesis() {
  aborted = true;
  state = 'aborted';
  log('ARRÊT D\'URGENCE · Interruption en cours...', 'err');
}

function clearTimers() {
  clearInterval(timerInterval);
  clearInterval(tempInterval);
  document.getElementById('tempVal').textContent = '22.0°C';
}

function resetSynthesis() {
  aborted = true;
  clearTimers();
  state = 'idle';
  progress = 0; errors = 0; bpSynth = 0;
  sequence = [];

  document.getElementById('btnStart').disabled = false;
  document.getElementById('btnAbort').disabled = true;
  document.getElementById('mainFill').className = 'progress-fill';
  document.getElementById('mainFill').style.width = '0%';
  document.getElementById('pctDisplay').textContent = '0%';
  document.getElementById('subFill').style.width = '0%';
  document.getElementById('subLabel').textContent = 'DÉNATURATION ██████';
  document.getElementById('seqDisplay').innerHTML = '— EN ATTENTE —';
  document.getElementById('valBP').textContent = '0';
  document.getElementById('valErr').textContent = '0';
  document.getElementById('valErr').style.color = '';
  document.getElementById('valTime').textContent = '0.0s';
  document.getElementById('valFide').textContent = '—';
  document.getElementById('helixTrack').classList.remove('running');
  document.getElementById('tempVal').textContent = '72.0°C';
  for(let i=0;i<6;i++) document.getElementById('s'+i).className='stage';
  document.getElementById('logArea').innerHTML = '';
  log('Système réinitialisé · Prêt pour nouvelle synthèse');
}

function closeResult() {
  document.getElementById('resultOverlay').classList.remove('show');
  document.getElementById('btnStart').disabled = false;
}

// Speed slider
document.getElementById('speedSlider').addEventListener('input', function() {
  document.getElementById('speedVal').textContent = '×'+this.value;
});

// Initial log
log('BIO-LAB SYSTEMS v4.2.1 · Initialisé', 'info');
log('Séquenceur ADN · En ligne', 'ok');
log('Prêt · Configurer les paramètres puis LANCER');

