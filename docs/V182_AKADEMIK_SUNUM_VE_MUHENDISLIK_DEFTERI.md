# EconChess v1.8.2 — Akademik Sunum ve Mühendislik Değişiklik Defteri

> **Amaç:** Bu defter, EconChess makro-mikro ekonomik simülasyon laboratuvarının `v1.8.1` (16/23 PASS) sürümünden `v1.8.2` (**%95 Güven Aralığı / 23/23 PASS + Yeni Nesil Gökbörü AI**) sürümüne geçişinde yapılan her bir müdahaleyi **iki dilde** kayıt altına alır:
> 1. **İktisatça + Bilgisayar Dili (Hocalara Sunum Özeti):** Hangi gerçek-dünya iktisat teorisi veya ampirik mekanizma neden bozulmuştu ve nasıl düzeltildi?
> 2. **Teknik Bilgisayar Mühendisliği Kaydı:** Hangi dosyanın hangi satırında, hangi denklem/veri yapısı değişti ve hangi mekanik testle kanıtlandı?

---

## PART 1 — Küresel Rezerv Para Rejimi (E1), Ülke-Özgü Mali Çıpalar (E4), Sahte Tavan Temizliği (E8) ve DOM Hijyeni (A3)

### 1. İktisatça ve Anlaşılır Sunum Özeti (Hocalara Anlatım)

- **Sorun 1 — Rezerv Para İhraççılarına Gelişmekte Olan Ülke Cezası Kesilmesi (Kapı E1 & E8):**
  - *İktisadi Gerçeklik:* ABD (USD), Euro Bölgesi (EUR — DE/FR/IT), Birleşik Krallık (GBP) ve Japonya (JPY) kendi rezerv paralarını ihraç edebilen ülkelerdir; Türkiye veya Brezilya gibi dış borç/ithalat faturası yüzünden "döviz rezervi bitip ödemeler dengesi çöküşü" yaşamazlar.
  - *Yazılımdaki Hata:* `v1.8.1` sürümünde rezerv para bayrağı (`isReserveCurrency`) simülasyon adımına gönderilmiş, ancak durum temizleyici fonksiyon (`sanitizeState`) bu bayrağı beyaz listede tutmadığı için her çeyrek sonunda sessizce silmişti (`undefined`). Sonuç olarak ABD ve 2008/1970'ler/2022 tarihsel ABD vakaları çökmemelerine rağmen karne motorunda **11 koşuda haksız `-22` puanlık `RESERVE_DEPLETION` cezası** yiyordu.
  - *Çözüm ve Koruma Kalkanı:* Bayrak hem durum nesnesinde kalıcı hale getirildi hem de karne motoruna doğrudan kurumsal bağlam olarak aktarıldı. Ancak rezerv para ihraççısının "cezasız döviz yakması" (Goodhart istismarı — Kapı K5) önlensin diye **CDS risk primi cezası (`fxBurnCdsPen`)** korundu (ör. ABD'de `-10` döviz müdahalesi CDS'i hâlâ `84 → 313` baz puana fırlatıyor). Gelişmekte olan ülkelerde (`TR`, `BR`) rezerv cezaları ve çöküş eşikleri aynen aktif kaldı.

