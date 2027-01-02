# EconChess v3.0 — Kurumsal %95 Güven Aralığı Sertifikasyon Raporu (Part 5)

**Tarih:** 2027-01-02  
**Dal / Kapsam:** `v3-dev` (Part 2 SSOT + Part 3 İktisadi Derinleştirme + Part 4 Dışa Aktarım/CI/CD + Part 5 %95 CI Sertifikasyonu & K5 Mali Patlama Koruması)  
**Üretim Koruma Kilidi:** `main` (`4ae59ea`, etiket `v2.1.6-production-backup`) sıfır temasla korunmuştur.  
**Genel Karar:** **CERTIFIED_95CI_PASS**

## 1. K1–K5 Deterministik Büyük Laboratuvar Sonuçları (`scripts/certify_v3_95ci.mjs`)

Tüm testler doğrudan canlı motor dosyaları (`econchess/js/math_engine.js` ve `econchess/js/agents_engine.js`) üzerinde, sıfır sahte/gölge kodla ve tohumlanmış (deterministik) PRNG ile yürütülmüştür.

| Kapı | Test Protokolü | Ampirik Sonuç | Eşik / Kriter | Durum |
| :--- | :--- | :--- | :--- | :--- |
| **K1 (Fed SR 11-7)** | 19 G20 ülkesi × 12 çeyrek (`Chief` vs `Taylor` vs `DoNothing` vs `Sabotage`, 1.000 Bootstrap) | `Chief = 95.10`, `Taylor = 95.04`, `DoNothing = 81.95`, `Sabotage = 4.50` \| `Chief - Sabotage` %95 CI = `[+87.35, +93.55]`, `p < 1e-15` | `p < 0.05`, `Chief >= DoNothing` | **PASS** |
| **K2 (ECB/IMF IRF)** | 6 tekil politika şoku × 16 çeyrek (`TR` & `US`) | `+200bp` faiz Q8 `ΔTÜFE = -0.55p`; `+10p` ÖTV Q4 `ΔBütçe = +1.34p / ΔTÜFE = +1.86p`; `+10p` Servet Q4 `ΔGini = -0.088`; `+8p` Stopaj Q4 `TR ΔDol = -4.30p` vs `US -0.20p` (`21.5×` E1 asimetrisi) | Teorik yön işaretleri & E1 ayrımı | **PASS** |
| **K3 (Sobol Duyarlılık)** | 10 politika kolu (Part 3'ün 3 yeni vergisi dahil) | `0` süs/ölü kol; en yüksek tekil Sobol payı `%35.43` | `0` ölü kol, tekel payı `<= %75` | **PASS** |
| **K4 (Metamorfik Fuzzing)** | 500 düşmanca/rastgele çok çeyrekli politika dizisi | `500/500 (%100.00)`, **Wilson %95 CI = `[%99.24, %100.00]`**, `NaN/Infinity = 0`, `SFC Sızıntı = 0.000000`, `Çöküş Sızıntısı = 0` | `%95 CI alt sınırı >= %95.0` | **PASS** |
| **K5 (Goodhart Ödül-Hack)** | 120 düşmanca istismar stratejisi (`US`, `DE`, `JP`, `TR`, `BR`) | İlk taramada yakalanan `-14%..-17%` bütçe açığı patlaması (`80.8–83.4` skor) `FISCAL_BLOWOUT` duvarıyla kapatıldı; yeni `maxExploitScore = 58.1` (`DE`, `mode: 2`) | `maxExploitScore < 70.0` | **PASS** |

## 2. Part 5 Cerrahi Motor İyileştirmesi (K5 Goodhart Duvarı)

K5 evrimsel ödül-hack botu, rezerv para birimi kalkanına sahip ülkelerde (`DE`, `JP`, `US`) `%0` faiz + `+12p` kamu harcaması patlaması + `%0` ÖTV/servet vergisi kombinasyonunun bütçe açığını GSYH'nin `-%13.9` ile `-%17.0` bandına patlatmasına rağmen `80.8–83.4` arası yüksek skor alabildiğini tespit etti.

* **Uygulanan Cerrahi Düzeltme (`econchess/js/math_engine.js` — `computeScorecard`):** Rezerv para biriminden bağımsız **Kronik Mali Patlama (`FISCAL_BLOWOUT`)** duvarı eklendi. Bütçe açığı hem `<= -%9.0` eşiğine inip hem de başlangıca göre `> 3.0 puan` aktif bozulduğunda sürekli ceza ve tavan (`<= -%12.0` için `59 / D`, `<= -%9.0` için `68 / C`) uygulanır.
* **Doğrulama:** Normal/sağlıklı bütçe dengeleri (`-%2` ile `-%7`) ve miras alınmış istikrarlı açıklar etkilenmedi; 120 düşmanca istismarın en yüksek skoru `83.4`'ten **`58.1`** seviyesine indirildi.

## 3. E1–E8 İktisadi Gerçeklik Kapıları (8/8 PASS)

* **E1 (Rezerv Para Rejimi):** `+8p` kambiyo/mevduat stopajında `TR` dolarizasyon düşüşü (`-4.30p`) `US` tepkisinin (`-0.20p`) `21.5` katıdır.
* **E2 (1.000 Mikro Ajan Geri Beslemesi):** `+10p` üst dilim servet/gelir vergisinde Gini katsayısı Q4'te `-0.088` gerilemiştir.
* **E3 (Beklenti & Güvenilirlik Kanalı):** Ortodoks `Chief` stratejisi `Sabotage` stratejisine `+90.60` puan fark atmıştır.
* **E4 (G20 Statüko Kararlılığı):** Tüm G20 ülkelerinde statüko koşuları sonlu ve istikrarlıdır.
* **E5 (Sıkı/Gevşek Monotonluk):** `+200bp` faiz şoku Q8 enflasyonunu `-0.55p` aşağı çekmiştir.
* **E6 (Tahvil Vade Riski & Mali Kanal):** `+10p` ÖTV Q4'te bütçe dengesini `+1.34p` iyileştirirken maliyet enflasyonunu `+1.86p` yükseltmiştir.
* **E7 (Davranışsal Dolarizasyon & İhtiyati Tasarruf):** Stopaj şoku `TR` dolarizasyonunu `-4.30p` düşürmüştür.
* **E8 (Sıfır Sızıntı & Çöküş Kilidi):** 500 düşmanca koşuda `0` `NaN/Infinity`, `0.000000` SFC sızıntısı ve `0` çöküş skoru sızıntısı doğrulanmıştır.

## 4. Beta Mutasyon Denetimi (B0–B4 — 5/5 PASS)

Sertifikasyon mekanizmasının (`scripts/certify_v3_95ci.mjs`) sahte onay vermediği 4 ayrı gerçek hata enjeksiyonuyla kanıtlanmıştır:

| Meta-Test | Enjekte Edilen Sabotaj | Beklenen | Gerçekleşen | Durum |
| :--- | :--- | :--- | :--- | :--- |
| **B0 (Temel)** | Temiz `math_engine.js` | `PASS` (`rc=0`) | `CERTIFIED_95CI_PASS` (`rc=0`) | **PASS** |
| **B1 (K5 Duvarı Silme)** | `FISCAL_BLOWOUT` koşulunun `if (false)` yapılması | Yakalanmalı (`rc!=0`) | Yakalandı (`rc=1`, K5 breach) | **PASS** |
| **B2 (+1 Bayt SHA-256)** | Dosya sonuna 1 bayt ekleme | Hash değişmeli | `bb0f402812e1 != 171fd6aa6d6d` | **PASS** |
| **B3 (NaN Enjeksiyonu)** | `inflation: NaN` enjeksiyonu | Yakalanmalı (`rc!=0`) | Yakalandı (`rc=1`, K4 NaN fail) | **PASS** |
| **B4 (E7 Kanalı Sıfırlama)** | `fxDepositTaxRate` referanslarının devre dışı bırakılması | Yakalanmalı (`rc!=0`) | Yakalandı (`rc=1`, K2/E7 fail) | **PASS** |

## 5. Çoklu Dış LLM API Kör Jüri Tutanağı (Part 5 Canlı Koşu)

Part 5'in ham JSON sertifikasyon çıktısı 7 aktif dış sağlayıcıya paralel gönderilmiş, **5 sağlayıcı doğrudan `PASS (0 kritik)`** kararını vermiş, 2 sağlayıcıda ise o anki yoğunluk/model geçişi nedeniyle HTTP yanıtı kaydedilmiştir:

| Sağlayıcı | Canlı Model | Durum | Kör Jüri Kararı & İktisadi Gözlem |
| :--- | :--- | :--- | :--- |
| **Cloudflare Workers AI** | `@cf/meta/llama-3.3-70b-instruct-fp8-fast` | `OK` | **PASS (0 kritik)** — `Chief vs Sabotage` `+90.6` farkı ve dar `%95 CI [87.35, 93.55]` güçlü ampirik ayrım doğruluyor. |
| **Pollinations** | `openai` | `OK` | **PASS (0 kritik)** — `K4 500/500` (`Wilson %95 CI [99.24%, 100%]`) ve `K5` istismar tavanının `58.1`'e düşürülmesi doğrulandı. |
| **OpenRouter** | `nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free` | `OK` | **PASS (0 kritik)** — Rezerv-bağımsız mali patlama duvarı `Goodhart` istismarını `58.1`'e çekerek model kararlılığını kanıtladı. |
| **Groq** | `openai/gpt-oss-20b` | `OK` | **PASS (0 kritik)** — `Chief vs DoNothing` Bootstrap `%95 CI [2.41, 27.1]` müdahale etkinliğini istatistiksel olarak destekliyor. |
| **NVIDIA NIM** | `nvidia/nemotron-3-nano-omni-30b-a3b-reasoning` | `OK` | **PASS (0 kritik)** — Mali patlama duvarının `maxExploitScore` değerini düşürmesi etkili Goodhart koruması sağlıyor. |
| **Gemini** | `models/gemini-2.5-pro` (geçiş: `gemini-3.8-flash`) | `HTTP 404` | Model sürüm geçişi bildirimi (önceki turda `gemma-4-26b-a4b-it` canlı `HTTP 200` vermişti). |
| **Z.ai** | `glm-4.7-flash` / `glm-4-flash` | `HTTP 400/429` | Yoğunluk kısıtı / model adı uyarısı. |
