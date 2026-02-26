
const GENES = [
  {
    id: "GFP-001",
    name: "GFP",
    fullName: "Green Fluorescent Protein",
    category: "Reporter",
    catColor: "#00ff88",
    organism: "Aequorea victoria",
    description: "Protéine fluorescente verte emblématique, émettant à 509 nm. Standard de référence pour l'imagerie cellulaire et les fusions protéiques.",
    sequence: "ATGAGTAAAGGAGAAGAACTTTTCACTGGAGTTGTCCCAATTCTTGTTGAATTAGATGGTGATGTTAATGGGCACAAATTTTCTGTCAGT",
    tags: ["fluorescence", "imagerie", "marqueur", "GFP"],
    ref: "Chalfie et al., 1994"
  },
  {
    id: "mCHERRY-002",
    name: "mCherry",
    fullName: "Monomeric Cherry",
    category: "Reporter",
    catColor: "#00ff88",
    organism: "Discosoma sp.",
    description: "Fluorophore rouge monomérique, excitation à 587 nm et émission à 610 nm. Idéal pour la co-localisation avec GFP.",
    sequence: "ATGGTGAGCAAGGGCGAGGAGGATAACATGGCCATCATCAAGGAGTTCATGCGCTTCAAGGTGCACATGGAGGGCTCC",
    tags: ["fluorescence", "rouge", "monomère", "co-localisation"],
    ref: "Shaner et al., 2004"
  },
  {
    id: "TETR-003",
    name: "tetR",
    fullName: "Tetracycline Repressor",
    category: "Régulateur",
    catColor: "#00e5ff",
    organism: "E. coli Tn10",
    description: "Répresseur inductible par la tétracycline/aTc. Utilisé dans les circuits génétiques pour le contrôle précis de l'expression.",
    sequence: "ATGTCTAGATTAGATAAAAGTTTTGAACTGATGTTCAGAATTATATTCCTGCTTGGCCTGATAAAGCTGGT",
    tags: ["répresseur", "aTc", "inductible", "circuit"],
    ref: "Hillen & Berens, 1994"
  },
  {
    id: "LACI-004",
    name: "lacI",
    fullName: "Lac Repressor",
    category: "Régulateur",
    catColor: "#00e5ff",
    organism: "E. coli K-12",
    description: "Répresseur historique du système lac, inhibé par l'IPTG. Pilier de la biologie moléculaire et de l'ingénierie génétique.",
    sequence: "ATGAAACCAGTAACGTTATACGATGTCGCAGAGTATGCCGGTGTCTCTTATCAGACCGTTTCCCGCGTGGTGAACCAGG",
    tags: ["répresseur", "IPTG", "lac", "inductible"],
    ref: "Jacob & Monod, 1961"
  },
  {
    id: "AMPR-005",
    name: "ampR",
    fullName: "Ampicillin Resistance",
    category: "Résistance",
    catColor: "#ff6b35",
    organism: "Tn3 transposon",
    description: "Gène de résistance à l'ampicilline encodant la β-lactamase TEM-1. Marqueur de sélection standard dans les plasmides clonage.",
    sequence: "ATGAGTATTCAACATTTCCGTGTCGCCCTTATTCCCTTTTTTGCGGCATTTTGCCTTCCTGTTTTTGCTCACCC",
    tags: ["résistance", "sélection", "β-lactamase", "ampicilline"],
    ref: "Sutcliffe, 1978"
  },
  {
    id: "KAN-006",
    name: "kanR",
    fullName: "Kanamycin Resistance",
    category: "Résistance",
    catColor: "#ff6b35",
    organism: "Tn903",
    description: "Gène de résistance à la kanamycine/néomycine. Permet la double sélection avec ampR sur des vecteurs distincts.",
    sequence: "ATGATTGAACAAGATGGATTGCACGCAGGTTCTCCGGCCGCTTGGGTGGAGAGGCTATTCGGCTATGACTG",
    tags: ["résistance", "kanamycine", "néomycine", "sélection"],
    ref: "Beck et al., 1982"
  },
  {
    id: "T7RNAP-007",
    name: "T7 RNAP",
    fullName: "T7 RNA Polymerase",
    category: "Enzyme",
    catColor: "#bf5fff",
    organism: "T7 Bacteriophage",
    description: "ARN polymérase du phage T7, hautement spécifique de son promoteur. Permet une surexpression massive de gènes d'intérêt.",
    sequence: "ATGAACACGATTAACATCGCTAAGAACGACTTCTCTGACATCGAACTGGCTGCTATCCCGTTCAACACTCTG",
    tags: ["polymérase", "T7", "expression", "phage"],
    ref: "Studier & Moffatt, 1986"
  },
  {
    id: "CAS9-008",
    name: "Cas9",
    fullName: "CRISPR-Associated Protein 9",
    category: "Enzyme",
    catColor: "#bf5fff",
    organism: "Streptococcus pyogenes",
    description: "Endonucléase révolutionnaire du système CRISPR. Permet l'édition précise du génome guidée par un ARN guide.",
    sequence: "ATGGACTATAAGGACCACGACGGAGACTACAAGGATCATGATATTGATTACAAAGACGATGACGATAAG",
    tags: ["CRISPR", "édition", "endonucléase", "SpCas9"],
    ref: "Jinek et al., 2012"
  },
  {
    id: "YFP-009",
    name: "YFP",
    fullName: "Yellow Fluorescent Protein",
    category: "Reporter",
    catColor: "#00ff88",
    organism: "Derived from GFP",
    description: "Variant jaune de GFP (Em. 527 nm). Excellent partenaire FRET avec CFP pour mesurer les interactions protéines-protéines en cellule vivante.",
    sequence: "ATGGTGAGCAAGGGCGAGGAGCTGTTCACCGGGGTGGTGCCCATCCTGGTCGAGCTGGACGGCGACGTAAACGGCCAC",
    tags: ["FRET", "fluorescence", "jaune", "interaction"],
    ref: "Ormö et al., 1996"
  },
  {
    id: "CMVP-010",
    name: "CMV",
    fullName: "CMV Promoter",
    category: "Régulateur",
    catColor: "#00e5ff",
    organism: "Cytomegalovirus",
    description: "Promoteur constitutif fort pour l'expression dans les cellules mammifères. Élément incontournable des vecteurs d'expression eucaryotes.",
    sequence: "GACATTGATTATTGACTAGTTATTAATAGTAATCAATTACGGGGTCATTAGTTCATAGCCCATATATGG",
    tags: ["promoteur", "constitutif", "mammifère", "CMV"],
    ref: "Boshart et al., 1985"
  }
];

