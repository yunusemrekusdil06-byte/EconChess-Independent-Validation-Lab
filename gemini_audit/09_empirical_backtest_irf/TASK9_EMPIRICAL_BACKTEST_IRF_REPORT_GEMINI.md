# GÖREV 9 — Gerçek Dünya Ampirik Geri-Testi (Canlı FRED Verileri) ve 16 Çeyreklik IRF Analizi (Gemini)

- **Denetçi:** Gemini (Bağımsız Doğrulama Laboratuvarı — `gemini_audit/09_empirical_backtest_irf/`)
- **Referans Üretim Derlemesi:** `index.html` (`SHA-256: d53f5204191241182d2eda741b952beccd29ec350d401ee7572a5675605f989e`)
- **Canlı Veri Kaynakları:** FRED API (`FEDFUNDS`, `CPIAUCSL`, `UNRATE`, `A191RL1Q225SBEA`, `TURCPIALLMINMEI`, `CCUSMA02TRM618N`, `LRHUTTTTTRM156S`) + Resmi TCMB 1 Haftalık Repo Çeyreklik Patikası (`2021Q4–2024Q4`)
- **Test Betiği:** `TASK9_empirical_backtest_irf_GEMINI.cjs` (`4/4` doğrulama geçti)
- **Ham Kanıt:** `TASK9_empirical_backtest_raw_GEMINI.json`

---

## 1. Yönetici Özeti

Bu görevde EconChess'in üretim makro motoru (`EconChessMath.stepMacro`), gerçek tarihsel politika faizi patikalarıyla (ABD Fed `0.08% → 5.33%` ve TCMB `14% → 8.5% → 50%`) **2022Ç1 – 2024Ç4 (12 çeyrek)** dönemi için canlı FRED verilerine karşı geri-teste tabi tutulmuş ve `+100 bp` parasal / `+1 puan` mali şokların 16 çeyreklik Etki-Tepki Fonksiyonları (IRF) çıkarılmıştır. Denetim sonucunda **2 temel ampirik kalibrasyon hatası (`MI-042` – `MI-043`)** kanıtlanmıştır:

1. **ABD 2022–2024 Dezenflasyon Başarısızlığı (`MI-042`, P0):** Gerçek FED faiz artış patikası birebir verildiği hâlde EconChess ABD varsayılan maliye profilinde enflasyonu `2024Q4`'te gerçek **`%2.72`** yerine **`%27.55`**'e patlatmaktadır (**`RMSE = 13.61p`**, `MAE = 11.27p`, `son çeyrek hatası = +24.83p`). Hardcoded `%26` mali çapa sorunu sıfırlansa bile (`govSpending = 26.0`) ABD enflasyonu **`%15.39`**'a yükselmektedir (**`RMSE = 7.36p`**, `son çeyrek hatası = +12.67p`).
2. **Türkiye 2022–2024 Enflasyon ve Kur Kopukluğu + Zayıf IRF Çarpanları (`MI-043`, P1):** Gerçek TCMB faiz patikası verildiğinde motor Türkiye enflasyonunda **`RMSE = 26.89p`** (`bias = -20.40p`), USD/TRY kurunda ise **`RMSE = 12.79 TL`** (`2024Q4` gerçek **`34.53 TL`** vs motor tahmini **`14.59 TL`**, **`-19.94 TL` hata**) üretmektedir. 16Ç IRF yönleri teorik olarak doğru olmakla birlikte (`+100 bp` faiz şoku `Q6`'da enflasyonu `-0.62p`, `Q4`'te GSYH büyümesini `-0.11p` düşürüyor; `+1p` mali harcama `Q4`'te büyümeyi `+0.08p` artırıyor), mali çarpan (`0.05–0.08`) ampirik literatürün (`0.5–1.2`) ~10 kat altındadır ve CDS tepkisi (`dCds = 0`) tamamen tepkisizdir.

---

## 2. Kanıt Tabloları

### A. Tarihsel Geri-Test Hata Metrikleri (`2022Q1 – 2024Q4`, `n = 12` Çeyrek)

| Ülke & Gösterge | Senaryo | RMSE | MAE | Ortalama Sapma (Bias) | `2024Q4` Gerçek (FRED) | `2024Q4` Motor | Son Çeyrek Hatası |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **ABD TÜFE (%)** | Varsayılan (`gov=36.2`) | **13.61** | 11.27 | +11.27 | **2.72%** | **27.55%** | **+24.83p** |
| **ABD TÜFE (%)** | Nötr Çapa (`gov=26.0`) | **7.36** | 6.18 | +6.13 | **2.72%** | **15.39%** | **+12.67p** |
| **ABD İşsizlik (%)** | Nötr Çapa (`gov=26.0`) | **0.71** | 0.57 | -0.51 | **4.13%** | **2.85%** | -1.28p |
| **Türkiye TÜFE (%)** | Gerçek TCMB Repo | **26.89** | 21.55 | -20.40 | **46.64%** | **52.31%** | +5.67p |
| **Türkiye USD/TRY** | Gerçek TCMB Repo | **12.79** | 11.25 | -11.25 | **34.53 TL** | **14.59 TL** | **-19.94 TL** |
| **Türkiye İşsizlik (%)** | Gerçek TCMB Repo | **4.19** | 3.93 | -3.93 | **8.57%** | **4.02%** | -4.55p |

### B. 16 Çeyreklik Etki-Tepki Fonksiyonları (IRF, 4 Çeyrek Kalıcı Şok)

| Şok Türü | `Q1` `ΔTÜFE` / `ΔBüyüme` | `Q4` `ΔTÜFE` / `ΔBüyüme` / `ΔKur%` | Zirve TÜFE Tepkisi | Zirve Büyüme Tepkisi | `ΔCDS` | Ampirik Literatür Kıyaslaması |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **`+100 bp` Faiz Artışı** | `-0.05p` / `-0.02p` | `-0.49p` / `-0.11p` / `-0.45%` | `-0.62p` (`Q6`) | `-0.11p` (`Q4`) | `0` | Yönler doğru; fedakarlık oranı aşırı düşük (`-0.11p` çıktı kaybı) |
| **`+1.0p` Kamu Harcaması** | `+0.03p` / `+0.05p` | `+0.16p` / `+0.08p` / `+0.05%` | `+0.18p` (`Q5`) | `+0.08p` (`Q4`) | `0` | Yönler doğru; mali çarpan (`0.08`) literatürün (`0.5–1.2`) ~10x altında |

---

## 3. Kök Neden Değerlendirmesi

- **Döviz Kuru Geçişkenliği ve Nominal Çapa Eksikliği:** Türkiye `2022–2023` negatif reel faiz şokunda `USD/TRY`'nin `13.5 → 34.5` sıçramasını motorun UIP/kur denklemi yalnızca `14.59 TL`'ye taşıyabilmiştir; bu da kur-enflasyon sarmalının gerçek ekonomiye kıyasla ciddi biçimde bastırıldığını gösterir.
- **Gelişmiş Ülke Enflasyon Beklenti Çıpası:** ABD'de `2022Q1`'de reel faiz kısa süreli negatif başladığında motorun adaptif/karışık enflasyon denklemi enflasyonu `%15–27` bandına sürüklemekte, Fed'in `%5.33`'lük sıkılaşmasıyla `2024Q4`'teki `%2.72`'lik gerçek yumuşak inişi üretememektedir.
