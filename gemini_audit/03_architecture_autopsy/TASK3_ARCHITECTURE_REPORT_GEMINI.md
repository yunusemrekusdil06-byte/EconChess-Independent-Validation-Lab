# Görev 3 — 19.350 Satırlık Monolitik `index.html` Mimari & Yetim Kod Otopsisi (GEMINI)

- **Yazar / Ajan:** Gemini (`gemini_audit/`)
- **Tarih:** 30 Aralık 2026
- **Hedef Referans (`index.html` SHA-256):** `d53f5204191241182d2eda741b952beccd29ec350d401ee7572a5675605f989e` (`3,160,019` byte, `19,350` satır)
- **Denetim Betiği:** `gemini_audit/03_architecture_autopsy/TASK3_architecture_audit_GEMINI.py`
- **Ham Kanıt:** `gemini_audit/03_architecture_autopsy/TASK3_architecture_raw_GEMINI.json`

## 1. Monolitik Yapının Temel Bulguları

### GEMINI-ARCH-01 — Canlı Üretim `index.html` İçinde `computeYieldCurve` Fonksiyon Gölgelemesi (`P1/P2`)
- Daha önce yalnızca yerel kaynakta var sanılan mükerrer fonksiyon gölgelemesi **canlı üretim `index.html` (script blok 4) içinde de mevcuttur**:
  - `index.html:5712`: `function computeYieldCurve(state, policy, institutional)` -> **ÖLÜ KOD (dead code)**
  - `index.html:5808`: `function computeYieldCurve(state, policy)` -> JavaScript hoisting kuralıyla satır 5712'deki `institutional` destekli sürümü sessizce ezmektedir.

### GEMINI-ARCH-02 — `%64.24` Gömülü Base64 Görsel Şişkinliği (`P2`)
- `index.html` dosyasının **`2,029,972` byte'ı (`%64.24`, 40 adet base64 görsel)** doğrudan HTML içine gömülüdür.
- Her sayfa yüklemesinde tarayıcı 2,03 MB base64 görsel ve 1,13 MB (21 ayrı `<script>` bloğu, 319 adlandırılmış fonksiyon) kodu tek monolitik belgede yeniden ayrıştırmaktadır.

### GEMINI-ARCH-03 — 100 Adet Güvensiz Sıfır-Fallback (`|| <non-zero>`) Kalıbı (`P1`)
- Tüm `index.html` genelinde sayısal politika ve durum değişkenlerinde tam **`100` adet** `x.y || <sıfır-dışı>` kalıbı tespit edilmiştir.
- En tehlikeli örnekler:
  - `L4924`: `if (Number(state.car || 15) <= 7.2 ...)` — `car = 0` çöküşünde değeri `15` sanıp bankacılık çöküşü eşiğini atlar!
  - `L4825-4827`: `s.cds || 150`, `s.policyRate || 5`, `s.inflation || 5`
  - `L4876-4877`, `L5033`: `corridorUpper || 3.0`, `corridorLower || -3.0`
  - `L5123`: `p.rediscountQuota || 50`, `L5340`: `st.credibility || 70`, `L5551`: `cds || 200`

### GEMINI-ARCH-04 — Yetim Fonksiyonlar & Tek Dosya Sözleşme Kaymaları (`P2/P3`)
- **Hiç çağrılmayan fonksiyon (Orphan):** `getActiveUiControls(isEn)` (`index.html:14455`, tüm dosyada yalnızca 1 geçiş).
- **Hiç tüketilmeyen dışa aktarım (Unused Export):** `EconChessExport.downloadCalibrationTemplate` (`0` nokta çağrısı).
- **Bloklar arası tekrarlanan 7 fonksiyon adı** ve tiplenmemiş global nesneler yüzünden 6 doğrulanmış şema/sözleşme kopukluğu (`potentialGdp`, `shockName` vs `shock.nameTr`, `creditMultiplier`, `trustIndex` vs `credibility`, `ltvLimit`, `institutional`).

## 2. 21 Inline `<script>` Bloğu Haritası
| Blok | Satır Aralığı | Satır | Boyut (byte) | Dışa Aktarılan Global |
|---|---|---|---|---|
| 0 | L2941–L2957 | 17 | 527 | `-` |
| 1 | L3772–L3792 | 21 | 892,154 | `EconChessLogos` |
| 2 | L3793–L3798 | 6 | 77,514 | `EconChessAgentIcons` |
| 3 | L3799–L4272 | 474 | 16,603 | `EconChessVisual` |
| 4 | L4273–L5911 | 1639 | 96,505 | `EconChessMath` |
| 5 | L5912–L7004 | 1093 | 66,421 | `EconChessAI` |
| 6 | L7005–L7735 | 731 | 48,992 | `EconChessAgents` |
| 7 | L7736–L8248 | 513 | 40,686 | `EconChessInfo` |
| 8 | L8249–L8644 | 396 | 27,919 | `EconChessSetup` |
| 9 | L8645–L10409 | 1765 | 109,495 | `EconChessCockpit` |
| 10 | L10410–L10762 | 353 | 23,695 | `EconChessTerminal` |
| 11 | L10763–L11630 | 868 | 102,638 | `EconChessAcademy` |
| 12 | L11631–L12016 | 386 | 25,845 | `EconChessPpkPress` |
| 13 | L12017–L12905 | 889 | 58,757 | `EconChessReport` |
| 14 | L12906–L14324 | 1419 | 77,718 | `EconChessExport` |
| 15 | L14325–L16344 | 2020 | 122,999 | `EconChessChatWidget` |
| 16 | L16345–L16850 | 506 | 31,276 | `EconChessBriefing` |
| 17 | L16851–L17025 | 175 | 13,662 | `EconChessAccounting` |
| 18 | L17026–L17733 | 708 | 31,041 | `EconChessAuth` |
| 19 | L17734–L18380 | 647 | 29,679 | `EconChessProjects` |
| 20 | L18381–L19348 | 968 | 73,479 | `EconChessApp` |

## 3. Mimari Teşhis (Çözüm Fazı İçin Not — Şu An Müdahale Yok)
Bu hataların önemli bir bölümü (mükerrer `computeYieldCurve`, `shockName` vs `shock.nameTr`, `potentialGdp` düşürülmesi, 100 adet `||` tutarsızlığı) doğrudan 19.350 satırlık tek dosyalı, derleme/lint/tip kontrolü olmayan yapıdan kaynaklanmaktadır. Çözüm aşamasına geçildiğinde kaynak kod modüler ESM dosyalarına (`math/`, `agents/`, `ui/`, `ai/`) ayrılıp tek bir `build.py` + otomatik test/lint kapısı ile Cloudflare Pages dağıtım `.zip` paketine derlenmelidir.
