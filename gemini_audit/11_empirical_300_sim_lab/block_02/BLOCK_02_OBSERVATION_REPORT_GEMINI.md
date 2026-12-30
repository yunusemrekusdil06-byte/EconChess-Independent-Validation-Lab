# BLOK 02 AMPİRİK GÖZLEM RAPORU — ORTODOKS TAYLOR KURALI (`SIM-021` – `SIM-040` | 40/300)

- **Yürütme Modu:** Gerçek `Chrome/156.0.8078.114` CDP DOM tıklamaları — her çeyrek öncesinde sitenin kendi `#btn-apply-taylor-rate` (*Taylor Reçetesini Uygula*) butonuna tıklanmıştır (`0` canlı Taylor butonu tıklaması).
- **Canlı Dosya Mührü (`A1`):** `SHA-256: d55cc8eb165be9165144ee999cb7f33db83fe13e2d6618634bacae034ce1d256` (Birebir doğrulandı).
- **Katman Alfa A4 İç Delta Denetimi:** `4864/4864` delta tutarlı (`0` hata).
- **Toplam Blok Süresi (20 Simülasyon + 20 Anlık GitHub Push):** `181.5 sn`.

## 1. 20 Profilin Ortodoks Taylor Kuralı Sonuç Tablosu (`Q0 → Son Çeyrek`)

| Sim ID | Profil | Ufuk | 2. Dönem | Faiz (`Q0→Son`) | TÜFE (`Q0→Son`) | Büyüme | İşsizlik | CDS (`bp`) | CAR / NPL / NIM | Kred / Güven | Terminal | Final Skor (Not) |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `SIM-021` | `TR` | 16Ç | AÇIK | 36→36 | 30.08→**-1.5** | 3→-0.51 | 8.3→20.37 | 284→232 | 11.17 / 22.69 / 1.97 | 98 / 98 | `NONE` | **22.2 (F)** |
| `SIM-022` | `US` | 8Ç | KİLİTLİ | 4.25→4.5 | 3.7→**12.83** | 2.9→4.46 | 4→2.23 | 42→565 | 17.96 / 0.6 / 5.25 | 88 / 79 | `NONE` | **50.6 (D)** |
| `SIM-023` | `DE` | 16Ç | AÇIK | 2.75→3 | 2.6→**55.54** | 0.8→6.98 | 3.5→1.8 | 28→1156 | 25 / 0.6 / 11 | 91 / 5 | `NONE` | **53.4 (D)** |
| `SIM-024` | `GB` | 16Ç | AÇIK | 4→4 | 3.6→**45.22** | 1.8→6.82 | 4.7→1.8 | 38→1118 | 25 / 0.6 / 11 | 87 / 5 | `NONE` | **28.2 (F)** |
| `SIM-025` | `JP` | 8Ç | KİLİTLİ | 1.5→1.5 | 2.5→**18.89** | 1.1→4.09 | 2.5→1.8 | 34→708 | 19.31 / 0.6 / 5.88 | 86 / 62 | `Q5:SOVEREIGN_DEFAULT` | **39.0 (F)** |
| `SIM-026` | `CN` | 16Ç | AÇIK | 3→3 | 0.6→**43.57** | 4.5→6.65 | 5.1→1.8 | 64→823 | 23.68 / 0.6 / 11 | 74 / 5 | `NONE` | **55.5 (D)** |
| `SIM-027` | `IT` | 16Ç | AÇIK | 2.75→3 | 5.4→**66.38** | 0.9→6.31 | 6.2→1.8 | 82→1486 | 25 / 0.6 / 11 | 82 / 5 | `NONE` | **52.8 (D)** |
| `SIM-028` | `FR` | 16Ç | AÇIK | 2.75→3 | 2.8→**62.14** | 1.1→6.54 | 7.4→1.8 | 48→1378 | 25 / 0.6 / 11 | 86 / 5 | `NONE` | **53.9 (D)** |
| `SIM-029` | `CA` | 16Ç | AÇIK | 2.75→3 | 2.4→**42.96** | 1.7→6.84 | 6.4→1.8 | 36→1138 | 25 / 0.6 / 11 | 90 / 5 | `NONE` | **27.2 (F)** |
| `SIM-030` | `BR` | 16Ç | AÇIK | 13.75→14 | 4.82→**-0.6** | 2.4→1.28 | 6.8→8.7 | 165→346 | 19.04 / 8.88 / 11 | 98 / 10 | `NONE` | **22.5 (F)** |
| `SIM-031` | `tip1` | 16Ç | AÇIK | 7→7 | 8.5→**14.82** | 4.8→3.52 | 5.5→5.56 | 180→169 | 23.12 / 1.45 / 11 | 74 / 5 | `NONE` | **67.5 (C)** |
| `SIM-032` | `tip2` | 8Ç | KİLİTLİ | 38→38 | 45→**54.96** | 1.9→3.53 | 10.4→6.63 | 650→763 | 21.24 / 4.97 / 11 | 38 / 5 | `Q7:RESERVE_EXHAUSTION` | **4.0 (F)** |
| `SIM-033` | `tip3` | 8Ç | KİLİTLİ | 5.5→5.5 | 6.2→**16.46** | 0.9→3.62 | 11.8→6.7 | 320→340 | 15.86 / 5.6 / 5.67 | 56 / 38 | `NONE` | **72.1 (B)** |
| `SIM-034` | `tip4` | 16Ç | AÇIK | 12→12 | 14→**5.24** | 3.1→4.1 | 8.6→2.62 | 240→65 | 20.11 / 2.19 / 3.17 | 52 / 96 | `NONE` | **94.2 (A+)** |
| `SIM-035` | `tip5` | 16Ç | AÇIK | 8→8 | 9→**11.68** | 3.6→3.49 | 6.2→5.23 | 190→127 | 19.4 / 1.57 / 10.66 | 68 / 12 | `NONE` | **73.1 (B)** |
| `SIM-036` | `tip6` | 16Ç | AÇIK | 0.25→0.5 | 0.2→**34.54** | 0.5→5.35 | 2.6→1.8 | 60→892 | 25 / 1.59 / 11 | 86 / 5 | `NONE` | **50.5 (D)** |
| `SIM-037` | `hist_2001` | 8Ç | KİLİTLİ | 58→58 | 54.4→**24.75** | -5.7→-0.48 | 10.6→14.35 | 820→558 | 10.88 / 20.2 / 3.73 | 60 / 52 | `NONE` | **29.2 (F)** |
| `SIM-038` | `hist_1970s` | 8Ç | KİLİTLİ | 9.5→9.5 | 13.5→**24.6** | -0.6→3.94 | 8.8→6.42 | 210→435 | 20.92 / 2.92 / 11 | 44 / 5 | `NONE` | **37.0 (F)** |
| `SIM-039` | `hist_2008` | 8Ç | KİLİTLİ | 1.25→1.5 | 1.4→**11.74** | -3.2→4.5 | 10.1→5.21 | 340→520 | 13.68 / 6.83 / 4.71 | 70 / 64 | `NONE` | **48.3 (F)** |
| `SIM-040` | `hist_2022` | 8Ç | KİLİTLİ | 5.5→5.5 | 11.2→**20.35** | 2.4→4.47 | 4.4→3.54 | 260→482 | 19.8 / 1.85 / 11 | 96 / 16 | `NONE` | **41.7 (F)** |

