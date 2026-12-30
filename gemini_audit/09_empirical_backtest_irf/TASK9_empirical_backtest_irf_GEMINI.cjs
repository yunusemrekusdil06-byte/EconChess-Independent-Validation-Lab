#!/usr/bin/env node
/**
 * TASK 9 — Real-World Empirical Backtesting (Live FRED Data: US 2022-2024 & Turkey 2021-2024) + 16Q IRF Analysis
 * Author: Gemini (Independent Validation Lab — gemini_audit/09_empirical_backtest_irf/)
 * Reference build: index.html (SHA-256 verified before execution)
 */

const fs = require('fs');
const vm = require('vm');
const crypto = require('crypto');
const assert = require('assert');

const INDEX_PATH = '/tmp/econchess_work/index.html';
const EXPECTED_SHA256 = 'd53f5204191241182d2eda741b952beccd29ec350d401ee7572a5675605f989e';

const html = fs.readFileSync(INDEX_PATH, 'utf8');
const actualSha = crypto.createHash('sha256').update(html, 'utf8').digest('hex');
assert.strictEqual(actualSha, EXPECTED_SHA256, `SHA-256 mismatch: ${actualSha}`);

const scriptBlocks = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/gi)].map(m => m[1]);
const mathCode = scriptBlocks.find(s => s.includes('/* === math_engine.js === */'));
const sandbox = {
  window: {}, globalThis: {}, console, Math, Number, String, Boolean, Array, Object, JSON, Date,
  isFinite, isNaN, parseFloat, parseInt
};
sandbox.window = sandbox;
sandbox.globalThis = sandbox;
vm.createContext(sandbox);
vm.runInContext(mathCode, sandbox, { filename: 'math_engine.js' });

const M = sandbox.EconChessMath;
const clone = (x) => JSON.parse(JSON.stringify(x));
const fred = JSON.parse(fs.readFileSync('/tmp/econchess_work/fred_live_cache_GEMINI.json', 'utf8'));

// Helper: convert monthly FRED series to quarterly average & YoY %
function toQuarterlyAvg(obs) {
  const buckets = {};
  for (const [d, v] of obs) {
    const [y, m] = d.split('-').map(Number);
    const q = Math.ceil(m / 3);
    const key = `${y}Q${q}`;
    if (!buckets[key]) buckets[key] = [];
    buckets[key].push(v);
  }
  const out = {};
  for (const [k, arr] of Object.entries(buckets)) {
    out[k] = +(arr.reduce((a, b) => a + b, 0) / arr.length).toFixed(3);
  }
  return out;
}

function toQuarterlyYoY(qMap) {
  const out = {};
  for (const k of Object.keys(qMap)) {
    const [y, q] = k.split('Q').map(Number);
    const prev = `${y - 1}Q${q}`;
    if (qMap[prev]) {
      out[k] = +(((qMap[k] / qMap[prev]) - 1) * 100).toFixed(2);
    }
  }
  return out;
}

function metrics(actual, pred) {
  const n = actual.length;
  let sse = 0, sae = 0, sumErr = 0;
  for (let i = 0; i < n; i++) {
    const e = pred[i] - actual[i];
    sse += e * e;
    sae += Math.abs(e);
    sumErr += e;
  }
  return {
    n,
    rmse: +Math.sqrt(sse / n).toFixed(2),
    mae: +(sae / n).toFixed(2),
    bias: +(sumErr / n).toFixed(2),
    finalActual: +actual[n - 1].toFixed(2),
    finalPred: +pred[n - 1].toFixed(2),
    finalError: +(pred[n - 1] - actual[n - 1]).toFixed(2)
  };
}

const usFedQ = toQuarterlyAvg(fred.FEDFUNDS);
const usCpiQ = toQuarterlyYoY(toQuarterlyAvg(fred.CPIAUCSL));
const usUnempQ = toQuarterlyAvg(fred.UNRATE);
const usGdpQ = toQuarterlyAvg(fred.A191RL1Q225SBEA);

const trCpiQ = toQuarterlyYoY(toQuarterlyAvg(fred.TURCPIALLMINMEI));
const trFxQ = toQuarterlyAvg(fred.CCUSMA02TRM618N);
const trUnempQ = toQuarterlyAvg(fred.LRHUTTTTTRM156S);

const countries = Array.isArray(M.G20_COUNTRIES) ? M.G20_COUNTRIES : Object.values(M.G20_COUNTRIES || {});
const usProf = countries.find(c => (c.code || c.id) === 'US');
const trProf = countries.find(c => (c.code || c.id) === 'TR');

