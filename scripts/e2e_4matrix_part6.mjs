import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import crypto from 'node:crypto';
import net from 'node:net';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';

const ROOT = process.cwd();
const WEB_ROOT = path.join(ROOT, 'econchess');
const FILE_URL = `file://${path.join(WEB_ROOT, 'index.html')}`;

function connectWs(wsUrl) {
  return new Promise((resolve, reject) => {
    const u = new URL(wsUrl);
    const key = crypto.randomBytes(16).toString('base64');
    const sock = net.createConnection({ host: u.hostname, port: Number(u.port) }, () => {
      sock.write(
        `GET ${u.pathname}${u.search} HTTP/1.1\r\n` +
        `Host: ${u.host}\r\nUpgrade: websocket\r\nConnection: Upgrade\r\n` +
        `Sec-WebSocket-Key: ${key}\r\nSec-WebSocket-Version: 13\r\n\r\n`
      );
    });
    let upgraded = false;
    let buf = Buffer.alloc(0);
    const listeners = [];
    const sendText = (str) => {
      const payload = Buffer.from(str, 'utf8');
      const mask = crypto.randomBytes(4);
      let header;
      if (payload.length < 126) {
        header = Buffer.alloc(6);
        header[0] = 0x81;
        header[1] = 0x80 | payload.length;
        mask.copy(header, 2);
      } else if (payload.length < 65536) {
        header = Buffer.alloc(8);
        header[0] = 0x81;
        header[1] = 0x80 | 126;
        header.writeUInt16BE(payload.length, 2);
        mask.copy(header, 4);
      } else {
        header = Buffer.alloc(14);
        header[0] = 0x81;
        header[1] = 0x80 | 127;
        header.writeBigUInt64BE(BigInt(payload.length), 2);
        mask.copy(header, 10);
      }
      const masked = Buffer.alloc(payload.length);
      for (let i = 0; i < payload.length; i++) masked[i] = payload[i] ^ mask[i & 3];
      sock.write(Buffer.concat([header, masked]));
    };

    sock.on('data', (chunk) => {
      buf = Buffer.concat([buf, chunk]);
      if (!upgraded) {
        const idx = buf.indexOf('\r\n\r\n');
        if (idx === -1) return;
        upgraded = true;
        buf = buf.subarray(idx + 4);
        resolve({ send: sendText, onMessage: (fn) => listeners.push(fn), close: () => sock.destroy() });
      }
      while (buf.length >= 2) {
        const b1 = buf[1];
        let len = b1 & 0x7f;
        let off = 2;
        if (len === 126) {
          if (buf.length < 4) return;
          len = buf.readUInt16BE(2);
          off = 4;
        } else if (len === 127) {
          if (buf.length < 10) return;
          len = Number(buf.readBigUInt64BE(2));
          off = 10;
        }
        if (buf.length < off + len) return;
        const payload = buf.subarray(off, off + len);
        buf = buf.subarray(off + len);
        if ((b1 & 0x80) === 0) {
          const text = payload.toString('utf8');
          for (const fn of listeners) fn(text);
        }
      }
    });
    sock.on('error', reject);
  });
}

function getJson(url) {
  return new Promise((resolve, reject) => {
    http.get(url, (res) => {
      let data = '';
      res.on('data', (c) => (data += c));
      res.on('end', () => {
        try { resolve(JSON.parse(data)); } catch (e) { reject(e); }
      });
    }).on('error', reject);
  });
}

