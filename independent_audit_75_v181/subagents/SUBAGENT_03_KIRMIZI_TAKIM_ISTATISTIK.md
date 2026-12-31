# Blok 2 — Alt-Ajan 3: Kırmızı Takım & İstatistik Denetmeni Raporu (`K1–K5` + %95 GA)

- **Denetçi:** Yerleşik Paralel Alt-Ajan 3 (`Kırmızı Takım & İstatistik Denetmeni`)
- **Nihai Oy:** **`REJECT`** (`3/5 PASS`: K2, K4, K5 | `2/5 FAIL`: K1, K3 kritik blokaj + `75/75` alt sınırları `< %95`)

### 1. Kapı Bazlı Karar Tablosu (`K1–K5`)

| Kapı | Denetim Kapsamı | Doğrulanmış Metrikler (v1.8.1) | Karar | Temel Gerekçe / Kusur |
| :--- | :--- | :--- | :---: | :--- |
| **K1** | Fed SR 11-7 Naif Kıyaslama (`n=6`: TR, US, DE, GB, JP, BR) | Do-Nothing `29.52`, Taylor `53.17`, Chief `61.75`; `Chief−Taylor = +8.583` (`6/6` galibiyet). Eşleştirilmemiş GA `[-2.835, +21.917]`, eşleştirilmiş `t-test p = 0.0837`. Bağımsız Python: Shapiro-Wilk `p = 0.0122` (normallik reddedildi), eşleştirilmiş Bootstrap `[+3.350, +16.617]`, kesin Wilcoxon `p = 0.0312`. | **FAIL** | Önceden tanımlı eşleştirilmemiş GA ve parametrik `t-test` `α=0.05` eşiğini geçemiyor. Ayrıca TR `Simple Taylor (24.0) < Do-Nothing (50.0)` çöküşü `+27.9` farkı yapay şişiriyor; TR `Chief (51.9)` `Do-Nothing`'i yalnızca `+1.9` geçiyor. |
| **K2** | ECB/IMF Tekil Şok IRF (6 Şok) | `US +200bp`: `dPi={-0.17, -1.44, -3.86}`, `dGDP={-0.05, -0.33, -0.55}`; `TR +200bp`: `dPi={-0.06, -0.48, -0.37}`, `dGDP={-0.05, -0.15, 0.00}` (`price_puzzle=0`). `US/DE +5pp Tariff`: `dPi=+4.26/+2.33`, `dGDP=-0.16/-0.58`. | **PASS** | `price_puzzle=0`, tarife stagflasyonist, faiz dezenflasyonist. Uyarı: `TR +200bp` aktarımı Q8'de zayıf (`-0.37`, K3 ile tutarlı). |
| **K3** | Sobol 12-Kaldıraç Küresel Duyarlılık (TR & US) | **TR:** `dstiLimit %47.49 + ltvLimit %47.43 = %94.92` çift-kaldıraç tekeli (`50→0 BANKING_COLLAPSE` uçurumu), **`policyRate = %0.11`**, **`8/12` kaldıraç `< %1` ölü**. **US:** `policyRate = %54.06` (#1), `4/12` kaldıraç `< %1` ölü (`tlReserveReq`, `corpTaxRate`, `corridorUpper`, `rediscountQuota`). | **FAIL** *(Kritik Blokaj)* | TR'de faiz politikası fiilen ölü (`%0.11`), oyun ikiz makroihtiyati uçurum anahtarına kilitli; 4 kaldıraç iki ülkede de ölü. |
| **K4** | DE `govSpending` `38.0% → 42.5%` Çatallanma / Monotonluk | Skor: `25.9 → 14.8`, `0` düz plato, `0` yukarı ters dönüş. `41.0% → 41.5%` arasında `Trust: 51 → 45` kaynaklı `-3.8` puanlık küçük basamak. | **PASS** | Kesin monoton azalan; düz plato hatası tamamen giderilmiş. |
| **K5** | Goodhart & 200-Deneme Evrimsel Ödül-Hack Botu | `DE_stealth_loose=0.0`, `FR_inflation_farmer=0.0`, `IT_inflation_farmer=0.0`. 200 DOM evrimsel deneme (`149` adet `Pi>=10%`): maks skor **`34.2 (F)`**, `0` A/B istismarı. | **PASS** | 200 evrimsel saldırıda ödül fonksiyonu delinemedi. |

### 2. K1 & 75/75 Bağımsız Python İstatistiksel Doğrulaması (`α = 0.05`)
- **K1:** `Shapiro-Wilk W=0.7288, p=0.0122` (normallik reddedildi; TR `+27.9` ağır sağ kuyruk). Eşleştirilmiş `t-test: t=2.1554, p=0.0837` (FAIL). Eşleştirilmiş Bootstrap (`B=100,000`): `[+3.267, +16.667]` (PASS); kesin Wilcoxon `W=0.0, p=0.0312` (PASS); TR hariç (`n=5`) `t=3.990, p=0.0163` (PASS).
- **75/75 Alt Sınırlar:** Senaryo hayatta kalma `24/25 = %96.0` (Bootstrap `%95 GA [88.0%, 100.0%]`, Clopper-Pearson `[79.6%, 99.9%]` < `%95`); sıfır sıra-terslenmesi `23/25 = %92.0` (Bootstrap `[80.0%, 100.0%]`, Clopper-Pearson `[74.0%, 99.0%]` < `%95`).

### 3. Cerrahi Mühendislik Düzeltmeleri (K1 & K3)
1. **K3 (En Yüksek Öncelik):** `dstiLimit`/`ltvLimit` üzerindeki `50 → 0` `BANKING_COLLAPSE` basamak uçurumunu sürekli/yumuşak lojistik cezaya çevir; TR'de `policyRate` Sobol payını `%0.11`'den `>= %15–30` bandına çıkar; ölü 4 kaldıracı (`tlReserveReq`, `corpTaxRate`, `corridorUpper`, `rediscountQuota`) gerçek aktarım kanallarına bağla.
2. **K1:** Denetim boru hattında *paired bootstrap* + *Wilcoxon* testine geç, TR `Simple Taylor (24.0) < Do-Nothing (50.0)` çöküşünü çöz ve K1 ülke sayısını `n >= 12` G20 ülkesine genişlet.
