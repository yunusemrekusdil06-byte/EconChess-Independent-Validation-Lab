/* === ppk_press_module.js === */
/**
 * EconChess Platform v1.0 — Canlı PPK Basın Toplantısı (Muhabir Soru-Cevap Turu)
 * - 3 Journalists (Market Analyst, Labor & Retiree Correspondent, Exporter & Real Sector Representative)
 * - Targets the policymaker's actual weakest/most controversial quarter from simulation history
 * - Instant deterministic questions + silent live AI upgrade via EconChessAI.callMultiLlm
 * - 3-Stance interactive Governor answers (Hawkish / Balanced / Dovish) with live Credibility & CDS reaction
 * Strictly TR | EN. Zero Emojis. Zero provider brand leaks.
 */
(function (root) {
  'use strict';

  function esc(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function findFocusQuarter(history) {
    if (!Array.isArray(history) || history.length <= 1) return { q: 1, rec: history && history[0] };
    var bestIdx = 1;
    var bestScore = -1;
    for (var i = 1; i < history.length; i++) {
      var prev = history[i - 1];
      var cur = history[i];
      var dRate = Math.abs(Number(cur.policy.policyRate) - Number(prev.policy.policyRate));
      var dCds = Math.abs(Number(cur.state.cds) - Number(prev.state.cds));
      var dCpi = Math.abs(Number(cur.state.inflation) - Number(prev.state.inflation));
      var score = dRate * 14 + dCds * 0.25 + dCpi * 8 + (cur.shockName ? 25 : 0);
      if (score > bestScore) {
        bestScore = score;
        bestIdx = i;
      }
    }
    return { q: history[bestIdx].quarter, rec: history[bestIdx], prev: history[bestIdx - 1] };
  }

  function buildDeterministicQuestions(app) {
    var isEn = app.lang === 'en';
    var hist = app.history || [];
    var fin = app.currentState || {};
    var init = app.initialState || fin;
    var focus = findFocusQuarter(hist);
    var fq = focus.q || 1;
    var fPol = (focus.rec && focus.rec.policy) || app.policy || {};
    var fSt = (focus.rec && focus.rec.state) || fin;
    var realFin = Number(fin.policyRate || 0) - Number(fin.inflation || 0);
    var dCpi = Number(fin.inflation || 0) - Number(init.inflation || 0);
    var dUnemp = Number(fin.unemployment || 0) - Number(init.unemployment || 0);
    var loanRate = Number(fin.commercialLoanRate || (Number(fin.policyRate || 10) + 8)).toFixed(1);

    return [
      {
        id: 'market',
        roleTr: 'Piyasa Analisti & Tahvil Masası',
        roleEn: 'Market Analyst & Fixed Income Desk',
        outletTr: 'Finans Piyasaları Masası',
        outletEn: 'Capital Markets Desk',
        focusQ: isEn ? ('Quarter ' + fq) : (fq + '. Çeyrek'),
        questionTr: 'Sayın Başkan, özellikle ' + fq + '. Çeyrek\'te politika faizini %' + Number(fPol.policyRate || 0).toFixed(1) + ' düzeyinde tuttuğunuz adımla birlikte dönem sonunda enflasyon %' + Number(fin.inflation || 0).toFixed(1) + ' ve CDS ' + Math.round(fin.cds || 0) + ' baz puan oldu. Piyasalar önümüzdeki dönemde enflasyon beklentilerini çıpalama kararlılığınıza ne ölçüde güvenebilir?',
        questionEn: 'Governor, following your Quarter ' + fq + ' policy rate decision at ' + Number(fPol.policyRate || 0).toFixed(1) + '%, inflation closed at ' + Number(fin.inflation || 0).toFixed(1) + '% with sovereign CDS at ' + Math.round(fin.cds || 0) + ' bp. How firmly can bond markets trust the Committee to anchor inflation expectations from here?',
        stances: [
          {
            key: 'hawkish',
            labelTr: 'Şahin ve Kararlı Duruş',
            labelEn: 'Hawkish & Firm Anchor',
            quoteTr: 'Fiyat istikrarı kalıcı biçimde tesis edilene kadar sıkı para politikası duruşumuzu tavizsiz koruyacak, gerekirse ilave sıkılaştırmadan kaçınmayacağız.',
            quoteEn: 'We will maintain our tight monetary stance without compromise until price stability is firmly restored, and stand ready to tighten further if needed.',
            credDelta: realFin < 2 || dCpi > 0 ? 5 : 3,
            cdsDelta: realFin < 2 || dCpi > 0 ? -18 : -10,
            reactTr: 'Tahvil piyasası kararlı tonu olumlu fiyatladı; 5 yıllık CDS risk priminde hızlı geri çekilme görüldü.',
            reactEn: 'Bond desks welcomed the firm anchor; 5-year sovereign CDS tightened immediately.'
          },
          {
            key: 'balanced',
            labelTr: 'Veri Odaklı ve Dengeli Duruş',
            labelEn: 'Balanced & Data-Dependent',
            quoteTr: 'Kararlarımızı toplantı bazlı ve çekirdek enflasyon eğilimine göre şekillendiriyoruz; finansal istikrarı gözeterek dezenflasyon patikasını koruyacağız.',
            quoteEn: 'Our decisions remain meeting-by-meeting and strictly data-dependent, safeguarding financial stability while keeping disinflation on track.',
            credDelta: 3,
            cdsDelta: -9,
            reactTr: 'Analistler veri odaklı iletişimi öngörülebilir buldu; kur ve faiz oynaklığı yatıştı.',
            reactEn: 'Analysts viewed the data-dependent communication as predictable, calming FX and rate volatility.'
          },
          {
            key: 'dovish',
            labelTr: 'Güvercin ve Gevşeme Sinyali',
            labelEn: 'Dovish & Easing Signal',
            quoteTr: 'İktisadi faaliyeti desteklemek önceliğimizdir; koşullar elverir elvermez faiz indirim alanını hızlıca değerlendirmeye hazırız.',
            quoteEn: 'Supporting economic activity is our priority, and we are ready to utilize rate-cut room promptly as conditions allow.',
            credDelta: Number(fin.inflation || 0) > 10 ? -6 : -2,
            cdsDelta: Number(fin.inflation || 0) > 10 ? 24 : 8,
            reactTr: 'Yüksek enflasyon ortamında erken gevşeme sinyali piyasalarda temkin yarattı; risk primi yukarı yönlü tepki verdi.',
            reactEn: 'Early easing signals amid elevated inflation unsettled investors, pushing sovereign spreads wider.'
          }
        ]
      },
      {
        id: 'labor',
        roleTr: 'İşçi ve Emekli Muhabiri',
        roleEn: 'Labor & Retiree Correspondent',
        outletTr: 'Toplumsal Ekonomi Masası',
        outletEn: 'Social Economy Desk',
        focusQ: isEn ? ('Quarter ' + Math.max(1, hist.length - 1)) : (Math.max(1, hist.length - 1) + '. Çeyrek'),
        questionTr: 'Sayın Başkan, dönem boyunca işsizlik %' + Number(fin.unemployment || 0).toFixed(1) + ' (' + (dUnemp >= 0 ? '+' : '') + dUnemp.toFixed(1) + ' puan) ve Gini katsayısı ' + Number(fin.gini || 0.38).toFixed(3) + ' olarak gerçekleşti. Sabit gelirli emekli ve asgari ücretlinin mutfak enflasyonu yükünü hafifletmek için nasıl bir çerçeve öngörüyorsunuz?',
        questionEn: 'Governor, unemployment stands at ' + Number(fin.unemployment || 0).toFixed(1) + '% (' + (dUnemp >= 0 ? '+' : '') + dUnemp.toFixed(1) + ' pp) with Gini at ' + Number(fin.gini || 0.38).toFixed(3) + '. What message do you have for retirees and wage earners facing persistent household cost pressures?',
        stances: [
          {
            key: 'hawkish',
            labelTr: 'Enflasyonu Düşürmek En İyi Sosyal Politikadır',
            labelEn: 'Disinflation Is the Best Social Policy',
            quoteTr: 'Sabit gelirlinin alım gücünü kalıcı korumanın tek yolu enflasyonu tek haneye indirmektir; kısa vadeli acı reçeteden saparsak dar gelirli daha fazla zarar görür.',
            quoteEn: 'The only durable protection for fixed incomes is bringing inflation down permanently; abandoning discipline would hurt low-income households even harder.',
            credDelta: 3,
            cdsDelta: -8,
            reactTr: 'Kurumsal tutarlılık puan kazandırdı ancak hanehalkı kesiminde kısa vadeli geçim kaygısı canlı kaldı.',
            reactEn: 'Institutional consistency boosted credibility, though short-term household cost concerns remained vocal.'
          },
          {
            key: 'balanced',
            labelTr: 'Hedefli Mali Koordinasyon ve Dezenflasyon',
            labelEn: 'Disinflation + Targeted Fiscal Relief',
            quoteTr: 'Para politikasıyla fiyat istikrarını sağlarken, maliye politikası tarafında dar gelirliyi koruyan hedefli ve bütçe disiplinini bozmayan desteklerin koordinasyonunu önemsiyoruz.',
            quoteEn: 'While monetary policy anchors prices, we support targeted, budget-neutral fiscal cushions for vulnerable households in full coordination with the Treasury.',
            credDelta: 4,
            cdsDelta: -11,
            reactTr: 'Hem toplumsal hassasiyet hem de mali disiplin vurgusu piyasa ve kamuoyundan dengeli destek gördü.',
            reactEn: 'Combining social sensitivity with fiscal discipline earned balanced approval from both markets and households.'
          },
          {
            key: 'dovish',
            labelTr: 'Genişlemeci Ücret ve Kredi Desteği',
            labelEn: 'Broad Credit & Demand Stimulus',
            quoteTr: 'İstihdamı ve hane tüketimini canlı tutmak için kredi kanallarını genişletmeyi ve finansman koşullarını yumuşatmayı değerlendiriyoruz.',
            quoteEn: 'We are considering broader credit channels and softer financing conditions to keep employment and household consumption buoyant.',
            credDelta: Number(fin.inflation || 0) > 12 ? -5 : 1,
            cdsDelta: Number(fin.inflation || 0) > 12 ? 18 : -2,
            reactTr: 'Kısa vadede tüketici güveni toparlansa da enflasyon ataleti endişesi tahvil faizlerini yükseltti.',
            reactEn: 'Near-term consumer sentiment ticked up, but inflation-inertia worries lifted sovereign yields.'
          }
        ]
      },
      {
        id: 'exporter',
        roleTr: 'İhracatçı ve Reel Sektör Temsilcisi',
        roleEn: 'Exporter & Real Sector Representative',
        outletTr: 'Sanayi ve Dış Ticaret Masası',
        outletEn: 'Industry & Trade Desk',
        focusQ: isEn ? ('Quarter ' + fq) : (fq + '. Çeyrek'),
        questionTr: 'Ticari kredi faizleri %' + loanRate + ' bandında ve reel büyüme %' + Number(fin.gdpGrowth || 0).toFixed(1) + ' düzeyinde seyrederken, KOBİ ve ihracatçı firmalar finansman maliyetinden şikâyetçi. Üretim kapasitesini koruyacak seçici bir adım gündeminizde mi?',
        questionEn: 'With commercial loan rates near ' + loanRate + '% and real GDP growth at ' + Number(fin.gdpGrowth || 0).toFixed(1) + '%, exporters and SMEs report tight financing conditions. Are selective credit measures on your agenda to protect production?',
        stances: [
          {
            key: 'hawkish',
            labelTr: 'Seçici Gevşeme Yok, Genel İstikrar Öncelikli',
            labelEn: 'No Selective Easing, Macro Stability First',
            quoteTr: 'Kredi piyasasında yapay sübvansiyonlar yerine makroekonomik öngörülebilirlik ve düşük CDS yoluyla tüm sektörlerin borçlanma maliyetini kalıcı düşürmeyi hedefliyoruz.',
            quoteEn: 'Rather than distorting credit with subsidies, we aim to lower financing costs durably for all sectors through macro predictability and tighter sovereign spreads.',
            credDelta: 3,
            cdsDelta: -9,
            reactTr: 'Uluslararası yatırımcılar kredi disiplini mesajını beğendi; sanayi kesimi bekle-gör konumuna geçti.',
            reactEn: 'Global investors praised the credit discipline message while manufacturers stayed cautious.'
          },
          {
            key: 'balanced',
            labelTr: 'Seçici Reeskont ve Yatırım Kredisi Dengesi',
            labelEn: 'Targeted Export Rediscount Support',
            quoteTr: 'Tüketim kredilerinde sıkı duruşu korurken, ihracatçı ve verimlilik artıran yatırım projelerine yönelik hedefli reeskont imkânlarını enflasyonist baskı yaratmadan sürdüreceğiz.',
            quoteEn: 'While keeping consumer credit tight, we will preserve targeted export rediscount facilities for productive investment without stoking inflation.',
            credDelta: 4,
            cdsDelta: -12,
            reactTr: 'Reel sektör hedefli reeskont vurgusundan memnun kaldı; piyasalar enflasyon hedefinden sapma görmedi.',
            reactEn: 'The real sector welcomed targeted rediscount access while markets saw no compromise on inflation.'
          },
          {
            key: 'dovish',
            labelTr: 'Geniş Kapsamlı Ticari Kredi Genişlemesi',
            labelEn: 'Broad Commercial Credit Expansion',
            quoteTr: 'Sanayi çarklarının hızlanması için kredi tavanlarını esnetip bankacılık likiditesini genişletmeye hazırız.',
            quoteEn: 'We are prepared to relax credit caps and expand banking liquidity to accelerate industrial momentum.',
            credDelta: Number(fin.inflation || 0) > 12 ? -4 : 0,
            cdsDelta: Number(fin.inflation || 0) > 12 ? 16 : 4,
            reactTr: 'İhracatçılar kısa vadeli nefes aldı ancak cari denge ve kur baskısı yeniden fiyatlandı.',
            reactEn: 'Exporters saw short-term relief, though current-account and FX pressures quickly repriced.'
          }
        ]
      }
    ];
  }

  async function upgradeQuestionsWithLiveAi(app, session) {
    if (!root.EconChessAI || typeof root.EconChessAI.callMultiLlm !== 'function') return;
    var isEn = app.lang === 'en';
    var hist = app.history || [];
    var fin = app.currentState || {};
    var initSt = app.initialState || (hist[0] && hist[0].state) || fin;
    var playedQ = Math.max(1, hist.length - 1);
    var dGini = Number(fin.gini || 0.38) - Number(initSt.gini || 0.38);
    var giniDirTr = dGini > 0.004 ? 'yükseldi (gelir eşitsizliği arttı)' : (dGini < -0.004 ? 'geriledi (gelir dağılımı iyileşti)' : 'yatay seyretti');
    var giniDirEn = dGini > 0.004 ? 'rose (inequality widened)' : (dGini < -0.004 ? 'fell (inequality narrowed)' : 'stayed flat');

    var ledger = hist.map(function (h) {
      return (h.quarter === 0 ? 'Q0(Baz Dönem)' : ('Q' + h.quarter)) + '(Faiz:%' + Number(h.policy.policyRate).toFixed(1) + ',TÜFE:%' + Number(h.state.inflation).toFixed(1) + ',Büyüme:%' + Number(h.state.gdpGrowth).toFixed(1) + ',İşsizlik:%' + Number(h.state.unemployment).toFixed(1) + ',CDS:' + Math.round(h.state.cds) + 'bp)';
    }).join(' -> ');

    var sysPrompt = isEn
      ? 'You are scripting 3 sharp, realistic Central Bank Press Conference journalist questions referencing the exact simulation ledger below. CRITICAL: Q0 is strictly the Baseline; the number of played quarters is ' + playedQ + ' (NEVER count Q0 as a played quarter). Respect the exact Gini direction stated below. Return ONLY a strict JSON array of 3 strings (1-2 sentences each) in order: [Market Analyst, Labor/Retiree Correspondent, Exporter/Real Sector Representative]. Zero emojis, no A01-A10 codes, never put % before bp.'
      : 'Sen bir Merkez Bankası PPK Basın Toplantısındaki 3 muhabirin sorularını yazıyorsun. KRİTİK KURALLAR: (1) Q0 yalnızca Baz Dönemdir; oynanan toplam çeyrek sayısı tam olarak ' + playedQ + ' çeyrektir (asla Q0 dahil ederek ' + (playedQ + 1) + ' çeyrek deme). (2) Tamamen arı Türkçe iktisat terminolojisi kullan: asla "CPI", "GDP", "CDS spread", "NPL" gibi İngilizce kısaltmalar yazma; bunların yerine "TÜFE", "GSYH", "CDS risk primi", "takipteki krediler" yaz. (3) Gini katsayısı yönünü aşağıdaki veriye birebir sadık kalarak ifade et (yükseldiyse asla sabit kaldı deme). (4) Emoji yok, A01-A10 yok, baz puan önüne asla % koyma. Yalnızca 3 metinlik geçerli JSON dizisi döndür: [Piyasa Analisti, İşçi/Emekli Muhabiri, İhracatçı/Reel Sektör Temsilcisi].';
    var userPrompt = 'PlayedQuarters=' + playedQ + ' | Ledger: ' + ledger + ' | Gini: ' + Number(initSt.gini || 0.38).toFixed(3) + ' -> ' + Number(fin.gini || 0.38).toFixed(3) + ' (' + (isEn ? giniDirEn : giniDirTr) + ') | CommercialLoan=' + Number(fin.commercialLoanRate || 25).toFixed(1) + '%.';

    try {
      var res = await root.EconChessAI.callMultiLlm(sysPrompt, userPrompt, { timeoutMs: 11000, maxTokens: 700 });
      if (!res || !res.ok || !res.text) return;
      var m = res.text.match(/\[[\s\S]*\]/);
      if (!m) return;
      var arr = JSON.parse(m[0]);
      if (!Array.isArray(arr) || arr.length < 3) return;
      for (var i = 0; i < 3; i++) {
        var qTxt = String(arr[i] || '').replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '').trim();
        if (qTxt.length > 20 && (!isEn || !/[çğıöşüÇĞİÖŞÜ]/.test(qTxt))) {
          if (isEn) session.questions[i].questionEn = qTxt;
          else session.questions[i].questionTr = qTxt;
        }
      }
      session.isLiveAi = true;
      renderPpkPressUI(app, session);
    } catch (_) {}
  }

  function renderPpkPressUI(app, session) {
    var container = document.getElementById('report-ppk-press-section');
    if (!container) return;
    var isEn = app.lang === 'en';
    var fin = app.currentState || {};
    var baseCred = Math.round(fin.credibility || 65);
    var baseCds = Math.round(fin.cds || 250);

    var totCred = 0;
    var totCds = 0;
    var answeredCount = 0;
    session.questions.forEach(function (q) {
      var picked = session.answers[q.id];
      if (picked) {
        answeredCount++;
        totCred += picked.credDelta;
        totCds += picked.cdsDelta;
      }
    });

    var liveCred = Math.max(0, Math.min(100, baseCred + totCred));
    var liveCds = Math.max(20, baseCds + totCds);
    var scoreImpact = (root.EconChessReport && typeof root.EconChessReport.applyPressScoreImpact === 'function')
      ? root.EconChessReport.applyPressScoreImpact(app, totCred, totCds, answeredCount)
      : null;

    var html =
      '<div class="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-700/50">' +
      '<div>' +
      '<div class="flex items-center gap-2">' +
      '<h3 class="text-xs sm:text-sm font-bold uppercase tracking-wider text-[#F5DC9B]">' +
      (isEn ? 'Live MPC Press Conference — Journalist Q&A Round' : 'Canlı PPK Basın Toplantısı — Muhabir Soru-Cevap Turu') +
      '</h3></div>' +
      '<p class="text-[11px] text-slate-300 mt-1">' +
      (isEn
        ? 'Answer 3 press questions targeting your actual policy path and observe live Credibility & CDS market reactions.'
        : 'Kendi politika patikanıza yöneltilen 3 muhabir sorusunu yanıtlayın; açıklamalarınızın Kredibilite ve CDS risk primi üzerindeki anlık piyasa tepkisini görün.') +
      '</p></div>' +
      '<div class="flex items-center gap-2.5">' +
      '<div class="ec-subcard px-3 py-1.5 text-center">' +
      '<div class="text-[9px] uppercase tracking-wider text-slate-400">' + (isEn ? 'Credibility' : 'Kredibilite') + '</div>' +
      '<div class="font-mono-ec text-xs font-bold ' + (totCred >= 0 ? 'text-emerald-400' : 'text-rose-400') + '">' + liveCred + '/100' + (totCred !== 0 ? (' (' + (totCred > 0 ? '+' : '') + totCred + ')') : '') + '</div>' +
      '</div>' +
      '<div class="ec-subcard px-3 py-1.5 text-center">' +
      '<div class="text-[9px] uppercase tracking-wider text-slate-400">CDS</div>' +
      '<div class="font-mono-ec text-xs font-bold ' + (totCds <= 0 ? 'text-emerald-400' : 'text-rose-400') + '">' + liveCds + ' bp' + (totCds !== 0 ? (' (' + (totCds > 0 ? '+' : '') + totCds + ')') : '') + '</div>' +
      '</div>' +
      (scoreImpact ? (
        '<div class="ec-subcard px-3 py-1.5 text-center border ' + (scoreImpact.delta > 0 ? 'border-emerald-500/45' : (scoreImpact.delta < 0 ? 'border-rose-500/45' : 'border-slate-700/60')) + '">' +
        '<div class="text-[9px] uppercase tracking-wider text-slate-400">' + (isEn ? 'Final Score' : 'Nihai Not') + '</div>' +
        '<div class="font-mono-ec text-xs font-bold ' + (scoreImpact.delta > 0 ? 'text-emerald-400' : (scoreImpact.delta < 0 ? 'text-rose-400' : 'text-[#F5DC9B]')) + '">' +
        scoreImpact.totalScore + ' (' + scoreImpact.letterGrade + ')' + (answeredCount > 0 && Math.abs(scoreImpact.delta) >= 0.05 ? (' ' + (scoreImpact.delta > 0 ? '+' : '') + scoreImpact.delta.toFixed(1)) : '') +
        '</div></div>'
      ) : '') +
      '</div></div>' +
      '<div class="space-y-3.5 mt-4">';

    session.questions.forEach(function (q, idx) {
      var picked = session.answers[q.id] || null;
      html +=
        '<div class="ec-subcard rounded-xl p-4 space-y-3">' +
        '<div class="flex flex-wrap items-center justify-between gap-2">' +
        '<div class="flex items-center gap-2">' +
        '<span class="px-2 py-0.5 rounded bg-[#D4AF37]/20 border border-[#D4AF37]/45 text-[#F5DC9B] font-mono-ec text-[10px] font-bold">' + (idx + 1) + '/3</span>' +
        '<span class="text-xs font-bold text-slate-100">' + esc(isEn ? q.roleEn : q.roleTr) + '</span>' +
        '<span class="text-[10px] text-slate-400">• ' + esc(isEn ? q.outletEn : q.outletTr) + '</span>' +
        '</div>' +
        '<span class="font-mono-ec text-[10px] text-[#67E8F9]">' + (isEn ? 'Focus: ' : 'Odak: ') + esc(q.focusQ) + '</span>' +
        '</div>' +
        '<p class="text-xs sm:text-[13px] text-slate-100 leading-relaxed italic border-l-2 border-[#D4AF37]/60 pl-3">"' + esc(isEn ? q.questionEn : q.questionTr) + '"</p>' +
        '<div class="grid grid-cols-1 md:grid-cols-3 gap-2">';

      q.stances.forEach(function (st) {
        var isPicked = picked && picked.key === st.key;
        var btnCls = isPicked
          ? 'bg-[#D4AF37]/25 border-[#F5DC9B] text-[#F5DC9B] shadow-[0_0_16px_rgba(212,175,55,0.25)]'
          : 'bg-[#070E1F]/65 border-slate-700/75 text-slate-200 hover:border-[#D4AF37]/60';
        html +=
          '<button type="button" data-ppk-q="' + esc(q.id) + '" data-ppk-stance="' + esc(st.key) + '" class="text-left p-2.5 rounded-xl border transition-all ' + btnCls + '">' +
          '<div class="text-[11px] font-bold mb-1">' + esc(isEn ? st.labelEn : st.labelTr) + '</div>' +
          '<div class="text-[10px] text-slate-300 leading-snug">' + esc(isEn ? st.quoteEn : st.quoteTr) + '</div>' +
          '</button>';
      });

      html += '</div>';

      if (picked) {
        var good = picked.credDelta >= 0 && picked.cdsDelta <= 0;
        html +=
          '<div class="rounded-lg px-3 py-2 text-[11px] border ' + (good ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-200' : 'bg-rose-950/30 border-rose-500/40 text-rose-200') + ' flex flex-wrap items-center justify-between gap-2">' +
          '<span>' + esc(isEn ? picked.reactEn : picked.reactTr) + '</span>' +
          '<span class="font-mono-ec font-bold shrink-0">' +
          (isEn ? 'Cred ' : 'Kred. ') + (picked.credDelta >= 0 ? '+' : '') + picked.credDelta + ' | CDS ' + (picked.cdsDelta >= 0 ? '+' : '') + picked.cdsDelta + ' bp</span>' +
          '</div>';
      }
      html += '</div>';
    });

    html += '</div>';

    if (answeredCount === 3) {
      var summaryGood = totCred >= 6 && totCds <= -15;
      html +=
        '<div class="mt-4 rounded-xl p-3.5 border ' + (summaryGood ? 'bg-emerald-950/30 border-emerald-500/45 text-emerald-200' : 'bg-amber-950/30 border-amber-500/45 text-amber-200') + ' text-xs leading-relaxed">' +
        '<strong>' + (isEn ? 'Press Conference Closing Verdict: ' : 'Basın Toplantısı Piyasa Kapanış Özeti: ') + '</strong>' +
        (isEn
          ? ('Your communication moved Central Bank Credibility by ' + (totCred >= 0 ? '+' : '') + totCred + ' pts (to ' + liveCred + '/100) and shifted 5Y CDS by ' + (totCds >= 0 ? '+' : '') + totCds + ' bp (to ' + liveCds + ' bp).' + (scoreImpact ? (' Final Composite Score updated by ' + (scoreImpact.delta >= 0 ? '+' : '') + scoreImpact.delta.toFixed(1) + ' pts to ' + scoreImpact.totalScore + '/100 (' + scoreImpact.letterGrade + ').') : ''))
          : ('Basın toplantısı iletişiminiz Merkez Bankası Kredibilitesini ' + (totCred >= 0 ? '+' : '') + totCred + ' puan değiştirerek ' + liveCred + '/100 düzeyine, 5 yıllık CDS primini ise ' + (totCds >= 0 ? '+' : '') + totCds + ' baz puan hareketle ' + liveCds + ' baz puana taşıdı.' + (scoreImpact ? (' Nihai Bileşik Puanınız ' + (scoreImpact.delta >= 0 ? '+' : '') + scoreImpact.delta.toFixed(1) + ' puan güncellenerek ' + scoreImpact.totalScore + '/100 (' + scoreImpact.letterGrade + ') oldu.') : ''))) +
        '</div>';
    }

    container.innerHTML = html;

    container.querySelectorAll('[data-ppk-q]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var qId = btn.getAttribute('data-ppk-q');
        var stKey = btn.getAttribute('data-ppk-stance');
        var qObj = session.questions.find(function (x) { return x.id === qId; });
        if (!qObj) return;
        var stObj = qObj.stances.find(function (s) { return s.key === stKey; });
        if (!stObj) return;
        session.answers[qId] = stObj;
        renderPpkPressUI(app, session);
      });
    });
  }

  function renderPpkPress(app) {
    var container = document.getElementById('report-ppk-press-section');
    if (!container) return;
    var histLen = (app.history && app.history.length) || 0;
    var key = (app.lang || 'tr') + '_' + histLen + '_' + Math.round((app.currentState && app.currentState.cds) || 0);
    if (!app._ppkPressSession || app._ppkPressSession.key !== key) {
      app._ppkPressSession = {
        key: key,
        isLiveAi: false,
        questions: buildDeterministicQuestions(app),
        answers: {}
      };
      renderPpkPressUI(app, app._ppkPressSession);
      if (typeof location !== 'undefined' && /^https?:/.test(location.protocol)) {
        upgradeQuestionsWithLiveAi(app, app._ppkPressSession);
      }
    } else {
      renderPpkPressUI(app, app._ppkPressSession);
    }
  }

  root.EconChessPpkPress = {
    renderPpkPress: renderPpkPress
  };
})(typeof window !== 'undefined' ? window : globalThis);
