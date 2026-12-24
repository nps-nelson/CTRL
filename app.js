(() => {
  'use strict';

  const STORAGE_USERS_KEY = 'vidtry_ctrl_users_v1';
  const STORAGE_SESSION_KEY = 'vidtry_ctrl_session_v1';

  const authView = document.getElementById('auth-view');
  const okayView = document.getElementById('okay-view');
  const authTitle = document.getElementById('auth-title');
  const authSubtitle = document.getElementById('auth-subtitle');
  const modeTabs = document.querySelector('.mode-tabs');
  const tabLogin = document.getElementById('tab-login');
  const tabSignup = document.getElementById('tab-signup');
  const switchPrompt = document.getElementById('switch-prompt');
  const authForm = document.getElementById('auth-form');
  const nameWrap = document.getElementById('field-name-wrap');
  const confirmWrap = document.getElementById('field-confirm-wrap');
  const inputName = document.getElementById('input-name');
  const inputEmail = document.getElementById('input-email');
  const inputPassword = document.getElementById('input-password');
  const inputConfirm = document.getElementById('input-confirm');
  const togglePasswordBtn = document.getElementById('toggle-password');
  const strengthWrap = document.getElementById('strength-wrap');
  const strengthFill = document.getElementById('strength-fill');
  const strengthText = document.getElementById('strength-text');
  const feedback = document.getElementById('form-feedback');
  const submitBtn = document.getElementById('btn-submit');
  const submitLabel = document.getElementById('submit-label');
  const btnGoogle = document.getElementById('btn-google');
  const btnGithub = document.getElementById('btn-github');
  const btnLogout = document.getElementById('btn-logout');
  const burstCanvas = document.getElementById('burst-canvas');

  // Éléments du modal de chargement animé
  const loadingOverlay = document.getElementById('loading-overlay');
  const loadingTitle = document.getElementById('loading-title');
  const loadingSubtitle = document.getElementById('loading-subtitle');
  const loadingProgressBar = document.getElementById('loading-progress-bar');

  let mode = 'login';
  let busy = false;
  let particleRaf = null;

  /* ---------------- Utilitaires ---------------- */
  function setFeedback(message, isSuccess = false) {
    feedback.textContent = message || '';
    feedback.classList.toggle('is-success', Boolean(isSuccess));
  }

  function setLoading(button, loading) {
    busy = loading;
    [btnGoogle, btnGithub, submitBtn].forEach((b) => {
      b.disabled = loading;
    });
    if (button) {
      button.classList.toggle('is-loading', loading);
    }
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
  }

  async function hashPassword(plain) {
    if (window.crypto && window.crypto.subtle) {
      const data = new TextEncoder().encode(`vidtry::${plain}`);
      const buf = await window.crypto.subtle.digest('SHA-256', data);
      return Array.from(new Uint8Array(buf))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
    return `fallback_${btoa(unescape(encodeURIComponent(plain)))}`;
  }

  function readUsers() {
    try {
      const raw = localStorage.getItem(STORAGE_USERS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function writeUsers(users) {
    try {
      localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(users));
    } catch {
      // Stockage indisponible
    }
  }

  /* ---------------- Animation de chargement séquentielle ---------------- */
  async function runAuthLoadingSequence(type, customTitle, onFinished) {
    loadingOverlay.hidden = false;
    loadingOverlay.classList.add('is-active');
    loadingOverlay.setAttribute('aria-hidden', 'false');

    if (type === 'signup') {
      loadingTitle.textContent = 'Nous créons votre compte';
    } else if (type === 'login') {
      loadingTitle.textContent = 'Connexion en cours';
    } else {
      loadingTitle.textContent = customTitle || 'Connexion sécurisée';
    }

    const steps = [
      { progress: 20, subtitle: 'Initialisation de la session VidTry...' },
      { progress: 55, subtitle: type === 'signup' ? 'Génération du profil &amp; stockage...' : 'Vérification des accès...' },
      { progress: 85, subtitle: 'Sécurisation de la connexion...' },
      { progress: 100, subtitle: 'Presque prêt...' }
    ];

    for (const step of steps) {
      loadingProgressBar.style.width = `${step.progress}%`;
      loadingSubtitle.innerHTML = step.subtitle;
      await new Promise((r) => setTimeout(r, 380));
    }

    await new Promise((r) => setTimeout(r, 220));

    loadingOverlay.classList.remove('is-active');
    loadingOverlay.setAttribute('aria-hidden', 'true');
    loadingOverlay.hidden = true;

    if (onFinished) onFinished();
  }

  /* ---------------- Bascule Connexion / Inscription ---------------- */
  function setMode(nextMode) {
    mode = nextMode;
    const isSignup = mode === 'signup';

    modeTabs.classList.toggle('is-signup', isSignup);
    tabLogin.classList.toggle('active', !isSignup);
    tabLogin.setAttribute('aria-selected', String(!isSignup));
    tabSignup.classList.toggle('active', isSignup);
    tabSignup.setAttribute('aria-selected', String(isSignup));

    nameWrap.classList.toggle('open', isSignup);
    nameWrap.setAttribute('aria-hidden', String(!isSignup));
    inputName.tabIndex = isSignup ? 0 : -1;

    confirmWrap.classList.toggle('open', isSignup);
    confirmWrap.setAttribute('aria-hidden', String(!isSignup));
    inputConfirm.tabIndex = isSignup ? 0 : -1;

    inputPassword.autocomplete = isSignup ? 'new-password' : 'current-password';
    strengthWrap.hidden = !isSignup || inputPassword.value.length === 0;

    if (isSignup) {
      authTitle.innerHTML = 'Rejoindre <span class="gradient-text">VidTry</span>';
      authSubtitle.textContent = 'Créez votre compte gratuit en quelques secondes.';
      submitLabel.textContent = 'Créer mon compte';
      switchPrompt.innerHTML =
        'Déjà un compte ? <button type="button" class="link-btn" id="switch-mode-btn">Se connecter</button>';
    } else {
      authTitle.innerHTML = 'Connectez-vous à <span class="gradient-text">VidTry</span>';
      authSubtitle.textContent = 'Accédez à vos téléchargements HD & MP3 et à votre historique.';
      submitLabel.textContent = 'Se connecter';
      switchPrompt.innerHTML =
        'Pas encore de compte ? <button type="button" class="link-btn" id="switch-mode-btn">Créer un compte</button>';
    }

    const nextSwitchBtn = document.getElementById('switch-mode-btn');
    if (nextSwitchBtn) {
      nextSwitchBtn.addEventListener('click', () => {
        setMode(mode === 'login' ? 'signup' : 'login');
      });
    }

    setFeedback('');
  }

  tabLogin.addEventListener('click', () => setMode('login'));
  tabSignup.addEventListener('click', () => setMode('signup'));
  const initialSwitchBtn = document.getElementById('switch-mode-btn');
  if (initialSwitchBtn) {
    initialSwitchBtn.addEventListener('click', () => {
      setMode(mode === 'login' ? 'signup' : 'login');
    });
  }

  /* ---------------- Affichage mot de passe ---------------- */
  togglePasswordBtn.addEventListener('click', () => {
    const visible = inputPassword.type === 'text';
    inputPassword.type = visible ? 'password' : 'text';
    inputConfirm.type = visible ? 'password' : 'text';
    togglePasswordBtn.classList.toggle('visible', !visible);
    togglePasswordBtn.setAttribute('aria-pressed', String(!visible));
    togglePasswordBtn.setAttribute(
      'aria-label',
      visible ? 'Afficher le mot de passe' : 'Masquer le mot de passe'
    );
  });

  /* ---------------- Force du mot de passe ---------------- */
  function updateStrength(value) {
    if (mode !== 'signup' || value.length === 0) {
      strengthWrap.hidden = true;
      return;
    }
    strengthWrap.hidden = false;

    let score = 0;
    if (value.length >= 6) score++;
    if (value.length >= 10) score++;
    if (/[A-Z]/.test(value) && /[a-z]/.test(value)) score++;
    if (/\d/.test(value)) score++;
    if (/[^A-Za-z0-9]/.test(value)) score++;

    let pct = '25%';
    let color = '#ff5252';
    let label = 'Faible';

    if (score >= 4) {
      pct = '100%';
      color = '#34d399';
      label = 'Robuste';
    } else if (score === 3) {
      pct = '70%';
      color = '#ffc048';
      label = 'Correct';
    } else if (score === 2) {
      pct = '45%';
      color = '#ff8c5a';
      label = 'Moyen';
    }

    strengthFill.style.width = pct;
    strengthFill.style.background = color;
    strengthText.textContent = label;
  }

  inputPassword.addEventListener('input', (e) => updateStrength(e.target.value));

  /* ---------------- Transition vers le gros OKAY animé ---------------- */
  function showOkayView(sessionInfo) {
    try {
      sessionStorage.setItem(STORAGE_SESSION_KEY, JSON.stringify(sessionInfo));
    } catch {
      // ignore
    }

    authView.hidden = true;
    okayView.hidden = false;
    okayView.classList.remove('animate');
    void okayView.offsetWidth; // Force reflow
    okayView.classList.add('animate');
    document.title = 'OKAY — VidTry';

    launchBurst();
  }

  function returnToAuth() {
    if (particleRaf) {
      cancelAnimationFrame(particleRaf);
      particleRaf = null;
    }
    const ctx = burstCanvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, burstCanvas.width, burstCanvas.height);
    }

    try {
      sessionStorage.removeItem(STORAGE_SESSION_KEY);
    } catch {
      // ignore
    }

    okayView.classList.remove('animate');
    okayView.hidden = true;
    authView.hidden = false;
    document.title = 'VidTry — Connexion';
    setLoading(null, false);
    [btnGoogle, btnGithub, submitBtn].forEach((b) => b.classList.remove('is-loading'));
    setFeedback('');
  }

  btnLogout.addEventListener('click', returnToAuth);

  /* ---------------- Particules aux couleurs VidTry ---------------- */
  function launchBurst() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const ctx = burstCanvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = window.innerWidth;
    const height = window.innerHeight;
    burstCanvas.width = Math.floor(width * dpr);
    burstCanvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const cx = width / 2;
    const cy = height / 2;
    const palette = ['#ff3b30', '#ff2266', '#ff8c5a', '#ffc048', '#ffffff'];

    const particles = Array.from({ length: 72 }, () => {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2.4 + Math.random() * 8.4;
      return {
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.2,
        size: 2.2 + Math.random() * 4.5,
        color: palette[Math.floor(Math.random() * palette.length)],
        alpha: 1,
        decay: 0.008 + Math.random() * 0.012,
        drag: 0.968,
        gravity: 0.06,
      };
    });

    function frame() {
      ctx.clearRect(0, 0, width, height);
      let alive = 0;

      for (const p of particles) {
        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.alpha -= p.decay;

        if (p.alpha <= 0.01) continue;
        alive++;

        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = 1;
      if (alive > 0) {
        particleRaf = requestAnimationFrame(frame);
      } else {
        particleRaf = null;
      }
    }

    if (particleRaf) cancelAnimationFrame(particleRaf);
    particleRaf = requestAnimationFrame(frame);
  }

  /* ---------------- Connexion Google & GitHub ---------------- */
  async function handleOAuth(button) {
    if (busy) return;
    const provider = button.dataset.provider;
    setFeedback('');
    setLoading(button, true);

    await runAuthLoadingSequence('oauth', `Connexion via ${provider}`, () => {
      button.classList.remove('is-loading');
      showOkayView({ provider, at: Date.now() });
    });
  }

  btnGoogle.addEventListener('click', () => handleOAuth(btnGoogle));
  btnGithub.addEventListener('click', () => handleOAuth(btnGithub));

  /* ---------------- Soumission du formulaire Email ---------------- */
  authForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (busy) return;

    const name = inputName.value.trim();
    const email = inputEmail.value.trim().toLowerCase();
    const password = inputPassword.value;
    const confirm = inputConfirm.value;

    if (mode === 'signup' && name.length < 2) {
      setFeedback('Veuillez saisir votre nom complet.');
      inputName.focus();
      return;
    }

    if (!isValidEmail(email)) {
      setFeedback('Veuillez saisir une adresse e-mail valide.');
      inputEmail.focus();
      return;
    }

    if (password.length < 6) {
      setFeedback('Le mot de passe doit contenir au moins 6 caractères.');
      inputPassword.focus();
      return;
    }

    if (mode === 'signup' && password !== confirm) {
      setFeedback('Les deux mots de passe ne correspondent pas.');
      inputConfirm.focus();
      return;
    }

    setFeedback('');
    setLoading(submitBtn, true);

    const users = readUsers();
    const hashed = await hashPassword(password);

    if (mode === 'signup') {
      const exists = users.some((u) => u.email === email);
      if (exists) {
        setLoading(submitBtn, false);
        setFeedback('Un compte existe déjà avec cette adresse e-mail. Essayez de vous connecter.');
        return;
      }

      users.push({ name, email, hash: hashed, createdAt: Date.now() });
      writeUsers(users);

      await runAuthLoadingSequence('signup', null, () => {
        submitBtn.classList.remove('is-loading');
        showOkayView({ provider: 'email-signup', email, at: Date.now() });
      });
      return;
    }

    const found = users.find((u) => u.email === email);
    if (found && found.hash !== hashed) {
      setLoading(submitBtn, false);
      setFeedback('Mot de passe incorrect pour ce compte.');
      inputPassword.focus();
      return;
    }

    if (!found && users.length > 0) {
      setLoading(submitBtn, false);
      setFeedback('Aucun compte trouvé avec cet e-mail. Passez sur « Créer un compte ».');
      return;
    }

    await runAuthLoadingSequence('login', null, () => {
      submitBtn.classList.remove('is-loading');
      showOkayView({ provider: 'email-login', email, at: Date.now() });
    });
  });

  /* ---------------- Restauration de session ---------------- */
  try {
    const saved = sessionStorage.getItem(STORAGE_SESSION_KEY);
    if (saved) {
      showOkayView(JSON.parse(saved));
    }
  } catch {
    // ignore
  }
})();
