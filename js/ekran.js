/* Ders Atölyesi · Bilgisayarda yapılan etkinlik (ekran.html?k=<konu kodu>&e=<etkinlik>; docs/MIMARI.md 6.61, kayıt SQL 54)
   Etkinlik küçük görevlerden oluşur; her görevin bir türü vardır (T nesnesi: yer, izgara, izle, sec, esle, piksel, sayi, sirala, agac, zar,
   harita, ciz, form, tahta, oyna, sertifika). Doğru mu sorusunu yalnız js/ekran-motor.js cevaplar; bu dosya çizer ve dinler.
   Veri: js/etkinlik/<dosya>.json (kaynak/etkinlik/atolye_uret.py). Durum S: {v, g: {görev: o türün durumu}, b: [biten görevler], d: {görev: deneme}}.
   Simgeler assets/etkinlik/simge.webp resminden çizilir (eski bilgisayarda yeni emojiler görünmez). Öğretmen &ogr=<öğrenci> ile salt okunur açar. */
function initEkran() {
  var EM = EkranMotor, kok = document.getElementById('ekr'), yuk = document.getElementById('ekr-yuk'), u = new URLSearchParams(location.search);
  var KOD = u.get('k') || '', KG = u.get('e') || '', OGR = u.get('ogr') || '', dk = KOD.replace(/-\d+$/, ''), oturum = +(KOD.match(/-(\d+)$/) || [])[1];
  var hx = function (s) { return daHx(s == null ? '' : s); }, dz = (typeof DA_ETKINLIK !== 'undefined' && DA_ETKINLIK[dk]) || null;
  var sb, tok = '', kimlik = '', oku = false, D, E, S, G, st, gi = 0, gec = {}, el = {}, kay = { t: null, bek: false, isl: false }, uyari = '', b0 = {}, kosu = 0, sessiz = false, T = {}, sesli = null, RX;
  function $(id) { return document.getElementById('ekr-' + id); }
  function bilgi(b, t, dg) { kok.innerHTML = '<section class="pkart"><h1>' + hx(b) + '</h1><p class="note">' + hx(t) + '</p><div class="ad-duzen">' + (dg || '<a class="btn" href="index.html">Ana sayfa</a>') + '</div></section>'; yuk.hidden = true; kok.hidden = false; }

  /* ------------------------------------------------------------ simge ve yazı */
  function simge(i) { return daSimge(i, D.simge.length); }
  function Y(t) { return hx(t).replace(RX, function (e) { return simge(D.simge.indexOf(e)); }); }
  function rxKur() { RX = new RegExp(D.simge.slice().sort(function (a, b) { return b.length - a.length; }).join('|'), 'g'); }
  function yalin(t) { return String(t).replace(RX, ' ').replace(/\s+/g, ' ').trim(); }
  function yuz(t) { // "🪥 Dişleri fırçala": resim üstte, yazı altta; yalnız resimse büyük
    var m = String(t).match(new RegExp('^((?:' + RX.source + ')+)\\s+(.+)$'));
    if (m) return '<span class="ekr-r">' + Y(m[1]) + '</span><span class="ekr-a">' + Y(m[2]) + '</span>';
    return yalin(t) ? '<span class="ekr-a">' + Y(t) + '</span>' : '<span class="ekr-r tek">' + Y(t) + '</span>';
  }

  /* ------------------------------------------------------------ ses */
  var ac = null;
  function ton(f, s, b, tip, g) { if (sessiz) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); var o = ac.createOscillator(), a = ac.createGain(), z = ac.currentTime + (b || 0); o.type = tip || 'sine'; o.frequency.setValueAtTime(f, z); a.gain.setValueAtTime(g || .18, z); a.gain.exponentialRampToValueAtTime(.001, z + s); o.connect(a); a.connect(ac.destination); o.start(z); o.stop(z + s); } catch (e) {} }
  function hisirti(f, s, g) { if (sessiz) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); var n = Math.floor(ac.sampleRate * s), t = ac.createBuffer(1, n, ac.sampleRate), d = t.getChannelData(0), i; for (i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3); var k = ac.createBufferSource(), q = ac.createBiquadFilter(), a = ac.createGain(); k.buffer = t; q.type = 'bandpass'; q.frequency.value = f; a.gain.value = g || .7; k.connect(q); q.connect(a); a.connect(ac.destination); k.start(); } catch (e) {} }
  var ses = { ok: function () { ton(523, .15); ton(659, .15, .12); ton(784, .3, .24); }, yok: function () { ton(196, .22, 0, 'triangle'); }, tik: function () { ton(880, .05, 0, 'sine', .07); }, bitti: function () { [523, 659, 784, 1047].forEach(function (f, i) { ton(f, .3, i * .13); }); }, adim: function () { ton(440, .06, 0, 'triangle', .08); }, carp: function () { hisirti(220, .25); } };
  function vurus(t) { // kartın resmine göre ses
    if (/👏/.test(t)) hisirti(1700, .14, .9); else if (/🦶|👊|🦘|🤸|👟|🔙|🚀/.test(t)) ton(95, .2, 0, 'sine', .5); else if (/🖐️|🥁/.test(t)) { hisirti(420, .12, .9); ton(170, .1, 0, 'triangle', .25); } else if (/🫰|🤏/.test(t)) hisirti(3600, .05, .8); else if (!/🤫/.test(t)) ton({ '➡': 523, '⬅': 440, '⬆': 659, '⬇': 349 }[t[0]] || 587, .2, 0, 'triangle');
  }
  function soyle(t) { if (!sesli) return; speechSynthesis.cancel(); var s = new SpeechSynthesisUtterance(yalin(t)); s.voice = sesli; s.lang = 'tr-TR'; s.rate = .9; speechSynthesis.speak(s); }
  function sesBul() { try { sesli = speechSynthesis.getVoices().filter(function (v) { return /^tr/i.test(v.lang); })[0] || null; } catch (e) {} var b = $('dinle'); if (b) b.hidden = !sesli; }

  /* ------------------------------------------------------------ açılış */
  var basladi = false;
  function basla() {
    if (basladi) return; basladi = true;
    var gor = daGorunumAktif() ? daGorunum() : null, ogt = DA.ben && DA.profil && DA.profil.durum === 'aktif', o = null;
    if (!gor && !ogt) try { o = JSON.parse(localStorage.getItem('da_ogr_ozet') || 'null'); tok = localStorage.getItem('da_ogr_token') || ''; } catch (e) {}
    if (!dz || !dz.ekran || !oturum || !(dz.kagit[oturum] || []).some(function (x) { return x[0] === KG; })) { bilgi('Etkinlik bulunamadı', 'Adres eksik ya da hatalı.'); return; }
    if (!gor && !ogt && !(o && tok)) { bilgi('Etkinliği yapmak için giriş yap', 'Öğrenciysen sınıf kodun ve PIN\'inle, öğretmensen e-postanla giriş yap.', '<a class="btn primary" href="portfolyo.html' + daGeriEk() + '">Öğrenci girişi</a> <a class="btn" href="giris.html?geri=' + encodeURIComponent('ekran.html' + location.search) + '">Öğretmen girişi</a>'); return; }
    if (!ogt && (gor ? gor.ders : o && o.ders) !== dk) { bilgi('Bu etkinlik senin dersinden değil', 'Kendi dersini ana sayfada bulabilirsin.'); return; }
    kimlik = tok ? 'o_' + (o.sube || '') + '_' + (o.ad || '') : gor ? 'g' : 'ogt'; oku = !!OGR && !!ogt; b0.ad = tok ? o.ad || '' : ''; b0.gor = !!gor; b0.ogt = !!ogt;
    try { sessiz = localStorage.getItem('da_ekr_sessiz') === '1'; } catch (e) {}
    var veri = fetch('js/etkinlik/' + dz.dosya + '.json', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error('Etkinlik dosyası açılamadı.'); return r.json(); });
    Promise.all([veri, tok || oku ? daSupa().then(function (s) { sb = s; return uzak(KOD, KG); }) : {}]).then(function (a) {
      D = a[0]; rxKur(); E = D.etkinlik.filter(function (x) { return x.k === KG; })[0]; if (!E) throw new Error('Bu etkinlik dosyada yok.');
      var s = a[1], y = null; if (s.hata && oku) throw new Error(s.hata);
      b0.teslim = s.teslim; b0.not = s.not; b0.kapali = s.kapali; b0.ogrAd = s.ad; b0.ogr = s.ogr || '';
      if (s.kapali) uyari = 'Kayıt kapalı: yaptıkların yalnız bu bilgisayarda durur.'; else if (s.hata) uyari = /giriş/i.test(s.hata) ? s.hata : 'Şu an kaydedilemiyor. Çalışman bu bilgisayarda duruyor.';
      if (!oku) y = yerelOku(KOD, KG); if (y && y.o && s.ogr && y.o !== s.ogr) y = null; // aynı adlı başka öğrenci
      S = temiz(y && y.d && (y.bek || !s.veri) ? y.d : s.veri); kay.bek = !!(y && y.bek && tok);
      return E.g.some(function (g) { return g.t === 'oyna'; }) ? oyunVerisi() : null;
    }).then(function () {
      var i; for (i = 0; i < E.g.length - 1 && bittiMi(i); i++); if (oku) i = 0; kur(); ac_(i); if (kay.bek) kaydetSonra(1500);
    }).catch(function (e) { bilgi('Etkinlik açılamadı', (e && e.message) || String(e), '<a class="btn" href="' + daSayfa(KOD) + '">Konuya dön</a>'); });
  }
  function temiz(s) { s = s && typeof s === 'object' ? s : {}; return { v: 1, g: s.g && typeof s.g === 'object' ? s.g : {}, b: Array.isArray(s.b) ? s.b.filter(function (i) { return E.g[i]; }) : [], d: s.d && typeof s.d === 'object' ? s.d : {} }; }
  function uzak(kod, kg) {
    return (oku ? sb.rpc('ogt_etkinlik_al', { p_ogrenci: OGR, p_kod: kod, p_kagit: kg }) : sb.rpc('ogr_etkinlik_al', { p_token: tok, p_kod: kod, p_kagit: kg }))
      .then(function (r) { return r.error ? { hata: r.error.message } : r.data || {}; }, function () { return { hata: 'İnternet yok' }; });
  }
  function yerel(kod, kg) { return 'da_ekr_' + kimlik + '_' + kod + '_' + kg; }
  function yerelOku(kod, kg) { try { return JSON.parse(localStorage.getItem(yerel(kod, kg)) || 'null'); } catch (e) { return null; } }
  /* Oyun, 30. oturumdaki tahtayı ve 31. oturumdaki kuralları kullanır; yoksa hazır tahta gelir */
  var OYUN = { t: { 3: 'y', 6: 'c', 9: 'i', 12: 'b', 15: 'z', 17: 'y', 20: 'c', 22: 'b' }, k: { c: 'g2', y: 'puan', i: 'i2', z: 'zar', b: 'bekle' } };
  function oyunVerisi() {
    function al(kod, kg) { var y = oku ? null : yerelOku(kod, kg); if (y && y.d) return Promise.resolve(y.d); return tok || oku ? uzak(kod, kg).then(function (r) { return r.veri || null; }) : Promise.resolve(null); }
    return Promise.all([al(dk + '-30', '30-2'), KG === '31-2' ? S : al(dk + '-31', '31-2')]).then(function (a) { b0.tahta = a[0] && a[0].g && a[0].g[0] && a[0].g[0].t; b0.kural = a[1]; });
  }
  function oyunKur() {
    var t = b0.tahta && Object.keys(b0.tahta).length ? b0.tahta : null, k = {}, f = b0.kural && b0.kural.g && b0.kural.g[1] && b0.kural.g[1].f, i, L;
    for (i in OYUN.k) k[i] = OYUN.k[i];
    L = D.etkinlik.filter(function (x) { return x.k === '31-2'; })[0].g[1].l; if (f) L.forEach(function (a, n) { if (a.o[f[n]]) k[a.z] = a.o[f[n]]; });
    return { t: t || OYUN.t, k: k, hazir: !t };
  }

  /* ------------------------------------------------------------ çerçeve */
  function bittiMi(i) { return S.b.indexOf(i) >= 0; }
  function kur() {
    document.title = E.ad + ' · Etkinlik'; yuk.hidden = true; kok.hidden = false; document.body.classList.add('ekr-acik');
    kok.innerHTML = '<div class="ekr-ust"><a class="btn" href="' + daSayfa(KOD) + (oku ? '#dr-etk' : '') + '">&larr; Konu</a><h1>' + Y(E.s) + ' <span>' + hx(E.ad) + '</span></h1><nav class="ekr-adim" id="ekr-adim" aria-label="Görevler"></nav>' +
      '<button type="button" class="btn ekr-ses" id="ekr-ses" aria-pressed="' + !sessiz + '">Ses</button></div>' +
      (oku ? '<p class="ekr-okur"><b>' + hx(b0.ogrAd || 'Öğrenci') + '</b> adlı öğrencinin etkinliği. ' + S.b.length + ' / ' + E.g.length + ' görev bitti.</p>' : '') +
      (b0.not && !oku ? '<section class="ekr-not"><b>Öğretmeninin notu:</b> ' + hx(b0.not) + '</section>' : '') +
      '<section class="ekr-kart" id="ekr-kart"></section><p class="ekr-durum" id="ekr-durum" role="status"></p>' +
      (oku ? '<section class="pkart"><h2>Öğrenciye not</h2><label class="note" for="ekr-ogt">Öğrenci bu notu etkinliğinin üstünde görür.</label><textarea id="ekr-ogt" class="uinp" rows="3" maxlength="500">' + hx(b0.not || '') + '</textarea><div class="ad-duzen"><button type="button" class="btn primary" id="ekr-notver">Notu gönder</button></div><p class="note" id="ekr-notd" role="status"></p></section>' : '');
    el.kart = $('kart'); el.durum = $('durum'); sesYaz(); baglan(); sesBul(); try { speechSynthesis.onvoiceschanged = sesBul; } catch (e) {}
    durum(uyari || (oku ? '' : tok ? 'Yaptıkların kendiliğinden kaydedilir.' : b0.gor ? 'Öğrenci gözüyle bakıyorsun; kayıt yapılmaz.' : 'Deneme: yaptıkların yalnız bu tarayıcıda durur.'));
  }
  function sesYaz() { var b = $('ses'); b.innerHTML = simge(D.simge.indexOf(sessiz ? '🤫' : '🔊')); b.title = sessiz ? 'Sesi aç' : 'Sesi kapat'; b.setAttribute('aria-label', b.title); b.setAttribute('aria-pressed', !sessiz); }
  function adimCiz() { $('adim').innerHTML = E.g.map(function (_, i) { return '<button type="button" data-git="' + i + '" class="' + (bittiMi(i) ? 'v' : '') + '"' + (i === gi ? ' aria-current="step"' : '') + ' aria-label="' + (i + 1) + '. görev' + (bittiMi(i) ? ', bitti' : '') + '">' + (bittiMi(i) ? '✓' : i + 1) + '</button>'; }).join(''); }
  function durum(t) { el.durum.textContent = t; }
  function gorev(i) { // kay: önceki görevde kurulan harita
    var g = E.g[i], k, y; if (g.kay == null) return g; k = E.g[g.kay]; if (!EM.denet(k, S.g[g.kay]).ok) return null;
    y = {}; for (var q in g) y[q] = g[q]; y.m = EM.haritaSatir(k, S.g[g.kay]); y.du = k.du; y.e = k.od; y.iyi = EM.enKisa(y).length; y.enc = Math.max(g.enc || 0, y.iyi + 4); return y;
  }
  function ac_(i) {
    kosu++; gi = i; gec = {}; G = gorev(i); adimCiz();
    if (!G) { el.kart.innerHTML = '<p class="ekr-y">Önce ' + (E.g[i].kay + 1) + '. görevde haritanı kur.</p><div class="ekr-alt"><button type="button" class="btn primary ekr-b" data-git="' + E.g[i].kay + '">Haritayı kur</button></div>'; return; }
    st = S.g[i] && typeof S.g[i] === 'object' ? S.g[i] : {}; if (G.hz && !st.p) st.p = G.hz.slice();
    el.kart.innerHTML = '<div class="ekr-yon"><p class="ekr-y"><b>' + (i + 1) + '.</b> ' + Y(G.y) + '</p><button type="button" class="btn" id="ekr-dinle" hidden>' + Y('🔊') + ' Dinle</button></div>' + (G.kural && typeof G.kural === 'string' ? '<p class="ekr-kural">' + Y(G.kural) + '</p>' : '') +
      '<div class="ekr-g ekr-t-' + G.t + '" id="ekr-g"' + (oku ? ' inert' : '') + '></div><div class="ekr-m" id="ekr-m" role="status" aria-live="polite" hidden></div><div class="ekr-alt" id="ekr-alt"></div>';
    el.g = $('g'); el.m = $('m'); el.alt = $('alt'); sesBul(); ciz(); altCiz();
    if (oku) mesaj(bittiMi(i) ? 'Bu görevi bitirdi.' + (S.d[i] ? ' ' + S.d[i] + ' kez yanlış denedi.' : '') : S.g[i] ? 'Bu göreve başladı, bitirmedi.' + (S.d[i] ? ' ' + S.d[i] + ' kez yanlış denedi.' : '') : 'Bu göreve henüz başlamadı.', bittiMi(i) ? 'ok' : 'bil');
    else if (bittiMi(i)) mesaj('Bu görevi bitirdin. İstersen yeniden yapabilirsin.', 'ok');
  }
  function ciz() { // odak aynı düğmede kalır
    var a = document.activeElement, f = a && el.g.contains(a) && a.dataset.f, y; el.g.innerHTML = T[G.t].h(); if (T[G.t].son) T[G.t].son();
    if (f && (y = el.g.querySelector('[data-f="' + f + '"]'))) y.focus({ preventScroll: true });
  }
  var ELLE = { yer: 'Kontrol et', piksel: 'Kontrol et', sayi: 'Kontrol et', harita: 'Haritam hazır', ciz: 'Çizimim hazır', form: 'Hazır', tahta: 'Tahtam hazır', izgara: '▶ Çalıştır' };
  function altCiz() {
    var son = gi === E.g.length - 1, hep = S.b.length === E.g.length;
    el.alt.innerHTML = (G.ip && !oku ? '<button type="button" class="btn ekr-ip" data-a="ipucu">' + Y('💡') + ' İpucu</button>' : '') + (!oku && G.t !== 'sertifika' ? '<button type="button" class="btn" data-a="bas">↺ Baştan</button>' : '') + '<span></span>' +
      (ELLE[G.t] && (!oku || G.t === 'izgara') ? '<button type="button" class="btn ekr-b' + (bittiMi(gi) ? '' : ' primary') + '" data-a="kontrol">' + ELLE[G.t] + '</button>' : '') +
      (son ? hep && !oku ? '<button type="button" class="btn primary ekr-b" data-a="son">Bitir</button>' : '' : bittiMi(gi) || oku ? '<button type="button" class="btn primary ekr-b" data-git="' + (gi + 1) + '">Sonraki görev &rarr;</button>' : '');
  }
  function mesaj(t, tip) { el.m.className = 'ekr-m ' + (tip || 'bil'); el.m.innerHTML = Y(t); el.m.hidden = false; }
  function yanlis(t) { if (oku) { mesaj(t, 'yok'); return; } S.d[gi] = (S.d[gi] || 0) + 1; ses.yok(); mesaj(t, 'yok'); el.m.scrollIntoView({ block: 'nearest' }); var b = el.alt.querySelector('.ekr-ip'); if (b && S.d[gi] >= 2) b.classList.add('goz'); degisti(); }
  function dogru(t) {
    if (oku) { mesaj('Doğru.', 'ok'); return; }
    var ilk = !bittiMi(gi); if (ilk) S.b.push(gi); S.g[gi] = st; ses.ok(); mesaj('🎉 ' + (t || G.s || ['Harika, doğru!', 'Aferin, başardın!', 'Süper, oldu!', 'Çok iyi gidiyorsun!'][gi % 4]), 'ok'); degisti(); adimCiz(); altCiz();
    var b = el.alt.querySelector('.primary'); if (b) { b.focus({ preventScroll: true }); el.alt.scrollIntoView({ block: 'nearest' }); }
    if (ilk && S.b.length === E.g.length) { kaydet(true); if (G.t !== 'sertifika') setTimeout(son, 1100); }
  }
  function kontrol() { var r = EM.denet(G, st); gec.yan = r.yan || []; if (T[G.t].yanCiz) T[G.t].yanCiz(); if (r.ok) dogru(); else yanlis(r.m); }
  function son() { // bütün görevler bitti
    if (S.b.length < E.g.length) return; kosu++; var l = dz.kagit[oturum], i = l.map(function (x) { return x[0]; }).indexOf(KG), s = l[i + 1]; ses.bitti();
    el.kart.innerHTML = '<div class="ekr-son"><div class="ekr-r">' + Y(E.rozet ? '🏅' : '🎉') + '</div><h2>' + (E.rozet ? hx(E.rozet) + ' senin!' : 'Bütün görevler bitti!') + '</h2><p>' + E.g.length + ' görevi tamamladın. Eline sağlık' + (b0.ad ? ', ' + hx(b0.ad.split(' ')[0]) : '') + '!</p>' + (tok && !b0.kapali ? '<p class="note">Etkinliğin öğretmenine gitti.</p>' : '') +
      '<div class="ad-duzen">' + (s ? '<a class="btn primary ekr-b" href="ekran.html?k=' + encodeURIComponent(KOD) + '&e=' + s[0] + '">Sıradaki: ' + hx(s[1]) + ' &rarr;</a>' : '<a class="btn primary ekr-b" href="' + daSayfa(KOD) + '">Konuya dön</a>') + '<button type="button" class="btn ekr-b" data-git="0">Görevlere bak</button></div></div>';
    el.kart.scrollIntoView({ block: 'nearest' });
  }

  /* ------------------------------------------------------------ kayıt */
  function degisti() { if (oku) return; S.g[gi] = st; kay.bek = true; yerelYaz(); if (tok && !b0.kapali) kaydetSonra(3500); }
  function yeni(temizle) { if (temizle !== 0) { gec.yan = []; if (!bittiMi(gi) || el.m.className.indexOf('ok') < 0) el.m.hidden = true; } degisti(); ciz(); } // öğrenci bir şey değiştirdi
  function yerelYaz() { try { localStorage.setItem(yerel(KOD, KG), JSON.stringify({ d: S, bek: !!tok && kay.bek, o: b0.ogr })); } catch (e) {} }
  function kaydetSonra(ms) { clearTimeout(kay.t); kay.t = setTimeout(function () { kaydet(false); }, ms); }
  function kaydet(teslim) {
    if (!tok || b0.kapali || !sb) return Promise.resolve(false); if (kay.isl) { if (!teslim) { kaydetSonra(1500); return Promise.resolve(false); } return kay.isl.then(function () { return kaydet(true); }); }
    clearTimeout(kay.t); var g = JSON.stringify(S); if (g.length > 300000) { durum('Çok fazla çizim var; bir kısmını sil, sonra kaydedilir.'); return Promise.resolve(false); }
    durum('Kaydediliyor…');
    kay.isl = sb.rpc('ogr_etkinlik_kaydet', { p_token: tok, p_kod: KOD, p_kagit: KG, p_veri: JSON.parse(g), p_puan: S.b.length, p_toplam: E.g.length, p_teslim: !!teslim }).then(function (r) {
      kay.isl = false; if (r.error) { durum(/giriş/i.test(r.error.message) ? 'Oturumun bitmiş. Yeniden giriş yap; çalışman bu bilgisayarda duruyor.' : 'Kaydedilemedi: ' + r.error.message); return false; }
      if (r.data && r.data.kapali) { b0.kapali = true; durum('Kayıt kapalı: yaptıkların yalnız bu bilgisayarda durur.'); return false; }
      if (JSON.stringify(S) === g) kay.bek = false; else kaydetSonra(2000); yerelYaz(); durum(teslim ? 'Etkinliğin öğretmenine gitti.' : 'Kaydedildi.'); return true;
    }, function () { kay.isl = false; durum('İnternet yok. Çalışman bu bilgisayarda duruyor, bağlanınca kaydedilir.'); kaydetSonra(15000); return false; });
    return kay.isl;
  }

  /* ------------------------------------------------------------ dokunma ve sürükleme */
  function baglan() {
    kok.addEventListener('click', function (e) {
      if (gec.sus) { gec.sus = 0; return; }
      var b = e.target.closest('button, [data-q]'), a; if (!b || !kok.contains(b)) return;
      if (b.id === 'ekr-ses') { sessiz = !sessiz; try { localStorage.setItem('da_ekr_sessiz', sessiz ? '1' : ''); } catch (x) {} sesYaz(); ses.tik(); return; }
      if (b.id === 'ekr-dinle') { soyle(G.y + (G.kural && typeof G.kural === 'string' ? '. ' + G.kural : '')); return; }
      if (b.id === 'ekr-notver') { notVer(b); return; }
      if (b.dataset.git) { ac_(+b.dataset.git); el.kart.scrollIntoView({ block: 'nearest' }); return; }
      a = b.dataset.a;
      if (a === 'ipucu') { mesaj('💡 ' + G.ip, 'ip'); soyle(G.ip); b.classList.remove('goz'); return; }
      if (a === 'bas') { kosu++; st = G.hz ? { p: G.hz.slice() } : {}; gec = {}; el.m.hidden = true; degisti(); ciz(); return; }
      if (a === 'kontrol') { if (G.t === 'izgara') calistir(); else kontrol(); return; }
      if (a === 'son') { son(); return; }
      if (b.dataset.q && !oku && T[G.t].tik) T[G.t].tik(b.dataset.q, b, e);
    });
    kok.addEventListener('input', function (e) { if (!oku && G && T[G.t].yaz && e.target.dataset.i != null) T[G.t].yaz(e.target); });
    kok.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.matches('.ekr-g input')) { e.preventDefault(); kontrol(); } });
    var s = null; // {el, x, y, g: hayalet}
    kok.addEventListener('pointerdown', function (e) {
      gec.sus = 0; if (oku || e.button || !G) return; if (T[G.t].bas) T[G.t].bas(e);
      var k = e.target.closest('[data-sur]'); if (k && !k.disabled) s = { el: k, x: e.clientX, y: e.clientY, g: null };
    });
    document.addEventListener('pointermove', function (e) {
      if (!s) return; var r; if (!s.g) { if (Math.abs(e.clientX - s.x) + Math.abs(e.clientY - s.y) < 9) return; r = s.el.getBoundingClientRect(); s.g = s.el.cloneNode(true); s.g.className += ' ekr-hayal'; s.g.style.width = r.width + 'px'; s.g.style.height = r.height + 'px'; s.dx = s.x - r.left; s.dy = s.y - r.top; kok.appendChild(s.g); s.el.classList.add('gider'); }
      s.g.style.left = e.clientX - s.dx + 'px'; s.g.style.top = e.clientY - s.dy + 'px'; var h = altinda(e); if (h !== s.h) { if (s.h) s.h.classList.remove('ustunde'); if (h) h.classList.add('ustunde'); s.h = h; }
    });
    function altinda(e) { var x = document.elementFromPoint(e.clientX, e.clientY); return x && x.closest('[data-hedef]'); }
    function birak(e) { if (!s) return; var q = s; s = null; if (!q.g) return; q.g.remove(); q.el.classList.remove('gider'); if (q.h) q.h.classList.remove('ustunde'); if (e.type === 'pointerup') { gec.sus = 1; setTimeout(function () { gec.sus = 0; }, 60); T[G.t].birak(q.el, altinda(e)); } }
    document.addEventListener('pointerup', birak); document.addEventListener('pointercancel', birak);
    window.addEventListener('pagehide', function () { if (kay.bek) kaydet(false); });
  }
  function notVer(b) {
    b.disabled = true; sb.rpc('ogt_etkinlik_not', { p_ogrenci: OGR, p_kod: KOD, p_kagit: KG, p_not: $('ogt').value }).then(function (r) { b.disabled = false; $('notd').textContent = r.error ? r.error.message : 'Not gönderildi.'; }, function () { b.disabled = false; $('notd').textContent = 'İnternet yok, tekrar dene.'; });
  }

  /* ------------------------------------------------------------ yer: kartı yerine koy */
  T.yer = {
    h: function () {
      var y = st.y = st.y || {}, kul = {}, bas = (G.ust || '').split('|'), k, i, h; for (k in y) kul[y[k]] = (kul[y[k]] || 0) + 1;
      h = '<div class="ekr-yer' + (G.gen ? ' gen' : '') + (G.ust ? ' ust' : '') + (G.harf ? ' harf' : '') + (G.bic ? ' ' + G.bic : '') + '">' + (G.ust ? '<div class="ekr-sat bas"><b></b><div>' + bas.map(function (x) { return '<span>' + hx(x) + '</span>'; }).join('') + '</div></div>' : '');
      G.r.forEach(function (s, r) {
        h += '<div class="ekr-sat">' + (s.b ? '<b>' + Y(s.b) + '</b>' : '') + '<div>' + s.h.map(function (q, c) {
          var a = r + ',' + c, d = y[a]; if (typeof q === 'string') return '<span class="ekr-k sabit" data-cal="' + a + '">' + yuz(G.k[q]) + '</span>';
          return '<button type="button" class="ekr-yuva' + (d ? ' ekr-k dolu' : '') + (gec.sec === a ? ' secili' : '') + ((gec.yan || []).indexOf(a) >= 0 ? ' hatali' : '') + '" data-q="yuva" data-f="y' + a + '" data-y="' + a + '" data-hedef="' + a + '" data-cal="' + a + '"' + (d ? ' data-sur="1" aria-label="' + hx(yalin(G.k[d]) || G.k[d]) + ', geri almak için dokun"' : ' aria-label="' + (c + 1) + '. boş yer"') + '>' + (d ? (G.bic === 'adim' ? '<em>' + (c + 1) + '</em>' : '') + yuz(G.k[d]) : '<em>' + (G.bic === 'adim' ? c + 1 : '?') + '</em>') + '</button>';
        }).join('') + '</div></div>';
      });
      h += '</div>' + (G.res === 'ev' ? ev(y) : '') + (G.cal ? '<div class="ekr-cal"><button type="button" class="btn ekr-b" data-q="cal">▶ Çal</button><span id="ekr-sahne" class="ekr-sahne" aria-hidden="true"></span></div>' : '');
      if (oku) return h;
      h += '<div class="ekr-tepsi' + (G.harf ? ' harf' : '') + (G.gen ? ' gen' : '') + '" data-hedef="tepsi" aria-label="Kartlar">'; kul = JSON.parse(JSON.stringify(kul));
      (G.tepsi || Object.keys(G.k)).forEach(function (q, n) { var v = G.tepsi && kul[q] > 0; if (v) kul[q]--; h += '<button type="button" class="ekr-k" data-q="kart" data-f="k' + n + '" data-k="' + q + '"' + (v ? ' disabled' : ' data-sur="1"') + (yalin(G.k[q]) ? '' : ' aria-label="' + hx(G.k[q]) + '"') + '>' + yuz(G.k[q]) + '</button>'; });
      return h + '</div>';
    },
    bosYer: function () { var o = null; G.r.some(function (s, r) { return s.h.some(function (h, c) { if (typeof h !== 'string' && !st.y[r + ',' + c]) { o = r + ',' + c; return true; } }); }); return o; },
    tik: function (q, b) {
      if (q === 'cal') { cal(); return; } var a;
      if (q === 'kart') { a = gec.sec && !st.y[gec.sec] ? gec.sec : this.bosYer(); if (!a) { mesaj('Boş yer kalmadı. Önce bir karta dokunup geri al.'); return; } st.y[a] = b.dataset.k; gec.sec = null; ses.tik(); yeni(); return; }
      a = b.dataset.y; if (st.y[a]) { delete st.y[a]; gec.sec = a; ses.tik(); yeni(); } else { gec.sec = gec.sec === a ? null : a; ciz(); }
    },
    birak: function (k, h) {
      var a = h && h.dataset.hedef, y = k.dataset.y, e; gec.sec = null; ses.tik();
      if (y) { if (!a || a === 'tepsi') delete st.y[y]; else if (a !== y) { e = st.y[a]; st.y[a] = st.y[y]; if (e) st.y[y] = e; else delete st.y[y]; } } else if (a && a !== 'tepsi') st.y[a] = k.dataset.k;
      yeni();
    }
  };
  T.yer.yanCiz = ciz;
  function cal() { // satırı sırayla çalar; ses olmasa da kart büyür
    var bu = ++kosu, l = [].slice.call(el.g.querySelectorAll('[data-cal]')), n = G.cal, s = $('sahne'), i = 0, r = /3-2/.test(KG) ? 1 : 0; l = l.filter(function (x) { return x.dataset.cal.split(',')[0] >= r; }); var top = l.length * n;
    if (l.some(function (x) { return !x.classList.contains('ekr-k'); })) { mesaj('Önce boş yerleri doldur, sonra çal.'); return; }
    (function adim() {
      l.forEach(function (x) { x.classList.remove('calan'); }); if (bu !== kosu || !document.contains(s)) return; if (i >= top) { s.innerHTML = ''; return; }
      var x = l[i % l.length], a = x.dataset.cal.split(','), h = G.r[a[0]].h[a[1]], t = G.k[typeof h === 'string' ? h : st.y[x.dataset.cal]]; x.classList.add('calan'); s.innerHTML = '<span class="ekr-r">' + Y((t.match(RX) || [''])[0]) + '</span><b>' + hx(yalin(t)) + '</b>'; vurus(t); i++; setTimeout(adim, 520);
    })();
  }
  function ev(y) { var v = {}, k; for (k in y) v[y[k]] = 1; return '<svg class="ekr-ev" viewBox="0 0 240 190" aria-hidden="true"><path d="M0 178h240" stroke="#65a30d" stroke-width="10"/>' + (v.d ? '<path d="M50 85h140v90H50z" fill="#fde68a" stroke="#b45309" stroke-width="3"/>' : '') + (v.c ? '<path d="M36 88 120 22l84 66z" fill="#dc2626" stroke="#7f1d1d" stroke-width="3"/>' : '') + (v.k ? '<path d="M104 122h34v53h-34z" fill="#92400e"/><circle cx="130" cy="150" r="3" fill="#fde68a"/>' : '') + (v.p ? '<path d="M62 105h30v30H62zM150 105h30v30h-30z" fill="#7dd3fc" stroke="#0369a1" stroke-width="3"/>' : '') + '</svg>'; }

  /* ------------------------------------------------------------ harita çizimi (izgara ve izle) */
  function haritaH(g, no, dugme) {
    var h = EM.harita(g, no), o = '', r, c, s, z, hedef, ic, ad, bas; for (r = 0; r < h.boy; r++) for (c = 0; c < h.en; c++) {
      s = h.el(r, c); hedef = s === '*' || s === 'O'; bas = r === h.bas[0] && c === h.bas[1]; ic = h.du[s] || (!bas && (g.e || {})[s]) || (s === 'G' ? g.h || '' : ''); z = ic && g.harf && s !== 'G' && !h.du[s] ? '<b>' + hx(ic) + '</b>' : ic ? Y(ic) : ''; ad = (r + 1) + '. satır ' + (c + 1) + '. kare' + (ic ? ' ' + ic : '');
      o += '<' + (dugme ? 'button type="button" data-q="kare" data-f="h' + r + '_' + c + '" aria-label="' + hx(ad) + '"' : 'span') + ' class="ekr-kare' + (h.du[s] ? ' du' : '') + (bas ? ' bas' : '') + (s === 'G' ? ' son' : '') + (hedef ? ' boya' : '') + '" data-rc="' + r + ',' + c + '">' + z + '</' + (dugme ? 'button' : 'span') + '>';
    }
    return '<div class="ekr-harita' + (g.koor ? ' koor' : '') + '" style="--en:' + h.en + ';--boy:' + h.boy + '" data-no="' + (no || 0) + '">' + (g.koor ? '<div class="ekr-kx">' + 'ABCDEFGH'.slice(0, h.en).split('').map(function (x) { return '<b>' + x + '</b>'; }).join('') + '</div><div class="ekr-ky">' + h.s.map(function (_, i) { return '<b>' + (i + 1) + '</b>'; }).join('') + '</div>' : '') +
      '<div class="ekr-iz">' + o + '<span class="ekr-kisi" data-yon="' + (g.yon || '') + '" style="' + kisiYer(h, h.bas) + '">' + Y(g.b) + (g.yon ? '<u></u>' : '') + '</span></div></div>';
  }
  function kisiYer(h, p) { return 'left:' + p[1] / h.en * 100 + '%;top:' + p[0] / h.boy * 100 + '%'; }

  /* ------------------------------------------------------------ izgara: komut kartlarını diz, çalıştır */
  var OK = { r: '➡️', l: '⬅️', u: '⬆️', d: '⬇️', F: '👣', R: '↪️', L: '↩️', '*': '✏️' }, OKAD = { r: 'Sağ', l: 'Sol', u: 'Yukarı', d: 'Aşağı', F: 'İleri git', R: 'Sağa dön', L: 'Sola dön', '*': 'Çiz' };
  function komut(t) {
    if (G.ad && G.ad[t]) return yuz(G.ad[t]); if (OK[t]) return '<span class="ekr-r">' + Y(OK[t]) + '</span><span class="ekr-a">' + OKAD[t] + '</span>';
    return '<span class="ekr-a kod">' + (function yaz(l) { return l.map(function (k) { return (k.n > 1 ? k.n + 'x ' : '') + (k.t === 'grup' ? '(' + yaz(k.g) + ')' : k.t === 'k' ? Y(OK[k.k]) : ''); }).join(''); })(EM.parcala(t)) + '</span>';
  }
  function komutAd(t) { return (G.ad && G.ad[t]) || OKAD[t] || t.replace(/[rludFRL]/g, function (x) { return ' ' + OKAD[x]; }); }
  T.izgara = {
    h: function () {
      var p = st.p = st.p || [], cok = Array.isArray(G.m[0]), k, f = ''; for (k in G.f || {}) f += '<p class="ekr-kural">' + hx((G.ad || {})['$' + k] || k) + ' = ' + G.f[k].map(function (x) { return Y(OK[x]); }).join(' ') + '</p>';
      return '<div class="ekr-iki"><div class="ekr-haritalar' + (cok ? ' cok' : '') + '">' + (cok ? G.m.map(function (_, i) { return haritaH(G, i); }).join('') : haritaH(G, 0)) + '</div><div class="ekr-prog">' + f +
        '<h2>Programın <small>' + p.length + ' kart' + (G.iyi && !G.kilit ? ' · hedef en çok ' + G.iyi : '') + '</small></h2><ol class="ekr-kod" data-hedef="son">' + p.map(function (x, i) { return '<li><button type="button" class="ekr-kk' + (gec.sec === i ? ' secili' : '') + (gec.hata === i ? ' hatali' : '') + '" data-q="komut" data-i="' + i + '" data-f="p' + i + '" data-hedef="' + i + '"' + (G.kilit ? '' : ' data-sur="1"') + ' aria-label="' + (i + 1) + '. kart: ' + hx(komutAd(x)) + '">' + '<em>' + (i + 1) + '</em>' + komut(x) + '</button></li>'; }).join('') + (p.length ? '' : '<li class="bos">Aşağıdaki kartlara dokun, buraya dizilsin.</li>') + '</ol>' +
        (oku ? '' : '<p class="ekr-kucuk">' + (gec.sec != null ? 'Yerine gelecek kartı seç.' : G.kilit ? 'Yanlış karta dokun, sonra doğrusunu seç.' : 'Bir karta dokunursan onu değiştirebilir ya da silebilirsin.') + '</p><div class="ekr-tepsi">' + G.p.map(function (x, i) { return '<button type="button" class="ekr-kk" data-q="ekle" data-k="' + hx(x) + '" data-f="e' + i + '"' + (G.kilit ? '' : ' data-sur="1"') + ' aria-label="' + hx(komutAd(x)) + '">' + komut(x) + '</button>'; }).join('') + '</div>' +
        (G.kilit ? '' : '<div class="ekr-sil"><button type="button" class="btn" data-q="sil" data-f="sil"' + (p.length ? '' : ' disabled') + '>' + (gec.sec != null ? 'Seçili kartı sil' : 'Son kartı sil') + '</button></div>')) + '</div></div>';
    },
    tik: function (q, b) {
      var p = st.p, i; kosu++; gec.hata = null;
      if (q === 'komut') { i = +b.dataset.i; gec.sec = gec.sec === i ? null : i; ciz(); return; }
      if (q === 'ekle') {
        if (gec.sec != null) { p[gec.sec] = b.dataset.k; gec.sec = null; } else if (G.kilit) { mesaj('Önce programdaki yanlış karta dokun.'); return; } else if (p.length >= (G.enc || 20)) { mesaj('Bu görevde en çok ' + G.enc + ' kart kullanabilirsin.'); return; } else p.push(b.dataset.k);
      } else if (q === 'sil') { if (gec.sec != null) p.splice(gec.sec, 1); else p.pop(); gec.sec = null; }
      ses.tik(); yeni();
    },
    birak: function (k, h) {
      var p = st.p, a = h && h.dataset.hedef, i = k.dataset.i != null ? +k.dataset.i : -1, x = k.dataset.k; kosu++; gec.sec = null; gec.hata = null;
      if (i >= 0) { x = p.splice(i, 1)[0]; if (a === 'son') p.push(x); else if (a != null) p.splice(+a, 0, x); } else if (a != null) { if (p.length >= (G.enc || 20)) { mesaj('Bu görevde en çok ' + G.enc + ' kart kullanabilirsin.'); return; } if (a === 'son') p.push(x); else p.splice(+a, 0, x); } else return;
      ses.tik(); yeni();
    }
  };
  function calistir() {
    var p = st.p || [], bu = ++kosu, cok = Array.isArray(G.m[0]) ? G.m.length : 1, no = 0; gec.sec = null; gec.hata = null; ciz();
    if (!p.length) { yanlis(EM.denet(G, st).m); return; } mesaj('Program çalışıyor…'); el.g.scrollIntoView({ block: 'nearest' }); harita();
    function harita() {
      var r = EM.yurut(G, p, no), k = el.g.querySelectorAll('.ekr-harita')[no], kisi = k.querySelector('.ekr-kisi'), kart = el.g.querySelectorAll('.ekr-kod .ekr-kk'), i = 0, h = r.h, hiz = r.iz.length > 24 ? 200 : 330;
      (function adim() {
        if (bu !== kosu || !document.contains(kisi)) return; var z = r.iz[i], q;
        if (!z) { if (!r.hata && r.vardi && no < cok - 1) { no++; setTimeout(harita, 400); return; } bitir(r); return; }
        [].forEach.call(kart, function (x, n) { x.classList.toggle('calan', n === z.i); });
        if (z.carp) { kisi.style.cssText = 'left:' + (z.c + (z.carp[1] - z.c) * .35) / h.en * 100 + '%;top:' + (z.r + (z.carp[0] - z.r) * .35) / h.boy * 100 + '%'; kisi.classList.add('carp'); ses.carp(); }
        else { kisi.style.cssText = kisiYer(h, [z.r, z.c]); if (G.yon) kisi.dataset.yon = z.y; if (z.boya) { q = k.querySelector('[data-rc="' + z.r + ',' + z.c + '"]'); q.classList.add('boyali'); if (G.desen) q.innerHTML = Y('⭐'); ses.tik(); } else if (i) ses.adim(); }
        i++; setTimeout(adim, hiz);
      })();
    }
    function bitir(r) { var d = EM.denet(G, st); [].forEach.call(el.g.querySelectorAll('.calan'), function (x) { x.classList.remove('calan'); }); if (d.ok) { dogru(); return; } if (r.hata === 'carp') { var k = el.g.querySelectorAll('.ekr-kod .ekr-kk')[gec.hata = r.iz[r.iz.length - 1].i]; if (k) k.classList.add('hatali'); } yanlis(d.m); }
  }

  /* ------------------------------------------------------------ izle: kodu oku, kareye dokun */
  T.izle = {
    h: function () {
      var n = st.n || 0, k = G.kod || [], es = k.length === G.yol.length;
      return '<div class="ekr-iki"><div class="ekr-haritalar">' + haritaH(G, 0, true) + '</div><div class="ekr-prog">' + (k.length ? '<h2>Kod</h2><ol class="ekr-kod oku">' + k.map(function (x, i) { return '<li><span class="ekr-kk' + (es && i === n ? ' calan' : '') + (es && i < n ? ' gecti' : '') + '"><em>' + (i + 1) + '</em>' + (OK[x] ? '<span class="ekr-r">' + Y(OK[x]) + '</span>' : '<span class="ekr-a kod">' + Y(x) + '</span>') + '</span></li>'; }).join('') + '</ol>' : '') +
        '<p class="ekr-say"><b>' + n + '</b> / ' + G.yol.length + ' adım</p>' + (G.harf ? '<p class="ekr-harfler">' + G.yol.map(function (y, i) { var x = G.m[y[0]][y[1]]; return x === 'G' ? '' : '<b>' + (i < n ? hx(x) : '') + '</b>'; }).join('') + '</p>' : '') + '</div></div>';
    },
    son: function () { var i, k; for (i = 0; i < (st.n || 0); i++) { k = this.kare(G.yol[i]); k.classList.add('gecti'); } if (st.n) el.g.querySelector('.ekr-kisi').style.cssText = kisiYer(EM.harita(G), G.yol[st.n - 1]); },
    kare: function (y) { return el.g.querySelector('[data-rc="' + y + '"]'); },
    tik: function (q, b) {
      var n = st.n || 0; if (n >= G.yol.length) return;
      if (b.dataset.rc === String(G.yol[n])) { st.n = n + 1; ses.adim(); yeni(); if (st.n === G.yol.length) dogru(); }
      else if (n && b.dataset.rc === String(G.yol[n - 1])) mesaj('Zaten bu karedesin. Sıradaki kareye dokun.');
      else { b.classList.add('sars'); setTimeout(function () { b.classList.remove('sars'); }, 400); yanlis(G.kural ? 'Kurala yeniden bak: ' + G.kural : (G.kod || []).length === G.yol.length ? (n + 1) + '. komuta yeniden bak.' : 'Sıradaki kare bu değil. Koda yeniden bak.'); }
    }
  };

  /* ------------------------------------------------------------ sec: soru soru */
  T.sec = {
    h: function () {
      var c = st.c = st.c || [], i = 0; while (i < G.q.length && c[i] && c[i][0] === G.q[i].d) i++; if (gec.bekle != null) i = gec.bekle; var q = G.q[i], y = gec.y || {};
      if (!q || oku) return '<ul class="ekr-ozet">' + G.q.map(function (a, n) { var v = c[n]; return '<li><span>' + Y(a.m) + '</span><b' + (v && v[0] === a.d ? '' : ' class="yok"') + '>' + (v ? Y(a.o[v[0]]) : 'Boş') + '</b></li>'; }).join('') + '</ul>';
      gec.i = i;
      return '<div class="ekr-soru' + (G.bic === 'kart' ? yalin(q.m) ? ' kart uzun' : ' kart' : '') + '"><p class="ekr-say">Soru <b>' + (i + 1) + '</b> / ' + G.q.length + '</p><p class="ekr-sm">' + Y(q.m) + '</p><div class="ekr-sec">' + q.o.map(function (o, n) { return '<button type="button" class="btn' + (gec.bekle === i && n === q.d ? ' v' : '') + (y[n] ? ' hatali' : '') + '" data-q="s" data-n="' + n + '" data-f="s' + n + '"' + (y[n] ? ' disabled' : '') + '>' + Y(o) + '</button>'; }).join('') + '</div></div>';
    },
    tik: function (_, b) {
      if (gec.bekle != null) return; var i = gec.i, n = +b.dataset.n, q = G.q[i], c = st.c[i] || [null, 0], bu = kosu; st.c[i] = [n, c[1] + 1];
      if (n !== q.d) { gec.y = gec.y || {}; gec.y[n] = 1; yanlis('Bu değil. Bir daha düşün.'); ciz(); return; }
      gec.bekle = i; ses.tik(); el.m.hidden = true; degisti(); ciz(); if (q.r) mesaj(q.r, 'ok');
      setTimeout(function () { if (bu !== kosu) return; gec.bekle = null; gec.y = null; ciz(); if (EM.denet(G, st).ok) dogru(); }, q.r ? 2200 : 800);
    }
  };

  /* ------------------------------------------------------------ esle */
  T.esle = {
    h: function () {
      var e = st.e = st.e || {}, n = G.a.length, sira = G.a.map(function (_, i) { return i; }).sort(function (a, b) { return (a * 5 + 2) % 7 - (b * 5 + 2) % 7 || a - b; }); if (sira.every(function (x, i) { return x === i; })) sira.reverse();
      function d(y, i) { var v = e[i] != null, s = gec.sec && gec.sec[0] === y && gec.sec[1] === i; return '<button type="button" class="ekr-e' + (v ? ' v r' + i % 6 : '') + (s ? ' secili' : '') + (yalin(G[y][i]) ? '' : ' simgeli') + '" data-q="' + y + '" data-i="' + i + '" data-f="' + y + i + '"' + (v ? ' disabled' : '') + '>' + (v ? '<em>' + (i + 1) + '</em>' : '') + '<span>' + Y(G[y][i]) + '</span></button>'; }
      return '<div class="ekr-esle"><div>' + G.a.map(function (_, i) { return d('a', i); }).join('') + '</div><div>' + sira.map(function (i) { return d('b', i); }).join('') + '</div></div>' + (Object.keys(e).length < n ? '<p class="ekr-kucuk">Soldan bir karta, sonra sağdan eşine dokun.</p>' : '');
    },
    tik: function (q, b) {
      var i = +b.dataset.i, s = gec.sec; if (!s || s[0] === q) { gec.sec = s && s[1] === i ? null : [q, i]; ses.tik(); ciz(); return; } gec.sec = null;
      if (s[1] === i) { st.e[i] = i; ses.tik(); yeni(); if (EM.denet(G, st).ok) dogru(); } else { ciz(); yanlis('Bu ikisi eş değil. Başka birini dene.'); }
    }
  };

  /* ------------------------------------------------------------ piksel */
  var PR = { B: ['#ffffff', 'beyaz'], S: ['#1f2937', 'siyah'], K: ['#dc2626', 'kırmızı'], M: ['#2563eb', 'mavi'], Y: ['#16a34a', 'yeşil'], T: ['#f59e0b', 'turuncu'] };
  T.piksel = {
    p: function () { return (st.p || '').padEnd(G.en * G.boy, 'B'); },
    kod: function (s) { return EM.pikselSik(s).split(' ').map(function (x) { return '<span class="ekr-px">' + x.slice(0, -1) + '<b style="background:' + PR[x.slice(-1)][0] + '" class="' + (x.slice(-1) === 'B' ? 'acik' : '') + '">' + x.slice(-1) + '</b></span>'; }).join(''); },
    h: function () {
      var p = this.p(), r, c, h = '', s; gec.renk = gec.renk || 'S';
      for (r = 0; r < G.boy; r++) { s = p.slice(r * G.en, (r + 1) * G.en); h += '<div class="ekr-ps' + ((gec.yan || []).indexOf(r) >= 0 ? ' hatali' : '') + '"><b>' + (r + 1) + '</b><div>'; for (c = 0; c < G.en; c++) h += '<button type="button" data-q="p" data-n="' + (r * G.en + c) + '" data-f="n' + (r * G.en + c) + '" style="background:' + PR[s[c]][0] + '" aria-label="' + (r + 1) + '. satır ' + (c + 1) + '. kare, ' + PR[s[c]][1] + '"></button>'; h += '</div><p>' + this.kod(G.serbest ? s : EM.pikselAc(G.kod[r])) + '</p></div>'; }
      return '<div class="ekr-renk" role="group" aria-label="Boya rengi">' + G.renk.split('').map(function (x) { return '<button type="button" class="btn' + (x === gec.renk ? ' secili' : '') + '" data-q="renk" data-n="' + x + '" data-f="r' + x + '" aria-pressed="' + (x === gec.renk) + '"><i style="background:' + PR[x][0] + '"></i>' + x + ': ' + PR[x][1] + '</button>'; }).join('') + '</div><div class="ekr-piksel" style="--en:' + G.en + '">' + h + '</div>';
    },
    boya: function (b, r) { var p = this.p(), n = +b.dataset.n; if (p[n] === r) return; st.p = p.slice(0, n) + r + p.slice(n + 1); b.style.background = PR[r][0]; gec.bozuk = 1; if (G.serbest) { var s = Math.floor(n / G.en); el.g.querySelectorAll('.ekr-ps p')[s].innerHTML = this.kod(this.p().slice(s * G.en, (s + 1) * G.en)); } },
    bas: function (e) {
      var b = e.target.closest('[data-q=p]'), ben = this, r; if (!b) return; r = this.p()[+b.dataset.n] === gec.renk ? 'B' : gec.renk; this.boya(b, r); ses.tik(); gec.el = 1; try { b.releasePointerCapture(e.pointerId); } catch (x) {}
      function git(x) { var k = document.elementFromPoint(x.clientX, x.clientY); k = k && k.closest('[data-q=p]'); if (k && el.g.contains(k)) ben.boya(k, r); }
      function dur() { document.removeEventListener('pointermove', git); document.removeEventListener('pointerup', dur); document.removeEventListener('pointercancel', dur); gec.yan = []; [].forEach.call(el.g.querySelectorAll('.ekr-ps.hatali'), function (x) { x.classList.remove('hatali'); }); if (!bittiMi(gi)) el.m.hidden = true; degisti(); }
      document.addEventListener('pointermove', git); document.addEventListener('pointerup', dur); document.addEventListener('pointercancel', dur);
    },
    tik: function (q, b, e) { if (q === 'renk') { gec.renk = b.dataset.n; ciz(); } else if (!gec.el) { this.boya(b, this.p()[+b.dataset.n] === gec.renk ? 'B' : gec.renk); degisti(); } gec.el = 0; }, // klavyeyle boyama buradan
    yanCiz: ciz
  };

  /* ------------------------------------------------------------ sayi: değişken kutuları */
  T.sayi = {
    goz: function (k) { var v = (st.v || {})[k]; return '<input type="text" inputmode="numeric" maxlength="4" autocomplete="off" class="ekr-say-g' + ((gec.yan || []).indexOf(k) >= 0 ? ' hatali' : '') + '" data-i="' + k + '" data-f="' + k + '" value="' + hx(v == null ? '' : v) + '" aria-label="Boş kutu">'; },
    h: function () {
      var ben = this, h = G.pist ? '<ol class="ekr-pist">' + G.pist.split(' ').map(function (x) { return '<li>' + Y(x) + '</li>'; }).join('') + '</ol>' : '';
      (G.z || []).forEach(function (z, r) { var v = z.b; h += '<div class="ekr-zincir"><b class="ekr-r">' + Y(z.ad) + '</b><span class="ekr-kutu">' + z.b + '</span>' + z.i.map(function (q, i) { v += +q; return '<span class="ekr-is">' + hx(q.replace('-', '−')) + ' &rarr;</span>' + (z.bos.indexOf(i + 1) >= 0 ? ben.goz('z' + r + ',' + (i + 1)) : '<span class="ekr-kutu">' + v + '</span>'); }).join('') + '</div>'; });
      if (G.l) h += '<div class="ekr-tab"><table><thead><tr><th>Ne oldu?</th>' + G.bas.map(function (x) { return '<th>' + Y(x) + '</th>'; }).join('') + '</tr></thead><tbody>' + G.l.map(function (l, r) { return '<tr><td>' + Y(l.m) + '</td>' + l.d.map(function (v, i) { return '<td>' + (v === null ? '<span class="ekr-kutu">' + (r ? '' : G.ilk[i]) + '</span>' : ben.goz('l' + r + ',' + i)) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
      return h;
    },
    yaz: function (g) { var v = g.value.replace(/[^\d-]/g, ''); if (v !== g.value) g.value = v; (st.v = st.v || {})[g.dataset.i] = v; g.classList.remove('hatali'); degisti(); },
    yanCiz: ciz
  };

  /* ------------------------------------------------------------ sirala: kabarcık sıralama */
  T.sirala = {
    h: function () {
      if (!st.s) { var y = EM.siralaBas(G); for (var q in y) st[q] = y[q]; } var d = G.l.map(function (x) { return x.d; }), en = Math.max.apply(null, d), az = Math.min.apply(null, d), n = st.s.length;
      return '<div class="ekr-dizi" style="--n:' + n + '">' + st.s.map(function (i, k) { var x = G.l[i], v = st.b || k >= n - st.g; return '<div class="' + (!st.b && (k === st.j || k === st.j + 1) ? 'bak' : '') + (v ? ' v' : '') + '"><span class="ekr-boy" style="height:' + Math.round(34 + 90 * (x.d - az) / (en - az)) + 'px"></span><span class="ekr-r">' + Y(x.s) + '</span><b>' + hx(x.a) + '</b></div>'; }).join('') + '</div>' +
        (st.b ? '<p class="ekr-kucuk">Küçükten büyüğe sıralandı.</p>' : '<p class="ekr-sm kucuk">' + Y(G.l[st.s[st.j]].s) + ' ' + hx(G.l[st.s[st.j]].a) + ' ile ' + Y(G.l[st.s[st.j + 1]].s) + ' ' + hx(G.l[st.s[st.j + 1]].a) + '. Ne yapalım?</p><div class="ekr-sec iki"><button type="button" class="btn" data-q="d" data-f="d">' + Y('🔄') + ' Yerlerini değiştir</button><button type="button" class="btn" data-q="k" data-f="k">' + Y('👍') + ' Böyle kalsın</button></div><p class="ekr-kucuk">' + (st.g + 1) + '. tur</p>');
    },
    tik: function (q) {
      var g = st.g, x = EM.siralaAdim(G, st, q === 'd'); if (!x) { yanlis(q === 'd' ? 'Soldaki daha büyük değil. Yer değiştirmesinler.' : 'Soldaki daha büyük. Sağa geçmeli.'); return; }
      ses.tik(); yeni(); if (st.b) dogru(); else if (st.g > g) mesaj((g + 1) + '. tur bitti. En büyük olan sona geçti, baştan bak.', 'bil');
    }
  };

  /* ------------------------------------------------------------ agac: evet / hayır */
  T.agac = {
    h: function () {
      var i = st.i = st.i || 0, k = G.k[i], y = gec.yol = gec.yol || '', kutu = {}, ad = [], ben = this;
      (function gez(a) { if (typeof a === 'string') { ad.push(a); kutu[a] = []; } else { gez(a[1]); gez(a[2]); } })(G.a); G.k.slice(0, i).forEach(function (x) { kutu[EM.agacDal(G.a, x.y)].push(x.a); });
      return (k && !oku ? '<div class="ekr-soru"><p class="ekr-say">Kart <b>' + (i + 1) + '</b> / ' + G.k.length + '</p><span class="ekr-k buyuk">' + yuz(k.a) + '</span><p class="ekr-sm">' + Y(EM.agacDal(G.a, y)[0]) + '</p><div class="ekr-sec iki"><button type="button" class="btn" data-q="E" data-f="E">' + Y('✅') + ' Evet</button><button type="button" class="btn" data-q="H" data-f="H">' + Y('❌') + ' Hayır</button></div></div>' : '') +
        '<div class="ekr-kutular">' + ad.map(function (a) { return '<div><b>' + Y(a) + '</b>' + kutu[a].map(function (x) { return '<span>' + Y(x) + '</span>'; }).join('') + '</div>'; }).join('') + '</div>';
    },
    tik: function (q) {
      var k = G.k[st.i], y = gec.yol; if (k.y[y.length] !== q) { yanlis('Bir daha düşün: ' + yalin(k.a) + '. ' + EM.agacDal(G.a, y)[0]); return; }
      gec.yol = y + q; ses.tik(); if (gec.yol.length === k.y.length) { gec.yol = ''; st.i++; yeni(); if (st.i >= G.k.length) dogru(); else mesaj(yalin(k.a) + ' kutusunu buldu: ' + EM.agacDal(G.a, k.y), 'ok'); } else yeni();
    }
  };

  /* ------------------------------------------------------------ zar: kurala göre parça tak */
  var PARCA = {
    gk: '<rect x="50" y="70" width="120" height="120" rx="14" fill="#60a5fa" stroke="#1e3a8a" stroke-width="4"/>', gy: '<circle cx="110" cy="130" r="64" fill="#86efac" stroke="#14532d" stroke-width="4"/>',
    robo: '<path d="M110 70V46" stroke="#475569" stroke-width="5"/><circle cx="110" cy="42" r="8" fill="#f59e0b"/><rect x="50" y="70" width="120" height="96" rx="20" fill="#cbd5e1" stroke="#475569" stroke-width="4"/><rect x="72" y="172" width="76" height="40" rx="10" fill="#94a3b8" stroke="#475569" stroke-width="4"/><circle cx="85" cy="110" r="13" fill="#fff" stroke="#475569" stroke-width="3"/><circle cx="135" cy="110" r="13" fill="#fff" stroke="#475569" stroke-width="3"/><circle cx="85" cy="110" r="6" fill="#0f172a"/><circle cx="135" cy="110" r="6" fill="#0f172a"/><path d="M88 145h44" stroke="#475569" stroke-width="6" stroke-linecap="round"/>',
    z1: goz(110, 118, 24), z2: goz(86, 118, 15) + goz(134, 118, 15), z3: goz(76, 122, 12) + goz(110, 108, 12) + goz(144, 122, 12), agiz: '<path d="M84 158q26 20 52 0" fill="none" stroke="#0f172a" stroke-width="5" stroke-linecap="round"/>',
    tac: '<path d="M66 72 60 26l28 22 22-30 22 30 28-22-6 46z" fill="#facc15" stroke="#a16207" stroke-width="4"/>', pel: '<path d="M54 120Q20 190 30 226l160 0Q200 190 166 120z" fill="#dc2626" stroke="#7f1d1d" stroke-width="4"/>', sap: '<path d="M110 2 72 66h76z" fill="#7c3aed" stroke="#4c1d95" stroke-width="4"/><path d="M52 68h116" stroke="#4c1d95" stroke-width="12" stroke-linecap="round"/><circle cx="108" cy="42" r="5" fill="#fde047"/>',
    goz: '<path d="M66 98h38v24H66zM116 98h38v24h-38z" fill="#0f172a"/><path d="M104 106h12" stroke="#0f172a" stroke-width="5"/>', pap: '<path d="m110 178-32-16v32zM110 178l32-16v32z" fill="#e11d48" stroke="#881337" stroke-width="3"/><circle cx="110" cy="178" r="7" fill="#881337"/>', biy: '<path d="M110 134q-26 22-44 2 18 2 26-10 10-8 18 2 8-10 18-2 8 12 26 10-18 20-44-2z" fill="#451a03"/>', kul: '<path d="M46 112V96a64 58 0 0 1 128 0v16" fill="none" stroke="#111827" stroke-width="9"/><rect x="34" y="98" width="22" height="42" rx="9" fill="#ef4444"/><rect x="164" y="98" width="22" height="42" rx="9" fill="#ef4444"/>'
  };
  function goz(x, y, r) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#fff" stroke="#0f172a" stroke-width="3"/><circle cx="' + x + '" cy="' + (y + 2) + '" r="' + r * .45 + '" fill="#0f172a"/>'; }
  function kisilik(z) { var p = z.map(function (x, i) { return G.tur[i].o[x[1]].p; }), a = '', v = function (k) { return p.indexOf(k) >= 0; }; if (v('pel')) a += PARCA.pel; a += G.taban === 'robo' ? PARCA.robo : v('gk') ? PARCA.gk + PARCA.agiz : v('gy') ? PARCA.gy + PARCA.agiz : ''; p.forEach(function (k, i) { if (!/^(gk|gy|pel)$/.test(k) && p.indexOf(k) === i) a += PARCA[k] || ''; }); return '<svg class="ekr-kisilik" viewBox="0 0 220 232" role="img" aria-label="Karakterin">' + a + '</svg>'; }
  var ZN = [[4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]];
  function zarH(n) { var i, h = ''; for (i = 0; i < 9; i++) h += '<i' + (n && ZN[n - 1].indexOf(i) >= 0 ? ' class="n"' : '') + '></i>'; return '<span class="ekr-zar" id="ekr-zar" role="img" aria-label="Zar: ' + (n || 'atılmadı') + '">' + h + '</span>'; }
  function zarSalla(bit) { var bu = kosu, n = 0, s = 0; (function a() { if (bu !== kosu) return; var z = $('zar'); n = 1 + Math.floor(Math.random() * 6); if (z) z.outerHTML = zarH(n); if (++s < 8) { ses.tik(); setTimeout(a, 80); } else bit(n); })(); }
  T.zar = {
    h: function () {
      var z = st.z = st.z || [], i = z.length, t = G.tur[i];
      return '<div class="ekr-iki zar">' + kisilik(z) + '<div class="ekr-prog">' + (t && !oku ? '<h2>' + hx(t.ad) + ' <small>' + (i + 1) + ' / ' + G.tur.length + '</small></h2><div class="ekr-zars">' + zarH(st.bek || 0) + (st.bek ? '<b>' + st.bek + ' geldi. Hangi kural?</b>' : '<button type="button" class="btn primary ekr-b" data-q="at" data-f="at">' + Y('🎲') + ' Zar at</button>') + '</div>' +
        '<div class="ekr-sec tek">' + t.o.map(function (o, n) { return '<button type="button" class="btn" data-q="o" data-n="' + n + '" data-f="o' + n + '"' + (st.bek ? '' : ' disabled') + '><b>' + hx(o.m) + '</b> &rarr; ' + hx(o.a) + '</button>'; }).join('') + '</div>' : '<ul class="ekr-ozet">' + z.map(function (x, n) { return '<li><span>' + hx(G.tur[n].ad) + ': zar ' + x[0] + '</span><b>' + hx(G.tur[n].o[x[1]].a) + '</b></li>'; }).join('') + '</ul>') + '</div></div>';
    },
    tik: function (q, b) {
      if (q === 'at') { if (st.bek || gec.at) return; gec.at = 1; b.disabled = true; zarSalla(function (n) { gec.at = 0; st.bek = n; yeni(); }); return; }
      var t = G.tur[st.z.length], n = +b.dataset.n; if (t.o[n].n.indexOf(st.bek) < 0) { yanlis('Zar ' + st.bek + ' geldi. Bu kural ona uymuyor.'); return; }
      st.z.push([st.bek, n]); st.bek = 0; ses.tik(); yeni(); if (st.z.length >= G.tur.length) dogru();
    }
  };

  /* ------------------------------------------------------------ harita ve tahta: resmi seç, kareye dokun */
  function damga(l, bos) { if (!gec.dam || !l.some(function (x) { return x[0] === gec.dam; }) && gec.dam !== '-') gec.dam = l[0][0]; return '<div class="ekr-tepsi damga">' + l.concat([['-', '', 'Sil']]).map(function (x) { return '<button type="button" class="ekr-k' + (x[0] === gec.dam ? ' secili' : '') + '" data-q="dam" data-n="' + x[0] + '" data-f="d' + x[0] + '" aria-pressed="' + (x[0] === gec.dam) + '"><span class="ekr-r">' + (x[1] ? Y(x[1]) : '⌫') + '</span><span class="ekr-a">' + x[2] + '</span></button>'; }).join('') + '</div>'; }
  T.harita = {
    h: function () {
      var h = st.h = st.h || {}, l = [['S', G.b, 'Başlangıç'], ['G', G.h, 'Hedef']], r, c, a, s, o = '', im = {}; Object.keys(G.du).forEach(function (k) { l.push([k, G.du[k], 'Engel']); }); Object.keys(G.od || {}).forEach(function (k) { l.push([k, G.od[k], 'Ödül']); }); l.forEach(function (x) { im[x[0]] = x[1]; });
      for (r = 0; r < G.boy; r++) for (c = 0; c < G.en; c++) { a = r + ',' + c; s = h[a]; o += '<button type="button" class="ekr-kare' + (G.du[s] ? ' du' : '') + (s === 'S' ? ' bas' : s === 'G' ? ' son' : '') + '" data-q="kare" data-n="' + a + '" data-f="k' + a + '" aria-label="' + (r + 1) + '. satır ' + (c + 1) + '. kare' + (s ? ' ' + im[s] : ' boş') + '">' + (s ? Y(im[s]) : '') + '</button>'; }
      return (oku ? '' : damga(l)) + '<div class="ekr-haritalar"><div class="ekr-harita" style="--en:' + G.en + ';--boy:' + G.boy + '"><div class="ekr-iz">' + o + '</div></div></div>';
    },
    tik: function (q, b) {
      if (q === 'dam') { gec.dam = b.dataset.n; ciz(); return; } var a = b.dataset.n, k, h = st.h; ses.tik();
      if (gec.dam === '-' || h[a] === gec.dam) delete h[a]; else { if (/[SG]/.test(gec.dam)) for (k in h) if (h[k] === gec.dam) delete h[k]; h[a] = gec.dam; if (gec.dam === 'S') gec.dam = 'G'; else if (gec.dam === 'G') gec.dam = Object.keys(G.du)[0]; } yeni();
    }
  };
  function tahtaH(t, oz, dugme, M) {
    var o = '', i, p, s; for (i = 0; i < 25; i++) { p = EM.masaKare(i); s = i === 0 ? '🚩' : i === 24 ? '🏆' : oz[t[i]]; o += '<' + (dugme && i && i < 24 ? 'button type="button" data-q="kare" data-n="' + i + '" data-f="t' + i + '" aria-label="' + (i + 1) + '. kare' + (s ? ' ' + s : ' boş') + '"' : 'span') + ' class="ekr-kare' + (i === 0 ? ' bas' : i === 24 ? ' son' : '') + '" style="grid-row:' + (p[0] + 1) + ';grid-column:' + (p[1] + 1) + '"><em>' + (i + 1) + '</em>' + (s ? Y(s) : '') + '</' + (dugme && i && i < 24 ? 'button' : 'span') + '>'; }
    if (M) M.o.forEach(function (x, n) { p = EM.masaKare(x.k); o += '<span class="ekr-piyon p' + n + '" style="left:' + p[1] * 20 + '%;top:' + p[0] * 20 + '%">' + (n + 1) + '</span>'; });
    return '<div class="ekr-harita tahta" style="--en:5;--boy:5"><div class="ekr-iz">' + o + '</div></div>';
  }
  T.tahta = {
    h: function () { var t = st.t = st.t || {}, ad = { c: 'Canavar', y: 'Yıldız', i: 'Kaydırak', z: 'Zar', b: 'Çukur' }; return (oku ? '' : damga(Object.keys(G.oz).map(function (k) { return [k, G.oz[k], ad[k] || '']; }))) + '<p class="ekr-kucuk">' + Object.keys(t).length + ' özel kare koydun.</p>' + tahtaH(t, G.oz, !oku); },
    tik: function (q, b) { if (q === 'dam') { gec.dam = b.dataset.n; ciz(); return; } var a = b.dataset.n; ses.tik(); if (gec.dam === '-' || st.t[a] === gec.dam) delete st.t[a]; else st.t[a] = gec.dam; yeni(); }
  };
  T.oyna = {
    h: function () {
      var O = gec.O = gec.O || oyunKur(), M = gec.M = gec.M || EM.masaBas(), k = {}, i, b = M.son != null; for (i in O.t) k[O.t[i]] = 1;
      return '<div class="ekr-iki"><div class="ekr-haritalar">' + tahtaH(O.t, G.oz, false, M) + '</div><div class="ekr-prog">' + (O.hazir ? '<p class="ekr-kucuk">Kendi tahtan yok, hazır tahta geldi. Kendi tahtanı 30. oturumdaki “Oyun Tahtamız” etkinliğinde yaparsın.</p>' : '') +
        '<ul class="ekr-kurallar">' + Object.keys(G.oz).filter(function (x) { return k[x]; }).map(function (x) { return '<li>' + Y(G.oz[x]) + ' ' + EM.ETKI[O.k[x]][0] + '</li>'; }).join('') + '</ul><div class="ekr-oyuncu"><span class="p0' + (!b && M.s === 0 ? ' sira' : '') + '">1. oyuncu ' + Y('⭐') + ' ' + M.o[0].y + '</span><span class="p1' + (!b && M.s === 1 ? ' sira' : '') + '">2. oyuncu ' + Y('⭐') + ' ' + M.o[1].y + '</span></div>' +
        '<div class="ekr-zars">' + zarH(gec.z || 0) + '<button type="button" class="btn primary ekr-b" data-q="' + (b ? 'yine' : 'at') + '" data-f="at">' + (b ? 'Yeniden oyna' : Y('🎲') + ' ' + (M.s + 1) + '. oyuncu: zar at') + '</button></div><p class="ekr-olay" role="status">' + (gec.olay || '') + '</p></div></div>';
    },
    tik: function (q, b) {
      if (q === 'yine') { gec.M = null; gec.olay = ''; gec.z = 0; ciz(); return; } if (gec.at) return; gec.at = 1; b.disabled = true;
      zarSalla(function (n) {
        var M = gec.M, kim = M.s, r = EM.masaAt(M, gec.O.t, gec.O.k, n), son, bu = kosu; gec.z = n; gec.olay = '<b>' + (kim + 1) + '. oyuncu ' + n + ' attı.</b> ' + r.a.map(function (x) { return Array.isArray(x) ? Y(G.oz[x[0]]) + ' ' + hx(x[1]) + '.' : x === 'bekle' ? 'Öbür oyuncu bu tur bekliyor.' : hx(x); }).join(' ');
        son = M.o[kim].k; if (r.ara != null && r.ara !== son) { M.o[kim].k = r.ara; ciz(); el.g.querySelector('[data-f=at]').disabled = true; setTimeout(function () { if (bu !== kosu) return; M.o[kim].k = son; gec.at = 0; ses.tik(); ciz(); }, 700); } else { gec.at = 0; ciz(); }
        if (M.son != null) { st.bitti = 1; gec.olay = '<b>' + (M.son + 1) + '. oyuncu kazandı!</b>'; ciz(); dogru('🏆 ' + (M.son + 1) + '. oyuncu bitişe ulaştı! ' + (G.s || 'Kuralların çalışıyor.')); }
      });
    }
  };

  /* ------------------------------------------------------------ ciz: serbest çizim */
  var KALEM = ['#111827', '#dc2626', '#2563eb', '#16a34a', '#f59e0b', '#7c3aed', '#db2777', '#92400e'], KALEMAD = ['Siyah', 'Kırmızı', 'Mavi', 'Yeşil', 'Turuncu', 'Mor', 'Pembe', 'Kahverengi'];
  T.ciz = {
    yol: function (c) { var d = 'M' + c[2] + ' ' + c[3], i; for (i = 4; i < c.length; i += 2) d += 'L' + c[i] + ' ' + c[i + 1]; return '<path d="' + d + (c.length === 4 ? 'h.1' : '') + '" fill="none" stroke="' + (KALEM.indexOf(c[0]) >= 0 ? c[0] : '#111827') + '" stroke-width="' + (+c[1] || 5) + '" stroke-linecap="round" stroke-linejoin="round"/>'; },
    h: function () {
      var c = st.c = Array.isArray(st.c) ? st.c : []; gec.renk = gec.renk || KALEM[0]; gec.kal = gec.kal || 6;
      return (oku ? '' : '<div class="ekr-renk kalem">' + KALEM.map(function (x, i) { return '<button type="button" class="' + (x === gec.renk ? 'secili' : '') + '" data-q="renk" data-n="' + x + '" data-f="r' + i + '" style="background:' + x + '" aria-label="' + KALEMAD[i] + '" aria-pressed="' + (x === gec.renk) + '"></button>'; }).join('') + [[6, 'İnce'], [14, 'Kalın']].map(function (x) { return '<button type="button" class="btn' + (gec.kal === x[0] ? ' secili' : '') + '" data-q="kal" data-n="' + x[0] + '" data-f="w' + x[0] + '">' + x[1] + '</button>'; }).join('') + '<button type="button" class="btn" data-q="geri" data-f="geri"' + (c.length ? '' : ' disabled') + '>↩ Geri al</button></div>') +
        '<svg class="ekr-tuval" id="ekr-tuval" viewBox="0 0 800 450" role="img" aria-label="Çizim alanı">' + c.map(this.yol).join('') + '</svg>' + (G.yaz ? '<label class="ekr-alan"><span>' + hx(G.yaz) + '</span><input type="text" class="uinp" maxlength="80" data-i="y" data-f="y" value="' + hx(st.y || '') + '"' + (oku ? ' readonly' : '') + '></label>' : '');
    },
    yaz: function (g) { st.y = g.value; degisti(); },
    tik: function (q, b) { if (q === 'renk') gec.renk = b.dataset.n; else if (q === 'kal') gec.kal = +b.dataset.n; else st.c.pop(); if (q === 'geri') yeni(); else ciz(); },
    bas: function (e) {
      var t = e.target.closest('#ekr-tuval'), ben = this, c, p, i = 0; if (!t) return; e.preventDefault(); if (JSON.stringify(st).length > 200000) { mesaj('Kâğıt doldu. Biraz geri al.'); return; }
      function n(x) { var r = t.getBoundingClientRect(); return [Math.round((x.clientX - r.left) / r.width * 800), Math.round((x.clientY - r.top) / r.height * 450)]; }
      p = n(e); c = [gec.renk, gec.kal, p[0], p[1]]; st.c.push(c); t.insertAdjacentHTML('beforeend', ben.yol(c)); var y = t.lastElementChild;
      function git(x) { if (x.pointerId !== e.pointerId) return; var q = n(x), l = c.length; if (Math.abs(q[0] - c[l - 2]) + Math.abs(q[1] - c[l - 1]) < 5 || l > 3000) return; c.push(q[0], q[1]); y.setAttribute('d', y.getAttribute('d').replace('h.1', '') + 'L' + q[0] + ' ' + q[1]); }
      function dur(x) { if (x.pointerId !== e.pointerId) return; document.removeEventListener('pointermove', git); document.removeEventListener('pointerup', dur); document.removeEventListener('pointercancel', dur); yeni(); }
      document.addEventListener('pointermove', git); document.addEventListener('pointerup', dur); document.addEventListener('pointercancel', dur);
    }
  };

  /* ------------------------------------------------------------ form */
  T.form = {
    h: function () {
      var f = st.f = st.f || {}, h = '<div class="ekr-form">' + G.l.map(function (a, i) {
        if (!a.o) return '<label class="ekr-alan"><span>' + Y(a.ad) + '</span><input type="text" class="uinp" maxlength="' + (a.en || 60) + '" data-i="' + i + '" data-f="i' + i + '" value="' + hx(f[i] == null ? '' : f[i]) + '"' + (a.or_ ? ' placeholder="Örnek: ' + hx(a.or_) + '"' : '') + ' autocomplete="off"' + (oku ? ' readonly' : '') + '></label>';
        return '<div class="ekr-alan" role="group" aria-label="' + hx(a.ad) + '"><span>' + Y(a.ad) + '</span><div class="ekr-hap">' + a.o.map(function (x, n) { return '<button type="button" class="btn' + (f[i] === n ? ' secili' : '') + '" data-q="o" data-l="' + i + '" data-n="' + n + '" data-f="o' + i + '_' + n + '" aria-pressed="' + (f[i] === n) + '">' + Y(EM.ETKI[x] ? EM.ETKI[x][0] : x) + '</button>'; }).join('') + '</div></div>'; }).join('') + '</div>';
      return G.kart ? '<div class="ekr-iki kart">' + h + '<div id="ekr-kk">' + this.kart() + '</div></div>' : h;
    },
    kart: function () { var f = st.f, v = function (i) { return f[i] == null ? '' : G.l[i].o ? G.l[i].o[f[i]] : f[i]; }; return '<div class="ekr-oyunk ' + G.kart + '"><b>' + (hx(v(0)) || 'Kartının adı') + '</b><div class="ekr-r">' + (v(1) ? Y(v(1)) : '?') + '</div><p>' + (Y(v(2)) || '…') + '</p><small>' + Y(G.l[3].ad) + ' ' + hx(v(3)) + '</small></div>'; },
    yaz: function (g) { st.f[g.dataset.i] = g.value; if (G.kart) $('kk').innerHTML = this.kart(); degisti(); },
    tik: function (_, b) { st.f[b.dataset.l] = +b.dataset.n; ses.tik(); yeni(); }
  };

  /* ------------------------------------------------------------ sertifika */
  T.sertifika = {
    h: function () {
      var t = new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }), ad = st.ad || b0.ad || b0.ogrAd || '';
      return (oku ? '' : '<label class="ekr-alan ekr-yazma"><span>Adın</span><input type="text" class="uinp" maxlength="50" data-i="ad" data-f="ad" value="' + hx(ad) + '"></label>') + '<div class="ekr-sert" id="ekr-sert"><div class="ekr-r">' + Y('🏅') + '</div><h2>Algoritma Uzmanı</h2><p>Bu sertifika</p><strong id="ekr-sad">' + (hx(ad) || '................') + '</strong><p>adlı öğrenciye İşlem ve Algoritma Atölyesi’ni tamamladığı için verilmiştir.</p><p class="ekr-rozetler">' + Y('🤖') + ' Kodlama ' + Y('🔁') + ' Döngü ' + Y('🔀') + ' Koşul ' + Y('📦') + ' Değişken ' + Y('🧩') + ' Fonksiyon</p><small>' + hx(t) + '</small></div>' + (oku ? '' : '<div class="ad-duzen ekr-yazma"><button type="button" class="btn primary ekr-b" data-q="yazdir">' + Y('🖨️') + ' Yazdır</button></div>');
    },
    son: function () { if (!oku && !bittiMi(gi)) { if (S.b.length < E.g.length - 1) mesaj('Önce öbür görevleri bitir, sertifikan tamamlansın.'); else dogru('Bir yılı tamamladın. Seninle gurur duyuyoruz!'); } },
    yaz: function (g) { st.ad = g.value; $('sad').textContent = g.value || '................'; degisti(); }, tik: function () { window.print(); }
  };

  if (!daAcik()) { yuk.textContent = 'Giriş sistemi bu kopyada kapalı.'; return; }
  if (DA.hazir) basla(); else { document.addEventListener('dahazir', basla); setTimeout(basla, 9000); }
}
