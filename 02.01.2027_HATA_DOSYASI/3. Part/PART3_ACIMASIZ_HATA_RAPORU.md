# EconChess v3.0 — PART 3 ACIMASIZ BAĞIMSIZ DENETİM HATA RAPORU (DEÜ LABORATUVAR STANDARDI)

**Denetlenen Commit:** `7d548009b34158d3edfa6b2dbae82a2a6f3b057d` (`v3-dev`)  
**Denetim Tarihi:** `2027-01-02`  
**Denetim Protokolü:** `@econchess-denetim` (Dokuz Eylül Üniversitesi Akademik Laboratuvar Standardı — 3 Paralel Salt-Okunur Savcı Alt-Ajan + Node.js Gerçek Motor IRF/K2/K4/K5 Simülasyonları + `/tmp` Gerçek Beta B0–B4 Mutasyonları + Doppler Team Bellek-İçi 7 Canlı Harici LLM API Kör Jürisi)  
**Bağlayıcı Sözleşmeler:** `docs/HANDOVER_V3_MASTER.md:95-145, 176` ve `03.01.2027 tasarım kararları.md`  
**Nihai Hüküm:** **RED (`FAIL`) — PART 3 SERTİFİKASI GEÇERSİZDİR (DEÜ LABORATUVARINDAN MEVCUT HALİYLE RED YER)**

---

## 1. Yönetici Özeti ve Hardwork Karar Kartı

Part 3 (`7d54800`), Dokuz Eylül Üniversitesi iktisat laboratuvarı jürisinde anında akademik redde yol açacak **3 ölümcül iktisadi-matematiksel hata** barındırmaktadır:
1. **ÖTV Seviye–Türev Hatası (`P3-ECON-01`):** `exciseCostPush = dExcise * 0.19` (`math_engine.js:1126-1127`) vergi *seviyesi* farkını her çeyrek *enflasyona* ekleyerek +10pp ÖTV şokunda ABD'de `+13.14 pp`, Almanya'da `+12.18 pp`, Japonya'da `+13.58 pp` enflasyon patlaması (tavan `%45`'te `%35–37` hiperenflasyon) üretmektedir.
2. **4-Sektörlü SFC Totolojisi (`P3-ECON-02`):** `macro_accounting_module.js:56-64` içinde `sHh = -(sGov + sRow) - sBank` tanımlandığı için `sfcLeakage` cebirsel tıkaç (plug) nedeniyle her zaman `0.00` çıkmakta, kasıtlı bozuk bütçe/cari açıkta bile sızıntıyı gizlemektedir.
3. **`gini` Sürüklenmesi ve K5 Goodhart Ödül-Hack (`P3-ECON-03`):** `nextGini` (`math_engine.js:1245`) her çeyrek birikimli sürüklenerek 2 yılda fiziksel olmayan `0.200` tabanına yapışmakta; `wealth+10` büyümeyi düşürdüğü halde ABD (`88.4 A → 91.1 A+`), Almanya (`90.6 → 92.8 A+`) ve Japonya'da (`79.4 B → 84.4 A`) skoru/notu yapay şişirmekte; `fxDep=40%` ise tüm 4 ülkede baz skoru yenmektedir.

Buna ek olarak `precautionarySaving` ve `computePolicyCoordination` makroya **0.0000 geri besleme** veren kozmetik çıktılardır; `transmissionQueue` 1 çeyrek faz kaymalıdır; `tab-households`, `tab-banking`, 4 sekmeli politika konsolu ve Master Handover'daki `spend_infra/transfers/current`, `forward_guidance_2q`, `IMF IPF Kur Rejimi`, `3 Tarihsel Kriz` üretimde **0 satır**dır; Gate 10 ise 5 gerçek Beta mutasyonunu (`B1b`, `B2c`, `B3`, `B4a`, `B4b`) `EXIT 0` ile kaçırmıştır.

