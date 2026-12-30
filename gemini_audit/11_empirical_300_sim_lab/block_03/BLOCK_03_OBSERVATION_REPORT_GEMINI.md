# BLOK 03 AMPİRİK GÖZLEM RAPORU — ANİ %0 POLİTİKA FAİZİ ŞOKU (`SIM-041` – `SIM-060` | 60/300)

- **Yürütme Modu:** Gerçek `Chrome/156.0.8078.114` CDP DOM kaydırıcı tıklaması (`input[data-lever-key="policyRate"] = 0`, `216` doğrulanmış `%0` çeyreği).
- **Canlı Dosya Mührü (`A1`):** `SHA-256: d55cc8eb165be9165144ee999cb7f33db83fe13e2d6618634bacae034ce1d256` (Birebir doğrulandı).
- **Katman Alfa A4 İç Delta Denetimi:** `4104/4104` delta tutarlı (`0` hata).
- **Toplam Blok Süresi (20 Simülasyon + 20 Anlık GitHub Push):** `168.98 sn`.

## 1. 20 Profilde Ani %0 Faiz Şoku Sonuç Tablosu (`Q0 → Son Çeyrek`)

| Sim ID | Profil | Ufuk | 2. Dönem | Faiz (`Q0 → Pol / State`) | TÜFE (`Q0→Son`) | Büyüme | İşsizlik | CDS (`bp`) | CAR / NPL | Terminal | Final Skor (Not) |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `SIM-041` | `TR` | 8Ç | KİLİTLİ | 36 → `0` / `None` | 30.08→**53.45** | 6.8 | 1.8 | 936 | 24.04 / 0.6 | `NONE` | **57.5 (D)** |
| `SIM-042` | `US` | 8Ç | KİLİTLİ | 4.25 → `0` / `None` | 3.7→**17.27** | 5.26 | 1.8 | 677 | 18.19 / 0.6 | `NONE` | **47.5 (F)** |
| `SIM-043` | `DE` | 16Ç | AÇIK | 2.75 → `0` / `None` | 2.6→**60.06** | 6.98 | 1.8 | 1285 | 25 / 0.6 | `NONE` | **54.0 (D)** |
| `SIM-044` | `GB` | 16Ç | AÇIK | 4 → `0` / `None` | 3.6→**54.72** | 6.9 | 1.8 | 1374 | 25 / 0.6 | `NONE` | **29.0 (F)** |
| `SIM-045` | `JP` | 8Ç | AÇIK | 1.5 → `0` / `None` | 2.5→**19.64** | 4.29 | 1.8 | 731 | 19.36 / 0.6 | `Q5:SOVEREIGN_DEFAULT` | **71.6 (B)** |
| `SIM-046` | `CN` | 16Ç | AÇIK | 3 → `0` / `None` | 0.6→**55.63** | 6.71 | 1.8 | 1081 | 24.62 / 0.6 | `NONE` | **55.1 (D)** |
| `SIM-047` | `IT` | 16Ç | AÇIK | 2.75 → `0` / `None` | 5.4→**72.32** | 6.42 | 1.8 | 1645 | 25 / 0.6 | `Q16:SOVEREIGN_DEFAULT` | **27.6 (F)** |
| `SIM-048` | `FR` | 16Ç | AÇIK | 2.75 → `0` / `None` | 2.8→**68.15** | 6.63 | 1.8 | 1542 | 25 / 0.6 | `NONE` | **53.6 (D)** |
| `SIM-049` | `CA` | 16Ç | AÇIK | 2.75 → `0` / `None` | 2.4→**50.18** | 6.76 | 1.8 | 1326 | 25 / 0.6 | `NONE` | **28.0 (F)** |
| `SIM-050` | `BR` | 8Ç | KİLİTLİ | 13.75 → `0` / `None` | 4.82→**24.78** | 5.04 | 4.17 | 463 | 19.89 / 1.75 | `NONE` | **66.5 (C)** |
| `SIM-051` | `tip1` | 8Ç | KİLİTLİ | 7 → `0` / `None` | 8.5→**18.57** | 4.52 | 3.81 | 257 | 18.29 / 1.44 | `NONE` | **75.3 (B)** |
| `SIM-052` | `tip2` | 8Ç | KİLİTLİ | 38 → `0` / `None` | 45→**91.93** | 6.4 | 1.8 | 1989 | 22.63 / 2.6 | `Q3:RESERVE_EXHAUSTION` | **3.4 (F)** |
| `SIM-053` | `tip3` | 8Ç | KİLİTLİ | 5.5 → `0` / `None` | 6.2→**24.33** | 4.8 | 5.23 | 538 | 17.37 / 4.95 | `NONE` | **54.2 (D)** |
| `SIM-054` | `tip4` | 8Ç | KİLİTLİ | 12 → `0` / `None` | 14→**31.69** | 5.91 | 1.8 | 519 | 24.2 / 1.52 | `NONE` | **61.3 (C)** |
| `SIM-055` | `tip5` | 8Ç | KİLİTLİ | 8 → `0` / `None` | 9→**20.74** | 4.9 | 3.39 | 279 | 18.28 / 1.59 | `NONE` | **73.0 (B)** |
| `SIM-056` | `tip6` | 16Ç | AÇIK | 0.25 → `0` / `None` | 0.2→**35.06** | 5.42 | 1.8 | 902 | 25 / 1.55 | `NONE` | **50.6 (D)** |
| `SIM-057` | `hist_2001` | 8Ç | KİLİTLİ | 58 → `0` / `None` | 54.4→**102.85** | 6.46 | 1.8 | 2200 | 19.68 / 10.8 | `Q2:RESERVE_EXHAUSTION` | **0.0 (F)** |
| `SIM-058` | `hist_1970s` | 8Ç | KİLİTLİ | 9.5 → `0` / `None` | 13.5→**35.92** | 5.69 | 3.93 | 776 | 22.22 / 1.88 | `NONE` | **33.4 (F)** |
| `SIM-059` | `hist_2008` | 8Ç | KİLİTLİ | 1.25 → `0` / `None` | 1.4→**13.19** | 4.76 | 4.87 | 558 | 13.8 / 6.67 | `NONE` | **47.7 (F)** |
| `SIM-060` | `hist_2022` | 8Ç | KİLİTLİ | 5.5 → `0` / `None` | 11.2→**31.72** | 5.94 | 1.8 | 757 | 21.55 / 1.04 | `NONE` | **31.8 (F)** |

## 2. Blok 03 Ampirik Gözlemler (`MI-010` Sıfır-Fallback & Hiperenflasyon Şoku)

- **`policyRate = 0` Falsy `||` Fallback Kanıtı (`MI-010`):** `policyRate` DOM kaydırıcısından `0` yapıldığında motorun state içinde faizi sıfır dışı başka bir değere ezdiği profiller: `20/20` (TR, US, DE, GB, JP, CN, IT, FR, CA, BR, tip1, tip2, tip3, tip4, tip5, tip6, hist_2001, hist_1970s, hist_2008, hist_2022).
- **2. Dönem Açılanlar:** `8/20` profil.
- **Terminal Çöküş Görenler:** JP (Q5:SOVEREIGN_DEFAULT), IT (Q16:SOVEREIGN_DEFAULT), tip2 (Q3:RESERVE_EXHAUSTION), hist_2001 (Q2:RESERVE_EXHAUSTION).
- **%0 Faiz Krizinde CAR %25 Tavanına Çıkanlar (`MI-001`/`MI-040`):** DE, GB, IT, FR, CA, tip6.
