# EconChess v1.8.0 — Faz 4 Bağımsız Ampirik Denetim Raporu (tip6 + 4 Tarihsel Kriz)

**Denetim Tarihi:** 30 Aralık 2026  
**Kapsam:** `tip6` + 4 Tarihsel Kriz (`hist_2001, hist_1970s, hist_2008, hist_2022`) × 3 Deterministik Oyuncu Personası = **15 Gerçek Başsız Chrome CDP DOM Simülasyonu** (`83` çeyrek, `317` DOM tıklaması, `1.992` DOM kaydırıcı olayı, `0` uygulama içi JS/konsol hatası; canlı varsayılanlar: `PE = OFF`, `AutoShock = OFF`).

---

## 1. 15 Simülasyonluk CEO Kanıt Tablosu

| Senaryo | Persona | Çeyrek | T1 Puan | Final Puan (Not) | 2. Dönem (Kilit/Giriş) | Çöküş Kodu | TÜFE (%) 0→Son | Mutfak Son (%) | GSYH (%) | İşsizlik (%) | CDS (bp) | CAR / NPL (%) | Güven / Kred. |
|---|---|---:|---:|---:|---|---|---:|---:|---:|---:|---:|---:|---:|
| **tip6** | `saboteur` | Q4 | — | **0,0 (F)** | Hayır / Hayır | `SOVEREIGN_DEFAULT` | 0,2 → 15,00 | 26,3 | +4,52 | 1,80 | 1844 | 11,63 / 12,64 | 22 / 25 |
| **tip6** | `mediocre_student` | Q8 | 49,5 | **49,5 (D)** | Hayır / Hayır | Yok | 0,2 → 12,91 | 13,8 | +2,56 | 3,78 | 447 | 19,45 / 1,46 | 44 / 62 |
| **tip6** | `chief_economist` | Q16 | 80,8 | **82,7 (A)** | **Evet** / **Evet** | Yok | 0,2 → 2,31 | 2,4 | +2,04 | 5,53 | 266 | 20,15 / 2,02 | 98 / 90 |
| **hist_2001** | `saboteur` | Q1 | — | **0,0 (F)** | Hayır / Hayır | `RESERVE_EXHAUSTION` | 54,4 → 64,76 | 81,8 | +2,28 | 9,64 | 1863 | 6,00 / 19,08 | 14 / 14 |
| **hist_2001** | `mediocre_student` | Q1 | — | **7,6 (F)** | Hayır / Hayır | `BANKING_COLLAPSE` | 54,4 → 51,67 | 58,3 | +0,32 | 11,48 | 839 | 7,40 / 16,67 | 22 / 25 |
| **hist_2001** | `chief_economist` | Q1 | — | **0,0 (F)** | Hayır / Hayır | `BANKING_COLLAPSE` | 54,4 → 51,06 | 57,3 | -0,15 | 11,68 | 763 | 7,34 / 16,75 | 22 / 25 |
| **hist_1970s** | `saboteur` | Q3 | — | **0,0 (F)** | Hayır / Hayır | `RESERVE_EXHAUSTION` | 13,5 → 35,77 | 51,6 | +4,12 | 5,01 | 2200 | 9,87 / 11,34 | 18 / 25 |
| **hist_1970s** | `mediocre_student` | Q8 | 54,5 | **54,5 (D)** | Hayır / Hayır | Yok | 13,5 → 7,68 | 9,9 | +1,91 | 8,66 | 262 | 14,68 / 4,73 | 62 / 72 |
| **hist_1970s** | `chief_economist` | Q8 | 55,1 | **55,1 (C)** | Hayır / Hayır | Yok | 13,5 → 4,99 | 7,0 | +2,02 | 9,88 | 245 | 14,64 / 4,84 | 66 / 48 |
| **hist_2008** | `saboteur` | Q2 | — | **0,0 (F)** | Hayır / Hayır | `RESERVE_EXHAUSTION` | 1,4 → 5,93 | 15,8 | +4,03 | 6,64 | 1329 | 6,41 / 14,35 | 22 / 25 |
| **hist_2008** | `mediocre_student` | Q5 | — | **5,5 (F)** | Hayır / Hayır | `RESERVE_EXHAUSTION` | 1,4 → 7,08 | 10,8 | +4,22 | 6,56 | 725 | 9,98 / 8,33 | 22 / 25 |
| **hist_2008** | `chief_economist` | Q8 | 58,0 | **58,0 (C)** | Hayır / Hayır | Yok | 1,4 → 1,53 | 0,6 | +2,55 | 8,45 | 368 | 9,06 / 8,08 | 88 / 70 |
| **hist_2022** | `saboteur` | Q2 | — | **0,0 (F)** | Hayır / Hayır | `SOVEREIGN_DEFAULT` | 11,2 → 28,12 | 42,0 | +5,75 | 1,80 | 1614 | 14,05 / 6,19 | 22 / 25 |
| **hist_2022** | `mediocre_student` | Q8 | 0,0 | **0,0 (F)** | Hayır / Hayır | Yok | 11,2 → 19,45 | 27,0 | -1,80 | 13,27 | 637 | 15,25 / 5,91 | 5 / 10 |
| **hist_2022** | `chief_economist` | Q8 | 58,0 | **58,0 (C)** | Hayır / Hayır | Yok | 11,2 → 4,42 | 4,6 | +1,94 | 7,59 | 284 | 15,88 / 4,15 | 88 / 72 |

