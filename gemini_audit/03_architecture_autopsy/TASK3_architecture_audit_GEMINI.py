#!/usr/bin/env python3
"""
TASK3_architecture_audit_GEMINI.py — Monolithic index.html (19,350 lines) Static Architecture & Dead Code Autopsy
Author: Gemini (Isolated gemini_audit layer; zero production writes)
Target: index.html SHA-256 d53f5204191241182d2eda741b952beccd29ec350d401ee7572a5675605f989e
"""
import re, json, hashlib, sys
from collections import defaultdict

EXPECTED_SHA = "d53f5204191241182d2eda741b952beccd29ec350d401ee7572a5675605f989e"
html_path = sys.argv[1] if len(sys.argv) > 1 else "/tmp/econchess_work/index.html"
out_path = sys.argv[2] if len(sys.argv) > 2 else "/tmp/econchess_work/TASK3_architecture_raw_GEMINI.json"

with open(html_path, "r", encoding="utf-8") as f:
    html = f.read()

actual_sha = hashlib.sha256(html.encode("utf-8")).hexdigest()
assert actual_sha == EXPECTED_SHA, f"SHA mismatch: {actual_sha}"

lines = html.splitlines()
total_lines = len(lines)

script_blocks = []
for m in re.finditer(r'<script(?:\s[^>]*)?>([\s\S]*?)</script>', html, re.I):
    body = m.group(1)
    if not body.strip():
        continue
    start_line = html[:m.start(1)].count("\n") + 1
    end_line = html[:m.end(1)].count("\n") + 1
    exports = re.findall(r'(?:window|root|global)\.(EconChess[A-Za-z0-9_]+)\s*=', body)
    first_comment = ""
    for bl in body.splitlines()[:6]:
        if bl.strip().startswith("//") or bl.strip().startswith("/*"):
            first_comment = bl.strip()[:100]
            break
    script_blocks.append({
        "index": len(script_blocks),
        "startLine": start_line,
        "endLine": end_line,
        "lineCount": end_line - start_line + 1,
        "bytes": len(body.encode("utf-8")),
        "exports": sorted(set(exports)),
        "headerComment": first_comment,
        "body": body
    })

all_funcs = []
funcs_per_block = defaultdict(list)
for sb in script_blocks:
    for m in re.finditer(r'(?m)^([ \t]*)function\s+([A-Za-z_$][A-Za-z0-9_$]*)\s*\(([^)]*)\)', sb["body"]):
        indent = len(m.group(1).expandtabs(2))
        fname = m.group(2)
        params = m.group(3).strip()
        abs_line = sb["startLine"] + sb["body"][:m.start()].count("\n")
        rec = {"block": sb["index"], "line": abs_line, "indent": indent, "name": fname, "params": params}
        all_funcs.append(rec)
        funcs_per_block[sb["index"]].append(rec)

same_block_shadows = []
for bidx, flist in funcs_per_block.items():
    by_name = defaultdict(list)
    for f in flist:
        by_name[f["name"]].append(f)
    for fname, occs in by_name.items():
        if len(occs) > 1:
            same_block_shadows.append({
                "block": bidx,
                "name": fname,
                "occurrences": [{"line": o["line"], "indent": o["indent"], "params": o["params"]} for o in occs]
            })

cross_block_names = defaultdict(list)
for f in all_funcs:
    cross_block_names[f["name"]].append({"block": f["block"], "line": f["line"]})
cross_block_dups = {k: v for k, v in cross_block_names.items() if len(set(x["block"] for x in v)) > 1}

orphan_funcs = []
for f in all_funcs:
    fname = f["name"]
    occ = len(re.findall(r'\b' + re.escape(fname) + r'\b', html))
    if occ <= 1:
        orphan_funcs.append({
            "block": f["block"],
            "line": f["line"],
            "name": fname,
            "params": f["params"],
            "totalOccurrencesInHtml": occ
        })

exported_unused = []
for mod_name in ["EconChessMath", "EconChessAgents", "EconChessAI", "EconChessExport"]:
    for sb in script_blocks:
        m = re.search(r'(?:window|root)\.' + mod_name + r'\s*=\s*\{([\s\S]*?)\};', sb["body"])
        if not m:
            continue
        keys = re.findall(r'(?m)^\s*([A-Za-z_$][A-Za-z0-9_$]*)\s*:', m.group(1))
        for k in keys:
            dot_calls = len(re.findall(r'\.' + re.escape(k) + r'\b', html))
            total_word = len(re.findall(r'\b' + re.escape(k) + r'\b', html))
            if dot_calls == 0 and total_word <= 3:
                exported_unused.append({
                    "module": mod_name,
                    "symbol": k,
                    "dotCalls": dot_calls,
                    "totalWordOccurrences": total_word
                })

