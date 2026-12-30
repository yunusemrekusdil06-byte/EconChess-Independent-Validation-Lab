# EconChess v1.8.0 — Faz 1 Bağımsız Ampirik Denetim Raporu (G20 İlk 5: TR, US, DE, GB, JP)

**Denetim Tarihi:** 30 Aralık 2026  
**Kapsam:** 5 Güncel G20 Ekonomisi (`TR, US, DE, GB, JP`) × 3 Deterministik Oyuncu Personası (`saboteur`, `mediocre_student`, `chief_economist`) = **15 Gerçek Başsız Chrome CDP DOM Simülasyonu** (`119` yürütülen çeyrek, `384` gerçek DOM tıklaması, `2.856` gerçek DOM kaydırıcı olayı, `0` uygulama içi JS/konsol hatası).  
**Sabit Canlı Varsayılanlar:** `#toggle-political-economy = OFF`, `#toggle-setup-auto-shock = OFF`, `#toggle-instant-mode = ON`.

---

## 1. Yürütme Özeti ve 15 Simülasyonluk CEO Kanıt Tablosu

| Ülke | Persona | Bitiş Ç. | 1. Dönem Puan | Final Puan (Not) | 2. Dönem (Kilit/Giriş) | Çöküş Kodu | TÜFE (%) 0→Son | Mutfak Son (%) | GSYH Son (%) | İşsizlik Son (%) | CDS Son (bp) | CAR / NPL Son (%) | Güven / Kred. |
|---|---|---:|---:|---:|---|---|---:|---:|---:|---:|---:|---:|---:|
| **TR** | `saboteur` | Q3 | — | **1,0 (F)** | Hayır / Hayır | `SOVEREIGN_DEFAULT` | 30,08 → 48,59 | 63,4 | +6,15 | 2,93 | 1916 | 14,73 / 8,47 | 22 / 25 |
| **TR** | `mediocre_student` | Q8 | — | **0,0 (F)** | Hayır / Hayır | `BANKING_COLLAPSE` | 30,08 → 0,60 | 5,2 | -1,45 | 16,78 | 185 | 6,00 / 16,92 | 22 / 25 |
| **TR** | `chief_economist` | Q8 | 49,4 | **49,4 (D)** | Hayır / Hayır | Yok | 30,08 → 0,68 | 2,2 | -1,25 | 17,86 | 192 | 9,77 / 12,32 | 90 / 74 |
| **US** | `saboteur` | Q3 | — | **0,0 (F)** | Hayır / Hayır | `SOVEREIGN_DEFAULT` | 3,70 → 22,79 | 35,4 | +6,37 | 1,80 | 1962 | 13,43 / 6,90 | 22 / 25 |
| **US** | `mediocre_student` | Q8 | 58,0 | **58,0 (C)** | Hayır / Hayır | Yok | 3,70 → 4,00 | 3,1 | +2,82 | 4,48 | 269 | 16,52 / 1,36 | 98 / 98 |
| **US** | `chief_economist` | Q8 | 56,2 | **56,2 (C)** | Hayır / Hayır | Yok | 3,70 → 3,48 | 2,6 | +2,19 | 6,55 | 185 | 16,51 / 1,49 | 98 / 98 |
| **DE** | `saboteur` | Q6 | — | **3,7 (F)** | Hayır / Hayır | `SOVEREIGN_DEFAULT` | 2,60 → 25,55 | 33,0 | +7,41 | 1,80 | 1794 | 9,36 / 14,92 | 22 / 25 |
| **DE** | `mediocre_student` | Q8 | 85,7 | **85,7 (A)** | **Evet** / Hayır | Yok | 2,60 → 8,53 | 8,6 | +3,91 | 5,01 | 212 | 19,11 / 0,60 | 98 / 98 |
| **DE** | `chief_economist` | Q16 | 87,1 | **68,0 (C)** | **Evet** / **Evet** | Yok | 2,60 → 3,38 | 3,2 | +3,94 | 4,81 | 67 | 19,70 / 0,60 | 98 / 98 |
| **GB** | `saboteur` | Q4 | — | **0,0 (F)** | Hayır / Hayır | `SOVEREIGN_DEFAULT` | 3,60 → 27,35 | 39,5 | +7,07 | 1,80 | 1983 | 13,74 / 8,92 | 22 / 25 |
| **GB** | `mediocre_student` | Q8 | 74,0 | **74,0 (B)** | **Evet** / Hayır | Yok | 3,60 → 5,27 | 6,5 | +3,49 | 4,24 | 281 | 18,00 / 0,90 | 98 / 98 |
| **GB** | `chief_economist` | Q16 | 74,0 | **73,4 (B)** | **Evet** / **Evet** | Yok | 3,60 → 2,77 | 1,5 | +3,46 | 5,23 | 99 | 18,70 / 0,60 | 98 / 98 |
| **JP** | `saboteur` | Q2 | — | **16,4 (F)** | Hayır / Hayır | `SOVEREIGN_DEFAULT` | 2,50 → 7,42 | 19,7 | +2,55 | 1,80 | 881 | 14,84 / 6,17 | 22 / 25 |
| **JP** | `mediocre_student` | Q5 | — | **22,7 (F)** | Hayır / Hayır | `SOVEREIGN_DEFAULT` | 2,50 → 13,14 | 14,2 | +2,69 | 2,73 | 548 | 17,63 / 1,04 | 22 / 25 |
| **JP** | `chief_economist` | Q16 | 66,4 | **64,6 (C)** | **Evet** / **Evet** | Yok | 2,50 → 3,00 | 1,2 | +1,52 | 5,35 | 344 | 19,38 / 1,84 | 98 / 98 |

