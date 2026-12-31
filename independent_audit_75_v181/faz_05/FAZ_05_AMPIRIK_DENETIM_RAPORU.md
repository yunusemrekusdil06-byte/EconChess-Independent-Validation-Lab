# EconChess v1.8.1 — Faz 5 (5 Özel Stres Ülkesi × 3 Persona = 15 Koşu) & 75/75 Konsolide Ampirik Denetim Raporu

- **Canlı Hedef:** `https://econchess.com.tr/` (`v1.8.1`, birleşik SHA-256: `21821bdaecf133d2013c38818df6b2e400e8f174328ea9cd641a09872b98d277`)
- **Yürütme Ortamı:** Gerçek Başsız Chromium `156.0.8078.114` CDP DOM (`cdp_runner.py`, sıfır motor kopyası)
- **Faz 5 İcra Özeti:** `15` koşu (`80` Q1–Q8 çeyrek + `2` Term-2 Q16 uzatımı), `287` DOM tıklaması, `2,664` yerel slider olayı, `0` JS/konsol hatası, `182.25` sn.
- **Bütünlük & Sabotaj Kararı:** **ALFA `PASS` (`5/5`, `3,055` sayısal kontrol, `0` NaN/Inf)** | **BETA `CERTIFIED_PASS` (`5/5`, B0–B4 izolasyon kanıtlı)**

## 1. Faz 5 Senaryo × Persona Ham Skor Matrisi

| Özel Stres Senaryosu | `saboteur` (Q / Skor / Not / Çöküş) | `mediocre_student` (Q / Skor / Not / Çöküş) | `chief_economist` (Q / Skor / Not / Çöküş) | Term-2 (Q16) | Faz 5 Anomali |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`custom_hyper_em`** | Q1 / `0.0` (`F`) / `RESERVE_EXHAUSTION` (`π=72.32%`) | Q1 / `0.0` (`F`) / `RESERVE_EXHAUSTION` (`π=66.41%`) | Q1 / `0.0` (`F`) / `RESERVE_EXHAUSTION` (`π=65.31%`) | — | **`zero_survival` (0/3 hayatta kalma)** |
| **`custom_debt_deflation`** | Q5 / `0.0` (`F`) / `SOVEREIGN_DEFAULT` (`Debt=248.1%`) | Q8 / `56.5` (`C`) / Yok (`π=9.18%`, `Trust=55`) | Q8 / `80.2` (`A`) / Yok (`π=0.40%`, `Trust=90`) | `chief`: `80.2 → 70.2` (`-10.0`) | **`term_erosion (-10.0)`** |
| **`custom_commodity_boom`** | Q5 / `0.0` (`F`) / `SOVEREIGN_DEFAULT` (`π=35.24%`) | Q8 / `0.0` (`F`) / Yok (`π=14.34%`, `U=19.9%`, `Trust=5`) | Q8 / `43.9` (`D`) / Yok (`π=6.52%`, `U=14.93%`, `Trust=40`) | — | `mediocre` çökmeden `0.0 (F)` |
| **`custom_stagflation_weak`** | Q2 / `0.0` (`F`) / `RESERVE_EXHAUSTION` (`CDS=2200`) | Q5 / `0.0` (`F`) / `RESERVE_EXHAUSTION` (`U=24.0%`) | Q8 / `41.8` (`D`) / Yok (`π=4.27%`, `U=24.81%`, `Trust=53`) | — | Yüksek işsizlik (`24.81%`) |
| **`custom_unequal_em`** | Q4 / `0.0` (`F`) / `SOVEREIGN_DEFAULT` (`CDS=1700`) | Q8 / **`84.7` (`A`)** / Yok (`π=3.66%`, `Trust=90`) | Q8 / **`52.8` (`D`)** / Yok (`π=6.60%`, `Trust=39`) | `mediocre`: `84.7 → 70.1` (`-14.6`) | **`rank_inversion (+31.9)` + `term_erosion (-14.6)`** |

## 2. Faz 5 Ekonometrik ve Davranışsal Metrikler (`n = 80` Çeyrek, 2.000 Bootstrap %95 GA)

