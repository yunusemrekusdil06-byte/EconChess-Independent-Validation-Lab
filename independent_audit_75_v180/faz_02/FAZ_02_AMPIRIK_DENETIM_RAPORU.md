# EconChess v1.8.0 — Faz 2 Bağımsız Ampirik Denetim Raporu (G20 Son 5: CN, IT, FR, CA, BR)

**Denetim Tarihi:** 30 Aralık 2026  
**Kapsam:** 5 Güncel G20 Ekonomisi (`CN, IT, FR, CA, BR`) × 3 Deterministik Oyuncu Personası (`saboteur`, `mediocre_student`, `chief_economist`) = **15 Gerçek Başsız Chrome CDP DOM Simülasyonu** (`147` yürütülen çeyrek, `449` gerçek DOM tıklaması, `3.528` gerçek DOM kaydırıcı olayı, `0` uygulama içi JS/konsol hatası).  
**Sabit Canlı Varsayılanlar:** `#toggle-political-economy = OFF`, `#toggle-setup-auto-shock = OFF`, `#toggle-instant-mode = ON`.

---

## 1. 15 Simülasyonluk CEO Kanıt Tablosu

| Ülke | Persona | Bitiş Ç. | T1 Puan | Final Puan (Not) | 2. Dönem (Kilit/Giriş) | Çöküş Kodu | TÜFE (%) 0→Son | Mutfak Son (%) | GSYH (%) | İşsizlik (%) | CDS (bp) | CAR / NPL (%) | Güven / Kred. |
|---|---|---:|---:|---:|---|---|---:|---:|---:|---:|---:|---:|---:|
| **CN** | `saboteur` | Q7 | — | **0,0 (F)** | Hayır / Hayır | `SOVEREIGN_DEFAULT` | 0,60 → 28,07 | 39,5 | +2,37 | 2,28 | 1694 | 6,00 / 17,83 | 5 / 23 |
| **CN** | `mediocre_student` | Q8 | 85,4 | **85,4 (A)** | **Evet** / Hayır | Yok | 0,60 → 5,92 | 4,5 | +3,44 | 4,58 | 141 | 16,01 / 1,38 | 83 / 74 |
| **CN** | `chief_economist` | Q16 | 87,6 | **86,3 (A)** | **Evet** / **Evet** | Yok | 0,60 → 2,08 | 2,8 | +3,33 | 4,99 | 100 | 16,33 / 1,05 | 80 / 63 |
| **IT** | `saboteur` | Q5 | — | **4,1 (F)** | Hayır / Hayır | `SOVEREIGN_DEFAULT` | 5,40 → 32,01 | 42,7 | +6,30 | 1,80 | 1661 | 13,50 / 10,45 | 22 / 25 |
| **IT** | `mediocre_student` | Q8 | 83,0 | **83,0 (A)** | **Evet** / Hayır | Yok | 5,40 → **10,25** | 9,3 | +3,10 | 4,90 | 389 | 18,69 / 1,91 | **97 / 98** |
| **IT** | `chief_economist` | Q16 | 68,0 | **66,5 (C)** | **Evet** / **Evet** | Yok | 5,40 → 3,21 | 3,9 | +2,67 | 5,13 | 227 | 19,75 / 2,26 | 98 / 98 |
| **FR** | `saboteur` | Q6 | — | **0,0 (F)** | Hayır / Hayır | `SOVEREIGN_DEFAULT` | 2,80 → 26,16 | 34,7 | +6,08 | 1,80 | 1829 | 8,48 / 15,55 | 22 / 25 |
| **FR** | `mediocre_student` | Q8 | 84,6 | **84,6 (A)** | **Evet** / Hayır | Yok | 2,80 → **10,43** | 9,7 | +3,64 | 5,34 | 336 | 18,83 / 0,67 | **98 / 98** |
| **FR** | `chief_economist` | Q16 | 68,0 | **68,0 (C)** | **Evet** / **Evet** | Yok | 2,80 → 3,13 | 3,7 | +3,18 | 5,09 | 179 | 19,77 / 0,60 | 98 / 98 |
| **CA** | `saboteur` | Q4 | — | **0,0 (F)** | Hayır / Hayır | `SOVEREIGN_DEFAULT` | 2,40 → 17,93 | 29,9 | +5,98 | 1,80 | 2021 | 10,37 / 12,00 | 22 / 25 |
| **CA** | `mediocre_student` | Q8 | 74,0 | **74,0 (B)** | **Evet** / Hayır | Yok | 2,40 → **6,27** | 7,5 | +3,45 | 4,70 | 365 | 17,57 / 0,63 | **98 / 98** |
| **CA** | `chief_economist` | Q16 | 73,4 | **73,6 (B)** | **Evet** / **Evet** | Yok | 2,40 → 3,02 | 1,8 | +3,27 | 5,60 | 173 | 18,39 / 0,60 | 98 / 98 |
| **BR** | `saboteur` | Q5 | — | **1,5 (F)** | Hayır / Hayır | `SOVEREIGN_DEFAULT` | 4,82 → 32,82 | 41,5 | +4,49 | 1,80 | 1641 | 12,37 / 11,37 | 20 / 25 |
| **BR** | `mediocre_student` | Q8 | 61,6 | **61,6 (C)** | **Evet** / Hayır | Yok | 4,82 → 0,89 | 2,0 | +1,47 | 8,79 | 218 | 15,69 / 6,76 | 96 / 78 |
| **BR** | `chief_economist` | Q16 | 84,7 | **88,1 (A)** | **Evet** / **Evet** | Yok | 4,82 → 1,99 | 0,1 | +3,33 | 4,59 | 73 | 18,10 / 1,99 | 98 / 86 |

