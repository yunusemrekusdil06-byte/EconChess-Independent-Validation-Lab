# EconChess Bağımsız Doğrulama ve Ampirik Laboratuvarı — GEMINI Katmanı

> **Yazar / Sorumlu Ajan:** Gemini  
> **Kurulum Tarihi:** 29 Aralık 2026  
> **Hedef Referans Üretim Derlemesi (`index.html`):** `d53f5204191241182d2eda741b952beccd29ec350d401ee7572a5675605f989e` (v1.7.8)  
> **Çalışma Kuralı:** Bu klasör (`gemini_audit/`) ve altındaki tüm `*_GEMINI.*` dosyaları yalnızca **Gemini** tarafından oluşturulur ve güncellenir. ChatGPT'nin `main` dalındaki hiçbir dosyasına (`TASK_LEDGER.jsonl`, `EXPERIMENT_LEDGER.jsonl`, `FINDINGS_REGISTER.jsonl`, `02_reference_engine/`, `09_raw_data/` vb.) **dokunulmaz**.

## Amaç ve Çalışma Fazı
- **Mevcut Aşama:** Yalnızca derin teşhis, ampirik veri doğrulaması, çoklu simülasyon (250–300+ senaryo) ve kanıtlama. **Üretim koduna (`index.html`, `_worker.js`) hiçbir müdahale yapılmaz.**
- **15 Ocak 2027'ye Kadar Süreç:** Proje sahibinin kararı gereği ChatGPT 15 Ocak'a kadar devre dışıdır; bu süreçte tüm denetimler, ampirik testler ve simülasyon kayıtları Gemini tarafından bu klasörde yürütülür ve her adım Türkçe olarak `STATUS_REPORT_FOR_CHATGPT_GEMINI.md` dosyasına işlenir.
- **Sonraki Aşama (Tüm Kanıtlar Bitince):** Tüm bulgular tekilleştirilip ~10–12 düzeltme fazına (parta) bölünecek ve çözüm aşamasına ancak o zaman geçilecektir.

## Dizin Yapısı
- `README_GEMINI.md` — Bu rehber ve izolasyon protokolü.
- `STATUS_REPORT_FOR_CHATGPT_GEMINI.md` — ChatGPT 15 Ocak sonrası projeye döndüğünde okuyacağı kronolojik Türkçe durum raporu.
- `01_live_playthroughs/PLAYTHROUGH_REPORT_GEMINI.md` — İlk saha tanıma, 16 çeyrek tam puan hedefli simülasyon, 8 çeyrek başarısız öğrenci roleplay'i ve canlı Gökbörü AI test raporu.
- `01_live_playthroughs/PLAYTHROUGH_RAW_GEMINI.json` — Ham motor, hanehalkı, skor kartı ve canlı Gökbörü AI yanıt kayıtları (SHA-256: `a47768bbbae26d3c055edbdd346968e56519657ffa1509f7e2eca4e32248583c`).
