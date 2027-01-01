/* === ai_chat_widget.js === */
/**
 * EconChess Platform v1.0 — Floating Context-Aware Gökbörü AI Assistant Widget (v1.0.9)
 * - Single-Pill ChatGPT/Gemini Composer: idle ("Gökbörü AI'ya sor" + Mic + Up-Arrow) -> recording (live audio dots + Square Stop to text + Up-Arrow direct send).
 * - Single-stream MediaRecorder + AudioContext -> /api/proxy/stt (Groq whisper-large-v3-turbo) eliminating Android Chrome mic lock.
 * - Full EconChess Platform Knowledge Blueprint in system prompt + One-Click Deep Policy Autopsy on Final Report.
 * - Proactive Pedagogical Insight Nudge Bubble above FAB with gentle emblem wiggle (max once per topic per session).
 * - Counterfactual "What-If" Engine, Muhakeme (Reasoning) Mode, Live MPC Press Conference Questions, Per-Message Listen/Stop.
 */
(function (root) {
  'use strict';

  var isOpen = false;
  var isSending = false;
  var turnCounter = 0;
  var initialized = false;
  var hasUnreadPress = false;
  var speakingMsgIdx = -1;

  // Phase 6: Proactive Pedagogical Nudge State
  var shownNudgeTopics = {};
  var activeNudge = null;
  var nudgeHideTimer = null;
  var fabWiggleTimer = null;

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatInlineMd(escapedLine) {
    return escapedLine
      .replace(/`([^`]+)`/g, '<code class="ec-ai-code">$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong class="ec-ai-strong">$1</strong>')
      .replace(/__([^_]+)__/g, '<strong class="ec-ai-strong">$1</strong>')
      .replace(/(^|\s)\*([^*\n]+)\*(?=\s|[.,;:!?)]|$)/g, '$1<em>$2</em>');
  }

  function renderChatMarkdown(rawText) {
    var text = String(rawText || '').replace(/\r\n/g, '\n').trim();
    if (!text) return '';
    var lines = text.split('\n');
    var out = [];
    var listType = null;
    var tableHeaders = null;

    function closeList() {
      if (listType) {
        out.push(listType === 'ol' ? '</ol>' : '</ul>');
        listType = null;
      }
    }

    for (var i = 0; i < lines.length; i++) {
      var trimmed = lines[i].trim();
      if (!trimmed) {
        closeList();
        tableHeaders = null;
        continue;
      }
      if (/^[-_*]{3,}$/.test(trimmed)) {
        closeList();
        continue;
      }
      if (trimmed.charAt(0) === '|' && trimmed.indexOf('|', 1) !== -1) {
        closeList();
        if (/^\|[\s:\-|]+\|$/.test(trimmed)) continue;
        var cells = trimmed.replace(/^\|/, '').replace(/\|$/, '').split('|').map(function (c) { return c.trim(); });
        if (!tableHeaders) {
          var nextTrim = (lines[i + 1] || '').trim();
          if (/^\|[\s:\-|]+\|$/.test(nextTrim)) {
            tableHeaders = cells;
            continue;
          }
        }
        var cardParts = cells.map(function (cell, ci) {
          var formatted = formatInlineMd(escapeHtml(cell));
          if (ci === 0) return '<div class="ec-ai-kv-title">' + formatted + '</div>';
          var hdr = (tableHeaders && tableHeaders[ci]) ? ('<span class="ec-ai-kv-lbl">' + escapeHtml(tableHeaders[ci]) + ': </span>') : '';
          return '<div class="ec-ai-kv-row">' + hdr + formatted + '</div>';
        }).join('');
        out.push('<div class="ec-ai-kv-card">' + cardParts + '</div>');
        continue;
      }
      tableHeaders = null;

      var hMatch = trimmed.match(/^#{1,4}\s+(.+)$/);
      if (hMatch) {
        closeList();
        out.push('<div class="ec-ai-heading">' + formatInlineMd(escapeHtml(hMatch[1].trim())) + '</div>');
        continue;
      }
      var ulMatch = trimmed.match(/^[-*•]\s+(.+)$/);
      if (ulMatch) {
        if (listType !== 'ul') {
          closeList();
          out.push('<ul class="ec-ai-list ec-ai-ul">');
          listType = 'ul';
        }
        out.push('<li>' + formatInlineMd(escapeHtml(ulMatch[1])) + '</li>');
        continue;
      }
      var olMatch = trimmed.match(/^\d+[.)]\s+(.+)$/);
      if (olMatch) {
        if (listType !== 'ol') {
          closeList();
          out.push('<ol class="ec-ai-list ec-ai-ol">');
          listType = 'ol';
        }
        out.push('<li>' + formatInlineMd(escapeHtml(olMatch[1])) + '</li>');
        continue;
      }
      closeList();
      out.push('<p class="ec-ai-p">' + formatInlineMd(escapeHtml(trimmed)) + '</p>');
    }
    closeList();
    return out.join('');
  }

  function formatPeriodLabel(q, maxQ, isEn) {
    var m = maxQ || 8;
    if (!q || q <= 0) return isEn ? 'Baseline' : 'Başlangıç';
    return isEn ? ('Quarter ' + q + ' / ' + m) : (q + '. Çeyrek / ' + m);
  }

  // Single Source of Truth: dynamically reads the exact 12 active UI sliders from EconChessCockpit
  function getActiveUiControls(isEn) {
    var ck = root.EconChessCockpit || {};
    var lists = []
      .concat(Array.isArray(ck.MAIN_LEVERS) ? ck.MAIN_LEVERS : [])
      .concat(Array.isArray(ck.ADV_LEVERS) ? ck.ADV_LEVERS : [])
      .concat(Array.isArray(ck.TRADE_LEVERS) ? ck.TRADE_LEVERS : []);
    if (!lists.length) {
      return isEn
        ? ['Policy Rate (%)', 'Mortgage Loan Cap (% Value)', 'Payroll & Employment Tax Burden', 'TL Reserve Requirement Ratio', 'Government Spending (% of GDP)', 'Household Debt-to-Income Cap', 'Corporate Tax Rate (%)', 'FX Intervention ($B)', 'Corridor Upper Band (+%)', 'Rediscount Quota ($B)', 'Avg. Import Tariff Rate (%)', 'Export Subsidy / Rebate (%)', 'Forward Guidance (Hawkish / Neutral / Dovish)']
        : ['Politika Faizi', 'Konut Kredisi Üst Limiti (% Değer)', 'Ücret ve İstihdam Vergi Yükü', 'TL Zorunlu Karşılık Oranı', 'Kamu Harcamaları (% GSYH)', 'Hanehalkı Borç / Gelir Sınırı', 'Kurumlar Vergisi (Şirket Vergisi)', 'APİ: Döviz Alım/Satımı ve Devlet Tahvili Alım/Satımı', 'Koridor Üst Bandı (+%)', 'İhracat & KOBİ Destek Kredisi ($ Mr)', 'Ortalama Gümrük Tarifesi (%)', 'İhracat Teşviki / İadesi (%)', 'Sözlü Yönlendirme (Şahin / Nötr / Güvercin)'];
    }
    var names = lists.map(function (lv) { return (isEn ? lv.en : lv.tr) + ' [' + lv.min + ' .. ' + lv.max + (lv.unit === 'B' ? ' Mr $' : lv.unit) + ']'; });
    names.push(isEn ? 'Forward Guidance (Hawkish / Neutral / Dovish)' : 'Sözlü Yönlendirme (Şahin / Nötr / Güvercin)');
    return names;
  }

  // Single Source of Truth: dynamically reads ALL real economies, archetypes, and historical crises from EconChessMath
  function getPlatformCatalog(isEn) {
    var M = root.EconChessMath || {};
    var countries = Array.isArray(M.G20_COUNTRIES) ? M.G20_COUNTRIES.map(function (c) {
      return (isEn ? c.nameEn : c.nameTr) + ' (' + (isEn ? 'Inf ' : 'Enflasyon %') + Number(c.state.inflation).toFixed(1) + (isEn ? '%, Rate ' : ', Faiz %') + c.state.policyRate + (isEn ? '%' : '') + ')';
    }) : [];
    var archetypes = Array.isArray(M.ARCHETYPES) ? M.ARCHETYPES.map(function (a) {
      return isEn ? (a.nameEn || a.titleEn || a.id) : (a.nameTr || a.titleTr || a.id);
    }) : [];
    var crises = Array.isArray(M.HISTORICAL_CASES) ? M.HISTORICAL_CASES.map(function (h) {
      return isEn ? (h.nameEn || h.titleEn || h.id) : (h.nameTr || h.titleTr || h.id);
    }) : [];
    return {
      economies: countries,
      archetypes: archetypes,
      historicalCrises: crises
    };
  }

  // Deterministic post-processing guard: eliminates accidental internal variable leaks & Unicode glitches
  function sanitizeAiReply(reply, isEn) {
    var s = String(reply || '');
    // Normalize non-breaking Unicode spaces & hyphens that break readability and TTS
    s = s.replace(/[\u00A0\u202F\u2000-\u200B\u205F\u3000]/g, ' ');
    s = s.replace(/[\u2010\u2011\u2012]/g, '-');
    if (!isEn) {
      s = s.replace(/\bLIVE_SIMULATION_STATE\b/g, 'canlı simülasyon verileri');
      s = s.replace(/\bACTIVE_UI_CONTROLS\b/g, 'ekrandaki politika kolları');
      s = s.replace(/\bEKRANDAKI_GERCEK_ARACLAR\b/g, 'ekrandaki politika kolları');
      s = s.replace(/\bVERIFIED_COUNTERFACTUAL_ENGINE_RESULT\b/g, 'hesaplanan karşı-olgusal sonuç');
      s = s.replace(/\btransmissionBroken\s*[:=]\s*true\b/gi, 'kredi aktarım kanalı kırık');
      s = s.replace(/\btransmissionBroken\s*[:=]\s*false\b/gi, 'kredi aktarım kanalı açık');
      s = s.replace(/\btransmissionBroken\b/g, 'kredi aktarım kırılması');
      s = s.replace(/\brawScore\s*[:=]\s*/gi, 'ham skor ');
      s = s.replace(/\brawScore\b/g, 'ham skor');
      s = s.replace(/"?Financial Stability"?/g, 'Finansal İstikrar');
      s = s.replace(/"?Recession Risk"?/g, 'Resesyon Riski');
      s = s.replace(/"?Hawkish"?/g, 'Şahin');
      s = s.replace(/"?Dovish"?/g, 'Güvercin');
      s = s.replace(/\boutput\s*gap\b/gi, 'çıktı açığı');
      s = s.replace(/\bexpectationRegime\b/g, 'beklenti rejimi');
      s = s.replace(/\btrustIndex\b/g, 'güven endeksi');
      s = s.replace(/\bpolicyRate\b/g, 'politika faizi');
      s = s.replace(/\bgdpGrowth\b/g, 'GSYH büyümesi');
      s = s.replace(/\bQuarter\s*0\b|\bQ0\b/g, 'Başlangıç');
      s = s.replace(/\bQ([1-9]|1[0-6])\b/g, '$1. Çeyrek');
      s = s.replace(/\b(\d+)\s*bps\b/gi, '$1 baz puan');
      s = s.replace(/\bLTV\b/g, 'Konut Kredisi Üst Limiti');
      s = s.replace(/\bDSTI\b/g, 'Hanehalkı Borç / Gelir Sınırı');
    } else {
      s = s.replace(/\bLIVE_SIMULATION_STATE\b/g, 'live simulation data');
      s = s.replace(/\bACTIVE_UI_CONTROLS\b/g, 'active policy controls');
      s = s.replace(/\btransmissionBroken\s*[:=]\s*true\b/gi, 'credit transmission broken');
      s = s.replace(/\brawScore\s*[:=]\s*/gi, 'raw score ');
      s = s.replace(/\bQ0\b/g, 'Baseline');
    }
    // v1.6.7 (EC-BUG-202): Scrub raw LaTeX delimiters/macros so formulas render as clean readable text
    s = s.replace(/\\(?:text|mathrm|textbf|operatorname)\{([^{}]*)\}/g, '$1');
    s = s.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '($1 / $2)');
    s = s.replace(/\\approx/g, '≈').replace(/\\times/g, '×').replace(/\\cdot/g, '·');
    s = s.replace(/\\pm/g, '±').replace(/\\leq?/g, '≤').replace(/\\geq?/g, '≥').replace(/\\neq/g, '≠');
    s = s.replace(/\\Delta/g, 'Δ').replace(/\\pi/g, 'π').replace(/\\%/g, '%');
    s = s.replace(/\\\[|\\\]|\\\(|\\\)/g, '').replace(/\$\$/g, '');
    s = s.replace(/[ \t]{2,}/g, ' ');
    // Strip dangling unmatched markdown bold markers if upstream truncated
    var boldMatches = s.match(/\*\*/g);
    if (boldMatches && boldMatches.length % 2 === 1) {
      var lastBold = s.lastIndexOf('**');
      s = s.slice(0, lastBold) + s.slice(lastBold + 2);
    }
    return s.trim();
  }

  // Full EconChess Platform Knowledge Blueprint (v1.1.6 — Closed-World, Zero Hallucinations)
  var PLATFORM_BLUEPRINT_TR = [
    'ECONCHESS PLATFORM MİMARİSİ VE KAPALI DÜNYA BİLGİ TABANI:',
    '1. Sayfalar: 4 ana sayfa vardır — Ana Sayfa, Ülke ve Senaryo Seçimi (10 Seçilmiş Küresel Ekonomi, 6 Hazır Ülke Arketipi, 4 Tarihsel Kriz ve Serbest Senaryo Editörü), Canlı Politika Kokpiti (12 politika kaydırıcısı, Sözlü Yönlendirme, canlı göstergeler, 1.000 yapay zekâ ajanı ve 12 toplumsal ajan: Asgari Ücretli İşçi, Orta Gelirli Borçlu, KOBİ Sahibi, İhracatçı Sanayici, Ticari Banka Genel Müdürü, Yabancı Portföy Yatırımcısı, Sabit Gelirli Emekli, Tarım Üreticisi, Teknoloji Girişimcisi, İnşaat ve Konut Müteahhidi, Ekonomist ve Yerli Üst Gelir & Varlık Sahibi) ve Final Politika Raporu (5 eksenli performans ve güvenilirlik karnesi; 8. çeyrekte puan en az 60 ve Güven Endeksi en az 45 ise 9-16. Çeyrek 2. Politika Dönemi ve 3 Stratejik Hedef Seçimi açılır).',
    '2. Matematiksel Çekirdek: Yeni Keynesyen IS eğrisi, beklenti eklemeli Phillips eğrisi, 2 çeyreklik parasal aktarım gecikmesi, Taylor Kuralı, faiz paritesi döviz kuru, CDS risk primi, kamu borcu dinamiği, Okun ve doğal işsizlik oranı (NAIRU) işgücü dengesi, Gini gelir dağılımı, Ajan Güven Endeksi (0-100, söz-eylem çelişkisinde sert düşen, yavaş toparlanan asimetrik histerezis), Rasyonel/Karma/Uyarlayıcı beklenti rejimleri ve Güven 45 altındayken Kırık Kredi Aktarımı (faiz indirilse bile ticari kredi faizi yapışkan kalır).',
    '3. GERÇEK ÜLKE VE ARAÇ ENVANTERİ: Platformda 10 gerçek küresel ekonomi (Türkiye, ABD (Fed), Almanya (Euro Bölgesi), Birleşik Krallık (BoE), Japonya (BoJ), Çin (PBoC), İtalya (Euro Bölgesi), Fransa (Euro Bölgesi), Kanada (BoC), Brezilya (BCB)), 6 ülke arketipi, 4 tarihsel kriz ve Serbest Senaryo Editörü bulunur. Kokpitteki gerçek politika araçları 12 kaydırıcı (Politika Faizi, Maliye Dengesi, Gelir/Kurumlar/KDV Vergisi, Kamu Harcaması, LTV, DSTI, TL Zorunlu Karşılık, Döviz Müdahalesi, Kredi Tavanı vb.) ve Sözlü Yönlendirmedir. Bu listede olmayan bir ülke veya araç sorulursa, EconChess\'te bulunmadığını doğal biçimde belirt ve eldeki gerçek araçlarla çözüm öner.',
    '4. DİL VE TEMİZLİK KURALI (KESİN): Yanıtlarında ASLA İngilizce kod değişkeni, sistem etiketi veya JSON anahtarı yazma (ör. "LIVE_SIMULATION_STATE", "policyRate", "trustIndex", "expectationRegime", "Q0", "Q8", "bps", "LTV", "DSTI" KESİNLİKLE YASAKTIR). Yüzdeleri her zaman Türkçe standartta yaz ("%30.1" veya "%36", asla "30.1 %" yazma). Daima doğal, akıcı ve saygın Türkçe iktisat dili kullan.'
  ].join(' ');

  var PLATFORM_BLUEPRINT_EN = [
    'ECONCHESS PLATFORM ARCHITECTURE & CLOSED-WORLD KNOWLEDGE:',
    '1. Pages: Landing, Scenario Setup (10 Selected Global Economies, 6 Country Archetypes, 4 Historical Crises, and Custom Scenario Editor), Policy Cockpit (12 policy sliders, Forward Guidance, live macro indicators, 1,000 heterogeneous Monte Carlo households and 12 societal agents including University Economist and High-Income Asset Holder), and Final Policy Report (5-axis Macroeconomic & Credibility Scorecard; Term 2 Quarters 9-16 with Strategic Priority Selection unlocks at Quarter 8 when Score >= 60 and Agent Trust >= 45).',
    '2. Mathematical Core: New Keynesian IS curve, expectations-augmented Phillips curve, 2-quarter monetary transmission lag, Taylor Rule, UIP exchange rate, CDS spread, debt dynamics, Okun + NAIRU labor clearing, Lorenz/Gini equity, Agent Trust Index (0-100 with asymmetric hysteresis), Rational/Mixed/Adaptive expectation regimes, and Broken Credit Transmission when Trust < 45.',
    '3. CLOSED-WORLD RULE (STRICT): Recommend ONLY economies, archetypes, and historical crises present in the provided platform catalog (Turkey, US, Germany, UK, Japan, China, Italy, France, Canada, Brazil, plus the 6 archetypes and 4 historical crises). NEVER invent non-existent countries (e.g., Poland, Argentina, Greece). Recommend ONLY the 12 active on-screen sliders plus Forward Guidance. NEVER leak internal system labels or variable names like LIVE_SIMULATION_STATE, policyRate, or Q0.'
  ].join(' ');

  function computeRootCauseDiagnostics(st, pol, isEn) {
    if (!st || !pol) return null;
    var M = root.EconChessMath;
    var rc = (M && typeof M.computeLiveRiskCompass === 'function')
      ? M.computeLiveRiskCompass(st, pol, null)
      : { inflationPressure: 50, recessionRisk: 50, financialStability: 60 };
    var realRate = Number((Number(pol.policyRate || 0) - Number(st.inflation || 0)).toFixed(1));
    var dRate = Number((Number(pol.policyRate || 0) - Number(st.policyRate || 0)).toFixed(1));
    var finDrags = [];
    if (Number(st.npl || 0) > 3.5) {
      var nplPen = Math.round(Math.max(0, Number(st.npl) - 3.0) * 3.8);
      finDrags.push(isEn ? ('High NPL (' + Number(st.npl).toFixed(1) + '%, -' + nplPen + ' pts)') : ('Yüksek Takipteki Kredi / NPL (%' + Number(st.npl).toFixed(1) + ', -' + nplPen + ' puan)'));
    }
    if (Number(st.cds || 0) > 180) {
      var cdsPen = Math.round(Math.max(0, Number(st.cds) - 150) * 0.06);
      finDrags.push(isEn ? ('Elevated CDS (' + Math.round(st.cds) + ' bp, -' + cdsPen + ' pts)') : ('Yüksek CDS risk primi (' + Math.round(st.cds) + ' bp, -' + cdsPen + ' puan)'));
    }
    if (Math.abs(dRate) >= 2.0) {
      finDrags.push(isEn ? ('Abrupt rate move (' + (dRate > 0 ? '+' : '') + dRate + ' pp)') : ('Ani faiz değişimi (' + (dRate > 0 ? '+' : '') + dRate + ' puan)'));
    }
    if (realRate < 0) {
      finDrags.push(isEn ? ('Negative real rate (' + realRate + ' pp, -10 pts)') : ('Negatif reel faiz (' + realRate + ' puan, -10 puan)'));
    }
    var recDrags = [];
    if (realRate > 5.0) recDrags.push(isEn ? ('Overly tight real rate (+' + realRate + ' pp)') : ('Aşırı sıkı reel faiz (+' + realRate + ' puan)'));
    if (Number(st.unemployment || 0) >= 9.5) recDrags.push(isEn ? ('Elevated unemployment (' + Number(st.unemployment).toFixed(1) + '%)') : ('Yüksek işsizlik (%' + Number(st.unemployment).toFixed(1) + ')'));
    if (Number(pol.govSpending || 26) < 23.0) recDrags.push(isEn ? ('Tight fiscal spending (' + Number(pol.govSpending).toFixed(1) + '%)') : ('Daraltıcı kamu harcaması (%' + Number(pol.govSpending).toFixed(1) + ')'));

    var infDrags = [];
    if (realRate < 0) infDrags.push(isEn ? ('Negative real rate (' + realRate + ' pp)') : ('Negatif reel faiz (' + realRate + ' puan)'));
    if (Number(pol.govSpending || 26) > 29.0) infDrags.push(isEn ? ('High fiscal spending (' + Number(pol.govSpending).toFixed(1) + '%)') : ('Yüksek kamu harcaması (%' + Number(pol.govSpending).toFixed(1) + ')'));
    if (Number(st.inflation || 0) > 10.0) infDrags.push(isEn ? ('Inflation inertia & 2-quarter transmission lag') : ('Enflasyon ataleti ve 2 çeyreklik aktarım gecikmesi'));

    return {
      inflationPressure: rc.inflationPressure,
      recessionRisk: rc.recessionRisk,
      financialStability: rc.financialStability,
      financialStabilityDrags: finDrags,
      recessionDrivers: recDrags,
      inflationDrivers: infDrags
    };
  }

  function runPolicyCounterfactualScanner(app) {
    if (!app || !app.currentState || !app.policy || !root.EconChessMath || typeof root.EconChessMath.stepMacro !== 'function') {
      return [];
    }
    var isEn = app.lang === 'en';
    var M = root.EconChessMath;
    var baseSt = app.currentState;
    var basePol = app.policy;
    var inst = app.institutional || {};
    var prevGuid = (app.history && app.history.length) ? (app.history[app.history.length - 1].policy.guidance || 'neutral') : (basePol.guidance || 'neutral');

    var candidates = [
      { id: 'hold', nameTr: 'Mevcut Ayarları Koru', nameEn: 'Keep Current Settings', mod: {} },
      { id: 'cut2', nameTr: 'Kademeli Faiz İndirimi (-2,0p)', nameEn: 'Gradual Rate Cut (-2.0pp)', mod: { policyRate: Math.max(0, Number((basePol.policyRate - 2.0).toFixed(2))) } },
      { id: 'hike2', nameTr: 'Kademeli Faiz Artışı (+2,0p)', nameEn: 'Gradual Rate Hike (+2.0pp)', mod: { policyRate: Math.min(65, Number((basePol.policyRate + 2.0).toFixed(2))) } },
      { id: 'jobs_pkg', nameTr: 'İstihdam Paketi (Kamu +2p, Vergi Yükü -3p)', nameEn: 'Jobs Package (Gov Spend +2pp, Tax Wedge -3pp)', mod: { govSpending: Math.min(55, Number((basePol.govSpending + 2.0).toFixed(1))), taxWedge: Math.max(15, Math.round((basePol.taxWedge || 32) - 3)) } },
      { id: 'fiscal_tight', nameTr: 'Mali Disiplin (Kamu -2p)', nameEn: 'Fiscal Discipline (Gov Spend -2pp)', mod: { govSpending: Math.max(12, Number((basePol.govSpending - 2.0).toFixed(1))) } },
      { id: 'credit_ease', nameTr: 'Banka/Kredi Rahatlatma (Zorunlu Karşılık -3p, Konut Limiti +5p)', nameEn: 'Credit Relief (RRR -3pp, LTV +5pp)', mod: { tlReserveReq: Math.max(2, Math.round((basePol.tlReserveReq || 10) - 3)), ltvLimit: Math.min(90, Math.round((basePol.ltvLimit || 70) + 5)) } }
    ];

    var results = [];
    var holdNext = null;
    for (var i = 0; i < candidates.length; i++) {
      var c = candidates[i];
      try {
        var polCopy = Object.assign({}, basePol, c.mod);
        var stCopy = JSON.parse(JSON.stringify(baseSt));
        var res = M.stepMacro(stCopy, polCopy, inst, null, null, prevGuid);
        var ns = res && res.nextState ? res.nextState : null;
        if (!ns) continue;
        var rcNext = (typeof M.computeLiveRiskCompass === 'function') ? M.computeLiveRiskCompass(ns, polCopy, inst) : { financialStability: 60 };
        var row = {
          id: c.id,
          move: isEn ? c.nameEn : c.nameTr,
          nextInflation: Number(ns.inflation.toFixed(1)),
          nextUnemp: Number(ns.unemployment.toFixed(1)),
          nextGrowth: Number(ns.gdpGrowth.toFixed(1)),
          nextCds: Math.round(ns.cds),
          nextNpl: Number((ns.npl || 0).toFixed(1)),
          nextFinStab: rcNext.financialStability
        };
        if (i === 0) holdNext = row;
        if (holdNext) {
          row.vsHoldCpi = Number((row.nextInflation - holdNext.nextInflation).toFixed(2));
          row.vsHoldUnemp = Number((row.nextUnemp - holdNext.nextUnemp).toFixed(2));
          row.vsHoldGrowth = Number((row.nextGrowth - holdNext.nextGrowth).toFixed(2));
          row.vsHoldCds = row.nextCds - holdNext.nextCds;
          row.vsHoldFinStab = row.nextFinStab - holdNext.nextFinStab;
        }
        results.push(row);
      } catch (_) {}
    }
    return results;
  }

  function buildLiveContextSnapshot(app) {
    var page = (app && app.currentPage) || 'landing';
    var isEn = app && app.lang === 'en';
    var st = (app && app.currentState) || (app && app.setup && app.setup.state) || null;
    var pol = (app && app.policy) || (app && app.setup && app.setup.policy) || null;
    var lastCommitted = (app && app.history && app.history.length) ? app.history[app.history.length - 1] : null;
    var prevPol = lastCommitted ? lastCommitted.policy : null;
    var scenarioName = (app && (app.scenarioLabel || app.scenarioName || app.archetypeNameTr || (app.setup && (isEn ? (app.setup.titleEn || app.setup.nameEn || app.setup.name) : (app.setup.titleTr || app.setup.nameTr || app.setup.name))))) || (isEn ? 'Selected Economy' : 'Seçili Ekonomi');
    if (isEn && app && app.archetypeNameEn) scenarioName = app.archetypeNameEn;
    var quarter = (app && typeof app.quarter === 'number') ? app.quarter : 0;

    var dRate = (pol && prevPol) ? Number((pol.policyRate - prevPol.policyRate).toFixed(2)) : 0;
    var dSpend = (pol && prevPol) ? Number((pol.govSpending - prevPol.govSpending).toFixed(1)) : 0;
    var realRate = (st && pol) ? Number((pol.policyRate - st.inflation).toFixed(1)) : 0;

    // Detect unsaved slider draft changes currently set on screen before user clicks "Calculate Quarter"
    var unsavedDrafts = [];
    if (pol && prevPol && page === 'cockpit') {
      var checkPairs = [
        ['policyRate', isEn ? 'Policy Rate' : 'Politika Faizi', '%'],
        ['govSpending', isEn ? 'Gov. Spending' : 'Kamu Harcamaları', '%'],
        ['taxWedge', isEn ? 'Payroll Tax Burden' : 'Ücret Vergi Yükü', '%'],
        ['corpTaxRate', isEn ? 'Corporate Tax' : 'Kurumlar Vergisi', '%'],
        ['tlReserveReq', isEn ? 'Reserve Requirement' : 'Zorunlu Karşılık', '%'],
        ['ltvLimit', isEn ? 'Mortgage Cap' : 'Konut Kredisi Üst Limiti', '%'],
        ['dstiLimit', isEn ? 'Debt/Income Cap' : 'Borç/Gelir Sınırı', '%'],
        ['tariffRate', isEn ? 'Import Tariff' : 'Gümrük Tarifesi', '%'],
        ['exportSubsidy', isEn ? 'Export Subsidy' : 'İhracat Teşviki', '%'],
        ['guidance', isEn ? 'Forward Guidance' : 'Sözlü Yönlendirme', '']
      ];
      for (var cp = 0; cp < checkPairs.length; cp++) {
        var k = checkPairs[cp][0], lbl = checkPairs[cp][1], unit = checkPairs[cp][2];
        if (pol[k] !== undefined && prevPol[k] !== undefined && String(pol[k]) !== String(prevPol[k])) {
          unsavedDrafts.push(lbl + ': ' + prevPol[k] + unit + ' -> ' + pol[k] + unit);
        }
      }
    }

    var topStressed = [];
    var calmestGroup = null;
    var cohortPulse = [];
    if (app && Array.isArray(app.latestAgents) && app.latestAgents.length) {
      var sortedAg = app.latestAgents.slice().sort(function (a, b) { return (b.stress || 0) - (a.stress || 0); });
      topStressed = sortedAg.slice(0, 3).map(function (a) {
        return { code: a.code, role: isEn ? a.roleEn : a.roleTr, stress: a.stress, trust: a.trust, metric: (a.metricLabel || '') + ' ' + (a.metricVal || '') };
      });
      var lastAg = sortedAg[sortedAg.length - 1];
      if (lastAg) calmestGroup = { code: lastAg.code, role: isEn ? lastAg.roleEn : lastAg.roleTr, stress: lastAg.stress, trust: lastAg.trust };
      cohortPulse = app.latestAgents.map(function (a) {
        return {
          code: a.code,
          role: isEn ? a.roleEn : a.roleTr,
          count: a.cohortCount || 0,
          stress: a.stress,
          trust: a.trust,
          incPct: a.incPct,
          dsti: a.dsti,
          quote: a.quote
        };
      });
    }

    var hh = app && app.households ? app.households : null;
    var hhSummary = hh ? {
      count: hh.householdCount || (hh.agents ? hh.agents.length : 1000),
      gini: Number(Number(hh.gini || 0).toFixed(3)),
      palmaRatio: Number(Number(hh.palmaRatio || 0).toFixed(2)),
      fragileCount: hh.fragileCount || 0,
      defaultRatePct: Number(Number(hh.defaultRate || 0).toFixed(1)),
      unemployedCount: hh.unemployedCount || 0,
      avgKitchenCpi: Number(Number(hh.avgMutfakEnflasyonu || 0).toFixed(1)),
      avgDsti: Number(Number(hh.avgDsti || 0).toFixed(1)),
      avgStress: Number(Number(hh.avgStress || 0).toFixed(1))
    } : null;

    var recentTrend = (app && Array.isArray(app.history) ? app.history.slice(-3) : []).map(function (h) {
      return {
        q: h.quarter,
        rate: Number(Number(h.policy.policyRate || 0).toFixed(1)),
        cpi: Number(Number(h.state.inflation || 0).toFixed(1)),
        unemp: Number(Number(h.state.unemployment || 0).toFixed(1)),
        gdpG: Number(Number(h.state.gdpGrowth || 0).toFixed(1)),
        cds: Math.round(h.state.cds || 0),
        npl: Number(Number(h.state.npl || 0).toFixed(1))
      };
    });

    return {
      page: page,
      lang: isEn ? 'en' : 'tr',
      scenarioName: scenarioName,
      quarter: quarter,
      periodLabel: formatPeriodLabel(quarter, (app && app.maxQuarters) || 8, isEn),
      maxQuarters: (app && app.maxQuarters) || 8,
      socraticMode: !!(app && app.aiSocraticMode),
      pendingPressTopic: (app && app.pendingPressQuestion) ? app.pendingPressQuestion.topic : null,
      aiMode: (app && app.aiMode) ? app.aiMode : 'smart',
      latestBriefing: (app && app.aiBriefing) ? {
        quarter: app.aiBriefing.quarter,
        source: app.aiBriefing.source,
        equationAutopsy: app.aiBriefing.equationAutopsy,
        riskNote: app.aiBriefing.riskNote,
        mpcVoices: (app.aiBriefing.mpcVoices || []).map(function (v) { return (v.role || '') + ': ' + (v.comment || ''); })
      } : null,
      latestEquations: (app && Array.isArray(app.history) && app.history.length && app.history[app.history.length - 1].equations)
        ? app.history[app.history.length - 1].equations : null,
      state: st ? {
        inflation: Number(Number(st.inflation || 0).toFixed(1)),
        policyRate: Number(Number(st.policyRate || 0).toFixed(1)),
        realRate: realRate,
        gdpGrowth: Number(Number(st.gdpGrowth || 0).toFixed(1)),
        outputGap: Number(Number(st.outputGap || 0).toFixed(1)),
        unemployment: Number(Number(st.unemployment || 0).toFixed(1)),
        cds: Math.round(st.cds || 0),
        npl: Number(Number(st.npl || 0).toFixed(1)),
        car: Number(Number(st.car || 0).toFixed(1)),
        nim: Number(Number(st.nim || 0).toFixed(1)),
        fxRate: Number(Number(st.fxRate || 0).toFixed(2)),
        fxReserves: Number(Number(st.fxReserves || 0).toFixed(1)),
        reserveMonths: Number(Number(st.reserveMonths || 0).toFixed(1)),
        debtGdp: Number(Number(st.debtGdp || 0).toFixed(1)),
        budgetBalance: Number(Number(st.budgetBalance || 0).toFixed(1)),
        tradeBalance: Number(Number(st.tradeBalance || 0).toFixed(1)),
        reer: Number(Number(st.reer || 100).toFixed(1)),
        pmi: Number(Number(st.pmi || 50).toFixed(1)),
        gini: Number(Number(st.gini || 0).toFixed(3)),
        credibility: Math.round(st.credibility || 50),
        trustIndex: Math.round(st.trustIndex !== undefined ? st.trustIndex : (st.credibility || 65)),
        expectationRegime: st.expectationRegime || 'mixed',
        transmissionBroken: !!st.transmissionBroken,
        commercialLoanRate: Number(Number(st.commercialLoanRate || 0).toFixed(1))
      } : null,
      riskCompass: computeRootCauseDiagnostics(st, pol, isEn),
      households: hhSummary,
      termNumber: (app && app.termNumber) || 1,
      mandatePriority: (app && app.mandatePriority) || null,
      unsavedDraftChanges: unsavedDrafts,
      recentTrend: recentTrend,
      policy: pol ? {
        policyRate: Number(Number(pol.policyRate || 0).toFixed(1)),
        govSpending: Number(Number(pol.govSpending || 0).toFixed(1)),
        payrollTaxBurden: Math.round(pol.taxWedge || 0),
        corporateTax: Math.round(pol.corpTaxRate || 0),
        mortgageLoanCap: Math.round(pol.ltvLimit || 0),
        householdDebtIncomeCap: Math.round(pol.dstiLimit || 0),
        tlReserveReq: Math.round(pol.tlReserveReq || 0),
        rediscountQuota: Math.round(pol.rediscountQuota || 0),
        tariffRate: Number(Number(pol.tariffRate || 0).toFixed(1)),
        exportSubsidy: Number(Number(pol.exportSubsidy || 0).toFixed(1)),
        guidance: pol.guidance || 'neutral'
      } : null,
      recentDelta: { policyRate: dRate, govSpending: dSpend },
      topStressed: topStressed,
      calmestGroup: calmestGroup,
      cohortPulse: cohortPulse
    };
  }

  function buildFullAutopsyContext(app) {
    if (!app) return null;
    var isEn = app.lang === 'en';
    var rep = app._lastReportData || {};
    var sc = rep.scorecard || null;
    var hist = (app.history || []).map(function (h) {
      return {
        period: h.quarter === 0 ? (isEn ? 'Baseline' : 'Başlangıç') : (isEn ? ('Q' + h.quarter) : (h.quarter + '. Çeyrek')),
        policyRate: Number(Number(h.policy.policyRate || 0).toFixed(1)),
        govSpending: Number(Number(h.policy.govSpending || 0).toFixed(1)),
        taxWedge: Math.round(h.policy.taxWedge || 0),
        inflation: Number(Number(h.state.inflation || 0).toFixed(1)),
        gdpGrowth: Number(Number(h.state.gdpGrowth || 0).toFixed(1)),
        unemployment: Number(Number(h.state.unemployment || 0).toFixed(1)),
        cds: Math.round(h.state.cds || 0),
        fxReserves: Number(Number(h.state.fxReserves || 0).toFixed(1)),
        gini: Number(Number(h.state.gini || 0).toFixed(3)),
        credibility: Math.round(h.state.credibility || 50)
      };
    });
    var sectors = (app.latestAgents || []).map(function (a) {
      return { role: isEn ? a.roleEn : a.roleTr, stress: a.stress };
    });
    return {
      scorecard: sc,
      history: hist,
      allSectors: sectors
    };
  }

  // Feature 1: Counterfactual "What-If" Engine
  function runCounterfactualCheck(userText, app) {
    if (!app || !app.currentState || !app.policy || !root.EconChessMath || typeof root.EconChessMath.stepMacro !== 'function') {
      return null;
    }
    var q = String(userText || '').toLowerCase();
    var isWhatIf = /(ne olurdu|olsaydı|yapsaydım|yapsam|artırsam|indirsem|düşürsem|what if|what-if|counterfactual|faiz testi|rate test|\+2 puan|\-2 puan)/i.test(q);
    if (!isWhatIf) return null;

    var basePol = JSON.parse(JSON.stringify(app.policy));
    var altPol = JSON.parse(JSON.stringify(app.policy));
    var isEn = app.lang === 'en';
    var changeDescTr = '';
    var changeDescEn = '';

    var rateMatch = q.match(/(?:faiz[iı]?|rate)[^0-9+\-]*([+\-]?\d+(?:[.,]\d+)?)/i) || q.match(/%(\d+(?:[.,]\d+)?)/);
    var spendMatch = q.match(/(?:kamu|harcama|spending)[^0-9+\-]*([+\-]?\d+(?:[.,]\d+)?)/i);

    if (spendMatch) {
      var sVal = parseFloat(spendMatch[1].replace(',', '.'));
      if (isFinite(sVal)) {
        if (/artır|yükselt|increase|\+/.test(q) && sVal <= 10) altPol.govSpending = Math.min(55, Number((basePol.govSpending + sVal).toFixed(1)));
        else if (/azalt|kıs|düşür|cut|reduce|\-/.test(q) && sVal <= 10) altPol.govSpending = Math.max(12, Number((basePol.govSpending - Math.abs(sVal)).toFixed(1)));
        else altPol.govSpending = Math.max(12, Math.min(55, sVal));
        changeDescTr = 'Kamu harcamaları %' + basePol.govSpending.toFixed(1) + ' yerine %' + altPol.govSpending.toFixed(1);
        changeDescEn = 'Gov. spending ' + altPol.govSpending.toFixed(1) + '% instead of ' + basePol.govSpending.toFixed(1) + '%';
      }
    } else if (rateMatch) {
      var rVal = parseFloat(rateMatch[1].replace(',', '.'));
      if (isFinite(rVal)) {
        if (/artır|yükselt|hike|raise|\+/.test(q) && rVal <= 15 && !/%/.test(rateMatch[0])) {
          altPol.policyRate = Math.min(65, Number((basePol.policyRate + Math.abs(rVal)).toFixed(2)));
        } else if (/indir|düşür|cut|lower|\-/.test(q) && rVal <= 15 && !/%/.test(rateMatch[0])) {
          altPol.policyRate = Math.max(0, Number((basePol.policyRate - Math.abs(rVal)).toFixed(2)));
        } else {
          altPol.policyRate = Math.max(0, Math.min(65, rVal));
        }
        changeDescTr = 'Politika faizi %' + basePol.policyRate.toFixed(2) + ' yerine %' + altPol.policyRate.toFixed(2);
        changeDescEn = 'Policy rate ' + altPol.policyRate.toFixed(2) + '% instead of ' + basePol.policyRate.toFixed(2) + '%';
      }
    } else {
      altPol.policyRate = Math.min(65, Number((basePol.policyRate + 2.0).toFixed(2)));
      changeDescTr = 'Politika faizi +2,0 puan artırılarak %' + altPol.policyRate.toFixed(2) + ' yapıldığında';
      changeDescEn = 'Raising policy rate by +2.0 pp to ' + altPol.policyRate.toFixed(2) + '%';
    }

    try {
      var baseRes = root.EconChessMath.stepMacro(JSON.parse(JSON.stringify(app.currentState)), basePol, app.institutional, null, app.households);
      var altRes = root.EconChessMath.stepMacro(JSON.parse(JSON.stringify(app.currentState)), altPol, app.institutional, null, app.households);
      var b = baseRes.nextState;
      var a = altRes.nextState;
      return {
        label: isEn ? changeDescEn : changeDescTr,
        dInflation: Number((a.inflation - b.inflation).toFixed(2)),
        dGrowth: Number((a.gdpGrowth - b.gdpGrowth).toFixed(2)),
        dUnemp: Number((a.unemployment - b.unemployment).toFixed(2)),
        dCds: Math.round(a.cds - b.cds),
        dLoan: Number(((a.commercialLoanRate || 0) - (b.commercialLoanRate || 0)).toFixed(2)),
        altInflation: Number(a.inflation.toFixed(1)),
        altGrowth: Number(a.gdpGrowth.toFixed(1)),
        altCds: Math.round(a.cds)
      };
    } catch (_) {
      return null;
    }
  }

  // Feature 3: Live MPC Press Conference Journalist Question
  function pushPressConferenceQuestion(app, quarter, nextState, prevState, policy) {
    if (!app || !nextState || !policy) return;
    var isEn = app.lang === 'en';
    var realRate = Number((policy.policyRate - nextState.inflation).toFixed(1));
    var dRes = prevState ? Number((nextState.fxReserves - prevState.fxReserves).toFixed(1)) : 0;
    var dUnemp = prevState ? Number((nextState.unemployment - prevState.unemployment).toFixed(1)) : 0;
    var topic = 'tradeoff';
    var qTr = '';
    var qEn = '';

    if (realRate < -1.0) {
      topic = 'negative_real_rate';
      qTr = '[PPK Basın Toplantısı — ' + quarter + '. Çeyrek Muhabir Sorusu] Sayın Başkan, enflasyon %' + nextState.inflation.toFixed(1) + ' iken politika faizini %' + policy.policyRate.toFixed(1) + ' düzeyinde tutarak negatif reel faiz (' + realRate + '%) verdiniz. Kur geçişkenliği ve CDS (' + Math.round(nextState.cds) + ' bp) riskini nasıl kontrol etmeyi planlıyorsunuz?';
      qEn = '[MPC Press Conference — Quarter ' + quarter + ' Reporter] Governor, with inflation at ' + nextState.inflation.toFixed(1) + '% and your policy rate at ' + policy.policyRate.toFixed(1) + '%, real rates are negative (' + realRate + '%). How do you plan to contain FX pass-through and CDS (' + Math.round(nextState.cds) + ' bp)?';
    } else if (dRes <= -4.0) {
      topic = 'reserve_drain';
      qTr = '[PPK Basın Toplantısı — ' + quarter + '. Çeyrek Muhabir Sorusu] Sayın Başkan, bu çeyrekte brüt resmi rezervler ' + root.EconChessMath.formatReserves(Math.abs(dRes), false) + ' gerileyerek ' + root.EconChessMath.formatReserves(nextState.fxReserves, false) + ' seviyesine indi. Rezerv tamponunu koruma stratejiniz nedir?';
      qEn = '[MPC Press Conference — Quarter ' + quarter + ' Reporter] Governor, gross official reserves declined by ' + root.EconChessMath.formatReserves(Math.abs(dRes), true) + ' this quarter to ' + root.EconChessMath.formatReserves(nextState.fxReserves, true) + '. What is your strategy to safeguard reserve buffers?';
    } else if (dUnemp >= 0.4 || nextState.gdpGrowth < 0.2) {
      topic = 'growth_cost';
      qTr = '[PPK Basın Toplantısı — ' + quarter + '. Çeyrek Muhabir Sorusu] Sayın Başkan, reel büyüme %' + nextState.gdpGrowth.toFixed(1) + ' ve işsizlik %' + nextState.unemployment.toFixed(1) + ' seviyesine geldi. Enflasyonu düşürme pahasına reel sektörde aşırı soğuma riskini nasıl değerlendiriyorsunuz?';
      qEn = '[MPC Press Conference — Quarter ' + quarter + ' Reporter] Governor, real growth is at ' + nextState.gdpGrowth.toFixed(1) + '% with unemployment at ' + nextState.unemployment.toFixed(1) + '%. How do you address concerns of an excessive real-economy slowdown?';
    } else {
      topic = 'credibility';
      qTr = '[PPK Basın Toplantısı — ' + quarter + '. Çeyrek Muhabir Sorusu] Sayın Başkan, ticari kredi faizleri %' + Number(nextState.commercialLoanRate || 0).toFixed(1) + ' ve enflasyon %' + nextState.inflation.toFixed(1) + ' bandında seyrediyor. Önümüzdeki çeyrekte KOBİ kredileri ile fiyat istikrarı arasındaki dengeyi nasıl kuracaksınız?';
      qEn = '[MPC Press Conference — Quarter ' + quarter + ' Reporter] Governor, commercial loan rates stand at ' + Number(nextState.commercialLoanRate || 0).toFixed(1) + '% with inflation at ' + nextState.inflation.toFixed(1) + '%. How will you balance SME credit access and price stability next quarter?';
    }

    if (!Array.isArray(app.aiChatHistory)) app.aiChatHistory = [];
    app.pendingPressQuestion = { quarter: quarter, topic: topic, answered: false };
    app.aiChatHistory.push({ role: 'press', text: isEn ? qEn : qTr });
    hasUnreadPress = !isOpen;
    syncFabUnreadBadge();
    if (isOpen) renderMessages(app);
  }

  function evaluatePressDefense(userText, app) {
    if (!app || !app.pendingPressQuestion || app.pendingPressQuestion.answered || !app.currentState) return null;
    if (app.page === 'report' || app.page === 'setup' || app.page === 'landing') return null;
    var raw = String(userText || '').trim();
    var q = raw.toLowerCase();
    // Do NOT hijack normal diagnostic/analytical questions as PPK press conference statements
    var isDiagnosticQuestion = /\?\s*$/.test(raw) ||
      /(sence|neden|niye|ne yapmalıyım|ne yapayim|nerede hata|hata yaptım|başarısız|basarisiz|kaç|kac|nasıl|nasil|açıkla|acikla|hesapla|goodhart|okun|kydland|fedakarlık|fedakarlik|why did|what should i|explain|how did)/i.test(q);
    if (isDiagnosticQuestion) return null;
    var isEn = app.lang === 'en';
    var hasSubstance = q.length >= 24 && /(faiz|enflasyon|rezerv|bütçe|mali|kredi|beklenti|kredibilite|kur|büyüme|rate|inflation|reserve|fiscal|credit|expectation|credibility|fx|growth)/i.test(q);
    var delta = hasSubstance ? 2 : 1;
    app.currentState.credibility = Math.round(Math.max(10, Math.min(98, (app.currentState.credibility || 65) + delta)));
    app.pendingPressQuestion.answered = true;
    if (root.EconChessCockpit && typeof root.EconChessCockpit.renderKpiGrid === 'function') {
      root.EconChessCockpit.renderKpiGrid(app);
    }
    return isEn
      ? ('[Market Reaction to Press Briefing: Credibility +' + delta + ' pts -> ' + app.currentState.credibility + '/100]')
      : ('[Basın Toplantısı Piyasa Tepkisi: Kredibilite +' + delta + ' puan -> ' + app.currentState.credibility + '/100]');
  }

  function syncFabUnreadBadge() {
    var fab = document.getElementById('ec-ai-fab');
    if (!fab) return;
    if (hasUnreadPress) {
      fab.style.boxShadow = '0 0 0 3px rgba(245,220,155,0.85), 0 0 26px rgba(212,175,55,0.75)';
    } else {
      fab.style.boxShadow = '';
    }
  }

  // Phase 6: Proactive Pedagogical Insight Nudge Bubble
  function dismissNudge() {
    var box = document.getElementById('ec-ai-nudge');
    if (box) box.classList.add('ec-nudge-hidden');
    var fab = document.getElementById('ec-ai-fab');
    if (fab) fab.classList.remove('ec-fab-attention');
    activeNudge = null;
    if (nudgeHideTimer) {
      clearTimeout(nudgeHideTimer);
      nudgeHideTimer = null;
    }
  }

  function showNudge(app, topicId, textTr, textEn, promptTr, promptEn) {
    if (isOpen || shownNudgeTopics[topicId]) return;
    var box = document.getElementById('ec-ai-nudge');
    var kickerEl = document.getElementById('ec-ai-nudge-kicker');
    var textEl = document.getElementById('ec-ai-nudge-text');
    var fab = document.getElementById('ec-ai-fab');
    if (!box || !textEl) return;

    shownNudgeTopics[topicId] = true;
    var isEn = app && app.lang === 'en';
    activeNudge = {
      topicId: topicId,
      prompt: isEn ? promptEn : promptTr
    };

    if (kickerEl) kickerEl.textContent = isEn ? 'Macro Insight' : 'İktisadi İpucu';
    textEl.textContent = isEn ? textEn : textTr;
    box.classList.remove('ec-nudge-hidden');

    if (fab) {
      fab.classList.remove('ec-fab-attention');
      void fab.offsetWidth;
      fab.classList.add('ec-fab-attention');
    }

    if (nudgeHideTimer) clearTimeout(nudgeHideTimer);
    nudgeHideTimer = setTimeout(function () {
      dismissNudge();
    }, 16000);
  }

  function evaluateProactiveNudge(app, meta) {
    if (!app || isOpen) return;
    var trigger = (meta && meta.trigger) || '';
    var st = app.currentState;
    var pol = app.policy;
    var prev = meta && meta.prevState;

    if (trigger === 'report' && app.currentPage === 'report') {
      showNudge(
        app,
        'report_autopsy',
        'Raporunuz hazır! Hangi çeyrekte neyi farklı yapsaydınız sonucun nasıl değişeceğini birlikte inceleyelim mi?',
        'Your report is ready! Want a quarter-by-quarter autopsy of what you could have done differently?',
        'Ayrıntılı Rapor ve Karşı-Olgusal Analiz İste',
        'Request Detailed Policy Autopsy'
      );
      return;
    }

    if (trigger === 'quarter' && st && pol) {
      var dRate = prev ? (Number(pol.policyRate || 0) - Number(prev.policyRate || 0)) : 0;
      var realRate = Number(pol.policyRate || 0) - Number(st.inflation || 0);
      var dRes = prev ? (Number(st.fxReserves || 0) - Number(prev.fxReserves || 0)) : 0;
      var topStressed = (app.latestAgents || []).slice().sort(function (a, b) { return (b.stress || 0) - (a.stress || 0); })[0];

      // 0. PRIORITY-0 (v2.1.0): Policy Whipsaw / Extreme Shock Detector (fires immediately!)
      var histArr = Array.isArray(app.history) ? app.history : [];
      var prevDRate = 0;
      if (histArr.length >= 3) {
        var hPrev = histArr[histArr.length - 2];
        var hPrev2 = histArr[histArr.length - 3];
        if (hPrev && hPrev2 && hPrev.policy && hPrev2.policy) {
          prevDRate = Number(hPrev.policy.policyRate || 0) - Number(hPrev2.policy.policyRate || 0);
        }
      }
      var isWhipsawRev = (prevDRate * dRate < 0) && Math.abs(prevDRate) >= 12 && Math.abs(dRate) >= 12;
      if (isWhipsawRev) {
        var revTopic = 'whipsaw_rev_q' + app.quarter;
        showNudge(
          app,
          revTopic,
          'Ne yaptığının farkında mısın? Politika faizini ardışık çeyreklerde tersine savurdun (%' + Number(prev.policyRate || 0).toFixed(1) + ' → %' + Number(pol.policyRate || 0).toFixed(1) + ', ' + (dRate > 0 ? '+' : '') + dRate.toFixed(1) + ' puan). Bu ölçekte savrulma güveni sıfırlar ve piyasayı kilitler!',
          'Are you aware of what you just did? Reversing the policy rate wildly (' + Number(prev.policyRate || 0).toFixed(1) + '% → ' + Number(pol.policyRate || 0).toFixed(1) + '%, ' + (dRate > 0 ? '+' : '') + dRate.toFixed(1) + ' pp) destroys central bank credibility and locks up market transmission!',
          'Faizi ardışık çeyreklerde ' + (dRate > 0 ? '+' : '') + dRate.toFixed(1) + ' puan tersine savurmamın (policy whipsaw) kur, CDS, güven ve bankacılık bilançosuna yıkıcı etkisini açıklar mısın?',
          'Explain the destructive impact of my policy rate whipsaw (' + (dRate > 0 ? '+' : '') + dRate.toFixed(1) + ' pp reversal) on FX, CDS, credibility, and banking balance sheets.'
        );
        return;
      }
      if (Math.abs(dRate) >= 15) {
        var shockTopic = 'extreme_rate_q' + app.quarter;
        if (dRate <= -15) {
          showNudge(
            app,
            shockTopic,
            'Dur bir saniye! Enflasyon %' + Number(st.inflation || 0).toFixed(1) + ' iken faizi tek çeyrekte ' + dRate.toFixed(1) + ' puan indirip %' + Number(pol.policyRate || 0).toFixed(1) + ' yaptın. Reel faiz ' + realRate.toFixed(1) + ' puana gömüldü; kur ve CDS krizi kapıda!',
            'Hold on! Cutting the rate by ' + dRate.toFixed(1) + ' pp in one quarter down to ' + Number(pol.policyRate || 0).toFixed(1) + '% with CPI at ' + Number(st.inflation || 0).toFixed(1) + '% buries real rates at ' + realRate.toFixed(1) + ' pp—an FX and CDS crisis is imminent!',
            'Enflasyon %' + Number(st.inflation || 0).toFixed(1) + ' iken faizi tek çeyrekte ' + dRate.toFixed(1) + ' puan indirmemin yaratacağı kur şoku ve sermaye kaçışını canlı rakamlarımla analiz et.',
            'Analyze the FX shock and capital flight triggered by slashing rates ' + dRate.toFixed(1) + ' pp in a single quarter with ' + Number(st.inflation || 0).toFixed(1) + '% inflation.'
          );
        } else {
          showNudge(
            app,
            shockTopic,
            'Dikkat! Faizi tek çeyrekte +' + dRate.toFixed(1) + ' puan sıçratıp %' + Number(pol.policyRate || 0).toFixed(1) + ' yaptın. Bu ölçekte ani şok kredi piyasasını dondurur, KOBİ ve bankalarda takipteki kredileri patlatır!',
            'Warning! Hiking rates by +' + dRate.toFixed(1) + ' pp in one quarter to ' + Number(pol.policyRate || 0).toFixed(1) + '% freezes credit markets and triggers a surge in SME defaults and bank NPLs!',
            'Faizi tek çeyrekte +' + dRate.toFixed(1) + ' puan artırmamın kredi piyasası, işsizlik ve takipteki krediler (NPL) üzerindeki şok etkisini analiz et.',
            'Analyze the shock impact of hiking rates +' + dRate.toFixed(1) + ' pp in a single quarter on credit markets, unemployment, and bank NPLs.'
          );
        }
        return;
      }

      // 1. 2-Quarter Monetary Transmission Lag (especially Q1-Q3 rate hike)
      if ((app.quarter === 1 || app.quarter === 2) && dRate >= 1.0 && !shownNudgeTopics.transmission_lag) {
        showNudge(
          app,
          'transmission_lag',
          'Faizi artırdınız ama enflasyon ilk çeyrekte hemen düşmez — 2 çeyreklik aktarım gecikmesini öğrenmek ister misiniz?',
          'You raised rates, yet inflation does not fall instantly in Q1 — want to learn about the 2-quarter transmission lag?',
          'Politika faizini artırdığımda enflasyon neden ilk çeyrekte hemen düşmüyor? 2 çeyreklik aktarım gecikmesini canlı rakamlarımla açıklar mısın?',
          'Why does inflation not drop immediately in the first quarter after a rate hike? Explain the 2-quarter transmission lag with my live numbers.'
        );
        return;
      }

      // 2. Negative Real Rate & FX Pass-Through
      if (realRate <= -2.0 && !shownNudgeTopics.negative_real_rate) {
        showNudge(
          app,
          'negative_real_rate',
          'Reel faiz eksi bölgede (' + realRate.toFixed(1) + ' puan). Bunun kur ve CDS risk primini nasıl tetiklediğini öğrenmek ister misiniz?',
          'Real interest rates are negative (' + realRate.toFixed(1) + ' pp). Want to see how this drives FX pass-through and CDS?',
          'Şu an negatif reel faiz veriyorum. Bunun döviz kuru geçişkenliği, sermaye akımı ve CDS risk primi üzerindeki mekanizmasını canlı verilerimle anlatır mısın?',
          'My real interest rate is currently negative. Explain how this transmits into FX pass-through, capital flows, and CDS with my live numbers.'
        );
        return;
      }

      // 3. Sectoral Stress Spike
      if (topStressed && topStressed.stress >= 78 && !shownNudgeTopics.sector_stress) {
        showNudge(
          app,
          'sector_stress',
          topStressed.roleTr + ' kesiminde stres ' + topStressed.stress + '/100 seviyesine çıktı. Bunu mali dengeyi bozmadan nasıl hafifletebilirsiniz?',
          topStressed.roleEn + ' stress reached ' + topStressed.stress + '/100. Want to see how to ease this without breaking fiscal discipline?',
          topStressed.roleTr + ' kesimindeki stres ' + topStressed.stress + '/100 oldu. Enflasyonla mücadeleyi bozmadan bu kırılganlığı hangi araçlarla hafifletebilirim?',
          topStressed.roleEn + ' stress hit ' + topStressed.stress + '/100. Which policy levers can cushion this group without derailing disinflation?'
        );
        return;
      }

      // 4. Reserve Drain
      if (dRes <= -4.0 && !shownNudgeTopics.reserve_drain) {
        showNudge(
          app,
          'reserve_drain',
          'Brüt rezervlerde belirgin gerileme var. Rezerv tamponunun kur ve kredibiliteye etkisini incelemek ister misiniz?',
          'Gross reserves declined noticeably this quarter. Want to explore how reserve buffers anchor FX and credibility?',
          'Bu çeyrekte brüt rezervlerim geriledi. Rezerv tamponunun döviz kuru, CDS ve kredibilite üzerindeki rolünü canlı verilerimle açıklar mısın?',
          'My gross FX reserves fell this quarter. Explain how reserve buffers affect FX stability, CDS, and credibility using my live data.'
        );
        return;
      }

      // 5. High Tariff Trade-Off
      if (Number(pol.tariffRate || 0) >= 15 && !shownNudgeTopics.high_tariff) {
        showNudge(
          app,
          'high_tariff',
          'Gümrük tarifesi %' + Math.round(pol.tariffRate) + ' düzeyinde. İthalat enflasyonu ile yerli koruma ödünleşimini görmek ister misiniz?',
          'Customs tariff stands at ' + Math.round(pol.tariffRate) + '%. Want to examine the import-inflation vs. domestic-protection trade-off?',
          'Gümrük tarifesini yüksek tutmanın ithal enflasyon, cari denge ve yerli sanayi üzerindeki ödünleşimini canlı rakamlarımla anlatır mısın?',
          'Explain the trade-off between higher customs tariffs, imported inflation, current account balance, and domestic industry using my live figures.'
        );
      }
    }
  }

  function buildProactiveGreeting(snap) {
    var isEn = snap.lang === 'en';
    if (snap.page === 'cockpit' && snap.state && snap.policy) {
      if (snap.recentDelta.policyRate >= 1.0) {
        return isEn
          ? 'I see you raised the policy rate by +' + snap.recentDelta.policyRate + ' pp to ' + snap.policy.policyRate + '% (real rate ' + (snap.state.realRate >= 0 ? '+' : '') + snap.state.realRate + '%). Would you like to run a What-If check or evaluate the credit cost on households and SMEs?'
          : 'Politika faizini +' + snap.recentDelta.policyRate + ' puan artırarak %' + snap.policy.policyRate + ' seviyesine çıkardığınızı görüyorum (reel faiz ' + (snap.state.realRate >= 0 ? '+' : '') + '%' + snap.state.realRate + '). Karşı-olgusal bir "Ne Olurdu?" testi yapalım mı, yoksa KOBİ ve hanehalkı üzerindeki maliyetini mi inceleyelim?';
      }
      if (snap.recentDelta.policyRate <= -1.0) {
        return isEn
          ? 'You cut the policy rate by ' + snap.recentDelta.policyRate + ' pp to ' + snap.policy.policyRate + '% while inflation is ' + snap.state.inflation + '%. Would you like to test how this affects FX pass-through and sovereign CDS next quarter?'
          : 'Enflasyon %' + snap.state.inflation + ' düzeyindeyken politika faizini ' + snap.recentDelta.policyRate + ' puan indirip %' + snap.policy.policyRate + ' seviyesine çektiniz. Bunun gelecek çeyrekte kur geçişkenliği ve CDS risk primi üzerindeki etkisini birlikte test edelim mi?';
      }
      return isEn
        ? 'We are at ' + snap.periodLabel + ' in ' + snap.scenarioName + ' (Inflation ' + snap.state.inflation + '%, Policy Rate ' + snap.policy.policyRate + '%, Growth ' + snap.state.gdpGrowth + '%). Ask me anything about EconChess mechanics, run a What-If test, or switch to Reasoning Mode.'
        : snap.scenarioName + ' senaryosunda ' + snap.periodLabel + ' aşamasındayız (Enflasyon %' + snap.state.inflation + ', Faiz %' + snap.policy.policyRate + ', Büyüme %' + snap.state.gdpGrowth + '). EconChess mekaniklerini sorabilir, "Ne Olurdu?" testi yapabilir veya Muhakeme Modunu açabilirsiniz.';
    }
    if (snap.page === 'setup') {
      return isEn
        ? 'You are configuring ' + snap.scenarioName + '. Ask me how any initial indicator or policy lever works inside EconChess before launching.'
        : snap.scenarioName + ' senaryosunu kuruyorsunuz. Başlamadan önce herhangi bir göstergenin veya politika aracının EconChess içinde nasıl çalıştığını bana sorabilirsiniz.';
    }
    if (snap.page === 'report' && snap.state) {
      return isEn
        ? 'Your simulation report is ready (Final Inflation ' + snap.state.inflation + '%, Growth ' + snap.state.gdpGrowth + '%, CDS ' + snap.state.cds + 'bp). Click "Request Detailed Policy Autopsy" below for a full quarter-by-quarter critique and counterfactual roadmap.'
        : 'Final raporunuz hazır (Dönem sonu Enflasyon %' + snap.state.inflation + ', Büyüme %' + snap.state.gdpGrowth + ', CDS ' + snap.state.cds + 'bp). Aşağıdaki "Ayrıntılı Rapor ve Karşı-Olgusal Analiz İste" düğmesine basarak çeyrek bazlı detaylı eleştiri ve alternatif yol haritası alabilirsiniz.';
    }
    return isEn
      ? 'Gökbörü AI is online inside EconChess. I monitor every equation, lever, 1,000 households, and 12 societal groups in real time—ask me for a strategic diagnosis or policy move.'
      : 'Gökbörü AI, EconChess içinde aktif. Tüm makro denklemleri, 1.000 yapay zekâ ajanını ve 12 toplumsal kesimi canlı izliyorum; stratejik karar, teşhis veya karşı-olgusal hamle testi için yazabilir ya da sesle sorabilirsiniz.';
  }

  function buildQuickChips(snap) {
    var isEn = snap.lang === 'en';
    if (snap.page === 'cockpit') {
      return isEn
        ? [
            { text: 'What if I raise rate +2 pp?' },
            { text: 'Is my current policy rate sensible?' },
            { text: 'Why is household stress elevated?' }
          ]
        : [
            { text: 'Ne Olurdu? (+2 puan faiz testi)' },
            { text: 'Şu anki faiz duruşum mantıklı mı?' },
            { text: 'Hanehalkı stresi neden yüksek?' }
          ];
    }
    if (snap.page === 'setup') {
      return isEn
        ? [
            { text: 'Which economy is best to test first?' },
            { text: 'How do gross reserves protect FX?' }
          ]
        : [
            { text: 'İlk hangi ekonomiyi test etmeliyim?' },
            { text: 'Brüt rezervler kuru nasıl korur?' }
          ];
    }
    if (snap.page === 'report') {
      return isEn
        ? [
            { text: 'Request Detailed Policy Autopsy', featured: true },
            { text: 'What was my biggest policy trade-off?' }
          ]
        : [
            { text: 'Ayrıntılı Rapor ve Karşı-Olgusal Analiz İste', featured: true },
            { text: 'En kritik politika ödünleşimim neydi?' }
          ];
    }
    return isEn
      ? [
          { text: 'How does EconChess work?' },
          { text: 'What is the 2-quarter transmission lag?' }
        ]
      : [
          { text: 'EconChess nasıl çalışır?' },
          { text: '2 çeyreklik aktarım gecikmesi nedir?' }
        ];
  }

  function buildDeterministicFallbackReply(userText, snap, whatIfRes, scanResults, fullCtx) {
    var isEn = snap.lang === 'en';
    var q = String(userText || '').toLowerCase();
    var st = snap.state;
    var pol = snap.policy;
    var tag = isEn ? '\n\n*(Computed by Local Math Engine — live cloud AI currently busy)*' : '\n\n*(Yerel Matematik Motoru ile hesaplandı — bulut AI şu an meşgul)*';

    if (whatIfRes) {
      var fmt = function (v, unit) { return (v >= 0 ? '+' : '') + v + (unit || ''); };
      if (isEn) {
        return '### Counterfactual Engine Result\n- **Scenario:** ' + whatIfRes.label + '\n- **Next-Quarter Inflation:** ' + fmt(whatIfRes.dInflation, ' pp') + ' (to ' + whatIfRes.altInflation + '%)\n- **Real Growth:** ' + fmt(whatIfRes.dGrowth, ' pp') + ' (to ' + whatIfRes.altGrowth + '%)\n- **Unemployment:** ' + fmt(whatIfRes.dUnemp, ' pp') + '\n- **CDS Spread:** ' + fmt(whatIfRes.dCds, ' bp') + ' (to ' + whatIfRes.altCds + ' bp)\n- **Commercial Loan Rate:** ' + fmt(whatIfRes.dLoan, ' pp') + tag;
      }
      return '### Karşı-Olgusal Motor Hesabı\n- **Test Edilen Hamle:** ' + whatIfRes.label + '\n- **Gelecek Çeyrek Enflasyon:** ' + fmt(whatIfRes.dInflation, ' puan') + ' (%' + whatIfRes.altInflation + ')\n- **Reel Büyüme:** ' + fmt(whatIfRes.dGrowth, ' puan') + ' (%' + whatIfRes.altGrowth + ')\n- **İşsizlik:** ' + fmt(whatIfRes.dUnemp, ' puan') + '\n- **CDS Risk Primi:** ' + fmt(whatIfRes.dCds, ' bp') + ' (' + whatIfRes.altCds + ' bp)\n- **Ticari Kredi Faizi:** ' + fmt(whatIfRes.dLoan, ' puan') + tag;
    }

    if (snap.socraticMode && st && pol) {
      if (isEn) {
        return '### Reasoning Mode\nYour policy rate is ' + pol.policyRate + '% against ' + st.inflation + '% inflation (real rate ' + (st.realRate >= 0 ? '+' : '') + st.realRate + '%), NPL is ' + st.npl + '%, and CDS stands at ' + st.cds + ' bp.\n- **Question 1:** Across the 2-quarter transmission lag, which channel will anchor inflation expectations first?\n- **Question 2:** How can you shield stressed households without widening the fiscal balance (' + st.budgetBalance + '%)?' + tag;
      }
      return '### Muhakeme Modu\nŞu an %' + st.inflation + ' enflasyona karşı %' + pol.policyRate + ' politika faizi (reel faiz ' + (st.realRate >= 0 ? '+' : '') + '%' + st.realRate + '), %' + st.npl + ' NPL ve ' + st.cds + ' bp CDS ile ilerliyorsunuz.\n- **Soru 1:** 2 çeyreklik aktarım gecikmesi boyunca enflasyon beklentilerini hangi kanaldan çıpalamayı planlıyorsunuz?\n- **Soru 2:** Bütçe dengesini (%' + st.budgetBalance + ') bozmadan kırılgan hanelerin yükünü nasıl hafifletirsiniz?' + tag;
    }

    if (/^(selam|merhaba|slm|mrb|hey|hi|hello|nasılsın|nasilsin|naber)/i.test(q)) {
      return isEn
        ? 'Hello! I can see your live simulation screen, 1,000 households, and 12 societal groups. Ask me why a metric is stuck or which levers to move next.'
        : 'Merhaba! Canlı simülasyon ekranını, 1.000 yapay zekâ ajanını ve 12 toplumsal kesimi doğrudan görüyorum. Neden bir göstergenin takıldığını veya sıradaki en iyi hamleyi sorabilirsin.';
    }

    if (!st || !pol || /(econchess nasıl çalışır|how does econchess work)/i.test(q)) {
      return isEn
        ? '### How EconChess Works\n- **31-Equation Macro Core:** Solves IS, Phillips, UIP FX, Taylor Rule, CDS, debt dynamics, and Okun law jointly.\n- **2-Quarter Transmission Lag:** Policy rate moves cool inflation progressively over quarters 2–4 rather than instantly.\n- **Heterogeneous Agents:** 1,000 Monte Carlo households and 12 societal profiles react individually each quarter.'
        : '### EconChess Nasıl Çalışır?\n- **31 Denklemli Makro Çekirdek:** IS, Phillips, UIP döviz kuru, Taylor Kuralı, CDS, borç dinamiği ve Okun yasasını eşanlı çözer.\n- **2 Çeyreklik Aktarım Gecikmesi:** Faiz hamleleri enflasyonu ilk çeyrekte değil, ağırlıklı olarak 2–4. çeyreklerde aşağı çeker.\n- **Heterojen Ajanlar:** 1.000 yapay zekâ ajanı ve 12 toplumsal kesim her çeyrekte kararlarınıza ayrı tepki verir.';
    }

    // Smart local diagnosis using live Risk Compass + 6-move counterfactual scan
    var scans = Array.isArray(scanResults) && scanResults.length ? scanResults : [];
    var rc = snap.riskCompass || {};
    var bestMove = null;
    var focusLabelTr = 'Dengeli İstikrar';
    var focusLabelEn = 'Balanced Stability';
    if (/(işsiz|istihdam|büyüme|resesyon|unemp|job|growth|recession)/i.test(q)) {
      focusLabelTr = 'İşsizliği Düşürme & Büyüme';
      focusLabelEn = 'Lowering Unemployment & Growth';
      bestMove = scans.slice(1).sort(function (a, b) { return a.nextUnemp - b.nextUnemp; })[0];
    } else if (/(istikrar|npl|batık|banka|cds|stability|bank|default)/i.test(q)) {
      focusLabelTr = 'Finansal İstikrar & Bankacılık';
      focusLabelEn = 'Financial Stability & Banking';
      bestMove = scans.slice(1).sort(function (a, b) { return b.nextFinStab - a.nextFinStab; })[0];
    } else if (/(enflasyon|fiyat|tüfe|inflation|cpi|price)/i.test(q)) {
      focusLabelTr = 'Enflasyonla Mücadele';
      focusLabelEn = 'Disinflation';
      bestMove = scans.slice(1).sort(function (a, b) { return a.nextInflation - b.nextInflation; })[0];
    } else {
      bestMove = scans.slice(1).sort(function (a, b) { return (b.nextFinStab - a.nextFinStab) + (a.nextInflation - b.nextInflation); })[0];
    }

    var dragLine = (rc.financialStabilityDrags && rc.financialStabilityDrags.length)
      ? rc.financialStabilityDrags.join(', ')
      : (isEn ? 'No severe balance-sheet drag detected' : 'Ağır bilanço baskısı tespit edilmedi');

    // Rich Final Report / Deep Autopsy & Technical Metric deterministic synthesis when cloud AI is unreachable
    if ((snap.page === 'report' || /(ayrıntılı rapor|detaylı rapor|karşı-olgusal|autopsy|ödünleşim|trade-off|fedakârlık|fedakarlık|fedakarlik|sacrifice|okun|goodhart|rezerv|cds)/i.test(q)) && fullCtx) {
      var hist = Array.isArray(fullCtx.history) ? fullCtx.history : (Array.isArray(fullCtx.quarterHistory) ? fullCtx.quarterHistory : []);
      var firstQ = hist[0] || {};
      var lastQ = hist[hist.length - 1] || {};
      var startInf = firstQ.inflation != null ? Number(firstQ.inflation) : Number(st.inflation);
      var startUnemp = firstQ.unemployment != null ? Number(firstQ.unemployment) : Number(st.unemployment);
      var startRes = firstQ.fxReserves != null ? Number(firstQ.fxReserves) : Number(st.fxReserves);
      var startCds = firstQ.cds != null ? Number(firstQ.cds) : Number(st.cds);
      var dInfTot = Number((Number(st.inflation) - startInf).toFixed(1));
      var dUnempTot = Number((Number(st.unemployment) - startUnemp).toFixed(1));
      var worstInf = hist.reduce(function (m, r) { return (!m || r.inflation > m.inflation) ? r : m; }, null);
      var worstUnemp = hist.reduce(function (m, r) { return (!m || r.unemployment > m.unemployment) ? r : m; }, null);
      var grps = Array.isArray(fullCtx.allSectors) ? fullCtx.allSectors : (Array.isArray(fullCtx.sectorBreakdown) ? fullCtx.sectorBreakdown : []);
      var mostStressed = grps.slice().sort(function (a, b) { return (b.stress || 0) - (a.stress || 0); }).slice(0, 2);
      var mostResilient = grps.slice().sort(function (a, b) { return (a.stress || 0) - (b.stress || 0); }).slice(0, 2);
      var getGrpName = function (g) { return g.role || g.name || ''; };

      // Targeted technical answer when user specifically asks about Sacrifice Ratio / Okun / Goodhart / CDS
      if (/(fedakârlık|fedakarlık|fedakarlik|sacrifice|okun|goodhart|çelişkili|celiskili)/i.test(q)) {
        var disinfPts = Math.max(0, Number((startInf - Number(st.inflation)).toFixed(1)));
        var sacRatio = disinfPts > 0.2 ? (dUnempTot / disinfPts).toFixed(2) : null;
        var avgGrowth = hist.length > 1 ? (hist.slice(1).reduce(function (acc, r) { return acc + Number(r.gdpGrowth || 0); }, 0) / (hist.length - 1)).toFixed(1) : Number(st.gdpGrowth).toFixed(1);
        var resChange = Number((Number(st.fxReserves) - startRes).toFixed(1));
        if (isEn) {
          return '### Empirical Metric Breakdown (' + snap.scenarioName + ')\n' +
            '- **Disinflation & Sacrifice Ratio:** Inflation moved from ' + startInf + '% to ' + st.inflation + '% (' + (dInfTot >= 0 ? '+' : '') + dInfTot + ' pp), while unemployment shifted from ' + startUnemp + '% to ' + st.unemployment + '% (' + (dUnempTot >= 0 ? '+' : '') + dUnempTot + ' pp). ' + (sacRatio !== null ? ('Implied unemployment-based sacrifice ratio: **' + sacRatio + ' pp** unemployment per 1 pp of disinflation.') : 'No net disinflation occurred, so a disinflation sacrifice ratio is undefined.') + '\n' +
            '- **Okun\'s Law Check:** Average real GDP growth was ' + avgGrowth + '% against the unemployment shift of ' + (dUnempTot >= 0 ? '+' : '') + dUnempTot + ' pp (below-potential growth raised unemployment).\n' +
            '- **Reserves vs. CDS Tension:** Gross FX reserves changed by ' + (resChange >= 0 ? '+' : '') + resChange + 'B USD (to ' + st.fxReserves + 'B / ' + st.reserveMonths + ' months), while CDS moved from ' + startCds + ' bp to ' + st.cds + ' bp. Draining reserves below 3 months creates acute Balance-of-Payments fragility even if headline inflation falls.' + tag;
        }
        return '### Ampirik Teknik Analiz (' + snap.scenarioName + ')\n' +
          '- **Dezenflasyon ve Fedakârlık Oranı (Sacrifice Ratio):** Enflasyon %' + startInf + ' düzeyinden %' + st.inflation + ' seviyesine (' + (dInfTot >= 0 ? '+' : '') + dInfTot + ' puan) gelirken işsizlik %' + startUnemp + ' düzeyinden %' + st.unemployment + ' seviyesine (' + (dUnempTot >= 0 ? '+' : '') + dUnempTot + ' puan) hareket etti. ' + (sacRatio !== null ? ('Her 1 puanlık dezenflasyon başına işsizlik maliyeti **' + sacRatio + ' puan** olarak gerçekleşti.') : 'Net dezenflasyon oluşmadığı için fedakârlık oranı tanımsızdır.') + '\n' +
          '- **Okun Yasası İlişkisi:** Dönem ortalama reel büyümesi %' + avgGrowth + ' seviyesinde kaldı; potansiyelin altındaki büyüme işsizliği ' + (dUnempTot >= 0 ? '+' : '') + dUnempTot + ' puan yukarı çekti.\n' +
          '- **Rezerv Erimesi ve CDS Gerilimi:** Brüt rezervler ' + (resChange >= 0 ? '+' : '') + resChange + ' Mr $ değişimle ' + st.fxReserves + ' Mr $ (' + st.reserveMonths + ' ay) seviyesine gelirken CDS ' + startCds + ' baz puandan ' + st.cds + ' baz puana indi. Rezerv 3 ayın altına gerilediğinde düşük manşet enflasyon dış kırılganlığı gizler (Goodhart etkisi).' + tag;
      }
      if (isEn) {
        return '### 1. Quarter-by-Quarter Decision Audit (' + snap.scenarioName + ')\n' +
          '- **Trajectory:** Inflation moved from ' + startInf + '% to ' + st.inflation + '%, Unemployment from ' + startUnemp + '% to ' + st.unemployment + '%, and CDS finished at ' + st.cds + ' bp (NPL ' + st.npl + '%).\n' +
          '- **Peak Pressure Points:** Highest inflation hit ' + (worstInf ? (worstInf.inflation + '% (' + worstInf.period + ')') : (st.inflation + '%')) + '; highest unemployment hit ' + (worstUnemp ? (worstUnemp.unemployment + '% (' + worstUnemp.period + ')') : (st.unemployment + '%')) + '.\n' +
          '### 2. Counterfactual & Trade-Off Diagnosis\n' +
          '- **Financial Stability (' + (rc.financialStability || 60) + '/100):** ' + dragLine + '.\n' +
          '- **Policy Calibration:** Smoothing rate transitions with Reserve Requirements (RRR) and fiscal discipline reduces the 2-quarter output sacrifice while protecting banking CAR/NPL.\n' +
          '### 3. 1,000 Households & 12 Societal Groups Impact\n' +
          '- **Most Strained:** ' + (mostStressed.map(function (g) { return getGrpName(g) + ' (Stress ' + g.stress + '/100)'; }).join(', ') || 'Fixed-income & indebted SMEs') + '.\n' +
          '- **Most Resilient:** ' + (mostResilient.map(function (g) { return getGrpName(g) + ' (Stress ' + g.stress + '/100)'; }).join(', ') || 'FX-earning exporters') + '.\n' +
          '### 4. Next-Run Strategic Playbook\n' +
          '- Anchor inflation expectations early with positive real rates (+2 to +4 pp) without overshooting into deep recession, then pivot gradually once core inflation breaks downward.' + tag;
      }
      return '### 1. Çeyrek Bazlı Karar-Sonuç Otopsisi (' + snap.scenarioName + ')\n' +
        '- **Makro Yörünge:** Enflasyon %' + startInf + ' düzeyinden %' + st.inflation + ' seviyesine, İşsizlik %' + startUnemp + ' düzeyinden %' + st.unemployment + ' seviyesine geldi; dönem sonu Büyüme %' + st.gdpGrowth + ', NPL %' + st.npl + ' ve CDS ' + st.cds + ' bp.\n' +
        '- **Kırılma Noktaları:** Enflasyon zirvesi ' + (worstInf ? ('%' + worstInf.inflation + ' (' + worstInf.period + ')') : ('%' + st.inflation)) + '; işsizlik zirvesi ' + (worstUnemp ? ('%' + worstUnemp.unemployment + ' (' + worstUnemp.period + ')') : ('%' + st.unemployment)) + ' olarak kaydedildi.\n' +
        '### 2. Ne Yapsaydınız Daha İyi Olurdu? (Karşı-Olgusal Teşhis)\n' +
        '- **Finansal İstikrar (' + (rc.financialStability || 60) + '/100):** ' + dragLine + '.\n' +
        '- **Politika Bileşimi:** Ani faiz sıçraması veya geç yönlendirme değişimi yerine Zorunlu Karşılık (ZK) ve mali disiplinle desteklenen kademeli reel faiz (+2 ile +4 puan bandı) 2 çeyreklik aktarım gecikmesinde istihdam kaybını ve NPL artışını belirgin biçimde sınırlar.\n' +
        '### 3. Hanehalkı ve 12 Toplumsal Kesim Dağılım Etkisi\n' +
        '- **En Çok Zorlanan Kesimler:** ' + (mostStressed.map(function (g) { return getGrpName(g) + ' (Stres ' + g.stress + '/100)'; }).join(', ') || 'Sabit gelirliler ve borçlu KOBİ kesimi') + '.\n' +
        '- **En Dayanıklı Kesimler:** ' + (mostResilient.map(function (g) { return getGrpName(g) + ' (Stres ' + g.stress + '/100)'; }).join(', ') || 'Döviz gelirli ihracatçılar') + '.\n' +
        '### 4. Bir Sonraki Deneme İçin Strateji Planı\n' +
        '- İlk 2 çeyrekte şahin sözlü yönlendirme ile enflasyon beklentilerini çıpalayın, bütçe açığını kontrol altında tutun ve çekirdek enflasyon kırıldığında faizi kademeli indirerek bankacılık bilançosunu koruyun.' + tag;
    }

    var secondMove = scans.slice(1).filter(function (m) { return !bestMove || m.move !== bestMove.move; })[0];
    if (isEn) {
      var outEn = '### Gökbörü AI Live Diagnosis (' + snap.scenarioName + ' • ' + snap.periodLabel + ')\n' +
        '- **Macro & Banking Pulse:** CPI ' + st.inflation + '%, Unemp ' + st.unemployment + '%, Growth ' + st.gdpGrowth + '%, Real Rate ' + (st.realRate >= 0 ? '+' : '') + st.realRate + ' pp, NPL ' + st.npl + '%, CDS ' + st.cds + ' bp.\n' +
        '- **Financial Stability (' + (rc.financialStability || 60) + '/100):** ' + dragLine + '.';
      if (bestMove) {
        outEn += '\n### Recommended Strategic Move (' + focusLabelEn + ')\n- **Primary Option — ' + bestMove.move + ':** Next-quarter CPI ' + bestMove.nextInflation + '%, Unemp ' + bestMove.nextUnemp + '%, Growth ' + bestMove.nextGrowth + '%, Fin. Stability ' + bestMove.nextFinStab + '/100.';
        if (secondMove) {
          outEn += '\n- **Alternative — ' + secondMove.move + ':** Next-quarter CPI ' + secondMove.nextInflation + '%, Unemp ' + secondMove.nextUnemp + '%, Growth ' + secondMove.nextGrowth + '%, Fin. Stability ' + secondMove.nextFinStab + '/100.';
        }
      }
      return outEn + tag;
    }
    var outTr = '### Gökbörü AI Canlı Ekran Teşhisi (' + snap.scenarioName + ' • ' + snap.periodLabel + ')\n' +
      '- **Makro ve Bankacılık Nabzı:** Enflasyon %' + st.inflation + ', İşsizlik %' + st.unemployment + ', Büyüme %' + st.gdpGrowth + ', Reel Faiz ' + (st.realRate >= 0 ? '+' : '') + st.realRate + ' puan, Takipteki Kredi (NPL) %' + st.npl + ', CDS ' + st.cds + ' bp.\n' +
      '- **Finansal İstikrar (' + (rc.financialStability || 60) + '/100):** ' + dragLine + '.';
    if (bestMove) {
      outTr += '\n### Gökbörü Karşı-Olgusal Hamle Önerisi (' + focusLabelTr + ')\n- **Birincil Hamle — ' + bestMove.move + ':** Gelecek çeyrek tahmini Enflasyon %' + bestMove.nextInflation + ', İşsizlik %' + bestMove.nextUnemp + ', Büyüme %' + bestMove.nextGrowth + ', Finansal İstikrar ' + bestMove.nextFinStab + '/100.';
      if (secondMove) {
        outTr += '\n- **Alternatif Hamle — ' + secondMove.move + ':** Gelecek çeyrek tahmini Enflasyon %' + secondMove.nextInflation + ', İşsizlik %' + secondMove.nextUnemp + ', Büyüme %' + secondMove.nextGrowth + ', Finansal İstikrar ' + secondMove.nextFinStab + '/100.';
      }
    }
    return outTr + tag;
  }

  function renderMessages(app) {
    var box = document.getElementById('ec-ai-messages');
    var chipsBox = document.getElementById('ec-ai-quick-chips');
    var gokboruEl = document.getElementById('ec-ai-gokboru-credit');
    var ctxBadge = document.getElementById('ec-ai-context-badge');
    var input = document.getElementById('ec-ai-input');
    var sendBtn = document.getElementById('ec-ai-send');
    var clearBtn = document.getElementById('ec-ai-btn-clear');
    var socBtn = document.getElementById('ec-ai-btn-socratic');
    var micBtn = document.getElementById('ec-ai-btn-mic');
    var stopBtn = document.getElementById('ec-ai-voice-stop');
    var vSendBtn = document.getElementById('ec-ai-voice-send');
    if (!box) return;

    var snap = buildLiveContextSnapshot(app);
    var isEn = snap.lang === 'en';
    if (gokboruEl) {
      gokboruEl.textContent = isEn ? 'Powered by Gökbörü AI Core' : 'Gökbörü AI Çekirdeği ile Güçlendirilmiştir';
    }

    if (ctxBadge) {
      ctxBadge.textContent = snap.page === 'cockpit'
        ? (snap.scenarioName + ' • ' + snap.periodLabel)
        : (isEn ? 'Live Policy Advisor' : 'Canlı Politika Danışmanı');
    }
    if (socBtn) {
      var socOn = !!app.aiSocraticMode;
      socBtn.textContent = isEn ? (socOn ? 'Reasoning: ON' : 'Reasoning') : (socOn ? 'Muhakeme: AÇIK' : 'Muhakeme');
      socBtn.className = 'px-2 py-1 rounded-lg text-[10px] font-semibold border transition-colors ' +
        (socOn
          ? 'bg-sky-500/20 text-sky-200 border-sky-400/85 shadow-[0_0_12px_rgba(56,189,248,0.40)]'
          : 'text-slate-200 hover:text-sky-300 border-sky-400/35 hover:border-sky-400/80');
    }
    if (input) input.placeholder = isEn ? 'Ask EconChess AI' : "Gökbörü AI'ya sor";
    if (sendBtn) {
      sendBtn.disabled = !!isSending;
      sendBtn.title = isEn ? 'Send' : 'Gönder';
    }
    if (micBtn) micBtn.title = isEn ? 'Ask by voice' : 'Sesle sor';
    if (stopBtn) stopBtn.title = isEn ? 'Stop and transcribe to text' : 'Durdur ve metne dönüştür';
    if (vSendBtn) vSendBtn.title = isEn ? 'Send voice message directly' : 'Sesli mesajı doğrudan gönder';
    if (clearBtn) clearBtn.textContent = isEn ? 'Clear' : 'Temizle';

    if (!app.aiChatHistory || !app.aiChatHistory.length) {
      app.aiChatHistory = [{ role: 'assistant', text: buildProactiveGreeting(snap) }];
    }

    var speakerSvg = '<svg class="w-3 h-3 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>';
    var stopSvg = '<svg class="w-3 h-3 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>';

    box.innerHTML = app.aiChatHistory.map(function (m, idx) {
      var isUser = m.role === 'user';
      var isPress = m.role === 'press';
      var isSpeaking = speakingMsgIdx === idx;
      var speakBtn = '<div class="ec-ai-msg-actions">' +
        '<button type="button" data-ai-speak-idx="' + idx + '" class="ec-ai-speak-btn' + (isSpeaking ? ' ec-ai-speak-active' : '') + '">' +
        (isSpeaking ? stopSvg : speakerSvg) +
        '<span>' + (isSpeaking ? (isEn ? 'Stop' : 'Durdur') : (isEn ? 'Listen' : 'Dinle')) + '</span>' +
        '</button></div>';

      if (isPress) {
        return '<div class="flex justify-start">' +
          '<div class="max-w-[94%] px-3.5 py-2.5 rounded-xl bg-slate-400/20 border border-sky-400/75 text-sky-100 shadow-[0_0_12px_rgba(56,189,248,0.22)] text-[12px] leading-relaxed ec-ai-rich">' +
          renderChatMarkdown(m.text) + speakBtn +
          '</div></div>';
      }
      if (isUser) {
        return '<div class="flex justify-end">' +
          '<div class="max-w-[88%] px-3.5 py-2 ec-ai-msg-user">' +
          escapeHtml(m.text).replace(/\n/g, '<br>') +
          '</div></div>';
      }

      return '<div class="flex justify-start">' +
        '<div class="max-w-[94%] px-3.5 py-2.5 ec-ai-msg-bot ec-ai-rich">' +
        renderChatMarkdown(m.text) + speakBtn +
        '</div></div>';
    }).join('');

    box.querySelectorAll('[data-ai-speak-idx]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        if (!root.EconChessAI || typeof root.EconChessAI.playGovernorVoiceBriefing !== 'function') return;
        var idx = parseInt(btn.getAttribute('data-ai-speak-idx'), 10);
        if (speakingMsgIdx === idx) {
          speakingMsgIdx = -1;
          root.EconChessAI.stopGovernorVoiceBriefing();
          renderMessages(app);
          return;
        }
        var msgObj = app.aiChatHistory && app.aiChatHistory[idx];
        if (!msgObj || !msgObj.text) return;
        speakingMsgIdx = idx;
        var lblSpan = btn.querySelector('span');
        if (lblSpan) lblSpan.textContent = isEn ? 'Loading...' : 'Hazırlanıyor...';
        btn.classList.add('ec-ai-speak-active');
        root.EconChessAI.playGovernorVoiceBriefing(msgObj.text, app.lang, function (st) {
          if (st === 'loading') {
            speakingMsgIdx = idx;
          } else if (st === 'playing') {
            speakingMsgIdx = idx;
            renderMessages(app);
          } else {
            if (speakingMsgIdx === idx) {
              speakingMsgIdx = -1;
              renderMessages(app);
            }
          }
        });
      });
    });

    if (isSending) {
      box.innerHTML += '<div class="flex justify-start"><div class="ec-ai-msg-bot px-3 py-2 text-slate-400 font-mono-ec text-[11px]">' +
        (isEn ? 'Gökbörü AI is analyzing...' : 'Gökbörü AI analiz ediyor...') + '</div></div>';
    }
    box.scrollTop = box.scrollHeight;

    if (chipsBox) {
      var chips = buildQuickChips(snap);
      chipsBox.innerHTML = chips.map(function (c, i) {
        return '<button type="button" data-ai-chip="' + i + '" class="ec-ai-chip' + (c.featured ? ' ec-ai-chip-featured' : '') + '">' + escapeHtml(c.text) + '</button>';
      }).join('');
      chipsBox.querySelectorAll('[data-ai-chip]').forEach(function (btn) {
        btn.addEventListener('click', function (e) {
          e.preventDefault();
          e.stopPropagation();
          var txt = btn.textContent || '';
          if (txt && !isSending) sendUserMessage(app, txt);
        });
      });
    }
  }

  // Strict EconChess + Economics-Only Domain Guardrail (v1.6.1 — Unicode word-boundary safe)
  function checkOffTopicGuard(rawText, isEn) {
    var q = String(rawText || '').trim().toLowerCase();
    if (!q) return null;
    // Long unambiguous stems (safe as substring)
    var longEconRe = /(econchess|g[oö]kb[oö]r[uü]|ekonom|iktisat|makro|mikro|enflasyon|t[uü]fe|faiz|d[oö]viz|dolar|euro|sterlin|alt[ıi]n|petrol|brent|borsa|hisse|tahvil|bono|kripto|bitcoin|b[uü]t[cç]e|vergi|gsyh|b[uü]y[uü]me|resesyon|stagflasyon|i[sş]siz|istihdam|rezerv|banka|kredi|kobi|hanehalk|piyasa|ticaret|ihracat|ithalat|cari\s*a[cç][ıi]k|tarife|g[uü]mr[uü]k|maliye|merkez\s*bank|tcmb|d[uü]nya\s*bank|t[uü]ik|senaryo|sim[uü]lasyon|[cç]eyrek|politika|gelir|bor[cç]|fiyat|[uü]cret|asgari|maliyet|kriz|yat[ıi]r[ıi]m|likidite|aktar[ıi]m|gecikme|taylor|phillips|okun|gini|lorenz|kredibilite|g[uü]ven\s*endeks|muhakeme|ne\s*olurdu|inflation|interest|exchange\s*rate|reserve|budget|fiscal|monetary|growth|unemployment|banking|credit|household|market|stock|bond|trade|tariff|central\s*bank|scenario|simulation|quarter|policy|debt|price|wage|crisis|recession|economy|economic|finance|financial)/i;
    // Short tokens MUST match whole words only (prevents "yeni" matching "yen", "kurabiye" matching "kur", "telefon" matching "fon", etc.)
    var shortEconRe = /(?:^|[^a-zçğıöşü0-9])(tl|usd|eur|gbp|yen|kur|kuru|fon|fonu|cds|npl|syr|nim|fed|ecb|boe|boj|imf|oecd|bist|gdp|cpi|ppi|fx|tax|rate|ufe|[uü]fe)(?:$|[^a-zçğıöşü0-9])/i;
    if (longEconRe.test(q) || shortEconRe.test(q)) return null;

    var offTopicRe = /(fenerbah[cç]e|galatasaray|be[sş]ikta[sş]|trabzonspor|s[uü]per lig|[sş]ampiyonlar ligi|ma[cç]|futbol|basketbol|voleybol|gol|skor|ka[cç]\s*ka[cç]|ka[cç]\s*kax|penalt[ıi]|ofsayt|hakem|transfer|taraftar|derbi|fener|cimbom|kartal|film|dizi|sinema|[sş]ark[ıi]|m[uü]zik|konser|yemek tarifi|makarna|tarif|bur[cç]|astroloji|fal|f[ıi]kra|[sş]aka|oyun hilesi|minecraft|valorant|pubg|gta|football|soccer|basketball|match score|recipe|horoscope|movie|celebrity|lyrics|joke)/i;
    if (offTopicRe.test(q)) {
      return isEn
        ? 'I can only help with the EconChess platform, economics, macroeconomics, and economic data or developments. I cannot answer off-topic questions; feel free to ask about your simulation, an economic indicator, or current economic developments.'
        : 'Ben yalnızca EconChess platformu, ekonomi, finans ve ekonomik veri ya da gelişmeler hakkında yardımcı olabiliyorum. Bu kapsam dışındaki konularda yanıt veremiyorum; dilerseniz simülasyonunuzu, bir ekonomi göstergesini veya güncel bir ekonomik gelişmeyi birlikte değerlendirebiliriz.';
    }
    return null;
  }

  // Instant Deterministic Platform Knowledge Engine (v1.6.1 — 0.1s latency, zero timeout, 100% accurate)
  function matchPlatformFaq(rawText, isEn, app, snap) {
    var q = String(rawText || '').trim().toLowerCase()
      .replace(/İ/g, 'i').replace(/I/g, 'i').replace(/ı/g, 'i')
      .replace(/Ş/g, 's').replace(/ş/g, 's').replace(/Ğ/g, 'g').replace(/ğ/g, 'g')
      .replace(/Ü/g, 'u').replace(/ü/g, 'u').replace(/Ö/g, 'o').replace(/ö/g, 'o')
      .replace(/Ç/g, 'c').replace(/ç/g, 'c');

    // Only intercept short single-topic platform-rule questions; multi-part or comparative strategy questions go to fast cloud AI
    if (q.length > 85 || /(ne olurdu|what if|su anki|ekranimdaki|benim simulasyon|ayrintili rapor|yerine|fark ne olur|ve hangi|ve 1\.?000|karsilastir)/i.test(q)) return null;

    // 1. Identity: Gökbörü AI nedir, seni kim geliştirdi?
    if (/(gokboru.*(nedir|kimdir|kim gelistirdi|ne ise yarar)|sen kimsin|seni kim gelistirdi|who are you|what is gokboru)/i.test(q)) {
      return isEn
        ? 'I am **Gökbörü AI**, an economics-focused AI assistant developed by **Yunus Emre Kuşdil** for the **EconChess** macroeconomic simulation platform. I help analyze your simulation decisions, economic indicators, policy trade-offs across 1,000 households and 12 societal groups, as well as real-world economic data and developments.'
        : 'Ben **Gökbörü AI**; **Yunus Emre Kuşdil** tarafından geliştirilen ve **EconChess** makroekonomi simülasyon platformunda çalışan ekonomi odaklı yapay zekâ asistanıyım. Simülasyondaki makroekonomik kararlarını, 1.000 yapay zekâ ajanı ve 12 toplumsal kesim üzerindeki etkileri, politika ödünleşimlerini ve gerçek dünya ekonomik gelişmelerini analiz etmene yardımcı olurum.';
    }

    // 2. How EconChess works
    if (/(econchess nasil calisir|temel yapisi nedir|how does econchess work)/i.test(q)) {
      return isEn
        ? '### How EconChess Works\n- **31-Equation Macro Core:** Jointly solves IS output gap, Phillips Curve inflation, UIP exchange rate, Taylor Rule, CDS risk premium, public debt dynamics, and Okun\'s Law each quarter.\n- **2-Quarter Transmission Lag:** Monetary policy rate moves cool inflation progressively over quarters 2–4 rather than instantaneously.\n- **1,000 Households & 12 Societal Groups:** Heterogeneous Monte Carlo agents react individually to inflation, credit costs, wages, and fiscal transfers.\n- **Policy Horizon:** 8 quarters in Term 1, with an optional 2nd Policy Term (quarters 9–16) unlocked by strong macro stability and credibility.'
        : '### EconChess Nasıl Çalışır?\n- **31 Denklemli Makro Çekirdek:** Her çeyrekte IS talep dengesi, Phillips Eğrisi (enflasyon), UIP döviz kuru, Taylor Kuralı, CDS risk primi, kamu borç dinamiği ve Okun yasasını eşanlı çözer.\n- **2 Çeyreklik Aktarım Gecikmesi:** Politika faizi değişiklikleri enflasyonu anında değil, ağırlıklı olarak 2–4. çeyrekler arasında aşağı çeker.\n- **1.000 Yapay Zekâ Ajanı ve 12 Toplumsal Kesim:** Heterojen Monte Carlo ajanları enflasyona, kredi maliyetlerine, ücretlere ve mali transferlere ayrı ayrı tepki verir.\n- **Karar Ufku:** 1. Dönem 8 çeyrek sürer; istikrar ve kredibilite hedefleri tutturulursa 2. Politika Dönemi (9–16. çeyrekler) açılır.';
    }

    // 3. Selectable real global economies
    if (/(hangi gercek kuresel ekonom|hangi ekonomileri secebilirim|hangi ulkeler var|which.*economies can i|available economies)/i.test(q)) {
      var cat = getPlatformCatalog(isEn);
      var listStr = cat.map(function (c) {
        return '- **' + c.name + '**' + (c.summary ? (' — ' + c.summary) : '');
      }).join('\n');
      return isEn
        ? ('### Selectable Economies in EconChess\nYou can run simulations on these calibrated economies:\n' + listStr + '\n\nYou can also customize initial macro parameters on the Setup screen.')
        : ('### EconChess\'te Seçilebilen Gerçek Ekonomiler\nPlatformda kalibre edilmiş şu ekonomilerle simülasyon başlatabilirsin:\n' + listStr + '\n\nAyrıca Kurulum ekranında başlangıç makro göstergelerini dilediğin gibi özelleştirebilirsin.');
    }

    // 4. 2-quarter monetary transmission lag
    if (/(2 ceyreklik.*aktarim|parasal aktarim gecikmesi|2-quarter transmission lag)/i.test(q)) {
      return isEn
        ? '### 2-Quarter Monetary Transmission Lag\n- **Immediate Quarter (Q+1):** A policy rate change first hits market interest rates, exchange rate expectations (UIP), and credit appetite; headline inflation barely moves yet.\n- **Peak Effect (Q+2 to Q+4):** Tighter credit cools domestic demand, narrows the output gap, and pulls down Phillips Curve inflation and inflation expectations.\n- **Strategic Lesson:** Judging a rate hike after a single quarter and reversing too early breaks credibility and re-ignites inflation.'
        : '### 2 Çeyreklik Parasal Aktarım Gecikmesi\n- **İlk Çeyrek (T+1):** Faiz hamlesi önce piyasa faizlerini, döviz kuru beklentilerini (UIP) ve kredi iştahını etkiler; manşet enflasyonda henüz sınırlı hareket görülür.\n- **Ana Etki (T+2 – T+4):** Kredi kanalındaki sıkılaşma iç talebi soğutur, çıktı açığını daraltır ve Phillips Eğrisi üzerinden enflasyonu belirgin biçimde aşağı çeker.\n- **Stratejik Ders:** Tek çeyrekte sonuç göremeyip erken faiz indirmek kredibiliteyi zedeler ve enflasyonu yeniden tırmandırır.';
    }

    // 5. 1,000 households & 12 societal groups
    if (/(1\.?000 hane|12 toplumsal kesim).*(nasil tepki|tepkisi|etkilenir)/i.test(q)) {
      return isEn
        ? '### 1,000 Households & 12 Societal Groups\n- **Micro-Simulation Layer:** Each of the 1,000 Monte Carlo households carries its own income, debt, savings, and inflation sensitivity across 12 profiles (fixed-income retirees, salaried workers, indebted SMEs, exporters, importers, depositors, students, etc.).\n- **Divergent Policy Effects:** Raising rates helps net savers and cools inflation for fixed-income earners, while squeezing indebted SMEs and borrowers; currency depreciation boosts exporters but raises imported living costs.\n- **Aggregate Feedback:** Rising group stress feeds directly into the Agent Trust Index, NPLs, and consumption demand.'
        : '### 1.000 Yapay Zekâ Ajanı ve 12 Toplumsal Kesim Nasıl Tepki Verir?\n- **Mikro Simülasyon Katmanı:** 1.000 yapay zekâ ajanı; sabit gelirli emekliler, ücretli çalışanlar, borçlu KOBİ\'ler, ihracatçılar, ithalatçılar ve mevduat sahipleri gibi 12 farklı toplumsal kesime ayrılır.\n- **Farklılaşan Etkiler:** Faiz artışı mevduat sahiplerini destekleyip uzun vadede sabit gelirlileri enflasyondan korurken borçlu KOBİ\'lerin finansman yükünü artırır; kur artışı ihracatçıyı destekler ama ithal tüketim maliyetini yükseltir.\n- **Geri Besleme:** Kesimlerdeki stres artışı doğrudan Ajan Güven Endeksini, takipteki kredileri (NPL) ve tüketim talebini etkiler.';
    }

    // 6. Agent Trust Index < 45
    if (/(ajan guven endeksi.*45|guven.*45.*altina|trust index.*45)/i.test(q)) {
      return isEn
        ? '### What Happens Below Agent Trust Index 45?\n- **Expectations De-anchoring:** Households and firms stop believing official disinflation guidance, raising inflation inertia.\n- **FX & Risk Premium Pressure:** Currency substitution accelerates, pushing up exchange rate volatility and CDS spreads.\n- **Policy Cost Rises:** Re-anchoring expectations requires higher real interest rates and stricter consistency between words and actions.'
        : '### Ajan Güven Endeksi 45\'in Altına Düşerse Ne Olur?\n- **Beklenti Çıpasının Kopması:** Hanehalkı ve firmalar resmi dezenflasyon patikasına inanmayı bırakır; enflasyon katılığı artar.\n- **Kur ve CDS Baskısı:** Döviz talebi ve dolarizasyon eğilimi güçlenir, kur oynaklığı ile CDS risk primi yukarı gider.\n- **Daha Ağır Politika Maliyeti:** Güveni yeniden kazanmak için daha yüksek reel faiz ve söz-eylem tutarlılığı gerekir.';
    }

    // 7. 2nd Policy Term (9-16 quarters) unlock conditions
    if (/(2\.?\s*politika donemi|9.?16\.?\s*ceyrek|second policy term)/i.test(q)) {
      return isEn
        ? '### 2nd Policy Term (Quarters 9–16) Unlock Conditions\n- **Surviving Term 1 (Q1–Q8):** You must complete the first 8 quarters without triggering a terminal crisis (hyperinflation, reserve exhaustion, or banking collapse).\n- **Performance Threshold:** Achieving sufficient overall stability, inflation control, and credibility at the end of Q8 unlocks the 2nd Policy Term (Q9–Q16), allowing you to test longer-term structural reforms and debt sustainability.'
        : '### 2. Politika Dönemi (9–16. Çeyrekler) Hangi Koşullarda Açılır?\n- **1. Dönemi Krizsiz Tamamlama:** İlk 8 çeyreği sistemik kriz (hiperenflasyon, rezerv tükenmesi veya bankacılık çöküşü) tetiklemeden bitirmeniz gerekir.\n- **İstikrar ve Kredibilite Eşiği:** 8. çeyrek sonunda makro istikrar, enflasyon kontrolü ve güven skorunda yeterli performansı yakaladığınızda 2. Politika Dönemi (9–16. çeyrekler) açılır ve uzun vadeli yapısal dengeleri yönetmeye devam edersiniz.';
    }

    // 8. Forward guidance contradiction
    if (/(sozlu yonlendirme|sahin.*notr.*guvercin|soz ile eylem celisirse|forward guidance)/i.test(q)) {
      return isEn
        ? '### Forward Guidance Contradiction Penalty\n- **Credibility Loss:** Signaling a Hawkish stance while cutting rates (or signaling Dovish while hiking sharply) triggers a direct **Credibility Penalty**.\n- **Market Reaction:** Inflation expectations jump upward, CDS widens, and future verbal guidance loses its power to calm markets without harsher actual rate moves.'
        : '### Sözlü Yönlendirmede Söz ile Eylem Çelişirse Ne Olur?\n- **Kredibilite Cezası:** "Şahin" mesaj verip faiz indirmek veya "Güvercin" mesaj verip sert faiz artırmak doğrudan **kredibilite kaybına** yol açar.\n- **Piyasa Tepkisi:** Enflasyon beklentileri bozulur, CDS risk primi açılır ve sonraki çeyreklerde yalnızca sözlü yönlendirmeyle piyasayı ikna etme gücünüz zayıflar.';
    }

    // 9. Gross reserves protecting FX & CDS
    if (/(brut rezerv.*(doviz|kur|cds)|gross reserves.*(fx|cds))/i.test(q)) {
      return isEn
        ? '### How Gross Reserves Protect FX and CDS\n- **Shock Buffer:** Strong gross reserves assure external creditors that short-term FX obligations can be met, compressing the **CDS risk premium**.\n- **FX Stability:** Adequate reserve coverage dampens speculative currency attacks and lowers exchange-rate pass-through into inflation.\n- **Depletion Risk:** Rapidly burning reserves to defend an unsustainable rate pushes CDS sharply higher once coverage drops below critical thresholds.'
        : '### Brüt Rezervler Döviz Kurunu ve CDS\'i Nasıl Korur?\n- **Şok Tamponu:** Güçlü brüt rezervler dış borç ödeme kapasitesine güven vererek **CDS risk primini** aşağı çeker.\n- **Kur İstikrarı:** Yeterli rezerv tamponu spekülatif kur ataklarını sınırlayarak döviz kurundan enflasyona geçişkenliği (pass-through) düşürür.\n- **Tükenme Riski:** Rezervleri sürdürülemez biçimde hızla eritmek kritik eşiğin altında CDS\'i sert yükseltir ve kur baskısını artırır.';
    }

    return null;
  }

  function isRealWorldEconQuestion(rawText, inActiveSim) {
    var q = String(rawText || '').toLowerCase()
      .replace(/İ/g, 'i').replace(/I/g, 'i').replace(/ı/g, 'i')
      .replace(/Ş/g, 's').replace(/ş/g, 's').replace(/Ğ/g, 'g').replace(/ğ/g, 'g')
      .replace(/Ü/g, 'u').replace(/ü/g, 'u').replace(/Ö/g, 'o').replace(/ö/g, 'o')
      .replace(/Ç/g, 'c').replace(/ç/g, 'c');
    // Explicit simulation / first-person game cues ALWAYS stay in simulation context
    var hasSimCues = /(econchess|gokboru|simulasyon|simule|ne olurdu|what if|ceyrek|donem|stratejik hedef|politika arac|enflasyonum|faizim|reel faizim|rezervim|rezervlerim|borcum|primim|cikti acigim|skorum|yetkim|kararlarim|hata yaptim|basarisiz oldum|ne yapmaliyim|ne yapayim|goodhart|okun|kydland|fedakarlik|sacrifice|hanehalki stresi|kredibilite)/i.test(q);
    if (hasSimCues) return false;
    if (inActiveSim) {
      // Inside an active simulation, ONLY route to live real-world web search on explicit external market/official requests
      return /(202[5-9]|203\d|gercek dunya|gercekte|piyasada bugun|tuik|tcmb|asgari ucret|gram altin|ons altin|brent|bist\s*100|bitcoin|kripto|fed faiz karari|ecb faiz karari)/i.test(q);
    }
    return /(202[4-9]|guncel|bugun|suan|su an|asgari ucret|tuik|tcmb|merkez bank|rezerv|fed|ecb|dolar|euro|altin|gram|ons|brent|petrol|bist|borsa|turkiye|cds|futbol kulupleri|enflasyon orani|faiz karari)/i.test(q);
  }

  async function sendUserMessage(app, rawText) {
    var text = String(rawText || '').trim();
    if (!text || isSending) return;

    if (!Array.isArray(app.aiChatHistory)) app.aiChatHistory = [];
    app.aiChatHistory.push({ role: 'user', text: text });
    isSending = true;

    var isEnInit = app && app.lang === 'en';
    var offTopicReply = checkOffTopicGuard(text, isEnInit);
    if (offTopicReply) {
      app.aiChatHistory.push({ role: 'assistant', text: offTopicReply });
      isSending = false;
      renderMessages(app);
      return;
    }

    var snap = buildLiveContextSnapshot(app);
    var isEn = snap.lang === 'en';

    // Instant deterministic platform FAQ (0.1s, zero cloud timeout)
    var faqReply = matchPlatformFaq(text, isEn, app, snap);
    if (faqReply) {
      app.aiChatHistory.push({ role: 'assistant', text: faqReply });
      isSending = false;
      renderMessages(app);
      return;
    }

    renderMessages(app);

    var inActiveSim = (snap.page === 'cockpit' || snap.page === 'briefing' || snap.page === 'report');
    var realWorldQ = isRealWorldEconQuestion(text, inActiveSim);
    var whatIfRes = (!realWorldQ && inActiveSim) ? runCounterfactualCheck(text, app) : null;
    var pressNote = (!realWorldQ && inActiveSim) ? evaluatePressDefense(text, app) : null;
    var scanResults = (!realWorldQ && (snap.page === 'cockpit' || snap.page === 'briefing')) ? runPolicyCounterfactualScanner(app) : [];
    var isDeepAutopsy = /(ayrıntılı rapor|detaylı rapor|karşı-olgusal analiz|detailed policy autopsy|detailed report|full autopsy)/i.test(text);
    var wantsCatalog = !realWorldQ && (snap.page === 'setup' || /(ülke|senaryo|seç|hangisi|country|scenario|which economy)/i.test(text));

    var extraCtx = '';
    if (whatIfRes) {
      extraCtx += ' VERIFIED_CUSTOM_WHATIF_RESULT: ' + JSON.stringify(whatIfRes) + '. Report these exact simulated numbers.';
    }
    if (scanResults && scanResults.length) {
      extraCtx += ' LIVE_COUNTERFACTUAL_6MOVE_SCAN: ' + JSON.stringify(scanResults) + '.';
    }
    var fullCtx = null;
    if (!realWorldQ && (isDeepAutopsy || snap.page === 'report' || (inActiveSim && /(fedakârlık|fedakarlık|fedakarlik|sacrifice|okun|goodhart|hata yaptım|nerelerde hata|başarısız)/i.test(text)))) {
      fullCtx = buildFullAutopsyContext(app);
      if (fullCtx) {
        extraCtx += ' FULL_SIMULATION_LEDGER_AND_12_SECTORS: ' + JSON.stringify(fullCtx);
        if (isDeepAutopsy) {
          extraCtx += isEn
            ? ' DEEP_AUTOPSY_DIRECTIVE: Deliver an exhaustive critique in 4 clear headings: (1) Quarter-by-Quarter Audit, (2) Counterfactual Alternatives, (3) 1,000 Households & 12 Groups, (4) Playbook for Next Run.'
            : ' AYRINTILI_RAPOR_DIRECTIVE: 4 net başlıkla derin değerlendirme yaz: (1) Çeyrek Bazlı Karar-Sonuç Otopsisi, (2) Ne Yapsaydınız Daha İyi Olurdu?, (3) Hanehalkı ve 12 Toplumsal Kesim Etkisi, (4) Bir Sonraki Deneme İçin Strateji Planı.';
        }
      }
    }
    if (!realWorldQ && snap.socraticMode) {
      extraCtx += isEn
        ? ' REASONING_MODE=ACTIVE: Briefly diagnose the live root cause and ask 2 sharp analytical questions.'
        : ' Muhakeme Modu aktif: Hazır reçete verme; kök nedeni kısaca teşhis et ve 2 derinleştirici soru sor.';
    }
    if (pressNote) extraCtx += ' PRESS_BRIEFING_CREDIBILITY_UPDATE: ' + pressNote;

    var catalogChunk = wantsCatalog
      ? ((isEn ? ' Platform Catalog: ' : ' Platform Ekonomileri: ') + JSON.stringify(getPlatformCatalog(isEn)))
      : '';

    // Compact system prompt on non-simulation / real-world queries to avoid TPM 429 rate-limits!
    var simBlueprintChunk = (!realWorldQ && inActiveSim)
      ? ((isEn ? PLATFORM_BLUEPRINT_EN : PLATFORM_BLUEPRINT_TR) + extraCtx + catalogChunk + (isEn ? ' LIVE SCREEN TELEMETRY: ' : ' CANLI EKRAN TELEMETRİSİ: ') + JSON.stringify(snap))
      : (catalogChunk + extraCtx);

    var econGuardTr = (!realWorldQ && inActiveSim)
      ? ' İKTİSADİ TUTARLILIK KURALI (KESİN): (1) Sayısal kıyaslamaları asla ters yazma (ör. %5.7 enflasyon %2-%3 veya %5 hedefin ÜZERİNDEDİR, altında değildir). (2) TL Zorunlu Karşılık (TL ZK) yalnızca TL likidite çeker, ASLA döviz rezervi üretmez. (3) Yanıtta asla İngilizce kod/etiket (transmissionBroken, rawScore, Financial Stability, Hawkish, Dovish) kullanma; yanıtını yarım bırakmadan net tamamla.'
      : '';
    var econGuardEn = (!realWorldQ && inActiveSim)
      ? ' ECONOMIC SANITY RULE (STRICT): (1) Never invert numerical comparisons (e.g., 5.7% inflation is ABOVE a 2%-3% or 5% target, never below). (2) Domestic TL Reserve Requirements absorb local liquidity and NEVER generate FX reserves. (3) Never expose raw JS variable names like transmissionBroken or rawScore.'
      : '';
    var sysPrompt = isEn
      ? ('You are Gökbörü AI, the Chief Economist assistant created by Yunus Emre Kuşdil for the EconChess macroeconomic simulation platform. Do not repeat your self-introduction unless explicitly asked who you are; answer economics, finance, policy, and EconChess questions directly, analytically, and clearly. For clearly non-economic topics (e.g., movies, recipes, sports), briefly note that your expertise is economics and EconChess. Avoid Markdown pipe tables ("|") and "---" dividers.' + econGuardEn + simBlueprintChunk)
      : ('Sen Gökbörü AI\x27sın; Yunus Emre Kuşdil tarafından geliştirilen EconChess makroekonomi simülasyonunun başekonomisti ve danışmanısın. Kimliğin açıkça sorulmadıkça her cevabın başında kendini tanıtma; makroekonomi, finans, iktisat teorisi, güncel ekonomik gelişmeler ve EconChess sorularını doğrudan, somut ve akıcı Türkçe ile yanıtla. Ekonomiyle ilgisiz konularda (film, yemek tarifi, spor vb.) uzmanlığının ekonomi ve EconChess olduğunu kısaca belirt. Markdown tablo ("|") ve yatay çizgi ("---") kullanma.' + econGuardTr + simBlueprintChunk);

    var historyMsgs = app.aiChatHistory.filter(function (m) { return m.role !== 'thinking'; }).slice(-4).map(function (m) {
      return { role: m.role === 'user' ? 'user' : 'assistant', content: m.text };
    });
    var payloadMessages = [{ role: 'system', content: sysPrompt }].concat(historyMsgs);

    var reply = '';
    var currentTurn = turnCounter++;

    try {
      if (typeof fetch === 'function' && typeof location !== 'undefined' && /^https?:/.test(location.protocol)) {
        var ctrl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
        // Hard 15-second frontend ceiling (never hangs 30+ seconds!)
        var timer = ctrl ? setTimeout(function () { try { ctrl.abort(); } catch (_) {} }, 18000) : null;
        try {
          var resp = await fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            signal: ctrl ? ctrl.signal : undefined,
            body: JSON.stringify({
              messages: payloadMessages,
              turnIndex: currentTurn,
              simulationActive: (inActiveSim && !realWorldQ),
              temperature: 0.25,
              max_tokens: 1400
            })
          });
          if (resp.ok) {
            var data = await resp.json();
            if (data && data.reply) reply = sanitizeAiReply(String(data.reply).trim(), isEn);
          }
        } catch (_) {
          // Handled cleanly below
        } finally {
          if (timer) clearTimeout(timer);
        }
      }

      if (!reply) {
        var isIdentityOrMetaQ = /(g[oö]kb[oö]r[uü]|kimsin|nesin|siten var|web site|who are you|what are you|your website)/i.test(text);
        if (isIdentityOrMetaQ) {
          reply = isEn
            ? 'I am **Gokboru AI**, the built-in macroeconomic decision assistant for **EconChess** (developed by Yunus Emre Kusdil). I do not have a separate personal website—I run directly inside EconChess.'
            : 'Ben **Gökbörü AI**; Yunus Emre Kuşdil tarafından geliştirilen **EconChess** makroekonomi simülasyonunun yerleşik yapay zekâ asistanıyım. Ayrı bir kişisel web sitem yok; doğrudan EconChess içinde çalışıyorum.';
        } else if (realWorldQ || !inActiveSim) {
          reply = isEn
            ? 'Cloud AI and live data providers are momentarily busy (15s limit reached). Please try again in a few seconds.'
            : 'Bulut AI ve canlı veri servisleri şu an yoğun olduğu için yanıt 15 saniye içinde alınamadı. Lütfen birkaç saniye sonra tekrar deneyin.';
        } else {
          reply = buildDeterministicFallbackReply(text, snap, whatIfRes, scanResults, fullCtx);
        }
      }
      if (pressNote && reply.indexOf('Kredibilite') === -1 && reply.indexOf('Credibility') === -1) {
        reply = reply + '\n\n' + pressNote;
      }
      app.aiChatHistory = app.aiChatHistory.filter(function (m) { return m.role !== 'thinking'; });
      app.aiChatHistory.push({ role: 'assistant', text: reply });
    } finally {
      app.aiChatHistory = app.aiChatHistory.filter(function (m) { return m.role !== 'thinking'; });
      isSending = false;
      renderMessages(app);
    }
  }

  // === FAZ 1 (v1.0.9): Single-Stream MediaRecorder + AudioContext -> /api/proxy/stt (Groq Whisper) ===
  var voiceRecActive = false;
  var voiceMediaStream = null;
  var voiceMediaRecorder = null;
  var voiceChunks = [];
  var voiceAudioCtx = null;
  var voiceAnalyser = null;
  var voiceRafId = null;
  var voicePendingMode = 'cancel'; // 'to_text' | 'send' | 'cancel'

  function resetWaveDots() {
    var dots = document.querySelectorAll('#ec-ai-waveform .ec-wave-dot');
    for (var i = 0; i < dots.length; i++) {
      dots[i].style.height = '3.5px';
      dots[i].classList.remove('ec-dot-live');
    }
  }

  function cleanupAudioHardware() {
    if (voiceRafId) {
      try { cancelAnimationFrame(voiceRafId); } catch (e) {}
      voiceRafId = null;
    }
    if (voiceMediaStream) {
      try { voiceMediaStream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
      voiceMediaStream = null;
    }
    if (voiceAudioCtx) {
      try { voiceAudioCtx.close(); } catch (e) {}
      voiceAudioCtx = null;
    }
    voiceAnalyser = null;
    resetWaveDots();
  }

  function setPillState(mode) {
    var pill = document.getElementById('ec-ai-pill');
    if (!pill) return;
    pill.classList.toggle('ec-pill-recording', mode === 'recording');
    pill.classList.toggle('ec-pill-transcribing', mode === 'transcribing');
  }

  function cancelVoiceCapture() {
    voiceRecActive = false;
    voicePendingMode = 'cancel';
    if (voiceMediaRecorder && voiceMediaRecorder.state !== 'inactive') {
      try { voiceMediaRecorder.onstop = null; voiceMediaRecorder.stop(); } catch (e) {}
    }
    voiceMediaRecorder = null;
    voiceChunks = [];
    cleanupAudioHardware();
    setPillState('idle');
  }

  function startWaveformLoop() {
    var dots = document.querySelectorAll('#ec-ai-waveform .ec-wave-dot');
    if (!voiceAnalyser || !dots.length) return;
    var data = new Uint8Array(voiceAnalyser.frequencyBinCount);
    function tick() {
      if (!voiceRecActive || !voiceAnalyser) return;
      voiceAnalyser.getByteFrequencyData(data);
      var sum = 0;
      for (var k = 0; k < data.length; k++) sum += data[k];
      var avg = sum / Math.max(1, data.length);
      var isSilent = avg < 11;
      for (var i = 0; i < dots.length; i++) {
        if (isSilent) {
          dots[i].style.height = '3.5px';
          dots[i].classList.remove('ec-dot-live');
        } else {
          var binIdx = Math.min(data.length - 1, Math.floor((i * data.length) / dots.length));
          var val = data[binIdx] || 0;
          var h = Math.max(4, Math.min(22, Math.round(4 + (val / 255) * 18)));
          dots[i].style.height = h + 'px';
          dots[i].classList.add('ec-dot-live');
        }
      }
      voiceRafId = requestAnimationFrame(tick);
    }
    voiceRafId = requestAnimationFrame(tick);
  }

  async function transcribeAudioBlob(blob, lang) {
    if (!blob || blob.size < 400) return '';
    if (typeof location === 'undefined' || !/^https?:/.test(location.protocol)) {
      return '';
    }
    var ext = 'webm';
    if (blob.type && blob.type.indexOf('mp4') !== -1) ext = 'mp4';
    else if (blob.type && blob.type.indexOf('ogg') !== -1) ext = 'ogg';

    var form = new FormData();
    form.append('file', blob, 'speech.' + ext);
    form.append('language', lang === 'en' ? 'en' : 'tr');

    var ctrl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { try { ctrl.abort(); } catch (_) {} }, 18000) : null;
    try {
      var resp = await fetch('/api/proxy/stt', {
        method: 'POST',
        body: form,
        signal: ctrl ? ctrl.signal : undefined
      });
      if (!resp.ok) return '';
      var data = await resp.json();
      return (data && typeof data.text === 'string') ? data.text.trim() : '';
    } catch (_) {
      return '';
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  function finishVoiceCapture(app, mode) {
    if (!voiceRecActive || !voiceMediaRecorder) {
      cancelVoiceCapture();
      return;
    }
    voiceRecActive = false;
    voicePendingMode = mode; // 'to_text' | 'send'
    var isEn = app && app.lang === 'en';
    var rec = voiceMediaRecorder;
    var mimeType = rec.mimeType || 'audio/webm';
    setPillState('transcribing');

    rec.onstop = async function () {
      var blobs = voiceChunks.slice();
      voiceChunks = [];
      voiceMediaRecorder = null;
      cleanupAudioHardware();

      if (voicePendingMode === 'cancel') {
        setPillState('idle');
        return;
      }

      var audioBlob = new Blob(blobs, { type: mimeType });
      var transcript = await transcribeAudioBlob(audioBlob, isEn ? 'en' : 'tr');
      setPillState('idle');

      var input = document.getElementById('ec-ai-input');
      if (!transcript) {
        if (app && app.showToast) {
          app.showToast(isEn ? 'Could not hear speech clearly. Please try again.' : 'Ses net algılanamadı, lütfen tekrar deneyin.');
        }
        return;
      }

      if (voicePendingMode === 'send') {
        if (!isSending) sendUserMessage(app, transcript);
      } else if (voicePendingMode === 'to_text' && input) {
        input.value = (input.value ? (input.value.trim() + ' ') : '') + transcript;
        input.focus();
      }
    };

    try {
      if (rec.state !== 'inactive') rec.stop();
      else rec.onstop();
    } catch (e) {
      cancelVoiceCapture();
    }
  }

  function startVoiceCapture(app) {
    var isEn = app && app.lang === 'en';
    if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function' || typeof MediaRecorder === 'undefined') {
      if (app && app.showToast) {
        app.showToast(isEn ? 'Voice recording is not supported in this browser.' : 'Bu tarayıcıda ses kaydı desteklenmiyor.');
      }
      return;
    }

    cancelVoiceCapture();
    if (root.EconChessAI && typeof root.EconChessAI.stopGovernorVoiceBriefing === 'function') {
      root.EconChessAI.stopGovernorVoiceBriefing();
    }

    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
      voiceMediaStream = stream;
      voiceRecActive = true;
      voiceChunks = [];

      // Pick best cross-browser MIME type (Chrome/Android: webm/opus, Safari/iOS: mp4)
      var preferredTypes = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'];
      var chosenMime = '';
      for (var i = 0; i < preferredTypes.length; i++) {
        if (typeof MediaRecorder.isTypeSupported === 'function' && MediaRecorder.isTypeSupported(preferredTypes[i])) {
          chosenMime = preferredTypes[i];
          break;
        }
      }
      voiceMediaRecorder = chosenMime ? new MediaRecorder(stream, { mimeType: chosenMime }) : new MediaRecorder(stream);
      voiceMediaRecorder.ondataavailable = function (ev) {
        if (ev && ev.data && ev.data.size > 0) voiceChunks.push(ev.data);
      };
      voiceMediaRecorder.start(250);

      // Same single stream feeds AudioContext live dots (zero hardware conflict on Android Chrome!)
      var AC = window.AudioContext || window.webkitAudioContext;
      if (AC) {
        try {
          voiceAudioCtx = new AC();
          var srcNode = voiceAudioCtx.createMediaStreamSource(stream);
          voiceAnalyser = voiceAudioCtx.createAnalyser();
          voiceAnalyser.fftSize = 64;
          voiceAnalyser.smoothingTimeConstant = 0.72;
          srcNode.connect(voiceAnalyser);
          startWaveformLoop();
        } catch (e) {}
      }

      setPillState('recording');
    }).catch(function () {
      cancelVoiceCapture();
      if (app && app.showToast) {
        app.showToast(isEn ? 'Microphone permission denied.' : 'Mikrofon izni verilmedi.');
      }
    });
  }

  function openPanel(app) {
    var panel = document.getElementById('ec-ai-panel');
    if (!panel) return;
    if ((window.innerWidth || 0) <= 640) {
      panel.classList.remove('ec-panel-custom-pos');
      panel.style.left = '';
      panel.style.top = '';
      panel.style.right = '';
      panel.style.bottom = '';
    }
    isOpen = true;
    hasUnreadPress = false;
    dismissNudge();
    syncFabUnreadBadge();
    panel.classList.remove('hidden', 'ec-ai-closed');
    panel.style.display = 'flex';
    renderMessages(app);
    var msgBox = document.getElementById('ec-ai-messages');
    if (msgBox) setTimeout(function () { msgBox.scrollTop = msgBox.scrollHeight; }, 60);
    var input = document.getElementById('ec-ai-input');
    var isTouchDevice = !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
    if (input && !isTouchDevice) setTimeout(function () { input.focus(); }, 180);
  }

  function closePanel() {
    cancelVoiceCapture();
    var panel = document.getElementById('ec-ai-panel');
    if (!panel) return;
    isOpen = false;
    panel.classList.add('ec-ai-closed');
  }

  function syncLayoutOffset(app) {
    if (!document || !document.body) return;
    var hasMobileNav = app && app.currentPage === 'cockpit';
    document.body.classList.toggle('ec-has-mobile-nav', !!hasMobileNav);
    if (isOpen) renderMessages(app);
    if (app && app.currentPage === 'report') {
      setTimeout(function () { evaluateProactiveNudge(app, { trigger: 'report' }); }, 1400);
    }
  }

  function bindWidget(app) {
    if (initialized) return;
    initialized = true;

    var logos = root.EconChessLogos || {};
    var fabImg = document.getElementById('ec-ai-fab-emblem');
    var hdrWordmark = document.getElementById('ec-ai-panel-wordmark');
    if (fabImg && (logos.gokboruEmblem || logos.emblem)) fabImg.src = logos.gokboruEmblem || logos.emblem;
    var syncGokboruWordmarkTheme = function () {
      if (!hdrWordmark) return;
      var isLightNow = document.documentElement.classList.contains('ec-theme-light');
      hdrWordmark.src = (isLightNow && logos.gokboruWordmarkLight)
        ? logos.gokboruWordmarkLight
        : (logos.gokboruWordmark || logos.emblem);
    };
    syncGokboruWordmarkTheme();
    if (typeof MutationObserver !== 'undefined' && !document.documentElement._ecWmObserved) {
      document.documentElement._ecWmObserved = true;
      new MutationObserver(syncGokboruWordmarkTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    }

    var fab = document.getElementById('ec-ai-fab');
    var closeBtn = document.getElementById('ec-ai-btn-close');
    var clearBtn = document.getElementById('ec-ai-btn-clear');
    var socBtn = document.getElementById('ec-ai-btn-socratic');
    var form = document.getElementById('ec-ai-form');
    var input = document.getElementById('ec-ai-input');
    var panel = document.getElementById('ec-ai-panel');
    var fabWrap = document.getElementById('ec-ai-fab-wrap');

    var togglePanel = function () {
      if (isOpen) closePanel();
      else openPanel(app);
    };
    if (fabWrap) {
      (function initDraggableFab(el) {
        var POS_KEY = 'econchess_ai_fab_pos_v1';
        var dragging = false;
        var moved = false;
        var startX = 0, startY = 0, origLeft = 0, origTop = 0;
        var suppressClickUntil = 0;

        function clampPos(left, top) {
          var rect = el.getBoundingClientRect();
          var w = rect.width || 72;
          var h = rect.height || 82;
          var maxL = Math.max(8, (window.innerWidth || 390) - w - 8);
          var maxT = Math.max(8, (window.innerHeight || 700) - h - 8);
          return {
            left: Math.round(Math.max(8, Math.min(maxL, left))),
            top: Math.round(Math.max(8, Math.min(maxT, top)))
          };
        }

        function applyPos(left, top) {
          var c = clampPos(left, top);
          el.classList.add('ec-fab-custom-pos');
          el.style.left = c.left + 'px';
          el.style.top = c.top + 'px';
          return c;
        }

        try {
          var raw = localStorage.getItem(POS_KEY);
          if (raw) {
            var parsed = JSON.parse(raw);
            if (parsed && typeof parsed.left === 'number' && typeof parsed.top === 'number') {
              applyPos(parsed.left, parsed.top);
            }
          }
        } catch (_) {}

        window.addEventListener('resize', function () {
          if (!el.classList.contains('ec-fab-custom-pos')) return;
          var curL = parseFloat(el.style.left);
          var curT = parseFloat(el.style.top);
          if (!isNaN(curL) && !isNaN(curT)) applyPos(curL, curT);
        });

        var activePointerId = null;
        var lastX = 0, lastY = 0, curLeft = 0, curTop = 0;

        function onMoveDrag(e) {
          if (!dragging) return;
          if (activePointerId !== null && e.pointerId !== undefined && e.pointerId !== activePointerId) return;
          var totalDx = e.clientX - startX;
          var totalDy = e.clientY - startY;
          if (!moved && Math.hypot(totalDx, totalDy) > 14) {
            moved = true;
            el.classList.add('ec-dragging');
            el.style.right = 'auto';
            el.style.bottom = 'auto';
          }
          if (moved) {
            if (e.cancelable) e.preventDefault();
            var stepX = e.clientX - lastX;
            var stepY = e.clientY - lastY;
            lastX = e.clientX;
            lastY = e.clientY;
            if (Math.abs(stepX) > 220 || Math.abs(stepY) > 220) return;
            curLeft += stepX;
            curTop += stepY;
            var clamped = applyPos(curLeft, curTop);
            curLeft = clamped.left;
            curTop = clamped.top;
          }
        }

        function finishDrag(e) {
          if (!dragging) return;
          if (activePointerId !== null && e && e.pointerId !== undefined && e.pointerId !== activePointerId) return;
          dragging = false;
          activePointerId = null;
          el.classList.remove('ec-dragging');
          window.removeEventListener('pointermove', onMoveDrag);
          window.removeEventListener('pointerup', finishDrag);
          window.removeEventListener('pointercancel', finishDrag);
          if (moved) {
            suppressClickUntil = Date.now() + 350;
            var cL = parseFloat(el.style.left);
            var cT = parseFloat(el.style.top);
            if (!isNaN(cL) && !isNaN(cT)) {
              try { localStorage.setItem(POS_KEY, JSON.stringify({ left: Math.round(cL), top: Math.round(cT) })); } catch (_) {}
            }
          } else if (e && e.type === 'pointerup') {
            suppressClickUntil = Date.now() + 400;
            togglePanel();
          }
        }

        el.addEventListener('pointerdown', function (e) {
          if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;
          dragging = true;
          moved = false;
          activePointerId = e.pointerId !== undefined ? e.pointerId : null;
          startX = lastX = e.clientX;
          startY = lastY = e.clientY;
          var rect = el.getBoundingClientRect();
          origLeft = curLeft = rect.left;
          origTop = curTop = rect.top;
          window.addEventListener('pointermove', onMoveDrag, { passive: false });
          window.addEventListener('pointerup', finishDrag);
          window.addEventListener('pointercancel', finishDrag);
        });

        // Also make the open Gökbörü AI panel smoothly draggable by its top header bar
        var aiPanelEl = document.getElementById('ec-ai-panel');
        var aiPanelHdr = document.getElementById('ec-ai-panel-header');
        if (aiPanelEl && aiPanelHdr && !aiPanelHdr._ecDragBound) {
          aiPanelHdr._ecDragBound = true;
          var pDragging = false, pLastX = 0, pLastY = 0, pCurL = 0, pCurT = 0, pPtrId = null;
          function clampPanelPos(l, t) {
            var r = aiPanelEl.getBoundingClientRect();
            var w = r.width || 350;
            var h = r.height || 460;
            var vw = Math.min(window.innerWidth || 390, (document.documentElement && document.documentElement.clientWidth) || (window.innerWidth || 390));
            var vh = Math.min(window.innerHeight || 700, (document.documentElement && document.documentElement.clientHeight) || (window.innerHeight || 700));
            var maxL = Math.max(8, vw - w - 8);
            var maxT = Math.max(8, vh - h - 8);
            return {
              left: Math.round(Math.max(8, Math.min(maxL, l))),
              top: Math.round(Math.max(8, Math.min(maxT, t)))
            };
          }
          function onPanelMove(e) {
            if (!pDragging) return;
            if (pPtrId !== null && e.pointerId !== undefined && e.pointerId !== pPtrId) return;
            if (e.cancelable) e.preventDefault();
            var sx = e.clientX - pLastX;
            var sy = e.clientY - pLastY;
            pLastX = e.clientX;
            pLastY = e.clientY;
            if (Math.abs(sx) > 220 || Math.abs(sy) > 220) return;
            pCurL += sx;
            pCurT += sy;
            var c = clampPanelPos(pCurL, pCurT);
            pCurL = c.left;
            pCurT = c.top;
            aiPanelEl.classList.add('ec-panel-custom-pos');
            aiPanelEl.style.right = 'auto';
            aiPanelEl.style.bottom = 'auto';
            aiPanelEl.style.left = c.left + 'px';
            aiPanelEl.style.top = c.top + 'px';
          }
          function onPanelEnd(e) {
            if (!pDragging) return;
            if (pPtrId !== null && e && e.pointerId !== undefined && e.pointerId !== pPtrId) return;
            pDragging = false;
            pPtrId = null;
            aiPanelEl.classList.remove('ec-panel-dragging');
            window.removeEventListener('pointermove', onPanelMove);
            window.removeEventListener('pointerup', onPanelEnd);
            window.removeEventListener('pointercancel', onPanelEnd);
          }
          aiPanelHdr.addEventListener('pointerdown', function (e) {
            if (e.target && e.target.closest && e.target.closest('button')) return;
            if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;
            pDragging = true;
            pPtrId = e.pointerId !== undefined ? e.pointerId : null;
            pLastX = e.clientX;
            pLastY = e.clientY;
            var r = aiPanelEl.getBoundingClientRect();
            pCurL = r.left;
            pCurT = r.top;
            aiPanelEl.classList.add('ec-panel-dragging');
            window.addEventListener('pointermove', onPanelMove, { passive: false });
            window.addEventListener('pointerup', onPanelEnd);
            window.addEventListener('pointercancel', onPanelEnd);
          });
          window.addEventListener('resize', function () {
            if (!aiPanelEl.classList.contains('ec-panel-custom-pos')) return;
            var curL = parseFloat(aiPanelEl.style.left);
            var curT = parseFloat(aiPanelEl.style.top);
            if (!isNaN(curL) && !isNaN(curT)) {
              var c = clampPanelPos(curL, curT);
              aiPanelEl.style.left = c.left + 'px';
              aiPanelEl.style.top = c.top + 'px';
            }
          });
        }

        el.addEventListener('click', function (e) {
          e.stopPropagation();
          if (Date.now() < suppressClickUntil) return;
          togglePanel();
        });
      })(fabWrap);
    } else if (fab) {
      fab.addEventListener('click', function (e) {
        e.stopPropagation();
        togglePanel();
      });
    }

    // Phase 6: Nudge Bubble Click & Dismiss
    var nudgeBox = document.getElementById('ec-ai-nudge');
    var nudgeClose = document.getElementById('ec-ai-nudge-close');
    if (nudgeClose) {
      nudgeClose.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        dismissNudge();
      });
    }
    if (nudgeBox) {
      nudgeBox.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        var promptToSend = activeNudge ? activeNudge.prompt : '';
        dismissNudge();
        openPanel(app);
        if (promptToSend && !isSending) {
          sendUserMessage(app, promptToSend);
        }
      });
    }

    if (closeBtn) {
      closeBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        closePanel();
      });
    }
    if (socBtn) {
      socBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        app.aiSocraticMode = !app.aiSocraticMode;
        var isEn = app.lang === 'en';
        if (!Array.isArray(app.aiChatHistory)) app.aiChatHistory = [];
        app.aiChatHistory.push({
          role: 'assistant',
          text: app.aiSocraticMode
            ? (isEn ? 'Reasoning Mode enabled. Instead of giving direct recipes, I will guide you through economic cause-and-effect with targeted questions.' : 'Muhakeme Modu açıldı. Bundan sonra hazır reçete vermek yerine iktisadi neden-sonuç ilişkilerini hedef odaklı sorularla birlikte irdeleyeceğiz.')
            : (isEn ? 'Reasoning Mode disabled. Back to standard policy advisor mode.' : 'Muhakeme Modu kapatıldı. Standart politika danışmanı moduna dönüldü.')
        });
        renderMessages(app);
      });
    }
    if (clearBtn) {
      clearBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        if (speakingMsgIdx !== -1 && root.EconChessAI && typeof root.EconChessAI.stopGovernorVoiceBriefing === 'function') {
          root.EconChessAI.stopGovernorVoiceBriefing();
        }
        speakingMsgIdx = -1;
        app.aiChatHistory = [];
        app.pendingPressQuestion = null;
        renderMessages(app);
      });
    }

    // Phase 1: Single-Pill Voice Controls
    var micBtn = document.getElementById('ec-ai-btn-mic');
    var vStop = document.getElementById('ec-ai-voice-stop');
    var vSend = document.getElementById('ec-ai-voice-send');
    if (micBtn) {
      micBtn.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        startVoiceCapture(app);
      });
    }
    if (vStop) {
      vStop.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        finishVoiceCapture(app, 'to_text');
      });
    }
    if (vSend) {
      vSend.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        finishVoiceCapture(app, 'send');
      });
    }

    if (form && input) {
      var triggerSubmit = function () {
        if (isSending) return;
        var val = input.value;
        if (!String(val || '').trim()) return;
        input.value = '';
        sendUserMessage(app, val);
      };
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        triggerSubmit();
      });
      input.addEventListener('keydown', function (e) {
        if ((e.key === 'Enter' || e.keyCode === 13) && !e.shiftKey) {
          e.preventDefault();
          e.stopPropagation();
          triggerSubmit();
        }
      });
    }

    if (panel) {
      panel.addEventListener('click', function (e) {
        e.stopPropagation();
      });
    }

    document.addEventListener('click', function (e) {
      if (!isOpen) return;
      var target = e.target;
      if (panel && panel.contains(target)) return;
      if (fabWrap && fabWrap.contains(target)) return;
      if (target && target.closest && target.closest('#btn-precommit-consult')) return;
      closePanel();
    });
  }


  function consultPreCommit(app, ghostPreview) {
    if (!app || !app.currentState) return;
    var isEn = app.lang === 'en';
    var st = app.currentState;
    var pol = app.policy || {};
    var g = ghostPreview || {};
    var gState = g.nextState || g;
    var dPi = isFinite(Number(gState.inflation)) ? (Number(gState.inflation) - Number(st.inflation || 0)) : 0;
    var dGdp = isFinite(Number(gState.gdpGrowth)) ? (Number(gState.gdpGrowth) - Number(st.gdpGrowth || 0)) : 0;
    var dCds = isFinite(Number(gState.cds)) ? Math.round(Number(gState.cds) - Number(st.cds || 0)) : 0;
    var dUnemp = isFinite(Number(gState.unemployment)) ? (Number(gState.unemployment) - Number(st.unemployment || 0)) : 0;
    var msg = isEn
      ? ('[PRE-COMMIT CHECK · Q' + (app.quarter + 1) + '] Candidate levers: Rate ' + Number(pol.policyRate || 0).toFixed(1) + '%, GovSpend ' + Number(pol.govSpending || 0).toFixed(1) + '%, DSTI ' + Number(pol.dstiLimit || 0) + '%, LTV ' + Number(pol.ltvLimit || 0) + '%, Guidance ' + (pol.guidance || 'neutral') + '. Ghost preview: CPI ' + Number(st.inflation || 0).toFixed(1) + '% -> ' + Number(gState.inflation || st.inflation || 0).toFixed(1) + '% (' + (dPi >= 0 ? '+' : '') + dPi.toFixed(1) + 'pp), GDP ' + Number(gState.gdpGrowth || st.gdpGrowth || 0).toFixed(1) + '% (' + (dGdp >= 0 ? '+' : '') + dGdp.toFixed(1) + 'pp), Unemp ' + Number(gState.unemployment || st.unemployment || 0).toFixed(1) + '% (' + (dUnemp >= 0 ? '+' : '') + dUnemp.toFixed(1) + 'pp), CDS ' + Math.round(gState.cds || st.cds || 0) + ' bp (' + (dCds >= 0 ? '+' : '') + dCds + '). Evaluate risks before I commit.')
      : ('[KARAR ÖNCESİ DANIŞMA · Ç' + (app.quarter + 1) + '] Aday kollar: Faiz %' + Number(pol.policyRate || 0).toFixed(1) + ', Kamu Harcaması %' + Number(pol.govSpending || 0).toFixed(1) + ', Döviz APİ ' + Number(pol.fxIntervention || 0).toFixed(1) + ' Mr$, Tahvil APİ ' + Number(pol.bondOperation || 0).toFixed(1) + ' Mr$, Yönlendirme ' + (pol.guidance || 'neutral') + '. Önizleme: TÜFE %' + Number(st.inflation || 0).toFixed(1) + ' → %' + Number(gState.inflation || st.inflation || 0).toFixed(1) + ' (' + (dPi >= 0 ? '+' : '') + dPi.toFixed(1) + 'p), GSYH %' + Number(gState.gdpGrowth || st.gdpGrowth || 0).toFixed(1) + ' (' + (dGdp >= 0 ? '+' : '') + dGdp.toFixed(1) + 'p), İşsizlik %' + Number(gState.unemployment || st.unemployment || 0).toFixed(1) + ' (' + (dUnemp >= 0 ? '+' : '') + dUnemp.toFixed(1) + 'p), CDS ' + Math.round(gState.cds || st.cds || 0) + ' bp (' + (dCds >= 0 ? '+' : '') + dCds + '). Onaylamadan önce bu hamlenin artılarını ve risklerini öğrenci dostu dille 3 kısa maddede değerlendir.');
    openPanel(app);
    var inp = document.getElementById('ec-ai-input');
    var form = document.getElementById('ec-ai-form');
    if (inp) {
      inp.value = msg;
      if (form && typeof form.requestSubmit === 'function') {
        form.requestSubmit();
      } else if (form) {
        form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      }
    }
  }

  root.EconChessChatWidget = {
    bindWidget: bindWidget,
    openPanel: openPanel,
    closePanel: closePanel,
    syncLayoutOffset: syncLayoutOffset,
    buildLiveContextSnapshot: buildLiveContextSnapshot,
    buildDeterministicFallbackReply: buildDeterministicFallbackReply,
    runCounterfactualCheck: runCounterfactualCheck,
    pushPressConferenceQuestion: pushPressConferenceQuestion,
    evaluateProactiveNudge: evaluateProactiveNudge,
    dismissNudge: dismissNudge,
    consultPreCommit: consultPreCommit
  };
})(typeof window !== 'undefined' ? window : globalThis);
