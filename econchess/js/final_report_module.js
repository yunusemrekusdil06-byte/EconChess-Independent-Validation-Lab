/* === final_report_module.js === */
/**
 * EconChess Platform v1.0 — Final Policy Trade-Off & Performance Report
 * - Apache ECharts dual-series Gold/Cyan Radar (Final Term vs. Initial Q0 Baseline)
 * - Pure Multi-Axis Scorecard (ZERO IMF, ZERO Monomorphism/Polymorphism, ZERO Bot comparison, ZERO Veto/Pyrrhic box)
 * - Governor & Finance Minister Counterfactual Policy Review + Bilingual Male Voice Briefing
 * Strictly TR | EN. Zero Emojis. Zero provider brand leaks.
 */
(function (root) {
  'use strict';

  var tradeoffRadar = null;
  var radarResizeBound = false;

  function fmtDelta(val, unit, dec, isEn) {
    var v = Number(val || 0);
    if (Math.abs(v) < (dec === 0 ? 0.5 : (dec === 3 ? 0.0005 : 0.05))) v = 0;
    var sign = v > 0 ? '+' : (v < 0 ? '-' : '');
    if (unit === 'bp') return sign + Math.round(Math.abs(v)) + 'bp';
    if (unit === '$B') return sign + '$' + Math.abs(v).toFixed(1) + (isEn ? 'B' : ' Mr');
    if (unit === 'pp') return sign + Math.abs(v).toFixed(dec) + (isEn ? ' pp' : ' puan');
    if (unit === '%') return isEn ? (sign + Math.abs(v).toFixed(dec) + '%') : (sign + '%' + Math.abs(v).toFixed(dec));
    return sign + Math.abs(v).toFixed(dec);
  }

  function fmtPctVal(v, isEn) {
    var n = Math.abs(Number(v)) < 0.05 ? 0 : Number(v);
    var sign = n < 0 ? '-' : '';
    var absStr = Math.abs(n).toFixed(1);
    return isEn ? (sign + absStr + '%') : (sign + '%' + absStr);
  }

  function escapeHtml(str) {
    return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function sanitizeNarrative(text, isEn) {
    var s = String(text || '').trim();
    if (!s) return '';
    s = s.replace(/%{2,}/g, '%');
    if (!isEn) {
      s = s.replace(/\bQ0\b/g, 'Başlangıç Dönemi');
      s = s.replace(/\bQ(1[0-6]|[1-9])\b/g, '$1. Çeyrek');
    }
    return s;
  }

  function formatNarrativeParagraphs(text, isEn) {
    var clean = sanitizeNarrative(text, isEn);
    if (!clean) return '';
    return clean.split(/\n{2,}/).map(function (para) {
      return '<p class="text-xs sm:text-[13px] text-slate-200 leading-relaxed mb-2.5 last:mb-0">' +
        escapeHtml(para.trim()).replace(/\n/g, '<br>') + '</p>';
    }).join('');
  }

  function renderFinalReport(app) {
    var M = root.EconChessMath;
    var isEn = app.lang === 'en';
    var init = app.initialState;
    var fin = app.currentState;
    var completedQ = Math.max(0, Number(app.quarter) || 0);
    var quarters = completedQ;
    var repG20 = (app.setup && app.setup.g20Code) ? String(app.setup.g20Code).toUpperCase() : null;
    var repArchId = (app.setup && app.setup.archetypeId) ? String(app.setup.archetypeId) : '';
    var repIsRes = !!((fin && fin.isReserveCurrency) ||
      (repG20 && { US: 1, DE: 1, FR: 1, IT: 1, GB: 1, JP: 1 }[repG20]) ||
      { hist_2008: 1, hist_1970s: 1, hist_2022: 1, tip6: 1 }[repArchId]);
    var scorecard = M.computeScorecard(app.history.slice(1), init, fin, { isReserveCurrency: repIsRes, piTarget: app.institutional && app.institutional.piTarget });
    scorecard.baseTotalScore = scorecard.totalScore;
    scorecard.baseLetterGrade = scorecard.letterGrade;
    scorecard.pressBonus = 0;
    var postMortem = M.analyzePostMortem(app.history.slice(1), init);
    var cStudent = (app.classroom && (app.classroom.studentName || app.classroom.student)) || '';
    var cCode = (app.classroom && (app.classroom.classCode || app.classroom.code)) || '';
    var verifyHash = M.computeVerificationHash(cStudent, cCode, app.history, scorecard);

    app._lastReportData = {
      scorecard: scorecard,
      postMortem: postMortem,
      verifyHash: verifyHash
    };

    var deltas = [
      { key: 'inflation',      tr: 'Enflasyon Değişimi',   en: 'Inflation Change',    val: fin.inflation - init.inflation,           unit: 'pp', dec: 1, better: 'low'  },
      { key: 'gdpGrowth',      tr: 'Reel Büyüme Değişimi', en: 'Real Growth Change',  val: fin.gdpGrowth - init.gdpGrowth,           unit: 'pp', dec: 1, better: 'high' },
      { key: 'cds',            tr: 'CDS Risk Primi',       en: 'CDS Spread',          val: fin.cds - init.cds,                       unit: 'bp', dec: 0, better: 'low'  },
      { key: 'budgetBalance',  tr: 'Bütçe Dengesi',        en: 'Budget Balance',      val: fin.budgetBalance - init.budgetBalance,   unit: 'pp', dec: 1, better: 'high' },
      { key: 'currentAccount', tr: 'Cari Denge',           en: 'Current Account',     val: fin.currentAccount - init.currentAccount, unit: 'pp', dec: 1, better: 'high' },
      { key: 'debtGdp',        tr: 'Borç / GSYH',          en: 'Public Debt/GDP',     val: fin.debtGdp - init.debtGdp,               unit: 'pp', dec: 1, better: 'low'  },
      { key: 'gini',           tr: 'Gini Katsayısı',       en: 'Gini Index',          val: fin.gini - init.gini,                     unit: '',   dec: 3, better: 'low'  },
      { key: 'fxReserves',     tr: 'MB Rezervleri',        en: 'FX Reserves',         val: fin.fxReserves - init.fxReserves,         unit: '$B', dec: 1, better: 'high' },
      { key: 'unemployment',   tr: 'İşsizlik Oranı',       en: 'Unemployment',        val: fin.unemployment - init.unemployment,     unit: 'pp', dec: 1, better: 'low'  },
      { key: 'fxRate',         tr: 'Döviz Kuru Değişimi',  en: 'FX Rate Change',      val: ((fin.fxRate - init.fxRate) / Math.max(1, init.fxRate)) * 100, unit: '%', dec: 1, better: 'low' }
    ];
    app._lastReportData.deltas = deltas;

    // Classroom Verification Strip
    var certBox = document.getElementById('report-classroom-cert');
    if (certBox) {
      if (cCode || cStudent) {
        certBox.classList.remove('hidden');
        certBox.className = 'ec-glass rounded-xl p-3.5 border border-[#D4AF37]/45';
        certBox.innerHTML =
          '<div class="flex flex-wrap items-center justify-between gap-2 text-xs font-mono-ec">' +
          '<span class="text-[#F1D592]"><strong>' + (isEn ? 'CLASSROOM VERIFICATION: ' : 'SINIF ÖDEV DOĞRULAMA: ') + '</strong>' + (cStudent || (isEn ? 'Student' : 'Öğrenci')) + ' | ' + (isEn ? 'Code: ' : 'Kod: ') + (cCode || (isEn ? 'OPEN' : 'SERBEST')) + '</span>' +
          '<span class="px-2.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-500/45 text-emerald-300 font-bold">HASH: ' + verifyHash + '</span></div>';
      } else {
        certBox.classList.add('hidden');
      }
    }

    // FAZ 12: Executive Summary Hero Banner (Central Bank Monetary Policy Report Header)
    var heroEl = document.getElementById('report-hero-banner');
    if (heroEl) {
      var realRateHero = Number(fin.policyRate || 0) - Number(fin.inflation || 0);
      var scenTitle = '';
      if (app.setup && app.setup.archetypeId) {
        var aid = String(app.setup.archetypeId);
        if (aid.indexOf('g20_') === 0 && Array.isArray(M.G20_COUNTRIES)) {
          var code = aid.slice(4);
          var mc = M.G20_COUNTRIES.find(function (c) { return c.code === code; });
          if (mc) scenTitle = (isEn ? (mc.nameEn || mc.nameTr) : (mc.nameTr || mc.nameEn)) + (isEn ? ' — Real Country Profile' : ' — Gerçek Ülke Profili');
        } else if (Array.isArray(M.ARCHETYPES)) {
          var ma = M.ARCHETYPES.find(function (a) { return a.id === aid; });
          if (ma) scenTitle = isEn ? (ma.nameEn || ma.nameTr) : (ma.nameTr || ma.nameEn);
        }
      }
      if (!scenTitle && app.setup) {
        scenTitle = (isEn ? (app.setup.titleEn || app.setup.nameEn || app.setup.name) : (app.setup.titleTr || app.setup.nameTr || app.setup.name)) || '';
      }
      if (!scenTitle) scenTitle = isEn ? 'Macroeconomic Policy Simulation' : 'Makroekonomik Politika Simülasyonu';
      var todayStr = new Date().toLocaleDateString(isEn ? 'en-GB' : 'tr-TR', { day: '2-digit', month: 'short', year: 'numeric' });
      heroEl.innerHTML =
        '<div class="flex flex-col md:flex-row md:items-center justify-between gap-4">' +
        '<div class="space-y-1.5 min-w-0">' +
        '<div class="text-[10px] font-mono-ec font-bold uppercase tracking-[0.18em] ec-hero-kicker">' +
        (isEn ? 'MONETARY POLICY & MACROECONOMIC PERFORMANCE REPORT' : 'PARA POLİTİKASI VE MAKROEKONOMİK PERFORMANS RAPORU') + '</div>' +
        '<h1 class="font-serif-ec text-xl sm:text-2xl font-bold ec-hero-title leading-tight">' + escapeHtml(scenTitle) + '</h1>' +
        '<div class="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-mono-ec ec-hero-meta">' +
        '<span>' + (completedQ === 0 ? (isEn ? ('Baseline State (0 / ' + (app.maxQuarters || 8) + ' Quarters)') : ('Başlangıç Durumu (0 / ' + (app.maxQuarters || 8) + ' Çeyrek)')) : (isEn ? ('Horizon: ' + completedQ + ' / ' + (app.maxQuarters || 8) + ' Quarters') : ('Tamamlanan Ufuk: ' + completedQ + ' / ' + (app.maxQuarters || 8) + ' Çeyrek'))) + '</span>' +
        '<span>•</span>' +
        '<span>' + (isEn ? 'Simple Real Rate: ' : 'Basit Reel Faiz: ') + '<strong>' + (realRateHero >= 0 ? '+' : '') + realRateHero.toFixed(1) + (isEn ? ' pp' : ' puan') + '</strong></span>' +
        '<span>•</span>' +
        (app.mandatePriority ? ('<span>•</span><span class="text-[#F5DC9B] font-semibold">' + (isEn ? 'Term 2 Mandate: ' : '2. Dönem Hedefi: ') +
          (app.mandatePriority === 'price_stability' ? (isEn ? 'Price Stability' : 'Fiyat İstikrarı')
            : (app.mandatePriority === 'growth_jobs' ? (isEn ? 'Employment & Growth' : 'İstihdam ve Büyüme')
            : (isEn ? 'Balanced Social Welfare' : 'Dengeli Sosyal Refah'))) + '</span>') : '') +
        (app.autoShockEnabled ? ('<span>•</span><span>' + (isEn ? 'Shock Seed: ' : 'Şok Seed: ') + '<strong>' + escapeHtml((cCode || (root.EconChessTerminal && root.EconChessTerminal.lastAutonomousSeed) || 'EC-AUTO-DEFAULT')) + '</strong></span>') : '') +
        '<span>•</span><span>' + todayStr + '</span>' +
        '</div></div>' +
        '<div class="flex items-center gap-3.5 shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-white/15">' +
        '<div class="text-right">' +
        '<div class="text-[10px] font-mono-ec uppercase tracking-wider ec-hero-meta">' + (isEn ? 'Composite Score' : 'Bileşik Performans') + '</div>' +
        '<div id="report-hero-score-val" class="font-mono-ec text-2xl sm:text-3xl font-extrabold ec-hero-score leading-none mt-0.5">' + scorecard.totalScore + '<span class="text-sm font-semibold opacity-75">/100</span></div>' +
        '<div id="report-hero-press-badge" class="hidden text-[10px] font-mono-ec font-semibold mt-1"></div>' +
        '</div>' +
        '<div id="report-hero-grade-val" class="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#F1D592] to-[#A67C22] text-[#050811] font-serif-ec font-extrabold text-2xl flex items-center justify-center shadow-[0_6px_22px_rgba(212,175,55,0.45)] border border-[#F5DC9B]/80">' + scorecard.letterGrade + '</div>' +
        '</div></div>';
    }

    // Update Post-Mortem heading for EN
    var pmHead = document.getElementById('report-postmortem-heading');
    if (pmHead) {
      pmHead.textContent = isEn ? 'Quarterly Policy Turning Points & Post-Mortem' : 'Çeyreklik Politika Dönüm Noktaları ve Kırılma Analizi';
    }

    // 10 Institutional Delta KPI Cards with Left Status Accent Border
    var pills = document.getElementById('report-delta-pills');
    if (pills) {
      pills.innerHTML = deltas.map(function (d) {
        var good = (d.better === 'low' && d.val <= 0) || (d.better === 'high' && d.val >= 0);
        var isZero = Math.abs(d.val) < 0.001;
        var clr = isZero ? 'text-slate-200' : (good ? 'text-emerald-400' : 'text-rose-400');
        var accentCls = isZero ? 'ec-pill-neu' : (good ? 'ec-pill-pos' : 'ec-pill-neg');
        return (
          '<div class="ec-subcard ec-report-pill ' + accentCls + ' px-3.5 py-3 flex flex-col justify-between gap-1.5 min-w-0">' +
          '<div class="flex items-center justify-between gap-1.5 min-w-0">' +
          '<span class="text-[11px] font-semibold text-slate-200 leading-snug truncate">' + (isEn ? d.en : d.tr) + '</span>' +
          '<button type="button" class="ec-info-btn shrink-0" data-info-key="' + d.key + '" aria-label="Info">i</button>' +
          '</div>' +
          '<div class="font-mono-ec text-base font-bold ' + clr + '">' + fmtDelta(d.val, d.unit, d.dec, isEn) + '</div>' +
          '</div>'
        );
      }).join('');
    }

    // FAZ 13: 3-Column Start -> End | Delta Balance-Sheet Comparison Table (Zero Duplication, Includes Trade Balance)
    var sumEl = document.getElementById('report-summary-table');
    if (sumEl) {
      var initTB = Number(init.tradeBalance !== undefined ? init.tradeBalance : (init.currentAccount || 0) * 0.85);
      var finTB  = Number(fin.tradeBalance  !== undefined ? fin.tradeBalance  : (fin.currentAccount  || 0) * 0.85);
      var compRows = [
        { tr: 'Enflasyon',           en: 'Inflation',       s0: fmtPctVal(init.inflation, isEn),     s1: fmtPctVal(fin.inflation, isEn),     d: fin.inflation - init.inflation,         u: 'pp', dec: 1, better: 'low'  },
        { tr: 'Reel Büyüme',         en: 'Real Growth',     s0: fmtPctVal(init.gdpGrowth, isEn),     s1: fmtPctVal(fin.gdpGrowth, isEn),     d: fin.gdpGrowth - init.gdpGrowth,         u: 'pp', dec: 1, better: 'high' },
        { tr: 'Politika Faizi',      en: 'Policy Rate',     s0: fmtPctVal(init.policyRate, isEn),    s1: fmtPctVal(fin.policyRate, isEn),    d: fin.policyRate - init.policyRate,       u: 'pp', dec: 1, better: 'none' },
        { tr: 'CDS Risk Primi',      en: 'CDS Spread',      s0: Math.round(init.cds) + 'bp',         s1: Math.round(fin.cds) + 'bp',         d: fin.cds - init.cds,                     u: 'bp', dec: 0, better: 'low'  },
        { tr: 'İşsizlik Oranı',      en: 'Unemployment',    s0: fmtPctVal(init.unemployment, isEn),  s1: fmtPctVal(fin.unemployment, isEn),  d: fin.unemployment - init.unemployment,   u: 'pp', dec: 1, better: 'low'  },
        { tr: 'Dış Ticaret Dengesi', en: 'Trade Balance',   s0: fmtPctVal(initTB, isEn),             s1: fmtPctVal(finTB, isEn),             d: finTB - initTB,                         u: 'pp', dec: 1, better: 'high' },
        { tr: 'Bütçe Dengesi',       en: 'Budget Balance',  s0: fmtPctVal(init.budgetBalance, isEn), s1: fmtPctVal(fin.budgetBalance, isEn), d: fin.budgetBalance - init.budgetBalance, u: 'pp', dec: 1, better: 'high' },
        { tr: 'Borç / GSYH',         en: 'Debt / GDP',      s0: fmtPctVal(init.debtGdp, isEn),       s1: fmtPctVal(fin.debtGdp, isEn),       d: fin.debtGdp - init.debtGdp,             u: 'pp', dec: 1, better: 'low'  },
        { tr: 'MB Rezervleri',       en: 'FX Reserves',     s0: M.formatReserves(init.fxReserves, isEn), s1: M.formatReserves(fin.fxReserves, isEn), d: fin.fxReserves - init.fxReserves, u: '$B', dec: 1, better: 'high' },
        { tr: 'Rezerv Yeterliliği',  en: 'Reserve Months',  s0: Number(init.reserveMonths || 0).toFixed(1) + (isEn ? ' mo' : ' ay'), s1: Number(fin.reserveMonths || 0).toFixed(1) + (isEn ? ' mo' : ' ay'), d: Number(fin.reserveMonths || 0) - Number(init.reserveMonths || 0), u: isEn ? ' mo' : ' ay', dec: 1, better: 'high' },
        { tr: 'Gini Katsayısı',      en: 'Gini Index',      s0: Number(init.gini).toFixed(3),        s1: Number(fin.gini).toFixed(3),        d: fin.gini - init.gini,                   u: '',   dec: 3, better: 'low'  },
        { tr: 'Tahvil Faiz Riski',   en: 'Bond Duration Risk', s0: Number(init.bondDurationRisk || 0).toFixed(2) + (isEn ? 'pp' : 'p'), s1: Number(fin.bondDurationRisk || 0).toFixed(2) + (isEn ? 'pp' : 'p'), d: Number(fin.bondDurationRisk || 0) - Number(init.bondDurationRisk || 0), u: isEn ? 'pp' : 'p', dec: 2, better: 'low' },
        { tr: 'Kur Uyumsuzluğu',     en: 'FX Mismatch',     s0: Number(init.fxOpenPosition || 0).toFixed(2) + (isEn ? 'pp' : 'p'), s1: Number(fin.fxOpenPosition || 0).toFixed(2) + (isEn ? 'pp' : 'p'), d: Number(fin.fxOpenPosition || 0) - Number(init.fxOpenPosition || 0), u: isEn ? 'pp' : 'p', dec: 2, better: 'low' },
        { tr: 'Dolarizasyon (E7)',   en: 'Dollarization (E7)', s0: fmtPctVal(Number(init.dollarizationRate !== undefined ? init.dollarizationRate : 0.25) * 100, isEn), s1: fmtPctVal(Number(fin.dollarizationRate !== undefined ? fin.dollarizationRate : 0.25) * 100, isEn), d: (Number(fin.dollarizationRate !== undefined ? fin.dollarizationRate : 0.25) - Number(init.dollarizationRate !== undefined ? init.dollarizationRate : 0.25)) * 100, u: isEn ? 'pp' : 'p', dec: 1, better: 'low' },
        { tr: 'İhtiyati Tasarruf',   en: 'Precautionary Sav.', s0: fmtPctVal(Number(init.precautionarySaving !== undefined ? init.precautionarySaving : 0.12) * 100, isEn), s1: fmtPctVal(Number(fin.precautionarySaving !== undefined ? fin.precautionarySaving : 0.12) * 100, isEn), d: (Number(fin.precautionarySaving !== undefined ? fin.precautionarySaving : 0.12) - Number(init.precautionarySaving !== undefined ? init.precautionarySaving : 0.12)) * 100, u: isEn ? 'pp' : 'p', dec: 1, better: 'none' }
      ];
      sumEl.innerHTML =
        '<div class="overflow-x-auto"><table class="w-full text-left border-collapse">' +
        '<thead><tr class="text-[10px] font-mono-ec uppercase text-slate-400 border-b border-slate-700/60">' +
        '<th class="py-1.5 pr-2 font-semibold">' + (isEn ? 'Indicator' : 'Gösterge') + '</th>' +
        '<th class="py-1.5 px-2 font-semibold text-right">' + (isEn ? 'Start → End' : 'Başlangıç → Son') + '</th>' +
        '<th class="py-1.5 pl-2 font-semibold text-right">' + (isEn ? 'Delta' : 'Fark') + '</th>' +
        '</tr></thead><tbody class="divide-y divide-slate-700/40">' +
        compRows.map(function (r) {
          var isZero = Math.abs(r.d) < 0.001;
          var good = (r.better === 'low' && r.d <= 0) || (r.better === 'high' && r.d >= 0);
          var clr = (isZero || r.better === 'none') ? 'text-slate-300' : (good ? 'text-emerald-400' : 'text-rose-400');
          return '<tr class="text-[11.5px]">' +
            '<td class="py-1.5 pr-2 font-medium text-slate-200 whitespace-nowrap">' + (isEn ? r.en : r.tr) + '</td>' +
            '<td class="py-1.5 px-2 font-mono-ec text-right text-slate-300 whitespace-nowrap">' + r.s0 + ' <span class="opacity-50">&rarr;</span> <strong class="text-slate-100">' + r.s1 + '</strong></td>' +
            '<td class="py-1.5 pl-2 font-mono-ec font-bold text-right whitespace-nowrap ' + clr + '">' + fmtDelta(r.d, r.u, r.dec, isEn) + '</td>' +
            '</tr>';
        }).join('') +
        '</tbody></table></div>';
    }

    // 5-Axis Performance Scorecard (with Policy Credibility & Trust + Credibility Audit Trail)
    var scBox = document.getElementById('report-scorecard-box');
    var audit = scorecard.credibilityAudit || { compliancePct: 100, finalTrustIndex: Math.round(fin.trustIndex || fin.credibility || 70), expectationRegime: fin.expectationRegime || 'rational', guidanceBreaches: 0, mandateBreaches: 0 };
    var regLbl = audit.expectationRegime === 'rational'
      ? (isEn ? 'Rational Expectations' : 'Rasyonel Beklenti')
      : (audit.expectationRegime === 'mixed' ? (isEn ? 'Mixed Expectations' : 'Karma Beklenti') : (isEn ? 'Adaptive Expectations (Inertia)' : 'Uyarlayıcı Beklenti (Atalet)'));
    var regCls = audit.expectationRegime === 'rational'
      ? 'text-emerald-300 border-emerald-500/45 bg-emerald-500/15'
      : (audit.expectationRegime === 'mixed' ? 'text-amber-200 border-amber-400/45 bg-amber-500/15' : 'text-rose-300 border-rose-500/45 bg-rose-500/15');

    if (scBox) {
      var realRateFin = Number(fin.policyRate) - Number(fin.inflation);
      var axes = [
        { lbl: isEn ? 'Price Stability (30%)' : 'Fiyat İstikrarı (%30)',                         v: scorecard.priceStability },
        { lbl: isEn ? 'Growth & Employment (25%)' : 'Büyüme ve İstihdam (%25)',                  v: scorecard.growthJobs },
        { lbl: isEn ? 'Fiscal & External Discipline (15%)' : 'Mali ve Dış Denge (%15)',          v: scorecard.fiscalDiscipline },
        { lbl: isEn ? 'Income Equity & Resilience (15%)' : 'Gelir Adaleti ve Dayanıklılık (%15)', v: scorecard.incomeEquity },
        { lbl: isEn ? 'Policy Credibility & Agent Trust (15%)' : 'Politika Güvenilirliği ve Ajan Güveni (%15)', v: scorecard.policyCredibility != null ? scorecard.policyCredibility : audit.finalTrustIndex }
      ];
      scBox.innerHTML =
        '<div class="flex flex-wrap items-center justify-between gap-3 mb-3.5">' +
        '<div>' +
        '<div class="text-xs sm:text-sm font-bold uppercase tracking-wider text-[#F1D592]">' + (isEn ? 'Multi-Axis Macroeconomic & Credibility Scorecard' : 'Çok Eksenli Makroekonomik ve Güvenilirlik Karnesi') + '</div>' +
        '<div class="text-[11px] text-slate-300 mt-0.5">' +
        (isEn
          ? ((completedQ === 0 ? 'Baseline snapshot (0 quarters completed)' : ('Evaluated across ' + completedQ + ' quarter(s)')) + ' • Ex-post simple real rate: ' + (realRateFin >= 0 ? '+' : '') + realRateFin.toFixed(1) + '%')
          : ((completedQ === 0 ? 'Başlangıç durumu görünümü (0 çeyrek)' : ('Tamamlanan ' + completedQ + ' çeyrek üzerinden 5 eksenli değerlendirme')) + ' • Basit reel politika faizi: ' + (realRateFin >= 0 ? '+' : '') + realRateFin.toFixed(1) + '%')) +
        '</div></div>' +
        '<div class="flex items-center gap-3">' +
        '<div class="text-right"><div id="report-sc-score-val" class="font-mono-ec text-xl font-bold text-[#F1D592]">' + scorecard.totalScore + '/100</div>' +
        '<div class="text-[10px] font-mono-ec text-[#7DD3FC]">' + (isEn ? 'Composite Score' : 'Bileşik Puan') + '</div></div>' +
        '<div id="report-sc-grade-val" class="w-12 h-12 rounded-xl bg-gradient-to-br from-[#F1D592] to-[#A67C22] text-[#050811] font-bold text-xl flex items-center justify-center shadow-[0_0_16px_rgba(212,175,55,0.4)]">' + scorecard.letterGrade + '</div>' +
        '</div></div>' +
        '<div class="grid grid-cols-1 md:grid-cols-2 gap-3">' +
        axes.map(function (ax, idx) {
          var barCls = ax.v >= 75 ? 'from-emerald-400 to-[#00D4FF]' : (ax.v >= 50 ? 'from-[#D4AF37] to-[#F1D592]' : 'from-rose-500 to-amber-400');
          var spanCls = idx === 4 ? ' md:col-span-2' : '';
          return '<div class="ec-subcard p-2.5' + spanCls + '">' +
            '<div class="flex justify-between text-[11px] mb-1"><span class="text-slate-200 font-medium">' + ax.lbl + '</span><span class="font-mono-ec font-bold text-[#F1D592]">' + ax.v + '/100</span></div>' +
            '<div class="h-2 rounded-full bg-slate-800/80 overflow-hidden"><div class="h-full bg-gradient-to-r ' + barCls + '" style="width:' + ax.v + '%"></div></div></div>';
        }).join('') + '</div>' +
        // Credibility Audit Trail Strip
        '<div class="mt-3.5 pt-3 border-t border-slate-700/50 flex flex-wrap items-center justify-between gap-2 text-[11px]">' +
        '<div class="flex flex-wrap items-center gap-2">' +
        '<span class="font-mono-ec px-2.5 py-1 rounded-lg bg-[#071124]/80 border border-[#D4AF37]/35 text-[#F5DC9B]">' +
        (isEn ? 'Word-Action Compliance: ' : 'Söz-Eylem Uyumu: ') + '<strong>' + audit.compliancePct + '%</strong></span>' +
        '<span class="font-mono-ec px-2.5 py-1 rounded-lg bg-[#071124]/80 border border-[#22D3EE]/35 text-[#67E8F9]">' +
        (isEn ? 'Agent Trust Index: ' : 'Ajan Güven Endeksi: ') + '<strong>' + audit.finalTrustIndex + '/100</strong></span>' +
        '<span class="font-mono-ec px-2.5 py-1 rounded-lg border ' + regCls + '">' + regLbl + '</span>' +
        '</div>' +
        '<span class="text-[10.5px] text-slate-400 font-mono-ec">' +
        (isEn
          ? ('Guidance Breaches: ' + audit.guidanceBreaches + ' • Mandate Breaches: ' + audit.mandateBreaches)
          : ('Yönlendirme İhlali: ' + audit.guidanceBreaches + ' • Hedef Sapması: ' + audit.mandateBreaches)) +
        '</span></div>' +
        (function () {
          var coordEnd = (M && typeof M.computePolicyCoordination === 'function')
            ? M.computePolicyCoordination(fin, app.policy || {}, app.baselinePolicy || init)
            : { status: 'aligned', score: 100 };
          var cLbl = coordEnd.status === 'fiscal_dominance'
            ? (isEn ? 'Fiscal Dominance' : 'Mali Baskınlık')
            : (coordEnd.status === 'friction' ? (isEn ? 'Friction' : 'Sürtünme') : (isEn ? 'Aligned' : 'Uyumlu'));
          var cClr = coordEnd.status === 'fiscal_dominance' ? 'text-rose-400' : (coordEnd.status === 'friction' ? 'text-amber-300' : 'text-emerald-400');
          var sfcEnd = (root.EconChessAccounting && typeof root.EconChessAccounting.computeAccounting === 'function')
            ? root.EconChessAccounting.computeAccounting(app).sfc.sfcLeakage : 0;
          var dolEnd = (Number(fin.dollarizationRate !== undefined ? fin.dollarizationRate : 0.25) * 100).toFixed(1);
          var savEnd = (Number(fin.precautionarySaving !== undefined ? fin.precautionarySaving : 0.12) * 100).toFixed(1);
          return '<div id="report-part3-summary-strip" class="mt-3 pt-3 border-t border-slate-700/40 grid grid-cols-2 sm:grid-cols-4 gap-2 text-[10.5px] font-mono-ec min-w-0">' +
            '<div class="rounded-lg ec-subcard p-2 min-w-0"><div class="text-[9px] text-slate-400 font-sans truncate">' + (isEn ? 'Monetary–Fiscal Coord.' : 'Para–Maliye Koordinasyonu') + '</div><div class="font-bold ' + cClr + ' truncate">' + cLbl + ' (' + coordEnd.score + ')</div></div>' +
            '<div class="rounded-lg ec-subcard p-2 min-w-0"><div class="text-[9px] text-slate-400 font-sans truncate">' + (isEn ? 'Bank Duration / FX Risk' : 'Banka Vade / Kur Riski') + '</div><div class="font-bold text-amber-300">-' + Number(fin.bondDurationRisk || 0).toFixed(2) + ' / -' + Number(fin.fxOpenPosition || 0).toFixed(2) + '</div></div>' +
            '<div class="rounded-lg ec-subcard p-2 min-w-0"><div class="text-[9px] text-slate-400 font-sans truncate">' + (isEn ? 'E7 Dollariz. / Saving' : 'E7 Dolariz. / Tasarruf') + '</div><div class="font-bold text-sky-300">' + dolEnd + '% / ' + savEnd + '%</div></div>' +
            '<div class="rounded-lg ec-subcard p-2 min-w-0"><div class="text-[9px] text-slate-400 font-sans truncate">' + (isEn ? '4-Sector SFC Leakage' : '4-Sektör SFC Sızıntısı') + '</div><div class="font-bold text-emerald-400">' + Number(sfcEnd || 0).toFixed(2) + '</div></div>' +
            '</div>';
        })();
    }

    // v1.1.0: 2nd Policy Mandate (Quarters 9-16) Unlock Gate & Strategic Priority Selector
    var mandateBox = document.getElementById('report-second-mandate-box');
    if (mandateBox) {
      if (completedQ === 8 && (app.maxQuarters || 8) === 8) {
        mandateBox.classList.remove('hidden');
        var canRenew = scorecard.totalScore >= 60 && audit.finalTrustIndex >= 45;
        if (canRenew) {
          var prioOptions = [
            {
              key: 'price_stability',
              titleTr: 'Fiyat İstikrarı',
              titleEn: 'Price Stability',
              descTr: 'Enflasyonu kalıcı olarak hedef banda çekmek ve beklentileri çıpalamak. Seçim ekonomisi veya gevşek maliye güveni sert düşürür.',
              descEn: 'Anchor inflation permanently at target. Election-cycle spending or premature easing sharply penalizes trust.'
            },
            {
              key: 'growth_jobs',
              titleTr: 'İstihdam ve Büyüme',
              titleEn: 'Employment & Growth',
              descTr: 'İşsizliği yapısal olarak düşürmek ve üretim kapasitesini genişletmek. Aşırı sıkılaşma ve vergi artışı güveni aşındırır.',
              descEn: 'Structurally lower unemployment and expand output. Overkill austerity or tax hikes erode trust.'
            },
            {
              key: 'balanced_welfare',
              titleTr: 'Dengeli Sosyal Refah',
              titleEn: 'Balanced Social Welfare',
              descTr: 'Gelir dağılımını (Gini) koruyarak büyüme ve dezenflasyonu eşgüdümlü yürütmek. Aşırı vergi veya enflasyonist sapma ceza getirir.',
              descEn: 'Protect income equity (Gini) while balancing growth and disinflation. Excessive tax wedge or inflation spikes breach mandate.'
            }
          ];
          mandateBox.innerHTML =
            '<div class="space-y-4">' +
            '<div class="flex flex-wrap items-start justify-between gap-3">' +
            '<div>' +
            '<div class="text-[10.5px] font-mono-ec font-bold uppercase tracking-[0.16em] text-[#F5DC9B]">' +
            (isEn ? 'TERM 2 MANDATE RENEWAL UNLOCKED (QUARTERS 9-16)' : '2. POLİTİKA DÖNEMİ YETKİSİ AÇILDI (9-16. ÇEYREK)') + '</div>' +
            '<h3 class="text-sm sm:text-base font-bold text-slate-100 mt-0.5">' +
            (isEn ? 'Crisis Stabilized — Declare Your 2nd-Term Strategic Priority' : 'Kriz Yönetimi Başarılı — 2. Dönem Stratejik Hedefinizi İlan Edin') + '</h3>' +
            '<p class="text-xs text-slate-300 mt-1 leading-relaxed">' +
            (isEn
              ? 'You passed the Quarter 8 institutional review (Score ' + scorecard.totalScore + '/100, Trust ' + audit.finalTrustIndex + '/100). You may conclude your 8-quarter report here or continue into Quarters 9-16 to harvest structural policy dividends. Choose your formal 2nd-term mandate below — deviating from it later will directly erode Agent Trust.'
              : '8. çeyrek kurumsal değerlendirmesini geçtiniz (Puan: ' + scorecard.totalScore + '/100, Güven: ' + audit.finalTrustIndex + '/100). Raporu burada tamamlayabilir veya ilk 8 çeyrekte ektiğiniz politika tohumlarının meyvesini görmek için 9-16. çeyrek dönemine geçebilirsiniz. 2. dönem için ilan ettiğiniz hedeften saparsanız (ör. seçim ekonomisi) ajanların güven endeksi sert düşecektir.') +
            '</p></div>' +
            '<span class="px-3 py-1 rounded-full text-[11px] font-mono-ec font-bold bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 shrink-0">' +
            (isEn ? 'ELIGIBLE' : 'YETKİ ONAYLANDI') + '</span></div>' +
            '<div class="grid grid-cols-1 md:grid-cols-3 gap-3" id="mandate-priority-grid">' +
            prioOptions.map(function (opt, i) {
              var activeCls = i === 0 ? 'border-[#D4AF37] bg-[#D4AF37]/15 ring-1 ring-[#D4AF37]/60' : 'border-slate-700/70 bg-[#071124]/65 hover:border-[#D4AF37]/55';
              return '<button type="button" data-mandate-prio="' + opt.key + '" class="ec-mandate-prio-card text-left rounded-xl border p-3.5 transition-all cursor-pointer ' + activeCls + '">' +
                '<div class="flex items-center justify-between gap-2 mb-1">' +
                '<span class="text-xs font-bold text-[#F5DC9B]">' + (isEn ? opt.titleEn : opt.titleTr) + '</span>' +
                '<span class="ec-mandate-dot w-3.5 h-3.5 rounded-full border-2 ' + (i === 0 ? 'border-[#F5DC9B] bg-[#D4AF37]' : 'border-slate-500') + '"></span>' +
                '</div>' +
                '<p class="text-[11px] text-slate-300 leading-snug">' + (isEn ? opt.descEn : opt.descTr) + '</p>' +
                '</button>';
            }).join('') +
            '</div>' +
            '<div class="flex flex-wrap items-center justify-end gap-3 pt-1">' +
            '<button type="button" id="btn-start-second-mandate" class="ec-btn-gold px-6 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold tracking-wide">' +
            (isEn ? 'Start 2nd Policy Mandate (Quarters 9-16)' : '2. Politika Dönemini Başlat (9-16. Çeyrek)') +
            '</button></div></div>';

          var selectedPrio = 'price_stability';
          var cards = mandateBox.querySelectorAll('[data-mandate-prio]');
          cards.forEach(function (card) {
            card.addEventListener('click', function () {
              selectedPrio = card.getAttribute('data-mandate-prio') || 'price_stability';
              cards.forEach(function (c) {
                var on = c === card;
                c.classList.toggle('border-[#D4AF37]', on);
                c.classList.toggle('bg-[#D4AF37]/15', on);
                c.classList.toggle('ring-1', on);
                c.classList.toggle('ring-[#D4AF37]/60', on);
                c.classList.toggle('border-slate-700/70', !on);
                c.classList.toggle('bg-[#071124]/65', !on);
                var dot = c.querySelector('.ec-mandate-dot');
                if (dot) {
                  dot.className = 'ec-mandate-dot w-3.5 h-3.5 rounded-full border-2 ' + (on ? 'border-[#F5DC9B] bg-[#D4AF37]' : 'border-slate-500');
                }
              });
            });
          });
          var startBtn2 = document.getElementById('btn-start-second-mandate');
          if (startBtn2) {
            startBtn2.addEventListener('click', function () {
              if (typeof app.startSecondMandate === 'function') app.startSecondMandate(selectedPrio);
            });
          }
        } else {
          mandateBox.innerHTML =
            '<div class="flex flex-wrap items-center justify-between gap-3">' +
            '<div class="space-y-1">' +
            '<div class="text-[10.5px] font-mono-ec font-bold uppercase tracking-[0.16em] text-rose-300">' +
            (isEn ? 'TERM 2 MANDATE RENEWAL LOCKED' : '2. POLİTİKA DÖNEMİ YETKİSİ KİLİTLİ') + '</div>' +
            '<p class="text-xs text-slate-300 leading-relaxed">' +
            (isEn
              ? 'Renewing the mandate for Quarters 9-16 requires a Quarter 8 Composite Score >= 60 (current: ' + scorecard.totalScore + ') and Agent Trust Index >= 45 (current: ' + audit.finalTrustIndex + '). Start a new scenario to refine your stabilization path.'
              : '9-16. çeyrek yetkisinin yenilenmesi için 8. çeyrekte en az 60 Bileşik Puan (mevcut: ' + scorecard.totalScore + ') ve 45 Ajan Güven Endeksi (mevcut: ' + audit.finalTrustIndex + ') gerekir. Yeni senaryo ile istikrar patikanızı yeniden test edebilirsiniz.') +
            '</p></div>' +
            '<span class="px-3 py-1 rounded-full text-[11px] font-mono-ec font-bold bg-rose-500/20 border border-rose-500/45 text-rose-300 shrink-0">' +
            (isEn ? 'NOT RENEWED' : 'YENİLENMEDİ') + '</span></div>';
        }
      } else {
        mandateBox.classList.add('hidden');
        mandateBox.innerHTML = '';
      }
    }

    // Crisis & Turning-Point Post-Mortem Timeline
    var pmBox = document.getElementById('report-postmortem-timeline');
    if (pmBox) {
      if (postMortem.length) {
        var pmGridCls = postMortem.length === 1 ? 'grid grid-cols-1 gap-2.5' : 'grid grid-cols-1 md:grid-cols-2 gap-2.5';
        pmBox.innerHTML = '<div class="' + pmGridCls + '">' + postMortem.map(function (ev) {
          var qLbl = ev.quarter === 0 ? (isEn ? 'Baseline' : 'Başlangıç') : (isEn ? ('Quarter ' + ev.quarter) : (ev.quarter + '. Çeyrek'));
          var tone = ev.severity === 'critical' ? 'border-rose-500/55 bg-rose-950/25 text-rose-200'
            : (ev.severity === 'high' ? 'border-amber-500/55 bg-amber-950/25 text-amber-200'
            : (ev.severity === 'positive' ? 'border-emerald-500/50 bg-emerald-950/25 text-emerald-200'
            : 'border-[#58A6FF]/45 bg-sky-950/25 text-sky-200'));
          return '<div class="rounded-xl border p-3 ' + tone + '">' +
            '<div class="flex items-center justify-between gap-2 mb-1">' +
            '<span class="font-mono-ec text-[10px] font-bold px-1.5 py-0.5 rounded bg-black/35">' + qLbl + '</span>' +
            '<span class="text-[11px] font-bold truncate">' + (isEn ? ev.titleEn : ev.titleTr) + '</span></div>' +
            '<p class="text-[11px] opacity-90 leading-snug">' + (isEn ? ev.descEn : ev.descTr) + '</p></div>';
        }).join('') + '</div>';
      } else {
        pmBox.innerHTML = '<div class="text-xs text-emerald-300 p-3 rounded-xl bg-emerald-950/25 border border-emerald-500/35">' +
          (isEn ? 'No systemic policy breach detected across the simulation horizon.' : 'Simülasyon ufku boyunca kritik bir politika ihlali veya sistemik kırılma tespit edilmedi.') + '</div>';
      }
    }

    renderAiAuditorSection(app, isEn);
    renderTradeoffRadar(fin, init, isEn);
    if (root.EconChessPpkPress && typeof root.EconChessPpkPress.renderPpkPress === 'function') {
      root.EconChessPpkPress.renderPpkPress(app);
    }
    if (typeof renderClassroomComparison === 'function') {
      renderClassroomComparison(app, scorecard, verifyHash);
    }


    // Policy Ledger
    var tbody = document.getElementById('report-ledger-tbody');
    if (tbody) {
      tbody.innerHTML = app.history.map(function (h) {
        return '<tr class="border-b border-slate-700/50 text-[11px] font-mono-ec">' +
          '<td class="py-1.5 px-2 text-[#F1D592]">' + (h.quarter === 0 ? (isEn ? 'Baseline' : 'Başlangıç') : (isEn ? ('Quarter ' + h.quarter) : (h.quarter + '. Çeyrek'))) + '</td>' +
          '<td class="py-1.5 px-2">' + fmtPctVal(h.policy.policyRate, isEn) + '</td>' +
          '<td class="py-1.5 px-2">' + fmtPctVal(h.policy.govSpending, isEn) + '</td>' +
          '<td class="py-1.5 px-2">' + fmtPctVal(h.state.inflation, isEn) + '</td>' +
          '<td class="py-1.5 px-2">' + fmtPctVal(h.state.gdpGrowth, isEn) + '</td>' +
          '<td class="py-1.5 px-2">' + Math.round(h.state.cds) + 'bp</td>' +
          '<td class="py-1.5 px-2">' + Number(h.state.gini).toFixed(3) + '</td>' +
          '<td class="py-1.5 px-2 text-slate-400">' + (h.shockName || '-') + '</td></tr>';
      }).join('');
    }

    var mb = document.getElementById('report-method-b');
    if (mb) {
      var rat = Math.round(M.clamp(65 + (scorecard.totalScore - 50) * 0.65 - (app.undoCount || 0) * 2, 30, 99));
      app._lastReportData.rationality = rat;
      mb.innerHTML = '<div class="text-xs font-bold text-[#F1D592] mb-1">' +
        (isEn ? 'Decision Consistency & Institutional Credibility' : 'Karar Tutarlılığı ve Kurumsal Kredibilite') + '</div>' +
        '<p class="text-[11px] text-slate-200 leading-relaxed">' +
        (isEn
          ? ('Across ' + quarters + ' completed quarter(s), policy consistency scored <strong class="text-[#7DD3FC] font-mono-ec">' + rat + '/100</strong>, final central bank credibility reached <strong class="text-[#F1D592] font-mono-ec">' + Math.round(fin.credibility) + '/100</strong>, with session verification code <strong class="text-emerald-400 font-mono-ec">' + verifyHash + '</strong>.')
          : ('Tamamlanan ' + quarters + ' çeyrek boyunca politika tutarlılığı <strong class="text-[#7DD3FC] font-mono-ec">' + rat + '/100</strong>, dönem sonu Merkez Bankası kredibilitesi <strong class="text-[#F1D592] font-mono-ec">' + Math.round(fin.credibility) + '/100</strong> ve oturum doğrulama kodu <strong class="text-emerald-400 font-mono-ec">' + verifyHash + '</strong> olarak kaydedildi.')) +
        '</p>';
    }
  }

  function renderAiAuditorCard(app, audit, isLoading) {
    var box = document.getElementById('report-ai-auditor-box');
    if (!box) return;
    var isEn = app.lang === 'en';
    var sec = (audit && audit.sections) || {};

    var blocks = [
      { tTr: '1. Çeyrek Bazlı Politika Otopsisi ve Karşı-Olgusal Değerlendirme', tEn: '1. Quarter-by-Quarter Policy Autopsy & Counterfactual Review', body: sec.quarterAutopsy || '' },
      { tTr: '2. Makroekonomik Denge ve Aktarım Kanalı Değerlendirmesi', tEn: '2. Macroeconomic Balance & Transmission Channel Assessment', body: sec.gradeRationale || '' },
      { tTr: '3. Hanehalkı ve 12 Kesim Üzerindeki Toplumsal Etki', tEn: '3. Societal Impact Across Households & 12 Groups', body: sec.agentsSynthesis || '' },
      { tTr: '4. İleriye Dönük Stratejik Politika Yol Haritası', tEn: '4. Forward Strategic Policy Roadmap', body: sec.strategicAdvice || '' }
    ];

    box.innerHTML =
      '<div class="flex flex-wrap items-center justify-between gap-2 mb-4 pb-3 border-b border-slate-700/60">' +
      '<div><div class="text-xs sm:text-sm font-bold uppercase tracking-wider text-[#F1D592]">' +
      (isEn ? 'Executive Macroeconomic Policy Review' : 'Merkez Bankası ve Hazine Politika Değerlendirme Raporu') + '</div>' +
      '<div class="text-[11px] text-slate-300 mt-0.5">' +
      (isLoading
        ? (isEn ? 'Preparing comprehensive counterfactual policy review...' : 'Kapsamlı karşı-olgusal politika değerlendirmesi hazırlanıyor...')
        : (isEn ? 'Comprehensive counterfactual review and executive voice briefing ready.' : 'Kapsamlı karşı-olgusal değerlendirme ve sesli yönetici özeti hazır.')) +
      '</div></div>' +
      '<div class="flex flex-wrap items-center gap-2">' +
      '<button type="button" id="btn-refresh-ai-audit" class="px-3 py-1.5 rounded-lg text-[11px] font-semibold bg-[#080E1C]/70 border border-slate-700/75 text-slate-200 hover:border-[#00D4FF]">' +
      (isEn ? 'Refresh Review' : 'Değerlendirmeyi Yenile') + '</button>' +
      '<button type="button" id="btn-governor-voice" class="px-3.5 py-1.5 rounded-lg text-[11px] font-semibold bg-[#D4AF37]/25 border border-[#D4AF37]/70 text-[#F1D592] hover:bg-[#D4AF37]/35">' +
      (isEn ? 'Listen: Governor Voice Briefing' : 'Başkan Sesli Raporunu Dinle') + '</button>' +
      '</div></div>' +
      '<div class="space-y-3.5">' +
      blocks.map(function (b) {
        return '<div class="ec-subcard p-4 space-y-2">' +
          '<div class="text-xs font-bold text-[#F1D592] border-b border-slate-700/50 pb-1.5">' + (isEn ? b.tEn : b.tTr) + '</div>' +
          '<div>' + formatNarrativeParagraphs(b.body, isEn) + '</div></div>';
      }).join('') + '</div>' +
      '<div class="mt-3 flex flex-wrap items-center justify-between gap-2">' +
      '<div id="governor-voice-status" class="text-[11px] font-mono-ec text-slate-300"></div>' +
      '<button type="button" id="btn-read-full-report" class="ec-listen-pill inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-[11px] font-semibold bg-[#D4AF37]/20 border border-[#D4AF37]/65 text-[#F1D592] hover:bg-[#D4AF37]/32 transition-all shadow-sm ml-auto">' +
      '<svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>' +
      '<span id="btn-read-full-report-lbl">' + (isEn ? 'Listen to Report' : 'Raporu Dinle') + '</span>' +
      '</button></div>';

    var refBtn = document.getElementById('btn-refresh-ai-audit');
    if (refBtn) {
      refBtn.addEventListener('click', function () {
        if (!root.EconChessAI) return;
        renderAiAuditorCard(app, app._lastAuditReport || audit, true);
        root.EconChessAI.generateCausalAuditReport(app).then(function (fresh) {
          app._lastAuditReport = fresh;
          if (app._lastReportData) app._lastReportData.auditReport = fresh;
          renderAiAuditorCard(app, fresh, false);
          if (app.showToast) app.showToast(isEn ? 'Executive policy review updated.' : 'Politika değerlendirme raporu güncellendi.');
        });
      });
    }

    var voiceBtn = document.getElementById('btn-governor-voice');
    var fullReportBtn = document.getElementById('btn-read-full-report');
    var fullReportLbl = document.getElementById('btn-read-full-report-lbl');
    var voiceStatus = document.getElementById('governor-voice-status');
    var isPlayingVoice = false;
    var isPlayingFullReport = false;

    function resetVoiceButtons() {
      isPlayingVoice = false;
      isPlayingFullReport = false;
      if (voiceBtn) voiceBtn.textContent = isEn ? 'Listen: Governor Voice Briefing' : 'Başkan Sesli Raporunu Dinle';
      if (fullReportLbl) fullReportLbl.textContent = isEn ? 'Listen to Report' : 'Raporu Dinle';
    }

    if (voiceBtn) {
      voiceBtn.addEventListener('click', function () {
        if (!root.EconChessAI) return;
        if (isPlayingVoice) {
          root.EconChessAI.stopGovernorVoiceBriefing();
          resetVoiceButtons();
          if (voiceStatus) voiceStatus.textContent = isEn ? 'Voice briefing stopped.' : 'Sesli brifing durduruldu.';
          return;
        }
        if (isPlayingFullReport) {
          root.EconChessAI.stopGovernorVoiceBriefing();
          resetVoiceButtons();
        }
        var currentAudit = (app._lastAuditReport && app._lastAuditReport.lang === app.lang)
          ? app._lastAuditReport
          : root.EconChessAI.generateDeterministicAudit(app);
        var summaryTxt = (currentAudit && currentAudit.voiceSummary) || '';
        root.EconChessAI.playGovernorVoiceBriefing(summaryTxt, app.lang, function (state) {
          if (state === 'loading') {
            voiceBtn.textContent = isEn ? 'Preparing Voice Briefing...' : 'Sesli Özet Hazırlanıyor...';
            if (voiceStatus) voiceStatus.textContent = isEn ? 'Synthesizing executive audio briefing...' : 'Yönetici sesli özeti hazırlanıyor...';
          } else if (state === 'playing') {
            isPlayingVoice = true;
            voiceBtn.textContent = isEn ? 'Stop Voice Briefing' : 'Sesli Brifingi Durdur';
            if (voiceStatus) voiceStatus.textContent = isEn ? 'Playing executive voice briefing.' : 'Başkan sesli özeti oynatılıyor.';
          } else {
            resetVoiceButtons();
            if (voiceStatus) voiceStatus.textContent = isEn ? 'Voice briefing completed.' : 'Sesli özet tamamlandı.';
          }
        });
      });
    }

    if (fullReportBtn) {
      fullReportBtn.addEventListener('click', function () {
        if (!root.EconChessAI) return;
        if (isPlayingFullReport) {
          root.EconChessAI.stopGovernorVoiceBriefing();
          resetVoiceButtons();
          if (voiceStatus) voiceStatus.textContent = isEn ? 'Report narration stopped.' : 'Rapor seslendirmesi durduruldu.';
          return;
        }
        if (isPlayingVoice) {
          root.EconChessAI.stopGovernorVoiceBriefing();
          resetVoiceButtons();
        }
        var fullNarrative = blocks.map(function (b) {
          var title = isEn ? b.tEn : b.tTr;
          var body = sanitizeNarrative(b.body, isEn);
          return title + '. ' + body;
        }).join(' ');
        root.EconChessAI.playGovernorVoiceBriefing(fullNarrative, app.lang, function (state) {
          if (state === 'loading') {
            if (fullReportLbl) fullReportLbl.textContent = isEn ? 'Preparing...' : 'Hazırlanıyor...';
            if (voiceStatus) voiceStatus.textContent = isEn ? 'Synthesizing full 4-section report narration...' : '4 bölümlük tam rapor seslendirmesi hazırlanıyor...';
          } else if (state === 'playing') {
            isPlayingFullReport = true;
            if (fullReportLbl) fullReportLbl.textContent = isEn ? 'Stop Listening' : 'Dinlemeyi Durdur';
            if (voiceStatus) voiceStatus.textContent = isEn ? 'Reading full 4-section policy report.' : '4 bölümlük politika raporu okunuyor.';
          } else {
            resetVoiceButtons();
            if (voiceStatus) voiceStatus.textContent = isEn ? 'Full report narration completed.' : 'Rapor seslendirmesi tamamlandı.';
          }
        });
      });
    }
  }

  function renderAiAuditorSection(app, isEn) {
    if (!root.EconChessAI) return;
    var baseAudit = root.EconChessAI.generateDeterministicAudit(app);
    app._lastAuditReport = baseAudit;
    if (app._lastReportData) app._lastReportData.auditReport = baseAudit;

    var hasLlm = root.EconChessAI.getVaultStatus().llmCount > 0;
    renderAiAuditorCard(app, baseAudit, hasLlm);

    if (hasLlm) {
      root.EconChessAI.generateCausalAuditReport(app).then(function (liveAudit) {
        // Ignore stale response if user switched language while waiting
        if (liveAudit && liveAudit.lang === app.lang) {
          app._lastAuditReport = liveAudit;
          if (app._lastReportData) app._lastReportData.auditReport = liveAudit;
          renderAiAuditorCard(app, liveAudit, false);
        }
      }).catch(function () {
        renderAiAuditorCard(app, baseAudit, false);
      });
    }
  }

  // Faz 5: Reference Mockup Apache ECharts Dual-Series Gold/Cyan Radar (Final Term vs Initial Q0)
  function renderTradeoffRadar(uFin, uInit, isEn) {
    var el = document.getElementById('report-tradeoff-radar');
    if (!el || typeof root.echarts === 'undefined') return;
    var M = root.EconChessMath;
    var norm = function (s) {
      return [
        Math.round(M.clamp(100 - s.inflation * 1.4, 5, 100)),
        Math.round(M.clamp(50 + s.gdpGrowth * 7, 5, 100)),
        Math.round(M.clamp(100 - s.cds * 0.11, 5, 100)),
        Math.round(M.clamp(70 + s.budgetBalance * 6, 5, 100)),
        Math.round(M.clamp(100 - s.debtGdp * 0.45, 5, 100)),
        Math.round(M.clamp(s.fxReserves * 0.45, 5, 100)),
        Math.round(M.clamp(60 + s.currentAccount * 6, 5, 100)),
        Math.round(M.clamp(100 - s.unemployment * 3.8, 5, 100)),
        Math.round(M.clamp(100 - (s.gini - 0.22) * 210, 5, 100))
      ];
    };
    var indicators = (isEn
      ? ['Inflation', 'Real Growth', 'Low CDS', 'Budget', 'Low Debt', 'FX Reserves', 'Curr. Acct', 'Employment', 'Equality']
      : ['Enflasyon', 'Reel Büyüme', 'Düşük CDS', 'Bütçe', 'Düşük Borç', 'MB Rezervi', 'Cari Denge', 'İstihdam', 'Gelir Adaleti']
    ).map(function (name) { return { name: name, max: 100 }; });

    if (!tradeoffRadar || tradeoffRadar.isDisposed()) {
      tradeoffRadar = root.echarts.init(el, null, { renderer: 'canvas' });
    }
    var isLight = document.documentElement.classList.contains('ec-theme-light');
    tradeoffRadar.setOption({
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'item',
        backgroundColor: isLight ? 'rgba(255, 255, 255, 0.98)' : 'rgba(6, 12, 26, 0.94)',
        borderColor: isLight ? 'rgba(19, 34, 56, 0.25)' : 'rgba(212, 175, 55, 0.5)',
        textStyle: { color: isLight ? '#132238' : '#E6EDF3', fontSize: 11, fontFamily: 'JetBrains Mono, monospace' }
      },
      legend: {
        bottom: 0,
        textStyle: { color: isLight ? '#132238' : '#E2E8F0', fontSize: 11, fontWeight: 600 },
        itemWidth: 14, itemHeight: 8
      },
      radar: {
        radius: '64%',
        center: ['50%', '46%'],
        indicator: indicators,
        splitNumber: 4,
        axisName: { color: isLight ? '#132238' : '#E2E8F0', fontSize: 10.5, fontWeight: 700 },
        splitLine: { lineStyle: { color: isLight ? 'rgba(19, 34, 56, 0.18)' : 'rgba(148, 163, 184, 0.22)' } },
        splitArea: { areaStyle: { color: isLight ? ['rgba(246, 243, 236, 0.65)', 'rgba(255, 255, 255, 0.9)'] : ['rgba(15, 23, 42, 0.14)', 'rgba(15, 23, 42, 0.04)'] } },
        axisLine: { lineStyle: { color: isLight ? 'rgba(19, 34, 56, 0.22)' : 'rgba(148, 163, 184, 0.22)' } }
      },
      series: [{
        type: 'radar',
        symbolSize: 5,
        data: [
          {
            value: norm(uFin),
            name: isEn ? 'Final Term Outcome' : 'Dönem Sonu Performans',
            lineStyle: { width: 2.5, color: isLight ? '#9E6B24' : '#F1D592', shadowColor: isLight ? 'transparent' : 'rgba(212,175,55,0.65)', shadowBlur: isLight ? 0 : 10 },
            itemStyle: { color: isLight ? '#9E6B24' : '#F1D592' },
            areaStyle: { color: isLight ? 'rgba(158, 107, 36, 0.22)' : 'rgba(212, 175, 55, 0.26)' }
          },
          {
            value: norm(uInit),
            name: isEn ? 'Initial Baseline' : 'Başlangıç Dengesi',
            lineStyle: { width: 2.2, color: isLight ? '#1D4ED8' : '#00D4FF', shadowColor: isLight ? 'transparent' : 'rgba(0,212,255,0.55)', shadowBlur: isLight ? 0 : 8 },
            itemStyle: { color: isLight ? '#1D4ED8' : '#00D4FF' },
            areaStyle: { color: isLight ? 'rgba(29, 78, 216, 0.14)' : 'rgba(0, 212, 255, 0.18)' }
          }
        ]
      }]
    }, true);

    if (!radarResizeBound) {
      radarResizeBound = true;
      window.addEventListener('resize', function () {
        if (tradeoffRadar && !tradeoffRadar.isDisposed()) tradeoffRadar.resize();
      });
    }
    setTimeout(function () { if (tradeoffRadar && !tradeoffRadar.isDisposed()) tradeoffRadar.resize(); }, 60);

  }


  // FAZ 7 (v9.4): Classroom Comparison Mode (local multi-attempt + importable classmate comparison code)
  function renderClassroomComparison(app, scorecard, verifyHash) {
    var box = document.getElementById('report-classroom-compare-section');
    if (!box) return;
    var cCode = (app.classroom && (app.classroom.classCode || app.classroom.code)) || '';
    var cStudent = (app.classroom && (app.classroom.studentName || app.classroom.student)) || (app.lang === 'en' ? 'Student' : 'Öğrenci');
    if (!cCode) {
      box.classList.add('hidden');
      return;
    }
    box.classList.remove('hidden');
    var isEn = app.lang === 'en';
    var fin = app.currentState || {};
    var storageKey = 'econchess_classroom_runs_' + cCode.toUpperCase();
    var runs = [];
    try { runs = JSON.parse(localStorage.getItem(storageKey) || '[]'); } catch (_) { runs = []; }
    if (!Array.isArray(runs)) runs = [];

    var curEntry = {
      student: cStudent,
      score: Number(scorecard.totalScore || 0),
      grade: scorecard.letterGrade || '-',
      cpi: Number(fin.inflation || 0).toFixed(1),
      gdp: Number(fin.gdpGrowth || 0).toFixed(1),
      cds: Math.round(fin.cds || 0),
      hash: verifyHash
    };
    if (!runs.some(function (r) { return r.hash === curEntry.hash; })) {
      runs.push(curEntry);
      try { localStorage.setItem(storageKey, JSON.stringify(runs.slice(-20))); } catch (_) {}
    }

    var shareCode = ['EC10', cCode.toUpperCase(), cStudent.replace(/\|/g, ''), curEntry.score, curEntry.grade, curEntry.cpi, curEntry.gdp, curEntry.cds, curEntry.hash].join('|');

    var sorted = runs.slice().sort(function (a, b) { return (b.score || 0) - (a.score || 0); });
    var rowsHtml = sorted.map(function (r, idx) {
      var isMe = r.hash === curEntry.hash;
      return '<tr class="' + (isMe ? 'bg-[#D4AF37]/15 text-[#F5DC9B]' : 'text-slate-200') + '">' +
        '<td class="py-1.5 px-2 font-bold">#' + (idx + 1) + '</td>' +
        '<td class="py-1.5 px-2">' + escapeHtml(r.student) + (isMe ? (isEn ? ' (You)' : ' (Sen)') : '') + '</td>' +
        '<td class="py-1.5 px-2 font-bold">' + escapeHtml(r.score) + ' (' + escapeHtml(r.grade) + ')</td>' +
        '<td class="py-1.5 px-2">%' + escapeHtml(r.cpi) + '</td>' +
        '<td class="py-1.5 px-2">%' + escapeHtml(r.gdp) + '</td>' +
        '<td class="py-1.5 px-2">' + escapeHtml(r.cds) + ' bp</td>' +
        '<td class="py-1.5 px-2 text-[10px] text-slate-400">' + escapeHtml(r.hash) + '</td>' +
        '</tr>';
    }).join('');

    box.innerHTML =
      '<div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-700/50">' +
      '<div>' +
      '<h3 class="text-xs sm:text-sm font-bold uppercase tracking-wider text-[#F5DC9B]">' + (isEn ? 'Classroom Comparison Board' : 'Derslik Karşılaştırma Modu') + ' — ' + escapeHtml(cCode.toUpperCase()) + '</h3>' +
      '<p class="text-[11px] text-slate-300 mt-0.5">' + (isEn ? 'Compare attempts under the same Classroom Code or paste a classmate code below.' : 'Aynı Derslik Kodu ile tamamlanan denemeleri kıyaslayın veya arkadaşınızın paylaşım kodunu aşağıya ekleyin.') + '</p>' +
      '</div>' +
      '<button type="button" id="btn-copy-class-share" class="px-3 py-1.5 rounded-lg text-[11px] font-bold bg-[#D4AF37]/20 text-[#F5DC9B] border border-[#D4AF37]/50 hover:bg-[#D4AF37]/30">' + (isEn ? 'Copy My Comparison Code' : 'Karşılaştırma Kodumu Kopyala') + '</button>' +
      '</div>' +
      '<div class="overflow-x-auto mt-3">' +
      '<table class="w-full text-left text-xs font-mono-ec border-collapse">' +
      '<thead><tr class="border-b border-slate-700/60 text-slate-400 text-[10px]">' +
      '<th class="py-1.5 px-2">#</th><th class="py-1.5 px-2">' + (isEn ? 'Student' : 'Öğrenci') + '</th><th class="py-1.5 px-2">' + (isEn ? 'Score' : 'Puan') + '</th><th class="py-1.5 px-2">TÜFE</th><th class="py-1.5 px-2">' + (isEn ? 'Growth' : 'Büyüme') + '</th><th class="py-1.5 px-2">CDS</th><th class="py-1.5 px-2">Hash</th>' +
      '</tr></thead><tbody class="divide-y divide-slate-800/70">' + rowsHtml + '</tbody></table></div>' +
      '<div class="mt-3 flex flex-col sm:flex-row gap-2">' +
      '<input type="text" id="input-classmate-code" placeholder="EC10|' + escapeHtml(cCode.toUpperCase()) + '|..." class="flex-1 px-3 py-1.5 rounded-lg bg-[#050B18]/75 border border-slate-700 text-xs font-mono-ec text-slate-100" />' +
      '<button type="button" id="btn-import-classmate" class="px-3.5 py-1.5 rounded-lg text-xs font-semibold ec-btn-glass border-[#22D3EE]/50 text-[#67E8F9]">' + (isEn ? 'Add Classmate Result' : 'Arkadaşının Kodunu Ekle') + '</button>' +
      '</div>';

    var cpBtn = document.getElementById('btn-copy-class-share');
    if (cpBtn) {
      cpBtn.addEventListener('click', function () {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(shareCode).catch(function () {});
        }
        app.showToast(isEn ? 'Comparison code copied!' : 'Karşılaştırma kodu kopyalandı!');
      });
    }
    var impBtn = document.getElementById('btn-import-classmate');
    var impInp = document.getElementById('input-classmate-code');
    if (impBtn && impInp) {
      impBtn.addEventListener('click', function () {
        var parts = String(impInp.value || '').trim().split('|');
        if (parts.length < 9 || (parts[0] !== 'EC10' && parts[0] !== 'EC94')) {
          app.showToast(isEn ? 'Invalid comparison code format.' : 'Geçersiz karşılaştırma kodu biçimi.');
          return;
        }
        var peer = { student: parts[2], score: Number(parts[3]) || 0, grade: parts[4], cpi: parts[5], gdp: parts[6], cds: Number(parts[7]) || 0, hash: parts[8] };
        if (!runs.some(function (r) { return r.hash === peer.hash; })) {
          runs.push(peer);
          try { localStorage.setItem(storageKey, JSON.stringify(runs.slice(-20))); } catch (_) {}
        }
        impInp.value = '';
        renderClassroomComparison(app, scorecard, verifyHash);
        app.showToast(isEn ? 'Classmate result added.' : 'Arkadaşının sonucu tabloya eklendi.');
      });
    }
  }

  function bindReportControls(app) {
    var bEx = document.getElementById('btn-export-excel');
    var bCs = document.getElementById('btn-export-csv');
    var bPd = document.getElementById('btn-export-pdf');
    var bTx = document.getElementById('btn-export-latex');
    var bPy = document.getElementById('btn-export-python');
    var bDo = document.getElementById('btn-export-stata');
    var bSave = document.getElementById('btn-report-save-session');
    var bRs = document.getElementById('btn-report-restart');
    var bBk = document.getElementById('btn-report-back-cockpit');
    var bSv = document.getElementById('btn-submit-survey');

    if (bEx) bEx.addEventListener('click', function () { if (root.EconChessExport) root.EconChessExport.exportExcelXlsx(app); });
    if (bCs) bCs.addEventListener('click', function () { if (root.EconChessExport) root.EconChessExport.exportStataCsv(app); });
    if (bPd) bPd.addEventListener('click', function () { if (root.EconChessExport) root.EconChessExport.exportAcademicPdf(app); });
    if (bTx) bTx.addEventListener('click', function () { if (root.EconChessExport) root.EconChessExport.exportLatexPaper(app); });
    if (bPy) bPy.addEventListener('click', function () { if (root.EconChessExport) root.EconChessExport.exportPythonScript(app); });
    if (bDo) bDo.addEventListener('click', function () { if (root.EconChessExport) root.EconChessExport.exportStataDo(app); });
    if (bSave) bSave.addEventListener('click', function () { if (app.downloadSessionJson) app.downloadSessionJson(); });
    if (bRs) bRs.addEventListener('click', function () { app.navigateTo('setup'); });
    if (bBk) bBk.addEventListener('click', function () { app.navigateTo('cockpit'); });
    if (bSv) {
      bSv.addEventListener('click', function () {
        var vals = [];
        document.querySelectorAll('[data-likert-q]').forEach(function (s) { vals.push(parseInt(s.value, 10)); });
        app.surveyResponses = vals;
        var msg = document.getElementById('survey-feedback-msg');
        var isEn = app.lang === 'en';
        if (msg) {
          msg.textContent = isEn
            ? ('Survey responses (' + vals.join(', ') + ') saved and included in exports.')
            : ('Anket yanıtları (' + vals.join(', ') + ') kaydedildi ve rapor dışa aktarımlarına eklendi.');
          msg.classList.remove('hidden');
        }
        app.showToast(isEn ? 'Pedagogical survey saved.' : 'Pedagojik anket kaydedildi.');
      });
    }
  }

  function refreshReportCharts(app) {
    if (app && app.currentState && app.initialState) {
      renderTradeoffRadar(app.currentState, app.initialState, app.lang === 'en');
    }
  }

  function computeLetterGrade(score, gradeCap) {
    if (root.EconChessMath && typeof root.EconChessMath.computeLetterGrade === 'function') {
      return root.EconChessMath.computeLetterGrade(score, gradeCap);
    }
    if (score >= 90) return 'A+';
    if (score >= 80) return 'A';
    if (score >= 70) return 'B';
    if (score >= 55) return 'C';
    if (score >= 40) return 'D';
    return 'F';
  }

  function applyPressScoreImpact(app, totCred, totCds, answeredCount) {
    if (!app || !app._lastReportData || !app._lastReportData.scorecard) return null;
    var sc = app._lastReportData.scorecard;
    var isEn = app.lang === 'en';
    var base = Number(sc.baseTotalScore !== undefined ? sc.baseTotalScore : sc.totalScore);
    var isCollapsed = !!(app.currentState && app.currentState.terminalCollapse) || sc.gradeCap === 'F';
    var delta = 0;
    if (answeredCount > 0 && !isCollapsed) {
      var rawDelta = (Number(totCred || 0) * 0.45) + (-Number(totCds || 0) * 0.08);
      delta = Math.round(Math.max(-8.0, Math.min(8.0, rawDelta)) * 10) / 10;
    }
    var newTotal = isCollapsed ? 0.0 : Math.round(Math.max(0, Math.min(100, base + delta)) * 10) / 10;
    var newGrade = isCollapsed ? 'F' : computeLetterGrade(newTotal, sc.gradeCap);

    sc.pressBonus = delta;
    sc.totalScore = newTotal;
    sc.letterGrade = newGrade;

    var heroScore = document.getElementById('report-hero-score-val');
    var heroGrade = document.getElementById('report-hero-grade-val');
    var heroBadge = document.getElementById('report-hero-press-badge');
    var scScore = document.getElementById('report-sc-score-val');
    var scGrade = document.getElementById('report-sc-grade-val');

    if (heroScore) heroScore.innerHTML = newTotal + '<span class="text-sm font-semibold opacity-75">/100</span>';
    if (heroGrade) heroGrade.textContent = newGrade;
    if (scScore) scScore.textContent = newTotal + '/100';
    if (scGrade) scGrade.textContent = newGrade;
    if (heroBadge) {
      if (answeredCount > 0 && Math.abs(delta) >= 0.05) {
        heroBadge.classList.remove('hidden');
        heroBadge.className = 'text-[10px] font-mono-ec font-semibold mt-1 ' + (delta > 0 ? 'text-emerald-400' : 'text-rose-400');
        heroBadge.textContent = (isEn ? 'Press Q&A: ' : 'Basın Toplantısı: ') + (delta > 0 ? '+' : '') + delta.toFixed(1) + (isEn ? ' pts' : ' puan');
      } else {
        heroBadge.classList.add('hidden');
      }
    }
    return { delta: delta, totalScore: newTotal, letterGrade: newGrade };
  }

  root.EconChessReport = {
    renderFinalReport: renderFinalReport,
    bindReportControls: bindReportControls,
    refreshReportCharts: refreshReportCharts,
    applyPressScoreImpact: applyPressScoreImpact
  };
})(typeof window !== 'undefined' ? window : globalThis);
