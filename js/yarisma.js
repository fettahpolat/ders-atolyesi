/* Ders Atölyesi · Öğrenci listesi (ogrenciler.html), Yarışmalar (yarismalar.html) ve Takımlar (takimlar.html) · SQL 51, docs/MIMARI.md 6.36, 6.66
   Öğrenci listesi: aynı öğrenciler yaşa, okul sınıfına ya da şubeye göre gruplanır; okul sınıfı burada yazılır.
   Yarışmalar: yarışma ekle, öğrencilerin istekleri. Takımlar: takım kur, öğrenci ekle, davet et. Kim neyi görür kuralını veritabanı uygular. */

function yrTemel(baslik, kid, sayfa) {
  var T = { kok: document.getElementById(kid), yuk: document.getElementById(kid + '-yuk'), ogr: [], sube: {}, kurum: {}, ders: {}, uye: [] };
  T.hx = function (s) { return daHx(s == null ? '' : String(s)); };
  T.sec = function (q) { return q.then(function (r) { if (r.error) throw r.error; return r.data || []; }); };
  T.hata = function (e) {
    var m = (e && e.message) || String(e || '');
    if (/okul_sinifi|yarisma/i.test(m) && /does not exist|could not find|schema cache/i.test(m)) return 'Bu sayfa veritabanı güncellemesinden (51) sonra açılır.';
    if (/row-level security/i.test(m)) return 'Bunu değiştirme yetkin yok.';
    return typeof hataMetni === 'function' ? hataMetni(e) : m;
  };
  T.bilgi = function (t) { T.kok.innerHTML = '<section class="pkart"><h1>' + T.hx(baslik) + '</h1><p class="note">' + T.hx(t) + '</p></section>'; T.goster(); };
  T.goster = function () { T.yuk.hidden = true; T.kok.hidden = false; };
  T.mesaj = function (t, kotu) {
    var m = document.getElementById(kid + '-msg'); if (!m) return;
    m.textContent = t; m.className = kotu ? 'hmsg hata yr-msg' : 'hmsg yr-msg'; m.hidden = false;
    clearTimeout(T._z); T._z = setTimeout(function () { m.hidden = true; }, kotu ? 7000 : 4000);
  };
  T.ad = function (o) { return o.ad_soyad || o.gorunen_ad || o.etiket; };
  T.tarih = function (t) { return t ? new Date(t + 'T12:00:00').toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }) : ''; };
  T.sirala = function (l) { return l.sort(function (a, b) { return T.ad(a).localeCompare(T.ad(b), 'tr'); }); };
  T.subeAd = function (o) { return (T.sube[o.sube_id] || {}).ad || ''; };
  T.kurumAd = function (o) { return T.kurum[(T.sube[o.sube_id] || {}).kurum_id] || ''; };
  T.subeTam = function (id) { var s = T.sube[id] || {}; return [s.ad, T.ders[s.ders_id], T.kurum[s.kurum_id]].filter(Boolean).join(' · '); };
  /* Aramada Türkçe harf farkı yok sayılır: "isik", "Işık"ı da bulur */
  function duz(x) { return x.toLocaleLowerCase('tr').replace(/[ıçğöşü]/g, function (c) { return { 'ı': 'i', 'ç': 'c', 'ğ': 'g', 'ö': 'o', 'ş': 's', 'ü': 'u' }[c]; }); }
  T.uyar = function (o, q) { return !q || duz(T.ad(o) + ' ' + o.etiket).indexOf(duz(q.trim())) >= 0; };
  T.sayfali = function (kur) { // sunucu bir yanıtta en çok 1000 satır verir
    var hep = [];
    return (function al(i) { return T.sec(kur().range(i, i + 999)).then(function (r) { hep = hep.concat(r); return r.length === 1000 ? al(i + 1000) : hep; }); })(0);
  };
  T.secenek = function (l, secili) { return l.map(function (x) { return '<option value="' + T.hx(x[0]) + '"' + (String(x[0]) === String(secili) ? ' selected' : '') + '>' + T.hx(x[1]) + '</option>'; }).join(''); };
  T.siniflar = function (secili, bos) { var l = [['', bos]]; for (var i = 1; i <= 12; i++) l.push([i, i + '. sınıf']); return T.secenek(l, secili == null ? '' : secili); };

  T.basla = function (is, sade) { // sade: öğrenci ve şube okumayan sayfa (yarisma-takvimi.html)
    if (!daAcik()) { T.yuk.textContent = 'Giriş sistemi bu kopyada kapalı.'; return; }
    daSupa().then(function (s) { T.sb = s; return daBen(); }).then(function (r) {
      if (!r.ben) { location.replace('giris.html?geri=' + sayfa); return; }
      var P = T.P = daOnizProfil(r.profil) || daRolProfil(r.profil);
      if (!P || P.durum !== 'aktif') { T.bilgi('Hesabın onaylanınca bu sayfa açılır.'); return; }
      if (sade) return is();
      if (P._oniz) { T.bilgi('Rol önizlemesinde öğrenci bilgisi gösterilmez.'); return; }
      return T.ogrenciler().then(is);
    }).catch(function (e) { T.yuk.textContent = T.hata(e); T.yuk.hidden = false; });
  };
  /* Öğrenci sol menüdeki kurumdan mı (6.35); kurum seçili değilse ve yönetim rollerinde hep evet */
  T.kurumda = function (o) { return !(T.K && T.K.id) || (T.sube[o.sube_id] || {}).kurum_id === T.K.id; };
  /* Kişinin görebildiği şubeler ve etkin öğrenciler: T.ogr, T.sube, T.kurum, T.ders, T.K */
  T.ogrenciler = function () {
      var P = T.P;
      T.ogretmen = daKurumRolu(P);
      return Promise.all([
        T.sayfali(function () { var q = T.sb.from('subeler').select('id, ad, ders_id, kurum_id, ogretmen_id').order('ad').order('id'); return T.ogretmen && !T.hepsi ? q.eq('ogretmen_id', P.id) : q; }),
        T.sec(T.sb.from('kurumlar').select('id, ad').order('ad')), T.sec(T.sb.from('dersler').select('id, ad')), daKurumGetir(P)
      ]).then(function (a) {
        T.K = a[3];
        a[0].forEach(function (x) { T.sube[x.id] = x; });
        a[1].forEach(function (x) { T.kurum[x.id] = x.ad; }); a[2].forEach(function (x) { T.ders[x.id] = x.ad; });
        return T.sayfali(function () { return T.sb.from('ogrenciler').select('id, sube_id, etiket, ad_soyad, gorunen_ad, dogum_tarihi, okul_sinifi, yarismalar').eq('aktif', true).order('id'); });
      }).then(function (l) {
        T.ogr = T.sirala(l.filter(function (o) { return T.sube[o.sube_id]; }));
        /* baska: öğretmen rolünde, yetkisi olduğu için görebildiği ama kendi şubesinde olmayan öğrenci (yalnız T.hepsi ile gelir, 6.66) */
        T.ogr.forEach(function (o) { o.yas = yrYas(o.dogum_tarihi); o.baska = !!T.ogretmen && T.sube[o.sube_id].ogretmen_id !== P.id; });
      });
  };
  return T;
}
function yrYas(d) {
  var p = String(d || '').slice(0, 10).split('-'); if (p.length !== 3) return null;
  var b = new Date(), y = b.getFullYear() - p[0]; if (b.getMonth() + 1 < +p[1] || (b.getMonth() + 1 === +p[1] && b.getDate() < +p[2])) y--;
  return y >= 0 && y < 100 ? y : null;
}

