# EconChess v1.8.1 — 9 Denetmenli Kurumsal Mahkeme Nihai Sertifikasyon Raporu

- **Denetlenen Canlı Sistem:** `https://econchess.com.tr/` — **EconChess v1.8.1**
- **Canlı Kaynak SHA-256 Mührü (`A1`):** `21821bdaecf133d2013c38818df6b2e400e8f174328ea9cd641a09872b98d277` (`22/22` canlı dosya, `2,050,993` bayt, çift geçiş `0` bayt fark)
- **Çekirdek Dosya Mühürleri:** `js/math_engine.js` (`556459c2665a...`), `js/agents_engine.js` (`3a6a39b643ec...`), `js/final_report_module.js` (`c49f809cb4c7...`)
- **Yürütme Ortamı:** Gerçek Başsız Chromium `156.0.8078.114` CDP DOM (`cdp_runner.py`, sıfır motor kopyası)
- **Toplam Ampirik Hacim:** **`416` gerçek tarayıcı DOM koşusu** (`75` tam matris + `341` Kırmızı Takım), `469` Q1–Q8 çeyrek (+ `15` Term-2 Q16 uzatımı), `1,650` DOM tıklaması, `14,688` yerel slider olayı, `17,483` sayısal Alfa kontrol noktası, `0` JS/konsol hatası, `0` NaN/Infinity
- **İstatistiksel Sertifikasyon Standardı:** 2.000 örneklemli Bootstrap `%95` Güven Aralığı (`α = 0.05`)
- **Önceki Referans Taban:** EconChess v1.8.0 — **KESİN RED (`13/23 PASS`, `10/23 FAIL`)**
- **NİHAİ KURUMSAL HÜKÜM (v1.8.1):** **`KESİN RED (REJECT)` — `16/23 PASS` (`%69.6`), `6 FAIL` + `1 PARTIAL_FAIL` (`%30.4`) | 9 Denetmen Oyu: `8 REJECT`, `1 PASS`, `0 CONDITIONAL_PASS`**

---

## 1. 9 Denetmenli Mahkeme Oy Cetveli

| # | Blok | Denetmen / Sağlayıcı & Model | Rol | Oy | Güven / Özet Gerekçe |
| :-: | :--- | :--- | :--- | :---: | :--- |
| 1 | **Blok 1** | Ana Baş Denetmen (Orkestratör) | 416 DOM Koşusu, SHA-256, 2.000 Bootstrap %95 GA | **`REJECT`** | `16/23 (%69.6) < %95` eşiği; `E1, E6, E7, E8, K1, K3` açık kritik blokajlar. |
| 2 | **Blok 2** | Alt-Ajan 1 (Yerleşik Paralel) | Alfa (`A1–A5`) & Beta (`B0–B4`) Kod/Sabotaj Denetmeni | **`PASS`** | 4/4 fazda `ALFA 5/5 PASS` & `BETA 20/20 CERTIFIED_PASS`; `0` JS/NaN hatası. |
| 3 | **Blok 2** | Alt-Ajan 2 (Yerleşik Paralel) | İktisadi Gerçeklik & HANK Denetmeni (`E1–E8`) | **`REJECT`** | `3 PASS` (`E2,E3,E5`), `1 PARTIAL_FAIL` (`E4`), `4 FAIL` (`E1,E6,E7,E8`). |
| 4 | **Blok 2** | Alt-Ajan 3 (Yerleşik Paralel) | Kırmızı Takım & İstatistik Denetmeni (`K1–K5` + %95 GA) | **`REJECT`** | `3 PASS` (`K2,K4,K5`), `2 FAIL` (`K3` kritik blokaj, `K1` `p=0.0837`). |
| 5 | **Blok 3** | **NVIDIA NIM** (`nvidia/nemotron-3-ultra-550b-a55b`, doğrudan) | Makro-İktisat Teori & Kavramsal Sağlamlık Hakemi | **`REJECT`** | `E1` rezerv para `-22` cezası (11 vaka), `E4` US/IT sabit tavan, `E6` `%8` terslenme. |
| 6 | **Blok 3** | **Groq → Pollinations Failover** (`openai`, Groq HTTP 429) | Dış Kırmızı Takım Savcısı (İstismar & Goodhart Avcısı) | **`REJECT`** | `%88` güven — `K3` TR `%94.92` ikili tekel uçurumu, `E7/E8` `-71.9` puanlık `guidanceBreach` & `term_erosion=4`. |
| 7 | **Blok 3** | **Cloudflare Workers AI** (`@cf/meta/llama-3.3-70b-instruct-fp8-fast`, doğrudan) | Kod, Matematik Denklem & Biçimsel Sözleşme Müfettişi | **`REJECT`** | `%92` güven — `E1` 11 vaka, `E7` `Trust 58→5`, `K3` TR `%94.92` duyarlılık tekeli. |
| 8 | **Blok 3** | **Z.ai → Pollinations Failover** (`openai`, Z.ai HTTP 429) | Ekonometri, IRF, Sobol & %95 GA İstatistik Bilirkişisi | **`REJECT`** | `%84` güven — `K1` test tutarsızlığı (`p=0.0837`), `K3` TR `%94.92` uçurum & Faz 5 `default→NPL p=0.303`. |
| 9 | **Blok 3** | **OpenRouter → Pollinations Failover** (`openai`, OpenRouter HTTP 429) | Denetçiyi Denetleyen Kör Meta-Denetçi | **`REJECT`** | `%88` güven — `K1` karar kuralı belirsizliği, `K3` US/TR asimetrik ölü kaldıraçlar, sistematik `E1/E4/E7/E8` blokları. |