---

## 2. 2. Dönem Erişilebilirlik / Tavan Analizi (Kritik Bulgular)

1. **`chief_economist` (100 Puan Avcısı) 2. Dönem Erişimi (3/5 Ülke):**
   - `DE` (`T1 = 87,1`), `GB` (`T1 = 74,0`) ve `JP` (`T1 = 66,4`) senaryolarında 2. dönem kilidini açıp 16 çeyreğin tamamını tamamladı.
   - **Kritik Kilitlenme — Türkiye (`TR`):** Enflasyonu `%30,08 → %0,68`'e düşürmesine, CDS'i `284 → 192 bp`'ye indirmesine, güveni `66 → 90`'a çıkarmasına ve hiç çökmemesine rağmen yalnızca **`49,4 (D)`** alabildi ve **2. döneme kilitlendi**. Kök neden: Hızlı dezenflasyon sırasında işsizliğin `%17,86`'ya, NPL'in `%12,32`'ye çıkması ve GSYH'nin `-%1,25` daralmasının 1. dönem puanını `< 60` barajının altında bırakmasıdır.
   - **Kritik Kilitlenme — ABD (`US`):** Enflasyon `%3,48`, GSYH `%2,19`, CDS `185 bp`, CAR `%16,51`, NPL `%1,49`, Güven `98/100` gibi son derece istikrarlı bir makro görünüme rağmen yalnızca **`56,2 (C)`** alabildi ve **2. döneme geçemedi** (hatta `US mediocre_student`'ın `58,0` puanının dahi gerisinde kaldı).
2. **2. Dönem Skor Aşınması Anomalisi (Term-2 Penalty Bug):**
   - 2. döneme giren **tüm 3 ülkede de** (`DE: 87,1 → 68,0 [-19,1 puan]`, `GB: 74,0 → 73,4 [-0,6 puan]`, `JP: 66,4 → 64,6 [-1,8 puan]`) 16 çeyrek boyunca disiplinli politika yürüten Baş Ekonomist, 8. çeyrekte duran 1. dönem skorunun **altına düştü**.
   - Özellikle Almanya'da (`DE`) `chief_economist`, 16. çeyreği `%3,38` enflasyon, `%3,94` büyüme, `67 bp` CDS ve `98/100` güvenle kapatmasına rağmen **`68,0 (C)`** alırken; 8. çeyrekte enflasyonu **`%8,53`'e patlatan** `DE mediocre_student` **`85,7 (A)`** alarak `+17,7` puan önde bitirdi. Bu bulgu, 2. dönem stratejik öncelik (`price_stability`) ihlal cezalarının aşırı asimetrik olduğunu ve 2. döneme girmenin oyuncuyu net olarak cezalandırabildiğini göstermektedir.
3. **`mediocre_student` 2. Dönem Kilidi (2/5 Ülke Açıldı):**
   - `DE` (`85,7`, enflasyon `%8,53` iken!) ve `GB` (`74,0`, enflasyon `%5,27`, CDS `281 bp` iken!) senaryolarında 2. dönem kilidi açıldı (persona kuralı gereği giriş yapılmadı). `TR` (`0,0`, Q8 `BANKING_COLLAPSE`), `US` (`58,0`) ve `JP` (`22,7`, Q5 `SOVEREIGN_DEFAULT`) senaryolarında kilit açılmadı.

---

## 3. Ekonometrik Regresyonlar ve Persona Fark Testleri

- **Persona Ortalamaları:** `saboteur = 4,22` (`SS = 7,01`) < `mediocre_student = 48,08` (`SS = 35,72`) < `chief_economist = 62,32` (`SS = 9,50`).
- **Tek Yönlü ANOVA:** $F = 9,6518, \; p = 0,00317$ (anlamlı ayrışma).
- **Welch $t$-Testleri:**
  - `chief_economist` vs `saboteur`: fark $= +58,10$ puan ($t = 10,9876, \; p = 8,21 \times 10^{-6}$ — son derece anlamlı).
  - `mediocre_student` vs `saboteur`: fark $= +43,86$ puan ($t = 2,6852, \; p = 0,0509$).
  - `chief_economist` vs `mediocre_student`: fark $= +14,24$ puan ($t = 0,8582, \; p = 0,4335$ — `DE` ve `US` tersinmeleri nedeniyle istatistiksel olarak anlamlı ayrışma **yok**!).

| Ampirik Kanal (OLS / Pearson) | Gözlem ($n$) | Pearson $r$ | $R^2$ | Eğim ($\beta$) | $p$-değeri |
|---|---:|---:|---:|---:|---:|
| Güven Endeksi → Final Karne Puanı (Koşu Düzeyi) | 15 | **+0,9555** | 0,9130 | +0,8030 | $2,89 \times 10^{-8}$ |
| Kredibilite → Final Karne Puanı (Koşu Düzeyi) | 15 | **+0,9604** | 0,9224 | +0,8542 | $1,36 \times 10^{-8}$ |
| Beklenti Enflasyonu ($\pi^e$) → Gerçekleşen TÜFE ($\pi$) | 119 | **+0,9612** | 0,9240 | +1,1571 | $2,59 \times 10^{-67}$ |
| $\Delta \pi^e \rightarrow \Delta \pi$ (Beklenti Aktarımı) | 104 | **+0,9759** | 0,9523 | +1,1232 | $3,25 \times 10^{-69}$ |
| Banka NPL → Banka CAR (SFC Bilanço Bağı) | 119 | **-0,8957** | 0,8022 | -0,5908 | $5,52 \times 10^{-43}$ |
| Güven Endeksi → HANK 1000 Tüketim Endeksi | 119 | **+0,6173** | 0,3811 | +0,0021 | $7,62 \times 10^{-14}$ |
| HANK 1000 Temerrüt (%) → Banka NPL (%) | 119 | **+0,5938** | 0,3526 | +0,1602 | $1,09 \times 10^{-12}$ |
| HANK 1000 Ortalama Stres → Reel GSYH Büyümesi | 119 | **-0,2496** | 0,0623 | -0,0461 | $6,19 \times 10^{-3}$ |
| Mutfak Enflasyonu − TÜFE Makası | 119 | Ort: **+1,44 puan** | — | Maks: **+14,81 puan** | Min: `-2,50 puan` |

---

## 4. Alfa (A1–A5), Beta (B0–B4) ve İktisadi Gerçeklik (E1–E7) Denetim Karneleri

- **Alfa Denetimi:** `ALFA PASS` (5/5 kapı: A1=23, A2=57, A3=120, A4=551, A5=15 kontrol; `0` hata).
- **Beta Denetimi:** `BETA CERTIFIED_PASS` (5/5 meta-test: B0 `exit=0`, B1–B4 `exit=1` doğru kapılarda ham hata yakalandı).
- **İktisadi Gerçeklik Karnesi (E1–E7):**
  - **E1 (Rezerv Para Rejimi):** `PASS` — `US, DE, GB, JP` için `0` `RESERVE_EXHAUSTION` çöküşü (R1 doğrulandı; sabotajcılar `SOVEREIGN_DEFAULT` ile elendi).
  - **E2 (HANK 1000 Mikro→Makro):** `PASS (Kısmi Zayıflık)` — Temerrüt→NPL ($r=+0,5938$) ve Güven→Tüketim ($r=+0,6173$) güçlü; ancak Stres→GSYH ($r=-0,2496, R^2=0,0623$) önceki denetçinin iddia ettiği `-0,6296` düzeyinden belirgin biçimde zayıf (gelişmiş ülkelerde sabotajcının kısa vadeli mali/kredi patlaması çöküş öncesi `+6..+7%` GSYH üretiyor).
  - **E3 (SFC Bilanço Gerçekliği):** `PASS` — `0` zombi CAR, $r(\text{NPL}, \text{CAR})=-0,8957$, `TR mediocre_student` Q8'de gerçek `BANKING_COLLAPSE` (`CAR %6,0 / NPL %16,92`) verdi.
  - **E4 (Ülke-Özgü Çıpalar):** `PASS` — `DE, GB, JP` yüksek kamu harcaması / borç yapıları sabit tuzağa düşmeden 16 çeyrek oynanabildi.
  - **E5 (Politika Aktarımı & Elastikiyet):** `PASS (Gözlem Altında)` — Sabotajcının %0 faiz + %44,5 kamu harcaması kısa vadede GSYH'yi `+6,4%..+7,4%` şişirip işsizliği `%1,80` tabanına indirdikten sonra Q2–Q6 arasında `SOVEREIGN_DEFAULT` üretti.
  - **E6 (Teşvik & Karne Tutarlılığı):** **`FAIL`** — İki açık tersinme saptandı: (1) `DE mediocre_student` (`85,7`, `%8,53` enflasyon) > `DE chief_economist` (`68,0`, `%3,38` enflasyon, Q16); (2) `TR saboteur` (`1,0`, Q3 çöküş) > `TR mediocre_student` (`0,0`, Q8 çöküş) ve `US chief_economist` (`56,2`) 2. döneme kilitlenerek `US mediocre_student` (`58,0`) gerisinde kaldı.
  - **E7 (Beklenti, Güven & Davranışsal İktisat):** `PASS (Kalibrasyon Notuyla)` — Beklenti aktarımı ($\Delta\pi/\Delta\pi^e = 1,1232, r=+0,9759$) ve Güven→Skor ($r=+0,9555, R^2=0,9130$) çok güçlü; ancak `DE mediocre_student`'ta enflasyon `%2,6 → %8,53`'e fırlarken Güven Endeksi'nin `98/100` tavanında sabit kalması davranışsal enflasyon duyarlılığında kör nokta olduğunu gösteriyor.