let favorites = new Set(JSON.parse(localStorage.getItem('glab_favs') || '[]'));
let loaded = new Set(JSON.parse(localStorage.getItem('glab_loaded') || '[]'));
let currentFilter = 'all';
let searchQuery = '';

function saveFavs() { localStorage.setItem('glab_favs', JSON.stringify([...favorites])); }
function saveLoaded() { localStorage.setItem('glab_loaded', JSON.stringify([...loaded])); }

function showToast(msg, type='') {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.className = 'toast show ' + type;
  clearTimeout(t._timer);
  t._timer = setTimeout(() => { t.className = 'toast'; }, 2600);
}

function updateStats() {
  document.getElementById('totalCount').textContent = GENES.length;
  document.getElementById('favCount').textContent = favorites.size;
  document.getElementById('loadedCount').textContent = loaded.size;
}

function getFilteredGenes() {
  return GENES.filter(g => {
    const q = searchQuery.toLowerCase();
    const matchSearch = !q || 
      g.name.toLowerCase().includes(q) ||
      g.fullName.toLowerCase().includes(q) ||
      g.description.toLowerCase().includes(q) ||
      g.tags.some(t => t.toLowerCase().includes(q)) ||
      g.sequence.toLowerCase().includes(q);

    const matchFilter = currentFilter === 'all' ? true :
      currentFilter === 'favs' ? favorites.has(g.id) :
      g.category === currentFilter;

    return matchSearch && matchFilter;
  });
}

function renderGenes() {
  const grid = document.getElementById('genesGrid');
  const genes = getFilteredGenes();
  
  const label = document.getElementById('sectionLabel');
  if (currentFilter === 'favs') label.textContent = `Favoris (${genes.length})`;
  else if (currentFilter === 'all') label.textContent = `Tous les gènes (${genes.length})`;
  else label.textContent = `${currentFilter} (${genes.length})`;

  if (genes.length === 0) {
    grid.innerHTML = `<div class="empty">⌀ Aucun gène trouvé<br><span style="font-size:10px;margin-top:6px;display:block">Modifiez vos critères de recherche</span></div>`;
    return;
  }

  grid.innerHTML = genes.map((g, i) => {
    const isFav = favorites.has(g.id);
    const isLoaded = loaded.has(g.id);
    return `
    <div class="gene-card ${isLoaded ? 'loaded' : ''}" style="--cat-color:${g.catColor}; animation-delay:${i * 0.05}s">
      <div class="card-header">
        <div>
          <div class="gene-name">${g.name}</div>
          <div class="gene-id">${g.id} · ${g.organism}</div>
        </div>
        <div class="card-actions">
          <button class="btn-icon fav-btn ${isFav ? 'active' : ''}" onclick="toggleFav('${g.id}')" title="Favori">⭐</button>
          <button class="btn-icon load-btn ${isLoaded ? 'active' : ''}" onclick="toggleLoad('${g.id}')" title="Charger / Décharger">↓</button>
        </div>
      </div>
      <span class="category-badge" style="color:${g.catColor};border-color:${g.catColor}33;background:${g.catColor}10">
        ◆ ${g.category}
      </span>
      <p class="description">${g.description}</p>
      <div class="sequence-wrap">
        <div class="seq-label">Séquence partielle (5'→3')</div>
        <div class="sequence">${g.sequence}</div>
      </div>
      <div class="tags">
        ${g.tags.map(t => `<span class="tag">${t}</span>`).join('')}
      </div>
      <span class="loaded-chip">✓ Chargé dans l'espace de travail</span>
    </div>`;
  }).join('');

  updateStats();
}

function toggleFav(id) {
  if (favorites.has(id)) {
    favorites.delete(id);
    showToast('Retiré des favoris', 'unload');
  } else {
    favorites.add(id);
    showToast('⭐ Ajouté aux favoris', 'fav');
  }
  saveFavs();
  renderGenes();
}

function toggleLoad(id) {
  const gene = GENES.find(g => g.id === id);
  if (loaded.has(id)) {
    loaded.delete(id);
    showToast(`${gene.name} déchargé`, 'unload');
  } else {
    loaded.add(id);
    showToast(`↓ ${gene.name} chargé dans l'espace de travail`);
  }
  saveLoaded();
  renderGenes();
}

// Filters
document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.dataset.filter;
    renderGenes();
  });
});

// Search
document.getElementById('searchInput').addEventListener('input', e => {
  searchQuery = e.target.value;
  renderGenes();
});

renderGenes();