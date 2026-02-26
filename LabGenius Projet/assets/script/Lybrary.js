
// ══════════════════════════════════════════
// DATA
// ══════════════════════════════════════════
const GENES = [
  {id:"GFP-001",name:"GFP",fullName:"Green Fluorescent Protein",category:"Reporter",catColor:"#00ff88",organism:"Aequorea victoria",description:"Protéine fluorescente verte, émission à 509 nm. Standard de référence pour l'imagerie cellulaire.",sequence:"ATGAGTAAAGGAGAAGAACTTTTCACTGGAGTTGTCCCAATTCTTGTTGAATTAGATGGTGATGTTAATGGGCAC",tags:["fluorescence","imagerie","marqueur"]},
  {id:"mCHERRY-002",name:"mCherry",fullName:"Monomeric Cherry",category:"Reporter",catColor:"#00ff88",organism:"Discosoma sp.",description:"Fluorophore rouge monomérique, excitation 587 nm. Idéal pour la co-localisation avec GFP.",sequence:"ATGGTGAGCAAGGGCGAGGAGGATAACATGGCCATCATCAAGGAGTTCATGCGCTTCAAGGTGCACATGGAG",tags:["fluorescence","rouge","FRET"]},
  {id:"TETR-003",name:"tetR",fullName:"Tetracycline Repressor",category:"Régulateur",catColor:"#00e5ff",organism:"E. coli Tn10",description:"Répresseur inductible par aTc. Pilier des circuits génétiques toggle switch.",sequence:"ATGTCTAGATTAGATAAAAGTTTTGAACTGATGTTCAGAATTATATTCCTGCTTGGCCTGATAAAGCTGGT",tags:["répresseur","aTc","circuit"]},
  {id:"LACI-004",name:"lacI",fullName:"Lac Repressor",category:"Régulateur",catColor:"#00e5ff",organism:"E. coli K-12",description:"Répresseur historique du système lac, inhibé par l'IPTG. Fondement de la biologie moléculaire.",sequence:"ATGAAACCAGTAACGTTATACGATGTCGCAGAGTATGCCGGTGTCTCTTATCAGACCGTTTCCCGCGTGGTG",tags:["répresseur","IPTG","lac"]},
  {id:"AMPR-005",name:"ampR",fullName:"Ampicillin Resistance",category:"Résistance",catColor:"#ff6b35",organism:"Tn3 transposon",description:"β-lactamase TEM-1. Marqueur de sélection standard dans les vecteurs plasmidiques.",sequence:"ATGAGTATTCAACATTTCCGTGTCGCCCTTATTCCCTTTTTTGCGGCATTTTGCCTTCCTGTTTTTGCTCACCC",tags:["résistance","sélection","β-lactamase"]},
  {id:"KAN-006",name:"kanR",fullName:"Kanamycin Resistance",category:"Résistance",catColor:"#ff6b35",organism:"Tn903",description:"Résistance kanamycine/néomycine. Permet la double sélection avec ampR.",sequence:"ATGATTGAACAAGATGGATTGCACGCAGGTTCTCCGGCCGCTTGGGTGGAGAGGCTATTCGGCTATGACTG",tags:["résistance","kanamycine","sélection"]},
  {id:"T7RNAP-007",name:"T7 RNAP",fullName:"T7 RNA Polymerase",category:"Enzyme",catColor:"#bf5fff",organism:"T7 Bacteriophage",description:"ARN polymérase hautement spécifique. Permet une surexpression massive de gènes d'intérêt.",sequence:"ATGAACACGATTAACATCGCTAAGAACGACTTCTCTGACATCGAACTGGCTGCTATCCCGTTCAACACTCTG",tags:["polymérase","T7","expression"]},
  {id:"CAS9-008",name:"Cas9",fullName:"CRISPR-Associated Protein 9",category:"Enzyme",catColor:"#bf5fff",organism:"S. pyogenes",description:"Endonucléase CRISPR guidée par ARN. Révolution de l'édition précise du génome.",sequence:"ATGGACTATAAGGACCACGACGGAGACTACAAGGATCATGATATTGATTACAAAGACGATGACGATAAG",tags:["CRISPR","édition","genome"]}
];