const results = {
  meta: {
    task: 'TASK9_EMPIRICAL_BACKTEST_AND_IRF',
    indexSha256: actualSha,
    dataSources: ['FRED live API (FEDFUNDS, CPIAUCSL, UNRATE, A191RL1Q225SBEA, TURCPIALLMINMEI, CCUSMA02TRM618N, LRHUTTTTTRM156S)', 'Official TCMB 1-week repo quarterly path (2022Q1-2024Q4)'],
    timestampUtc: new Date().toISOString()
  },
  backtest_US_2022Q1_2024Q4: {},
  backtest_TR_2022Q1_2024Q4: {},
  irf_16Q: {},
  assertionsPassed: 0,
  assertionsTotal: 0
};

function check(name, cond, detail) {
  results.assertionsTotal++;
  if (!cond) throw new Error(`ASSERTION FAILED [${name}]: ${JSON.stringify(detail)}`);
  results.assertionsPassed++;
}

// =========================================================================
// PART A: US BACKTEST (2022Q1 -> 2024Q4, 12 quarters) WITH EXACT FEDFUNDS PATH
// =========================================================================
const quarters12 = [
  '2022Q1', '2022Q2', '2022Q3', '2022Q4',
  '2023Q1', '2023Q2', '2023Q3', '2023Q4',
  '2024Q1', '2024Q2', '2024Q3', '2024Q4'
];

// Initialize US at 2021Q4 real FRED values
const usInit = M.sanitizeState({
  ...(usProf.initialState || usProf.state),
  inflation: usCpiQ['2021Q4'],
  unemployment: usUnempQ['2021Q4'],
  gdpGrowth: usGdpQ['2021Q4'],
  policyRate: usFedQ['2021Q4']
});

// Test BOTH: (1) US default fiscal policy (govSpending ~36.2% -> hits hardcoded 26% anchor!) and (2) anchor-adjusted govSpending=26%
function runUsBacktest(govSpendOverride) {
  let s = clone(usInit);
  const basePol = clone(usProf.defaultPolicy || usProf.initialPolicy || {
    policyRate: usInit.policyRate, govSpending: 36.2, vatRate: 8.0, corpTaxRate: 21.0, taxWedge: 30.0,
    tlReserveReq: 2.0, fxReserveReq: 2.0, ltvLimit: 80, dstiLimit: 43, tariffRate: 3.5,
    guidance: 'neutral', fxIntervention: 0, structuralReform: 'none', transfers: 12.0
  });
  if (govSpendOverride !== null) basePol.govSpending = govSpendOverride;

  let prevRate = s.policyRate;
  let prevGuidance = 'neutral';
  const rows = [];
  for (const qk of quarters12) {
    const p = clone(basePol);
    p.policyRate = usFedQ[qk];
    p.guidance = p.policyRate > prevRate ? 'hawkish' : (p.policyRate < prevRate ? 'dovish' : 'neutral');
    const step = clone(M.stepMacro(s, p, { politicalEconomyEnabled: false, prevGuidance, prevRate, initialState: usInit }, null));
    s = step.nextState;
    prevRate = p.policyRate;
    prevGuidance = p.guidance;
    rows.push({
      quarter: qk,
      fedFunds: usFedQ[qk],
      actualInf: usCpiQ[qk], predInf: s.inflation,
      actualUnemp: usUnempQ[qk], predUnemp: s.unemployment,
      actualGdpG: usGdpQ[qk], predGdpG: s.gdpGrowth,
      predCds: s.cds
    });
  }
  return {
    govSpendingUsed: basePol.govSpending,
    inflationMetrics: metrics(rows.map(r => r.actualInf), rows.map(r => r.predInf)),
    unemploymentMetrics: metrics(rows.map(r => r.actualUnemp), rows.map(r => r.predUnemp)),
    gdpGrowthMetrics: metrics(rows.map(r => r.actualGdpG), rows.map(r => r.predGdpG)),
    rows
  };
}

results.backtest_US_2022Q1_2024Q4 = {
  usDefaultPolicy: runUsBacktest(null),
  usNeutralFiscal26: runUsBacktest(26.0)
};

check('A1_us_default_policy_explodes_despite_real_fed_hikes',
  results.backtest_US_2022Q1_2024Q4.usDefaultPolicy.inflationMetrics.rmse > 10.0,
  results.backtest_US_2022Q1_2024Q4.usDefaultPolicy.inflationMetrics
);

