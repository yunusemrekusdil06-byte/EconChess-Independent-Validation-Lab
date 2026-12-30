# GÖREV 5 — Politik Ekonomi, Sözlü Yönlendirme ve PPK Basın Toplantısı Derin Denetimi (Gemini)

- **Denetçi:** Gemini (Bağımsız Doğrulama Laboratuvarı — `gemini_audit/05_political_economy_ppk_guidance/`)
- **Referans Üretim Derlemesi:** `index.html` (`SHA-256: d53f5204191241182d2eda741b952beccd29ec350d401ee7572a5675605f989e`)
- **Test Betiği:** `TASK5_political_economy_ppk_GEMINI.cjs` (`15/15` deterministik doğrulama geçti)
- **Ham Kanıt:** `TASK5_political_economy_ppk_raw_GEMINI.json`

---

## 1. Yönetici Özeti

Bu görevde EconChess'in kurumsal gerçekçilik iddiasını taşıyan üç kritik modül (`politicalEconomyEnabled`, `evaluateForwardGuidance` ve `applyPressScoreImpact`) gerçek üretim kodu üzerinde uçtan uca test edilmiştir. Denetim sonucunda **4 yeni temel yapısal/matematiksel hata (`MI-030` – `MI-033`)** kesin sayısal kanıtlarla doğrulanmıştır:

1. **Politik Ekonomi Stok-Akım Kırılması (`P0`):** `politicalFriction >= 70` tetiklendiğinde bütçe ve faiz dışı denge `-1.34` ile `-1.90` puan bozulmasına rağmen `nextDebtGdp` **0.0000 puan** değişmekte; eşzamanlı makro değişkenler (`inflation`, `gdpGrowth`, `fxRate`, `npl`, `car`, `commercialLoanRate`) şoka **%100 kör** kalmaktadır.
2. **Güven–Rejim Desenkronizasyonu ve CDS Tavan Çelişkisi (`P1`):** Politik ekonomi `credDrag` kesintisi `trustIndex`'i `48 → 41` (`<45`) altına çekse de `expectationRegime` `'mixed'` ve `transmissionBroken` `false` kalmaktadır. `L5261` CDS tavanı `2200` olduğu için (`sanitizeState` tavanı `2500`) yüksek krizde `+30 bp` `cdsDrag` sessizce yutulmaktadır. Hardcoded `taxWedge - 34` çapası sağlıklı Almanya profilini 16 çeyrekte `politicalFriction = 100`'e fırlatmaktadır.
3. **Sözlü Yönlendirme (Kydland-Prescott) İstismar Açıkları (`P1`):** Şahin yönlendirme altında her çeyrek `-0.49` puan indirimle 16 çeyrekte `-7.84` puan gizli faiz indirimi `breach = false` ile geçmekte; `neutral → hawkish` geçişinde aynı çeyrekte `-25` puan faiz indirimi yapmak beklenti ödülü (`expShift = -0.31`) üretmektedir.
4. **PPK Basın Toplantısı `gradeCap` Delinmesi (`P0`):** `applyPressScoreImpact` (`L12858–12895`) kriz/çöküş harf notu tavanlarını (`gradeCap: 'F'` veya `'C'`) yok sayarak `TERMINAL_COLLAPSE` almış `39.0 / F` bir oyuncuyu `47.0 / D`'ye, `RESERVE_DEPLETION` almış `69.0 / C` bir oyuncuyu `77.0 / B`'ye yükseltmektedir.

---

## 2. Kanıt Tablosu (Ham Sayısal Bulgular)

