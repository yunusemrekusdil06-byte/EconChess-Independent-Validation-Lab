# EconChess v3.0 — PART 4 ACIMASIZ BAĞIMSIZ DENETİM HATA RAPORU

**Denetlenen Commit:** `65b5651a69459167b2765450d033cea0f62a9fe3` (`v3-dev`)  
**Denetim Tarihi:** `2027-01-02`  
**Denetim Protokolü:** `@econchess-denetim` (3 Paralel Salt-Okunur Savcı Alt-Ajan + `/tmp` Gerçek Beta B0–B4 Mutasyon Laboratuvarı + Doppler Team Bellek-İçi 7 Canlı Harici LLM API Kör Jürisi)  
**Bağlayıcı Sözleşmeler:** `docs/HANDOVER_V3_MASTER.md:33-42, 129-132, 149-158, 177` ve `03.01.2027 tasarım kararları.md`  
**Nihai Hüküm:** **RED (`FAIL`) — PART 4 SERTİFİKASI GEÇERSİZDİR**

---

## 1. Yönetici Özeti ve Hardwork Karar Kartı

Part 4 (`65b5651`), `docs/HANDOVER_V3_MASTER.md`'nin zorunlu kıldığı **Laboratuvar (`tab-lab`)**, **Goethe MMB karşı-olgusal kıyaslama (Taylor / Şahin / Baz)**, **`N=8.000` Mikro-Panel (FE / Logit-Probit)** ve **`30x8` Monte Carlo Local Projections** modüllerinin **hiçbirini (0 satır)** üretmemiştir. Bunun yerine eski `v2.1.6` iskeletine 8 dosyada toplam `+253/-14` satırlık yüzeysel yama atılmış, `ban_n8_ols_phillips: true` yasağı `.py` ve `.do` ihracatlarında aktif olarak ihlal edilmeye devam etmiş, `scripts/percy_snapshots.mjs` yalnızca açılış (`page-landing`) ekranında bırakılmış ve `scripts/ci_verify.mjs` Gate 11 tamamen statik `.includes()` dize taraması olarak yazıldığı için gerçek Beta B1–B4 mutasyonlarında **0/4 (%0) yakalama** üretmiştir.

| Önem Derecesi | Bulgu Sayısı | Dağılım |
| :--- | :---: | :--- |
| **KRİTİK (Bloker)** | **8** | 2 Tasarım/Percy, 2 Ekonometri/Laboratuvar, 4 Alfa/Beta/CI |
| **YÜKSEK** | **9** | 3 Tasarım/TR-EN, 4 Ekonometri/İhracat, 2 Beta Mutasyon |
| **ORTA** | **6** | 2 Tasarım/Sürüm, 3 İhracat/LaTeX, 1 CI/Codecov |
| **DÜŞÜK** | **1** | 1 Tema CSS Çift Tanım |
| **TOPLAM** | **24** | **%100 Kanıtlı (dosya:satır + ham çıktı)** |

- **Hardwork Karar Analizi:** Part 4'ü bu haliyle kabul etmek; Part 5/6'da zaten çöken sertifikasyonun temelini (`tab-lab`, `ban_n8_ols_phillips`, 4-kanal Percy, çalışma zamanı Gate 11) bozuk bırakır. **En verimli yol:** Mevcut `econchess/` kod tabanını sıfırdan yazmadan (`03.01.2027 tasarım kararları.md` Bölüm 1.3), önce Part 3/2 denetim haritasını tamamlayıp ardından tek seferlik cerrahi onarım fazında tüm blokerleri (`tab-lab` + 6 sekme + Goethe MMB + `N=8.000`/`30x8` + gerçek Beta 5/5 Gate 11) kapatmaktır.

---

## 2. Tasarım, 4-Kanal (Sade/Koyu × Web/Mobil), TR↔EN Parite ve Percy Bulguları (`P4-UI-01` .. `P4-UI-08`)

