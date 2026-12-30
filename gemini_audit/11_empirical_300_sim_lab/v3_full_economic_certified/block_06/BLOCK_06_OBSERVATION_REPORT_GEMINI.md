# [V3 4'LÜ KALKAN] FAZ 1 / BLOK 06 TAM AMPİRİK RAPOR (`SIM-101` – `SIM-120` | Kötü Politika → Ortodoks Kurtarma / Histerezis)

- **Yürütme:** 20 kart, Q1–Q4 Kötü Politika (`80` çeyrek) + Q5+ Ortodoks Kurtarma (`168` çeyrek, `174.36 sn`).
- **`@alfa-denetimi`:** **`5/5 ALFA_PASS`** | **`@beta-denetimi`:** **`5/5 BETA_CERTIFIED_PASS`**.
- **`@iktisat-gerceklik-denetimi` (`E1–E7`):** **`4/7` GEÇTİ — Karar: `FAIL_NOT_READY_FOR_INDEPENDENT_AUDIT`**.
- **Python Ham Panel Veri Seti:** `BLOCK_06_PANEL_QUARTERLY_GEMINI.csv` (`248` satır, `f68ad06427`) | Birleşik Blok 01–06 Master Panel (`120` sim, `1320` satır, `0b95b4d57d`).

## 1. 20 Kart Tam CEO Dökümü (`Q4 Kriz → Final Kurtarma` vs. Hold & Saf Taylor)

| Sim | Kart | Ufuk | Q8 / Final Skor (`ΔHold` / `ΔTaylor`) | Trust `Q4→Son` / Cred | TÜFE `Q4→Son` / CDS `Q4→Son` | CAR | Terminal | Yakalanan Hatalar |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| `SIM-101` | `TR` | Q0→Q16 | 68.7 / **71.6 (B)** (`+49.4` / `-13.3`) | 34→**30** / 34 (`adaptive`) | 32.21→**10.73** / 700→234 | 23.01 | `NONE` | Yok |
| `SIM-102` | `US` | Q0→Q8 | — / **57.4 (D)** (`+6.8` / `+0.6`) | 88→**98** / 88 (`rational`) | 7.06→**6.08** / 451→440 | 17.75 | `NONE` | Yok |
| `SIM-103` | `DE` | Q0→Q16 | 91.2 / **90.3 (A+)** (`+36.9` / `+45.1`) | 91→**98** / 91 (`rational`) | 4.71→**3.62** / 169→27 | 19.64 | `NONE` | MI-051/048(RezervPara 14.5->5); MI-049(Kötü+Kurtarma>45.2 SafTaylor!) |
| `SIM-104` | `GB` | Q0→Q16 | 74.0 / **74.0 (B)** (`+45.8` / `+15.6`) | 87→**98** / 87 (`rational`) | 5.75→**3.7** / 257→151 | 19.53 | `NONE` | MI-049(Kötü+Kurtarma>58.4 SafTaylor!) |
| `SIM-105` | `JP` | Q0→Q16 | 67.6 / **65.4 (C)** (`+26.4` / `+26.4`) | 86→**98** / 86 (`rational`) | 6.21→**3.88** / 428→323 | 20.23 | `NONE` | MI-049(Kötü+Kurtarma>39.0 SafTaylor!) |
| `SIM-106` | `CN` | Q0→Q8 | — / **74.3 (B)** (`+18.8` / `+10.4`) | 83→**44** / 41 (`adaptive`) | 2.48→**7.07** / 219→185 | 16.76 | `NONE` | MI-049(Kötü+Kurtarma>63.9 SafTaylor!) |
| `SIM-107` | `IT` | Q0→Q16 | 85.5 / **85.4 (A)** (`+32.6` / `+39.9`) | 82→**98** / 82 (`rational`) | 7.29→**3.56** / 282→113 | 19.82 | `NONE` | MI-049(Kötü+Kurtarma>45.5 SafTaylor!) |
| `SIM-108` | `FR` | Q0→Q16 | 89.6 / **89.6 (A)** (`+35.7` / `+43.3`) | 86→**98** / 86 (`rational`) | 4.82→**3.48** / 243→92 | 19.98 | `NONE` | MI-049(Kötü+Kurtarma>46.3 SafTaylor!) |
| `SIM-109` | `CA` | Q0→Q16 | 74.0 / **74.0 (B)** (`+46.8` / `+15.4`) | 90→**98** / 90 (`rational`) | 4.87→**3.55** / 298→200 | 19.05 | `NONE` | MI-049(Kötü+Kurtarma>58.6 SafTaylor!) |
| `SIM-110` | `BR` | Q0→Q16 | 81.1 / **89.0 (A)** (`+66.5` / `+44.5`) | 60→**98** / 92 (`rational`) | 7.27→**4.54** / 259→42 | 19.1 | `NONE` | MI-049(Kötü+Kurtarma>44.5 SafTaylor!) |
| `SIM-111` | `tip1` | Q0→Q16 | 90.5 / **93.7 (A+)** (`+26.2` / `+1.5`) | 74→**98** / 74 (`rational`) | 9.7→**3.75** / 249→36 | 18.66 | `NONE` | MI-049(Kötü+Kurtarma>92.2 SafTaylor!) |
| `SIM-112` | `tip2` | Q0→Q8 | — / **6.2 (F)** (`+2.2` / `-40.6`) | 14→**26** / 38 (`adaptive`) | 58.51→**56.87** / 1415→836 | 22.06 | `Q2:RESERVE_EXHAUSTION` | MI-011(Q2:RESERVE_EXHAUSTION->Q8 devam) |
| `SIM-113` | `tip3` | Q0→Q8 | — / **55.0 (D)** (`-17.1` / `+6.5`) | 56→**68** / 56 (`rational`) | 7.13→**6.57** / 407→385 | 15.89 | `NONE` | MI-049(Kötü+Kurtarma>48.5 SafTaylor!) |
| `SIM-114` | `tip4` | Q0→Q8 | — / **81.1 (A)** (`-13.1` / `-12.9`) | 28→**40** / 52 (`adaptive`) | 16.46→**13.21** / 366→165 | 22.35 | `NONE` | Yok |
| `SIM-115` | `tip5` | Q0→Q16 | 91.0 / **94.4 (A+)** (`+21.3` / `+0.4`) | 68→**98** / 68 (`rational`) | 9.58→**3.55** / 240→40 | 18.21 | `NONE` | MI-021(Trust=98 vs Cred=68) |
| `SIM-116` | `tip6` | Q0→Q16 | 64.7 / **65.7 (C)** (`+15.2` / `+47.4`) | 98→**98** / 86 (`rational`) | 1.57→**3.73** / 418→304 | 20.99 | `NONE` | MI-049(Kötü+Kurtarma>18.3 SafTaylor!) |
| `SIM-117` | `hist_2001` | Q0→Q8 | — / **0.2 (F)** (`-29.0` / `-27.9`) | 5→**5** / 42 (`adaptive`) | 69.93→**73.75** / 1685→937 | 19.43 | `Q2:RESERVE_EXHAUSTION` | MI-011(Q2:RESERVE_EXHAUSTION->Q8 devam); MI-021(Trust=5 vs Cred=42) |
| `SIM-118` | `hist_1970s` | Q0→Q8 | — / **48.2 (F)** (`+11.2` / `-7.6`) | 20→**32** / 44 (`adaptive`) | 17.15→**14.06** / 543→422 | 21.19 | `NONE` | Yok |
| `SIM-119` | `hist_2008` | Q0→Q8 | — / **51.3 (D)** (`+3.0` / `+14.0`) | 82→**60** / 48 (`mixed`) | 1.25→**3.93** / 470→435 | 13.59 | `NONE` | MI-049(Kötü+Kurtarma>37.3 SafTaylor!) |
| `SIM-120` | `hist_2022` | Q0→Q8 | — / **47.4 (F)** (`+5.7` / `-9.4`) | 32→**44** / 70 (`adaptive`) | 15.88→**11.84** / 591→450 | 19.93 | `NONE` | Yok |

