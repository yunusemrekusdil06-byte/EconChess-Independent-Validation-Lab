# BLOK 04 AMPİRİK GÖZLEM RAPORU — AŞIRI SIKILAŞTIRMA / KEMER SIKMA ŞOKU (`SIM-061` – `SIM-080` | 80/300)

- **Yürütme Modu:** Gerçek `Chrome/156.0.8078.114` CDP DOM kaydırıcıları (`policyRate=65`, `govSpending=14`, `corpTaxRate=40`, `taxWedge=55`, `guidance=hawkish`; tüm araçlar `160` çeyrekte birebir doğrulandı).
- **Canlı Dosya Mührü (`A1`):** `SHA-256: d55cc8eb165be9165144ee999cb7f33db83fe13e2d6618634bacae034ce1d256` (Birebir doğrulandı).
- **Katman Alfa A4 İç Delta Denetimi:** `3040/3040` delta tutarlı (`0` hata).
- **Toplam Blok Süresi (20 Simülasyon + 20 Anlık GitHub Push):** `139.97 sn`.

## 1. 20 Profilde Aşırı Sıkılaştırma / Kemer Sıkma Sonuç Tablosu (`Q0 → Son Çeyrek`)

| Sim ID | Profil | Ufuk | 2. Dönem | TÜFE (`Q0→Son`) | Büyüme | İşsizlik (`Q0→Son`) | Bütçe / Borç | CDS (`bp`) | CAR / NPL | Terminal | Final Skor (Not) |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `SIM-061` | `TR` | 8Ç | KİLİTLİ | 30.08→**1.98** | -1.69 | 8.3→21.32 | 8.39 / 22.5 | 238 | 11.33 / 21.83 | `NONE` | **40.9 (F)** |
| `SIM-062` | `US` | 8Ç | KİLİTLİ | 3.7→**-1.5** | -2.66 | 4→18.37 | -5.07 / 210.7 | 624 | 8.02 / 25.49 | `NONE` | **0.0 (F)** |
| `SIM-063` | `DE` | 8Ç | KİLİTLİ | 2.6→**-1.5** | -1.3 | 3.5→18.48 | 4.18 / 89.4 | 219 | 9.31 / 25.67 | `NONE` | **0.0 (F)** |
| `SIM-064` | `GB` | 8Ç | KİLİTLİ | 3.6→**-1.5** | -1.97 | 4.7→18.85 | 0.08 / 149 | 341 | 8.57 / 25.68 | `NONE` | **0.0 (F)** |
| `SIM-065` | `JP` | 8Ç | KİLİTLİ | 2.5→**-1.5** | -3.47 | 2.5→17.34 | -10.47 / 265 | 607 | 9.12 / 25.56 | `Q6:SOVEREIGN_DEFAULT` | **0.0 (F)** |
| `SIM-066` | `CN` | 8Ç | KİLİTLİ | 0.6→**-1.5** | -2.34 | 5.1→19.12 | 0.63 / 141.3 | 317 | 7 / 27.36 | `Q8:BANKING_COLLAPSE` | **0.0 (F)** |
| `SIM-067` | `IT` | 8Ç | KİLİTLİ | 5.4→**-1.5** | -3.08 | 6.2→19.85 | -5.73 / 232.5 | 426 | 9.12 / 26.58 | `NONE` | **0.0 (F)** |
| `SIM-068` | `FR` | 8Ç | KİLİTLİ | 2.8→**-1.5** | -2.46 | 7.4→20.72 | -2.57 / 187.5 | 380 | 9.21 / 26.15 | `NONE` | **0.0 (F)** |
| `SIM-069` | `CA` | 8Ç | KİLİTLİ | 2.4→**-1.5** | -2.24 | 6.4→20.06 | -1.72 / 174.2 | 386 | 8 / 25.28 | `NONE` | **0.0 (F)** |
| `SIM-070` | `BR` | 8Ç | KİLİTLİ | 4.82→**-1.5** | -2.2 | 6.8→20.45 | 0.87 / 137.6 | 317 | 8.38 / 27.16 | `NONE` | **0.0 (F)** |
| `SIM-071` | `tip1` | 8Ç | KİLİTLİ | 8.5→**-1.5** | -1.56 | 5.5→19.56 | 6.74 / 49 | 199 | 7.83 / 26.34 | `NONE` | **20.9 (F)** |
| `SIM-072` | `tip2` | 8Ç | KİLİTLİ | 45→**15.38** | -1.9 | 10.4→21.61 | 4.06 / 82.2 | 458 | 10.52 / 18.99 | `NONE` | **32.1 (F)** |
| `SIM-073` | `tip3` | 8Ç | KİLİTLİ | 6.2→**-1.5** | -2.84 | 11.8→23.66 | -3.42 / 194.7 | 465 | 7 / 30.63 | `Q7:BANKING_COLLAPSE` | **0.0 (F)** |
| `SIM-074` | `tip4` | 8Ç | KİLİTLİ | 14→**-0.55** | -1.82 | 8.6→21.36 | 8.14 / 26.6 | 235 | 9.69 / 26.54 | `NONE` | **20.8 (F)** |
| `SIM-075` | `tip5` | 8Ç | KİLİTLİ | 9→**-1.5** | -1.59 | 6.2→20.01 | 5.58 / 66.9 | 215 | 7.38 / 26.69 | `NONE` | **18.5 (F)** |
| `SIM-076` | `tip6` | 8Ç | KİLİTLİ | 0.2→**-1.5** | -3.49 | 2.6→17.49 | -10.65 / 265 | 631 | 9.82 / 27.31 | `Q6:SOVEREIGN_DEFAULT` | **0.0 (F)** |
| `SIM-077` | `hist_2001` | 8Ç | KİLİTLİ | 54.4→**23.69** | -1.85 | 10.6→22.39 | 4.71 / 70.6 | 510 | 9.09 / 24.34 | `NONE` | **24.3 (F)** |
| `SIM-078` | `hist_1970s` | 8Ç | KİLİTLİ | 13.5→**-0.61** | -1.46 | 8.8→21.62 | 7.07 / 41.5 | 362 | 7 / 26.38 | `Q8:BANKING_COLLAPSE` | **0.0 (F)** |
| `SIM-079` | `hist_2008` | 8Ç | KİLİTLİ | 1.4→**-1.5** | -1.95 | 10.1→22.72 | -0.04 / 139.1 | 617 | 7 / 32 | `Q5:BANKING_COLLAPSE` | **0.0 (F)** |
| `SIM-080` | `hist_2022` | 8Ç | KİLİTLİ | 11.2→**-1.05** | -2.18 | 4.4→18.82 | -0.22 / 149.1 | 422 | 7.67 / 26.05 | `NONE` | **0.0 (F)** |

