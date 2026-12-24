(() => {
  'use strict';

  const STORAGE_USERS_KEY = 'vidtry_ctrl_users_v2';
  const STORAGE_SESSION_KEY = 'vidtry_ctrl_session_v2';

  const landingView = document.getElementById('landing-view');
  const btnHeaderLogin = document.getElementById('btn-header-login');
  const btnHeaderStart = document.getElementById('btn-header-start');
  const btnBackLanding = document.getElementById('btn-back-landing');

  // Éléments du téléchargeur hero
  const heroVideoUrl = document.getElementById('hero-video-url');
  const btnAnalyzeVideo = document.getElementById('btn-analyze-video');
  const downloadResultModal = document.getElementById('download-result-modal');
  const dlResultUrlText = document.getElementById('dl-result-url-text');
  const dlModalClose = document.getElementById('dl-modal-close');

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
  const rememberRow = document.getElementById('remember-row');
  const inputName = document.getElementById('input-name');
  const inputEmail = document.getElementById('input-email');
  const inputPassword = document.getElementById('input-password');
  const inputConfirm = document.getElementById('input-confirm');
  const inputRemember = document.getElementById('input-remember');
  const togglePasswordBtn = document.getElementById('toggle-password');
  const strengthWrap = document.getElementById('strength-wrap');
  const strengthFill = document.getElementById('strength-fill');
  const strengthText = document.getElementById('strength-text');
  const passwordCriteria = document.getElementById('password-criteria');
  const critLength = document.getElementById('crit-length');
  const critCase = document.getElementById('crit-case');
  const critNumber = document.getElementById('crit-number');
  const feedback = document.getElementById('form-feedback');
  const submitBtn = document.getElementById('btn-submit');
  const submitLabel = document.getElementById('submit-label');
  const btnGoogle = document.getElementById('btn-google');
  const btnGithub = document.getElementById('btn-github');
  const btnLogout = document.getElementById('btn-logout');
  const burstCanvas = document.getElementById('burst-canvas');

  // Éléments du profil dashboard
  const userDisplayName = document.getElementById('user-display-name');
  const userDisplayEmail = document.getElementById('user-display-email');
  const userAvatarInitials = document.getElementById('user-avatar-initials');
  const userAuthMethod = document.getElementById('user-auth-method');

  // Éléments du mot de passe oublié
  const btnForgotTrigger = document.getElementById('btn-forgot-trigger');
  const forgotModal = document.getElementById('forgot-modal');
  const forgotForm = document.getElementById('forgot-form');
  const forgotEmail = document.getElementById('forgot-email');
  const forgotCancel = document.getElementById('forgot-cancel');
  const forgotFeedback = document.getElementById('forgot-feedback');

  // Éléments de chargement
  const loadingOverlay = document.getElementById('loading-overlay');
  const loadingTitle = document.getElementById('loading-title');
  const loadingSubtitle = document.getElementById('loading-subtitle');
  const loadingProgressBar = document.getElementById('loading-progress-bar');

  let mode = 'login';
  let busy = false;
  let particleRaf = null;
  let forgotTimer = null;

  /* ---------------- Navigation Landing <-> Connexion ---------------- */
  function showLandingView() {
    okayView.classList.remove('animate');
    okayView.hidden = true;
    authView.hidden = true;
    if (landingView) {
      landingView.hidden = false;
      landingView.classList.add('view-active');
    }
    document.title = 'VidTry — Téléchargeur de Vidéos & Audio HD/4K';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function showAuthView() {
    if (landingView) {
      landingView.hidden = true;
      landingView.classList.remove('view-active');
    }
    okayView.classList.remove('animate');
    okayView.hidden = true;
    authView.hidden = false;
    authView.classList.add('view-active');
    document.title = 'VidTry — Connexion';
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(() => {
      if (inputEmail && !inputEmail.value) inputEmail.focus();
    }, 120);
  }

  if (btnHeaderLogin) btnHeaderLogin.addEventListener('click', showAuthView);
  if (btnHeaderStart) btnHeaderStart.addEventListener('click', showAuthView);
  if (btnBackLanding) btnBackLanding.addEventListener('click', showLandingView);

  /* ---------------- Logique du Téléchargeur Vidéo ---------------- */
  if (btnAnalyzeVideo && heroVideoUrl) {
    btnAnalyzeVideo.addEventListener('click', async () => {
      const url = heroVideoUrl.value.trim();
      if (!url) {
        heroVideoUrl.focus();
        heroVideoUrl.classList.add('shake');
        setTimeout(() => heroVideoUrl.classList.remove('shake'), 400);
        return;
      }

      await runAuthLoadingSequence('download', 'Analyse du lien...', () => {
        if (dlResultUrlText) {
          dlResultUrlText.textContent = `Source : ${url.substring(0, 45)}${url.length > 45 ? '...' : ''}`;
        }
        if (downloadResultModal) {
          downloadResultModal.hidden = false;
          downloadResultModal.classList.add('is-active');
        }
      });
    });

    heroVideoUrl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        btnAnalyzeVideo.click();
      }
    });
  }

  if (dlModalClose && downloadResultModal) {
    dlModalClose.addEventListener('click', () => {
      downloadResultModal.classList.remove('is-active');
      downloadResultModal.hidden = true;
    });
    downloadResultModal.addEventListener('click', (e) => {
      if (e.target === downloadResultModal) {
        downloadResultModal.classList.remove('is-active');
        downloadResultModal.hidden = true;
      }
    });
  }

  document.querySelectorAll('.dl-trigger-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      alert('Téléchargement démarré avec succès ! (Simulation VidTry Downloader)');
      if (downloadResultModal) {
        downloadResultModal.classList.remove('is-active');
        downloadResultModal.hidden = true;
      }
    });
  });

  /* ---------------- Effet 3D galerie ---------------- */
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.querySelectorAll('.showcase-card').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(900px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translateY(-10px) scale(1.02)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  /* ---------------- Utilitaires ---------------- */
  function setFeedback(message, isSuccess = false) {
    feedback.textContent = message || '';
    feedback.classList.toggle('is-success', Boolean(isSuccess));
    if (message && !isSuccess) {
      authForm.classList.remove('shake');
      void authForm.offsetWidth;
      authForm.classList.add('shake');
    }
  }

  function setBusy(state, activeBtn = null) {
    busy = state;
    [btnGoogle, btnGithub, submitBtn].forEach((b) => {
      b.disabled = state;
      if (!state) b.classList.remove('is-loading');
    });
    if (state && activeBtn) {
      activeBtn.classList.add('is-loading');
    }
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
  }

  async function hashPassword(plain) {
    if (window.crypto && window.crypto.subtle) {
      const data = new TextEncoder().encode(`vidtry::pro::${plain}`);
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
      // ignore
    }
  }

  function formatProviderLabel(provider) {
    if (provider === 'Google') return 'Google OAuth';
    if (provider === 'GitHub') return 'GitHub OAuth';
    if (provider === 'email-signup') return 'Inscription e-mail';
    return 'E-mail';
  }

  /* ---------------- Animation de chargement séquentielle ---------------- */
  async function runAuthLoadingSequence(type, customTitle, onFinished) {
    loadingProgressBar.style.width = '0%';
    loadingOverlay.hidden = false;
    void loadingOverlay.offsetWidth;
    loadingOverlay.classList.add('is-active');
    loadingOverlay.setAttribute('aria-hidden', 'false');

    if (type === 'signup') {
      loadingTitle.textContent = 'Création de votre profil VidTry';
    } else if (type === 'login') {
      loadingTitle.textContent = 'Connexion en cours';
    } else {
      loadingTitle.textContent = customTitle || 'Analyse en cours';
    }

    const steps = [
      { progress: 28, subtitle: 'Connexion aux serveurs de téléchargement...' },
      { progress: 65, subtitle: type === 'signup' ? 'Création du profil créateur...' : 'Extraction des flux média HD & Audio...' },
      { progress: 90, subtitle: 'Préparation des formats disponibles...' },
      { progress: 100, subtitle: 'Opération réussie.' }
    ];

    for (const step of steps) {
      loadingProgressBar.style.width = `${step.progress}%`;
      loadingSubtitle.textContent = step.subtitle;
      await new Promise((r) => setTimeout(r, 320));
    }

    await new Promise((r) => setTimeout(r, 200));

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

    btnForgotTrigger.hidden = isSignup;
    rememberRow.style.display = isSignup ? 'none' : 'flex';
    inputPassword.autocomplete = isSignup ? 'new-password' : 'current-password';

    const showStrength = isSignup && inputPassword.value.length > 0;
    strengthWrap.hidden = !showStrength;
    passwordCriteria.hidden = !showStrength;

    if (isSignup) {
      authTitle.innerHTML = 'Créer un compte <span class="gradient-text">VidTry</span>';
      authSubtitle.textContent = 'Créez votre compte gratuit pour des téléchargements illimités.';
      submitLabel.textContent = 'Créer mon compte';
      switchPrompt.innerHTML =
        'Déjà un compte ? <button type="button" class="link-btn" id="switch-mode-btn">Se connecter</button>';
      updatePasswordStrength(inputPassword.value);
    } else {
      authTitle.innerHTML = 'Connectez-vous à <span class="gradient-text">VidTry</span>';
      authSubtitle.textContent = 'Accédez à votre historique de téléchargement et au mode Turbo.';
      submitLabel.textContent = 'Se connecter';
      switchPrompt.innerHTML =
        'Pas encore de compte ? <button type="button" class="link-btn" id="switch-mode-btn">Créer un compte</button>';
    }

    const nextSwitchBtn = document.getElementById('switch-mode-btn');
    if (nextSwitchBtn) {
      nextSwitchBtn.addEventListener('click', () => setMode(mode === 'login' ? 'signup' : 'login'));
    }

    setFeedback('');
  }

  tabLogin.addEventListener('click', () => setMode('login'));
  tabSignup.addEventListener('click', () => setMode('signup'));
  const initialSwitchBtn = document.getElementById('switch-mode-btn');
  if (initialSwitchBtn) {
    initialSwitchBtn.addEventListener('click', () => setMode(mode === 'login' ? 'signup' : 'login'));
  }

  /* ---------------- Toggle mot de passe ---------------- */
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

  /* ---------------- Analyse de robustesse & validation inline ---------------- */
  function updateConfirmValidity() {
    const match = inputConfirm.value.length > 0 && inputConfirm.value === inputPassword.value;
    inputConfirm.classList.toggle('is-valid', match);
  }

  function updatePasswordStrength(value) {
    const hasLength = value.length >= 8;
    const hasCase = /[A-Z]/.test(value) && /[a-z]/.test(value);
    const hasNumber = /\d/.test(value);

    critLength.classList.toggle('valid', hasLength);
    critCase.classList.toggle('valid', hasCase);
    critNumber.classList.toggle('valid', hasNumber);

    if (mode !== 'signup' || value.length === 0) {
      strengthWrap.hidden = true;
      passwordCriteria.hidden = true;
      return;
    }

    strengthWrap.hidden = false;
    passwordCriteria.hidden = false;

    let score = 0;
    if (hasLength) score++;
    if (hasCase) score++;
    if (hasNumber) score++;
    if (/[^A-Za-z0-9]/.test(value)) score++;

    let pct = '28%';
    let color = '#ff5252';
    let label = 'Faible';

    if (score >= 4) {
      pct = '100%';
      color = '#34d399';
      label = 'Excellent';
    } else if (score === 3) {
      pct = '78%';
      color = '#34d399';
      label = 'Robuste';
    } else if (score === 2) {
      pct = '52%';
      color = '#ffc048';
      label = 'Correct';
    }

    strengthFill.style.width = pct;
    strengthFill.style.background = color;
    strengthText.textContent = label;
  }

  inputPassword.addEventListener('input', (e) => {
    updatePasswordStrength(e.target.value);
    updateConfirmValidity();
  });

  inputConfirm.addEventListener('input', updateConfirmValidity);

  inputName.addEventListener('input', () => {
    inputName.classList.toggle('is-valid', inputName.value.trim().length >= 2);
  });

  inputEmail.addEventListener('input', () => {
    inputEmail.classList.toggle('is-valid', isValidEmail(inputEmail.value.trim()));
  });

  /* ---------------- Modal Mot de passe oublié ---------------- */
  function closeForgotModal() {
    if (forgotTimer) {
      clearTimeout(forgotTimer);
      forgotTimer = null;
    }
    forgotModal.classList.remove('is-active');
    forgotModal.setAttribute('aria-hidden', 'true');
    forgotModal.hidden = true;
    btnForgotTrigger.focus();
  }

  btnForgotTrigger.addEventListener('click', (e) => {
    e.preventDefault();
    forgotEmail.value = inputEmail.value.trim();
    forgotFeedback.textContent = '';
    forgotFeedback.classList.remove('is-success');
    forgotModal.hidden = false;
    void forgotModal.offsetWidth;
    forgotModal.classList.add('is-active');
    forgotModal.setAttribute('aria-hidden', 'false');
    setTimeout(() => forgotEmail.focus(), 50);
  });

  forgotCancel.addEventListener('click', closeForgotModal);

  forgotModal.addEventListener('click', (e) => {
    if (e.target === forgotModal) closeForgotModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !forgotModal.hidden) {
      closeForgotModal();
    }
  });

  forgotForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = forgotEmail.value.trim();
    if (!isValidEmail(email)) {
      forgotFeedback.textContent = 'Veuillez saisir une adresse e-mail valide.';
      forgotFeedback.classList.remove('is-success');
      forgotEmail.focus();
      return;
    }
    forgotFeedback.textContent = `Simulation : lien de réinitialisation envoyé à ${email}.`;
    forgotFeedback.classList.add('is-success');
    if (forgotTimer) clearTimeout(forgotTimer);
    forgotTimer = setTimeout(closeForgotModal, 2200);
  });

  /* ---------------- Affichage du Dashboard utilisateur ---------------- */
  function showOkayView(sessionInfo, persist = true) {
    if (persist) {
      try {
        localStorage.removeItem(STORAGE_SESSION_KEY);
        sessionStorage.removeItem(STORAGE_SESSION_KEY);
        const storage = inputRemember && inputRemember.checked ? localStorage : sessionStorage;
        storage.setItem(STORAGE_SESSION_KEY, JSON.stringify(sessionInfo));
      } catch {
        // ignore
      }
    }

    const name = sessionInfo.name || (sessionInfo.provider ? `Membre ${sessionInfo.provider}` : 'Membre VidTry');
    const email = sessionInfo.email || `${(sessionInfo.provider || 'compte').toLowerCase()}@vidtry.io`;

    userDisplayName.textContent = name;
    userDisplayEmail.textContent = email;
    if (userAuthMethod) {
      userAuthMethod.textContent = formatProviderLabel(sessionInfo.provider);
    }

    const initials = name
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
    userAvatarInitials.textContent = initials || 'VT';

    if (landingView) {
      landingView.hidden = true;
      landingView.classList.remove('view-active');
    }
    authView.hidden = true;
    okayView.hidden = false;
    okayView.classList.remove('animate');
    void okayView.offsetWidth;
    okayView.classList.add('animate');
    document.title = 'Espace VidTry — OKAY';

    launchBurst();
  }

  function returnToLanding() {
    if (particleRaf) {
      cancelAnimationFrame(particleRaf);
      particleRaf = null;
    }
    const ctx = burstCanvas.getContext('2d');
    if (ctx) ctx.clearRect(0, 0, burstCanvas.width, burstCanvas.height);

    try {
      localStorage.removeItem(STORAGE_SESSION_KEY);
      sessionStorage.removeItem(STORAGE_SESSION_KEY);
    } catch {
      // ignore
    }

    setBusy(false);
    setFeedback('');
    showLandingView();
  }

  btnLogout.addEventListener('click', returnToLanding);

  /* ---------------- Particules de célébration ---------------- */
  function launchBurst() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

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

    const particles = Array.from({ length: 80 }, () => {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2.6 + Math.random() * 9;
      return {
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.4,
        size: 2.2 + Math.random() * 4.6,
        color: palette[Math.floor(Math.random() * palette.length)],
        alpha: 1,
        decay: 0.007 + Math.random() * 0.011,
        drag: 0.97,
        gravity: 0.055,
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

  /* ---------------- OAuth Google & GitHub ---------------- */
  async function handleOAuth(button) {
    if (busy) return;
    const provider = button.dataset.provider;
    setFeedback('');
    setBusy(true, button);

    await runAuthLoadingSequence('oauth', `Connexion via ${provider}`, () => {
      setBusy(false);
      showOkayView({ provider, name: `Utilisateur ${provider}`, at: Date.now() });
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
      setFeedback('Veuillez saisir votre nom complet (min. 2 caractères).');
      inputName.focus();
      return;
    }

    if (!isValidEmail(email)) {
      setFeedback('Veuillez saisir une adresse e-mail valide.');
      inputEmail.focus();
      return;
    }

    if (password.length < 8) {
      setFeedback('Le mot de passe doit contenir au moins 8 caractères.');
      inputPassword.focus();
      return;
    }

    if (mode === 'signup' && password !== confirm) {
      setFeedback('Les deux mots de passe ne correspondent pas.');
      inputConfirm.focus();
      return;
    }

    setFeedback('');
    setBusy(true, submitBtn);

    const users = readUsers();
    const hashed = await hashPassword(password);

    if (mode === 'signup') {
      const exists = users.some((u) => u.email === email);
      if (exists) {
        setBusy(false);
        setFeedback('Un compte existe déjà avec cet e-mail. Essayez de vous connecter.');
        return;
      }

      users.push({ name, email, hash: hashed, createdAt: Date.now() });
      writeUsers(users);

      await runAuthLoadingSequence('signup', null, () => {
        setBusy(false);
        showOkayView({ provider: 'email-signup', name, email, at: Date.now() });
      });
      return;
    }

    const found = users.find((u) => u.email === email);
    if (found && found.hash !== hashed) {
      setBusy(false);
      setFeedback('Mot de passe incorrect pour ce compte.');
      inputPassword.focus();
      return;
    }

    if (!found && users.length > 0) {
      setBusy(false);
      setFeedback('Aucun compte trouvé avec cet e-mail. Passez sur « Créer un compte ».');
      return;
    }

    const userName = found ? found.name : email.split('@')[0];

    await runAuthLoadingSequence('login', null, () => {
      setBusy(false);
      showOkayView({ provider: 'email-login', name: userName, email, at: Date.now() });
    });
  });

  /* ---------------- Restauration de session active ---------------- */
  try {
    const saved = localStorage.getItem(STORAGE_SESSION_KEY) || sessionStorage.getItem(STORAGE_SESSION_KEY);
    if (saved) {
      showOkayView(JSON.parse(saved), false);
    }
  } catch {
    // ignore
  }
})();
