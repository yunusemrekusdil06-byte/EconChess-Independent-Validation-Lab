# EconChess v1.8.1 — Bağımsız 9 Denetmenli Kurumsal Doğrulama Arşivi (`independent_audit_75_v181/`)

- **Canlı Hedef:** `https://econchess.com.tr/` (`v1.8.1`)
- **Birleşik SHA-256 Mührü:** `21821bdaecf133d2013c38818df6b2e400e8f174328ea9cd641a09872b98d277` (`22/22` dosya, `2,050,993` bayt)
- **Toplam Gerçek Başsız Chromium CDP DOM Koşusu:** **`416`** (`75` tam matris + `341` Kırmızı Takım, `0` JS hatası, `0` NaN/Inf)
- **Nihai Karar:** **`KESİN RED (REJECT)`** — `16/23 PASS` (`%69.6`), `6 FAIL` + `1 PARTIAL_FAIL` (`%30.4`) | 9 Denetmen Oyu: **`8 REJECT`, `1 PASS`, `0 CONDITIONAL_PASS`** (v1.8.0: `13/23 PASS`, `10/23 FAIL`)

## Klasör Yapısı

- `sha256_manifest_v181.json` — Canlı `v1.8.1` çift geçişli SHA-256 kaynak mührü (`22/22` dosya)
- `consolidated_75_bootstrap_ci.json` — 75/75 tam matris konsolide 2.000-Bootstrap `%95` GA çıktısı
- `faz_01/` — 10 G20 × 3 Persona (`30` koşu + Q16), Alfa/Beta raporları ve Faz 1 raporu
- `faz_02/` — 6 Arketip × 3 Persona (`18` koşu + Q16), Alfa/Beta raporları ve Faz 2 raporu
- `faz_03/` — 4 Tarihsel Kriz × 3 Persona (`12` koşu), Alfa/Beta raporları ve Faz 3 raporu
- `faz_04/` — Kırmızı Takım Laboratuvarı (`K1–K5`, `341` gerçek DOM koşusu) ve Faz 4 raporu
- `faz_05/` — 5 Özel Stres Ülkesi × 3 Persona (`15` koşu), Alfa/Beta raporları ve Faz 5 raporu
- `subagents/` — Blok 2 Yerleşik 3 Paralel Alt-Ajan bağımsız denetim raporları (`SUBAGENT_01`–`03`)
- `court_lab/blind_jury_5api_verdicts.json` — Blok 3 Harici 5 LLM API Kör Jüri ham oyları ve gerekçeleri
- `court_lab/ECONCHESS_V181_9AUDITOR_INSTITUTIONAL_CERTIFICATION_REPORT.md` — **Nihai 9 Denetmenli 23-Kapı Kurumsal Sertifikasyon Raporu**
