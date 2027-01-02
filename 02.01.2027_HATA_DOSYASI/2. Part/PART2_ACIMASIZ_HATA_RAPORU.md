# EconChess v3.0 — PART 2 ACIMASIZ BAĞIMSIZ DENETİM HATA RAPORU (DEÜ LABORATUVAR STANDARDI)

**Denetlenen Commit'ler:** `5486aa42e1bc59fb70a955037ef16631c276f512` (Part 2) + `cf8ff0361af6216eb5a330ff3a27ed5e09c44df5` (Gate 9) (`v3-dev`)  
**Denetim Tarihi:** `2027-01-02`  
**Denetim Protokolü:** `@econchess-denetim` (Dokuz Eylül Üniversitesi Akademik Laboratuvar Standardı — 3 Paralel Salt-Okunur Savcı Alt-Ajan + Node.js Gerçek Motor 6 Ülke Simülasyonu + `/tmp` Gerçek Beta B0–B4 Mutasyonları + Doppler Team Bellek-İçi 7 Canlı Harici LLM API Kör Jürisi)  
**Bağlayıcı Sözleşmeler:** `docs/HANDOVER_V3_MASTER.md:133-137, 175` ve `03.01.2027 tasarım kararları.md`  
**Nihai Hüküm:** **RED (`FAIL`) — PART 2 SERTİFİKASI EKSİK VE GEÇERSİZDİR**

---

## 1. Yönetici Özeti ve Hardwork Karar Kartı

Part 2 (`5486aa4` + `cf8ff03`), Part 3–6'ya kıyasla bazı gerçek iyileştirmeler yapmış olsa da (`SCORECARD_WEIGHTS` `30/25/15/15/15` tanımı, çıplak `theme-light` kalıntısının sıfırlanması, `CDS/1000` hatasının olmaması, giriş/brifing öncesi sıfır dokunuş), Dokuz Eylül Üniversitesi iktisat laboratuvarında doğrudan redde yol açacak **3 kritik motor/skorlama açığı** ve **6/10 Beta mutasyon kaçağı** barındırmaktadır:
1. **`NaN`/`Infinity` Sızıntısı (`P2-ECON-01`):** `hasNonFiniteCore` (`math_engine.js:1804-1834`) yalnızca 5 alanı denetlediği için `car=NaN` (`28.7`), `npl=NaN` (`28.8`), `gini=NaN` (`30.8`), `reserveMonths=NaN` (`28.8`) ve `trustIndex=NaN` (`5.0`) girişleri `0.0 (F)` yerine sahte pozitif puan ve `cap=C` üretmektedir.
2. **Basın Bonusu `scoreCap` / `gradeCap` Deliği (`P2-ECON-02`):** `final_report_module.js:861-885` içinde fallback `computeLetterGrade` `gradeCap`'i yok saymakta; `applyPressScoreImpact` ise `newTotal`'ı `scoreCap`'e kıstırmadığı için `74.0/100 (C)` puan-harf çelişkisi üretmektedir.
3. **Ortodoks Taylor Kuralının 6 Ülkede `D`/`F`'e Çökmesi (`P2-ECON-03`):** `POLICY_PRESETS.orthodox` (`math_engine.js:345-380`), `trust=98/100` ve yakınsamış enflasyona rağmen `FISCAL_BLOWOUT`/`DEBT_SURGE` nedeniyle tüm 6 ülkede (ABD `37.6 F`, Almanya `41.3 D`, Japonya `38.2 F`, İngiltere `40.0 D`, Brezilya `19.8 F`, TR 16Q `54.6 D` — `term_erosion`) başarısız olmaktadır.

| Önem Derecesi | Bulgu Sayısı | Dağılım |
| :--- | :---: | :--- |
| **KRİTİK (Bloker)** | **7** | 3 Skorlama/Motor, 2 Tasarım/SheetJS/`tab-autopsy`, 2 Alfa/Beta Gate 9 |
| **YÜKSEK** | **7** | 1 Getiri Eğrisi/TR Yönlendirme, 3 İhracat/TR-EN (`TÜFE`), 3 Beta Mutasyon |
| **ORTA** | **5** | 3 TR Q1/Akademi/HANK Ajan, 1 AI Prompt/Adlandırma, 1 Gate 9/Ledger |
| **DÜŞÜK** | **2** | 1 `CDS/10000` Notasyon Açıklaması, 1 Akademi Alt Başlık Asimetrisi |
| **TOPLAM** | **21** | **%100 Ampirik Kanıtlı (Node.js ham çıktı + dosya:satır)** |