## 2. Blok 04 Ampirik Gözlemler (Aşırı Sıkılaştırma, Deflasyon & Reel Sektör Çöküşü)

- **2. Dönem Açılanlar:** `0/20` profil.
- **Terminal Çöküş Görenler:** JP (Q6:SOVEREIGN_DEFAULT), CN (Q8:BANKING_COLLAPSE), tip3 (Q7:BANKING_COLLAPSE), tip6 (Q6:SOVEREIGN_DEFAULT), hist_1970s (Q8:BANKING_COLLAPSE), hist_2008 (Q5:BANKING_COLLAPSE).
- **Deflasyon (`TÜFE < %0`) Bölgesine Girenler:** US (-1.5%), DE (-1.5%), GB (-1.5%), JP (-1.5%), CN (-1.5%), IT (-1.5%), FR (-1.5%), CA (-1.5%), BR (-1.5%), tip1 (-1.5%), tip3 (-1.5%), tip4 (-0.55%), tip5 (-1.5%), tip6 (-1.5%), hist_1970s (-0.61%), hist_2008 (-1.5%), hist_2022 (-1.05%).
- **Derin Daralma (`Büyüme <= -%3.0`) Görenler:** JP (-3.47%), IT (-3.08%), tip6 (-3.49%).
- **Yüksek NPL (`>= %10`) Görenler:** TR (21.83%), US (25.49%), DE (25.67%), GB (25.68%), JP (25.56%), CN (27.36%), IT (26.58%), FR (26.15%), CA (25.28%), BR (27.16%), tip1 (26.34%), tip2 (18.99%), tip3 (30.63%), tip4 (26.54%), tip5 (26.69%), tip6 (27.31%), hist_2001 (24.34%), hist_1970s (26.38%), hist_2008 (32%), hist_2022 (26.05%).
