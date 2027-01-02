/* === briefing_module.js === */
// EconChess Platform v1.6.4 — Full-Screen Handover Briefing Page (Faz 5–8: 9 KPIs, All 11 Sectors, Streaming Reveal, Dynamic AI First-Move Sufles, Term-2 Mandate Notice & Term-2 AI Transition Sufles)
(function (root) {
  'use strict';

  var _activeStreamTimers = [];

  function clearAllStreams() {
    for (var i = 0; i < _activeStreamTimers.length; i++) {
      clearInterval(_activeStreamTimers[i]);
    }
    _activeStreamTimers = [];
  }

  function escHtml(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function resolveEconomyName(app, isEn) {
    if (!app) return isEn ? 'Selected Economy' : 'Seçili Ekonomi';
    var direct = isEn ? (app.archetypeNameEn || app.archetypeNameTr) : (app.archetypeNameTr || app.archetypeNameEn);
    if (direct && String(direct).trim()) return String(direct).trim();

    var archId = app.setup && app.setup.archetypeId;
    if (archId && root.EconChessMath) {
      var M = root.EconChessMath;
      if (String(archId).indexOf('g20_') === 0 && Array.isArray(M.G20_COUNTRIES)) {
        var code = String(archId).slice(4);
        var found = M.G20_COUNTRIES.find(function (x) { return x && x.code === code; });
        if (found) return isEn ? (found.nameEn || found.nameTr || code) : (found.nameTr || found.nameEn || code);
      }
      if (Array.isArray(M.ARCHETYPES)) {
        var foundArch = M.ARCHETYPES.find(function (x) { return x && x.id === archId; });
        if (foundArch) return (foundArch.code ? foundArch.code + ': ' : '') + (isEn ? (foundArch.nameEn || foundArch.nameTr || archId) : (foundArch.nameTr || foundArch.nameEn || archId));
      }
      var histsArr = Array.isArray(M.HISTORICAL_CASES) ? M.HISTORICAL_CASES : (Array.isArray(M.HISTORICAL_SCENARIOS) ? M.HISTORICAL_SCENARIOS : []);
      var foundHist = histsArr.find(function (x) { return x && x.id === archId; });
      if (foundHist) return (foundHist.code ? foundHist.code + ': ' : '') + (isEn ? (foundHist.nameEn || foundHist.nameTr || archId) : (foundHist.nameTr || foundHist.nameEn || archId));
    }
    if (app.setup && app.setup.presetName && String(app.setup.presetName).trim()) return String(app.setup.presetName).trim();
    if (archId === 'custom' || archId === 'custom_free') return isEn ? 'Custom Calibrated Economy' : 'Özel Kalibrasyonlu Ekonomi';
    return isEn ? 'Macroeconomic Scenario' : 'Makroekonomik Senaryo';
  }

  function classifyRegime(st, isEn) {
    var inf = Number(st.inflation || 0);
    var unemp = Number(st.unemployment || 0);
    var debt = Number(st.debtGdp != null ? st.debtGdp : (st.debtToGdp || 0));
    var cds = Number(st.cds || 0);

    if (inf >= 22 || cds >= 450 || debt >= 115) {
      return {
        badge: isEn ? 'CRISIS & INSTABILITY REGIME' : 'KRİZ VE İSTİKRARSIZLIK REJİMİ',
        badgeCls: 'bg-rose-500/18 text-rose-300 border-rose-500/45 ec-br-badge-crisis',
        cta: isEn ? 'TAKE OVER CRISIS & ENTER POLICY DESK' : 'KRİZİ DEVRAL VE POLİTİKA MASASINA GEÇ',
        ctaCls: 'ec-btn-gold',
        summary: isEn
          ? 'Price stability, sovereign risk premium, and social resilience are under severe pressure. You are mandated to restore macroeconomic equilibrium over the next 8 quarters without collapsing the real economy.'
          : 'Fiyat istikrarı, ülke risk primi ve toplumsal dayanıklılık yüksek baskı altında. Önünüzdeki 8 çeyrekte reel ekonomiyi çökertmeden makro dengeleri yeniden kurmanız bekleniyor.'
      };
    }
    if (inf >= 8 || unemp >= 11 || debt >= 80) {
      return {
        badge: isEn ? 'STRUCTURAL FRAGILITY REGIME' : 'YAPISAL KIRILGANLIK REJİMİ',
        badgeCls: 'bg-amber-500/18 text-amber-200 border-amber-400/45 ec-br-badge-fragile',
        cta: isEn ? 'ASSUME MANDATE & ENTER POLICY DESK' : 'GÖREVİ DEVRAL VE POLİTİKA MASASINA GEÇ',
        ctaCls: 'ec-btn-gold',
        summary: isEn
          ? 'Macroeconomic balances exhibit elevated vulnerability. Disciplined monetary-fiscal coordination is required across the 8-quarter horizon to anchor expectations and protect household welfare.'
          : 'Makroekonomik dengelerde belirgin kırılganlık sinyalleri mevcut. Önümüzdeki 8 çeyrekte beklentileri çıpalamak ve hanehalkı refahını korumak için eşgüdümlü para-maliye politikası gerekiyor.'
      };
    }
    return {
      badge: isEn ? 'STABILITY & GROWTH MANAGEMENT' : 'İSTİKRAR VE BÜYÜME YÖNETİMİ',
      badgeCls: 'bg-emerald-500/18 text-emerald-200 border-emerald-400/45 ec-br-badge-stable',
      cta: isEn ? 'ASSUME MANDATE & ENTER POLICY DESK' : 'GÖREVİ DEVRAL VE POLİTİKA MASASINA GEÇ',
      ctaCls: 'ec-btn-gold',
      summary: isEn
        ? 'Core macro fundamentals are broadly balanced, yet external shocks and distributional pressures remain live risks. Sustain non-inflationary growth and institutional credibility over the 8-quarter term.'
        : 'Temel makro dengeler görece istikrarlı görünse de dış şoklar ve gelir dağılımı baskıları canlı risk oluşturuyor. 8 çeyrek boyunca enflasyonsuz büyüme ve kurumsal güveni korumanız bekleniyor.'
    };
  }

  function getRunCounter(archId) {
    var key = 'ec_brief_run_' + String(archId || 'default');
    var n = 1;
    try {
      n = (parseInt(localStorage.getItem(key), 10) || 0) + 1;
      localStorage.setItem(key, String(n));
    } catch (_) {}
    return n;
  }

  // Varied deterministic fallback first-move sufles (4-5 items, rotated by runSeed so repeated runs stay fresh even offline)
  function buildVariedFallbackSufles(app, econName, st, pol, isEn, runSeed) {
    var inf = Number(st.inflation || 0);
    var unemp = Number(st.unemployment || 0);
    var debt = Number(st.debtGdp || 0);
    var res = Number(st.reserveMonths != null ? st.reserveMonths : (st.reserves != null ? st.reserves : 0));
    var cds = Number(st.cds || 0);
    var rate = Number(pol && pol.policyRate != null ? pol.policyRate : (st.policyRate != null ? st.policyRate : 0));
    var realRate = rate - inf;

    var poolTr = [];
    var poolEn = [];

    if (realRate < 0) {
      poolTr.push('İlk çeyrekte pozitif reel faiz bandına geçerek enflasyon beklentilerini çıpalayın (mevcut reel faiz: ' + realRate.toFixed(1) + ' puan).');
      poolEn.push('Move into positive real interest rate territory in Q1 to anchor inflation expectations (current real rate: ' + realRate.toFixed(1) + ' pp).');
    } else if (inf >= 15) {
      poolTr.push('Yüksek enflasyon ortamında pozitif reel faiz duruşunu koruyarak beklentileri çıpalayın (mevcut reel faiz: +' + realRate.toFixed(1) + ' puan).');
      poolEn.push('Maintain your positive real interest rate stance to anchor elevated inflation expectations (current real rate: +' + realRate.toFixed(1) + ' pp).');
    } else {
      poolTr.push('Politika faizini Taylor Kuralı referans bandına yakın tutarak kredi kanallarında ani duruş riskini önleyin.');
      poolEn.push('Keep the policy rate near the Taylor Rule benchmark to avoid a sudden credit crunch.');
    }

    if (res < 4.5) {
      poolTr.push('MB döviz rezervleri (' + res.toFixed(1) + ' ay ithalat) kritik eşiğe yakın; kur oynaklığını söndürmek için önden yüklemeli güven sinyali verin.');
      poolEn.push('FX reserves (' + res.toFixed(1) + ' mo imports) are near threshold; prioritize front-loaded credibility signals to stabilize FX volatility.');
    } else {
      poolTr.push('Döviz rezerv tamponunu (' + res.toFixed(1) + ' ay) koruyarak dış finansman ve ithal enflasyon geçişkenliğini sınırlayın.');
      poolEn.push('Preserve your FX reserve buffer (' + res.toFixed(1) + ' mo) to cap imported inflation pass-through.');
    }

    if (debt >= 75 || cds >= 320) {
      poolTr.push('Ülke risk primini (' + Math.round(cds) + ' bps) ve borç dinamiklerini (' + debt.toFixed(1) + '%) sakinleştirmek için maliye politikasında faiz dışı fazla disiplini kurun.');
      poolEn.push('Establish primary fiscal discipline to calm sovereign CDS (' + Math.round(cds) + ' bps) and public debt (' + debt.toFixed(1) + '%).');
    } else {
      poolTr.push('Düşük kamu borcu alanınızı (' + debt.toFixed(1) + '%) verimli kamu yatırımı veya hedefli sosyal destekle dengeli kullanın.');
      poolEn.push('Deploy your moderate fiscal space (' + debt.toFixed(1) + '% debt) selectively toward targeted productivity or social buffers.');
    }

    if (unemp >= 9.5) {
      poolTr.push('İşsizlik (%' + unemp.toFixed(1) + ') yüksek seyrediyor; sert parasal sıkılaştırmayı KOBİ ve işgücü destekleriyle dengeleyerek toplumsal stresi kontrol altında tutun.');
      poolEn.push('Unemployment (' + unemp.toFixed(1) + '%) is elevated; pair monetary tightening with SME/labor support to contain social stress.');
    } else {
      poolTr.push('İstihdam dengesini (%' + unemp.toFixed(1) + ') bozmadan yüksek stresli alt kesimlerin (emekli, asgari ücretli) alım gücünü gözetin.');
      poolEn.push('Protect vulnerable households (retirees, minimum-wage earners) without destabilizing labor market balance (' + unemp.toFixed(1) + '%).');
    }

    var extraTr = [
      'PPK sözlü yönlendirme tonunuzu eylemlerinizle tutarlı seçin; şahin söylem–gevşek faiz çelişkisi MB kredibilitesini hızla aşındırır.',
      'İlk 2 çeyrekte şok direncini artırmak için tek bir araca yüklenmek yerine para + maliye + makroihtiyati bileşimini senkronize edin.',
      'Gelir dağılımı (Gini ' + Number(st.gini || 0.38).toFixed(3) + ') bozulursa Hanehalkı Güven Endeksi düşer; vergi kompozisyonunu dolaysız/adil dengede tutun.'
    ];
    var extraEn = [
      'Align MPC forward guidance strictly with rate actions; hawkish rhetoric paired with dovish policy rapidly erodes central bank credibility.',
      'Avoid relying on a single instrument in Q1–Q2; synchronize monetary, fiscal, and macroprudential levers for shock resilience.',
      'Deteriorating inequality (Gini ' + Number(st.gini || 0.38).toFixed(3) + ') drags down Household Trust; maintain balanced direct/indirect tax mix.'
    ];

    poolTr.push(extraTr[(runSeed - 1) % extraTr.length]);
    poolEn.push(extraEn[(runSeed - 1) % extraEn.length]);
    return isEn ? poolEn : poolTr;
  }

  function streamTextIntoElement(el, fullText, msPerWord, onDone) {
    if (!el) { if (onDone) onDone(); return; }
    var words = String(fullText || '').split(/\s+/).filter(Boolean);
    if (!words.length) { el.textContent = ''; if (onDone) onDone(); return; }
    el.textContent = '';
    var idx = 0;
    var finished = false;
    function finishNow() {
      if (finished) return;
      finished = true;
      clearInterval(tid);
      el.textContent = fullText;
      if (onDone) onDone();
    }
    var tid = setInterval(function () {
      if (idx >= words.length) { finishNow(); return; }
      el.textContent += (idx === 0 ? '' : ' ') + words[idx];
      idx++;
    }, msPerWord || 24);
    _activeStreamTimers.push(tid);
    el.addEventListener('click', finishNow, { once: true });
  }

  function renderSufleList(ulEl, items, streamIt) {
    if (!ulEl) return;
    ulEl.innerHTML = '';
    items.forEach(function (txt, i) {
      var li = document.createElement('li');
      li.className = 'flex items-start gap-2.5 text-xs text-slate-200 leading-relaxed ec-br-sufle-item';
      li.innerHTML =
        '<span class="w-5 h-5 rounded-md bg-[#D4AF37]/18 border border-[#D4AF37]/45 text-[#F5DC9B] font-mono-ec text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">' + (i + 1) + '</span>' +
        '<span class="ec-sufle-text flex-1"></span>';
      ulEl.appendChild(li);
      var span = li.querySelector('.ec-sufle-text');
      if (streamIt) {
        setTimeout(function () {
          streamTextIntoElement(span, txt, 18);
        }, i * 160);
      } else {
        span.textContent = txt;
      }
    });
  }

  function fetchLiveAiBriefingSufles(app, econName, st, pol, isEn, runSeed, ulEl, badgeEl) {
    if (!ulEl || typeof fetch !== 'function') return;
    if (window.location.protocol === 'file:') return; // Skip network on file:// local preview

    var infVal = Number(st.inflation || 0);
    var rateVal = Number(pol && pol.policyRate != null ? pol.policyRate : (st.policyRate || 0));
    var realRateVal = rateVal - infVal;
    var realRateSignTr = realRateVal >= 0 ? 'POZİTİF (+' + realRateVal.toFixed(1) + ' puan)' : 'NEGATİF (' + realRateVal.toFixed(1) + ' puan)';
    var realRateSignEn = realRateVal >= 0 ? 'POSITIVE (+' + realRateVal.toFixed(1) + ' pp)' : 'NEGATIVE (' + realRateVal.toFixed(1) + ' pp)';

    var sys = isEn
      ? 'You are Gökbörü AI, EconChess Chief Macroeconomic Strategist. Return ONLY valid JSON matching {"tips":["...","...","...","..."]} with exactly 4 sharp, realistic, concrete opening policy moves (each 1 sentence, max 24 words) using ONLY real macroeconomic levers (policy rate, forward guidance, FX intervention, LTV cap, fiscal spending/taxes, reserve requirement). NEVER invent fictional acronyms (like AMM), NEVER recommend cutting interest rates when inflation >= 15% or real rate < 0, NO markdown asterisks (**), NO greetings, NO "Run #", and write 100% pure English with ZERO Turkish words or characters.'
      : 'Sen EconChess başekonomisti Gökbörü AI\u2019sın. YALNIZCA {"tips":["...","...","...","..."]} şemasına uyan geçerli JSON döndür. Tam 4 adet, bu başlangıç ekonomisi için ilk 2 çeyrekte atılacak gerçekçi, ciddi ve somut makroekonomik politika adımı yaz (her madde akıcı ve %100 saf Türkçe tek cümle, en fazla 24 kelime). Yalnızca gerçek makro araçları kullan (politika faizi, sözlü yönlendirme, döviz müdahalesi, konut kredisi LTV sınırı, vergi/kamu harcaması, TL zorunlu karşılık). ASLA uydurma kısaltma (AMM, Varlık Yönetim Modeli vb.) üretme; enflasyon >= %15 veya reel faiz negatifken faiz indirimi önerme; ASLA markdown yıldızı (**), selamlama, "Merhaba", "Run #" veya "önceki denemelerden farklı / spesifik bilançoya yönelik" gibi yapay giriş cümleleri yazma; verilen Basit Reel Faiz işaretini (POZİTİF/NEGATİF) ASLA tersine çevirme.';

    var usr = (isEn ? 'Economy: ' : 'Ekonomi: ') + econName +
      ' | ' + (isEn ? 'Inflation: ' : 'Enflasyon: %') + infVal.toFixed(1) + (isEn ? '%' : '') +
      ' | ' + (isEn ? 'Policy Rate: ' : 'Politika Faizi: %') + rateVal.toFixed(2) + (isEn ? '%' : '') +
      ' | ' + (isEn ? 'Simple Real Rate: ' : 'Basit Reel Faiz: ') + (isEn ? realRateSignEn : realRateSignTr) +
      ' | ' + (isEn ? 'Unemployment: ' : 'İşsizlik: %') + Number(st.unemployment || 0).toFixed(1) + (isEn ? '%' : '') +
      ' | ' + (isEn ? 'Growth: ' : 'Büyüme: %') + Number(st.gdpGrowth != null ? st.gdpGrowth : (st.growth || 0)).toFixed(1) + (isEn ? '%' : '') +
      ' | ' + (isEn ? 'Budget Balance/GDP: ' : 'Bütçe Dengesi/GSYH: %') + Number(st.budgetBalance || 0).toFixed(1) + (isEn ? '%' : '') +
      ' | ' + (isEn ? 'Debt/GDP: ' : 'Borç/GSYH: %') + Number(st.debtGdp || 0).toFixed(1) + (isEn ? '%' : '') +
      ' | ' + (isEn ? 'Reserves: ' : 'Rezerv: ') + Number(st.reserveMonths != null ? st.reserveMonths : (st.reserves || 0)).toFixed(1) + (isEn ? ' mo' : ' ay') +
      ' | CDS: ' + Math.round(Number(st.cds || 0)) + ' bps' +
      ' | ' + (isEn ? 'Credibility: ' : 'Kredibilite: ') + Math.round(Number(st.credibility || 0)) + '/100.';

    if (!root.EconChessAI || typeof root.EconChessAI.callMultiLlm !== 'function') return;
    root.EconChessAI.callMultiLlm(sys, usr, { temperature: 0.55, maxTokens: 700, timeoutMs: 10000, jsonMode: true })
      .then(function (llm) {
        var raw = llm && llm.text ? String(llm.text).trim() : '';
        if (!raw) return;
        raw = raw.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/\s*```$/i, '');
        var parsed = null;
        try {
          var fb = raw.indexOf('{'), lb = raw.lastIndexOf('}');
          if (fb >= 0 && lb > fb) {
            var obj = JSON.parse(raw.slice(fb, lb + 1));
            if (obj && Array.isArray(obj.tips)) parsed = obj.tips;
          }
          if (!Array.isArray(parsed)) {
            var m = raw.match(/\[[\s\S]*\]/);
            if (m) parsed = JSON.parse(m[0]);
          }
        } catch (_) {}
        if (app && app.lang !== (isEn ? 'en' : 'tr')) return;
        if (Array.isArray(parsed) && parsed.length >= 3 && document.body.contains(ulEl)) {
          var clean = parsed.map(function (x) {
            return String(x || '')
              .replace(/\*\*/g, '')
              .replace(/__/g, '')
              .replace(/^[-*•]\s+/, '')
              .replace(/^\d+[.)]\s+/, '')
              .replace(/\s+/g, ' ')
              .trim();
          }).filter(function (line) {
            if (!line || line.length < 20) return false;
            if (/\bRun\s*#/i.test(line)) return false;
            if (/\bAMM\b|varlık yönetim modeli/i.test(line)) return false;
            if (/(önceki denemelerden|spesifik (duruma|bilançoya)|aşağıda sunuyorum|merhaba,?\s*(ben\s*)?gökbörü|verilen parametreler:|işte bu bilançoya özgü|verdiğin \d{4}|üç taze ilk hamle)/i.test(line)) return false;
            if (infVal >= 15 && /(faiz[^.]{0,18}indir|rate[^.]{0,14}cut|cut[^.]{0,14}rate)/i.test(line)) return false;
            if (isEn && (/[çğıöşüÇĞİÖŞÜ]/.test(line) || /\b(enflasyon|faiz|çeyrek|bütçe|rezerv|kredi|güven|piyasa)\b/i.test(line))) return false;
            if (!isEn && /\b(policy rate|rate cut|rate hike|tightening|inflation expectations|fiscal discipline)\b/i.test(line)) return false;
            if (realRateVal >= 0.5 && /(reel\s*faiz[^.]{0,30}(negatif|-\d)|real\s*rate[^.]{0,30}(negative|-\d))/i.test(line)) return false;
            if (realRateVal <= -0.5 && /(reel\s*faiz[^.]{0,30}(pozitif|\+\d)|real\s*rate[^.]{0,30}(positive|\+\d))/i.test(line)) return false;
            return true;
          }).slice(0, 4);
          if (clean.length >= 3) {
            renderSufleList(ulEl, clean, true);
          }
        }
      }).catch(function () {});
  }

  function renderBriefingPage(app) {
    var page = document.getElementById('page-briefing');
    if (!page || !app || !app.currentState) return;
    clearAllStreams();

    var isEn = app.lang === 'en';
    var st = app.currentState;
    var pol = app.policy || {};
    var econName = resolveEconomyName(app, isEn);
    var reg = classifyRegime(st, isEn);
    var runSeed = getRunCounter(app.setup && app.setup.archetypeId);

    var inf = Number(st.inflation || 0);
    var unemp = Number(st.unemployment || 0);
    var growth = Number(st.gdpGrowth != null ? st.gdpGrowth : (st.growth || 0));
    var debt = Number(st.debtGdp != null ? st.debtGdp : (st.debtToGdp || 0));
    var gini = Number(st.gini || 0.38);
    var cred = Math.round(Number(st.credibility || 50));
    var reserves = Number(st.reserveMonths != null ? st.reserveMonths : (st.reserves != null ? st.reserves : 4.5));
    var fxResB = Number(st.fxReserves || 0);
    var fxResLabel = (fxResB > 0 && root.EconChessMath && typeof root.EconChessMath.formatReserves === 'function')
      ? (' (' + root.EconChessMath.formatReserves(fxResB, isEn) + ')')
      : '';
    var cds = Math.round(Number(st.cds != null ? st.cds : 240));
    var rate = Number(pol && pol.policyRate != null ? pol.policyRate : (st.policyRate != null ? st.policyRate : 0));
    var realRate = rate - inf;
    var rateStr = (Math.abs(rate * 10 - Math.round(rate * 10)) > 0.001) ? rate.toFixed(2) : rate.toFixed(1);
    var maxQ = app.maxQuarters || 8;

    // ALL 12 Societal Groups sorted by stress descending (6x2 balanced grid)
    var agents = Array.isArray(app.latestAgents) ? app.latestAgents.slice() : [];
    agents.sort(function (a, b) { return Number(b.stress || 0) - Number(a.stress || 0); });
    var agentCount = agents.length || 12;

    var agentCardsHtml = agents.map(function (a) {
      var stress = Math.round(Number(a.stress || 50));
      var dotCls = stress >= 70 ? 'bg-rose-400' : (stress >= 45 ? 'bg-amber-400' : 'bg-emerald-400');
      var tagCls = stress >= 70 ? 'text-rose-300 border-rose-500/35 bg-rose-500/10' : (stress >= 45 ? 'text-amber-200 border-amber-400/35 bg-amber-500/10' : 'text-emerald-300 border-emerald-400/35 bg-emerald-500/10');
      var roleLabel = isEn
        ? (a.roleEn || a.nameEn || a.name || a.title || a.id || '')
        : (a.roleTr || a.nameTr || a.name || a.title || a.id || '');
      var sectorSub = isEn ? (a.sectorEn || '') : (a.sectorTr || '');
      var quote = (a.quote || a.thought || a.statement || a.reaction || a.message || '');
      return (
        '<div class="rounded-xl ec-subcard border border-slate-700/50 p-3.5 flex items-start gap-2.5">' +
        '<span class="w-2.5 h-2.5 rounded-full mt-1.5 shrink-0 ' + dotCls + '"></span>' +
        '<div class="min-w-0 flex-1">' +
        '<div class="flex items-start justify-between gap-2">' +
        '<div class="min-w-0">' +
        '<div class="font-bold text-xs sm:text-[13px] text-slate-100 ec-br-val leading-snug">' + escHtml(roleLabel) + '</div>' +
        (sectorSub ? '<div class="text-[10px] text-[#D4AF37]/85 font-medium mt-0.5">' + escHtml(sectorSub) + '</div>' : '') +
        '</div>' +
        '<span class="px-2 py-0.5 rounded-md border font-mono-ec text-[10px] font-bold shrink-0 ' + tagCls + '">' + (isEn ? 'Stress ' : 'Stres ') + stress + '/100</span>' +
        '</div>' +
        (quote ? '<p class="text-[11px] sm:text-xs text-slate-300 leading-relaxed mt-1.5 ec-br-quote">' + escHtml(quote) + '</p>' : '') +
        '</div>' +
        '</div>'
      );
    }).join('');

    var budgetBal = Number(st.budgetBalance != null ? st.budgetBalance : -3.0);
    // 10 Critical Macro Indicators (5x2 Balanced Grid — Mobile 2x5, Desktop 5x2)
    var kpis = [
      { lbl: isEn ? 'Inflation (CPI)' : 'Enflasyon (TÜFE)', val: isEn ? (inf.toFixed(1) + '%') : ('%' + inf.toFixed(1)), cls: inf >= 15 ? 'text-rose-400' : (inf >= 6 ? 'text-amber-300' : 'text-emerald-300') },
      { lbl: isEn ? 'Unemployment' : 'İşsizlik Oranı', val: isEn ? (unemp.toFixed(1) + '%') : ('%' + unemp.toFixed(1)), cls: unemp >= 11 ? 'text-rose-400' : (unemp >= 8 ? 'text-amber-300' : 'text-emerald-300') },
      { lbl: isEn ? 'Real GDP Growth' : 'Reel GSYH Büyümesi', val: isEn ? ((growth >= 0 ? '+' : '-') + Math.abs(growth).toFixed(1) + '%') : ((growth >= 0 ? '+%' : '-%') + Math.abs(growth).toFixed(1)), cls: growth < 0 ? 'text-rose-400' : 'text-emerald-300' },
      { lbl: isEn ? 'Public Debt / GDP' : 'Kamu Borcu / GSYH', val: isEn ? (debt.toFixed(1) + '%') : ('%' + debt.toFixed(1)), cls: debt >= 100 ? 'text-rose-400' : (debt >= 70 ? 'text-amber-300' : 'text-sky-300') },
      { lbl: isEn ? 'Income Inequality (Gini)' : 'Gelir Dağılımı (Gini)', val: gini.toFixed(3), cls: gini >= 0.42 ? 'text-rose-400' : 'text-amber-200' },
      { lbl: isEn ? 'CB Credibility' : 'MB Kredibilitesi', val: cred + '/100', cls: cred < 45 ? 'text-rose-400' : (cred < 65 ? 'text-amber-300' : 'text-emerald-300') },
      { lbl: isEn ? 'FX Reserves (Imports)' : 'MB Döviz Rezervleri', val: reserves.toFixed(1) + (isEn ? ' mo' : ' Ay') + fxResLabel, cls: reserves < 3.5 ? 'text-rose-400' : (reserves < 5.5 ? 'text-amber-300' : 'text-emerald-300') },
      { lbl: isEn ? 'Sovereign Risk (CDS)' : 'Ülke Risk Primi (CDS)', val: cds + ' bps', cls: cds >= 400 ? 'text-rose-400' : (cds >= 220 ? 'text-amber-300' : 'text-emerald-300') },
      { lbl: isEn ? 'Policy / Real Rate' : 'Politika / Reel Faiz', val: (isEn ? (rateStr + '%') : ('%' + rateStr)) + ' (' + (realRate >= 0 ? '+' : '') + realRate.toFixed(1) + ')', cls: realRate < -3 ? 'text-rose-400' : (realRate < 0 ? 'text-amber-300' : 'text-sky-300') },
      { lbl: isEn ? 'Budget Balance / GDP' : 'Bütçe Dengesi / GSYH', val: isEn ? ((budgetBal >= 0 ? '+' : '-') + Math.abs(budgetBal).toFixed(1) + '%') : ((budgetBal >= 0 ? '+%' : '-%') + Math.abs(budgetBal).toFixed(1)), cls: budgetBal <= -5 ? 'text-rose-400' : (budgetBal < -2.5 ? 'text-amber-300' : 'text-emerald-300') }
    ];

    var kpiHtml = kpis.map(function (k) {
      return (
        '<div class="rounded-xl ec-subcard border border-slate-700/55 p-3 sm:p-3.5">' +
        '<div class="text-[10px] font-semibold uppercase tracking-wider text-slate-400 ec-br-kpi-lbl">' + k.lbl + '</div>' +
        '<div class="font-mono-ec text-base sm:text-lg font-extrabold mt-1 ' + k.cls + '">' + k.val + '</div>' +
        '</div>'
      );
    }).join('');

    page.innerHTML =
      '<div class="max-w-5xl w-full mx-auto px-4 sm:px-6 py-5 sm:py-8 space-y-5">' +
      '<div class="flex items-center justify-between gap-3 flex-wrap">' +
      '<button type="button" id="btn-briefing-back" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl ec-subcard border border-slate-700/65 text-xs font-semibold text-slate-200 hover:border-[#D4AF37]/60 transition-colors">' +
      '<span>&larr;</span><span>' + (isEn ? 'Back to Setup' : 'Seçim Ekranına Dön') + '</span></button>' +
      '<button type="button" id="btn-briefing-skip" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl ec-subcard border border-slate-700/65 text-xs font-semibold text-slate-200 hover:border-[#D4AF37]/60 transition-colors">' +
      '<span>' + (isEn ? 'Skip Briefing' : 'Brifingi Atla') + '</span><span>&rarr;</span></button>' +
      '</div>' +

      '<section class="ec-glass-gold rounded-2xl p-5 sm:p-7 space-y-5">' +
      '<div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-700/45 pb-4">' +
      '<div>' +
      '<div class="text-[11px] font-mono-ec uppercase tracking-widest text-[#D4AF37] font-bold">' + (isEn ? 'INSTITUTIONAL HANDOVER BRIEFING' : 'KURUMSAL GÖREV DEVRİ BRİFİNGİ') + '</div>' +
      '<h1 class="font-serif-ec text-2xl sm:text-3xl font-extrabold text-slate-50 ec-br-title mt-1">' + escHtml(econName) + '</h1>' +
      '</div>' +

      '</div>' +

      // 9 Critical Macro Indicators (3x3)
      '<div class="grid grid-cols-2 sm:grid-cols-5 gap-2.5 sm:gap-3">' + kpiHtml + '</div>' +

      // Streaming Executive Summary + Mandate Threshold Notice (Faz 7)
      '<div class="rounded-xl ec-subcard border border-[#D4AF37]/30 p-4 space-y-3">' +
      '<p id="ec-briefing-stream-summary" class="text-xs sm:text-sm text-slate-200 leading-relaxed ec-br-summary cursor-pointer" title="' + (isEn ? 'Click to reveal instantly' : 'Hemen tamamlamak için dokunun') + '"></p>' +
      '<div class="rounded-lg bg-amber-500/10 border border-amber-400/35 px-3.5 py-2.5 text-[11px] sm:text-xs text-amber-100 leading-relaxed ec-br-mandate-box">' +
      '<span class="font-bold text-[#F5DC9B] uppercase tracking-wider text-[10px] font-mono-ec block mb-0.5">' +
      (isEn ? '2ND TERM (Q9–Q16) REAPPOINTMENT THRESHOLD' : '2. GÖREV DÖNEMİ (9–16. ÇEYREK) YETKİ EŞİĞİ') +
      '</span>' +
      (isEn
        ? 'At the end of Quarter 8, you must achieve at least <strong>60/100 Overall Institutional Score</strong> and maintain <strong>Household Trust Index ≥ 45/100</strong>. Falling below these governance thresholds concludes your mandate without renewal for Quarters 9–16.'
        : '8. çeyrek sonunda en az <strong>60/100 Kurumsal Performans Skoru</strong> ve en az <strong>45/100 Hanehalkı Güven Endeksi</strong> sağlanması zorunludur. Bu kritik eşiklerin altında kalınması durumunda görev süreniz sona erer ve 2. sekiz çeyreklik (9–16. çeyrek) döneme geçiş yetkisi verilmez.') +
      '</div>' +
      '</div>' +

      // Dynamic AI First-Move Strategic Sufles (4-5 items — Faz 8)
      '<div class="rounded-xl ec-subcard border border-sky-400/30 p-4 space-y-3">' +
      '<div class="flex items-center justify-between gap-2 flex-wrap">' +
      '<div class="text-[11px] font-mono-ec font-bold uppercase tracking-wider text-sky-300">' +
      (isEn ? 'STRATEGIC OPENING REPORT' : 'STRATEJİK BAŞLANGIÇ RAPORU') +
      '</div>' +

      '</div>' +
      '<p class="text-xs text-slate-200/95 leading-relaxed ec-br-summary">' +
      (isEn
        ? 'Hello, I am <strong>Gökbörü AI</strong>. Based on ' + escHtml(econName) + '\u2019s starting balance sheet, here are your key opening priorities:'
        : 'Merhaba, ben <strong>Gökbörü AI</strong>. ' + escHtml(econName) + ' başlangıç bilançosuna göre ilk çeyreklerde öne çıkan stratejik öncelikleriniz:') +
      '</p>' +
      '<ul id="ec-briefing-sufles-list" class="space-y-2"></ul>' +
      '</div>' +

      // Primary CTA Button
      '<div class="pt-1">' +
      '<button type="button" id="btn-briefing-enter-cockpit" class="w-full py-4 px-6 rounded-2xl font-extrabold text-xs sm:text-sm tracking-wider uppercase transition-all ' + reg.ctaCls + '">' +
      reg.cta +
      '</button>' +
      '</div>' +

      // ALL 11 Societal Groups Pulse (Faz 6)
      '<div class="space-y-2.5 pt-2 border-t border-slate-700/45">' +
      '<div class="flex items-center justify-between gap-2">' +
      '<h2 class="font-serif-ec text-lg sm:text-xl font-extrabold tracking-tight text-[#F8E4A8] ec-br-impression-title">' +
      (isEn ? 'General Impression' : 'Genel İzlenim') +
      '</h2>' +
      '</div>' +
      '<div class="grid grid-cols-1 md:grid-cols-2 gap-2.5">' + agentCardsHtml + '</div>' +
      '</div>' +

      '</section>' +
      '</div>';

    // Bind buttons
    var backBtn = document.getElementById('btn-briefing-back');
    var skipBtn = document.getElementById('btn-briefing-skip');
    var goBtn = document.getElementById('btn-briefing-enter-cockpit');
    if (backBtn) backBtn.onclick = function () { clearAllStreams(); app.navigateTo('setup'); };
    if (skipBtn) skipBtn.onclick = function () { clearAllStreams(); app.navigateTo('cockpit'); };
    if (goBtn) goBtn.onclick = function () { clearAllStreams(); app.navigateTo('cockpit'); };

    // Start fast streaming reveal for summary + varied fallback sufles, then upgrade with live AI if online
    var sumEl = document.getElementById('ec-briefing-stream-summary');
    var ulEl = document.getElementById('ec-briefing-sufles-list');
    var badgeEl = document.getElementById('ec-briefing-sufle-badge');
    var fallbackItems = buildVariedFallbackSufles(app, econName, st, pol, isEn, runSeed);

    streamTextIntoElement(sumEl, reg.summary, 22, function () {
      renderSufleList(ulEl, fallbackItems, true);
    });
    fetchLiveAiBriefingSufles(app, econName, st, pol, isEn, runSeed, ulEl, badgeEl);
  }

  // Faz 8: Term-2 (Q8 -> Q9) AI Strategic Transition Sufle inside Cockpit
  function showTerm2TransitionSufle(app, priorityKey) {
    if (!app || !app.currentState) return;
    var isEn = app.lang === 'en';
    var st = app.currentState;
    var econName = resolveEconomyName(app, isEn);

    var existing = document.getElementById('ec-term2-sufle-banner');
    if (existing) existing.remove();

    var fallbackT2 = isEn ? [
      'Lock in your Term-1 credibility gains by keeping real rates aligned with your declared Term-2 priority (' + priorityKey + ').',
      'Rebuild fiscal and FX reserve buffers during Q9–Q12 to absorb late-cycle external shocks without reversing growth.',
      'Target the top-2 highest-stress societal groups from Q8 with calibrated structural transfers so Household Trust stays above 60.'
    ] : [
      '1. dönemde kazandığınız kredibiliteyi korumak için 9–10. çeyreklerde ilan ettiğiniz 2. dönem önceliğinden sapmayan tutarlı adımlar atın.',
      'Enflasyon (%' + Number(st.inflation || 0).toFixed(1) + ') ve kamu borcu (%' + Number(st.debtGdp || 0).toFixed(1) + ') dengesini korurken döviz rezerv tamponunu güçlendirin.',
      '8. çeyrekte en yüksek stres taşıyan 2 toplumsal kesime odaklı yapısal dengeleme yaparak Hanehalkı Güven Endeksini 60 üzerinde sabitleyin.'
    ];

    var banner = document.createElement('div');
    banner.id = 'ec-term2-sufle-banner';
    banner.className = 'mb-4 rounded-2xl ec-glass-gold border border-[#D4AF37]/55 p-4 space-y-2.5';
    banner.innerHTML =
      '<div class="flex items-center justify-between gap-2">' +
      '<div class="text-[11px] font-mono-ec font-bold uppercase tracking-wider text-[#F5DC9B]">' +
      (isEn ? '2ND MANDATE (Q9–Q16) AI STRATEGIC TRANSITION BRIEF' : '2. GÖREV DÖNEMİ (9–16. ÇEYREK) YAPAY ZEKÂ GEÇİŞ SUFLESİ') +
      '</div>' +
      '<button type="button" id="btn-close-term2-sufle" class="text-xs text-slate-400 hover:text-white px-2 py-0.5 rounded-lg border border-slate-700/60">&times;</button>' +
      '</div>' +
      '<ul id="ec-term2-sufle-list" class="space-y-1.5"></ul>';

    var cockpit = document.getElementById('page-cockpit');
    if (cockpit) cockpit.insertBefore(banner, cockpit.firstChild);
    var closeBtn = document.getElementById('btn-close-term2-sufle');
    if (closeBtn) closeBtn.onclick = function () { banner.remove(); };

    var ulEl = document.getElementById('ec-term2-sufle-list');
    renderSufleList(ulEl, fallbackT2, true);

    if (window.location.protocol !== 'file:' && typeof fetch === 'function') {
      var sys = isEn
        ? 'You are EconChess Chief Strategist. Output ONLY a JSON array of 3 crisp Term-2 (Q9-Q16) policy tips in English based on the Q8 economy state.'
        : 'Sen EconChess Baş Stratejistisin. KESİNLİKLE SADECE TÜRKÇE yaz. 8. çeyreği başarıyla bitirip 2. döneme (9-16. çeyrek) geçen yöneticiye mevcut tabloya göre 3 maddelik somut başlangıç suflesini saf JSON dizisi olarak döndür.';
      var usr = econName + ' Q8 State -> Inflation:' + Number(st.inflation || 0).toFixed(1) + '%, Growth:' + Number(st.gdpGrowth != null ? st.gdpGrowth : (st.growth || 0)).toFixed(1) + '%, Unemp:' + Number(st.unemployment || 0).toFixed(1) + '%, Debt:' + Number(st.debtGdp || 0).toFixed(1) + '%, Priority:' + priorityKey;
      fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [{ role: 'system', content: sys }, { role: 'user', content: usr }], temperature: 0.65, max_tokens: 450 })
      }).then(function (r) { return r.ok ? r.json() : null; })
        .then(function (d) {
          var raw = d && d.reply ? String(d.reply) : '';
          if (root.EconChessAI && root.EconChessAI.sanitizeAiOutput) raw = root.EconChessAI.sanitizeAiOutput(raw, !isEn);
          var m = raw && raw.match(/\[[\s\S]*\]/);
          if (m) {
            var arr = JSON.parse(m[0]);
            if (Array.isArray(arr) && arr.length >= 2 && document.body.contains(ulEl)) {
              renderSufleList(ulEl, arr.slice(0, 4), true);
            }
          }
        }).catch(function () {});
    }
  }

  // Backward-compatible wrapper
  function showHandoverBriefing(app) {
    renderBriefingPage(app);
  }

  root.EconChessBriefing = {
    renderBriefingPage: renderBriefingPage,
    showHandoverBriefing: showHandoverBriefing,
    showTerm2TransitionSufle: showTerm2TransitionSufle,
    resolveEconomyName: resolveEconomyName,
    classifyRegime: classifyRegime
  };
})(window);
