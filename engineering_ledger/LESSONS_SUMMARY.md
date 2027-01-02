# EconChess Engineering Ledger — Active Preventive Rules
- **E4 Differential Baseline Lock:** Never hardcode EM baselines (`RRR=12%`, `taxWedge=30%`, `piTarget=5%`, `nairu=6%`) inside `stepMacro`; always anchor to country `initialPolicy`/`institutional` SSOT so G20 Status Quo stays realistic.
- **E1 Reserve Currency Regime:** USD/EUR/GBP/JPY/CAD carry `isReserveCurrency: true` with swap-line reserve floor and dampened FX-burn CDS penalty.
- **K5 Goodhart Early-Exit Wall:** Ending before `T < 4` quarters caps score at `<=58 (C)` (`<=48 (D)` under reckless 0% rate).
- **100% EN Language Lock:** Every static UI label in `index.html` must carry `data-i18n` mirrored in both `tr` and `en` in `academy_drawer.js`; every AI/deterministic briefing carries `lang` and rejects cross-language leaks.
- **Release Sync & Beta Proof:** `index.html` `?v=` query, `observability.js` `release`, and footer must match identically and remain guarded by `scripts/ci_verify.mjs` (8/8 gates, verified by Beta B0–B4).
