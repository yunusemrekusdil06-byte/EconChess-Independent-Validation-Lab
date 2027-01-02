/* === ai_auditor_engine.js === */
/**
 * EconChess Platform v1.0 — Institutional Analytical Engine, Server-Proxy Failover,
 * Governor/Minister Counterfactual Policy Review & Bilingual Male Voice Briefing.
 * Zero hardcoded secrets. Zero provider-brand leaks in UI. Zero Emojis.
 */
(function (root) {
  'use strict';

  var STORAGE_KEY = 'ec_v8_api_vault';
  var SUPPORTED_KEYS = [
    'GROQ_API_KEY',
    'OPENROUTER_API_KEY',
    'MISTRAL_API_KEY',
    'GOOGLE_AI_STUDIO_API_KEY',
    'GOOGLE_CLOUD_API_KEY',
    'NVIDIA_NIM_API_KEY',
    'TCMB_EVDS_API_KEY',
    'FRED_API_KEY',
    'ELEVENLABS_API_KEY',
    'CARTESIA_API_KEY'
  ];

  var activeAudio = null;
  var activeAudioUrl = null;
  var memoryVault = {};
  SUPPORTED_KEYS.forEach(function (k) { memoryVault[k] = ''; });
  var voiceSessionId = 0;
  var serverVaultStatus = { loaded: false, groq: false, openrouter: false, nvidia: false, fred: false, elevenlabs: false, cartesia: false, fx: true, worldbank: true };

  async function refreshServerStatus(force) {
    if (serverVaultStatus.loaded && !force) return serverVaultStatus;
    if (typeof window === 'undefined' || !window.location || (window.location.protocol !== 'https:' && window.location.protocol !== 'http:')) {
      serverVaultStatus.loaded = true;
      return serverVaultStatus;
    }
    try {
      var r = await fetchWithTimeout('/api/status', { method: 'GET' }, 4000);
      if (r && r.ok) {
        var j = await r.json();
        serverVaultStatus.groq = !!(j && j.groq);
        serverVaultStatus.openrouter = !!(j && j.openrouter);
        serverVaultStatus.nvidia = !!(j && j.nvidia);
        serverVaultStatus.fred = !!(j && j.fred);
        serverVaultStatus.elevenlabs = !!(j && j.elevenlabs);
        serverVaultStatus.cartesia = !!(j && j.cartesia);
        serverVaultStatus.fx = j && typeof j.fx === 'boolean' ? j.fx : true;
        serverVaultStatus.worldbank = j && typeof j.worldbank === 'boolean' ? j.worldbank : true;
      }
    } catch (e) { /* offline host */ }
    serverVaultStatus.loaded = true;
    return serverVaultStatus;
  }

  function loadVault() {
    var vault = {};
    SUPPORTED_KEYS.forEach(function (k) { vault[k] = memoryVault[k] || ''; });
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          SUPPORTED_KEYS.forEach(function (k) {
            if (!vault[k] && typeof parsed[k] === 'string' && parsed[k].trim()) {
              vault[k] = parsed[k].trim();
              memoryVault[k] = vault[k];
            }
          });
        }
      }
    } catch (e) {}
    return vault;
  }

  function saveVault(nextVault) {
    var clean = {};
    SUPPORTED_KEYS.forEach(function (k) {
      clean[k] = (nextVault && typeof nextVault[k] === 'string') ? nextVault[k].trim() : '';
      memoryVault[k] = clean[k];
    });
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(clean)); } catch (e) {}
    return clean;
  }

  function clearVault() {
    var empty = {};
    SUPPORTED_KEYS.forEach(function (k) { empty[k] = ''; memoryVault[k] = ''; });
    try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
    return empty;
  }

  function getVaultStatus() {
    var v = loadVault();
    var hasGroq = !!(v.GROQ_API_KEY || serverVaultStatus.groq);
    var hasOr = !!(v.OPENROUTER_API_KEY || serverVaultStatus.openrouter);
    var hasNv = !!(v.NVIDIA_NIM_API_KEY || serverVaultStatus.nvidia);
    var hasFred = !!(v.FRED_API_KEY || serverVaultStatus.fred);
    var hasCart = !!(v.CARTESIA_API_KEY || serverVaultStatus.cartesia);
    return {
      analysisReady: !!(hasGroq || hasOr || hasNv),
      fred: hasFred,
      fx: !!serverVaultStatus.fx,
      worldbank: !!serverVaultStatus.worldbank,
      voiceReady: hasCart,
      serverManaged: !!(serverVaultStatus.groq || serverVaultStatus.openrouter || serverVaultStatus.nvidia || serverVaultStatus.fred || serverVaultStatus.cartesia),
      llmCount: [hasGroq, hasOr, hasNv].filter(Boolean).length
    };
  }

  function isHttpHosted() {
    return typeof window !== 'undefined' && window.location && (window.location.protocol === 'https:' || window.location.protocol === 'http:');
  }

  async function fetchWithTimeout(url, init, timeoutMs) {
    var ms = timeoutMs || 12000;
    var ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, ms) : null;
    try {
      var opts = Object.assign({}, init || {});
      if (ctrl) opts.signal = ctrl.signal;
      return await fetch(url, opts);
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  function sanitizeAiOutput(raw, wantTr) {
    if (!raw || typeof raw !== 'string') return '';
    var txt = raw
      .replace(/<think>[\s\S]*?<\/think>/gi, '')
      .replace(/<reasoning>[\s\S]*?<\/reasoning>/gi, '')
      .trim();
    if (/^(?:Thinking Process|Thought Process|Chain of Thought|Reasoning|Internal Analysis|Let's analyze|1\.\s*Analyze the Request)/i.test(txt)) {
      var m = txt.match(/(?:^|\n)(?:Final (?:Response|Answer|Output)|Output|Turkish (?:Response|Output)|Sonuç|Yanıt)\s*[:\-]\s*([\s\S]+)$/i);
      txt = (m && m[1] && m[1].trim().length > 35) ? m[1].trim() : '';
    }
    if (!txt) return '';
    if (wantTr) {
      var enMeta = (txt.match(/\b(Analyze the Request|Thinking Process|Constraint|Strict Turkish|Data Analysis|Let's carefully|Output must be|The user asks|Tone:|Format:|Drafting|Step 1:)\b/gi) || []).length;
      var trChars = (txt.match(/[çğıöşüÇĞİÖŞÜ]/g) || []).length;
      if (enMeta >= 2 || (txt.length > 65 && trChars === 0 && (txt.match(/\b(the|and|with|that|from|should|must|is|are|inflation|policy|rate)\b/gi) || []).length >= 3)) {
        return '';
      }
    }
    return txt.trim();
  }

  async function callOpenAICompatible(endpoint, apiKey, model, systemPrompt, userPrompt, extraHeaders, timeoutMs, extraBody) {
    var headers = Object.assign({
      'Content-Type': 'application/json',
      'Authorization': (apiKey && apiKey !== '__SERVER_PROXY__') ? ('Bearer ' + apiKey) : 'Bearer __SERVER_PROXY__'
    }, extraHeaders || {});
    var eb = extraBody || {};
    var isJsonMode = !!(eb.response_format && eb.response_format.type === 'json_object');
    var body = Object.assign({
      model: model,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      temperature: 0.4,
      max_tokens: 2200
    }, eb);
    var resp = await fetchWithTimeout(endpoint, {
      method: 'POST',
      headers: headers,
      body: JSON.stringify(body)
    }, timeoutMs || 12000);
    if (!resp.ok) throw new Error('HTTP ' + resp.status);
    var data = await resp.json();
    var msgObj = data && data.choices && data.choices[0] && data.choices[0].message ? data.choices[0].message : null;
    var rawText = '';
    if (msgObj && typeof msgObj.content === 'string' && msgObj.content.trim()) {
      rawText = msgObj.content.trim();
    } else if (msgObj && isJsonMode) {
      var rsn = String(msgObj.reasoning || msgObj.reasoning_content || '').trim();
      var fb = rsn.indexOf('{');
      var lb = rsn.lastIndexOf('}');
      if (fb >= 0 && lb > fb) rawText = rsn.slice(fb, lb + 1);
    }
    var text = rawText;
    if (!isJsonMode && text) {
      text = sanitizeAiOutput(text, /türkçe|turkish/i.test(String(systemPrompt || '') + ' ' + String(userPrompt || '')));
    }
    if (!text || text.length < 1) throw new Error('Empty response');
    return text;
  }

  var providerCooldownUntil = {};

  // Silent backend failover chain (v2.1.0 live-verified 2027 fast JSON models; zero provider names in UI)
  async function callMultiLlm(systemPrompt, userPrompt, opts) {
    await refreshServerStatus(false);
    var vault = loadVault();
    var timeoutMs = (opts && opts.timeoutMs) || 14000;
    var maxTok = Math.max((opts && opts.maxTokens) || 2200, 1800);
    var temp = (opts && typeof opts.temperature === 'number') ? opts.temperature : 0.4;
    var jsonMode = !!(opts && opts.jsonMode);
    var attempts = [];

    var groqKey = vault.GROQ_API_KEY || (serverVaultStatus.groq ? '__SERVER_PROXY__' : '');
    var groqEp = (isHttpHosted() && groqKey === '__SERVER_PROXY__') ? '/api/proxy/groq' : 'https://api.groq.com/openai/v1/chat/completions';

    var chain = [
      {
        id: 'groq-oss-120b',
        key: groqKey,
        run: function (k) {
          var eb = { max_tokens: maxTok, temperature: temp, reasoning_effort: 'low' };
          if (jsonMode) eb.response_format = { type: 'json_object' };
          return callOpenAICompatible(groqEp, k, 'openai/gpt-oss-120b', systemPrompt, userPrompt, null, Math.min(timeoutMs, 10000), eb);
        }
      },
      {
        id: 'groq-oss-20b',
        key: groqKey,
        run: function (k) {
          var eb = { max_tokens: maxTok, temperature: temp, reasoning_effort: 'low' };
          if (jsonMode) eb.response_format = { type: 'json_object' };
          return callOpenAICompatible(groqEp, k, 'openai/gpt-oss-20b', systemPrompt, userPrompt, null, Math.min(timeoutMs, 9000), eb);
        }
      },
      {
        id: 'groq-qwen38',
        key: groqKey,
        run: function (k) {
          var eb = { max_tokens: maxTok, temperature: temp };
          if (jsonMode) eb.response_format = { type: 'json_object' };
          return callOpenAICompatible(groqEp, k, 'qwen/qwen3.8-27b', systemPrompt + ' /no_think', userPrompt, null, Math.min(timeoutMs, 12000), eb);
        }
      },
      {
        id: 'openrouter-free',
        key: vault.OPENROUTER_API_KEY || (serverVaultStatus.openrouter ? '__SERVER_PROXY__' : ''),
        run: function (k) {
          var ep = (isHttpHosted() && k === '__SERVER_PROXY__') ? '/api/proxy/openrouter' : 'https://openrouter.ai/api/v1/chat/completions';
          var eb = { max_tokens: maxTok, temperature: temp };
          if (jsonMode) eb.response_format = { type: 'json_object' };
          return callOpenAICompatible(ep, k, 'openrouter/free', systemPrompt, userPrompt, {
            'HTTP-Referer': 'https://zenodo.org/records/22960310',
            'X-Title': 'EconChess Platform v2.1'
          }, Math.min(timeoutMs, 10000), eb);
        }
      },
      {
        id: 'nvidia-nim',
        key: vault.NVIDIA_NIM_API_KEY || (serverVaultStatus.nvidia ? '__SERVER_PROXY__' : ''),
        run: function (k) {
          var ep = (isHttpHosted() && k === '__SERVER_PROXY__') ? '/api/proxy/nvidia' : 'https://integrate.api.nvidia.com/v1/chat/completions';
          return callOpenAICompatible(ep, k, 'nvidia/nemotron-3-ultra-550b-a55b', systemPrompt, userPrompt, null, 9000, { max_tokens: maxTok, temperature: temp, chat_template_kwargs: { enable_thinking: false } });
        }
      }
    ];

    var nowTs = Date.now();
    for (var i = 0; i < chain.length; i++) {
      var prov = chain[i];
      if (!prov.key) continue;
      if (providerCooldownUntil[prov.id] && providerCooldownUntil[prov.id] > nowTs) {
        attempts.push({ tier: prov.id, status: 'COOLDOWN' });
        continue;
      }
      try {
        var text = await prov.run(prov.key);
        attempts.push({ tier: prov.id, status: 'OK' });
        return { ok: true, isLive: true, provider: prov.id, text: text, attempts: attempts };
      } catch (err) {
        if (err && String(err.message || '').indexOf('429') >= 0) {
          providerCooldownUntil[prov.id] = Date.now() + 45000;
        }
        attempts.push({ tier: prov.id, status: 'FAIL' });
      }
    }

    return { ok: false, isLive: false, text: '', attempts: attempts };
  }

  // Batched 10-Sector Reaction Enrichment (silent backend call; deterministic fallback)
  async function enrichTenAgentsBatch(agents, state, policy, prevState, lang) {
    if (!Array.isArray(agents) || !agents.length) return { used: false, agents: agents };
    var isEn = lang === 'en';
    var realRate = (Number(policy.policyRate || 0) - Number(state.inflation || 0)).toFixed(1);
    var agentCount = agents.length;
    var trustVal = Math.round(state.trustIndex !== undefined ? state.trustIndex : (state.credibility || 65));
    var expReg = state.expectationRegime || (trustVal >= 68 ? 'rational' : (trustVal >= 45 ? 'mixed' : 'adaptive'));
    var sysPrompt = 'You are the EconChess v1.1 behavioral & monetary economics commentary engine. Never use emojis. ' +
      'Each of the ' + agentCount + ' profiles MUST speak in their own realistic, grounded register: ' +
      'retirees and workers discuss groceries, rent, wages, and deposit yields; SME owners discuss shifts, inventory, and loan installments; ' +
      'exporters discuss FX and EU orders; bank CEOs discuss NIM, NPL, and reserve costs; investors discuss CDS and real yields; ' +
      'and the final profile (University Economist) speaks as a salaried academic household member observing purchasing power, university research budgets, Agent Trust (' + trustVal + '/100), and expectation anchoring (' + expReg + ') in grounded first-person prose. ' +
      'CRITICAL NUMERIC RULE: Ex-post real policy rate is ' + realRate + '%. If positive, NEVER say negative real rate. Never use LTV or DSTI jargon. ' +
      'Be 100% faithful to each profile metric. Return ONLY a strict JSON array of ' + agentCount + ' concise 1-2 sentence strings in ' + (isEn ? 'English' : 'Turkish') + '.';
    var dRate = prevState ? (Number(policy.policyRate || 0) - Number(prevState.policyRate || 0)).toFixed(1) : '0.0';
    var dCpi = prevState ? (Number(state.inflation || 0) - Number(prevState.inflation || 0)).toFixed(1) : '0.0';
    var userPrompt = 'Language: ' + (isEn ? 'English' : 'Turkish') + '. ' +
      'Quarter Macro State: CPI=' + Number(state.inflation).toFixed(1) + '% (delta ' + dCpi + 'pp), GDP_Growth=' + Number(state.gdpGrowth).toFixed(1) + '%, ' +
      'PolicyRate=' + Number(policy.policyRate).toFixed(1) + '% (delta ' + dRate + 'pp), RealRate=' + realRate + '%, CommercialLoanRate=' + Number(state.commercialLoanRate || 20).toFixed(1) + '%, ' +
      'DepositRate=' + Number(state.depositRate || 15).toFixed(1) + '%, CDS=' + Math.round(state.cds) + 'bp, Unemployment=' + Number(state.unemployment).toFixed(1) + '%, ' +
      'NPL=' + Number(state.npl).toFixed(1) + '%, FX=' + Number(state.fxRate).toFixed(2) + ', Tariff=' + Number(policy.tariffRate !== undefined ? policy.tariffRate : 6).toFixed(1) + '%, ExportSubsidy=' + Number(policy.exportSubsidy !== undefined ? policy.exportSubsidy : 2).toFixed(1) + '%, TradeBalance=' + Number(state.tradeBalance !== undefined ? state.tradeBalance : 0).toFixed(1) + '%GDP. ' +
      'Write ' + agentCount + ' unique reactions in exact order (no markdown, no emojis) for: ' +
      agents.map(function (a, idx) { return (idx + 1) + ') ' + (isEn ? a.roleEn : a.roleTr) + ' [keyMetric=' + a.metricLabel + ':' + a.metricVal + ', stress=' + a.stress + '/100]'; }).join('; ');

    var res = await callMultiLlm(sysPrompt, userPrompt, { timeoutMs: 12000, maxTokens: 1200 });
    if (!res.ok || !res.text) return { used: false, agents: agents };
    try {
      var m = res.text.match(/\[[\s\S]*\]/);
      if (m) {
        var arr = JSON.parse(m[0]);
        if (Array.isArray(arr) && arr.length >= Math.min(10, agentCount)) {
          var enriched = agents.map(function (ag, idx) {
            var copy = Object.assign({}, ag);
            var rawQ = typeof arr[idx] === 'string' ? arr[idx].trim() : '';
            rawQ = rawQ.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '').trim();
            if (rawQ.length > 10) copy.quote = rawQ;
            return copy;
          });
          return { used: true, agents: enriched };
        }
      }
    } catch (e) {}
    return { used: false, agents: agents };
  }

  // Deep Deterministic Governor & Finance Minister Policy Review (Zero IMF/Monomorphism/Polymorphism)
  function generateDeterministicAudit(app) {
    var isEn = app.lang === 'en';
    var hist = app.history || [];
    var init = hist[0] ? hist[0].state : app.currentState;
    var fin = hist[hist.length - 1] ? hist[hist.length - 1].state : app.currentState;
    var sc = ((app._lastReportData || app.lastReport) && (app._lastReportData || app.lastReport).scorecard) || { totalScore: 0, letterGrade: '-', penalties: [] };
    var agents = (app.latestAgents || []).slice();
    var realRateFin = Number(fin.policyRate) - Number(fin.inflation);
    var dCpiTot = Number(fin.inflation) - Number(init.inflation);
    var dGdpTot = Number(fin.gdpGrowth) - Number(init.gdpGrowth);
    var dUnempTot = Number(fin.unemployment) - Number(init.unemployment);

    // 1. Quarter-by-quarter decision & counterfactual autopsy
    var turningPoints = [];
    for (var i = 1; i < hist.length; i++) {
      var prev = hist[i - 1];
      var cur = hist[i];
      var dRate = Number(cur.policy.policyRate) - Number(prev.policy.policyRate);
      var dInf = Number(cur.state.inflation) - Number(prev.state.inflation);
      var rr = Number(cur.policy.policyRate) - Number(cur.state.inflation);
      if (Math.abs(dRate) >= 1.5 || cur.shockName || i === 1 || i === hist.length - 1) {
        if (isEn) {
          turningPoints.push(
            'Quarter ' + cur.quarter + ': Policy rate moved to ' + Number(cur.policy.policyRate).toFixed(1) + '% (' + (dRate >= 0 ? '+' : '') + dRate.toFixed(1) + ' pp; ex-post real rate ' + (rr >= 0 ? '+' : '') + rr.toFixed(1) + '%). ' +
            'CPI shifted to ' + Number(cur.state.inflation).toFixed(1) + '% (' + (dInf >= 0 ? '+' : '') + dInf.toFixed(1) + ' pp), real GDP growth to ' +
            Number(cur.state.gdpGrowth).toFixed(1) + '%, and NPL to ' + Number(cur.state.npl).toFixed(1) + '%.' +
            (cur.shockName ? ' Active external shock: ' + cur.shockName + '.' : '')
          );
        } else {
          turningPoints.push(
            cur.quarter + '. Çeyrek: Politika faizi %' + Number(cur.policy.policyRate).toFixed(1) + ' düzeyine (' + (dRate >= 0 ? '+' : '') + dRate.toFixed(1) + ' puan; basit reel faiz ' + (rr >= 0 ? '+' : '') + rr.toFixed(1) + '%) ayarlandı. ' +
            'Enflasyon %' + Number(cur.state.inflation).toFixed(1) + ' (' + (dInf >= 0 ? '+' : '') + dInf.toFixed(1) + ' puan), reel büyüme %' +
            Number(cur.state.gdpGrowth).toFixed(1) + ' ve takipteki krediler %' + Number(cur.state.npl).toFixed(1) + ' olarak gerçekleşti.' +
            (cur.shockName ? ' Dönemde devreye giren şok: ' + cur.shockName + '.' : '')
          );
        }
      }
    }

    var whipsawQuarters = [];
    var maxAbsDRate = 0;
    for (var wi = 1; wi < hist.length; wi++) {
      var wdr = Number(hist[wi].policy.policyRate) - Number(hist[wi - 1].policy.policyRate);
      if (Math.abs(wdr) > maxAbsDRate) maxAbsDRate = Math.abs(wdr);
      if (Math.abs(wdr) >= 15) {
        whipsawQuarters.push((isEn ? 'Q' : 'Ç') + hist[wi].quarter + ' (' + (wdr > 0 ? '+' : '') + wdr.toFixed(1) + (isEn ? 'pp' : 'p') + ')');
      }
    }
    var isFailingRun = Number(sc.totalScore || 0) < 55 || sc.letterGrade === 'F' || sc.letterGrade === 'D' || whipsawQuarters.length >= 1;

    var praiseTr = [];
    if (!isFailingRun) {
      if (dCpiTot <= -1.0) praiseTr.push('enflasyonu dönem başına kıyasla aşağı çekmeyi başardınız');
      if (Number(fin.cds) <= Number(init.cds) - 10) praiseTr.push('ülke risk primini (CDS) gerileterek piyasa güvenini güçlendirdiniz');
      if (Number(fin.npl) <= 5.5) praiseTr.push('bankacılık sisteminde takipteki kredi oranını sağlıklı eşikte tuttunuz');
      if (!praiseTr.length) praiseTr.push('ekonomiyi ani bir finansal kırılmaya sürüklemeden denge koridorunda tuttunuz');
    }

    var praiseEn = [];
    if (!isFailingRun) {
      if (dCpiTot <= -1.0) praiseEn.push('successfully brought inflation down relative to the starting baseline');
      if (Number(fin.cds) <= Number(init.cds) - 10) praiseEn.push('compressed sovereign CDS risk premia and reinforced market confidence');
      if (Number(fin.npl) <= 5.5) praiseEn.push('kept banking-sector non-performing loans well within safe thresholds');
      if (!praiseEn.length) praiseEn.push('steered the economy without triggering a sudden systemic rupture');
    }

    var cfNote = '';
    if (whipsawQuarters.length >= 1) {
      cfNote = isEn
        ? ('Critical Policy Whipsaw Diagnosis: Abrupt, erratic rate swings in ' + whipsawQuarters.join(', ') + ' (peak single-quarter jump ' + maxAbsDRate.toFixed(1) + ' pp) shattered central bank credibility (' + Math.round(fin.trustIndex || fin.credibility || 20) + '/100), froze credit transmission, and triggered severe balance-sheet dislocation across households and banks (NPL ' + Number(fin.npl || 0).toFixed(1) + '%, CDS ' + Math.round(fin.cds || 0) + ' bp). Rather than swinging rates wildly, maintaining a steady, predictable Taylor-aligned corridor with incremental 1-3 pp steps would have anchored expectations at a fraction of the output and trust cost.')
        : ('Kritik Politika Savrulması Teşhisi: ' + whipsawQuarters.join(', ') + ' dönemlerindeki aşırı sert faiz savrulmaları (tek çeyrekte en yüksek ' + maxAbsDRate.toFixed(1) + ' puanlık şok) Merkez Bankası kredibilitesini (' + Math.round(fin.trustIndex || fin.credibility || 20) + '/100) ağır biçimde tahrip etti, aktarım mekanizmasını kilitledi ve bankacılık bilançosu ile hanehalkı üzerinde yıkıcı stres yarattı (NPL %' + Number(fin.npl || 0).toFixed(1) + ', CDS ' + Math.round(fin.cds || 0) + ' bp). Faizi uçtan uca savurmak yerine 1–3 puanlık öngörülebilir, kademeli ve sözlü yönlendirmeyle uyumlu adımlar atılsaydı beklentiler çok daha düşük maliyetle çıpalanabilirdi.');
    } else if (isFailingRun) {
      cfNote = isEn
        ? ('Critical Stability Assessment: The policy path closed with a weak score (' + sc.totalScore + '/100, ' + sc.letterGrade + ') as inflation (' + Number(fin.inflation).toFixed(1) + '%), CDS (' + Math.round(fin.cds) + ' bp), and NPL (' + Number(fin.npl).toFixed(1) + '%) deteriorated. Anchoring a credible positive real interest rate early while holding primary fiscal discipline was essential to prevent credibility erosion.')
        : ('Kritik İstikrar Değerlendirmesi: Politika patikası düşük performans puanıyla (' + sc.totalScore + '/100, ' + sc.letterGrade + ') kapandı; enflasyon (%' + Number(fin.inflation).toFixed(1) + '), CDS (' + Math.round(fin.cds) + ' bp) ve takipteki krediler (%' + Number(fin.npl).toFixed(1) + ') dengeden koptu. İlk çeyreklerden itibaren tutarlı pozitif reel faiz ve mali disiplin sağlanmadan fiyatlama davranışı düzeltilemez.');
    } else {
      cfNote = isEn
        ? ('Balanced Cause-and-Effect & Counterfactual Review: On the positive side, you ' + praiseEn.join(', and ') + '. ' +
           (realRateFin < 0 ? 'Where the trajectory left room for improvement was the real interest rate anchor: had you moved the policy rate into positive real territory earlier in the first two quarters alongside tighter fiscal spending, inflation expectations would have anchored faster with less reserve pressure.'
             : (Number(fin.gdpGrowth) < 0.5 ? 'Where outcomes could have been stronger was pacing: instead of abrupt tightening that weighed on activity, phasing smaller rate adjustments with clear forward guidance and targeted SME rediscount lines would have lowered the employment sacrifice ratio.'
             : 'Where an even stronger balance was possible was selective credit support: pairing your credible positive real-rate stance with targeted macroprudential breathing room for productive exporters and SMEs could have lifted medium-term growth without reigniting inflation.')))
        : ('Dengeli Neden-Sonuç ve Karşı-Olgusal Değerlendirme: Öncelikle hakkını vermek gerekir ki bu dönemde ' + praiseTr.join(' ve ') + '. ' +
           (realRateFin < 0 ? 'Bununla birlikte erken çeyreklerde politika faizinin enflasyonun gerisinde kalması fiyatlama davranışlarını katılaştırdı; ilk çeyreklerden itibaren pozitif reel faiz ve daha sıkı bütçe dengesiyle ilerleseydiniz beklentiler çok daha hızlı çıpalanabilirdi.'
             : (Number(fin.gdpGrowth) < 0.5 ? 'Ancak sıkılaşma hızının iç talebi sert soğutması büyüme ve istihdam üzerinde baskı yarattı; tek seferlik sert adımlar yerine zamana yayılmış kademeli faiz ayarlamaları ve hedefli KOBİ reeskont desteği kullansaydınız büyüme kaybı daha sınırlı kalabilirdi.'
             : 'Daha da güçlü bir sonuç için üretken kesimlere seçici alan açılabilirdi; koruduğunuz pozitif reel faiz duruşunu ihracatçı ve KOBİ tarafında kontrollü makro-ihtiyati destekle dengeleseydiniz risk primini bozmadan orta vadeli büyümeyi yukarı taşıyabilirdiniz.')));
    }

    var quarterAutopsy = (turningPoints.length ? turningPoints.join(' ') + '\n\n' : '') + cfNote;

    // 2. Pure multi-axis performance rationale (ZERO IMF/Monomorphism/Bot references)
    var pens = sc.penalties || [];
    var gradeRationale = '';
    if (isEn) {
      gradeRationale = 'Executive Macroeconomic Review: The policy trajectory closed with a composite grade of ' + sc.letterGrade + ' (' + sc.totalScore + '/100), reflecting Price Stability (' + (sc.priceStability || 0) + '/100), Growth & Employment (' + (sc.growthJobs || 0) + '/100), Fiscal & External Discipline (' + (sc.fiscalDiscipline || 0) + '/100), Income Equity & Resilience (' + (sc.incomeEquity || 0) + '/100), and Policy Credibility & Agent Trust (' + (sc.policyCredibility || 0) + '/100). ' +
        'Ex-post simple real policy rate closed at ' + (realRateFin >= 0 ? '+' : '') + realRateFin.toFixed(1) + '% (distinct from the Taylor Rule benchmark gap).\n\n' +
        (pens.length
          ? ('Structural risk thresholds triggered during the term (' + pens.length + '): ' + pens.map(function (p) { return p.titleEn + ' (' + p.points + ' pts)'; }).join('; ') + '. Addressing these balance-sheet bottlenecks earlier would have lifted the overall institutional score.')
          : 'No structural crisis thresholds (deflation spiral, deep recession, banking NPL surge, or reserve depletion) were breached; monetary and fiscal instruments stayed within macro-stability corridors.');
    } else {
      gradeRationale = 'Yönetici Makroekonomik Değerlendirmesi: Politika patikası, Fiyat İstikrarı (' + (sc.priceStability || 0) + '/100), Büyüme ve İstihdam (' + (sc.growthJobs || 0) + '/100), Mali ve Dış Denge (' + (sc.fiscalDiscipline || 0) + '/100), Gelir Adaleti ve Dayanıklılık (' + (sc.incomeEquity || 0) + '/100) ve Politika Güvenilirliği ve Ajan Güveni (' + (sc.policyCredibility || 0) + '/100) eksenlerinin birleşimiyle ' + sc.letterGrade + ' (' + sc.totalScore + '/100) notunu aldı. ' +
        'Dönem sonu basit reel politika faizi ' + (realRateFin >= 0 ? '+' : '') + realRateFin.toFixed(1) + '% olarak gerçekleşti (bu gösterge Taylor Kuralı politika açığından ayrıdır).\n\n' +
        (pens.length
          ? ('Dönem içinde aşılan yapısal risk eşikleri (' + pens.length + '): ' + pens.map(function (p) { return p.titleTr + ' (' + p.points + ' puan)'; }).join('; ') + '. Bu bilanço darboğazlarına daha erken müdahale edilmesi genel performans puanını belirgin biçimde yükseltebilirdi.')
          : 'Dönem boyunca deflasyon sarmalı, derin resesyon, bankacılık NPL kırılması veya rezerv erimesi gibi yapısal eşikler aşılmadı; para ve maliye politikası istikrar koridoru içinde kaldı.');
    }

    // 3. 10 Household & Sectoral Impact Synthesis
    agents.sort(function (a, b) { return a.stress - b.stress; });
    var winners = agents.slice(0, 3);
    var losers = agents.slice(-3).reverse();
    var agentsSynthesis = isEn
      ? ('Household & Sectoral Distribution: The most resilient segments were ' + winners.map(function (a) { return a.roleEn + ' (Stress ' + a.stress + '/100)'; }).join(', ') + ', whereas the sharpest balance-sheet strain concentrated on ' + losers.map(function (a) { return a.roleEn + ' (Stress ' + a.stress + '/100)'; }).join(', ') + '.\n\n' +
         'Transmission operated primarily through the real interest rate (' + (realRateFin >= 0 ? '+' : '') + realRateFin.toFixed(1) + '%), commercial lending costs (' + Number(fin.commercialLoanRate || 0).toFixed(1) + '%), banking NPL ratio (' + Number(fin.npl).toFixed(1) + '%), and income distribution (Gini ' + Number(fin.gini).toFixed(3) + ').')
      : ('Hanehalkı ve Sektörel Dağılım Analizi: Uygulanan politika bileşiminde en dirençli kalan kesimler ' + winners.map(function (a) { return a.roleTr + ' (Stres ' + a.stress + '/100)'; }).join(', ') + ' olurken; en yüksek bilanço ve geçim baskısı ' + losers.map(function (a) { return a.roleTr + ' (Stres ' + a.stress + '/100)'; }).join(', ') + ' üzerinde yoğunlaştı.\n\n' +
         'Aktarım mekanizması özellikle basit reel faiz (' + (realRateFin >= 0 ? '+' : '') + realRateFin.toFixed(1) + '%), ticari kredi maliyeti (%' + Number(fin.commercialLoanRate || 0).toFixed(1) + '), bankacılık takipteki krediler oranı (%' + Number(fin.npl).toFixed(1) + ') ve gelir dağılımı (Gini ' + Number(fin.gini).toFixed(3) + ') kanalları üzerinden çalıştı.');

    // 4. Forward Strategic Roadmap (Governor + Finance Minister Coordination)
    var recs = [];
    if (Number(fin.inflation) < 0) {
      recs.push(isEn ? 'Ease policy rates gradually and deploy targeted fiscal transfers to break deflation expectations.' : 'Deflasyon beklentisini kırmak için politika faizini kademeli gevşetin ve hedefli mali destekle iç talebi dengeleyin.');
    } else if (Number(fin.inflation) > 15) {
      recs.push(isEn ? 'Maintain positive real rates backed by credible forward guidance and fiscal primary discipline until core inflation expectations anchor.' : 'Çekirdek enflasyon beklentileri çıpalanana dek pozitif reel faiz duruşunu tutarlı sözlü yönlendirme ve faiz dışı mali disiplinle sürdürün.');
    }
    if (Number(fin.npl) > 7.0) {
      recs.push(isEn ? 'Activate selective loan restructuring and counter-cyclical capital buffers before banking balance-sheet stress spills into credit contraction.' : 'Bankacılık bilanço stresinin kredi daralmasına dönüşmemesi için seçici kredi yapılandırması ve konjonktür karşıtı sermaye tamponlarını devreye alın.');
    }
    if (Number(fin.unemployment) > 11.5 || Number(fin.gdpGrowth) < 0.5) {
      recs.push(isEn ? 'Avoid abrupt rate shocks; pair automatic fiscal stabilizers with targeted SME rediscount lines to protect productive employment.' : 'Ani faiz şoklarından kaçının; üretken istihdamı korumak için mali otomatik dengeleyicileri hedefli KOBİ reeskont kanallarıyla destekleyin.');
    }
    if (!recs.length) {
      recs.push(isEn ? 'Preserve central bank credibility above 75/100, keep public debt/GDP on a gradual downward trajectory, and accumulate FX reserves during calm quarters.' : 'Merkez Bankası kredibilitesini 75/100 üzerinde koruyun, kamu borcu/GSYH oranını kademeli aşağı çekin ve sakin çeyreklerde döviz rezervi biriktirin.');
    }
    var strategicAdvice = recs.join(' ');

    var inflDirectionTr = dCpiTot <= -1.0 ? 'enflasyonun ana eğiliminde belirgin bir yavaşlama sağladık' : (dCpiTot >= 1.0 ? 'fiyat baskılarının yükseldiği zorlu bir konjonktürden geçtik' : 'enflasyon görünümünü belirli bir bant içinde dengede tuttuk');
    var growthDirectionTr = Number(fin.gdpGrowth) >= 1.5 ? 'iktisadi faaliyetteki ılımlı ivmeyi koruduk' : (Number(fin.gdpGrowth) < 0 ? 'iç talepte belirgin bir soğuma süreci yaşadık' : 'ekonomik aktivitede kontrollü bir dengelenme gözlemledik');
    var stanceTr = realRateFin >= 0 ? 'sıkı ve kararlı para politikası duruşumuzun' : 'destekleyici finansal koşulların';
    var inflDirectionEn = dCpiTot <= -1.0 ? 'achieved a tangible moderation in underlying inflation' : (dCpiTot >= 1.0 ? 'navigated heightened price pressures across the horizon' : 'kept headline inflation broadly contained within our operational range');
    var growthDirectionEn = Number(fin.gdpGrowth) >= 1.5 ? 'preserved resilient economic activity' : (Number(fin.gdpGrowth) < 0 ? 'experienced a notable cooling in domestic demand' : 'guided economic activity through a measured rebalancing');
    var stanceEn = realRateFin >= 0 ? 'our firm, credibility-anchored monetary stance' : 'our accommodative financial conditions';

    var voiceSummary = isEn
      ? ('Good afternoon. Speaking on behalf of the Monetary Policy Committee, we have concluded our policy horizon in pursuit of price stability and financial resilience. Through ' + stanceEn + ', we ' + inflDirectionEn + ' and ' + growthDirectionEn + '. Headline inflation stands at ' + Number(fin.inflation).toFixed(1) + ' percent as the term closes, while we remained closely attentive to household purchasing power and banking-sector soundness. Going forward, the Committee remains committed to data-dependent, transparent communication to safeguard macroeconomic stability.')
      : ('Değerli basın mensupları ve kamuoyu, Para Politikası Kurulu olarak geride bıraktığımız politika dönemini fiyat istikrarı ve finansal istikrar ekseninde değerlendirdik. Uyguladığımız ' + stanceTr + ' etkisiyle ' + inflDirectionTr + ' ve ' + growthDirectionTr + '. Dönem sonu itibarıyla enflasyon görünümünü, hanehalkı alım gücünü ve bankacılık sisteminin dayanıklılığını yakından izlemeyi sürdürdük. Önümüzdeki dönemde de veriye dayalı, öngörülebilir ve kurumsal kredibiliteyi önceleyen duruşumuzu kararlılıkla devam ettireceğiz.');

    return {
      lang: isEn ? 'en' : 'tr',
      isLive: false,
      generatedAt: new Date().toISOString(),
      sections: {
        quarterAutopsy: quarterAutopsy,
        gradeRationale: gradeRationale,
        agentsSynthesis: agentsSynthesis,
        strategicAdvice: strategicAdvice
      },
      voiceSummary: voiceSummary
    };
  }

  // Live Institutional Causal Policy Review (Governor & Finance Minister voice, strict language lock)
  async function generateCausalAuditReport(app) {
    var fallback = generateDeterministicAudit(app);
    var isEn = app.lang === 'en';
    var hist = app.history || [];
    var fin = hist[hist.length - 1] ? hist[hist.length - 1].state : app.currentState;
    var sc = ((app._lastReportData || app.lastReport) && (app._lastReportData || app.lastReport).scorecard) || {};
    var agents = app.latestAgents || [];
    var realRateFin = (Number(fin.policyRate || 0) - Number(fin.inflation || 0)).toFixed(1);

    var ledgerCompact = hist.map(function (h) {
      var rr = (Number(h.policy.policyRate) - Number(h.state.inflation)).toFixed(1);
      return 'Q' + h.quarter + '(Rate:' + Number(h.policy.policyRate).toFixed(1) + '%,RealRate:' + rr + '%,G:' + Number(h.policy.govSpending).toFixed(1) +
        '%,CPI:' + Number(h.state.inflation).toFixed(1) + '%,GDP:' + Number(h.state.gdpGrowth).toFixed(1) +
        '%,Unemp:' + Number(h.state.unemployment).toFixed(1) + '%,NPL:' + Number(h.state.npl).toFixed(1) +
        '%,CDS:' + Math.round(h.state.cds) + (h.shockName ? ',Shock:' + h.shockName : '') + ')';
    }).join(' -> ');

    var penaltyCompact = (sc.penalties && sc.penalties.length)
      ? sc.penalties.map(function (p) { return (isEn ? p.titleEn : p.titleTr) + ' (' + p.points + ' pts)'; }).join('; ')
      : 'None';

    var agentCompact = agents.map(function (a) {
      return (isEn ? a.roleEn : a.roleTr) + ' stress=' + a.stress + '/100 (' + a.metricLabel + '=' + a.metricVal + ')';
    }).join(', ');

    var sysPrompt = 'You are a distinguished, fair-minded Macroeconomic Policy Review Board writing a deep post-term report, plus a real Central Bank Governor delivering an official press-conference closing statement. ' +
      'Write STRICTLY in ' + (isEn ? 'pure, idiomatic English (ZERO Turkish words or characters)' : 'pure, fluent, authoritative Turkish') + '. ' +
      'Zero emojis. NEVER mention IMF, Monomorphism, Polymorphism, AI models, LLMs, or software/API providers. ' +
      'CRITICAL MATH & UNIT RULES: (a) Simple ex-post real rate is PolicyRate - CPI = ' + realRateFin + '%. If RealRate >= 0, NEVER say the real rate is negative. (b) NEVER place a percent sign (%) before basis points, REER index, stress index, or score points (write "208 baz puan", "REER 107,5", "80/100 stres", "68,4 puan" — NEVER "%208 baz puan" or "REER %107,5"). (c) Q0 is strictly the Baseline (Baz Dönem); NEVER call Q0 "İlk çeyrek" or "first quarter" — Q1 is the first quarter. (d) NEVER output internal agent IDs like A01, A02...A12; always use the human sector name. ' +
      'TONE & HONESTY RULE (CRITICAL): Be ruthlessly grounded in the actual numbers. If the FinalScore < 55, LetterGrade is D/F, or there are extreme rate whipsaws (|delta rate| >= 15pp in any quarter, e.g. 65% -> 0% -> 65%), NEVER praise the policymaker, NEVER use phrases like "takdire şayandır" or "başarılı denge", and directly confront the policy whipsaw, credibility collapse, and banking/household damage. Only give credit when metrics genuinely improved. Write in rich, natural analytical prose—NEVER dump raw robotic lists. ' +
      'Return ONLY valid JSON with exact keys: "quarterAutopsy", "gradeRationale", "agentsSynthesis", "strategicAdvice", "voiceSummary". ' +
      'Make each of the 4 report sections 2 substantive, flowing paragraphs (130-190 words each, separated by \\n\\n): ' +
      '(1) "quarterAutopsy": Quarter-by-quarter cause-and-effect story (what was done right + what alternative move in specific quarters would have produced a better trajectory). ' +
      '(2) "gradeRationale": Fair, balanced explanation of the grade—recognizing earned strengths first, then pinpointing the exact trade-offs or missed opportunities that capped the score. ' +
      '(3) "agentsSynthesis": Human, vivid synthesis of how households and the 12 societal groups actually experienced the term (who gained breathing room, who felt squeezed, and why). ' +
      '(4) "strategicAdvice": Thoughtful forward-looking policy roadmap grounded in the ending balance sheet. ' +
      '(5) "voiceSummary" (STRICT GOVERNOR PRESS-CONFERENCE PROTOCOL): Write 4-5 dignified, natural spoken sentences in first-person institutional plural ("Para Politikası Kurulu olarak...", "Fiyat istikrarı hedefimiz doğrultusunda..." in TR; "On behalf of the Monetary Policy Committee, we..." in EN) as a real Central Bank Governor addressing the press and public about what was achieved and what challenges were navigated. FORBIDDEN in voiceSummary: NEVER give imperative advice to the user (NEVER say "faizleri düşürün", "şöyle yapabilirsiniz", "gevşetin", "koruyun", "lower rates", "you should"), NEVER mention simulation scores/grades, and NEVER mechanically recite a laundry list of every indicator.';

    var presetLabel = (app.setup && app.setup.presetName) || (app.preset ? (isEn ? app.preset.nameEn : app.preset.nameTr) : 'Scenario');
    var userPrompt = 'Scenario: ' + presetLabel + '\n' +
      'Quarter-by-Quarter Ledger: ' + ledgerCompact + '\n' +
      'Verified Multi-Axis Scorecard: FinalScore=' + Number(sc.totalScore || 0).toFixed(1) + '/100, LetterGrade=' + (sc.letterGrade || 'N/A') +
      ' (PriceStability=' + (sc.priceStability || 0) + ', GrowthJobs=' + (sc.growthJobs || 0) +
      ', FiscalExternal=' + (sc.fiscalDiscipline || 0) + ', IncomeEquity=' + (sc.incomeEquity || 0) + ', PolicyCredibility=' + (sc.policyCredibility || 0) + ')\n' +
      'Final Ex-Post Simple Real Rate: ' + realRateFin + '%\n' +
      'Structural Risk Thresholds Triggered: ' + penaltyCompact + '\n' +
      '12 Household & Sectoral Profiles: ' + agentCompact;

    var res = await callMultiLlm(sysPrompt, userPrompt, { timeoutMs: 20000, maxTokens: 2800, jsonMode: true });
    if (!res.ok || !res.text) return fallback;

    try {
      var m = res.text.match(/\{[\s\S]*\}/);
      if (m) {
        var parsed = JSON.parse(m[0]);
        var clean = function (s, def) {
          if (typeof s !== 'string' || s.trim().length < 20) return def;
          var out = s.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '').trim();
          // Reject language bleed in EN mode
          if (isEn && /[çğıöşüÇĞİÖŞÜ]/.test(out)) return def;
          return out;
        };
        return {
          lang: isEn ? 'en' : 'tr',
          isLive: true,
          generatedAt: new Date().toISOString(),
          sections: {
            quarterAutopsy: clean(parsed.quarterAutopsy, fallback.sections.quarterAutopsy),
            gradeRationale: clean(parsed.gradeRationale, fallback.sections.gradeRationale),
            agentsSynthesis: clean(parsed.agentsSynthesis, fallback.sections.agentsSynthesis),
            strategicAdvice: clean(parsed.strategicAdvice, fallback.sections.strategicAdvice)
          },
          voiceSummary: clean(parsed.voiceSummary, fallback.voiceSummary)
        };
      }
    } catch (e) {}

    return fallback;
  }

  function stopGovernorVoiceBriefing() {
    voiceSessionId += 1;
    if (activeAudio) {
      try { activeAudio.onended = null; activeAudio.onerror = null; activeAudio.pause(); activeAudio.currentTime = 0; } catch (e) {}
      activeAudio = null;
    }
    if (activeAudioUrl) {
      try { URL.revokeObjectURL(activeAudioUrl); } catch (e) {}
      activeAudioUrl = null;
    }
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }
  }

  // v1.1.6: Bulletproof TR/EN Speech Normalizer (handles Unicode spaces/hyphens, decimals, ranges, signs & macro acronyms)
  function formatTrDecimal(numStr) {
    var clean = String(numStr || '').replace(',', '.');
    if (clean.indexOf('.') === -1) return clean;
    var parts = clean.split('.');
    var intPart = parts[0] === '0' ? 'sıfır' : parts[0];
    var decPart = parts[1];
    // Trim trailing zero only on simple 1-decimal like 3.0 -> 3
    if (decPart === '0') return intPart;
    // Preserve leading zeros in fractional part (e.g. 0.05 -> sıfır virgül sıfır 5)
    var zeroPrefix = '';
    while (decPart.length > 1 && decPart.charAt(0) === '0') {
      zeroPrefix += 'sıfır ';
      decPart = decPart.slice(1);
    }
    return intPart + ' virgül ' + zeroPrefix + decPart;
  }

  function sanitizeVoiceTranscript(text, lang) {
    var isEn = lang === 'en';
    var s = String(text || '')
      // 1. Normalize ALL Unicode non-breaking spaces & hyphens first (fixes 30.1\u202F%, 7\u201110%, etc.)
      .replace(/[\u00A0\u2000-\u200B\u202F\u205F\u3000]/g, ' ')
      .replace(/[\u2010\u2011\u2012\u2013\u2014\u2212]/g, '-')
      .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '')
      .replace(/```[\s\S]*?```/g, ' ')
      .replace(/`([^`]+)`/g, '$1')
      .replace(/\|[-:\s|]+\|/g, ' ')
      .replace(/\|/g, ', ')
      .replace(/\*\*([^*]+)\*\*/g, '$1')
      .replace(/__([^_]+)__/g, '$1')
      .replace(/\*([^*]+)\*/g, '$1');

    // Add clean sentence pauses to headings and bullet lines
    s = s.replace(/^#{1,6}\s*(.+)$/gm, function (_, h) {
      var t = h.trim();
      return /[.!?]$/.test(t) ? (t + '\n') : (t + '.\n');
    });
    s = s.replace(/^[\s]*[-•*]\s+(.+)$/gm, function (_, item) {
      var t = item.trim();
      return /[.!?]$/.test(t) ? (t + '\n') : (t + '.\n');
    });

    if (!isEn) {
      // Turkish natural spoken number, range, currency & macro term normalization
      s = s.replace(/%\s*(\d+(?:[.,]\d+)?)\s*-\s*%?\s*(\d+(?:[.,]\d+)?)/g, function (_, a, b) {
        return 'yüzde ' + formatTrDecimal(a) + ' ile yüzde ' + formatTrDecimal(b) + ' arası';
      });
      s = s.replace(/(\d+(?:[.,]\d+)?)\s*%?\s*-\s*(\d+(?:[.,]\d+)?)\s*%/g, function (_, a, b) {
        return 'yüzde ' + formatTrDecimal(a) + ' ile yüzde ' + formatTrDecimal(b) + ' arası';
      });
      s = s.replace(/([-+])\s*%\s*(\d+(?:[.,]\d+)?)/g, function (_, sign, num) {
        return (sign === '-' ? 'eksi ' : 'artı ') + 'yüzde ' + formatTrDecimal(num);
      });
      s = s.replace(/%\s*(\d+(?:[.,]\d+)?)/g, function (_, num) {
        return 'yüzde ' + formatTrDecimal(num);
      });
      s = s.replace(/([-+])?(\d+(?:[.,]\d+)?)\s*%/g, function (_, sign, num) {
        var pre = sign === '-' ? 'eksi ' : (sign === '+' ? 'artı ' : '');
        return pre + 'yüzde ' + formatTrDecimal(num);
      });
      s = s.replace(/\$\s*(\d+(?:[.,]\d+)?)\s*(?:Trilyon|Trillion|T)\b/gi, function (_, n) { return formatTrDecimal(n) + ' trilyon dolar'; });
      s = s.replace(/\$\s*(\d+(?:[.,]\d+)?)\s*(?:Mr|B|bn|Milyar)\b/gi, function (_, n) { return formatTrDecimal(n) + ' milyar dolar'; });
      s = s.replace(/\$\s*(\d+(?:[.,]\d+)?)/g, function (_, n) { return formatTrDecimal(n) + ' dolar'; });
      s = s.replace(/\b(\d+(?:[.,]\d+)?)\s*(?:bps|bp)\b/gi, function (_, n) { return formatTrDecimal(n) + ' baz puan'; });
      s = s.replace(/\b(\d+(?:[.,]\d+)?)\s*pp\b/gi, function (_, n) { return formatTrDecimal(n) + ' yüzde puan'; });
      s = s.replace(/\b(\d+)\s*\/\s*100\b/g, 'yüz üzerinden $1');
      s = s.replace(/\((\d+)\s*-\s*(\d+)\)/g, '($1 ile $2 arası)');
      s = s.replace(/\s*(?:→|->|&rarr;)\s*/g, ' seviyesinden ');
      s = s.replace(/≈\s*/g, 'yaklaşık ');
      // Standalone negative & decimal numbers (e.g. -4.2, 0.415)
      s = s.replace(/(^|[\s(\[,:;])-(\d+(?:[.,]\d+)?)/g, function (_, pre, num) {
        return pre + 'eksi ' + formatTrDecimal(num);
      });
      s = s.replace(/\b(\d+)[.,](\d+)\b/g, function (m) {
        return formatTrDecimal(m);
      });
      // Macro abbreviations -> natural spoken Turkish
      s = s.replace(/\bGSYH\b/g, 'gayrisafi yurt içi hasıla');
      s = s.replace(/\bTCMB\b/g, 'Merkez Bankası');
      s = s.replace(/\bPPK\b/g, 'Para Politikası Kurulu');
      s = s.replace(/\bCDS\b/g, 'C D S');
      s = s.replace(/\bNAIRU\b/g, 'doğal işsizlik oranı');
      s = s.replace(/\bUIP\b/g, 'faiz paritesi');
      s = s.replace(/\bREER\b/g, 'reel efektif döviz kuru');
      s = s.replace(/\bBoE\b/g, 'İngiltere Merkez Bankası');
      s = s.replace(/\bBoJ\b/g, 'Japonya Merkez Bankası');
      s = s.replace(/\bPBoC\b/g, 'Çin Merkez Bankası');
      s = s.replace(/\bBoC\b/g, 'Kanada Merkez Bankası');
      s = s.replace(/\bBCB\b/g, 'Brezilya Merkez Bankası');
      // Convert slash between words into natural pause
      s = s.replace(/([A-Za-zÇĞİÖŞÜçğıöşü])\s*\/\s*([A-Za-zÇĞİÖŞÜçğıöşü])/g, '$1 ve $2');
    } else {
      // English natural speech normalization
      s = s.replace(/(\d+(?:\.\d+)?)\s*%?\s*-\s*(\d+(?:\.\d+)?)\s*%/g, '$1 to $2 percent');
      s = s.replace(/([-+])?(\d+(?:\.\d+)?)\s*%/g, function (_, sign, num) {
        var pre = sign === '-' ? 'minus ' : (sign === '+' ? 'plus ' : '');
        return pre + num + ' percent';
      });
      s = s.replace(/\$\s*(\d+(?:\.\d+)?)\s*(?:T|Trillion)\b/gi, '$1 trillion dollars');
      s = s.replace(/\$\s*(\d+(?:\.\d+)?)\s*(?:B|bn)\b/gi, '$1 billion dollars');
      s = s.replace(/\b(\d+(?:\.\d+)?)\s*(?:bps|bp)\b/gi, '$1 basis points');
      s = s.replace(/\b(\d+(?:\.\d+)?)\s*pp\b/gi, '$1 percentage points');
      s = s.replace(/\b(\d+)\s*\/\s*100\b/g, '$1 out of 100');
      s = s.replace(/\s*(?:→|->|&rarr;)\s*/g, ' to ');
      s = s.replace(/≈\s*/g, 'approximately ');
    }

    var cleanText = s
      .replace(/\n{2,}/g, '. ')
      .replace(/\n/g, ' ')
      .replace(/\s*:\s*/g, ', ')
      .replace(/\s{2,}/g, ' ')
      .replace(/\.\s*\./g, '.')
      .trim()
      .slice(0, 8000);

    if (isEn && /[çğıöşüÇĞİÖŞÜ]/.test(cleanText)) {
      return 'Central Bank Governor Policy Briefing. Simulation review is complete. Please refer to the English performance scorecard and counterfactual analysis on screen.';
    }
    return cleanText;
  }

  function splitSpeechChunks(text, maxLen) {
    var limit = maxLen || 480;
    var s = String(text || '').trim();
    if (!s) return [];
    if (s.length <= limit) return [s];
    var sentences = s.match(/[^.!?]+[.!?]+(?:\s+|$)|[^.!?]+$/g) || [s];
    var chunks = [];
    var cur = '';
    for (var i = 0; i < sentences.length; i++) {
      var seg = sentences[i].trim();
      if (!seg) continue;
      if (cur && (cur.length + seg.length + 1) > limit) {
        chunks.push(cur.trim());
        cur = seg;
      } else {
        cur = cur ? (cur + ' ' + seg) : seg;
      }
      while (cur.length > limit) {
        var cut = cur.lastIndexOf(' ', limit);
        if (cut < 80) cut = limit;
        chunks.push(cur.slice(0, cut).trim());
        cur = cur.slice(cut).trim();
      }
    }
    if (cur.trim()) chunks.push(cur.trim());
    return chunks;
  }

  var VERIFIED_ELEVENLABS_MALE = 'JBFqnCBsd6RMkjVDRZzb'; // George — calm, authoritative male voice
  var VERIFIED_CARTESIA_MALE = '4e6e2e3d-7abb-429a-abe4-f6caa88850bf'; // Verified active masculine voice

  async function fetchCloudAudioChunk(chunkText, targetLang, elKey, cartKey, engineState) {
    // 1. Primary: ElevenLabs Flash v2.5 (~0.5s latency, 0.5 credits/char)
    if (elKey && !engineState.elDead) {
      try {
        var elUrl = (isHttpHosted() && elKey === '__SERVER_PROXY__')
          ? '/api/proxy/elevenlabs-tts'
          : ('https://api.elevenlabs.io/v1/text-to-speech/' + VERIFIED_ELEVENLABS_MALE + '?output_format=mp3_44100_128');
        var elHeaders = { 'Content-Type': 'application/json' };
        if (elKey !== '__SERVER_PROXY__') elHeaders['xi-api-key'] = elKey;
        var elBody = (isHttpHosted() && elKey === '__SERVER_PROXY__')
          ? { text: chunkText, voice_id: VERIFIED_ELEVENLABS_MALE, model_id: 'eleven_flash_v2_5' }
          : { text: chunkText, model_id: 'eleven_flash_v2_5', voice_settings: { stability: 0.55, similarity_boost: 0.78, style: 0.15, use_speaker_boost: true } };
        var rEl = await fetchWithTimeout(elUrl, {
          method: 'POST',
          headers: elHeaders,
          body: JSON.stringify(elBody)
        }, 15000);
        if (rEl && rEl.ok) {
          var bEl = await rEl.blob();
          if (bEl && bEl.size > 1000) return bEl;
        } else if (rEl && (rEl.status === 401 || rEl.status === 402 || rEl.status === 429)) {
          engineState.elDead = true;
        }
      } catch (eEl) {}
    }

    // 2. Backup: Cartesia Sonic-3 (verified active male voice, zero 2.9MB voice-list delay)
    if (cartKey && !engineState.cartDead) {
      try {
        var cartUrl = (isHttpHosted() && cartKey === '__SERVER_PROXY__')
          ? '/api/proxy/cartesia-tts'
          : 'https://api.cartesia.ai/tts/bytes';
        var rCart = await fetchWithTimeout(cartUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-API-Key': cartKey,
            'Cartesia-Version': '2024-06-10'
          },
          body: JSON.stringify({
            model_id: 'sonic-3',
            transcript: chunkText,
            voice: { mode: 'id', id: VERIFIED_CARTESIA_MALE },
            language: targetLang,
            output_format: { container: 'mp3', bit_rate: 128000, sample_rate: 44100 }
          })
        }, 16000);
        if (rCart && rCart.ok) {
          var bCart = await rCart.blob();
          if (bCart && bCart.size > 1000) return bCart;
        } else if (rCart && (rCart.status === 401 || rCart.status === 402 || rCart.status === 429)) {
          engineState.cartDead = true;
        }
      } catch (eCart) {}
    }
    return null;
  }

  function playAudioBlob(blob, mySession) {
    return new Promise(function (resolve) {
      if (mySession !== voiceSessionId || !blob) return resolve(false);
      if (activeAudio) {
        try { activeAudio.onended = null; activeAudio.onerror = null; activeAudio.pause(); } catch (e) {}
        activeAudio = null;
      }
      if (activeAudioUrl) {
        try { URL.revokeObjectURL(activeAudioUrl); } catch (e) {}
        activeAudioUrl = null;
      }
      activeAudioUrl = URL.createObjectURL(blob);
      activeAudio = new Audio(activeAudioUrl);
      activeAudio.playbackRate = 1.04;
      try {
        activeAudio.preservesPitch = true;
        activeAudio.webkitPreservesPitch = true;
        activeAudio.mozPreservesPitch = true;
      } catch (ep) {}
      var settled = false;
      var done = function (ok) {
        if (settled) return;
        settled = true;
        resolve(ok);
      };
      activeAudio.onended = function () { done(true); };
      activeAudio.onerror = function () { done(false); };
      var p = activeAudio.play();
      if (p && typeof p.then === 'function') {
        p.catch(function () { done(false); });
      }
    });
  }

  var pinnedUtterances = [];
  function speakBrowserChunked(text, targetLang, mySession) {
    return new Promise(function (resolve) {
      if (typeof window === 'undefined' || !window.speechSynthesis || typeof SpeechSynthesisUtterance === 'undefined') {
        return resolve(false);
      }
      var miniChunks = splitSpeechChunks(text, 140);
      if (!miniChunks.length) return resolve(false);
      var voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
      var prefVoice = voices.find(function (v) { return v.lang && v.lang.toLowerCase().indexOf(targetLang) === 0; });
      pinnedUtterances = [];
      var idx = 0;
      function next() {
        if (mySession !== voiceSessionId) { pinnedUtterances = []; return resolve(false); }
        if (idx >= miniChunks.length) { pinnedUtterances = []; return resolve(true); }
        var u = new SpeechSynthesisUtterance(miniChunks[idx++]);
        u.lang = targetLang === 'en' ? 'en-US' : 'tr-TR';
        u.rate = 1.02;
        u.pitch = 1.0;
        if (prefVoice) u.voice = prefVoice;
        pinnedUtterances.push(u);
        u.onend = function () {
          if (mySession !== voiceSessionId) return resolve(false);
          setTimeout(next, 65);
        };
        u.onerror = function () {
          if (mySession !== voiceSessionId) return resolve(false);
          setTimeout(next, 65);
        };
        try { window.speechSynthesis.speak(u); } catch (e) { pinnedUtterances = []; resolve(false); }
      }
      next();
    });
  }

  async function playGovernorVoiceBriefing(text, lang, onState) {
    stopGovernorVoiceBriefing();
    var mySession = voiceSessionId;
    var targetLang = lang === 'en' ? 'en' : 'tr';
    var notify = typeof onState === 'function' ? onState : function () {};
    var cleanText = sanitizeVoiceTranscript(text, targetLang);
    if (!cleanText) {
      notify('idle');
      return { ok: false };
    }

    var chunks = splitSpeechChunks(cleanText, 480);
    if (!chunks.length) {
      notify('idle');
      return { ok: false };
    }

    var vault = loadVault();
    notify('loading');

    await refreshServerStatus(false);
    if (mySession !== voiceSessionId) return { ok: false };

    var elKey = vault.ELEVENLABS_API_KEY || (serverVaultStatus.elevenlabs ? '__SERVER_PROXY__' : '');
    var cartKey = vault.CARTESIA_API_KEY || (serverVaultStatus.cartesia ? '__SERVER_PROXY__' : '');
    var engineState = { elDead: !elKey, cartDead: !cartKey };
    var startedPlaying = false;

    if (!engineState.elDead || !engineState.cartDead) {
      var nextBlobPromise = fetchCloudAudioChunk(chunks[0], targetLang, elKey, cartKey, engineState);
      for (var i = 0; i < chunks.length; i++) {
        if (mySession !== voiceSessionId) return { ok: false };
        var blob = await nextBlobPromise;
        if (mySession !== voiceSessionId) return { ok: false };

        if (blob) {
          // Prefetch next chunk in parallel while current chunk plays
          if (i + 1 < chunks.length && (!engineState.elDead || !engineState.cartDead)) {
            nextBlobPromise = fetchCloudAudioChunk(chunks[i + 1], targetLang, elKey, cartKey, engineState);
          } else {
            nextBlobPromise = Promise.resolve(null);
          }
          if (!startedPlaying) {
            startedPlaying = true;
            notify('playing');
          }
          var playedOk = await playAudioBlob(blob, mySession);
          if (mySession !== voiceSessionId) return { ok: false };
          if (!playedOk) {
            // Audio autoplay blocked or decode failed: hand remaining text to chunked browser TTS
            var rest = chunks.slice(i).join(' ');
            await speakBrowserChunked(rest, targetLang, mySession);
            break;
          }
        } else {
          // Cloud quota exhausted or unreachable: seamlessly finish remaining chunks via browser TTS
          var remainingTxt = chunks.slice(i).join(' ');
          if (!startedPlaying) {
            startedPlaying = true;
            notify('playing');
          }
          await speakBrowserChunked(remainingTxt, targetLang, mySession);
          break;
        }
      }
      if (mySession === voiceSessionId) notify('idle');
      return { ok: startedPlaying };
    }

    // Pure offline / no cloud voice key configured: chunked browser TTS
    notify('playing');
    var brOk = await speakBrowserChunked(cleanText, targetLang, mySession);
    if (mySession === voiceSessionId) notify('idle');
    return { ok: brOk };
  }

  function buildDeterministicHeadlines(quarter, state, policy, prevState, isEn) {
    var dRate = prevState ? (state.policyRate - prevState.policyRate) : 0;
    var loan = Number(state.commercialLoanRate || (state.depositRate + 4)).toFixed(1);
    var cpi = Number(state.inflation).toFixed(1);
    var unemp = Number(state.unemployment).toFixed(1);
    var fx = Number(state.fxRate).toFixed(2);
    if (isEn) {
      return [
        (quarter === 0 ? 'Baseline' : ('Quarter ' + quarter)) + ' Credit Desk: Commercial loan rates stood at ' + loan + '% with the policy rate at ' + state.policyRate.toFixed(1) + '%.',
        (quarter === 0 ? 'Baseline' : ('Quarter ' + quarter)) + ' Households: Headline CPI at ' + cpi + '% and unemployment at ' + unemp + '% shape consumption budgets.',
        (quarter === 0 ? 'Baseline' : ('Quarter ' + quarter)) + ' Markets: Exchange rate trades near ' + fx + ' with sovereign CDS at ' + Math.round(state.cds) + ' bps.'
      ];
    }
    return [
      (quarter === 0 ? 'Başlangıç' : (quarter + '. Çeyrek')) + ' Kredi Piyasası: Ticari kredi faizleri %' + loan + ' düzeyinde oluştu (Politika faizi %' + state.policyRate.toFixed(1) + (dRate ? ', değişim ' + (dRate > 0 ? '+' : '') + dRate.toFixed(1) + ' puan' : '') + ').',
      (quarter === 0 ? 'Başlangıç' : (quarter + '. Çeyrek')) + ' Hanehalkı Nabzı: Yıllık enflasyon %' + cpi + ', işsizlik %' + unemp + ' bandında; hane bütçeleri yeniden dengeleniyor.',
      (quarter === 0 ? 'Başlangıç' : (quarter + '. Çeyrek')) + ' Piyasalar: Döviz kuru ' + fx + ' seviyesinde, ülke risk primi (CDS) ' + Math.round(state.cds) + ' baz puan.'
    ];
  }

  // Multi-Source Selected Global Economies Data Calibration (with granular Data Provenance per metric)
  var _weeklyMacroSnapshotCache = null;

  async function loadWeeklyMacroSnapshot() {
    if (_weeklyMacroSnapshotCache) return _weeklyMacroSnapshotCache;
    if (typeof fetch !== 'function') return null;
    try {
      var r = await fetchWithTimeout('data/live_macro_snapshot.json', { cache: 'no-cache' }, 4000);
      if (r && r.ok) {
        var j = await r.json();
        if (j && j.countries) {
          _weeklyMacroSnapshotCache = j;
          return j;
        }
      }
    } catch (_) {}
    return null;
  }

  async function fetchG20MacroData(countryCode) {
    var M = root.EconChessMath;
    var list = (M && M.G20_COUNTRIES) ? M.G20_COUNTRIES : [];
    var entry = list.find(function (c) { return c.code === countryCode; }) || list[0];
    if (!entry) return { ok: false };
    var merged = JSON.parse(JSON.stringify(entry.state));
    merged.countryCode = entry.code;
    var liveSources = [];
    var provenance = {
      inflation: { type: 'baseline', sourceTr: 'Resmi Ulusal İstatistik Bazı', sourceEn: 'Official National Statistics Baseline', date: '2026-12' },
      policyRate: { type: 'baseline', sourceTr: 'Merkez Bankası Resmi Bazı', sourceEn: 'Central Bank Official Baseline', date: '2026-12' },
      gdpGrowth: { type: 'baseline', sourceTr: 'Ulusal Hesaplar Bazı', sourceEn: 'National Accounts Baseline', date: '2026-Q3' },
      unemployment: { type: 'baseline', sourceTr: 'İşgücü İstatistikleri Bazı', sourceEn: 'Labor Force Statistics Baseline', date: '2026-10' },
      cds: { type: 'baseline', sourceTr: 'Piyasa Risk Primi Bazı', sourceEn: 'Market Risk Spread Baseline', date: '2026-12' },
      budgetBalance: { type: 'baseline', sourceTr: 'Hazine Maliye Bazı', sourceEn: 'Treasury Fiscal Baseline', date: '2026-12' },
      debtGdp: { type: 'baseline', sourceTr: 'Kamu Borç İstatistikleri', sourceEn: 'Public Debt Statistics', date: '2026' },
      fxRate: { type: 'baseline', sourceTr: 'Döviz Kuru Bazı', sourceEn: 'FX Reference Baseline', date: '2026-12' }
    };

    if (entry.code === 'TR') {
      provenance.policyRate = { type: 'baseline', sourceTr: 'TCMB Resmi Politika Faizi', sourceEn: 'CBRT Official Policy Rate', date: '2026-12-10' };
      provenance.inflation = { type: 'baseline', sourceTr: 'TÜİK Yıllık TÜFE', sourceEn: 'TurkStat Annual CPI', date: '2026-11' };
      provenance.unemployment = { type: 'baseline', sourceTr: 'TÜİK İşgücü İstatistikleri', sourceEn: 'TurkStat Labor Force', date: '2026-10' };
      provenance.gdpGrowth = { type: 'baseline', sourceTr: 'TÜİK Dönemsel GSYH', sourceEn: 'TurkStat Quarterly GDP', date: '2026-Q3' };
    }

    // 0. Weekly Auto-Updated Official Snapshot (TCMB EVDS3 + FRED + IMF + ECB FX)
    try {
      var snap = await loadWeeklyMacroSnapshot();
      var snapC = (snap && snap.countries && snap.countries[entry.code]) ? snap.countries[entry.code] : null;
      if (snapC) {
        var snapFields = ['populationM', 'fxRate', 'fxReserves', 'policyRate', 'inflation', 'unemployment', 'debtGdp', 'gdp', 'currentAccount'];
        for (var sf = 0; sf < snapFields.length; sf++) {
          var fkKey = snapFields[sf];
          if (typeof snapC[fkKey] === 'number' && Number.isFinite(snapC[fkKey])) {
            merged[fkKey] = snapC[fkKey];
            var srcMeta = snapC.sources && snapC.sources[fkKey];
            if (srcMeta && provenance[fkKey]) {
              provenance[fkKey] = {
                type: 'live',
                sourceTr: srcMeta.source + ' (Haftalık)',
                sourceEn: srcMeta.source + ' (Weekly)',
                date: srcMeta.date || snap.updatedDate || '2027'
              };
            }
          }
        }
        if (snap.updatedDate) liveSources.push('Haftalık Resmi Veri (' + snap.updatedDate + ')');
      }
    } catch (_) {}

    // 1. Live FX Rate via ECB Frankfurter
    if (entry.currency && entry.currency !== 'USD' && isHttpHosted()) {
      try {
        var fxUrl = '/api/proxy/fx?from=USD&to=' + encodeURIComponent(entry.currency);
        var rFx = await fetchWithTimeout(fxUrl, {}, 5000);
        if (rFx && rFx.ok) {
          var jFx = await rFx.json();
          if (jFx && jFx.rates && Number.isFinite(jFx.rates[entry.currency])) {
            merged.fxRate = Math.round(jFx.rates[entry.currency] * 100) / 100;
            liveSources.push('ECB FX (' + jFx.date + ')');
            provenance.fxRate = { type: 'live', sourceTr: 'ECB Canlı Döviz Kuru', sourceEn: 'ECB Live FX Feed', date: jFx.date || '2026' };
          }
        }
      } catch (e) {}
    }

    // 2. Live FRED Policy Rate (non-TR)
    if (entry.fredRate && entry.code !== 'TR') {
      try {
        await refreshServerStatus(false);
        var vault = loadVault();
        var fk = vault.FRED_API_KEY || (serverVaultStatus.fred ? '__SERVER_PROXY__' : '');
        if (fk) {
          var fQs = 'series_id=' + encodeURIComponent(entry.fredRate) + '&api_key=' + encodeURIComponent(fk) + '&file_type=json&sort_order=desc&limit=3';
          var fUrl = isHttpHosted() ? ('/api/proxy/fred?' + fQs) : ('https://api.stlouisfed.org/fred/series/observations?' + fQs);
          var rFr = await fetchWithTimeout(fUrl, {}, 6000);
          if (rFr && rFr.ok) {
            var jFr = await rFr.json();
            var obs = (jFr && jFr.observations) || [];
            for (var i = 0; i < obs.length; i++) {
              var num = parseFloat(obs[i].value);
              if (Number.isFinite(num)) {
                merged.policyRate = Math.round(num * 100) / 100;
                liveSources.push('FRED (' + obs[i].date + ')');
                provenance.policyRate = { type: 'live', sourceTr: 'FRED Canlı Politika Faizi', sourceEn: 'FRED Live Policy Rate', date: obs[i].date };
                break;
              }
            }
          }
        }
      } catch (e) {}
    }

    // 3. Live World Bank Public Debt/GDP (non-TR)
    if (entry.iso3 && entry.code !== 'TR') {
      try {
        var wbUrl = isHttpHosted()
          ? ('/api/proxy/worldbank?country=' + entry.iso3 + '&indicator=GC.DOD.TOTL.GD.ZS')
          : ('https://api.worldbank.org/v2/country/' + entry.iso3 + '/indicator/GC.DOD.TOTL.GD.ZS?format=json&mrv=2');
        var rWb = await fetchWithTimeout(wbUrl, {}, 5000);
        if (rWb && rWb.ok) {
          var jWb = await rWb.json();
          if (Array.isArray(jWb) && Array.isArray(jWb[1])) {
            for (var w = 0; w < jWb[1].length; w++) {
              if (jWb[1][w] && Number.isFinite(jWb[1][w].value)) {
                merged.debtGdp = Math.round(jWb[1][w].value * 10) / 10;
                liveSources.push('World Bank (' + jWb[1][w].date + ')');
                provenance.debtGdp = { type: 'live', sourceTr: 'Dünya Bankası Canlı Seri', sourceEn: 'World Bank Live Series', date: String(jWb[1][w].date) };
                break;
              }
            }
          }
        }
      } catch (e) {}
    }

    return {
      ok: true,
      country: entry,
      state: merged,
      policy: Object.assign({}, entry.policy, { policyRate: merged.policyRate }),
      institutional: Object.assign({}, entry.institutional),
      liveSources: liveSources,
      provenance: provenance
    };
  }


  // Faz 3 (v9.4) + v1.6.4 (EC-BUG-001/002/019): Exact Delta Direction Lock + Rapid-Click Debounce & 429 Cooldown
  var _lastPulseCallAt = 0;
  var _pulse429CooldownUntil = 0;
  var _pulseSeqId = 0;

  async function generateQuarterPulse(quarter, state, policy, prevState, agents, lang) {
    var isEn = lang === 'en';
    var mySeq = ++_pulseSeqId;
    var now = Date.now();
    var rr = (Number(policy.policyRate || 0) - Number(state.inflation || 0)).toFixed(1);
    var dRateNum = prevState ? (Number(policy.policyRate || 0) - Number(prevState.policyRate || 0)) : 0;
    var dCpiNum = prevState ? (Number(state.inflation || 0) - Number(prevState.inflation || 0)) : 0;
    var dCdsNum = prevState ? Math.round(Number(state.cds || 0) - Number(prevState.cds || 0)) : 0;
    var dFxPctNum = (prevState && Number(prevState.fxRate) > 0) ? (((Number(state.fxRate) - Number(prevState.fxRate)) / Number(prevState.fxRate)) * 100) : 0;
    var dRate = dRateNum.toFixed(1);
    var dCpi = dCpiNum.toFixed(1);
    var cdsDir = dCdsNum < -1 ? ('FELL by ' + dCdsNum + ' bp') : (dCdsNum > 1 ? ('ROSE by +' + dCdsNum + ' bp') : 'UNCHANGED (0 bp)');
    var fxDir = dFxPctNum < -0.1 ? ('APPRECIATED ' + dFxPctNum.toFixed(2) + '%') : (dFxPctNum > 0.1 ? ('DEPRECIATED +' + dFxPctNum.toFixed(2) + '%') : 'FLAT (0.0%)');
    var topStress = (agents || []).slice().sort(function (a, b) { return (b.stress || 0) - (a.stress || 0); })[0];
    var topRole = topStress ? (isEn ? topStress.roleEn : topStress.roleTr) : (isEn ? 'households' : 'hanehalkı');

    var cdsMoveTr = dCdsNum < -1 ? (Math.abs(dCdsNum) + ' baz puan gerileyerek ' + Math.round(state.cds) + ' baz puana indi') : (dCdsNum > 1 ? ('+' + dCdsNum + ' baz puan artarak ' + Math.round(state.cds) + ' baz puana çıktı') : (Math.round(state.cds) + ' baz puan düzeyinde yatay kaldı'));
    var fallbackText = isEn
      ? ((quarter === 0 ? 'Baseline' : ('Quarter ' + quarter)) + ' Board & Market Pulse: Policy rate stands at ' + Number(policy.policyRate).toFixed(1) + '% (simple real rate ' + (Number(rr) >= 0 ? '+' : '') + rr + '%), CPI at ' + Number(state.inflation).toFixed(1) + '%, FX ' + fxDir.toLowerCase() + ', and CDS ' + cdsDir.toLowerCase() + ' to ' + Math.round(state.cds) + ' bp. Highest pressure is felt by ' + topRole + '.')
      : ((quarter === 0 ? 'Başlangıç' : (quarter + '. Çeyrek')) + ' Kurul & Piyasa Nabzı: Politika faizi %' + Number(policy.policyRate).toFixed(1) + ' (basit reel faiz ' + (Number(rr) >= 0 ? '+' : '') + '%' + rr + '), TÜFE %' + Number(state.inflation).toFixed(1) + ' ve ülke risk primi (CDS) ' + cdsMoveTr + '. En yoğun bilanço baskısı ' + topRole + ' kesiminde hissediliyor.');

    // Prevent Instant-Mode 429 storms: throttle rapid clicks (<1400ms) and honor 25s cooldown after any 429
    var isRapidClick = (now - _lastPulseCallAt) < 1400;
    _lastPulseCallAt = now;
    if (now < _pulse429CooldownUntil || isRapidClick) {
      return { isLive: false, text: fallbackText };
    }

    var sysPrompt = isEn
      ? 'You are the EconChess live Monetary Policy Desk analyst. Write exactly 2 crisp, natural, insightful sentences summarizing how markets and households reacted this quarter. STRICT DIRECTION RULE: You MUST follow the exact sign of CDS_CHANGE and FX_CHANGE below (if CDS FELL, NEVER say it rose; if FX APPRECIATED, NEVER say it surged/depreciated). No emojis, no bullet lists, no A01-A12 codes, never put % before bp or REER.'
      : 'Sen EconChess canlı Para Politikası Masası analistisin. Bu çeyrekte piyasaların ve hanehalkının karara nasıl tepki verdiğini tam 2 akıcı, vurucu ve somut Türkçe cümleyle özetle. KESİN YÖN KURALI: Aşağıdaki CDS_CHANGE ve FX_CHANGE yön işaretlerine %100 uy (CDS FELL diyorsa ASLA yükseldi yazma; FX APPRECIATED diyorsa ASLA kur fırladı yazma). Emoji, madde işareti, A01-A12 kodu kullanma; baz puan veya REER önüne asla % koyma.';
    var userPrompt = 'Quarter: Q' + quarter +
      ' | PolicyRate=' + Number(policy.policyRate).toFixed(1) + '% (delta ' + dRate + 'pp)' +
      ' | SimpleRealRate=' + rr + '%' +
      ' | CPI=' + Number(state.inflation).toFixed(1) + '% (delta ' + dCpi + 'pp)' +
      ' | GDP=' + Number(state.gdpGrowth).toFixed(1) + '%' +
      ' | Unemp=' + Number(state.unemployment).toFixed(1) + '%' +
      ' | CDS=' + Math.round(state.cds) + ' bp (CDS_CHANGE: ' + cdsDir + ')' +
      ' | FX=' + Number(state.fxRate || 0).toFixed(2) + ' (FX_CHANGE: ' + fxDir + ')' +
      ' | MostStressed=' + topRole + ' (' + (topStress ? topStress.stress : 50) + '/100).';

    try {
      var res = await callMultiLlm(sysPrompt, userPrompt, { timeoutMs: 8000, maxTokens: 320 });
      if (mySeq !== _pulseSeqId) return { isLive: false, text: fallbackText };
      if (res && res.ok && res.text) {
        var clean = String(res.text).replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '').replace(/\s+/g, ' ').trim();
        // Deterministic direction sanity gate (EC-BUG-001): reject LLM pulse if it inverts CDS or FX direction
        var cdsInverted = (dCdsNum <= -5 && /(cds.{0,28}(yükseldi|fırladı|arttı|tırmandı|rose|jumped|surged))/i.test(clean)) ||
                          (dCdsNum >= 5 && /(cds.{0,28}(düştü|geriledi|indi|fell|dropped|eased))/i.test(clean));
        var fxInverted = (dFxPctNum <= -0.15 && /(kur.{0,24}(fırladı|sıçradı|sert yükseldi|surged|depreciated))/i.test(clean));
        if (!cdsInverted && !fxInverted && clean.length > 25 && (!isEn || !/[çğıöşüÇĞİÖŞÜ]/.test(clean))) {
          return { isLive: true, text: clean };
        }
      } else if (res && res.error && String(res.error).indexOf('429') >= 0) {
        _pulse429CooldownUntil = Date.now() + 25000;
      }
    } catch (e) {
      if (e && String(e.message || '').indexOf('429') >= 0) {
        _pulse429CooldownUntil = Date.now() + 25000;
      }
    }
    return { isLive: false, text: fallbackText };
  }


  // ============================================================================
  // v1.8.2 (AI Part 1 + 2): Unified Structured JSON Quarter Briefing + Cache + Mechanical Direction Sanity Gate
  // ============================================================================
  function buildBriefingCacheKey(quarter, nextState, policy, aiMode, lang, projectId) {
    var st = nextState || {};
    var pol = policy || {};
    return 'ec_brief_v192_' + [
      String(projectId || 'default'),
      String(lang || 'tr'),
      String(aiMode || 'fast'),
      'Q' + String(quarter || 0),
      Number(pol.policyRate || 0).toFixed(2),
      Number(pol.govSpending || 0).toFixed(1),
      Number(pol.taxWedge || 0).toFixed(0),
      Number(pol.bondOperation || 0).toFixed(1),
      Number(pol.tariffRate || 0).toFixed(1),
      Number(pol.dstiLimit || 0).toFixed(0),
      Number(st.inflation || 0).toFixed(2),
      Number(st.gdpGrowth || 0).toFixed(2),
      Math.round(st.cds || 0)
    ].join('|');
  }

  function isCrisisOrMajorEvent(prevState, nextState, policy, prevPolicy, shock, guidanceEval, equations) {
    if (shock) return true;
    if (nextState && nextState.terminalCollapse) return true;
    if (guidanceEval && guidanceEval.breach) return true;
    if (equations && equations.mandateBreach) return true;
    if (prevState && nextState) {
      if (Math.abs(Number(nextState.inflation || 0) - Number(prevState.inflation || 0)) >= 2.0) return true;
      if (Math.abs(Number(nextState.cds || 0) - Number(prevState.cds || 0)) >= 60) return true;
      if (Math.abs(Number(nextState.unemployment || 0) - Number(prevState.unemployment || 0)) >= 1.2) return true;
      if (Number(nextState.npl || 0) >= 10.0 || Number(nextState.car || 15) <= 10.0) return true;
      if (Number(nextState.trustIndex || 70) < 45) return true;
    }
    if (prevPolicy && policy) {
      if (Math.abs(Number(policy.policyRate || 0) - Number(prevPolicy.policyRate || 0)) >= 1.5) return true;
      if (Math.abs(Number(policy.govSpending || 0) - Number(prevPolicy.govSpending || 0)) >= 2.0) return true;
    }
    return false;
  }

  function buildDeterministicQuarterBriefing(quarter, prevState, nextState, policy, equations, shock, guidanceEval, lang, aiMode, prevPolicy) {
    var isEn = lang === 'en';
    var st = nextState || {};
    var prev = prevState || st;
    var pol = policy || {};
    var eq = equations || {};
    var curRate = Number(pol.policyRate !== undefined ? pol.policyRate : (st.policyRate || 0));
    var prevRate = prevPolicy && prevPolicy.policyRate !== undefined ? Number(prevPolicy.policyRate) : Number(prev.policyRate !== undefined ? prev.policyRate : curRate);
    var dRate = curRate - prevRate;
    var dPi = Number(st.inflation || 0) - Number(prev.inflation || 0);
    var dGdp = Number(st.gdpGrowth || 0) - Number(prev.gdpGrowth || 0);
    var dCds = Math.round(Number(st.cds || 0) - Number(prev.cds || 0));
    var dFx = prev.fxRate > 0 ? ((Number(st.fxRate || 0) - Number(prev.fxRate || 0)) / Number(prev.fxRate || 1)) * 100 : 0;
    var realR = isFinite(Number(eq.realRate)) ? Number(eq.realRate) : (curRate - Number(st.inflation || 0));
    var taylorR = isFinite(Number(eq.taylorRate)) ? Number(eq.taylorRate) : (2.0 + Number(st.inflation || 0));
    var taylorGap = isFinite(Number(eq.taylorGap)) ? Number(eq.taylorGap) : (curRate - taylorR);
    var fiscImp = isFinite(Number(eq.fiscalImpulse)) ? Number(eq.fiscalImpulse) : 0;
    var credImp = isFinite(Number(eq.creditImpulse)) ? Number(eq.creditImpulse) : 0;
    var uipDep = isFinite(Number(eq.uipDepreciation)) ? Number(eq.uipDepreciation) : dFx;
    var trustNow = Math.round(st.trustIndex !== undefined ? st.trustIndex : (st.credibility || 65));
    var isExtremeCut = dRate <= -15;
    var isExtremeHike = dRate >= 15;

    var bondOp = Number(pol.bondOperation || 0);
    var leadTr = '';
    var leadEn = '';
    if (isExtremeCut) {
      leadTr = quarter + '. Çeyrekte politika faizini tek hamlede ' + Math.abs(dRate).toFixed(1) + ' puan birden indirip %' + curRate.toFixed(1) + ' seviyesine çekmen piyasada sert bir politika şoku yarattı (reel faiz ' + realR.toFixed(1) + ' puan, CDS ' + Math.round(st.cds || 0) + ' bp, güven ' + trustNow + '/100).';
      leadEn = 'Slashing the policy rate by ' + Math.abs(dRate).toFixed(1) + ' pp in Quarter ' + quarter + ' down to ' + curRate.toFixed(1) + '% triggered an acute policy shock (real rate ' + realR.toFixed(1) + ' pp, CDS ' + Math.round(st.cds || 0) + ' bp, trust ' + trustNow + '/100).';
    } else if (isExtremeHike) {
      leadTr = quarter + '. Çeyrekte politika faizini tek hamlede +' + dRate.toFixed(1) + ' puan sıçratarak %' + curRate.toFixed(1) + ' düzeyine çıkarman kredi kanalında ani duruş şoku yarattı (reel faiz +' + realR.toFixed(1) + ' puan, büyüme %' + Number(st.gdpGrowth || 0).toFixed(1) + ', güven ' + trustNow + '/100).';
      leadEn = 'Hiking the policy rate by +' + dRate.toFixed(1) + ' pp in Quarter ' + quarter + ' to ' + curRate.toFixed(1) + '% triggered a sudden-stop credit shock (real rate +' + realR.toFixed(1) + ' pp, growth ' + Number(st.gdpGrowth || 0).toFixed(1) + '%, trust ' + trustNow + '/100).';
    } else if (realR >= 4.0) {
      leadTr = quarter + '. Çeyrekte %' + curRate.toFixed(1) + ' faizle parasal duruş belirgin biçimde sıkı (+' + realR.toFixed(1) + 'p reel); enflasyon (%' + Number(st.inflation || 0).toFixed(1) + ') frenlenirken kredi kanalı iç talebi soğutuyor.';
      leadEn = 'In Quarter ' + quarter + ', your ' + curRate.toFixed(1) + '% policy rate keeps monetary conditions tight (+' + realR.toFixed(1) + ' pp real), leaning against ' + Number(st.inflation || 0).toFixed(1) + '% CPI while cooling domestic credit.';
    } else if (realR < 0) {
      leadTr = quarter + '. Çeyrekte reel getiri negatif bölgede (' + realR.toFixed(1) + 'p, TÜFE %' + Number(st.inflation || 0).toFixed(1) + ') kaldığı için tasarruf sahipleri yerel paradan uzaklaşıyor; kur (' + Number(st.fxRate || 0).toFixed(2) + ') ve fiyatlama beklentileri kırılgan.';
      leadEn = 'In Quarter ' + quarter + ', negative real returns (' + realR.toFixed(1) + ' pp against ' + Number(st.inflation || 0).toFixed(1) + '% CPI) push savers out of local currency and destabilize FX (' + Number(st.fxRate || 0).toFixed(2) + ') expectations.';
    } else {
      leadTr = quarter + '. Çeyrekte dengeli politika bileşimi izleniyor (faiz %' + curRate.toFixed(1) + ', TÜFE %' + Number(st.inflation || 0).toFixed(1) + ', büyüme %' + Number(st.gdpGrowth || 0).toFixed(1) + '); dezenflasyon hızı ile istihdam maliyeti arasındaki denge korunuyor.';
      leadEn = 'Quarter ' + quarter + ' maintains a balanced policy mix (rate ' + curRate.toFixed(1) + '%, CPI ' + Number(st.inflation || 0).toFixed(1) + '%, GDP ' + Number(st.gdpGrowth || 0).toFixed(1) + '%), trading off disinflation pace against employment cost.';
    }
    if (Math.abs(bondOp) >= 2.0) {
      leadTr += (bondOp > 0
        ? ' Tahvil alımıyla piyasaya ek likidite verilmesi kredi koşullarını gevşetiyor.'
        : ' Tahvil satımıyla piyasadan likidite çekilmesi finansal koşulları ek olarak sıkılaştırıyor.');
    }
    var equationAutopsy = isEn ? leadEn : leadTr;

    var reactionTr = isExtremeCut
      ? 'Piyasalar ' + Math.abs(dRate).toFixed(1) + ' puanlık ani faiz çöküşünü öngörülemezlik şoku olarak fiyatladı; döviz kuru ' + Number(st.fxRate || 0).toFixed(2) + ' bandına sıçrarken CDS ' + Math.round(st.cds || 0) + ' bp düzeyinde alarm veriyor.'
      : (isExtremeHike
        ? 'Tek çeyrekte +' + dRate.toFixed(1) + ' puanlık sert faiz şoku reel sektörde kredi talebini bıçak gibi kesti; işletme sermayesi ve takipteki kredi (NPL %' + Number(st.npl || 0).toFixed(1) + ') baskısı anında tırmandı.'
        : (dPi < -0.5
          ? quarter + '. Çeyrekte enflasyonun %' + Number(st.inflation || 0).toFixed(1) + ' düzeyine gerilemesi hanehalkına kısmi nefes aldırdı; ancak %' + Number(st.commercialLoanRate || curRate).toFixed(1) + ' kredi maliyeti yeni yatırımları frenliyor.'
          : (dPi > 0.5
            ? quarter + '. Çeyrekte enflasyonun %' + Number(st.inflation || 0).toFixed(1) + ' bandına yükselmesi geçim kaygısını büyüttü; firmalar kur (' + Number(st.fxRate || 0).toFixed(2) + ') ve maliyet artışlarını etiketlere hızla yansıtıyor.'
            : quarter + '. Çeyrekte piyasa güveni ' + trustNow + '/100 seviyesinde; hanehalkı ve şirketler mevcut %' + curRate.toFixed(1) + ' faiz duruşunun kalıcı olup olmayacağını test ediyor.')));

    var lagTr = '';
    if (isExtremeCut) {
      lagTr = 'Bu büyüklükte bir faiz indirim şokunun yıkıcı faturası 2 çeyrek içinde ağırlaşarak gelir: Kırılan beklentiler ve kur geçişkenliği enflasyonu yeniden tırmandırırken rezerv tamponu (' + Number(st.reserveMonths || 0).toFixed(1) + ' ay) hızla eriyebilir.';
    } else if (isExtremeHike) {
      lagTr = 'Şok faiz artışının asıl daraltıcı dalgası 2–3 çeyrek sonra vuracak: İç talep ve yatırım sert daralırken işsizlik (%' + Number(st.unemployment || 0).toFixed(1) + ') ve bankacılık NPL oranı (%' + Number(st.npl || 0).toFixed(1) + ') keskin yükselebilir.';
    } else if (realR >= 5.0) {
      lagTr = 'Sıkı para politikasının (+' + realR.toFixed(1) + 'p reel) asıl etkisi 2–3 çeyrek gecikmeyle gelir: İlerleyen çeyreklerde enflasyon aşağı çekilirken büyümede (%' + Number(st.gdpGrowth || 0).toFixed(1) + ') soğuma ve işsizlikte artış riski izlenmeli.';
    } else if (realR < 0 && Number(st.gdpGrowth || 0) < 1.0) {
      lagTr = 'Negatif reel faize (' + realR.toFixed(1) + 'p) rağmen büyüme zayıf (%' + Number(st.gdpGrowth || 0).toFixed(1) + ') ve enflasyon yüksek (stagflasyon): Çıpalanmayan beklentiler 2–3 çeyrek içinde kur geçişkenliğiyle daralmayı derinleştirebilir.';
    } else if (realR < 0 || Number(st.inflation || 0) > 15) {
      lagTr = 'Gecikmeli aktarım burada aleyhine çalışabilir: ' + quarter + '. Çeyrekte çıpalanmayan beklentiler (güven ' + trustNow + '/100) 2 çeyrek sonra yapışkan enflasyon ve kur baskısı olarak geri dönebilir.';
    } else if (Number(st.currentAccount || 0) < -4.0 || Number(st.reserveMonths || 5) < 3.5) {
      lagTr = 'Dış denge ve rezerv tamponu (' + Number(st.reserveMonths || 0).toFixed(1) + ' ay) inceliyor; 2–3 çeyrek içinde CDS (' + Math.round(st.cds || 0) + ' bp) artarsa kur üzerinden yeni maliyet dalgası tetiklenebilir.';
    } else {
      lagTr = 'Alınan kararların etkisinin yaklaşık yarısı 2. çeyrekte hissedilir; şu an gördüğün ' + quarter + '. Çeyrek tablosu geçişin ilk ayağı, ani yön değişimleri dengeyi bozabilir.';
    }

    var questionTr = '';
    if (isExtremeCut || isExtremeHike) {
      questionTr = 'Tek çeyrekte faizi ' + (dRate > 0 ? '+' : '') + dRate.toFixed(1) + ' puan savurarak piyasa güvenini ' + trustNow + '/100 seviyesine indirdin. Bir sonraki çeyrekte öngörülebilir, kademeli bir patikaya dönüp güveni nasıl onaracaksın?';
    } else if (Number(st.inflation || 0) > 12 && Number(st.unemployment || 0) > 9.5) {
      questionTr = 'Hem enflasyon (%' + Number(st.inflation || 0).toFixed(1) + ') hem işsizlik (%' + Number(st.unemployment || 0).toFixed(1) + ') yüksek (stagflasyon). Önümüzdeki iki çeyrekte önceliğin fiyat istikrarı mı yoksa istihdam mı olacak?';
    } else if (Number(st.inflation || 0) > 10) {
      questionTr = 'Enflasyonu (%' + Number(st.inflation || 0).toFixed(1) + ') kalıcı olarak indirmek için kısa vadeli büyüme kaybına ne kadar katlanmaya hazırsın? Maliye politikasını aynı yöne çekebilir misin?';
    } else if (Number(st.unemployment || 0) > 10 || Number(st.gdpGrowth || 0) < 0.5) {
      questionTr = 'Ekonomi soğuyor (büyüme %' + Number(st.gdpGrowth || 0).toFixed(1) + ') ve işsizlik artıyor. Enflasyon beklentilerini yeniden bozmadan üretimi hangi araçla destekleyeceksin?';
    } else {
      questionTr = 'Mevcut istikrarı (güven ' + trustNow + '/100) korumak için bir sonraki çeyrekte erken gevşeme tuzağına düşmeden beklentileri nasıl yöneteceksin?';
    }

    var mpcVoices = isEn ? [
      {
        role: 'Market & Expectations Impact',
        stance: 'dove',
        comment: (dPi < -0.5)
          ? 'Households and firms are starting to notice slower price pressures, though tighter financing keeps spending and investment cautious.'
          : 'Pricing behavior and household expectations remain watchful; markets are testing whether this policy stance will persist.'
      },
      {
        role: 'What Awaits in 2–3 Quarters?',
        stance: 'stability',
        comment: (realR >= 5.0)
          ? 'Policy works with a 2–3 quarter lag: today’s tightness will cool inflation later, but watch for delayed output slowdown and rising unemployment.'
          : ((realR < 0 && Number(st.gdpGrowth || 0) < 1.0)
            ? 'Growth is stalling despite loose monetary policy (stagflation risk): unanchored expectations can feed FX pass-through and wider credit spreads over the next 2–3 quarters.'
            : 'Half of a policy shift hits in Quarter 2: unanchored expectations or reserve strain today can surface as FX pass-through two quarters ahead.')
      },
      {
        role: 'Question to Ask Yourself',
        stance: 'hawk',
        comment: (Number(st.inflation || 0) > 10)
          ? 'What is your top priority over the next two quarters: anchoring inflation permanently, or cushioning short-term growth and jobs?'
          : 'How will you preserve credibility and avoid easing too early before expectations fully settle?'
      }
    ] : [
      { role: 'Piyasa ve Beklenti Etkisi', stance: 'dove', comment: reactionTr },
      { role: '2–3 Çeyrek Sonra Ne Olabilir?', stance: 'stability', comment: lagTr },
      { role: 'Kendine Sorman Gereken Soru', stance: 'hawk', comment: questionTr }
    ];

    var riskFlags = [];
    if (shock) riskFlags.push(isEn ? ('Active Shock: ' + (shock.nameEn || shock.name || 'Macro Shock')) : ('Aktif Şok: ' + (shock.name || shock.labelTr || 'Makro Şok')));
    if (guidanceEval && guidanceEval.breach) riskFlags.push(isEn ? 'Forward guidance contradiction lowered credibility' : 'Sözlü yönlendirme ile kararın çelişmesi güveni düşürdü');
    if (Number(st.npl || 0) >= 10 || Number(st.car || 15) <= 10.5) riskFlags.push(isEn ? 'Bank capital buffer is thinning' : 'Bankacılık sermaye tamponu inceliyor, takipteki krediler artıyor');
    if (Number(st.cds || 0) >= 500) riskFlags.push(isEn ? 'Country risk premium (CDS) is in stress zone' : 'Ülke risk primi (CDS) stres bölgesinde; dış borçlanma pahalılaşıyor');
    if (Number(st.trustIndex || 70) < 45) riskFlags.push(isEn ? 'Low credibility is weakening policy transmission' : 'Düşük güven nedeniyle faiz kararlarının piyasaya etkisi zayıflıyor');

    var riskNote = riskFlags.length
      ? riskFlags.join(' • ')
      : (isEn
        ? ('System is currently stable; keep an eye on Credibility (' + Math.round(st.trustIndex || 68) + '/100) and Public Debt/GDP (' + Number(st.debtGdp || 0).toFixed(1) + '%).')
        : ('Acil bir kriz sinyali yok; Güven Endeksini (' + Math.round(st.trustIndex || 68) + '/100) ve Kamu Borcu/GSYH oranını (%' + Number(st.debtGdp || 0).toFixed(1) + ') dengede tutmaya odaklan.'));

    return {
      lang: isEn ? 'en' : 'tr',
      mode: aiMode || 'fast',
      isLive: false,
      source: 'deterministic',
      sanityPassed: true,
      quarter: quarter,
      equationAutopsy: equationAutopsy,
      mpcVoices: mpcVoices,
      riskNote: riskNote,
      text: equationAutopsy,
      groundingMetrics: {
        cpi: Number(st.inflation || 0),
        gdpGrowth: Number(st.gdpGrowth || 0),
        cds: Math.round(st.cds || 0),
        realRate: Number(realR.toFixed(2)),
        taylorRate: Number(taylorR.toFixed(2)),
        npl: Number(st.npl || 0),
        car: Number(st.car || 0),
        trustIndex: Math.round(st.trustIndex || 68)
      }
    };
  }

  function verifyBriefingConsistency(parsed, prevState, nextState, policy, prevPolicy, lang) {
    if (!parsed || typeof parsed !== 'object') return { ok: false, reason: 'invalid_json' };
    var autopsy = String(parsed.equationAutopsy || '').trim();
    var riskNote = String(parsed.riskNote || '').trim();
    var voices = Array.isArray(parsed.mpcVoices) ? parsed.mpcVoices : [];
    if (autopsy.length < 30 || voices.length < 2 || riskNote.length < 10) {
      return { ok: false, reason: 'incomplete_schema' };
    }
    var fullText = (autopsy + ' ' + riskNote + ' ' + voices.map(function (v) { return String((v && v.comment) || ''); }).join(' ')).toLowerCase();
    var prev = prevState || nextState || {};
    var st = nextState || {};
    var dCds = Number(st.cds || 0) - Number(prev.cds || 0);
    var dInf = Number(st.inflation || 0) - Number(prev.inflation || 0);
    var dRate = (prevPolicy && policy) ? (Number(policy.policyRate || 0) - Number(prevPolicy.policyRate || 0)) : 0;

    // Mechanical direction sanity checks (zero hallucinated direction flips!)
    if (dCds >= 25 && /(cds.{0,22}(düştü|geriledi|azaldı|fell|dropped|declined))/.test(fullText)) {
      return { ok: false, reason: 'cds_direction_inverted' };
    }
    if (dCds <= -25 && /(cds.{0,22}(yükseldi|sıçradı|arttı|rose|spiked|surged))/.test(fullText)) {
      return { ok: false, reason: 'cds_direction_inverted' };
    }
    if (dInf >= 1.2 && /(enflasyon.{0,22}(düştü|geriledi|azaldı)|inflation.{0,22}(fell|dropped|cooled))/.test(fullText)) {
      return { ok: false, reason: 'cpi_direction_inverted' };
    }
    if (dInf <= -1.2 && /(enflasyon.{0,22}(yükseldi|sıçradı|arttı)|inflation.{0,22}(rose|spiked|surged))/.test(fullText)) {
      return { ok: false, reason: 'cpi_direction_inverted' };
    }
    if (dRate >= 1.0 && /(faiz.{0,20}(indirildi|düşürüldü|gevşetildi)|rate.{0,18}(cut|lowered|eased))/.test(fullText)) {
      return { ok: false, reason: 'rate_direction_inverted' };
    }
    if (dRate <= -1.0 && /(faiz.{0,20}(artırıldı|yükseltildi|sıkılaştırıldı)|rate.{0,18}(hiked|raised|tightened))/.test(fullText)) {
      return { ok: false, reason: 'rate_direction_inverted' };
    }
    if (lang === 'en') {
      if (/[çğıöşüÇĞİÖŞÜ]/.test(fullText) || /\b(enflasyon|faiz|çeyrek|piyasa|büyüme|işsizlik|bütçe|rezerv|kredi|güven|yüksek|düşük|politika)\b/i.test(fullText)) {
        return { ok: false, reason: 'language_mismatch_en' };
      }
    } else if (lang === 'tr') {
      if (/\b(the policy rate|inflation expectations|output gap|market participants|real interest rate|rate hike|rate cut|credit growth)\b/i.test(fullText)) {
        return { ok: false, reason: 'language_mismatch_tr' };
      }
    }
    return { ok: true, reason: 'verified' };
  }

  var EVERYDAY_JARGON_RE = /(çeyrek|çeyrektir|baz puan|output gap|çıktı açığı|uip|taylor|cds|dsti|reer|rezerv yeterliliği|aktarım mekanizması|parasal aktarım|makroekonomik|dezenflasyon|stagflasyon|basis point|quarter)/i;

  function sanitizeLiveAgentReactions(rawReactions, lang) {
    if (!rawReactions || typeof rawReactions !== 'object') return null;
    var everydayIds = { A01: 1, A07: 1, A08: 1 };
    var out = {};
    var validCount = 0;
    var codes = ['A01', 'A02', 'A03', 'A04', 'A05', 'A06', 'A07', 'A08', 'A09', 'A10', 'A11', 'A12'];
    for (var i = 0; i < codes.length; i++) {
      var code = codes[i];
      var val = rawReactions[code];
      if (typeof val !== 'string') continue;
      var clean = sanitizeAiOutput(val, lang !== 'en').replace(/[\r\n]+/g, ' ').replace(/\s+/g, ' ').trim();
      if (clean.length < 24 || clean.length > 360) continue;
      if (lang === 'en' && (/[çğıöşüÇĞİÖŞÜ]/.test(clean) || /\b(enflasyon|faiz|çeyrek|piyasa|büyüme|işsizlik|bütçe|rezerv|kredi|güven|maaş|kira|fatura)\b/i.test(clean))) {
        continue;
      }
      if (lang !== 'en' && /\b(policy rate|rate hike|rate cut|inflation|borrowing costs|groceries|overtime|credit)\b/i.test(clean)) {
        continue;
      }
      if (everydayIds[code] && EVERYDAY_JARGON_RE.test(clean)) {
        // Reject economist jargon for everyday/farmer/retiree strata so deterministic everyday voice holds
        continue;
      }
      out[code] = clean;
      validCount++;
    }
    return validCount >= 4 ? out : null;
  }

  var _lastBriefingDRate = 0;
  var _lastBriefingHeadline = '';

  async function generateUnifiedQuarterBriefing(quarter, prevState, nextState, policy, equations, shock, guidanceEval, prevPolicy, lang, aiMode, households, prevAgents, projectId) {
    var mode = (aiMode === 'fast' || aiMode === 'deep' || aiMode === 'smart') ? aiMode : 'smart';
    var fallback = buildDeterministicQuarterBriefing(quarter, prevState, nextState, policy, equations, shock, guidanceEval, lang, mode, prevPolicy);

    // 1. Pure Fast Mode: strictly 0 API quota, instant deterministic structured briefing
    if (mode === 'fast') return fallback;

    // 2. SessionStorage cache check (0 duplicate API calls on repeat/undo)
    var cacheKey = buildBriefingCacheKey(quarter, nextState, policy, mode, lang, projectId);
    try {
      if (typeof sessionStorage !== 'undefined') {
        var cachedRaw = sessionStorage.getItem(cacheKey);
        if (cachedRaw) {
          var cachedObj = JSON.parse(cachedRaw);
          if (cachedObj && cachedObj.equationAutopsy) {
            cachedObj.source = 'session_cache';
            return cachedObj;
          }
        }
      }
    } catch (_) {}

    if (Date.now() < _pulse429CooldownUntil) {
      fallback.source = 'cooldown_fallback';
      return fallback;
    }

    var isEn = lang === 'en';
    var st = nextState || {};
    var prev = prevState || st;
    var pol = policy || {};
    var eq = equations || {};

    var cohortPayload = (root.EconChessAgents && typeof root.EconChessAgents.getCohortPayloadForAI === 'function' && households)
      ? root.EconChessAgents.getCohortPayloadForAI(households, prevAgents, lang)
      : [];

    var payloadData = {
      quarter: quarter,
      levers: {
        policyRate: pol.policyRate, govSpending: pol.govSpending, taxWedge: pol.taxWedge,
        corpTaxRate: pol.corpTaxRate, dstiLimit: pol.dstiLimit, ltvLimit: pol.ltvLimit,
        tlReserveReq: pol.tlReserveReq, corridorUpper: pol.corridorUpper, rediscountQuota: pol.rediscountQuota,
        bondOperation: pol.bondOperation, fxIntervention: pol.fxIntervention,
        tariffRate: pol.tariffRate, exportSubsidy: pol.exportSubsidy, guidance: pol.guidance
      },
      deltas: {
        dRate: prevPolicy ? Number((Number(pol.policyRate || 0) - Number(prevPolicy.policyRate || 0)).toFixed(2)) : 0,
        dSpend: prevPolicy ? Number((Number(pol.govSpending || 0) - Number(prevPolicy.govSpending || 0)).toFixed(1)) : 0,
        dTax: prevPolicy ? Math.round(Number(pol.taxWedge || 0) - Number(prevPolicy.taxWedge || 0)) : 0,
        dCpi: Number((Number(st.inflation || 0) - Number(prev.inflation || 0)).toFixed(2)),
        dGdp: Number((Number(st.gdpGrowth || 0) - Number(prev.gdpGrowth || 0)).toFixed(2)),
        dCds: Math.round(Number(st.cds || 0) - Number(prev.cds || 0)),
        dTrust: Math.round(Number(st.trustIndex || 0) - Number(prev.trustIndex || 0))
      },
      state: {
        cpi: st.inflation, gdpGrowth: st.gdpGrowth, unemployment: st.unemployment,
        cds: st.cds, npl: st.npl, car: st.car, debtGdp: st.debtGdp,
        budgetBalance: st.budgetBalance, reserveMonths: st.reserveMonths,
        fxRate: st.fxRate, trustIndex: st.trustIndex, gini: st.gini
      },
      equations: {
        realRate: eq.realRate, expectedInflation: eq.expectedInflation, taylorRate: eq.taylorRate,
        taylorGap: eq.taylorGap, fiscalImpulse: eq.fiscalImpulse, creditImpulse: eq.creditImpulse,
        uipDepreciation: eq.uipDepreciation, mandateBreach: !!eq.mandateBreach
      },
      shock: shock ? (shock.name || shock.nameEn || 'Macro Shock') : null,
      guidanceBreach: !!(guidanceEval && guidanceEval.breach),
      whipsawAlert: (function () {
        var dr = prevPolicy ? (Number(pol.policyRate || 0) - Number(prevPolicy.policyRate || 0)) : 0;
        var reversed = (_lastBriefingDRate * dr < 0) && Math.abs(_lastBriefingDRate) >= 12 && Math.abs(dr) >= 12;
        return {
          dRate: Number(dr.toFixed(1)),
          isExtremeSwing: Math.abs(dr) >= 15,
          isWhipsawReversal: reversed,
          prevQuarterDRate: Number(_lastBriefingDRate.toFixed(1)),
          prevHeadlineAvoidRepeat: _lastBriefingHeadline.slice(0, 140)
        };
      })(),
      cohorts1000: cohortPayload
    };

    var sysPrompt = isEn
      ? 'You are the Gökbörü Economics Tutor & 1,000-Agent Voice Synthesizer inside EconChess. Return ONLY valid JSON (no markdown fences) matching: {"equationAutopsy":"2-3 crisp causal sentences citing exact numbers","mpcVoices":[{"role":"Market & Expectations Impact","stance":"dove","comment":"1-2 crisp sentences"},{"role":"What Awaits in 2–3 Quarters?","stance":"stability","comment":"1-2 crisp sentences"},{"role":"Question to Ask Yourself","stance":"hawk","comment":"1 crisp Socratic question"}],"riskNote":"1 crisp forward risk sentence","agentReactions":{"A01":"...","A02":"...","A03":"...","A04":"...","A05":"...","A06":"...","A07":"...","A08":"...","A09":"...","A10":"...","A11":"...","A12":"..."}}. STRICT REALISM & VOICE RULES: (1) If whipsawAlert.isExtremeSwing or isWhipsawReversal is true (e.g. |dRate| >= 15pp or 65%->0%->65%), IMMEDIATELY confront the reckless policy whipsaw with blunt shock/alarm in equationAutopsy, all 3 mpcVoices, AND the 12 agentReactions—NEVER write calm textbook boilerplate! (2) Every agent reaction MUST reflect that cohort\'s live stress, trust, incPct, dsti, and this quarter\'s policy levers. (3) NEVER repeat prevQuote or prevHeadlineAvoidRepeat. (4) A01 (Minimum-Wage Worker), A07 (Retiree), A08 (Farmer) MUST speak in plain everyday/worker/farmer language (groceries, rent, pension, diesel, fertilizer, harvest) and NEVER use words like quarter, basis points, output gap, UIP, Taylor, CDS, DSTI, REER. (5) A05 (Bank CEO), A06 (Foreign Investor), A11 (Economist), A12 (Wealthy Asset Holder) speak in their own professional/wealth register. (6) NEVER invert delta directions or claim tight policy when realRate < 0. (7) ALL JSON fields (equationAutopsy, mpcVoices, riskNote, agentReactions) MUST be written in 100% pure, idiomatic English — ZERO Turkish words or Turkish characters anywhere.'
      : 'Sen EconChess içindeki Gökbörü İktisat Hocası ve 1.000 Ajan Sentezleyicisisin. YALNIZCA geçerli JSON döndür (markdown çiti yok): {"equationAutopsy":"ham sayılarla 2-3 net nedensellik cümlesi","mpcVoices":[{"role":"Piyasa ve Beklenti Etkisi","stance":"dove","comment":"1-2 net cümle"},{"role":"2–3 Çeyrek Sonra Ne Olabilir?","stance":"stability","comment":"1-2 net cümle"},{"role":"Kendine Sorman Gereken Soru","stance":"hawk","comment":"1 net Sokratik soru"}],"riskNote":"1 net izleme/risk notu","agentReactions":{"A01":"...","A02":"...","A03":"...","A04":"...","A05":"...","A06":"...","A07":"...","A08":"...","A09":"...","A10":"...","A11":"...","A12":"..."}}. KESİN GERÇEKLİK VE SES KURALLARI: (1) whipsawAlert.isExtremeSwing veya isWhipsawReversal true ise (ör. |dRate| >= 15 puan veya 65%->0%->65% savrulması), equationAutopsy, 3 mpcVoices kutusu VE 12 kesim tepkisinde bu olağanüstü politika savrulmasını ve piyasa şokunu DOĞRUDAN, SERT VE GERÇEKÇİ biçimde yüzüne vur — ASLA sakin ders kitabı klişesi yazma! (2) Her kesimin yorumu cohorts1000 içindeki kendi canlı stres, güven, incPct, dsti, mutfakEnflasyonu ve bu dönemdeki faiz/politika hamlelerine göre özgün 1-2 cümle olmalı. (3) prevQuote ve prevHeadlineAvoidRepeat cümlelerini ASLA tekrarlama. (4) A01 (Asgari Ücretli İşçi), A07 (Emekli) ve A08 (Tarım Üreticisi/Çiftçi) KESİNLİKLE günlük halk/işçi/çiftçi diliyle (pazar filesi, kira, fatura, emekli maaşı, mazot, gübre, tarla, hasat) konuşmalı; bu 3 kesimde ASLA "çeyrek", "çeyrektir", "baz puan", "output gap", "UIP", "Taylor", "CDS", "DSTI", "REER" geçmemeli. (5) A04 (İhracatçı), A05 (Banka Müdürü), A06 (Yabancı Yatırımcı), A11 (Ekonomist), A12 (Üst Gelir & Varlık Sahibi) kendi mesleki/servet dilinde konuşmalı. (6) Değişim yönlerinin tersini ASLA yazma; realRate < 0 iken "sıkı para politikası" deme. (7) TÜM JSON alanları (equationAutopsy, mpcVoices, riskNote, agentReactions) %100 AKICI VE DÜZGÜN TÜRKÇE yazılmalı; tek bir İngilizce cümle veya kelime (plunged, rate hike, brutal vb.) ASLA kullanma.';

    try {
      var llm = await Promise.race([
        callMultiLlm(
          sysPrompt,
          JSON.stringify(payloadData),
          { temperature: 0.42, maxTokens: 2400, timeoutMs: 12000, jsonMode: true }
        ),
        new Promise(function (resolve) {
          setTimeout(function () { resolve({ ok: false, isLive: false, text: '', attempts: [{ tier: 'deadline', status: 'TIMEOUT' }] }); }, 14500);
        })
      ]);
      _lastBriefingDRate = payloadData.deltas.dRate || 0;

      if (llm && llm.text) {
        var cleanTxt = String(llm.text).trim().replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/\s*```$/i, '');
        var firstBrace = cleanTxt.indexOf('{');
        var lastBrace = cleanTxt.lastIndexOf('}');
        if (firstBrace >= 0 && lastBrace > firstBrace) {
          cleanTxt = cleanTxt.slice(firstBrace, lastBrace + 1);
        }
        var parsed = JSON.parse(cleanTxt);
        var check = verifyBriefingConsistency(parsed, prevState, nextState, policy, prevPolicy, lang);
        var cleanReactions = sanitizeLiveAgentReactions(parsed.agentReactions, lang);
        if (check.ok) {
          var cleanAutopsy = sanitizeAiOutput(String(parsed.equationAutopsy).trim(), !isEn) || fallback.equationAutopsy;
          var cleanRisk = sanitizeAiOutput(String(parsed.riskNote).trim(), !isEn) || fallback.riskNote;
          var liveBrief = {
            lang: isEn ? 'en' : 'tr',
            mode: mode,
            isLive: true,
            source: llm.provider || 'live_llm',
            sanityPassed: true,
            quarter: quarter,
            equationAutopsy: cleanAutopsy,
            mpcVoices: parsed.mpcVoices.slice(0, 3).map(function (v, idx) {
              var defVoice = fallback.mpcVoices[idx] || { role: '', stance: 'stability' };
              var vc = sanitizeAiOutput(String((v && v.comment) || '').trim(), !isEn);
              return {
                role: defVoice.role,
                stance: defVoice.stance,
                comment: (vc && vc.length >= 16) ? vc : (defVoice.comment || '')
              };
            }),
            riskNote: cleanRisk,
            text: cleanAutopsy,
            agentReactions: cleanReactions,
            groundingMetrics: fallback.groundingMetrics
          };
          try {
            if (typeof sessionStorage !== 'undefined') sessionStorage.setItem(cacheKey, JSON.stringify(liveBrief));
          } catch (_) {}
          _lastBriefingHeadline = liveBrief.equationAutopsy || '';
          return liveBrief;
        } else {
          fallback.sanityPassed = false;
          fallback.source = 'sanity_repaired:' + check.reason;
          if (cleanReactions) fallback.agentReactions = cleanReactions;
          return fallback;
        }
      }
    } catch (err) {
      if (String(err && err.message || '').indexOf('429') !== -1) {
        _pulse429CooldownUntil = Date.now() + 25000;
      }
    }
    return fallback;
  }

  var api = {
    sanitizeAiOutput: sanitizeAiOutput,
    buildDeterministicHeadlines: buildDeterministicHeadlines,
    fetchG20MacroData: fetchG20MacroData,
    SUPPORTED_KEYS: SUPPORTED_KEYS,
    loadVault: loadVault,
    saveVault: saveVault,
    clearVault: clearVault,
    getVaultStatus: getVaultStatus,
    callMultiLlm: callMultiLlm,
    enrichTenAgentsBatch: enrichTenAgentsBatch,
    generateQuarterPulse: generateQuarterPulse,
    generateUnifiedQuarterBriefing: generateUnifiedQuarterBriefing,
    buildDeterministicQuarterBriefing: buildDeterministicQuarterBriefing,
    verifyBriefingConsistency: verifyBriefingConsistency,
    isCrisisOrMajorEvent: isCrisisOrMajorEvent,
    generateDeterministicAudit: generateDeterministicAudit,
    generateCausalAuditReport: generateCausalAuditReport,
    playGovernorVoiceBriefing: playGovernorVoiceBriefing,
    stopGovernorVoiceBriefing: stopGovernorVoiceBriefing,
    sanitizeVoiceTranscript: sanitizeVoiceTranscript,
    refreshServerStatus: refreshServerStatus
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.EconChessAI = api;
  refreshServerStatus(false);
})(typeof window !== 'undefined' ? window : globalThis);