| Önem Derecesi | Bulgu Sayısı | Dağılım |
| :--- | :---: | :--- |
| **KRİTİK (Bloker)** | **11** | 4 İktisat/Matematik, 3 Tasarım/Tooltip, 4 Alfa/Beta/Ledger |
| **YÜKSEK** | **10** | 4 İktisat/Geri Besleme, 4 Tasarım/4-Kanal/TR-EN, 2 Beta Mutasyon |
| **ORTA** | **4** | 2 İktisat/Ajan, 1 Erişilebilirlik, 1 CI SSOT |
| **DÜŞÜK** | **1** | 1 G20 Başlangıç Vergi Eksikliği |
| **TOPLAM** | **26** | **%100 Ampirik Kanıtlı (Node.js ham çıktı + dosya:satır)** |

- **Hardwork Karar Kartı:**
  1. **Karar:** `RED / DURDUR VE CERRAHİ ONAR` — Part 3 bu haliyle DEÜ laboratuvar testine kesinlikle çıkarılmamalıdır.
  2. **Gerekli Varlıklar & En Ucuz Tedarik:** 0 TL; mevcut `econchess/` kod tabanı + Node.js deterministik simülasyon + Doppler Team (7 LLM + Percy + Codecov + Sentry).
  3. **En Yüksek Verimli Yöntem & Tek Kaldıraç Hamlesi:** Önce Part 2'yi de hızlıca tarayıp (veya doğrudan Part 3→4→5→6 sırasıyla) tek bir birleşik cerrahi onarım fazında önce çekirdek iktisat motorunu (`P3-ECON-01..08`), ardından `03.01.2027 tasarım kararları.md` 6-sekme/4-kanal mimarisini ve gerçek 5/5 Beta CI kapılarını kapatmak.
  4. **İkinci En İyi Alternatif & Durdurma Eşiği:** Önce yalnızca `math_engine.js` + `macro_accounting_module.js` iktisadi hatalarını kapatıp Node.js IRF/K5 testinden geçirerek akademik motoru kurtarmak; tek bir K5 exploit veya `sfcLeakage` totolojisi kalırsa laboratuvara çıkmayı durdurmak.

---

## 2. İktisat, Matematik ve E1–E8 / K2–K5 Bulguları (`P3-ECON-01` .. `P3-ECON-11`)

*(Node.js v18.20.4 üzerinde gerçek `math_engine.js` + `agents_engine.js` + `macro_accounting_module.js` 8 çeyreklik TR / US / DE / JP koşuları ile doğrulanmıştır.)*

