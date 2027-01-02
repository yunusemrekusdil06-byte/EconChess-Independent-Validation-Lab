import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';

if (!process.env.PERCY_TOKEN) {
  console.log('[SKIP] PERCY_TOKEN not set; skipping visual snapshots.');
  process.exit(0);
}

const { chromium } = await import('playwright');
const { default: percySnapshot } = await import('@percy/playwright');

const STATIC_ROOT = path.join(process.cwd(), 'econchess');
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.json': 'application/json; charset=utf-8',
};

const server = http.createServer((req, res) => {
  const reqPath = (req.url || '/').split('?')[0];
  const filePath = path.join(STATIC_ROOT, reqPath === '/' ? 'index.html' : reqPath);
  if (!filePath.startsWith(STATIC_ROOT) || !fs.existsSync(filePath)) {
    res.writeHead(404);
    return res.end('Not found');
  }
  const ext = path.extname(filePath);
  res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
  fs.createReadStream(filePath).pipe(res);
});

const WIDTHS = [390, 1440];

await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const { port } = server.address();
const baseUrl = `http://127.0.0.1:${port}/`;

let browser;
try {
  browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  await page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(350);
  await percySnapshot(page, 'Splash & Logo Arc — TR Dark', { widths: WIDTHS });

  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(1200);
  await percySnapshot(page, 'Landing — TR Dark', { widths: WIDTHS });

  await page.click('#btn-quick-theme-toggle');
  await page.waitForTimeout(200);
  await percySnapshot(page, 'Landing — TR Light', { widths: WIDTHS });

  await page.click('#lang-btn-en');
  await page.waitForTimeout(200);
  await percySnapshot(page, 'Landing — EN Light', { widths: WIDTHS });

  await page.click('#btn-quick-theme-toggle');
  await page.waitForTimeout(200);
  await percySnapshot(page, 'Landing — EN Dark', { widths: WIDTHS });
} finally {
  if (browser) await browser.close();
  server.close();
}