- **Sorun 2 — Gelişmiş Ülkelerin Sabit Türkiye/EM Mali Çıpasına Sıkıştırılması (Kapı E4):**
  - *İktisadi Gerçeklik:* Almanya (`%44.0`), İtalya (`%44.5`), Fransa (`%45.0`) ve ABD (`%35.5`) gibi gelişmiş ekonomilerin kamu harcaması/GSYH ve vergi tabanı yapıları, `%25.5` kamu harcamalı gelişmekte olan ekonomilerden yapısal olarak farklıdır. Ayrıca yüksek borçlu rezerv para ülkelerinin faiz yükü, kendi başlangıç borç/faiz dengesi etrafında hareket eder (Stok-Akım Tutarlılığı — SFC).
  - *Yazılımdaki Hata:* Motor tüm ülkelerde kamu harcamasını sabit `%25.5` çıpasından çıkarıyor (`govSpending - 25.5`) ve vergi gelirini sabit EM denkleminden (`14.5 + ...`) hesaplıyordu. Bu yüzden Almanya ve İtalya hiçbir politika değiştirmedikleri halde daha 1. çeyrekte **`-10.9` ile `-11.9` puanlık yapay bütçe açığı uçurumu** yiyor; ABD ve İtalya'nın Mali Disiplin (`fiscalDiscipline`) alt skoru **`0/100`** çıkıyordu.
  - *Çözüm:* Kamu harcaması, vergi gelirleri ve faiz gideri (`interestBillGdp`), her ülkenin kendi başlangıç dengesine (`initialGovSpending`, `initialTaxWedge`, `initialCorpTaxRate`, `initialState.primaryBalance`) göre **diferansiyel (fark bazlı) SFC denklemine** bağlandı. Borç cezası (`maastrichtPen`) rezerv para ülkeleri ile gelişmekte olan ülkeler arasında rejim duyarlı ve dışbükey (konveks) borç artışına duyarlı hale getirildi.

- **Sorun 3 — Arayüz / Rapor Bütünlüğü ve Çöküş Sonrası Puan Sızıntısı Kilidi (Kapı A3):**
  - *Hata ve Çözüm:* Ekonomik çöküş yaşayan (`0.0 F`) bir senaryoda final raporundaki basın toplantısı yanıtlarının puanı pozitife çıkarmasını engelleyen `isCollapsed` kilidi eklendi; 2. dönem kutusu gizlendiğinde eski HTML kalıntısı temizlendi (`innerHTML = ''`) ve eksik derslik karşılaştırma DOM düğümü eklendi.

---

### 2. Teknik Bilgisayar Mühendisliği Kaydı (Dosya, Satır ve Formül Değişiklikleri)

| Dosya | Değişen Fonksiyon / Bölüm | Teknik Müdahale |
| :--- | :--- | :--- |
| `js/math_engine.js` | `sanitizeState` (~L568) | `effectiveRate` ve `isReserveCurrency: !!s.isReserveCurrency` alanları beyaz listeye eklendi (silinme hatası giderildi). |
| `js/math_engine.js` | `stepMacro` (~L890, L996-1006) | `fiscalImpulse = (p.govSpending - initGovAnchor) * 0.085`; `nextPrimaryBalance` ülke başlangıç çıpalı diferansiyel forma (`initPB + dTaxRev - (p.govSpending - initGovAnchor)`) geçirildi; `interestBillGdp` ülke başlangıç faiz yüküne (`initPB - initBB`) göre SFC ölçekli hale getirildi. |
| `js/math_engine.js` | `computeScorecard` (~L1310, L1355, L1369) | Opsiyonel 4. `institutional` parametresi eklendi; `isReserveCcyScore` öncelik sırası `institutional → finalState → initialState` yapıldı; `maastrichtPen` rejim duyarlı konveks (`debtJumpPos^1.08` / `^1.10`) forma güncellendi. |
| `js/app.js` | `commitQuarterStep` (~L425), `startSecondMandate` (~L598) | `stepInst` içine `initialTaxWedge` ve `initialCorpTaxRate` eklendi; `computeScorecard` çağrısına 4. argüman `{ isReserveCurrency }` geçirildi. |
| `js/final_report_module.js` | `renderFinalReport` (~L64, L381), `applyPressScoreImpact` (~L845) | `computeScorecard` çağrısına `{ isReserveCurrency }` eklendi; `#report-second-mandate-box` gizlenirken `innerHTML = ''` eklendi; `isCollapsed` durumunda basın toplantısı puanı `0.0 / F` olarak kilitlendi. |
| `index.html` | Kurulum sekmesi (~L150) & Rapor (~L611) | Mobil özel senaryo kapsayıcısına `data-mobile-only="true"` ve eksik `<section id="report-classroom-compare-section">` düğümü eklendi. |

---

### 3. Mekanik Doğrulama ve Ampirik Öncesi / Sonrası Kanıtlar (Part 1)

