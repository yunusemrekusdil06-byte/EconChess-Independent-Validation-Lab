# EconChess v3.0 — Part 6 (`16d6874`) Acımasız Hata ve İddianame Raporu

**Tarih:** 02.01.2027  
**Denetlenen Dal / Kayıt:** `v3-dev` @ `16d6874` (`main` @ `4ae59ea` sıfır temasla korunmuştur)  
**Denetim Heyeti:** 3 Bağımsız Savcı Alt Ajan (Tasarım & UI/UX, Motor & Ekonometri E1–E8/K1–K5, Alfa/Beta & GitHub CI/CD)  
**Kesin Hüküm:** **PART 6 REDDEDİLDİ — `ALFA FAIL` | `E1–E8 FAIL` | `K1–K5 FAIL` | `CI/CD FAIL`**

## 1. Tasarım, UI/UX ve Alfa A2 Sıfır-Kestirme Kusurları

| Kod | Önem | Dosya & Satır | Bulgu | Zorunlu Cerrahi Düzeltme |
| :--- | :--- | :--- | :--- | :--- |
| **P6-UI-01** | **KRİTİK** | `scripts/e2e_4matrix_part6.mjs:161, 178–209` | **Alfa A2 Kestirme İhlali:** Yalnızca `file://index.html` açılış ekranında kaldı; `Landing -> Ülke -> Brifing -> Kokpit -> Çeyrek -> Final Raporu` akışına hiç tıklamadı. Doğrudan `window.EconChessMath.stepMacro(...)` çağırdı; tüm paneller `hidden` iken `overflow=0px` ölçtü. | Gerçek yerel HTTP sunucu üzerinde buton tıklamalı tam akış E2E yazılacak; doğrudan `stepMacro` çağrısı kaldırılacak. |
| **P6-UI-02** | **KRİTİK** | `scripts/e2e_4matrix_part6.mjs:164–167` | **Sahte TR/EN Matrisi:** `lang: 'tr'` ve `lang: 'en'` tanımlı ama `m.lang` döngüde hiç kullanılmıyor; dil değiştirme butonuna hiç basılmadı. | `m.lang === 'en'` için gerçek dil butonuna tıklanıp EN metinleri ve `0` Türkçe sızıntı doğrulanacak. |
| **P6-UI-03** | **KRİTİK** | `econchess/js/boot.js:70–114` | **`EconChessFlags` %100 Ölü / Süs Kod:** 5 bayrak tanımlandı ancak üretim modüllerinde (`cockpit_module.js`, `math_engine.js`, `app.js`, `final_report_module.js`) **0 tüketici** var. | 5 bayrağın tamamı gerçek motor/arayüz dallarına bağlanacak ve `false` durumunda kapatma testi eklenecek. |
| **P6-UI-04** | **YÜKSEK** | `styles.css:1055–1105`, `cockpit_module.js:226, 416–423`, `index.html:270, 284` | **Açık Tema (`ec-theme-light`) Kontrast Kırıkları:** Dış Ticaret / Ticaret Haddi kartları `bg-white/5 border-slate-700/60` ile beyaz üstüne beyaz kayboluyor; `hover:text-emerald-200`, `hover:text-[#A5F3FC]` ve `text-rose-300/90` açık tema kuralı yok. | `bg-white/5` yerine `ec-subcard` kullanılacak; `html.ec-theme-light` hover ve rose kontrast kuralları eklenecek. |
| **P6-UI-05** | **ORTA** | `index.html:245–253, 331, 778–841`, `final_report_module.js:299–301`, `cockpit_module.js:285–286` | **EN `aria-label`/Placeholder Sızıntısı & 390px Sıkışma:** `aria-label="Şahin Bilgi"` vb. ve `#ec-ai-input` placeholder'ı EN modunda Türkçe kalıyor; final rapor şeridi `-0.00 / -0.00` birimsiz yazıyor ve SFC sızıntısını sabit yeşil boyuyor; akordeonlarda `aria-expanded` yok; dar ekranda `whitespace-nowrap` kesilme riski var. | `data-i18n-aria`/`placeholder` çevirisi, koşullu SFC rengi, birim ekleme, `aria-expanded` ve `sm:whitespace-nowrap` eklenecek. |
| **P6-UI-06** | **KRİTİK** | `econchess/index.html` vs `docs/HANDOVER_V3_MASTER.md:33–140` | **`HANDOVER_V3_MASTER.md` Kapsam Farkı:** 6 üst sekme, 4 sekmeli politika konsolu, yan çekmeceler (`#drawer-ai-analysis`, `#drawer-ppk-press`) ve Amfi Modu yalnızca `v3-preview.html` prototipinde var, ana `index.html` uygulamasına geçirilmemiş. | Kapsam ve faz eşleşmesi netleştirilecek veya ana arayüz geçiş planı açıkça takvimlenecek. |

## 2. Motor, Ekonometri ve E1–E8 / K1–K5 Kusurları