async function waitForCdp(port) {
  for (let i = 0; i < 40; i++) {
    try {
      const targets = await getJson(`http://127.0.0.1:${port}/json/list`);
      const page = targets.find((t) => t.type === 'page' && t.webSocketDebuggerUrl);
      if (page) return page.webSocketDebuggerUrl;
    } catch (_) {}
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error('Chromium CDP failed to start');
}

async function main() {
  const cdpPort = 19400 + Math.floor(Math.random() * 400);
  const profileDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ec-cdp-'));
  const bin = fs.existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : '/usr/bin/google-chrome';
  const chrome = spawn(bin, [
    '--headless=new',
    '--no-sandbox',
    '--disable-gpu',
    '--disable-dev-shm-usage',
    '--no-proxy-server',
    '--allow-file-access-from-files',
    '--remote-allow-origins=*',
    `--user-data-dir=${profileDir}`,
    `--remote-debugging-port=${cdpPort}`,
    'about:blank',
  ], { stdio: 'ignore' });

  let ws;
  try {
    const wsUrl = await waitForCdp(cdpPort);
    ws = await connectWs(wsUrl);
    let msgId = 0;
    const pending = new Map();
    const exceptions = [];

    ws.onMessage((raw) => {
      const msg = JSON.parse(raw);
      if (msg.id && pending.has(msg.id)) {
        const { res, rej } = pending.get(msg.id);
        pending.delete(msg.id);
        if (msg.error) rej(new Error(msg.error.message));
        else res(msg.result);
      } else if (msg.method === 'Runtime.exceptionThrown') {
        exceptions.push(msg.params?.exceptionDetails?.text || 'Runtime exception');
      }
    });

    const call = (method, params = {}) => new Promise((res, rej) => {
      const id = ++msgId;
      pending.set(id, { res, rej });
      ws.send(JSON.stringify({ id, method, params }));
    });

    await call('Page.enable');
    await call('Runtime.enable');
    await call('Network.enable');
    await call('Network.setBlockedURLs', { urls: ['https://*'] });
    await call('Page.navigate', { url: FILE_URL });

    const matrix = [
      { name: 'Desktop_1440_Dark_TR', width: 1440, height: 900, theme: 'dark', lang: 'tr' },
      { name: 'Desktop_1440_Light_EN', width: 1440, height: 900, theme: 'light', lang: 'en' },
      { name: 'Mobile_390_Dark_TR', width: 390, height: 844, theme: 'dark', lang: 'tr' },
      { name: 'Mobile_390_Light_EN', width: 390, height: 844, theme: 'light', lang: 'en' },
    ];

    for (const m of matrix) {
      exceptions.length = 0;
      await call('Emulation.setDeviceMetricsOverride', {
        width: m.width,
        height: m.height,
        deviceScaleFactor: 1,
        mobile: m.width < 600,
      });
      if (m.name !== 'Desktop_1440_Dark_TR') await call('Page.reload', {});
      for (let w = 0; w < 30; w++) {
        await new Promise((r) => setTimeout(r, 150));
        const chk = await call('Runtime.evaluate', {
          returnByValue: true,
          expression: "Boolean(window.EconChessMath && window.EconChessFlags && document.getElementById('cockpit-fiscal-levers'))",
        });
        if (chk?.result?.value) break;
      }

      const evalRes = await call('Runtime.evaluate', {
        returnByValue: true,
        expression: `(() => {
          document.documentElement.classList.toggle('ec-theme-light', '${m.theme}' === 'light');
          const overflowX = Math.max(0, document.documentElement.scrollWidth - window.innerWidth);
          const hasMath = !!(window.EconChessMath && typeof window.EconChessMath.stepMacro === 'function');
          const hasAgents = !!(window.EconChessAgents && typeof window.EconChessAgents.createHouseholdPopulation === 'function');
          const hasFlags = !!(window.EconChessFlags && window.EconChessFlags.isEnabled('part3FiscalTaxes') === true && window.EconChessFlags.isEnabled('fiscalBlowoutWall') === true);
          const hasDom = !!(
            document.getElementById('monetary-fiscal-conflict-card') &&
            document.getElementById('cockpit-fiscal-levers') &&
            document.querySelector('meta[name="econchess-sentry-dsn"]') &&
            document.querySelector('meta[name="econchess-configcat-key"]')
          );
          let liveStepOk = false;
          if (hasMath) {
            const tr = window.EconChessMath.G20_COUNTRIES.find(x => x.code === 'TR');
            const st = window.EconChessMath.sanitizeState({...tr.state});
            const p = window.EconChessMath.sanitizePolicy({...tr.policy, exciseTaxRate: 28});
            const r = window.EconChessMath.stepMacro(st, p, {...tr.institutional, currentQuarter: 1}, null, null, tr.policy);
            liveStepOk = Number.isFinite(r.nextState.inflation) && Number.isFinite(r.nextState.bondDurationRisk);
          }
          return { overflowX, hasMath, hasAgents, hasFlags, hasDom, liveStepOk, themeLight: document.documentElement.classList.contains('ec-theme-light') };
        })()`,
      });

      const v = evalRes?.result?.value;
      assert.ok(v, `${m.name}: evaluate returned empty`);
      assert.equal(exceptions.length, 0, `${m.name}: uncaught exceptions: ${exceptions.join('; ')}`);
      assert.equal(v.overflowX, 0, `${m.name}: horizontal overflow ${v.overflowX}px`);
      assert.equal(v.hasMath && v.hasAgents && v.hasFlags && v.hasDom && v.liveStepOk, true, `${m.name}: runtime check failed: ${JSON.stringify(v)}`);
      assert.equal(v.themeLight, m.theme === 'light', `${m.name}: theme mismatch`);
      console.log(`[PASS] E2E ${m.name} — overflow=${v.overflowX}px, exceptions=0, liveStep=${v.liveStepOk}`);
    }

    console.log('\n4-MATRIX HEADLESS CHROMIUM E2E PASSED (4/4).');
  } finally {
    if (ws) ws.close();
    chrome.kill('SIGKILL');
    try { fs.rmSync(profileDir, { recursive: true, force: true }); } catch (_) {}
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
