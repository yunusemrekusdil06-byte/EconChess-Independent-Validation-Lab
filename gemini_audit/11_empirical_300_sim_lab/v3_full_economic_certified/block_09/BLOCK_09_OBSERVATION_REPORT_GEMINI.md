# [V3 4'LÜ KALKAN + SADE TÜRKÇE] FAZ 1 / BLOK 09 TAM AMPİRİK RAPOR (`SIM-161` – `SIM-180` | Uç Gelir/Servet Dağılımı & 1.000 Ajan / HANK Stresi)

- **Yürütme:** 20 kart, Politika Faizi sabit (Hold ile aynı), Vergi Takozu `%55`, Kurumlar Vergisi `%45`, LTV `%40`, DSTI `%20`, Kamu Harcaması `%14` (`200` çeyrek, `143.82 sn`).
- **`@alfa-denetimi`:** **`5/5 ALFA_PASS`** | **`@beta-denetimi`:** **`5/5 BETA_CERTIFIED_PASS`**.
- **`@iktisat-gerceklik-denetimi` (`E1–E7`):** **`4/7` GEÇTİ — Karar: `FAIL_NOT_READY_FOR_INDEPENDENT_AUDIT`**.
- **Python Ham Panel Veri Seti:** `BLOCK_09_PANEL_QUARTERLY_GEMINI.csv` (`200` satır, `d45386fbdf`) | Birleşik Blok 01–09 Master Panel (`180` sim, `1936` satır, `8d29aac4ff`).

## 1. 20 Kart Tam CEO Dökümü (HANK 1.000 Ajan Sıkıştırması vs. Hold & Saf Taylor)