| Kod | Önem | Dosya & Satır | Ampirik Bulgu | Zorunlu Cerrahi Düzeltme |
| :--- | :--- | :--- | :--- | :--- |
| **P6-ECON-01** | **KRİTİK** | `scripts/certify_v3_95ci.mjs:137–142`, `macro_accounting_module.js:56–65` | **K4 4-Sektörlü SFC Totolojisi:** `sHh = -(sGov + sRow + sBank)` diye tanımlayıp toplamın `0` olduğunu iddia etmek cebirsel totolojidir. K4 ve K5 `withHouseholds = false` ile koşuldu. | 4 sektör akımı bağımsız hesaplanıp artık denetlenecek; K4/K5 `withHouseholds = true` yapılacak. |
| **P6-ECON-02** | **KRİTİK** | `scripts/certify_v3_95ci.mjs:75, 155, 215, 449` | **K1 `Chief vs DoNothing` `p = 0.0561 > 0.05` & Ülke Sayısı Hatası:** `G20_COUNTRIES.length === 10` (raporda 20 yazıldı); `n=10` için yanlış normal `erf` kullanıldı ve `p < 0.05` zorlanmadı. | Gerçek Student-*t* CDF, doğru ülke sayısı bildirimi ve `p < 0.05` sert kapısı uygulanacak. |
| **P6-ECON-03** | **KRİTİK** | `econchess/js/math_engine.js:1245` | **Gini Doğrusal Stok Birikim Hatası:** `dExcise` ve `dWealth` ortalamaya dönmeden her çeyrek Gini stoğuna ekleniyor (`TR` 16Ç: `+10p` ÖTV `0.415 -> 0.607`, `+10p` Servet `0.415 -> 0.200`). | Kısmi uyarlamalı hedef Gini stoğu `gini_t = (1-λ)gini_{t-1} + λ·gini*` modeline geçilecek. |
| **P6-ECON-04** | **KRİTİK** | `econchess/js/export_engine.js:287–341` | **`HANDOVER` İhracat Yasağı İhlali:** `ban_n8_ols_phillips: true` kuralına rağmen Python/Stata hâlâ `N=8` Phillips OLS basıyor; `micro_panel_N8000_FE_Logit_Probit`, `mc_panel_30x8_LocalProjections`, DGP uyarısı ve `"Ara Karne (Tamamlanmamış Dönem)"` eksik. | N=8 OLS kaldırılıp zorunlu mikro-panel, MC yerel projeksiyon, DGP uyarısı ve Ara Karne etiketi eklenecek. |
| **P6-ECON-05** | **YÜKSEK** | `math_engine.js:1649–1651`, `agents_engine.js:589–590`, `certify_v3_95ci.mjs:261–302` | **E8 `term_erosion` / `rank_inversion`, E7 Sabit Taban ve Sahte Sobol:** `TR` statüko `8Ç=77.0 -> 12Ç=46.2 -> 16Ç=24.0` eriyor (`CN` `-68.0`); `TR` `16Ç` `+10p` ÖTV (`34.9`) bazdan (`24.0`) yüksek alıyor; `agents_engine.js:589` `exciseT - 18.0` sabit taban yüzünden `TR` (`22`) yapay ceza yiyor; K3 gerçek Sobol değil, tekli OAT ±Δ. | Ülke-çapalı vergi tabanı, ufuk-bağımsız skor kalibrasyonu ve gerçek Saltelli/Sobol örneklemesi kurulacak. |

## 3. Alfa (A1–A5), Beta (B0–B4) ve GitHub CI/CD Kusurları

| Kod | Önem | Dosya & Satır | Bulgu | Zorunlu Cerrahi Düzeltme |
| :--- | :--- | :--- | :--- | :--- |
| **P6-CI-01** | **KRİTİK** | `scripts/ci_verify.mjs:278–290, 301–305` | **Gate 11 ve Gate 13 Sahte Kapılar:** Gate 13 `e2e_4matrix_part6.mjs`'i çalıştırmıyor, yalnızca `fs.existsSync` bakıyor; Gate 11 `percy_snapshots.mjs`'i çalıştırmıyor. | Gate 11 ve Gate 13 gerçek alt süreç çalıştırmasına geçirilecek. |
| **P6-CI-02** | **YÜKSEK** | `.github/workflows/econchess-ci.yml:1–79` | **Orphaned E2E & Eksik CI İşleri:** GitHub Actions `e2e_4matrix_part6.mjs`'i hiç çalıştırmıyor; `certify_v3_95ci.mjs --json` artifact olarak yüklenmiyor; `c8` kapsamı `vm.runInContext` yüzünden `econchess/js/**` satırlarını kaçırıyor. | Koşulsuz `e2e` işi, `certify` JSON artifact yüklemesi ve `::warning::` eksik token bildirimi eklenecek. |
| **P6-CI-03** | **YÜKSEK** | `scripts/ci_verify.mjs:132` | **Gate 3 Yanlış `stepMacro` İmzası:** `M.stepMacro(curState, pol, null, prevPol, q, { countryCode: 'TR' })` üretim imzasıyla (`institutional, shockEffect, householdSummary, prevGuidance`) uyuşmuyor. | Gerçek üretim imzasına geçirilecek. |
| **P6-CI-04** | **ORTA** | `econchess/index.html:6, 18–21`, `boot.js:47`, `observability.js:10`, `engineering_ledger/events.jsonl:6` | **Eski `v2.1.6` Etiketleri & Abartılı Defter Kaydı:** `v3-dev` sürüm etiketleri hâlâ `2.1.6`; `events.jsonl:6` sahte/tüketicisiz özellikleri tam geçmiş gibi kaydetti. | Sürüm politikası netleştirilecek ve `events.jsonl` kayıtları şeffaf kapsam ayrımıyla güncellenecek. |