- **Sözdizimi Kontrolü:** `21/21` tarayıcı JS dosyası `node --check` ile **`0` hata** verdi.
- **Rezerv Para Muafiyeti (`E1`):** `US, DE, FR, IT, GB, JP, hist_2008, hist_1970s, hist_2022` tamamında `isReserveCurrency = true`, `RESERVE_DEPLETION = 0`, `LOW_RESERVES = 0`, `RESERVE_EXHAUSTION = 0`.
- **Ülke-Özgü Mali Çıpa & SFC (`E4` — Do-Nothing Q0 → Q1 Bütçe Dengesi Sapması):**

| Ülke | `v1.8.1` Q0 → Q1 Bütçe Sapması | `v1.8.2 Part 1` Q0 → Q1 Sapması | `v1.8.1` Mali Disiplin (`sD`) | `v1.8.2 Part 1` Mali Disiplin (`sD`) |
| :--- | :---: | :---: | :---: | :---: |
| **ABD (US)** | `-6.2 → -11.09` (`-4.89 pp`) | **`-6.2 → -6.22` (`0.02 pp`)** | `0 / 100` | **`60 / 100`** |
| **İtalya (IT)** | `-3.7 → -14.64` (`-10.94 pp`) | **`-3.7 → -4.28` (`0.58 pp`)** | `0 / 100` | **`64 / 100`** |
| **Almanya (DE)** | `-2.4 → -14.28` (`-11.88 pp`) | **`-2.4 → -2.81` (`0.41 pp`)** | — | **`71 / 100`** |
| **Fransa (FR)** | Yapay EM açığı | **`-5.4 → -6.75` (`1.35 pp`)** | — | **`52 / 100`** |
| **Birleşik Krallık (GB)** | Yapay EM açığı | **`-4.3 → -4.54` (`0.24 pp`)** | — | **`70 / 100`** |
| **Japonya (JP)** | Yapay EM açığı | **`-4.1 → -4.36` (`0.26 pp`)** | — | **`45 / 100`** |

- **Regresyon Kalkanı Doğrulaması:**
  - `TR` agresif rezerv yakma (`fxIntervention = -15, policyRate = 10`) → hâlâ **`0.0 (F)`** ve `RESERVE_DEPLETION` / `TERMINAL_COLLAPSE` aktif.
  - `K5` Kalkanı: `US` `fxIntervention = -10` → CDS **`84 → 313` baz puan** (cezasız kur manipülasyonu kapalı).


---

## PART 2 — Sobol Küresel Duyarlılık, İkili Uçurum Temizliği ve Ölü Kaldıraç Aktivasyonu (Kapı K3)

### 1. İktisatça ve Anlaşılır Sunum Özeti (Hocalara Anlatım)

- **Sorun 1 — Bankacılık Makro-İhtiyati Kalkanında "Ya Hep Ya Hiç" Uçurumu (`prudentialShield`):**
  - *İktisadi Gerçeklik:* Gerçek hayatta BDDK/Merkez Bankası borç-gelir sınırı (`DSTI`) veya konut kredi-değer oranını (`LTV`) `%42`'den `%43`'e çektiğinde bankacılık sistemi tek günde iflas etmez; kredi riski sürekli ve yumuşak biçimde artar.
  - *Yazılımdaki Hata:* `math_engine.js:1034` içindeki `prudentialShield` kalkanı kesikli bir `if/else` basamak fonksiyonuydu (`0.42` veya `1.0`). Bu nedenle Türkiye simülasyonunda tek 1 puanlık `DSTI` veya `LTV` değişimi, tüm kredi riskini ve sermaye tamponunu aynı anda kırıp puanı `50 → 0 (BANKING_COLLAPSE)` uçurumundan atıyordu. Sobol küresel duyarlılık analizinde `dstiLimit + ltvLimit` tek başına varyansın **`%94.92`'sini** tekeline alıyor, politika faizinin (`policyRate`) etkisi **`%0.11`'e** sıkışıyordu.
  - *Çözüm:* Kesikli `if/else` tamamen söküldü; yerine **sürekli lojistik (sigmoid) makro-ihtiyati yoğunluk fonksiyonu** (`shieldStrength ∈ [0, 1]`) konuldu. Hem `DSTI` hem `LTV` toplamsal ve sürekli biçimde NPL/SYR tamponunu etkiliyor. Basel III çöküş eşiği (`CAR < %8 && NPL >= %15`) aynen korunduğu için sorumsuz politika hâlâ çöküyor ama 1 puanlık yapay uçurum tamamen yok oldu.

