/* === terminal_shock_module.js === */
/**
 * EconChess Platform v1.0 — Deterministic Shock Gate, Conditional Severity UI & CoT Terminal
 * - Strict deterministic gate: when autoShockEnabled is false, ZERO unrequested shocks fire (Q4/Q8 fixed).
 * - Conditional severity selector: hidden when shock type is empty/Normal, revealed via segmented pills when active.
 * - Full TR/EN localization. Zero Emojis.
 */
(function (root) {
  'use strict';

  var SHOCK_TYPES = [
    { id: 'energy',   tr: 'Küresel Enerji ve Emtia Şoku',         en: 'Global Energy & Commodity Shock',    descTr: 'Petrol ve enerji maliyetlerini sıçratarak maliyet enflasyonunu artırır, büyümeyi baskılar.', descEn: 'Spikes energy and commodity costs, lifting cost-push inflation and slowing growth.', base: { inflationShock: 4.5, growthShock: -1.2, fxShockPct: 2.5, cdsShock: 45,  reserveShock: -4.0,  budgetShock: -0.6 } },
    { id: 'capital',  tr: 'Ani Sermaye Çıkışı ve Kur Baskısı',    en: 'Sudden Capital Outflow & FX Stress', descTr: 'Yabancı portföy çıkışıyla döviz kurunu ve CDS risk primini hızla yükseltir, rezervleri zorlar.', descEn: 'Triggers portfolio outflows, sharp currency depreciation, higher CDS, and reserve drain.', base: { inflationShock: 2.8, growthShock: -1.8, fxShockPct: 9.5, cdsShock: 140, reserveShock: -14.0, budgetShock: -0.8 } },
    { id: 'supply',   tr: 'Küresel Tedarik Zinciri Darboğazı',    en: 'Global Supply Chain Bottleneck',     descTr: 'Üretim ve lojistik aksamalarıyla sanayi çıktısını daraltır, çekirdek fiyat katılığını artırır.', descEn: 'Disrupts industrial supply chains, contracting real output while raising core inflation.', base: { inflationShock: 3.6, growthShock: -2.1, fxShockPct: 1.8, cdsShock: 55,  reserveShock: -3.5,  budgetShock: -0.5 } },
    { id: 'credit',   tr: 'Dış Finansman ve Kredi Daralması',     en: 'External Credit & Funding Squeeze',  descTr: 'Uluslararası borçlanma maliyetlerini ve CDS primini tırmandırır, iç kredi hacmini daraltır.', descEn: 'Tightens external funding conditions, spikes CDS spreads, and squeezes domestic credit.', base: { inflationShock: 1.5, growthShock: -2.5, fxShockPct: 6.0, cdsShock: 185, reserveShock: -11.0, budgetShock: -1.4 } },
    { id: 'pandemic', tr: 'Sistemik Afet / Talep-Arz Çifte Şoku', en: 'Systemic Supply-Demand Shock',       descTr: 'Aynı anda hem üretimi hem tüketimi sert daraltır; bütçe açığı ve işsizlik üzerinde ağır baskı kurar.', descEn: 'Simultaneously hits supply and demand, driving deep contraction and fiscal deficit pressure.', base: { inflationShock: 3.2, growthShock: -4.2, fxShockPct: 5.5, cdsShock: 120, reserveShock: -9.0,  budgetShock: -2.6 } }
  ];

  var SEVERITIES = [
    { id: 'mild',     tr: 'Hafif',    en: 'Mild',     mult: 0.45 },
    { id: 'moderate', tr: 'Orta',     en: 'Moderate', mult: 0.85 },
    { id: 'severe',   tr: 'Şiddetli', en: 'Severe',   mult: 1.35 }
  ];

  function buildShockPayload(shockId, sevId) {
    var st = SHOCK_TYPES.find(function (x) { return x.id === shockId; });
    var sv = SEVERITIES.find(function (x) { return x.id === sevId; }) || SEVERITIES[1];
    if (!st) return null;
    var b = st.base, m = sv.mult;
    return {
      id: st.id, nameTr: st.tr, nameEn: st.en, severityLabelTr: sv.tr, severityLabelEn: sv.en,
      inflationShock: Math.round(b.inflationShock * m * 100) / 100,
      growthShock:    Math.round(b.growthShock * m * 100) / 100,
      fxShockPct:     Math.round(b.fxShockPct * m * 100) / 100,
      cdsShock:       Math.round(b.cdsShock * m),
      reserveShock:   Math.round(b.reserveShock * m * 10) / 10,
      budgetShock:    Math.round(b.budgetShock * m * 100) / 100
    };
  }

  // Autonomous Unscheduled Exogenous Shock Gate (Faz 4 v1.1.7)
  // NEVER fires when autoEnabled is false!
  function evaluateAutonomousShock(quarter, state, classCode, autoEnabled, priorAutoCount) {
    if (!autoEnabled || quarter < 2) return null;
    var count = Number(priorAutoCount || 0);
    if (count >= 2 && !(state && state.reserveMonths < 2.0)) return null;

    if (classCode && root.EconChessMath && root.EconChessMath.createSeededRNG) {
      var rng = root.EconChessMath.createSeededRNG(classCode + '-Q' + quarter);
      var roll = rng();
      if (quarter % 3 === 0 || roll > 0.78) {
        var idx = Math.floor(rng() * SHOCK_TYPES.length);
        var sev = roll > 0.90 ? 'severe' : 'moderate';
        var pSeed = buildShockPayload(SHOCK_TYPES[idx].id, sev);
        if (pSeed) pSeed.isAutonomous = true;
        return pSeed;
      }
      return null;
    }

    if (state && state.reserveMonths < 2.1 && quarter >= 2 && count < 2) {
      var pRes = buildShockPayload('capital', 'severe');
      if (pRes) pRes.isAutonomous = true;
      return pRes;
    }

    // v1.6.4 (EC-BUG-011): Deterministic seeded PRNG even when classCode is empty (100% reproducible)
    var effectiveSeed = (classCode && String(classCode).trim()) ? String(classCode).trim() : 'EC-AUTO-DEFAULT';
    if (root.EconChessTerminal) root.EconChessTerminal.lastAutonomousSeed = effectiveSeed;
    var rngAuto = (root.EconChessMath && typeof root.EconChessMath.createSeededRNG === 'function')
      ? root.EconChessMath.createSeededRNG(effectiveSeed + '-AUTO-Q' + quarter)
      : Math.random;
    var hazard = count === 0
      ? (quarter <= 3 ? 0.28 : (quarter <= 5 ? 0.42 : 0.65))
      : (quarter >= 6 ? 0.24 : 0.14);
    if (rngAuto() < hazard) {
      var pickIdx = Math.floor(rngAuto() * SHOCK_TYPES.length);
      var sevAuto = (state && state.cds > 340) || rngAuto() > 0.68 ? 'severe' : 'moderate';
      var payload = buildShockPayload(SHOCK_TYPES[pickIdx].id, sevAuto);
      if (payload) {
        payload.isAutonomous = true;
        payload.seed = effectiveSeed;
      }
      return payload;
    }
    return null;
  }

  function showEmergencyBulletin(shock, quarter, isEn) {
    if (!shock) return;
    var existing = document.getElementById('ec-emergency-bulletin');
    if (!existing) {
      existing = document.createElement('div');
      existing.id = 'ec-emergency-bulletin';
      existing.className = 'ec-briefing-backdrop fixed inset-0 z-[92] hidden flex items-center justify-center p-4';
      existing.setAttribute('role', 'alertdialog');
      existing.setAttribute('aria-modal', 'true');
      existing.innerHTML = '<div id="ec-emergency-bulletin-card" class="ec-briefing-card w-full max-w-lg rounded-2xl p-5 space-y-3.5 border border-rose-500/55"></div>';
      document.body.appendChild(existing);
    }
    var card = document.getElementById('ec-emergency-bulletin-card');
    if (!card) return;
    var title = isEn ? (shock.nameEn || shock.name || 'Exogenous Shock') : (shock.nameTr || shock.name || 'Dışsal Şok');
    var sevLbl = isEn ? (shock.severityLabelEn || 'Moderate') : (shock.severityLabelTr || 'Orta');
    var desc = isEn ? (shock.descEn || 'An unscheduled external macroeconomic shock has hit the economy.') : (shock.descTr || 'Ekonomiyi öngörülemeyen bir dışsal makroekonomik şok vurdu.');
    card.innerHTML =
      '<div class="flex items-center justify-between gap-2 border-b border-rose-500/35 pb-2.5">' +
      '<div class="flex items-center gap-2">' +
      '<span class="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse"></span>' +
      '<span class="text-[10.5px] font-mono-ec font-bold uppercase tracking-[0.14em] text-rose-400">' + (isEn ? 'URGENT MACROECONOMIC BULLETIN' : 'ACİL MAKROEKONOMİ BÜLTENİ') + '</span>' +
      '</div>' +
      '<span class="px-2 py-0.5 rounded-full text-[10px] font-mono-ec border border-rose-500/50 bg-rose-500/15 text-rose-300">' + (isEn ? ('Q' + quarter + ' • ' + sevLbl) : (quarter + '. Çeyrek • ' + sevLbl)) + '</span>' +
      '</div>' +
      '<div class="space-y-1.5">' +
      '<h3 class="text-base font-bold text-slate-50">' + title + '</h3>' +
      '<p class="text-[12px] text-slate-300 leading-relaxed">' + desc + '</p>' +
      '</div>' +
      '<div class="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center font-mono-ec">' +
      '<div class="rounded-lg bg-[#070B14]/70 border border-slate-700/60 p-2"><div class="text-[9.5px] text-slate-400 font-sans">' + (isEn ? 'Inflation' : 'Enflasyon') + '</div><div class="text-xs font-bold text-rose-400">+' + shock.inflationShock + 'p</div></div>' +
      '<div class="rounded-lg bg-[#070B14]/70 border border-slate-700/60 p-2"><div class="text-[9.5px] text-slate-400 font-sans">' + (isEn ? 'GDP Growth' : 'Büyüme') + '</div><div class="text-xs font-bold text-amber-300">' + shock.growthShock + 'p</div></div>' +
      '<div class="rounded-lg bg-[#070B14]/70 border border-slate-700/60 p-2"><div class="text-[9.5px] text-slate-400 font-sans">' + (isEn ? 'FX Pressure' : 'Kur Baskısı') + '</div><div class="text-xs font-bold text-rose-300">+' + shock.fxShockPct + '%</div></div>' +
      '<div class="rounded-lg bg-[#070B14]/70 border border-slate-700/60 p-2"><div class="text-[9.5px] text-slate-400 font-sans">CDS</div><div class="text-xs font-bold text-rose-400">+' + shock.cdsShock + 'bp</div></div>' +
      '</div>' +
      '<button type="button" id="btn-close-emergency-bulletin" class="w-full py-2.5 px-4 rounded-xl text-xs font-bold uppercase tracking-wider ec-briefing-cta-crisis">' +
      (isEn ? 'Acknowledge & Recalibrate Policy' : 'Bülteni Onayla ve Politikayı Yeniden Kalibre Et') +
      '</button>';
    existing.classList.remove('hidden');
    var closeBtn = document.getElementById('btn-close-emergency-bulletin');
    if (closeBtn) {
      closeBtn.onclick = function () { existing.classList.add('hidden'); };
    }
  }

  function pushQuarterLogs(app, quarter, prev, next, eq, shock, hh, guards, fgResult) {
    var isEn = app.lang === 'en';
    var qTag = isEn ? ('Quarter ' + quarter) : (quarter + '. Çeyrek');
    var exPost = eq.realRateExPost !== undefined ? eq.realRateExPost : Math.round((next.policyRate - next.inflation) * 10) / 10;
    var dPi = Number(next.inflation || 0) - Number(prev.inflation || 0);
    var dGdp = Number(next.gdpGrowth || 0) - Number(prev.gdpGrowth || 0);
    var dCds = Math.round(Number(next.cds || 0) - Number(prev.cds || 0));
    var stanceTr = exPost >= 4 ? 'Sıkı reel faiz (+' + exPost.toFixed(1) + 'p)' : (exPost < 0 ? 'Negatif reel faiz (' + exPost.toFixed(1) + 'p)' : 'Dengeli reel faiz (+' + exPost.toFixed(1) + 'p)');
    var piEffTr = dPi <= -0.3 ? 'enflasyon baskısı geriledi (%' + next.inflation.toFixed(1) + ')' : (dPi >= 0.3 ? 'enflasyon yukarı yönlü hızlandı (%' + next.inflation.toFixed(1) + ')' : 'enflasyon yatay seyretti (%' + next.inflation.toFixed(1) + ')');
    var gdpEffTr = dGdp <= -0.3 ? 'ekonomik büyüme yavaşladı (%' + next.gdpGrowth.toFixed(1) + ')' : (dGdp >= 0.3 ? 'ekonomik aktivite canlandı (%' + next.gdpGrowth.toFixed(1) + ')' : 'büyüme dengesini korudu (%' + next.gdpGrowth.toFixed(1) + ')');

    app.logs.push({
      layer: 'MATH', q: qTag,
      text: isEn
        ? ('Cause → Effect: Real rate (' + (exPost >= 0 ? '+' : '') + exPost.toFixed(1) + 'pp) → Inflation moved to ' + next.inflation.toFixed(1) + '% (' + (dPi >= 0 ? '+' : '') + dPi.toFixed(1) + 'pp) while GDP growth reached ' + next.gdpGrowth.toFixed(1) + '%.')
        : ('Neden → Sonuç: ' + stanceTr + ' → ' + piEffTr + '; buna karşılık ' + gdpEffTr + '.')
    });

    var fragPct = Math.round(((hh.fragileCount || 0) / Math.max(1, hh.householdCount || 1000)) * 1000) / 10;
    app.logs.push({
      layer: 'MICRO', q: qTag,
      text: isEn
        ? ('Households: Kitchen inflation is ' + hh.avgMutfakEnflasyonu + '% → ' + fragPct + '% of households face high debt pressure (Avg stress ' + hh.avgStress + '/100).')
        : ('Hanehalkı Etkisi: Mutfak enflasyonu %' + hh.avgMutfakEnflasyonu + ' düzeyinde → Hanehalklarının %' + fragPct + '’i yüksek borç baskısı altında (Ortalama stres ' + hh.avgStress + '/100).')
    });

    app.logs.push({
      layer: 'INST', q: qTag,
      text: isEn
        ? ('Markets & Banks: Country risk (CDS) shifted to ' + Math.round(next.cds) + ' bp (' + (dCds >= 0 ? '+' : '') + dCds + ') → Credibility stands at ' + next.credibility + '/100, non-performing loans at ' + next.npl.toFixed(1) + '%.')
        : ('Piyasa ve Bankalar: Ülke risk primi (CDS) ' + Math.round(next.cds) + ' bp (' + (dCds >= 0 ? '+' : '') + dCds + ') → Güven Endeksi ' + next.credibility + '/100, takipteki kredi oranı %' + next.npl.toFixed(1) + '.')
    });

    if (fgResult && fgResult.breach) {
      app.logs.push({ layer: 'CRISIS', q: qTag, text: isEn ? (fgResult.noteEn || fgResult.noteTr) : fgResult.noteTr });
    } else if (fgResult && fgResult.credDelta > 0) {
      app.logs.push({ layer: 'INST', q: qTag, text: isEn ? (fgResult.noteEn || fgResult.noteTr) : fgResult.noteTr });
    }
    if (shock) {
      app.logs.push({
        layer: 'CRISIS', q: qTag,
        text: isEn
          ? 'External Shock (' + shock.nameEn + ') → Added +' + shock.inflationShock + 'pp inflation pressure and ' + shock.growthShock + 'pp growth drag.'
          : 'Dışsal Şok (' + shock.nameTr + ') → Enflasyona +' + shock.inflationShock + ' puan baskı, büyümeye ' + shock.growthShock + ' puan etki yaptı.'
      });
    }
    if (guards && guards.length) {
      guards.forEach(function (g) { app.logs.push({ layer: 'CRISIS', q: qTag, text: g }); });
    }
  }

  function renderTerminalAndSynthesis(app) {
    var term = document.getElementById('cot-terminal-body');
    var microEl = document.getElementById('synthesis-micro-body');
    var macroEl = document.getElementById('synthesis-macro-body');
    var isEn = app.lang === 'en';

    if (term) {
      var f = app.logFilter || 'ALL';
      var list = app.logs.filter(function (l) {
        if (f === 'ALL') return true;
        if (f === 'MICRO') return l.layer === 'MICRO';
        if (f === 'MATH') return l.layer === 'MATH' || l.layer === 'INST' || l.layer === 'SYS';
        if (f === 'CRISIS') return l.layer === 'CRISIS';
        return true;
      }).slice(-24);

      var labels = isEn
        ? { SYS: '[SYS]', MATH: '[MACRO]', MICRO: '[SECTORS]', INST: '[BANKING]', CRISIS: '[SHOCK]' }
        : { SYS: '[SİSTEM]', MATH: '[MAKRO]', MICRO: '[KESİMLER]', INST: '[BANKA]', CRISIS: '[ŞOK]' };
      var colors = { SYS: 'text-slate-400', MATH: 'text-[#67E8F9]', MICRO: 'text-[#C4B5FD]', INST: 'text-[#F5DC9B]', CRISIS: 'text-rose-400 font-bold' };

      term.innerHTML = list.length ? list.map(function (l) {
        return '<div class="leading-relaxed"><span class="text-slate-500">&gt; [' + l.q + ']</span> <span class="' + (colors[l.layer] || 'text-slate-300') + '">' + (labels[l.layer] || '[LOG]') + '</span> <span class="text-slate-200">' + l.text + '</span></div>';
      }).join('') : '<div class="text-slate-400">&gt; ' + (isEn ? 'No records in selected filter.' : 'Seçili filtrede kayıt yok.') + '</div>';
      term.scrollTop = term.scrollHeight;
    }

    var s = app.currentState;
    var hh = app.households;
    var realRate = s.policyRate - s.inflation;

    if (microEl && hh) {
      var nHh = hh.householdCount || (hh.agents ? hh.agents.length : 1000);
      var fragPct = Math.round(((hh.fragileCount || 0) / Math.max(1, nHh)) * 1000) / 10;
      var defTagEn = hh.defaultRate > 0 ? (' | Default: ' + hh.defaultRate + '%') : '';
      var defTagTr = hh.defaultRate > 0 ? (' | Temerrüt: %' + hh.defaultRate) : '';
      microEl.innerHTML = isEn
        ? '<p><strong>1. Kitchen Inflation:</strong> Households feel an average food/energy inflation of <span class="text-[#C4B5FD] font-mono-ec">' + hh.avgMutfakEnflasyonu + '%</span>.</p>' +
          '<p class="mt-1.5"><strong>2. Household Debt Burden:</strong> <span class="text-rose-400 font-mono-ec">' + fragPct + '%</span> of households spend over half their income on debt (Avg ratio: ' + hh.avgDsti + '%' + defTagEn + ').</p>' +
          '<p class="mt-1.5"><strong>3. Inequality & Trust:</strong> Gini index <span class="text-sky-300 font-mono-ec">' + hh.gini.toFixed(3) + '</span>; avg stress ' + hh.avgStress + '/100; CB Trust ' + s.credibility + '/100.</p>'
        : '<p><strong>1. Mutfak Enflasyonu:</strong> Hanehalklarının hissettiği ortalama gıda ve enerji enflasyonu <span class="text-[#C4B5FD] font-mono-ec">%' + hh.avgMutfakEnflasyonu + '</span> düzeyinde.</p>' +
          '<p class="mt-1.5"><strong>2. Borç Yükü (Borç/Gelir Oranı):</strong> Hanehalklarının <span class="text-rose-400 font-mono-ec">%' + fragPct + '’i</span> gelirinin yarısından fazlasını borç ödemesine ayırıyor (Ort. borç/gelir: %' + hh.avgDsti + defTagTr + ').</p>' +
          '<p class="mt-1.5"><strong>3. Gelir Dağılımı ve Güven:</strong> Gini katsayısı <span class="text-sky-300 font-mono-ec">' + hh.gini.toFixed(3) + '</span>, ortalama stres ' + hh.avgStress + '/100, Merkez Bankası Güveni ' + s.credibility + '/100.</p>';
    }
    if (macroEl) {
      macroEl.innerHTML = isEn
        ? '<p><strong>1. Demand & Growth:</strong> Real policy rate <span class="text-sky-300 font-mono-ec">' + (realRate >= 0 ? '+' : '') + realRate.toFixed(1) + '%</span>; capacity gap ' + s.outputGap.toFixed(1) + '%, growth ' + s.gdpGrowth.toFixed(1) + '%.</p>' +
          '<p class="mt-1.5"><strong>2. Public Budget:</strong> Public debt <span class="text-[#67E8F9] font-mono-ec">' + s.debtGdp.toFixed(1) + '% GDP</span> (Budget: ' + s.budgetBalance.toFixed(1) + '%, Primary: ' + s.primaryBalance.toFixed(1) + '%).</p>' +
          '<p class="mt-1.5"><strong>3. External Balance:</strong> Risk premium (CDS) ' + s.cds + ' bp; FX reserves cover ' + s.reserveMonths.toFixed(1) + ' months of imports.</p>'
        : '<p><strong>1. Talep ve Büyüme:</strong> Reel faiz <span class="text-sky-300 font-mono-ec">' + (realRate >= 0 ? '+' : '') + realRate.toFixed(1) + '%</span>; ekonomi kapasite açığı %' + s.outputGap.toFixed(1) + ', reel büyüme %' + s.gdpGrowth.toFixed(1) + '.</p>' +
          '<p class="mt-1.5"><strong>2. Kamu Bütçesi:</strong> Kamu borcu/GSYH <span class="text-[#67E8F9] font-mono-ec">%' + s.debtGdp.toFixed(1) + '</span> (Bütçe dengesi: %' + s.budgetBalance.toFixed(1) + ', Faiz dışı bütçe: %' + s.primaryBalance.toFixed(1) + ').</p>' +
          '<p class="mt-1.5"><strong>3. Dış Denge:</strong> Ülke risk primi (CDS) ' + s.cds + ' bp, Merkez Bankası rezervleri ' + s.reserveMonths.toFixed(1) + ' aylık ithalatı karşılıyor.</p>';
    }
  }

  function syncSeverityVisibility(shockId) {
    var wrap = document.getElementById('shock-severity-wrapper');
    if (!wrap) return;
    if (shockId) wrap.classList.remove('hidden');
    else wrap.classList.add('hidden');
  }

  function renderShockModalOptions(app) {
    var list = document.getElementById('shock-picker-options');
    var titleEl = document.getElementById('shock-modal-title');
    var subEl = document.getElementById('shock-modal-sub');
    if (!list) return;
    var isEn = app.lang === 'en';
    var curVal = app.pendingShockId || '';
    if (titleEl) titleEl.textContent = isEn ? 'Select External Shock Scenario' : 'Dışsal Şok Senaryosu Seçimi';
    if (subEl) subEl.textContent = isEn ? 'Choose an exogenous macroeconomic shock to stress-test the next quarter' : 'Bir sonraki çeyrekte ekonomiyi sınayacak dışsal şoku seçin';

    var items = [{ id: '', tr: 'Şok Yok (Normal Dönem)', en: 'No Shock (Baseline)', descTr: 'Ekonomi yalnızca sizin para ve maliye politikası kararlarınızla ilerler.', descEn: 'The economy evolves purely under your monetary and fiscal policy stance.' }].concat(SHOCK_TYPES);

    list.innerHTML = items.map(function (st) {
      var active = curVal === st.id;
      return (
        '<button type="button" data-pick-shock="' + st.id + '" class="w-full text-left p-3.5 rounded-xl border transition-all ' +
        (active
          ? 'bg-[#D4AF37]/22 border-[#F5DC9B]/85 shadow-[0_0_18px_rgba(212,175,55,0.28)]'
          : 'bg-[#070E1F]/72 border-slate-700/70 hover:border-[#D4AF37]/60 hover:bg-[#0D172E]/85') + '">' +
        '<div class="flex items-center justify-between gap-2">' +
        '<span class="text-xs font-bold ' + (active ? 'text-[#F5DC9B]' : 'text-slate-100') + '">' + (isEn ? st.en : st.tr) + '</span>' +
        (active ? '<span class="px-2 py-0.5 rounded-full text-[9.5px] font-mono-ec bg-[#D4AF37]/25 text-[#F5DC9B] border border-[#D4AF37]/60">' + (isEn ? 'Selected' : 'Seçili') + '</span>' : '') +
        '</div>' +
        '<p class="text-[11px] text-slate-300 mt-1 leading-snug">' + (isEn ? st.descEn : st.descTr) + '</p>' +
        '</button>'
      );
    }).join('');

    list.querySelectorAll('[data-pick-shock]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var val = btn.getAttribute('data-pick-shock') || '';
        app.pendingShockId = val || null;
        var hiddenInp = document.getElementById('shock-type-select');
        if (hiddenInp) hiddenInp.value = val;
        refreshShockDropdown(app);
        var modal = document.getElementById('shock-picker-modal');
        if (modal) modal.classList.add('hidden');
      });
    });
  }

  function refreshShockDropdown(app) {
    var sSel = document.getElementById('shock-type-select');
    var lbl = document.getElementById('shock-picker-label');
    var isEn = app.lang === 'en';
    var curVal = app.pendingShockId || '';
    if (sSel) sSel.value = curVal;
    if (lbl) {
      var found = SHOCK_TYPES.find(function (st) { return st.id === curVal; });
      lbl.textContent = found ? (isEn ? found.en : found.tr) : (isEn ? 'No Shock (Baseline)' : 'Şok Yok (Normal Dönem)');
    }
    syncSeverityVisibility(curVal);
    renderShockModalOptions(app);
  }

  function bindTerminalAndShockControls(app) {
    refreshShockDropdown(app);
    var trig = document.getElementById('shock-picker-trigger');
    var modal = document.getElementById('shock-picker-modal');
    var closeBtn = document.getElementById('btn-close-shock-modal');
    if (trig && modal) {
      trig.addEventListener('click', function () {
        renderShockModalOptions(app);
        modal.classList.remove('hidden');
      });
    }
    if (closeBtn && modal) {
      closeBtn.addEventListener('click', function () { modal.classList.add('hidden'); });
      modal.addEventListener('click', function (ev) { if (ev.target === modal) modal.classList.add('hidden'); });
    }
    document.querySelectorAll('[data-shock-sev]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var sev = btn.getAttribute('data-shock-sev');
        app.pendingShockSeverity = sev;
        document.querySelectorAll('[data-shock-sev]').forEach(function (b) {
          b.classList.toggle('active', b.getAttribute('data-shock-sev') === sev);
        });
      });
    });
    var autoT = document.getElementById('toggle-auto-shock');
    if (autoT) {
      autoT.checked = !!app.autoShockEnabled;
      autoT.addEventListener('change', function () {
        app.autoShockEnabled = !!autoT.checked;
        var isEn = app.lang === 'en';
        app.showToast(app.autoShockEnabled
          ? (isEn ? 'Autonomous external shocks enabled.' : 'Otonom dışsal şoklar açıldı.')
          : (isEn ? 'Autonomous shocks disabled (controlled experiment).' : 'Otonom şoklar kapatıldı (kontrollü deney modu).'));
      });
    }
    document.querySelectorAll('[data-log-filter]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var f = btn.getAttribute('data-log-filter');
        app.logFilter = f;
        document.querySelectorAll('[data-log-filter]').forEach(function (b) {
          var on = b.getAttribute('data-log-filter') === f;
          b.className = 'px-2 py-0.5 rounded text-[10px] font-mono-ec border ' + (on ? 'bg-[#D4AF37]/25 text-[#F5DC9B] border-[#D4AF37]/60' : 'bg-[#070E1F]/65 text-slate-300 border-slate-700');
        });
        renderTerminalAndSynthesis(app);
      });
    });
  }

  root.EconChessTerminal = {
    SHOCK_TYPES: SHOCK_TYPES,
    SEVERITIES: SEVERITIES,
    buildShockPayload: buildShockPayload,
    evaluateAutonomousShock: evaluateAutonomousShock,
    showEmergencyBulletin: showEmergencyBulletin,
    pushQuarterLogs: pushQuarterLogs,
    renderTerminalAndSynthesis: renderTerminalAndSynthesis,
    refreshShockDropdown: refreshShockDropdown,
    syncSeverityVisibility: syncSeverityVisibility,
    bindTerminalAndShockControls: bindTerminalAndShockControls
  };
})(typeof window !== 'undefined' ? window : globalThis);