| Kod | Önem | Dosya:Satır | Ham Sayısal Kanıt ve Akademik Risk | Zorunlu Düzeltme |
| :--- | :--- | :--- | :--- | :--- |
| **P3-ECON-01** | **KRİTİK** | `econchess/js/math_engine.js:1126-1127` | `exciseCostPush = dExcise * 0.19` her çeyrek enflasyona ekleniyor (düzey–türev hatası). +10pp ÖTV şoku 8Q: **US `dInf=+13.14 pp` (`88.4 A → 20.3 F`)**, **DE `+12.18 pp` (`90.6 A+ → 27.8 F`)**, **JP `+13.58 pp` (`79.4 B → 11.4 F`)**, TR `+3.38 pp`. Tavan `excise=45%`: US `%36.6`, DE `%34.8`, JP `%37.3` hiperenflasyon. | `exciseCostPush` tek seferlik değişim (`currExcise - prevExcise`) üzerinden 1–4 çeyrek sönümleyen (baz etkili) geçici impuls olarak modellenmelidir. |
| **P3-ECON-02** | **KRİTİK** | `econchess/js/macro_accounting_module.js:56-64` | `sPrivateTotal = -(sGov + sRow); sHh = sPrivateTotal - sBank; leak = sHh + sBank + sGov + sRow`. Kasıtlı bozuk yapay durum (`budget=-14, CA=-11.5, dur=4.8, fxOpen=4.0, debt=150`) → **`sfcLeakage: 0`**. Cebirsel plug kimliği, gerçek Godley–Lavoie SFC değil. | `sHh` bağımsız hane halkı gelir–tüketim akımından (`agents_engine`), `sBank` bağımsız bilanço/kâr akımından hesaplanmalı; `sfcLeakage` gerçek muhasebe farkı olmalıdır. |
| **P3-ECON-03** | **KRİTİK** | `econchess/js/math_engine.js:1245, 1081, 1109` | `nextGini` her çeyrek `-dWealth * 0.0022` biriktiriyor → 2 yılda fiziksel olmayan `0.200` taban kilidi. **K5 Goodhart Exploit:** `wealth+10` büyümeyi düşürdüğü halde skoru yükseltiyor (**US `88.4 A → 91.1 A+`**, **DE `90.6 → 92.8 A+`**, **JP `79.4 B → 84.4 A`**). `fxDep=40%` tüm 4 ülkede baz skoru yeniyor (`TR 59.0→60.1`, `DE 91.8→92.3`, `US 88.5→88.6`, `JP 79.7→79.8`). | `nextGini` kalıcı drift yerine hedef-dönüşlü (mean-reverting) veya doğrudan `agents_engine` Lorenz hesabına bağlanmalı; K5 sermaye kaçışı/verimlilik cezası kalibre edilmelidir. |
| **P3-ECON-04** | **KRİTİK** | `docs/HANDOVER_V3_MASTER.md:101-127, 176` | Master Handover Part 3 çekirdek sözleşmesi (`spend_infra`, `spend_transfers`, `spend_current`, `forward_guidance_2q`, `IMF IPF Kur Rejimi / cfm_capital_flow / fx_regime_badge`, `3 Tarihsel Kriz`) üretim kodunda **0 satır**. | Eksik Part 3 çekirdek mekanizmaları `math_engine.js` ve kokpite eksiksiz entegre edilmelidir. |
| **P3-ECON-05** | **YÜKSEK** | `econchess/js/math_engine.js:1233, 1241-1244` | TR tek değişkenli müdahale testi: `precautionarySaving` `0.04` vs `0.42` → **`{ dInf: 0, dGdpG: 0, dGap: 0, dFx: 0, dCar: 0, dCds: 0 }`** (tam `0.0000`, ölü çıktı). `dollarizationRate` (`0.05` vs `0.85`) kur geçişkenliğine (`fxPassThrough`) veya para politikası frenine (`monetaryBrake`) bağlı değil. | `precautionarySaving` tüketim/`outputGap`'e negatif geri beslenmeli; `dollarizationRate` `fxPassThrough` ve `monetaryBrake` katsayılarına bağlanmalıdır. |
| **P3-ECON-06** | **YÜKSEK** | `econchess/js/math_engine.js:790-833, 1369` | `computePolicyCoordination` yalnızca satır `1369`'da dönüş objesine ekleniyor; `expectedInflation`, `nextCds`, `creditImpulse` veya `nextTrustIndex`'e **0 geri besleme** (tamamen kozmetik rozet). | `computePolicyCoordination` adım içinde enflasyon/CDS/güven hesabından önce çalıştırılıp sürekli geri besleme vermelidir. |
| **P3-ECON-07** | **YÜKSEK** | `econchess/js/math_engine.js:836-868, 1041, 1368`; `cockpit_module.js:271` | `stepMacro` `0.25*rT + 0.45*rLag1 + 0.30*rLag2` kullanırken satır `1368` `nextState` gönderdiği için Q1 `+10pp` şokta `queue.rT == queue.rLag1 == 20.56` (gerçek `usedLaggedRR = 9.58` ile uyumsuz, 1 çeyrek faz kayması). `cockpit_module.js:271` 4. parametre `equations`'ı hiç geçmiyor. | `computeTransmissionLags` çağrısına `s` + gerçek `realRate` verilmeli ve `0.25/0.45/0.30` ağırlıkları birebir eşitlenmelidir. |
| **P3-ECON-08** | **YÜKSEK** | `econchess/js/math_engine.js:1109, 1228, 1237` | `fxDepositTaxRate` tüm yerli TL mevduat faizini (`depositRate`) kesiyor (`+10pp` şokta `dNetDep = -3.66 pp`) ve 8 çeyrekte TL'yi **`-7.22%` değerlendirip** CDS'yi `-2.0` düşürüyor. | Yerli TL mevduat stopajı ile FX stopajı ayrılmalı; FX vergisinin kur etkisi kısa vadeli sürtünmeyle sınırlanıp sermaye çıkışı/CDS cezası erken devreye alınmalıdır. |
| **P3-ECON-09** | **ORTA** | `econchess/js/agents_engine.js:275-279, 586-590` | Sabit baz (`18.0 / 15.0`) nedeniyle TR nötr politikasında (`22/15/10`) bile ajanlara yapay `dExciseA = +4.0` şoku uygulanıyor (`avgStress +0.2`). | Ülkenin gerçek `initialExciseTaxRate` / `initialWealthTaxRate` değerleri `stepHouseholds` içine aktarılmalıdır. |
| **P3-ECON-10** | **ORTA** | `econchess/js/math_engine.js:1230-1236` | SVB `bondDurationRisk` tek yönlü/asimetrik: TR `+10pp` faiz artışında `bondDurationRisk=2.94, dCar=-2.72`; `-10pp` faiz indiriminde `0.00` (AFS değer artışı yok). *(Not: K4 NaN/Infinity taraması temiz: `badFinite = 0`.)* | Simetrik mark-to-market veya açık HTM/AFS payı tanımlanmalıdır. |
| **P3-ECON-11** | **DÜŞÜK** | `econchess/js/math_engine.js:23` | Yalnızca TR'de başlangıç vergileri tanımlı; diğer 9 G20 ülkesinde (`US, DE, GB, JP, CN, IT, FR, CA, BR`) `undefined` → sessiz `18/15/5` fallback. | Tüm 10 G20 ülkesine gerçekçi başlangıç vergi oranları tanımlanmalıdır. |

