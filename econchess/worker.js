
// =========================================================================
// FAZ 4 (v1.3): AI Reasoning / English Chain-of-Thought Leak Sanitizer
// =========================================================================
function sanitizeAiReply(raw, wantTr) {
  if (!raw || typeof raw !== 'string') return '';
  let txt = raw
    .replace(/<think>[\s\S]*?<\/think>/gi, '')
    .replace(/<reasoning>[\s\S]*?<\/reasoning>/gi, '')
    .trim();
  // Strip leaked "Thinking Process:" / "Analyze the Request:" blocks
  if (/^(?:Thinking Process|Thought Process|Chain of Thought|Reasoning|Internal Analysis|Let's analyze|1\.\s*Analyze the Request)/i.test(txt)) {
    // Try to salvage final Turkish/clean section after a clear separator or last numbered/final block
    const markers = [
      /(?:^|\n)(?:Final (?:Response|Answer|Output)|Output|Turkish (?:Response|Output)|Sonuç|Yanıt)\s*[:\-]\s*([\s\S]+)$/i,
      /(?:^|\n)###\s*([\s\S]+)$/
    ];
    let salvaged = '';
    for (const re of markers) {
      const m = txt.match(re);
      if (m && m[1] && m[1].trim().length > 40) { salvaged = m[1].trim(); break; }
    }
    txt = salvaged;
  }
  if (!txt) return '';
  if (wantTr) {
    // Reject obvious English chain-of-thought leaks in Turkish mode
    const enMetaHits = (txt.match(/\b(Analyze the Request|Thinking Process|Constraint|Strict Turkish|Data Analysis|Let's carefully|Output must be|The user asks|Tone:|Format:|Drafting|Step 1:)\b/gi) || []).length;
    const trChars = (txt.match(/[çğıöşüÇĞİÖŞÜ]/g) || []).length;
    if (enMetaHits >= 2 || (txt.length > 80 && trChars === 0 && (txt.match(/\b(the|and|with|that|from|should|must|this|which|because)\b/gi) || []).length >= 5)) {
      return '';
    }
  }
  // v1.6.7 (EC-BUG-202): Scrub raw LaTeX delimiters/macros into clean readable text
  txt = txt
    .replace(/\\(?:text|mathrm|textbf|operatorname)\{([^{}]*)\}/g, '$1')
    .replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '($1 / $2)')
    .replace(/\\approx/g, '≈')
    .replace(/\\times/g, '×')
    .replace(/\\cdot/g, '·')
    .replace(/\\pm/g, '±')
    .replace(/\\leq?/g, '≤')
    .replace(/\\geq?/g, '≥')
    .replace(/\\neq/g, '≠')
    .replace(/\\Delta/g, 'Δ')
    .replace(/\\pi/g, 'π')
    .replace(/\\%/g, '%')
    .replace(/\\\[|\\\]|\\\(|\\\)/g, '')
    .replace(/\$\$/g, '')
    .replace(/[ \t]{2,}/g, ' ');
  // v1.6.9: Guard against upstream model identity leaks
  if (wantTr) {
    txt = txt.replace(/OpenAI\s+tarafından\s+geliştirilen/gi, 'EconChess için geliştirilen');
    txt = txt.replace(/Google\s+tarafından\s+geliştirilen/gi, 'EconChess için geliştirilen');
    txt = txt.replace(/Meta\s+tarafından\s+geliştirilen/gi, 'EconChess için geliştirilen');
  }
  return txt.trim();
}

// v1.6.7 (EC-BUG-201): Short-TTL in-isolate provider cooldown map (avoids repeated 429/5xx collisions)
const _providerCooldowns = new Map();
function isProviderCooledDown(name) {
  const until = _providerCooldowns.get(name) || 0;
  if (until > Date.now()) return true;
  if (until) _providerCooldowns.delete(name);
  return false;
}
function markProviderCooldown(name, ms) {
  if (name) _providerCooldowns.set(name, Date.now() + (ms || 45000));
}

// =========================================================================
// FAZ 10 (v1.3): Real Google OAuth 2.0 on Cloudflare Edge (Signed Cookie)
// =========================================================================
function b64urlEncode(bytes) {
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function b64urlDecode(str) {
  const pad = str.length % 4 === 0 ? '' : '='.repeat(4 - (str.length % 4));
  const bin = atob(str.replace(/-/g, '+').replace(/_/g, '/') + pad);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
async function signSessionCookie(payloadObj, secret) {
  const enc = new TextEncoder();
  const dataStr = b64urlEncode(enc.encode(JSON.stringify(payloadObj)));
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sigBuf = await crypto.subtle.sign('HMAC', key, enc.encode(dataStr));
  return dataStr + '.' + b64urlEncode(new Uint8Array(sigBuf));
}
async function verifySessionCookie(token, secret) {
  if (!token || !secret || token.indexOf('.') === -1) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify']);
  const ok = await crypto.subtle.verify('HMAC', key, b64urlDecode(parts[1]), enc.encode(parts[0]));
  if (!ok) return null;
  const obj = JSON.parse(new TextDecoder().decode(b64urlDecode(parts[0])));
  if (obj && obj.exp && Date.now() > obj.exp) return null;
  return obj;
}
function getCookieVal(request, name) {
  const raw = request.headers.get('Cookie') || '';
  const parts = raw.split(';');
  for (const p of parts) {
    const idx = p.indexOf('=');
    if (idx === -1) continue;
    if (p.slice(0, idx).trim() === name) return decodeURIComponent(p.slice(idx + 1).trim());
  }
  return '';
}

// EconChess Platform v1.0 - Cloudflare Pages Secure Server-Side Proxy (_worker.js)
// Supports Cloudflare Pages encrypted Environment Variables/Secrets (env.*) AND optional client headers.
// Zero hardcoded secrets. Strict allowlist: Groq, OpenRouter, NVIDIA NIM, FRED, ElevenLabs, Cartesia, Frankfurter ECB, World Bank.

async function fetchWithTimeout(targetUrl, options, timeoutMs) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    return await fetch(targetUrl, Object.assign({}, options, { signal: ctrl.signal }));
  } finally {
    clearTimeout(timer);
  }
}

// =========================================================================
// LIVE WEB SEARCH & STRUCTURED MARKET DATA ENGINE (v1.6.1)
// - Parallel TCMB XML + Frankfurter + Yahoo Finance (Gold/Brent/BIST) + FRED
// - Parallel Gemini Google Search Grounding (thinkingBudget: 0)
// - Keyword-Extracted Dual News RSS (Google News + Bing News)
// - Hard Anti-Hallucination Gate + 11.5s Global Wall-Clock Budget
// =========================================================================
function normalizeTrAscii(str) {
  return String(str || '')
    .replace(/İ/g, 'i').replace(/I/g, 'i').replace(/ı/g, 'i')
    .replace(/Ş/g, 's').replace(/ş/g, 's')
    .replace(/Ğ/g, 'g').replace(/ğ/g, 'g')
    .replace(/Ü/g, 'u').replace(/ü/g, 'u')
    .replace(/Ö/g, 'o').replace(/ö/g, 'o')
    .replace(/Ç/g, 'c').replace(/ç/g, 'c')
    .toLowerCase()
    .trim();
}

function needsLiveWebSearch(userText) {
  const q = normalizeTrAscii(userText);
  if (!q) return false;
  const pureSim = /(econchess|gokboru|2 ceyreklik|aktarim gecikme|ajan guven|1\.?000 hane|12 toplumsal|2\.?\s*politika donemi|sozlu yonlendirme|sahin|guvercin|simulasyon|simule|ne olurdu|what if|su anki faiz durusum|hanehalki stresi|ayrintili rapor|politika kol|kaydirici|kobi kredi|gumruk tarifesini yukseltmenin)/i.test(q);
  if (pureSim) return false;
  // Conceptual analytical questions ("nasıl etkilenir", "fark ne olur", "ödünleşim") stay on fast analytical LLM unless explicitly asking for a live figure/date
  const isConceptual = /(nasil etkilenir|nasil etkiler|fark ne olur|odunlesim|mekanizma|neden artar|neden duser|teorik|how does .* affect)/i.test(q);
  const asksExplicitLive = /(202[4-9]|203\d|bugun|suan|su an|guncel|kac\s*(tl|dolar|puan|yuzde|oldu)|ne\s*kadar|son\s*(toplanti|karar|aciklanan|hafta|5\s*is\s*gunu)|resmi\s*(dolar|euro|kur))/i.test(q);
  if (isConceptual && !asksExplicitLive) return false;
  return /(202[4-9]|203\d|guncel|bugun|suan|su an|simdiki|son\s*(durum|veri|karar|haber|aciklama|enflasyon|faiz|rezerv|hafta|toplanti|5\s*is\s*gunu)|yeni\s*(yil|asgari|faiz|vergi|zam)|asgari\s*ucret|minimum\s*wage|emekli|memur\s*zam|maas|tuik|tcmb|merkez\s*bank|mb\s*rezerv|brut.*rezerv|net.*rezerv|fed|ecb|boe|boj|imf|oecd|dolar|euro|sterlin|altin|gram|ons|brent|petrol|bist|borsa|bitcoin|kripto|kur\s*kac|faiz\s*kac|enflasyon\s*kac|kac\s*tl|kac\s*oldu|ne\s*kadar|aciklandi|haber|gelisme|piyasa|kredi\s*notu|moody|fitch|s&p|cds|cari\s*acik|butce|vergi|kira|inflation|interest\s*rate|reserve|latest|today|current|news|forecast|cpi|gdp)/i.test(q);
}

function extractSearchKeywords(userText) {
  const q = normalizeTrAscii(userText);
  if (/2027.*asgari|asgari.*2027/.test(q)) return '2027 asgari ucret net brut TL';
  if (/asgari\s*ucret|minimum\s*wage/.test(q)) return 'Turkiye asgari ucret net TL 2026 2027';
  if (/(tcmb|merkez|mb).*(rezerv)|rezerv.*(brut|net)/.test(q)) return 'TCMB brut net rezerv milyar dolar son';
  if (/(tcmb|merkez).*(faiz|ppk)|politika\s*faizi/.test(q)) return 'TCMB PPK politika faizi karari yuzde';
  if (/tuik|tufe|enflasyon/.test(q)) return 'TUIK TUFE yillik aylik enflasyon orani son';
  if (/cds|risk\s*primi/.test(q)) return 'Turkiye 5 yillik CDS risk primi baz puan';
  if (/fed|abd\s*merkez/.test(q)) return 'Fed faiz karari son toplanti yuzde';
  if (/ecb|avrupa\s*merkez/.test(q)) return 'Avrupa Merkez Bankasi ECB politika faizi';
  if (/bist\s*100|borsa\s*istanbul/.test(q)) return 'BIST 100 endeksi son durum haftalik';
  if (/brent|petrol/.test(q)) return 'Brent petrol fiyati dolar varil';
  if (/altin|gram|ons/.test(q)) return 'gram altin ons altin fiyati TL dolar';
  if (/dolar|euro|kur/.test(q)) return 'dolar TL euro TL kuru bugun';
  // Generic stopword strip to 5-6 high-signal keywords
  const stop = new Set(['ne', 'nedir', 'kac', 'oldu', 'durumda', 'kadar', 'seviyesinde', 'civarinda', 'seyrediyor', 'nasil', 'yapti', 'kararini', 'son', 'guncel', 'olarak', 'yaklasik', 'ile', 've', 'bir', 'bu', 'su', 'icin', 'mi', 'mu', 'mı', 'mü']);
  const tokens = String(userText || '').replace(/[^\p{L}\p{N}\s.%-]/gu, ' ').split(/\s+/).filter((t) => t.length > 1 && !stop.has(normalizeTrAscii(t)));
  return tokens.slice(0, 6).join(' ') || String(userText || '').slice(0, 80);
}

function buildLiveWebSystemPrompt(wantTr, hasVerifiedContext) {
  const todayIso = new Date().toISOString().slice(0, 10);
  if (wantTr) {
    return (
      'Sen Gökbörü AI\'sın; Yunus Emre Kuşdil tarafından geliştirilen EconChess makroekonomi platformunun başekonomisti ve danışmanısın. ' +
      'Bugünün tarihi: ' + todayIso + '. ' +
      'Kimliğin açıkça sorulmadıkça her cevabın başında kendini tanıtma; doğrudan soruyu net, akıcı ve somut rakamlarla yanıtla. ' +
      (hasVerifiedContext
        ? 'Aşağıdaki doğrulanmış canlı piyasa verilerini, resmi TCMB/FRED serilerini ve güncel arama sonuçlarını esas al; veride yer almayan bir alt kalem varsa tahmin yürütmek yerine bunu açıkça söyle. '
        : 'Güncel doğrulanmış arama sonuçlarına dayanarak rakam, tarih ve kaynak özetiyle yanıtla. ') +
      'Düz, doğal ve okunaklı Türkçe kullan; Markdown tablo ("|") veya yatay çizgi ("---") kullanma.'
    );
  }
  return (
    'You are Gökbörü AI, the Chief Economist assistant built by Yunus Emre Kuşdil for the EconChess macroeconomic platform. ' +
    'Today is ' + todayIso + '. ' +
    'Do not repeat your self-introduction unless explicitly asked who you are; answer the user directly with clear, verified figures. ' +
    (hasVerifiedContext
      ? 'Ground your reply strictly in the verified live market, official central-bank (TCMB EVDS / FRED), and web search context below; if a figure is missing, state that transparently. '
      : 'Use verified live search results with exact figures and dates. ') +
    'Use clean prose without Markdown pipe tables or "---" rules.'
  );
}

async function fetchTcmbEvdsLatest(seriesCode, apiKey, timeoutMs) {
  if (!apiKey || !seriesCode) return null;
  try {
    const end = new Date();
    const start = new Date(end.getTime() - 45 * 86400000);
    const fmt = (d) => String(d.getDate()).padStart(2, '0') + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + d.getFullYear();
    const url = 'https://evds3.tcmb.gov.tr/igmevdsms-dis/series=' + encodeURIComponent(seriesCode) +
      '&startDate=' + fmt(start) + '&endDate=' + fmt(end) + '&type=json';
    const resp = await fetchWithTimeout(url, {
      method: 'GET',
      headers: { 'key': String(apiKey).trim(), 'User-Agent': 'Mozilla/5.0 (compatible; EconChess-Gokboru/1.7)' }
    }, timeoutMs || 2500);
    if (!resp.ok) return null;
    const data = await resp.json();
    const items = Array.isArray(data && data.items) ? data.items : [];
    const keyName = seriesCode.replace(/\./g, '_');
    for (let i = items.length - 1; i >= 0; i--) {
      const rawVal = items[i] && items[i][keyName];
      const num = parseFloat(rawVal);
      if (Number.isFinite(num)) {
        return { series: seriesCode, value: num, date: items[i].Tarih || '' };
      }
    }
    return null;
  } catch (_) {
    return null;
  }
}

async function fetchTavilySearch(userText, apiKey, timeoutMs) {
  if (!apiKey || !userText) return '';
  try {
    const kw = extractSearchKeywords(userText);
    const resp = await fetchWithTimeout('https://api.tavily.com/search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'User-Agent': 'Mozilla/5.0 (compatible; EconChess-Gokboru/1.7)' },
      body: JSON.stringify({
        api_key: String(apiKey).trim(),
        query: kw,
        search_depth: 'basic',
        max_results: 3,
        include_answer: true
      })
    }, timeoutMs || 2800);
    if (!resp.ok) return '';
    const data = await resp.json();
    const parts = [];
    if (data && typeof data.answer === 'string' && data.answer.trim()) {
      parts.push('Tavily Özet: ' + data.answer.trim().slice(0, 500));
    }
    const results = Array.isArray(data && data.results) ? data.results.slice(0, 3) : [];
    for (const r of results) {
      if (r && (r.title || r.content)) {
        parts.push('- ' + String(r.title || '').slice(0, 120) + ': ' + String(r.content || '').replace(/\s+/g, ' ').trim().slice(0, 220));
      }
    }
    if (!parts.length) return '';
    return 'DOĞRULANMIŞ CANLI WEB ARAMA SONUÇLARI (Tavily):\n' + parts.join('\n');
  } catch (_) {
    return '';
  }
}

async function fetchTcmbTodayXml(timeoutMs) {
  try {
    const resp = await fetchWithTimeout('https://www.tcmb.gov.tr/kurlar/today.xml', {
      method: 'GET',
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; EconChess-Gokboru/1.6)' }
    }, timeoutMs || 2200);
    if (!resp.ok) return null;
    const xml = await resp.text();
    const dateMatch = xml.match(/Tarih="([^"]+)"/i);
    const extractCur = (code) => {
      const re = new RegExp('<Currency[^>]*CurrencyCode="' + code + '"[^>]*>([\\s\\S]*?)<\\/Currency>', 'i');
      const m = xml.match(re);
      if (!m) return null;
      const buy = (m[1].match(/<ForexBuying>([^<]+)<\/ForexBuying>/i) || [])[1];
      const sell = (m[1].match(/<ForexSelling>([^<]+)<\/ForexSelling>/i) || [])[1];
      const val = parseFloat(sell || buy || '');
      return Number.isFinite(val) ? { buy: parseFloat(buy || val), sell: val } : null;
    };
    const usd = extractCur('USD');
    const eur = extractCur('EUR');
    const gbp = extractCur('GBP');
    if (!usd && !eur) return null;
    return { source: 'TCMB Resmi Günlük Kur (today.xml)', date: dateMatch ? dateMatch[1] : new Date().toISOString().slice(0, 10), usd, eur, gbp };
  } catch (_) {
    return null;
  }
}

