/* Ders Atölyesi · Kim hangi yarışmaya uygun (uygunluk.html, SQL 93, docs/MIMARI.md 6.86)
   Yaş ve sınıf koşulu js/yarisma-katalog.js yrUygunMu'dan, bilgi ve ilgi öğrencinin girişte verdiği cevaplardan (js/tanima.js) gelir.
   Sayfa sıralar ve nedenini yazar; seçimi öğretmen yapar. Hiçbir şey kaydetmez. */

/* Yarışmanın dalları: yalnız bilişim ve robotik. Boş dönerse yarışma bu sayfada çıkmaz */
var UG_BIL = null;
function ugDallar(y) {
  if (UG_BIL == null) UG_BIL = YR_KATALOG.some(function (x) { return x.bil; });
  if (UG_BIL && !y.bil) return []; // katalogdaki bilişim işareti (6.37); henüz yoksa alana ve ada bakılır
  var t = (y.ad + ' ' + (y.kategori || '')).toLocaleLowerCase('tr'), l = [];
  function ek(d) { if (l.indexOf(d) < 0) l.push(d); }
  if (y.alan === 'Robotik' || y.alan === 'Drone / İHA') ek('robot');
  if (y.alan === 'Siber güvenlik / kripto') ek('siber');
  if (y.alan === 'Yapay zekâ') ek('yz');
  if (y.alan === 'Kodlama ve algoritma') ek('kod');
  if (l.length ? y.alan === 'Kodlama ve algoritma' : y.alan === 'Tasarım / proje / uygulama') {
    if (/oyun (tasar|gelişt)|dijital oyun|games?\b/.test(t)) ek('oyun');
  }
  if (y.alan === 'Tasarım / proje / uygulama') {
    if (/tinkercad|3 ?b(oyutlu)? /.test(t)) ek('tasarim');
    if (/kodlama|yazılım|scratch|uygulama geliştir|mobil uygulama|app\b|technovation|coolest|space apps|robot/.test(t)) ek('kod');
    if (/yapay zek/.test(t)) ek('yz');
    if (l.length || y.bil || /teknoloji|teknofest|steam|stem|makeathon|inovasyon|arge/.test(t)) ek('proje');
  }
  if (!l.length && y.bil) ek('proje');
  return l;
}
var UG_DAL = { robot: 'Robotik', kod: 'Kodlama', oyun: 'Oyun tasarımı', yz: 'Yapay zekâ', siber: 'Siber güvenlik', tasarim: '3 boyutlu tasarım', proje: 'Proje' };

/* Cevaplardan düzey: 0-3, cevaplamadıysa null */
function ugDuzey(v) {
  function var1(k, x) { return (v[k] || []).indexOf(x) >= 0; }
  function tek(k, m) { return v[k] ? m[v[k][0]] : null; }
  function cok(k, ust) { return !v[k] ? null : var1(k, 'hic') ? 0 : var1(k, ust) ? 3 : Math.min(2, v[k].length); }
  var d = {
    kod: var1('kod_arac', 'hic') ? 0 : tek('kod_duzey', { yeni: 0, ornek: 1, kendi: 2, ogretir: 3 }),
    robot: var1('robot_arac', 'hic') ? 0 : tek('robot_duzey', { surdum: 0, kurdum: 1, program: 2, sensor: 3 }),
    yz: var1('yz_arac', 'hic') ? 0 : cok('yz_is', 'model'),
    siber: cok('guvenlik', 'sifre'),
    tasarim: tek('tasarim', { hic: 0, ornek: 1, kendi: 2, baski: 3 })
  };
  d.oyun = d.kod;
  d.proje = d.kod == null && d.tasarim == null ? null : Math.max(d.kod || 0, d.tasarim || 0);
  return d;
}
/* Düzeyi hangi soru anlatıyor: neden satırında öğrencinin kendi cevabı yazar */
var UG_SORU = { kod: ['kod_duzey', 'kod_arac'], oyun: ['kod_duzey', 'kod_arac'], robot: ['robot_duzey', 'robot_arac'], yz: ['yz_is', 'yz_arac'], siber: ['guvenlik'], tasarim: ['tasarim'], proje: ['kod_duzey', 'tasarim'] };