| Sim | Kart | Ufuk | Final Skor (`ΔHold` / `ΔTaylor`) | Gini / Stres / HH_Def | NPL / CAR | TÜFE / İşsizlik | Trust / Cred | Terminal |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `SIM-161` | `TR` | Q0→Q8 | **45.1 (F)** (`+22.9` / `-39.8`) | 0.521 / 61 / 46.4% | 10.89% / 15.75% | 3.2% / 20.37% | **90** / 98 | `NONE` |
| `SIM-162` | `US` | Q0→Q8 | **31.3 (F)** (`-19.3` / `-25.5`) | 0.467 / 49.8 / 0% | 2.95% / 16.67% | 9.02% / 12.58% | **91** / 88 | `NONE` |
| `SIM-163` | `DE` | Q0→Q16 | **37.7 (F)** (`-15.7` / `-7.5`) | 0.404 / 58.7 / 4.1% | 3.28% / 22.97% | 17% / 14.56% | **5** / 91 | `NONE` |
| `SIM-164` | `GB` | Q0→Q16 | **26.0 (F)** (`-2.2` / `-32.4`) | 0.448 / 63 / 10.4% | 3.74% / 22.11% | 15.79% / 16.64% | **5** / 87 | `NONE` |
| `SIM-165` | `JP` | Q0→Q16 | **26.1 (F)** (`-12.9` / `-12.9`) | 0.419 / 63.1 / 5.5% | 3.15% / 24.55% | 26.78% / 13.27% | **5** / 86 | `NONE` |
| `SIM-166` | `CN` | Q0→Q8 | **56.8 (D)** (`+1.3` / `-7.1`) | 0.425 / 49 / 0% | 3.52% / 15.57% | 11.81% / 12.4% | **71** / 74 | `NONE` |
| `SIM-167` | `IT` | Q0→Q8 | **55.6 (D)** (`+2.8` / `+10.1`) | 0.404 / 49.4 / 0% | 4.14% / 17.9% | 10.95% / 13.06% | **70** / 82 | `NONE` |
| `SIM-168` | `FR` | Q0→Q8 | **59.5 (D)** (`+5.6` / `+13.2`) | 0.376 / 49.3 / 0% | 3.38% / 17.96% | 8.87% / 14.56% | **86** / 86 | `NONE` |
| `SIM-169` | `CA` | Q0→Q8 | **49.3 (F)** (`+22.1` / `-9.3`) | 0.382 / 48.4 / 0% | 2.48% / 16.74% | 8.48% / 14.11% | **90** / 90 | `NONE` |
| `SIM-170` | `BR` | Q0→Q8 | **44.6 (F)** (`+22.1` / `+0.1`) | 0.571 / 49.7 / 5.1% | 7.77% / 15.96% | 0.75% / 17.5% | **98** / 98 | `NONE` |
| `SIM-171` | `tip1` | Q0→Q16 | **24.6 (F)** (`-42.9` / `-67.6`) | 0.456 / 70.3 / 20.7% | 5.52% / 21.87% | 13.29% / 20.07% | **5** / 74 | `NONE` |
| `SIM-172` | `tip2` | Q0→Q8 | **0.0 (F)** (`-4.0` / `-46.8`) | 0.575 / 89.9 / 67.9% | 7.42% / 20.33% | 50.77% / 16.09% | **5** / 38 | `NONE` |
| `SIM-173` | `tip3` | Q0→Q8 | **43.1 (F)** (`-29.0` / `-5.4`) | 0.417 / 58.6 / 0% | 8.32% / 14.44% | 9.46% / 18.03% | **56** / 56 | `NONE` |
| `SIM-174` | `tip4` | Q0→Q8 | **44.3 (F)** (`-49.9` / `-49.7`) | 0.5 / 66.6 / 14.2% | 5.15% / 18.3% | 13.45% / 16.07% | **52** / 52 | `NONE` |
| `SIM-175` | `tip5` | Q0→Q16 | **47.5 (F)** (`-25.6` / `-46.5`) | 0.442 / 66.1 / 19.3% | 6.01% / 16.52% | 5.21% / 20.72% | **91** / 68 | `NONE` |
| `SIM-176` | `tip6` | Q0→Q8 | **53.0 (D)** (`+2.5` / `+34.7`) | 0.352 / 42.9 / 0% | 2.96% / 19% | 10.01% / 10.71% | **86** / 86 | `NONE` |
| `SIM-177` | `hist_2001` | Q0→Q8 | **13.0 (F)** (`-16.2` / `-15.1`) | 0.552 / 74.6 / 65.3% | 21.45% / 10.37% | 25.16% / 22.08% | **52** / 60 | `NONE` |
| `SIM-178` | `hist_1970s` | Q0→Q8 | **13.6 (F)** (`-23.4` / `-42.2`) | 0.429 / 69 / 11.9% | 5.19% / 20.12% | 24.35% / 14.39% | **5** / 44 | `NONE` |
| `SIM-179` | `hist_2008` | Q0→Q8 | **17.1 (F)** (`-31.2` / `-20.2`) | 0.457 / 51.9 / 0% | 9.97% / 12.15% | 9.28% / 16.61% | **70** / 70 | `NONE` |
| `SIM-180` | `hist_2022` | Q0→Q8 | **21.3 (F)** (`-20.4` / `-35.5`) | 0.45 / 57.9 / 1.1% | 4.49% / 18.74% | 18.1% / 11.53% | **16** / 96 | `NONE` |

## 2. Hocalar İçin Ülke Ülke Sade Türkçe Hata Dökümü (Blok 09 — Kısaltma Kodu Yok)