async function fetchFrankfurterFx(timeoutMs) {
  try {
    const [rUsd, rEur] = await Promise.all([
      fetchWithTimeout('https://api.frankfurter.app/latest?from=USD&to=TRY,EUR', { method: 'GET' }, timeoutMs || 2000),
      fetchWithTimeout('https://api.frankfurter.app/latest?from=EUR&to=TRY', { method: 'GET' }, timeoutMs || 2000)
    ]);
    const out = { source: 'ECB / Frankfurter FX', date: '' };
    if (rUsd && rUsd.ok) {
      const d = await rUsd.json();
      if (d && d.rates && d.rates.TRY) {
        out.usdTry = Number(d.rates.TRY);
        out.date = d.date || out.date;
      }
    }
    if (rEur && rEur.ok) {
      const d = await rEur.json();
      if (d && d.rates && d.rates.TRY) {
        out.eurTry = Number(d.rates.TRY);
        out.date = d.date || out.date;
      }
    }
    return (out.usdTry || out.eurTry) ? out : null;
  } catch (_) {
    return null;
  }
}

async function fetchYahooQuote(symbol, timeoutMs) {
  try {
    const url = 'https://query1.finance.yahoo.com/v8/finance/chart/' + encodeURIComponent(symbol) + '?interval=1d&range=5d';
    const resp = await fetchWithTimeout(url, {
      method: 'GET',
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
    }, timeoutMs || 2200);
    if (!resp.ok) return null;
    const data = await resp.json();
    const res = data && data.chart && data.chart.result && data.chart.result[0];
    if (!res || !res.meta) return null;
    const price = Number(res.meta.regularMarketPrice);
    const prev = Number(res.meta.chartPreviousClose || res.meta.previousClose);
    if (!Number.isFinite(price)) return null;
    const closes = (res.indicators && res.indicators.quote && res.indicators.quote[0] && res.indicators.quote[0].close || []).filter((x) => typeof x === 'number' && Number.isFinite(x));
    const firstClose = closes.length ? closes[0] : prev;
    const pct5d = (Number.isFinite(firstClose) && firstClose > 0) ? (((price - firstClose) / firstClose) * 100) : null;
    return {
      symbol,
      price,
      currency: res.meta.currency || '',
      pct5d: pct5d !== null ? Number(pct5d.toFixed(2)) : null,
      marketTime: res.meta.regularMarketTime ? new Date(res.meta.regularMarketTime * 1000).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10)
    };
  } catch (_) {
    return null;
  }
}

