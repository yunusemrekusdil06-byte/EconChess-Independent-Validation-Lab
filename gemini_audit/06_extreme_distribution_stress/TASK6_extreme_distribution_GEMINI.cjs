#!/usr/bin/env node
/**
 * TASK 6 — Extreme Income & Wealth Distribution Stress Lab (Gini / Lorenz / Palma / Macro Feedback)
 * Author: Gemini (Independent Validation Lab — gemini_audit/06_extreme_distribution_stress/)
 * Reference build: index.html (SHA-256 verified before execution)
 *
 * Tests the user's core question:
 * "What happens when 100% of income goes to 1 person? Does Gini, Lorenz, Palma, and the macro engine respond accurately?"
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
const findScript = (marker) => {
  const hit = scriptBlocks.find(s => s.includes(marker));
  if (!hit) throw new Error('Missing script block: ' + marker);
  return hit;
};
const mathCode = findScript('/* === math_engine.js === */');
const agentsCode = findScript('/* === agents_engine.js === */');

const sandbox = {
  window: {},
  globalThis: {},
  console, Math, Number, String, Boolean, Array, Object, JSON, Date,
  isFinite, isNaN, parseFloat, parseInt
};
sandbox.window = sandbox;
sandbox.globalThis = sandbox;
vm.createContext(sandbox);
vm.runInContext(mathCode, sandbox, { filename: 'math_engine.js' });
vm.runInContext(agentsCode, sandbox, { filename: 'agents_engine.js' });

const M = sandbox.EconChessMath;
const A = sandbox.EconChessAgents;
const clone = (x) => JSON.parse(JSON.stringify(x));

// Exact textbook mathematical Gini (unclamped, allowing 0 incomes)
function exactGini(arr) {
  const n = arr.length;
  if (n === 0) return null;
  const s = [...arr].sort((a, b) => a - b);
  const total = s.reduce((acc, v) => acc + v, 0);
  if (total <= 0) return null;
  let weighted = 0;
  for (let i = 0; i < n; i++) weighted += (i + 1) * s[i];
  return +((2 * weighted) / (n * total) - (n + 1) / n).toFixed(4);
}

// Area-under-Lorenz implied Gini from 21-point Lorenz curve
function lorenzImpliedGini(points) {
  let area = 0;
  for (let i = 1; i < points.length; i++) {
    const dx = (points[i].x - points[i - 1].x) / 100;
    const avgY = ((points[i].y + points[i - 1].y) / 2) / 100;
    area += dx * avgY;
  }
  return +(1 - 2 * area).toFixed(4);
}

function makeAgents(incomes, wealths = null) {
  return incomes.map((inc, idx) => ({
    id: idx + 1,
    realIncome: inc,
    nominalIncome: inc,
    liquidWealth: wealths ? wealths[idx] : inc * 2,
    debt: inc * 0.5,
    stress: 20,
    consumptionIdx: 1.0,
    mutfakEnflasyonu: 20.0,
    dsti: 25,
    def: 0,
    emp: 1,
    decile: Math.min(10, Math.floor((idx / Math.max(1, incomes.length)) * 10) + 1)
  }));
}

const results = {
  meta: {
    task: 'TASK6_EXTREME_DISTRIBUTION_STRESS_LAB',
    indexSha256: actualSha,
    timestampUtc: new Date().toISOString()
  },
  scenarios: {},
  macroFeedbackTest: {},
  assertionsPassed: 0,
  assertionsTotal: 0
};

function check(name, cond, detail) {
  results.assertionsTotal++;
  if (!cond) throw new Error(`ASSERTION FAILED [${name}]: ${JSON.stringify(detail)}`);
  results.assertionsPassed++;
}

