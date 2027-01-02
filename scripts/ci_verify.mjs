import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';

const ROOT = process.cwd();
const JS_DIR = path.join(ROOT, 'econchess', 'js');

function pass(label, detail = '') {
  console.log(`[PASS] ${label}${detail ? ' — ' + detail : ''}`);
}

// 1. JS Syntax Check (All files in econchess/js/)
const jsFiles = fs.readdirSync(JS_DIR).filter((f) => f.endsWith('.js')).sort();
assert.ok(jsFiles.length >= 20, `Expected >=20 JS files, found ${jsFiles.length}`);
for (const f of jsFiles) {
  execFileSync(process.execPath, ['--check', path.join(JS_DIR, f)], { stdio: 'pipe' });
}
pass('JS Syntax Gate', `${jsFiles.length}/${jsFiles.length} files clean`);

// 2. Hardcoded Secret Leak Gate
const SECRET_PATTERNS = [
  /gsk_[A-Za-z0-9]{20,}/,
  /nvapi-[A-Za-z0-9_-]{20,}/,
  /ghp_[A-Za-z0-9]{20,}/,
  /github_pat_[A-Za-z0-9_]{20,}/,
  /sk-or-v1-[A-Za-z0-9]{20,}/,
  /AIzaSy[A-Za-z0-9_-]{20,}/,
  /cfut_[A-Za-z0-9_]{20,}/,
];
const scanTargets = [
  ...jsFiles.map((f) => path.join(JS_DIR, f)),
  path.join(ROOT, 'econchess', 'index.html'),
  path.join(ROOT, 'econchess', 'css', 'styles.css'),
];
for (const fp of scanTargets) {
  const txt = fs.readFileSync(fp, 'utf8');
  for (const rx of SECRET_PATTERNS) {
    assert.equal(rx.test(txt), false, `Potential secret leaked in ${path.relative(ROOT, fp)}`);
  }
}
pass('Secret Leak Gate', `0 leaked tokens across ${scanTargets.length} files`);

// 3. Deterministic Macro + 1000-Agent + Whipsaw Audit Invariants
const sandbox = {
  window: {},
  console,
  Math,
  Date,
  JSON,
  Number,
  String,
  Array,
  Object,
  RegExp,
  Map,
  Set,
  Promise,
  setTimeout,
  clearTimeout,
};
sandbox.window = sandbox;
sandbox.self = sandbox;
sandbox.globalThis = sandbox;
vm.createContext(sandbox);

for (const mod of ['math_engine.js', 'agents_engine.js', 'ai_auditor_engine.js']) {
  const code = fs.readFileSync(path.join(JS_DIR, mod), 'utf8');
  vm.runInContext(code, sandbox, { filename: mod });
}

const M = sandbox.EconChessMath;
const A = sandbox.EconChessAgents;
const AI = sandbox.EconChessAI;
assert.ok(M && typeof M.stepMacro === 'function', 'EconChessMath.stepMacro missing');
assert.ok(A && typeof A.createHouseholdPopulation === 'function', 'EconChessAgents missing');
assert.ok(AI && typeof AI.buildDeterministicQuarterBriefing === 'function', 'EconChessAI missing');

const initState = {
  inflation: 30.1,
  gdpGrowth: 3.0,
  gdp: 1320,
  outputGap: 0.4,
  unemployment: 8.3,
  cds: 284,
  debtGdp: 29.8,
  budgetBalance: -3.2,
  fxRate: 36.0,
  fxReserves: 140,
  reserveMonths: 5.1,
  gini: 0.415,
  npl: 1.9,
  car: 18.0,
  trustIndex: 66,
  credibility: 66,
  policyRate: 36.0,
  commercialLoanRate: 44.0,
  depositRate: 33.5,
  tradeBalance: -2.1,
  termsOfTrade: 100,
};
const basePol = {
  policyRate: 36.0,
  govSpending: 25.5,
  taxWedge: 34,
  corpTaxRate: 25,
  ltvLimit: 65,
  dstiLimit: 40,
  tlReserveReq: 18,
  corridorUpper: 3,
  rediscountQuota: 20,
  bondOperation: 0,
  fxIntervention: 0,
  tariffRate: 8.5,
  exportSubsidy: 3.0,
  guidance: 'hawkish',
};

const hh = A.createHouseholdPopulation(initState, 'TR', 20270101);
assert.equal(hh.agents.length, 1000, 'Expected 1,000 heterogeneous households');

let curState = { ...initState };
let prevPol = { ...basePol };
const history = [{ quarter: 0, state: { ...curState }, policy: { ...prevPol } }];
const briefings = [];
const rates = [65, 0, 65];

for (let i = 0; i < rates.length; i++) {
  const q = i + 1;
  const pol = { ...prevPol, policyRate: rates[i] };
  const stepRes = M.stepMacro(curState, pol, null, prevPol, q, { countryCode: 'TR' });
  const nextState = stepRes.nextState || stepRes.state || stepRes;
  for (const [k, v] of Object.entries(nextState)) {
    if (typeof v === 'number') {
      assert.ok(Number.isFinite(v), `Non-finite macro state ${k}=${v} at Q${q}`);
    }
  }
  const br = AI.buildDeterministicQuarterBriefing(q, curState, nextState, pol, stepRes.equations || {}, null, null, 'tr', 'fast', prevPol);
  assert.ok(br && br.equationAutopsy && br.equationAutopsy.length > 30, `Empty briefing at Q${q}`);
  briefings.push(br.equationAutopsy);
  history.push({ quarter: q, state: { ...nextState }, policy: { ...pol } });
  curState = nextState;
  prevPol = pol;
}

assert.equal(new Set(briefings).size, 3, 'Briefings must be unique across Q1/Q2/Q3 whipsaw');
assert.match(briefings[1], /65\.0 puan.*indirip|-65\.0/, 'Q2 briefing must call out -65.0pp rate crash');
assert.match(briefings[2], /\+65\.0/, 'Q3 briefing must call out +65.0pp rate whipsaw');
pass('Deterministic Macro & Whipsaw Gate', 'Q1(65%) -> Q2(0%) -> Q3(65%) finite, 3/3 unique, swings confronted');

// 4. UI / CSS / Export Static Regression Gates
const cssTxt = fs.readFileSync(path.join(ROOT, 'econchess', 'css', 'styles.css'), 'utf8');
assert.equal(/ecWmArcMaskSweepRTL|ecWmArcImgHoldRTL/.test(cssTxt), false, 'RTL arc regression detected in styles.css');
assert.match(cssTxt, /div#ec-recovery-banner/, 'Opaque dark-mode #ec-recovery-banner rule missing');

const briefingTxt = fs.readFileSync(path.join(JS_DIR, 'briefing_module.js'), 'utf8');
assert.equal(/\|\s*Run #/.test(briefingTxt), false, 'Run # meta leak detected in briefing_module.js');
assert.match(briefingTxt, /Bütçe Dengesi \/ GSYH/, '10th KPI card missing in briefing_module.js');

const exportTxt = fs.readFileSync(path.join(JS_DIR, 'export_engine.js'), 'utf8');
assert.match(exportTxt, /addWorksheet\('1_Makro_Zaman_Serisi'\)/, 'Data-first Excel Sheet 1 missing');
assert.equal(/Geliştirici \/ Kurum/.test(exportTxt), false, 'Developer vanity row leaked back into export_engine.js');
pass('UI / CSS / Export Regression Gate', 'LTR arc, opaque dark banner, 10 KPI cards, clean data-first Excel verified');

console.log('\nALL ECONCHESS CI GATES PASSED (4/4).');
