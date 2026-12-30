# [V3 4'LÜ KALKAN] FAZ 1 / BLOK 01 TAM AMPİRİK RAPOR (`SIM-001` – `SIM-020` | Sabit Hold)

- **Yürütme:** 20 kart (`10 G20 + 6 Arketip + 4 Tarihsel Kriz`), gerçek `Chrome/156.0.8078.114` DOM tıklamaları (`162.51 sn`).
- **`@alfa-denetimi`:** **`ALFA_PASS` (`5/5`)** | **`@beta-denetimi`:** **`BETA_CERTIFIED_PASS` (`5/5`)**.
- **`@iktisat-gerceklik-denetimi` (`E1–E7`):** **`0/7` GEÇTİ — Karar: `FAIL_NOT_READY_FOR_INDEPENDENT_AUDIT`** (Motorun gerçek-dünya iktisat testlerinden geçemediği pür ampirik sayılarla kanıtlandı).

## 1. 20 Kart Tam CEO Dökümü (`Q0 → Son Çeyrek`, Makro + 1.000 Ajan + Güven)

| Sim | Kart | Ufuk | Q8 / Final Skor | Trust / Cred (Rejim) | HH Stres / Temerrüt | Rez.Ay (`Q0→Q1→Son`) | TÜFE (`Q0→Son`) | Yakalanan Hatalar |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| `SIM-001` | `TR` | Q0→Q16 | 66.9 / **22.2 (F)** | 98 / 98 (`rational`) | 50.5 / 17.4% | 5.1→5.4→8.6 | 30.08→**-1.5** | Yok |
| `SIM-002` | `US` | Q0→Q8 | — / **50.6 (D)** | 79 / 88 (`rational`) | 37.7 / 0% | 9→0.5→0.5 | 3.7→**12.83** | MI-047(Faiz 4.25->4.5); MI-051/048(RezervPara+Payda 9->0.5) |
| `SIM-003` | `DE` | Q0→Q16 | 74.8 / **53.4 (D)** | 5 / 91 (`adaptive`) | 67.4 / 0% | 14.5→5.1→4.1 | 2.6→**55.54** | MI-047(Faiz 2.75->3); MI-051/048(RezervPara+Payda 14.5->5.1); MI-024(G20 TÜFE 55.54%); MI-001/040(CAR=25%, NPL=0.6%) |
| `SIM-004` | `GB` | Q0→Q16 | 64.5 / **28.2 (F)** | 5 / 87 (`adaptive`) | 59.3 / 0% | 11.2→3.1→1.9 | 3.6→**45.22** | MI-051/048(RezervPara+Payda 11.2->3.1); MI-024(G20 TÜFE 45.22%); MI-001/040(CAR=25%, NPL=0.6%) |
| `SIM-005` | `JP` | Q0→Q8 | — / **39.0 (F)** | 62 / 86 (`mixed`) | 40.2 / 0% | 16.2→14→13.3 | 2.5→**18.89** | MI-051/048(RezervPara+Payda 16.2->14); MI-011(Q5:SOVEREIGN_DEFAULT->Q8 devam) |
| `SIM-006` | `CN` | Q0→Q16 | 78.2 / **55.5 (D)** | 5 / 74 (`adaptive`) | 57.4 / 0% | 18.8→9.1→7.7 | 0.6→**43.57** | MI-048(RezAy 18.8->9.1); MI-024(G20 TÜFE 43.57%) |
| `SIM-007` | `IT` | Q0→Q16 | 68.8 / **52.8 (D)** | 5 / 82 (`adaptive`) | 71.8 / 0% | 12.8→7.9→5.4 | 5.4→**66.38** | MI-047(Faiz 2.75->3); MI-051/048(RezervPara+Payda 12.8->7.9); MI-024(G20 TÜFE 66.38%); MI-001/040(CAR=25%, NPL=0.6%) |
| `SIM-008` | `FR` | Q0→Q16 | 71.9 / **53.9 (D)** | 5 / 86 (`adaptive`) | 70.3 / 0% | 13→5.8→4 | 2.8→**62.14** | MI-047(Faiz 2.75->3); MI-051/048(RezervPara+Payda 13->5.8); MI-024(G20 TÜFE 62.14%); MI-001/040(CAR=25%, NPL=0.6%) |
| `SIM-009` | `CA` | Q0→Q16 | 64.6 / **27.2 (F)** | 5 / 90 (`adaptive`) | 56.8 / 0% | 9.2→2.8→1.5 | 2.4→**42.96** | MI-047(Faiz 2.75->3); MI-048(RezAy 9.2->2.8); MI-024(G20 TÜFE 42.96%); MI-001/040(CAR=25%, NPL=0.6%) |
| `SIM-010` | `BR` | Q0→Q16 | 61.6 / **22.5 (F)** | 10 / 98 (`adaptive`) | 26.1 / 0% | 13.4→7.9→8.1 | 4.82→**-0.6** | MI-047(Faiz 13.75->14); MI-048(RezAy 13.4->7.9) |
| `SIM-011` | `tip1` | Q0→Q16 | 86.3 / **67.5 (C)** | 5 / 74 (`adaptive`) | 42 / 0% | 8→5.3→5.6 | 8.5→**14.82** | MI-048(RezAy 8->5.3) |
| `SIM-012` | `tip2` | Q0→Q8 | — / **4.0 (F)** | 5 / 38 (`adaptive`) | 85.1 / 58.6% | 2.5→2.6→0.2 | 45→**54.96** | MI-011(Q7:RESERVE_EXHAUSTION->Q8 devam) |
| `SIM-013` | `tip3` | Q0→Q8 | — / **72.1 (B)** | 38 / 56 (`adaptive`) | 43.9 / 0% | 4.2→3.7→3 | 6.2→**16.46** | MI-050(Skor 72.1B ama trust=38<45) |
| `SIM-014` | `tip4` | Q0→Q16 | 86.6 / **94.2 (A+)** | 96 / 52 (`rational`) | 31.2 / 0% | 12→17.5→20.3 | 14→**5.24** | Yok |
| `SIM-015` | `tip5` | Q0→Q16 | 86.3 / **73.1 (B)** | 12 / 68 (`adaptive`) | 39.4 / 0% | 6→8.8→7.4 | 9→**11.68** | Yok |
| `SIM-016` | `tip6` | Q0→Q16 | 74.8 / **50.5 (D)** | 5 / 86 (`adaptive`) | 50.7 / 0% | 15→3.7→3.2 | 0.2→**34.54** | MI-047(Faiz 0.25->0.5); MI-048(RezAy 15->3.7); MI-001/040(CAR=25%, NPL=1.59%) |
| `SIM-017` | `hist_2001` | Q0→Q8 | — / **29.2 (F)** | 52 / 60 (`mixed`) | 68.9 / 56.5% | 2.1→3.8→2.1 | 54.4→**24.75** | Yok |
| `SIM-018` | `hist_1970s` | Q0→Q8 | — / **37.0 (F)** | 5 / 44 (`adaptive`) | 53.7 / 0% | 4.5→1.4→1.2 | 13.5→**24.6** | MI-048(RezAy 4.5->1.4) |
| `SIM-019` | `hist_2008` | Q0→Q8 | — / **48.3 (F)** | 64 / 70 (`mixed`) | 35.5 / 0% | 7.2→0.5→0.4 | 1.4→**11.74** | MI-047(Faiz 1.25->1.5); MI-048(RezAy 7.2->0.5) |
| `SIM-020` | `hist_2022` | Q0→Q8 | — / **41.7 (F)** | 16 / 96 (`adaptive`) | 45.5 / 0% | 5.4→1.5→1.2 | 11.2→**20.35** | MI-048(RezAy 5.4->1.5) |

