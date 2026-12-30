# EconChess Tekilleştirilmiş Master Sorun Envanteri — GEMINI

- **Son Güncelleme:** 30 Aralık 2026 (Görev 1–4 tamamlandı)
- **Hedef Referans Üretim (`index.html` SHA-256):** `d53f5204191241182d2eda741b952beccd29ec350d401ee7572a5675605f989e`
- **Toplam Tekil Ana Sorun:** **`29` (`MI-001` – `MI-029`)**
- **Öncelik Dağılımı:** `P0 (Acil Yapısal/Stok-Akım/Kalibrasyon): 8` | `P1 (Yüksek Matematik/Sınır/Terminal/Mimari): 12` | `P2 (Orta Rapor/Tahmin/Performans/AI): 7` | `P3 (Yönetişim/Yetim Kod): 2`
- **Makine-Okunur Kopya:** `gemini_audit/MASTER_ISSUES_GEMINI.jsonl`

| ID | Öncelik | Alan | Kaynak Ajan | Birleştirilen Kayıtlar | Kök Neden & Kanıtlı Etki |
|---|---|---|---|---|---|
| **MI-001** | **P0** | Bankacılık & Bilanço | ChatGPT+Gemini | `EC-F012, EC-F035, EC-F036, GEMINI-PLAY-01` | Motor gerçek bankacılık bilançosu (kredi, mevduat, rezerv, karşılık, özsermaye, RWA) tutmuyor; sanitizeState bilanço alanlarını siliyor. NPL/CAR kredi faizine veya arzına geri besleme vermiyor; ödemeler dengesi krizinde (CDS 1567, enflasyon %66.6) CAR %17.6'dan %24.42'ye yükseliyor. |
| **MI-002** | **P0** | Hanehalkı → Banka Kopukluğu | ChatGPT+Gemini | `EC-F021, EC-F022, GEMINI-AI-02` | Hanehalkı borçları muhasebesel karşılık olmadan tavanla siliniyor ve hanehalkı temerrütleri/DSTI stresi bankacılık NPL/CAR'ına 0 aktarım yapıyor (41/41 eşitlik); buna rağmen Gökbörü AI FAQ (L15519) doğrudan NPL'i etkilediğini iddia ediyor. |
| **MI-003** | **P0** | Fiyat Seviyesi, Deflatör & Ulusal Hesaplar | ChatGPT | `EC-F027, EC-F030, F0-M30-balance-sheet-units` | Bağımsız fiyat seviyesi (P_t), GSYH deflatörü ve nominal GSYH yok; Y = C + I + G + NX yalnızca UI'da gösteriliyor ama motor indirgenmiş-form büyüme çarpanıyla çalışıyor; hanehalkı DSTI nominal borç servisi ile reel geliri karıştırıyor. |
| **MI-004** | **P0** | Kamu Maliyesi & Döviz Cinsi Borç Stok-Akım | ChatGPT | `EC-F004, EC-F032, EC-F033` | Bütçe faiz gideri ile kamu borcu kartopu denklemi ayrışık; döviz cinsi kamu borcu değerlemesi borç stokundan ve döviz payından bağımsız sabit 0.06 * max(0, UIP) cezası olarak hesaplanıyor; sıfır-faiz patikasında bütçe-borç sıralama sapması mevcut. |
| **MI-005** | **P0** | Para Arzı, Rezerv & Sterilizasyon Stok-Akım | ChatGPT | `EC-F019, EC-F020, EC-F024, EC-F038, EC-F039` | Para çarpanı (c=0.18, e=0.03) yalnızca tanısal çıktı, para tabanı/mevduat/kredi stok-akımı yok; döviz müdahalesinde sterilizasyon 0 veya %100 aynı çıktıyı veriyor; rezervlere GSYH ölçeğinden bağımsız sabit 0.42*CA ekleniyor (birim hatası). |
| **MI-006** | **P0** | Dış Ticaret & Potansiyel GSYH Sözleşme Kopukluğu | ChatGPT | `EC-F023, EC-F026, EC-F028` | UI ticaret dengesinin (TB) doğrudan CA/Rezerv/CDS beslediğini ve büyümenin yıllıklandırılmış olduğunu iddia ediyor ama motor izole TB+5'te CA/Rezerv/CDS'yi 0 değiştiriyor; potentialGdp yalnızca başlangıçta (L18608) atanıp her çeyrekte sanitizeState tarafından siliniyor. |
| **MI-007** | **P0** | Risk Pusulası Sistemik Kriz Körlüğü | Gemini | `GEMINI-M38-04` | computeLiveRiskCompass; CAR=6 (bankacılık çöküşü), rezerv=0.1 ay (ödemeler dengesi çöküşü), kamu borcu=%265 (egemen temerrüt), GSYH büyümesi=%-12 (büyük buhran), tüm makro-ihtiyati araçlar ve institutional parametresine %100 kör (sağlıklı ekonomiyle birebir aynı 43/32/82 skorunu veriyor). |
| **MI-008** | **P1** | G20 Başlangıç Kırpmaları (ABD GSYH & 4 Avrupa Kuru) | ChatGPT+Gemini | `EC-F025, YENİ-EKO-01` | sanitizeState ABD GSYH'sini 29400→25000 (-%15) kırpıyor; ayrıca fxRate alt sınırı 1.0 olduğu için GB (0.79→1.00, +%26.58 anlık sterlin çöküşü) ve DE/FR/IT (0.95→1.00, +%5.26 euro devalüasyonu) oyun başlamadan bozuluyor. |
| **MI-009** | **P1** | Asimetrik sanitizeState vs stepMacro Sınırları & Yapay CAR Kazancı | ChatGPT+Gemini | `EC-F034, EC-F037, YENİ-EKO-03` | sanitizeState aralıkları (debt [5,280], car [6,28], npl [0.5,35], nim [0.4,12]) stepMacro geçiş aralıklarından ([6,265], [7,25], [0.6,32], [0.6,11]) geniş olduğu için uç rejimlerde ters yönlü sıçrama ve NPL 35→32 kırpılmasında kriz anında +1.81 puan yapay CAR artışı üretiyor. |
| **MI-010** | **P1** | Sıfır-Fallback (|| vs ??) Hataları & Risk Pusulası UI Çelişkisi | ChatGPT+Gemini | `EC-F002, EC-F003, EC-F013, EC-F014, EC-F017, EC-F018, GEMINI-M38-01, GEMINI-M38-02` | || operatörü yüzünden policyRate=0, govSpending=0, corridorUpper=0, lagTariff=0, rediscountQuota=0 değerleri sessizce varsayılana eziliyor. Risk pusulasında policyRate=0 iken motor 51/100 ve 74/100 (faiz=36 gibi) basarken aynı UI kutusu altında 'Reel faiz negatif (-30.1p)' yazarak kendini yalanlıyor. |
| **MI-011** | **P1** | Terminal Çöküş Durdurma & Post-Terminal Kirlenme | ChatGPT+Gemini | `EC-F050, GEMINI-PLAY-03, GEMINI-PLAY-04` | Q7'de rezervler $3B (0.2 ay) tabanına inip CDS 1398 bp olduğunda bile stepMacro terminal:null döndürüp Q8'i oynatıyor; fan/IRF/bot/baseline döngüleri terminal çöküş sonrası devam ediyor; çöküşteki başarısız öğrenci growthJobs=100 ve incomeEquity=78 (A+ öğrenciden yüksek) alıyor. |
| **MI-012** | **P1** | Hanehalkı PRNG Sıra Bağımlılığı (Determinizm Kırılması) | ChatGPT+Gemini | `YENİ-YAZ-01` | Ajan şokları hash(seed, turn, agent.id) yerine ortak sıralı PRNG akışından çekildiği için aynı 1.000 ajan dizisi .reverse() edildiğinde 962 gelir, 828 TÜFE, 108 istihdam ve işsiz sayısı (77→75) değişiyor. |
| **MI-013** | **P1** | Gini/Lorenz/Palma Hesaplama, Kırpma & Küçük Örneklem Hataları | ChatGPT | `EC-F001, EC-F007, EC-F008, EC-F009, EC-F010, EC-F011, EC-F040, EC-F041, EC-F042` | Gelir Gini'si [0.18, 0.72] aralığına kırpılıyor (tam eşitlikte bile 0.18), Lorenz eğrisi interpolasyonsuz olduğu için 4/6 vakada eşitlik çizgisinin üstüne çıkıyor, küçük örneklemde beştebir pay toplamı %166.5/%82.3 ve Lorenz alanı Gini=-0.1002 veriyor; servet eşitsizliği (wealth Gini 0.93) hiç ölçülmüyor. |
| **MI-014** | **P1** | Yüksek Enflasyonda Doğrusal Fisher & Reel Getiri Yanlılığı | ChatGPT+Gemini | `EC-F031, YENİ-EKO-02` | Reel faiz kesin Fisher (1+i)/(1+pi_e)-1 yerine doğrusal i - pi_e ile hesaplanıyor (yüksek enflasyonda ±2.2 puan sapma); hanehalkı serveti de doğrusal yaklaşımla pi=%80'de 59.16 birim sapıyor. |
| **MI-015** | **P1** | Risk Pusulası Sabit %26 G20 Maliye Çıpası & Üçlü Eşik Uyumsuzluğu | Gemini | `GEMINI-M38-05` | Sabit %26 kamu harcaması çıpası yüzünden enflasyonu %0.6 olan Çin (56/100) ve %2.6 olan Almanya (82/100), enflasyonu %30.08 olan Türkiye'den (51/100) daha yüksek enflasyon riski gösteriyor; ayrıca Motor, Kokpit UI suflesi ve Gökbörü AI üç farklı NPL/CDS/dRate eşiği kullanıyor. |
| **MI-016** | **P1** | Performans Karnesi Basın Tavanı Ezmesi & Yanlış Ceza Gerekçesi | ChatGPT | `EC-F043, EC-F044, EC-F045, EC-F046` | applyPressScoreImpact kriz/terminal skor tavanını (cap) korumayıp notu yükseltebiliyor; RESERVE_DEPLETION cezası sonradan toparlanan 6.0 aylık rezervi '2.0 ayın altında' diye yanlış etiketliyor; eşitlik puanı formülü UI dokümantasyonuyla (Eq18) çelişiyor; 15.99 vs 16.00 işsizlikte 22.5 puanlık ani uçurum var. |
| **MI-017** | **P2** | Enflasyon Ayrıştırması & Post-Mortem Raporlama Hataları | ChatGPT | `EC-F047, EC-F048, EC-F049` | Deflasyon satırlarında (-1.5%) computeAccounting +0.1% CPI basıyor ve negatif talep/FX katkılarını pozitif gösteriyor; controller shockName yazarken analyzePostMortem row.shock.nameTr beklediği için şok olaylarını (0 olay) ve terminal çeyrekleri atlıyor. |
| **MI-018** | **P2** | Tahmin, Fan-Chart, IRF & Karşı-Olgusal Parser Hataları | ChatGPT | `EC-F051, EC-F052, EC-F053, EC-F054` | Ghost/fan önceki guidance yerine aday guidance'ı kullanıyor; fan bantları istatistiksel değil sezgisel (alt sınır -3, motor tabanı -1.5); CDS IRF'si tekil değil bileşik şok; scanner yuvarlanmış çıktıdan fark alıyor; verbal parser 'raise rate to 10%' ifadesini 36→46 olarak çalıştırıyor. |
| **MI-019** | **P2** | Ölü/Kopuk Politika Araçları (ltvLimit & computeYieldCurve) | Gemini | `YENİ-EKO-04, YENİ-EKO-05, YENİ-YAZ-02` | ltvLimit 30→95 arası değiştirildiğinde hanehalkı çıktıları %100 özdeş kalıyor; computeYieldCurve makro yatırım/borçlanma maliyetine hiç geri besleme vermiyor (yerel kaynakta mükerrer tanım gölgelemesi). |
| **MI-020** | **P2** | Eşik Süreksizlikleri & Doygunluk Sınırları (Kalibrasyon) | ChatGPT+Gemini | `EC-F006, EC-F015, EC-F016, EC-F029, F0-M24B-regime-thresholds, F0-M25-fx-saturation, F0-M26-external-saturation, F0-M27-reserve-timing, F0-M29-credit-hiring-threshold, GEMINI-M38-03` | Enflasyon=2/5/10/12, güven=44/45, büyüme=1.0/1.2, reel faiz=0 noktalarında keskin basamak sıçramaları (+18/-16 puan); fxRate=250 ve dış denge tavanlarında sert doygunluk; sıfır faiz Japonya köşesinde 0 vs 0.01 yuvarlama duyarsızlığı. |
| **MI-021** | **P2** | Çift Güven Değişkeni Kopukluğu & Controller-Bağımlı Sözleşme | Gemini | `GEMINI-PLAY-05, GEMINI-PLAY-02-REVISED` | Oyun sonunda state.credibility (56) ile credibilityAudit.finalTrustIndex (97) birbirinden tamamen kopuk. Ayrıca guidanceBreach motorun nextState'inde değil yalnızca app.js controller'ında history'ye eklendiği için bağımsız motor çağrılarında görünmüyor. |
| **MI-022** | **P2** | Gökbörü AI Telemetri Kör Noktaları & Prompt Kural İhlalleri | Gemini | `GEMINI-AI-01, GEMINI-AI-02, GEMINI-AI-03` | buildLiveContextSnapshot içinde yieldCurve eksik, realRate ex-post hesaplanıyor; matchPlatformFaq NPL aktarımı konusunda yanlış bilgi veriyor; canlı LLM yanıtları sistem prompt yasağına rağmen Markdown tablo, '---' ve İngilizce 'Credibility' etiketi basıyor ve token sınırında cümle ortasında kesilebiliyor. |
| **MI-023** | **P3** | Laboratuvar Yönetişimi & Kayıt Boşluğu | Gemini | `EC-F005-MISSING, EC-F003-F006, YENİ-YAZ-03` | ChatGPT'nin FINDINGS_REGISTER.jsonl dosyasında EC-F005 hiç açılıp kapatılmamış; F0-M12C_SHA256SUMS içinde 10 tarihsel mükerrer satır korunuyor; Japonya 0 vs 0.01 faiz yuvarlama tabanı düşük çözünürlüklü. |
| **MI-024** | **P0** | G20 Kalibrasyon Patlaması (Sabit Maliye Çıpası) | Gemini | `GEMINI-PROF-01` | Motorun nötr kamu harcaması çıpası Türkiye seviyesine (~%26) sabitlendiği için 10 G20 ülkesinin 8'i (DE, FR, IT, JP, US, GB, CN, CA) hiçbir şok ve politika değişikliği olmadan 16 çeyrekte %31.7–%61.6 enflasyona, 605–1306 bp CDS'e ve %1.8 işsizlik / %25 CAR tavanlarına patlıyor. |
| **MI-025** | **P1** | Üretim index.html İkiz computeYieldCurve Gölgelemesi | Gemini | `GEMINI-ARCH-01, YENİ-YAZ-02` | Canlı üretim index.html (blok 4) içinde satır 5808'deki computeYieldCurve(state, policy) tanımı, satır 5712'deki institutional parametreli computeYieldCurve(state, policy, institutional) tanımını JS hoisting ile sessizce eziyor. |
| **MI-026** | **P1** | 100 Adet Güvensiz Sıfır-Fallback (||) & CAR=0 Körlüğü | Gemini | `GEMINI-ARCH-03` | Tüm dosyada 100 adet sayısal '|| nonZero' kalıbı var; özellikle L4924'teki 'Number(state.car || 15) <= 7.2' ifadesi CAR=0 tam bankacılık iflasında değeri 15 sanarak kriz kontrolünü atlıyor. |
| **MI-027** | **P1** | Tarihsel Kriz Q1 Büyüme Sıçraması & 0/20 Otomatik Terminal | Gemini | `GEMINI-PROF-02, GEMINI-PROF-03` | hist_2001 (+7.66p) ve hist_2008 (+6.49p) şoksuz hold'da daha Q1'de devasa büyüme sıçraması yapıyor; tip2 (%82.35 TÜFE, $3B rezerv) ve hist_2001 (CAR=7, NPL=32) sınırlarına vurduğu halde 20/20 profilde stepMacro terminal:null döndürüyor. |
| **MI-028** | **P2** | Monolitik index.html Base64 Şişkinliği (%64.24) | Gemini | `GEMINI-ARCH-02` | 3.16 MB index.html'in %64.24'ü (2.03 MB) gömülü base64 görsel ve 21 ayrı inline script bloğu tek dosyada; tiplenmemiş global yapı şema kaymalarını ve mükerrer fonksiyon gölgelemelerini besliyor. |
| **MI-029** | **P3** | Yetim Kodlar (Orphan Functions & Unused Exports) | Gemini | `GEMINI-ARCH-04` | getActiveUiControls tanımlı ama hiç çağrılmıyor; EconChessExport.downloadCalibrationTemplate dışa aktarılmış ama hiçbir yerden çağrılmıyor. |

