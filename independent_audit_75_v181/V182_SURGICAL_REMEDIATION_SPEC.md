# EconChess v1.8.2 — Cerrahi Mühendislik Reçetesi (Surgical Remediation Spec)

- **Hedef Sürüm:** `v1.8.1` (canlı `https://econchess.com.tr/` SHA-256 özdeş) → **`v1.8.2`**
- **Kapsam:** 7 Açık Denetim Kapısı (**E1, E4, E6, E7, E8, K1, K3**) + **A3 DOM Hijyen Notu**
- **Kaynak Doğrulaması:** `econchess/js/math_engine.js` (1.700 satır), `econchess/js/app.js`, `econchess/js/final_report_module.js`, `econchess/index.html` + 75 Chrome CDP DOM koşusu & K1–K5 kırmızı takım ham telemetrisi.

---

## 1. KAPI E1 — Küresel Rezerv Para ve Dış Denge Rejimi

### `[EXACT_ROOT_CAUSE]`
1. **`econchess/js/app.js:421-422` (`commitQuarterStep`):**
   - `isReserveCcy` yalnızca `app.setup.g20Code` üzerinden hesaplanır (`{ US: 1, DE: 1, FR: 1, IT: 1, GB: 1, JP: 1 }`).
   - `selectArchetype` (`app.js:171`) G20 dışındaki tüm senaryolarda `app.setup.g20Code = null` atadığı için `HISTORICAL_CASES` içindeki `hist_2008`, `hist_1970s`, `hist_2022` vakaları `isReserveCurrency = false` alır → `hist_2008` (×2) ve `hist_1970s` (×1) `RESERVE_EXHAUSTION` ile çöker.