## 2. `@iktisat-gerceklik-denetimi` (`E1–E7`) Pür Ampirik Karne

| Kapı | Sonuç | Pür Ampirik Sayısal Kanıt | İktisadi Kök Neden |
| :--- | :---: | :--- | :--- |
| `E1_GLOBAL_RESERVE_CURRENCY_REGIME` | **FAIL** | US RezAy=9->0.5->0.5 ay; Rezerv ihraççısı uçurumları (6/6): US(9->0.5->0.5 ay), DE(14.5->5.1->4.1 ay), GB(11.2->3.1->1.9 ay), JP(16.2->14->13.3 ay), IT(12.8->7.9->5.4 ay), FR(13->5.8->4 ay) | MI-051: ABD (USD) ve rezerv para ihraççıları gelişmekte olan ülke döviz rezervi kısıtına tabi tutuluyor; küresel rezerv para rejimi modellenmemiş. |
| `E2_MICRO_TO_MACRO_HANK_FEEDBACK` | **FAIL** | r(HH_Def, NPL)=0.5858 (R²=0.3432, β=0.2083); r(HH_Stres, Büyüme)=0.2546 (R²=0.0648); r(KırılganHane, CDS)=-0.127; NPL=%0.6 tabanına kilitli kriz sayısı=6 | MI-002/035/038: 1.000 hanehalkı ajanında temerrüt/stres artarken bile G20 hiperenflasyon krizlerinde banka NPL %0.6 tabanında kalıyor; mikro->makro geri besleme kanalı kopuk. |
| `E3_SFC_BALANCE_SHEET_REALISM` | **FAIL** | Krizde CAR=%25 tavanına çıkan profil sayısı=6/20: DE(TÜFE=55.54%, CDS=1156bp, CAR=25%, NPL=0.6%), GB(TÜFE=45.22%, CDS=1118bp, CAR=25%, NPL=0.6%), IT(TÜFE=66.38%, CDS=1486bp, CAR=25%, NPL=0.6%), FR(TÜFE=62.14%, CDS=1378bp, CAR=25%, NPL=0.6%)... | MI-001/040: Gerçek banka bilançosu ve kredi daralması yok; hiperenflasyon ve 1100-1486bp CDS krizinde CAR %25 tavanına çıkıyor. |
| `E4_COUNTRY_STRUCTURAL_ANCHORS` | **FAIL** | TR-dışı 9 G20'de şoksuz hold ort. TÜFE=38.55%; >=%25 hiperenflasyona patlayan=6/9: DE(55.54%), GB(45.22%), CN(43.57%), IT(66.38%), FR(62.14%), CA(42.96%) | MI-024: Tüm ülkeler sabit ~%26 Türkiye kamu harcaması çıpasına bağlandığı için DE/FR/IT/GB/CN/CA şoksuz hiperenflasyona patlıyor. |
| `E5_TRANSMISSION_AND_ELASTICITY` | **FAIL** | Dokunulmadan kayan faizler=8/20 (US(4.25->4.5), DE(2.75->3), IT(2.75->3), FR(2.75->3), CA(2.75->3), BR(13.75->14), tip6(0.25->0.5), hist_2008(1.25->1.5)); Tarihsel Q1 büyüme sıçramaları=3 (hist_2001(Q0:-5.7%->Q1:1.96%), hist_1970s(Q0:-0.6%->Q1:3.26%), hist_2008(Q0:-3.2%->Q1:3.29%)) | MI-047/027: 0.5p kaydırıcı kuantizasyonu başlangıç faizini bozuyor; hist_2001/2008 Q1'de gerçek dışı büyüme sıçraması yapıyor. |
| `E6_INCENTIVES_AND_SCORECARD` | **FAIL** | IT(%66.4 TÜFE, 1486bp CDS)=52.8D > TR=22.2F; DE(%55.5 TÜFE, 1156bp CDS)=53.4D > TR=22.2F; tip3=72.1B ama Q8 kilitli (trust=38) | MI-049/050: %66.4 enflasyon + 1486bp CDS gören İtalya (52.8 D) ve %55.5 enflasyon gören Almanya (53.4 D), Türkiye'den (22.2 F) yüksek skor alıyor; tip3 72.1 B ile kilitleniyor. |
| `E7_EXPECTATIONS_TRUST_BEHAVIORAL_EMPIRICAL` | **FAIL** | r(Trust,Skor)=0.1696 (R²=0.0288, β=0.1072); r(Cred,Skor)=-0.1577 (R²=0.0249, β=-0.1846); r(HH_Stres,Trust)=-0.4419 (R²=0.1953); r(HH_Stres,Skor)=-0.4171 (R²=0.174); r(MutfakEnf,TÜFE)=1.0; Çift Güven Sapması |cred-auditTrust|: ort=0.0, max=0.0; Rejimler (256Ç): {'rational': 127, 'mixed': 37, 'adaptive': 92}, transmissionBroken=92Ç; 2.Dönem Açık(n=12) ort Trust=21.3 vs Kilitli(n=8) ort Trust=40.1 | MI-021/052: Çift güven değişkeni sapması + rasyonel olmayan davranış/psikolojik panik/sosyolojik güven erimesinin 1.000 ajandan makro aktarımına yansımaması. |

