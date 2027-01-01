/* === agents_engine.js === */
/**
 * EconChess Platform v1.4 — 1,000 Heterogeneous Monte Carlo Households + 12 Dynamic Memory-Driven Societal Profiles
 * Seeded reproducible PRNG, idiosyncratic employment/debt/default transitions, 21-point Lorenz & Palma ratio.
 * Deterministic numeric-to-prose consistency guard (auditAgentConsistency). Zero Emojis.
 */
(function (root) {
  'use strict';

  var HOUSEHOLD_COUNT = 1000;

  function clamp(v, lo, hi) {
    if (typeof v !== 'number' || !isFinite(v)) return lo;
    return v < lo ? lo : (v > hi ? hi : v);
  }
  function roundTo(v, d) {
    var p = Math.pow(10, d || 1);
    return Math.round(v * p) / p;
  }

  // Deterministic seeded PRNG (Mulberry32) for reproducible Monte Carlo household transitions
  function mulberry32(seed) {
    var a = (seed >>> 0) || 133791;
    return function () {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function invNormCDF(p) {
    var pp = clamp(p, 1e-6, 1 - 1e-6);
    var a1 = -39.69683028665376, a2 = 220.9460984245205, a3 = -275.9285104469687;
    var a4 = 138.3577518672690, a5 = -30.66479806614716, a6 = 2.506628277459239;
    var b1 = -54.47609879822406, b2 = 161.5858368580409, b3 = -155.6989798598866;
    var b4 = 66.80131188771972, b5 = -13.28068155288572;
    var c1 = -0.007784894002430293, c2 = -0.3223964580411365, c3 = -2.400758277161838;
    var c4 = -2.549732539343734, c5 = 4.374664141464968, c6 = 2.938163982698783;
    var d1 = 0.007784695709041462, d2 = 0.3224671290700398, d3 = 2.445134137142996;
    var d4 = 3.754408661907416;
    var pLow = 0.02425, pHigh = 1 - pLow, q, r;
    if (pp < pLow) {
      q = Math.sqrt(-2 * Math.log(pp));
      return (((((c1 * q + c2) * q + c3) * q + c4) * q + c5) * q + c6) / ((((d1 * q + d2) * q + d3) * q + d4) * q + 1);
    } else if (pp <= pHigh) {
      q = pp - 0.5; r = q * q;
      return (((((a1 * r + a2) * r + a3) * r + a4) * r + a5) * r + a6) * q / (((((b1 * r + b2) * r + b3) * r + b4) * r + b5) * r + 1);
    } else {
      q = Math.sqrt(-2 * Math.log(1 - pp));
      return -(((((c1 * q + c2) * q + c3) * q + c4) * q + c5) * q + c6) / ((((d1 * q + d2) * q + d3) * q + d4) * q + 1);
    }
  }

  var TIERS = [
    { tier: 'low',     tr: 'Alt Gelir',         en: 'Low Income',       housingTr: 'Kiracı',         housingEn: 'Renter' },
    { tier: 'mid_low', tr: 'Alt-Orta Gelir',    en: 'Lower-Mid Income', housingTr: 'Konut Kredili',  housingEn: 'Mortgaged' },
    { tier: 'mid',     tr: 'Orta Gelir',        en: 'Middle Income',    housingTr: 'Konut Kredili',  housingEn: 'Mortgaged' },
    { tier: 'mid_hi',  tr: 'Orta-Yüksek Gelir', en: 'Upper-Mid Income', housingTr: 'Ev Sahibi',      housingEn: 'Homeowner' },
    { tier: 'high',    tr: 'Yüksek Gelir',      en: 'High Income',      housingTr: 'Varlık Sahibi',  housingEn: 'Asset Holder' }
  ];

  var TIER_MAP = {};
  for (var tm = 0; tm < TIERS.length; tm++) { TIER_MAP[TIERS[tm].tier] = TIERS[tm]; }

  function getTierMeta(tierKey) {
    if (typeof tierKey === 'number') return TIERS[clamp(Math.floor(tierKey), 0, 4)] || TIERS[2];
    return TIER_MAP[tierKey] || TIERS[2];
  }

  // 12 Societal Groups (A01-A12) mapped proportionally via hhPct across N=1000 (or legacy N=20)
  var TEN_AGENT_SPECS = [
    { id: 'A01', hhPct: 0.06, hhIdx: 60,  roleTr: 'Asgari Ücretli İşçi',            roleEn: 'Minimum-Wage Worker',        sectorTr: 'Hanehalkı / Emek',       sectorEn: 'Household / Labor' },
    { id: 'A02', hhPct: 0.36, hhIdx: 360, roleTr: 'Orta Gelirli Borçlu',            roleEn: 'Indebted Middle-Income',     sectorTr: 'Tüketici Kredisi',       sectorEn: 'Consumer Credit' },
    { id: 'A03', hhPct: 0.62, hhIdx: 620, roleTr: 'KOBİ Sahibi',                    roleEn: 'SME Business Owner',         sectorTr: 'İç Pazar / İmalat',      sectorEn: 'Domestic SME' },
    { id: 'A04', hhPct: 0.76, hhIdx: 760, roleTr: 'İhracatçı Sanayici',             roleEn: 'Exporting Industrialist',    sectorTr: 'Dış Ticaret / Sanayi',   sectorEn: 'Export / Industry' },
    { id: 'A05', hhPct: 0.90, hhIdx: 900, roleTr: 'Ticari Banka Genel Müdürü',      roleEn: 'Commercial Bank CEO',        sectorTr: 'Bankacılık Sektörü',     sectorEn: 'Banking Sector' },
    { id: 'A06', hhPct: 0.95, hhIdx: 950, roleTr: 'Yabancı Portföy Yatırımcısı',    roleEn: 'Foreign Portfolio Investor', sectorTr: 'Küresel Sermaye',        sectorEn: 'Global Capital' },
    { id: 'A07', hhPct: 0.12, hhIdx: 120, roleTr: 'Sabit Gelirli Emekli',           roleEn: 'Fixed-Income Retiree',       sectorTr: 'Sosyal Güvenlik',        sectorEn: 'Pension / Fixed' },
    { id: 'A08', hhPct: 0.26, hhIdx: 260, roleTr: 'Tarım Üreticisi',                roleEn: 'Agricultural Producer',      sectorTr: 'Gıda ve Girdi Zinciri',  sectorEn: 'Agri / Food Chain' },
    { id: 'A09', hhPct: 0.56, hhIdx: 560, roleTr: 'Teknoloji Girişimcisi',          roleEn: 'Tech Startup Founder',       sectorTr: 'Girişim ve İnovasyon',   sectorEn: 'Tech & Venture' },
    { id: 'A10', hhPct: 0.82, hhIdx: 820, roleTr: 'İnşaat ve Konut Müteahhidi',     roleEn: 'Real Estate Developer',      sectorTr: 'Konut Kredisi Kanalı',   sectorEn: 'Housing Credit' },
    { id: 'A11', hhPct: 0.68, hhIdx: 680, roleTr: 'Ekonomist',                      roleEn: 'Market Economist',           sectorTr: 'Makro Analiz & Yorum',   sectorEn: 'Macro Analysis & Commentary', isAcademic: true },
    { id: 'A12', hhPct: 0.96, hhIdx: 960, roleTr: 'Yerli Üst Gelir & Varlık Sahibi', roleEn: 'High-Income Asset Holder',  sectorTr: 'Servet & Mevduat',       sectorEn: 'Wealth & Deposits' }
  ];

  function resolveHousehold(agents, spec) {
    if (!agents || !agents.length) return null;
    var n = agents.length;
    var idx = typeof spec.hhPct === 'number'
      ? Math.min(n - 1, Math.max(0, Math.floor(spec.hhPct * n)))
      : Math.min(n - 1, Math.max(0, spec.hhIdx || 0));
    return agents[idx] || agents[0];
  }

  function getAgentHighStress(a) {
    if (typeof a.hs === 'number') return a.hs;
    return (a.memory && typeof a.memory.highStressQuarters === 'number') ? a.memory.highStressQuarters : 0;
  }

  function getAgentTrust(a, fallback) {
    if (typeof a.tr === 'number') return a.tr;
    if (a.memory && typeof a.memory.trustInPolicy === 'number') return a.memory.trustInPolicy;
    return fallback !== undefined ? fallback : 66;
  }

  function createHouseholdPopulation(initialGini, initialState, customSeed) {
    var n = HOUSEHOLD_COUNT;
    var g0 = clamp(initialGini || 0.34, 0.20, 0.68);
    var sigmaY = Math.SQRT2 * invNormCDF((g0 + 1.0) / 2.0);
    var muY = Math.log(100.0) - 0.5 * sigmaY * sigmaY;
    var dep0 = initialState && typeof initialState.depositRate === 'number' ? initialState.depositRate : 9.0;
    var inf0 = initialState && typeof initialState.inflation === 'number' ? initialState.inflation : 8.5;
    var unemp0 = clamp(initialState && typeof initialState.unemployment === 'number' ? initialState.unemployment : 8.0, 2.0, 35.0) / 100.0;
    var cred0 = initialState && typeof initialState.credibility === 'number' ? initialState.credibility : 66;
    var r0 = Math.max(0.04, (dep0 + 3.0) / 100.0);

    var seed = typeof customSeed === 'number'
      ? (customSeed >>> 0)
      : (Math.round(g0 * 10000) * 31 + Math.round(inf0 * 100) * 17 + Math.round((initialState && initialState.gdp ? initialState.gdp : 800) * 7) + 2026) >>> 0;
    var rng = mulberry32(seed);

    var agents = new Array(n);
    var tierSize = n / 5;

    for (var i = 0; i < n; i++) {
      var uStrat = (i + 0.5) / n;
      var z = invNormCDF(uStrat);
      var idioJitter = (rng() - 0.5) * 0.10;
      var yd0 = Math.exp(muY + sigmaY * z + idioJitter);
      var tIdx = Math.min(4, Math.floor(i / tierSize));

      var omegaBBase = tIdx === 0 ? 0.55 : (tIdx === 1 ? 1.15 : (tIdx === 2 ? 1.35 : (tIdx === 3 ? 0.80 : 0.35)));
      var omegaB = omegaBBase * (0.78 + rng() * 0.44);
      var omegaW = (0.22 + tIdx * 0.78) * (0.80 + rng() * 0.40);
      var debt0 = omegaB * yd0 * (1 + g0);
      var wealth0 = omegaW * yd0 / Math.max(0.25, 1 - g0);
      var mpc = Math.round(clamp(0.96 - 0.11 * Math.log(Math.max(10, yd0)) + (rng() - 0.5) * 0.04, 0.28, 0.95) * 100) / 100;
      var dsti0 = Math.round(clamp(((r0 + 0.08) * debt0 / Math.max(10, yd0)) * 100, 3.0, 74.0) * 10) / 10;
      var foodShare = roundTo(clamp(0.62 - tIdx * 0.11 + (rng() - 0.5) * 0.04, 0.14, 0.68), 3);

      // Idiosyncratic employment status calibrated to macro unemployment (skewed toward lower tiers)
      var tierUnempWeight = tIdx === 0 ? 1.75 : (tIdx === 1 ? 1.25 : (tIdx === 2 ? 0.95 : (tIdx === 3 ? 0.65 : 0.40)));
      var isEmp = rng() < clamp(unemp0 * tierUnempWeight, 0.01, 0.55) ? 0 : 1;
      var isDef = (dsti0 > 68 && isEmp === 0) ? 1 : 0;

      var mutfak0 = roundTo(inf0 * (0.85 + foodShare * 0.65), 1);
      var stress0 = Math.round(clamp(18 + (4 - tIdx) * 9 + inf0 * 0.45 + (isEmp === 0 ? 14 : 0) + (rng() - 0.5) * 6, 8, 94));

      agents[i] = {
        id: i + 1,
        tier: TIERS[tIdx].tier,
        baseIncome: roundTo(yd0, 1),
        realIncome: roundTo(yd0, 1),
        prevRealIncome: roundTo(yd0, 1),
        debtStock: roundTo(debt0, 1),
        liquidWealth: roundTo(wealth0, 1),
        mpc: mpc,
        dsti: dsti0,
        foodEnergyShare: foodShare,
        mutfakEnflasyonu: mutfak0,
        stress: stress0,
        consumptionIdx: 1.0,
        emp: isEmp,
        def: isDef,
        hs: 0,
        tr: Math.round(clamp(cred0 + (rng() - 0.5) * 8, 12, 95))
      };
    }

    var repTraces = {};
    for (var s = 0; s < TEN_AGENT_SPECS.length; s++) {
      repTraces[TEN_AGENT_SPECS[s].id] = [];
    }
    return summarizePopulation(agents, repTraces, seed);
  }

  function computeLorenzAndGini(agents) {
    var n = agents.length;
    if (!n) return { gini: 0.34, palmaRatio: 1.4, points: [{ x: 0, y: 0 }, { x: 100, y: 100 }] };
    var inc = new Array(n);
    for (var k = 0; k < n; k++) {
      inc[k] = Math.max(1.0, agents[k].realIncome || 1.0);
    }
    inc.sort(function (a, b) { return a - b; });

    var total = 0, weighted = 0;
    for (var i = 0; i < n; i++) {
      total += inc[i];
      weighted += (i + 1) * inc[i];
    }
    var gini = total > 0 ? ((2 * weighted) / (n * total) - (n + 1) / n) : 0.34;
    gini = Math.round(clamp(gini, 0.18, 0.72) * 1000) / 1000;

    // Palma Ratio: Top 10% income share / Bottom 40% income share
    var bot40End = Math.max(1, Math.floor(n * 0.4));
    var top10Start = Math.min(n - 1, Math.floor(n * 0.9));
    var bot40Sum = 0, top10Sum = 0;
    for (var b = 0; b < bot40End; b++) bot40Sum += inc[b];
    for (var t = top10Start; t < n; t++) top10Sum += inc[t];
    var palmaRatio = roundTo(top10Sum / Math.max(1, bot40Sum), 2);

    // Downsampled 21-point Lorenz curve (0%, 5%, 10%, ..., 100%) for fast smooth Chart.js rendering
    var pts = [{ x: 0, y: 0 }];
    var cum = 0;
    var nextStep = 1;
    var steps = 20;
    for (var j = 0; j < n; j++) {
      cum += inc[j];
      var pct = ((j + 1) / n) * 100;
      while (nextStep <= steps && pct + 1e-9 >= (nextStep * 100) / steps) {
        pts.push({ x: Math.round((nextStep * 100) / steps), y: roundTo((cum / total) * 100, 1) });
        nextStep++;
      }
    }
    if (pts[pts.length - 1].x < 100) pts.push({ x: 100, y: 100 });
    return { gini: gini, palmaRatio: palmaRatio, points: pts };
  }

  function summarizePopulation(agents, repTraces, seed) {
    var lorenz = computeLorenzAndGini(agents);
    var sStress = 0, sCons = 0, sMutfak = 0, sDsti = 0;
    var fragileCount = 0, defaultCount = 0, unemployedCount = 0;
    var n = agents.length || 1;
    for (var i = 0; i < agents.length; i++) {
      var a = agents[i];
      sStress += a.stress;
      sCons += a.consumptionIdx;
      sMutfak += a.mutfakEnflasyonu;
      sDsti += a.dsti;
      if (a.dsti > 50) fragileCount++;
      if (a.def === 1) defaultCount++;
      if (a.emp === 0) unemployedCount++;
    }
    return {
      agents: agents,
      householdCount: agents.length,
      gini: lorenz.gini,
      palmaRatio: lorenz.palmaRatio,
      lorenzPoints: lorenz.points,
      fragileCount: fragileCount,
      defaultCount: defaultCount,
      defaultRate: roundTo((defaultCount / n) * 100, 1),
      unemployedCount: unemployedCount,
      avgStress: roundTo(sStress / n, 1),
      avgConsumptionIdx: Math.round((sCons / n) * 1000) / 1000,
      avgMutfakEnflasyonu: roundTo(sMutfak / n, 1),
      avgDsti: roundTo(sDsti / n, 1),
      repTraces: repTraces || {},
      seed: seed || 2026
    };
  }

  function stepHouseholds(pop, prevState, nextState, policy, quarter) {
    var agents = pop.agents || [];
    var n = agents.length;
    var pi = nextState.inflation;
    var growth = nextState.gdpGrowth;
    var uDelta = nextState.unemployment - prevState.unemployment;
    var targetUnemp = clamp(nextState.unemployment, 1.5, 45.0) / 100.0;
    var fxPct = ((nextState.fxRate - prevState.fxRate) / Math.max(1, prevState.fxRate)) * 100;
    var realRate = nextState.depositRate - pi;
    var loanRate = Math.max(1.5, nextState.depositRate + 3.2);
    var qNum = Number(quarter || 1);
    var rng = mulberry32(((pop.seed || 2026) + qNum * 7919) >>> 0);

    for (var i = 0; i < n; i++) {
      var a = agents[i];
      a.prevRealIncome = a.realIncome;
      var isLow = a.tier === 'low' || a.tier === 'mid_low';
      var isHigh = a.tier === 'high' || a.tier === 'mid_hi';
      var empState = typeof a.emp === 'number' ? a.emp : 1;

      // Idiosyncratic labor-market Markov transition calibrated to macro unemployment & tier vulnerability
      var tierRisk = a.tier === 'low' ? 1.55 : (a.tier === 'mid_low' ? 1.20 : (a.tier === 'mid' ? 0.95 : (a.tier === 'mid_hi' ? 0.65 : 0.35)));
      var sepProb = clamp((0.025 + Math.max(0, uDelta) * 0.018 + Math.max(0, targetUnemp - 0.06) * 0.14) * tierRisk, 0.004, 0.35);
      var findProb = clamp((0.24 - Math.max(0, uDelta) * 0.03 + Math.max(0, growth) * 0.012) / Math.max(0.6, tierRisk * 0.85), 0.05, 0.55);
      var prevEmp = empState;
      if (empState === 1 && rng() < sepProb) empState = 0;
      else if (empState === 0 && rng() < findProb) empState = 1;
      a.emp = empState;

      // v1.8.0-rc2 (E2): 4-channel Kitchen CPI (asymmetric FX pass-through, trust-loss hoarding wedge, agro-energy cycle & essentials inertia)
      var idioPriceNoise = (rng() - 0.5) * 2.4;
      var fxAsym = fxPct >= 0 ? (fxPct * 1.65) : (fxPct * 0.35);
      var foodFxPush = fxAsym * a.foodEnergyShare + Math.max(0, (policy.tariffRate || 6) - 6) * a.foodEnergyShare * 0.55;
      var trustNow = (nextState.trustIndex !== undefined ? nextState.trustIndex : (nextState.credibility || 65));
      var trustWedge = Math.max(0, 55 - trustNow) * 0.34 * a.foodEnergyShare;
      var macroFoodShock = (Math.sin(qNum * 1.15 + ((pop.seed || 2026) % 17) * 0.7) * 5.2 + Math.cos(qNum * 0.65) * 3.1) * a.foodEnergyShare;
      var targetMutfak = pi * (0.68 + a.foodEnergyShare * 0.78) + foodFxPush + trustWedge + macroFoodShock + idioPriceNoise;
      var prevMutfak = (typeof a.mutfakEnflasyonu === 'number' && isFinite(a.mutfakEnflasyonu)) ? a.mutfakEnflasyonu : pi;
      a.mutfakEnflasyonu = roundTo(clamp(0.32 * prevMutfak + 0.68 * targetMutfak, -4.0, 175.0), 1);

      var wageG = (growth / 4.0) * (isLow ? 0.55 : (isHigh ? 1.15 : 0.85));
      var inflErode = -(a.mutfakEnflasyonu - pi * 0.65) / 100.0 * (isLow ? 0.40 : 0.14);
      var jobShock = -uDelta * (isLow ? 0.022 : (isHigh ? 0.004 : 0.012));
      if (prevEmp === 1 && empState === 0) jobShock -= (isLow ? 0.11 : 0.07);
      else if (prevEmp === 0 && empState === 1) jobShock += (isLow ? 0.09 : 0.06);

      var taxDrag = -(policy.taxWedge - 30) * (isLow ? 0.0014 : 0.0008);
      var transfer = isLow ? Math.max(0, policy.govSpending - 26) * 0.0022 : 0;
      var capYield = isHigh ? Math.max(-0.02, (realRate / 400.0) * 0.45) : 0;
      var idioIncShock = (rng() - 0.5) * 0.028;

      a.realIncome = roundTo(Math.max(8.0, a.realIncome * clamp(1 + wageG / 100.0 + inflErode + jobShock + taxDrag + transfer + capYield + idioIncShock, 0.82, 1.16)), 1);
      a.liquidWealth = roundTo(Math.max(1.0, a.liquidWealth * (1 + (nextState.depositRate - pi) / 400.0 + (isHigh && fxPct > 2 ? fxPct * 0.0015 : 0))), 1);

      var annService = a.debtStock * (loanRate / 100.0 + 0.08);
      a.dsti = roundTo(clamp((annService / Math.max(10, a.realIncome)) * 100, 2.0, 92.0), 1);

      var subsistence = a.baseIncome * 0.68;
      if (a.realIncome < subsistence && a.dsti < policy.dstiLimit + 12) {
        var gap = Math.min(subsistence - a.realIncome, a.realIncome * 0.12);
        a.debtStock = roundTo(Math.min(a.realIncome * 1.12 * 1.4, a.debtStock + gap), 1);
      } else {
        a.debtStock = roundTo(Math.max(0, a.debtStock * (realRate > 3 ? 0.96 : 0.99)), 1);
      }

      var targetStress = 18 + a.mutfakEnflasyonu * (isLow ? 1.12 : 0.40) + a.dsti * 0.56 + Math.max(0, nextState.unemployment - 5) * (isLow ? 2.2 : 0.75) + (empState === 0 ? 12 : 0) - (isHigh ? Math.max(0, realRate) * 1.15 : 0);
      a.stress = Math.round(clamp(0.55 * a.stress + 0.45 * targetStress, 5, 98));

      // Individual household debt default / delinquency flag
      a.def = (a.dsti > 78 || (a.dsti > 68 && a.stress > 80)) ? 1 : 0;

      var hs = getAgentHighStress(a);
      var tr = getAgentTrust(a, nextState.credibility || 65);
      if (a.stress > 68) { hs += 1; tr = Math.max(10, tr - 5); }
      else if (a.stress < 42) { hs = Math.max(0, hs - 1); tr = Math.min(95, tr + 3); }
      a.hs = hs;
      a.tr = tr;

      var cIdx = clamp(1.06 - (a.stress / 180.0) - (hs * 0.015) - (a.def ? 0.06 : 0), 0.55, 1.22);
      a.consumptionIdx = Math.round(cIdx * 1000) / 1000;
      if (a.memory) {
        a.memory.highStressQuarters = hs;
        a.memory.trustInPolicy = tr;
        a.memory.lastConsumptionCut = Math.round((1.0 - cIdx) * 100);
      }
    }

    // Record compact 4-quarter memory traces only for the 12 representative societal profiles
    var repTraces = pop.repTraces ? Object.assign({}, pop.repTraces) : {};
    for (var s = 0; s < TEN_AGENT_SPECS.length; s++) {
      var spec = TEN_AGENT_SPECS[s];
      var rep = resolveHousehold(agents, spec);
      if (!rep) continue;
      var incPct = roundTo(((rep.realIncome - (rep.prevRealIncome || rep.realIncome)) / Math.max(1, rep.prevRealIncome || rep.realIncome)) * 100, 1);
      var arr = Array.isArray(repTraces[spec.id]) ? repTraces[spec.id].slice() : [];
      arr.push({ q: qNum, stress: rep.stress, incPct: incPct, dsti: rep.dsti, trust: getAgentTrust(rep, 65) });
      if (arr.length > 4) arr.shift();
      repTraces[spec.id] = arr;
    }

    return summarizePopulation(agents, repTraces, pop.seed);
  }

  function fmtSigned(v, dec, suffix) {
    var n = roundTo(v, dec || 1);
    return (n > 0 ? '+' : '') + n.toFixed(dec || 1) + (suffix || '');
  }

  /**
   * Deterministic Numeric-to-Prose Consistency Guard
   * Ensures zero contradictions between macro/micro numbers and agent commentary.
   */
  function auditAgentConsistency(list, state, policy, lang) {
    if (!Array.isArray(list) || !state) return list;
    var isEn = lang === 'en';
    var realRate = roundTo((state.policyRate || 0) - (state.inflation || 0), 1);
    return list.map(function (ag) {
      var q = String(ag.quote || '');
      q = q.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '').trim();
      if (realRate >= 0) {
        if (!isEn && /negatif reel (getiri|faiz)|reel faiz negatif/i.test(q)) {
          q = q.replace(/negatif reel getiri/gi, 'pozitif reel getiri (+%' + realRate.toFixed(1) + ')');
          q = q.replace(/negatif reel faiz/gi, 'pozitif reel faiz (+%' + realRate.toFixed(1) + ')');
          q = q.replace(/reel faiz negatif/gi, 'reel faiz pozitif (+%' + realRate.toFixed(1) + ')');
        }
        if (isEn && /negative real (yield|rate)/i.test(q)) {
          q = q.replace(/negative real (yield|rate)/gi, 'positive real $1 (+' + realRate.toFixed(1) + '%)');
        }
      }
      if (ag.id === 'A02' && typeof ag.dsti === 'number') {
        if (ag.dsti >= 75 && /yaklaşık yarısı|roughly half/i.test(q)) {
          q = isEn
            ? ('Debt service (' + ag.dsti.toFixed(0) + '%) consumes nearly my entire income; facing acute refinancing pressure.')
            : ('Gelirimin neredeyse tamamı (%' + ag.dsti.toFixed(0) + ') kredi taksitlerine gidiyor; akut yapılandırma baskısı altındayım.');
        } else if (ag.dsti < 40 && /neredeyse tamamı|yarısından fazlası|nearly my entire|more than half/i.test(q)) {
          q = isEn
            ? ('Debt service (' + ag.dsti.toFixed(0) + '%) remains manageable within household cash flow.')
            : ('Borç yüküm (%' + ag.dsti.toFixed(0) + ') şimdilik hanehalkı nakit akışı içinde yönetilebilir seviyede.');
        }
      }
      ag.quote = q;
      return ag;
    });
  }

  function getTenAgentReactions(pop, state, prevState, policy, prevPolicy, lang, guidanceResult) {
    var isEn = lang === 'en';
    state = state || {};
    policy = policy || {};
    var ag = (pop && Array.isArray(pop.agents)) ? pop.agents : [];
    var p0 = prevPolicy || policy;
    var s0 = prevState || state;
    var fallbackHh = {
      realIncome: 100,
      prevRealIncome: 100,
      debtStock: 0,
      dsti: 25,
      liquidWealth: 50,
      mutfakEnflasyonu: Number(state.inflation || 0),
      stress: 40,
      memory: { trace: [] }
    };
    function safeHh(spec) {
      return resolveHousehold(ag, spec) || ag[0] || fallbackHh;
    }

    var dRate = roundTo(Number(policy.policyRate || 0) - Number(p0.policyRate || 0), 2);
    var dSpend = roundTo(Number(policy.govSpending || 0) - Number(p0.govSpending || 0), 1);
    var dLtv = Math.round(Number(policy.ltvLimit || 0) - Number(p0.ltvLimit || 0));
    var dTax = Math.round(Number(policy.taxWedge || 0) - Number(p0.taxWedge || 0));
    var dCorp = Math.round(Number(policy.corpTaxRate || 0) - Number(p0.corpTaxRate || 0));
    var dFxPct = roundTo(((Number(state.fxRate || 1) - Number(s0.fxRate || 1)) / Math.max(0.5, Number(s0.fxRate || 1))) * 100, 1);
    var dCpi = roundTo(Number(state.inflation || 0) - Number(s0.inflation || 0), 1);
    var realRate = roundTo(Number(state.policyRate || 0) - Number(state.inflation || 0), 1);
    var realDepRate = roundTo(Number(state.depositRate !== undefined ? state.depositRate : (state.policyRate || 0)) - Number(state.inflation || 0), 1);
    var loanRate = roundTo(Number(state.commercialLoanRate || (Number(state.depositRate || 0) + 3.1 + Number(state.cds || 0) / 260.0)), 1);
    var breach = guidanceResult && guidanceResult.breach;

    function buildEntry(spec, customStress, metricLabel, metricVal, quoteTr, quoteEn, driverTr, driverEn) {
      var hh = safeHh(spec);
      var incPct = roundTo(((hh.realIncome - (hh.prevRealIncome || hh.realIncome)) / Math.max(1, hh.prevRealIncome || hh.realIncome)) * 100, 1);
      var stress = Math.round(clamp(customStress, 5, 98));
      var memStreak = getAgentHighStress(hh);
      var hhTrust = getAgentTrust(hh, state.credibility || 65);
      var streakTr = memStreak >= 2 ? ' Üstelik bu baskı üst üste ' + memStreak + ' çeyrektir yakamızı bırakmıyor.' : '';
      var streakEn = memStreak >= 2 ? ' Worse, this squeeze has now dragged on for ' + memStreak + ' straight quarters.' : '';
      var trace = (pop && pop.repTraces && pop.repTraces[spec.id])
        ? pop.repTraces[spec.id]
        : ((hh.memory && hh.memory.trace) || []);
      return {
        id: spec.id,
        code: spec.id,
        roleTr: spec.roleTr,
        roleEn: spec.roleEn,
        sectorTr: spec.sectorTr,
        sectorEn: spec.sectorEn,
        stress: stress,
        trust: Math.round(clamp((hhTrust * 0.45) + ((state.trustIndex !== undefined ? state.trustIndex : (state.credibility || 65)) * 0.55), 5, 98)),
        expectationRegime: state.expectationRegime || ((state.trustIndex !== undefined ? state.trustIndex : (state.credibility || 65)) >= 68 ? 'rational' : ((state.trustIndex !== undefined ? state.trustIndex : (state.credibility || 65)) >= 45 ? 'mixed' : 'adaptive')),
        isAcademic: !!spec.isAcademic,
        realIncome: hh.realIncome,
        incPct: incPct,
        debtStock: hh.debtStock,
        dsti: hh.dsti,
        liquidWealth: hh.liquidWealth,
        mutfakEnflasyonu: hh.mutfakEnflasyonu,
        trace: trace,
        metricLabel: metricLabel,
        metricVal: metricVal,
        driverTr: driverTr,
        driverEn: driverEn,
        quote: (isEn ? quoteEn + streakEn : quoteTr + streakTr)
      };
    }

    var h1 = safeHh(TEN_AGENT_SPECS[0]);
    var h2 = safeHh(TEN_AGENT_SPECS[1]);
    var h3 = safeHh(TEN_AGENT_SPECS[2]);
    var h7 = safeHh(TEN_AGENT_SPECS[6]);
    var h11 = safeHh(TEN_AGENT_SPECS[10]);
    var h12 = safeHh(TEN_AGENT_SPECS[11]);
    var list = [];

    // A01: Minimum-Wage Worker
    var a1Tr = dTax > 0
      ? 'Bordrodaki vergi kesintisi artınca elime geçen net maaş daha ayın ortasında eridi. Pazar filesini doldurmak zorlaştı; kira ve elektrik dışındaki her harcamayı kestik.'
      : (h1.mutfakEnflasyonu > 24
        ? 'Market etiketleri neredeyse her hafta değişiyor; maaş elimize geçmeden mutfak ve kira yutuyor. Çocukların okul ve ulaşım masrafı dışında tek kuruş harcayamıyoruz.'
        : (dCpi <= -1.0
          ? 'Pazardaki fiyat artışlarının yavaşlaması evde biraz nefes aldırdı, ama hâlâ ay sonunu kredi kartına yüklenmeden çıkarmak için ince hesap yapıyoruz.'
          : (h1.mutfakEnflasyonu > 12
            ? 'Temel gıda ve faturalar bütçemizi zorlamaya devam ediyor; iş güvencesini koruyup ek borca girmemeye çalışıyoruz.'
            : 'Fiyatlar nispeten sakin seyrediyor; mutfak bütçemizi dengeleyip kenara ufak da olsa acil durum payı ayırabiliyoruz.')));
    var a1En = dTax > 0
      ? 'Higher payroll taxes shrank my take-home pay right away. Filling the grocery cart is tougher now, so we cut everything outside rent and utilities.'
      : (h1.mutfakEnflasyonu > 24
        ? 'Grocery prices keep jumping before payday even arrives. Between rent, bills, and commuting, there is zero room left for anything discretionary.'
        : (dCpi <= -1.0
          ? 'Slower price hikes at the supermarket finally gave our household a breather, though we still watch every receipt to stay off credit card debt.'
          : 'Essentials remain manageable for now; we are keeping household spending disciplined and avoiding new borrowing.'));
    list.push(buildEntry(TEN_AGENT_SPECS[0], h1.stress, isEn ? 'Kitchen CPI' : 'Mutfak Enf.', isEn ? (h1.mutfakEnflasyonu.toFixed(1) + '%') : ('%' + h1.mutfakEnflasyonu.toFixed(1)), a1Tr, a1En,
      'Mutfak Enflasyonu ve Vergi Kesintisi', 'Food Prices & Labor Tax Wedge'));

    // A02: Indebted Middle-Income
    var a2Tr = h2.dsti >= 70
      ? 'Maaşın neredeyse tamamı kredi ve kart taksitlerine gidiyor; bir taksiti kapatmak için diğerini ötelemek zorunda kalıyoruz. Bankayla yapılandırma masasına oturmadan bu yük taşınmaz.'
      : (h2.dsti >= 54
        ? 'Gelirimizin yarısından fazlası taksitlere bağlandı; tatili, dışarıda yemeği ve tüm beyaz eşya planlarını rafa kaldırdık.' + (dRate >= 1.0 ? ' Son faiz artışı borç çevirmeyi iyice ağırlaştırdı.' : '')
        : (dRate <= -1.0
          ? 'Faizlerdeki gevşeme yeni taksit planlarımızı biraz rahatlattı; yine de mevcut borç stokunu eritmeden yeni krediye girmeyi düşünmüyoruz.'
          : 'Taksit ödemelerimizi şimdilik aksatmadan çeviriyoruz ama kredi kartı limitlerine dokunmadan temkinli harcama dönemindeyiz.'));
    var a2En = h2.dsti >= 70
      ? 'Almost my entire paycheck disappears into loan and card installments. Without restructuring with the bank, keeping up with monthly payments is becoming unsustainable.'
      : (h2.dsti >= 54
        ? 'More than half of our household income is locked into debt service; we have frozen vacations, dining out, and major purchases.' + (dRate >= 1.0 ? ' The latest rate hike made refinancing even heavier.' : '')
        : (dRate <= -1.0
          ? 'Lower borrowing costs eased our refinancing pressure slightly, though we are focused on paying down existing balances first.'
          : 'Monthly installments remain under control for now, and we are keeping credit card usage tightly capped.'));
    list.push(buildEntry(TEN_AGENT_SPECS[1], h2.stress, 'DSTI', '%' + h2.dsti.toFixed(0), a2Tr, a2En,
      'Tüketici Kredisi ve Borç Servisi', 'Consumer Credit & Debt Service'));

    // A03: SME Business Owner
    var smeStress = clamp(h3.stress + (loanRate - 14) * 1.1 + (policy.corpTaxRate - 22) * 1.6 - (state.pmi - 50) * 1.8, 10, 96);
    var a3Tr = dCorp > 0
      ? 'Kurumlar vergisindeki artış ve yüksek ticari kredi maliyeti elimizdeki nakit tamponu eritti. Yeni tezgâh yatırımını iptal edip sadece mevcut siparişleri çevirmeye odaklandık.'
      : (loanRate > 35 || dRate >= 1.5
        ? 'Ticari kredi maliyetleri işletme sermayesini ciddi biçimde sıkıştırıyor. Müşteri vadeleri uzarken tedarikçi çeklerini aksatmamak için stokları eritiyor, yeni işe alımı bekletiyoruz.'
        : (state.pmi < 48.5
          ? 'İç piyasada sipariş defteri zayıfladı; fazla mesaileri kaldırıp vardiya planını daralttık. Nakit akışını korumak şu an en büyük önceliğimiz.'
          : 'Atölyede sipariş akışı dengeli; finansmana erişim öngörülebilir kaldıkça kapasite kullanımımızı ve istihdamı koruyoruz.'));
    var a3En = dCorp > 0
      ? 'The corporate tax hike alongside steep commercial loan costs squeezed our cash buffer. We shelved new machinery orders and shifted strictly to protecting working capital.'
      : (loanRate > 35 || dRate >= 1.5
        ? 'Financing working capital has become genuinely expensive. With receivables stretching out, we are trimming inventory and pausing new hires to meet payroll cleanly.'
        : (state.pmi < 48.5
          ? 'Domestic order books have softened noticeably; we scaled back overtime shifts and are guarding cash flow tightly.'
          : 'Order flow is steady on the shop floor; predictable credit access lets us maintain capacity and keep our workforce intact.'));
    list.push(buildEntry(TEN_AGENT_SPECS[2], smeStress, 'PMI', Number(state.pmi != null ? state.pmi : 50).toFixed(1), a3Tr, a3En,
      'İşletme Sermayesi ve İç Talep', 'Working Capital & Domestic Demand'));

    // A04: Exporting Industrialist
    var tariffVal = Number(policy.tariffRate !== undefined ? policy.tariffRate : 6.0);
    var subsidyVal = Number(policy.exportSubsidy !== undefined ? policy.exportSubsidy : 2.0);
    var rqEff = (policy.rediscountQuota || 4) > 20 ? ((policy.rediscountQuota || 4) / 15.0) : (policy.rediscountQuota || 4);
    var expStress = clamp(45 - dFxPct * 2.2 + (state.reer - 95) * 0.9 - (rqEff - 4) * 1.1 + Math.max(0, tariffVal - 10) * 1.15 - (subsidyVal - 2) * 1.6 + state.cds * 0.03, 12, 95);
    var a4Tr = tariffVal >= 16
      ? 'Yüksek gümrük tarifeleri ithal ara malı maliyetlerimizi artırdı; ayrıca ticaret ortaklarının misilleme riski Avrupa ihalelerindeki sipariş defterimizi baskılıyor.'
      : (subsidyVal >= 6
        ? 'İhracat teşvik ve vergi iadesindeki artış dış pazarlarda fiyat rekabetimizi güçlendirdi; yeni ihracat hatlarına kapasite ayırmaya başladık.'
        : (state.reer > 103
          ? 'Reel kurun aşırı değerli seyretmesi Avrupa pazarındaki fiyat tutturma gücümüzü zorluyor; alıcılar rakip ülkelere kaymadan kâr marjımızdan fedakârlık etmek zorunda kalıyoruz.'
          : (dFxPct > 2.5
            ? 'Kurdaki hızlı hareket ihracat gelirini kâğıt üzerinde büyütse de ithal hammadde ve enerji faturasını anında şişiriyor; uzun vadeli kontratlara fiyat vermekte zorlanıyoruz.'
            : 'Kurun öngörülebilir bantta kalması, makul gümrük rejimi ve reeskont finansmanına erişim dış müşterilerle yıllık sözleşmeleri güvenle bağlamamızı sağlıyor.')));
    var a4En = tariffVal >= 16
      ? 'Steep import tariffs raised our intermediate input costs while partner retaliation risks are weighing on overseas tender volumes.'
      : (subsidyVal >= 6
        ? 'Stronger export rebates improved our landed pricing abroad, allowing us to allocate fresh capacity to overseas order books.'
        : (state.reer > 103
          ? 'An overly strong real exchange rate is squeezing our competitiveness in European tenders; we are trimming margins just to keep long-standing buyers.'
          : (dFxPct > 2.5
            ? 'Sharp currency swings inflate imported raw-material and energy bills overnight, making it hard to quote fixed prices on multi-quarter export contracts.'
            : 'Predictable FX conditions, balanced trade policy, and steady rediscount credit let us lock in overseas contracts with stable margins.')));
    list.push(buildEntry(TEN_AGENT_SPECS[3], expStress, 'REER', Number(state.reer != null ? state.reer : 100).toFixed(1), a4Tr, a4En,
      'Döviz Öngörülebilirliği ve Dış Siparişler', 'FX Competitiveness & Export Orders'));

    // A05: Commercial Bank CEO
    var bankStress = clamp(25 + state.npl * 4.5 + (policy.tlReserveReq - 10) * 1.4 - (state.car - 12) * 2.2 + Math.max(0, 2.5 - state.nim) * 10, 10, 96);
    var a5Tr = state.npl > 6.5
      ? 'Kredi komitesinde tahsilat riskleri gündemin ilk sırasında; takipteki alacakların yükselişi karşılık giderlerini büyüttü. Riskli sektörlere yeni limit açmıyor, teminat şartlarını sıkılaştırıyoruz.'
      : (policy.tlReserveReq >= 18
        ? 'Yüksek zorunlu karşılık oranları bilançodaki serbest likiditeyi daraltıyor. Fonlama maliyetini dengelemek için seçici kredi politikasına geçtik ve kredi standartlarını yükselttik.'
        : 'Sermaye yeterliliğimiz ve net faiz marjımız güçlü bir tampon sunuyor; sağlıklı nakit akışına sahip reel sektör firmalarına seçici kredi desteğini sürdürüyoruz.');
    var a5En = state.npl > 6.5
      ? 'Asset quality is front and center at our credit committee; rising delinquencies forced higher loan-loss provisions and tighter collateral requirements across cyclical sectors.'
      : (policy.tlReserveReq >= 18
        ? 'Elevated reserve requirements are absorbing free liquidity on our balance sheet, leading us to tighten underwriting standards and prioritize prime borrowers.'
        : 'Strong capital buffers and healthy net interest margins allow us to keep extending selective credit to resilient corporate borrowers.');
    list.push(buildEntry(TEN_AGENT_SPECS[4], bankStress, 'NPL / CAR', Number(state.npl != null ? state.npl : 3.5).toFixed(1) + '% / ' + Number(state.car != null ? state.car : 16).toFixed(0) + '%', a5Tr, a5En,
      'Likidite, Karşılıklar ve Kredi Kalitesi', 'Liquidity, Provisions & Asset Quality'));

    // A06: Foreign Portfolio Investor
    var fpiStress = clamp(22 + state.cds * 0.08 - realRate * 2.4 + (breach ? 22 : 0) - (state.credibility - 50) * 0.4, 8, 98);
    var a6Tr = breach
      ? 'Merkez Bankasının sözlü yönlendirmesiyle fiili faiz kararı çelişince piyasa güveni zedelendi. Yerel tahvil ağırlığını azaltıp kur korumalı defansif pozisyona geçtik.'
      : (realRate > 2.0 && state.cds < 300
        ? 'Pozitif reel getiri ve gerileyen ülke risk primi Londra ve New York masalarında yerel tahvillere ilgiyi artırdı; kademeli sermaye girişi sürüyor.'
        : (realRate < -1.5
          ? 'Enflasyonun gerisinde kalan politika faizi ve yüksek risk primi nedeniyle yerel para cinsi varlıklardan çıkış yapıp kısa vadeli nakde çekiliyoruz.'
          : 'Para politikasındaki kararlılığı ve rezerv birikimini yakından izliyoruz; uzun vadeli tahvil alımı için enflasyonda kalıcı düşüş teyidi bekliyoruz.'));
    var a6En = breach
      ? 'The gap between central bank forward guidance and actual rate action dented institutional credibility; our desk trimmed local bond duration and added FX hedges.'
      : (realRate > 2.0 && state.cds < 300
        ? 'Positive real yields and tighter sovereign spreads are attracting steady foreign inflows into local-currency bonds.'
        : (realRate < -1.5
          ? 'With policy rates lagging inflation and spreads elevated, we are reducing local-currency exposure and rotating into defensive liquidity.'
          : 'We are watching reserve adequacy and policy follow-through closely before extending duration in local sovereign paper.'));
    list.push(buildEntry(TEN_AGENT_SPECS[5], fpiStress, 'CDS', state.cds + 'bp', a6Tr, a6En,
      'Ülke Risk Primi ve Merkez Bankası Güvenilirliği', 'Sovereign Spread & CB Credibility'));

    // A07: Fixed-Income Retiree
    var a7Tr = state.inflation > 25
      ? 'Yıllarca çalışıp aldığımız emekli maaşı ayın ilk haftasında kira, doğalgaz ve eczane farkına gidiyor. Pazara akşam saatinde çıkıp fileyi yarı yarıya doldurabiliyoruz; bu pahalılıkla nefes almak çok zor.'
      : (state.inflation > 14
        ? 'Sabit maaşla geçinmek her ay biraz daha güçleşiyor; misafirlikten, sosyal hayattan çoktan vazgeçtik, sadece temel gıda ve ilaç masrafını denkleştirmeye uğraşıyoruz.'
        : (dCpi < -0.5
          ? 'Fiyat artışlarının hız kesmesi uzun zaman sonra içimizi biraz rahatlattı; maaşımızın alım gücü nihayet daha fazla erimiyor.'
          : 'Fiyatlar kontrollü kaldığı sürece emekli maaşımızla kendi yağımızda kavrulup çocuklara yük olmadan geçinebiliyoruz.'));
    var a7En = state.inflation > 25
      ? 'My fixed pension disappears within the first week on rent, heating bills, and pharmacy co-pays. At the neighborhood market we cut our shopping list in half just to get through the month.'
      : (state.inflation > 14
        ? 'Living on a fixed pension feels tighter every month; we have given up small comforts and focus strictly on groceries and medicine.'
        : (dCpi < -0.5
          ? 'Seeing price increases finally slow down brings real relief—our monthly pension is no longer losing ground every week.'
          : 'With prices holding steady, our fixed retirement income covers daily necessities comfortably and predictably.'));
    list.push(buildEntry(TEN_AGENT_SPECS[6], h7.stress, isEn ? 'Trust' : 'Güven', getAgentTrust(h7, 65) + '/100', a7Tr, a7En,
      'Sabit Maaş Alım Gücü ve Gıda/İlaç Fiyatları', 'Fixed Pension Purchasing Power'));

    // A08: Agricultural Producer
    var agriStress = clamp(32 + Math.max(0, dFxPct) * 3.5 + (loanRate - 12) * 1.1 + state.inflation * 0.55 - (policy.govSpending - 24) * 1.2, 12, 95);
    var a8Tr = dFxPct > 2.0
      ? 'Mazot, gübre ve ilaç fiyatları dövizle birlikte anında tırmandı. Tarlayı sürmeden maliyet katlanınca gelecek sezon ekim alanını daraltmayı düşünen çiftçi sayısı artıyor.'
      : (loanRate > 35
        ? 'Zirai kredi faizleri hasat gelirini aşma noktasına geldi; yeni traktör ve sulama yatırımlarını durdurup sadece mevcut tarlayı döndürmeye çalışıyoruz.'
        : (dSpend > 0.5
          ? 'Tarımsal desteklerin ve bütçe katkısının artması gübre-mazot yükünü biraz hafifletti; yeni hasat sezonu için üretim planımız olumlu.'
          : 'Girdi maliyetleri ve finansman koşulları dengede; tarladan sofraya gıda arzını aksatmadan sürdürebiliyoruz.'));
    var a8En = dFxPct > 2.0
      ? 'Diesel, fertilizer, and seed costs surged right alongside the currency. With planting costs jumping ahead of harvest, many farms are considering cutting acreage next season.'
      : (loanRate > 35
        ? 'Farm financing rates are eating deeply into harvest margins; we have paused irrigation and equipment upgrades to keep operating costs down.'
        : 'Input costs and seasonal credit remain workable, allowing us to keep planting schedules and food supply on track.');
    list.push(buildEntry(TEN_AGENT_SPECS[7], agriStress, isEn ? 'FX Cost' : 'Kur Etkisi', fmtSigned(dFxPct, 1, '%'), a8Tr, a8En,
      'Mazot/Gübre Maliyeti ve Zirai Finansman', 'Fuel/Fertilizer Costs & Farm Credit'));

    // A09: Tech Startup Founder
    var techStress = clamp(30 + state.cds * 0.06 + (policy.corpTaxRate - 20) * 1.5 - state.capitalFlow * 2.5 - state.gdpGrowth * 2.0, 10, 94);
    var a9Tr = state.cds > 320 || realRate < -3
      ? 'Ülke risk priminin yüksekliği yabancı yatırım fonlarının yatırım turlarını ertelemesine yol açtı. Nakit ömrünü uzatmak için ürün gelirini hızla döviz bazlı yurt dışı SaaS müşterilerine kaydırıyoruz.'
      : (dRate > 2.0
        ? 'Yükselen faiz ortamı teknoloji değerlemelerini baskılıyor; agresif büyüme yerine kârlılık ve disiplinli nakit yönetimine geçtik.'
        : 'Öngörülebilir makro zemin ve artan sermaye ilgisi yeni yazılım mühendisi istihdamı ile Ar-Ge yol haritamızı hızlandırıyor.');
    var a9En = state.cds > 320 || realRate < -3
      ? 'Elevated country risk has international venture funds delaying term sheets. We are extending runway by accelerating FX-denominated SaaS exports.'
      : (dRate > 2.0
        ? 'Higher interest rates are compressing startup valuations, so we pivoted from blitzscaling to unit profitability and leaner cash burn.'
        : 'Predictable macro conditions and supportive capital flows let us expand R&D and hire senior engineering talent.');
    list.push(buildEntry(TEN_AGENT_SPECS[8], techStress, isEn ? 'Cap. Flow' : 'Sermaye', fmtSigned(state.capitalFlow, 1, 'B'), a9Tr, a9En,
      'Yatırım Fonları ve Ülke Risk Primi', 'Venture Funding & Sovereign Risk'));

    // A10: Real Estate Developer
    var reStress = clamp(35 + (75 - policy.ltvLimit) * 1.3 + (loanRate - 12) * 1.5 + (45 - policy.dstiLimit) * 0.9 - state.gdpGrowth * 1.8, 10, 96);
    var a10Tr = dLtv <= -5 || loanRate > 28
      ? 'Yüksek konut kredisi faizleri ve sıkı kredi/değer tavanı yüzünden satış ofislerinde ipotekli alıcı neredeyse durdu. Yeni şantiye ruhsatlarını ve kule vinç kurulumlarını ileri tarihe erteledik.'
      : (dLtv >= 5
        ? 'Konut kredisi limitlerinin esnetilmesi beklemedeki alıcıları yeniden satış ofislerine çekti; mevcut konut stokumuz hızla eriyor.'
        : 'Demir-çimento maliyetleri ve kredi talebi dengeli ilerliyor; mevcut projeleri planlanan teslim takvimine uygun sürdürüyoruz.');
    var a10En = dLtv <= -5 || loanRate > 28
      ? 'Steep mortgage rates and tight LTV caps have brought financed homebuyer traffic to a near standstill; we postponed new groundbreakings and crane deployments.'
      : (dLtv >= 5
        ? 'Relaxed mortgage LTV limits brought sidelined buyers back to showrooms, accelerating inventory turnover.'
        : 'Construction input costs and mortgage demand are balanced enough to keep ongoing deliveries on schedule.');
    list.push(buildEntry(TEN_AGENT_SPECS[9], reStress, isEn ? 'Cap / Loan' : 'Limit / Kredi', policy.ltvLimit + '% / ' + loanRate + '%', a10Tr, a10En,
      'İpotekli Konut Talebi ve Kredi Üst Limiti', 'Mortgage Demand & Loan Cap'));

    // A11: University Economist
    var gTrust = Math.round(clamp(state.trustIndex !== undefined ? state.trustIndex : (state.credibility || 65), 5, 98));
    var regKey = state.expectationRegime || (gTrust >= 68 ? 'rational' : (gTrust >= 45 ? 'mixed' : 'adaptive'));
    var regTr = regKey === 'rational' ? 'Rasyonel' : (regKey === 'mixed' ? 'Karma' : 'Uyarlayıcı');
    var regEn = regKey === 'rational' ? 'Rational' : (regKey === 'mixed' ? 'Mixed' : 'Adaptive');
    var spread = roundTo(loanRate - policy.policyRate, 1);
    var broken = !!state.transmissionBroken || gTrust < 45;
    var acadStress = Math.round(clamp(h11.stress * 0.55 + (100 - gTrust) * 0.45 + (broken ? 10 : 0), 8, 96));
    var a11Tr = broken
      ? 'Piyasada aktarım kanalı ciddi şekilde tıkanmış durumda: politika faizi ile ticari kredi faizi arasındaki makas ' + spread.toFixed(1) + ' puana çıktı. Küçük bir ipucu: sadece sözlü yönlendirme yetmez, reel faizi net pozitife çekip rezerv erimesini durdurmadan beklentiler düzelmez.'
      : (breach
        ? 'Merkez Bankasının söylediği ile yaptığı çelişince piyasa bunu anında fiyatlıyor. İpucu: önümüzdeki 1–2 çeyrekte sözlü yönlendirme ile faiz adımını aynı yönde tutarsan güven endeksini hızla toparlayabilirsin.'
        : (regKey === 'rational'
          ? 'Makro tablo şu an dengeli ve güven endeksi ' + gTrust + '/100 seviyesinde. Dikkat edilmesi gereken sürpriz: faizi erken indirirsen 2 çeyrek gecikmeyle enflasyon tekrar başını kaldırabilir; kademeli gitmek en güvenli yol.'
          : 'Göstergeler ilk bakışta sakin görünse de beklentiler hâlâ kırılgan (' + gTrust + '/100). İpucu: kamu harcaması veya likidite tarafında gevşeme yaparsan faiz artışının etkisini kendi elinle törpülemiş olursun.'));
    var a11En = broken
      ? 'Monetary transmission is visibly impaired: the policy-to-loan spread widened to ' + spread.toFixed(1) + ' pp. Quick tip: verbal guidance alone will not fix this—positive real rates and stopping reserve burn are needed to re-anchor expectations.'
      : (breach
        ? 'Markets immediately price in contradictions between words and actions. Tip: aligning your forward guidance with actual rate moves over the next 1–2 quarters is the fastest way to rebuild credibility.'
        : (regKey === 'rational'
          ? 'Macro fundamentals look steady with trust at ' + gTrust + '/100. Watch out for a classic trap: cutting rates too early can reignite inflation two quarters later due to transmission lags.'
          : 'Surface indicators look calm, yet expectations remain fragile (' + gTrust + '/100). Tip: loosening fiscal spending or bond liquidity now would offset your rate stance.'));
    list.push(buildEntry(TEN_AGENT_SPECS[10], acadStress, isEn ? 'Regime' : 'Beklenti', isEn ? regEn : regTr, a11Tr, a11En,
      'Makro Görünüm ve Politika İpucu', 'Macro Outlook & Policy Hint'));

    // A12: Domestic High-Income Asset Holder (12th societal group — top-decile wealth, deposit yield & Palma balance)
    var assetStress = Math.round(clamp(22 - realDepRate * 2.2 + Math.max(0, dFxPct) * 1.4 + state.cds * 0.04 + Math.max(0, policy.corpTaxRate - 24) * 1.2 + (breach ? 10 : 0), 8, 92));
    var a12Tr = realDepRate >= 2.5
      ? 'Pozitif reel mevduat getirisi (+%' + realDepRate.toFixed(1) + ') tasarruflarımızı yerel para cinsi vadeli mevduatta ve devlet tahvilinde tutmayı cazip kılıyor; dövize veya gayrimenkule kaçma ihtiyacımız azaldı.'
      : (realDepRate < -2.0
        ? 'Enflasyonun altında kalan mevduat getirisi birikimlerimizi hızla eritiyor; portföyümüzü enflasyona karşı korumak için döviz, altın ve gayrimenkul varlıklarına kaydırıyoruz.'
        : (dFxPct > 2.5
          ? 'Kurdaki oynaklık yerel finansal varlıkların reel değerini belirsizleştiriyor; yeni yatırım ve tüketim harcamalarını bekletip likit döviz tamponunu artırıyoruz.'
          : 'Mevduat getirisi ile enflasyon arasındaki denge şimdilik servetimizi koruyor; vergi politikası ve risk primi öngörülebilir kaldıkça yerli sermaye piyasasında pozisyonumuzu sürdürüyoruz.'));
    var a12En = realDepRate >= 2.5
      ? 'Positive real deposit yields (+' + realDepRate.toFixed(1) + '%) make keeping savings in local-currency term deposits and sovereign paper attractive, reducing our urge to hedge into FX or property.'
      : (realDepRate < -2.0
        ? 'Deposit yields lagging inflation are eroding our liquid wealth; we are rotating savings out of local cash into FX, gold, and hard assets to preserve purchasing power.'
        : (dFxPct > 2.5
          ? 'Exchange-rate volatility is clouding real returns on domestic assets; we are holding off on new capital commitments and expanding our liquid FX buffer.'
          : 'The balance between deposit returns and inflation is preserving our portfolio for now; as long as tax rules and risk spreads stay predictable, we remain invested domestically.'));
    list.push(buildEntry(TEN_AGENT_SPECS[11], assetStress, isEn ? 'Real Yield' : 'Reel Getiri', fmtSigned(realDepRate, 1, '%'), a12Tr, a12En,
      'Reel Mevduat Getirisi ve Servet Koruması', 'Real Deposit Yield & Wealth Preservation'));

    return auditAgentConsistency(list, state, policy, lang);
  }

  function getPersonaReactions(pop, state, policy, lang, prevState, prevPolicy, guidanceResult) {
    return getTenAgentReactions(pop, state, prevState, policy, prevPolicy, lang, guidanceResult);
  }

  async function enrichWithByokLLM(agents, state, policy, lang, prevState) {
    if (root.EconChessAI && typeof root.EconChessAI.enrichTenAgentsBatch === 'function') {
      var res = await root.EconChessAI.enrichTenAgentsBatch(agents, state, policy, prevState || null, lang);
      if (res && Array.isArray(res.agents)) {
        res.agents = auditAgentConsistency(res.agents, state, policy, lang);
      }
      return res;
    }
    return { used: false, agents: auditAgentConsistency(agents, state, policy, lang) };
  }

  var api = {
    HOUSEHOLD_COUNT: HOUSEHOLD_COUNT,
    TEN_AGENT_SPECS: TEN_AGENT_SPECS,
    getTierMeta: getTierMeta,
    createHouseholdPopulation: createHouseholdPopulation,
    computeLorenzAndGini: computeLorenzAndGini,
    stepHouseholds: stepHouseholds,
    getTenAgentReactions: getTenAgentReactions,
    getPersonaReactions: getPersonaReactions,
    auditAgentConsistency: auditAgentConsistency,
    enrichWithByokLLM: enrichWithByokLLM
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.EconChessAgents = api;
})(typeof window !== 'undefined' ? window : globalThis);