/* ====================================================== ÖĞRENCİ LİSTESİ */
function initOgrenciler() {
  var T = yrTemel('Öğrenci listesi', 'ol', 'ogrenciler.html'), hx = T.hx;
  var S = { kip: 'yas', kurum: '', ara: '', sec: {} }, KIP = { yas: 'Yaşa göre', sinif: 'Okul sınıfına göre', sube: 'Şubeye göre' };
  try { var kk = new URLSearchParams(location.search).get('g'); if (KIP[kk]) S.kip = kk; } catch (e) {}

  T.basla(function () {
    if (T.K.id) S.kurum = T.K.id;
    T.yazar = daHerhangi(T.P, ['sinif_yonet', 'sube_kur', 'sube_yonet', 'kurum_yonet', 'yetki_yonet']);
    return Promise.all([
      T.sec(T.sb.from('yarismalar').select('id, ad')), T.sayfali(function () { return T.sb.from('yarisma_takimlari').select('id, yarisma_id').order('id'); }),
      T.sayfali(function () { return T.sb.from('yarisma_uyeleri').select('takim_id, ogrenci_id').order('takim_id').order('ogrenci_id'); })
    ]).then(function (a) {
      var y = {}, t = {}; a[0].forEach(function (x) { y[x.id] = x.ad; }); a[1].forEach(function (x) { t[x.id] = y[x.yarisma_id]; });
      T.yar = {}; a[2].forEach(function (u) { var l = T.yar[u.ogrenci_id] = T.yar[u.ogrenci_id] || []; if (t[u.takim_id] && l.indexOf(t[u.takim_id]) < 0) l.push(t[u.takim_id]); });
      if (!T.ogr.length) { T.bilgi('Görebileceğin öğrenci yok. Öğrenciler Sınıflarım ya da Şubeler sayfasından eklenir.'); return; }
      cerceve(); liste(); T.goster();
    });
  });

  function suzulen() { return T.ogr.filter(function (o) { return (!S.kurum || T.sube[o.sube_id].kurum_id === S.kurum) && T.uyar(o, S.ara); }); }
  function yarismalari(o) { return (T.yar[o.id] || []).concat(o.yarismalar ? [o.yarismalar] : []).join(', '); }
  /* [{ad, liste}] · bilgisi eksik olanlar en sonda ayrı grup */
  function gruplar() {
    var g = {}, l = suzulen();
    l.forEach(function (o) { var k = S.kip === 'yas' ? o.yas : S.kip === 'sinif' ? o.okul_sinifi : o.sube_id; k = k == null ? '' : k; (g[k] = g[k] || []).push(o); });
    return Object.keys(g).map(function (k) {
      return { k: k, liste: g[k], ad: S.kip === 'sube' ? T.subeTam(k) : k === '' ? (S.kip === 'yas' ? 'Doğum tarihi yazılmamış' : 'Okul sınıfı yazılmamış') : S.kip === 'yas' ? k + ' yaş' : k + '. sınıf' };
    }).sort(function (a, b) { return S.kip === 'sube' ? a.ad.localeCompare(b.ad, 'tr') : (a.k === '') - (b.k === '') || a.k - b.k; });
  }
  function cerceve() {
    var ku = {}; T.ogr.forEach(function (o) { ku[T.sube[o.sube_id].kurum_id] = T.kurumAd(o); });
    var kl = Object.keys(ku).map(function (k) { return [k, ku[k]]; }).sort(function (a, b) { return a[1].localeCompare(b[1], 'tr'); });
    if (S.kurum && !ku[S.kurum]) S.kurum = '';
    T.kok.innerHTML = '<section class="pkart"><div class="pbas"><h1>Öğrenci listesi</h1><span style="flex:1"></span>' +
      '<button type="button" class="btn no-print" data-a="excel">Excel indir</button><button type="button" class="btn no-print" data-a="yazdir">Yazdır</button></div>' +
      '<div class="hsekme no-print" style="margin-top:14px">' + Object.keys(KIP).map(function (k) { return '<button type="button" data-kip="' + k + '">' + KIP[k] + '</button>'; }).join('') + '</div>' +
      '<div class="yr-suz no-print"><label>Öğrenci ara<input type="text" id="ol-ara" placeholder="Ad ya da kod" autocomplete="off"></label>' +
      (kl.length > 1 ? '<label>Kurum<select id="ol-kurum">' + T.secenek([['', 'Tüm kurumlar']].concat(kl), S.kurum) + '</select></label>' : '') + '</div>' +
      (T.yazar ? '<div class="yr-toplu no-print" id="ol-toplu" hidden><b id="ol-say"></b><label>Okul sınıfı <select id="ol-toplu-s">' + T.siniflar('', 'Seç') + '</select></label>' +
        '<button type="button" class="btn primary" data-a="toplu">Seçilenlere yaz</button><button type="button" class="btn" data-a="birak">Seçimi bırak</button></div>' : '') +
      '</section><p id="ol-msg" class="hmsg yr-msg" role="status" hidden></p><div id="ol-liste"></div>';
  }
  function liste() {
    var G = gruplar(), n = 0;
    Array.prototype.forEach.call(T.kok.querySelectorAll('[data-kip]'), function (b) { b.classList.toggle('on', b.dataset.kip === S.kip); b.setAttribute('aria-pressed', b.dataset.kip === S.kip); });
    G.forEach(function (g) { n += g.liste.length; });
    document.getElementById('ol-liste').innerHTML = (G.length ? '<nav class="yr-ozet no-print" aria-label="Gruplar">' + G.map(function (g, i) { return '<a href="#g' + i + '">' + hx(S.kip === 'sube' ? T.sube[g.k].ad : g.ad) + ' <b>' + g.liste.length + '</b></a>'; }).join('') + '<span>Toplam <b>' + n + '</b></span></nav>' : '<section class="pkart"><p class="pbos">Aramana uyan öğrenci yok.</p></section>') +
      G.map(function (g, i) {
        return '<section class="pkart yr-grup" id="g' + i + '"><div class="pbas"><h2>' + hx(g.ad) + ' <span class="rozet">' + g.liste.length + ' öğrenci</span></h2>' +
          (T.yazar ? '<label class="yr-hepsi no-print"><input type="checkbox" data-hepsi="' + i + '"> Hepsini seç</label>' : '') + '</div>' +
          (g.k === '' && S.kip === 'yas' ? '<p class="note">Doğum tarihini Sınıflarım › Öğrenciler bölümünden yazınca öğrenci yaş grubuna geçer.</p>' : '') +
          (g.k === '' && S.kip === 'sinif' && T.yazar ? '<p class="note">Öğrencileri işaretle, altta çıkan kutudan okul sınıfını toplu yaz.</p>' : '') +
          '<div class="yr-tab"><table class="ptab"><thead><tr>' + (T.yazar ? '<th class="no-print yr-sec"></th>' : '') +
          '<th>Öğrenci</th><th>Yaş</th><th>Okul sınıfı</th>' + (S.kip === 'sube' ? '' : '<th>Şube</th>') + '<th>Yarışmalar</th></tr></thead><tbody>' +
          g.liste.map(function (o) {
            return '<tr data-id="' + o.id + '">' + (T.yazar ? '<td class="no-print yr-sec"><input type="checkbox" data-sec="' + o.id + '"' + (S.sec[o.id] ? ' checked' : '') + ' aria-label="' + hx(T.ad(o)) + ' seç"></td>' : '') +
              '<td data-b="Öğrenci"><b>' + hx(T.ad(o)) + '</b></td><td data-b="Yaş">' + (o.yas == null ? '—' : '<span>' + o.yas + ' <small>(' + hx(T.tarih(o.dogum_tarihi)) + ')</small></span>') + '</td>' +
              '<td data-b="Okul sınıfı">' + (T.yazar ? '<select data-sinif="' + o.id + '" aria-label="' + hx(T.ad(o)) + ' okul sınıfı">' + T.siniflar(o.okul_sinifi, '—') + '</select>' : o.okul_sinifi ? o.okul_sinifi + '. sınıf' : '—') + '</td>' +
              (S.kip === 'sube' ? '' : '<td data-b="Şube">' + hx(T.subeTam(o.sube_id)) + '</td>') + '<td data-b="Yarışmalar">' + (hx(yarismalari(o)) || '—') + '</td></tr>';
          }).join('') + '</tbody></table></div></section>';
      }).join('');
    toplu();
  }
  function secili() { return Object.keys(S.sec); }
  function toplu() {
    var k = document.getElementById('ol-toplu'); if (!k) return;
    var n = secili().length; k.hidden = !n; document.getElementById('ol-say').textContent = n + ' öğrenci seçili';
    var G = gruplar();
    Array.prototype.forEach.call(T.kok.querySelectorAll('[data-hepsi]'), function (c) { var g = G[c.dataset.hepsi]; c.checked = !!g && g.liste.every(function (o) { return S.sec[o.id]; }); });
  }
  function sinifYaz(ids, v) {
    v = v ? +v : null;
    var par = []; for (var i = 0; i < ids.length; i += 100) par.push(ids.slice(i, i + 100)); // adres satırı uzamasın
    return Promise.all(par.map(function (p) { return T.sec(T.sb.from('ogrenciler').update({ okul_sinifi: v }).in('id', p).select('id')); })).then(function (a) {
      var r = [].concat.apply([], a);
      var ok = {}; r.forEach(function (x) { ok[x.id] = 1; }); T.ogr.forEach(function (o) { if (ok[o.id]) o.okul_sinifi = v; });
      if (r.length < ids.length) T.mesaj((ids.length - r.length) + ' öğrenci değişmedi: o şubede yazma yetkin yok.', true); else T.mesaj('Kaydedildi.');
    }).catch(function (e) { T.mesaj(T.hata(e), true); }).then(liste);
  }
  T.kok.addEventListener('input', function (e) { if (e.target.id === 'ol-ara') { S.ara = e.target.value; S.sec = {}; liste(); } });
  T.kok.addEventListener('change', function (e) {
    var t = e.target, d = t.dataset;
    if (t.id === 'ol-kurum') { S.kurum = t.value; S.sec = {}; liste(); }
    else if (d.sinif) sinifYaz([d.sinif], t.value);
    else if (d.sec) { if (t.checked) S.sec[d.sec] = 1; else delete S.sec[d.sec]; toplu(); }
    else if (d.hepsi) { gruplar()[d.hepsi].liste.forEach(function (o) { if (t.checked) S.sec[o.id] = 1; else delete S.sec[o.id]; }); liste(); }
  });
  T.kok.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.kip) { S.kip = b.dataset.kip; try { history.replaceState(null, '', 'ogrenciler.html?g=' + S.kip); } catch (x) {} liste(); }
    else if (b.dataset.a === 'yazdir') window.print();
    else if (b.dataset.a === 'birak') { S.sec = {}; liste(); }
    else if (b.dataset.a === 'toplu') {
      var v = document.getElementById('ol-toplu-s').value; if (!v) { T.mesaj('Önce okul sınıfını seç.', true); return; }
      var ids = secili(); S.sec = {}; sinifYaz(ids, v);
    }
    else if (b.dataset.a === 'excel') {
      var rows = [['Grup', 'Ad Soyad', 'Yaş', 'Doğum Tarihi', 'Okul Sınıfı', 'Şube', 'Kurum', 'Yarışmalar']];
      gruplar().forEach(function (g) { g.liste.forEach(function (o) { rows.push([g.ad, T.ad(o), o.yas == null ? '' : String(o.yas), T.tarih(o.dogum_tarihi), o.okul_sinifi ? o.okul_sinifi + '. sınıf' : '', T.subeAd(o), T.kurumAd(o), yarismalari(o)]); }); });
      daExcelIndir('ogrenci_listesi_' + { yas: 'yasa_gore', sinif: 'sinifa_gore', sube: 'subeye_gore' }[S.kip] + '.xlsx', [{ name: 'Ogrenciler', widths: [20, 26, 8, 18, 12, 20, 26, 34], rows: rows }]);
    }
  });
}

/* ====================================================== TAKIM KURMA (6.66) · Takımlar ve Yarışma takvimi ortak kullanır */
/* hazir: başka yarışmalardaki takımlar [{id, ad, alt}]; öğrencileriyle birlikte getirilir */
function yrKurForm(T, hazir) {
  return '<form class="yr-kur" data-kur="1"><div class="yr-adlar"><label>Takımın adı<input name="takim" type="text" maxlength="60" placeholder="Örn. Robo Yıldızlar" autocomplete="off"></label></div>' +
    (hazir.length ? '<fieldset><legend>Başka yarışmadaki takımını da seçebilirsin, öğrencileriyle gelir</legend><div class="yr-aday">' + hazir.map(function (t) {
      return '<label><input type="checkbox" name="kopya" value="' + t.id + '"><span><b>' + T.hx(t.ad) + '</b><small>' + T.hx(t.alt) + '</small></span></label>'; }).join('') + '</div></fieldset>' : '') +
    '<div class="ad-duzen"><button class="btn primary">Takımları kur</button><button type="button" class="btn" data-kur-ek="1">+ Bir takım daha</button></div></form>';
}
function yrKurEk(b) {
  var k = b.closest('form').querySelector('.yr-adlar'), n = k.children.length + 1; if (n > 12) return;
  var l = document.createElement('label'); l.innerHTML = n + '. takımın adı<input name="takim" type="text" maxlength="60" autocomplete="off">'; k.appendChild(l); l.querySelector('input').focus();
}
function yrKurOku(f) {
  function al(q) { return Array.prototype.map.call(f.querySelectorAll(q), function (x) { return x.value.trim(); }).filter(Boolean); }
  return { adlar: al('[name=takim]'), kopya: al('[name=kopya]:checked') };
}
/* Dönen: {takimlar: [id], eklenen, atlanan}. 72 canlı değilse adı yazılan takımlar eski yoldan kurulur. */
function yrKur(T, yid, k) {
  return T.sb.rpc('ogt_yarisma_takim_kur', { p_yarisma: yid, p_adlar: k.adlar, p_kopya: k.kopya }).then(function (r) {
    if (!r.error) return r.data;
    if (r.error.code !== 'PGRST202') throw r.error;
    return T.sec(T.sb.from('yarisma_takimlari').insert(k.adlar.map(function (a) { return { yarisma_id: yid, ad: a }; })).select('id')).then(function (l) { return { takimlar: l.map(function (x) { return x.id; }), eklenen: 0, atlanan: 0 }; });
  });
}
function yrKurSonuc(r) {
  return r.takimlar.length + ' takım kuruldu.' + (r.eklenen ? ' ' + r.eklenen + ' öğrenci geldi.' : '') + (r.atlanan ? ' ' + r.atlanan + ' öğrenci gelmedi: bu yarışmada başka takımda ya da artık listende değil.' : r.eklenen ? '' : ' Şimdi öğrencileri seç.');
}

/* ====================================================== YARIŞMALAR ve TAKIMLAR
   İki sayfa aynı veriyi okur. Takımlar (takimlar.html): ?y=<yarışma> o yarışmanın takımları, &t=<takım> tek takım, &t=davet yarışmanın davetleri. */
