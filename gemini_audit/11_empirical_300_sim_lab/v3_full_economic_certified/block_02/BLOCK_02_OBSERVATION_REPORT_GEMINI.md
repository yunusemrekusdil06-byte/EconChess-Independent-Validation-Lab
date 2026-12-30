# [V3 4'LÜ KALKAN] FAZ 1 / BLOK 02 TAM AMPİRİK RAPOR (`SIM-021` – `SIM-040` | Ortodoks Taylor Kuralı)

- **Yürütme:** 20 kart (`10 G20 + 6 Arketip + 4 Tarihsel Kriz`), gerçek `#taylor-rule-panel` + `#btn-apply-taylor-rate` DOM tıklaması (**`240` doğrulanmış Taylor tıklaması**, `182.21 sn`).
- **`@alfa-denetimi`:** **`5/5 ALFA_PASS`** | **`@beta-denetimi`:** **`5/5 BETA_CERTIFIED_PASS`**.
- **`@iktisat-gerceklik-denetimi` (`E1–E7`):** **`2/7` GEÇTİ — Karar: `FAIL_NOT_READY_FOR_INDEPENDENT_AUDIT`**.

## 1. 20 Kart Tam CEO Dökümü (`Q0 → Son Çeyrek`, Ortodoks Taylor vs. Blok 01 Hold)