async function fetchFredLatest(seriesId, apiKey, timeoutMs) {
  if (!apiKey) return null;
  try {
    const params = new URLSearchParams({
      series_id: seriesId,
      api_key: String(apiKey).trim(),
      file_type: 'json',
      sort_order: 'desc',
      limit: '3'
    });
    const resp = await fetchWithTimeout('https://api.stlouisfed.org/fred/series/observations?' + params.toString(), { method: 'GET' }, timeoutMs || 2200);
    if (!resp.ok) return null;
    const data = await resp.json();
    const obs = (data && data.observations || []).find((o) => o && o.value && o.value !== '.');
    if (!obs) return null;
    return { seriesId, value: obs.value, date: obs.date };
  } catch (_) {
    return null;
  }
}

async function fetchStructuredMarketData(userText, env, timeoutMs) {
  const q = normalizeTrAscii(userText);
  const lines = [];
  const tasks = [];
  const cap = timeoutMs || 2600;

  const wantsFx = /(dolar|euro|sterlin|doviz|kur|tl\s*kuru|usd|eur|altin|gram)/.test(q);
  const wantsGold = /(altin|gram\s*altin|ons\s*altin|gold)/.test(q);
  const wantsBrent = /(brent|petrol|oil)/.test(q);
  const wantsBist = /(bist|borsa\s*istanbul|xu100)/.test(q);
  const wantsFed = /(fed|abd\s*merkez\s*bank|federal\s*reserve)/.test(q);
  const wantsEcb = /(ecb|avrupa\s*merkez\s*bank)/.test(q);
  const wantsTcmbRate = /(tcmb|merkez\s*bank|ppk|politika\s*faiz|aofm|fonlama)/.test(q);
  const wantsTcmbReserves = /(rezerv|brut\s*rezerv|tcmb\s*rezerv)/.test(q);

  let tcmbRes = null;
  let evdsUsd = null;
  let evdsEur = null;
  let evdsAofm = null;
  let evdsReserves = null;
  let frankRes = null;
  let goldRes = null;
  let usdTryY = null;
  let brentRes = null;
  let bistRes = null;
  let fedUpper = null;
  let fedLower = null;
  let ecbRate = null;

  if (wantsFx) {
    tasks.push(fetchTcmbTodayXml(cap).then((r) => { tcmbRes = r; }));
    tasks.push(fetchFrankfurterFx(cap).then((r) => { frankRes = r; }));
  }
  if (wantsGold) {
    tasks.push(fetchYahooQuote('GC=F', cap).then((r) => { goldRes = r; }));
    tasks.push(fetchYahooQuote('USDTRY=X', cap).then((r) => { usdTryY = r; }));
  }
  if (wantsBrent) {
    tasks.push(fetchYahooQuote('BZ=F', cap).then((r) => { brentRes = r; }));
  }
  if (wantsBist) {
    tasks.push(fetchYahooQuote('XU100.IS', cap).then((r) => { bistRes = r; }));
  }
  if (wantsFed && env && env.FRED_API_KEY) {
    tasks.push(fetchFredLatest('DFEDTARU', env.FRED_API_KEY, cap).then((r) => { fedUpper = r; }));
    tasks.push(fetchFredLatest('DFEDTARL', env.FRED_API_KEY, cap).then((r) => { fedLower = r; }));
  }
  if (wantsEcb && env && env.FRED_API_KEY) {
    tasks.push(fetchFredLatest('ECBDFR', env.FRED_API_KEY, cap).then((r) => { ecbRate = r; }));
  }
  if (env && env.TCMB_EVDS_API_KEY) {
    if (wantsFx) {
      tasks.push(fetchTcmbEvdsLatest('TP.DK.USD.S.YTL', env.TCMB_EVDS_API_KEY, cap).then((r) => { evdsUsd = r; }));
      tasks.push(fetchTcmbEvdsLatest('TP.DK.EUR.S.YTL', env.TCMB_EVDS_API_KEY, cap).then((r) => { evdsEur = r; }));
    }
    if (wantsTcmbRate) {
      tasks.push(fetchTcmbEvdsLatest('TP.APIFON4', env.TCMB_EVDS_API_KEY, cap).then((r) => { evdsAofm = r; }));
    }
    if (wantsTcmbReserves) {
      tasks.push(fetchTcmbEvdsLatest('TP.AB.TOPLAM', env.TCMB_EVDS_API_KEY, cap).then((r) => { evdsReserves = r; }));
    }
  }

  if (!tasks.length) return { text: '', hasExactData: false };
  await Promise.allSettled(tasks);

  const bestUsdTry = (tcmbRes && tcmbRes.usd && tcmbRes.usd.sell) || (usdTryY && usdTryY.price) || (frankRes && frankRes.usdTry) || null;
  const bestEurTry = (tcmbRes && tcmbRes.eur && tcmbRes.eur.sell) || (frankRes && frankRes.eurTry) || null;

  if (wantsFx && (bestUsdTry || bestEurTry)) {
    const fxSrc = tcmbRes ? (tcmbRes.source + ', Tarih: ' + tcmbRes.date) : (frankRes ? (frankRes.source + ', Tarih: ' + frankRes.date) : 'Canlı Piyasa');
    const parts = [];
    if (bestUsdTry) parts.push('USD/TRY: ' + bestUsdTry.toFixed(4) + ' TL');
    if (bestEurTry) parts.push('EUR/TRY: ' + bestEurTry.toFixed(4) + ' TL');
    if (tcmbRes && tcmbRes.gbp && tcmbRes.gbp.sell) parts.push('GBP/TRY: ' + tcmbRes.gbp.sell.toFixed(4) + ' TL');
    lines.push('- Döviz Kurları (' + fxSrc + '): ' + parts.join(' | '));
  }
  if (wantsGold && goldRes) {
    const onsUsd = goldRes.price;
    const gramTl = bestUsdTry ? ((onsUsd * bestUsdTry) / 31.1034768) : null;
    lines.push('- Altın Fiyatları (Yahoo Finance GC=F, Tarih: ' + goldRes.marketTime + '): Ons Altın = ' + onsUsd.toFixed(2) + ' USD/ons' + (gramTl ? (' | Hesaplanan Gram Altın = yaklaşık ' + gramTl.toFixed(0) + ' TL (USD/TRY=' + bestUsdTry.toFixed(2) + ')') : ''));
  }
  if (wantsBrent && brentRes) {
    lines.push('- Brent Petrol (Yahoo Finance BZ=F, Tarih: ' + brentRes.marketTime + '): ' + brentRes.price.toFixed(2) + ' USD/varil' + (brentRes.pct5d !== null ? (' (Son 5 iş günü değişim: ' + (brentRes.pct5d >= 0 ? '+' : '') + brentRes.pct5d + '%)') : ''));
  }
  if (wantsBist && bistRes) {
    lines.push('- BIST 100 Endeksi (Yahoo Finance XU100.IS, Tarih: ' + bistRes.marketTime + '): ' + bistRes.price.toFixed(2) + ' puan' + (bistRes.pct5d !== null ? (' (Son 5 iş günü değişim: ' + (bistRes.pct5d >= 0 ? '+' : '') + bistRes.pct5d + '%)') : ''));
  }
  if (wantsFed && (fedLower || fedUpper)) {
    const fDate = (fedUpper && fedUpper.date) || (fedLower && fedLower.date);
    const rng = (fedLower && fedUpper) ? ('%' + fedLower.value + ' – %' + fedUpper.value) : ('%' + (fedUpper || fedLower).value);
    lines.push('- ABD Merkez Bankası (Fed) Politika Faizi Hedef Aralığı (FRED Resmi Veri, Tarih: ' + fDate + '): ' + rng);
  }
  if (wantsEcb && ecbRate) {
    lines.push('- Avrupa Merkez Bankası (ECB) Mevduat Faizi (FRED ECBDFR, Tarih: ' + ecbRate.date + '): %' + ecbRate.value);
  }
  if (evdsUsd || evdsEur) {
    const eParts = [];
    if (evdsUsd) eParts.push('USD/TRY: ' + evdsUsd.value.toFixed(4) + ' TL (' + evdsUsd.date + ')');
    if (evdsEur) eParts.push('EUR/TRY: ' + evdsEur.value.toFixed(4) + ' TL (' + evdsEur.date + ')');
    lines.push('- TCMB EVDS3 Resmi Döviz Satış Kuru: ' + eParts.join(' | '));
  }
  if (evdsAofm) {
    lines.push('- TCMB Ağırlıklı Ortalama Fonlama Maliyeti (EVDS3 TP.APIFON4, Tarih: ' + evdsAofm.date + '): %' + evdsAofm.value.toFixed(2));
  }
  if (evdsReserves) {
    lines.push('- TCMB Toplam Brüt Rezervler (EVDS3 TP.AB.TOPLAM, Tarih: ' + evdsReserves.date + '): $' + (evdsReserves.value / 1000).toFixed(2) + ' Milyar');
  }

  if (!lines.length) return { text: '', hasExactData: false };
  return {
    text: 'DOĞRULANMIŞ CANLI PİYASA / RESMİ VERİLER (BUGÜN=' + new Date().toISOString().slice(0, 10) + '):\n' + lines.join('\n'),
    hasExactData: true
  };
}