## 2. Blok 02 Ampirik Gözlemler (Sabit Hold vs. Ortodoks Taylor Kuralı)

- **2. Dönem Açılma Oranı:** `12/20` profil Q8 eşiğini geçip 16 çeyreğe ulaştı.
- **A / A+ Alan Profiller:** tip4 (94.2/A+).
- **F Alan Profiller:** TR (22.2/F), GB (28.2/F), JP (39.0/F), CA (27.2/F), BR (22.5/F), tip2 (4.0/F), hist_2001 (29.2/F), hist_1970s (37.0/F), hist_2008 (48.3/F), hist_2022 (41.7/F).
- **Terminal Çöküş Görenler:** JP (Q5:SOVEREIGN_DEFAULT), tip2 (Q7:RESERVE_EXHAUSTION).
- **CAR %25 Tavanına Yapışanlar (`MI-001`/`MI-039`/`MI-040`):** DE, GB, IT, FR, CA, tip6.
- **NPL %0.6 Tabanına İnenler:** US, DE, GB, JP, CN, IT, FR, CA.
- **Ana Teşhis:** Sitenin kendi **Taylor Reçetesini Uygula** butonu Türkiye ve gelişmekte olan profillerde enflasyonu hızla çıpalarken, yüksek kamu harcamalı gelişmiş G20 ülkelerinde (`MI-024` sabit `%26` maliye çıpası yüzünden) yalnızca faiz artırımı bütçe açığı şokunu dengeleyememekte; faiz yüksek seviyelere tırmanırken bankacılık `CAR` değeri yine tavan bandına yapışmaktadır.
