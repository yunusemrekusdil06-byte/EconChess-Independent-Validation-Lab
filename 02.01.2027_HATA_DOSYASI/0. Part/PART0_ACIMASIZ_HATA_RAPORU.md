# EconChess v3.0 — Part 0 Acımasız DEÜ Laboratuvar Denetim Raporu

**Denetim Tarihi:** 02.01.2027  
**Hedef Kapsam:** Part 0 Altyapı, Master Handover Spec (`docs/HANDOVER_V3_MASTER.md`: `9cc33e6`, `d5602b4`, `cf8ff03`), CI Gate 1–8 (`scripts/ci_verify.mjs`, `.github/workflows/econchess-ci.yml`), `engineering_ledger/events.jsonl`, `LESSONS_SUMMARY.md`, Staging İzolasyonu (`econchess/worker.js`, `econchess/wrangler.jsonc`)  
**Dal:** `v3-dev` (`main` @ `4ae59eaab86b9edcc574e5a1141796482cb24c3b` ve canlı `econchess.com.tr` **ZERO-TOUCH**)  
**Genel Karar:** **RED (`FAIL`)**  
**Toplam Doğrulanmış Bulgu:** **15** (`4 CRITICAL`, `8 HIGH`, `3 MEDIUM`, `0 LOW`)

## 1. Hardwork Karar Kartı
- **Karar:** `RED / BLOKLA` — Part 0 sözleşmesi kendi içinde çelişkili, staging izolasyonu kodda yok ve CI Gate 1–13 gerçek sabotajların 7/7'sini kaçırıyor.
- **Gerekli Varlıklar ve En Ucuz Tedarik:** Mevcut yerel Node.js, Doppler Team kasası, GitHub Actions ve tekil SSOT spec temizliği (0 TL ek maliyet).
- **En Yüksek Verimli Tek Kaldıraç Hamlesi:** `docs/HANDOVER_V3_MASTER.md` ile `03.01.2027 tasarım kararları.md` çelişkilerini tek SSOT belgesinde kilitleyip `scripts/ci_verify.mjs`'i regex/varlık kontrolünden gerçek davranışsal/AST/SFC/secret doğrulamasına yükseltmek.
- **İkinci En İyi Alternatif ve Durdurma Eşiği:** Mevcut CI kapılarını bırakıp sadece yeni test eklemek (yetersiz; `M1..M7` kaçakları yeşil kalmaya devam eder). Durdurma eşiği: Beta B0–B4 mutasyon yakalama oranı `< %100` ise hiçbir faz `PASS` alamaz.

## 2. Mimari, Spec, Sözleşme ve Ledger Bulguları (`P0-ARCH-01..08`)

