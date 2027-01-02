<!-- ZORUNLU ARAÇ ENVANTERİ — HER PART VE HER AJAN BAŞLANGICINDA OKUNUR -->
> **ZORUNLU KURUMSAL ARAÇ ENVANTERİ VE OTOMASYON KİLİDİ (ASLA UNUTULMAYACAK)**
> - **Görsel Regresyon & Gerçek Cihaz (4-Matris Kilidi):** **BrowserStack Percy** (aylık 5.000 ekran görüntüsü — logo kavisi, renk, açık/koyu tema, TR/EN, mobil/masaüstü piksel kaybını anında yakalar) + **BrowserStack Automate & Live** (2 Ocak 2028'e kadar gerçek iOS/Android/Masaüstü testleri).
> - **Merkezi API ve Gizli Anahtar Güvenliği:** **Doppler Team** (0$/ay, 250 proje → GitHub Actions Secrets senkronu) + **1Password** (kişisel kasa). API anahtarı asla koda, GitHub dosyasına veya loglara yazılmaz.
> - **Otomatik Mekanik CI & Kod Kapsamı:** **GitHub Actions** (`.github/workflows/econchess-ci.yml` — `v3-dev` dahil) + **Codecov Developer** (250 yükleme/30 gün, `lcov.info`).
> - **Özellik Bayrağı (Sıfır Riskli Geçiş):** **ConfigCat Student** (1.000 feature flag — yeni vergiler, 2. Dönem, MB vs. Hazine ve Amfi Modu kontrollü aç/kapa).
> - **Canlı Hata & Oturum İzleme:** **Sentry Sponsored Team** (50K hata, 500 session replay, `observability.js`) + **Sentry Seer** ($5 kredi).
> - **Ağır Bilimsel Hesaplama & Bulut:** **Camber Student** (40 CPU saat/ay — Part 4/7 Monte Carlo, `N=8.000` panel, Sobol, Bootstrap %95 CI) + **Microsoft Azure for Students** ($100 kredi — yalnız Part 5+ ihtiyaç halinde; harcama şu an $0).
> - **Kural:** Hesap açılması ≠ teknik entegrasyon; her aracın çalıştığı mekanik testle kanıtlanır.

# EconChess v3.0 — Yetkili Master Devir ve Mimari Protokolü

> **Sürüm:** `v3.0-blueprint` | **Tarih:** 2 Ocak 2027 | **Kaynak Dal:** `v3-dev` (Canlı `main` ve `econchess.com.tr` **ZERO-TOUCH** koruma altındadır)  
> **Amaç:** Hem proje sahibi için sade Türkçe yönetim rehberi hem de yeni açılan AI sohbet oturumları / paralel yapıcı-denetmen ajanlar için makinece okunabilir tek yetkili teknik sözleşme (*Single Source of Truth*).

---

## BÖLÜM 1 — SADE TÜRKÇE YÖNETİM VE KARAR ÖZETİ

### 1.1. Tek Yönetim ve Onay Kapısı Kuralı
- Süreci yalnızca proje sahibi yönetir, nihai kararları proje sahibi verir, otonom çok-ajanlı mimari uygular.
- Hiçbir Part, proje sahibinin açık **"Part X kabul edildi, Part X+1'e geç"** onayı gelmeden bir sonraki Parta geçemez.
- Gün/hafta takvimi dayatılmaz; kalite kapıları ve görsel/sayısal kanıtlar esastır.

### 1.2. Sıfır Riskli Dal İzolasyonu (Canlı Siteye Asla Dokunulmaz)
- `main` dalı ve **`econchess.com.tr`** adresi tüm geliştirme süresince dokunulmazdır (`v2.1.6-production-backup` etiketiyle yedeklenmiştir).
- Tüm geliştirme **`v3-dev`** dalı (ve alt Part dalları) üzerinde yapılır; Cloudflare Pages/Workers Preview URL (ör. `v3-dev.econchess.pages.dev` veya `v3.econchess.com.tr`) üzerinden canlı test edilir.
- Çok oyunculu test odaları `ENV=staging` ve `STG-` önekiyle izole çalışır.
- Tüm Partlar ve Bağımsız Laboratuvar denetimi (A1–A5, B0–B4, E1–E8, K1–K5) bitip proje sahibi son onayı verince `v3-dev` kontrollü birleştirmeyle `main` dalına alınır.

### 1.3. Kesinleşen Tasarım, Sekme İsimleri ve UI-First Sırası
- **Mevcut Giriş, Ülke Seçim ve Brifing Ekranları:** Birebir korunur, değiştirilmez.
- **Kesinleşen 6 Üst Sekme:**
  1. `Ana Politika Kokpiti`
  2. `Hanehalkı Durumu`
  3. `Bankacılık Göstergeleri`
  4. `Laboratuvar` *(Karşı-Olgusal Kıyaslama + Bilimsel Ekonometri & 6 Dışa Aktarım)*
  5. `Otopsi Ekranı` *(5 Eksenli Tek Kaynaklı Karne + Politika Otopsisi + 53 Maddelik Sözlük + Matematiksel Mimari)*
  6. `Amfi Modu` *(Öğretim Üyesi Kokpiti + QR/Ders Kodu + Canlı Sınıf Histogramı + MB vs. Hazine Liderlik Tablosu + Parametre/Paradigma Sandbox'ı + Teaching Note)*
- **Kilitlenen İki UX Kararı:**
  - **MB vs. Hazine Bölünmüş Sol Panel:** İki oyunculu modda kendi yetkindeki sekmeler aktif, karşı tarafın sekmeleri kilitli önizleme olarak görünür; iki taraf da *"Hamleyi Kilitle"*ye basınca sağdaki 4 grafik aynı anda tepki verir.
  - **AI Analiz & PPK Yan Çekmecesi:** Gökbörü AI sohbet balonu mevcut yerinde kalır; buna karşılık dönem içi AI analiz metinleri ve Canlı PPK Basın Toplantısı kokpitte sabit yer kaplamak yerine bildirim ışıklı yan çekmece (slide-over drawer) olarak açılır.
- **Kilitlenen UI-First Uygulama Sırası:** Önce **Part 0** (İzole Dal + Staging Linki) $\rightarrow$ **Part 1** (Saf Tasarım Tıklanabilir İskelet + Proje Sahibi Onayı) $\rightarrow$ **Part 2 ve sonrası** (Motor temizliği, iktisadi derinlik, ekonometri, çok oyunculu & Amfi Modu, Bağımsız Lab sertifikasyonu).

### 1.4. Kesin Kapsam Dışı Bırakılanlar (ASLA YAPILMAYACAKLAR)
1. **Lisans 1–2 Temel Modu** (yalnızca Lisans 3–4, Yüksek Lisans ve uygulamalı politika/ekonometri hedeflenir).
2. **Tam Mikro-Temelli Euler/Bellman HANK veya DSGE Çözücüsü.**
3. **22 Dilde Yerelleştirme ve Lise/Kamuoyu Multimedya Videoları** (TR/EN korunur).
4. **Mikroekonomi / Genel Piyasa Oyun Teorisi Deneyleri.**
5. **İlk Fazda Kurumsal DEBİS/Canvas/Blackboard LTI Entegrasyonu** (yerine QR/Ders Kodu + Amfi Modu + CSV).

---

## BÖLÜM 2 — MAKİNECE OKUNABİLİR TEKNİK SÖZLEŞME (AI AGENT HANDOVER SPEC)

```yaml
project:
  name: EconChess
  production_branch: main
  production_url: https://econchess.com.tr
  production_backup_tag: v2.1.6-production-backup
  development_branch: v3-dev
  staging_env: staging
  staging_room_prefix: STG-
  target_audience: ["Undergrad_Year_3_4", "Masters", "Applied_Policy_Econometrics"]
  strict_exclusions:
    - no_undergrad_year_1_2_basic_mode
    - no_euler_bellman_full_hank_dsge_solver
    - no_22_language_localization_or_k12_multimedia
    - no_micro_market_game_theory_experiments
    - no_lms_lti_integration_phase1

governance:
  human_in_the_loop: true
  rule: "NEVER advance to Part N+1 without explicit user approval of Part N."
  workflow_order: "UI-First (Part 0 -> Part 1 Clickable Shell -> Part 2+ Engine & Audit)"
  file_scope_lock: true
  weekly_data_bot_isolation: "Keep main weekly data schema frozen; preserve main latest country data on final merge."

ui_architecture:
  preserved_screens:
    - page-landing
    - page-country-select
    - page-briefing
  new_top_tabs:
    - id: tab-cockpit
      tr: "Ana Politika Kokpiti"
      en: "Policy Cockpit"
      layout: "2-column (36% 4-tab policy console | 64% 2x2 ECharts grid), top 1-line KPI & Household Pulse strip"
      removed_from_cockpit: ["12_agent_cards", "4_sector_fpp_table", "long_log_console", "permanent_ai_analysis_boxes"]
      drawers:
        - id: drawer-formula-info
          trigger: ".ec-info-btn"
          behavior: "slide-over right, zero background overlap"
        - id: drawer-ai-analysis
          trigger: "#btn-ai-analysis-drawer"
          behavior: "slide-over right with unread badge; separate from Gökbörü floating chat bubble"
        - id: drawer-ppk-press
          trigger: "#btn-ppk-drawer"
          behavior: "slide-over right with question badge"
      policy_console_tabs:
        - id: ptab-monetary
          label: "Para"
          controls: ["policy_rate", "reserve_req", "guidance_stance", "forward_guidance_2q", "taylor_rule_gauge"]
        - id: ptab-fiscal
          label: "Maliye"
          controls: ["spend_infra", "spend_transfers", "spend_current", "tax_indirect_vat", "tax_direct_income_corp"]
        - id: ptab-banking
          label: "Banka"
          controls: ["ltv_cap", "dsti_cap", "credit_growth_cap", "liquidity_buffer"]
        - id: ptab-external
          label: "Dış Denge"
          controls: ["fx_intervention", "customs_tariff", "cfm_capital_flow", "fx_regime_badge", "external_shock_menu"]
      multiplayer_split_mode:
        enabled_in: "MB_vs_Hazine"
        cb_tabs: ["ptab-monetary", "ptab-banking", "ptab-external"]
        treasury_tabs: ["ptab-fiscal", "customs_tariff"]
        lock_action: "btn-lock-turn"
        nash_scoring: { shared_macro_stability: 0.50, institutional_mandate: 0.50 }
        sync_architecture: "lightweight realtime state-sync JSON + deterministic PRNG seed lock"
    - id: tab-households
      tr: "Hanehalkı Durumu"
      en: "Household Pulse"
      modules: ["12_cohort_cards_4x3_with_direction_guard", "lorenz_gini_palma", "1000_hh_dsti_default_hist", "e7_behavioral_panel"]
    - id: tab-banking
      tr: "Bankacılık Göstergeleri"
      en: "Banking & SFC"
      modules: ["4_sector_imf_fpp_table", "sfc_zero_leak_validator", "hh_default_npl_car_credit_chain", "yield_curve_2y_10y_detail"]
    - id: tab-lab
      tr: "Laboratuvar"
      en: "Econometrics Lab"
      modules: ["goethe_mmb_counterfactual_overlay", "micro_panel_n8000_fe_logit_probit", "mc_30_scenarios_panel", "6_academic_exports"]
    - id: tab-autopsy
      tr: "Otopsi Ekranı"
      en: "Policy Autopsy"
      modules: ["5_axis_single_source_scorecard", "e8_anomaly_shield", "verification_code", "glossary_53", "math_arch_cds_10000", "calibration_note"]
    - id: tab-amfi
      tr: "Amfi Modu"
      en: "Classroom Arena"
      modules: ["qr_course_code_generator", "live_class_histograms", "mb_vs_hazine_leaderboard", "bulk_csv_export", "paradigm_sandbox_sliders", "teaching_note_download"]

math_and_audit_locks:
  single_source_scoring_weights:
    price_stability: 0.30
    growth_employment: 0.25
    fiscal_discipline: 0.15
    income_equality: 0.15
    policy_credibility: 0.15
  unit_rules:
    cds_divisor: 10000
    forbid_cds_1000_display: true
  early_exit_rule:
    evaluate_by: "convergence_direction_and_completed_quarter_ratio"
    incomplete_label: "Ara Karne (Tamamlanmamış Dönem)"
  econometrics_rule:
    ban_n8_ols_phillips: true
    required_exports: ["micro_panel_N8000_FE_Logit_Probit", "mc_panel_30x8_LocalProjections"]
    prepend_dgp_methodology_disclaimer: true
  mandatory_audit_gates:
    - "Alfa (A1-A5)"
    - "Beta (B0-B4 Fault Injection)"
    - "Iktisadi Gerceklik (E1-E8)"
    - "E8 Detectors: rank_inversion, term_erosion, collapse_leakage, false_cap_lockout"
    - "Kurumsal Juri & Stress (K1-K5)"
```

---

## BÖLÜM 3 — ONAY KAPILI PART LİSTESİ (UI-FIRST SIRASI)

| Faz | Part | Kapsam | Onay Kapısı |
| :--- | :--- | :--- | :--- |
| **FAZ A** | **Part 0** | `v2.1.6-production-backup` tag, `v3-dev` klon dalı, Staging Preview URL, haftalık veri botu izolasyonu | Önizleme URL'sinde bağımsız kopya doğrulaması |
| **FAZ A** | **Part 1** | **Saf Tasarım Tıklanabilir İskelet** (`v3-preview.html` $\rightarrow$ 6 sekme, mevcut dark-gold tasarım dili, 4 sekmeli kokpit, MB vs. Hazine bölünmüş panel, yan çekmeceler) | Proje sahibinin görsel/buton onayı |
| **FAZ A** | **Part 2** | Acil Bütünlük, E6/E8 Skorlama & Kalibrasyon Temizliği (5 eksen tek kaynak, TR Q1 -38 puan düzeltmesi, `CDS/10000`, ajan yön denetçisi, `dRate`/404, 10Y–2Y vade yapısı) | TR Q1 (%36$\rightarrow$%47) testinde sıfır çelişki + E8 PASS |
| **FAZ A** | **Part 3** | İktisadi Motor Derinleştirmesi (Somut Bütçe/Vergi Kompozisyonu, 2 Çeyrek *Forward Guidance*, IMF IPF Kur Rejimi, 3 Tarihsel Kriz, Sıfır Sızıntılı SFC, E7 Davranışsal Panel) | Sayfa 1–3 yeni iktisadi mekanizma doğrulaması |
| **FAZ A** | **Part 4** | **Laboratuvar** (Goethe MMB Taylor/Şahin/Baz kıyaslama + `N=8.000` Mikro-Panel FE/Logit-Probit & 30-senaryo Monte Carlo `.py`/`.do` + 6 dışa aktarım) | Kod/veri paketleri ve kıyaslama grafikleri onayı |
| **FAZ A** | **Part 5** | Gerçek Zamanlı **MB vs. Hazine** (50/50 Nash + deterministik seed) ve **Amfi Modu** (QR, sınıf histogramı, CSV, Paradigma Sandbox) | İki cihazdan canlı MB vs. Hazine + QR sınıf testi |
| **FAZ B** | **Part 6** | Uçtan Uca Pürüz Temizliği, TR/EN, mobil duyarlılık ve çok oyunculu reconnect cilası | Önizleme linkinde sıfır görsel/işlevsel pürüz |
| **FAZ C** | **Part 7** | Bağımsız Doğrulama Laboratuvarı Tam Sertifikasyonu (A1–A5, B0–B4, E1–E8, K1–K5, Chromium E2E, `FINDINGS_REGISTER.jsonl`) | %100 temiz sertifikasyon karnesi |
| **FAZ D** | **Part 8** | Teknik Kalibrasyon Notu (31 denklem kaynakları), Teaching Note paketi ve ileri sistem geliştirmesi | Dokümantasyon ve performans onayı |
| **FAZ D** | **Part 9** | Kontrollü Canlıya Alma (`v3-dev` $\rightarrow$ `main` / `econchess.com.tr`) | Proje sahibinin nihai yazılı canlıya alma onayı |

---

## BÖLÜM 4 — 5 KATMANLI OTONOM ÇOK-AJANLI MİMARİ

1. **Katman 1 (Proje Direktörü — Kullanıcı):** Part görevlerini verir ve her Partın onay kapısını açar.
2. **Katman 2 (Baş Mühendis / Orkestratör):** İşi atomik paketlere böler, Single Source of Truth ve Blue Team çapraz dosya regresyonunu korur.
3. **Katman 3 (Paralel Yapıcı Ajanlar):** Motor/İktisat, Arayüz/UX, Ekonometri/Dışa Aktarım ve Çok Oyunculu/Senkronizasyon kollarını dosya kilidi (File-Scope Lock) ile paralel yürütür.
4. **Katman 4 (İç Denetmenler):** Alfa (A1–A5), Beta (B0–B4) ve İktisadi Gerçeklik (E1–E8) denetimleri.
5. **Katman 5 (Bağımsız Laboratuvar):** `EconChess-Independent-Validation-Lab` (48+ test, K1–K5 kör jüri, GitHub Actions CI/CD, Chromium E2E).

## BÖLÜM 5 — PROJE SAHİBİ ONAYLI EK KURALLAR VE PART 3 KAPSAM GÜNCELLEMESİ (02 OCAK 2027)

### 5.1. Yerinde Revize ve 4-Matris Parite Kilidi
- **Yerinde Revize Zorunluluğu:** Mevcut ~19.000 satırlık çalışan `econchess/` kod tabanı asla baştan yazılmaz; tüm Partlar `v3-dev` dalında mevcut dosyalar üzerinde yerinde revize ve düzeltme ile yürütülür (`main` = `4ae59ea` dokunulmaz).
- **Adanmış Ajan 3 — 4-Matris Parite Denetmeni:** Her Part'ta yalnızca şu matrisi denetleyen bağımsız bir alt-ajan çalışır: **TR ↔ EN**, **Koyu ↔ Açık Tema**, **Mobil (`390×844`) ↔ Masaüstü (`1440×900`)**. Herhangi bir hücrede eksik çeviri, okunmayan renk/kontrast veya bozuk yerleşim varsa Part kapatılmaz.
- **CEO Özeti Protokolü:** Her Part başlamadan önce ve tamamlandığında proje sahibine tek sayfalık net CEO Özeti sunulur.

### 5.2. Part 3 Onaylı Maliye Vergi Araçları (+3 Yeni Vergi)
1. **Özel Tüketim Vergisi — Akaryakıt ve Enerji (ÖTV):** Hızlı bütçe geliri + maliyet itişli enflasyon ve Q1–Q2 gerileyici yük ödünleşimi.
2. **Artan Oranlı Gelir ve Sermaye Kazancı Vergisi (Üst Dilim Odaklı):** Gini/Palma iyileştirmesi + yatırım/CDS ve kayıt dışılık ödünleşimi.
3. **Finansal İşlem ve Mevduat/Kambiyo Stopajı:** TL mevduat net reel getirisi ve dolarizasyon kanalı.

### 5.3. Part 3 Onaylı Yeni Alan Özellikleri (4/5 Onaylandı; Laffer/Vergi Esnekliği Şeridi Hariç)
1. **Para ve Maliye Çatışma Göstergesi** (Sol panel altı, Siyasi Ekonomi Sürtünmesi yanında: *Uyumlu / Sürtünmeli / Mali Baskınlık*).
2. **Hanehalkı Somut Sepet Etkisi** (Hanehalkı 12×1 satır içi gerçek bütçe/fatura etkisi).
3. **Gecikmeli Aktarım Kuyruğu** (Sağ panel 2 çeyrek bandında geçmiş çeyrek kararlarının Ç+1/Ç+2 taşınan etkileri).
4. **Banka Tahvil Portföyü Faiz Riski ve Kur Uyumsuzluğu** (Bankacılık Göstergeleri ekranında vade/kur uyumsuzluğu stres çubuğu).
