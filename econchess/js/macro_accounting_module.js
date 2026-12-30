/* === macro_accounting_module.js === */
// EconChess Platform v1.1 — 4-Sector Macro Accounting (IMF FPP) & Transparent Black-Box Elasticities (Faz 7)
(function (root) {
  'use strict';

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

  function computeAccounting(app) {
    var st = app.currentState || {};
    var pol = app.policy || {};
    var prev = (app.history && app.history.length > 1) ? app.history[app.history.length - 2].state : st;

    var gShare = clamp(18.5 + ((Number(pol.govSpending || 20) - 20) * 0.45), 12.0, 34.0);
    var caPct = Number(st.currentAccount !== undefined ? st.currentAccount : -2.2);
    var nxShare = clamp(caPct, -12.0, 12.0);
    var realLoan = Number(st.commercialLoanRate || (Number(st.policyRate || 10) + 8)) - Number(st.inflation || 5);
    var iShare = clamp(22.0 - (realLoan * 0.22) + (Number(st.outputGap || 0) * 0.45), 11.0, 32.0);
    var cShare = Math.max(35.0, 100.0 - gShare - iShare - nxShare);
    // Exact normalization to 100.0%
    var sum = cShare + iShare + gShare + nxShare;
    cShare = cShare + (100.0 - sum);

    var budget = Number(st.budgetBalance || -3.0);
    var primary = Number(st.primaryBalance !== undefined ? st.primaryBalance : (budget + 2.1));
    var interestBurden = Math.max(0.2, primary - budget);
    var twinDeficit = budget <= -3.0 && caPct <= -3.0;

    // 3-way Inflation Contribution Decomposition (Inertia/Expectations + FX/Cost Push + Demand/Output Gap)
    var pi = Math.max(0.1, Number(st.inflation || 0));
    var cred = clamp(Number(st.credibility || 65), 10, 98);
    var fxPct = prev && prev.fxRate > 0 ? Math.max(0, ((Number(st.fxRate || prev.fxRate) - prev.fxRate) / prev.fxRate) * 100) : 0;
    var gapPos = Math.max(0, Number(st.outputGap || 0));

    var rawInertia = Math.max(0.5, pi * (0.48 + (100 - cred) * 0.0045));
    var rawFxCost = Math.max(0.2, fxPct * 0.34 + (Number(st.cds || 100) > 250 ? pi * 0.14 : pi * 0.08));
    var rawDemand = Math.max(0.15, gapPos * 0.85 + Math.max(0, -budget - 2.5) * 0.35 + pi * 0.09);
    var rawTotal = rawInertia + rawFxCost + rawDemand;

    var wInertia = Math.round((rawInertia / rawTotal) * 100);
    var wFx = Math.round((rawFxCost / rawTotal) * 100);
    var wDemand = Math.max(1, 100 - wInertia - wFx);

    return {
      real: { c: cShare, i: iShare, g: gShare, nx: nxShare, growth: Number(st.gdpGrowth || 0), gap: Number(st.outputGap || 0) },
      fiscal: { budget: budget, primary: primary, interestBurden: interestBurden, debtGdp: Number(st.debtGdp || 0) },
      external: { ca: caPct, reserves: Number(st.fxReserves || 0), months: Number(st.reserveMonths || 0), cds: Math.round(Number(st.cds || 0)), twinDeficit: twinDeficit },
      monetary: {
        realRate: Number(st.policyRate || 0) - Number(st.inflation || 0),
        spread: Number(st.commercialLoanRate || 0) - Number(st.policyRate || 0),
        car: Number(st.car || 16),
        npl: Number(st.npl || 2.5),
        credibility: Math.round(cred)
      },
      decomp: {
        pi: pi,
        inertiaPct: wInertia, inertiaPp: (pi * wInertia) / 100,
        fxPct: wFx, fxPp: (pi * wFx) / 100,
        demandPct: wDemand, demandPp: (pi * wDemand) / 100
      }
    };
  }

  function renderMacroAccounting(app) {
    var box = document.getElementById('macro-accounting-panel');
    if (!box || !app || !app.currentState) return;
    var isEn = app.lang === 'en';
    var d = computeAccounting(app);
    var M = root.EconChessMath;
    var resFmt = (M && typeof M.formatReserves === 'function') ? M.formatReserves(d.external.reserves, isEn) : ('$' + d.external.reserves.toFixed(0) + 'B');

    var elasticities = isEn ? [
      { k: 'Okun Law (Δu / Δg)', v: '-0.35', ref: 'Okun (1962), IMF WEO' },
      { k: 'New Keynesian Phillips Slope (κ)', v: '0.28–0.42', ref: 'Galí & Gertler (1999)' },
      { k: 'FX Pass-Through (ERPT)', v: '0.22–0.38', ref: 'World Bank MFMod' },
      { k: 'Taylor Rule Weights (φπ / φy)', v: '1.5 / 0.5', ref: 'Taylor (1993), Atlanta Fed' },
      { k: 'Transmission Lag (2Q)', v: '20% / 50% / 30%', ref: 'Rudebusch & Svensson (1998)' },
      { k: 'Asymmetric Credibility Threshold', v: 'Trust < 45', ref: 'Kydland & Prescott (1977)' }
    ] : [
      { k: 'Okun Yasası (Δu / Δg)', v: '-0.35', ref: 'Okun (1962), IMF WEO' },
      { k: 'Yeni Keynesyen Phillips Eğimi (κ)', v: '0.28–0.42', ref: 'Galí & Gertler (1999)' },
      { k: 'Kur Geçişkenliği (ERPT)', v: '0.22–0.38', ref: 'Dünya Bankası MFMod' },
      { k: 'Taylor Kuralı Ağırlıkları (φπ / φy)', v: '1.5 / 0.5', ref: 'Taylor (1993), Atlanta Fed' },
      { k: 'Aktarım Gecikmesi (2 Çeyrek)', v: '%20 / %50 / %30', ref: 'Rudebusch & Svensson (1998)' },
      { k: 'Asimetrik Kredibilite Eşiği', v: 'Güven < 45', ref: 'Kydland & Prescott (1977)' }
    ];

    var elRows = elasticities.map(function (e) {
      return '<div class="flex items-center justify-between gap-2 py-1 border-b border-slate-700/35 text-[10.5px]">' +
        '<span class="text-slate-200 font-medium">' + e.k + '</span>' +
        '<span class="font-mono-ec text-[#F5DC9B] font-semibold shrink-0">' + e.v + ' <span class="text-slate-400 font-sans font-normal">(' + e.ref + ')</span></span>' +
        '</div>';
    }).join('');

    box.innerHTML =
      '<div class="grid grid-cols-1 md:grid-cols-2 gap-3">' +

      // 1. Real Sector
      '<div class="rounded-xl bg-[#070B14]/55 border border-slate-700/55 p-3 space-y-1.5">' +
      '<div class="text-[10px] font-bold uppercase tracking-wider text-emerald-400">' + (isEn ? '1. Real Sector (Y = C + I + G + NX)' : '1. Reel Sektör (Y = C + I + G + NX)') + '</div>' +
      '<div class="grid grid-cols-4 gap-1 text-center font-mono-ec text-[10.5px]">' +
      '<div class="rounded bg-slate-900/60 py-1"><div class="text-[9px] text-slate-400">C</div><b>%' + d.real.c.toFixed(1) + '</b></div>' +
      '<div class="rounded bg-slate-900/60 py-1"><div class="text-[9px] text-slate-400">I</div><b>%' + d.real.i.toFixed(1) + '</b></div>' +
      '<div class="rounded bg-slate-900/60 py-1"><div class="text-[9px] text-slate-400">G</div><b>%' + d.real.g.toFixed(1) + '</b></div>' +
      '<div class="rounded bg-slate-900/60 py-1"><div class="text-[9px] text-slate-400">NX</div><b class="' + (d.real.nx < 0 ? 'text-rose-400' : 'text-emerald-400') + '">' + (d.real.nx >= 0 ? '+' : '') + '%' + d.real.nx.toFixed(1) + '</b></div>' +
      '</div>' +
      '<div class="flex justify-between text-[10px] text-slate-300 font-mono-ec pt-0.5">' +
      '<span>' + (isEn ? 'Real GDP Growth: ' : 'Reel Büyüme: ') + '<b>' + (d.real.growth >= 0 ? '+' : '') + '%' + d.real.growth.toFixed(1) + '</b></span>' +
      '<span>' + (isEn ? 'Output Gap: ' : 'Çıktı Açığı: ') + '<b>' + (d.real.gap >= 0 ? '+' : '') + '%' + d.real.gap.toFixed(1) + '</b></span>' +
      '</div></div>' +

      // 2. Fiscal Sector
      '<div class="rounded-xl bg-[#070B14]/55 border border-slate-700/55 p-3 space-y-1.5">' +
      '<div class="text-[10px] font-bold uppercase tracking-wider text-[#F5DC9B]">' + (isEn ? '2. Fiscal Sector (Treasury & Debt)' : '2. Mali Sektör (Hazine ve Bütçe)') + '</div>' +
      '<div class="grid grid-cols-2 gap-1.5 text-[10.5px] font-mono-ec">' +
      '<div class="flex justify-between"><span>' + (isEn ? 'Budget:' : 'Bütçe:') + '</span><b class="' + (d.fiscal.budget < -3 ? 'text-rose-400' : 'text-slate-100') + '">%' + d.fiscal.budget.toFixed(1) + '</b></div>' +
      '<div class="flex justify-between"><span>' + (isEn ? 'Primary:' : 'Faiz Dışı:') + '</span><b class="' + (d.fiscal.primary < 0 ? 'text-amber-300' : 'text-emerald-400') + '">%' + d.fiscal.primary.toFixed(1) + '</b></div>' +
      '<div class="flex justify-between"><span>' + (isEn ? 'Interest:' : 'Faiz Yükü:') + '</span><b class="text-slate-200">%' + d.fiscal.interestBurden.toFixed(1) + '</b></div>' +
      '<div class="flex justify-between"><span>' + (isEn ? 'Debt/GDP:' : 'Borç/GSYH:') + '</span><b class="text-[#67E8F9]">%' + d.fiscal.debtGdp.toFixed(1) + '</b></div>' +
      '</div></div>' +

      // 3. External Sector
      '<div class="rounded-xl bg-[#070B14]/55 border border-slate-700/55 p-3 space-y-1.5">' +
      '<div class="flex items-center justify-between gap-2">' +
      '<span class="text-[10px] font-bold uppercase tracking-wider text-[#67E8F9]">' + (isEn ? '3. External Sector (BoP)' : '3. Dış Sektör (Ödemeler Dengesi)') + '</span>' +
      (d.external.twinDeficit ? '<span class="px-1.5 py-0.5 rounded bg-rose-500/20 border border-rose-500/45 text-rose-300 text-[9px] font-mono-ec font-bold">' + (isEn ? 'TWIN DEFICIT' : 'İKİZ AÇIK') + '</span>' : '') +
      '</div>' +
      '<div class="grid grid-cols-2 gap-1.5 text-[10.5px] font-mono-ec">' +
      '<div class="flex justify-between"><span>' + (isEn ? 'Curr. Acc.:' : 'Cari Denge:') + '</span><b class="' + (d.external.ca < -3 ? 'text-rose-400' : 'text-emerald-400') + '">%' + d.external.ca.toFixed(1) + '</b></div>' +
      '<div class="flex justify-between"><span>' + (isEn ? 'Reserves:' : 'Rezerv:') + '</span><b class="text-emerald-300">' + resFmt + '</b></div>' +
      '<div class="flex justify-between"><span>' + (isEn ? 'Import Cover:' : 'İthalat Ayı:') + '</span><b class="' + (d.external.months < 3 ? 'text-rose-400' : 'text-slate-100') + '">' + d.external.months.toFixed(1) + (isEn ? ' mo' : ' ay') + '</b></div>' +
      '<div class="flex justify-between"><span>CDS:</span><b class="' + (d.external.cds > 300 ? 'text-rose-400' : 'text-amber-300') + '">' + d.external.cds + 'bp</b></div>' +
      '</div></div>' +

      // 4. Monetary & Financial Sector
      '<div class="rounded-xl bg-[#070B14]/55 border border-slate-700/55 p-3 space-y-1.5">' +
      '<div class="text-[10px] font-bold uppercase tracking-wider text-amber-300">' + (isEn ? '4. Monetary & Financial Sector' : '4. Parasal ve Finansal Sektör') + '</div>' +
      '<div class="grid grid-cols-2 gap-1.5 text-[10.5px] font-mono-ec">' +
      '<div class="flex justify-between"><span>' + (isEn ? 'Real Rate:' : 'Reel Faiz:') + '</span><b class="' + (d.monetary.realRate < 0 ? 'text-rose-400' : 'text-emerald-400') + '">' + (d.monetary.realRate >= 0 ? '+' : '') + '%' + d.monetary.realRate.toFixed(1) + '</b></div>' +
      '<div class="flex justify-between"><span>' + (isEn ? 'Loan Spread:' : 'Kredi Makası:') + '</span><b class="text-[#67E8F9]">+' + d.monetary.spread.toFixed(1) + 'p</b></div>' +
      '<div class="flex justify-between"><span>CAR / NPL:</span><b class="text-slate-100">%' + d.monetary.car.toFixed(1) + ' / %' + d.monetary.npl.toFixed(1) + '</b></div>' +
      '<div class="flex justify-between"><span>' + (isEn ? 'Credibility:' : 'Kredibilite:') + '</span><b class="text-[#F5DC9B]">' + d.monetary.credibility + '/100</b></div>' +
      '</div></div>' +

      '</div>' +

      // 5. Transparent Black-Box: Inflation Decomposition Bar + Cited Elasticities
      '<div class="rounded-xl bg-[#070B14]/55 border border-[#D4AF37]/30 p-3.5 space-y-2.5 mt-3">' +
      '<div class="flex flex-wrap items-center justify-between gap-2">' +
      '<span class="text-[10.5px] font-bold uppercase tracking-wider text-[#F5DC9B]">' + (isEn ? 'Inflation Decomposition (Why is CPI ' + d.decomp.pi.toFixed(1) + '%?)' : 'Enflasyon Katkı Ayrıştırması (TÜFE Neden %' + d.decomp.pi.toFixed(1) + '?)') + '</span>' +
      '<span class="text-[10px] font-mono-ec text-slate-400">' + (isEn ? '100% Accounting Attribution' : '%100 Yapısal Katkı Dağılımı') + '</span>' +
      '</div>' +
      '<div class="w-full h-3 rounded-full overflow-hidden flex bg-slate-800/80">' +
      '<div style="width:' + d.decomp.inertiaPct + '%;background:#D4AF37" title="Inertia"></div>' +
      '<div style="width:' + d.decomp.fxPct + '%;background:#EF4444" title="FX/Cost"></div>' +
      '<div style="width:' + d.decomp.demandPct + '%;background:#38BDF8" title="Demand"></div>' +
      '</div>' +
      '<div class="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[10.5px]">' +
      '<div class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-sm shrink-0" style="background:#D4AF37"></span><span class="text-slate-300">' + (isEn ? 'Expectations & Core:' : 'Beklenti & Çekirdek:') + ' <b class="font-mono-ec text-slate-100">%' + d.decomp.inertiaPct + '</b> <span class="font-mono-ec text-slate-400">(' + d.decomp.inertiaPp.toFixed(1) + 'p)</span></span></div>' +
      '<div class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-sm shrink-0" style="background:#EF4444"></span><span class="text-slate-300">' + (isEn ? 'FX & Cost Push:' : 'Kur & Maliyet:') + ' <b class="font-mono-ec text-slate-100">%' + d.decomp.fxPct + '</b> <span class="font-mono-ec text-slate-400">(' + d.decomp.fxPp.toFixed(1) + 'p)</span></span></div>' +
      '<div class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-sm shrink-0" style="background:#38BDF8"></span><span class="text-slate-300">' + (isEn ? 'Demand / Gap:' : 'Talep / Çıktı Açığı:') + ' <b class="font-mono-ec text-slate-100">%' + d.decomp.demandPct + '</b> <span class="font-mono-ec text-slate-400">(' + d.decomp.demandPp.toFixed(1) + 'p)</span></span></div>' +
      '</div>' +
      '<div class="pt-2 border-t border-slate-700/40">' +
      '<div class="text-[10px] font-bold uppercase tracking-wider text-slate-300 mb-1">' + (isEn ? 'Cited Structural Elasticities (Transparent Model Core)' : 'Atıflı Yapısal Esneklikler (Şeffaf Model Çekirdeği)') + '</div>' +
      elRows +
      '</div></div>';
  }

  root.EconChessAccounting = {
    computeAccounting: computeAccounting,
    renderMacroAccounting: renderMacroAccounting
  };
})(window);
