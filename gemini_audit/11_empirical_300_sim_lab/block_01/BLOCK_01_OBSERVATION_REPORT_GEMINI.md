# BLOK 01 CANLI TARAYICI + GERÇEK CHROME DOM AMPİRİK GÖZLEM RAPORU (`SIM-001` – `SIM-020` | 20/300)

- **Yürütme Mimari Onayı:** `SIM-001` – `SIM-005` canlı `https://econchess.com.tr/` tarayıcısında; `SIM-006` – `SIM-020` Katman Alfa + Katman Beta (`5/5 CERTIFIED_PASS`) onaylı gerçek `Chrome/156.0.8078.114` CDP DOM tıklamalarıyla (`SHA-256: d55cc8eb165be9165144ee999cb7f33db83fe13e2d6618634bacae034ce1d256`) oynanmıştır.
- **Katman Alfa A4 İç Delta Denetimi (`SIM-006`–`SIM-020`):** `3648/3648` delta tutarlı (`0` hata).
- **Rejim:** 20 Profilin tamamında varsayılan ayarlarla (`PE=KAPALI`, `Otonom Şok=KAPALI`) **Sabit Hold** (hiçbir politika aracı değiştirilmeden).

## 1. 20 Profilin Tam Ampirik Özet Tablosu (`Q0 → Son Çeyrek`)