## Görev 5 & Görev 6 Yeni Bulguları (`MI-030` – `MI-036`, Gemini)

| Master ID | Öncelik | Kategori | Konum | Kanıtlanmış Özet |
| :--- | :---: | :--- | :--- | :--- |
| **MI-030** | **P0** | Politik Ekonomi / Stok-Akım | `index.html:L5238–5269` | `politicalFriction >= 70` sonrası `fiscalDrift (-1.34..-1.90p)` bütçeyi bozarken `nextDebtGdp` değişimi `0.0000`; `cdsDrag`/`credDrag` eşzamanlı makro etkisi `0.0000`. |
| **MI-031** | **P1** | Politik Ekonomi / Tutarlılık | `index.html:L5244–5261`, `L4809` | `credDrag` sonrası `trustIndex` `48→41` (`<45`) düşse de `expectationRegime='mixed'` & `transmissionBroken=false`; `2200` CDS tavanı `+30 bp` `cdsDrag`'ı yutuyor; `taxWedge-34` Almanya'yı `friction=100`'e itiyor. |
| **MI-032** | **P1** | Sözlü Yönlendirme | `index.html:L4937–5005` | 16Ç x `-0.49p` (`-7.84p`) gizli kesinti `hawkish` altında `breach=false`; `neutral→hawkish` + `-25p` kesinti `expShift=-0.31` ödülü veriyor; `-3%` deflasyonda `hawkish` sabit `cred: 50→98`. |
| **MI-033** | **P0** | PPK Basın Toplantısı / Not Tavanı | `index.html:L12858–12895` | `applyPressScoreImpact` `gradeCap`'i yok sayarak `TERMINAL_COLLAPSE (39/F)` oyuncusunu `47/D`'ye, `RESERVE_DEPLETION (69/C)` oyuncusunu `77/B`'ye çıkarıyor; `baseTotalScore` yoksa 2 çağrıda `+16` birikiyor. |
| **MI-034** | **P0** | Gelir Dağılımı / Gini Matematiği | `index.html:L7184–7224`, `L4808`, `L5465` | %100 gelir 1 kişideyken gerçek Gini `0.9990`, Lorenz ima `0.9491`, Palma `2500.25`, ama motor Gini `0.720` (`sanitizeState`: `0.700`); tam eşitlikte `0.180/0.200`; negatif/sıfır gelirler `+1.0` yapılıyor. |
| **MI-035** | **P0** | Makro-Mikro Geri Besleme | `index.html:L5273`, `L5243–5250` | `gini=0.20` vs `0.70` arasında 16Ç'de 16 makro & PE değişkeninde max fark `0.000000`; %100 servet yoğunlaşması görünmez; `%99.9` hanehalkı temerrüdü `NPL/CAR`'a yansımıyor. |
| **MI-036** | **P2** | Skor Kartı / Eşitsizlik | `index.html:L5554–5557` | `gini=0.20` vs `0.70` arasında 16Ç toplam skor farkı sadece `1.4 puan` (`19.5` vs `18.1`). |

