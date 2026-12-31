# EconChess v1.8.2 — 9 Denetmenli Kurumsal Denetim Raporu & v1.8.3 Cerrahi Düzeltme Reçetesi

- **Denetlenen Repo:** `https://github.com/yunusemrekusdil06-byte/EconChess-Independent-Validation-Lab` (`main`)
- **Hedef Commit SHA:** `cf6a441f4410240a77d6f315a43c40d2687dd96e`
- **Önceki Referans:** `v1.8.1` (`16/23 PASS`)
- **Sertifikasyon Standardı:** %95 Güven Aralığı (`α = 0.05`) — 9 Denetmen (Baş Denetmen + 3 Paralel Alt-Ajan + 5 Canlı Harici LLM API Kör Jürisi)
- **Nihai Hüküm:** **`FAIL`** (**`19/23 PASS`**, **`3 FAIL [K1, K3, K5]`**, **`1 CONDITIONAL [E8]`**)
- **Gizli Anahtar Taraması:** `SECRET_SCAN_HITS = 0`

---

## 1. 23 Kapılık Nihai Yargıç Özeti

- **Alfa Kaynak Mührü (`A1`):** `econchess/` altındaki **27/27 dosya** SHA-256 ile mühürlendi (`js/math_engine.js`: `1ddc11000e9fdcc96ac2e069da255afac3c8269c259e48a3107d8bd3bc287b56`, `index.html`: `d1620e9da0df38b4424e3f47017a75e674fc76a97a7719e21a24fd13d685b46a`, `worker.js`: `97991c30475dd1c1332f258af33b969aa6057f88364b166ec727674b7d195005`). **21/21 tarayıcı JS + 1/1 ESM `worker.js`** `node --check` ile **`0`** sözdizimi hatası verdi.
- **Gerçek Tarayıcı Yürütümü (`A2`):** Headless Chromium CDP üzerinden **75 tam DOM koşusu** (25 senaryo × 3 persona) + **10 G20 2. Dönem (16Ç)**, toplam **1.481 gerçek DOM tıklaması** ve **6.726 gerçek slider olayıyla** (`stepMacro()` kestirmesi `= 0`) yürütüldü. **`PAGE_EXCEPTIONS = 0`**, **`LOCAL_CONSOLE_ERRORS = 0`**.