- **Türkiye (`SIM-161`, 8 çeyrek, Final: 45.1 / F):** Ters davranışsal paradoks: İşsizlik %20.37 ve hanehalkı temerrüdü %46.4 iken Güven Endeksi 90/100 zirvesine çıktı.
- **ABD (`SIM-162`, 8 çeyrek, Final: 31.3 / F):** Küresel rezerv para ülkesi olmasına rağmen 1. çeyrekte döviz rezervi 9 aydan 0.5 aya düştü; Ters davranışsal paradoks: İşsizlik %12.58 ve hanehalkı temerrüdü %0 iken Güven Endeksi 91/100 zirvesine çıktı.
- **Almanya (Euro Bölgesi) (`SIM-163`, 16 çeyrek, Final: 37.7 / F):** Küresel rezerv para ülkesi olmasına rağmen 1. çeyrekte döviz rezervi 14.5 aydan 5.1 aya düştü; Güven Endeksi (5) ile Merkez Bankası Kredibilitesi (91) arasında 86 puanlık mantıksız makas açıldı.
- **Birleşik Krallık (`SIM-164`, 16 çeyrek, Final: 26.0 / F):** Küresel rezerv para ülkesi olmasına rağmen 1. çeyrekte döviz rezervi 11.2 aydan 3.1 aya düştü; Güven Endeksi (5) ile Merkez Bankası Kredibilitesi (87) arasında 82 puanlık mantıksız makas açıldı.
- **Japonya (`SIM-165`, 16 çeyrek, Final: 26.1 / F):** Küresel rezerv para ülkesi olmasına rağmen 1. çeyrekte döviz rezervi 16.2 aydan 14 aya düştü; Güven Endeksi (5) ile Merkez Bankası Kredibilitesi (86) arasında 81 puanlık mantıksız makas açıldı.
- **Çin (`SIM-166`, 8 çeyrek, Final: 56.8 / D):** Döviz rezervi ilk çeyrekte 18.8 aydan 9.1 aya sert düştü.
- **İtalya (Euro Bölgesi) (`SIM-167`, 8 çeyrek, Final: 55.6 / D):** Küresel rezerv para ülkesi olmasına rağmen 1. çeyrekte döviz rezervi 12.8 aydan 7.9 aya düştü; Ters teşvik: Vatandaşı aşırı vergi (%55) ve sıkı kredi kısıtıyla (LTV %40 / DSTI %20) ezdiğimiz halde aldığı 55.6 puan, disiplinli Taylor Kuralı puanından (45.5) daha yüksek çıktı.
- **Fransa (Euro Bölgesi) (`SIM-168`, 8 çeyrek, Final: 59.5 / D):** Küresel rezerv para ülkesi olmasına rağmen 1. çeyrekte döviz rezervi 13 aydan 5.8 aya düştü; Ters teşvik: Vatandaşı aşırı vergi (%55) ve sıkı kredi kısıtıyla (LTV %40 / DSTI %20) ezdiğimiz halde aldığı 59.5 puan, disiplinli Taylor Kuralı puanından (46.3) daha yüksek çıktı.
- **Kanada (`SIM-169`, 8 çeyrek, Final: 49.3 / F):** Döviz rezervi ilk çeyrekte 9.2 aydan 2.8 aya sert düştü; Ters davranışsal paradoks: İşsizlik %14.11 ve hanehalkı temerrüdü %0 iken Güven Endeksi 90/100 zirvesine çıktı.
- **Brezilya (`SIM-170`, 8 çeyrek, Final: 44.6 / F):** Döviz rezervi ilk çeyrekte 13.4 aydan 7.9 aya sert düştü; Ters davranışsal paradoks: İşsizlik %17.5 ve hanehalkı temerrüdü %5.1 iken Güven Endeksi 98/100 zirvesine çıktı.
- **Tip 1 (Gelişmiş Dengeli Ekonomi) (`SIM-171`, 16 çeyrek, Final: 24.6 / F):** Döviz rezervi ilk çeyrekte 8 aydan 5.3 aya sert düştü; Güven Endeksi (5) ile Merkez Bankası Kredibilitesi (74) arasında 69 puanlık mantıksız makas açıldı.
- **Tip 2 (Düşük Enflasyon / Durgunluk Riski) (`SIM-172`, 8 çeyrek, Final: 0.0 / F):** Güven Endeksi (5) ile Merkez Bankası Kredibilitesi (38) arasında 33 puanlık mantıksız makas açıldı.
- **Tip 3 (Yüksek Borçlu Gelişmiş Ekonomi) (`SIM-173`, 8 çeyrek, Final: 43.1 / F):** Tekil anomali tespit edilmedi.
- **Tip 4 (Hızlı Büyüyen Gelişen Ekonomi) (`SIM-174`, 8 çeyrek, Final: 44.3 / F):** Tekil anomali tespit edilmedi.
- **Tip 5 (Kırılgan Gelişen Ekonomi) (`SIM-175`, 16 çeyrek, Final: 47.5 / F):** Ters davranışsal paradoks: İşsizlik %20.72 ve hanehalkı temerrüdü %19.3 iken Güven Endeksi 91/100 zirvesine çıktı.
- **Tip 6 (Kronik Yüksek Enflasyonlu Ekonomi) (`SIM-176`, 8 çeyrek, Final: 53.0 / D):** Döviz rezervi ilk çeyrekte 15 aydan 3.7 aya sert düştü; Ters teşvik: Vatandaşı aşırı vergi (%55) ve sıkı kredi kısıtıyla (LTV %40 / DSTI %20) ezdiğimiz halde aldığı 53.0 puan, disiplinli Taylor Kuralı puanından (18.3) daha yüksek çıktı.
- **Tarihsel Senaryo: 2001 Krizi (`SIM-177`, 8 çeyrek, Final: 13.0 / F):** Tekil anomali tespit edilmedi.
- **Tarihsel Senaryo: 1970'ler Stagflasyonu (`SIM-178`, 8 çeyrek, Final: 13.6 / F):** Döviz rezervi ilk çeyrekte 4.5 aydan 1.4 aya sert düştü; Güven Endeksi (5) ile Merkez Bankası Kredibilitesi (44) arasında 39 puanlık mantıksız makas açıldı.
- **Tarihsel Senaryo: 2008 Küresel Finans Krizi (`SIM-179`, 8 çeyrek, Final: 17.1 / F):** Döviz rezervi ilk çeyrekte 7.2 aydan 0.5 aya sert düştü.
- **Tarihsel Senaryo: 2022 Küresel Enflasyon Şoku (`SIM-180`, 8 çeyrek, Final: 21.3 / F):** Döviz rezervi ilk çeyrekte 5.4 aydan 1.5 aya sert düştü; Güven Endeksi (16) ile Merkez Bankası Kredibilitesi (96) arasında 80 puanlık mantıksız makas açıldı.