let favorites = new Set(JSON.parse(localStorage.getItem('gl2_favs')||'[]'));
let loaded    = new Set(JSON.parse(localStorage.getItem('gl2_loaded')||'[]'));
let history   = JSON.parse(localStorage.getItem('gl2_hist')||'[]');
let currentFilter='all', searchQ='', isRunning=false;
let phpUrl = localStorage.getItem('gl2_phpUrl')||'';

if(phpUrl){ document.getElementById('phpUrl').value=phpUrl; pingPhp(); }

// ══════════════════════════════════════════
// LOCAL ENGINE (JS — mirrors PHP logic)
// ══════════════════════════════════════════
const ENGINE = {
  transcribe(seq){
    seq=seq.toUpperCase();
    const rna=seq.replace(/T/g,'U');
    const pos=[...seq].reduce((a,b,i)=>b==='T'?[...a,i]:a,[]);
    const gc=[...rna].filter(b=>b==='G'||b==='C').length;
    return{success:true,operation:'transcription',input:seq,output:rna,changed_count:pos.length,changed_positions:pos,
      stats:{length:rna.length,U_count:[...rna].filter(b=>b==='U').length,gc_content:+(gc/rna.length*100).toFixed(1)},
      description:`ADN → ARN : ${pos.length} Thymine(s) remplacée(s) par Uracile.`};
  },
  mutate(seq,count=1){
    seq=seq.toUpperCase();
    const BASES=['A','T','C','G'],arr=[...seq];
    const pos=[...Array(arr.length).keys()].sort(()=>Math.random()-.5).slice(0,Math.min(count,arr.length));
    const mutations=pos.map(p=>{
      const orig=arr[p],cands=BASES.filter(b=>b!==orig),mut=cands[Math.floor(Math.random()*cands.length)];
      const purines=['A','G'],type=(purines.includes(orig)===purines.includes(mut))?'transition':'transversion';
      arr[p]=mut; return{position:p,original:orig,mutated:mut,type};
    });
    const out=arr.join(''),id=[...seq].filter((b,i)=>b===out[i]).length;
    const gcB=[...seq].filter(b=>b==='G'||b==='C').length,gcA=[...out].filter(b=>b==='G'||b==='C').length;
    return{success:true,operation:'mutation',input:seq,output:out,mutations,
      stats:{mutations_count:mutations.length,identity_percent:+(id/seq.length*100).toFixed(1),
             gc_before:+(gcB/seq.length*100).toFixed(1),gc_after:+(gcA/out.length*100).toFixed(1)},
      description:`${mutations.length} mutation(s) appliquée(s) sur la séquence.`};
  },
  synthesize(seq){
    seq=seq.toUpperCase();
    const MAP={A:'T',T:'A',C:'G',G:'C'};
    const comp=[...seq].map(b=>MAP[b]).join(''),anti=comp.split('').reverse().join('');
    const pairs=[...seq].map((b,i)=>({pos:i,sense:b,anti:comp[i],bond:b==='A'||b==='T'?2:3}));
    const bonds=pairs.reduce((s,p)=>s+p.bond,0),gc=[...seq].filter(b=>b==='G'||b==='C').length;
    const tm=seq.length<=14?2*(seq.length-gc)+4*gc:+(64.9+41*(gc-16.4)/seq.length).toFixed(1);
    return{success:true,operation:'synthesis',input:seq,complement:comp,antiparallel:anti,pairs,
      stats:{length:seq.length,total_bonds:bonds,gc_content:+(gc/seq.length*100).toFixed(1),tm_estimate:tm},
      description:`Brin complémentaire synthétisé. ${bonds} liaisons hydrogène totales.`};
  }
};

async function callEngine(action,seq,extra={}){
  if(phpUrl){
    try{
      const r=await fetch(phpUrl,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,sequence:seq,...extra})});
      const d=await r.json();
      setStatus(true); return d;
    }catch(e){setStatus(false);}
  }
  return ENGINE[action](seq,extra.count||1);
}

function setStatus(ok){
  document.getElementById('statusDot').className='status-dot'+(ok?' ok':'');
  document.getElementById('statusText').textContent=ok?'PHP connecté':'JS local';
}

