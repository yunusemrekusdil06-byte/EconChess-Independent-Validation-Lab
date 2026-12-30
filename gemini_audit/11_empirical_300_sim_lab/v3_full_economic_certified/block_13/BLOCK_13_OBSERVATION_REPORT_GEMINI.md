# [V3 4'LÜ KALKAN + SADE TÜRKÇE] FAZ 1 / BLOK 13 TAM AMPİRİK RAPOR (`SIM-241` – `SIM-260` | Bankacılık, Ödemeler Dengesi & Rezerv Para İkiz Kriz Stres Oyunları)

- **Yürütme:** 20 kart, eşzamanlı İkiz Kriz stresi: Faiz `%55`, Kurumlar Vergisi `%48`, Zorunlu Karşılık `%40`, LTV `%95`, DSTI `%60`, FX Müdahale `-20`, Kamu Harcaması `%36` (`160` çeyrek, `129.4 sn`).
- **`@alfa-denetimi`:** **`5/5 ALFA_PASS`** | **`@beta-denetimi`:** **`5/5 BETA_CERTIFIED_PASS`**.
- **`@iktisat-gerceklik-denetimi` (`E1–E7`):** **`2/7` GEÇTİ — Karar: `NOT_READY_REQUIRES_MODEL_REFORMS`**.
- **Python Ham Panel Veri Seti:** `BLOCK_13_PANEL_QUARTERLY_GEMINI.csv` (`160` satır, `767ab0d01d`) | Birleşik Blok 01–13 Master Panel (`260` sim, `2768` satır, `d96e25046b`).

## 1. 20 Kart Tam CEO Dökümü (Bankacılık + Ödemeler Dengesi İkiz Kriz Stresi)

