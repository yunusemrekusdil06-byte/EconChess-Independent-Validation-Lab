# EconChess v1.8.1 — Part 1 / Faz 1 Ampirik Denetim Raporu (10 G20 × 3 Persona = 30 Gerçek Chrome CDP DOM Koşusu)

- **Hedef Canlı Sürüm:** `https://econchess.com.tr/` — `EconChess Platform v1.8.1` (`22/22` dosya, `2.050.993 B`, çift geçişli SHA-256 `0` fark)
- **Birleşik Paket SHA-256:** `21821bdaecf133d2013c38818df6b2e400e8f174328ea9cd641a09872b98d277`
  - `index.html`: `67a57be19546849c4a7116bc42fa1dfd14e8a66630a8d2d2e92a155ed6174047` (Not: Cloudflare kenar sunucusu istemci başlığına göre `beacon.min.js` analitik etiketini koşullu enjekte etmektedir; aynı istemciyle çift geçiş 0 bayt fark verir.)
  - `js/math_engine.js?v=1.8.1`: `556459c2665ad8ab88da8cbc2edab95d58e42b14e2f4b603eeef882938960b60`
  - `js/agents_engine.js?v=1.8.1`: `3a6a39b643ece60f9ae96db99d2189c319c4515f49bbeb03670bc5461689af9a`
  - `js/final_report_module.js?v=1.8.1`: `c49f809cb4c71aaaf1f4b48a5f4b2a539b99f68abbc6b33e54b1b3c670027fdf`
- **Yürütme Ortamı:** Gerçek Başsız Google Chrome (`Chromium 156.0.8078.114`) CDP DOM — `30` koşu (`204` 1. Dönem çeyreği + `7` adet 16-çeyrek 2. Dönem uzatması), **`685` gerçek DOM tıklaması**, **`6.240` native slider `input/change` olayı**, **`0` JS/konsol hatası**, **`0` NaN/Infinity**.
- **Alfa & Beta Durumu (Faz 1):** **ALFA PASS (5/5)** | **BETA CERTIFIED_PASS (5/5)**

---

## 1. 30 Koşuluk G20 Ham Sonuç Matrisi (1. Dönem Q8 ve 2. Dönem Q16)

| Ülke | Saboteur (Q / Skor / Not / Çöküş) | Mediocre Student (Q / Skor / Not / Çöküş) | Chief Economist (Q / Skor / Not / Trust / 2. Dönem Q16) |
| :--- | :--- | :--- | :--- |
| **TR** | Q4 / `0.0` (F) / `SOVEREIGN_DEFAULT` | Q8 / `0.0` (F) / `BANKING_COLLAPSE` | Q8 / `51.9` (D) / Trust `74` / Term2 Kilitli (`Pi=0.51%`, `U=19.6%`) |
| **US** | Q3 / `0.0` (F) / `SOVEREIGN_DEFAULT` | Q8 / `33.6` (F) / Çökmedi (`Pi=8.88%`) | Q8 / **`54.3` (D)** / Trust `98` / **Term2 Kilitli (`RESERVE_DEPLETION -22`!)** |
| **DE** | Q5 / `0.0` (F) / `SOVEREIGN_DEFAULT` | Q8 / `0.0` (F) / Çökmedi (`Pi=21.95%`) | Q8 / `64.4` (C) / Trust `98` / **Q16: `68.1` (+3.7)** |
| **GB** | Q4 / `0.0` (F) / `SOVEREIGN_DEFAULT` | Q8 / `0.0` (F) / Çökmedi (`Pi=17.37%`) | Q8 / `64.4` (C) / Trust `98` / **Q16: `71.6` (+7.2)** |
| **JP** | Q2 / `0.0` (F) / `SOVEREIGN_DEFAULT` | Q7 / `0.0` (F) / `SOVEREIGN_DEFAULT` | Q8 / `67.8` (C) / Trust `98` / **Q16: `80.9` (+13.1)** |
| **CN** | Q7 / `0.0` (F) / `SOVEREIGN_DEFAULT` | Q8 / `52.3` (D) / Çökmedi (`Pi=10.54%`) | Q8 / `77.7` (B) / Trust `81` / **Q16: `87.2` (+9.5)** |
| **IT** | Q6 / `0.0` (F) / `SOVEREIGN_DEFAULT` | Q8 / `0.0` (F) / Çökmedi (`Pi=25.76%`) | Q8 / `59.6` (C) / Trust `98` / Term2 Kilitli (`DEBT_SURGE -13.5`, `fiscal=0`) |
| **FR** | Q5 / `0.0` (F) / `SOVEREIGN_DEFAULT` | Q8 / `0.0` (F) / Çökmedi (`Pi=23.27%`) | Q8 / `61.5` (C) / Trust `98` / **Q16: `65.0` (+3.5)** |
| **CA** | Q3 / `0.0` (F) / `SOVEREIGN_DEFAULT` | Q8 / `0.0` (F) / Çökmedi (`Pi=18.16%`) | Q8 / `64.7` (C) / Trust `98` / **Q16: `71.3` (+6.6)** |
| **BR** | Q6 / `0.0` (F) / `SOVEREIGN_DEFAULT` | Q8 / `44.9` (D) / Çökmedi (`Pi=2.75%`) | Q8 / `67.7` (C) / Trust `98` / **Q16: `75.1` (+7.4)** |

---

## 2. Ekonometrik ve 2.000 Örneklemli Bootstrap %95 Güven Aralığı Bulguları

- **Persona Ortalamaları (`n = 10` G20 ülkesi):**
  - `saboteur`: `0.00` (SD `0.00`, aralık `0.0–0.0`)
  - `mediocre_student`: `13.08` (SD `21.52`, aralık `0.0–52.3`)
  - `chief_economist`: `63.40` (SD `7.30`, aralık `51.9–77.7`)
