
document.addEventListener("DOMContentLoaded", () => {
    const btn = document.getElementById("theme-toggle");
    const htmlElement = document.documentElement;

    // 1. Vérifier si un choix a déjà été fait précédemment
    const savedTheme = localStorage.getItem("theme") || "dark";
    htmlElement.setAttribute("data-theme", savedTheme);

    // 2. Écouteur de clic
    btn.addEventListener("click", () => {
        const currentTheme = htmlElement.getAttribute("data-theme");
        const newTheme = currentTheme === "dark" ? "light" : "dark";
        
        // Appliquer le thème
        htmlElement.setAttribute("data-theme", newTheme);
        
        // Sauvegarder pour la prochaine visite
        localStorage.setItem("theme", newTheme);
        
        console.log(`Mode labo activé : ${newTheme}`);
    });
});
const canvas = document.getElementById('constellation-canvas');
const ctx = canvas.getContext('2d');

let particles = [];
const particleCount = 100;
const connectionDistance = 150;
let mouse = { x: null, y: null, radius: 150 };

// --- Configuration initiale & Redimensionnement ---
function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

window.addEventListener('resize', resize);
window.addEventListener('mousemove', (e) => {
    mouse.x = e.x;
    mouse.y = e.y;
});

window.addEventListener('mouseout', () => {
    mouse.x = null;
    mouse.y = null;
});

// --- Classe Particle ---
class Particle {
    constructor() {
        this.reset();
    }

    reset() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        // Vitesse de croisière
        this.vx = (Math.random() - 0.5) * 0.8;
        this.vy = (Math.random() - 0.5) * 0.8;
        this.radius = Math.random() * 2 + 1;
        this.density = (Math.random() * 20) + 1; // Force de réaction à la souris
    }

    update() {
        // 1. Mouvement naturel
        this.x += this.vx;
        this.y += this.vy;

        // Rebond sur les bords
        if (this.x < 0 || this.x > canvas.width) this.vx *= -1;
        if (this.y < 0 || this.y > canvas.height) this.vy *= -1;

        // 2. Interaction Mouse (Répulsion)
        if (mouse.x !== null) {
            let dx = mouse.x - this.x;
            let dy = mouse.y - this.y;
            let distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance < mouse.radius) {
                let forceDirectionX = dx / distance;
                let forceDirectionY = dy / distance;
                let force = (mouse.radius - distance) / mouse.radius;
                
                // On soustrait pour éloigner la particule du curseur
                this.x -= forceDirectionX * force * this.density;
                this.y -= forceDirectionY * force * this.density;
            }
        }
    }

    draw() {
        // Récupère dynamiquement la couleur primaire de ton CSS
        const primaryColor = getComputedStyle(document.documentElement).getPropertyValue('--primary').trim();
        ctx.fillStyle = primaryColor;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();
    }
}

// --- Boucle d'animation ---
function init() {
    particles = [];
    resize();
    for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle());
    }
}

function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Déterminer la couleur des traits selon le thème
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    const lineColor = isLight ? 'rgba(92, 21, 107, 0.1)' : 'rgba(123, 92, 255, 0.15)';

    for (let i = 0; i < particles.length; i++) {
        particles[i].update();
        particles[i].draw();

        // Dessiner les lignes entre les points proches
        for (let j = i + 1; j < particles.length; j++) {
            const dx = particles[i].x - particles[j].x;
            const dy = particles[i].y - particles[j].y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < connectionDistance) {
                ctx.strokeStyle = lineColor;
                ctx.lineWidth = 1 - (distance / connectionDistance);
                ctx.beginPath();
                ctx.moveTo(particles[i].x, particles[i].y);
                ctx.lineTo(particles[j].x, particles[j].y);
                ctx.stroke();
            }
        }
    }
    requestAnimationFrame(animate);
}

init();
animate();