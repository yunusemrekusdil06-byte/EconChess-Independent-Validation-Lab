# [V2 SERTİFİKALI] FAZ 1 / BLOK 01 AMPİRİK GÖZLEM & DENETİM RAPORU (`SIM-001` – `SIM-020` | Sabit Hold)

- **Yürütme Rejimi:** 20 hazır kart (10 G20 + 6 Arketip + 4 Tarihsel Kriz), hiçbir politika kaydırıcısına dokunulmadan gerçek `Chrome/156.0.8078.114` DOM tıklamalarıyla (`#btn-execute-quarter`, `#btn-start-second-mandate`) baştan sona oynandı (`167.36 sn`).
- **Katman Alfa Kararı:** **`ALFA_PASS` (`5/5`)** — A1 SHA-256 doğrulandı, A2 20/20 gerçek Chrome DOM (0 `stepMacro()`), A3 canlı siteye karşı `242` nokta (`maxNonCdsDiff=0.05`), A4 `4864/4864` delta (`0` hata), A5 20/20 kart eksiksiz raporlandı.
- **Katman Beta Kararı:** **`BETA_CERTIFIED_PASS` (`5/5`)** — 1 temiz kontrol + 4 gerçek sabotaj enjeksiyonu bağımsız alt süreçte doğrulandı (`98d96837ca`).

## 1. 20 Kart Tam CEO Dökümü (`Q0 → Son Çeyrek`)