- **Varyans & Welch t Testleri + 2.000 Bootstrap %95 GA:**
  - Tek Yönlü ANOVA: `F = 65.0793`, `p = 4.71e-11`
  - `Chief − Saboteur`: **`+63.40`** (95% GA `[+58.96, +67.93]`, Welch `t = 27.48`, `p = 5.43e-10`) — **PASS**
  - `Chief − Mediocre`: **`+50.32`** (95% GA `[+36.36, +62.98]`, Welch `t = 7.00`, `p = 2.22e-5`) — **PASS**
  - `Mediocre − Saboteur`: **`+13.08`** (95% GA **`[0.00, +26.90]`**, Welch `t = 1.92`, **`p = 0.0868 > 0.05`**) — **ANLAMLI DEĞİL (Sıfır-Skor Doygunluğu!)**
- **Makro-Mikro / HANK / Bankacılık / Davranışsal Kanallar (`n = 204` çeyrek, 2.000 Bootstrap %95 GA):**
  - HANK `r(avgStress, GDP Growth)` = **`-0.7686`** (95% GA `[-0.8258, -0.6730]`, `p = 4.63e-41`) — v1.8.0 Faz 1 (`r = -0.2496`) değerine göre güçlü iyileşme.
  - HANK `r(defaultRate, NPL)` = **`+0.4796`** (95% GA `[+0.2437, +0.6515]`, `p = 3.96e-13`).
  - Bankacılık `r(NPL, CAR)` = **`-0.7454`** (95% GA `[-0.8409, -0.5556]`, `p = 1.96e-37`).
  - Beklenti Kanalı `r(ExpectedPi, Pi)` = **`+0.9622`** (95% GA `[+0.9486, +0.9725]`, `p = 4.80e-116`).
  - Davranışsal Mutfak Enflasyonu − Resmi TÜFE ortalaması = **`+1.34 pp`**.
  - `r(TrustIndex, HANK Consumption)` = **`+0.6047`** (95% GA `[+0.5344, +0.6742]`, `p = 9.87e-22`).
  - `r(TrustIndex, Final Score)` = **`+0.9595`** (95% GA `[+0.9270, +0.9849]`, `p = 6.02e-17`, `n = 30`).

---

## 3. Faz 1'de Yakalanan Kritik Kurumsal Hatalar ve v1.8.0 Kıyaslaması

### Çözülen v1.8.0 Kusurları (Faz 1 Kapsamında)
1. **Collapse Leakage (`0` ihlal):** Tüm `saboteur` (10/10) ve çöken `mediocre` (2/10) koşuları kesin `0.0 (F)` skoruna kilitlenmiştir.
2. **Rank Inversion (`0/10`):** G20'nin tamamında `chief_economist > mediocre_student >= saboteur` sıralaması sağlanmıştır.
3. **Term Erosion (`0/7`):** 2. döneme geçen 7/7 G20 ülkesinde Q16 skoru Q8 skorunun üzerine çıkmıştır (DE: `64.4 → 68.1`, v1.8.0'da `-19.1` erozyon vardı).
4. **Trust Ceiling Blindness (`0` ihlal):** Yüksek enflasyonlu `mediocre` koşularında (DE/GB/IT/FR/CA) güven tavan körlüğü giderilmiştir (`Trust = 22–38`).

### Kalan / Yeni Yakalanan Kritik Kusurlar (Acımasız Bulgu Defteri)
1. **[KRİTİK — E1 + E8 `false_cap_lockout`] ABD (`US | chief_economist`) Rezerv Para İhraççısına `RESERVE_DEPLETION (-22)` Cezası ve 2. Dönem Kilidi:**
   - `US | chief_economist` Q8 sonunda `Pi = %3.92`, `GDPg = +%3.18`, `CDS = 174 bp`, `Trust = 98`, `policyCredibility = 99`, `compliance = %100`, `rawScore = 76.3` elde etmesine rağmen **`RESERVE_DEPLETION (-22 puan)`** ("Brüt döviz rezervleri kritik 2.0 ay eşiğinin altına (0.5 ay) eritildi") ve **`fiscalDiscipline = 0/100`** cezasına çarptırılarak **`54.3 (D)`** ile 2. dönemden kilitlenmiştir.
   - **Kök Neden:** `app.js` / `stepMacro` tarafında ABD için `isReserveCurrency = true` tanımlanmış olsa da `computeScorecard` (`math_engine.js`) rezerv para ihraççılarını `RESERVE_DEPLETION` (-22) ve EM tipi borç/GSYH `fiscalDiscipline = 0` cezasından muaf tutmamıştır.
2. **[ORTA/YÜKSEK — E8 `zero_score_saturation`] `mediocre_student` Sıfır-Skor Doygunluğu (`7/10` G20 = `0.0`):**
   - Çökmeyen `DE, GB, IT, FR, CA` vasat öğrenci koşularında yığılan cezalar (`-71.9` vb.) skoru `0.0 (F)` tabanına yapıştırmakta, bu da `Mediocre − Saboteur` farkını istatistiksel olarak anlamsızlaştırmaktadır (Welch `p = 0.0868`, 95% GA `[0.00, +26.90]`).
3. **[DÜŞÜK — DOM Hijyeni] `final_report_module.js:381` Gizli Stale DOM Düğmesi:**
   - Önceki koşudan kalan `#btn-start-second-mandate` düğmesi, 8. çeyrek öncesi çöken yeni koşuda `mandateBox.classList.add('hidden')` ile gizlenmekte ancak `innerHTML` temizlenmemektedir (programatik koruma çalıştığı için güvenlik açığı değildir ancak DOM temizliği eksiktir).
