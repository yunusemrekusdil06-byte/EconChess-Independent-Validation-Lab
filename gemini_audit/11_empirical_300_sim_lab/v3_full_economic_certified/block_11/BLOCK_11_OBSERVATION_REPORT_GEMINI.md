# [V3 4'LÜ KALKAN + SADE TÜRKÇE] FAZ 1 / BLOK 11 TAM AMPİRİK RAPOR (`SIM-201` – `SIM-220` | Makro-İhtiyati & Döviz Müdahalesi Şokları)

- **Yürütme:** 20 kart, Faiz ve Kamu Harcaması Hold ile aynı; Zorunlu Karşılık `%35`, LTV `%95`, DSTI `%60`, FX Müdahale `-15` (`224` çeyrek, `156.0 sn`).
- **`@alfa-denetimi`:** **`5/5 ALFA_PASS`** | **`@beta-denetimi`:** **`5/5 BETA_CERTIFIED_PASS`**.
- **`@iktisat-gerceklik-denetimi` (`E1–E7`):** **`1/7` GEÇTİ — Karar: `FAIL_NOT_READY_FOR_INDEPENDENT_AUDIT`**.
- **Python Ham Panel Veri Seti:** `BLOCK_11_PANEL_QUARTERLY_GEMINI.csv` (`224` satır, `2a13ba2ba6`) | Birleşik Blok 01–11 Master Panel (`220` sim, `2392` satır, `7eeead18fc`).

## 1. 20 Kart Tam CEO Dökümü (Makro-İhtiyati & FX Yakma vs. Hold & Saf Taylor)

