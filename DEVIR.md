# EconChess v3.0 — Acil Sohbet Devir ve Operasyon Protokolü

**Tarih:** 02 Ocak 2027  
**Kaynak Dal:** `v3-dev` (`origin/v3-dev` @ `adfebb0` üstüne kaydedildi)  
**Üretim Dalı (`main`):** `4ae59eaab86b9edcc574e5a1141796482cb24c3b` (`v2.1.6-production-backup`) — **ZERO-TOUCH (ASLA DOKUNULMAZ)**  
**Yetkili Teknik Sözleşme:** `docs/HANDOVER_V3_MASTER.md`

## 1. Proje Kimliği, Depo ve Dal İzolasyonu

* **Proje:** EconChess v3.0 (`https://econchess.com.tr/`)
* **GitHub Deposu:** `https://github.com/yunusemrekusdil06-byte/EconChess-Independent-Validation-Lab.git`
* **Üretim Dalı Kilidi (`main`):** Proje sahibinin nihai yazılı onayı olmadan `main` dalına ve canlı siteye asla dokunulmaz.
* **Geliştirme Dalı (`v3-dev`):** Tüm geliştirme, denetim, düzeltme ve hata arşivleri yalnızca `v3-dev` dalında yürütülür.
* **Yerinde Revize Kuralı:** Mevcut ~19.000 satırlık çalışan `econchess/` kod tabanı baştan yazılmaz; tüm değişiklikler mevcut dosyalar üzerinde yerinde revize ile yapılır.

## 2. Mutlak Yasaklar ve Çalışma Kuralları (Asla İhlal Edilmeyecek)

1. **Yasaklı Kelime Kuralı:** Git'e uzaktan yükleme anlamındaki 4 harfli İngilizce kelime (`p` ile başlayan) hiçbir yanıtta, tabloda, kod yorumunda, dosya adında veya işlem açıklamasında **asla** yazılmayacak. Yerine yalnızca **"GitHub'a kaydetmek"** veya **"uzak depoya göndermek"** kullanılacak.
2. **API İzin Ekranı Spam Yasağı:** Kullanıcıyı aynı iş için tekrar tekrar dış API veya komut izin ekranlarıyla bunaltmak kesinlikle yasaktır. Zorunlu harici çağrılar tek bir birleşik komutta toplanır.
3. **Sohbetten Anahtar Arama ve Tekrar Anahtar İsteme Yasağı:** Eski/üst sohbet geçmişinden API anahtarı aranmaz; anahtarlar asla koda, dosyaya, GitHub'a veya loglara yazılmaz. Merkezi anahtar kaynağı **Doppler Team**'dir.
4. **Sahte `PASS` ve Kestirme Yasağı:** Totolojik formüller, `fs.existsSync` ile geçiştirilen sahte kapılar, tıklamasız sözde E2E testleri veya çalıştırılmayan araçlar için `PASS` verilmez. Kanıtı olmayan her madde `FAIL` veya `UNVERIFIED` yazılır.
5. **Komut Politikası Kuralı:** `pkill -9` gibi politika reddi tetikleyen komutlar çalıştırılmaz. Headless Chromium'da `127.0.0.1` kurumsal engel verirse `file://` + `--allow-file-access-from-files` + izole `--user-data-dir` kullanılır.
6. **Doğrudanlık ve Kanıt Kuralı:** Her bulgu kesin `dosya:satır` referansı ve ham sayısal çıktı ile sunulur. Emoji, gereksiz dolgu ve boş övgü kullanılmaz.
7. **Onay Kapısı:** Sorunsuz ve kullanıcı onayıyla tamamlanan Partlar `v3-dev` dalına **GitHub'a kaydedilir**; `main` dalına geçiş yalnız nihai onayladır.

## 3. Zorunlu Kurumsal Araç Envanteri (GitHub Student Pro) ve Gerçek Durum

`docs/HANDOVER_V3_MASTER.md` satır 1–9 uyarınca her Part başlangıcında okunması zorunlu envanter ve 02.01.2027 gerçek teknik durumu:

| Araç (GitHub Student Pro) | Sözleşmedeki Görevi | 02.01.2027 Gerçek Teknik Durum |
| :--- | :--- | :--- |
| **Doppler Team** ($0/ay, 250 proje) + **1Password** | Merkezi API/gizli anahtar kasası ve GitHub Actions Secrets senkronu | Belgede tanımlı; `doppler.yaml`, CLI bağlantısı ve CI senkronu **henüz kurulmadı (eksik)**. |
| **GitHub Actions** + **Codecov Developer** | `.github/workflows/econchess-ci.yml` otomatik CI ve `lcov.info` kapsamı | Actions `v3-dev`'de çalışıyor ama `e2e`, `upload-artifact`, `$GITHUB_STEP_SUMMARY` ve Beta B0–B4 yok; `c8` `vm.runInContext` satırlarını kaçırıyor; Codecov `fail_ci_if_error: false`. |
| **BrowserStack Percy** (5.000 ekran/ay) + **Automate & Live** | 4-Matris (TR/EN × Koyu/Açık × Mobil/Masaüstü) piksel regresyonu ve gerçek cihaz testi | `percy_snapshots.mjs` mevcut ama token bağlı değil / sessizce atlıyor; Automate/Live bağlı değil. |
| **ConfigCat Student** (1.000 feature flag) | Sıfır riskli özellik aç/kapa anahtarları | `boot.js` içinde `EconChessFlags` tanımlı ama SDK anahtarı boş ve kod tabanında **0 tüketici** (ölü kod). |
| **Sentry Sponsored Team** + **Sentry Seer** | 50K canlı hata, 500 session replay (`observability.js`) | `<meta>` DSN alanı boş, pasif/no-op. |
| **Camber Student** (40 CPU saat/ay) + **Azure for Students** ($100 kredi) | Ağır Monte Carlo, `N=8.000` panel, Sobol, Bootstrap %95 CI (Azure şu an $0) | Henüz teknik entegrasyon yapılmadı. |

* **Değişmez Kural (`HANDOVER_V3_MASTER.md:9`):** *Hesap açılması ≠ teknik entegrasyon; her aracın çalıştığı mekanik testle kanıtlanır.*

## 4. Canlı 7 Dış API Kör Jürisi Düzeni (2027 Doğrulanmış Modeller)

