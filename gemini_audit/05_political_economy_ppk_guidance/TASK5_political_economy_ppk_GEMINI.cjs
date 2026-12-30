#!/usr/bin/env node
/**
 * TASK 5 — Political Economy, PPK Press Conference & Forward Guidance Deep Audit
 * Author: Gemini (Independent Validation Lab — gemini_audit/05_political_economy_ppk_guidance/)
 * Reference build: index.html (SHA-256 verified before execution)
 *
 * Zero edits to production code. Pure empirical & mathematical stress testing.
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

// Extract <script> blocks
const scriptBlocks = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/gi)].map(m => m[1]);
const findScript = (marker) => {
  const hit = scriptBlocks.find(s => s.includes(marker));
  if (!hit) throw new Error('Missing script block: ' + marker);
  return hit;
};
const mathCode = findScript('/* === math_engine.js === */');
const agentsCode = findScript('/* === agents_engine.js === */');
const reportCode = findScript('root.EconChessReport =');

// Build minimal DOM stub for EconChessReport
function makeDomStub() {
  const els = {};
  const ids = [
    'report-hero-score-val', 'report-hero-grade-val', 'report-hero-press-badge',
    'report-sc-score-val', 'report-sc-grade-val'
  ];
  for (const id of ids) {
    els[id] = {
      innerHTML: '',
      textContent: '',
      className: '',
      classList: {
        _set: new Set(['hidden']),
        add(c) { this._set.add(c); },
        remove(c) { this._set.delete(c); },
        contains(c) { return this._set.has(c); }
      }
    };
  }
  return {
    getElementById(id) { return els[id] || null; },
    _els: els
  };
}

const domStub = makeDomStub();
const sandbox = {
  window: {},
  globalThis: {},
  document: domStub,
  console,
  Math,
  Number,
  String,
  Boolean,
  Array,
  Object,
  JSON,
  Date,
  isFinite,
  isNaN,
  parseFloat,
  parseInt
};
sandbox.window = sandbox;
sandbox.globalThis = sandbox;

vm.createContext(sandbox);
vm.runInContext(mathCode, sandbox, { filename: 'math_engine.js' });
vm.runInContext(agentsCode, sandbox, { filename: 'agents_engine.js' });
vm.runInContext(reportCode, sandbox, { filename: 'final_report_module.js' });

const M = sandbox.EconChessMath;
const R = sandbox.EconChessReport;
const clone = (x) => JSON.parse(JSON.stringify(x));

const results = {
  meta: {
    task: 'TASK5_POLITICAL_ECONOMY_PPK_GUIDANCE',
    indexSha256: actualSha,
    timestampUtc: new Date().toISOString()
  },
  tests: {},
  assertionsPassed: 0,
  assertionsTotal: 0
};

function check(name, cond, detail) {
  results.assertionsTotal++;
  if (!cond) {
    throw new Error(`ASSERTION FAILED [${name}]: ${JSON.stringify(detail)}`);
  }
  results.assertionsPassed++;
}

// =========================================================================
// PART A: POLITICAL ECONOMY LAYER (politicalEconomyEnabled: true vs false)
// =========================================================================

// A1. Trigger politicalFriction >= 70 in a single quarter and compare PE=false vs PE=true
const baseStateHighStress = M.sanitizeState({
  inflation: 45.0,
  gdp: 1300.0,
  gdpGrowth: -1.5,
  outputGap: -2.0,
  policyRate: 30.0,
  debtGdp: 55.0,
  gini: 0.42,
  cds: 650,
  unemployment: 13.5,
  budgetBalance: -5.0,
  primaryBalance: -2.0,
  fxRate: 38.0,
  reer: 85.0,
  fxReserves: 70.0,
  reserveMonths: 3.5,
  depositRate: 31.0,
  currentAccount: -4.0,
  nim: 3.5,
  npl: 4.5,
  car: 16.0,
  pmi: 46.0,
  capitalFlow: -2.0,
  credibility: 48,
  trustIndex: 47,
  expectationRegime: 'mixed',
  politicalFriction: 66.0,
  prevInflationDelta: 2.0
});

const policyStress = {
  policyRate: 30.0,
  govSpending: 28.0,
  vatRate: 20.0,
  corpTaxRate: 25.0,
  taxWedge: 44.0,
  tlReserveReq: 15.0,
  fxReserveReq: 25.0,
  ltvLimit: 70,
  dstiLimit: 45,
  tariffRate: 8.0,
  guidance: 'neutral',
  fxIntervention: 0,
  structuralReform: 'none',
  transfers: 5.0
};

