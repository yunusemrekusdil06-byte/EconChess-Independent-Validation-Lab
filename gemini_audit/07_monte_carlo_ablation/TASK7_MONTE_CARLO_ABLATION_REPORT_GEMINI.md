# GÖREV 7 — 100 Tohumlu Monte Carlo, Ajan Permütasyon/Sıra Bağımlılığı ve Hanehalkı Ablasyon Deneyi (Gemini)

- **Denetçi:** Gemini (Bağımsız Doğrulama Laboratuvarı — `gemini_audit/07_monte_carlo_ablation/`)
- **Referans Üretim Derlemesi:** `index.html` (`SHA-256: d53f5204191241182d2eda741b952beccd29ec350d401ee7572a5675605f989e`)
- **Test Betiği:** `TASK7_monte_carlo_ablation_GEMINI.cjs` (`5/5` doğrulama geçti; toplam **1.600.000 ajan-çeyrek** simüle edildi)
- **Ham Kanıt:** `TASK7_monte_carlo_ablation_raw_GEMINI.json`

---

## 1. Yönetici Özeti

Bu görevde EconChess'in 1.000 ajanlık heterojen hanehalkı motoru (`EconChessAgents`) 100 farklı rastgele tohum (`seed = 1..100`) üzerinde 16 çeyrek boyunca koşturulmuş, aynı ajan kümesinin dizi sırası ters çevrilerek permütasyon testi yapılmış ve hanehalkı katmanının makroekonomiye gerçek nedensel katkısı ablasyon deneyiyle ölçülmüştür. Denetim sonucunda **2 yeni temel yapısal hata (`MI-037` – `MI-038`)** kanıtlanmıştır:

1. **Ajan Dizi Sırasına Bağımlılık (`MI-037`, P1):** Aynı 1.000 ajanın dizi sırası ters çevrildiğinde (`pop.agents.reverse()`), `stepHouseholds` tek bir sıralı PRNG akışını (`rng()`) dizi indeksi `i` üzerinden tükettiği için **948 ajanın reel geliri**, **182 ajanın stresi**, **87 ajanın istihdam durumu** ve **6 ajanın temerrüt durumu** değişmekte; hatta toplulaştırılmış işsiz sayısı (`80 → 83`) ve ortalama tüketim endeksi (`0.702 → 0.701`) sapmaktadır.
2. **Makro–Mikro Tutarsızlığı ve %100 Hanehalkı Ablasyon Körlüğü (`MI-038`, P0):** 100 tohum ortalamasında 16. çeyrekte makro işsizlik **`%24.41`** iken hanehalkı işsizliği **`%21.40`** (`-3.01` puan sistematik sapma; tohumlar arası aralık `186–250` kişi, `CV = %5.32`); bankacılık `NPL` oranı **`%26.60`** iken hanehalkı temerrüt oranı **`%32.35`** (`+5.75` puan sapma). Daha kritik olarak, hanehalkı katmanının tamamı felakete sürüklendiğinde (`1.000/1.000` işsiz, `%100` temerrüt, `tüketim = 0.05`, `Gini = 0.70`) dahi 16 çeyrek sonunda 16 makro ve politik değişkenin tamamında fark **`0.000000`** kalmaktadır.

---

## 2. Kanıt Tablosu

### A. 100 Tohumlu Monte Carlo Dağılımı (`Q16`, Türkiye Ortodoks Politika)

| Gösterge (`Q16`) | Ortalama | Std. Sapma | Min | Max | Aralık | CV (%) | Makro Karşılığı / Sapma |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| `gini` | `0.5794` | `0.0008` | `0.576` | `0.581` | `0.005` | `%0.14` | `stepMacro` geri beslemesi yok |
| `defaultRate (%)` | `32.35` | `0.7705` | `30.5` | `34.1` | `3.6` | `%2.38` | Makro `NPL = %26.60` (**`+5.75p` kopukluk**) |
| `unemployedCount` | `214.02` | `11.3921` | `186` | `250` | `64` | `%5.32` | Makro İşsizlik `%24.41` vs HH `%21.40` (**`-3.01p`**) |

### B. Ajan Permütasyon (Sıra Bağımlılığı) ve Ablasyon Kanıtı

| Test | Metodoloji | Gözlenen Sonuç | Bilimsel Değerlendirme |
| :--- | :--- | :--- | :--- |
| **Permütasyon (`Part B`)** | Aynı 1.000 ajan (`seed=2026`), `agents.reverse()` sonrası 1Ç `stepHouseholds` | `948` gelir, `182` stres, `87` istihdam, `6` temerrüt değişti; toplam işsiz `80 → 83` | **Sıra bağımlı (Order-dependent)**; ajan-kimliği tabanlı (`hash(seed, q, agent.id)`) PRNG yok |
| **Ablasyon (`Part C`)** | Normal hanehalkı vs `%100` işsiz + `%100` temerrüt + `0.05` tüketim (16Ç) | 16/16 makro & PE değişkeninde `maxAbsDiff = 0.000000` | 1.000 ajanlık katman **%100 salt-okunur görsel ayna**; nedensel HANK geri beslemesi yok |
| **Tekrarlanabilirlik (`Part D`)** | Aynı `seed=777` ve aynı dizi sırasıyla 2 kez çalıştırma | `bitExactMatch = true` | Sıra korunursa `mulberry32` deterministik |

---

## 3. Kök Neden Değerlendirmesi

- **Sıralı PRNG Tüketimi:** `stepHouseholds` içinde `for (var i = 0; i < n; i++)` döngüsü tek bir `rng()` akışını çağırdığı için her ajanın aldığı idiyosenkratik şok kendi kimliğine (`agent.id`) değil, dizideki sırasına bağlıdır. Ajanların filtrelenmesi, sıralanması veya paralel işlenmesi simülasyon çıktısını bozar.
- **Tek Yönlü Mimari:** Gerçek kontrolcü döngüsünde `stepHouseholds` çıktısından makro duruma yalnızca `nextS.gini = pop.gini` kopyalanmakta, `stepMacro` ise `s.gini`'yi hiçbir denklemde kullanmamaktadır. Bu nedenle hanehalkı tüketim çöküşü GSYH'yi, hanehalkı temerrüdü bankacılık `NPL/CAR`'ını etkilememektedir.