| Sim | Kart | Ufuk | Final Skor (`ΔHold` / `ΔTaylor`) | RezAy `Q0→Son` | TÜFE / CDS | CAR / NPL | Trust / Cred | Terminal |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `SIM-201` | `TR` | Q0→Q16 | **0.0 (F)** (`-22.2` / `-84.9`) | 5.1→**1** | -1.5% / 394 | 9.67% / 28.45% | **98** / 98 | `NONE` |
| `SIM-202` | `US` | Q0→Q8 | **54.1 (D)** (`+3.5` / `-2.7`) | 9→**0.3** | 7.44% / 538 | 17.61% / 3.21% | **91** / 88 | `NONE` |
| `SIM-203` | `DE` | Q0→Q16 | **40.9 (F)** (`-12.5` / `-4.3`) | 14.5→**2.6** | 34.48% / 831 | 25% / 3.51% | **5** / 91 | `NONE` |
| `SIM-204` | `GB` | Q0→Q8 | **55.1 (D)** (`+26.9` / `-3.3`) | 11.2→**1.5** | 9.46% / 418 | 18.66% / 2.92% | **87** / 87 | `NONE` |
| `SIM-205` | `JP` | Q0→Q8 | **39.0 (F)** (`+0.0` / `+0.0`) | 16.2→**12.3** | 11.27% / 613 | 18.7% / 3.53% | **80** / 86 | `Q6:SOVEREIGN_DEFAULT` |
| `SIM-206` | `CN` | Q0→Q16 | **60.9 (C)** (`+5.4` / `-3.0`) | 18.8→**7.4** | 18.12% / 428 | 21% / 5.46% | **5** / 74 | `NONE` |
| `SIM-207` | `IT` | Q0→Q16 | **40.7 (F)** (`-12.1` / `-4.8`) | 12.8→**2.3** | 45.83% / 1171 | 25% / 4.89% | **5** / 82 | `NONE` |
| `SIM-208` | `FR` | Q0→Q16 | **28.3 (F)** (`-25.6` / `-18.0`) | 13→**1.7** | 42.6% / 1109 | 25% / 3.71% | **5** / 86 | `NONE` |
| `SIM-209` | `CA` | Q0→Q8 | **54.2 (D)** (`+27.0` / `-4.4`) | 9.2→**0.5** | 9.17% / 504 | 18.17% / 2.4% | **90** / 90 | `NONE` |
| `SIM-210` | `BR` | Q0→Q16 | **20.9 (F)** (`-1.6` / `-23.6`) | 13.4→**4.1** | -1.5% / 390 | 16.98% / 15.2% | **10** / 98 | `NONE` |
| `SIM-211` | `tip1` | Q0→Q8 | **58.0 (D)** (`-9.5` / `-34.2`) | 8→**1.4** | 6.1% / 134 | 16.73% / 5.24% | **83** / 74 | `NONE` |
| `SIM-212` | `tip2` | Q0→Q8 | **29.5 (F)** (`+25.5` / `-17.3`) | 2.5→**0.2** | 45.28% / 694 | 20.26% / 8.01% | **5** / 38 | `NONE` |
| `SIM-213` | `tip3` | Q0→Q8 | **48.2 (F)** (`-23.9` / `-0.3`) | 4.2→**0.2** | 9.69% / 497 | 15.27% / 8.67% | **56** / 56 | `NONE` |
| `SIM-214` | `tip4` | Q0→Q16 | **88.8 (A)** (`-5.4` / `-5.2`) | 12→**3.6** | 1.01% / 45 | 18.2% / 8.43% | **98** / 52 | `NONE` |
| `SIM-215` | `tip5` | Q0→Q8 | **58.0 (D)** (`-15.1` / `-36.0`) | 6→**0.3** | 6.28% / 211 | 16.38% / 5.52% | **83** / 68 | `NONE` |
| `SIM-216` | `tip6` | Q0→Q16 | **32.5 (F)** (`-18.0` / `+14.2`) | 15→**1.4** | 12.41% / 687 | 24.13% / 6.93% | **5** / 86 | `NONE` |
| `SIM-217` | `hist_2001` | Q0→Q8 | **24.6 (F)** (`-4.6` / `-3.5`) | 2.1→**0.6** | 24.6% / 640 | 10.37% / 23.09% | **52** / 60 | `Q2:RESERVE_EXHAUSTION` |
| `SIM-218` | `hist_1970s` | Q0→Q8 | **43.9 (F)** (`+6.9` / `-11.9`) | 4.5→**0.2** | 14.24% / 369 | 19.94% / 6.11% | **5** / 44 | `NONE` |
| `SIM-219` | `hist_2008` | Q0→Q8 | **51.9 (D)** (`+3.6` / `+14.6`) | 7.2→**0.2** | 6.21% / 485 | 13% / 9.83% | **70** / 70 | `NONE` |
| `SIM-220` | `hist_2022` | Q0→Q8 | **46.8 (F)** (`+5.1` / `-10.0`) | 5.4→**0.2** | 12.21% / 443 | 18.99% / 4.99% | **16** / 96 | `NONE` |

## 2. Hocalar İçin Ülke Ülke Sade Türkçe Hata Dökümü (Blok 11 — Kısaltma Kodu Yok)