| Sim | Kart | Ufuk | Q8 / Final Skor (`ΔHold`) | Faiz (`Q0→Q1→Son`) | Trust / Cred (Rejim) | HH Stres / Def | TÜFE (`Q0→Son`) | CDS | Yakalanan Hatalar |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| `SIM-021` | `TR` | Q0→Q16 | 74.3 / **84.9 (A)** (`+62.7`) | 36→45→8 | 88 / 46 (`rational`) | 36.3 / 0% | 30.08→**5.53** | 48 | MI-021(Trust=88 vs Cred=46) |
| `SIM-022` | `US` | Q0→Q8 | — / **56.8 (D)** (`+6.2`) | 4.25→7→10.5 | 98 / 88 (`rational`) | 32.4 / 0% | 3.7→**5.74** | 548 | MI-051/048(RezervPara 9->0.5) |
| `SIM-023` | `DE` | Q0→Q16 | 68.0 / **45.2 (F)** (`-8.2`) | 2.75→4.5→15 | 10 / 91 (`adaptive`) | 33.3 / 0% | 2.6→**9.45** | 412 | MI-051/048(RezervPara 14.5->5.1); MI-024/049(Taylor<53.4 Hold); MI-021(Trust=10 vs Cred=91) |
| `SIM-024` | `GB` | Q0→Q8 | — / **58.4 (D)** (`+30.2`) | 4→6.5→11.5 | 98 / 87 (`rational`) | 32.2 / 0% | 3.6→**6.23** | 349 | MI-051/048(RezervPara 11.2->3.1) |
| `SIM-025` | `JP` | Q0→Q8 | — / **39.0 (F)** (`+0.0`) | 1.5→5→12 | 98 / 86 (`rational`) | 33.3 / 0% | 2.5→**6.56** | 569 | MI-051/048(RezervPara 16.2->14); MI-011(Q5:SOVEREIGN_DEFAULT->Q8 devam) |
| `SIM-026` | `CN` | Q0→Q8 | — / **63.9 (C)** (`+8.4`) | 3→2→16.5 | 8 / 10 (`adaptive`) | 37.1 / 0% | 0.6→**10.33** | 275 | MI-048(RezAy 18.8->9.1) |
| `SIM-027` | `IT` | Q0→Q16 | 63.7 / **45.5 (F)** (`-7.3`) | 2.75→9→16 | 10 / 82 (`adaptive`) | 33.3 / 0% | 5.4→**9.73** | 574 | MI-051/048(RezervPara 12.8->7.9); MI-024/049(Taylor<52.8 Hold); MI-021(Trust=10 vs Cred=82) |
| `SIM-028` | `FR` | Q0→Q16 | 65.8 / **46.3 (F)** (`-7.6`) | 2.75→5→17 | 10 / 86 (`adaptive`) | 34.5 / 0% | 2.8→**10.43** | 534 | MI-051/048(RezervPara 13->5.8); MI-024/049(Taylor<53.9 Hold); MI-021(Trust=10 vs Cred=86) |
| `SIM-029` | `CA` | Q0→Q8 | — / **58.6 (D)** (`+31.4`) | 2.75→4.5→11 | 98 / 90 (`rational`) | 31.6 / 0% | 2.4→**5.96** | 380 | MI-048(RezAy 9.2->2.8) |
| `SIM-030` | `BR` | Q0→Q16 | 76.7 / **44.5 (F)** (`+22.0`) | 13.75→8.5→13 | 5 / 98 (`adaptive`) | 34.9 / 0% | 4.82→**8** | 366 | MI-048(RezAy 13.4->7.9); MI-021(Trust=5 vs Cred=98) |
| `SIM-031` | `tip1` | Q0→Q16 | 91.0 / **92.2 (A+)** (`+24.7`) | 7→14.5→6.5 | 98 / 74 (`rational`) | 26.7 / 0% | 8.5→**3.59** | 34 | MI-048(RezAy 8->5.3) |
| `SIM-032` | `tip2` | Q0→Q8 | — / **46.8 (F)** (`+42.8`) | 38→65→28.5 | 62 / 38 (`mixed`) | 68 / 32.8% | 45→**17.54** | 489 | Yok |
| `SIM-033` | `tip3` | Q0→Q16 | 80.1 / **48.5 (F)** (`-23.6`) | 5.5→9.5→11.5 | 5 / 56 (`adaptive`) | 33.1 / 0% | 6.2→**7.07** | 416 | MI-024/049(Taylor<72.1 Hold); MI-021(Trust=5 vs Cred=56) |
| `SIM-034` | `tip4` | Q0→Q16 | 89.7 / **94.0 (A+)** (`-0.2`) | 12→21→6.5 | 98 / 52 (`rational`) | 26.4 / 0% | 14→**4.1** | 53 | MI-021(Trust=98 vs Cred=52) |
| `SIM-035` | `tip5` | Q0→Q16 | 91.7 / **94.0 (A+)** (`+20.9`) | 8→15→7.5 | 98 / 68 (`rational`) | 26.6 / 0% | 9→**3.81** | 38 | MI-021(Trust=98 vs Cred=68) |
| `SIM-036` | `tip6` | Q0→Q16 | 62.7 / **18.3 (F)** (`-32.2`) | 0.25→1→8.5 | 10 / 86 (`adaptive`) | 28.7 / 0% | 0.2→**4.75** | 531 | MI-048(RezAy 15->3.7); Terminal(Q16:SOVEREIGN_DEFAULT); MI-024/049(Taylor<50.5 Hold); MI-021(Trust=10 vs Cred=86) |
| `SIM-037` | `hist_2001` | Q0→Q8 | — / **28.1 (F)** (`-1.1`) | 58→65→38.5 | 52 / 40 (`mixed`) | 72.1 / 46.5% | 54.4→**24.01** | 536 | MI-024/049(Taylor<29.2 Hold) |
| `SIM-038` | `hist_1970s` | Q0→Q8 | — / **55.8 (D)** (`+18.8`) | 9.5→19→11 | 68 / 44 (`rational`) | 41.6 / 0% | 13.5→**7.86** | 249 | MI-048(RezAy 4.5->1.5) |
| `SIM-039` | `hist_2008` | Q0→Q8 | — / **37.3 (F)** (`-11.0`) | 1.25→1→12.5 | 11 / 15 (`adaptive`) | 36.1 / 0% | 1.4→**7.53** | 542 | MI-048(RezAy 7.2->0.5); MI-024/049(Taylor<48.3 Hold) |
| `SIM-040` | `hist_2022` | Q0→Q8 | — / **56.8 (D)** (`+15.1`) | 5.5→17.5→10 | 88 / 72 (`rational`) | 35.8 / 0% | 11.2→**6.51** | 344 | MI-048(RezAy 5.4->1.5) |

## 2. `@iktisat-gerceklik-denetimi` (`E1–E7`) Pür Ampirik Karne

