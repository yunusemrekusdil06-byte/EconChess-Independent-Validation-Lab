'use strict';
/**
 * TASK4_all_profiles_audit_GEMINI.cjs — Full Audit of ALL Country Profiles (G20 + Archetypes + Historical Crises)
 * Author: Gemini (Isolated gemini_audit layer; zero production writes)
 * Target: index.html SHA-256 d53f5204191241182d2eda741b952beccd29ec350d401ee7572a5675605f989e
 */
const fs = require('fs');
const vm = require('vm');
const crypto = require('crypto');
const assert = require('assert');

const EXPECTED_SHA256 = 'd53f5204191241182d2eda741b952beccd29ec350d401ee7572a5675605f989e';
const htmlPath = process.argv[2] || '/tmp/econchess_work/index.html';
const outPath = process.argv[3] || '/tmp/econchess_work/TASK4_all_profiles_raw_GEMINI.json';

const html = fs.readFileSync(htmlPath, 'utf8');
const actualSha = crypto.createHash('sha256').update(html).digest('hex');
assert.strictEqual(actualSha, EXPECTED_SHA256, `SHA-256 mismatch: ${actualSha}`);

const scriptRe = /<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi;
const scripts = [];
let m;
while ((m = scriptRe.exec(html)) !== null) {
  if (m[1].trim().length > 0) scripts.push(m[1]);
}

const sandbox = {
  console, Math, Date, JSON, Number, String, Array, Object, Boolean, RegExp, Error, parseFloat, parseInt, isNaN, isFinite,
  window: {}, document: { getElementById: () => null, querySelector: () => null, querySelectorAll: () => [], createElement: () => ({ style: {} }) },
  localStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} },
  navigator: { userAgent: 'node-audit' },
  location: { protocol: 'https:', hostname: 'econchess.com.tr', href: 'https://econchess.com.tr/' },
  Intl
};
sandbox.window = sandbox;
sandbox.self = sandbox;
vm.createContext(sandbox);

vm.runInContext(scripts[4], sandbox); // math_engine
vm.runInContext(scripts[6], sandbox); // agents_engine

const M = sandbox.EconChessMath;
const A = sandbox.EconChessAgents;

function norm(v) { return JSON.parse(JSON.stringify(v)); }

const g20 = (M.G20_COUNTRIES || []).map(c => ({ family: 'G20', id: c.code || c.iso3, name: c.nameTr || c.nameEn, raw: c }));
const arch = (Array.isArray(M.ARCHETYPES) ? M.ARCHETYPES : Object.entries(M.ARCHETYPES || {}).map(([k, v]) => Object.assign({ id: k }, v)))
  .map(c => ({ family: 'ARCHETYPE', id: c.id || c.code || c.key, name: c.nameTr || c.titleTr || c.nameEn || c.id, raw: c }));
const hist = (Array.isArray(M.HISTORICAL_CASES) ? M.HISTORICAL_CASES : Object.entries(M.HISTORICAL_CASES || {}).map(([k, v]) => Object.assign({ id: k }, v)))
  .map(c => ({ family: 'HISTORICAL', id: c.id || c.code || c.key, name: c.nameTr || c.titleTr || c.nameEn || c.id, raw: c }));

const allProfiles = [...g20, ...arch, ...hist];
console.log(`Profiles loaded: G20=${g20.length}, ARCHETYPE=${arch.length}, HISTORICAL=${hist.length}, TOTAL=${allProfiles.length}`);

const BOUNDS = {
  inflation: [-1.5, 180], gdp: [80, 25000], gdpGrowth: [-12, 11], outputGap: [-11, 9],
  unemployment: [1.8, 35], debtGdp: [6, 265], fxRate: [1.0, 250.0], fxReserves: [3, 5000],
  car: [7, 25], npl: [0.6, 32], nim: [0.6, 11], cds: [20, 2500], currentAccount: [-14, 14]
};

const profileResults = [];
let totalTruncations = 0;
let totalDroppedInitFields = 0;
let totalAutoTerminals = 0;