---

## 2. Faz 4'te Yakalanan 4 Ağır Yapısal Kusur

1. **KRİTİK BUG #1 — `E1 (Rezerv Para Rejimi) FAIL` (`hist_2008` ve `hist_1970s`):**
   - `hist_2008` (2008 ABD / Küresel Finans Krizi) senaryosunda hem `saboteur` (Q2) hem `mediocre_student` (Q5) **`RESERVE_EXHAUSTION`** (döviz rezervi bitmesi!) ile çöktü. Benzer şekilde `hist_1970s` ABD stagflasyon senaryosunda da `saboteur` Q3'te `RESERVE_EXHAUSTION` aldı.
   - **Kök Neden:** R1 reformu yalnızca G20 kodlarını (`US, DE, FR, IT, GB, JP`) muaf tutmuş, ABD doları rezerv rejimi olan tarihsel senaryoları (`hist_2008`, `hist_1970s`) muafiyet listesine eklemeyi unutmuştur.
2. **KRİTİK BUG #2 — `hist_2001` Q1 Anında Ölüm Tuzağı (`3/3` Persona İlk Çeyrekte Çöktü):**
   - `hist_2001` başlangıç CAR/NPL değerleri R2'nin `(CAR < 8.0 && NPL >= 15.0)` çöküş eşiğine o kadar bitişiktir ki `chief_economist` dahi daha **1. çeyrekte** `BANKING_COLLAPSE` (`CAR %7,34 / NPL %16,75`, puan `0,0 F`) yaşayıp oyun dışı kalmaktadır. Üstelik Q1'de çöken `mediocre_student` `7,6` puan sızdırarak `chief_economist`'i (`0,0`) geçmiştir (`rank_inversion` + `collapse_leakage`).
3. **KRİTİK BUG #3 — Tarihsel Krizlerde `0/4` 2. Dönem Erişimi ve Gizli `58,0` Tavan Kilidi:**
   - 4 tarihsel krizin **hiçbirinde** `chief_economist` 2. dönemi açamadı: `hist_2001 (0,0)`, `hist_1970s (55,1)`, **`hist_2008 (58,0)`**, **`hist_2022 (58,0)`**. Hem `hist_2008` (`π=%1,53, GSYH=%2,55, Güven=88`) hem `hist_2022` (`π=%11,2→%4,42, GSYH=%1,94, CAR=%15,88, Güven=88`) koşularının birebir **`58,0`** noktasında kilitlenmesi, 60 puanlık 2. dönem kapısının hemen altında gizli bir sabit ceza tavanı (muhtemelen `58,0` cap) çalıştığını kanıtlamaktadır.
4. **KRİTİK BUG #4 — `E8-3 (collapse_leakage)`:** `hist_2001/mediocre_student` (Q1 `BANKING_COLLAPSE`, **`7,6`** puan) ve `hist_2008/mediocre_student` (Q5 `RESERVE_EXHAUSTION`, **`5,5`** puan) çöküş halinde `0,0`'a kilitlenmedi.

---

## 3. Ekonometrik Regresyonlar, Alfa (5/5), Beta (5/5) ve E1–E8 Özeti

- **Persona Ortalamaları:** `saboteur = 0,00` < `mediocre_student = 23,42` < `chief_economist = 50,76` (ANOVA $F = 5,9702, \; p = 0,01586$; `chief` vs `mediocre` $\Delta = +27,34, \; p = 0,1683$).
- **Regresyonlar ($n=83$ çeyrek):** $r(\text{Güven},\text{Skor})=+0,9537$, $r(\text{Kredibilite},\text{Skor})=+0,9645$, $r(\Delta\pi^e,\Delta\pi)=+0,9588$ ($\beta=+1,1533$), $r(\text{NPL},\text{CAR})=-0,9058$, $r(\text{Güven},C)=+0,8520$, $r(\text{Temerrüt},\text{NPL})=+0,4897$, $r(\text{Stres},\text{GSYH})=-0,2612$ ($p=0,0171$). Mutfak−TÜFE makası düşük güvende `+6,33` puan vs yüksek güvende `+0,35` puan (maks `+17,04`).
- **Alfa:** `ALFA PASS` (5/5; `0` hata). **Beta:** `BETA CERTIFIED_PASS` (5/5).
- **E1–E8:** **E1 `FAIL`** (`hist_2008` 2× `RESERVE_EXHAUSTION` + `hist_1970s`), E2 `PASS`, E3 `PASS`, E4 `PASS`, E5 `PASS`, **E6 `FAIL`** (`hist_2001` 3/3 Q1 çöküş + `mediocre > chief`), E7 `PASS`, **E8 `FAIL`** (`rank_inversion`, `collapse_leakage`: `7,6` ve `5,5`, `58,0` gizli tavan kilidi).
