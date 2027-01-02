# EconChess v3.0 — Part 1 Acımasız DEÜ Laboratuvar Denetim Raporu

**Denetim Tarihi:** 02.01.2027  
**Hedef Kapsam:** Part 1 Kurumsal UI Prototipi `econchess/v3-preview.html` (`9cc33e6 -> 96ecc58 -> dd98aa1 -> ccdad65 -> 1948146 -> fbe0411 -> 858e0e5`, 2.092–2.093 satır)  
**Dal:** `v3-dev` (`main` @ `4ae59eaab86b9edcc574e5a1141796482cb24c3b` ve canlı `econchess.com.tr` **ZERO-TOUCH**)  
**Genel Karar:** **RED (`FAIL`)**  
**Toplam Doğrulanmış Bulgu:** **18** (`9 CRITICAL`, `5 HIGH`, `3 MEDIUM`, `1 LOW`)

## 1. Hardwork Karar Kartı
- **Karar:** `RED / BLOKLA` — `econchess/v3-preview.html` canlı motordan tamamen kopuk, 15 `SyntaxError` fırlatan, `TR | EN` düğmesi ölü, 16 `alert()` stub barındıran ve `0/8` E1–E8 kapısı geçen statik bir vitrin dosyasıdır.
- **Gerekli Varlıklar ve En Ucuz Tedarik:** Mevcut `econchess/index.html` + `econchess/css/styles.css` + `econchess/js/*` çekirdeği ve Headless Chromium 4-Matris E2E hattı (0 TL ek maliyet).
- **En Yüksek Verimli Tek Kaldıraç Hamlesi:** Kopuk `v3-preview.html` dosyasını canlı üretim hedefi olmaktan çıkarıp tasarım kilidini doğrudan `econchess/index.html` + `js/*` modülleri üzerinde gerçek motorla tek SSOT mimarisinde birleştirmek.
- **İkinci En İyi Alternatif ve Durdurma Eşiği:** `v3-preview.html`'i yamalayıp korumak (ikiz kod tabanı borcu yaratır). Durdurma eşiği: `0` gerçek motor bağlantısı veya `> 0` `pageerror` durumunda anında `FAIL`.

## 2. UI, 4-Matris (Headless Chromium CDP), Tasarım Kilidi & TR–EN Parite (`P1-UI-01..10`)

### 4-Matris Gerçek Headless Chromium CDP Test Tablosu
| Kanal | Viewport | `body.className` | Console Err | Page Err (`onclick` SyntaxError) | Yatay Taşma (6/6) | Kontrast `<3.0` | `<44×44px` Hedef | `TR\|EN` |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Dark Web | `1440×900` | `""` | `0` | **`15`** | `0px` | `0` | N/A | **ÖLÜ** |
| Light Web | `1440×900` | `"light-theme"` | `0` | **`15`** | `0px` | **`1`** (`1.89:1`) + **18 SVG** | N/A | **ÖLÜ** |
| Dark Mobile | `390×844` | `""` | `0` | **`15`** | `0px` | `0` | **`40`** | **ÖLÜ** |
| Light Mobile | `390×844` | `"light-theme"` | `0` | **`15`** | `0px` | **`1`** (`1.89:1`) + **18 SVG** | **`40`** | **ÖLÜ** |

1. **`P1-UI-01` [CRITICAL] `econchess/v3-preview.html:7,8,1887`:** `econchess/index.html`, `styles.css` veya `econchess/js/*` modüllerine tek bir bağ/import yok (`0` referans).
2. **`P1-UI-02` [CRITICAL] `econchess/v3-preview.html:737,746,755,966,967,969,976,977,1376,1377,1379,1381-1384`:** 27 `.ec-info-btn` butonunun **15'inde** literal ters eğik çizgi (`onclick=\"openFormula(...)\"`) nedeniyle her 4 kanalda **15 `Uncaught SyntaxError`** fırlıyor (`hasHandler: false`).
3. **`P1-UI-03` [CRITICAL] `econchess/v3-preview.html:663`:** `TR | EN` düğmesi ölü (`hasOnclickAttr: false`, `lang: "tr" -> "tr"`), `data-i18n` sayısı **`0`**; ayrıca TR içinde çevrilmemiş İngilizce sızıntıları var (`STAGING`, `Do-File`, `Teaching Note`).
4. **`P1-UI-04` [CRITICAL] `git show fbe0411`:** Commit mesajı `A1-A4 + B0-B4 dogrulandi` iddia ediyor ancak repoda `v3-preview` veya `fbe0411` için **`0`** test, **`0`** rapor ve **`0`** `engineering_ledger` kaydı var.
5. **`P1-UI-05` [HIGH] `econchess/v3-preview.html:925,1326,1472-1473,1595,1627,1677,1694-1702`:** 16 adet sahte `alert()` stub düğmesi (2. Çeyrek Hesapla, Monte Carlo, Sesli Rapor, Sınıf Senkronizasyonu ve 9 Amfi dışa aktarım kartı).
6. **`P1-UI-06` [HIGH] `econchess/v3-preview.html:894,909,1012-1085,1289,1415-1422`:** Açık temada `DIŞSAL ŞOK SENARYOSU` `1.89:1` kontrast kırığı ve 18 adet sabit beyaz/altın SVG `<text>` etiketi.
7. **`P1-UI-07` [HIGH] `econchess/v3-preview.html:35,662`:** Üretim sınıfı `ec-theme-light` yerine uyumsuz `body.light-theme` sınıfı kullanılıyor.
8. **`P1-UI-08` [MEDIUM] `econchess/v3-preview.html`:** Mobil `390×844` görünümde `<44×44px` **40 dokunma hedefi** ihlali.
9. **`P1-UI-09` [MEDIUM] `econchess/v3-preview.html`:** 2.093 satırlık dosyada yalnızca **`1`** adet `aria-label` mevcut.
10. **`P1-UI-10` [LOW] `econchess/v3-preview.html:33`:** `--header-h: 132px` tokenı gerçek üst bar yüksekliğinden sapıyor (masaüstü `145px`, mobil `139px`).