for (const p of allProfiles) {
  const rawState = norm(p.raw.state || p.raw.initialState || {});
  const rawPolicy = norm(p.raw.policy || p.raw.initialPolicy || {});
  const rawInst = norm(Object.assign({}, p.raw.institutional || {}, { politicalEconomy: false }));

  const san = norm(M.sanitizeState(rawState));
  const truncations = [];
  const droppedKeys = [];
  for (const [k, v] of Object.entries(rawState)) {
    if (!(k in san)) {
      droppedKeys.push({ key: k, rawVal: v });
      totalDroppedInitFields++;
    } else if (typeof v === 'number' && typeof san[k] === 'number' && Math.abs(v - san[k]) > 1e-6) {
      const pctChange = v !== 0 ? Number((((san[k] - v) / v) * 100).toFixed(2)) : null;
      truncations.push({ key: k, rawVal: v, sanitizedVal: san[k], delta: Number((san[k] - v).toFixed(4)), pctChange });
      totalTruncations++;
    }
  }
  const imputedKeys = Object.keys(san).filter(k => !(k in rawState));

  let st = norm(san);
  let pop = A.createHouseholdPopulation(st.gini, st, 191052);
  let prevGuid = rawPolicy.guidance || 'neutral';
  let q1Jump = null;
  let terminalAt = null;
  let terminalReason = null;
  const clampedVars16Q = new Set();
  let nanFound = false;

  for (let q = 1; q <= 16; q++) {
    const res = M.stepMacro(st, rawPolicy, rawInst, null, {
      avgConsumptionIdx: pop.avgConsumptionIdx || 1.0,
      gini: pop.gini || st.gini,
      defaultRate: pop.defaultRate || 0
    }, prevGuid);
    const ns = norm(res.nextState || res.state || res);
    const popNext = A.stepHouseholds(pop, st, ns, rawPolicy, q);
    if (popNext && typeof popNext.gini === 'number') ns.gini = M.roundTo(popNext.gini, 3);

    for (const [k, v] of Object.entries(ns)) {
      if (typeof v === 'number' && !Number.isFinite(v)) nanFound = true;
    }

    for (const [k, [lo, hi]] of Object.entries(BOUNDS)) {
      if (typeof ns[k] === 'number' && (ns[k] <= lo + 1e-6 || ns[k] >= hi - 1e-6)) {
        clampedVars16Q.add(`${k}=${ns[k]}`);
      }
    }

    if (q === 1) {
      q1Jump = {
        dInflation: Number((ns.inflation - san.inflation).toFixed(2)),
        dGrowth: Number((ns.gdpGrowth - san.gdpGrowth).toFixed(2)),
        dUnemp: Number((ns.unemployment - san.unemployment).toFixed(2)),
        dFxPct: san.fxRate ? Number((((ns.fxRate - san.fxRate) / san.fxRate) * 100).toFixed(2)) : 0,
        dCds: Number((ns.cds - san.cds).toFixed(1)),
        dCar: Number((ns.car - san.car).toFixed(2)),
        dNpl: Number((ns.npl - san.npl).toFixed(2)),
        dDebt: Number((ns.debtGdp - san.debtGdp).toFixed(2)),
        dReserves: Number((ns.fxReserves - san.fxReserves).toFixed(2)),
        dCredibility: Number((ns.credibility - san.credibility).toFixed(2))
      };
    }

    st = ns;
    pop = popNext;
    if (res.terminal || ns.terminal) {
      terminalAt = q;
      terminalReason = res.terminal || ns.terminal;
      totalAutoTerminals++;
      break;
    }
  }

  profileResults.push({
    family: p.family,
    id: p.id,
    name: p.name,
    initialPolicyRate: rawPolicy.policyRate,
    initialInflation: rawState.inflation,
    truncations,
    droppedKeys,
    imputedCount: imputedKeys.length,
    q1HoldJump: q1Jump,
    hold16Q: {
      terminalAt,
      terminalReason,
      nanFound,
      finalStateSummary: {
        inflation: st.inflation, gdp: st.gdp, gdpGrowth: st.gdpGrowth, unemployment: st.unemployment,
        fxRate: st.fxRate, fxReserves: st.fxReserves, debtGdp: st.debtGdp, cds: st.cds,
        car: st.car, npl: st.npl, credibility: st.credibility, gini: st.gini
      },
      clampedVarsHit: Array.from(clampedVars16Q)
    }
  });
}

const out = {
  meta: {
    task: 'TASK4_ALL_PROFILES_AUDIT',
    author: 'Gemini',
    sourceSha256: actualSha,
    nodeVersion: process.version,
    totalProfilesAudited: allProfiles.length
  },
  summary: {
    profilesWithQ0Truncations: profileResults.filter(r => r.truncations.length > 0).map(r => ({ id: r.id, family: r.family, truncations: r.truncations })),
    totalQ0Truncations: totalTruncations,
    totalDroppedInitFields,
    profilesHittingAutoTerminalIn16QHold: profileResults.filter(r => r.hold16Q.terminalAt !== null).map(r => ({ id: r.id, family: r.family, q: r.hold16Q.terminalAt, reason: r.hold16Q.terminalReason })),
    anyNaNFound: profileResults.some(r => r.hold16Q.nanFound)
  },
  profiles: profileResults
};

fs.writeFileSync(outPath, JSON.stringify(out, null, 2));
console.log(`TASK4 COMPLETE | profiles=${allProfiles.length} | Q0_truncations=${totalTruncations} | droppedFields=${totalDroppedInitFields} | autoTerminals16Q=${totalAutoTerminals} | NaN=${out.summary.anyNaNFound}`);
console.log('Profiles with Q0 truncations:', JSON.stringify(out.summary.profilesWithQ0Truncations, null, 2));
console.log('Profiles hitting terminal in 16Q hold:', JSON.stringify(out.summary.profilesHittingAutoTerminalIn16QHold, null, 2));
