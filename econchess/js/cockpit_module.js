/* === cockpit_module.js === */
/**
 * EconChess Platform v1.0 — Live Policy Cockpit (Desktop 3-Col + Mobile 3-Tab)
 * Features:
 * - Apache ECharts 5.5 interactive 2x2 institutional charts (transparent glass canvas, fan bands, crosshair tooltips)
 * - Redesigned Tab 3: Households & Sectors (Hanehalkı ve Sektörler) interactive stress-heat matrix + NPL/CAR/Flow (i) popovers
 * - Precision Triangle Steppers on every policy lever, Pre-Decision Risk Compass, MPC Dissent, 8-Quarter Timeline
 * Strictly Zero Emojis. Zero provider leaks.
 */
(function (root) {
  'use strict';

  var echartsMap = { macro: null, growthUnemp: null, fxCds: null, creditDebt: null, lorenz: null, phillips: null, adas: null, gauges: null, lorenzLive: null };
  var activeChartView = 'theory';
  var chartTabsBound = false;
  var resizeBound = false;
  var latestAgents = [];

  var SVG_LEFT_TRI = '<svg class="w-3 h-3" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true"><polygon points="8.5,1.5 2.5,6 8.5,10.5"/></svg>';
  var SVG_RIGHT_TRI = '<svg class="w-3 h-3" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true"><polygon points="3.5,1.5 9.5,6 3.5,10.5"/></svg>';
  var SVG_LOCK = '<svg class="w-3 h-3 inline-block ml-0.5 opacity-65" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';

  var MAIN_LEVERS = [
    { key: 'policyRate',     tr: 'Politika Faizi',                           en: 'Policy Rate (%)',                  min: 0,   max: 65, step: 0.5, unit: '%', hintTr: 'Artırmak enflasyonu düşürür, büyümeyi yavaşlatır', hintEn: 'Raising cools inflation and slows growth' },
    { key: 'ltvLimit',       tr: 'Konut Kredisi Üst Limiti (% Değer)',       en: 'Mortgage Loan Cap (% Value)',      min: 30,  max: 95, step: 5,   unit: '%', hintTr: 'Düşürmek kredi büyümesini ve konut talebini frenler', hintEn: 'Lowering curbs mortgage credit and housing demand' },
    { key: 'taxWedge',       tr: 'Ücret ve İstihdam Vergi Yükü',             en: 'Payroll & Employment Tax Burden',  min: 10,  max: 55, step: 1,   unit: '%', hintTr: 'Artırmak bütçeyi destekler ama ücretleri baskılar', hintEn: 'Raising improves budget but squeezes wages' },
    { key: 'tlReserveReq',   tr: 'TL Zorunlu Karşılık Oranı',                en: 'TL Reserve Requirement Ratio',     min: 1,   max: 35, step: 1,   unit: '%', hintTr: 'Artırmak bankalardan likidite çeker, krediyi sıkılaştırır', hintEn: 'Raising drains bank liquidity and tightens credit' },
    { key: 'govSpending',    tr: 'Kamu Harcamaları (% GSYH)',                en: 'Government Spending (% of GDP)',   min: 14,  max: 45, step: 0.5, unit: '%', hintTr: 'Artırmak büyümeyi destekler ama enflasyon ve açığı büyütür', hintEn: 'Raising boosts GDP but adds inflation and deficit' },
    { key: 'dstiLimit',      tr: 'Ajan Borç / Gelir Sınırı',                 en: 'Debt-to-Income Cap',               min: 15,  max: 65, step: 1,   unit: '%', hintTr: 'Düşürmek borç yükünü ve batık kredi riskini azaltır', hintEn: 'Lowering reduces debt stress and default risk' },
    { key: 'corpTaxRate',    tr: 'Kurumlar Vergisi (Şirket Vergisi)',        en: 'Corporate Tax Rate (%)',           min: 10,  max: 40, step: 1,   unit: '%', hintTr: 'Artırmak vergi gelirini artırır, yatırımı yavaşlatabilir', hintEn: 'Raising lifts tax revenue but can slow investment' },
    { key: 'fxIntervention', tr: 'APİ: Döviz Alım / Satımı ($ Mr)',          en: 'OMO: FX Buy / Sell ($B)',          min: -12, max: 12, step: 0.5, unit: 'B', isOmo: true },
    { key: 'bondOperation',  tr: 'APİ: Devlet Tahvili Al / Sat ($ Mr)',      en: 'OMO: Gov. Bond Buy / Sell ($B)',   min: -15, max: 15, step: 0.5, unit: 'B', isOmo: true }
  ];

  var ADV_LEVERS = [
    { key: 'corridorUpper',   tr: 'Koridor Üst Bandı (+%)',                    en: 'Corridor Upper Band (+%)',           min: 0.5, max: 12.0, step: 0.25, unit: '%', hintTr: 'Gecelik likidite sıkışıklığında üst faiz tavanı', hintEn: 'Upper overnight liquidity rate ceiling' },
    { key: 'rediscountQuota', tr: 'İhracat & KOBİ Destek Kredisi ($ Mr)',      en: 'Export & SME Credit Line ($B)',      min: 0,   max: 20,   step: 0.5,  unit: 'B', hintTr: 'İhracatçı ve KOBİ’lere uygun faizli destek limiti', hintEn: 'Targeted low-cost credit line for exporters & SMEs' }
  ];

  var TRADE_LEVERS = [
    { key: 'tariffRate',      tr: 'Ortalama Gümrük Tarifesi (%)', en: 'Avg. Import Tariff Rate (%)',  min: 0, max: 35, step: 0.5, unit: '%' },
    { key: 'exportSubsidy',   tr: 'İhracat Teşviki / İadesi (%)', en: 'Export Subsidy / Rebate (%)',  min: 0, max: 15, step: 0.5, unit: '%' }
  ];

  var FISCAL_EXTRA_LEVERS = [
    { key: 'exciseTaxRate',    tr: 'ÖTV — Akaryakıt ve Enerji (%)',                    en: 'Excise Tax — Fuel & Energy (%)',           min: 0, max: 45, step: 1, unit: '%', hintTr: 'Artırmak bütçeyi destekler ama mutfak ve enerji enflasyonunu yükseltir', hintEn: 'Raising lifts fiscal revenue but adds fuel & food cost-push inflation' },
    { key: 'wealthTaxRate',    tr: 'Üst Dilim Gelir & Sermaye Kazancı Vergisi (%)',    en: 'Top-Bracket Income & Capital Gains (%)',   min: 0, max: 50, step: 1, unit: '%', hintTr: 'Artırmak gelir eşitsizliğini azaltır; aşırı oranlar yatırımı baskılar', hintEn: 'Raising lowers inequality; extreme rates weigh on investment and CDS' },
    { key: 'fxDepositTaxRate', tr: 'Finansal İşlem ve Kambiyo/Mevduat Stopajı (%)',    en: 'FX Deposit & Financial Withholding (%)',   min: 0, max: 40, step: 1, unit: '%', hintTr: 'Döviz talebini ve dolarizasyonu frenler; aşırı oranlar sermaye sürtünmesi yaratır', hintEn: 'Curbs dollarization and FX demand; extreme rates create capital friction' }
  ];

  function fmtPct(v, isEn, showPlus) {
    var n = Math.abs(Number(v)) < 0.05 ? 0 : Number(v);
    var sign = n < 0 ? '-' : ((showPlus && n > 0) ? '+' : '');
    var absStr = Math.abs(n).toFixed(1);
    return isEn ? (sign + absStr + '%') : (sign + '%' + absStr);
  }

  var KPI_SPECS = [
    { key: 'inflation',          tr: 'Enflasyon',       en: 'Inflation',      fmt: function (v, isEn) { return fmtPct(v, isEn, false); }, better: 'low' },
    { key: 'gdp',                tr: 'Reel GSYH',       en: 'Real GDP',       fmt: function (v, isEn) { return root.EconChessMath.formatReserves(v, isEn); }, better: 'high' },
    { key: 'outputGap',          tr: 'Çıktı Açığı',     en: 'Output Gap',     fmt: function (v, isEn) { return fmtPct(v, isEn, true); }, better: 'zero' },
    { key: 'commercialLoanRate', tr: 'Ticari Kredi F.', en: 'Comm. Loan %',   fmt: function (v, isEn) { return fmtPct(v || 42, isEn, false); }, better: 'low' },
    { key: 'debtGdp',            tr: 'Borç/GSYH',       en: 'Public Debt',    fmt: function (v, isEn) { return fmtPct(v, isEn, false); }, better: 'low' },
    { key: 'gini',               tr: 'Gini',            en: 'Gini Index',     fmt: function (v) { return Number(v).toFixed(2); }, better: 'low' },
    { key: 'cds',                tr: 'CDS Risk',        en: 'CDS Spread',     fmt: function (v) { return Math.round(v) + 'bp'; }, better: 'low' },
    { key: 'unemployment',       tr: 'İşsizlik',        en: 'Unemployment',   fmt: function (v, isEn) { return fmtPct(v, isEn, false); }, better: 'low' },
    { key: 'budgetBalance',      tr: 'Bütçe D.',        en: 'Budget Bal.',    fmt: function (v, isEn) { return fmtPct(v, isEn, true); }, better: 'high' },
    { key: 'fxRate',             tr: 'Döviz Kuru',      en: 'FX Rate',        fmt: function (v) { return Number(v).toFixed(2); }, better: 'low' },
    { key: 'fxReserves',         tr: 'MB Rezerv',       en: 'FX Reserves',    fmt: function (v, isEn) { return root.EconChessMath.formatReserves(v, isEn); }, better: 'high' },
    { key: 'credibility',        tr: 'Kredibilite',     en: 'Credibility',    fmt: function (v) { return Math.round(v || 70) + '/100'; }, better: 'high' }
  ];

  function romanPeriod(q, isEn, maxQ) {
    var m = maxQ || 8;
    var r = ['Başlangıç', '1. Çeyrek', '2. Çeyrek', '3. Çeyrek', '4. Çeyrek', '5. Çeyrek', '6. Çeyrek', '7. Çeyrek', '8. Çeyrek'];
    var re = ['Baseline', 'Quarter 1', 'Quarter 2', 'Quarter 3', 'Quarter 4', 'Quarter 5', 'Quarter 6', 'Quarter 7', 'Quarter 8'];
    if (isEn) return (re[q] || ('Quarter ' + q)) + ' • ' + q + '/' + m;
    return (r[q] || (q + '. Çeyrek')) + ' • ' + q + '/' + m;
  }

  function leverHtml(lv, app, isEn) {
    var maxQ = app.maxQuarters || 8;
    if (app.policy[lv.key] === undefined) {
      app.policy[lv.key] = lv.key === 'tariffRate' ? 6.0 : (lv.key === 'exportSubsidy' ? 2.0 : (lv.key === 'bondOperation' ? 0.0 : (lv.key === 'rediscountQuota' ? 4.0 : (lv.key === 'exciseTaxRate' ? 18.0 : (lv.key === 'wealthTaxRate' ? 15.0 : (lv.key === 'fxDepositTaxRate' ? 5.0 : lv.min))))));
    }
    if (lv.key === 'rediscountQuota' && Number(app.policy[lv.key]) > 20) {
      app.policy[lv.key] = Math.min(20, Math.round((Number(app.policy[lv.key]) / 15) * 2) / 2);
    }
    var val = Number(app.policy[lv.key]);
    var prevRaw = app.history.length ? app.history[app.history.length - 1].policy[lv.key] : val;
    var prevVal = prevRaw !== undefined ? Number(prevRaw) : val;
    if (lv.key === 'rediscountQuota' && prevVal > 20) prevVal = Math.min(20, Math.round((prevVal / 15) * 2) / 2);
    var diff = val - prevVal;
    var dec = lv.step < 1 ? (lv.step === 0.25 ? 2 : 1) : 0;
    var diffStr = Math.abs(diff) >= 0.05 ? (' (' + (diff > 0 ? '+' : '') + diff.toFixed(dec) + ')') : '';
    var unitLbl = lv.unit === 'B' ? (isEn ? 'B' : ' Mr') : lv.unit;
    var valStr = ((lv.key === 'fxIntervention' || lv.key === 'bondOperation') && val > 0 ? '+' : '') + val.toFixed(dec) + unitLbl;
    var dis = app.quarter >= maxQ ? ' disabled' : '';
    var omoStatusHtml = '';
    if (lv.key === 'fxIntervention') {
      var fxDir = val < -0.05
        ? (isEn ? 'Sell FX · Pressures FX down (uses reserves)' : 'Döviz Sat · Kuru baskılar (rezerv azalır)')
        : (val > 0.05
          ? (isEn ? 'Buy FX · Builds CB reserves' : 'Döviz Al · MB rezervi biriktirir')
          : (isEn ? 'No FX operation' : 'İşlem yok (0)'));
      omoStatusHtml =
        '<div id="omo-status-fxIntervention" class="mt-1 flex items-center justify-between gap-2 text-[9.5px] text-slate-400">' +
        '<span class="truncate">' + fxDir + '</span>' +
        (Math.abs(val) >= 0.05 ? '<button type="button" data-lever-reset="fxIntervention" class="shrink-0 px-1.5 py-0.5 rounded border border-slate-600/60 text-[9px] text-slate-300 hover:text-white">' + (isEn ? 'Reset' : 'Sıfırla') + '</button>' : '') +
        '</div>' +
        '<div id="fx-reserve-inline-badge" class="mt-1 flex items-center justify-between text-[10px] font-mono-ec px-2 py-1 rounded-lg bg-[#050B18]/75 border border-emerald-500/35">' +
        '<span class="text-slate-300">' + (isEn ? 'Available CB Reserves' : 'Mevcut MB Rezervi') + '</span>' +
        '<span class="' + (Number(app.currentState && app.currentState.fxReserves || 0) < 25 ? 'text-rose-400 font-bold' : 'text-emerald-300 font-bold') + '">' + root.EconChessMath.formatReserves(app.currentState && app.currentState.fxReserves || 0, isEn) + '</span>' +
        '</div>';
    } else if (lv.key === 'bondOperation') {
      var bondDir = val < -0.05
        ? (isEn ? 'Sell Bonds · Drains market liquidity (QT)' : 'Tahvil Sat · Piyasadan para çeker (sıkılaştırır)')
        : (val > 0.05
          ? (isEn ? 'Buy Bonds · Injects market liquidity (QE)' : 'Tahvil Al · Piyasaya para verir (gevşetir)')
          : (isEn ? 'No bond operation' : 'İşlem yok (0)'));
      omoStatusHtml =
        '<div id="omo-status-bondOperation" class="mt-1 flex items-center justify-between gap-2 text-[9.5px] text-slate-400">' +
        '<span class="truncate">' + bondDir + '</span>' +
        (Math.abs(val) >= 0.05 ? '<button type="button" data-lever-reset="bondOperation" class="shrink-0 px-1.5 py-0.5 rounded border border-slate-600/60 text-[9px] text-slate-300 hover:text-white">' + (isEn ? 'Reset' : 'Sıfırla') + '</button>' : '') +
        '</div>';
    } else if (lv.hintTr) {
      omoStatusHtml = '<div class="mt-0.5 text-[9.5px] text-slate-400 leading-tight">' + (isEn ? lv.hintEn : lv.hintTr) + '</div>';
    }
    return (
      '<div class="py-1.5">' +
      '<div class="flex items-center justify-between gap-1.5 mb-1">' +
      '<div class="flex items-center gap-1.5 min-w-0">' +
      '<span class="text-[11px] font-medium text-slate-200 truncate">' + (isEn ? lv.en : lv.tr) + '</span>' +
      '<button type="button" class="ec-info-btn" data-info-key="' + lv.key + '" aria-label="Info">i</button>' +
      '</div>' +
      '<span class="font-mono-ec text-[11px] font-bold text-[#F1D592] shrink-0" id="lever-val-' + lv.key + '">' + valStr + '<span class="text-[#58A6FF] text-[10px]">' + diffStr + '</span></span>' +
      '</div>' +
      '<div class="flex items-center gap-1.5">' +
      '<button type="button" class="ec-step-btn" data-lever-step="' + lv.key + '" data-dir="-1" aria-label="Decrease"' + dis + '>' + SVG_LEFT_TRI + '</button>' +
      '<input type="range" class="ec-slider flex-1 min-w-0" data-lever-key="' + lv.key + '" min="' + lv.min + '" max="' + lv.max + '" step="' + lv.step + '" value="' + val + '"' + dis + '>' +
      '<button type="button" class="ec-step-btn" data-lever-step="' + lv.key + '" data-dir="1" aria-label="Increase"' + dis + '>' + SVG_RIGHT_TRI + '</button>' +
      '</div>' +
      omoStatusHtml +
      '</div>'
    );
  }

  function applyLeverChange(app, key, rawVal) {
    var all = MAIN_LEVERS.concat(ADV_LEVERS).concat(TRADE_LEVERS).concat(FISCAL_EXTRA_LEVERS);
    var lv = all.find(function (x) { return x.key === key; });
    if (!lv) return;
    var dec = lv.step < 1 ? (lv.step === 0.25 ? 2 : 1) : 0;
    var v = Math.max(lv.min, Math.min(lv.max, Number(rawVal)));
    v = Math.round(v / lv.step) * lv.step;
    v = Number(v.toFixed(dec));
    app.policy[key] = v;

    var inp = document.querySelector('[data-lever-key="' + key + '"]');
    if (inp) inp.value = v;

    var out = document.getElementById('lever-val-' + key);
    if (out) {
      var prevVal = app.history.length ? Number(app.history[app.history.length - 1].policy[key]) : v;
      var diff = v - prevVal;
      var diffStr = Math.abs(diff) >= 0.05 ? (' (' + (diff > 0 ? '+' : '') + diff.toFixed(dec) + ')') : '';
      var unitLbl = lv.unit === 'B' ? (app.lang === 'en' ? 'B' : ' Mr') : lv.unit;
      out.innerHTML = (((key === 'fxIntervention' || key === 'bondOperation') && v > 0 ? '+' : '') + v.toFixed(dec) + unitLbl) + '<span class="text-[#58A6FF] text-[10px]">' + diffStr + '</span>';
      if (key === 'fxIntervention' || key === 'bondOperation') {
        var stEl = document.getElementById('omo-status-' + key);
        if (stEl) {
          var isEnS = app.lang === 'en';
          var dirTxt = key === 'fxIntervention'
            ? (v < -0.05 ? (isEnS ? 'Sell FX · Pressures FX down (uses reserves)' : 'Döviz Sat · Kuru baskılar (rezerv azalır)') : (v > 0.05 ? (isEnS ? 'Buy FX · Builds CB reserves' : 'Döviz Al · MB rezervi biriktirir') : (isEnS ? 'No FX operation' : 'İşlem yok (0)')))
            : (v < -0.05 ? (isEnS ? 'Sell Bonds · Drains market liquidity (QT)' : 'Tahvil Sat · Piyasadan para çeker (sıkılaştırır)') : (v > 0.05 ? (isEnS ? 'Buy Bonds · Injects market liquidity (QE)' : 'Tahvil Al · Piyasaya para verir (gevşetir)') : (isEnS ? 'No bond operation' : 'İşlem yok (0)')));
          stEl.innerHTML = '<span class="truncate">' + dirTxt + '</span>' + (Math.abs(v) >= 0.05 ? '<button type="button" data-lever-reset="' + key + '" class="shrink-0 px-1.5 py-0.5 rounded border border-slate-600/60 text-[9px] text-slate-300 hover:text-white">' + (isEnS ? 'Reset' : 'Sıfırla') + '</button>' : '');
          var rBtn = stEl.querySelector('[data-lever-reset]');
          if (rBtn) rBtn.onclick = function () { applyLeverChange(app, key, 0); };
        }
      }
    }
    renderLiveRiskCompassAndDissent(app);
    renderTransmissionLagBar(app);
    updateCockpitCharts(app);
  }

  function renderLiveRiskCompassAndDissent(app) {
    var M = root.EconChessMath;
    var isEn = app.lang === 'en';
    var compassBox = document.getElementById('live-risk-compass');
    if (compassBox && typeof M.computeLiveRiskCompass === 'function') {
      var rc = M.computeLiveRiskCompass(app.currentState, app.policy, app.institutional);
      var stC = app.currentState || {};
      var polC = app.policy || {};
      var realRateC = Number(polC.policyRate !== undefined ? polC.policyRate : (stC.policyRate || 0)) - Number(stC.inflation || 0);
      var dRateC = Number(polC.policyRate !== undefined ? polC.policyRate : (stC.policyRate || 0)) - Number(stC.policyRate || 0);
      var fiscStimC = Number(polC.govSpending !== undefined ? polC.govSpending : 26) - 26.0;

      // Live root-cause micro-hints ("Sufle") so students immediately see WHY a gauge is strained
      var infHint = '';
      if (rc.inflationPressure >= 50) {
        if (realRateC < 0) infHint = isEn ? ('Neg. real rate (' + realRateC.toFixed(1) + 'pp)') : ('Reel faiz negatif (' + realRateC.toFixed(1) + 'p)');
        else if (fiscStimC > 2.5) infHint = isEn ? ('High fiscal spend (' + Number(polC.govSpending).toFixed(1) + '%)') : ('Kamu harcaması yüksek (%' + Number(polC.govSpending).toFixed(1) + ')');
        else if (Number(stC.inflation || 0) > 10) infHint = isEn ? ('Sticky CPI (' + Number(stC.inflation).toFixed(1) + '%) • 2Q lag') : ('Yapışkan TÜFE (%' + Number(stC.inflation).toFixed(1) + ') • 2Ç gecikme');
      }
      var recHint = '';
      if (rc.recessionRisk >= 50) {
        if (realRateC > 6.0) recHint = isEn ? ('Tight real rate (+' + realRateC.toFixed(1) + 'pp)') : ('Aşırı sıkı reel faiz (+' + realRateC.toFixed(1) + 'p)');
        else if (Number(stC.unemployment || 0) >= 10.0) recHint = isEn ? ('High unemp. (' + Number(stC.unemployment).toFixed(1) + '%)') : ('İşsizlik yüksek (%' + Number(stC.unemployment).toFixed(1) + ')');
        else if (dRateC >= 2.0) recHint = isEn ? ('Sharp hike (+' + dRateC.toFixed(1) + 'pp)') : ('Sert faiz artışı (+' + dRateC.toFixed(1) + 'p)');
      }
      var finDrivers = [];
      if (Number(stC.npl || 0) > 4.5) finDrivers.push(isEn ? ('NPL ' + Number(stC.npl).toFixed(1) + '%') : ('Takipteki Kredi %' + Number(stC.npl).toFixed(1)));
      if (Number(stC.cds || 0) > 220) finDrivers.push('CDS ' + Math.round(stC.cds) + 'bp');
      if (Math.abs(dRateC) >= 3.0) finDrivers.push((isEn ? 'Rate jump ' : 'Ani faiz ') + (dRateC > 0 ? '+' : '') + dRateC.toFixed(1) + (isEn ? 'pp' : 'p'));
      if (realRateC < 0) finDrivers.push(isEn ? 'Neg. real rate' : 'Negatif reel faiz');
      var finHint = rc.financialStability < 68 && finDrivers.length ? finDrivers.slice(0, 2).join(' • ') : '';

      var bar = function (lbl, val, invertGood, hint) {
        var highBad = invertGood ? (val < 40) : (val >= 65);
        var mid = invertGood ? (val < 65) : (val >= 40);
        var cls = highBad ? 'bg-rose-500' : (mid ? 'bg-amber-400' : 'bg-emerald-500');
        var txtCls = highBad ? 'text-rose-300' : (mid ? 'text-amber-300' : 'text-emerald-300');
        return '<div>' +
          '<div class="flex justify-between items-baseline gap-1.5 text-[9.5px] mb-0.5"><span class="text-slate-300 truncate">' + lbl + '</span><span class="font-mono-ec font-bold shrink-0 ' + txtCls + '">' + val + '/100</span></div>' +
          '<div class="h-1.5 rounded-full bg-slate-800/80 overflow-hidden"><div class="h-full transition-all duration-150 ' + cls + '" style="width:' + val + '%"></div></div>' +
          (hint ? '<div class="text-[8.5px] text-slate-400 mt-0.5 leading-tight">' + (isEn ? 'Cause: ' : 'Kaynak: ') + '<span class="' + (highBad ? 'text-rose-300/90' : 'text-amber-200/85') + '">' + hint + '</span></div>' : '') +
          '</div>';
      };
      compassBox.innerHTML =
        '<div class="flex items-center justify-between gap-2 mb-1.5">' +
        '<span class="text-[10px] font-bold uppercase tracking-wider text-[#F1D592]">' + (isEn ? 'Pre-Decision Risk Compass' : 'Karar Öncesi Risk Pusulası') + '</span>' +
        '<button type="button" id="btn-precommit-consult" class="ec-consult-pill shrink-0 px-2.5 py-1 rounded-full text-[10px] font-bold transition-all flex items-center gap-1">' +
        '<span>' + (isEn ? 'Ask Gökbörü' : 'Gökbörü’ye Danış') + '</span>' +
        '</button></div>' +
        '<div class="space-y-1.5">' +
        bar(isEn ? 'Inflation Pressure' : 'Enflasyon Baskısı', rc.inflationPressure, false, infHint) +
        bar(isEn ? 'Recession Risk' : 'Resesyon Riski', rc.recessionRisk, false, recHint) +
        bar(isEn ? 'Financial Stability' : 'Finansal İstikrar', rc.financialStability, true, finHint) +
        '</div>';
      var consultBtn = document.getElementById('btn-precommit-consult');
      if (consultBtn) {
        consultBtn.onclick = function (e) {
          if (e) { e.preventDefault(); e.stopPropagation(); }
          if (typeof app.consultPreCommitAdvisor === 'function') app.consultPreCommitAdvisor();
        };
      }
    }
    var mfEl = document.getElementById('monetary-fiscal-conflict-card');
    if (mfEl && root.EconChessMath && typeof root.EconChessMath.computePolicyCoordination === 'function') {
      var isEnMf = app.lang === 'en';
      var coord = root.EconChessMath.computePolicyCoordination(app.currentState, app.policy, app.baselinePolicy || app.currentState);
      var stCls = coord.status === 'fiscal_dominance'
        ? 'text-rose-300 border-rose-500/45 bg-rose-500/15'
        : (coord.status === 'friction' ? 'text-amber-300 border-amber-500/45 bg-amber-500/15' : 'text-emerald-300 border-emerald-500/45 bg-emerald-500/15');
      var stLbl = coord.status === 'fiscal_dominance'
        ? (isEnMf ? 'Fiscal Dominance' : 'Mali Baskınlık')
        : (coord.status === 'friction' ? (isEnMf ? 'Friction' : 'Sürtünme') : (isEnMf ? 'Aligned' : 'Uyumlu'));
      mfEl.innerHTML =
        '<div class="flex flex-wrap items-center justify-between gap-1.5 min-w-0">' +
        '<span class="text-[10px] font-bold uppercase tracking-wider text-slate-200 break-words">' + (isEnMf ? 'Monetary–Fiscal Coordination' : 'Para–Maliye Çatışma Göstergesi') + '</span>' +
        '<span class="text-[9.5px] font-mono-ec font-bold px-2 py-0.5 rounded-full border shrink-0 ' + stCls + '">' + stLbl + ' • ' + coord.score + '/100</span>' +
        '</div>' +
        '<p class="text-[10px] text-slate-300 leading-snug break-words">' + (isEnMf ? coord.descEn : coord.descTr) + '</p>';
    }
  }

  function renderTransmissionLagBar(app) {
    var el = document.getElementById('transmission-lag-bar');
    if (!el) return;
    var prevPol = app.history.length ? app.history[app.history.length - 1].policy : app.policy;
    var lags = root.EconChessMath.computeTransmissionLags(prevPol, app.policy, app.currentState || {});
    var q = lags.queue || { qTCreditGap: 0, qTInflation: 0, qT1CreditGap: 0, qT1Inflation: 0 };
    var isEn = app.lang === 'en';
    var ppUnit = isEn ? 'pp' : 'p';
    el.innerHTML =
      '<div class="flex flex-wrap items-center justify-between gap-1 text-[9px] font-mono-ec text-slate-400 mb-1">' +
      '<span>' + (isEn ? '2-QUARTER TRANSMISSION LAG' : '2 ÇEYREKLİK AKTARIM GECİKMESİ') + '</span>' +
      '<span class="text-[#F1D592]">' + (isEn ? '1st: 25% • 2nd: 45% • 3rd: 30%' : '1. Ç: %25 • 2. Ç: %45 • 3. Ç: %30') + '</span></div>' +
      '<div class="grid grid-cols-3 gap-1 text-center font-mono-ec text-[9px] min-w-0">' +
      '<div class="rounded ec-subcard py-1 px-1 min-w-0"><div class="text-slate-400 truncate">' + (isEn ? '1st FX/CDS' : '1. Ç Kur/CDS') + '</div><div class="' + (lags.q1FxCds <= 0 ? 'text-emerald-400' : 'text-rose-400') + '">' + (lags.q1FxCds >= 0 ? '+' : '') + lags.q1FxCds + '</div></div>' +
      '<div class="rounded ec-subcard py-1 px-1 min-w-0"><div class="text-slate-400 truncate">' + (isEn ? '2nd Credit' : '2. Ç Kredi') + '</div><div class="text-[#58A6FF]">' + (lags.q2CreditGap >= 0 ? '+' : '') + lags.q2CreditGap + '</div></div>' +
      '<div class="rounded ec-subcard py-1 px-1 min-w-0"><div class="text-slate-400 truncate">' + (isEn ? '3rd+ Core' : '3. Ç+ Çekirdek') + '</div><div class="' + (lags.q4CoreCpi <= 0 ? 'text-emerald-400' : 'text-amber-300') + '">' + (lags.q4CoreCpi >= 0 ? '+' : '') + lags.q4CoreCpi + '</div></div>' +
      '</div>' +
      '<div id="transmission-lag-queue" class="grid grid-cols-1 sm:grid-cols-2 gap-1 mt-1.5 pt-1.5 border-t border-slate-700/40 text-[9px] font-mono-ec min-w-0">' +
      '<div class="flex items-center justify-between gap-1 px-1.5 py-0.5 rounded ec-subcard min-w-0"><span class="text-slate-400 truncate">' + (isEn ? 'Queue T (CPI / Credit)' : 'Kuyruk T (TÜFE / Kredi)') + '</span><span class="text-slate-200 shrink-0">' + (q.qTInflation >= 0 ? '+' : '') + q.qTInflation + ppUnit + ' / ' + (q.qTCreditGap >= 0 ? '+' : '') + q.qTCreditGap + ppUnit + '</span></div>' +
      '<div class="flex items-center justify-between gap-1 px-1.5 py-0.5 rounded ec-subcard min-w-0"><span class="text-slate-400 truncate">' + (isEn ? 'Queue T+1 (Carried)' : 'Kuyruk T+1 (Taşınan)') + '</span><span class="text-cyan-300 shrink-0">' + (q.qT1Inflation >= 0 ? '+' : '') + q.qT1Inflation + ppUnit + ' / ' + (q.qT1CreditGap >= 0 ? '+' : '') + q.qT1CreditGap + ppUnit + '</span></div>' +
      '</div>';
  }

  function renderQuarterTimeline(app) {
    var box = document.getElementById('quarter-timeline-stepper');
    var insp = document.getElementById('quarter-inspect-banner');
    if (!box) return;
    var isEn = app.lang === 'en';
    var maxQ = app.maxQuarters || 8;
    var curQ = app.quarter || 0;

    var pills = [];
    for (var q = 1; q <= maxQ; q++) {
      var passed = q <= curQ;
      var active = q === (curQ + 1) && curQ < maxQ;
      var inspected = app.inspectedQuarter === q;
      var cls, tag;
      if (passed) {
        cls = inspected
          ? 'bg-[#D4AF37]/35 border-[#F1D592] text-white shadow-[0_0_12px_rgba(212,175,55,0.45)] cursor-pointer'
          : 'bg-[#D4AF37]/16 border-[#D4AF37]/55 text-[#F1D592] hover:bg-[#D4AF37]/28 cursor-pointer';
        tag = isEn ? 'Done' : 'Geçti';
      } else if (active) {
        cls = 'bg-emerald-500/20 border-emerald-400 text-emerald-300 shadow-[0_0_12px_rgba(35,134,54,0.38)]';
        tag = isEn ? 'Active' : 'Aktif';
      } else {
        cls = 'bg-[#070B14]/50 border-slate-700/60 text-slate-500 cursor-not-allowed';
        tag = SVG_LOCK;
      }
      pills.push(
        '<button type="button" data-timeline-q="' + q + '"' + (passed ? '' : ' disabled') +
        ' class="rounded-lg border px-1.5 py-1.5 text-center transition-all ' + cls + '">' +
        '<div class="font-mono-ec text-[10px] font-bold leading-none whitespace-nowrap">' + (isEn ? ('Qtr ' + q) : (q + '. Çeyrek')) + '</div>' +
        '<div class="text-[8.5px] mt-0.5 leading-none opacity-90">' + tag + '</div>' +
        '</button>'
      );
    }
    box.innerHTML =
      '<div class="flex items-center justify-between gap-2 mb-1.5">' +
      '<span class="text-[10px] font-bold uppercase tracking-wider text-[#F1D592]">' +
      (isEn
        ? (maxQ + '-Quarter Policy Horizon' + (app.mandatePriority ? (' • Term 2: ' + (app.mandatePriority === 'price_stability' ? 'Price Stability' : (app.mandatePriority === 'growth_jobs' ? 'Employment & Growth' : 'Balanced Welfare'))) : ''))
        : (maxQ + ' Çeyreklik Politika Ufku' + (app.mandatePriority ? (' • 2. Dönem: ' + (app.mandatePriority === 'price_stability' ? 'Fiyat İstikrarı' : (app.mandatePriority === 'growth_jobs' ? 'İstihdam ve Büyüme' : 'Dengeli Sosyal Refah'))) : ''))) +
      '</span>' +
      '<span class="text-[10px] font-mono-ec text-emerald-300">' + curQ + '/' + maxQ + '</span></div>' +
      '<div class="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-8 gap-1.5">' + pills.join('') + '</div>';

    box.querySelectorAll('[data-timeline-q]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var qNum = parseInt(btn.getAttribute('data-timeline-q'), 10);
        if (qNum <= app.quarter) {
          app.inspectedQuarter = (app.inspectedQuarter === qNum) ? null : qNum;
          renderQuarterTimeline(app);
          renderAiPulseBanner(app);
    renderPoliticalEconomyCard(app);
    renderKpiGrid(app);
        }
      });
    });

    if (insp) {
      if (app.inspectedQuarter && app.history[app.inspectedQuarter]) {
        var rec = app.history[app.inspectedQuarter];
        insp.classList.remove('hidden');
        insp.innerHTML =
          '<div class="flex flex-wrap items-center justify-between gap-2">' +
          '<div class="text-[11px] text-[#F1D592] font-mono-ec">' +
          '<strong>' + (isEn ? ('Quarter ' + rec.quarter + ' Snapshot: ') : (rec.quarter + '. Çeyrek Arşiv Özeti: ')) + '</strong>' +
          (isEn ? 'Policy Rate ' : 'Faiz ') + fmtPct(rec.policy.policyRate, isEn, false) +
          ' | ' + (isEn ? 'Inflation ' : 'Enflasyon ') + fmtPct(rec.state.inflation, isEn, false) +
          ' | ' + (isEn ? 'Growth ' : 'Büyüme ') + fmtPct(rec.state.gdpGrowth, isEn, false) +
          ' | CDS ' + Math.round(rec.state.cds) + 'bp' +
          (rec.shockName ? (' | ' + rec.shockName) : '') +
          '</div>' +
          '<button type="button" id="btn-exit-inspect" class="px-2 py-0.5 rounded bg-[#D4AF37]/25 border border-[#D4AF37]/60 text-[10px] font-semibold text-[#F1D592]">' +
          (isEn ? 'Return to Live' : 'Canlı Döneme Dön') + '</button></div>';
        var ex = document.getElementById('btn-exit-inspect');
        if (ex) ex.addEventListener('click', function () {
          app.inspectedQuarter = null;
          renderQuarterTimeline(app);
          renderKpiGrid(app);
        });
      } else {
        insp.classList.add('hidden');
      }
    }
  }

  function renderBreakingTicker(app) {
    var box = document.getElementById('breaking-news-ticker');
    if (!box) return;
    var isEn = app.lang === 'en';
    var lines = (app.breakingHeadlines && app.breakingHeadlines.length)
      ? app.breakingHeadlines
      : (root.EconChessAI && root.EconChessAI.buildDeterministicHeadlines
          ? root.EconChessAI.buildDeterministicHeadlines(app.quarter, app.currentState, app.policy, app.currentState, isEn)
          : []);
    if (!lines.length) { box.classList.add('hidden'); return; }
    box.classList.remove('hidden');
    box.innerHTML =
      '<div class="flex items-center gap-2 mb-1">' +
      '<span class="px-1.5 py-0.5 rounded bg-rose-500/20 border border-rose-500/45 text-[9px] font-mono-ec font-bold text-rose-300 uppercase shrink-0">' +
      (isEn ? 'MARKET WIRE' : 'PİYASA NABZI') + '</span>' +
      '<span class="text-[10px] text-slate-400 truncate">' + (isEn ? (app.quarter === 0 ? 'Baseline market & household bulletins' : ('Quarter ' + app.quarter + ' market & household bulletins')) : (app.quarter === 0 ? 'Başlangıç dönemi piyasa ve hanehalkı başlıkları' : (app.quarter + '. Çeyrek piyasa ve hanehalkı başlıkları'))) + '</span></div>' +
      '<div class="grid grid-cols-1 md:grid-cols-3 gap-1.5">' +
      lines.slice(0, 3).map(function (h) {
        return '<div class="rounded-lg bg-[#070B14]/55 border border-slate-700/55 px-2.5 py-1.5 text-[10.5px] text-slate-200 leading-snug">' + h + '</div>';
      }).join('') + '</div>';
  }

  function renderPolicyLevers(app) {
    var mainEl = document.getElementById('cockpit-levers-list');
    var advEl = document.getElementById('cockpit-adv-levers');
    if (!mainEl) return;
    var isEn = app.lang === 'en';
    var maxQ = app.maxQuarters || 8;

    mainEl.innerHTML = MAIN_LEVERS.map(function (lv) { return leverHtml(lv, app, isEn); }).join('');
    mainEl.querySelectorAll('[data-lever-reset]').forEach(function (rb) {
      rb.addEventListener('click', function () { applyLeverChange(app, rb.getAttribute('data-lever-reset'), 0); });
    });
    if (advEl) advEl.innerHTML = ADV_LEVERS.map(function (lv) { return leverHtml(lv, app, isEn); }).join('');
    var fiscalEl = document.getElementById('cockpit-fiscal-levers');
    if (fiscalEl) fiscalEl.innerHTML = FISCAL_EXTRA_LEVERS.map(function (lv) { return leverHtml(lv, app, isEn); }).join('');
    var tradeEl = document.getElementById('cockpit-trade-levers');
    if (tradeEl) {
      var stTr = app.currentState || {};
      var tbVal = Number(stTr.tradeBalance !== undefined ? stTr.tradeBalance : (stTr.currentAccount || 0) * 0.85);
      var totVal = Number(stTr.termsOfTrade !== undefined ? stTr.termsOfTrade : 100.0);
      tradeEl.innerHTML = TRADE_LEVERS.map(function (lv) { return leverHtml(lv, app, isEn); }).join('') +
        '<div class="grid grid-cols-2 gap-1.5 pt-1.5 text-[10px] font-mono-ec">' +
        '<div class="rounded-lg bg-white/5 border border-slate-700/60 px-2.5 py-2 space-y-0.5">' +
        '<div class="flex items-center justify-between gap-1 font-sans"><span class="text-slate-300">' + (isEn ? 'Trade Balance' : 'Dış Ticaret') + '</span><button type="button" class="ec-info-btn !w-3.5 !h-3.5 !text-[9px]" data-info-key="tradeBalance" aria-label="Trade Balance Info">i</button></div>' +
        '<div class="text-[11.5px] font-bold ' + (tbVal >= 0 ? 'text-emerald-400' : 'text-rose-400') + '">' + fmtPct(tbVal, isEn, true) + ' <span class="text-[9px] font-sans font-normal text-slate-400">' + (tbVal >= 0 ? (isEn ? '(Surplus)' : '(Fazla)') : (isEn ? '(Deficit)' : '(Açık)')) + '</span></div></div>' +
        '<div class="rounded-lg bg-white/5 border border-slate-700/60 px-2.5 py-2 space-y-0.5">' +
        '<div class="flex items-center justify-between gap-1 font-sans"><span class="text-slate-300">' + (isEn ? 'Terms of Trade' : 'Ticaret Hadleri') + '</span><button type="button" class="ec-info-btn !w-3.5 !h-3.5 !text-[9px]" data-info-key="termsOfTrade" aria-label="Terms of Trade Info">i</button></div>' +
        '<div class="text-[11.5px] font-bold text-sky-300">' + totVal.toFixed(1) + ' <span class="text-[9px] font-sans font-normal text-slate-400">' + (isEn ? '(100=Base)' : '(100=Baz)') + '</span></div></div></div>';
    }

    document.querySelectorAll('[data-lever-key]').forEach(function (inp) {
      var syncLever = function () {
        var val = parseFloat(inp.value);
        if (isFinite(val)) applyLeverChange(app, inp.getAttribute('data-lever-key'), val);
      };
      inp.addEventListener('input', syncLever);
      inp.addEventListener('change', syncLever);
    });

    document.querySelectorAll('[data-lever-step]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var key = btn.getAttribute('data-lever-step');
        var dir = parseInt(btn.getAttribute('data-dir'), 10);
        var all = MAIN_LEVERS.concat(ADV_LEVERS).concat(TRADE_LEVERS).concat(FISCAL_EXTRA_LEVERS);
        var lv = all.find(function (x) { return x.key === key; });
        if (!lv) return;
        applyLeverChange(app, key, Number(app.policy[key] || 0) + dir * lv.step);
      });
    });

    document.querySelectorAll('[data-guidance]').forEach(function (b) {
      var on = b.getAttribute('data-guidance') === (app.policy.guidance || 'neutral');
      b.className = 'flex-1 py-1 rounded-md text-[10px] font-semibold border transition-colors ' +
        (on ? 'ec-tab-active bg-slate-800/45 text-white border-slate-300/60' : 'ec-tab-idle bg-[#070B14]/35 text-slate-300 border-slate-700/55 hover:text-white');
    });

    renderLiveRiskCompassAndDissent(app);
    renderTransmissionLagBar(app);

    var execBtn = document.getElementById('btn-execute-quarter');
    var execTxt = document.getElementById('btn-execute-quarter-text');
    if (execBtn) {
      execBtn.disabled = !!app.isThinking;
      execBtn.classList.toggle('opacity-50', !!app.isThinking);
    }
    if (execTxt) {
      if (app.quarter >= maxQ) {
        execTxt.textContent = isEn ? '8 QUARTERS COMPLETE — OPEN REPORT' : '8 ÇEYREK TAMAMLANDI — RAPORU AÇ';
      } else {
        var nextQ = app.quarter + 1;
        execTxt.textContent = isEn
          ? ('CALCULATE QUARTER ' + nextQ)
          : (nextQ + '. ÇEYREĞİ HESAPLA');
      }
    }
  }

  function renderKpiGrid(app) {
    var grid = document.getElementById('cockpit-kpi-grid');
    if (!grid) return;
    var isEn = app.lang === 'en';
    var rec = (app.inspectedQuarter != null && app.history[app.inspectedQuarter]) ? app.history[app.inspectedQuarter] : null;
    var cur = rec ? rec.state : app.currentState;
    var prevIdx = rec ? Math.max(0, app.inspectedQuarter - 1) : Math.max(0, app.history.length - 2);
    var prev = app.history[prevIdx] ? app.history[prevIdx].state : cur;

    grid.innerHTML = KPI_SPECS.map(function (k) {
      var val = cur[k.key] !== undefined ? cur[k.key] : 0;
      var pVal = prev[k.key] !== undefined ? prev[k.key] : val;
      var delta = val - pVal;
      var minThreshold = (k.key === 'gini') ? 0.005 : ((k.key === 'cds' || k.key === 'credibility') ? 0.5 : 0.05);
      var hasDelta = (rec ? app.inspectedQuarter > 0 : app.history.length > 1) && Math.abs(delta) >= minThreshold;
      var dCls = 'text-slate-400';
      if (hasDelta && k.better !== 'none') {
        var good = (k.better === 'low' && delta < 0) || (k.better === 'high' && delta > 0) || (k.better === 'zero' && Math.abs(val) < Math.abs(pVal));
        dCls = good ? 'text-emerald-400' : 'text-rose-400';
      }
      var dTxt = hasDelta ? ((delta > 0 ? '+' : '') + (k.key === 'gdp' ? ('$' + delta.toFixed(1) + (isEn ? 'B' : ' Mr')) : (k.key === 'cds' || k.key === 'credibility' ? Math.round(delta) : (k.key === 'gini' ? delta.toFixed(2) : delta.toFixed(1))))) : '';
      return (
        '<div class="ec-kpi-card rounded-xl border border-slate-700/60 hover:border-[#D4AF37]/75 px-2.5 py-2 text-left transition-colors">' +
        '<div class="flex items-center justify-between gap-1 min-w-0">' +
        '<span class="text-[10px] font-semibold text-slate-200 leading-none truncate">' + (isEn ? k.en : k.tr) + '</span>' +
        '<button type="button" class="ec-info-btn shrink-0" data-info-key="' + k.key + '" aria-label="Info">i</button>' +
        '</div>' +
        '<div class="flex flex-wrap items-baseline justify-between gap-x-1 gap-y-0.5 mt-1.5 min-w-0">' +
        '<span class="font-mono-ec text-[13px] sm:text-[14px] font-bold text-[#58A6FF] tracking-tight whitespace-nowrap">' + k.fmt(val, isEn) + '</span>' +
        '<span class="font-mono-ec text-[9.5px] font-semibold shrink-0 whitespace-nowrap ' + dCls + '">' + dTxt + '</span>' +
        '</div>' +
        '</div>'
      );
    }).join('');
  }

  var _openXrayAgentCode = null;

  function openAgentXrayModal(agent, lang) {
    var modal = document.getElementById('agent-xray-modal');
    var body = document.getElementById('agent-xray-body');
    if (!modal || !body || !agent) return;
    _openXrayAgentCode = agent.code || agent.id || null;
    var isEn = lang === 'en';
    var traceHtml = (agent.trace && agent.trace.length)
      ? agent.trace.map(function (t) {
          return '<div class="flex items-center justify-between text-[11px] font-mono-ec py-1 border-b border-slate-800/70">' +
            '<span class="text-[#F1D592]">' + (t.q === 0 ? (isEn ? 'Base' : 'Başlangıç') : (isEn ? ('Quarter ' + t.q) : (t.q + '. Çeyrek'))) + '</span>' +
            '<span class="text-slate-300">' + (isEn ? 'Stress: ' : 'Stres: ') + t.stress + '/100</span>' +
            '<span class="' + (t.incPct >= 0 ? 'text-emerald-400' : 'text-rose-400') + '">' + (isEn ? 'Income: ' : 'Gelir: ') + (t.incPct >= 0 ? '+' : '') + t.incPct + '%</span>' +
            '<span class="text-[#58A6FF]">' + (isEn ? 'Trust: ' : 'Güven: ') + t.trust + '</span></div>';
        }).join('')
      : '<div class="text-xs text-slate-400">' + (isEn ? 'Calculate Quarter 1 to populate balance-sheet memory trace.' : 'Bilanço hafıza izi için 1. Çeyreği hesaplayın.') + '</div>';

    body.innerHTML =
      '<div class="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-700/70">' +
      '<div><div class="text-xs font-mono-ec text-[#D4AF37]">' + (isEn ? agent.sectorEn : agent.sectorTr) + '</div>' +
      '<h3 class="text-base font-bold text-slate-100">' + (isEn ? agent.roleEn : agent.roleTr) + '</h3></div>' +
      '<span class="px-2.5 py-1 rounded-lg font-mono-ec text-xs font-bold ' + (agent.stress >= 70 ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40' : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40') + '">' + (isEn ? 'Stress ' : 'Stres ') + agent.stress + '/100</span></div>' +
      '<div class="mt-3 p-3 rounded-xl bg-[#070B14]/70 border border-[#D4AF37]/30 text-xs text-slate-200 leading-relaxed">' + agent.quote + '</div>' +
      '<div class="grid grid-cols-3 gap-2 mt-3 font-mono-ec text-center">' +
      '<div class="p-2 rounded-lg bg-[#080E1C]/70 border border-slate-700/60"><div class="text-[10px] text-slate-400">' + (isEn ? 'Real Income' : 'Reel Gelir') + '</div><div class="text-sm font-bold text-slate-100">' + agent.realIncome + '</div><div class="text-[10px] ' + (agent.incPct >= 0 ? 'text-emerald-400' : 'text-rose-400') + '">' + (agent.incPct >= 0 ? '+' : '') + agent.incPct + '%</div></div>' +
      '<div class="p-2 rounded-lg bg-[#080E1C]/70 border border-slate-700/60"><div class="text-[10px] text-slate-400">' + (isEn ? 'DSTI / Debt' : 'DSTI / Borç') + '</div><div class="text-sm font-bold text-amber-300">%' + agent.dsti + '</div><div class="text-[10px] text-slate-400">B:' + agent.debtStock + '</div></div>' +
      '<div class="p-2 rounded-lg bg-[#080E1C]/70 border border-slate-700/60"><div class="text-[10px] text-slate-400">' + (isEn ? 'Policy Trust' : 'Politika Güveni') + '</div><div class="text-sm font-bold text-[#58A6FF]">' + agent.trust + '/100</div><div class="text-[10px] text-slate-400">W:' + agent.liquidWealth + '</div></div>' +
      '</div>' +
      '<div class="mt-3 text-[11px] text-slate-300"><strong class="text-[#F1D592]">' + (isEn ? 'Primary Policy Channel: ' : 'Ana Aktarım Kanalı: ') + '</strong>' + (isEn ? agent.driverEn : agent.driverTr) + '</div>' +
      '<div class="mt-3"><div class="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">' + (isEn ? 'Balance-Sheet History' : 'Son Çeyrekler Bilanço Hafızası') + '</div>' + traceHtml + '</div>';

    modal.classList.remove('hidden');
  }

  function syncOpenAgentXrayModal(app) {
    if (!_openXrayAgentCode || !app || !Array.isArray(app.latestAgents)) return;
    var modal = document.getElementById('agent-xray-modal');
    if (!modal || modal.classList.contains('hidden')) return;
    var found = app.latestAgents.find(function (a) { return a && (a.code === _openXrayAgentCode || a.id === _openXrayAgentCode); });
    if (found) openAgentXrayModal(found, app.lang);
  }

  // Faz 7: Redesigned Tab 3 "Hanehalkı ve Sektörler" Matrix + NPL/CAR/Flow (i) Popovers
  function renderPersonas(app, customAgents) {
    var list = document.getElementById('cockpit-personas-list');
    var bankBox = document.getElementById('cockpit-banking-card');
    if (!list) return;
    var isEn = app.lang === 'en';
    var prevState = app.history.length > 1 ? app.history[app.history.length - 2].state : app.currentState;
    var prevPolicy = app.history.length > 1 ? app.history[app.history.length - 2].policy : app.policy;
    var personas = customAgents || root.EconChessAgents.getTenAgentReactions(app.households, app.currentState, prevState, app.policy, prevPolicy, app.lang, app.lastGuidanceResult);
    latestAgents = personas;
    app.latestAgents = personas;

    var SERIOUS_SVGS = {
      A01: '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
      A02: '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>',
      A03: '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18"/><path d="M5 21V7l8-4v18"/><path d="M19 21V11l-6-4"/><path d="M9 9v.01"/><path d="M9 12v.01"/><path d="M9 15v.01"/></svg>',
      A04: '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>',
      A05: '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="22" x2="21" y2="22"/><line x1="6" y1="18" x2="6" y2="11"/><line x1="10" y1="18" x2="10" y2="11"/><line x1="14" y1="18" x2="14" y2="11"/><line x1="18" y1="18" x2="18" y2="11"/><polygon points="12 2 20 7 4 7"/></svg>',
      A06: '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>',
      A07: '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
      A08: '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>',
      A09: '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><line x1="9" y1="1" x2="9" y2="4"/><line x1="15" y1="1" x2="15" y2="4"/><line x1="9" y1="20" x2="9" y2="23"/><line x1="15" y1="20" x2="15" y2="23"/><line x1="20" y1="9" x2="23" y2="9"/><line x1="20" y1="14" x2="23" y2="14"/><line x1="1" y1="9" x2="4" y2="9"/><line x1="1" y1="14" x2="4" y2="14"/></svg>',
      A10: '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>',
      A11: '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
      A12: '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><polygon points="6 3 18 3 22 9 12 22 2 9 6 3"/><line x1="2" y1="9" x2="22" y2="9"/><polyline points="12 22 8 9 12 3 16 9 12 22"/></svg>'
    };

    list.innerHTML = personas.map(function (p, idx) {
      var heatGrad = p.stress >= 72
        ? 'linear-gradient(90deg, #F59E0B 0%, #EF4444 100%)'
        : (p.stress >= 46 ? 'linear-gradient(90deg, #38BDF8 0%, #F59E0B 100%)' : 'linear-gradient(90deg, #10B981 0%, #38BDF8 100%)');
      var sTxt = p.stress >= 72 ? 'text-rose-400' : (p.stress >= 46 ? 'text-amber-300' : 'text-emerald-400');
      var badgeCls = p.stress >= 72 ? 'border-rose-500/40 bg-rose-500/14 text-rose-200' : (p.stress >= 46 ? 'border-amber-400/40 bg-amber-400/14 text-amber-200' : 'border-emerald-500/38 bg-emerald-500/14 text-emerald-200');
      var moodLbl = p.stress >= 72
        ? (isEn ? 'High Pressure' : 'Yüksek Baskı')
        : (p.stress >= 46 ? (isEn ? 'Cautious' : 'Temkinli') : (isEn ? 'Stable' : 'Dengeli'));
      var trustVal = Math.round(p.trust !== undefined ? p.trust : 65);
      var trustCls = trustVal >= 68 ? 'text-emerald-300 border-emerald-500/35 bg-emerald-500/10' : (trustVal >= 45 ? 'text-amber-200 border-amber-400/35 bg-amber-500/10' : 'text-rose-300 border-rose-500/40 bg-rose-500/12');
      var regKey = p.expectationRegime || (trustVal >= 68 ? 'rational' : (trustVal >= 45 ? 'mixed' : 'adaptive'));
      var regTag = regKey === 'rational' ? (isEn ? 'Rational' : 'Rasyonel') : (regKey === 'mixed' ? (isEn ? 'Mixed' : 'Karma') : (isEn ? 'Adaptive' : 'Uyarlayıcı'));
      var svgIcon = SERIOUS_SVGS[p.code] || SERIOUS_SVGS.A01;
      var iconHtml = '<div class="ec-inst-icon w-10 h-10 rounded-xl flex items-center justify-center shrink-0">' + svgIcon + '</div>';

      return (
        '<div data-agent-idx="' + idx + '" class="ec-sector-card w-full min-w-0 max-w-full overflow-hidden p-4 space-y-2.5">' +
        '<div class="flex flex-wrap items-start justify-between gap-2 min-w-0">' +
        '<div class="flex items-center gap-3 min-w-0 max-w-full">' +
        iconHtml +
        '<div class="min-w-0">' +
        '<div class="text-[13px] font-bold text-[#F5DC9B] leading-snug">' + (isEn ? p.roleEn : p.roleTr) + '</div>' +
        '<div class="ec-sector-sub text-[11px] font-medium text-slate-300">' + (isEn ? p.sectorEn : p.sectorTr) + ' • <span class="' + sTxt + ' font-semibold">' + moodLbl + '</span>' + (p.cohortCount ? (' <span class="text-[10px] font-mono-ec text-slate-400">(' + p.cohortCount + (isEn ? ' agents' : ' ajan') + (p.representedPopM ? (' • ~' + p.representedPopM + 'M') : '') + ')</span>') : '') + '</div>' +
        '</div>' +
        '</div>' +
        '<div class="flex flex-wrap items-center gap-1.5 min-w-0 max-w-full">' +
        '<span class="text-[10px] font-mono-ec px-2 py-0.5 rounded-lg border max-w-full whitespace-normal break-words leading-tight ' + trustCls + '">' + (isEn ? 'Trust ' : 'Güven ') + trustVal + ' • ' + regTag + '</span>' +
        '<span class="text-[10px] font-mono-ec px-2 py-0.5 rounded-lg border max-w-full whitespace-normal break-words leading-tight ' + badgeCls + '">' + p.metricLabel + ': ' + p.metricVal + '</span>' +
        '</div>' +
        '</div>' +
        '<p class="text-[12.5px] text-slate-100 leading-relaxed pl-0.5">' + p.quote + '</p>' +
        ((p.basketImpactTr || p.basketImpactEn) ? ('<div data-agent-basket="' + idx + '" class="ec-subcard rounded-lg px-2.5 py-1.5 text-[10.5px] text-slate-200 leading-snug break-words"><span class="font-semibold text-amber-300">' + (isEn ? 'Real Basket Impact: ' : 'Somut Sepet Etkisi: ') + '</span>' + (isEn ? p.basketImpactEn : p.basketImpactTr) + '</div>') : '') +
        '<div class="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 pt-1.5 border-t border-slate-700/40">' +
        '<span class="text-[10.5px] text-slate-400 leading-snug">' + (isEn ? 'Channel: ' : 'Etki Kanalı: ') + '<span class="text-slate-200 font-medium">' + (isEn ? p.driverEn : p.driverTr) + '</span></span>' +
        '<span class="text-[10.5px] font-mono-ec text-[#67E8F9] shrink-0 font-semibold ml-auto">' + (isEn ? 'Balance Sheet & Trace >' : 'Bilanço & Detay >') + '</span>' +
        '</div>' +
        '<div class="flex items-center gap-2.5">' +
        '<div class="ec-heat-track flex-1"><div class="ec-heat-fill" style="width:' + p.stress + '%;background:' + heatGrad + '"></div></div>' +
        '<span class="text-[10px] font-mono-ec font-bold shrink-0 ' + sTxt + '">' + (isEn ? 'Stress ' : 'Stres ') + p.stress + '/100</span>' +
        '</div></div>'
      );
    }).join('');

    list.querySelectorAll('[data-agent-idx]').forEach(function (card) {
      card.addEventListener('click', function () {
        var i = parseInt(card.getAttribute('data-agent-idx'), 10);
        openAgentXrayModal(latestAgents[i], app.lang);
      });
    });

    if (bankBox) {
      var s = app.currentState;
      bankBox.innerHTML =
        '<div class="text-[10px] font-bold text-[#F1D592] uppercase tracking-wider mb-1.5">' + (isEn ? 'Banking & Capital Flows' : 'Bankacılık ve Sermaye Akımları') + '</div>' +
        '<div class="grid grid-cols-2 gap-1.5 text-center font-mono-ec">' +
        '<div class="rounded-lg bg-[#070B14]/65 border border-slate-700/60 py-1.5 px-2">' +
        '<div class="flex items-center justify-center gap-1 text-[9.5px] text-slate-300 font-sans"><span>' + (isEn ? 'Net Interest Margin' : 'Net Faiz Marjı') + '</span><button type="button" class="ec-info-btn !w-3.5 !h-3.5 !text-[9px]" data-info-key="nim" aria-label="NIM Info">i</button></div>' +
        '<div class="text-[12px] font-bold text-emerald-400 mt-0.5">' + fmtPct(s.nim, isEn, false) + '</div></div>' +
        '<div class="rounded-lg bg-[#070B14]/65 border border-slate-700/60 py-1.5 px-2">' +
        '<div class="flex items-center justify-center gap-1 text-[9.5px] text-slate-300 font-sans"><span>' + (isEn ? 'Non-Perf. Loans' : 'Takipteki Kredi') + '</span><button type="button" class="ec-info-btn !w-3.5 !h-3.5 !text-[9px]" data-info-key="npl" aria-label="NPL Info">i</button></div>' +
        '<div class="text-[12px] font-bold ' + (s.npl > 6 ? 'text-rose-400' : 'text-amber-300') + ' mt-0.5">' + fmtPct(s.npl, isEn, false) + '</div></div>' +
        '<div class="rounded-lg bg-[#070B14]/65 border border-slate-700/60 py-1.5 px-2">' +
        '<div class="flex items-center justify-center gap-1 text-[9.5px] text-slate-300 font-sans"><span>' + (isEn ? 'Capital Adequacy' : 'Sermaye Yeterliliği') + '</span><button type="button" class="ec-info-btn !w-3.5 !h-3.5 !text-[9px]" data-info-key="car" aria-label="CAR Info">i</button></div>' +
        '<div class="text-[12px] font-bold text-[#58A6FF] mt-0.5">' + fmtPct(s.car, isEn, false) + '</div></div>' +
        '<div class="rounded-lg bg-[#070B14]/65 border border-slate-700/60 py-1.5 px-2">' +
        '<div class="flex items-center justify-center gap-1 text-[9.5px] text-slate-300 font-sans"><span>' + (isEn ? 'Capital Flow' : 'Sermaye Akımı') + '</span><button type="button" class="ec-info-btn !w-3.5 !h-3.5 !text-[9px]" data-info-key="capitalFlow" aria-label="Capital Flow Info">i</button></div>' +
        '<div class="text-[12px] font-bold ' + (s.capitalFlow >= 0 ? 'text-emerald-400' : 'text-rose-400') + ' mt-0.5">' + (s.capitalFlow >= 0 ? '+' : '') + Number(s.capitalFlow).toFixed(1) + '</div></div>' +
        '<div id="cockpit-bank-duration-fx" class="col-span-2 grid grid-cols-2 gap-1.5 mt-0.5">' +
        '<div class="rounded-lg ec-subcard py-1.5 px-2 min-w-0">' +
        '<div class="text-[9px] text-slate-400 font-sans truncate">' + (isEn ? 'Bond Duration Risk' : 'Tahvil Faiz Riski') + '</div>' +
        '<div class="text-[11px] font-bold ' + (Number(s.bondDurationRisk || 0) >= 1.0 ? 'text-rose-400' : (Number(s.bondDurationRisk || 0) >= 0.35 ? 'text-amber-300' : 'text-emerald-400')) + '">-' + Number(s.bondDurationRisk || 0).toFixed(2) + (isEn ? 'pp' : 'p') + '</div></div>' +
        '<div class="rounded-lg ec-subcard py-1.5 px-2 min-w-0">' +
        '<div class="text-[9px] text-slate-400 font-sans truncate">' + (isEn ? 'FX Mismatch' : 'Kur Uyumsuzluğu') + '</div>' +
        '<div class="text-[11px] font-bold ' + (Number(s.fxOpenPosition || 0) >= 0.8 ? 'text-rose-400' : (Number(s.fxOpenPosition || 0) >= 0.25 ? 'text-amber-300' : 'text-emerald-400')) + '">-' + Number(s.fxOpenPosition || 0).toFixed(2) + (isEn ? 'pp' : 'p') + '</div></div>' +
        '<div class="rounded-lg ec-subcard py-1.5 px-2 min-w-0">' +
        '<div class="text-[9px] text-slate-400 font-sans truncate">' + (isEn ? 'Dollarization (E7)' : 'Dolarizasyon (E7)') + '</div>' +
        '<div class="text-[11px] font-bold text-amber-300">' + fmtPct(Number(s.dollarizationRate !== undefined ? s.dollarizationRate : 0.25) * 100, isEn, false) + '</div></div>' +
        '<div class="rounded-lg ec-subcard py-1.5 px-2 min-w-0">' +
        '<div class="text-[9px] text-slate-400 font-sans truncate">' + (isEn ? 'Precautionary Sav.' : 'İhtiyati Tasarruf') + '</div>' +
        '<div class="text-[11px] font-bold text-sky-300">' + fmtPct(Number(s.precautionarySaving !== undefined ? s.precautionarySaving : 0.12) * 100, isEn, false) + '</div></div>' +
        '</div>' +
        (function () {
          var hh = app && app.households ? app.households : null;
          var trIdx = Math.round(s.trustIndex !== undefined ? s.trustIndex : (s.credibility || 65));
          var liveDual = (hh && hh.cohortSummaries && hh.agents && root.EconChessAgents && root.EconChessAgents.computeDualTrust)
            ? root.EconChessAgents.computeDualTrust(hh.cohortSummaries, hh.agents) : null;
          var socialTr = Math.round(s.socialTrust !== undefined ? s.socialTrust : ((hh && hh.socialTrust !== undefined) ? hh.socialTrust : (liveDual ? liveDual.socialTrust : trIdx)));
          var marketTr = Math.round(s.marketTrust !== undefined ? s.marketTrust : ((hh && hh.marketTrust !== undefined) ? hh.marketTrust : (liveDual ? liveDual.marketTrust : trIdx)));
          var spread = Number((Number(s.commercialLoanRate || 0) - Number(s.policyRate || 0))).toFixed(1);
          var broken = !!s.transmissionBroken || trIdx < 45;
          var expanded = !!(app && app._trustExpanded);
          var trColor = trIdx >= 68 ? 'text-emerald-300' : (trIdx >= 45 ? 'text-amber-300' : 'text-rose-400');
          var socColor = socialTr >= 68 ? 'text-emerald-300' : (socialTr >= 45 ? 'text-amber-300' : 'text-rose-400');
          var mktColor = marketTr >= 68 ? 'text-emerald-300' : (marketTr >= 45 ? 'text-amber-300' : 'text-rose-400');
          var socBar = socialTr >= 68 ? '#10B981' : (socialTr >= 45 ? '#F59E0B' : '#EF4444');
          var mktBar = marketTr >= 68 ? '#10B981' : (marketTr >= 45 ? '#F59E0B' : '#EF4444');

          return '<div class="col-span-2 rounded-xl bg-white/5 border ' + (broken ? 'border-rose-500/55' : 'border-slate-600/50') + ' py-2.5 px-3 text-left space-y-1.5">' +
            '<div class="flex items-center justify-between gap-2 text-[11px] font-sans">' +
            '<span class="flex items-center gap-1.5 font-semibold text-slate-200">' + (isEn ? 'Trust Index' : 'Güven Endeksi') + '<button type="button" class="ec-info-btn !w-4 !h-4 !text-[9.5px]" data-info-key="trustRegime" aria-label="Trust Index Info">i</button></span>' +
            '<div class="flex items-center gap-1.5">' +
            '<span class="font-mono-ec text-[11.5px] font-bold ' + trColor + '">' + trIdx + '/100</span>' +
            '<button type="button" id="btn-toggle-trust-split" aria-expanded="' + (expanded ? 'true' : 'false') + '" title="' + (isEn ? 'Show Social & Market Trust breakdown' : 'Toplumsal ve Piyasa Güveni kırılımını göster') + '" class="inline-flex items-center justify-center w-5 h-5 rounded-md border border-slate-600/70 bg-slate-800/70 hover:bg-slate-700/80 text-slate-200 transition-transform duration-200 ' + (expanded ? 'rotate-180' : '') + '">' +
            '<svg class="w-3 h-3" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true"><path d="M2.2 4.1L6 8.3l3.8-4.2H2.2z"/></svg></button></div></div>' +
            '<div id="trust-split-drawer" class="' + (expanded ? '' : 'hidden ') + 'pt-1.5 pb-1 space-y-2 border-t border-slate-700/40">' +
            '<div class="space-y-1">' +
            '<div class="flex items-center justify-between text-[10.5px] font-sans">' +
            '<span class="text-slate-200 font-medium">' + (isEn ? 'Social Trust' : 'Toplumsal Güven') + ' <span class="text-[9.5px] text-slate-400">(' + (isEn ? 'population-weighted' : 'nüfus ağırlıklı') + ')</span></span>' +
            '<span class="font-mono-ec font-bold ' + socColor + '">' + socialTr + '/100</span></div>' +
            '<div class="w-full h-1.5 rounded-full bg-slate-800/90 overflow-hidden"><div class="h-full rounded-full transition-all duration-300" style="width:' + socialTr + '%;background:' + socBar + '"></div></div></div>' +
            '<div class="space-y-1">' +
            '<div class="flex items-center justify-between text-[10.5px] font-sans">' +
            '<span class="text-slate-200 font-medium">' + (isEn ? 'Market Trust' : 'Piyasa Güveni') + ' <span class="text-[9.5px] text-slate-400">(' + (isEn ? 'capital & banks' : 'sermaye & banka') + ')</span></span>' +
            '<span class="font-mono-ec font-bold ' + mktColor + '">' + marketTr + '/100</span></div>' +
            '<div class="w-full h-1.5 rounded-full bg-slate-800/90 overflow-hidden"><div class="h-full rounded-full transition-all duration-300" style="width:' + marketTr + '%;background:' + mktBar + '"></div></div></div>' +
            '</div>' +
            '<div class="flex items-center justify-between gap-2 text-[10.5px] font-sans pt-1 border-t border-slate-700/40">' +
            '<span class="flex items-center gap-1.5 text-slate-300">' + (isEn ? 'Policy-to-Loan Spread' : 'Politika – Kredi Faizi Makası') + '<button type="button" class="ec-info-btn !w-3.5 !h-3.5 !text-[9px]" data-info-key="rateSpread" aria-label="Spread Info">i</button></span>' +
            '<span class="font-mono-ec font-bold ' + (broken ? 'text-rose-400' : 'text-[#67E8F9]') + '">+' + spread + (isEn ? ' pp' : ' puan') + (broken ? (isEn ? ' (WEAK)' : ' (ZAYIF AKTARIM)') : '') + '</span></div></div>';
        })() +
        '</div>';
      var tBtn = bankBox.querySelector('#btn-toggle-trust-split');
      var tDrawer = bankBox.querySelector('#trust-split-drawer');
      if (tBtn && tDrawer) {
        tBtn.addEventListener('click', function () {
          app._trustExpanded = !app._trustExpanded;
          tDrawer.classList.toggle('hidden', !app._trustExpanded);
          tBtn.classList.toggle('rotate-180', !!app._trustExpanded);
          tBtn.setAttribute('aria-expanded', app._trustExpanded ? 'true' : 'false');
        });
      }
    }
  }

  function renderTaylorRulePanel(app) {
    var box = document.getElementById('taylor-rule-panel');
    if (!box || !app || !app.currentState || !app.policy) return;
    var isEn = app.lang === 'en';
    var st = app.currentState;
    if (!app.taylorPrefs) {
      var q0Pi = (app.history && app.history[0] && app.history[0].state) ? Number(app.history[0].state.inflation || 5) : Number(st.inflation || 5);
      app.taylorPrefs = {
        rStar: 2.0,
        piStar: q0Pi >= 10 ? 5.0 : 2.0,
        mode: 'inertial',
        expanded: false
      };
    }
    var tp = app.taylorPrefs;
    var pi = Number(st.inflation || 0);
    var gap = Number(st.outputGap || 0);
    var prevRate = Number(st.policyRate || app.policy.policyRate || 0);
    var curRate = Number(app.policy.policyRate || 0);

    var iStd = Math.max(0, Math.min(65, tp.rStar + pi + 0.5 * (pi - tp.piStar) + 0.5 * gap));
    var iInert = Math.max(0, Math.min(65, 0.7 * prevRate + 0.3 * iStd));
    var prescribed = tp.mode === 'inertial' ? iInert : iStd;
    var diff = curRate - prescribed;

    var devLabel, devCls;
    if (Math.abs(diff) <= 1.0) {
      devLabel = isEn ? 'Rule-Aligned' : 'Kurala Uyumlu';
      devCls = 'text-emerald-400 border-emerald-500/40 bg-emerald-500/12';
    } else if (diff > 1.0) {
      devLabel = '+' + diff.toFixed(1) + (isEn ? 'pp Above Rule (Tight)' : 'p Kural Üstü (Sıkı)');
      devCls = 'text-[#67E8F9] border-cyan-400/40 bg-cyan-500/12';
    } else {
      devLabel = diff.toFixed(1) + (isEn ? 'pp Below Rule (Loose)' : 'p Kural Altı (Gevşek)');
      devCls = 'text-amber-300 border-amber-400/40 bg-amber-500/12';
    }

    box.innerHTML =
      '<div class="flex items-center justify-between gap-2">' +
      '<div class="min-w-0">' +
      '<div class="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#F5DC9B]"><span>' + (isEn ? 'Taylor Rule Benchmark' : 'Taylor Kuralı Kıyaslaması') + '</span><button type="button" class="ec-info-btn !w-3.5 !h-3.5 !text-[9px]" data-info-key="taylorRule" aria-label="Taylor Rule Info">i</button></div>' +
      '<div class="text-[11px] font-mono-ec text-slate-200 mt-0.5">' +
      (isEn ? 'Rule: ' : 'Reçete: ') + '<b class="text-[#F5DC9B]">' + (isEn ? (prescribed.toFixed(1) + '%') : ('%' + prescribed.toFixed(1))) + '</b>' +
      ' <span class="text-slate-400">|</span> ' +
      (isEn ? 'Yours: ' : 'Seçili: ') + '<b>' + (isEn ? (curRate.toFixed(1) + '%') : ('%' + curRate.toFixed(1))) + '</b>' +
      '</div></div>' +
      '<div class="flex items-center gap-1.5 shrink-0">' +
      '<span class="px-2 py-0.5 rounded-lg border text-[9.5px] font-mono-ec font-semibold ' + devCls + '">' + devLabel + '</span>' +
      '<button type="button" id="btn-taylor-expand" class="px-1.5 py-0.5 rounded border border-slate-700/70 text-[10px] text-slate-300 hover:text-white">' + (tp.expanded ? '▲' : '▼') + '</button>' +
      '</div></div>' +
      (tp.expanded ? (
        '<div class="pt-2 border-t border-slate-700/50 space-y-2 text-[10.5px]">' +
        '<div class="text-[10px] text-slate-400 leading-snug">' + (isEn ? 'Smoothed Taylor benchmark (gradual rate adjustment, ρ=0.7).' : 'Yumuşatılmış Taylor referansı (ani faiz şokundan kaçınan kademeli kural).') + '</div>' +
        '<div class="grid grid-cols-2 gap-2 font-mono-ec">' +
        '<label class="block"><span class="text-[9.5px] text-slate-400 font-sans">' + (isEn ? 'Inflation Target (π*)' : 'Enflasyon Hedefi (π*)') + ': %' + tp.piStar.toFixed(1) + '</span>' +
        '<input type="range" id="taylor-pistar-inp" min="1" max="15" step="0.5" value="' + tp.piStar + '" class="w-full accent-[#D4AF37]"></label>' +
        '<label class="block"><span class="text-[9.5px] text-slate-400 font-sans">' + (isEn ? 'Neutral Real Rate (r*)' : 'Doğal Reel Faiz (r*)') + ': %' + tp.rStar.toFixed(1) + '</span>' +
        '<input type="range" id="taylor-rstar-inp" min="0" max="5" step="0.25" value="' + tp.rStar + '" class="w-full accent-[#D4AF37]"></label>' +
        '</div>' +
        '<div class="flex items-center gap-1.5">' +
        '<button type="button" id="btn-apply-taylor-rate" class="flex-1 py-1.5 px-2.5 rounded-lg border border-[#D4AF37]/55 bg-[#D4AF37]/15 text-[#F5DC9B] text-[10.5px] font-bold hover:bg-[#D4AF37]/25">' +
        (isEn ? ('Apply Taylor Rate (' + prescribed.toFixed(1) + '%)') : ('Taylor Reçetesini Uygula (%' + prescribed.toFixed(1) + ')')) +
        '</button>' +
        '<button type="button" class="ec-info-btn !w-5 !h-5 !text-[10px] shrink-0" data-info-key="taylorApply" aria-label="Apply Taylor Info">i</button>' +
        '</div></div>'
      ) : '');

    var expBtn = document.getElementById('btn-taylor-expand');
    if (expBtn) expBtn.onclick = function () { tp.expanded = !tp.expanded; renderTaylorRulePanel(app); };
    box.querySelectorAll('[data-taylor-mode]').forEach(function (b) {
      b.onclick = function () { tp.mode = b.getAttribute('data-taylor-mode'); renderTaylorRulePanel(app); };
    });
    var piInp = document.getElementById('taylor-pistar-inp');
    if (piInp) piInp.oninput = function () { tp.piStar = Number(piInp.value); renderTaylorRulePanel(app); };
    var rInp = document.getElementById('taylor-rstar-inp');
    if (rInp) rInp.oninput = function () { tp.rStar = Number(rInp.value); renderTaylorRulePanel(app); };
    var applyBtn = document.getElementById('btn-apply-taylor-rate');
    if (applyBtn) {
      applyBtn.onclick = function () {
        var rounded = Math.round(prescribed * 4) / 4;
        app.policy.policyRate = Math.max(0, Math.min(65, rounded));
        renderPolicyLevers(app);
        renderTaylorRulePanel(app);
        updateCockpitCharts(app);
      };
    }
  }

  function renderCounterfactualRibbon(app) {
    var rib = document.getElementById('counterfactual-delta-ribbon');
    if (!rib) return;
    if (!app.baselineHistory || app.baselineHistory.length <= 1 || !app.currentState) {
      rib.classList.add('hidden');
      return;
    }
    var isEn = app.lang === 'en';
    var cur = app.currentState;
    var base = app.baselineHistory[app.baselineHistory.length - 1].state;
    var dPi = Number(cur.inflation || 0) - Number(base.inflation || 0);
    var dG = Number(cur.gdpGrowth || 0) - Number(base.gdpGrowth || 0);
    var dU = Number(cur.unemployment || 0) - Number(base.unemployment || 0);
    var dDebt = Number(cur.debtGdp || 0) - Number(base.debtGdp || 0);

    function chip(lbl, val, lowerBetter) {
      var sgn = val > 0.04 ? '+' : '';
      var good = lowerBetter ? val < -0.05 : val > 0.05;
      var bad = lowerBetter ? val > 0.05 : val < -0.05;
      var cls = good ? 'text-emerald-400' : (bad ? 'text-rose-400' : 'text-slate-300');
      return '<span class="font-mono-ec"><span class="text-slate-400 font-sans">' + lbl + ': </span><b class="' + cls + '">' + sgn + val.toFixed(1) + (isEn ? 'pp' : 'p') + '</b></span>';
    }

    rib.innerHTML =
      '<span class="font-semibold text-[#F5DC9B] uppercase tracking-wider text-[10px]">' +
      (isEn ? 'Counterfactual Net Policy Effect (vs. No-Action Baseline)' : 'Karşı-Olgusal Net Politika Etkisi (Müdahalesiz Baz Patikaya Göre)') +
      '</span>' +
      '<div class="flex flex-wrap items-center gap-3">' +
      chip(isEn ? 'ΔCPI' : 'ΔEnflasyon', dPi, true) +
      chip(isEn ? 'ΔGDP' : 'ΔBüyüme', dG, false) +
      chip(isEn ? 'ΔUnemp' : 'Δİşsizlik', dU, true) +
      chip(isEn ? 'ΔDebt/GDP' : 'ΔBorç/GSYH', dDebt, true) +
      '</div>';
    rib.classList.remove('hidden');
  }

  var advDetailsBound = false;
  function renderQuintilePanel(app) {
    var box = document.getElementById('quintile-impact-panel');
    if (!box || !app.households || !app.households.agents || !app.households.agents.length) return;
    var isEn = app.lang === 'en';
    var sorted = app.households.agents.slice().sort(function (a, b) { return a.realIncome - b.realIncome; });
    var totalReal = sorted.reduce(function (s, a) { return s + Math.max(0.1, a.realIncome); }, 0) || 1;

    var labels = isEn
      ? ['Q1 • Poorest 20%', 'Q2 • Lower-Mid 20%', 'Q3 • Middle 20%', 'Q4 • Upper-Mid 20%', 'Q5 • Richest 20%']
      : ['1. Dilim • En Alt %20', '2. Dilim • Alt-Orta %20', '3. Dilim • Orta %20', '4. Dilim • Üst-Orta %20', '5. Dilim • En Üst %20'];
    var colors = ['#EF4444', '#F59E0B', '#38BDF8', '#10B981', '#D4AF37'];

    var n = sorted.length;
    var quintiles = [];
    for (var q = 0; q < 5; q++) {
      var qStart = Math.floor((q * n) / 5);
      var qEnd = Math.floor(((q + 1) * n) / 5);
      var slice = sorted.slice(qStart, Math.max(qStart + 1, qEnd));
      var sumReal = slice.reduce(function (s, a) { return s + a.realIncome; }, 0);
      var sumBase = slice.reduce(function (s, a) { return s + (a.baseIncome || a.realIncome); }, 0) || 1;
      var avgFood = slice.reduce(function (s, a) { return s + (a.mutfakEnflasyonu || 0); }, 0) / (slice.length || 1);
      var sharePct = (sumReal / totalReal) * 100;
      var ppDelta = ((sumReal / sumBase) - 1) * 100;
      quintiles.push({ label: labels[q], color: colors[q], sharePct: sharePct, ppDelta: ppDelta, avgFood: avgFood });
    }

    // Palma Ratio: Top 10% richest households / Bottom 40% poorest households (works for N=1000 or legacy N=20)
    var top10Start = Math.min(n - 1, Math.floor(n * 0.9));
    var bot40End = Math.max(1, Math.floor(n * 0.4));
    var top10 = sorted.slice(top10Start).reduce(function (s, a) { return s + a.realIncome; }, 0);
    var bot40 = sorted.slice(0, bot40End).reduce(function (s, a) { return s + a.realIncome; }, 0) || 1;
    var palma = top10 / bot40;
    var p80p20 = quintiles[4].sharePct / Math.max(0.1, quintiles[0].sharePct);

    var summaryRow =
      '<div class="rounded-lg bg-white/5 border border-slate-700/50 px-3 py-2 text-[10.5px] text-slate-300 leading-snug mb-2">' +
      (isEn
        ? '<strong>How to read this:</strong> The closer the Lorenz curve is to the diagonal line, the fairer income distribution is. <strong>Palma</strong> compares the richest 10% to the poorest 40%.'
        : '<strong>Nasıl okunur?</strong> Lorenz eğrisi çapraz çizgiye ne kadar yakınsa gelir dağılımı o kadar adildir. <strong>Palma Oranı</strong>, en zengin %10’un gelirinin en yoksul %40’ın gelirine kaç katı olduğunu gösterir.') +
      '</div>' +
      '<div class="grid grid-cols-3 gap-2 text-center font-mono-ec">' +
      '<div class="rounded-lg bg-white/5 border border-slate-700/55 py-2 px-2">' +
      '<div class="flex items-center justify-center gap-1 text-[9.5px] text-slate-300 font-sans"><span>' + (isEn ? 'Gini Index' : 'Gini Katsayısı') + '</span><button type="button" class="ec-info-btn !w-3.5 !h-3.5 !text-[9px]" data-info-key="gini" aria-label="Gini Info">i</button></div>' +
      '<div class="text-[12.5px] font-bold text-slate-100 mt-0.5">' + Number(app.households.gini || 0).toFixed(3) + '</div></div>' +
      '<div class="rounded-lg bg-white/5 border border-slate-700/55 py-2 px-2">' +
      '<div class="flex items-center justify-center gap-1 text-[9.5px] text-slate-300 font-sans"><span>' + (isEn ? 'Palma Ratio' : 'Palma Oranı') + '</span><button type="button" class="ec-info-btn !w-3.5 !h-3.5 !text-[9px]" data-info-key="palmaRatio" aria-label="Palma Info">i</button></div>' +
      '<div class="text-[12.5px] font-bold ' + (palma > 2.0 ? 'text-rose-400' : 'text-[#67E8F9]') + ' mt-0.5">' + palma.toFixed(2) + 'x</div></div>' +
      '<div class="rounded-lg bg-white/5 border border-slate-700/55 py-2 px-2">' +
      '<div class="text-[9.5px] text-slate-300 font-sans">' + (isEn ? 'Top 20% / Bot 20%' : 'En Zengin / En Yoksul %20') + '</div>' +
      '<div class="text-[12.5px] font-bold text-slate-100 mt-0.5">' + p80p20.toFixed(1) + 'x</div></div>' +
      '</div>';

    var bars = quintiles.map(function (item) {
      var dSign = item.ppDelta > 0.05 ? '+' : '';
      var dCls = item.ppDelta >= 0.1 ? 'text-emerald-400' : (item.ppDelta <= -0.1 ? 'text-rose-400' : 'text-slate-300');
      var wPct = Math.min(100, Math.max(6, item.sharePct * 1.8));
      return (
        '<div class="space-y-0.5">' +
        '<div class="flex items-center justify-between text-[10px]">' +
        '<span class="text-slate-200 font-medium">' + item.label + '</span>' +
        '<span class="font-mono-ec text-slate-300">' +
        (isEn ? 'Share ' : 'Pay ') + '<b>%' + item.sharePct.toFixed(1) + '</b>' +
        ' • <span class="' + dCls + '">' + (isEn ? 'Real ' : 'Alım Gücü ') + dSign + item.ppDelta.toFixed(1) + '%</span>' +
        '</span></div>' +
        '<div class="w-full h-2 rounded-full bg-slate-800/75 overflow-hidden">' +
        '<div class="h-full rounded-full transition-all duration-300" style="width:' + wPct.toFixed(1) + '%;background:' + item.color + '"></div>' +
        '</div></div>'
      );
    }).join('');

    box.innerHTML = summaryRow + '<div class="space-y-2 pt-1">' + bars + '</div>';
  }

  function getOrInitEChart(key, elId) {
    if (typeof root.echarts === 'undefined') return null;
    var el = document.getElementById(elId);
    if (!el) return null;
    if (echartsMap[key] && !echartsMap[key].isDisposed()) return echartsMap[key];
    echartsMap[key] = root.echarts.init(el, null, { renderer: 'canvas' });
    return echartsMap[key];
  }

  function resizeAllECharts() {
    Object.keys(echartsMap).forEach(function (k) {
      if (echartsMap[k] && !echartsMap[k].isDisposed()) {
        try { echartsMap[k].resize(); } catch (e) {}
      }
    });
  }

  function isLightThemeActive() {
    return !!(typeof document !== 'undefined' && document.documentElement && document.documentElement.classList.contains('ec-theme-light'));
  }

  function getChartPalette() {
    var light = isLightThemeActive();
    return light ? {
      bg: '#FCF9F2',
      frameBorder: '#94A3B8',
      axisInk: '#1E293B',
      mutedInk: '#475569',
      gridColor: 'rgba(100,116,139,0.20)',
      tooltipBg: 'rgba(252,249,242,0.97)',
      tooltipBorder: '#855B14',
      tooltipText: '#0F172A',
      red: '#C81E1E',
      gold: '#9A6B19',
      blue: '#1D4ED8',
      emerald: '#047857',
      purple: '#6D28D9',
      cyan: '#0369A1',
      orange: '#C2410C'
    } : {
      bg: 'transparent',
      frameBorder: 'rgba(148,163,184,0.34)',
      axisInk: '#CBD5E1',
      mutedInk: '#94A3B8',
      gridColor: 'rgba(148,163,184,0.12)',
      tooltipBg: 'rgba(7,12,24,0.96)',
      tooltipBorder: 'rgba(212,175,55,0.6)',
      tooltipText: '#F1F5F9',
      red: '#F43F5E',
      gold: '#F5DC9B',
      blue: '#38BDF8',
      emerald: '#22C55E',
      purple: '#C084FC',
      cyan: '#22D3EE',
      orange: '#FB923C'
    };
  }

  // High-frequency smooth intra-quarter interpolation for academic publication time-series look (78108/78112 style)
  function interpolateAcademicSeries(values, labels, subSteps) {
    var steps = subSteps || 3;
    var outVals = [];
    var outLabels = [];
    var keyIndices = {};
    for (var i = 0; i < values.length; i++) {
      var idx = outVals.length;
      outVals.push(values[i]);
      outLabels.push(labels[i]);
      keyIndices[idx] = true;
      if (i < values.length - 1) {
        var v0 = values[i];
        var v1 = values[i + 1];
        for (var s = 1; s < steps; s++) {
          var t = s / steps;
          var smoothT = t * t * (3 - 2 * t);
          var mid = Number((v0 + (v1 - v0) * smoothT).toFixed(2));
          outVals.push(mid);
          outLabels.push('');
        }
      }
    }
    return { values: outVals, labels: outLabels, keyIndices: keyIndices };
  }

  function baseEChartOpts(labels) {
    var pal = getChartPalette();
    return {
      backgroundColor: pal.bg,
      animationDuration: 360,
      tooltip: {
        trigger: 'axis',
        backgroundColor: pal.tooltipBg,
        borderColor: pal.tooltipBorder,
        borderWidth: 1,
        textStyle: { color: pal.tooltipText, fontSize: 11, fontFamily: 'JetBrains Mono, monospace' }
      },
      legend: {
        type: 'scroll',
        top: 2, left: 'center',
        itemWidth: 14, itemHeight: 7, itemGap: 10,
        pageIconColor: pal.gold, pageTextStyle: { color: pal.mutedInk, fontSize: 9 },
        textStyle: { color: pal.axisInk, fontSize: 10, fontWeight: 500 }
      },
      grid: {
        top: 44, left: 48, right: 48, bottom: 28, containLabel: true,
        show: true, borderColor: pal.frameBorder, borderWidth: 1
      },
      xAxis: {
        type: 'category', data: labels, boundaryGap: false,
        axisLine: { show: true, lineStyle: { color: pal.frameBorder } },
        axisTick: { show: true, alignWithLabel: true, length: 4, lineStyle: { color: pal.frameBorder } },
        splitLine: { show: true, lineStyle: { color: pal.gridColor, type: 'solid' } },
        axisLabel: { color: pal.axisInk, fontSize: 9.5, fontFamily: 'JetBrains Mono, monospace', interval: 'auto', hideOverlap: true }
      },
      yAxis: {
        type: 'value',
        axisLine: { show: true, lineStyle: { color: pal.frameBorder } },
        axisTick: { show: true, length: 4, lineStyle: { color: pal.frameBorder } },
        splitLine: { show: true, lineStyle: { color: pal.gridColor, type: 'solid' } },
        axisLabel: { color: pal.axisInk, fontSize: 9.5, fontFamily: 'JetBrains Mono, monospace' }
      }
    };
  }

  function bindChartViewTabs(app) {
    if (chartTabsBound) return;
    chartTabsBound = true;
    document.querySelectorAll('[data-chart-view]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeChartView = btn.getAttribute('data-chart-view') || 'timeseries';
        syncChartViewVisibility(app);
      });
    });
  }

  function syncChartViewVisibility(app) {
    var gTs = document.getElementById('charts-grid-timeseries');
    var gTh = document.getElementById('charts-grid-theory');
    if (gTs) gTs.classList.toggle('hidden', activeChartView !== 'timeseries');
    if (gTh) gTh.classList.toggle('hidden', activeChartView !== 'theory');
    var hdrTitle = document.querySelector('[data-i18n="charts_title"]');
    if (hdrTitle) {
      var isEnTitle = app && app.lang === 'en';
      hdrTitle.textContent = activeChartView === 'theory'
        ? (isEnTitle ? 'Economic Theory & Equilibrium Charts' : 'İktisat Teorisi ve Denge Grafikleri')
        : (isEnTitle ? 'Academic Macroeconomic Charts' : 'Akademik Makro Grafikler');
    }
    document.querySelectorAll('[data-chart-view]').forEach(function (btn) {
      var on = btn.getAttribute('data-chart-view') === activeChartView;
      btn.className = 'px-2.5 py-1 rounded-lg text-[10.5px] font-semibold border transition-colors ' +
        (on ? 'ec-tab-active bg-slate-800/45 text-white border-slate-300/60' : 'ec-tab-idle bg-[#070E1F]/35 text-slate-300 border-slate-700/55 hover:text-white');
    });
    setTimeout(function () {
      updateCockpitCharts(app);
      resizeAllECharts();
    }, 30);
  }

  function updateTheoryAndGaugeCharts(app) {
    if (typeof root.echarts === 'undefined') return;
    var pal = getChartPalette();
    var isEn = app.lang === 'en';
    var st = app.currentState || {};
    var hist = app.history || [];
    var pre = app.preHistory || [];
    var fullSeries = pre.concat(hist);

    // Sync Theory chart card headings with active language
    var t0 = document.getElementById('chart-theory-0-title');
    var t1 = document.getElementById('chart-theory-1-title');
    var t2 = document.getElementById('chart-theory-2-title');
    var t3 = document.getElementById('chart-theory-3-title');
    var t4 = document.getElementById('chart-theory-4-title');
    if (t0) t0.textContent = isEn ? '1. Live Yield Curve (Term Structure of Interest Rates)' : '1. Canlı Getiri Eğrisi (Yield Curve — Faizlerin Vade Yapısı)';
    if (t1) t1.textContent = isEn ? '2. Live Phillips Curve (Inflation & Unemployment)' : '2. Canlı Phillips Eğrisi (Enflasyon & İşsizlik)';
    if (t2) t2.textContent = isEn ? '3. Live AD–AS & Output Gap Equilibrium' : '3. Canlı AD–AS ve Çıktı Açığı Dengesi';
    if (t3) t3.textContent = isEn ? '4. Banking Soundness & Credibility Dynamics' : '4. Bankacılık Sağlamlığı ve Kredibilite Dinamikleri';
    if (t4) t4.textContent = isEn ? '5. Live Lorenz Curve & Income Inequality (Gini)' : '5. Canlı Lorenz Eğrisi ve Gelir Eşitsizliği (Gini)';

    // 1. LIVE YIELD CURVE (Expectations Hypothesis + Term/CDS Risk Premium, 3M-1Y-2Y-5Y-10Y)
    var ecYc = getOrInitEChart('yieldcurve', 'chart-yield-curve');
    if (ecYc && root.EconChessMath && typeof root.EconChessMath.computeYieldCurve === 'function') {
      var isLightMode = document.documentElement.classList.contains('ec-theme-light');
      var baseHistEntry = hist.length ? hist[0] : null;
      var baseStYc = baseHistEntry ? baseHistEntry.state : (app.initialState || st);
      var basePolYc = baseHistEntry ? baseHistEntry.policy : (app.policy || {});
      var activeHistEntry = (typeof app.inspectedQuarter === 'number' && hist[app.inspectedQuarter]) ? hist[app.inspectedQuarter] : null;
      var activeStYc = activeHistEntry ? activeHistEntry.state : st;
      var activePolYc = activeHistEntry ? activeHistEntry.policy : (app.policy || {});
      var activeQNum = activeHistEntry ? activeHistEntry.quarter : (app.quarter || 0);

      var ycBase = root.EconChessMath.computeYieldCurve(baseStYc, basePolYc);
      var ycCur = root.EconChessMath.computeYieldCurve(activeStYc, activePolYc);
      var xLabels = ycCur.points.map(function (p) { return isEn ? p.labelEn : p.labelTr; });
      var baseVals = ycBase.points.map(function (p) { return p.yield; });
      var curVals = ycCur.points.map(function (p) { return p.yield; });

      var sp10_2 = ycCur.spread10_2Bp;
      var spSign = sp10_2 > 0 ? '+' : '';
      var regLbl, regBadgeCls, curveClr;
      if (ycCur.regime === 'inverted') {
        regLbl = isEn ? 'Inverted Curve • Recession Signal' : 'Ters Getiri Eğrisi • Resesyon Sinyali';
        regBadgeCls = isLightMode
          ? 'bg-rose-50 text-rose-800 border-rose-300'
          : 'bg-rose-500/15 text-rose-300 border-rose-500/45';
        curveClr = pal.red;
      } else if (ycCur.regime === 'flat') {
        regLbl = isEn ? 'Flattening Curve • Transition' : 'Yataylaşan Eğri • Geçiş';
        regBadgeCls = isLightMode
          ? 'bg-amber-50 text-amber-800 border-amber-300'
          : 'bg-amber-500/15 text-amber-300 border-amber-500/45';
        curveClr = pal.gold;
      } else {
        regLbl = isEn ? 'Normal Curve • Positive Term Premium' : 'Normal Eğri • Pozitif Vade Primi';
        regBadgeCls = isLightMode
          ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
          : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/45';
        curveClr = pal.green;
      }
      var spreadBadgeCls = isLightMode
        ? 'bg-slate-100 text-slate-800 border-slate-300'
        : 'bg-slate-800/80 text-slate-200 border-slate-700';

      var metaEl = document.getElementById('yield-curve-meta');
      if (metaEl) {
        metaEl.innerHTML =
          '<span class="px-2 py-0.5 rounded-md border font-semibold ' + spreadBadgeCls + '">10Y–2Y: ' + spSign + sp10_2 + ' bp</span>' +
          '<span class="px-2 py-0.5 rounded-md border font-semibold ' + regBadgeCls + '">' + regLbl + '</span>';
      }

      var allY = baseVals.concat(curVals);
      var yMinYc = Math.max(0, Math.floor(Math.min.apply(null, allY) - 2));
      var yMaxYc = Math.ceil(Math.max.apply(null, allY) + 2.5);
      var curLabel = activeQNum === 0
        ? (isEn ? 'Current (Base)' : 'Güncel (Baz)')
        : (isEn ? ('Current (Q' + activeQNum + ')') : ('Güncel (' + activeQNum + '. Çeyrek)'));

      ecYc.setOption({
        backgroundColor: pal.bg,
        tooltip: {
          trigger: 'axis',
          backgroundColor: pal.tooltipBg,
          borderColor: pal.tooltipBorder,
          textStyle: { color: pal.tooltipText, fontSize: 11 },
          formatter: function (params) {
            if (!params || !params.length) return '';
            var idx = params[0].dataIndex;
            var lbl = xLabels[idx];
            var bV = baseVals[idx];
            var cV = curVals[idx];
            var diffBp = Math.round((cV - bV) * 100);
            var dStr = (diffBp >= 0 ? '+' : '') + diffBp + ' bp';
            return '<div style="font-weight:700;margin-bottom:4px;">' + lbl + '</div>' +
              '<div>' + (isEn ? 'Current' : 'Güncel') + ': <b>' + (isEn ? (cV.toFixed(2) + '%') : ('%' + cV.toFixed(2))) + '</b></div>' +
              '<div>' + (isEn ? 'Baseline (Q0)' : 'Başlangıç (Ç0)') + ': ' + (isEn ? (bV.toFixed(2) + '%') : ('%' + bV.toFixed(2))) + '</div>' +
              '<div style="margin-top:2px;opacity:0.85;">Δ: ' + dStr + '</div>';
          }
        },
        legend: { top: 2, left: 'center', itemGap: 16, textStyle: { color: pal.axisInk, fontSize: 10.5 } },
        grid: { top: 54, left: 52, right: 28, bottom: 36, show: true, borderColor: pal.frameBorder, borderWidth: 1 },
        xAxis: {
          type: 'category',
          boundaryGap: false,
          data: xLabels,
          name: isEn ? 'Maturity' : 'Vade',
          nameLocation: 'middle',
          nameGap: 22,
          nameTextStyle: { color: pal.axisInk, fontSize: 10.5 },
          axisLine: { lineStyle: { color: pal.frameBorder } },
          axisLabel: { color: pal.axisInk, fontSize: 10, fontWeight: 600 }
        },
        yAxis: {
          type: 'value',
          min: yMinYc,
          max: yMaxYc,
          name: isEn ? 'Yield (%)' : 'Getiri (%)',
          nameGap: 12,
          nameTextStyle: { color: pal.axisInk, fontSize: 10.5, padding: [0, 0, 0, 10] },
          axisLine: { lineStyle: { color: pal.frameBorder } },
          splitLine: { lineStyle: { color: pal.gridColor } },
          axisLabel: { color: pal.axisInk, fontSize: 9.5, formatter: function (v) { return isEn ? (v + '%') : ('%' + v); } }
        },
        series: [
          {
            name: isEn ? 'Baseline (Q0)' : 'Başlangıç (Ç0)',
            type: 'line',
            smooth: 0.35,
            symbol: 'circle',
            symbolSize: 5,
            itemStyle: { color: isLightMode ? '#64748B' : '#94A3B8' },
            lineStyle: { width: 1.8, type: 'dashed', color: isLightMode ? '#64748B' : '#94A3B8' },
            data: baseVals
          },
          {
            name: curLabel,
            type: 'line',
            smooth: 0.35,
            symbol: 'circle',
            symbolSize: 8,
            itemStyle: { color: curveClr, borderColor: isLightMode ? '#FFFFFF' : '#040914', borderWidth: 1.8 },
            lineStyle: { width: 2.8, color: curveClr },
            areaStyle: { color: curveClr, opacity: isLightMode ? 0.11 : 0.14 },
            label: {
              show: true,
              position: 'top',
              distance: 6,
              formatter: function (p) { return isEn ? (Number(p.value).toFixed(1) + '%') : ('%' + Number(p.value).toFixed(1)); },
              color: pal.axisInk,
              fontSize: 9.5,
              fontWeight: 700
            },
            data: curVals
          }
        ]
      }, true);
    }

    // 1. LIVE PHILLIPS CURVE (Theoretical Hyperbola + Live User Trajectory, Zero Overlap)
    var ecPh = getOrInitEChart('phillips', 'chart-phillips-curve');
    if (ecPh) {
      var baseInf = (app.initialState && app.initialState.inflation) ? app.initialState.inflation : (st.inflation || 10);
      var baseUn = (app.initialState && app.initialState.unemployment) ? app.initialState.unemployment : (st.unemployment || 8);
      var uMin = Math.max(1.5, Math.min(baseUn - 4, 2.5));
      var uMax = Math.max(baseUn + 6, (st.unemployment || 8) + 4, 14);
      var curvePts = [];
      for (var u = uMin; u <= uMax; u += 0.5) {
        var piTheo = Math.max(0.2, Number((baseInf * Math.pow(baseUn / Math.max(1.8, u), 1.15)).toFixed(1)));
        curvePts.push([Number(u.toFixed(1)), piTheo]);
      }
      var trajPts = hist.map(function (h) {
        return {
          value: [Number(h.state.unemployment.toFixed(1)), Number(h.state.inflation.toFixed(1))],
          name: h.quarter === 0 ? (isEn ? 'Base' : 'Baz') : (isEn ? (h.quarter + 'Q') : (h.quarter + 'Ç'))
        };
      });
      ecPh.setOption({
        backgroundColor: pal.bg,
        tooltip: { trigger: 'item', backgroundColor: pal.tooltipBg, borderColor: pal.tooltipBorder, textStyle: { color: pal.tooltipText, fontSize: 11 } },
        legend: { top: 2, left: 'center', itemGap: 14, textStyle: { color: pal.axisInk, fontSize: 10.5 } },
        grid: { top: 58, left: 52, right: 32, bottom: 38, show: true, borderColor: pal.frameBorder, borderWidth: 1 },
        xAxis: {
          type: 'value', name: isEn ? 'Unemployment (%)' : 'İşsizlik (%)', nameLocation: 'middle', nameGap: 24,
          nameTextStyle: { color: pal.axisInk, fontSize: 10.5 },
          min: Math.floor(uMin), max: Math.ceil(uMax),
          axisLine: { lineStyle: { color: pal.frameBorder } },
          splitLine: { lineStyle: { color: pal.gridColor } },
          axisLabel: { color: pal.axisInk, fontSize: 9.5 }
        },
        yAxis: {
          type: 'value', name: isEn ? 'Inflation (%)' : 'Enflasyon (%)', nameGap: 14,
          nameTextStyle: { color: pal.axisInk, fontSize: 10.5, padding: [0, 0, 0, 12] },
          axisLine: { lineStyle: { color: pal.frameBorder } },
          splitLine: { lineStyle: { color: pal.gridColor } },
          axisLabel: { color: pal.axisInk, fontSize: 9.5 }
        },
        series: [
          {
            name: isEn ? 'Phillips Curve' : 'Teorik Phillips Eğrisi',
            type: 'line', smooth: 0.4, symbol: 'none',
            lineStyle: { width: 2.2, color: pal.blue },
            data: curvePts
          },
          {
            name: isEn ? 'Your Policy Path' : 'Simülasyon Patikanız',
            type: 'line', smooth: 0.15, symbol: 'circle', symbolSize: 8,
            itemStyle: { color: pal.red, borderColor: pal.bg === 'transparent' ? '#040914' : '#FFF', borderWidth: 1.5 },
            lineStyle: { width: 2.4, color: pal.red },
            label: { show: true, position: 'top', distance: 5, formatter: function (p) { return p.data.name; }, color: pal.axisInk, fontSize: 9.5, fontWeight: 600 },
            labelLayout: { hideOverlap: true },
            data: trajPts
          }
        ]
      }, true);
    }

    // 2. LIVE AD-AS & OUTPUT GAP EQUILIBRIUM (Explicit LRAS in Legend, Zero Clipping)
    var ecAd = getOrInitEChart('adas', 'chart-adas-cycle');
    if (ecAd) {
      var og = Number((st.outputGap || 0).toFixed(2));
      var pi = Number((st.inflation || 5).toFixed(1));
      var yMin = Math.min(-6, Math.floor(og - 3));
      var yMax = Math.max(6, Math.ceil(og + 3));
      var slope = Math.max(1.2, pi * 0.08);
      var adLine = [[yMin, Number((pi - slope * (yMin - og)).toFixed(1))], [yMax, Number((pi - slope * (yMax - og)).toFixed(1))]];
      var srasLine = [[yMin, Math.max(0, Number((pi + slope * (yMin - og)).toFixed(1)))], [yMax, Number((pi + slope * (yMax - og)).toFixed(1))]];
      var piAll = [adLine[0][1], adLine[1][1], srasLine[0][1], srasLine[1][1], pi];
      var piMinVal = Math.max(0, Math.floor(Math.min.apply(null, piAll) - 2));
      var piMaxVal = Math.ceil(Math.max.apply(null, piAll) + 4);
      var lrasLine = [[0, piMinVal], [0, piMaxVal]];
      var eqPos = og > 0 ? 'left' : 'right';
      ecAd.setOption({
        backgroundColor: pal.bg,
        tooltip: { trigger: 'item', backgroundColor: pal.tooltipBg, borderColor: pal.tooltipBorder, textStyle: { color: pal.tooltipText, fontSize: 11 } },
        legend: { top: 2, left: 'center', itemGap: 12, textStyle: { color: pal.axisInk, fontSize: 10.5 } },
        grid: { top: 58, left: 52, right: 36, bottom: 38, show: true, borderColor: pal.frameBorder, borderWidth: 1 },
        xAxis: {
          type: 'value', name: isEn ? 'Output Gap (%)' : 'Çıktı Açığı (%)', nameLocation: 'middle', nameGap: 24,
          nameTextStyle: { color: pal.axisInk, fontSize: 10.5 },
          min: yMin, max: yMax,
          axisLine: { lineStyle: { color: pal.frameBorder } },
          splitLine: { lineStyle: { color: pal.gridColor } },
          axisLabel: { color: pal.axisInk, fontSize: 9.5 }
        },
        yAxis: {
          type: 'value', name: isEn ? 'Inflation (%)' : 'Fiyat / Enf. (%)', nameGap: 14,
          min: piMinVal, max: piMaxVal,
          nameTextStyle: { color: pal.axisInk, fontSize: 10.5, padding: [0, 0, 0, 12] },
          axisLine: { lineStyle: { color: pal.frameBorder } },
          splitLine: { lineStyle: { color: pal.gridColor } },
          axisLabel: { color: pal.axisInk, fontSize: 9.5 }
        },
        series: [
          {
            name: 'AD', type: 'line', symbol: 'none', itemStyle: { color: pal.blue }, lineStyle: { width: 2.4, color: pal.blue }, data: adLine
          },
          {
            name: 'SRAS', type: 'line', symbol: 'none', itemStyle: { color: pal.red }, lineStyle: { width: 2.4, color: pal.red }, data: srasLine
          },
          {
            name: isEn ? 'LRAS (Potential)' : 'LRAS (Potansiyel)', type: 'line', symbol: 'none',
            itemStyle: { color: pal.emerald }, lineStyle: { width: 2, color: pal.emerald, type: 'dashed' }, data: lrasLine
          },
          {
            name: isEn ? 'Equilibrium (E)' : 'Canlı Denge (E)',
            type: 'scatter', symbolSize: 12,
            itemStyle: { color: pal.gold, borderColor: pal.red, borderWidth: 2 },
            label: { show: true, position: eqPos, distance: 8, formatter: 'E (' + (og >= 0 ? '+' : '') + og + '%, ' + pi + '%)', color: pal.axisInk, fontSize: 10, fontWeight: 700 },
            data: [[og, pi]]
          }
        ]
      }, true);
    }

    // 3. BANKING SOUNDNESS & CREDIBILITY DYNAMICS (Clean Dual-Axis Bar + Lines — ZERO Speedometer Gauges)
    var ecG = getOrInitEChart('gauges', 'chart-risk-gauges');
    if (ecG) {
      var bLabels = fullSeries.map(function (h) {
        if (h.label) {
          var rawL = String(h.label).replace(/\. Ç$/, isEn ? 'Q' : 'Ç').replace(/Ç$/, isEn ? 'Q' : 'Ç').replace(/\s+/g, '');
          return rawL;
        }
        if (h.quarter === 0) return isEn ? 'Base' : 'Baz';
        return isEn ? (h.quarter + 'Q') : (h.quarter + 'Ç');
      });
      var credSeries = fullSeries.map(function (h) { return Math.round(h.state.credibility || 60); });
      var carSeries = fullSeries.map(function (h) { return Number((h.state.car || 16).toFixed(1)); });
      var nplSeries = fullSeries.map(function (h) { return Number((h.state.npl || 2.5).toFixed(1)); });
      var oB = baseEChartOpts(bLabels);
      oB.xAxis.boundaryGap = true;
      oB.grid = { top: 48, left: 48, right: 48, bottom: 28, containLabel: true, show: true, borderColor: pal.frameBorder, borderWidth: 1 };
      oB.yAxis = [
        {
          type: 'value', name: isEn ? 'Credibility' : 'Kredibilite', min: 0, max: 100,
          nameTextStyle: { color: pal.blue, fontSize: 9.5 },
          axisLine: { show: true, lineStyle: { color: pal.frameBorder } },
          splitLine: { lineStyle: { color: pal.gridColor, type: 'solid' } },
          axisLabel: { color: pal.blue, fontSize: 9.5, fontFamily: 'JetBrains Mono, monospace' }
        },
        {
          type: 'value', name: 'CAR / NPL (%)', min: 0,
          nameTextStyle: { color: pal.emerald, fontSize: 9.5 },
          axisLine: { show: true, lineStyle: { color: pal.frameBorder } },
          splitLine: { show: false },
          axisLabel: { color: pal.emerald, fontSize: 9.5, fontFamily: 'JetBrains Mono, monospace' }
        }
      ];
      oB.series = [
        {
          name: isEn ? 'Credibility (0-100)' : 'Kredibilite (0-100)', type: 'bar', yAxisIndex: 0, barMaxWidth: 26,
          itemStyle: { color: isLightThemeActive() ? 'rgba(29,78,216,0.22)' : 'rgba(56,189,248,0.28)', borderColor: pal.blue, borderWidth: 1, borderRadius: [3, 3, 0, 0] },
          data: credSeries
        },
        {
          name: isEn ? 'Capital Adequacy CAR (%)' : 'Sermaye Yeterliliği CAR (%)', type: 'line', yAxisIndex: 1, smooth: 0.2, symbol: 'circle', symbolSize: 6,
          itemStyle: { color: pal.emerald, borderColor: pal.bg === 'transparent' ? '#040914' : '#FFF', borderWidth: 1.5 },
          lineStyle: { width: 2.4, color: pal.emerald },
          label: { show: true, position: 'top', color: pal.emerald, fontSize: 9.5, fontWeight: 700, formatter: function (p) { return p.dataIndex === carSeries.length - 1 ? (Number(p.value).toFixed(1) + '%') : ''; } },
          data: carSeries
        },
        {
          name: isEn ? 'Non-Performing Loans NPL (%)' : 'Takipteki Kredi NPL (%)', type: 'line', yAxisIndex: 1, smooth: 0.2, symbol: 'circle', symbolSize: 6,
          itemStyle: { color: pal.red, borderColor: pal.bg === 'transparent' ? '#040914' : '#FFF', borderWidth: 1.5 },
          lineStyle: { width: 2.3, color: pal.red },
          label: { show: true, position: 'bottom', color: pal.red, fontSize: 9.5, fontWeight: 700, formatter: function (p) { return p.dataIndex === nplSeries.length - 1 ? (Number(p.value).toFixed(1) + '%') : ''; } },
          data: nplSeries
        }
      ];
      ecG.setOption(oB, true);
    }

    // 4. LIVE LORENZ CURVE & GINI
    var ecLo = getOrInitEChart('lorenzLive', 'chart-lorenz-live');
    if (ecLo && app.households && app.households.lorenzPoints) {
      var lp = app.households.lorenzPoints;
      var oL = baseEChartOpts(lp.map(function (pt) { return pt.x + '%'; }));
      oL.xAxis.axisLabel.interval = 3;
      oL.series = [
        {
          name: isEn ? 'Line of Equality' : 'Tam Eşitlik Doğrusu', type: 'line', symbol: 'none',
          lineStyle: { width: 1.6, type: 'solid', color: pal.mutedInk },
          data: lp.map(function (pt) { return pt.x; })
        },
        {
          name: 'Lorenz (Gini ' + app.households.gini.toFixed(3) + ')', type: 'line', smooth: 0.25, symbolSize: 5,
          itemStyle: { color: pal.emerald }, lineStyle: { width: 2.5, color: pal.emerald, type: 'solid' },
          areaStyle: { color: isLightThemeActive() ? 'rgba(4,120,87,0.14)' : 'rgba(34,197,94,0.18)' },
          data: lp.map(function (pt) { return pt.y; })
        }
      ];
      ecLo.setOption(oL, true);
    }
  }

  // Academic Publication 2x2 Time-Series Suite (78108 / 78112 / 78114 Style) + Live Theory Switcher
  function updateCockpitCharts(app) {
    bindChartViewTabs(app);
    var M = root.EconChessMath;
    var isEn = app.lang === 'en';
    var pal = getChartPalette();
    var fan = M.computeFanProjection(app.currentState, app.policy, app.institutional);
    var ghost = fan.central[0];

    var pre = app.preHistory || [];
    var fullSeries = pre.concat(app.history);

    var labels = fullSeries.map(function (h) {
      if (h.label) return String(h.label).replace(/\. Ç$/, isEn ? 'Q' : 'Ç').replace(/Ç$/, isEn ? 'Q' : 'Ç').replace(/\s+/g, '');
      if (h.quarter === 0) return isEn ? 'Base' : 'Baz';
      return isEn ? (h.quarter + 'Q') : (h.quarter + 'Ç');
    });

    var piH = fullSeries.map(function (h) { return Number(h.state.inflation.toFixed(1)); });
    var rH = fullSeries.map(function (h) { return Number(h.state.policyRate.toFixed(1)); });
    var gH = fullSeries.map(function (h) { return Number(h.state.gdpGrowth.toFixed(1)); });
    var uH = fullSeries.map(function (h) { return Number(h.state.unemployment.toFixed(1)); });
    var cdsH = fullSeries.map(function (h) { return Math.round(h.state.cds); });
    var fxH = fullSeries.map(function (h) { return Number(h.state.fxRate.toFixed(2)); });
    var loanH = fullSeries.map(function (h) { return Number((h.state.commercialLoanRate || (h.state.depositRate + 4.5)).toFixed(1)); });
    var dH = fullSeries.map(function (h) { return Number(h.state.debtGdp.toFixed(1)); });
    var nplH = fullSeries.map(function (h) { return Number(h.state.npl.toFixed(1)); });

    if (typeof root.echarts !== 'undefined') {
      // High-frequency interpolated series for Chart 1 (ResearchGate 78108 / Liberty Street 78112 style)
      var piInterp = interpolateAcademicSeries(piH, labels, 3);
      var rInterp = interpolateAcademicSeries(rH, labels, 3);
      var lastIdx = piInterp.values.length - 1;

      var ec1 = getOrInitEChart('macro', 'chart-macro-trends');
      if (ec1) {
        var o1 = baseEChartOpts(piInterp.labels);
        o1.xAxis.axisLabel.interval = function (index, value) { return Boolean(value); };
        o1.series = [
          {
            name: isEn ? 'Inflation (%)' : 'Enflasyon (%)',
            type: 'line', smooth: 0.22, symbol: 'circle',
            symbolSize: function (v, params) { return piInterp.keyIndices[params.dataIndex] ? 6 : 0; },
            itemStyle: { color: pal.red, borderColor: pal.bg === 'transparent' ? '#040914' : '#FFF', borderWidth: 1.5 },
            lineStyle: { width: 2.4, color: pal.red, type: 'solid' },
            areaStyle: { color: isLightThemeActive() ? 'rgba(200,30,30,0.08)' : 'rgba(244,63,94,0.16)' },
            label: {
              show: true, position: 'top', distance: 5,
              color: pal.red, fontSize: 9.5, fontWeight: 700, fontFamily: 'JetBrains Mono, monospace',
              formatter: function (p) { return (p.dataIndex === lastIdx) ? (Number(p.value).toFixed(1) + '%') : ''; }
            },
            data: piInterp.values
          },
          {
            name: isEn ? 'Policy Rate (%)' : 'Politika Faizi (%)',
            type: 'line', smooth: 0.12, symbol: 'circle',
            symbolSize: function (v, params) { return rInterp.keyIndices[params.dataIndex] ? 5 : 0; },
            itemStyle: { color: pal.blue, borderColor: pal.bg === 'transparent' ? '#040914' : '#FFF', borderWidth: 1.5 },
            lineStyle: { width: 2.3, color: pal.blue, type: 'solid' },
            label: {
              show: true, position: 'bottom', distance: 5,
              color: pal.blue, fontSize: 9.5, fontWeight: 700, fontFamily: 'JetBrains Mono, monospace',
              formatter: function (p) { return (p.dataIndex === lastIdx) ? (Number(p.value).toFixed(1) + '%') : ''; }
            },
            data: rInterp.values
          }
        ];
        if (app.baselineHistory && app.baselineHistory.length > 1) {
          var basePre = pre.map(function (h) { return Number(h.state.inflation.toFixed(1)); });
          var baseAct = app.baselineHistory.map(function (h) { return Number(h.state.inflation.toFixed(1)); });
          var basePiInterp = interpolateAcademicSeries(basePre.concat(baseAct), labels, 3);
          o1.series.push({
            name: isEn ? 'No-Action Baseline CPI (%)' : 'Baz Enflasyon (Müdahalesiz)',
            type: 'line', smooth: 0.22, symbol: 'none',
            itemStyle: { color: pal.mutedInk },
            lineStyle: { width: 1.8, color: pal.mutedInk, type: 'dashed' },
            data: basePiInterp.values
          });
        }
        ec1.setOption(o1, true);
      }

      // CHART 2 (FAZ 8 v1.3.1): Clean Dual-Axis Real Growth (Soft Rounded Bars) + Unemployment (Crisp Spline)
      var ec2 = getOrInitEChart('growthUnemp', 'chart-growth-unemp');
      if (ec2) {
        var o2 = baseEChartOpts(labels);
        o2.tooltip.axisPointer = { type: 'cross', lineStyle: { color: pal.mutedInk, type: 'dashed' } };
        o2.xAxis.boundaryGap = true;
        o2.grid = { top: 44, left: 42, right: 42, bottom: 26, containLabel: true, show: false };
        o2.yAxis = [
          {
            type: 'value', name: isEn ? 'Growth %' : 'Büyüme %', nameTextStyle: { color: pal.emerald, fontSize: 9.5, fontWeight: 600 },
            axisLine: { show: false },
            splitLine: { lineStyle: { color: pal.gridColor, type: 'dashed' } },
            axisLabel: { color: pal.emerald, fontSize: 9, fontFamily: 'JetBrains Mono, monospace', formatter: '{value}%' }
          },
          {
            type: 'value', name: isEn ? 'Unemp. %' : 'İşsizlik %', nameTextStyle: { color: pal.orange, fontSize: 9.5, fontWeight: 600 },
            scale: true,
            axisLine: { show: false },
            splitLine: { show: false },
            axisLabel: { color: pal.orange, fontSize: 9, fontFamily: 'JetBrains Mono, monospace', formatter: '{value}%' }
          }
        ];
        var gdpBars = gH.map(function (v) {
          return {
            value: v,
            itemStyle: {
              color: v >= 0
                ? (isLightThemeActive() ? 'rgba(5,150,105,0.72)' : 'rgba(52,211,153,0.58)')
                : (isLightThemeActive() ? 'rgba(220,38,38,0.72)' : 'rgba(248,113,113,0.62)'),
              borderColor: v >= 0 ? pal.emerald : pal.red,
              borderWidth: 1,
              borderRadius: v >= 0 ? [6, 6, 0, 0] : [0, 0, 6, 6]
            }
          };
        });
        o2.series = [
          {
            name: isEn ? 'Real Growth (%)' : 'Reel Büyüme (%)', type: 'bar', yAxisIndex: 0, barMaxWidth: 20,
            label: { show: true, position: 'top', color: pal.axisInk, fontSize: 9.5, fontWeight: 700, fontFamily: 'JetBrains Mono, monospace', formatter: function (p) { return p.dataIndex === gH.length - 1 ? ((Number(p.value) >= 0 ? '+' : '') + Number(p.value).toFixed(1) + '%') : ''; } },
            markLine: { silent: true, symbol: 'none', label: { show: false }, lineStyle: { color: pal.frameBorder, width: 1, type: 'dashed' }, data: [{ yAxis: 0 }] },
            data: gdpBars
          },
          {
            name: isEn ? 'Unemployment (%)' : 'İşsizlik (%)', type: 'line', yAxisIndex: 1, smooth: 0.3, symbol: 'circle', symbolSize: 6,
            itemStyle: { color: pal.orange, borderColor: pal.bg === 'transparent' ? '#040914' : '#FFF', borderWidth: 1.5 },
            lineStyle: { width: 2.8, color: pal.orange },
            label: { show: true, position: 'top', color: pal.orange, fontSize: 9.5, fontWeight: 700, formatter: function (p) { return p.dataIndex === uH.length - 1 ? (Number(p.value).toFixed(1) + '%') : ''; } },
            data: uH
          }
        ];
        if (app.baselineHistory && app.baselineHistory.length > 1) {
          var baseUPre = pre.map(function (h) { return Number(h.state.unemployment.toFixed(1)); });
          var baseUAct = app.baselineHistory.map(function (h) { return Number(h.state.unemployment.toFixed(1)); });
          o2.series.push({
            name: isEn ? 'Baseline Unemp. (%)' : 'Baz İşsizlik (%)',
            type: 'line', yAxisIndex: 1, smooth: 0.25, symbol: 'none',
            itemStyle: { color: pal.mutedInk },
            lineStyle: { width: 1.6, color: pal.mutedInk, type: 'dashed' },
            data: baseUPre.concat(baseUAct)
          });
        }
        ec2.setOption(o2, true);
      }

      // CHART 3 (FAZ 8 v1.3.1): Sovereign Risk & FX — Soft CDS Area + Scaled Glowing Gold FX Line
      var ec3 = getOrInitEChart('fxCds', 'chart-fx-cds');
      if (ec3) {
        var o3 = baseEChartOpts(labels);
        o3.tooltip.axisPointer = { type: 'cross', lineStyle: { color: pal.mutedInk, type: 'dashed' } };
        o3.xAxis.boundaryGap = true;
        o3.grid = { top: 44, left: 46, right: 44, bottom: 26, containLabel: true, show: false };
        o3.yAxis = [
          {
            type: 'value', name: 'CDS (bp)', scale: true, nameTextStyle: { color: pal.blue, fontSize: 9.5, fontWeight: 600 },
            axisLine: { show: false },
            splitLine: { lineStyle: { color: pal.gridColor, type: 'dashed' } },
            axisLabel: { color: pal.blue, fontSize: 9, fontFamily: 'JetBrains Mono, monospace' }
          },
          {
            type: 'value', name: isEn ? 'FX Rate' : 'Döviz Kuru', scale: true, nameTextStyle: { color: pal.gold, fontSize: 9.5, fontWeight: 600 },
            axisLine: { show: false },
            splitLine: { show: false },
            axisLabel: { color: pal.gold, fontSize: 9, fontFamily: 'JetBrains Mono, monospace', formatter: function (v) { return Number(v).toFixed(1); } }
          }
        ];
        o3.series = [
          {
            name: 'CDS (bp)', type: 'bar', yAxisIndex: 0, barMaxWidth: 18,
            itemStyle: {
              color: isLightThemeActive() ? 'rgba(37,99,235,0.28)' : 'rgba(56,189,248,0.28)',
              borderColor: isLightThemeActive() ? 'rgba(37,99,235,0.75)' : 'rgba(56,189,248,0.78)',
              borderWidth: 1,
              borderRadius: [5, 5, 0, 0]
            },
            data: cdsH
          },
          {
            name: isEn ? 'FX Rate' : 'Döviz Kuru', type: 'line', yAxisIndex: 1, smooth: 0.3, symbol: 'circle', symbolSize: 7,
            itemStyle: { color: pal.gold, borderColor: pal.bg === 'transparent' ? '#040914' : '#FFF', borderWidth: 1.8 },
            lineStyle: { width: 3, color: pal.gold },
            areaStyle: { color: isLightThemeActive() ? 'rgba(180,120,24,0.10)' : 'rgba(212,175,55,0.12)' },
            label: { show: true, position: 'top', color: pal.gold, fontSize: 9.5, fontWeight: 700, formatter: function (p) { return p.dataIndex === fxH.length - 1 ? Number(p.value).toFixed(2) : ''; } },
            data: fxH
          }
        ];
        ec3.setOption(o3, true);
      }

      // CHART 4 (FAZ 8 v1.3.1): Dual-Axis Credit & Fiscal — Debt/GDP & Loan Rate (Left) + NPL % (Dedicated Right Axis)
      var ec4 = getOrInitEChart('creditDebt', 'chart-credit-debt');
      if (ec4) {
        var o4 = baseEChartOpts(labels);
        o4.tooltip.axisPointer = { type: 'cross', lineStyle: { color: pal.mutedInk, type: 'dashed' } };
        o4.xAxis.boundaryGap = true;
        o4.grid = { top: 44, left: 42, right: 40, bottom: 26, containLabel: true, show: false };
        o4.yAxis = [
          {
            type: 'value', name: isEn ? 'Loan / Debt %' : 'Kredi / Borç %', nameTextStyle: { color: pal.gold, fontSize: 9.5, fontWeight: 600 },
            axisLine: { show: false },
            splitLine: { lineStyle: { color: pal.gridColor, type: 'dashed' } },
            axisLabel: { color: pal.axisInk, fontSize: 9, fontFamily: 'JetBrains Mono, monospace', formatter: '{value}%' }
          },
          {
            type: 'value', name: 'NPL %', min: 0, nameTextStyle: { color: pal.cyan, fontSize: 9.5, fontWeight: 600 },
            axisLine: { show: false },
            splitLine: { show: false },
            axisLabel: { color: pal.cyan, fontSize: 9, fontFamily: 'JetBrains Mono, monospace', formatter: '{value}%' }
          }
        ];
        o4.series = [
          {
            name: isEn ? 'Debt/GDP (%)' : 'Borç/GSYH (%)', type: 'bar', yAxisIndex: 0, barMaxWidth: 18,
            itemStyle: {
              color: isLightThemeActive() ? 'rgba(180,120,24,0.28)' : 'rgba(212,175,55,0.26)',
              borderColor: isLightThemeActive() ? 'rgba(180,120,24,0.72)' : 'rgba(212,175,55,0.68)',
              borderWidth: 1,
              borderRadius: [5, 5, 0, 0]
            },
            data: dH
          },
          {
            name: isEn ? 'Comm. Loan (%)' : 'Ticari Kredi (%)', type: 'line', yAxisIndex: 0, smooth: 0.3, symbol: 'circle', symbolSize: 6,
            itemStyle: { color: pal.red, borderColor: pal.bg === 'transparent' ? '#040914' : '#FFF', borderWidth: 1.5 },
            lineStyle: { width: 2.8, color: pal.red },
            label: { show: true, position: 'top', color: pal.red, fontSize: 9.5, fontWeight: 700, formatter: function (p) { return p.dataIndex === loanH.length - 1 ? (Number(p.value).toFixed(1) + '%') : ''; } },
            data: loanH
          },
          {
            name: isEn ? 'NPL Ratio (%)' : 'Takipteki Kredi (%)', type: 'line', yAxisIndex: 1, smooth: 0.3, symbol: 'diamond', symbolSize: 6,
            itemStyle: { color: pal.cyan, borderColor: pal.bg === 'transparent' ? '#040914' : '#FFF', borderWidth: 1.5 },
            lineStyle: { width: 2.4, color: pal.cyan, type: 'dashed' },
            label: { show: true, position: 'bottom', color: pal.cyan, fontSize: 9, fontWeight: 700, formatter: function (p) { return p.dataIndex === nplH.length - 1 ? (Number(p.value).toFixed(1) + '%') : ''; } },
            data: nplH
          }
        ];
        ec4.setOption(o4, true);
      }

      // Also update Live Economic Theory & Risk Gauges tab
      if (activeChartView === 'theory') {
        updateTheoryAndGaugeCharts(app);
      }

      // Optional Collapsible Lorenz Curve
      var ec5 = getOrInitEChart('lorenz', 'chart-lorenz-curve');
      if (ec5 && app.households && app.households.lorenzPoints) {
        var lp = app.households.lorenzPoints;
        var o5 = baseEChartOpts(lp.map(function (pt) { return pt.x + '%'; }));
        o5.xAxis.axisLabel.interval = 3;
        o5.series = [
          {
            name: isEn ? 'Equality Line' : 'Tam Eşitlik', type: 'line', symbol: 'none',
            lineStyle: { width: 1.5, type: 'solid', color: pal.mutedInk },
            data: lp.map(function (pt) { return pt.x; })
          },
          {
            name: 'Lorenz (Gini ' + app.households.gini.toFixed(3) + ')', type: 'line', smooth: 0.25, symbolSize: 5,
            itemStyle: { color: pal.gold }, lineStyle: { width: 2.4, color: pal.gold, type: 'solid' },
            areaStyle: { color: isLightThemeActive() ? 'rgba(154,107,25,0.16)' : 'rgba(212,175,55,0.22)' },
            data: lp.map(function (pt) { return pt.y; })
          }
        ];
        ec5.setOption(o5, true);
      }
      if (!resizeBound) {
        resizeBound = true;
        window.addEventListener('resize', resizeAllECharts);
      }
    }

    renderTaylorRulePanel(app);
    renderCounterfactualRibbon(app);
    renderQuintilePanel(app);
    if (root.EconChessAccounting && root.EconChessAccounting.renderMacroAccounting) root.EconChessAccounting.renderMacroAccounting(app);
    if (!advDetailsBound) {
      var det = document.getElementById('adv-dist-details');
      if (det) {
        advDetailsBound = true;
        det.addEventListener('toggle', function () {
          if (det.open) {
            setTimeout(function () {
              updateCockpitCharts(app);
              resizeAllECharts();
            }, 40);
          }
        });
      }
    }

    var badge = document.getElementById('ghost-preview-badge');
    if (badge) {
      badge.textContent = (isEn ? 'Next-Quarter Outlook: Inflation ' : 'Gelecek Çeyrek Beklentisi: Enflasyon ') + fmtPct(ghost.inflation, isEn, false) +
        ' | ' + (isEn ? 'Growth ' : 'Büyüme ') + fmtPct(ghost.gdpGrowth, isEn, false) + ' | CDS ' + ghost.cds + 'bp';
    }
  }

  function applyMobileTab(app, tabName) {
    app.activeMobileTab = tabName || 'dashboard';
    var cols = {
      policy: document.getElementById('cockpit-col-policy'),
      dashboard: document.getElementById('cockpit-col-dashboard'),
      agents: document.getElementById('cockpit-col-agents')
    };
    Object.keys(cols).forEach(function (k) {
      if (cols[k]) cols[k].classList.toggle('mobile-tab-hidden', k !== app.activeMobileTab);
    });
    document.querySelectorAll('[data-mobile-tab]').forEach(function (btn) {
      var on = btn.getAttribute('data-mobile-tab') === app.activeMobileTab;
      btn.className = 'py-2.5 px-2 text-center text-[11px] font-bold transition-colors border-t-2 ' +
        (on ? 'border-[#D4AF37] text-[#F1D592] bg-[#D4AF37]/12' : 'border-transparent text-slate-400 hover:text-slate-200');
    });
    if (app.activeMobileTab === 'dashboard') {
      setTimeout(function () { updateCockpitCharts(app); resizeAllECharts(); }, 60);
    }
  }


  function renderAiPulseBanner(app) {
    var box = document.getElementById('cockpit-ai-pulse-banner');
    if (!box) return;
    var isEn = app.lang === 'en';
    var pulse = app.aiQuarterPulse || null;
    var loading = !!app.aiPulseLoading;
    var brief = app.aiBriefing || (pulse && pulse.equationAutopsy ? pulse : null);
    if (brief && brief.lang && brief.lang !== app.lang) {
      brief = null;
      pulse = null;
    }
    if (!brief && app.quarter > 0 && app.currentState && root.EconChessAI && typeof root.EconChessAI.buildDeterministicQuarterBriefing === 'function') {
      var histLenB = Array.isArray(app.history) ? app.history.length : 0;
      var lastRecB = histLenB >= 1 ? app.history[histLenB - 1] : null;
      var prevRecB = histLenB >= 2 ? app.history[histLenB - 2] : null;
      brief = root.EconChessAI.buildDeterministicQuarterBriefing(
        app.quarter,
        prevRecB ? prevRecB.state : app.currentState,
        app.currentState,
        app.policy,
        lastRecB ? lastRecB.equations : null,
        lastRecB ? lastRecB.shock : null,
        app.lastGuidanceResult || null,
        app.lang,
        app.aiMode || 'smart',
        prevRecB ? prevRecB.policy : app.policy
      );
      app.aiBriefing = brief;
      app.aiQuarterPulse = brief;
    }
    var badgeTxt = loading
      ? (isEn ? 'QUARTER ASSESSMENT (PREPARING...)' : 'DÖNEM DEĞERLENDİRMESİ (HAZIRLANIYOR...)')
      : (isEn ? 'QUARTER ASSESSMENT' : 'DÖNEM DEĞERLENDİRMESİ');
    var fallbackQuarterText = '';
    if (app.quarter > 0 && app.currentState) {
      var stP = app.currentState;
      var polP = app.policy || {};
      var rrP = Number(polP.policyRate || 0) - Number(stP.inflation || 0);
      var tbP = Number(stP.tradeBalance !== undefined ? stP.tradeBalance : (stP.currentAccount || 0) * 0.85);
      fallbackQuarterText = isEn
        ? ('Quarter ' + app.quarter + ' Board Assessment: Policy rate at ' + Number(polP.policyRate || 0).toFixed(1) + '% delivers a ' + (rrP >= 0 ? '+' : '') + rrP.toFixed(1) + ' pp real stance; inflation tracks at ' + Number(stP.inflation || 0).toFixed(1) + '%, GDP growth at ' + Number(stP.gdpGrowth || 0).toFixed(1) + '%, trade balance at ' + (tbP >= 0 ? '+' : '') + tbP.toFixed(1) + '% of GDP, and sovereign CDS at ' + Math.round(stP.cds || 0) + ' bp.')
        : (app.quarter + '. Çeyrek Kurul Değerlendirmesi: %' + Number(polP.policyRate || 0).toFixed(1) + ' politika faiziyle reel duruş ' + (rrP >= 0 ? '+' : '') + rrP.toFixed(1) + ' puan düzeyinde; enflasyon %' + Number(stP.inflation || 0).toFixed(1) + ', reel büyüme %' + Number(stP.gdpGrowth || 0).toFixed(1) + ', dış ticaret dengesi GSYH\'nin %' + (tbP >= 0 ? '+' : '') + tbP.toFixed(1) + '\'i ve ülke CDS primi ' + Math.round(stP.cds || 0) + ' baz puan seviyesinde seyrediyor.');
    }
    var text = (pulse && pulse.text) ? pulse.text : (fallbackQuarterText || (isEn
      ? 'Baseline economy is active. Adjust your policy levers on the left and calculate Quarter 1 to trigger live AI market and household reactions.'
      : 'Başlangıç dönemi hazır. Soldaki politika kollarını ayarlayıp 1. Çeyreği hesapladığınızda yapay zekâ kurul nabzı ve 12 kesimin canlı tepkileri güncellenecektir.'));
    box.innerHTML =
      '<div class="mt-1 shrink-0 w-2.5 h-2.5 rounded-full ' + (loading ? 'bg-cyan-400 animate-ping' : 'bg-[#F5DC9B] shadow-[0_0_10px_#D4AF37]') + '"></div>' +
      '<div class="min-w-0 flex-1">' +
      '<div class="flex items-center justify-between gap-2 mb-0.5">' +
      '<span class="text-[10px] font-bold uppercase tracking-widest text-[#F5DC9B]">' + badgeTxt + '</span>' +
      '<span class="text-[10px] font-mono-ec text-slate-400">' + ((app.quarter || 0) === 0 ? (isEn ? 'Baseline' : 'Başlangıç') : (isEn ? ('Quarter ' + app.quarter) : (app.quarter + '. Çeyrek'))) + '</span>' +
      '</div>' +
      '<p class="text-xs text-slate-100 leading-relaxed">' + String(brief ? brief.equationAutopsy : text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;') + '</p>' +
      (brief && Array.isArray(brief.mpcVoices) && brief.mpcVoices.length
        ? ('<div class="grid grid-cols-1 md:grid-cols-3 gap-2 mt-2.5">' + brief.mpcVoices.map(function (v) {
            var escH = function (s) { return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
            var tone = v.stance === 'hawk' ? 'border-rose-500/35 bg-rose-950/20 text-rose-200'
              : (v.stance === 'dove' ? 'border-sky-500/35 bg-sky-950/20 text-sky-200' : 'border-amber-500/35 bg-amber-950/20 text-amber-200');
            return '<div class="rounded-xl border px-2.5 py-2 ' + tone + '">' +
              '<div class="text-[9.5px] font-bold uppercase tracking-wider mb-0.5">' + escH(v.role) + '</div>' +
              '<div class="text-[10.5px] text-slate-100 leading-snug">' + escH(v.comment) + '</div></div>';
          }).join('') + '</div>' +
          '<div class="mt-2 px-2.5 py-1.5 rounded-lg bg-white/5 border border-slate-600/45 text-[10.5px] text-slate-200">' +
          '<strong class="uppercase tracking-wider text-[9.5px] mr-1.5 text-sky-300">' + (isEn ? 'WATCH NOTE:' : 'İZLEME NOTU:') + '</strong>' + String(brief.riskNote || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;') + '</div>')
        : '') +
      '</div>';
  }


  function renderPoliticalEconomyCard(app) {
    var box = document.getElementById('political-economy-cockpit-card');
    if (!box) return;
    var enabled = !!(app.institutional && app.institutional.politicalEconomyEnabled);
    if (!enabled) {
      box.classList.add('hidden');
      return;
    }
    box.classList.remove('hidden');
    var isEn = app.lang === 'en';
    var st = app.currentState || {};
    var idxVal = Math.round(typeof st.politicalFriction === 'number' ? st.politicalFriction : 28);
    var isCrit = idxVal >= 70;
    var isWarn = idxVal >= 45 && idxVal < 70;
    var statusTxt = isCrit
      ? (isEn ? 'CRITICAL PRESSURE (FISCAL DRIFT ACTIVE)' : 'KRİTİK BASKI (MALİ GEVŞEME SÜRTÜNMESİ AKTİF)')
      : (isWarn ? (isEn ? 'ELEVATED PUBLIC TENSION' : 'ARTAN KAMUOYU GERİLİMİ') : (isEn ? 'POLITICALLY FEASIBLE' : 'UYGULANABİLİR DENGE'));
    var barCls = isCrit ? 'from-rose-500 to-amber-400' : (isWarn ? 'from-amber-400 to-[#F5DC9B]' : 'from-emerald-400 to-cyan-400');
    var txtCls = isCrit ? 'text-rose-300' : (isWarn ? 'text-amber-300' : 'text-emerald-300');
    box.innerHTML =
      '<div class="flex flex-wrap items-center justify-between gap-2 mb-1.5">' +
      '<span class="text-[10px] font-bold uppercase tracking-widest text-[#F5DC9B]">' + (isEn ? 'Political Economy & Public Pressure Index' : 'Siyasi Ekonomi & Kamuoyu Baskı Endeksi') + '</span>' +
      '<span class="font-mono-ec text-[11px] font-bold ' + txtCls + '">' + idxVal + '/100 • ' + statusTxt + '</span>' +
      '</div>' +
      '<div class="h-2 rounded-full bg-slate-800/80 overflow-hidden"><div class="h-full bg-gradient-to-r ' + barCls + '" style="width:' + idxVal + '%"></div></div>' +
      (isCrit
        ? '<p class="text-[11px] text-rose-200/90 mt-1.5 leading-snug">' + (isEn
            ? 'Public pressure exceeded 70: populist fiscal spending slippage and policy implementation friction are actively weighing on budget balance, credibility, and CDS.'
            : 'Kamuoyu baskısı 70 eşiğini aştı: mali gevşeme baskısı ve uygulama sürtünmesi bütçe dengesi, kredibilite ve CDS üzerinde ek yük oluşturuyor.') + '</p>'
        : '');
  }

  function renderCockpit(app) {
    var isEn = app.lang === 'en';
    var pb = document.getElementById('cockpit-period-badge');
    if (pb) pb.textContent = romanPeriod(app.quarter, isEn, app.maxQuarters || 8);

    if (root.EconChessVisual && root.EconChessVisual.setMacroAtmosphere) {
      root.EconChessVisual.setMacroAtmosphere(app.currentState.cds, app.currentState.inflation, app.currentState.credibility);
    }

    renderBreakingTicker(app);
    renderAiPulseBanner(app);
    renderPoliticalEconomyCard(app);
    renderQuarterTimeline(app);
    renderPolicyLevers(app);
    renderKpiGrid(app);
    renderPersonas(app);
    updateCockpitCharts(app);
    applyMobileTab(app, app.activeMobileTab);
    if (root.EconChessTerminal) root.EconChessTerminal.renderTerminalAndSynthesis(app);
  }

  function bindCockpitControls(app) {
    var advToggle = document.getElementById('btn-toggle-adv-levers');
    var advWrap = document.getElementById('cockpit-adv-levers');
    if (advToggle && advWrap) {
      advToggle.addEventListener('click', function () { advWrap.classList.toggle('hidden'); });
    }
    var tradeToggle = document.getElementById('btn-toggle-trade-levers');
    var tradeWrap = document.getElementById('cockpit-trade-levers');
    if (tradeToggle && tradeWrap) {
      tradeToggle.addEventListener('click', function () { tradeWrap.classList.toggle('hidden'); });
    }
    var fiscalToggle = document.getElementById('btn-toggle-fiscal-levers');
    var fiscalWrap = document.getElementById('cockpit-fiscal-levers');
    if (fiscalToggle && fiscalWrap) {
      fiscalToggle.addEventListener('click', function () { fiscalWrap.classList.toggle('hidden'); });
    }

    document.querySelectorAll('[data-guidance]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        app.policy.guidance = btn.getAttribute('data-guidance');
        renderPolicyLevers(app);
        updateCockpitCharts(app);
      });
    });

    document.querySelectorAll('[data-mobile-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        applyMobileTab(app, btn.getAttribute('data-mobile-tab'));
        try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) { window.scrollTo(0, 0); }
      });
    });

    var xrayClose = document.getElementById('btn-close-agent-xray');
    var xrayModal = document.getElementById('agent-xray-modal');
    if (xrayClose && xrayModal) {
      xrayClose.addEventListener('click', function () { xrayModal.classList.add('hidden'); });
      xrayModal.addEventListener('click', function (ev) { if (ev.target === xrayModal) xrayModal.classList.add('hidden'); });
    }

    var execBtn = document.getElementById('btn-execute-quarter');
    if (execBtn) {
      execBtn.addEventListener('click', function () {
      document.querySelectorAll('[data-lever-key]').forEach(function (inp) {
        var key = inp.getAttribute('data-lever-key');
        var val = parseFloat(inp.value);
        if (key && isFinite(val) && Math.abs(val - Number(app.policy[key])) > 1e-6) {
          applyLeverChange(app, key, val);
        }
      });
        if (app.quarter >= (app.maxQuarters || 8)) app.finishSimulation();
        else app.executeQuarterStep();
      });
    }

    var undoBtn = document.getElementById('btn-undo-quarter');
    if (undoBtn) undoBtn.addEventListener('click', function () { app.undoLastQuarter(); });

    var finBtn = document.getElementById('btn-finish-simulation');
    if (finBtn) finBtn.addEventListener('click', function () { app.finishSimulation(); });
  }

  root.EconChessCockpit = {
    MAIN_LEVERS: MAIN_LEVERS,
    ADV_LEVERS: ADV_LEVERS,
    TRADE_LEVERS: TRADE_LEVERS,
    FISCAL_EXTRA_LEVERS: FISCAL_EXTRA_LEVERS,
    KPI_SPECS: KPI_SPECS,
    renderCockpit: renderCockpit,
    renderPersonas: renderPersonas,
    syncOpenAgentXrayModal: syncOpenAgentXrayModal,
    renderAiPulseBanner: renderAiPulseBanner,
    updateCockpitCharts: updateCockpitCharts,
    resizeAllECharts: resizeAllECharts,
    applyMobileTab: applyMobileTab,
    bindCockpitControls: bindCockpitControls
  };
})(typeof window !== 'undefined' ? window : globalThis);