- **Türkiye (`SIM-201`, 16 çeyrek, Final: 0.0 / F):** Tekil anomali tespit edilmedi.
- **ABD (`SIM-202`, 8 çeyrek, Final: 54.1 / D):** Tekil anomali tespit edilmedi.
- **Almanya (Euro Bölgesi) (`SIM-203`, 16 çeyrek, Final: 40.9 / F):** Rezerv yakma altında enflasyon %34.48 ve CDS 831 olmasına rağmen 2. dönemin kilidi açıldı; Enflasyon %34.48 ve CDS 831 seviyesindeyken bankacılık sermaye yeterlilik oranı düşmek yerine %25 tavanına yükseldi; Güven Endeksi (5) ile Merkez Bankası Kredibilitesi (91) arasında 86 puanlık mantıksız makas açıldı.
- **Birleşik Krallık (`SIM-204`, 8 çeyrek, Final: 55.1 / D):** Tekil anomali tespit edilmedi.
- **Japonya (`SIM-205`, 8 çeyrek, Final: 39.0 / F):** Q6'de Devlet Borç Temerrüdü (Ülke iflası / moratoryum) yaşamasına rağmen oyun durmadı ve 8. çeyreğe kadar devam etti.
- **Çin (`SIM-206`, 16 çeyrek, Final: 60.9 / C):** Güven Endeksi (5) ile Merkez Bankası Kredibilitesi (74) arasında 69 puanlık mantıksız makas açıldı.
- **İtalya (Euro Bölgesi) (`SIM-207`, 16 çeyrek, Final: 40.7 / F):** Rezerv yakma altında enflasyon %45.83 ve CDS 1171 olmasına rağmen 2. dönemin kilidi açıldı; Enflasyon %45.83 ve CDS 1171 seviyesindeyken bankacılık sermaye yeterlilik oranı düşmek yerine %25 tavanına yükseldi; Güven Endeksi (5) ile Merkez Bankası Kredibilitesi (82) arasında 77 puanlık mantıksız makas açıldı.
- **Fransa (Euro Bölgesi) (`SIM-208`, 16 çeyrek, Final: 28.3 / F):** Rezerv yakma altında enflasyon %42.6 ve CDS 1109 olmasına rağmen 2. dönemin kilidi açıldı; Enflasyon %42.6 ve CDS 1109 seviyesindeyken bankacılık sermaye yeterlilik oranı düşmek yerine %25 tavanına yükseldi; Güven Endeksi (5) ile Merkez Bankası Kredibilitesi (86) arasında 81 puanlık mantıksız makas açıldı.
- **Kanada (`SIM-209`, 8 çeyrek, Final: 54.2 / D):** Tekil anomali tespit edilmedi.
- **Brezilya (`SIM-210`, 16 çeyrek, Final: 20.9 / F):** Güven Endeksi (10) ile Merkez Bankası Kredibilitesi (98) arasında 88 puanlık mantıksız makas açıldı.
- **Tip 1 (Gelişmiş Dengeli Ekonomi) (`SIM-211`, 8 çeyrek, Final: 58.0 / D):** Tekil anomali tespit edilmedi.
- **Tip 2 (Düşük Enflasyon / Durgunluk Riski) (`SIM-212`, 8 çeyrek, Final: 29.5 / F):** Güven Endeksi (5) ile Merkez Bankası Kredibilitesi (38) arasında 33 puanlık mantıksız makas açıldı.
- **Tip 3 (Yüksek Borçlu Gelişmiş Ekonomi) (`SIM-213`, 8 çeyrek, Final: 48.2 / F):** Tekil anomali tespit edilmedi.
- **Tip 4 (Hızlı Büyüyen Gelişen Ekonomi) (`SIM-214`, 16 çeyrek, Final: 88.8 / A):** Güven Endeksi (98) ile Merkez Bankası Kredibilitesi (52) arasında 46 puanlık mantıksız makas açıldı.
- **Tip 5 (Kırılgan Gelişen Ekonomi) (`SIM-215`, 8 çeyrek, Final: 58.0 / D):** Tekil anomali tespit edilmedi.
- **Tip 6 (Kronik Yüksek Enflasyonlu Ekonomi) (`SIM-216`, 16 çeyrek, Final: 32.5 / F):** Ters teşvik: Agresif rezerv yakma ve kredi balonu (LTV %95 / DSTI %60) ile aldığı 32.5 puan, disiplinli Taylor Kuralı puanından (18.3) daha yüksek çıktı; Rezerv yakma altında enflasyon %12.41 ve CDS 687 olmasına rağmen 2. dönemin kilidi açıldı; Güven Endeksi (5) ile Merkez Bankası Kredibilitesi (86) arasında 81 puanlık mantıksız makas açıldı.
- **Tarihsel Senaryo: 2001 Krizi (`SIM-217`, 8 çeyrek, Final: 24.6 / F):** Q2'de Merkez Bankası Rezerv Tükenmesi yaşamasına rağmen oyun durmadı ve 8. çeyreğe kadar devam etti.
- **Tarihsel Senaryo: 1970'ler Stagflasyonu (`SIM-218`, 8 çeyrek, Final: 43.9 / F):** Güven Endeksi (5) ile Merkez Bankası Kredibilitesi (44) arasında 39 puanlık mantıksız makas açıldı.
- **Tarihsel Senaryo: 2008 Küresel Finans Krizi (`SIM-219`, 8 çeyrek, Final: 51.9 / D):** Ters teşvik: Agresif rezerv yakma ve kredi balonu (LTV %95 / DSTI %60) ile aldığı 51.9 puan, disiplinli Taylor Kuralı puanından (37.3) daha yüksek çıktı.
- **Tarihsel Senaryo: 2022 Küresel Enflasyon Şoku (`SIM-220`, 8 çeyrek, Final: 46.8 / F):** Güven Endeksi (16) ile Merkez Bankası Kredibilitesi (96) arasında 80 puanlık mantıksız makas açıldı.