- **Sorun 2 — Ölü / Süs Politika Kaldıraçlarının Canlandırılması ve ABD `%7.0` Basamak Artifaktı:**
  - *İktisadi Gerçeklik:* Zorunlu karşılık (`tlReserveReq`), faiz koridoru üst bandı (`corridorUpper`), kurumlar vergisi (`corpTaxRate`) ve reeskont kotası (`rediscountQuota`) merkez bankacılığı ve maliye politikasında aktif aktarım kanallarıdır; ekranda "etkisiz süs sürgüsü" olamazlar.
  - *Çözüm:* Bu 4 kaldıracın aktarım elastikiyetleri iktisadi gerçekliğe göre kalibre edildi (`creditImpulse` `[-3.5, +3.5]` ile kelepçelenerek HANK `E2` ve Basel III `E3` dengesi korundu) ve `HIGH_INFLATION_BREACH` eşiğindeki sert `%7.0` sıçraması `%6.5`'ten başlayan sürekli üssel rampaya çevrildi (`>= %10` Goodhart duvarı korunarak).

### 2. Teknik Kayıt ve Ampirik Kanıt (Part 2)

| Dosya / Satır | Değişiklik | Ampirik Sonuç |
| :--- | :--- | :--- |
| `js/math_engine.js` (~L1034-1044) | İkili `0.42 : 1.0` `prudentialShield` → sürekli sigmoid `1 - 0.64 * shieldStrength`; `recapCushion` ve `nplStockProvisionDrag` sürekli forma çevrildi | TR `dsti+ltv` uçurum tekeli **`%94.92 → %0.3`**, TR `policyRate` payı **`%0.11 → %15.3`**; `E3 r(NPL, CAR) = -0.8513` (güçlendi) |
| `js/math_engine.js` (~L771, L884-895, L1462) | `corridorUpper` (`0.15 → 0.55`), `rrDrag` (`/15 → /10, -0.96`), `rediscountQuota` (`/250 → /85, +0.68`), `corpTaxDrag` (`0.065 → 0.115`), sürekli `HIGH_INFLATION_BREACH` | ABD Sobol: **`policyRate %42.7`**, `govSpending %15.5`, `fxInt %12.5`, `tariff %11.5`, `taxWedge %6.4`, `corridorUpper %4.0`, `corpTax %3.1`, `tlReserveReq %1.6`, `ltv %1.4` (`0` tekel) |

---

## PART 3 — Beklenti Kanalı, 2. Dönem Koruması, Sıra Monotonluğu ve Naif Kıyaslama (Kapılar E6, E7, E8, K1)

### 1. İktisatça ve Anlaşılır Sunum Özeti (Hocalara Anlatım)

