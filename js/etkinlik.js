/* Ders Atölyesi · Ekranda yapılan çalışma kâğıdı (etkinlik.html?k=<konu kodu>&e=<kâğıt>; docs/MIMARI.md 6.39, SQL 54)
   Kâğıt tek resimdir; üstüne noktası noktasına kart (K), yapıştırma yeri (Y), yazı (T), işaret (M), boya karesi (P), çizgi eşi (L)
   ve yön haritası (R) oturur. Veri: js/etkinlik/<dosya>.json (kaynak/etkinlik/uret.py). Ölçü birimi pt; --o = 1 pt kaç piksel.
   Durum S: k kesilen kartlar [{i, x, y, s, a, z}], t yazılar, m işaretler, p boyalar, c çizimler [{r, k, n, b, d}], a açılan kapaklar.
   b >= 0 olan çizim kartın içine aittir, kartla birlikte taşınır. Öğretmen &ogr=<öğrenci> ile öğrencinin kâğıdını salt okunur açar. */
function initEtkinlik() {
  var kok = document.getElementById('et'), yuk = document.getElementById('et-yuk'), u = new URLSearchParams(location.search);
  var KOD = u.get('k') || '', KG = u.get('e') || '', OGR = u.get('ogr') || '', dk = KOD.replace(/-\d+$/, ''), oturum = +(KOD.match(/-(\d+)$/) || [])[1];
  var hx = function (s) { return daHx(s == null ? '' : s); }, sb, tok = '', kimlik = '', oku = false, V, S, geri = [], ileri = [], arac = 'el', renk = '#1d4ed8', kalin = 2, sec = -1, olc = 1, sig = 1;
  var RENK = ['#111827', '#dc2626', '#1d4ed8', '#16a34a', '#f59e0b', '#7c3aed', '#db2777', '#92400e'], dz = (typeof DA_ETKINLIK !== 'undefined' && DA_ETKINLIK[dk]) || null;
  var an = null, bosken = null, el = {}, kay = { t: null, bek: false, isl: false, z: 0 }, uyari = '', bilgi0 = {}, kosu = 0;
  function bilgi(b, t, dg) { kok.innerHTML = '<section class="pkart"><h1>' + hx(b) + '</h1><p class="note">' + hx(t) + '</p><div class="ad-duzen">' + (dg || '<a class="btn" href="index.html">Ana sayfa</a>') + '</div></section>'; yuk.hidden = true; kok.hidden = false; }
  function bos() { return { v: 1, k: [], t: {}, m: [], p: {}, c: [], a: [] }; }
  function r1(n) { return Math.round(n * 10) / 10; }

  /* ------------------------------------------------------------ açılış */
  var basladi = false;
  function basla() {
    if (basladi) return; basladi = true;
    var gor = daGorunumAktif() ? daGorunum() : null, ogt = DA.ben && DA.profil && DA.profil.durum === 'aktif', o = null;
    if (!gor && !ogt) try { o = JSON.parse(localStorage.getItem('da_ogr_ozet') || 'null'); tok = localStorage.getItem('da_ogr_token') || ''; } catch (e) {}
    if (!dz || !oturum || !(dz.kagit[oturum] || []).some(function (x) { return x[0] === KG; })) { bilgi('Çalışma kâğıdı bulunamadı', 'Adres eksik ya da hatalı.'); return; }
    if (!gor && !ogt && !(o && tok)) { bilgi('Kâğıdı yapmak için giriş yap', 'Öğrenciysen sınıf kodun ve PIN\'inle, öğretmensen e-postanla giriş yap.', '<a class="btn primary" href="portfolyo.html' + daGeriEk() + '">Öğrenci girişi</a> <a class="btn" href="giris.html?geri=' + encodeURIComponent('etkinlik.html' + location.search) + '">Öğretmen girişi</a>'); return; }
    var ders = gor ? gor.ders : o && o.ders;
    if (!ogt && ders !== dk) { bilgi('Bu kâğıt senin dersinden değil', 'Kendi dersini ana sayfada bulabilirsin.'); return; }
    kimlik = tok ? 'o_' + (o.sube || '') + '_' + (o.ad || '') : gor ? 'g' : 'ogt'; oku = !!OGR && !!ogt; bilgi0.ad = tok ? o.ad || '' : ''; bilgi0.gor = !!gor; bilgi0.ogt = !!ogt;
    var veri = fetch('js/etkinlik/' + dz.dosya + '.json', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error('Kâğıt dosyası açılamadı.'); return r.json(); });
    var kayit = tok || oku ? daSupa().then(function (s) { sb = s; return oku ? sb.rpc('ogt_etkinlik_al', { p_ogrenci: OGR, p_kod: KOD, p_kagit: KG }) : sb.rpc('ogr_etkinlik_al', { p_token: tok, p_kod: KOD, p_kagit: KG }); })
      .then(function (r) { if (r.error) { if (oku) throw r.error; return { hata: r.error.message }; } return r.data || {}; }, function (e) { if (oku) throw e; return { hata: 'İnternet yok' }; }) : Promise.resolve({});
    Promise.all([veri, kayit]).then(function (a) {
      V = a[0].kagit.find(function (x) { return x.k === KG; }); if (!V) throw new Error('Bu kâğıt dosyada yok.');
      var s = a[1], y = null; bilgi0.teslim = s.teslim; bilgi0.not = s.not; bilgi0.kapali = s.kapali; bilgi0.ogrAd = s.ad; bilgi0.puan = s.puan; bilgi0.ogr = s.ogr || ''; bilgi0.toplam = s.toplam;
      if (s.kapali) uyari = 'Kayıt kapalı: yaptıkların yalnız bu bilgisayarda durur.'; else if (s.hata) uyari = /giriş/i.test(s.hata) ? s.hata : 'Şu an kaydedilemiyor. Çalışman bu bilgisayarda duruyor.';
      if (!oku) try { y = JSON.parse(localStorage.getItem(yerel()) || 'null'); } catch (e) {}
      if (y && y.o && s.ogr && y.o !== s.ogr) y = null; // aynı adlı başka öğrenci
      S = y && y.d && (y.bek || !s.veri) ? y.d : s.veri || bos();
      ['k', 'm', 'c', 'a'].forEach(function (q) { if (!Array.isArray(S[q])) S[q] = []; }); ['t', 'p'].forEach(function (q) { if (!S[q] || typeof S[q] !== 'object') S[q] = {}; });
      onDoldur(); kay.bek = !!(y && y.bek && tok); kur(); if (kay.bek) kaydetSonra(1500);
    }).catch(function (e) { bilgi('Kâğıt açılamadı', (e && e.message) || String(e), '<a class="btn" href="' + daSayfa(KOD) + '">Konuya dön</a>'); });
  }
  function yerel() { return 'da_etk_' + kimlik + '_' + KOD + '_' + KG; }
  function onDoldur() {
    var d = new Date(); if (oku) return;
    V.T.forEach(function (t, i) {
      if (S.t[i] != null || !t[5]) return; var x = '';
      if (t[5] === 'ad') x = bilgi0.ad; else if (t[5] === 'gun') x = d.getDate(); else if (t[5] === 'ay') x = d.getMonth() + 1;
      else if (t[5] === 'yil') x = String(d.getFullYear()).slice(-(t[2] < 12 ? 1 : 2)); else if (t[5] === 'tarih') x = d.toLocaleDateString('tr-TR');
      if (x !== '' && x != null) S.t[i] = String(x);
    });
  }

  /* ------------------------------------------------------------ ekran */
  var IK = { el: '✋', kalem: '✏️', cizgi: '📏', silgi: '🧽' };
  function kur() {
    var l = dz.kagit[oturum], kart = V.K.length > 0, cizim = !oku;
    document.title = V.ad + ' · Çalışma kâğıdı'; yuk.hidden = true; kok.hidden = false; document.body.classList.add('et-acik');
    kok.innerHTML = '<div class="et-ust"><a class="btn" href="' + (oku ? daSayfa(KOD) + '#dr-etk' : daSayfa(KOD)) + '">&larr; Konu</a><div class="et-bas"><h1>' + hx(V.ad) + '</h1><p>' + hx(oku ? (bilgi0.ogrAd || 'Öğrenci') + ' adlı öğrencinin kâğıdı' : V.ip) + '</p></div>' +
      (l.length > 1 ? '<nav class="et-kagitlar" aria-label="Bu oturumun kâğıtları">' + l.map(function (x, i) { return '<a class="btn' + (x[0] === KG ? ' primary" aria-current="page' : '') + '" title="' + hx(x[1]) + '" href="etkinlik.html?k=' + encodeURIComponent(KOD) + '&e=' + x[0] + (OGR ? '&ogr=' + encodeURIComponent(OGR) : '') + '">' + (i + 1) + '</a>'; }).join('') + '</nav>' : '') + '</div>' +
      '<div class="et-arac" role="toolbar" aria-label="Araçlar">' + (cizim ? '<span class="et-grup">' + dg('el', kart ? 'Kes, taşı, yaz' : 'Yaz, işaretle') + dg('kalem', 'Kalem') + dg('cizgi', 'Düz çizgi') + dg('silgi', 'Silgi') + '</span>' +
      '<span class="et-grup et-renk" id="et-renk">' + RENK.map(function (c, i) { return '<button type="button" data-r="' + c + '" style="--c:' + c + '" aria-label="' + ['Siyah', 'Kırmızı', 'Mavi', 'Yeşil', 'Turuncu', 'Mor', 'Pembe', 'Kahverengi'][i] + '"></button>'; }).join('') + '<select id="et-kalin" aria-label="Kalem kalınlığı"><option value="1">İnce</option><option value="2" selected>Orta</option><option value="5">Kalın</option><option value="11">Boya</option></select></span>' +
      '<span class="et-grup"><button type="button" class="btn et-ikin" id="et-geri" title="Geri al" aria-label="Geri al">↩ <em>Geri al</em></button><button type="button" class="btn" id="et-ileri" title="Yinele" aria-label="Yinele">↪</button></span>' : '') +
      '<span class="et-grup"><button type="button" class="btn" data-z="-1" aria-label="Küçült">−</button><button type="button" class="btn" data-z="0">Sığdır</button><button type="button" class="btn" data-z="1" aria-label="Büyüt">+</button></span>' +
      '<span class="et-grup et-son">' + V.R.map(function (r, i) { return '<button type="button" class="btn et-yesil" data-kos="' + i + '">▶ Çalıştır' + (V.R.length > 1 ? ' ' + (i ? 'C' : 'A') : '') + '</button>'; }).join('') + (V.oz === 'karistir' && !oku ? '<button type="button" class="btn et-yesil" id="et-cek">🂠 Kart çek</button>' : '') +
      '<button type="button" class="btn" id="et-kontrol">✓ Kontrol et</button><button type="button" class="btn" id="et-yaz">Yazdır</button>' + (ogtMi() ? '<button type="button" class="btn" id="et-bosyaz">Boş kâğıdı yazdır</button>' : '') + (cizim ? '<button type="button" class="btn" id="et-bas">Baştan başla</button>' : '') + (tok && !bilgi0.kapali ? '<button type="button" class="btn primary" id="et-ver">Öğretmenime ver</button>' : '') + '</span></div>' +
      '<p class="et-durum" id="et-durum" role="status"></p>' + '<div id="et-sonuc" hidden></div>' + (bilgi0.not && !oku ? '<section class="et-not"><b>Öğretmeninin notu:</b> ' + hx(bilgi0.not) + '</section>' : '') +
      '<div class="et-masa" id="et-masa"><div class="et-kagit" id="et-kagit" style="aspect-ratio:' + V.w + '/' + V.h + '"><img src="' + resim() + '" alt="' + hx(V.ad) + ' çalışma kâğıdı" draggable="false"><div id="et-kat"></div></div></div>' +
      (V.an ? '<div class="et-anlik" id="et-anlik"><span class="et-ann" aria-hidden="true"></span><b></b><span class="et-anm" role="status"></span></div>' : '') +
      (oku ? '<section class="pkart"><h2>Öğrenciye not</h2><label class="note" for="et-ogt">Öğrenci bu notu kâğıdının üstünde görür.</label><textarea id="et-ogt" class="uinp" rows="3" maxlength="500">' + hx(bilgi0.not || '') + '</textarea><div class="ad-duzen"><button type="button" class="btn primary" id="et-notver">Notu gönder</button></div><p class="note" id="et-notd" role="status"></p></section>' : '') +
      '<div class="et-secim" id="et-secim" hidden></div>';
    ['masa', 'kagit', 'kat', 'durum', 'sonuc', 'secim', 'anlik'].forEach(function (q) { el[q] = document.getElementById('et-' + q); });
    el.kagit.classList.toggle('oku', oku); katKur(); sigdir(); aracSec('el'); baglan(); ciz(); durum(uyari || (oku ? okuDurum() : bilgi0.teslim ? 'Bu kâğıdı öğretmenine verdin. Değiştirirsen öğretmenin son hâlini görür.' : tok ? 'Yaptıkların kendiliğinden kaydedilir.' : bilgi0.gor ? 'Öğrenci gözüyle bakıyorsun; kayıt yapılmaz.' : 'Deneme: yaptıkların yalnız bu tarayıcıda durur.')); anlikBak();
    if (ogtMi() && u.get('yazdir') === '1') { var im = el.kagit.querySelector('img'); (im.decode ? im.decode() : Promise.resolve()).catch(function () {}).then(bosYazdir); }
  }
  function ogtMi() { return bilgi0.ogt && !bilgi0.gor && !oku; }
  function okuDurum() { return (bilgi0.teslim ? 'Teslim etti.' : 'Henüz teslim etmedi.') + (bilgi0.toplam ? ' Son kontrolü: ' + bilgi0.puan + ' / ' + bilgi0.toplam + ' doğru.' : ''); }
  function dg(k, ad) { return '<button type="button" class="btn" data-arac="' + k + '" aria-label="' + ad + '" title="' + ad + '" aria-pressed="false"><span aria-hidden="true">' + IK[k] + '</span> <em>' + ad + '</em></button>'; }
  function resim() { return 'assets/etkinlik/' + dz.dosya + '/' + KG + '.webp'; }
  function durum(t) { el.durum.textContent = t; }
  function yer(x, y, w, h) { return DA_KAGIT.yer(V, x, y, w, h); }

  /* Değişmeyen katman: yapıştırma yerleri, yazı, işaret, boya. Kart ve çizim ciz() ile yenilenir. */
  function katKur() {
    var h = '<svg class="et-svg" id="et-svg0" viewBox="0 0 ' + V.w + ' ' + V.h + '"></svg><div id="et-delik"></div>';
    V.P.forEach(function (p, i) { h += '<button type="button" class="et-p" data-p="' + i + '" aria-label="' + (i + 1) + '. kare" style="' + yer(p[0], p[1], p[2], p[3]) + '"></button>'; });
    V.Y.forEach(function (y, i) { h += '<button type="button" class="et-y' + (y[6] ? ' ek' : '') + (y[5] === 'd' ? ' yuvarlak' : '') + '" data-y="' + i + '" aria-label="' + (i + 1) + '. yapıştırma yeri" style="' + yer(y[0], y[1], y[2], y[3]) + '">' + hx(y[6] || '') + '</button>'; });
    V.T.forEach(function (t, i) {
      var cok = t[3] >= 21 && t[2] > 40, o = ' class="et-t" data-t="' + i + '" autocomplete="off" spellcheck="false" maxlength="' + (cok ? 400 : 160) + '" aria-label="' + (t[5] === 'ad' ? 'Ad soyad' : (i + 1) + '. yazı yeri') + '" style="' + yer(t[0], t[1], t[2], t[3]) + '"' + (oku ? ' readonly' : '');
      h += cok ? '<textarea' + o + '></textarea>' : '<input type="text"' + o + '>';
    });
    V.M.forEach(function (m, i) { h += '<button type="button" class="et-m' + (V.oz === 'yildiz' ? ' yildiz' : m[2] > 20 ? ' halka' : '') + '" data-m="' + i + '" aria-pressed="false" aria-label="' + (V.oz === 'yildiz' ? (i % 5 + 1) + ' yıldız' : (i + 1) + '. seçenek') + '" style="' + yer(m[0], m[1], m[2], m[3]) + '"></button>'; });
    el.kat.innerHTML = h + '<div id="et-kart"></div><svg class="et-svg ust" id="et-svg" viewBox="0 0 ' + V.w + ' ' + V.h + '"></svg><div id="et-isaret"></div><div class="et-piyon" id="et-piyon" hidden></div>';
    el.kart = document.getElementById('et-kart'); el.delik = document.getElementById('et-delik'); el.svg = document.getElementById('et-svg'); el.svg0 = document.getElementById('et-svg0'); el.isaret = document.getElementById('et-isaret'); el.piyon = document.getElementById('et-piyon');
    el.T = [].slice.call(el.kat.querySelectorAll('.et-t'));
  }
  var yol = DA_KAGIT.yol; function kartIc(i) { return DA_KAGIT.kartIc(V, S, i); }
  function ciz() {
    var kes = {}, h = '', d = ''; S.k = S.k.filter(function (c) { return V.K[c.i]; }); S.k.forEach(function (c) { kes[c.i] = 1; });
    V.K.forEach(function (k, i) {
      var r = yer(k[0], k[1], k[2], k[3]), acik = S.a.indexOf(i) >= 0;
      if (k[5] === 'o') { h += '<button type="button" class="et-kapak' + (acik ? ' acik' : '') + '" data-kapak="' + i + '" style="' + r + '">' + (acik ? 'Kapağı kapat' : '<b>Gizli resim</b>' + hx(k[4])) + '</button>'; return; }
      if (kes[i] && !V.cok) d += DA_KAGIT.delik(V, i);
      else h += '<button type="button" class="et-k0' + (k[5] === 'd' ? ' yuvarlak' : '') + '" data-k0="' + i + '" aria-label="Kes: ' + hx(k[4]) + '" style="' + r + '">' + kartIc(i) + '</button>';
    });
    S.k.forEach(function (c, n) {
      var k = V.K[c.i], w = k[2] * c.s, y = k[3] * c.s;
      h += '<button type="button" class="et-k' + (n === sec ? ' secili' : '') + (c.z >= 0 ? ' yapisik' : '') + (k[5] === 'd' ? ' yuvarlak' : '') + (k[6] ? ' sekil' : '') + '" data-k="' + n + '" aria-label="Kart: ' + hx(k[4]) + '" style="' + yer(c.x, c.y, w, y) + (c.a ? 'transform:rotate(' + c.a + 'deg);' : '') + '">' + DA_KAGIT.parca(V, k, resim()) + kartIc(c.i) + '</button>';
    });
    el.kart.innerHTML = h; el.delik.innerHTML = d; el.svg.innerHTML = S.c.filter(function (x) { return !(x.b >= 0); }).map(yol).join('');
    el.kat.querySelectorAll('.et-p').forEach(function (b, i) { b.style.backgroundColor = /^#[0-9a-f]{6}$/.test(S.p[i] || '') ? S.p[i] : ''; b.classList.toggle('dolu', !!S.p[i]); });
    el.kat.querySelectorAll('.et-m').forEach(function (b, i) { var v = S.m.indexOf(i) >= 0; if (V.oz === 'yildiz') v = S.m.some(function (j) { return V.M[j][4] === V.M[i][4] && j >= i; }); b.classList.toggle('var', v); b.setAttribute('aria-pressed', v); });
    el.T.forEach(function (t, i) { var v = S.t[i] == null ? '' : String(S.t[i]); if (t.value !== v) t.value = v; t.classList.toggle('dolu', !!v); yaziSigdir(t, i); });
    var g = document.getElementById('et-geri'); if (g) { g.disabled = !geri.length; document.getElementById('et-ileri').disabled = !ileri.length; }
    secimCiz();
  }
  var tuval = document.createElement('canvas').getContext('2d');
  function yaziSigdir(t, i) {
    var q = V.T[i], cok = t.tagName === 'TEXTAREA', p = cok ? 10 : Math.min(11, q[3] * .78), v = t.value; tuval.font = '600 100px Nunito, Arial, sans-serif';
    var w = v ? tuval.measureText(v).width / 100 : 0;
    if (cok) while (p > 5 && Math.ceil(w * p * 1.12 / (q[2] - 5)) * p * 1.25 + (v.split('\n').length - 1) * p * 1.25 > q[3] - 1) p -= .5; else if (w * p > q[2] - 3) p = Math.max(4.2, (q[2] - 3) / w);
    t.style.setProperty('font-size', 'calc(var(--o) * ' + r1(p) + 'px)', 'important');
  }

  /* ------------------------------------------------------------ seçili kart çubuğu */
  function secimCiz() {
    var c = S.k[sec]; el.secim.hidden = !c || oku; el.kat.classList.toggle('kart-elde', !!c); if (!c) return; var k = V.K[c.i], d = k[5] === 'd', s = k[5] === 's';
    el.secim.innerHTML = '<span>' + hx(k[4].slice(0, 40)) + '</span>' + (s || d ? '<button type="button" class="btn" data-s="don">⟳ Döndür</button><button type="button" class="btn" data-s="ters" aria-label="Ters yöne döndür">⟲</button>' : '') + (s ? '<button type="button" class="btn" data-s="buyut" aria-label="Büyüt">＋</button><button type="button" class="btn" data-s="kucult" aria-label="Küçült">－</button>' : '') +
      (!s && !d ? '<button type="button" class="btn" data-s="cogalt">⧉ Çoğalt</button>' : '') + '<button type="button" class="btn" data-s="koy">↺ Geri koy</button><button type="button" class="btn primary" data-s="birak">Tamam</button>';
  }
  function secimIs(q) {
    var c = S.k[sec]; if (!c) return; if (q === 'birak') { sec = -1; ciz(); return; } anla();
    if (q === 'don' || q === 'ters') { var a = V.K[c.i][5] === 'd' ? 360 / 29 : 15; c.a = r1a((c.a || 0) + (q === 'don' ? a : -a)); if (V.K[c.i][5] === 'd') durum('Kaydırma: +' + kaydirma(c)); }
    else if (q === 'buyut' || q === 'kucult') { var y = Math.max(.6, Math.min(4, c.s * (q === 'buyut' ? 1.15 : 1 / 1.15))), k = V.K[c.i]; c.x = r1(c.x - k[2] * (y - c.s) / 2); c.y = r1(c.y - k[3] * (y - c.s) / 2); c.s = Math.round(y * 1000) / 1000; }
    else if (q === 'cogalt') { if (S.k.length > 90) return; var n = JSON.parse(JSON.stringify(c)); n.z = -1; n.x = r1(Math.min(V.w - 30, c.x + 10)); n.y = r1(c.y + 10); if (c.z >= 0) n.s = 1; S.k.push(n); sec = S.k.length - 1; durum('Kart çoğaldı. Yeni kartı yerine yapıştır.'); }
    else if (q === 'koy') { S.k.splice(sec, 1); sec = -1; }
    degisti();
  }
  function r1a(a) { return Math.round(((a % 360) + 360) % 360 * 1000) / 1000; }
  function kaydirma(c) { return (29 - Math.round((c.a || 0) / (360 / 29))) % 29; }

  /* ------------------------------------------------------------ değişiklik, geri al, kayıt */
  function anla() { geri.push(JSON.stringify(S)); if (geri.length > 60) geri.shift(); ileri = []; }
  function degisti(cizme) { if (!cizme) ciz(); isaretSil(); anlikBak(); if (oku) return; kay.bek = true; yerelYaz(); if (tok && !bilgi0.kapali) kaydetSonra(3500); }
  function yerelYaz() { try { localStorage.setItem(yerel(), JSON.stringify({ d: S, bek: !!tok && kay.bek, o: bilgi0.ogr })); } catch (e) {} }
  function kaydetSonra(ms) { clearTimeout(kay.t); kay.t = setTimeout(function () { kaydet(false); }, ms); }
  function kaydet(teslim) {
    if (!tok || bilgi0.kapali || !sb) return Promise.resolve(false); if (kay.isl) { if (!teslim) { kaydetSonra(1500); return Promise.resolve(false); } return kay.isl.then(function () { return kaydet(true); }); }
    clearTimeout(kay.t); var g = JSON.stringify(S), n = denetle(); if (g.length > 300000) { durum('Kâğıtta çok fazla çizim var; bir kısmını sil, sonra kaydedilir.'); return Promise.resolve(false); }
    durum('Kaydediliyor…');
    kay.isl = sb.rpc('ogr_etkinlik_kaydet', { p_token: tok, p_kod: KOD, p_kagit: KG, p_veri: JSON.parse(g), p_puan: n.top ? n.dogru : null, p_toplam: n.top || null, p_teslim: !!teslim }).then(function (r) {
      kay.isl = false; if (r.error) { durum(/giriş/i.test(r.error.message) ? 'Oturumun bitmiş. Yeniden giriş yap; çalışman bu bilgisayarda duruyor.' : 'Kaydedilemedi: ' + r.error.message); return false; }
      if (r.data && r.data.kapali) { bilgi0.kapali = true; durum('Kayıt kapalı: yaptıkların yalnız bu bilgisayarda durur.'); return false; }
      if (JSON.stringify(S) === g) kay.bek = false; else kaydetSonra(2000); yerelYaz(); durum(teslim ? 'Kâğıdın öğretmenine gitti. Eline sağlık!' : 'Kaydedildi.'); return true;
    }, function () { kay.isl = false; durum('İnternet yok. Çalışman bu bilgisayarda duruyor, bağlanınca kaydedilir.'); kaydetSonra(15000); return false; });
    return kay.isl;
  }

  /* ------------------------------------------------------------ kart işleri */
  function ortada(z, x, y) { return x >= z[0] && x <= z[0] + z[2] && y >= z[1] && y <= z[1] + z[3]; }
  function kes(i) { var k = V.K[i]; S.k.push({ i: i, x: k[0], y: k[1], s: 1, a: 0, z: -1 }); sec = S.k.length - 1; return S.k[sec]; }
  function yapistir(c, zi) {
    var z = V.Y[zi], k = V.K[c.i], i, o = Math.min(z[2] / k[2], z[3] / k[3]); if (o > 1) o = Math.min(o, 1.25);
    for (i = S.k.length - 1; i >= 0; i--) if (S.k[i] !== c && S.k[i].z === zi) S.k.splice(i, 1); // eski kart yerine döner
    c.s = Math.round(o * 1000) / 1000; c.z = zi; c.x = r1(z[0] + (z[2] - k[2] * o) / 2); c.y = r1(z[1] + (z[3] - k[3] * o) / 2); sec = -1;
  }
  function birak(c, x, y) {
    var k = V.K[c.i], cx = c.x + k[2] * c.s / 2, cy = c.y + k[3] * c.s / 2, b = -1;
    V.Y.forEach(function (z, i) { if (ortada(z, x, y) || (b < 0 && ortada(z, cx, cy))) b = i; });
    if (b >= 0) { yapistir(c, b); return; }
    c.z = -1; c.x = r1(Math.max(-k[2] * c.s / 2, Math.min(V.w - k[2] * c.s / 2, c.x))); c.y = r1(Math.max(0, Math.min(V.h - 12, c.y)));
    if (c.s < 1 && k[5] !== 's') { c.x = r1(c.x - k[2] * (1 - c.s) / 2); c.y = r1(c.y - k[3] * (1 - c.s) / 2); c.s = 1; }
    if (Math.abs(c.x - k[0]) < 7 && Math.abs(c.y - k[1]) < 7 && k[5] !== 's') { S.k.splice(S.k.indexOf(c), 1); sec = -1; } // kendi yerine bırakılan kart geri konur
  }

  /* ------------------------------------------------------------ dokunma ve fare */
  function nokta(e) { var r = el.kagit.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * V.w, (e.clientY - r.top) / r.height * V.h]; }
  function kartta(x, y) { // çizimin başladığı kart: [kart, yerel x, yerel y, ölçek, açı, sol, üst]
    var n, c, k, w, h, dx, dy, a, X, Y;
    for (n = S.k.length - 1; n >= 0; n--) { c = S.k[n]; k = V.K[c.i]; w = k[2] * c.s; h = k[3] * c.s; a = -(c.a || 0) * Math.PI / 180; dx = x - c.x - w / 2; dy = y - c.y - h / 2; X = dx * Math.cos(a) - dy * Math.sin(a) + w / 2; Y = dx * Math.sin(a) + dy * Math.cos(a) + h / 2; if (X >= 0 && X <= w && Y >= 0 && Y <= h) return { b: c.i, c: c, k: k }; }
    for (n = 0; n < V.K.length; n++) if (V.K[n][5] !== 'o' && (V.cok || !S.k.some(function (q) { return q.i === n; })) && ortada(V.K[n], x, y)) return { b: n, c: { x: V.K[n][0], y: V.K[n][1], s: 1, a: 0 }, k: V.K[n] };
    return null;
  }
  function icine(q, p) { var w = q.k[2] * q.c.s, h = q.k[3] * q.c.s, a = -(q.c.a || 0) * Math.PI / 180, dx = p[0] - q.c.x - w / 2, dy = p[1] - q.c.y - h / 2; return [(dx * Math.cos(a) - dy * Math.sin(a) + w / 2) / q.c.s, (dx * Math.sin(a) + dy * Math.cos(a) + h / 2) / q.c.s]; }
  var is = null, parmak = {}, kaydir = null;
  function baglan() {
    el.kagit.addEventListener('pointerdown', bas); window.addEventListener('pointermove', oynat, { passive: false }); window.addEventListener('pointerup', kaldir); window.addEventListener('pointercancel', iptal);
    el.kat.addEventListener('click', function (e) { if (e.detail === 0) tikla(e.target, null); else if (oku) e.preventDefault(); });
    el.kat.addEventListener('input', function (e) { var i = e.target.dataset.t; if (i == null) return; if (!e.target._geri) { anla(); e.target._geri = 1; } if (e.target.value) S.t[i] = e.target.value; else S.t[i] = ''; e.target.classList.toggle('dolu', !!e.target.value); yaziSigdir(e.target, +i); degisti(true); });
    el.kat.addEventListener('focusin', function (e) { if (e.target.dataset.t == null) return; e.target._geri = 0; if (olc < 1.05 && window.innerWidth < 760 && !oku) buyut(1.45, V.T[e.target.dataset.t]); });
    el.kat.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.matches('input.et-t')) { var i = el.T.indexOf(e.target); if (el.T[i + 1]) { e.preventDefault(); el.T[i + 1].focus(); } } });
    kok.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || el.kat.contains(b)) return; var d = b.dataset;
      if (d.arac) aracSec(d.arac); else if (d.r) { renk = d.r; aracCiz(); if (arac === 'silgi' || (arac === 'el' && !V.P.length)) aracSec('kalem'); } else if (d.z) { if (d.z === '0') sigdir(); else buyut(olc * (d.z === '1' ? 1.25 : .8)); } else if (d.s) secimIs(d.s); else if (d.kos) calistir(+d.kos);
      else if (b.id === 'et-geri') geriAl(geri, ileri); else if (b.id === 'et-ileri') geriAl(ileri, geri); else if (b.id === 'et-kontrol') kontrol(); else if (b.id === 'et-yaz') yazdir(); else if (b.id === 'et-bosyaz') bosYazdir(); else if (b.id === 'et-cek') kartCek();
      else if (b.id === 'et-bas') { if (confirm('Bu kâğıtta yaptıkların silinip baştan başlansın mı?')) { anla(); S = bos(); onDoldur(); sec = -1; degisti(); durum('Kâğıt baştan başladı. Vazgeçersen “Geri al”a bas.'); } }
      else if (b.id === 'et-ver') { b.disabled = true; kaydet(true).then(function (o) { b.disabled = false; if (o) { bilgi0.teslim = true; anlikBak(); } }); }
      else if (b.id === 'et-notver') { var n = document.getElementById('et-ogt').value.trim(), q = document.getElementById('et-notd'); b.disabled = true; sb.rpc('ogt_etkinlik_not', { p_ogrenci: OGR, p_kod: KOD, p_kagit: KG, p_not: n }).then(function (r) { b.disabled = false; q.textContent = r.error ? r.error.message : n ? 'Not gönderildi.' : 'Not kaldırıldı.'; }, function () { b.disabled = false; q.textContent = 'Gönderilemedi, tekrar dene.'; }); }
      else if (b.id === 'et-kapat') { el.sonuc.hidden = true; isaretSil(); anlikBak(); }
    });
    var k = document.getElementById('et-kalin'); if (k) k.addEventListener('change', function () { kalin = +k.value; if (arac === 'el' || arac === 'silgi') aracSec('kalem'); });
    document.addEventListener('keydown', function (e) {
      if (oku || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); if (e.shiftKey) geriAl(ileri, geri); else geriAl(geri, ileri); }
      else if (e.key === 'Escape' && sec >= 0) { sec = -1; ciz(); } else if ((e.key === 'Delete' || e.key === 'Backspace') && sec >= 0) { e.preventDefault(); secimIs('koy'); }
    });
    if (V.an) el.kat.addEventListener('focusout', function (e) { if (e.target.dataset && e.target.dataset.t != null) setTimeout(anlikBak, 0); });
    window.addEventListener('resize', function () { var o = olc <= sig + .001; if (o) sigdir(); });
    document.addEventListener('visibilitychange', function () { if (document.hidden && kay.bek && tok) kaydet(false); });
    window.addEventListener('beforeprint', baskiOnce); window.addEventListener('afterprint', function () { bosBitti(); sigdir(); });
  }
  function geriAl(a, b) { if (!a.length) return; b.push(JSON.stringify(S)); S = JSON.parse(a.pop()); sec = -1; var g = document.activeElement; if (g && g.dataset && g.dataset.t != null) g._geri = 0; degisti(); }
  function aracSec(a) { arac = a; sec = -1; el.kagit.dataset.arac = a; aracCiz(); if (S) ciz(); }
  function aracCiz() {
    kok.querySelectorAll('[data-arac]').forEach(function (b) { if (b.tagName !== 'BUTTON') return; b.classList.toggle('primary', b.dataset.arac === arac); b.setAttribute('aria-pressed', b.dataset.arac === arac); });
    kok.querySelectorAll('#et-renk button').forEach(function (b) { b.classList.toggle('secili', b.dataset.r === renk); });
  }
  function bas(e) {
    bosBitti(); if (oku || (e.pointerType === 'mouse' && e.button)) return; var p = nokta(e);
    if (e.pointerType === 'touch') { parmak[e.pointerId] = [e.clientX, e.clientY]; if (Object.keys(parmak).length === 2 && arac !== 'el') { is = null; el.svg.querySelector('.canli') && ciz(); kaydir = ikili(); return; } }
    if (is || kaydir) return;
    if (arac === 'el') {
      var b = e.target.closest('[data-k],[data-k0]'), n;
      if (b && b.dataset.k != null) { n = +b.dataset.k; is = { t: 'k', n: n, p: p, x: S.k[n].x, y: S.k[n].y, id: e.pointerId }; e.preventDefault(); }
      else if (b && e.pointerType !== 'touch') { is = { t: 'k0', i: +b.dataset.k0, p: p, id: e.pointerId }; e.preventDefault(); }
      else is = { t: 'tik', h: e.target, p: p, id: e.pointerId };
      if (document.activeElement && document.activeElement.dataset && document.activeElement.dataset.t != null && document.activeElement !== e.target) document.activeElement.blur();
      return;
    }
    e.preventDefault(); if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    if (arac === 'silgi') { anla(); is = { t: 'silgi', id: e.pointerId, s: 0 }; sil(p); return; }
    var q = arac === 'cizgi' ? null : kartta(p[0], p[1]), y = q ? icine(q, p) : p;
    is = { t: 'ciz', id: e.pointerId, q: q, c: { r: renk, k: q ? r1(kalin / q.c.s) : kalin, n: [r1(y[0]), r1(y[1])], b: q ? q.b : -1 }, ek: [r1(p[0]), r1(p[1])] }; if (arac === 'cizgi') is.c.d = 1; canli();
  }
  function canli() {
    var g = el.svg.querySelector('.canli'); if (!g) { g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('class', 'canli'); el.svg.appendChild(g); }
    g.innerHTML = yol({ r: is.c.r, k: is.q ? is.c.k * is.q.c.s : is.c.k, n: is.ek });
  }
  function ikili() { var k = Object.keys(parmak), a = parmak[k[0]], b = parmak[k[1]]; return { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, m: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, o: olc }; }
  function oynat(e) {
    if (parmak[e.pointerId]) parmak[e.pointerId] = [e.clientX, e.clientY];
    if (kaydir) { if (Object.keys(parmak).length < 2) return; e.preventDefault(); var y = ikili(), o = kaydir; el.masa.scrollLeft -= y.x - o.x; window.scrollBy(0, o.y - y.y); if (Math.abs(y.m / o.m - 1) > .08) { buyut(o.o * y.m / o.m); y.o = olc; } else { y.m = o.m; y.o = o.o; } kaydir = y; return; }
    if (!is || e.pointerId !== is.id) return; var p = nokta(e), c;
    if (is.t === 'k0' && Math.hypot(p[0] - is.p[0], p[1] - is.p[1]) * olc > 5) { anla(); c = kes(is.i); is = { t: 'k', n: sec, p: is.p, x: c.x, y: c.y, id: is.id, oyn: 1, yeni: 1 }; ciz(); }
    if (is.t === 'k') {
      if (!is.oyn && Math.hypot(p[0] - is.p[0], p[1] - is.p[1]) * olc < 5) return; if (!is.oyn) { anla(); is.oyn = 1; sec = is.n; ciz(); }
      e.preventDefault(); c = S.k[is.n]; c.x = is.x + p[0] - is.p[0]; c.y = is.y + p[1] - is.p[1]; var b = el.kart.querySelector('[data-k="' + is.n + '"]'); if (b) { b.classList.add('ucuyor'); b.style.left = c.x / V.w * 100 + '%'; b.style.top = c.y / V.h * 100 + '%'; }
      V.Y.forEach(function (z, i) { el.kat.querySelector('[data-y="' + i + '"]').classList.toggle('hedef', ortada(z, p[0], p[1])); });
    } else if (is.t === 'ciz') {
      e.preventDefault(); if (is.c.d) { is.ek = is.ek.slice(0, 2).concat([r1(p[0]), r1(p[1])]); is.c.n = is.ek.slice(); canli(); return; }
      (e.getCoalescedEvents ? e.getCoalescedEvents() : [e]).concat([e]).forEach(function (q) { var z = nokta(q), l = is.ek.length; if (Math.hypot(z[0] - is.ek[l - 2], z[1] - is.ek[l - 1]) < 1) return; is.ek.push(r1(z[0]), r1(z[1])); var i = is.q ? icine(is.q, z) : z; is.c.n.push(r1(i[0]), r1(i[1])); }); canli();
    } else if (is.t === 'silgi') { e.preventDefault(); sil(p); }
  }
  function kaldir(e) {
    delete parmak[e.pointerId]; if (kaydir) { if (!Object.keys(parmak).length) kaydir = null; return; }
    if (!is || e.pointerId !== is.id) return; var i = is, p = nokta(e); is = null; el.kat.querySelectorAll('.hedef').forEach(function (b) { b.classList.remove('hedef'); });
    if (i.t === 'k') { if (i.oyn) { birak(S.k[i.n], p[0], p[1]); if (i.yeni || sec >= 0) sec = -1; degisti(); } else { sec = sec === i.n ? -1 : i.n; ciz(); if (sec >= 0) durum('Kart seçili: yapıştırmak istediğin yere dokun ya da sürükle.'); } }
    else if (i.t === 'k0') { anla(); kes(i.i); degisti(); durum('Kart kesildi. Yapıştıracağın kutuya dokun ya da kartı sürükle.'); }
    else if (i.t === 'ciz') { if (i.c.d && i.c.n.length < 4) { ciz(); return; } anla(); S.c.push(i.c); degisti(); }
    else if (i.t === 'silgi') { if (i.s) degisti(); else geri.pop(); }
    else if (i.t === 'tik' && Math.hypot(p[0] - i.p[0], p[1] - i.p[1]) * olc < 9) tikla(i.h, p);
  }
  function iptal(e) { delete parmak[e.pointerId]; if (!Object.keys(parmak).length) kaydir = null; if (is && is.id === e.pointerId) { var t = is.t; is = null; if (t === 'ciz' || t === 'k') ciz(); } }
  function tikla(h, p) {
    if (oku || !h.closest) return; var b, d, i, c = S.k[sec];
    if ((b = h.closest('[data-k0]'))) { anla(); kes(+b.dataset.k0); degisti(); durum('Kart kesildi. Yapıştıracağın kutuya dokun ya da kartı sürükle.'); return; }
    if ((b = h.closest('[data-k]')) && !p) { sec = +b.dataset.k; ciz(); return; }
    if ((b = h.closest('[data-kapak]'))) { i = +b.dataset.kapak; anla(); if (S.a.indexOf(i) >= 0) S.a.splice(S.a.indexOf(i), 1); else S.a.push(i); degisti(); return; }
    if (c && (b = h.closest('[data-y]'))) { anla(); yapistir(c, +b.dataset.y); degisti(); durum('Yapıştı!'); return; }
    if ((b = h.closest('[data-m]'))) { i = +b.dataset.m; anla(); d = S.m.indexOf(i); if (V.oz !== 'yildiz' && !tekli(V.M[i][4])) { if (d >= 0) S.m.splice(d, 1); else S.m.push(i); } else { S.m = S.m.filter(function (j) { return V.M[j][4] !== V.M[i][4]; }); if (d < 0) S.m.push(i); } degisti(); return; }
    if ((b = h.closest('[data-p]'))) { i = b.dataset.p; anla(); if (S.p[i]) delete S.p[i]; else S.p[i] = renk; degisti(); return; }
    if (c && p && !h.closest('.et-t')) { anla(); c.x = r1(p[0] - V.K[c.i][2] * c.s / 2); c.y = r1(p[1] - V.K[c.i][3] * c.s / 2); birak(c, p[0], p[1]); degisti(); }
  }
  function tekli(g) { return V.M.some(function (m) { return m[4] === g && m[5] === 1; }) || /^(11-1|19-1|26-1|27-2|22-2|8-2|9-1)$/.test(KG); }
  function sil(p) {
    var y = 5 / Math.max(olc, .6) + 2, n = S.c.length;
    S.c = S.c.filter(function (c) {
      var i, q = p, L = [c.n]; if (c.b >= 0) { var k = kartta(p[0], p[1]); if (!k || k.b !== c.b) return true; q = icine(k, p); }
      for (i = 0; i < c.n.length; i += 2) { var x = c.n[i], z = c.n[i + 1], X = i + 2 < c.n.length ? c.n[i + 2] : x, Z = i + 2 < c.n.length ? c.n[i + 3] : z, u2 = (X - x) * (X - x) + (Z - z) * (Z - z), t = u2 ? Math.max(0, Math.min(1, ((q[0] - x) * (X - x) + (q[1] - z) * (Z - z)) / u2)) : 0; if (Math.hypot(q[0] - x - t * (X - x), q[1] - z - t * (Z - z)) < y + c.k / 2) return false; }
      return true;
    });
    if (S.c.length !== n) { if (is) is.s = 1; ciz(); }
  }

  /* ------------------------------------------------------------ büyütme, yazdırma */
  function sigdir() { if (!el.masa) return; var g = el.masa.clientWidth - 2; sig = Math.max(.3, Math.min(g / V.w, 1.7)); uygula(sig); }
  function uygula(o) { olc = o; el.kagit.style.width = r1(V.w * o) + 'px'; el.kagit.style.setProperty('--o', o); }
  function buyut(o, t) {
    o = Math.max(sig, Math.min(4, o)); var m = el.masa, r = el.kagit.getBoundingClientRect(), fx = t ? (t[0] + t[2] / 2) / V.w : (m.scrollLeft + m.clientWidth / 2) / r.width, fy = t ? (t[1] + t[3] / 2) / V.h : Math.max(0, Math.min(1, (window.innerHeight / 2 - r.top) / r.height)); uygula(o);
    var y = el.kagit.getBoundingClientRect(); m.scrollLeft = fx * y.width - m.clientWidth / 2; window.scrollBy(0, y.top + fy * y.height - window.innerHeight * (t ? .3 : .5));
  }
  function baskiOnce() { uygula(718 / V.w); }
  function yazdir() { sec = -1; ciz(); window.print(); }
  /* Öğretmen: ekranda deneme yapılmış olsa da kâğıt boş basılır, baskıdan sonra deneme geri gelir */
  function bosYazdir() { if (bosken) return; bosken = S; S = bos(); sec = -1; isaretSil(); ciz(); window.print(); }
  function bosBitti() { if (!bosken) return; S = bosken; bosken = null; ciz(); anlikBak(); }

  /* ------------------------------------------------------------ kontrol */
  function sade(s) { return String(s == null ? '' : s).toLocaleLowerCase('tr').replace(/[\s.,;:!?'"“”‘’()[\]{}]/g, '').replace(/[âàá]/g, 'a').replace(/î/g, 'i').replace(/û/g, 'u').replace(/[→➔>–—-]/g, ''); }
  function dogruMu(v, L) {
    var a = sade(v), sy = String(v).match(/-?\d+/g) || [];
    return L.some(function (q) { q = String(q); if (q[0] === '=') return sy.length && +sy[sy.length - 1] === +q.slice(1); if (q[0] === '~') return q.slice(1).split(',').every(function (x) { return a.indexOf(sade(x)) >= 0; }); return a === sade(q); });
  }
  function boyaKod(b) { var r = [], n = 0, o = null, i; for (i = 0; i < 8; i++) { var c = S.p[b + i] ? 'S' : 'B'; if (c === o) n++; else { if (o) r.push(n + o); o = c; n = 1; } } r.push(n + o); return r.join(''); }
  var HARF = { a: 1, b: 2, c: 3, 'ç': 3, d: 4, e: 5, f: 6, g: 7, 'ğ': 7, h: 8, 'ı': 9, i: 9, j: 10, k: 11, l: 12, m: 13, n: 14, o: 15, 'ö': 15, p: 16, r: 17, s: 19, 'ş': 20, t: 21, u: 22, 'ü': 22, v: 23, y: 24, z: 26 };
  function ikil(n) { return ('00000' + n.toString(2)).slice(-5); }
  /* Sonuç satırı: [x, y, durum] durum: 1 doğru, 0 yanlış, -1 boş. Tek doğrusu olmayan yer sayılmaz. */
  function denetle() {
    var L = [], c, dolu = 0, i; function ekle(r, d, z, iz) { L.push([r[0] + r[2], r[1], d, z, iz]); } // z: V.an anahtarı, iz: değişince ipucunun yenilendiği içerik
    V.Y.forEach(function (y, zi) { c = S.k.find(function (q) { return q.z === zi; }); if (c) dolu++; if (Array.isArray(y[4])) ekle(y, !c ? -1 : y[4].some(function (i) { return i === c.i || (V.K[i][4] === V.K[c.i][4]); }) ? 1 : 0, 'y' + zi, c && c.i); });
    V.T.forEach(function (t, i) { var v = String(S.t[i] || '').trim(); if (v && !t[5]) dolu++; if (Array.isArray(t[4])) ekle(t, !v ? -1 : dogruMu(v, t[4]) ? 1 : 0, 't' + i, v); });
    var g = {}; V.M.forEach(function (m, i) { (g[m[4]] = g[m[4]] || []).push(i); }); Object.keys(g).forEach(function (q) { var a = g[q], s = a.filter(function (i) { return S.m.indexOf(i) >= 0; }), d = a.find(function (i) { return V.M[i][5] === 1; }); if (s.length) dolu++; if (d != null) ekle(V.M[s.length ? s[0] : d], !s.length ? -1 : s.length === 1 && s[0] === d ? 1 : 0); });
    var pg = {}; V.P.forEach(function (p, i) { if (S.p[i]) dolu++; if (p[5]) (pg[p[4]] = pg[p[4]] || []).push(i); }); Object.keys(pg).forEach(function (q) { var a = pg[q], bos0 = !a.some(function (i) { return S.p[i]; }), y = a.filter(function (i) { return !!S.p[i] !== (V.P[i][5] === 1); }); if (bos0) ekle(V.P[a[0]], -1); else if (!y.length) ekle(V.P[a[0]], 1); else y.slice(0, 12).forEach(function (i) { ekle(V.P[i], 0); }); });
    V.L.forEach(function (e) {
      var B = 9, ic = function (r, x, y) { return x >= r[0] - B && x <= r[0] + r[2] + B && y >= r[1] - 3 && y <= r[1] + r[3] + 3; }, uc = S.c.filter(function (c) { return !(c.b >= 0) && c.n.length > 2; }).map(function (c) { var n = c.n, l = n.length; return [n[0], n[1], n[l - 2], n[l - 1]]; }), v = uc.filter(function (q) { return ic(e[0], q[0], q[1]) || ic(e[0], q[2], q[3]); });
      if (v.length) dolu++; ekle(e[0], !v.length ? -1 : v.every(function (q) { return ic(e[1], q[0], q[1]) || ic(e[1], q[2], q[3]); }) ? 1 : 0);
    });
    V.R.forEach(function (r) { var s = yuru(r); if (s.bos) { ekle(V.Y[r.y[0]], -1); return; } if (s.tam) { ekle(r.h[r.z[r.z.length - 1]], 1); return; } ekle(s.hata != null ? V.Y[r.y[s.hata]] : r.h[s.son], 0); });
    if (V.oz === 'dans') [[4, 0, 2], [5, 1, 1]].forEach(function (q) { var v = String(S.t[q[0]] || '').trim(), n = +(kartAd(q[1]).match(/\d+/) || [0])[0]; ekle(V.T[q[0]], !v || !n ? -1 : +v === n * q[2] ? 1 : 0, 't' + q[0], v + '/' + n); }); // toplam = seçilen döngü x hareket sayısı
    if (V.oz === 'robi') { var by = V.P.filter(function (_, i) { return S.p[i]; }).length; ekle(V.P[2], by === V.P.length ? 1 : -1, 'p', by); }
    if (V.oz === 'kedi') kedi().forEach(function (d, i) { c = S.k.find(function (q) { return q.i === i; }); var k = V.K[i]; ekle(c ? [c.x, c.y, k[2] * c.s] : k, d, 'k' + i, c && [c.x, c.y, c.a, c.s].join()); });
    if (V.oz === 'parti') { c = V.Y.map(function (_, z) { return S.k.find(function (q) { return q.z === z; }); }); var su = c.find(Boolean); V.Y.forEach(function (y, z) { ekle(y, !c[z] ? -1 : c[z].i % 4 === su.i % 4 && c[z].i >> 2 === z ? 1 : 0); }); }
    if (V.oz === 'mantik') for (i = 0; i < 4; i++) { var a = kartAd(2 * i), b = kartAd(2 * i + 1); if (!a || !b) { ekle(V.Y[2 * i], -1); continue; } [/gözlüklü/.test(a) && /beyaz ayakkabı/.test(b), /kız/.test(a) || /mavi tişört/.test(b)].forEach(function (d, j) { var m = V.M.map(function (_, x) { return x; }).filter(function (x) { return V.M[x][4] === V.M[4 * i + 2 * j][4]; }), s = m.filter(function (x) { return S.m.indexOf(x) >= 0; }); ekle(V.M[s.length ? s[0] : m[0]], !s.length ? -1 : (s[0] === m[0]) === !!d ? 1 : 0); }); }
    if (V.oz === 'rle' && V.P.some(function (_, i) { return i < 64 && S.p[i]; })) for (i = 0; i < 8; i++) { var v = String(S.t[3 + i] || ''); ekle(V.T[3 + i], !v.trim() ? -1 : sade(v).replace(/\+/g, '').toUpperCase() === boyaKod(8 * i) ? 1 : 0); }
    if (V.oz === 'harf') [[4, 12], [28, 20]].forEach(function (q) { for (i = 0; i < 8; i++) { var h = sade(S.t[q[0] + i]), k = sade(S.t[q[1] + i]); if (!h && !k) continue; ekle(V.T[Math.max(q[0], q[1]) + i], !h || !k ? -1 : HARF[h] && (k === ikil(HARF[h]) || (h === 'y' && k === ikil(25))) ? 1 : 0); } });
    if (V.oz === 'toplam') for (i = 0; i < 3; i++) { var t = [0, 1, 2, 3].map(function (j) { return S.t[7 + 4 * i + j]; }); ekle(V.T[10 + 4 * i], t.some(function (x) { return !String(x || '').trim(); }) ? -1 : +t[0] + +t[1] + +t[2] === +t[3] ? 1 : 0); }
    if (V.oz === 'yildiz') for (i = 0; i < 4; i++) { var y = S.m.filter(function (j) { return j >= 15 * i && j < 15 * i + 15; }), tp = y.reduce(function (n, j) { return n + j % 5 + 1; }, 0), yz = String(S.t[5 + 3 * i] || '').trim(); if (y.length || yz) ekle(V.T[5 + 3 * i], !yz || y.length < 3 ? -1 : +yz === tp ? 1 : 0); }
    return { l: L, top: L.length, dogru: L.filter(function (x) { return x[2] === 1; }).length, bos: L.filter(function (x) { return x[2] < 0; }).length, dolu: dolu };
  }
  /* Tangram kedisi: parçanın gövdeye göre yeri; kedi büyük de küçük de yapılabilir. Kulakların yeri değişebilir, kuyruk iki yanda da olur. */
  function kedi() {
    function o(i) { var c = S.k.find(function (q) { return q.i === i; }), k = V.K[i]; return c && { x: c.x + k[2] * c.s / 2, y: c.y + k[3] * c.s / 2, b: k[2] * c.s, a: c.a || 0 }; }
    var P = [0, 1, 2, 3, 4].map(o), G = P[0], alan = [297, 210, 557, 378], yan = {};
    return P.map(function (q, i) {
      if (!q) return -1; if (i === 0) return q.x > alan[0] && q.x < alan[2] && q.y > alan[1] && q.y < alan[3] && Math.min(q.a % 90, 90 - q.a % 90) < 8 ? 1 : 0;
      if (!G) return -1; var x = (q.x - G.x) / G.b, y = (q.y - G.y) / G.b;
      if (i === 1) return Math.abs(x) < .45 && y < -.55 && y > -1.75 ? 1 : 0;
      if (i === 4) return Math.abs(x) > .45 && Math.abs(x) < 2 && Math.abs(y) < 1 ? 1 : 0;
      var s = x < 0 ? 'l' : 'r', d = Math.abs(x) > .12 && Math.abs(x) < 1.3 && y < -.65 && y > -2.3 && !yan[s]; if (d) yan[s] = 1; return d ? 1 : 0;
    });
  }
  function kartAd(z) { var c = S.k.find(function (q) { return q.z === z; }); return c ? V.K[c.i][4].toLocaleLowerCase('tr') : ''; }
  function isaretSil() { if (el.isaret.innerHTML) { el.isaret.innerHTML = ''; el.sonuc.hidden = true; } }
  function isaretKoy(l) { el.isaret.innerHTML = l.map(function (x) { return '<span class="et-is ' + (x[2] > 0 ? 'd' : x[2] ? 'b' : 'y') + '" style="left:' + x[0] / V.w * 100 + '%;top:' + x[1] / V.h * 100 + '%">' + (x[2] > 0 ? '✓' : x[2] ? '?' : '✗') + '</span>'; }).join(''); }
  /* Anında kontrol (6.88): V.an olan kâğıtta cevap yerine konur konmaz ✓ ya da ✗ çıkar, yanlışta o yerin ipucu yazılır. Boş yer yanlış sayılmaz.
     V.an = {anahtar: [yanlışta ipucu, doğruda açıklama]}; anahtar y0 yapıştırma yeri, t4 yazı, k1 kart, p boya (denetle) */
  function anlikBak() {
    if (!V.an) return; var s = denetle(), z = null, m = '', iz = {};
    s.l.forEach(function (x) { if (x[2] === 0 && x[3][0] === 't' && el.T[+x[3].slice(1)] === document.activeElement) x[2] = -1; iz[x[3]] = String(x[4]); }); // yazarken “1” için ✗ çıkmasın, kutudan çıkınca bakılır
    isaretKoy(s.l.filter(function (x) { return x[2] >= 0; }));
    function satir(q) { return s.l.find(function (x) { return x[3] === q; }); }
    if (an) { var dg = s.l.filter(function (x) { return x[2] >= 0 && (an.iz[x[3]] !== iz[x[3]] || an.d[x[3]] !== x[2]); }), kotu = dg.filter(function (x) { return !x[2]; }); if (dg.length) z = (kotu[0] || dg[dg.length - 1])[3]; }
    if (z == null && an && an.z != null && satir(an.z) && satir(an.z)[2] >= 0) z = an.z; // çizim araya girince ipucu kaybolmaz
    if (z == null) { var ilk = s.l.find(function (x) { return x[2] === 0; }); if (ilk) z = ilk[3]; } // yeniden açılınca ilk yanlış yerin ipucu
    var dr = {}; s.l.forEach(function (x) { dr[x[3]] = x[2]; }); an = { iz: iz, z: z, d: dr };
    var r = z == null ? null : satir(z), tam = s.top && s.dogru === s.top, boya = satir('p');
    if (tam) m = oku ? '' : 'Hepsi doğru, eline sağlık!' + (tok && !bilgi0.kapali ? bilgi0.teslim ? ' Kâğıdın öğretmeninde.' : ' Şimdi “Öğretmenime ver”e bas.' : '');
    else if (r) m = V.an[z][r[2] > 0 ? 1 : 0]; else if (boya && boya[4]) m = boya[4] + ' kare boyandı, devam et.'; else if (!s.dolu && !oku) m = 'Kartı yerine bırak; doğru mu, hemen görürsün.';
    el.anlik.className = 'et-anlik' + (tam ? ' tam' : r && r[2] === 0 ? ' yanlis' : ''); el.anlik.children[0].innerHTML = s.l.map(function (x) { return '<i class="' + (x[2] > 0 ? 'd' : x[2] ? '' : 'y') + '"></i>'; }).join('');
    el.anlik.children[1].textContent = s.dogru + ' / ' + s.top + ' doğru'; el.anlik.children[2].textContent = m;
  }
  function kontrol() {
    sec = -1; ciz(); var s = denetle(), y = s.top - s.dogru - s.bos;
    isaretKoy(s.l);
    el.sonuc.className = 'et-sonuc ' + (s.top && s.dogru === s.top ? 'tam' : ''); el.sonuc.hidden = false;
    el.sonuc.innerHTML = '<div><b>' + (!s.top ? 'Bu kâğıdın tek bir doğru cevabı yok' : s.dogru === s.top ? '🎉 Hepsi doğru, eline sağlık!' : s.dogru + ' / ' + s.top + ' doğru') + '</b><span>' + (!s.top ? (s.dolu || S.c.length ? 'Çalışmanı öğretmenin ve arkadaşların değerlendirsin.' : 'Kâğıt henüz boş. Yaz, çiz, yapıştır.') : (y ? '✗ olan ' + y + ' yere yeniden bak. ' : '') + (s.bos ? '? olan ' + s.bos + ' yer boş ya da eksik.' : '')) + '</span></div><button type="button" class="btn" id="et-kapat">Kapat</button>';
    if (tok && kay.bek) kaydet(false); el.sonuc.scrollIntoView({ block: 'nearest' });
  }

  /* ------------------------------------------------------------ yön haritası */
  function yuru(r, yon) {
    var kod = r.y.map(function (z, i) { var c = S.k.find(function (q) { return q.z === z; }); return c ? [i, r.k[c.i] || '', V.K[c.i][4]] : null; }), rel = Object.keys(r.k).some(function (q) { return /[FBRL]/.test(r.k[q]); });
    if (!kod.some(Boolean)) return { bos: true };
    if (rel && yon == null) return [1, 2, 0, 3].map(function (y) { return yuru(r, y); }).sort(function (a, b) { return (b.tam ? 1 : 0) - (a.tam ? 1 : 0) || b.iz.length - a.iz.length; })[0];
    var n = r.b, s = r.s, sat = r.h.length / s, h = 0, iz = [{ n: n, y: yon }], P = r.p ? 0 : null, D = [[-1, 0], [0, 1], [1, 0], [0, -1]], i, k, d, y, x;
    for (i = 0; i < kod.length; i++) {
      if (!kod[i] || !kod[i][1]) continue; k = kod[i][1];
      if (k === 'R' || k === 'L') { yon = (yon + (k === 'R' ? 1 : 3)) % 4; iz.push({ n: n, y: yon, i: i }); continue; }
      d = k === 'F' ? yon : k === 'B' ? (yon + 2) % 4 : 'urdl'.indexOf(k); y = Math.floor(n / s) + D[d][0]; x = n % s + D[d][1];
      if (y < 0 || x < 0 || y >= sat || x >= s) return { iz: iz, son: n, hata: i, m: (i + 1) + '. adımda haritanın dışına çıktın.' };
      n = y * s + x; iz.push({ n: n, y: yon, i: i }); if (P != null) P += r.p[n]; if (r.d.indexOf(n) >= 0) return { iz: iz, son: n, hata: i, m: (i + 1) + '. adımda engele çarptın! O kartı değiştir.' };
      if (n === r.z[h]) h++;
    }
    var tam = h === r.z.length && n === r.z[h - 1];
    return { iz: iz, son: n, tam: tam, p: P, m: tam ? 'Hedefe vardın! ' + iz.slice(1).filter(function (q, j) { return q.n !== iz[j].n; }).length + ' adım attın' + (P != null ? ', yakıtın ' + P + '. ' + (P > enAz(r) ? 'Daha az yakıtlı bir yol da var, dene.' : 'Bu, en verimli rota!') : '.') : h && h < r.z.length ? 'Sıradaki hedefe henüz varmadın.' : 'Hedefe henüz varmadın. Eksik adımı bul.' };
  }
  function enAz(r) { var u2 = r.h.map(function () { return 1e9; }), q = [r.b], s = r.s; u2[r.b] = 0; while (q.length) { var n = q.shift(); [n - s, n + s, n % s ? n - 1 : -1, n % s < s - 1 ? n + 1 : -1].forEach(function (m) { if (m < 0 || m >= r.h.length || r.d.indexOf(m) >= 0) return; if (u2[n] + r.p[m] < u2[m]) { u2[m] = u2[n] + r.p[m]; q.push(m); } }); } return u2[r.z[r.z.length - 1]]; }
  function calistir(j) {
    var r = V.R[j], s = yuru(r), no = ++kosu, i = 0; sec = -1; isaretSil(); ciz(); if (s.bos) { durum('Önce kartları adım kutularına yapıştır, sonra çalıştır.'); return; }
    var ilk = r.h[0], yk = el.kagit.getBoundingClientRect().top + ilk[1] / V.h * el.kagit.offsetHeight; if (yk < 0 || yk > window.innerHeight * .6) window.scrollBy({ top: yk - window.innerHeight * .25, behavior: 'smooth' });
    el.piyon.hidden = false; durum('Piyon yürüyor…');
    (function adim() {
      if (no !== kosu) return; var q = s.iz[i], c = r.h[q.n], b = Math.min(c[2], c[3]) * .8;
      el.piyon.style.cssText = yer(c[0] + (c[2] - b) / 2, c[1] + (c[3] - b) / 2, b, b) + 'font-size:calc(var(--o) * ' + r1(b * .7) + 'px);'; el.piyon.innerHTML = q.y == null ? '♟' : '<i style="transform:rotate(' + q.y * 90 + 'deg)">▲</i>';
      el.kat.querySelectorAll('.simdi').forEach(function (x) { x.classList.remove('simdi'); }); if (q.i != null) { var k = S.k.findIndex(function (x) { return x.z === r.y[q.i]; }), e = el.kart.querySelector('[data-k="' + k + '"]'); if (e) e.classList.add('simdi'); }
      i++; if (i < s.iz.length) { setTimeout(adim, 480); return; }
      setTimeout(function () { if (no !== kosu) return; durum((s.tam ? '🎉 ' : '') + s.m); el.piyon.classList.toggle('kaza', s.hata != null); setTimeout(function () { if (no === kosu) { el.piyon.hidden = true; el.piyon.classList.remove('kaza'); el.kat.querySelectorAll('.simdi').forEach(function (x) { x.classList.remove('simdi'); }); } }, 2200); }, 350);
    })();
  }

  /* 10-1: karışık desteden kart çekme */
  var deste = [];
  function kartCek() {
    if (!deste.length) { deste = V.K.map(function (_, i) { return i; }); for (var i = deste.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = deste[i]; deste[i] = deste[j]; deste[j] = t; } }
    var k = V.K[deste.pop()], o = 2.2; el.sonuc.className = 'et-sonuc'; el.sonuc.hidden = false;
    el.sonuc.innerHTML = '<span class="et-cekilen" style="width:' + k[2] * o + 'px;height:' + k[3] * o + 'px;background:url(' + resim() + ') ' + -k[0] * o + 'px ' + -k[1] * o + 'px/' + V.w * o + 'px ' + V.h * o + 'px"></span><div><b>' + hx(k[4]) + '</b><span>Kartı tabloya yaz, puanını kurala göre hesapla. Destede ' + deste.length + ' kart kaldı.</span></div><button type="button" class="btn" id="et-kapat">Kapat</button>';
  }

  if (!daAcik()) { yuk.textContent = 'Giriş sistemi bu kopyada kapalı.'; return; }
  if (DA.hazir) basla(); else { document.addEventListener('dahazir', basla); setTimeout(basla, 9000); }
}
