# F0-M38 — Risk Pusulası ve Erken Uyarı Sistemi Bağımsız Denetim Raporu (GEMINI)

- **Yazar / Ajan:** Gemini (İzole `gemini_audit/` katmanı)
- **Tarih:** 29 Aralık 2026
- **Hedef Referans Motor (`index.html` SHA-256):** `d53f5204191241182d2eda741b952beccd29ec350d401ee7572a5675605f989e`
- **Test Betiği:** `gemini_audit/02_f0_m38_risk_compass/F0-M38_test_GEMINI.cjs` (`24/24` bağımsız kontrol PASS, `0` hata)
- **Ham Kanıt:** `gemini_audit/02_f0_m38_risk_compass/F0-M38_raw_GEMINI.json`
- **Üretim Müdahalesi:** Yok (salt okunur denetim).

## 1. İncelenen Bileşenler ve Kaynak Satırları
- **Motor:** `computeLiveRiskCompass(currentState, candidatePolicy, institutional)` (`index.html:5736-5750`)
- **Kokpit UI:** `renderLiveRiskCompassAndDissent(app)` (`index.html:8781-8833`)
- **Gökbörü AI Teşhis Katmanı:** `computeRootCauseDiagnostics(st, pol, isEn)` (`index.html:14560-14601`)

## 2. Kanıtlanan 5 Yeni Yapısal ve Yazılımsal Hata

### GEMINI-M38-01 — `govSpending = 0` Sessiz Varsayılan Kırılması (`P1`)
- **Satır:** `index.html:5741` (`Number(p.govSpending || 26) - 26.0`) ve `index.html:14586/14590`.
- **Kanıt:** `govSpending = 0.01` iken `inflationPressure = 5, recessionRisk = 87` üretilirken, `govSpending = 0` girildiğinde `||` operatörü yüzünden değer sessizce `26`'ya dönmekte ve sonuç **`inflationPressure = 52 (+47 puan sıçrama), recessionRisk = 48 (-39 puan sıçrama)`** olmaktadır.

### GEMINI-M38-02 — `policyRate = 0` Anında Aynı UI Kutusu İçinde Kendini Yalanlama (`P1`, `EC-F014` Genişletmesi)
- **Satır:** `index.html:5739` (`p.policyRate || s.policyRate`) vs `index.html:8789` (`polC.policyRate !== undefined ? polC.policyRate : ...`).
- **Kanıt:** Türkiye profilinde (`s.policyRate = 36, inflation = 30.08`) kullanıcı politika faizini `0`'a çektiğinde:
  - Motorun sayısal göstergesi `policyRate = 0`'ı yok sayıp `36` ile hesaplar: **`Enflasyon Baskısı 51/100, Finansal İstikrar 74/100`** (oysa gerçek nullish değer **`98/100` ve `8/100`** olmalıdır!).
  - Aynı anda Kokpit UI suflesi (`L8789`) `0`'ı doğru okuyup aynı çubuğun altına **"Kaynak: Reel faiz negatif (-30.1p)"** yazar. Gökbörü AI (`L14566`) da aynı anda `financialStability: 74` verirken negatif reel faiz (`-30.1 puan`) ve ani faiz değişimi (`-36 puan`) uyarısı ekler.

### GEMINI-M38-03 — Eşik Uçurumları / Süreksizlikler (`P2`)
- **Enflasyon = 10 Eşiği (`L5742`):** `inflation = 10.00` iken `inflationPressure = 43`, `inflation = 10.01` iken **`61` (+18 puan anlık sıçrama)**.
- **Reel Faiz = 0 Eşiği (`L5744`):** `realRate = 0.00` iken `financialStability = 82`, `realRate = -0.01` iken **`66` (-16 puan anlık çöküş)**.

### GEMINI-M38-04 — Sistemik Kriz Göstergelerine %100 Körlük ve Yetim Parametre (`P0/P1`)
- **Satır:** `index.html:5736-5750`.
- **Kanıt:** Sağlıklı bir başlangıç ekonomisinde (`inflationPressure=43, recessionRisk=32, financialStability=82`) aşağıdaki 5 ekstrem çöküş ayrı ayrı enjekte edildiğinde 3 göstergenin tamamı **`%100` özdeş (`43 / 32 / 82`)** kalmaktadır:
  1. **Bankacılık Çöküşü:** `car = 6.0` (vs `22.0`) -> `43 / 32 / 82`
  2. **Ödemeler Dengesi / Rezerv Çöküşü:** `fxReserves = 3.0, reserveMonths = 0.1, currentAccount = -14.0, fxRate = 240` -> `43 / 32 / 82`
  3. **Egemen Borç Krizi:** `debtGdp = 265.0, budgetBalance = -18.0` -> `43 / 32 / 82`
  4. **Büyük Buhran:** `gdpGrowth = -12.0, outputGap = -11.0` -> `43 / 32 / 82`
  5. **Tüm Makro-İhtiyati Araçlar & Kurumsal Kalite (`institutional`):** `tlReserveReq=40, ltvLimit=20, dstiLimit=15, fxIntervention=-25, tariffRate=45, guidance='hawkish'` ve `institutional` parametreleri -> `43 / 32 / 82` (`institutional` parametresi fonksiyon içinde hiç kullanılmıyor — ölü parametre).

### GEMINI-M38-05 — Sabit `%26` Maliye Çıpası Çarpıtması (G20 Çelişkisi) & Üçlü Eşik Uyumsuzluğu (`P1`)
- **G20 Çarpıtması (`L5741`):** Tüm ülkelerde nötr kamu harcaması sabit `26.0%` kabul edildiği için, daha simülasyon başlamadan:
  - Enflasyonu **`%30.08`** olan **Türkiye'nin** enflasyon baskısı **`51/100`** (orta/sarı) görünürken,
  - Enflasyonu **`%0.6`** olan **Çin'in `56/100`**, **`%2.5`** olan **Japonya'nın `78/100`**, **`%2.6`** olan **Almanya'nın `82/100`**, **`%2.8`** olan **Fransa'nın `84/100`** (kırmızı alarm!) çıkmaktadır!
- **Üçlü Eşik Uyumsuzluğu:** `npl = 4.49, cds = 219, dRate = +2.95, unemployment = 9.8, govSpending = 22` ara bölgesinde motor `financialStability`'yi **`67/100`**'e düşürdüğü halde (`< 68`), Kokpit UI suflesi (`npl>4.5, cds>220, |dRate|>=3.0`) **0 sürücü** gösterip tamamen sessiz kalmakta, Gökbörü AI (`npl>3.5, cds>180, |dRate|>=2.0`) ise **3 finansal + 2 resesyon sürücüsü** listelemektedir.

## 3. Semantik Değerlendirme (Puan vs Olasılık)
- `computeLiveRiskCompass` olasılık (probability) üretmez; `[5,98]` ve `[8,98]` aralığına kırpılmış ağırlıklı sezgisel puan (heuristic score) üretir. UI bunu `X/100` olarak gösterir ancak `stepMacro`'nun 2 çeyreklik aktarım gecikmesi veya terminal çöküş kurallarıyla hiçbir bağlantısı yoktur.
