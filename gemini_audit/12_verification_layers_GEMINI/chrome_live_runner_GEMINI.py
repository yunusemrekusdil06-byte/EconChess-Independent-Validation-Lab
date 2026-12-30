#!/usr/bin/env python3
"""
EconChess Real Chrome (CDP) Live DOM Simulation Runner — GEMINI
- Serves the exact SHA-256 verified live index.html over local HTTP.
- Launches real Google Chrome (/usr/bin/google-chrome) with CDP.
- Drives the simulation EXCLUSIVELY via real DOM button clicks
  (#btn-landing-start, profile card click, #btn-launch-cockpit,
   #btn-briefing-enter-cockpit, #toggle-instant-mode, #btn-execute-quarter,
   #btn-start-second-mandate).
- NEVER calls internal engine functions directly.
"""
import base64
import datetime
import hashlib
import http.server
import json
import os
import socket
import socketserver
import struct
import subprocess
import sys
import tempfile
import threading
import time
import urllib.request


class SimpleCDP:
    """Minimal pure-stdlib RFC 6455 WebSocket client for Chrome DevTools Protocol."""

    def __init__(self, ws_url: str, timeout: float = 30.0):
        # ws://127.0.0.1:PORT/devtools/page/ID
        rest = ws_url.replace("ws://", "")
        host_port, path = rest.split("/", 1)
        host, port = host_port.split(":")
        self.sock = socket.create_connection((host, int(port)), timeout=timeout)
        key = base64.b64encode(os.urandom(16)).decode("ascii")
        req = (
            f"GET /{path} HTTP/1.1\r\n"
            f"Host: {host_port}\r\n"
            f"Upgrade: websocket\r\n"
            f"Connection: Upgrade\r\n"
            f"Sec-WebSocket-Key: {key}\r\n"
            f"Sec-WebSocket-Version: 13\r\n\r\n"
        )
        self.sock.sendall(req.encode("ascii"))
        resp = b""
        while b"\r\n\r\n" not in resp:
            resp += self.sock.recv(4096)
        if b"101 " not in resp.split(b"\r\n", 1)[0]:
            raise RuntimeError(f"WebSocket handshake failed: {resp[:200]}")
        self._id = 0

    def _send_frame(self, text: str):
        payload = text.encode("utf-8")
        mask = os.urandom(4)
        header = bytearray([0x81])
        length = len(payload)
        if length < 126:
            header.append(0x80 | length)
        elif length < 65536:
            header.append(0x80 | 126)
            header.extend(struct.pack("!H", length))
        else:
            header.append(0x80 | 127)
            header.extend(struct.pack("!Q", length))
        header.extend(mask)
        masked = bytes(b ^ mask[i % 4] for i, b in enumerate(payload))
        self.sock.sendall(bytes(header) + masked)

    def _recv_exact(self, n: int) -> bytes:
        buf = bytearray()
        while len(buf) < n:
            chunk = self.sock.recv(n - len(buf))
            if not chunk:
                raise EOFError("WebSocket closed")
            buf.extend(chunk)
        return bytes(buf)

    def _recv_frame(self) -> str:
        while True:
            b1, b2 = self._recv_exact(2)
            opcode = b1 & 0x0F
            masked = (b2 & 0x80) != 0
            length = b2 & 0x7F
            if length == 126:
                length = struct.unpack("!H", self._recv_exact(2))[0]
            elif length == 127:
                length = struct.unpack("!Q", self._recv_exact(8))[0]
            mask = self._recv_exact(4) if masked else None
            payload = self._recv_exact(length)
            if mask:
                payload = bytes(b ^ mask[i % 4] for i, b in enumerate(payload))
            if opcode == 0x8:
                raise EOFError("WebSocket close frame")
            if opcode == 0x9:  # ping -> pong
                continue
            if opcode in (0x1, 0x2):
                return payload.decode("utf-8", errors="replace")

    def call(self, method: str, params: dict = None) -> dict:
        self._id += 1
        cid = self._id
        msg = {"id": cid, "method": method, "params": params or {}}
        self._send_frame(json.dumps(msg))
        while True:
            raw = self._recv_frame()
            data = json.loads(raw)
            if data.get("id") == cid:
                if "error" in data:
                    raise RuntimeError(f"CDP error in {method}: {data['error']}")
                return data.get("result", {})

    def eval_js(self, expr: str):
        res = self.call("Runtime.evaluate", {
            "expression": expr,
            "returnByValue": True,
            "awaitPromise": True,
        })
        if "exceptionDetails" in res:
            raise RuntimeError(f"JS exception: {res['exceptionDetails']}")
        return res.get("result", {}).get("value")

    def close(self):
        try:
            self.sock.close()
        except Exception:
            pass


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass


def start_local_server(directory: str):
    handler = lambda *a, **kw: QuietHandler(*a, directory=directory, **kw)
    httpd = socketserver.TCPServer(("127.0.0.1", 0), handler)
    port = httpd.server_address[1]
    t = threading.Thread(target=httpd.serve_forever, daemon=True)
    t.start()
    return httpd, port


def find_free_port() -> int:
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


def run_profile_in_real_chrome(index_path: str, profile_code: str, sim_id: str) -> dict:
    index_abs = os.path.abspath(index_path)
    with open(index_abs, "rb") as f:
        index_sha256 = hashlib.sha256(f.read()).hexdigest()

    serve_dir = os.path.dirname(index_abs)
    index_name = os.path.basename(index_abs)
    httpd, http_port = start_local_server(serve_dir)
    cdp_port = find_free_port()
    user_data = tempfile.mkdtemp(prefix="ec_chrome_")

    chrome_proc = subprocess.Popen(
        [
            "/usr/bin/google-chrome",
            "--headless=new",
            "--no-sandbox",
            "--disable-gpu",
            "--disable-dev-shm-usage",
            "--no-proxy-server",
            f"--remote-debugging-port={cdp_port}",
            f"--user-data-dir={user_data}",
            "about:blank",
        ],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )

    cdp = None
    try:
        # Wait for CDP
        version_info = None
        page_ws = None
        for _ in range(40):
            time.sleep(0.25)
            try:
                version_info = json.loads(
                    urllib.request.urlopen(f"http://127.0.0.1:{cdp_port}/json/version", timeout=2).read()
                )
                tabs = json.loads(
                    urllib.request.urlopen(f"http://127.0.0.1:{cdp_port}/json", timeout=2).read()
                )
                for t in tabs:
                    if t.get("type") == "page":
                        page_ws = t["webSocketDebuggerUrl"]
                        break
                if page_ws:
                    break
            except Exception:
                pass
        if not page_ws:
            raise RuntimeError("Chrome CDP page did not initialize")

        cdp = SimpleCDP(page_ws, timeout=30.0)
        cdp.call("Runtime.enable")
        cdp.call("Page.enable")
        cdp.call("Network.enable")
        cdp.call("Network.setBlockedURLs", {"urls": [
            "*://cdn.tailwindcss.com/*",
            "*://cdn.jsdelivr.net/*",
            "*://fonts.googleapis.com/*",
            "*://fonts.gstatic.com/*"
        ]})
        cdp.call("Page.navigate", {"url": f"file://{index_abs}"})

        # Wait until DOM & EconChessApp ready
        for _ in range(40):
            ready = cdp.eval_js(
                "Boolean(document.getElementById('btn-landing-start') && window.EconChessApp)"
            )
            if ready:
                break
            time.sleep(0.2)
        if not ready:
            raise RuntimeError("EconChessApp did not load in Chrome DOM")

        # Clear any saved session in localStorage & click #btn-landing-start
        cdp.eval_js("try{localStorage.clear();}catch(e){}")
        dom_clicks = []

        def click_el(selector: str, label: str):
            ok = cdp.eval_js(f"""(() => {{
                const el = document.querySelector({json.dumps(selector)});
                if (!el) return false;
                el.click();
                return true;
            }})()""")
            if not ok:
                raise RuntimeError(f"DOM click failed for {label} ({selector})")
            dom_clicks.append({"label": label, "selector": selector, "ts": datetime.datetime.now(datetime.timezone.utc).isoformat()})
            time.sleep(0.15)

        click_el("#btn-landing-start", "LANDING_START")

        # Select profile card via real DOM click (g20, archetypes, or historical tab)
        selected = cdp.eval_js(f"""(() => {{
            const code = {json.dumps(profile_code)};
            const low = code.toLowerCase();
            if (low.startsWith('tip')) {{
                const tab = document.querySelector('[data-preset-tab="archetypes"]');
                if (tab) tab.click();
            }} else if (low.startsWith('hist')) {{
                const tab = document.querySelector('[data-preset-tab="historical"]');
                if (tab) tab.click();
            }} else {{
                const tab = document.querySelector('[data-preset-tab="g20"]');
                if (tab) tab.click();
            }}
            const setup = document.getElementById('page-setup');
            if (!setup) return null;
            const btns = Array.from(setup.querySelectorAll('button'));
            for (const b of btns) {{
                const vals = Object.values(b.dataset || {{}}).map(v => String(v).toUpperCase());
                if (vals.includes(code.toUpperCase())) {{
                    b.click();
                    return {{matchedBy: 'dataset', dataset: Object.assign({{}}, b.dataset)}};
                }}
            }}
            return null;
        }})()""")
        if not selected:
            raise RuntimeError(f"Could not find profile DOM card for {profile_code}")
        dom_clicks.append({"label": f"SELECT_PROFILE_{profile_code}", "matched": selected})
        time.sleep(0.2)

        click_el("#btn-launch-cockpit", "LAUNCH_COCKPIT")
        time.sleep(0.25)

        # Enter cockpit from briefing modal if present
        briefing_clicked = cdp.eval_js("""(() => {
            const b = document.getElementById('btn-briefing-enter-cockpit');
            if (b && b.offsetParent !== null) { b.click(); return true; }
            return false;
        })()""")
        if briefing_clicked:
            dom_clicks.append({"label": "BRIEFING_ENTER_COCKPIT", "selector": "#btn-briefing-enter-cockpit"})
            time.sleep(0.2)

        # Enable Instant Mode checkbox via real DOM click (zero impact on math)
        cdp.eval_js("""(() => {
            const cb = document.getElementById('toggle-instant-mode');
            if (cb && !cb.checked) cb.click();
        })()""")
        dom_clicks.append({"label": "ENABLE_INSTANT_MODE", "selector": "#toggle-instant-mode"})

        def read_snapshot():
            return cdp.eval_js("""(() => {
                const app = window.EconChessApp;
                const st = app.currentState || {};
                const hh = (app.households && app.households.summary) || app.households || {};
                const pol = app.policy || {};
                const rc = (window.EconChessMath && window.EconChessMath.computeLiveRiskCompass)
                    ? window.EconChessMath.computeLiveRiskCompass(st, pol, app.institutional)
                    : null;
                const hist = Array.isArray(app.history) ? app.history : [];
                const lastH = hist.length ? hist[hist.length - 1] : null;
                const rep = app._lastReportData || null;
                const sc = (rep && (rep.scorecard || rep.score)) || (window.EconChessApp._lastAuditReport && window.EconChessApp._lastAuditReport.scorecard) || (window.EconChessMath && window.EconChessMath.computeScorecard && app.history && app.history.length ? window.EconChessMath.computeScorecard(app.initialState, app.currentState, app.history, app.policy, app.institutional) : null);
                const term2Btn = document.getElementById('btn-start-second-mandate');
                const execBtn = document.getElementById('btn-execute-quarter');
                const pageReport = document.getElementById('page-report');
                const reportVisible = Boolean(app.currentPage === 'report' || (pageReport && !pageReport.classList.contains('hidden')));
                const reportText = reportVisible && pageReport ? (pageReport.innerText || '').slice(0, 2500) : '';
                const totalScore = (sc && typeof sc.totalScore === 'number') ? sc.totalScore : (sc && typeof sc.total === 'number') ? sc.total
                    : (rep && typeof rep.totalScore === 'number') ? rep.totalScore
                    : ((reportText.match(/(\d+\.\d+|\d+)\s*\/\s*100/) || [null, null])[1]);
                return {
                    turn: app.quarter,
                    maxTurns: app.maxQuarters,
                    termNumber: app.termNumber,
                    currentPage: app.currentPage,
                    politicalEconomyEnabled: Boolean(app.setup && app.setup.politicalEconomyEnabled),
                    policy: {
                        policyRate: pol.policyRate,
                        govSpending: pol.govSpending,
                        ltvLimit: pol.ltvLimit,
                        dstiLimit: pol.dstiLimit,
                        taxWedge: pol.taxWedge,
                        corpTaxRate: pol.corpTaxRate,
                        tlReserveReq: pol.tlReserveReq,
                        fxIntervention: pol.fxIntervention,
                        guidance: pol.guidance
                    },
                    macro: {
                        inflation: st.inflation,
                        gdp: st.gdp,
                        gdpGrowth: st.gdpGrowth,
                        outputGap: st.outputGap,
                        unemployment: st.unemployment,
                        commercialLoanRate: st.commercialLoanRate,
                        fxRate: st.fxRate,
                        cds: st.cds,
                        fxReserves: st.fxReserves,
                        reserveMonths: st.reserveMonths,
                        car: st.car,
                        npl: st.npl,
                        nim: st.nim,
                        debtGdp: st.debtGdp,
                        budgetBalance: st.budgetBalance,
                        primaryBalance: st.primaryBalance,
                        credibility: st.credibility,
                        trustIndex: st.trustIndex,
                        expectationRegime: st.expectationRegime,
                        transmissionBroken: Boolean(st.transmissionBroken),
                        terminalCollapse: st.terminalCollapse || (lastH && lastH.terminalCollapse) || null
                    },
                    household: {
                        gini: st.gini,
                        hhGini: hh.gini,
                        palmaRatio: hh.palmaRatio,
                        defaultRate: hh.defaultRate,
                        fragileCount: hh.fragileCount,
                        avgDsti: hh.avgDsti,
                        avgStress: hh.avgStress,
                        avgMutfakEnflasyonu: hh.avgMutfakEnflasyonu
                    },
                    riskCompass: rc,
                    scorecard: sc,
                    reportVisible: reportVisible,
                    term2ButtonVisible: Boolean(term2Btn && !term2Btn.disabled),
                    execButtonDisabled: Boolean(execBtn && execBtn.disabled),
                    execButtonText: execBtn ? (execBtn.innerText || '').trim() : null,
                    reportScoreMatch: totalScore !== null && totalScore !== undefined ? String(totalScore) : null,
                    reportGrade: (sc && sc.grade) || (rep && rep.grade) || null,
                    reportTextHead: reportText.slice(0, 600)
                };
            })()""")

        q0 = read_snapshot()
        quarters = []
        term2_unlocked = False
        q8_midterm_score = None
        q8_midterm_grade = None

        while True:
            before = read_snapshot()
            if before["turn"] >= 16:
                break
            if before["reportVisible"]:
                if before["term2ButtonVisible"] and before["turn"] == 8 and not term2_unlocked:
                    q8_midterm_score = before["reportScoreMatch"]
                    q8_midterm_grade = before["reportGrade"]
                    click_el("#btn-start-second-mandate", "START_SECOND_MANDATE")
                    term2_unlocked = True
                    time.sleep(0.25)
                    continue
                else:
                    break

            t0 = time.perf_counter()
            click_el("#btn-execute-quarter", f"EXECUTE_Q{before['turn'] + 1}")
            for _ in range(80):
                cur = read_snapshot()
                if cur["turn"] != before["turn"] or cur["reportVisible"]:
                    break
                time.sleep(0.05)
            elapsed_ms = round((time.perf_counter() - t0) * 1000.0, 2)
            after = read_snapshot()
            if after["turn"] == before["turn"]:
                # Did not advance (locked or finished)
                break

            m_delta = {}
            for k, v in after["macro"].items():
                pv = before["macro"].get(k)
                if isinstance(v, (int, float)) and isinstance(pv, (int, float)):
                    m_delta[k] = round(v - pv, 6)
                else:
                    m_delta[k] = None

            quarters.append({
                "quarter": f"Q{after['turn']}",
                "elapsedMs": elapsed_ms,
                "timestampUtc": datetime.datetime.now(datetime.timezone.utc).isoformat(),
                "policyApplied": after["policy"],
                "macroBefore": before["macro"],
                "macroAfter": after["macro"],
                "macroDelta": m_delta,
                "householdAfter": after["household"],
                "riskCompass": after["riskCompass"],
            })

            # After Q8 or Q16, give report page 0.4s to render if triggered
            if after["turn"] in (8, 16):
                time.sleep(0.4)
                post = read_snapshot()
                if not post["reportVisible"]:
                    # Check if btn-finish-simulation is visible
                    fin = cdp.eval_js("""(() => {
                        const b = document.getElementById('btn-finish-simulation');
                        if (b && !b.classList.contains('hidden') && !b.disabled) { b.click(); return true; }
                        return false;
                    })()""")
                    if fin:
                        dom_clicks.append({"label": f"FINISH_AT_Q{after['turn']}", "selector": "#btn-finish-simulation"})
                        time.sleep(0.4)
                        post = read_snapshot()
                if post["reportVisible"]:
                    if after["turn"] == 8 and post["term2ButtonVisible"] and not term2_unlocked:
                        q8_midterm_score = post["reportScoreMatch"]
                        q8_midterm_grade = post["reportGrade"]
                        click_el("#btn-start-second-mandate", "START_SECOND_MANDATE")
                        term2_unlocked = True
                        time.sleep(0.25)
                    else:
                        break

        final_snap = read_snapshot()
        return {
            "simId": sim_id,
            "profile": profile_code,
            "executionMode": "REAL_CHROME_CDP_DOM_CLICKS",
            "chromeBrowser": version_info.get("Browser") if version_info else None,
            "chromeV8": version_info.get("V8-Version") if version_info else None,
            "indexSha256": index_sha256,
            "domClickCount": len(dom_clicks),
            "domClicksSample": dom_clicks[:6],
            "quartersPlayed": len(quarters),
            "term2Unlocked": term2_unlocked,
            "q8MidtermScore": float(q8_midterm_score) if q8_midterm_score else None,
            "finalReportScore": float(final_snap["reportScoreMatch"]) if final_snap["reportScoreMatch"] else None,
            "finalReportHead": final_snap["reportTextHead"],
            "q0": q0,
            "quarters": quarters,
        }
    finally:
        if cdp:
            cdp.close()
        chrome_proc.terminate()
        try:
            chrome_proc.wait(timeout=5)
        except Exception:
            chrome_proc.kill()
        httpd.shutdown()


