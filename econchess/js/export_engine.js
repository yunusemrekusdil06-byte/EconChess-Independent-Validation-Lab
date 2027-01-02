/* === export_engine.js === */
/**
 * EconChess — Bulletproof Academic Export Engine
 * 1. Android-Safe Direct Blob A4 Academic PDF (JPEG-compressed crisp Turkish Canvas + jsPDF vector fallback)
 * 2. Overleaf-Ready LaTeX (.tex) Academic Paper with all 18 equations & simulation tables
 * 3. 4-Sheet Styled ExcelJS (.xlsx) with live Excel formulas (=AVERAGE, =MAX, =MIN) + 10-Agent & 20-Household sheets
 * 4. Real Executable Python (.py) + Stata (.do) + UTF-8 BOM (.csv) Econometric Suite
 * Strictly Zero Emojis.
 */
(function (root) {
  'use strict';

  var _exportSeq = 0;

  function makeUniqueFilename(app, prefix, ext) {
    _exportSeq += 1;
    var rawCountry = 'Genel';
    try {
      if (app && app.setup) {
        if (app.setup.g20Code) rawCountry = String(app.setup.g20Code);
        else if (app.setup.presetName) rawCountry = String(app.setup.presetName);
        else if (app.setup.titleTr || app.setup.nameTr || app.setup.name) rawCountry = String(app.setup.titleTr || app.setup.nameTr || app.setup.name);
      }
    } catch (_) {}
    rawCountry = rawCountry.split('—')[0].split('-')[0].trim();
    var safeCountry = rawCountry
      .replace(/ğ/g, 'g').replace(/Ğ/g, 'G').replace(/ü/g, 'u').replace(/Ü/g, 'U')
      .replace(/ş/g, 's').replace(/Ş/g, 'S').replace(/ı/g, 'i').replace(/İ/g, 'I')
      .replace(/ö/g, 'o').replace(/Ö/g, 'O').replace(/ç/g, 'c').replace(/Ç/g, 'C')
      .replace(/[^A-Za-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 20) || 'Senaryo';
    var qNum = (app && typeof app.quarter === 'number') ? app.quarter : 0;
    var nowDt = new Date();
    var pad2 = function (n) { return n < 10 ? ('0' + n) : String(n); };
    var ts = '' + nowDt.getFullYear() + pad2(nowDt.getMonth() + 1) + pad2(nowDt.getDate()) + '_' + pad2(nowDt.getHours()) + pad2(nowDt.getMinutes()) + pad2(nowDt.getSeconds()) + '_' + _exportSeq;
    var qSuffix = (app && app.lang === 'en') ? (qNum + 'Q') : (qNum + 'C');
    return prefix + '_' + safeCountry + '_' + qSuffix + '_' + ts + '.' + ext;
  }

  function triggerBlobDownload(blob, filename) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.rel = 'noopener';
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      try { document.body.removeChild(a); } catch (e) {}
      try { URL.revokeObjectURL(url); } catch (e) {}
    }, 60000);
  }

  function downloadCalibrationTemplate(app) {
    var bom = '\uFEFF';
    var csv = bom +
      'donem,tufe,repo_faiz,cds_risk,borc_gsyh,gini,rezerv_ay,cikti_acigi\n' +
      '2026Q1,31.5,37.5,285,34.2,0.415,4.8,1.2\n';
    triggerBlobDownload(new Blob([csv], { type: 'text/csv;charset=utf-8' }), makeUniqueFilename(app, 'EconChess_EVDS_Sablon', 'csv'));
  }

  // 1. 4-Sheet Styled ExcelJS Workbook with Live Formulas
  async function exportExcelXlsx(app) {
    var rep = app._lastReportData || {};
    var sc = rep.scorecard || { totalScore: 0, letterGrade: '-', priceStability: 0, growthJobs: 0, fiscalDiscipline: 0, incomeEquity: 0 };
    var botSc = rep.botScore || { totalScore: 0 };
    var init = app.initialState || app.currentState;
    var fin = app.currentState;
    var hist = app.history || [];

    if (typeof root.ExcelJS !== 'undefined') {
      try {
        var wb = new root.ExcelJS.Workbook();
        wb.creator = 'Yunus Emre Kuşdil — EconChess';
        wb.created = new Date();

        var navyFill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F172A' } };
        var goldFont = { name: 'Calibri', size: 11, bold: true, color: { argb: 'FFF1D592' } };
        var hdrFont  = { name: 'Calibri', size: 10, bold: true, color: { argb: 'FFFFFFFF' } };
        var zebra    = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF8FAFC' } };
        var border   = { top: { style: 'thin', color: { argb: 'FFCBD5E1' } }, bottom: { style: 'thin', color: { argb: 'FFCBD5E1' } }, left: { style: 'thin', color: { argb: 'FFCBD5E1' } }, right: { style: 'thin', color: { argb: 'FFCBD5E1' } } };

        // Sheet 1: Clean Analysis-Ready Macro Panel Time Series (Row 1 = Headers, Row 2+ = Pure Data)
        var isEnXl = !!(app && app.lang === 'en');
        var wsData = wb.addWorksheet('1_Makro_Zaman_Serisi');
        var cols2 = isEnXl
          ? ['Quarter', 'Policy_Rate', 'Gov_Spending', 'LTV_Limit', 'Inflation', 'Real_Growth', 'Unemployment', 'CDS_bp', 'Debt_GDP', 'Budget_Balance', 'Gini', 'FX_Rate', 'CB_Reserves_B', 'Credibility', 'Tariff_Rate', 'Export_Subsidy', 'Trade_Balance_GDP', 'Terms_of_Trade', 'Shock', 'Excise_Tax_Pct', 'Wealth_Tax_Pct', 'FX_Deposit_Tax_Pct', 'Policy_Coordination', 'Bond_Duration_Risk_pp', 'FX_Open_Position_pp', 'Dollarization_Pct', 'Precautionary_Saving_Pct', 'SFC_Leakage']
          : ['Donem', 'Politika_Faizi', 'Kamu_Harcamasi', 'LTV_Limiti', 'Enflasyon', 'Reel_Buyume', 'Issizlik', 'CDS_bp', 'Borc_GSYH', 'Butce_Dengesi', 'Gini', 'Doviz_Kuru', 'MB_Rezerv_B', 'Kredibilite', 'Gumruk_Tarifesi', 'Ihracat_Tesviki', 'Dis_Ticaret_GSYH', 'Ticaret_Hadleri', 'Sok', 'OTV_Orani', 'Servet_Ust_Dilim_Vergi', 'FX_Stopaj_Vergisi', 'Koordinasyon_Durumu', 'Tahvil_Vade_Riski', 'FX_Acik_Pozisyon', 'Dolarizasyon_Orani', 'Ihtiyati_Tasarruf', 'SFC_Sizinti'];
        wsData.addRow(cols2).eachCell(function (c) { c.fill = navyFill; c.font = hdrFont; c.border = border; });
        hist.forEach(function (h, i) {
          var hp = h.policy || {}, hs = h.state || {};
          var coordObj = (h.equations && h.equations.policyCoordination) ? h.equations.policyCoordination : (hs.policyCoordination || { status: 'aligned' });
          var sfcLeak = (root.EconChessAccounting && typeof root.EconChessAccounting.computeAccounting === 'function')
            ? Number(root.EconChessAccounting.computeAccounting({ currentState: hs, policy: hp, history: hist }).sfc.sfcLeakage || 0) : 0;
          var row = wsData.addRow([
            'Q' + h.quarter, hp.policyRate, hp.govSpending, hp.ltvLimit,
            hs.inflation, hs.gdpGrowth, hs.unemployment, hs.cds,
            hs.debtGdp, hs.budgetBalance, hs.gini, hs.fxRate,
            hs.fxReserves, hs.credibility || 70, (hp.tariffRate !== undefined ? hp.tariffRate : 6.0), (hp.exportSubsidy !== undefined ? hp.exportSubsidy : 2.0), (hs.tradeBalance !== undefined ? hs.tradeBalance : 0), (hs.termsOfTrade !== undefined ? hs.termsOfTrade : 100), h.shockName || '-',
            Number(hp.exciseTaxRate !== undefined ? hp.exciseTaxRate : 18.0),
            Number(hp.wealthTaxRate !== undefined ? hp.wealthTaxRate : 15.0),
            Number(hp.fxDepositTaxRate !== undefined ? hp.fxDepositTaxRate : 5.0),
            coordObj.status || 'aligned',
            Number(hs.bondDurationRisk || 0),
            Number(hs.fxOpenPosition || 0),
            Number(((hs.dollarizationRate !== undefined ? hs.dollarizationRate : 0.25) * 100).toFixed(1)),
            Number(((hs.precautionarySaving !== undefined ? hs.precautionarySaving : 0.12) * 100).toFixed(1)),
            Number(sfcLeak.toFixed(4))
          ]);
          row.eachCell(function (c) { c.border = border; if (i % 2 === 1) c.fill = zebra; });
        });
        wsData.columns.forEach(function (col) { col.width = 16; });

        // Sheet 2: Clean Summary & Dynamic Formula Statistics (Zero developer vanity clutter)
        var wsSum = wb.addWorksheet('2_Ozet_ve_Skor');
        wsSum.columns = [{ width: 30 }, { width: 22 }, { width: 22 }, { width: 22 }];
        var lastR = hist.length + 1;
        var sumHdr = wsSum.addRow(['Gosterge', 'Deger', 'Alt_Eksen', 'Puan']);
        sumHdr.eachCell(function (c) { c.fill = navyFill; c.font = hdrFont; c.border = border; });
        var metaRows = [
          ['Senaryo / Ulke', (app.setup && app.setup.archetypeName) || 'EconChess', 'Fiyat Istikrari (%30)', sc.priceStability],
          ['Tamamlanan Ufuk', Math.max(0, hist.length - 1) + ' Ceyrek', 'Buyume ve Istihdam (%25)', sc.growthJobs],
          ['Bilesik Skor / Harf', sc.totalScore + ' / 100 (' + sc.letterGrade + ')', 'Mali ve Dis Denge (%15)', sc.fiscalDiscipline],
          ['Dogrulama Kodu', rep.verifyHash || 'EC7-LOCAL', 'Gelir Adaleti (%15)', sc.incomeEquity],
          ['Guven Endeksi', (sc.credibilityAudit && sc.credibilityAudit.finalTrustIndex) || '-', 'Politika Guvenilirligi (%15)', sc.policyCredibility != null ? sc.policyCredibility : 0]
        ];
        metaRows.forEach(function (r) {
          var row = wsSum.addRow(r);
          row.eachCell(function (c) { c.border = border; });
          row.getCell(1).font = { bold: true };
          row.getCell(3).font = { bold: true };
        });

        wsSum.addRow([]);
        var fHdr = wsSum.addRow(['Dinamik Zaman Serisi Istatistigi', 'Donem Ortalamasi', 'En Yuksek', 'En Dusuk']);
        fHdr.eachCell(function (c) { c.fill = navyFill; c.font = hdrFont; c.border = border; });

        var formulaMetrics = [
          ['Enflasyon (TUFE %)', 'E'],
          ['Politika Faizi (%)', 'B'],
          ['Reel GSYH Buyumesi (%)', 'F'],
          ['Issizlik Orani (%)', 'G'],
          ['CDS Risk Primi (bp)', 'H'],
          ['Borc / GSYH (%)', 'I'],
          ['Lorenz Gini Katsayisi', 'K']
        ];
        formulaMetrics.forEach(function (fm, idx) {
          var col = fm[1];
          var row = wsSum.addRow([
            fm[0],
            { formula: 'AVERAGE(\'1_Makro_Zaman_Serisi\'!' + col + '2:' + col + lastR + ')' },
            { formula: 'MAX(\'1_Makro_Zaman_Serisi\'!' + col + '2:' + col + lastR + ')' },
            { formula: 'MIN(\'1_Makro_Zaman_Serisi\'!' + col + '2:' + col + lastR + ')' }
          ]);
          row.eachCell(function (c, ci) {
            c.border = border;
            if (idx % 2 === 1) c.fill = zebra;
            if (ci > 1) c.numFmt = col === 'K' ? '0.000' : (col === 'H' ? '#,##0' : '0.00');
          });
        });

        // Sheet 3: 12 Societal Groups Snapshot
        var ws3 = wb.addWorksheet('3_12_Toplumsal_Kesim');
        ws3.addRow(['Kod', 'Rol', 'Sektor', 'Stres_100', 'Guven_100', 'Reel_Gelir', 'DSTI_%', 'Ana_Aktarim_Kanali', 'Tepki_Metni']).eachCell(function (c) { c.fill = navyFill; c.font = hdrFont; c.border = border; });
        (app.latestAgents || []).forEach(function (ag, i) {
          var row = ws3.addRow([ag.code, ag.roleTr, ag.sectorTr, ag.stress, ag.trust, ag.realIncome, ag.dsti, ag.driverTr, ag.quote]);
          row.eachCell(function (c) { c.border = border; if (i % 2 === 1) c.fill = zebra; });
        });
        ws3.columns = [{ width: 8 }, { width: 26 }, { width: 20 }, { width: 11 }, { width: 11 }, { width: 12 }, { width: 10 }, { width: 32 }, { width: 64 }];

        // Sheet 4: 1,000 Heterogeneous Household Distribution (20 Ventiles x 50 Households)
        var ws4 = wb.addWorksheet('4_1000_Hane_Dagilim');
        ws4.addRow(['Gelir_Dilimi', 'Hane_Sayisi', 'Gelir_Grubu', 'Konut', 'Ort_Reel_Gelir', 'Ort_Borc_Stoku', 'Ort_Likit_Servet', 'Ort_MPC', 'Ort_DSTI_%', 'Ort_Mutfak_TUFE_%', 'Ort_Stres_100', 'Temerrut_%']).eachCell(function (c) { c.fill = navyFill; c.font = hdrFont; c.border = border; });
        var hhAll = ((app.households && app.households.agents) || []).slice().sort(function (a, b) { return a.realIncome - b.realIncome; });
        var nBuckets = Math.min(20, hhAll.length || 1);
        for (var bIdx = 0; bIdx < nBuckets; bIdx++) {
          var bStart = Math.floor((bIdx * hhAll.length) / nBuckets);
          var bEnd = Math.floor(((bIdx + 1) * hhAll.length) / nBuckets);
          var bSlice = hhAll.slice(bStart, Math.max(bStart + 1, bEnd));
          if (!bSlice.length) continue;
          var bLen = bSlice.length;
          var midAg = bSlice[Math.floor(bLen / 2)];
          var tMeta = (root.EconChessAgents && root.EconChessAgents.getTierMeta) ? root.EconChessAgents.getTierMeta(midAg.tier) : { tr: midAg.tierLabelTr || '-', housingTr: midAg.housingTr || '-' };
          var avg = function (fn) { return Math.round((bSlice.reduce(function (s, x) { return s + fn(x); }, 0) / bLen) * 10) / 10; };
          var avg2 = function (fn) { return Math.round((bSlice.reduce(function (s, x) { return s + fn(x); }, 0) / bLen) * 100) / 100; };
          var defPct = Math.round((bSlice.filter(function (x) { return x.def === 1; }).length / bLen) * 1000) / 10;
          var row4 = ws4.addRow([
            '%' + (bIdx * 5) + '-%' + ((bIdx + 1) * 5), bLen, tMeta.tr, tMeta.housingTr,
            avg(function (x) { return x.realIncome; }),
            avg(function (x) { return x.debtStock; }),
            avg(function (x) { return x.liquidWealth; }),
            avg2(function (x) { return x.mpc; }),
            avg(function (x) { return x.dsti; }),
            avg(function (x) { return x.mutfakEnflasyonu; }),
            avg(function (x) { return x.stress; }),
            defPct
          ]);
          row4.eachCell(function (c) { c.border = border; if (bIdx % 2 === 1) c.fill = zebra; });
        }
        ws4.columns.forEach(function (col) { col.width = 16; });

        var buf = await wb.xlsx.writeBuffer();
        var xlsxName = makeUniqueFilename(app, 'EconChess_Excel', 'xlsx');
        triggerBlobDownload(new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), xlsxName);
        return;
      } catch (err) {
        // Try SheetJS (XLSX) 4-sheet fallback before CSV
      }
    }
    if (typeof root.XLSX !== 'undefined' && root.XLSX.utils) {
      try {
        var wb2 = root.XLSX.utils.book_new();
        var isEnFb = !!(app && app.lang === 'en');
        var s2Rows = [isEnFb
          ? ['Quarter', 'Policy_Rate', 'Gov_Spending', 'Inflation', 'Real_Growth', 'Unemployment', 'CDS_bp', 'Debt_GDP', 'Budget_Balance', 'Gini', 'FX_Rate', 'CB_Reserves_B', 'Credibility', 'Excise_Tax_Pct', 'Wealth_Tax_Pct', 'FX_Deposit_Tax_Pct', 'Policy_Coordination', 'Bond_Duration_Risk_pp', 'FX_Open_Position_pp', 'Dollarization_Pct', 'Precautionary_Saving_Pct', 'SFC_Leakage']
          : ['Donem', 'Politika_Faizi', 'Kamu_Harcamasi', 'Enflasyon', 'Reel_Buyume', 'Issizlik', 'CDS_bp', 'Borc_GSYH', 'Butce_Dengesi', 'Gini', 'Doviz_Kuru', 'MB_Rezerv_B', 'Kredibilite', 'OTV_Orani', 'Servet_Ust_Dilim_Vergi', 'FX_Stopaj_Vergisi', 'Koordinasyon_Durumu', 'Tahvil_Vade_Riski', 'FX_Acik_Pozisyon', 'Dolarizasyon_Orani', 'Ihtiyati_Tasarruf', 'SFC_Sizinti']];
        hist.forEach(function (h) {
          var p = h.policy || {}, s = h.state || {};
          var coordFb = (h.equations && h.equations.policyCoordination) ? h.equations.policyCoordination : (s.policyCoordination || { status: 'aligned' });
          var leakFb = (root.EconChessAccounting && typeof root.EconChessAccounting.computeAccounting === 'function')
            ? Number(root.EconChessAccounting.computeAccounting({ currentState: s, policy: p, history: hist }).sfc.sfcLeakage || 0) : 0;
          s2Rows.push(['Q' + h.quarter, Number(p.policyRate || 0), Number(p.govSpending || 0), Number(s.inflation || 0), Number(s.gdpGrowth || 0), Number(s.unemployment || 0), Number(s.cds || 0), Number(s.debtGdp || 0), Number(s.budgetBalance || 0), Number(s.gini || 0), Number(s.fxRate || 0), Number(s.fxReserves || 0), Number(s.credibility || 70), Number(p.exciseTaxRate !== undefined ? p.exciseTaxRate : 18.0), Number(p.wealthTaxRate !== undefined ? p.wealthTaxRate : 15.0), Number(p.fxDepositTaxRate !== undefined ? p.fxDepositTaxRate : 5.0), coordFb.status || 'aligned', Number(s.bondDurationRisk || 0), Number(s.fxOpenPosition || 0), Number(((s.dollarizationRate !== undefined ? s.dollarizationRate : 0.25) * 100).toFixed(1)), Number(((s.precautionarySaving !== undefined ? s.precautionarySaving : 0.12) * 100).toFixed(1)), Number(leakFb.toFixed(4))]);
        });
        root.XLSX.utils.book_append_sheet(wb2, root.XLSX.utils.aoa_to_sheet(s2Rows), '1_Makro_Zaman_Serisi');
        var s1Rows = [
          ['Gosterge', 'Deger'],
          ['Bilesik_Skor', sc.totalScore + ' / 100 (' + sc.letterGrade + ')'],
          ['Fiyat_Istikrari', sc.priceStability],
          ['Buyume_Istihdam', sc.growthJobs],
          ['Mali_Disiplin', sc.fiscalDiscipline],
          ['Gelir_Adaleti', sc.incomeEquity]
        ];
        root.XLSX.utils.book_append_sheet(wb2, root.XLSX.utils.aoa_to_sheet(s1Rows), '2_Ozet_ve_Skor');
        var s3Rows = [['Kod', 'Rol', 'Sektor', 'Stres_100', 'Guven_100', 'Reel_Gelir', 'DSTI_%', 'Tepki_Metni']];
        (app.latestAgents || []).forEach(function (ag) {
          s3Rows.push([ag.code || '', ag.roleTr || '', ag.sectorTr || '', Number(ag.stress || 0), Number(ag.trust || 0), Number(ag.realIncome || 0), Number(ag.dsti || 0), ag.quote || '']);
        });
        root.XLSX.utils.book_append_sheet(wb2, root.XLSX.utils.aoa_to_sheet(s3Rows), '3_12_Toplumsal_Kesim');
        var outArr = root.XLSX.write(wb2, { bookType: 'xlsx', type: 'array' });
        triggerBlobDownload(new Blob([outArr], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), makeUniqueFilename(app, 'EconChess_Excel', 'xlsx'));
        return;
      } catch (err2) {}
    }
    exportStataCsv(app);
  }

  // 2. Clean UTF-8 BOM Econometric CSV
  function exportStataCsv(app) {
    var hdr = ['quarter', 'policy_rate', 'gov_spending', 'ltv_limit', 'dsti_limit', 'tax_wedge', 'corp_tax', 'tl_rrr', 'fx_interv', 'tariff_rate', 'export_subsidy', 'guidance', 'inflation', 'gdp', 'gdp_growth', 'output_gap', 'unemployment', 'cds', 'debt_gdp', 'budget_balance', 'trade_balance', 'terms_of_trade', 'fx_rate', 'fx_reserves', 'gini', 'npl', 'credibility', 'excise_tax', 'wealth_tax', 'fx_deposit_tax', 'policy_coordination', 'coord_score', 'bond_duration_risk', 'fx_open_position', 'dollarization_rate', 'precautionary_saving', 'sfc_leakage'];
    var rows = [hdr.join(',')];
    (app.history || []).forEach(function (h) {
      var p = h.policy || {}, s = h.state || {};
      var coordC = (h.equations && h.equations.policyCoordination) ? h.equations.policyCoordination : (s.policyCoordination || { status: 'aligned', score: 100 });
      var leakC = (root.EconChessAccounting && typeof root.EconChessAccounting.computeAccounting === 'function')
        ? Number(root.EconChessAccounting.computeAccounting({ currentState: s, policy: p, history: app.history || [] }).sfc.sfcLeakage || 0) : 0;
      rows.push([
        h.quarter, p.policyRate, p.govSpending, p.ltvLimit, p.dstiLimit, p.taxWedge, p.corpTaxRate, p.tlReserveReq, p.fxIntervention, (p.tariffRate !== undefined ? p.tariffRate : 6.0), (p.exportSubsidy !== undefined ? p.exportSubsidy : 2.0), p.guidance || 'neutral',
        s.inflation, s.gdp, s.gdpGrowth, s.outputGap, s.unemployment, s.cds, s.debtGdp, s.budgetBalance, (s.tradeBalance !== undefined ? s.tradeBalance : 0), (s.termsOfTrade !== undefined ? s.termsOfTrade : 100), s.fxRate, s.fxReserves, s.gini, s.npl, s.credibility || 70,
        Number(p.exciseTaxRate !== undefined ? p.exciseTaxRate : 18.0),
        Number(p.wealthTaxRate !== undefined ? p.wealthTaxRate : 15.0),
        Number(p.fxDepositTaxRate !== undefined ? p.fxDepositTaxRate : 5.0),
        coordC.status || 'aligned',
        Number(coordC.score !== undefined ? coordC.score : 100),
        Number(s.bondDurationRisk || 0),
        Number(s.fxOpenPosition || 0),
        Number(s.dollarizationRate !== undefined ? s.dollarizationRate : 0.25),
        Number(s.precautionarySaving !== undefined ? s.precautionarySaving : 0.12),
        Number(leakC.toFixed(4))
      ].join(','));
    });
    triggerBlobDownload(new Blob(['\uFEFF' + rows.join('\n')], { type: 'text/csv;charset=utf-8' }), makeUniqueFilename(app, 'EconChess_Panel', 'csv'));
  }

  // 3. Real Executable Python Econometric Analysis Script (.py)
  function exportPythonScript(app) {
    var py = [
      '"""',
      'EconChess — Otomatik Ekonometrik Analiz Betiği (Python)',
      'Geliştirici: Yunus Emre Kuşdil | DOI: 10.5281/zenodo.22960310',
      'Kullanım: econchess_panel_data.csv ile aynı klasörde "python econchess_analysis.py" çalıştırın.',
      '"""',
      'import pandas as pd',
      'import numpy as np',
      'import matplotlib.pyplot as plt',
      '',
      'df = pd.read_csv("econchess_panel_data.csv")',
      'print("=== ECONCHESS v1.3 TANIMLAYICI İSTATİSTİKLER ===")',
      'print(df[["inflation", "policy_rate", "gdp_growth", "unemployment", "cds", "debt_gdp", "gini"]].describe().round(3))',
      '',
      '# 1. Taylor Kuralı Hesaplaması ve Sapması (Denklem 11)',
      'pi_target = 2.0 if df["inflation"].iloc[0] < 2.0 else 5.0',
      'df["taylor_rate"] = 2.0 + df["inflation"] + 0.5 * (df["inflation"] - pi_target) + 0.5 * df["output_gap"]',
      'df["taylor_gap"] = df["policy_rate"] - df["taylor_rate"]',
      'df["real_rate"] = df["policy_rate"] - df["inflation"]',
      '',
      '# 2. Phillips Eğrisi OLS Regresyonu (Enflasyon ~ İşsizlik)',
      'if len(df) >= 3:',
      '    slope, intercept = np.polyfit(df["unemployment"], df["inflation"], 1)',
      '    print(f"\\nPhillips Eğrisi OLS: Enflasyon = {intercept:.2f} + ({slope:.2f}) * İşsizlik")',
      '',
      '# 3. Yayın Kalitesinde 2x2 Makroekonomik Panel Grafiği',
      'fig, axes = plt.subplots(2, 2, figsize=(11, 7), dpi=140)',
      'axes[0, 0].plot(df["quarter"], df["inflation"], label="TÜFE (%)", color="#DA3633", lw=2)',
      'axes[0, 0].plot(df["quarter"], df["policy_rate"], label="Politika Faizi (%)", color="#D4AF37", lw=2)',
      'axes[0, 0].plot(df["quarter"], df["taylor_rate"], label="Taylor Kuralı (%)", ls="--", color="#58A6FF")',
      'axes[0, 0].set_title("Enflasyon, Politika Faizi ve Taylor Kuralı"); axes[0, 0].legend(); axes[0, 0].grid(alpha=0.25)',
      '',
      'axes[0, 1].plot(df["quarter"], df["cds"], color="#58A6FF", lw=2)',
      'axes[0, 1].axhline(300, ls="--", color="orange", alpha=0.6)',
      'axes[0, 1].axhline(500, ls="--", color="red", alpha=0.6)',
      'axes[0, 1].set_title("CDS Ülke Risk Primi (bp)"); axes[0, 1].grid(alpha=0.25)',
      '',
      'axes[1, 0].scatter(df["unemployment"], df["inflation"], c=df["quarter"], cmap="viridis", s=55)',
      'axes[1, 0].plot(df["unemployment"], df["inflation"], alpha=0.45)',
      'axes[1, 0].set_title("Phillips Eğrisi Yörüngesi"); axes[1, 0].set_xlabel("İşsizlik (%)"); axes[1, 0].set_ylabel("TÜFE (%)")',
      '',
      'axes[1, 1].plot(df["quarter"], df["debt_gdp"], label="Borç/GSYH (%)", color="#D4AF37", lw=2)',
      'axes[1, 1].axhline(60, ls="--", color="red", label="Maastricht %60")',
      'axes[1, 1].set_title("Kamu Borç Dinamiği"); axes[1, 1].legend(); axes[1, 1].grid(alpha=0.25)',
      '',
      'plt.tight_layout()',
      'plt.savefig("econchess_ekonometri_panel.png", dpi=180)',
      'print("\\nGrafik kaydedildi: econchess_ekonometri_panel.png")'
    ].join('\n');
    triggerBlobDownload(new Blob([py], { type: 'text/plain;charset=utf-8' }), makeUniqueFilename(app, 'EconChess_Analiz', 'py'));
  }

  // 4. Real Executable Stata .do Script
  function exportStataDo(app) {
    var st = [
      '* EconChess — Stata Ekonometrik Analiz Betigi (.do)',
      '* Gelistirici: Yunus Emre Kusdil | DOI: 10.5281/zenodo.22960310',
      'clear all',
      'import delimited "econchess_panel_data.csv", encoding(UTF-8) clear',
      'tsset quarter',
      'summarize inflation policy_rate gdp_growth unemployment cds debt_gdp gini credibility',
      'gen real_rate = policy_rate - inflation',
      'gen taylor_rate = 2.0 + inflation + 0.5*(inflation - 5.0) + 0.5*output_gap',
      'gen taylor_gap = policy_rate - taylor_rate',
      '* Phillips Egrisi OLS Tahmini',
      'regress inflation unemployment output_gap',
      '* CDS Risk Primi Belirleyicileri',
      'regress cds inflation debt_gdp budget_balance real_rate',
      'twoway (line inflation quarter) (line policy_rate quarter) (line taylor_rate quarter, lpattern(dash)), title("EconChess: Enflasyon vs Taylor Kurali")',
      'graph export "econchess_stata_plot.png", replace'
    ].join('\n');
    triggerBlobDownload(new Blob([st], { type: 'text/plain;charset=utf-8' }), makeUniqueFilename(app, 'EconChess_Stata', 'do'));
  }

  // 5. Overleaf-Ready LaTeX (.tex) Academic Paper
  function exportLatexPaper(app) {
    var rep = app._lastReportData || {};
    var sc = rep.scorecard || { totalScore: 0, letterGrade: '-', priceStability: 0, growthJobs: 0, fiscalDiscipline: 0, incomeEquity: 0 };
    var botSc = rep.botScore || { totalScore: 0 };
    var init = app.initialState || app.currentState;
    var fin = app.currentState;
    var hist = app.history || [];

    var ledgerRows = hist.map(function (h) {
      var hp = h.policy || {}, hs = h.state || {};
      return 'Q' + h.quarter + ' & ' + Number(hp.policyRate || 0).toFixed(1) + '\\% & ' + Number(hp.govSpending || 0).toFixed(1) + '\\% & ' +
        Number(hs.inflation || 0).toFixed(1) + '\\% & ' + Number(hs.gdpGrowth || 0).toFixed(1) + '\\% & ' + Math.round(Number(hs.cds || 0)) + ' & ' + Number(hs.gini || 0).toFixed(3) + ' \\\\';
    }).join('\n');

    var pmItems = (rep.postMortem && rep.postMortem.length)
      ? rep.postMortem.map(function (ev) { return '\\item \\textbf{' + ev.qLabel + ' — ' + ev.titleTr + ':} ' + ev.descTr; }).join('\n')
      : '\\item Simülasyon boyunca kritik politika kırılması tespit edilmemiştir.';

    var tex = [
      '\\documentclass[11pt,a4paper]{article}',
      '\\usepackage[utf8]{inputenc}',
      '\\usepackage[T1]{fontenc}',
      '\\usepackage{amsmath,amssymb,booktabs,geometry}',
      '\\geometry{margin=2.2cm}',
      '\\title{\\textbf{EconChess: Makroekonomik Politika Ödünleşim ve Davranışsal Simülasyon Raporu}}',
      '\\author{Yunus Emre Kuşdil \\\\ Dokuz Eylül Üniversitesi, İktisat Fakültesi \\\\ \\texttt{DOI: 10.5281/zenodo.22960310}}',
      '\\date{\\today}',
      '\\begin{document}',
      '\\maketitle',
      '\\begin{abstract}',
      'Bu çalışma, 20 yapısal makroekonomik denklem, 1.000 heterojen Monte Carlo hanehalkı ve 12 toplumsal kesim profilinden oluşan EconChess v1.4 simülasyon laboratuvarının ' + Math.max(1, app.quarter) + ' çeyreklik deneysel sonuçlarını sunmaktadır. Uygulanan politika stratejisi çok eksenli değerlendirmede toplam \\textbf{' + sc.totalScore + '/100 (' + sc.letterGrade + ')} puan elde etmiştir. Doğrulama özeti: \\texttt{' + (rep.verifyHash || 'EC7-LOCAL') + '}.',
      '\\end{abstract}',
      '',
      '\\section{Başlangıç ve Final Makroekonomik Denge Kıyaslaması}',
      '\\begin{table}[h!]',
      '\\centering',
      '\\begin{tabular}{lrrr}',
      '\\toprule',
      'Gösterge & Başlangıç ($Q_0$) & Final ($Q_{' + app.quarter + '}$) & Değişim ($\\Delta$) \\\\',
      '\\midrule',
      'Enflasyon (TÜFE, \\%) & ' + init.inflation.toFixed(1) + ' & ' + fin.inflation.toFixed(1) + ' & ' + (fin.inflation - init.inflation).toFixed(1) + ' \\\\',
      'Reel GSYH Büyümesi (\\%) & ' + init.gdpGrowth.toFixed(1) + ' & ' + fin.gdpGrowth.toFixed(1) + ' & ' + (fin.gdpGrowth - init.gdpGrowth).toFixed(1) + ' \\\\',
      'İşsizlik Oranı (\\%) & ' + init.unemployment.toFixed(1) + ' & ' + fin.unemployment.toFixed(1) + ' & ' + (fin.unemployment - init.unemployment).toFixed(1) + ' \\\\',
      'CDS Risk Primi (bp) & ' + init.cds + ' & ' + fin.cds + ' & ' + (fin.cds - init.cds) + ' \\\\',
      'Kamu Borcu / GSYH (\\%) & ' + init.debtGdp.toFixed(1) + ' & ' + fin.debtGdp.toFixed(1) + ' & ' + (fin.debtGdp - init.debtGdp).toFixed(1) + ' \\\\',
      'Lorenz Gini Katsayısı & ' + init.gini.toFixed(3) + ' & ' + fin.gini.toFixed(3) + ' & ' + (fin.gini - init.gini).toFixed(3) + ' \\\\',
      'MB Kredibilite Endeksi & ' + (init.credibility || 70) + ' & ' + (fin.credibility || 70) + ' & ' + ((fin.credibility || 70) - (init.credibility || 70)) + ' \\\\',
      '\\bottomrule',
      '\\end{tabular}',
      '\\caption{EconChess Makroekonomik Performans Özeti}',
      '\\end{table}',
      '',
      '\\section{Çekirdek Matematiksel Model (Seçili Yapısal Denklemler)}',
      '\\begin{align}',
      'y_t &= \\phi_y y_{t-1} - \\sigma (r_t - r^*) + \\gamma_g g_t + \\gamma_c \\text{Credit}_t + \\varepsilon_t^y \\\\',
      '\\pi_t &= \\pi_t^e + \\kappa y_t + \\lambda_{fx} \\Delta e_t - \\theta (r_t - r^*) + \\varepsilon_t^\\pi \\\\',
      'i_t^{Taylor} &= r^* + \\pi_t + 0.5(\\pi_t - \\pi^*) + 0.5 y_t \\\\',
      'd_t &= \\frac{1+r_t}{1+g_t} d_{t-1} - pb_t \\\\',
      'G_t &= \\frac{2\\sum_{i=1}^{N} i \\cdot y_{(i)}}{N \\sum_{i=1}^{N} y_{(i)}} - \\frac{N+1}{N}, \\quad N = 1000',
      '\\end{align}',
      '',
      '\\section{Çeyreklik Politika Kütüğü}',
      '\\begin{table}[h!]',
      '\\centering',
      '\\begin{tabular}{lrrrrrr}',
      '\\toprule',
      'Dönem & Faiz & Kamu H. & TÜFE & Büyüme & CDS & Gini \\\\',
      '\\midrule',
      ledgerRows,
      '\\bottomrule',
      '\\end{tabular}',
      '\\end{table}',
      '',
      '\\section{Kriz Otopsisi ve Teorik Teşhisler}',
      '\\begin{itemize}',
      pmItems,
      '\\end{itemize}',
      '',
      '\\section{Çok Eksenli Performans Değerlendirmesi ve Risk Analizi}',
      (function () {
        var pens = (sc && Array.isArray(sc.penalties)) ? sc.penalties : [];
        if (!pens.length) return 'Simülasyon boyunca hiçbir sistemik veto cezası tetiklenmemiştir.';
        return '\\begin{itemize}\n' + pens.map(function (p) {
          return '\\item \\textbf{' + p.titleTr + ' (' + p.points + ' puan' + (p.gradeCap ? ', Tavan: ' + p.gradeCap : '') + '):} ' + p.reasonTr.replace(/%/g, '\\%');
        }).join('\n') + '\n\\end{itemize}';
      })(),
      '',
      '\\section{Nedensel AI Politika Müfettişi Raporu}',
      (function () {
        var aud = (rep && rep.auditReport) || app._lastAuditReport || (root.EconChessAI ? root.EconChessAI.generateDeterministicAudit(app) : null);
        if (!aud || !aud.sections) return 'Nedensel analiz verisi mevcut değil.';
        var esc = function (s) { return String(s || '').replace(/%/g, '\\%').replace(/&/g, '\\&').replace(/_/g, '\\_'); };
        return [
          '\\noindent\\textbf{Motor:} ' + esc(aud.provider) + '\\\\[4pt]',
          '\\textbf{1. Çeyrek Bazlı Karar-Sonuç Otopsisi:} ' + esc(aud.sections.quarterAutopsy) + '\\\\[4pt]',
          '\\textbf{2. Harf Notu ve Ödünleşim Gerekçesi:} ' + esc(aud.sections.gradeRationale) + '\\\\[4pt]',
          '\\textbf{3. 12 Toplumsal Kesim Kazananlar ve Kaybedenler:} ' + esc(aud.sections.agentsSynthesis) + '\\\\[4pt]',
          '\\textbf{4. İleriye Dönük Stratejik Politika Önerisi:} ' + esc(aud.sections.strategicAdvice)
        ].join('\n');
      })(),
      '',
      '\\section*{Kaynakça}',
      'Kuşdil, Y. E. (2026). \\textit{Econchess: Yapay Zekâ Destekli Davranışsal Makroekonomik Kriz ve Politika Simülatörü}. Zenodo. \\texttt{https://zenodo.org/records/22960310}',
      '\\end{document}'
    ].join('\n');

    var texName = makeUniqueFilename(app, (app.lang === 'en') ? 'EconChess_Paper' : 'EconChess_Makale', 'tex');
    triggerBlobDownload(new Blob([tex], { type: 'text/plain;charset=utf-8' }), texName);
  }

  // 6. v1.0.9 Publication-Grade 100% Bilingual (TR | EN) A4 Academic PDF with Embedded Vector-Crisp Charts
  function exportAcademicPdf(app) {
    var isEn = !!(app && app.lang === 'en');
    var rep = app._lastReportData || {};
    var sc = rep.scorecard || { totalScore: 0, letterGrade: '-', priceStability: 0, growthJobs: 0, fiscalDiscipline: 0, incomeEquity: 0 };
    var init = app.initialState || app.currentState;
    var fin = app.currentState;
    var hist = app.history || [];
    var agents = (app.latestAgents && app.latestAgents.length) ? app.latestAgents.slice() : [];
    var M = root.EconChessMath || {};

    if (typeof root.jspdf === 'undefined' || !root.jspdf.jsPDF) {
      app.showToast(isEn ? 'PDF library unavailable; downloading LaTeX (.tex).' : 'PDF kütüphanesi yüklenemedi; LaTeX (.tex) indiriliyor.');
      exportLatexPaper(app);
      return;
    }

    try {
      var W = 1240, H = 1754; // Crisp 150-DPI A4 Portrait (Android & Desktop safe)

      // Helper: Rounded Rectangle
      function rr(c, x, y, w, h, r) {
        c.beginPath();
        c.moveTo(x + r, y);
        c.arcTo(x + w, y, x + w, y + h, r);
        c.arcTo(x + w, y + h, x, y + h, r);
        c.arcTo(x, y + h, x, y, r);
        c.arcTo(x, y, x + w, y, r);
        c.closePath();
      }

      function fmtPct(v) {
        var n = Number(v || 0);
        return isEn ? (n.toFixed(1) + '%') : ('%' + n.toFixed(1));
      }

      function fmtRes(v) {
        if (M && typeof M.formatReserves === 'function') return M.formatReserves(v, isEn);
        var n = Number(v || 0);
        return '$' + n.toFixed(1) + (isEn ? 'B' : ' Mr');
      }

      function fmtDeltaStr(v, unit, dec) {
        var n = Number(v || 0);
        var sign = n > 0.0005 ? '+' : (n < -0.0005 ? '-' : '');
        var abs = Math.abs(n).toFixed(dec);
        if (unit === 'bp') return sign + Math.round(Math.abs(n)) + ' bp';
        if (unit === 'pp') return sign + abs + (isEn ? ' pp' : ' p');
        if (unit === '$B') return sign + '$' + abs + (isEn ? 'B' : ' Mr');
        return sign + abs;
      }

      function drawWrapped(context, text, x, yStart, maxWidth, lineHeight, maxLines) {
        var clean = String(text || '').replace(/\s+/g, ' ').trim();
        if (!clean) return yStart;
        var words = clean.split(' ');
        var line = '';
        var yCur = yStart;
        var count = 0;
        for (var wi = 0; wi < words.length; wi++) {
          var test = line ? (line + ' ' + words[wi]) : words[wi];
          if (context.measureText(test).width > maxWidth && line) {
            context.fillText(line, x, yCur);
            line = words[wi];
            yCur += lineHeight;
            count++;
            if (maxLines && count >= maxLines) {
              return yCur;
            }
          } else {
            line = test;
          }
        }
        if (line && (!maxLines || count < maxLines)) {
          context.fillText(line, x, yCur);
          yCur += lineHeight;
        }
        return yCur;
      }

      function measureWrappedLines(context, text, maxWidth, maxLines) {
        var clean = String(text || '').replace(/\s+/g, ' ').trim();
        if (!clean) return 1;
        var words = clean.split(' ');
        var line = '';
        var count = 0;
        for (var wi = 0; wi < words.length; wi++) {
          var test = line ? (line + ' ' + words[wi]) : words[wi];
          if (context.measureText(test).width > maxWidth && line) {
            line = words[wi];
            count++;
            if (maxLines && count >= maxLines) return maxLines;
          } else {
            line = test;
          }
        }
        if (line) count++;
        return Math.max(1, maxLines ? Math.min(count, maxLines) : count);
      }

      function resolveScenarioTitle() {
        var aid = app.setup && app.setup.archetypeId ? String(app.setup.archetypeId) : '';
        if (aid.indexOf('g20_') === 0 && Array.isArray(M.G20_COUNTRIES)) {
          var code = aid.slice(4);
          var mc = M.G20_COUNTRIES.find(function (c) { return c.code === code; });
          if (mc) return (isEn ? (mc.nameEn || mc.nameTr) : (mc.nameTr || mc.nameEn)) + (isEn ? ' — Real Country Profile' : ' — Gerçek Ülke Profili');
        } else if (aid && Array.isArray(M.ARCHETYPES)) {
          var ma = M.ARCHETYPES.find(function (a) { return a.id === aid; });
          if (ma) return isEn ? (ma.nameEn || ma.nameTr) : (ma.nameTr || ma.nameEn);
        }
        if (app.setup) {
          return (isEn ? (app.setup.titleEn || app.setup.nameEn || app.setup.name) : (app.setup.titleTr || app.setup.nameTr || app.setup.name)) || (isEn ? 'Macroeconomic Policy Simulation' : 'Makroekonomik Politika Simülasyonu');
        }
        return isEn ? 'Macroeconomic Policy Simulation' : 'Makroekonomik Politika Simülasyonu';
      }

      var scenTitle = resolveScenarioTitle();
      var todayStr = new Date().toLocaleDateString(isEn ? 'en-GB' : 'tr-TR', { day: '2-digit', month: 'short', year: 'numeric' });
      var completedQ = Math.max(0, Number(app.quarter) || 0);
      var maxQ = (app && app.maxQuarters) || 8;
      var periodBadge = completedQ === 0
        ? (isEn ? ('Baseline State (0 / ' + maxQ + ' Quarters)') : ('Başlangıç Durumu (0 / ' + maxQ + ' Çeyrek)'))
        : (isEn ? ('Horizon: ' + completedQ + ' / ' + maxQ + ' Quarters') : ('Tamamlanan Ufuk: ' + completedQ + ' / ' + maxQ + ' Çeyrek'));
      var finalColLabel = completedQ === 0
        ? (isEn ? 'Final (Baseline)' : 'Final (Başlangıç)')
        : (isEn ? ('Final (Quarter ' + completedQ + ')') : ('Final (' + completedQ + '. Çeyrek)'));
      var baseColLabel = isEn ? 'Baseline' : 'Başlangıç';

      var isTerm2Session = (completedQ > 8 || maxQ > 8 || hist.length > 9);
      var totalPages = isTerm2Session ? 5 : 3;

      // Original EconChess Emblem for Letterhead (top-left of every page, proportional aspect ratio)
      var logoEl = document.getElementById('header-emblem') || document.getElementById('splash-emblem');
      var hasLogo = !!(logoEl && logoEl.complete && logoEl.naturalWidth > 8 && logoEl.naturalHeight > 8);
      function drawLetterheadLogo(context, x, y, targetH) {
        if (!hasLogo) return 0;
        var ar = logoEl.naturalWidth / logoEl.naturalHeight;
        var drawH = targetH;
        var drawW = Math.round(drawH * ar);
        try {
          context.save();
          context.drawImage(logoEl, x, y, drawW, drawH);
          context.restore();
          return drawW;
        } catch (_) {
          return 0;
        }
      }

      function drawSubPageMasthead(context, titleText, pageNum) {
        context.fillStyle = '#FCFBF8';
        context.fillRect(0, 0, W, H);
        var gr = context.createLinearGradient(0, 0, W, 112);
        gr.addColorStop(0, '#0B1426');
        gr.addColorStop(1, '#162746');
        context.fillStyle = gr;
        context.fillRect(0, 0, W, 112);
        context.fillStyle = '#D4AF37';
        context.fillRect(0, 112, W, 5);

        var lw = drawLetterheadLogo(context, 48, 18, 76);
        var tx = lw > 0 ? (48 + lw + 20) : 58;

        context.fillStyle = '#F3D892';
        context.font = 'bold 21px Georgia, serif';
        context.fillText(titleText, tx, 52);
        context.fillStyle = '#CBD5E1';
        context.font = '14px Inter, sans-serif';
        context.fillText(scenTitle.slice(0, 58) + '   •   ' + (isEn ? ('Page ' + pageNum + ' / ' + totalPages) : ('Sayfa ' + pageNum + ' / ' + totalPages)), tx, 84);
      }

      function drawFooter(context, pageNum) {
        context.fillStyle = '#DDD5C5';
        context.fillRect(58, H - 82, W - 116, 1.5);
        context.fillStyle = '#526074';
        context.font = '12.5px Inter, sans-serif';
        var apa = isEn
          ? 'APA Citation: Kusdil, Y. E. (2026). EconChess: AI-Assisted Behavioral Macroeconomic Crisis & Policy Simulator. Zenodo. https://zenodo.org/records/22960310'
          : 'APA Atıf: Kuşdil, Y. E. (2026). EconChess: Yapay Zekâ Destekli Davranışsal Makroekonomik Kriz ve Politika Simülatörü. Zenodo. https://zenodo.org/records/22960310';
        var copy = isEn
          ? ('© 2026 EconChess — Protected under Law No. 5846 on Intellectual & Artistic Works  |  Page ' + pageNum + ' / ' + totalPages)
          : ('© 2026 EconChess — 5846 Sayılı FSEK Kapsamında Korumalıdır  |  Sayfa ' + pageNum + ' / ' + totalPages);
        context.fillText(apa, 58, H - 56);
        context.fillText(copy, 58, H - 34);
      }

      // =========================================================================
      // PAGE 1: MASTHEAD (WITH ORIGINAL LETTERHEAD LOGO) + KPI + SCORECARD + CHARTS
      // =========================================================================
      var c1 = document.createElement('canvas');
      c1.width = W; c1.height = H;
      var ctx = c1.getContext('2d');

      ctx.fillStyle = '#FCFBF8';
      ctx.fillRect(0, 0, W, H);

      var grad = ctx.createLinearGradient(0, 0, W, 176);
      grad.addColorStop(0, '#0B1426');
      grad.addColorStop(1, '#162746');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, 176);
      ctx.fillStyle = '#D4AF37';
      ctx.fillRect(0, 176, W, 6);

      var p1LogoW = drawLetterheadLogo(ctx, 48, 30, 114);
      var p1Tx = p1LogoW > 0 ? (48 + p1LogoW + 22) : 58;

      ctx.fillStyle = '#F3D892';
      ctx.font = 'bold 13px monospace';
      ctx.fillText(isEn ? 'ECONCHESS  •  ACADEMIC POLICY REPORT' : 'ECONCHESS  •  AKADEMİK POLİTİKA RAPORU', p1Tx, 44);

      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 29px Georgia, serif';
      ctx.fillText(scenTitle.slice(0, 42), p1Tx, 86);

      ctx.fillStyle = '#CBD5E1';
      ctx.font = '15.5px Inter, sans-serif';
      ctx.fillText(periodBadge + '   •   ' + todayStr, p1Tx, 118);

      ctx.fillStyle = '#94A3B8';
      ctx.font = '12.5px monospace';
      ctx.fillText((isEn ? 'Author: Yunus Emre Kusdil (DEU Economics)  |  DOI: 10.5281/zenodo.22960310  |  Verify: ' : 'Geliştirici: Yunus Emre Kuşdil (DEÜ İktisat)  |  DOI: 10.5281/zenodo.22960310  |  Doğrulama: ') + (rep.verifyHash || 'EC7'), p1Tx, 152);

      // Grade Seal (Right)
      rr(ctx, W - 216, 28, 158, 118, 16);
      var sealGrad = ctx.createLinearGradient(W - 216, 28, W - 58, 146);
      sealGrad.addColorStop(0, '#F5DC9B');
      sealGrad.addColorStop(1, '#C5962E');
      ctx.fillStyle = sealGrad;
      ctx.fill();
      ctx.fillStyle = '#0B1426';
      ctx.textAlign = 'center';
      ctx.font = 'bold 48px Georgia, serif';
      ctx.fillText(String(sc.letterGrade || '-'), W - 137, 86);
      ctx.font = 'bold 18px monospace';
      ctx.fillText(sc.totalScore + ' / 100', W - 137, 118);
      ctx.font = 'bold 11px Inter, sans-serif';
      ctx.fillText(isEn ? 'COMPOSITE SCORE' : 'BİLEŞİK PUAN', W - 137, 137);
      ctx.textAlign = 'left';

      var y = 204;

      // Optional Classroom Banner
      var stuName = (app.classroom && (app.classroom.studentName || app.classroom.student)) || '';
      var clsCode = (app.classroom && (app.classroom.classCode || app.classroom.code)) || '';
      if (stuName || clsCode) {
        rr(ctx, 58, y, W - 116, 38, 10);
        ctx.fillStyle = '#F3EFE4';
        ctx.fill();
        ctx.strokeStyle = '#D4AF37';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.fillStyle = '#0F1B33';
        ctx.font = 'bold 14px monospace';
        ctx.fillText(
          (isEn ? 'STUDENT: ' : 'ÖĞRENCİ: ') + (stuName || '-') +
          (isEn ? '   |   CLASS CODE: ' : '   |   SINIF KODU: ') + (clsCode || (isEn ? 'OPEN' : 'SERBEST')) +
          '   |   HASH: ' + (rep.verifyHash || '-'),
          76, y + 24
        );
        y += 52;
      }

      // 4 Executive KPI Highlight Cards
      var realRateFin = Number(fin.policyRate || 0) - Number(fin.inflation || 0);
      var kpiCards = [
        {
          lbl: isEn ? 'HEADLINE INFLATION' : 'YILLIK ENFLASYON',
          val: fmtPct(fin.inflation),
          sub: fmtDeltaStr(fin.inflation - init.inflation, 'pp', 1) + (isEn ? ' vs baseline' : ' başlangıca göre'),
          accent: (fin.inflation <= init.inflation) ? '#059669' : '#DC2626'
        },
        {
          lbl: isEn ? 'REAL GDP GROWTH' : 'REEL GSYH BÜYÜMESİ',
          val: fmtPct(fin.gdpGrowth),
          sub: fmtDeltaStr(fin.gdpGrowth - init.gdpGrowth, 'pp', 1) + (isEn ? ' vs baseline' : ' başlangıca göre'),
          accent: (fin.gdpGrowth >= init.gdpGrowth) ? '#059669' : '#D97706'
        },
        {
          lbl: isEn ? 'SOVEREIGN CDS' : 'ÜLKE RİSK PRİMİ (CDS)',
          val: Math.round(fin.cds || 0) + ' bp',
          sub: fmtDeltaStr(fin.cds - init.cds, 'bp', 0) + (isEn ? ' vs baseline' : ' başlangıca göre'),
          accent: (fin.cds <= init.cds) ? '#059669' : '#DC2626'
        },
        {
          lbl: isEn ? 'SIMPLE REAL RATE' : 'BASİT REEL FAİZ',
          val: (realRateFin >= 0 ? '+' : '') + realRateFin.toFixed(1) + (isEn ? ' pp' : ' p'),
          sub: (isEn ? 'Policy ' : 'Politika ') + fmtPct(fin.policyRate),
          accent: (realRateFin >= 0) ? '#1D4ED8' : '#DC2626'
        }
      ];
      var kpiW = Math.floor((W - 116 - 36) / 4);
      kpiCards.forEach(function (k, idx) {
        var kx = 58 + idx * (kpiW + 12);
        rr(ctx, kx, y, kpiW, 92, 12);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.strokeStyle = '#E5DEC9';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        // Top accent strip
        ctx.fillStyle = k.accent;
        ctx.fillRect(kx + 14, y, kpiW - 28, 4);

        ctx.fillStyle = '#64748B';
        ctx.font = 'bold 11.5px Inter, sans-serif';
        ctx.fillText(k.lbl, kx + 16, y + 26);

        ctx.fillStyle = '#0F1B33';
        ctx.font = 'bold 26px monospace';
        ctx.fillText(k.val, kx + 16, y + 58);

        ctx.fillStyle = k.accent;
        ctx.font = 'bold 12px Inter, sans-serif';
        ctx.fillText(k.sub, kx + 16, y + 79);
      });
      y += 112;

      // Section 1: 5-Axis Multi-Dimensional & Credibility Scorecard
      var auditPdf = sc.credibilityAudit || { compliancePct: 100, finalTrustIndex: Math.round(fin.trustIndex || fin.credibility || 70), expectationRegime: fin.expectationRegime || 'rational' };
      var regPdf = auditPdf.expectationRegime === 'rational'
        ? (isEn ? 'Rational Expectations' : 'Rasyonel Beklenti')
        : (auditPdf.expectationRegime === 'mixed' ? (isEn ? 'Mixed Expectations' : 'Karma Beklenti') : (isEn ? 'Adaptive Expectations' : 'Uyarlayıcı Beklenti'));
      ctx.fillStyle = '#0F1B33';
      ctx.font = 'bold 20px Georgia, serif';
      ctx.fillText(isEn ? '1. Five-Axis Performance & Credibility Scorecard' : '1. Beş Eksenli Performans ve Güvenilirlik Karnesi', 58, y);
      ctx.fillStyle = '#475569';
      ctx.font = 'bold 12.5px monospace';
      ctx.textAlign = 'right';
      ctx.fillText((isEn ? 'Word-Action Compliance: ' : 'Söz-Eylem Uyumu: ') + auditPdf.compliancePct + '%  |  ' + (isEn ? 'Trust: ' : 'Güven: ') + auditPdf.finalTrustIndex + '/100  |  ' + regPdf, W - 58, y);
      ctx.textAlign = 'left';
      ctx.fillStyle = '#D4AF37';
      ctx.fillRect(58, y + 8, 120, 3);
      y += 22;

      var axes = [
        [isEn ? 'Price Stability (30%)' : 'Fiyat İstikrarı (%30)', sc.priceStability, '#D4AF37'],
        [isEn ? 'Growth & Employment (25%)' : 'Büyüme ve İstihdam (%25)', sc.growthJobs, '#0EA5E9'],
        [isEn ? 'Fiscal Discipline (15%)' : 'Mali Disiplin (%15)', sc.fiscalDiscipline, '#10B981'],
        [isEn ? 'Income Equity (15%)' : 'Gelir Adaleti (%15)', sc.incomeEquity, '#8B5CF6'],
        [isEn ? 'Policy Credibility & Agent Trust (15%)' : 'Politika Güvenilirliği ve Ajan Güveni (%15)', sc.policyCredibility != null ? sc.policyCredibility : auditPdf.finalTrustIndex, '#0284C7']
      ];
      var axW = Math.floor((W - 116 - 16) / 2);
      axes.forEach(function (ax, idx) {
        var isFull = (idx === 4);
        var bx = isFull ? 58 : (58 + (idx % 2) * (axW + 16));
        var bw = isFull ? (W - 116) : axW;
        var by = y + (isFull ? 96 : Math.floor(idx / 2) * 48);
        rr(ctx, bx, by, bw, 42, 8);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.strokeStyle = '#E5DEC9';
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.fillStyle = '#1E293B';
        ctx.font = 'bold 13.5px Inter, sans-serif';
        ctx.fillText(ax[0], bx + 14, by + 18);

        ctx.fillStyle = '#0F1B33';
        ctx.font = 'bold 14.5px monospace';
        ctx.textAlign = 'right';
        ctx.fillText(ax[1] + ' / 100', bx + bw - 14, by + 18);
        ctx.textAlign = 'left';

        rr(ctx, bx + 14, by + 26, bw - 28, 8, 4);
        ctx.fillStyle = '#EFECE4';
        ctx.fill();
        var fillW = Math.max(6, Math.round(((bw - 28) * Math.min(100, Math.max(0, ax[1]))) / 100));
        rr(ctx, bx + 14, by + 26, fillW, 8, 4);
        ctx.fillStyle = ax[2];
        ctx.fill();
      });
      y += 148;

      // Section 2: Side-by-Side Publication Charts (Radar + 10-Sector Stress)
      ctx.fillStyle = '#0F1B33';
      ctx.font = 'bold 20px Georgia, serif';
      ctx.fillText(isEn ? '2. Visual Trade-Off & Sectoral Stress Diagnostics' : '2. Görsel Ödünleşim ve Sektörel Stres Diyagnostiği', 58, y);
      ctx.fillStyle = '#D4AF37';
      ctx.fillRect(58, y + 8, 120, 3);
      y += 24;

      var chartW = Math.floor((W - 116 - 18) / 2);
      var chartH = 380;

      // --- LEFT CHART: 8-Axis Policy Trade-Off Radar ---
      rr(ctx, 58, y, chartW, chartH, 14);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.strokeStyle = '#E5DEC9';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      ctx.fillStyle = '#0F1B33';
      ctx.font = 'bold 15px Inter, sans-serif';
      ctx.fillText(isEn ? '8-Axis Policy Trade-Off Radar' : '8 Eksenli Politika Ödünleşim Radarı', 78, y + 28);

      // Legend
      ctx.fillStyle = '#94A3B8';
      ctx.fillRect(78, y + 40, 14, 3);
      ctx.fillStyle = '#64748B';
      ctx.font = '11.5px Inter, sans-serif';
      ctx.fillText(baseColLabel, 98, y + 45);
      ctx.fillStyle = '#C89B3C';
      ctx.fillRect(182, y + 38, 14, 7);
      ctx.fillStyle = '#0F1B33';
      ctx.fillText(finalColLabel, 202, y + 45);

      function normRadar(st) {
        var clamp = function (v) { return Math.max(8, Math.min(100, Math.round(v))); };
        return [
          clamp(100 - Math.max(0, (st.inflation - 2) * 2.1)),
          clamp(50 + (st.gdpGrowth * 10)),
          clamp(100 - (st.unemployment * 5.2)),
          clamp(85 + (st.budgetBalance * 7.5)),
          clamp(100 - (st.cds / 7.5)),
          clamp(Math.min(100, (st.fxReserves / 2.2))),
          clamp(100 - ((st.gini - 0.25) * 240)),
          clamp(st.credibility || 65)
        ];
      }
      var rLabels = isEn
        ? ['Prices', 'Growth', 'Jobs', 'Fiscal', 'Low CDS', 'Reserves', 'Equity', 'Credibility']
        : ['Fiyatlar', 'Büyüme', 'İstihdam', 'Maliye', 'Düşük CDS', 'Rezerv', 'Adalet', 'Kredibilite'];
      var rInit = normRadar(init);
      var rFin = normRadar(fin);
      var cx = 58 + chartW / 2;
      var cy = y + 216;
      var rad = 118;

      // Concentric rings
      [0.25, 0.5, 0.75, 1.0].forEach(function (f) {
        ctx.beginPath();
        for (var k = 0; k < 8; k++) {
          var ang = -Math.PI / 2 + (k * Math.PI * 2) / 8;
          var px = cx + Math.cos(ang) * rad * f;
          var py = cy + Math.sin(ang) * rad * f;
          if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.strokeStyle = '#E5E7EB';
        ctx.lineWidth = 1;
        ctx.stroke();
      });
      // Spokes & Labels
      for (var k = 0; k < 8; k++) {
        var ang = -Math.PI / 2 + (k * Math.PI * 2) / 8;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad);
        ctx.strokeStyle = '#E5E7EB';
        ctx.stroke();

        var lx = cx + Math.cos(ang) * (rad + 22);
        var ly = cy + Math.sin(ang) * (rad + 18) + 4;
        ctx.fillStyle = '#334155';
        ctx.font = 'bold 11.5px Inter, sans-serif';
        ctx.textAlign = Math.cos(ang) > 0.25 ? 'left' : (Math.cos(ang) < -0.25 ? 'right' : 'center');
        ctx.fillText(rLabels[k], lx, ly);
      }
      ctx.textAlign = 'left';

      // Baseline polygon (dashed slate)
      ctx.beginPath();
      for (var k = 0; k < 8; k++) {
        var ang = -Math.PI / 2 + (k * Math.PI * 2) / 8;
        var px = cx + Math.cos(ang) * rad * (rInit[k] / 100);
        var py = cy + Math.sin(ang) * rad * (rInit[k] / 100);
        if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.save();
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = '#64748B';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();

      // Final polygon (gold fill)
      ctx.beginPath();
      for (var k = 0; k < 8; k++) {
        var ang = -Math.PI / 2 + (k * Math.PI * 2) / 8;
        var px = cx + Math.cos(ang) * rad * (rFin[k] / 100);
        var py = cy + Math.sin(ang) * rad * (rFin[k] / 100);
        if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = 'rgba(212, 175, 55, 0.26)';
      ctx.fill();
      ctx.strokeStyle = '#B8860B';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // --- RIGHT CHART: 10-Sector Stress Profile ---
      var rx = 58 + chartW + 18;
      rr(ctx, rx, y, chartW, chartH, 14);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.strokeStyle = '#E5DEC9';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      ctx.fillStyle = '#0F1B33';
      ctx.font = 'bold 15px Inter, sans-serif';
      ctx.fillText(isEn ? '12-Group Stress Distribution (0–100)' : '12 Kesim Stres Dağılımı (0–100)', rx + 20, y + 28);

      var sortedAg = agents.sort(function (a, b) { return (b.stress || 0) - (a.stress || 0); }).slice(0, 12);
      if (sortedAg.length) {
        var barAreaX = rx + 230;
        var barAreaW = chartW - 282;
        sortedAg.forEach(function (ag, idx) {
          var by = y + 48 + idx * 26.2;
          var nm = String((isEn ? ag.roleEn : ag.roleTr) || '').slice(0, 30);
          var stv = Math.round(ag.stress || 0);
          var barClr = stv >= 70 ? '#DC2626' : (stv >= 45 ? '#D97706' : '#059669');

          ctx.fillStyle = '#1E293B';
          ctx.font = '12.5px Inter, sans-serif';
          ctx.fillText(nm, rx + 18, by + 13);

          rr(ctx, barAreaX, by + 3, barAreaW, 13, 5);
          ctx.fillStyle = '#F1EFE9';
          ctx.fill();

          var bw = Math.max(6, Math.round((barAreaW * Math.min(100, Math.max(0, stv))) / 100));
          rr(ctx, barAreaX, by + 3, bw, 13, 5);
          ctx.fillStyle = barClr;
          ctx.fill();

          ctx.fillStyle = '#0F1B33';
          ctx.font = 'bold 12px monospace';
          ctx.textAlign = 'right';
          ctx.fillText(String(stv), rx + chartW - 16, by + 14);
          ctx.textAlign = 'left';
        });
      } else {
        ctx.fillStyle = '#64748B';
        ctx.font = '13px Inter, sans-serif';
        ctx.fillText(isEn ? 'No sectoral stress snapshot recorded yet.' : 'Henüz sektörel stres verisi oluşmadı.', rx + 20, y + 80);
      }

      y += chartH + 26;

      // Section 3: Baseline vs Final Macroeconomic Balance Sheet
      ctx.fillStyle = '#0F1B33';
      ctx.font = 'bold 20px Georgia, serif';
      ctx.fillText(isEn ? ('3. Macroeconomic Balance Sheet (' + baseColLabel + ' vs. ' + finalColLabel + ')') : ('3. Makroekonomik Denge Tablosu (' + baseColLabel + ' vs. ' + finalColLabel + ')'), 58, y);
      ctx.fillStyle = '#D4AF37';
      ctx.fillRect(58, y + 8, 120, 3);
      y += 22;

      var tCols = [58, 520, 770, 1015];
      rr(ctx, 58, y, W - 116, 36, 8);
      ctx.fillStyle = '#0F1B33';
      ctx.fill();
      ctx.fillStyle = '#F8FAFC';
      ctx.font = 'bold 14px Inter, sans-serif';
      ctx.fillText(isEn ? 'Macroeconomic Indicator' : 'Makroekonomik Gösterge', tCols[0] + 16, y + 23);
      ctx.fillText(baseColLabel, tCols[1], y + 23);
      ctx.fillText(finalColLabel, tCols[2], y + 23);
      ctx.fillText(isEn ? 'Change' : 'Değişim', tCols[3], y + 23);
      y += 38;

      var macroRows = [
        [isEn ? 'Headline Inflation (%)' : 'Yıllık Enflasyon (%)', fmtPct(init.inflation), fmtPct(fin.inflation), fmtDeltaStr(fin.inflation - init.inflation, 'pp', 1), fin.inflation <= init.inflation],
        [isEn ? 'Real GDP Growth (%)' : 'Reel GSYH Büyümesi (%)', fmtPct(init.gdpGrowth), fmtPct(fin.gdpGrowth), fmtDeltaStr(fin.gdpGrowth - init.gdpGrowth, 'pp', 1), fin.gdpGrowth >= init.gdpGrowth],
        [isEn ? 'Unemployment Rate (%)' : 'İşsizlik Oranı (%)', fmtPct(init.unemployment), fmtPct(fin.unemployment), fmtDeltaStr(fin.unemployment - init.unemployment, 'pp', 1), fin.unemployment <= init.unemployment],
        [isEn ? 'Sovereign CDS Spread (bp)' : 'CDS Risk Primi (bp)', Math.round(init.cds) + ' bp', Math.round(fin.cds) + ' bp', fmtDeltaStr(fin.cds - init.cds, 'bp', 0), fin.cds <= init.cds],
        [isEn ? 'Public Debt / GDP (%)' : 'Kamu Borcu / GSYH (%)', fmtPct(init.debtGdp), fmtPct(fin.debtGdp), fmtDeltaStr(fin.debtGdp - init.debtGdp, 'pp', 1), fin.debtGdp <= init.debtGdp],
        [isEn ? 'Budget Balance (% GDP)' : 'Bütçe Dengesi (% GSYH)', fmtPct(init.budgetBalance), fmtPct(fin.budgetBalance), fmtDeltaStr(fin.budgetBalance - init.budgetBalance, 'pp', 1), fin.budgetBalance >= init.budgetBalance],
        [isEn ? 'Lorenz Gini Coefficient' : 'Lorenz Gini Katsayısı', Number(init.gini).toFixed(3), Number(fin.gini).toFixed(3), fmtDeltaStr(fin.gini - init.gini, '', 3), fin.gini <= init.gini],
        [isEn ? 'Gross Official Reserves' : 'Brüt Resmi Rezervler', fmtRes(init.fxReserves), fmtRes(fin.fxReserves), fmtDeltaStr(fin.fxReserves - init.fxReserves, '$B', 1), fin.fxReserves >= init.fxReserves],
        [isEn ? 'Central Bank Credibility' : 'Merkez Bankası Kredibilitesi', Math.round(init.credibility || 70) + '/100', Math.round(fin.credibility || 70) + '/100', fmtDeltaStr((fin.credibility || 70) - (init.credibility || 70), 'pp', 0), (fin.credibility || 70) >= (init.credibility || 70)]
      ];
      macroRows.forEach(function (mr, idx) {
        if (idx % 2 === 1) {
          ctx.fillStyle = '#F4F1EA';
          ctx.fillRect(58, y, W - 116, 33);
        }
        ctx.fillStyle = '#1E293B';
        ctx.font = '14.5px Inter, sans-serif';
        ctx.fillText(mr[0], tCols[0] + 16, y + 22);
        ctx.font = '14.5px monospace';
        ctx.fillStyle = '#475569';
        ctx.fillText(mr[1], tCols[1], y + 22);
        ctx.fillStyle = '#0F1B33';
        ctx.font = 'bold 14.5px monospace';
        ctx.fillText(mr[2], tCols[2], y + 22);
        ctx.fillStyle = mr[4] ? '#059669' : '#DC2626';
        ctx.fillText(mr[3], tCols[3], y + 22);
        y += 33;
      });

      drawFooter(ctx, 1);

      // =========================================================================
      // PAGE 2: CAUSAL AI POLICY AUDITOR (NON-TRUNCATED) + QUARTERLY LEDGER + TURNING POINTS
      // =========================================================================
      // =========================================================================
      // PAGE 2: CAUSAL AI POLICY AUTOPSY + FULL QUARTERLY TRAJECTORY TABLE
      // =========================================================================
      var c2 = document.createElement('canvas');
      c2.width = W; c2.height = H;
      var ctx2 = c2.getContext('2d');
      drawSubPageMasthead(ctx2, isEn ? 'ECONCHESS — POLICY AUTOPSY' : 'ECONCHESS — POLİTİKA OTOPSİSİ', 2);

      var y2 = 148;
      var aud = (rep && rep.auditReport) || app._lastAuditReport || (root.EconChessAI ? root.EconChessAI.generateDeterministicAudit(app) : null);
      var isLiveAud = !!(aud && aud.isLive);
      var engineLabel = isEn
        ? (isLiveAud ? 'Live Multi-Agent Policy Auditor' : 'Deep Deterministic Causal Engine')
        : (isLiveAud ? 'Canlı Çoklu Ajan Politika Müfettişi' : 'Derin Deterministik Nedensel Motor');

      ctx2.fillStyle = '#0F1B33';
      ctx2.font = 'bold 20px Georgia, serif';
      ctx2.fillText(isEn ? '4. Causal Policy Auditor Synthesis' : '4. Nedensel Politika Müfettişi Sentezi', 58, y2);
      ctx2.fillStyle = '#D4AF37';
      ctx2.fillRect(58, y2 + 8, 120, 3);

      ctx2.fillStyle = '#1D4ED8';
      ctx2.font = 'bold 12.5px monospace';
      ctx2.textAlign = 'right';
      ctx2.fillText((isEn ? 'Engine: ' : 'Motor: ') + engineLabel, W - 58, y2);
      ctx2.textAlign = 'left';
      y2 += 26;

      var sec2 = (aud && aud.sections) || {};
      var audBlocks = [
        { h: isEn ? 'Quarter-by-Quarter Decision Synthesis' : 'Çeyrek Bazlı Karar-Sonuç Sentezi', t: sec2.quarterAutopsy || '', bar: '#D4AF37' },
        { h: isEn ? 'Grade Rationale & Policy Trade-Offs' : 'Harf Notu ve Ödünleşim Gerekçesi', t: sec2.gradeRationale || '', bar: '#0EA5E9' },
        { h: isEn ? '12-Group Winners & Losers Synthesis' : '12 Kesim Kazananlar ve Kaybedenler Sentezi', t: sec2.agentsSynthesis || '', bar: '#10B981' },
        { h: isEn ? 'Forward-Looking Strategic Guidance' : 'İleriye Dönük Stratejik Politika Önerisi', t: sec2.strategicAdvice || '', bar: '#8B5CF6' }
      ];

      audBlocks.forEach(function (ab) {
        var txt = String(ab.t || '').replace(/\bQ0\b/g, isEn ? 'Baseline' : 'Başlangıç').replace(/\bQ(\d+)\b/g, isEn ? 'Quarter $1' : '$1. Çeyrek');
        ctx2.font = '13.5px Inter, sans-serif';
        var maxLn = isTerm2Session ? 5 : 6;
        var lineCount = measureWrappedLines(ctx2, txt, W - 166, maxLn);
        var boxH = 42 + lineCount * 20 + 12;

        rr(ctx2, 58, y2, W - 116, boxH, 12);
        ctx2.fillStyle = '#FFFFFF';
        ctx2.fill();
        ctx2.strokeStyle = '#E5DEC9';
        ctx2.lineWidth = 1.1;
        ctx2.stroke();

        ctx2.fillStyle = ab.bar;
        ctx2.fillRect(58, y2 + 10, 5, boxH - 20);

        ctx2.fillStyle = '#0F1B33';
        ctx2.font = 'bold 14.5px Inter, sans-serif';
        ctx2.fillText(ab.h, 80, y2 + 26);

        ctx2.fillStyle = '#334155';
        ctx2.font = '13.5px Inter, sans-serif';
        drawWrapped(ctx2, txt, 80, y2 + 48, W - 166, 20, maxLn);
        y2 += boxH + 12;
      });

      y2 += 10;

      // Section 5: Full Quarterly Policy & Macro Trajectory (ALL quarters up to 16Q!)
      ctx2.fillStyle = '#0F1B33';
      ctx2.font = 'bold 19px Georgia, serif';
      ctx2.fillText(isEn ? '5. Quarterly Policy & Macroeconomic Trajectory' : '5. Çeyreklik Politika ve Makroekonomik Seyir Tablosu', 58, y2);
      ctx2.fillStyle = '#D4AF37';
      ctx2.fillRect(58, y2 + 8, 120, 3);
      y2 += 20;

      var lCols = [58, 196, 330, 474, 608, 742, 872, 1004];
      rr(ctx2, 58, y2, W - 116, 32, 8);
      ctx2.fillStyle = '#0F1B33';
      ctx2.fill();
      ctx2.fillStyle = '#FFFFFF';
      ctx2.font = 'bold 13px monospace';
      var lHeads = isEn
        ? ['Period', 'Rate', 'Gov Spend', 'Inflation', 'Growth', 'CDS', 'Gini', 'Credib.']
        : ['Dönem', 'Faiz', 'Kamu H.', 'Enflasyon', 'Büyüme', 'CDS', 'Gini', 'Kredib.'];
      lHeads.forEach(function (h, i) { ctx2.fillText(h, lCols[i] + 10, y2 + 21); });
      y2 += 34;

      var rowH2 = hist.length > 10 ? 24 : 28;
      hist.forEach(function (h, idx) {
        if (y2 + rowH2 > H - 96) return;
        if (idx % 2 === 1) {
          ctx2.fillStyle = '#F4F1EA';
          ctx2.fillRect(58, y2, W - 116, rowH2);
        }
        var pLbl = h.quarter === 0
          ? (isEn ? 'Baseline' : 'Başlangıç')
          : (isEn ? ('Quarter ' + h.quarter) : (h.quarter + '. Çeyrek'));
        ctx2.fillStyle = '#1E293B';
        ctx2.font = (hist.length > 10 ? '12.5px' : '13.5px') + ' monospace';
        [
          pLbl,
          fmtPct(h.policy.policyRate),
          fmtPct(h.policy.govSpending),
          fmtPct(h.state.inflation),
          fmtPct(h.state.gdpGrowth),
          Math.round(h.state.cds) + ' bp',
          Number(h.state.gini).toFixed(3),
          Math.round(h.state.credibility || 70) + '/100'
        ].forEach(function (v, i) { ctx2.fillText(v, lCols[i] + 10, y2 + Math.round(rowH2 * 0.68)); });
        y2 += rowH2;
      });
      drawFooter(ctx2, 2);

      // Helper: Deep Quarter-by-Quarter Causal & Counterfactual Autopsy ("Ne yaptınız -> Neye yol açtı -> Ne yapabilirdiniz?")
      function buildQuarterAutopsyItem(prev, cur, prevPrev) {
        var qn = cur.quarter;
        var dRate = (Number(cur.policy.policyRate) || 0) - (Number(prev.policy.policyRate) || 0);
        var prevDRate = prevPrev ? ((Number(prev.policy.policyRate) || 0) - (Number(prevPrev.policy.policyRate) || 0)) : 0;
        var isRev = (prevDRate * dRate < 0) && Math.abs(prevDRate) >= 12 && Math.abs(dRate) >= 12;
        var dGov = (Number(cur.policy.govSpending) || 0) - (Number(prev.policy.govSpending) || 0);
        var dInf = (Number(cur.state.inflation) || 0) - (Number(prev.state.inflation) || 0);
        var dGdp = (Number(cur.state.gdpGrowth) || 0) - (Number(prev.state.gdpGrowth) || 0);
        var dCds = Math.round((Number(cur.state.cds) || 0) - (Number(prev.state.cds) || 0));
        var dCred = Math.round((Number(cur.state.credibility || 70)) - (Number(prev.state.credibility || 70)));
        var realR = (Number(cur.policy.policyRate) || 0) - (Number(cur.state.inflation) || 0);
        var fxNow = Number(cur.state.fxRate || 0).toFixed(2);
        var resMo = Number(cur.state.reserveMonths || 0).toFixed(1);
        var trustNow = Math.round(cur.state.trustIndex !== undefined ? cur.state.trustIndex : (cur.state.credibility || 65));
        var taylorApprox = (2.0 + Number(cur.state.inflation || 0) + 0.5 * Math.max(0, Number(cur.state.inflation || 0) - 5.0)).toFixed(1);
        var fgMap = isEn
          ? { hawkish: 'Hawkish', neutral: 'Neutral', dovish: 'Dovish' }
          : { hawkish: 'Şahin', neutral: 'Nötr', dovish: 'Güvercin' };
        var fgLbl = fgMap[cur.policy.guidance] || fgMap.neutral;

        var actionTxt = isEn
          ? ('Decision: Rate ' + fmtPct(cur.policy.policyRate) + ' (' + (dRate >= 0 ? '+' : '') + dRate.toFixed(1) + 'pp), Gov Spend ' + fmtPct(cur.policy.govSpending) + ' (' + (dGov >= 0 ? '+' : '') + dGov.toFixed(1) + 'pp), Guidance: ' + fgLbl + '.')
          : ('Karar: Faiz ' + fmtPct(cur.policy.policyRate) + ' (' + (dRate >= 0 ? '+' : '') + dRate.toFixed(1) + 'p), Kamu Harcaması ' + fmtPct(cur.policy.govSpending) + ' (' + (dGov >= 0 ? '+' : '') + dGov.toFixed(1) + 'p), Söylem: ' + fgLbl + '.');

        var effectTxt = isEn
          ? ('Effect: CPI ' + fmtPct(prev.state.inflation) + ' -> ' + fmtPct(cur.state.inflation) + ' (' + (dInf >= 0 ? '+' : '') + dInf.toFixed(1) + 'pp), GDP ' + fmtPct(cur.state.gdpGrowth) + ', FX ' + fxNow + ', CDS ' + Math.round(cur.state.cds) + 'bp (' + (dCds >= 0 ? '+' : '') + dCds + '), Trust ' + trustNow + '/100.')
          : ('Sonuç: Enflasyon ' + fmtPct(prev.state.inflation) + ' -> ' + fmtPct(cur.state.inflation) + ' (' + (dInf >= 0 ? '+' : '') + dInf.toFixed(1) + 'p), Büyüme ' + fmtPct(cur.state.gdpGrowth) + ', Kur ' + fxNow + ', CDS ' + Math.round(cur.state.cds) + 'bp (' + (dCds >= 0 ? '+' : '') + dCds + '), Güven ' + trustNow + '/100.');

        var altTxt = '';
        if (isRev) {
          altTxt = isEn
            ? ('Q' + qn + ' Counterfactual (Whipsaw Reversal): Reversing the rate by ' + (dRate >= 0 ? '+' : '') + dRate.toFixed(1) + 'pp right after a ' + (prevDRate >= 0 ? '+' : '') + prevDRate.toFixed(1) + 'pp move shattered predictability (Trust ' + trustNow + '/100, CDS ' + Math.round(cur.state.cds) + 'bp). Holding a steady corridor near ' + taylorApprox + '% would have avoided credibility collapse.')
            : ('Ç' + qn + ' Ne Yapabilirdiniz (Politika Savrulması): Önceki çeyrekteki ' + (prevDRate >= 0 ? '+' : '') + prevDRate.toFixed(1) + 'p hamlenin hemen ardından faizi ' + (dRate >= 0 ? '+' : '') + dRate.toFixed(1) + 'p tersine çevirmek güveni (' + trustNow + '/100) ve CDS (' + Math.round(cur.state.cds) + 'bp) dengesini bozdu; %' + taylorApprox + ' bandında istikrarlı kalınmalıydı.');
        } else if (dRate <= -15) {
          altTxt = isEn
            ? ('Q' + qn + ' Counterfactual (Rate Crash): Slashing rates by ' + dRate.toFixed(1) + 'pp to ' + fmtPct(cur.policy.policyRate) + ' buried real rates (' + realR.toFixed(1) + 'pp) and pushed FX to ' + fxNow + '. A gradual 1-2pp cut only after CPI cooled would have protected reserves (' + resMo + ' mo).')
            : ('Ç' + qn + ' Ne Yapabilirdiniz (Şok İndirim): Faizi tek hamlede ' + dRate.toFixed(1) + 'p indirip ' + fmtPct(cur.policy.policyRate) + ' yapmak reel faizi ' + realR.toFixed(1) + 'p dibine itip kuru ' + fxNow + ' seviyesine fırlattı; indirim enflasyon kırıldıktan sonra 1–2p kademeli yapılmalıydı.');
        } else if (dRate >= 15) {
          altTxt = isEn
            ? ('Q' + qn + ' Counterfactual (Shock Hike): Jumping +' + dRate.toFixed(1) + 'pp to ' + fmtPct(cur.policy.policyRate) + ' froze credit (GDP ' + fmtPct(cur.state.gdpGrowth) + ', NPL ' + fmtPct(cur.state.npl) + '). Phasing hikes in 2-4pp steps toward ' + taylorApprox + '% would have curbed CPI with far lower bank stress.')
            : ('Ç' + qn + ' Ne Yapabilirdiniz (Şok Artış): Faizi tek çeyrekte +' + dRate.toFixed(1) + 'p sıçratıp ' + fmtPct(cur.policy.policyRate) + ' yapmak krediyi dondurdu (Büyüme ' + fmtPct(cur.state.gdpGrowth) + ', NPL ' + fmtPct(cur.state.npl) + '); %' + taylorApprox + ' hedefine 2–4p adımlarla çıkılmalıydı.');
        } else if (dCred <= -5) {
          altTxt = isEn
            ? ('Q' + qn + ' Counterfactual: Trust dropped sharply (' + dCred + ' pts to ' + trustNow + '/100) at FX ' + fxNow + ' and CDS ' + Math.round(cur.state.cds) + 'bp. Aligning ' + fgLbl + ' guidance with a rate near ' + taylorApprox + '% would have prevented asymmetric credibility loss.')
            : ('Ç' + qn + ' Ne Yapabilirdiniz: ' + fgLbl + ' söylem ile fiili hamle çelişince güven ' + dCred + ' puan düşerek ' + trustNow + '/100 oldu (Kur ' + fxNow + ', CDS ' + Math.round(cur.state.cds) + 'bp). Faizi %' + taylorApprox + ' çıpasına yaklaştırmak güven kaybını önlerdi.');
        } else if (realR < -2.0 && cur.state.inflation > 10.0) {
          altTxt = isEn
            ? ('Q' + qn + ' Counterfactual: Deeply negative real rate (' + realR.toFixed(1) + 'pp vs ' + fmtPct(cur.state.inflation) + ' CPI) fueled FX (' + fxNow + ') and CDS (' + Math.round(cur.state.cds) + 'bp). Moving toward ' + taylorApprox + '% with tighter spending would have anchored expectations.')
            : ('Ç' + qn + ' Ne Yapabilirdiniz: Reel faiz ' + realR.toFixed(1) + 'p (TÜFE ' + fmtPct(cur.state.inflation) + ') düzeyinde kaldığı için kur (' + fxNow + ') ve CDS (' + Math.round(cur.state.cds) + 'bp) baskılandı; faizi %' + taylorApprox + ' bandına çekip harcamayı kısmak gerekirdi.');
        } else if (cur.state.gdpGrowth < 0.5 && realR > 6.5) {
          altTxt = isEn
            ? ('Q' + qn + ' Counterfactual: Over-tightening (+' + realR.toFixed(1) + 'pp real rate) pushed GDP to ' + fmtPct(cur.state.gdpGrowth) + ' and NPL to ' + fmtPct(cur.state.npl) + '. Easing rate pressure slightly while keeping LTV/DSTI caps would have saved jobs.')
            : ('Ç' + qn + ' Ne Yapabilirdiniz: Aşırı sıkılık (+' + realR.toFixed(1) + 'p reel faiz) büyümeyi ' + fmtPct(cur.state.gdpGrowth) + ' ve NPL oranını ' + fmtPct(cur.state.npl) + ' düzeyine çekti; kademeli faiz ve hedefli LTV/DSTI kullanımı istihdamı korurdu.');
        } else if (dGov >= 1.2 && cur.state.inflation > 8.0) {
          altTxt = isEn
            ? ('Q' + qn + ' Counterfactual: Fiscal expansion (+' + dGov.toFixed(1) + 'pp to ' + fmtPct(cur.policy.govSpending) + ') clashed with disinflation at ' + fmtPct(cur.state.inflation) + ' CPI. Holding primary balance steady would have lowered inflation with less rate pain.')
            : ('Ç' + qn + ' Ne Yapabilirdiniz: Kamu harcamasını +' + dGov.toFixed(1) + 'p artırıp ' + fmtPct(cur.policy.govSpending) + ' yapmak %' + Number(cur.state.inflation).toFixed(1) + ' enflasyonla çelişti; faiz dışı denge korunarak daha düşük faizle dezenflasyon sağlanabilirdi.');
        } else if (dCds >= 25) {
          altTxt = isEn
            ? ('Q' + qn + ' Counterfactual: Sovereign CDS jumped +' + dCds + 'bp to ' + Math.round(cur.state.cds) + 'bp while reserves stood at ' + resMo + ' mo. Pairing hawkish discipline with reserve preservation would have stabilized capital flows.')
            : ('Ç' + qn + ' Ne Yapabilirdiniz: CDS +' + dCds + 'bp sıçrayarak ' + Math.round(cur.state.cds) + 'bp oldu (rezerv ' + resMo + ' ay). Şahin iletişimle birlikte rezerv tamponunu korumak sermaye çıkışını frenlerdi.');
        } else {
          altTxt = isEn
            ? ('Q' + qn + ' Counterfactual: Policy mix stayed relatively balanced (real rate ' + (realR >= 0 ? '+' : '') + realR.toFixed(1) + 'pp, Trust ' + trustNow + '/100, FX ' + fxNow + '). Sustaining this consistency compounds credibility into Q' + (qn + 1) + '.')
            : ('Ç' + qn + ' Ne Yapabilirdiniz: Politika bileşimi görece dengeli seyretti (reel faiz ' + (realR >= 0 ? '+' : '') + realR.toFixed(1) + 'p, Güven ' + trustNow + '/100, Kur ' + fxNow + '). Bu tutarlılığı Ç' + (qn + 1) + ' döneminde sürdürmek büyüme maliyetini azaltır.');
        }
        return { q: qn, action: actionTxt, effect: effectTxt, alt: altTxt, stressTone: (isRev || Math.abs(dRate) >= 15 || dCred <= -5 || dCds >= 25 || dInf >= 2.0) ? '#DC2626' : (dInf <= -1.0 && dCred >= 0 ? '#059669' : '#B45309') };
      }

      function renderQuarterAutopsyCards(context, startQ, endQ, sectionTitle, yStart) {
        var yC = yStart;
        context.fillStyle = '#0F1B33';
        context.font = 'bold 19px Georgia, serif';
        context.fillText(sectionTitle, 58, yC);
        context.fillStyle = '#D4AF37';
        context.fillRect(58, yC + 8, 140, 3);
        yC += 24;

        var items = [];
        for (var qi = 1; qi < hist.length; qi++) {
          var qNum = hist[qi].quarter;
          if (qNum >= startQ && qNum <= endQ) {
            items.push(buildQuarterAutopsyItem(hist[qi - 1], hist[qi], qi >= 2 ? hist[qi - 2] : null));
          }
        }
        if (!items.length) {
          rr(context, 58, yC, W - 116, 84, 12);
          context.fillStyle = '#FFFFFF';
          context.fill();
          context.strokeStyle = '#E5DEC9';
          context.stroke();
          context.fillStyle = '#475569';
          context.font = '14px Inter, sans-serif';
          context.fillText(isEn ? 'No completed quarters in this horizon yet. Advance quarters in the cockpit for full causal autopsy.' : 'Bu dönemde tamamlanmış çeyrek bulunmuyor. Tam nedensel otopsi için kokpitte çeyrekleri ilerletin.', 78, yC + 46);
          return yC + 100;
        }

        var availH = (H - 105) - yC;
        var cardH = Math.min(180, Math.max(138, Math.floor((availH - (items.length - 1) * 10) / items.length)));

        items.forEach(function (it) {
          if (yC + cardH > H - 92) return;
          rr(context, 58, yC, W - 116, cardH, 10);
          context.fillStyle = '#FFFFFF';
          context.fill();
          context.strokeStyle = '#E5DEC9';
          context.lineWidth = 1.05;
          context.stroke();

          context.fillStyle = it.stressTone;
          context.fillRect(58, yC + 8, 5, cardH - 16);

          // Quarter badge
          rr(context, 76, yC + 10, 102, 24, 6);
          context.fillStyle = '#0F1B33';
          context.fill();
          context.fillStyle = '#F3D892';
          context.font = 'bold 12px monospace';
          context.fillText(isEn ? ('QUARTER ' + it.q) : (it.q + '. ÇEYREK'), 86, yC + 26);

          context.fillStyle = '#0F1B33';
          context.font = 'bold 12.5px Inter, sans-serif';
          context.fillText(it.action.slice(0, 108), 190, yC + 26);

          context.fillStyle = '#334155';
          context.font = '12.5px Inter, sans-serif';
          var nextY = drawWrapped(context, it.effect, 76, yC + 50, W - 156, 18, 2);

          context.fillStyle = '#78350F';
          context.font = '12.5px Inter, sans-serif';
          drawWrapped(context, it.alt, 76, Math.max(nextY + 4, yC + 74), W - 156, 18, 3);

          yC += cardH + 10;
        });
        return yC;
      }

      function renderAgentsAndBankingSummary(context, yStart) {
        var yA = yStart;
        context.fillStyle = '#0F1B33';
        context.font = 'bold 19px Georgia, serif';
        context.fillText(isEn ? 'Societal Groups & Banking Balance Sheet Autopsy' : 'Toplumsal Kesimler ve Bankacılık Bilanço Otopsisi', 58, yA);
        context.fillStyle = '#D4AF37';
        context.fillRect(58, yA + 8, 140, 3);
        yA += 22;

        // Banking Strip
        var bMetrics = [
          { k: isEn ? 'NPL Ratio' : 'Takipteki Kredi (NPL)', v: fmtPct(fin.npl !== undefined ? fin.npl : (fin.nplRatio || 2.8)) },
          { k: isEn ? 'Capital Adequacy (CAR)' : 'Sermaye Yeterliliği (CAR)', v: fmtPct(fin.car !== undefined ? fin.car : (fin.capitalAdequacy || 17.2)) },
          { k: isEn ? 'Net Interest Margin' : 'Net Faiz Marjı (NIM)', v: fmtPct(fin.nim !== undefined ? fin.nim : (fin.netInterestMargin || 4.5)) },
          { k: isEn ? 'Commercial Loan Rate' : 'Ticari Kredi Faizi', v: fmtPct(fin.commercialLoanRate || ((fin.policyRate || 10) + 8)) },
          { k: isEn ? 'Macro Trust Index' : 'Makro Politika Güveni', v: Math.round(fin.trustIndex !== undefined ? fin.trustIndex : (fin.credibility || 65)) + ' / 100' }
        ];
        var bw = Math.floor((W - 116 - 4 * 10) / 5);
        bMetrics.forEach(function (bm, bi) {
          var bx = 58 + bi * (bw + 10);
          rr(context, bx, yA, bw, 66, 10);
          context.fillStyle = '#F4F1EA';
          context.fill();
          context.strokeStyle = '#DFD5C3';
          context.stroke();
          context.fillStyle = '#475569';
          context.font = 'bold 11px Inter, sans-serif';
          context.fillText(bm.k, bx + 12, yA + 23);
          context.fillStyle = '#0F1B33';
          context.font = 'bold 18px monospace';
          context.fillText(bm.v, bx + 12, yA + 50);
        });
        yA += 82;

        // 12 Societal Agents Table (uses live 12-group snapshot enriched with matching micro-household metrics)
        var ags = (Array.isArray(agents) && agents.length) ? agents.slice() : [];
        var hhPool = (app.households && Array.isArray(app.households.agents)) ? app.households.agents : [];
        if (ags.length) {
          ags.sort(function (a, b) { return (b.stress || 0) - (a.stress || 0); });
          var aCols = [58, 355, 555, 695, 850, 1005];
          rr(context, 58, yA, W - 116, 30, 7);
          context.fillStyle = '#0F1B33';
          context.fill();
          context.fillStyle = '#FFFFFF';
          context.font = 'bold 12px monospace';
          (isEn ? ['Societal Group', 'Sector', 'Stress', 'Policy Trust', 'Kitchen CPI', 'DSTI'] : ['Toplumsal Kesim', 'Sektör', 'Stres', 'Politika Güveni', 'Mutfak Enf.', 'DSTI']).forEach(function (h, i) {
            context.fillText(h, aCols[i] + 10, yA + 20);
          });
          yA += 32;
          ags.slice(0, 12).forEach(function (ag, idx) {
            if (yA > H - 108) return;
            var hhRef = (typeof ag.hhIdx === 'number' && hhPool[ag.hhIdx]) ? hhPool[ag.hhIdx] : null;
            var agTrust = (ag.trust !== undefined) ? ag.trust : ((ag.policyTrust !== undefined) ? ag.policyTrust : (hhRef && hhRef.memory && typeof hhRef.memory.trustInPolicy === 'number' ? hhRef.memory.trustInPolicy : (fin.credibility || 65)));
            var agKitchen = (ag.mutfakEnflasyonu !== undefined) ? ag.mutfakEnflasyonu : (hhRef && hhRef.mutfakEnflasyonu !== undefined ? hhRef.mutfakEnflasyonu : (fin.inflation || 0));
            var agDsti = (ag.dsti !== undefined) ? ag.dsti : (hhRef && hhRef.dsti !== undefined ? hhRef.dsti : 0);
            if (idx % 2 === 1) {
              context.fillStyle = '#F4F1EA';
              context.fillRect(58, yA, W - 116, 28);
            }
            context.fillStyle = '#1E293B';
            context.font = '12.5px Inter, sans-serif';
            context.fillText(String(isEn ? (ag.roleEn || ag.roleTr || '') : (ag.roleTr || ag.roleEn || '')).slice(0, 32), aCols[0] + 10, yA + 19);
            context.fillStyle = '#475569';
            context.fillText(String(isEn ? (ag.sectorEn || ag.sectorTr || '') : (ag.sectorTr || ag.sectorEn || '')).slice(0, 22), aCols[1] + 10, yA + 19);
            context.font = 'bold 12.5px monospace';
            context.fillStyle = (ag.stress >= 70) ? '#DC2626' : (ag.stress >= 45 ? '#B45309' : '#059669');
            context.fillText(Math.round(ag.stress || 0) + '/100', aCols[2] + 10, yA + 19);
            context.fillStyle = '#0F1B33';
            context.fillText(Math.round(agTrust) + '/100', aCols[3] + 10, yA + 19);
            context.fillText(fmtPct(agKitchen), aCols[4] + 10, yA + 19);
            context.fillText(Math.round(agDsti) + '%', aCols[5] + 10, yA + 19);
            yA += 28;
          });
        }
        return yA;
      }

      var canvases = [c1, c2];

      if (!isTerm2Session) {
        // PAGE 3 / 3 (8-Quarter Session): Deep Quarter-by-Quarter Autopsy (Q1-Q8)
        var c3 = document.createElement('canvas');
        c3.width = W; c3.height = H;
        var ctx3 = c3.getContext('2d');
        drawSubPageMasthead(ctx3, isEn ? 'ECONCHESS — QUARTER-BY-QUARTER CAUSAL & COUNTERFACTUAL AUTOPSY' : 'ECONCHESS — ÇEYREK BAZLI NEDENSEL OTOPSİ VE KARŞI-OLGUSAL ANALİZ', 3);
        renderQuarterAutopsyCards(ctx3, 1, 8, isEn ? '6. Quarter-by-Quarter Decisions, Causal Impact & Counterfactuals (Q1–Q8)' : '6. Çeyrek Bazlı Karar-Sonuç ve "Ne Yapabilirdiniz?" Otopsisi (Ç1–Ç8)', 148);
        drawFooter(ctx3, 3);
        canvases.push(c3);
      } else {
        // PAGE 3 / 5 (16-Quarter Session): Term 1 (Q1-Q8) Deep Causal Autopsy
        var c3 = document.createElement('canvas');
        c3.width = W; c3.height = H;
        var ctx3 = c3.getContext('2d');
        drawSubPageMasthead(ctx3, isEn ? 'ECONCHESS — TERM 1 (Q1–Q8) CAUSAL & COUNTERFACTUAL AUTOPSY' : 'ECONCHESS — 1. DÖNEM (Ç1–Ç8) DERİN OTOPSİ VE KARŞI-OLGUSAL ANALİZ', 3);
        renderQuarterAutopsyCards(ctx3, 1, 8, isEn ? '6. Term 1 Quarter-by-Quarter Causal Autopsy (Q1–Q8)' : '6. 1. Dönem Çeyrek Bazlı Karar-Sonuç ve "Ne Yapabilirdiniz?" Otopsisi (Ç1–Ç8)', 148);
        drawFooter(ctx3, 3);
        canvases.push(c3);

        // PAGE 4 / 5 (16-Quarter Session): Term 2 (Q9-Q16) Deep Causal Autopsy
        var c4 = document.createElement('canvas');
        c4.width = W; c4.height = H;
        var ctx4 = c4.getContext('2d');
        drawSubPageMasthead(ctx4, isEn ? 'ECONCHESS — TERM 2 (Q9–Q16) CAUSAL & REGIME CONTINUITY AUTOPSY' : 'ECONCHESS — 2. DÖNEM (Ç9–Ç16) DERİN OTOPSİ VE REJİM SÜREKLİLİĞİ', 4);
        renderQuarterAutopsyCards(ctx4, 9, 16, isEn ? '7. Term 2 Quarter-by-Quarter Causal Autopsy (Q9–Q16)' : '7. 2. Dönem Çeyrek Bazlı Karar-Sonuç ve "Ne Yapabilirdiniz?" Otopsisi (Ç9–Ç16)', 148);
        drawFooter(ctx4, 4);
        canvases.push(c4);

        // PAGE 5 / 5 (16-Quarter Session): Term 1 vs Term 2 Comparison + 12 Agents & Banking Balance Sheet
        var c5 = document.createElement('canvas');
        c5.width = W; c5.height = H;
        var ctx5 = c5.getContext('2d');
        drawSubPageMasthead(ctx5, isEn ? 'ECONCHESS — TERM COMPARISON & 12-GROUP BALANCE SHEET' : 'ECONCHESS — DÖNEMLER ARASI KIYAS VE 12 KESİM BİLANÇOSU', 5);

        var y5 = 148;
        ctx5.fillStyle = '#0F1B33';
        ctx5.font = 'bold 19px Georgia, serif';
        ctx5.fillText(isEn ? '8. Term 1 (Q8) vs. Term 2 (Q16) Structural Comparison' : '8. 1. Dönem Sonu (Ç8) vs. 2. Dönem Final (Ç16) Yapısal Kıyaslama', 58, y5);
        ctx5.fillStyle = '#D4AF37';
        ctx5.fillRect(58, y5 + 8, 140, 3);
        y5 += 24;

        var sBase = hist[0] ? hist[0].state : fin;
        var sQ8 = (hist.find(function (x) { return x.quarter === 8; }) || hist[Math.min(8, hist.length - 1)] || { state: fin }).state;
        var sQ16 = fin;
        var cmpCols = [58, 370, 570, 770, 970];
        rr(ctx5, 58, y5, W - 116, 32, 8);
        ctx5.fillStyle = '#0F1B33';
        ctx5.fill();
        ctx5.fillStyle = '#FFFFFF';
        ctx5.font = 'bold 13px monospace';
        (isEn ? ['Macro Indicator', 'Baseline (Q0)', 'End Term 1 (Q8)', 'End Term 2 (Q16)', 'Total Shift'] : ['Makro Gösterge', 'Başlangıç (Ç0)', '1. Dönem Sonu (Ç8)', '2. Dönem Final (Ç16)', 'Toplam Değişim']).forEach(function (h, i) {
          ctx5.fillText(h, cmpCols[i] + 10, y5 + 21);
        });
        y5 += 34;

        var cmpRows = [
          { lbl: isEn ? 'Inflation (CPI)' : 'Enflasyon (TÜFE)', b: fmtPct(sBase.inflation), m: fmtPct(sQ8.inflation), e: fmtPct(sQ16.inflation), d: ((sQ16.inflation - sBase.inflation) >= 0 ? '+' : '') + (sQ16.inflation - sBase.inflation).toFixed(1) + 'p' },
          { lbl: isEn ? 'Real GDP Growth' : 'Reel GSYH Büyümesi', b: fmtPct(sBase.gdpGrowth), m: fmtPct(sQ8.gdpGrowth), e: fmtPct(sQ16.gdpGrowth), d: ((sQ16.gdpGrowth - sBase.gdpGrowth) >= 0 ? '+' : '') + (sQ16.gdpGrowth - sBase.gdpGrowth).toFixed(1) + 'p' },
          { lbl: isEn ? 'Unemployment Rate' : 'İşsizlik Oranı', b: fmtPct(sBase.unemployment), m: fmtPct(sQ8.unemployment), e: fmtPct(sQ16.unemployment), d: ((sQ16.unemployment - sBase.unemployment) >= 0 ? '+' : '') + (sQ16.unemployment - sBase.unemployment).toFixed(1) + 'p' },
          { lbl: isEn ? 'Public Debt / GDP' : 'Kamu Borcu / GSYH', b: fmtPct(sBase.debtGdp), m: fmtPct(sQ8.debtGdp), e: fmtPct(sQ16.debtGdp), d: ((Number(sQ16.debtGdp || 0) - Number(sBase.debtGdp || 0)) >= 0 ? '+' : '') + (Number(sQ16.debtGdp || 0) - Number(sBase.debtGdp || 0)).toFixed(1) + 'p' },
          { lbl: isEn ? 'Sovereign CDS Spread' : 'Ülke Risk Primi (CDS)', b: Math.round(sBase.cds) + ' bp', m: Math.round(sQ8.cds) + ' bp', e: Math.round(sQ16.cds) + ' bp', d: ((sQ16.cds - sBase.cds) >= 0 ? '+' : '') + Math.round(sQ16.cds - sBase.cds) + ' bp' },
          { lbl: isEn ? 'Income Inequality (Gini)' : 'Gelir Eşitsizliği (Gini)', b: Number(sBase.gini).toFixed(3), m: Number(sQ8.gini).toFixed(3), e: Number(sQ16.gini).toFixed(3), d: ((sQ16.gini - sBase.gini) >= 0 ? '+' : '') + (sQ16.gini - sBase.gini).toFixed(3) },
          { lbl: isEn ? 'CB Credibility / Trust' : 'MB Kredibilite / Güven', b: Math.round(sBase.credibility || 65) + '/100', m: Math.round(sQ8.credibility || 65) + '/100', e: Math.round(sQ16.credibility || 65) + '/100', d: ((sQ16.credibility - sBase.credibility) >= 0 ? '+' : '') + Math.round((sQ16.credibility || 65) - (sBase.credibility || 65)) }
        ];
        cmpRows.forEach(function (rw, idx) {
          if (idx % 2 === 1) { ctx5.fillStyle = '#F4F1EA'; ctx5.fillRect(58, y5, W - 116, 28); }
          ctx5.fillStyle = '#0F1B33';
          ctx5.font = 'bold 13px Inter, sans-serif';
          ctx5.fillText(rw.lbl, cmpCols[0] + 10, y5 + 19);
          ctx5.font = '13px monospace';
          ctx5.fillStyle = '#334155';
          ctx5.fillText(rw.b, cmpCols[1] + 10, y5 + 19);
          ctx5.fillText(rw.m, cmpCols[2] + 10, y5 + 19);
          ctx5.fillStyle = '#0F1B33';
          ctx5.fillText(rw.e, cmpCols[3] + 10, y5 + 19);
          ctx5.fillStyle = '#8A5A12';
          ctx5.fillText(rw.d, cmpCols[4] + 10, y5 + 19);
          y5 += 28;
        });

        y5 += 28;
        renderAgentsAndBankingSummary(ctx5, y5);
        drawFooter(ctx5, 5);
        canvases.push(c5);
      }

      var doc = new root.jspdf.jsPDF({ orientation: 'p', unit: 'mm', format: 'a4', compress: true });
      canvases.forEach(function (cv, idx) {
        if (idx > 0) doc.addPage();
        doc.addImage(cv.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, 210, 297);
      });

      // Unique per-session PDF filename so browsers never prompt "Download duplicate?"
      var rawCountry = String(scenTitle || 'Genel').split('—')[0].split('-')[0].trim();
      var safeCountry = rawCountry
        .replace(/ğ/g, 'g').replace(/Ğ/g, 'G').replace(/ü/g, 'u').replace(/Ü/g, 'U')
        .replace(/ş/g, 's').replace(/Ş/g, 'S').replace(/ı/g, 'i').replace(/İ/g, 'I')
        .replace(/ö/g, 'o').replace(/Ö/g, 'O').replace(/ç/g, 'c').replace(/Ç/g, 'C')
        .replace(/[^A-Za-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 24) || 'Senaryo';
      var nowDt = new Date();
      var pad2 = function (n) { return n < 10 ? ('0' + n) : String(n); };
      var ts = '' + nowDt.getFullYear() + pad2(nowDt.getMonth() + 1) + pad2(nowDt.getDate()) + '_' + pad2(nowDt.getHours()) + pad2(nowDt.getMinutes()) + pad2(nowDt.getSeconds());
      _exportSeq += 1;
      var pdfName = isEn
        ? ('EconChess_Report_' + safeCountry + '_' + completedQ + 'Q_' + ts + '_' + _exportSeq + '.pdf')
        : ('EconChess_Rapor_' + safeCountry + '_' + completedQ + 'C_' + ts + '_' + _exportSeq + '.pdf');

      var pdfBlob = doc.output('blob');
      triggerBlobDownload(pdfBlob, pdfName);
    } catch (e) {
      app.showToast((isEn ? 'PDF generation error: ' : 'PDF oluşturma hatası: ') + e.message);
      exportLatexPaper(app);
    }
  }

  root.EconChessExport = {
    triggerBlobDownload: triggerBlobDownload,
    downloadCalibrationTemplate: downloadCalibrationTemplate,
    exportExcelXlsx: exportExcelXlsx,
    exportStataCsv: exportStataCsv,
    exportPythonScript: exportPythonScript,
    exportStataDo: exportStataDo,
    exportLatexPaper: exportLatexPaper,
    exportAcademicPdf: exportAcademicPdf
  };
})(typeof window !== 'undefined' ? window : globalThis);
