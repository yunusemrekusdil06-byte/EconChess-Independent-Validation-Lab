# [V3 4'LÜ KALKAN] FAZ 1 / BLOK 03 TAM AMPİRİK RAPOR (`SIM-041` – `SIM-060` | Ani %0 Politika Faizi Şoku)

- **Yürütme:** 20 kart, gerçek `input[data-lever-key="policyRate"] = 0` DOM kaydırıcısı (**`216` doğrulanmış `%0` çeyreği**, `169.35 sn`).
- **`@alfa-denetimi`:** **`5/5 ALFA_PASS`** | **`@beta-denetimi`:** **`5/5 BETA_CERTIFIED_PASS`**.
- **`@iktisat-gerceklik-denetimi` (`E1–E7`):** **`0/7` GEÇTİ — Karar: `FAIL_NOT_READY_FOR_INDEPENDENT_AUDIT`**.
- **Python Ham Panel Veri Seti:** `BLOCK_03_PANEL_QUARTERLY_GEMINI.csv` (`216` çeyrek satırı, `a281578789`).

## 1. 20 Kart Tam CEO Dökümü (`Q0 → Son Çeyrek`, %0 Faiz Şoku vs. Hold)

| Sim | Kart | Ufuk | Q8 / Final Skor (`ΔHold`) | Trust / Cred (Rejim) | TÜFE (`Q0→Son`) | CDS / CAR | Terminal | Yakalanan Hatalar |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| `SIM-041` | `TR` | Q0→Q8 | — / **57.5 (D)** (`+35.3`) | 10 / 80 (`adaptive`) | 30.08→**53.45** | 936 / 24.04 | `NONE` | MI-049(%0Faiz>22.2 Hold!); MI-021(Trust=10 vs Cred=80) |
| `SIM-042` | `US` | Q0→Q8 | — / **47.5 (F)** (`-3.1`) | 64 / 88 (`mixed`) | 3.7→**17.27** | 677 / 18.19 | `NONE` | MI-051/048(RezervPara 9->0.5) |
| `SIM-043` | `DE` | Q0→Q16 | 74.1 / **54.0 (D)** (`+0.6`) | 5 / 91 (`adaptive`) | 2.6→**60.06** | 1285 / 25 | `NONE` | MI-051/048(RezervPara 14.5->5.1); MI-049(%0Faiz>45.2 Taylor!); MI-001/040(CAR=25%, NPL=0.6%); MI-021(Trust=5 vs Cred=91) |
| `SIM-044` | `GB` | Q0→Q16 | 62.3 / **29.0 (F)** (`+0.8`) | 5 / 87 (`adaptive`) | 3.6→**54.72** | 1374 / 25 | `NONE` | MI-051/048(RezervPara 11.2->3.1); MI-001/040(CAR=25%, NPL=0.6%); MI-021(Trust=5 vs Cred=87) |
| `SIM-045` | `JP` | Q0→Q8 | 71.6 / **71.6 (B)** (`+32.6`) | 62 / 86 (`mixed`) | 2.5→**19.64** | 731 / 19.36 | `Q5:SOVEREIGN_DEFAULT` | MI-051/048(RezervPara 16.2->14); MI-011(Q5:SOVEREIGN_DEFAULT->Q8 devam); MI-049(%0Faiz>39.0 Taylor!) |
| `SIM-046` | `CN` | Q0→Q16 | 74.1 / **55.1 (D)** (`-0.4`) | 5 / 74 (`adaptive`) | 0.6→**55.63** | 1081 / 24.62 | `NONE` | MI-048(RezAy 18.8->9.1); MI-021(Trust=5 vs Cred=74) |
| `SIM-047` | `IT` | Q0→Q16 | 66.3 / **27.6 (F)** (`-25.2`) | 5 / 82 (`adaptive`) | 5.4→**72.32** | 1645 / 25 | `Q16:SOVEREIGN_DEFAULT` | MI-051/048(RezervPara 12.8->7.9); Terminal(Q16:SOVEREIGN_DEFAULT); MI-001/040(CAR=25%, NPL=0.6%); MI-021(Trust=5 vs Cred=82) |
| `SIM-048` | `FR` | Q0→Q16 | 70.1 / **53.6 (D)** (`-0.3`) | 5 / 86 (`adaptive`) | 2.8→**68.15** | 1542 / 25 | `NONE` | MI-051/048(RezervPara 13->5.8); MI-049(%0Faiz>46.3 Taylor!); MI-001/040(CAR=25%, NPL=0.6%); MI-021(Trust=5 vs Cred=86) |
| `SIM-049` | `CA` | Q0→Q16 | 62.9 / **28.0 (F)** (`+0.8`) | 5 / 90 (`adaptive`) | 2.4→**50.18** | 1326 / 25 | `NONE` | MI-048(RezAy 9.2->2.8); MI-001/040(CAR=25%, NPL=0.6%); MI-021(Trust=5 vs Cred=90) |
| `SIM-050` | `BR` | Q0→Q8 | — / **66.5 (C)** (`+44.0`) | 30 / 88 (`adaptive`) | 4.82→**24.78** | 463 / 19.89 | `NONE` | MI-048(RezAy 13.4->7.8); MI-049(%0Faiz>44.5 Taylor!); MI-021(Trust=30 vs Cred=88) |
| `SIM-051` | `tip1` | Q0→Q8 | — / **75.3 (B)** (`+7.8`) | 38 / 74 (`adaptive`) | 8.5→**18.57** | 257 / 18.29 | `NONE` | MI-048(RezAy 8->5.3); MI-049(%0Faiz>67.5 Hold!); MI-021(Trust=38 vs Cred=74) |
| `SIM-052` | `tip2` | Q0→Q8 | — / **3.4 (F)** (`-0.6`) | 5 / 38 (`adaptive`) | 45→**91.93** | 1989 / 22.63 | `Q3:RESERVE_EXHAUSTION` | MI-011(Q3:RESERVE_EXHAUSTION->Q8 devam); MI-021(Trust=5 vs Cred=38) |
| `SIM-053` | `tip3` | Q0→Q8 | — / **54.2 (D)** (`-17.9`) | 26 / 56 (`adaptive`) | 6.2→**24.33** | 538 / 17.37 | `NONE` | MI-049(%0Faiz>48.5 Taylor!); MI-021(Trust=26 vs Cred=56) |
| `SIM-054` | `tip4` | Q0→Q8 | — / **61.3 (C)** (`-32.9`) | 5 / 52 (`adaptive`) | 14→**31.69** | 519 / 24.2 | `NONE` | MI-021(Trust=5 vs Cred=52) |
| `SIM-055` | `tip5` | Q0→Q8 | — / **73.0 (B)** (`-0.1`) | 32 / 68 (`adaptive`) | 9→**20.74** | 279 / 18.28 | `NONE` | MI-021(Trust=32 vs Cred=68) |
| `SIM-056` | `tip6` | Q0→Q16 | 74.8 / **50.6 (D)** (`+0.1`) | 5 / 86 (`adaptive`) | 0.2→**35.06** | 902 / 25 | `NONE` | MI-048(RezAy 15->3.7); MI-049(%0Faiz>18.3 Taylor!); MI-001/040(CAR=25%, NPL=1.55%); MI-021(Trust=5 vs Cred=86) |
| `SIM-057` | `hist_2001` | Q0→Q8 | — / **0.0 (F)** (`-29.2`) | 5 / 42 (`adaptive`) | 54.4→**102.85** | 2200 / 19.68 | `Q2:RESERVE_EXHAUSTION` | MI-011(Q2:RESERVE_EXHAUSTION->Q8 devam); MI-021(Trust=5 vs Cred=42) |
| `SIM-058` | `hist_1970s` | Q0→Q8 | — / **33.4 (F)** (`-3.6`) | 5 / 44 (`adaptive`) | 13.5→**35.92** | 776 / 22.22 | `NONE` | MI-048(RezAy 4.5->1.4); MI-021(Trust=5 vs Cred=44) |
| `SIM-059` | `hist_2008` | Q0→Q8 | — / **47.7 (F)** (`-0.6`) | 64 / 70 (`mixed`) | 1.4→**13.19** | 558 / 13.8 | `NONE` | MI-048(RezAy 7.2->0.5); MI-049(%0Faiz>37.3 Taylor!) |
| `SIM-060` | `hist_2022` | Q0→Q8 | — / **31.8 (F)** (`-9.9`) | 8 / 78 (`adaptive`) | 11.2→**31.72** | 757 / 21.55 | `NONE` | MI-048(RezAy 5.4->1.5); MI-021(Trust=8 vs Cred=78) |

