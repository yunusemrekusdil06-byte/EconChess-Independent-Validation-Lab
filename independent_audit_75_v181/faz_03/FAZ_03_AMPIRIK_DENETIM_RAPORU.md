# EconChess v1.8.1 — Part 2 / Faz 3 Ampirik Denetim Raporu (4 Tarihsel Kriz × 3 Persona = 12 Gerçek Chrome CDP DOM Koşusu)

- **Hedef Canlı Sürüm:** `https://econchess.com.tr/` — `EconChess Platform v1.8.1` (SHA-256 mührü Faz 1 ile %100 özdeş)
- **Yürütme İzleri:** `12` gerçek Chrome CDP DOM koşusu (`70` 1. Dönem çeyreği), **`213` gerçek DOM tıklaması**, **`1.680` native slider olayı**, **`0` JS/konsol hatası**, **`0` NaN/Infinity**.
- **Alfa & Beta Durumu:** **ALFA PASS (5/5)** | **BETA CERTIFIED_PASS (5/5)**

---

## 1. 12 Koşuluk Tarihsel Kriz Sonuç Matrisi

| Tarihsel Kriz | Saboteur (Q / Skor / Çöküş) | Mediocre Student (Q / Skor / Çöküş) | Chief Economist (Q / Skor / Ham Skor / Trust / Cezalar) |
| :--- | :--- | :--- | :--- |
| **hist_2001** (1994/2001 TR) | Q2 / `0.0` (F) / `RESERVE_EXHAUSTION` | Q3 / `0.0` (F) / `BANKING_COLLAPSE` | Q8 / `24.0` (F) / Trust `46` / Çökmedi (**v1.8.0'da %0 hayatta kalma idi!**) |
| **hist_1970s** (1973–79 US) | Q3 / `0.0` (F) / `SOVEREIGN_DEFAULT` | Q8 / `0.0` (F) / Çökmedi (`Pi=%4.68`) | Q8 / **`0.0` (F)** / Ham `47.8` / Trust `5` / **`RESERVE_DEPLETION`**, `MASS_UNEMP`, `STAGNATION`, `TRUST_COLLAPSE` |
| **hist_2008** (2008–09 GFC) | Q3 / `0.0` (F) / `SOVEREIGN_DEFAULT` | Q8 / `26.7` (F) / Çökmedi (`Pi=%9.28`) | Q8 / **`58.6` (C)** / Ham **`80.6`** / Trust `91` / **`RESERVE_DEPLETION (-22)` → Term2 KİLİTLİ!** |
| **hist_2022** (2022–24 Küresel) | Q3 / `0.0` (F) / `SOVEREIGN_DEFAULT` | Q8 / `0.0` (F) / Çökmedi (`Pi=%16.19`) | Q8 / `20.9` (F) / Ham `56.3` / Trust `34` / **`RESERVE_DEPLETION`**, `STAGNATION`, `TRUST_COLLAPSE` |

---

## 2. Ekonometrik Bulgular (2.000 Örneklemli Bootstrap %95 GA)

- **Makro-Mikro / HANK / Bankacılık Kanalları (`n = 70` çeyrek):**
  - `r(HANK avgStress, GDP Growth)` = **`-0.8940`** (95% GA `[-0.9280, -0.8554]`, `p = 2.13e-25`).
  - `r(HANK defaultRate, Bank NPL)` = **`+0.8130`** (95% GA `[+0.7049, +0.8788]`, `p = 1.25e-17`).
  - `r(NPL, CAR)` = **`-0.8322`** (95% GA `[-0.9037, -0.7587]`, `p = 4.44e-19`).
  - `r(ExpectedPi, Pi)` = **`+0.9858`** (95% GA `[+0.9748, +0.9923]`, `p = 2.20e-54`).
  - Mutfak Enflasyonu − Resmi TÜFE ortalaması = **`+4.01 pp`**; `r(Trust, HANK Consumption)` = **`+0.7661`**; `r(Trust, Final Score)` = **`+0.9623`** (`p = 5.64e-7`).
- **Persona Ayrışması (`n = 4`):**
  - `Chief = 25.88` (SD `24.28`), `Mediocre = 6.67` (SD `13.35`), `Saboteur = 0.00` (SD `0.00`).
  - ANOVA: `F = 2.8203`, **`p = 0.1120 > 0.05`** (anlamsız).
  - `Chief − Mediocre`: `+19.20` (95% GA `[-2.14, +43.28]`, Welch `p = 0.2284`).

---

## 3. Faz 3'te Yakalanan Acımasız Bulgular

1. **[KRİTİK FAIL — E1 + E8 `false_cap_lockout`] Rezerv Para Krizlerinin `9/9`'unda `RESERVE_DEPLETION (-22)` Cezası!**
   - `stepMacro` tarafında `hist_2008`, `hist_1970s` ve `hist_2022` için `isReserveCurrency = true` tanımlandığından v1.8.0'daki `RESERVE_EXHAUSTION` terminal çöküşleri **0'a inmiştir**.
   - **ANCAK** `computeScorecard` (`math_engine.js`) rezerv para muafiyetini tamamen unuttuğu için **`hist_1970s`, `hist_2008` ve `hist_2022`'nin 9/9 koşusuna `RESERVE_DEPLETION (-22 puan)`** kesilmiştir!
   - En çarpıcı kanıt: **`hist_2008 | chief_economist`** Q8 sonunda `Pi = %1.20`, `GDPg = +%3.51`, `CDS = 159 bp`, `Trust = 91` ve **`rawScore = 80.6`** elde etmesine rağmen sırf `reserveMonths = 0.5` olduğu için **`-22` ceza yiyerek `58.6 (C)` ile 2. dönemden kilitlenmiştir!**
2. **[YÜKSEK — E8 Aşırı Ceza Yığılması]:** `hist_1970s | chief_economist` çökmeden Q8'i tamamlamasına (`Pi = %6.37`, `rawScore = 47.8`) rağmen 4 cezanın üst üste binmesiyle **`0.0 (F)`** tabanına yapışmıştır.
3. **Çözülen v1.8.0 Sorunları:** `hist_2008` ve `hist_1970s` terminal `RESERVE_EXHAUSTION` çöküşleri = `0`, `hist_2001` sıfır hayatta kalma çözüldü, `collapse_leakage = 0`.