| Kod | Önem | Dosya:Satır | Bulgu ve Ham Kanıt | Zorunlu Düzeltme |
| :--- | :--- | :--- | :--- | :--- |
| **P4-UI-01** | **KRİTİK** | `econchess/index.html:6, 549-580` | `tab-lab`, `tab-cockpit`, `tab-households`, `tab-banking`, `tab-autopsy`, `tab-amfi`, `ptab-*` ve `role="tablist"` aramaları üretim `index.html`'de **0 eşleşme**. Eski `v2.1.6` düzeni ve 3 sütunlu 6 formatlı `#report-export-suite` (`lg:grid-cols-3`) korunmuş; `65b5651` `index.html`'de yalnızca 1 satır (`sentry-cdn` -> boş `<meta>`) değiştirmiştir. | `03.01.2027 tasarım kararları.md` Bölüm 2.1–2.2 uyarınca 3 satırlı üst şerit, 6 üst sekme, 4 sekmeli politika konsolu ve 2 sütunlu 9 formatlı Dışa Aktarım Merkezi yerinde revizeyle eklenmelidir. |
| **P4-UI-02** | **KRİTİK** | `scripts/percy_snapshots.mjs:5-8, 47-65` | `PERCY_TOKEN` yoksa `process.exit(0)` ile sessiz atlıyor. Çalıştığında ise aldığı 5 görüntünün **tamamı açılış (`page-landing`) ekranında** (`Splash & Logo Arc — TR Dark`, `Landing — TR/EN × Dark/Light`); Kokpit, Hanehalkı, Bankacılık, Laboratuvar (`tab-lab`), Final Rapor (`#report-part3-summary-strip`) ve Dışa Aktarım Merkezi için **0 görüntü** var. | Percy betiği tüm 6 sekmeyi + Final Rapor + Dışa Aktarım Merkezini `390px`/`1440px` × `Açık/Koyu` × `TR/EN` matrisinde yakalamalıdır. |
| **P4-UI-03** | **YÜKSEK** | `econchess/js/final_report_module.js:297-302` | `#report-part3-summary-strip` içinde `Bank Duration / FX Risk` ve `4-Sector SFC Leakage` değerlerinde **birim yok**, sıfır değerde sabit `-` öneki yüzünden `-0.00 / -0.00` üretiliyor; `390px` mobilde `grid-cols-2` + `text-[9px]` + `truncate` başlıkları `...` ile kesiyor (`title` yok). | Birim (`pp`/`p`, SFC birimi) ekle, sıfırda `-` işaretini kaldır, mobilde `text-[10.5px]` + kırpılmasız sarım veya tek sütun (`grid-cols-1 sm:grid-cols-2 lg:grid-cols-4`) uygula. |
| **P4-UI-04** | **YÜKSEK** | `econchess/js/export_engine.js:84-239, 276-280, 351-458` | `app.lang === 'en'` iken Excel (`ExcelJS` + `SheetJS`) tüm sekme adları Türkçe (`1_Makro_Zaman_Serisi`, `2_Ozet_ve_Skor`, `3_12_Toplumsal_Kesim`, `4_1000_Hane_Dagilim`), 2./3./4. sayfa başlıkları ve `.py`/`.do`/`.tex` gövdeleri tamamen Türkçe. TR Excel'de ise `coordObj.status` ham İngilizce (`aligned`/`friction`/`fiscal_dominance`) sızdırıyor. | Tüm Excel sekme adları, başlıklar, `coordObj.status` etiketleri ve `.py`/`.do`/`.tex`/`.R` şablonları `app.lang` bayrağına tam bağlanmalıdır. |
| **P4-UI-05** | **YÜKSEK** | `econchess/index.html:54-835` & `econchess/js/cockpit_module.js:134-884` | `aria-label` ve `placeholder` değerlerinde sistematik TR↔EN asimetrisi: `index.html` içinde sabit Türkçe (`Tema Değiştir`, `Giriş Yap`, `Gökbörü AI'ya sor`, `Sesli giriş`) ve sabit İngilizce (`Academy Menu`, `Close`); `cockpit_module.js`'te koşulsuz İngilizce (`Info`, `Decrease`, `Increase`, `NIM Info`, `Gini Info`). | Tüm `aria-label`, `title` ve `placeholder` nitelikleri `data-i18n` veya `isEn ? ... : ...` mekanizmasına bağlanmalıdır. |
| **P4-UI-06** | **ORTA** | `econchess/js/boot.js:46` & `econchess/index.html:6, 18-20` | Part 4 Sentry koruyucusunda `release: 'econchess@2.1.6'`, `index.html`'de `<title>... v2.1.6</title>` ve `?v=2.1.6` asset sorguları sabit kalmış. | Tüm dosyalarda tek kaynaklı `v3.0.0-dev` sürüm etiketi senkronize edilmelidir. |
| **P4-UI-07** | **ORTA** | `econchess/js/final_report_module.js:194-208` | `compRows` tablosunda üst satırlar (`194-201`) TR modunda `pp`, Part 4'te eklenen 4 satır (`205-208`) ise `p` birimini kullanıyor. | Aynı tabloda tek birim standardı (`pp` veya TR için her yerde `puan`) uygulanmalıdır. |
| **P4-UI-08** | **DÜŞÜK** | `econchess/css/styles.css:1079, 3086` | `html.ec-theme-light .text-amber-300` iki kez tanımlı (`#8A5A12` ve `#78350F`); açık tema override'ları mevcut olsa da çift kural bakım riski yaratıyor. | Çift CSS kuralı tek kaynağa indirilmelidir. |

