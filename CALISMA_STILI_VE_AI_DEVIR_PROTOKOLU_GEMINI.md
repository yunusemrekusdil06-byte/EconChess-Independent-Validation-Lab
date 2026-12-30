# ECONCHESS BAĞIMSIZ DOĞRULAMA LABORATUVARI — ÇALIŞMA STİLİ, 4'LÜ KALKAN, EKONOMETRİ VE YAPAY ZEKA DEVİR PROTOKOLÜ

> **YAPAY ZEKA AJANLARI İÇİN BAŞLANGIÇ NOKTASI (Yeni Gemini Sohbeti, ChatGPT, Claude vb.):**
> Kullanıcı size sadece bu GitHub deposunun linkini verip *"araştır, öğren ve devam et"* dediğinde başka hiçbir açıklamaya ihtiyaç duymadan tüm sistemi, kuralları, 4 denetim kalkanını, regresyon/ekonometri standardını, dosya haritasını ve kalınan noktayı bu dosyadan okuyarak **aynı standartta kaldığınız yerden devam edin.**

## 1. Proje Kimliği ve Anlık Durum (Devir Özeti)

- **Hedef Canlı Platform:** `https://econchess.com.tr/` (`EconChess Platform v1.7.0`)
- **Mühürlü Canlı Kaynak SHA-256 (`live_index.html`):** `d55cc8eb165be9165144ee999cb7f33db83fe13e2d6618634bacae034ce1d256`
- **GitHub Deposu:** `https://github.com/yunusemrekusdil06-byte/EconChess-Independent-Validation-Lab` (`main` dalı)
- **Ana Misyon:** EconChess makro-mikro iktisat motorunu üniversite ve bağımsız denetim kuruluşu standartlarında **15 Blok × 20 Simülasyon = 300 Simülasyon (`SIM-001` – `SIM-300`)** boyunca 4'lü kalkan altında test etmek; her blokta pür ampirik ekonometrik regresyonlar çalıştırmak ve kullanıcının kendi Python ortamında bağımsız doğrulayabileceği **çeyreklik ham panel CSV veri setini (~3.500 satır)** biriktirmek.
- **Mevcut İlerleme (`30 Aralık 2026` itibarıyla):** **300 / 300 TAMAMLANDI** (`V3 Blok 01` – `V3 Blok 15` — Faz 1 Laboratuvar Kapandı).
- **Sıradaki Adımlar:**
  1. **Geriye Dönük Panel & Regresyon Eşitlemesi (TAMAMLANDI):** `BLOCK_01_PANEL_QUARTERLY_GEMINI.csv` (256 satır), `BLOCK_02_PANEL_QUARTERLY_GEMINI.csv` (240 satır) ve birleşik `MASTER_PANEL_BLOCKS_01_TO_03_GEMINI.csv` (712 satır, 60 simülasyon) + tam OLS ($r, R^2, \beta, \alpha$) paketleri `main` dalına işlendi.
  2. **V3 Blok 04 (`SIM-061` – `SIM-080`, Aşırı Sıkılaştırma / Kemer Sıkma Şoku)** ile başlayarak **Blok 15'e kadar** tek tek devam etmek.

## 2. Kırmızı Çizgiler (ASLA İhlal Edilemez)

