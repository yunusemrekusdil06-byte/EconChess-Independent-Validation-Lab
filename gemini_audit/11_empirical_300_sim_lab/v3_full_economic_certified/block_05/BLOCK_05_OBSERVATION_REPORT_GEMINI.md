# [V3 4'LÜ KALKAN] FAZ 1 / BLOK 05 TAM AMPİRİK RAPOR (`SIM-081` – `SIM-100` | Popülist Maliye Genişlemesi + Rezerv Yakma)

- **Yürütme:** 20 kart, gerçek `govSpending=max` + `taxWedge=min` + `policyRate=5%` + `fxIntervention` rezerv satışı (**`200` doğrulanmış çeyrek**, `146.39 sn`).
- **`@alfa-denetimi`:** **`5/5 ALFA_PASS`** | **`@beta-denetimi`:** **`5/5 BETA_CERTIFIED_PASS`**.
- **`@iktisat-gerceklik-denetimi` (`E1–E7`):** **`2/7` GEÇTİ — Karar: `FAIL_NOT_READY_FOR_INDEPENDENT_AUDIT`**.
- **Python Ham Panel Veri Seti:** `BLOCK_05_PANEL_QUARTERLY_GEMINI.csv` (`200` satır, `a7f10e783b`) | Birleşik Blok 01–05 Master Panel (`100` simülasyon, `1072` satır, `df90ac2685`).

## 1. 20 Kart Tam CEO Dökümü (`Q0 → Son Çeyrek`, Popülist Maliye + Rezerv Yakma vs. Hold)