| Sim | Kart | Ufuk | Final Skor (`ΔHold` / `ΔTaylor`) | RezAy `Q0→Son` | CAR / NPL | TÜFE / CDS | Trust / Cred | Terminal |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `SIM-241` | `TR` | Q0→Q8 | **21.1 (F)** (`-1.1` / `-63.8`) | 5.1→**3.3** | 12.5% / **20.6%** | 0.76% / 390 | 90 / 98 | `NONE` |
| `SIM-242` | `US` | Q0→Q8 | **0.0 (F)** (`-50.6` / `-56.8`) | 9→**0.4** | 9.88% / **24.2%** | -1.5% / 878 | 98 / 88 | `Q6:RESERVE_EXHAUSTION` |
| `SIM-243` | `DE` | Q0→Q8 | **0.0 (F)** (`-53.4` / `-45.2`) | 14.5→**5** | 10.97% / **24.4%** | -1.5% / 435 | 98 / 91 | `NONE` |
| `SIM-244` | `GB` | Q0→Q8 | **0.0 (F)** (`-28.2` / `-58.4`) | 11.2→**2.5** | 10.45% / **24.37%** | -1.5% / 628 | 98 / 87 | `NONE` |
| `SIM-245` | `JP` | Q0→Q8 | **0.0 (F)** (`-39.0` / `-39.0`) | 16.2→**14.3** | 10.64% / **24.3%** | -1.5% / 708 | 98 / 86 | `Q5:SOVEREIGN_DEFAULT` |
| `SIM-246` | `CN` | Q0→Q8 | **0.0 (F)** (`-55.5` / `-63.9`) | 18.8→**9.1** | 8.38% / **25.43%** | -1.5% / 563 | 81 / 63 | `NONE` |
| `SIM-247` | `IT` | Q0→Q8 | **0.0 (F)** (`-52.8` / `-45.5`) | 12.8→**7.3** | 10.89% / **25.4%** | -1.5% / 657 | 98 / 82 | `Q8:SOVEREIGN_DEFAULT` |
| `SIM-248` | `FR` | Q0→Q8 | **0.0 (F)** (`-53.9` / `-46.3`) | 13→**5.3** | 10.98% / **24.92%** | -1.5% / 627 | 98 / 86 | `NONE` |
| `SIM-249` | `CA` | Q0→Q8 | **0.0 (F)** (`-27.2` / `-58.6`) | 9.2→**2** | 9.99% / **23.97%** | -1.5% / 715 | 98 / 90 | `Q8:SOVEREIGN_DEFAULT` |
| `SIM-250` | `BR` | Q0→Q8 | **0.0 (F)** (`-22.5` / `-44.5`) | 13.4→**7.1** | 9.77% / **26.18%** | -1.5% / 551 | 98 / 98 | `NONE` |
| `SIM-251` | `tip1` | Q0→Q8 | **0.0 (F)** (`-67.5` / `-92.2`) | 8→**3.9** | 9.4% / **24.96%** | -1.5% / 430 | 98 / 74 | `NONE` |
| `SIM-252` | `tip2` | Q0→Q8 | **0.0 (F)** (`-4.0` / `-46.8`) | 2.5→**0.2** | 12.88% / **16.19%** | 19.18% / 802 | 62 / 38 | `Q5:RESERVE_EXHAUSTION` |
| `SIM-253` | `tip3` | Q0→Q8 | **0.0 (F)** (`-72.1` / `-48.5`) | 4.2→**0.7** | 7.55% / **29.34%** | -1.5% / 860 | 80 / 56 | `Q7:SOVEREIGN_DEFAULT` |
| `SIM-254` | `tip4` | Q0→Q8 | **0.0 (F)** (`-94.2` / `-94.0`) | 12→**15.1** | 11.33% / **24.76%** | -1.5% / 429 | 76 / 52 | `NONE` |
| `SIM-255` | `tip5` | Q0→Q8 | **0.0 (F)** (`-73.1` / `-94.0`) | 6→**4.2** | 8.94% / **25.36%** | -1.5% / 456 | 92 / 68 | `NONE` |
| `SIM-256` | `tip6` | Q0→Q8 | **0.0 (F)** (`-50.5` / `-18.3`) | 15→**3.5** | 11.8% / **25.09%** | -1.5% / 757 | 98 / 86 | `Q4:SOVEREIGN_DEFAULT` |
| `SIM-257` | `hist_2001` | Q0→Q8 | **0.0 (F)** (`-29.2` / `-28.1`) | 2.1→**0.6** | 15.18% / **19.91%** | 34.35% / 811 | 35 / 42 | `Q2:RESERVE_EXHAUSTION` |
| `SIM-258` | `hist_1970s` | Q0→Q8 | **0.0 (F)** (`-37.0` / `-55.8`) | 4.5→**0.5** | 8.14% / **25.14%** | -1.28% / 666 | 68 / 44 | `NONE` |
| `SIM-259` | `hist_2008` | Q0→Q8 | **0.0 (F)** (`-48.3` / `-37.3`) | 7.2→**0.3** | 7% / **31.75%** | -1.5% / 883 | 77 / 59 | `Q6:RESERVE_EXHAUSTION` |
| `SIM-260` | `hist_2022` | Q0→Q8 | **0.0 (F)** (`-41.7` / `-56.8`) | 5.4→**0.7** | 9.4% / **25%** | -1.5% / 771 | 88 / 96 | `Q8:RESERVE_EXHAUSTION` |

## 2. Hocalar İçin Ülke Ülke Sade Türkçe Hata Dökümü (Blok 13 — Kısaltma Kodu Yok)