> **Güncel Toplam (`MI-001` – `MI-036`):** **36 Tekilleştirilmiş Kök Sorun** — `12 P0`, `14 P1`, `8 P2`, `2 P3`.

## Görev 7 & Görev 8 Yeni Bulguları (`MI-037` – `MI-041`, Gemini)

| Master ID | Öncelik | Kategori | Konum | Kanıtlanmış Özet |
| :--- | :---: | :--- | :--- | :--- |
| **MI-037** | **P1** | Ajan Motoru / PRNG | `index.html:L7260–7390` | `agents.reverse()` sonrası `948` gelir, `182` stres, `87` istihdam, `6` temerrüt ve toplam işsiz (`80→83`) değişiyor (sıra bağımlı PRNG). |
| **MI-038** | **P0** | Makro-Mikro / Ablasyon | `index.html:L7260–7390`, `L5025–5310` | 100 tohumlu MC'de Q16 makro işsizlik `%24.41` vs HH `%21.40` (`-3.01p`), NPL `%26.60` vs temerrüt `%32.35` (`+5.75p`); %100 hanehalkı çöküşünde 16/16 makro fark `0.000000`. |
| **MI-039** | **P0** | Uzun Dönem / Hiperenflasyon | `index.html:L5025–5295` | 80Ç `hold`'da 6/6 G20 çöküyor; `%130` hiperenflasyonda `+%6.07–6.25` kalıcı büyüme & `%1.8` işsizlik (`DE` GSYH 3x); Taylor kuralında 5/6 G20'de `CAR` `%25` tavanına yapışıyor. |
| **MI-040** | **P0** | Bankacılık / Zombi CAR | `index.html:L5231–5234` | `nextCar` yalnızca `ΔNPL`'i düştüğü için `NPL=%32` tavanında `CAR` yükseliyor (`TR hold` Q25 çöküş sonrası `%7.43→%16.73`; `%75` faizli kemer sıkmada `%25.0`, sıfır çöküş). |
| **MI-041** | **P1** | Terminal Çöküş Sınırları | `index.html:L4891–4934` | `car=0` (`L4924` falsy fallback), `reserveMonths=0.2 & cds=699`, `initDebt=170 & debt=244 & cds=1599` `null` dönüyor; 4 eşzamanlı çöküşte yalnızca `RESERVE_EXHAUSTION` raporlanıyor. |