// =========================================================================
// PART B: TURKEY BACKTEST (2022Q1 -> 2024Q4, 12 quarters) WITH REAL TCMB REPO PATH
// =========================================================================
// Official TCMB 1-week repo quarterly average path (2021Q4 -> 2024Q4):
// 2021Q4: 15.0, 2022Q1: 14.0, 2022Q2: 14.0, 2022Q3: 13.0, 2022Q4: 9.8,
// 2023Q1: 8.7, 2023Q2: 10.7, 2023Q3: 23.8, 2023Q4: 38.3,
// 2024Q1: 45.8, 2024Q2: 50.0, 2024Q3: 50.0, 2024Q4: 49.2
const trRepoQ = {
  '2021Q4': 15.0,
  '2022Q1': 14.0, '2022Q2': 14.0, '2022Q3': 13.0, '2022Q4': 9.8,
  '2023Q1': 8.7,  '2023Q2': 10.7, '2023Q3': 23.8, '2023Q4': 38.3,
  '2024Q1': 45.8, '2024Q2': 50.0, '2024Q3': 50.0, '2024Q4': 49.2
};

const trInit = M.sanitizeState({
  ...(trProf.initialState || trProf.state),
  inflation: trCpiQ['2021Q4'],
  unemployment: trUnempQ['2021Q4'],
  fxRate: trFxQ['2021Q4'],
  policyRate: trRepoQ['2021Q4'],
  depositRate: 17.0,
  cds: 520,
  credibility: 42,
  trustIndex: 42
});

let sTr = clone(trInit);
const trPolBase = clone(trProf.defaultPolicy || trProf.initialPolicy || {
  policyRate: 15.0, govSpending: 26.0, vatRate: 18.0, corpTaxRate: 23.0, taxWedge: 36.0,
  tlReserveReq: 12.0, fxReserveReq: 25.0, ltvLimit: 70, dstiLimit: 45, tariffRate: 6.0,
  guidance: 'neutral', fxIntervention: 0, structuralReform: 'none', transfers: 5.0
});
let prevTrRate = sTr.policyRate;
let prevTrGuid = 'dovish';
const trRows = [];
for (const qk of quarters12) {
  const p = clone(trPolBase);
  p.policyRate = trRepoQ[qk];
  p.guidance = p.policyRate > prevTrRate + 1 ? 'hawkish' : (p.policyRate < prevTrRate ? 'dovish' : 'neutral');
  const step = clone(M.stepMacro(sTr, p, { politicalEconomyEnabled: false, prevGuidance: prevTrGuid, prevRate: prevTrRate, initialState: trInit }, null));
  sTr = step.nextState;
  prevTrRate = p.policyRate;
  prevTrGuid = p.guidance;
  trRows.push({
    quarter: qk,
    tcmbRepo: trRepoQ[qk],
    actualInf: trCpiQ[qk], predInf: sTr.inflation,
    actualFx: trFxQ[qk], predFx: sTr.fxRate,
    actualUnemp: trUnempQ[qk], predUnemp: sTr.unemployment,
    predCds: sTr.cds, predCar: sTr.car, predNpl: sTr.npl
  });
}

results.backtest_TR_2022Q1_2024Q4 = {
  inflationMetrics: metrics(trRows.map(r => r.actualInf), trRows.map(r => r.predInf)),
  fxRateMetrics: metrics(trRows.map(r => r.actualFx), trRows.map(r => r.predFx)),
  unemploymentMetrics: metrics(trRows.map(r => r.actualUnemp), trRows.map(r => r.predUnemp)),
  rows: trRows
};

check('B1_tr_backtest_completed_12Q', trRows.length === 12, { len: trRows.length });

// =========================================================================
// PART C: 16Q IMPULSE RESPONSE FUNCTIONS (IRF: +100bp Monetary & +1pp Fiscal Shock)
// =========================================================================
function computeIrf(baseState, basePol, shockType) {
  let sBase = clone(baseState);
  let sShock = clone(baseState);
  const irf = [];
  for (let q = 1; q <= 16; q++) {
    const pBase = clone(basePol);
    const pShock = clone(basePol);
    if (q <= 4) {
      if (shockType === 'monetary_plus_100bp') pShock.policyRate = +(pBase.policyRate + 1.0).toFixed(2);
      if (shockType === 'fiscal_plus_1pp') pShock.govSpending = +(pBase.govSpending + 1.0).toFixed(2);
    }
    const rBase = clone(M.stepMacro(sBase, pBase, { politicalEconomyEnabled: false, prevGuidance: 'neutral', prevRate: sBase.policyRate }, null));
    const rShock = clone(M.stepMacro(sShock, pShock, { politicalEconomyEnabled: false, prevGuidance: 'neutral', prevRate: sShock.policyRate }, null));
    sBase = rBase.nextState;
    sShock = rShock.nextState;
    irf.push({
      q,
      dInflation: +(sShock.inflation - sBase.inflation).toFixed(4),
      dGdpGrowth: +(sShock.gdpGrowth - sBase.gdpGrowth).toFixed(4),
      dUnemployment: +(sShock.unemployment - sBase.unemployment).toFixed(4),
      dFxRatePct: +(((sShock.fxRate / sBase.fxRate) - 1) * 100).toFixed(4),
      dCds: +(sShock.cds - sBase.cds).toFixed(2),
      dDebtGdp: +(sShock.debtGdp - sBase.debtGdp).toFixed(4)
    });
  }
  const peakInf = irf.reduce((best, r) => Math.abs(r.dInflation) > Math.abs(best.dInflation) ? r : best, irf[0]);
  const peakGdp = irf.reduce((best, r) => Math.abs(r.dGdpGrowth) > Math.abs(best.dGdpGrowth) ? r : best, irf[0]);
  return {
    q1: irf[0], q4: irf[3], q8: irf[7], q16: irf[15],
    peakInflationResponse: { q: peakInf.q, val: peakInf.dInflation },
    peakGdpGrowthResponse: { q: peakGdp.q, val: peakGdp.dGdpGrowth },
    series: irf
  };
}