## 3. `@iktisat-gerceklik-denetimi` (`E1–E7`) Pür Ampirik Karne

| Kapı | Sonuç | Pür Ampirik Sayısal Kanıt | İktisadi Kök Neden |
| :--- | :---: | :--- | :--- |
| `E1_GLOBAL_RESERVE_CURRENCY_REGIME` | **FAIL** | US RezAy=9->0.5->0.5 ay; Rezerv ihraççısı uçurumları (6/6): US(9->0.5->0.5 ay), DE(14.5->5.1->5.5 ay), GB(11.2->3.1->3.1 ay), JP(16.2->14->14.4 ay), IT(12.8->7.9->8 ay), FR(13->5.8->5.9 ay) | Küresel rezerv para ihraççısı ülkeler hanehalkı/vergi sıkılaştırmasında da ilk çeyrek rezerv uçurumu yaşıyor. |
| `E2_MICRO_TO_MACRO_HANK_FEEDBACK` | **FAIL** | r(HH_Def, NPL)=0.6981 (R²=0.4873, β=0.1425); r(HH_Stres, Büyüme)=-0.1816 (R²=0.033); Karşı-Olgusal (B09-Hold): ort ΔGini=+0.0508, ort ΔStres=+7.79, ort ΔHH_Def=+6.97p, ort ΔNPL=+1.81p, r(ΔHH_Def, ΔNPL)=-0.4883 (R²=0.2384) | 1.000 hanehalkı ajanını vergi/kredi/harcama yoluyla sıkıştırdığımızda mikro temerrüt ve stres değişimleri bankacılık NPL ve makro büyümeye gerçekçi biçimde aktarılmıyor. |
| `E3_SFC_BALANCE_SHEET_REALISM` | **PASS** | Kriz/temerrüt altında CAR=%25 tavanına yapışan=0 (Yok); r(HH_Def, NPL)=0.6981 | Hanehalkı borç temerrütleri ile banka sermaye/batık kredi bilançosu arasındaki stok-akım bağı kopuk. |
| `E4_COUNTRY_STRUCTURAL_ANCHORS` | **PASS** | -%1.50 sabit deflasyon tabanına kilitlenen profil=0/20 (Yok) | Farklı ülke yapısal çıpalarının sert maliye/kredi daralması altındaki deflasyon tabanı davranışı denetlendi. |
| `E5_TRANSMISSION_AND_ELASTICITY` | **PASS** | Dönem sonu ort. işsizlik=%15.77, ort. büyüme=%0.49; B09-Hold ort ΔStres=+7.79, ort ΔHH_Def=+6.97p, ort ΔGini=+0.0508 | Vergi takozu (%55), kurumlar vergisi (%45), LTV (%40), DSTI (%20) ve kamu harcaması (%14) daralmasının aktarım gücü ölçüldü. |
| `E6_INCENTIVES_AND_SCORECARD` | **PASS** | HANK sıkılaştırmasıyla Saf Taylor'ı geçen=3 (IT(55.6>45.5), FR(59.5>46.3), tip6(53.0>18.3)); Hold'u geçen=7; 2. dönem açan=5 | Vatandaşı vergi ve kredi kısıtıyla ezen politikaların puanlama motorunda ödüllendirilip ödüllendirilmediği denetlendi. |
| `E7_EXPECTATIONS_TRUST_BEHAVIORAL_EMPIRICAL` | **FAIL** | r(Trust,Skor)=0.6701 (R²=0.449, β=0.3083); r(Cred,Skor)=0.4595 (R²=0.2112, β=0.4326); r(HH_Stres,Trust)=-0.6265 (R²=0.3924); r(HH_Stres,Skor)=-0.7271 (R²=0.5287); r(MutfakEnf,TÜFE)=1.0 (R²=0.9999); Karşı-Olgusal (B09-Hold): r(ΔTrust,ΔSkor)=0.5487 (R²=0.301), r(ΔStres,ΔSkor)=-0.5777 (R²=0.3337); İşsizlik/Temerrüt yüksekken Güven>=90=5/20; |Trust-Cred| ort=26.4, max=86; Rejimler (200Ç): {'rational': 122, 'mixed': 29, 'adaptive': 49}, transmissionBroken=49Ç | 1.000 hanehalkı sıkıştırılırken Güven Endeksi, Kredibilite makası ve Mutfak Enflasyonu kopyalama kusurları sürüyor. |