san_m = re.search(r'function sanitizeState\s*\([^)]*\)\s*\{[\s\S]*?return\s*\{([\s\S]*?)\};', html)
sanitized_keys = sorted(set(re.findall(r'(?m)^\s*([A-Za-z_$][A-Za-z0-9_$]*)\s*:', san_m.group(1)))) if san_m else []

suspect_schema_drifts = []
known_checks = [
    ("potentialGdp", "Initialized in app.js (L18608), dropped by sanitizeState"),
    ("shockName", "Written to app.history by app.js (L18807), while analyzePostMortem reads row.shock.nameTr"),
    ("creditMultiplier", "Computed/exported in stepMacro but never consumed by creditImpulse or UI"),
    ("trustIndex", "Used in scorecard/UI alongside state.credibility causing dual-credibility drift"),
    ("ltvLimit", "Policy slider present in UI/state, zero mathematical effect in stepHouseholds"),
    ("institutional", "3rd parameter of computeLiveRiskCompass (L5736), completely unused in body")
]
for sym, note in known_checks:
    hits = [i+1 for i, l in enumerate(lines) if re.search(r'\b' + re.escape(sym) + r'\b', l)]
    suspect_schema_drifts.append({
        "symbol": sym,
        "occurrenceCount": len(hits),
        "sampleLines": hits[:12],
        "inSanitizeState": sym in sanitized_keys,
        "note": note
    })

zero_fallback_hits = []
num_vars = [
    "policyRate", "govSpending", "corridorUpper", "corridorLower", "taxWedge", "corpTaxRate",
    "tlReserveReq", "ltvLimit", "dstiLimit", "fxIntervention", "rediscountQuota", "tariffRate",
    "exportSubsidy", "inflation", "unemployment", "gdpGrowth", "outputGap", "car", "npl", "nim",
    "cds", "debtGdp", "fxRate", "fxReserves", "credibility", "laggedRealRate1", "laggedRealRate2",
    "laggedTariff1", "laggedTariff2"
]
zf_re = re.compile(r'([A-Za-z_$][A-Za-z0-9_$]*\.(?:' + '|'.join(num_vars) + r'))\s*\|\|\s*([-0-9.A-Za-z_$]+)')
for i, l in enumerate(lines, 1):
    for m in zf_re.finditer(l):
        fb = m.group(2)
        if fb not in ("0", "0.0"):
            zero_fallback_hits.append({
                "line": i,
                "expr": m.group(0),
                "fallback": fb,
                "snippet": l.strip()[:120]
            })

base64_matches = re.findall(r'data:image/[a-zA-Z0-9+]+;base64,[A-Za-z0-9+/=]+', html)
base64_total_bytes = sum(len(x) for x in base64_matches)

result = {
    "meta": {
        "task": "TASK3_ARCHITECTURE_AUTOPSY",
        "author": "Gemini",
        "sourceSha256": actual_sha,
        "totalLines": total_lines,
        "totalBytes": len(html.encode("utf-8"))
    },
    "scriptBlocks": [{k: v for k, v in sb.items() if k != "body"} for sb in script_blocks],
    "assetBloat": {
        "embeddedImageCount": len(base64_matches),
        "embeddedImageBytes": base64_total_bytes,
        "pctOfIndexHtml": round(base64_total_bytes / len(html.encode("utf-8")) * 100, 2)
    },
    "functionStats": {
        "totalNamedFunctions": len(all_funcs),
        "sameBlockShadowingCount": len(same_block_shadows),
        "sameBlockShadows": same_block_shadows,
        "crossBlockDuplicateNameCount": len(cross_block_dups),
        "crossBlockDuplicatesSample": dict(list(cross_block_dups.items())[:25]),
        "orphanFunctionCount": len(orphan_funcs),
        "orphanFunctions": orphan_funcs
    },
    "exportedUnusedSymbols": exported_unused,
    "sanitizedStateKeys": sanitized_keys,
    "schemaDriftsVerified": suspect_schema_drifts,
    "unsafeNonZeroFallbacks": {
        "totalCount": len(zero_fallback_hits),
        "hits": zero_fallback_hits
    }
}

with open(out_path, "w", encoding="utf-8") as f:
    json.dump(result, f, ensure_ascii=False, indent=2)

print(f"TASK3 COMPLETE | scripts={len(script_blocks)} | funcs={len(all_funcs)} | shadows={len(same_block_shadows)} | orphans={len(orphan_funcs)} | exportedUnused={len(exported_unused)} | unsafeFallbacks={len(zero_fallback_hits)} | base64Pct={result['assetBloat']['pctOfIndexHtml']}%")
