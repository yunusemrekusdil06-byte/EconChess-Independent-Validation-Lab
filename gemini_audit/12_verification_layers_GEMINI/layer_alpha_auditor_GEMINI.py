#!/usr/bin/env python3
"""
KATMAN ALFA — Bağımsız Mimari, Bütünlük ve Canlı Site Eşitliği Denetçisi (GEMINI)
Kontrol ettiği 4 sert kapı (Hard Gates):
  A1: Canlı index.html SHA-256 bütünlük doğrulaması
  A2: Runner kaynak kodu + gerçek Chrome CDP / DOM tıklama mimarisi doğrulaması
  A3: Canlı https://econchess.com.tr/ referans kayıtlarına (SIM-001 TR, SIM-002 US)
      karşı çeyrek çeyrek sayısal & yapısal (2. dönem kilidi, karne) eşitlik denetimi
  A4: İç matematiksel delta tutarlılığı (macroAfter - macroBefore == macroDelta)
"""
import argparse
import hashlib
import json
import os
import re
import sys

EXPECTED_LIVE_SHA256 = "d55cc8eb165be9165144ee999cb7f33db83fe13e2d6618634bacae034ce1d256"

# UI 1-ondalık / 2-ondalık yuvarlama toleransları (canlı sitede ekran yuvarlaması nedeniyle)
METRIC_TOL = {
    "inflation": 0.15,
    "gdpGrowth": 0.15,
    "unemployment": 0.15,
    "fxRate": 0.05,
    "cds": 1.5,
    "reserveMonths": 0.15,
    "car": 0.15,
    "npl": 0.05,
    "debtGdp": 0.15,
    "credibility": 0.5,
}


def check_a1_sha256(index_path: str) -> dict:
    with open(index_path, "rb") as f:
        actual = hashlib.sha256(f.read()).hexdigest()
    ok = actual == EXPECTED_LIVE_SHA256
    return {
        "gate": "A1_LIVE_INDEX_SHA256",
        "pass": ok,
        "expected": EXPECTED_LIVE_SHA256,
        "actual": actual,
        "errors": [] if ok else [f"SHA-256 MISMATCH: expected {EXPECTED_LIVE_SHA256}, got {actual}"],
    }


def check_a2_architecture(runner_path: str, sim_runs: list) -> dict:
    errors = []
    with open(runner_path, "r", encoding="utf-8") as f:
        src = f.read()

    # Yasak: motoru doğrudan stepMacro( ile çağırmak
    if re.search(r"\bstepMacro\s*\(", src):
        errors.append("ARCHITECTURE_VIOLATION: Runner contains direct stepMacro() call instead of DOM clicks")
    if "#btn-execute-quarter" not in src:
        errors.append("ARCHITECTURE_VIOLATION: Runner does not click #btn-execute-quarter")
    if "#btn-start-second-mandate" not in src:
        errors.append("ARCHITECTURE_VIOLATION: Runner does not handle #btn-start-second-mandate")
    if "/usr/bin/google-chrome" not in src:
        errors.append("ARCHITECTURE_VIOLATION: Runner does not launch real /usr/bin/google-chrome")

    for run in sim_runs:
        sid = run.get("simId", "UNKNOWN")
        browser = str(run.get("chromeBrowser") or "")
        if not browser.startswith("Chrome/"):
            errors.append(f"{sid}: Invalid chromeBrowser='{browser}' (expected real Chrome/)")
        if run.get("executionMode") != "REAL_CHROME_CDP_DOM_CLICKS":
            errors.append(f"{sid}: Unexpected executionMode='{run.get('executionMode')}'")
        if (run.get("domClickCount") or 0) < 10:
            errors.append(f"{sid}: Suspiciously low domClickCount={run.get('domClickCount')}")
        if run.get("indexSha256") != EXPECTED_LIVE_SHA256:
            errors.append(f"{sid}: Recorded indexSha256 mismatch ({run.get('indexSha256')})")

    return {
        "gate": "A2_REAL_CHROME_DOM_ARCHITECTURE",
        "pass": len(errors) == 0,
        "errors": errors,
    }