## 3. İç İktisat, Matematik (A3/A4), E1–E8 ve CI/Beta Bulguları (`P1-ECON-01..07`, `P1-CI-01`)

1. **`P1-ECON-01` [CRITICAL] `econchess/v3-preview.html:1887-2090`:** Gerçek `math_engine.js`, `agents_engine.js`, `export_engine.js` bağlantısı **0** (Alfa A1/A2 ihlali).
2. **`P1-ECON-02` [CRITICAL] `econchess/v3-preview.html:725-733,858-889,950-990,1275-1348,1502-1556`:** Yumuşatılmış Taylor (`%44,2`), Risk Pusulası (`58/64/32`), Siyasi Ekonomi (`28/100`), Lag Bar, Counterfactual Ribbon SVG, CoT (`TOPLAM SIZINTI = 0.0000`) ve PPK Basın Toplantısı %100 sabit HTML; hiçbir politika kaydırıcısına tepki vermiyor.
3. **`P1-ECON-03` [HIGH] `econchess/v3-preview.html:740,749,1989-1994`:** Dosyadaki tek matematiksel JS fonksiyonu `updateCorridor(v)` politika faizi slider'ını okumuyor (`47` sabitini kullanıyor) ve `NaN` girdiğinde ekrana `+%NaN | %NaN` basıyor.
4. **`P1-ECON-04` [CRITICAL] `econchess/v3-preview.html:962-977,1369,1494-1511` vs `econchess/js/math_engine.js`:** Aynı TR Ç1 hamlesinde `v3-preview.html` **`76,4 (A-)`** gösterirken gerçek `math_engine.js` **`36,3 (F)`** üretiyor (**`+40,1` puan sapma**; ayrıca gerçek `computeLetterGrade(76.4) === 'B'`, `A-` değil). Reel GSYH `-202,0 Mr`, Bütçe `+1,15p`, Rezerv `+7,0 Mr`, Kredibilite `+12,0p` sapıyor.
5. **`P1-ECON-05` [MEDIUM] `econchess/js/math_engine.js` (`stepMacro` referans testi):** Gerçek motorda `sanitizePolicy` atlanarak `NaN/undefined` girdi verildiğinde hata fırlatmak yerine sessizce `inf=-4.00, gdpG=-12.00, score=24.0 (F)` üretiyor.
6. **`P1-ECON-06` [HIGH] `econchess/v3-preview.html:1175-1188,2084-2089` vs `agents_engine.js`:** `openXray(group, code)` her kesime aynı sabit veriyi basıyor (`DSTI %34,2`, `Güven 54/100`); gerçek `agents_engine.js` aynı TR Ç1 hamlesinde `defaultRate=7.4%` (v3 sabit `%3,2`, **2,3× sapma**), `A02 dsti=67.9%, defaultRate=45.3%` üretiyor.
7. **`P1-ECON-07` [CRITICAL] `econchess/v3-preview.html:658,942-977,1241-1255,1346`:** E1–E8 kapılarının **0 / 8**'i gerçek hesaplama ile geçiyor (rezerv para ayrımı yok, SFC sızıntısı sabit metin, 2. çeyrek motoru yok, beklenti/güven/dolarizasyon sahte, skorlama uyumsuz).
8. **`P1-CI-01` [CRITICAL] `scripts/ci_verify.mjs:15-20,32-36,180,272,307`:** `/tmp` kopyasında `v3-preview.html` içine JS syntax hatası koyma, dosyayı `0` bayta boşaltma veya tamamen silme testlerinin **3/3'ünde** `scripts/ci_verify.mjs` `13/13 PASS (EXIT 0)` verdi.

## 4. Canlı 7-API Kör Jüri Kararı (Part 1)

| Sağlayıcı / Model | HTTP | Part 1 Kararı | Not |
| :--- | :---: | :---: | :--- |
| Cloudflare (`@cf/meta/llama-3.3-70b-instruct-fp8-fast`) | `200` | **`FAIL`** | `P1-UI-01`, `P1-ECON-02` kritik blokaj |
| Pollinations (`openai`) | `200` | **`FAIL`** | Sıfır motor bağı, 15 SyntaxError, `+40,1p` not sapması |
| Groq (`openai/gpt-oss-20b`) | `200` | **`FAIL`** | Çekirdek bağlantı ve çalışma zamanı mantığı yok |
| Gemini (`gemma-4-26b-a4b-it`) | `200` | `KISMI (0 PASS)` | `P1-UI-01..03` kopuk UI, SyntaxError ve ölü i18n doğrulandı |
| OpenRouter (`openrouter/free`) | `200` | `BOS` | Boş gövde döndü |
| NVIDIA NIM (`nvidia/nemotron-3-nano-omni-30b`) | `404` | `ERISILEMEDI` | Model uç noktası `404` |
| Z.ai (`glm-4.7-flash`) | `429` | `LIMIT` | `code 1305: temporarily overloaded` |

**Jüri Özeti:** Tam karar dönen **3 / 3 sağlayıcı oybirliğiyle `FAIL`**, **`0 PASS`**.