async function pingPhp(){
  if(!phpUrl)return;
  try{const r=await fetch(phpUrl);const d=await r.json();if(d.name)setStatus(true);}catch(e){}
}

function setPhpUrl(){
  phpUrl=document.getElementById('phpUrl').value.trim();
  localStorage.setItem('gl2_phpUrl',phpUrl);
  pingPhp(); toast('URL PHP sauvegardée');
}

// ══════════════════════════════════════════
// LIBRARY
// ══════════════════════════════════════════
function getFiltered(){
  return GENES.filter(g=>{
    const q=searchQ.toLowerCase();
    const ms=!q||g.name.toLowerCase().includes(q)||g.fullName.toLowerCase().includes(q)||g.tags.some(t=>t.includes(q))||g.description.toLowerCase().includes(q);
    const mf=currentFilter==='all'?true:currentFilter==='favs'?favorites.has(g.id):g.category===currentFilter;
    return ms&&mf;
  });
}

function colorBases(seq,type='dna'){
  return [...seq].map(b=>{
    if(type==='rna'&&b==='U')return`<span class="base-U">${b}</span>`;
    return{A:`<span class="base-A">${b}</span>`,T:`<span class="base-T">${b}</span>`,C:`<span class="base-C">${b}</span>`,G:`<span class="base-G">${b}</span>`}[b]||b;
  }).join('');
}

function colorMutated(orig,out,mutations){
  const mpos=new Set(mutations.map(m=>m.position));
  return [...out].map((b,i)=>mpos.has(i)?`<span class="base-mut">${b}</span>`:colorBases(b)).join('');
}

function renderLib(){
  const list=document.getElementById('genesList');
  const genes=getFiltered();
  if(!genes.length){list.innerHTML='<p style="font-family:\'Space Mono\',monospace;font-size:11px;color:var(--muted);text-align:center;padding:30px">Aucun gène trouvé</p>';return;}
  list.innerHTML=genes.map((g,i)=>`
<div class="gene-card" style="--cat-color:${g.catColor};animation-delay:${i*.04}s">
  <div class="card-top">
    <div><div class="gene-name">${g.name}</div><div class="gene-meta">${g.id} · ${g.organism}</div></div>
    <div class="card-btns">
      <button class="cbtn ${favorites.has(g.id)?'fav-on':''}" onclick="toggleFav('${g.id}')">⭐</button>
      <button class="cbtn ${loaded.has(g.id)?'loaded-on':''}" onclick="toggleLoad('${g.id}')">↓</button>
    </div>
  </div>
  <span class="cat-badge" style="color:${g.catColor};border-color:${g.catColor}33;background:${g.catColor}0f">◆ ${g.category}</span>
  <p class="desc">${g.description}</p>
  <div class="seq-box"><div class="seq-lbl">Séquence ADN (5'→3')</div><div class="seq">${colorBases(g.sequence)}</div></div>
  <div class="tags">${g.tags.map(t=>`<span class="tag">${t}</span>`).join('')}</div>
  <button class="use-btn" onclick="useGene('${g.id}')">→ Envoyer au moteur</button>
</div>`).join('');
}

function toggleFav(id){
  favorites.has(id)?favorites.delete(id):favorites.add(id);
  localStorage.setItem('gl2_favs',JSON.stringify([...favorites]));
  renderLib();
  toast(favorites.has(id)?'⭐ Ajouté aux favoris':'Retiré des favoris');
}

function toggleLoad(id){
  const g=GENES.find(x=>x.id===id);
  loaded.has(id)?loaded.delete(id):loaded.add(id);
  localStorage.setItem('gl2_loaded',JSON.stringify([...loaded]));
  renderLib();
  toast(loaded.has(id)?`↓ ${g.name} chargé`:`${g.name} déchargé`);
}

function useGene(id){
  const g=GENES.find(x=>x.id===id);
  document.getElementById('seqInput').value=g.sequence;
  updateLen();
  document.getElementById('seqInput').scrollIntoView({behavior:'smooth'});
  toast(`${g.name} envoyé au moteur 🧬`);
}

