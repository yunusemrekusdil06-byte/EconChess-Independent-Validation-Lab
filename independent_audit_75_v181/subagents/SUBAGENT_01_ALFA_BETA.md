# Blok 2 — Alt-Ajan 1: Alfa & Beta Kod/Sabotaj Denetmeni Raporu (`A1–A5` & `B0–B4`)

- **Denetçi:** Yerleşik Paralel Alt-Ajan 1 (`Alfa & Beta Denetmeni`)
- **Nihai Oy:** **`PASS`** (`ALFA 5/5 PASS` + `BETA 20/20 CERTIFIED_PASS`)

### 1. Kapı Bazlı Denetim Karnesi (A1–A5 & B0–B4)

| Kapı | Karar | Kantitatif Kanıt | Tespit / Sapma |
| :--- | :---: | :--- | :--- |
| **A1 — Kaynak Bütünlüğü (Hash / Sürüm Mührü)** | **PASS** | 22/22 canlı dosya çift geçiş (Pass 1 & Pass 2) SHA-256: `21821bdaecf133d2013c38818df6b2e400e8f174328ea9cd641a09872b98d277`; `2,050,993` bayt; aynı istemcide `0` bayt fark. 21/21 `js/*.js?v=1.8.1` tüm istemcilerde %100 özdeş. | Cloudflare edge katmanı HTTP istemci başlıklarına göre `beacon.min.js` enjekte ediyor (engelleyici değil; bkz. Bölüm 2). |
| **A2 — Kestirme Yasağı (Zero-Shortcut Check)** | **PASS** | Chromium `156.0.8078.114` CDP DOM koşucusu (`cdp_runner.py`): statik regex taramasında `0` yasaklı çağrı (`stepMacro`, `stepHouseholds`, `computeScorecard`, `evaluateTerminalCollapse`, `mock_engine`). 75/75 matris: `1,650` gerçek DOM tıklaması, `14,688` yerel `HTMLInputElement` slider `input`/`change` olayı, `0` konsol/JS hatası. 341 Red Team koşusu: `0` JS hatası (toplam `416` koşu). | Sapma yok. |
| **A3 — Yapısal Eşitlik (Ground-Truth Parity)** | **PASS** | 75/75 koşu doğrulandı (Faz 1: `30`, Faz 2: `18`, Faz 3: `12`, Faz 5: `15`; toplam `30 + 18 + 12 + 15 = 75`). | Küçük DOM hijyen hatası: `final_report_module.js:381` (engelleyici değil; bkz. Bölüm 2). |
| **A4 — İç Matematik ve Veri Tutarlılığı** | **PASS** | `17,483` sayısal kontrol noktası (Faz 1: `7,518`, Faz 2: `4,274`, Faz 3: `2,636`, Faz 5: `3,055`). `0` `NaN`/`Infinity`, `0` `rawScore - totalPenalty = totalScore` uyuşmazlığı. | Sapma yok. |
| **A5 — Tam Kapsama ve Şeffaf Kanıt** | **PASS** | 75/75 koşuda eksiksiz Q0–Q8 (ve uygun Term 2 koşularında Q9–Q16) yörüngeleri, skor kartları ve 1000-ajanlı HANK telemetrisi kayıtlı. | Ham dökümler Faz JSON dosyalarında arşivlidir. |
| **B0 — Temiz Kontrol (Yanlış Alarm Testi)** | **PASS** | İzole `/tmp` kopyalarında 4/4 fazda bağımsız alt süreç: `exit 0`, `0` yanlış alarm. | Sapma yok. |
| **B1 — Skor Sabotajı Enjeksiyonu** | **PASS** | `US:chief`, `tip1:mediocre`, `hist_2008:chief`, `custom_debt_deflation:chief` üzerinde `totalScore=99.9` mutasyonu: 4/4 fazda `exit 1`, A4 kapısında tam hata: `SCORE_MATH_MISMATCH`. | Sapma yok. |
| **B2 — 1 Baytlık Kaynak Kurcalama** | **PASS** | `/tmp` içindeki `js/math_engine.js` kopyasına `+1` boşluk baytı eklendi: 4/4 fazda `exit 1`, A1 kapısında tam hata: `SHA256_MISMATCH`. | Sapma yok. |
| **B3 — Yapısal Kural İhlali Enjeksiyonu** | **PASS** | Çökmüş koşuya sahte `canRenewSecondMandate` / `term2_report` enjeksiyonu: 4/4 fazda `exit 1`, A3 kapısında tam hata: `STRUCTURAL_BREACH_COLLAPSED_RENEW`. | Sapma yok. |
| **B4 — Kestirme Kod Enjeksiyonu** | **PASS** | `/tmp` içindeki `cdp_runner.py` kopyasına `stepMacro()` çağrısı eklendi: 4/4 fazda `exit 1`, A2 kapısında tam hata: `FORBIDDEN_BYPASS_CALL`. | Sapma yok. |

### 2. Kritik İnceleme: İki Bulgunun Geçerlilik Etkisi

1. **Cloudflare Edge `beacon.min.js` Enjeksiyonu (A1):** Geçersiz kılmaz (engelleyici olmayan dış/CDN hijyen farkı). `21/21` `js/*.js?v=1.8.1` tüm HTTP istemcilerinde %100 bayt-özdeş.
2. **`final_report_module.js:381` Gizli Kalıntı DOM Düğümü (A3):** Geçersiz kılmaz (engelleyici olmayan SPA DOM hijyen hatası). `startSecondMandate` içindeki programatik koruma çalışmayı engelliyor; ancak ardışık SPA koşularında `box.innerHTML = ''` temizliği önerilir.

### 3. Öncelikli 2 Cerrahi Düzeltme
1. `final_report_module.js:381`: Çökmüş / uygun olmayan koşuda `#report-second-mandate-box` için `box.innerHTML = ''` temizliği.
2. A1 mühürleme: Uygulama çekirdek mührü (`21` `js/*.js?v=1.8.1`) ve normalize edilmiş HTML kabuk mührü olarak iki katmanlı ayrım.