| Test ID | Modül / Satır | Test Senaryosu | Beklenen (İktisadi/Tutarlı) | Gerçek Üretim Çıktısı | Sonuç |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `A1` | `stepMacro` (`L5238–5269`) | `PE=false` vs `PE=true` (`friction=84.8`, `fiscalDrift=-1.34`) | `debtGdp` artmalı, `cdsDrag` / `credDrag` makroya yansımalı | `primaryBalance: -1.34`, `debtGdp_diff: 0`, tüm eşzamanlı makrolar `0` | **P0 Hata (`MI-030`)** |
| `A2` | `stepMacro` (`L5261`, `L4809`) | Krizde `cds=2400` + `PE=true` (`cdsDrag=+30 bp`) | `sanitizeState` (`2500`) ile tutarlı CDS artışı | `cds_without_pe=2200`, `cds_with_pe=2200`, `cds_delta=0` | **P1 Hata (`MI-031`)** |
| `A3` | `stepMacro` (`L5260`) | `trustIndex=54` iken `PE credDrag=-7` | `trustIndex=41 < 45` → `adaptive` & `transmissionBroken=true` | `trustIndex=41`, ama `expectationRegime='mixed'`, `transmissionBroken=false` | **P1 Hata (`MI-031`)** |
| `A4` | `stepMacro` (`L5248`) | Almanya (`taxWedge=47.9`, `inf=2.2`, `unemp=3.4`) 16Ç `PE=true` | Düşük işsizlik/enflasyonda dengeli sürtünme | `friction: 28 → 100`, `endInflation: 59.26%` | **P1 Hata (`MI-031`)** |
| `B1` | `evaluateForwardGuidance` (`L4958`) | 16Ç boyunca `hawkish` + her çeyrek `-0.49` puan kesinti (`inf=65%`) | Kydland-Prescott ihlali (`breach=true`) | `totalCut=-7.84p`, `anyBreach=false`, `credDelta=0`, `avgExpShift=-0.25` | **P1 Hata (`MI-032`)** |
| `B2` | `evaluateForwardGuidance` (`L4958, L4986`) | `prevGuidance='neutral'`, `-25p` şok indirim + `guidance='hawkish'` | Zaman tutarsızlığı / iletişim şoku | `breach=false`, `credDelta=0`, `expShift=-0.31` (ödül!) | **P1 Hata (`MI-032`)** |
| `B3` | `evaluateForwardGuidance` (`L4951–4956`) | Enflasyon artarken (`prevInflationDelta=+0.30`) `-4.99p` indirim | İhlal veya temkinli uyarı | `breach=false`, `expShift=-0.10` ("ÖLÇÜLÜ NORMALLEŞME") | **P1 Hata (`MI-032`)** |
| `B4` | `evaluateForwardGuidance` (`L4981`) | `-3%` deflasyonda 12Ç boyunca `hawkish` faiz sabit (`20%`) | Aşırı sıkılaştırma cezası | `credibility: 50 → 98 (+48)` | **P1 Hata (`MI-032`)** |
| `C1` | `applyPressScoreImpact` (`L12868–12873`) | `TERMINAL_COLLAPSE` (`39.0 / F`, `gradeCap='F'`) + `+8.0` basın bonusu | `gradeCap='F'` korunmalı | `score: 47.0`, `letterGrade: 'D'` (`gradeCap='F'` delindi!) | **P0 Hata (`MI-033`)** |
| `C2` | `applyPressScoreImpact` (`L12868–12873`) | `RESERVE_DEPLETION` (`69.0 / C`, `gradeCap='C'`) + `+8.0` basın bonusu | `gradeCap='C'` korunmalı | `score: 77.0`, `letterGrade: 'B'` (`gradeCap='C'` delindi!) | **P0 Hata (`MI-033`)** |
| `C3` | `applyPressScoreImpact` (`L12862`) | `baseTotalScore` atanmadan ardışık 2 çağrı (`60.0`) | İdempotent (`68.0`) | `60.0 → 68.0 → 76.0 (+16.0)` kümülatif şişme | **P0 Hata (`MI-033`)** |

---

## 3. Kök Neden Değerlendirmesi

- **Sıralama Hatası (Execution-Order Bug):** Politik ekonomi bloğu `stepMacro` içinde tüm makro, borç ve rejim hesaplamalarının **en sonuna** yama olarak eklenmiştir (`L5238`). Doğru mimaride politik sürtünme ve mali gevşeme (`fiscalDrift`), maliye ve risk primi denklemlerinin **içinde** eşzamanlı çözülmeli veya bir sonraki dönem bütçe/borç denklemine stok-akım tutarlı biçimde bağlanmalıdır.
- **Sözlü Yönlendirme Eşikleri:** `rateDelta <= -0.5` sabit eşiği kümülatif indirimleri (`∑Δr`) izlemediği için bölünmüş kesintilerle kolayca aşılmaktadır. Aynı çeyrekte `policyRate` yönü ile `currPolicy.guidance` yönü karşılaştırılmamaktadır.
- **Not Tavanı İzolasyonu:** `computeScorecard` içinde hesaplanan `gradeCap`, `applyPressScoreImpact` içinde hiç okunmamaktadır; bu da akademik/sınav amaçlı kullanımda çöküş yaşamış bir öğrencinin basın toplantısı bonusuyla `F` barajını aşmasına yol açmaktadır.