/* Bir öğrencinin bir yarışmaya uygunluğu: {grup, puan, neden[], dikkat[]}. grup: guclu | uygun | hazirlik | istemez | cevapsiz */
function ugBak(y, v) {
  var D = ugDallar(y), dz = ugDuzey(v || {}), r = { grup: 'cevapsiz', puan: 0, neden: [], dikkat: [] }, bilinen = false, ist = [], enIyi = 0;
  if (!v) return r;
  D.forEach(function (d) {
    var n = dz[d]; if (n != null) { bilinen = true; if (n > enIyi) enIyi = n; }
    if ((v.ilgi || []).indexOf(d) >= 0) ist.push(UG_DAL[d]);
    if (n > 0) UG_SORU[d].some(function (k) {
      if (!v[k] || v[k].indexOf('hic') >= 0) return false;
      var s = daTanima.bul(k).kisa + ': ' + daTanima.metin(k, v[k]); if (r.neden.indexOf(s) < 0) r.neden.push(s); return true;
    });
  });
  if (ist.length) r.neden.unshift('Bu tür yarışma ilgisini çekiyor (' + ist.join(', ') + ')');
  if (v.ilgi) bilinen = true;
  var dn = (v.yarisma || [])[0];
  if (dn === 'cok' || dn === 'bir') r.neden.push('Daha önce yarışmaya katıldı');
  if (y.boy && y.boy[0] > 1 && (v.takim || [])[0] === 'tek') r.dikkat.push('Tek başına çalışmayı seviyor, bu takım yarışması');
  if (y.boy && y.boy[1] === 1 && (v.takim || [])[0] === 'takim') r.dikkat.push('Takımla çalışmayı seviyor, buna tek başına giriliyor');
  if (dn === 'istemem') { r.grup = 'istemez'; r.dikkat.unshift('Şimdilik yarışmaya katılmak istemediğini yazdı'); return r; }
  if (!bilinen) { r.dikkat.push('Bu alandaki soruları henüz cevaplamadı'); return r; }
  r.puan = (ist.length ? 3 : 0) + enIyi + (dn === 'cok' || dn === 'bir' ? 1 : 0) - (r.dikkat.length ? 1 : 0);
  r.grup = ist.length && enIyi >= 2 ? 'guclu' : ist.length || enIyi >= 2 ? 'uygun' : 'hazirlik';
  if (ist.length && enIyi < 2) r.dikkat.push('İstiyor ama bu alanda yeni, önce hazırlık gerekir');
  return r;
}

