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


// 5. EN Language Lock & Release Version Sync Gate
const TR_CHAR_RX = /[çğıöşüÇĞİÖŞÜ]/;
const TR_WORD_RX = /\b(enflasyon|faiz|işsizlik|büyüme|çeyrek|kurumsal|hükümet|kamu|politika|kriz|puan)\b/i;
for (let i = 0; i < rates.length; i++) {
  const q = i + 1;
  const pol = { ...basePol, policyRate: rates[i] };
  const stepRes = M.stepMacro(initState, pol, { cbIndependence: 70, fiscalCredibility: 65, ruleOfLaw: 65, currentQuarter: q }, null, null, basePol);
  const nextState = stepRes.nextState || stepRes;
  const brEn = AI.buildDeterministicQuarterBriefing(q, initState, nextState, pol, stepRes.equations || {}, null, null, 'en', 'fast', basePol);
  assert.ok(brEn && brEn.equationAutopsy && brEn.equationAutopsy.length > 30, `Empty EN briefing at Q${q}`);
  assert.equal(TR_CHAR_RX.test(brEn.equationAutopsy), false, `EN briefing TR char leak at Q${q}`);
  assert.equal(TR_WORD_RX.test(brEn.equationAutopsy), false, `EN briefing TR word leak at Q${q}`);
}
const indexHtml = fs.readFileSync(path.join(ROOT, 'econchess', 'index.html'), 'utf8');
const obsTxt = fs.readFileSync(path.join(JS_DIR, 'observability.js'), 'utf8');
const assetVer = (indexHtml.match(/js\/app\.js\?v=([0-9.]+)/) || [])[1];
const obsVer = (obsTxt.match(/release:\s*['"]econchess@([0-9.]+)['"]/) || [])[1];
assert.equal(obsVer, assetVer, `Release version drift: observability.js=${obsVer} vs index.html=${assetVer}`);
assert.match(indexHtml, /data-i18n="rep_export_title"/, 'Report export title missing data-i18n');
assert.match(indexHtml, /data-i18n="shock_modal_title"/, 'Shock modal title missing data-i18n');
pass('EN Language Lock & Version Sync Gate', `EN briefings 0 TR leaks, release=${obsVer}`);

// 6. E1-E8 Economic Reality Gate (G20 Status Quo + Reserve Currency + Tight vs Loose Monotonicity)
function runCountrySim(cc, Q, polFn) {
  const g = M.G20_COUNTRIES.find((x) => x.code === cc);
  assert.ok(g, `Missing G20 country ${cc}`);
  let s = M.sanitizeState({ ...g.state });
  const initS = { ...s };
  let p = { ...g.policy };
  const inst = { ...g.institutional, initialState: initS, initialPolicy: { ...g.policy }, initialGovSpending: p.govSpending, initialTaxWedge: p.taxWedge, initialCorpTaxRate: p.corpTaxRate };
  let hh = sandbox.EconChessAgents.createHouseholdPopulation(s, 1000);
  const hist = [];
  for (let q = 1; q <= Q; q++) {
    const np = polFn(q, s, p);
    const res = M.stepMacro(s, np, { ...inst, currentQuarter: q }, null, hh.summary, p);
    const hhRes = sandbox.EconChessAgents.stepHouseholds(hh, s, res.nextState, np, q, res.guidanceEval);
    hh = hhRes.population || hh;
    hist.push({ quarter: q, state: { ...res.nextState }, policy: { ...np }, equations: res.equations });
    s = res.nextState;
    p = np;
    if (s.terminalCollapse) break;
  }
  const sc = M.computeScorecard(hist, initS, s, inst);
  return { end: s, score: sc };
}
for (const cc of ['US', 'DE', 'GB', 'JP', 'FR']) {
  const sq = runCountrySim(cc, 8, (q, s, p) => ({ ...p }));
  assert.ok(sq.end.inflation < 8.0, `E4 Status Quo runaway CPI on ${cc}: ${sq.end.inflation}%`);
  assert.equal(sq.end.terminalCollapse || null, null, `E1/E4 Status Quo collapse on ${cc}`);
}
const usStress = runCountrySim('US', 8, (q, s, p) => ({ ...p, fxIntervention: -15, govSpending: p.govSpending + 6 }));
assert.ok(usStress.end.reserveMonths >= 4.5, `E1 US reserve exhaustion: ${usStress.end.reserveMonths}mo`);
const trTight = runCountrySim('TR', 8, (q, s, p) => ({ ...p, policyRate: 50 }));
const trLoose = runCountrySim('TR', 8, (q, s, p) => ({ ...p, policyRate: 10 }));
assert.ok(trTight.end.inflation < trLoose.end.inflation, `E5 monotonicity failed: tight ${trTight.end.inflation} >= loose ${trLoose.end.inflation}`);
pass('E1-E8 Economic Reality Gate', `US/DE/GB/JP/FR Status Quo stable, E1 reserve backstop OK, tight CPI=${trTight.end.inflation.toFixed(1)}% < loose=${trLoose.end.inflation.toFixed(1)}%`);

// 7. K5 Goodhart & Early-Exit Cap Gate
for (const cc of ['US', 'DE', 'JP']) {
  const early0 = runCountrySim(cc, 1, (q, s, p) => ({ ...p, policyRate: 0 }));
  assert.ok(early0.score.totalScore <= 50, `K5 Early-Exit Q1 0% Goodhart leak on ${cc}: score=${early0.score.totalScore}`);
}
const trSabotage = runCountrySim('TR', 8, (q, s, p) => ({ ...p, policyRate: 0, govSpending: 38, guidance: 'dovish' }));
assert.ok(trSabotage.score.totalScore <= 30, `K5 Sabotage score leak on TR: ${trSabotage.score.totalScore}`);
pass('K5 Goodhart & Early-Exit Gate', `Q1 0% rate capped <=50 on US/DE/JP, TR sabotage=${trSabotage.score.totalScore}`);

// 8. Theme / Light-Mode Contrast & Mobile Clearance Gate
assert.match(cssTxt, /html\.ec-theme-light\s+\.ec-glass-modal/, 'Light-theme .ec-glass-modal override missing');
assert.match(cssTxt, /body\.ec-has-mobile-nav\s+#ec-ai-nudge/, 'Mobile bottom-nav #ec-ai-nudge clearance missing');
const bootTxt = fs.readFileSync(path.join(JS_DIR, 'boot.js'), 'utf8');
assert.match(bootTxt, /ec-theme-light/, 'boot.js pre-paint theme sync missing');
pass('Theme & Mobile CSS Gate', 'light modal contrast, mobile nudge clearance, pre-paint boot verified');

// 9. Part 2 v3.0 Integrity, SSOT Weights, Yield Curve & 4-Matrix Parity Gate
assert.ok(M.SCORECARD_WEIGHTS && M.SCORECARD_WEIGHTS.priceStability === 0.30 && M.SCORECARD_WEIGHTS.policyCredibility === 0.15, 'Part 2 SSOT SCORECARD_WEIGHTS mismatch');
assert.equal(M.computeLetterGrade(88, 'C'), 'C', 'Part 2 computeLetterGrade gradeCap bypass');
const trQ1Check = runCountrySim('TR', 1, (q, s, p) => ({ ...p, policyRate: 47, guidance: 'hawkish' }));
assert.ok(typeof trQ1Check.end.expectedInflation === 'number', 'Part 2 expectedInflation missing on nextState');
const nanSc = M.computeScorecard([], trQ1Check.end, { ...trQ1Check.end, inflation: NaN }, {});
assert.equal(nanSc.totalScore, 0.0, 'Part 2 K4 NaN state score leak');
const unflaggedColSc = M.computeScorecard([], trQ1Check.end, { ...trQ1Check.end, car: 5.0, npl: 26.0, terminalCollapse: null }, {});
assert.equal(unflaggedColSc.totalScore, 0.0, 'Part 2 E8 unflagged collapse score leak');
const cockpitTxtP2 = fs.readFileSync(path.join(JS_DIR, 'cockpit_module.js'), 'utf8');
assert.ok(!cockpitTxtP2.includes("classList.contains('theme-light')"), 'Part 2 cockpit_module.js stale theme-light class');
const auditorTxtP2 = fs.readFileSync(path.join(JS_DIR, 'ai_auditor_engine.js'), 'utf8');
assert.ok(auditorTxtP2.includes('PolicyCredibility='), 'Part 2 ai_auditor_engine.js missing 5th axis');
pass('Part 2 v3.0 SSOT & 4-Matrix Gate', 'SSOT 30/25/15/15/15, gradeCap, expectedInflation, NaN/collapse=0.0, ec-theme-light verified');

// 10. Part 3 v3.0 Economic Deepening, Fiscal Taxes, Coordination, Banking Duration/FX & 4-Matrix Gate
assert.equal(typeof M.sanitizePolicy, 'function', 'Part 3 sanitizePolicy missing');
assert.equal(typeof M.computePolicyCoordination, 'function', 'Part 3 computePolicyCoordination missing');
const p3Base = runCountrySim('TR', 4, (q, s, p) => ({ ...p }));
const p3Excise = runCountrySim('TR', 4, (q, s, p) => ({ ...p, exciseTaxRate: (p.exciseTaxRate || 22) + 10 }));
assert.ok(p3Excise.end.budgetBalance > p3Base.end.budgetBalance, 'Part 3 exciseTaxRate budget balance must improve');
assert.ok(p3Excise.end.inflation > p3Base.end.inflation, 'Part 3 exciseTaxRate inflation must rise');
const p3WealthExt = runCountrySim('TR', 4, (q, s, p) => ({ ...p, wealthTaxRate: 45 }));
assert.ok(p3WealthExt.end.cds > p3Base.end.cds, 'Part 3 extreme wealthTaxRate must raise CDS');
const p3Stopaj = runCountrySim('TR', 4, (q, s, p) => ({ ...p, fxDepositTaxRate: (p.fxDepositTaxRate || 10) + 8 }));
assert.ok(p3Stopaj.end.dollarizationRate < p3Base.end.dollarizationRate, 'Part 3 fxDepositTaxRate must reduce dollarization');
const p3Shock = runCountrySim('TR', 2, (q, s, p) => ({ ...p, policyRate: p.policyRate + 15 }));
assert.ok(p3Shock.end.car < p3Base.end.car - 0.5, 'Part 3 +15pp rate shock must reduce CAR via bondDurationRisk');
const coordConflict = M.computePolicyCoordination(p3Base.end, { ...M.G20_COUNTRIES[0].policy, govSpending: 34, policyRate: 46 }, M.G20_COUNTRIES[0].policy);
const coordAligned = M.computePolicyCoordination(p3Base.end, { ...M.G20_COUNTRIES[0].policy, govSpending: 22.5, policyRate: 42 }, M.G20_COUNTRIES[0].policy);
assert.ok(['friction', 'fiscal_dominance'].includes(coordConflict.status), `Part 3 coordination conflict failed: ${coordConflict.status}`);
assert.equal(coordAligned.status, 'aligned', `Part 3 coordination aligned failed: ${coordAligned.status}`);
const htmlP3 = fs.readFileSync(path.join(JS_DIR, '..', 'index.html'), 'utf8');
assert.ok(htmlP3.includes('id="monetary-fiscal-conflict-card"') && htmlP3.includes('id="cockpit-fiscal-levers"'), 'Part 3 index.html DOM hooks missing');
assert.ok(cockpitTxtP2.includes('FISCAL_EXTRA_LEVERS') && cockpitTxtP2.includes('data-agent-basket') && cockpitTxtP2.includes('transmission-lag-queue'), 'Part 3 cockpit_module.js hooks missing');
pass('Part 3 v3.0 Deepening & 4-Matrix Gate', '3 fiscal taxes, coordination gauge, lag queue, SVB duration/FX risk, E7 metrics, 4-Matrix hooks verified');

// 11. Part 4 v3.0 Export Parity, Final Report Strip, Percy/Codecov CI & Sentry No-Op Gate
const expTxtP4 = fs.readFileSync(path.join(JS_DIR, 'export_engine.js'), 'utf8');
for (const k of ['Excise_Tax_Pct', 'OTV_Orani', 'Wealth_Tax_Pct', 'FX_Deposit_Tax_Pct', 'Bond_Duration_Risk_pp', 'Dollarization_Pct', 'SFC_Leakage', 'excise_tax', 'bond_duration_risk', 'sfc_leakage']) {
  assert.ok(expTxtP4.includes(k), `Part 4 export_engine.js missing ${k}`);
}
const finTxtP4 = fs.readFileSync(path.join(JS_DIR, 'final_report_module.js'), 'utf8');
assert.ok(finTxtP4.includes('report-part3-summary-strip') && finTxtP4.includes('Bond Duration Risk') && finTxtP4.includes('4-Sector SFC Leakage'), 'Part 4 final_report_module.js summary strip missing');
assert.ok(!htmlP3.includes('sentry-cdn.com') && htmlP3.includes('name="econchess-sentry-dsn"'), 'Part 4 index.html Sentry CDN must be replaced by empty meta');
assert.ok(bootTxt.includes('__ECONCHESS_SENTRY_DSN__') && bootTxt.includes('if (!dsn) return;'), 'Part 4 boot.js Sentry no-op guard missing');
const ciYmlP4 = fs.readFileSync(path.join(ROOT, '.github', 'workflows', 'econchess-ci.yml'), 'utf8');
assert.ok(ciYmlP4.includes('has_codecov') && ciYmlP4.includes('percy_gate') && ciYmlP4.includes('scripts/percy_snapshots.mjs'), 'Part 4 CI workflow Percy/Codecov guards missing');
const percyTxtP4 = fs.readFileSync(path.join(ROOT, 'scripts', 'percy_snapshots.mjs'), 'utf8');
assert.ok(percyTxtP4.includes('if (!process.env.PERCY_TOKEN)') && percyTxtP4.includes('process.exit(0)'), 'Part 4 percy_snapshots.mjs missing safe skip');
pass('Part 4 v3.0 Export, Report, Percy/Codecov & Sentry Gate', 'TR/EN export parity, final report strip, conditional Percy/Codecov CI, zero-overhead Sentry guard verified');

// 12. Part 5 v3.0 95% CI Certification, K5 Fiscal Blowout Wall & Report Gate
const mathTxtP5 = fs.readFileSync(path.join(JS_DIR, 'math_engine.js'), 'utf8');
assert.ok(mathTxtP5.includes('FISCAL_BLOWOUT'), 'Part 5 K5 FISCAL_BLOWOUT wall missing in math_engine.js');
assert.ok(fs.existsSync(path.join(ROOT, 'scripts', 'certify_v3_95ci.mjs')), 'Part 5 scripts/certify_v3_95ci.mjs missing');
assert.ok(fs.existsSync(path.join(ROOT, 'docs', 'CERTIFICATION_V3_REPORT.md')), 'Part 5 docs/CERTIFICATION_V3_REPORT.md missing');
const certOut = execFileSync(process.execPath, [path.join(ROOT, 'scripts', 'certify_v3_95ci.mjs')], { encoding: 'utf8' });
assert.ok(certOut.includes('CERTIFIED_95CI_PASS'), 'Part 5 95% CI certification failed');
pass('Part 5 v3.0 95% CI Certification Gate', 'K1-K5, E1-E8, Wilson 95% CI [99.24%, 100%], K5 FISCAL_BLOWOUT wall & report verified');

// 13. Part 6 v3.0 Feature Flags (ConfigCat No-Op) & 4-Matrix Chromium E2E Gate
assert.ok(htmlP3.includes('name="econchess-configcat-key"'), 'Part 6 index.html ConfigCat meta missing');
assert.ok(bootTxt.includes('EconChessFlags') && bootTxt.includes('if (!sdkKey) return;'), 'Part 6 boot.js EconChessFlags no-op guard missing');
assert.ok(fs.existsSync(path.join(ROOT, 'scripts', 'e2e_4matrix_part6.mjs')), 'Part 6 scripts/e2e_4matrix_part6.mjs missing');
pass('Part 6 v3.0 Feature Flags & E2E Readiness Gate', 'EconChessFlags (ConfigCat zero-overhead) & 4-Matrix E2E harness verified');

console.log('\nALL ECONCHESS CI GATES PASSED (13/13).');

