/* === setup_module.js === */
/**
 * EconChess Platform v1.0 — Page 2 Setup Center:
 * Selected Global Economies (10) + Country Archetypes (6) + Historical Crises (4),
 * Translucent Glassmorphism Cards, Precision Triangle Steppers, Guiding Subtitles, Classroom Seed.
 * Strictly TR | EN. Zero Emojis. Zero technical/amateur banners.
 */
(function (root) {
  'use strict';

  var presetTab = 'g20'; // 'g20' | 'archetypes' | 'historical'

  var SVG_LEFT_TRI = '<svg class="w-3 h-3" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true"><polygon points="8.5,1.5 2.5,6 8.5,10.5"/></svg>';
  var SVG_RIGHT_TRI = '<svg class="w-3 h-3" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true"><polygon points="3.5,1.5 9.5,6 3.5,10.5"/></svg>';

  var ARCHETYPE_SVGS = {
    factory: '<svg class="w-7 h-7" viewBox="0 0 28 28" fill="none"><rect x="3" y="13" width="22" height="12" rx="1.5" fill="#1E293B" stroke="#E2B86B" stroke-width="1.4"/><path d="M5 13V8l6 3.5V8l6 3.5V5h6v8" stroke="#E2B86B" stroke-width="1.5" stroke-linejoin="round"/><circle cx="9.5" cy="19" r="2.2" stroke="#58A6FF" stroke-width="1.4"/><rect x="15" y="17" width="2.5" height="3" fill="#F1D592"/><rect x="19" y="17" width="2.5" height="3" fill="#F1D592"/></svg>',
    inflation: '<svg class="w-7 h-7" viewBox="0 0 28 28" fill="none"><path d="M4 21L10.5 14.5L15 18L23.5 7.5" stroke="#DA3633" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M18 7.5H23.5V13" stroke="#DA3633" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 24H24" stroke="#64748B" stroke-width="1.4"/><text x="11" y="23" fill="#F87171" font-family="monospace" font-size="7" font-weight="700">$$$</text></svg>',
    debt: '<svg class="w-7 h-7" viewBox="0 0 28 28" fill="none"><path d="M4 10H20M6 10V20M10 10V20M14 10V20M18 10V20M3 20H21M12 4L20 10H4L12 4Z" stroke="#94A3B8" stroke-width="1.4" stroke-linejoin="round"/><path d="M19.5 13L25.5 23H13.5L19.5 13Z" fill="#DA3633" fill-opacity="0.25" stroke="#F87171" stroke-width="1.5"/><path d="M19.5 17V19.8M19.5 21.3V21.7" stroke="#FCA5A5" stroke-width="1.5" stroke-linecap="round"/></svg>',
    vault: '<svg class="w-7 h-7" viewBox="0 0 28 28" fill="none"><rect x="4" y="5" width="18" height="17" rx="2.5" fill="#1E293B" stroke="#D4AF37" stroke-width="1.5"/><circle cx="13" cy="13.5" r="4" stroke="#F1D592" stroke-width="1.5"/><path d="M13 9.5V17.5M9 13.5H17" stroke="#D4AF37" stroke-width="1.2"/><ellipse cx="21" cy="21" rx="4" ry="1.8" fill="#D4AF37"/><ellipse cx="21" cy="18.5" rx="4" ry="1.8" fill="#F1D592"/></svg>',
    transition: '<svg class="w-7 h-7" viewBox="0 0 28 28" fill="none"><rect x="5" y="16" width="3.5" height="7" rx="0.8" fill="#58A6FF"/><rect x="11" y="12" width="3.5" height="11" rx="0.8" fill="#58A6FF"/><rect x="17" y="8" width="3.5" height="15" rx="0.8" fill="#D4AF37"/><path d="M4 11C9 6 16 5 23 6" stroke="#F1D592" stroke-width="1.6" stroke-linecap="round"/><path d="M20 4L23.5 6L20.8 9" stroke="#F1D592" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    deflation: '<svg class="w-7 h-7" viewBox="0 0 28 28" fill="none"><path d="M5 8L12 15L16 11L23 19" stroke="#58A6FF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M18 19H23V14" stroke="#58A6FF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M21 5V11M18 8H24M19 6L23 10M23 6L19 10" stroke="#93C5FD" stroke-width="1.2" stroke-linecap="round"/><text x="4" y="23" fill="#93C5FD" font-family="monospace" font-size="8" font-weight="700">0.2%</text></svg>'
  };

  var SETUP_SLIDERS = [
    { key: 'inflation',      tr: 'Enflasyon Oranı (%)',            en: 'Inflation Rate (%)',             min: -2.0, max: 85.0,  step: 0.5,  dec: 1 },
    { key: 'gdpGrowth',      tr: 'Reel GSYH Büyümesi (%)',         en: 'Real GDP Growth (%)',            min: -6.0, max: 10.0,  step: 0.1,  dec: 1 },
    { key: 'policyRate',     tr: 'Politika Faizi (%)',             en: 'Policy Rate (%)',                min: 0.0,  max: 65.0,  step: 0.25, dec: 2 },
    { key: 'unemployment',   tr: 'İşsizlik Oranı (%)',             en: 'Unemployment Rate (%)',          min: 2.0,  max: 28.0,  step: 0.1,  dec: 1 },
    { key: 'cds',            tr: 'CDS Risk Primi (puan)',          en: 'CDS Risk Spread (bp)',           min: 20,   max: 1400,  step: 10,   dec: 0 },
    { key: 'budgetBalance',  tr: 'Bütçe Dengesi (% GSYH)',         en: 'Budget Balance (% GDP)',         min: -12.0,max: 6.0,   step: 0.1,  dec: 1 },
    { key: 'debtGdp',        tr: 'Kamu Borcu / GSYH (%)',          en: 'Public Debt / GDP (%)',          min: 10,   max: 250,   step: 2,    dec: 0 },
    { key: 'fxReserves',     tr: 'Brüt Döviz Rezervi ($ Mr)',      en: 'Gross FX Reserves ($ Bn)',       min: 10,   max: 1000,  step: 5,    dec: 0 },
    { key: 'currentAccount', tr: 'Cari Denge (% GSYH)',            en: 'Current Account (% GDP)',        min: -10.0,max: 10.0,  step: 0.5,  dec: 1 },
    { key: 'gini',           tr: 'Gelir Eşitsizliği (Gini)',       en: 'Income Inequality (Gini)',       min: 0.24, max: 0.60,  step: 0.01, dec: 2 },
    { key: 'cbIndependence', tr: 'MB Bağımsızlığı (0–100)',        en: 'CB Independence (0–100)',        min: 15,   max: 95,    step: 5,    dec: 0, isInstitutional: true },
    { key: 'ruleOfLaw',      tr: 'Hukuk & Mali Güven (0–100)',     en: 'Rule of Law & Credibility',      min: 15,   max: 95,    step: 5,    dec: 0, isInstitutional: true }
  ];

  function getSetupSliderValue(app, cfg) {
    if (cfg.isInstitutional) {
      var inst = (app.setup && app.setup.institutional) || {};
      var v = inst[cfg.key];
      return Number.isFinite(Number(v)) ? Number(v) : 65;
    }
    var sv = app.setup && app.setup.state ? app.setup.state[cfg.key] : cfg.min;
    return Number.isFinite(Number(sv)) ? Number(sv) : cfg.min;
  }

  function applySetupSliderValue(app, key, val) {
    var cfg = SETUP_SLIDERS.find(function (x) { return x.key === key; });
    if (!cfg) return;
    var clamped = Math.max(cfg.min, Math.min(cfg.max, Number(val)));
    clamped = Math.round(clamped / cfg.step) * cfg.step;
    clamped = Number(clamped.toFixed(cfg.dec));
    if (cfg.isInstitutional) {
      if (!app.setup.institutional) app.setup.institutional = { cbIndependence: 65, fiscalCredibility: 65, ruleOfLaw: 65 };
      app.setup.institutional[key] = clamped;
      if (key === 'ruleOfLaw') app.setup.institutional.fiscalCredibility = clamped;
    } else {
      app.setup.state[key] = clamped;
      if (key === 'policyRate') app.setup.policy.policyRate = clamped;
      if (key === 'fxReserves') {
        app.setup.state.reserveMonths = Number(Math.max(0.5, Math.min(24, clamped / 28)).toFixed(1));
        app.setup._customFxReservesSet = true;
      } else if (app.setup.archetypeId === 'custom_free' && !app.setup._customFxReservesSet && root.EconChessMath && typeof root.EconChessMath.estimateFxReserves === 'function') {
        app.setup.state.fxReserves = root.EconChessMath.estimateFxReserves(app.setup.state);
        app.setup.state.reserveMonths = Number(Math.max(1.5, Math.min(20, app.setup.state.fxReserves / 28)).toFixed(1));
        var fxInp = document.querySelector('[data-setup-key="fxReserves"]');
        if (fxInp) fxInp.value = app.setup.state.fxReserves;
        var fxEl = document.getElementById('setup-val-fxReserves');
        if (fxEl) fxEl.textContent = Math.round(app.setup.state.fxReserves);
      }
    }
    if (!app.setup.provenance) app.setup.provenance = {};
    app.setup.provenance[key] = { type: 'user', sourceTr: 'Kullanıcı Senaryo Ayarı', sourceEn: 'User Scenario Adjustment', date: '' };
    var inp = document.querySelector('[data-setup-key="' + key + '"]');
    if (inp) inp.value = clamped;
    var el = document.getElementById('setup-val-' + key);
    if (el) el.textContent = cfg.dec === 0 ? Math.round(clamped) : clamped.toFixed(cfg.dec);
    updateSetupDiagnostics(app);
  }

  function renderSetupPage(app) {
    var isEn = app.lang === 'en';
    var M = root.EconChessMath;
    var archContainer = document.getElementById('setup-archetypes-list');
    var sliderContainer = document.getElementById('setup-sliders-grid');
    if (!archContainer || !sliderContainer) return;

    document.querySelectorAll('[data-preset-tab]').forEach(function (b) {
      var t = b.getAttribute('data-preset-tab');
      var on = t === presetTab;
      b.className = 'w-full py-2 pl-2 pr-6 rounded-xl text-[10.5px] sm:text-[11px] font-semibold border transition-colors leading-tight text-center break-words ' +
        (on ? 'ec-tab-active bg-slate-800/45 text-white border-slate-300/60 shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]' : 'ec-tab-idle bg-[#070B14]/35 text-slate-300 border-slate-700/55 hover:text-white');
      if (t === 'g20') b.textContent = isEn ? 'Selected Global Economies' : 'Seçilmiş Küresel Ekonomiler';
      else if (t === 'archetypes') b.textContent = isEn ? 'Ready Country Archetypes' : 'Hazır Ülke Arketipleri';
      else if (t === 'historical') b.textContent = isEn ? 'Historical Crises' : 'Tarihsel Krizler';
      else if (t === 'custom') b.textContent = isEn ? 'Create Custom Scenario' : 'Serbest Senaryo Oluştur';
    });

    // Mobile-only 4th tab visibility: hide custom sliders when viewing presets so Launch button is right below
    var customPanel = document.getElementById('setup-custom-panel');
    if (customPanel) {
      if (presetTab === 'custom') {
        customPanel.classList.remove('hidden');
        customPanel.classList.add('flex');
      } else {
        customPanel.classList.add('hidden');
        customPanel.classList.remove('flex');
      }
    }
    if (archContainer) {
      archContainer.classList.toggle('hidden', presetTab === 'custom');
    }

    var guideEl = document.getElementById('setup-tab-guide');
    if (guideEl) {
      if (presetTab === 'g20') {
        guideEl.textContent = isEn
          ? 'Select a major economy calibrated with current national baselines and live international data feeds.'
          : 'Güncel ulusal makro bazları ve canlı uluslararası veri akışlarıyla kalibre edilmiş bir ekonomi seçin.';
      } else if (presetTab === 'archetypes') {
        guideEl.textContent = isEn
          ? 'Choose a structural economy profile to study classic inflation, debt, rentier, or deflation dynamics.'
          : 'Enflasyon, borç krizi, rantiyer yapı veya deflasyon dinamiklerini test etmek için bir arketip seçin.';
      } else if (presetTab === 'custom') {
        guideEl.textContent = isEn
          ? 'Adjust inflation, policy rate, unemployment, CDS, and fiscal balance below to build your own economic scenario.'
          : 'Aşağıdaki göstergeleri kendiniz ayarlayarak sıfırdan kendi ekonomik senaryonuzu oluşturun.';
      } else {
        guideEl.textContent = isEn
          ? 'Replay historical macroeconomic turning points and test alternative policy paths.'
          : 'Tarihsel makroekonomik dönüm noktalarını yeniden deneyimleyip alternatif politika patikalarını test edin.';
      }
    }

    if (presetTab === 'g20' && Array.isArray(M.G20_COUNTRIES)) {
      archContainer.innerHTML =
        '<div class="grid grid-cols-1 gap-2">' +
        M.G20_COUNTRIES.map(function (c) {
          var active = app.setup.archetypeId === ('g20_' + c.code);
          var st = c.state || {};
          return (
            '<button type="button" data-g20-code="' + c.code + '" class="w-full text-left flex items-center gap-3 px-3.5 py-2.5 rounded-xl border transition-all duration-150 ' +
            (active
              ? 'bg-gradient-to-r from-[#D4AF37]/28 via-[#0B1222]/65 to-[#0B1222]/55 border-[#D4AF37]/85 shadow-[0_0_16px_rgba(212,175,55,0.22)]'
              : 'bg-[#080E1C]/48 border-slate-700/55 hover:border-[#D4AF37]/50 hover:bg-[#0D1628]/65') + '">' +
            '<div class="shrink-0 w-9 h-9 rounded-lg bg-[#050811]/70 border border-slate-700/70 flex items-center justify-center font-mono-ec text-xs font-bold text-[#F1D592]">' + c.code + '</div>' +
            '<div class="min-w-0 flex-1">' +
            '<div class="flex items-center justify-between gap-2">' +
            '<div class="text-xs font-semibold text-slate-100 truncate">' + (isEn ? c.nameEn : c.nameTr) + '</div>' +
            '<span class="shrink-0 text-[10px] font-mono-ec text-purple-300">CDS ' + Math.round(Number(st.cds || 0)) + '</span>' +
            '</div>' +
            '<div class="text-[10px] font-mono-ec text-slate-400 flex flex-wrap gap-x-2.5 gap-y-0.5 mt-1">' +
            '<span class="text-[#F1D592]">' + (isEn ? 'Inf ' : 'Enf ') + Number(st.inflation || 0).toFixed(1) + '%</span>' +
            '<span class="text-[#58A6FF]">' + (isEn ? 'Rate ' : 'Faiz ') + Number(st.policyRate || 0) + '%</span>' +
            '<span class="text-emerald-300">' + (isEn ? 'GDP ' : 'Büy ') + Number(st.gdpGrowth || 0).toFixed(1) + '%</span>' +
            '<span class="text-rose-300">' + (isEn ? 'Unemp ' : 'İşsiz ') + Number(st.unemployment || 0).toFixed(1) + '%</span>' +
            '<span class="text-slate-300">' + (isEn ? 'Debt ' : 'Borç ') + Number(st.debtGdp || 0).toFixed(0) + '%</span>' +
            '<span class="text-cyan-300">' + (isEn ? 'Res ' : 'Rez ') + root.EconChessMath.formatReserves(st.fxReserves || 0, isEn) + '</span>' +
            '</div></div></button>'
          );
        }).join('') + '</div>';

      archContainer.querySelectorAll('[data-g20-code]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var code = btn.getAttribute('data-g20-code');
          app.selectG20Country(code, false);
          app.showToast(isEn ? ('Loaded ' + code + ' economic baseline.') : (code + ' ekonomik başlangıç verileri yüklendi.'));
        });
      });
    } else {
      var list = presetTab === 'historical' ? M.HISTORICAL_CASES : M.ARCHETYPES;
      archContainer.innerHTML = list.map(function (a) {
        var active = app.setup.archetypeId === a.id;
        var yrBadge = a.yearTag ? '<span class="px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-400/40 text-[9px] font-mono-ec text-[#F1D592] shrink-0">' + a.yearTag + '</span>' : '';
        return (
          '<button type="button" data-archetype="' + a.id + '" class="w-full text-left flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl border transition-all duration-150 ' +
          (active
            ? 'bg-gradient-to-r from-[#D4AF37]/28 via-[#0B1222]/65 to-[#0B1222]/55 border-[#D4AF37]/85 shadow-[0_0_20px_rgba(212,175,55,0.24)]'
            : 'bg-[#080E1C]/48 border-slate-700/55 hover:border-[#D4AF37]/50 hover:bg-[#0D1628]/65') + '">' +
          '<div class="shrink-0 w-10 h-10 rounded-lg bg-[#050811]/70 border border-slate-700/70 flex items-center justify-center">' + (ARCHETYPE_SVGS[a.iconKey] || ARCHETYPE_SVGS.factory) + '</div>' +
          '<div class="min-w-0 flex-1">' +
          '<div class="flex items-center justify-between gap-2"><span class="text-xs sm:text-sm font-semibold text-slate-100 truncate">' + a.code + ': ' + (isEn ? a.nameEn : a.nameTr) + '</span>' + yrBadge + '</div>' +
          '<div class="text-[10px] font-mono-ec text-slate-400 flex flex-wrap gap-x-2.5 mt-0.5">' +
          '<span class="text-[#F1D592]">' + (isEn ? 'Inflation ' : 'Enflasyon ') + a.state.inflation + '%</span>' +
          '<span class="text-[#58A6FF]">CDS ' + a.state.cds + 'bp</span>' +
          '<span>Gini ' + a.state.gini.toFixed(2) + '</span>' +
          '<span>' + (isEn ? 'Debt ' : 'Borç ') + a.state.debtGdp + '%</span>' +
          '<span class="text-emerald-300">' + (isEn ? 'Res ' : 'Rezerv ') + root.EconChessMath.formatReserves(a.state.fxReserves || 0, isEn) + '</span>' +
          '</div></div></button>'
        );
      }).join('');

      if (presetTab === 'historical') {
        var isCustomActive = app.setup.archetypeId === 'custom_free';
        archContainer.innerHTML += (
          '<button type="button" id="btn-custom-archetype-mode" class="w-full text-left flex items-center gap-3.5 px-3.5 py-3 rounded-xl border transition-all duration-150 mt-2 ' +
          (isCustomActive
            ? 'bg-gradient-to-r from-[#22D3EE]/22 via-[#0B1222]/70 to-[#0B1222]/55 border-[#22D3EE]/80 shadow-[0_0_18px_rgba(34,211,238,0.2)]'
            : 'bg-[#080E1C]/55 border-dashed border-[#D4AF37]/55 hover:border-[#F5DC9B] hover:bg-[#0D1628]/70') + '">' +
          '<div class="shrink-0 w-10 h-10 rounded-lg bg-[#050811]/80 border border-[#D4AF37]/45 flex items-center justify-center font-mono-ec text-sm font-bold text-[#F5DC9B]">+</div>' +
          '<div class="min-w-0 flex-1">' +
          '<div class="text-xs sm:text-sm font-semibold text-[#F5DC9B]">' + (isEn ? 'Build Your Own Archetype / Scenario' : 'Kendi Arketipini ve Özel Senaryonu Oluştur') + '</div>' +
          '<div class="text-[10.5px] text-slate-300 mt-0.5 leading-snug">' + (isEn ? 'Design custom inflation, growth, rate, CDS, and fiscal parameters freely in the editor.' : 'Enflasyon, büyüme, faiz, CDS ve bütçe parametrelerini editörde sıfırdan serbestçe kurgulayın.') + '</div>' +
          '</div></button>'
        );
        var customBtn = document.getElementById('btn-custom-archetype-mode');
        if (customBtn) {
          customBtn.addEventListener('click', function () {
            app.setup.archetypeId = 'custom_free';
            app.setup.name = isEn ? 'Custom Economy Scenario' : 'Özel Ekonomi Senaryosu';
            if (root.EconChessMath && typeof root.EconChessMath.estimateFxReserves === 'function') {
              app.setup.state.fxReserves = root.EconChessMath.estimateFxReserves(app.setup.state);
              app.setup.state.reserveMonths = Number(Math.max(1.5, Math.min(20, app.setup.state.fxReserves / 28)).toFixed(1));
            }
            renderSetupPage(app);
            var ed = document.getElementById('setup-sliders-grid');
            if (ed && ed.scrollIntoView) ed.scrollIntoView({ behavior: 'smooth', block: 'center' });
            app.showToast(isEn ? 'Custom scenario editor ready.' : 'Özel senaryo kurulumu aktif; kaydırıcılarla ekonominizi tasarlayın.');
          });
        }
      }

      archContainer.querySelectorAll('[data-archetype]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var aid = btn.getAttribute('data-archetype');
          app.selectArchetype(aid);
          app.showToast(isEn ? 'Scenario baseline applied to editor.' : 'Senaryo başlangıç verileri editöre uygulandı.');
        });
      });
    }

    // 2x3 Translucent Gold Slider Cards with Precision Triangle Stepper Arrows + (i) Info Buttons
    sliderContainer.innerHTML = SETUP_SLIDERS.map(function (cfg) {
      var val = getSetupSliderValue(app, cfg);
      var disp = cfg.dec === 0 ? Math.round(val) : Number(val).toFixed(cfg.dec);
      return (
        '<div class="ec-subcard hover:border-[#D4AF37]/55 p-3.5 transition-colors">' +
        '<div class="flex items-center justify-between gap-2 mb-1">' +
        '<span class="text-xs font-medium text-slate-200 truncate">' + (isEn ? cfg.en : cfg.tr) + '</span>' +
        '<button type="button" class="ec-info-btn" data-info-key="' + cfg.key + '" aria-label="Info">i</button>' +
        '</div>' +
        '<div class="text-center font-mono-ec text-sm font-bold text-[#F1D592] mb-1.5" id="setup-val-' + cfg.key + '">' + disp + '</div>' +
        '<div class="flex items-center gap-2">' +
        '<button type="button" class="ec-step-btn" data-setup-step="' + cfg.key + '" data-dir="-1" aria-label="Decrease">' + SVG_LEFT_TRI + '</button>' +
        '<input type="range" class="ec-slider flex-1 min-w-0" data-setup-key="' + cfg.key + '" min="' + cfg.min + '" max="' + cfg.max + '" step="' + cfg.step + '" value="' + val + '">' +
        '<button type="button" class="ec-step-btn" data-setup-step="' + cfg.key + '" data-dir="1" aria-label="Increase">' + SVG_RIGHT_TRI + '</button>' +
        '</div>' +
        '<div class="flex justify-between text-[10px] font-mono-ec text-slate-400 mt-1 px-7"><span>' + cfg.min + '</span><span>' + cfg.max + '</span></div>' +
        '</div>'
      );
    }).join('');

    sliderContainer.querySelectorAll('[data-setup-key]').forEach(function (inp) {
      inp.addEventListener('input', function () {
        applySetupSliderValue(app, inp.getAttribute('data-setup-key'), parseFloat(inp.value));
      });
    });

    sliderContainer.querySelectorAll('[data-setup-step]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var key = btn.getAttribute('data-setup-step');
        var dir = parseInt(btn.getAttribute('data-dir'), 10);
        var cfg = SETUP_SLIDERS.find(function (x) { return x.key === key; });
        if (!cfg) return;
        applySetupSliderValue(app, key, getSetupSliderValue(app, cfg) + dir * cfg.step);
      });
    });


    var peChk = document.getElementById('toggle-political-economy');
    var peBadge = document.getElementById('pe-toggle-badge');
    var peTitle = document.getElementById('pe-toggle-title');
    var peDesc = document.getElementById('pe-toggle-desc');
    var peCta = document.getElementById('pe-toggle-cta');
    var peOn = !!(app.setup && app.setup.institutional && app.setup.institutional.politicalEconomyEnabled);
    if (peChk) peChk.checked = peOn;
    if (peTitle) peTitle.textContent = isEn ? 'Political Economy & Feasibility Layer (Optional)' : 'Siyasi Ekonomi ve Uygulanabilirlik Katmanı (Opsiyonel)';
    if (peDesc) peDesc.textContent = isEn
      ? 'When enabled, unemployment spikes and kitchen inflation raise Public Pressure (0-100); crossing 70 triggers fiscal slippage and credibility friction.'
      : 'Açıldığında işsizlik artışı ve mutfak enflasyonu Kamuoyu Baskı Endeksini (0–100) yükseltir; 70 eşiği aşılırsa mali gevşeme baskısı ve uygulama sürtünmesi devreye girer.';
    if (peCta) peCta.textContent = isEn ? 'Enable Layer' : 'Aktifleştir';



    if (peBadge) {
      peBadge.textContent = peOn ? (isEn ? 'ACTIVE' : 'AKTİF') : (isEn ? 'OFF' : 'KAPALI');
      peBadge.className = 'px-2 py-0.5 rounded-full text-[10px] font-mono-ec border ' + (peOn ? 'bg-amber-500/20 text-[#F5DC9B] border-[#D4AF37]/55' : 'bg-slate-800/80 text-slate-300 border-slate-700');
    }

    var asChk = document.getElementById('toggle-setup-auto-shock');
    var cockpitAsChk = document.getElementById('toggle-auto-shock');
    if (cockpitAsChk) cockpitAsChk.checked = !!app.autoShockEnabled;
    var asBadge = document.getElementById('auto-shock-badge');
    var asTitle = document.getElementById('auto-shock-title');
    var asDesc = document.getElementById('auto-shock-desc');
    var asCta = document.getElementById('auto-shock-cta');
    var asOn = !!app.autoShockEnabled;
    if (asChk) asChk.checked = asOn;
    if (asTitle) asTitle.textContent = isEn ? 'Autonomous Shock Mode (Unscheduled External Shocks)' : 'Otonom Şok Modu (Öngörülemez Dışsal Şoklar)';
    if (asDesc) asDesc.textContent = isEn
      ? 'When enabled, unscheduled external shocks (geopolitical energy spikes, sudden capital outflows, or supply bottlenecks) can strike in unpredictable quarters—even while inflation is falling—stress-testing your policy framework.'
      : 'Açıldığında gerçek hayattaki jeopolitik gerilim, enerji/emtia sıçraması veya ani sermaye çıkışı gibi öngörülemez dışsal şoklar belirsiz bir çeyrekte (ekonomi iyileşirken bile) aniden devreye girer ve politika çerçevenizi stres testine sokar.';
    if (asCta) asCta.textContent = isEn ? 'Enable Mode' : 'Aktifleştir';
    if (asBadge) {
      asBadge.textContent = asOn ? (isEn ? 'ACTIVE' : 'AKTİF') : (isEn ? 'OFF' : 'KAPALI');
      asBadge.className = 'px-2 py-0.5 rounded-full text-[10px] font-mono-ec border ' + (asOn ? 'bg-rose-500/20 text-rose-300 border-rose-400/55' : 'bg-slate-800/80 text-slate-300 border-slate-700');
    }

    updateSetupDiagnostics(app);
  }

  function updateSetupDiagnostics(app) {
    var s = app.setup.state;
    var isEn = app.lang === 'en';
    var resEl = document.getElementById('setup-reserve-readout');
    if (resEl) {
      var resVal = Number(s.fxReserves || 0).toFixed(1);
      var resMo = Number(s.reserveMonths || 6).toFixed(1);
      var isCustom = app.setup.archetypeId === 'custom_free';
      resEl.innerHTML =
        '<div class="flex flex-wrap items-center gap-x-2 gap-y-0.5 min-w-0">' +
        '<span class="text-[11px] font-bold uppercase tracking-wider text-[#F5DC9B]">' + (isEn ? 'Gross Official Reserves' : 'Brüt Resmi Uluslararası Rezerv') + '</span>' +
        '<span class="text-[10px] text-slate-300">' + (isCustom ? (isEn ? '(Custom calibrated)' : '(Özel senaryoya göre kalibre)') : (isEn ? '(Gold + FX + SDR, USD)' : '(Altın + Döviz + SDR, USD)')) + '</span>' +
        '</div>' +
        '<div class="font-mono-ec text-xs font-bold text-emerald-300 shrink-0">' + root.EconChessMath.formatReserves(s.fxReserves || 0, isEn) + ' <span class="text-[10px] text-slate-400 font-normal">(' + resMo + (isEn ? ' mo.)' : ' ay)') + '</span></div>';
    }
    if (root.EconChessVisual && root.EconChessVisual.setMacroAtmosphere) {
      root.EconChessVisual.setMacroAtmosphere(s.cds, s.inflation, s.credibility || 70);
    }
  }

  function bindSetupControls(app) {

    var peToggle = document.getElementById('toggle-political-economy');
    if (peToggle) {
      peToggle.addEventListener('change', function () {
        if (!app.setup.institutional) app.setup.institutional = {};
        app.setup.institutional.politicalEconomyEnabled = !!peToggle.checked;
        renderSetupPage(app);
      });
    }

    var asToggle = document.getElementById('toggle-setup-auto-shock');
    if (asToggle) {
      asToggle.addEventListener('change', function () {
        app.autoShockEnabled = !!asToggle.checked;
        renderSetupPage(app);
      });
    }

    document.querySelectorAll('[data-preset-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        presetTab = btn.getAttribute('data-preset-tab');
        var M = root.EconChessMath;
        if (presetTab === 'historical' && M && Array.isArray(M.HISTORICAL_CASES) && M.HISTORICAL_CASES.length) {
          var alreadyHist = M.HISTORICAL_CASES.some(function (x) { return x.id === app.setup.archetypeId; });
          if (!alreadyHist) { app.selectArchetype(M.HISTORICAL_CASES[0].id); return; }
        } else if (presetTab === 'archetypes' && M && Array.isArray(M.ARCHETYPES) && M.ARCHETYPES.length) {
          var alreadyArch = M.ARCHETYPES.some(function (x) { return x.id === app.setup.archetypeId; });
          if (!alreadyArch) { app.selectArchetype(M.ARCHETYPES[0].id); return; }
        } else if (presetTab === 'g20' && M && Array.isArray(M.G20_COUNTRIES) && M.G20_COUNTRIES.length) {
          if (String(app.setup.archetypeId || '').indexOf('g20_') !== 0) {
            app.selectG20Country(M.G20_COUNTRIES[0].code, false);
            return;
          }
        }
        renderSetupPage(app);
      });
    });

    // v1.6.6: Setup tab (i) buttons use native tooltip_katex_engine.js floating popover via data-info-key

    var cCode = document.getElementById('classroom-code-input');
    var cStudent = document.getElementById('classroom-student-input');
    var cGenBtn = document.getElementById('btn-generate-class-code');
    if (cCode) cCode.addEventListener('input', function () { app.classroom.classCode = cCode.value.trim().toUpperCase(); app.classroom.code = app.classroom.classCode; });
    if (cStudent) cStudent.addEventListener('input', function () { app.classroom.studentName = cStudent.value.trim(); app.classroom.student = app.classroom.studentName; });
    if (cGenBtn && cCode) {
      cGenBtn.addEventListener('click', function () {
        var code = 'DEU-IKT-' + Math.floor(1000 + Math.random() * 9000);
        cCode.value = code;
        app.classroom.classCode = code;
        app.classroom.code = code;
        app.showToast((app.lang === 'en' ? 'Classroom code created: ' : 'Sınıf Senaryo Kodu oluşturuldu: ') + code);
      });
    }

    var launchBtn = document.getElementById('btn-launch-cockpit');
    if (launchBtn) launchBtn.addEventListener('click', function () { app.launchSimulation(); });
  }

  root.EconChessSetup = {
    renderSetupPage: renderSetupPage,
    updateSetupDiagnostics: updateSetupDiagnostics,
    bindSetupControls: bindSetupControls
  };
})(typeof window !== 'undefined' ? window : globalThis);