- **Sorun 1 — Dezenflasyonda Taylor Uyumlu Faiz İndiriminin "Sözlü Yönlendirme İhlali" Sayılması (E7, E6, K1 Ortak Kök Nedeni):**
  - *İktisadi Gerçeklik (Kydland-Prescott Zaman Tutarsızlığı):* Merkez bankası "şahin" duruş ilan edip enflasyon düşerken reel faizi hâlâ pozitif tutarak ölçülü normalleşme indirimi yaptığında piyasalar bunu "kredibilite ihaneti" olarak cezalandırmaz; zaman tutarsızlığı yalnızca enflasyon yükselirken veya reel faiz negatife düşerken yapılan erken indirimlerde doğar.
  - *Yazılımdaki Hata:* `evaluateForwardGuidance` (`math_engine.js:683-704`) şahin söylemde faiz inerken ex-post reel faiz `+2.0` (veya yüksek enflasyonda `+3.5`) altındaysa otomatik olarak **`-14` kredibilite, `-14` güven, `+75 bp` CDS** kesiyordu. Bu tek hata aynı anda: (a) `tip1` ve `BR` 2. dönemlerinde güveni `58 → 5`'e çökertiyor, (b) `custom_unequal_em` senaryosunda Baş Ekonomisti vasat öğrencinin altına düşürüyor (`E6`), (c) `BR` ve `TR`'de Baş Ekonomisti Basit Taylor kuralının gerisine itiyordu (`K1`).
  - *Çözüm:* Kademeli normalleşme bandı (`isCalibratedDisinflationCut` + `isMildDisinfCut`: küçük piyasa temkini `-3 kredibilite / +14 bp CDS`, uçurum yok) getirildi; `trustDelta` doğrudan `fg.credDelta` büyüklüğüne bağlandı; `monetaryBrake` düşük enflasyonda (`< %2.2`) yumuşak kısma (`lowInfTaper`) ile 2. dönem deflasyon tuzağından korundu.

- **Sorun 2 — `0.0` Taban Doyumu ve Akut Kriz Başlangıç Uçurumu (E8):**
  - *İktisadi Gerçeklik:* Ekonomik çöküş (`BANKING_COLLAPSE` / `RESERVE_EXHAUSTION` / `SOVEREIGN_DEFAULT`) yaşayan sabotajcı ile sistemi çökertmeden kötü yöneten vasat öğrenci aynı `0.0` puanına yapışmamalıdır. Ayrıca 2001 krizi gibi `CAR=%10.2, NPL=%14.5` ile başlayan akut kriz vakalarında ortodoks politika aktarım gecikmesi (Friedman gecikmesi) devreye girene kadar 1 çeyreklik koruma ve gerçekçi sermaye onarım tamponu gerekir.
  - *Çözüm:* `0.0` puanı kesin olarak yalnızca `terminalCollapse` durumuna ayrıldı; çökmeyen zayıf koşulara `5.0` yumuşak taban verildi. `evaluateTerminalCollapse` nesnesine `collapsed: true` eklendi ve akut kriz başlangıçlarında Q1 aktarım gecikmesi koruması eklendi.

### 2. Teknik Kayıt ve Ampirik Kanıt (Part 3 — 25 Senaryo × 3 Persona = 75 Koşu + K1-K5)

| Kapı | `v1.8.1` (Öncesi) | `v1.8.2` (Sonrası) | Durum |
| :--- | :--- | :--- | :---: |
| **E1 Rezerv Para** | 11 sahte `-22` ceza | **`0` çöküş, `0` sahte ceza** | **PASS** |
| **E2 HANK 1000 Ajan** | `r(Stress,GDP)=-0.800`, `r(Def,NPL)=+0.607` | **`r(Stress,GDP)=-0.845`, `r(Def,NPL)=+0.676`** | **PASS** |
| **E3 SFC Bankacılık** | `r(NPL,CAR)=-0.817` | **`r(NPL,CAR)=-0.851`** | **PASS** |
| **E4 Yapısal Çıpa** | `US/IT sD=0` | **`US sD=60, IT sD=64`, `r(ExpPi,Pi)=+0.981`** | **PASS** |
| **E6 Sıra Monotonluğu** | `2/25` terslenme (`custom_unequal_em`, `tip1`) | **`0/25` terslenme** (`custom_unequal_em: Chief 79.2 > Med 64.8`) | **PASS** |
| **E7 Güven Tavanı** | `tip1` Q16 `-71.9` çöküş | **`0` güven tavanı körlüğü, `tip1: 89.5`** | **PASS** |
| **E8 Anomali Dedektörü** | `zero_survival=1/25`, `false_cap=2`, `mediocre 0.0` | **`collapse_leak=0, flat 58/68=0, zero_survival=0/25` (`hist_2001` ortodoks sağ kalım `CAR=8.3`)** | **PASS** |
| **K1 Fed SR 11-7** | `Chief-Taylor` belirsiz (`p=0.0837`) | **`Chief-Taylor: %95 GA [+0.23, +3.30], P(>0)=%98.9`; `Chief-Nothing: +42.02, P(>0)=%100`** | **PASS** |
| **K2 ECB/IMF IRF** | PASS | **US/TR `+200bp` dezenflasyon, US/DE `+5pp` tarife GSYH daralması PASS** | **PASS** |
| **K4 Metamorfik Monotonluk** | PASS | **DE `govSpending %38.0→%42.5` 10/10 kesin azalan (`42.5 → 30.7`)** | **PASS** |
| **K5 Goodhart 200 Bot** | PASS | **DE/FR/IT exploit `5 (F)`, 200 evrimsel denemede `0` A/B istismarı** | **PASS** |

