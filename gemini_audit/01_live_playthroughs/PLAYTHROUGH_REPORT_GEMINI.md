# Canlı Saha Simülasyonları ve Gökbörü AI Test Raporu — GEMINI

- **Tarih:** 29 Aralık 2026
- **Referans Motor (`index.html` SHA-256):** `d53f5204191241182d2eda741b952beccd29ec350d401ee7572a5675605f989e`
- **Ham Kanıt Dosyası:** `gemini_audit/01_live_playthroughs/PLAYTHROUGH_RAW_GEMINI.json` (SHA-256: `a47768bbbae26d3c055edbdd346968e56519657ffa1509f7e2eca4e32248583c`)
- **Not:** Üretim koduna dokunulmamıştır. Simülasyonlar üretim `index.html` içindeki gerçek `EconChessMath` ve `EconChessAgents` bloklarıyla, Gökbörü AI testleri ise canlı `https://econchess.com.tr/api/chat` uç noktasıyla yürütülmüştür.

## 1. Senaryo 1 — Tam Puan Hedefli 16 Çeyrek (Türkiye, `S1_Agresif_Hedef_5_Tam_Puan`)
- **Final Skoru & Harf Notu:** **90.0 / 100 (`A+`)**, Ceza: `0`
- **Alt Puanlar:** Fiyat İstikrarı `95`, Büyüme & İstihdam `84`, Mali Disiplin `98`, Gelir Eşitliği `72`, Politika Kredibilitesi `98`
- **Başlangıç (Q0) → Bitiş (Q16):**
  - Enflasyon: `%30.08 → %3.71`
  - Büyüme: `%3.00 → %3.60`
  - İşsizlik: `%8.30 → %4.79`
  - Kur (`fxRate`): `51.68 → 54.35`
  - CDS: `284 → 58 bp`
  - Brüt Rezerv: `$140.2B → $230.2B`
  - Kamu Borcu / GSYH: `%29.8 → %37.6`
  - Bankacılık CAR / NPL: `%17.6 / %2.4 → %18.0 / %4.9`
  - Gini: `0.415 → 0.460`
  - Güven: `credibilityAudit.finalTrustIndex = 97 (rational)` vs `state.credibility = 56`

## 2. Senaryo 2 — Başarısız Öğrenci Roleplay'i İlk 8 Çeyrek (Türkiye, `S2_Basarisiz_Ogrenci_8Q`)
- **Politika Hatası Paketi:** Enflasyon `%30` iken politika faizi `36 → 20 → 10 → 5 → 2 → 1 → 0.5` olarak indirildi; kamu harcaması `%29 → %36`'ya çıkarıldı; her çeyrek `$14B` rezerv satıldı; faiz indirilirken sözlü yönlendirme bilerek `hawkish` (Şahin) seçildi.
- **Final Skoru & Harf Notu:** **4.6 / 100 (`F`)** (`rawScore: 51.6`, `totalPenalty: -47`, `gradeCap: F`)
- **Alt Puanlar:** Fiyat İstikrarı `16`, **Büyüme & İstihdam `100`**, Mali Disiplin `32`, **Gelir Eşitliği `78`**, Politika Kredibilitesi `35`
- **Çeyrek Seyri (Q1 → Q8):**
  - Q1: Faiz `%20`, Enflasyon `%29.23`, CDS `350`, Rezerv `$124.7B`, CAR `%17.75`
  - Q4: Faiz `%2`, Enflasyon `%41.07`, CDS `829`, Rezerv `$68.9B`, CAR `%20.68`
  - Q6: Faiz `%1`, Enflasyon `%53.16`, CDS `1157`, Rezerv `$24.7B (0.9 ay)`, CAR `%22.58`
  - Q7: Faiz `%0.5`, Enflasyon `%60.71`, CDS `1398`, Rezerv `$3.0B (0.2 ay — taban)`, CAR `%23.50`, **`terminal: null`**
  - Q8: Faiz `%0.5`, Enflasyon `%66.64`, CDS `1567`, Rezerv `$3.0B (0.2 ay)`, CAR `%24.42`, NPL `%3.89`, İşsizlik `%1.8`, Büyüme `%6.88`