function initUygunluk() {
  var T = yrTemel('Kim hangi yarışmaya uygun', 'ugn', 'uygunluk.html'), hx = T.hx, BUGUN = yrBugun(), Q = new URLSearchParams(location.search);
  var S = { kip: Q.get('g') === 'ogrenci' ? 'ogrenci' : 'yarisma', k: Q.get('k') || '', q: '', sube: '', durum: '' }, C = null, Y = [];
  var GRUP = [['guclu', 'Güçlü aday', 'ok', 'Hem istiyor hem bu alanda bir şeyler yapmış.'], ['uygun', 'Uygun olabilir', 'bek', 'Ya istiyor ya da bu alanda bilgisi var.'], ['hazirlik', 'Önce hazırlık', '', 'Bu alanda yeni, ilgisini de belirtmemiş.'], ['istemez', 'Şimdilik istemiyor', '', '']];
  var DURUM = { acik: 'Başvurusu açık', acilacak: 'Yakında açılıyor', sezon: 'Sezon sürüyor', bekleniyor: 'Duyuru bekleniyor', belirsiz: 'Başvurusu net değil' };

  T.basla(function () {
    T.ogr = T.ogr.filter(T.kurumda);
    if (!T.ogr.length) { T.bilgi(T.K && T.K.id ? daKurumAd(T.K) + ' kurumunda öğrencin yok. Başka kurumunu sol menüden seçebilirsin.' : 'Görebileceğin öğrenci yok.'); return; }
    return Promise.all([T.sb.rpc('ogt_tanima_listesi'), T.sb.from('yarisma_takip').select('kod, karar').eq('kisi', T.P.id)]).then(function (a) {
      if (a[0].error && /could not find|does not exist|schema cache/i.test(a[0].error.message || '')) { T.bilgi('Bu sayfa veritabanı güncellemesinden (93) sonra açılır.'); return; }
      if (a[0].error) throw a[0].error;
      C = a[0].data; var giz = {}; ((a[1] && a[1].data) || []).forEach(function (x) { if (x.karar === 'gizle') giz[x.kod] = 1; });
      T.ogr.forEach(function (o) { o.v = C && C[o.id] || null; o.beyan = !o.okul_sinifi && o.v && o.v.sinif ? +o.v.sinif[0] : 0; });
      Y = YR_KATALOG.filter(function (y) {
        if (y.uygun === 'kapali' || y.kk === 'okul' || giz[y.kod]) return false; // kk okul: yalnız okullar girebiliyor (6.37)
        y._d = yrDurum(y, BUGUN); if (!DURUM[y._d.k] || !ugDallar(y).length) return false;
        y._say = T.ogr.filter(function (o) { var u = yas(y, o); return u.k !== 'hayir'; }).length;
        return y._say > 0;
      }).sort(function (a, b) {
        function s(y) { return y._d.k === 'acik' ? 0 : y._d.k === 'acilacak' ? 1 : 2; }
        return s(a) - s(b) || (a._d.son || '9').localeCompare(b._d.son || '9') || a.ad.localeCompare(b.ad, 'tr');
      });
      if (!Y.some(function (y) { return y.kod === S.k; })) S.k = Y.length ? Y[0].kod : '';
      ciz(); T.goster();
    });
  });

  /* Yaş ve sınıf koşulu. Öğretmen sınıfı yazmadıysa öğrencinin kendi yazdığı kullanılır */
  function yas(y, o) { return yrUygunMu(y, o.beyan ? { dogum_tarihi: o.dogum_tarihi, okul_sinifi: o.beyan } : o, BUGUN) || { k: 'kosulsuz', ad: [] }; }
  function bilgi(o) {
    var t = !o.okul_sinifi && !o.beyan && o.dogum_tarihi ? yrSinifTahmin(o.dogum_tarihi, BUGUN) : 0;
    return [o.yas == null ? '' : o.yas + ' yaş', o.okul_sinifi ? o.okul_sinifi + '. sınıf' : o.beyan ? o.beyan + '. sınıf (kendi yazdı)' : t > 0 && t < 13 ? 'tahminen ' + t + '. sınıf' : 'sınıfı bilinmiyor', T.subeAd(o), T.K && T.K.id ? '' : T.kurumAd(o)].filter(Boolean).join(' · ');
  }
  function tb(o) { return { okul_sinifi: o.okul_sinifi, cevaplar: o.v || {} }; }
  function cevaplari(o) {
    if (!o.v) return '<p class="note">Henüz hiçbir soruyu cevaplamadı.</p>';
    var n = daTanima.kalan(tb(o)).length;
    return '<dl class="tnm-liste">' + daTanima.SORU.filter(function (q) { return o.v[q.k] && daTanima.gerekli(q, tb(o)); }).map(function (q) { return '<div><dt>' + hx(q.kisa) + '</dt><dd>' + hx(daTanima.metin(q.k, o.v[q.k])) + '</dd></div>'; }).join('') + '</dl>' + (n ? '<p class="note">' + n + ' soruyu henüz cevaplamadı.</p>' : '');
  }
  function gunYaz(y) { return y._d.son ? 'son gün ' + new Date(y._d.son + 'T12:00:00').toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' }) : DURUM[y._d.k].toLocaleLowerCase('tr'); }
  function yaz() { try { history.replaceState(null, '', 'uygunluk.html' + (S.kip === 'ogrenci' ? '?g=ogrenci' : S.k ? '?k=' + S.k : '')); } catch (e) {} }

  function sorular() {
    return '<details class="ugn-soru"><summary>Öğrenciye sorulan ' + daTanima.SORU.length + ' soruyu gör</summary><p class="note">Öğrenci siteye her girdiğinde cevaplamadığı sorulardan ' + daTanima.ADET + ' tanesi çıkar. Okul sınıfını sen yazdıysan sınıfı sorulmaz.</p><ol>' +
      daTanima.SORU.map(function (q) { return '<li><b>' + hx(q.s) + '</b><small>' + hx(q.k === 'sinif' ? '1. sınıftan 12. sınıfa' : q.c.map(function (x) { return x[1]; }).join(' · ')) + '</small></li>'; }).join('') + '</ol></details>';
  }
  function ciz() {
    var cv = T.ogr.filter(function (o) { return o.v; }).length;
    T.kok.innerHTML = '<section class="pkart"><h1>Kim hangi yarışmaya uygun?</h1>' + (C ? '<p>Öğrencilerin girişte verdiği cevaplar, yaşı ve sınıfı birlikte bakılır. <b>' + T.ogr.length + ' öğrenciden ' + cv + ' tanesi</b> soruları cevaplamaya başladı. Son kararı sen verirsin.</p>'
      : '<p class="ugn-uyar"><b>Sorular şu an öğrencilere kapalı.</b> Zümre başkanı ya da yazılım geliştirici, yönetim panelindeki Modüller bölümünden “Girişte bilişim soruları”nı açınca öğrencilere sorulur, cevaplar burada görünür.</p>') + sorular() +
      (C ? '<div class="hsekme" style="margin-top:14px">' + [['yarisma', 'Yarışmaya göre'], ['ogrenci', 'Öğrenciye göre']].map(function (x) { return '<button type="button" data-kip="' + x[0] + '" class="' + (S.kip === x[0] ? 'on' : '') + '" aria-pressed="' + (S.kip === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div>' : '') + '</section>' + (C ? '<div id="ugn-gov"></div>' : '');
    if (C) gov();
  }
  function gov() { document.getElementById('ugn-gov').innerHTML = S.kip === 'ogrenci' ? ogrenciler() : yarisma(); if (S.kip === 'ogrenci') ogrListe(); }

  function kisi(x) {
    return '<li><div class="ugn-ad"><b>' + hx(T.ad(x.o)) + '</b><small>' + hx(bilgi(x.o)) + (x.u.ad.length ? '<br>' + hx('Kategori: ' + x.u.ad.join(', ')) : '') + '</small></div>' +
      (x.r.neden.length ? '<ul class="ugn-neden">' + x.r.neden.map(function (n) { return '<li>' + hx(n) + '</li>'; }).join('') + '</ul>' : '') +
      x.r.dikkat.concat(x.u.k === 'bilgi' ? ['Yaşı ve sınıfı yazılmamış, koşula uyduğu belli değil'] : x.u.k === 'belki' ? ['Yaşı ya da sınıfı eksik, koşula uyduğu tahmin'] : x.u.k === 'kosulsuz' ? ['Yarışmanın yaş koşulu bilinmiyor'] : []).map(function (n) { return '<p class="ugn-dik">' + hx(n) + '</p>'; }).join('') +
      (x.o.v ? '<details><summary>Bütün cevapları</summary>' + cevaplari(x.o) + '</details>' : '') + '</li>';
  }
  function yarisma() {
    if (!Y.length) return '<section class="pkart"><p class="pbos">Öğrencilerinin yaşına ve sınıfına uyan, kaydı bitmemiş bilişim yarışması bulunamadı.</p></section>';
    var y = Y.find(function (x) { return x.kod === S.k; }), acik = Y.filter(function (x) { return x._d.k === 'acik'; }), son = Y.filter(function (x) { return x._d.k !== 'acik'; });
    function op(l) { return T.secenek(l.map(function (x) { return [x.kod, yrKisaAd(x) + ' · ' + gunYaz(x)]; }), S.k); }
    var L = [], uymaz = 0;
    T.ogr.forEach(function (o) { var u = yas(y, o); if (u.k === 'hayir') { uymaz++; return; } L.push({ o: o, u: u, r: ugBak(y, o.v) }); });
    L.sort(function (a, b) { return b.r.puan - a.r.puan || T.ad(a.o).localeCompare(T.ad(b.o), 'tr'); });
    var bos = L.filter(function (x) { return x.r.grup === 'cevapsiz'; });
    return '<section class="pkart"><label class="ugn-sec">Yarışma<select id="ugn-k">' + (acik.length ? '<optgroup label="Başvurusu açık">' + op(acik) + '</optgroup>' : '') + (son.length ? '<optgroup label="Daha sonra">' + op(son) + '</optgroup>' : '') + '</select></label>' +
      '<p class="ugn-bilgi">' + ugDallar(y).map(function (d) { return '<span class="rozet">' + UG_DAL[d] + '</span>'; }).join(' ') + (y.ucretli ? ' <span class="rozet bek">Ücretli</span>' : y.bedava ? ' <span class="rozet ok">Ücretsiz</span>' : '') + ' <span>' + hx(DURUM[y._d.k] + (y._d.son ? ', ' + gunYaz(y) : '') + (y.boy ? ' · ' + (y.boy[1] === 1 ? 'tek kişi' : y.boy[0] + '-' + y.boy[1] + ' kişilik takım') : '')) + '</span></p>' +
      '<div class="ad-duzen"><a class="btn primary" href="yarisma-takvimi.html?k=' + y.kod + '">Takvimde aç, takım kur ya da davet et</a></div></section>' +
      GRUP.map(function (g) {
        var l = L.filter(function (x) { return x.r.grup === g[0]; }); if (!l.length) return '';
        return '<section class="pkart ugn-grup"><h2>' + g[1] + ' <span class="rozet ' + g[2] + '">' + l.length + ' öğrenci</span></h2>' + (g[3] ? '<p class="note">' + g[3] + '</p>' : '') + '<ul class="ugn-l">' + l.slice(0, 30).map(kisi).join('') + '</ul>' +
          (l.length > 30 ? '<details class="ugn-kalan"><summary>Kalan ' + (l.length - 30) + ' öğrenciyi göster</summary><ul class="ugn-l">' + l.slice(30).map(kisi).join('') + '</ul></details>' : '') + '</section>';
      }).join('') +
      (bos.length ? '<section class="pkart"><details class="ugn-kalan"' + (bos.length === L.length ? ' open' : '') + '><summary>Bu alanda henüz cevabı olmayan ' + bos.length + ' öğrenci</summary><p class="note">Yaşı ve sınıfı uyuyor ya da bilinmiyor. Uygun değil demek değildir, soruyu daha görmemiş olabilir.</p><ul class="ugn-ks">' + bos.map(function (x) { return '<li><b>' + hx(T.ad(x.o)) + '</b><small>' + hx(bilgi(x.o)) + '</small></li>'; }).join('') + '</ul></details></section>' : '') +
      (uymaz ? '<p class="note ugn-alt">' + uymaz + ' öğrencinin yaşı ya da sınıfı bu yarışmanın koşuluna uymuyor, listede yok.</p>' : '');
  }

  function ogrenciler() {
    var sb = {}; T.ogr.forEach(function (x) { sb[x.sube_id] = 1; });
    return '<section class="pkart"><div class="yr-suz"><label>Öğrenci ara<input type="text" data-o="q" value="' + hx(S.q) + '" placeholder="Ad ya da kod" autocomplete="off"></label>' +
      '<label>Şube<select data-o="sube">' + T.secenek([['', 'Hepsi']].concat(Object.keys(sb).map(function (x) { return [x, T.subeTam(x)]; }).sort(function (a, b) { return a[1].localeCompare(b[1], 'tr'); })), S.sube) + '</select></label>' +
      '<label>Cevap<select data-o="durum">' + T.secenek([['', 'Hepsi'], ['var', 'Cevaplayanlar'], ['yok', 'Hiç cevaplamayanlar']], S.durum) + '</select></label></div></section><section class="pkart" id="ugn-ol"></section>';
  }
  function onerilen(o) {
    if (!o.v) return [];
    return Y.map(function (y) { return { y: y, u: yas(y, o), r: ugBak(y, o.v) }; }).filter(function (x) { return x.u.k !== 'hayir' && (x.r.grup === 'guclu' || x.r.grup === 'uygun'); })
      .sort(function (a, b) { return b.r.puan - a.r.puan || Y.indexOf(a.y) - Y.indexOf(b.y); }).slice(0, 4);
  }
  function ogrListe() {
    var l = T.ogr.filter(function (o) { return T.uyar(o, S.q) && (!S.sube || o.sube_id === S.sube) && (!S.durum || (S.durum === 'var') === !!o.v); });
    document.getElementById('ugn-ol').innerHTML = !l.length ? '<p class="pbos">Aramana uyan öğrenci yok.</p>' : '<p class="note">' + l.length + ' öğrenci</p>' + l.map(function (o) {
      var on = onerilen(o), n = daTanima.SORU.filter(function (q) { return daTanima.gerekli(q, tb(o)); }).length, v = n - daTanima.kalan(tb(o)).length;
      return '<details class="ugn-o"><summary><span><b>' + hx(T.ad(o)) + '</b><small>' + hx(bilgi(o)) + '</small></span><span class="rozet ' + (!v ? '' : v === n ? 'ok' : 'bek') + '">' + (v ? v + ' / ' + n + ' cevap' : 'Cevap yok') + '</span></summary>' +
        (on.length ? '<h3>Öne çıkan yarışmalar</h3><ul class="ugn-on">' + on.map(function (x) { return '<li><button type="button" class="tk-link" data-yar="' + x.y.kod + '">' + hx(yrKisaAd(x.y)) + '</button><small>' + hx(gunYaz(x.y)) + '</small></li>'; }).join('') + '</ul>' : o.v ? '<p class="note">Cevaplarına göre öne çıkan bir yarışma yok.</p>' : '') + cevaplari(o) + '</details>';
    }).join('');
  }

  T.kok.addEventListener('click', function (e) {
    var b = e.target.closest('[data-kip], [data-yar]'); if (!b) return;
    if (b.dataset.kip) { S.kip = b.dataset.kip; yaz(); ciz(); T.kok.querySelector('[data-kip="' + S.kip + '"]').focus(); }
    else { S.kip = 'yarisma'; S.k = b.dataset.yar; yaz(); ciz(); window.scrollTo(0, 0); }
  });
  T.kok.addEventListener('change', function (e) {
    if (e.target.id === 'ugn-k') { S.k = e.target.value; yaz(); gov(); document.getElementById('ugn-k').focus(); }
    else if (e.target.dataset.o && e.target.dataset.o !== 'q') { S[e.target.dataset.o] = e.target.value; ogrListe(); }
  });
  T.kok.addEventListener('input', function (e) { if (e.target.dataset.o === 'q') { S.q = e.target.value; ogrListe(); } });
}
