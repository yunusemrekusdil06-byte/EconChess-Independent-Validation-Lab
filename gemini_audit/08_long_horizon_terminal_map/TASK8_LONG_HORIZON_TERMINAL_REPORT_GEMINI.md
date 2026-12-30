# GÖREV 8 — Uzun Dönem Kararlılık (40–80 Çeyrek) ve Terminal Çöküş Tetik Haritası (Gemini)

- **Denetçi:** Gemini (Bağımsız Doğrulama Laboratuvarı — `gemini_audit/08_long_horizon_terminal_map/`)
- **Referans Üretim Derlemesi:** `index.html` (`SHA-256: d53f5204191241182d2eda741b952beccd29ec350d401ee7572a5675605f989e`)
- **Test Betiği:** `TASK8_long_horizon_terminal_map_GEMINI.cjs` (`7/7` doğrulama geçti)
- **Ham Kanıt:** `TASK8_long_horizon_terminal_raw_GEMINI.json`

---

## 1. Yönetici Özeti

Bu görevde EconChess makro motorunun (`stepMacro` ve `evaluateTerminalCollapse`) **40 ve 80 çeyreklik (10–20 yıllık)** uzun dönem kararlılık davranışı ile tüm terminal çöküş koşullarının sınır ve erişilebilirlik haritası çıkarılmıştır. Denetim sonucunda **3 kritik yapısal hata (`MI-039` – `MI-041`)** kanıtlanmıştır:

