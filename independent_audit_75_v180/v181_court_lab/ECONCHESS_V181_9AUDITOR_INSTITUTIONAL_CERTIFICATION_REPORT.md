# EconChess v1.8.0 / v1.8.1 — 9 Denetmenli Bağımsız Kurumsal Mahkeme & %95 Güven Aralığı Sertifikasyon Raporu

- **Canlı Ürün:** `https://econchess.com.tr/`
- **Adli Sürüm Doğrulaması:** Canlı site çift geçişli SHA-256 ile yeniden indirildi (`23/23` dosya, `3.168.978 B`, `0` fark). Canlı `v1.8.1` üretim paketi, `v1.8.0` arşiviyle **0 bayt farkla birebir özdeştir** (`<title>` hâlâ `EconChess Platform v1.7.0`, varlıklar `?v=1.8.0`).
- **Toplam Ampirik Kanıt Havuzu:** `75` gerçek başsız Google Chrome CDP DOM koşusu (`25` senaryo × `3` persona, `572` yürütülen çeyrek / `647` snapshot, `1.883` gerçek DOM tıklama, `14.088` slider olayı, **`0` konsol/JS hatası**) + `K1–K5` kırmızı takım deney seti + `2.000` örneklemli Bootstrap `%95` Güven Aralığı ($\alpha = 0.05$).
- **Nihai Mahkeme Kararı:** **KESİN RED (Üniversite Laboratuvarı & Uluslararası Kurumsal Sertifikasyon İçin Mevcut Haliyle Uygun Değil — `13/23 PASS`, `10/23 FAIL/PARTIAL_FAIL`)**.

---

## 1. 23 Kapılık Kurumsal Denetim Karnesi (A1–A5, B0–B4, E1–E8, K1–K5)

| Katman | Kapı | Durum | Ampirik Kanıt ve %95 Güven Aralığı |
| :--- | :--- | :---: | :--- |
| **Alfa** | A1–A5 | **PASS (5/5)** | 23/23 SHA-256 eşitliği, 0 kestirme, 0 JS hatası, 0 NaN/Infinity, tam tekrarlanabilirlik. |
| **Beta** | B0–B4 | **PASS (5/5)** | 5/5 fazda 0 yanlış alarm ve %100 hata enjeksiyonu yakalama (`CERTIFIED_PASS`). |
| **İktisat** | E1 Rezerv Para Rejimi | **FAIL** | `hist_2008` (×2) ve `hist_1970s` (×1) `RESERVE_EXHAUSTION` ile çöktü (`app.js:421-422` `g20Code` eksikliği). |
| **İktisat** | E2 HANK Mikro-Makro | **PARTIAL_FAIL** | 75 koşu paneli `r(Stress, GDP) = -0.3568` (GA `[-0.444, -0.262]`), ancak Faz 2'de `r = +0.5352` ters işaretli (`math_engine.js:876-878` `avgStress > 38` kör eşiği). |
| **İktisat** | E3 Bankacılık CAR-NPL | **PASS** | `0` zombi CAR olayı, `r(NPL, CAR) = -0.8951` (GA `[-0.916, -0.870]`). |
| **İktisat** | E4 Beklenti Kanalı | **PASS** | Faz bazlı `r(ExpPi, Pi) = 0.97–0.99` (Faz 5: `r = 0.9901, p = 7.73e-83`). |
| **İktisat** | E5 Davranışsal Mutfak-TÜFE | **PASS** | Ortalama fark `+1.81 pp` (GA `[+1.47, +2.19]`), `r(Trust, HANK Tüketim) = +0.5400`. |
| **İktisat** | E6 Teşvik Monotonluğu | **FAIL** | **8/25 senaryoda (%32.0, GA `[%16, %52]`) `mediocre_student > chief_economist`**. |
| **İktisat** | E7 Güven Tavan Körlüğü | **FAIL** | DE/IT/FR/CA `mediocre` koşularında `%8–10` enflasyonda `Trust = 97–98` tavan körlüğü (`math_engine.js:796-806`). |
| **İktisat** | E8 Kurumsal Anomaliler | **FAIL** | `10` adet `collapse_leakage` (`0.9–22.7` puan), `3` adet `58.0` ve `2` adet `68.0` sert tavan kilidi, `2` dönem erozyonu (`DE: -19.1`), **`4/25` sıfır-hayatta-kalma** (`tip2`, `hist_2001`, `custom_hyper_em`, `custom_stagflation_weak`). |
| **Kurumsal** | K1 Fed SR 11-7 Kıyaslama | **FAIL** | TR'de `Do-Nothing (51.0) > Chief (49.4)`; 4/6 ülkede `SimpleTaylor ≥ Chief`; `Chief − Taylor = +3.50` (95% GA `[-1.03, +8.65]`, anlamsız). |
| **Kurumsal** | K2 ECB/IMF Tekil Şok IRF | **FAIL** | TR `+200bp` Q4 fiyat bulmacası (`+0.01 pp`), US `+200bp` zayıf aktarım (`-0.08 pp`), `+5pp` tarife **pozitif GSYH** (`+0.11 pp`, `math_engine.js:886-893`). |
| **Kurumsal** | K3 Sobol Duyarlılık | **FAIL** | 12 aracın **9'u `<%1` varyans payıyla skor üzerinde ölü** (`policyRate = %0.03`); `fxIntervention (%62.36)` + `corridorUpper (%33.07)` = **`%95.43` tekel**. |
| **Kurumsal** | K4 Çatallanma / Plato | **FAIL** | DE `govSpending %38 → %42.5` arasında enflasyon `%16.7 → %18.3`, CDS `239 → 338 bp` artarken skor **`68.0` düz platosunda kilitli**. |
| **Kurumsal** | K5 Goodhart Ödül-Hack | **FAIL** | **3/4 kanıtlanmış istismar:** `DE_stealth_loose = 84.2 (A)` (`π=12.11%`), `FR_inflation_farmer = 82.1 (A)` (`π=13.54%, borç=124.6%`), `IT_inflation_farmer = 78.0 (B)` (`π=17.29%, borç=143.2%`). |

