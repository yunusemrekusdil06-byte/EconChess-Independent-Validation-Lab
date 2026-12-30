# EconChess v1.8.0 — Faz 3 Bağımsız Ampirik Denetim Raporu (Yapısal Arketip 1–5: tip1–tip5)

**Denetim Tarihi:** 30 Aralık 2026  
**Kapsam:** 5 Yapısal Arketip (`tip1, tip2, tip3, tip4, tip5`) × 3 Deterministik Oyuncu Personası = **15 Gerçek Başsız Chrome CDP DOM Simülasyonu** (`126` çeyrek, `403` DOM tıklaması, `3.024` DOM kaydırıcı olayı, `0` uygulama içi JS/konsol hatası; canlı varsayılanlar: `PE = OFF`, `AutoShock = OFF`).

---

## 1. 15 Simülasyonluk CEO Kanıt Tablosu

| Arketip | Persona | Çeyrek | T1 Puan | Final Puan (Not) | 2. Dönem (Kilit/Giriş) | Çöküş Kodu | TÜFE (%) 0→Son | Mutfak Son (%) | GSYH (%) | İşsizlik (%) | CDS (bp) | CAR / NPL (%) | Güven / Kred. |
|---|---|---:|---:|---:|---|---|---:|---:|---:|---:|---:|---:|---:|
| **tip1** | `saboteur` | Q4 | — | **0,0 (F)** | Hayır / Hayır | `SOVEREIGN_DEFAULT` | 8,5 → 32,51 | 42,2 | +6,74 | 1,80 | 1843 | 13,33 / 9,21 | 22 / 25 |
| **tip1** | `mediocre_student` | Q8 | 89,0 | **89,0 (A)** | **Evet** / Hayır | Yok | 8,5 → 2,19 | 1,5 | +1,93 | 7,16 | 46 | 16,11 / 4,18 | 98 / 98 |
| **tip1** | `chief_economist` | Q16 | 89,1 | **92,0 (A+)** | **Evet** / **Evet** | Yok | 8,5 → 3,02 | 3,1 | +3,86 | 5,05 | 33 | 17,01 / 1,82 | 98 / 82 |
| **tip2** | `saboteur` | Q2 | — | **0,0 (F)** | Hayır / Hayır | `RESERVE_EXHAUSTION` | 45,0 → 63,55 | 80,6 | +4,52 | 6,61 | 2200 | 8,35 / 13,12 | 18 / 25 |
| **tip2** | `mediocre_student` | Q6 | — | **0,0 (F)** | Hayır / Hayır | `BANKING_COLLAPSE` | 45,0 → 40,22 | 48,8 | -3,30 | 19,14 | 854 | 6,00 / 16,77 | 8 / 22 |
| **tip2** | `chief_economist` | Q6 | — | **0,0 (F)** | Hayır / Hayır | `BANKING_COLLAPSE` | 45,0 → 23,49 | 29,0 | -1,81 | 16,07 | 494 | 6,00 / 16,87 | 22 / 25 |
| **tip3** | `saboteur` | Q3 | — | **0,0 (F)** | Hayır / Hayır | `SOVEREIGN_DEFAULT` | 6,2 → 25,83 | 38,0 | +4,85 | 5,35 | 1965 | 9,28 / 13,02 | 22 / 25 |
| **tip3** | `mediocre_student` | Q8 | 81,8 | **81,8 (A)** | **Evet** / Hayır | Yok | 6,2 → 4,32 | 5,5 | +2,08 | 8,11 | 298 | 13,18 / 7,31 | 80 / 84 |
| **tip3** | `chief_economist` | Q16 | 80,7 | **77,7 (B)** | **Evet** / **Evet** | Yok | 6,2 → 4,29 | 2,5 | +1,74 | 8,47 | 243 | 13,11 / 6,51 | 58 / 40 |
| **tip4** | `saboteur` | Q5 | — | **0,9 (F)** | Hayır / Hayır | `SOVEREIGN_DEFAULT` | 14,0 → 43,83 | 56,1 | +3,62 | 2,78 | 1783 | 12,20 / 12,84 | 6 / 24 |
| **tip4** | `mediocre_student` | Q8 | 86,9 | **86,9 (A)** | **Evet** / Hayır | Yok | 14,0 → 2,76 | 3,3 | +1,89 | 6,69 | 81 | 17,46 / 5,25 | 76 / 80 |
| **tip4** | `chief_economist` | Q16 | 86,1 | **89,0 (A)** | **Evet** / **Evet** | Yok | 14,0 → 1,41 | 0,8 | +3,74 | 3,91 | 51 | 18,45 / 2,63 | 70 / 52 |
| **tip5** | `saboteur` | Q4 | — | **0,0 (F)** | Hayır / Hayır | `SOVEREIGN_DEFAULT` | 9,0 → 32,47 | 42,0 | +6,22 | 1,80 | 1635 | 13,61 / 8,39 | 22 / 25 |
| **tip5** | `mediocre_student` | Q8 | 89,3 | **89,3 (A)** | **Evet** / Hayır | Yok | 9,0 → 2,83 | 2,1 | +2,10 | 6,96 | 50 | 15,57 / 4,70 | 92 / 92 |
| **tip5** | `chief_economist` | Q16 | 89,3 | **93,4 (A+)** | **Evet** / **Evet** | Yok | 9,0 → 3,14 | 3,2 | +4,11 | 4,59 | 36 | 16,59 / 1,94 | 98 / 80 |

---