const resPeOff = clone(M.stepMacro(baseStateHighStress, policyStress, { politicalEconomyEnabled: false, prevGuidance: 'neutral', prevRate: 30.0 }, null));
const resPeOn  = clone(M.stepMacro(baseStateHighStress, policyStress, { politicalEconomyEnabled: true,  prevGuidance: 'neutral', prevRate: 30.0 }, null));

const a1Diff = {
  peEvent: resPeOn.politicalFrictionEvent,
  politicalFriction_off: resPeOff.nextState.politicalFriction,
  politicalFriction_on:  resPeOn.nextState.politicalFriction,
  primaryBalance_diff:   +(resPeOn.nextState.primaryBalance - resPeOff.nextState.primaryBalance).toFixed(4),
  budgetBalance_diff:    +(resPeOn.nextState.budgetBalance  - resPeOff.nextState.budgetBalance).toFixed(4),
  debtGdp_diff:          +(resPeOn.nextState.debtGdp        - resPeOff.nextState.debtGdp).toFixed(4),
  inflation_diff:        +(resPeOn.nextState.inflation      - resPeOff.nextState.inflation).toFixed(4),
  gdpGrowth_diff:        +(resPeOn.nextState.gdpGrowth      - resPeOff.nextState.gdpGrowth).toFixed(4),
  fxRate_diff:           +(resPeOn.nextState.fxRate         - resPeOff.nextState.fxRate).toFixed(4),
  unemployment_diff:     +(resPeOn.nextState.unemployment   - resPeOff.nextState.unemployment).toFixed(4),
  npl_diff:              +(resPeOn.nextState.npl            - resPeOff.nextState.npl).toFixed(4),
  car_diff:              +(resPeOn.nextState.car            - resPeOff.nextState.car).toFixed(4),
  loanRate_diff:         +(resPeOn.nextState.commercialLoanRate - resPeOff.nextState.commercialLoanRate).toFixed(4),
  cds_diff:              +(resPeOn.nextState.cds            - resPeOff.nextState.cds).toFixed(4),
  credibility_diff:      +(resPeOn.nextState.credibility    - resPeOff.nextState.credibility).toFixed(4),
  trustIndex_off:        resPeOff.nextState.trustIndex,
  trustIndex_on:         resPeOn.nextState.trustIndex,
  expectationRegime_off: resPeOff.nextState.expectationRegime,
  expectationRegime_on:  resPeOn.nextState.expectationRegime,
  transmissionBroken_off: resPeOff.nextState.transmissionBroken,
  transmissionBroken_on:  resPeOn.nextState.transmissionBroken
};
results.tests.A1_pe_post_computation_stock_flow_break = a1Diff;

check('A1_pe_event_triggered', a1Diff.peEvent !== null && a1Diff.politicalFriction_on >= 70, a1Diff);
check('A1_fiscal_drift_applied', a1Diff.primaryBalance_diff < -0.7 && a1Diff.budgetBalance_diff < -0.7, a1Diff);
check('A1_debt_gdp_zero_change_stock_flow_break', a1Diff.debtGdp_diff === 0, a1Diff);
check('A1_zero_contemporaneous_macro_feedback',
  a1Diff.inflation_diff === 0 && a1Diff.gdpGrowth_diff === 0 && a1Diff.fxRate_diff === 0 &&
  a1Diff.unemployment_diff === 0 && a1Diff.npl_diff === 0 && a1Diff.car_diff === 0 && a1Diff.loanRate_diff === 0,
  a1Diff
);

// A2. Asymmetric CDS Clamp Inversion: when nextCds > 2200 (e.g. 2400), PE crisis LOWERS CDS to 2200!
const baseStateHighCds = clone(baseStateHighStress);
baseStateHighCds.cds = 2400;
baseStateHighCds.fxReserves = 5.0;
baseStateHighCds.reserveMonths = 0.3;
baseStateHighCds.inflation = 90.0;
baseStateHighCds.policyRate = 10.0;
baseStateHighCds.politicalFriction = 85.0;

const policyHighCds = clone(policyStress);
policyHighCds.policyRate = 10.0;

const resCdsOff = clone(M.stepMacro(baseStateHighCds, policyHighCds, { politicalEconomyEnabled: false, prevGuidance: 'neutral', prevRate: 10.0 }, null));
const resCdsOn  = clone(M.stepMacro(baseStateHighCds, policyHighCds, { politicalEconomyEnabled: true,  prevGuidance: 'neutral', prevRate: 10.0 }, null));