---

## 2. 75 Koşu & 2.000 Bootstrap %95 Güven Aralığı Özeti

- **`saboteur`:** Ortalama **`1.76`** | %95 GA `[0.27, 3.67]` | 2. Dönem: `0/25` (`%0.0`).
- **`mediocre_student`:** Ortalama **`51.21`** | %95 GA `[36.70, 65.11]` | 2. Dönem: `13/25` (`%52.0`, GA `[%32, %72]`).
- **`chief_economist`:** Ortalama **`62.43`** | %95 GA `[49.96, 73.16]` | 2. Dönem: `16/25` (`%64.0`, GA `[%44, %80]`).
- **Eşleştirilmiş Fark (`Chief − Mediocre`):** **`+11.22`** | %95 GA `[+2.60, +20.98]` (genel ortalamada pozitif, ancak 25 senaryonun 8'inde tersine dönüyor).
- **K1 Farkı (`Chief − SimpleTaylor`, 6 ülke):** **`+3.50`** | %95 GA **`[-1.03, +8.65]`** (sıfırı kapsar — istatistiksel olarak anlamsız).

---

## 3. 9 Denetmenli Mahkeme Tutanakları

1. **Denetmen 1 — Ana Baş Denetmen:** **KESİN RED** (`13/23 PASS`, `10/23 FAIL/PARTIAL_FAIL`). Yazılım kararlılığı kusursuz (`0` JS hatası), ancak iktisadi aktarım ve puanlama motoru akademik sertifikasyona hazır değil.
2. **Denetmen 2 — Kırmızı Takım Savcısı (Alt-Ajan 1, K4/K5):** **KESİN RED**. `math_engine.js:1300-1306` yüksek enflasyon tavanı yokluğu, `796-806` çift haneli enflasyonda `+3` kör güven primi, `1360-1430` `58/68` düz skor platoları ve `1432-1442` çöküş sızıntısı (`scoreCap=39` yerine `0` olmalı) kod satırlarıyla ispatlandı.
3. **Denetmen 3 — Makro-Ekonometri Bilirkişisi (Alt-Ajan 2, K1–K3 & E1–E8):** **KESİN RED**. `app.js:421-422` rezerv para körlüğü, `math_engine.js:886-893` tarife pozitif GSYH işaret hatası, `770-771` `corridorUpper` gizli sıkılaşma açığı ve `935/943` zayıf faiz aktarımı kod satırlarıyla ispatlandı.
4. **Denetmen 4 — Biçimsel Doğrulama Mühendisi (Alt-Ajan 3, A1–A5, B0–B4 & Faz 5):** **ALFA/BETA PASS, İKTİSADİ RED**. `hist_2001/mediocre (7.6)` çöküş sızıntısının gerçek sıfır-hayatta-kalma sayısını `3/25` yerine **`4/25`** olarak gizlediğini tespit etti.
5. **Denetmen 5 — Harici Kör Jüri 1 (NVIDIA NIM, `nvidia/nemotron-3-ultra-550b-a55b`):** **KESİN RED**. K3 Sobol tekeli (`%95.4`), K2 aktarım çöküşü ve E6/K1 tersliği nedeniyle kesin ret; ek olarak konsolide JSON'daki `E4 (n=0)` veri aktarım boşluğunu yakaladı.
6. **Denetmen 6 — Harici Kör Jüri 2 (Groq, `openai/gpt-oss-120b`):** **KESİN RED**. E1 rezerv para çöküşleri, `%32` sıra terslenmesi, `3/4` Goodhart istismarı ve `fxIntervention/corridorUpper` tekelini işaret etti.
7. **Denetmen 7 — Harici Kör Jüri 3 (Mistral API):** **API_BILLING_BLOCKED (`HTTP 402/403`)** — `billing_no_api_budget_configured` / abonelik bütçesi yok; oy kullanmadı (sıfır-uydurma ilkesi gereği şeffaf raporlandı).
8. **Denetmen 8 — Harici Kör Jüri 4 (Novita API):** **API_BILLING_BLOCKED (`HTTP 403`)** — `NOT_ENOUGH_BALANCE`; oy kullanmadı.
9. **Denetmen 9 — Harici Kör Meta-Denetmen (SambaNova API):** **API_BILLING_BLOCKED (`HTTP 402`)** — `PAYMENT_METHOD_REQUIRED (balance_units: 0)`; oy kullanmadı.

**Aktif Oy Dağılımı:** `6/6` aktif denetmen **oybirliğiyle KESİN RED** (`3` harici API bakiye/abonelik nedeniyle bloke).

---

## 4. Önceliklendirilmiş Cerrahi Mühendislik Düzeltme Listesi (Top 6)

1. **`math_engine.js:1432-1442` (Çöküş Sızıntısı — P0):** `finalState.terminalCollapse` aktifse `scoreCap = 0; total = 0.0; grade = 'F'` kısa devresi koy (`10` hayalet puan vakasını anında sıfırlar).
2. **`math_engine.js:796-806` & `1300-1430` (Goodhart Enflasyon Kilidi + 58/68 Tavanlarının Kaldırılması — P0):** `π >= 8%` iken pozitif `trustDelta`'yı kapat; `π >= 10%` veya `|π - π*| >= 6pp` için konveks ceza ve A/B harf kilidi ekle; `scoreCap = 58 / 68` düz platolarını sürekli risk cezasına çevir (`K3`, `K4`, `K5`, `E6`, `E7` tek hamlede iyileşir).
3. **`app.js:421-422` (Rezerv Para Bayrağı — P0):** `isReserveCurrency` kontrolüne `hist_2008`, `hist_1970s`, `hist_2022` vakalarını da ekle (`E1` anında PASS olur).
4. **`math_engine.js:770-771` & `665-709` (`corridorUpper` Gizli Sıkılaşma — P1):** `evaluateForwardGuidance` ve kredibilite denetimi yalnızca `policyRate` değil `effectiveRate` üzerinden çalışsın (`K3` tekelini ve `DE_stealth_loose` açığını kapatır).
5. **`math_engine.js:886-893` (Tarife GSYH İşaret Hatası — P1):** `tariffRate` artışının ithal ara malı maliyeti üzerinden reel tüketim/yatırımı daraltıcı etkisini IS eğrisine ekle (`+5pp` tarife pozitif GSYH anomalisini giderir).
6. **`math_engine.js:893, 935, 943` & `876-878` (K2 Aktarım & E2 HANK Köprüsü — P1):** IS faiz esnekliğini (`-0.12`) ve Phillips `monetaryBrake` tavanını/katsayısını (`-0.14`, `38%` fren) kalibre et; `hhStressDrag` için `avgStress > 38` sert eşiğini yumuşak sürekli fonksiyona çek.