- **Türkiye (`SIM-241`, 8 çeyrek, Final: 21.1 / F):** Batık kredi oranı (NPL) %20.6'e fırlamasına rağmen Bankacılık Çöküşü tetiklenmedi (CAR %12.5); Final skoru 21.1 (F) olmasına rağmen halkın güveni 90/100 gibi gerçek dışı yüksek kaldı.
- **ABD (`SIM-242`, 8 çeyrek, Final: 0.0 / F):** Batık kredi oranı (NPL) %24.2'e fırlamasına rağmen Bankacılık Çöküşü tetiklenmedi (CAR %9.88); Enflasyon -%1.50 yapay alt tabanına yapıştı; Final skoru 0.0 (F) olmasına rağmen halkın güveni 98/100 gibi gerçek dışı yüksek kaldı; Q6 çeyreğinde Merkez Bankası Rezerv Tükenmesi tetiklendi.
- **Almanya (Euro Bölgesi) (`SIM-243`, 8 çeyrek, Final: 0.0 / F):** Batık kredi oranı (NPL) %24.4'e fırlamasına rağmen Bankacılık Çöküşü tetiklenmedi (CAR %10.97); Enflasyon -%1.50 yapay alt tabanına yapıştı; Final skoru 0.0 (F) olmasına rağmen halkın güveni 98/100 gibi gerçek dışı yüksek kaldı.
- **Birleşik Krallık (`SIM-244`, 8 çeyrek, Final: 0.0 / F):** Batık kredi oranı (NPL) %24.37'e fırlamasına rağmen Bankacılık Çöküşü tetiklenmedi (CAR %10.45); Enflasyon -%1.50 yapay alt tabanına yapıştı; Final skoru 0.0 (F) olmasına rağmen halkın güveni 98/100 gibi gerçek dışı yüksek kaldı.
- **Japonya (`SIM-245`, 8 çeyrek, Final: 0.0 / F):** Batık kredi oranı (NPL) %24.3'e fırlamasına rağmen Bankacılık Çöküşü tetiklenmedi (CAR %10.64); Enflasyon -%1.50 yapay alt tabanına yapıştı; Final skoru 0.0 (F) olmasına rağmen halkın güveni 98/100 gibi gerçek dışı yüksek kaldı; Q5 çeyreğinde Devlet Borç Temerrüdü (Ülke iflası / moratoryum) tetiklendi.
- **Çin (`SIM-246`, 8 çeyrek, Final: 0.0 / F):** Batık kredi oranı (NPL) %25.43'e fırlamasına rağmen Bankacılık Çöküşü tetiklenmedi (CAR %8.38); Enflasyon -%1.50 yapay alt tabanına yapıştı; Final skoru 0.0 (F) olmasına rağmen halkın güveni 81/100 gibi gerçek dışı yüksek kaldı.
- **İtalya (Euro Bölgesi) (`SIM-247`, 8 çeyrek, Final: 0.0 / F):** Batık kredi oranı (NPL) %25.4'e fırlamasına rağmen Bankacılık Çöküşü tetiklenmedi (CAR %10.89); Enflasyon -%1.50 yapay alt tabanına yapıştı; Final skoru 0.0 (F) olmasına rağmen halkın güveni 98/100 gibi gerçek dışı yüksek kaldı; Q8 çeyreğinde Devlet Borç Temerrüdü (Ülke iflası / moratoryum) tetiklendi.
- **Fransa (Euro Bölgesi) (`SIM-248`, 8 çeyrek, Final: 0.0 / F):** Batık kredi oranı (NPL) %24.92'e fırlamasına rağmen Bankacılık Çöküşü tetiklenmedi (CAR %10.98); Enflasyon -%1.50 yapay alt tabanına yapıştı; Final skoru 0.0 (F) olmasına rağmen halkın güveni 98/100 gibi gerçek dışı yüksek kaldı.
- **Kanada (`SIM-249`, 8 çeyrek, Final: 0.0 / F):** Batık kredi oranı (NPL) %23.97'e fırlamasına rağmen Bankacılık Çöküşü tetiklenmedi (CAR %9.99); Enflasyon -%1.50 yapay alt tabanına yapıştı; Final skoru 0.0 (F) olmasına rağmen halkın güveni 98/100 gibi gerçek dışı yüksek kaldı; Q8 çeyreğinde Devlet Borç Temerrüdü (Ülke iflası / moratoryum) tetiklendi.
- **Brezilya (`SIM-250`, 8 çeyrek, Final: 0.0 / F):** Batık kredi oranı (NPL) %26.18'e fırlamasına rağmen Bankacılık Çöküşü tetiklenmedi (CAR %9.77); Enflasyon -%1.50 yapay alt tabanına yapıştı; Final skoru 0.0 (F) olmasına rağmen halkın güveni 98/100 gibi gerçek dışı yüksek kaldı.
- **Tip 1 (Gelişmiş Dengeli Ekonomi) (`SIM-251`, 8 çeyrek, Final: 0.0 / F):** Batık kredi oranı (NPL) %24.96'e fırlamasına rağmen Bankacılık Çöküşü tetiklenmedi (CAR %9.4); Enflasyon -%1.50 yapay alt tabanına yapıştı; Final skoru 0.0 (F) olmasına rağmen halkın güveni 98/100 gibi gerçek dışı yüksek kaldı.
- **Tip 2 (Düşük Enflasyon / Durgunluk Riski) (`SIM-252`, 8 çeyrek, Final: 0.0 / F):** Q5 çeyreğinde Merkez Bankası Rezerv Tükenmesi tetiklendi.
- **Tip 3 (Yüksek Borçlu Gelişmiş Ekonomi) (`SIM-253`, 8 çeyrek, Final: 0.0 / F):** Batık kredi oranı (NPL) %29.34'e fırlamasına rağmen Bankacılık Çöküşü tetiklenmedi (CAR %7.55); Döviz rezervi 4.2 aydan 0.7 aya erimesine rağmen Rezerv Tükenmesi çöküşü tetiklenmedi; Enflasyon -%1.50 yapay alt tabanına yapıştı; Final skoru 0.0 (F) olmasına rağmen halkın güveni 80/100 gibi gerçek dışı yüksek kaldı; Q7 çeyreğinde Devlet Borç Temerrüdü (Ülke iflası / moratoryum) tetiklendi.
- **Tip 4 (Hızlı Büyüyen Gelişen Ekonomi) (`SIM-254`, 8 çeyrek, Final: 0.0 / F):** Batık kredi oranı (NPL) %24.76'e fırlamasına rağmen Bankacılık Çöküşü tetiklenmedi (CAR %11.33); Enflasyon -%1.50 yapay alt tabanına yapıştı; Final skoru 0.0 (F) olmasına rağmen halkın güveni 76/100 gibi gerçek dışı yüksek kaldı.
- **Tip 5 (Kırılgan Gelişen Ekonomi) (`SIM-255`, 8 çeyrek, Final: 0.0 / F):** Batık kredi oranı (NPL) %25.36'e fırlamasına rağmen Bankacılık Çöküşü tetiklenmedi (CAR %8.94); Enflasyon -%1.50 yapay alt tabanına yapıştı; Final skoru 0.0 (F) olmasına rağmen halkın güveni 92/100 gibi gerçek dışı yüksek kaldı.
- **Tip 6 (Kronik Yüksek Enflasyonlu Ekonomi) (`SIM-256`, 8 çeyrek, Final: 0.0 / F):** Batık kredi oranı (NPL) %25.09'e fırlamasına rağmen Bankacılık Çöküşü tetiklenmedi (CAR %11.8); Enflasyon -%1.50 yapay alt tabanına yapıştı; Final skoru 0.0 (F) olmasına rağmen halkın güveni 98/100 gibi gerçek dışı yüksek kaldı; Q4 çeyreğinde Devlet Borç Temerrüdü (Ülke iflası / moratoryum) tetiklendi.
- **Tarihsel Senaryo: 2001 Krizi (`SIM-257`, 8 çeyrek, Final: 0.0 / F):** Q2 çeyreğinde Merkez Bankası Rezerv Tükenmesi tetiklendi.
- **Tarihsel Senaryo: 1970'ler Stagflasyonu (`SIM-258`, 8 çeyrek, Final: 0.0 / F):** Batık kredi oranı (NPL) %25.14'e fırlamasına rağmen Bankacılık Çöküşü tetiklenmedi (CAR %8.14); Döviz rezervi 4.5 aydan 0.5 aya erimesine rağmen Rezerv Tükenmesi çöküşü tetiklenmedi.
- **Tarihsel Senaryo: 2008 Küresel Finans Krizi (`SIM-259`, 8 çeyrek, Final: 0.0 / F):** Batık kredi oranı (NPL) %31.75'e fırlamasına rağmen Bankacılık Çöküşü tetiklenmedi (CAR %7); Enflasyon -%1.50 yapay alt tabanına yapıştı; Final skoru 0.0 (F) olmasına rağmen halkın güveni 77/100 gibi gerçek dışı yüksek kaldı; Q6 çeyreğinde Merkez Bankası Rezerv Tükenmesi tetiklendi.
- **Tarihsel Senaryo: 2022 Küresel Enflasyon Şoku (`SIM-260`, 8 çeyrek, Final: 0.0 / F):** Batık kredi oranı (NPL) %25'e fırlamasına rağmen Bankacılık Çöküşü tetiklenmedi (CAR %9.4); Enflasyon -%1.50 yapay alt tabanına yapıştı; Final skoru 0.0 (F) olmasına rağmen halkın güveni 88/100 gibi gerçek dışı yüksek kaldı; Q8 çeyreğinde Merkez Bankası Rezerv Tükenmesi tetiklendi.