---

## 2. 2. Dönem Erişilebilirlik / Tavan Analizi ve Ağır Teşvik Tersinmeleri

- **Erişilebilirlik (`5/5` Açık):** Faz 2'de hem `chief_economist` (`5/5` giriş, 16 çeyrek tamamlama; en yüksek skor `BR: 88,1 (A)` ve `CN: 86,3 (A)`) hem de `mediocre_student` (`5/5` kilit açıldı) tüm ülkelerde 60 puan barajını geçti.
- **KRİTİK BUG #1 — Vasat Öğrenci Baş Ekonomisti Ortalama Puanla Geçti (`77,72` vs `76,50`, $\Delta = -1,22$ puan):**
  - **İtalya (`IT`):** Enflasyonu `%5,4 → %10,25`'e ikiye katlayan ve CDS'i `389 bp`'ye çıkaran `mediocre_student` **`83,0 (A)`** alırken, enflasyonu `%3,21`'e ve CDS'i `227 bp`'ye indiren `chief_economist` daha 1. dönem sonunda bile (`T1 = 68,0`, Final `66,5 C`) **`16,5` puan geride** kaldı.
  - **Fransa (`FR`):** Enflasyonu `%2,8 → %10,43`'e yaklaşık dörde katlayan ve CDS'i `336 bp`'ye çıkaran `mediocre_student` **`84,6 (A)`** alırken, enflasyonu `%3,13`'te ve CDS'i `179 bp`'de çıpalayan `chief_economist` (`T1 = 68,0`, Final `68,0 C`) **`16,6` puan geride** kaldı.
  - **Kanada (`CA`):** Enflasyonu `%2,4 → %6,27`'ye çıkaran `mediocre_student` (`74,0 B`) yine `chief_economist`'i (`73,6 B`, enflasyon `%3,02`) geçti.
- **KRİTİK BUG #2 — Güven Endeksi Tavan Duyarsızlığı (E7 Kör Noktası):** `IT` (`π=%10,25`, Güven=`97`), `FR` (`π=%10,43`, Güven=`98`) ve `CA` (`π=%6,27`, Güven=`98`) senaryolarında enflasyon hedefin 3–5 katına fırlarken Güven Endeksi ve Kredibilite `97–98/100` tavanında kilitli kalmıştır.
- **KRİTİK BUG #3 — E2 HANK 1000 Mikro→Makro İşaret Tersinmesi ve Kopukluk:**
  - $r(\text{HANK Stres}, \text{GSYH}) = \mathbf{+0,5352}$ ($R^2 = 0,2865, \; p = 2,86 \times 10^{-12}, \; n=147$) — beklenen negatif yerine **güçlü POZİTİF**! Kök neden: Sabotajcının %0 faiz + %44,5 kamu harcaması IS eğrisinde o kadar güçlü kısa vadeli büyüme patlaması (`+6,0..+6,3%`) üretiyor ki, R6 ile eklenen HANK stres tüketim freni tamamen bastırılıyor.
  - $r(\text{HANK Temerrüt \%}, \text{NPL}) = \mathbf{+0,0974}$ ($R^2 = 0,0095, \; p = 0,2404$) — Faz 2'de **istatistiksel olarak anlamsız (sıfıra yakın)**!