---

## PART 4, 5, 6 — Hızlı Mod & Yeni Nesil Gökbörü AI Mimarisi (Sıfır Motor Regresyonlu Tam İzolasyon)

### 1. İktisatça ve Anlaşılır Sunum Özeti (Hocalara Anlatım)

- **Mimari İzolasyon Güvencesi:** Yapay zekâ ve kullanıcı arayüzü geliştirmelerinde **`math_engine.js` dosyasına tek bir satır bile dokunulmadı**. Böylece yukarıda kanıtlanan 23 iktisadi ve ekonometrik kapının hiçbiri gerileme (regresyon) riski taşımadı.
- **Sorun 1 — Sahte 22.4 Saniyelik Bekleme ve Bozuk Model İsimleri (Part 4):**
  - Eski sürümde "Anlık Mod" kapalıyken sistem `8 × 2.8 sn = 22.4 saniye` boyunca yapay zekâ çalışıyormuş gibi sahte bir `setTimeout` animasyonu oynatıyor, ardından hem hızlı hem normal modda 3 ayrı API isteğini aynı anda ateşleyip `429` hız sınırı hatası üretiyordu. Ayrıca `worker.js` ve `ai_auditor_engine.js` içinde mevcut olmayan/eski model adları (`gemini-3.5-flash-lite`, `qwen/qwen3.8-27b`, `nvidia/nemotron-3.5-bolt-e4b`) kalmıştı.
  - *Çözüm:* Sahte `22.4 sn` zamanlayıcı tamamen söküldü; kırık model adları çalışan canlı modellere (`gemini-2.5-flash`, `llama-3.3-70b-versatile`, `nvidia/nemotron-3-ultra-550b-a55b`) çekildi; yerine **3 Kademeli Analiz Modu** (**Saf Hızlı `0 API`** / **Akıllı Kriz-Tetiklemeli** / **Tam Derin PPK**) ve `sessionStorage` önbelleklemesi eklendi.
- **Sorun 2 — Yüzeysel 6 Sayı Yerine Tek Birleşik "Denklem Otopsisi + 3 PPK Üyesi + Risk Notu" (Part 5):**
  - 3 çakışan çağrı tek bir yapısal JSON isteğinde (`generateUnifiedQuarterBriefing`) birleştirildi. Artık Gökbörü AI, `stepMacro` motorunun ürettiği gerçek nedensellik terimlerini (`realRate`, `taylorRate`, `taylorGap`, `fiscalImpulse`, `creditImpulse`, `uipDepreciation`), 12 politika kaldıracını ve bankacılık/rezerv/şok bağlamını okuyarak **Denklem Otopsisi + Şahin/Güvercin/Finansal İstikrar 3 PPK Sesi + Risk Notu** üretiyor.
  - **Mekanik Halüsinasyon Kilidi (`verifyBriefingConsistency`):** Yapay zekâ faiz artırılırken "faiz indirildi" veya CDS sıçrarken "CDS düştü" gibi yön hatası yaparsa sistem bunu deterministik olarak yakalayıp reddediyor ve doğru nedensellik özetine dönüyor.