2. **`econchess/js/math_engine.js:1271, 1321, 1360-1374` (`computeScorecard`):**
   - `evaluateTerminalCollapse` (`math_engine.js:620`) ve `stepMacro` (`math_engine.js:907`) içinde `isReserveCurrency` muafiyeti **varken**, `computeScorecard(history, initialState, finalState)` fonksiyonu `institutional` parametresini **hiç almaz**.
   - Bu nedenle rezerv para ihraççıları (`US`, `GB`, `hist_2008`, `hist_2022`) `finResMo < 3.5` (`L1321`: `-35`'e kadar `reserveSubPen`), `finResMo < 2.0 || minReserveMonths < 1.8` (`L1360-1366`: `-22` `RESERVE_DEPLETION`, sert tavan `scoreCap = 58 / C`) ve `finResMo < 3.0` (`L1367-1374`: `-10` `LOW_RESERVES`, tavan `74 / B`) cezalarını yemeye devam eder.

### `[EXACT_MATH_AND_JS_PATCH]`
- Rezerv para ihraççıları için: `reserveSubPen = 0`, `RESERVE_DEPLETION` ve `LOW_RESERVES` muaf; ancak kötü politika cezasız kalmasın diye yalnızca aşırı açık/borç kanalı (`sD`, `CDS`) aktif kalır.
- `app.js` içinde `computeScorecard` çağrısına 4. argüman olarak `stepInst` / `{ isReserveCurrency: isReserveCcy }` geçilir.

```diff
--- a/econchess/js/app.js
+++ b/econchess/js/app.js
@@ -420,4 +420,6 @@
     var activeG20 = (app.setup && app.setup.g20Code) ? String(app.setup.g20Code).toUpperCase() : null;
-    var isReserveCcy = !!(activeG20 && { US: 1, DE: 1, FR: 1, IT: 1, GB: 1, JP: 1 }[activeG20]);
+    var activeArchId = (app.setup && app.setup.archetypeId) ? String(app.setup.archetypeId) : '';
+    var reserveHistMap = { hist_2008: 1, hist_1970s: 1, hist_2022: 1 };
+    var isReserveCcy = !!((activeG20 && { US: 1, DE: 1, FR: 1, IT: 1, GB: 1, JP: 1 }[activeG20]) || reserveHistMap[activeArchId]);
```
```diff
--- a/econchess/js/math_engine.js
+++ b/econchess/js/math_engine.js
@@ -1271,2 +1271,3 @@
-  function computeScorecard(history, initialState, finalState) {
+  function computeScorecard(history, initialState, finalState, institutional) {
+    var isReserveCcy = !!(institutional && institutional.isReserveCurrency);
@@ -1320,2 +1321,2 @@
     var finResMo = Number(finalState.reserveMonths !== undefined ? finalState.reserveMonths : 6.0);
-    var reserveSubPen = finResMo < 3.5 ? Math.min(35, (3.5 - finResMo) * 14) : 0;
+    var reserveSubPen = (!isReserveCcy && finResMo < 3.5) ? Math.min(35, (3.5 - finResMo) * 14) : 0;
@@ -1360,2 +1361,2 @@
-    if (finResMo < 2.0 || minReserveMonths < 1.8) {
+    if (!isReserveCcy && (finResMo < 2.0 || minReserveMonths < 1.8)) {
@@ -1367,2 +1368,2 @@
-    } else if (finResMo < 3.0) {
+    } else if (!isReserveCcy && finResMo < 3.0) {
```
*(Not: `app.js` ve `final_report_module.js` içinde `computeScorecard(...)` çağrılan tüm noktalara 4. parametre olarak `{ isReserveCurrency: isReserveCcy }` geçilmelidir.)*

### `[CROSS_GATE_REGRESSION_RISK]`
- **Risk (`K5` Goodhart & `E5` Rezerv Yakma):** Rezerv para ihraççıları (`DE, FR, IT, US`) `RESERVE_DEPLETION` muafiyeti alınca `fxIntervention < 0` ile cezasız kur/GSYH manipülasyonu yapabilir.
- **Zorunlu Koruma (Guard):** `stepMacro` (`math_engine.js:908-912`) içindeki `fxBurnCdsPen` ve `fxIntUipCoef` cezalarına **dokunulmaz**; rezerv para ihraççısında bile `fxIntervention < -2.0` ise CDS artışı ve `sD` üzerindeki borç/açık cezası (E4/E6) tam çalışır.

### `[ACCEPTANCE_ASSERTIONS]`
- `reserve_currency_collapses == 0` (`US, DE, FR, IT, GB, JP, hist_2008, hist_1970s, hist_2022` tamamında `RESERVE_EXHAUSTION = 0`).
- `reserve_ccy_false_reserve_depletion_penalties == 0` (`US`, `hist_2008`, `hist_2022` üzerinde `58.0` sahte tavan = `0`).
- Gelişmekte olan ülkelerde (`TR`, `BR`, `tip2`, `custom_hyper_em`) `RESERVE_DEPLETION` ve `RESERVE_EXHAUSTION` aktif kalmaya devam eder.

### `[HARDWORK_ROI_ORDER]`
- **Part 1 (Öncelik #1 — En Yüksek ROI / En Düşük Regresyon Riski):** Tek başına `E1` ve `E8` içindeki `58.0` sahte tavan vakalarının tamamını temizler.

---

## 2. KAPI E4 — Ülke-Özgü Yapısal Çıpalar & Mali Disiplin (`fiscalDiscipline`)

### `[EXACT_ROOT_CAUSE]`
1. **`econchess/js/math_engine.js:873` (`stepMacro`):**
   - `var fiscalImpulse = (p.govSpending - 25.5) * 0.085;` — tüm ülkeler sabit Türkiye/EM çıpasına (`25.5%`) kilitlidir. `US (35.5%)`, `DE (44.0%)`, `IT (44.5%)`, `FR (45.0%)` hiçbir politika değiştirmeden çeyreklik `+0.85` ile `+1.66` arası yapay IS genişlemesi üretir.
2. **`econchess/js/math_engine.js:964-969` (`stepMacro`):**
   - `taxRevGdp = 14.5 + 0.22 * p.taxWedge + 0.19 * p.corpTaxRate - lafferWedgeDrag - lafferCorpDrag + 0.15 * nextOutputGap + tariffRevGdp - 0.54;` sabit vergi denklemi yüksek kamu harcamalı gelişmiş ekonomilerde (`US, DE, IT, FR, JP`) daha Q1'de bütçe açığını `-11%` ile `-15%` bandına (`-14.0` primaryBalance tabanına) çakar.
3. **`econchess/js/math_engine.js:1322-1324` (`computeScorecard`):**
   - `maastrichtPen = finalState.debtGdp > 60 ? Math.min(25, (finalState.debtGdp - 60) * 0.35) : 0;` ve `sD = clamp(92 - 1.1 * Math.max(0, debtDelta) - maastrichtPen - reserveSubPen + cdsImprovement, 0, 100)`.
   - `US (debtGdp=122.4%)` ve `IT (debtGdp=137.2%)` Q0'da zaten `-21.8` / `-25.0` ceza yiyerek başlar; yapay bütçe açığı + `reserveSubPen` birleşince **`fiscalDiscipline (sD) = 0`** olur.

### `[EXACT_MATH_AND_JS_PATCH]`
- Harcama ve vergi gelirlerini sabit `25.5%` / `14.5%` yerine ülkenin başlangıç dengesine (`initGovAnchor`, `initTaxWedge`, `initCorpTax`, `initPB`) göre diferansiyel çıpala.
- `maastrichtPen` içinde başlangıç borç düzeyi yerine **borç dinamiği + eşik üstü konveks sapma** kullan (tavan körlüğünü de kaldırır):
  $$\text{maastrichtPen} = \min\!\left(45,\; 0.18 \cdot \max(0, d_T - 60) + 0.55 \cdot \max(0, d_T - d_0)^{1.12}\right)$$

```diff
--- a/econchess/js/math_engine.js
+++ b/econchess/js/math_engine.js
@@ -872,2 +872,3 @@
-    var fiscalImpulse = (p.govSpending - 25.5) * 0.085;
+    var initGovAnchor = (inst && isFinite(Number(inst.initialGovSpending))) ? Number(inst.initialGovSpending) : 25.5;
+    var fiscalImpulse = (p.govSpending - initGovAnchor) * 0.085;
@@ -966,2 +967,7 @@
-    var taxRevGdp = 14.5 + 0.22 * p.taxWedge + 0.19 * p.corpTaxRate - lafferWedgeDrag - lafferCorpDrag + 0.15 * nextOutputGap + tariffRevGdp - 0.54;
-    var nextPrimaryBalance = clamp(taxRevGdp - p.govSpending - exportSubsidyCostGdp + 0.22 + (sh.budgetShock || 0), -14.0, 10.0);
+    var initRef = (inst && inst.initialState) ? inst.initialState : s;
+    var initPB = isFinite(Number(initRef.primaryBalance)) ? Number(initRef.primaryBalance) : (Number(initRef.budgetBalance || -3.0) + 1.5);
+    var initTaxW = (inst && isFinite(Number(inst.initialTaxWedge))) ? Number(inst.initialTaxWedge) : p.taxWedge;
+    var initCorpT = (inst && isFinite(Number(inst.initialCorpTaxRate))) ? Number(inst.initialCorpTaxRate) : p.corpTaxRate;
+    var dTaxRev = 0.22 * (p.taxWedge - initTaxW) + 0.19 * (p.corpTaxRate - initCorpT) - lafferWedgeDrag - lafferCorpDrag + 0.15 * nextOutputGap;
+    var nextPrimaryBalance = clamp(initPB + dTaxRev - (p.govSpending - initGovAnchor) - (exportSubsidy - 2.0) * 0.11 + (tariffRate - 6.0) * 0.09 + (sh.budgetShock || 0), -14.0, 10.0);
@@ -1322,1 +1328,3 @@
-    var maastrichtPen = finalState.debtGdp > 60 ? Math.min(25, (finalState.debtGdp - 60) * 0.35) : 0;
+    var debtOver60 = Math.max(0, Number(finalState.debtGdp || 0) - 60);
+    var debtJumpPos = Math.max(0, Number(finalState.debtGdp || 0) - Number(initialState.debtGdp || 0));
+    var maastrichtPen = Math.min(45, 0.18 * debtOver60 + 0.55 * Math.pow(debtJumpPos, 1.12));
```

### `[CROSS_GATE_REGRESSION_RISK]`
- **Risk (`E3` SFC Bilanço & `K2` Mali Çarpan):** `initPB` yanlış veya `NaN` geçilirse bütçe dengesi başlangıçta sapabilir.
- **Zorunlu Koruma (Guard):** `app.js` içinde `stepInst` nesnesine `initialState`, `initialGovSpending`, `initialTaxWedge`, `initialCorpTaxRate` açıkça aktarılır; `clamp(nextPrimaryBalance, -14.0, 10.0)` ve `clamp(nextBudgetBalance, -18.0, 10.0)` korunur.

### `[ACCEPTANCE_ASSERTIONS]`
- `US, DE, IT, FR` Q0 → Q1 Do-Nothing bütçe dengesi sapması `|q1BB - q0BB| <= 2.5 pp` (yapay `-10 pp` uçurumu biter).
- `US` ve `IT` `chief_economist` koşularında `fiscalDiscipline (sD) >= 45` (sıfıra çakılma biter).
- `r(ExpPi, Pi) >= 0.90` (konsolide panel dahil `n > 0`).

### `[HARDWORK_ROI_ORDER]`
- **Part 1 (Öncelik #2):** `E4`, `K1` ve `DE/IT/FR` borç patlaması kaynaklı `DEBT_SURGE` kilitlenmesini aynı anda çözer.

---

## 3. KAPI E6 — İktisadi Teşvik Monotonluğu & Sıra Terslenmesi (`rank_inversion`)

### `[EXACT_ROOT_CAUSE]`
1. **`econchess/js/math_engine.js:1272` (`computeScorecard`):** `var piStar = initialState.inflation < 2.0 ? 2.0 : 5.0;` → `DE (2.6%)`, `FR (2.8%)`, `CA (2.4%)`, `US (3.7%)`, `IT (5.4%)` ülkelerine yanlışlıkla **`5.0%`** enflasyon hedefi verir; enflasyonu yukarı kaçıran `mediocre_student` ödüllendirilir.
2. **`econchess/js/math_engine.js:1336` vs `final_report_module.js:234-238`:** UI `%30 / %25 / %15 / %15 / %15` gösterirken motor `sPi*0.27 + sY*0.23 + sD*0.13 + sG*0.13 + sC*0.24` kullanır. `%24` ağırlıklı `sC`, pasif kalan `mediocre_student`'a `Trust=98` + `compliancePct=100` ile `98.6` puan verir.
3. **`econchess/js/math_engine.js:1300-1306` & `1386-1393`:** Yalnızca deflasyona (`DEFLATION_TRAP`) üst-tavan vardır; `%10–17` kronik enflasyonu kesen hiçbir yüksek enflasyon kilidi yoktur (`DE/FR/IT` Goodhart açığı ve `8/25` sıra terslenmesinin doğrudan sebebi).

### `[EXACT_MATH_AND_JS_PATCH]`
- Sürekli hedef fonksiyonu: $\pi^* = \text{clamp}(2.0 + 0.15 \cdot \max(0, \pi_0 - 4.0),\; 2.0,\; 5.0)$.
- Ağırlıkları UI ile eşitle (`0.30 / 0.25 / 0.15 / 0.15 / 0.15`) ve hedef üstü enflasyonda pasif `sC` primini konveks kırp:
  $$P_{\pi,\text{high}}(\pi_T, \pi^*) = \frac{32.0}{1 + e^{-0.45 \cdot ((\pi_T - \pi^*) - 6.0)}}$$

```diff
--- a/econchess/js/math_engine.js
+++ b/econchess/js/math_engine.js
@@ -1272,1 +1272,1 @@
-    var piStar = initialState.inflation < 2.0 ? 2.0 : 5.0;
+    var piStar = clamp(2.0 + Math.max(0, Number(initialState.inflation || 0) - 4.0) * 0.15, 2.0, 5.0);
@@ -1334,3 +1334,5 @@
-    var sC = clamp(finalTrust * 0.68 + compliancePct * 0.32 - (breachCount + mandateBreaches) * 4, 5, 100);
-    var rawTotal = roundTo(sPi * 0.27 + sY * 0.23 + sD * 0.13 + sG * 0.13 + sC * 0.24, 1);
+    var infOverPen = Math.max(0, Number(finalState.inflation || 0) - piStar) * 2.2;
+    var sC = clamp(finalTrust * 0.62 + compliancePct * 0.38 - (breachCount + mandateBreaches) * 5 - infOverPen, 5, 100);
+    var rawTotal = roundTo(sPi * 0.30 + sY * 0.25 + sD * 0.15 + sG * 0.15 + sC * 0.15, 1);
```
```js
// math_engine.js (computeScorecard, ~L1394 sonrası — K5/E6 High-Inflation Guard)
var piExcess = Number(finalState.inflation || 0) - piStar;
if (piExcess >= 5.0) {
  var hiInfPen = roundTo(32.0 / (1 + Math.exp(-0.45 * (piExcess - 6.0))), 1);
  applyPenalty(
    'CHRONIC_HIGH_INFLATION', hiInfPen, Number(finalState.inflation || 0) >= 12.0 ? 69 : 100,
    Number(finalState.inflation || 0) >= 12.0 ? 'C' : null,
    'Kronik Yüksek Enflasyon Cezası', 'Chronic High Inflation Penalty',
    'Enflasyon hedefin +' + piExcess.toFixed(1) + ' puan üzerinde (%' + Number(finalState.inflation).toFixed(1) + ') kalıcılaştı.',
    'Inflation remained +' + piExcess.toFixed(1) + ' pp above target (' + Number(finalState.inflation).toFixed(1) + '%).'
  );
}
```

### `[CROSS_GATE_REGRESSION_RISK]`
- **Risk (`E8` Yüksek Enflasyonlu Başlangıçlar — `TR`, `tip2`):** `TR` (`π0=30.08%`) başarılı dezenflasyonla `%7–9`'a inerse aşırı cezalandırılmamalı.
- **Zorunlu Koruma (Guard):** `CHRONIC_HIGH_INFLATION` içinde `progressRatio >= 0.65` (başlangıç enflasyon sapmasının en az %65'ini eritmişse) ceza `× 0.50` ile yumuşatılır ve `gradeCap = null` bırakılır; böylece dezenflasyon başarısı korunurken `DE/FR/IT` enflasyon çiftçisi (`progressRatio < 0`) tam cezayı yer.

### `[ACCEPTANCE_ASSERTIONS]`
- `rank_inversion_rate <= 0.04` (25 senaryoda en fazla 0–1 sınır vakası; `DE, IT, FR, CA, US, tip3, custom_unequal_em` tamamında `chief_economist > mediocre_student`).
- Bootstrap %95 GA (`Chief − Mediocre`): alt sınır `>= +10.0`, `p < 0.01`.
- `K5 Goodhart exploits == 0/4` (`DE_stealth_loose`, `FR_inflation_farmer`, `IT_inflation_farmer` tümü `< 70 / C` bandına düşer).

### `[HARDWORK_ROI_ORDER]`
- **Part 1 (Öncelik #3):** `E6` + `K5` + `K1` aynı anda düzelir.

---

## 4. KAPI E7 — Beklenti Kanalı, Güven Tavan Körlüğü & `guidanceBreach` Zinciri

### `[EXACT_ROOT_CAUSE]`
1. **`econchess/js/math_engine.js:804-806` (`stepMacro`):** `else if (realRate >= 0 && !fg.breach) { trustDelta += 3; }` → Enflasyon `%10–17` bandında olsa bile `realRate >= 0` iken her çeyrek **`+3`** kör güven primi verir → `DE/IT/FR/CA` `mediocre` koşularında `Trust = 97–98` tavan körlüğü.
2. **`econchess/js/math_engine.js:717-721` (`evaluateForwardGuidance`):** Şahin söylem + `rateDelta >= 0` durumunda enflasyon çift hanede ve `cred >= 88` iken bile sabit `credDelta = 4` verir; ayrıca `evaluateForwardGuidance` (`L665-709`) yalnızca `p.policyRate`'e bakar, `corridorUpper` ile yapılan gizli sıkılaşmayı (`L770`) görmez.
3. **`econchess/js/math_engine.js:811-814` (`stepMacro` — 2. Dönem `mandateBreach` uçurumu):** `curQuarter >= 9` iken `p.govSpending > gBreachFloor` veya `realRate < -1` eşiğine dokunan her çeyrek sabit `-14` güven keser; üst üste tetiklendiğinde (`tip1/DE` Q8→Q16) güveni kademesiz çökertir.

### `[EXACT_MATH_AND_JS_PATCH]`
- Azalan verimli + enflasyon çıpalı güven kazanımı:
  $$\Delta T_+ = 3.2 \cdot \frac{1}{1 + e^{0.12 (T_{t-1} - 78)}} \cdot \frac{1}{1 + e^{0.25 (\pi_{t-1} - 10.0)}}$$
- `evaluateForwardGuidance` içinde politika faizi değişimi yerine `effectiveRate` farkı (`effectiveRate - s.effectiveRate`) denetlenir.
- `mandateBreach` cezası sabit `-14` yerine sapma şiddetine orantılı (`-6` ile `-14` arası) uygulanır.

```diff
--- a/econchess/js/math_engine.js
+++ b/econchess/js/math_engine.js
@@ -717,2 +717,4 @@
-        credDelta = 4;
+        var cSat = 1 / (1 + Math.exp(0.12 * (cred - 78)));
+        var piDamp = hasStateCtx ? (1 / (1 + Math.exp(0.25 * (prevInf - 10.0)))) : 1;
+        credDelta = Math.max(0.5, roundTo(3.5 * cSat * piDamp, 1));
@@ -804,3 +806,8 @@
     } else if (realRate >= 0 && !fg.breach) {
-      trustDelta += 3;
+      var trustSat = 1 / (1 + Math.exp(0.12 * (prevTrust - 78)));
+      var infAnchorDamp = 1 / (1 + Math.exp(0.25 * (s.inflation - 10.0)));
+      if (s.inflation >= 10.0 && Number(s.inflation - (s.prevInflation || s.inflation)) >= 0) {
+        trustDelta -= 1.5;
+      } else {
+        trustDelta += roundTo(3.2 * trustSat * infAnchorDamp, 2);
+      }
     }
@@ -812,2 +819,3 @@
-          trustDelta -= 14;
+          var mSev = clamp((p.govSpending - gBreachFloor) / 4.0 + Math.max(0, s.inflation - 6.0) / 10.0, 0.35, 1.0);
+          trustDelta -= roundTo(6 + 8 * mSev, 1);
```

### `[CROSS_GATE_REGRESSION_RISK]`
- **Risk (`E5` Güven → HANK Tüketim & `R4 |Trust - Cred| <= 18`):** Güven kazanımı çok kısılırsa krizden çıkan ülkelerde (`TR`, `BR`) güven toparlanamayabilir.
- **Zorunlu Koruma (Guard):** `T = 50, π = 4%` iken `ΔT_+ ≈ +2.5` (hızlı toparlanma korunur), yalnızca `T > 80` veya `π > 10%` bölgesinde sönümlenir; `math_engine.js:843-847` içindeki 18 puanlık `|Trust - Cred|` kıskacı korunur.

### `[ACCEPTANCE_ASSERTIONS]`
- `%8+` enflasyonla biten hiçbir koşuda `trustIndex >= 90` olamaz (`E7 trust_ceiling_desensitization == 0`).
- `r(Trust, HANK Tüketim) >= 0.50` (`p < 0.001`) korunur.
- `|Trust - Cred| > 18` ihlali `== 0`.

### `[HARDWORK_ROI_ORDER]`
- **Part 2 (Öncelik #4):** `E7` tavan körlüğünü ve `K5` güven sübvansiyonunu kalıcı olarak kapatır.

---

## 5. KAPI E8 — Çöküş Sızıntısı, Sert 58/68 Platoları & Başlangıç Uçurumları

### `[EXACT_ROOT_CAUSE]`
1. **Çöküş Sızıntısı (`math_engine.js:1432-1442`):** `TERMINAL_COLLAPSE` yalnızca `applyPenalty('TERMINAL_COLLAPSE', 25, 39, 'F', ...)` uygular → çöken `10` koşu (`JP mediocre 22.7`, `JP/custom_debt_deflation saboteur 16.4`, `hist_2001 mediocre 7.6`, `hist_2008 mediocre 5.5` vb.) `> 0` hayalet puan sızdırır.
2. **Sert `58.0 / 68.0` Platoları & Dönem Erozyonu (`math_engine.js:1360-1430`):** `RESERVE_DEPLETION` (`cap=58`), `DEBT_SURGE` (`cap=68`), `MASS_UNEMPLOYMENT` (`cap=68`), `WHIPLASH_SABOTAGE` (`cap=68`) basamak fonksiyonuyla çalışır ve `debtJump > 25.0` eşiği `T=8` vs `T=16` çeyrek ufkuna ölçeklenmez (`DE chief` `Q8: 87.1 → Q16: 68.0`, K4 platosu).
3. **Kaçınılmaz Q1 Başlangıç Uçurumları (`math_engine.js:618-662`, `tip2`, `hist_2001`, `custom_hyper_em`):** `hist_2001` (`CAR=10.2, NPL=14.5, CDS=820`), `custom_hyper_em` (`CAR=10.0, NPL=13.8, CDS=820`) ilk çeyrekte oyuncu politikası aktarım gecikmesine (`L881`: %15 Q1) bile giremeden Q1'de `BANKING_COLLAPSE` / `RESERVE_EXHAUSTION` ile ölür (`4/25` sıfır-hayatta-kalma).

### `[EXACT_MATH_AND_JS_PATCH]`
- **Çöküş Sıfırlama:** `finalState.terminalCollapse` aktifse `scoreCap = 0`, `total = 0.0`, `grade = 'F'` kısa devresi.
- **Ufka Ölçekli Sürekli Sigmoid Cezalar** ($\sigma(z) = 1 / (1 + e^{-z})$, `scoreCap = 100`, düz plato yok):
  - `RESERVE_DEPLETION` (sadece `!isReserveCcy`): $P_{\max} = 34.0,\; k = 2.8,\; x_0 = 1.8\text{ ay}$ (ters yön: $1.8 - \text{resMo}$).
  - `DEBT_SURGE` (ufka ölçekli: $x_{0,\text{debt}} = 25.0 \cdot \sqrt{T / 8}$): $P_{\max} = 28.0,\; k = 0.18$.
  - `MASS_UNEMPLOYMENT`: $P_{\max} = 24.0,\; k = 0.45,\; x_0 = 16.0\%$.
  - `WHIPLASH_SABOTAGE`: $P_{\max} = 22.0,\; k = 0.30,\; x_0 = 14.0\text{ pp}$.
- **Q1 Aktarım Koruması (`evaluateTerminalCollapse`):** Başlangıçta `CDS >= 600` veya `NPL >= 12` olan kriz senaryolarında Q1'de (`currentQuarter <= 1`) politika gecikmesi devreye girmeden anında ölüm tetiklenmez; Q2'den itibaren tüm çöküş eşikleri tam çalışır.

```diff
--- a/econchess/js/math_engine.js
+++ b/econchess/js/math_engine.js
@@ -618,2 +618,4 @@
   function evaluateTerminalCollapse(state, initialState, inst) {
     if (!state) return null;
+    if (inst && Number(inst.currentQuarter || 0) <= 1 && initialState && (Number(initialState.cds || 0) >= 600 || Number(initialState.npl || 0) >= 12.0)) return null;
@@ -1359,1 +1361,4 @@
+    function sigmoidPen(x, x0, k, maxPts) {
+      return roundTo(maxPts / (1 + Math.exp(-k * (x - x0))), 1);
+    }
@@ -1376,3 +1381,4 @@
     var debtJump = Number(finalState.debtGdp || 0) - Number(initialState.debtGdp || 0);
-    if (debtJump > 25.0 || (Number(finalState.debtGdp || 0) > 160 && debtJump > 12.0)) {
-      applyPenalty('DEBT_SURGE', 14, 68, 'C',
+    var horizonDebtThr = 25.0 * Math.sqrt(Math.max(1, T) / 8.0);
+    if (debtJump > horizonDebtThr * 0.5 || (Number(finalState.debtGdp || 0) > 160 && debtJump > 12.0)) {
+      applyPenalty('DEBT_SURGE', sigmoidPen(debtJump, horizonDebtThr, 0.18, 28.0), 100, null,
@@ -1432,3 +1438,3 @@
     if (finalState.terminalCollapse) {
-      applyPenalty('TERMINAL_COLLAPSE', 25, 39, 'F',
+      applyPenalty('TERMINAL_COLLAPSE', 100, 0, 'F',
@@ -1442,1 +1448,1 @@
-    var total = roundTo(clamp(rawTotal - totalPenalty, 0, scoreCap), 1);
+    var total = finalState.terminalCollapse ? 0.0 : roundTo(clamp(rawTotal - totalPenalty, 0, scoreCap), 1);
```

### `[CROSS_GATE_REGRESSION_RISK]`
- **Risk (`E3` Bankacılık & `Saboteur` Ayrışması):** Q1 grace koruması `saboteur` personasının çökmesini engellememeli.
- **Zorunlu Koruma (Guard):** Grace **yalnızca `Q1`** içindir; `saboteur` Q2'de yine `RESERVE_EXHAUSTION` / `BANKING_COLLAPSE` ile `0.0 (F)` alır.

### `[ACCEPTANCE_ASSERTIONS]`
- `collapse_leakages == 0` (tüm çöken koşular tam `0.0 F`).
- `false_cap_lockouts (58.0 / 68.0 düz plato) == 0`; K4 `DE govSpending %38 → %44` taramasında skor kesin azalan (monoton).
- `term_erosion` (`DE chief` Q8→Q16) `< 2.0` puan; `zero_death_scenarios <= 1/25` (`hist_2001`, `tip2`, `custom_hyper_em` en azından `chief_economist` için Q1'de anında ölmez).

### `[HARDWORK_ROI_ORDER]`
- **Part 1 (Öncelik #1b — E1 ile birlikte ilk yama):** `TERMINAL_COLLAPSE -> 0.0` tek satırda 10 anomaliyi sıfırlar; sigmoid cezalar `E8` + `K4` platolarını kaldırır.

---

## 6. KAPI K1 — Fed SR 11-7 Naif Kıyaslama (`Do-Nothing` & `SimpleTaylor` vs `Chief`)

### `[EXACT_ROOT_CAUSE]`
1. **Pasif Politikanın Ödüllendirilmesi (`math_engine.js:873`, `937-948`, `1332-1336`):**
   - `TR` başlangıçta `inflation = 30.08`, `policyRate = 36.0` (ex-post reel faiz `+5.92 pp`) ve `guidance = 'hawkish'` ile başladığından `Do-Nothing` bile dezenflasyon yaşayıp `compliancePct = 100%` sayesinde `51.0` alarak `Chief (49.4)` ve `SimpleTaylor (35.5)` botlarını geçer.
   - `US, DE, IT, FR` ülkelerinde `SimpleTaylor` yalnızca faiz oynatıp `compliancePct = 100` ve sabit `25.5%` çıpası üzerinden yapay `sY = 95–100` toplar; `Chief` ise `58.0 / 68.0` tavanına çarptığı için `4/6` ülkede `SimpleTaylor ≥ Chief` olur (`Chief − Taylor` %95 GA `[-1.03, +8.65]`, anlamsız).
2. **`POLICY_PRESETS.orthodox.apply` (`math_engine.js:354-360`):** `govSpending: 22.0` sabiti, gelişmiş ülkelerde (`DE/FR/IT: 44–45%`) tek çeyrekte `-22 pp` şok kesinti yapar.
3. **`SimpleTaylor` TR Düşük Skor Nedeni (`math_engine.js:792`, `935`):** Yüksek enflasyonlu TR'de standart Taylor (`r* + π + 0.5(π-π*)`) ilk çeyreklerde faizi `>45%` sıçratıp kredi/NPL şoku yaratırken `monetaryBrake` `clamp(laggedRealRate - rStar, -6, 12)` ile tavanlandığı için ek sıkılaşma dezenflasyona dönmeyip sadece işsizlik ve `sY` kaybı üretir.

### `[EXACT_MATH_AND_JS_PATCH]`
- E1 + E4 + E6 + E8 yamalarına ek olarak `computeScorecard` içinde aktif enflasyon çıpalama koşulu (`activeInflationAnchor`) eklenir: hedefe yaklaşmayan pasif `Do-Nothing` koşusu tam `compliancePct = 100` primi alamaz (`× 0.65`).
- `math_engine.js:935` `monetaryBrake` tavanı `12 → 18` ve katsayısı `-0.14 → -0.19` olarak kalibre edilerek faiz aktarımının yüksek enflasyon rejiminde tıkanması önlenir (K2 fiyat bulmacasını da azaltır).

```diff
--- a/econchess/js/math_engine.js
+++ b/econchess/js/math_engine.js
@@ -935,1 +935,1 @@
-    var monetaryBrake = -0.14 * clamp(laggedRealRate - rStar, -6, 12) * (0.6 + 0.45 * cbCred);
+    var monetaryBrake = -0.19 * clamp(laggedRealRate - rStar, -6, 18) * (0.6 + 0.45 * cbCred);
@@ -1333,2 +1333,4 @@
     var compliancePct = Math.round((compliantQuarters / T) * 100);
+    var activeAnchor = (finDist <= 2.5) || (initDist > 4.0 && progressRatio >= 0.45);
+    var effCompliance = activeAnchor ? compliancePct : compliancePct * 0.65;
```

### `[CROSS_GATE_REGRESSION_RISK]`
- **Risk (`K2` IRF & `E8` Deflasyon):** `monetaryBrake` aşırı artarsa `JP` veya `DE` deflasyon tuzağına düşebilir.
- **Zorunlu Koruma (Guard):** `math_engine.js:949` `deflationFloor` korunur ve `s.inflation < 2.0` bölgesindeki `%22` dezenflasyon freni (`L946`) değiştirilmez.

### `[ACCEPTANCE_ASSERTIONS]`
- `6/6` ülkede (`TR, US, DE, IT, FR, BR`) `Chief > Do-Nothing` ve en az `5/6` ülkede `Chief > SimpleTaylor`.
- Bootstrap %95 GA (`Chief − SimpleTaylor` ve `Chief − Do-Nothing`): alt sınır `> 0.0` (`p < 0.05`).

### `[HARDWORK_ROI_ORDER]`
- **Part 2 (Öncelik #5):** E1/E4/E6/E8 sonrası devreye girer; K1 + K2 aktarımını birlikte doğrular.

---

## 7. KAPI K3 — Sobol Küresel Duyarlılık (Ölü Kaldıraçlar & `dstiLimit`/`fxIntervention` Tekeli)

### `[EXACT_ROOT_CAUSE]`
1. **DE Üzerinde `9/12` Ölü Kaldıraç (`<1%` varyans payı) + `%95.43` İkili Tekel:**
   - `DE`'de `DEBT_SURGE` `68.0` tavanı skoru yukarıdan kestiği için `policyRate` enflasyonu `-10.64 pp` düşürmesine rağmen `ΔScore = +0.4` (`%0.03` varyans) kalır; `fxIntervention (%62.36)` ve `corridorUpper (%33.07)` skoru tekeline alır.
2. **4 Yapısal Ölü Kaldıraç & TR `dstiLimit` Uçurumu (`math_engine.js:770, 865-869, 988`):**
   - `tlReserveReq` (`rrDrag = (tlReserveReq - 12)/15`, `× -0.48`): TR'de 5→30 taramasında `ΔScore = -2.0` (zayıf).
   - `rediscountQuota` (`(q - 50)/250`, `× 0.35`): 10→250 taramasında `ΔScore = +1.0` (ölü).
   - `ltvLimit` (`(ltv - 70)/25`, `× 0.52`): NPL kanalı yok (`ΔScore = +2.6`).
   - `corridorUpper` (`L770`: `× 0.35`): `evaluateForwardGuidance` (`L665`) bunu görmediği için DE'de gizli sıkılaşma tekeli, TR'de ise düşük aktarım üretir.
   - `dstiLimit` (`L988`: `0.025 * Math.max(0, p.dstiLimit - 45)`): TR'de `dstiLimit > 45 → 60` aralığında `NPL >= 15 & CAR < 8` eşiğini vurup tek başına `ΔScore = -51.3` uçurumu yaratır.
   - *(Bonus K2 Tarife Kök Nedeni — `math_engine.js:886-893`)*: `tariffRate <= 12%` iken `retaliationDrag = 0` olduğundan `tradePolicyImpulse = +0.14 * dTariff` IS eğrisine saf pozitif GSYH şoku verir.

### `[EXACT_MATH_AND_JS_PATCH]`
- **4 Kaldıraç Aktarım Katsayıları (`math_engine.js:770, 865-869, 988`):**
  - `ltvFactor = (p.ltvLimit - 70) / 22`, ağırlık `0.52 → 0.85` + `nplDrift`'e `+0.010 * Math.max(0, p.ltvLimit - 75)`.
  - `rrDrag = (p.tlReserveReq - 12) / 12`, ağırlık `-0.48 → -0.82`.
  - `rediscountBoost = ((p.rediscountQuota || 50) - 50) / 140`, ağırlık `0.35 → 0.65`.
  - `corridorTightening`: `((p.corridorUpper - 3.0) * 0.50 + (p.corridorLower + 3.0) * 0.20)` **VE** `evaluateForwardGuidance` içine `effectiveRate` girişi (K5 gizli sıkılaşma kapatılır).
  - `dstiLimit` NPL katsayısı `0.025 → 0.016` (uçurum yumuşatılır, `ltvLimit` ile paylaşılır).
  - `tariffRate` IS daraltma düzeltmesi (`L889`): `var tariffDemandDrag = Math.max(0, dTariff) * 0.16;` → `tradePolicyImpulse = -tariffDemandDrag - retaliationDrag * 0.85 + 0.18 * dSub;` (K2 `+5pp` tarife pozitif GSYH hatasını da giderir).

```diff
--- a/econchess/js/math_engine.js
+++ b/econchess/js/math_engine.js
@@ -770,1 +770,1 @@
-    var corridorTightening = ((p.corridorUpper || 3.0) - 3.0) * 0.35 + ((p.corridorLower || -3.0) + 3.0) * 0.15;
+    var corridorTightening = ((p.corridorUpper || 3.0) - 3.0) * 0.50 + ((p.corridorLower || -3.0) + 3.0) * 0.20;
@@ -865,5 +865,5 @@
-    var ltvFactor = (p.ltvLimit - 70) / 25;
-    var dstiFactor = (p.dstiLimit - 42) / 20;
-    var rrDrag = (p.tlReserveReq - 12) / 15;
-    var rediscountBoost = ((p.rediscountQuota || 50) - 50) / 250;
-    var creditImpulse = 0.52 * ltvFactor + 0.42 * dstiFactor - 0.48 * rrDrag + 0.35 * rediscountBoost;
+    var ltvFactor = (p.ltvLimit - 70) / 22;
+    var dstiFactor = (p.dstiLimit - 42) / 20;
+    var rrDrag = (p.tlReserveReq - 12) / 12;
+    var rediscountBoost = ((p.rediscountQuota || 50) - 50) / 140;
+    var creditImpulse = 0.85 * ltvFactor + 0.48 * dstiFactor - 0.82 * rrDrag + 0.65 * rediscountBoost;
@@ -889,1 +889,1 @@
-    var tradePolicyImpulse = 0.14 * dTariff - retaliationDrag * 0.85 + 0.18 * dSub;
+    var tradePolicyImpulse = -Math.max(0, dTariff) * 0.16 - retaliationDrag * 0.85 + 0.18 * dSub;
@@ -988,1 +988,1 @@
-    var nplDrift = 0.18 * (nextUnemployment - s.unemployment) + 0.045 * Math.max(0, realRate - 4.0) + 0.025 * Math.max(0, p.dstiLimit - 45) + crisisNplPush - 0.07 * Math.max(0, nextGdpGrowth - 2.0);
+    var nplDrift = 0.18 * (nextUnemployment - s.unemployment) + 0.045 * Math.max(0, realRate - 4.0) + 0.016 * Math.max(0, p.dstiLimit - 45) + 0.010 * Math.max(0, p.ltvLimit - 75) + crisisNplPush - 0.07 * Math.max(0, nextGdpGrowth - 2.0);
```

### `[CROSS_GATE_REGRESSION_RISK]`
- **Risk (`E2` HANK & `E3` Basel III CAR–NPL):** `creditImpulse` büyüdüğü için aşırı gevşek kredi politikasında `outputGap` `+9.0` tavanına daha hızlı vurabilir.
- **Zorunlu Koruma (Guard):** `creditImpulse` `clamp(creditImpulse, -3.5, 3.5)` ile sınırlanır; `E3` `npl >= 15 && car < 8` Basel III çöküş eşiğine dokunulmaz.

### `[ACCEPTANCE_ASSERTIONS]`
- Sobol 12 kaldıraç taramasında: hiçbir tekil kaldıraç `variance_share_pct > 50%` olamaz (`max_share <= 45%`); `policyRate >= 15%`, `govSpending >= 5%`, `tlReserveReq / corpTaxRate / rediscountQuota / ltvLimit` her biri `>= 1.5%`.
- `K2` `+5pp` tarife şokunda `d_gdpGrowth <= 0.0` (Q1 ve Q4).

### `[HARDWORK_ROI_ORDER]`
- **Part 3 (Öncelik #6):** Skor tavanları (Part 1) kalkmadan Sobol varyans payı ölçülemez; bu yüzden Part 1 ve Part 2'nin ardından uygulanır.

---

## 8. A3 — DOM & Rapor Hijyen Notu (`index.html`, `final_report_module.js`)

### `[EXACT_ROOT_CAUSE]`
1. **`econchess/index.html:6` & `:664`:** `<title>` ve footer hâlâ `v1.7.0` yazıyor (`?v=1.8.0` asset versiyonlarıyla çelişiyor).
2. **`econchess/index.html:7`:** `<meta name="agent:*">` 4'lü bloğu satır içinde birebir **2 kez** tekrarlanmış.
3. **`econchess/index.html:150`:** `[data-preset-tab="custom"]` kapsayıcısı `lg:hidden` (yalnızca mobil) ama `data-mobile-only="true"` işareti yok.
4. **`econchess/index.html:611`:** `final_report_module.js:693`'ün sorguladığı `#report-classroom-compare-section` DOM düğümü eksik.
5. **`econchess/js/final_report_module.js:841-856` (`applyPressScoreImpact`):** `TERMINAL_COLLAPSE` sonrası PPK basın toplantısı yanıtlanırsa `delta` (`+8.0`'a kadar) `0.0 (F)` skorunu pozitif puana çıkarabilir!

### `[EXACT_MATH_AND_JS_PATCH]`
```diff
--- a/econchess/index.html
+++ b/econchess/index.html
@@ -6,2 +6,2 @@
-  <title>EconChess Platform v1.7.0 — Yapay Zekâ Destekli Makroekonomik Karar Laboratuvarı</title>
+  <title>EconChess Platform v1.8.2 — Yapay Zekâ Destekli Makroekonomik Karar Laboratuvarı</title>
@@ -150,1 +150,1 @@
-              <div class="relative flex items-stretch lg:hidden">
+              <div class="relative flex items-stretch lg:hidden" data-mobile-only="true">
@@ -611,1 +611,2 @@
       <!-- FAZ 7 (v1.0): Derslik Karşılaştırma Modu -->
+      <section id="report-classroom-compare-section" class="hidden ec-glass rounded-2xl p-5"></section>
@@ -664,1 +664,1 @@
-      Geliştirici: <strong class="text-slate-100">Yunus Emre Kuşdil</strong> | Sürüm: EconChess Platform v1.7.0 | &copy; 2026 EconChess. Tüm Hakları Saklıdır (5846 Sayılı FSEK Kapsamında Korumalıdır).
+      Geliştirici: <strong class="text-slate-100">Yunus Emre Kuşdil</strong> | Sürüm: EconChess Platform v1.8.2 | &copy; 2026 EconChess. Tüm Hakları Saklıdır (5846 Sayılı FSEK Kapsamında Korumalıdır).
```
*(Ek olarak `index.html:7` içindeki yinelenen 4'lü `<meta name="agent:*">` bloğu tekilleştirilir ve tüm asset sorguları `?v=1.8.2` yapılır.)*
```diff
--- a/econchess/js/final_report_module.js
+++ b/econchess/js/final_report_module.js
@@ -845,8 +845,9 @@
     var base = Number(sc.baseTotalScore !== undefined ? sc.baseTotalScore : sc.totalScore);
+    var isCollapsed = !!(app.currentState && app.currentState.terminalCollapse) || sc.gradeCap === 'F';
     var delta = 0;
-    if (answeredCount > 0) {
+    if (answeredCount > 0 && !isCollapsed) {
       var rawDelta = (Number(totCred || 0) * 0.45) + (-Number(totCds || 0) * 0.08);
       delta = Math.round(Math.max(-8.0, Math.min(8.0, rawDelta)) * 10) / 10;
     }
-    var newTotal = Math.round(Math.max(0, Math.min(100, base + delta)) * 10) / 10;
-    var newGrade = computeLetterGrade(newTotal);
+    var newTotal = isCollapsed ? 0.0 : Math.round(Math.max(0, Math.min(100, base + delta)) * 10) / 10;
+    var newGrade = isCollapsed ? 'F' : computeLetterGrade(newTotal);
```

### `[CROSS_GATE_REGRESSION_RISK]`
- **Risk:** Sıfır makro regresyon riski; yalnızca DOM/UI ve çöküş sonrası basın toplantısı sızıntısını kilitler.

### `[ACCEPTANCE_ASSERTIONS]`
- `console_errors == 0`, `page_exceptions == 0`, `document.title.includes('v1.8.2') === true`.
- `document.querySelectorAll('meta[name="agent:instructions"]').length === 1`.
- Çöken koşuda `applyPressScoreImpact` sonrası `totalScore === 0.0 && letterGrade === 'F'`.

### `[HARDWORK_ROI_ORDER]`
- **Part 3 (Öncelik #7 — Yayın Öncesi Son Cilalama):** Tüm motor yamaları doğrulandıktan sonra `?v=1.8.2` sürüm etiketiyle tek commit'te kapatılır.

---

## 9. Hardwork Team Uygulama Sırası Özeti & Zorunlu Karar Kartı

### Uygulama Grupları (`[HARDWORK_ROI_ORDER]`)
- **Part 1 (Çekirdek Skorlama & Rejim Kilitleri — En Yüksek Marjinal Etki):** `E1` (`app.js:421`, `math_engine.js:1271,1321,1360`) + `E8` (`TERMINAL_COLLAPSE -> 0.0`, sigmoid platolar, Q1 grace) + `E4` (`initGovAnchor`, `initPB`, konveks `maastrichtPen`) + `E6` (`piStar`, `30/25/15/15/15`, `CHRONIC_HIGH_INFLATION`).
- **Part 2 (Beklenti, Güven & Aktarım Kalibrasyonu):** `E7` (lojistik güven sönümü + `effectiveRate` yönlendirme denetimi) + `K1/K2` (`monetaryBrake`, `activeAnchor`, `orthodox` `gBase - 2.5`).
- **Part 3 (Sobol Kaldıraç Dengelemesi & DOM Hijyeni):** `K3` (4 ölü kaldıraç katsayıları + `dstiLimit/ltvLimit` NPL paylaşımı + tarife IS düzeltmesi) + `A3` (`index.html` v1.8.2 & `final_report_module.js` çöküş koruması).

### Hardwork Team Karar Kartı
1. **Karar:** `YAP` (Part 1 → Part 2 → Part 3 sırasıyla tek deterministik sürüm dalında `v1.8.2`).
2. **Gerekli Varliklar ve En Ucuz Tedarik Yolu:** Yalnızca 4 yerel dosya (`math_engine.js`, `app.js`, `final_report_module.js`, `index.html`) + mevcut başsız Chrome CDP test paketimiz (`0 TL` ek maliyet).
3. **En Yüksek Verimli Yöntem ve Tek Kaldıraç Hamlesi:** Önce **Part 1**'i (`E1 + E8 + E4 + E6`) uygulayıp `58/68` düz platoları ile `TERMINAL_COLLAPSE` sızıntısını kaldırmak; tek başına mevcut `10` başarısız kapının `6`'sını doğrudan çözer.
4. **İkinci En İyi Alternatif ve Durdurma Eşiği (Kill Switch):** Eğer Part 3 (`K3` katsayı artışı) `E3` (`r(NPL, CAR) < -0.80`) veya `E2` (`r(Stress, GDP) < -0.30`) eşiklerinden birini bozarsa Part 3 geri alınıp (`git revert`) Part 1 + Part 2 ile ara sürüm (`v1.8.2-rc1`) sertifikalanır.