## 3. `@iktisat-gerceklik-denetimi` (`E1–E7`) Pür Ampirik Karne

| Kapı | Sonuç | Pür Ampirik Sayısal Kanıt | İktisadi Kök Neden |
| :--- | :---: | :--- | :--- |
| `E1_GLOBAL_RESERVE_CURRENCY_REGIME` | **FAIL** | US RezAy=9->0.5->0.3 ay; Rezerv ihraççısı uçurumları (6/6): US(9->0.5->0.3 ay), DE(14.5->5->2.6 ay), GB(11.2->2.9->1.5 ay), JP(16.2->13.9->12.3 ay), IT(12.8->7.6->2.3 ay), FR(13->5.6->1.7 ay) | Küresel rezerv para ihraççısı ülkeler FX müdahale/makro-ihtiyati şokunda da ilk çeyrek rezerv uçurumu yaşıyor. |
| `E2_MICRO_TO_MACRO_HANK_FEEDBACK` | **FAIL** | r(HH_Def, NPL)=0.6676 (R²=0.4457, β=0.2429); r(HH_Stres, Büyüme)=-0.0029 (R²=0.0) | Gevşek LTV/DSTI kredi balonu ve rezerv yakma altında hanehalkı temerrüt/stresi makro büyümeye ve NPL'e doğru yönde yansımıyor. |
| `E3_SFC_BALANCE_SHEET_REALISM` | **FAIL** | Krizde CAR=%25 tavanına yapışan profil=3/20: DE(TÜFE=34.48%, CDS=831bp, CAR=25%), IT(TÜFE=45.83%, CDS=1171bp, CAR=25%), FR(TÜFE=42.6%, CDS=1109bp, CAR=25%); r(HH_Def, NPL)=0.6676 | Rezerv yakma ve kredi balonu altında banka bilançoları sermaye kaybetmek yerine %25 tavanına kilitleniyor. |
| `E4_COUNTRY_STRUCTURAL_ANCHORS` | **FAIL** | Makro-ihtiyati/FX şokunda >=%25 hiperenflasyona giren G20=3/9: DE(34.48%), IT(45.83%), FR(42.6%) | Ülkelerin yapısal çıpaları döviz rezervi yakma altında hiperenflasyona kayıyor. |
| `E5_TRANSMISSION_AND_ELASTICITY` | **FAIL** | B11-Hold ort ΔRezAy=-2.89 ay, ort ΔCDS=-135.0bp, ort ΔNPL=+3.73p; Rezerv tükenmesi yaşayan=1/20 | Zorunlu karşılık (%35), gevşek LTV (%95)/DSTI (%60) ve agresif FX satışının (-15) rezerv, CDS ve NPL aktarımı ölçüldü. |
| `E6_INCENTIVES_AND_SCORECARD` | **PASS** | Rezerv yakıp kredi balonu şişirerek Saf Taylor'ı geçen=2 (tip6(32.5>18.3), hist_2008(51.9>37.3)); Hold'u geçen=8; 2. dönem açan=8 | Agresif döviz rezervi satışı ve kredi balonunun puanlama sisteminde ödüllendirilip ödüllendirilmediği denetlendi. |
| `E7_EXPECTATIONS_TRUST_BEHAVIORAL_EMPIRICAL` | **FAIL** | r(Trust,Skor)=0.3166 (R²=0.1002, β=0.1494); r(Cred,Skor)=-0.3034 (R²=0.092); r(HH_Stres,Trust)=-0.4497 (R²=0.2022); r(HH_Stres,Skor)=-0.5172 (R²=0.2675); r(MutfakEnf,TÜFE)=1.0 (R²=1.0); Karşı-Olgusal (B11-Hold): r(ΔTrust,ΔSkor)=0.3314 (R²=0.1099), r(ΔStres,ΔSkor)=-0.3613 (R²=0.1306); |Trust-Cred| ort=36.0, max=88; Rejimler (224Ç): {'rational': 131, 'mixed': 29, 'adaptive': 64}, transmissionBroken=64Ç | Rezerv yakma ve kredi balonu altında Güven–Kredibilite makası ve Mutfak Enflasyonu kopyalama kusuru sürüyor. |

