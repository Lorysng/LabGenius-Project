# 🧬 LabGenius — Plateforme Web de Génétique

Votre ADN, notre priorité.

LabGenius est une application web front-end dédiée à la génétique et à la bio-informatique. Elle permet d'explorer des données génomiques, de simuler des séquençages ADN, de consulter une documentation scientifique et de mettre en relation les utilisateurs avec des professionnels de santé.

##  Membre du Groupe 

-  **BAYDOUN MALACK** 
-  **NGUEMBO LORYS**
-  **LOCKO IZYA**
   



## 📁 Structure du projet LabGenius

LabGenius/
│
├── HTML_Acceuille.html          # Page d'accueil principale
├── activités.html               # Suivi des séquençages et activités du labo
├── laboratoire.html             # Interface du laboratoire virtuel
├── ADN.html                     # Module de visualisation ADN
├── SimulationADN.html           # Simulateur interactif d'ADN
├── document.html                # Documentation scientifique
├── genomic-library.html         # Bibliothèque génomique (v1)
├── genomic-library__1_.html     # Bibliothèque génomique (v2 enrichie)
├── genome-sequencer.html        # Éditeur de génome (GeneForge)
├── dna-synthesis-machine.html   # Machine de synthèse ADN
├── lab-dashboard.html           # Tableau de bord NexGen Lab
├── Proféssionnel.html           # Espace professionnels de santé
├── contact.html                 # Formulaire de contact
├── connexion.html               # Page de connexion
├── inscription.html             # Page d'inscription (multi-étapes)
│
├── assets/
│   ├── css/
│   │   └── Acceuil.css          # Feuille de style globale (Design System)
│   └── vidéos/                  # Vidéos de fond pour les sections héros
│
├── Thémesombre.js               # Script : toggle thème + animation constellation
├── connexion.js                 # Script : validation formulaire de connexion
├── inscription.js               # Script : validation formulaire d'inscription
│
└── logo/
    └── Gemini_Generated_Image_skkyfrskkyfrskky.png   # Logo LabGenius  


## 🎨 Design System (`Acceuil.css`)

Toutes les pages partagent ont une feuille de style commune qui définit :

- **Thèmes** : mode sombre (par défaut) et mode clair, basculables via `data-theme="light"`
- **Variables CSS** : couleurs, typographie, espacements, ombres, gradients
- **Composants réutilisables** : header sticky, cartes glassmorphism (`.lab-card`), barre de recherche, boutons (`.btn-primary`, `.btn-secondary`), footer
- **Animations** : effets `slideUp`, `pulse-dot`, transitions globales
- **Responsive** : breakpoints à 768px et 1024px

### Palette principale

`--bg-main` / `#0b1c2d` / Fond sombre principal 
`--primary` / Violet/Cyan / Boutons, liens actifs 
`--primary-cyan` / `#00e5ff` / Accents, hovers 
`--text-main` / `#ffffff` / Texte principal
`--text-muted` / `#a0aec0`/ Texte secondaire 

---

## 🌐 Pages et fonctionnalités

### Pages principales


| `HTML_Acceuille.html` Landing page avec vidéo héro, présentation des services 
| `activités.html` Présente le Tableau de bord des séquençages en cours et le journal du labo 
| `laboratoire.html` Mise en place d'un Laboratoire virtuel interactif 
| `document.html` Explication scientifique sur la structure de l'ADN 
| `ADN.html`  Visualisation et explication de l'ADN 
| `SimulationADN.html` Simulation animée de la réplication ADN 
| `Proféssionnel.html`  Outils cliniques pour généticiens et biologistes 
| `contact.html`  Formulaire de contact avec carte de géolocalisation 

### Modules génomiques avancés

`genomic-library.html`  Bibliothèque de séquences génomiques avec système de favoris 
`genomic-library__1_.html` Moteur génomique avec filtres avancés (transcrits, mutations, variants)
`genome-sequencer.html`  Éditeur de génome GeneForge avec visualisation des bases A/T/C/G 
`dna-synthesis-machine.html`  Interface de machine de synthèse ADN (style terminal industriel) 
`lab-dashboard.html` Tableau de bord analytique avec graphiques en temps réel 

### Authentification

`connexion.html` Formulaire de connexion avec hachage SHA-256 (CryptoJS)
`inscription.html` Inscription ce fait en multi-étapes (Identité → Contact → Mot de passe) avec indicateur de force 


## ⚙️ Scripts JavaScript

### `Thémesombre.js`
Gère deux fonctionnalités principales :
1. **Toggle de thème** (clair/sombre) avec persistance via `localStorage`
2. **Animation de constellation** : canvas plein écran avec particules interactives qui réagissent au mouvement de la souris

### `connexion.js`
- Validation en temps réel du mot de passe (8 caractères min. + symbole `@`)
- Hachage SHA-256 du mot de passe avant envoi (via CryptoJS)
- Simulation des boutons d'authentification sociale (Google, iCloud)

### `inscription.js`
- Formulaire multi-étapes avec barre de progression
- Validation de chaque champ (nom, prénom, date, email, téléphone, mot de passe)
- Indicateur visuel de force du mot de passe (4 niveaux)


## 🔗 Dépendances externes (CDN)

Librairie

 on a utilisé un :[Tailwind CSS](https://cdn.tailwindcss.com) pour la Classes utilitaires pour la mise en page 

 un [Font Awesome 6.5](https://cdnjs.cloudflare.com) pour les Icônes 

 un [Google Fonts](https://fonts.google.com) pour les Polices d'écritures : Inter, Fira Code, Syne, Space Mono, Plus Jakarta Sans 

 une [CryptoJS 4.1.1](https://cdnjs.cloudflare.com) pour le Hachage SHA-256 pour les mots de passe 

## 📐 Navigation du site

Accueil (HTML_Acceuille.html)
├── Laboratoire
├── Activités
│   └── Bibliothèque génomique
├── Documentation (ADN)
│   └── Simulation ADN
├── Professionnels
└── Contact

Modules avancés (standalone)
├── Genome Sequencer (GeneForge)
├── DNA Synthesis Machine
└── NexGen Lab Dashboard

Authentification
├── Connexion
└── Inscription 

## 🔒 Sécurité

- Les mots de passe sont hachés côté client avec **SHA-256** (CryptoJS) avant toute transmission
- Validation des formulaires en temps réel avec retour visuel immédiat
- Les données sociales (Google, iCloud) sont simulées / aucune donnée réelle n'est envoyée


## 📍 Informations du projet

**Projet** LabGenius 
**Localisation**  123 Rue de la Science, Pointe-Noire, République du Congo
**Email** contact@labgenius.fr 
**Téléphone**  +242 06 123 4567 
**Année**  2026 
**Licence**  Tous droits réservés © 2026 LabGenius 

*LabGenius — La génétique du futur, accessible aujourd'hui.*


## Note de Fin 

Ce projet est **100% statique** (HTML/CSS/JS). 

Aucun serveur backend n'a été utilise, et pour cela nous nous excusons , cela à été du à un problème qui est survenu et par manque de temps nous avons préféré présenter cela à la place.
