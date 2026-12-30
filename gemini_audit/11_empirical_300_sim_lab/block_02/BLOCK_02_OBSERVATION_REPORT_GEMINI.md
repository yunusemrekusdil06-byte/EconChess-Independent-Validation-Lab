# BLOK 02 AMPİRİK GÖZLEM RAPORU — ORTODOKS TAYLOR KURALI (`SIM-021` – `SIM-040` | 40/300)

- **Yürütme Modu:** Gerçek `Chrome/156.0.8078.114` CDP DOM tıklamaları — her çeyrek öncesinde sitenin kendi `#btn-apply-taylor-rate` (*Taylor Reçetesini Uygula*) butonuna tıklanmıştır (`240` canlı Taylor butonu tıklaması).
- **Canlı Dosya Mührü (`A1`):** `SHA-256: d55cc8eb165be9165144ee999cb7f33db83fe13e2d6618634bacae034ce1d256` (Birebir doğrulandı).
- **Katman Alfa A4 İç Delta Denetimi:** `4560/4560` delta tutarlı (`0` hata).
- **Toplam Blok Süresi (20 Simülasyon + 20 Anlık GitHub Push):** `176.5 sn`.

## 1. 20 Profilin Ortodoks Taylor Kuralı Sonuç Tablosu (`Q0 → Son Çeyrek`)

| Sim ID | Profil | Ufuk | 2. Dönem | Faiz (`Q0→Son`) | TÜFE (`Q0→Son`) | Büyüme | İşsizlik | CDS (`bp`) | CAR / NPL / NIM | Kred / Güven | Terminal | Final Skor (Not) |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `SIM-021` | `TR` | 16Ç | AÇIK | 36→8 | 30.08→**5.53** | 3→3.37 | 8.3→7.24 | 284→48 | 19.13 / 3.67 / 3.18 | 46 / 88 | `NONE` | **84.9 (A)** |
| `SIM-022` | `US` | 8Ç | KİLİTLİ | 4.25→10.5 | 3.7→**5.74** | 2.9→3.28 | 4→3.67 | 42→548 | 17.92 / 0.72 / 5.17 | 88 / 98 | `NONE` | **56.8 (D)** |
| `SIM-023` | `DE` | 16Ç | AÇIK | 2.75→15 | 2.6→**9.45** | 0.8→3.37 | 3.5→5.58 | 28→412 | 23.04 / 0.6 / 11 | 91 / 10 | `NONE` | **45.2 (F)** |
| `SIM-024` | `GB` | 8Ç | KİLİTLİ | 4→11.5 | 3.6→**6.23** | 1.8→3.79 | 4.7→3.84 | 38→349 | 18.77 / 0.65 / 4.27 | 87 / 98 | `NONE` | **58.4 (D)** |
| `SIM-025` | `JP` | 8Ç | KİLİTLİ | 1.5→12 | 2.5→**6.56** | 1.1→2.08 | 2.5→2.87 | 34→569 | 18.79 / 1.55 / 5.24 | 86 / 98 | `Q5:SOVEREIGN_DEFAULT` | **39.0 (F)** |
| `SIM-026` | `CN` | 8Ç | KİLİTLİ | 3→16.5 | 0.6→**10.33** | 4.5→3.03 | 5.1→4.41 | 64→275 | 20.03 / 2.13 / 11 | 10 / 8 | `NONE` | **63.9 (C)** |
| `SIM-027` | `IT` | 16Ç | AÇIK | 2.75→16 | 5.4→**9.73** | 0.9→2.38 | 6.2→5.13 | 82→574 | 22.97 / 3.19 / 11 | 82 / 10 | `NONE` | **45.5 (F)** |
| `SIM-028` | `FR` | 16Ç | AÇIK | 2.75→17 | 2.8→**10.43** | 1.1→2.82 | 7.4→5.54 | 48→534 | 23.16 / 1.61 / 11 | 86 / 10 | `NONE` | **46.3 (F)** |
| `SIM-029` | `CA` | 8Ç | KİLİTLİ | 2.75→11 | 2.4→**5.96** | 1.7→3.46 | 6.4→4.81 | 36→380 | 18 / 0.6 / 4.41 | 90 / 98 | `NONE` | **58.6 (D)** |
| `SIM-030` | `BR` | 16Ç | AÇIK | 13.75→13 | 4.82→**8** | 2.4→2.39 | 6.8→7.06 | 165→366 | 23.02 / 3.33 / 11 | 98 / 5 | `NONE` | **44.5 (F)** |
| `SIM-031` | `tip1` | 16Ç | AÇIK | 7→6.5 | 8.5→**3.59** | 4.8→4.02 | 5.5→4.34 | 180→34 | 18.09 / 1.47 / 2.99 | 74 / 98 | `NONE` | **92.2 (A+)** |
| `SIM-032` | `tip2` | 8Ç | KİLİTLİ | 38→28.5 | 45→**17.54** | 1.9→0.71 | 10.4→13.74 | 650→489 | 13.54 / 11.65 / 4.35 | 38 / 62 | `NONE` | **46.8 (F)** |
| `SIM-033` | `tip3` | 16Ç | AÇIK | 5.5→11.5 | 6.2→**7.07** | 0.9→2.24 | 11.8→6.99 | 320→416 | 20.22 / 6.08 / 11 | 56 / 5 | `NONE` | **48.5 (F)** |
| `SIM-034` | `tip4` | 16Ç | AÇIK | 12→6.5 | 14→**4.1** | 3.1→4.47 | 8.6→2.24 | 240→53 | 19.87 / 2.54 / 3.12 | 52 / 98 | `NONE` | **94.0 (A+)** |
| `SIM-035` | `tip5` | 16Ç | AÇIK | 8→7.5 | 9→**3.81** | 3.6→4.25 | 6.2→3.79 | 190→38 | 17.71 / 1.56 / 2.99 | 68 / 98 | `NONE` | **94.0 (A+)** |
| `SIM-036` | `tip6` | 16Ç | AÇIK | 0.25→8.5 | 0.2→**4.75** | 0.5→1.63 | 2.6→4.29 | 60→531 | 22.92 / 3.52 / 11 | 86 / 10 | `Q16:SOVEREIGN_DEFAULT` | **18.3 (F)** |
| `SIM-037` | `hist_2001` | 8Ç | KİLİTLİ | 58→38.5 | 54.4→**24.01** | -5.7→0.32 | 10.6→15.13 | 820→536 | 11.96 / 19.92 / 3.55 | 40 / 52 | `NONE` | **28.1 (F)** |
| `SIM-038` | `hist_1970s` | 8Ç | KİLİTLİ | 9.5→11 | 13.5→**7.86** | -0.6→2.5 | 8.8→8.63 | 210→249 | 15.35 / 4.23 / 3.98 | 44 / 68 | `NONE` | **55.8 (D)** |
| `SIM-039` | `hist_2008` | 8Ç | KİLİTLİ | 1.25→12.5 | 1.4→**7.53** | -3.2→3.32 | 10.1→6.39 | 340→542 | 17.26 / 7.35 / 11 | 15 / 11 | `NONE` | **37.3 (F)** |
| `SIM-040` | `hist_2022` | 8Ç | KİLİTLİ | 5.5→10 | 11.2→**6.51** | 2.4→2.82 | 4.4→5.93 | 260→344 | 16.8 / 3.44 / 4.4 | 72 / 88 | `NONE` | **56.8 (D)** |