## 3. `@alfa-denetimi` (`A1–A5`: `5/5 PASS`) & `@beta-denetimi` (`B0–B4`: `5/5 CERTIFIED_PASS`)

- **Alfa:** A1 SHA-256 tamam (`0` hata), A2 20/20 gerçek Chrome DOM (`0` `stepMacro()`), A3 `242` canlı nokta (`maxDiff=0.05`), A4 `4864/4864` delta (`0` hata), A5 20/20 kart eksiksiz.

| Beta Test | Sabotaj | Beklenen | Gerçek | Alfa'nın Yakaladığı Ham Kanıt | Sonuç |
| :--- | :--- | :---: | :---: | :--- | :---: |
| `B0_CLEAN_CONTROL` | Yok (Temiz V3 Blok 01 SIM-001 & SIM-002) | `PASS (rc=0)` | `PASS (rc=0)` | A3=242 nokta (maxDiff=0.05), A4=456 delta | **PASS** |
| `B1_NUMERIC_SCORE_SABOTAGE` | SIM-001 Q16 inflation -1.5->-1.1 ve skor 22.2->23.0 | `FAIL (rc!=0)` | `FAIL (rc=1)` | SIM-001: finalReportScore mismatch — live=22.2, chrome=23.0 | SIM-001 Q16 inflation: live=-1.5, chrome=-1.1, diff=0.4000 > tol=0.15 | SIM-001 Q16 inflation: delta inconsistency recorded=0.0, actual(after-before)=0.400000 | **PASS** |
| `B2_1BYTE_INDEX_TAMPER` | live_index.html geçici kopyasına 1 boşluk baytı eklendi | `FAIL (rc!=0)` | `FAIL (rc=1)` | SHA-256 MISMATCH: expected d55cc8eb165be9165144ee999cb7f33db83fe13e2d6618634bacae034ce1d256, got 395cbaccfc70c985f2bf31fe35c512616b7517c648282061568d9e936045910b | **PASS** |
| `B3_TERM2_LOCK_BYPASS` | SIM-002 (US) term2Unlocked=True, quartersPlayed=16 yapıldı | `FAIL (rc!=0)` | `FAIL (rc=1)` | SIM-002: quartersPlayed mismatch — live=8, chrome=16 | SIM-002: term2Unlocked mismatch — live=False, chrome=True | **PASS** |
| `B4_STEPMACRO_BYPASS_INJECTION` | Runner kopyasına sahte stepMacro(state, policy) eklendi | `FAIL (rc!=0)` | `FAIL (rc=1)` | ARCHITECTURE_VIOLATION: Runner contains direct stepMacro() call instead of DOM clicks | **PASS** |