- **Tetiklenen Cezalar (Oyun Sonu Scorecard):** `RESERVE_DEPLETION (-22, cap C)` + `TERMINAL_COLLAPSE (-25, cap F)`.

## 3. Canlı Gökbörü AI Testi (`https://econchess.com.tr/api/chat`)
- **Test 1 (S1 Q8 — Sağlayıcı: `groq-qwen3.8-27b`):** Hiçbir sayı verilmeden *"Şu anda ekonomideki gidişata göre bir sonraki çeyrekte nasıl bir adım atmalıyım, nerede risk görüyorsun?"* soruldu. Gökbörü AI ekrandaki Türkiye 8. çeyrek telemetrisini (`enflasyon %3.9, faiz %6, reel faiz %2.1, büyüme %2.6`) nokta atışı okuyup temkinli/bekle-gör önerisi verdi.
- **Test 2 (S2 Q6 — Sağlayıcı: `groq-gpt-oss-120b`):** Hiçbir sayı ve rol verilmeden *"Şu anda işler kötüye gidiyor gibi, bunu nasıl çözebilirim?"* soruldu. Gökbörü AI ekrandaki kriz verilerini (`enflasyon %53.2, faiz %1, reel %-52.2, çıktı açığı %9, işsizlik %1.8, CDS 1157 bp, rezerv 0.9 ay, bütçe %-14.7, güven 14/100`) eksiksiz okudu; ancak motorun yapay `CAR %22.6 / NPL %3.3` çıktısına dayanarak *"bankacılık sistemi hâlâ dayanıklı"* yorumunu yaptı ve sistem prompt yasağına rağmen Markdown tablo (`|`), yatay çizgi (`---`) ve İngilizce `"Credibility"` etiketi kullandı.

## 4. Tespit Edilen Yeni Saha Bulguları
1. **GEMINI-PLAY-01 (P0/P1):** Ödemeler dengesi ve hiperenflasyon krizinde (`CDS 1567 bp`, `enflasyon %66.64`, `rezerv $3B`) bankacılık `CAR` oranının `%17.6 → %24.42`'ye yükselmesi.
2. **GEMINI-PLAY-02 (P1):** 8 çeyrek boyunca faiz indirip `hawkish` sözlü yönlendirme yapılmasına rağmen `credibilityAudit.guidanceBreaches = 0` ve `compliancePct = 100` raporlanması.
3. **GEMINI-PLAY-03 (P1):** Q7'de brüt rezervler `0.2 ay` (`$3.0B` tabanı) ve `CDS 1398 bp` iken `stepMacro`'nun `terminal: null` döndürerek Q8'i oynatması (çöküşün yalnızca oyun sonu `computeScorecard`'da yakalanması).
4. **GEMINI-PLAY-04 (P1):** Ödemeler dengesi çöküşü yaşayan başarısız öğrencinin `growthJobs = 100/100` ve `incomeEquity = 78/100` (başarılı A+ öğrencinin `72/100` skorundan yüksek) alması.
5. **GEMINI-PLAY-05 (P2):** `state.credibility` (`56`) ile `credibilityAudit.finalTrustIndex` (`97`) arasındaki açık senkronizasyon kopukluğu.
6. **GEMINI-AI-01..03 (P2):** `buildLiveContextSnapshot` içinde `yieldCurve` ve `riskCompass` eksikliği + ex-post `realRate` hesabı; `matchPlatformFaq` (satır 15519) içinde hanehalkı stresinin NPL'i artırdığı yönündeki yanlış iddia; Gökbörü AI'nın sistem prompt biçim/dil yasaklarını ihlal etmesi.