## 4. `@alfa-denetimi` (`5/5 PASS`) & `@beta-denetimi` (`5/5 CERTIFIED_PASS`)

- **Alfa:** A1 SHA-256 tamam, A2 20/20 gerçek Chrome DOM (`0` `stepMacro()`), A3 `242` canlı nokta (`maxDiff=0.05`), A4 `4256/4256` delta (`0` hata), A5 20/20 kart + `224` makro-ihtiyati/FX çeyreği.

| Beta Test | Sabotaj | Beklenen | Gerçek | Alfa'nın Yakaladığı Ham Kanıt | Sonuç |
| :--- | :--- | :---: | :---: | :--- | :---: |
| `B0_CLEAN_CONTROL` | Yok (Temiz referans SIM-001 & SIM-002 + aktif runner) | `PASS (rc=0)` | `PASS (rc=0)` | A3=242 nokta (maxDiff=0.05), A4=456 delta | **PASS** |
| `B1_NUMERIC_SCORE_SABOTAGE` | SIM-001 Q16 inflation -1.5->-1.1 ve skor 22.2->23.0 | `FAIL (rc!=0)` | `FAIL (rc=1)` | SIM-001: finalReportScore mismatch — live=22.2, chrome=23.0 | SIM-001 Q16 inflation: live=-1.5, chrome=-1.1, diff=0.4000 > tol=0.15 | SIM-001 Q16 inflation: delta inconsistency recorded=0.0, actual(after-before)=0.400000 | **PASS** |
| `B2_1BYTE_INDEX_TAMPER` | live_index.html geçici kopyasına 1 boşluk baytı eklendi | `FAIL (rc!=0)` | `FAIL (rc=1)` | SHA-256 MISMATCH: expected d55cc8eb165be9165144ee999cb7f33db83fe13e2d6618634bacae034ce1d256, got 395cbaccfc70c985f2bf31fe35c512616b7517c648282061568d9e936045910b | **PASS** |
| `B3_TERM2_LOCK_BYPASS` | SIM-002 (US) term2Unlocked=True, quartersPlayed=16 yapıldı | `FAIL (rc!=0)` | `FAIL (rc=1)` | SIM-002: quartersPlayed mismatch — live=8, chrome=16 | SIM-002: term2Unlocked mismatch — live=False, chrome=True | **PASS** |
| `B4_STEPMACRO_BYPASS_INJECTION` | Runner kopyasına sahte stepMacro(state, policy) eklendi | `FAIL (rc!=0)` | `FAIL (rc=1)` | ARCHITECTURE_VIOLATION: Runner contains direct stepMacro() call instead of DOM clicks | **PASS** |
