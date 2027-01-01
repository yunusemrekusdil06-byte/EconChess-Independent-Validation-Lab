/* === tooltip_katex_engine.js === */
/**
 * EconChess Platform v1.0 — KaTeX Renderer, Data Provenance & Touch-Friendly (i) Popover Engine
 * Provides 3-layer scaffolding popovers (Definition + KaTeX Formula + System Role + Data Provenance)
 * for every setup slider, policy lever, KPI card, banking indicator (NPL, CAR, Capital Flows), and final metric.
 * Zero Emojis.
 */
(function (root) {
  'use strict';

  var INFO_CATALOG = {
    setup_tab_g20: {
      titleTr: 'Seçilmiş Küresel Ekonomiler',
      titleEn: 'Selected Global Economies',
      sym: 'G20',
      tex: '\\text{Baz} = \\{\\pi_0, i_0, g_0, u_0, \\text{CDS}_0, R_0\\}_{\\text{Gerçek}}',
      defTr: 'Türkiye, ABD, Almanya, Japonya, Birleşik Krallık gibi 10 gerçek ülkenin güncel makroekonomik verileriyle doğrudan simülasyona başlamanızı sağlar.',
      defEn: 'Start directly with calibrated real-world macro baselines for 10 major global economies (Turkey, US, Germany, Japan, UK, etc.).',
      roleTr: 'Her ülkenin kendi başlangıç enflasyonu, faizi, rezervi ve kurumsal güvenilirlik profili yüklüdür.',
      roleEn: 'Each country loads with its own starting inflation, rate, FX reserves, and institutional credibility profile.'
    },
    setup_tab_archetypes: {
      titleTr: 'Hazır Ülke Arketipleri',
      titleEn: 'Ready Country Archetypes',
      sym: 'ARK',
      tex: '\\text{Profil} \\in \\{\\text{Kronik Enflasyon}, \\text{Borç Sarmalı}, \\text{Deflasyon}\\}',
      defTr: 'Kronik enflasyon, borç sarmalı, ikiz açık, deflasyon tuzağı ve geçiş ekonomisi gibi 6 yapısal makroekonomik arketipi laboratuvar ortamında test etmenizi sağlar.',
      defEn: 'Test 6 structural macroeconomic archetypes in a controlled lab setting: chronic inflation, debt spiral, twin deficits, deflation trap, and more.',
      roleTr: 'Teorik para ve maliye politikalarının farklı kırılganlık rejimlerindeki aktarım farklarını karşılaştırmak için idealdir.',
      roleEn: 'Ideal for comparing how monetary and fiscal policy transmission differs across structural vulnerability regimes.'
    },
    setup_tab_historical: {
      titleTr: 'Tarihsel Krizler',
      titleEn: 'Historical Crises',
      sym: 'KRZ',
      tex: 't \\in \\{1979, 2001, 2008, 2010\\}',
      defTr: '2001 Türkiye Krizi, 1970\x27ler Stagflasyonu, 2008 Küresel Finans Krizi ve Euro Bölgesi Borç Krizi gibi dönüm noktalarını kendi politika kararlarınızla yeniden yönetmenizi sağlar.',
      defEn: 'Replay landmark historical crises (2001 Turkey, 1970s Stagflation, 2008 GFC, Eurozone Debt Crisis) with your own policy decisions.',
      roleTr: 'Tarihsel politika hatalarını veya alternatif dezenflasyon patikalarını karşı-olgusal olarak sınamanıza imkân tanır.',
      roleEn: 'Lets you test counterfactual disinflation paths and alternative crisis responses against history.'
    },
    setup_tab_custom: {
      titleTr: 'Serbest Senaryo Oluştur',
      titleEn: 'Create Custom Scenario',
      sym: 'LAB',
      tex: '\\mathbf{X}_0 = (\\pi_0, g_0, i_0, u_0, \\text{CDS}_0, B_0, D_0, R_0, \\text{CA}_0, G_0, \\text{CBI}, \\text{RoL})',
      defTr: 'Enflasyon, büyüme, politika faizi, işsizlik, CDS, bütçe, kamu borcu, döviz rezervi, cari denge, Gini ve kurumsal bağımsızlık dahil 12 temel motor parametresini sıfırdan belirleyip kendi ekonominizi kurmanızı sağlar.',
      defEn: 'Configure 12 core engine parameters from scratch—inflation, growth, policy rate, unemployment, CDS, budget, debt, reserves, current account, Gini, and institutional quality.',
      roleTr: 'Tüm sürgüler doğrudan 8 çeyreklik makroekonomik dinamik motora ve 12 toplumsal kesime canlı olarak aktarılır.',
      roleEn: 'Every slider feeds directly into the live 8-quarter macro engine and all 12 socioeconomic sectors.'
    },
    cbIndependence: {
      titleTr: 'Merkez Bankası Bağımsızlığı (0–100)',
      titleEn: 'Central Bank Independence (0–100)',
      sym: 'CBI',
      tex: '\\Delta \\pi^e_t \\propto (1 - \\text{CBI}/100) \\cdot \\text{Şok}_t',
      defTr: 'Merkez Bankasının siyasi baskılardan bağımsız faiz ve likidite kararı alma gücünü (0–100 ölçeğinde) ölçer.',
      defEn: 'Measures the central bank\x27s operational independence from political interference on a 0–100 scale.',
      roleTr: 'Yüksek CBI enflasyon beklentilerini çıpalar ve aynı dezenflasyon için gereken büyüme fedakârlığını (Sacrifice Ratio) azaltır.',
      roleEn: 'Higher CBI anchors inflation expectations and lowers the output sacrifice needed to bring inflation down.'
    },
    ruleOfLaw: {
      titleTr: 'Hukuk & Mali Güvenilirlik (0–100)',
      titleEn: 'Rule of Law & Fiscal Credibility (0–100)',
      sym: 'RoL',
      tex: '\\text{CDS}_t = f(\\text{Borç}, \\text{Rezerv}, -\\text{RoL})',
      defTr: 'Sözleşme güvenliği, kurumsal öngörülebilirlik ve mali disiplin çıpasının (0–100) bileşik endeksidir.',
      defEn: 'Composite index (0–100) of legal predictability, contract enforcement, and fiscal credibility.',
      roleTr: 'Yüksek kurumsal güvenilirlik CDS risk primini baskılar, uzun vadeli sermaye girişini ve verimlilik büyümesini destekler.',
      roleEn: 'Stronger institutional credibility compresses CDS spreads and supports long-term capital inflows and productivity.'
    },
    guidance_hawkish: {
      titleTr: 'Şahin (Sıkılaştırıcı) Sözlü Yönlendirme', titleEn: 'Hawkish Forward Guidance', sym: 'G_t^{\\text{hawk}}',
      tex: '\\mathbb{E}_t[\\pi_{t+1}] \\downarrow, \\quad \\text{Cred}_t \\uparrow \\text{ if } \\Delta i_t \\ge 0',
      defTr: 'Merkez Bankasının enflasyonla mücadelede kararlı olduğunu, gerekirse faiz artıracağını veya faizi uzun süre yüksek tutacağını piyasalara ilan etmesidir.',
      defEn: 'Central Bank commitment to prioritize disinflation by signaling potential rate hikes or keeping rates restrictive for longer.',
      roleTr: 'Enflasyon beklentilerini ve kur baskısını aşağı çeker; ancak Şahin sinyal verip faiz indirilirse kredibilite sert düşer (-12 puan) ve CDS sıçrar.',
      roleEn: 'Anchors inflation expectations and eases FX pressure, but cutting rates after a Hawkish signal severely damages credibility (-12 pts).'
    },
    guidance_neutral: {
      titleTr: 'Nötr (Veri Odaklı) Sözlü Yönlendirme', titleEn: 'Neutral (Data-Dependent) Forward Guidance', sym: 'G_t^{\\text{neut}}',
      tex: 'i_{t+1} = f(\\pi_t, \\tilde{Y}_t, \\text{CDS}_t)',
      defTr: 'Merkez Bankasının önceden sıkılaşma veya gevşeme taahhüdü vermeden, gelecek makroekonomik verilere göre adım atacağını duyurmasıdır.',
      defEn: 'A balanced stance signaling that future rate moves depend strictly on incoming inflation and growth data without pre-commitment.',
      roleTr: 'Politika esnekliğini korur ve sözlü yönlendirme kırılması riskini azaltır; ancak yüksek enflasyon ortamında beklentileri Şahin duruş kadar hızlı kıramaz.',
      roleEn: 'Preserves flexibility and lowers credibility-break risk, though it anchors high inflation expectations more slowly than a Hawkish stance.'
    },
    guidance_dovish: {
      titleTr: 'Güvercin (Destekleyici) Sözlü Yönlendirme', titleEn: 'Dovish Forward Guidance', sym: 'G_t^{\\text{dove}}',
      tex: 'i_t^{\\text{loan}} \\downarrow, \\quad Y_t \\uparrow, \\quad \\Delta \\ln(E_t) \\uparrow',
      defTr: 'Merkez Bankasının büyüme ve istihdamı desteklemek amacıyla faiz indirimi veya gevşek finansal koşullar yönünde sinyal vermesidir.',
      defEn: 'Central Bank signaling willingness to cut rates or ease financial conditions to support economic growth and employment.',
      roleTr: 'Kredi maliyetlerini ve işsizlik baskısını hafifletir; ancak enflasyon hedefin çok üzerindeyken Güvercin duruş kur geçişkenliğini ve CDS primini artırabilir.',
      roleEn: 'Eases credit costs and unemployment pressure, but when inflation is well above target it can trigger FX pass-through and wider CDS spreads.'
    },
    credibility: {
      titleTr: 'Sözlü Yönlendirme ve Kredibilite', titleEn: 'Forward Guidance & Credibility', sym: '\\text{Cred}_t',
      tex: '\\Delta \\text{Cred}_t = +4\\,\\mathbb{I}(\\text{Aligned}) - 12\\,\\mathbb{I}(\\text{Broken}), \\quad \\Delta \\text{CDS}_t \\propto -\\Delta \\text{Cred}_t',
      defTr: 'Merkez Bankasının bir önceki dönemdeki Şahin/Nötr/Güvercin sinyali ile fiili faiz kararı arasındaki tutarlılık endeksidir (0-100).',
      defEn: 'Consistency index (0-100) between the Central Bank prior Hawkish/Neutral/Dovish signal and the actual policy rate action.',
      roleTr: 'Sözlü yönlendirmeye aykırı faiz kararı alındığında kredibilite 12 puan düşer, CDS primi sıçrar ve enflasyon beklentileri katılaşır.',
      roleEn: 'Breaking forward guidance cuts credibility by 12 points, spikes CDS spreads, and entrenches inflation expectations.'
    },
    commercialLoanRate: {
      titleTr: 'Ticari Kredi Faizi', titleEn: 'Commercial Loan Rate', sym: 'i_t^{\\text{loan}}',
      tex: 'i_t^{\\text{loan}} = i_t^{\\text{dep}} + 3.2 + 0.14\\,\\text{RRR}_t + 0.45\\,\\text{NPL}_t + \\frac{\\text{CDS}_t}{260}',
      defTr: 'Ticari bankaların KOBİ ve kurumsal firmalara uyguladığı yıllık ortalama kredi fonlama maliyetidir.',
      defEn: 'Average annual borrowing rate charged by commercial banks to SMEs and corporate firms.',
      roleTr: 'Politika faizi, zorunlu karşılıklar ve risk primi üzerinden tepki vererek özel sektör yatırımlarını, KOBİ nakit akışını ve batık kredi (NPL) riskini belirler.',
      roleEn: 'Responds to policy rates, reserve requirements, and CDS spreads, governing corporate investment, SME cash flow, and banking NPL risk.'
    },
    nim: {
      titleTr: 'Net Faiz Marjı (NIM)', titleEn: 'Net Interest Margin (NIM)', sym: '\\text{NIM}_t',
      tex: '\\text{NIM}_t = i_t^{\\text{loan}} - i_t^{\\text{dep}}',
      defTr: 'Ticari bankaların kredi vererek kazandığı ortalama faiz ile mevduat sahiplerine ödediği fonlama faizi arasındaki net kârlılık farkıdır.',
      defEn: 'Net spread between commercial banks average lending rate and deposit funding rate.',
      roleTr: 'Bankacılık sektörünün kârlılığını ve sermaye tamponu (CAR) üretme gücünü gösterir. Aşırı daralması banka kârlılığını bozar; aşırı açılması ise reel sektörün finansman maliyetini ağırlaştırır.',
      roleEn: 'Measures banking profitability and internal capital generation. Excessively compressed NIM weakens banks, while excessively wide NIM squeezes corporate borrowers.'
    },
    taylorRule: {
      titleTr: 'Taylor Kuralı (Para Politikası Referansı)', titleEn: 'Taylor Rule (Monetary Policy Benchmark)', sym: 'i_t^{\\text{Taylor}}',
      tex: 'i_t^{\\text{Taylor}} = r^* + \\pi_t + 0.5(\\pi_t - \\pi^*) + 0.5\\,\\tilde{Y}_t',
      defTr: 'İktisatçı John Taylor tarafından 1993 yılında geliştirilen ve Merkez Bankasının enflasyon hedefi (π*) ile çıktı açığına (Ỹ) bakarak politika faizini kaç yapması gerektiğini hesaplayan temel kuraldır.',
      defEn: 'Benchmark formula proposed by John Taylor (1993) prescribing the policy interest rate based on current inflation, the inflation target (π*), and the output gap (Ỹ).',
      roleTr: 'Faiziniz reçetenin üstündeyse "Kural Üstü (Sıkı)", altındaysa "Kural Altı (Gevşek)" yazar. Yüksek enflasyonda enflasyonu kırmak için faizin Taylor reçetesine yakın veya üzerinde kalması (Taylor Prensibi) gerekir.',
      roleEn: 'Shows whether your chosen rate is tighter ("Above Rule") or looser ("Below Rule") than the benchmark. Satisfying the Taylor Principle helps anchor inflation expectations.'
    },
    taylorStandard: {
      titleTr: 'Standart Taylor Kuralı (1993)', titleEn: 'Standard Taylor Rule (1993)', sym: 'i_t^{\\text{Std}}',
      tex: 'i_t^{\\text{Std}} = r^* + \\pi_t + 0.5(\\pi_t - \\pi^*) + 0.5\\,\\tilde{Y}_t',
      defTr: 'Geçmiş dönemin faizini dikkate almadan, yalnızca mevcut enflasyon açığına ve çıktı açığına göre anlık olarak ideal politika faizini hesaplayan klasik 1993 formülüdür.',
      defEn: 'Classic 1993 specification computing the immediate target policy rate purely from current inflation and output gaps without interest-rate smoothing.',
      roleTr: 'Ekonomide sert bir enflasyon şoku varken hızlı tepki verilmesi gereken durumlarda çıplak referans faizi görmek için kullanılır.',
      roleEn: 'Useful as a pure benchmark to see how aggressively rates should respond during sharp inflation shocks.'
    },
    taylorInertial: {
      titleTr: 'Yumuşatılmış (Ataletli) Taylor Kuralı (ρ = 0.7)', titleEn: 'Inertial / Smoothed Taylor Rule (ρ = 0.7)', sym: 'i_t^{\\text{Inert}}',
      tex: 'i_t^{\\text{Inert}} = 0.7\\,i_{t-1} + 0.3\\,i_t^{\\text{Std}}',
      defTr: 'Gerçek merkez bankalarının (Fed, ECB, TCMB) faizi tek seferde sert zıplatmak yerine %70 oranında önceki faize bağlı kalarak kademeli ayarlamasını (faiz yumuşatması) yansıtan modern kuraldır.',
      defEn: 'Modern central-bank rule incorporating 70% weight on the prior policy rate (interest-rate smoothing) to avoid abrupt financial-market disruptions.',
      roleTr: 'Piyasalarda ani tahvil ve kredi şoku yaratmadan, birkaç çeyreğe yayılan öngörülebilir ve kademeli faiz patikası kurmak için tercih edilir.',
      roleEn: 'Preferred for building a predictable, gradual rate path over several quarters without triggering sudden credit or bond-market shocks.'
    },
    taylorApply: {
      titleTr: 'Taylor Reçetesini Uygula', titleEn: 'Apply Taylor Rule Prescription', sym: 'i_t \\leftarrow i_t^{\\text{Taylor}}',
      tex: 'i_t = \\text{round}_{0.25}\\!\\left(i_t^{\\text{Taylor}}\\right)',
      defTr: 'Bu butona bastığınızda Politika Faizi sürgüsü otomatik olarak seçili Taylor Kuralının (Standart veya Yumuşatılmış) önerdiği faiz oranına (0.25 puan hassasiyetle) ayarlanır.',
      defEn: 'Clicking this button automatically sets your Policy Rate slider to the active Taylor Rule prescription (rounded to the nearest 0.25 percentage point).',
      roleTr: 'Çeyreği hemen hesaplamaz; yalnızca sürgüyü reçete değerine getirerek Karar Öncesi Risk Pusulasındaki anlık etkisini güvenle önizlemenizi sağlar.',
      roleEn: 'Does not advance the quarter immediately; it previews the prescribed rate on your slider and live Risk Compass before you commit.'
    },
    npl: {
      titleTr: 'Takipteki Krediler Oranı (NPL)', titleEn: 'Non-Performing Loans Ratio (NPL)', sym: '\\text{NPL}_t',
      tex: '\\text{NPL}_t = \\frac{\\text{Non\\text{-}Performing Loans}_t}{\\text{Total Gross Loans}_t} \\times 100',
      defTr: 'Bankacılık sektöründe vadesi 90 günü aşan ve geri ödemesi aksayan kredilerin toplam kredi portföyüne oranıdır.',
      defEn: 'Share of commercial bank loans overdue by more than 90 days relative to total gross loans.',
      roleTr: '%7 üzeri NPL oranı banka bilançolarında karşılık giderlerini büyütür, sermaye yeterliliğini (CAR) aşındırır ve kredi arzını daraltır.',
      roleEn: 'NPL ratios above 7% expand loan-loss provisions, erode capital adequacy (CAR), and contract credit supply.'
    },
    car: {
      titleTr: 'Sermaye Yeterlilik Rasyosu (CAR / SYR)', titleEn: 'Capital Adequacy Ratio (CAR)', sym: '\\text{CAR}_t',
      tex: '\\text{CAR}_t = \\frac{\\text{Tier 1} + \\text{Tier 2 Capital}}{\\text{Risk\\text{-}Weighted Assets}} \\times 100',
      defTr: 'Bankacılık sisteminin özkaynaklarının risk ağırlıklı varlıklara oranını ölçen Basel III dayanıklılık göstergesidir.',
      defEn: 'Basel III solvency buffer measuring bank regulatory capital against risk-weighted assets.',
      roleTr: '%12 yasal eşiğinin altına yaklaşılması bankacılık stresini hızlandırır; yüksek NPL ve negatif büyüme sermaye tamponunu eritir.',
      roleEn: 'Approaching the 12% statutory floor elevates banking stress; rising NPLs and recession erode capital buffers.'
    },
    capitalFlow: {
      titleTr: 'Net Uluslararası Sermaye Akımı', titleEn: 'Net International Capital Flows', sym: '\\text{CF}_t',
      tex: '\\text{CF}_t = \\kappa_r (i_t - \\pi_t - i_t^*) - \\kappa_{\\text{cds}} \\Delta \\text{CDS}_t + \\kappa_c \\Delta \\text{Cred}_t',
      defTr: 'Yabancı portföy ve doğrudan yatırımların dönemsel net giriş (+) veya çıkış (-) hacmidir (Milyar $).',
      defEn: 'Quarterly net inflow (+) or outflow (-) of foreign portfolio and direct capital ($ Billions).',
      roleTr: 'Pozitif reel getiri ve düşen CDS sermaye girişini destekleyerek döviz rezervlerini güçlendirir; ani çıkışlar kur baskısı yaratır.',
      roleEn: 'Positive real yields and falling CDS attract inflows that strengthen FX reserves; sudden stops intensify currency pressure.'
    },
    inflation: {
      titleTr: 'Yıllık Enflasyon Oranı', titleEn: 'Headline CPI Inflation', sym: '\\pi_t',
      tex: '\\pi_t = \\beta \\mathbb{E}_t[\\pi_{t+1}] + \\kappa(Y_t - Y_t^p) + \\gamma \\Delta \\ln(E_t) + \\theta \\text{CostShock}_t',
      defTr: 'Hanehalkı tüketim sepeti maliyetindeki yıllık yüzde değişimdir. Reel satın alma gücünü eritir ve alt gelirlerde tüketimi baskılar.',
      defEn: 'Annual percentage change in the consumer basket cost. Erodes real purchasing power and squeezes low-income consumption.',
      roleTr: 'Dinamik Phillips Eğrisi üzerinden beklentileri, Merkez Bankası faiz kararını ve hanehalkı mutfak enflasyonunu belirler.',
      roleEn: 'Drives expectations via the Dynamic Phillips Curve, Central Bank policy rate decisions, and household kitchen inflation.'
    },
    gdp: {
      titleTr: 'Reel GSYH', titleEn: 'Real GDP', sym: 'Y_t',
      tex: 'Y_t = C_t(Y_{d,t}, \\text{MPC}_j, \\text{DSTI}_{j,t}) + I_t(r_t, \\text{CDS}_t) + G_t + NX_t(e_t)',
      defTr: 'Fiyat etkisinden arındırılmış toplam nihai mal ve hizmet üretim hacmidir.',
      defEn: 'Total volume of final goods and services produced at constant base-year prices.',
      roleTr: 'IS Eğrisi dengesini yansıtır; potansiyel çıktının aşılması ısınmayı, düşüşü resesyon ve işsizliği tetikler.',
      roleEn: 'Reflects IS Curve equilibrium; exceeding potential output causes overheating while shortfalls trigger recession.'
    },
    gdpGrowth: {
      titleTr: 'Reel GSYH Büyümesi', titleEn: 'Real GDP Growth', sym: 'g_t',
      tex: 'g_t = \\frac{Y_t - Y_{t-1}}{Y_{t-1}} \\times 100',
      defTr: 'Ekonominin yıllıklandırılmış reel genişleme veya daralma hızıdır.',
      defEn: 'Annualized real rate of economic expansion or contraction.',
      roleTr: 'Okun Yasası üzerinden işsizlik oranını ve r-g dinamiğiyle kamu borç sürdürülebilirliğini belirler.',
      roleEn: 'Governs unemployment through Okun Law and public debt sustainability through r-g snowball dynamics.'
    },
    outputGap: {
      titleTr: 'Çıktı Açığı', titleEn: 'Output Gap', sym: '\\tilde{Y}_t',
      tex: '\\tilde{Y}_t = \\frac{Y_t - Y_t^p}{Y_t^p}, \\quad Y_t^p = A_t K_t^{\\alpha} L_t^{1-\\alpha}',
      defTr: 'Fiili üretimin enflasyon yaratmadan sürdürülebilen potansiyel üretimden yüzdesel sapmasıdır.',
      defEn: 'Percentage deviation of actual output from non-inflationary potential output.',
      roleTr: 'Pozitif çıktı açığı talep enflasyonunu, negatif çıktı açığı ise durgunluk ve işsizliği besler.',
      roleEn: 'Positive output gap fuels demand-pull inflation; negative gap signals recessionary slack.'
    },
    policyRate: {
      titleTr: 'Politika Faizi (1 Hafta Repo)', titleEn: 'Policy Rate (1-Week Repo)', sym: 'i_t',
      tex: 'i_t = r_t^* + \\pi_t + \\phi_\\pi(\\pi_t - \\pi^*) + \\phi_y \\tilde{Y}_t',
      defTr: 'Merkez Bankasının temel fonlama gösterge faizidir.',
      defEn: 'Primary benchmark funding rate set by the Central Bank.',
      roleTr: 'Reel faiz (IS eğrisi), kredi maliyeti ve açık ekonomi UIP kanalı üzerinden kur ile enflasyonu yöneten ana koldur.',
      roleEn: 'Primary lever steering aggregate demand (IS), credit cost, and FX through open-economy UIP.'
    },
    debtGdp: {
      titleTr: 'Kamu Borcu / GSYH', titleEn: 'Public Debt / GDP', sym: 'd_t',
      tex: 'd_t = \\left(\\frac{1 + r_t}{1 + g_t}\\right) d_{t-1} - pb_t, \\quad pb_t = \\frac{T_t - G_t}{Y_t}',
      defTr: 'Brüt kamu borç stokunun nominal GSYH içindeki yüzdesel payıdır.',
      defEn: 'Ratio of gross public debt stock to nominal GDP.',
      roleTr: '%60 Maastricht eşiği aşıldığında ülke CDS risk primini yukarı iter ve final mali disiplin puanına etki eder.',
      roleEn: 'Exceeding the 60% Maastricht threshold raises CDS risk spreads and weighs on the final fiscal score.'
    },
    gini: {
      titleTr: 'Lorenz Gini Katsayısı', titleEn: 'Lorenz Gini Index', sym: 'G_t',
      tex: 'G = \\frac{2\\sum_{i=1}^{n} i\\,y_i}{n\\sum_{i=1}^{n} y_i} - \\frac{n+1}{n} = 1 - 2\\int_0^1 L(p)\\,dp',
      defTr: '0 (tam eşitlik) ile 1 (tam adaletsizlik) arasında gelir dağılımı eşitsizliği ölçütüdür.',
      defEn: 'Income inequality measure ranging from 0 (perfect equality) to 1 (total inequality).',
      roleTr: '1.000 heterojen Monte Carlo hanehalkının Log-Normal gelir dağılımından her çeyrekte yeniden hesaplanır.',
      roleEn: 'Recomputed every quarter from the 1,000 heterogeneous Monte Carlo household profiles.'
    },
    cds: {
      titleTr: 'CDS Risk Primi (5Y)', titleEn: '5Y Sovereign CDS Spread', sym: '\\text{CDS}_t',
      tex: '1 + i_t = (1 + i_t^*)\\frac{\\mathbb{E}_t[E_{t+1}]}{E_t} + \\frac{\\text{CDS}_t}{10000}',
      defTr: 'Ülke dış borç temerrüt riskine karşı piyasa sigorta primidir (baz puan).',
      defEn: 'Market insurance spread against sovereign external debt default (basis points).',
      roleTr: '300 bp üzeri riskli, 500 bp üzeri kriz bölgesidir; yabancı sermaye akımını ve dış borçlanma maliyetini belirler.',
      roleEn: 'Above 300 bp signals risk and 500 bp signals crisis; governs foreign capital inflows and external funding cost.'
    },
    unemployment: {
      titleTr: 'İşsizlik Oranı ve NAIRU', titleEn: 'Unemployment Rate & NAIRU', sym: 'u_t',
      tex: 'u_t = \\frac{U_t}{L_t}\\times 100, \\quad \\pi_t - \\pi_t^e = -\\alpha(u_t - u_t^n)',
      defTr: 'İşgücü içinde aktif olarak iş arayan ancak çalışamayan nüfus oranıdır.',
      defEn: 'Share of the labor force actively seeking work without employment.',
      roleTr: 'Okun Yasası ile büyümeye ters hareket eder; yükseldiğinde alt gelir stresini ve banka NPL oranını artırır.',
      roleEn: 'Moves inversely with growth via Okun Law; raises low-income stress and banking NPLs.'
    },
    budgetBalance: {
      titleTr: 'Bütçe Dengesi (% GSYH)', titleEn: 'Budget Balance (% GDP)', sym: 'BB_t',
      tex: 'BB_t = T_t - G_t - i_t D_{t-1}, \\quad PB_t = T_t - G_t',
      defTr: 'Kamu vergi gelirleri ile toplam kamu harcamaları ve faiz giderleri arasındaki farkın GSYH oranıdır.',
      defEn: 'Difference between public tax revenues and total spending plus interest payments (% of GDP).',
      roleTr: 'Bütçe açığı büyüdükçe kamu borcu/GSYH oranı ve CDS risk primi yükselir.',
      roleEn: 'Wider fiscal deficits accelerate public debt accumulation and push CDS spreads higher.'
    },
    fxRate: {
      titleTr: 'Döviz Kuru', titleEn: 'Exchange Rate (FX)', sym: 'E_t',
      tex: '\\pi_t^{\\text{imported}} = \\gamma \\Delta \\ln(E_t), \\quad \\text{ERPT} = \\frac{\\partial \\ln P_t}{\\partial \\ln E_t}',
      defTr: 'Ulusal paranın yabancı rezerv para birimi karşısındaki nominal kur seviyesidir.',
      defEn: 'Nominal exchange rate of local currency against reserve currency.',
      roleTr: 'Kur geçişkenliği (ERPT) kanalıyla ithalat maliyetlerini ve manşet enflasyonu doğrudan etkiler.',
      roleEn: 'Feeds directly into import costs and headline CPI via Exchange Rate Pass-Through (ERPT).'
    },
    fxReserves: {
      titleTr: 'Merkez Bankası Rezervleri', titleEn: 'Central Bank FX Reserves', sym: '\\text{Res}_t',
      tex: '\\text{Res}_t = \\text{Res}_{t-1} + \\text{FXInt}_t + \\text{CapFlow}_t + CA_t',
      defTr: 'Dış şoklara ve ani sermaye çıkışlarına karşı tampon oluşturan uluslararası döviz rezerv stokudur.',
      defEn: 'International FX reserve stock acting as a buffer against external shocks.',
      roleTr: 'İthalat karşılama süresi 3 ayın altına indiğinde CDS riski sert sıçrar ve kur şoku olasılığı artar.',
      roleEn: 'Falling below 3 months of import cover triggers sharp CDS spikes and FX crisis vulnerability.'
    },
    depositRate: {
      titleTr: 'Mevduat Faizi', titleEn: 'Deposit Interest Rate', sym: 'i_t^{\\text{dep}}',
      tex: 'i_t^{\\text{dep}} = 0.94\\,i_t + 0.08\\,\\text{RRR}_t + \\frac{\\text{CDS}_t}{450}',
      defTr: 'Ticari bankaların tasarruf mevduatlarına sunduğu yıllık nominal faiz oranıdır.',
      defEn: 'Annual nominal interest rate offered by commercial banks on savings deposits.',
      roleTr: 'Enflasyonun üzerinde kaldığında tasarrufu destekler; altında kaldığında dövize yönelimi hızlandırır.',
      roleEn: 'Positive real deposit yields attract savings; negative real yields accelerate FX dollarization.'
    },
    currentAccount: {
      titleTr: 'Cari İşlemler Dengesi', titleEn: 'Current Account Balance', sym: 'CA_t',
      tex: 'NX_t = X(e_t, Y_t^*) - M(e_t, Y_t, \\text{MPC}), \\quad e_t = E_t P_t^*/P_t',
      defTr: 'İhracat ile ithalat ve net dış gelir akımları arasındaki farkın GSYH payıdır.',
      defEn: 'Net trade and external income balance as a percentage of GDP.',
      roleTr: 'Cari fazla rezerv birikimini destekler; yüksek cari açık dış finansman kırılganlığını artırır.',
      roleEn: 'Surpluses build FX reserves; wide deficits heighten external financing vulnerability.'
    },
    ltvLimit: {
      titleTr: 'LTV Sınırı (Loan-to-Value)', titleEn: 'LTV Limit (Loan-to-Value)', sym: '\\text{LTV}',
      tex: '\\text{LTV} = \\frac{\\text{Loan}_{\\max}}{\\text{Value}_{\\text{asset}}} \\le \\overline{\\text{LTV}}',
      defTr: 'Teminat varlık değerine göre çekilebilecek azami kredi oranını kısıtlayan makroihtiyati araçtır.',
      defEn: 'Macroprudential cap restricting maximum loan size relative to collateral asset value.',
      roleTr: 'Kredi ivmesini ve gayrimenkul/dayanıklı tüketim talebini doğrudan düzenler.',
      roleEn: 'Directly moderates credit impulse and housing/durable goods demand.'
    },
    taxWedge: {
      titleTr: 'Vergi Kaması', titleEn: 'Labor Tax Wedge', sym: '\\tau_{\\text{wedge}}',
      tex: '\\tau_{\\text{wedge}} = \\frac{(W_{\\text{gross}} + \\text{PayrollTax}) - W_{\\text{net}}}{W_{\\text{gross}} + \\text{PayrollTax}}',
      defTr: 'İşveren toplam işgücü maliyeti ile çalışanın eline geçen net ücret arasındaki oransal farktır.',
      defEn: 'Proportional gap between total employer labor cost and worker net take-home pay.',
      roleTr: 'Yükseldiğinde kamu gelirini artırır ancak alt gelir kullanılabilir gelirini azaltıp işsizliği baskılar.',
      roleEn: 'Raises public revenue but lowers low-income disposable pay and adds unemployment pressure.'
    },
    tlReserveReq: {
      titleTr: 'TL Zorunlu Karşılık Oranı', titleEn: 'TL Reserve Requirement', sym: '\\text{RRR}_t',
      tex: 'k = \\frac{1 + c}{c + \\text{RRR}_t + e_{\\text{res}}} \\implies \\Delta M_s = k \\cdot \\Delta MB',
      defTr: 'Bankaların mevduatlarının Merkez Bankasında bloke etmek zorunda olduğu kanuni orandır.',
      defEn: 'Statutory share of bank deposits required to be held at the Central Bank.',
      roleTr: 'Para çarpanını (k) ve ticari bankaların kaydi kredi yaratma kapasitesini doğrudan sınırlar.',
      roleEn: 'Directly controls the money multiplier (k) and commercial bank credit creation.'
    },
    govSpending: {
      titleTr: 'Kamu Harcamaları (% GSYH)', titleEn: 'Government Spending (% GDP)', sym: 'G_t',
      tex: 'Y_t = C_t + I_t + G_t + NX_t, \\quad PB_t = T_t - G_t',
      defTr: 'Devletin mal, hizmet ve sosyal transfer harcamalarının GSYH içindeki payıdır.',
      defEn: 'Share of public consumption, investment, and social transfers in GDP.',
      roleTr: 'Artışı kısa vadede büyümeyi ve alt gelir transferlerini destekler, ancak bütçe açığı ve borç stokunu büyütür.',
      roleEn: 'Supports short-term growth and low-income transfers, while widening deficits and public debt.'
    },
    dstiLimit: {
      titleTr: 'DSTI Sınırı (Borç Servisi / Gelir)', titleEn: 'DSTI Limit (Debt Service-to-Income)', sym: '\\text{DSTI}_{j,t}',
      tex: '\\text{DSTI}_{j,t} = \\frac{\\sum_k \\text{PMT}_{k,j,t}}{Y_{d,j,t}}',
      defTr: 'Hanehalkı aylık kredi taksit ödemelerinin net gelire oranına getirilen azami sınırdır.',
      defEn: 'Maximum ceiling on household debt service payments relative to disposable income.',
      roleTr: '%50 eşiği aşıldığında haneler finansal sıkışıklık yaşar ve banka NPL (batık kredi) oranı hızla tırmanır.',
      roleEn: 'Breaching the 50% threshold triggers household distress and sharp banking NPL deterioration.'
    },
    corpTaxRate: {
      titleTr: 'Kurumlar Vergisi', titleEn: 'Corporate Tax Rate', sym: '\\tau_{\\text{corp}}',
      tex: 'I_t = I(r_t, \\text{CDS}_t, \\tau_{\\text{corp}})',
      defTr: 'Şirket ve KOBİ kârları üzerinden alınan doğrudan kurum vergisi oranıdır.',
      defEn: 'Direct statutory tax rate levied on corporate and SME profits.',
      roleTr: 'Yükseldiğinde kamu bütçe gelirini destekler, ancak özel sektör yatırım iştahını ve imalat PMI endeksini baskılar.',
      roleEn: 'Boosts fiscal revenues while dampening corporate investment appetite and manufacturing PMI.'
    },
    bondOperation: {
      titleTr: 'APİ: Devlet Tahvili Al / Sat ($ Milyar)', titleEn: 'OMO: Gov. Bond Buy / Sell ($ Billion)', sym: '\\text{OMO}_t',
      tex: '\\Delta M_t = +\\text{Tahvil Alımı} - \\text{Tahvil Satımı}',
      defTr: 'Merkez Bankasının açık piyasa işlemleriyle devlet tahvili alarak piyasaya nakit vermesi (+) veya tahvil satarak piyasadan nakit çekmesi (-) aracıdır.',
      defEn: 'Open market operations where buying bonds (+) injects liquidity into banks and selling bonds (-) drains liquidity.',
      roleTr: 'Tahvil alımı kredi ve büyümeyi destekler ama enflasyon/kur baskısı yaratabilir; tahvil satımı piyasayı sıkılaştırıp enflasyonu frenler.',
      roleEn: 'Bond purchases ease liquidity and credit but can add inflation/FX pressure; bond sales tighten conditions and cool inflation.'
    },
    palmaRatio: {
      titleTr: 'Palma Oranı (En Zengin %10 / En Yoksul %40)', titleEn: 'Palma Ratio (Top 10% / Bottom 40%)', sym: 'P = \\frac{Y_{10\\%}}{Y_{40\\%}}',
      tex: 'P_t = \\frac{\\text{En Zengin \\%10 Gelir Payı}}{\\text{En Yoksul \\%40 Gelir Payı}}',
      defTr: 'Toplumdaki en zengin %10’luk kesimin toplam gelirinin, en yoksul %40’lık kesimin toplam gelirine oranıdır.',
      defEn: 'Ratio of the richest 10% of the population’s share of income to the poorest 40%’s share.',
      roleTr: '1.0–1.5 arası dengeli kabul edilir; 2.0 üzerine çıkması gelir adaletsizliğinin belirginleştiğini gösterir.',
      roleEn: 'Values around 1.0–1.5 indicate balanced distribution; above 2.0 signals widening income inequality.'
    },
    trustRegime: {
      titleTr: 'Güven Endeksi ve Beklenti Rejimi (0–100)', titleEn: 'Trust Index & Expectations Regime (0–100)', sym: 'T_t',
      tex: 'T_t \\in [0, 100]: \\; \\ge 68\\;(\\text{Rasyonel}),\\; 45\\text{–}67\\;(\\text{Karma}),\\; <45\\;(\\text{Uyarlayıcı})',
      defTr: 'Merkez Bankasının sözlü yönlendirmesiyle fiili kararlarının tutarlılığını, reel faiz çıpasını ve enflasyon kontrolünü 0–100 arasında puanlar.',
      defEn: 'Scores 0–100 how much markets and households trust the Central Bank based on guidance consistency, real rates, and inflation control.',
      roleTr: '68+ Rasyonel (piyasa sözüne güvenir, enflasyon hızlı düşer); 45–67 Karma; 45 altı Uyarlayıcı (güven kırılır, faiz kararlarının etkisi zayıflar).',
      roleEn: '68+ Rational (credible anchor); 45–67 Mixed; below 45 Adaptive (policy transmission weakens and inflation becomes sticky).'
    },
    rateSpread: {
      titleTr: 'Politika Faizi – Kredi Faizi Makası', titleEn: 'Policy-to-Loan Rate Spread', sym: 'i^{\\text{kredi}} - i^{\\text{politika}}',
      tex: '\\text{Makas}_t = i_t^{\\text{ticari kredi}} - i_t^{\\text{politika}}',
      defTr: 'Bankaların şirketlere ve hanelere verdiği kredi faizi ile Merkez Bankasının politika faizi arasındaki farktır.',
      defEn: 'Gap between commercial bank lending rates and the Central Bank policy rate.',
      roleTr: 'Risk primi (CDS), takipteki krediler veya düşük güven arttıkça bankalar kendilerini korumak için bu makası açar; kredi pahalılaşır.',
      roleEn: 'Higher country risk (CDS), bad loans, or weak credibility force banks to widen this spread, making credit more expensive.'
    },
    carNpl: {
      titleTr: 'Bankacılık Sağlamlığı (Sermaye Yeterliliği & Takipteki Kredi)', titleEn: 'Banking Health (Capital Adequacy & NPL)', sym: '\\text{SYR / NPL}',
      tex: '\\text{SYR} \\ge \\%12\\;(\\text{Güvenli}), \\qquad \\text{Takipteki Kredi} < \\%5',
      defTr: 'Sermaye Yeterliliği bankaların krizlere karşı özkaynak tamponunu; Takipteki Kredi ise 90 günden uzun süre ödenmeyen sorunlu kredilerin oranını gösterir.',
      defEn: 'Capital Adequacy measures bank loss-absorption buffers; Non-Performing Loans measure overdue loans (>90 days).',
      roleTr: 'Sermaye yeterliliği %12 altına iner veya takipteki krediler yükselirse bankalar kredi musluğunu kısar ve finansal istikrar bozulur.',
      roleEn: 'If capital falls below 12% or bad loans climb, banks restrict lending and financial stability weakens.'
    },
    fxIntervention: {
      titleTr: 'Döviz Müdahalesi ($ Milyar)', titleEn: 'FX Intervention ($ Billion)', sym: '\\text{FXInt}_t',
      tex: '\\Delta \\text{Res}_t = \\text{FXInt}_t + \\text{CapFlow}_t + CA_t',
      defTr: 'Merkez Bankasının piyasadan net döviz alımı (+) veya kur savunması için rezerv satışı (-) miktarıdır.',
      defEn: 'Central Bank net FX purchases (+) to build reserves or sales (-) to defend the currency.',
      roleTr: 'Rezerv satışı kuru geçici olarak frenler fakat rezerv yeterliliğini eritip orta vadede CDS riskini artırabilir.',
      roleEn: 'FX sales temporarily curb depreciation but deplete reserves and can elevate medium-term CDS risk.'
    },
    corridorUpper: {
      titleTr: 'Likidite Koridoru Üst Bandı', titleEn: 'Liquidity Corridor Upper Band', sym: 'i_t^{\\text{lending}}',
      tex: 'i_t^{\\text{borrowing}} \\le i_t^{\\text{overnight}} \\le i_t^{\\text{lending}}',
      defTr: 'Merkez Bankasının gecelik borç verme faizi ile politika faizi arasındaki üst marjdır.',
      defEn: 'Spread between the Central Bank overnight lending rate and benchmark policy rate.',
      roleTr: 'Üst bandın genişletilmesi politika faizini değiştirmeden örtülü parasal sıkılaşma sağlar.',
      roleEn: 'Widening the upper band delivers stealth monetary tightening without changing the headline rate.'
    },
    rediscountQuota: {
      titleTr: 'İhracat & KOBİ Destek Kredisi ($ Mr)', titleEn: 'Export & SME Credit Line ($B)', sym: 'CR_s',
      tex: 'S_{t,\\text{sector}}^c = k_{\\text{sel}}(i_t^{\\text{market}} - i_{t,\\text{pref}}^{\\text{sector}})^{\\theta_{\\text{sel}}} \\mathbb{I}_{\\text{target}}',
      defTr: 'İhracatçı ve sanayici KOBİ kesimlerine yönelik hedefli düşük faizli likidite kotasıdır.',
      defEn: 'Targeted low-interest liquidity quota supporting exporters and industrial SMEs.',
      roleTr: 'Yüksek faiz ortamında üretim ve cari dengeyi korumak için seçici finansman kanalı açar.',
      roleEn: 'Provides selective financing to sustain manufacturing output and trade balance under tight rates.'
    },
    tariffRate: {
      titleTr: 'Ortalama Gümrük Tarifesi (%)',
      titleEn: 'Average Import Tariff Rate (%)',
      defTr: 'İthal edilen ara ve nihai mallara uygulanan ağırlıklı ortalama gümrük vergisi oranıdır.',
      defEn: 'Weighted average customs duty levied on imported intermediate and final goods.',
      tex: '\\pi_t^{\\text{tariff}} = \\phi_{\\tau} \\Delta \\tau_t, \\qquad \\Delta NX_t = \\eta_M \\Delta \\tau_t - \\eta_{\\text{retal}}(\\tau_{t-1} - 12)_+',
      roleTr: 'İthalatı kısa vadede kısarak dış ticaret dengesine destek verir ve gümrük geliri yaratır; ancak %12 eşiğini aştığında ithal girdi enflasyonu ve ticari misilleme yoluyla ihracatı baskılar.',
      roleEn: 'Curbs imports and raises customs revenue in the short run, but above 12% triggers imported cost-push inflation and trading-partner retaliation.'
    },
    exportSubsidy: {
      titleTr: 'İhracat Teşviki ve Vergi İadesi (%)',
      titleEn: 'Export Subsidy & Tax Rebate (%)',
      defTr: 'İhracatçı sektörlere sağlanan doğrudan vergi iadesi, enerji/navlun desteği ve rekabet teşviki oranıdır.',
      defEn: 'Direct tax rebate and competitiveness support provided to exporting sectors as a share of export value.',
      tex: 'X_t = X_0 \\cdot e_t^{\\varepsilon_X} (1 + \\psi_s s_t^{\\text{exp}}), \\qquad \\Delta PB_t = -\\lambda_s s_t^{\\text{exp}}',
      roleTr: 'Dış ticaret dengesini ve ihracatçı sanayici kârlılığını güçlendirir; ancak kamu harcaması yaratarak birincil bütçe dengesine maliyet yükler.',
      roleEn: 'Strengthens net exports and exporter margins while adding a direct fiscal cost to the primary budget balance.'
    },
    tradeBalance: {
      titleTr: 'Dış Ticaret Dengesi (% GSYH)',
      titleEn: 'Trade Balance (% of GDP)',
      defTr: 'Mal ve hizmet ihracatı ile ithalatı arasındaki net farkın GSYH içindeki oransal payıdır.',
      defEn: 'Net balance of goods and services exports minus imports as a percentage of GDP.',
      tex: '\\text{TB}_t = \\frac{X_t - M_t}{Y_t} \\times 100',
      roleTr: 'Cari dengeyi, döviz rezerv birikimini ve ülke risk primini (CDS) doğrudan besleyen dış denge çıpasıdır.',
      roleEn: 'Core external anchor directly feeding the current account, FX reserve accumulation, and sovereign CDS spreads.'
    },
    termsOfTrade: {
      titleTr: 'Dış Ticaret Hadleri (100 = Baz)',
      titleEn: 'Terms of Trade Index (100 = Base)',
      defTr: 'İhracat birim değer endeksinin ithalat birim değer endeksine oranıdır.',
      defEn: 'Ratio of the export unit-value price index to the import unit-value price index.',
      tex: '\\text{ToT}_t = \\frac{P_t^{X}}{P_t^{M}} \\times 100',
      roleTr: '100 üzerindeki değerler ülkenin dış ticarette birim başına daha fazla alım gücü kazandığını, misilleme veya kur şoklarında düşüşü gösterir.',
      roleEn: 'Readings above 100 signal improving international purchasing power per exported unit; retaliation or FX shocks depress it.'
    }
  };

  function renderTex(tex, displayMode) {
    if (root.katex && root.katex.renderToString) {
      try {
        return root.katex.renderToString(tex, { throwOnError: false, displayMode: !!displayMode });
      } catch (e) {}
    }
    return '<code class="font-mono-ec text-sky-300 text-xs">' + tex + '</code>';
  }

  function renderAllMath(container) {
    var scope = container || document;
    if (!root.katex || !root.katex.render) return;
    scope.querySelectorAll('[data-tex]').forEach(function (el) {
      var tex = el.getAttribute('data-tex');
      var disp = el.getAttribute('data-display') === 'true';
      try {
        root.katex.render(tex, el, { throwOnError: false, displayMode: disp });
      } catch (e) {
        el.textContent = tex;
      }
    });
  }

  function buildProvenanceHtml(key, isEn) {
    var app = root.EconChessApp;
    var prov = app && app.setup && app.setup.provenance && app.setup.provenance[key];
    if (!prov) return '';
    var tagColor = prov.type === 'live'
      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
      : (prov.type === 'user' ? 'bg-amber-500/15 text-[#F1D592] border-[#D4AF37]/40' : 'bg-sky-500/15 text-[#7DD3FC] border-sky-400/35');
    var tagLbl = prov.type === 'live'
      ? (isEn ? 'Live Feed' : 'Canlı Veri')
      : (prov.type === 'user' ? (isEn ? 'User Adjusted' : 'Kullanıcı Ayarı') : (isEn ? 'Official Baseline' : 'Resmi Baz Veri'));
    var srcText = isEn ? prov.sourceEn : prov.sourceTr;
    return '<div class="mt-2 pt-2 border-t border-slate-700/60 flex items-center justify-between gap-2 text-[10px]">' +
      '<span class="px-1.5 py-0.5 rounded border font-semibold ' + tagColor + '">' + tagLbl + '</span>' +
      '<span class="text-slate-400 font-mono-ec truncate">' + srcText + (prov.date ? (' (' + prov.date + ')') : '') + '</span>' +
      '</div>';
  }

  function showInfoPopover(key, anchorEl, lang) {
    var pop = document.getElementById('ec-info-popover');
    var info = INFO_CATALOG[key];
    if (!pop || !info) return;
    var isEn = lang === 'en';

    pop.innerHTML =
      '<div class="flex items-start justify-between gap-2 border-b border-slate-700/80 pb-2 mb-2">' +
      '<div>' +
      '<div class="text-xs font-bold text-[#F1D592]">' + (isEn ? info.titleEn : info.titleTr) + '</div>' +
      '<div class="text-[10px] text-slate-400 mt-0.5">' + (isEn ? 'Economic Indicator & Formula' : 'İktisadi Gösterge ve Matematiksel Tanım') + '</div>' +
      '</div>' +
      '<button type="button" id="btn-close-popover" aria-label="Kapat" class="w-7 h-7 rounded-lg bg-slate-800/90 hover:bg-slate-700 border border-slate-700 text-slate-200 flex items-center justify-center shrink-0 transition-colors"><svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button>' +
      '</div>' +
      '<p class="text-[11px] text-slate-200 leading-relaxed mb-2">' + (isEn ? info.defEn : info.defTr) + '</p>' +
      '<div class="ec-katex-box rounded-lg bg-[#050801] border border-[#D4AF37]/35 px-2.5 py-2 mb-2 overflow-x-auto text-center">' + renderTex(info.tex, false) + '</div>' +
      '<div class="text-[11px] text-slate-300 leading-snug"><strong class="text-[#F1D592]">' + (isEn ? 'System Role: ' : 'Sistem İşlevi: ') + '</strong>' + (isEn ? info.roleEn : info.roleTr) + '</div>' +
      buildProvenanceHtml(key, isEn);

    pop.classList.remove('hidden');

    var vw = root.innerWidth || 1024;
    var vh = root.innerHeight || 768;
    var pw = Math.min(350, vw - 24);
    pop.style.width = pw + 'px';

    if (anchorEl && anchorEl.getBoundingClientRect) {
      var rect = anchorEl.getBoundingClientRect();
      var left = Math.max(12, Math.min(vw - pw - 12, rect.left - pw / 2 + rect.width / 2));
      var top = rect.bottom + 8;
      if (top + 250 > vh) top = Math.max(12, rect.top - 250);
      pop.style.left = left + 'px';
      pop.style.top = top + 'px';
    } else {
      pop.style.left = Math.max(12, (vw - pw) / 2) + 'px';
      pop.style.top = '80px';
    }

    var closeBtn = document.getElementById('btn-close-popover');
    if (closeBtn) closeBtn.addEventListener('click', hideInfoPopover);
  }

  function hideInfoPopover() {
    var pop = document.getElementById('ec-info-popover');
    if (pop) pop.classList.add('hidden');
  }

  function bindGlobalInfoButtons(getLang) {
    document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') hideInfoPopover(); });
    document.addEventListener('click', function (ev) {
      var btn = ev.target && ev.target.closest ? ev.target.closest('[data-info-key]') : null;
      if (btn) {
        ev.preventDefault();
        ev.stopPropagation();
        showInfoPopover(btn.getAttribute('data-info-key'), btn, getLang ? getLang() : 'tr');
        return;
      }
      var pop = document.getElementById('ec-info-popover');
      if (pop && !pop.classList.contains('hidden') && !pop.contains(ev.target)) {
        hideInfoPopover();
      }
    });
  }

  root.EconChessInfo = {
    INFO_CATALOG: INFO_CATALOG,
    renderTex: renderTex,
    renderAllMath: renderAllMath,
    showInfoPopover: showInfoPopover,
    hideInfoPopover: hideInfoPopover,
    bindGlobalInfoButtons: bindGlobalInfoButtons
  };
})(typeof window !== 'undefined' ? window : globalThis);