---

## 3. Laboratuvar, Ekonometri ve Dışa Aktarım Bulguları (`P4-ECON-01` .. `P4-ECON-09`)

Node.js üzerinde `export_engine.js` fonksiyonları doğrudan çalıştırılarak ampirik kanıt toplanmıştır.

| Kod | Önem | Dosya:Satır | Bulgu ve Ham Kanıt | Zorunlu Düzeltme |
| :--- | :--- | :--- | :--- | :--- |
| **P4-ECON-01** | **KRİTİK** | `docs/HANDOVER_V3_MASTER.md:129-132, 177`; `econchess/js/export_engine.js:1504-1513` | `goethe_mmb_counterfactual_overlay` (Taylor/Şahin/Baz kıyaslama), `micro_panel_N8000_FE_Logit_Probit` ve `mc_panel_30x8_LocalProjections` üretim kodunda **0 satır**. `export_engine.js` yalnızca eski 8 dışa aktarım fonksiyonunu dışa aktarıyor. | `tab-lab` altına çalışan Goethe MMB karşı-olgusal motoru, `N=8.000` mikro-panel ve `30x8` Monte Carlo Local Projections ihracatları eklenmelidir. |
| **P4-ECON-02** | **KRİTİK** | `docs/HANDOVER_V3_MASTER.md:155-156`; `econchess/js/export_engine.js:296-299, 340-343` | `ban_n8_ols_phillips: true` kuralı **aktif olarak ihlal ediliyor**. `.py` (`:296-299`): `np.polyfit(df["unemployment"], df["inflation"], 1)` ile Phillips OLS basıyor; `.do` (`:340-343`): `regress inflation unemployment output_gap` ve `regress cds inflation debt_gdp budget_balance real_rate` basıyor. | `N=8` tekil seri OLS Phillips/CDS regresyonları `.py` ve `.do` şablonlarından tamamen silinmeli; yerine `N=8.000` FE/Logit-Probit ve `30x8` Local Projections konulmalıdır. |
| **P4-ECON-03** | **YÜKSEK** | `docs/HANDOVER_V3_MASTER.md:157`; `econchess/v3-preview.html:1699`; `econchess/js/export_engine.js:1504-1513` | Gerçek `.R` panel ekonometri dışa aktarım fonksiyonu üretimde **yok**; tek referans `v3-preview.html:1699`'daki kukla `onclick="alert('R Panel Ekonometri Betiği (.R) indiriliyor.')"` butonudur. | Üretim `export_engine.js` içine çalışan `.R` panel ekonometri betiği (`plm`/FE + Logit/Probit + Local Projections) eklenmelidir. |
| **P4-ECON-04** | **YÜKSEK** | `docs/HANDOVER_V3_MASTER.md:158`; `econchess/js/export_engine.js:248-455` | `prepend_dgp_methodology_disclaimer: true` zorunlu olmasına rağmen `.csv`, `.xlsx`, `.py`, `.do`, `.tex` ve PDF çıktılarında sentetik DGP uyarısı **0 eşleşme**. | Tüm ihracatların en üstüne TR/EN sentetik DGP metodoloji uyarısı eklenmelidir. |
| **P4-ECON-05** | **YÜKSEK** | `docs/HANDOVER_V3_MASTER.md:152-154`; `econchess/js/export_engine.js:581-583`; `econchess/js/final_report_module.js:141` | `completedQ < maxQ` (erken çıkış) durumunda zorunlu `"Ara Karne (Tamamlanmamış Dönem)"` etiketi yok; düz `'Tamamlanan Ufuk: 1 / 8 Çeyrek'` basılıyor. | Erken çıkışta PDF, HTML rapor, `.tex` ve `.xlsx` özet sayfalarına `"Ara Karne (Tamamlanmamış Dönem)"` / `"Interim Report (Incomplete Term)"` rozeti zorunlu eklenmelidir. |
| **P4-ECON-06** | **YÜKSEK** | `econchess/js/export_engine.js:291, 338`; `econchess/js/math_engine.js:31-78` | Python (`:291`) `pi_target = 2.0 if df["inflation"].iloc[0] < 2.0 else 5.0` ve Stata (`:338`) sabit `5.0` kullanıyor. `US` (`3.7%`), `DE` (`2.6%`), `GB` (`3.6%`), `JP` (`2.5%`) için gerçek `institutional.piTarget = 2.0%` iken `5.0%` ile yanlış Taylor kuralı hesaplanıyor. | Ülkenin gerçek `institutional.piTarget` ve `institutional.rStar` değerleri ihracatlara doğrudan enjekte edilmelidir. |
| **P4-ECON-07** | **ORTA** | `econchess/js/export_engine.js:106-107, 222, 266-267` | Aynı simülasyon için CSV `dollarization_rate = 0.45`, `precautionary_saving = 0.16` (0–1 ondalık) yazarken Excel `Dollarization_Pct = 45`, `Precautionary_Saving_Pct = 16` (`*100` yüzde) yazıyor. | CSV ve XLSX birim sözleşmesi birleştirilmeli veya sütun başlıklarında birim açıkça belirtilmelidir. |
| **P4-ECON-08** | **ORTA** | `econchess/js/export_engine.js:225-238` | SheetJS (`window.XLSX`) yedek yolu 4 yerine **3 sayfa** (`4_1000_Hane_Dagilim` eksik) ve 5 yerine **4 eksen** (`policyCredibility` %15 eksik) üretiyor. | SheetJS yedeği ExcelJS ile 4 sayfa + 5 eksen + TR/EN birebir eşitlenmelidir. |
| **P4-ECON-09** | **ORTA** | `econchess/js/export_engine.js:287, 365-367, 381` | `.py` (`:287`) `ECONCHESS v1.3`, `.tex` (`:381`) `20 yapısal makroekonomik denklem ... EconChess v1.4` yazıyor. Ayrıca `.tex` `pmItems` (`:365-367`) `esc()` olmadan `&`, `%`, `_` basıyor (Overleaf derleme hatası). | Sürüm/denklem sayısı dinamik okunmalı; tüm `.tex` dinamik metinleri `esc()` süzgecinden geçirilmelidir. |