## 2. `@iktisat-gerceklik-denetimi` (`E1–E7`) Pür Ampirik Karne

| Kapı | Sonuç | Pür Ampirik Sayısal Kanıt | İktisadi Kök Neden |
| :--- | :---: | :--- | :--- |
| `E1_GLOBAL_RESERVE_CURRENCY_REGIME` | **FAIL** | US RezAy=9->0.5->0.4 ay; Rezerv ihraççısı uçurumları (6/6): US(9->0.5->0.4 ay), DE(14.5->5->4.7 ay), GB(11.2->3->2.3 ay), JP(16.2->13.9->13 ay), IT(12.8->7.7->6.8 ay), FR(13->5.7->4.9 ay) | MI-051: Rezerv para ihraççıları kurtarma rejiminde de ilk çeyrek rezerv uçurumu yaşıyor. |
| `E2_MICRO_TO_MACRO_HANK_FEEDBACK` | **PASS** | r(HH_Def, NPL)=0.6251 (R²=0.3908, β=0.076); r(HH_Stres, Büyüme)=-0.4541 (R²=0.2062, β=-0.0211); NPL<=%0.7 kilitli kriz=0 | MI-002/035/038: Kurtarma geçişinde 1.000 ajan temerrüt/stres geri beslemesinin makro NPL ve büyüme işareti ölçüldü. |
| `E3_SFC_BALANCE_SHEET_REALISM` | **PASS** | Krizde CAR=%25 tavanına yapışan profil=0/20: Yok | MI-001/040: Banka sermaye yeterliliği (CAR) tavan anomalisi denetlendi. |
| `E4_COUNTRY_STRUCTURAL_ANCHORS` | **PASS** | Kurtarma sonrası >=%25 hiperenflasyonda kalan G20=0/9: Yok | MI-024: Ülke yapısal çıpalarının kurtarma sonrası enflasyon yakınsaması ölçüldü. |
| `E5_TRANSMISSION_AND_ELASTICITY` | **PASS** | Q4->Final toparlanma: TÜFE düşen=16/20 (ort Δ=-2.42p), CDS düşen=20/20, Güven artan=15/20 (ort Δ=+8.15) | Ortodoks kurtarma geçişinin enflasyon, CDS ve güven üzerindeki aktarım/toparlanma gücü ölçüldü. |
| `E6_INCENTIVES_AND_SCORECARD` | **FAIL** | 4Ç Kötü+Kurtarma ile Saf Taylor'ı (Blok 02) geçen=12 (DE(90.3>45.2), GB(74.0>58.4), JP(65.4>39.0), CN(74.3>63.9), IT(85.4>45.5)); Hold'u geçen=17 | MI-049: İlk 4 çeyrek kötü politika uygulayıp sonra dönmenin, baştan beri saf Taylor uygulamaktan yüksek puan alması zaman tutarsızlığı/teşvik bozulmasıdır. |
| `E7_EXPECTATIONS_TRUST_BEHAVIORAL_EMPIRICAL` | **FAIL** | r(Trust,Skor)=0.7171 (R²=0.5143, β=0.5774); r(Cred,Skor)=0.5517 (R²=0.3044, β=0.6882); r(HH_Stres,Trust)=-0.8268 (R²=0.6836); r(HH_Stres,Skor)=-0.861 (R²=0.7414); r(MutfakEnf,TÜFE)=1.0 (R²=1.0); Karşı-Olgusal (Kurtarma-Hold): r(ΔTrust,ΔSkor)=0.556 (R²=0.3091, β=0.2489), r(ΔStres,ΔSkor)=-0.5262 (R²=0.2769, β=-0.7057); |Trust-Cred| ort=13.9, max=37; Rejimler (248Ç): {'mixed': 27, 'adaptive': 48, 'rational': 173}, transmissionBroken=48Ç | MI-021/052: Güven toparlanması, kredibilite makası ve mutfak enflasyonu ayrışmazlığı sürüyor. |

