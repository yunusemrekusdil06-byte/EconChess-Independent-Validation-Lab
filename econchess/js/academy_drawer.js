/* === academy_drawer.js === */
/**
 * EconChess Platform v1.8.5 — 100% Bilingual (TR | EN) Academy Drawer,
 * 18 KaTeX Equations, 25-Variable Dictionary, Global i18n Switcher & Data Sources / Session Panel.
 * Strictly TR | EN only. Zero Emojis. Zero Monomorphism/Polymorphism/BYOK/Provider Leaks.
 */
(function (root) {
  'use strict';

  var activeDrawerTab = 'manifesto';
  var _drawerAppRef = null;

  var EQUATIONS_18 = [
    { eq: '(1)',  groupTr: 'I. Prosedürel Ülke ve Ekonometrik İmpütasyon', groupEn: 'I. Procedural Country & Econometric Imputation', titleTr: 'Şartlı Ekonometrik Tamamlama (Cholesky İmpütasyon)', titleEn: 'Conditional Econometric Imputation (Cholesky)', tex: '\\mathbb{E}[S_{\\text{miss}} \\mid S_{\\text{obs}}] = \\mu_{\\text{miss}} + \\Sigma_{12}\\Sigma_{22}^{-1}(S_{\\text{obs}} - \\mu_{\\text{obs}})' },
    { eq: '(2)',  groupTr: 'I. Prosedürel Ülke ve Ekonometrik İmpütasyon', groupEn: 'I. Procedural Country & Econometric Imputation', titleTr: '7 Boyutlu Başlangıç Ülke Durum Vektörü', titleEn: '7-Dimensional Initial Economy State Vector', tex: 'S_0 = \\begin{bmatrix} \\pi_0 & G_0 & d_0 & \\text{Res}_0 & \\text{CDS}_0 & i_0 & \\tilde{Y}_0 \\end{bmatrix}^{\\top}' },
    { eq: '(3)',  groupTr: 'I. Prosedürel Ülke ve Ekonometrik İmpütasyon', groupEn: 'I. Procedural Country & Econometric Imputation', titleTr: 'Kovaryans Ayrışımı ile Prosedürel Ülke Üretimi', titleEn: 'Procedural Country Generation via Covariance Decomposition', tex: '\\Sigma = L L^{\\top}, \\qquad S_0 = \\mu + L Z, \\qquad Z \\sim \\mathcal{N}(0, I_7)' },
    { eq: '(4)',  groupTr: 'I. Prosedürel Ülke ve Ekonometrik İmpütasyon', groupEn: 'I. Procedural Country & Econometric Imputation', titleTr: 'Altıgen Makro Sağlık Radarı — Fiyat ve Eşitlik', titleEn: 'Hexagonal Macro Health Radar — Price & Equality', tex: 'S_\\pi^{\\text{init}} = 100 - \\min(100,\\, 1.2\\,\\pi_0^{\\%}), \\qquad S_G^{\\text{init}} = 100(1 - G_0)' },
    { eq: '(5)',  groupTr: 'I. Prosedürel Ülke ve Ekonometrik İmpütasyon', groupEn: 'I. Procedural Country & Econometric Imputation', titleTr: 'Altıgen Makro Sağlık Radarı — Borç ve Rezerv', titleEn: 'Hexagonal Macro Health Radar — Debt & Reserves', tex: 'S_d^{\\text{init}} = 100 - \\min(100,\\, 0.7\\,d_0^{\\%}), \\qquad S_{\\text{Res}}^{\\text{init}} = \\min(100,\\, 8\\,\\text{Res}_0)' },
    { eq: '(6)',  groupTr: 'I. Prosedürel Ülke ve Ekonometrik İmpütasyon', groupEn: 'I. Procedural Country & Econometric Imputation', titleTr: 'Altıgen Makro Sağlık Radarı — CDS ve Çıktı Açığı', titleEn: 'Hexagonal Macro Health Radar — CDS & Output Gap', tex: 'S_{\\text{CDS}}^{\\text{init}} = 100 - \\min(100,\\, \\text{CDS}_0/10), \\qquad S_Y^{\\text{init}} = \\text{clip}(50 + 10\\,\\tilde{Y}_0^{\\%},\\, 0,\\, 100)' },

    { eq: '(7)',  groupTr: 'II. Çekirdek Makroekonomik Denge Motoru', groupEn: 'II. Core Macroeconomic Equilibrium Engine', titleTr: 'Açık Ekonomi IS Eğrisi (2 Çeyrek Aktarım Gecikmeli)', titleEn: 'Open-Economy IS Curve (2-Quarter Transmission Lag)', tex: 'Y_t = C_t(Y_{d,t}, \\text{MPC}_j, \\text{DSTI}_{j,t}) + I_t(r_t^{\\text{eff}}, \\text{CDS}_t) + G_t + NX_t(e_t), \\quad r_t^{\\text{eff}} = 0.20 r_t + 0.50 r_{t-1} + 0.30 r_{t-2}' },
    { eq: '(8)',  groupTr: 'II. Çekirdek Makroekonomik Denge Motoru', groupEn: 'II. Core Macroeconomic Equilibrium Engine', titleTr: '1.000 Yapay Zekâ Ajanı Toplam Tüketimi', titleEn: 'Aggregate Consumption of 1,000 Heterogeneous Households', tex: 'C_t = \\sum_{j=1}^{N} \\left(c_{0,j} + c_{1,j} Y_{d,j,t}(1 - \\text{DSTI}_{j,t})\\right)' },
    { eq: '(9)',  groupTr: 'II. Çekirdek Makroekonomik Denge Motoru', groupEn: 'II. Core Macroeconomic Equilibrium Engine', titleTr: 'Beklenti Destekli Dinamik Phillips Eğrisi', titleEn: 'Expectations-Augmented Dynamic Phillips Curve', tex: '\\pi_t = \\beta \\mathbb{E}_t[\\pi_{t+1}] + \\kappa(Y_t - Y_t^p) + \\gamma \\Delta \\ln(E_t) + \\theta\\,\\text{CostShock}_t' },
    { eq: '(10)', groupTr: 'II. Çekirdek Makroekonomik Denge Motoru', groupEn: 'II. Core Macroeconomic Equilibrium Engine', titleTr: 'Açık Ekonomi Korunmasız Faiz Paritesi (UIP)', titleEn: 'Open-Economy Uncovered Interest Parity (UIP)', tex: '1 + i_t = (1 + i_t^*)\\frac{\\mathbb{E}_t[E_{t+1}]}{E_t} + \\frac{\\text{CDS}_t}{10000}' },
    { eq: '(11)', groupTr: 'II. Çekirdek Makroekonomik Denge Motoru', groupEn: 'II. Core Macroeconomic Equilibrium Engine', titleTr: 'Taylor Para Politikası Kuralı', titleEn: 'Taylor Monetary Policy Rule', tex: 'i_t = r_t^* + \\pi_t + \\phi_\\pi(\\pi_t - \\pi^*) + \\phi_y \\tilde{Y}_t' },
    { eq: '(12)', groupTr: 'II. Çekirdek Makroekonomik Denge Motoru', groupEn: 'II. Core Macroeconomic Equilibrium Engine', titleTr: 'Para ve Kredi Çarpanı Mekanizması', titleEn: 'Money & Credit Multiplier Mechanism', tex: 'k = \\frac{1 + c}{c + \\text{RRR}_t + e_{\\text{res}}}, \\qquad \\text{CreditSupply}_t = f(\\text{Corridor}_t, \\text{RRR}_t, \\text{NPL}_t)' },
    { eq: '(13)', groupTr: 'II. Çekirdek Makroekonomik Denge Motoru', groupEn: 'II. Core Macroeconomic Equilibrium Engine', titleTr: 'Kamu Borç Dinamiği ve Birincil Denge', titleEn: 'Public Debt Dynamics & Primary Balance', tex: 'd_t = \\left(\\frac{1 + r_t}{1 + g_t}\\right) d_{t-1} - pb_t, \\qquad pb_t = \\frac{T_t - G_t}{Y_t}' },

    { eq: '(14)', groupTr: 'III. Yapay Zekâ Ajanları Türetimi (1.000 Ajan)', groupEn: 'III. Heterogeneous Household Synthesis (1,000 Households)', titleTr: 'Gini Kalibreli Log-Normal Gelir Dağılımı', titleEn: 'Gini-Calibrated Log-Normal Income Distribution', tex: '\\sigma_y = \\sqrt{2}\\,\\Phi^{-1}\\!\\left(\\frac{G_0 + 1}{2}\\right), \\qquad Y_{d,j,0} = \\exp(\\mu_y + \\sigma_y Z_j), \\quad Z_j \\sim \\mathcal{N}(0,1)' },

    { eq: '(15)', groupTr: 'IV. 4 Eksenli Makro Performans Karnesi', groupEn: 'IV. 4-Axis Macro Performance Scorecard', titleTr: 'Fiyat İstikrarı Puanı (Ağırlık %35)', titleEn: 'Price Stability Score (Weight 35%)', tex: 'S_\\pi^{\\text{final}} = \\max\\!\\left(0,\\; 100 - \\frac{1.5}{T}\\sum_{t=1}^{T} |\\pi_t^{\\%} - \\pi^{*\\%}|\\right)' },
    { eq: '(16)', groupTr: 'IV. 4 Eksenli Makro Performans Karnesi', groupEn: 'IV. 4-Axis Macro Performance Scorecard', titleTr: 'Büyüme ve İstihdam Puanı (Ağırlık %25)', titleEn: 'Growth & Employment Score (Weight 25%)', tex: 'S_Y^{\\text{final}} = \\text{clip}\\!\\left(50 + 10\\,\\bar{g}_Y^{\\%} - 2\\,\\bar{u}_t^{\\%},\\; 0,\\; 100\\right)' },
    { eq: '(17)', groupTr: 'IV. 4 Eksenli Makro Performans Karnesi', groupEn: 'IV. 4-Axis Macro Performance Scorecard', titleTr: 'Mali Disiplin ve Maastricht Puanı (Ağırlık %20)', titleEn: 'Fiscal Discipline & Maastricht Score (Weight 20%)', tex: 'S_d^{\\text{final}} = \\max\\!\\left(0,\\; 100 - 1.2(d_T^{\\%} - d_0^{\\%}) - \\text{Penalty}(d_T^{\\%} > 60)\\right)' },
    { eq: '(18)', groupTr: 'IV. 4 Eksenli Makro Performans Karnesi', groupEn: 'IV. 4-Axis Macro Performance Scorecard', titleTr: 'Gelir Adaleti ve Refah Puanı (Ağırlık %20)', titleEn: 'Income Equality & Welfare Score (Weight 20%)', tex: 'S_G^{\\text{final}} = \\max\\!\\left(0,\\; 100(1 - G_T) - 30 \\cdot \\text{NPL\\_Crisis\\_Ratio}\\right)' },
    { eq: '(19)', groupTr: 'V. Dış Ticaret Politikası ve J-Eğrisi Dengesi', groupEn: 'V. Foreign Trade Policy & J-Curve Dynamics', titleTr: 'Dış Ticaret Dengesi ve Misilleme Esnekliği', titleEn: 'Trade Balance & Tariff Retaliation Elasticity', tex: 'NX_t = 0.66\\,NX_{t-1} + 0.34\\!\\left(NX_{t-1} + 0.10\\,\\Delta e_t - 0.20\\,\\tilde{Y}_t + 0.14(\\tau_t - 6) + 0.18(s_t - 2) - 0.85\\,R_t\\right)' },
    { eq: '(20)', groupTr: 'V. Dış Ticaret Politikası ve J-Eğrisi Dengesi', groupEn: 'V. Foreign Trade Policy & J-Curve Dynamics', titleTr: 'Gümrük Tarifesi Maliyet Geçişkenliği ve Ticaret Hadleri', titleEn: 'Tariff Cost-Push Pass-Through & Terms of Trade', tex: '\\pi_t^{\\text{tariff}} = 0.11(\\tau_t - 6)_+, \\qquad \\text{ToT}_t = \\text{ToT}_{t-1} + 0.18(\\tau_t - 6) - 1.4\\,R_t - 0.12\\,\\Delta e_t' },

    { eq: '(21)', groupTr: 'VI. Davranışsal Kredibilite, Ajan Güveni ve Aktarım Kanalları', groupEn: 'VI. Behavioral Credibility, Agent Trust & Transmission', titleTr: 'Asimetrik Politika Güveni Histerezisi (Hızlı Kayıp / Yavaş Kazanım)', titleEn: 'Asymmetric Policy Trust Hysteresis (Fast Loss / Slow Recovery)', tex: '\\Delta T_t = -14\\,\\mathbb{I}_{\\text{FG\\_breach}} - 6\\,\\mathbb{I}_{r_t < -3 \\land \\pi_t > 10} + 3\\,\\mathbb{I}_{r_t \\ge 0} + \\Delta T_t^{\\text{Term2}}' },
    { eq: '(22)', groupTr: 'VI. Davranışsal Kredibilite, Ajan Güveni ve Aktarım Kanalları', groupEn: 'VI. Behavioral Credibility, Agent Trust & Transmission', titleTr: 'Ajanlar (Hanehalkı & Sektörler) Politika Güven Formülü', titleEn: 'Agents (Household & Sector) Policy Trust Formula', tex: 'T_{j,t}^{\\text{agent}} = \\text{clip}\\!\\left(0.45\\,T_{j,t}^{\\text{hh}} + 0.55\\,T_t^{\\text{macro}},\\; 5,\\; 98\\right), \\quad \\Delta T_{j,t}^{\\text{hh}} = -5\\,\\mathbb{I}_{\\text{stress}>68} + 3\\,\\mathbb{I}_{\\text{stress}<42}' },
    { eq: '(23)', groupTr: 'VI. Davranışsal Kredibilite, Ajan Güveni ve Aktarım Kanalları', groupEn: 'VI. Behavioral Credibility, Agent Trust & Transmission', titleTr: 'Beklenti Rejimi ve Uyarlanabilir Enflasyon Ağırlığı', titleEn: 'Expectation Regime & Adaptive Inflation Weight', tex: '\\mathbb{E}_t[\\pi_{t+1}] = \\omega(T_{t-1})\\,\\pi_t + (1 - \\omega(T_{t-1}))\\,\\pi^* + \\Delta_{\\text{FG}}, \\quad \\text{Rejim: } T\\ge 68\\;(\\text{Rasyonel}),\\; 45\\le T<68\\;(\\text{Karma}),\\; T<45\\;(\\text{Uyarlanabilir})' },
    { eq: '(24)', groupTr: 'VI. Davranışsal Kredibilite, Ajan Güveni ve Aktarım Kanalları', groupEn: 'VI. Behavioral Credibility, Agent Trust & Transmission', titleTr: 'Kırık Kredi Aktarım Mekanizması ve Ticari Kredi Makası', titleEn: 'Broken Credit Transmission & Commercial Loan Spread', tex: 'i_t^{\\text{comm}} = i_t^{\\text{eff}} + \\text{Spread}_{\\text{base}} + \\alpha_{\\text{CDS}}\\frac{\\text{CDS}_t}{100} + \\alpha_{\\text{NPL}}\\text{NPL}_t + \\alpha_{\\text{RRR}}\\text{RRR}_t' },
    { eq: '(25)', groupTr: 'VI. Davranışsal Kredibilite, Ajan Güveni ve Aktarım Kanalları', groupEn: 'VI. Behavioral Credibility, Agent Trust & Transmission', titleTr: 'Mutfak Enflasyonu ve Hane Tüketim İndeksi', titleEn: 'Kitchen Inflation & Household Consumption Index', tex: 'c_{j,t}^{\\text{idx}} = \\text{clip}\\!\\left(1.06 - \\frac{\\text{Stress}_{j,t}}{180} - 0.015\\,h_{j,t} - 0.06\\,\\mathbb{I}_{\\text{def}},\\; 0.55,\\; 1.22\\right)' },

    { eq: '(26)', groupTr: 'VII. İstihdam, Maliye, Bankacılık ve Siyasi Ekonomi Katmanı', groupEn: 'VII. Labor, Fiscal, Banking & Political Economy Layer', titleTr: 'Okun Yasası ve Vergi Kaması İşsizlik Dinamiği', titleEn: 'Okun Law & Labor Tax-Wedge Unemployment Dynamics', tex: 'u_t = u_{t-1} - \\omega_{\\text{Okun}}(g_t - g_t^p) + \\lambda_{\\tau}\\,\\Delta \\tau_{\\text{wedge}}' },
    { eq: '(27)', groupTr: 'VII. İstihdam, Maliye, Bankacılık ve Siyasi Ekonomi Katmanı', groupEn: 'VII. Labor, Fiscal, Banking & Political Economy Layer', titleTr: 'Laffer Eğrisi ve Vergi Matrahı Erozyonu', titleEn: 'Laffer Curve & Tax Base Erosion', tex: 'T_t = \\tau_t Y_t \\cdot \\left(1 - \\phi_L \\max(0,\\, \\tau_t - \\tau^*)^2\\right)' },
    { eq: '(28)', groupTr: 'VII. İstihdam, Maliye, Bankacılık ve Siyasi Ekonomi Katmanı', groupEn: 'VII. Labor, Fiscal, Banking & Political Economy Layer', titleTr: 'Bankacılık Sermaye Yeterliliği (CAR) ve NPL Geri Beslemesi', titleEn: 'Banking Capital Adequacy (CAR) & NPL Feedback', tex: '\\text{CAR}_t = \\text{CAR}_{t-1} + \\eta_{\\text{NIM}}\\text{NIM}_t - \\eta_{\\text{NPL}}\\Delta \\text{NPL}_t' },
    { eq: '(29)', groupTr: 'VII. İstihdam, Maliye, Bankacılık ve Siyasi Ekonomi Katmanı', groupEn: 'VII. Labor, Fiscal, Banking & Political Economy Layer', titleTr: 'Siyasi Ekonomi Kamuoyu Baskı Endeksi ve Sürtünme Eşiği', titleEn: 'Political Economy Public Pressure Index & Friction Threshold', tex: 'P_t^{\\text{press}} = \\text{clip}\\!\\left(\\alpha_1 \\pi_t^{\\text{kitchen}} + \\alpha_2 u_t + \\alpha_3 \\overline{\\text{Stress}}_t,\\; 0,\\; 100\\right), \\quad P_t^{\\text{press}} > 70 \\implies \\text{Mali Gevşeme Baskısı}' },
    { eq: '(30)', groupTr: 'VII. İstihdam, Maliye, Bankacılık ve Siyasi Ekonomi Katmanı', groupEn: 'VII. Labor, Fiscal, Banking & Political Economy Layer', titleTr: 'Belirsizlik Konisi (Fan Chart) ve 2. Dönem (16 Çeyrek) Sürekliliği', titleEn: 'Stochastic Fan Chart Cone & Term-2 (16Q) Continuity', tex: '\\sigma_{t+h} = \\sigma_0 \\sqrt{h}\\left(1 + \\theta_c\\left(1 - \\frac{T_t}{100}\\right)\\right), \\qquad S_8^{\\text{Term1}} \\longrightarrow S_9^{\\text{Term2}}' },
    { eq: '(31)', groupTr: 'VII. İstihdam, Maliye, Bankacılık ve Siyasi Ekonomi Katmanı', groupEn: 'VII. Labor, Fiscal, Banking & Political Economy Layer', titleTr: 'Getiri Eğrisi (Faizlerin Vade Yapısı ve 10Y–2Y Spread)', titleEn: 'Yield Curve (Term Structure of Interest Rates & 10Y–2Y Spread)', tex: 'y(\\tau) = w(\\tau)\\,i_t + (1 - w(\\tau))\\,i_t^{\\text{LR}} + \\text{TP}(\\tau;\\;\\text{CDS}_t,\\;d_t,\\;C_t), \\qquad \\text{Spread}_{10-2} = (y_{10Y} - y_{2Y}) \\times 100' }
  ];

  var DATA_DICTIONARY = [
    { id: 1, cat: 'macro', nameTr: 'Reel Gayrisafi Yurt İçi Hasıla (Y<sub>t</sub>)', nameEn: 'Real Gross Domestic Product (Y<sub>t</sub>)', defTr: 'Belirli bir dönemde üretilen nihai mal ve hizmetlerin baz yıl fiyatlarıyla toplam reel değeridir.', defEn: 'Total real value of final goods and services produced in a period at constant base-year prices.', tex: 'Y_t = \\sum_{i=1}^{n} P_{i,0}Q_{i,t} = C_t + I_t + G_t + (X_t - M_t)', roleTr: 'Potansiyel çıktının aşılması talep enflasyonunu, düşüşü resesyon ve işsizliği tetikler.', roleEn: 'Exceeding potential output fuels demand-pull inflation; shortfalls trigger recession and job losses.' },
    { id: 2, cat: 'macro', nameTr: 'Manşet Enflasyon (π<sub>t</sub>)', nameEn: 'Headline Inflation (π<sub>t</sub>)', defTr: 'Hanehalkı tüketim sepeti maliyetindeki dönemler arası yüzde değişim oranıdır.', defEn: 'Annualized percentage change in the household consumer basket cost.', tex: '\\pi_t = \\frac{\\text{CPI}_t - \\text{CPI}_{t-1}}{\\text{CPI}_{t-1}} \\times 100', roleTr: 'Reel satın alma gücünü eritir, alt gelir gruplarında tüketimi baskılar ve Merkez Bankasını sıkılaşmaya zorlar.', roleEn: 'Erodes real purchasing power, squeezes low-income households, and pressures the Central Bank to tighten.' },
    { id: 3, cat: 'macro', nameTr: 'Gini Katsayısı ve Palma Oranı (G)', nameEn: 'Gini Coefficient & Palma Ratio (G)', defTr: 'Milli gelirin dağılım adaletini Lorenz eğrisi üzerinden ölçen 0 ile 1 arası eşitsizlik göstergesidir.', defEn: 'Income inequality index from 0 (perfect equality) to 1 (total inequality) derived from the Lorenz curve.', tex: 'G = \\frac{\\sum_{i=1}^{n}\\sum_{j=1}^{n}|y_i - y_j|}{2n^2\\bar{y}} = 1 - 2\\int_0^1 L(p)\\,dp', roleTr: 'Başlangıçtaki 1.000 yapay zekâ ajanının gelir, borç ve varlık dağılım matrisini doğrudan belirler.', roleEn: 'Directly calibrates the initial income, debt, and wealth distribution across all 1,000 households.' },
    { id: 4, cat: 'macro', nameTr: 'Dış Ticaret Dengesi ve Cari Açık (NX<sub>t</sub>)', nameEn: 'Trade Balance & Current Account (NX<sub>t</sub>)', defTr: 'İhracat ile ithalat arasındaki net reel fark ve dış denge göstergesidir.', defEn: 'Net real difference between exports and imports plus external income flows.', tex: 'NX_t = X(e_t, Y_t^*) - M(e_t, Y_t, \\text{MPC}), \\quad e_t = E_t \\cdot P_t^* / P_t', roleTr: 'İthalat bağımlısı sanayici sektörlerin maliyetlerini ve döviz talebini belirler; açık büyüdükçe CDS yükselir.', roleEn: 'Drives import-reliant industrial costs and FX demand; widening deficits lift sovereign CDS spreads.' },
    { id: 5, cat: 'macro', nameTr: 'İşsizlik Oranı ve NAIRU (u<sub>t</sub>)', nameEn: 'Unemployment Rate & NAIRU (u<sub>t</sub>)', defTr: 'İşgücünde iş bulamayanların oranı ile enflasyonu hızlandırmayan doğal işsizlik dengesidir.', defEn: 'Share of the labor force unemployed relative to the non-accelerating inflation rate (NAIRU).', tex: 'u_t = \\frac{U_t}{L_t}\\times 100 \\implies \\pi_t - \\pi_t^e = -\\alpha(u_t - u_t^n)', roleTr: 'Fiili işsizlik doğal oranın altına indiğinde ücret-fiyat sarmalını, yükseldiğinde hane stresini tetikler.', roleEn: 'Below NAIRU it sparks wage-price spirals; above NAIRU it deepens household distress and NPLs.' },
    { id: 6, cat: 'macro', nameTr: 'Potansiyel Çıktı ve Çıktı Açığı (Ỹ<sub>t</sub>)', nameEn: 'Potential Output & Output Gap (Ỹ<sub>t</sub>)', defTr: 'Enflasyon yaratmadan sürdürülebilen azami üretimden oransal sapmadır.', defEn: 'Percentage gap between actual GDP and sustainable non-inflationary potential output.', tex: '\\tilde{Y}_t = \\frac{Y_t - Y_t^p}{Y_t^p}, \\quad Y_t^p = A_t K_t^{\\alpha} L_t^{1-\\alpha}', roleTr: 'Pozitif çıktı açığı ısınmayı ve talep enflasyonunu, negatif çıktı açığı resesyonu gösterir.', roleEn: 'Positive gaps signal overheating and demand inflation; negative gaps indicate recessionary slack.' },

    { id: 7, cat: 'monetary', nameTr: 'Politika Faizi (i<sub>t</sub>)', nameEn: 'Benchmark Policy Rate (i<sub>t</sub>)', defTr: 'Merkez Bankasının 1 hafta vadeli repo gösterge faizidir.', defEn: 'Central Bank primary 1-week repo benchmark policy rate.', tex: 'i_t = r_t^* + \\pi_t + \\phi_\\pi(\\pi_t - \\pi^*) + \\phi_y \\tilde{Y}_t', roleTr: 'Kredi maliyetini, tüketim ertelemesini ve döviz kurunu 2 çeyreklik aktarım gecikmesiyle yönetir.', roleEn: 'Steers credit costs, FX stability, and aggregate demand with a 2-quarter monetary transmission lag.' },
    { id: 8, cat: 'monetary', nameTr: 'Likidite Koridoru (i<sub>borç</sub>, i<sub>kredi</sub>)', nameEn: 'Liquidity Corridor (Borrowing / Lending)', defTr: 'Merkez Bankasının gecelik borç alma ve borç verme faizleri arasındaki marj aralığıdır.', defEn: 'Spread between the Central Bank overnight borrowing and lending rates.', tex: 'i_t^{\\text{borrowing}} \\le i_t^{\\text{overnight}} \\le i_t^{\\text{lending}}', roleTr: 'Ticari bankaların fonlama maliyetini anlık değiştirir; üst bandın yükseltilmesi örtülü sıkılaşma yaratır.', roleEn: 'Adjusts commercial bank funding costs instantly; widening the upper band delivers stealth tightening.' },
    { id: 9, cat: 'monetary', nameTr: 'Zorunlu Karşılık Oranı (RRR<sub>t</sub>)', nameEn: 'Reserve Requirement Ratio (RRR<sub>t</sub>)', defTr: 'Mevduatların Merkez Bankasında bloke edilen kanuni karşılık oranıdır.', defEn: 'Statutory fraction of bank deposits held as required reserves at the Central Bank.', tex: 'k = \\frac{1+c}{c+\\text{RRR}_t+e_{\\text{res}}} \\implies \\Delta M_s = k \\cdot \\Delta MB', roleTr: 'Kaydi para ve ticari bankaların azami kredi hacmini doğrudan denetler.', roleEn: 'Directly controls the money multiplier and commercial bank credit creation capacity.' },
    { id: 10, cat: 'monetary', nameTr: 'CDS Primi (CDS<sub>t</sub>)', nameEn: 'Sovereign CDS Spread (CDS<sub>t</sub>)', defTr: 'Dış borç temerrüt riskine karşı piyasa sigorta primidir (baz puan).', defEn: 'Market insurance premium against sovereign external default risk (basis points).', tex: '\\text{Spread}_t = P_t(\\text{Default})(1-R), \\quad \\text{ExternalRate}_t = i_t^* + \\frac{\\text{CDS}_t}{10000}', roleTr: 'Yabancı yatırımcı sermaye giriş/çıkış kararını ve dış borçlanma maliyetini belirler.', roleEn: 'Governs foreign portfolio capital flows and sovereign external borrowing costs.' },
    { id: 11, cat: 'monetary', nameTr: 'Kur Geçişkenliği (ERPT)', nameEn: 'Exchange Rate Pass-Through (ERPT)', defTr: 'Nominal kur değişimlerinin manşet enflasyon fiyat düzeyine yansıma katsayısıdır.', defEn: 'Sensitivity of domestic headline CPI to nominal exchange rate depreciation.', tex: '\\text{ERPT} = \\frac{\\partial \\ln(P_t)}{\\partial \\ln(E_t)}, \\qquad \\pi_t^{\\text{imported}} = \\gamma \\Delta \\ln(E_t)', roleTr: 'Kur sıçramalarının imalatçı maliyetlerine ve enflasyon beklentilerine geçiş hızını belirler.', roleEn: 'Determines how rapidly FX spikes pass into producer costs and consumer inflation expectations.' },
    { id: 12, cat: 'monetary', nameTr: 'Reel Efektif Döviz Kuru (REER<sub>t</sub>)', nameEn: 'Real Effective Exchange Rate (REER<sub>t</sub>)', defTr: 'Ulusal paranın ticaret ortaklarına göre enflasyon düzeltmeli ağırlıklı nispi değeridir.', defEn: 'Inflation-adjusted trade-weighted value of the domestic currency.', tex: '\\text{REER}_t = \\prod_{i=1}^{N} \\left(\\frac{E_{i,t}P_t}{P_{i,t}^*}\\right)^{w_i}', roleTr: 'İhracatçı ve sanayici sektörlerin küresel fiyat rekabet gücünü belirler.', roleEn: 'Sets international price competitiveness for exporting industrialists.' },
    { id: 13, cat: 'monetary', nameTr: 'Reeskont Kredileri ve Seçici Kontroller (CR<sub>s</sub>)', nameEn: 'Rediscount Credits & Selective Controls', defTr: 'Stratejik ihracat ve üretim sektörlerine yönelik hedefli düşük faizli likidite mekanizmasıdır.', defEn: 'Targeted preferential liquidity quotas directed to exporters and manufacturing SMEs.', tex: 'S_{t,\\text{sector}}^c = k_{\\text{sel}}(i_t^{\\text{market}} - i_{t,\\text{pref}}^{\\text{sector}})^{\\theta_{\\text{sel}}} \\mathbb{I}_{\\text{target}}', roleTr: 'Genel faizler yüksekken ihracat ve sanayi KOBİ sektörlerine nokta atışı finansman sağlar.', roleEn: 'Sustains export and SME production credit even during restrictive policy rate cycles.' },

    { id: 14, cat: 'fiscal', nameTr: 'Bütçe Dengesi ve Birincil Denge (BB_t, PB_t)', nameEn: 'Budget Balance & Primary Balance', defTr: 'Kamu gelir-gider farkı ile faiz giderleri hariç net mali duruş göstergesidir.', defEn: 'Public revenue minus total spending (and primary balance excluding debt interest).', tex: 'BB_t = T_t - G_t - i_t D_{t-1}, \\qquad PB_t = T_t - G_t', roleTr: 'Birincil açık kamu borçlanma ihtiyacını ve özel yatırımları dışlama etkisini (crowding-out) artırır.', roleEn: 'Primary deficits raise public borrowing needs and crowd out private investment.' },
    { id: 15, cat: 'fiscal', nameTr: 'Kamu Borcu / GSYH Oranı (d<sub>t</sub>)', nameEn: 'Public Debt-to-GDP Ratio (d<sub>t</sub>)', defTr: 'Brüt kamu borcunun nominal GSYH içindeki oransal ağırlığıdır.', defEn: 'Gross sovereign debt stock as a percentage of nominal GDP.', tex: 'd_t = \\left(\\frac{1+r_t}{1+g_t}\\right)d_{t-1} - pb_t', roleTr: 'd_t > %60 Maastricht eşiği aşıldığında CDS primini tırmandırır ve mali disiplin puanını düşürür.', roleEn: 'Breaching the 60% Maastricht ceiling elevates CDS risk and penalizes the fiscal score.' },
    { id: 16, cat: 'fiscal', nameTr: 'Vergi Kaması (tau<sub>wedge</sub>)', nameEn: 'Labor Tax Wedge (tau<sub>wedge</sub>)', defTr: 'İşveren toplam işgücü maliyeti ile çalışanın net ücreti arasındaki oransal farktır.', defEn: 'Proportional wedge between employer total labor cost and worker net take-home pay.', tex: '\\tau_{\\text{wedge}} = \\frac{(W_{\\text{gross}} + \\text{PayrollTax}) - W_{\\text{net}}}{W_{\\text{gross}} + \\text{PayrollTax}}', roleTr: 'Asgari ücretli hanelerin kullanılabilir gelirini ve kayıt dışı istihdam eğilimini belirler.', roleEn: 'Directly affects minimum-wage disposable income and informal employment pressure.' },
    { id: 17, cat: 'fiscal', nameTr: 'Otomatik İstikrar Yapıcılar (AS<sub>t</sub>)', nameEn: 'Automatic Fiscal Stabilizers (AS<sub>t</sub>)', defTr: 'Resesyon veya ısınma anında bütçenin vergi ve transferlerle kendiliğinden dengeleyici tepkisidir.', defEn: 'Built-in countercyclical budget adjustments in taxes and transfers over the cycle.', tex: 'AS_t = \\eta_T \\tilde{Y}_t T_0 - \\eta_G \\tilde{Y}_t G_0', roleTr: 'Kriz anında alt gelir gruplarının tüketiminin tamamen çökmesini önleyen mali emniyet supabıdır.', roleEn: 'Acts as a fiscal safety valve preventing complete consumption collapse during downturns.' },

    { id: 18, cat: 'household', nameTr: 'Marjinal Tüketim Eğilimi (MPC<sub>j</sub>)', nameEn: 'Marginal Propensity to Consume (MPC<sub>j</sub>)', defTr: 'Ek kullanılabilir gelirin tüketime dönüşme oranıdır.', defEn: 'Fraction of additional disposable income spent on consumption.', tex: '\\text{MPC}_j = \\frac{dC_j}{dY_{d,j}} = c_{1,j}', roleTr: 'Alt gelirlerde daha yüksek (MPC_alt > MPC_üst) olarak harcama çarpanını çalıştırır.', roleEn: 'Higher among lower-income households, amplifying the aggregate spending multiplier.' },
    { id: 19, cat: 'household', nameTr: 'Borç Servisinin Gelire Oranı (DSTI_j,t)', nameEn: 'Debt Service-to-Income Ratio (DSTI)', defTr: 'Aylık anapara ve faiz ödemelerinin hanehalkı net gelirine oranıdır.', defEn: 'Share of household disposable income devoted to debt principal and interest payments.', tex: '\\text{DSTI}_{j,t} = \\frac{\\sum_k \\text{PMT}_{k,j,t}}{Y_{d,j,t}}', roleTr: 'DSTI > 0.50 eşiği aşıldığında haneler finansal sıkışıklık yaşar, tüketimi keser ve temerrüt riskine girer.', roleEn: 'Crossing 50% triggers severe household cash-flow distress, spending cuts, and default risk.' },
    { id: 20, cat: 'household', nameTr: 'Kredi / Değer Oranı (LTV)', nameEn: 'Loan-to-Value Cap (LTV)', defTr: 'Teminat varlık değerine göre kullanılabilecek azami kredi oranını kısıtlar.', defEn: 'Macroprudential ceiling on loan principal relative to collateral value.', tex: '\\text{LTV} = \\frac{\\text{Loan}_{\\max}}{\\text{Value}_{\\text{asset}}} \\le \\overline{\\text{LTV}}', roleTr: 'Gayrimenkul balonlarını denetler ve orta sınıfın konut/kredi talebini yönlendirir.', roleEn: 'Contains real-estate bubbles and regulates middle-class mortgage demand.' },
    { id: 21, cat: 'household', nameTr: 'Takipteki Krediler Oranı (NPL<sub>t</sub>)', nameEn: 'Non-Performing Loans Ratio (NPL<sub>t</sub>)', defTr: '90 günden fazla gecikmiş batık kredilerin toplam kredi hacmine oranıdır.', defEn: 'Share of bank loans overdue by more than 90 days.', tex: '\\text{NPL}_t = \\frac{\\sum_j \\mathbb{I}(\\text{Overdue}_j > 90) L_j}{\\sum_j L_j} \\times 100', roleTr: 'Yükseldiğinde ticari bankaları kredi daralmasına (credit crunch) iter.', roleEn: 'Rising NPLs erode bank capital and trigger commercial credit crunches.' },
    { id: 22, cat: 'household', nameTr: 'Net Faiz Marjı (NIM<sub>t</sub>)', nameEn: 'Net Interest Margin (NIM<sub>t</sub>)', defTr: 'Banka faiz gelir-gider farkının getirili varlıklara oranıdır.', defEn: 'Difference between bank interest income and funding expense over earning assets.', tex: '\\text{NIM}_t = \\frac{\\text{InterestIncome}_t - \\text{InterestExpense}_t}{\\text{EarningAssets}_t}', roleTr: 'Bankacılık sektörünün kârlılık ve sermaye yeterlilik (CAR) sağlığını ölçer.', roleEn: 'Tracks banking profitability and capital adequacy resilience.' },
    { id: 23, cat: 'household', nameTr: 'Servet Etkisi ve Likidite Kısıtı', nameEn: 'Wealth Effect & Liquidity Constraint', defTr: 'Varlık fiyatı değişiminin tüketime etkisi ve azami borçlanma sınırıdır.', defEn: 'Impact of asset valuation shifts on consumption under borrowing ceilings.', tex: 'C_{j,t} = \\alpha_C Y_{d,j,t} + \\psi_W A_{j,t}, \\qquad B_{j,t} \\le \\bar{B}_j', roleTr: 'Yüksek gelirli haneler servet etkisiyle, düşük gelirli haneler katı likidite kısıtıyla hareket eder.', roleEn: 'Affluent households react via wealth channels while low-income households face tight liquidity limits.' },
    { id: 24, cat: 'household', nameTr: 'Enflasyon Algısı ve Beklenti Katılığı', nameEn: 'Inflation Perception & Expectation Stickiness', defTr: 'Hissedilen enflasyon ile geleceğe dönük beklenti oluşum mekanizmasıdır.', defEn: 'Formation of forward inflation expectations anchored by Central Bank credibility.', tex: '\\mathbb{E}_t[\\pi_{t+1}] = \\lambda \\pi_{t+1}^e + (1-\\lambda)\\pi_t^{\\text{perceived}}', roleTr: 'Merkez Bankası itibarı düştüğünde lambda sıfıra yaklaşır ve faiz artışı beklentileri kırmakta zorlanır.', roleEn: 'When credibility drops, expectations unanchor and disinflation becomes costlier.' },
    { id: 25, cat: 'household', nameTr: 'Risk İştahı ve Zaman Tercihi (beta_j, gamma_j)', nameEn: 'Risk Aversion & Time Preference', defTr: 'Dönemler arası tüketim tercihi ve göreli riskten kaçınma katsayılarıdır.', defEn: 'Intertemporal discount factor and relative risk aversion coefficients.', tex: 'U(C_{j,t}) = \\mathbb{E}_t \\sum_{k=0}^{\\infty} \\beta_j^k \\frac{C_{j,t+k}^{1-\\gamma_j} - 1}{1-\\gamma_j}', roleTr: 'Kriz anında hanelerin mevduata, dövize veya acil tüketime yönelimini belirler.', roleEn: 'Determines shifts between deposits, FX hoarding, and precautionary saving in crises.' }
,
    { id: 26, cat: 'macro', nameTr: 'Gümrük Tarifesi ve Misilleme Esnekliği (τ<sub>t</sub>)', nameEn: 'Import Tariff Rate & Retaliation Elasticity (τ<sub>t</sub>)', defTr: 'İthal mallara uygulanan ortalama gümrük vergisi oranı ve yüksek koruma eşiğinde (%12+) devreye giren dış ticaret misilleme katsayısıdır.', defEn: 'Average customs duty on imports plus partner retaliation elasticity triggered above the 12% protectionism threshold.', tex: 'R_t = 0.14\\max(0,\\, \\tau_{t-1} - 12), \\qquad \\pi_t^{\\text{tariff}} = 0.11(\\tau_t - 6)_+', roleTr: 'Kısa vadede ithalatı frenleyip gümrük geliri sağlar; ancak ithal girdi maliyetini şişirip enflasyonu artırır ve ihracatçıya misilleme riski doğurur.', roleEn: 'Temporarily curbs imports and boosts customs revenue, but raises imported inflation and exposes exporters to partner retaliation.' },
    { id: 27, cat: 'fiscal', nameTr: 'İhracat Teşviki ve Dış Ticaret Hadleri (s<sub>t</sub>, ToT<sub>t</sub>)', nameEn: 'Export Subsidy & Terms of Trade (s<sub>t</sub>, ToT<sub>t</sub>)', defTr: 'İhracatçıya verilen vergi iadesi/teşvik oranı ile ihracat-ithalat nispi fiyat endeksidir.', defEn: 'Direct fiscal export rebate rate alongside the ratio of export to import price indices.', tex: '\\text{ToT}_t = \\frac{P_t^{X}}{P_t^{M}}\\times 100, \\qquad \\Delta PB_t = -0.11\\,s_t', roleTr: 'Dış ticaret dengesini ve ihracatçı sanayici kârlılığını desteklerken kamu bütçesi üzerinde doğrudan teşvik harcaması oluşturur.', roleEn: 'Supports net exports and exporter competitiveness while adding direct subsidy outlays to the fiscal balance.' },
    { id: 28, cat: 'macro', nameTr: 'Stagflasyon (Durgunluk + Enflasyon)', nameEn: 'Stagflation (Stagnation + Inflation)', defTr: 'Ekonomik büyümenin durması veya daralması (yüksek işsizlik) ile yüksek enflasyonun aynı anda yaşanmasıdır.', defEn: 'Simultaneous occurrence of stagnant or contracting output (high unemployment) alongside high inflation.', tex: 'g_t \\le 0 \\;\\land\\; \\pi_t \\gg \\pi^*', roleTr: 'Arz şokları veya kırılmış kredibilite sonucu oluşur; faiz artırımı büyümeyi, faiz indirimi enflasyonu bozduğu için politika yapıcıyı en zor ikilemde bırakır.', roleEn: 'Triggered by supply shocks or broken credibility; traps policymakers because rate hikes deepen recession while cuts fuel inflation.' },
    { id: 29, cat: 'macro', nameTr: 'Dezenflasyon ve Deflasyon Farkı', nameEn: 'Disinflation vs. Deflation', defTr: 'Dezenflasyon enflasyon hızının düşmesidir (fiyatlar yine artar ama daha yavaş); deflasyon ise genel fiyat düzeyinin eksiye düşmesidir.', defEn: 'Disinflation is a slowdown in the rate of inflation; deflation is an outright negative decline in the general price level.', tex: '\\text{Dezenflasyon: } 0 < \\pi_t < \\pi_{t-1}, \\qquad \\text{Deflasyon: } \\pi_t < 0', roleTr: 'Sağlıklı istikrar programı dezenflasyonu hedefler; deflasyon ise borcun reel yükünü ağırlaştırıp tüketimi erteleterek ekonomiyi kilitleyebilir.', roleEn: 'Healthy stabilization targets disinflation, whereas deflation inflates real debt burdens and delays private spending.' },
    { id: 30, cat: 'macro', nameTr: 'Mutfak Enflasyonu (Hissedilen Enflasyon)', nameEn: 'Kitchen Inflation (Perceived CPI)', defTr: 'Gıda, kira, ulaşım ve enerji gibi zorunlu harcama kalemlerindeki fiyat artışının alt ve orta gelirli hanelerde yarattığı hissedilen enflasyondur.', defEn: 'Perceived inflation experienced by households from essential basket items such as food, rent, transit, and energy.', tex: '\\pi_{j,t}^{\\text{kitchen}} = \\pi_t + \\psi_j\\Delta\\ln(E_t) + \\delta_{\\text{food}}', roleTr: 'Manşet enflasyondan daha yüksek seyreder; asgari ücretli ve emekli hanelerin stresini ve kamuoyu baskı endeksini doğrudan tırmandırır.', roleEn: 'Typically exceeds headline CPI, directly driving stress among minimum-wage and pensioner households and raising public pressure.' },
    { id: 31, cat: 'macro', nameTr: 'Çekirdek Enflasyon (Core CPI)', nameEn: 'Core Inflation (Core CPI)', defTr: 'Mevsimsel ve dışsal oynaklığı yüksek işlenmemiş gıda ile enerji kalemleri dışarıda bırakılarak ölçülen kalıcı enflasyon eğilimidir.', defEn: 'Underlying persistent inflation trend excluding volatile unprocessed food and energy prices.', tex: '\\pi_t^{\\text{core}} = \\pi_t - w_{\\text{food}}\\pi_t^{\\text{food}} - w_{\\text{energy}}\\pi_t^{\\text{energy}}', roleTr: 'Merkez Bankasının geçici arz şokları ile kalıcı talep baskısını ayırt etmesine yardımcı olur.', roleEn: 'Helps the Central Bank distinguish temporary supply shocks from persistent demand-driven price pressures.' },
    { id: 32, cat: 'macro', nameTr: 'Okun Yasası', nameEn: 'Okun Law', defTr: 'Reel GSYH büyümesinin potansiyel büyümeden sapması ile işsizlik oranındaki değişim arasındaki ters yönlü ampirik ilişkidir.', defEn: 'Empirical inverse relationship between deviations of real GDP growth from potential and changes in the unemployment rate.', tex: '\\Delta u_t = -\\omega_{\\text{Okun}}(g_t - g_t^p)', roleTr: 'Sıkı para politikası büyümeyi potansiyelin altına çektiğinde işsizliğin ne hızla yükseleceğini belirler.', roleEn: 'Determines how rapidly unemployment rises when restrictive policy pushes GDP growth below potential.' },
    { id: 33, cat: 'macro', nameTr: 'İkiz Açık (Twin Deficits)', nameEn: 'Twin Deficits', defTr: 'Bir ekonomide hem kamu bütçe açığının hem de cari işlemler açığının eş zamanlı ve kalıcı biçimde yüksek seyretmesidir.', defEn: 'Simultaneous and persistent public budget deficits alongside current account deficits.', tex: 'CA_t = (S_p - I_p) + (T_t - G_t) < 0', roleTr: 'Kamu harcaması aşırı artırıldığında iç talep ithalatı patlatır; hem borç/GSYH hem cari açık birlikte bozulup CDS primini zıplatır.', roleEn: 'Excessive public spending surges imports, deteriorating both debt-to-GDP and the current account while lifting CDS spreads.' },
    { id: 34, cat: 'macro', nameTr: 'Sermaye Akımları ve Ani Duruş (Sudden Stop)', nameEn: 'Capital Flows & Sudden Stop', defTr: 'Yabancı portföy ve kredi girişlerinin ülke risk primi veya güven kaybı nedeniyle aniden kesilip tersine dönmesidir.', defEn: 'Abrupt halt and reversal of foreign portfolio and credit inflows triggered by rising sovereign risk or lost credibility.', tex: '\\Delta \\text{Res}_t = CA_t + KA_t, \\qquad KA_t \\ll 0 \\implies \\text{Ani Duruş}', roleTr: 'CDS yükseldiğinde veya reel faiz derin eksiye indiğinde sermaye çıkışı başlar, rezervler hızla erir ve kur şoku tetiklenir.', roleEn: 'Triggered when CDS surges or real rates turn deeply negative, rapidly draining FX reserves and sparking currency shocks.' },
    { id: 35, cat: 'macro', nameTr: 'Belirsizlik Konisi (Fan Chart)', nameEn: 'Fan Chart (Uncertainty Cone)', defTr: 'Gelecek çeyreklere yönelik enflasyon ve büyüme tahminlerinin %50, %80 ve %95 güven bantlarıyla yelpaze biçiminde gösterimidir.', defEn: 'Probabilistic forecast bands (50%, 80%, 95%) showing widening macroeconomic uncertainty across future quarters.', tex: '\\sigma_{t+h} = \\sigma_0\\sqrt{h}\\left(1 + \\theta_c(1 - T_t/100)\\right)', roleTr: 'Merkez Bankası güveni düştükçe koni genişler; yani aynı politika kararının sonuçları çok daha öngörülemez hâle gelir.', roleEn: 'Widens as Central Bank credibility falls, signaling that identical policy moves carry much higher forecast dispersion.' },

    { id: 36, cat: 'monetary', nameTr: 'Reel Faiz ve Fisher Denklemi', nameEn: 'Real Interest Rate & Fisher Equation', defTr: 'Nominal politika faizinden beklenen enflasyon arındırıldığında kalan gerçek getiri veya gerçek borçlanma maliyetidir.', defEn: 'True inflation-adjusted return or borrowing cost obtained by subtracting expected inflation from the nominal policy rate.', tex: 'r_t \\approx i_t - \\mathbb{E}_t[\\pi_{t+1}], \\qquad 1 + r_t = \\frac{1 + i_t}{1 + \\pi_t^e}', roleTr: 'Enflasyonu düşürmek için politika faizinin tek başına yüksek olması yetmez; beklenen enflasyonun üzerinde pozitif reel faiz verilmelidir.', roleEn: 'High nominal rates alone cannot curb inflation; positive real rates above expected inflation are required to cool demand.' },
    { id: 37, cat: 'monetary', nameTr: 'Sözlü Yönlendirme (Şahin / Nötr / Güvercin)', nameEn: 'Forward Guidance (Hawkish / Neutral / Dovish)', defTr: 'Merkez Bankasının gelecek faiz patikasına dair piyasaya verdiği niyet sinyalidir: Şahin sıkılaşma, Güvercin gevşeme, Nötr veri odaklı bekleme mesajıdır.', defEn: 'Central Bank communication signaling future rate direction: Hawkish (tightening), Dovish (easing), or Neutral (data-dependent).', tex: '\\text{Sözlü İhlal: } \\text{Şahin Sinyal} \\land \\Delta i_t < 0 \\implies \\Delta T_t = -14', roleTr: 'Söylem ile eylem uyumluysa beklentileri faiz artırmadan bile çapalar; ters düşerse ağır kredibilite cezası (-14 puan) doğurur.', roleEn: 'Anchors expectations efficiently when aligned with actions, but triggers a severe -14 trust penalty when contradicted.' },
    { id: 38, cat: 'monetary', nameTr: 'Merkez Bankası Kredibilitesi ve Asimetrik Histerezis', nameEn: 'Central Bank Credibility & Asymmetric Hysteresis', defTr: 'Piyasanın Merkez Bankası hedeflerine duyduğu itibarın tek bir yanlış kararda hızla çöküp ancak uzun süreli disiplinle yavaşça geri kazanılmasıdır.', defEn: 'Asymmetry where Central Bank reputation collapses quickly after a policy misstep but recovers only slowly through sustained discipline.', tex: '\\Delta T_t^{-} \\in [-14, -6] \\quad \\text{vs.} \\quad \\Delta T_t^{+} \\in [+2, +3]', roleTr: 'Güven 45 puanın altına indiğinde beklentiler uyarlanabilir (geriye dönük) rejime kilitlenir ve enflasyonu indirmek çok daha pahalılaşır.', roleEn: 'Once trust falls below 45, expectations lock into an adaptive backward-looking regime, raising the sacrifice ratio of disinflation.' },
    { id: 39, cat: 'monetary', nameTr: 'Kırık Kredi Aktarım Mekanizması ve Kredi Makası', nameEn: 'Broken Credit Transmission & Loan Spread', defTr: 'Politika faizi düşürülse bile yüksek CDS, enflasyon riski ve batık kredi (NPL) korkusu nedeniyle ticari kredi faizlerinin yüksek kalmasıdır.', defEn: 'Breakdown in monetary transmission where commercial loan rates stay elevated despite policy cuts due to CDS, inflation, and NPL risk.', tex: '\\text{Makas}_t = i_t^{\\text{comm}} - i_t^{\\text{eff}} = f(\\text{CDS}_t, \\text{NPL}_t, \\text{RRR}_t)', roleTr: 'Güven zayıfken yapılan erken faiz indirimleri reel sektörü ucuz krediye ulaştıramaz; aksine risk makasını açar.', roleEn: 'Premature rate cuts under weak credibility fail to lower business borrowing costs and instead widen risk spreads.' },
    { id: 40, cat: 'monetary', nameTr: 'Brüt Döviz Rezervleri ve İthalat Karşılama Ayı', nameEn: 'Gross FX Reserves & Import Cover Months', defTr: 'Merkez Bankasının uluslararası likidite tamponunun kaç aylık ithalat faturasını karşılayabildiğini gösteren dış kırılganlık ölçütüdür.', defEn: 'External liquidity buffer measuring how many months of national imports Central Bank FX reserves can cover.', tex: '\\text{ImportCover}_t = \\frac{\\text{GrossReserves}_t}{\\text{MonthlyImports}_t} \\ge 3.5\\;\\text{Ay}', roleTr: '3.5 ayın altına gerilediğinde dış finansman ve kur krizi alarmı yükselir; 5.5 ay üzeri güvenli tampon sayılır.', roleEn: 'Falling below 3.5 months triggers external vulnerability and FX crisis alerts; above 5.5 months signals a healthy buffer.' },
    { id: 41, cat: 'monetary', nameTr: 'Dolarizasyon (Para İkamesi)', nameEn: 'Dollarization (Currency Substitution)', defTr: 'Yüksek enflasyon ve negatif reel faiz dönemlerinde hanehalkı ve şirketlerin tasarruflarını ulusal para yerine döviz ve altına kaydırmasıdır.', defEn: 'Shift of domestic household and corporate savings out of local currency into foreign currency or gold during high inflation.', tex: '\\text{Dol}_t = \\frac{\\text{FX\\_Deposits}_t}{\\text{TotalDeposits}_t}\\times 100', roleTr: 'Yükseldikçe kur geçişkenliğini (ERPT) büyütür ve yerel para politikasının ekonomi üzerindeki kontrol gücünü zayıflatır.', roleEn: 'Amplifies exchange-rate pass-through and weakens domestic monetary policy traction over inflation.' },
    { id: 42, cat: 'monetary', nameTr: 'Zaman Tutarsızlığı ve Likidite Tuzağı', nameEn: 'Time Inconsistency & Liquidity Trap', defTr: 'Zaman tutarsızlığı kısa vadeli büyüme uğruna verilen enflasyon sözünden dönmektir; likidite tuzağı ise faiz sıfıra dayandığında para politikasının etkisizleşmesidir.', defEn: 'Time inconsistency is reneging on anti-inflation commitments for short-term output; a liquidity trap occurs near the zero lower bound.', tex: 'i_t \\to 0 \\implies \\frac{\\partial Y_t}{\\partial M_t} \\approx 0', roleTr: 'Japonya veya düşük enflasyonlu senaryolarda faiz indiriminin tükendiği noktada maliye politikası öne çıkar.', roleEn: 'In low-inflation regimes near zero rates, monetary stimulus loses traction and fiscal policy carries the stabilization burden.' },

    { id: 43, cat: 'fiscal', nameTr: 'Mali Çarpan (Fiscal Multiplier)', nameEn: 'Fiscal Multiplier', defTr: 'Kamu harcamalarındaki 1 birimlik artışın (veya vergi indiriminin) toplam GSYH üzerinde yarattığı kümülatif gelir değişimidir.', defEn: 'Cumulative change in real GDP generated by a 1-unit increase in government spending or tax reduction.', tex: 'm_G = \\frac{\\Delta Y}{\\Delta G} = \\frac{1}{1 - \\text{MPC}(1 - \\tau) + m}', roleTr: 'Durgunlukta ve düşük borçlu ekonomilerde yüksektir; tam istihdamda ise büyümeden çok enflasyon yaratır.', roleEn: 'Large during recessions with low debt, but mostly fuels inflation rather than real output when the economy is near full capacity.' },
    { id: 44, cat: 'fiscal', nameTr: 'Laffer Eğrisi ve Vergi Matrahı Erozyonu', nameEn: 'Laffer Curve & Tax Base Erosion', defTr: 'Vergi oranları belirli bir optimal eşiğin üzerine çıktığında üretim isteğinin düşmesi ve kayıt dışılığın artmasıyla toplam vergi gelirinin azalmasıdır.', defEn: 'Nonlinear relationship where raising tax rates beyond an optimal peak shrinks the tax base and reduces total fiscal revenue.', tex: 'T_t(\\tau) = \\tau Y_t\\left(1 - \\phi_L\\max(0, \\tau - \\tau^*)^2\\right)', roleTr: 'Kurumlar vergisi veya vergi kamasını aşırı yükseltmek bütçeyi düzeltmek yerine yatırımı ve istihdamı boğabilir.', roleEn: 'Pushing corporate or payroll taxes past the Laffer peak stifles investment and employment rather than fixing the deficit.' },
    { id: 45, cat: 'fiscal', nameTr: 'Dışlama Etkisi (Crowding Out)', nameEn: 'Crowding-Out Effect', defTr: 'Devletin yüksek bütçe açığını finanse etmek için piyasadan yoğun borçlanmasının faizleri yukarı çekerek özel sektör yatırımlarını dışlamasıdır.', defEn: 'Heavy public borrowing to finance deficits pushing up market interest rates and displacing private-sector investment.', tex: '\\Delta G_t > 0 \\implies \\Delta i_t^{\\text{bond}} > 0 \\implies \\Delta I_t^{\\text{private}} < 0', roleTr: 'Sıkı para politikasıyla gevşek maliye politikası çatıştığında özel şirketlerin kredi erişimini daraltır.', roleEn: 'Tightens credit access for private firms when loose fiscal policy clashes with tight monetary policy.' },
    { id: 46, cat: 'fiscal', nameTr: 'Mali Baskınlık (Fiscal Dominance)', nameEn: 'Fiscal Dominance', defTr: 'Kamu borç ve bütçe açığı baskısının Merkez Bankasını fiyat istikrarı yerine devletin borçlanma maliyetini düşük tutmaya zorlamasıdır.', defEn: 'Regime in which large public deficits and debt pressure the Central Bank to keep borrowing costs low at the expense of price stability.', tex: 'd_t \\gg 60\\% \\;\\land\\; PB_t < 0 \\implies \\text{Enflasyon Vergisi Baskısı}', roleTr: 'Mali disiplin sağlanmadan tek başına faiz politikasıyla enflasyonu kalıcı düşürmeyi neredeyse imkânsız hâle getirir.', roleEn: 'Makes durable disinflation nearly impossible through interest rates alone without accompanying fiscal consolidation.' },
    { id: 47, cat: 'fiscal', nameTr: 'r - g Borç Sürdürülebilirliği Koşulu', nameEn: 'r - g Debt Sustainability Condition', defTr: 'Kamu borcunun reel faiz maliyeti (r) ile ekonominin reel büyüme hızı (g) arasındaki farktır; r > g iken borç oranı kartopu gibi büyür.', defEn: 'Spread between the real interest rate on public debt (r) and real GDP growth (g); when r > g, debt snowballs without primary surpluses.', tex: '\\Delta d_t \\approx (r_t - g_t)\\,d_{t-1} - pb_t', roleTr: 'Yüksek reel faiz + düşük büyüme ortamında borcun patlamaması için faiz dışı fazla (pb_t > 0) verilmesi gerekir.', roleEn: 'Under high real rates and sluggish growth, maintaining a primary surplus is essential to keep debt-to-GDP from exploding.' },

    { id: 48, cat: 'household', nameTr: 'Ajanlar Politika Güven Endeksi', nameEn: 'Agent Policy Trust Index', defTr: '12 toplumsal kesimin ekonomi yönetimine duyduğu güveni ölçen; %45 hanehalkı yaşam stresi hafızası ile %55 makro Merkez Bankası kredibilitesinin bileşimidir.', defEn: 'Composite trust score across 12 societal groups blending 45% household lived-stress memory with 55% macro CB credibility.', tex: 'T_{j,t}^{\\text{agent}} = 0.45\\,T_{j,t}^{\\text{hh}} + 0.55\\,T_t^{\\text{macro}}', roleTr: 'Kâğıt üzerinde faiz doğru olsa bile mutfak enflasyonu veya işsizlik haneleri eziyorsa toplumsal güven düşük kalır.', roleEn: 'Even technically sound rate moves leave societal trust low if kitchen inflation or job losses crush household budgets.' },
    { id: 49, cat: 'household', nameTr: 'Sermaye Yeterlilik Oranı (SYR / CAR)', nameEn: 'Capital Adequacy Ratio (CAR)', defTr: 'Bankaların özkaynaklarının risk ağırlıklı varlıklarına oranıdır; finansal sistemin batık kredi şoklarına karşı dayanıklılık zırhını ölçer.', defEn: 'Ratio of bank equity capital to risk-weighted assets, measuring banking resilience against bad-loan shocks.', tex: '\\text{CAR}_t = \\frac{\\text{Özkaynak}_t}{\\text{Risk Ağırlıklı Varlıklar}_t}\\times 100 \\ge 12\\%', roleTr: 'NPL arttıkça CAR aşınır; %12 sınırına yaklaştığında bankalar yeni kredi vermeyi durdurup kredi daralmasına geçer.', roleEn: 'Rising NPLs erode CAR; approaching the 12% threshold forces banks to freeze lending and trigger a credit crunch.' },
    { id: 50, cat: 'household', nameTr: 'Makro İhtiyati Tedbirler (LTV, DSTI, RRR)', nameEn: 'Macroprudential Policy Tools (LTV, DSTI, RRR)', defTr: 'Faiz dışında finansal istikrarı korumak için kredi limitlerine (LTV), borç/gelir sınırına (DSTI) ve banka karşılıklarına (RRR) getirilen hedef odaklı kurallardır.', defEn: 'Targeted financial-stability limits on collateral ratios (LTV), debt-service caps (DSTI), and reserve requirements (RRR).', tex: '\\text{Finansal İstikrar} = f(\\overline{\\text{LTV}},\\; \\overline{\\text{DSTI}},\\; \\text{RRR}_t)', roleTr: 'Politika faizini tek başına aşırı yükseltmeden konut balonlarını ve aşırı hane borçlanmasını dizginlemenizi sağlar.', roleEn: 'Allows curbing housing bubbles and excessive household leverage without relying solely on extreme policy rate hikes.' },
    { id: 51, cat: 'household', nameTr: 'Kredi Tayınlaması (Credit Rationing)', nameEn: 'Credit Rationing', defTr: 'Bankaların yüksek faiz ödemeye razı müşterilere bile temerrüt ve bilanço riski nedeniyle kredi limitini kısması veya kredi vermeyi reddetmesidir.', defEn: 'Banks restricting loan supply or rejecting borrowers willing to pay prevailing rates due to default and balance-sheet risk.', tex: 'L_t^{\\text{supply}} < L_t^{\\text{demand}} \\;\\text{when } \\text{NPL}_t \\uparrow \\lor \\text{CAR}_t \\downarrow', roleTr: 'Özellikle KOBİ ve borçlu orta sınıf kesiminde nakit akışı sıkışıklığı ve iflas riski doğurur.', roleEn: 'Creates severe cash-flow squeezes and insolvency risks particularly for SMEs and leveraged middle-class households.' },
    { id: 52, cat: 'household', nameTr: 'Kamuoyu Baskı Endeksi ve Siyasi Ekonomi Sürtünmesi', nameEn: 'Public Pressure Index & Political Economy Friction', defTr: 'İşsizlik ve mutfak enflasyonu yükseldikçe karar alıcılar üzerinde biriken toplumsal ve siyasal baskıyı (0–100) ölçen opsiyonel katmandır.', defEn: 'Optional 0–100 political-economy index measuring societal pressure from rising unemployment and kitchen inflation.', tex: 'P_t^{\\text{press}} > 70 \\implies \\text{Mali Gevşeme ve Uygulama Sürtünmesi}', roleTr: '70 eşiği aşıldığında kemer sıkma kararlarının sahada tam uygulanması zorlaşır ve popülist gevşeme baskısı devreye girer.', roleEn: 'Crossing 70 introduces implementation friction and fiscal-loosening pressure that resists pure austerity plans.' },
    { id: 53, cat: 'monetary', nameTr: 'Getiri Eğrisi & Ters Getiri Eğrisi (10Y–2Y Spread)', nameEn: 'Yield Curve & Inverted Yield Curve (10Y–2Y Spread)', defTr: 'Kısa vadeli (3 Ay) tahvillerden uzun vadeli (10 Yıl) devlet tahvillerine kadar faiz oranlarının vade yapısını gösteren eğridir.', defEn: 'The term structure plotting sovereign interest rates from short maturities (3M) to long maturities (10Y).', tex: 'y(\\tau) = w(\\tau)i_t + (1-w(\\tau))i_t^{\\text{LR}} + \\text{TP}(\\tau)', roleTr: '10Y–2Y farkının negatife dönmesi (ters getiri eğrisi), yüksek kısa faizler nedeniyle yakın vadede resesyon ve dezenflasyon beklentisi sinyali verir.', roleEn: 'A negative 10Y–2Y spread (inversion) signals that tight short-term policy rates are pricing in near-term slowdown and disinflation.' }
  ];

  // Complete UI i18n dictionary covering EVERY static [data-i18n] and [data-i18n-html] key in template.html (90 keys)
  var I18N_UI = {
    tr: {
      landing_cta: 'SİMÜLASYONU BAŞLAT',
      vision_title: 'VİZYON',
      vision_p1: 'Yapay zekâ destekli dijital laboratuvarda soyut makroekonomik teoriler ile gerçek toplum dinamiklerini bir araya getirmek.',
      vision_p2: 'İktisat eğitimindeki teori ve pratik kopukluğunu gidererek akademik ve uluslararası ölçekte yaşayan bir simülasyon standardı kurmak.',
      mission_title: 'MİSYON',
      mission_p1: 'Tarafsız mimarisi ve otonom sektörel modelleriyle makro politikaların toplum üzerindeki kelebek etkilerini simüle etmek.',
      mission_p2: 'Akademiden finans dünyasına kadar tüm karar alıcılar için kriz senaryolarının test edilebileceği güvenilir bir karar destek laboratuvarı sunmak.',
      setup_presets_title: 'ÜLKE VE SENARYO SEÇİMİ',
      tab_archetypes: 'Ülke Arketipleri',
      tab_selected_econ: 'Seçilmiş Küresel Ekonomiler',
      tab_historical: 'Tarihsel Krizler',
      btn_procedural: 'Rastgele Ülke Üret',
      setup_editor_title: 'SERBEST SENARYO OLUŞTUR',
      setup_info_hint: 'Formüller için (i) simgesine dokunun',
      launch_cta: 'CANLI KOKPİTE GEÇ VE MOTORU BAŞLAT',
      adv_calib_toggle: 'İleri Kalibrasyon & Derslik Kodu',
      classroom_card_title: 'Derslik / Sınav Kodu (Deterministik Seed)',
      class_code_lbl: 'Derslik / Sınav Seed Kodu',
      class_student_lbl: 'Öğrenci Adı / Numarası',
      class_gen_btn: 'Rastgele Derslik Kodu Üret',
      class_desc: 'Aynı Derslik Kodu ile giren tüm öğrenciler deterministik olarak aynı dışsal şok dizisiyle karşılaşır ve final raporunda kriptografik doğrulama kodu üretilir.',
      cockpit_levers_title: 'POLİTİKA KOLLARI',
      guidance_title: 'Sözlü Yönlendirme',
      guidance_hawk: 'Şahin',
      guidance_neut: 'Nötr',
      guidance_dove: 'Güvercin',
      adv_levers_btn: '+ Likidite Koridoru & Reeskont',
      trade_levers_btn: '+ Dış Ticaret Politikası (Gümrük & İhracat)',
      fiscal_levers_btn: '+ Ek Maliye Vergileri (ÖTV, Üst Dilim, Kambiyo Stopajı)',
      shock_title: 'Dışsal Şok Enjeksiyonu',
      shock_auto: 'Otonom',
      shock_sev_label: 'Şok Şiddeti',
      sev_mild: 'Hafif',
      sev_moderate: 'Orta',
      sev_severe: 'Şiddetli',
      speed_label: 'Ekonometrik Muhakeme Hızı',
      speed_instant: 'Anlık Mod',
      btn_undo: 'Geri Al',
      btn_save_session: 'Oturumu Kaydet',
      btn_finish_sim: 'SİMÜLASYONU BİTİR VE AKADEMİK RAPORU AL',
      dashboard_title: 'MAKRO GÖSTERGE PANELİ',
      charts_title: 'Akademik Makro Grafikler',
      chart_tab_ts: 'Akademik Zaman Serisi',
      chart_tab_theory: 'İktisat Teorisi ve Denge Grafikleri',
      charts_sub: '%90 Güven Bandı & 2Ç Aktarım Gecikmesi',
      chart_1_title: '1. Enflasyon (%) & Politika Faizi (%90 Fan)',
      chart_2_title: '2. Reel Büyüme (%) & İşsizlik Oranı (%)',
      chart_3_title: '3. Döviz Kuru & CDS Risk Primi (bp)',
      chart_4_title: '4. Ticari Kredi (%), NPL & Kamu Borcu',
      adv_charts_toggle: 'Gelir Dağılımı Analizi: Lorenz Eğrisi, Gini ve Palma',
      lorenz_title: 'Gelir Dağılımı (Lorenz Eğrisi) ve Gini',
      quintile_title: '%20 Gelir Dilimleri: Reel Alım Gücü ve Gelir Payı',
      macro_acct_toggle: '4 Sektörlü Makro Denge ve Enflasyonun Kaynakları',
      cot_title: '>_ Otonom Muhakeme Terminali (CoT Log)',
      log_all: 'Tümü',
      synth_micro_title: 'Mikro ve Toplumsal Sentez',
      log_macro: 'MAKRO',
      log_micro: 'MİKRO',
      log_crisis: 'KRİZ',
      shock_none_label: 'Şok Yok (Normal Dönem)',
      synth_macro_title: 'Makroekonomik & Kurumsal Sentez',
      agents_title: 'HANEHALKI VE SEKTÖRLER',
      agents_sub: 'Toplumsal Kesimler • 12 Kesim • Dağılım Analizi',
      mob_tab_policy: '1. Kararlar',
      mob_tab_dash: '2. Göstergeler',
      mob_tab_agents: '3. Ajanlar ve Sektörler',
      rep_radar_title: 'Politika Ödünleşim Analizi',
      rep_radar_sub: 'Dönem Sonu Performans vs. Başlangıç Dengesi',
      rep_summary_title: 'Makro Bilanço Kıyaslaması',
      exp_excel: 'Excel Çalışma Kitabı',
      exp_csv: 'Ekonometrik Veri Seti',
      exp_pdf: 'Detaylı Akademik Rapor',
      exp_latex: 'Overleaf Akademik Makale',
      exp_python: 'Çalıştırılabilir Python Betiği',
      exp_stata: 'Stata Ekonometri Do-File',
      th_period: 'Dönem',
      th_rate: 'Faiz',
      th_gov: 'Kamu H.',
      th_cpi: 'Enflasyon',
      th_growth: 'Büyüme',
      th_shock: 'Şok',
      method_c_title: 'Değerlendirme Anketi',
      likert_1: '1. Para ve maliye politikası ödünleşimini somutlaştırdı.',
      likert_2: '2. 1.000 yapay zekâ ajanı ve Lorenz Gini toplumsal maliyeti net gösterdi.',
      likert_3: '3. 2 çeyreklik aktarım gecikmesi ve Fan Projeksiyonu karar öncesi öngörü sağladı.',
      likert_4: '4. Çok eksenli performans karnesi ve ödünleşim radarı stratejimi net değerlendirdi.',
      btn_save_survey: 'Değerlendirmeyi Kaydet',
      btn_back_cockpit: 'Kokpite Dön ve Devam Et',
      btn_new_scenario: 'Yeni Senaryo Kur',
      xray_title: 'Sektörel Bilanço & Düşünce X-Ray İncelemesi',
      drawer_title: 'EconChess Akademi Menüsü',
      drawer_sub: '31 KaTeX Denklem • 12 Toplumsal Kesim • 53 Terim',
      drawer_back_menu: 'Menü',
      drawer_home: 'Ana Sayfa',
      drawer_projects: 'Geçmiş Projeler',
      drawer_new_project: 'Yeni Proje Oluştur',
      drawer_manifesto: 'Vizyon, Misyon ve Tarafsızlık Manifestosu',
      drawer_math: 'Matematiksel ve Ekonometrik Model Mimarisi',
      drawer_dict: 'Akıllı İktisadi Veri Sözlüğü',
      drawer_settings: 'Ayarlar ve Tema',
      ai_mode_fast: 'Hızlı Mod',
      ai_mode_smart: 'Yapay Zekâ Yorumlu Mod',
      rep_span_label: 'Başlangıç → Dönem Sonu',
      rep_export_title: 'Veri ve Akademik Rapor Dışa Aktarım Merkezi',
      rep_export_sub: '6 Kurumsal Format • Doğrudan İndirme',
      rep_auto_scan: 'Otomatik Dönem Taraması',
      shock_modal_title: 'Dışsal Şok Senaryosu Seçimi',
      shock_modal_sub: 'Bir sonraki çeyrekte ekonomiyi sınayacak dışsal şoku seçin',
      ai_nudge_kicker: 'İktisadi İpucu',
      ai_powered_by: 'Gökbörü AI Çekirdeği ile Güçlendirilmiştir',
      footer_legal: 'Geliştirici: Yunus Emre Kuşdil | Sürüm: EconChess Platform v2.1.6 | © 2026–2027 EconChess. Tüm Hakları Saklıdır (5846 Sayılı FSEK Kapsamında Korumalıdır).',
      drawer_credits: 'Akademik Künye, DOI ve Yasal Haklar',
      ai_gokboru_credit: 'Gökbörü AI Çekirdeği ile Güçlendirilmiştir',
      footer_legal: 'Geliştirici: <strong class="text-slate-200">Yunus Emre Kuşdil</strong> | Sürüm: EconChess Platform v1.8.5 | &copy; 2026 EconChess. Tüm Hakları Saklıdır (5846 Sayılı FSEK Kapsamında Korumalıdır).'
    },
    en: {
      drawer_settings: 'Settings & Theme',
      ai_mode_fast: 'Fast Mode',
      ai_mode_smart: 'Live AI Mode',
      rep_span_label: 'Baseline → Period End',
      rep_export_title: 'Data & Academic Report Export Center',
      rep_export_sub: '6 Institutional Formats • Direct Download',
      rep_auto_scan: 'Automated Period Scan',
      shock_modal_title: 'External Shock Scenario Selection',
      shock_modal_sub: 'Select the external macroeconomic shock to stress-test next quarter',
      ai_nudge_kicker: 'Macro Insight',
      ai_powered_by: 'Powered by Gökbörü AI Core',
      footer_legal: 'Developer: Yunus Emre Kuşdil | Version: EconChess Platform v2.1.6 | © 2026–2027 EconChess. All Rights Reserved.',
      landing_cta: 'START SIMULATION',
      vision_title: 'VISION',
      vision_p1: 'Unite abstract macroeconomic theory with real-world social dynamics inside an AI-assisted digital laboratory.',
      vision_p2: 'Bridge the gap between economic theory and policy practice by establishing a living academic and international simulation standard.',
      mission_title: 'MISSION',
      mission_p1: 'Simulate the real-world butterfly effects of macroeconomic policy across society through a neutral architecture and behavioral sector models.',
      mission_p2: 'Provide a reliable decision-support laboratory where students, scholars, and financial analysts can stress-test crisis scenarios.',
      setup_presets_title: 'COUNTRY & SCENARIO SELECTION',
      tab_archetypes: 'Country Archetypes',
      tab_selected_econ: 'Selected Global Economies',
      tab_historical: 'Historical Crises',
      btn_procedural: 'Generate Random Country',
      setup_editor_title: 'CREATE CUSTOM SCENARIO',
      setup_info_hint: 'Tap (i) for equations & definitions',
      launch_cta: 'ENTER LIVE COCKPIT & START ENGINE',
      adv_calib_toggle: 'Advanced Calibration & Classroom Seed',
      classroom_card_title: 'Classroom / Exam Seed Code',
      class_code_lbl: 'Classroom / Exam Seed Code',
      class_student_lbl: 'Student Name / ID',
      class_gen_btn: 'Generate Classroom Code',
      class_desc: 'All students entering the same Classroom Code encounter the exact same deterministic external shock sequence and receive a cryptographic verification hash.',
      cockpit_levers_title: 'POLICY LEVERS',
      guidance_title: 'Forward Guidance',
      guidance_hawk: 'Hawkish',
      guidance_neut: 'Neutral',
      guidance_dove: 'Dovish',
      adv_levers_btn: '+ Liquidity Corridor & Rediscount Quotas',
      trade_levers_btn: '+ Foreign Trade Policy (Tariffs & Exports)',
      fiscal_levers_btn: '+ Extra Fiscal Taxes (Excise, Top-Bracket, FX Withholding)',
      shock_title: 'External Shock Injection',
      shock_auto: 'Autonomous',
      shock_sev_label: 'Shock Severity',
      sev_mild: 'Mild',
      sev_moderate: 'Moderate',
      sev_severe: 'Severe',
      speed_label: 'Econometric Reasoning Speed',
      speed_instant: 'Instant Mode',
      btn_undo: 'Undo',
      btn_save_session: 'Save Session',
      btn_finish_sim: 'FINISH SIMULATION & OPEN ACADEMIC REPORT',
      dashboard_title: 'MACRO DASHBOARD',
      charts_title: 'Academic Macroeconomic Charts',
      chart_tab_ts: 'Academic Time Series',
      chart_tab_theory: 'Economic Theory & Equilibrium Charts',
      charts_sub: '90% Fan Chart & 2Q Transmission Lag',
      chart_1_title: '1. Inflation (%) & Policy Rate (90% Fan)',
      chart_2_title: '2. Real GDP Growth (%) & Unemployment (%)',
      chart_3_title: '3. Exchange Rate & CDS Spread (bp)',
      chart_4_title: '4. Commercial Loan (%), NPL & Public Debt',
      adv_charts_toggle: 'Advanced Distribution: Lorenz Curve & Income Quintiles (Gini & Palma)',
      lorenz_title: 'Income Distribution (Lorenz Curve) & Gini',
      quintile_title: 'Income Quintiles (20%): Real Purchasing Power & Share',
      macro_acct_toggle: '4-Sector Macro Accounting (IMF FPP) & Inflation Decomposition',
      cot_title: '>_ Autonomous Reasoning Terminal (CoT Log)',
      log_all: 'All',
      synth_micro_title: 'Micro & Social Synthesis',
      log_macro: 'MACRO',
      log_micro: 'MICRO',
      log_crisis: 'CRISIS',
      shock_none_label: 'No Shock (Baseline)',
      synth_macro_title: 'Macroeconomic & Institutional Synthesis',
      agents_title: 'HOUSEHOLDS & SECTORS',
      agents_sub: '1,000 Households • 12 Groups • Social Analysis',
      mob_tab_policy: '1. Policy',
      mob_tab_dash: '2. Dashboard',
      mob_tab_agents: '3. Households & Sectors',
      rep_radar_title: 'Policy Trade-Off Analysis',
      rep_radar_sub: 'End-of-Horizon Performance vs. Initial Baseline',
      rep_summary_title: 'Horizon Summary',
      exp_excel: 'Excel Workbook',
      exp_csv: 'Econometric Dataset',
      exp_pdf: 'Detailed Academic Report',
      exp_latex: 'Overleaf Academic Paper',
      exp_python: 'Runnable Python Script (.PY)',
      exp_stata: 'Stata Econometrics Do-File',
      th_period: 'Period',
      th_rate: 'Rate',
      th_gov: 'Gov. Spend',
      th_cpi: 'CPI',
      th_growth: 'Growth',
      th_shock: 'Shock',
      method_c_title: 'Evaluation Survey',
      likert_1: '1. Clarified monetary vs. fiscal policy trade-offs.',
      likert_2: '2. 1,000 households & Lorenz Gini clearly showed social costs.',
      likert_3: '3. 2-quarter transmission lag & Fan Chart improved foresight.',
      likert_4: '4. Multi-axis scorecard and trade-off radar clearly evaluated my strategy.',
      btn_save_survey: 'Save Evaluation',
      btn_back_cockpit: 'Return to Cockpit',
      btn_new_scenario: 'New Scenario',
      xray_title: 'Sector Balance-Sheet & Thought X-Ray',
      drawer_title: 'EconChess Academy Menu',
      drawer_sub: '31 KaTeX Equations • 1,000 Households • 12 Groups • 53 Terms',
      drawer_back_menu: 'Menu',
      drawer_home: 'Home',
      drawer_projects: 'Past Projects',
      drawer_new_project: 'Create New Project',
      drawer_manifesto: 'Vision, Mission & Neutrality Manifesto',
      drawer_math: 'Mathematical & Econometric Architecture',
      drawer_dict: 'Smart Economic Data Dictionary',
      drawer_credits: 'Academic Credits, DOI & Legal Rights',
      ai_gokboru_credit: 'Powered by Gökbörü AI Core',
      footer_legal: 'Developer: <strong class="text-slate-200">Yunus Emre Kuşdil</strong> | Version: EconChess Platform v1.8.5 | &copy; 2026 EconChess. All Rights Reserved (Protected under Law No. 5846).'
    }
  };


  var PREFS_KEY = 'econchess_display_prefs_v2';
  var DEFAULT_PREFS = { theme: 'dark', matrix: true, matte: false, fontScale: 'normal' };

  function loadDisplayPrefs() {
    try {
      var raw = localStorage.getItem(PREFS_KEY);
      if (!raw) {
        var activeTh = localStorage.getItem('ec_active_theme');
        if (activeTh === 'light') return { theme: 'light', bgMode: 'live', matte: false, fontScale: 'normal', defaultChart: 'timeseries', instantMode: false };
      }
      if (raw) {
        var parsed = JSON.parse(raw);
        var bgMode = parsed.bgMode;
        if (bgMode !== 'live' && bgMode !== 'static' && bgMode !== 'off') {
          bgMode = (parsed.matrix === false) ? 'static' : 'live';
        }
        return {
          theme: parsed.theme === 'light' ? 'light' : 'dark',
          bgMode: bgMode,
          matte: !!parsed.matte,
          fontScale: (parsed.fontScale === 'lg' || parsed.fontScale === 'xl') ? parsed.fontScale : 'normal',
          defaultChart: parsed.defaultChart === 'theory' ? 'theory' : 'timeseries',
          instantMode: !!parsed.instantMode
        };
      }
    } catch (_) {}
    return { theme: 'dark', bgMode: 'live', matte: false, fontScale: 'normal', defaultChart: 'timeseries', instantMode: false };
  }

  function applyDisplayPrefs(prefs, skipSave) {
    var cfg = prefs || loadDisplayPrefs();
    var html = document.documentElement;
    if (html) {
      html.classList.toggle('ec-theme-light', cfg.theme === 'light');
      html.classList.toggle('ec-bg-static', cfg.bgMode === 'static');
      html.classList.toggle('ec-bg-off', cfg.bgMode === 'off');
      html.classList.toggle('ec-no-matrix', cfg.bgMode === 'static');
      html.classList.toggle('ec-matte-cards', !!cfg.matte);
      html.classList.toggle('ec-font-lg', cfg.fontScale === 'lg');
      html.classList.toggle('ec-font-xl', cfg.fontScale === 'xl');
    }
    if (root.EconChessVisual && typeof root.EconChessVisual.setMatrixMode === 'function') {
      root.EconChessVisual.setMatrixMode(cfg.bgMode);
      if (typeof root.EconChessVisual.redrawStaticIfPaused === 'function') {
        root.EconChessVisual.redrawStaticIfPaused();
      }
    }
    var cbInstant = document.getElementById('toggle-instant-mode');
    if (cbInstant) cbInstant.checked = !!cfg.instantMode;
    if (root.EconChessApp) root.EconChessApp.instantMode = !!cfg.instantMode;
    if (root.EconChessCockpit && typeof root.EconChessCockpit.updateCockpitCharts === 'function' && root.EconChessApp && root.EconChessApp.currentState) {
      try { root.EconChessCockpit.updateCockpitCharts(root.EconChessApp); } catch (_) {}
    }
    if (root.EconChessReport && typeof root.EconChessReport.refreshReportCharts === 'function') {
      try { root.EconChessReport.refreshReportCharts(root.EconChessApp); } catch (_) {}
    }
    var qLbl = document.getElementById('quick-theme-label');
    var qIcon = document.getElementById('quick-theme-icon');
    var isEnNow = getCurrentLang() === 'en';
    if (qLbl) {
      qLbl.textContent = (cfg.theme === 'light')
        ? (isEnNow ? 'Dark Theme' : 'Koyu Tema')
        : (isEnNow ? 'Light Theme' : 'Açık Tema');
    }
    if (qIcon) {
      qIcon.innerHTML = (cfg.theme === 'light')
        ? '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>'
        : '<circle cx="12" cy="12" r="4"/><line x1="12" y1="2" x2="12" y2="4"/><line x1="12" y1="20" x2="12" y2="22"/><line x1="4.93" y1="4.93" x2="6.34" y2="6.34"/><line x1="17.66" y1="17.66" x2="19.07" y2="19.07"/><line x1="2" y1="12" x2="4" y2="12"/><line x1="20" y1="12" x2="22" y2="12"/><line x1="4.93" y1="19.07" x2="6.34" y2="17.66"/><line x1="17.66" y1="6.34" x2="19.07" y2="4.93"/>';
    }
    if (!skipSave) {
      try {
        localStorage.setItem(PREFS_KEY, JSON.stringify(cfg));
        localStorage.setItem('ec_active_theme', cfg.theme || 'dark');
        if (root.EconChessAuth && typeof root.EconChessAuth.saveUserTheme === 'function') {
          root.EconChessAuth.saveUserTheme(cfg.theme || 'dark');
        }
      } catch (_) {}
    }
    return cfg;
  }

  function getCurrentLang() {
    return (root.EconChessApp && root.EconChessApp.lang === 'en') ? 'en' : 'tr';
  }

  function resetDrawerScroll() {
    var sc = document.getElementById('drawer-scroll-container');
    if (sc) sc.scrollTop = 0;
  }

  function showDrawerMenu() {
    var nav = document.getElementById('drawer-nav-view');
    var area = document.getElementById('drawer-content-area');
    var backBtn = document.getElementById('btn-drawer-back');
    var brand = document.getElementById('drawer-brand-group');
    if (nav) nav.classList.remove('hidden');
    if (area) area.classList.add('hidden');
    if (backBtn) { backBtn.classList.add('hidden'); backBtn.classList.remove('flex'); }
    if (brand) brand.classList.remove('hidden');
    resetDrawerScroll();
  }

  function openDrawer(tab) {
    var b = document.getElementById('academy-modal-backdrop');
    var p = document.getElementById('academy-modal-panel');
    if (b) b.classList.remove('hidden');
    if (p) {
      p.classList.remove('hidden');
      requestAnimationFrame(function () { p.classList.remove('translate-x-full'); });
    }
    if (document.documentElement) document.documentElement.classList.add('ec-drawer-open');
    if (tab && tab !== 'menu') {
      showDrawerTab(tab);
    } else {
      showDrawerMenu();
    }
  }

  function closeDrawer() {
    var b = document.getElementById('academy-modal-backdrop');
    var p = document.getElementById('academy-modal-panel');
    if (b) b.classList.add('hidden');
    if (p) {
      p.classList.add('translate-x-full');
      p.classList.add('hidden');
    }
    if (document.documentElement) document.documentElement.classList.remove('ec-drawer-open');
  }

  function showDrawerTab(tabId) {
    activeDrawerTab = tabId || 'manifesto';
    var nav = document.getElementById('drawer-nav-view');
    var area = document.getElementById('drawer-content-area');
    var backBtn = document.getElementById('btn-drawer-back');
    var brand = document.getElementById('drawer-brand-group');
    if (!area) return;
    if (nav) nav.classList.add('hidden');
    area.classList.remove('hidden');
    if (backBtn) { backBtn.classList.remove('hidden'); backBtn.classList.add('flex'); }
    if (brand) brand.classList.add('hidden');
    resetDrawerScroll();
    var isEn = getCurrentLang() === 'en';
    var texFn = root.EconChessInfo ? root.EconChessInfo.renderTex : function (t) { return t; };

    document.querySelectorAll('[data-drawer-tab]').forEach(function (btn) {
      var on = btn.getAttribute('data-drawer-tab') === activeDrawerTab;
      btn.classList.toggle('ec-drawer-nav-active', on);
    });

    if (activeDrawerTab === 'projects') {
      if (root.EconChessProjects && typeof root.EconChessProjects.renderProjectsDrawerView === 'function') {
        root.EconChessProjects.renderProjectsDrawerView(area, _drawerAppRef || root.EconChessApp);
      }
      return;
    }

    if (activeDrawerTab === 'manifesto') {
      area.innerHTML = isEn ? (
        '<h3 class="font-serif-ec text-base font-bold text-[#F5DC9B] mb-3">Vision, Mission & Neutrality Manifesto</h3>' +
        '<div class="space-y-3 text-xs text-slate-200 leading-relaxed">' +
        '<div class="rounded-xl bg-[#0B1222]/85 border border-[#D4AF37]/40 p-4 space-y-2">' +
        '<div class="text-[11px] font-bold uppercase tracking-widest text-[#F5DC9B]">1. Our Vision</div>' +
        '<p>To move economics beyond static textbook graphs, abstract assumptions, and one-sided theoretical narratives by building a macroeconomic decision laboratory that makes the multidimensional effects of monetary and fiscal policy on society directly observable.</p>' +
        '<p>EconChess makes visible how a central bank interest rate decision or fiscal policy measure reshapes not only inflation and growth, but simultaneously the cost of living for wage earners, the purchasing power of retirees, credit access for SMEs, competitiveness for exporters, and the resilience of the banking system. Our long-term goal is to create a living simulation ground that bridges the gap between theory and practice across economics faculties, research centers, and decision-making environments.</p>' +
        '</div>' +
        '<div class="rounded-xl bg-[#0B1222]/85 border border-[#22D3EE]/35 p-4 space-y-2">' +
        '<div class="text-[11px] font-bold uppercase tracking-widest ec-accent-text">2. Our Mission</div>' +
        '<p>To enable economics students, scholars, and researchers to experiment risk-free inside a macroeconomic environment calibrated with current data. It provides a workspace where the cascading effects of monetary, fiscal, and macroprudential instruments can be examined concretely under transmission lags and external shocks.</p>' +
        '<p>The purpose of EconChess is not to hand out pre-packaged answers, but to support stronger economic analysis and decision-making practice by observing the trade-offs among price stability, growth, employment, fiscal discipline, external balance, and income distribution.</p>' +
        '</div>' +
        '<div class="rounded-xl bg-[#0B1222]/85 border border-emerald-500/35 p-4 space-y-2">' +
        '<div class="text-[11px] font-bold uppercase tracking-widest text-emerald-300">3. Neutrality Manifesto</div>' +
        '<p>EconChess does not advocate any school of economic thought, any specific theoretical tradition, any political stance, or any uniform policy prescription. No approach is positioned on this platform as an absolute truth or an absolute error.</p>' +
        '<p>Economic history has shown that no single policy instrument produces the same outcome across every country and every conjuncture. Tight monetary policy that restores stability in one economy can trigger a deep contraction under another structural fragility; public spending that supports growth in one period can undermine debt dynamics and risk premia where fiscal space is narrow. Accordingly, neither rate hikes nor rate cuts, neither fiscal discipline nor expansionary fiscal policy, neither market liberalization nor macroprudential limits are praised or condemned in advance in EconChess.</p>' +
        '<p>The core stance of the platform is not to dictate what a decision-maker should do, but to lay bare the internal consistency of every chosen policy, its impact on institutional credibility, the tensions it creates across macroeconomic balances, and the costs it places on different segments of society. EconChess takes no side regarding any political view, current institution, individual, or ideological template; it relies solely on the objective balances and trade-offs generated by the policies applied under the selected economic conditions.</p>' +
        '</div></div>'
      ) : (
        '<h3 class="font-serif-ec text-base font-bold text-[#F5DC9B] mb-3">Vizyon, Misyon ve Tarafsızlık Manifestosu</h3>' +
        '<div class="space-y-3 text-xs text-slate-200 leading-relaxed">' +
        '<div class="rounded-xl bg-[#0B1222]/85 border border-[#D4AF37]/40 p-4 space-y-2">' +
        '<div class="text-[11px] font-bold uppercase tracking-widest text-[#F5DC9B]">1. Vizyonumuz</div>' +
        '<p>İktisat bilimini ders kitaplarındaki durağan grafiklerin, soyut varsayımların ve tek yönlü teorik anlatıların ötesine taşıyarak; para ve maliye politikalarının gerçek toplum yapısı üzerindeki çok boyutlu etkilerini canlı biçimde gözlemlemeyi mümkün kılan bir makroekonomik karar laboratuvarı inşa etmektir.</p>' +
        '<p>EconChess, bir merkez bankası faiz kararının ya da bir maliye politikası düzenlemesinin yalnızca enflasyon ve büyüme oranlarını değil; aynı anda asgari ücretlinin geçim yükünü, emeklinin satın alma gücünü, KOBİ’nin kredi erişimini, ihracatçının rekabetçiliğini ve bankacılık sisteminin dayanıklılığını nasıl dönüştürdüğünü görünür kılar. Uzun vadeli hedefimiz; iktisat fakültelerinde, araştırma merkezlerinde ve karar alma süreçlerinde teori ile pratik arasındaki kopukluğu gideren yaşayan bir simülasyon zemini oluşturmaktır.</p>' +
        '</div>' +
        '<div class="rounded-xl bg-[#0B1222]/85 border border-[#22D3EE]/35 p-4 space-y-2">' +
        '<div class="text-[11px] font-bold uppercase tracking-widest ec-accent-text">2. Misyonumuz</div>' +
        '<p>İktisat öğrencilerinin, akademisyenlerin ve araştırmacıların güncel verilerle kalibre edilmiş bir makroekonomik ortamda risksiz biçimde deney yapabilmesine olanak tanımaktır. Para, maliye ve makro-ihtiyati politika araçlarının aktarım gecikmeleri ve dışsal şoklar altında ekonomi genelinde oluşturduğu zincirleme etkilerin somut olarak incelenebileceği bir çalışma alanı sunar.</p>' +
        '<p>EconChess’in amacı hazır yanıtlar sunmak değil; fiyat istikrarı, büyüme, istihdam, mali disiplin, dış denge ve gelir dağılımı arasındaki ödünleşimlerin gözlemlenerek iktisadi analiz ve karar alma pratiğinin güçlendirilmesine katkı sağlamaktır.</p>' +
        '</div>' +
        '<div class="rounded-xl bg-[#0B1222]/85 border border-emerald-500/35 p-4 space-y-2">' +
        '<div class="text-[11px] font-bold uppercase tracking-widest text-emerald-300">3. Tarafsızlık Manifestomuz</div>' +
        '<p>EconChess; herhangi bir iktisat okulunun, belirli bir teorik ekolün, herhangi bir siyasi yaklaşımın ya da tek tip bir politika reçetesinin savunuculuğunu yapmaz. Bu platformda hiçbir yaklaşım mutlak doğru ya da mutlak yanlış olarak konumlandırılmaz.</p>' +
        '<p>İktisat tarihi, tek bir politika aracının her ülkede ve her konjonktürde aynı sonucu vermediğini göstermiştir. Bir ekonomide istikrar sağlayan sıkı para politikası, bir başka yapısal kırılganlık ortamında derin bir daralmaya yol açabilir; bir dönemde büyümeyi destekleyen kamu harcaması, mali alanın dar olduğu bir başka dengede borç dinamiklerini ve risk primini bozabilir. Bu nedenle EconChess’te faiz artışı da faiz indirimi de, mali disiplin de genişlemeci maliye politikası da, piyasa serbestisi de makro-ihtiyati sınırlamalar da peşinen övülmez ya da mahkûm edilmez.</p>' +
        '<p>Platformun temel duruşu, karar alıcıya ne yapması gerektiğini dikte etmek değil; seçilen her politikanın kendi içsel tutarlılığını, kurumsal kredibilite üzerindeki etkisini, makroekonomik dengelerde yarattığı gerilimleri ve toplumun farklı kesimlerine yansıyan maliyetlerini bütün açıklığıyla ortaya koymaktır. EconChess’te hiçbir siyasi görüşe, hiçbir güncel kurum veya kişiye, hiçbir ideolojik kalıba taraf olunmaz; yalnızca seçilen ekonomik koşullar altında uygulanan politikaların ortaya çıkardığı nesnel dengeler ve ödünleşimler esas alınır.</p>' +
        '</div></div>'
      );
    } else if (activeDrawerTab === 'math') {
      var groups = {};
      EQUATIONS_18.forEach(function (item) {
        var gName = isEn ? item.groupEn : item.groupTr;
        if (!groups[gName]) groups[gName] = [];
        groups[gName].push(item);
      });
      var html = '<div class="flex items-center justify-between gap-2 mb-3"><h3 class="font-serif-ec text-base font-bold text-[#F1D592]">' +
        (isEn ? 'Mathematical & Econometric Model Architecture' : 'Matematiksel ve Ekonometrik Model Mimarisi') +
        '</h3></div>';
      html += '<p class="text-[11px] text-slate-400 mb-3">' + (isEn
        ? 'Fixed Notation Rule: Rates, inflation, growth, debt/GDP, and tax wedge are computed in decimals and displayed in percent (%). CDS is in basis points and enters equations as CDS/10000. Monetary policy operates with a 2-quarter transmission lag.'
        : 'Sabit Notasyon Kuralı: Faiz, enflasyon, büyüme, kamu borcu/GSYH ve vergi kaması denklemlerde ondalık işlenir, arayüzde yüzde (%) sunulur. CDS baz puan olup denklemlere CDS/10000 olarak girer. Para politikası 2 çeyreklik aktarım gecikmesiyle çalışır.') + '</p>';

      Object.keys(groups).forEach(function (gName) {
        html += '<div class="mb-4"><div class="text-xs font-bold text-[#58A6FF] uppercase tracking-wider mb-2 border-b border-slate-800 pb-1">' + gName + '</div><div class="space-y-2">';
        groups[gName].forEach(function (eq) {
          html +=
            '<div class="ec-subcard rounded-xl p-3">' +
            '<div class="flex items-center justify-between gap-2 mb-1.5"><span class="text-xs font-semibold text-slate-200">' + (isEn ? eq.titleEn : eq.titleTr) + '</span><span class="font-mono-ec text-[11px] ec-accent-text">' + eq.eq + '</span></div>' +
            '<div class="ec-katex-box rounded-lg bg-[#060C1A]/55 border border-slate-700/50 px-3 py-2 overflow-x-auto text-center">' + texFn(eq.tex, true) + '</div>' +
            '</div>';
        });
        html += '</div></div>';
      });
      area.innerHTML = html;
    } else if (activeDrawerTab === 'dictionary') {
      var totalDict = DATA_DICTIONARY.length;
      var cntMacro = DATA_DICTIONARY.filter(function (d) { return d.cat === 'macro'; }).length;
      var cntMon = DATA_DICTIONARY.filter(function (d) { return d.cat === 'monetary'; }).length;
      var cntFis = DATA_DICTIONARY.filter(function (d) { return d.cat === 'fiscal'; }).length;
      var cntHh = DATA_DICTIONARY.filter(function (d) { return d.cat === 'household'; }).length;
      area.innerHTML =
        '<div class="flex items-center justify-between gap-2 mb-2"><h3 class="font-serif-ec text-base font-bold ec-accent-text">' +
        (isEn ? 'Smart Economic Data Dictionary' : 'Akıllı İktisadi Veri Sözlüğü') +
        '</h3><span id="dict-counter" class="font-mono-ec text-xs text-[#58A6FF]">' + totalDict + ' / ' + totalDict + '</span></div>' +
        '<input type="text" id="dict-search-input" placeholder="' + (isEn ? 'Search by title, symbol, definition, or system role...' : 'Başlık, sembol, tanım veya sistem işlevinde ara...') + '" class="ec-subcard w-full px-3 py-2 rounded-lg border border-slate-700/60 focus:border-[#D4AF37] text-xs text-slate-100 outline-none mb-2.5">' +
        '<div class="flex flex-wrap gap-1.5 mb-3">' +
        '<button type="button" data-dict-cat="all" class="px-2.5 py-1 rounded-md text-[10px] font-semibold border ec-tab-active">' + (isEn ? 'All (' + totalDict + ')' : 'Tümü (' + totalDict + ')') + '</button>' +
        '<button type="button" data-dict-cat="macro" class="px-2.5 py-1 rounded-md text-[10px] font-semibold border ec-tab-idle">' + (isEn ? 'Macroeconomics (' + cntMacro + ')' : 'Makroekonomi (' + cntMacro + ')') + '</button>' +
        '<button type="button" data-dict-cat="monetary" class="px-2.5 py-1 rounded-md text-[10px] font-semibold border ec-tab-idle">' + (isEn ? 'Monetary Policy (' + cntMon + ')' : 'Para Politikası (' + cntMon + ')') + '</button>' +
        '<button type="button" data-dict-cat="fiscal" class="px-2.5 py-1 rounded-md text-[10px] font-semibold border ec-tab-idle">' + (isEn ? 'Fiscal Policy (' + cntFis + ')' : 'Maliye Politikası (' + cntFis + ')') + '</button>' +
        '<button type="button" data-dict-cat="household" class="px-2.5 py-1 rounded-md text-[10px] font-semibold border ec-tab-idle">' + (isEn ? 'Households & Banking (' + cntHh + ')' : 'Hanehalkı & Bankacılık (' + cntHh + ')') + '</button>' +
        '</div>' +
        '<div id="dict-items-list" class="space-y-2.5"></div>';

      var activeCat = 'all';
      var renderDict = function () {
        var q = (document.getElementById('dict-search-input').value || '').toLowerCase().trim();
        var items = DATA_DICTIONARY.filter(function (d) {
          var nm = isEn ? d.nameEn : d.nameTr;
          var df = isEn ? d.defEn : d.defTr;
          var rl = isEn ? d.roleEn : d.roleTr;
          return (activeCat === 'all' || d.cat === activeCat) &&
            (!q || nm.toLowerCase().indexOf(q) >= 0 || df.toLowerCase().indexOf(q) >= 0 || rl.toLowerCase().indexOf(q) >= 0);
        });
        var cEl = document.getElementById('dict-counter');
        if (cEl) cEl.textContent = items.length + ' / ' + totalDict;
        var lEl = document.getElementById('dict-items-list');
        if (lEl) {
          lEl.innerHTML = items.map(function (d) {
            return (
              '<div class="ec-subcard rounded-xl p-3.5 space-y-2">' +
              '<div class="flex items-center justify-between gap-2"><span class="text-xs font-bold ec-accent-text">' + d.id + '. ' + (isEn ? d.nameEn : d.nameTr) + '</span></div>' +
              '<div class="text-[11.5px] text-slate-200 leading-relaxed"><span class="text-slate-400 font-semibold">' + (isEn ? '1. Academic Definition: ' : '1. Geniş Akademik Tanım: ') + '</span>' + (isEn ? d.defEn : d.defTr) + '</div>' +
              '<div class="space-y-1"><div class="text-[10.5px] text-slate-400 font-semibold">' + (isEn ? '2. Mathematical Representation:' : '2. Matematiksel Gösterim:') + '</div><div class="ec-katex-box text-center">' + texFn(d.tex, false) + '</div></div>' +
              '<div class="text-[11.5px] text-slate-200 leading-relaxed"><span class="ec-accent-text font-semibold">' + (isEn ? '3. System Role & Sector Impact: ' : '3. Sistem İçi İşlevi ve Sektörel Etki: ') + '</span>' + (isEn ? d.roleEn : d.roleTr) + '</div>' +
              '</div>'
            );
          }).join('');
        }
      };

      document.getElementById('dict-search-input').addEventListener('input', renderDict);
      document.querySelectorAll('[data-dict-cat]').forEach(function (b) {
        b.addEventListener('click', function () {
          activeCat = b.getAttribute('data-dict-cat');
          document.querySelectorAll('[data-dict-cat]').forEach(function (x) {
            var on = x.getAttribute('data-dict-cat') === activeCat;
            x.className = 'px-2.5 py-1 rounded-md text-[10px] font-semibold border ' + (on ? 'ec-tab-active' : 'ec-tab-idle');
          });
          renderDict();
        });
      });
      renderDict();
    } else if (activeDrawerTab === 'settings') {
      var prefs = loadDisplayPrefs();
      var optCls = function (active) {
        return 'ec-settings-opt py-2.5 px-3 rounded-xl border text-xs transition-all ' +
          (active ? 'ec-settings-opt-active font-bold' : 'font-medium');
      };
      var isLightPreset = (prefs.theme === 'light');
      var isDarkPreset  = (prefs.theme !== 'light');

      area.innerHTML = (
        '<div class="flex items-center gap-2 mb-1.5">' +
        '<svg class="w-4 h-4 ec-nav-icon shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>' +
        '<h3 class="font-serif-ec text-base font-bold text-[#F5DC9B]">' + (isEn ? 'Settings & Theme' : 'Ayarlar ve Tema') + '</h3>' +
        '</div>' +
        '<p class="text-xs ec-settings-sub mb-4 leading-relaxed">' + (isEn
          ? 'Configure display theme, background animation, surface transparency, typography scale, and simulation preferences.'
          : 'Görünüm teması, arka plan animasyonu, kart saydamlığı, yazı ölçeği ve simülasyon tercihlerini yapılandırın.') + '</p>' +

        '<div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-4">' +
        '<button type="button" id="btn-preset-default-dark" class="ec-preset-card ' + (isDarkPreset ? 'ec-preset-card-active' : '') + ' px-3.5 py-3 rounded-xl border text-left transition-all">' +
        '<div class="text-xs font-bold ec-preset-title">' + (isEn ? 'Standard Dark Profile' : 'Standart Koyu Profil') + '</div>' +
        '<div class="text-[11px] ec-settings-sub mt-0.5">' + (isEn ? 'Dark theme, animated globe, glass surface' : 'Koyu tema, hareketli arka plan, cam yüzey') + '</div>' +
        '</button>' +
        '<button type="button" id="btn-preset-eye-comfort" class="ec-preset-card ' + (isLightPreset ? 'ec-preset-card-active' : '') + ' px-3.5 py-3 rounded-xl border text-left transition-all">' +
        '<div class="text-xs font-bold ec-preset-title">' + (isEn ? 'Light Theme Profile' : 'Açık Tema Profili') + '</div>' +
        '<div class="text-[11px] ec-settings-sub mt-0.5">' + (isEn ? 'Light theme, animated globe, glass surface' : 'Açık tema, hareketli arka plan, cam yüzey') + '</div>' +
        '</button>' +
        '</div>' +

        '<div class="space-y-3 text-xs pb-8">' +

        '<div class="ec-settings-card rounded-xl border p-3.5 space-y-2">' +
        '<div class="font-bold ec-settings-heading">' + (isEn ? '1. Background Display' : '1. Arka Plan Görünümü') + '</div>' +
        '<div class="grid grid-cols-3 gap-2">' +
        '<button type="button" data-pref-bg="live" class="' + optCls(prefs.bgMode === 'live') + '">' + (isEn ? 'Animated' : 'Hareketli') + '</button>' +
        '<button type="button" data-pref-bg="static" class="' + optCls(prefs.bgMode === 'static') + '">' + (isEn ? 'Static' : 'Durağan') + '</button>' +
        '<button type="button" data-pref-bg="off" class="' + optCls(prefs.bgMode === 'off') + '">' + (isEn ? 'Minimal' : 'Kapalı') + '</button>' +
        '</div></div>' +

        '<div class="ec-settings-card rounded-xl border p-3.5 space-y-2">' +
        '<div class="font-bold ec-settings-heading">' + (isEn ? '2. Surface Style' : '2. Kart Yüzeyi') + '</div>' +
        '<div class="grid grid-cols-2 gap-2">' +
        '<button type="button" data-pref-matte="off" class="' + optCls(!prefs.matte) + '">' + (isEn ? 'Glass & Depth (Default)' : 'Cam ve Derinlik (Varsayılan)') + '</button>' +
        '<button type="button" data-pref-matte="on" class="' + optCls(prefs.matte) + '">' + (isEn ? 'Matte Surface' : 'Mat Yüzey') + '</button>' +
        '</div></div>' +

        '<div class="ec-settings-card rounded-xl border p-3.5 space-y-2">' +
        '<div class="font-bold ec-settings-heading">' + (isEn ? '3. Typography Scale' : '3. Yazı Ölçeği') + '</div>' +
        '<div class="grid grid-cols-3 gap-2">' +
        '<button type="button" data-pref-font="normal" class="' + optCls(prefs.fontScale === 'normal') + '">' + (isEn ? 'Standard (100%)' : 'Standart (%100)') + '</button>' +
        '<button type="button" data-pref-font="lg" class="' + optCls(prefs.fontScale === 'lg') + '">' + (isEn ? 'Large (110%)' : 'Büyük (%110)') + '</button>' +
        '<button type="button" data-pref-font="xl" class="' + optCls(prefs.fontScale === 'xl') + '">' + (isEn ? 'Extra Large (120%)' : 'Çok Büyük (%120)') + '</button>' +
        '</div></div>' +

        '<div class="ec-settings-card rounded-xl border p-3.5 space-y-2">' +
        '<div class="font-bold ec-settings-heading">' + (isEn ? '4. Default Chart View' : '4. Varsayılan Grafik Görünümü') + '</div>' +
        '<div class="grid grid-cols-2 gap-2">' +
        '<button type="button" data-pref-chart="timeseries" class="' + optCls(prefs.defaultChart !== 'theory') + '">' + (isEn ? 'Time Series' : 'Zaman Serisi') + '</button>' +
        '<button type="button" data-pref-chart="theory" class="' + optCls(prefs.defaultChart === 'theory') + '">' + (isEn ? 'Theory & Equilibrium' : 'İktisat Teorisi & Denge') + '</button>' +
        '</div></div>' +

        '<div class="ec-settings-card rounded-xl border p-3.5 space-y-2">' +
        '<div class="font-bold ec-settings-heading">' + (isEn ? '5. Calculation Mode' : '5. Hesaplama Modu') + '</div>' +
        '<div class="grid grid-cols-2 gap-2">' +
        '<button type="button" data-pref-instant="off" class="' + optCls(!prefs.instantMode) + '">' + (isEn ? 'Step-by-Step Analysis' : 'Aşamalı Analiz (Varsayılan)') + '</button>' +
        '<button type="button" data-pref-instant="on" class="' + optCls(!!prefs.instantMode) + '">' + (isEn ? 'Instant Calculation' : 'Anlık Hesaplama') + '</button>' +
        '</div></div>' +

        '</div>'
      );

      var updateAndRedraw = function (patch) {
        var next = Object.assign({}, loadDisplayPrefs(), patch);
        applyDisplayPrefs(next, false);
        showDrawerTab('settings');
      };
      var pEye = document.getElementById('btn-preset-eye-comfort');
      if (pEye) pEye.addEventListener('click', function () {
        updateAndRedraw({ theme: 'light', bgMode: 'live', matte: false, fontScale: 'normal' });
      });
      var pDef = document.getElementById('btn-preset-default-dark');
      if (pDef) pDef.addEventListener('click', function () {
        updateAndRedraw({ theme: 'dark', bgMode: 'live', matte: false, fontScale: 'normal', defaultChart: 'timeseries', instantMode: false });
      });
      area.querySelectorAll('[data-pref-bg]').forEach(function (btn) {
        btn.addEventListener('click', function () { updateAndRedraw({ bgMode: btn.getAttribute('data-pref-bg') }); });
      });
      area.querySelectorAll('[data-pref-matte]').forEach(function (btn) {
        btn.addEventListener('click', function () { updateAndRedraw({ matte: btn.getAttribute('data-pref-matte') === 'on' }); });
      });
      area.querySelectorAll('[data-pref-font]').forEach(function (btn) {
        btn.addEventListener('click', function () { updateAndRedraw({ fontScale: btn.getAttribute('data-pref-font') }); });
      });
      area.querySelectorAll('[data-pref-chart]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var v = btn.getAttribute('data-pref-chart');
          updateAndRedraw({ defaultChart: v });
          var cb = document.querySelector('[data-chart-view="' + v + '"]');
          if (cb) cb.click();
        });
      });
      area.querySelectorAll('[data-pref-instant]').forEach(function (btn) {
        btn.addEventListener('click', function () { updateAndRedraw({ instantMode: btn.getAttribute('data-pref-instant') === 'on' }); });
      });
    } else if (activeDrawerTab === 'credits') {
      area.innerHTML = isEn ? (
        '<h3 class="font-serif-ec text-base font-bold text-[#F1D592] mb-3">Academic Credits, DOI & Legal Rights</h3>' +
        '<div class="rounded-xl bg-[#0E1117]/80 border border-[#D4AF37]/40 p-4 space-y-2.5 text-xs text-slate-200">' +
        '<div><span class="text-slate-400">Developer & Project Owner:</span> <strong>Yunus Emre Kuşdil</strong></div>' +
        '<div><span class="text-slate-400">Institution:</span> Dokuz Eylül University, Faculty of Economics — Department of Economics</div>' +
        '<div><span class="text-slate-400">Academic Contact:</span> <span class="font-mono-ec text-[#58A6FF]">yunusemre.kusdil@ogr.deu.edu.tr</span></div>' +
        '<div><span class="text-slate-400">Official Citation (APA):</span> Kuşdil, Y. E. (2026). <em>Econchess: AI-Assisted Behavioral Macroeconomic Crisis and Policy Simulator</em>. Zenodo.</div>' +
        '<div><span class="text-slate-400">International DOI:</span> <a href="https://zenodo.org/records/22960310" target="_blank" rel="noopener" class="font-mono-ec text-[#F1D592] underline">10.5281/zenodo.22960310</a></div>' +
        '<div><span class="text-slate-400">Intellectual Property:</span> Protected under Law No. 5846 on Intellectual and Artistic Works and international Priority Right via CERN Zenodo timestamp.</div>' +
        '</div>'
      ) : (
        '<h3 class="font-serif-ec text-base font-bold text-[#F1D592] mb-3">Akademik Künye, DOI ve Yasal Haklar</h3>' +
        '<div class="rounded-xl bg-[#0E1117]/80 border border-[#D4AF37]/40 p-4 space-y-2.5 text-xs text-slate-200">' +
        '<div><span class="text-slate-400">Geliştirici ve Proje Sahibi:</span> <strong>Yunus Emre Kuşdil</strong></div>' +
        '<div><span class="text-slate-400">Kurumsal Unvan:</span> Dokuz Eylül Üniversitesi, İktisat Fakültesi – İktisat Bölümü</div>' +
        '<div><span class="text-slate-400">Akademik İletişim:</span> <span class="font-mono-ec text-[#58A6FF]">yunusemre.kusdil@ogr.deu.edu.tr</span></div>' +
        '<div><span class="text-slate-400">Resmi Yayın (APA):</span> Kuşdil, Y. E. (2026). <em>Econchess: Yapay Zekâ Destekli Davranışsal Makroekonomik Kriz ve Politika Simülatörü</em>. Zenodo.</div>' +
        '<div><span class="text-slate-400">Uluslararası DOI:</span> <a href="https://zenodo.org/records/22960310" target="_blank" rel="noopener" class="font-mono-ec text-[#F1D592] underline">10.5281/zenodo.22960310</a></div>' +
        '<div><span class="text-slate-400">Fikri Mülkiyet ve Koruma:</span> 5846 Sayılı Fikir ve Sanat Eserleri Kanunu (FSEK) ve CERN Zenodo zaman damgası ile uluslararası öncelik hakkı (Priority Right) kapsamında koruma altındadır.</div>' +
        '</div>'
      );
    }
  }

  function applyLanguage(app, code) {
    app.lang = code === 'en' ? 'en' : 'tr';
    var isEn = app.lang === 'en';

    // Update <html lang="..."> so English uppercase NEVER renders Turkish dotted 'İ'
    if (document && document.documentElement) {
      document.documentElement.lang = isEn ? 'en' : 'tr';
    }
    if (document) {
      document.title = isEn
        ? 'EconChess Platform v2.1.6 — AI-Assisted Behavioral Macroeconomic Simulator'
        : 'EconChess Platform v2.1.6 — Yapay Zekâ Destekli Davranışsal Makroekonomik Simülatör';
    }

    // Invalidate cached audit report & stop active audio so language lock stays 100% strict
    app._lastAuditReport = null;
    if (root.EconChessAI && typeof root.EconChessAI.stopGovernorVoiceBriefing === 'function') {
      root.EconChessAI.stopGovernorVoiceBriefing();
    }

    var bTr = document.getElementById('lang-btn-tr');
    var bEn = document.getElementById('lang-btn-en');
    if (bTr) bTr.className = 'text-xs font-bold transition-colors ' + (!isEn ? 'text-[#F1D592]' : 'text-slate-400 hover:text-slate-200');
    if (bEn) bEn.className = 'text-xs font-bold transition-colors ' + (isEn ? 'text-[#F1D592]' : 'text-slate-400 hover:text-slate-200');

    var dict = I18N_UI[app.lang] || I18N_UI.tr;
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var k = el.getAttribute('data-i18n');
      if (dict[k] !== undefined) el.textContent = dict[k];
    });
    document.querySelectorAll('[data-i18n-html]').forEach(function (el) {
      var k = el.getAttribute('data-i18n-html');
      if (dict[k] !== undefined) el.innerHTML = dict[k];
    });

    // Refresh shock selector labels in active language
    if (root.EconChessTerminal && typeof root.EconChessTerminal.populateShockSelect === 'function') {
      root.EconChessTerminal.populateShockSelect(app);
    }

    // Re-render open drawer tab immediately so zero wrong-language strings remain
    var drawerPanel = document.getElementById('academy-modal-panel');
    if (drawerPanel && !drawerPanel.classList.contains('hidden')) {
      showDrawerTab(activeDrawerTab);
    }

    // Sync quick theme toggle label to active language immediately
    var curDisplay = loadDisplayPrefs();
    var qLblLang = document.getElementById('quick-theme-label');
    if (qLblLang) {
      qLblLang.textContent = (curDisplay.theme === 'light')
        ? (isEn ? 'Dark Theme' : 'Koyu Tema')
        : (isEn ? 'Light Theme' : 'Açık Tema');
    }

    // Re-render current active page, headlines, agent quotes & quarter AI briefing in target language
    if (app.currentState) {
      var histLen = Array.isArray(app.history) ? app.history.length : 0;
      var lastRec = histLen >= 1 ? app.history[histLen - 1] : null;
      var prevRec = histLen >= 2 ? app.history[histLen - 2] : null;
      var prevSt = prevRec ? prevRec.state : app.currentState;
      var prevPol = prevRec ? prevRec.policy : app.policy;

      if (root.EconChessAI && root.EconChessAI.buildDeterministicHeadlines) {
        app.breakingHeadlines = root.EconChessAI.buildDeterministicHeadlines(app.quarter, app.currentState, app.policy, prevSt, isEn);
      }

      // Immediately refresh deterministic agent reactions in the target language (zero stale cross-language AI quotes)
      if (root.EconChessAgents && typeof root.EconChessAgents.getTenAgentReactions === 'function' && app.households) {
        app.latestAgents = root.EconChessAgents.getTenAgentReactions(app.households, app.currentState, prevSt, app.policy, prevPol, app.lang, app.lastGuidanceResult);
      }

      // Immediately replace stale wrong-language AI briefing with target-language deterministic briefing,
      // then refresh live AI in the target language if in smart/deep mode
      if (app.quarter > 0 && root.EconChessAI && typeof root.EconChessAI.buildDeterministicQuarterBriefing === 'function') {
        var activeAiModeL = app.aiMode || 'smart';
        var instantBrief = root.EconChessAI.buildDeterministicQuarterBriefing(
          app.quarter, prevSt, app.currentState, app.policy,
          lastRec ? lastRec.equations : null, lastRec ? lastRec.shock : null,
          app.lastGuidanceResult || null, app.lang, activeAiModeL, prevPol
        );
        app.aiBriefing = instantBrief;
        app.aiQuarterPulse = instantBrief;
        app.aiPulseLoading = false;

        if (activeAiModeL !== 'fast' && typeof root.EconChessAI.generateUnifiedQuarterBriefing === 'function') {
          var targetQ = app.quarter;
          var targetLang = app.lang;
          root.EconChessAI.generateUnifiedQuarterBriefing(
            targetQ, prevSt, app.currentState, app.policy,
            lastRec ? lastRec.equations : null, lastRec ? lastRec.shock : null,
            app.lastGuidanceResult || null, prevPol, targetLang, activeAiModeL,
            app.households, app.latestAgents, app.activeProjectId
          ).then(function (liveRes) {
            if (app.quarter !== targetQ || app.lang !== targetLang) return;
            app.aiBriefing = liveRes;
            app.aiQuarterPulse = liveRes;
            if (liveRes && liveRes.agentReactions && Array.isArray(app.latestAgents)) {
              for (var i = 0; i < app.latestAgents.length; i++) {
                var aItem = app.latestAgents[i];
                if (aItem && aItem.code && liveRes.agentReactions[aItem.code]) {
                  aItem.quote = liveRes.agentReactions[aItem.code];
                  aItem.aiVoiced = true;
                }
              }
              if (app.currentPage === 'cockpit' && root.EconChessCockpit && typeof root.EconChessCockpit.renderPersonas === 'function') {
                root.EconChessCockpit.renderPersonas(app, app.latestAgents);
              }
            }
            if (app.currentPage === 'cockpit' && root.EconChessCockpit && typeof root.EconChessCockpit.renderAiPulseBanner === 'function') {
              root.EconChessCockpit.renderAiPulseBanner(app);
            }
          }).catch(function () {});
        }
      } else {
        app.aiBriefing = null;
        app.aiQuarterPulse = null;
      }
    }

    if (app.currentPage === 'setup' && root.EconChessSetup) root.EconChessSetup.renderSetupPage(app);
    if (app.currentPage === 'briefing' && root.EconChessBriefing) root.EconChessBriefing.renderBriefingPage(app);
    if (app.currentPage === 'cockpit' && root.EconChessCockpit) root.EconChessCockpit.renderCockpit(app);
    if (app.currentPage === 'cockpit' && root.EconChessTerminal && typeof root.EconChessTerminal.renderTerminalAndSynthesis === 'function') root.EconChessTerminal.renderTerminalAndSynthesis(app);
    if (app.currentPage === 'report' && root.EconChessReport) root.EconChessReport.renderFinalReport(app);
    if (root.EconChessInfo) root.EconChessInfo.hideInfoPopover();
    if (root.EconChessChatWidget) root.EconChessChatWidget.syncLayoutOffset(app);
  }

  function bindDrawerAndLanguage(app) {
    _drawerAppRef = app;
    if (root.EconChessProjects && typeof root.EconChessProjects.updateDrawerProjectBadge === 'function') {
      root.EconChessProjects.updateDrawerProjectBadge(root.EconChessProjects.loadAllProjects().length);
    }
    var newProjBtn = document.getElementById('btn-drawer-new-project');
    if (newProjBtn && !newProjBtn._ecBound) {
      newProjBtn._ecBound = true;
      newProjBtn.addEventListener('click', function () {
        if (root.EconChessProjects && typeof root.EconChessProjects.startNewProject === 'function') {
          root.EconChessProjects.startNewProject(app);
        }
      });
    }
    var quickThemeBtn = document.getElementById('btn-quick-theme-toggle');
    if (quickThemeBtn && !quickThemeBtn._ecBound) {
      quickThemeBtn._ecBound = true;
      quickThemeBtn.addEventListener('click', function () {
        var cur = loadDisplayPrefs();
        if (cur.theme === 'light') {
          applyDisplayPrefs(Object.assign({}, cur, { theme: 'dark', bgMode: 'live', matte: false, fontScale: 'normal' }), false);
        } else {
          applyDisplayPrefs(Object.assign({}, cur, { theme: 'light', bgMode: 'live', matte: false, fontScale: 'normal' }), false);
        }
        if (activeDrawerTab === 'settings') showDrawerTab('settings');
      });
    }
    var openBtn = document.getElementById('btn-open-drawer');
    var closeBtn = document.getElementById('btn-close-drawer');
    var bd = document.getElementById('academy-modal-backdrop');
    applyDisplayPrefs(loadDisplayPrefs(), true);
    if (openBtn) openBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      if (root.EconChessProjects && typeof root.EconChessProjects.updateDrawerProjectBadge === 'function') {
        root.EconChessProjects.updateDrawerProjectBadge(root.EconChessProjects.loadAllProjects().length);
      }
      openDrawer('menu');
    });
    if (closeBtn) closeBtn.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); closeDrawer(); });
    if (bd) bd.addEventListener('click', function (e) { e.stopPropagation(); closeDrawer(); });
    var backBtn = document.getElementById('btn-drawer-back');
    if (backBtn) backBtn.addEventListener('click', function (e) { e.stopPropagation(); showDrawerMenu(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeDrawer(); });

    document.querySelectorAll('[data-drawer-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var tab = btn.getAttribute('data-drawer-tab');
        if (tab === 'home') { closeDrawer(); app.navigateTo('landing'); }
        else showDrawerTab(tab);
      });
    });

    var bTr = document.getElementById('lang-btn-tr');
    var bEn = document.getElementById('lang-btn-en');
    if (bTr) bTr.addEventListener('click', function () { applyLanguage(app, 'tr'); if (root.EconChessAuth) root.EconChessAuth.updateHeaderAuthButton(); });
    if (bEn) bEn.addEventListener('click', function () { applyLanguage(app, 'en'); if (root.EconChessAuth) root.EconChessAuth.updateHeaderAuthButton(); });
  }

  root.EconChessAcademy = {
    EQUATIONS_18: EQUATIONS_18,
    DATA_DICTIONARY: DATA_DICTIONARY,
    I18N_UI: I18N_UI,
    openDrawer: openDrawer,
    closeDrawer: closeDrawer,
    showDrawerTab: showDrawerTab,
    applyLanguage: applyLanguage,
    applyDisplayPrefs: applyDisplayPrefs,
    loadDisplayPrefs: loadDisplayPrefs,
    bindDrawerAndLanguage: bindDrawerAndLanguage
  };
})(typeof window !== 'undefined' ? window : globalThis);