1. **Hiperenflasyonist Sürekli Patlama ve `CAR = %25` Tavan Sürüklenmesi (`MI-039`, P0):** 80 çeyreklik `hold` altında test edilen **6/6 G20 ülkesi** (`TR, US, DE, JP, CN, BR`) `Q20–Q48` arasında terminal çöküşe gitmektedir. Daha çarpıcı olanı: Almanya (`DE`, `hold`) ve Türkiye (`hyperinflation_populist`) **`%130` hiperenflasyon ve `2,200 bp` CDS** altında eşzamanlı olarak **`+%6.07` – `+%6.25` kalıcı büyüme**, **`%1.8` işsizlik**, **`%6.0` kamu borcu** ve **`%25.0` CAR** sergilemektedir (`DE` GSYH'si hiperenflasyon içinde `4,680 → 13,646.6` ile neredeyse 3 katına çıkmaktadır!). Ortodoks Taylor kuralı altında bile **5/6 G20 ülkesinde** `CAR`, denge/temettü terimi olmadığı için monoton olarak `%25.0` üst sınırına yapışmaktadır.
2. **Takipteki Kredi (`NPL = %32`) Altında Zombi Banka `CAR` Toparlanması (`MI-040`, P0):** `nextCar += (nextNim - 2.5) * 0.12 - (nextNpl - s.npl) * 0.36` (`L5234`) formülü `NPL` seviyesine değil yalnızca **değişimine (`ΔNPL`)** baktığı için, `NPL` üst sınır olan `%32.0`'a dayandığı an (`ΔNPL = 0`) bankalar `%32` batık kredi taşırken kâr yazarak sermaye artırır! Türkiye `hold` senaryosunda Q25'te `BANKING_COLLAPSE` yaşandıktan sonra Q80'de `NPL = %32` ve `işsizlik = %35` iken `CAR` **`%7.43 → %16.73`**'e yükselir; aşırı kemer sıkma (`policyRate = %75`) senaryosunda ise `NPL = %32`, `işsizlik = %35` iken `CAR` **`%25.0`**'a çıkar ve 40 çeyrek boyunca `BANKING_COLLAPSE` hiç tetiklenmez!
3. **Terminal Çöküş Sınır Açıkları ve Öncelik Maskelemesi (`MI-041`, P1):** `evaluateTerminalCollapse` (`L4891–4934`) içinde `state.car = 0` iken `Number(state.car || 15) <= 7.2` falsy hatasıyla çöküşü atlar (`null`); `reserveMonths = 0.2` (6 günlük rezerv!) + `cds = 699` çöküş sayılmaz; `initDebt = 170` iken `debtGdp = %244` + `cds = 1599` çöküş sayılmaz; 4 çöküş eşiği aynı anda aşıldığında yalnızca ilk `if` (`RESERVE_EXHAUSTION`) döndürülür ve diğer 3 çöküş sessizce maskelenir.

---

## 2. Kanıt Tablosu

### A. 40Ç & 80Ç Uzun Dönem Kararlılık Özeti

| Profil & Mod | İlk Terminal | `Q40` Enflasyon / Büyüme / İşsizlik | `Q80` Enflasyon / Büyüme / İşsizlik | `Q80` Borç / CDS / `CAR` / `NPL` | Tespit |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `TR` (`hold`) | `Q25 BANKING_COLLAPSE` | `-1.5% / -3.20% / 33.4%` | `-1.5% / -3.64% / 35.0%` | `265% / 1122 / 16.73% / 32.0%` | `NPL=%32` sabitlenince `CAR` `7.43% → 16.73%` zombi toparlanma! |
| `TR` (`taylor_orthodox`) | Yok (`null`) | `4.93% / 2.37% / 6.4%` | `4.93% / 2.37% / 6.4%` | `8.3% / 136 / 25.0% / 2.43%` | Dengeye oturuyor ama `CAR` `%25` tavanına yapışıyor (`5/6` G20 ülkesinde) |
| `DE` (`hold`) | `Q31 SOVEREIGN_DEFAULT` | `130.0% / +6.07% / 1.8%` | `130.0% / +6.07% / 1.8%` | `6.0% / 2200 / 25.0% / 0.6%` | `%130` hiperenflasyonda kalıcı `+%6.07` büyüme ve GSYH 3x (`58Ç` clamp) |
| `TR` (`hyperinflation_populist`, 40Ç) | `Q8 SOVEREIGN_DEFAULT` | `130.0% / +6.25% / 1.8%` | — | `28.5% / 2200 / 25.0% / 14.39%` | Hiperenflasyonist patlama; `reserveMonths = 9.7` artıyor |
| `TR` (`extreme_austerity_bank_crush`, 40Ç) | Yok (`null`) | `0.14% / -2.25% / 35.0%` | — | `6.0% / 620 / 25.0% / 32.0%` | `%75` faiz + `%32 NPL` + `%35` işsizlikte sıfır çöküş, `CAR = %25`! |

### B. `evaluateTerminalCollapse` Birim Sınır ve Atlatma Haritası

| Test Durumu | Girdi | Beklenen | Gerçek Çıktı | Kök Neden |
| :--- | :--- | :---: | :---: | :--- |
| `carZeroBypass` | `car=0, npl=30` | `BANKING_COLLAPSE` | **`null`** | `L4924`: `Number(state.car \|\| 15)` `0`'ı `15` yapar |
| `reserveZeroMonthsLowCdsBypass` | `reserveMonths=0.2, cds=699` | `RESERVE_EXHAUSTION` | **`null`** | `L4894`: `cds >= 700` zorunlu kapısı |
| `debt280Cds499Bypass` | `initDebt=255, debt=280, cds=499` | `SOVEREIGN_DEFAULT` | **`null`** | `L4906`: `cds >= 500` kapısı |
| `initDebt170Loophole` | `initDebt=170, debt=244, cds=1599` | `SOVEREIGN_DEFAULT` | **`null`** | `L4906`: `initDebt < 170` eşik boşluğu |
| `simultaneousAll4Masking` | 4 çöküş eşiği aynı anda aşıldı | Çoklu rapor | **`RESERVE_EXHAUSTION`** | Tek `return` ilk eşleşmede diğer 3 çöküşü gizler |

---

## 3. Kök Neden Değerlendirmesi

- **Stok-Akım vs Değişim Hatası (`CAR`):** Banka sermaye yeterliliği (`L5234`) mevcut batık kredi stokunun (`s.npl`) karşılık maliyetini değil yalnızca `ΔNPL`'i düşmektedir. `NPL` `%32` tavanına ulaştığında `ΔNPL = 0` olmakta ve yüksek faiz/CDS nedeniyle şişen `NIM` bankaya sürekli pozitif sermaye eklemektedir.
- **Hiperenflasyonda Reel Çıktı Çöküşünün Eksikliği:** Yüksek enflasyon (`>%40–130`) toplam talep ve üretkenliği yeterince tahrip etmediği için gevşek maliye (`govSpending > 26`) ve düşük faiz birleştiğinde motor hiperenflasyonu **kalıcı `+%6` reel büyüme ve `%1.8` işsizlik** olarak ödüllendirmektedir.