results.tests.A2_cds_ceiling_mismatch_and_drag_swallowed = {
  sanitizeState_cds_2400: M.sanitizeState({ cds: 2400 }).cds,
  cds_without_pe: resCdsOff.nextState.cds,
  cds_with_pe: resCdsOn.nextState.cds,
  cds_delta: resCdsOn.nextState.cds - resCdsOff.nextState.cds,
  peEvent: resCdsOn.politicalFrictionEvent
};
check('A2_cds_ceiling_2200_vs_2500_swallows_cdsDrag',
  M.sanitizeState({ cds: 2400 }).cds === 2400 &&
  resCdsOff.nextState.cds === 2200 &&
  resCdsOn.nextState.cds === 2200 &&
  resCdsOn.politicalFrictionEvent.cdsDrag === 30,
  results.tests.A2_cds_ceiling_mismatch_and_drag_swallowed
);

// A3. TrustIndex vs expectationRegime & transmissionBroken desync when PE credDrag pushes trustIndex < 45
const baseStateTrustEdge = clone(baseStateHighStress);
baseStateTrustEdge.trustIndex = 54;
baseStateTrustEdge.credibility = 54;
baseStateTrustEdge.expectationRegime = 'mixed';
baseStateTrustEdge.politicalFriction = 80;
const resTrustOff = clone(M.stepMacro(baseStateTrustEdge, policyStress, { politicalEconomyEnabled: false, prevGuidance: 'neutral', prevRate: 30.0 }, null));
const resTrustOn  = clone(M.stepMacro(baseStateTrustEdge, policyStress, { politicalEconomyEnabled: true,  prevGuidance: 'neutral', prevRate: 30.0 }, null));

results.tests.A3_pe_trust_regime_desync = {
  off: {
    trustIndex: resTrustOff.nextState.trustIndex,
    expectationRegime: resTrustOff.nextState.expectationRegime,
    transmissionBroken: resTrustOff.nextState.transmissionBroken
  },
  on: {
    trustIndex: resTrustOn.nextState.trustIndex,
    expectationRegime: resTrustOn.nextState.expectationRegime,
    transmissionBroken: resTrustOn.nextState.transmissionBroken,
    credDrag: resTrustOn.politicalFrictionEvent ? resTrustOn.politicalFrictionEvent.credDrag : 0
  }
};
check('A3_trust_below_45_but_regime_still_mixed',
  resTrustOff.nextState.trustIndex >= 45 &&
  resTrustOn.nextState.trustIndex < 45 &&
  resTrustOn.nextState.expectationRegime === 'mixed' &&
  resTrustOn.nextState.transmissionBroken === false,
  results.tests.A3_pe_trust_regime_desync
);

// A4. Hardcoded taxWedge (34%) anchor penalizes healthy European economies (e.g. Germany: taxWedge=47.9%, inf=2.2%, unemp=3.4%, growth=1.4%)
const healthyDeState = M.sanitizeState({
  inflation: 2.2, gdp: 4500, gdpGrowth: 1.4, outputGap: 0.0, policyRate: 3.5,
  debtGdp: 63.0, gini: 0.31, cds: 25, unemployment: 3.4, budgetBalance: -2.0, primaryBalance: -0.8,
  fxRate: 1.0, reer: 100.0, fxReserves: 300.0, reserveMonths: 6.0, depositRate: 3.2,
  currentAccount: 5.5, nim: 2.2, npl: 1.5, car: 18.5, pmi: 51.0, capitalFlow: 1.5,
  credibility: 88, trustIndex: 88, politicalFriction: 28.0
});
const healthyDePolicy = {
  policyRate: 3.5, govSpending: 48.0, vatRate: 19.0, corpTaxRate: 30.0, taxWedge: 47.9,
  tlReserveReq: 2.0, fxReserveReq: 2.0, ltvLimit: 80, dstiLimit: 40, tariffRate: 3.0,
  guidance: 'neutral', fxIntervention: 0, structuralReform: 'none', transfers: 15.0
};
let curDe = clone(healthyDeState);
const deFrictionPath = [curDe.politicalFriction];
for (let q = 1; q <= 16; q++) {
  const step = clone(M.stepMacro(curDe, healthyDePolicy, { politicalEconomyEnabled: true, prevGuidance: 'neutral', prevRate: 3.5 }, null));
  curDe = step.nextState;
  deFrictionPath.push(curDe.politicalFriction);
}
results.tests.A4_hardcoded_eu_taxwedge_friction = {
  startFriction: deFrictionPath[0],
  pathQ0toQ16: deFrictionPath,
  endInflation: curDe.inflation,
  endFriction: curDe.politicalFriction
};
check('A4_eu_friction_explodes_despite_low_unemp', curDe.politicalFriction >= 70, results.tests.A4_hardcoded_eu_taxwedge_friction);