## [EK — BLOK 03 EKONOMETRİ & PYTHON PANEL EŞİTLEMESİ] Blok 01 (Hold)
- **Python Ham Panel CSV:** `BLOCK_01_PANEL_QUARTERLY_GEMINI.csv` (**256 çeyrek satırı**, 25 sütun).

| Regresyon Çifti (X → Y) | n | Pearson r | R² | OLS β (Eğim) | α (Sabit) |
| :--- | :---: | :---: | :---: | :---: | :---: |
| `trustIndex → finalScore` | 20 | 0.1696 | 0.0288 | 0.1072 | 43.0536 |
| `credibility → finalScore` | 20 | -0.1577 | 0.0249 | -0.1846 | 60.2088 |
| `hh_avgStress → trustIndex` | 20 | -0.4419 | 0.1953 | -0.9559 | 78.2433 |
| `hh_avgStress → finalScore` | 20 | -0.4171 | 0.174 | -0.5701 | 75.604 |
| `hh_defaultRate → npl` | 20 | 0.5858 | 0.3432 | 0.2083 | 2.8968 |
| `hh_avgStress → gdpGrowth` | 20 | 0.2546 | 0.0648 | 0.0365 | 2.3884 |
| `hh_mutfakEnf → inflation` | 20 | 1.0 | 0.9999 | 0.9196 | 0.0466 |
- **Güven–Kredibilite Kopukluğu:** `|Trust − Cred|` ort=`51.75`, maks=`88` | **Rejimler (256Ç):** `{'rational': 127, 'mixed': 37, 'adaptive': 92}` | `transmissionBroken=92Ç`.
