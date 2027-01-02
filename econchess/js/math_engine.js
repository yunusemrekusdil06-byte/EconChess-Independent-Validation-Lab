/* === math_engine.js === */
/**
 * EconChess Platform v7.0 — 18-Equation Econometric Core + Historical Cases + IRF + Fan Chart + Forward Guidance + Seeded Classroom Engine
 * Strictly Zero Emojis. Pure Deterministic JS.
 */
(function (root) {
  'use strict';


  // 10 G20 Economies — Calibrated Nov–Dec 2026 Baselines (Uniform Standard: Gross Official International Reserves, USD)
  var G20_COUNTRIES = [
    {
      code: 'TR', iso3: 'TUR', currency: 'TRY', fredRate: 'IRSTCI01TRM156N', fredUnemp: 'LRHUTTTTTRM156S',
      nameTr: 'Türkiye', nameEn: 'Turkey',
      sourceTr: 'TCMB 10 Ara 2026 (%36,0) | Enflasyon Kas 2026 (%30,08) | Brüt Resmi Rezerv $140,2 Mr (4 Ara 2026)',
      sourceEn: 'CBRT Dec 10, 2026 (36.0%) | Inflation Nov 2026 (30.08%) | Gross Official Reserves $140.2B (Dec 4, 2026)',
      state: {
        inflation: 30.08, gdp: 1320.0, gdpGrowth: 3.0, outputGap: 0.4, policyRate: 36.0,
        debtGdp: 29.8, gini: 0.415, cds: 284, unemployment: 8.3, budgetBalance: -4.2,
        primaryBalance: -1.4, fxRate: 51.68, reer: 94.2, fxReserves: 140.2, reserveMonths: 5.1,
        depositRate: 43.3, commercialLoanRate: 47.9, currentAccount: -1.9, nim: 4.6, npl: 2.4, car: 17.6, pmi: 48.6, capitalFlow: 1.2, credibility: 66
      },
      policy: { policyRate: 36.0, ltvLimit: 65, taxWedge: 34, tlReserveReq: 18, govSpending: 25.5, dstiLimit: 40, corpTaxRate: 25, exciseTaxRate: 22.0, wealthTaxRate: 15.0, fxDepositTaxRate: 10.0, fxIntervention: 0.0, corridorUpper: 3.0, corridorLower: -1.5, rediscountQuota: 6, tariffRate: 8.5, exportSubsidy: 3.0, guidance: 'hawkish' },
      institutional: { cbIndependence: 64, fiscalCredibility: 62, ruleOfLaw: 58 }
    },
    {
      code: 'US', iso3: 'USA', currency: 'USD', fredRate: 'FEDFUNDS', fredUnemp: 'UNRATE',
      nameTr: 'ABD (Fed)', nameEn: 'United States (Fed)',
      sourceTr: 'Fed 9 Ara 2026 (%4,25 üst bant) | Enflasyon Kas 2026 (%3,7) | ABD Hazine Brüt Resmi Rezerv $246,8 Mr',
      sourceEn: 'Fed Dec 9, 2026 (4.25% upper) | Inflation Nov 2026 (3.7%) | U.S. Treasury Official Reserve Assets $246.8B',
      state: {
        inflation: 3.7, gdp: 29400.0, gdpGrowth: 2.9, outputGap: 0.5, policyRate: 4.25,
        debtGdp: 122.4, gini: 0.412, cds: 42, unemployment: 4.0, budgetBalance: -6.2,
        primaryBalance: -3.1, fxRate: 1.0, reer: 112.0, fxReserves: 246.8, reserveMonths: 9.0,
        depositRate: 4.1, commercialLoanRate: 6.9, currentAccount: -3.3, nim: 3.2, npl: 1.4, car: 15.8, pmi: 51.2, capitalFlow: 4.5, credibility: 88
      },
      policy: { policyRate: 4.25, ltvLimit: 80, taxWedge: 29, tlReserveReq: 4, govSpending: 35.5, dstiLimit: 43, corpTaxRate: 21, fxIntervention: 0.0, corridorUpper: 0.5, corridorLower: -0.25, rediscountQuota: 8, tariffRate: 5.5, exportSubsidy: 1.5, guidance: 'neutral' },
      institutional: { cbIndependence: 92, fiscalCredibility: 78, ruleOfLaw: 89, isReserveCurrency: true, piTarget: 2.0, rStar: 1.25, nairu: 4.0 }
    },
    {
      code: 'DE', iso3: 'DEU', currency: 'EUR', fredRate: 'ECBDFR', fredUnemp: 'LRHUTTTTDEM156S',
      nameTr: 'Almanya (Euro Bölgesi)', nameEn: 'Germany (Euro Area)',
      sourceTr: 'AMB Ara 2026 (%2,75) | Enflasyon Kas 2026 (%2,6) | Bundesbank Brüt Resmi Rezerv $475,0 Mr (€453,1 Mr)',
      sourceEn: 'ECB Dec 2026 (2.75%) | Inflation Nov 2026 (2.6%) | Bundesbank Gross Official Reserves $475.0B (€453.1B)',
      state: {
        inflation: 2.6, gdp: 4680.0, gdpGrowth: 0.8, outputGap: -0.6, policyRate: 2.75,
        debtGdp: 63.4, gini: 0.302, cds: 28, unemployment: 3.5, budgetBalance: -2.4,
        primaryBalance: -1.1, fxRate: 0.95, reer: 101.0, fxReserves: 475.0, reserveMonths: 14.5,
        depositRate: 2.6, commercialLoanRate: 4.8, currentAccount: 6.1, nim: 1.9, npl: 1.3, car: 18.4, pmi: 46.8, capitalFlow: 1.8, credibility: 91
      },
      policy: { policyRate: 2.75, ltvLimit: 80, taxWedge: 42, tlReserveReq: 3, govSpending: 44.0, dstiLimit: 40, corpTaxRate: 30, fxIntervention: 0.0, corridorUpper: 0.5, corridorLower: -0.5, rediscountQuota: 5.5, tariffRate: 3.5, exportSubsidy: 2.0, guidance: 'neutral' },
      institutional: { cbIndependence: 94, fiscalCredibility: 88, ruleOfLaw: 93, isReserveCurrency: true, piTarget: 2.0, rStar: 0.5, nairu: 3.5 }
    },
    {
      code: 'GB', iso3: 'GBR', currency: 'GBP', fredRate: 'IRSTCI01GBM156N', fredUnemp: 'LRHUTTTTGBM156S',
      nameTr: 'Birleşik Krallık (BoE)', nameEn: 'United Kingdom (BoE)',
      sourceTr: 'BoE 17 Ara 2026 (%4,00) | Enflasyon Kas 2026 (%3,6) | BoE Brüt Resmi Rezerv $220,0 Mr',
      sourceEn: 'BoE Dec 17, 2026 (4.00%) | Inflation Nov 2026 (3.6%) | BoE Gross Official Reserves $220.0B',
      state: {
        inflation: 3.6, gdp: 3580.0, gdpGrowth: 1.8, outputGap: -0.2, policyRate: 4.0,
        debtGdp: 94.3, gini: 0.351, cds: 38, unemployment: 4.7, budgetBalance: -4.3,
        primaryBalance: -1.8, fxRate: 0.79, reer: 103.5, fxReserves: 220.0, reserveMonths: 11.2,
        depositRate: 3.6, commercialLoanRate: 5.9, currentAccount: -2.4, nim: 2.5, npl: 1.6, car: 17.2, pmi: 51.5, capitalFlow: 2.1, credibility: 87
      },
      policy: { policyRate: 4.0, ltvLimit: 80, taxWedge: 31, tlReserveReq: 4, govSpending: 42.5, dstiLimit: 42, corpTaxRate: 25, fxIntervention: 0.0, corridorUpper: 0.5, corridorLower: -0.5, rediscountQuota: 6, tariffRate: 4.0, exportSubsidy: 1.5, guidance: 'neutral' },
      institutional: { cbIndependence: 90, fiscalCredibility: 80, ruleOfLaw: 91, isReserveCurrency: true, piTarget: 2.0, rStar: 1.0, nairu: 4.5 }
    },
    {
      code: 'JP', iso3: 'JPN', currency: 'JPY', fredRate: 'IRSTCI01JPM156N', fredUnemp: 'LRHUTTTTJPM156S',
      nameTr: 'Japonya (BoJ)', nameEn: 'Japan (BoJ)',
      sourceTr: 'BoJ 18 Ara 2026 (%1,50) | Enflasyon Kas 2026 (%2,5) | Brüt Resmi Rezerv $1,17 Trilyon (Kas 2026)',
      sourceEn: 'BoJ Dec 18, 2026 (1.50%) | Inflation Nov 2026 (2.5%) | Gross Official Reserves $1.17T (Nov 2026)',
      state: {
        inflation: 2.5, gdp: 4180.0, gdpGrowth: 1.1, outputGap: -0.1, policyRate: 1.5,
        debtGdp: 248.0, gini: 0.328, cds: 34, unemployment: 2.5, budgetBalance: -4.1,
        primaryBalance: -2.8, fxRate: 152.4, reer: 74.5, fxReserves: 1168.0, reserveMonths: 16.2,
        depositRate: 1.2, commercialLoanRate: 2.8, currentAccount: 3.8, nim: 1.3, npl: 1.2, car: 16.9, pmi: 50.1, capitalFlow: 0.5, credibility: 86
      },
      policy: { policyRate: 1.5, ltvLimit: 85, taxWedge: 32, tlReserveReq: 3, govSpending: 40.5, dstiLimit: 45, corpTaxRate: 23, fxIntervention: 0.0, corridorUpper: 0.5, corridorLower: -0.25, rediscountQuota: 9.5, tariffRate: 4.5, exportSubsidy: 2.5, guidance: 'neutral' },
      institutional: { cbIndependence: 88, fiscalCredibility: 74, ruleOfLaw: 92, isReserveCurrency: true, piTarget: 2.0, rStar: 0.0, nairu: 2.5 }
    },
    {
      code: 'CN', iso3: 'CHN', currency: 'CNY', fredRate: 'INTDSRCNM193N', fredUnemp: '',
      nameTr: 'Çin (PBoC)', nameEn: 'China (PBoC)',
      sourceTr: 'PBoC 21 Ara 2026 (%3,00 1Y LPR) | Enflasyon Kas 2026 (%0,6) | Brüt Resmi Rezerv $3,38 Trilyon (Kas 2026)',
      sourceEn: 'PBoC Dec 21, 2026 (3.00% 1Y LPR) | Inflation Nov 2026 (0.6%) | Gross Official Reserves $3.38T (Nov 2026)',
      state: {
        inflation: 0.6, gdp: 18700.0, gdpGrowth: 4.5, outputGap: -0.4, policyRate: 3.0,
        debtGdp: 88.5, gini: 0.372, cds: 64, unemployment: 5.1, budgetBalance: -6.8,
        primaryBalance: -5.4, fxRate: 7.24, reer: 91.8, fxReserves: 3384.0, reserveMonths: 18.8,
        depositRate: 1.8, commercialLoanRate: 3.8, currentAccount: 1.9, nim: 1.8, npl: 2.2, car: 15.4, pmi: 50.3, capitalFlow: -0.8, credibility: 74
      },
      policy: { policyRate: 3.0, ltvLimit: 80, taxWedge: 26, tlReserveReq: 7.5, govSpending: 33.0, dstiLimit: 48, corpTaxRate: 25, fxIntervention: 1.0, corridorUpper: 1.0, corridorLower: -0.5, rediscountQuota: 14.5, tariffRate: 9.0, exportSubsidy: 4.5, guidance: 'dovish' },
      institutional: { cbIndependence: 55, fiscalCredibility: 72, ruleOfLaw: 56, isReserveCurrency: false, piTarget: 2.0, rStar: 1.5, nairu: 5.0 }
    },
    {
      code: 'IT', iso3: 'ITA', currency: 'EUR', fredRate: 'ECBDFR', fredUnemp: 'LRHUTTTTITM156S',
      nameTr: 'İtalya (Euro Bölgesi)', nameEn: 'Italy (Euro Area)',
      sourceTr: 'AMB Ara 2026 (%2,75) | Enflasyon Kas 2026 (%5,4) | Brüt Resmi Rezerv $369,0 Mr (€351,0 Mr)',
      sourceEn: 'ECB Dec 2026 (2.75%) | Inflation Nov 2026 (5.4%) | Gross Official Reserves $369.0B (€351.0B)',
      state: {
        inflation: 5.4, gdp: 2350.0, gdpGrowth: 0.9, outputGap: -0.3, policyRate: 2.75,
        debtGdp: 137.2, gini: 0.348, cds: 82, unemployment: 6.2, budgetBalance: -3.7,
        primaryBalance: 0.2, fxRate: 0.95, reer: 99.4, fxReserves: 369.0, reserveMonths: 12.8,
        depositRate: 2.6, commercialLoanRate: 5.1, currentAccount: 1.1, nim: 2.4, npl: 2.9, car: 17.5, pmi: 48.2, capitalFlow: 0.4, credibility: 82
      },
      policy: { policyRate: 2.75, ltvLimit: 75, taxWedge: 44, tlReserveReq: 3, govSpending: 44.5, dstiLimit: 38, corpTaxRate: 24, fxIntervention: 0.0, corridorUpper: 0.5, corridorLower: -0.5, rediscountQuota: 4.5, tariffRate: 3.5, exportSubsidy: 2.0, guidance: 'neutral' },
      institutional: { cbIndependence: 90, fiscalCredibility: 68, ruleOfLaw: 76, isReserveCurrency: true, piTarget: 2.0, rStar: 0.5, nairu: 6.2 }
    },
    {
      code: 'FR', iso3: 'FRA', currency: 'EUR', fredRate: 'ECBDFR', fredUnemp: 'LRHUTTTTFRM156S',
      nameTr: 'Fransa (Euro Bölgesi)', nameEn: 'France (Euro Area)',
      sourceTr: 'AMB Ara 2026 (%2,75) | Enflasyon Kas 2026 (%2,8) | Brüt Resmi Rezerv $364,0 Mr (€347,0 Mr)',
      sourceEn: 'ECB Dec 2026 (2.75%) | Inflation Nov 2026 (2.8%) | Gross Official Reserves $364.0B (€347.0B)',
      state: {
        inflation: 2.8, gdp: 3140.0, gdpGrowth: 1.1, outputGap: -0.2, policyRate: 2.75,
        debtGdp: 113.4, gini: 0.315, cds: 48, unemployment: 7.4, budgetBalance: -5.4,
        primaryBalance: -3.2, fxRate: 0.95, reer: 100.2, fxReserves: 364.0, reserveMonths: 13.0,
        depositRate: 2.6, commercialLoanRate: 4.9, currentAccount: -0.4, nim: 2.1, npl: 2.1, car: 17.8, pmi: 47.9, capitalFlow: 1.1, credibility: 86
      },
      policy: { policyRate: 2.75, ltvLimit: 75, taxWedge: 46, tlReserveReq: 3, govSpending: 45.0, dstiLimit: 36, corpTaxRate: 25, fxIntervention: 0.0, corridorUpper: 0.5, corridorLower: -0.5, rediscountQuota: 5, tariffRate: 3.5, exportSubsidy: 2.0, guidance: 'neutral' },
      institutional: { cbIndependence: 91, fiscalCredibility: 72, ruleOfLaw: 86, isReserveCurrency: true, piTarget: 2.0, rStar: 0.5, nairu: 7.2 }
    },
    {
      code: 'CA', iso3: 'CAN', currency: 'CAD', fredRate: 'IRSTCI01CAM156N', fredUnemp: 'LRHUTTTTCAM156S',
      nameTr: 'Kanada (BoC)', nameEn: 'Canada (BoC)',
      sourceTr: 'BoC 9 Ara 2026 (%2,75) | Enflasyon Kas 2026 (%2,4) | Brüt Resmi Rezerv $123,5 Mr (30 Kas 2026)',
      sourceEn: 'BoC Dec 9, 2026 (2.75%) | Inflation Nov 2026 (2.4%) | Gross Official Reserves $123.5B (Nov 30, 2026)',
      state: {
        inflation: 2.4, gdp: 2240.0, gdpGrowth: 1.7, outputGap: -0.4, policyRate: 2.75,
        debtGdp: 106.5, gini: 0.318, cds: 36, unemployment: 6.4, budgetBalance: -1.8,
        primaryBalance: 0.4, fxRate: 1.39, reer: 96.5, fxReserves: 123.5, reserveMonths: 9.2,
        depositRate: 2.6, commercialLoanRate: 5.1, currentAccount: -0.8, nim: 2.6, npl: 1.1, car: 16.5, pmi: 50.8, capitalFlow: 1.5, credibility: 90
      },
      policy: { policyRate: 2.75, ltvLimit: 75, taxWedge: 31, tlReserveReq: 4, govSpending: 41.0, dstiLimit: 40, corpTaxRate: 26, fxIntervention: 0.0, corridorUpper: 0.5, corridorLower: -0.5, rediscountQuota: 4.5, tariffRate: 3.5, exportSubsidy: 2.0, guidance: 'neutral' },
      institutional: { cbIndependence: 92, fiscalCredibility: 84, ruleOfLaw: 92, isReserveCurrency: true, piTarget: 2.0, rStar: 0.75, nairu: 6.0 }
    },
    {
      code: 'BR', iso3: 'BRA', currency: 'BRL', fredRate: 'IRSTCI01BRM156N', fredUnemp: '',
      nameTr: 'Brezilya (BCB)', nameEn: 'Brazil (BCB)',
      sourceTr: 'BCB Ara 2026 (%13,75 Selic) | Enflasyon Kas 2026 (%4,82) | Brüt Resmi Rezerv $359,8 Mr (Kas 2026)',
      sourceEn: 'BCB Dec 2026 (13.75% Selic) | Inflation Nov 2026 (4.82%) | Gross Official Reserves $359.8B (Nov 2026)',
      state: {
        inflation: 4.82, gdp: 2290.0, gdpGrowth: 2.4, outputGap: 0.6, policyRate: 13.75,
        debtGdp: 88.2, gini: 0.518, cds: 165, unemployment: 6.8, budgetBalance: -7.1,
        primaryBalance: -0.6, fxRate: 5.82, reer: 87.0, fxReserves: 359.8, reserveMonths: 13.4,
        depositRate: 13.5, commercialLoanRate: 19.6, currentAccount: -1.8, nim: 5.2, npl: 3.4, car: 16.8, pmi: 51.6, capitalFlow: 1.0, credibility: 74
      },
      policy: { policyRate: 13.75, ltvLimit: 70, taxWedge: 33, tlReserveReq: 15, govSpending: 38.0, dstiLimit: 42, corpTaxRate: 34, fxIntervention: 0.0, corridorUpper: 1.5, corridorLower: -1.5, rediscountQuota: 5.5, tariffRate: 12.0, exportSubsidy: 2.5, guidance: 'hawkish' },
      institutional: { cbIndependence: 78, fiscalCredibility: 58, ruleOfLaw: 64, isReserveCurrency: false, piTarget: 3.0, rStar: 4.0, nairu: 6.8 }
    }
  ];

  var ARCHETYPES = [
    {
      id: 'tip1', code: 'Tip 1', isHistorical: false,
      nameTr: 'Gelişmekte Olan Sanayi Ekonomisi', nameEn: 'Emerging Industrial Economy',
      regionTr: 'Asya Tipi Sanayi Modeli', regionEn: 'Asian Industrial Model',
      iconKey: 'factory',
      state: {
        inflation: 8.5, gdp: 1100.0, gdpGrowth: 4.8, outputGap: 1.5, policyRate: 7.0,
        debtGdp: 42.0, gini: 0.34, cds: 180, unemployment: 5.5, budgetBalance: -2.1,
        primaryBalance: -0.4, fxRate: 32.5, reer: 96.4, fxReserves: 115.0, reserveMonths: 8.0,
        depositRate: 9.2, currentAccount: 1.8, nim: 3.8, npl: 2.9, car: 16.4, pmi: 52.4, capitalFlow: 1.4,
        credibility: 74
      },
      policy: {
        policyRate: 7.0, ltvLimit: 75, taxWedge: 31, tlReserveReq: 12,
        govSpending: 24.0, dstiLimit: 45, corpTaxRate: 22, fxIntervention: 0.0,
        corridorUpper: 3.0, corridorLower: -3.0, rediscountQuota: 3.5, guidance: 'neutral'
      },
      institutional: { cbIndependence: 72, fiscalCredibility: 76, ruleOfLaw: 68 }
    },
    {
      id: 'tip2', code: 'Tip 2', isHistorical: false,
      nameTr: 'Yüksek Enflasyon Ekonomisi', nameEn: 'High-Inflation Economy',
      regionTr: 'Latin Amerika Tipi Model', regionEn: 'Latin American Model',
      iconKey: 'inflation',
      state: {
        inflation: 45.0, gdp: 640.0, gdpGrowth: 1.9, outputGap: 2.2, policyRate: 38.0,
        debtGdp: 78.0, gini: 0.52, cds: 650, unemployment: 10.4, budgetBalance: -5.8,
        primaryBalance: -1.9, fxRate: 42.0, reer: 81.5, fxReserves: 38.0, reserveMonths: 2.5,
        depositRate: 41.5, currentAccount: -3.4, nim: 5.9, npl: 6.4, car: 13.1, pmi: 47.2, capitalFlow: -2.8,
        credibility: 38
      },
      policy: {
        policyRate: 38.0, ltvLimit: 65, taxWedge: 36, tlReserveReq: 20,
        govSpending: 31.0, dstiLimit: 40, corpTaxRate: 26, fxIntervention: -1.5,
        corridorUpper: 4.5, corridorLower: -4.5, rediscountQuota: 2.5, guidance: 'neutral'
      },
      institutional: { cbIndependence: 34, fiscalCredibility: 30, ruleOfLaw: 42 }
    },
    {
      id: 'tip3', code: 'Tip 3', isHistorical: false,
      nameTr: 'Borç Krizi Adayı Ekonomi', nameEn: 'Debt-Crisis Candidate Economy',
      regionTr: 'Akdeniz Tipi Borç Modeli', regionEn: 'Mediterranean Debt Model',
      iconKey: 'debt',
      state: {
        inflation: 6.2, gdp: 820.0, gdpGrowth: 0.9, outputGap: -1.4, policyRate: 5.5,
        debtGdp: 115.0, gini: 0.36, cds: 320, unemployment: 11.8, budgetBalance: -4.9,
        primaryBalance: -1.2, fxRate: 28.4, reer: 92.0, fxReserves: 62.0, reserveMonths: 4.2,
        depositRate: 6.4, currentAccount: -2.8, nim: 3.1, npl: 7.2, car: 13.8, pmi: 48.1, capitalFlow: -1.1,
        credibility: 56
      },
      policy: {
        policyRate: 5.5, ltvLimit: 70, taxWedge: 38, tlReserveReq: 10,
        govSpending: 34.0, dstiLimit: 42, corpTaxRate: 25, fxIntervention: 0.0,
        corridorUpper: 2.5, corridorLower: -2.5, rediscountQuota: 4, guidance: 'neutral'
      },
      institutional: { cbIndependence: 64, fiscalCredibility: 41, ruleOfLaw: 62 }
    },
    {
      id: 'tip4', code: 'Tip 4', isHistorical: false,
      nameTr: 'Rantiyer Ekonomi', nameEn: 'Resource-Dependent Rentier Economy',
      regionTr: 'Kaynak Bağımlısı Model', regionEn: 'Commodity & Reserve Model',
      iconKey: 'vault',
      state: {
        inflation: 14.0, gdp: 540.0, gdpGrowth: 3.1, outputGap: 0.8, policyRate: 12.0,
        debtGdp: 30.0, gini: 0.44, cds: 240, unemployment: 8.6, budgetBalance: 1.4,
        primaryBalance: 2.2, fxRate: 19.5, reer: 104.2, fxReserves: 185.0, reserveMonths: 12.0,
        depositRate: 13.5, currentAccount: 5.2, nim: 4.4, npl: 3.8, car: 17.8, pmi: 50.8, capitalFlow: 0.9,
        credibility: 52
      },
      policy: {
        policyRate: 12.0, ltvLimit: 75, taxWedge: 22, tlReserveReq: 14,
        govSpending: 28.0, dstiLimit: 48, corpTaxRate: 18, fxIntervention: 1.0,
        corridorUpper: 3.0, corridorLower: -3.0, rediscountQuota: 2, guidance: 'neutral'
      },
      institutional: { cbIndependence: 45, fiscalCredibility: 58, ruleOfLaw: 48 }
    },
    {
      id: 'tip5', code: 'Tip 5', isHistorical: false,
      nameTr: 'Geçiş Ekonomisi', nameEn: 'Transition Economy',
      regionTr: 'Doğu Avrupa Geçiş Modeli', regionEn: 'Eastern European Transition',
      iconKey: 'transition',
      state: {
        inflation: 9.0, gdp: 480.0, gdpGrowth: 3.6, outputGap: 0.9, policyRate: 8.0,
        debtGdp: 52.0, gini: 0.32, cds: 190, unemployment: 6.2, budgetBalance: -3.1,
        primaryBalance: -1.1, fxRate: 24.0, reer: 98.5, fxReserves: 84.0, reserveMonths: 6.0,
        depositRate: 8.8, currentAccount: -1.9, nim: 3.6, npl: 3.4, car: 15.9, pmi: 51.3, capitalFlow: 0.6,
        credibility: 68
      },
      policy: {
        policyRate: 8.0, ltvLimit: 75, taxWedge: 33, tlReserveReq: 11,
        govSpending: 27.0, dstiLimit: 45, corpTaxRate: 20, fxIntervention: 0.0,
        corridorUpper: 2.5, corridorLower: -2.5, rediscountQuota: 4.5, tariffRate: 3.5, exportSubsidy: 2.0, guidance: 'neutral'
      },
      institutional: { cbIndependence: 68, fiscalCredibility: 65, ruleOfLaw: 66 }
    },
    {
      id: 'tip6', code: 'Tip 6', isHistorical: false,
      nameTr: 'Deflasyonist Ekonomi', nameEn: 'Deflationary Economy',
      regionTr: 'Likidite Tuzağı / Durgunluk', regionEn: 'Liquidity Trap / Stagnation',
      iconKey: 'deflation',
      state: {
        inflation: 0.2, gdp: 4200.0, gdpGrowth: 0.5, outputGap: -0.8, policyRate: 0.25,
        debtGdp: 210.0, gini: 0.29, cds: 60, unemployment: 2.6, budgetBalance: -3.6,
        primaryBalance: -2.1, fxRate: 15.0, reer: 91.2, fxReserves: 310.0, reserveMonths: 15.0,
        depositRate: 0.4, currentAccount: 3.1, nim: 1.4, npl: 1.5, car: 18.2, pmi: 49.4, capitalFlow: 0.4,
        credibility: 86
      },
      policy: {
        policyRate: 0.25, ltvLimit: 85, taxWedge: 29, tlReserveReq: 4,
        govSpending: 30.0, dstiLimit: 50, corpTaxRate: 23, fxIntervention: 0.0,
        corridorUpper: 1.0, corridorLower: -0.25, rediscountQuota: 8, tariffRate: 5.5, exportSubsidy: 1.5, guidance: 'neutral'
      },
      institutional: { cbIndependence: 88, fiscalCredibility: 82, ruleOfLaw: 91 }
    }
  ];

  // 4 Historical Crisis Case Presets ("Ekonomik Zaman Makinesi")
  var HISTORICAL_CASES = [
    {
      id: 'hist_2001', code: 'Vaka 1', isHistorical: true, yearTag: '1994 / 2001',
      nameTr: '2001 Bankacılık ve Kur Krizi', nameEn: '2001 Banking & FX Crisis',
      regionTr: 'Gelişen Piyasa İkiz Kriz Kalibrasyonu', regionEn: 'Emerging Market Twin-Crisis Calibration',
      iconKey: 'debt',
      state: {
        inflation: 54.4, gdp: 240.0, gdpGrowth: -5.7, outputGap: -4.2, policyRate: 58.0,
        debtGdp: 74.0, gini: 0.43, cds: 820, unemployment: 10.6, budgetBalance: -11.2,
        primaryBalance: 2.1, fxRate: 1.45, reer: 76.0, fxReserves: 22.0, reserveMonths: 2.1,
        depositRate: 59.5, currentAccount: -3.8, nim: 3.1, npl: 11.4, car: 11.6, pmi: 41.5, capitalFlow: -5.2,
        credibility: 28
      },
      policy: {
        policyRate: 58.0, ltvLimit: 55, taxWedge: 35, tlReserveReq: 18,
        govSpending: 29.0, dstiLimit: 35, corpTaxRate: 25, fxIntervention: -2.0,
        corridorUpper: 5.0, corridorLower: -3.0, rediscountQuota: 2, guidance: 'hawkish'
      },
      institutional: { cbIndependence: 32, fiscalCredibility: 28, ruleOfLaw: 46 }
    },
    {
      id: 'hist_1970s', code: 'Vaka 2', isHistorical: true, yearTag: '1973–1979',
      nameTr: '1970\'ler Petrol ve Stagflasyon Şoku', nameEn: '1970s Oil & Stagflation Shock',
      regionTr: 'Arz Şoku + Çıpasız Beklentiler', regionEn: 'Supply Shock + Unanchored Expectations',
      iconKey: 'inflation',
      state: {
        inflation: 13.5, gdp: 2600.0, gdpGrowth: -0.6, outputGap: -2.1, policyRate: 9.5,
        debtGdp: 38.0, gini: 0.36, cds: 210, unemployment: 8.8, budgetBalance: -4.1,
        primaryBalance: -1.8, fxRate: 12.0, reer: 89.0, fxReserves: 75.0, reserveMonths: 4.5,
        depositRate: 10.2, currentAccount: -2.4, nim: 3.3, npl: 4.2, car: 14.0, pmi: 45.8, capitalFlow: -1.4,
        credibility: 44
      },
      policy: {
        policyRate: 9.5, ltvLimit: 70, taxWedge: 32, tlReserveReq: 14,
        govSpending: 27.5, dstiLimit: 44, corpTaxRate: 28, fxIntervention: 0.0,
        corridorUpper: 3.0, corridorLower: -3.0, rediscountQuota: 2.5, guidance: 'neutral'
      },
      institutional: { cbIndependence: 48, fiscalCredibility: 50, ruleOfLaw: 76 }
    },
    {
      id: 'hist_2008', code: 'Vaka 3', isHistorical: true, yearTag: '2008–2009',
      nameTr: '2008 Küresel Finansal Kriz', nameEn: '2008 Global Financial Crisis',
      regionTr: 'Bilanço Daralması ve Kredi Donması', regionEn: 'Balance-Sheet Recession & Credit Freeze',
      iconKey: 'deflation',
      state: {
        inflation: 1.4, gdp: 14500.0, gdpGrowth: -3.2, outputGap: -4.8, policyRate: 1.25,
        debtGdp: 84.0, gini: 0.41, cds: 340, unemployment: 10.1, budgetBalance: -8.9,
        primaryBalance: -6.2, fxRate: 18.0, reer: 94.0, fxReserves: 140.0, reserveMonths: 7.2,
        depositRate: 1.8, currentAccount: -3.1, nim: 2.1, npl: 8.8, car: 11.4, pmi: 39.2, capitalFlow: -3.5,
        credibility: 70
      },
      policy: {
        policyRate: 1.25, ltvLimit: 60, taxWedge: 28, tlReserveReq: 6,
        govSpending: 35.0, dstiLimit: 38, corpTaxRate: 24, fxIntervention: 0.0,
        corridorUpper: 1.5, corridorLower: -1.0, rediscountQuota: 12, guidance: 'dovish'
      },
      institutional: { cbIndependence: 82, fiscalCredibility: 68, ruleOfLaw: 84 }
    },
    {
      id: 'hist_2022', code: 'Vaka 4', isHistorical: true, yearTag: '2022–2024',
      nameTr: '2022 Küresel Enflasyon ve Sıkılaşma', nameEn: '2022 Global Inflation & Tightening',
      regionTr: 'Pandemi Sonrası Aşırı Isınma', regionEn: 'Post-Pandemic Overheating Cycle',
      iconKey: 'transition',
      state: {
        inflation: 11.2, gdp: 3200.0, gdpGrowth: 2.4, outputGap: 1.9, policyRate: 5.5,
        debtGdp: 96.0, gini: 0.39, cds: 260, unemployment: 4.4, budgetBalance: -5.4,
        primaryBalance: -2.8, fxRate: 26.5, reer: 93.5, fxReserves: 95.0, reserveMonths: 5.4,
        depositRate: 6.8, currentAccount: -2.2, nim: 3.5, npl: 3.2, car: 15.2, pmi: 51.0, capitalFlow: 0.5,
        credibility: 64
      },
      policy: {
        policyRate: 5.5, ltvLimit: 72, taxWedge: 31, tlReserveReq: 12,
        govSpending: 30.0, dstiLimit: 44, corpTaxRate: 23, fxIntervention: 0.0,
        corridorUpper: 2.5, corridorLower: -2.5, rediscountQuota: 4, guidance: 'hawkish'
      },
      institutional: { cbIndependence: 74, fiscalCredibility: 58, ruleOfLaw: 75 }
    }
  ];

  var POLICY_PRESETS = {
    orthodox: {
      id: 'orthodox', labelTr: 'Ortodoks Dezenflasyon', labelEn: 'Orthodox Disinflation',
      apply: function (state) {
        var piT = Number(state.inflation || 0) <= 8.0 ? 2.0 : 5.0;
        var rStar = Number(state.inflation || 0) <= 8.0 ? 1.0 : 2.5;
        var infNow = Number(state.inflation || 0);
        var taylorRate = piT + rStar + 1.5 * (infNow - piT) + (infNow > 12 ? 1.5 : 0);
        var baseGov = Number(state.govSpending || (infNow <= 8.0 ? 34.0 : 24.5));
        return {
          policyRate: clamp(Math.round(taylorRate * 2) / 2, 0.5, 65.0),
          ltvLimit: 65, taxWedge: 32, tlReserveReq: infNow > 10 ? 18 : 10, govSpending: clamp(roundTo(baseGov - 1.0, 1), 18.0, 48.0),
          dstiLimit: 36, corpTaxRate: 24, fxIntervention: 0.5,
          exciseTaxRate: 20.0, wealthTaxRate: 16.0, fxDepositTaxRate: 7.5, corridorUpper: 3.5, corridorLower: -1.5, rediscountQuota: 2.5, guidance: infNow > piT + 1.5 ? 'hawkish' : 'neutral'
        };
      }
    },
    heterodox: {
      id: 'heterodox', labelTr: 'Heterodoks Büyüme', labelEn: 'Heterodox Growth',
      apply: function (state) {
        return {
          policyRate: clamp(Math.round((state.inflation * 0.68) * 2) / 2, 0.5, 48.0),
          ltvLimit: 88, taxWedge: 26, tlReserveReq: 6, govSpending: 34.0,
          dstiLimit: 58, corpTaxRate: 18, fxIntervention: -3.0,
          exciseTaxRate: 14.0, wealthTaxRate: 10.0, fxDepositTaxRate: 15.0, corridorUpper: 1.5, corridorLower: -3.5, rediscountQuota: 14.5, tariffRate: 9.0, exportSubsidy: 4.5, guidance: 'dovish'
        };
      }
    },
    fiscal: {
      id: 'fiscal', labelTr: 'Mali Disiplin ve Reform', labelEn: 'Fiscal Discipline & Reform',
      apply: function (state) {
        return {
          policyRate: clamp(Math.round((state.inflation + 1.5) * 2) / 2, 1.0, 58.0),
          ltvLimit: 70, taxWedge: 28, tlReserveReq: 14, govSpending: 24.5,
          dstiLimit: 42, corpTaxRate: 22, fxIntervention: 1.5,
          exciseTaxRate: 22.0, wealthTaxRate: 20.0, fxDepositTaxRate: 5.0, corridorUpper: 3.0, corridorLower: -3.0, rediscountQuota: 7.5, guidance: 'neutral'
        };
      }
    }
  };

  var CHOLESKY_VARS = ['inflation', 'gini', 'debtGdp', 'reserveMonths', 'cds', 'policyRate', 'outputGap'];
  var CORR_MATRIX_7X7 = [
    [ 1.00,  0.54,  0.22, -0.52,  0.78,  0.86,  0.24],
    [ 0.54,  1.00,  0.12, -0.35,  0.58,  0.42, -0.15],
    [ 0.22,  0.12,  1.00, -0.20,  0.56,  0.15, -0.32],
    [-0.52, -0.35, -0.20,  1.00, -0.68, -0.44,  0.18],
    [ 0.78,  0.58,  0.56, -0.68,  1.00,  0.64, -0.38],
    [ 0.86,  0.42,  0.15, -0.44,  0.64,  1.00,  0.12],
    [ 0.24, -0.15, -0.32,  0.18, -0.38,  0.12,  1.00]
  ];
  var PRIOR_7D = {
    inflation:     { mean: 12.0, std: 14.0, min: 0.1,  max: 95.0 },
    gini:          { mean: 0.38, std: 0.08, min: 0.22, max: 0.68 },
    debtGdp:       { mean: 68.0, std: 42.0, min: 10.0, max: 230.0 },
    reserveMonths: { mean: 7.0,  std: 4.0,  min: 0.8,  max: 22.0 },
    cds:           { mean: 260,  std: 185,  min: 30,   max: 1800 },
    policyRate:    { mean: 11.0, std: 12.5, min: 0.25, max: 65.0 },
    outputGap:     { mean: 0.4,  std: 1.8,  min: -6.0, max: 6.0 }
  };

  function clamp(val, lo, hi) {
    if (typeof val !== 'number' || !isFinite(val)) return lo;
    return val < lo ? lo : (val > hi ? hi : val);
  }
  function roundTo(val, dec) {
    var p = Math.pow(10, dec || 2);
    return Math.round(val * p) / p;
  }
  function clone(obj) { return JSON.parse(JSON.stringify(obj)); }

  // Deterministic Seeded PRNG (Mulberry32) for Classroom / Homework Mode
  function hashString(str) {
    var h = 2166136261 >>> 0;
    var s = String(str || 'ECONCHESS');
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h >>> 0;
  }
  function createSeededRNG(seedStr) {
    var a = hashString(seedStr) || 1337;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function computeVerificationHash(studentName, classCode, history, score) {
    var payload = [
      String(studentName || 'ANON').trim().toUpperCase(),
      String(classCode || 'FREE').trim().toUpperCase(),
      history ? history.length : 0,
      score ? score.totalScore : 0,
      history && history.length ? history[history.length - 1].state.inflation : 0,
      history && history.length ? history[history.length - 1].state.cds : 0
    ].join('|');
    var h1 = hashString(payload).toString(16).toUpperCase().padStart(8, '0');
    var h2 = hashString(payload + '|EC7').toString(16).toUpperCase().padStart(8, '0');
    return 'EC7-' + h1.slice(0, 4) + '-' + h2.slice(0, 4);
  }

  function choleskyDecompose(matrix) {
    var n = matrix.length, L = [];
    for (var i = 0; i < n; i++) L.push(new Array(n).fill(0));
    for (var r = 0; r < n; r++) {
      for (var c = 0; c <= r; c++) {
        var sum = 0;
        for (var k = 0; k < c; k++) sum += L[r][k] * L[c][k];
        if (r === c) L[r][c] = Math.sqrt(Math.max(matrix[r][r] - sum, 1e-8));
        else L[r][c] = (matrix[r][c] - sum) / (L[c][c] || 1e-8);
      }
    }
    return L;
  }
  var CHOLESKY_L = choleskyDecompose(CORR_MATRIX_7X7);

  function imputeMissingVariables(observed) {
    var result = {}, zObs = {}, obsIdx = [];
    for (var i = 0; i < CHOLESKY_VARS.length; i++) {
      var k = CHOLESKY_VARS[i];
      if (observed[k] !== undefined && observed[k] !== null && isFinite(Number(observed[k]))) {
        result[k] = clamp(Number(observed[k]), PRIOR_7D[k].min, PRIOR_7D[k].max);
        zObs[i] = (result[k] - PRIOR_7D[k].mean) / PRIOR_7D[k].std;
        obsIdx.push(i);
      }
    }
    var imputed = [];
    for (var m = 0; m < CHOLESKY_VARS.length; m++) {
      var key = CHOLESKY_VARS[m];
      if (result[key] !== undefined) continue;
      var num = 0, den = 0;
      for (var j = 0; j < obsIdx.length; j++) {
        var oi = obsIdx[j], corr = CORR_MATRIX_7X7[m][oi];
        num += corr * zObs[oi]; den += Math.abs(corr);
      }
      var zEst = den > 0.05 ? (num / (den + 0.3)) : 0;
      result[key] = roundTo(clamp(PRIOR_7D[key].mean + zEst * PRIOR_7D[key].std, PRIOR_7D[key].min, PRIOR_7D[key].max), key === 'gini' ? 3 : 1);
      imputed.push(key);
    }
    return { values: result, imputedFields: imputed, choleskyNorm: roundTo(CHOLESKY_L[6][6], 4) };
  }

  function generateProceduralCountry(seedStr) {
    var rng = seedStr ? createSeededRNG(seedStr) : Math.random;
    var z = [];
    for (var i = 0; i < 7; i++) {
      var u1 = Math.max(1e-6, rng()), u2 = rng();
      z.push(Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2));
    }
    var base = clone(ARCHETYPES[0]);
    for (var r = 0; r < 7; r++) {
      var dot = 0;
      for (var c = 0; c <= r; c++) dot += CHOLESKY_L[r][c] * z[c];
      var k = CHOLESKY_VARS[r];
      var val = PRIOR_7D[k].mean + dot * (PRIOR_7D[k].std * 0.65);
      base.state[k] = roundTo(clamp(val, PRIOR_7D[k].min, PRIOR_7D[k].max), k === 'gini' ? 3 : 1);
    }
    base.state.cds = Math.round(base.state.cds);
    base.state.fxReserves = roundTo(base.state.reserveMonths * 14.5, 1);
    base.state.gdpGrowth = roundTo(clamp(2.6 + base.state.outputGap * 0.65, -4.0, 7.5), 1);
    base.state.unemployment = roundTo(clamp(7.2 - base.state.outputGap * 0.9 + (base.state.gini - 0.35) * 14, 2.5, 22.0), 1);
    base.state.budgetBalance = roundTo(clamp(-2.0 - Math.max(0, base.state.debtGdp - 60) * 0.04, -10.5, 3.0), 1);
    base.state.credibility = Math.round(clamp(82 - base.state.inflation * 0.65 - base.state.cds * 0.03, 25, 88));
    base.policy.policyRate = base.state.policyRate;
    return base;
  }

  function computeInitialHealthRadar(state) {
    return {
      price:    roundTo(100 - Math.min(100, 1.2 * Math.max(0, state.inflation)), 1),
      equality: roundTo(100 * (1 - state.gini), 1),
      debt:     roundTo(100 - Math.min(100, 0.7 * state.debtGdp), 1),
      reserves: roundTo(Math.min(100, 8 * state.reserveMonths), 1),
      cds:      roundTo(100 - Math.min(100, state.cds / 10), 1),
      output:   roundTo(clamp(50 + 10 * state.outputGap, 0, 100), 1)
    };
  }

  function sanitizeState(s) {
    return {
      inflation:      roundTo(clamp(s.inflation, -4.0, 140.0), 2),
      gdp:            roundTo(clamp(s.gdp, 80.0, 50000.0), 1),
      gdpGrowth:      roundTo(clamp(s.gdpGrowth, -14.0, 13.0), 2),
      outputGap:      roundTo(clamp(s.outputGap, -11.0, 9.5), 2),
      policyRate:     roundTo(clamp(s.policyRate, 0.0, 75.0), 2),
      debtGdp:        roundTo(clamp(s.debtGdp, 5.0, 280.0), 1),
      gini:           roundTo(clamp(s.gini, 0.20, 0.70), 3),
      cds:            Math.round(clamp(s.cds, 20, 2500)),
      unemployment:   roundTo(clamp(s.unemployment, 1.5, 36.0), 2),
      budgetBalance:  roundTo(clamp(s.budgetBalance, -18.0, 12.0), 2),
      primaryBalance: roundTo(clamp(s.primaryBalance !== undefined ? s.primaryBalance : s.budgetBalance + 1.5, -14.0, 12.0), 2),
      fxRate:         roundTo(clamp(s.fxRate, 1.0, 250.0), 2),
      reer:           roundTo(clamp(s.reer !== undefined ? s.reer : 95.0, 45.0, 155.0), 1),
      fxReserves:     roundTo(clamp(s.fxReserves, 2.0, 5000.0), 1),
      reserveMonths:  roundTo(clamp(s.reserveMonths, 0.2, 24.0), 1),
      depositRate:    roundTo(clamp(s.depositRate, 0.0, 80.0), 2),
      currentAccount: roundTo(clamp(s.currentAccount, -16.0, 16.0), 2),
      nim:            roundTo(clamp(s.nim, 0.4, 12.0), 2),
      npl:            roundTo(clamp(s.npl, 0.5, 35.0), 2),
      car:            roundTo(clamp(s.car, 6.0, 28.0), 2),
      pmi:            roundTo(clamp(s.pmi, 28.0, 68.0), 1),
      capitalFlow:    roundTo(clamp(s.capitalFlow, -15.0, 15.0), 2),
      credibility:    Math.round(clamp(s.credibility !== undefined ? s.credibility : 70, 10, 98)),
      commercialLoanRate: roundTo(clamp(s.commercialLoanRate !== undefined ? s.commercialLoanRate : (Number(s.depositRate || 8) + 3.2 + Number(s.cds || 150) / 220), 0.5, 95.0), 2),
      lagRealRate1:   roundTo(clamp(s.lagRealRate1 !== undefined ? s.lagRealRate1 : (Number(s.policyRate || 5) - Number(s.inflation || 5)), -45.0, 45.0), 2),
      lagRealRate2:   roundTo(clamp(s.lagRealRate2 !== undefined ? s.lagRealRate2 : (Number(s.policyRate || 5) - Number(s.inflation || 5)), -45.0, 45.0), 2),
      tradeBalance:   roundTo(clamp(s.tradeBalance !== undefined ? s.tradeBalance : (Number(s.currentAccount || 0) * 0.85), -15.0, 15.0), 2),
      termsOfTrade:   roundTo(clamp(s.termsOfTrade !== undefined ? s.termsOfTrade : 100.0, 75.0, 130.0), 1),
      lagTariff1:     roundTo(clamp(s.lagTariff1 !== undefined ? s.lagTariff1 : 6.0, 0.0, 35.0), 2),
      politicalFriction: (typeof s.politicalFriction === 'number' && isFinite(s.politicalFriction)) ? clamp(s.politicalFriction, 0, 100) : 28,
      trustIndex:     Math.round(clamp(s.trustIndex !== undefined ? s.trustIndex : (s.credibility !== undefined ? s.credibility : 68), 5, 98)),
      expectationRegime: (s.expectationRegime === 'rational' || s.expectationRegime === 'mixed' || s.expectationRegime === 'adaptive')
        ? s.expectationRegime
        : ((s.trustIndex !== undefined ? s.trustIndex : (s.credibility !== undefined ? s.credibility : 68)) >= 68 ? 'rational'
          : ((s.trustIndex !== undefined ? s.trustIndex : (s.credibility !== undefined ? s.credibility : 68)) >= 45 ? 'mixed' : 'adaptive')),
      structuralMemory: roundTo(clamp(s.structuralMemory !== undefined ? s.structuralMemory : 0, 0, 2.5), 2),
      structuralDividend: roundTo(clamp(s.structuralDividend !== undefined ? s.structuralDividend : 0, 0, 2.5), 2),
      transmissionBroken: !!s.transmissionBroken,
      prevInflationDelta: s.prevInflationDelta !== undefined && isFinite(Number(s.prevInflationDelta)) ? roundTo(Number(s.prevInflationDelta), 2) : 0,
      effectiveRate: s.effectiveRate !== undefined && isFinite(Number(s.effectiveRate)) ? roundTo(Number(s.effectiveRate), 2) : roundTo(clamp(s.policyRate, 0.0, 75.0), 2),
      expectedInflation: (s.expectedInflation !== undefined && isFinite(Number(s.expectedInflation))) ? roundTo(clamp(Number(s.expectedInflation), -5.0, 180.0), 2) : roundTo(clamp(s.inflation, -5.0, 180.0), 2),
      isReserveCurrency: !!s.isReserveCurrency,
      bondDurationRisk: roundTo(clamp(s.bondDurationRisk !== undefined && isFinite(Number(s.bondDurationRisk)) ? Number(s.bondDurationRisk) : 0.0, 0.0, 6.0), 2),
      fxOpenPosition: roundTo(clamp(s.fxOpenPosition !== undefined && isFinite(Number(s.fxOpenPosition)) ? Number(s.fxOpenPosition) : 0.0, 0.0, 5.0), 2),
      dollarizationRate: roundTo(clamp(s.dollarizationRate !== undefined && isFinite(Number(s.dollarizationRate)) ? Number(s.dollarizationRate) : (s.isReserveCurrency ? 0.04 : 0.28), 0.02, 0.85), 3),
      precautionarySaving: roundTo(clamp(s.precautionarySaving !== undefined && isFinite(Number(s.precautionarySaving)) ? Number(s.precautionarySaving) : 0.12, 0.02, 0.45), 3),
      capitalFlowFriction: roundTo(clamp(s.capitalFlowFriction !== undefined && isFinite(Number(s.capitalFlowFriction)) ? Number(s.capitalFlowFriction) : 0.0, 0.0, 1.0), 3),
      netDepositRate: roundTo(clamp(s.netDepositRate !== undefined && isFinite(Number(s.netDepositRate)) ? Number(s.netDepositRate) : Number(s.depositRate || 0), 0.0, 80.0), 2),
      terminalCollapse: s.terminalCollapse || null
    };
  }

  function sanitizePolicy(pol) {
    var srcPol = pol || {};
    return Object.assign({}, srcPol, {
      exciseTaxRate: roundTo(clamp(srcPol.exciseTaxRate !== undefined && isFinite(Number(srcPol.exciseTaxRate)) ? Number(srcPol.exciseTaxRate) : 18.0, 0.0, 45.0), 1),
      wealthTaxRate: roundTo(clamp(srcPol.wealthTaxRate !== undefined && isFinite(Number(srcPol.wealthTaxRate)) ? Number(srcPol.wealthTaxRate) : 15.0, 0.0, 50.0), 1),
      fxDepositTaxRate: roundTo(clamp(srcPol.fxDepositTaxRate !== undefined && isFinite(Number(srcPol.fxDepositTaxRate)) ? Number(srcPol.fxDepositTaxRate) : 5.0, 0.0, 40.0), 1)
    });
  }

  // Generate 3 smooth historical pre-quarters (Q-3, Q-2, Q-1) leading into Q0 so charts are rich from turn 0
  function generatePreHistory(initialState) {
    var s0 = sanitizeState(initialState);
    var offsets = [-3, -2, -1];
    return offsets.map(function (qNum, idx) {
      var factor = (3 - idx); // 3, 2, 1
      var wave = idx === 0 ? -0.35 : (idx === 1 ? 0.22 : -0.12);
      var infPrev = roundTo(clamp(s0.inflation * (1 - 0.04 * factor) + wave * 0.8, -2, 130), 2);
      var grPrev = roundTo(clamp(s0.gdpGrowth + wave * 0.55 - 0.1 * factor, -12, 11), 2);
      var uPrev = roundTo(clamp(s0.unemployment - wave * 0.25 + 0.08 * factor, 1.8, 34), 2);
      var cdsPrev = Math.round(clamp(s0.cds * (1 - 0.03 * factor) + wave * 12, 25, 2200));
      var prPrev = roundTo(clamp(s0.policyRate * (1 - 0.03 * factor), 0.25, 70), 2);
      var fxPrev = roundTo(clamp(s0.fxRate * (1 - 0.025 * factor), 1.0, 240), 2);
      var st = clone(s0);
      st.inflation = infPrev; st.gdpGrowth = grPrev; st.unemployment = uPrev;
      st.cds = cdsPrev; st.policyRate = prPrev; st.fxRate = fxPrev;
      st.budgetBalance = roundTo(clamp(s0.budgetBalance + 0.15 * factor, -16, 10), 2);
      st.debtGdp = roundTo(clamp(s0.debtGdp - 0.6 * factor, 6, 260), 1);
      var taylorPrev = roundTo(clamp(2.0 + infPrev + 0.5 * (infPrev - (infPrev < 2 ? 2 : 5)) + 0.5 * st.outputGap, 0.25, 70), 2);
      return {
        quarter: qNum,
        label: qNum + '. Ç',
        isPreHistory: true,
        state: sanitizeState(st),
        equations: { taylorRate: taylorPrev, realRate: roundTo(prPrev - infPrev, 2), taylorGap: roundTo(prPrev - taylorPrev, 2) }
      };
    });
  }

  function checkPolicyGuards(state, policy) {
    var alerts = [];
    var upper = policy.policyRate + (policy.corridorUpper || 3.0);
    var lower = Math.max(0, policy.policyRate + (policy.corridorLower || -3.0));
    if (lower > policy.policyRate || policy.policyRate > upper) {
      alerts.push('KORİDOR İHLALİ: i_borrowing <= i_t <= i_lending kuralı korundu.');
    }
    if (policy.tlReserveReq <= 5 && policy.ltvLimit >= 85) {
      alerts.push('LİKİDİTE PATLAMASI RİSKİ: Düşük Zorunlu Karşılık + Yüksek LTV banka NPL riskini artırır.');
    }
    if (state.debtGdp > 60 && policy.govSpending > 32 && policy.taxWedge < 25) {
      alerts.push('MALİ BASKI UYARISI: d_t > %60 Maastricht eşiği üzerinde yüksek kamu harcaması borç sürdürülebilirliği riski yaratıyor.');
    }
    return alerts;
  }

  // v1.8.0-rc (E1 + E3): Reserve-Currency-Aware Terminal Collapse & Basel III Banking Collapse Evaluator
  function evaluateTerminalCollapse(state, initialState, inst) {
    if (!state) return null;
    if (inst && Number(inst.currentQuarter || 0) <= 1 && initialState && (Number(initialState.cds || 0) >= 600 || Number(initialState.npl || 0) >= 12.0 || Number(initialState.reserveMonths || 6) <= 1.8)) {
      return null; // v1.8.2 (E8): 1-quarter transmission lag grace for inherited acute crisis baselines (Q2+ enforces full collapse)
    }
    var isReserveCcy = !!(inst && inst.isReserveCurrency);
    var initDebt = initialState && isFinite(Number(initialState.debtGdp)) ? Number(initialState.debtGdp) : 60;
    if (!isReserveCcy && Number(state.reserveMonths || 0) < 0.8 && Number(state.cds || 0) >= 700) {
      return {
        collapsed: true,
        code: 'RESERVE_EXHAUSTION',
        titleTr: 'Ödemeler Dengesi ve Rezerv Çöküşü',
        titleEn: 'Balance of Payments & Reserve Exhaustion',
        reasonTr: 'Brüt rezervler 0.8 ayın altına (' + Number(state.reserveMonths).toFixed(1) + ' ay) inerken CDS ' + Math.round(state.cds) + ' bp ile dış finansman kanalı kapandı.',
        reasonEn: 'Gross reserves fell below 0.8 months (' + Number(state.reserveMonths).toFixed(1) + ' mo) with CDS at ' + Math.round(state.cds) + ' bp, halting external financing.'
      };
    }
    // v1.6.7 (EC-BUG-203): Sovereign default requires market-stress confirmation (CDS >= 650 bp) alongside high debt
    var currDebt = Number(state.debtGdp || 0);
    var currCds = Number(state.cds || 0);
    if ((currDebt >= 200 && initDebt < 170 && currCds >= 650) || (currDebt >= 245 && currCds >= 500) || currCds >= 1600) {
      return {
        collapsed: true,
        code: 'SOVEREIGN_DEFAULT',
        titleTr: 'Egemen Borç Temerrüdü',
        titleEn: 'Sovereign Debt Default Spiral',
        reasonTr: 'Kamu Borcu/GSYH %' + Number(state.debtGdp).toFixed(1) + ' veya CDS ' + Math.round(state.cds) + ' bp ile borç çevrilebilirlik eşiği aşıldı.',
        reasonEn: 'Debt/GDP (' + Number(state.debtGdp).toFixed(1) + '%) or sovereign CDS (' + Math.round(state.cds) + ' bp) breached solvency limits.'
      };
    }
    if (Number(state.inflation || 0) >= 95.0) {
      return {
        collapsed: true,
        code: 'HYPERINFLATION_COLLAPSE',
        titleTr: 'Hiperenflasyonist Para Çöküşü',
        titleEn: 'Hyperinflationary Monetary Breakdown',
        reasonTr: 'Yıllık enflasyon %' + Number(state.inflation).toFixed(1) + ' ile yerli paranın hesap birimi işlevini kaybettiği eşiği aştı.',
        reasonEn: 'Annual inflation reached ' + Number(state.inflation).toFixed(1) + '%, breaking monetary unit-of-account stability.'
      };
    }
    if ((Number(state.car || 15) < 8.0 && Number(state.npl || 0) >= 15.0) || Number(state.npl || 0) >= 24.0) {
      return {
        collapsed: true,
        code: 'BANKING_COLLAPSE',
        titleTr: 'Sistemik Bankacılık Çöküşü',
        titleEn: 'Systemic Banking Insolvency',
        reasonTr: 'Sermaye yeterliliği %' + Number(state.car).toFixed(1) + ' ve takipteki krediler %' + Number(state.npl).toFixed(1) + ' ile kredi sistemi kilitlendi.',
        reasonEn: 'Bank CAR (' + Number(state.car).toFixed(1) + '%) and NPL ratio (' + Number(state.npl).toFixed(1) + '%) triggered systemic insolvency.'
      };
    }
    return null;
  }

  // Forward Guidance & Kydland-Prescott Time-Inconsistency Credibility Evaluator
  function evaluateForwardGuidance(prevGuidance, prevRate, currPolicy, currCredibility, stateCtx) {
    var cred = clamp(currCredibility !== undefined ? currCredibility : 70, 10, 98);
    var currEffRate = (stateCtx && isFinite(Number(stateCtx._currEffectiveRate))) ? Number(stateCtx._currEffectiveRate) : currPolicy.policyRate;
    var rateDelta = currEffRate - (prevRate !== undefined ? prevRate : currEffRate);
    var guidance = currPolicy.guidance || 'neutral';
    var breach = false;
    var credDelta = 0;
    var cdsPenalty = 0;
    var expShift = 0;
    var noteTr = 'Sözlü yönlendirme veri odaklı ve tutarlı.';
    var noteEn = 'Forward guidance remained data-dependent and consistent.';

    var hasStateCtx = !!(stateCtx && isFinite(Number(stateCtx.inflation)));
    var prevInf = hasStateCtx ? Number(stateCtx.inflation) : null;
    var currRealExPost = hasStateCtx ? (Number(currEffRate) - prevInf) : null;
    var inflationRising = hasStateCtx && Number(stateCtx.prevInflationDelta || 0) > 0.3;
    var minSafeReal = (prevInf !== null && prevInf > 10.0) ? 1.5 : 0.0;
    var isCalibratedDisinflationCut = hasStateCtx &&
      !inflationRising &&
      currRealExPost >= minSafeReal &&
      !(rateDelta <= -5.0 && currRealExPost < 3.0);
    var isMildDisinfCut = hasStateCtx &&
      !inflationRising &&
      rateDelta > -3.5 &&
      currRealExPost >= (minSafeReal - 1.5);

    if (prevGuidance === 'hawkish' && rateDelta <= -0.5) {
      if (isCalibratedDisinflationCut) {
        breach = false;
        credDelta = 0;
        cdsPenalty = 0;
        expShift = -0.15 * (cred / 100);
        noteTr = 'ÖLÇÜLÜ NORMALLEŞME: Enflasyon düşerken pozitif reel faiz çıpası (+' + currRealExPost.toFixed(1) + 'p) korundu; piyasaya verilen sözle kararın uyumlu kaldı.';
        noteEn = 'CALIBRATED NORMALIZATION: Positive real-rate anchor (+' + currRealExPost.toFixed(1) + 'pp) preserved during disinflation; no Kydland-Prescott breach.';
      } else if (isMildDisinfCut) {
        breach = false;
        credDelta = -3;
        cdsPenalty = 14;
        expShift = 0.22;
        noteTr = 'TEMKİNLİ NORMALLEŞME: Dezenflasyon sürerken yapılan hafif faiz indirimi piyasalarda sınırlı temkin yarattı (-3 kredibilite, +14 bp CDS).';
        noteEn = 'CAUTIOUS NORMALIZATION: Modest cut during disinflation drew mild market caution (-3 credibility, +14 bp CDS).';
      } else {
        breach = true;
        credDelta = -14;
        cdsPenalty = 75;
        expShift = 1.35;
        noteTr = 'SÖZLÜ YÖNLENDİRME ÇELİŞKİSİ: Piyasaya sıkı duruş sözü verip erken faiz indirimi yaptığın için güven 14 puan düştü ve risk primi (CDS) +75 bp yükseldi.';
        noteEn = 'TIME INCONSISTENCY (Kydland-Prescott): Premature rate cut eroded the real-rate anchor despite Hawkish guidance; credibility dropped -14 pts, CDS jumped +75 bp.';
      }
    } else if (prevGuidance === 'dovish' && rateDelta >= 1.5) {
      breach = true;
      credDelta = -11;
      cdsPenalty = 42;
      expShift = 0.6;
      noteTr = 'İLETİŞİM ŞOKU: Güvercin yönlendirme sonrası sert faiz artışı piyasa güvenini sarstı (-11 puan kredibilite).';
      noteEn = 'COMMUNICATION SHOCK: Abrupt hike after Dovish guidance rattled markets (-11 pts credibility).';
    } else if (prevGuidance === 'hawkish' && rateDelta >= 0) {
      if (hasStateCtx && currRealExPost < -2.0) {
        breach = true;
        credDelta = -8;
        cdsPenalty = 45;
        expShift = 0.95;
        noteTr = 'SÖZ-EYLEM ÇELİŞKİSİ: Şahin söyleme rağmen derin negatif reel faiz (' + currRealExPost.toFixed(1) + 'p) sürdürüldü; kredibilite -8 puan düştü.';
        noteEn = 'WORD-DEED CONTRADICTION: Deeply negative real rate (' + currRealExPost.toFixed(1) + 'pp) persisted under Hawkish rhetoric; credibility -8 pts.';
      } else if (hasStateCtx && prevInf >= 8.0 && (inflationRising || currRealExPost < 1.0)) {
        credDelta = -2;
        expShift = 0.25;
      } else {
        credDelta = (hasStateCtx && prevInf >= 8.0) ? 1 : 4;
        expShift = -0.65 * (cred / 100);
        noteTr = 'KREDİBİLİTE KAZANIMI: Şahin sözlü yönlendirme ile uyumlu politika enflasyon beklentilerini çıpaladı (+4 puan).';
        noteEn = 'CREDIBILITY GAIN: Policy matched Hawkish guidance, anchoring inflation expectations (+4 pts).';
      }
    } else if (guidance === 'hawkish') {
      expShift = -0.45 * (cred / 100);
      noteTr = 'Şahin sözlü yönlendirme beklentiler kanalını aşağı çekiyor.';
      noteEn = 'Hawkish forward guidance is anchoring inflation expectations downward.';
    } else if (guidance === 'dovish') {
      expShift = 0.42 * (1.15 - cred / 100);
      noteTr = 'Güvercin sözlü yönlendirme kredi iştahını desteklerken beklentileri hafif yukarı itiyor.';
      noteEn = 'Dovish forward guidance supports credit appetite while nudging expectations upward.';
    }

    return {
      breach: breach,
      nextCredibility: Math.round(clamp(cred + credDelta, 10, 98)),
      credDelta: credDelta,
      cdsPenalty: cdsPenalty,
      expShift: roundTo(expShift, 2),
      noteTr: noteTr,
      noteEn: noteEn
    };
  }

  // Part 3: Monetary-Fiscal Coordination Detector (aligned / friction / fiscal_dominance)
  function computePolicyCoordination(state, policy, initialPolicy) {
    var st = state || {};
    var pol = sanitizePolicy(policy || {});
    var initPol = initialPolicy || {};
    var piT = Number(st.inflation || 0) <= 8.0 ? 2.0 : 5.0;
    var rStar = st.isReserveCurrency ? 0.75 : 2.0;
    var effRate = isFinite(Number(st.effectiveRate)) ? Number(st.effectiveRate) : Number(pol.policyRate || st.policyRate || 0);
    var expInf = isFinite(Number(st.expectedInflation)) ? Number(st.expectedInflation) : Number(st.inflation || 0);
    var dRate = Number(pol.policyRate || 0) - Number(initPol.policyRate !== undefined ? initPol.policyRate : (st.policyRate || pol.policyRate || 0));
    var monetaryStance = roundTo((effRate - expInf) - rStar, 1);
    var baseGov = isFinite(Number(initPol.govSpending)) ? Number(initPol.govSpending) : 25.5;
    var fiscalStance = roundTo(Number(pol.govSpending || baseGov) - baseGov, 1);
    var primaryDeficit = -Number(st.primaryBalance !== undefined ? st.primaryBalance : 0);

    var status = 'aligned';
    if ((fiscalStance >= 4.5 || primaryDeficit >= 3.5) && (monetaryStance < 0 || (Number(st.debtGdp || 0) >= 70 && dRate <= 0 && Number(st.inflation || 0) > piT + 2.0))) {
      status = 'fiscal_dominance';
    } else if ((fiscalStance >= 2.0 && (monetaryStance >= 1.0 || dRate >= 2.0)) || (monetaryStance <= -1.0 && fiscalStance <= -1.5)) {
      status = 'friction';
    } else if (fiscalStance >= 5.0 && Number(st.inflation || 0) > piT + 3.0) {
      status = 'fiscal_dominance';
    }

    var score = Math.round(clamp(100 - Math.abs(monetaryStance * 4.5 + fiscalStance * 6.5) - (status === 'fiscal_dominance' ? 32 : (status === 'friction' ? 16 : 0)), 0, 100));
    var descTr = status === 'fiscal_dominance'
      ? 'Mali baskınlık riski: yüksek kamu harcaması/açığı, para politikasının dezenflasyon gücünü zayıflatıyor ve risk primini besliyor.'
      : (status === 'friction'
        ? 'Politika bileşiminde sürtünme var: para politikası fren yaparken maliye gaza basıyor; reel faiz maliyeti artıyor.'
        : 'Para ve maliye politikaları uyumlu ilerliyor; aktarım kanalı ve beklenti çıpası korunuyor.');
    var descEn = status === 'fiscal_dominance'
      ? 'Fiscal dominance risk: elevated public spending/deficits overwhelm monetary disinflation and lift sovereign CDS.'
      : (status === 'friction'
        ? 'Policy mix friction: monetary tightening clashes with fiscal stimulus, raising real-rate costs.'
        : 'Monetary and fiscal stances are aligned; transmission and expectation anchoring remain intact.');

    return {
      status: status,
      score: score,
      monetaryStance: monetaryStance,
      fiscalStance: fiscalStance,
      descTr: descTr,
      descEn: descEn
    };
  }

  // Policy Transmission Lag Estimator (1Q / 2Q / 4Q channels + Part 3 T & T+1 Lag Queue)
  function computeTransmissionLags(prevPolicy, currPolicy, stateOrNextState, equations) {
    var cp = currPolicy || {};
    var pp = prevPolicy || cp;
    var dRate = Number(cp.policyRate || 0) - Number(pp.policyRate !== undefined ? pp.policyRate : (cp.policyRate || 0));
    var dSpend = Number(cp.govSpending || 0) - Number(pp.govSpending !== undefined ? pp.govSpending : (cp.govSpending || 0));
    var dLtv = Number(cp.ltvLimit || 0) - Number(pp.ltvLimit !== undefined ? pp.ltvLimit : (cp.ltvLimit || 0));
    var st = stateOrNextState || {};
    var rStar = st.isReserveCurrency ? 0.75 : 2.0;
    var rLag1 = isFinite(Number(st.lagRealRate1)) ? Number(st.lagRealRate1) : 0;
    var rLag2 = isFinite(Number(st.lagRealRate2)) ? Number(st.lagRealRate2) : 0;
    var rT = (equations && isFinite(Number(equations.realRate))) ? Number(equations.realRate) : rLag1;
    var qTImpulse = 0.45 * (rLag1 - rStar) + 0.30 * (rLag2 - rStar);
    var qT1Impulse = 0.45 * (rT - rStar) + 0.30 * (rLag1 - rStar);
    var qTCreditGap = roundTo(-0.16 * qTImpulse, 2);
    var qTInflation = roundTo(-0.18 * qTImpulse, 2);
    var qT1CreditGap = roundTo(-0.16 * qT1Impulse, 2);
    var qT1Inflation = roundTo(-0.18 * qT1Impulse, 2);
    var depth = (Math.abs(qTInflation) > 0.01 ? 1 : 0) + (Math.abs(qT1Inflation) > 0.01 ? 1 : 0);
    return {
      q1FxCds: roundTo(-dRate * 0.42 + dSpend * 0.18, 2),
      q2CreditGap: roundTo(-dRate * 0.24 + dSpend * 0.28 + dLtv * 0.03, 2),
      q4CoreCpi: roundTo(-dRate * 0.31 + dSpend * 0.16 + dLtv * 0.015, 2),
      queue: {
        rT: roundTo(rT, 2),
        rLag1: roundTo(rLag1, 2),
        rLag2: roundTo(rLag2, 2),
        qTCreditGap: qTCreditGap,
        qTInflation: qTInflation,
        qT1CreditGap: qT1CreditGap,
        qT1Inflation: qT1Inflation,
        depth: Math.max(1, depth)
      }
    };
  }

  /**
   * Deterministic Quarterly Macroeconomic Transition (Eq. 7-13 + Credibility/Forward Guidance)
   */
  function stepMacro(prevState, policy, institutional, shockEffect, householdSummary, prevGuidance) {
    var s = sanitizeState(prevState);
    var p = sanitizePolicy(policy);
    var inst = institutional || { cbIndependence: 65, fiscalCredibility: 65, ruleOfLaw: 65 };
    var sh = shockEffect || { inflationShock: 0, growthShock: 0, fxShockPct: 0, cdsShock: 0, reserveShock: 0, budgetShock: 0 };

    var corridorTightening = ((p.corridorUpper || 3.0) - 3.0) * 0.92 + ((p.corridorLower || -3.0) + 3.0) * 0.55;
    var effectiveRate = clamp(p.policyRate + corridorTightening, 0.0, 75.0);
    var prevEffRate = isFinite(Number(s.effectiveRate)) ? Number(s.effectiveRate) : s.policyRate;
    var fgCtx = Object.assign({}, s, { _currEffectiveRate: effectiveRate });
    var fg = evaluateForwardGuidance(prevGuidance || 'neutral', prevEffRate, p, s.credibility, fgCtx);
    var cbCred = clamp((inst.cbIndependence * 0.55 + fg.nextCredibility * 0.45) / 100, 0.12, 0.98);
    var fiscCred = clamp(inst.fiscalCredibility / 100, 0.15, 0.98);
    var lawCred = clamp(inst.ruleOfLaw / 100, 0.15, 0.98);

    // v1.1.0: Agent Trust Index, Expectation Regimes & 2nd-Mandate Strategic Priority
    var prevTrust = clamp(s.trustIndex !== undefined ? s.trustIndex : s.credibility, 5, 98);
    var curQuarter = (inst && typeof inst.currentQuarter === 'number') ? inst.currentQuarter : 1;
    var mandatePriority = (inst && inst.mandatePriority) ? String(inst.mandatePriority) : null;

    // Eq. (11) Taylor Rule, Expectation Regimes (Rational vs. Mixed vs. Adaptive) & Real Rate (v2.1.6 E4 SSOT)
    var initRefTop = (inst && inst.initialState) ? inst.initialState : s;
    var piTarget = (inst && isFinite(Number(inst.piTarget)))
      ? Number(inst.piTarget)
      : ((Number(initRefTop.inflation || s.inflation || 0) <= 8.0) ? 2.0 : 5.0);
    var prevRegime = prevTrust >= 68 ? 'rational' : (prevTrust >= 45 ? 'mixed' : 'adaptive');
    var adaptiveWeight;
    if (prevRegime === 'rational') {
      adaptiveWeight = clamp(0.86 - 0.14 * ((prevTrust - 68) / 30), 0.70, 0.86);
    } else if (prevRegime === 'mixed') {
      adaptiveWeight = clamp(0.92 - 0.06 * ((prevTrust - 45) / 23), 0.86, 0.92);
    } else {
      adaptiveWeight = clamp(0.955 + 0.03 * ((45 - prevTrust) / 40), 0.955, 0.985);
    }
    var expectedInflation = clamp(adaptiveWeight * s.inflation + (1 - adaptiveWeight) * piTarget + fg.expShift, -3.0, 130.0);
    var realRate = effectiveRate - expectedInflation;
    var rStar = (inst && isFinite(Number(inst.rStar))) ? Number(inst.rStar) : ((inst && inst.isReserveCurrency) ? 0.75 : 2.0);
    var taylorRate = clamp(rStar + s.inflation + 0.5 * (s.inflation - piTarget) + 0.5 * s.outputGap, 0.25, 70.0);
    var taylorGap = effectiveRate - taylorRate;

    // Asymmetric Trust Hysteresis + 2nd Mandate Strategic Priority Compliance
    var trustDelta = 0;
    var mandateBreach = false;
    var mandateNoteTr = '';
    var mandateNoteEn = '';
    var piExcess = Math.max(0, s.inflation - piTarget);
    var infWorsening = Number(s.prevInflationDelta || 0) > 0.25;
    if (fg.breach) {
      trustDelta += Math.min(-6, fg.credDelta || -12);
    } else if (realRate < -3.0 && s.inflation > 8.0) {
      trustDelta -= 8;
    } else if (s.inflation >= 8.0 && (piExcess >= 3.0) && (infWorsening || realRate < 1.5)) {
      trustDelta -= Math.min(10, Math.round(2 + (piExcess - 3.0) * 0.85));
    } else if (s.inflation >= 6.0 && piExcess >= 3.0 && infWorsening) {
      trustDelta -= 3;
    } else if (realRate >= 0 && !fg.breach) {
      if (s.inflation >= 10.0 && piExcess >= 5.0 && !infWorsening) {
        trustDelta += (s.inflation >= 18.0 && Number(s.prevInflationDelta || 0) <= -1.0) ? 3 : 1; // credible disinflation rebuilds trust up to E7 ceiling
      } else if (s.inflation >= 6.5 && piExcess >= 3.0) {
        trustDelta += 0; // no free trust ceiling climb while inflation far above target
      } else {
        trustDelta += 3;
      }
    }
    if (mandatePriority && curQuarter >= 9) {
      if (mandatePriority === 'price_stability') {
        var initG = (inst && isFinite(Number(inst.initialGovSpending))) ? Number(inst.initialGovSpending) : 27.0;
        var gBreachFloor = Math.max(29.5, initG + 2.5);
        if (p.govSpending > gBreachFloor || (realRate < -1.0 && s.inflation > 6.0) || (p.guidance === 'dovish' && (s.inflation > 8.0 || p.govSpending > gBreachFloor - 1.5))) {
          mandateBreach = true;
          var mSev = clamp((p.govSpending - gBreachFloor) / 4.0 + Math.max(0, s.inflation - 6.0) / 10.0, 0.35, 1.0);
          trustDelta -= Math.round(6 + 8 * mSev);
          mandateNoteTr = 'HEDEF SAPMASI (Seçim Ekonomisi Riski): 2. Dönem için Fiyat İstikrarı ilan edilmesine rağmen genişlemeci/enflasyonist politika uygulandı (-14 güven).';
          mandateNoteEn = 'MANDATE BREACH (Election-Cycle Risk): Price Stability was declared for Term 2, yet expansionary/inflationary levers were used (-14 trust).';
        } else if (realRate >= 0.5 && p.govSpending <= gBreachFloor - 1.5) {
          trustDelta += 2;
        }
      } else if (mandatePriority === 'growth_jobs') {
        if (realRate > 8.5 && p.govSpending < 22.0 && s.unemployment > 8.5 && s.inflation < 12.0) {
          mandateBreach = true;
          trustDelta -= 10;
          mandateNoteTr = 'HEDEF SAPMASI: 2. Dönem İstihdam ve Büyüme önceliğine rağmen aşırı sıkılaşma uygulandı (-10 güven).';
          mandateNoteEn = 'MANDATE BREACH: Overkill austerity applied despite declaring Employment & Growth priority for Term 2 (-10 trust).';
        } else if (p.taxWedge <= 32 && p.govSpending >= 24.5) {
          trustDelta += 2;
        }
      } else if (mandatePriority === 'balanced_welfare') {
        if (p.taxWedge > 40 || (p.govSpending < 20.0 && s.unemployment > 9.5) || (realRate < -3.0 && s.inflation > 12.0)) {
          mandateBreach = true;
          trustDelta -= 10;
          mandateNoteTr = 'HEDEF SAPMASI: Dengeli Sosyal Refah hedefine aykırı yüksek vergi yükü veya enflasyonist dengesizlik (-10 güven).';
          mandateNoteEn = 'MANDATE BREACH: Excessive tax burden or inflationary imbalance contradicted Balanced Social Welfare mandate (-10 trust).';
        } else if (p.taxWedge <= 34 && realRate >= 0) {
          trustDelta += 2;
        }
      }
    }
    // Cap positive recovery at +4/quarter (asymmetric hysteresis: fast loss, slow rebuild)
    if (trustDelta > 4) trustDelta = 4;
    var nextTrustIndex = Math.round(clamp(prevTrust + trustDelta, 5, 98));
    // v1.8.0-rc (E7): Prevent unrealistic 93-pt Trust vs. Credibility chasm (max 18-pt spread)
    if (fg.nextCredibility - nextTrustIndex > 18) {
      fg.nextCredibility = Math.round(clamp(nextTrustIndex + 18, 10, 98));
    } else if (nextTrustIndex - fg.nextCredibility > 18) {
      nextTrustIndex = Math.round(clamp(fg.nextCredibility + 18, 5, 98));
    }
    var nextExpectationRegime = nextTrustIndex >= 68 ? 'rational' : (nextTrustIndex >= 45 ? 'mixed' : 'adaptive');
    var transmissionBroken = nextTrustIndex < 45;

    // 2nd Mandate Structural Dividend (Q1-Q8 disciplined seeds bear fruit in Q9-Q16)
    var nextStructuralMemory = s.structuralMemory || 0;
    if (realRate >= 0 && !fg.breach && !mandateBreach && nextTrustIndex >= 58) {
      nextStructuralMemory = roundTo(clamp(nextStructuralMemory + 0.25, 0, 2.0), 2);
    } else if (fg.breach || mandateBreach || realRate < -3.0) {
      nextStructuralMemory = roundTo(clamp(nextStructuralMemory - 0.35, 0, 2.0), 2);
    }
    var structuralDividend = (curQuarter >= 9) ? roundTo(nextStructuralMemory * (nextTrustIndex / 100), 2) : 0;

    // Eq. (12) Credit Multiplier
    var cRatio = 0.18, eRes = 0.03;
    var rrrDec = clamp(p.tlReserveReq / 100.0, 0.01, 0.40);
    var creditMultiplier = roundTo((1 + cRatio) / (cRatio + rrrDec + eRes), 2);

    var initPolRef = (inst && inst.initialPolicy) ? inst.initialPolicy : null;
    var baseLtv = (initPolRef && isFinite(Number(initPolRef.ltvLimit))) ? Number(initPolRef.ltvLimit) : ((inst && inst.isReserveCurrency) ? 80 : 70);
    var baseDsti = (initPolRef && isFinite(Number(initPolRef.dstiLimit))) ? Number(initPolRef.dstiLimit) : 42;
    var baseRrr = (initPolRef && isFinite(Number(initPolRef.tlReserveReq))) ? Number(initPolRef.tlReserveReq) : ((inst && inst.isReserveCurrency) ? 4 : 12);
    var baseRq = (initPolRef && isFinite(Number(initPolRef.rediscountQuota))) ? Number(initPolRef.rediscountQuota) : ((inst && inst.isReserveCurrency) ? 6.0 : 4.0);
    var ltvFactor = (p.ltvLimit - baseLtv) / 22;
    var dstiFactor = (p.dstiLimit - baseDsti) / 20;
    var rrDrag = (p.tlReserveReq - baseRrr) / 10;
    var rqVal = isFinite(Number(p.rediscountQuota)) ? clamp(Number(p.rediscountQuota), 0.0, 20.0) : baseRq;
    var rediscountBoost = (rqVal - baseRq) / 6.0;
    var bondOp = isFinite(Number(p.bondOperation)) ? clamp(Number(p.bondOperation), -15.0, 15.0) : 0.0;
    var bondLiquidityImpulse = bondOp * 0.11;
    var bondDemandImpulse = bondOp * 0.065;
    var bankCreditCrunch = Math.max(0, Number(s.npl || 0) - 7.5) * 0.18 + Math.max(0, 11.5 - Number(s.car || 15)) * 0.36;
    var creditImpulse = clamp(0.84 * ltvFactor + 0.68 * dstiFactor - 1.38 * rrDrag + 0.95 * rediscountBoost + bondLiquidityImpulse - bankCreditCrunch, -4.5, 3.5);
    if (transmissionBroken && creditImpulse > 0) creditImpulse *= 0.45; // Broken transmission weakens credit easing

    // v1.8.2 (E4) + v1.8.3 (K3): Country-specific structural fiscal anchor with smooth high-inflation dampening
    var initGovAnchor = (inst && isFinite(Number(inst.initialGovSpending))) ? Number(inst.initialGovSpending) : 25.5;
    var highInfFiscalW = 1.0 / (1.0 + Math.exp(-(s.inflation - 18.0) / 3.0));
    var fiscalSlope = 0.24 - 0.08 * highInfFiscalW;
    var fiscalImpulse = (p.govSpending - initGovAnchor) * fiscalSlope;
    var baseCorpTax = (inst && isFinite(Number(inst.initialCorpTaxRate))) ? Number(inst.initialCorpTaxRate) : ((initPolRef && isFinite(Number(initPolRef.corpTaxRate))) ? Number(initPolRef.corpTaxRate) : 22.0);
    var baseTaxWedge = (inst && isFinite(Number(inst.initialTaxWedge))) ? Number(inst.initialTaxWedge) : ((initPolRef && isFinite(Number(initPolRef.taxWedge))) ? Number(initPolRef.taxWedge) : 30.0);
    var corpTaxDrag = (p.corpTaxRate - baseCorpTax) * 0.115;
    var taxWedgeDrag = (p.taxWedge - baseTaxWedge) * 0.045;
    var baseExcise = (inst && isFinite(Number(inst.initialExciseTaxRate))) ? Number(inst.initialExciseTaxRate) : ((initPolRef && isFinite(Number(initPolRef.exciseTaxRate))) ? Number(initPolRef.exciseTaxRate) : 18.0);
    var baseWealth = (inst && isFinite(Number(inst.initialWealthTaxRate))) ? Number(inst.initialWealthTaxRate) : ((initPolRef && isFinite(Number(initPolRef.wealthTaxRate))) ? Number(initPolRef.wealthTaxRate) : 15.0);
    var baseFxDepTax = (inst && isFinite(Number(inst.initialFxDepositTaxRate))) ? Number(inst.initialFxDepositTaxRate) : ((initPolRef && isFinite(Number(initPolRef.fxDepositTaxRate))) ? Number(initPolRef.fxDepositTaxRate) : 5.0);
    var dExcise = p.exciseTaxRate - baseExcise;
    var dWealth = p.wealthTaxRate - baseWealth;
    var dFxDepTax = p.fxDepositTaxRate - baseFxDepTax;
    var exciseDrag = dExcise * 0.055;
    var wealthInvDrag = dWealth * 0.065 + Math.pow(Math.max(0, p.wealthTaxRate - 30.0), 1.25) * 0.055;
    var capitalFlowFriction = roundTo(clamp(Math.max(0, p.fxDepositTaxRate - 15.0) * 0.018 + Math.max(0, p.wealthTaxRate - 30.0) * 0.012, 0.0, 1.0), 3);
    // v1.8.1 (E2) + v1.8.3 (K3): Smooth continuous HANK stress & macro-prudential credit-consumption channel
    var hhStressDrag = (householdSummary && isFinite(Number(householdSummary.avgStress)))
      ? -((Number(householdSummary.avgStress) - 24.0) / 42.0) * 2.15 : 0;
    var hhCreditLift = 0.22 * dstiFactor + 0.18 * ltvFactor;
    var hhMod = householdSummary
      ? clamp((householdSummary.avgConsumptionIdx - 1.0) * 2.4 + hhStressDrag + hhCreditLift, -4.5, 1.8)
      : clamp(hhCreditLift, -1.5, 1.5);

    // 2-Quarter Monetary Transmission Lag Pipeline (Friedman Lags: 25% in t, 45% in t+1, 30% in t+2)
    var laggedRealRate = 0.25 * realRate + 0.45 * s.lagRealRate1 + 0.30 * s.lagRealRate2;

    // Foreign Trade Policy Levers (v1.8.1 K2: Tariffs raise imported input costs and contract real domestic demand)
    var tariffRate = (p.tariffRate !== undefined && isFinite(Number(p.tariffRate))) ? clamp(Number(p.tariffRate), 0.0, 35.0) : 6.0;
    var exportSubsidy = (p.exportSubsidy !== undefined && isFinite(Number(p.exportSubsidy))) ? clamp(Number(p.exportSubsidy), 0.0, 15.0) : 2.0;
    var dTariff = tariffRate - 6.0;
    var dSub = exportSubsidy - 2.0;
    var retaliationDrag = Math.max(0, (s.lagTariff1 || tariffRate) - 10.0) * 0.16;
    var tariffDemandDrag = -0.16 * Math.max(0, dTariff) + 0.05 * Math.max(0, -dTariff) - retaliationDrag * 0.85;
    var tradePolicyImpulse = 0.04 * dTariff - retaliationDrag * 0.85 + 0.18 * dSub;

    // Eq. (7) IS Curve (v1.8.1 K2/E2: empirical NK real-rate elasticity -0.24, tariff contraction & hyperinflation crowding-out)
    var trustCrisisDrag = transmissionBroken ? -((45 - nextTrustIndex) * 0.105) : 0;
    var activeDisinf = (realRate >= 0 && Number(s.prevInflationDelta || 0) <= 0.1);
    var inflMacroDrag = Math.min(2.1, Math.max(0, s.inflation - 15.0) * (activeDisinf ? 0.024 : 0.055)) + Math.min(1.4, Math.max(0, s.cds - 650) / 560.0);
    var effFiscalImpulse = fiscalImpulse * (s.inflation > 18.0 || s.cds > 700 ? 0.48 : 1.0);
    var nextOutputGap = clamp(0.56 * s.outputGap - 0.16 * (laggedRealRate - rStar) + effFiscalImpulse + 0.46 * creditImpulse + bondDemandImpulse - corpTaxDrag - exciseDrag - wealthInvDrag + hhMod + trustCrisisDrag - inflMacroDrag + tariffDemandDrag * 0.45 + 0.16 * dSub * 0.24 + structuralDividend * 0.22 + (sh.growthShock || 0), -11.0, 9.0);
    var fiscalCredBoost = (s.debtGdp > 75 && p.govSpending <= (inst && isFinite(Number(inst.initialGovSpending)) ? Number(inst.initialGovSpending) - 0.5 : 26.5) && realRate >= 0) ? 0.32 : 0;
    var potentialGrowth = 2.3 + 1.3 * lawCred - 0.012 * Math.max(0, s.debtGdp - 80) + structuralDividend * 0.38 + fiscalCredBoost;
    var nextGdpGrowth = clamp(potentialGrowth + 0.62 * (nextOutputGap - 0.35 * s.outputGap) + trustCrisisDrag * 0.65 - inflMacroDrag * 0.32 - 0.28 * taxWedgeDrag + (sh.growthShock || 0) * 0.55, -12.0, 11.0);
    var nextGdp = s.gdp * (1 + (nextGdpGrowth / 100) / 4);

    // Eq. (10) UIP & Sovereign CDS (v1.6.4 calibrated: acute reserve stress, recession/deflation premium & realistic floor)
    var debtPressure = Math.max(0, s.debtGdp - 60) * 1.65;
    var deficitPressure = Math.max(0, -s.budgetBalance - 3.0) * 16.0;
    var reserveBuffer = Math.max(0, 6.0 - s.reserveMonths) * 20.0 + Math.max(0, 3.0 - s.reserveMonths) * 65.0;
    var recessionRiskPen = Math.max(0, s.unemployment - 10.0) * 14.0 + Math.max(0, -s.outputGap - 3.0) * 12.0 + Math.max(0, 1.0 - s.inflation) * 18.0;
    var credRelief = (cbCred + fiscCred) * 52.0 + structuralDividend * 14.0;
    var mandateCdsPen = mandateBreach ? 38 : 0;
    var minCdsFloor = clamp(Math.round(92 - (cbCred + fiscCred + lawCred) * 20 - structuralDividend * 8), 25, 95);
    // v1.8.0-rc (E5 + E1): Burning FX reserves raises CDS risk premium instead of lowering it
    var isReserveCcyStep = !!(inst && inst.isReserveCurrency);
    var effDebtPressure = isReserveCcyStep ? (debtPressure * 0.24) : debtPressure;
    var fxBurnAmt = p.fxIntervention < 0 ? Math.abs(p.fxIntervention) : 0;
    var fxBurnScale = isReserveCcyStep ? 0.12 : 1.0;
    var fxBurnCdsPen = fxBurnAmt > 0 ? fxBurnScale * (fxBurnAmt * 22.0 * (1 + Math.max(0, 6.0 - s.reserveMonths) * 0.30) + (realRate < 0 ? fxBurnAmt * 10.0 : 0)) : 0;
    var effReserveBuffer = isReserveCcyStep ? (reserveBuffer * 0.15) : reserveBuffer;
    var effDeficitPressure = isReserveCcyStep ? (deficitPressure * 0.35) : deficitPressure;
    var effInflCds = Math.max(0, s.inflation - 6) * (isReserveCcyStep ? 2.6 : 5.8);
    var tariffCdsPen = Math.max(0, dTariff) * 3.5 + retaliationDrag * 22.0;
    var fiscalTaxCdsPen = Math.max(0, p.wealthTaxRate - 28.0) * 4.5 + Math.max(0, p.fxDepositTaxRate - 18.0) * 3.8;
    var targetCds = clamp(95 + effDebtPressure + effDeficitPressure + effReserveBuffer + recessionRiskPen + effInflCds + tariffCdsPen + fiscalTaxCdsPen - credRelief + (sh.cdsShock || 0) + fg.cdsPenalty + mandateCdsPen + fxBurnCdsPen, minCdsFloor, 2200);
    var nextCds = 0.65 * s.cds + 0.35 * targetCds + (sh.cdsShock || 0) * 0.45 + fg.cdsPenalty * 0.5 + mandateCdsPen * 0.5 + fxBurnCdsPen * 0.70;
    if (realRate < -4.0) nextCds += Math.abs(realRate + 4.0) * 6.5;
    if (taylorGap > 2.0 && taylorGap <= 14.0 && s.unemployment < 11.5) {
      nextCds -= Math.min(20, (Math.min(taylorGap, 10.0) - 2.0) * 2.4);
    }
    nextCds = clamp(nextCds, minCdsFloor, 2200);
    // v1.8.3 (K5): Sovereign CDS & FX-burn trust erosion with E7 |Trust - Cred| <= 18 re-alignment
    var cdsStressDrag = nextCds > 250 ? Math.min(8.0, (nextCds - 250) / 110) : 0;
    var fxBurnTrustDrag = (p.fxIntervention < -3.0) ? Math.min(5.5, (-p.fxIntervention - 3.0) * 0.65) : 0;
    var externalRiskTrustDrag = roundTo(cdsStressDrag + fxBurnTrustDrag, 2);
    if (externalRiskTrustDrag > 0) {
      trustDelta = roundTo(trustDelta - externalRiskTrustDrag, 2);
      nextTrustIndex = Math.round(clamp(nextTrustIndex - externalRiskTrustDrag, 5, 98));
      if (fg.nextCredibility - nextTrustIndex > 18) {
        fg.nextCredibility = Math.round(clamp(nextTrustIndex + 18, 10, 98));
      } else if (nextTrustIndex - fg.nextCredibility > 18) {
        nextTrustIndex = Math.round(clamp(fg.nextCredibility + 18, 5, 98));
      }
      nextExpectationRegime = nextTrustIndex >= 68 ? 'rational' : (nextTrustIndex >= 45 ? 'mixed' : 'adaptive');
      transmissionBroken = nextTrustIndex < 45;
    }

    var fxIntUipCoef = (p.fxIntervention < 0 && realRate < 0) ? 0.10 : 0.30;
    var uipInfAnchor = isReserveCcyStep ? Math.max(2.0, Number(initRefTop.inflation || piTarget)) : 2.5;
    var uipRateAnchor = isReserveCcyStep ? Math.max(0.5, Number(initRefTop.policyRate || (piTarget + rStar))) : 4.0;
    var uipExpInf = 0.55 * expectedInflation + 0.45 * s.inflation;
    var fxStopajUipAdj = (isReserveCcyStep ? 0.15 : 1.0) * (-clamp(dFxDepTax, -10.0, 14.0) * 0.09 + Math.max(0, p.fxDepositTaxRate - 22.0) * 0.08);
    var uipDep = ((uipExpInf - uipInfAnchor) / 4.0) * 0.52 - ((effectiveRate - uipRateAnchor) / 4.0) * 0.40 - rrDrag * 0.28 + ((nextCds - s.cds) / 100.0) * (isReserveCcyStep ? 0.85 : 1.7) + p.fxIntervention * fxIntUipCoef + bondOp * 0.13 + fxStopajUipAdj + (sh.fxShockPct || 0);
    uipDep = clamp(uipDep, -8.5, 26.0);
    var nextFxRate = s.fxRate * (1 + uipDep / 100.0);
    var nextReer = clamp(s.reer * (1 + ((s.inflation - uipInfAnchor) / 400.0) - (uipDep / 100.0)), 48.0, 150.0);

    var capitalFlow = clamp(0.16 * realRate - (nextCds - 200) / 290 + 1.6 * lawCred + structuralDividend * 0.35 - Math.max(0, p.wealthTaxRate - 28.0) * 0.12 - capitalFlowFriction * 3.5 - (sh.cdsShock || 0) / 95, -12.0, 12.0);
    var initFxResVal = Number(initRefTop.fxReserves || s.fxReserves || 100.0);
    var resFloor = isReserveCcyStep ? Math.max(40.0, initFxResVal * 0.35) : 3.0;
    var nextFxReserves = clamp(s.fxReserves + (isReserveCcyStep ? p.fxIntervention * 0.35 : p.fxIntervention) + capitalFlow * 0.8 + s.currentAccount * (isReserveCcyStep ? 0.15 : 0.42) + (sh.reserveShock || 0), resFloor, 5000.0);
    var monthlyImports = isReserveCcyStep ? Math.max(4.0, (s.gdp * 0.08) / 12.0) : Math.max(4.0, (s.gdp * 0.24) / 12.0);
    var nextReserveMonths = isReserveCcyStep ? clamp(nextFxReserves / monthlyImports, 5.0, 24.0) : clamp(nextFxReserves / monthlyImports, 0.2, 24.0);

    // Eq. (9) Dynamic Phillips Curve
    var fxPassThrough = Math.max(-1.8, uipDep) * (0.26 + 0.14 * (1 - cbCred));
    var demandPull = 0.32 * nextOutputGap;
    var tariffCostPush = Math.max(0, dTariff) * 0.14 - Math.max(0, -dTariff) * 0.05;
    var exciseCostPush = dExcise * 0.19;
    var costPush = 0.045 * (p.taxWedge - baseTaxWedge) + 0.035 * (p.corpTaxRate - baseCorpTax) + tariffCostPush + exciseCostPush;
    var rawBrake = -0.18 * clamp(laggedRealRate - rStar, -8, 16) * (0.60 + 0.40 * cbCred);
    var lowInfTaper = (rawBrake < 0) ? clamp((s.inflation - (piTarget - 0.5)) / 3.5, 0.28, 1.0) : 1.0;
    var monetaryBrake = rawBrake * lowInfTaper;
    var rawNextInf = expectedInflation + demandPull + fxPassThrough + costPush + monetaryBrake + bondOp * 0.045 - structuralDividend * 0.25 + (sh.inflationShock || 0);
    if (rawNextInf < s.inflation && !(sh.inflationShock < -2.0)) {
      var drop = s.inflation - rawNextInf;
      if (s.inflation >= 12.0) {
        if (drop > 2.2) rawNextInf = s.inflation - (2.2 + (drop - 2.2) * 0.28);
      } else if (s.inflation >= 5.0) {
        rawNextInf = s.inflation - drop * 0.50;
      } else if (s.inflation >= 2.0) {
        rawNextInf = s.inflation - drop * 0.38;
      } else {
        rawNextInf = s.inflation - drop * (nextGdpGrowth > 0 ? 0.14 : 0.28);
      }
    }
    var deflationFloor = (nextGdpGrowth > 0.5)
      ? 0.2
      : clamp(-1.2 - (1 - cbCred) * 3.2 - Math.max(0, -nextOutputGap - 2.5) * 0.42, -6.5, -1.0);
    var nextInflation = clamp(rawNextInf, deflationFloor, 130.0);
    // v1.8.1 (E7): Hard inflation-consistency trust ceiling — trust cannot stay >=90 under >=8% inflation
    if (nextInflation >= 8.0) {
      var inflTrustCeil = clamp(85.0 - (nextInflation - 8.0) * 1.4, 10.0, 85.0);
      if (nextTrustIndex > inflTrustCeil) nextTrustIndex = roundTo(inflTrustCeil, 1);
    }

    // v1.1.0 Calibrated Okun's Law + NAIRU Labor Market Clearing + SME Credit Hiring Channel
    var baseNairu = (inst && isFinite(Number(inst.nairu))) ? Number(inst.nairu) : (isFinite(Number(initRefTop.unemployment)) ? clamp(Number(initRefTop.unemployment), 2.5, 9.0) : 6.0);
    var initTwN = (inst && isFinite(Number(inst.initialTaxWedge))) ? Number(inst.initialTaxWedge) : p.taxWedge;
    var initCtN = (inst && isFinite(Number(inst.initialCorpTaxRate))) ? Number(inst.initialCorpTaxRate) : p.corpTaxRate;
    var nairu = clamp(baseNairu + 0.08 * (p.taxWedge - initTwN) + 0.05 * (p.corpTaxRate - initCtN), 2.2, 11.5);
    var okunDelta = -0.22 * (nextGdpGrowth - potentialGrowth);
    var laborPull = (nextGdpGrowth > 1.0) ? (-0.18 * (s.unemployment - nairu)) : (-0.08 * (s.unemployment - nairu));
    var creditJobsBoost = (creditImpulse > 0 && nextGdpGrowth > 1.0) ? (-0.18 * creditImpulse) : 0;
    var structuralJobs = -0.18 * structuralDividend;
    var nextUnemployment = clamp(s.unemployment + okunDelta + laborPull + creditJobsBoost + structuralJobs, 1.8, 35.0);

    // Eq. (13) Fiscal & Debt Dynamics
    var tariffRevGdp = Math.min(18.0, tariffRate) * 0.09 - Math.max(0, tariffRate - 18.0) * 0.04;
    var exportSubsidyCostGdp = exportSubsidy * 0.11;
    // v1.8.3 (E4 + K3): Country-anchored differential primary balance & differential Laffer curve (fixes FR Q0->Q1 drift)
    var initRef = (inst && inst.initialState) ? inst.initialState : s;
    var initPB = isFinite(Number(initRef.primaryBalance)) ? Number(initRef.primaryBalance) : (Number(initRef.budgetBalance !== undefined ? initRef.budgetBalance : -3.0) + 1.5);
    var initTaxW = (inst && isFinite(Number(inst.initialTaxWedge))) ? Number(inst.initialTaxWedge) : p.taxWedge;
    var initCorpT = (inst && isFinite(Number(inst.initialCorpTaxRate))) ? Number(inst.initialCorpTaxRate) : p.corpTaxRate;
    var lafferWedgeDrag = (Math.pow(Math.max(0, p.taxWedge - 42.0), 1.35) - Math.pow(Math.max(0, initTaxW - 42.0), 1.35)) * 0.16;
    var lafferCorpDrag = (Math.pow(Math.max(0, p.corpTaxRate - 32.0), 1.35) - Math.pow(Math.max(0, initCorpT - 32.0), 1.35)) * 0.18;
    var lafferWealthDrag = (Math.pow(Math.max(0, p.wealthTaxRate - 32.0), 1.30) - Math.pow(Math.max(0, baseWealth - 32.0), 1.30)) * 0.10;
    var exciseRev = 0.14 * dExcise;
    var wealthRev = 0.12 * dWealth - lafferWealthDrag;
    var fxDepTaxRev = 0.055 * dFxDepTax;
    var dTaxRev = 0.22 * (p.taxWedge - initTaxW) + 0.19 * (p.corpTaxRate - initCorpT) + exciseRev + wealthRev + fxDepTaxRev - lafferWedgeDrag - lafferCorpDrag + 0.15 * nextOutputGap;
    var govSpendPassThrough = 0.68 - 0.10 * highInfFiscalW;
    var rqSubsidyCost = (rqVal - 4.0) * 0.035;
    var nextPrimaryBalance = clamp(initPB + dTaxRev - govSpendPassThrough * (p.govSpending - initGovAnchor) - (exportSubsidy - 2.0) * 0.11 - rqSubsidyCost + (tariffRevGdp - 0.54) + (sh.budgetShock || 0), -14.0, 10.0);
    var rawInterestBill = (s.debtGdp * Math.max(1.0, (effectiveRate * 0.45 + nextCds / 100.0))) / 100.0 * 0.22;
    var initInterestBill = (isFinite(Number(initRef.budgetBalance)) && isFinite(Number(initPB)))
      ? clamp(initPB - Number(initRef.budgetBalance), 0.3, 12.0) : rawInterestBill;
    var initDebtRef = Math.max(10.0, Number(initRef.debtGdp || s.debtGdp || 50.0));
    var initRateRef = Math.max(1.0, Number(initRef.policyRate || effectiveRate) * 0.45 + Number(initRef.cds || nextCds) / 100.0);
    var curRateRef = Math.max(1.0, effectiveRate * 0.45 + nextCds / 100.0);
    var interestBillGdp = clamp(initInterestBill * (s.debtGdp / initDebtRef) * (0.65 + 0.35 * (curRateRef / initRateRef)), 0.3, 14.0);
    var nextBudgetBalance = clamp(nextPrimaryBalance - interestBillGdp, -18.0, 10.0);

    var rDec = (effectiveRate * 0.45 + nextCds / 100.0 - nextInflation * 0.65) / 400.0;
    var gDec = nextGdpGrowth / 400.0;
    var nextDebtGdp = clamp(((1 + rDec) / (1 + gDec)) * s.debtGdp - nextPrimaryBalance / 4.0 + Math.max(0, uipDep) * 0.06, 6.0, 265.0);

    var nextTradeBalance = clamp(0.66 * s.tradeBalance + 0.34 * (s.tradeBalance + uipDep * 0.10 - 0.20 * nextOutputGap + tradePolicyImpulse + rediscountBoost * 0.88), -15.0, 15.0);
    var nextTermsOfTrade = clamp(s.termsOfTrade + (dTariff * 0.18 - retaliationDrag * 1.4 - uipDep * 0.12 + dSub * 0.10), 78.0, 128.0);
    var nextCA = clamp(0.68 * s.currentAccount + 0.32 * (s.currentAccount + uipDep * 0.11 - 0.22 * nextOutputGap - 0.12 * creditImpulse + tradePolicyImpulse * 0.9 + rediscountBoost * 0.98), -14.0, 14.0);

    var nextDepositRate = clamp(effectiveRate * 0.94 + p.tlReserveReq * 0.08 + nextCds / 450.0, 0.1, 75.0);
    var trustRiskWedge = transmissionBroken ? (45 - nextTrustIndex) * 0.22 : 0;
    var loanRate = nextDepositRate + 2.6 + nextCds / 220.0 + p.tlReserveReq * 0.06 + trustRiskWedge;
    // Broken Credit Transmission: when trust < 45 and CB cuts rates, commercial loan rates remain sticky
    if (transmissionBroken && p.policyRate < s.policyRate && s.commercialLoanRate) {
      loanRate = Math.max(loanRate, s.commercialLoanRate - 0.35);
    }
    var nextNim = clamp(loanRate - nextDepositRate - p.tlReserveReq * 0.04 - Math.max(0, s.npl - 4.0) * 0.14, 0.6, 11.0);
    // v1.8.1: Real loan-rate stress (eliminates nominal-rate illusion in high-inflation disinflation) + HANK default bridge
    var realLoanRate = loanRate - nextInflation;
    var hhDefRate = (householdSummary && isFinite(Number(householdSummary.defaultRate))) ? Number(householdSummary.defaultRate) : 0;
    // v1.8.2 (K3): Smooth logistic prudential shield (eliminates 94.92% binary dsti+ltv Sobol cliff while preserving E3 CAR-NPL)
    var sigFn = function (z) { return 1.0 / (1.0 + Math.exp(-z)); };
    var dstiPrud = sigFn(-(p.dstiLimit - 44.0) / 5.5);
    var ltvPrud = sigFn(-(p.ltvLimit - 72.0) / 9.0);
    var ratePrud = sigFn(realRate / 2.5);
    var cdsPrud = sigFn((1150.0 - nextCds) / 180.0);
    var shieldStrength = clamp((0.52 * dstiPrud + 0.48 * ltvPrud) * ratePrud * cdsPrud, 0.0, 1.0);
    var prudentialShield = 1.0 - 0.64 * shieldStrength; // continuous [0.36, 1.0]
    var crisisNplPush = (nextCds > 600 ? (nextCds - 600) / 480.0 : 0) * prudentialShield + (realLoanRate > 12.0 ? Math.tanh((realLoanRate - 12.0) / 28.0) * 0.85 * prudentialShield : 0);
    var hhDefaultPush = hhDefRate * 0.042 * prudentialShield;
    var disinfRelief = (s.inflation > 12.0 && nextInflation < s.inflation && realRate >= 0 && nextCds < 1150) ? 0.78 : 0;
    var rqMoralHazard = Math.max(0, rqVal - 10.0) * 0.025;
    var realRateStress = Math.tanh(Math.max(0, realRate - 5.0) / 22.0) * 0.52;
    var nplDrift = 0.14 * (nextUnemployment - s.unemployment) * (1.0 - 0.35 * shieldStrength) + realRateStress * prudentialShield + 0.022 * Math.max(0, p.dstiLimit - 42) + 0.015 * Math.max(0, p.ltvLimit - 72) + crisisNplPush + hhDefaultPush + rqMoralHazard - 0.08 * Math.max(0, nextGdpGrowth - 1.5) - 0.08 * rediscountBoost - disinfRelief;
    var nextNpl = clamp(s.npl + nplDrift, 0.6, 32.0);
    var effectiveCarNim = (nextCds > 350 || nextNpl > 6.0) ? Math.min(nextNim, 3.1) : Math.min(nextNim, 5.4);
    var recapCushion = (nextNpl > s.npl + 0.5) ? 0 : (1.22 * shieldStrength * sigFn((12.5 - s.car) / 1.5) * sigFn((1150.0 - nextCds) / 160.0));
    var netDepositRate = roundTo(clamp(nextDepositRate * (1.0 - p.fxDepositTaxRate / 100.0), 0.05, 75.0), 2);
    var netRealDepRate = roundTo(netDepositRate - expectedInflation, 2);
    var dRateJump = Math.max(0, effectiveRate - prevEffRate);
    var bondDurationYrs = clamp(3.2 + Math.max(0, s.debtGdp - 45.0) * 0.025 + Math.max(0, Number(p.bondOperation || 0)) * 0.08, 2.0, 6.5);
    var bondDurationRisk = roundTo(clamp(dRateJump * bondDurationYrs * 0.085, 0.0, 4.8), 2);
    var fxOpenShare = isReserveCcyStep ? 0.04 : clamp(0.08 + Number(s.dollarizationRate || 0.25) * 0.28 + Math.max(0, 6.0 - s.reserveMonths) * 0.015, 0.05, 0.35);
    var fxOpenPosition = roundTo(clamp(Math.max(0, uipDep) * fxOpenShare * 0.42, 0.0, 4.0), 2);
    var nplStockProvisionDrag = Math.max(0, nextNpl - 6.0) * (0.20 - 0.11 * shieldStrength);
    var nextCar = clamp(s.car + (effectiveCarNim - 2.4) * 0.11 + recapCushion - Math.max(0, nextNpl - s.npl) * (0.52 - 0.12 * shieldStrength) - nplStockProvisionDrag - bondDurationRisk - fxOpenPosition, 4.5, 22.0);
    var stopajDolEffect = (isReserveCcyStep ? 0.15 : 1.0) * (-clamp(dFxDepTax, -10.0, 15.0) * 0.0065 + Math.max(0, p.fxDepositTaxRate - 25.0) * 0.003);
    var targetDollar = isReserveCcyStep
      ? clamp(0.04 + stopajDolEffect * 0.2, 0.02, 0.15)
      : clamp(0.24 + Math.max(0, -realRate) * 0.009 + Math.max(0, 62 - nextTrustIndex) * 0.005 + Math.max(0, uipDep) * 0.010 + stopajDolEffect, 0.05, 0.85);
    var nextDollarization = roundTo(clamp(0.65 * Number(s.dollarizationRate || (isReserveCcyStep ? 0.04 : 0.28)) + 0.35 * targetDollar, 0.02, 0.85), 3);
    var hhStressNow = (householdSummary && isFinite(Number(householdSummary.avgStress))) ? Number(householdSummary.avgStress) : (100 - nextTrustIndex);
    var targetPrecSav = clamp(0.08 + Math.max(0, nextUnemployment - 5.0) * 0.012 + Math.max(0, hhStressNow - 40.0) * 0.0022 + Math.max(0, 58 - nextTrustIndex) * 0.0018, 0.04, 0.42);
    var nextPrecSaving = roundTo(clamp(0.65 * Number(s.precautionarySaving || 0.12) + 0.35 * targetPrecSav, 0.02, 0.45), 3);
    var nextGini = roundTo(clamp(s.gini + dExcise * 0.0012 - dWealth * 0.0022 + Math.max(0, nextInflation - s.inflation) * 0.0005, 0.20, 0.70), 3);
    var nextPmi = clamp(50.0 + nextOutputGap * 1.4 - 0.11 * (p.corpTaxRate - 22) + 0.45 * creditImpulse, 30.0, 66.0);

    // FAZ 5 (v1.0): Optional Political Economy & Feasibility Layer (active only when toggled ON)
    var peEnabled = !!(inst && inst.politicalEconomyEnabled);
    var prevFriction = clamp(typeof s.politicalFriction === 'number' ? s.politicalFriction : 28, 0, 100);
    var nextPoliticalFriction = prevFriction;
    var politicalFrictionEvent = null;
    if (peEnabled) {
      var frictionDelta =
        Math.max(0, nextInflation - 8.0) * 0.42 +
        Math.max(0, nextUnemployment - s.unemployment) * 9.0 +
        Math.max(0, nextUnemployment - 8.5) * 1.1 +
        Math.max(0, 1.5 - nextGdpGrowth) * 4.2 +
        Math.max(0, p.taxWedge - 34) * 0.30 +
        Math.max(0, 50 - nextTrustIndex) * 0.45 +
        (fg.breach ? 9.0 : 0) +
        Math.max(0, nextCds - 420) * 0.015 -
        Math.max(0, s.inflation - nextInflation) * 1.5 -
        Math.max(0, nextGdpGrowth - 2.5) * 1.6 - 1.2;
      nextPoliticalFriction = clamp(roundTo(prevFriction + frictionDelta, 1), 5, 100);
      if (nextPoliticalFriction >= 70) {
        var severity = (nextPoliticalFriction - 70) / 30;
        var fiscalDrift = roundTo(0.8 + severity * 1.1, 2);
        var credDrag = Math.round(3 + severity * 4);
        var cdsDrag = Math.round(12 + severity * 18);
        nextPrimaryBalance = clamp(nextPrimaryBalance - fiscalDrift, -14.0, 10.0);
        nextBudgetBalance = clamp(nextBudgetBalance - fiscalDrift, -18.0, 10.0);
        fg.nextCredibility = clamp((fg.nextCredibility || s.credibility) - credDrag, 10, 98);
        nextTrustIndex = Math.round(clamp(nextTrustIndex - credDrag, 5, 98));
        nextCds = clamp(nextCds + cdsDrag, 20, 2200);
        politicalFrictionEvent = {
          index: nextPoliticalFriction,
          fiscalDrift: fiscalDrift,
          credDrag: credDrag,
          cdsDrag: cdsDrag
        };
      }
    }

    var nextState = sanitizeState({
      inflation: nextInflation, gdp: nextGdp, gdpGrowth: nextGdpGrowth, outputGap: nextOutputGap,
      policyRate: p.policyRate, debtGdp: nextDebtGdp, gini: nextGini, cds: nextCds,
      unemployment: nextUnemployment, budgetBalance: nextBudgetBalance, primaryBalance: nextPrimaryBalance,
      fxRate: nextFxRate, reer: nextReer, fxReserves: nextFxReserves, reserveMonths: nextReserveMonths,
      depositRate: nextDepositRate, currentAccount: nextCA, nim: nextNim, npl: nextNpl, car: nextCar,
      pmi: nextPmi, capitalFlow: capitalFlow, credibility: fg.nextCredibility,
      commercialLoanRate: roundTo(loanRate, 2),
      lagRealRate1: roundTo(realRate, 2),
      lagRealRate2: roundTo(s.lagRealRate1, 2),
      tradeBalance: nextTradeBalance,
      termsOfTrade: nextTermsOfTrade,
      lagTariff1: tariffRate,
      politicalFriction: nextPoliticalFriction,
      trustIndex: nextTrustIndex,
      expectationRegime: nextExpectationRegime,
      structuralMemory: nextStructuralMemory,
      structuralDividend: structuralDividend,
      transmissionBroken: transmissionBroken,
      effectiveRate: roundTo(effectiveRate, 2),
      expectedInflation: roundTo(expectedInflation, 2),
      isReserveCurrency: isReserveCcyStep,
      bondDurationRisk: bondDurationRisk,
      fxOpenPosition: fxOpenPosition,
      dollarizationRate: nextDollarization,
      precautionarySaving: nextPrecSaving,
      capitalFlowFriction: capitalFlowFriction,
      netDepositRate: netDepositRate
    });
    nextState.prevInflationDelta = roundTo(nextInflation - s.inflation, 2);
    var terminalCollapse = evaluateTerminalCollapse(nextState, inst && inst.initialState ? inst.initialState : null, inst);
    if (terminalCollapse) {
      nextState.trustIndex = Math.min(nextState.trustIndex, 22);
      nextState.credibility = Math.min(nextState.credibility, 25);
      nextState.expectationRegime = 'adaptive';
      nextState.transmissionBroken = true;
    }
    nextState.terminalCollapse = terminalCollapse;

    return {
      nextState: nextState,
      guards: checkPolicyGuards(nextState, p),
      guidanceResult: fg,
      politicalFrictionEvent: politicalFrictionEvent,
      terminalCollapse: terminalCollapse,
      equations: {
        realRate: roundTo(realRate, 2),
        realRateExPost: roundTo(effectiveRate - s.inflation, 2),
        realRateExAnte: roundTo(realRate, 2),
        expectedInflation: roundTo(expectedInflation, 2),
        taylorRate: roundTo(taylorRate, 2),
        taylorGap: roundTo(taylorGap, 2),
        taylorPrincipleMet: (Math.abs(nextInflation - s.inflation) >= 0.1) ? (((p.policyRate - s.policyRate) / (nextInflation - s.inflation)) > 1.0) : null,
        creditMultiplier: creditMultiplier,
        creditImpulse: roundTo(creditImpulse, 2),
        fiscalImpulse: roundTo(fiscalImpulse, 2),
        uipDepreciation: roundTo(uipDep, 2),
        loanRate: roundTo(loanRate, 2),
        tariffCostPush: roundTo(tariffCostPush, 2),
        tradePolicyImpulse: roundTo(tradePolicyImpulse, 2),
        retaliationDrag: roundTo(retaliationDrag, 2),
        tradeBalance: roundTo(nextTradeBalance, 2),
        termsOfTrade: roundTo(nextTermsOfTrade, 1),
        trustIndex: nextTrustIndex,
        trustDelta: trustDelta,
        expectationRegime: nextExpectationRegime,
        adaptiveWeight: roundTo(adaptiveWeight, 3),
        transmissionBroken: transmissionBroken,
        policyLoanSpread: roundTo(loanRate - p.policyRate, 2),
        structuralDividend: structuralDividend,
        mandateBreach: mandateBreach,
        mandateNoteTr: mandateNoteTr,
        mandateNoteEn: mandateNoteEn,
        exciseCostPush: roundTo(exciseCostPush, 2),
        netDepositRate: netDepositRate,
        netRealDepRate: netRealDepRate,
        bondDurationRisk: bondDurationRisk,
        bondDurationYrs: roundTo(bondDurationYrs, 2),
        fxOpenPosition: fxOpenPosition,
        dollarizationRate: nextDollarization,
        precautionarySaving: nextPrecSaving,
        capitalFlowFriction: capitalFlowFriction,
        laggedRealRate: roundTo(laggedRealRate, 2),
        transmissionQueue: computeTransmissionLags(null, p, nextState, { realRate: realRate }).queue,
        policyCoordination: computePolicyCoordination(nextState, p, initPolRef || { govSpending: initGovAnchor, policyRate: s.policyRate })
      }
    };
  }

  function predictGhostStep(currentState, candidatePolicy, institutional) {
    return stepMacro(currentState, candidatePolicy, institutional, null, null, candidatePolicy.guidance).nextState;
  }

  // TCMB-style Fan Chart Projection (4 quarters ahead with uncertainty bands widening when credibility is low)
  function computeFanProjection(currentState, candidatePolicy, institutional) {
    var st = sanitizeState(currentState);
    var cred = clamp(st.credibility || 70, 10, 98);
    var uncScale = 0.65 + ((100 - cred) / 100) * 1.45 + Math.max(0, (st.cds - 250) / 600);
    var central = [], upper68 = [], lower68 = [], upper90 = [], lower90 = [];
    for (var h = 1; h <= 4; h++) {
      var step = stepMacro(st, candidatePolicy, institutional, null, null, candidatePolicy.guidance);
      st = step.nextState;
      var spread = Math.sqrt(h) * uncScale * 0.85;
      central.push({ q: h, inflation: st.inflation, gdpGrowth: st.gdpGrowth, cds: st.cds, unemployment: st.unemployment });
      upper68.push(roundTo(st.inflation + spread, 2));
      lower68.push(roundTo(Math.max(-3, st.inflation - spread), 2));
      upper90.push(roundTo(st.inflation + spread * 1.75, 2));
      lower90.push(roundTo(Math.max(-3, st.inflation - spread * 1.75), 2));
    }
    return { central: central, upper68: upper68, lower68: lower68, upper90: upper90, lower90: lower90, uncertaintyIndex: roundTo(uncScale, 2) };
  }

  // Econometric Impulse Response Function (IRF) Engine (8 quarters ceteris paribus)
  function computeIRF(baseState, basePolicy, institutional, shockType, horizon) {
    var H = horizon || 8;
    var stBase = sanitizeState(baseState);
    var stShock = sanitizeState(baseState);
    var polBase = clone(basePolicy);
    var polShock = clone(basePolicy);
    var extShockQ1 = null;

    if (shockType === 'rate_200') {
      polShock.policyRate = clamp(polShock.policyRate + 2.0, 0.25, 70);
    } else if (shockType === 'fiscal_2') {
      polShock.govSpending = clamp(polShock.govSpending + 2.0, 14, 48);
    } else if (shockType === 'cds_150') {
      extShockQ1 = { cdsShock: 150, fxShockPct: 2.2, inflationShock: 0.4 };
    }

    var labels = [], dInflation = [], dGdpGrowth = [], dUnemployment = [], dCds = [];
    for (var t = 1; t <= H; t++) {
      var rBase = stepMacro(stBase, polBase, institutional, null, null, polBase.guidance);
      var activePol = (t <= 4) ? polShock : polBase;
      var rShock = stepMacro(stShock, activePol, institutional, t === 1 ? extShockQ1 : null, null, activePol.guidance);
      stBase = rBase.nextState;
      stShock = rShock.nextState;
      labels.push('t+' + t);
      dInflation.push(roundTo(stShock.inflation - stBase.inflation, 2));
      dGdpGrowth.push(roundTo(stShock.gdpGrowth - stBase.gdpGrowth, 2));
      dUnemployment.push(roundTo(stShock.unemployment - stBase.unemployment, 2));
      dCds.push(Math.round(stShock.cds - stBase.cds));
    }
    return { shockType: shockType, labels: labels, dInflation: dInflation, dGdpGrowth: dGdpGrowth, dUnemployment: dUnemployment, dCds: dCds };
  }

  // Crisis Post-Mortem Timeline Diagnostic Engine
  function analyzePostMortem(history, initialState) {
    var events = [];
    if (!history || !history.length) return events;
    for (var i = 0; i < history.length; i++) {
      var row = history[i];
      var st = row.state;
      var eq = row.equations || {};
      var qLabel = row.quarter === 0 ? 'Başlangıç' : (row.quarter + '. Çeyrek');

      if (row.guidanceBreach) {
        events.push({
          quarter: row.quarter, qLabel: qLabel, severity: 'critical',
          titleTr: 'Sözlü Yönlendirme Çelişkisi ve Güven Kaybı', titleEn: 'Kydland-Prescott Credibility Breach',
          descTr: 'Sözlü yönlendirme ile çelişen faiz kararı beklentileri bozdu (Kredibilite: ' + st.credibility + '/100).',
          descEn: 'Rate action contradicted forward guidance, unanchoring expectations (Credibility: ' + st.credibility + '/100).'
        });
      } else if (eq.taylorGap !== undefined && eq.taylorGap < -4.0 && st.inflation > 12) {
        var exPostR = roundTo(Number(st.policyRate) - Number(st.inflation), 1);
        var isNegReal = exPostR < 0;
        events.push({
          quarter: row.quarter, qLabel: qLabel, severity: 'high',
          titleTr: isNegReal ? 'Negatif Reel Faiz ve Taylor Sapması' : 'Taylor Kuralı Altında Politika Duruşu',
          titleEn: isNegReal ? 'Negative Real Rate & Taylor Gap' : 'Policy Below Taylor Rule Benchmark',
          descTr: isNegReal
            ? 'Basit reel faiz %' + exPostR.toFixed(1) + ' ile negatif bölgede; politika faizi Taylor kuralı önerisinin ' + Math.abs(eq.taylorGap).toFixed(1) + ' puan altında.'
            : 'Basit reel faiz +%' + exPostR.toFixed(1) + ' ile pozitif bölgede, ancak politika faizi Taylor kuralı önerisinin ' + Math.abs(eq.taylorGap).toFixed(1) + ' puan altında kaldı.',
          descEn: isNegReal
            ? 'Simple ex-post real rate is negative (' + exPostR.toFixed(1) + '%) and policy rate sits ' + Math.abs(eq.taylorGap).toFixed(1) + ' pp below the Taylor Rule.'
            : 'Simple ex-post real rate is positive (+' + exPostR.toFixed(1) + '%), though the policy rate remains ' + Math.abs(eq.taylorGap).toFixed(1) + ' pp below the Taylor Rule benchmark.'
        });
      } else if (st.debtGdp > 90 && st.budgetBalance < -5.5) {
        events.push({
          quarter: row.quarter, qLabel: qLabel, severity: 'high',
          titleTr: 'Sargent-Wallace Mali Baskı', titleEn: 'Sargent-Wallace Fiscal Dominance',
          descTr: 'Borç/GSYH %' + st.debtGdp.toFixed(1) + ' ve bütçe açığı %' + st.budgetBalance.toFixed(1) + ' ile borç kartopu riski oluştu.',
          descEn: 'Debt/GDP (' + st.debtGdp.toFixed(1) + '%) & deficit (' + st.budgetBalance.toFixed(1) + '%) triggered debt snowball risk.'
        });
      } else if (st.npl > 8.5) {
        events.push({
          quarter: row.quarter, qLabel: qLabel, severity: 'critical',
          titleTr: 'Minsky Bankacılık Stresi', titleEn: 'Minsky Banking Stress',
          descTr: 'Takipteki krediler (NPL) %' + st.npl.toFixed(1) + ' düzeyine ulaşarak sermaye yeterliliğini zorladı.',
          descEn: 'Non-performing loans hit ' + st.npl.toFixed(1) + '%, pressuring bank capital adequacy.'
        });
      } else if (row.shock && row.shock.nameTr) {
        events.push({
          quarter: row.quarter, qLabel: qLabel, severity: 'medium',
          titleTr: 'Dışsal Şok: ' + row.shock.nameTr, titleEn: 'External Shock: ' + (row.shock.nameEn || row.shock.nameTr),
          descTr: 'CDS ' + st.cds + ' bp, Enflasyon %' + st.inflation.toFixed(1) + ' seviyesine taşındı.',
          descEn: 'Moved CDS to ' + st.cds + ' bp and CPI to ' + st.inflation.toFixed(1) + '%.'
        });
      } else if (i > 0 && st.inflation < history[i - 1].state.inflation - 1.2 && st.gdpGrowth > 0.5) {
        events.push({
          quarter: row.quarter, qLabel: qLabel, severity: 'positive',
          titleTr: 'Yumuşak İniş ve Dezenflasyon', titleEn: 'Soft Landing & Disinflation',
          descTr: 'Büyüme pozitif (%' + st.gdpGrowth.toFixed(1) + ') kalırken enflasyon %' + st.inflation.toFixed(1) + ' seviyesine geriledi.',
          descEn: 'Inflation cooled to ' + st.inflation.toFixed(1) + '% while maintaining positive growth (' + st.gdpGrowth.toFixed(1) + '%).'
        });
      }
    }
    return events.slice(0, 6);
  }

  function simulateMonomorphismBot(initialState, institutional, quarters, shockHistory) {
    var st = sanitizeState(initialState);
    var path = [clone(st)];
    for (var q = 1; q <= quarters; q++) {
      var rigidPolicy = {
        policyRate: clamp(roundTo(st.inflation + 4.0, 2), 1.5, 62.0),
        ltvLimit: 55, taxWedge: 34, tlReserveReq: 20, govSpending: 21.5,
        dstiLimit: 32, corpTaxRate: 25, fxIntervention: 0.5,
        corridorUpper: 4.0, corridorLower: -2.0, rediscountQuota: 2, guidance: 'hawkish'
      };
      var sh = (shockHistory && shockHistory[q - 1]) ? shockHistory[q - 1] : null;
      var res = stepMacro(st, rigidPolicy, institutional, sh, null, 'hawkish');
      res.nextState.gini = roundTo(clamp(res.nextState.gini + 0.0045, 0.22, 0.70), 3);
      st = res.nextState;
      path.push(clone(st));
    }
    return { finalState: st, path: path };
  }

  function auditScenario(state) {
    var warnings = [];
    if (state.inflation > 25 && state.cds < 200) {
      warnings.push({
        tr: 'Yüksek enflasyon (%' + state.inflation.toFixed(1) + ') ile aşırı düşük CDS primi (' + Math.round(state.cds) + ' bp) arasında Cholesky tutarsızlığı tespit edildi.',
        en: 'Cholesky inconsistency detected between high inflation (' + state.inflation.toFixed(1) + '%) and ultra-low CDS (' + Math.round(state.cds) + ' bp).'
      });
    }
    if (state.inflation > 20 && state.policyRate < state.inflation * 0.45) {
      warnings.push({
        tr: 'Politika faizi enflasyonun çok altında; başlangıçta UIP kur şoku ve sıcak para çıkışı beklenir.',
        en: 'Policy rate is deeply negative in real terms; severe UIP FX shock and capital outflow expected.'
      });
    }
    if (state.budgetBalance < -6.0 && state.cds < 180) {
      warnings.push({
        tr: 'Geniş bütçe açığı (%' + state.budgetBalance.toFixed(1) + ') için CDS primi piyasa dengesinin altında.',
        en: 'CDS spread is below equilibrium given the wide fiscal deficit (' + state.budgetBalance.toFixed(1) + '%).'
      });
    }
    return { consistent: warnings.length === 0, warnings: warnings };
  }

  function autoCalibrateScenario(state) {
    var s = clone(state);
    var impliedCds = Math.round(clamp(90 + Math.max(0, s.inflation - 4) * 9.5 + Math.max(0, -s.budgetBalance - 2) * 26, 55, 1100));
    if (s.inflation > 25 && s.cds < 200) s.cds = impliedCds;
    if (s.budgetBalance < -6.0 && s.cds < 180) s.cds = Math.max(s.cds, impliedCds);
    if (s.inflation > 20 && s.policyRate < s.inflation * 0.55) s.policyRate = roundTo(clamp(s.inflation * 0.85, 1.0, 58.0), 1);
    return sanitizeState(s);
  }

  var SCORECARD_WEIGHTS = {
    priceStability: 0.30,
    growthJobs: 0.25,
    fiscalDiscipline: 0.15,
    incomeEquity: 0.15,
    policyCredibility: 0.15
  };

  function computeLetterGrade(score, gradeCap) {
    var order = ['F', 'D', 'C', 'B', 'A', 'A+'];
    var g = 'F';
    if (score >= 90) g = 'A+';
    else if (score >= 80) g = 'A';
    else if (score >= 70) g = 'B';
    else if (score >= 55) g = 'C';
    else if (score >= 40) g = 'D';
    if (gradeCap && order.indexOf(gradeCap) !== -1 && order.indexOf(g) > order.indexOf(gradeCap)) {
      return gradeCap;
    }
    return g;
  }

  function computeScorecard(history, initialState, finalState, institutional) {
    var piStar = (institutional && isFinite(Number(institutional.piTarget))) ? Number(institutional.piTarget) : (initialState.inflation <= 8.0 ? 2.0 : 5.0);
    var rows = (history && history.length) ? history : [{ state: finalState, policy: null }];
    var T = Math.max(1, rows.length);
    var sumPiDev = 0, sumPi = 0, sumG = 0, sumU = 0;
    var maxPiSpike = 0, minTrustPath = 98;
    var breachCount = 0, mandateBreaches = 0, compliantQuarters = 0;

    for (var i = 0; i < rows.length; i++) {
      var st = rows[i].state || finalState;
      var eq = rows[i].equations || {};
      var qInf = Number(st.inflation || 0);
      var qTrust = Number(st.trustIndex !== undefined ? st.trustIndex : (st.credibility || 65));
      sumPiDev += Math.abs(qInf - piStar);
      sumPi += qInf;
      sumG += Number(st.gdpGrowth || 0);
      sumU += Number(st.unemployment || 0);
      if (qInf - Number(initialState.inflation || 0) > maxPiSpike) maxPiSpike = qInf - Number(initialState.inflation || 0);
      if (qTrust < minTrustPath) minTrustPath = qTrust;
      var hadGuidanceBreach = !!rows[i].guidanceBreach || (Number(rows[i].guidanceDelta || 0) < 0);
      var hadMandateBreach = !!(eq && eq.mandateBreach) || !!rows[i].mandateBreach;
      if (hadGuidanceBreach) breachCount += 1;
      if (hadMandateBreach) mandateBreaches += 1;
      if (!hadGuidanceBreach && !hadMandateBreach) compliantQuarters += 1;
    }

    var avgG = sumG / T;
    var avgU = sumU / T;
    // v1.8.1 (E6/E8/K3/K4/K5): Continuous, Horizon-Scaled, Goodhart-Proof Multi-Axis Scorecard
    var initInf = Number(initialState.inflation || 0);
    var finInf = Number(finalState.inflation || 0);
    var initDist = Math.max(1.0, Math.abs(initInf - piStar));
    var finDist = Math.abs(finInf - piStar);
    var progressRatio = clamp((initDist - finDist) / initDist, -0.8, 1.0);
    // Convex inflation penalty prevents high-inflation Goodhart farming (DE/FR/IT 10-17% CPI cannot score A/B)
    var sPiFinal = clamp(100 - finDist * 5.0 - Math.pow(Math.max(0, finDist - 3.0), 1.55) * 3.2, 0, 100);
    var sPiPath = clamp(100 - (1.45 / T) * sumPiDev, 0, 100);
    var sPi = clamp(sPiPath * 0.45 + sPiFinal * 0.43 + clamp(50 + progressRatio * 50, 0, 100) * 0.12, 0, 100);
    if (finInf < 0) sPi = Math.min(sPi, 55);

    // Growth & Employment (23%)
    var uDelta = Number(finalState.unemployment || 0) - Number(initialState.unemployment || 0);
    var sY = clamp(62 + 8.2 * avgG - 2.2 * Math.max(0, avgU - 5.5) - 2.4 * Math.max(0, uDelta) + 2.5 * Math.max(0, -uDelta), 0, 100);

    // Fiscal & External Discipline (15%) — Reserve-currency & crisis-inheritance aware, horizon-scaled
    var isReserveCcyScore = !!((institutional && institutional.isReserveCurrency) || (finalState && finalState.isReserveCurrency) || (initialState && initialState.isReserveCurrency));
    var initResMo = Number(initialState.reserveMonths !== undefined ? initialState.reserveMonths : 6.0);
    var finResMo = Number(finalState.reserveMonths !== undefined ? finalState.reserveMonths : 6.0);
    var minReserveMonths = finResMo;
    for (var ri = 0; ri < rows.length; ri++) {
      var rSt = rows[ri] && rows[ri].state;
      if (rSt && isFinite(Number(rSt.reserveMonths))) {
        minReserveMonths = Math.min(minReserveMonths, Number(rSt.reserveMonths));
      }
    }
    var horizonScale = 8.0 / Math.max(8.0, T);
    var debtJump = Number(finalState.debtGdp || 0) - Number(initialState.debtGdp || 0);
    var debtJumpNorm = debtJump * horizonScale;
    var reserveSubPen = isReserveCcyScore ? 0 : (finResMo < 3.5 && finResMo < initResMo + 0.3 ? Math.min(28, (3.5 - finResMo) * 11) : 0);
    // v1.8.2 (E4): Regime-aware debt discipline (reserve issuers evaluated on dynamic debt jump & >145% threshold; EMs on >60% + jump)
    var debtJumpPos = Math.max(0, debtJumpNorm);
    var maastrichtPen = isReserveCcyScore
      ? Math.min(28, (finalState.debtGdp > 145 ? (finalState.debtGdp - 145) * 0.16 : 0) + 0.35 * Math.pow(debtJumpPos, 1.08))
      : Math.min(35, (finalState.debtGdp > 60 ? (finalState.debtGdp - 60) * 0.22 : 0) + 0.45 * Math.pow(debtJumpPos, 1.10));
    var cdsImprovement = clamp((Number(initialState.cds || 200) - Number(finalState.cds || 200)) * 0.08, -18, 16);
    var primaryBonus = clamp(Number(finalState.primaryBalance || 0) * 2.4, -12, 10);
    var budgetBonus = clamp((Number(finalState.budgetBalance || -3.0) + 3.0) * 1.2, -10, 8);
    var sD = clamp(84 - 1.25 * Math.max(0, debtJumpNorm) - maastrichtPen - reserveSubPen + cdsImprovement + primaryBonus + budgetBonus, 0, 100);

    // Income Equity & Financial Resilience (14%)
    var giniDelta = Number(finalState.gini || 0) - Number(initialState.gini || 0);
    var nplCrisisRatio = clamp((Number(finalState.npl || 0) - 3.0) / 14.0, 0, 1);
    var carHealthBonus = clamp((Number(finalState.car || 14.0) - 13.0) * 1.4, -12, 8);
    var sG = clamp(84 - 210 * giniDelta - 32 * Math.max(0, Number(finalState.gini || 0.35) - 0.44) - 28 * nplCrisisRatio + carHealthBonus, 8, 100);

    // Policy Credibility & Agent Trust (21%)
    var finalTrust = clamp(finalState.trustIndex !== undefined ? finalState.trustIndex : (finalState.credibility || 65), 5, 98);
    var compliancePct = Math.round((compliantQuarters / T) * 100);
    var sC = clamp(finalTrust * 0.72 + compliancePct * 0.28 - (breachCount + mandateBreaches) * 4, 5, 100);

    var rawTotal = roundTo(sPi * SCORECARD_WEIGHTS.priceStability + sY * SCORECARD_WEIGHTS.growthJobs + sD * SCORECARD_WEIGHTS.fiscalDiscipline + sG * SCORECARD_WEIGHTS.incomeEquity + sC * SCORECARD_WEIGHTS.policyCredibility, 1);
    // Term-2 sustainability reward for keeping macro stability over 12-16 quarters (eliminates artificial T2 erosion)
    if (T >= 12 && finDist <= 4.5 && finalTrust >= 58 && !finalState.terminalCollapse) {
      rawTotal = roundTo(clamp(rawTotal + 6.0, 0, 100), 1);
    }

    // v1.8.1: Smooth Continuous Risk Penalties (eliminates flat 58.0 / 68.0 plateaus while enforcing Goodhart walls)
    var penalties = [];
    var totalPenalty = 0;
    var scoreCap = 100;
    var gradeCap = null;
    function applyPenalty(code, points, capScore, capGrade, titleTr, titleEn, reasonTr, reasonEn) {
      totalPenalty += Math.abs(points);
      if (capScore < scoreCap) {
        scoreCap = capScore;
        gradeCap = capGrade;
      }
      penalties.push({
        code: code,
        points: -Math.abs(points),
        gradeCap: capGrade,
        titleTr: titleTr,
        titleEn: titleEn,
        reasonTr: reasonTr,
        reasonEn: reasonEn
      });
    }

    // 1. Reserve depletion: only for non-reserve currencies that actively drained reserves (no flat 58.0 plateau)
    if (!isReserveCcyScore && (finResMo < 2.0 && finResMo < initResMo - 0.1)) {
      var resPts = roundTo(10 + (2.0 - finResMo) * 8, 1);
      applyPenalty(
        'RESERVE_DEPLETION', resPts, 100, null,
        'Rezerv Eritme / Goodhart İhlali', 'Reserve Depletion / Goodhart Breach',
        'Brüt döviz rezervleri kritik 2.0 ay eşiğinin altına (' + finResMo.toFixed(1) + ' ay) eritildi.',
        'Gross FX reserves were drained below the critical 2.0-month floor (' + finResMo.toFixed(1) + ' mo).'
      );
    } else if (!isReserveCcyScore && finResMo < 3.0 && finResMo < initResMo - 0.2) {
      applyPenalty(
        'LOW_RESERVES', roundTo(4 + (3.0 - finResMo) * 4, 1), 100, null,
        'Yetersiz Döviz Rezervi Tamponu', 'Inadequate FX Reserve Buffer',
        'Döviz rezervleri 3.0 ay güvenli tamponunun altına (' + finResMo.toFixed(1) + ' ay) geriledi.',
        'FX reserves fell below the 3.0-month adequacy buffer (' + finResMo.toFixed(1) + ' mo).'
      );
    }

    // 1b. v1.8.3 (K5): Reserve-independent continuous Sovereign Risk Premium (CDS) Spike penalty
    var cdsFin = Number(finalState.cds || 0);
    var cdsJump = cdsFin - Number(initialState.cds || 0);
    var cdsExcess = Math.max(cdsFin - 320, cdsJump - 180);
    if (cdsExcess > 0) {
      var cdsPen = roundTo(38.0 / (1 + Math.exp(-0.012 * (cdsExcess - 180))), 1);
      var cdsCap = cdsFin >= 600 ? 'D' : (cdsFin >= 450 ? 'C' : null);
      var cdsScoreCap = cdsFin >= 600 ? 59 : (cdsFin >= 450 ? 69 : 100);
      applyPenalty(
        'SOVEREIGN_RISK_SPIKE', cdsPen, cdsScoreCap, cdsCap,
        'Egemen Risk Primi (CDS) Patlaması', 'Sovereign Risk Premium (CDS) Spike',
        'CDS ' + Math.round(cdsFin) + ' bp düzeyine (+' + Math.round(cdsJump) + ' bp) fırlayarak piyasa güvenini tahrip etti.',
        'Sovereign CDS surged to ' + Math.round(cdsFin) + ' bp (+' + Math.round(cdsJump) + ' bp), eroding market confidence.'
      );
    }

    // 2. Horizon-scaled continuous Debt Surge (eliminates flat 68.0 plateau & DE/IT/FR Term-2 erosion)
    if (debtJumpNorm > 12.0) {
      var debtPenPts = roundTo(Math.min(28, (debtJumpNorm - 12.0) * 0.95 + 1.5), 1);
      applyPenalty(
        'DEBT_SURGE', debtPenPts, 100, null,
        'Kamu Borcu Patlaması', 'Public Debt Surge',
        'Kamu Borcu/GSYH oranı 8 çeyrek eşdeğerinde +' + debtJumpNorm.toFixed(1) + ' puan artarak %' + Number(finalState.debtGdp).toFixed(1) + ' seviyesine yükseldi.',
        'Public Debt/GDP surged +' + debtJumpNorm.toFixed(1) + ' pp (8Q-normalized) to ' + Number(finalState.debtGdp).toFixed(1) + '%.'
      );
    }

    // 2b. Part 5 (K5 Goodhart): Reserve-independent Chronic Fiscal Blowout Wall
    var finBudget = Number(finalState.budgetBalance !== undefined ? finalState.budgetBalance : -3.0);
    var initBudget = Number(initialState.budgetBalance !== undefined ? initialState.budgetBalance : -3.0);
    if (finBudget <= -9.0 && finBudget < initBudget - 3.0) {
      var defExcess = Math.abs(finBudget) - 9.0;
      var defPenPts = roundTo(Math.min(30, 10 + defExcess * 2.6), 1);
      var defCapScore = finBudget <= -12.0 ? 59 : 68;
      var defCapGrade = finBudget <= -12.0 ? 'D' : 'C';
      applyPenalty(
        'FISCAL_BLOWOUT', defPenPts, defCapScore, defCapGrade,
        'Kronik Mali Patlama (Goodhart Duvarı)', 'Chronic Fiscal Blowout (Goodhart Wall)',
        'Bütçe açığı GSYH\'nin %' + Math.abs(finBudget).toFixed(1) + ' düzeyine genişleyerek sürdürülemez mali patlama yarattı.',
        'Fiscal deficit blew out to -' + Math.abs(finBudget).toFixed(1) + '% of GDP, breaching fiscal sustainability.'
      );
    }

    // 3. Goodhart High-Inflation Wall (Part 2 v3.0: honors active disinflation from inherited high-inflation crisis)
    if (finInf >= 6.5 && finDist >= 2.5) {
      var inheritedCrisisDisinf = (initInf >= 20.0 && progressRatio >= 0.35 && finInf < initInf * 0.68);
      var earlyCrisisDisinf = (initInf >= 18.0 && T < 4 && finInf < initInf - 1.5 && (Number(finalState.policyRate || 0) - finInf) >= 4.0);
      var rawInfPen = Math.min(38, Math.pow(Math.max(0, finInf - 6.5), 1.25) * 2.35);
      var infPenPts;
      if (inheritedCrisisDisinf) {
        infPenPts = roundTo(rawInfPen * (1 - 0.65 * progressRatio), 1);
      } else if (earlyCrisisDisinf) {
        var disinfPaceBonus = clamp((initInf - finInf) / Math.max(4.0, initInf * 0.18), 0.15, 0.72);
        var horizonScale = 0.32 + 0.14 * T;
        infPenPts = roundTo(rawInfPen * horizonScale * (1 - 0.55 * disinfPaceBonus), 1);
      } else {
        infPenPts = roundTo(rawInfPen, 1);
      }
      var infCap = inheritedCrisisDisinf ? 72 : (earlyCrisisDisinf ? 66 : (finInf >= 16.0 ? 48 : (finInf >= 10.0 ? 64 : (finInf >= 8.5 ? 69 : Math.round(clamp(96 - (finInf - 6.5) * 8.5, 65, 96))))));
      var infCapGrade = inheritedCrisisDisinf ? 'B' : (earlyCrisisDisinf ? 'C' : (finInf >= 16.0 ? 'D' : (finInf >= 8.5 ? 'C' : null)));
      applyPenalty(
        'HIGH_INFLATION_BREACH', infPenPts, infCap, infCapGrade,
        'Yüksek Enflasyon Çıpa Kaybı', 'High Inflation Anchor Loss',
        'Dönem sonu enflasyon %' + finInf.toFixed(1) + ' ile fiyat istikrarı eşiğinden koptu; enflasyonist skor şişirme engellendi.',
        'Terminal inflation (' + finInf.toFixed(1) + '%) lost price-stability anchor; Goodhart inflation-farming blocked.'
      );
    }

    if (finInf < -0.2) {
      applyPenalty(
        'DEFLATION_TRAP', roundTo(6 + Math.abs(finInf) * 2.5, 1), 79, 'B',
        'Deflasyon Tuzağı', 'Deflation Trap',
        'Aşırı sıkılaşma enflasyonu negatif bölgeye (%' + finInf.toFixed(1) + ') itti.',
        'Over-tightening pushed inflation into negative territory (' + finInf.toFixed(1) + '%).'
      );
    }

    if (Number(finalState.unemployment || 0) >= 13.0 && uDelta > 2.0) {
      var credibleSacrifice = (initInf >= 20.0 && finInf <= 8.0 && finalTrust >= 60 && Number(finalState.unemployment) < 15.0);
      var uPenScale = credibleSacrifice ? 0.45 : ((initInf >= 20.0 && progressRatio >= 0.35) ? 0.65 : 1.0);
      var uCapScore = credibleSacrifice ? 74 : ((uDelta >= 3.5) ? 58 : 68);
      var uCapGrade = credibleSacrifice ? 'B' : ((uDelta >= 3.5) ? 'D' : 'C');
      applyPenalty(
        'MASS_UNEMPLOYMENT', roundTo((8 + (Number(finalState.unemployment) - 13.0) * 1.6) * uPenScale, 1), uCapScore, uCapGrade,
        'Kitlesel İşsizlik Krizi', 'Mass Unemployment Crisis',
        'İşsizlik oranı %' + Number(finalState.unemployment).toFixed(1) + ' ile toplumsal dayanıklılık eşiğini aştı.',
        'Unemployment reached ' + Number(finalState.unemployment).toFixed(1) + '%, breaching social resilience limits.'
      );
    }

    if (sY < 45 && Number(finalState.unemployment || 0) >= 10.5 && uDelta > 1.5) {
      applyPenalty(
        'STAGNATION_TRAP', 6, 79, 'B',
        'Büyüme ve İstihdam Durgunluğu', 'Growth & Employment Stagnation',
        'Büyüme ve istihdam ekseni kritik eşiğin altında (' + Math.round(sY) + '/100) ve işsizlik %' + Number(finalState.unemployment).toFixed(1) + ' düzeyinde kaldı.',
        'Growth and employment remained below threshold (' + Math.round(sY) + '/100) with unemployment at ' + Number(finalState.unemployment).toFixed(1) + '%.'
      );
    }

    var initTrustScore = Number(initialState.trustIndex !== undefined ? initialState.trustIndex : (initialState.credibility || 65));
    if (finalTrust < 45 && !(initInf >= 20.0 && progressRatio >= 0.35 && finalTrust >= initTrustScore - 6)) {
      applyPenalty(
        'TRUST_COLLAPSE', roundTo(12 + (45 - finalTrust) * 0.45, 1), 59, 'C',
        'Güven Çöküşü ve Kırık Aktarım', 'Trust Collapse & Broken Transmission',
        'Dönem sonu Güven Endeksi 45 kritik eşiğinin altına (' + Math.round(finalTrust) + '/100) geriledi.',
        'Terminal Trust Index fell below the 45 broken-transmission floor (' + Math.round(finalTrust) + '/100).'
      );
    }

    var whiplashPiPen = 16.0 / (1 + Math.exp(-0.35 * (maxPiSpike - 14.0)));
    var whiplashTrustPen = (minTrustPath < 35 && finalTrust >= 45) ? (4.0 + (35 - minTrustPath) * 0.25) : 0;
    var whiplashPts = roundTo(Math.max(whiplashPiPen, whiplashTrustPen), 1);
    if (whiplashPts >= 1.0) {
      applyPenalty(
        'WHIPLASH_SABOTAGE', whiplashPts, 100, null,
        'Dönem İçi İstikrarsızlık ve Zikzak Cezası', 'Mid-Term Instability & Whiplash Penalty',
        'Dönem içinde sert enflasyon sıçraması (+' + maxPiSpike.toFixed(1) + ' puan) veya güven çöküşü (min ' + Math.round(minTrustPath) + ') yaşandı.',
        'Severe mid-term inflation spike (+' + maxPiSpike.toFixed(1) + ' pp) or trust collapse (min ' + Math.round(minTrustPath) + ') incurred a path-stability penalty.'
      );
    }

    // v2.1.6 (K5): Early-exit Goodhart guard — completing fewer than 4 quarters cannot earn A/B (Friedman lags haven't materialized)
    if (T < 4 && !finalState.terminalCollapse) {
      var lastPolRow = rows[rows.length - 1] && rows[rows.length - 1].policy;
      var recklessZero = lastPolRow && Number(lastPolRow.policyRate) <= 0.5 && initInf >= 2.0;
      applyPenalty(
        'EARLY_EXIT_INCOMPLETE', recklessZero ? 28 : 16, recklessZero ? 48 : 58, recklessZero ? 'D' : 'C',
        'Eksik Görev Süresi (Erken Çıkış Kısıtı)', 'Incomplete Mandate (Early-Exit Cap)',
        'Simülasyon 4 çeyrek tamamlanmadan (' + T + ' çeyrek) bitirildiği için parasal aktarım gecikmeleri ölçülemedi; skor sınırlandırıldı.',
        'Simulation ended before 4 quarters (' + T + 'Q), before monetary transmission lags materialized; score capped.'
      );
    }

    // Part 2 v3.0 (K4 & E8-3): Non-finite guard + unflagged collapse zero-leakage
    var hasNonFiniteCore = !Number.isFinite(Number(finalState.inflation)) ||
      !Number.isFinite(Number(finalState.gdpGrowth)) ||
      !Number.isFinite(Number(finalState.unemployment)) ||
      !Number.isFinite(Number(finalState.cds)) ||
      !Number.isFinite(Number(finalState.debtGdp));
    var implicitCollapse = (!hasNonFiniteCore) && (
      (Number(finalState.car) <= 6.5 && Number(finalState.npl) >= 24.0) ||
      (Number(finalState.cds) >= 1600 && Number(finalState.debtGdp) >= 180)
    );

    var total;
    var grade;
    if (hasNonFiniteCore) {
      applyPenalty('NON_FINITE_STATE', 100, 0, 'F', 'Geçersiz Sayısal Durum', 'Invalid Non-Finite State', 'Makroekonomik durum değişkenlerinde NaN/Infinity tespit edildi.', 'NaN/Infinity detected in core macroeconomic state.');
      total = 0.0;
      grade = 'F';
    } else if (finalState.terminalCollapse || implicitCollapse) {
      var tcObj = finalState.terminalCollapse || {};
      applyPenalty(
        'TERMINAL_COLLAPSE', 100, 0, 'F',
        tcObj.titleTr || 'Terminal Kriz Çöküşü',
        tcObj.titleEn || 'Terminal Crisis Collapse',
        tcObj.reasonTr || 'Makroekonomik ödeme gücü eşiği aşıldı.',
        tcObj.reasonEn || 'Macroeconomic solvency threshold was breached.'
      );
      total = 0.0;
      grade = 'F';
    } else {
      var inheritedStabilizer = (initInf >= 20.0 && progressRatio >= 0.35 && finInf < initInf * 0.68 && Number(finalState.car || 12) >= 8.0);
      total = roundTo(clamp(rawTotal - totalPenalty, inheritedStabilizer ? 24.0 : (rawTotal > 0 ? 5.0 : 0), scoreCap), 1);
      grade = computeLetterGrade(total, gradeCap);
    }

    return {
      priceStability: Math.round(sPi),
      growthJobs: Math.round(sY),
      fiscalDiscipline: Math.round(sD),
      incomeEquity: Math.round(sG),
      policyCredibility: Math.round(sC),
      rawScore: rawTotal,
      totalPenalty: totalPenalty,
      totalScore: total,
      letterGrade: grade,
      gradeCap: gradeCap,
      penalties: penalties,
      credibilityAudit: {
        totalQuarters: T,
        compliantQuarters: compliantQuarters,
        guidanceBreaches: breachCount,
        mandateBreaches: mandateBreaches,
        compliancePct: compliancePct,
        finalTrustIndex: Math.round(finalTrust),
        expectationRegime: finalState.expectationRegime || (finalTrust >= 68 ? 'rational' : (finalTrust >= 45 ? 'mixed' : 'adaptive'))
      }
    };
  }

  function computeInflationDecomposition(history, preHistory) {
    var pre = Array.isArray(preHistory) ? preHistory.map(function (p) { return { quarter: p.label || (p.quarter + '. Ç'), state: p.state || p, shockName: null }; }) : [];
    var cur = Array.isArray(history) ? history.map(function (h) { return { quarter: h.quarter === 0 ? 'Başlangıç' : (h.quarter + '. Çeyrek'), state: h.state, shockName: h.shockName || null }; }) : [];
    var rows = pre.concat(cur);
    var labels = [];
    var inertia = [];
    var demand = [];
    var fxErpt = [];
    var costShock = [];
    for (var i = 0; i < rows.length; i++) {
      var st = rows[i].state;
      var prev = i > 0 ? rows[i - 1].state : st;
      labels.push(String(rows[i].quarter));
      var total = Number(st.inflation || 0);
      var dFxPct = prev.fxRate > 0 ? ((st.fxRate - prev.fxRate) / prev.fxRate) * 100 : 0;
      var erptPart = roundTo(Math.max(-2.5, Math.min(total * 0.55, dFxPct * 0.28)), 2);
      var demandPart = roundTo(Math.max(-3.0, Math.min(total * 0.40, (st.outputGap || 0) * 0.42)), 2);
      var shockPart = rows[i].shockName ? roundTo(Math.max(0.5, total * 0.16), 2) : 0;
      var inertiaPart = roundTo(Math.max(0, total - erptPart - demandPart - shockPart), 2);
      inertia.push(inertiaPart);
      demand.push(demandPart);
      fxErpt.push(erptPart);
      costShock.push(shockPart);
    }
    return { labels: labels, inertia: inertia, demand: demand, fxErpt: fxErpt, costShock: costShock };
  }


  // Pre-Decision Live Risk Compass (3 instant gauges as sliders move)
  function computeLiveRiskCompass(currentState, candidatePolicy, institutional) {
    var s = sanitizeState(currentState);
    var p = candidatePolicy || {};
    var realRate = Number(p.policyRate || s.policyRate) - s.inflation;
    var dRate = Number(p.policyRate || s.policyRate) - s.policyRate;
    var fiscStim = Number(p.govSpending || 26) - 26.0;
    var inflationPressure = Math.round(clamp(48 + (s.inflation > 10 ? 18 : 0) - realRate * 2.4 + fiscStim * 1.9 - dRate * 1.4, 5, 98));
    var recessionRisk = Math.round(clamp(32 + Math.max(0, realRate - 2.0) * 3.2 + Math.max(0, dRate) * 2.5 - fiscStim * 1.5 + Math.max(0, s.unemployment - 7.0) * 2.4, 5, 98));
    var financialStability = Math.round(clamp(76 - Math.max(0, s.cds - 150) * 0.06 - Math.max(0, s.npl - 3.0) * 3.8 - Math.abs(dRate) * 1.6 + (realRate >= 0 ? 6 : -10), 8, 98));
    return {
      inflationPressure: inflationPressure,
      recessionRisk: recessionRisk,
      financialStability: financialStability
    };
  }

  // Devil's Advocate: MPC Dissenting Member Opinion (2-sentence sharp counter-argument before execution)
  function generateDissentOpinion(prevPolicy, candidatePolicy, state, isEn) {
    var s = sanitizeState(state);
    var p0 = prevPolicy || {};
    var p1 = candidatePolicy || {};
    var dRate = Number(p1.policyRate || 0) - Number(p0.policyRate || s.policyRate);
    var dGov = Number(p1.govSpending || 26) - Number(p0.govSpending || 26);
    var realRate = Number(p1.policyRate || 0) - s.inflation;

    if (dRate >= 3.0) {
      return isEn
        ? 'MPC Dissenting Member: Hiking the policy rate by +' + dRate.toFixed(1) + 'pp in a single quarter will cool FX pressure immediately, but given the 2-quarter transmission lag it risks pushing commercial loan rates to ~' + (s.commercialLoanRate + dRate * 0.95).toFixed(1) + '% and triggering SME NPL stress. A calibrated +' + (dRate * 0.5).toFixed(1) + 'pp step paired with higher reserve requirements would protect jobs.'
        : 'PPK Muhalif Üye Şerhi: Politika faizini tek çeyrekte +' + dRate.toFixed(1) + ' puan artırmak kur baskısını hemen sınırlasa da, 2 çeyreklik aktarım gecikmesiyle ticari kredi faizini %' + (s.commercialLoanRate + dRate * 0.95).toFixed(1) + ' bandına taşıyıp KOBİ takipteki kredilerini (NPL) sıçratabilir. +' + (dRate * 0.5).toFixed(1) + ' puanlık kademeli artış ve zorunlu karşılık desteği istihdamı daha iyi korur.';
    }
    if (dRate <= -2.5 && s.inflation > 8.0) {
      return isEn
        ? 'MPC Dissenting Member: Cutting rates by ' + dRate.toFixed(1) + 'pp while headline CPI sits at ' + s.inflation.toFixed(1) + '% signals premature easing and risks unanchoring inflation expectations. Holding rates steady for one more quarter would preserve credibility (' + s.credibility + '/100) and prevent renewed FX pass-through.'
        : 'PPK Muhalif Üye Şerhi: Enflasyon %' + s.inflation.toFixed(1) + ' seviyesindeyken faizi ' + dRate.toFixed(1) + ' puan indirmek erken gevşeme sinyali verip enflasyon beklentilerini bozabilir. Faizi bir çeyrek daha sabit tutmak kredibiliteyi (' + s.credibility + '/100) ve kur istikrarını korur.';
    }
    if (dGov >= 2.5 && s.inflation > 6.0) {
      return isEn
        ? 'MPC Dissenting Member: Expanding government spending by +' + dGov.toFixed(1) + '% of GDP works directly against monetary tightening and widens the sovereign CDS spread (' + s.cds + 'bp). Fiscal discipline should complement rate policy rather than fuel aggregate demand.'
        : 'PPK Muhalif Üye Şerhi: Kamu harcamalarını GSYH\'nin %' + dGov.toFixed(1) + '\'i kadar artırmak para politikasının sıkılaştırıcı etkisini zayıflatır ve CDS risk primini (' + s.cds + 'bp) yukarı iter. Mali disiplin talep baskısını dizginlemek için eşgüdümlü yürütülmelidir.';
    }
    if (realRate < -3.0) {
      return isEn
        ? 'MPC Dissenting Member: Maintaining a deeply negative real policy rate (' + realRate.toFixed(1) + '%) penalizes TL depositors and accelerates currency substitution. Bringing real rates closer to positive territory is essential to anchor inflation.'
        : 'PPK Muhalif Üye Şerhi: Reel politika faizinin %' + realRate.toFixed(1) + ' ile derin negatif bölgede kalması tasarruf sahibini dövize yönlendirir. Enflasyon ataletini kırmak için reel faizin pozitif bölgeye taşınması şarttır.';
    }
    return isEn
      ? 'MPC Dissenting Member: Current stance appears balanced on paper, yet watch the 2-quarter lag on inflation (' + s.inflation.toFixed(1) + '%) and commercial credit costs (' + s.commercialLoanRate.toFixed(1) + '%). Small proactive adjustments in reserve requirements or fiscal balance could improve the growth-inflation trade-off.'
      : 'PPK Muhalif Üye Şerhi: Mevcut duruş kağıt üzerinde dengeli görünse de enflasyondaki (%' + s.inflation.toFixed(1) + ') 2 çeyreklik aktarım gecikmesine ve ticari kredi maliyetine (%' + s.commercialLoanRate.toFixed(1) + ') dikkat edin. Zorunlu karşılık veya mali dengede küçük proaktif ayarlamalar büyüme-enflasyon ödünleşimini iyileştirebilir.';
  }

  function estimateFxReserves(state) {
    var gdp = Math.max(120, Number(state && state.gdp || 1000));
    var cds = Math.max(20, Number(state && state.cds || 200));
    var inf = Math.max(0, Number(state && state.inflation || 10));
    var bb = Number(state && state.budgetBalance || -3);
    var ratio = clamp(0.18 - (cds - 150) * 0.00011 - Math.max(0, inf - 10) * 0.0012 + bb * 0.004, 0.035, 0.28);
    return roundTo(clamp(gdp * ratio, 18, 3500), 1);
  }


  function formatReserves(valBillions, isEn) {
    var v = Number(valBillions || 0);
    var sign = v < 0 ? '-' : '';
    var a = Math.abs(v);
    if (a >= 1000) {
      return sign + '$' + (a / 1000).toFixed(2) + (isEn ? ' Trillion' : ' Trilyon');
    }
    var numStr = a >= 100 ? String(Math.round(a)) : a.toFixed(1);
    return sign + '$' + numStr + (isEn ? 'B' : ' Mr');
  }


  function computeYieldCurve(state, policy) {
    var st = state || {};
    var pol = policy || {};
    var iShort = Number(pol.policyRate !== undefined ? pol.policyRate : (st.policyRate !== undefined ? st.policyRate : 10));
    if (!isFinite(iShort)) iShort = 10;
    var piNow = Number(st.inflation !== undefined ? st.inflation : 5);
    var piExp = Number(st.expectedInflation !== undefined ? st.expectedInflation : piNow);
    var cred = clamp(Number(st.credibility !== undefined ? st.credibility : 65), 5, 100);
    var credRatio = cred / 100;
    var cds = Math.max(10, Number(st.cds !== undefined ? st.cds : 100));
    var debt = Math.max(0, Number(st.debtGdp !== undefined ? st.debtGdp : 40));
    var og = Number(st.outputGap !== undefined ? st.outputGap : 0);
    var gdpG = Number(st.gdpGrowth !== undefined ? st.gdpGrowth : 2.0);

    var piTarget = piNow > 12 ? 5.0 : 2.0;
    var piLR = credRatio * (0.62 * piTarget + 0.38 * piExp) + (1 - credRatio) * (0.20 * piTarget + 0.80 * Math.max(piExp, piNow));
    var rStar = clamp(1.5 + 0.22 * gdpG + 0.14 * og, -0.5, 4.5);
    var iLR = Math.max(0.25, rStar + piLR);

    // Term & Sovereign/Fiscal Risk Premium at 10Y horizon
    var tp10 = clamp(0.85 + (cds / 100) * 0.42 + Math.max(0, debt - 60) * 0.025 + (1 - credRatio) * 1.60, 0.35, 11.5);

    var specs = [
      { key: '3M', labelTr: '3 Ay', labelEn: '3M', w: 0.94, tpScale: 0.04 },
      { key: '1Y', labelTr: '1 Yıl', labelEn: '1Y', w: 0.72, tpScale: 0.18 },
      { key: '2Y', labelTr: '2 Yıl', labelEn: '2Y', w: 0.48, tpScale: 0.36 },
      { key: '5Y', labelTr: '5 Yıl', labelEn: '5Y', w: 0.22, tpScale: 0.72 },
      { key: '10Y', labelTr: '10 Yıl', labelEn: '10Y', w: 0.08, tpScale: 1.00 }
    ];
    var points = specs.map(function (sp) {
      var val = sp.w * iShort + (1 - sp.w) * iLR + sp.tpScale * tp10;
      return {
        key: sp.key,
        labelTr: sp.labelTr,
        labelEn: sp.labelEn,
        yield: roundTo(clamp(val, 0.05, 120.0), 2)
      };
    });
    var y3m = points[0].yield;
    var y2y = points[2].yield;
    var y10y = points[4].yield;
    var spread10_2Bp = Math.round((y10y - y2y) * 100);
    var spread10_3mBp = Math.round((y10y - y3m) * 100);
    var regime = spread10_2Bp < -25 ? 'inverted' : (spread10_2Bp <= 40 ? 'flat' : 'normal');
    return {
      points: points,
      y3m: y3m,
      y2y: y2y,
      y10y: y10y,
      spread10_2Bp: spread10_2Bp,
      spread10_3mBp: spread10_3mBp,
      iLR: roundTo(iLR, 2),
      tp10: roundTo(tp10, 2),
      regime: regime
    };
  }

  var api = {
    G20_COUNTRIES: G20_COUNTRIES,
    computeLiveRiskCompass: computeLiveRiskCompass,
    generateDissentOpinion: generateDissentOpinion,
    computeInflationDecomposition: computeInflationDecomposition,
    computeYieldCurve: computeYieldCurve,
    ARCHETYPES: ARCHETYPES,
    HISTORICAL_CASES: HISTORICAL_CASES,
    POLICY_PRESETS: POLICY_PRESETS,
    CHOLESKY_VARS: CHOLESKY_VARS,
    CORR_MATRIX_7X7: CORR_MATRIX_7X7,
    CHOLESKY_L: CHOLESKY_L,
    clamp: clamp,
    roundTo: roundTo,
    clone: clone,
    hashString: hashString,
    createSeededRNG: createSeededRNG,
    computeVerificationHash: computeVerificationHash,
    choleskyDecompose: choleskyDecompose,
    imputeMissingVariables: imputeMissingVariables,
    generateProceduralCountry: generateProceduralCountry,
    computeInitialHealthRadar: computeInitialHealthRadar,
    sanitizeState: sanitizeState,
    sanitizePolicy: sanitizePolicy,
    computePolicyCoordination: computePolicyCoordination,
    generatePreHistory: generatePreHistory,
    checkPolicyGuards: checkPolicyGuards,
    evaluateForwardGuidance: evaluateForwardGuidance,
    evaluateTerminalCollapse: evaluateTerminalCollapse,
    computeTransmissionLags: computeTransmissionLags,
    stepMacro: stepMacro,
    predictGhostStep: predictGhostStep,
    computeFanProjection: computeFanProjection,
    computeIRF: computeIRF,
    analyzePostMortem: analyzePostMortem,
    simulateMonomorphismBot: simulateMonomorphismBot,
    auditScenario: auditScenario,
    autoCalibrateScenario: autoCalibrateScenario,
    estimateFxReserves: estimateFxReserves,
    formatReserves: formatReserves,
    SCORECARD_WEIGHTS: SCORECARD_WEIGHTS,
    computeLetterGrade: computeLetterGrade,
    computeScorecard: computeScorecard
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.EconChessMath = api;
})(typeof window !== 'undefined' ? window : globalThis);