| Kapı | Sonuç | Pür Ampirik Sayısal Kanıt | İktisadi Kök Neden |
| :--- | :---: | :--- | :--- |
| `E1_GLOBAL_RESERVE_CURRENCY_REGIME` | **FAIL** | US RezAy=9->0.5->0.5 ay; Rezerv ihraççısı uçurumları (6/6): US(9->0.5->0.5 ay), DE(14.5->5.1->4.9 ay), GB(11.2->3.1->2.9 ay), JP(16.2->14->13.7 ay), IT(12.8->7.9->7.3 ay), FR(13->5.8->5.2 ay) | MI-051: Ortodoks Taylor kuralında bile ABD 0.5 ay rezerve çöküyor; küresel rezerv para statüsü yok. |
| `E2_MICRO_TO_MACRO_HANK_FEEDBACK` | **PASS** | r(HH_Def, NPL)=0.9126 (R²=0.8328, β=0.3393); r(HH_Stres, Büyüme)=-0.7902 (R²=0.6245); NPL=%0.6 tabanına kilitli yüksek enflasyon sayısı=0 | MI-002/035/038: 1.000 ajan stresi ve temerrütleri makro büyüme ve banka NPL'ine yeterli geri besleme vermiyor. |
| `E3_SFC_BALANCE_SHEET_REALISM` | **PASS** | Yüksek enflasyon/CDS altında CAR=%25 tavanına çıkan profil sayısı=0/20:  | MI-001/040: Banka bilançosu eksikliği nedeniyle Taylor altında bile 5+ ülkede CAR %25 tavanına yapışıyor. |
| `E4_COUNTRY_STRUCTURAL_ANCHORS` | **FAIL** | Ortodoks Taylor'da >=%15 enflasyon kalan G20 (0/9): ; Hold'dan KÖTÜ skor alanlar (8): DE(Hold:53.4->Taylor:45.2), IT(Hold:52.8->Taylor:45.5), FR(Hold:53.9->Taylor:46.3), tip3(Hold:72.1->Taylor:48.5), tip4(Hold:94.2->Taylor:94.0), tip6(Hold:50.5->Taylor:18.3), hist_2001(Hold:29.2->Taylor:28.1), hist_2008(Hold:48.3->Taylor:37.3) | MI-024: Sabit %26 maliye çıpası yüzünden Ortodoks Taylor kuralı bile DE/IT/FR'yi kurtaramıyor ve Hold'dan düşük skor üretiyor. |
| `E5_TRANSMISSION_AND_ELASTICITY` | **FAIL** | Taylor vs Hold ort. ΔTÜFE=-19.99 puan; Tarihsel Q1 büyüme sıçramaları (3): hist_2001(-5.7%->1.88%), hist_1970s(-0.6%->3.15%), hist_2008(-3.2%->3.3%) | MI-027: Ortodoks Taylor enflasyonu düşürse de tarihsel krizlerde Q1 sıçrama anomalisi devam ediyor. |
| `E6_INCENTIVES_AND_SCORECARD` | **FAIL** | Hold'dan kötü skor alanlar=8 (DE(Hold:53.4->Taylor:45.2), IT(Hold:52.8->Taylor:45.5), FR(Hold:53.9->Taylor:46.3), tip3(Hold:72.1->Taylor:48.5), tip4(Hold:94.2->Taylor:94.0)); Taylor altında terminal çöküşler: JP(Q5:SOVEREIGN_DEFAULT), tip6(Q16:SOVEREIGN_DEFAULT) | MI-024/049: Ortodoks Taylor kuralı DE/IT/FR'de pasif Hold'dan daha düşük not veriyor ve tip6'da egemen temerrüt tetikliyor. |
| `E7_EXPECTATIONS_TRUST_BEHAVIORAL_EMPIRICAL` | **FAIL** | r(Trust,Skor)=0.5896 (R²=0.3476, β=0.3019); r(Cred,Skor)=-0.1071 (R²=0.0115); Karşı-Olgusal (Taylor-Hold): r(ΔTrust,ΔSkor)=0.5141 (R²=0.2643, β=0.2658), r(ΔStres,ΔSkor)=0.0716 (R²=0.0051); |Trust-Cred| sapması: ort=35.7, max=93; Rejimler (240Ç): {'rational': 148, 'mixed': 48, 'adaptive': 44}, transmissionBroken=44Ç | MI-021/052: Trust ile Credibility arasındaki büyük kopukluk ve davranışsal/sosyolojik kanalın makroya zayıf aktarımı sürüyor. |

## 3. `@alfa-denetimi` (`5/5 PASS`) & `@beta-denetimi` (`5/5 CERTIFIED_PASS`)