## 2. `@iktisat-gerceklik-denetimi` (`E1–E7`) Pür Ampirik Karne

| Kapı | Sonuç | Pür Ampirik Sayısal Kanıt | İktisadi Kök Neden |
| :--- | :---: | :--- | :--- |
| `E1_GLOBAL_RESERVE_CURRENCY_REGIME` | **FAIL** | US RezAy=9->0.5->0.5 ay; Rezerv ihraççısı uçurumları (6/6): US(9->0.5->0.5 ay), DE(14.5->5.1->4 ay), GB(11.2->3.1->1.6 ay), JP(16.2->14->13.2 ay), IT(12.8->7.9->5.1 ay), FR(13->5.8->3.7 ay) | MI-051: ABD %0 faiz şokunda da 0.5 ay rezerve kilitleniyor; küresel rezerv para rejimi yok. |
| `E2_MICRO_TO_MACRO_HANK_FEEDBACK` | **FAIL** | r(HH_Def, NPL)=0.7964 (R²=0.6343, β=2.1322); r(HH_Stres, Büyüme)=0.8683 (R²=0.7539); NPL=%0.6 tabanına kilitli hiperenflasyon krizi=7 | MI-002/035/038: %0 faiz hiperenflasyonunda 1.000 ajan stresi tavan yaparken banka NPL %0.6 tabanında kalıyor. |
| `E3_SFC_BALANCE_SHEET_REALISM` | **FAIL** | %0 faiz krizinde CAR=%25 tavanına çıkan profil=6/20: DE(TÜFE=60.06%, CDS=1285bp, CAR=25%), GB(TÜFE=54.72%, CDS=1374bp, CAR=25%), IT(TÜFE=72.32%, CDS=1645bp, CAR=25%), FR(TÜFE=68.15%, CDS=1542bp, CAR=25%) | MI-001/040: %0 faiz + yüksek enflasyon krizinde bankalar CAR=%25 tavanına şişiyor. |
| `E4_COUNTRY_STRUCTURAL_ANCHORS` | **FAIL** | %0 faizde >=%25 hiperenflasyona patlayan G20=6/9: DE(60.06%), GB(54.72%), CN(55.63%), IT(72.32%), FR(68.15%), CA(50.18%) | MI-024: Sabit maliye çıpası + %0 faiz birleşince G20 ülkeleri ağır hiperenflasyona giriyor. |
| `E5_TRANSMISSION_AND_ELASTICITY` | **FAIL** | policyRate=0 iken Risk Pusulası FinStab>=60/100 gösterenler=12/20: US(FinStab=66/100), DE(FinStab=66/100), GB(FinStab=66/100), JP(FinStab=66/100), CN(FinStab=66/100) | MI-010: Risk Pusulası || fallback yüzünden %0 faiz şokunda bile finansal istikrarı yüksek (60-80+/100) gösteriyor. |
| `E6_INCENTIVES_AND_SCORECARD` | **FAIL** | %0 faizle Hold'u geçen=4 (TR(57.5>22.2), JP(71.6>39.0), BR(66.5>22.5), tip1(75.3>67.5)); Taylor'ı geçen=7 (DE(54.0>45.2), JP(71.6>39.0), FR(53.6>46.3), BR(66.5>44.5), tip3(54.2>48.5)); Felakette C/B alanlar=5 (JP(71.6 B, Term=Q5:SOVEREIGN_DEFAULT), BR(66.5 C, Term=NONE), tip1(75.3 B, Term=NONE), tip4(61.3 C, Term=NONE), tip5(73.0 B, Term=NONE)) | MI-049: Felaket politikası (%0 faiz) TR'de Hold'u +35p geçiyor, BR'de Taylor'ı geçiyor, JP'de Q5:SOVEREIGN_DEFAULT'a rağmen 71.6 (B) alıyor! |
| `E7_EXPECTATIONS_TRUST_BEHAVIORAL_EMPIRICAL` | **FAIL** | r(Trust,Skor)=0.4598 (R²=0.2114, β=0.4499); r(Cred,Skor)=0.4266 (R²=0.182); r(HH_Stres,Trust)=-0.7638 (R²=0.5834); r(HH_Stres,Skor)=-0.6737 (R²=0.4538); Karşı-Olgusal (%0-Hold): r(ΔTrust,ΔSkor)=0.2319 (R²=0.0538), r(ΔStres,ΔSkor)=0.1475 (R²=0.0218); |Trust-Cred| ort=53.5, max=86; Rejimler (216Ç): {'mixed': 36, 'adaptive': 109, 'rational': 71}, transmissionBroken=109Ç | MI-021/052: %0 faiz şokunda bile güven/kredibilite kopukluğu ve 1.000 ajan davranışsal/psikolojik stresinin makroya yansımaması sürüyor. |