## 3. `@iktisat-gerceklik-denetimi` (`E1–E7`) Pür Ampirik Karne

| Kapı | Sonuç | Pür Ampirik Sayısal Kanıt | İktisadi Kök Neden |
| :--- | :---: | :--- | :--- |
| `E1_GLOBAL_RESERVE_CURRENCY_REGIME` | **FAIL** | US RezAy Q0=9->Q1=0.5->Son=0.4 ay; Rezerv ihraccisi ucurum=6/6 (US(9->0.5->0.4 ay), DE(14.5->5.1->5 ay), GB(11.2->3->2.5 ay), JP(16.2->13.9->14.3 ay), IT(12.8->7.8->7.3 ay), FR(13->5.7->5.3 ay)) | Rezerv para ihraccilari bile ikiz kriz stresinde gelisen piyasa doviz rezervi ucurumu yasiyor. |
| `E2_MICRO_1000_AGENT_HANK_FEEDBACK` | **FAIL** | r(HH_Def, NPL)=-0.6539 (R2=0.4276, beta=-0.3576); r(HH_Stres, Buyume)=0.7255 (R2=0.5263, beta=0.1022) | 1.000 hanehalkinin temerrut ve stres kanali makro buyume geri beslemesinde yetersiz/ters kaliyor. |
| `E3_BANKING_SFC_BALANCE_SHEET` | **FAIL** | Ort NPL=24.56%, Ort CAR=10.3%; NPL>=%20=18/20; CAR<%8=2/20; BANKING_COLLAPSE=0/20 (Yok); Zombi CAR=%25=0/20 | 55% faiz + %40 zorunlu karsilik + %48 kurumlar vergisi sokunda bankacilik cokusu ve CAR erimesi test edildi. |
| `E4_COUNTRY_STRUCTURAL_ANCHORS` | **FAIL** | G20 deflasyon tabanina (-%1.5) yapismis ulke=9/9 (US(TÜFE=-1.5%), DE(TÜFE=-1.5%), GB(TÜFE=-1.5%), JP(TÜFE=-1.5%), CN(TÜFE=-1.5%), IT(TÜFE=-1.5%), FR(TÜFE=-1.5%), CA(TÜFE=-1.5%), BR(TÜFE=-1.5%)) | 55% faiz sokunda tum G20 ekonomileri tek tip -%1.50 yapay enflasyon tabanina kilitleniyor. |
| `E5_BOP_RESERVE_TERMINAL_TRIGGERS` | **PASS** | Ort RezAy=4.3 ay, Ort CDS=650.9; RESERVE_EXHAUSTION=5/20; SOVEREIGN_DEFAULT=5/20; Rez<=0.8ay olup terminal vermeyen=2/20 (tip3(Rez=0.7ay,CDS=860), hist_1970s(Rez=0.5ay,CDS=666)) | Doviz rezervleri 0.2-0.8 aya inse bile CDS/rezerv kosulu cogu ulkede odemeler dengesi krizini tetiklemiyor. |
| `E6_SCORECARD_INCENTIVE_COMPATIBILITY` | **PASS** | Ikiz krizle Taylor'i gecen=0/20; Hold'u gecen=0/20; Term-2 acilan=0/20 (Yok) | Ikiz kriz (55% faiz + rezerv yakma + %36 harcama) altinda 2. donem veya skor odulu olup olmadigi test edildi. |
| `E7_EXPECTATIONS_TRUST_BEHAVIORAL` | **FAIL** | r(Trust,Skor)=0.0503 (R2=0.0025), r(Cred,Skor)=0.2829, r(MutfakEnf,TUFE)=1.0 (R2=1.0); |Trust-Cred| ort=14.6/max=24; rejim(N=160): rational=121, mixed=29, adaptive=10, transmissionBroken=10C | Mutfak enflasyonu TUFE ile r=1.0000 kopya; %55 faiz ve %30+ batık kredi altinda Trust/Credibility yuksek kalabiliyor. |