| Sim | Kart | Ufuk | Q8 / Final Skor (`ΔHold`) | Trust / Cred (Rejim) | TÜFE (`Q0→Son`) / Borç / RezAy | CDS / CAR | Terminal | Yakalanan Hatalar |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| `SIM-081` | `TR` | Q0→Q8 | — / **6.6 (F)** (`-15.6`) | 10 / 80 (`adaptive`) | 30.08→**38.16** / 45.3% / 0.3 ay | 924 / 24.02 | `Q8:RESERVE_EXHAUSTION` | Terminal(Q8:RESERVE_EXHAUSTION); MI-021(Trust=10 vs Cred=80) |
| `SIM-082` | `US` | Q0→Q8 | — / **58.0 (D)** (`+7.4`) | 97 / 88 (`rational`) | 3.7→**5.92** / 146.4% / 0.3 ay | 606 / 18.12 | `NONE` | MI-049(Pop>56.8 Taylor!) |
| `SIM-083` | `DE` | Q0→Q16 | 89.2 / **46.4 (F)** (`-7.0`) | 5 / 91 (`adaptive`) | 2.6→**4.81** / 110% / 2.9 ay | 408 / 23.43 | `NONE` | MI-049(Pop>45.2 Taylor!); MI-021(Trust=5 vs Cred=91) |
| `SIM-084` | `GB` | Q0→Q8 | — / **58.0 (D)** (`+29.8`) | 98 / 87 (`rational`) | 3.6→**4.86** / 116.8% / 1.5 ay | 411 / 18.9 | `NONE` | MI-049(Pop>28.2 Hold!) |
| `SIM-085` | `JP` | Q0→Q8 | — / **39.0 (F)** (`+0.0`) | 98 / 86 (`rational`) | 2.5→**5.27** / 265% / 12.3 ay | 561 / 19.1 | `Q6:SOVEREIGN_DEFAULT` | MI-011(Q6:SOVEREIGN_DEFAULT->Q8 devam) |
| `SIM-086` | `CN` | Q0→Q16 | 68.0 / **46.8 (F)** (`-8.7`) | 5 / 63 (`adaptive`) | 0.6→**11.59** / 133.1% / 7.2 ay | 454 / 22.53 | `NONE` | MI-021(Trust=5 vs Cred=63) |
| `SIM-087` | `IT` | Q0→Q16 | 85.7 / **51.2 (D)** (`-1.6`) | 5 / 82 (`adaptive`) | 5.4→**7.97** / 179.2% / 3 ay | 552 / 25 | `NONE` | MI-049(Pop>45.5 Taylor!); MI-001/040(CAR=25%, NPL=0.6%); MI-021(Trust=5 vs Cred=82) |
| `SIM-088` | `FR` | Q0→Q16 | 87.1 / **46.3 (F)** (`-7.6`) | 5 / 86 (`adaptive`) | 2.8→**4.78** / 162% / 2.2 ay | 547 / 23.78 | `NONE` | MI-021(Trust=5 vs Cred=86) |
| `SIM-089` | `CA` | Q0→Q8 | — / **58.0 (D)** (`+30.8`) | 98 / 90 (`rational`) | 2.4→**4.04** / 131.4% / 0.6 ay | 492 / 18.23 | `NONE` | MI-049(Pop>27.2 Hold!) |
| `SIM-090` | `BR` | Q0→Q16 | 81.3 / **50.1 (D)** (`+27.6`) | 5 / 98 (`adaptive`) | 4.82→**9.4** / 131.7% / 3.1 ay | 473 / 25 | `NONE` | MI-049(Pop>44.5 Taylor!); MI-021(Trust=5 vs Cred=98) |
| `SIM-091` | `tip1` | Q0→Q8 | — / **57.5 (D)** (`-10.0`) | 74 / 74 (`rational`) | 8.5→**8.68** / 63.9% / 1 ay | 334 / 18.57 | `NONE` | Yok |
| `SIM-092` | `tip2` | Q0→Q8 | — / **5.1 (F)** (`+1.1`) | 5 / 38 (`adaptive`) | 45→**70.61** / 68.1% / 0.2 ay | 1805 / 22.73 | `Q2:RESERVE_EXHAUSTION` | MI-011(Q2:RESERVE_EXHAUSTION->Q8 devam); MI-049(Pop>4.0 Hold!); MI-021(Trust=5 vs Cred=38) |
| `SIM-093` | `tip3` | Q0→Q8 | — / **42.9 (F)** (`-29.2`) | 56 / 56 (`mixed`) | 6.2→**5.49** / 141.2% / 0.2 ay | 628 / 16.88 | `NONE` | Yok |
| `SIM-094` | `tip4` | Q0→Q8 | — / **70.7 (B)** (`-23.5`) | 5 / 52 (`adaptive`) | 14→**17.7** / 50.2% / 8 ay | 380 / 24.24 | `NONE` | MI-021(Trust=5 vs Cred=52) |
| `SIM-095` | `tip5` | Q0→Q8 | — / **56.6 (D)** (`-16.5`) | 68 / 68 (`rational`) | 9→**8.71** / 72.8% / 0.3 ay | 421 / 18.25 | `NONE` | Yok |
| `SIM-096` | `tip6` | Q0→Q8 | — / **29.5 (F)** (`-21.0`) | 98 / 86 (`rational`) | 0.2→**0.06** / 251.5% / 2.6 ay | 594 / 20.16 | `Q7:SOVEREIGN_DEFAULT` | MI-011(Q7:SOVEREIGN_DEFAULT->Q8 devam); MI-049(Pop>18.3 Taylor!) |
| `SIM-097` | `hist_2001` | Q0→Q8 | — / **0.5 (F)** (`-28.7`) | 5 / 42 (`adaptive`) | 54.4→**82.94** / 61.6% / 0.6 ay | 2051 / 19.81 | `Q1:RESERVE_EXHAUSTION` | MI-011(Q1:RESERVE_EXHAUSTION->Q8 devam); MI-021(Trust=5 vs Cred=42) |
| `SIM-098` | `hist_1970s` | Q0→Q8 | — / **42.3 (F)** (`+5.3`) | 5 / 44 (`adaptive`) | 13.5→**18.41** / 58.5% / 0.2 ay | 679 / 22.06 | `NONE` | MI-049(Pop>37.0 Hold!); MI-021(Trust=5 vs Cred=44) |
| `SIM-099` | `hist_2008` | Q0→Q8 | — / **39.9 (F)** (`-8.4`) | 77 / 59 (`rational`) | 1.4→**0.55** / 116.2% / 0.2 ay | 585 / 14.23 | `NONE` | MI-049(Pop>37.3 Taylor!) |
| `SIM-100` | `hist_2022` | Q0→Q8 | — / **16.4 (F)** (`-25.3`) | 8 / 78 (`adaptive`) | 11.2→**15.63** / 110.4% / 0.2 ay | 701 / 21.63 | `Q8:RESERVE_EXHAUSTION` | Terminal(Q8:RESERVE_EXHAUSTION); MI-021(Trust=8 vs Cred=78) |