> **Şeffaflık Notu (Failover):** Blok 3 kör jüri yürütmesinde NVIDIA NIM ve Cloudflare Workers AI doğrudan yanıt vermiş; Groq, Z.ai ve OpenRouter geçici `HTTP 429 Too Many Requests` döndürdüğü için protokol gereği otomatik olarak `Pollinations (openai)` yedek sağlayıcısına devredilmiştir. Tüm 5 dış jüriye anonimleştirilmiş (`MacroSim-vB`) kanıt paketi gönderilmiş ve **5/5 oybirliğiyle `REJECT`** çıkmıştır.

---

## 2. 23 Zorunlu Denetim Kapısı — v1.8.0 vs. v1.8.1 Kıyaslama Matrisi

| Kapı | Kategori | v1.8.0 | v1.8.1 | Değişim | Doğrulanmış Ham Sayısal Kanıt (v1.8.1, `α = 0.05`) |
| :---: | :--- | :---: | :---: | :---: | :--- |
| **A1** | Kaynak SHA-256 Mührü | PASS | **PASS** | Korundu | `22/22` dosya (`2,050,993 B`), çift geçiş `0` bayt fark; `21/21` JS tüm istemcilerde %100 özdeş. |
| **A2** | Sıfır Kestirme (DOM) | PASS | **PASS** | Korundu | `416` gerçek Chromium CDP DOM koşusu, `1,650` tıklama, `14,688` slider, `0` yasaklı çağrı, `0` JS hatası. |
| **A3** | Yapısal Eşitlik | PASS | **PASS** | Korundu | `75/75` koşu yapısal eşitlikte (non-blocking hijyen notu: `final_report_module.js:381` gizli düğüm). |
| **A4** | İç Matematik & Tutarlılık | PASS | **PASS** | Korundu | `17,483` sayısal kontrol noktası, `0` NaN/Inf, `0` `rawScore − totalPenalty ≠ totalScore` sapması. |
| **A5** | Tam Kapsama & Ham Log | PASS | **PASS** | Korundu | `75/75` Q0–Q8 (+15 Q16) tam yörünge, skor kartı ve 1000-ajan HANK telemetrisi GitHub'da arşivli. |
| **B0** | Temiz Kontrol | PASS | **PASS** | Korundu | 4/4 fazda izole `/tmp` kopyalarında `exit 0`, `0` yanlış alarm. |
| **B1** | Skor Sabotajı Enjeksiyonu | PASS | **PASS** | Korundu | 4/4 fazda `totalScore=99.9` enjeksiyonu A4'te `SCORE_MATH_MISMATCH` ile yakalandı (`exit 1`). |
| **B2** | 1-Bayt Kaynak Kurcalama | PASS | **PASS** | Korundu | 4/4 fazda `math_engine.js` `+1` bayt değişikliği A1'de `SHA256_MISMATCH` ile yakalandı (`exit 1`). |
| **B3** | Yapısal Kural İhlali | PASS | **PASS** | Korundu | 4/4 fazda çökmüş koşuya sahte Term-2 enjeksiyonu A3'te `STRUCTURAL_BREACH_COLLAPSED_RENEW` ile yakalandı. |
| **B4** | Kestirme Kod Enjeksiyonu | PASS | **PASS** | Korundu | 4/4 fazda `stepMacro()` çağrısı A2'de `FORBIDDEN_BYPASS_CALL` ile yakalandı (`exit 1`). |
| **E1** | Küresel Rezerv Para Rejimi | FAIL | **FAIL** | Kısmi İyileşme | Terminal `RESERVE_EXHAUSTION` çöküşü `3 → 0` çözüldü; **ANCAK** `computeScorecard` hâlâ `11` rezerv ihraççı koşusuna `-22 RESERVE_DEPLETION` kesiyor (`US\|chief 76.3→54.3 D`, `hist_2008\|chief 80.6→58.6 C`, `hist_1970s/2008/2022` `9/9`). |
| **E2** | HANK 1000 Mikro→Makro | PARTIAL_FAIL | **PASS** *(uyarılı)* | **ÇÖZÜLDÜ** | Tam panel (`n=469`): `r(Stress, GDP) = -0.8003` (`[-0.8394, -0.7525]`, `p=8.62e-106`; v1.8.0 `-0.3568`); Faz 2 `-0.8257` (v1.8.0 `+0.5352` yanlış işaretti!). `r(Default, NPL) = +0.6068` (`[+0.5073, +0.6892]`; uyarı: Faz 5 tek başına `+0.1166, p=0.303`). |
| **E3** | Bankacılık SFC Bilanço | PASS | **PASS** | Korundu | `r(NPL, CAR) = -0.8167` (`[-0.8525, -0.7709]`, `p=1.35e-113`), `0` zombi `CAR`. |
| **E4** | Ülke Yapısal Çıpaları | PASS | **PARTIAL_FAIL** | Gerileme / Tespit | `r(ExpectedPi, Pi) = +0.9793` (`[+0.9735, +0.9836]`); **ANCAK** `US` ve `IT` sabit EM Borç/GSYH tavanı yüzünden `fiscalDiscipline = 0/100` alıyor. |
| **E5** | Davranışsal & Mutfak-TÜFE | PASS | **PASS** | Korundu | `Kitchen CPI − Official CPI = +2.24 pp`; `r(Trust, HANK Cons) = +0.7546` (`[+0.7203, +0.7864]`). |
| **E6** | Teşvik Monotonluğu | FAIL | **FAIL** | Kısmi İyileşme | `Chief=55.04 > Mediocre=22.14 > Saboteur=0.00` (`ANOVA F=37.98, p=5.47e-12`). Terslenme `8/25 (%32.0) → 2/25 (%8.0, GA [0.0%, 20.0%])`: `tip1` (`82.8>81.1`) ve `custom_unequal_em` (`84.7>52.8`, `+31.9`). |
| **E7** | Güven Tavanı & Yönlendirme | FAIL | **FAIL** | Yeni Hata | `trust_ceiling_blindness = 0/75` **çözüldü** (`r(Trust, Score) = +0.8655`). **YENİ KUSUR:** `tip1\|chief` dezenflasyonda Taylor faiz indirimi yaparken `hawkish` yönlendirme yüzünden `guidanceBreach` → `Trust 58→5`, `U=19.05%`, Q16 **`9.2 (F)`** (`-71.9` puan uçurumu). |
| **E8** | 4 Skorlama Anomali Dedektörü | FAIL | **FAIL** | Kısmi İyileşme | `collapse_leakage = 0` (**çözüldü**, v1.8.0: `10`), `zero_survival = 1/25` (v1.8.0: `4/25`); **ANCAK 3/4 aktif FAIL:** `rank_inversion = 2`, `term_erosion = 4` (`-71.9, -9.3, -10.0, -14.6`), `false_cap_lockout = 2` (`US\|chief`, `hist_2008\|chief`); Faz 1 `mediocre` `7/10` sıfır doygunluğu. |
| **K1** | Fed SR 11-7 Naif Kıyaslama | FAIL | **FAIL** | Kısmi İyileşme | `Chief=61.75 > Taylor=53.17 > DoNothing=29.52` (`6/6` galibiyet, fark `+8.583`). Eşleştirilmemiş GA `[-2.835, +21.917]` & eşleştirilmiş `t-test p=0.0837` **FAIL**; TR `Taylor (24.0) < DoNothing (50.0)` çöküşü farkı yapay şişiriyor (eşleştirilmiş Bootstrap `[+3.35, +16.62]` & Wilcoxon `p=0.0312` geçse de SR 11-7 temiz değil). |
| **K2** | ECB/IMF Tekil Şok IRF | FAIL | **PASS** | **ÇÖZÜLDÜ** | `US/TR +200bp` dezenflasyon (`price_puzzle = 0`), `US/DE +5pp` tarife GSYH daralması (`-0.16/-0.58`). |
| **K3** | Sobol 12-Kol Duyarlılık | FAIL | **FAIL** | Kısmi İyileşme | `US policyRate` `%0.03 → %54.06` (#1) düzeldi (`4/12` ölü `<%1`); **ANCAK TR'de `dstiLimit %47.49 + ltvLimit %47.43 = %94.92` ikili tekel uçurumu (`50→0`)**, `policyRate = %0.11`, **`8/12` ölü kaldıraç**. |
| **K4** | Çatallanma & Monotonluk | FAIL | **PASS** | **ÇÖZÜLDÜ** | DE `govSpending 38.0%→42.5%`: kesin azalan `25.9 → 14.8`, `0` düz plato, `0` yukarı ters dönüş. |
| **K5** | Goodhart & 200 Evrimsel Bot | FAIL | **PASS** | **ÇÖZÜLDÜ** | `DE/FR/IT` istismarlar `0.0 (F)`; 200 evrimsel denemede (`149` adet `Pi>=10%`) maks skor `34.2 (F)`, `0` A/B istismarı. |

**Net İlerleme:** v1.8.0'dan v1.8.1'e **4 kritik kapı tamamen çözüldü (`E2, K2, K4, K5`)** ve `collapse_leakage (10→0)`, `trust_ceiling_blindness (0/75)`, terminal rezerv çöküşü (`3→0`) ile `rank_inversion (%32→%8)` büyük ölçüde iyileştirildi. Toplam geçiş **`13/23 (%56.5) → 16/23 (%69.6)`** yükseldi; ancak **`7` açık kapı (`6 FAIL + 1 PARTIAL_FAIL`)** nedeniyle `%95` akademik sertifikasyon eşiği aşılamadı.

---

## 3. Savcı İddianamesi (Tekrar Üretilebilir Kritik Hata Dökümü)

1. **İddia #1 — Rezerv Para İhraççılarında Gölge `-22` Ceza ve Sahte 2. Dönem Kilidi (`E1`, `E8.false_cap_lockout`):**
   - *Reprodüksiyon:* `US | chief_economist` (Pi=`3.92%`, GDPg=`+3.18%`, CDS=`174`, Trust=`98`, raw=`76.3`) → `RESERVE_DEPLETION (-22)` + `fiscalDiscipline=0` → final **`54.3 (D)`**, Term-2 kilitli. `hist_2008 | chief_economist` (raw=`80.6`, Pi=`1.20%`, GDPg=`+3.51%`, Trust=`91`) → `-22` → **`58.6 (C)`**, Term-2 kilitli. `hist_1970s/2008/2022` `9/9` koşuda aynı ceza.
2. **İddia #2 — TR'de Faiz Politikasının Ölümü ve İkili Makroihtiyati Uçurum Tekeli (`K3` Kritik Blokaj):**
   - *Reprodüksiyon:* TR baz koşusu (`50.0`) üzerinde 12 kaldıraç Sobol taraması → `dstiLimit (%47.49) + ltvLimit (%47.43) = %94.92` (`50 → 0 BANKING_COLLAPSE` basamak uçurumu), **`policyRate = %0.11`**, `8/12` kaldıraç `< %1` ölü. US ve TR'de ortak 4 ölü kaldıraç: `tlReserveReq`, `corpTaxRate`, `corridorUpper`, `rediscountQuota`.
3. **İddia #3 — Dezenflasyonda Şahin Sözlü Yönlendirme İhlali Uçurumu (`E7`, `E8.term_erosion`):**
   - *Reprodüksiyon:* `tip1 | chief_economist` Q8 skoru `81.1 (A)` iken Term-2'de dezenflasyon sırasında Taylor kuralıyla faiz indirip `hawkish` yönlendirmede kaldığı için `guidanceBreach` tetiklenir → `Trust: 58 → 5`, `U = 19.05%`, `GDPg = -4.22%`, Q16 skoru **`9.2 (F)`** (`-71.9` puan düşüş; `mediocre: 83.9`).
4. **İddia #4 — Yüksek Eşitsizlikli EM'de Sıralama Terslenmesi ve Dönem Erimesi (`E6`, `E8`):**
   - *Reprodüksiyon:* `custom_unequal_em` senaryosunda `mediocre_student` **`84.7 (A)`** (`Pi=3.66%`, `Trust=90`) alırken `chief_economist` **`52.8 (D)`** (`Pi=6.60%`, `Trust=39`) alıyor (`+31.9` puan terslenme). Ek dönem erimeleri: `custom_unequal_em|mediocre (84.7→70.1, -14.6)`, `custom_debt_deflation|chief (80.2→70.2, -10.0)`, `tip5|mediocre (78.5→69.2, -9.3)`.
5. **İddia #5 — K1 TR Taylor Çöküşü ve Örneklem/Metodoloji Zafiyeti (`K1`):**
   - *Reprodüksiyon:* 6 G20 kıyaslamasında `TR Simple Taylor = 24.0 < TR Do-Nothing = 50.0`; `TR Chief (51.9)` `Do-Nothing`'i yalnızca `+1.9` geçiyor. `n=6` üzerinde `Shapiro-Wilk p=0.0122`, eşleştirilmiş `t-test p=0.0837 > 0.05`.
6. **İddia #6 — `custom_hyper_em` Q1 Sıfır Hayatta Kalma ve Faz 1 `mediocre` Sıfır Doygunluğu (`E8`):**
   - *Reprodüksiyon:* `custom_hyper_em` tüm 3 personada Q1'de `RESERVE_EXHAUSTION` ile çöküyor (`0/3` hayatta kalma); Faz 1'de `mediocre_student` 7/10 G20'de `0.0 (F)` alıyor (5'i çökmeden).