1. **`P0-ARCH-01` [CRITICAL] `git log 9cc33e6`, `engineering_ledger/events.jsonl:1-6`, `engineering_ledger/LESSONS_SUMMARY.md:6`:** Part 0 için bağımsız commit ve defter kaydı yok. `9cc33e6` Part 0 ile Part 1'i tek commit'te karıştırıyor; `events.jsonl` satır 1 (`v2.1.6`) sonrası doğrudan satır 2 (`Part 2`) kaydına atlıyor. `LESSONS_SUMMARY.md:6` hâlâ `8/8 gates` diyor (`ci_verify.mjs:307` 13 gate).
2. **`P0-ARCH-02` [HIGH] `docs/HANDOVER_V3_MASTER.md:89-100` vs `03.01.2027 tasarım kararları.md:30-35,43-46`:** Doğrudan SSOT arayüz çelişkileri: kolon oranı `36% / 64%` vs `40% / 60%`; grafik ızgarası `2x2 ECharts grid` vs `tek sütunlu geniş 7 grafik`; AI/PPK `slide-over drawer` vs `brifing tarzı modal`; `(i)` bilgi ikonu `slide-over right drawer` vs `kompakt popover`.
3. **`P0-ARCH-03` [HIGH] `docs/HANDOVER_V3_MASTER.md:130-140` vs `03.01.2027 tasarım kararları.md:39-40`:** `HANDOVER_V3_MASTER.md:132` 6 dışa aktarımı `tab-lab` altına, `03.01.2027 tasarım kararları.md:40` 9 formatlı dışa aktarım merkezini `Amfi Modu` altına koyuyor; Canlı PPK konumu (`Otopsi Ekranı` vs kokpit çekmecesi) çelişkili.
4. **`P0-ARCH-04` [MEDIUM] `docs/HANDOVER_V3_MASTER.md:32,81-84` vs `03.01.2027 tasarım kararları.md:15`:** `page-country-select` ekranı bir belgede "birebir korunur, değiştirilmez", diğerinde "3 kolonlu oyun modu seçimi eklenebilir" olarak tanımlanmış.
5. **`P0-ARCH-05` [HIGH] `docs/HANDOVER_V3_MASTER.md:43,174,197`, `econchess/v3-preview.html` (2.092 satır) vs `econchess/index.html` (869 satır):** "Yerinde revize, baştan yazım yok" kuralına rağmen canlı kod tabanından tamamen kopuk 149.689 baytlık ikiz dosya (`v3-preview.html`) üretilmiş; `scripts/` altında `v3-preview` referansı `0`.
6. **`P0-ARCH-06` [CRITICAL] `docs/HANDOVER_V3_MASTER.md:27-28,63-64,173`, `econchess/wrangler.jsonc:1-15`, `econchess/worker.js`:** Vaat edilen `ENV=staging` ve `STG-` çok oyunculu oda izolasyonu `worker.js` içinde `0` eşleşmeye sahip; `wrangler.jsonc` içinde `env.staging` bloğu yok.
7. **`P0-ARCH-07` [HIGH] `docs/HANDOVER_V3_MASTER.md:2-9`, `doppler.yaml:1-3`, `scripts/doppler_secrets.py:63-75`, `scripts/percy_snapshots.mjs:5-8`, `econchess/index.html:19-20`, `econchess/js/boot.js:23,99`:** Zorunlu araç envanteri fiilen no-op: Doppler CI `--strict` olmadan çalışıyor, Percy `PERCY_TOKEN` yoksa `EXIT 0` ile atlıyor, Sentry DSN ve ConfigCat anahtarı `index.html:19-20`'de boş dize (`content=""`), Camber Student / Azure entegrasyonu `0`.
8. **`P0-ARCH-08` [MEDIUM] `econchess/js/observability.js:10-11`, `econchess/js/boot.js:47`, `econchess/index.html:866-867`, `econchess/js/academy_drawer.js:245`:** `v3-dev` dalında sürüm etiketi tüm dosyalarda hâlâ `2.1.6` (`econchess@2.1.6`, `?v=2.1.6`); `observability.js` yalnızca `production` / `preview` ayrımı yapıyor, `staging` etiketi yok.

## 3. CI İş Akışı ve `scripts/ci_verify.mjs` Bulguları (`P0-CI-01..07`)

1. **`P0-CI-01` [HIGH] `.github/workflows/econchess-ci.yml:27-33,40,48-60,84-102`:** Doppler `--strict` eksik, Codecov `fail_ci_if_error: false`, Percy `PERCY_TOKEN` yoksa atlıyor; `worker.js`, `v3-preview.html` ve `scripts/e2e_4matrix_part6.mjs` CI iş akışında çalıştırılmıyor.
2. **`P0-CI-02` [CRITICAL] `scripts/ci_verify.mjs:32-43`:** Gate 2 (`Secret Leak Gate`) yalnızca 24 önyüz dosyasını tarıyor; `econchess/worker.js`, `scripts/`, `.github/`, `doppler.yaml` ve `econchess/v3-preview.html` kapsam dışı (`M7` `ghp_...` sızıntısı `EXIT 0` ile kaçtı).
3. **`P0-CI-03` [CRITICAL] `scripts/ci_verify.mjs:68-71,189-223`:** Gate 3/6 `macro_accounting_module.js`'i VM bağlamına hiç yüklemiyor (`M2` `leak = 999.9999` `EXIT 0` ile kaçtı) ve Fisher denklemi işaretini doğrulamıyor (`M1` `realLoanRate = loanRate + nextInflation` `EXIT 0` ile kaçtı).
4. **`P0-CI-04` [HIGH] `scripts/ci_verify.mjs:152-164,233-238`:** Gate 4 ve Gate 8 gerçek CSS ayrıştırıcısı yerine ham `RegExp`/`String.match` kullanıyor; `M5` yorum satırı atlatması `EXIT 0` ile geçti.
5. **`P0-CI-05` [HIGH] `scripts/ci_verify.mjs:167-187`:** Gate 5 `academy_drawer.js` EN sözlüğünü denetlemiyor; `M4` EN sözlüğüne Türkçe metin enjeksiyonu `EXIT 0` ile geçti.
6. **`P0-CI-06` [HIGH] `scripts/ci_verify.mjs:180-186,272-274,284,302`:** `index.html`'de `id="page-landing"` gibi kritik kök ekranlar kontrol edilmiyor (`M3` `page-landing` silme + `display:none!important` `EXIT 0` ile geçti).
7. **`P0-CI-07` [MEDIUM] `scripts/ci_verify.mjs:292-306`:** Gate 11–13 büyük ölçüde `fs.existsSync` / `.includes(...)` varlık kontrolüne dayanıyor; `e2e_4matrix_part6.mjs` çalıştırılmıyor, `M6` `v3-preview.html` imhası `EXIT 0` ile geçti.