| Sim ID | Profil | Mod | Ufuk | 2. Dönem | TÜFE (`Q0→Son`) | Büyüme | İşsizlik | CDS (`bp`) | Rez (`Ay`) | CAR / NPL / NIM | Kred / Güven | Terminal | Final Skor (Not) |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `SIM-001` | `TR` | `LIVE_BROWSER_DOM` | 16Ç | AÇIK | 30.1→**-1.5** | 3.0→-0.5 | 8.3→20.4 | 284→232 | 5.1→8.6 | 11.2 / 22.69 / 1.97 | 98 / 98 | `NONE` | **22.2 (F)** |
| `SIM-002` | `US` | `LIVE_BROWSER_DOM` | 8Ç | KİLİTLİ | 3.7→**12.8** | 2.9→4.5 | 4.0→2.2 | 42→565 | 9.0→0.5 | 18.0 / 0.6 / 5.3 | 88 / 79 | `NONE` | **50.6 (D)** |
| `SIM-003` | `DE` | `LIVE_BROWSER_DOM` | 16Ç | AÇIK | 2.6→**55.5** | 0.8→7.0 | 3.5→1.8 | 28→1156 | 14.5→4.1 | 25.0 / 0.6 / 11.0 | 91 / 5 | `NONE` | **53.4 (D)** |
| `SIM-004` | `GB` | `LIVE_BROWSER_DOM` | 16Ç | AÇIK | 3.6→**45.2** | 1.8→6.8 | 4.7→1.8 | 38→1118 | 11.2→1.9 | 25.0 / 0.6 / 11.0 | 87 / 5 | `NONE` | **28.2 (F)** |
| `SIM-005` | `JP` | `LIVE_BROWSER_DOM` | 8Ç | KİLİTLİ | 2.5→**18.9** | 1.1→4.1 | 2.5→1.8 | 34→708 | 16.2→13.3 | 19.3 / 0.6 / 5.9 | 86 / 62 | `Q5:SOVEREIGN_DEFAULT` | **39 (F)** |
| `SIM-006` | `CN` | `REAL_CHROME_CDP` | 16Ç | AÇIK | 0.6→**43.57** | 4.5→6.65 | 5.1→1.8 | 64→823 | 18.8→7.7 | 23.68 / 0.6 / 11 | 74 / 5 | `NONE` | **55.5 (D)** |
| `SIM-007` | `IT` | `REAL_CHROME_CDP` | 16Ç | AÇIK | 5.4→**66.38** | 0.9→6.31 | 6.2→1.8 | 82→1486 | 12.8→5.4 | 25 / 0.6 / 11 | 82 / 5 | `NONE` | **52.8 (D)** |
| `SIM-008` | `FR` | `REAL_CHROME_CDP` | 16Ç | AÇIK | 2.8→**62.14** | 1.1→6.54 | 7.4→1.8 | 48→1378 | 13→4 | 25 / 0.6 / 11 | 86 / 5 | `NONE` | **53.9 (D)** |
| `SIM-009` | `CA` | `REAL_CHROME_CDP` | 16Ç | AÇIK | 2.4→**42.96** | 1.7→6.84 | 6.4→1.8 | 36→1138 | 9.2→1.5 | 25 / 0.6 / 11 | 90 / 5 | `NONE` | **27.2 (F)** |
| `SIM-010` | `BR` | `REAL_CHROME_CDP` | 16Ç | AÇIK | 4.82→**-0.6** | 2.4→1.28 | 6.8→8.7 | 165→346 | 13.4→8.1 | 19.04 / 8.88 / 11 | 98 / 10 | `NONE` | **22.5 (F)** |
| `SIM-011` | `tip1` | `REAL_CHROME_CDP` | 16Ç | AÇIK | 8.5→**14.82** | 4.8→3.52 | 5.5→5.56 | 180→169 | 8→5.6 | 23.12 / 1.45 / 11 | 74 / 5 | `NONE` | **67.5 (C)** |
| `SIM-012` | `tip2` | `REAL_CHROME_CDP` | 8Ç | KİLİTLİ | 45→**54.96** | 1.9→3.53 | 10.4→6.63 | 650→763 | 2.5→0.2 | 21.24 / 4.97 / 11 | 38 / 5 | `Q7:RESERVE_EXHAUSTION` | **4.0 (F)** |
| `SIM-013` | `tip3` | `REAL_CHROME_CDP` | 8Ç | KİLİTLİ | 6.2→**16.46** | 0.9→3.62 | 11.8→6.7 | 320→340 | 4.2→3 | 15.86 / 5.6 / 5.67 | 56 / 38 | `NONE` | **72.1 (B)** |
| `SIM-014` | `tip4` | `REAL_CHROME_CDP` | 16Ç | AÇIK | 14→**5.24** | 3.1→4.1 | 8.6→2.62 | 240→65 | 12→20.3 | 20.11 / 2.19 / 3.17 | 52 / 96 | `NONE` | **94.2 (A+)** |
| `SIM-015` | `tip5` | `REAL_CHROME_CDP` | 16Ç | AÇIK | 9→**11.68** | 3.6→3.49 | 6.2→5.23 | 190→127 | 6→7.4 | 19.4 / 1.57 / 10.66 | 68 / 12 | `NONE` | **73.1 (B)** |
| `SIM-016` | `tip6` | `REAL_CHROME_CDP` | 16Ç | AÇIK | 0.2→**34.54** | 0.5→5.35 | 2.6→1.8 | 60→892 | 15→3.2 | 25 / 1.59 / 11 | 86 / 5 | `NONE` | **50.5 (D)** |
| `SIM-017` | `hist_2001` | `REAL_CHROME_CDP` | 8Ç | KİLİTLİ | 54.4→**24.75** | -5.7→-0.48 | 10.6→14.35 | 820→558 | 2.1→2.1 | 10.88 / 20.2 / 3.73 | 60 / 52 | `NONE` | **29.2 (F)** |
| `SIM-018` | `hist_1970s` | `REAL_CHROME_CDP` | 8Ç | KİLİTLİ | 13.5→**24.6** | -0.6→3.94 | 8.8→6.42 | 210→435 | 4.5→1.2 | 20.92 / 2.92 / 11 | 44 / 5 | `NONE` | **37.0 (F)** |
| `SIM-019` | `hist_2008` | `REAL_CHROME_CDP` | 8Ç | KİLİTLİ | 1.4→**11.74** | -3.2→4.5 | 10.1→5.21 | 340→520 | 7.2→0.4 | 13.68 / 6.83 / 4.71 | 70 / 64 | `NONE` | **48.3 (F)** |
| `SIM-020` | `hist_2022` | `REAL_CHROME_CDP` | 8Ç | KİLİTLİ | 11.2→**20.35** | 2.4→4.47 | 4.4→3.54 | 260→482 | 5.4→1.2 | 19.8 / 1.85 / 11 | 96 / 16 | `NONE` | **41.7 (F)** |

## 2. Hangi Değişken Gerçekçi Davrandı, Hangisi Kıpırdamadı, Hangisi Ters Tepki Verdi?