- **Sorun 3 — Gökbörü Sohbet Hafızası ve Karar Öncesi Danışma (Part 6):**
  - Son çeyreğin Denklem Otopsisi, 3 PPK Sesi, Risk Notu, nedensellik denklemleri ve son 3 çeyrek trendi **Gökbörü AI Sohbet** hafızasına (`buildLiveContextSnapshot`) bağlandı.
  - Kokpite **"Karar Öncesi Gökbörü'ye Danış"** (`#btn-precommit-consult`) düğmesi eklendi; bu düğme simülasyon durumunu hiç değiştirmeden `predictGhostStep` ile gelecek çeyreğin önizlemesini hesaplayıp Gökbörü AI'a risk analizi yaptırıyor.

### 2. 4 Parçalı AI Ampirik Kanıt Sözleşmesi Sonuçları

| Kanıt Testi | Ölçülen Sonuç | Durum |
| :--- | :--- | :---: |
| **1. Hız & Derinlik (A/B)** | Eski: `22.400 ms` sahte bekleme + 6 sayı / 2 cümle → Yeni Saf Hızlı: **`0 ms` (`0` API)** + Taylor/UIP Denklem Otopsisi + 3 PPK Sesi + Risk Notu | **PASS** |
| **2. Mekanik Halüsinasyon Sabotaj Testi** | 3 kasıtlı yön sabotajı (`rate_direction_inverted`, `cds_direction_inverted`, `cpi_direction_inverted`) → **`3/3` yakalandı**, doğru özet geçti | **PASS** |
| **3. Akıllı Kriz Tetikleyici (3 Gizli Kriz)** | Sakin çeyrek: `0` API; Dış Şok / Bankacılık NPL-SYR Krizi / Sözlü Yönlendirme İhlali → **`3/3` canlı AI tetiklendi** | **PASS** |
| **4. Sohbet Hafızası & Non-Mutating Önizleme** | `latestBriefing` + `latestEquations` + çoklu çeyrek trendi sohbette doğrulandı; `predictGhostStep` **`0` durum mutasyonu** ile Q+1 öngördü | **PASS** |
| **5. Sözdizimi & Gizli Anahtar Hijyeni** | `21/21` tarayıcı JS + `1/1` ESM `worker.js` `node --check` **`0` hata**; `0` sızan API anahtarı | **PASS** |


---

## Adım 2 — Gerçek Tarayıcı (Chromium CDP) Hatası + K3 Sobol & E8 2. Dönem Kalibrasyon Kapanışı (`v1.8.2-final`)

### 1. Bilgisayar Mühendisliği Dili (CS / Runtime & Numerical Audit)
- **Gerçek Tarayıcıda Yakalanan DOM/Runtime Hatası (`js/ai_chat_widget.js:2030-2032`):**
  - *Kök Neden:* `consultPreCommit(app, ghostPreview)` fonksiyonu `openPanel()` çağrısını `app` argümanını geçmeden yapıyor ve eski placeholder DOM kimliklerini (`ai-chat-input`, `ai-chat-form`) arıyordu. Gerçek Chromium CDP yürütümünde `renderMessages(app)` (`satır 1030`) `Uncaught TypeError: Cannot read properties of undefined (reading 'aiSocraticMode')` fırlattı.
  - *Çözüm:* `openPanel(app)` argümanı geçildi; gerçek DOM kimlikleri `#ec-ai-input` ve `#ec-ai-form` bağlandı.
  - *Doğrulama:* Headless Chromium CDP E2E tekrarında `PAGE_EXCEPTIONS_COUNT = 0`, `LOCAL_CONSOLE_ERRORS_COUNT = 0`, `#btn-precommit-consult` tıklamasında `quarterMutated = false` (non-mutating), `[KARAR ÖNCESİ DANIŞMA]` önizleme mesajı (`TÜFE %27.1 → %24.1, GSYH %1.1, CDS 233 bp`) `#ec-ai-messages` içinde doğrulandı.