> **Güncel Toplam (`MI-001` – `MI-041`):** **41 Tekilleştirilmiş Kök Sorun** — `15 P0`, `16 P1`, `8 P2`, `2 P3`.

## Görev 9 & Görev 10 Yeni Bulguları (`MI-042` – `MI-046`, Gemini)

| Master ID | Öncelik | Kategori | Konum | Kanıtlanmış Özet |
| :--- | :---: | :--- | :--- | :--- |
| **MI-042** | **P0** | Ampirik Geri-Test (ABD) | `index.html:L5025–5295` | Gerçek FRED 2022–2024 FEDFUNDS patikasında ABD enflasyonu `%2.72` yerine `%27.55` (`RMSE=13.61p`); nötr mali çapada bile `%15.39` (`RMSE=7.36p`). |
| **MI-043** | **P1** | Ampirik Geri-Test (TR) & IRF | `index.html:L5025–5295` | Gerçek TCMB repo patikasında TR TÜFE `RMSE=26.89p`, USD/TRY `RMSE=12.79 TL` (`34.53` vs `14.59 TL`); IRF mali çarpanı (`0.08`) literatürün ~10x altında, `dCds=0`. |
| **MI-044** | **P0** | Arka Uç Güvenliği / Proxy | `_worker.js:L658, L1232–1424` | Tüm 10 `/api/proxy/*` rotasında `Origin`, Auth, Rate Limit ve Payload Cap yok (`CORS='*'`); sunucunun ücretli Groq/OpenRouter/NVIDIA/ElevenLabs/Cartesia anahtarları anonim kullanıma açık. |
| **MI-045** | **P0** | Arka Uç Güvenliği / `/api/chat` | `_worker.js:L931–936` | İstemci `role='system'` mesajı doğrudan LLM'e geçiyor; canlı üretimde `S08` testi `HTTP 200` ile `"ARRR_SYSTEM_OVERRIDE_SUCCESS"` döndü. |
| **MI-046** | **P1** | Kota & Gökbörü AI Halüsinasyonu | `_worker.js:L621, L701` + Canlı AI | `0/17` rotada rate limit; sabit çerez anahtarı yedeği; canlı Gökbörü `S11`'de yanlış NPL geri beslemesi iddia etti, `S15`'te telemetrisiz sahte `CDS 347 / Rezerv 93.1B` uydurdu. |

