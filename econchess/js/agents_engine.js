/* === agents_engine.js === */
/**
 * EconChess Platform v1.9.0 — 1,000 Heterogeneous Monte Carlo Micro-Agents Partitioned Across 12 Authentic Societal Cohorts
 * Single Source of Truth (SSOT): card stress/trust/income === modal header === balance-sheet trace history (zero divergence).
 * Seeded reproducible PRNG, stratum-authentic economic channels, 21-point Lorenz & Palma ratio, AI Cohort Payload Bridge,
 * and Persona-Voice Consistency Guard (zero economist jargon for workers, retirees, or farmers). Zero Emojis.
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

  // Deterministic seeded PRNG (Mulberry32) for reproducible Monte Carlo micro-agent transitions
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

  // 12 Societal Cohorts (A01-A12): contiguous, non-overlapping partition of all 1,000 micro-agents (sum === 1000)
  // Ordered in display order A01..A12; startIdx..endIdx map to income-sorted indices [0..999]
  var TEN_AGENT_SPECS = [
    { id: 'A01', startIdx: 0,   endIdx: 179, count: 180, hhPct: 0.09,  hhIdx: 90,  foodBase: 0.62, omegaB: 0.55, omegaW: 0.22, everydayVoice: true,  roleTr: 'Asgari Ücretli İşçi',            roleEn: 'Minimum-Wage Worker',        sectorTr: 'Hanehalkı / Emek',       sectorEn: 'Household / Labor' },
    { id: 'A02', startIdx: 420, endIdx: 569, count: 150, hhPct: 0.495, hhIdx: 495, foodBase: 0.42, omegaB: 1.55, omegaW: 0.85, everydayVoice: false, roleTr: 'Orta Gelirli Borçlu',            roleEn: 'Indebted Middle-Income',     sectorTr: 'Tüketici Kredisi',       sectorEn: 'Consumer Credit' },
    { id: 'A03', startIdx: 610, endIdx: 729, count: 120, hhPct: 0.67,  hhIdx: 670, foodBase: 0.31, omegaB: 1.30, omegaW: 1.85, everydayVoice: false, roleTr: 'KOBİ Sahibi',                    roleEn: 'SME Business Owner',         sectorTr: 'İç Pazar / İmalat',      sectorEn: 'Domestic SME' },
    { id: 'A04', startIdx: 760, endIdx: 829, count: 70,  hhPct: 0.795, hhIdx: 795, foodBase: 0.22, omegaB: 1.15, omegaW: 2.55, everydayVoice: false, roleTr: 'İhracatçı Sanayici',             roleEn: 'Exporting Industrialist',    sectorTr: 'Dış Ticaret / Sanayi',   sectorEn: 'Export / Industry' },
    { id: 'A05', startIdx: 880, endIdx: 919, count: 40,  hhPct: 0.90,  hhIdx: 900, foodBase: 0.16, omegaB: 0.45, omegaW: 3.30, everydayVoice: false, roleTr: 'Ticari Banka Genel Müdürü',      roleEn: 'Commercial Bank CEO',        sectorTr: 'Bankacılık Sektörü',     sectorEn: 'Banking Sector' },
    { id: 'A06', startIdx: 920, endIdx: 949, count: 30,  hhPct: 0.935, hhIdx: 935, foodBase: 0.14, omegaB: 0.25, omegaW: 3.90, everydayVoice: false, roleTr: 'Yabancı Portföy Yatırımcısı',    roleEn: 'Foreign Portfolio Investor', sectorTr: 'Küresel Sermaye',        sectorEn: 'Global Capital' },
    { id: 'A07', startIdx: 180, endIdx: 319, count: 140, hhPct: 0.25,  hhIdx: 250, foodBase: 0.56, omegaB: 0.40, omegaW: 0.45, everydayVoice: true,  roleTr: 'Sabit Gelirli Emekli',           roleEn: 'Fixed-Income Retiree',       sectorTr: 'Sosyal Güvenlik',        sectorEn: 'Pension / Fixed' },
    { id: 'A08', startIdx: 320, endIdx: 419, count: 100, hhPct: 0.37,  hhIdx: 370, foodBase: 0.48, omegaB: 1.25, omegaW: 0.70, everydayVoice: true,  roleTr: 'Tarım Üreticisi',                roleEn: 'Agricultural Producer',      sectorTr: 'Gıda ve Girdi Zinciri',  sectorEn: 'Agri / Food Chain' },
    { id: 'A09', startIdx: 570, endIdx: 609, count: 40,  hhPct: 0.59,  hhIdx: 590, foodBase: 0.26, omegaB: 0.90, omegaW: 1.60, everydayVoice: false, roleTr: 'Teknoloji Girişimcisi',          roleEn: 'Tech Startup Founder',       sectorTr: 'Girişim ve İnovasyon',   sectorEn: 'Tech & Venture' },
    { id: 'A10', startIdx: 830, endIdx: 879, count: 50,  hhPct: 0.855, hhIdx: 855, foodBase: 0.20, omegaB: 1.45, omegaW: 2.80, everydayVoice: false, roleTr: 'İnşaat ve Konut Müteahhidi',     roleEn: 'Real Estate Developer',      sectorTr: 'Konut Kredisi Kanalı',   sectorEn: 'Housing Credit' },
    { id: 'A11', startIdx: 730, endIdx: 759, count: 30,  hhPct: 0.745, hhIdx: 745, foodBase: 0.24, omegaB: 0.55, omegaW: 2.10, everydayVoice: false, roleTr: 'Ekonomist',                      roleEn: 'Market Economist',           sectorTr: 'Makro Analiz & Yorum',   sectorEn: 'Macro Analysis & Commentary', isAcademic: true },
    { id: 'A12', startIdx: 950, endIdx: 999, count: 50,  hhPct: 0.975, hhIdx: 975, foodBase: 0.15, omegaB: 0.30, omegaW: 4.10, everydayVoice: false, roleTr: 'Yerli Üst Gelir & Varlık Sahibi', roleEn: 'High-Income Asset Holder',  sectorTr: 'Servet & Mevduat',       sectorEn: 'Wealth & Deposits' }
  ];

  var SPEC_BY_ID = {};
  for (var sp = 0; sp < TEN_AGENT_SPECS.length; sp++) { SPEC_BY_ID[TEN_AGENT_SPECS[sp].id] = TEN_AGENT_SPECS[sp]; }

  // v2.0.0: Country-specific demographic profiles (exact 1,000-agent partition, every cohort >= 20)
  // Ordered along income distribution: A01 -> A07 -> A08 -> A02 -> A09 -> A03 -> A11 -> A04 -> A10 -> A05 -> A06 -> A12
  var INCOME_ORDER_IDS = ['A01', 'A07', 'A08', 'A02', 'A09', 'A03', 'A11', 'A04', 'A10', 'A05', 'A06', 'A12'];

  var COUNTRY_DEMOGRAPHICS = {
    TR: { populationM: 86.65, counts: { A01: 320, A07: 155, A08: 100, A02: 130, A09: 25, A03: 90, A11: 20, A04: 55, A10: 35, A05: 25, A06: 20, A12: 25 } },
    US: { populationM: 343.70, counts: { A01: 130, A07: 175, A08: 20,  A02: 290, A09: 70, A03: 95, A11: 30, A04: 35, A10: 45, A05: 35, A06: 30, A12: 45 } },
    DE: { populationM: 83.14, counts: { A01: 120, A07: 225, A08: 20,  A02: 270, A09: 45, A03: 105, A11: 30, A04: 65, A10: 35, A05: 30, A06: 25, A12: 30 } },
    GB: { populationM: 70.11, counts: { A01: 135, A07: 195, A08: 20,  A02: 265, A09: 55, A03: 95, A11: 30, A04: 40, A10: 45, A05: 45, A06: 35, A12: 40 } },
    JP: { populationM: 122.00, counts: { A01: 110, A07: 295, A08: 25,  A02: 245, A09: 40, A03: 95, A11: 25, A04: 55, A10: 30, A05: 30, A06: 20, A12: 30 } },
    CN: { populationM: 1398.52, counts: { A01: 215, A07: 155, A08: 165, A02: 180, A09: 45, A03: 75, A11: 20, A04: 55, A10: 30, A05: 20, A06: 20, A12: 20 } },
    IT: { populationM: 58.81, counts: { A01: 150, A07: 245, A08: 35,  A02: 225, A09: 30, A03: 120, A11: 25, A04: 55, A10: 35, A05: 30, A06: 25, A12: 25 } },
    FR: { populationM: 69.27, counts: { A01: 135, A07: 220, A08: 25,  A02: 265, A09: 45, A03: 95, A11: 30, A04: 50, A10: 40, A05: 35, A06: 30, A12: 30 } },
    CA: { populationM: 41.44, counts: { A01: 125, A07: 195, A08: 25,  A02: 280, A09: 50, A03: 95, A11: 30, A04: 50, A10: 45, A05: 35, A06: 30, A12: 40 } },
    BR: { populationM: 214.82, counts: { A01: 300, A07: 125, A08: 110, A02: 160, A09: 30, A03: 90, A11: 20, A04: 55, A10: 35, A05: 25, A06: 25, A12: 25 } }
  };

  // Capital & financial-channel weights for Market Trust (Piyasa Guveni) — sum === 1.00
  var MARKET_TRUST_WEIGHTS = {
    A05: 0.22, A06: 0.22, A12: 0.18, A04: 0.12,
    A03: 0.10, A11: 0.08, A09: 0.04, A10: 0.04
  };

  function buildDemographicRanges(countryCode) {
    var code = countryCode ? String(countryCode).toUpperCase() : null;
    var prof = (code && COUNTRY_DEMOGRAPHICS[code]) ? COUNTRY_DEMOGRAPHICS[code] : null;
    var ranges = [];
    var cursor = 0;
    for (var k = 0; k < INCOME_ORDER_IDS.length; k++) {
      var id = INCOME_ORDER_IDS[k];
      var baseSpec = SPEC_BY_ID[id];
      var cnt = prof ? prof.counts[id] : baseSpec.count;
      ranges.push({ id: id, spec: baseSpec, startIdx: cursor, endIdx: cursor + cnt - 1, count: cnt });
      cursor += cnt;
    }
    return ranges;
  }

  function findSpecForIndex(i, n, ranges) {
    var scaled = (n === HOUSEHOLD_COUNT) ? i : Math.min(HOUSEHOLD_COUNT - 1, Math.floor((i / Math.max(1, n)) * HOUSEHOLD_COUNT));
    var list = ranges || TEN_AGENT_SPECS;
    for (var s = 0; s < list.length; s++) {
      var r = list[s];
      if (scaled >= r.startIdx && scaled <= r.endIdx) return r.spec || r;
    }
    return TEN_AGENT_SPECS[0];
  }

  function computeDualTrust(cohortSummaries, agents) {
    var n = (agents && agents.length) ? agents.length : 1;
    var sumTr = 0;
    for (var i = 0; i < agents.length; i++) {
      sumTr += Number(agents[i].tr !== undefined ? agents[i].tr : 65);
    }
    var socialTrust = Math.round(clamp(sumTr / n, 5, 98));
    var mNum = 0, mDen = 0;
    var keys = Object.keys(MARKET_TRUST_WEIGHTS);
    for (var k = 0; k < keys.length; k++) {
      var cid = keys[k];
      var w = MARKET_TRUST_WEIGHTS[cid];
      var cs = cohortSummaries && cohortSummaries[cid];
      if (cs && typeof cs.trust === 'number') {
        mNum += cs.trust * w;
        mDen += w;
      }
    }
    var marketTrust = mDen > 0 ? Math.round(clamp(mNum / mDen, 5, 98)) : socialTrust;
    var compositeTrust = Math.round(clamp(0.60 * marketTrust + 0.40 * socialTrust, 5, 98));
    return { socialTrust: socialTrust, marketTrust: marketTrust, compositeTrust: compositeTrust };
  }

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

  // Single Source of Truth: compute exact cohort-level summaries across all 1,000 agents
  function computeCohortSummaries(agents) {
    var buckets = {};
    for (var s = 0; s < TEN_AGENT_SPECS.length; s++) {
      var spObj = TEN_AGENT_SPECS[s];
      buckets[spObj.id] = {
        id: spObj.id,
        count: 0,
        startIdx: spObj.startIdx,
        endIdx: spObj.endIdx,
        sumStress: 0,
        sumTrust: 0,
        sumInc: 0,
        sumPrevInc: 0,
        sumDsti: 0,
        sumDebt: 0,
        sumWealth: 0,
        sumMutfak: 0,
        sumFoodShare: 0,
        sumHs: 0,
        unempCount: 0,
        defCount: 0
      };
    }

    var n = (agents && agents.length) ? agents.length : 0;
    for (var i = 0; i < n; i++) {
      var a = agents[i];
      if (!a) continue;
      var cid = a.cohortId && buckets[a.cohortId] ? a.cohortId : findSpecForIndex(i, n).id;
      a.cohortId = cid;
      var b = buckets[cid];
      b.count += 1;
      b.sumStress += Number(a.stress || 40);
      b.sumTrust += Number(getAgentTrust(a, 65));
      b.sumInc += Number(a.realIncome || 100);
      b.sumPrevInc += Number(a.prevRealIncome || a.realIncome || 100);
      b.sumDsti += Number(a.dsti || 25);
      b.sumDebt += Number(a.debtStock || 0);
      b.sumWealth += Number(a.liquidWealth || 50);
      b.sumMutfak += Number(a.mutfakEnflasyonu || 0);
      b.sumFoodShare += Number(a.foodEnergyShare || 0.35);
      b.sumHs += Number(getAgentHighStress(a));
      if (a.emp === 0) b.unempCount += 1;
      if (a.def === 1) b.defCount += 1;
    }

    var out = {};
    for (var k = 0; k < TEN_AGENT_SPECS.length; k++) {
      var id = TEN_AGENT_SPECS[k].id;
      var bk = buckets[id];
      var cnt = Math.max(1, bk.count);
      var meanInc = bk.sumInc / cnt;
      var meanPrevInc = bk.sumPrevInc / cnt;
      out[id] = {
        id: id,
        count: bk.count,
        startIdx: bk.startIdx,
        endIdx: bk.endIdx,
        stress: Math.round(clamp(bk.sumStress / cnt, 5, 98)),
        trust: Math.round(clamp(bk.sumTrust / cnt, 5, 98)),
        realIncome: roundTo(meanInc, 1),
        incPct: roundTo(((meanInc - meanPrevInc) / Math.max(1, meanPrevInc)) * 100, 1),
        dsti: roundTo(bk.sumDsti / cnt, 1),
        debtStock: roundTo(bk.sumDebt / cnt, 1),
        liquidWealth: roundTo(bk.sumWealth / cnt, 1),
        mutfakEnflasyonu: roundTo(bk.sumMutfak / cnt, 1),
        foodEnergyShare: roundTo(bk.sumFoodShare / cnt, 3),
        highStressStreak: Math.round(bk.sumHs / cnt),
        unempRate: roundTo((bk.unempCount / cnt) * 100, 1),
        defaultRate: roundTo((bk.defCount / cnt) * 100, 1)
      };
    }
    return out;
  }

  function computeCohortTargetStress(cid, a, ctx) {
    var pi = ctx.pi, growth = ctx.growth, fxPct = ctx.fxPct, realRate = ctx.realRate, realDepRate = ctx.realDepRate;
    var loanRate = ctx.loanRate, unemp = ctx.unemp, cds = ctx.cds, reer = ctx.reer, npl = ctx.npl, car = ctx.car;
    var nim = ctx.nim, pmi = ctx.pmi, capFlow = ctx.capFlow, cred = ctx.cred, macroTrust = ctx.macroTrust;
    var pol = ctx.policy || {};
    var breach = !!ctx.breach;
    var transmissionBroken = !!ctx.transmissionBroken;
    var rqRaw = isFinite(Number(pol.rediscountQuota)) ? Number(pol.rediscountQuota) : 4.0;
    var rqEff = rqRaw > 20 ? (rqRaw / 15.0) : rqRaw;
    var taxW = Number(pol.taxWedge !== undefined ? pol.taxWedge : 30);
    var corpT = Number(pol.corpTaxRate !== undefined ? pol.corpTaxRate : 22);
    var govS = Number(pol.govSpending !== undefined ? pol.govSpending : 26);
    var rr = Number(pol.tlReserveReq !== undefined ? pol.tlReserveReq : 10);
    var ltv = Number(pol.ltvLimit !== undefined ? pol.ltvLimit : 70);
    var dstiLim = Number(pol.dstiLimit !== undefined ? pol.dstiLimit : 42);
    var exciseT = Number(pol.exciseTaxRate !== undefined ? pol.exciseTaxRate : 18);
    var wealthT = Number(pol.wealthTaxRate !== undefined ? pol.wealthTaxRate : 15);
    var fxDepT = Number(pol.fxDepositTaxRate !== undefined ? pol.fxDepositTaxRate : 5);
    var dExciseA = exciseT - 18.0;
    var dWealthA = wealthT - 15.0;
    var tar = Number(pol.tariffRate !== undefined ? pol.tariffRate : 6);
    var sub = Number(pol.exportSubsidy !== undefined ? pol.exportSubsidy : 2);
    var bondOp = Number(pol.bondOperation || 0);

    switch (cid) {
      case 'A01': // Minimum-Wage Worker
        return 22 + a.mutfakEnflasyonu * 1.16 + a.dsti * 0.48 + Math.max(0, unemp - 5) * 2.3 + (a.emp === 0 ? 14 : 0) + Math.max(0, taxW - 30) * 0.85;
      case 'A02': // Indebted Middle-Income
        return 18 + a.mutfakEnflasyonu * 0.68 + a.dsti * 0.78 + Math.max(0, loanRate - 14) * 0.55 + Math.max(0, unemp - 5) * 1.1 + (a.emp === 0 ? 11 : 0);
      case 'A03': // SME Business Owner
        return 20 + a.mutfakEnflasyonu * 0.32 + a.dsti * 0.38 + (loanRate - 14) * 0.95 + (corpT - 22) * 1.55 - (pmi - 50) * 1.75 - bondOp * 0.45;
      case 'A04': // Exporting Industrialist
        return 38 - fxPct * 1.9 + (reer - 95) * 0.85 - (rqEff - 4) * 1.05 + Math.max(0, tar - 10) * 1.10 - (sub - 2) * 1.55 + cds * 0.03;
      case 'A05': // Commercial Bank CEO
        return 24 + npl * 4.3 + (rr - 10) * 1.35 - (car - 12) * 2.1 + Math.max(0, 2.5 - nim) * 9.5 - bondOp * 0.35;
      case 'A06': // Foreign Portfolio Investor
        return 22 + cds * 0.08 - realRate * 2.35 + (breach ? 20 : 0) - (cred - 50) * 0.38 + Math.max(0, bondOp) * 0.6;
      case 'A07': // Fixed-Income Retiree
        return 24 + a.mutfakEnflasyonu * 1.12 + a.dsti * 0.30 + Math.max(0, pi - 12) * 0.45 - Math.max(0, govS - 26) * 0.8;
      case 'A08': // Agricultural Producer
        return 30 + Math.max(0, fxPct) * 3.1 + (loanRate - 12) * 0.95 + a.mutfakEnflasyonu * 0.38 - (govS - 24) * 1.15;
      case 'A09': // Tech Startup Founder
        return 28 + cds * 0.06 + (corpT - 20) * 1.45 - capFlow * 2.4 - growth * 1.9 - bondOp * 0.35;
      case 'A10': // Real Estate Developer
        return 32 + (75 - ltv) * 1.25 + (loanRate - 12) * 1.35 + (45 - dstiLim) * 0.85 - growth * 1.7;
      case 'A11': // Market Economist
        return 18 + (100 - macroTrust) * 0.62 + (transmissionBroken ? 12 : 0) + (breach ? 8 : 0) + Math.abs(realRate - 2.0) * 0.55;
      case 'A12': // High-Income Asset Holder
        return 24 - Math.tanh(realDepRate / 12.0) * 14.0 + Math.max(0, fxPct) * 1.35 + cds * 0.04 + Math.max(0, corpT - 24) * 1.15 + (breach ? 8 : 0) + Math.max(0, bondOp) * 0.45;
      default:
        return 20 + a.mutfakEnflasyonu * 0.8 + a.dsti * 0.5;
    }
  }

  function createHouseholdPopulation(initialGini, initialState, customSeed, countryCode) {
    var n = HOUSEHOLD_COUNT;
    var g0 = clamp(initialGini || 0.34, 0.20, 0.68);
    var sigmaY = Math.SQRT2 * invNormCDF((g0 + 1.0) / 2.0);
    var muY = Math.log(100.0) - 0.5 * sigmaY * sigmaY;
    var st0 = initialState || {};
    var dep0 = typeof st0.depositRate === 'number' ? st0.depositRate : 9.0;
    var inf0 = typeof st0.inflation === 'number' ? st0.inflation : 8.5;
    var unemp0 = clamp(typeof st0.unemployment === 'number' ? st0.unemployment : 8.0, 2.0, 35.0) / 100.0;
    var cred0 = typeof st0.trustIndex === 'number' ? st0.trustIndex : (typeof st0.credibility === 'number' ? st0.credibility : 66);
    var loan0 = typeof st0.commercialLoanRate === 'number' ? st0.commercialLoanRate : (dep0 + 3.2 + (Number(st0.cds || 150) / 220));
    var r0 = Math.max(0.04, loan0 / 100.0);

    var seed = typeof customSeed === 'number'
      ? (customSeed >>> 0)
      : (Math.round(g0 * 10000) * 31 + Math.round(inf0 * 100) * 17 + Math.round((st0.gdp ? st0.gdp : 800) * 7) + 2026) >>> 0;
    var rng = mulberry32(seed);

    var agents = new Array(n);
    var tierSize = n / 5;

    var ctx0 = {
      pi: inf0,
      growth: typeof st0.gdpGrowth === 'number' ? st0.gdpGrowth : 2.5,
      fxPct: 0,
      realRate: (typeof st0.policyRate === 'number' ? st0.policyRate : dep0) - inf0,
      realDepRate: dep0 - inf0,
      loanRate: loan0,
      unemp: unemp0 * 100,
      cds: typeof st0.cds === 'number' ? st0.cds : 180,
      reer: typeof st0.reer === 'number' ? st0.reer : 95,
      npl: typeof st0.npl === 'number' ? st0.npl : 3.0,
      car: typeof st0.car === 'number' ? st0.car : 15.5,
      nim: typeof st0.nim === 'number' ? st0.nim : 3.8,
      pmi: typeof st0.pmi === 'number' ? st0.pmi : 50.0,
      capFlow: typeof st0.capitalFlow === 'number' ? st0.capitalFlow : 1.0,
      cred: cred0,
      macroTrust: cred0,
      policy: {},
      breach: false,
      transmissionBroken: cred0 < 45
    };

    var resolvedCode = countryCode || (st0 && (st0.countryCode || st0.g20Code)) || null;
    var demoRanges = buildDemographicRanges(resolvedCode);
    var demoProfile = (resolvedCode && COUNTRY_DEMOGRAPHICS[String(resolvedCode).toUpperCase()]) ? COUNTRY_DEMOGRAPHICS[String(resolvedCode).toUpperCase()] : null;
    var popM = (st0 && typeof st0.populationM === 'number' && st0.populationM > 0)
      ? st0.populationM
      : (demoProfile ? demoProfile.populationM : null);

    for (var i = 0; i < n; i++) {
      var uStrat = (i + 0.5) / n;
      var z = invNormCDF(uStrat);
      var idioJitter = (rng() - 0.5) * 0.10;
      var yd0 = Math.exp(muY + sigmaY * z + idioJitter);
      var tIdx = Math.min(4, Math.floor(i / tierSize));
      var spec = findSpecForIndex(i, n, demoRanges);

      var omegaB = spec.omegaB * (0.78 + rng() * 0.44);
      var omegaW = spec.omegaW * (0.80 + rng() * 0.40);
      var debt0 = omegaB * yd0 * (1 + g0 * 0.65);
      var wealth0 = omegaW * yd0 / Math.max(0.25, 1 - g0 * 0.8);
      var mpc = Math.round(clamp(0.96 - 0.11 * Math.log(Math.max(10, yd0)) + (rng() - 0.5) * 0.04, 0.28, 0.95) * 100) / 100;
      var dsti0 = Math.round(clamp(((r0 + 0.08) * debt0 / Math.max(10, yd0)) * 100, 3.0, 74.0) * 10) / 10;
      var foodShare = roundTo(clamp(spec.foodBase + (rng() - 0.5) * 0.04, 0.12, 0.68), 3);

      var tierUnempWeight = tIdx === 0 ? 1.75 : (tIdx === 1 ? 1.25 : (tIdx === 2 ? 0.95 : (tIdx === 3 ? 0.65 : 0.40)));
      var isEmp = (spec.id === 'A07') ? 1 : (rng() < clamp(unemp0 * tierUnempWeight, 0.01, 0.55) ? 0 : 1);
      var isDef = (dsti0 > 68 && isEmp === 0) ? 1 : 0;
      var mutfak0 = roundTo(inf0 * (0.82 + foodShare * 0.68), 1);

      var tmpAgent = {
        mutfakEnflasyonu: mutfak0,
        dsti: dsti0,
        emp: isEmp
      };
      var stress0 = Math.round(clamp(computeCohortTargetStress(spec.id, tmpAgent, ctx0) + (rng() - 0.5) * 6, 5, 96));
      var trust0 = Math.round(clamp(0.55 * cred0 + 0.45 * (98 - stress0) + (rng() - 0.5) * 5, 10, 95));

      agents[i] = {
        id: i + 1,
        cohortId: spec.id,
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
        consumptionIdx: roundTo(clamp(1.06 - (stress0 / 180.0), 0.55, 1.22), 3),
        emp: isEmp,
        def: isDef,
        hs: stress0 > 68 ? 1 : 0,
        tr: trust0
      };
    }

    var cohortSummaries = computeCohortSummaries(agents);
    var repTraces = {};
    for (var s = 0; s < TEN_AGENT_SPECS.length; s++) {
      var sid = TEN_AGENT_SPECS[s].id;
      var cs = cohortSummaries[sid];
      repTraces[sid] = [{ q: 0, stress: cs.stress, incPct: 0.0, dsti: cs.dsti, trust: cs.trust }];
    }
    return summarizePopulation(agents, repTraces, seed, cohortSummaries, resolvedCode, popM);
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

    var bot40End = Math.max(1, Math.floor(n * 0.4));
    var top10Start = Math.min(n - 1, Math.floor(n * 0.9));
    var bot40Sum = 0, top10Sum = 0;
    for (var b = 0; b < bot40End; b++) bot40Sum += inc[b];
    for (var t = top10Start; t < n; t++) top10Sum += inc[t];
    var palmaRatio = roundTo(top10Sum / Math.max(1, bot40Sum), 2);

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

  function computeQuintiles(agents) {
    var n = agents.length || 1;
    var sorted = agents.slice().sort(function (a, b) { return (a.realIncome || 0) - (b.realIncome || 0); });
    var totalInc = 0;
    for (var i = 0; i < sorted.length; i++) totalInc += Math.max(1, sorted[i].realIncome || 1);
    var qSize = Math.max(1, Math.floor(sorted.length / 5));
    var out = [];
    for (var q = 0; q < 5; q++) {
      var st = q * qSize;
      var en = q === 4 ? sorted.length : (q + 1) * qSize;
      var slice = sorted.slice(st, en);
      var cnt = Math.max(1, slice.length);
      var incSum = 0, strSum = 0, foodSum = 0;
      for (var j = 0; j < slice.length; j++) {
        incSum += Math.max(1, slice[j].realIncome || 1);
        strSum += Number(slice[j].stress || 40);
        foodSum += Number(slice[j].mutfakEnflasyonu || 0);
      }
      out.push({
        q: q + 1,
        label: 'Q' + (q + 1),
        sharePct: roundTo((incSum / Math.max(1, totalInc)) * 100, 1),
        avgStress: roundTo(strSum / cnt, 1),
        avgFood: roundTo(foodSum / cnt, 1)
      });
    }
    return out;
  }

  function summarizePopulation(agents, repTraces, seed, precomputedCohorts, countryCode, populationM) {
    var lorenz = computeLorenzAndGini(agents);
    var cohortSummaries = precomputedCohorts || computeCohortSummaries(agents);
    var quintiles = computeQuintiles(agents);
    var sStress = 0, sCons = 0, sMutfak = 0, sDsti = 0;
    var fragileCount = 0, defaultCount = 0, unemployedCount = 0, distressedCount = 0;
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
      if (a.stress >= 70 || a.dsti > 50 || a.def === 1) distressedCount++;
    }
    return {
      agents: agents,
      householdCount: agents.length,
      gini: lorenz.gini,
      palmaRatio: lorenz.palmaRatio,
      lorenzPoints: lorenz.points,
      quintiles: quintiles,
      cohortSummaries: cohortSummaries,
      fragileCount: fragileCount,
      distressedCount: distressedCount,
      defaultCount: defaultCount,
      defaultRate: roundTo((defaultCount / n) * 100, 1),
      unemployedCount: unemployedCount,
      avgStress: roundTo(sStress / n, 1),
      avgConsumptionIdx: Math.round((sCons / n) * 1000) / 1000,
      avgMutfakEnflasyonu: roundTo(sMutfak / n, 1),
      avgDsti: roundTo(sDsti / n, 1),
      socialTrust: computeDualTrust(cohortSummaries, agents).socialTrust,
      marketTrust: computeDualTrust(cohortSummaries, agents).marketTrust,
      compositeTrust: computeDualTrust(cohortSummaries, agents).compositeTrust,
      countryCode: countryCode || null,
      populationM: (typeof populationM === 'number' && populationM > 0) ? roundTo(populationM, 2) : null,
      repTraces: repTraces || {},
      seed: seed || 2026
    };
  }

  function stepHouseholds(pop, prevState, nextState, policy, quarter, guidanceResult) {
    var agents = (pop && Array.isArray(pop.agents)) ? pop.agents : [];
    var n = agents.length;
    var pSt = prevState || nextState || {};
    var nSt = nextState || prevState || {};
    var pol = policy || {};
    var pi = Number(nSt.inflation || 0);
    var growth = Number(nSt.gdpGrowth || 0);
    var uDelta = Number(nSt.unemployment || 0) - Number(pSt.unemployment || 0);
    var targetUnemp = clamp(Number(nSt.unemployment || 6), 1.5, 45.0) / 100.0;
    var fxPct = ((Number(nSt.fxRate || 1) - Number(pSt.fxRate || 1)) / Math.max(0.5, Number(pSt.fxRate || 1))) * 100;
    var realDepRate = Number(nSt.depositRate !== undefined ? nSt.depositRate : (nSt.policyRate || 0)) - pi;
    var realRate = Number(nSt.policyRate || 0) - pi;
    var loanRate = Math.max(1.5, Number(nSt.commercialLoanRate || (Number(nSt.depositRate || 0) + 3.2 + Number(nSt.cds || 0) / 220)));
    var macroTrust = clamp(Number(nSt.trustIndex !== undefined ? nSt.trustIndex : (nSt.credibility || 65)), 5, 98);
    var qNum = Number(quarter || 1);
    var rng = mulberry32((((pop && pop.seed) || 2026) + qNum * 7919) >>> 0);

    var ctx = {
      pi: pi,
      growth: growth,
      fxPct: fxPct,
      realRate: realRate,
      realDepRate: realDepRate,
      loanRate: loanRate,
      unemp: Number(nSt.unemployment || 6),
      cds: Number(nSt.cds || 150),
      reer: Number(nSt.reer || 95),
      npl: Number(nSt.npl || 3),
      car: Number(nSt.car || 15),
      nim: Number(nSt.nim || 3.5),
      pmi: Number(nSt.pmi || 50),
      capFlow: Number(nSt.capitalFlow || 0),
      cred: Number(nSt.credibility || macroTrust),
      macroTrust: macroTrust,
      policy: pol,
      breach: !!(guidanceResult && guidanceResult.breach),
      transmissionBroken: !!(nSt.transmissionBroken || macroTrust < 45)
    };

    var taxW = Number(pol.taxWedge !== undefined ? pol.taxWedge : 30);
    var corpT = Number(pol.corpTaxRate !== undefined ? pol.corpTaxRate : 22);
    var govS = Number(pol.govSpending !== undefined ? pol.govSpending : 26);
    var tar = Number(pol.tariffRate !== undefined ? pol.tariffRate : 6);
    var sub = Number(pol.exportSubsidy !== undefined ? pol.exportSubsidy : 2);
    var ltv = Number(pol.ltvLimit !== undefined ? pol.ltvLimit : 70);
    var dstiLim = Number(pol.dstiLimit !== undefined ? pol.dstiLimit : 42);
    var exciseT = Number(pol.exciseTaxRate !== undefined ? pol.exciseTaxRate : 18);
    var wealthT = Number(pol.wealthTaxRate !== undefined ? pol.wealthTaxRate : 15);
    var fxDepT = Number(pol.fxDepositTaxRate !== undefined ? pol.fxDepositTaxRate : 5);
    var dExciseA = exciseT - 18.0;
    var dWealthA = wealthT - 15.0;

    for (var i = 0; i < n; i++) {
      var a = agents[i];
      if (!a.cohortId) a.cohortId = findSpecForIndex(i, n).id;
      var cid = a.cohortId;
      a.prevRealIncome = a.realIncome;

      var isLow = cid === 'A01' || cid === 'A07' || a.tier === 'low';
      var isHigh = cid === 'A12' || cid === 'A06' || cid === 'A05' || a.tier === 'high';
      var empState = typeof a.emp === 'number' ? a.emp : 1;
      var prevEmp = empState;

      // Retirees (A07) are not subject to labor-market layoff transitions
      if (cid === 'A07') {
        empState = 1;
      } else {
        var tierRisk = cid === 'A01' ? 1.60 : (cid === 'A08' ? 1.10 : (cid === 'A02' ? 1.05 : (isHigh ? 0.35 : 0.72)));
        var sepProb = clamp((0.025 + Math.max(0, uDelta) * 0.018 + Math.max(0, targetUnemp - 0.06) * 0.14) * tierRisk, 0.004, 0.35);
        var findProb = clamp((0.24 - Math.max(0, uDelta) * 0.03 + Math.max(0, growth) * 0.012) / Math.max(0.6, tierRisk * 0.85), 0.05, 0.55);
        if (empState === 1 && rng() < sepProb) empState = 0;
        else if (empState === 0 && rng() < findProb) empState = 1;
      }
      a.emp = empState;

      // 4-channel Kitchen / Essential Input CPI
      var idioPriceNoise = (rng() - 0.5) * 2.2;
      var fxAsym = fxPct >= 0 ? (fxPct * 1.65) : (fxPct * 0.35);
      var foodFxPush = fxAsym * a.foodEnergyShare + Math.max(0, tar - 6) * a.foodEnergyShare * 0.55;
      var trustWedge = Math.max(0, 55 - macroTrust) * 0.34 * a.foodEnergyShare;
      var macroFoodShock = (Math.sin(qNum * 1.15 + (((pop && pop.seed) || 2026) % 17) * 0.7) * 4.5 + Math.cos(qNum * 0.65) * 2.6) * a.foodEnergyShare;
      var exciseMutfakPush = dExciseA * a.foodEnergyShare * 0.48;
      var targetMutfak = pi * (0.68 + a.foodEnergyShare * 0.78) + foodFxPush + exciseMutfakPush + trustWedge + macroFoodShock + idioPriceNoise;
      var prevMutfak = (typeof a.mutfakEnflasyonu === 'number' && isFinite(a.mutfakEnflasyonu)) ? a.mutfakEnflasyonu : pi;
      a.mutfakEnflasyonu = roundTo(clamp(0.32 * prevMutfak + 0.68 * targetMutfak, -4.0, 175.0), 1);

      // Stratum-authentic real income transition
      var incMultDelta = 0;
      var jobShock = -uDelta * (isLow ? 0.022 : (isHigh ? 0.004 : 0.012));
      if (prevEmp === 1 && empState === 0) jobShock -= (isLow ? 0.11 : 0.07);
      else if (prevEmp === 0 && empState === 1) jobShock += (isLow ? 0.09 : 0.06);

      if (cid === 'A01') {
        incMultDelta = (growth / 400.0) * 0.45 - ((a.mutfakEnflasyonu - pi * 0.65) / 100.0) * 0.45 + jobShock - (taxW - 30) * 0.0018 - dExciseA * 0.0015 + Math.max(0, govS - 26) * 0.0025;
      } else if (cid === 'A07') {
        incMultDelta = -((a.mutfakEnflasyonu - pi * 0.55) / 100.0) * 0.42 - dExciseA * 0.0014 + Math.max(0, govS - 26) * 0.0022;
      } else if (cid === 'A08') {
        incMultDelta = (growth / 400.0) * 0.65 - Math.max(0, fxPct) * 0.0042 - Math.max(0, loanRate - 18) * 0.0014 + Math.max(0, govS - 24) * 0.0030;
      } else if (cid === 'A02') {
        incMultDelta = (growth / 400.0) * 0.82 - ((a.mutfakEnflasyonu - pi * 0.65) / 100.0) * 0.24 + jobShock - (taxW - 30) * 0.0010;
      } else if (cid === 'A03') {
        incMultDelta = (growth / 400.0) * 1.05 + (ctx.pmi - 50) * 0.0055 - (corpT - 22) * 0.0028 - Math.max(0, loanRate - 20) * 0.0012;
      } else if (cid === 'A04') {
        incMultDelta = (growth / 400.0) * 0.95 + fxPct * 0.0032 - (ctx.reer - 95) * 0.0018 + (sub - 2) * 0.0055 - Math.max(0, tar - 10) * 0.0025;
      } else if (cid === 'A05') {
        incMultDelta = (growth / 400.0) * 1.00 + (ctx.nim - 2.5) * 0.008 - Math.max(0, ctx.npl - 4) * 0.006;
      } else if (cid === 'A06') {
        incMultDelta = (realRate / 400.0) * 0.85 - Math.max(0, ctx.cds - 250) * 0.00018 + ctx.capFlow * 0.003;
      } else if (cid === 'A09') {
        incMultDelta = (growth / 400.0) * 1.35 + ctx.capFlow * 0.006 - (corpT - 20) * 0.0022 - Math.max(0, pi - 10) * 0.0009 - Math.max(0, loanRate - 18) * 0.0009;
      } else if (cid === 'A10') {
        incMultDelta = (growth / 400.0) * 1.20 + (ltv - 70) * 0.0018 - Math.max(0, loanRate - 18) * 0.0016;
      } else if (cid === 'A11') {
        incMultDelta = (growth / 400.0) * 0.90 + (realDepRate / 400.0) * 0.30;
      } else { // A12 High-Income Asset Holder
        var netRealDepA = (Number(nSt.depositRate || nSt.policyRate || 0) * (1.0 - fxDepT / 100.0)) - pi;
        incMultDelta = (growth / 400.0) * 0.95 + Math.max(-0.025, (netRealDepA / 400.0) * 0.75) + (fxPct > 2 ? fxPct * 0.0015 : 0) - Math.max(0, corpT - 24) * 0.0012 - dWealthA * 0.0036;
      }

      var idioIncShock = (rng() - 0.5) * 0.024;
      var wealthHighDrag = (cid === 'A12' || cid === 'A06') ? (-dWealthA * 0.0032) : 0;
      a.realIncome = roundTo(Math.max(8.0, a.realIncome * clamp(1 + incMultDelta + idioIncShock, 0.82, 1.16)), 1);
      a.liquidWealth = roundTo(Math.max(1.0, a.liquidWealth * clamp(1 + (realDepRate / 400.0) + wealthHighDrag + (isHigh && fxPct > 2 ? fxPct * 0.0015 : 0), 0.80, 1.20)), 1);

      if (a.baseLoanRate === undefined) a.baseLoanRate = loanRate;
      var effStockLoan = a.baseLoanRate * 0.55 + loanRate * 0.45;
      var annService = a.debtStock * (effStockLoan / 100.0 * 0.65 + 0.055);
      a.dsti = roundTo(clamp((annService / Math.max(10, a.realIncome)) * 100, 2.0, 92.0), 1);

      var subsistence = a.baseIncome * 0.68;
      if (a.realIncome < subsistence && a.dsti < dstiLim + 12) {
        var gap = Math.min(subsistence - a.realIncome, a.realIncome * 0.12);
        a.debtStock = roundTo(Math.min(a.realIncome * 1.12 * 1.4, a.debtStock + gap), 1);
      } else {
        a.debtStock = roundTo(Math.max(0, a.debtStock * (realDepRate > 3 ? 0.96 : 0.99)), 1);
      }

      // Stratum-authentic target stress & trust (SSOT: no override in getTenAgentReactions!)
      var targetStress = computeCohortTargetStress(cid, a, ctx) + (rng() - 0.5) * 4.0;
      a.stress = Math.round(clamp(0.55 * a.stress + 0.45 * targetStress, 5, 98));
      a.def = (a.dsti > 78 || (a.dsti > 68 && a.stress > 80)) ? 1 : 0;

      var hs = getAgentHighStress(a);
      if (a.stress > 68) hs += 1;
      else if (a.stress < 44) hs = Math.max(0, hs - 1);
      a.hs = hs;

      var targetTrust = clamp(0.55 * macroTrust + 0.45 * (98 - a.stress) - (hs >= 2 ? 4 : 0), 5, 98);
      var prevTr = getAgentTrust(a, macroTrust);
      a.tr = Math.round(clamp(0.45 * prevTr + 0.55 * targetTrust, 5, 98));

      var cIdx = clamp(1.06 - (a.stress / 180.0) - (hs * 0.015) - (a.def ? 0.06 : 0), 0.55, 1.22);
      a.consumptionIdx = Math.round(cIdx * 1000) / 1000;
      if (a.memory) {
        a.memory.highStressQuarters = hs;
        a.memory.trustInPolicy = a.tr;
        a.memory.lastConsumptionCut = Math.round((1.0 - cIdx) * 100);
      }
    }

    // SSOT: compute cohortSummaries ONCE, then write identical numbers to repTraces!
    var cohortSummaries = computeCohortSummaries(agents);
    var repTraces = (pop && pop.repTraces) ? Object.assign({}, pop.repTraces) : {};
    for (var s = 0; s < TEN_AGENT_SPECS.length; s++) {
      var sid = TEN_AGENT_SPECS[s].id;
      var cs = cohortSummaries[sid];
      var arr = Array.isArray(repTraces[sid]) ? repTraces[sid].slice() : [];
      arr.push({ q: qNum, stress: cs.stress, incPct: cs.incPct, dsti: cs.dsti, trust: cs.trust });
      if (arr.length > 4) arr.shift();
      repTraces[sid] = arr;
    }

    return summarizePopulation(agents, repTraces, (pop && pop.seed) || 2026, cohortSummaries, (pop && pop.countryCode) || null, (pop && pop.populationM) || null);
  }

  function fmtSigned(v, dec, suffix) {
    var n = roundTo(v, dec || 1);
    return (n > 0 ? '+' : '') + n.toFixed(dec || 1) + (suffix || '');
  }

  /**
   * Persona-Voice & Numeric-to-Prose Consistency Guard
   * Ensures zero contradictions between numbers and prose AND strips economist jargon from everyday strata (A01, A07, A08).
   */
  function auditAgentConsistency(list, state, policy, lang) {
    if (!Array.isArray(list) || !state) return list;
    var isEn = lang === 'en';
    var realRate = roundTo((state.policyRate || 0) - (state.inflation || 0), 1);
    var realDepRate = roundTo((state.depositRate !== undefined ? state.depositRate : (state.policyRate || 0)) - (state.inflation || 0), 1);

    return list.map(function (ag) {
      var q = String(ag.quote || '');
      q = q.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '').trim();

      // Everyday voice guard for A01 (Worker), A07 (Retiree), A08 (Farmer)
      if (ag.id === 'A01' || ag.id === 'A07' || ag.id === 'A08') {
        if (!isEn) {
          var durWord = ag.id === 'A08' ? 'sezonlardır' : 'aylardır';
          var unitWord = ag.id === 'A08' ? 'sezon' : 'ay';
          q = q.replace(/\b\d+\s+çeyrektir\b/gi, durWord);
          q = q.replace(/\bçeyrektir\b/gi, durWord);
          q = q.replace(/\bçeyrek\w*\b/gi, unitWord);
          q = q.replace(/\bbaz\s+puan\w*\b/gi, 'faiz artışı');
          q = q.replace(/\b(output\s+gap|çıktı\s+açığı|uip|taylor|ltv|dsti|reer|npl|cds|car|nim)\b/gi, 'ekonomi dengesi');
        } else {
          var durEn = ag.id === 'A08' ? 'seasons' : 'months';
          var unitEn = ag.id === 'A08' ? 'season' : 'month';
          q = q.replace(/\bstraight\s+quarters\b/gi, 'straight ' + durEn);
          q = q.replace(/\bquarters\b/gi, durEn);
          q = q.replace(/\bquarter\b/gi, unitEn);
          q = q.replace(/\bbasis\s+points?\b/gi, 'rate moves');
          q = q.replace(/\b(output\s+gap|uip|taylor|ltv|dsti|reer|npl|cds|car|nim)\b/gi, 'economic conditions');
        }
      }

      if (realRate >= 0 && realDepRate >= 0) {
        if (!isEn && /negatif reel (getiri|faiz)|reel faiz negatif/i.test(q)) {
          q = q.replace(/negatif reel getiri/gi, 'pozitif reel getiri (+%' + realDepRate.toFixed(1) + ')');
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
            : ('Gelirimin neredeyse tamamı (%' + ag.dsti.toFixed(0) + ') kredi taksitlerine gidiyor; yapılandırma olmadan bu yük taşınmıyor.');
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

  // Builds the full 1,000-agent -> 12-cohort structured payload for Unified Live AI & Gökbörü
  function getCohortPayloadForAI(pop, state, prevState, policy, prevPolicy, prevQuotesMap) {
    var st = state || {};
    var pSt = prevState || st;
    var csMap = (pop && pop.cohortSummaries) ? pop.cohortSummaries : computeCohortSummaries((pop && pop.agents) || []);
    var dFxPct = roundTo(((Number(st.fxRate || 1) - Number(pSt.fxRate || 1)) / Math.max(0.5, Number(pSt.fxRate || 1))) * 100, 1);
    var qMap = prevQuotesMap || {};

    return {
      householdCount: (pop && pop.householdCount) || HOUSEHOLD_COUNT,
      aggregates: {
        avgStress: pop ? pop.avgStress : 50,
        avgConsumptionIdx: pop ? pop.avgConsumptionIdx : 1.0,
        defaultRate: pop ? pop.defaultRate : 0,
        distressedCount: pop ? (pop.distressedCount || pop.fragileCount || 0) : 0,
        gini: pop ? pop.gini : (st.gini || 0.35),
        palmaRatio: pop ? pop.palmaRatio : 1.5,
        avgMutfakEnflasyonu: pop ? pop.avgMutfakEnflasyonu : (st.inflation || 0),
        avgDsti: pop ? pop.avgDsti : 30
      },
      dFxPct: dFxPct,
      cohorts: TEN_AGENT_SPECS.map(function (spec) {
        var cs = csMap[spec.id] || { id: spec.id, count: spec.count, stress: 45, trust: 60, realIncome: 100, incPct: 0, dsti: 25, debtStock: 40, liquidWealth: 60, mutfakEnflasyonu: st.inflation || 10, highStressStreak: 0, unempRate: 5, defaultRate: 0 };
        var trace = (pop && pop.repTraces && pop.repTraces[spec.id]) ? pop.repTraces[spec.id].slice(-4) : [];
        return {
          code: spec.id,
          roleTr: spec.roleTr,
          roleEn: spec.roleEn,
          count: cs.count,
          everydayVoice: !!spec.everydayVoice,
          stress: cs.stress,
          trust: cs.trust,
          realIncome: cs.realIncome,
          incPct: cs.incPct,
          dsti: cs.dsti,
          liquidWealth: cs.liquidWealth,
          mutfakEnflasyonu: cs.mutfakEnflasyonu,
          unempRate: cs.unempRate,
          defaultRate: cs.defaultRate,
          highStressStreak: cs.highStressStreak,
          prevQuote: qMap[spec.id] ? String(qMap[spec.id]).slice(0, 140) : '',
          trace: trace
        };
      })
    };
  }

  function getTenAgentReactions(pop, state, prevState, policy, prevPolicy, lang, guidanceResult) {
    var isEn = lang === 'en';
    state = state || {};
    policy = policy || {};
    var ag = (pop && Array.isArray(pop.agents)) ? pop.agents : [];
    var csMap = (pop && pop.cohortSummaries) ? pop.cohortSummaries : computeCohortSummaries(ag);
    var p0 = prevPolicy || policy;
    var s0 = prevState || state;

    var dRate = roundTo(Number(policy.policyRate || 0) - Number(p0.policyRate || 0), 2);
    var dSpend = roundTo(Number(policy.govSpending || 0) - Number(p0.govSpending || 0), 1);
    var dLtv = Math.round(Number(policy.ltvLimit || 0) - Number(p0.ltvLimit || 0));
    var dTax = Math.round(Number(policy.taxWedge || 0) - Number(p0.taxWedge || 0));
    var dCorp = Math.round(Number(policy.corpTaxRate || 0) - Number(p0.corpTaxRate || 0));
    var dBond = roundTo(Number(policy.bondOperation || 0) - Number(p0.bondOperation || 0), 1);
    var bondOp = roundTo(Number(policy.bondOperation || 0), 1);
    var dTariff = roundTo(Number(policy.tariffRate || 6) - Number(p0.tariffRate || 6), 1);
    var dFxPct = roundTo(((Number(state.fxRate || 1) - Number(s0.fxRate || 1)) / Math.max(0.5, Number(s0.fxRate || 1))) * 100, 1);
    var dCpi = roundTo(Number(state.inflation || 0) - Number(s0.inflation || 0), 1);
    var realRate = roundTo(Number(state.policyRate || 0) - Number(state.inflation || 0), 1);
    var realDepRate = roundTo(Number(state.depositRate !== undefined ? state.depositRate : (state.policyRate || 0)) - Number(state.inflation || 0), 1);
    var loanRate = roundTo(Number(state.commercialLoanRate || (Number(state.depositRate || 0) + 3.1 + Number(state.cds || 0) / 260.0)), 1);
    var breach = !!(guidanceResult && guidanceResult.breach);

    function buildEntry(spec, metricLabel, metricVal, quoteTr, quoteEn, driverTr, driverEn) {
      var cs = csMap[spec.id] || { id: spec.id, count: spec.count, stress: 45, trust: 65, realIncome: 100, incPct: 0, dsti: 25, debtStock: 40, liquidWealth: 60, mutfakEnflasyonu: Number(state.inflation || 0), highStressStreak: 0 };
      var trace = (pop && pop.repTraces && pop.repTraces[spec.id]) ? pop.repTraces[spec.id] : [];
      var streak = cs.highStressStreak || 0;
      var suffixTr = '';
      var suffixEn = '';
      if (streak >= 2) {
        if (spec.id === 'A01') {
          suffixTr = ' Aylardır mutfak ve kira bütçemizi iyice sıkıştırıyor.';
          suffixEn = ' Months of rising grocery and rent bills keep squeezing us.';
        } else if (spec.id === 'A07') {
          suffixTr = ' Aylardır sabit emekli maaşıyla pazar filemizi küçültmek zorunda kalıyoruz.';
          suffixEn = ' For months our fixed pension has meant smaller grocery bags.';
        } else if (spec.id === 'A08') {
          suffixTr = ' Geçen hasattan beri mazot ve gübre maliyeti tarladaki kazancı yiyor.';
          suffixEn = ' Since the last harvest, fuel and fertilizer bills keep eating into farm margins.';
        } else {
          suffixTr = ' Üstelik bu baskı üst üste ' + streak + ' çeyrektir bilançomuzu zorluyor.';
          suffixEn = ' Worse, this pressure has weighed on our balance sheet for ' + streak + ' straight quarters.';
        }
      }
      var regKey = cs.trust >= 68 ? 'rational' : (cs.trust >= 45 ? 'mixed' : 'adaptive');
      var fSharePct = Math.round(Number(cs.foodEnergyShare || spec.foodBase || 0.35) * 100);
      var rentSharePct = Math.round(clamp(16 + (spec.id === 'A01' || spec.id === 'A02' ? 14 : (spec.id === 'A07' ? 10 : 6)), 10, 32));
      var essentialsPct = Math.min(92, fSharePct + rentSharePct);
      var realPowerDelta = roundTo(Number(cs.incPct || 0) - ((Number(cs.mutfakEnflasyonu || 0) - Number(state.inflation || 0)) * (essentialsPct / 100) * 0.25), 1);
      var rpSign = realPowerDelta >= 0 ? '+' : '';
      var basketImpactTr = 'Gıda+kira payı %' + essentialsPct + ' (gıda %' + fSharePct + ', kira %' + rentSharePct + ') · reel alım gücü ' + rpSign + '%' + realPowerDelta.toFixed(1);
      var basketImpactEn = 'Food+rent share ' + essentialsPct + '% (food ' + fSharePct + '%, rent ' + rentSharePct + '%) · real purchasing power ' + rpSign + realPowerDelta.toFixed(1) + '%';
      return {
        id: spec.id,
        code: spec.id,
        cohortCount: cs.count,
        representedPopM: (pop && typeof pop.populationM === 'number' && pop.populationM > 0) ? roundTo((cs.count / HOUSEHOLD_COUNT) * pop.populationM, 2) : null,
        roleTr: spec.roleTr,
        roleEn: spec.roleEn,
        sectorTr: spec.sectorTr,
        sectorEn: spec.sectorEn,
        // SSOT: exact cohort values matching repTraces[spec.id] with 0 divergence
        stress: cs.stress,
        trust: cs.trust,
        expectationRegime: regKey,
        isAcademic: !!spec.isAcademic,
        realIncome: cs.realIncome,
        incPct: cs.incPct,
        debtStock: cs.debtStock,
        dsti: cs.dsti,
        liquidWealth: cs.liquidWealth,
        mutfakEnflasyonu: cs.mutfakEnflasyonu,
        trace: trace,
        metricLabel: metricLabel,
        metricVal: metricVal,
        driverTr: driverTr,
        driverEn: driverEn,
        basketImpactTr: basketImpactTr,
        basketImpactEn: basketImpactEn,
        essentialsSharePct: essentialsPct,
        realPurchasingPowerDelta: realPowerDelta,
        quote: (isEn ? quoteEn + suffixEn : quoteTr + suffixTr)
      };
    }

    var c1 = csMap.A01, c2 = csMap.A02, c3 = csMap.A03, c4 = csMap.A04, c5 = csMap.A05, c6 = csMap.A06;
    var c7 = csMap.A07, c8 = csMap.A08, c9 = csMap.A09, c10 = csMap.A10, c11 = csMap.A11, c12 = csMap.A12;
    var list = [];

    // A01: Minimum-Wage Worker (everyday voice — zero economist jargon)
    var a1Tr = dTax > 0
      ? 'Bordrodaki vergi kesintisi artınca elimize geçen net maaş daha ayın ortasında eridi; kira ve elektrik dışındaki her harcamayı kestik.'
      : (dBond <= -3.0
        ? 'Piyasadan para çekilince işyerinde fazla mesailer azaldı; market fiyatları da hâlâ yüksek olduğu için ay sonunu zor getiriyoruz.'
        : (dRate <= -3.0
          ? 'Faizler sert düşünce çarşı pazarda etiketler bir anda kıpırdandı; maaş elimize geçmeden mutfak masrafı büyüdü.'
          : (dRate >= 3.0
            ? 'Faiz artışı yüzünden işyerinde işten çıkarma söylentileri dolaşıyor; kredi kartına dokunmadan sadece temel gıdaya harcama yapıyoruz.'
            : (c1.mutfakEnflasyonu > 24
              ? 'Market etiketleri neredeyse her hafta değişiyor; maaş elimize geçmeden mutfak ve kira yutuyor, çocukların okul masrafı dışında kuruş kalmıyor.'
              : (dCpi <= -1.0
                ? 'Pazardaki fiyat artışlarının yavaşlaması evde biraz nefes aldırdı, yine de ay sonunu borçsuz çıkarmak için ince hesap yapıyoruz.'
                : 'Fiyatlar nispeten sakin seyrediyor; mutfak bütçemizi dengeleyip kenara ufak da olsa acil durum payı ayırabiliyoruz.')))));
    var a1En = dTax > 0
      ? 'Higher payroll taxes shrank my take-home pay right away; we cut everything outside rent and utilities.'
      : (dRate <= -3.0
        ? 'After the sharp rate cut, supermarket tags started jumping again before payday even arrived.'
        : (dRate >= 3.0
          ? 'With borrowing costs jumping, overtime hours at work are drying up and we stick strictly to essentials.'
          : (c1.mutfakEnflasyonu > 24
            ? 'Grocery prices keep jumping every week; between rent, bills, and commuting, nothing is left over.'
            : 'Essentials remain manageable for now; we are keeping household spending disciplined.')));
    list.push(buildEntry(TEN_AGENT_SPECS[0], isEn ? 'Kitchen CPI' : 'Mutfak Enf.', isEn ? (c1.mutfakEnflasyonu.toFixed(1) + '%') : ('%' + c1.mutfakEnflasyonu.toFixed(1)), a1Tr, a1En,
      'Mutfak Enflasyonu ve Vergi Kesintisi', 'Food Prices & Labor Tax Wedge'));

    // A02: Indebted Middle-Income
    var a2Tr = dRate >= 2.0
      ? 'Faiz artışı kredi kartı ve taksit maliyetimizi anında yukarı çekti; gelirimizin %' + c2.dsti.toFixed(0) + ' kadarı borca gidiyor, yeni harcamaları dondurduk.'
      : (dRate <= -2.0
        ? 'Faizlerin inmesi yeni taksit planlarımızı biraz rahatlattı; borç yükümüz %' + c2.dsti.toFixed(0) + ' iken önce eski bakiyeleri kapatmaya çalışıyoruz.'
        : (dTax > 0
          ? 'Maaştaki vergi kesintisi artınca aylık taksitleri döndürmek zorlaştı; tatil ve beyaz eşya planlarını rafa kaldırdık.'
          : (dBond <= -3.0
            ? 'Bankalar nakit sıkışıklığı nedeniyle tüketici kredisi limitlerini kıstı; mevcut taksitleri aksatmamak için harcamaları frenledik.'
            : (c2.dsti >= 65
              ? 'Maaşın büyük kısmı kredi ve kart taksitlerine gidiyor; bankayla yapılandırma masasına oturmadan bu yük taşınmaz.'
              : 'Taksit ödemelerimizi (%' + c2.dsti.toFixed(0) + ') şimdilik aksatmadan çeviriyoruz ama temkinli harcama dönemindeyiz.'))));
    var a2En = dRate >= 2.0
      ? 'The rate hike pushed up our loan and card installments right away; ' + c2.dsti.toFixed(0) + '% of income now goes to debt.'
      : (dRate <= -2.0
        ? 'Lower borrowing costs eased refinancing slightly, though we are focused on paying down existing balances first.'
        : 'Monthly installments (' + c2.dsti.toFixed(0) + '%) remain under control for now with tight household budgeting.');
    list.push(buildEntry(TEN_AGENT_SPECS[1], 'DSTI', '%' + c2.dsti.toFixed(0), a2Tr, a2En,
      'Tüketici Kredisi ve Borç Servisi', 'Consumer Credit & Debt Service'));

    // A03: SME Business Owner
    var a3Tr = dCorp > 0
      ? 'Kurumlar vergisindeki artış ve %' + loanRate.toFixed(1) + ' ticari kredi maliyeti nakit tamponumuzu eritti; yeni makine yatırımını iptal ettik.'
      : (dBond <= -3.0 || bondOp <= -5.0
        ? 'Merkez Bankasının tahvil satarak piyasadan nakit çekmesi bankaların ticari kredi musluğunu kıstı; işletme sermayesini çevirmekte zorlanıyoruz.'
        : (dRate >= 2.0
          ? 'Faiz artışı sonrası işletme kredileri %' + loanRate.toFixed(1) + ' bandına fırladı; stokları küçültüp sadece peşin siparişlere odaklandık.'
          : (dRate <= -2.0
            ? 'Kredi faizlerinin %' + loanRate.toFixed(1) + ' düzeyine gevşemesi nakit akışımıza nefes aldırdı, ancak hammadde fiyatlarındaki oynaklık temkinli olmamızı gerektiriyor.'
            : (state.pmi >= 51
              ? 'İç pazardaki siparişler ve PMI (' + Number(state.pmi || 50).toFixed(1) + ') üretim bandımızı canlı tutuyor; kademeli kapasite artışı planlıyoruz.'
              : 'İç talepteki durgunluk ve %' + loanRate.toFixed(1) + ' finansman maliyeti yüzünden yeni istihdamı şimdilik askıya aldık.'))));
    var a3En = dCorp > 0
      ? 'Higher corporate taxes and ' + loanRate.toFixed(1) + '% commercial loan costs squeezed our cash buffer; new equipment plans are on hold.'
      : (dBond <= -3.0
        ? 'Central Bank bond sales drained market liquidity and tightened bank credit lines for working capital.'
        : (dRate >= 2.0
          ? 'Higher commercial loan rates (' + loanRate.toFixed(1) + '%) forced us to trim inventories and focus on cash orders.'
          : 'We are managing working capital cautiously while monitoring order flow and financing costs.'));
    list.push(buildEntry(TEN_AGENT_SPECS[2], isEn ? 'Loan Rate' : 'Ticari Kredi', isEn ? (loanRate.toFixed(1) + '%') : ('%' + loanRate.toFixed(1)), a3Tr, a3En,
      'İşletme Kredisi, Vergi ve İç Talep', 'Working Capital, Taxes & Demand'));

    // A04: Exporting Industrialist
    var a4Tr = dTariff >= 2.0
      ? 'Gümrük tarifelerindeki artış ithal ara malı maliyetimizi yükseltti; Avrupa alıcılarına fiyat tutturmakta ve karşı misilleme riskini yönetmekte zorlanıyoruz.'
      : (dFxPct >= 3.0
        ? 'Döviz kurundaki %' + dFxPct.toFixed(1) + ' yükseliş ihracat fiyat rekabetimizi artırdı ama ithal girdi faturalarımız da aynı hızla kabardı.'
        : (dBond <= -3.0
          ? 'Piyasadaki likidite daralması ihracat finansmanı maliyetini yukarı çekti; vadeli dış siparişlerde nakit akışını sıkı yönetiyoruz.'
          : (dRate <= -2.0
            ? 'Faiz indiriminin kur üzerinde yarattığı hareketlilik dış sipariş marjımızı destekliyor, ancak kur oynaklığı fiyatlama öngörümüzü zorlaştırıyor.'
            : (state.reer > 102
              ? 'Reel kurun (' + Number(state.reer || 100).toFixed(1) + ') değerli seyretmesi dış pazardaki fiyat tutturma gücümüzü zorluyor; kâr marjımızdan fedakârlık ediyoruz.'
              : 'Kur ve dış sipariş dengesi (' + Number(state.reer || 100).toFixed(1) + ') öngörülebilir; fabrika vardiyalarını planlı biçimde sürdürüyoruz.'))));
    var a4En = dTariff >= 2.0
      ? 'Higher import tariffs pushed up our intermediate input costs and raised retaliation risks with overseas buyers.'
      : (dFxPct >= 3.0
        ? 'The ' + dFxPct.toFixed(1) + '% currency move improved export competitiveness while lifting imported input bills.'
        : 'FX predictability and export margins remain our main focus for overseas order books.');
    list.push(buildEntry(TEN_AGENT_SPECS[3], 'REER', Number(state.reer || 95).toFixed(1), a4Tr, a4En,
      'Döviz Öngörülebilirliği ve Dış Siparişler', 'FX Predictability & Export Orders'));

    // A05: Commercial Bank CEO
    var a5Tr = dBond <= -3.0 || bondOp <= -5.0
      ? 'Açık piyasa tahvil satışlarıyla bankacılık sisteminden likidite çekildi; fonlama maliyetimiz yükseldiği için kredi tahsis kriterlerini sıkılaştırıyoruz.'
      : (dRate >= 2.0
        ? 'Faiz artışı mevduat maliyetlerini yukarı çekerken kredi portföyünde takipteki alacakları (%' + Number(state.npl || 0).toFixed(1) + ') yakından izliyoruz.'
        : (dRate <= -2.0
          ? 'Politika faizindeki indirim fonlama baskısını hafifletti, ancak sermaye yeterliliği (%' + Number(state.car || 0).toFixed(1) + ') ve kredi riskini gözeterek temkinli büyüyoruz.'
          : (state.npl > 5.5
            ? 'Kredi komitesinde tahsilat riskleri gündemin ilk sırasında; takipteki alacaklar (%' + Number(state.npl || 0).toFixed(1) + ') karşılık giderlerini büyüttü.'
            : 'Bilanço rasyolarımız (%' + Number(state.car || 0).toFixed(1) + ' SYR, %' + Number(state.nim || 0).toFixed(1) + ' net faiz marjı) dengeli; seçici kredi akışını sürdürüyoruz.')));
    var a5En = dBond <= -3.0
      ? 'Central Bank bond sales drained interbank liquidity, raising funding costs and tightening credit underwriting.'
      : (state.npl > 5.5
        ? 'Asset quality is top of mind as bad loans (' + Number(state.npl || 0).toFixed(1) + '%) push up loan-loss provisions.'
        : 'Capital adequacy (' + Number(state.car || 0).toFixed(1) + '%) and margins remain balanced for selective lending.');
    list.push(buildEntry(TEN_AGENT_SPECS[4], 'NPL / CAR', '%' + Number(state.npl || 0).toFixed(1) + ' / ' + Number(state.car || 0).toFixed(0) + '%', a5Tr, a5En,
      'Kredi Kalitesi ve Sermaye Tamponu', 'Loan Quality & Capital Buffer'));

    // A06: Foreign Portfolio Investor
    var a6Tr = Math.abs(dRate) >= 15
      ? (dRate <= -15
        ? 'Politika faizinin tek çeyrekte ' + Math.abs(dRate).toFixed(0) + ' puan çakılıp %' + Number(policy.policyRate || 0).toFixed(1) + ' olması öngörülebilirliği tamamen bitirdi; ' + Math.round(state.cds || 0) + ' bp CDS ile yerel varlıklardan acil çıkış yapıyoruz.'
        : 'Tek hamlede +' + dRate.toFixed(0) + ' puanlık şok faiz artışı (%' + Number(policy.policyRate || 0).toFixed(1) + ') normal bir sıkılaşma değil panik sinyali; ' + Math.round(state.cds || 0) + ' bp CDS ve ' + c6.trust + '/100 güvenle yeni fon bağlamıyoruz.')
      : (breach
      ? 'Merkez Bankasının sözlü yönlendirmesiyle fiili kararı çelişti; güven kaybı nedeniyle tahvil pozisyonlarımızı azaltıp bekle-gör moduna geçtik.'
      : (dRate <= -2.5 && realRate < 0
        ? 'Sert faiz indirimi reel getiriyi negatife (' + fmtSigned(realRate, 1, ' puan') + ') itti; ' + Math.round(state.cds || 0) + ' bp CDS riskine karşı döviz pozisyonuna geçiyoruz.'
        : (dBond <= -3.0
          ? 'Likidite sıkılaştırması ve tahvil satışı kısa vadede devlet tahvili getirilerini yukarı çekti; CDS (' + Math.round(state.cds || 0) + ' bp) dengelenirse giriş artırabiliriz.'
          : (dRate >= 2.0
            ? 'Ortodoks faiz artışı ve ' + fmtSigned(realRate, 1, ' puan') + ' reel getiri yerel tahvil iştahımızı destekledi; ancak kalıcılığı izliyoruz.'
            : (state.cds >= 420
              ? 'Ülke risk primi (' + Math.round(state.cds || 0) + ' bp) risk limitlerimizin üstünde; kur ve rezerv tamponu güçlenmeden yeni fon sokmuyoruz.'
              : 'Pozitif reel getiri (' + fmtSigned(realRate, 1, ' puan') + ') ve makul CDS (' + Math.round(state.cds || 0) + ' bp) uzun vadeli portföy girişlerini destekliyor.')))));
    var a6En = breach
      ? 'Policy actions contradicted forward guidance; we trimmed local bond exposure until credibility is restored.'
      : (realRate < 0
        ? 'Negative real returns (' + fmtSigned(realRate, 1, 'pp') + ') against ' + Math.round(state.cds || 0) + 'bp CDS push portfolio flows outward.'
        : 'Real yields (' + fmtSigned(realRate, 1, 'pp') + ') and ' + Math.round(state.cds || 0) + 'bp CDS keep institutional inflows engaged.');
    list.push(buildEntry(TEN_AGENT_SPECS[5], 'CDS / Reel', Math.round(state.cds || 0) + 'bp | ' + fmtSigned(realRate, 1, 'p'), a6Tr, a6En,
      'Ülke Risk Primi (CDS) ve Reel Getiri', 'Sovereign CDS & Real Yield'));

    // A07: Fixed-Income Retiree (everyday voice — zero economist jargon)
    var a7Tr = dSpend <= -1.0
      ? 'Kamu desteklerinin kısılmasıyla sağlık ve fatura yükümüz arttı; sabit emekli maaşıyla ay sonunu getirmek her geçen ay daha da zorlaşıyor.'
      : (dSpend >= 1.0
        ? 'Sosyal destek ve kamu harcamalarındaki artış faturalarda biraz nefes aldırdı, ama pazardaki fiyatlar sabit maaşımızı eritmeye devam ediyor.'
        : (dRate <= -2.5
          ? 'Faizler düşünce bankadaki ufak birikimimizin getirisi azaldı, üstüne çarşı pazardaki fiyatlar yeniden hızlandı.'
          : (c7.mutfakEnflasyonu > 22
            ? 'Sabit emekli aylığımızla temel gıda ve eczane masraflarını karşılamak artık çok güç; pazardan her hafta daha az şeyle dönüyoruz.'
            : (dCpi <= -1.0
              ? 'Market ve manav fiyatlarındaki artışın hız kesmesi sabit gelirli bütçemize bir nebze rahatlık verdi.'
              : 'Fiyatların sakin kalması emekli maaşımızın alım gücünü korumamıza yardımcı oluyor; harcamaları ölçülü tutuyoruz.'))));
    var a7En = dSpend <= -1.0
      ? 'Tighter public spending added pressure to medical and utility bills on our fixed pension.'
      : (c7.mutfakEnflasyonu > 22
        ? 'Our fixed pension cannot keep pace with weekly grocery and pharmacy prices.'
        : 'Steady prices help protect our pension purchasing power month to month.');
    list.push(buildEntry(TEN_AGENT_SPECS[6], isEn ? 'Real Income' : 'Reel Gelir', fmtSigned(c7.incPct, 1, '%'), a7Tr, a7En,
      'Sabit Maaş Alım Gücü ve Gıda/İlaç Fiyatları', 'Fixed Pension Purchasing Power'));

    // A08: Agricultural Producer (everyday voice — farmer vocabulary, ZERO "çeyrek" or economist terms!)
    var a8Tr = dFxPct >= 2.5
      ? 'Döviz yükseldikçe mazot, gübre ve ilaç fiyatları anında tırmandı; tarlayı sürmeden maliyet katlanınca gelecek sezon ekimi daraltmayı düşünen çiftçi artıyor.'
      : (dRate >= 2.0
        ? 'Faiz artınca zirai kredi taksitleri hasat gelirini aşma noktasına geldi; yeni traktör ve sulama yatırımını durdurup sadece tarlayı döndürüyoruz.'
        : (dRate <= -2.0
          ? 'Ziraat kredisi faizlerinin gevşemesi tohum ve gübre alımında elimizi biraz rahatlattı, yeter ki mazot fiyatları kur yüzünden yeniden fırlamasın.'
          : (dSpend >= 1.0
            ? 'Tarımsal desteklerin artması mazot ve gübre faturasında çiftçiye biraz nefes aldırdı; yeni ekim sezonuna daha umutlu hazırlanıyoruz.'
            : (dBond <= -3.0
              ? 'Bankalarda nakit daralınca tarım kredisine ulaşmak zorlaştı; hasat gelene kadar tüccar vadesine mecbur kalıyoruz.'
              : 'Mazot, gübre ve sulama giderlerini dengede tutabilirsek bu sezon verimi koruyup borçsuz kapatabiliriz.'))));
    var a8En = dFxPct >= 2.5
      ? 'Currency depreciation pushed up diesel and fertilizer prices before planting even started.'
      : (dRate >= 2.0
        ? 'Higher farm loan rates put new tractor and irrigation upgrades on hold for the season.'
        : 'Keeping fuel, seed, and farm credit manageable lets us protect this season’s harvest.');
    list.push(buildEntry(TEN_AGENT_SPECS[7], isEn ? 'FX Impact' : 'Kur Etkisi', fmtSigned(dFxPct, 1, '%'), a8Tr, a8En,
      'Mazot/Gübre Maliyeti ve Zirai Finansman', 'Fuel/Fertilizer Costs & Farm Credit'));

    // A09: Tech Startup Founder (v1.9.1: full venture, payroll-tax, hardware-tariff, liquidity & CDS channels)
    var a9Tr = dCorp > 0
      ? 'Kurumlar vergisindeki artış Ar-Ge ve mühendis istihdamı bütçemizi daralttı; yeni ürün lansmanını ötelemek zorunda kaldık.'
      : (dTax > 0
        ? 'Ücret ve istihdam vergisindeki yükseliş kıdemli yazılım mühendisi maliyetimizi kabarttı; yeni ekip alımlarını dondurup verimliliğe odaklanıyoruz.'
        : (dTariff >= 3.0
          ? 'Gümrük tarifelerindeki artış sunucu, çip ve donanım ithalat maliyetimizi yukarı çekti; altyapı büyümesini kademeli yayıyoruz.'
          : (dRate >= 2.0 || dBond <= -3.0
            ? 'Sıkılaşan finansal koşullar risk sermayesi iştahını soğuttu; nakit yakma hızını kısarak eldeki fonun ömrünü uzatıyoruz.'
            : (dSpend >= 1.5
              ? 'Kamu harcamalarındaki artış dijital dönüşüm ve teknoloji ihalelerinde yeni sipariş kapısı açtı; nakit akışımız güçlendi.'
              : (dRate <= -2.5 || dBond >= 3.0
                ? 'Likiditenin genişlemesi ve faizlerin gevşemesi erken aşama yatırım turlarına yeniden iştah getirdi; yeni ürün ve ihracat açılımını hızlandırıyoruz.'
                : (state.cds >= 400
                  ? 'Ülke risk priminin (' + Math.round(state.cds || 0) + ' bp) yüksekliği yabancı fonların yatırım kararlarını geciktiriyor; kurumsal satışla köprü finansman kuruyoruz.'
                  : 'Sermaye akımları ve istikrarlı büyüme yeni yazılım yatırımlarımız ve mühendis alımlarımız için elverişli zemin sunuyor.'))))));
    var a9En = dCorp > 0
      ? 'Higher corporate taxes squeezed our R&D and engineering runway.'
      : (dTax > 0
        ? 'Higher payroll taxes raised senior engineering costs, forcing us to pause hiring.'
        : (dTariff >= 3.0
          ? 'Higher tariffs inflated our server and hardware import costs, slowing infrastructure rollout.'
          : (dRate >= 2.0 || dBond <= -3.0
            ? 'Tighter liquidity cooled VC appetite; we are cutting burn rate to extend runway.'
            : (dSpend >= 1.5
              ? 'Higher public spending opened new digital procurement contracts and strengthened cash flow.'
              : (dRate <= -2.5 || dBond >= 3.0
                ? 'Easier financing revived early-stage VC appetite, letting us accelerate product expansion.'
                : (state.cds >= 400
                  ? 'Elevated country risk (' + Math.round(state.cds || 0) + 'bp) delays international VC rounds.'
                  : 'Steady growth and capital inflows support our product expansion and hiring.'))))));
    list.push(buildEntry(TEN_AGENT_SPECS[8], isEn ? 'Cap. Flow' : 'Sermaye Akımı', fmtSigned(state.capitalFlow || 0, 1, ''), a9Tr, a9En,
      'Risk Sermayesi ve Kurum Vergisi', 'Venture Funding & Corp. Tax'));

    // A10: Real Estate Developer
    var a10Tr = dLtv <= -5
      ? 'Konut kredisi üst limitinin %' + Math.round(policy.ltvLimit || 70) + ' düzeyine çekilmesi alıcıların peşinat engelini büyüttü; yeni şantiyeleri askıya aldık.'
      : (dLtv >= 5 || dRate <= -2.0
        ? 'Konut finansmanı koşullarındaki gevşeme satış ofislerine yeniden talep getirdi; stoktaki daireleri eritmeye başladık.'
        : (loanRate > 28
          ? 'Yüksek konut kredisi faizleri (%' + loanRate.toFixed(1) + ') yüzünden kredili satışlar neredeyse durdu; sadece nakit alıcılara odaklanıyoruz.'
          : 'Konut kredisi erişimi ve inşaat maliyetleri dengeli; mevcut projeleri planlanan takvimde sürdürüyoruz.'));
    var a10En = dLtv <= -5
      ? 'Lower mortgage LTV caps (' + Math.round(policy.ltvLimit || 70) + '%) raised down-payment hurdles and paused new starts.'
      : (loanRate > 28
        ? 'High mortgage rates (' + loanRate.toFixed(1) + '%) stalled financed home sales.'
        : 'Balanced mortgage access keeps ongoing residential projects on schedule.');
    list.push(buildEntry(TEN_AGENT_SPECS[9], 'LTV', '%' + Math.round(policy.ltvLimit || 70), a10Tr, a10En,
      'Konut Kredisi (LTV) ve İnşaat Finansmanı', 'Mortgage LTV & Financing'));

    // A11: Market Economist
    var a11Tr = Math.abs(dRate) >= 15
      ? ('Tek çeyrekte ' + (dRate > 0 ? '+' : '') + dRate.toFixed(1) + ' puanlık faiz savrulması (%' + Number(policy.policyRate || 0).toFixed(1) + ') iktisadi öngörülebilirliği parçaladı; güven ' + c11.trust + '/100 düzeyindeyken aktarım mekanizması sağlıklı çalışmaz.')
      : (breach
      ? 'Sözlü yönlendirmeyle fiili faiz kararı çelişince piyasa güveni ' + c11.trust + '/100 düzeyine indi; beklentileri yeniden çıpalamak için tutarlı adımlar şart.'
      : (dRate <= -2.5 && realRate < 0
        ? 'Politika faizindeki sert indirim reel faizi ' + fmtSigned(realRate, 1, ' puan') + ' bölgesine çekti; 2 çeyrek sonra kur geçişkenliği ve yapışkan enflasyon riski belirginleşiyor.'
        : (dBond <= -3.0
          ? 'Açık piyasa tahvil satışıyla likidite çekilmesi faiz kanalını destekliyor; ancak çıktı açığı üzerindeki gecikmeli soğuma yakından izlenmeli.'
          : (dRate >= 2.0
            ? 'Faiz artışı reel çıpayı güçlendirdi (' + fmtSigned(realRate, 1, ' puan') + '); dezenflasyon hızı ile büyüme fedakârlığı arasındaki denge önümüzdeki iki çeyrekte netleşecek.'
            : (c11.trust < 45
              ? 'Güven endeksi kritik eşiğin altında (' + c11.trust + '/100); düşük güven yüzünden faiz kararlarının piyasaya aktarımı zayıflamış durumda.'
              : 'Reel faiz (' + fmtSigned(realRate, 1, ' puan') + ') ve güven dengesi (' + c11.trust + '/100) beklentileri çıpalı tutuyor; erken gevşeme tuzağından kaçınılmalı.')))));
    var a11En = breach
      ? 'Policy contradicted forward guidance, lowering trust to ' + c11.trust + '/100; consistent tightening is needed to re-anchor expectations.'
      : (realRate < 0
        ? 'Negative real policy rates (' + fmtSigned(realRate, 1, 'pp') + ') risk unanchoring expectations and fueling FX pass-through two quarters ahead.'
        : 'Real rates (' + fmtSigned(realRate, 1, 'pp') + ') and trust (' + c11.trust + '/100) keep expectations anchored.');
    list.push(buildEntry(TEN_AGENT_SPECS[10], isEn ? 'Real Rate' : 'Reel Faiz', fmtSigned(realRate, 1, 'p'), a11Tr, a11En,
      'Makro Görünüm ve Politika Çıpası', 'Macro Outlook & Policy Anchor'));

    // A12: High-Income Asset Holder
    var a12Tr = realDepRate < -2.0
      ? 'Enflasyonun altında kalan mevduat getirisi (' + fmtSigned(realDepRate, 1, '%') + ') birikimlerimizi hızla eritiyor; portföyü döviz, altın ve gayrimenkule kaydırıyoruz.'
      : (dBond <= -3.0
        ? 'Tahvil satışlarıyla devlet iç borçlanma getirileri yükseldi; nakdimizin bir kısmını kısa vadeli tahvil ve mevduata park ediyoruz.'
        : (dCorp > 0
          ? 'Vergi artışları sermaye gelirlerimizi törpüledi; yurt içi sabit getirili varlıklarda pozisyonumuzu yeniden dengeliyoruz.'
          : (realDepRate >= 2.0
            ? 'Pozitif reel mevduat getirisi (' + fmtSigned(realDepRate, 1, '%') + ') tasarruflarımızı yerel para mevduatta ve tahvilde tutmayı cazip kılıyor; dövize kaçma ihtiyacımız azaldı.'
            : 'Mevduat getirisi enflasyonla başa baş (' + fmtSigned(realDepRate, 1, '%') + '); portföyü yerel mevduat ile döviz arasında dengeli bölüştürüyoruz.')));
    var a12En = realDepRate < -2.0
      ? 'Negative real deposit yields (' + fmtSigned(realDepRate, 1, '%') + ') are eroding savings; we are rotating into FX, gold, and real estate.'
      : (realDepRate >= 2.0
        ? 'Positive real deposit yields (' + fmtSigned(realDepRate, 1, '%') + ') make local-currency deposits and bonds attractive again.'
        : 'Real deposit yields (' + fmtSigned(realDepRate, 1, '%') + ') are near break-even; we keep a balanced local/FX allocation.');
    list.push(buildEntry(TEN_AGENT_SPECS[11], isEn ? 'Real Yield' : 'Reel Getiri', fmtSigned(realDepRate, 1, '%'), a12Tr, a12En,
      'Reel Mevduat Getirisi ve Servet Koruması', 'Real Deposit Yield & Wealth Protection'));

    return auditAgentConsistency(list, state, policy, lang);
  }

  async function enrichWithByokLLM(pop, state, prevState, policy, prevPolicy, lang, guidanceResult) {
    var baseList = getTenAgentReactions(pop, state, prevState, policy, prevPolicy, lang, guidanceResult);
    if (root.EconChessAI && typeof root.EconChessAI.enrichTenAgentsBatch === 'function') {
      try {
        var aiResult = await root.EconChessAI.enrichTenAgentsBatch(baseList, state, policy, lang);
        if (aiResult && Array.isArray(aiResult) && aiResult.length === baseList.length) {
          return auditAgentConsistency(aiResult, state, policy, lang);
        }
      } catch (e) { /* deterministic fallback */ }
    }
    return baseList;
  }

  var api = {
    HOUSEHOLD_COUNT: HOUSEHOLD_COUNT,
    TEN_AGENT_SPECS: TEN_AGENT_SPECS,
    COUNTRY_DEMOGRAPHICS: COUNTRY_DEMOGRAPHICS,
    computeDualTrust: computeDualTrust,
    getTierMeta: getTierMeta,
    createHouseholdPopulation: createHouseholdPopulation,
    computeLorenzAndGini: computeLorenzAndGini,
    computeCohortSummaries: computeCohortSummaries,
    getCohortPayloadForAI: getCohortPayloadForAI,
    stepHouseholds: stepHouseholds,
    getTenAgentReactions: getTenAgentReactions,
    auditAgentConsistency: auditAgentConsistency,
    enrichWithByokLLM: enrichWithByokLLM
  };

  root.EconChessAgents = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