- **Hardwork Karar Kartı:**
  1. **Karar:** `RED / PART 2–6 TAM HATA HARİTASI TAMAMLANDI → CERRAHİ ONARIMA GEÇ`
  2. **Gerekli Varlıklar & En Ucuz Tedarik:** 0 TL; mevcut `econchess/` kod tabanı + Node.js deterministik test süiti + Doppler Team (7 LLM + Percy + Codecov + Sentry).
  3. **En Yüksek Verimli Yöntem & Tek Kaldıraç Hamlesi:** Part 2 + Part 3 + Part 4 + Part 5 + Part 6'nın tüm 24/26/21'lik bulgu haritası artık elimizde; tek seferlik **Faz 1 (Çekirdek İktisat & Skorlama Motoru Onarımı)** → **Faz 2 (6-Sekme + 4-Kanal + TR↔EN Tasarım & Laboratuvar Onarımı)** → **Faz 3 (Gerçek 5/5 Beta CI + Percy + %95 CI Sertifikasyonu)** sırasıyla ilerlemek.
  4. **İkinci En İyi Alternatif & Durdurma Eşiği:** Önce yalnızca `math_engine.js` + `macro_accounting_module.js` + `final_report_module.js` içindeki tüm KRİTİK iktisat/skorlama hatalarını kapatıp DEÜ laboratuvarına hazır çekirdek motoru kilitlemek; tek bir `NaN` sızıntısı, K5 Goodhart exploit veya `D`/`F` ortodoks çöküşü kalırsa onarımı kapatmamak.

---

## 2. Skorlama SSOT, E6/E8 ve İktisat Bulguları (`P2-ECON-01` .. `P2-ECON-08`)

| Kod | Önem | Dosya:Satır | Ham Sayısal Kanıt ve Akademik Risk | Zorunlu Düzeltme |
| :--- | :--- | :--- | :--- | :--- |
| **P2-ECON-01** | **KRİTİK** | `econchess/js/math_engine.js:1804-1834` | `hasNonFiniteCore` 5 kritik değişkeni kaçırıyor: `car=NaN → 28.7 (F, cap=C)`, `npl=NaN → 28.8`, `gini=NaN → 30.8`, `reserveMonths=NaN → 28.8`, `trustIndex=NaN → 5.0` (sıfır yerine pozitif skor sızıntısı). | Skorlamaya giren tüm sayısal alanlar `Number.isFinite` kontrolüne dahil edilip koşulsuz `0.0 (F)` kilitlenmelidir. |
| **P2-ECON-02** | **KRİTİK** | `econchess/js/final_report_module.js:861-885` | Fallback `computeLetterGrade` `gradeCap`'i yok sayıyor; `applyPressScoreImpact` `newTotal`'ı `scoreCap`'e kıstırmıyor (`base=66, cap=C` + `+8.0` basın bonusu → **`74.0/100 (C)`** çelişkisi). | `newTotal = Math.min(scoreCap, base + delta)` zorunlu kılınmalı ve fallback `computeLetterGrade` `gradeCap` mantığıyla eşitlenmelidir. |
| **P2-ECON-03** | **KRİTİK** | `econchess/js/math_engine.js:345-380` | `POLICY_PRESETS.orthodox` (Taylor kuralı) 6 ülkenin tamamında `trust=98` ve yakınsamış enflasyona rağmen `FISCAL_BLOWOUT`/`DEBT_SURGE` nedeniyle `D`/`F`'e çöküyor: **US `8Q=37.6 (F)`**, **DE `41.3 (D)`**, **JP `38.2 (F)`**, **GB `40.0 (D)`**, **BR `19.8 (F)`**, **TR `8Q=70.5(B) → 12Q=59(D) → 16Q=54.6(D)`** (`term_erosion`). | `POLICY_PRESETS.orthodox` içine otomatik mali kural/dengeleyici eklenmeli veya `FISCAL_BLOWOUT` eşikleri ülke başlangıç mali yapısına göre kalibre edilmelidir. |
| **P2-ECON-04** | **YÜKSEK** | `econchess/js/math_engine.js:1980-2035` | US/DE/JP sözlü yönlendirmeye doğru tepki verirken **TR (`rate=36`) altında `hawkish/neutral/dovish` tepkisi tam `0.00`** (`expInf=26.27, 2Y=27.45, 10Y=21.77`). Ayrıca **JP 10Y tahvil faizi `%10.86–11.07`** (gerçek dışı doğrusal `debt * 0.025` vade primi). | Yüksek enflasyon rejiminde yönlendirme kanalının sıfıra kilitlenmesi giderilmeli; vade primi içbükey/tavanlı ve rezerv para duyarlı yapılmalıdır. |
| **P2-ECON-05** | **ORTA** | `econchess/js/math_engine.js` | TR Q1 aktif dezenflasyonda hafif **`rank_inversion`** (`36% → 35.5` > `47% → 34.5` > `55% → 34.1`) ve `EARLY_EXIT_INCOMPLETE (-16)` kaynaklı `false_cap_lockout (F)`. | `earlyCrisisDisinf` ödül-ceza dengesi enflasyon düşüşü ve CDS iyileşmesine daha duyarlı kalibre edilmelidir. |
| **P2-ECON-06** | **ORTA** | `econchess/js/academy_drawer.js:31,33,34`; `math_engine.js:1601,1628,1633` | Akademi metni hâlâ **`IV. 4 Eksenli Makro Performans Karnesi`** ve eski **%35 / %20 / %20** ağırlıklarını yazıyor; `math_engine.js` yorumlarında eski `%23 / %14 / %21` kalıntısı duruyor. | Akademi metni ve kod yorumları `SCORECARD_WEIGHTS (30/25/15/15/15)` ile birebir eşitlenmelidir. |
| **P2-ECON-07** | **ORTA** | `econchess/js/agents_engine.js` | 1.000 ajan koşusunda `A02` stresi 3/4 rejimde `98.0` tavanına doymuş, `A09` stresi 4/4 rejimde `41.4`'te donmuş; aşırı faizde `353/1000` ajan `dsti=92` tavanına yapışıyor. | `A02`/`A09` stres fonksiyonlarındaki doyma/donma noktaları kalibre edilmeli ve `92%` DSTI tavanı sansürleme notuyla raporlanmalıdır. |
| **P2-ECON-08** | **DÜŞÜK** | `econchess/js/academy_drawer.js:24,63,559-560`; `math_engine.js:1110,1183` | Belgede ondalık `CDS/10000`, motorda yüzde puan `cds/100.0` kullanılıyor (sayısal eşdeğerlik doğru, `CDS/1000` hatası 0; ancak birim farkı açıklanmamış). | Formül açıklamasına ondalık `CDS/10000` ≡ yüzde puan `CDS/100` notu eklenmelidir. |

