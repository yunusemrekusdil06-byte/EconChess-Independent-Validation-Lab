# EconChess Ampirik Doğrulama Laboratuvarı — Günlük Kayıt Defteri (Gemini)

- **Sahip / Sorumlu:** Gemini (Solo Denetim Dönemi — 15 Ocak 2027 ChatGPT dönüşüne kadar)
- **Canlı Üretim Doğrulaması (`https://econchess.com.tr/`):**
  - Canlı Boyut: `3,160,483` bayt (`index.html`: `3,160,019` bayt)
  - Canlı SHA-256: `d55cc8eb165be9165144ee999cb7f33db83fe13e2d6618634bacae034ce1d256`
  - Referans `index.html` SHA-256: `d53f5204191241182d2eda741b952beccd29ec350d401ee7572a5675605f989e`
  - **Birebir Özdeşlik (Bit-for-Bit Match):** `FARKLI (Canlı dosya güncel!)`

---

## Şeffaflık Notu: Simülasyonlar Neden Birebir EconChess'in Kendisidir?

1. **Kendi simülatörümüzü YAZMIYORUZ:** Gemini hiçbir iktisat denklemini baştan yazmaz ve üretim kodunda tek bir karakter dahi değiştirmez.
2. **Aynı V8 Motoru, Aynı Canlı Kod:** `https://econchess.com.tr/` tek dosyalık bir web uygulamasıdır (`index.html`). Chrome tarayıcısında siteyi açtığınızda tarayıcı bu dosyayı indirir ve Chrome'un **V8 JavaScript motorunda** çalıştırır. Laboratuvar koşucusu da **doğrudan `https://econchess.com.tr/` adresinden indirdiği bu birebir aynı `index.html` dosyasını** (SHA-256 ile mühürlenmiş olarak) yine **Chrome'un aynı V8 motorunu kullanan Node.js** içinde çalıştırır.
3. **Açık Sınır (Dürüstlük İlkesi):** Bu ortamın güvenlik politikası `econchess.com.tr` sitesini görsel Chrome/Selenium tarayıcısında tıklayarak açmayı engellemektedir. Bu nedenle:
   - **%100 Birebir Test Edilenler:** Tüm makroekonomik motor (`stepMacro`), 1.000 ajanlık hanehalkı/Gini motoru (`stepHouseholds`, `computeLorenzAndGini`), risk pusulası (`computeRiskCompass`), sözlü yönlendirme (`evaluateForwardGuidance`), terminal çöküş (`evaluateTerminalCollapse`), skor kartı (`computeScorecard`, `applyPressScoreImpact`) ve canlı `https://econchess.com.tr/api/chat` Gökbörü AI arka ucu.
   - **Tarayıcı Olmadan Test Edilemeyenler:** Yalnızca görsel arayüz/CSS kaymaları, buton tıklama DOM bağlamaları ve Chart.js tuval çizim hataları.

---

## Günlük Kronoloji

### Gün 1 (29–30 Aralık 2026) — Kod ve Çekirdek Teşhis Fazı (Görev 1–10)
- **Görev 1–10 Tamamlandı:** ChatGPT'nin `EC-F001`–`EC-F054` kayıtlarıyla birleştirilmiş `46` tekilleştirilmiş kök sorun (`18 P0, 18 P1, 8 P2, 2 P3`) `MASTER_ISSUES_GEMINI.md` / `.jsonl` altında mühürlendi.

---

### Gün 2 (30 Aralık 2026) — Yeni Faz Mimarisi: 15 Blok × 20 = Tam 300 Bağımsız Ampirik Simülasyon Laboratuvarı

> **Kural:** İyileştirme / kod düzenleme aşamasına **kesinlikle geçilmeyecek**. Önce tam **300 bağımsız simülasyon** (`SIM-001` – `SIM-300`) canlı `econchess.com.tr` motoru üzerinde oynanıp ampirik veri havuzu tamamlanacak.

#### Çalışma Protokolü
1. **Anlık Hamle Kaydı:** Her simülasyon oynanırken `Q1, Q2, ..., Q16` çeyreklerinin **her birinde** hamle yapıldığı milisaniyede diske anlık kayıt yazılır:
   - Kesin zaman damgası (`ISO-8601`) ve adım hesaplama süresi (`ms` / salise ve saniye).
   - Yapılan politika hamlesi (önceki değer → yeni değer).
   - Arkada çalışan **tüm 26+ makro + 10+ hanehalkı/dağılım göstergesinin** hamle öncesi → hamle sonrası → `Δ` değişimi.