// ══════════════════════════════════════════
// ENGINE UI
// ══════════════════════════════════════════
function updateLen(){
  const s=document.getElementById('seqInput').value.trim().toUpperCase();
  document.getElementById('seqLen').textContent=`${s.length} bp`;
  const err=document.getElementById('seqError');
  const v=s?validate(s):null;
  if(v){err.textContent=v;err.style.display='block';}else{err.style.display='none';}
}

function validate(s){
  if(s.length<3)return'Minimum 3 bases requises.';
  if(!/^[ATCGatcg]+$/.test(s))return'Bases invalides (A, T, C, G uniquement).';
  return null;
}

function toggleMutOpts(){
  document.getElementById('mutOpts').classList.toggle('show');
}

async function runOp(action){
  if(isRunning)return;
  const seq=document.getElementById('seqInput').value.trim().toUpperCase();
  const err=validate(seq)||(seq?null:'Séquence vide.');
  if(err){
    const el=document.getElementById('seqError');
    el.textContent=err;el.style.display='block';
    toast('⚠ '+err);return;
  }
  isRunning=true;
  showLoading(action);
  const count=parseInt(document.getElementById('mutCount').value)||1;
  const data=await callEngine(action,seq,{count});
  isRunning=false;
  renderResult(data);
  addToHistory(data);
  if(action==='mutate')document.getElementById('mutOpts').classList.remove('show');
}

function showLoading(action){
  const names={transcribe:'Transcription',mutate:'Mutation',synthesize:'Synthèse'};
  const colors={transcribe:'trans',mutate:'mut',synthesize:'syn'};
  const ra=document.getElementById('resultArea');
  ra.className=`result-area ${colors[action]}`;
  ra.innerHTML=`<div class="result-header"><div class="result-op"><div class="spinner"></div>&nbsp;${names[action]} en cours…</div></div><div class="result-body"></div>`;
}

function renderResult(d){
  if(!d||!d.success){toast('Erreur: '+(d&&d.error||'inconnue'));return;}
  const colorClass={transcription:'trans',mutation:'mut',synthesis:'syn'}[d.operation]||'';
  const labels={transcription:'🧬 Transcription — ADN → ARN',mutation:'⚡ Mutation',synthesis:'🔗 Synthèse — Brin complémentaire'};
  const ra=document.getElementById('resultArea');
  ra.className=`result-area ${colorClass}`;

  let body='';

  if(d.operation==='transcription'){
    body=`
      <div class="seq-box"><div class="seq-lbl">ADN entrant (5'→3')</div><div class="seq">${colorBases(d.input)}</div></div>
      <div class="seq-box"><div class="seq-lbl">ARN messager produit (5'→3')</div><div class="seq">${colorBases(d.output,'rna')}</div></div>
      <div class="stats-grid">
        <div class="stat-card"><div class="sv">${d.stats.length}</div><div class="sk">Nucléotides</div></div>
        <div class="stat-card"><div class="sv" style="color:var(--trans)">${d.stats.U_count}</div><div class="sk">Uraciles ↑</div></div>
        <div class="stat-card"><div class="sv">${d.stats.gc_content}%</div><div class="sk">G+C content</div></div>
      </div>`;
  } else if(d.operation==='mutation'){
    body=`
      <div class="seq-box"><div class="seq-lbl">Séquence originale</div><div class="seq">${colorBases(d.input)}</div></div>
      <div class="seq-box"><div class="seq-lbl">Séquence mutée</div><div class="seq">${colorMutated(d.input,d.output,d.mutations)}</div></div>
      <div style="margin-top:10px">${d.mutations.map(m=>`
        <div class="mut-row">
          <span class="mut-pos">pos.${m.position+1}</span>
          <span class="base-${m.original}">${m.original}</span>
          <span class="mut-arrow">→</span>
          <span class="base-mut">${m.mutated}</span>
          <span class="mut-type ${m.type}">${m.type}</span>
        </div>`).join('')}</div>
      <div class="stats-grid">
        <div class="stat-card"><div class="sv" style="color:var(--mut)">${d.stats.mutations_count}</div><div class="sk">Mutations</div></div>
        <div class="stat-card"><div class="sv">${d.stats.identity_percent}%</div><div class="sk">Identité</div></div>
        <div class="stat-card"><div class="sv">${d.stats.gc_before}→${d.stats.gc_after}%</div><div class="sk">G+C</div></div>
      </div>`;
  } else if(d.operation==='synthesis'){
    const comp=d.complement,bonds=[...d.input].map(b=>b==='A'||b==='T'?'╎╎':'╎╎╎').join('');
    body=`
      <div class="ds-wrap">
        <div class="ds-line">5'─${colorBases(d.input)}─3'</div>
        <div class="ds-bonds-line">&nbsp;&nbsp;&nbsp;${bonds}</div>
        <div class="ds-line" style="color:var(--muted)">3'─${colorBases(comp)}─5'</div>
      </div>
      <div class="seq-box"><div class="seq-lbl">Brin anti-parallèle (5'→3')</div><div class="seq">${colorBases(d.antiparallel)}</div></div>
      <div class="stats-grid">
        <div class="stat-card"><div class="sv">${d.stats.total_bonds}</div><div class="sk">Liaisons H</div></div>
        <div class="stat-card"><div class="sv">${d.stats.gc_content}%</div><div class="sk">G+C content</div></div>
        <div class="stat-card"><div class="sv">${d.stats.tm_estimate}°C</div><div class="sk">Tm estimée</div></div>
      </div>`;
  }

  ra.innerHTML=`
    <div class="result-header">
      <div class="result-op">${labels[d.operation]}</div>
      <button class="result-copy" onclick="copyOut()">Copier</button>
    </div>
    <div class="result-body">${body}<p class="result-desc">${d.description}</p></div>`;

  window._lastResult=d;
}