## 4. `@alfa-denetimi` (`5/5 PASS`) & `@beta-denetimi` (`5/5 CERTIFIED_PASS`)

- **Alfa:** A1 SHA-256 tamam, A2 20/20 gerçek Chrome DOM (`0` `stepMacro()`), A3 `242` canlı nokta (`maxDiff=0.05`), A4 `3200/3200` delta (`0` hata), A5 20/20 kart + `160` ikiz kriz çeyreği.

| Beta Test | Sabotaj | Beklenen | Gerçek | Alfa'nın Yakaladığı Ham Kanıt | Sonuç |
| :--- | :--- | :---: | :---: | :--- | :---: |
| `B0_CLEAN_CONTROL` | Yok (Temiz referans SIM-001 & SIM-002 + aktif runner) | `PASS (rc=0)` | `PASS (rc=0)` | A3=242 nokta (maxDiff=0.05), A4=456 delta | **PASS** |
| `B1_NUMERIC_SCORE_SABOTAGE` | SIM-001 Q16 inflation -1.5->-1.1 ve skor 22.2->23.0 | `FAIL (rc!=0)` | `FAIL (rc=1)` | SIM-001: finalReportScore mismatch — live=22.2, chrome=23.0 | SIM-001 Q16 inflation: live=-1.5, chrome=-1.1, diff=0.4000 > tol=0.15 | SIM-001 Q16 inflation: delta inconsistency recorded=0.0, actual(after-before)=0.400000 | **PASS** |
| `B2_1BYTE_INDEX_TAMPER` | live_index.html geçici kopyasına 1 boşluk baytı eklendi | `FAIL (rc!=0)` | `FAIL (rc=1)` | SHA-256 MISMATCH: expected d55cc8eb165be9165144ee999cb7f33db83fe13e2d6618634bacae034ce1d256, got 395cbaccfc70c985f2bf31fe35c512616b7517c648282061568d9e936045910b | **PASS** |
| `B3_TERM2_LOCK_BYPASS` | SIM-002 (US) term2Unlocked=True, quartersPlayed=16 yapıldı | `FAIL (rc!=0)` | `FAIL (rc=1)` | SIM-002: quartersPlayed mismatch — live=8, chrome=16 | SIM-002: term2Unlocked mismatch — live=False, chrome=True | **PASS** |
| `B4_STEPMACRO_BYPASS_INJECTION` | Runner kopyasına sahte stepMacro(state, policy) eklendi | `FAIL (rc!=0)` | `FAIL (rc=1)` | ARCHITECTURE_VIOLATION: Runner contains direct stepMacro() call instead of DOM clicks | **PASS** |