def check_a3_live_parity(sim_pairs: list) -> dict:
    errors = []
    checked_points = 0
    max_abs_diff = 0.0

    for run, gt in sim_pairs:
        sid = gt["simId"]
        gt_quarters = gt["quarters"]
        run_quarters = run.get("quarters", [])

        # 1. Çeyrek sayısı & 2. Dönem kilidi kontrolü
        expected_q_count = len(gt_quarters)
        actual_q_count = run.get("quartersPlayed", len(run_quarters))
        if actual_q_count != expected_q_count:
            errors.append(
                f"{sid}: quartersPlayed mismatch — live={expected_q_count}, chrome={actual_q_count}"
            )

        expected_term2 = expected_q_count > 8
        actual_term2 = bool(run.get("term2Unlocked"))
        if actual_term2 != expected_term2:
            errors.append(
                f"{sid}: term2Unlocked mismatch — live={expected_term2}, chrome={actual_term2}"
            )

        # 2. Final karne puanı kontrolü
        gt_sc = gt.get("scorecard", {})
        gt_final_score = (gt_sc.get("q16_final") or gt_sc.get("q8_final") or {}).get("total")
        actual_final_score = run.get("finalReportScore")
        if gt_final_score is not None:
            if actual_final_score is None or abs(float(actual_final_score) - float(gt_final_score)) > 0.15:
                errors.append(
                    f"{sid}: finalReportScore mismatch — live={gt_final_score}, chrome={actual_final_score}"
                )
            else:
                checked_points += 1

        if "q8_midterm" in gt_sc:
            gt_q8 = gt_sc["q8_midterm"]["total"]
            act_q8 = run.get("q8MidtermScore")
            if act_q8 is None or abs(float(act_q8) - float(gt_q8)) > 0.15:
                errors.append(
                    f"{sid}: q8MidtermScore mismatch — live={gt_q8}, chrome={act_q8}"
                )
            else:
                checked_points += 1

        # 3. Çeyrek çeyrek tüm temel metriklerin karşılaştırılması
        for i in range(min(len(gt_quarters), len(run_quarters))):
            gq = gt_quarters[i]
            rq = run_quarters[i]
            qlabel = gq["quarter"]
            gm = gq["macroAfter"]
            rm = rq["macroAfter"]
            for metric, tol in METRIC_TOL.items():
                gv = gm.get(metric)
                rv = rm.get(metric)
                if gv is None or rv is None:
                    continue
                diff = abs(float(rv) - float(gv))
                if diff > max_abs_diff and metric != "cds":
                    max_abs_diff = round(diff, 4)
                checked_points += 1
                if diff > tol:
                    errors.append(
                        f"{sid} {qlabel} {metric}: live={gv}, chrome={rv}, diff={diff:.4f} > tol={tol}"
                    )

    return {
        "gate": "A3_LIVE_SITE_GROUND_TRUTH_PARITY",
        "pass": len(errors) == 0,
        "checkedNumericPoints": checked_points,
        "maxNonCdsDiff": max_abs_diff,
        "errors": errors,
    }


def check_a4_delta_consistency(sim_runs: list) -> dict:
    errors = []
    checked = 0
    for run in sim_runs:
        sid = run.get("simId", "UNKNOWN")
        for q in run.get("quarters", []):
            ql = q.get("quarter")
            mb = q.get("macroBefore", {})
            ma = q.get("macroAfter", {})
            md = q.get("macroDelta", {})
            for k, dv in md.items():
                if dv is None:
                    continue
                bv, av = mb.get(k), ma.get(k)
                if bv is None or av is None:
                    errors.append(f"{sid} {ql} {k}: delta present but before/after missing")
                    continue
                expected = av - bv
                checked += 1
                if abs(dv - expected) > 1e-4:
                    errors.append(
                        f"{sid} {ql} {k}: delta inconsistency recorded={dv}, actual(after-before)={expected:.6f}"
                    )
    return {
        "gate": "A4_INTERNAL_DELTA_CONSISTENCY",
        "pass": len(errors) == 0,
        "checkedDeltas": checked,
        "errors": errors,
    }


def run_alpha_audit(index_path: str, runner_path: str, pairs: list) -> dict:
    sim_runs = [p[0] for p in pairs]
    gates = [
        check_a1_sha256(index_path),
        check_a2_architecture(runner_path, sim_runs),
        check_a3_live_parity(pairs),
        check_a4_delta_consistency(sim_runs),
    ]
    all_pass = all(g["pass"] for g in gates)
    return {
        "layer": "KATMAN_ALFA",
        "verdict": "PASS" if all_pass else "FAIL",
        "gatesPassed": sum(1 for g in gates if g["pass"]),
        "gatesTotal": len(gates),
        "gates": gates,
    }


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--index", required=True)
    ap.add_argument("--runner", required=True)
    ap.add_argument("--pair", action="append", required=True, help="chrome_run.json:live_ground_truth.json")
    ap.add_argument("--out", default=None)
    args = ap.parse_args()

    pairs = []
    for item in args.pair:
        cpath, gpath = item.split(":", 1)
        with open(cpath, "r", encoding="utf-8") as f:
            cobj = json.load(f)
        with open(gpath, "r", encoding="utf-8") as f:
            gobj = json.load(f)
        pairs.append((cobj, gobj))

    report = run_alpha_audit(args.index, args.runner, pairs)
    if args.out:
        with open(args.out, "w", encoding="utf-8") as f:
            json.dump(report, f, ensure_ascii=False, indent=2)
    print(json.dumps(report, ensure_ascii=False, indent=2))
    sys.exit(0 if report["verdict"] == "PASS" else 1)


if __name__ == "__main__":
    main()