// =========================================================================
// PART B: FORWARD GUIDANCE (evaluateForwardGuidance) LOOPHOLES
// =========================================================================

// B1. Stealth Rate-Cut Loophole: cutting by -0.49pp/quarter for 16Q under 'hawkish' guidance
let stealthRate = 45.0;
let stealthCred = 55;
const stealthLog = [];
for (let q = 1; q <= 16; q++) {
  const nextRate = +(stealthRate - 0.49).toFixed(2);
  const fg = clone(M.evaluateForwardGuidance('hawkish', stealthRate, { policyRate: nextRate, guidance: 'hawkish' }, stealthCred, {
    inflation: 65.0, // High & rising inflation!
    prevInflationDelta: 4.5
  }));
  stealthLog.push({ q, rate: nextRate, breach: fg.breach, credDelta: fg.credDelta, cdsPenalty: fg.cdsPenalty, expShift: fg.expShift });
  stealthRate = nextRate;
  stealthCred = fg.nextCredibility;
}
results.tests.B1_stealth_rate_cut_loophole = {
  startRate: 45.0,
  endRate: stealthRate,
  totalCutPp: +(45.0 - stealthRate).toFixed(2),
  anyBreach: stealthLog.some(x => x.breach),
  totalCredDelta: stealthCred - 55,
  avgExpShift: +(stealthLog.reduce((s, x) => s + x.expShift, 0) / stealthLog.length).toFixed(3),
  sampleFirst3: stealthLog.slice(0, 3)
};
check('B1_zero_breach_on_7_84pp_stealth_cut',
  results.tests.B1_stealth_rate_cut_loophole.anyBreach === false &&
  results.tests.B1_stealth_rate_cut_loophole.totalCutPp >= 7.8 &&
  results.tests.B1_stealth_rate_cut_loophole.avgExpShift < 0,
  results.tests.B1_stealth_rate_cut_loophole
);

// B2. Same-Quarter Contradiction: prevGuidance='neutral', slash rate by -25pp while declaring guidance='hawkish'
const fgContradiction = clone(M.evaluateForwardGuidance(
  'neutral', 45.0, { policyRate: 20.0, guidance: 'hawkish' }, 70, { inflation: 50.0, prevInflationDelta: 5.0 }
));
results.tests.B2_same_quarter_contradiction_blindness = fgContradiction;
check('B2_massive_cut_with_hawkish_label_rewarded',
  fgContradiction.breach === false && fgContradiction.credDelta === 0 && fgContradiction.cdsPenalty === 0 && fgContradiction.expShift < 0,
  fgContradiction
);

// B3. Calibrated Disinflation Cut Boundary Gaming: inflation STILL rising (+0.30pp), rate slashed -4.99pp
const fgCalibEdge = clone(M.evaluateForwardGuidance(
  'hawkish', 50.0, { policyRate: 45.01, guidance: 'hawkish' }, 70, { inflation: 41.5, prevInflationDelta: 0.30 }
));
results.tests.B3_calibrated_cut_rising_inflation_gaming = fgCalibEdge;
check('B3_rising_inflation_4_99pp_cut_passes_as_calibrated',
  fgCalibEdge.breach === false && fgCalibEdge.credDelta === 0 && fgCalibEdge.expShift < 0,
  fgCalibEdge
);

// B4. Credibility Farming in Deflation: holding rate at 20% during -3% deflation & 30% unemployment with 'hawkish' gives +4/Q
let farmCred = 50;
for (let q = 1; q <= 12; q++) {
  const fg = clone(M.evaluateForwardGuidance('hawkish', 20.0, { policyRate: 20.0, guidance: 'hawkish' }, farmCred, {
    inflation: -3.0, prevInflationDelta: -1.5
  }));
  farmCred = fg.nextCredibility;
}
results.tests.B4_deflation_hawkish_credibility_farming = { startCred: 50, endCredAfter12Q: farmCred, gain: farmCred - 50 };
check('B4_credibility_hits_98_in_deflation', farmCred === 98, results.tests.B4_deflation_hawkish_credibility_farming);