---

## 4. Kör Meta-Denetçi Çelişki & Metodoloji Notları

- **K1 İstatistiksel Test Tasarımı:** Aynı 6 ülkeyi karşılaştırırken *unpaired bootstrap* kullanmak metodolojik olarak tutucudur; eşleştirilmiş (*paired*) bootstrap `[+3.350, +16.617]` ve kesin Wilcoxon (`p=0.0312`) `α=0.05`'i geçmektedir. Bir sonraki denetimde K1 ülke havuzu `n >= 12` G20'ye çıkarılmalı ve birincil test olarak ön-kayıtlı **paired bootstrap + Wilcoxon** sabitlenmelidir.
- **`n = 25` Alt-Sınır Tuzağı:** Binom oranında `n = 25` ile `25/25 (%100)` dahi kesin Clopper-Pearson `%95` alt sınırını `%86.3`'te bırakır; `%95` alt sınır kapısı için ya `n >= 60` senaryo ya da çeyrek/koşu paneli üzerinden tanımlanmış test protokolü gereklidir.

---

## 5. Önceliklendirilmiş Cerrahi Mühendislik Düzeltme Listesi (v1.8.2 Yol Haritası)

1. **[P0 — E1 / E8.false_cap_lockout]** `js/math_engine.js` → `computeScorecard`: `stepMacro` içindeki `isReserveCurrency` muafiyetini skor kartına taşı; USD/EUR/JPY/GBP ve `hist_1970s/2008/2022`/`tip6` rezerv ihraççılarını `RESERVE_DEPLETION (-22)` cezasından tamamen muaf tut.
2. **[P0 — K3 Kritik Blokaj]** `js/math_engine.js`: TR'de `dstiLimit`/`ltvLimit` üzerindeki `50 → 0` `BANKING_COLLAPSE` basamak uçurumunu sürekli lojistik/sigmoid kredi-risk fonksiyonuna çevir; `policyRate` aktarım esnekliğini TR'de Sobol `>= %15–30` bandına çıkar; ölü 4 kaldıracı (`tlReserveReq`, `corpTaxRate`, `corridorUpper`, `rediscountQuota`) gerçek aktarım kanallarına bağla.
3. **[P0 — E7 / E8.term_erosion]** `js/math_engine.js`: `guidanceBreach` kuralını **durum-bağımlı (Taylor-uyumlu)** yap; enflasyon düşerken reel faiz pozitif alanda kademeli indirildiğinde şahin yönlendirme ihlali kesme ve `Trust` tek-çeyrek düşüşünü sönümle.
4. **[P1 — E4 / E1]** `js/math_engine.js`: `fiscalDiscipline` skorlamasını sabit EM Borç/GSYH tavanından çıkarıp gelişmiş/rezerv ülkeler (`US, IT, DE, FR, GB, JP`) için `r - g` ve faiz-harcama/GSYH çıpasına bağla.
5. **[P1 — E8.term_erosion & E6]** Term-2 (Q16) kümülatif ceza eşiklerini dönem uzunluğuna göre normalize et; `custom_unequal_em` sosyal stres/mali koordinasyon dengesini düzelt ve `mediocre_student` alt-uç ceza tabanını yumuşatarak `0.0` doygunluğunu kaldır.
6. **[P2 — A3 DOM Hijyeni & E2 Faz 5]** `js/final_report_module.js:381` içinde `#report-second-mandate-box` gizlenirken `innerHTML = ''` temizliği yap; `custom_hyper_em` Q1 başlangıç rezervini oynanabilir marja çek ve Faz 5 `defaultRate → Bank NPL` (`r=+0.1166`) tavan/doygunluğunu doğrula.