---

## 3. Tasarım, 4-Kanal (`Açık/Koyu × Web/Mobil`) ve TR↔EN Parite Bulguları (`P3-UI-01` .. `P3-UI-08`)

*(Giriş / ülke seçimi / brifing öncesi sıfır dokunuş kuralı korunmuştur — `index.html` değişikliği yalnız `#page-cockpit` içindedir.)*

| Kod | Önem | Dosya:Satır | Ham Kanıt | Zorunlu Düzeltme |
| :--- | :--- | :--- | :--- | :--- |
| **P3-UI-01** | **KRİTİK** | `econchess/index.html:6, 226-515` | `tab-households`, `tab-banking`, `tab-lab`, `tab-autopsy`, `tab-amfi` ve 4 politika sekmesi (`ptab-monetary/fiscal/banking/external`) üretim `index.html`'de **0 eşleşme**. Hâlâ eski `v2.1.6` tek kokpiti. | `03.01.2027 tasarım kararları.md` Bölüm 2 uyarınca 6 üst sekme + 4 sekmeli politika konsolu yerinde revizeyle kurulmalıdır. |
| **P3-UI-02** | **KRİTİK** | `econchess/index.html:267, 284-287`; `cockpit_module.js:248-264, 409-410, 647-660` | `FISCAL_EXTRA_LEVERS` `ptab-fiscal` yerine gizli akordeona (`#cockpit-fiscal-levers`, `hidden`), `bondDurationRisk`/`fxOpenPosition` ise `tab-banking` yerine kokpit yan sütununa sıkıştırılmış. | Anayasadaki sekme yerleşimine taşınmalıdır. |
| **P3-UI-03** | **KRİTİK** | `econchess/js/tooltip_katex_engine.js`; `cockpit_module.js:46-48, 134` | Her yeni sürgü `(i)` butonu üretmesine rağmen `tooltip_katex_engine.js` içinde `exciseTaxRate`, `wealthTaxRate`, `fxDepositTaxRate`, `bondDurationRisk`, `fxOpenPosition`, `dollarizationRate`, `precautionarySaving` için **0 kayıt** var (kırık `(i)` butonları). | 7 yeni gösterge için tam TR+EN `(i)` formül ve açıklama kayıtları eklenmelidir. |
| **P3-UI-04** | **YÜKSEK** | `econchess/js/cockpit_module.js:134, 139, 141, 419, 422, 645` | TR modunda sabit İngilizce `aria-label` sızıntısı: `Info`, `Decrease`, `Increase`, `Capital Flow Info`, `Trade Balance Info`, `Terms of Trade Info`. | Tüm `aria-label` nitelikleri `isEn ? ... : ...` ile çift dilli yapılmalıdır. |
| **P3-UI-05** | **YÜKSEK** | `econchess/js/cockpit_module.js:252-263`; `econchess/css/styles.css` | Açık temada (`ec-theme-light`) `#monetary-fiscal-conflict-card` rozet sınıfları (`bg-rose-500/15`, `border-rose-500/45`, `bg-amber-500/15`, `bg-emerald-500/15`), `hover:text-emerald-200` ve `border-slate-700/40..50` için **0 override**. | `styles.css` içine yüksek kontrastlı `ec-theme-light` geçersiz kılmaları eklenmelidir. |
| **P3-UI-06** | **YÜKSEK** | `econchess/js/cockpit_module.js:278, 281` | `#transmission-lag-bar` içinde sabit koyu hex renkler (`text-[#F1D592]`, `text-[#58A6FF]`) açık tema arka planında kontrast kırığı üretiyor. | Semantik tema değişkenlerine geçirilmelidir. |
| **P3-UI-07** | **YÜKSEK** | `econchess/js/cockpit_module.js:276-287, 647-660` | `390×844` mobilde `#transmission-lag-queue` ve `#cockpit-bank-duration-fx` `text-[9px]` + `truncate` + `grid-cols-2` ile başlıkları sıkıştırıp kesiyor. | Mobilde `>=11px` ve kırpılmasız (`break-words`) yerleşim uygulanmalıdır. |
| **P3-UI-08** | **ORTA** | `econchess/index.html:284`; `cockpit_module.js:659, 1878-1882` | `#btn-toggle-fiscal-levers` `aria-expanded`/`aria-controls` ve `min-h-[44px]` dokunma hedefinden yoksun; `Precautionary Sav.` kesik kısaltma. | Erişilebilirlik nitelikleri, `44px` dokunma alanı ve tam etiket (`Precautionary Saving`) eklenmelidir. |

