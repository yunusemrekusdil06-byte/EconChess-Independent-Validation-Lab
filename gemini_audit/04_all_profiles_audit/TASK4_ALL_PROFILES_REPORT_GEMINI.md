# Görev 4 — Tüm 20 Senaryo Profili (10 G20 + 6 Arketip + 4 Tarihsel Kriz) Başlangıç & 16 Çeyrek Sınır Taraması (GEMINI)

- **Yazar / Ajan:** Gemini (`gemini_audit/`)
- **Tarih:** 30 Aralık 2026
- **Hedef Referans (`index.html` SHA-256):** `d53f5204191241182d2eda741b952beccd29ec350d401ee7572a5675605f989e`
- **Denetim Betiği:** `gemini_audit/04_all_profiles_audit/TASK4_all_profiles_audit_GEMINI.cjs`
- **Ham Kanıt:** `gemini_audit/04_all_profiles_audit/TASK4_all_profiles_raw_GEMINI.json`

## 1. Kanıtlanan Kritik Bulgular

### GEMINI-PROF-01 — 10 G20 Ülkesinin 8'i Şoksuz Sabit Politikada (`hold`) `%32–%62` Enflasyona Patlıyor (`P0`)
- Hiçbir şok verilmeden ve hiçbir slider değiştirilmeden (`hold`) 16 çeyrek yürütüldüğünde gelişmiş G20 ekonomilerinin tamamı aşırı ısınarak hiperenflasyon/yüksek enflasyon krizine sürüklenmektedir:
  - **İtalya (`IT`):** `%5.4 → %61.58` TÜFE, `CDS 1306 bp`, `CAR 25%` tavanı!
  - **Fransa (`FR`):** `%2.8 → %54.99` TÜFE, `CDS 1162 bp`, `CAR 25%` tavanı!
  - **Almanya (`DE`):** `%2.6 → %48.10` TÜFE, `CDS 939 bp`, `outputGap = +9` ve `unemployment = 1.8%` sınırına kilitli (daha Q1'de büyüme `+3.36p` sıçrıyor!).
  - **Japonya (`JP`):** `%2.5 → %47.73` TÜFE, `CDS 1240 bp`, `fxRate = 250` tavanı, `CAR 25%` tavanı!
  - **İngiltere (`GB`), Çin (`CN`), Kanada (`CA`), ABD (`US`):** `%31.7 – %37.7` TÜFE, `CDS 605 – 935 bp`, tümünde `unemployment = 1.8%` ve `npl = 0.6%` tabanına kilitlenme!
- **Kök Neden:** Motorun maliye teşvik/nötr kamu harcaması çıpası Türkiye düzeyine (`~%26`) sabit kalibre edildiği için, yapısal kamu harcaması `%33–45` olan gelişmiş G20 ülkeleri her çeyrekte devasa yapay mali genişleme altında modellenmektedir.

### GEMINI-PROF-02 — 2001 ve 2008 Tarihsel Kriz Profillerinde Q1 Anlık Büyüme Patlaması (`P1`)
- `hist_2001` şoksuz `hold` ile daha **1. çeyrekte `dGrowth = +7.66` puan**, `hist_2008` ise **`dGrowth = +6.49` puan** sıçrama yapmaktadır.

### GEMINI-PROF-03 — 20 Profilin Hiçbirinde (`0/20`) `stepMacro` Otomatik Terminal Çöküş Tetiklemiyor (`P1`)
- `tip2` arketipinde Q16'da enflasyon **`%82.35`**, `CDS 1305 bp`, **`fxReserves = $3B` tabanı**; `hist_2001`'de **`car = 7.0%` tabanı ve `npl = 32.0%` tavanı** (tam bankacılık çöküşü!) gerçekleştiği halde `stepMacro` `terminal: null` döndürmüştür.

### Q0 `sanitizeState` Kırpmaları Teyidi
- 20 profilin tam **5'inde** Q0 kırpması doğrulandı: `US` (`gdp 29400→25000, -14.97%`), `GB` (`fxRate 0.79→1.00, +26.58%`), `DE/IT/FR` (`fxRate 0.95→1.00, +5.26%`). Arketip ve tarihsel krizlerde Q0 kırpması `0`, tüm 20 profilde `NaN` sayısı `0`.

## 2. 20 Profil Özet Tablosu (1Q Sıçrama & 16Q Sabit Politika)
| Aile | Profil | Q0 Kırpma | Q1 ΔTÜFE / ΔGSYH | Q16 TÜFE / CDS / CAR | 16Q Sınır Kilitlenmeleri |
|---|---|---|---|---|---|
| G20 | **TR** | - | `-3.53` / `-0.40` | `-1.5%` / `297` / `11.1%` | `inflation=-1.5, outputGap=-11` |
| G20 | **US** | gdp:29400→25000 | `+1.18` / `+0.96` | `31.7%` / `935` / `22.8%` | `gdp=25000, npl=0.6, unemployment=1.8, nim=11` |
| G20 | **DE** | fxRate:0.95→1 | `+2.02` / `+3.36` | `48.1%` / `939` / `24.3%` | `fxRate=1, npl=0.6, unemployment=1.8, outputGap=9, nim=11` |
| G20 | **GB** | fxRate:0.79→1 | `+1.22` / `+2.47` | `37.6%` / `899` / `23.3%` | `fxRate=1, npl=0.6, unemployment=1.8, nim=11` |
| G20 | **JP** | - | `+2.23` / `+1.53` | `47.7%` / `1240` / `25.0%` | `unemployment=1.8, npl=0.6, outputGap=9, nim=11, fxRate=250, car=25` |
| G20 | **CN** | - | `+1.05` / `-0.99` | `35.6%` / `605` / `19.9%` | `unemployment=1.8, npl=0.6` |
| G20 | **IT** | fxRate:0.95→1 | `+2.04` / `+2.80` | `61.6%` / `1306` / `25.0%` | `npl=0.6, unemployment=1.8, outputGap=9, nim=11, car=25` |
| G20 | **FR** | fxRate:0.95→1 | `+2.24` / `+2.79` | `55.0%` / `1162` / `25.0%` | `npl=0.6, unemployment=1.8, outputGap=9, nim=11, car=25` |
| G20 | **CA** | - | `+1.42` / `+2.25` | `35.6%` / `925` / `22.5%` | `npl=0.6, unemployment=1.8, nim=11` |
| G20 | **BR** | - | `-0.17` / `+0.46` | `0.1%` / `244` / `17.0%` | `-` |
| ARCHETYPE | **tip1** | - | `+0.20` / `-1.19` | `8.9%` / `50` / `18.1%` | `-` |
| ARCHETYPE | **tip2** | - | `+0.45` / `+1.84` | `82.3%` / `1305` / `25.0%` | `nim=11, fxReserves=3, car=25` |
| ARCHETYPE | **tip3** | - | `+0.62` / `+2.04` | `45.9%` / `950` / `24.1%` | `nim=11` |
| ARCHETYPE | **tip4** | - | `-0.45` / `+0.66` | `6.2%` / `96` / `19.9%` | `-` |
| ARCHETYPE | **tip5** | - | `+0.01` / `+0.04` | `10.0%` / `53` / `17.8%` | `-` |
| ARCHETYPE | **tip6** | - | `+1.18` / `+1.88` | `27.5%` / `684` / `22.8%` | `unemployment=1.8` |
| HISTORICAL | **hist_2001** | - | `-2.67` / `+7.66` | `-0.8%` / `605` / `7.0%` | `outputGap=-11, fxRate=1, car=7, npl=32` |
| HISTORICAL | **hist_1970s** | - | `+0.51` / `+3.86` | `52.0%` / `985` / `25.0%` | `nim=11, car=25, npl=0.6` |
| HISTORICAL | **hist_2008** | - | `-0.06` / `+6.49` | `34.5%` / `952` / `19.7%` | `unemployment=1.8, nim=11` |
| HISTORICAL | **hist_2022** | - | `+0.54` / `+1.73` | `42.1%` / `909` / `25.0%` | `nim=11, car=25, npl=0.6, unemployment=1.8` |