function initYarismalar() {
  /* Takım kendi sayfasına taşındı; eski adresler (?y=&t=) oraya gider */
  if (/[?&]t=/.test(location.search)) { location.replace('takimlar.html' + location.search); return; }
  yrEkran(false);
}
function initTakimlar() { yrEkran(true); }
function yrEkran(TS) { // TS: Takımlar sayfası
  var T = yrTemel(TS ? 'Takımlar' : 'Yarışmalar', 'yr', TS ? 'takimlar.html' : 'yarismalar.html'), hx = T.hx;
  var DURUM = { planlandi: ['Planlandı', ''], basvuruldu: ['Başvuruldu', 'bek'], tamamlandi: ['Tamamlandı', 'ok'] };
  /* ac: açık yarışma · takim: açık takım ya da 'davet' · secici: öğrenci seçme bölümü açık · kur: takım kurma formu açık · form: null | 'yeni' | yarışma id */
  var S = { ac: '', form: null, takim: '', secici: false, kur: false, q: '', yas: '', sinif: '', sube: '', uy: '1', isaret: {}, yanit: '', yaz: '', not: '', dt: '', baska: false, dis: null, yazi: '' };
  /* takim === 'davet': takıma bağlı olmadan öğrenci seçilir · dis: null | 'yeni' | dış öğrenci id (açık form) · yazi: davet yazısı açık olan davet */
  var Y = [], TK = [], U = [], O = {}, IST = null, EK = null, D = {}; // IST: öğrenci istekleri (61), EK: dış öğrenci ve davetler (72); null: canlı değil ya da kapalı · D: dış öğrenciler
  function adres() { var q = new URLSearchParams(location.search); secAc(''); S.form = null; S.ac = q.get('y') || ''; S.kur = TS && q.get('kur') === '1'; S.takim = TS ? q.get('t') || '' : ''; }
  adres();
  T.hepsi = true;

  T.basla(function () {
    T.ogr.forEach(function (o) { O[o.id] = o; });
    T.acar = daHerhangi(T.P, ['sinif_yonet', 'zumre_gor', 'yetki_yonet']);
    return yenile();
  });
  function yenile() {
    return Promise.all([
      T.sec(T.sb.from('yarismalar').select('*').order('olusturma', { ascending: false })),
      T.sayfali(function () { return T.sb.from('yarisma_takimlari').select('*').order('olusturma').order('id'); }),
      T.sayfali(function () { return T.sb.from('yarisma_uyeleri').select('takim_id, ogrenci_id').order('takim_id').order('ogrenci_id'); }),
      T.sb.rpc('ogt_yarisma_istekleri').then(function (r) { return r.error ? null : r.data; }, function () { return null; }),
      T.sb.rpc('ogt_yarisma_ek').then(function (r) { return r.error ? null : r.data; }, function () { return null; })
    ]).then(function (a) {
      Y = a[0]; TK = a[1]; U = a[2]; IST = a[3]; EK = a[4]; D = {};
      if (EK) EK.dis.forEach(function (o) { o.dis = true; o.etiket = ''; o.yas = yrYas(o.dogum_tarihi); D[o.id] = o; });
      yeri(); ciz(); T.goster(); if (TS) gordum();
    });
  }
  /* ---------- Öğrencilerin katılma istekleri (61, 6.52) */
  function istKat(k) { return typeof YR_KATALOG !== 'undefined' && YR_KATALOG.find(function (x) { return x.kod === k; }); }
  function istAd(k) { var y = istKat(k); return y ? yrKisaAd(y) : k; }
  function istBagli(k) { return Y.find(function (y) { return y.katalog_kod === k; }); }
  function istTakimda(i) { return Y.some(function (y) { return y.katalog_kod === i.kod && takimlar(y.id).some(function (t) { return uyeler(t.id).indexOf(i.ogrenci_id) >= 0; }); }); }
  function istSatir(i) {
    var kt = istKat(i.kod), u = kt && yrUygunMu(kt, { dogum_tarihi: i.dogum_tarihi, okul_sinifi: i.okul_sinifi || i.sinif }), yas = yrYas(i.dogum_tarihi), D = { bekliyor: ['Yanıt bekliyor', 'bek'], onay: ['Kabul ettin', 'ok'], olmaz: ['Bu sefer olmadı', ''] }[i.durum];
    if (i.durum === 'onay' && !i.yanitlar) D = ['Kabul edildi', 'ok'];
    var bil = [i.sube, i.kurum, yas == null ? '' : yas + ' yaş', i.okul_sinifi ? i.okul_sinifi + '. sınıf' : i.sinif ? 'kendi yazdığı: ' + i.sinif + '. sınıf' : ''].filter(Boolean).join(' · ');
    var h = '<li><div class="yi-ust"><b>' + hx(i.ad) + '</b>' + (istTakimda(i) ? '<span class="rozet ok">Takımda</span>' : '<span class="rozet ' + D[1] + '">' + D[0] + '</span>') + '</div><small>' + hx(bil) + '</small><p>“' + hx(i.neden) + '”</p><p class="yi-bil">' +
      [u ? { evet: 'Koşula uyuyor' + (u.ad.length ? ' (' + hx(u.ad.join(', ')) + ')' : ''), belki: 'Büyük olasılıkla uyuyor, bilgisi eksik', bilgi: 'Yaşı ve sınıfı yazılmamış', hayir: '<b class="yi-dik">Koşula uymuyor</b>' }[u.k] : '', { tek: 'Tek başına', arkadas: 'Arkadaşıyla', farketmez: 'Takım fark etmez' }[i.kiminle], i.aile ? 'Ailesine söylemiş' : 'Ailesine henüz söylememiş'].filter(Boolean).join(' · ') + '</p>' + (i.cevap ? '<p class="note">Yanıtın: ' + hx(i.cevap) + '</p>' : '');
    if (i.yanitlar && S.yanit === i.id) h += '<form class="yi-form" data-yanit="' + i.id + '"><label>Öğrenciye not (isteğe bağlı)<textarea name="cevap" rows="2" maxlength="300">' + hx(i.cevap || S.yaz) + '</textarea></label><div class="yi-hazir">' +
      ['Ailenden izin al, derste konuşalım.', 'Önce kısa bir hazırlık yapalım.', 'Takım doldu, başka bir yarışmaya bakalım.', 'Seneye daha hazır olursun, çalışmaya devam.'].map(function (x) { return '<button type="button" class="btn" data-hazir="' + hx(x) + '">' + hx(x) + '</button>'; }).join('') +
      '</div><div class="ad-duzen"><button class="btn primary" value="onay">Kabul et</button><button class="btn" value="olmaz">Bu sefer olmaz</button><button type="button" class="btn" data-yanit-ac="">Vazgeç</button></div></form>';
    else if (i.yanitlar) h += '<div class="ad-duzen">' + (i.durum === 'bekliyor' ? '<button type="button" class="btn primary" data-yanit-ac="' + i.id + '">Yanıtla</button>' : '<button type="button" class="btn" data-yanit-ac="' + i.id + '">Yanıtı değiştir</button>') + '<a class="btn" href="mesajlar.html?sube=' + encodeURIComponent((O[i.ogrenci_id] || {}).sube_id || '') + '&ogr=' + i.ogrenci_id + '">Mesaj yaz</a></div>';
    return h + '</li>';
  }
  function istekler() {
    if (!IST) return '';
    var bas = '<section class="pkart" id="istekler"><h2>Öğrencilerin katılma istekleri</h2>';
    if (!IST.length) return bas + '<p class="note">Henüz istek yok. Öğrenciler kendi menülerindeki “Yarışmalar” sayfasında yaşına ve sınıfına uyanları görür, oradan istek gönderir. <a href="yarisma-takvimi.html">Takvimde</a> gizlediğin yarışma onlara çıkmaz.</p></section>';
    var g = {}; IST.forEach(function (i) { (g[i.kod] = g[i.kod] || []).push(i); });
    function bek(k) { return g[k].filter(function (i) { return i.durum === 'bekliyor'; }).length; }
    return bas + Object.keys(g).sort(function (a, b) { return bek(b) - bek(a) || istAd(a).localeCompare(istAd(b), 'tr'); }).map(function (k) {
      var n = bek(k), y = istBagli(k), kt = istKat(k), d = kt && yrDurum(kt), al = g[k].filter(function (i) { return i.durum === 'onay' && !istTakimda(i); }).length;
      return '<details class="yi-grup"' + (n || g[k].some(function (i) { return i.id === S.yanit; }) ? ' open' : '') + '><summary><b>' + hx(istAd(k)) + '</b><span>' + (n ? '<span class="rozet bek">' + n + ' bekliyor</span> ' : '') + g[k].length + ' istek' + (d && d.son ? ' · Son başvuru ' + T.tarih(d.son) : '') + '</span></summary>' +
        '<div class="ad-duzen">' + (y ? '<a class="btn" href="takimlar.html?y=' + y.id + '">Takımlarını aç</a>' : '') + '<a class="btn" href="yarisma-takvimi.html?k=' + encodeURIComponent(k) + '">' + (y ? 'Takvimde aç' : 'Takvimde aç, takım kur') + '</a></div>' + (al ? '<p class="note">Kabul ettiğin ' + al + ' öğrenci henüz takımda değil.</p>' : '') +
        '<ul class="yi-liste">' + g[k].map(istSatir).join('') + '</ul></details>';
    }).join('') + '</section>';
  }
  function yap(q, ok) { return T.sec(q).then(function (r) { if (!r.length) throw new Error('row-level security'); if (ok) T.mesaj(ok); return r; }); }
  function benim(x) { return x.olusturan === T.P.id || daYetki(T.P, 'yetki_yonet'); }
  function takimlar(id) { return TK.filter(function (t) { return t.yarisma_id === id; }); }
  function uyeler(id) { return U.filter(function (u) { return u.takim_id === id; }).map(function (u) { return u.ogrenci_id; }); }
  function disUye(id) { return EK ? EK.uye.filter(function (u) { return u.takim_id === id && D[u.dis_id]; }).map(function (u) { return u.dis_id; }) : []; }
  function kisiSay(id) { var k = {}; takimlar(id).forEach(function (t) { uyeler(t.id).concat(disUye(t.id)).forEach(function (o) { k[o] = 1; }); }); return Object.keys(k).length; }
  function davetler(id) { return EK ? EK.davet.filter(function (d) { return d.yarisma_id === id; }) : []; }
  /* Kendi yönettiğim, bu yarışmada olmayan ve içinde öğrenci bulunan takımlar */
  function hazirTakim(yid) {
    var ayni = {}; takimlar(yid).forEach(function (t) { ayni[t.ad.toLocaleLowerCase('tr')] = 1; });
    return EK ? TK.filter(function (t) { return t.yarisma_id !== yid && benim(t) && !ayni[t.ad.toLocaleLowerCase('tr')] && uyeler(t.id).length + disUye(t.id).length; }).map(function (t) {
      var y = Y.find(function (x) { return x.id === t.yarisma_id; }) || {}; return { id: t.id, ad: t.ad, alt: (y.ad || '') + ' · ' + (uyeler(t.id).length + disUye(t.id).length) + ' öğrenci' }; }) : [];
  }
  /* Görülen yanıtlar zilden düşer; bu açılışta "Yeni yanıt" yazısı kalır */
  function gordum() { if (EK && EK.davet.some(function (d) { return d.yeni; })) T.sb.rpc('ogt_yarisma_davet_gordum').then(function () { if (typeof daYanSayGetir === 'function') daYanSayGetir(); }, function () {}); }
  function boy(y) { return y.en_az && y.en_cok ? (y.en_az === y.en_cok ? y.en_az + ' kişi' : y.en_az + '-' + y.en_cok + ' kişi') : y.en_cok ? 'en çok ' + y.en_cok + ' kişi' : y.en_az ? 'en az ' + y.en_az + ' kişi' : ''; }
  function kalan(y) {
    if (!y.son_basvuru || y.durum !== 'planlandi') return '';
    var b = new Date(), g = Math.round((Date.UTC.apply(null, y.son_basvuru.split('-').map(function (x, i) { return i === 1 ? x - 1 : +x; })) - Date.UTC(b.getFullYear(), b.getMonth(), b.getDate())) / 864e5);
    return '<span class="rozet ' + (g < 0 ? 'red' : g <= 7 ? 'bek' : '') + '">' + (g < 0 ? 'Başvuru süresi geçti' : g === 0 ? 'Son gün bugün' : 'Son başvuruya ' + g + ' gün') + '</span>';
  }

  /* Adresteki takım ya da yarışma silinmişse listeye dönülür */
  function yeri() {
    if (S.takim && S.takim !== 'davet') { var at = TK.find(function (t) { return t.id === S.takim; }); if (at) S.ac = at.yarisma_id; else S.takim = ''; }
    if (S.ac && !Y.some(function (y) { return y.id === S.ac; })) S.ac = S.takim = '';
  }
  function ciz() {
    var y = Y.find(function (x) { return x.id === S.ac; }), t = y && takimlar(y.id).find(function (x) { return x.id === S.takim; });
    T.kok.innerHTML = '<p id="yr-msg" class="hmsg yr-msg" role="status" hidden></p>' + (!TS ? (y ? detay(y) : anaListe()) : t ? takimSayfa(y, t) : y && S.takim === 'davet' ? davetSayfa(y) : takimListe(y));
    if (TS && S.takim) dugme();
  }
  /* Görünüm değişince adres de değişir; tarayıcının Geri düğmesi bir önceki görünüme döner */
  function git(y, t) {
    S.ac = y || ''; S.form = null; S.kur = false; secAc(t || '');
    try { history.pushState(null, '', (TS ? 'takimlar.html' : 'yarismalar.html') + (S.ac ? '?y=' + S.ac + (S.takim ? '&t=' + S.takim : '') : '')); } catch (e) {}
    ciz(); window.scrollTo(0, 0);
  }
  window.addEventListener('popstate', function () { adres(); yeri(); ciz(); });
  /* İşaretlenip eklenmemiş öğrenci varken çıkılırsa sorulur (Fettah, 2026-12-27: "öğrenci ekledim olmadı") */
  function birak() { return !TS || !say() || confirm('İşaretlediğin ' + say() + ' öğrenci henüz takıma eklenmedi. Yine de çıkılsın mı?'); }
  window.addEventListener('beforeunload', function (e) { if (TS && say()) { e.preventDefault(); e.returnValue = ''; } });
  function anaListe() {
    return '<section class="pkart"><div class="pbas"><h1>Yarışmalar</h1><span style="flex:1"></span>' + (T.acar && S.form !== 'yeni' ? '<button type="button" class="btn primary" data-a="yeni">Yarışma ekle</button>' : '') + '<a class="btn" href="takimlar.html">Takımlar</a><a class="btn" href="yarisma-takvimi.html">Yarışma takvimi</a></div>' +
      '<p class="note" style="margin-top:8px">Yarışmayı takvimden ya da buradan ekle. Takım kurmak ve öğrenci eklemek için Takımlar sayfasını aç.</p></section>' +
      (S.form === 'yeni' ? form({}) : '') + istekler() +
      (Y.length ? '<div class="yr-kartlar">' + Y.map(function (y) {
        return '<button type="button" class="yr-kart" data-ac="' + y.id + '"><span class="rozet ' + DURUM[y.durum][1] + '">' + DURUM[y.durum][0] + '</span><b>' + hx(y.ad) + '</b>' +
          (y.duzenleyen ? '<span>' + hx(y.duzenleyen) + '</span>' : '') + (y.tarih ? '<span>Yarışma: ' + T.tarih(y.tarih) + '</span>' : '') + kalan(y) +
          (davetler(y.id).some(function (d) { return d.yeni; }) ? '<span class="rozet ok">Davetine yanıt geldi</span>' : '') +
          '<small>' + takimlar(y.id).length + ' takım · ' + kisiSay(y.id) + ' öğrenci' + (bekD(y.id) ? ' · ' + bekD(y.id) + ' davet bekliyor' : '') + '</small></button>';
      }).join('') + '</div>' : S.form ? '' : '<section class="pkart"><p class="pbos">Henüz yarışma yok.' + (T.acar ? ' <a href="yarisma-takvimi.html">Yarışma takviminden</a> bir yarışma açıp takım kur ya da “Yarışma ekle” ile kendin yaz.' : '') + '</p></section>');
  }
  function bekD(id) { return davetler(id).filter(function (d) { return d.durum === 'bekliyor'; }).length; }
  /* ---------- Dışarıdan öğrenci (72): sitede hesabı yoktur, yalnız ekleyen ve tam yetkili görür */
  function disBilgi(o) { return ['Dışarıdan', o.yas == null ? '' : o.yas + ' yaş', o.okul_sinifi ? o.okul_sinifi + '. sınıf' : '', o.okul, o.ekleyen ? 'ekleyen: ' + o.ekleyen : ''].filter(Boolean).join(' · '); }
  /* Takımın içinden açılınca yazılan öğrenci doğrudan o takıma girer; davet ekranında yalnız işaretlenir */
  function disTakim() { return S.takim && S.takim !== 'davet' ? TK.find(function (t) { return t.id === S.takim; }) : null; }
  function disForm(o) {
    var tk = !o.id && disTakim();
    return '<form class="yr-dis" data-dis="' + (o.id || 'yeni') + '"><h3>' + (o.id ? 'Öğrenciyi düzelt' : tk ? 'Listede olmayan öğrenciyi “' + hx(tk.ad) + '” takımına ekle' : 'Dışarıdan öğrenci ekle') + '</h3><div class="ogr-grid">' +
      '<label>Adı soyadı<input name="ad" type="text" required minlength="3" maxlength="80" value="' + hx(o.ad_soyad) + '" autocomplete="off"></label>' +
      '<label>Okul sınıfı<select name="sinif" required>' + T.siniflar(o.okul_sinifi, 'Seç') + '</select></label>' +
      '<label>Doğum tarihi (isteğe bağlı)<input name="dogum" type="date" value="' + hx(o.dogum_tarihi) + '"></label>' +
      '<label>Okulu (isteğe bağlı)<input name="okul" type="text" maxlength="80" value="' + hx(o.okul) + '" autocomplete="off"></label></div>' +
      '<p class="note">Velisine haber verdiğin öğrenciyi ekle. Bu bilgiyi yalnız sen ve tam yetkili yönetici görür; öğrenciler göremez. Telefon ve kimlik numarası yazma. İşin bitince “Dışarıdan eklenen öğrenciler” bölümünden sil.</p>' +
      '<div class="ad-duzen"><button class="btn primary">' + (o.id ? 'Kaydet' : tk ? 'Takıma ekle' : 'Kaydet ve işaretle') + '</button><button type="button" class="btn" data-dis-ac="">Vazgeç</button></div></form>';
  }
  function disTakimsiz() { return EK ? EK.dis.filter(function (o) { return !TK.some(function (t) { return disUye(t.id).indexOf(o.id) >= 0; }); }).length : 0; }
  function disListe() {
    if (!EK || !EK.dis.length) return '';
    function kac(o) { return TK.filter(function (t) { return disUye(t.id).indexOf(o.id) >= 0; }).length; }
    var bt = TK.filter(function (t) { var y = Y.find(function (x) { return x.id === t.yarisma_id; }); return y && y.durum !== 'tamamlandi' && benim(t); }), bos = disTakimsiz();
    return '<section class="pkart" id="dis"><h2>Dışarıdan eklenen öğrenciler <span class="rozet">' + EK.dis.length + '</span>' + (bos ? ' <span class="rozet bek">' + bos + ' öğrenci takımda değil</span>' : '') + '</h2><p class="note">Sitede hesapları yoktur. Yarışması biten öğrencinin kaydını buradan silebilirsin.</p><ul class="yr-uyeler">' + T.sirala(EK.dis.slice()).sort(function (a, b) { return !!kac(a) - !!kac(b); }).map(function (o) {
      if (S.dis === o.id) return '<li class="genis">' + disForm(o) + '</li>';
      var n = kac(o);
      return '<li><span><b>' + hx(T.ad(o)) + '</b><small>' + hx(disBilgi(o) + ' · ' + (n ? n + ' takımda' : 'takımda değil')) + '</small></span><span class="ad-duzen">' +
        (!n && bt.length ? '<label class="yr-takima">Takıma ekle<select data-dis-takima="' + o.id + '">' + T.secenek([['', 'Takım seç']].concat(bt.map(function (t) { return [t.id, t.ad + ' · ' + Y.find(function (x) { return x.id === t.yarisma_id; }).ad]; })), '') + '</select></label>' : '') +
        '<button type="button" class="btn" data-dis-ac="' + o.id + '">Düzelt</button><button type="button" class="btn" data-dis-sil="' + o.id + '">Sil</button></span></li>';
    }).join('') + '</ul></section>';
  }
  /* ---------- Davetler (72) */
  function davetYazisi(d) {
    var y = Y.find(function (x) { return x.id === d.yarisma_id; }), t = TK.find(function (x) { return x.id === d.takim_id; }), sen = T.P.ad_soyad || '';
    return ['Merhaba,', d.ad + ' adlı öğrenciyi “' + y.ad + '” yarışmasına davet ediyorum.' + (t ? ' Takımı: ' + t.ad + '.' : ''), d.notu || '',
      [y.duzenleyen ? 'Düzenleyen: ' + y.duzenleyen : '', y.son_basvuru ? 'Son başvuru: ' + T.tarih(y.son_basvuru) : '', y.tarih ? 'Yarışma günü: ' + T.tarih(y.tarih) : '', y.baglanti ? 'Bilgi: ' + y.baglanti : ''].filter(Boolean).join('\n'),
      'Katılması için velisinin onayı gerekiyor. Katılıp katılmayacağını bana yazar mısınız?', sen].filter(Boolean).join('\n\n');
  }
  /* ---------- Veliye gönderim (89, 6.82): öğretmenin düzenlediği metin; WhatsApp sohbeti velinin numarasıyla açılır, e-posta site üzerinden PDF ekli gider */
  var VD = {}, YAZI = {}; // VD: davetin veli durumu (ogt_davet_veli) · YAZI: öğretmenin düzenlediği metin
  function v89() { return Y.some(function (x) { return 'tanitim_kod' in x; }); }
  var SABLON = 'Merhaba,\n\n{ogrenci} adlı öğrencimizi “{yarisma}” yarışmasına davet ediyorum.{takim}\n\n{bilgi}\n\nYarışmanın ne olduğunu ve nasıl katılınacağını anlatan tanıtım: {tanitim}\n\nKatılması için onayınız gerekiyor. Katılıp katılmayacağını bana yazar mısınız?\n\n{ogretmen}';
  function davetMetni(d) {
    var y = Y.find(function (x) { return x.id === d.yarisma_id; }), t = TK.find(function (x) { return x.id === d.takim_id; }), v = VD[d.id] || {};
    var bilgi = [y.duzenleyen ? 'Düzenleyen: ' + y.duzenleyen : '', y.son_basvuru ? 'Son başvuru: ' + T.tarih(y.son_basvuru) : '', y.tarih ? 'Yarışma günü: ' + T.tarih(y.tarih) : ''].filter(Boolean).join('\n');
    var yer = { ogrenci: d.ad, yarisma: y.ad, takim: t ? ' Takımı: ' + t.ad + '.' : '', bilgi: bilgi, tanitim: v.tanitim_kod ? daTanitimAdres(v.tanitim_kod) : '', ogretmen: T.P.ad_soyad || '', not: d.notu || '' };
    var m = (y.davet_metni || SABLON).replace(/\{(\w+)\}/g, function (a, k) { return yer[k] != null ? yer[k] : a; });
    if (v.tanitim_kod && m.indexOf(yer.tanitim) < 0) m += '\n\nTanıtım: ' + yer.tanitim; // öğretmenin metninde bağlantı yoksa sona eklenir
    if (d.notu && !/\{not\}/.test(y.davet_metni || '') && m.indexOf(d.notu) < 0) m = m.replace(/\n\n(Katılması|Katılıp)/, '\n\n' + d.notu + '\n\n$1');
    return m.replace(/\n{3,}/g, '\n\n').trim();
  }
  function veliPanel(d) {
    var v = VD[d.id], y = Y.find(function (x) { return x.id === d.yarisma_id; });
    if (!v) return '<div class="yr-veli"><p class="note">Velinin bilgisi okunuyor…</p></div>';
    if (v.hata) return '<div class="yr-veli"><p class="hmsg hata">' + hx(v.hata) + '</p></div>';
    var izin = v.dis ? true : v.izin === true, YOL = { eposta: 'E-posta', whatsapp: 'WhatsApp açıldı', paylas: 'Paylaşıldı', kopya: 'Kopyalandı' }, DR = { gitti: 'gitti', hata: 'gitmedi', bekliyor: 'gönderiliyor', acildi: '' };
    var izinYazi = v.dis ? 'Sitede hesabı yok: yazıyı sen gönderirsin, kişiyi WhatsApp\'ta sen seçersin.' :
      v.izin === true ? 'Velisi yarışma davetlerine izin verdi.' : v.izin === false ? 'Velisi yarışma davetlerine izin vermedi. Davet yalnız öğrencinin sayfasında görünür.' :
      !v.yayinda ? 'Veli sayfası henüz açılmadı. Velinin izni gelmeden veliye bir şey gönderilmez.' :
      'Velisi veli sayfasında henüz yanıt vermedi. İzin gelmeden veliye bir şey gönderilmez.';
    var paylasir = !!(navigator.canShare && window.File && navigator.canShare({ files: [new File([''], 'a.pdf', { type: 'application/pdf' })] }));
    return '<div class="yr-veli" data-veli="' + d.id + '"><p class="note' + (izin ? '' : ' yr-uyari') + '">' + hx(izinYazi) + '</p>' +
      (izin ? (v.dis ? '' : '<label>E-posta konusu<input type="text" maxlength="150" data-konu value="' + hx('“' + y.ad + '” yarışmasına davet') + '"></label>') +
        '<label class="yr-yazi">Mesaj (değiştirebilirsin)<textarea rows="14" maxlength="4000" data-metin>' + hx(YAZI[d.id] != null ? YAZI[d.id] : davetMetni(d)) + '</textarea></label>' +
        '<div class="ad-duzen yr-gonder">' +
        (v.dis || v.telefon ? '<button type="button" class="btn primary" data-vg="wa">WhatsApp\'ta aç' + (v.telefon ? ' (' + hx(v.telefon) + ')' : '') + '</button>' : '<span class="note">Kartta geçerli veli telefonu yok.</span>') +
        (!v.dis ? (v.eposta ? '<button type="button" class="btn primary" data-vg="eposta">E-postayla gönder (PDF ekli)</button>' : '<span class="note">Kartta veli e-postası yok.</span>') : '') +
        (paylasir ? '<button type="button" class="btn" data-vg="paylas">PDF ile paylaş</button>' : '') +
        '<button type="button" class="btn" data-vg="pdf">Tanıtım PDF\'ini gör</button><button type="button" class="btn" data-vg="kopya">Yazıyı kopyala</button>' +
        (YAZI[d.id] != null ? '<button type="button" class="btn" data-vg="sifirla">Hazır metne dön</button>' : '') + '</div>' +
        '<p class="note">WhatsApp sohbeti velinin numarasıyla, mesaj yazılı olarak açılır; sen yalnız Gönder\'e basarsın. WhatsApp bağlantısında PDF ek olamaz, mesajdaki tanıtım bağlantısından açılır. E-posta siteden gider, yanıtı senin e-postana gelir.</p>' : '') +
      (v.gonderimler.length ? '<p class="note"><b>Gönderilenler:</b> ' + v.gonderimler.map(function (g) {
        return hx(YOL[g.yol] + (DR[g.durum] ? ' ' + DR[g.durum] : '') + ', ' + new Date(g.zaman).toLocaleString('tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })) + (g.hata ? ' <small>(' + hx(g.hata) + ')</small>' : '');
      }).join(' · ') + '</p>' : '') + '</div>';
  }
  function veliOku(id) {
    return rpc('ogt_davet_veli', { p_davet: id }).then(function (v) { VD[id] = v; }).catch(function (x) { VD[id] = { hata: T.hata(x), gonderimler: [] }; }).then(function () {
      var em = document.getElementById('yr-msg'), eski = em && !em.hidden ? [em.textContent, em.className] : null; // panel dolunca görünen mesaj kaybolmasın
      yerinde();
      if (eski) { var ym = document.getElementById('yr-msg'); ym.textContent = eski[0]; ym.className = eski[1]; ym.hidden = false; }
    });
  }
  function pdfBayt(d) {
    var y = Y.find(function (x) { return x.id === d.yarisma_id; });
    return daTanitimPdf(y).then(function (b) { return { bayt: b, ad: daTanitimDosyaAdi(y) }; });
  }
  function b64(bayt) { var s = '', i, n = 0x8000; for (i = 0; i < bayt.length; i += n) s += String.fromCharCode.apply(null, bayt.subarray(i, i + n)); return btoa(s); }
  function veliGonder(b, yol) {
    var li = b.closest('[data-veli]'), id = li.dataset.veli, d = EK.davet.find(function (x) { return x.id === id; }), metin = li.querySelector('[data-metin]').value.trim();
    if (metin.length < 10) { T.mesaj('Mesajı yaz.', true); return; }
    if (yol === 'wa') {
      var w = window.open('', '_blank'); // açılır pencere engellenmesin diye tıklanınca açılır
      b.disabled = true;
      rpc('ogt_davet_whatsapp', { p_davet: id }).then(function (n) {
        var u = 'https://wa.me/' + (n || '') + '?text=' + encodeURIComponent(metin);
        if (w) w.location.href = u; else location.href = u;
        return veliOku(id);
      }).catch(function (x) { if (w) w.close(); sorun(x); }).then(function () { b.disabled = false; });
    } else if (yol === 'eposta') {
      var konu = li.querySelector('[data-konu]').value.trim();
      if (!confirm('Mesaj ve tanıtım PDF\'i velinin e-posta adresine (' + VD[id].eposta + ') gönderilsin mi?')) return;
      b.disabled = true; b.textContent = 'Gönderiliyor…';
      pdfBayt(d).then(function (p) {
        return T.sb.functions.invoke('davet-eposta', { body: { davet: id, konu: konu, metin: metin, pdf: b64(p.bayt), pdf_ad: p.ad } });
      }).then(function (r) {
        if (r.error) return (r.error.context && r.error.context.json ? r.error.context.json() : Promise.resolve({})).then(function (j) { throw new Error(j && j.hata || 'E-posta gönderilemedi.'); });
        T.mesaj('E-posta veliye gönderildi.');
      }).catch(sorun).then(function () { return veliOku(id); });
    } else if (yol === 'paylas') {
      b.disabled = true;
      pdfBayt(d).then(function (p) {
        return navigator.share({ text: metin, files: [new File([p.bayt], p.ad, { type: 'application/pdf' })] });
      }).then(function () { return rpc('ogt_davet_paylasildi', { p_davet: id, p_yol: 'paylas' }).then(function () { return veliOku(id); }); })
        .catch(function (x) { if (!x || x.name !== 'AbortError') sorun(x); }).then(function () { b.disabled = false; });
    } else if (yol === 'pdf') {
      var pw = window.open('', '_blank'); b.disabled = true;
      pdfBayt(d).then(function (p) { var u = URL.createObjectURL(new Blob([p.bayt], { type: 'application/pdf' })); if (pw) pw.location.href = u; else location.href = u; })
        .catch(function (x) { if (pw) pw.close(); sorun(x); }).then(function () { b.disabled = false; });
    } else if (yol === 'kopya') {
      var bitti = function () { b.textContent = 'Kopyalandı ✓'; rpc('ogt_davet_paylasildi', { p_davet: id, p_yol: 'kopya' }).catch(function () {}); };
      var ta = li.querySelector('[data-metin]');
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(metin).then(bitti, function () { ta.select(); if (document.execCommand('copy')) bitti(); });
      else { ta.select(); if (document.execCommand('copy')) bitti(); }
    } else if (yol === 'sifirla') { delete YAZI[id]; yerinde(); }
  }
  function davetSatir(y, l) {
    var D1 = { bekliyor: ['Yanıt bekliyor', 'bek'], kabul: ['Kabul etti', 'ok'], red: ['Katılmayacak', ''] }, yer = {}, bt = takimlar(y.id).filter(benim);
    takimlar(y.id).forEach(function (t) { uyeler(t.id).concat(disUye(t.id)).forEach(function (o) { yer[o] = t.ad; }); });
    return '<ul class="yr-davet">' + l.map(function (d) {
      var kim = d.ogrenci_id || d.dis_id, t = yer[kim], tk = TK.find(function (x) { return x.id === d.takim_id; }), r = D1[d.durum];
      var h = '<li><div class="yi-ust"><b>' + hx(d.ad) + '</b><span>' + (d.yeni ? '<span class="rozet yc-yeni">Yeni yanıt</span> ' : '') + (t ? '<span class="rozet ok">Takımda</span>' : '<span class="rozet ' + r[1] + '">' + r[0] + '</span>') + '</span></div>' +
        '<small>' + hx([d.dis_id ? 'Dışarıdan' : [d.sube, d.kurum].filter(Boolean).join(' · '), t ? 'Takımı: ' + t : tk ? 'Davet edildiği takım: ' + tk.ad : '', d.durum === 'kabul' && d.ogrenci_id && d.aile ? 'ailesine söylemiş' : ''].filter(Boolean).join(' · ')) + '</small><div class="ad-duzen">';
      if (!t && d.durum === 'kabul' && bt.length) h += '<label class="yr-takima">Takıma ekle<select data-takima="' + d.id + '">' + T.secenek([['', 'Takım seç']].concat(bt.map(function (x) { return [x.id, x.ad]; })), '') + '</select></label>';
      if (d.benim && !t && d.durum === 'bekliyor') h += (d.dis_id ? '<button type="button" class="btn" data-dv="kabul" data-id="' + d.id + '">Kabul etti</button><button type="button" class="btn" data-dv="red" data-id="' + d.id + '">Katılmayacak</button>' : '') +
        (d.dis_id || v89() ? '<button type="button" class="btn" data-yazi="' + d.id + '">' + (S.yazi === d.id ? 'Kapat' : v89() ? 'Veliye gönder' : 'Davet yazısı') + '</button>' : '') +
        '<button type="button" class="btn" data-dv="geri" data-id="' + d.id + '">Daveti geri çek</button>';
      if (S.yazi === d.id && v89()) return h + '</div>' + veliPanel(d) + '</li>';
      return h + '</div>' + (S.yazi === d.id ? '<label class="yr-yazi">Bu yazıyı velisine sen gönder; site dışarıya bir şey göndermez<textarea rows="15" readonly>' + hx(davetYazisi(d)) + '</textarea></label><button type="button" class="btn primary" data-kopya="1">Yazıyı kopyala</button>' : '') + '</li>';
    }).join('') + '</ul>';
  }
  function geri(ad) { return '<p><button type="button" class="btn" data-a="geri">← ' + ad + '</button></p>'; }
  function davetSayfa(y) {
    var l = davetler(y.id), n = { bekliyor: 0, kabul: 0, red: 0 }; l.forEach(function (d) { n[d.durum]++; });
    return geri('Takımlar') + '<section class="pkart" id="davetler"><div class="pbas"><h1>Davetler</h1>' + (l.length ? '<span class="rozet">' + n.kabul + ' kabul · ' + n.bekliyor + ' bekliyor' + (n.red ? ' · ' + n.red + ' katılmıyor' : '') + '</span>' : '') + '</div><p class="yr-yaris">' + hx(y.ad) + '</p>' +
      '<p class="note">Sitedeki öğrenci daveti kendi “Yarışmalar” sayfasında görür, kabul edince seçtiğin takıma girer. ' + (v89() ? '“Veliye gönder” ile velisine WhatsApp\'tan ya da e-postayla tanıtım PDF\'i ekli davet gönderirsin; velisi izin vermediyse gönderilmez.' : 'Hesabı olmayan öğrenci için velisine gönderebileceğin davet yazısı çıkar.') + '</p>' +
      (l.length ? davetSatir(y, l) : '') + '</section>' +
      (EK && T.acar && y.durum !== 'tamamlandi' ? '<section class="pkart"><h2>Öğrenci davet et</h2>' + secici(y) + '</section>' : '');
  }
  function form(y) {
    function al(ad, et, tip, ek) { return '<label>' + et + '<input name="' + ad + '" type="' + tip + '" value="' + hx(y[ad]) + '" ' + (ek || '') + '></label>'; }
    return '<form class="pkart yr-form" data-form="' + (y.id || 'yeni') + '"><h2>' + (y.id ? 'Yarışmayı düzenle' : 'Yeni yarışma') + '</h2><div class="ogr-grid">' +
      al('ad', 'Yarışma adı', 'text', 'required minlength="2" maxlength="120" placeholder="Örn. TEKNOFEST"') + al('duzenleyen', 'Düzenleyen kurum', 'text', 'maxlength="120"') +
      al('son_basvuru', 'Son başvuru günü', 'date') + al('tarih', 'Yarışma günü', 'date') +
      al('en_az', 'Takımda en az kişi', 'number', 'min="1" max="50"') + al('en_cok', 'Takımda en çok kişi', 'number', 'min="1" max="50"') +
      '<label>Durum<select name="durum">' + T.secenek(Object.keys(DURUM).map(function (k) { return [k, DURUM[k][0]]; }), y.durum || 'planlandi') + '</select></label>' +
      al('baglanti', 'Yarışmanın sitesi', 'url', 'maxlength="500" placeholder="https://"') + '</div>' +
      '<label>Not<textarea name="notlar" rows="3" maxlength="1000" placeholder="Kategori, malzeme, kurallar">' + hx(y.notlar) + '</textarea></label>' +
      (v89() ? '<fieldset class="yr-tanitim"><legend>Veliye giden tanıtım</legend><p class="note">Tanıtım PDF\'i ve velinin açtığı tanıtım sayfası bu bilgilerden hazırlanır. Öğrenci bilgisi içermez.</p>' +
        '<label>Bu yarışma nedir?<textarea name="tanitim_nedir" rows="4" maxlength="2000" placeholder="Yarışmanın konusu, kimler katılabilir, ne kazanılır">' + hx(y.tanitim_nedir) + '</textarea></label>' +
        '<label>Nasıl katılınır?<textarea name="tanitim_katilim" rows="4" maxlength="2000" placeholder="Başvuru adımları, gerekenler, çalışma günleri">' + hx(y.tanitim_katilim) + '</textarea></label>' +
        '<label>Veliye davet mesajı (boş kalırsa hazır metin kullanılır)<textarea name="davet_metni" rows="6" maxlength="2000" placeholder="{ogrenci}, {yarisma}, {takim}, {bilgi}, {tanitim}, {not}, {ogretmen} yerine kendiliğinden yazılır">' + hx(y.davet_metni) + '</textarea></label>' +
        (y.tanitim_kod ? '<p class="note"><a href="' + hx(daTanitimAdres(y.tanitim_kod)) + '" target="_blank" rel="noopener">Velinin göreceği tanıtım sayfasını aç</a></p>' : '') + '</fieldset>' : '') +
      '<div class="ad-duzen"><button class="btn primary">Kaydet</button><button type="button" class="btn" data-a="form-kapat">Vazgeç</button></div></form>';
  }
  function detay(y) {
    var tk = takimlar(y.id), b = benim(y);
    var bil = [['Düzenleyen', hx(y.duzenleyen)], ['Son başvuru', T.tarih(y.son_basvuru)], ['Yarışma günü', T.tarih(y.tarih)], ['Takım', boy(y)],
      ['Site', y.baglanti && /^https?:\/\//i.test(y.baglanti) ? '<a href="' + hx(y.baglanti) + '" target="_blank" rel="noopener noreferrer">Yarışma sitesini aç</a>' : '']].filter(function (x) { return x[1]; });
    return geri('Tüm yarışmalar') +
      (S.form === y.id ? form(y) : '<section class="pkart"><div class="pbas"><h1>' + hx(y.ad) + '</h1><span class="rozet ' + DURUM[y.durum][1] + '">' + DURUM[y.durum][0] + '</span>' + kalan(y) + '<span style="flex:1"></span>' +
        (tk.length ? '<button type="button" class="btn" data-a="excel" data-y="' + y.id + '">Excel indir</button>' : '') + (b ? '<button type="button" class="btn" data-a="duzenle">Düzenle</button><button type="button" class="btn" data-a="sil">Sil</button>' : '') + '</div>' +
        (bil.length ? '<dl class="yr-bilgi">' + bil.map(function (x) { return '<div><dt>' + x[0] + '</dt><dd>' + x[1] + '</dd></div>'; }).join('') + '</dl>' : '') +
        (y.notlar ? '<p style="white-space:pre-wrap;margin:12px 0 0">' + hx(y.notlar) + '</p>' : '') + '</section>') +
      '<section class="pkart"><div class="pbas"><h2>Takımlar</h2><span class="rozet">' + tk.length + '</span><span style="flex:1"></span>' + (T.acar && y.durum !== 'tamamlandi' ? '<a class="btn primary" href="takimlar.html?y=' + y.id + '&kur=1">Takım kur</a>' : '') + '<a class="btn" href="takimlar.html?y=' + y.id + '">Takımları aç</a></div>' +
      (tk.length ? '<div class="yr-kartlar yr-tkl">' + tk.map(function (t) { return takimKart(y, t); }).join('') + '</div>' : '<p class="pbos">Bu yarışmada takım yok.</p>') + '</section>';
  }

  /* ---------- Takımlar sayfası (6.66) */
  function sayiR(y, n) { return y.en_cok && n > y.en_cok ? '<span class="rozet red">' + (n - y.en_cok) + ' kişi fazla</span>' : y.en_az && n < y.en_az ? '<span class="rozet bek">' + (y.en_az - n) + ' kişi eksik</span>' : n && (y.en_az || y.en_cok) ? '<span class="rozet ok">Sayı uygun</span>' : ''; }
  /* Takıma davet edilmiş ama henüz girmemiş öğrenciler */
  function takimDavet(t) { var ic = uyeler(t.id).concat(disUye(t.id)); return davetler(t.yarisma_id).filter(function (d) { return d.takim_id === t.id && ic.indexOf(d.ogrenci_id || d.dis_id) < 0; }); }
  function takimKart(y, t) {
    var u = uyeler(t.id), adl = T.sirala(u.map(function (id) { return O[id]; }).concat(disUye(t.id).map(function (id) { return D[id]; })).filter(Boolean)).map(T.ad), n = u.length + disUye(t.id).length, b = takimDavet(t).filter(function (d) { return d.durum === 'bekliyor'; }).length;
    return '<a class="yr-kart" href="takimlar.html?y=' + y.id + '&t=' + t.id + '" data-git="' + t.id + '"><b>' + hx(t.ad) + '</b><span class="yr-rz"><span class="rozet">' + n + (y.en_cok ? ' / ' + y.en_cok : '') + ' öğrenci</span>' + sayiR(y, n) + '</span>' +
      '<span>' + (adl.length ? hx(adl.slice(0, 6).join(', ')) + (n > Math.min(adl.length, 6) ? ' ve ' + (n - Math.min(adl.length, 6)) + ' öğrenci daha' : '') : n ? n + ' öğrenci (listende değil)' : 'Henüz öğrenci yok') + '</span>' +
      (b ? '<span>' + b + ' davet yanıt bekliyor</span>' : '') + (t.sonuc ? '<span>Sonuç: ' + hx(t.sonuc) + '</span>' : '') + '<small>' + (benim(t) && y.durum !== 'tamamlandi' && (!y.en_cok || n < y.en_cok) ? 'Aç, öğrenci ekle' : 'Aç') + '</small></a>';
  }
  function kurBolum(y) {
    var l = Y.filter(function (x) { return x.durum !== 'tamamlandi'; }); if (y && y.durum === 'tamamlandi') y = null; if (!y && l.length === 1) y = l[0];
    return '<section class="pkart" id="kur"><div class="pbas"><h2>Takım kur</h2><span style="flex:1"></span><button type="button" class="btn" data-a="kur-kapat">Vazgeç</button></div>' +
      (l.length ? '<div class="yr-suz yr-tek"><label>Hangi yarışma için?<select data-kury="1">' + T.secenek([['', 'Yarışma seç']].concat(l.map(function (x) { return [x.id, x.ad]; })), y ? y.id : '') + '</select></label></div>' : '') +
      '<p class="note">Yarışma listede yoksa <a href="yarisma-takvimi.html">Yarışma takviminden</a> açıp orada takım kur ya da <a href="yarismalar.html">Yarışmalar</a> sayfasından ekle.</p>' + (y ? yrKurForm(T, hazirTakim(y.id)) : '') + '</section>';
  }
  function takimListe(sec) {
    var l = Y.filter(function (y) { return sec ? y.id === sec.id : takimlar(y.id).length || davetler(y.id).length; }).sort(function (a, b) {
      return (a.durum === 'tamamlandi') - (b.durum === 'tamamlandi') || (a.son_basvuru || a.tarih || '9').localeCompare(b.son_basvuru || b.tarih || '9'); });
    var cok = Y.filter(function (y) { return takimlar(y.id).length; }).length > 1 || sec;
    return '<section class="pkart"><div class="pbas"><h1>Takımlar</h1><span style="flex:1"></span>' + (T.acar && !S.kur ? '<button type="button" class="btn primary" data-a="kur">Takım kur</button>' : '') + '<a class="btn" href="yarismalar.html">Yarışmalar</a></div>' +
      '<p class="note" style="margin-top:8px">Takıma dokun, öğrencilerini gör ve öğrenci ekle. Takımdaki öğrencileri yalnız onların öğretmeni ve yöneticileri görür.</p>' +
      (cok ? '<div class="yr-suz yr-tek"><label>Yarışma<select data-yaris="1">' + T.secenek([['', 'Bütün yarışmalar']].concat(Y.filter(function (y) { return takimlar(y.id).length || sec && y.id === sec.id; }).map(function (y) { return [y.id, y.ad]; })), sec ? sec.id : '') + '</select></label></div>' : '') + '</section>' +
      (S.kur && T.acar ? kurBolum(sec) : '') + (disTakimsiz() && !sec ? disListe() : '') + // takımsız kalan öğrenci varsa önce o görünür
      (l.length ? l.map(function (y) {
        var tk = takimlar(y.id), dv = davetler(y.id), b = bekD(y.id);
        return '<section class="pkart yr-ygrup"><div class="pbas"><h2>' + hx(y.ad) + '</h2>' + (y.durum === 'planlandi' ? kalan(y) : '<span class="rozet ' + DURUM[y.durum][1] + '">' + DURUM[y.durum][0] + '</span>') + (dv.some(function (d) { return d.yeni; }) ? '<span class="rozet ok">Davetine yanıt geldi</span>' : '') + '<span style="flex:1"></span>' +
          (EK && (dv.length || T.acar && y.durum !== 'tamamlandi') ? '<a class="btn" href="takimlar.html?y=' + y.id + '&t=davet" data-davet="' + y.id + '">Davetler' + (b ? ' (' + b + ' bekliyor)' : dv.length ? ' (' + dv.length + ')' : '') + '</a>' : '') +
          (tk.length ? '<button type="button" class="btn" data-a="excel" data-y="' + y.id + '">Excel indir</button>' : '') + '<a class="btn" href="yarismalar.html?y=' + y.id + '">Yarışma bilgisi</a></div>' +
          (tk.length ? '<div class="yr-kartlar yr-tkl">' + tk.map(function (t) { return takimKart(y, t); }).join('') + '</div>' : '<p class="pbos">Bu yarışmada takım yok.</p>') + '</section>';
      }).join('') : S.kur ? '' : '<section class="pkart"><p class="pbos">Henüz takım yok.' + (T.acar ? ' “Takım kur” ile başla.' : '') + '</p></section>') + (sec || disTakimsiz() ? '' : disListe());
  }
  function takimSayfa(y, t) {
    var u = uyeler(t.id), du = disUye(t.id), b = benim(t), n = u.length + du.length, acik = b && (S.secici || !n), dv = takimDavet(t);
    function cikar(o, dis) { return b ? '<button type="button" class="btn" data-' + (dis ? 'dis-' : '') + 'cikar="' + o.id + '" data-t="' + t.id + '" aria-label="' + hx(o.ad) + ' takımdan çıkar">Çıkar</button>' : ''; }
    return geri('Takımlar') + '<section class="pkart yr-takim" id="t-' + t.id + '"><div class="pbas"><h1>' + hx(t.ad) + '</h1><span class="rozet">' + n + (y.en_cok ? ' / ' + y.en_cok : '') + ' öğrenci</span>' + sayiR(y, n) + '<span style="flex:1"></span>' +
      (b ? '<button type="button" class="btn" data-takim-ad="' + t.id + '">Adını değiştir</button><button type="button" class="btn" data-takim-sil="' + t.id + '">Sil</button>' : '') + '</div>' +
      '<p class="yr-yaris"><a href="yarismalar.html?y=' + y.id + '">' + hx(y.ad) + '</a> ' + kalan(y) + '</p><h2>Takımdaki öğrenciler</h2>' +
      (n ? '<ul class="yr-uyeler">' + T.sirala(u.filter(function (id) { return O[id]; }).map(function (id) { return O[id]; })).map(function (o) {
        return '<li><span><b>' + hx(T.ad(o)) + '</b><small>' + hx([o.yas == null ? '' : o.yas + ' yaş', o.okul_sinifi ? o.okul_sinifi + '. sınıf' : '', T.subeAd(o), T.kurumAd(o)].filter(Boolean).join(' · ')) + '</small></span>' + cikar({ id: o.id, ad: T.ad(o) }) + '</li>';
      }).join('') + T.sirala(du.map(function (id) { return D[id]; })).map(function (o) {
        return '<li><span><b>' + hx(T.ad(o)) + '</b><small>' + hx(disBilgi(o)) + '</small></span>' + cikar({ id: o.id, ad: T.ad(o) }, true) + '</li>';
      }).join('') + u.filter(function (id) { return !O[id]; }).map(function (id) {
        return '<li><span><b>Listende olmayan öğrenci</b><small>Şubeden çıkmış ya da başka öğretmene geçmiş</small></span>' + cikar({ id: id, ad: 'Öğrenciyi' }) + '</li>';
      }).join('') + '</ul>' : '<p class="note">Takımda henüz öğrenci yok.' + (b ? ' Aşağıdan seçip ekle.' : '') + '</p>') +
      (b && !acik ? '<div class="ad-duzen"><button type="button" class="btn primary" data-a="secici">Öğrenci ekle</button></div>' : '') + '</section>' +
      (acik ? '<section class="pkart" id="ekle"><div class="pbas"><h2>Öğrenci ekle</h2><span style="flex:1"></span>' + (n ? '<button type="button" class="btn" data-a="secici">Kapat</button>' : '') + '</div><p class="note">Eklediğin öğrenci hemen takıma girer.' + (EK && y.durum !== 'tamamlandi' ? ' Davet ettiğin öğrenci ancak kabul edince girer.' : '') + '</p>' + secici(y) + '</section>' : '') +
      (dv.length ? '<section class="pkart" id="davetler"><h2>Davet edildi, henüz takımda değil <span class="rozet bek">' + dv.length + '</span></h2>' + davetSatir(y, dv) + '</section>' : '') +
      (b ? '<section class="pkart"><form class="yr-sonuc" data-sonuc="' + t.id + '"><label>Yarışma sonucu<input name="sonuc" type="text" maxlength="120" value="' + hx(t.sonuc) + '" placeholder="Örn. Finalist, 2. oldu"></label><button class="btn">Kaydet</button></form></section>'
        : t.sonuc ? '<section class="pkart"><p style="margin:0"><b>Sonuç:</b> ' + hx(t.sonuc) + '</p></section>' : '');
  }

  /* ---------- takıma öğrenci seçme */
  /* Takvimden açılan yarışmanın katılım kuralı (js/yarisma-katalog.js); elle eklenen yarışmada yok */
  function katalog() { var y = Y.find(function (x) { return x.id === S.ac; }), k = y && y.katalog_kod && typeof YR_KATALOG !== 'undefined' && YR_KATALOG.find(function (x) { return x.kod === y.katalog_kod; }); return k && k.kur && k.uygun !== 'kapali' ? k : null; }
  function havuz() { return T.ogr.filter(function (o) { return T.kurumda(o) && (S.baska || !o.baska); }).concat(EK ? T.sirala(EK.dis.slice()) : []); }
  function secici(y) {
    var kt = katalog(), dv = S.takim === 'davet', bt = takimlar(y.id).filter(benim), bs = T.ogr.filter(function (o) { return o.baska && T.kurumda(o); }).length;
    var yas = {}, sb = {}; havuz().forEach(function (o) { if (o.yas != null) yas[o.yas] = 1; if (!o.dis) sb[o.sube_id] = 1; });
    return '<div class="yr-secici"><div class="yr-suz"><label>Ara<input type="text" data-s="q" value="' + hx(S.q) + '" placeholder="Öğrenci adı" autocomplete="off"></label>' +
      '<label>Yaş<select data-s="yas">' + T.secenek([['', 'Hepsi']].concat(Object.keys(yas).map(function (x) { return [x, x + ' yaş']; })), S.yas) + '</select></label>' +
      '<label>Okul sınıfı<select data-s="sinif">' + T.siniflar(S.sinif, 'Hepsi') + '</select></label>' +
      '<label>Şube<select data-s="sube">' + T.secenek([['', 'Hepsi']].concat(EK && EK.dis.length ? [['dis', 'Dışarıdan eklenenler']] : [], Object.keys(sb).map(function (x) { return [x, T.subeTam(x)]; }).sort(function (a, b) { return a[1].localeCompare(b[1], 'tr'); })), S.sube) + '</select></label>' +
      (kt ? '<label>Yarışma koşulu<select data-s="uy">' + T.secenek([['1', 'Uygun olanlar'], ['', 'Bütün öğrenciler']], S.uy) + '</select></label>' : '') + '</div>' + (kt && kt.ek ? '<p class="note"><b>Dikkat:</b> ' + hx(kt.ek) + '</p>' : '') +
      (T.K && T.K.id ? '<p class="note">Yalnız <b>' + hx(daKurumAd(T.K)) + '</b> öğrencileri görünüyor. Öbür kurumundan da eklemek için sol menüden kurumu değiştir; takımdaki öğrenciler durur.</p>' : '') +
      (bs ? '<label class="yr-hepsi yr-baska"><input type="checkbox" data-baska="1"' + (S.baska ? ' checked' : '') + '> Başka öğretmenlerin şubelerindeki ' + bs + ' öğrenciyi de göster</label>' : '') +
      '<div class="yr-aday" id="yr-aday">' + adaylar() + '</div>' +
      (EK ? (S.dis === 'yeni' ? disForm({}) : '<button type="button" class="btn" data-dis-ac="yeni">+ Listede olmayan öğrenci ekle</button>') +
        (y.durum === 'tamamlandi' ? '' : '<div class="yr-suz yr-dayar">' + (dv ? '<label>Hangi takıma?<select data-dt="1">' + T.secenek([['', 'Takım sonra belli olacak']].concat(bt.map(function (t) { return [t.id, t.ad]; })), S.dt) + '</select></label>' : '') +
          '<label>' + (dv ? 'Davete not (isteğe bağlı)' : 'Davet edeceksen notun (isteğe bağlı)') + '<input type="text" data-not="1" maxlength="300" value="' + hx(S.not) + '" placeholder="Örn. Hazırlık cumartesi 14.00’te" autocomplete="off"></label></div>') : '') +
      '</div><div class="yr-alt"><b id="yr-say" role="status"></b>' + (dv ? '' : '<button type="button" class="btn primary" data-a="ekle"></button>') + (EK && y.durum !== 'tamamlandi' ? '<button type="button" class="btn' + (dv ? ' primary' : '') + '" data-a="davet"></button>' : '') + '</div>';
  }
  function say() { return Object.keys(S.isaret).length; }
  function adaylar() {
    var baska = {}, burada = {};
    takimlar(S.ac).forEach(function (t) { uyeler(t.id).concat(disUye(t.id)).forEach(function (o) { if (t.id === S.takim) burada[o] = 1; else baska[o] = t.ad; }); });
    var kt = katalog(), uy = {}; var hv = havuz(); if (kt) hv.forEach(function (o) { uy[o.id] = yrUygunMu(kt, o); });
    var l = hv.filter(function (o) { return !burada[o.id] && (S.isaret[o.id] || (!kt || !S.uy || uy[o.id].k !== 'hayir') && T.uyar(o, S.q) && (!S.yas || o.yas === +S.yas) && (!S.sinif || o.okul_sinifi === +S.sinif) && (!S.sube || (S.sube === 'dis' ? o.dis : o.sube_id === S.sube))); }); // işaretli olan süzgeçte kaybolmaz
    /* Katılma isteği gönderenler öne gelir */
    var ay = Y.find(function (x) { return x.id === S.ac; }), is = {}; if (ay && ay.katalog_kod) (IST || []).forEach(function (i) { if (i.kod === ay.katalog_kod && i.durum !== 'olmaz') is[i.ogrenci_id] = i.durum === 'onay' ? 'isteği kabul edildi' : 'katılmak istiyor'; });
    davetler(S.ac).forEach(function (d) { is[d.ogrenci_id || d.dis_id] = { bekliyor: 'davet edildi, yanıt bekliyor', kabul: 'daveti kabul etti', red: 'daveti istemedi' }[d.durum]; });
    l.sort(function (a, b) { return (is[b.id] ? 1 : 0) - (is[a.id] ? 1 : 0); });
    return l.length ? l.map(function (o) {
      return '<label' + (baska[o.id] ? ' class="dolu"' : '') + '><input type="checkbox" data-aday="' + o.id + '"' + (S.isaret[o.id] ? ' checked' : '') + (baska[o.id] ? ' disabled' : '') + '><span><b>' + hx(T.ad(o)) + '</b><small>' +
        hx(baska[o.id] ? '“' + baska[o.id] + '” takımında' : [is[o.id] || '', o.yas == null ? '' : o.yas + ' yaş', o.okul_sinifi ? o.okul_sinifi + '. sınıf' : '', o.dis ? 'dışarıdan' : T.subeAd(o), kt ? { evet: uy[o.id].ad.join(', '), belki: 'bilgisi eksik, tahminle uygun', bilgi: 'yaşı ve sınıfı yazılmamış', hayir: 'koşula uymuyor' }[uy[o.id].k] : ''].filter(Boolean).join(' · ')) + '</small></span></label>';
    }).join('') : '<p class="pbos">Bu süzgece uyan öğrenci yok.</p>';
  }
  function adayTazele() { document.getElementById('yr-aday').innerHTML = adaylar(); dugme(); }
  function dugme() {
    var n = say();
    var ys = document.getElementById('yr-say'); if (ys) ys.textContent = n ? n + ' öğrenci işaretli, henüz ' + (S.takim === 'davet' ? 'davet edilmedi' : 'takımda değil') : 'Eklemek istediğin öğrenciyi işaretle';
    [['ekle', n + ' öğrenciyi takıma ekle', 'Takıma ekle'], ['davet', S.takim === 'davet' ? n + ' öğrenciyi davet et' : 'Davet et', 'Davet et']].forEach(function (x) {
      var b = T.kok.querySelector('[data-a=' + x[0] + ']'); if (b) { b.disabled = !n; b.textContent = n ? x[1] : x[2]; } });
  }

  function suz(e) { var k = e.target.dataset.s; if (!k) return false; S[k] = e.target.value; adayTazele(); return true; }
  T.kok.addEventListener('input', function (e) { if (e.target.dataset.s === 'q') suz(e); else if (e.target.dataset.not) S.not = e.target.value; });
  T.kok.addEventListener('change', function (e) {
    var t = e.target;
    if (t.dataset.s && t.dataset.s !== 'q') suz(e);
    else if (t.dataset.dt) S.dt = t.value;
    else if (t.dataset.yaris) git(t.value);
    else if (t.dataset.kury) { var kf = T.kok.querySelector('[data-kur]'), ka = kf ? yrKurOku(kf).adlar : []; S.ac = t.value; ciz(); kf = T.kok.querySelector('[data-kur]'); // yazılan takım adları kaybolmasın
      ka.forEach(function (a, i) { if (!kf) return; if (i) yrKurEk(kf.querySelector('[data-kur-ek]')); kf.querySelectorAll('[name=takim]')[i].value = a; }); }
    else if (t.dataset.disTakima && t.value) { // dışarıdan yazılmış, takımı olmayan öğrenci
      var ds = D[t.dataset.disTakima], dk = TK.find(function (x) { return x.id === t.value; });
      if (!sigar(Y.find(function (x) { return x.id === dk.yarisma_id; }), dk.id, 1)) { t.value = ''; return; }
      t.disabled = true; sonra(rpc('ogt_yarisma_dis_takim', { p_takim: dk.id, p_dis: [ds.id], p_ekle: true }), T.ad(ds) + ' “' + dk.ad + '” takımına eklendi.').then(function () { t.disabled = false; });
    }
    else if (t.dataset.baska) { S.baska = t.checked; if (!t.checked) Object.keys(S.isaret).forEach(function (x) { if (O[x] && O[x].baska) delete S.isaret[x]; }); yerinde(); var bk = T.kok.querySelector('[data-baska]'); if (bk) bk.focus({ preventScroll: true }); }
    else if (t.dataset.takima && t.value) { // daveti kabul eden, takımı belli olmayan ya da takımı dolu olan
      var dv = EK.davet.find(function (x) { return x.id === t.dataset.takima; }), tk = TK.find(function (x) { return x.id === t.value; }), yy = Y.find(function (x) { return x.id === S.ac; });
      if (!sigar(yy, tk.id, 1)) { t.value = ''; return; }
      t.disabled = true;
      sonra((dv.dis_id ? rpc('ogt_yarisma_dis_takim', { p_takim: tk.id, p_dis: [dv.dis_id], p_ekle: true }) : yap(T.sb.from('yarisma_uyeleri').insert({ takim_id: tk.id, ogrenci_id: dv.ogrenci_id }).select('ogrenci_id'))), dv.ad + ' “' + tk.ad + '” takımına eklendi.').then(function () { t.disabled = false; });
    }
    else if (t.dataset.aday) { if (t.checked) S.isaret[t.dataset.aday] = 1; else delete S.isaret[t.dataset.aday]; dugme(); }
  });
  function sorun(e) { T.mesaj(/foreign key/i.test((e && e.message) || '') ? 'Bu yarışmada takım var (başka öğretmenin olabilir); önce takımlar silinmeli. İstersen durumunu “Tamamlandı” yap.' : T.hata(e), true); }
  function sonra(p, m) { return p.then(yenile).then(function () { if (m) T.mesaj(m); }).catch(sorun); }
  function rpc(ad, d) { return T.sb.rpc(ad, d).then(function (r) { if (r.error) throw r.error; return r.data; }); }
  function yerinde() { var k = scrollY; ciz(); window.scrollTo(0, k); }
  function sigar(y, tid, ek) { var n = uyeler(tid).length + disUye(tid).length + ek; return !y.en_cok || n <= y.en_cok || confirm('Bu yarışmada takım en çok ' + y.en_cok + ' kişi. Eklersen ' + n + ' kişi olacak. Yine de eklensin mi?'); }
  function ayir(ids) { return { ic: ids.filter(function (x) { return !D[x]; }), dis: ids.filter(function (x) { return D[x]; }) }; }

  T.kok.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = e.target, d = f.dataset, dug = f.querySelector('button.btn:not([type=button])'); dug.disabled = true;
    function bit() { dug.disabled = false; }
    if (d.yanit) { // katılma isteğine yanıt (61)
      var is = IST.find(function (x) { return x.id === d.yanit; }), ne = (e.submitter && e.submitter.value) || 'onay'; S.yaz = f.elements.cevap.value;
      T.sb.rpc('ogt_yarisma_istek_yanit', { p_id: is.id, p_durum: ne, p_cevap: S.yaz.trim() || null, p_ad: istAd(is.kod) }).then(function (r) {
        if (r.error) throw r.error; S.yanit = ''; S.yaz = '';
        if (is.durum === 'bekliyor' && typeof daYanSayGetir === 'function') daYanSayGetir();
        var kay = scrollY; return yenile().then(function () { window.scrollTo(0, kay); T.mesaj('Yanıtın öğrenciye iletildi.'); });
      }).catch(function (x) { bit(); sorun(x); });
      return;
    }
    if (d.form) {
      var y = {}; ['ad', 'duzenleyen', 'son_basvuru', 'tarih', 'baglanti', 'durum', 'notlar', 'tanitim_nedir', 'tanitim_katilim', 'davet_metni'].forEach(function (k) { if (f.elements[k]) y[k] = f.elements[k].value.trim() || null; });
      ['en_az', 'en_cok'].forEach(function (k) { y[k] = f.elements[k].value ? +f.elements[k].value : null; });
      if (y.en_az && y.en_cok && y.en_az > y.en_cok) { T.mesaj('En az kişi sayısı, en çok kişi sayısından büyük olamaz.', true); bit(); return; }
      yap(d.form === 'yeni' ? T.sb.from('yarismalar').insert(y).select('id') : T.sb.from('yarismalar').update(y).eq('id', d.form).select('id'))
        .then(function (r) { S.form = null; if (S.ac !== r[0].id) { S.ac = r[0].id; history.pushState(null, '', 'yarismalar.html?y=' + S.ac); } return yenile(); }).then(function () { T.mesaj('Kaydedildi.'); }).catch(function (x) { sorun(x); bit(); });
    } else if (d.kur) {
      var k = yrKurOku(f); if (!k.adlar.length && !k.kopya.length) { T.mesaj('Takımın adını yaz.', true); bit(); f.querySelector('[name=takim]').focus(); return; }
      var ky = T.kok.querySelector('[data-kury]').value;
      /* Tek boş takım kurulunca o takım açılır: hemen öğrenci seçilir */
      yrKur(T, ky, k).then(function (r) { S.kur = false; S.ac = ky; secAc(r.takimlar.length === 1 && !r.eklenen ? r.takimlar[0] : ''); history.pushState(null, '', 'takimlar.html?y=' + ky + (S.takim ? '&t=' + S.takim : '')); return yenile().then(function () { window.scrollTo(0, 0); T.mesaj(yrKurSonuc(r)); }); }).catch(function (x) { sorun(x); bit(); });
    } else if (d.dis) {
      var yeni = d.dis === 'yeni', dt = yeni && disTakim(), dy = Y.find(function (x) { return x.id === S.ac; }), dad = f.elements.ad.value.trim().replace(/\s+/g, ' '), dsn = f.elements.sinif.value ? +f.elements.sinif.value : null;
      /* Aynı ad ve sınıfla daha önce yazılmış öğrenci yeniden açılmaz, takıma o kayıt girer */
      var eski = dt && EK.dis.find(function (o) { return !o.ekleyen && o.okul_sinifi === dsn && o.ad_soyad.toLocaleLowerCase('tr') === dad.toLocaleLowerCase('tr'); });
      if (eski && disUye(dt.id).indexOf(eski.id) >= 0) { T.mesaj(T.ad(eski) + ' zaten bu takımda.', true); bit(); return; }
      if (dt && !sigar(dy, dt.id, 1)) { bit(); return; }
      (eski ? Promise.resolve(eski.id) : rpc('ogt_yarisma_dis_yaz', { p_id: yeni ? null : d.dis, p_ad: dad, p_sinif: dsn, p_dogum: f.elements.dogum.value || null, p_okul: f.elements.okul.value || null })).then(function (id) {
        S.dis = null;
        var kay = scrollY, son = function (m, kotu) { return yenile().then(function () { window.scrollTo(0, kay); T.mesaj(m, kotu); }); };
        if (!dt) { if (yeni && S.takim) S.isaret[id] = 1; return son(yeni ? 'Öğrenci kaydedildi ve işaretlendi. Davet etmek için alttaki düğmeye bas.' : 'Kaydedildi.'); }
        S.secici = true; // birkaç öğrenci art arda yazılabilsin
        return rpc('ogt_yarisma_dis_takim', { p_takim: dt.id, p_dis: [id], p_ekle: true }).then(function (n) {
          return n ? son(dad + ' “' + dt.ad + '” takımına eklendi.') : son(dad + ' takıma girmedi: bu yarışmada başka bir takımda.', true);
        }, function (x) { S.isaret[id] = 1; return son(dad + ' kaydedildi ama takıma girmedi. Listede işaretli, yeniden dene. (' + T.hata(x) + ')', true); });
      }).catch(function (x) { sorun(x); bit(); });
    } else if (d.sonuc) sonra(yap(T.sb.from('yarisma_takimlari').update({ sonuc: f.elements.sonuc.value.trim() || null }).eq('id', d.sonuc).select('id')), 'Sonuç kaydedildi.').then(bit);
  });
  function secAc(id) { S.takim = id; S.secici = false; S.isaret = {}; S.q = S.yas = S.sinif = S.sube = ''; S.uy = '1'; S.not = S.dt = ''; S.dis = null; S.baska = false; }

  T.kok.addEventListener('input', function (e) {
    var ta = e.target.closest('[data-metin]'); if (ta) YAZI[ta.closest('[data-veli]').dataset.veli] = ta.value;
  });
  T.kok.addEventListener('click', function (e) {
    var a1 = e.target.closest('a[data-git], a[data-davet]');
    if (a1 && TS) { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); if (a1.dataset.davet) git(a1.dataset.davet, 'davet'); else git(TK.find(function (x) { return x.id === a1.dataset.git; }).yarisma_id, a1.dataset.git); return; }
    var b = e.target.closest('button'); if (!b || b.disabled) return;
    var d = b.dataset, y = Y.find(function (x) { return x.id === S.ac; }), t;
    if (d.yanitAc != null) { S.yanit = d.yanitAc; S.yaz = ''; var kay = scrollY; ciz(); window.scrollTo(0, kay); var ta = T.kok.querySelector('.yi-form textarea'); if (ta) ta.focus({ preventScroll: true }); }
    else if (d.kurEk) yrKurEk(b);
    else if (d.disAc != null) { S.dis = d.disAc || null; yerinde(); var di = T.kok.querySelector('.yr-dis [name=ad]'); if (di) di.focus({ preventScroll: true }); }
    else if (d.disSil) { if (confirm('“' + T.ad(D[d.disSil]) + '” kaydı silinsin mi? Takımlardan ve davetlerden de çıkar. Geri alınamaz.')) sonra(rpc('ogt_yarisma_dis_sil', { p_id: d.disSil }), 'Öğrencinin kaydı silindi.'); }
    else if (d.disCikar) { b.disabled = true; sonra(rpc('ogt_yarisma_dis_takim', { p_takim: d.t, p_dis: [d.disCikar], p_ekle: false }), 'Öğrenci takımdan çıkarıldı.'); }
    else if (d.yazi) { S.yazi = S.yazi === d.yazi ? '' : d.yazi; yerinde(); if (S.yazi && v89()) veliOku(S.yazi); }
    else if (d.vg) veliGonder(b, d.vg);
    else if (d.kopya) {
      var yz = b.closest('li').querySelector('textarea'), oldu = function () { b.textContent = 'Kopyalandı ✓'; };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(yz.value).then(oldu, function () { yz.select(); if (document.execCommand('copy')) oldu(); });
      else { yz.select(); if (document.execCommand('copy')) oldu(); }
    }
    else if (d.dv) {
      var dt = EK.davet.find(function (x) { return x.id === d.id; }); if (d.dv === 'geri' && !confirm(dt.ad + ' için gönderdiğin davet geri çekilsin mi?')) return;
      b.disabled = true; rpc('ogt_yarisma_davet_degis', { p_id: d.id, p_durum: d.dv }).then(function (girdi) {
        S.yazi = ''; var kay = scrollY; return yenile().then(function () { window.scrollTo(0, kay); T.mesaj(d.dv === 'geri' ? 'Davet geri çekildi.' : d.dv === 'red' ? 'Yazıldı: katılmayacak.' : girdi ? dt.ad + ' takıma eklendi.' : 'Yazıldı: kabul etti. Takımını seçebilirsin.'); });
      }).catch(function (x) { b.disabled = false; sorun(x); });
    }
    else if (d.hazir) { b.closest('form').elements.cevap.value = d.hazir; }
    else if (d.ac) git(d.ac);
    else if (d.a === 'geri') { if (birak()) git(''); }
    else if (d.a === 'kur') { S.kur = true; ciz(); var ki = T.kok.querySelector('#kur [name=takim]') || T.kok.querySelector('[data-kury]'); if (ki) ki.focus(); }
    else if (d.a === 'kur-kapat') git('');
    else if (d.a === 'secici') { var sa = !S.secici; if (!sa && !birak()) return; secAc(S.takim); S.secici = sa; yerinde(); if (sa) document.getElementById('ekle').scrollIntoView(); }
    else if (d.a === 'yeni') { S.form = 'yeni'; ciz(); T.kok.querySelector('[name=ad]').focus(); }
    else if (d.a === 'duzenle') { S.form = y.id; ciz(); }
    else if (d.a === 'form-kapat') { S.form = null; ciz(); }
    else if (d.a === 'sil') { if (confirm('“' + y.ad + '” yarışması silinsin mi?' + (davetler(y.id).length ? ' ' + davetler(y.id).length + ' davet de silinir.' : ''))) sonra(yap(T.sb.from('yarismalar').delete().eq('id', y.id).select('id')).then(function () { S.ac = ''; history.replaceState(null, '', 'yarismalar.html'); }), 'Yarışma silindi.'); }
    else if (d.takimAd) {
      t = TK.find(function (x) { return x.id === d.takimAd; }); var ad = (prompt('Takımın yeni adı', t.ad) || '').trim().slice(0, 60);
      if (ad && ad !== t.ad) sonra(yap(T.sb.from('yarisma_takimlari').update({ ad: ad }).eq('id', t.id).select('id')), 'Takımın adı değişti.');
    }
    else if (d.takimSil) { t = TK.find(function (x) { return x.id === d.takimSil; }); if (confirm('“' + t.ad + '” takımı silinsin mi? Öğrenciler silinmez, yalnız takımdan çıkar.')) sonra(yap(T.sb.from('yarisma_takimlari').delete().eq('id', t.id).select('id')).then(function () { secAc(''); S.ac = ''; history.replaceState(null, '', 'takimlar.html'); }), 'Takım silindi.'); }
    else if (d.cikar) { b.disabled = true; sonra(yap(T.sb.from('yarisma_uyeleri').delete().eq('takim_id', d.t).eq('ogrenci_id', d.cikar).select('ogrenci_id')), 'Öğrenci takımdan çıkarıldı.'); }
    else if (d.a === 'ekle') {
      var ids = Object.keys(S.isaret), a = ayir(ids), tk = S.takim; if (!sigar(y, tk, ids.length)) return;
      b.disabled = true;
      sonra((a.ic.length ? yap(T.sb.from('yarisma_uyeleri').insert(a.ic.map(function (o) { return { takim_id: tk, ogrenci_id: o }; })).select('ogrenci_id')) : Promise.resolve())
        .then(function () { return a.dis.length ? rpc('ogt_yarisma_dis_takim', { p_takim: tk, p_dis: a.dis, p_ekle: true }) : 0; }).then(function () { secAc(tk); }), ids.length + ' öğrenci “' + TK.find(function (x) { return x.id === tk; }).ad + '” takımına eklendi.').then(function () { b.disabled = false; });
    }
    else if (d.a === 'davet') {
      var dl = ayir(Object.keys(S.isaret)), nt = S.takim === 'davet' ? S.dt : S.takim;
      if (dl.ic.length && !EK.ogrenci_davet) { T.mesaj('Öğrencilerin Yarışmalar sayfası kapalı. Açılmadan davet gönderilemez.', true); return; }
      b.disabled = true;
      rpc('ogt_yarisma_davet', { p_yarisma: y.id, p_takim: nt || null, p_ogrenciler: dl.ic, p_dis: dl.dis, p_not: S.not.trim() || null }).then(function (r) {
        secAc(S.takim); return yenile().then(function () {
          var ilk = dl.dis.length && davetler(y.id).find(function (x) { return x.dis_id === dl.dis[0] && x.durum === 'bekliyor'; }); if (ilk) { S.yazi = ilk.id; ciz(); if (v89()) veliOku(ilk.id); }
          var db = document.getElementById('davetler'); if (db) db.scrollIntoView();
          T.mesaj([r.davet ? r.davet + ' öğrenci davet edildi.' : '', r.katildi ? r.katildi + ' öğrenci zaten istemişti, isteği kabul edildi.' : '', r.atlanan ? r.atlanan + ' öğrenci atlandı (takımda ya da daveti var).' : '', ilk ? 'Dışarıdaki öğrencinin davet yazısı aşağıda.' : ''].filter(Boolean).join(' '));
        });
      }).catch(function (x) { b.disabled = false; sorun(x); });
    }
    else if (d.a === 'excel') {
      y = Y.find(function (x) { return x.id === d.y; });
      var rows = [['Takım', 'Ad Soyad', 'Yaş', 'Doğum Tarihi', 'Okul Sınıfı', 'Şube', 'Kurum', 'Sonuç']];
      takimlar(y.id).forEach(function (x) { T.sirala(uyeler(x.id).filter(function (o) { return O[o]; }).map(function (o) { return O[o]; }).concat(disUye(x.id).map(function (o) { return D[o]; }))).forEach(function (o) {
        rows.push([x.ad, T.ad(o), o.yas == null ? '' : String(o.yas), T.tarih(o.dogum_tarihi), o.okul_sinifi ? o.okul_sinifi + '. sınıf' : '', o.dis ? 'Dışarıdan' : T.subeAd(o), o.dis ? o.okul || '' : T.kurumAd(o), x.sonuc || '']); }); });
      daExcelIndir('yarisma_' + y.ad.replace(/[^a-zA-Z0-9çğıöşüÇĞİÖŞÜ _-]+/g, '').trim().replace(/\s+/g, '_') + '.xlsx', [{ name: 'Takimlar', widths: [22, 26, 8, 18, 12, 20, 26, 20], rows: rows }]);
    }
  });
}