async function fetchGeminiSearchSingle(apiKey, modelName, contents, sysText, temperature, maxTokens, timeoutMs, keyTag) {
  const endpoint = 'https://generativelanguage.googleapis.com/v1beta/models/' + modelName + ':generateContent?key=' + encodeURIComponent(String(apiKey).trim());
  const genCfg = {
    temperature: Math.min(0.25, temperature),
    maxOutputTokens: Math.min(1400, maxTokens)
  };
  if (modelName.indexOf('2.5') !== -1) {
    genCfg.thinkingConfig = { thinkingBudget: 0 };
  }
  const payload = {
    system_instruction: { parts: [{ text: sysText }] },
    contents: contents.slice(-2),
    tools: [{ google_search: {} }],
    generationConfig: genCfg
  };
  const resp = await fetchWithTimeout(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  }, timeoutMs || 5500);
  if (!resp.ok) {
    throw new Error(keyTag + ':' + modelName + ':HTTP_' + resp.status);
  }
  const data = await resp.json();
  const cand = data && data.candidates && data.candidates[0];
  const parts = cand && cand.content && Array.isArray(cand.content.parts) ? cand.content.parts : [];
  const txt = parts.map((p) => (p && typeof p.text === 'string' ? p.text : '')).join('').trim();
  if (!txt) throw new Error(keyTag + ':' + modelName + ':EMPTY');
  return { text: txt, provider: 'gemini-search-' + keyTag + '-' + modelName };
}

async function fetchGeminiWithSearchParallel(apiKeys, messages, wantTr, temperature, maxTokens, timeoutMs) {
  const contents = [];
  for (let i = 0; i < messages.length; i++) {
    const m = messages[i];
    if (!m || m.role === 'system' || typeof m.content !== 'string' || !m.content.trim()) continue;
    contents.push({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content.trim() }]
    });
  }
  if (!contents.length || !apiKeys.length) return { text: '', provider: '', diag: 'no_keys' };
  const sysText = buildLiveWebSystemPrompt(wantTr, false);
  const errors = [];

  // Single fast parallel wave across ALL Gemini keys on gemini-2.5-flash (thinkingBudget: 0, strict 3.8s cap)
  try {
    const winner = await Promise.any(apiKeys.map((k, idx) =>
      fetchGeminiSearchSingle(k, 'gemini-3.5-flash-lite', contents, sysText, temperature, maxTokens, Math.min(3800, timeoutMs), 'k' + (idx + 1))
        .catch((e) => { errors.push(String(e && e.message || e)); throw e; })
    ));
    if (winner && winner.text) return { text: winner.text, provider: winner.provider, diag: 'ok:' + winner.provider };
  } catch (_) {}

  return { text: '', provider: '', diag: errors.slice(0, 4).join('|') || 'search_failed' };
}

function parseRssItems(xml, maxItems) {
  const items = [];
  const itemRe = /<item>([\s\S]*?)<\/item>/gi;
  let m;
  while ((m = itemRe.exec(xml)) !== null && items.length < (maxItems || 6)) {
    const block = m[1];
    const tMatch = block.match(/<title>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>/i);
    const dMatch = block.match(/<pubDate>([\s\S]*?)<\/pubDate>/i);
    const descMatch = block.match(/<description>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/description>/i);
    if (tMatch && tMatch[1]) {
      const title = tMatch[1].replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/<[^>]+>/g, '').trim();
      const pub = dMatch && dMatch[1] ? dMatch[1].trim().slice(0, 16) : '';
      let desc = '';
      if (descMatch && descMatch[1]) {
        desc = descMatch[1].replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 180);
      }
      if (title) items.push('- [' + pub + '] ' + title + (desc && desc !== title ? (' — ' + desc) : ''));
    }
  }
  return items;
}

async function fetchLiveEconNewsRss(query, isTr, timeoutMs) {
  const kw = extractSearchKeywords(query);
  if (!kw) return '';
  const cap = timeoutMs || 2400;
  const gLang = isTr ? 'hl=tr&gl=TR&ceid=TR:tr' : 'hl=en-US&gl=US&ceid=US:en';
  const gUrl = 'https://news.google.com/rss/search?q=' + encodeURIComponent(kw) + '&' + gLang;
  const bUrl = 'https://www.bing.com/news/search?q=' + encodeURIComponent(kw) + '&format=rss' + (isTr ? '&setlang=tr-TR&cc=TR' : '&setlang=en-US&cc=US');

  const fetchOne = async (u) => {
    try {
      const resp = await fetchWithTimeout(u, {
        method: 'GET',
        headers: { 'User-Agent': 'Mozilla/5.0 (compatible; EconChess-Gokboru/1.6)' }
      }, cap);
      if (!resp.ok) return [];
      const xml = await resp.text();
      return parseRssItems(xml, 5);
    } catch (_) {
      return [];
    }
  };

  const [gItems, bItems] = await Promise.all([fetchOne(gUrl), fetchOne(bUrl)]);
  const seen = new Set();
  const merged = [];
  for (const line of gItems.concat(bItems)) {
    const key = normalizeTrAscii(line).slice(0, 60);
    if (!seen.has(key)) {
      seen.add(key);
      merged.push(line);
    }
    if (merged.length >= 7) break;
  }
  if (!merged.length) return '';
  return 'DOĞRULANMIŞ CANLI EKONOMİ HABER BAŞLIKLARI (Sorgu="' + kw + '", BUGÜN=' + new Date().toISOString().slice(0, 10) + '):\n' + merged.join('\n');
}