---

## 3. Tasarım, 4-Matris ve TR↔EN Parite Bulguları (`P2-UI-01` .. `P2-UI-07`)

*(Doğrulanan PASS maddeleri: çıplak `theme-light` kalıntısı `0`, `CDS/1000` hatası `0`, giriş/brifing öncesi sıfır dokunuş korunmuş.)*

| Kod | Önem | Dosya:Satır | Ham Kanıt | Zorunlu Düzeltme |
| :--- | :--- | :--- | :--- | :--- |
| **P2-UI-01** | **KRİTİK** | `econchess/js/export_engine.js:65, 225-232, 353, 465` | SheetJS (`XLSX`) yedek yolu (`s1Rows`) ve varsayılan `sc` fallback objeleri hâlâ **4 eksenli** (`policyCredibility` yok). | SheetJS yedek yoluna ve tüm fallback `sc` nesnelerine 5. eksen (`policyCredibility`, `%15`) eklenmelidir. |
| **P2-UI-02** | **YÜKSEK** | `econchess/js/export_engine.js:350-459` | LaTeX dışa aktarımı 5 eksenli skor tablosunu hiç yazmıyor, `v1.4 / 20 denklem` kalıntısı taşıyor ve `isEn` desteği sıfır. | LaTeX çıktısı `v3.0 / 31 denklem`, 5 eksen tablosu ve tam TR/EN desteğiyle güncellenmelidir. |
| **P2-UI-03** | **YÜKSEK** | `econchess/js/export_engine.js:120-125, 224-238` | ExcelJS ve SheetJS özet/ajan sayfalarında `isEn` kontrolü eksik (EN modda Türkçe başlıklar ve `roleTr`/`sectorTr`). | Tüm ExcelJS ve SheetJS sayfalarına tam `isEn` çevirisi eklenmelidir. |
| **P2-UI-04** | **YÜKSEK** | `econchess/js/final_report_module.js:779` | İngilizce modda sınıf kıyaslama tablosunda sabit Türkçe **`TÜFE`** sızıntısı. | `(isEn ? 'CPI' : 'TÜFE')` ile düzeltilmelidir. |
| **P2-UI-05** | **ORTA** | `econchess/js/ai_auditor_engine.js:502-504`; `export_engine.js:799` | TR prompt'ta İngilizce `pts` ve `None` sızıntısı; PDF (`Mali Disiplin`) ile rapor (`Mali ve Dış Denge`) arasında eksen adı kayması. | `pts`/`None` yerelleştirilmeli ve 5 eksen adı tek SSOT sözlükten okunmalıdır. |
| **P2-UI-06** | **KRİTİK** | `econchess/index.html`; `econchess/js/final_report_module.js` | `docs/HANDOVER_V3_MASTER.md:133-136` kapsamındaki `tab-autopsy` sekmesi ve `e8_anomaly_shield` UI bileşeni üretimde yok. | `tab-autopsy` ve `e8_anomaly_shield` kartı üretim arayüzüne eklenmelidir. |
| **P2-UI-07** | **DÜŞÜK** | `econchess/js/academy_drawer.js:209` vs `:337` | TR alt başlıkta `1.000 Hanehalkı` bilgisi eksik (EN'de mevcut). | TR ve EN alt başlıkları eşitlenmelidir. |

---

## 4. Alfa (A1–A5), Beta (B0–B4 Gerçek Mutasyon) ve Gate 9 Bulguları (`P2-CI-01` .. `P2-CI-06`)

| Kod | Önem | Dosya:Satır | Ham Kanıt | Zorunlu Düzeltme |
| :--- | :--- | :--- | :--- | :--- |
| **P2-CI-01** | **KRİTİK** | `scripts/ci_verify.mjs:241, 253` | `SCORECARD_WEIGHTS` toplamı **`1.45`** yapıldığında (**B1a**) Gate 9 `EXIT 0` döndü ve `"SSOT 30/25/15/15/15 verified"` yazdı. | 5 ağırlığın tamamı ve `sum === 1.00` çalışma zamanında asserte edilmelidir. |
| **P2-CI-02** | **KRİTİK** | `scripts/ci_verify.mjs:243-244` | `computeYieldCurve` Gate 9'da hiç çağrılmıyor ve `typeof === 'number'` `NaN`'ı geçiriyor; **B2a** (`piExp = piNow`) `EXIT 0` ile kaçtı. | `Number.isFinite` ve iki farklı yönlendirme/beklenti ile `computeYieldCurve` fark testi eklenmelidir. |
| **P2-CI-03** | **YÜKSEK** | `scripts/ci_verify.mjs:243-244` | TR Q1 `earlyCrisisDisinf` kalibrasyonu test edilmiyor; **B2b** (`earlyCrisisDisinf = false`) `EXIT 0` ile kaçtı. | TR Q1 `HIGH_INFLATION_BREACH` cezası ve `gradeCap` sayısal aralıkla doğrulanmalıdır. |
| **P2-CI-04** | **YÜKSEK** | `scripts/ci_verify.mjs:240-253` | `agents_engine.js` Gate 9'da hiç test edilmiyor; **B3a** (A12 eski doğrusal formüle dönüş) `EXIT 0` ile kaçtı. | A02/A09/A12 birim testleri Gate 9'a eklenmelidir. |
| **P2-CI-05** | **YÜKSEK** | `scripts/ci_verify.mjs:251-252` | `ai_auditor_engine.js` kontrolü saf `.includes('PolicyCredibility=')`; **B3c** (`/* PolicyCredibility= */` yorumu) `EXIT 0` ile kaçtı. | Prompt üreticisi çalışma zamanında çağrılıp 5. eksen doğrulanmalıdır. |
| **P2-CI-06** | **ORTA** | `scripts/ci_verify.mjs:249-250`; `engineering_ledger/events.jsonl:2` | `export_engine.js` Gate 9'da yok (**B4b** `EXIT 0` kaçtı); `events.jsonl:2` `"beta_b0_b4": "5/5 CERTIFIED_PASS"` iddiası 6/10 kaçakla çelişiyor ve ham kanıt logu depoda yok. | `export_engine.js` 5. eksen testi eklenmeli ve `events.jsonl:2` sertifikası düzeltici kayıtla revize edilmelidir. |

---

## 5. Gerçek Beta B0–B4 Mutasyon Laboratuvarı Tablosu (`/tmp` — `cf8ff03`)

| Test | Enjekte Edilen Mutasyon | `ci_verify.mjs` Çıkış Kodu | Gate 9 Kararı |
| :--- | :--- | :---: | :--- |
| **B0** | Temiz `cf8ff03` tabanı | `0` | Baseline PASS |
| **B1a** | `SCORECARD_WEIGHTS` toplamı **`1.45`** (`growthJobs:0.50, fiscal:0.25, equity:0.25`) | **`0`** | **KAÇTI (SAHTE PASS)** |
| **B1b / B1c** | Eski `29/22/15/13/21` ağırlıkları / `gradeCap` devre dışı | `1` | YAKALANDI |
| **B2a** | `computeYieldCurve` içinde `piExp = piNow` (bağlantı koparma) | **`0`** | **KAÇTI (SAHTE PASS)** |
| **B2b** | `earlyCrisisDisinf = false` (TR Q1 kalibrasyonu kapatma) | **`0`** | **KAÇTI (SAHTE PASS)** |
| **B3a** | `agents_engine.js` A12 eski doğrusal formüle dönüş | **`0`** | **KAÇTI (SAHTE PASS)** |
| **B3b / B4a** | `PolicyCredibility=` tamamen silme / `theme-light` geri dönüşü | `1` | YAKALANDI (kırılgan dize) |
| **B3c** | `ai_auditor_engine.js` `PolicyCredibility=` silip `/* PolicyCredibility= */` yorumu koyma | **`0`** | **KAÇTI (SAHTE PASS)** |
| **B4b** | `export_engine.js` 5. eksen satırını `'SILINDI'` yapma | **`0`** | **KAÇTI (SAHTE PASS)** |

**Sonuç:** 10 gerçek mutasyondan **6'sı (`B1a, B2a, B2b, B3a, B3c, B4b`) `EXIT 0` ile Gate 9'u delmiştir.**

---

## 6. 7 Canlı Harici LLM API Kör Jüri Sonuçları (Doppler Team Bellek-İçi)

| # | Sağlayıcı & Model | HTTP | Karar | Temel Gerekçe |
| :-: | :--- | :---: | :---: | :--- |
| 1 | **Cloudflare Workers AI** (`@cf/meta/llama-3.3-70b-instruct-fp8-fast`) | `200` | **FAIL** | `hasNonFiniteCore` 5 alan eksiği, `gradeCap` yok sayma, `orthodox` 6 ülkede D/F, TR yönlendirme 0 etki, SheetJS 4 eksen. |
| 2 | **Pollinations** (`openai`) | `200` | **FAIL** | `NaN` pozitif skor sızıntısı, `74/100 C` kap çelişkisi, `orthodox` çöküşü (`term_erosion`), SheetJS/LaTeX 5. eksen eksiği, Gate 9 kaçakları. |
| 3 | **Groq** (`openai/gpt-oss-20b`) | `200` | **FAIL** | `hasNonFiniteCore` açığı, basın bonusu sınırı yok, `orthodox` D/F çöküşü, TR yönlendirme sıfır etki, SheetJS 4 eksen. |
| 4 | **OpenRouter** (`openrouter/free`) | `200` | **FAIL** | 5 alanda `NaN` sızıntısı, `74/100 (C)` çelişkisi, 6 ülkede `orthodox` D/F, SheetJS/LaTeX eksikleri, 6/10 Beta mutasyon kaçağı. |
| 5 | **NVIDIA NIM** (`nvidia/nemotron-3-nano-omni-30b-a3b-reasoning`) | `200` | **KISMI (0 PASS)** | Düşünce zincirinde `VERDICT: FAIL` yönünü ve `hasNonFiniteCore` bulgusunu teyit edip token sınırında kesildi. |
| 6 | **Gemini** (`models/gemma-4-26b-a4b-it`, key#1) | `200` | **KISMI (0 PASS)** | Düşünce zincirinde `P2-ECON-01..03`, `tab-autopsy` ve 6/10 Beta kaçağını doğrulayıp token sınırında kesildi (`0 PASS`). |
| 7 | **Z.ai** (`glm-4.7-flash`) | `429` | **ERİŞİM SINIRI** | Ardışık yoğun istek nedeniyle `HTTP 429 Too Many Requests` (0 PASS). |

**Kör Jüri Konsensüsü:** `6/7 HTTP 200` — Tam karar üreten **4/4 model oybirliğiyle `FAIL`**, toplamda **`0 PASS`**.