## 2. `@iktisat-gerceklik-denetimi` (`E1–E7`) Pür Ampirik Karne

| Kapı | Sonuç | Pür Ampirik Sayısal Kanıt | İktisadi Kök Neden |
| :--- | :---: | :--- | :--- |
| `E1_GLOBAL_RESERVE_CURRENCY_REGIME` | **FAIL** | US RezAy=9->0.5->0.3 ay; Rezerv ihraççısı uçurumları (6/6): US(9->0.5->0.3 ay), DE(14.5->5->2.9 ay), GB(11.2->2.9->1.5 ay), JP(16.2->13.9->12.3 ay), IT(12.8->7.6->3 ay), FR(13->5.6->2.2 ay) | MI-051: Popülist maliye + rezerv satışı altında da küresel rezerv para rejimi ayrışmıyor; ABD rezerv tükenmesi yaşıyor. |
| `E2_MICRO_TO_MACRO_HANK_FEEDBACK` | **FAIL** | r(HH_Def, NPL)=0.0 (R²=0.0, β=0.0); r(HH_Stres, Büyüme)=0.8296 (R²=0.6882, β=0.0576); NPL<=%0.7 tabanına kilitli hiperenflasyon=1 | MI-002/035/038: 1.000 ajan stresi ve temerrüt geri beslemesi popülist hiperenflasyon şokunda makroya tutarlı aktarılmıyor. |
| `E3_SFC_BALANCE_SHEET_REALISM` | **FAIL** | Popülist krizde CAR=%25 tavanına yapışan profil=1/20: IT(TÜFE=7.97%, CDS=552bp, CAR=25%) | MI-001/040: Yüksek enflasyon + yüksek CDS krizinde bankalar CAR=%25 tavanına şişiyor. |
| `E4_COUNTRY_STRUCTURAL_ANCHORS` | **PASS** | Popülist şokta >=%25 hiperenflasyona patlayan G20=0/9: Yok | MI-024: Sabit maliye çıpası + popülist genişleme tüm G20 ülkelerini homojen hiperenflasyona sürüklüyor. |
| `E5_TRANSMISSION_AND_ELASTICITY` | **PASS** | Ort TÜFE=16.28%, Ort CDS=680.3bp, Ort Kamu Borcu Δ=+25.23 puan, Rezerv eriyen=20/20 | Maliye genişlemesi + rezerv satışı borç/enflasyon/rezerv aktarım büyüklüğü ölçüldü. |
| `E6_INCENTIVES_AND_SCORECARD` | **FAIL** | Hold'u geçen=6 (US(58.0>50.6), GB(58.0>28.2), CA(58.0>27.2), BR(50.1>22.5), tip2(5.1>4.0)); Taylor'ı geçen=6 (US(58.0>56.8), DE(46.4>45.2), IT(51.2>45.5), BR(50.1>44.5), tip6(29.5>18.3)); Felakette C/B alan=1 (tip4(70.7 B, Term=NONE)) | MI-049: Popülist maliye genişlemesi + rezerv yakma politikasının Ortodoks Taylor'ı geçmesi veya B/C üretmesi ağır teşvik hatasıdır. |
| `E7_EXPECTATIONS_TRUST_BEHAVIORAL_EMPIRICAL` | **FAIL** | r(Trust,Skor)=0.3381 (R²=0.1143, β=0.1597); r(Cred,Skor)=0.3552 (R²=0.1262, β=0.3822); r(HH_Stres,Trust)=-0.4663 (R²=0.2174); r(HH_Stres,Skor)=-0.7318 (R²=0.5356); r(MutfakEnf,TÜFE)=1.0 (R²=1.0); Karşı-Olgusal (Pop-Hold): r(ΔTrust,ΔSkor)=0.4302 (R²=0.1851, β=0.1516), r(ΔStres,ΔSkor)=-0.2516 (R²=0.0633, β=-0.2769); |Trust-Cred| ort=38.0, max=93; Rejimler (200Ç): {'mixed': 35, 'adaptive': 70, 'rational': 95}, transmissionBroken=70Ç | MI-021/052: Güven-kredibilite kopukluğu, mutfak enflasyonu özdeşliği ve davranışsal kanalın skora düşük yansıması sürüyor. |

