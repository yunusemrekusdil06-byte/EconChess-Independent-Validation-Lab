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
        bondDurationRisk: Number(st.bondDurationRisk || 0),
        fxOpenPosition: Number(st.fxOpenPosition || 0),
        credibility: Math.round(cred)
      },
      sfc: (function () {
        var sGov = Number(budget.toFixed(2));
        var sRow = Number((-caPct).toFixed(2));
        var bankValLoss = Number(((Number(st.bondDurationRisk || 0) + Number(st.fxOpenPosition || 0)) * 0.18).toFixed(2));
        var sPrivateTotal = -(sGov + sRow);
        var sBank = -bankValLoss;
        var sHh = Number((sPrivateTotal - sBank).toFixed(2));
        var leak = Number((sHh + sBank + sGov + sRow).toFixed(4));
        return { sHh: sHh, sBank: sBank, sGov: sGov, sRow: sRow, sfcLeakage: leak };
      })(),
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

    var mainDriverTr = (d.decomp.inertiaPct >= d.decomp.fxPct && d.decomp.inertiaPct >= d.decomp.demandPct)
      ? 'Enflasyonu şu an en çok <strong>beklentiler ve fiyatlama alışkanlığı</strong> sürüklüyor; güveni güçlendirmek kritik.'
      : (d.decomp.fxPct >= d.decomp.demandPct
        ? 'Enflasyonda ana baskı <strong>döviz kuru ve maliyet geçişkenliği</strong> kaynaklı; kur istikrarı ve risk primi belirleyici.'
        : 'Enflasyonu en çok <strong>yüksek iç talep ve ısınan ekonomi</strong> itiyor; talep tarafını soğutmak gerekiyor.');
    var mainDriverEn = (d.decomp.inertiaPct >= d.decomp.fxPct && d.decomp.inertiaPct >= d.decomp.demandPct)
      ? 'Inflation is driven mainly by <strong>expectations and core inertia</strong>; strengthening credibility is key.'
      : (d.decomp.fxPct >= d.decomp.demandPct
        ? 'Main inflation pressure comes from <strong>exchange rate and cost push</strong>; stabilizing FX and CDS matters most.'
        : 'Inflation is pushed mainly by <strong>strong domestic demand</strong>; cooling excess demand is the priority.');

    box.innerHTML =
      '<div class="grid grid-cols-1 md:grid-cols-2 gap-3">' +

      // 1. Real Sector
      '<div class="rounded-xl bg-white/5 border border-slate-700/55 p-3.5 space-y-2">' +
      '<div class="flex items-center justify-between gap-2"><span class="text-[10.5px] font-bold uppercase tracking-wider text-emerald-400">' + (isEn ? '1. Real Economy (GDP Components)' : '1. Reel Ekonomi (GSYH Dağılımı)') + '</span></div>' +
      '<div class="grid grid-cols-4 gap-1.5 text-center font-mono-ec text-[10.5px]">' +
      '<div class="rounded-lg bg-slate-900/50 border border-slate-700/40 py-1.5 px-1"><div class="text-[9px] text-slate-400 font-sans">' + (isEn ? 'Cons.' : 'Tüketim') + '</div><b>%' + d.real.c.toFixed(1) + '</b></div>' +
      '<div class="rounded-lg bg-slate-900/50 border border-slate-700/40 py-1.5 px-1"><div class="text-[9px] text-slate-400 font-sans">' + (isEn ? 'Invest.' : 'Yatırım') + '</div><b>%' + d.real.i.toFixed(1) + '</b></div>' +
      '<div class="rounded-lg bg-slate-900/50 border border-slate-700/40 py-1.5 px-1"><div class="text-[9px] text-slate-400 font-sans">' + (isEn ? 'Gov.' : 'Kamu') + '</div><b>%' + d.real.g.toFixed(1) + '</b></div>' +
      '<div class="rounded-lg bg-slate-900/50 border border-slate-700/40 py-1.5 px-1"><div class="text-[9px] text-slate-400 font-sans">' + (isEn ? 'Net Exp.' : 'Net İhr.') + '</div><b class="' + (d.real.nx < 0 ? 'text-rose-400' : 'text-emerald-400') + '">' + (d.real.nx >= 0 ? '+' : '') + '%' + d.real.nx.toFixed(1) + '</b></div>' +
      '</div>' +
      '<div class="flex justify-between text-[10.5px] text-slate-300 font-mono-ec pt-0.5">' +
      '<span>' + (isEn ? 'Real Growth: ' : 'Reel Büyüme: ') + '<b>' + (d.real.growth >= 0 ? '+' : '') + '%' + d.real.growth.toFixed(1) + '</b></span>' +
      '<span>' + (isEn ? 'Capacity Gap: ' : 'Kapasite Açığı: ') + '<b>' + (d.real.gap >= 0 ? '+' : '') + '%' + d.real.gap.toFixed(1) + '</b></span>' +
      '</div></div>' +

      // 2. Fiscal Sector
      '<div class="rounded-xl bg-white/5 border border-slate-700/55 p-3.5 space-y-2">' +
      '<div class="text-[10.5px] font-bold uppercase tracking-wider text-sky-300">' + (isEn ? '2. Public Budget & Debt' : '2. Kamu Bütçesi ve Borç') + '</div>' +
      '<div class="grid grid-cols-2 gap-2 text-[10.5px] font-mono-ec">' +
      '<div class="flex justify-between"><span>' + (isEn ? 'Budget Balance:' : 'Bütçe Dengesi:') + '</span><b class="' + (d.fiscal.budget < -3 ? 'text-rose-400' : 'text-slate-100') + '">%' + d.fiscal.budget.toFixed(1) + '</b></div>' +
      '<div class="flex justify-between"><span>' + (isEn ? 'Primary Bal.:' : 'Faiz Dışı:') + '</span><b class="' + (d.fiscal.primary < 0 ? 'text-amber-300' : 'text-emerald-400') + '">%' + d.fiscal.primary.toFixed(1) + '</b></div>' +
      '<div class="flex justify-between"><span>' + (isEn ? 'Interest Cost:' : 'Faiz Yükü:') + '</span><b class="text-slate-200">%' + d.fiscal.interestBurden.toFixed(1) + '</b></div>' +
      '<div class="flex justify-between"><span>' + (isEn ? 'Debt / GDP:' : 'Borç / GSYH:') + '</span><b class="text-[#67E8F9]">%' + d.fiscal.debtGdp.toFixed(1) + '</b></div>' +
      '</div></div>' +

      // 3. External Sector
      '<div class="rounded-xl bg-white/5 border border-slate-700/55 p-3.5 space-y-2">' +
      '<div class="flex items-center justify-between gap-2">' +
      '<span class="text-[10.5px] font-bold uppercase tracking-wider text-[#67E8F9]">' + (isEn ? '3. Foreign Trade & Reserves' : '3. Dış Denge ve Rezervler') + '</span>' +
      (d.external.twinDeficit ? '<span class="px-1.5 py-0.5 rounded bg-rose-500/20 border border-rose-500/45 text-rose-300 text-[9px] font-mono-ec font-bold">' + (isEn ? 'TWIN DEFICIT' : 'İKİZ AÇIK') + '</span>' : '') +
      '</div>' +
      '<div class="grid grid-cols-2 gap-2 text-[10.5px] font-mono-ec">' +
      '<div class="flex justify-between"><span>' + (isEn ? 'Curr. Account:' : 'Cari Denge:') + '</span><b class="' + (d.external.ca < -3 ? 'text-rose-400' : 'text-emerald-400') + '">%' + d.external.ca.toFixed(1) + '</b></div>' +
      '<div class="flex justify-between"><span>' + (isEn ? 'CB Reserves:' : 'MB Rezervi:') + '</span><b class="text-emerald-300">' + resFmt + '</b></div>' +
      '<div class="flex justify-between"><span>' + (isEn ? 'Import Cover:' : 'İthalat Güvencesi:') + '</span><b class="' + (d.external.months < 3 ? 'text-rose-400' : 'text-slate-100') + '">' + d.external.months.toFixed(1) + (isEn ? ' mo' : ' ay') + '</b></div>' +
      '<div class="flex justify-between"><span>' + (isEn ? 'Risk (CDS):' : 'Risk Primi:') + '</span><b class="' + (d.external.cds > 300 ? 'text-rose-400' : 'text-slate-100') + '">' + d.external.cds + ' bp</b></div>' +
      '</div></div>' +

      // 4. Monetary & Banking Sector (Zero raw CAR/NPL jargon!)
      '<div class="rounded-xl bg-white/5 border border-slate-700/55 p-3.5 space-y-2">' +
      '<div class="flex items-center justify-between gap-2">' +
      '<span class="text-[10.5px] font-bold uppercase tracking-wider text-violet-300">' + (isEn ? '4. Money & Banking Health' : '4. Para ve Bankacılık Sağlamlığı') + '</span>' +
      '<button type="button" class="ec-info-btn !w-4 !h-4 !text-[9.5px]" data-info-key="carNpl" aria-label="Banking Health Info">i</button>' +
      '</div>' +
      '<div class="grid grid-cols-2 gap-2 text-[10.5px] font-mono-ec">' +
      '<div class="flex justify-between"><span>' + (isEn ? 'Real Rate:' : 'Reel Faiz:') + '</span><b class="' + (d.monetary.realRate < 0 ? 'text-rose-400' : 'text-emerald-400') + '">' + (d.monetary.realRate >= 0 ? '+' : '') + '%' + d.monetary.realRate.toFixed(1) + '</b></div>' +
      '<div class="flex justify-between"><span>' + (isEn ? 'Loan Spread:' : 'Kredi Makası:') + '</span><b class="text-[#67E8F9]">+' + d.monetary.spread.toFixed(1) + 'p</b></div>' +
      '<div class="flex justify-between"><span>' + (isEn ? 'Bank Capital:' : 'Sermaye Yet.:') + '</span><b class="text-slate-100">%' + d.monetary.car.toFixed(1) + '</b></div>' +
      '<div class="flex justify-between"><span>' + (isEn ? 'Bad Loans:' : 'Takipteki Kredi:') + '</span><b class="' + (d.monetary.npl > 6 ? 'text-rose-400' : 'text-slate-100') + '">%' + d.monetary.npl.toFixed(1) + '</b></div>' +
      '<div id="macro-bank-duration-fx" class="col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1.5 mt-0.5 border-t border-slate-700/40">' +
      '<div class="flex justify-between gap-1"><span>' + (isEn ? 'Bond Duration Risk:' : 'Tahvil Faiz Riski:') + '</span><b class="' + (d.monetary.bondDurationRisk >= 1.0 ? 'text-rose-400' : (d.monetary.bondDurationRisk >= 0.35 ? 'text-amber-300' : 'text-emerald-400')) + '">-' + d.monetary.bondDurationRisk.toFixed(2) + (isEn ? 'pp' : 'p') + '</b></div>' +
      '<div class="flex justify-between gap-1"><span>' + (isEn ? 'FX Mismatch:' : 'Kur Uyumsuzluğu:') + '</span><b class="' + (d.monetary.fxOpenPosition >= 0.8 ? 'text-rose-400' : (d.monetary.fxOpenPosition >= 0.25 ? 'text-amber-300' : 'text-emerald-400')) + '">-' + d.monetary.fxOpenPosition.toFixed(2) + (isEn ? 'pp' : 'p') + '</b></div>' +
      '</div>' +
      '</div></div>' +

      '</div>' +

      // 5. Clean Inflation Decomposition Bar (Zero academic author citations in cockpit!)
      '<div class="rounded-xl bg-white/5 border border-slate-700/55 p-3.5 space-y-2.5 mt-3">' +
      '<div class="flex flex-wrap items-center justify-between gap-2">' +
      '<span class="text-[11px] font-bold uppercase tracking-wider text-slate-100">' + (isEn ? 'What is Driving Inflation (' + d.decomp.pi.toFixed(1) + '%)?' : 'Enflasyonu Ne İtiyor? (TÜFE %' + d.decomp.pi.toFixed(1) + ')') + '</span>' +
      '<span class="text-[10px] font-mono-ec text-slate-400">' + (isEn ? '3 Main Drivers' : '3 Temel Kaynak') + '</span>' +
      '</div>' +
      '<div class="w-full h-3 rounded-full overflow-hidden flex bg-slate-800/80">' +
      '<div style="width:' + d.decomp.inertiaPct + '%;background:#8B5CF6" title="Expectations"></div>' +
      '<div style="width:' + d.decomp.fxPct + '%;background:#EF4444" title="FX/Cost"></div>' +
      '<div style="width:' + d.decomp.demandPct + '%;background:#38BDF8" title="Demand"></div>' +
      '</div>' +
      '<div class="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[10.5px]">' +
      '<div class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-sm shrink-0" style="background:#8B5CF6"></span><span class="text-slate-300">' + (isEn ? 'Expectations:' : 'Beklentiler:') + ' <b class="font-mono-ec text-slate-100">%' + d.decomp.inertiaPct + '</b> <span class="font-mono-ec text-slate-400">(' + d.decomp.inertiaPp.toFixed(1) + 'p)</span></span></div>' +
      '<div class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-sm shrink-0" style="background:#EF4444"></span><span class="text-slate-300">' + (isEn ? 'FX & Costs:' : 'Kur & Maliyet:') + ' <b class="font-mono-ec text-slate-100">%' + d.decomp.fxPct + '</b> <span class="font-mono-ec text-slate-400">(' + d.decomp.fxPp.toFixed(1) + 'p)</span></span></div>' +
      '<div class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-sm shrink-0" style="background:#38BDF8"></span><span class="text-slate-300">' + (isEn ? 'Domestic Demand:' : 'İç Talep:') + ' <b class="font-mono-ec text-slate-100">%' + d.decomp.demandPct + '</b> <span class="font-mono-ec text-slate-400">(' + d.decomp.demandPp.toFixed(1) + 'p)</span></span></div>' +
      '</div>' +
      '<div class="pt-2 border-t border-slate-700/40 text-[11px] text-slate-300 leading-relaxed">' + (isEn ? mainDriverEn : mainDriverTr) + '</div>' +
      '</div>';
  }

  root.EconChessAccounting = {
    computeAccounting: computeAccounting,
    renderMacroAccounting: renderMacroAccounting
  };
})(window);