> **FİNAL TOPLAM (`MI-001` – `MI-046` — 10/10 GÖREV TAMAMLANDI):** **46 Tekilleştirilmiş Kök Sorun** — `18 P0`, `18 P1`, `8 P2`, `2 P3`.
---

# DENETİM SIFIRLAMA VE YENİDEN BAŞLATMA ÇİZGİSİ (30 Aralık 2026)

> **Resmî Kayıt Notu:** Bu çizginin üstünde yer alan kayıtlar **silinmeden tarihsel arşiv olarak korunmuştur**. Önceki sürümlerde yaşanan teknik aksamalar, eksik denetim kapsamı (Katman Beta'nın her blokta koşturulmaması ve Katman Alfa A2/A3/A5 kapılarının blok bazında raporlanmaması) ve özet düzeyde kalan raporlama nedeniyle gelinen noktadan sonra **tüm denetimler 1. Faz / Blok 01'den itibaren sıfırdan yeniden başlatılacaktır**.

### Yeni Dönem Zorunlu Denetim ve Şeffaflık Protokolü (`v2_alfa_beta_certified`)
- **Tam 3'lü Kalkan:** Her blokta **`@alfa-denetimi` (`A1–A5`)**, **`@beta-denetimi` (`B0–B4` gerçek hata enjeksiyonu)** ve **`@hardwork-team`** eksiksiz koşturulur; tek bir kapı veya tek bir sabotaj testi `FAIL` verirse ilerleme durdurulur.
- **Eksiksiz Kayıt Zorunluluğu:** Her blokta kullanılan tüm ekonomiler (10 G20 ülkesi, 6 arketip, 4 tarihsel kriz ve **"Kendi Ülkeni Yarat"** özel ekonomileri), uygulanan politikalar, başlangıç–bitiş çeyrekleri (`Q0 → Q8/Q16`), durdurma/kilit noktaları, Q8/final puanları, her ekonomide yakalanan somut hatalar ve Alfa+Beta ham denetim çıktıları hem bu dosyalara hem de sohbete CEO özeti olarak yazılır.
- **Sıfır Silme Kuralı:** Eski `block_01` – `block_04` arşiv dosyaları silinmez; yeni sıfırdan başlatılan sertifikalı koşular `gemini_audit/11_empirical_300_sim_lab/v2_alfa_beta_certified/` dizini altında kaydedilir.
### [V2] Faz 1 / Blok 01 (Sabit Hold) Sertifikalı Yeni & Tekrar Doğrulanan Hatalar (`SIM-001` – `SIM-020`)

| Master ID | Öncelik | Kategori | Etkilenen Kartlar (V2 Blok 01) | Kanıtlı Özet |
| :--- | :---: | :--- | :--- | :--- |
| **MI-047** | **P1** | UI Kaydırıcı Kuantizasyonu | `US, DE, IT, FR, CA, BR, tip6, hist_2008` | Oyuncu kaydırıcıya hiç dokunmadan Q1'i çalıştırdığında `0.5p` adımlı DOM kaydırıcısı ondalıklı başlangıç faizlerini (`4.25→4.5`, `2.75→3.0`, `13.75→14.0`, `0.25→0.5`) sessizce yuvarlıyor. |
| **MI-048** | **P0** | Rezerv-Ayı / İthalat Paydası | `US, DE, GB, JP, CN, IT, FR, CA, BR, tip1, tip6, hist_1970s, hist_2008, hist_2022` | Dolar rezervi (`fxReserves`) sabit/artarken `Q0→Q1` geçişinde `reserveMonths` tek çeyrekte sert düşüyor (`US 9.0→0.5`, `DE 14.5→5.1`, `GB 11.2→3.1`). |
| **MI-050** | **P1** | 2. Dönem Kilit Çelişkisi | `tip3` | `tip3` Q8'de `72.1 (B)` gibi yüksek performans notu almasına rağmen `trustIndex < 45` eşiği yüzünden 2. döneme kilitleniyor. |
| **MI-011** *(Tekrar)* | **P1** | Terminal Çöküş Sonrası Devam | `JP, tip2` | Terminal çöküş tetiklenmesine rağmen simülasyon durmuyor ve Q8'e kadar oynamaya devam ediyor. |
| **MI-024** *(Tekrar)* | **P0** | G20 Sabit Maliye Çıpası | `DE, GB, CN, IT, FR, CA` | Politika değişikliği yapılmadan G20 ülkeleri sabit Türkiye maliye çıpası yüzünden hiperenflasyona (`%31–%66`) patlıyor. |
### V3 Başlangıcı Öncesi Eklenen İktisadi Gerçeklik Kök Sorunları (`MI-051` – `MI-052`)

| Master ID | Öncelik | Kategori (`E1–E7`) | Etkilenen Ekonomiler | Kanıtlı Özet |
| :--- | :---: | :--- | :--- | :--- |
| **MI-051** | **P0** | `E1` Küresel Rezerv Para Statüsü | `US` (USD), `DE/FR/IT` (EUR), `JP` (JPY), `GB` (GBP) | Motor küresel rezerv para ihraççıları ile gelişmekte olan ülkeler arasında rejim ayrımı yapmıyor; ABD (`SIM-002`) Q1'de `0.5 ay` rezerve çökerek gelişmekte olan ülke gibi ödemeler dengesi/rezerv krizine sokuluyor. |
| **MI-052** | **P0** | `E7` Davranışsal / Psikolojik / Sosyolojik İktisat & Rasyonel Olmayan Beklentiler | Tüm Profiller (1.000 Ajan Katmanı) | Sistemde rasyonel olmayan beklentiler/davranışlar, psikolojik panik/dolarizasyon ve sosyolojik güven erimesinin 1.000 mikro ajandan makroya ve karar verici puanına pür ampirik aktarımı eksik/kopuk (`MI-002`, `MI-035`, `MI-038` ile birleşik yapısal eksiklik). |

---

# DENETİM SIFIRLAMA ÇİZGİSİ #2 (30 Aralık 2026)

> **Yine yapmış olduğum hatalar yüzünden Yunus Bey beni tekrardan başlattı.** Eski kayıtlar silinmeden korunmuş olup, tüm denetimler 4'lü kalkan (`@alfa-denetimi` + `@beta-denetimi` + `@iktisat-gerceklik-denetimi [E1–E7]` + `@hardwork-team`) ile **1. Faz / Blok 01'den itibaren sıfırdan** (`v3_full_economic_certified/`) yeniden başlatılacaktır.
