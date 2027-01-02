#!/usr/bin/env python3
"""
EconChess v3.0 — Doppler Team In-Memory Secret Loader (Zero-Disk-Leak)
Fetches secrets strictly in-memory from:
  1. `doppler` CLI (using repo `doppler.yaml`) if installed and authenticated, or
  2. Doppler REST API using `DOPPLER_TOKEN` environment variable.
NEVER writes secrets to disk and NEVER prints secret values.
"""
import base64
import json
import os
import shutil
import subprocess
import sys
import urllib.error
import urllib.request

USER_AGENT = "Mozilla/5.0 (compatible; Google-Agent; +https://developers.google.com/crawling/docs/crawlers-fetchers/google-agent)"
DOPPLER_DOWNLOAD_URL = "https://api.doppler.com/v3/configs/config/secrets/download?format=json"


def load_doppler_secrets(timeout: int = 20) -> tuple[dict[str, str], str]:
    """Return (secrets_dict, source_label) strictly in memory."""
    doppler_bin = shutil.which("doppler")
    if doppler_bin:
        try:
            out = subprocess.check_output(
                [doppler_bin, "secrets", "download", "--no-file", "--format", "json"],
                stderr=subprocess.PIPE,
                text=True,
                timeout=timeout,
            )
            data = json.loads(out)
            if isinstance(data, dict) and data:
                return ({str(k): str(v) for k, v in data.items()}, "doppler_cli")
        except Exception:
            pass

    token = os.environ.get("DOPPLER_TOKEN", "").strip()
    if token:
        auth = base64.b64encode(f"{token}:".encode("utf-8")).decode("ascii")
        req = urllib.request.Request(
            DOPPLER_DOWNLOAD_URL,
            headers={
                "Authorization": f"Basic {auth}",
                "User-Agent": USER_AGENT,
                "Accept": "application/json",
            },
        )
        try:
            with urllib.request.urlopen(req, timeout=timeout) as resp:
                data = json.loads(resp.read().decode("utf-8"))
                if isinstance(data, dict):
                    return ({str(k): str(v) for k, v in data.items()}, "doppler_rest_api")
        except urllib.error.HTTPError as exc:
            return ({}, f"doppler_http_{exc.code}")
        except Exception as exc:
            return ({}, f"doppler_err_{type(exc).__name__}")

    return ({}, "doppler_token_missing")


if __name__ == "__main__":
    secrets, src = load_doppler_secrets()
    # Print ONLY masked metadata (key names and count, never values)
    report = {
        "source": src,
        "doppler_cli_installed": bool(shutil.which("doppler")),
        "doppler_token_in_env": bool(os.environ.get("DOPPLER_TOKEN")),
        "secret_count": len(secrets),
        "secret_names": sorted(secrets.keys()),
    }
    print(json.dumps(report, indent=2))
    if "--strict" in sys.argv and not secrets:
        sys.exit(1)