// =========================================================================
// SCENARIO 1: 100% of Income to 1 Person (999 agents = 0, 1 agent = 1,000,000)
// =========================================================================
const incAllToOneZero = Array(999).fill(0).concat([1000000]);
const resS1 = clone(A.computeLorenzAndGini(makeAgents(incAllToOneZero)));
const trueGiniS1 = exactGini(incAllToOneZero);
const lorenzGiniS1 = lorenzImpliedGini(resS1.points);
results.scenarios.S1_all_income_to_1_of_1000_zeros = {
  n: 1000,
  trueMathGini: trueGiniS1,
  engineReportedGini: resS1.gini,
  lorenzCurveImpliedGini: lorenzGiniS1,
  giniError: +(resS1.gini - trueGiniS1).toFixed(4),
  lorenzVsGiniInternalContradiction: +(lorenzGiniS1 - resS1.gini).toFixed(4),
  palmaRatio: resS1.palmaRatio,
  lorenzAt95Pct: resS1.points.find(p => p.x === 95),
  lorenzAt100Pct: resS1.points.find(p => p.x === 100),
  sanitizeStateGini: M.sanitizeState({ gini: resS1.gini }).gini
};
check('S1_gini_silently_capped_at_072', resS1.gini === 0.72 && trueGiniS1 === 0.999, results.scenarios.S1_all_income_to_1_of_1000_zeros);
check('S1_sanitizeState_double_clips_to_070', results.scenarios.S1_all_income_to_1_of_1000_zeros.sanitizeStateGini === 0.70, results.scenarios.S1_all_income_to_1_of_1000_zeros);
check('S1_palma_unclamped_while_gini_clamped', resS1.palmaRatio > 2000 && resS1.gini === 0.72, results.scenarios.S1_all_income_to_1_of_1000_zeros);

// =========================================================================
// SCENARIO 2: Perfect Equality (1,000 agents all income = 50,000)
// =========================================================================
const incPerfectEq = Array(1000).fill(50000);
const resS2 = clone(A.computeLorenzAndGini(makeAgents(incPerfectEq)));
const trueGiniS2 = exactGini(incPerfectEq);
const lorenzGiniS2 = lorenzImpliedGini(resS2.points);
results.scenarios.S2_perfect_equality_1000 = {
  n: 1000,
  trueMathGini: trueGiniS2,
  engineReportedGini: resS2.gini,
  lorenzCurveImpliedGini: lorenzGiniS2,
  giniError: +(resS2.gini - trueGiniS2).toFixed(4),
  palmaRatio: resS2.palmaRatio,
  sanitizeStateGini: M.sanitizeState({ gini: resS2.gini }).gini
};
check('S2_perfect_equality_floored_at_018', resS2.gini === 0.18 && trueGiniS2 === 0, results.scenarios.S2_perfect_equality_1000);
check('S2_sanitizeState_double_floors_to_020', results.scenarios.S2_perfect_equality_1000.sanitizeStateGini === 0.20, results.scenarios.S2_perfect_equality_1000);

// =========================================================================
// SCENARIO 3: Negative & Zero Incomes (500 agents = -5000, 499 = 0, 1 = 1000)
// =========================================================================
const incNegZero = Array(500).fill(-5000).concat(Array(499).fill(0)).concat([1000]);
const resS3 = clone(A.computeLorenzAndGini(makeAgents(incNegZero)));
results.scenarios.S3_negative_and_zero_incomes = {
  n: 1000,
  engineReportedGini: resS3.gini,
  palmaRatio: resS3.palmaRatio,
  lorenzAt50Pct: resS3.points.find(p => p.x === 50),
  lorenzAt95Pct: resS3.points.find(p => p.x === 95),
  note: 'Math.max(1.0, realIncome || 1.0) silently replaces all -5000 and 0 incomes with +1.0'
};
check('S3_negative_incomes_silently_coerced_to_1', resS3.gini === 0.499 || (resS3.gini > 0.45 && resS3.gini < 0.55), results.scenarios.S3_negative_and_zero_incomes);

