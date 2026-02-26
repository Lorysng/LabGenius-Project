/**
 * ═══════════════════════════════════════════════
 *  LABGENIUS — INSCRIPTION.JS
 *  Formulaire multi-étapes + validation + SHA-256
 * ═══════════════════════════════════════════════
 */

document.addEventListener('DOMContentLoaded', () => {

    // ── Refs ──────────────────────────────────
    const form         = document.getElementById('SignupForm');
    const passwordInput= document.getElementById('password');
    const togglePwBtn  = document.getElementById('togglePw');
    const btnSubmit    = document.getElementById('btnSubmit');
    const btnText      = document.getElementById('btnText');
    const btnLoader    = document.getElementById('btnLoader');
    const successBox   = document.getElementById('successBox');
    const successMsg   = document.getElementById('successMsg');
    const progressBar  = document.getElementById('progressBar');
    const steps        = document.querySelectorAll('.step');

    let currentStep = 1;

    // ── Animation de la séquence ADN ──────────
    const BASES = ['A','T','G','C'];
    const seqEl = document.getElementById('seqRunning');
    if (seqEl) {
        setInterval(() => {
            const len = 12 + Math.floor(Math.random() * 6);
            seqEl.textContent = Array.from({length: len}, () =>
                BASES[Math.floor(Math.random() * 4)]
            ).join('') + '…';
        }, 1800);
    }

    // ── Navigation multi-étapes ────────────────
    window.goStep = function(target) {
        if (target > currentStep && !validateStep(currentStep)) return;

        document.getElementById(`step${currentStep}`).classList.remove('active');
        document.getElementById(`step${target}`).classList.add('active');

        // Mise à jour de la barre de progression
        progressBar.style.width = (target / 3 * 100) + '%';

        // Mise à jour des indicateurs d'étapes
        steps.forEach((s, i) => {
            const n = i + 1;
            s.classList.remove('active', 'done');
            if (n === target)      s.classList.add('active');
            else if (n < target)   s.classList.add('done');
        });

        currentStep = target;
    };

    // ── Validation par étape ───────────────────
    function validateStep(step) {
        if (step === 1) {
            const nom    = document.getElementById('nom').value.trim();
            const prenom = document.getElementById('prenom').value.trim();
            const dob    = document.getElementById('dob').value;
            if (!nom || !prenom || !dob) {
                shakeCard();
                return false;
            }
            return true;
        }
        if (step === 2) {
            const email = document.getElementById('email').value.trim();
            const tel   = document.getElementById('tel').value.trim();
            let ok = true;

            if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                showFieldError('errEmail', 'Adresse email invalide.');
                ok = false;
            } else {
                hideFieldError('errEmail');
            }

            if (!tel || tel.replace(/\s/g, '').length < 9) {
                showFieldError('errTel', 'Numéro de téléphone invalide.');
                ok = false;
            } else {
                hideFieldError('errTel');
            }

            if (!ok) shakeCard();
            return ok;
        }
        return true;
    }

    // ── Validation temps réel champs ──────────
    liveValidate('nom',    'checkNom',   v => v.trim().length >= 2);
    liveValidate('prenom', 'checkPrenom',v => v.trim().length >= 2);
    liveValidate('dob',    'checkDob',   v => v !== '');
    liveValidate('email',  'checkEmail', v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v));
    liveValidate('tel',    'checkTel',   v => v.replace(/\s/g,'').length >= 9);

    function liveValidate(fieldId, checkId, testFn) {
        const field = document.getElementById(fieldId);
        const check = document.getElementById(checkId);
        if (!field || !check) return;

        field.addEventListener('input', () => {
            const valid = testFn(field.value);
            check.textContent = valid ? '✓' : field.value ? '✗' : '';
            check.className   = 'input-check ' + (valid ? 'ok' : (field.value ? 'err' : ''));
            field.style.borderColor = valid
                ? 'rgba(0,255,136,.5)'
                : field.value ? 'rgba(255,107,53,.5)' : '';
        });
    }

    // ── Afficher/cacher le mot de passe ───────
    if (togglePwBtn) {
        togglePwBtn.addEventListener('click', () => {
            const shown = passwordInput.type === 'text';
            passwordInput.type = shown ? 'password' : 'text';
            togglePwBtn.textContent = shown ? '👁' : '🙈';
        });
    }

    // ── Force du mot de passe ─────────────────
    passwordInput.addEventListener('input', () => {
        const pw = passwordInput.value;
        const score = getStrength(pw);

        updateBars(score);
        updateCriteria(pw);

        // Bordure
        passwordInput.style.borderColor = pw.length === 0 ? ''
            : score >= 3 ? 'rgba(0,255,136,.5)'
            : score >= 2 ? 'rgba(255,204,0,.5)'
            : 'rgba(255,107,53,.5)';

        // Erreur en temps réel
        if (pw.length > 0 && score < 2) {
            showFieldError('errPassword', 'Mot de passe trop faible.');
        } else {
            hideFieldError('errPassword');
        }
    });

    function getStrength(pw) {
        let score = 0;
        if (pw.length >= 8)          score++;
        if (pw.includes('@'))         score++;
        if (/\d/.test(pw))            score++;
        if (pw.length >= 12)          score++;
        return score;
    }

    function updateBars(score) {
        const bars  = ['bar1','bar2','bar3','bar4'];
        const cls   = score <= 1 ? 'weak' : score === 2 ? 'medium' : 'strong';
        const label = { weak:'Faible', medium:'Moyen', strong:'Fort' };
        const pwLabel = document.getElementById('pwLabel');

        bars.forEach((id, i) => {
            const el = document.getElementById(id);
            el.className = 'pw-bar ' + (i < score ? cls : '');
        });

        if (pwLabel) {
            pwLabel.textContent = passwordInput.value ? label[cls] || '—' : '—';
            pwLabel.className   = 'pw-label ' + (passwordInput.value ? cls : '');
        }
    }

    function updateCriteria(pw) {
        setCrit('crit-len', pw.length >= 8);
        setCrit('crit-at',  pw.includes('@'));
        setCrit('crit-num', /\d/.test(pw));
    }

    function setCrit(id, ok) {
        const el = document.getElementById(id);
        if (!el) return;
        const text = el.textContent.substring(2);
        el.textContent = (ok ? '✓' : '✗') + ' ' + text;
        el.className = ok ? 'ok' : '';
    }

    // ── Soumission ────────────────────────────
    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const pw = passwordInput.value;
        if (getStrength(pw) < 2) {
            showFieldError('errPassword', 'Mot de passe invalide.');
            shakeCard(); return;
        }

        // Chargement
        setLoading(true);

        // Simulation délai réseau (à remplacer par un vrai appel API)
        await delay(1200);

        const formData = {
            nom:          document.getElementById('nom').value.trim(),
            prenom:       document.getElementById('prenom').value.trim(),
            dob:          document.getElementById('dob').value,
            email:        document.getElementById('email').value.trim(),
            tel:          document.getElementById('tel').value.trim(),
            passwordHash: CryptoJS.SHA256(pw).toString()
        };

        console.log('Nouvel utilisateur :', formData);

        setLoading(false);

        // Afficher succès
        form.style.display = 'none';
        document.querySelector('.progress-wrap').style.display = 'none';
        document.querySelector('.progress-steps').style.display = 'none';
        successBox.style.display  = 'block';
        successMsg.textContent    = `Bienvenue, ${formData.prenom} ! Votre compte LabGenius a été créé avec succès.`;
    });

    // ── Helpers ───────────────────────────────
    function showFieldError(id, msg) {
        const el = document.getElementById(id);
        if (!el) return;
        el.textContent = msg;
        el.classList.add('show');
    }

    function hideFieldError(id) {
        const el = document.getElementById(id);
        if (!el) return;
        el.classList.remove('show');
    }

    function setLoading(state) {
        btnText.style.display   = state ? 'none' : '';
        btnLoader.style.display = state ? 'inline-block' : 'none';
        btnSubmit.disabled = state;
    }

    function shakeCard() {
        const card = document.getElementById('card');
        card.style.animation = 'none';
        card.offsetHeight; // reflow
        card.style.animation = 'shake .4s ease';
        setTimeout(() => card.style.animation = '', 500);
    }

    function delay(ms) {
        return new Promise(r => setTimeout(r, ms));
    }

});