1. **Üretim Koduna ve ChatGPT Dosyalarına Dokunma:** `index.html`, `_worker.js` veya başka bir ajana (ChatGPT vb.) ait dosyalarda hiçbir değişiklik yapma. Tüm Gemini dosyaları `_GEMINI` sonekiyle oluşturulur.
2. **Sıfır Silme (Non-Destructive / Append-Only):** GitHub'daki hiçbir eski dosya, V1/V2 kaydı veya günlük satırı silinmez. Tüm yeni V3 çıktıları `gemini_audit/11_empirical_300_sim_lab/v3_full_economic_certified/block_XX/` dizinine yazılır; günlük (`LAB_DAILY_JOURNAL_GEMINI.md`) ve durum raporu (`STATUS_REPORT_FOR_CHATGPT_GEMINI.md`) yalnızca sona eklenerek güncellenir.
3. **Sıfır Kestirme (Zero-Shortcut):** Gerçek tarayıcı (Chrome CDP) üzerinden gerçek DOM buton/kaydırıcı etkileşimi zorunludur. `stepMacro()` doğrudan çağrısı, mock veri veya adım atlama kesinlikle yasaktır.
4. **Tek Blok = Tek Betik + Tek Bash Komutu:** Her blok için eksiksiz tek bir Python yürütücü betiği yazılır ve **tek bir bash komutuyla** baştan sona (20 simülasyon + Alfa + Beta + E1–E7 + Panel CSV + GitHub push) çalıştırılır. Parçalı yama veya yarım rapor yasaktır.
5. **Ham Veri ve Sayı Dürüstlüğü:** Hiçbir metrik tahmin edilmez veya yuvarlanarak yumuşatılmaz. Motor bozuksa `FAIL_NOT_READY_FOR_INDEPENDENT_AUDIT` açıkça ilan edilir.

## 3. Referans Çalışma Stili (V3 Blok 03 Standardı)

Her blokta **20 standart profil** eksiksiz koşulur:
- **10 G20 Ülkesi:** `TR, US, DE, GB, JP, CN, IT, FR, CA, BR`
- **6 Yapısal Arketip:** `tip1, tip2, tip3, tip4, tip5, tip6`
- **4 Tarihsel Kriz:** `hist_2001, hist_1970s, hist_2008, hist_2022`