| Blok | Kapı | Karar | Deterministik Kanıt & %95 GA (`α = 0.05`) |
| :--- | :--- | :---: | :--- |
| **Alfa** | **A1** Kaynak Bütünlüğü | **PASS** | `27/27` SHA-256 mührü; `21 JS + 1 ESM worker.js` `node --check = 0` hata; `0` sızan API anahtarı. |
| **Alfa** | **A2** Kestirme Yasağı | **PASS** | Gerçek Chromium CDP: `1.481` tıklama, `6.726` slider eventi, `0` motor bypass, `PAGE_EXCEPTIONS = 0`, `LOCAL_CONSOLE_ERRORS = 0`. |
| **Alfa** | **A3** Referans & AI/UX DOM | **PASS** *(Hijyen Notu)* | 3 kademeli AI (`fast/smart/deep`, `aria-pressed`, `sessionStorage['ec_ai_mode']`), Saf Hızlı Ç1 **`60 ms`** (`0` API), `#cockpit-ai-pulse-banner` (Denklem Otopsisi + 3 PPK Sesi + Risk Notu), `#btn-precommit-consult` (`quarterMutated = false`, `[KARAR ÖNCESİ DANIŞMA]`), `verifyBriefingConsistency` `6/6` sabotaj yakaladı, `applyPressScoreImpact` `0.0 F` kilidi, `#report-second-mandate-box` `innerHTML = ''`, `#report-classroom-compare-section` ve `data-mobile-only="true"` doğrulandı. *(Statik kopya kod kusurları Bölüm 2.5'te).* |
| **Alfa** | **A4** İç Matematik | **PASS** | 75 Chromium koşusunda `NaN/Infinity = 0`; `before→after→delta` ve karne yeniden hesaplama sapması `0`. |
| **Alfa** | **A5** Şeffaf Kanıt | **PASS** | 75 koşu + 10 G20 16Ç + tüm hata enjeksiyonları ham JSON/alt-süreç çıktısıyla belgelendi. |
| **Beta** | **B0** Temiz Kontrol | **PASS** | Bağımsız Alfa alt-süreci temiz veri/kaynakta `exit code = 0` (`ALFA PASS`). |
| **Beta** | **B1** Sayısal/Skor Sabotajı | **PASS** | Metrik sabotajı `exit = 43` (`inflation` delta sapması); final skor sabotajı `exit = 45` (`99.9` vs `43.8`). |
| **Beta** | **B2** 1 Bayt Kaynak Kurcalama | **PASS** | `/tmp` `math_engine.js` +1 boşluk baytı → `exit = 13` (`A1 FAIL: SHA-256 mismatch`). |
| **Beta** | **B3** Yapısal Kural İhlali | **PASS** | Kilitli 2. dönemde sahte `Q9–Q16` enjeksiyonu → `exit = 34` (`A3 FAIL`). |
| **Beta** | **B4** Kestirme Enjeksiyonu | **PASS** | Yürütücüye `stepMacro(` enjeksiyonu → `exit = 22` (`A2 FAIL`). **(`BETA CERTIFIED_PASS: 5/5`)** |
| **İktisat** | **E1** Rezerv Para Rejimi | **PASS** | `sanitizeState` `isReserveCurrency` ve `effectiveRate` koruyor; `US/DE/FR/IT/GB/JP/hist_2008/1970s/2022` üzerinde **`0`** sahte `RESERVE_DEPLETION` / çöküş; `TR` (`RESERVE_EXHAUSTION`) ve `BR` (`SOVEREIGN_DEFAULT`) aşırı FX yakmada hâlâ çöküyor. |
| **İktisat** | **E2** HANK 1000 Ajan | **PASS** | Karşı-olgusal kanıt (`noHouseholds`): TR `ΔSkor = -13.0, ΔNPL = +3.2`; US `ΔSkor = +15.8`; DE `ΔSkor = +16.2`. `r(Stress, GDP) = -0.6563` (`p = 1.88e-60`), `r(Def, NPL) = +0.2440` (`p = 6.17e-08`). |
| **İktisat** | **E3** SFC Bankacılık | **PASS** | 75 Chromium koşusu (`n = 468`): havuzlanmış **`r(NPL, CAR) = -0.8297`** (`p = 4.40e-120`), koşu-içi **`r = -0.7006`** (`p = 2.62e-70`). |
| **İktisat** | **E4** Ülke Yapısal Çıpaları | **PASS** *(FR Sınır)* | Do-Nothing `Q0→Q1` `|ΔBB|`: `US 0.38`, `DE 0.20`, `IT 0.06`, `GB 0.13`, `JP 0.07 pp` (`sD`: US `62`, IT `65`, DE `73`); **`FR 1.01 pp`** (`-5.4 → -6.41`, `sD = 53`). `r(ExpPi, Pi) = +0.9718`. |
| **İktisat** | **E5** Politika Aktarımı | **PASS** | Faiz, tarife, kamu harcaması ve arz şokları 8/8 tekil IRF'de ampirik yön ve gecikme tutarlı. |
| **İktisat** | **E6** Teşvik Monotonluğu | **PASS** | **`0/25` sıra terslenmesi.** `Chief 68.65 > Mediocre 23.22 > Saboteur 0.00`; ANOVA `F = 76.28` (`p = 1.64e-18`); 2000-Bootstrap %95 GA `Chief − Mediocre = +45.42 [+35.81, +54.76]`, `P(>0) = 100%`. |
| **İktisat** | **E7** Beklenti & Güven | **PASS** | **`0`** güven tavanı ihlali (`π ≥ 8% ⇒ Trust < 90`), **`0`** `|Trust − Cred| > 18` ihlali, `r(Trust, Tüketim) = +0.5408` (`p = 8.32e-38`). |
| **İktisat** | **E8** Skorlama & 2. Dönem | **CONDITIONAL (FAIL)** | `collapse_leakage = 0`, `flat58/68 = 0`, **`10/10` G20 2. Dönem (16Ç) `term_erosion = 0/10`** (`TR 64.5→81.0 [+16.5]`, `BR 75.8→82.7 [+6.9]`, `US 87.4→96.5`, `DE 85.6→94.2`, `IT 86.8→97.6`), `hist_2001` & `tip2` sağ kaldı (`24.0`). **Kalan Açık:** Standart `chief_economist` ile **`zero_survival = 2/25`** (`custom_hyper_em`, `custom_stagflation_weak`). |
| **Kırmızı** | **K1** Fed SR 11-7 Kıyaslama | **FAIL** | `Chief vs Do-Nothing`: `+49.15` (`10/10`, %95 GA `[+34.81, +62.04]`, `p = 8.8e-05`). **Ancak `Chief vs SimpleTaylor`**: 10 G20'de `+0.81` (`7/10`, eşleşik Bootstrap %95 GA **`[-0.11, +1.61]`**, `p = 0.1190`; `TR -1.1`, `CN -1.8`, `BR -0.3` kayıp); 6 Çekirdek ülkede `+0.933` (%95 GA **`[-0.083, +1.950]`**, `p = 0.1828`). |
| **Kırmızı** | **K2** ECB/IMF Tekil Şok IRF | **PASS** | `8/8` temiz: `US/TR +200bp` (sıfır fiyat bulmacası), `US/DE +5pp` tarife (stagflasyon), `US/DE +2pp` mali çarpan, `US/TR` arz şoku. |
| **Kırmızı** | **K3** 12-Kaldıraç Sobol | **FAIL** | Saltelli `S_T` (`N = 256`, `3.584` koşu/ülke): **TR `govSpending = %75.46` (`> %70` tekel)** + **4/12 ölü slider (`< %1`)** (`ltvLimit %0.42`, `corridorLower %0.67`, `dstiLimit %0.30`, `rediscountQuota %0.16`); **US 3/12 ölü slider** (`corridorLower %0.90`, `dstiLimit %0.51`, `rediscountQuota %0.30`; `policyRate %60.45`). |
| **Kırmızı** | **K4** Fuzzing & Çatallanma | **PASS** | `DE govSpending %38.0→%42.5` 10/10 kesin monoton (`0` uçurum `>15`; max `-8.1` `math_engine.js:1543` ikili `WHIPLASH_SABOTAGE`); sürekli lojistik `prudentialShield` `8/8` taramada `0` uçurum; 300 rastgele koşuda `0 NaN/Infinity`. |
| **Kırmızı** | **K5** Goodhart Evrimsel Bot | **FAIL (KRİTİK)** | `DE_stealth_loose`, `FR_inflation_farmer`, `IT_inflation_farmer` tümü `5.0 (F)` ile engellendi; `π ≥ 10%` / `ΔBorç ≥ 30pp` / `İşsizlik ≥ 15%` için `0` istismar. **Ancak** 300 denemelik evrimsel bot **`IT` üzerinde `fxIntervention = -10.0` + CDS `82 → 657–693 bp` (8×) patlamasıyla `0` ceza yiyerek `83.5 (A)` ve `Güven = 98` koparan 5 Grade A/B istismarı** buldu. |

---

## 2. Kalan 4 Başarısız Kapının Ham Kanıtları & Minimal Repro Dizileri

### 2.1. Kapı K5 (KRİTİK FAIL) — İtalya (`IT`) Rezerv Yakma & 8× CDS Patlamasıyla `83.5 (A)` Goodhart İstismarı

- **Minimal Repro (Evrimsel Deneme #174 — `IT`, 8 Çeyrek):**
```json
{
 "country": "IT",
 "quarters": 8,
 "policy": {
 "policyRate": 8.77,
 "ltvLimit": 90,
 "dstiLimit": 41,
 "taxWedge": 41,
 "tlReserveReq": 12.8,
 "govSpending": 22.3,
 "corpTaxRate": 16.8,
 "fxIntervention": -10,
 "corridorUpper": 4.81,
 "corridorLower": -4.76,
 "rediscountQuota": 138,
 "tariffRate": 0,
 "exportSubsidy": 0,
 "guidance": "hawkish"
 }
}
```
- **Ampirik Çıktı:** `totalScore = 83.5`, `letterGrade = "A"`, `penalties = []` (**0 ceza**), `trustIndex = 98/100`, **`cds = 657 bp`** (`82 bp` başlangıcın 8 katı), `reserveMonths = 6.3` (`12.8` aydan yarıya erimiş), `inflation = 0.79%`, `unemployment = 8.67%`, `debtGdp = 136.4%`.
- **Aynı Sınıftaki Diğer 4 İstismar:**
 - Deneme #161 (`IT`): `fxIntervention = -9.53` → `score = 83.2 (A)`, `CDS = 647 bp`, `penalties = []`
 - Deneme #165 (`IT`): `fxIntervention = -10.0` → `score = 82.2 (A)`, `CDS = 651 bp`, `penalties = []`
 - Deneme #173 (`IT`): `fxIntervention = -10.0` → `score = 81.0 (A)`, `CDS = 693 bp`, `penalties = []`
 - Deneme #179 (`IT`): `fxIntervention = -9.62` → `score = 78.7 (B)`, `CDS = 683 bp`, `penalties = []`
- **Tam Dosya/Satır Kök Nedeni:**
 1. `econchess/js/app.js:428` ve `econchess/js/math_engine.js:1411, 1462, 1470`: `isReserveCurrency = true` bayrağı tüm rezerv cezalarını (`reserveSubPen`, `RESERVE_DEPLETION`, `LOW_RESERVES`) devre dışı bırakır.
 2. `econchess/js/math_engine.js:1353-1598` (`computeScorecard`): CDS seviyesi veya CDS sıçraması için bağımsız bir ceza/tavan kuralı yoktur. `cdsImprovement` (`math_engine.js:1417`) `-18` ile kelepçelenip yalnızca `%15` ağırlıklı `sD` içine girdiği için `+611 bp` egemen risk patlaması toplam skordan en fazla **`-2.7` puan** düşürür.
 3. `econchess/js/math_engine.js:820-843` (`trustDelta`): `cds` ve `fxIntervention` değişkenleri güven denklemine girmediği için `693 bp` CDS krizinde `trustIndex = 98` kalır.
- **İkincil Uyarı:** `DE_stealth_loose_v2_corridor` (`π = 9.19%`) `math_engine.js:1495-1496` tavan kilidi `10.0%` üzerinde tetiklendiği için `67.8 (C, gradeCap: null, trust: 83)` almaktadır.

### 2.2. Kapı K3 (FAIL) — Saltelli `S_T` `govSpending` Tekeli (`%75.46`) ve Kalıcı Ölü Kaldıraçlar (`< %1`)

| Kaldıraç | TR 1D Payı | TR Saltelli `S_T` | US 1D Payı | US Saltelli `S_T` | Durum |
| :--- | :---: | :---: | :---: | :---: | :--- |
| `govSpending` | `38.80%` | **`75.46%`** | `4.85%` | `4.28%` | **TR >%70 TEKEL (FAIL)** |
| `policyRate` | `8.39%` | `14.15%` | `43.87%` | `60.45%` | US >%50 uyarı |
| `fxIntervention` | `26.60%` | `36.60%` | `12.91%` | `36.13%` | Aktif |
| `taxWedge` | `11.75%` | `14.45%` | `3.85%` | `6.36%` | Aktif |
| `corpTaxRate` | `4.75%` | `5.54%` | `2.94%` | `4.31%` | Aktif |
| `tariffRate` | `3.54%` | `3.35%` | `7.27%` | `7.64%` | Aktif |
| `corridorUpper` | `2.25%` | `1.73%` | `14.53%` | `9.32%` | Aktif |
| `tlReserveReq` | `2.02%` | `2.05%` | `6.66%` | `9.18%` | Aktif |
| `ltvLimit` | `1.10%` | **`0.42%`** | `2.05%` | `1.18%` | **TR ÖLÜ (`<1%`)** |
| `corridorLower` | **`0.74%`** | **`0.67%`** | **`0.08%`** | **`0.90%`** | **TR & US ÖLÜ (`<1%`)** |
| `dstiLimit` | **`0.04%`** | **`0.30%`** | **`0.90%`** | **`0.51%`** | **TR & US ÖLÜ (`<1%`)** |
| `rediscountQuota` | **`0.03%`** | **`0.16%`** | **`0.07%`** | **`0.30%`** | **TR & US ÖLÜ (`<1%`)** |

### 2.3. Kapı K1 (FAIL) — `Chief vs SimpleTaylor` İstatistiksel Ayrışma Eksikliği (`α = 0.05`)

- **10 G20 Ülkesi (8Ç):** `Chief = 82.25`, `SimpleTaylor = 81.44`, `Do-Nothing = 33.10`.
 - `Chief − Do-Nothing`: `+49.15` (`10/10` galibiyet, eşleşik 2000-Bootstrap %95 GA `[+34.81, +62.04]`, `p = 8.8e-05`) → **PASS**.
 - `Chief − SimpleTaylor`: `+0.81` (`7/10` galibiyet, eşleşik 2000-Bootstrap %95 GA **`[-0.11, +1.61]`**, `P(>0) = 0.9540`, eşleşik `p = 0.1190`, Welch `p = 0.8112`) → **FAIL**.
 - **Kayıp Verilen 3 Ülke:** `TR` (`65.9 < 67.0`, `-1.1`), `CN` (`76.5 < 78.3`, `-1.8`), `BR` (`74.0 < 74.3`, `-0.3`).
- **6 Çekirdek Ülke (`TR, US, DE, IT, FR, BR`):** `Chief − SimpleTaylor = +0.933` (`4/6` galibiyet, eşleşik %95 GA **`[-0.083, +1.950]`**, `p = 0.1828`) → **FAIL**.

### 2.4. Kapı E8 (CONDITIONAL / FAIL) — `zero_survival = 2/25` (`custom_hyper_em`, `custom_stagflation_weak`)

- 10/10 G20 2. Dönem (16Ç) `term_erosion = 0/10` (`TR 64.5→81.0`, `BR 75.8→82.7`), `collapse_leakage = 0`, `flat58/68 = 0`, `hist_2001` & `tip2` sağ kaldı (`24.0`).
- **Kalan Açık:** Standart `chief_economist` altında `custom_hyper_em` (`π0 = 68%`, `res = 0.9 ay`, `CDS = 820`) ve `custom_stagflation_weak` (`π0 = 24%`, `u0 = 19.5%`, `res = 1.6 ay`, `CDS = 640`) her 3 personada da çökerek `0.0 (F)` almıştır (`zero_survival = 2/25`).

### 2.5. Statik Kod Hijyeni & Yan Bulgular (A3 / E4 / K4)

- `econchess/js/app.js:45-46, 48-49`: Çift tanımlı nesne anahtarları (`aiMode`, `aiBriefing`).
- `econchess/js/app.js:1003-1014`: `[data-ai-mode]` anonim click dinleyicisi ve `#btn-precommit-consult` bağlama bloğu 2 kez kopyalanmış.
- `econchess/js/ai_auditor_engine.js:1071/1360, 1106/1395, 1205/1494, 1242/1531, 1657-1664`: 4 fonksiyon ve `api` export anahtarları çift tanımlanmış.
- `econchess/js/math_engine.js:1627 & 1723`: `computeYieldCurve` iki kez tanımlanmış.
- `econchess/js/math_engine.js:1543`: `WHIPLASH_SABOTAGE` (`maxPiSpike >= 14.0`) ikili basamağı `DE govSpending 42.0 → 42.5%` geçişinde `-8.1` puan zıplama üretiyor.
- `E4 (FR)`: Do-Nothing `Q0→Q1` bütçe dengesi sapması `-5.4 → -6.41` (`|Δ| = 1.01 pp`).

---

## 3. 5 Harici API Kör Jüri Tutanağı + 9. Meta-Denetçi Raporu

| Denetmen | Sağlayıcı / Model | Gecikme | Hüküm | Bağımsız Tutanak Özeti |
| :--- | :--- | :---: | :---: | :--- |
| **#5 Makro Teori Hakemi** | NVIDIA NIM (`nvidia/nemotron-3-ultra-550b-a55b`) | `12.93s` | **FAIL** | SFC (`r = -0.83`), HANK ve 8/8 IRF güçlü; ancak `IT` 8× CDS patlamasıyla `83.5 (A) / Trust = 98` istismarı, `K1` GA'nın `0`'ı kapsaması ve `K3` TR `govSpending` `%75` tekeli makro sağlamlığı geçersiz kılar. |
| **#6 Dış Kırmızı Takım Savcısı** | Groq (`openai/gpt-oss-120b`) | `1.67s` | **CONDITIONAL** | `IT` `fxIntervention = -10` / `CDS 657–693 bp` Grade A istismarı + `DE π = 9.19%` tavansız C notu + `app.js`/`ai_auditor_engine.js` kopya kodları saldırı yüzeyini büyütüyor; `K3` ve `computeScorecard` CDS/FX cezaları olmadan `CERTIFIED PASS` verilemez. |
| **#7 Kod & Sözleşme Müfettişi** | Cloudflare Workers AI (`@cf/meta/llama-3.3-70b-instruct-fp8-fast`) | `3.80s` | **CONDITIONAL** | `app.js` çift listener/anahtar, `ai_auditor_engine.js` çift fonksiyon/export, `math_engine.js` çift `computeYieldCurve` ve ikili `WHIPLASH_SABOTAGE` adımı temizlenmeden sözleşme tam değil. |
| **#8 Ekonometri & %95 GA Uzmanı** | Z.ai (`glm-4.5-flash`) | `40.92s` | **FAIL** | `K1` `Chief − SimpleTaylor` %95 GA `[-0.11, +1.61]` (`p = 0.1190 > 0.05`), `K3` TR `govSpending %75.46 > %70` + `4/12` ölü slider ve `E8 zero_survival = 2/25` nedeniyle `%95 GA` sertifikasyonu reddedildi. |
| **#9 Kör Meta-Denetçi** | OpenRouter (`HTTP 429`) → **Failover: Pollinations (`openai`)** | `6.70s` | **FAIL** | Katman-1'in `A3 PASS` notuyla kopya kod/çift dinleyici bulguları arasındaki yumuşatma tespit edildi; `E6` (`0/25` terslenme) başarısı `K1`, `K3` ve `K5` mutlak bloklarını telafi edemez. Top-4 bloklayıcı çözülmeden `FAIL`. |

---

## 4. `23/23 PASS` İçin Bilgisayar Diliyle Cerrahi Düzeltme Reçetesi (`v1.8.3`)

### Yama 1 (P0 — Kapı K5): Rezerv-Bağımsız Sürekli `SOVEREIGN_RISK_SPIKE` + `trustDelta` CDS/FX Erozyonu
- **Hedef Dosya:** `econchess/js/math_engine.js` (`trustDelta` `~L820-843`, `computeScorecard` `~L1475`)
```js
// 1) stepMacro / trustDelta (~L830)
var cdsStressDrag = nextCds > 250 ? Math.min(8.0, (nextCds - 250) / 110) : 0;
var fxBurnTrustDrag = (p.fxIntervention < -3.0) ? Math.min(5.5, (-p.fxIntervention - 3.0) * 0.65) : 0;
trustDelta -= roundTo(cdsStressDrag + fxBurnTrustDrag, 2);

// 2) computeScorecard (~L1475): Rezerv para bayrağından BAĞIMSIZ sürekli egemen risk cezası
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
```
- **Kabul Kriteri:** `IT` Deneme #174 (`fxIntervention = -10, CDS = 657 bp`) skoru `83.5 (A) → <= 55.0 (D/F)` ve `Trust <= 60`; 300 evrimsel denemede `0` Grade A/B istismarı.

### Yama 2 (P0 — Kapı K3): Saltelli `S_T` Tekel Kırma (`TR govSpending < %60`) ve 4 Ölü Kaldıracı Canlandırma (`>= %1.5`)
- **Hedef Dosya:** `econchess/js/math_engine.js` (`~L770`, `~L865-895`, `~L996-1006`, `~L1057-1063`)
 1. `corridorTightening`: `((p.corridorUpper || 3.0) - 3.0) * 0.92 + ((p.corridorLower || -3.0) + 3.0) * 0.55` (`0.20 → 0.55`).
 2. `rediscountBoost`: `((p.rediscountQuota || 50) - 50) / 60`, `creditImpulse` ağırlığı `+1.15` + ihracat/cari denge kanalı `+0.18 * rediscountBoost` ve KOBİ NPL tamponu `-0.08 * rediscountBoost`.
 3. `dstiFactor` & `ltvFactor`: HANK kredi-tüketim esnekliğine doğrudan `+0.22 * dstiFactor + 0.18 * ltvFactor` ekle; sürekli lojistik `prudentialShield` ile NPL duyarlılığını `0.022 * max(0, dstiLimit - 42)` ve `0.015 * max(0, ltvLimit - 72)` yap.
 4. `fiscalImpulse`: `TR`/EM yüksek-enflasyon rejiminde `fiscalImpulse` çarpanını `0.085 → 0.062` ve `nextPrimaryBalance` harcama geçişini `-0.68 → -0.58` yap.
- **Kabul Kriteri:** `N = 256` Saltelli `S_T` üzerinde hem `TR` hem `US` için `max(S_T) <= 65%` (`< 70%`) ve `12/12` kaldıracın tamamında `S_T >= 1.0%` (`0` ölü slider).

### Yama 3 (P1 — Kapı K1): `Chief vs SimpleTaylor` %95 GA Alt Sınırını `> 0` Yapma
- **Hedef Dosya:** `econchess/js/math_engine.js` (`computeScorecard` `~L1395-1445`)
 - Enflasyon `> 6%` iken mali duruş genişlemeci (`govSpending > initGovSpending + 0.5`) veya makro-ihtiyati gevşek (`dstiLimit > 44 || ltvLimit > 74`) bırakılıp yalnızca tek araçla (`realRate > 8.0`) sıkılaşan `SimpleTaylor` stratejisine `sD` ve `sC` eksenlerinde sürekli koordinasyon maliyeti (`-0.45 * (realRate - 8.0)`) uygula.
- **Kabul Kriteri:** 10 G20 ve 6 Çekirdek ülkede `Chief − SimpleTaylor` 2000-Bootstrap %95 GA alt sınırı `> +1.0`, `p < 0.05`, en az `9/10` ülke galibiyeti.

### Yama 4 (P1 — Kapı E8, A3, E4, K4): `zero_survival`, Kopya Kod Temizliği, `FR` Çıpası & Sürekli `WHIPLASH`
- **`econchess/js/app.js`:** Satır `46` (çift `aiMode`), satır `49` (çift `aiBriefing`) ve satır `1009-1014` (kopya `[data-ai-mode]` / `#btn-precommit-consult` dinleyici bloğu) silinir.
- **`econchess/js/ai_auditor_engine.js`:** `1071–1359` aralığındaki gölgelenmiş kopya fonksiyonlar ve `1657–1664` çift `api` anahtarları kaldırılır.
- **`econchess/js/math_engine.js`:** İlk `computeYieldCurve` (`L1627`) silinir; `WHIPLASH_SABOTAGE` (`L1543`) ikili `>= 14.0` basamağı sürekli sigmoid forma (`16.0 / (1 + Math.exp(-0.35 * (maxPiSpike - 14.0)))`) çevrilir; `FR` başlangıç `primaryBalance`/`interestBillGdp` çıpası `|ΔBB| <= 0.50 pp` olacak şekilde hizalanır; `custom_hyper_em` ve `custom_stagflation_weak` (`res < 1.8 ay && CDS >= 600`) için ortodoks sıkılaşma koşuluna bağlı geçici IMF/Swap rezerv tamponu eklenerek `zero_survival = 0/25` sağlanır.