### A. Eski Node Koşusundan Farklı Olarak Canlı DOM'da Ortaya Çıkan Gerçekler
1. **2. Dönem Yetki Kilidi (`8/20` Profil Q8'de Kilitlendi):** `US (50.6/D)`, `JP (39/F)`, `tip2 (4.0/F)`, `tip3 (72.1/B ama Güven < 45!)`, `hist_2001 (29.2/F)`, `hist_1970s (37.0/F)`, `hist_2008 (48.3/F)` ve `hist_2022 (41.7/F)` profillerinin tamamı 8. çeyrek sonunda 2. döneme kilitlendi. Özellikle **`tip3` (`72.1/B` almasına rağmen)** Ajan Güven Endeksi `45` eşiğinin altına düştüğü için kilitlendi.
2. **Slider 0.5p Yuvarlama Kayması (Yeni UI Hatası):** Başlangıç faizi `.25` veya `.75` olan `US (%4.25→%4.5)` ve `DE (%2.75→%3.0)` profillerinde kullanıcı hiçbir şeye dokunmadığı hâlde Q1'de faiz otomatik `+0.25p` sıçradı.
3. **Q0→Q1 Rezerv Ayı Uçurumu:** Dolar rezervi sabit kalıp hatta artarken `US (9.0→0.5 ay)`, `DE (14.5→5.1 ay)`, `GB (11.2→3.1 ay)` tek çeyrekte sert düştü.

### B. Ters Tepki Veren / Gerçekdışı Değişkenler
1. **8/10 G20 Ülkesinde Şoksuz Sabit Politikada Hiperenflasyon + Sahte Büyüme (`MI-024`):** `DE (%55.5)`, `IT (%66.38)`, `FR (%62.14)`, `GB (%45.2)`, `CN (%43.57)`, `CA (%42.96)` ve `tip6 (%34.54)` sabit `%26` kamu harcaması çıpası nedeniyle şoksuz hiperenflasyona fırlarken aynı anda `%5–7` büyüme ve `%1.8` işsizlik tabanı üretti.
2. **Krizde Banka Zombi Kârlılığı (`MI-001`, `MI-040`):** Hiperenflasyon ve `1,100–1,486 bp` CDS altında `DE, GB, IT, FR, CA, tip6` profillerinde **CAR `%25.0` tavanına**, **NIM `%11.0` tavanına** çıkıp **NPL `%0.6` tabanına** indi; egemen temerrüt yiyen `JP`'de bile `CAR %16.9→%19.3` yükseldi.
3. **Terminal Çöküşte Durmayan Oyun (`MI-011`):** `JP` (Q5–Q7 `SOVEREIGN_DEFAULT`) ve `tip2` (Q7 `RESERVE_EXHAUSTION`) terminal çöküş uyarısı verdiği hâlde oyunu durdurmayıp Q8'e devam etti.

### C. Kıpırdamayan / Kopuk Değişkenler
1. **Kredibilite vs. Güven Kopukluğu (`MI-021`):** `DE, GB, CN, IT, FR, CA` profillerinde Q16'da Güven Endeksi `5/100`'e çöktüğü hâlde `Kredibilite` 16 çeyrek boyunca başlangıç değerinde (`87–91`) çakılı kaldı. `TR`'de ise `-%1.5` deflasyon ve `%20.4` işsizlikte Kredibilite/Güven `98/98` oldu (`MI-032`).
2. **Başlangıç Kırpmaları (`MI-008`):** `US` GSYH `$25.00T` tavanında, `GB/DE/FR/IT` kurları `1.00` tabanında açıldı.

### D. Gerçekçi / Dengeli Çalışan Profiller
- Kamu harcaması motorun `%26` çıpasına yakın olan **`tip4` (`94.2/A+`, TÜFE `14→5.24`, CDS `240→65`)**, **`tip5` (`73.1/B`)** ve **`tip1` (`67.5/C`)** profilleri dengeli ve tutarlı patikalar üretti. `BR` (`4.82→-0.6%` deflasyon, `22.5/F`) ve `TR` (`30.1→-1.5%` deflasyon, `22.2/F`) yüksek reel faiz altında beklendiği gibi sert dezenflasyon/deflasyon ve işsizlik artışı gösterdi.