---

## 4. Alfa (A1–A5), Beta (B0–B4) ve CI/CD Bulguları (`P4-CI-01` .. `P4-CI-07`)

| Kod | Önem | Dosya:Satır | Bulgu ve Ham Kanıt | Zorunlu Düzeltme |
| :--- | :--- | :--- | :--- | :--- |
| **P4-CI-01** | **KRİTİK** | `scripts/ci_verify.mjs:277-290` | Gate 11 hiçbir Part 4 modülünü (`export_engine.js`, `final_report_module.js`, `boot.js`, `observability.js`, `percy_snapshots.mjs`) **çalıştırmamaktadır**; %100 statik `fs.readFileSync` + `.includes()` dize aramasıdır. | Gate 11 gerçek çalışma zamanı testine (TR/EN export üretimi, mock DOM final rapor, sahte `fetch`/`sendBeacon` casuslu Sentry testi, mock Percy smoke testi) dönüştürülmelidir. |
| **P4-CI-02** | **KRİTİK** | `econchess/js/observability.js:1-31` & `econchess/index.html:866` | `observability.js` commit `65b5651`'de **hiç değiştirilmemiş**, boş-DSN koruması taşımıyor ve `index.html:866`'dan yüklenmeye devam ediyor. B2 mutasyonunda enjekte edilen `fetch('https://fake-sentry.invalid/envelope')` Gate 11'den `EXIT_CODE=0` ile kaçtı. | `observability.js` içine de boş-DSN koruması eklenip Gate 11'de VM ile test edilmeli veya tek kaynak (`boot.js`) bırakılmalıdır. |
| **P4-CI-03** | **KRİTİK** | `scripts/percy_snapshots.mjs:5-8` & `scripts/ci_verify.mjs:288-289` | B3 mutasyonunda `percy_snapshots.mjs` içi boşaltılıp `FAKE_PERCY_PASS_NO_SNAPSHOTS; process.exit(0)` yazıldığında Gate 11 **`EXIT_CODE=0`** ile PASS verdi. | Gate 11'e mock `@percy/playwright` ile gerçek snapshot çağrı sayısı ve genişlik (`[390, 1440]`) doğrulaması eklenmelidir. |
| **P4-CI-04** | **YÜKSEK** | `econchess/js/export_engine.js:84-109, 213-224` | B1 mutasyonunda `isEnXl = false`, `exciseTaxRate = 999999`, `sfcLeak = 'CORRUPT_NaN'` enjekte edildi; Gate 11 **`EXIT_CODE=0`** ile kaçırdı. | `export_engine.js` TR/EN çıktı hücre değerleri Gate 11'de mekanik assertion ile doğrulanmalıdır. |
| **P4-CI-05** | **YÜKSEK** | `econchess/js/final_report_module.js:205-208, 285-303` | B4 mutasyonunda geçerli syntax ile `sfcLeakage = 999999.99` ve `bondDurationRisk = -9999` enjekte edildi; Gate 11 **`EXIT_CODE=0`** ile kaçırdı. | `final_report_module.js` DOM şeridi değerleri hesaplanan SFC/vade riskiyle eşitlenmelidir. |
| **P4-CI-06** | **ORTA** | `.github/workflows/econchess-ci.yml:45-60, 84-102` | Codecov `fail_ci_if_error: false`; eksik `CODECOV_TOKEN` / `PERCY_TOKEN` durumunda iş akışı sessiz yeşil geçiyor. | Eksik secret atlaması `::warning::` ile görünür kılınmalı ve "çalıştı-geçti" ile "atlandı" ledger'da ayrılmalıdır. |
| **P4-CI-07** | **KRİTİK** | `engineering_ledger/events.jsonl:4` | Ledger kaydı `"status": "CERTIFIED_PASS", "ci_gates": "11/11", "beta_mutation": "5/5"` iddiasında; oysa gerçek Beta B1–B4 yakalama oranı **0/4 (%0)** ve ham mutasyon kanıtı yok (Alfa A5 ihlali). | `events.jsonl:4` düzeltici satırla **REVOKED** işaretlenmeli; gerçek 5/5 Beta yakalaması kanıtlanana kadar `CERTIFIED_PASS` verilmemelidir. |