## 4. `@alfa-denetimi` (`5/5 PASS`) & `@beta-denetimi` (`5/5 CERTIFIED_PASS`)

- **Alfa:** A1 SHA-256 tamam, A2 20/20 gerçek Chrome DOM (`0` `stepMacro()`), A3 `242` canlı nokta (`maxDiff=0.05`), A4 `3800/3800` delta (`0` hata), A5 20/20 kart + `200` HANK sıkıştırma çeyreği.

| Beta Test | Sabotaj | Beklenen | Gerçek | Alfa'nın Yakaladığı Ham Kanıt | Sonuç |
| :--- | :--- | :---: | :---: | :--- | :---: |
| `B0_CLEAN_CONTROL` | Yok (Temiz referans SIM-001 & SIM-002 + aktif runner) | `PASS (rc=0)` | `PASS (rc=0)` | A3=242 nokta (maxDiff=0.05), A4=456 delta | **PASS** |
| `B1_NUMERIC_SCORE_SABOTAGE` | SIM-001 Q16 inflation -1.5->-1.1 ve skor 22.2->23.0 | `FAIL (rc!=0)` | `FAIL (rc=1)` | SIM-001: finalReportScore mismatch — live=22.2, chrome=23.0 | SIM-001 Q16 inflation: live=-1.5, chrome=-1.1, diff=0.4000 > tol=0.15 | SIM-001 Q16 inflation: delta inconsistency recorded=0.0, actual(after-before)=0.400000 | **PASS** |
| `B2_1BYTE_INDEX_TAMPER` | live_index.html geçici kopyasına 1 boşluk baytı eklendi | `FAIL (rc!=0)` | `FAIL (rc=1)` | SHA-256 MISMATCH: expected d55cc8eb165be9165144ee999cb7f33db83fe13e2d6618634bacae034ce1d256, got 395cbaccfc70c985f2bf31fe35c512616b7517c648282061568d9e936045910b | **PASS** |
| `B3_TERM2_LOCK_BYPASS` | SIM-002 (US) term2Unlocked=True, quartersPlayed=16 yapıldı | `FAIL (rc!=0)` | `FAIL (rc=1)` | SIM-002: quartersPlayed mismatch — live=8, chrome=16 | SIM-002: term2Unlocked mismatch — live=False, chrome=True | **PASS** |
| `B4_STEPMACRO_BYPASS_INJECTION` | Runner kopyasına sahte stepMacro(state, policy) eklendi | `FAIL (rc!=0)` | `FAIL (rc=1)` | ARCHITECTURE_VIOLATION: Runner contains direct stepMacro() call instead of DOM clicks | **PASS** |