## 4. Beta B0–B4 Gerçek Mutasyon Testi Tablosu (`/tmp/part0_beta_test`)

| Kod | Mutasyon / Sabotaj | Hedef | Beklenen | Gerçek Exit | Durum |
| :--- | :--- | :--- | :---: | :---: | :--- |
| `B0` | Temiz taban çizgisi | `scripts/ci_verify.mjs` | `0` | `0` | BASELINE (`13/13 PASS`) |
| `M1` | Fisher reel kredi faizi işareti (`-` -> `+`) | `math_engine.js:1209` | `1` | `0` | **KAÇTI (`CRITICAL`)** |
| `M2` | SFC muhasebe sızıntısı (`leak = 999.9999`) | `macro_accounting_module.js:63` | `1` | `0` | **KAÇTI (`CRITICAL`)** |
| `M3` | `id="page-landing"` sil + `display:none!important` | `index.html:88` | `1` | `0` | **KAÇTI (`HIGH`)** |
| `M4` | EN sözlüğüne Türkçe metin sızıntısı | `academy_drawer.js:238` | `1` | `0` | **KAÇTI (`HIGH`)** |
| `M5` | Kırık CSS seçicisini yorum satırıyla atlatma | `styles.css:2982,3223` | `1` | `0` | **KAÇTI (`HIGH`)** |
| `M6` | `v3-preview.html` içeriğini tamamen bozma | `econchess/v3-preview.html` | `1` | `0` | **KAÇTI (`CRITICAL`)** |
| `M7` | `worker.js` içine gerçek formatlı `ghp_...` token | `econchess/worker.js` | `1` | `0` | **KAÇTI (`CRITICAL`)** |
| `M8` | Pozitif kontrol: `div#ec-recovery-banner` silme | `styles.css:3223` | `1` | `1` | Yakalandı (Gate 4) |

**Sonuç:** **7 / 7 gerçek sabotaj `EXIT 0` ile kaçtı** (`BETA CERTIFIED_FAIL`).

## 5. Canlı 7-API Kör Jüri Kararı (Part 0 + Part 1 Birleşik Oturum)

| Sağlayıcı / Model | HTTP | Part 0 Kararı | Not |
| :--- | :---: | :---: | :--- |
| Cloudflare (`@cf/meta/llama-3.3-70b-instruct-fp8-fast`) | `200` | **`FAIL`** | `P0-ARCH-01`, `P0-ARCH-06` ve test/telemetri eksikliği |
| Pollinations (`openai`) | `200` | **`FAIL`** | Bağımsız commit/defter yokluğu, staging ve CI çelişkileri |
| Groq (`openai/gpt-oss-20b`) | `200` | **`FAIL`** | `P0-ARCH-01/06` ve `P0-CI-02/03` kritik blokaj |
| Gemini (`gemma-4-26b-a4b-it`) | `200` | `KISMI (0 PASS)` | `P0-ARCH-01..07` ve 7/7 mutasyon kaçışı doğrulandı |
| OpenRouter (`openrouter/free`) | `200` | `BOS` | Boş gövde döndü |
| NVIDIA NIM (`nvidia/nemotron-3-nano-omni-30b`) | `404` | `ERISILEMEDI` | Model uç noktası `404` |
| Z.ai (`glm-4.7-flash`) | `429` | `LIMIT` | `code 1305: temporarily overloaded` |

**Jüri Özeti:** Tam karar dönen **3 / 3 sağlayıcı oybirliğiyle `FAIL`**, **`0 PASS`**.