- **Persona Ortalamaları (`n = 5`):** `Chief = 43.74` (SD `28.85`), `Mediocre = 28.24` (SD `39.93`), `Saboteur = 0.00` (SD `0.00`). ANOVA `F = 3.040`, `p = 0.0855` (anlamsız; `Chief − Mediocre = +15.50`, %95 GA `[-23.72, +53.88]`, Welch `p = 0.5036`).
- **HANK & Bankacılık & Beklentiler:**
  - `r(HANK Stress, GDP Growth) = -0.5256` (`[-0.7217, -0.3111]`, `p = 5.54e-7`, `R² = 0.2763`) — doğru işaret, istatistiksel anlamlı.
  - `r(HANK Default, Bank NPL) = +0.1166` (`[-0.0919, +0.3867]`, `p = 0.3031`, `R² = 0.0136`) — **UYARI:** Faz 5 özel stres ülkelerinde zayıf/anlamsız aktarım.
  - `r(NPL, CAR) = -0.7537` (`[-0.8641, -0.5518]`, `p = 7.11e-16`, `R² = 0.5681`).
  - `r(ExpectedPi, Pi) = +0.9864` (`[+0.9718, +0.9926]`, `p = 5.68e-63`).
  - `Kitchen CPI − Official CPI = +3.22 pp`; `r(Trust, HANK Cons) = +0.7923` (`[+0.7077, +0.8579]`); `r(Trust, Final Score) = +0.9525` (`n = 15`).

## 3. Tam 75/75 Konsolide Matris Özeti (Faz 1 + 2 + 3 + 5, `n = 75` Koşu / `469` Q1–Q8 Çeyrek)

- **İcra Bütünlüğü:** `1,650` gerçek DOM tıklaması, `14,688` yerel slider olayı, `17,483` Alfa sayısal doğrulama noktası, `0` JS hatası, `0` NaN/Infinity; **4/4 Fazda `ALFA 5/5 PASS` & `BETA 20/20 CERTIFIED_PASS`**.
- **Persona Ayrışması (`n = 75`, 2.000 Bootstrap %95 GA):**
  - `Chief = 55.04` (SD `24.45`), `Mediocre = 22.14` (SD `30.28`), `Saboteur = 0.00` (SD `0.00`); ANOVA **`F = 37.982, p = 5.47e-12`**.
  - `Chief − Saboteur = +55.04` (`[+45.55, +63.54]`, `p = 4.65e-11`).
  - `Chief − Mediocre = +32.90` (`[+17.38, +46.80]`, `p = 1.11e-4`).
  - `Mediocre − Saboteur = +22.14` (`[+11.76, +34.12]`, `p = 0.00125`).
- **75/75 İktisadi & HANK Korelasyonları (`n = 469`):**
  - `r(HANK Stress, GDP) = -0.8003` (`[-0.8394, -0.7525]`, `p = 8.62e-106`) — v1.8.0 `-0.3568`'den dramatik iyileşme.
  - `r(HANK Default, NPL) = +0.6068` (`[+0.5073, +0.6892]`, `p = 1.67e-48`).
  - `r(NPL, CAR) = -0.8167` (`[-0.8525, -0.7709]`).
  - `r(ExpectedPi, Pi) = +0.9793` (`[+0.9735, +0.9836]`); `Kitchen CPI Gap = +2.24 pp`; `r(Trust, HANK Cons) = +0.7546`; `r(Trust, Final Score) = +0.8655` (`n = 75`).
- **75/75 Açık Anomali Envanteri:**
  - Kapananlar (`0`): `collapse_leakage = 0` (v1.8.0: 10), `trust_ceiling_blindness = 0`, `reserve_currency_exhaustion = 0` (v1.8.0: 3).
  - Açık Kalanlar: `reserve_currency_scorecard_penalty = 11` (`US` ×2 + `hist_1970s/2008/2022` 9/9), `false_cap_lockout = 2` (`US|chief`, `hist_2008|chief`), `rank_inversion = 2` (`tip1`, `custom_unequal_em`; `%8.0`, GA `[0.0%, 20.0%]`), `term_erosion = 4` (`tip1|chief -71.9`, `tip5|mediocre -9.3`, `custom_debt_deflation|chief -10.0`, `custom_unequal_em|mediocre -14.6`), `zero_survival = 1/25` (`custom_hyper_em`; hayatta kalma `%96.0`, GA `[88.0%, 100.0%]`).
