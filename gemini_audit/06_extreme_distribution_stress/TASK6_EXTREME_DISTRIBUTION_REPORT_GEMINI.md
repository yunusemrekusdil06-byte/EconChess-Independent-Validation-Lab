# GÖREV 6 — Uç Gelir ve Servet Dağılımı Stres Laboratuvarı (Gini / Lorenz / Palma / Makro Geri Besleme) (Gemini)

- **Denetçi:** Gemini (Bağımsız Doğrulama Laboratuvarı — `gemini_audit/06_extreme_distribution_stress/`)
- **Referans Üretim Derlemesi:** `index.html` (`SHA-256: d53f5204191241182d2eda741b952beccd29ec350d401ee7572a5675605f989e`)
- **Test Betiği:** `TASK6_extreme_distribution_GEMINI.cjs` (`12/12` deterministik doğrulama geçti)
- **Ham Kanıt:** `TASK6_extreme_distribution_raw_GEMINI.json`

---

## 1. Yönetici Özeti

Kullanıcının temel laboratuvar sorusu — *"Gelirin tamamı 1 kişiye verildiğinde Gini katsayısı, Lorenz eğrisi, Palma oranı ve makroekonomik değişkenler gerçekten nasıl tepki veriyor?"* — doğrudan üretim motoru (`EconChessAgents` + `EconChessMath`) üzerinde 7 uç dağılım senaryosuyla test edilmiştir. Denetim sonucunda **3 kritik yapısal/matematiksel hata (`MI-034` – `MI-036`)** kanıtlanmıştır:

1. **Gini Katsayısı Yapay Sıkıştırma ve İç Çelişki (`P0`):** `computeLorenzAndGini` (`L7199`) Gini'yi `[0.18, 0.72]` aralığına, `sanitizeState` (`L4808`) `[0.20, 0.70]` aralığına, `L5465` ise `[0.22, 0.70]` aralığına zorla kesmektedir. Gelirin **%100'ü 1 kişide** (999 kişi = `0`, 1 kişi = `1,000,000`) iken gerçek Gini **`0.9990`**, motorun kendi çizdiği Lorenz eğrisinden türeyen Gini **`0.9491`**, Palma oranı **`2,500.25`** olmasına rağmen motor Gini'yi **`0.720`** (`sanitizeState`: **`0.700`**) olarak raporlamaktadır (**`-0.279` / `-0.299` sistematik eksiltme**).
2. **Tam Eşitlikte Sahte Eşitsizlik ve Negatif Gelir Silinmesi (`P0`):** 1,000 ajanın geliri birebir eşitken (gerçek Gini `0.0000`) motor **`0.180`** (`sanitizeState`: **`0.200`**) üretmektedir. Negatif (`-5,000`) ve sıfır (`0`) gelirler `Math.max(1.0, realIncome || 1.0)` (`L7189`) ile sessizce **`+1.0`**'a dönüştürülmektedir.
3. **Makro ve Politik Ekonomi Motorunun Eşitsizliğe %100 Körlüğü (`P0`):** `gini = 0.20` (İskandinav eşitliği) ile `gini = 0.70` (aşırı eşitsizlik) arasında 16 çeyreklik tam simülasyonda (`politicalEconomyEnabled: true`) 16 makro ve politik göstergenin tamamında maksimum fark **`0.000000`**'dır. Ayrıca servetin %100'ü 1 kişideyken (`liquidWealth` Gini `0.999`) motor tamamen kördür (`gini = 0.18`). `stepHouseholds` içinde hanehalklarının **`%99.9`'u (`999/1000`) temerrüde düşse bile** bu şok bankacılık `NPL`/`CAR` veya tüketim/GSYH kanalına **geri beslenmemektedir**.

---

## 2. Kanıt Tablosu (7 Uç Dağılım Senaryosu)

| Senaryo | Nüfus / Dağılım | Gerçek Mat. Gini | Lorenz İma Edilen Gini | Motor Gini (`Agents`) | `sanitizeState` Gini | Palma Oranı | Tespit Edilen Kusur |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| `S1` | 999 kişi `0`, 1 kişi `1,000,000` | **0.9990** | **0.9491** | **0.720** | **0.700** | **2,500.25** | `-0.279` / `-0.299` eksiltme; aynı nesnede Lorenz–Palma–Gini çelişkisi |
| `S2` | 1,000 kişi eşit (`50,000`) | **0.0000** | **0.0000** | **0.180** | **0.200** | **0.25** | Tam eşitlikte `+0.18` / `+0.20` hayali eşitsizlik |
| `S3` | 500 kişi `-5,000`, 499 kişi `0`, 1 kişi `1,000` | tanımsız / `>1` | — | **0.499** | **0.499** | **2.75** | Negatif ve sıfır gelirler `Math.max(1.0, inc \|\| 1.0)` ile `+1.0` yapıldı |
| `S4` | Eşit gelir (`10,000`), %100 servet 1 kişide (`10⁹`) | Gelir `0.000` / Servet `0.999` | `0.0000` | **0.180** | **0.200** | **0.25** | `liquidWealth` ve `debt` dağılımına %100 körlük |
| `S5` | Küçük örneklem (`n=1, 2, 3, 5, 10`, %100 1 kişide) | `0 / 0.50 / 0.667 / 0.80 / 0.90` | — | `0.18 / 0.50 / 0.667 / 0.72 / 0.72` | — | `1` .. `1,000,000` | `n=1` iken Gini `0.18`; `n>=5` iken `0.72` tavanına çarpıyor |
| `S6` | 16Ç Makro + PE Testi (`gini=0.20` vs `0.70`) | — | — | `0.20` vs `0.70` | `0.20` vs `0.70` | — | **16/16 makro & PE değişkeninde fark `0.000000`**; skor farkı sadece `1.4 puan` (`19.5` vs `18.1`) |
| `S7` | Canlı `stepHouseholds` (%100 1 kişide) | **0.9911** | — | **0.720** | **0.700** | **312.18** | `%99.9` hanehalkı temerrüdü (`999/1000`), ama `minIncome` `0 → 8` tabanına çekiliyor ve `NPL/CAR` etkisi sıfır |

---

## 3. Kök Neden Değerlendirmesi

1. **Üç Farklı Yapay Gini Sınırı:** Kod tabanında tek bir matematiksel Gini tanımı yerine üç farklı yapay sınır (`[0.18, 0.72]` `L7199`, `[0.20, 0.70]` `L4808`, `[0.22, 0.70]` `L5465`) bulunmaktadır. Bilimsel bir simülasyon laboratuvarında Gini `[0, 1]` (negatif gelirler varsa Chen/Berrebi düzeltmesi veya açık uyarı ile) kısıtsız hesaplanmalı, sadece Lorenz ve Palma ile matematiksel olarak özdeş olmalıdır.
2. **Tek Yönlü Makro → Mikro Akış (Geri Besleme Yokluğu):** `stepMacro` (`L5273`) `gini: s.gini` satırıyla Gini'yi dokunmadan kopyalar; ne toplam talep/MPC (düşük gelirlinin yüksek marjinal tüketim eğilimi), ne vergi tabanı, ne bankacılık `NPL` oranı, ne de `politicalFriction` gelir/servet dağılımından veya `%99.9` hanehalkı temerrüt oranından etkilenmektedir. Bu durum projeyi çift yönlü bir heterojen-ajan (HANK) laboratuvarı yerine, görsel vitrinli tek yönlü bir temsilî-ajan modeline indirgemektedir.