2. **Simülasyon Biter Bitmez Anında GitHub Push:** `SIM-001` bittiği saniye `SIM-002`'ye geçmeden önce GitHub'a (`gemini_audit/11_empirical_300_sim_lab/block_XX/`) pushlanır; hafızada bekletilmez.
3. **Blok Sonu Gözlem Raporu:** Her 20 simülasyonluk blok tamamlandığında, o bloğun CSV özet tablosu ve her hamlede hangi değişkenin gerçekçi davrandığını, hangisinin kıpırdamadığını ve hangisinin ters gittiğini gösteren Türkçe ampirik gözlem raporu eklenir.

#### 15 Blokluk Tam 300 Simülasyon Planı (`15 × 20 = 300`)

| Blok | Simülasyon Aralığı | Adet | Deney Odağı |
| :--- | :--- | :---: | :--- |
| **Blok 01** | `SIM-001` – `SIM-020` | 20 | 20 Profilin tamamında **Sabit Hold** (16Ç, baz çizgi referans telemetrisi) |
| **Blok 02** | `SIM-021` – `SIM-040` | 20 | 20 Profilin tamamında **Ortodoks Taylor Kuralı** (16Ç, disiplinli dezenflasyon) |
| **Blok 03** | `SIM-041` – `SIM-060` | 20 | 20 Profilde **Ani %0 Politika Faizi Şoku** (yüksek/orta/düşük faizden tek hamlede `%0`'a iniş) |
| **Blok 04** | `SIM-061` – `SIM-080` | 20 | 20 Profilde **Aşırı Sıkılaştırma / Kemer Sıkma Şoku** (`%60–75` faiz + düşük harcama + yüksek vergi) |
| **Blok 05** | `SIM-081` – `SIM-100` | 20 | 20 Profilde **Popülist Maliye + Rezerv Yakma Saldırısı** (yüksek harcama + döviz müdahalesi) |
| **Blok 06** | `SIM-101` – `SIM-120` | 20 | **8Ç Bilerek Kötü Rol + 8Ç Sert Ortodoks Kurtarma** (histerezis & geri dönüş maliyeti) |
| **Blok 07** | `SIM-121` – `SIM-140` | 20 | **8Ç İyi Yönetim + 8Ç Popülist Sabotaj** (kazanılmış kredibilitenin erime hızı) |
| **Blok 08** | `SIM-141` – `SIM-160` | 20 | **Kademeli vs Ani Şok Kıyaslaması** (aynı toplam faiz/harcama hareketinin 1Ç vs 8Ç yayılımı) |
| **Blok 09** | `SIM-161` – `SIM-180` | 20 | **Uç Gelir & Servet Dağılımı Deneyleri** (gelirin %100'ü 1 kişide, tam eşitlik, negatif gelir, servet yoğunlaşması) |
| **Blok 10** | `SIM-181` – `SIM-200` | 20 | **Tek-Değişken Ceteris Paribus Maliye Şokları** (sadece KDV, sadece Kurumlar, sadece Vergi Takozu, sadece Transferler) |
| **Blok 11** | `SIM-201` – `SIM-220` | 20 | **Tek-Değişken Makro-İhtiyati & Dış Ticaret Şokları** (TL/YP ZK, LTV, DSTI, Gümrük Tarifesi) |
| **Blok 12** | `SIM-221` – `SIM-240` | 20 | **Sözlü Yönlendirme & Politik Ekonomi Katmanı** (`PE=ON` vs `PE=OFF`, şahin/güvercin çelişkileri) |
| **Blok 13** | `SIM-241` – `SIM-260` | 20 | **Bankacılık & Ödemeler Dengesi Stres Oyunları** (NPL/CAR/NIM/Rezerv eşik geçişleri) |
| **Blok 14** | `SIM-261` – `SIM-280` | 20 | **Çoklu Tohum (Multi-Seed) & Farklı Başlangıç Stres Taraması** (hanehalkı dağılım duyarlılığı) |
| **Blok 15** | `SIM-281` – `SIM-300` | 20 | **Çekişmeli (Adversarial) & Rastgele Politika Uzayı Taraması** (öngörülmeyen kombinasyonlar) |
| **TOPLAM** | **`SIM-001` – `SIM-300`** | **300** | **15 Blok × 20 = Tam 300 Bağımsız Ampirik Simülasyon** |

#### Blok 01 Tamamlandı (`SIM-001` – `SIM-020` | `20/300`)
- **Toplam Süre:** `25.72 sn` (hesaplama: `2390.45 ms`, ort. simülasyon: `119.52 ms`, ort. anlık GitHub push: `1164.9 ms`).
- **Kayıt Konumu:** `gemini_audit/11_empirical_300_sim_lab/block_01/` (`20` bireysel `SIM-XXX_GEMINI.json` + `BLOCK_01_SUMMARY_GEMINI.csv` + `BLOCK_01_OBSERVATION_REPORT_GEMINI.md`).
- **Öne Çıkan Veri:** 8/10 G20 ülkesi şoksuz sabit politikada `%32.98–68.11` enflasyon ve `655–1,560 bp` CDS'e çıkarken `CAR` `%20.3–25.0`'a yükseldi; `TR` `%30.08 → -1.5%` deflasyona düştü (`13.7/F`).

#### Blok 01 Ek Bulgular & Yeni Tarayıcı Oturumu İçin Zorunlu Devir Notu (30 Aralık 2026)
- **6 Temel Gözlem (Blok 01 + Görev 1–10 Özeti):**
  1. **Gelişmiş Ülkelerde Sabit Politikada Hiperenflasyon + Sahte Büyüme Patlaması:** `DE (%2.6→%52.21 TÜFE, +5.96% büyüme, %1.8 işsizlik, 57.6/C)`, `IT (%5.4→%68.11 TÜFE, 57.1/C)`, `FR (%2.8→%65.33 TÜFE, 58.1/C)` — hardcoded `%26` kamu harcaması çapası kaynaklı.
  2. **ABD Rezerv Para Körlüğü (Kritik Gerçekçilik Eksikliği):** `SIM-002 (US)` sabit politikada rezervleri `9.0 → 0.4` aya düşerek **Q10'da `RESERVE_EXHAUSTION` (Ödemeler Dengesi ve Rezerv Çöküşü)** yedi (`6.2/F`). Motorda dolar/rezerv para ayrıcalığı mekanizması yok.
  3. **Türkiye (`TR`) Sabit Faizde Deflasyon ve Derin Daralma:** `SIM-001 (TR)` enflasyon `%30.08 → -%1.50`, işsizlik `%8.3 → %21.45`, `NPL %2.4 → %22.03`, hanehalkı temerrüdü `%21.4`, Gini `0.415 → 0.560`, politik sürtünme `100`, ama `CAR %12.14` kaldığı için bankacılık çöküşü tetiklenmedi (`13.7/F`).
  4. **Kriz Altında Banka `CAR` Tavanı (`%25`) ve Zombi Toparlanma:** `tip2 (%95.43 TÜFE, 1672 bp CDS, %69.4 hanehalkı temerrüdü)` içinde `CAR %25.0`, `NPL %2.06`; `hist_2001 (%32 NPL, %52.7 hanehalkı temerrüdü)` içinde `CAR %10.2 → %15.75` yükseldi.
  5. **Normal Çalışan Profiller:** Kamu harcaması `%26` bandındaki `tip1 (83.4/A)` ve `tip4 (89.0/A)` dengeli kaldı.
  6. **1.000 Hanehalkı Ajanı Gerçek Bağlantı Durumu (`index.html:L5131` & `L18789`):** 1.000 ajan gerçekten çalışıyor (V8'de çeyrek başına `~6.4 ms`, 20 simülasyonda `~2.05 sn`), ancak gerçek uygulamada `stepMacro`'ya giden **tek bağlantı** `householdSummary.avgConsumptionIdx` üzerinden `hhMod = clamp((avgConsumptionIdx - 1.0) * 1.8, -1.5, 1.4)` (`L5131`). Hanehalkı `defaultRate`, `gini`, `palmaRatio`, `unemployedCount`, `avgStress` ve `avgDsti` değişkenlerinin `stepMacro`'ya **sıfır geri beslemesi** var.
- **Düzeltme / Geçersizlik Uyarısı:** `gemini_audit/11_empirical_300_sim_lab/block_01/` içindeki ilk 20 dosya, `stepMacro` çağrısında 5. (`app.households`) ve 6. (`prevGuidance`) parametreler ile ülke `institutional` değerleri eksik geçildiği için **geçersiz sayılmalı** ve yeni canlı tarayıcı oturumunda doğrudan `https://econchess.com.tr` üzerinden sıfırdan oynanarak üzerine yazılmalıdır.