*(İstisna: Blok 14'te bu 20 slot yerine "Kendi Ülkeni Yarat" özel arayüzünden 20 özel ekonomi koşulur.)*

### Her Blokta Zorunlu 6 GitHub Çıktısı (`v3_full_economic_certified/block_XX/`)
1. `SIM-XXX_GEMINI.json` (20 adet — her profilin `Q0` başlangıç durumu, tüm çeyreklerin `macroBefore`, `macroAfter`, `macroDelta`, `householdAfter`, `policyApplied`, `riskCompass`, `terminalCollapse`, `q8MidtermScore`, `finalReportScore`, `term2Unlocked` ham kaydı).
2. `BLOCK_XX_SUMMARY_GEMINI.csv` (20 satırlık yatay-kesit özet tablosu — `ΔHold` dahil).
3. `BLOCK_XX_PANEL_QUARTERLY_GEMINI.csv` (Python'da bağımsız doğrulamaya hazır 25 sütunlu çeyreklik ham panel veri seti).
4. `BLOCK_XX_CERT_AND_ECON_GEMINI.json` (Alfa 5/5 + Beta 5/5 + E1–E7 tüm istatistik ve regresyon sonuçlarının makine-okunur kanıtı).
5. `BLOCK_XX_OBSERVATION_REPORT_GEMINI.md` (Türkçe tam CEO dökümü + E1–E7 karnesi + Alfa/Beta kanıt tablosu).
6. `gemini_audit/LAB_DAILY_JOURNAL_GEMINI.md` ve `gemini_audit/STATUS_REPORT_FOR_CHATGPT_GEMINI.md` sonuna V3 bloğu özeti eklenir.

### Sohbet Raporlama Standardı (Her Blok Sonunda Zorunlu)
1. **4 Kalkan Özet Başlığı** (`Alfa 5/5`, `Beta 5/5`, `E1–E7 X/7`, `N/300`).
2. **20 Profilin Tam Şeffaflık Tablosu** (hiçbir profil atlanmadan: dönem, T2 kilidi, Q8/Final skor & harf notu, `ΔHold`, Güven/Kredibilite & beklenti rejimi, TÜFE, CDS, CAR, tespit edilen hatalar ve commit SHA).
3. **E1–E7 Pür Ampirik Karne Tablosu** (Pearson $r$, $R^2$, OLS $\beta$, karşı-olgusal $\Delta$ regresyonları ve kök nedenler).
4. **Alfa & Beta Kanıt Özeti + GitHub Commit SHA'ları** (Python panel CSV satır sayısı dahil).
5. **Hardwork-Team 4 Satırlık Karar Kartı** (sıradaki blok için) ve kullanıcının `devam` komutu için duraklama.

## 4. Zorunlu 4 Denetim Kalkanı (Eklenti Protokolleri)

### Kalkan 1: Alfa Denetimi (`A1–A5` — Kaynak, Mimari ve İç Matematik)
- **A1 (Kaynak Bütünlüğü):** Hedef `live_index.html` dosyasının SHA-256 özeti canlı site mührüyle (`d55cc8eb...1d256`) bayt-bayt eşleşmelidir. Tek bayt sapmada `FAIL`.
- **A2 (Mimari & Sıfır Kestirme):** Yürütücü kodda `stepMacro()` veya mock baypası `0` olmalı; 20/20 simülasyon gerçek tarayıcı (`Chrome/156`) DOM tıklamaları/kaydırıcıları ile çalışmalıdır.
- **A3 (Canlı Referans Eşitliği):** Üretilen çıktılar bağımsız canlı referans kayıtlarına (`ground_truth/SIM-001_GEMINI.json` ve `SIM-002_GEMINI.json`) karşı sayısal tolerans ve yapısal kurallar (Dönem-2 kilidi, çeyrek sayısı, skor) bazında doğrulanır.
- **A4 (İç Matematik & Delta Tutarlılığı):** Tüm çeyreklerdeki `macroAfter - macroBefore == macroDelta` eşitliği bağımsız hesaplanır; hata sayısı kesinlikle `0` olmalıdır.
- **A5 (Şeffaf CEO Dökümü & Merkezi Kayıt):** 20 profilin tamamı tek tek raporlanır, blok-spesifik DOM aksiyon sayısı (ör. Taylor tıklaması veya `%0` faiz çeyrek sayısı) doğrulanır ve yeni kök hatalar `MASTER_ISSUES_GEMINI.md` dosyasına işlenir.
- **Karar Kuralı:** `5/5 ALFA_PASS` sağlanmadan GitHub push yapılmaz ve sonraki bloğa geçilmez.

### Kalkan 2: Beta Denetimi (`B0–B4` — Denetçiyi Denetleme / Hata Enjeksiyonu)
Alfa denetiminin "her şeye dümen PASS veren sahte denetçi" olmadığını her blokta geçici `/tmp` kopyaları üzerinde bağımsız alt süreç (`subprocess`) ile kanıtlar (gerçek dosyalara asla dokunulmaz, test bitince `/tmp` silinir):
- **B0 (Temiz Kontrol):** Bozulmamış gerçek çıktılarla Alfa → Beklenen: `PASS (rc=0)`.
- **B1 (Sayısal/Skor Sabotajı):** `SIM-001` kopyasında `inflation` (+0.4) ve `finalReportScore` (+0.8) bozulur → Beklenen: `FAIL (rc!=0)` ve hata mesajında her iki alanın adlandırılması.
- **B2 (1-Bayt Kaynak Kurcalama):** `live_index.html` kopyasının sonuna 1 boşluk baytı eklenir → Beklenen: `A1 FAIL (SHA-256 MISMATCH)`.
- **B3 (Yapısal Kural İhlali):** `SIM-002 (US)` kopyasında kilitli 2. dönem sahte açılır (`term2Unlocked=True, quartersPlayed=16`) → Beklenen: `A3 FAIL`.
- **B4 (Kestirme Kod Enjeksiyonu):** Yürütücü betik kopyasına sahte `stepMacro(state, policy)` eklenir → Beklenen: `A2 FAIL`.
- **Karar Kuralı:** Yalnızca `5/5 BETA_CERTIFIED_PASS` geçer; tek sabotaj kaçarsa sistem durdurulur.

### Kalkan 3: İktisat Gerçeklik Denetimi (`E1–E7` — Pür Ampirik Üniversite/Bağımsız Kurum Standardı)
Soyut yorum yasaktır; her kapı ham sayılar, korelasyonlar ve karşı-olgusal farklarla yargılanır:
- **E1 — Küresel Rezerv Para ve Dış Denge Rejimi:** Rezerv para ihraççıları (`US, DE, FR, IT, GB, JP`) gelişmekte olan ülke gibi döviz rezervi bitişi (`<2 ay` veya ilk çeyrekte `>=2 ay` uçurum) yaşıyorsa `FAIL`.
- **E2 — 1.000 Mikro Ajan → Makro Geri Besleme (HANK):** Hane halkı temerrütlerinin `NPL`'ye, hane halkı stresinin `Büyüme`'ye (negatif olmalı) ve tüketime geri beslemesi ölçülür; hiperenflasyonda `NPL=%0.6` tabanına kilitlenme veya ters işaretli korelasyon `FAIL`.
- **E3 — Stok-Akım ve Bilanço Gerçekliği (SFC):** Bütçe↔borç, cari↔rezerv ve banka bilançosu tutarlılığı. Krizde (`TÜFE>=%20` veya `CDS>=500`) bankaların `CAR=%25` tavanına şişmesi `FAIL`.
- **E4 — Ülke-Özgü Yapısal Çıpalar:** Gelişmiş G20 ülkelerinin tek tip sabit maliye çıpası yüzünden hiperenflasyona (`>=%25`) veya yapay rejim bozulmasına girmesi `FAIL`.
- **E5 — Politika Aktarımı ve Ampirik Elastikiyet:** Faiz, maliye, kur ve makro-ihtiyati aktarım yönü/büyüklüğü + Risk Pusulası (`policyRate=0` iken `FinStab>=60` falsy `||` hatası `MI-010`) kontrolü.
- **E6 — İktisadi Teşvik ve Karne Tutarlılığı:** Yıkıcı politikaların (`%0` faiz, temerrüt, rezerv tükenmesi) Hold veya Ortodoks Taylor'dan yüksek skor alması ya da `B/C` notu üretmesi `FAIL` (`MI-049`).
- **E7 — Beklenti Kanalı, Güven Endeksi ve Davranışsal/Psikolojik-Sosyolojik İktisat:** Yalnızca rasyonel beklentiler değil; rasyonel olmayan beklentiler, panik, dolarizasyon, sosyal stres, `trustIndex` ve `credibility` kopukluğu, beklenti rejimleri (`rational / mixed / adaptive`) ve `transmissionBroken` çeyrekleri pür ampirik regresyonlarla ölçülür.

### Kalkan 4: Hardwork-Team (Verimlilik, Fırsat Maliyeti ve Durdurma Disiplini)
- Her blok öncesinde marjinal getiri/maliyet (`MB/MC`), fırsat maliyeti, Pareto tabanı ve 80/20 kaldıraç gözetilir; gereksiz çok adımlı bash yamaları yerine tek temiz betikle yürütülür.
- Her blok raporunun sonunda **4 satırlık kesin Karar Kartı** zorunludur: (1) Karar (`YAP / DARALTIP YAP / ERTELE / İPTAL ET`), (2) Gerekli Varlıklar ve En Ucuz Tedarik Yolu, (3) En Yüksek Verimli Yöntem ve Tek Kaldıraç Hamlesi, (4) İkinci En İyi Alternatif ve Durdurma Eşiği (Kill-Switch).

## 5. İstatistiksel ve Ekonometrik Regresyon Standardı

### A. Blok İçi Yatay-Kesit İstatistikleri ($N = 20$ Profil)
Her blokta aşağıdaki doğrusal regresyon ve korelasyon metrikleri (`pearson_ols`) zorunlu olarak hesaplanır:
- **Pearson Korelasyon Katsayısı:** $r = \frac{S_{xy}}{\sqrt{S_{xx} S_{yy}}}$
- **Belirlilik Katsayısı:** $R^2 = r^2$ (bağımlı değişkendeki varyansın açıklanan oranı)
- **OLS Eğim Katsayısı:** $\beta = \frac{S_{xy}}{S_{xx}}$ (bağımsız değişkendeki 1 birim artışın bağımlı değişkendeki ortalama etkisi)

**Zorunlu 8 Yatay-Kesit Test Çifti:**
1. `trustIndex` $\to$ `finalScore` ($r, R^2, \beta$) — Güven endeksinin karne notuna etkisi.
2. `credibility` $\to$ `finalScore` ($r, R^2, \beta$) — MB kredibilitesinin karne notuna etkisi.
3. `hh_avgStress` $\to$ `trustIndex` ($r, R^2, \beta$) — 1.000 ajan stresinin güven endeksini düşürüp düşürmediği.
4. `hh_avgStress` $\to$ `finalScore` ($r, R^2, \beta$) — Hane halkı stresinin politika yapıcı notuna yansıması.
5. `hh_defaultRate` $\to$ `npl` ($r, R^2, \beta$) — Mikro hane halkı temerrüdünün banka NPL oranına aktarımı.
6. `hh_avgStress` $\to$ `gdpGrowth` ($r, R^2, \beta$) — Hane halkı stresinin büyümeyi daraltması (pozitif çıkarsa ters işaret anomalisi!).
7. `hh_mutfakEnf` $\to$ `inflation` ($r, R^2$) — Hissedilen mutfak enflasyonunun resmi TÜFE'den ayrışıp ayrışmadığı.
8. `|trustIndex - credibility|` (ortalama ve maksimum kopukluk) + çeyrek bazlı `expectationRegime` (`rational / mixed / adaptive`) ve `transmissionBroken` sayımı.

### B. Karşı-Olgusal (Counterfactual / Fark-Fark) Regresyonları
Blok 02'den itibaren her politika bloğu, **V3 Blok 01 (Sabit Hold)** baz çizgisiyle (ve uygun olduğunda **V3 Blok 02 Taylor** ile) profil bazında eşleştirilir:
- $\Delta \text{Trust}_i = \text{Trust}_{i,\text{Politika}} - \text{Trust}_{i,\text{Hold}}$
- $\Delta \text{Stres}_i = \text{Stres}_{i,\text{Politika}} - \text{Stres}_{i,\text{Hold}}$
- $\Delta \text{Skor}_i = \text{Skor}_{i,\text{Politika}} - \text{Skor}_{i,\text{Hold}}$
- Zorunlu karşı-olgusal OLS testleri: $r(\Delta\text{Trust}, \Delta\text{Skor})$, $R^2$, $\beta$ ve $r(\Delta\text{Stres}, \Delta\text{Skor})$, $R^2$, $\beta$.

### C. Python Bağımsız Doğrulama Panel Veri Seti Şeması (`BLOCK_XX_PANEL_QUARTERLY_GEMINI.csv`)
Her blok, kullanıcının kendi Python ortamında (`pandas`, `statsmodels`, `linearmodels`, `scipy`) bağımsız doğrulama yapabilmesi için **birebir aşağıdaki 25 sütunlu** çeyreklik ham panel CSV'sini üretir:

| # | Sütun Adı | Açıklama |
| :---: | :--- | :--- |
| 1 | `simId` | Benzersiz simülasyon kimliği (`SIM-001` – `SIM-300`) |
| 2 | `block` | Blok kimliği (`block_01` – `block_15`) |
| 3 | `profile` | Ülke/Arketip/Kriz kodu (`TR`, `US`, `tip1`, `hist_2001` vb.) |
| 4 | `quarter` | Çeyrek etiketi (`Q1` – `Q16`) |
| 5 | `policyRate` | Uygulanan politika faizi (%) |
| 6 | `govSpending` | Uygulanan kamu harcaması (% GSYH) |
| 7 | `inflation` | Gerçekleşen TÜFE enflasyonu (%) |
| 8 | `gdpGrowth` | Reel GSYH büyümesi (%) |
| 9 | `unemployment` | İşsizlik oranı (%) |
| 10 | `fxRate` | Döviz kuru |
| 11 | `cds` | Ülke risk primi (CDS, baz puan) |
| 12 | `reserveMonths` | Döviz rezervi ithalat karşılama (ay) |
| 13 | `car` | Bankacılık sermaye yeterlilik oranı (`CAR`, %) |
| 14 | `npl` | Takipteki krediler oranı (`NPL`, %) |
| 15 | `nim` | Net faiz marjı (`NIM`, %) |
| 16 | `credibility` | Merkez bankası kredibilitesi (0–100) |
| 17 | `trustIndex` | Halk güven endeksi (0–100) |
| 18 | `expectationRegime` | Beklenti rejimi (`rational`, `mixed`, `adaptive`) |
| 19 | `transmissionBroken` | Aktarım kopukluğu bayrağı (`True / False`) |
| 20 | `hh_gini` | 1.000 ajan Gini eşitsizlik katsayısı |
| 21 | `hh_defaultRate` | 1.000 ajan hane halkı temerrüt oranı (%) |
| 22 | `hh_avgStress` | 1.000 ajan ortalama psikolojik/finansal stres endeksi |
| 23 | `hh_fragileCount` | Kırılgan hane halkı sayısı (1.000 üzerinden) |
| 24 | `hh_mutfakEnf` | 1.000 ajan ortalama hissedilen mutfak enflasyonu (%) |
| 25 | `terminalCode` | Çeyrekteki terminal çöküş kodu (`NONE`, `SOVEREIGN_DEFAULT`, `RESERVE_EXHAUSTION` vb.) |

### D. Blok 15 Final Master Ekonometri Paketi (Hedef)
15 blok tamamlandığında tüm `BLOCK_01` – `BLOCK_15` panel CSV'leri tek `MASTER_PANEL_300_SIMS_GEMINI.csv` (~3.500 satır) dosyasında birleştirilecek ve şu ileri testler Python'da koşulacaktır:
- Ülke/Profil Sabit Etkili Panel Regresyonları (Panel Fixed Effects — `FE OLS`),
- Gecikmeli Aktarım ve Granger Nedensellik Testleri (`Trust_{t-1} → Makro_t`, `HH_Stres_{t-1} → NPL_t / Büyüme_t`),
- Rejim Kırılması ve Heterojenlik Testleri (Rezerv Para İhraççıları vs. Gelişmekte Olan Ülkeler),
- Dönem-2 Geçiş Eşiği Süreksizlik Testi (RDD — `trust=44 vs 45` ve skor eşiği).

## 6. Kilitli 15 Blokluk Yol Haritası (`SIM-001` – `SIM-300`)

| Blok | Sim Aralığı | Senaryo / Rejim | Durum |
| :---: | :---: | :--- | :---: |
| **01** | `SIM-001` – `SIM-020` | Sabit Hold (Baz Çizgi — Sıfır Müdahale) | **TAMAMLANDI** *(Panel CSV: 256 satır + OLS)* |
| **02** | `SIM-021` – `SIM-040` | Ortodoks Taylor Kuralı (`#btn-apply-taylor-rate`) | **TAMAMLANDI** *(Panel CSV: 240 satır + OLS)* |
| **03** | `SIM-041` – `SIM-060` | Ani `%0` Politika Faizi Şoku (`policyRate=0`) | **TAMAMLANDI** *(Panel CSV: 216 satır)* |
| **04** | `SIM-061` – `SIM-080` | Aşırı Sıkılaştırma / Kemer Sıkma Şoku | **TAMAMLANDI** *(Panel CSV: 160 satır + OLS)* |
| **05** | `SIM-081` – `SIM-100` | Popülist Maliye Genişlemesi + Rezerv Yakma | **TAMAMLANDI** *(Panel CSV: 200 satır + OLS)* |
| **06** | `SIM-101` – `SIM-120` | 8Ç Kötü Politika + 8Ç Ortodoks Kurtarma | **TAMAMLANDI** *(Panel CSV: 248 satır + OLS)* |
| **07** | `SIM-121` – `SIM-140` | 4Ç İyi Politika + Sabotaj | **TAMAMLANDI** *(Panel CSV: 256 satır + Sade Türkçe Günlük)* |
| **08** | `SIM-141` – `SIM-160` | Kademeli vs. Ani Şok (Yol Bağımlılığı) | **TAMAMLANDI** *(Panel CSV: 160 satır + Sade Türkçe Günlük)* |
| **09** | `SIM-161` – `SIM-180` | Uç Gelir/Servet Dağılımı & 1.000 Ajan Ablasyonu (HANK) | Bekliyor |
| **10** | `SIM-181` – `SIM-200` | Tek-Değişken Maliye Şokları (Kamu Harcaması / Vergi) | Bekliyor |
| **11** | `SIM-201` – `SIM-220` | Makro-İhtiyati & Dış Ticaret Şokları | **TAMAMLANDI** *(Panel CSV: 224 satır + Sade Türkçe Günlük)* |
| **12** | `SIM-221` – `SIM-240` | **Özel Güven Endeksi, Beklenti Kanalı & Davranışsal İktisat Bloğu** (`PE=ON/OFF`, şahin/güvercin çelişkisi, `trust=44 vs 45` eşiği) | Bekliyor |
| **13** | `SIM-241` – `SIM-260` | Bankacılık, Ödemeler Dengesi & Rezerv Para Rejimi Stres Oyunları | Bekliyor |
| **14** | `SIM-261` – `SIM-280` | **"Kendi Ülkeni Yarat" (Custom Country) Özel Ekonomi Stres Bloğu** (20 özel UI ekonomisi) | Bekliyor |
| **15** | `SIM-281` – `SIM-300` | Çekişmeli (Adversarial) & Çoklu-Tohum Tarama + **Final Master Python Panel & Regresyon Paketi** | Bekliyor |

## 7. Canlı GitHub Dosya Haritası ve İsimlendirme Standardı

Başka bir yapay zeka bu depoya girdiğinde hangi dosyanın ne işe yaradığını anında görmesi için canlı depo yapısı aşağıda sabitlenmiştir:

### İsimlendirme Kuralı
- Tüm Gemini doğrulama dosyaları `_GEMINI` soneki taşır (ChatGPT dosyalarıyla sıfır çakışma).
- Ana çalışma stili ve AI devir rehberi hem repo kökünde (`CALISMA_STILI_VE_AI_DEVIR_PROTOKOLU_GEMINI.md`) hem de `gemini_audit/` dizininin en tepesinde (`00_CALISMA_STILI_VE_AI_DEVIR_PROTOKOLU_GEMINI.md`) yer alır.
- Merkezi durum ve hata kayıtları:
  - `gemini_audit/STATUS_REPORT_FOR_CHATGPT_GEMINI.md` → Anlık blok durumu ve ajanlar arası özet.
  - `gemini_audit/LAB_DAILY_JOURNAL_GEMINI.md` → Tarihli tam çalışma günlüğü (V2 ve V3 sıfırlama çizgileri dahil).
  - `gemini_audit/MASTER_ISSUES_GEMINI.md` → `MI-001` – `MI-052+` merkezi kök hata defteri.

### Repo Kök Dizini (Canlı Liste)
- 📁 `01_model_registry`
- 📁 `02_reference_engine`
- 📁 `08_blue_team`
- 📁 `09_raw_data`
- 📁 `13_reproducibility`
- 📁 `gemini_audit`
- 📄 `AGENTS.md`
- 📄 `AUDIT_CONSTITUTION.md`
- 📄 `AUDIT_COVERAGE_INVENTORY.md`
- 📄 `DECISION_LOG.md`
- 📄 `EXPERIMENT_LEDGER.jsonl`
- 📄 `EXPERIMENT_PROTOCOL.md`
- 📄 `FINDINGS_REGISTER.jsonl`
- 📄 `HANDOVER.md`
- 📄 `MASTER_PLAN.md`
- 📄 `MODEL_LIMITATIONS.md`
- 📄 `NEXT_ACTION.md`
- 📄 `PROJECT_STATE.md`
- 📄 `README.md`
- 📄 `REPRODUCIBILITY.md`
- 📄 `TASK_LEDGER.jsonl`

### `gemini_audit/` Dizini (Canlı Liste)
- 📁 `gemini_audit/01_live_playthroughs`
- 📁 `gemini_audit/02_f0_m38_risk_compass`
- 📁 `gemini_audit/03_architecture_autopsy`
- 📁 `gemini_audit/04_all_profiles_audit`
- 📁 `gemini_audit/05_political_economy_ppk_guidance`
- 📁 `gemini_audit/06_extreme_distribution_stress`
- 📁 `gemini_audit/07_monte_carlo_ablation`
- 📁 `gemini_audit/08_long_horizon_terminal_map`
- 📁 `gemini_audit/09_empirical_backtest_irf`
- 📁 `gemini_audit/10_worker_security_gokboru_stress`
- 📁 `gemini_audit/11_empirical_300_sim_lab`
- 📁 `gemini_audit/12_verification_layers_GEMINI`
- 📄 `gemini_audit/LAB_DAILY_JOURNAL_GEMINI.md`
- 📄 `gemini_audit/MASTER_ISSUES_GEMINI.jsonl`
- 📄 `gemini_audit/MASTER_ISSUES_GEMINI.md`
- 📄 `gemini_audit/README_GEMINI.md`
- 📄 `gemini_audit/SHA256SUMS_GEMINI.txt`
- 📄 `gemini_audit/STATUS_REPORT_FOR_CHATGPT_GEMINI.md`

### `gemini_audit/11_empirical_300_sim_lab/v3_full_economic_certified/` Dizini (Canlı Liste)
- 📁 `gemini_audit/11_empirical_300_sim_lab/v3_full_economic_certified/block_01`
- 📁 `gemini_audit/11_empirical_300_sim_lab/v3_full_economic_certified/block_02`
- 📁 `gemini_audit/11_empirical_300_sim_lab/v3_full_economic_certified/block_03`

---

## 7. Hocalar ve İnsan Okuyucu İçin Zorunlu Sade Türkçe Günlük ve Hata Kayıt Kuralı (30 Aralık 2026 — Kalıcı Kural)

1. **Günlükte ve Hata Raporlarında Kısaltma Kodu Yasağı:** `gemini_audit/LAB_DAILY_JOURNAL_GEMINI.md` ve hocalara sunulacak Türkçe özet dosyalarında yalnızca `MI-049`, `MI-051` gibi şifreli teknik kısaltmalar yazmak **kesinlikle yasaktır**.
2. **Ülke Ülke, Eksiksiz Sade Türkçe Kayıt:** Blok 07'den Blok 15'e kadar her blok tamamlandığında, o blokta yakalanan **bütün** hatalar (sadece en büyük birkaç tanesi değil, ülke ve senaryo bazında yakalanan her bir açık) sade, anlaşılır, akademik sunuma hazır Türkçe cümlelerle (`"İtalya'da şu politikayı uyguladık, enflasyon şuraya çıktı ama 2. döneme geçti"`, `"Fransa'da ekonomi bozulmasına rağmen puanı Taylor kuralını geçti"` vb.) günlük dosyasına eklenmelidir.
3. **Mevcut Blok 01–06 Referans Kitabı:** İlk 120 simülasyonun (Blok 01–06) tamamının ülke ülke sade Türkçe hata dökümü `gemini_audit/11_empirical_300_sim_lab/v3_full_economic_certified/HOCALAR_ICIN_TURKCE_TAM_DENETIM_GUNLUGU_BLOK_01_06_GEMINI.md` dosyasında ve `gemini_audit/LAB_DAILY_JOURNAL_GEMINI.md` altında kalıcı olarak kayıtlıdır.