function isAllowedOriginHeader(reqOrigin, reqReferer) {
  const candidates = [];
  if (reqOrigin) candidates.push(String(reqOrigin).trim());
  if (reqReferer) {
    try { candidates.push(new URL(String(reqReferer).trim()).origin); } catch (_) {}
  }
  if (!candidates.length) return false;
  return candidates.some((orig) => {
    try {
      const u = new URL(orig);
      const h = u.hostname.toLowerCase();
      if (u.protocol === 'https:') {
        if (h === 'econchess.com.tr' || h === 'www.econchess.com.tr') return true;
        if (h === 'eonchess1.pages.dev' || h.endsWith('.eonchess1.pages.dev')) return true;
      }
      if (u.protocol === 'http:' && (h === 'localhost' || h === '127.0.0.1')) return true;
      return false;
    } catch (_) {
      return false;
    }
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === '/robots.txt' && (request.method === 'GET' || request.method === 'HEAD')) {
      return new Response('User-agent: *\nAllow: /\n', {
        status: 200,
        headers: {
          'Content-Type': 'text/plain; charset=utf-8',
          'Cache-Control': 'public, max-age=3600',
          'Access-Control-Allow-Origin': '*'
        }
      });
    }
    if (url.pathname === '/llms.txt' && (request.method === 'GET' || request.method === 'HEAD')) {
      return new Response('# EconChess — AI-Assisted Behavioral Macroeconomic Policy Simulator\nURL: https://econchess.com.tr\nDeveloper: Yunus Emre Kusdil (Dokuz Eylul University, Department of Economics)\nDOI: https://zenodo.org/records/22960310 (10.5281/zenodo.22960310)\n\n## Overview\nEconChess is a bilingual (Turkish/English) macroeconomic crisis and monetary/fiscal policy simulation laboratory.\n- 31-equation macroeconomic core (IS, Phillips Curve, UIP FX, Taylor Rule, CDS, debt dynamics, Okun, Laffer, Banking CAR/NPL, Live Yield Curve 3M-10Y).\n- 1,000 heterogeneous Monte Carlo households & 12 societal group profiles with Lorenz Curve / Gini inequality.\n- 2-quarter monetary policy transmission lag, 8-quarter Term 1 + 16-quarter Term 2 continuity.\n- Gokboru AI economic copilot & 3/5-page academic causal autopsy PDF reports.\n', {
        status: 200,
        headers: {
          'Content-Type': 'text/plain; charset=utf-8',
          'Cache-Control': 'public, max-age=3600',
          'Access-Control-Allow-Origin': '*'
        }
      });
    }

    if (request.method === 'OPTIONS' && url.pathname.startsWith('/api/')) {
      return new Response(null, {
        status: 204,
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, POST, PUT, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-API-Key, xi-api-key, Cartesia-Version'
        }
      });
    }

    // v1.8.0 Zero-Downtime Hybrid Bridge: if AI secrets are not yet copied to this Worker,
    // transparently bridge non-auth /api/* (chat, AI auditor, STT/TTS, FX/FRED/WorldBank) to eonchess1.pages.dev
    // while keeping /api/auth/* (Google OAuth 2.0) and /api/projects 100% native on econchess.com.tr.
    const hasLocalAiSecrets = !!(env && (env.GROQ_API_KEY || env.GEMINI_API_KEY || env.OPENROUTER_API_KEY || env.NVIDIA_API_KEY || env.NVIDIA_NIM_API_KEY));
    if (!hasLocalAiSecrets && url.pathname.startsWith('/api/') && !url.pathname.startsWith('/api/auth/') && !url.pathname.startsWith('/api/projects')) {
      const targetUrl = 'https://eonchess1.pages.dev' + url.pathname + url.search;
      const fwdHeaders = new Headers(request.headers);
      fwdHeaders.set('X-Forwarded-Host', url.host);
      fwdHeaders.set('X-Forwarded-Proto', url.protocol.replace(':', ''));
      const upstreamResp = await fetch(new Request(targetUrl, {
        method: request.method,
        headers: fwdHeaders,
        body: (request.method === 'GET' || request.method === 'HEAD') ? undefined : request.body,
        redirect: 'manual',
      }));
      if (url.pathname === '/api/status' && upstreamResp.ok) {
        try {
          const stJson = await upstreamResp.json();
          stJson.googleAuth = !!(env && env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET);
          stJson.cloudSync = !!(env && (env.ECONCHESS_KV || env.KV || env.PROJECTS_KV));
          stJson.apiBridge = 'active';
          return new Response(JSON.stringify(stJson), {
            status: 200,
            headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-EconChess-API-Bridge': 'active' },
          });
        } catch (_) {}
      }
      const outHeaders = new Headers(upstreamResp.headers);
      outHeaders.set('X-EconChess-API-Bridge', 'active');
      return new Response(upstreamResp.body, {
        status: upstreamResp.status,
        statusText: upstreamResp.statusText,
        headers: outHeaders,
      });
    }

    const nvidiaKey = env && (env.NVIDIA_NIM_API_KEY || env.NVIDIA_API_KEY);
    const projectsKv = env && (env.ECONCHESS_KV || env.KV || env.PROJECTS_KV);

    if (url.pathname === '/api/status' && request.method === 'GET') {
      return new Response(JSON.stringify({
        groq: !!(env && env.GROQ_API_KEY),
        gemini: !!(env && (env.GEMINI_API_KEY || env.GEMINI_API_KEY_2)),
        sambanova: !!(env && env.SAMBANOVA_API_KEY),
        mistral: !!(env && env.MISTRAL_API_KEY),
        cohere: !!(env && env.COHERE_API_KEY),
        openrouter: !!(env && env.OPENROUTER_API_KEY),
        nvidia: !!nvidiaKey,
        novita: !!(env && env.NOVITA_API_KEY),
        upstage: !!(env && env.UPSTAGE_API_KEY),
        zai: !!(env && env.ZAI_API_KEY),
        fred: !!(env && env.FRED_API_KEY),
        tavily: !!(env && env.TAVILY_API_KEY),
        tcmbEvds: !!(env && env.TCMB_EVDS_API_KEY),
        elevenlabs: !!(env && env.ELEVENLABS_API_KEY),
        cartesia: !!(env && env.CARTESIA_API_KEY),
        fx: true,
        worldbank: true,
        googleAuth: !!(env && env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET),
        cloudSync: !!projectsKv
      }), {
        status: 200,
        headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }
      });
    }


    // =========================================================================
    // FAZ 10: Real Google OAuth 2.0 Endpoints (/api/auth/google/*, /api/auth/me)
    // =========================================================================
    const gClientId = env && env.GOOGLE_CLIENT_ID ? String(env.GOOGLE_CLIENT_ID).trim() : '';
    const gClientSecret = env && env.GOOGLE_CLIENT_SECRET ? String(env.GOOGLE_CLIENT_SECRET).trim() : '';
    const cookieSecret = (env && env.SESSION_SECRET) || gClientSecret || 'econchess_edge_fallback_key';

    if (url.pathname === '/api/auth/google/start' && request.method === 'GET') {
      if (!gClientId || !gClientSecret) {
        return Response.redirect(url.origin + '/?ec_auth_err=not_configured', 302);
      }
      const redirectUri = url.origin + '/api/auth/google/callback';
      const params = new URLSearchParams({
        client_id: gClientId,
        redirect_uri: redirectUri,
        response_type: 'code',
        scope: 'openid email profile',
        prompt: 'select_account',
        access_type: 'online'
      });
      return Response.redirect('https://accounts.google.com/o/oauth2/v2/auth?' + params.toString(), 302);
    }

    if (url.pathname === '/api/auth/google/callback' && request.method === 'GET') {
      const code = url.searchParams.get('code');
      const errParam = url.searchParams.get('error');
      if (errParam || !code || !gClientId || !gClientSecret) {
        return Response.redirect(url.origin + '/?ec_auth_err=' + encodeURIComponent(errParam || 'oauth_failed'), 302);
      }
      try {
        const redirectUri = url.origin + '/api/auth/google/callback';
        const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams({
            code: code,
            client_id: gClientId,
            client_secret: gClientSecret,
            redirect_uri: redirectUri,
            grant_type: 'authorization_code'
          }).toString()
        });
        if (!tokenRes.ok) {
          let gDetail = 'http_' + tokenRes.status;
          try {
            const errJson = await tokenRes.json();
            if (errJson && (errJson.error || errJson.error_description)) {
              gDetail = String(errJson.error || '') + (errJson.error_description ? ': ' + String(errJson.error_description) : '');
            }
          } catch (_) {}
          return Response.redirect(url.origin + '/?ec_auth_err=token_exchange_failed&ec_auth_detail=' + encodeURIComponent(gDetail.slice(0, 140)), 302);
        }
        const tokenData = await tokenRes.json();
        const userRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
          headers: { 'Authorization': 'Bearer ' + tokenData.access_token }
        });
        if (!userRes.ok) {
          return Response.redirect(url.origin + '/?ec_auth_err=userinfo_failed&ec_auth_detail=' + encodeURIComponent('http_' + userRes.status), 302);
        }
        const profile = await userRes.json();
        const sessionObj = {
          uid: 'g_' + String(profile.sub || '').slice(0, 24),
          email: String(profile.email || '').toLowerCase(),
          name: String(profile.name || profile.given_name || (profile.email || '').split('@')[0]),
          picture: String(profile.picture || ''),
          provider: 'google',
          exp: Date.now() + 30 * 24 * 60 * 60 * 1000
        };
        const signed = await signSessionCookie(sessionObj, cookieSecret);
        return new Response(null, {
          status: 302,
          headers: {
            'Location': url.origin + '/?ec_auth=google_ok',
            'Set-Cookie': 'ec_session=' + encodeURIComponent(signed) + '; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=2592000',
            'Cache-Control': 'no-store'
          }
        });
      } catch (cbErr) {
        const msg = cbErr && cbErr.message ? String(cbErr.message).slice(0, 120) : 'exception';
        return Response.redirect(url.origin + '/?ec_auth_err=callback_exception&ec_auth_detail=' + encodeURIComponent(msg), 302);
      }
    }

    if (url.pathname === '/api/auth/me' && request.method === 'GET') {
      const rawCookie = getCookieVal(request, 'ec_session');
      const session = rawCookie ? await verifySessionCookie(rawCookie, cookieSecret) : null;
      return new Response(JSON.stringify({
        authenticated: !!session,
        user: session || null,
        googleOAuthConfigured: !!(gClientId && gClientSecret),
        cloudSync: !!projectsKv,
        expectedRedirectUri: url.origin + '/api/auth/google/callback'
      }), {
        status: 200,
        headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }
      });
    }

    if (url.pathname === '/api/auth/logout' && request.method === 'POST') {
      return new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          'Set-Cookie': 'ec_session=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0',
          'Cache-Control': 'no-store'
        }
      });
    }

    // =========================================================================
    // FAZ 14 (v1.5.1): Cross-Device Google Account Project Sync (Cloudflare KV)
    // =========================================================================
    if (url.pathname === '/api/projects' && (request.method === 'GET' || request.method === 'PUT')) {
      const rawCookie = getCookieVal(request, 'ec_session');
      const session = rawCookie ? await verifySessionCookie(rawCookie, cookieSecret) : null;
      if (!session || !session.uid) {
        return new Response(JSON.stringify({ ok: false, error: 'unauthorized' }), {
          status: 401,
          headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }
        });
      }
      if (!projectsKv) {
        return new Response(JSON.stringify({ ok: false, error: 'cloud_sync_not_bound', cloudSync: false }), {
          status: 503,
          headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }
        });
      }
      const kvKey = 'ec_projects_v1:' + String(session.uid).replace(/[^A-Za-z0-9_-]/g, '').slice(0, 48);
      if (request.method === 'GET') {
        try {
          const raw = await projectsKv.get(kvKey);
          const parsed = raw ? JSON.parse(raw) : null;
          return new Response(JSON.stringify({
            ok: true,
            cloudSync: true,
            projects: (parsed && Array.isArray(parsed.projects)) ? parsed.projects : [],
            deletedIds: (parsed && Array.isArray(parsed.deletedIds)) ? parsed.deletedIds : [],
            updatedAt: (parsed && parsed.updatedAt) ? parsed.updatedAt : 0
          }), {
            status: 200,
            headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }
          });
        } catch (kvErr) {
          return new Response(JSON.stringify({ ok: false, error: 'kv_read_failed' }), {
            status: 500,
            headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }
          });
        }
      }
      if (request.method === 'PUT') {
        try {
          const bodyText = await request.text();
          if (bodyText.length > 2400000) {
            return new Response(JSON.stringify({ ok: false, error: 'payload_too_large' }), {
              status: 413,
              headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }
            });
          }
          const body = JSON.parse(bodyText || '{}');
          const projects = Array.isArray(body && body.projects) ? body.projects.slice(0, 25) : [];
          const deletedIds = Array.isArray(body && body.deletedIds)
            ? body.deletedIds.map((x) => String(x || '')).filter(Boolean).slice(0, 120)
            : [];
          const nowTs = Date.now();
          await projectsKv.put(kvKey, JSON.stringify({
            projects: projects,
            deletedIds: deletedIds,
            updatedAt: nowTs,
            email: session.email || ''
          }));
          return new Response(JSON.stringify({
            ok: true,
            cloudSync: true,
            count: projects.length,
            updatedAt: nowTs
          }), {
            status: 200,
            headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }
          });
        } catch (kvErr) {
          return new Response(JSON.stringify({ ok: false, error: 'kv_write_failed' }), {
            status: 500,
            headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }
          });
        }
      }
    }

    const resolveBearer = (req, envVal) => {
      const incoming = (req.headers.get('Authorization') || '').trim();
      if (incoming && incoming !== 'Bearer' && incoming !== 'Bearer __SERVER_PROXY__') return incoming;
      return envVal ? ('Bearer ' + String(envVal).trim()) : '';
    };

    // fetchWithTimeout is defined at module top-level (shared with Gemini Search & RSS)

    try {
      // High-Quality Deterministic Failover Chat Endpoint (/api/chat)
      // Prioritizes Groq 120B -> Groq Llama 3.3 70B -> OpenRouter -> NVIDIA NIM for consistent academic clarity.
      if (url.pathname === '/api/chat' && request.method === 'POST') {
        const reqOrigin = request.headers.get('Origin') || '';
        const reqReferer = request.headers.get('Referer') || '';
        if (!isAllowedOriginHeader(reqOrigin, reqReferer)) {
          return new Response(JSON.stringify({ error: 'Forbidden origin' }), {
            status: 403,
            headers: {
              'Content-Type': 'application/json; charset=utf-8',
              'X-Content-Type-Options': 'nosniff',
              'Referrer-Policy': 'strict-origin-when-cross-origin'
            }
          });
        }
        const contentLen = parseInt(request.headers.get('Content-Length') || '0', 10);
        if (isFinite(contentLen) && contentLen > 65536) {
          return new Response(JSON.stringify({ error: 'Payload too large' }), {
            status: 413,
            headers: { 'Content-Type': 'application/json; charset=utf-8', 'X-Content-Type-Options': 'nosniff' }
          });
        }
        const startedAt = Date.now();
        const DEADLINE_MS = 13800;
        const remainingMs = () => Math.max(0, DEADLINE_MS - (Date.now() - startedAt));

        const rawBodyText = await request.text();
        if (rawBodyText.length > 65536) {
          return new Response(JSON.stringify({ error: 'Payload too large' }), {
            status: 413,
            headers: { 'Content-Type': 'application/json; charset=utf-8', 'X-Content-Type-Options': 'nosniff' }
          });
        }
        const body = JSON.parse(rawBodyText || '{}');
        const allIncoming = Array.isArray(body && body.messages) ? body.messages : [];
        const sanitized = allIncoming
          .filter((m) => m && typeof m.role === 'string' && typeof m.content === 'string')
          .map((m) => ({
            role: (m.role === 'system' || m.role === 'assistant' || m.role === 'user') ? m.role : 'user',
            content: m.content.slice(0, m.role === 'system' ? 12000 : 6000)
          }));
        const sysKeep = sanitized.filter((m) => m.role === 'system').slice(0, 1);
        const convKeep = sanitized.filter((m) => m.role !== 'system').slice(-20);
        const rawMessages = sysKeep.concat(convKeep);
        const temperature = typeof body.temperature === 'number' ? body.temperature : 0.3;
        const maxTokens = Math.min(3200, Math.max(800, parseInt(body && body.max_tokens, 10) || 2200));

        const lastUserMsgObj = rawMessages.slice().reverse().find((m) => m && m.role === 'user' && typeof m.content === 'string');
        const lastUserText = lastUserMsgObj ? lastUserMsgObj.content.trim() : '';
        const wantTr = rawMessages.some((m) => m && typeof m.content === 'string' && /türkçe|turkish|canlı ekran telemetrisi|gökbörü/i.test(m.content)) || /[çğıöşü]/i.test(lastUserText);
        const hasSimTelemetry = Boolean(body && body.simulationActive === true) ||
          rawMessages.some((m) => m && m.role === 'system' && typeof m.content === 'string' && /CANLI EKRAN TELEMETRİSİ|LIVE SCREEN TELEMETRY/i.test(m.content));
        const liveWebNeeded = hasSimTelemetry ? false : needsLiveWebSearch(lastUserText);
        const geminiKeysLive = [env && env.GEMINI_API_KEY, env && env.GEMINI_API_KEY_2].filter(Boolean);
        let searchDiag = 'skipped';

        let messages = rawMessages;
        if (liveWebNeeded && lastUserText) {
          const qNormLive = normalizeTrAscii(lastUserText);
          const hasDirectStructuredApi = /(dolar|euro|sterlin|doviz|kur|altin|gram|ons|brent|petrol|bist|borsa\s*istanbul|fed|abd\s*merkez|ecb|avrupa\s*merkez)/.test(qNormLive);
          // For direct structured market queries (FX/Gold/Brent/BIST/Fed/ECB), skip slow Gemini Search and run TCMB/Yahoo/FRED + RSS in parallel (<= 2.6s!)
          const [structRes, rssRes, tavilyRes, gemRes] = await Promise.all([
            fetchStructuredMarketData(lastUserText, env, 2600).catch(() => ({ text: '', hasExactData: false })),
            fetchLiveEconNewsRss(lastUserText, wantTr, 2400).catch(() => ''),
            (env && env.TAVILY_API_KEY)
              ? fetchTavilySearch(lastUserText, env.TAVILY_API_KEY, 2800).catch(() => '')
              : Promise.resolve(''),
            (!hasDirectStructuredApi && geminiKeysLive.length && !(env && env.TAVILY_API_KEY))
              ? fetchGeminiWithSearchParallel(geminiKeysLive, rawMessages, wantTr, temperature, maxTokens, 3800).catch(() => ({ text: '', provider: '', diag: 'err' }))
              : Promise.resolve({ text: '', provider: '', diag: (env && env.TAVILY_API_KEY) ? 'tavily_primary' : (hasDirectStructuredApi ? 'fast_structured' : 'no_gemini_key') })
          ]);
          searchDiag = (tavilyRes ? 'tavily:ok|' : '') + (gemRes.diag || 'unknown');

          // If structured official data exists AND Gemini Search didn't run or we want exact official numbers, prefer structured + Gemini or fast LLM synthesis
          if (gemRes && gemRes.text && !structRes.hasExactData) {
            const groundedReply = sanitizeAiReply(gemRes.text, wantTr);
            if (groundedReply) {
              return new Response(JSON.stringify({
                reply: groundedReply,
                isLive: true,
                webGrounded: true,
                provider: gemRes.provider
              }), {
                status: 200,
                headers: {
                  'Content-Type': 'application/json',
                  'Cache-Control': 'no-store',
                  'X-Gokboru-Search-Status': searchDiag
                }
              });
            }
          }

          const verifiedBlocks = [];
          if (structRes && structRes.text) verifiedBlocks.push(structRes.text);
          if (tavilyRes) verifiedBlocks.push(tavilyRes);
          if (rssRes) verifiedBlocks.push(rssRes);
          if (gemRes && gemRes.text) verifiedBlocks.push('GOOGLE ARAMA ÖZETİ:\n' + gemRes.text);

          // HARD ANTI-HALLUCINATION GATE: If ZERO live sources returned anything, NEVER ask offline LLMs to invent numbers!
          if (!verifiedBlocks.length) {
            const honestMsg = wantTr
              ? 'Şu an canlı ekonomi veri kaynaklarına ve arama servisine anlık olarak erişilemediği için doğrulanmamış rakam üretmiyorum. Lütfen birkaç saniye sonra tekrar deneyin veya simülasyonunuzdaki göstergeler hakkında soru sorun.'
              : 'Live economic data sources and search are temporarily unreachable, so I will not fabricate unverified figures. Please try again shortly or ask about your EconChess simulation.';
            return new Response(JSON.stringify({
              reply: honestMsg,
              isLive: false,
              webGrounded: false,
              liveUnavailable: true,
              provider: 'anti-hallucination-gate'
            }), {
              status: 200,
              headers: {
                'Content-Type': 'application/json',
                'Cache-Control': 'no-store',
                'X-Gokboru-Search-Status': searchDiag + '|rss:empty|struct:empty'
              }
            });
          }

          const cleanSys = buildLiveWebSystemPrompt(wantTr, true) + '\n\n' + verifiedBlocks.join('\n\n');
          const nonSys = rawMessages.filter((m) => m && m.role !== 'system').slice(-2);
          messages = [{ role: 'system', content: cleanSys }].concat(nonSys);
        }

        if (!liveWebNeeded && Array.isArray(messages) && messages.length) {
          const sysIdx = messages.findIndex((m) => m && m.role === 'system' && typeof m.content === 'string');
          const anchorTr = ' [KURAL: Kimliğin açıkça sorulmadıkça her cevabın başında kendini tanıtma; doğrudan soruyu yanıtla. EconChess yalnızca şu gerçek araçlara sahiptir: Politika Faizi, Maliye Dengesi, Vergi/Kamu Harcaması, LTV, DSTI, TL Zorunlu Karşılık, Döviz Müdahalesi, Kredi Tavanı ve Sözlü Yönlendirme; bu listede olmayan bir araç sorulursa var gibi uydurmak yerine EconChess\'te bulunmadığını netçe söyle.]';
          const anchorEn = ' [NOTE: Do not repeat your self-introduction unless explicitly asked who you are. EconChess only has these real policy tools: Policy Rate, Fiscal Stance, Tax/Spending, LTV, DSTI, Reserve Requirement, FX Intervention, Credit Cap, and Forward Guidance; if asked about any tool outside this list, state clearly that it does not exist in EconChess.]';
          if (sysIdx >= 0 && !messages[sysIdx].content.includes('Kimliğin açıkça sorulmadıkça') && !messages[sysIdx].content.includes('Do not repeat your self-introduction')) {
            messages = messages.slice();
            messages[sysIdx] = { role: 'system', content: messages[sysIdx].content + (wantTr ? anchorTr : anchorEn) };
          }
        }

        const ordered = [];
        // 0. Optional Direct Gökbörü AI Core Endpoint
        if (env && env.GOKBORU_API_URL) {
          const gbHeaders = { 'Content-Type': 'application/json' };
          if (env.GOKBORU_API_KEY) gbHeaders['Authorization'] = 'Bearer ' + String(env.GOKBORU_API_KEY).trim();
          ordered.push({
            name: 'gokboru-core',
            endpoint: String(env.GOKBORU_API_URL).trim(),
            headers: gbHeaders,
            model: (env.GOKBORU_MODEL && String(env.GOKBORU_MODEL).trim()) || 'gokboru-economist',
            timeoutMs: 5500,
            extraBody: null
          });
        }
        // WAVE 1 (4 INDEPENDENT, LIVE-VERIFIED 200 OK PROVIDERS — ZERO SAME-KEY DOUBLE-FIRE!)
        const geminiKeys = [env && env.GEMINI_API_KEY, env && env.GEMINI_API_KEY_2].filter(Boolean);
        for (let gk = 0; gk < geminiKeys.length; gk++) {
          ordered.push({
            name: 'gemini-3.5-flash-lite-' + (gk + 1),
            endpoint: 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions',
            headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + String(geminiKeys[gk]).trim() },
            model: 'gemini-3.5-flash-lite',
            timeoutMs: 6500,
            extraBody: null
          });
        }
        if (env && env.GROQ_API_KEY) {
          ordered.push({
            name: 'groq-qwen3.8-27b',
            endpoint: 'https://api.groq.com/openai/v1/chat/completions',
            headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + String(env.GROQ_API_KEY).trim() },
            model: 'qwen/qwen3.8-27b',
            timeoutMs: 6500,
            extraBody: null
          });
        }
        if (env && env.CLOUDFLARE_ACCOUNT_ID && env.CLOUDFLARE_API_TOKEN) {
          const cfAcct = String(env.CLOUDFLARE_ACCOUNT_ID).trim();
          ordered.push({
            name: 'cf-llama-3.3-70b-1',
            endpoint: 'https://api.cloudflare.com/client/v4/accounts/' + cfAcct + '/ai/v1/chat/completions',
            headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + String(env.CLOUDFLARE_API_TOKEN).trim() },
            model: '@cf/meta/llama-3.3-70b-instruct-fp8-fast',
            timeoutMs: 7000,
            extraBody: null
          });
        }
        // WAVE 2 (SECONDARY INDEPENDENT FALLBACKS — ONLY HIT IF ALL 4 WAVE-1 PROVIDERS FAIL)
        if (env && env.CLOUDFLARE_ACCOUNT_ID && env.CLOUDFLARE_API_TOKEN_2) {
          const cfAcct = String(env.CLOUDFLARE_ACCOUNT_ID).trim();
          ordered.push({
            name: 'cf-llama-3.3-70b-2',
            endpoint: 'https://api.cloudflare.com/client/v4/accounts/' + cfAcct + '/ai/v1/chat/completions',
            headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + String(env.CLOUDFLARE_API_TOKEN_2).trim() },
            model: '@cf/meta/llama-3.3-70b-instruct-fp8-fast',
            timeoutMs: 7000,
            extraBody: null
          });
        }
        if (env && env.GROQ_API_KEY) {
          ordered.push({
            name: 'groq-gpt-oss-120b',
            endpoint: 'https://api.groq.com/openai/v1/chat/completions',
            headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + String(env.GROQ_API_KEY).trim() },
            model: 'openai/gpt-oss-120b',
            timeoutMs: 6500,
            extraBody: null
          });
        }
        if (env && env.POLLINATIONS_API_KEY) {
          ordered.push({
            name: 'pollinations-openai',
            endpoint: 'https://text.pollinations.ai/openai',
            headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + String(env.POLLINATIONS_API_KEY).trim() },
            model: 'openai',
            timeoutMs: 7500,
            extraBody: null
          });
        }
        if (env && env.OPENROUTER_API_KEY) {
          ordered.push({
            name: 'openrouter-free',
            endpoint: 'https://openrouter.ai/api/v1/chat/completions',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': 'Bearer ' + String(env.OPENROUTER_API_KEY).trim(),
              'HTTP-Referer': 'https://eonchess1.pages.dev',
              'X-Title': 'EconChess x Gokboru AI v1.6.9'
            },
            model: 'openrouter/free',
            timeoutMs: 6500,
            extraBody: null
          });
        }
        const mistralKeys = [env && env.MISTRAL_API_KEY, env && env.MISTRAL_API_KEY_2].filter(Boolean);
        for (let mk = 0; mk < mistralKeys.length; mk++) {
          ordered.push({
            name: 'mistral-small-' + (mk + 1),
            endpoint: 'https://api.mistral.ai/v1/chat/completions',
            headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + String(mistralKeys[mk]).trim() },
            model: 'mistral-small-latest',
            timeoutMs: 6200,
            extraBody: null
          });
        }
        if (env && env.ZAI_API_KEY) {
          ordered.push({
            name: 'zai-glm-4.5-flash',
            endpoint: 'https://api.z.ai/api/paas/v4/chat/completions',
            headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + String(env.ZAI_API_KEY).trim() },
            model: 'glm-4.5-flash',
            timeoutMs: 6200,
            extraBody: null
          });
        }

        if (!ordered.length) {
          return new Response(JSON.stringify({ error: 'No LLM provider configured' }), {
            status: 503,
            headers: { 'Content-Type': 'application/json' }
          });
        }

        const healthyProviders = ordered.filter((p) => !isProviderCooledDown(p.name));
        const cooledProviders = ordered.filter((p) => isProviderCooledDown(p.name));
        const prioritized = healthyProviders.concat(cooledProviders);
        const failDiag = [];

        const callOpenAiProvider = async (prov, capMs) => {
          const payload = Object.assign({
            model: prov.model,
            messages: messages,
            temperature: temperature,
            max_tokens: Math.min(1800, maxTokens)
          }, prov.extraBody || {});
          try {
            const upstream = await fetchWithTimeout(prov.endpoint, {
              method: 'POST',
              headers: prov.headers,
              body: JSON.stringify(payload)
            }, Math.min(prov.timeoutMs, capMs));
            if (!upstream.ok) {
              if (upstream.status === 429 || upstream.status === 402 || upstream.status === 401 || upstream.status === 403 || upstream.status >= 500) {
                markProviderCooldown(prov.name, (upstream.status === 401 || upstream.status === 402 || upstream.status === 403) ? 180000 : 45000);
              }
              failDiag.push(prov.name + ':' + upstream.status);
              throw new Error('HTTP_' + upstream.status);
            }
            const data = await upstream.json();
            const msg = data && data.choices && data.choices[0] && data.choices[0].message;
            const rawReply = msg && typeof msg.content === 'string' ? msg.content.trim() : '';
            const reply = sanitizeAiReply(rawReply, wantTr);
            if (!reply) {
              failDiag.push(prov.name + ':EMPTY');
              throw new Error('EMPTY_REPLY');
            }
            return { reply: reply, provider: prov.name || prov.model };
          } catch (err) {
            if (err && err.name === 'AbortError') {
              markProviderCooldown(prov.name, 25000);
              failDiag.push(prov.name + ':TIMEOUT');
            }
            throw err;
          }
        };

        // v1.6.9: Race 4 truly independent verified providers per wave (bounded by remainingMs() <= 13.8s)
        for (let waveStart = 0; waveStart < prioritized.length; waveStart += 4) {
          const rem = remainingMs();
          if (rem < 1500) break;
          const wave = prioritized.slice(waveStart, waveStart + 4);
          try {
            const winner = await Promise.any(wave.map((p) => callOpenAiProvider(p, rem)));
            if (winner && winner.reply) {
              return new Response(JSON.stringify({
                reply: winner.reply,
                isLive: true,
                webGrounded: !!liveWebNeeded,
                provider: winner.provider
              }), {
                status: 200,
                headers: {
                  'Content-Type': 'application/json',
                  'Cache-Control': 'no-store',
                  'X-Gokboru-Search-Status': searchDiag,
                  'X-Gokboru-Diag': failDiag.slice(0, 6).join(',') || 'ok'
                }
              });
            }
          } catch (_) {
            // Advance immediately to next wave if time permits
          }
        }
        return new Response(JSON.stringify({ error: 'All providers busy', diag: failDiag, searchDiag: searchDiag }), {
          status: 503,
          headers: {
            'Content-Type': 'application/json',
            'X-Gokboru-Search-Status': searchDiag,
            'X-Gokboru-Diag': failDiag.slice(0, 10).join(',')
          }
        });
      }

      // Groq Whisper Large v3 Turbo Speech-to-Text Proxy (/api/proxy/stt)
      if (url.pathname === '/api/proxy/stt' && request.method === 'POST') {
        const auth = resolveBearer(request, env && env.GROQ_API_KEY);
        if (!auth) return new Response(JSON.stringify({ error: 'Missing GROQ_API_KEY' }), { status: 401, headers: { 'Content-Type': 'application/json' } });
        const inForm = await request.formData();
        const audioFile = inForm.get('file');
        if (!audioFile) return new Response(JSON.stringify({ error: 'Missing audio file' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
        const lang = String(inForm.get('language') || 'tr').replace(/[^a-z]/gi, '').slice(0, 2).toLowerCase() || 'tr';
        const outForm = new FormData();
        outForm.append('file', audioFile, (audioFile && audioFile.name) ? audioFile.name : 'speech.webm');
        outForm.append('model', 'whisper-large-v3-turbo');
        outForm.append('language', lang);
        outForm.append('response_format', 'json');
        outForm.append('temperature', '0');
        const upstream = await fetchWithTimeout('https://api.groq.com/openai/v1/audio/transcriptions', {
          method: 'POST',
          headers: { 'Authorization': auth },
          body: outForm
        }, 18000);
        const txt = await upstream.text();
        return new Response(txt, {
          status: upstream.status,
          headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }
        });
      }

      if (url.pathname === '/api/proxy/groq' && request.method === 'POST') {
        const auth = resolveBearer(request, env && env.GROQ_API_KEY);
        if (!auth) return new Response(JSON.stringify({ error: 'Missing GROQ_API_KEY' }), { status: 401, headers: { 'Content-Type': 'application/json' } });
        const upstream = await fetchWithTimeout('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': auth },
          body: await request.text()
        }, 16000);
        return new Response(await upstream.text(), {
          status: upstream.status,
          headers: { 'Content-Type': upstream.headers.get('Content-Type') || 'application/json' }
        });
      }

      if (url.pathname === '/api/proxy/openrouter' && request.method === 'POST') {
        const auth = resolveBearer(request, env && env.OPENROUTER_API_KEY);
        if (!auth) return new Response(JSON.stringify({ error: 'Missing OPENROUTER_API_KEY' }), { status: 401, headers: { 'Content-Type': 'application/json' } });
        const upstream = await fetchWithTimeout('https://openrouter.ai/api/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': auth,
            'HTTP-Referer': 'https://zenodo.org/records/22960310',
            'X-Title': 'EconChess Platform v1.0'
          },
          body: await request.text()
        }, 14000);
        return new Response(await upstream.text(), {
          status: upstream.status,
          headers: { 'Content-Type': upstream.headers.get('Content-Type') || 'application/json' }
        });
      }

      if (url.pathname === '/api/proxy/nvidia' && request.method === 'POST') {
        const auth = resolveBearer(request, nvidiaKey);
        if (!auth) return new Response(JSON.stringify({ error: 'Missing NVIDIA_NIM_API_KEY' }), { status: 401, headers: { 'Content-Type': 'application/json' } });
        const upstream = await fetchWithTimeout('https://integrate.api.nvidia.com/v1/chat/completions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': auth },
          body: await request.text()
        }, 12000);
        return new Response(await upstream.text(), {
          status: upstream.status,
          headers: { 'Content-Type': upstream.headers.get('Content-Type') || 'application/json' }
        });
      }

      if (url.pathname === '/api/proxy/fred' && request.method === 'GET') {
        const params = new URLSearchParams(url.search);
        const existingKey = (params.get('api_key') || '').trim();
        if (!existingKey || existingKey === '__SERVER_PROXY__') {
          if (env && env.FRED_API_KEY) params.set('api_key', String(env.FRED_API_KEY).trim());
        }
        const upstream = await fetchWithTimeout('https://api.stlouisfed.org/fred/series/observations?' + params.toString(), {
          method: 'GET',
          headers: { 'Accept': 'application/json' }
        }, 10000);
        return new Response(await upstream.text(), {
          status: upstream.status,
          headers: { 'Content-Type': upstream.headers.get('Content-Type') || 'application/json' }
        });
      }

      if (url.pathname === '/api/proxy/fx' && request.method === 'GET') {
        const params = new URLSearchParams(url.search);
        const fromCur = (params.get('from') || 'USD').replace(/[^A-Z]/g, '').slice(0, 3) || 'USD';
        const toCur = (params.get('to') || 'TRY,EUR,GBP,JPY,CNY,CAD,BRL').replace(/[^A-Z,]/g, '');
        const upstream = await fetchWithTimeout('https://api.frankfurter.app/latest?from=' + fromCur + '&to=' + toCur, {
          method: 'GET',
          headers: { 'Accept': 'application/json' }
        }, 9000);
        return new Response(await upstream.text(), {
          status: upstream.status,
          headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=1800' }
        });
      }

      if (url.pathname === '/api/proxy/worldbank' && request.method === 'GET') {
        const params = new URLSearchParams(url.search);
        const iso = (params.get('country') || 'TUR').replace(/[^A-Z]/g, '').slice(0, 3) || 'TUR';
        const ind = (params.get('indicator') || 'GC.DOD.TOTL.GD.ZS').replace(/[^A-Za-z0-9._]/g, '');
        const upstream = await fetchWithTimeout('https://api.worldbank.org/v2/country/' + iso + '/indicator/' + ind + '?format=json&mrv=3', {
          method: 'GET',
          headers: { 'Accept': 'application/json' }
        }, 9000);
        return new Response(await upstream.text(), {
          status: upstream.status,
          headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=3600' }
        });
      }

      // ElevenLabs Fast TTS Proxy (Flash v2.5 — ~0.5s latency, 0.5 credits/char)
      if (url.pathname === '/api/proxy/elevenlabs-tts' && request.method === 'POST') {
        const incomingKey = (request.headers.get('xi-api-key') || request.headers.get('X-API-Key') || '').trim();
        const apiKey = (incomingKey && incomingKey !== '__SERVER_PROXY__') ? incomingKey : ((env && env.ELEVENLABS_API_KEY) ? String(env.ELEVENLABS_API_KEY).trim() : '');
        if (!apiKey) return new Response(JSON.stringify({ error: 'Missing ELEVENLABS_API_KEY' }), { status: 401, headers: { 'Content-Type': 'application/json' } });
        const body = await request.json();
        const rawVid = String((body && body.voice_id) || 'JBFqnCBsd6RMkjVDRZzb').replace(/[^A-Za-z0-9_-]/g, '');
        const voiceId = rawVid || 'JBFqnCBsd6RMkjVDRZzb';
        const text = String((body && body.text) || '').trim().slice(0, 1200);
        if (!text) return new Response(JSON.stringify({ error: 'Empty text' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
        const modelId = String((body && body.model_id) || 'eleven_flash_v2_5');
        const upstream = await fetchWithTimeout('https://api.elevenlabs.io/v1/text-to-speech/' + voiceId + '?output_format=mp3_44100_128', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'xi-api-key': apiKey
          },
          body: JSON.stringify({
            text: text,
            model_id: modelId,
            voice_settings: (body && body.voice_settings) || { stability: 0.55, similarity_boost: 0.78, style: 0.15, use_speaker_boost: true }
          })
        }, 16000);
        return new Response(upstream.body, {
          status: upstream.status,
          headers: { 'Content-Type': upstream.headers.get('Content-Type') || 'audio/mpeg' }
        });
      }

      // Compact Cartesia Voices Proxy (strips 192-float embeddings: 2.9 MB -> ~15 KB)
      if (url.pathname === '/api/proxy/cartesia-voices' && request.method === 'GET') {
        const incomingKey = (request.headers.get('X-API-Key') || '').trim();
        const apiKey = (incomingKey && incomingKey !== '__SERVER_PROXY__') ? incomingKey : ((env && env.CARTESIA_API_KEY) ? String(env.CARTESIA_API_KEY).trim() : '');
        if (!apiKey) return new Response(JSON.stringify({ error: 'Missing CARTESIA_API_KEY' }), { status: 401, headers: { 'Content-Type': 'application/json' } });
        const upstream = await fetchWithTimeout('https://api.cartesia.ai/voices', {
          method: 'GET',
          headers: { 'X-API-Key': apiKey, 'Cartesia-Version': '2024-06-10' }
        }, 15000);
        if (!upstream.ok) {
          return new Response(await upstream.text(), {
            status: upstream.status,
            headers: { 'Content-Type': 'application/json' }
          });
        }
        const rawList = await upstream.json();
        const arr = Array.isArray(rawList) ? rawList : (rawList && Array.isArray(rawList.data) ? rawList.data : []);
        const compact = arr.slice(0, 120).map((v) => ({
          id: v.id,
          name: v.name || '',
          language: v.language || '',
          gender: v.gender || '',
          description: (v.description || '').slice(0, 80)
        }));
        return new Response(JSON.stringify(compact), {
          status: 200,
          headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=3600' }
        });
      }

      if (url.pathname === '/api/proxy/cartesia-tts' && request.method === 'POST') {
        const incomingKey = (request.headers.get('X-API-Key') || '').trim();
        const apiKey = (incomingKey && incomingKey !== '__SERVER_PROXY__') ? incomingKey : ((env && env.CARTESIA_API_KEY) ? String(env.CARTESIA_API_KEY).trim() : '');
        if (!apiKey) return new Response(JSON.stringify({ error: 'Missing CARTESIA_API_KEY' }), { status: 401, headers: { 'Content-Type': 'application/json' } });
        const upstream = await fetchWithTimeout('https://api.cartesia.ai/tts/bytes', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-API-Key': apiKey,
            'Cartesia-Version': '2024-06-10'
          },
          body: await request.text()
        }, 18000);
        return new Response(upstream.body, {
          status: upstream.status,
          headers: { 'Content-Type': upstream.headers.get('Content-Type') || 'audio/mpeg' }
        });
      }
    } catch (err) {
      return new Response(JSON.stringify({ error: (err && err.message) ? err.message : 'Proxy error' }), {
        status: 502,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    return env.ASSETS.fetch(request);
  }
};