---

## 5. Gerçek Beta B0–B4 Mutasyon Laboratuvarı Sonuçları (`/tmp` Kopyası)

| Test | Enjekte Edilen Mutasyon | `node --check` | `scripts/ci_verify.mjs` Çıkış Kodu | Sonuç |
| :--- | :--- | :---: | :---: | :--- |
| **B0** | Temiz kopya (mutasyon yok) | `0` | **`0`** | Baseline PASS |
| **B1** | `export_engine.js`: `isEnXl=false`, `exciseTaxRate=999999`, `sfcLeak='CORRUPT_NaN'` | `0` | **`0`** | **KAÇIRDI (SAHTE PASS)** |
| **B2** | `observability.js`: `fetch('https://fake-sentry.invalid/envelope')` eklendi | `0` | **`0`** | **KAÇIRDI (SAHTE PASS)** |
| **B3** | `percy_snapshots.mjs`: tüm snapshot gövdesi boş kestirmeyle değiştirildi | `0` | **`0`** | **KAÇIRDI (SAHTE PASS)** |
| **B4** | `final_report_module.js`: `sfcLeakage=999999.99`, `bondDurationRisk=-9999` | `0` | **`0`** | **KAÇIRDI (SAHTE PASS)** |

**Beta B1–B4 Semantik Yakalama Oranı:** **0 / 4 (%0)** — Gate 11 sahte denetçidir.

