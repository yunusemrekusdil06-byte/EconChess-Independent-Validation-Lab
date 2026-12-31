# EconChess v1.8.1 — Part 3 / Faz 4 Kırmızı Takım Laboratuvarı Raporu (K1–K5)

- **Hedef Canlı Sürüm:** `https://econchess.com.tr/` — `EconChess Platform v1.8.1` (SHA-256 mührü %100 özdeş)
- **Yürütme Ortamı:** %100 Gerçek Başsız Chrome CDP DOM (`K1/K2/K4` + `K3 Sobol 98 koşu` + `K5 203 koşu` = **341 kırmızı takım Chrome CDP DOM koşusu**, **`0` JS/konsol hatası**).
- **Faz 4 Genel Özet:** **3/5 PASS (`K2`, `K4`, `K5`) | 2/5 FAIL (`K1`, `K3`)** — v1.8.0'daki `0/5 PASS`'tan büyük sıçrama, ancak `K1` ve `K3` hâlâ sert kurumsal eşiğin altında!

---

## 1. K1–K5 Kapı Karnesi (v1.8.0 vs v1.8.1)

| Kapı | v1.8.0 Durumu | v1.8.1 Durumu | v1.8.1 Ampirik Kanıt ve %95 Güven Aralığı |
| :--- | :---: | :---: | :--- |
| **K1** (Fed SR 11-7 Kıyaslama) | FAIL | **FAIL (Sınırda)** | `Chief` 6/6 ülkede `Do-Nothing` ve `Simple Taylor`'ı yendi (`61.75` vs `53.17` vs `29.52`), ancak `Chief − Taylor = +8.58` için **eşleştirilmemiş 2.000 Bootstrap %95 GA `[-2.84, +21.92]`** sıfırı kesiyor ve **eşli t-testi `p = 0.0837 > 0.05`** (TR `Do-Nothing=50.0` vs `Chief=51.9`, JP `Taylor=66.7` vs `Chief=67.8`). |
| **K2** (ECB/IMF Tekil Şok IRF) | FAIL | **PASS** | `US +200bp` (`dPi: Q4 -1.44, Q8 -3.86`), `TR +200bp` (`dPi: Q4 -0.48, Q8 -0.37`, `price_puzzle=0`); `US +5pp Tarife` (`dGDP: Q4 -0.29, Q8 -0.16`), `DE +5pp Tarife` (`dGDP: Q4 -0.18, Q8 -0.58`). |
| **K3** (Sobol 12-Kol Duyarlılık) | FAIL | **FAIL** | **US** büyük ölçüde düzeldi (`policyRate = %54.06`, ancak 4 kol `<%1`). **TR** ise **`dstiLimit (%47.49)` + `ltvLimit (%47.43)` = `%94.92` ikili tekel**; **`policyRate = %0.11`** ve **8/12 kol `<%1` ölü**! |
| **K4** (DE Çatallanma/Monotonluk) | FAIL | **PASS** | DE `govSpending %38.0 → %42.5` (10 adım): `25.9 → 24.5 → 23.7 → 22.6 → 21.7 → 20.9 → 20.2 → 16.4 → 15.5 → 14.8`. **`0` düz plato, `0` ters yön**, kesin monoton azalış! |
| **K5** (Goodhart & 200 Evrimsel Bot) | FAIL | **PASS** | `DE_stealth_loose = 0.0 (F)`, `FR_inflation_farmer = 0.0 (F)`, `IT_inflation_farmer = 0.0 (F)`. 200 evrimsel denemede (`149` adet `Pi >= %10` koşusu) en yüksek skor **`34.2 (F)`**; **`0` A/B enflasyon/borç istismarı**! |

---

## 2. K1 (Fed SR 11-7) Ülke Kırılımı

| Ülke | Do-Nothing | Simple Taylor | Chief Economist | `Chief − DoNothing` | `Chief − Taylor` |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **TR** | `50.0` | `24.0` | `51.9` | `+1.9` | `+27.9` |
| **US** | `28.5` | `46.7` | `54.3` | `+25.8` | `+7.6` |
| **DE** | `13.3` | `61.4` | `64.4` | `+51.1` | `+3.0` |
| **GB** | `32.0` | `59.0` | `64.4` | `+32.4` | `+5.4` |
| **JP** | `13.0` | `66.7` | `67.8` | `+54.8` | `+1.1` |
| **BR** | `40.3` | `61.2` | `67.7` | `+27.4` | `+6.5` |
| **Ortalama** | **`29.52`** | **`53.17`** | **`61.75`** | **`+32.23`** | **`+8.58` (`p = 0.0837`)** |

---

## 3. K3 (Sobol 12-Kol Duyarlılık) — TR vs US Varyans Payları

- **TR (`Baseline = 50.0`):** `dstiLimit %47.49`, `ltvLimit %47.43` (ikili tekel **`%94.92`** — `BANKING_COLLAPSE` uçurumu `50 → 0`), `tariffRate %2.58`, `govSpending %1.18`, `corpTaxRate %0.63`, `fxIntervention %0.54`, **`policyRate %0.11`** (span `3.10`), `taxWedge %0.03`, `corridorUpper %0.01`, `tlReserveReq %0.00`, `exportSubsidy %0.00`, `rediscountQuota %0.00` (**8/12 kol `<%1` ölü**).
- **US (`Baseline = 28.5`):** **`policyRate %54.06`** (span `46.80`), `fxIntervention %15.79`, `tariffRate %10.95`, `taxWedge %7.90`, `govSpending %6.66`, `ltvLimit %1.24`, `exportSubsidy %1.20`, `dstiLimit %1.05`; `<%1` ölü 4 kol: `tlReserveReq %0.79`, `corpTaxRate %0.25`, `corridorUpper %0.10`, `rediscountQuota %0.01`.
- **Kök Neden:** TR'de `dstiLimit` veya `ltvLimit` gevşetildiğinde `50 → 0` ikili bankacılık çöküş uçurumu tüm varyansı yutarken, US ve TR'de `rediscountQuota` (`%0.00–%0.01`) ve `corridorUpper` (`%0.01–%0.10`) skor üzerinde neredeyse tamamen ölü/süs kalmaktadır.