// =========================================================================
// SCENARIO 4: Extreme Wealth Inequality (100% wealth to 1 person, equal income)
// =========================================================================
const incEqForWealth = Array(1000).fill(10000);
const wealthAllToOne = Array(999).fill(0).concat([1000000000]);
const resS4 = clone(A.computeLorenzAndGini(makeAgents(incEqForWealth, wealthAllToOne)));
results.scenarios.S4_extreme_wealth_inequality_equal_income = {
  trueWealthGini: exactGini(wealthAllToOne),
  engineReportedGini: resS4.gini,
  palmaRatio: resS4.palmaRatio,
  wealthBlindness: resS4.gini === resS2.gini && resS4.palmaRatio === resS2.palmaRatio
};
check('S4_100pct_blind_to_wealth_distribution', results.scenarios.S4_extreme_wealth_inequality_equal_income.wealthBlindness === true, results.scenarios.S4_extreme_wealth_inequality_equal_income);

// =========================================================================
// SCENARIO 5: Small Samples (n = 1, 2, 3, 5, 10) with 100% to 1 person
// =========================================================================
results.scenarios.S5_small_samples = {};
for (const n of [1, 2, 3, 5, 10]) {
  const arr = Array(n - 1).fill(0).concat([1000000]);
  const r = clone(A.computeLorenzAndGini(makeAgents(arr)));
  results.scenarios.S5_small_samples[`n_${n}`] = {
    n,
    trueMathGini: exactGini(arr),
    engineGini: r.gini,
    palmaRatio: r.palmaRatio,
    lorenzPointsCount: r.points.length
  };
}
check('S5_n1_gini_floored_to_018', results.scenarios.S5_small_samples.n_1.engineGini === 0.18, results.scenarios.S5_small_samples.n_1);
check('S5_n10_gini_capped_at_072', results.scenarios.S5_small_samples.n_10.trueMathGini === 0.9 && results.scenarios.S5_small_samples.n_10.engineGini === 0.72, results.scenarios.S5_small_samples.n_10);

// =========================================================================
// SCENARIO 6: Macro & Political Economy Feedback Test (Gini = 0.20 vs 0.70 over 16Q!)
// =========================================================================
const baseTr = M.sanitizeState({
  inflation: 30.08, gdp: 1320, gdpGrowth: 3.1, outputGap: 0.4, policyRate: 36.0,
  debtGdp: 28.0, gini: 0.20, cds: 280, unemployment: 8.6, budgetBalance: -4.2, primaryBalance: -1.5,
  fxRate: 36.0, reer: 95.0, fxReserves: 145.0, reserveMonths: 5.2, depositRate: 38.0,
  currentAccount: -1.8, nim: 3.2, npl: 2.1, car: 17.6, pmi: 49.5, capitalFlow: 2.0,
  credibility: 56, trustIndex: 56, politicalFriction: 45.0
});
const holdPolicy = {
  policyRate: 36.0, govSpending: 26.0, vatRate: 20.0, corpTaxRate: 25.0, taxWedge: 36.0,
  tlReserveReq: 12.0, fxReserveReq: 25.0, ltvLimit: 70, dstiLimit: 45, tariffRate: 6.0,
  guidance: 'neutral', fxIntervention: 0, structuralReform: 'none', transfers: 5.0
};

function run16Q(startGini) {
  let s = clone(baseTr);
  s.gini = startGini;
  const initS = clone(s);
  const hist = [];
  for (let q = 1; q <= 16; q++) {
    const step = clone(M.stepMacro(s, holdPolicy, { politicalEconomyEnabled: true, prevGuidance: 'neutral', prevRate: 36.0 }, null));
    s = step.nextState;
    hist.push({ state: clone(s), policy: clone(holdPolicy), equations: step.equations || {} });
  }
  const sc = clone(M.computeScorecard(hist, initS, s));
  return { finalState: s, scorecard: sc };
}

const runLowGini  = run16Q(0.20);
const runHighGini = run16Q(0.70);

