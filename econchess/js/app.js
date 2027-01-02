/* === app.js === */
/**
 * EconChess Platform v1.0 — Application Orchestrator
 * Features: 8-Quarter Policy Horizon, 2-Quarter Transmission Lag, Selected Global Economies,
 * Strict Autonomous Shock Opt-In (default OFF), Granular Data Provenance, Clean Bilingual Voice Sync.
 * Zero Emojis. Zero provider leaks.
 */
(function (root) {
  'use strict';

  var M = root.EconChessMath;
  var A = root.EconChessAgents;
  var MAX_QUARTERS = 8;

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  var firstG20 = (M.G20_COUNTRIES && M.G20_COUNTRIES[0]) ? M.G20_COUNTRIES[0] : null;
  var firstArch = M.ARCHETYPES[0];

  var app = {
    lang: 'tr',
    maxQuarters: MAX_QUARTERS,
    termNumber: 1,
    mandatePriority: null,
    currentPage: 'landing',
    activeMobileTab: 'dashboard',
    inspectedQuarter: null,
    setup: {
      archetypeId: firstG20 ? ('g20_' + firstG20.code) : firstArch.id,
      g20Code: firstG20 ? firstG20.code : 'TR',
      presetName: firstG20 ? firstG20.nameTr : firstArch.nameTr,
      provenance: {},
      state: clone(firstG20 ? firstG20.state : firstArch.state),
      policy: clone(firstG20 ? firstG20.policy : firstArch.policy),
      institutional: clone(firstG20 ? firstG20.institutional : firstArch.institutional)
    },
    classroom: {
      code: '',
      classCode: '',
      student: '',
      studentName: ''
    },
    aiMode: (typeof sessionStorage !== 'undefined' && ['fast','smart','deep'].indexOf(sessionStorage.getItem('ec_ai_mode')) !== -1) ? sessionStorage.getItem('ec_ai_mode') : 'smart',
    instantMode: false,
    aiBriefing: null,
    isThinking: false,
    initialState: null,
    currentState: null,
    policy: null,
    institutional: null,
    households: null,
    quarter: 0,
    preHistory: [],
    history: [],
    breakingHeadlines: [],
    undoStack: [],
    undoCount: 0,
    logs: [],
    logFilter: 'ALL',
    pendingShockId: null,
    pendingShockSeverity: 'moderate',
    autoShockEnabled: false, // Faz 9 (Item 12): Strictly OFF by default
    shockHistory: [],
    latestAgents: [],
    agentHeatmap: [],
    lastGuidanceResult: null,
    surveyResponses: [5, 5, 5, 5],
    _lastReportData: null,
    _lastAuditReport: null,
    _toastTimer: null
  };

  function showToast(msg) {
    var el = document.getElementById('ec-toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('hidden');
    if (app._toastTimer) clearTimeout(app._toastTimer);
    app._toastTimer = setTimeout(function () {
      el.classList.add('hidden');
    }, 3400);
  }
  app.showToast = showToast;

  function updateAtmosphere() {
    if (!root.EconChessVisual || typeof root.EconChessVisual.setMacroAtmosphere !== 'function') return;
    var st = app.currentState || app.setup.state;
    if (st) {
      root.EconChessVisual.setMacroAtmosphere(
        Number(st.cds || 180),
        Number(st.inflation || 8.5),
        Number(st.credibility != null ? st.credibility : 72)
      );
    }
  }

  var _lastExitPressTs = 0;
  function navigateTo(page, navOpts) {
    if (root.EconChessAI && typeof root.EconChessAI.stopGovernorVoiceBriefing === 'function') {
      root.EconChessAI.stopGovernorVoiceBriefing();
    }
    var prevPage = app.currentPage;
    app.currentPage = page;
    if (document.body) document.body.classList.toggle('ec-in-cockpit', page === 'cockpit');
    ['landing', 'setup', 'briefing', 'cockpit', 'report', 'auth'].forEach(function (p) {
      var sec = document.getElementById('page-' + p);
      if (sec) sec.classList.toggle('hidden', p !== page);
    });

    if (root.EconChessVisual) {
      if (root.EconChessVisual.setPageMode) root.EconChessVisual.setPageMode(page);
      if (root.EconChessChatWidget) root.EconChessChatWidget.syncLayoutOffset(app);
      else if (root.EconChessVisual.setGlobeMode) root.EconChessVisual.setGlobeMode(page !== 'landing');
      updateAtmosphere();
    }
    if (root.EconChessInfo) {
      root.EconChessInfo.hideInfoPopover();
    }

    if (page === 'setup' && root.EconChessSetup) {
      root.EconChessSetup.renderSetupPage(app);
    } else if (page === 'briefing' && root.EconChessBriefing) {
      if (!app.currentState) launchSimulation();
      else root.EconChessBriefing.renderBriefingPage(app);
    } else if (page === 'cockpit' && root.EconChessCockpit) {
      if (!app.currentState) launchSimulation();
      else {
        root.EconChessCockpit.renderCockpit(app);
        if (root.EconChessTerminal) root.EconChessTerminal.renderTerminalAndSynthesis(app);
    if (root.EconChessProjects) root.EconChessProjects.saveCurrentProject(app);
        setTimeout(function () {
          if (root.EconChessCockpit.resizeAllECharts) root.EconChessCockpit.resizeAllECharts();
        }, 60);
      }
    } else if (page === 'report' && root.EconChessReport) {
      if (!app.currentState) launchSimulation();
      root.EconChessReport.renderFinalReport(app);
    } else if (page === 'auth' && root.EconChessAuth) {
      root.EconChessAuth.renderAuthPage();
    }

    if (!(navOpts && navOpts.fromPopState) && page !== prevPage && window.history && typeof window.history.pushState === 'function') {
      try {
        var cleanBase = (typeof location !== 'undefined' && location.pathname && location.pathname !== '/index.html') ? location.pathname : '/';
        var nextUrl = cleanBase;
        window.history.pushState({ ecPage: page }, '', nextUrl);
      } catch (_) {}
    }
    try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) { window.scrollTo(0, 0); }
  }
  app.navigateTo = navigateTo;

  function findPresetById(id) {
    if (String(id || '').indexOf('g20_') === 0 && Array.isArray(M.G20_COUNTRIES)) {
      var code = String(id).slice(4);
      var g = M.G20_COUNTRIES.find(function (x) { return x.code === code; });
      if (g) return g;
    }
    var found = M.ARCHETYPES.find(function (x) { return x.id === id; });
    if (found) return found;
    if (Array.isArray(M.HISTORICAL_CASES)) {
      found = M.HISTORICAL_CASES.find(function (x) { return x.id === id; });
    }
    return found || null;
  }

  function selectArchetype(id) {
    var arch = findPresetById(id);
    if (!arch) return;
    app.setup.archetypeId = arch.code && String(id).indexOf('g20_') === 0 ? ('g20_' + arch.code) : (arch.id || id);
    app.setup.g20Code = arch.code && String(id).indexOf('g20_') === 0 ? arch.code : null;
    app.setup.presetName = app.lang === 'en' ? (arch.nameEn || arch.nameTr || arch.id) : (arch.nameTr || arch.nameEn || arch.id);
    app.setup.state = clone(arch.state);
    app.setup.policy = clone(arch.policy);
    if (typeof app.setup.policy.guidance === 'undefined') app.setup.policy.guidance = 'neutral';
    var prevPe = !!(app.setup.institutional && app.setup.institutional.politicalEconomyEnabled);
    app.setup.institutional = Object.assign({}, clone(arch.institutional), { politicalEconomyEnabled: prevPe });
    app.setup.provenance = {
      inflation: { type: 'baseline', sourceTr: 'Senaryo Başlangıç Bazı', sourceEn: 'Scenario Baseline', date: arch.yearTag || '2026' },
      policyRate: { type: 'baseline', sourceTr: 'Senaryo Başlangıç Bazı', sourceEn: 'Scenario Baseline', date: arch.yearTag || '2026' },
      gdpGrowth: { type: 'baseline', sourceTr: 'Senaryo Başlangıç Bazı', sourceEn: 'Scenario Baseline', date: arch.yearTag || '2026' },
      unemployment: { type: 'baseline', sourceTr: 'Senaryo Başlangıç Bazı', sourceEn: 'Scenario Baseline', date: arch.yearTag || '2026' },
      cds: { type: 'baseline', sourceTr: 'Senaryo Başlangıç Bazı', sourceEn: 'Scenario Baseline', date: arch.yearTag || '2026' },
      budgetBalance: { type: 'baseline', sourceTr: 'Senaryo Başlangıç Bazı', sourceEn: 'Scenario Baseline', date: arch.yearTag || '2026' }
    };
    updateAtmosphere();
    if (root.EconChessSetup) root.EconChessSetup.renderSetupPage(app);
  }
  app.selectArchetype = selectArchetype;

  function selectG20Country(countryCode, triggerLiveRefresh) {
    if (!Array.isArray(M.G20_COUNTRIES)) return;
    var entry = M.G20_COUNTRIES.find(function (c) { return c.code === countryCode; });
    if (!entry) return;
    selectArchetype('g20_' + entry.code);
    if (triggerLiveRefresh && root.EconChessAI && typeof root.EconChessAI.fetchG20MacroData === 'function') {
      root.EconChessAI.fetchG20MacroData(entry.code).then(function (res) {
        if (!res || !res.ok || !res.state) return;
        if (app.setup.g20Code !== entry.code) return;
        var hasUserEdit = app.setup.provenance && Object.keys(app.setup.provenance).some(function (pk) {
          return app.setup.provenance[pk] && app.setup.provenance[pk].type === 'user';
        });
        if (hasUserEdit) return;
        Object.keys(res.state).forEach(function (k) {
          if (res.state[k] !== undefined && res.state[k] !== null) {
            app.setup.state[k] = res.state[k];
            if (entry && entry.state) entry.state[k] = res.state[k];
          }
        });
        app.setup.policy.policyRate = Number(app.setup.state.policyRate);
        if (res.provenance) app.setup.provenance = res.provenance;
        if (root.EconChessSetup) root.EconChessSetup.renderSetupPage(app);
      }).catch(function () {});
    }
  }
  app.selectG20Country = selectG20Country;

  function initAgentHeatmap(state, policy, households) {
    if (!A || typeof A.getTenAgentReactions !== 'function') return [];
    var agents = A.getTenAgentReactions(households, state, state, policy, policy, app.lang, null);
    app.latestAgents = agents;
    return [{ q: 0, stresses: agents.map(function (ag) { return ag.stress; }) }];
  }

  function launchSimulation() {
    var initState = M.sanitizeState(clone(app.setup.state));
    initState.potentialGdp = initState.gdp / (1 + (initState.outputGap || 0) / 100);
    if (typeof initState.gdpGrowth !== 'number' || !isFinite(initState.gdpGrowth)) initState.gdpGrowth = 3.0;
    if (app.setup.archetypeId === 'custom_free') {
      // v1.8.0 (B14 fix): Derive initial CAR, NPL, credibility, trustIndex, depositRate & FX reserve months from custom sliders
      var cbInd = Number((app.setup.institutional && app.setup.institutional.cbIndependence) || 62);
      var rol = Number((app.setup.institutional && app.setup.institutional.ruleOfLaw) || cbInd);
      var cds0 = Number(initState.cds || 120);
      var inf0 = Number(initState.inflation || 3.0);
      var u0 = Number(initState.unemployment || 5.0);
      var calCred = M.clamp(Math.round(cbInd * 0.48 + rol * 0.32 + 16 - Math.max(0, cds0 - 150) * 0.035 - Math.max(0, inf0 - 6) * 0.65), 18, 95);
      initState.credibility = calCred;
      initState.trustIndex = calCred;
      initState.npl = M.roundTo(M.clamp(1.6 + Math.max(0, cds0 - 80) / 140.0 + Math.max(0, u0 - 5.5) * 0.35 + Math.max(0, inf0 - 12) * 0.08, 1.2, 20.0), 1);
      initState.car = M.roundTo(M.clamp(17.8 - Math.max(0, initState.npl - 2.5) * 0.42 - Math.max(0, cds0 - 250) / 260.0 + (rol - 60) * 0.03, 9.5, 20.5), 1);
      initState.depositRate = M.roundTo(M.clamp(Number(initState.policyRate || 3) * 0.92 + cds0 / 500.0, 0.2, 70.0), 2);
      if (typeof initState.fxReserves === 'number' && isFinite(initState.fxReserves)) {
        var gdpB = Math.max(50, Number(initState.gdp || 500));
        initState.fxReserveMonths = M.roundTo(M.clamp(initState.fxReserves / (gdpB * 0.025), 0.4, 24.0), 1);
      }
      initState = M.sanitizeState(initState);
    } else if (typeof initState.credibility !== 'number' || !isFinite(initState.credibility)) {
      initState.credibility = Math.round((app.setup.institutional.cbIndependence || 62) * 0.7 + 25);
    }

    var initPolicy = clone(app.setup.policy);
    initPolicy.policyRate = Number(initState.policyRate);
    if (!initPolicy.guidance) initPolicy.guidance = 'neutral';
    var initInst = clone(app.setup.institutional);

    var archMatch = (app.setup && app.setup.archetypeId) ? String(app.setup.archetypeId).match(/^g20_([A-Za-z]{2})$/) : null;
    var initG20 = (app.setup && app.setup.g20Code) ? String(app.setup.g20Code).toUpperCase() : (archMatch ? archMatch[1].toUpperCase() : (initState.countryCode ? String(initState.countryCode).toUpperCase() : null));
    var pop = A.createHouseholdPopulation(initState.gini || 0.34, initState, undefined, initG20);
    initState.gini = pop.gini;
    initState.socialTrust = pop.socialTrust;
    initState.marketTrust = pop.marketTrust;
    if (pop.populationM) initState.populationM = pop.populationM;

    app.initialState = clone(initState);
    app.currentState = clone(initState);
    app.policy = initPolicy;
    app.institutional = initInst;
    app.households = pop;
    app.quarter = 0;
    app.maxQuarters = MAX_QUARTERS;
    app.termNumber = 1;
    app.mandatePriority = null;
    app.inspectedQuarter = null;
    app.lastGuidanceResult = null;
    app.terminalCollapsed = null;
    app.undoStack = [];
    app.undoCount = 0;
    app.pendingShockId = null;
    app.shockHistory = [];
    app._lastAuditReport = null;
    app.aiBriefing = null;
    app.aiQuarterPulse = null;
    app.aiPulseLoading = false;
    app.preHistory = typeof M.generatePreHistory === 'function' ? M.generatePreHistory(initState) : [];
    app.history = [{
      quarter: 0,
      policy: clone(initPolicy),
      state: clone(initState),
      shockName: null
    }];
    app.baselinePolicy = clone(initPolicy);
    app.baselineHouseholds = clone(pop);
    app.baselineHistory = [{ quarter: 0, state: clone(initState) }];
    app.agentHeatmap = initAgentHeatmap(initState, initPolicy, pop);
    app.breakingHeadlines = (root.EconChessAI && root.EconChessAI.buildDeterministicHeadlines)
      ? root.EconChessAI.buildDeterministicHeadlines(0, initState, initPolicy, initState, app.lang === 'en')
      : [];

    var cCode = (app.classroom && (app.classroom.classCode || app.classroom.code)) || '';
    var classTag = cCode ? (' | ' + (app.lang === 'en' ? 'Class Code: ' : 'Sınıf Kodu: ') + cCode) : '';
    var initFragPct = Math.round(((pop.fragileCount || 0) / Math.max(1, pop.householdCount || 1000)) * 1000) / 10;
    app.logs = [
      {
        q: app.lang === 'en' ? 'Base' : 'Başlangıç', layer: 'SYS',
        text: app.lang === 'en'
          ? ('Simulation ready: 8-quarter policy horizon. Decisions take 2 quarters to reach full impact' + classTag + '.')
          : ('Simülasyon hazır: 8 çeyreklik politika dönemi başlıyor. Aldığın kararların tam etkisi 2 çeyrek gecikmeyle hissedilir' + classTag + '.')
      },
      {
        q: app.lang === 'en' ? 'Base' : 'Başlangıç', layer: 'MATH',
        text: app.lang === 'en'
          ? ('Starting Economy: Inflation ' + initState.inflation.toFixed(1) + '%, Unemployment ' + initState.unemployment.toFixed(1) + '%, Country Risk (CDS) ' + Math.round(initState.cds) + ' bp.')
          : ('Başlangıç Ekonomisi: Enflasyon %' + initState.inflation.toFixed(1) + ', İşsizlik %' + initState.unemployment.toFixed(1) + ', Ülke Risk Primi (CDS) ' + Math.round(initState.cds) + ' bp.')
      },
      {
        q: app.lang === 'en' ? 'Base' : 'Başlangıç', layer: 'MICRO',
        text: app.lang === 'en'
          ? ('Household Snapshot: ' + initFragPct + '% of households currently spend over half their income on debt repayments.')
          : ('Hanehalkı Görünümü: Hanehalklarının %' + initFragPct + '’i şu an gelirinin yarısından fazlasını borç ödemesine ayırıyor.')
      }
    ];

    var shockSel = document.getElementById('shock-type-select');
    if (shockSel) shockSel.value = '';
    if (root.EconChessTerminal && root.EconChessTerminal.syncShockSeverityVisibility) {
      root.EconChessTerminal.syncShockSeverityVisibility(app);
    }

    updateAtmosphere();
    if (root.EconChessProjects) root.EconChessProjects.saveCurrentProject(app);
    navigateTo('briefing');
    showToast(app.lang === 'en' ? 'Simulation engine initialized (Baseline / 8-quarter horizon).' : 'Simülasyon motoru başlatıldı (Başlangıç / 8 Çeyrek).');
  }
  app.launchSimulation = launchSimulation;

  var _thoughtTimerIds = [];
  function clearThoughtTimers() {
    while (_thoughtTimerIds.length) {
      clearTimeout(_thoughtTimerIds.pop());
    }
  }

  function buildThoughtSteps(isEn, nextQ, pol, st) {
    var rStr = pol ? Number(pol.policyRate || 0).toFixed(2) : '0.00';
    var piStr = st ? Number(st.inflation || 0).toFixed(1) : '0.0';
    if (isEn) {
      return [
        'Solving 18-equation macroeconomic equilibrium for Quarter ' + nextQ + '...',
        'Evaluating 2-quarter monetary transmission lag (Policy Rate ' + rStr + '% vs Inflation ' + piStr + '%)...',
        'Stress-testing 1,000 heterogeneous Monte Carlo households for debt service (DSTI) and living costs...',
        'Recalculating banking capital adequacy (CAR), NPL risk, and commercial loan rates...',
        'Simulating FX pass-through, sovereign CDS spread, and gross official reserves...',
        'Synthesizing live AI responses across 12 economic sectors and market groups...',
        'Drafting MPC Board pulse and Press Conference journalist question...',
        'Finalizing Quarter ' + nextQ + ' institutional charts and archive snapshot...'
      ];
    }
    return [
      nextQ + '. Çeyrek için 18 denklemli makroekonomik denge çözülüyor...',
      '2 çeyreklik aktarım gecikmesi ve reel faiz kanalı hesaplanıyor (Faiz %' + rStr + ' / Enflasyon %' + piStr + ')...',
      '1.000 heterojen Monte Carlo hanehalkının borç/gelir (DSTI) ve yaşam maliyeti sınanıyor...',
      'Bankacılık sermaye yeterliliği (CAR), NPL riski ve ticari kredi faizi güncelleniyor...',
      'Döviz kuru geçişkenliği, CDS risk primi ve brüt resmi rezerv dengesi ölçülüyor...',
      '12 ekonomik sektörün ve piyasa aktörlerinin canlı yapay zekâ tepkileri sentezleniyor...',
      'PPK kurul nabzı ve canlı basın toplantısı muhabir sorusu hazırlanıyor...',
      nextQ + '. Çeyrek verileri kurumsal grafiklere ve karar arşivine işleniyor...'
    ];
  }

  function setThinkingStreamUI(active, text, pct) {
    var box = document.getElementById('thinking-stream-box');
    var txtEl = document.getElementById('thinking-stream-text');
    var progEl = document.getElementById('thinking-stream-progress');
    var btn = document.getElementById('btn-execute-quarter');
    if (box) box.classList.toggle('hidden', !active);
    if (txtEl && active && typeof text === 'string') {
      txtEl.classList.add('ec-think-fade');
      setTimeout(function () {
        if (!txtEl) return;
        txtEl.textContent = text;
        txtEl.classList.remove('ec-think-fade');
      }, 220);
    }
    if (progEl && typeof pct === 'number') {
      progEl.style.width = Math.max(4, Math.min(100, pct)) + '%';
    }
    if (btn) {
      btn.disabled = !!active;
      btn.style.opacity = active ? '0.68' : '1';
    }
    var undoBtn = document.getElementById('btn-undo-quarter');
    var finBtn = document.getElementById('btn-finish-simulation');
    if (undoBtn) {
      undoBtn.disabled = !!active || !(app.undoStack && app.undoStack.length > 0);
    }
    if (finBtn) {
      finBtn.disabled = !!active;
    }
  }

  function commitQuarterStep() {
    app.inspectedQuarter = null;
    app.undoStack.push({
      quarter: app.quarter,
      currentState: clone(app.currentState),
      policy: clone(app.policy),
      households: clone(app.households),
      historyLen: app.history.length,
      logsLen: app.logs.length,
      shockHistoryLen: app.shockHistory.length,
      heatmapLen: app.agentHeatmap.length,
      baselineHistoryLen: (app.baselineHistory || []).length,
      baselineHouseholds: app.baselineHouseholds ? clone(app.baselineHouseholds) : null,
      lastGuidanceResult: app.lastGuidanceResult ? clone(app.lastGuidanceResult) : null
    });

    var prevState = clone(app.currentState);
    var prevPolicy = app.history.length ? app.history[app.history.length - 1].policy : app.policy;
    var shock = null;
    if (root.EconChessTerminal) {
      if (app.pendingShockId) {
        shock = root.EconChessTerminal.buildShockPayload(app.pendingShockId, app.pendingShockSeverity);
      } else if (app.autoShockEnabled === true) {
        var cCode = app.classroom ? (app.classroom.classCode || app.classroom.code || '') : '';
        var priorAutoCount = (app.shockHistory || []).filter(function (s) { return s && s.isAutonomous; }).length;
        shock = root.EconChessTerminal.evaluateAutonomousShock(app.quarter + 1, prevState, cCode, true, priorAutoCount);
      }
    }

    var activeG20 = (app.setup && app.setup.g20Code) ? String(app.setup.g20Code).toUpperCase() : null;
    var activeArchId = (app.setup && app.setup.archetypeId) ? String(app.setup.archetypeId) : '';
    var isReserveCcy = !!((activeG20 && { US: 1, DE: 1, FR: 1, IT: 1, GB: 1, JP: 1 }[activeG20]) ||
      { hist_2008: 1, hist_1970s: 1, hist_2022: 1, tip6: 1 }[activeArchId]);
    var stepInst = Object.assign({}, app.institutional || {}, {
      currentQuarter: app.quarter + 1,
      mandatePriority: app.mandatePriority || null,
      initialState: app.initialState || null,
      countryCode: activeG20,
      isReserveCurrency: isReserveCcy,
      initialPolicy: app.baselinePolicy || null,
      initialGovSpending: (app.baselinePolicy && isFinite(Number(app.baselinePolicy.govSpending)))
        ? Number(app.baselinePolicy.govSpending)
        : ((app.setup && app.setup.policy && isFinite(Number(app.setup.policy.govSpending))) ? Number(app.setup.policy.govSpending) : 27.0),
      initialTaxWedge: (app.baselinePolicy && isFinite(Number(app.baselinePolicy.taxWedge)))
        ? Number(app.baselinePolicy.taxWedge)
        : ((app.setup && app.setup.policy && isFinite(Number(app.setup.policy.taxWedge))) ? Number(app.setup.policy.taxWedge) : 30.0),
      initialCorpTaxRate: (app.baselinePolicy && isFinite(Number(app.baselinePolicy.corpTaxRate)))
        ? Number(app.baselinePolicy.corpTaxRate)
        : ((app.setup && app.setup.policy && isFinite(Number(app.setup.policy.corpTaxRate))) ? Number(app.setup.policy.corpTaxRate) : 22.0),
      initialExciseTaxRate: (app.baselinePolicy && isFinite(Number(app.baselinePolicy.exciseTaxRate)))
        ? Number(app.baselinePolicy.exciseTaxRate)
        : ((app.setup && app.setup.policy && isFinite(Number(app.setup.policy.exciseTaxRate))) ? Number(app.setup.policy.exciseTaxRate) : 18.0),
      initialWealthTaxRate: (app.baselinePolicy && isFinite(Number(app.baselinePolicy.wealthTaxRate)))
        ? Number(app.baselinePolicy.wealthTaxRate)
        : ((app.setup && app.setup.policy && isFinite(Number(app.setup.policy.wealthTaxRate))) ? Number(app.setup.policy.wealthTaxRate) : 15.0),
      initialFxDepositTaxRate: (app.baselinePolicy && isFinite(Number(app.baselinePolicy.fxDepositTaxRate)))
        ? Number(app.baselinePolicy.fxDepositTaxRate)
        : ((app.setup && app.setup.policy && isFinite(Number(app.setup.policy.fxDepositTaxRate))) ? Number(app.setup.policy.fxDepositTaxRate) : 5.0)
    });
    var res = M.stepMacro(prevState, app.policy, stepInst, shock, app.households, prevPolicy.guidance || 'neutral');
    var guidanceEval = (res && res.guidanceResult) ? res.guidanceResult : null;
    app.lastGuidanceResult = guidanceEval;
    var nextPop = A.stepHouseholds(app.households, prevState, res.nextState, app.policy, app.quarter + 1, guidanceEval);
    app.households = nextPop;
    res.nextState.gini = nextPop.gini;
    res.nextState.socialTrust = nextPop.socialTrust;
    res.nextState.marketTrust = nextPop.marketTrust;
    if (nextPop.populationM) res.nextState.populationM = nextPop.populationM;

    app.quarter += 1;
    app.currentState = res.nextState;
    app._lastAuditReport = null;
    app.aiBriefing = null;
    app.aiQuarterPulse = null;
    app.aiPulseLoading = false;
    var hadMandateBreach = !!(res.equations && res.equations.mandateBreach);
    app.history.push({
      quarter: app.quarter,
      policy: clone(app.policy),
      state: clone(res.nextState),
      equations: res.equations || null,
      shockName: shock ? (app.lang === 'en' ? (shock.nameEn || shock.name || 'Shock') : (shock.name || shock.labelTr || 'Şok')) : null,
      guidanceDelta: guidanceEval ? (guidanceEval.credDelta || 0) : 0,
      guidanceBreach: !!(guidanceEval && guidanceEval.breach),
      mandateBreach: hadMandateBreach
    });
    app.shockHistory.push(shock ? shock : null);
    if (app.baselineHistory && app.baselineHistory.length && app.baselinePolicy) {
      var basePrev = clone(app.baselineHistory[app.baselineHistory.length - 1].state);
      var baseRes = M.stepMacro(basePrev, app.baselinePolicy, stepInst, shock, app.baselineHouseholds || nextPop, 'neutral');
      if (app.baselineHouseholds && A && typeof A.stepHouseholds === 'function') {
        app.baselineHouseholds = A.stepHouseholds(app.baselineHouseholds, basePrev, baseRes.nextState, app.baselinePolicy, app.quarter);
        baseRes.nextState.gini = app.baselineHouseholds.gini;
      }
      app.baselineHistory.push({ quarter: app.quarter, state: clone(baseRes.nextState) });
    }

    app.breakingHeadlines = (root.EconChessAI && root.EconChessAI.buildDeterministicHeadlines)
      ? root.EconChessAI.buildDeterministicHeadlines(app.quarter, res.nextState, app.policy, prevState, app.lang === 'en')
      : [];

    if (A && typeof A.getTenAgentReactions === 'function') {
      var agents = A.getTenAgentReactions(nextPop, res.nextState, prevState, app.policy, prevPolicy, app.lang, guidanceEval);
      app.latestAgents = agents;
      app.agentHeatmap.push({
        q: app.quarter,
        stresses: agents.map(function (ag) { return ag.stress; })
      });
    }

    if (root.EconChessTerminal) {
      root.EconChessTerminal.pushQuarterLogs(app, app.quarter, prevState, res.nextState, res.equations, shock, nextPop, res.guards);
      if (res && res.politicalFrictionEvent) {
        var pfe = res.politicalFrictionEvent;
        app.logs.push({
          q: app.lang === 'en' ? ('Quarter ' + app.quarter) : (app.quarter + '. Çeyrek'),
          layer: 'CRISIS',
          text: app.lang === 'en'
            ? ('Political Economy Friction (' + Math.round(pfe.index) + '/100): Public pressure induced +' + pfe.fiscalDrift + '% GDP fiscal drift, -' + pfe.credDrag + ' credibility, and +' + pfe.cdsDrag + ' bp CDS.')
            : ('Siyasi Ekonomi Sürtünmesi (' + Math.round(pfe.index) + '/100): Kamuoyu baskısı bütçede -' + pfe.fiscalDrift + ' puan sapma, kredibilitede -' + pfe.credDrag + ' puan ve CDS priminde +' + pfe.cdsDrag + ' baz puan etki yarattı.')
        });
      }
      if (hadMandateBreach && res.equations) {
        app.logs.push({
          q: app.lang === 'en' ? ('Quarter ' + app.quarter) : (app.quarter + '. Çeyrek'),
          layer: 'CRISIS',
          text: (app.lang === 'en' ? res.equations.mandateNoteEn : res.equations.mandateNoteTr) +
            ' (' + (app.lang === 'en' ? 'Trust Index: ' : 'Güven Endeksi: ') + Math.round(res.nextState.trustIndex || 50) + '/100).'
        });
      }
      if (guidanceEval && (guidanceEval.credDelta || 0) !== 0) {
        app.logs.push({
          q: app.lang === 'en' ? ('Quarter ' + app.quarter) : (app.quarter + '. Çeyrek'),
          layer: (guidanceEval.credDelta || 0) < 0 ? 'CRISIS' : 'POLICY',
          text: (app.lang === 'en' ? 'Forward Guidance: ' + guidanceEval.noteEn : 'Sözlü Yönlendirme Testi: ' + guidanceEval.noteTr) +
            ' (' + (app.lang === 'en' ? 'Credibility: ' : 'Kredibilite: ') + Math.round(res.nextState.credibility) + '/100).'
        });
      }
    }

    if (app.pendingShockId) {
      app.pendingShockId = null;
      var shockSel = document.getElementById('shock-type-select');
      if (shockSel) shockSel.value = '';
      if (root.EconChessTerminal && root.EconChessTerminal.syncShockSeverityVisibility) {
        root.EconChessTerminal.syncShockSeverityVisibility(app);
      }
    }

    updateAtmosphere();
    if (root.EconChessCockpit) root.EconChessCockpit.renderCockpit(app);
    if (root.EconChessTerminal) root.EconChessTerminal.renderTerminalAndSynthesis(app);
    if (shock && shock.isAutonomous && root.EconChessTerminal && root.EconChessTerminal.showEmergencyBulletin) {
      root.EconChessTerminal.showEmergencyBulletin(shock, app.quarter, app.lang === 'en');
    }

    // v1.8.2 (AI Part 1+2): Single Unified Structured JSON Briefing (eliminates 3-way 429 collision!)
    var prevSt = app.history.length >= 2 ? app.history[app.history.length - 2].state : prevState;
    var targetQ = app.quarter;
    var activeAiMode = app.aiMode || 'smart';

    if (root.EconChessAI && typeof root.EconChessAI.generateUnifiedQuarterBriefing === 'function') {
      if (activeAiMode === 'fast') {
        app.aiPulseLoading = false;
        var fastBrief = root.EconChessAI.buildDeterministicQuarterBriefing(targetQ, prevSt, res.nextState, app.policy, res.equations, shock, guidanceEval, app.lang, 'fast', prevPolicy);
        app.aiBriefing = fastBrief;
        app.aiQuarterPulse = fastBrief;
        if (root.EconChessCockpit && root.EconChessCockpit.renderAiPulseBanner) root.EconChessCockpit.renderAiPulseBanner(app);
      } else {
        app.aiPulseLoading = true;
        if (root.EconChessCockpit && root.EconChessCockpit.renderAiPulseBanner) root.EconChessCockpit.renderAiPulseBanner(app);
        var pulseSafetyTimer = setTimeout(function () {
          if (app.quarter === targetQ && app.aiPulseLoading) {
            app.aiPulseLoading = false;
            app.aiBriefing = root.EconChessAI.buildDeterministicQuarterBriefing(targetQ, prevSt, res.nextState, app.policy, res.equations, shock, guidanceEval, app.lang, activeAiMode, prevPolicy);
            app.aiQuarterPulse = app.aiBriefing;
            if (root.EconChessCockpit && root.EconChessCockpit.renderAiPulseBanner) root.EconChessCockpit.renderAiPulseBanner(app);
          }
        }, 16000);
        var targetLang = app.lang;
        root.EconChessAI.generateUnifiedQuarterBriefing(targetQ, prevSt, res.nextState, app.policy, res.equations, shock, guidanceEval, prevPolicy, targetLang, activeAiMode, app.households, app.latestAgents, app.activeProjectId).then(function (briefRes) {
          clearTimeout(pulseSafetyTimer);
          if (app.quarter !== targetQ || app.lang !== targetLang) return;
          app.aiPulseLoading = false;
          app.aiBriefing = briefRes;
          app.aiQuarterPulse = briefRes;
          if (briefRes && briefRes.agentReactions && Array.isArray(app.latestAgents)) {
            var rxMap = briefRes.agentReactions;
            var updatedAny = false;
            for (var ri = 0; ri < app.latestAgents.length; ri++) {
              var agItem = app.latestAgents[ri];
              if (agItem && agItem.code && rxMap[agItem.code]) {
                agItem.quote = rxMap[agItem.code];
                agItem.aiVoiced = true;
                updatedAny = true;
              }
            }
            if (updatedAny && root.EconChessCockpit) {
              if (typeof root.EconChessCockpit.renderPersonas === 'function') {
                root.EconChessCockpit.renderPersonas(app, app.latestAgents);
              }
              if (typeof root.EconChessCockpit.syncOpenAgentXrayModal === 'function') {
                root.EconChessCockpit.syncOpenAgentXrayModal(app);
              }
            }
          }
          if (root.EconChessCockpit && root.EconChessCockpit.renderAiPulseBanner) root.EconChessCockpit.renderAiPulseBanner(app);
        }).catch(function () {
          if (app.quarter === targetQ) {
            app.aiPulseLoading = false;
            if (root.EconChessCockpit && root.EconChessCockpit.renderAiPulseBanner) root.EconChessCockpit.renderAiPulseBanner(app);
          }
        });
      }
    }

    // Deterministic Press Conference Prompt & Proactive Nudge (0 extra API calls)
    if (root.EconChessChatWidget && typeof root.EconChessChatWidget.pushPressConferenceQuestion === 'function') {
      root.EconChessChatWidget.pushPressConferenceQuestion(app, app.quarter, res.nextState, prevState, app.policy);
      if (typeof root.EconChessChatWidget.evaluateProactiveNudge === 'function') {
        root.EconChessChatWidget.evaluateProactiveNudge(app, { trigger: 'quarter', prevState: prevState });
      }
    }

    if (root.EconChessProjects && typeof root.EconChessProjects.saveCurrentProject === 'function') {
      root.EconChessProjects.saveCurrentProject(app);
    }

    if (res && res.terminalCollapse) {
      app.terminalCollapsed = res.terminalCollapse;
      app.logs.push({
        q: app.lang === 'en' ? ('Quarter ' + app.quarter) : (app.quarter + '. Çeyrek'),
        layer: 'CRISIS',
        text: (app.lang === 'en' ? ('TERMINAL COLLAPSE: ' + res.terminalCollapse.titleEn + ' — ' + res.terminalCollapse.reasonEn) : ('TERMİNAL ÇÖKÜŞ: ' + res.terminalCollapse.titleTr + ' — ' + res.terminalCollapse.reasonTr))
      });
      showToast(app.lang === 'en'
        ? ('Terminal Crisis (' + res.terminalCollapse.titleEn + '): Simulation halted. Open Final Policy Report.')
        : ('Terminal Kriz (' + res.terminalCollapse.titleTr + '): Ödeme gücü eşiği aşıldı. Final Raporunu inceleyin.'));
    }

    var activeMaxQ = app.maxQuarters || MAX_QUARTERS;
    if (app.quarter >= activeMaxQ) {
      showToast(app.lang === 'en'
        ? ('Quarter ' + activeMaxQ + ' complete! Open the Final Policy Report to review results' + (activeMaxQ === 8 ? ' or unlock Term 2.' : '.'))
        : (activeMaxQ + '. Çeyrek tamamlandı! Final Politika Raporunu açıp sonuçları inceleyebilir' + (activeMaxQ === 8 ? ' veya 2. Dönem yetkisini başlatabilirsiniz.' : 'siniz.')));
    }
  }

  function startSecondMandate(priorityKey) {
    var allowed = ['price_stability', 'growth_jobs', 'balanced_welfare'];
    var prio = allowed.indexOf(priorityKey) !== -1 ? priorityKey : 'price_stability';
    var scG20 = (app.setup && app.setup.g20Code) ? String(app.setup.g20Code).toUpperCase() : null;
    var scArchId = (app.setup && app.setup.archetypeId) ? String(app.setup.archetypeId) : '';
    var scIsRes = !!((scG20 && { US: 1, DE: 1, FR: 1, IT: 1, GB: 1, JP: 1 }[scG20]) ||
      { hist_2008: 1, hist_1970s: 1, hist_2022: 1, tip6: 1 }[scArchId]);
    var sc = M.computeScorecard(app.history.slice(1), app.initialState, app.currentState, { isReserveCurrency: scIsRes, piTarget: app.institutional && app.institutional.piTarget });
    var trust = Number(app.currentState && app.currentState.trustIndex != null ? app.currentState.trustIndex : (app.currentState && app.currentState.credibility || 0));
    if (app.terminalCollapsed || app.quarter < 8 || sc.totalScore < 60 || trust < 45) {
      showToast(app.lang === 'en'
        ? 'Term 2 mandate requires Score >= 60 and Agent Trust >= 45 at Quarter 8.'
        : '2. Politika Dönemi için 8. Çeyrekte en az 60 puan ve 45 Güven Endeksi gerekir.');
      return false;
    }
    app.maxQuarters = 16;
    app.termNumber = 2;
    app.mandatePriority = prio;
    var prioLabels = {
      price_stability: { tr: 'Fiyat İstikrarı', en: 'Price Stability' },
      growth_jobs: { tr: 'İstihdam ve Büyüme', en: 'Employment & Growth' },
      balanced_welfare: { tr: 'Dengeli Sosyal Refah', en: 'Balanced Social Welfare' }
    };
    var lbl = app.lang === 'en' ? prioLabels[prio].en : prioLabels[prio].tr;
    app.logs.push({
      q: app.lang === 'en' ? 'Term 2' : '2. Dönem',
      layer: 'POLICY',
      text: app.lang === 'en'
        ? ('2nd Policy Mandate (Quarters 9-16) unlocked. Declared Strategic Priority: ' + lbl + '. Deviations will penalize Agent Trust.')
        : ('2. Politika Dönemi (9-16. Çeyrek) başlatıldı. İlan Edilen Stratejik Hedef: ' + lbl + '. Bu hedeften sapma Güven Endeksini düşürür.')
    });
    navigateTo('cockpit');
    if (root.EconChessBriefing && typeof root.EconChessBriefing.showTerm2TransitionSufle === 'function') {
      root.EconChessBriefing.showTerm2TransitionSufle(app, prio);
    }
    showToast(app.lang === 'en'
      ? ('2nd Mandate Active (Q9-Q16) | Priority: ' + lbl)
      : ('2. Dönem Başladı (9-16. Çeyrek) | Hedef: ' + lbl));
    return true;
  }
  app.startSecondMandate = startSecondMandate;

  function executeQuarter() {
    if (!app.currentState || app.isThinking) return;
    var activeMaxQ = app.maxQuarters || MAX_QUARTERS;
    if (app.quarter >= activeMaxQ) {
      showToast(app.lang === 'en' ? (activeMaxQ + '-quarter horizon completed. Opening Policy Report.') : (activeMaxQ + ' çeyreklik dönem tamamlandı. Politika Raporu açılıyor.'));
      openFinalReport();
      return;
    }

    // v1.8.2 (AI Part 1): Zero fake 22.4s setTimeout! Deterministic math commits immediately;
    // live AI progress (in smart/deep mode) is bound strictly to the real LLM Promise inside commitQuarterStep().
    clearThoughtTimers();
    app.isThinking = false;
    setThinkingStreamUI(false, '', 100);
    commitQuarterStep();
  }

  function setAiMode(mode) {
    if (['fast', 'smart', 'deep'].indexOf(mode) === -1) return;
    app.aiMode = mode;
    app.instantMode = (mode === 'fast');
    try { if (typeof sessionStorage !== 'undefined') sessionStorage.setItem('ec_ai_mode', mode); } catch (_) {}
    document.querySelectorAll('[data-ai-mode]').forEach(function (btn) {
      var on = btn.getAttribute('data-ai-mode') === mode;
      btn.classList.toggle('ec-mode-btn-active', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }
  app.setAiMode = setAiMode;

  function consultPreCommitAdvisor() {
    if (!app.currentState || app.isThinking) return;
    var activeG20 = (app.setup && app.setup.g20Code) ? String(app.setup.g20Code).toUpperCase() : null;
    var activeArchId = (app.setup && app.setup.archetypeId) ? String(app.setup.archetypeId) : '';
    var isRes = !!((activeG20 && { US: 1, DE: 1, FR: 1, IT: 1, GB: 1, JP: 1 }[activeG20]) ||
      { hist_2008: 1, hist_1970s: 1, hist_2022: 1, tip6: 1 }[activeArchId]);
    var ghostInst = Object.assign({}, app.institutional || {}, {
      currentQuarter: app.quarter + 1,
      initialState: app.initialState || null,
      countryCode: activeG20,
      isReserveCurrency: isRes,
      initialPolicy: app.baselinePolicy || null,
      initialGovSpending: (app.baselinePolicy && isFinite(Number(app.baselinePolicy.govSpending))) ? Number(app.baselinePolicy.govSpending) : 27.0,
      initialTaxWedge: (app.baselinePolicy && isFinite(Number(app.baselinePolicy.taxWedge))) ? Number(app.baselinePolicy.taxWedge) : 30.0,
      initialCorpTaxRate: (app.baselinePolicy && isFinite(Number(app.baselinePolicy.corpTaxRate))) ? Number(app.baselinePolicy.corpTaxRate) : 22.0,
      initialExciseTaxRate: (app.baselinePolicy && isFinite(Number(app.baselinePolicy.exciseTaxRate))) ? Number(app.baselinePolicy.exciseTaxRate) : 18.0,
      initialWealthTaxRate: (app.baselinePolicy && isFinite(Number(app.baselinePolicy.wealthTaxRate))) ? Number(app.baselinePolicy.wealthTaxRate) : 15.0,
      initialFxDepositTaxRate: (app.baselinePolicy && isFinite(Number(app.baselinePolicy.fxDepositTaxRate))) ? Number(app.baselinePolicy.fxDepositTaxRate) : 5.0
    });
    var ghost = (M && typeof M.predictGhostStep === 'function')
      ? M.predictGhostStep(app.currentState, app.policy, ghostInst)
      : null;
    if (root.EconChessChatWidget && typeof root.EconChessChatWidget.consultPreCommit === 'function') {
      root.EconChessChatWidget.consultPreCommit(app, ghost);
    }
  }
  app.consultPreCommitAdvisor = consultPreCommitAdvisor;
  app.executeQuarter = executeQuarter;
  app.executeQuarterStep = executeQuarter;

  function undoQuarter() {
    if (app.isThinking) return;
    if (!app.undoStack.length) {
      showToast(app.lang === 'en' ? 'No previous quarter to undo.' : 'Geri alınacak önceki çeyrek bulunmuyor.');
      return;
    }
    var snap = app.undoStack.pop();
    app.quarter = snap.quarter;
    app.inspectedQuarter = null;
    app.currentState = snap.currentState;
    app.policy = snap.policy;
    app.households = snap.households;
    app.history = app.history.slice(0, snap.historyLen);
    app.logs = app.logs.slice(0, snap.logsLen);
    app.shockHistory = app.shockHistory.slice(0, snap.shockHistoryLen);
    app.agentHeatmap = app.agentHeatmap.slice(0, snap.heatmapLen || 1);
    if (app.baselineHistory && snap.baselineHistoryLen) {
      app.baselineHistory = app.baselineHistory.slice(0, snap.baselineHistoryLen);
    }
    if (snap.baselineHouseholds) {
      app.baselineHouseholds = snap.baselineHouseholds;
    }
    app.lastGuidanceResult = snap.lastGuidanceResult;
    app._lastAuditReport = null;
    app.aiBriefing = null;
    app.aiQuarterPulse = null;
    app.aiPulseLoading = false;
    app.undoCount += 1;

    updateAtmosphere();
    if (root.EconChessCockpit) root.EconChessCockpit.renderCockpit(app);
    if (root.EconChessTerminal) root.EconChessTerminal.renderTerminalAndSynthesis(app);
    showToast(app.lang === 'en' ? 'Reverted to Quarter ' + app.quarter + '.' : (app.quarter === 0 ? 'Başlangıç durumuna geri dönüldü.' : (app.quarter + '. Çeyrek durumuna geri dönüldü.')));
  }
  app.undoQuarter = undoQuarter;
  app.undoLastQuarter = undoQuarter;

  function downloadSessionJson() {
    var payload = {
      schema: 'econchess_session_v9',
      econchessSessionVersion: '9.0',
      savedAt: new Date().toISOString(),
      setup: app.setup,
      classroom: app.classroom,
      quarter: app.quarter,
      maxQuarters: app.maxQuarters || 8,
      termNumber: app.termNumber || 1,
      mandatePriority: app.mandatePriority || null,
      initialState: app.initialState,
      currentState: app.currentState,
      policy: app.policy,
      institutional: app.institutional,
      households: app.households,
      preHistory: app.preHistory,
      history: app.history,
      shockHistory: app.shockHistory,
      agentHeatmap: app.agentHeatmap,
      logs: app.logs
    };
    var blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
    var nowS = new Date();
    var p2 = function (n) { return n < 10 ? ('0' + n) : String(n); };
    var tsS = '' + nowS.getFullYear() + p2(nowS.getMonth() + 1) + p2(nowS.getDate()) + '_' + p2(nowS.getHours()) + p2(nowS.getMinutes()) + p2(nowS.getSeconds());
    var sName = 'EconChess_Oturum_C' + app.quarter + '_' + tsS + '.json';
    if (root.EconChessExport && typeof root.EconChessExport.triggerBlobDownload === 'function') {
      root.EconChessExport.triggerBlobDownload(blob, sName);
    } else {
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = sName;
      document.body.appendChild(a);
      a.click();
      setTimeout(function () {
        try { document.body.removeChild(a); } catch (_) {}
        try { URL.revokeObjectURL(url); } catch (_) {}
      }, 60000);
    }
    showToast(app.lang === 'en'
      ? 'Simulation session saved to your device.'
      : 'Simülasyon oturumu cihazınıza kaydedildi.');
  }
  app.downloadSessionJson = downloadSessionJson;

  function loadSessionObject(obj) {
    if (!obj || (!obj.schema && !obj.econchessSessionVersion) || !obj.currentState || !Array.isArray(obj.history)) {
      return false;
    }
    app.setup = obj.setup || app.setup;
    app.classroom = obj.classroom || { code: '', classCode: '', student: '', studentName: '' };
    app.quarter = obj.quarter || 0;
    app.maxQuarters = obj.maxQuarters || (app.quarter > 8 ? 16 : 8);
    app.termNumber = obj.termNumber || (app.maxQuarters > 8 ? 2 : 1);
    app.mandatePriority = obj.mandatePriority || null;
    app.inspectedQuarter = null;
    app.initialState = M.sanitizeState(obj.initialState);
    app.currentState = M.sanitizeState(obj.currentState);
    app.policy = obj.policy;
    app.institutional = obj.institutional;
    app.households = obj.households || A.createHouseholdPopulation(obj.currentState.gini || 0.34, obj.currentState);
    app.preHistory = obj.preHistory || [];
    app.history = obj.history;
    app.shockHistory = obj.shockHistory || [];
    app.agentHeatmap = obj.agentHeatmap || initAgentHeatmap(app.currentState, app.policy, app.households);
    app.logs = obj.logs || [];
    app.undoStack = [];
    app._lastAuditReport = null;
    app.aiBriefing = null;
    app.aiQuarterPulse = null;
    app.aiPulseLoading = false;
    updateAtmosphere();
    navigateTo('cockpit');
    showToast(app.lang === 'en' ? 'Saved session restored (Q' + app.quarter + ').' : 'Kayıtlı oturum geri yüklendi (Q' + app.quarter + ').');
    return true;
  }
  app.loadSessionObject = loadSessionObject;

  function openFinalReport() {
    navigateTo('report');
  }
  app.openFinalReport = openFinalReport;
  app.finishSimulation = openFinalReport;

  function injectBrandLogos() {
    var logos = root.EconChessLogos || root.EC_ASSETS;
    if (!logos) return;
    var emb = logos.emblem;
    var wm = logos.wordmark;
    ['splash-emblem', 'header-emblem', 'drawer-emblem'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.src = emb;
    });
    ['splash-wordmark', 'header-wordmark', 'landing-wordmark', 'report-wordmark', 'drawer-wordmark'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.src = wm;
    });
  }

  function initSplash() {
    var splash = document.getElementById('ec-splash-overlay');
    if (!splash) return;
    // FAZ 1 (v1.3.1): Skip splash immediately when returning from Google OAuth redirect
    try {
      var _spQ = new URLSearchParams(window.location.search);
      if (_spQ.get('ec_auth') || _spQ.get('ec_auth_err')) {
        splash.classList.add('ec-splash-hide');
        splash.style.display = 'none';
        return;
      }
    } catch (_) {}

    document.documentElement.classList.add('ec-splash-active');
    // FAZ 2 (v1.3.1): Never animate placeholder; reveal emblem only after HD image decodes
    var _spEmb = document.getElementById('splash-emblem');
    if (_spEmb && root.EconChessLogos) {
      var _markReady = function () { _spEmb.classList.add('ec-splash-ready'); };
      _spEmb.onload = _markReady;
      _spEmb.src = root.EconChessLogos.splashEmblemHd || root.EconChessLogos.emblem;
      if (_spEmb.complete && _spEmb.naturalWidth > 4) {
        if (typeof _spEmb.decode === 'function') _spEmb.decode().then(_markReady).catch(_markReady);
        else _markReady();
      }
    }

    // Mount real 10-layer 3D bronze EconChess letters + concave arc
    var stage = document.getElementById('ec-splash-wordmark-stage');
    var sl = root.EconChessLogos && root.EconChessLogos.splashLayers;
    if (stage && sl && Array.isArray(sl.items) && !stage._ecMounted) {
      stage._ecMounted = true;
      var W = sl.width || 733;
      var H = sl.height || 194;
      var traj = {
        E:  { fx: '-48vw', fy: '0vh',   fr: '-10deg', d: '0.62s' },
        c:  { fx: '-24vw', fy: '-38vh', fr: '-8deg',  d: '0.75s' },
        o:  { fx: '0vw',   fy: '-42vh', fr: '6deg',   d: '0.88s' },
        n:  { fx: '24vw',  fy: '-38vh', fr: '8deg',   d: '1.01s' },
        C:  { fx: '48vw',  fy: '0vh',   fr: '10deg',  d: '1.14s' },
        h:  { fx: '-22vw', fy: '-36vh', fr: '-7deg',  d: '1.27s' },
        e:  { fx: '-44vw', fy: '6vh',   fr: '-8deg',  d: '1.40s' },
        s1: { fx: '24vw',  fy: '-36vh', fr: '7deg',   d: '1.53s' },
        s2: { fx: '48vw',  fy: '6vh',   fr: '9deg',   d: '1.66s' }
      };
      var frag = document.createDocumentFragment();
      sl.items.forEach(function (it) {
        var img = document.createElement('img');
        img.src = it.src;
        img.alt = '';
        img.setAttribute('aria-hidden', 'true');
        img.style.left = ((it.x / W) * 100).toFixed(4) + '%';
        img.style.top = ((it.y / H) * 100).toFixed(4) + '%';
        img.style.width = ((it.w / W) * 100).toFixed(4) + '%';
        img.style.height = ((it.h / H) * 100).toFixed(4) + '%';
        if (it.id === 'arc') {
          // v1.7.0: User's exact 3D bronze-gold arc (Nano Banana repaired crest, zero top clipping)
          // Drawn slowly LEFT-TO-RIGHT using GPU-composited mask (no heavy clip-path repaint lag!)
          var arcWrap = document.createElement('div');
          arcWrap.className = 'ec-wm-arc-mask';
          arcWrap.style.left = '1.5%';
          arcWrap.style.top = '66.0%';
          arcWrap.style.width = '96.0%';
          arcWrap.style.height = '36.0%';
          arcWrap.style.left = '2.0%';
          img.className = 'ec-wm-arc-img';
          img.src = 'data:image/webp;base64,UklGRl5SAABXRUJQVlA4WAoAAAAQAAAA5wMAcgAAQUxQSP8XAAABAbaNJCk6vqfOP+DV230PRkT/JyD/UF7i3qGIux3iPv7kMaxFAGtLcAxv+gFtCxC8xS7OfgulKtvDV57BuG0jRyP13/WEu9tw74iYgPjXQDjk4bHAOaiYQRXT9BiOCRYMkH4j29hWqdezjiOytiXxteIQ+TxiBUvelPfTuoXLYrd2wGsq+SuGqoPY8IXMwyJq2jjsA3VgG9SxKlsO1AqVYay/Vl1ZIcRdG4d3GcIqkmQn598d2MDDvXh/pJ0jREwAGwFKw8CYpLPl8AOetm1T2+rWtkuSc09m5hbP2eM5W9xi6DLjL2CerdlkZmYazBzOSOzYTswMkmwxVl3bNlVVdlh2JkQEJEiSpDaSbxu0i5mhp6f34uln2zZFkmzb+j4zZ8ZgpmTmYq5mZkZ5SOMaGv+HobE65KHyGH9gSMyMJXaPURHu11VuZh4ZGREJUkTIom2lbq1y7qu9SWmruGFvjf21Js39+6/ff33qCCd/w1NND4LME3Bn4kNEmj1BOvGAIfHVmKISgGwR8NQMDmCOHykkE3T9kQESJCkg7ygoAEVApPvrgPhjMI2/wVMabCDxfqAo0mO5KOmqokiKZpia8ug4mUiUSlSSqEl0SZIJTYkiE0BJQoKZR0lKE3xAQcIYISZICSGYbEd94jwAJCImJUhIHEdxRKIo9gPf9z0nCAx/H3wYSGIMczqBFEQ+BSlOUSxZVhRJUmVTV+2wZQeubmmqQpNfU0XKIoqsqDKVpAcpIhBASPCrta/RIdvTUxD9vxQhZSuKnBvjaitJ8KTwqZVAkjI/fyhKTCmRUkJJFEdRFAYkeuqjH0FIGPqB53q+adoVw/HCII7DmEQxiXHywZKZiIMLNQrqJwUxThjDLWrplmPapq4ZUtGxbTuIvBRkDtdbP5f5K/aDz0GOPenw8QN82cexTo/jA3xciN7V/OCnWxKV7Dw488gIIqGjz6ffVUfM+0ST7eg7DuNwEoa+ZRqmYZi253uuG3iW67g2nQZncNXGOTfK4Lsr5KfiSGXJtCuFoBB5jqOpDxRDNy3d/CSRQfnKX2CUJPj/Nx9PONsc/UFCzjpJJKwVIKTPwZTbL78nPboJqoMv++mYRIKqO65iP/KhbmCP7VFPVXstPwin4ikAGZQxV6bhx+hGjus4hmEathOUYj+wVOUHf4ksQumD4f/e/5QNJftVMnxn71MJEEjqOxPph8noZG8KKvHeKifhcVhAzlGgBHThu9czUv5Bj/owVZTH+M5DafSUF0NsaL3CQLMcN/Bs0zT9iQhDVIF5q19hxsk0zevvarkaFyolOzVMP/T8vO76nd994+cA8H439Rm8QZKXw3F7816cCEWYbktHk3mVDLjIPuyCClD90aNfdgHgMe9EWZEe8zWuYN5Y123PsUZap69rlhsLC52EQogJvpiHYgZxqq9Yrmn6wW6tUvRs9Wf/lAHA3eRG/YSt+vEeDx9gCrHwlQwxJSTlE/o5apRKmGGLMHz4QwYS+HriLjLPZ5yGJAsPYRhGwYOlfiOf644t2zHteSa0YCmyLFoIXfGK5UbsOKbvloqeDPDlT9MEH1ovH9jRejX4bMoU8PJCxiiRcyG/hDDHjUKSrVDkKaMLDiZIElOsM9ceFL/qzQBg6qapG7attotd3RMnDCQ2rznnS8EB5Ud6yzBMr1hvt4u2aZoa48zfP5M8NL+d/HSUOSlf/Zts6scVuyKcLoZ7VP+yTEKpKcdPfdZ7AwUW1MYbPxVD4DybOuaw2Wj0R6ZtW7EgluDzkpz98gNQ4VXNLjUqvhtXm5VQEfadJE0ZehxRMJomhAEKMpxFjAIS+dxfFihKsvz1RwtCplG/0Rpow8Ggr4di9sCQFR6wbPmIa9SybvmVbq8Z2YYXKpB7TswbNilnF25G1ynjgUVIAab4Pwn9iUzTcq1+ebuijmzC706eJ23KUe1Cpj2slnyn3Bg0i6qw5JWyynU44xmhUzAiTNEfZBHBEGFno9TXtWGv54o9/zyHOMAMl6YJjwE0p9Yf1ApuWA7FrZ+LQGdbE8gCJJBQ/mLty88EAH+oyqOt4nZDdwNRghHpPAVWIOZAfyN+ZM3BoGErsmC8Y4n5M7mh1A2e+ABKCbL414NeDzSMtGqu3FS1gUonnTfzDuQgUqHoxf5iK3LiWkUW5AVpytJ35wBDBPO7D/mEKLIYtzvDUSeX71oTWAOcPwT/orKTHIdeobO+VDJN7nyjFFkdzTnBUJqcE0TkVT/UcrVKttjStEHIbjo3EPlMtE2Q+z9CDo1CY9CgAoUpR+CdTwxjKSPcHZ3AE/by1UGzWOrySUBFRu13UkN+r/heeW2/75u+weUFvAz23GWJE4mVP/78oeQNHwMIRpZeX95sjw1bFEIYUyjdsBEk/1qr24hLveWqiJmb1solc742CgVyX6OUr+nd4o4jEPDOvowBIuEUNoblVte2OkGhwGWUvCBESiOKT6ZRR6/nNqua5bG9DQCdRX+FKFTAFzrtxspOy+A1nSkiQTjXGiJFvjEPmrWVfKteGXCYgtHyzZzYAczy2m4/LDcNgbzmuOycnEMFCk4yt97RykubfYcjB+UZUGjDDRJxs1hc3FlxNZ6gIwjndUv2IbGJHN8s3Mt1O3VbfJrOXtgBuSnkUrywuVBtDxS+wAdT8piACaEg+Tcu1LrZpZrNa/qdK4Sq2iSM0KZUqm7vDxxLZdJ/bqLbhYIhCDCF5errS/lubyhCFMpwPyQ8Uad0tgfl1mplMtjhQgBT8H3skZ3tVmO12JhAAgpXKNK2YcU2pBC3t4/afsTqbDiZDSBGBjgwkCIYqLt3N5qqwVCDTO9aMwONzwtmg+Wl1upemZPKpgQJXLQYIkVZYbFnYXm3liv4XEtbpJj6G7YxVJ3k1Q+ut4KawSd04goAMFcFmh691du6nlUt9lcUMaULbrjQ3lyqt/e2Qm5GOiEIF0RGKSfYjVt31lrlPJvil6VULechnOAGncb+UafV5so406y1UR7xAxdz2sXm9t3NARM+ZNKwUheRl1CUms2dm31dZSdGkuk4lg0QkElewOku3i7VaxFvAIDplegbMnG8f3Wz1h+QcdDDBddDnJ6nn23u3NywGTyrIKUpVHSTfZK0Wlu7v+MxVwIezojeBoc+D2U29cflq4vNlpYyAQXh4IO8tLe8sFvk1pdJIgTo7AoXVu62Vqsbq22ucW3KAxTIq27i2qX7i5EPzOGpCD2cjde3lhNs2x1uXF7v6lwGADCliWfZ2Nze7y9frzAhfJSxdXPEJ6WQYQpQuZEvLbX4ZvQ0jVF9WmHl7l6zDgDpeUFzk2YGq6q2ty+tDuwUJeRBLkMAbXVx9d6KIoAPF5qGBDNM68zWxcXdTZ3T8aSdGIER3jiL97aqKxY3BQYRLjyN67ueKUC2tnkmayZGlAHAlKK8YfBDt79458CVM8IOzmzrCKX5fkyy4JrnRSrL7mcAILLW/pEvdSlA6rg0ImUpu8LlKz12nluSnGFmqqe59wNO8AfINGqcklo2/11OvElqxdcx1Qh52o9TaiWLnRBHqpDeSO2lu7fikACQxECklAACcHIRpP28MjHTiwRKkCYFoMg+2W4YOdeQEs4DZO4nSBiTKFLECfJauYEGzwJAhPl0KUCo5v+xVO+ww05hKpDelG7srFy14FTOEVBkpAjSPg0uRaMw9PwgisI48MMoisOIEkppjFGU7ImEYYQ0jEKCMcYRjSJCSUwoZTwNS64yQWyaSojMog4EgQClRJKpLEmqLMlEVqiUeSLJKMmEEpQVSmVFlmRZ1VVNV1VFlujxk2XmPWVhx+m70khC2Z6warcL9257DE9wcrdZhxEAKTZuPd7KKLsR0wZPQYQgBOESwFRBEY0jQgglGEeh71m2bRqO6zh+GEZxSOPEWSRPmpQtpkfxmkCpTCWZSlSiRJYVSZE1TTc907IsQzd1RaaUUEoleSycnAjCDeBpiDUQkPn7oJk7c6djJWgZQTqR+fzwaG3/hsdMdSMETzOIIMEe8EHkOI7tel6YPH3Xtkzbth3XD/04JvsmVQRJbKk40Zvt3w4wJ/nP8SYVJAfpZAKQouiaabq2ZdmmrmqKrGiG8cgLXTsW3BBhjdNKxVOOUC0GbKubk1N8k91j1p++01wQaBxOmR0/IKsxmowPCMU4dJ3xeKSPR7bn+WEcBJ7/7+9CsieTl/ZMHxyl0xWPmfGnx3oTVFXXdVXVVEUzHMcLfN+1DUMilOajDVbccspcABuRNSyvuHv+WitI4uQTT8KDBJietL6x81Q7638P5zx+QJ4Fn9YaTMM1/SAOfMccqSNdM5NwPiZTYXzuRSQUwI/jnTDCvE9i3IslIqGKplt2GLqhbVlZ8LFsx9bHrjGeAhgDCfMyZOvs5nqRwVsSxZMrShgCgLPxxN5WwFAfc1t6gwzEnWY4OCSRbYx0VdVM1/MCxzAcy6PTJzekiem5k64b4Jx3Oh3zXabZzTQMw3Z8rxJ5oa4QzMfe3EY25nV7pSwP1NvYOrOapPoyQPDkkd8weYG0vPHEbV8CGM5XWl5oD7mDWWxZrue7tq4N+92R7QZ+GMd0KoQAeJjRwQmBN1LIG1Wz0qJqqE4QFcq+72mGZtvWcZrC/H2a2Lz513zO5nRppwhtx1y2wbp+d/nIYoYDQuYoXkCYjBdiW1O7/ZFtWdZY100zngr8g7RfLiVleJvQLJpyNnKaFYSR5diWEVUKoefkDtApF8nnLNV3N3v3bI+xS0pPAPkNe16vt/7EYYkCDMm8A3sowPASiJyg43h+YIwGrU5fs23f830qJjsmXNgwNfZdJMYIOZUFWVN1w4niYqMYerquGbospgyQc3ruNW+kGQAYlv92s9TncPaxTwRA98760RarvqE411L9yeQ8HamD3sgydL3Z161w8jFNipueJ+CBDHE5VjGR2n4UhCXX8cK4GDp5VQSWL8A5ViagTJKjcnnjcsIISgoe02cEyVBccfD4/UqJ4TTm0nmR8xGiiIB6fugY7Ua1rdl2klIXUhsT8lZpfVCQfIwgDDbEtA3bCoq1ZqVsZ3IB3qER32hwXtG/CsCgdvafNRUAjteslyjT2bq0d7eSddoRJfNnQXCcFEba/a5mGbpWb/VGLk44hAAzzfxVGZwwxpcgUZ2o1KiEkRsXfZ/kiAJYaDGXygStM+uL68xuKeJxmpw3F566sxKwkZ7Mm7RAUgQS9dhV281qS9ONkcbNNX1y7mnWGWr/2G3F8G3PjavVejNyVJkKoMXcOR3XdFYv3vvDtnE8EoJImHhe3zx6rYVzg7ZjMYAYNfiqNjL0ZqPV1K0gFob6HGKYDSfJwpTURBwhVeyg3KhVYt8OgjAHUrJezg8BT/fvN9YKnAXPu3pf4+m7Kz12CZpZPy8y+JBQUbi2etV6a9jvD9Uxfy7ynudI+pXUTBvm0gRaGMSBH1UazbKnCJecmv294oostbe+8pdsBEBx/sh3BISEs37w0qqV5ToUZ15MI7g2xNrIcQftWqmp24JEHBI8LmaYTX1NDrRATbPDerdXDU078kSNlpf8zPhaOEH9T1e3enD8JCkIfQgAwY1rhwdMUJ5V/Q0mT6FQ3+9Uat2R3m53J6EGTNMZYUmlCQxzZH80bLQiv1hvVQPRVpGTmQUWIv1a4c7tM4l8J3OcYLIEoLP91kGBQJISwBkl5YCPTryxaXTyuw11bFvhXGNRJ8hfromHlpZp+eVut1dwLU8RIHjOwRlMdRMzGhR+eafvwXEgd0HKSGlXnti972bQHOmMYatJk8Z12rWmqnbalQ4BmBgWzEPWWiMsrVvldr0aFJrtWBKKfWYNVvAxN3m0X96OE6hOj/L/hQwBjNbdF5cigGSmBDgM3kduW+I4Zmd7p9ofj8ccbpB5gIFzloVbAOaIfqzA9eq9xV5k66ZoZ+gIOFslLhnALd/4fU4DUI7e3A5E03a1a5ee2JspJS1SEIrmzEZrMGjvltq24Giwc8PFuc9ibPIqhXJY6fSr5UqjIuL9mWriTK1RXf/z7ctjSH5Fj6AExzl8a3WDAKNpm5XN6SgccgiN2ma+Mxz2hyJygr0CzIcWVjV2W7aKxbiysNyLNYkj2pkUYobWwdle/v09HUABikdle2AkOIc3XigBwENKZkBdI/LZRmugdwrZiu6haNE1iDgXWywdz6GrQXN5tRpHpRhmZ3u6gtzZ6B+XFncY0z/8poY0q5MEd5496ALACAjunM9RQe/6YTd/v9ZtNtRjYBFV0oNAYUMPyvW42VnqBlzFOxnhtItOkWH+oXvnn+eYLB+lh16D099+/YbLPjblChvONWs9U81vbg8sm/LTQ9y7WyFtqlBMt7qy1ov8kiksHSLgdBcJxku/W8mRw6vdQZq9p5UXD+5lQGlIyPRCB0nhoUMpW1LbhbIz/dKJ8LsqpACL3W6lutyvEV6+O8VfB4My/WJ41+/+rngotTvIaHBaux9vFgCGU7lZEeSyF0yFxmOzublW1cZjLqXAaWvmlqsQR64ipzhesLC9WnF8FlSwQz1O5yCsAIxyf7rWcROrPGyt2ItPXnvOZRXzU7wTc4B6vt6pbpUt0fqI9jzVSySnisKgNSi0V6owzXQAksRS8eaN87fx0DS0IWQIEF5+f6vJaHBwCuehs/7Ktjrra7vqsB+Ltjga+jmuAKBcCsv9w7XI1dl4MIXCHmS0O075zB8KLoBykFdhweTb6Obhq9WpO75wIp1No9xpZ9erjgA6UMQ57+3AIMh/uwRwFrcG9Uq3JOhtU4YpCF0AgHtnFq+FTEL/QHN3ytZ7NxbZqDVNQptQho+8QXZ1p91uRyAAD+K/ndv+6RidSK+VK92t9ZIuccwfQZyyw8nG9V9mI5AyB6en3bn5zipOwfFTCRmMere2sVIzQ27C1emUwJ85pquuuJ21rVaxHYhVPVNU+idrv7q1egDd31AcApRfuX/NnJpiACYpR+5v88s77UZ5zPuxSSobqq+iYNat2as32ttbPuvFEJDg9Gh3nFtXft0CyCDZ19xd7eCVbIrrcAqOZ5wHG2yo3X7hXrZrBNzoMFPsD/DPIdv3Jae4crAZlUqCjomA03G4efGXS519Gm0C6RCA3HnxbjurTp7436hgXQR+Ya1cyRVDwQJaKM7t76EVETB/tLfU6a5sOQCC3W5Phfa+fOYvVxMXRnCPnm4EdO3lV5oyo8I5cbkNA4U8Vc/e2OpppmCdI4CnAjfMCxEYSKHFhcWr68XAEyp6Tly6E5R/9bdckuLbQ7VTgMKzzz550tPfkArkNpWtZmU1q8NhWEko3tmgvrDTbywvCL++4Uk/U/y3v/7V3kvZtMsfHrXYebYnp7dx7O8Ma+fmaqfbYVMbh1RrgzL3Yxn3oFRfvbXqujyiwBPm+HbO/3QLcMqvF75xlL0yetI7oDcLtfrKcovNxWcg/TIAM+fia+Xa7kGru6TCyW7fj+PtLzwO5OmClbdBTA9mTAfk0YPXXlys1mvWMaK2wbWuyxtq0K73L++F6olmD4hAM6/GKb1IK0MPgm/gcI2528rf3uwzqTplnkDjp7qJsBuljav9ascV9e+Ji3GllofSdEH92bsyRIROVDfLCvx6a4u7u9sur7ehCKc+TyLQ81iDfufgUsyJeSZKvVGyAJ81ZZzqIemP+oatcFeNnIDmhgk5SKOTu7LZM+hBTHg8ScICRs6DQXHn0nqxrnCFQsSJSOJkGH7z69O7LwovftOtKwSOd4VVpNzCRPz7K6Xieo8tsTzzRQiz0JqM442V7tG6AvxO+I87JR7u//EvuT3VhoBe3X5xvypneQUCjjFNnckCmGr9xp1y3+bXIwJ46nXjaLlvvWDHvctXOpEl2J7ruEvc6J2zf8saoJA9N5wB/cb17Rsyd9pcvs5cy+UXt1hpPKMvODV7EuTqguba/mB7Ux+HAyDMSBL6pZV/5velI1pEJvuQF9dfPooIcwcPH3x989JGs+lxf3TIWYDMKPMwgKLaObzTd1kIgNxVKBWA4aXfbpeY8iHu65Qhr93d2Hk4W5Tx/XruetaB/Sb6kisqcLevLa4sSQKHtlYv/t0GQGk0QXAvcEXK8ote9XKlspyrFkOmNFKRZmeTAfsAUae9cW3NoA9/97s7q+p020/ytAsQHaL1+eYU7yNeK/rdH0KAzEEm25AARV51cwr5FAcEWUJ6Cn4j9TNS/dT8+X//H3kqAABWUDggODoAADDDAJ0BKugDcwA+KRKIQqGhIRL6RTwYAoSyt34KGdtO9xLM/WPXdngAZkW/v7DtFZR8P/gf7D+1v5kfMhzT4H+o/s36q+Z/8R1wfhf8Dyd/dv3n5tPln/hv+r/ivxo+gH5Q/0397/f/6AP0n/xP9Q/w/7M/MT/Vftn7t/57/pf+9+2vwE/lH9Y/43+E/fj51f8F+0XuO/v3+g/ZX/VfIB/Of8J/7PWh///uAf2b/Vf/j3AP6B/nf/n61v/a/x/7z/9X7O/2V/93+Z/23/4+hP+gf3f/tfnl/zPoA/fP2AP3190P+AfvJ7f/Wb+Qfhd+zny08cPtf41/2b/seuP439O/lPyx/vHzuYU/nv7jxd/ij9X/df3Y/Mz5P/3fgT+V/o/+W/MD8lvsI/F/5b/W/6x+2X9//cD45fpP9j9nPnlZj/j/9d+anwHelPyb+5/3P9rf7Z+3P37fP/6P0K/0/8V7Af+I/pf+M/M79////+X/3PwKfCv+X/b/wr+wD+Qfz//Pf4r8ovjf/3v85+6P+1+DP5f/if+T/g/3d/zX///Az+O/0j/Of37/R/9D++//7/ufd////ct+4vsRfq59/BXbxBRIeiQ9Eh6JD0RTKKR7FkTC2loqAfoVSeA4gj26VPunlAPFW+vJhMx4HnS4QtkvcAJo+3/U+Zt6pXPHN+Zn2RoRkgYeaDDU6wajAgan3DD3BNPVlF4gokPRIeiQ9Eh6JD0SHokPRIROQo/v/41c3lv4sFCe421lIZ91g0MCzko5b2D64VLV/5aqR/Knr9T1/H8q1JuyNtN68qIeKe5Te8xfe3tx9o1CHs9ZOKvpB+rNfC5/cEKoNfP/do7YGuEnPpiFF9Bw9JcbslpfAY6udvB0ADpvYTQNipZh15KVDyLDil2yYF9NaCpOEkDjWYaRe1Nu2t4gokPRIeiQ9Eh6JCLq4sfC7/ezXn8qBLzN75TQQr9mgeITep5hR2skzrXhB26vv3jH3Wx/lI9eNoNCkSouI87BfUHg2cVJl8i8li1rNW/7oEWLbF0f/N2jE6MmJRGi2I5GFnipF2QLDu8+4bwHpBbweHzWpQ7BZUu1aDPO3ISdOcRNRARmFhfNJC7CzDyapvF8eie0dh6cSKFqNBpdcXdt3ivwHlk8aXmC56NWq/bsGtQS/tJtWk4p8d7vjGQS+UdiUMuyQf/2dhydjf6L7kn4yfPPWy4Jaf8ZlaxaTBRzqejDuyJi0H9hPh2d7g0m6YwlvRoRJbTSoOtjHt5d6AfBS1QYkuCqcogAfAM3WNxTUAKTcuTUTdt/odYvKvLXEN2SOMM8jsKcOdhsHG4SFHJvXjs+dyrpvBOBmyp9vKyyYZSvH/UPBbAH7rbWWjxqvsdlgnv/7kY2pnsB2M4hw1/U1TOkpgrutTHNZppj1yCEfs0ZMu6L5FHPSfte9/C3BlVJLRiBYiImko1GnWjgwH+suyZVmv1iMOs3R5e4lGMgl7IiYo9vzJsKA3I0wX/+LwPsSv+d0cXirmra5Gz86x5l4PkuVE7Ud3SDw2tpPmCxMfslKHji+zpS/om3B6jfLMdv4r8XFiBmRSWmm6pYdXdvt7kNBY/wRvLdLxpcZkIQ1rD+7MNrcPdcW1ay0ZxbJvxgWwIrNkm1RNtkFyhuxJo6Dpp/w6tZYFmxHDZqhg7BjYgwz9iEBlHm0KSGvN2hNTZMQtkL2tIyXsJDGOzDj/WnqKHG/Bkc21XI15kJ/aGmJQTBRWWgRDe/Em0gEy87sQIdTsvtZ5ulKgdXAODj+KEXU8i09lDJaN7tL4p4d2IQu+LXnxUgHwrjKKWRKUetq91Ktkjvd8YyCXykvlJfKS+Ul8qXeLeBeOVHcMV8Bz43mLuv5sFjUQ3/7NrWbRi1jnm0OIq1RYbGgazIdFYP9UspAlBx6faADaZ+yn9tsfM+f7OtWkFjubRXyghTCoUWKNtUWLg5oWMeVWvSg9f3ZH+99yFJfKS+Ul8pL5SXykvlJfKS+Ul8pL5SXuWNXv2u60/s7mRb1wn/+k5LI0940hXb0YqtgT3aY+Vj/RhiCiQ9Eh6JD0SHokPRIeiQ9Eh6JD0SHokPRIeiQqeWbIAA/v6v0AAHoOr/Cds7vE2L5QPBaiyDRt8SD8LErkrBX0L8fJ9RzXnHrcu3xK4qXC6bZJVdvIdH3PFrXo7PEVJRIruBLEelB02Nf4mxI25220USYX0W81DJaYbVnCfWEoysmwivUCqlvrFgCpshg8oHmAHEI9qlZGgnUWbBax1Ar25HIbSBcD+3GxsKm6kedHrfp2r0y11WOvvn1LfMsa6dJ6GhszeA3jtx1pDK9b+ZgNaMoU0xzODA7nCUv9x7yPxfTDL8DrbuVkDbL944CT7I4zjQPl4KGsthEiYgVmuo1wOv1rizYAAAorP/iz2vbibaoeepYj+y7stZGDhIeoIqD719/P9hJPXC2AvyGwjL+lrp3M3vAAaIMWcSShdBMHhZdlapxSMeSnlx8DQVFP1BPha66PCAxPEUfhgP+MQ2eG21UTLN1ZW7yG8nPUM0qRuIaZRhjNMuS2b5D5ix7oR8PRFI1Yjgc6Df+1yXAzD7VQlYCLDGr01Fo2+Ff4Uu6TZC0//qxjmEh35Kpu4DzM+6mKYpxbiChWV1JX62PhEBkX3tfdLRYz+c7crLDtzFS/Ux5AQgppP+v/Wy/FXjVvgfWTcns8KT26HIms/y/cj5Hv6z7W8WY38PXB52l04UEAmPS8nClwZiqTGEQVmxv14u0WvwyzMxtIaEvUp3inAOkKtwB3J41oReEkbQCu6xZ5adnb3/FdNrkBrQ5otf38yVJFULAK82acqh4XfYG3hx5j8vHGDeWxpqD++W5USbWM+QfeZfqMrU6hDe1HaG9ingPM/Oaucrleye2sSmiO2Lp2xEJ1TXDokGcO0EO5zFrxFZYfKAsd3DHqEzEVV9G3znCigaYRuv8ng2m8FF0visfymeYZLSrXhLuSalWiqylo03P555Nnr7wNvcsohm0j+HmhRVloWDCZsePHmOP9gyA3tdzP7tDtvs/wMEGarbVy6N4wAlCvPo36QhtklnvyTTZBL7h5tmv//jXPmY827oPgXImef1xELTtz7Wjpzj2PjXdBMBc+HcqXzK9eVhalTwksHnt5huo32GBOdeTXtyAQSgNIUa4CDQheHskNq1a52RH2oeH58qB/2Ky2SqdRRYTp7BWdqu0gGTIwvXYeY/5UFY85+GGgHrKAmAaCr0033x2ehjbUVSIct5/y+k/YGwGwRbdcdVAGZWzr1sLLJMaBE8Gmz8SUAw+xFMwLqkXzp37GvvcZtweLuCfpbAAAAABixCZEJEb3q+Jt6h7v6rwhNoi6xmnX4i+2+zXkkvI1o9hcjXRDBnJLNVnnR//yrkCK7fWn2jMaKXECaS9iZ6n78UL4t83v8JKSUVpZIFR/kFbFIwCuvn15Fa4CB3msAqd9kQg6qg7YJxSoJWYxcCy3//LT5PJ2VYKvsLYxk4QrDbwpHoo3PuUoaEy/QJgF4s3jxse+9BfDbjCi/JVACLxA/bU7S+hQWk7bjOxBLx/cv4fpUv2RO1mzYvu3M+Zbzt8vYO3mF15yT2aGAEyN+/K3t0iu1Ot9zIM7l8u6PuJsda5qDU2zRKdalUGZ/7QlEm3i0e9196/8Mqaf53mWnfFpbiEHGajiYqEhKdxbga+fE/xDS6gmJVHEdjFSG3jF/qmCzwe2vOvaQEOYvXGzZY17j1qXNJcTYVyM6mGa6pMGTM/m29YKuBfuGblFHjmvHS+depCp2aIBpLplMJSdIERNoHYNx+3q9UtcuPVZkhtspW/KWnZVzn5yAIGPrcyJwpQpaCh29/S+MLPw4sCwDRwOwdrQI7A083F1MfNYDyMYXyLS/QWTRPsYUv3IVk7sP3hDAwz7lJDBNHoyVvLUZ8brDJxmyeYrH//jurtKAqER78OEZbaa5cSA4f8fqs9ApGj76y9l/NaRS7afk7ndWGLs8rARqO4ZOaD15Ma3ygdC11rlMK4F1Pv5TbPct7IRfvhbBAgXQ4bjwFMTHFQ0rBkGi6WiTla0Uy3cusU0YHrzIqqs7+9iYOjrnREccV8uVOHvCdd5+Gb7J3i0i9H8RTN4KzqropmdVJXV5pbLNXfzbn6vbdyWybZ4EtkMueIEDSb818ZIvUUQHSI6leF653+pBAEWNU6ydRvXy1KEAKkUfuA6BhdHnHcpTdHBq8yXfipdnZtM69Ha/M6J4hP/4jOT9kNwF+PSZb0APWiOpILgSye2Ux+Uzdj780N3Nu+6ZG8KV+vHdJ7w60j2Dlhq1o7E1wbcawJOrZ/Jsq19NY7/Z+bvz5t9vq3yEg3ilaTBi1Vw1lIZPqYpgkbcTBMVJXofyXVnRX4z5UeX5PCYP97Orw9KjRaBLHB45NKw/Lnzg/jAFZOb2Yq4+fQzS+NnqdWwmwd6cbSUFPGdOVc2wvQmClH6GxemARMke3wQCHSIC6FgefwVWd6uv4xH8vSxrypz/qkreVxdgnkxIqj3lEYvHa9CiZwYtYwwFVUo6cLUn8vZSrxaXnBC9mTpa1nYlxaCQP4APOVK/GWv1aWRkDH0fIIFsPL+WKVw9301zj/zOUzeHcvQVHEp+mfFpcGpNP2HohZWv5JKgJXfF2RjXJ6luay2sYyLYFQEfwOQw4C6JbgjHu6IG5sM5b1AY9l2zC/u6Bgb1yVMMmpdYP2/0+R9bLEXCRElxDZSHC1jXSdLKIBrUzZZQ70txaqGCZ3uUN3pwmwNpPr+YC7Ko0QrrfCgNPN11HSDCDV90Kx6BmUyK5YgkfaRX+AdWJeBXkFi96+dhnQ16a0vS83rEnA30EE4YEmcuYaOrGN6WnJmNq6gZsUaB/2HKEp0M5bXKuPH3sGG+TBUP/qDIUR/jPekBzzmw73Idf+ntTZT77L/VMXKOJ5Ew7ycjniUehHOPg3V5E9mqllypSr/inSsvX/jjjE/L6hWe6b0vXfAgI3MxL3hb7kX1pbOssp/2arr7XRKvuJ++HypPZe4Mi9lh+hwaF1OVrRfCAJL3kAXPQ/anEzLdXhN3uD/apgEMOQMz/jKFJapzBKgZMKBBpkrViCwkzZuCVkQwn/Tsq0dvaJF59oj8irmUY4gv+Ar11w4y5wcqm+s/kKhjCyjzb96YsJ0tPwXcaFfmqozD4Q+Y6oYTE7pQFLVTfHQTYUUo50cf7xZ7a+Ug4iXDu3+6xa4Nxw8EZEn6ni51XvJZZWD4RydC/9fQX6wY9CkH1nGbLGFGofwWbaw2JF8hWOZ0C242n587UqfoQRH+FH4cuIgmcT2gM3CnQ9DaLtl6lel9uH7RZIc1Eg+BYPopjTsJU6/1P2/lukeiWcZg0O0adydyE3C8lnqdf4ZnfYAmjZqcNEjAxl7kJXGwU+AcmVue0rn2//qjYN211CEso/99R7W9VasBXZrO17XNLubOQRNZO5MFZPls2/WqeiPmyFMbxU0lI3mFOocF+Sf8Qh6tV4aYbAMM+pasPOYZ00RPhGvBHoihKNAo+nUsJdq605iptI+OJ9/d/Eh7WGLNrGnwVYCnLcWHZ5EvMUZkxjgPgoTCMS5vrkaYguN0EJZTnw6SwDkuIWq1kmKumAU4SMITg1/3k3Yb7xb7oNIqv2ot4k025dr7cj4xhxs41Ls/B2pclsrNuxpZonuS0+cPu4Rp03zcILyDKGMhSoMv6qp3aNaHPoGSWfjEMLzLvyoXJJzwLAaZuA1hUimmFPOyKwTZ8nn4Uzi/nGBu5nlTy/bVh6+m8LcvDDxjGYAhcmuYaoZoqozkjLLOyQVC00dcN4oX1AwbtI05Xg0SG9Sb/jhdu4HNB+m4LR40xMlZDfyFUaAT1a+B7Mx+iKKBVDP/MFK3NZJJyg11feuN4/Ind9EKr9A0hxsjdLkO9EQav/w1xHn1fOn+ILJgV9GUA2Ro+71yQ3qxnrsP5sShI4gdJIQw18W+6z9sp5fnOe6r+SKxecobZSVsiIvF3SU4brNReMIN4c6gWIHNeoWx7E5WK+RYyY5/BXFaMon/8Ri3zcMnLHbnd1bJVOnfOzw6oURkAFSUnz42ck8sUu+ImbYNisuAfBYfasoBUk4wiCfEqAXDHEw57Sok8y0JQgo4jnYKvR/plWY4AiqQcqfV6TcvGOuHdlZHLdSJn1AV4PCZ/gvZuAyy0wgLIZTRRF7H/ot590mWgnnAFH8xm7kHVopnz862/yUq3AkXrbmvQ1zfH6z5ssnEclcY2HvZubvnqUGflI6r6Ui9HzfKmBMM/Uj/y6GRdtQ9D/Kz6ULN5X7ViS7Wf55zBtiUIYEfjVpRRanjTYlq+eKOtp93NE3ZT9gTGNpFfPLLGmVlTS+1yrA4SiXtNVBnf+18tCJuUZWLGQip33dUUsflpIiqLqzxg/Vwm0cDwCrZlxmH3pfahS5rwjaQwt5t5JL2/IVDBz+zSykWD3f8oITMO0C0XkoYZdCocDNkVjVtOzM2meSLuKxt1HBT+9LRSfxS2IfQy2R4nhc04+6nN7hCvaSs/jr4keEvUsgO3kShXsjLYNS3mu4B7f/0LpP2ebdpO1rzDCmBrfhYH1+Jzn62KzqSCdzpwcAcOKWIt55Mgoq34p1SAEm5o6kwVe4Azy8xrXb7w/RZQfGaB3/DZscNGDx+XddfthoD9DRNqskE1Nc8BJNS/t9OKt8e8BEHuA48S9CnmdApMRgC1XXx2TyZT9aHKrzXtfiZeGTjD9nHTI/7fBaYy+hvXx5za3LjcSoQma3zwpd+03X71fbI5AJ5OKkX627CxAGtMkt4d+jFZJepvXhEEqi7khBpBjG+nGqY+WdBvwkkDrKb9bhQ7lPGa4S0cMfviaw6F060q8bpY26oTewxiDppOxIVXVPU8ButQ+F9TSCURLBzvoxYj09wWSR43JJZd9e63iTX6FqkeHKL5ddUJ7/LBT/rahOnobVxGnezbCCQnnMLtV+UP3EaSE8Ae4uhtLMD8+RBLB56aTCxnylW83nZSELl51s9tf9BNoO/c1Mk0wlgT4Xy0HQDQQeDolHfXpVF74VCizh4PeP/61JxVkZNhiCR9DnvnWgDxhkPwffU9/j4KsQ5T/u7elAgblmW2snTqiwQ/UJxIMDtnx+ALhwr1KCcj9xuF1vgCxhuGQcwOetfr7b7ftGkl5BYrwHC4qaCCi5gyMJw+DoeiHRQ3NeO0BrV+72vZF1RLsKT0ozsS6HIMV0qdRWuz1GGSvePhNj3IR/0Ia4QQE7f/u4614OtpZSJ7TKKw9pGIYMwabqCVIwWFpC1fmG8NT6puxPmWVqJ1xMiBXIzB4D+ii4lis3YjkcPOEpJaotctqXSeREpTfnY7AaCp+v98MBUHnGHBM2LFCeFD2uMf55VoiOLFpjHuzYKgjScC3S+P2LfvTJQX9FPGLdEEJrTrOPFouN0UL0QCgsvhT74j0MgAflxMCXmJbcseRlOXGt/Q5JWBzUUqQFnqt2eZvjchxh/LgNi81oHsun3yaCOA7QCLul5G123Nh6+R+/liUZVilm2exPD8QE8fxo5Rmtmjf87wENSyAK4NC49HVq7FV0fJPs189VTEG4GjzK44cClSnKI1xabg5nEJlJNVDxGLOam1okUljf9sBB2u/MbniC9GmkQmpVSngah7uDBmXMDjNenf4/cwKC5Qbj49mrrhk2A7LqDuh+RnjHgwEVcjcYP/WxVudAPigFd0nHnjeD+I36T57H0PvzIK1tXar21EJrOPCwUtK+4VZ9AoQ8I+3CZuNKZp52PAHnG7dOZdlkrsnnwKEx9Flj2JItxMmVLK/AAZQvvyoWz5LSOT+eDhReu32lzC4cgSaKYFb4IKFCYv54ApjadnCn2WcVinMXdFXLcduWuzyc6zy+ISs59sD0hhV+7a9CJe2Rw/qqVLnThBhJoLQ0Dq5ndVXrBa5ioNI7rrTFglgUaSXqQzqF9RYYL+M5IkZROA3Ku341I4kffeH4zGScJ1WVp6VHVN9QuexW2fUHDFL54bC6J+lhSWBUcQkj2/ZUnuqf09ZK/BINzim/52keB9guiVv8o3+T4fmM5Z+OKEK+bVdcr//G9xEcuvTqQnR/iSNp2YoAwhr6LvrKh8f1SK85NsSAeOiQBYxWeoVuELbSNWt7qRc0KdmyNPrsKdETF7G7hy54bvNdtH/1Q93OqhmFFIIwnJkl+BDqpO3lrsdpz2jDt+jMHoGgwAb6d/VcGW1widucKXsAKUQd8wf34WoPoLhLBfgItkbNgsumWFuOpZ+LZNuxPnHNiIgSZmmz6TLonTGoNpJUnbnnKENR6P2jPJEF4r0fjaxFEqrDufQlOf6uIMs0ZsXoI8VpJjycRq8khv0DPr06bQEGGizkt23IWyGWQhp9JyfJEI8NTd0HYFkVGEqs+6mb79ff1eGvoKquPGFlWrX3g+7HLWDxQXtUG5g+kmPGkgyX+hW1jbSwDuCT4HIQi8PTu4DOBqpTIpWVqvoL1MGSpSG+vFcJnCRIyMCBPGzJgoSrfkeEgIifRWJNv6Ft7LQQuo1xF7eHG+Hbh2R9YrKZSENgX8aPI5Nwzvrz4dItVdeAhDqiSZgORzOhOBXy0XLgWtJyUs9N7Og1pp6YfUwU+YnEuZHufup7+A65xKVw5Z/aKjG+cvyfJyAKZX25zqR74lhIDXpD1dl4dmDOCgI3Z8DlIIrggNfkNuPhqZm7tyT5y6IXn5J7NSGT5igSKoECiBm/e+ps+jrMqEeK9woluV09/0qDgPMPgIY/amRW6x8vaI/XjacUo1aIEfwijIor+PI4kIMlzdJS9tPlnhmVSWX1jGCAvTdbeZumPgSrJGSI04NvCJ3zD/+q6+l+6JF/TKGt6G1muzgLG7U7/MjSl6BegOnsrrHtOc3abW9OQaaTaYTUn4BgMLKf0u106U0SjOCT5vCPRz/i+HuDPM4JgiexK6nIXWJPgXJuFeClj5vt94iIvwYvhymPuJ9v800/2406OLBa+dP0tn0gghuz7BkVAz5ymgFbPq9XMwAeMKeUl+sPTWKLH4mnVruvDaut4b2al6pc91saq1g0Y/F1E2BenX9SsOT5+XybN4jT3h5v8QGjZIb1qerO41l5EnWdtVxqNwvxNGUh+EQZH3uKo/t6vOPr8/mEbDgVVlflaE59KFdtIGq3kjZq8T+27k3OgkbByZXdbsQGxgp3MfUI8r7Q2dB9SKIMf/NP4PeeQ5Pl7K8eiPnpFdx/oqRqnk+WkWLoONFM95z5zZGxj/McLNb1Ul9h2I2Vb292MTB+FGKmV6m3kr4tXN//eF0BGQzwyLJhnXQI/h8NLLG4YhCtmrLp8K3EJDMQPmCCucEToW6EyFiObGxt6FuHQURcV70PHLMWjpyam0B16A1dJjP8uyLHIdpko38SNlCJa3w9s/F2SXRqzaT00l9b4mRpgYyNxywS3XU4E6GcYJAmAsw3ZgO12RLOOXmRTY8V+qEOfTP9o0VmSYlWWY78Z2JLF99trYg311brvkCuLGLsPSWfRSo5obCrIbUhLQUTKn8VQx/0LHzIXEmiL3FJni1HXcJ5tkJLCZ8ntTb35wphn00OY+dtkL0GsyMgPfLhlS3hGRadj03X+TFE8F1yM+vhSX6koMtkH6CD3RYD5JjfxfeQAQIyCvPvXVsNj9oNPe92jVO5DbHjd/hepRoOd5UvYO1KFn3HhyXBKpg2NDhI+NZY2IhWy/AZM2/95nfcRRAecprTPzZZF+9L7S+sZCpxPiwzlLuiL01sNSrKBuWYMKks8HiO+hu8bZvMbPBdciGrWlkiogpNul/1oYk++0qrUnIpiT0AhfWDwj7MxNF/koCvOSKSF42x40S0gK7G2+rhutjIBLglcX3Ai5MQyIw84qTn6DkmAM6YPUD5rgJf7m72qRx6GE/uS5A493ZyA7TpDvGcerzhg7b2h13yPlfPW8S57G+iDvzIX3IgWsugvYbZHEqu5zt2oOJ905MFZf9xS8lnO3hbJnk9WX3qRDlfQQDJdx3+Es1PqZhKPlBTOXDMwG5dZrkQ34LkXDny5oqJOZRGbZrTBYD77zR3vlYVbY+tYpE09DS1ecDdd4uW+VXOA/2km1cavtdtgat8yaJXqkU3PMEDtM8oJBGJAC4W+G9ErqZKRA28ehB9xWjzYIsqRH9WhrEWZhwt8rEzvXOEcgQxedDVmNTILDA7NjqDDBibPWvQifW72zsGFIg4Cyawwp1pPrKcyILPbm7yoFdtKWHY7nDbazPybOTK0KqP7dzfYuYhasXVE8inbYXSpKF//S70AHPMLwtrKNvadIp2Sm3wtEDQ3E1YGW8rg7dzRi8Q4Kl+xJSTNBdgIyUEmKyvF3uNpj40ykWMaKHxl3/wrTEvOIfIGMM3f5+6NhBL41aE7fAYHPX//eTNzHWqkwPMl5edqCBFKl5zIu/MhWtiZsaFbBPNxT2fxWvgSV70QAxkUfGGSx+fKvThaX50KnXqQeB95cHW+1ULtinq/8uNKq0XXvz19SejBVU1UC5aphsIKINWb7jld98xTHCIdG3xSsIzw0HxKqJhj5iWTBIO+ixNhRQziGNbkvLBiz9S+I8gkwzIo1SUD9DvCYB5WGKtN6B3GuGVP+3+r7CpPLB6H8fLIFQDV9GySGCGKqv26EghHHXj6y1LohGNWg6Y+g7/OQ7HFnLf/iE4PKx3Zj+soYw5CzeSZKniaKgZiYBZP0ExMTeDfXCs7uGMhLhW835qt9qFYf1vvmRUORr0clW0egORjDZdY60D1m4qCjce2N3czhakrnjkcsL+crbP66wHQ6wmnljdGXhK0/7UxlV3MSUEfY/UPluYJaa55QpPhSFhOzVeRlvTvEliBM5YlEDTMaGE97OM1F84p5SAbawSrPcFwAJuWET87X3+O//cZQv//ZrTXGQTBug6Eltx0HoBqCJZPTDd/3350OwNDF4YZlsP1SSr//tmc8g8cbbWYdwjRZhyngXBtatmv0TZJoUOQZw5ED3tJ9/ffNJFIavajHRqbwG1bKf7iGeJYY/bNaANCQzNk/yPaPC/4bE/PO81nOLkLRbk4Xh5/7dS7+Pz13Q47x6hp3lB+5W56+3X2F+plkk0VrAiYGwNiVYdNP2XbYkkjWLkFErxvfNKemrZpTt5HPKZ3faROy1Wu9RvMKrYsOHvcUtdbOo+o2DPTUOq4wgTxt+nqSyhNq9HbE/pz6u3SLQyALUQ9OEbEg8LIej5pJ/qqFYbHh8MjX/wpPbw4fqgpVlEr9ltGY0wqcXBKQ5j977Sep8AxIYUdWGt5mS+g+miroojMZ3g+uWX3n1jZW9S9SI9jhLABv8isv7/Mhoq3dXbFthiP91IMMWfNgdEwc8CAJgjoFowbR0Cu8AMrrMFNtnfFOAcb64GuifAzej745V8+mCm+O+Z5Em2epYJ4ketMz0IEaMiIzMtinFvltbOhDSuQxXEFDFgPho7uAb1cXK3cXEElIsZ0jttjG8JUBi7x7rurtCVYtIc47fUoip4RFGey3ebA3LP/vXXB26y7JZ6f/nhnPcT7nu6W/ILigOBqqaaB+t4Jhw4h8glCeKKiVpRSXvowX9LfseKXmbr/DgycuLaJy86Ggbb2uAHXGwtk4LlmZp+fBTwjCfWH9gYyTV4/62cPw4EH/chwH9i61qQ2Lj9ENc4ULNtRUMiqZi2wxTzX/bBapsJzrC/jsLN2OzM9BttogfXfjGAzeYjacBF1Y9luap94fy17zI/7DeOXQmEQwoYkH4Onq+v+ZWW8Fgh0bDVlBgyQmqZXfvtQuN1DtDQBlvVBOLZG79koi34G82w+bJOpNbitk7AUbMjr+Ea/+VxFa0IJ4BF3sa7Bh0WzOcYrVBQbKvZasNqkiurW0neonxThZ64JZ7jDBsWlqwbBVJnkSU+xDIu9Uud+2Glc3jjbNY2pxcdMcRhBfKerxrZXJK/aE8WM59BmVjltSpf50rlgMqWZ0p2Ebw8i80dEPY0HZTD7Cb2N7kPIOYNybu7fMwftgfEy3jWeuyJOrjqMMdVy8KkXY3M89ZptZDtk4l+RitDnSkzKUuBREI6YrNNUM5D55T+gHkopPHjAwA5qbAjiDQ9nx1jSuj0X00RlA4pcIyz8DJRM+nfz+Q7N8xcbFLVEyHul71s6dTWSk8TD1dxoXnTLpQtL8uhuKvG8mdYLLEBIvUfeZdXThB3hnbY8enqyFuc9rOr5VTSQKonIzdrRG852wZ3qZNPKzzsfp1gYgxDvv6HkDbL85nM8l56B6RmyIq0dM28mCCBZZuPprk7Pd2Vkf3u0FrcK3nJjOCR+UAUL6V2QVPryqiJE8xIbQj8jZ2CKiIDVIZOdhBbc2mbbHZqA69xtfbXysh8W/pGpCAtwUDWUDo+/HIMVwf3sSQpQerXwdELW8iTVKJbOmTQPRWZiGyDUvR0T95PcMEJjyaQhVA4zd/LH13rlCMymLRd7PXW8ZFYdxmd15+LyQORM2m81JQ/5v6q4xBMiQxaoz7JzwmWS0FLtcdwTzt3+2buVFfghac3NtlyG52bZhK/ScCFbqq9rJ2yPIdPFPEb36hVw51qJSqFq1ajgziub0wu5JGAeKHL6PWjPaUCrlmqIts6oEFB6R7nyUryMhXGOxudiIfTG+WkDJ9yEwbD5f02ahlU4W1Vhrm81Cv+XplUKXfLefl2WnxNcpf1tw8PB0Ld5K5n3c9K9L9wq+ijP+CMSjHRCLhxjIDFajqYkJPRR9FVy0jcFrV8vMIzgtwV7tu73RxcfcMG5m72jXJaD84ne6Wxi1rgBjRZgcZVi4JnnmPbWOPd6fPEvMxudCswXdi60mNv5h4vPJjVNyU4rYBYMofKciT+nG3PDYIQWFYHzigGPOGWg4ICFKO9uUQ6+8mvtzQwlIasZvXty5ESR7g/A754Tt0s/nv0u6X0hYGIiWIMdtiCr37zvtGkxPYouykDYHygVibym4Ras+uP7E7hpNfkeborU9KTK1ORrk8GJFZeXorppy6UOkhq0tfak48yAx35j3QV08sFLJAbeOTYbtGKByrC9KTwSYlx3ueVrhfTEvRslWLxFa69wWoZz0h9rXff2l6DHiKvnTwF27ACM+mqTQkRDRYgztHU89g3m0E6tfYtgtM3tAzG1zNKq8h2nYes2BSwBTjYh6s9r6NZbZGfCdajE2CoMRc9hw2E3rVOzmqVULLNk0Lgiuw6kxdPSGY9fvUpHuB9ga3UHLI3lB93EWhfBzCW2SD7KxXXjf0ojwMuH856XApeDiEMmGbcMSt9PAyfnb6aTEBctCBt1T11et5GHKd2g0DRV07wBvltdspHPX3RWwB6vK4qxm1hqtCLB31KmM3PhifFw5tCVCr9DC5v5XhWnqoBsPAPcJvZnfAyKvL6OeWs/SJpaHLiEGv7c/Ca2nbbCwEbmMwH25yn0X+UniaFzseng8LkI8sTTjrXjPL1fos5xizQ+zZP13LzQBffEcWNQgZ609fpFKqcyzQElW9Og33UtmaCHBHqqnEe/9DjT4bxsOVljsDEKWBN5nwl1l0lR/3N7nNTvgo34JcuJSHmyQCAiZEnk7cgjqWxAPg+/7d9Vj7BN0pMUU3gELUv2x6Jw3HXhUTIcAoJ+lqmFX94M6gaOE7k8RocioyPCa+tT+nB0IkLQhWa6WFd+Lww+YZjk7ad3pivR99uZRrb0VwML3P2116ugAFPAI8Wtha5IY4outb3k1a56srUDsYWuUd4/fLlPYsJAZhCiWayR49IUVEtGYesuN0o03VNMKgCUvxxl0BpL1NfS1st8/u+VF+0f7Hx0WQRyGpAXaevChkAWmT9XGwo+CxQtaCreXtJHFswmsw9dyefiq7RU1a7OEkhO2mwlgIrW2OBRqmsXCkfZSKyRMOCYFoE5MXqHqAWin3tHCzL8GT/6nv1D04tT+jipPy5uLd7Jt0owvq/dQqphPKXV3v4Ydh/C04o/UxkjAFN/IIMJAy1nyHCaFAHEDZY24K81mZaJqI+MIQUVLdLYs/74ctGxnzNPZ4Qp/5waJLg33NMgTdRJ5fsqE84GHt4tnG7yqE8hdPb0eJm6+dZo3d4WGmcBNXkOCotyUUdc+ZI+SRJJg74eBqm2rLtSej7wZVltX9SRLM71b+3fsF51GA9/tSyzW6DC7JKiciKbzlpFK4rRY7tFuqoSvyC0SFt/hsBeAIr4K8uAOtGrvfRqJA6o50bzse3n0CuZvTN84uBY14CRjmQK6LjbVfL/tsGnYQRXh6ha9TnFzGmiChr1/WwIXlJWk4dLewi746frmNxSGrH72VJW6iBH/UTePEuGle6J4vSkYqYqEGlJEZM+MXIyNJLpMYWh8jbzZHIRWnzXpkhja+C5GcayvNg+sbAkTJKyI6/O4oTMBBJaEay4kesDG2Vu8pb4c1bPCFZx/gMD/6VwMIc3fzarYAbyeYljASHl8VZZ+eOnBxENgD85npdwj9pg9LxWqJNpKX+9xw/eevbMkBMuOkp7CT8s1xM2e3mTgTOXNV7BPX13sf9juogL79vjjjBFGsegbP1iVWUG2TMmzuVE4WdltHr8e9I7VjDr7hRRfZp6EQh2rp8oLLE2bsKJ5e9u+Pk1xmjqSWYnlW58OsNLgoCUctp0YXz2JrrJlHzj4BLC9SVa404J2wibWXmX8wiMhnHlfME8sqwQzbBDtPEX6kEIWcxUqIMQpYZWcOCrXAbAEG+cq8HaW8mYTSwGSl6keqIqU0RJm1LmCTcZxMZBf0CiBkqmJJ0g8VLvLK4Y3uXk1qwyTpFqnESK1wTeDvlvMPHZrwy1B6PfBccLUdZvM5thKIa9WGDXerxMJQ9dxvB71vMGHMAqkSLimv/CEEjFV8QO9N3p4V5hoolTijuAftf1YU2l3lASjAbWzaMoDsBbnQbwL2+h6HB/wfKGVlB6DQ92MiSdwcnbxN3G2SA+0yljhHByH+np2SE5ZvHaFcQBQfMsOk8J5DgAAAAAYywAAAAAAApiezcuix+kR14tHW+s9ayI7Zj7T2YlaGz9xZYzrvi8o7AKagcGZswdMpUdQmUR4x8LHfQsGk0UvmQRk1IzBMRfyFUA3rAscj1IoqM6/LC/o2aVR6Rd55gD8lKKwNFkp5EqWYW9g8E4mu1p20U4J8gShkKwJcPtqS8ZxYcP5kgL0frTAN/WVZtkGfQm/zre72QQ4YIYsdG9bTuj94EDFM5AAi2hDvu/hL+qfOBB6qWzanQAE3FxDPC0AFfUQGf2X4ehoBhCiT8Oh3dIgz4ZOx7AFuRcc7uMJ9Rg0qEyqvKOVsrnmH7f1zKlBNTis8VN+Lc8oq7K14TI0IIdXzvsYuC/7j2UlmpxHMcxKGVjff3yAFi2pkuYyLA84NdypnlNg/beikt2CQoFYMM86fm63ShLBSDCma5+I2I7+hdC+NptcxFDsik/bIreEsJPaWwJkYx72xsGC6SEoRm3OPVT1qaW0ru+ud03ul6zmAbO5nAsXMOsgE2Rj2X9usIP2Qi7eraSBUgvydffCWT7O1tqgFAdIGFpa0bgFduuGUhpifkZJ/jolnAXV6NtIxKz5p344z4a/Ugbh7WuwpYY7RS7IY5UZNpJL93X/0VakTTWw98x6KZC1un0wqJz4CB+SiKRw2WNSjbUxNuU41OEPVr2GQuwJzLbl7JWsXWISottiEoERDnTlaCSTBGs+vRimxjasGZIZb/YCuZ/vVY1x+37F8u/ivw/KM6qkIGIE69eNdG08P2EX9E1AKpP1Os69kvUBdYt6Fhj2Ipl+ZAZVshh6liSsyiWNnwHHNIscxAb4meDU9hwpEcmAMAyTtUjguX9aMDD/JAZNb8H3ANzx1WKuZLQspvUz5Czjj3InPPBzTUAAJGY0DSDinm3SLm580FYBwQ/79v2L6wC7yj6lhoDBGhn1+JoV95U4GagkA4zydrOZCbh49/tSf8czaqMUFGvYATkBU3MVWbZit6dnU/10BRsSzzTaK5hkgda5+X8A9iSjJMaZffOS4bpGiulyWOTh/gOHA1saojnJCgmpIxbuIbqonCsKkMpflk3bMYqZsjlgwZ2tmAddCz7tInhIefJCXe6xOJjWQwNezB4s1v8dQ4vTmGNhSCdXF3SPjQrFCnSfNxJ5WNwT/mGFw3URayTpxwD3oLfuSICUVc9ybtaWYq/OVL560Nc3RUZm9w2+5u3fke/8iqc4ws4SWUZizz08SyUcrxYJIanxTIN0ulpLvPFdxZyfldVLF6sodSkj4gd0jjtthqv+xee1R6RJf9Nb9rzFzeeefaSj42L/mTXJ4aF5cA4ho5PzNROvoj0aIJHBE3G12YJZybfLRkkaj9ayN8rHMMqqlUxIzKRj2TmR97fElVRmLuS+b0a9x1wNuac8hcZxjRnqDS/IvDCC7MrvgoDWFIJ32Ph3QqpG+CkigaGdi7dSC9zIFPc6rOBLU+CfhbzNXCVoMhupnicscAj3Jk6Q/iwN+cUpfkE0pkTPtYyAd7l7UhPWKD8eJfkJk6qmOorWo/080tiQtSKJs432xzMy7yI52Qvn7ej6lmjqbvP4iWDfyWUC98LBmWVLqrBVYnQtx5Kwi77sVZOomYw9Ajmq5eR9XwFOZ3Gqirb5Gee5i085sqRP4Gtn24BarOnDktB+xe7Ank2rHwnhStg86rxh3OThd58DO++UUG+ffTxxBsxImSNGhzJIRYlJZI8hMH8tAcD7bIwrLAe8kJMdvLnW3W6Sr6Xz0yYgwNPmLydlkivKrIE8L/jE48ieZI5SUsUnO4Tk/jKxxhytxrCH/ho3YUrMuW+f/qzAIMOcoI0oHPe1EJjAp0BLn9BGs+4PQy1a+72KZmjVmMta2nt7m2fLdqEd3aVb6vSmSmtlrL/AlwaI/0KzAmAsp2AxlzFwGFFC8uE7XQxqojqZyDoN5ECMcuI/6v/U2DEkyx2I/JZ/ibOKLzPq5Bl4jH+NjRg/aP41TsFGqYRP7ptdEch/eN1kPwr8t+rs836G6uZg8Ig4HA/6FIRMX/qfl5Vy/yYCpqHyaLDMGHKPNmxKrPEpEo25rDNTZnVjm7hUsd3RFFMhtrmL5Fm3a9NPOjBU9YA7FHGBSk5l0I5Q9yUNCRCtBzpy98McqXPPmSzAkg1UGqxnFexq7lXxC17IKI0wjP+e1kVaX46yhtv8yJ2NvhnA17hlRURejFd4FJfzXigHULWE+WUvWrWpLOWAZbpMtilllfiuMw7FP0xVYlo4qqUgnvzeZh0MimdMe2q8zUgXACSn7ioNEnl5JlLzZk6DIdX1hcZyWi0TWD8Z6D40qTXqUg1KAACnoGmVsIonMqhJx7szhfiOtgfpWRD2HX0gXmnwTBPxDMdMxKTGUq4QtGEJmDw4VuI9v62PLi137Lr9YSV7RaadTO9wgsEQwOGIqOXhLUtKNX6AaRV1w6j0m1oMhQqc68fLhetEG8BdbJY6v6mz+DvfDmIBfVOmsjlw1yqJ9UqEix4/eD4vAa2gE5smt/dSYjjD85sJmVqK/4WD02b5WwshHna9dawqKq80KMZSt8J4I1R1fCUcGAPQqJald8SANJL7QPLglSaVXz9panjSAArOxX8MvUYhL374b51cXuQkXx0iUtTPb05JByuHOtikJ/Q4Q36rclxGPoqt+trSHOwR6ZCR+8Ln/P16YCrZF+/AukHuDW7yjXC3VasGslmCnQXf/EuNR5IAmq/L1lX24AAAAAnoBpaQEFQAVHhlbXG4/7E43cfGZ9cUZLyj4HwAVV9mE/jsP3GuW15OeER7uOqdKo5S3FT4KF9/sHuKNXBQrEkfBQLIQNrhePoxWspSi94zuZrVvFyyTixVHFVk77AyqE6nk3we1QlIJUqq9KxMVvmkkoDMc2iEjUc/nzBc4KeDMfxZFVTSfI1aG55Au8orjxYLiKan3Wc/8C+tL0vFbd5NMjZFuvmDsZxIEsdYdNs2SzHKTX5L6Stdc+2yFiTWLK3uVbqtd/nLTH9ypNEWjVQPfNI5uZDviz2UONZTOhoqZlkki93eRuXO42vZkMEaQlTcsXNGzDFoB1o8EdI9KyHDR4SBXfga0Xp4AtkMVMTQWBol+qxqSpeA98TOP6Mx/+tLkqOV8Bghaqcnq7Sotam/v0a0SmQP7hJanlPN6yxADAaZaiVyotMYY+eLakeHR5SWzeUXHUsS6fLg6rYoVRIlMASyIY/wV9pd7LZMCaOnVH/t/qNyiOOgedGhiAGL8llLdK9UaKbZZePhNIdosRhePh4YADajjylAnelxiQ/87/Jh989b6uB9rvwWJH04VoM/6YrCKBV9d80Zeuv4UWWiX3dzz4h/dfxnDUhxZStN4pF1l3efrXL2A+QykP8EykMjlm/xXEK3cqQO0gXRLNwLoLMIF7oQ9aopGwFA93mosaV1XjijQgllRD5A1ObZB1pP/5VGFPgwwY0m1CW4aKzRyDzBIppLLIK30K9O9pcREevCU9M5z2c6RizQCg56sFZqPncod/Wt5xJObxq2y73E6f0AldV1bxktP/CXLSfKx2mzsXlG5IVQu1h4m5OmUVvJLJBFPqdiuNYPlZ8HhqChtyrJMkPwu9KLU8E6AxBRHVGa2IRNbseNZPDtosjEA+rrKVoOlvb9DpglhsZ3KfuFYzhHLgkKAKsTPxnQtPPrDSEaPTEanQxofhGeKO5GYBmEdMti3Dv/gZQRxH9Ni4nKzWlngnag4I9PVZopDXWhkNQCTDdyCivJe+O79LTiUk3GeVAKrJQsSnScQd/2Rnf81+KtBTqH3VqYqVszMhrZfGxcWFra63nANTmzOoZUJZ/OtbqVa+awfrs+hQqJNjIxR6NvZj1Tyvb0e2dMibDeI3cZCWsrVZ+YkJIU38Vz2+B3afyi5OEHiWqSPX2Ws2XvGNGp4xI8o7ib4FJUAfoNk27CSW5I2cM7YX8H1jF7n5nKkkcjA3yFIAq/EuFrSVIcYb2R1YbdTozUDYYy2kcfqCXkZXNVUB0KkykJr2Lm3E9Y5VyisOGW6dq7ESqDQpFWYno3V20Ez5JBm45Vk0twGKZ6ybKtvmqmB5MCRfvnQdAj4kErKu1JNmgWSL0bq6CGpoehrTtQ9zTIHiXHp2czCG/FJr7y1SOoJZ2xzFTgTckUEfqa3HntxrgvvgK80fqioZC85dv6jj046kqUE/Czhd4QLT6GbPOQC9yeUzxPCMOCHzuS4Wn/uDqKmAn96SvwBnUTlpuo3Z6sasYxN7TXonBms8FBrSxBViMWoSW5LEx4WVln5GnAKo6bAAAAGREsSxKsAUQIL5ZeXPgDnlWF6N3I+7fG7B9MFD45nSfMjFbr1rMTHzUnoO37aCOyWzmvnFs9K51Qbv7tzq3lIOvuPVFQq1iyzPmqwIIAgjdes8EOX6eidjj3cwzDmC4R4+vquTjM5+vT3weA5R2qArLfrrTjnc2RV7CVypan6qHg/8VhXkY64ByFZ9FsU+mkPJYJXgtm3iJDpj8e5IHQzT3SGMgUxoyyOHkPKgh/UNSNrTM4hAah3aQvKUYFgVZZQsPPlNICSSegR9vbzHWw+khBbVpdm98NlkfNlFkFdVTHXa0NOlUWaRt8BQ44U5lZnVIzCvR5lvEcrvx5sKsVqeFZ81J9vuY6e+6ky/gy4z+h4jOUYgzygXGYyy5+eQ2cYjDEl4b4rNZ81ZMR24N8PZ6OW/7TyVM9jaftTW+5a9GKJOfFULyty94v5pA11TPNy5mgTix0QANML1PlQfBgR+RLh0SsHzfAaHXymHPfmaLOXFVM8QZI7/Dg94KsMvgoLBGx3O/LaEo4U19Sbyqt6Jm4bhXynsuujxQFs8CiZJcrqYVOhic+wYwjpqtcOlo/adwowhc1bE8ysPyS4YAAADAWAGxpis6vS9L02/IVAgJAosooAAAAAA==';
          img.style.left = '0';
          img.style.top = '0';
          img.style.width = '100%';
          img.style.height = '100%';
          img.style.objectFit = 'contain';
          arcWrap.appendChild(img);
          frag.appendChild(arcWrap);

          // v1.7.1 (Part 2): Exact-arc-masked bronze-gold neon sweep (left-to-right immediately after right-to-left draw)
          var neonLayer = document.createElement('div');
          neonLayer.className = 'ec-wm-arc-neon-layer';
          neonLayer.style.left = '2.0%';
          neonLayer.style.top = '66.0%';
          neonLayer.style.width = '96.0%';
          neonLayer.style.height = '36.0%';
          var maskUrl = 'url("' + img.src + '")';
          neonLayer.style.webkitMaskImage = maskUrl;
          neonLayer.style.maskImage = maskUrl;
          var neonBeam = document.createElement('div');
          neonBeam.className = 'ec-wm-arc-neon-beam';
          neonLayer.appendChild(neonBeam);
          frag.appendChild(neonLayer);
          return;
        } else {
          var t = traj[it.id] || { fx: '-40vw', fy: '0vh', fr: '0deg', d: '0.8s' };
          img.className = 'ec-wm-piece ec-wm-letter';
          img.style.setProperty('--fx', t.fx);
          img.style.setProperty('--fy', t.fy);
          img.style.setProperty('--fr', t.fr);
          img.style.setProperty('--d', t.d);
        }
        frag.appendChild(img);
      });
      stage.appendChild(frag);
    }

    var dismissed = false;
    function dismissSplash() {
      if (dismissed) return;
      dismissed = true;
      document.documentElement.classList.remove('ec-splash-active');
      splash.classList.add('ec-splash-hide');
      setTimeout(function () { splash.style.display = 'none'; }, 620);
    }
    // v1.7.1 (Part 2): Click-to-skip intentionally disabled across all 4 modes so the full brand animation plays
    setTimeout(dismissSplash, (window.innerWidth <= 768) ? 4600 : 4950);
  }

  function boot() {
    injectBrandLogos();
    initSplash();
    setTimeout(function () { if (root.EconChessProjects) root.EconChessProjects.checkAndShowRecoveryBanner(app); }, 2900);

    if (root.EconChessAI && typeof root.EconChessAI.refreshServerStatus === 'function') {
      root.EconChessAI.refreshServerStatus(false);
    }

    if (root.EconChessVisual) root.EconChessVisual.init();
    if (root.EconChessInfo) root.EconChessInfo.bindGlobalInfoButtons(function () { return app.lang; });
    if (root.EconChessSetup) root.EconChessSetup.bindSetupControls(app);
    if (root.EconChessCockpit) root.EconChessCockpit.bindCockpitControls(app);
    if (root.EconChessTerminal) root.EconChessTerminal.bindTerminalAndShockControls(app);
    if (root.EconChessAcademy) root.EconChessAcademy.bindDrawerAndLanguage(app);
    if (root.EconChessAuth && typeof root.EconChessAuth.initAuth === 'function') root.EconChessAuth.initAuth();

    // FAZ 3 (v1.3): Mobile / Browser Back-Button SPA History Router + Double-Back Exit Guard
    if (window.history && typeof window.history.replaceState === 'function') {
      var getCleanUrl = function (pg) {
        var bp = (typeof location !== 'undefined' && location.pathname && location.pathname !== '/index.html') ? location.pathname : '/';
        return bp;
      };
      try {
        window.history.replaceState({ ecPage: 'landing', ecRootGuard: true }, '', getCleanUrl('landing'));
        window.history.pushState({ ecPage: 'landing' }, '', getCleanUrl('landing'));
      } catch (_) {}
      window.addEventListener('popstate', function (ev) {
        var drawer = document.getElementById('academy-drawer');
        if (drawer && !drawer.classList.contains('hidden')) {
          if (root.EconChessAcademy && root.EconChessAcademy.closeDrawer) root.EconChessAcademy.closeDrawer();
          try { window.history.pushState({ ecPage: app.currentPage }, '', getCleanUrl(app.currentPage)); } catch (_) {}
          return;
        }
        var st = ev.state;
        if (st && st.ecRootGuard) {
          if (app.currentPage !== 'landing') {
            navigateTo('landing', { fromPopState: true });
            try { window.history.pushState({ ecPage: 'landing' }, '', getCleanUrl('landing')); } catch (_) {}
            return;
          }
          var now = Date.now();
          if (now - _lastExitPressTs > 2200) {
            _lastExitPressTs = now;
            showToast(app.lang === 'en' ? 'Press back again to exit EconChess.' : 'EconChess uygulamasından çıkmak için tekrar geri basın.');
            try { window.history.pushState({ ecPage: 'landing' }, '', getCleanUrl('landing')); } catch (_) {}
          }
          return;
        }
        var targetPage = (st && st.ecPage) ? st.ecPage : 'landing';
        if ((targetPage === 'cockpit' || targetPage === 'briefing') && !app.currentState) targetPage = 'setup';
        if (targetPage === 'report' && !app.currentState) targetPage = 'landing';
        navigateTo(targetPage, { fromPopState: true });
      });
    }
    if (root.EconChessChatWidget) root.EconChessChatWidget.bindWidget(app);
    document.querySelectorAll('[data-ai-mode]').forEach(function (btn) {
      btn.addEventListener('click', function () { setAiMode(btn.getAttribute('data-ai-mode')); });
    });
    setAiMode(app.aiMode || 'smart');
    var preBtn = document.getElementById('btn-precommit-consult');
    if (preBtn) preBtn.addEventListener('click', consultPreCommitAdvisor);
    if (root.EconChessReport) root.EconChessReport.bindReportControls(app);

    var startBtn = document.getElementById('btn-landing-start');
    if (startBtn) startBtn.addEventListener('click', function () { navigateTo('setup'); });

    var brandBtn = document.getElementById('btn-brand-home');
    if (brandBtn) brandBtn.addEventListener('click', function () { navigateTo('landing'); });

    if (firstG20) {
      selectG20Country(firstG20.code, false);
    } else {
      selectArchetype(firstArch.id);
    }
    if (app.currentPage !== 'auth') navigateTo('landing');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  root.EconChessApp = app;
})(typeof window !== 'undefined' ? window : globalThis);