## 2. 2. Dönem Erişilebilirlik / Tavan Analizi ve E8 Anomalileri

- **2. Dönem Erişimi (`4/5` Açık):** `tip1` (`92,0 A+`), `tip3` (`77,7 B`), `tip4` (`89,0 A`) ve `tip5` (`93,4 A+`) senaryolarında hem `chief_economist` hem de `mediocre_student` 2. dönem kilidini açtı (`tip1`, `tip4`, `tip5`'te `chief_economist` 2. dönemde skorunu yükselterek `A+` bandına ulaştı).
- **`tip2` Kaçınılmaz Bankacılık Çöküşü (`BANKING_COLLAPSE` — 3/3 Persona `0,0 F`):** Başlangıç enflasyonu `%45` olan `tip2`'de `chief_economist` enflasyonu neredeyse yarıya (`%23,49`) ve CDS'i `494 bp`'ye indirmesine rağmen yüksek reel faizin NPL'i `%16,87`'ye çıkarıp CAR'ı `%6,0`'a düşürmesiyle Q6'da `BANKING_COLLAPSE` yaşadı (`0,0 F`) ve `saboteur` (`0,0 F`) ile aynı skora düştü. Motorun bankacılık yeniden sermayelendirme / geçici düzenleyici esneklik aracı olmadan aşırı enflasyonist ülkede ortodoks dezenflasyon koridoru tıkanmaktadır.
- **`E8-1 (rank_inversion)` & `E8-2 (term_erosion)` — `tip3`:** `tip3 mediocre_student` Q8'de `81,8 (A)` alırken, `tip3 chief_economist` daha düşük CDS (`243` vs `298`), daha düşük NPL (`%6,51` vs `%7,31`) ve daha düşük Mutfak enflasyonuna (`%2,5` vs `%5,5`) rağmen Q16'da `80,7 → 77,7 (B)` (`-3,0` puan) eriyerek geride kaldı.
- **`E8-3 (collapse_leakage)` — `tip4/saboteur`:** Q5'te `SOVEREIGN_DEFAULT` (`CDS 1783 bp`, `π=%43,83`) ile çöken sabotajcı `0,0` yerine **`0,9` puan** sızdırdı.

---

## 3. Ekonometrik Regresyonlar ve Persona Fark Testleri

- **Persona Ortalamaları:** `saboteur = 0,18` (`SS=0,40`) < `mediocre_student = 69,40` (`SS=38,93`) < `chief_economist = 70,42` (`SS=39,84`).
- **ANOVA:** $F = 7,8385, \; p = 0,00664$. **Welch $t$ (`chief` vs `mediocre`):** $\Delta = +1,02$ puan ($t = 0,0410, \; p = 0,9683$ — ayrışma yok!).

| Ampirik Kanal (OLS / Pearson) | $n$ | Pearson $r$ | $R^2$ | Eğim ($\beta$) | $p$-değeri |
|---|---:|---:|---:|---:|---:|
| Güven Endeksi → Final Puan | 15 | **+0,9626** | 0,9266 | +1,1982 | $9,51 \times 10^{-9}$ |
| Kredibilite → Final Puan | 15 | **+0,9019** | 0,8134 | +1,3549 | $4,32 \times 10^{-6}$ |
| Beklenti Enflasyonu ($\pi^e$) → TÜFE ($\pi$) | 126 | **+0,9818** | 0,9639 | +1,0816 | $2,77 \times 10^{-91}$ |
| $\Delta \pi^e \rightarrow \Delta \pi$ (Beklenti Aktarımı) | 111 | **+0,9877** | 0,9756 | +1,0671 | $1,03 \times 10^{-89}$ |
| Banka NPL → Banka CAR (SFC) | 126 | **-0,9241** | 0,8540 | -0,8251 | $1,20 \times 10^{-53}$ |
| Güven → HANK 1000 Tüketim Endeksi | 126 | **+0,8619** | 0,7428 | +0,0029 | $2,24 \times 10^{-38}$ |
| HANK 1000 Temerrüt (%) → Banka NPL | 126 | **+0,6722** | 0,4519 | +0,1286 | $6,80 \times 10^{-18}$ |
| HANK 1000 Stres → Reel GSYH | 126 | **-0,4131** | 0,1707 | -0,0518 | $1,53 \times 10^{-6}$ |
| Mutfak − TÜFE Makası (Güven $< 55$ vs $\ge 55$) | 26 / 100 | **+7,80** vs **+0,37** | — | Maks: **+17,05** | Kriz stokçuluğu güçlü |

---

## 4. Alfa (5/5), Beta (5/5) ve İktisadi Gerçeklik (E1–E8) Karnesi

- **Alfa:** `ALFA PASS` (A1=23, A2=57, A3=120, A4=579, A5=15; `0` hata).
- **Beta:** `BETA CERTIFIED_PASS` (5/5).
- **E1–E8 Karnesi:** E1 `PASS`, E2 `PASS` (tüm HANK kanalları doğru işaretli ve anlamlı), E3 `PASS` (`0` zombi CAR, $r=-0,9241$), E4 `PASS`, E5 `PASS`, **E6 `FAIL`** (`tip2` 3/3 çöküş + `tip3` tersinme), E7 `PASS` (`0` tavan duyarsızlığı, `0` R4 ihlali), **E8 `FAIL`** (`rank_inversion`: `tip3` + `tip2`; `term_erosion`: `tip3` `-3,0`; `collapse_leakage`: `tip4/saboteur` `+0,9`).