---

## 4. Alfa (A1–A5), Beta (B0–B4 Gerçek Mutasyon) ve Ledger Bulguları (`P3-CI-01` .. `P3-CI-07`)

| Kod | Önem | Dosya:Satır | Ham Kanıt | Zorunlu Düzeltme |
| :--- | :--- | :--- | :--- | :--- |
| **P3-CI-01** | **KRİTİK** | `scripts/ci_verify.mjs:68, 255-275` | `macro_accounting_module.js` Gate 10'da hiç yüklenip çalıştırılmıyor. **B3** (`leak=999.99; sHh=12345; sBank=-9999`) → **`EXIT 0` (KAÇTI)**. | `macro_accounting_module.js` sandbox'ta çalıştırılıp gerçek SFC farkı asserte edilmelidir. |
| **P3-CI-02** | **KRİTİK** | `scripts/ci_verify.mjs:272-274` | `cockpit_module.js` için saf `.includes()` dize araması. **B4a** (`var FISCAL_EXTRA_LEVERS = [];`) → **`EXIT 0` (KAÇTI)**. | `FISCAL_EXTRA_LEVERS` uzunluğu, anahtarları ve DOM bağlaması çalışma zamanında doğrulanmalıdır. |
| **P3-CI-03** | **KRİTİK** | `scripts/ci_verify.mjs:259-265` | `wealthInvDrag`, `wealthRev`, `fxDepTaxRev`, `gini`, `capitalFlowFriction` Gate 10'da test edilmiyor. **B1b** (dördünü sıfırlama) → **`EXIT 0` (KAÇTI)**. | Her 3 verginin tüm aktarım kanalları ayrı ayrı asserte edilmelidir. |
| **P3-CI-04** | **YÜKSEK** | `scripts/ci_verify.mjs:266-271` | `coord.score` ve `fxOpenPosition` doğrudan test edilmiyor. **B2c** (`score = -999`) → **`EXIT 0` (KAÇTI)**. (Temiz `7d54800`'de bile `aligned` durumu `score: 48` üretiyor.) | `0 <= score <= 100`, `aligned.score > conflict.score` ve Q1 `fxOpenPosition > 0` doğrudan asserte edilmelidir. |
| **P3-CI-05** | **YÜKSEK** | `scripts/ci_verify.mjs:255-275` | `precautionarySaving` hiç test edilmiyor (`agents_engine.js`'de 0 eşleşme). **B4b** (`nextPrecSaving = 0.0`) → **`EXIT 0` (KAÇTI)**. | `precautionarySaving` sınır ve stres tepkisi Gate 10'a eklenmelidir. |
| **P3-CI-06** | **KRİTİK** | `engineering_ledger/events.jsonl:3` | Sahte `"status": "CERTIFIED_PASS", "beta_mutation": "5/5"` ve ağır `P3_T1..P3_T5` metrik uyuşmazlığı: `P3_T2.dGini` ledger `-0.0148` vs gerçek 4Q **`-0.088` (~5,9x fark)**; `P3_T2.dGdpExt` ledger `-0.494` vs gerçek **`-2.73` (~5,5x fark)**; `P3_T1.dInf` `0.48` yalnız Q1 (4Q `1.86`). | `events.jsonl:3` düzeltici satırla **REVOKED** işaretlenmeli; ledger sayıları otomatik deterministik betikten yazılmalıdır. |
| **P3-CI-07** | **ORTA** | `scripts/ci_verify.mjs:196` | `runCountrySim` `inst` içine 3 başlangıç vergisini (`initialExciseTaxRate`, `initialWealthTaxRate`, `initialFxDepositTaxRate`) geçirmiyor. | Tek kaynaklı `initialPolicy` aktarımı sağlanmalıdır. |

---

## 5. Gerçek Beta B0–B4 Mutasyon Laboratuvarı Tablosu (`/tmp` Kopyası)

| Test | Enjekte Edilen Mutasyon | `ci_verify.mjs` Çıkış Kodu | Gate 10 Kararı |
| :--- | :--- | :---: | :--- |
| **B0** | Temiz `7d54800` | `0` | Baseline PASS |
| **B1a** | `math_engine.js`: `exciseRev=0, exciseCostPush=0, fiscalTaxCdsPen=0, stopajDolEffect=0` | `1` | YAKALANDI |
| **B1b** | `math_engine.js`: `wealthInvDrag=0, wealthRev=0, fxDepTaxRev=0, nextGini=s.gini` | **`0`** | **KAÇTI (SAHTE PASS)** |
| **B2a** | `math_engine.js`: `fxOpenPosition = 99.99` | `1` | TESADÜFİ YAKALAMA (`car` 4.5 tabanına sıkıştı) |
| **B2b** | `math_engine.js`: `bondDurationRisk = 0.0` | `1` | YAKALANDI |
| **B2c** | `math_engine.js`: `computePolicyCoordination` içinde `score = -999` | **`0`** | **KAÇTI (SAHTE PASS)** |
| **B2d** | `math_engine.js`: `status` dallarını `'aligned'` yap | `1` | YAKALANDI |
| **B3** | `macro_accounting_module.js`: `leak = 999.99; sHh = 12345; sBank = -9999` | **`0`** | **KAÇTI (SAHTE PASS)** |
| **B4a** | `cockpit_module.js`: `var FISCAL_EXTRA_LEVERS = [];` | **`0`** | **KAÇTI (SAHTE PASS)** |
| **B4b** | `math_engine.js`: `var nextPrecSaving = 0.0;` | **`0`** | **KAÇTI (SAHTE PASS)** |

**Sonuç:** 9 sabotaj senaryosundan **5'i (`B1b`, `B2c`, `B3`, `B4a`, `B4b`) `EXIT 0` ile Gate 10'u delmiştir.** `"beta_mutation": "5/5"` iddiası geçersizdir.

---

## 6. 7 Canlı Harici LLM API Kör Jüri Sonuçları (Doppler Team Bellek-İçi)

Tüm 7 sağlayıcı paralel çağrılmış ve **7/7 HTTP 200 OK** alınmıştır (**0 PASS**):

| # | Sağlayıcı & Model | HTTP | Karar | Temel Gerekçe |
| :-: | :--- | :---: | :---: | :--- |
| 1 | **Cloudflare Workers AI** (`@cf/meta/llama-3.3-70b-instruct-fp8-fast`) | `200` | **FAIL** | ÖTV düzey–türev hatası, SFC totolojisi, `nextGini` Goodhart açığı, E7 ve `computePolicyCoordination` sıfır geri besleme. |
| 2 | **Pollinations** (`openai`) | `200` | **FAIL** | ÖTV hiperenflasyon patlaması, SFC totolojisi, `nextGini` K5 exploit, `transmissionQueue` off-by-one, Beta kaçışları ve 5,9x ledger çelişkisi. |
| 3 | **Groq** (`openai/gpt-oss-20b`) | `200` | **FAIL** | ÖTV 8Q patlaması, SFC tıkaç değişkeni, E7 `precautionarySaving` 0 etki, `transmissionQueue` hatası, `agents_engine` sabit baz + 9 G20 eksiği. |
| 4 | **Gemini** (`models/gemma-4-26b-a4b-it`, key#2) | `200` | **FAIL** | ÖTV türev–seviye karmaşası, SFC totolojisi, `nextGini` Goodhart şişirmesi, Beta mutasyon kaçışları, `events.jsonl:3` tutarsızlıkları. |
| 5 | **Z.ai** (`glm-4.7-flash`) | `200` | **FAIL** | ÖTV hiperenflasyon, SFC 0.00 totolojisi, `index.html` v2.1.6 (0 eşleşme), 5 Beta kaçışı, `events.jsonl` 5,9x sahte sertifika. |
| 6 | **NVIDIA NIM** (`nvidia/nemotron-3-nano-omni-30b-a3b-reasoning`) | `200` | **KISMI (0 PASS)** | Düşünce zincirinde kritik bulgulara dayanarak `VERDICT: FAIL` yönünü belirleyip token sınırında kesildi (`0 PASS`). |
| 7 | **OpenRouter** (`openrouter/free`) | `200` | **KISMI (0 PASS)** | Düşünce zincirinde `math_engine.js`/`macro_accounting_module.js` kritik bulgularını işlerken token sınırında kesildi (`0 PASS`). |

**Kör Jüri Konsensüsü:** `7/7 HTTP 200` — Tam karar üreten **5/5 model oybirliğiyle `FAIL`**, toplamda **`0 PASS`**.