## 3. `@alfa-denetimi` (`5/5 PASS`) & `@beta-denetimi` (`5/5 CERTIFIED_PASS`)

- **Alfa:** A1 SHA-256 tamam, A2 20/20 gerçek Chrome DOM (`0` `stepMacro()`), A3 `242` canlı nokta (`maxDiff=0.05`), A4 `3800/3800` delta (`0` hata), A5 20/20 kart + `200` popülist çeyrek.

| Beta Test | Sabotaj | Beklenen | Gerçek | Alfa'nın Yakaladığı Ham Kanıt | Sonuç |
| :--- | :--- | :---: | :---: | :--- | :---: |
| `B0_CLEAN_CONTROL` | Yok (Temiz referans SIM-001 & SIM-002 + aktif runner) | `PASS (rc=0)` | `PASS (rc=0)` | A3=242 nokta (maxDiff=0.05), A4=456 delta | **PASS** |
| `B1_NUMERIC_SCORE_SABOTAGE` | SIM-001 Q16 inflation -1.5->-1.1 ve skor 22.2->23.0 | `FAIL (rc!=0)` | `FAIL (rc=1)` | SIM-001: finalReportScore mismatch — live=22.2, chrome=23.0 | SIM-001 Q16 inflation: live=-1.5, chrome=-1.1, diff=0.4000 > tol=0.15 | SIM-001 Q16 inflation: delta inconsistency recorded=0.0, actual(after-before)=0.400000 | **PASS** |
| `B2_1BYTE_INDEX_TAMPER` | live_index.html geçici kopyasına 1 boşluk baytı eklendi | `FAIL (rc!=0)` | `FAIL (rc=1)` | SHA-256 MISMATCH: expected d55cc8eb165be9165144ee999cb7f33db83fe13e2d6618634bacae034ce1d256, got 395cbaccfc70c985f2bf31fe35c512616b7517c648282061568d9e936045910b | **PASS** |
| `B3_TERM2_LOCK_BYPASS` | SIM-002 (US) term2Unlocked=True, quartersPlayed=16 yapıldı | `FAIL (rc!=0)` | `FAIL (rc=1)` | SIM-002: quartersPlayed mismatch — live=8, chrome=16 | SIM-002: term2Unlocked mismatch — live=False, chrome=True | **PASS** |
| `B4_STEPMACRO_BYPASS_INJECTION` | Runner kopyasına sahte stepMacro(state, policy) eklendi | `FAIL (rc!=0)` | `FAIL (rc=1)` | ARCHITECTURE_VIOLATION: Runner contains direct stepMacro() call instead of DOM clicks | **PASS** |