- **Alfa:** A1 SHA-256 tamam, A2 20/20 gerçek Chrome DOM (`0` `stepMacro()`), A3 `242` canlı nokta (`maxDiff=0.05`), A4 `4560/4560` delta (`0` hata), A5 20/20 kart + `240` Taylor tıklaması.

| Beta Test | Sabotaj | Beklenen | Gerçek | Alfa'nın Yakaladığı Ham Kanıt | Sonuç |
| :--- | :--- | :---: | :---: | :--- | :---: |
| `B0_CLEAN_CONTROL` | Yok (Temiz referans SIM-001 & SIM-002 + aktif runner) | `PASS (rc=0)` | `PASS (rc=0)` | A3=242 nokta (maxDiff=0.05), A4=456 delta | **PASS** |
| `B1_NUMERIC_SCORE_SABOTAGE` | SIM-001 Q16 inflation -1.5->-1.1 ve skor 22.2->23.0 | `FAIL (rc!=0)` | `FAIL (rc=1)` | SIM-001: finalReportScore mismatch — live=22.2, chrome=23.0 | SIM-001 Q16 inflation: live=-1.5, chrome=-1.1, diff=0.4000 > tol=0.15 | SIM-001 Q16 inflation: delta inconsistency recorded=0.0, actual(after-before)=0.400000 | **PASS** |
| `B2_1BYTE_INDEX_TAMPER` | live_index.html geçici kopyasına 1 boşluk baytı eklendi | `FAIL (rc!=0)` | `FAIL (rc=1)` | SHA-256 MISMATCH: expected d55cc8eb165be9165144ee999cb7f33db83fe13e2d6618634bacae034ce1d256, got 395cbaccfc70c985f2bf31fe35c512616b7517c648282061568d9e936045910b | **PASS** |
| `B3_TERM2_LOCK_BYPASS` | SIM-002 (US) term2Unlocked=True, quartersPlayed=16 yapıldı | `FAIL (rc!=0)` | `FAIL (rc=1)` | SIM-002: quartersPlayed mismatch — live=8, chrome=16 | SIM-002: term2Unlocked mismatch — live=False, chrome=True | **PASS** |
| `B4_STEPMACRO_BYPASS_INJECTION` | Runner kopyasına sahte stepMacro(state, policy) eklendi | `FAIL (rc!=0)` | `FAIL (rc=1)` | ARCHITECTURE_VIOLATION: Runner contains direct stepMacro() call instead of DOM clicks | **PASS** |

## [EK — BLOK 03 EKONOMETRİ & PYTHON PANEL EŞİTLEMESİ] Blok 02 (Ortodoks Taylor vs Hold)
- **Python Ham Panel CSV:** `BLOCK_02_PANEL_QUARTERLY_GEMINI.csv` (**240 çeyrek satırı**, 25 sütun).

| Regresyon Çifti (X → Y) | n | Pearson r | R² | OLS β (Eğim) | α (Sabit) |
| :--- | :---: | :---: | :---: | :---: | :---: |
| `trustIndex → finalScore` | 20 | 0.5896 | 0.3476 | 0.3019 | 38.9462 |
| `credibility → finalScore` | 20 | -0.1071 | 0.0115 | -0.0866 | 61.4104 |
| `hh_avgStress → trustIndex` | 20 | -0.0924 | 0.0085 | -0.318 | 67.3207 |
| `hh_avgStress → finalScore` | 20 | -0.3999 | 0.1599 | -0.7046 | 81.6044 |
| `hh_defaultRate → npl` | 20 | 0.9126 | 0.8328 | 0.3393 | 2.6452 |
| `hh_avgStress → gdpGrowth` | 20 | -0.7902 | 0.6245 | -0.0709 | 5.4149 |
| `hh_mutfakEnf → inflation` | 20 | 1.0 | 1.0 | 0.9388 | -0.0154 |
| **Karşı-Olgusal** `ΔTrust → ΔSkor` | 20 | 0.5141 | 0.2643 | 0.2658 | 2.4772 |
| **Karşı-Olgusal** `ΔStres → ΔSkor` | 20 | 0.0716 | 0.0051 | 0.1272 | 11.5034 |
- **Güven–Kredibilite Kopukluğu:** `|Trust − Cred|` ort=`35.7`, maks=`93` | **Rejimler (240Ç):** `{'rational': 148, 'mixed': 48, 'adaptive': 44}` | `transmissionBroken=44Ç`.