function copyOut(){
  if(!window._lastResult)return;
  const d=window._lastResult,txt=d.output||d.antiparallel||'';
  navigator.clipboard.writeText(txt.replace(/5'-|-3'/g,''));
  toast('Séquence copiée ✓');
}

// ══════════════════════════════════════════
// HISTORY
// ══════════════════════════════════════════
function addToHistory(d){
  const opKey={transcription:'T',mutation:'M',synthesis:'S'}[d.operation];
  history.unshift({op:opKey,input:d.input,output:d.output||d.antiparallel||'',time:new Date().toLocaleTimeString('fr',{hour:'2-digit',minute:'2-digit'}),data:d});
  history=history.slice(0,8);
  localStorage.setItem('gl2_hist',JSON.stringify(history));
  renderHistory();
}

function renderHistory(){
  const el=document.getElementById('historyList');
  if(!history.length){el.innerHTML='<p style="font-family:\'Space Mono\',monospace;font-size:10px;color:var(--muted);text-align:center;padding:14px">Aucune opération effectuée</p>';return;}
  el.innerHTML=history.map(h=>`
    <div class="history-item" onclick='restoreFromHistory(${JSON.stringify(h.data).replace(/</g,"&lt;")})'>
      <span class="h-op ${h.op}">${{T:'Transcription',M:'Mutation',S:'Synthèse'}[h.op]}</span>
      <span class="h-seq">${h.input.substring(0,18)}… → ${h.output.substring(0,10)}…</span>
      <span class="h-time">${h.time}</span>
    </div>`).join('');
}

function restoreFromHistory(data){
  document.getElementById('seqInput').value=data.input;
  updateLen(); renderResult(data);
}

// ══════════════════════════════════════════
// TOAST
// ══════════════════════════════════════════
function toast(msg){
  const t=document.getElementById('toast');
  t.textContent=msg;t.className='toast show';
  clearTimeout(t._t);t._t=setTimeout(()=>t.className='toast',2400);
}

// ══════════════════════════════════════════
// EVENTS
// ══════════════════════════════════════════
document.getElementById('searchInput').addEventListener('input',e=>{searchQ=e.target.value;renderLib();});
document.getElementById('seqInput').addEventListener('input',updateLen);
document.querySelectorAll('.fpill').forEach(btn=>btn.addEventListener('click',()=>{
  document.querySelectorAll('.fpill').forEach(b=>b.classList.remove('active'));
  btn.classList.add('active');
  currentFilter=btn.dataset.f;
  renderLib();
}));

renderLib();
renderHistory();

