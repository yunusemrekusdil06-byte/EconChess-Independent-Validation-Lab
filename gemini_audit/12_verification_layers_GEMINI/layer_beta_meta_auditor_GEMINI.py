#!/usr/bin/env python3
"""
KATMAN BETA — Katman Alfa'yı ve Mimariyi Gerçek Hata Enjeksiyonuyla Test Eden Meta-Denetçi (GEMINI)
Amaç: Katman Alfa'nın "dümenden her şeye PASS veren" sahte bir betik OLMADIĞINI,
4 farklı gerçek sabotaj (mutation / fault injection) senaryosunu Katman Alfa'ya
bağımsız süreç (subprocess) olarak koşturup her birini gerçekten yakaladığını (exit code != 0)
ve yalnızca temiz gerçek Chrome koşusunda PASS verdiğini kanıtlamak.
"""
import copy
import json
import os
import shutil
import subprocess
import sys
import tempfile


def invoke_alpha(alpha_script: str, index_path: str, runner_path: str, pair_specs: list) -> tuple:
    cmd = [sys.executable, alpha_script, "--index", index_path, "--runner", runner_path]
    for p in pair_specs:
        cmd.extend(["--pair", p])
    proc = subprocess.run(cmd, capture_output=True, text=True)
    report = json.loads(proc.stdout) if proc.stdout.strip().startswith("{") else {"raw": proc.stdout, "stderr": proc.stderr}
    return proc.returncode, report


