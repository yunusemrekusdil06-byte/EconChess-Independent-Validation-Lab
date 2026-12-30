#!/usr/bin/env node
/**
 * TASK 7 — 100-Seed Monte Carlo, Agent Permutation/Order Dependence & Household Ablation Experiment
 * Author: Gemini (Independent Validation Lab — gemini_audit/07_monte_carlo_ablation/)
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

function stats(arr) {
  const n = arr.length;
  const mean = arr.reduce((a, b) => a + b, 0) / n;
  const variance = arr.reduce((a, b) => a + (b - mean) ** 2, 0) / n;
  const std = Math.sqrt(variance);
  const min = Math.min(...arr);
  const max = Math.max(...arr);
  const cvPct = mean !== 0 ? (std / Math.abs(mean)) * 100 : 0;
  return {
    n,
    mean: +mean.toFixed(4),
    std: +std.toFixed(4),
    min: +min.toFixed(4),
    max: +max.toFixed(4),
    range: +(max - min).toFixed(4),
    cvPct: +cvPct.toFixed(2)
  };
}

const results = {
  meta: {
    task: 'TASK7_MONTE_CARLO_PERMUTATION_ABLATION',
    indexSha256: actualSha,
    timestampUtc: new Date().toISOString()
  },
  partA_monteCarlo100: {},
  partB_permutationOrderDependence: {},
  partC_householdAblation: {},
  partD_deterministicReproducibility: {},
  assertionsPassed: 0,
  assertionsTotal: 0
};

function check(name, cond, detail) {
  results.assertionsTotal++;
  if (!cond) throw new Error(`ASSERTION FAILED [${name}]: ${JSON.stringify(detail)}`);
  results.assertionsPassed++;
}

// Baseline Turkey state & orthodox policy
const trBase = M.sanitizeState({
  inflation: 30.08, gdp: 1320, gdpGrowth: 3.1, outputGap: 0.4, policyRate: 36.0,
  debtGdp: 28.0, gini: 0.42, cds: 280, unemployment: 8.6, budgetBalance: -4.2, primaryBalance: -1.5,
  fxRate: 36.0, reer: 95.0, fxReserves: 145.0, reserveMonths: 5.2, depositRate: 38.0,
  currentAccount: -1.8, nim: 3.2, npl: 2.1, car: 17.6, pmi: 49.5, capitalFlow: 2.0,
  credibility: 56, trustIndex: 56, politicalFriction: 45.0
});

const orthodoxPolicy = {
  policyRate: 42.0, govSpending: 25.0, vatRate: 20.0, corpTaxRate: 25.0, taxWedge: 36.0,
  tlReserveReq: 15.0, fxReserveReq: 25.0, ltvLimit: 65, dstiLimit: 40, tariffRate: 6.0,
  guidance: 'hawkish', fxIntervention: 0, structuralReform: 'none', transfers: 5.0
};

// Precompute 16Q macro trajectory once (since macro is deterministic)
const macroPath = [clone(trBase)];
let curS = clone(trBase);
for (let q = 1; q <= 16; q++) {
  const step = clone(M.stepMacro(curS, orthodoxPolicy, { politicalEconomyEnabled: true, prevGuidance: q === 1 ? 'neutral' : 'hawkish', prevRate: q === 1 ? 36.0 : 42.0 }, null));
  curS = step.nextState;
  macroPath.push(clone(curS));
}

// =========================================================================
// PART A: 100-SEED MONTE CARLO (100 seeds x 16 quarters x 1,000 agents = 1.6M agent-quarters!)
// =========================================================================
const SEEDS = 100;
const mcMetrics = {
  q0_gini: [], q16_gini: [],
  q0_palma: [], q16_palma: [],
  q0_defaultRate: [], q16_defaultRate: [],
  q0_unemployedCount: [], q16_unemployedCount: [],
  q0_avgStress: [], q16_avgStress: [],
  q0_avgDsti: [], q16_avgDsti: [],
  q16_avgConsumptionIdx: [],
  q16_fragileCount: []
};

for (let seed = 1; seed <= SEEDS; seed++) {
  let pop = clone(A.createHouseholdPopulation(trBase.gini, trBase, seed));
  mcMetrics.q0_gini.push(pop.gini);
  mcMetrics.q0_palma.push(pop.palmaRatio);
  mcMetrics.q0_defaultRate.push(pop.defaultRate);
  mcMetrics.q0_unemployedCount.push(pop.unemployedCount);
  mcMetrics.q0_avgStress.push(pop.avgStress);
  mcMetrics.q0_avgDsti.push(pop.avgDsti);

  for (let q = 1; q <= 16; q++) {
    pop = clone(A.stepHouseholds(pop, macroPath[q - 1], macroPath[q], orthodoxPolicy, q));
  }
  mcMetrics.q16_gini.push(pop.gini);
  mcMetrics.q16_palma.push(pop.palmaRatio);
  mcMetrics.q16_defaultRate.push(pop.defaultRate);
  mcMetrics.q16_unemployedCount.push(pop.unemployedCount);
  mcMetrics.q16_avgStress.push(pop.avgStress);
  mcMetrics.q16_avgDsti.push(pop.avgDsti);
  mcMetrics.q16_avgConsumptionIdx.push(pop.avgConsumptionIdx);
  mcMetrics.q16_fragileCount.push(pop.fragileCount);
}

const mcSummary = {};
for (const [k, arr] of Object.entries(mcMetrics)) {
  mcSummary[k] = stats(arr);
}
// Compare Q16 macro unemployment vs Q16 household unemployment rate across 100 seeds
const macroUnempQ16 = macroPath[16].unemployment;
const hhUnempRateMeanQ16 = +(mcSummary.q16_unemployedCount.mean / 10).toFixed(2); // out of 1000 -> %
results.partA_monteCarlo100 = {
  seeds: SEEDS,
  quarters: 16,
  totalAgentQuarters: SEEDS * 16 * 1000,
  macroQ16: {
    inflation: macroPath[16].inflation,
    unemployment: macroUnempQ16,
    npl: macroPath[16].npl,
    car: macroPath[16].car,
    gdpGrowth: macroPath[16].gdpGrowth
  },
  householdVsMacroDivergence: {
    macroUnemploymentPct: macroUnempQ16,
    hhUnemploymentMeanPct: hhUnempRateMeanQ16,
    unempGapPp: +(hhUnempRateMeanQ16 - macroUnempQ16).toFixed(2),
    macroNplPct: macroPath[16].npl,
    hhDefaultRateMeanPct: mcSummary.q16_defaultRate.mean,
    defaultVsNplGapPp: +(mcSummary.q16_defaultRate.mean - macroPath[16].npl).toFixed(2)
  },
  distributions: mcSummary
};

check('A1_mc_100_seeds_completed_no_nan',
  Object.values(mcSummary).every(s => isFinite(s.mean) && isFinite(s.std)),
  mcSummary
);
check('A2_q0_gini_matches_target_closely',
  Math.abs(mcSummary.q0_gini.mean - trBase.gini) < 0.03,
  { target: trBase.gini, mean: mcSummary.q0_gini.mean }
);

// =========================================================================
// PART B: AGENT PERMUTATION / ORDER-DEPENDENCE TEST
// =========================================================================
const popOrig = clone(A.createHouseholdPopulation(trBase.gini, trBase, 2026));
const popRev  = clone(popOrig);
popRev.agents.reverse(); // exact same 1,000 agents, reversed array order!

const stepOrig = clone(A.stepHouseholds(popOrig, macroPath[0], macroPath[1], orthodoxPolicy, 1));
const stepRev  = clone(A.stepHouseholds(popRev,  macroPath[0], macroPath[1], orthodoxPolicy, 1));

// Compare individual agents matched by agent.id
const origById = new Map(stepOrig.agents.map(a => [a.id, a]));
let empChanged = 0, defChanged = 0, stressChanged = 0, incomeChanged = 0;
for (const aRev of stepRev.agents) {
  const aOrig = origById.get(aRev.id);
  if (aOrig.emp !== aRev.emp) empChanged++;
  if (aOrig.def !== aRev.def) defChanged++;
  if (aOrig.stress !== aRev.stress) stressChanged++;
  if (Math.abs(aOrig.realIncome - aRev.realIncome) > 1e-6) incomeChanged++;
}

results.partB_permutationOrderDependence = {
  seed: 2026,
  agentCount: 1000,
  aggregateOrig: {
    gini: stepOrig.gini,
    palmaRatio: stepOrig.palmaRatio,
    defaultRate: stepOrig.defaultRate,
    unemployedCount: stepOrig.unemployedCount,
    avgStress: stepOrig.avgStress,
    avgConsumptionIdx: stepOrig.avgConsumptionIdx
  },
  aggregateReversed: {
    gini: stepRev.gini,
    palmaRatio: stepRev.palmaRatio,
    defaultRate: stepRev.defaultRate,
    unemployedCount: stepRev.unemployedCount,
    avgStress: stepRev.avgStress,
    avgConsumptionIdx: stepRev.avgConsumptionIdx
  },
  individualAgentsDivergedByOrder: {
    empChanged,
    defChanged,
    stressChanged,
    incomeChanged
  },
  aggregateDiverged: (
    stepOrig.unemployedCount !== stepRev.unemployedCount ||
    stepOrig.defaultRate !== stepRev.defaultRate ||
    stepOrig.avgStress !== stepRev.avgStress ||
    stepOrig.gini !== stepRev.gini
  )
};

check('B1_order_dependence_changes_individual_agents',
  (empChanged + defChanged + stressChanged + incomeChanged) > 0,
  results.partB_permutationOrderDependence.individualAgentsDivergedByOrder
);

// =========================================================================
// PART C: HOUSEHOLD ABLATION EXPERIMENT (Normal vs 100% Catastrophic Households)
// =========================================================================
// Even if we pass a completely destroyed household population (100% unemployed, 100% defaulted,
// consumptionIdx=0.05) and run the real controller wiring (state.gini = pop.gini), check macro impact.
function runCoupledControllerLoop(catastrophicHouseholds) {
  let s = clone(trBase);
  let pop = clone(A.createHouseholdPopulation(s.gini, s, 2026));
  if (catastrophicHouseholds) {
    for (const a of pop.agents) {
      a.emp = 0;
      a.def = 1;
      a.stress = 100;
      a.consumptionIdx = 0.05;
      a.realIncome = 1.0;
    }
    pop.defaultRate = 100.0;
    pop.unemployedCount = 1000;
    pop.avgStress = 100.0;
    pop.avgConsumptionIdx = 0.05;
  }
  for (let q = 1; q <= 16; q++) {
    const step = clone(M.stepMacro(s, orthodoxPolicy, { politicalEconomyEnabled: true, prevGuidance: q === 1 ? 'neutral' : 'hawkish', prevRate: q === 1 ? 36.0 : 42.0 }, null));
    const nextS = step.nextState;
    if (!catastrophicHouseholds) {
      pop = clone(A.stepHouseholds(pop, s, nextS, orthodoxPolicy, q));
      nextS.gini = pop.gini; // real controller wiring: only Gini is copied back to state!
    } else {
      nextS.gini = 0.70;
    }
    s = nextS;
  }
  return { finalState: s, finalPop: { defaultRate: pop.defaultRate, unemployedCount: pop.unemployedCount, avgStress: pop.avgStress, avgConsumptionIdx: pop.avgConsumptionIdx, gini: pop.gini } };
}

const ablNormal = runCoupledControllerLoop(false);
const ablCatastrophic = runCoupledControllerLoop(true);

const macroCompareKeys = ['inflation', 'gdp', 'gdpGrowth', 'outputGap', 'debtGdp', 'cds', 'unemployment', 'budgetBalance', 'primaryBalance', 'fxRate', 'fxReserves', 'npl', 'car', 'credibility', 'trustIndex', 'politicalFriction'];
const ablationDiffs = {};
let maxAblDiff = 0;
for (const k of macroCompareKeys) {
  const d = +(ablCatastrophic.finalState[k] - ablNormal.finalState[k]).toFixed(6);
  ablationDiffs[k] = d;
  if (Math.abs(d) > maxAblDiff) maxAblDiff = Math.abs(d);
}

results.partC_householdAblation = {
  normalPopQ16: ablNormal.finalPop,
  catastrophicPopQ16: ablCatastrophic.finalPop,
  maxMacroAbsDiffAcross16Q: maxAblDiff,
  ablationMacroDiffs: ablationDiffs
};
check('C1_100pct_household_collapse_has_zero_macro_impact', maxAblDiff === 0, results.partC_householdAblation);

// =========================================================================
// PART D: DETERMINISTIC REPRODUCIBILITY CHECK (same seed twice -> exact match)
// =========================================================================
const rep1 = clone(A.stepHouseholds(A.createHouseholdPopulation(trBase.gini, trBase, 777), macroPath[0], macroPath[1], orthodoxPolicy, 1));
const rep2 = clone(A.stepHouseholds(A.createHouseholdPopulation(trBase.gini, trBase, 777), macroPath[0], macroPath[1], orthodoxPolicy, 1));
const exactMatch = JSON.stringify(rep1) === JSON.stringify(rep2);
results.partD_deterministicReproducibility = { seed: 777, bitExactMatch: exactMatch };
check('D1_same_seed_is_bit_exact', exactMatch === true, results.partD_deterministicReproducibility);

fs.writeFileSync('/tmp/econchess_work/TASK7_monte_carlo_ablation_raw_GEMINI.json', JSON.stringify(results, null, 2));
console.log(`TASK 7 COMPLETE: ${results.assertionsPassed}/${results.assertionsTotal} assertions passed.`);
console.log(JSON.stringify({
  partA_divergence: results.partA_monteCarlo100.householdVsMacroDivergence,
  partA_q16_gini: results.partA_monteCarlo100.distributions.q16_gini,
  partA_q16_defaultRate: results.partA_monteCarlo100.distributions.q16_defaultRate,
  partA_q16_unemployed: results.partA_monteCarlo100.distributions.q16_unemployedCount,
  partB: results.partB_permutationOrderDependence,
  partC_maxDiff: results.partC_householdAblation.maxMacroAbsDiffAcross16Q,
  partD: results.partD_deterministicReproducibility
}, null, 2));