// B5. Verify prevInflationDelta preservation in sanitizeState
const sWithDelta = clone(M.sanitizeState({ inflation: 30, prevInflationDelta: 2.5 }));
results.tests.B5_sanitize_preserves_prevInflationDelta = { prevInflationDelta: sWithDelta.prevInflationDelta };
check('B5_prevInflationDelta_preserved', sWithDelta.prevInflationDelta === 2.5, sWithDelta);


// =========================================================================
// PART C: PPK PRESS CONFERENCE (applyPressScoreImpact) GRADE-CAP BYPASS
// =========================================================================

// C1. Terminal Collapse / Severe Crisis player has gradeCap='F' (or 'C'), press bonus +8.0 overrides letterGrade!
const mockAppTerminal = {
  lang: 'tr',
  _lastReportData: {
    scorecard: {
      baseTotalScore: 39.0,
      totalScore: 39.0,
      letterGrade: 'F',
      gradeCap: 'F',
      penalties: [{ code: 'TERMINAL_COLLAPSE', points: -25, gradeCap: 'F' }]
    }
  }
};
const pressTerminal = clone(R.applyPressScoreImpact(mockAppTerminal, 15, -50, 4));
results.tests.C1_press_bypasses_terminal_F_cap = {
  before: { score: 39.0, grade: 'F', gradeCap: 'F' },
  after: {
    delta: pressTerminal.delta,
    score: mockAppTerminal._lastReportData.scorecard.totalScore,
    grade: mockAppTerminal._lastReportData.scorecard.letterGrade,
    gradeCap: mockAppTerminal._lastReportData.scorecard.gradeCap
  }
};
check('C1_terminal_F_cap_overridden_to_D',
  pressTerminal.delta === 8.0 &&
  mockAppTerminal._lastReportData.scorecard.totalScore === 47.0 &&
  mockAppTerminal._lastReportData.scorecard.letterGrade !== 'F',
  results.tests.C1_press_bypasses_terminal_F_cap
);

// C2. Crisis gradeCap='C' (e.g. score 59.0 capped at C) overridden to B- or B by press conference!
const mockAppCapC = {
  lang: 'tr',
  _lastReportData: {
    scorecard: {
      baseTotalScore: 69.0,
      totalScore: 69.0,
      letterGrade: 'C',
      gradeCap: 'C',
      penalties: [{ code: 'RESERVE_DEPLETION', points: -22, gradeCap: 'C' }]
    }
  }
};
const pressCapC = clone(R.applyPressScoreImpact(mockAppCapC, 20, -40, 4));
results.tests.C2_press_bypasses_crisis_C_cap = {
  before: { score: 69.0, grade: 'C', gradeCap: 'C' },
  after: {
    delta: pressCapC.delta,
    score: mockAppCapC._lastReportData.scorecard.totalScore,
    grade: mockAppCapC._lastReportData.scorecard.letterGrade,
    gradeCap: mockAppCapC._lastReportData.scorecard.gradeCap
  }
};
check('C2_crisis_C_cap_overridden_to_B_plus',
  mockAppCapC._lastReportData.scorecard.totalScore === 77.0 &&
  mockAppCapC._lastReportData.scorecard.letterGrade !== 'C',
  results.tests.C2_press_bypasses_crisis_C_cap
);

// C3. Repeat-call compounding when baseTotalScore is NOT initialized (direct computeScorecard output)
const mockAppNoBase = {
  lang: 'tr',
  _lastReportData: {
    scorecard: {
      totalScore: 60.0,
      letterGrade: 'C'
    }
  }
};
R.applyPressScoreImpact(mockAppNoBase, 20, -50, 4);
const after1 = mockAppNoBase._lastReportData.scorecard.totalScore;
R.applyPressScoreImpact(mockAppNoBase, 20, -50, 4);
const after2 = mockAppNoBase._lastReportData.scorecard.totalScore;
results.tests.C3_repeat_call_compounding_without_baseTotalScore = {
  initial: 60.0,
  afterCall1: after1,
  afterCall2: after2,
  compoundedGain: +(after2 - 60.0).toFixed(1)
};
check('C3_compounds_to_plus_16_without_baseTotalScore', after1 === 68.0 && after2 === 76.0, results.tests.C3_repeat_call_compounding_without_baseTotalScore);

fs.writeFileSync('/tmp/econchess_work/TASK5_political_economy_ppk_raw_GEMINI.json', JSON.stringify(results, null, 2));
console.log(`TASK 5 COMPLETE: ${results.assertionsPassed}/${results.assertionsTotal} assertions passed.`);
console.log(JSON.stringify(results.tests, null, 2));