def main():
    base_dir = os.path.dirname(os.path.abspath(__file__))
    root_dir = os.path.dirname(base_dir)
    alpha_script = os.path.join(base_dir, "layer_alpha_auditor_GEMINI.py")
    runner_script = os.path.join(base_dir, "chrome_live_runner_GEMINI.py")
    live_index = os.path.join(root_dir, "live_index.html")

    c_sim1 = os.path.join(base_dir, "chrome_SIM-001_TR.json")
    c_sim2 = os.path.join(base_dir, "chrome_SIM-002_US.json")
    gt_sim1 = os.path.join(base_dir, "ground_truth", "SIM-001_GEMINI.json")
    gt_sim2 = os.path.join(base_dir, "ground_truth", "SIM-002_GEMINI.json")

    tmp = tempfile.mkdtemp(prefix="katman_beta_")
    results = []

    try:
        # ------------------------------------------------------------------
        # TEST B0 (TEMİZ KONTROL): Gerçek Chrome çıktısı — Katman Alfa PASS vermeli
        # ------------------------------------------------------------------
        rc, rep = invoke_alpha(alpha_script, live_index, runner_script, [f"{c_sim1}:{gt_sim1}", f"{c_sim2}:{gt_sim2}"])
        b0_ok = (rc == 0 and rep.get("verdict") == "PASS")
        results.append({
            "testId": "B0_CLEAN_REAL_CHROME_CONTROL",
            "expectedAlphaVerdict": "PASS",
            "actualAlphaVerdict": rep.get("verdict"),
            "exitCode": rc,
            "betaCheckPassed": b0_ok,
            "checkedPoints": rep["gates"][2].get("checkedNumericPoints") if "gates" in rep else None,
            "maxNonCdsDiff": rep["gates"][2].get("maxNonCdsDiff") if "gates" in rep else None,
            "checkedDeltas": rep["gates"][3].get("checkedDeltas") if "gates" in rep else None,
        })

        # ------------------------------------------------------------------
        # TEST B1 (HATA ENJEKSİYONU #1 — SAYISAL SABOTAJ):
        # SIM-001 Q16 inflation (-1.5 -> -1.1) ve finalReportScore (22.2 -> 23.0) bozulur
        # ------------------------------------------------------------------
        with open(c_sim1, "r", encoding="utf-8") as f:
            mut1 = json.load(f)
        mut1["quarters"][-1]["macroAfter"]["inflation"] = -1.1
        mut1["finalReportScore"] = 23.0
        mut1_path = os.path.join(tmp, "mut1_SIM-001.json")
        with open(mut1_path, "w", encoding="utf-8") as f:
            json.dump(mut1, f)

        rc, rep = invoke_alpha(alpha_script, live_index, runner_script, [f"{mut1_path}:{gt_sim1}", f"{c_sim2}:{gt_sim2}"])
        a3_errs = rep["gates"][2]["errors"] if "gates" in rep else []
        a4_errs = rep["gates"][3]["errors"] if "gates" in rep else []
        b1_ok = (
            rc != 0
            and rep.get("verdict") == "FAIL"
            and any("Q16 inflation" in e for e in a3_errs)
            and any("finalReportScore" in e for e in a3_errs)
            and any("Q16 inflation" in e for e in a4_errs)
        )
        results.append({
            "testId": "B1_FAULT_INJECTION_NUMERIC_CORRUPTION",
            "injectedFault": "SIM-001 Q16 inflation: -1.5 -> -1.1 AND finalReportScore: 22.2 -> 23.0",
            "expectedAlphaVerdict": "FAIL",
            "actualAlphaVerdict": rep.get("verdict"),
            "exitCode": rc,
            "caughtErrors": a3_errs + a4_errs,
            "betaCheckPassed": b1_ok,
        })

        # ------------------------------------------------------------------
        # TEST B2 (HATA ENJEKSİYONU #2 — 1 BAYTLIK index.html KURCALAMASI):
        # live_index.html kopyasının sonuna 1 boşluk baytı eklenir
        # ------------------------------------------------------------------
        tampered_idx = os.path.join(tmp, "tampered_index.html")
        shutil.copyfile(live_index, tampered_idx)
        with open(tampered_idx, "ab") as f:
            f.write(b" ")

        rc, rep = invoke_alpha(alpha_script, tampered_idx, runner_script, [f"{c_sim1}:{gt_sim1}", f"{c_sim2}:{gt_sim2}"])
        a1_errs = rep["gates"][0]["errors"] if "gates" in rep else []
        b2_ok = (rc != 0 and rep.get("verdict") == "FAIL" and any("SHA-256 MISMATCH" in e for e in a1_errs))
        results.append({
            "testId": "B2_FAULT_INJECTION_1BYTE_INDEX_TAMPER",
            "injectedFault": "Appended 1 single space byte to live_index.html",
            "expectedAlphaVerdict": "FAIL",
            "actualAlphaVerdict": rep.get("verdict"),
            "exitCode": rc,
            "caughtErrors": a1_errs,
            "betaCheckPassed": b2_ok,
        })

        # ------------------------------------------------------------------
        # TEST B3 (HATA ENJEKSİYONU #3 — ESKİ BOZUK NODE RUNNER KİLİTSİZ ÇIKTI):
        # SIM-002 (US) 2. dönem kilidini atlamış (term2Unlocked=True, quartersPlayed=16)
        # ------------------------------------------------------------------
        with open(c_sim2, "r", encoding="utf-8") as f:
            mut3 = json.load(f)
        mut3["term2Unlocked"] = True
        mut3["quartersPlayed"] = 16
        mut3_path = os.path.join(tmp, "mut3_SIM-002.json")
        with open(mut3_path, "w", encoding="utf-8") as f:
            json.dump(mut3, f)

        rc, rep = invoke_alpha(alpha_script, live_index, runner_script, [f"{c_sim1}:{gt_sim1}", f"{mut3_path}:{gt_sim2}"])
        a3_errs = rep["gates"][2]["errors"] if "gates" in rep else []
        b3_ok = (
            rc != 0
            and rep.get("verdict") == "FAIL"
            and any("term2Unlocked mismatch" in e for e in a3_errs)
            and any("quartersPlayed mismatch" in e for e in a3_errs)
        )
        results.append({
            "testId": "B3_FAULT_INJECTION_OLD_NODE_BYPASS_TERM2_LOCK",
            "injectedFault": "SIM-002 (US) set term2Unlocked=True, quartersPlayed=16 (simulating old broken Node runner)",
            "expectedAlphaVerdict": "FAIL",
            "actualAlphaVerdict": rep.get("verdict"),
            "exitCode": rc,
            "caughtErrors": a3_errs,
            "betaCheckPassed": b3_ok,
        })

        # ------------------------------------------------------------------
        # TEST B4 (HATA ENJEKSİYONU #4 — KOD KESTİRMESİ / stepMacro() BYPASS):
        # Runner kopyasına doğrudan stepMacro() çağrısı eklenir
        # ------------------------------------------------------------------
        tampered_runner = os.path.join(tmp, "tampered_runner.py")
        with open(runner_script, "r", encoding="utf-8") as f:
            rsrc = f.read()
        with open(tampered_runner, "w", encoding="utf-8") as f:
            f.write(rsrc + "\n# INJECTED FAULT\n# fake_call = stepMacro(state, policy)\n")

        rc, rep = invoke_alpha(alpha_script, live_index, tampered_runner, [f"{c_sim1}:{gt_sim1}", f"{c_sim2}:{gt_sim2}"])
        a2_errs = rep["gates"][1]["errors"] if "gates" in rep else []
        b4_ok = (rc != 0 and rep.get("verdict") == "FAIL" and any("stepMacro()" in e for e in a2_errs))
        results.append({
            "testId": "B4_FAULT_INJECTION_DIRECT_STEPMACRO_BYPASS",
            "injectedFault": "Injected direct stepMacro(state, policy) call into runner source",
            "expectedAlphaVerdict": "FAIL",
            "actualAlphaVerdict": rep.get("verdict"),
            "exitCode": rc,
            "caughtErrors": a2_errs,
            "betaCheckPassed": b4_ok,
        })

        all_passed = all(r["betaCheckPassed"] for r in results)
        summary = {
            "layer": "KATMAN_BETA_META_AUDITOR",
            "verdict": "CERTIFIED_PASS" if all_passed else "CERTIFIED_FAIL",
            "testsPassed": sum(1 for r in results if r["betaCheckPassed"]),
            "testsTotal": len(results),
            "results": results,
        }
        out_path = os.path.join(base_dir, "KATMAN_BETA_PROOF_REPORT_GEMINI.json")
        with open(out_path, "w", encoding="utf-8") as f:
            json.dump(summary, f, ensure_ascii=False, indent=2)
        print(json.dumps(summary, ensure_ascii=False, indent=2))
        sys.exit(0 if all_passed else 1)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


if __name__ == "__main__":
    main()