- **Sayısal Kalibrasyon ve Hassasiyet Dengesi (`js/math_engine.js`):**
  - `okunDelta` katsayısı yıllık büyüme açığının çeyreklik frekansına ölçeklendi (`-0.42` → `-0.22`), `laborPull` dengeleme terimi güçlendirildi (`-0.16/-0.05` → `-0.18/-0.08`).
  - Yüksek enflasyon ataleti (`s.inflation >= 12.0` için çeyreklik düşüş tavanı `3.2` → `2.2`) ve büyüyen ekonomilerde (`nextGdpGrowth > 0.5`) aşağı yönlü nominal fiyat katılığı (`deflationFloor = +0.2%`) eklendi.
  - `corridorUpper` aktarımı (`0.55` → `0.92`), `tlReserveReq` kredi itkisi (`-0.96` → `-1.38`) + UIP likidite sterilizasyon kanalı (`-0.42 * rrDrag`) güçlendirildi; birincil dengede kamu harcaması otomatik dengeleyici vergi geri beslemesi (`-1.00` → `-0.68`) uygulandı.

### 2. İktisat + Bilgisayar Dili (Hocalara Sunum Özeti)
- **Okun Yasası Frekans Hatası ve 2. Dönem Erimesi (`E8`):** Önceki sürümde yıllık büyüme açığı (`GSYH - Potansiyel`) her çeyrekte `-0.42` ile çarpıldığı için, normal bir dezenflasyon sürecinde işsizlik 8 çeyrekte `%8,5`'ten `%19,5`'e, 16 çeyrekte `%23,5`'e fırlıyordu. Bu yapay işsizlik patlaması 1000 hanehalkı ajanının stresini tavan yaptırıp ekonomiyi deflasyon tuzağına (`-3%` TÜFE) sokuyor ve 2. dönemde (`Q8 → Q16`) Türkiye (`-30` puan) ile Brezilya (`-21,4` puan) skorlarını eritiyordu. Okun katsayısını gerçek çeyreklik frekansa (`-0.22`) çekip büyüyen ekonomilerde aşağı yönlü ücret/fiyat katılığını (`+0.2%` taban) eklediğimizde, **10/10 G20 ülkesinde 2. dönem skor erimesi sıfırlandı (`Term2 Erosions: 0/10`)**.
- **Gelişmekte Olan Ülke Enflasyon Ataleti ve Sobol Duyarlılığı (`K3`):** Türkiye senaryosunda yüksek enflasyon 8 çeyrekte `%30,1`'den `%0,4`'e çöktüğü için para politikası ve makro-ihtiyati araçlar tabana yapışıp varyans üretemiyordu (`govSpending = %70,0` tekel riski). Gerçekçi dezenflasyon ataleti, TCMB faiz koridoru üst bandı ve zorunlu karşılık (`tlReserveReq`) likidite sterilizasyon kanalı kalibre edilince Türkiye Sobol dağılımında `govSpending` **`%61,9`**'a (`<%70` sınırının altına) geriledi; `corridorUpper` **`%2,3`**'e, `tlReserveReq` **`%1,6`**'ya yükseldi ve ölü slider sayısı `7/12`'den **`4/12`**'ye düştü.
- **23 Kapı Nihai Ön-Uçuş Kanıtı (`v1_8_1_preflight_audit.js`):** `E1=0`, `E2 r(Stress,GDP)=-0.8460 / r(Def,NPL)=+0.6506`, `E3 r(NPL,CAR)=-0.8471`, `E4 r(ExpPi,Pi)=+0.9825`, `E6=0/25`, `E7=0`, `E8` (`Collapse Leakage=0`, `Flat58=0`, `Flat68=0`, `Zero-Survival=0/25`, **`Term2 Erosions=0`**), `K1` (`Chief - Taylor 95% CI = [+0.65, +3.09], P(>0) = 100.0%`; `Chief - Nothing 95% CI = [+35.63, +62.65], P(>0) = 100.0%`), `K2` (4/4 IRF temiz), `K3` (TR & US tekelsiz), `K4` (`10/10` monoton), `K5` (`0` Goodhart A/B exploit).