const macroKeys = ['inflation', 'gdp', 'gdpGrowth', 'outputGap', 'debtGdp', 'cds', 'unemployment', 'budgetBalance', 'primaryBalance', 'fxRate', 'fxReserves', 'npl', 'car', 'credibility', 'trustIndex', 'politicalFriction'];
const macroDiffs = {};
let maxAbsDiff = 0;
for (const k of macroKeys) {
  const d = +(runHighGini.finalState[k] - runLowGini.finalState[k]).toFixed(6);
  macroDiffs[k] = d;
  if (Math.abs(d) > maxAbsDiff) maxAbsDiff = Math.abs(d);
}

results.macroFeedbackTest = {
  giniLowStart: 0.20,
  giniHighStart: 0.70,
  giniLowEnd: runLowGini.finalState.gini,
  giniHighEnd: runHighGini.finalState.gini,
  maxAbsMacroDiffAcross16Q: maxAbsDiff,
  macroDiffs,
  scorecardComparison: {
    lowGini_totalScore: runLowGini.scorecard.totalScore,
    highGini_totalScore: runHighGini.scorecard.totalScore,
    lowGini_incomeEquitySubscore: runLowGini.scorecard.pillars ? runLowGini.scorecard.pillars.incomeEquity : null,
    highGini_incomeEquitySubscore: runHighGini.scorecard.pillars ? runHighGini.scorecard.pillars.incomeEquity : null
  }
};

check('S6_stepMacro_100pct_blind_to_gini_over_16Q', maxAbsDiff === 0, results.macroFeedbackTest);
check('S6_gini_unchanged_without_household_loop',
  runLowGini.finalState.gini === 0.20 && runHighGini.finalState.gini === 0.70,
  results.macroFeedbackTest
);

// =========================================================================
// SCENARIO 7: Live Household Simulation (stepHouseholds) with Extreme Shock
// =========================================================================
const extremePop = clone(A.createHouseholdPopulation(baseTr, 2026));
for (let i = 0; i < extremePop.agents.length; i++) {
  const v = (i === extremePop.agents.length - 1) ? 1000000 : 0;
  extremePop.agents[i].realIncome = v;
  extremePop.agents[i].nominalIncome = v;
  extremePop.agents[i].baseIncome = v;
}
const preLorenz = clone(A.computeLorenzAndGini(extremePop.agents));
extremePop.gini = preLorenz.gini;
const nextS = clone(M.stepMacro(baseTr, holdPolicy, { politicalEconomyEnabled: false, prevGuidance: 'neutral', prevRate: 36.0 }, null)).nextState;
const steppedPop = clone(A.stepHouseholds(extremePop, baseTr, nextS, holdPolicy, 1));
const steppedIncomes = steppedPop.agents.map(a => a.realIncome);
results.scenarios.S7_stepHouseholds_on_extreme_distribution = {
  beforeGini_engine: extremePop.gini,
  afterGini_engine: steppedPop.gini,
  afterGini_trueMath: exactGini(steppedIncomes),
  afterPalma: steppedPop.palmaRatio,
  afterAvgStress: steppedPop.avgStress,
  afterDefaultRate: steppedPop.defaultRate,
  afterFragileCount: steppedPop.fragileCount,
  minAgentIncomeAfterStep: +Math.min(...steppedIncomes).toFixed(2),
  maxAgentIncomeAfterStep: +Math.max(...steppedIncomes).toFixed(2)
};
check('S7_stepHouseholds_keeps_gini_capped_at_072', steppedPop.gini === 0.72, results.scenarios.S7_stepHouseholds_on_extreme_distribution);

fs.writeFileSync('/tmp/econchess_work/TASK6_extreme_distribution_raw_GEMINI.json', JSON.stringify(results, null, 2));
console.log(`TASK 6 COMPLETE: ${results.assertionsPassed}/${results.assertionsTotal} assertions passed.`);
console.log(JSON.stringify(results, null, 2));
