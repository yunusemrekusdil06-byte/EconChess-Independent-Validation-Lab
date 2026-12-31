# Blok 2 — Alt-Ajan 2: İktisadi Gerçeklik & HANK Denetmeni Raporu (`E1–E8`)

- **Denetçi:** Yerleşik Paralel Alt-Ajan 2 (`İktisadi Gerçeklik & HANK Denetmeni`)
- **Nihai Oy:** **`REJECT`** (`3/8 PASS`: E2, E3, E5 | `1/8 PARTIAL_FAIL`: E4 | `4/8 FAIL`: E1, E6, E7, E8)

### 1. E1–E8 Kapı Bazlı Ampirik Karar Tablosu

| Kapı | Karar (v1.8.1) | v1.8.0 → v1.8.1 Delta | Ampirik Kanıt (`n=75` / 469 çeyrek, %95 GA, `R²`) | İktisadi / Kalibrasyon Kök Nedeni |
| :--- | :---: | :--- | :--- | :--- |
| **E1: Küresel Rezerv Para Rejimi** | **`FAIL`** | `FAIL → FAIL` (terminal çöküş `3 → 0`) | Rezerv ihraççılarda terminal `RESERVE_EXHAUSTION = 0`. Ancak `computeScorecard` muafiyeti yok: `US \| chief` (`raw=76.3 → 54.3 D`), `hist_2008 \| chief` (`raw=80.6 → 58.6 C`) `-22 RESERVE_DEPLETION` ile Term-2 kilitli; `hist_1970s/2008/2022` **9/9** koşusu `-22` ceza aldı. | `stepMacro` muafiyet eklemiş, `math_engine.js` `computeScorecard` devralmamış. |
| **E2: HANK 1000-Hanehalkı Geri Besleme** | **`PASS`** *(uyarıyla)* | `FAIL → PASS` (`Δr = -0.4435`) | `r(avgStress, GDP) = -0.8003` (`[-0.8394, -0.7525]`, `p=8.62e-106`, `R²=0.6405`; Faz 2 `-0.8257`, v1.8.0 `+0.5352` YANLIŞ İŞARET). `r(defaultRate, NPL) = +0.6068` (`[+0.5073, +0.6892]`). | Güçlü doğru-işaret aktarım. **Uyarı:** Faz 5 `defaultRate → NPL` zayıf (`r=+0.1166`, `p=0.303`). |
| **E3: Bankacılık SFC Bilanço** | **`PASS`** | `PASS → PASS` | `r(NPL, CAR) = -0.8167` (`[-0.8525, -0.7709]`, `p=1.35e-113`, `R²=0.6670`), `0` zombi `CAR`. | Stok-akım tutarlı. |
| **E4: Ülke-Özgü Yapısal Çıpalar** | **`PARTIAL_FAIL`** | `PASS → PARTIAL_FAIL` | `r(ExpectedPi, Pi) = +0.9793` (`[+0.9735, +0.9836]`). Ancak `US` ve `IT` `fiscalDiscipline = 0/100`. | Gelişmiş/rezerv ihraççılarına EM tipi sabit Borç/GSYH tavanı uygulanıyor. |
| **E5: Davranışsal Mutfak-TÜFE** | **`PASS`** | `PASS → PASS` | `Kitchen CPI − Official CPI = +2.24 pp` (Faz 1 `+1.34`, Faz 2 `+2.08`, Faz 3 `+4.01`, Faz 5 `+3.22`). `r(Trust, HANK Cons) = +0.7546`. | Davranışsal iktisatla tutarlı. |
| **E6: İktisadi Teşvik Monotonluğu** | **`FAIL`** | `FAIL → FAIL` (`%32.0 → %8.0`) | `Chief=55.04 > Mediocre=22.14 > Saboteur=0.00` (`ANOVA F=37.98, p=5.47e-12`). Ancak **2/25 (`%8.0`, GA `[0.0%, 20.0%]`)** terslenme: `tip1` (`82.8 > 81.1`; Q16 `83.9 vs 9.2`) ve `custom_unequal_em` (`84.7 > 52.8`, `+31.9`). | Yüksek eşitsizlikli EM ve `tip1` dezenflasyon patikalarında `chief` stratejisi geride kalıyor. |
| **E7: Güven Tavanı & Sözlü Yönlendirme** | **`FAIL`** | `FAIL → FAIL` (tavan çözüldü, yeni `guidanceBreach`) | `trust_ceiling_blindness = 0/75` (çözüldü). `r(Trust, Final Score) = +0.8655`. **Yeni E7 hatası:** `tip1 \| chief` dezenflasyonda Taylor faiz indirimi yaparken `hawkish` yönlendirme nedeniyle `guidanceBreach` → `Trust: 58 → 5`, `U=19.05%`, `GDPg=-4.22%`, Q16 **`9.2 (F)`**. | Durum-bağımsız sözlü yönlendirme cezası rasyonel dezenflasyon indirimini güven ihanetine çeviriyor. |
| **E8: 4 Skorlama Anomali Dedektörü** | **`FAIL`** | `FAIL → FAIL` (`collapse_leakage: 10 → 0`) | `collapse_leakage=0` (PASS); **`rank_inversion=2`** (FAIL), **`term_erosion=4`** (`-71.9, -9.3, -10.0, -14.6`, FAIL), **`false_cap_lockout=2`** (`US\|chief`, `hist_2008\|chief`, FAIL); `zero_survival=1/25` (`custom_hyper_em`); Faz 1 `mediocre` `7/10` sıfır doygunluğu. | 3/4 aktif E8 dedektörü kırmızı veriyor. |

### 2. Öncelikli Cerrahi Düzeltme Listesi
1. **[P0 — E1/E8]** `computeScorecard` içine `if (!isReserveCurrency)` koruması ekleyip rezerv ihraççılarını `RESERVE_DEPLETION (-22)` cezasından muaf tut.
2. **[P0 — E7/E8]** `guidanceBreach` kuralını durum-bağımlı (Taylor-uyumlu) yap; dezenflasyon sürecindeki kademeli faiz indirimini şahin yönlendirme ihlali sayma.
3. **[P1 — E4/E1]** `fiscalDiscipline` skorlamasını gelişmiş/rezerv ülkeler için `r - g` ve faiz-harcama/GSYH temelli çıpalara geçir.
4. **[P1 — E8]** Term-2 (Q16) kümülatif ceza eşiklerini ufuk uzunluğuna göre normalize et.
5. **[P2 — E6/E2]** `custom_unequal_em` strateji/HANK sosyal stres dengesini ve Faz 5 `defaultRate → NPL` tavanını kalibre et; `mediocre_student` alt uç ceza tabanını yumuşat.