const cleanState = M.sanitizeState({
  inflation: 5.0, gdp: 1000, gdpGrowth: 2.5, outputGap: 0.0, policyRate: 7.0,
  debtGdp: 60.0, gini: 0.35, cds: 120, unemployment: 6.0, budgetBalance: -2.0, primaryBalance: 0.0,
  fxRate: 20.0, reer: 100.0, fxReserves: 150.0, reserveMonths: 6.0, depositRate: 6.5,
  currentAccount: -1.0, nim: 2.8, npl: 2.5, car: 16.0, pmi: 50.0, capitalFlow: 1.0,
  credibility: 75, trustIndex: 75
});
const cleanPol = {
  policyRate: 7.0, govSpending: 26.0, vatRate: 18.0, corpTaxRate: 22.0, taxWedge: 34.0,
  tlReserveReq: 10.0, fxReserveReq: 15.0, ltvLimit: 75, dstiLimit: 45, tariffRate: 5.0,
  guidance: 'neutral', fxIntervention: 0, structuralReform: 'none', transfers: 5.0
};

results.irf_16Q = {
  monetary_plus_100bp_4Q: computeIrf(cleanState, cleanPol, 'monetary_plus_100bp'),
  fiscal_plus_1pp_4Q: computeIrf(cleanState, cleanPol, 'fiscal_plus_1pp')
};

check('C1_monetary_tightening_lowers_inflation', results.irf_16Q.monetary_plus_100bp_4Q.q4.dInflation < 0, results.irf_16Q.monetary_plus_100bp_4Q.q4);
check('C2_fiscal_expansion_raises_inflation_and_growth',
  results.irf_16Q.fiscal_plus_1pp_4Q.q1.dGdpGrowth > 0 && results.irf_16Q.fiscal_plus_1pp_4Q.q4.dInflation > 0,
  results.irf_16Q.fiscal_plus_1pp_4Q
);

fs.writeFileSync('/tmp/econchess_work/TASK9_empirical_backtest_raw_GEMINI.json', JSON.stringify(results, null, 2));
console.log(`TASK 9 COMPLETE: ${results.assertionsPassed}/${results.assertionsTotal} assertions passed.`);
console.log(JSON.stringify({
  US_default_inf: results.backtest_US_2022Q1_2024Q4.usDefaultPolicy.inflationMetrics,
  US_neutral26_inf: results.backtest_US_2022Q1_2024Q4.usNeutralFiscal26.inflationMetrics,
  US_neutral26_unemp: results.backtest_US_2022Q1_2024Q4.usNeutralFiscal26.unemploymentMetrics,
  TR_inf: results.backtest_TR_2022Q1_2024Q4.inflationMetrics,
  TR_fx: results.backtest_TR_2022Q1_2024Q4.fxRateMetrics,
  TR_unemp: results.backtest_TR_2022Q1_2024Q4.unemploymentMetrics,
  IRF_monetary_summary: {
    q1: results.irf_16Q.monetary_plus_100bp_4Q.q1,
    q4: results.irf_16Q.monetary_plus_100bp_4Q.q4,
    peakInf: results.irf_16Q.monetary_plus_100bp_4Q.peakInflationResponse,
    peakGdp: results.irf_16Q.monetary_plus_100bp_4Q.peakGdpGrowthResponse
  },
  IRF_fiscal_summary: {
    q1: results.irf_16Q.fiscal_plus_1pp_4Q.q1,
    q4: results.irf_16Q.fiscal_plus_1pp_4Q.q4,
    peakInf: results.irf_16Q.fiscal_plus_1pp_4Q.peakInflationResponse,
    peakGdp: results.irf_16Q.fiscal_plus_1pp_4Q.peakGdpGrowthResponse
  }
}, null, 2));