## 2. Blok 02 Ampirik Gözlemler (Sabit Hold vs. Ortodoks Taylor Kuralı)

- **2. Dönem Açılma Oranı:** `10/20` profil Q8 eşiğini geçip 16 çeyreğe ulaştı.
- **A / A+ Alan Profiller:** TR (84.9/A), tip1 (92.2/A+), tip4 (94.0/A+), tip5 (94.0/A+).
- **F Alan Profiller:** DE (45.2/F), JP (39.0/F), IT (45.5/F), FR (46.3/F), BR (44.5/F), tip2 (46.8/F), tip3 (48.5/F), tip6 (18.3/F), hist_2001 (28.1/F), hist_2008 (37.3/F).
- **Terminal Çöküş Görenler:** JP (Q5:SOVEREIGN_DEFAULT), tip6 (Q16:SOVEREIGN_DEFAULT).
- **CAR %25 Tavanına Yapışanlar (`MI-001`/`MI-039`/`MI-040`):** Yok.
- **NPL %0.6 Tabanına İnenler:** DE, GB, CA.
- **Ana Teşhis:** Sitenin kendi **Taylor Reçetesini Uygula** butonu Türkiye ve gelişmekte olan profillerde enflasyonu hızla çıpalarken, yüksek kamu harcamalı gelişmiş G20 ülkelerinde (`MI-024` sabit `%26` maliye çıpası yüzünden) yalnızca faiz artırımı bütçe açığı şokunu dengeleyememekte; faiz yüksek seviyelere tırmanırken bankacılık `CAR` değeri yine tavan bandına yapışmaktadır.