---

## 6. 7 Canlı Harici LLM API Kör Jüri Sonuçları (Doppler Team Bellek-İçi)

Tüm 7 sağlayıcı paralel olarak çağrılmış ve **7/7 HTTP 200 OK** alınmıştır (**0 PASS**):

| # | Sağlayıcı & Model | HTTP | Karar | Temel Gerekçe |
| :-: | :--- | :---: | :---: | :--- |
| 1 | **Cloudflare Workers AI** (`@cf/meta/llama-3.3-70b-instruct-fp8-fast`) | `200` | **FAIL** | `index.html` `tab-lab`/6 sekme 0 eşleşme, Percy yalnız Landing, `ban_n8_ols_phillips` ihlali, Gate 11 statik 0/4 Beta. |
| 2 | **Pollinations** (`openai`) | `200` | **FAIL** | `export_engine.js` N=8 OLS aktif, `index.html` v2.1.6, Percy 0 kokpit/lab görüntüsü, Gate 11 sahte güvence, DGP/Ara Karne eksik. |
| 3 | **Groq** (`openai/gpt-oss-20b`) | `200` | **FAIL** | Goethe MMB / `N=8000` / `30x8 MC` yok, `ban_n8_ols_phillips` ihlali, `.R`/DGP/Ara Karne yok, 4-kanal + TR/EN kırık, Beta 0/4. |
| 4 | **NVIDIA NIM** (`nvidia/nemotron-3-nano-omni-30b-a3b-reasoning`) | `200` | **FAIL** | Eksik Part 4 modülleri, Percy/CI yetersizliği, `ban_n8_ols_phillips` ve `early_exit_rule` ihlalleri, statik Gate 11. |
| 5 | **OpenRouter** (`openrouter/free`) | `200` | **KISMI (0 PASS)** | Düşünce zincirinde 5 temel Part 4 teslimatının (`Goethe MMB`, `N=8000`, `30x8 MC`, `ban_n8_ols_phillips`, `tab-lab`) teslim edilmediğini teyit etti; token sınırında kesildi. |
| 6 | **Gemini** (`models/gemma-4-26b-a4b-it`, key#2) | `200` | **KISMI (0 PASS)** | Düşünce zincirinde `tab-lab` ve temel Part 4 modüllerinin üretimde 0 satır olduğunu teyit etti; token sınırında kesildi. |
| 7 | **Z.ai** (`glm-4.7-flash`) | `200` | **KISMI (0 PASS)** | Master Handover Part 4 kapsamı ve Design Lock çözümlemesi sırasında token sınırında kesildi (PASS vermedi). |

**Kör Jüri Konsensüsü:** `7/7 HTTP 200` — Tam karar üreten **4/4 model oybirliğiyle `FAIL`**, toplamda **`0 PASS`**.