Kör jüri denetimlerinde yalnızca 2 sağlayıcıyla yetinmek **yasaktır**; çalışan **7 dış sağlayıcının tamamı** paralel çalıştırılır (anahtarlar Doppler'den bellek içi çekilir; tüm HTTP çağrılarında zorunlu `User-Agent: Mozilla/5.0 (compatible; Google-Agent; +https://developers.google.com/crawling/docs/crawlers-fetchers/google-agent)` kullanılır):

1. **Cloudflare Workers AI:** `@cf/meta/llama-3.3-70b-instruct-fp8-fast`
2. **Pollinations:** `openai` (`https://gen.pollinations.ai/v1/chat/completions`)
3. **OpenRouter:** `openrouter/free` (`max_tokens >= 512`, `content || reasoning || reasoning_content` okunur)
4. **Groq:** `openai/gpt-oss-20b` (`max_tokens >= 1024`)
5. **NVIDIA NIM:** `nvidia/nemotron-3-nano-omni-30b-a3b-reasoning` (`max_tokens >= 1024`)
6. **Gemini (Anahtar 1 & 2):** `models/gemma-4-26b-a4b-it` (`gemini-2.5-*` emekli)
7. **Z.ai:** `glm-4.7-flash` (`max_tokens >= 1024`, geçici `429` yeniden denemesi)

* **Bakiye/Anahtar Engelli Sağlayıcılar (Devre Dışı):** Novita (`403`), Mistral 1&2 (`402`), SambaNova (`402`), Upstage (`403`), Cohere (`401`), Kilo (`308`).

## 5. 5 Katmanlı Ajan Mimarisi ve Aktif 8 Denetim Protokolü

* **Katman 1 — Proje Direktörü (Kullanıcı):** Strateji, öncelik ve Part onay kapısı sahibi.
* **Katman 2 — Baş Mühendis / Orkestratör (Ana Ajan):** Atomik görev dağıtımı, SSOT ve çapraz dosya regresyon koruması.
* **Katman 3 — Paralel Yapıcı Alt-Ajanlar:** Dosya kilidi (*File-Scope Lock*) ile Motor/İktisat, Arayüz/4-Matris UX, Ekonometri/Dışa Aktarım ve Çok Oyunculu kolları.
* **Katman 4 — 3 Bağımsız İç Savcı Alt-Ajan (Salt-Okunur):** (a) Tasarım & 4-Matris UI/UX Savcısı, (b) E1–E8 İktisadi Gerçeklik & Motor Savcısı, (c) K1–K5 / Alfa-Beta / GitHub CI-CD Savcısı.
* **Katman 5 — 7 Canlı Dış API Kör Jürisi + Bağımsız Laboratuvar:** Tarafsız harici yargı ve deterministik CI kapıları.
* **Zorunlu Aktif Protokoller:** `alfa-denetimi` (A1–A5), `beta-denetimi` (B0–B4 gerçek hata enjeksiyonu), `iktisat-gerceklik-denetimi` (E1–E8 + `rank_inversion`, `term_erosion`, `collapse_leakage`, `false_cap_lockout`), `kurumsal-juri-denetmeni` (K1–K5 %95 CI, Saltelli-Sobol, Goodhart kırmızı takım), `blue-team-engineering-protocol`, `kod-analiz-api-team`, `econchess-denetim`, `hardwork-team`.

## 6. `origin/v3-dev` Kayıt Zinciri ve Güncel Hata Durumu (02.01.2027)

| Kayıt (SHA) | Part / İçerik | Denetim Durumu |
| :--- | :--- | :--- |
| `7d54800` | Part 3 — 3 maliye vergisi, koordinasyon göstergesi, gecikme kuyruğu, SVB vade/kur riski, E7 | Henüz acımasız denetime girmedi |
| `65b5651` | Part 4 — Dışa aktarım, final rapor şeridi, koşullu Percy/Codecov CI, Sentry koruması | Henüz tam denetime girmedi (Part 6 denetiminde `export_engine.js` ihlalleri yakalandı) |
| `7939762` | Part 5 — `certify_v3_95ci.mjs`, `FISCAL_BLOWOUT`, Gate 12, `CERTIFICATION_V3_REPORT.md` | **REDDEDİLDİ (`FAIL`)** — henüz `02.01.2027_HATA_DOSYASI/5. Part/` altına kaydedilmedi |
| `16d6874` | Part 6 — `EconChessFlags`, `e2e_4matrix_part6.mjs`, Gate 13 | **REDDEDİLDİ (`FAIL`)** — 15 hata `adfebb0` ile `02.01.2027_HATA_DOSYASI/6. Part/` altına kaydedildi |
| `adfebb0` | `02.01.2027_HATA_DOSYASI/6. Part/PART6_ACIMASIZ_HATA_RAPORU.md` + `PART6_FINDINGS.jsonl` | **GitHub'a kaydedildi** |

## 7. Tespit Edilen Kritik Açıkların Özeti (Part 6 ve Part 5)

### Part 6 (15 Hata — `02.01.2027_HATA_DOSYASI/6. Part/` Altında Arşivli)
* Sahte E2E (`scripts/e2e_4matrix_part6.mjs`: tıklamasız açılış ekranı, `m.lang` hiç kullanılmıyor, doğrudan `stepMacro` çağrısı).
* `EconChessFlags` (`econchess/js/boot.js:70–114`) kod tabanında 0 tüketici (tamamen ölü kod).
* Açık tema kontrast kırıkları (`bg-white/5`, eksik hover/rose kuralları) ve EN `aria-label`/placeholder sızıntıları.
* `econchess/js/export_engine.js:287–341` yasaklı N=8 OLS Phillips regresyonu basmaya devam ediyor; `micro_panel_N8000_FE_Logit_Probit`, `mc_panel_30x8_LocalProjections`, DGP uyarısı ve `"Ara Karne (Tamamlanmamış Dönem)"` eksik.
* `econchess/js/math_engine.js:1245` Gini doğrusal mandal (`0.200`/`0.607`).
* `scripts/ci_verify.mjs` Gate 11 ve Gate 13 sahte dosya/metin kontrolü; Gate 3 yanlış `stepMacro` imzası; eski `v2.1.6` sürüm etiketleri.

### Part 5 (Tamamı Doğrulandı — `02.01.2027_HATA_DOSYASI/5. Part/` Arşivi Bekliyor)
1. `docs/HANDOVER_V3_MASTER.md:178` kapsam sapması: MB vs. Hazine (50/50 Nash) ve Amfi Modu **0 satır**.
2. `scripts/certify_v3_95ci.mjs:120,127,134`: bozuk `createHouseholdPopulation(s, 1000)` / `hh.summary` (`undefined`) imzaları; K4/K5'te `withHouseholds=false`.
3. Ülke sayısı gerçekte `10` (`TR, US, DE, GB, JP, CN, IT, FR, CA, BR`) iken raporda `19/20` beyanı.
4. K4 SFC kontrolü cebirsel totoloji (`sHh = -(sGov + sRow + sBank)`); gerçek E3 kontrolünde `US` `-7.07p` borç-açık sapması.
5. K1 `Chief (95.10) vs Taylor (95.04)` farksız (`Welch p = 0.9799`, 4/10 kayıp), `Chief vs DoNothing (81.95)` kesin Welch Student-*t* `p = 0.0850 > 0.05` (`FAIL`); ölü `dollarizationRate > 35` ve `inflationTarget` (`undefined`) hataları.
6. K2 `TR` `-4.0%` TÜFE taban kilidi, Gini `0.200` mandalı, eksik `+5p tarife` ve `maliyet şoku` (maliyet şoku `US`'de ters işaretli pozitif büyüme `+0.26/+0.34` veriyor).
7. K3 gerçek Sobol değil (1B OAT); `fxDepositTaxRate %0.50 < %1` eşik oyunuyla gizlenmiş; gerçek Saltelli-Sobol `TR`'de `%43.35` etkileşim, `US`'de 2 ölü kol (`fxDepositTaxRate %0.50`, `ltvLimit %0.61`) gösteriyor.
8. K5 `FISCAL_BLOWOUT` duvarı **72 sağ kalan istismarla** deliniyor (`JP 98.2/100` son çeyrek makyajı, `BR 93.2/100` göreli fark boşluğu, `GB 87.0` / `DE 85.5` `-9.0%` sıyırması); ayrıca `-8.99% → -9.00%` arasında **`-17.2` puanlık uçurum**, resesyon muafiyeti yokluğu (`false_cap_lockout`) ve `-12%→-14.99%` kronik patlama açığı var.
9. E4 tüm 6 ülkede sabit `dollarizationRate = 0.28` + `TR piTarget = undefined`; E8 `US Q16 rank_inversion` (`Chief 97.2 < DoNothing 99.0`).
10. GitHub Actions CI'da `upload-artifact`, `e2e` ve Beta B0–B4 olmadığı için tüm kırık kayıtlar sahte yeşil tık (`conclusion=success`) alıyor.

## 8. Yeni Sohbetin Hemen Başlayacağı Sıralı Eylem Planı

1. **Part 5 Hata Arşivi:** Part 5 iddianamesini `02.01.2027_HATA_DOSYASI/5. Part/` altına (rapor + `PART5_FINDINGS.jsonl`) kaydedip `origin/v3-dev` dalına **GitHub'a kaydetmek**.
2. **Doppler Team Gerçek Teknik Entegrasyonu:** `doppler.yaml` / CI Secrets senkronu ve bellek içi Doppler anahtar çekimini mekanik testle kanıtlamak (böylece 7 canlı dış API kör jürisi tek seferde Doppler'den çalışır).
3. **Kalan Part Denetimleri (İsteğe Bağlı):** Part 4 (`65b5651`) ve Part 3 (`7d54800`) acımasız denetimi.
4. **Cerrahi Onarım & Gerçek Part 5–6 İnşası:** Motor/Ekonometri/K1–K5/E1–E8 düzeltmeleri, gerçek `EconChessFlags` tüketimi, gerçek tıklamalı 4-Matris E2E, gerçek CI/CD kapıları ve `HANDOVER_V3_MASTER.md:178` kapsamındaki MB vs. Hazine + Amfi Modu planlaması.
