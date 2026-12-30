/* === auth_module.js === */
// EconChess Platform v1.6.4 — Full-Screen Auth Page (#page-auth) & Real Google OAuth 2.0 via Cloudflare Edge _worker.js (Faz 9–11)
(function (root) {
  'use strict';

  var ACCOUNTS_KEY = 'econchess_accounts_v1';
  var SESSION_KEY = 'econchess_session_v1';
  var PREFS_KEY = 'econchess_display_prefs_v2';

  var _activeTab = 'login'; // 'login' | 'register'
  var _feedbackMsg = null;
  var _feedbackType = 'info';
  var _returnPage = 'landing';
  var _cloudSyncStatus = 'local'; // 'local' | 'syncing' | 'synced' | 'unconfigured' | 'error'
  var _cloudSyncBound = null;     // boolean from /api/auth/me
  var _lastCloudSyncAt = 0;
  var _cloudSyncTimer = null;

  function isEn() {
    return !!(root.EconChessApp && root.EconChessApp.lang === 'en');
  }

  function isHttpHosted() {
    return window.location.protocol === 'http:' || window.location.protocol === 'https:';
  }

  function escHtml(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function hashSecret(email, password) {
    var input = 'ec_v13_salt::' + String(email || '').trim().toLowerCase() + '::' + String(password || '');
    var h1 = 2166136261;
    var h2 = 33554467;
    for (var i = 0; i < input.length; i++) {
      var c = input.charCodeAt(i);
      h1 ^= c;
      h1 = Math.imul(h1, 16777619);
      h2 ^= (c + i * 7);
      h2 = Math.imul(h2, 2246822519);
    }
    return ((h1 >>> 0).toString(16).padStart(8, '0') + (h2 >>> 0).toString(16).padStart(8, '0'));
  }

  function makeUserId(email) {
    return 'u_' + hashSecret(email, 'uid_key').slice(0, 12);
  }

  function getInitials(name, email) {
    var src = String(name || '').trim() || String(email || 'U').split('@')[0];
    var parts = src.split(/[\s._-]+/).filter(Boolean);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return src.slice(0, 2).toUpperCase();
  }

  function loadAccounts() {
    try {
      var raw = localStorage.getItem(ACCOUNTS_KEY);
      var obj = raw ? JSON.parse(raw) : {};
      return (obj && typeof obj === 'object') ? obj : {};
    } catch (_) {
      return {};
    }
  }

  function saveAccounts(map) {
    try { localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(map || {})); } catch (_) {}
  }

  function getSession() {
    try {
      var raw = localStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      var s = JSON.parse(raw);
      return (s && s.uid && s.email) ? s : null;
    } catch (_) {
      return null;
    }
  }

  function setSession(sessionObj) {
    try {
      if (!sessionObj) localStorage.removeItem(SESSION_KEY);
      else localStorage.setItem(SESSION_KEY, JSON.stringify(sessionObj));
    } catch (_) {}
  }

  function getActiveUser() {
    var s = getSession();
    if (!s) return null;
    var accs = loadAccounts();
    var rec = accs[s.email.toLowerCase()];
    return rec ? Object.assign({}, rec, s, { theme: rec.theme || s.theme || 'dark' }) : s;
  }

  function getActiveUserId() {
    var u = getActiveUser();
    return u ? u.uid : 'guest';
  }

  function applyThemeSilently(theme) {
    var nextTheme = theme === 'light' ? 'light' : 'dark';
    try {
      localStorage.setItem('ec_active_theme', nextTheme);
      var raw = localStorage.getItem(PREFS_KEY);
      var cur = raw ? JSON.parse(raw) : { theme: nextTheme, bgMode: 'live', matte: false, fontScale: 'normal' };
      cur.theme = nextTheme;
      localStorage.setItem(PREFS_KEY, JSON.stringify(cur));
      if (root.EconChessAcademy && typeof root.EconChessAcademy.applyDisplayPrefs === 'function') {
        root.EconChessAcademy.applyDisplayPrefs(cur, true);
      } else {
        document.documentElement.classList.toggle('ec-theme-light', nextTheme === 'light');
        if (document.body) document.body.classList.toggle('ec-theme-light', nextTheme === 'light');
      }
    } catch (_) {}
  }

  // Silently persists theme preference whenever changed from Topbar or Settings
  function saveUserTheme(theme) {
    var nextTheme = theme === 'light' ? 'light' : 'dark';
    var s = getSession();
    if (!s) return;
    var accs = loadAccounts();
    var key = s.email.toLowerCase();
    if (!accs[key]) {
      accs[key] = Object.assign({}, s, { theme: nextTheme, updatedAt: Date.now() });
    } else {
      accs[key].theme = nextTheme;
      accs[key].updatedAt = Date.now();
    }
    saveAccounts(accs);
    s.theme = nextTheme;
    setSession(s);
  }

  function refreshAppAfterAuthChange() {
    updateHeaderAuthButton();
    if (root.EconChessProjects && typeof root.EconChessProjects.loadAllProjects === 'function') {
      var list = root.EconChessProjects.loadAllProjects();
      root.EconChessProjects.updateDrawerProjectBadge(list.length);
    }
  }

  function registerWithEmail(name, email, password) {
    var cleanEmail = String(email || '').trim().toLowerCase();
    var cleanName = String(name || '').trim();
    var cleanPass = String(password || '');
    if (!cleanEmail || cleanEmail.indexOf('@') === -1 || cleanEmail.indexOf('.') === -1) {
      return { ok: false, error: isEn() ? 'Please enter a valid email address.' : 'Lütfen geçerli bir e-posta adresi girin.' };
    }
    if (cleanPass.length < 6) {
      return { ok: false, error: isEn() ? 'Password must be at least 6 characters.' : 'Şifre en az 6 karakter olmalıdır.' };
    }
    var accs = loadAccounts();
    if (accs[cleanEmail]) {
      return { ok: false, error: isEn() ? 'An account with this email already exists. Please sign in.' : 'Bu e-posta ile kayıtlı bir hesap zaten var. Giriş yapın.' };
    }
    var curTheme = document.documentElement.classList.contains('ec-theme-light') ? 'light' : 'dark';
    var rec = {
      uid: makeUserId(cleanEmail),
      email: cleanEmail,
      name: cleanName || cleanEmail.split('@')[0],
      provider: 'email',
      passHash: hashSecret(cleanEmail, cleanPass),
      theme: curTheme,
      createdAt: Date.now(),
      updatedAt: Date.now()
    };
    accs[cleanEmail] = rec;
    saveAccounts(accs);
    setSession({ uid: rec.uid, email: rec.email, name: rec.name, provider: 'email', theme: rec.theme });
    applyThemeSilently(rec.theme);
    refreshAppAfterAuthChange();
    return { ok: true, user: rec };
  }

  function loginWithEmail(email, password) {
    var cleanEmail = String(email || '').trim().toLowerCase();
    var cleanPass = String(password || '');
    var accs = loadAccounts();
    var rec = accs[cleanEmail];
    if (!rec) {
      return { ok: false, error: isEn() ? 'No account found for this email.' : 'Bu e-posta ile kayıtlı hesap bulunamadı.' };
    }
    if (rec.provider === 'google' && !rec.passHash) {
      return { ok: false, error: isEn() ? 'This account uses Google Sign-In. Please continue with Google.' : 'Bu hesap Google ile oluşturuldu. Google ile devam edin.' };
    }
    if (rec.passHash !== hashSecret(cleanEmail, cleanPass)) {
      return { ok: false, error: isEn() ? 'Incorrect password.' : 'Şifre hatalı.' };
    }
    setSession({ uid: rec.uid, email: rec.email, name: rec.name, provider: rec.provider, theme: rec.theme || 'dark' });
    applyThemeSilently(rec.theme || 'dark');
    refreshAppAfterAuthChange();
    return { ok: true, user: rec };
  }

  function startRealGoogleOAuth() {
    if (!isHttpHosted()) {
      _feedbackType = 'error';
      _feedbackMsg = isEn()
        ? 'Real Google OAuth runs on the live Cloudflare Pages site (https://eonchess1.pages.dev).'
        : 'Gerçek Google OAuth girişi canlı Cloudflare Pages sitesinde (https://eonchess1.pages.dev) çalışır.';
      renderAuthPage();
      return;
    }
    // Redirect directly to Cloudflare Edge _worker.js -> https://accounts.google.com/o/oauth2/v2/auth
    window.location.href = '/api/auth/google/start';
  }

  function signOut() {
    setSession(null);
    _cloudSyncStatus = 'local';
    _lastCloudSyncAt = 0;
    if (_cloudSyncTimer) { clearTimeout(_cloudSyncTimer); _cloudSyncTimer = null; }
    if (isHttpHosted() && typeof fetch === 'function') {
      fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' }).catch(function () {});
    }
    // Revert cleanly to default Dark Mode for guest sessions
    applyThemeSilently('dark');
    refreshAppAfterAuthChange();
  }

  function updateHeaderAuthButton() {
    var btn = document.getElementById('btn-header-auth');
    if (!btn) return;
    var u = getActiveUser();
    var en = isEn();
    if (u) {
      var initials = getInitials(u.name, u.email);
      var shortName = String(u.name || u.email.split('@')[0]).split(' ')[0].slice(0, 10);
      btn.setAttribute('aria-label', en ? 'Account' : 'Hesabım');
      var avatarHtml = u.picture
        ? '<img src="' + escHtml(u.picture) + '" alt="" class="w-5 h-5 rounded-full object-cover shrink-0 border border-[#D4AF37]/60" referrerpolicy="no-referrer" />'
        : '<span class="ec-auth-avatar w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-extrabold shrink-0">' + escHtml(initials) + '</span>';
      btn.innerHTML = avatarHtml +
        '<span class="hidden sm:inline max-w-[78px] truncate text-xs font-bold">' + escHtml(shortName) + '</span>';
      btn.classList.add('ec-auth-signed-in');
    } else {
      btn.setAttribute('aria-label', en ? 'Sign In' : 'Giriş Yap');
      btn.innerHTML =
        '<svg class="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>' +
        '<span class="text-[11px] sm:text-xs font-bold whitespace-nowrap">' + (en ? 'Sign In' : 'Giriş Yap') + '</span>';
      btn.classList.remove('ec-auth-signed-in');
    }
  }

  function openAuthPage(defaultTab, keepFeedback) {
    var app = root.EconChessApp;
    if (app && app.currentPage && app.currentPage !== 'auth') {
      _returnPage = app.currentPage;
    }
    if (defaultTab) _activeTab = defaultTab;
    if (!keepFeedback) _feedbackMsg = null;
    if (app && typeof app.navigateTo === 'function') {
      app.navigateTo('auth');
    } else {
      renderAuthPage();
    }
  }

  function renderAuthPage() {
    var page = document.getElementById('page-auth');
    if (!page) return;
    var en = isEn();
    var u = getActiveUser();
    var projCount = (root.EconChessProjects && root.EconChessProjects.loadAllProjects)
      ? root.EconChessProjects.loadAllProjects().length : 0;

    var emblemSrc = (root.EconChessLogos && (root.EconChessLogos.splashEmblemHd || root.EconChessLogos.emblem)) || '';

    var googleSvg =
      '<svg class="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">' +
      '<path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.08 3.56-5.15 3.56-8.65z"/>' +
      '<path fill="#34A853" d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.28v3.1A12 12 0 0 0 12 24z"/>' +
      '<path fill="#FBBC05" d="M5.28 14.29a7.2 7.2 0 0 1 0-4.58V6.61H1.28a12 12 0 0 0 0 10.78l4-3.1z"/>' +
      '<path fill="#EA4335" d="M12 4.76c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.94 1.19 15.23 0 12 0A12 12 0 0 0 1.28 6.61l4 3.1c.95-2.84 3.6-4.95 6.72-4.95z"/>' +
      '</svg>';

    var feedbackHtml = _feedbackMsg
      ? '<div class="rounded-xl px-4 py-3 text-xs font-semibold border ' +
        (_feedbackType === 'error'
          ? 'bg-rose-950/60 border-rose-500/50 text-rose-200'
          : 'bg-emerald-950/60 border-emerald-500/50 text-emerald-200') +
        '">' + escHtml(_feedbackMsg) + '</div>'
      : '';

    var contentHtml = '';
    if (u) {
      var avatarBig = u.picture
        ? '<img src="' + escHtml(u.picture) + '" alt="" class="w-16 h-16 rounded-full object-cover border-2 border-[#D4AF37]/70 shadow-lg" referrerpolicy="no-referrer" />'
        : '<div class="ec-auth-avatar w-16 h-16 rounded-full flex items-center justify-center text-xl font-extrabold shadow-lg">' + escHtml(getInitials(u.name, u.email)) + '</div>';

      contentHtml =
        '<div class="space-y-6">' +
        '<div class="flex flex-col items-center text-center space-y-2.5">' +
        avatarBig +
        '<h1 class="font-serif-ec text-2xl font-extrabold text-slate-100 ec-auth-title">' + escHtml(u.name) + '</h1>' +
        '<p class="text-xs text-slate-400 ec-auth-sub">' + escHtml(u.email) + '</p>' +
        '</div>' +
        feedbackHtml +
        '<div class="space-y-3">' +
        '<button type="button" id="btn-auth-open-projects" class="w-full py-3.5 rounded-2xl ec-btn-glass-auth text-xs sm:text-sm font-bold uppercase tracking-wider transition-all">' +
        (en ? 'Open My Past Projects' : 'Geçmiş Projelerimi Aç') +
        '</button>' +
        '<button type="button" id="btn-auth-signout" class="w-full py-3.5 rounded-2xl border border-rose-500/45 text-rose-300 text-xs sm:text-sm font-bold hover:bg-rose-500/10 transition-colors">' +
        (en ? 'Sign Out' : 'Oturumu Kapat') +
        '</button>' +
        '</div>' +
        '</div>';
    } else {
      var tabLoginCls = _activeTab === 'login' ? 'border-[#D4AF37] bg-[#D4AF37]/20 text-[#F5DC9B]' : 'border-slate-700/50 text-slate-400';
      var tabRegCls = _activeTab === 'register' ? 'border-[#D4AF37] bg-[#D4AF37]/20 text-[#F5DC9B]' : 'border-slate-700/50 text-slate-400';

      var formHtml = _activeTab === 'register'
        ? '<form id="ec-auth-register-form" class="space-y-3">' +
          '<input id="ec-reg-name" type="text" required placeholder="' + (en ? 'Full Name' : 'Ad Soyad') + '" class="ec-auth-input w-full rounded-xl px-4 py-3 text-sm" />' +
          '<input id="ec-reg-email" type="email" required placeholder="' + (en ? 'Email Address' : 'E-posta Adresi') + '" class="ec-auth-input w-full rounded-xl px-4 py-3 text-sm" />' +
          '<input id="ec-reg-pass" type="password" required minlength="6" placeholder="' + (en ? 'Password (min 6 chars)' : 'Şifre (en az 6 karakter)') + '" class="ec-auth-input w-full rounded-xl px-4 py-3 text-sm" />' +
          '<button type="submit" class="w-full py-3.5 rounded-2xl ec-btn-gold text-xs sm:text-sm font-extrabold uppercase tracking-wider">' + (en ? 'Create Account' : 'Hesap Oluştur') + '</button>' +
          '</form>'
        : '<form id="ec-auth-login-form" class="space-y-3">' +
          '<input id="ec-login-email" type="email" required placeholder="' + (en ? 'Email Address' : 'E-posta Adresi') + '" class="ec-auth-input w-full rounded-xl px-4 py-3 text-sm" />' +
          '<input id="ec-login-pass" type="password" required placeholder="' + (en ? 'Password' : 'Şifre') + '" class="ec-auth-input w-full rounded-xl px-4 py-3 text-sm" />' +
          '<button type="submit" class="w-full py-3.5 rounded-2xl ec-btn-gold text-xs sm:text-sm font-extrabold uppercase tracking-wider">' + (en ? 'Sign In' : 'Giriş Yap') + '</button>' +
          '</form>';

      contentHtml =
        '<div class="space-y-5">' +
        '<div class="text-center space-y-2">' +
        (emblemSrc ? '<img src="' + emblemSrc + '" alt="EconChess" class="w-16 h-16 mx-auto object-contain drop-shadow-[0_6px_18px_rgba(212,164,89,0.45)]" />' : '') +
        '<h1 class="font-serif-ec text-2xl sm:text-3xl font-extrabold text-slate-100 ec-auth-title">' +
        (en ? 'Sign in to EconChess' : 'EconChess Hesabınıza Giriş Yapın') +
        '</h1>' +
        '<p class="text-xs sm:text-sm text-slate-400 ec-auth-sub">' +
        (en ? 'Save your policy simulations, pin projects, and keep your theme preference automatically.' : 'Politika simülasyonlarınızı kaydedin, projelerinizi sabitleyin ve tema tercihinizi otomatik koruyun.') +
        '</p>' +
        '</div>' +

        // Prominent Full-Width Real Google OAuth Button (Grok / Flagship Style)
        '<button type="button" id="btn-auth-google-real" class="ec-auth-google-btn w-full py-3.5 px-5 rounded-2xl border border-slate-500/60 bg-white text-slate-900 font-bold text-sm flex items-center justify-center gap-3 hover:bg-slate-50 transition-all shadow-md">' +
        googleSvg +
        '<span>' + (en ? 'Continue with Google' : 'Google ile Devam Et') + '</span>' +
        '</button>' +

        '<div class="flex items-center gap-3 text-[11px] text-slate-400 uppercase tracking-widest">' +
        '<span class="flex-1 h-px bg-slate-700/60"></span><span>' + (en ? 'or with email' : 'veya e-posta ile') + '</span><span class="flex-1 h-px bg-slate-700/60"></span>' +
        '</div>' +

        '<div class="grid grid-cols-2 gap-2.5">' +
        '<button type="button" id="tab-auth-login" class="py-2.5 rounded-xl text-xs font-bold border transition-all ' + tabLoginCls + '">' + (en ? 'Sign In' : 'Giriş Yap') + '</button>' +
        '<button type="button" id="tab-auth-register" class="py-2.5 rounded-xl text-xs font-bold border transition-all ' + tabRegCls + '">' + (en ? 'Create Account' : 'Hesap Oluştur') + '</button>' +
        '</div>' +

        feedbackHtml +
        formHtml +
        '</div>';
    }

    page.innerHTML =
      '<div class="flex-1 flex flex-col justify-center max-w-xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12">' +
      '<div class="mb-5">' +
      '<button type="button" id="btn-auth-back" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl ec-subcard border border-slate-700/65 text-xs font-semibold text-slate-200 hover:border-[#D4AF37]/60 transition-colors">' +
      '<span>&larr;</span><span>' + (en ? 'Back' : 'Geri Dön') + '</span>' +
      '</button>' +
      '</div>' +
      '<section class="ec-auth-card ec-glass-gold rounded-3xl border border-[#D4AF37]/45 p-6 sm:p-8 shadow-2xl">' +
      contentHtml +
      '</section>' +
      '</div>';

    // Bind events
    var backBtn = page.querySelector('#btn-auth-back');
    if (backBtn) backBtn.onclick = function () {
      if (root.EconChessApp && root.EconChessApp.navigateTo) {
        root.EconChessApp.navigateTo(_returnPage || 'landing');
      }
    };
    var gBtn = page.querySelector('#btn-auth-google-real');
    if (gBtn) gBtn.onclick = startRealGoogleOAuth;

    var tabL = page.querySelector('#tab-auth-login');
    if (tabL) tabL.onclick = function () { _activeTab = 'login'; _feedbackMsg = null; renderAuthPage(); };

    var tabR = page.querySelector('#tab-auth-register');
    if (tabR) tabR.onclick = function () { _activeTab = 'register'; _feedbackMsg = null; renderAuthPage(); };

    var loginForm = page.querySelector('#ec-auth-login-form');
    if (loginForm) loginForm.onsubmit = function (e) {
      e.preventDefault();
      var res = loginWithEmail(page.querySelector('#ec-login-email').value, page.querySelector('#ec-login-pass').value);
      if (!res.ok) { _feedbackType = 'error'; _feedbackMsg = res.error; renderAuthPage(); return; }
      if (root.EconChessApp && root.EconChessApp.navigateTo) root.EconChessApp.navigateTo(_returnPage || 'landing');
    };

    var regForm = page.querySelector('#ec-auth-register-form');
    if (regForm) regForm.onsubmit = function (e) {
      e.preventDefault();
      var res = registerWithEmail(
        page.querySelector('#ec-reg-name').value,
        page.querySelector('#ec-reg-email').value,
        page.querySelector('#ec-reg-pass').value
      );
      if (!res.ok) { _feedbackType = 'error'; _feedbackMsg = res.error; renderAuthPage(); return; }
      if (root.EconChessApp && root.EconChessApp.navigateTo) root.EconChessApp.navigateTo(_returnPage || 'landing');
    };

    var openProjs = page.querySelector('#btn-auth-open-projects');
    if (openProjs) openProjs.onclick = function () {
      if (root.EconChessApp && root.EconChessApp.navigateTo) root.EconChessApp.navigateTo(_returnPage || 'landing');
      if (root.EconChessAcademy && root.EconChessAcademy.openDrawer) {
        root.EconChessAcademy.openDrawer('projects');
      }
    };

    var signOutBtn = page.querySelector('#btn-auth-signout');
    if (signOutBtn) signOutBtn.onclick = function () {
      signOut();
      renderAuthPage();
    };
  }

  function getCloudSyncState() {
    var u = getActiveUser();
    return {
      isGoogle: !!(u && u.provider === 'google'),
      status: _cloudSyncStatus,
      bound: _cloudSyncBound,
      lastSyncAt: _lastCloudSyncAt
    };
  }

  function refreshCloudSyncUi() {
    if (root.EconChessProjects && typeof root.EconChessProjects.updateCloudSyncBanner === 'function') {
      root.EconChessProjects.updateCloudSyncBanner();
    }
    if (root.EconChessApp && root.EconChessApp.currentPage === 'auth') {
      var pill = document.getElementById('ec-auth-cloud-pill');
      if (pill) renderAuthPage();
    }
  }

  function compactProjectForCloud(proj) {
    if (!proj || typeof proj !== 'object') return proj;
    try {
      var copy = JSON.parse(JSON.stringify(proj));
      if (copy && copy.snapshot) {
        if (copy.snapshot.households && copy.snapshot.households.agents) {
          delete copy.snapshot.households.agents;
        }
        if (copy.snapshot.baselineHouseholds && copy.snapshot.baselineHouseholds.agents) {
          delete copy.snapshot.baselineHouseholds.agents;
        }
      }
      return copy;
    } catch (_) {
      return proj;
    }
  }

  function pushProjectsNow(projectsList) {
    var u = getActiveUser();
    if (!isHttpHosted() || typeof fetch !== 'function' || !u || u.provider !== 'google') return Promise.resolve({ ok: false, reason: 'local' });
    if (_cloudSyncBound === false) {
      _cloudSyncStatus = 'unconfigured';
      refreshCloudSyncUi();
      return Promise.resolve({ ok: false, reason: 'unconfigured' });
    }
    var list = Array.isArray(projectsList) ? projectsList : ((root.EconChessProjects && root.EconChessProjects.loadAllProjects) ? root.EconChessProjects.loadAllProjects() : []);
    var deletedIds = (root.EconChessProjects && typeof root.EconChessProjects.getDeletedIds === 'function')
      ? root.EconChessProjects.getDeletedIds()
      : [];
    var compact = list.slice(0, 25).map(compactProjectForCloud);
    _cloudSyncStatus = 'syncing';
    refreshCloudSyncUi();
    return fetch('/api/projects', {
      method: 'PUT',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ projects: compact, deletedIds: deletedIds })
    })
      .then(function (r) {
        if (r.status === 503) {
          _cloudSyncBound = false;
          _cloudSyncStatus = 'unconfigured';
          refreshCloudSyncUi();
          return { ok: false, reason: 'unconfigured' };
        }
        if (r.status === 401) {
          _cloudSyncStatus = 'local';
          refreshCloudSyncUi();
          return { ok: false, reason: 'unauthorized' };
        }
        if (!r.ok) {
          _cloudSyncStatus = 'error';
          refreshCloudSyncUi();
          return { ok: false, reason: 'http_' + r.status };
        }
        return r.json().then(function (d) {
          _cloudSyncBound = true;
          _cloudSyncStatus = 'synced';
          _lastCloudSyncAt = (d && d.updatedAt) ? d.updatedAt : Date.now();
          refreshCloudSyncUi();
          return { ok: true, count: d && d.count };
        });
      })
      .catch(function () {
        _cloudSyncStatus = 'error';
        refreshCloudSyncUi();
        return { ok: false, reason: 'network' };
      });
  }

  function syncProjectsToCloud(projectsList, immediate) {
    var u = getActiveUser();
    if (!isHttpHosted() || !u || u.provider !== 'google') return;
    if (_cloudSyncBound === false) {
      _cloudSyncStatus = 'unconfigured';
      refreshCloudSyncUi();
      return;
    }
    if (_cloudSyncTimer) {
      clearTimeout(_cloudSyncTimer);
      _cloudSyncTimer = null;
    }
    if (immediate) {
      pushProjectsNow(projectsList);
    } else {
      _cloudSyncTimer = setTimeout(function () {
        _cloudSyncTimer = null;
        pushProjectsNow(projectsList);
      }, 650);
    }
  }

  function pullProjectsFromCloud() {
    var u = getActiveUser();
    if (!isHttpHosted() || typeof fetch !== 'function' || !u || u.provider !== 'google') {
      return Promise.resolve({ ok: false, reason: 'local' });
    }
    _cloudSyncStatus = 'syncing';
    refreshCloudSyncUi();
    return fetch('/api/projects', { credentials: 'same-origin', cache: 'no-store' })
      .then(function (r) {
        if (r.status === 503) {
          _cloudSyncBound = false;
          _cloudSyncStatus = 'unconfigured';
          refreshCloudSyncUi();
          return { ok: false, reason: 'unconfigured' };
        }
        if (r.status === 401) {
          _cloudSyncStatus = 'local';
          refreshCloudSyncUi();
          return { ok: false, reason: 'unauthorized' };
        }
        if (!r.ok) {
          _cloudSyncStatus = 'error';
          refreshCloudSyncUi();
          return { ok: false, reason: 'http_' + r.status };
        }
        return r.json().then(function (data) {
          _cloudSyncBound = true;
          _cloudSyncStatus = 'synced';
          _lastCloudSyncAt = Date.now();
          if (data && data.ok && root.EconChessProjects && typeof root.EconChessProjects.mergeCloudProjects === 'function') {
            var res = root.EconChessProjects.mergeCloudProjects(data.projects || [], data.deletedIds || []);
            if (res && res.localHadNewer) {
              pushProjectsNow(res.merged);
            }
          }
          refreshCloudSyncUi();
          return { ok: true };
        });
      })
      .catch(function () {
        _cloudSyncStatus = 'error';
        refreshCloudSyncUi();
        return { ok: false, reason: 'network' };
      });
  }

  function hydrateGoogleSessionFromEdge() {
    if (!isHttpHosted() || typeof fetch !== 'function') return;
    var returnedOk = false;
    var returnedErr = '';
    var returnedDetail = '';
    try {
      var sp = new URLSearchParams(window.location.search);
      returnedErr = sp.get('ec_auth_err') || '';
      returnedDetail = sp.get('ec_auth_detail') || '';
      returnedOk = sp.get('ec_auth') === 'google_ok';
      if (returnedErr || returnedOk) {
        var cleanUrl = window.location.pathname + window.location.hash;
        window.history.replaceState(window.history.state, '', cleanUrl);
      }
    } catch (_) {}

    if (returnedErr) {
      _feedbackType = 'error';
      var detailSuffix = returnedDetail ? (' (' + returnedDetail + ')') : '';
      if (returnedErr === 'not_configured') {
        _feedbackMsg = isEn()
          ? 'Google OAuth keys (GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET) are not configured in Cloudflare Pages yet.'
          : 'Google OAuth anahtarları (GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET) henüz Cloudflare Pages ortam değişkenlerine eklenmemiş.';
      } else if (returnedErr === 'token_exchange_failed') {
        _feedbackMsg = isEn()
          ? ('Google sign-in token exchange failed' + detailSuffix + '. Check GOOGLE_CLIENT_SECRET and Authorized Redirect URI (' + window.location.origin + '/api/auth/google/callback).')
          : ('Google giriş doğrulaması başarısız' + detailSuffix + '. Cloudflare’deki GOOGLE_CLIENT_SECRET değerini ve Google Cloud Redirect URI (' + window.location.origin + '/api/auth/google/callback) ayarını kontrol edin.');
      } else if (returnedErr === 'access_denied') {
        _feedbackMsg = isEn()
          ? 'Google sign-in was cancelled or denied.'
          : 'Google ile giriş iptal edildi veya izin verilmedi.';
      } else {
        _feedbackMsg = isEn()
          ? ('Google sign-in failed: ' + returnedErr + detailSuffix)
          : ('Google ile giriş tamamlanamadı: ' + returnedErr + detailSuffix);
      }
      setTimeout(function () { openAuthPage('login', true); }, 120);
    }

    fetch('/api/auth/me', { credentials: 'same-origin', cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        if (data && typeof data.cloudSync === 'boolean') {
          _cloudSyncBound = data.cloudSync;
        }
        if (data && data.authenticated && data.user && data.user.email) {
          var gu = data.user;
          var accs = loadAccounts();
          var key = gu.email.toLowerCase();
          var savedTheme = (accs[key] && accs[key].theme) || (document.documentElement.classList.contains('ec-theme-light') ? 'light' : 'dark');
          accs[key] = Object.assign({}, accs[key] || {}, {
            uid: gu.uid,
            email: key,
            name: gu.name || key.split('@')[0],
            picture: gu.picture || '',
            provider: 'google',
            theme: savedTheme,
            updatedAt: Date.now()
          });
          saveAccounts(accs);
          setSession({ uid: gu.uid, email: key, name: accs[key].name, picture: accs[key].picture, provider: 'google', theme: savedTheme });
          applyThemeSilently(savedTheme);
          refreshAppAfterAuthChange();
          if (_cloudSyncBound === false) {
            _cloudSyncStatus = 'unconfigured';
            refreshCloudSyncUi();
          } else {
            pullProjectsFromCloud();
          }
          if (returnedOk) {
            _feedbackType = 'success';
            _feedbackMsg = isEn() ? 'Signed in with Google.' : 'Google hesabınızla giriş yapıldı.';
            openAuthPage('login', true);
          } else if (root.EconChessApp && root.EconChessApp.currentPage === 'auth') {
            renderAuthPage();
          }
        } else if (returnedOk) {
          _feedbackType = 'error';
          _feedbackMsg = isEn()
            ? 'Google login returned, but the session cookie was not preserved by the browser. Please allow cookies for this site and try again.'
            : 'Google girişi döndü ancak tarayıcı oturum çerezini saklamadı. Bu site için çerezlere izin verip tekrar deneyin.';
          openAuthPage('login', true);
        }
      }).catch(function () {});
  }

  function initAuth() {
    var u = getActiveUser();
    if (u && u.theme) {
      applyThemeSilently(u.theme);
    }
    var btn = document.getElementById('btn-header-auth');
    if (btn && !btn._ecBound) {
      btn._ecBound = true;
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        openAuthPage('login');
      });
    }
    updateHeaderAuthButton();
    hydrateGoogleSessionFromEdge();
  }

  root.EconChessAuth = {
    initAuth: initAuth,
    openAuthPage: openAuthPage,
    openAuthModal: openAuthPage, // backward alias
    renderAuthPage: renderAuthPage,
    getActiveUser: getActiveUser,
    getActiveUserId: getActiveUserId,
    registerWithEmail: registerWithEmail,
    loginWithEmail: loginWithEmail,
    startRealGoogleOAuth: startRealGoogleOAuth,
    signOut: signOut,
    saveUserTheme: saveUserTheme,
    updateHeaderAuthButton: updateHeaderAuthButton,
    syncProjectsToCloud: syncProjectsToCloud,
    pullProjectsFromCloud: pullProjectsFromCloud,
    getCloudSyncState: getCloudSyncState
  };
})(window);