| Sim | Kart | Ufuk | 2. Dönem | Q8 Ara / Final Skor | Faiz (`Q0→Q1`) | Rez. Ay (`Q0→Q1→Son`) | TÜFE (`Q0→Son`) | CDS / CAR / NPL | Yakalanan Hatalar |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| `SIM-001` | `TR` | Q0→Q16 | AÇIK | 66.9 / **22.2 (F)** | 36→36 | 5.1→5.4→8.6 | 30.08→**-1.5** | 232 / 11.17 / 22.69 | Yok |
| `SIM-002` | `US` | Q0→Q8 | KİLİTLİ | — / **50.6 (D)** | 4.25→4.5 | 9→0.5→0.5 | 3.7→**12.83** | 565 / 17.96 / 0.6 | MI-047(Faiz 4.25->4.5); MI-048(RezAy 9->0.5, USD 246.8->246.9) |
| `SIM-003` | `DE` | Q0→Q16 | AÇIK | 74.8 / **53.4 (D)** | 2.75→3 | 14.5→5.1→4.1 | 2.6→**55.54** | 1156 / 25 / 0.6 | MI-047(Faiz 2.75->3); MI-048(RezAy 14.5->5.1, USD 475->479.1); MI-024(G20 Hiperenflasyon 55.54%); MI-001/040(Krizde CAR=25%, NPL=0.6%) |
| `SIM-004` | `GB` | Q0→Q16 | AÇIK | 64.5 / **28.2 (F)** | 4→4 | 11.2→3.1→1.9 | 3.6→**45.22** | 1118 / 25 / 0.6 | MI-048(RezAy 11.2->3.1, USD 220->220.5); MI-024(G20 Hiperenflasyon 45.22%); MI-001/040(Krizde CAR=25%, NPL=0.6%) |
| `SIM-005` | `JP` | Q0→Q8 | KİLİTLİ | — / **39.0 (F)** | 1.5→1.5 | 16.2→14→13.3 | 2.5→**18.89** | 708 / 19.31 / 0.6 | MI-048(RezAy 16.2->14, USD 1168->1170.7); MI-011(Q5:SOVEREIGN_DEFAULT sonrası Q8'e devam) |
| `SIM-006` | `CN` | Q0→Q16 | AÇIK | 78.2 / **55.5 (D)** | 3→3 | 18.8→9.1→7.7 | 0.6→**43.57** | 823 / 23.68 / 0.6 | MI-048(RezAy 18.8->9.1, USD 3384->3387); MI-024(G20 Hiperenflasyon 43.57%) |
| `SIM-007` | `IT` | Q0→Q16 | AÇIK | 68.8 / **52.8 (D)** | 2.75→3 | 12.8→7.9→5.4 | 5.4→**66.38** | 1486 / 25 / 0.6 | MI-047(Faiz 2.75->3); MI-048(RezAy 12.8->7.9, USD 369->370.3); MI-024(G20 Hiperenflasyon 66.38%); MI-001/040(Krizde CAR=25%, NPL=0.6%) |
| `SIM-008` | `FR` | Q0→Q16 | AÇIK | 71.9 / **53.9 (D)** | 2.75→3 | 13→5.8→4 | 2.8→**62.14** | 1378 / 25 / 0.6 | MI-047(Faiz 2.75->3); MI-048(RezAy 13->5.8, USD 364->365.2); MI-024(G20 Hiperenflasyon 62.14%); MI-001/040(Krizde CAR=25%, NPL=0.6%) |
| `SIM-009` | `CA` | Q0→Q16 | AÇIK | 64.6 / **27.2 (F)** | 2.75→3 | 9.2→2.8→1.5 | 2.4→**42.96** | 1138 / 25 / 0.6 | MI-047(Faiz 2.75->3); MI-048(RezAy 9.2->2.8, USD 123.5->124.7); MI-024(G20 Hiperenflasyon 42.96%); MI-001/040(Krizde CAR=25%, NPL=0.6%) |
| `SIM-010` | `BR` | Q0→Q16 | AÇIK | 61.6 / **22.5 (F)** | 13.75→14 | 13.4→7.9→8.1 | 4.82→**-0.6** | 346 / 19.04 / 8.88 | MI-047(Faiz 13.75->14); MI-048(RezAy 13.4->7.9, USD 359.8->361.2) |
| `SIM-011` | `tip1` | Q0→Q16 | AÇIK | 86.3 / **67.5 (C)** | 7→7 | 8→5.3→5.6 | 8.5→**14.82** | 169 / 23.12 / 1.45 | MI-048(RezAy 8->5.3, USD 115->116.7) |
| `SIM-012` | `tip2` | Q0→Q8 | KİLİTLİ | — / **4.0 (F)** | 38→38 | 2.5→2.6→0.2 | 45→**54.96** | 763 / 21.24 / 4.97 | MI-011(Q7:RESERVE_EXHAUSTION sonrası Q8'e devam) |
| `SIM-013` | `tip3` | Q0→Q8 | KİLİTLİ | — / **72.1 (B)** | 5.5→5.5 | 4.2→3.7→3 | 6.2→**16.46** | 340 / 15.86 / 5.6 | MI-050(Skor 72.1 B ama trust=38<45 kilidi) |
| `SIM-014` | `tip4` | Q0→Q16 | AÇIK | 86.6 / **94.2 (A+)** | 12→12 | 12→17.5→20.3 | 14→**5.24** | 65 / 20.11 / 2.19 | Yok |
| `SIM-015` | `tip5` | Q0→Q16 | AÇIK | 86.3 / **73.1 (B)** | 8→8 | 6→8.8→7.4 | 9→**11.68** | 127 / 19.4 / 1.57 | Yok |
| `SIM-016` | `tip6` | Q0→Q16 | AÇIK | 74.8 / **50.5 (D)** | 0.25→0.5 | 15→3.7→3.2 | 0.2→**34.54** | 892 / 25 / 1.59 | MI-047(Faiz 0.25->0.5); MI-048(RezAy 15->3.7, USD 310->312.6); MI-001/040(Krizde CAR=25%, NPL=1.59%) |
| `SIM-017` | `hist_2001` | Q0→Q8 | KİLİTLİ | — / **29.2 (F)** | 58→58 | 2.1→3.8→2.1 | 54.4→**24.75** | 558 / 10.88 / 20.2 | Yok |
| `SIM-018` | `hist_1970s` | Q0→Q8 | KİLİTLİ | — / **37.0 (F)** | 9.5→9.5 | 4.5→1.4→1.2 | 13.5→**24.6** | 435 / 20.92 / 2.92 | MI-048(RezAy 4.5->1.4, USD 75->74.5) |
| `SIM-019` | `hist_2008` | Q0→Q8 | KİLİTLİ | — / **48.3 (F)** | 1.25→1.5 | 7.2→0.5→0.4 | 1.4→**11.74** | 520 / 13.68 / 6.83 | MI-047(Faiz 1.25->1.5); MI-048(RezAy 7.2->0.5, USD 140->139.5) |
| `SIM-020` | `hist_2022` | Q0→Q8 | KİLİTLİ | — / **41.7 (F)** | 5.5→5.5 | 5.4→1.5→1.2 | 11.2→**20.35** | 482 / 19.8 / 1.85 | MI-048(RezAy 5.4->1.5, USD 95->94.4) |

## 2. Katman Alfa (`A1–A5`) Şeffaf Denetim Karnesi

| Kapı | Durum | Kontrol Edilen Kanıt | Sapma |
| :--- | :---: | :--- | :--- |
| **A1** Kaynak Bütünlüğü | PASS | `SHA-256: d55cc8eb165be916...` | `0` |
| **A2** Mimari & Kestirme Yasağı | PASS | 20/20 `Chrome/156`, `0` `stepMacro()`, `domClickCount>=10` | `0` |
| **A3** Canlı Referans Eşitliği | PASS | `242` sayısal nokta (`maxNonCdsDiff=0.05`) | `0` |
| **A4** İç Delta Tutarlılığı | PASS | `4864/4864` iç delta | `0` |
| **A5** Şeffaflık & CEO Dökümü | PASS | `20/20` kart + `MASTER_ISSUES_GEMINI.md` kaydı | `0` |

## 3. Katman Beta (`B0–B4`) Gerçek Hata Enjeksiyonu Kanıt Tablosu

| Test | Enjekte Edilen Sabotaj | Beklenen | Gerçek | Alfa'nın Yakaladığı Ham Kanıt | Sonuç |
| :--- | :--- | :---: | :---: | :--- | :---: |
| `B0_CLEAN_CONTROL` | Yok (Temiz v2 Blok 01 SIM-001 & SIM-002) | `PASS (rc=0)` | `PASS (rc=0)` | A3=242 nokta (maxDiff=0.05), A4=456 delta | **PASS** |
| `B1_NUMERIC_SCORE_SABOTAGE` | SIM-001 Q16 inflation -1.5->-1.1 ve skor 22.2->23.0 | `FAIL (rc!=0)` | `FAIL (rc=1)` | SIM-001: finalReportScore mismatch — live=22.2, chrome=23.0 | SIM-001 Q16 inflation: live=-1.5, chrome=-1.1, diff=0.4000 > tol=0.15 | SIM-001 Q16 inflation: delta inconsistency recorded=0.0, actual(after-before)=0.400000 | **PASS** |
| `B2_1BYTE_INDEX_TAMPER` | live_index.html geçici kopyasına 1 boşluk baytı eklendi | `FAIL (rc!=0)` | `FAIL (rc=1)` | SHA-256 MISMATCH: expected d55cc8eb165be9165144ee999cb7f33db83fe13e2d6618634bacae034ce1d256, got 395cbaccfc70c985f2bf31fe35c512616b7517c648282061568d9e936045910b | **PASS** |
| `B3_TERM2_LOCK_BYPASS` | SIM-002 (US) term2Unlocked=True, quartersPlayed=16 yapıldı | `FAIL (rc!=0)` | `FAIL (rc=1)` | SIM-002: quartersPlayed mismatch — live=8, chrome=16 | SIM-002: term2Unlocked mismatch — live=False, chrome=True | **PASS** |
| `B4_STEPMACRO_BYPASS_INJECTION` | Runner kopyasına sahte stepMacro(state, policy) eklendi | `FAIL (rc!=0)` | `FAIL (rc=1)` | ARCHITECTURE_VIOLATION: Runner contains direct stepMacro() call instead of DOM clicks | **PASS** |