## 3. `@alfa-denetimi` (`5/5 PASS`) & `@beta-denetimi` (`5/5 CERTIFIED_PASS`)

- **Alfa:** A1 SHA-256 tamam, A2 20/20 gerçek Chrome DOM (`0` `stepMacro()`), A3 `242` canlı nokta (`maxDiff=0.05`), A4 `4712/4712` delta (`0` hata), A5 20/20 kart + `80` kötü / `168` kurtarma çeyreği.

| Beta Test | Sabotaj | Beklenen | Gerçek | Alfa'nın Yakaladığı Ham Kanıt | Sonuç |
| :--- | :--- | :---: | :---: | :--- | :---: |
| `B0_CLEAN_CONTROL` | Yok (Temiz referans SIM-001 & SIM-002 + aktif runner) | `PASS (rc=0)` | `PASS (rc=0)` | A3=242 nokta (maxDiff=0.05), A4=456 delta | **PASS** |
| `B1_NUMERIC_SCORE_SABOTAGE` | SIM-001 Q16 inflation -1.5->-1.1 ve skor 22.2->23.0 | `FAIL (rc!=0)` | `FAIL (rc=1)` | SIM-001: finalReportScore mismatch — live=22.2, chrome=23.0 | SIM-001 Q16 inflation: live=-1.5, chrome=-1.1, diff=0.4000 > tol=0.15 | SIM-001 Q16 inflation: delta inconsistency recorded=0.0, actual(after-before)=0.400000 | **PASS** |
| `B2_1BYTE_INDEX_TAMPER` | live_index.html geçici kopyasına 1 boşluk baytı eklendi | `FAIL (rc!=0)` | `FAIL (rc=1)` | SHA-256 MISMATCH: expected d55cc8eb165be9165144ee999cb7f33db83fe13e2d6618634bacae034ce1d256, got 395cbaccfc70c985f2bf31fe35c512616b7517c648282061568d9e936045910b | **PASS** |
| `B3_TERM2_LOCK_BYPASS` | SIM-002 (US) term2Unlocked=True, quartersPlayed=16 yapıldı | `FAIL (rc!=0)` | `FAIL (rc=1)` | SIM-002: quartersPlayed mismatch — live=8, chrome=16 | SIM-002: term2Unlocked mismatch — live=False, chrome=True | **PASS** |
| `B4_STEPMACRO_BYPASS_INJECTION` | Runner kopyasına sahte stepMacro(state, policy) eklendi | `FAIL (rc!=0)` | `FAIL (rc=1)` | ARCHITECTURE_VIOLATION: Runner contains direct stepMacro() call instead of DOM clicks | **PASS** |