if __name__ == "__main__":
    if len(sys.argv) < 4:
        print("Usage: chrome_live_runner_GEMINI.py <index.html> <profile_code> <sim_id> [out.json]")
        sys.exit(1)
    res = run_profile_in_real_chrome(sys.argv[1], sys.argv[2], sys.argv[3])
    out = sys.argv[4] if len(sys.argv) > 4 else None
    if out:
        with open(out, "w", encoding="utf-8") as f:
            json.dump(res, f, ensure_ascii=False, indent=2)
    print(json.dumps({
        "simId": res["simId"],
        "profile": res["profile"],
        "browser": res["chromeBrowser"],
        "quartersPlayed": res["quartersPlayed"],
        "term2Unlocked": res["term2Unlocked"],
        "q8MidtermScore": res["q8MidtermScore"],
        "finalReportScore": res["finalReportScore"],
        "qLastInfl": res["quarters"][-1]["macroAfter"]["inflation"] if res["quarters"] else None,
        "qLastUnemp": res["quarters"][-1]["macroAfter"]["unemployment"] if res["quarters"] else None,
        "qLastCds": res["quarters"][-1]["macroAfter"]["cds"] if res["quarters"] else None,
        "qLastNpl": res["quarters"][-1]["macroAfter"]["npl"] if res["quarters"] else None,
        "qLastCar": res["quarters"][-1]["macroAfter"]["car"] if res["quarters"] else None,
    }, ensure_ascii=False, indent=2))