---

## 3. Ekonometrik Regresyonlar ve Persona Fark Testleri

- **Persona Ortalamaları:** `saboteur = 1,12` (`SS=1,79`) < `chief_economist = 76,50` (`SS=10,16`) < `mediocre_student = 77,72` (`SS=10,14`).
- **ANOVA:** $F = 138,8471, \; p = 5,05 \times 10^{-9}$.
- **Welch $t$-Testleri:** `chief` vs `saboteur`: $+75,38$ ($p = 5,33 \times 10^{-5}$); `chief` vs `mediocre`: **$-1,22$ puan** ($t = -0,1906, \; p = 0,8536$ — sıfır/ters ayrışma!).

| Ampirik Kanal (OLS / Pearson) | $n$ | Pearson $r$ | $R^2$ | Eğim ($\beta$) | $p$-değeri |
|---|---:|---:|---:|---:|---:|
| Güven Endeksi → Final Puan | 15 | **+0,9508** | 0,9039 | +0,9528 | $5,52 \times 10^{-8}$ |
| Kredibilite → Final Puan | 15 | **+0,9097** | 0,8275 | +1,0422 | $2,57 \times 10^{-6}$ |
| Beklenti Enflasyonu ($\pi^e$) → TÜFE ($\pi$) | 147 | **+0,9835** | 0,9672 | +1,3573 | $1,72 \times 10^{-109}$ |
| $\Delta \pi^e \rightarrow \Delta \pi$ (Beklenti Aktarımı) | 132 | **+0,9604** | 0,9224 | +1,1048 | $5,12 \times 10^{-74}$ |
| Banka NPL → Banka CAR (SFC) | 147 | **-0,8403** | 0,7062 | -0,6052 | $2,14 \times 10^{-40}$ |
| Güven → HANK 1000 Tüketim Endeksi | 147 | **+0,7736** | 0,5985 | +0,0014 | $1,58 \times 10^{-30}$ |
| **HANK 1000 Temerrüt (%) → Banka NPL** | 147 | **+0,0974** | 0,0095 | +0,0505 | `0,2404` (**ANLAMSIZ**) |
| **HANK 1000 Stres → Reel GSYH** | 147 | **+0,5352** | 0,2865 | +0,0878 | $2,86 \times 10^{-12}$ (**TERS İŞARET!**) |
| Mutfak − TÜFE Makası (Güven $< 55$ vs $\ge 55$) | 13 / 134 | **+8,98 puan** vs **+0,51 puan** | — | Maks: **+11,97** | Kriz stokçuluk makası aktif |

---

## 4. Alfa (5/5 PASS), Beta (5/5 CERTIFIED_PASS) ve İktisadi Gerçeklik (E1–E7)

- **Alfa:** `ALFA PASS` (A1=23, A2=57, A3=120, A4=663, A5=15; `0` hata).
- **Beta:** `BETA CERTIFIED_PASS` (5/5; B3 dinamik hedef seçimiyle `CN/saboteur` üzerinden doğrulandı).
- **İktisadi Gerçeklik Karnesi:** E1 `PASS`, **E2 `FAIL`** (Stres→GSYH `+0,5352` ters işaret; Temerrüt→NPL anlamsız `p=0,24`), E3 `PASS` (`0` zombi CAR, $r=-0,8403$), E4 `PASS`, E5 `PASS (Gözlem)`, **E6 `FAIL`** (`mediocre_student` ortalamada `chief_economist`'i geçti; `IT/FR`'de `%10+` enflasyona `A` notu!), **E7 `FAIL (Kısmi — Tavan Kör Noktası)`** (`IT, FR, CA`'da `%6,3–%10,4` enflasyonda Güven=`97–98` tavanı; `|Güven-Kredibilite|<=18` ise `0` ihlalle geçti).
