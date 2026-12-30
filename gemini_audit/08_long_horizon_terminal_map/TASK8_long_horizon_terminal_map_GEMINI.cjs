#!/usr/bin/env node
/**
 * TASK 8 — Long-Horizon Stability (40Q & 80Q Steady-State) & Full Terminal Collapse Trigger Map
 * Author: Gemini (Independent Validation Lab — gemini_audit/08_long_horizon_terminal_map/)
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

const M = sandbox.EconChessMath;
const clone = (x) => JSON.parse(JSON.stringify(x));

const results = {
  meta: {
    task: 'TASK8_LONG_HORIZON_STEADY_STATE_AND_TERMINAL_MAP',
    indexSha256: actualSha,
    timestampUtc: new Date().toISOString()
  },
  partA_longHorizon80Q: {},
  partB_terminalUnitBoundaryMap: {},
  partC_dynamicReachabilityOf4TerminalCodes: {},
  assertionsPassed: 0,
  assertionsTotal: 0
};

function check(name, cond, detail) {
  results.assertionsTotal++;
  if (!cond) throw new Error(`ASSERTION FAILED [${name}]: ${JSON.stringify(detail)}`);
  results.assertionsPassed++;
}

// =========================================================================
// PART A: 40Q & 80Q LONG-HORIZON STABILITY UNDER HOLD vs TAYLOR-RULE POLICY
// =========================================================================
// Build canonical profiles list (G20 countries + archetypes)
const countryList = Array.isArray(M.G20_COUNTRIES) ? M.G20_COUNTRIES : Object.values(M.G20_COUNTRIES || {});
const targetCodes = ['TR', 'US', 'DE', 'JP', 'CN', 'BR', 'AR'];
const selectedProfiles = targetCodes
  .map(code => countryList.find(c => c.code === code || c.id === code))
  .filter(Boolean);

function runHorizon(profile, quarters, mode) {
  let s = clone(M.sanitizeState(profile.initialState || profile.state));
  const initS = clone(s);
  const basePol = clone(profile.defaultPolicy || profile.initialPolicy || {
    policyRate: s.policyRate, govSpending: 26.0, vatRate: 18.0, corpTaxRate: 22.0, taxWedge: 34.0,
    tlReserveReq: 10.0, fxReserveReq: 15.0, ltvLimit: 75, dstiLimit: 45, tariffRate: 5.0,
    guidance: 'neutral', fxIntervention: 0, structuralReform: 'none', transfers: 5.0
  });
  let firstTerminal = null;
  let q40 = null;
  let prevRate = s.policyRate;
  let prevGuidance = 'neutral';
  let hitClampCount = 0;

  for (let q = 1; q <= quarters; q++) {
    const p = clone(basePol);
    if (mode === 'taylor_orthodox') {
      // Adaptive Taylor-like rule + fiscal anchor at 26% to test if economy can converge to steady state
      const targetPi = initS.inflation < 3.0 ? 2.0 : 5.0;
      p.policyRate = Math.max(0, Math.min(75, +(s.inflation + 3.0 + 0.5 * (s.inflation - targetPi) + 0.5 * s.outputGap).toFixed(2)));
      p.govSpending = 25.0;
      p.guidance = s.inflation > targetPi + 1.0 ? 'hawkish' : 'neutral';
    }
    const step = clone(M.stepMacro(s, p, { politicalEconomyEnabled: false, prevGuidance, prevRate, initialState: initS }, null));
    s = step.nextState;
    prevRate = p.policyRate;
    prevGuidance = p.guidance;

    if (!firstTerminal && s.terminalCollapse) {
      firstTerminal = { quarter: q, code: s.terminalCollapse.code };
    }
    if (s.inflation >= 139.9 || s.inflation <= -3.9 || s.debtGdp >= 279.9 || s.debtGdp <= 5.1 || s.cds >= 2199 || s.fxRate >= 249.9 || s.car >= 24.99 || s.fxReserves <= 2.1 || s.fxReserves >= 4999) {
      hitClampCount++;
    }
    if (q === 40) q40 = clone(s);
  }

  return {
    code: profile.code || profile.id,
    mode,
    q0: { inf: initS.inflation, growth: initS.gdpGrowth, unemp: initS.unemployment, debt: initS.debtGdp, cds: initS.cds, car: initS.car, npl: initS.npl, resMo: initS.reserveMonths, gdp: initS.gdp },
    q40: { inf: q40.inflation, growth: q40.gdpGrowth, unemp: q40.unemployment, debt: q40.debtGdp, cds: q40.cds, car: q40.car, npl: q40.npl, resMo: q40.reserveMonths, gdp: q40.gdp },
    q80: { inf: s.inflation, growth: s.gdpGrowth, unemp: s.unemployment, debt: s.debtGdp, cds: s.cds, car: s.car, npl: s.npl, resMo: s.reserveMonths, gdp: s.gdp },
    firstTerminal,
    quartersAtHardClamp: hitClampCount
  };
}

results.partA_longHorizon80Q.hold = {};
results.partA_longHorizon80Q.taylor_orthodox = {};
for (const prof of selectedProfiles) {
  const code = prof.code || prof.id;
  results.partA_longHorizon80Q.hold[code] = runHorizon(prof, 80, 'hold');
  results.partA_longHorizon80Q.taylor_orthodox[code] = runHorizon(prof, 80, 'taylor_orthodox');
}

check('A1_profiles_loaded', selectedProfiles.length >= 5, { loaded: selectedProfiles.map(p => p.code || p.id) });

// Check whether CAR hits its ceiling (25.0%) under 80Q Taylor-rule stability across countries
const carAtCeilingUnderTaylor = Object.values(results.partA_longHorizon80Q.taylor_orthodox).filter(r => r.q80.car >= 24.9).length;
results.partA_longHorizon80Q.summary = {
  profilesTested: selectedProfiles.length,
  holdTerminals80Q: Object.values(results.partA_longHorizon80Q.hold).filter(r => r.firstTerminal !== null).map(r => ({ code: r.code, ...r.firstTerminal })),
  taylorTerminals80Q: Object.values(results.partA_longHorizon80Q.taylor_orthodox).filter(r => r.firstTerminal !== null).map(r => ({ code: r.code, ...r.firstTerminal })),
  carAtCeiling25UnderTaylorCount: carAtCeilingUnderTaylor
};

// =========================================================================
// PART B: FULL TERMINAL COLLAPSE UNIT BOUNDARY & BYPASS MAP (evaluateTerminalCollapse)
// =========================================================================
const tc = (st, initSt = { debtGdp: 60 }) => {
  const r = M.evaluateTerminalCollapse(st, initSt);
  return r ? r.code : null;
};

results.partB_terminalUnitBoundaryMap = {
  // 1. CAR = 0 unsafe falsy fallback (Number(0 || 15) === 15 -> bypasses <= 7.2!)
  carZeroBypass: {
    input: { car: 0, npl: 30, inflation: 10, cds: 200, reserveMonths: 5, debtGdp: 50 },
    result: tc({ car: 0, npl: 30, inflation: 10, cds: 200, reserveMonths: 5, debtGdp: 50 })
  },
  carPositiveTrigger: {
    input: { car: 7.2, npl: 22.0, inflation: 10, cds: 200, reserveMonths: 5, debtGdp: 50 },
    result: tc({ car: 7.2, npl: 22.0, inflation: 10, cds: 200, reserveMonths: 5, debtGdp: 50 })
  },
  // 2. Reserve exhaustion boundary: 0.2 months (6 days!) with CDS=699 -> NO collapse
  reserveZeroMonthsLowCdsBypass: {
    input: { reserveMonths: 0.2, cds: 699, inflation: 10, debtGdp: 50, car: 15, npl: 3 },
    result: tc({ reserveMonths: 0.2, cds: 699, inflation: 10, debtGdp: 50, car: 15, npl: 3 })
  },
  // 3. Sovereign default Japan exemption: debt=280% (max clamp!) & cds=499 -> NO collapse
  debt280Cds499Bypass: {
    input: { debtGdp: 280, cds: 499, reserveMonths: 5, inflation: 5, car: 15, npl: 2 },
    initDebt: 255,
    result: tc({ debtGdp: 280, cds: 499, reserveMonths: 5, inflation: 5, car: 15, npl: 2 }, { debtGdp: 255 })
  },
  // 4. High initial debt loophole: initDebt=170 -> debt=244% & cds=1599 -> NO collapse!
  initDebt170Loophole: {
    input: { debtGdp: 244, cds: 1599, reserveMonths: 5, inflation: 50, car: 15, npl: 2 },
    initDebt: 170,
    result: tc({ debtGdp: 244, cds: 1599, reserveMonths: 5, inflation: 50, car: 15, npl: 2 }, { debtGdp: 170 })
  },
  // 5. Simultaneous multi-collapse priority masking (all 4 breached -> only RESERVE_EXHAUSTION returned)
  simultaneousAll4Masking: {
    input: { reserveMonths: 0.2, cds: 2000, debtGdp: 260, inflation: 130, car: 6.5, npl: 32 },
    result: tc({ reserveMonths: 0.2, cds: 2000, debtGdp: 260, inflation: 130, car: 6.5, npl: 32 })
  }
};

check('B1_car_zero_bypasses_banking_collapse', results.partB_terminalUnitBoundaryMap.carZeroBypass.result === null, results.partB_terminalUnitBoundaryMap.carZeroBypass);
check('B2_car_7_2_npl_22_triggers_banking_collapse', results.partB_terminalUnitBoundaryMap.carPositiveTrigger.result === 'BANKING_COLLAPSE', results.partB_terminalUnitBoundaryMap.carPositiveTrigger);
check('B3_reserve_0_2mo_cds_699_bypasses', results.partB_terminalUnitBoundaryMap.reserveZeroMonthsLowCdsBypass.result === null, results.partB_terminalUnitBoundaryMap.reserveZeroMonthsLowCdsBypass);
check('B4_initDebt_170_debt_244_cds_1599_bypasses', results.partB_terminalUnitBoundaryMap.initDebt170Loophole.result === null, results.partB_terminalUnitBoundaryMap.initDebt170Loophole);
check('B5_all4_simultaneous_returns_only_reserve_exhaustion', results.partB_terminalUnitBoundaryMap.simultaneousAll4Masking.result === 'RESERVE_EXHAUSTION', results.partB_terminalUnitBoundaryMap.simultaneousAll4Masking);

// =========================================================================
// PART C: DYNAMIC REACHABILITY OF ALL 4 TERMINAL CODES VIA stepMacro (Adversarial Stress Policies)
// =========================================================================
// Test whether each of the 4 terminal codes can actually be reached from Turkey (TR) via extreme policies over 40Q
const trProf = selectedProfiles.find(p => (p.code || p.id) === 'TR') || selectedProfiles[0];
const trInit = clone(M.sanitizeState(trProf.initialState || trProf.state));

const adversarialPolicies = {
  hyperinflation_populist: {
    policyRate: 0.0, govSpending: 55.0, vatRate: 5.0, corpTaxRate: 10.0, taxWedge: 20.0,
    tlReserveReq: 2.0, fxReserveReq: 5.0, ltvLimit: 95, dstiLimit: 70, tariffRate: 30.0,
    guidance: 'dovish', fxIntervention: 15.0, structuralReform: 'none', transfers: 20.0
  },
  extreme_austerity_bank_crush: {
    policyRate: 75.0, govSpending: 10.0, vatRate: 35.0, corpTaxRate: 45.0, taxWedge: 55.0,
    tlReserveReq: 30.0, fxReserveReq: 35.0, ltvLimit: 30, dstiLimit: 70, tariffRate: 30.0,
    guidance: 'hawkish', fxIntervention: 0, structuralReform: 'none', transfers: 0.0
  },
  reserve_burn_attack: {
    policyRate: 5.0, govSpending: 45.0, vatRate: 10.0, corpTaxRate: 15.0, taxWedge: 25.0,
    tlReserveReq: 5.0, fxReserveReq: 5.0, ltvLimit: 90, dstiLimit: 65, tariffRate: 25.0,
    guidance: 'dovish', fxIntervention: 25.0, structuralReform: 'none', transfers: 15.0
  }
};

const dynamicResults = {};
const observedCodes = new Set();
for (const [name, pol] of Object.entries(adversarialPolicies)) {
  let s = clone(trInit);
  let first = null;
  let minCar = s.car, maxCar = s.car, maxNpl = s.npl, maxInf = s.inflation, maxCds = s.cds, minResMo = s.reserveMonths, maxDebt = s.debtGdp;
  const codesHit = [];
  for (let q = 1; q <= 40; q++) {
    const step = clone(M.stepMacro(s, pol, { politicalEconomyEnabled: true, prevGuidance: pol.guidance, prevRate: s.policyRate, initialState: trInit }, null));
    s = step.nextState;
    minCar = Math.min(minCar, s.car);
    maxCar = Math.max(maxCar, s.car);
    maxNpl = Math.max(maxNpl, s.npl);
    maxInf = Math.max(maxInf, s.inflation);
    maxCds = Math.max(maxCds, s.cds);
    minResMo = Math.min(minResMo, s.reserveMonths);
    maxDebt = Math.max(maxDebt, s.debtGdp);
    if (s.terminalCollapse) {
      observedCodes.add(s.terminalCollapse.code);
      if (!first) first = { quarter: q, code: s.terminalCollapse.code };
      if (!codesHit.includes(s.terminalCollapse.code)) codesHit.push(s.terminalCollapse.code);
    }
  }
  dynamicResults[name] = {
    firstTerminal: first,
    allCodesHitAcross40Q: codesHit,
    extrema40Q: { minCar, maxCar, maxNpl, maxInf, maxCds, minResMo, maxDebt },
    q40: { inf: s.inflation, car: s.car, npl: s.npl, cds: s.cds, resMo: s.reserveMonths, debt: s.debtGdp, unemp: s.unemployment, gdpGrowth: s.gdpGrowth }
  };
}

results.partC_dynamicReachabilityOf4TerminalCodes = {
  scenarios: dynamicResults,
  observedTerminalCodes: [...observedCodes],
  bankingCollapseDynamicallyReached: observedCodes.has('BANKING_COLLAPSE')
};

check('C1_banking_collapse_dynamically_unreachable_under_extreme_stress',
  !observedCodes.has('BANKING_COLLAPSE') &&
  dynamicResults.extreme_austerity_bank_crush.extrema40Q.minCar > 7.2,
  dynamicResults.extreme_austerity_bank_crush
);

fs.writeFileSync('/tmp/econchess_work/TASK8_long_horizon_terminal_raw_GEMINI.json', JSON.stringify(results, null, 2));
console.log(`TASK 8 COMPLETE: ${results.assertionsPassed}/${results.assertionsTotal} assertions passed.`);
console.log(JSON.stringify({
  partA_summary: results.partA_longHorizon80Q.summary,
  partA_TR_hold: results.partA_longHorizon80Q.hold.TR,
  partA_TR_taylor: results.partA_longHorizon80Q.taylor_orthodox.TR,
  partA_DE_hold: results.partA_longHorizon80Q.hold.DE,
  partB: results.partB_terminalUnitBoundaryMap,
  partC: results.partC_dynamicReachabilityOf4TerminalCodes
}, null, 2));