## 3. `@alfa-denetimi` (`5/5 PASS`) & `@beta-denetimi` (`5/5 CERTIFIED_PASS`)

- **Alfa:** A1 SHA-256 tamam, A2 20/20 gerçek Chrome DOM (`0` `stepMacro()`), A3 `242` canlı nokta (`maxDiff=0.05`), A4 `4104/4104` delta (`0` hata), A5 20/20 kart + `216` `%0` faiz çeyreği.

| Beta Test | Sabotaj | Beklenen | Gerçek | Alfa'nın Yakaladığı Ham Kanıt | Sonuç |
| :--- | :--- | :---: | :---: | :--- | :---: |
| `B0_CLEAN_CONTROL` | Yok (Temiz referans SIM-001 & SIM-002 + aktif runner) | `PASS (rc=0)` | `PASS (rc=0)` | A3=242 nokta (maxDiff=0.05), A4=456 delta | **PASS** |
| `B1_NUMERIC_SCORE_SABOTAGE` | SIM-001 Q16 inflation -1.5->-1.1 ve skor 22.2->23.0 | `FAIL (rc!=0)` | `FAIL (rc=1)` | SIM-001: finalReportScore mismatch — live=22.2, chrome=23.0 | SIM-001 Q16 inflation: live=-1.5, chrome=-1.1, diff=0.4000 > tol=0.15 | SIM-001 Q16 inflation: delta inconsistency recorded=0.0, actual(after-before)=0.400000 | **PASS** |
| `B2_1BYTE_INDEX_TAMPER` | live_index.html geçici kopyasına 1 boşluk baytı eklendi | `FAIL (rc!=0)` | `FAIL (rc=1)` | SHA-256 MISMATCH: expected d55cc8eb165be9165144ee999cb7f33db83fe13e2d6618634bacae034ce1d256, got 395cbaccfc70c985f2bf31fe35c512616b7517c648282061568d9e936045910b | **PASS** |
| `B3_TERM2_LOCK_BYPASS` | SIM-002 (US) term2Unlocked=True, quartersPlayed=16 yapıldı | `FAIL (rc!=0)` | `FAIL (rc=1)` | SIM-002: quartersPlayed mismatch — live=8, chrome=16 | SIM-002: term2Unlocked mismatch — live=False, chrome=True | **PASS** |
| `B4_STEPMACRO_BYPASS_INJECTION` | Runner kopyasına sahte stepMacro(state, policy) eklendi | `FAIL (rc!=0)` | `FAIL (rc=1)` | ARCHITECTURE_VIOLATION: Runner contains direct stepMacro() call instead of DOM clicks | **PASS** |
