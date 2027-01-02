/* === projects_module.js === */
// EconChess Platform v1.2 — Multi-Project Auto-Save, Crash Recovery & Gemini-Style Projects Drawer (Faz 3 & Faz 4)
(function (root) {
  'use strict';

  var BASE_STORAGE_KEY = 'econchess_projects_v1';
  var DELETED_STORAGE_KEY = 'econchess_deleted_ids_v1';
  var ACTIVE_ID_KEY = 'econchess_active_project_id_v1';
  var _lastDrawerContainer = null;
  var _lastDrawerApp = null;

  function getActiveUidSafe() {
    return (root.EconChessAuth && typeof root.EconChessAuth.getActiveUserId === 'function')
      ? (root.EconChessAuth.getActiveUserId() || 'guest')
      : 'guest';
  }

  function getNamespaceKey() {
    return BASE_STORAGE_KEY + '_' + getActiveUidSafe();
  }

  function getDeletedIdsKey() {
    return DELETED_STORAGE_KEY + '_' + getActiveUidSafe();
  }

  function getDeletedIds() {
    try {
      var raw = localStorage.getItem(getDeletedIdsKey());
      var arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (_) {
      return [];
    }
  }

  function saveDeletedIds(ids) {
    try {
      var uniq = Array.from(new Set((ids || []).filter(Boolean))).slice(-120);
      localStorage.setItem(getDeletedIdsKey(), JSON.stringify(uniq));
      return uniq;
    } catch (_) {
      return [];
    }
  }

  function cloneSafe(obj) {
    try { return JSON.parse(JSON.stringify(obj)); } catch (_) { return null; }
  }

  function compactHouseholdsForStorage(hh, keepAgents) {
    if (!hh || typeof hh !== 'object') return null;
    var out = {
      householdCount: hh.householdCount || (Array.isArray(hh.agents) ? hh.agents.length : 1000),
      gini: hh.gini,
      palmaRatio: hh.palmaRatio,
      lorenzPoints: cloneSafe(hh.lorenzPoints || []),
      fragileCount: hh.fragileCount,
      defaultCount: hh.defaultCount || 0,
      defaultRate: hh.defaultRate || 0,
      unemployedCount: hh.unemployedCount || 0,
      avgStress: hh.avgStress,
      avgConsumptionIdx: hh.avgConsumptionIdx,
      avgMutfakEnflasyonu: hh.avgMutfakEnflasyonu,
      avgDsti: hh.avgDsti,
      repTraces: cloneSafe(hh.repTraces || {}),
      seed: hh.seed || 2026
    };
    if (keepAgents && Array.isArray(hh.agents)) {
      out.agents = cloneSafe(hh.agents);
    }
    return out;
  }

  function loadAllProjects() {
    try {
      var raw = localStorage.getItem(getNamespaceKey());
      var arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (_) {
      return [];
    }
  }

  function saveAllProjects(list, opts) {
    try {
      // Keep up to 25 most recent projects (pinned always preserved first)
      var pinned = list.filter(function (p) { return !!p.pinned; });
      var others = list.filter(function (p) { return !p.pinned; }).sort(function (a, b) { return (b.updatedAt || 0) - (a.updatedAt || 0); });
      var trimmed = pinned.concat(others).slice(0, 25);
      var key = getNamespaceKey();
      try {
        localStorage.setItem(key, JSON.stringify(trimmed));
      } catch (quotaErr) {
        // Strip 1,000-agent arrays from older non-active snapshots to fit localStorage quota cleanly
        var activeId = null;
        try { activeId = localStorage.getItem(ACTIVE_ID_KEY); } catch (_) {}
        trimmed = trimmed.map(function (proj, idx) {
          if (idx > 0 && proj.id !== activeId && proj.snapshot && proj.snapshot.households && proj.snapshot.households.agents) {
            var copy = cloneSafe(proj);
            if (copy && copy.snapshot) {
              copy.snapshot.households = compactHouseholdsForStorage(copy.snapshot.households, false);
              copy.snapshot.baselineHouseholds = compactHouseholdsForStorage(copy.snapshot.baselineHouseholds, false);
            }
            return copy || proj;
          }
          return proj;
        });
        try {
          localStorage.setItem(key, JSON.stringify(trimmed));
        } catch (_) {
          // Final fallback: keep 10 most recent with summary-only households on older items
          trimmed = trimmed.slice(0, 10);
          localStorage.setItem(key, JSON.stringify(trimmed));
        }
      }
      if (!(opts && opts.skipCloudPush) && root.EconChessAuth && typeof root.EconChessAuth.syncProjectsToCloud === 'function') {
        root.EconChessAuth.syncProjectsToCloud(trimmed);
      }
      updateDrawerProjectBadge(trimmed.length);
      return trimmed;
    } catch (_) {
      return list;
    }
  }

  function generateProjectId() {
    return 'ecp_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6);
  }

  function formatRelTime(ts, isEn) {
    if (!ts) return '';
    var diffMin = Math.max(0, Math.round((Date.now() - ts) / 60000));
    if (diffMin < 1) return isEn ? 'Just now' : 'Az önce';
    if (diffMin < 60) return diffMin + (isEn ? 'm ago' : ' dk önce');
    var diffHr = Math.round(diffMin / 60);
    if (diffHr < 24) return diffHr + (isEn ? 'h ago' : ' sa önce');
    var d = new Date(ts);
    return d.toLocaleDateString(isEn ? 'en-US' : 'tr-TR', { day: '2-digit', month: 'short' });
  }

  function updateDrawerProjectBadge() {
    var b = document.getElementById('drawer-projects-count');
    if (b) {
      b.textContent = '';
      b.classList.add('hidden');
    }
  }

  function saveCurrentProject(app) {
    if (!app || !app.currentState) return null;
    if (!app.activeProjectId) {
      app.activeProjectId = generateProjectId();
    }
    var isEn = app.lang === 'en';
    var econName = (root.EconChessBriefing && root.EconChessBriefing.resolveEconomyName)
      ? root.EconChessBriefing.resolveEconomyName(app, isEn)
      : (app.archetypeNameTr || 'EconChess');

    var list = loadAllProjects();
    var existingIdx = list.findIndex(function (p) { return p.id === app.activeProjectId; });
    var existing = existingIdx >= 0 ? list[existingIdx] : null;

    var maxQ = app.maxQuarters || 8;
    var qNow = Number(app.quarter || 0);
    var isCompleted = qNow >= maxQ || app.currentPage === 'report';

    var snapshot = {
      setupArchetypeId: app.setup ? app.setup.archetypeId : null,
      archetypeNameTr: app.archetypeNameTr || econName,
      archetypeNameEn: app.archetypeNameEn || econName,
      quarter: qNow,
      maxQuarters: maxQ,
      currentPage: app.currentPage === 'report' ? 'report' : 'cockpit',
      currentState: cloneSafe(app.currentState),
      policy: cloneSafe(app.policy),
      households: compactHouseholdsForStorage(app.households, true),
      preHistory: cloneSafe(app.preHistory || []),
      history: cloneSafe(app.history || []),
      baselinePolicy: cloneSafe(app.baselinePolicy || null),
      baselineHouseholds: compactHouseholdsForStorage(app.baselineHouseholds, false),
      baselineHistory: cloneSafe(app.baselineHistory || []),
      shockHistory: cloneSafe(app.shockHistory || []),
      logs: cloneSafe((app.logs || []).slice(-60)),
      institutional: cloneSafe(app.institutional || {}),
      autoShockEnabled: !!app.autoShockEnabled,
      mandatePriority: app.mandatePriority || null,
      taylorPrefs: cloneSafe(app.taylorPrefs || null)
    };

    var record = {
      id: app.activeProjectId,
      title: existing && existing.customTitle ? existing.title : (econName + (isEn ? ' Policy Lab' : ' Politika Çalışması')),
      customTitle: !!(existing && existing.customTitle),
      economyName: econName,
      quarter: qNow,
      maxQuarters: maxQ,
      completed: isCompleted,
      pinned: !!(existing && existing.pinned),
      updatedAt: Date.now(),
      inflation: Number(app.currentState.inflation || 0),
      gdpGrowth: Number(app.currentState.gdpGrowth || 0),
      snapshot: snapshot
    };

    if (existingIdx >= 0) list[existingIdx] = record;
    else list.unshift(record);

    saveAllProjects(list);
    try { localStorage.setItem(ACTIVE_ID_KEY, record.id); } catch (_) {}
    return record;
  }

  function restoreProject(app, projectId) {
    if (!app) return false;
    var list = loadAllProjects();
    var rec = list.find(function (p) { return p.id === projectId; });
    if (!rec || !rec.snapshot || !rec.snapshot.currentState) return false;

    var s = rec.snapshot;
    app.activeProjectId = rec.id;
    if (app.setup && s.setupArchetypeId) app.setup.archetypeId = s.setupArchetypeId;
    app.archetypeNameTr = s.archetypeNameTr || rec.economyName;
    app.archetypeNameEn = s.archetypeNameEn || rec.economyName;
    app.quarter = Number(s.quarter || 0);
    app.maxQuarters = Number(s.maxQuarters || 8);
    app.currentState = cloneSafe(s.currentState);
    app.policy = cloneSafe(s.policy);
    app.households = cloneSafe(s.households);
    if (app.households && (!Array.isArray(app.households.agents) || !app.households.agents.length) && root.EconChessAgents && root.EconChessAgents.createHouseholdPopulation) {
      var restoredArchM = s.setupArchetypeId ? String(s.setupArchetypeId).match(/^g20_([A-Za-z]{2})$/) : null;
      var restoredCode = app.households.countryCode || (app.currentState && app.currentState.countryCode) || (restoredArchM ? restoredArchM[1].toUpperCase() : null);
      var rebuilt = root.EconChessAgents.createHouseholdPopulation(app.households.gini || (app.currentState && app.currentState.gini) || 0.36, app.currentState, app.households.seed, restoredCode);
      rebuilt.repTraces = app.households.repTraces || rebuilt.repTraces;
      if (app.households.cohortSummaries) rebuilt.cohortSummaries = app.households.cohortSummaries;
      app.households = rebuilt;
    }
    app.preHistory = cloneSafe(s.preHistory || []);
    app.history = cloneSafe(s.history || []);
    app.baselinePolicy = cloneSafe(s.baselinePolicy || null);
    app.baselineHouseholds = cloneSafe(s.baselineHouseholds || null);
    app.baselineHistory = cloneSafe(s.baselineHistory || []);
    app.shockHistory = cloneSafe(s.shockHistory || []);
    app.logs = cloneSafe(s.logs || []);
    app.institutional = cloneSafe(s.institutional || {});
    app.autoShockEnabled = !!s.autoShockEnabled;
    app.mandatePriority = s.mandatePriority || null;
    app.taylorPrefs = cloneSafe(s.taylorPrefs || null);
    app.undoStack = [];
    app.inspectedQuarter = null;

    if (root.EconChessAgents && root.EconChessAgents.getTenAgentReactions) {
      var prevSt = app.history.length > 1 ? app.history[app.history.length - 2].state : app.currentState;
      var prevPol = app.history.length > 1 ? app.history[app.history.length - 2].policy : app.policy;
      app.latestAgents = root.EconChessAgents.getTenAgentReactions(app.households, app.currentState, prevSt, app.policy, prevPol, app.lang, null);
    }

    try { localStorage.setItem(ACTIVE_ID_KEY, rec.id); } catch (_) {}
    dismissRecoveryBanner();

    if (app.navigateTo) {
      app.navigateTo(s.currentPage === 'report' ? 'report' : 'cockpit');
    }
    return true;
  }

  function startNewProject(app) {
    if (app && app.currentState) {
      saveCurrentProject(app);
    }
    if (app) {
      app.activeProjectId = null;
    }
    if (root.EconChessAcademy && typeof root.EconChessAcademy.closeDrawer === 'function') {
      root.EconChessAcademy.closeDrawer();
    } else {
      var closeBtn = document.getElementById('btn-close-drawer');
      if (closeBtn) closeBtn.click();
    }
    if (app && app.navigateTo) {
      app.navigateTo('setup');
    }
  }

  function togglePinProject(projectId) {
    var list = loadAllProjects();
    var rec = list.find(function (p) { return p.id === projectId; });
    if (!rec) return;
    rec.pinned = !rec.pinned;
    rec.updatedAt = Date.now();
    saveAllProjects(list);
  }

  function renameProject(projectId, newTitle) {
    var clean = String(newTitle || '').trim();
    if (!clean) return;
    var list = loadAllProjects();
    var rec = list.find(function (p) { return p.id === projectId; });
    if (!rec) return;
    rec.title = clean.slice(0, 64);
    rec.customTitle = true;
    rec.updatedAt = Date.now();
    saveAllProjects(list);
  }

  function deleteProject(projectId) {
    if (projectId) {
      var delIds = getDeletedIds();
      delIds.push(projectId);
      saveDeletedIds(delIds);
    }
    var list = loadAllProjects().filter(function (p) { return p.id !== projectId; });
    saveAllProjects(list);
    if (root.EconChessApp && root.EconChessApp.activeProjectId === projectId) {
      root.EconChessApp.activeProjectId = null;
    }
  }

  function mergeCloudProjects(cloudList, cloudDeletedIds) {
    var localList = loadAllProjects();
    var localDel = getDeletedIds();
    var allDelSet = {};
    localDel.concat(Array.isArray(cloudDeletedIds) ? cloudDeletedIds : []).forEach(function (id) {
      if (id) allDelSet[id] = true;
    });
    saveDeletedIds(Object.keys(allDelSet));

    var cloudMap = {};
    (Array.isArray(cloudList) ? cloudList : []).forEach(function (p) {
      if (p && p.id && !allDelSet[p.id]) cloudMap[p.id] = p;
    });

    var mergedMap = {};
    Object.keys(cloudMap).forEach(function (id) { mergedMap[id] = cloudMap[id]; });

    var localHadNewer = false;
    var cloudDelSet = {};
    (Array.isArray(cloudDeletedIds) ? cloudDeletedIds : []).forEach(function (id) { if (id) cloudDelSet[id] = true; });
    if (localDel.some(function (id) { return !cloudDelSet[id]; })) {
      localHadNewer = true;
    }

    localList.forEach(function (lp) {
      if (!lp || !lp.id || allDelSet[lp.id]) return;
      var cp = mergedMap[lp.id];
      if (!cp) {
        mergedMap[lp.id] = lp;
        localHadNewer = true;
      } else {
        var lts = Number(lp.updatedAt || 0);
        var cts = Number(cp.updatedAt || 0);
        if (lts > cts) {
          mergedMap[lp.id] = lp;
          localHadNewer = true;
        } else if (lts === cts && lp.pinned && !cp.pinned) {
          mergedMap[lp.id] = lp;
          localHadNewer = true;
        }
      }
    });

    var merged = Object.keys(mergedMap).map(function (id) { return mergedMap[id]; });
    var saved = saveAllProjects(merged, { skipCloudPush: true });
    if (_lastDrawerContainer && document.body.contains(_lastDrawerContainer)) {
      renderProjectsDrawerView(_lastDrawerContainer, _lastDrawerApp || root.EconChessApp);
    }
    return { merged: saved, localHadNewer: localHadNewer };
  }

  function exportProjectsBackup() {
    var list = loadAllProjects();
    var blob = new Blob([JSON.stringify({ version: '1.5.1', exportedAt: Date.now(), projects: list }, null, 2)], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'econchess_projects_backup.json';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { a.remove(); URL.revokeObjectURL(url); }, 250);
  }

  function importProjectsBackup(file, onDone) {
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var parsed = JSON.parse(String(reader.result || '{}'));
        var arr = Array.isArray(parsed) ? parsed : (parsed && Array.isArray(parsed.projects) ? parsed.projects : []);
        if (!arr.length) return;
        var res = mergeCloudProjects(arr, []);
        if (root.EconChessAuth && typeof root.EconChessAuth.syncProjectsToCloud === 'function') {
          root.EconChessAuth.syncProjectsToCloud(res.merged, true);
        }
        if (typeof onDone === 'function') onDone(res.merged.length);
      } catch (_) {}
    };
    reader.readAsText(file);
  }

  function buildCloudSyncBarHtml(isEn) {
    var st = (root.EconChessAuth && typeof root.EconChessAuth.getCloudSyncState === 'function')
      ? root.EconChessAuth.getCloudSyncState()
      : { isGoogle: false, status: 'local', bound: null, lastSyncAt: 0 };
    var dotCls = 'bg-slate-400';
    var label = isEn ? 'Local device storage (Sign in with Google to sync)' : 'Yerel depolama (Eşitleme için Google ile giriş yapın)';
    var showSyncBtn = false;

    if (st.isGoogle) {
      if (st.status === 'synced') {
        dotCls = 'bg-emerald-400';
        label = isEn ? 'Google Cloud Synced' : 'Google Bulut Senkronize';
        showSyncBtn = true;
      } else if (st.status === 'syncing') {
        dotCls = 'bg-amber-400 animate-pulse';
        label = isEn ? 'Syncing with Google Cloud...' : 'Bulutla eşitleniyor...';
      } else if (st.status === 'unconfigured') {
        dotCls = 'bg-slate-400';
        label = isEn ? 'Saved on this device' : 'Bu cihazda kayıtlı';
      } else if (st.status === 'error') {
        dotCls = 'bg-rose-400';
        label = isEn ? 'Cloud sync paused (offline/retry)' : 'Bulut eşitleme beklemede (tekrar dene)';
        showSyncBtn = true;
      } else {
        dotCls = 'bg-sky-400';
        label = isEn ? 'Google Account connected' : 'Google hesabı bağlı';
        showSyncBtn = true;
      }
    }

    return (
      '<div id="ec-cloud-sync-bar" class="rounded-xl ec-subcard border border-slate-700/55 px-3 py-2 flex items-center justify-between gap-2 text-[10.5px]">' +
      '<div class="flex items-center gap-2 min-w-0">' +
      '<span class="w-2 h-2 rounded-full shrink-0 ' + dotCls + '"></span>' +
      '<span class="text-slate-300 truncate font-medium">' + label + '</span>' +
      '</div>' +
      (showSyncBtn
        ? '<button type="button" id="btn-ec-cloud-sync-now" class="px-2 py-0.5 rounded-lg border border-[#D4AF37]/50 text-[#F5DC9B] text-[10px] font-bold hover:bg-[#D4AF37]/15 shrink-0">' + (isEn ? 'Sync' : 'Eşitle') + '</button>'
        : '') +
      '</div>'
    );
  }

  function updateCloudSyncBanner() {
    var bar = document.getElementById('ec-cloud-sync-bar');
    if (!bar || !_lastDrawerContainer) return;
    var isEn = _lastDrawerApp && _lastDrawerApp.lang === 'en';
    var wrap = document.createElement('div');
    wrap.innerHTML = buildCloudSyncBarHtml(isEn);
    if (wrap.firstChild) {
      bar.replaceWith(wrap.firstChild);
      var syncBtn = document.getElementById('btn-ec-cloud-sync-now');
      if (syncBtn && root.EconChessAuth && typeof root.EconChessAuth.pullProjectsFromCloud === 'function') {
        syncBtn.onclick = function () { root.EconChessAuth.pullProjectsFromCloud(); };
      }
    }
  }

  function dismissRecoveryBanner() {
    var b = document.getElementById('ec-recovery-banner');
    if (b) b.remove();
  }

  function checkAndShowRecoveryBanner(app) {
    var list = loadAllProjects();
    updateDrawerProjectBadge(list.length);
    if (!list.length) return;
    var lastId = null;
    try { lastId = localStorage.getItem(ACTIVE_ID_KEY); } catch (_) {}
    var candidate = list.find(function (p) { return p.id === lastId && !p.completed && p.quarter >= 1; })
      || list.find(function (p) { return !p.completed && p.quarter >= 1; });
    if (!candidate) return;

    var isEn = app && app.lang === 'en';
    var existing = document.getElementById('ec-recovery-banner');
    if (existing) existing.remove();

    var banner = document.createElement('div');
    banner.id = 'ec-recovery-banner';
    banner.className = 'fixed bottom-4 left-1/2 -translate-x-1/2 z-[85] w-[92%] max-w-lg rounded-2xl ec-glass border border-[#D4AF37]/55 p-3.5 shadow-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3';
    banner.innerHTML =
      '<div class="min-w-0">' +
      '<div class="text-[10px] font-mono-ec uppercase tracking-wider text-[#D4AF37] font-bold">' + (isEn ? 'UNFINISHED SESSION DETECTED' : 'YARIDA KALAN PROJE BULUNDU') + '</div>' +
      '<div class="text-xs font-semibold text-slate-100 truncate mt-0.5">' + candidate.title + ' • ' + candidate.quarter + '/' + candidate.maxQuarters + (isEn ? ' Q' : '. Çeyrek') + '</div>' +
      '</div>' +
      '<div class="flex items-center gap-2 shrink-0">' +
      '<button type="button" id="btn-recover-continue" class="px-3 py-1.5 rounded-xl ec-btn-gold text-[11px] font-bold">' + (isEn ? 'Resume' : 'Devam Et') + '</button>' +
      '<button type="button" id="btn-recover-dismiss" class="px-2.5 py-1.5 rounded-xl border border-slate-700/70 text-[11px] text-slate-300 hover:text-white">' + (isEn ? 'Dismiss' : 'Kapat') + '</button>' +
      '</div>';
    document.body.appendChild(banner);

    var cont = document.getElementById('btn-recover-continue');
    var dism = document.getElementById('btn-recover-dismiss');
    if (cont) cont.onclick = function () { restoreProject(app, candidate.id); };
    if (dism) dism.onclick = dismissRecoveryBanner;
  }

  var _searchQuery = '';
  function renderProjectsDrawerView(container, app) {
    if (!container) return;
    _lastDrawerContainer = container;
    _lastDrawerApp = app || root.EconChessApp;
    var isEn = app && app.lang === 'en';
    var list = loadAllProjects();
    var q = (_searchQuery || '').toLowerCase().trim();

    var filtered = list.filter(function (p) {
      if (!q) return true;
      return String(p.title || '').toLowerCase().indexOf(q) >= 0 || String(p.economyName || '').toLowerCase().indexOf(q) >= 0;
    });
    filtered.sort(function (a, b) {
      if (!!a.pinned !== !!b.pinned) return a.pinned ? -1 : 1;
      return (b.updatedAt || 0) - (a.updatedAt || 0);
    });

    var pinSvg = '<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="17" x2="12" y2="22"/><path d="M5 17h14v-1.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V6h1a2 2 0 0 0 0-4H8a2 2 0 0 0 0 4h1v4.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24Z"/></svg>';
    var editSvg = '<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>';
    var trashSvg = '<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>';

    var rowsHtml = filtered.length ? filtered.map(function (p) {
      var isActive = app && app.activeProjectId === p.id;
      var statusBadge = p.completed
        ? '<span class="px-1.5 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 text-[9.5px] font-mono-ec">' + (isEn ? 'Completed' : 'Tamamlandı') + '</span>'
        : '<span class="px-1.5 py-0.5 rounded bg-white/10 border border-white/25 text-slate-100 text-[9.5px] font-mono-ec">' + p.quarter + '/' + p.maxQuarters + (isEn ? 'Q' : '. Çeyrek') + '</span>';

      return (
        '<div class="ec-project-row rounded-xl ec-subcard border ' + (isActive ? 'border-white/55' : 'border-slate-700/55') + ' p-3 flex items-center justify-between gap-2 transition-colors">' +
        '<button type="button" data-open-proj="' + p.id + '" class="flex-1 min-w-0 text-left space-y-1">' +
        '<div class="flex items-center gap-1.5 min-w-0">' +
        (p.pinned ? '<span class="text-slate-200 shrink-0" title="' + (isEn ? 'Pinned' : 'Sabitli') + '">' + pinSvg + '</span>' : '') +
        '<span class="text-xs font-bold text-slate-100 truncate">' + p.title + '</span>' +
        '</div>' +
        '<div class="flex flex-wrap items-center gap-1.5 text-[10px] text-slate-400">' +
        statusBadge +
        '<span class="font-mono-ec">' + (isEn ? ('CPI ' + Number(p.inflation || 0).toFixed(1) + '%') : ('TÜFE %' + Number(p.inflation || 0).toFixed(1))) + '</span>' +
        '<span>• ' + formatRelTime(p.updatedAt, isEn) + '</span>' +
        '</div></button>' +
        '<div class="flex items-center gap-1 shrink-0">' +
        '<button type="button" data-pin-proj="' + p.id + '" title="' + (p.pinned ? (isEn ? 'Unpin' : 'Sabitlemeyi Kaldır') : (isEn ? 'Pin to top' : 'Başa Sabitle')) + '" class="p-1.5 rounded-lg border ' + (p.pinned ? 'border-white/50 text-white bg-white/15' : 'border-slate-700/60 text-slate-400 hover:text-slate-100') + '">' + pinSvg + '</button>' +
        '<button type="button" data-ren-proj="' + p.id + '" title="' + (isEn ? 'Rename' : 'Yeniden Adlandır') + '" class="p-1.5 rounded-lg border border-slate-700/60 text-slate-400 hover:text-slate-100">' + editSvg + '</button>' +
        '<button type="button" data-del-proj="' + p.id + '" title="' + (isEn ? 'Delete' : 'Sil') + '" class="p-1.5 rounded-lg border border-slate-700/60 text-slate-400 hover:text-rose-400">' + trashSvg + '</button>' +
        '</div></div>'
      );
    }).join('') : (
      '<div class="rounded-xl ec-subcard border border-slate-700/50 p-5 text-center space-y-1.5">' +
      '<div class="text-xs font-semibold text-slate-200">' + (isEn ? 'No saved projects yet' : 'Henüz kayıtlı proje yok') + '</div>' +
      '<p class="text-[11px] text-slate-400">' + (isEn ? 'Start a simulation and every quarter will auto-save here.' : 'Bir simülasyon başlattığınızda her çeyrek otomatik olarak buraya kaydedilir.') + '</p>' +
      '</div>'
    );

    container.innerHTML =
      '<div class="space-y-3">' +
      '<div class="flex items-center justify-between gap-2">' +
      '<h3 class="text-sm font-bold text-slate-100">' + (isEn ? 'Past Projects & Saved Sessions' : 'Geçmiş Projeler ve Kayıtlı Oturumlar') + '</h3>' +
      
      '</div>' +
      buildCloudSyncBarHtml(isEn) +
      '<input type="search" id="ec-projects-search" value="' + _searchQuery.replace(/"/g, '&quot;') + '" placeholder="' + (isEn ? 'Search projects or economy...' : 'Proje veya ülke ara...') + '" class="w-full px-3 py-2 rounded-xl ec-subcard border border-slate-700/65 text-xs text-slate-100 placeholder-slate-400 focus:outline-none focus:border-white/50" />' +
      '<div class="space-y-2">' + rowsHtml + '</div>' +
      '<button type="button" id="btn-drawer-new-project-inner" class="w-full py-2.5 px-4 rounded-xl ec-btn-gold text-xs font-extrabold uppercase tracking-wider flex items-center justify-center gap-2">' +
      '<span>+</span><span>' + (isEn ? 'Create New Project' : 'Yeni Proje Oluştur') + '</span>' +
      '</button>' +
      '<div class="grid grid-cols-2 gap-2 pt-1">' +
      '<button type="button" id="btn-ec-proj-export" class="py-2 px-3 rounded-xl ec-subcard border border-slate-700/60 text-[11px] font-semibold text-slate-300 hover:border-[#D4AF37]/50">' + (isEn ? 'Export (.json)' : 'Yedekle (.json)') + '</button>' +
      '<button type="button" id="btn-ec-proj-import" class="py-2 px-3 rounded-xl ec-subcard border border-slate-700/60 text-[11px] font-semibold text-slate-300 hover:border-[#D4AF37]/50">' + (isEn ? 'Import (.json)' : 'İçe Aktar (.json)') + '</button>' +
      '<input type="file" id="inp-ec-proj-import" accept="application/json,.json" class="hidden" />' +
      '</div>' +
      '</div>';

    var sInp = document.getElementById('ec-projects-search');
    if (sInp) {
      sInp.oninput = function () {
        _searchQuery = sInp.value;
        renderProjectsDrawerView(container, app);
        var refocused = document.getElementById('ec-projects-search');
        if (refocused) { refocused.focus(); refocused.setSelectionRange(refocused.value.length, refocused.value.length); }
      };
    }

    container.querySelectorAll('[data-open-proj]').forEach(function (btn) {
      btn.onclick = function () {
        var pid = btn.getAttribute('data-open-proj');
        var closeBtn = document.getElementById('btn-close-drawer');
        if (closeBtn) closeBtn.click();
        restoreProject(app, pid);
      };
    });
    container.querySelectorAll('[data-pin-proj]').forEach(function (btn) {
      btn.onclick = function () {
        togglePinProject(btn.getAttribute('data-pin-proj'));
        renderProjectsDrawerView(container, app);
      };
    });
    container.querySelectorAll('[data-ren-proj]').forEach(function (btn) {
      btn.onclick = function () {
        var pid = btn.getAttribute('data-ren-proj');
        var rec = loadAllProjects().find(function (x) { return x.id === pid; });
        var next = window.prompt(isEn ? 'New project title:' : 'Yeni proje adı:', rec ? rec.title : '');
        if (next && next.trim()) {
          renameProject(pid, next.trim());
          renderProjectsDrawerView(container, app);
        }
      };
    });
    container.querySelectorAll('[data-del-proj]').forEach(function (btn) {
      btn.onclick = function () {
        deleteProject(btn.getAttribute('data-del-proj'));
        renderProjectsDrawerView(container, app);
      };
    });
    var newBtn = document.getElementById('btn-drawer-new-project-inner');
    if (newBtn) newBtn.onclick = function () { startNewProject(app); };
    var syncBtn = document.getElementById('btn-ec-cloud-sync-now');
    if (syncBtn && root.EconChessAuth && typeof root.EconChessAuth.pullProjectsFromCloud === 'function') {
      syncBtn.onclick = function () { root.EconChessAuth.pullProjectsFromCloud(); };
    }
    var expBtn = document.getElementById('btn-ec-proj-export');
    if (expBtn) expBtn.onclick = exportProjectsBackup;
    var impBtn = document.getElementById('btn-ec-proj-import');
    var impInp = document.getElementById('inp-ec-proj-import');
    if (impBtn && impInp) {
      impBtn.onclick = function () { impInp.click(); };
      impInp.onchange = function () {
        if (impInp.files && impInp.files[0]) {
          importProjectsBackup(impInp.files[0], function () {
            renderProjectsDrawerView(container, app);
          });
        }
      };
    }
  }

  root.EconChessProjects = {
    loadAllProjects: loadAllProjects,
    saveAllProjects: saveAllProjects,
    saveCurrentProject: saveCurrentProject,
    restoreProject: restoreProject,
    startNewProject: startNewProject,
    togglePinProject: togglePinProject,
    renameProject: renameProject,
    deleteProject: deleteProject,
    checkAndShowRecoveryBanner: checkAndShowRecoveryBanner,
    renderProjectsDrawerView: renderProjectsDrawerView,
    updateDrawerProjectBadge: updateDrawerProjectBadge,
    getDeletedIds: getDeletedIds,
    mergeCloudProjects: mergeCloudProjects,
    updateCloudSyncBanner: updateCloudSyncBanner
  };
})(window);
