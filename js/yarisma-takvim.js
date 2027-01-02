/* Yarışma takvimi (yarisma-takvimi.html, docs/MIMARI.md 6.37). Yarışma bilgisi js/yarisma-katalog.js'ten, kişinin takip
   ve gizleme seçimi ile kurduğu takım bağı veritabanından (52) gelir. 52 canlı değilse takvim yine açılır, düğmeler çıkmaz. */
function initYarismaTakvimi() {
  var T = yrTemel('Yarışma takvimi', 'yt', 'yarisma-takvimi.html'), hx = T.hx, BUGUN = yrBugun();
  var UYGUN = { evet: ['Girebiliriz', 'ok'], sart: ['Şartı var', 'bek'], malzeme: ['Malzeme gerekir', 'mlz'], teyit: ['Önce sorulmalı', ''], lise: ['Lise için', ''], kapali: ['Bize kapalı', 'red'] };
  var DURUM = { acik: 'Başvuru açık', acilacak: 'Yakında açılıyor', kapandi: 'Kayıt bitti', sezon: 'Sezon sürüyor', bekleniyor: 'Duyuru bekleniyor', belirsiz: 'Başvurusu net değil', bitti: 'Bu sezon bitti' };
  var TUR = { son: 'Son başvuru', tes: 'Teslim', bas: 'Açılış', gun: 'Yarışma günü' };
  var KAYNAK = { resmi: 'Düzenleyenin sayfasından', kismen: 'Bir kısmı doğrulandı', ikincil: 'Resmî sayfadan doğrulanamadı' };
  /* Kurum koşulu (katalogda kk): kurumumuz belediyeye bağlı; yalnız okul ya da Deneyap üzerinden girilen yarışma ilk açılışta gizlidir */
  var KURUM = { gizle: 'Okullara özel gizli', serbest: 'Yalnız: okul şartı olmayan', belirsiz: 'Yalnız: kuralda yazmayan', okul: 'Yalnız: okullara özel' };
  var UCRET = { '': 'Hepsi', ucretli: 'Ücretli', bedava: 'Ücretsiz', yok: 'Ücreti bilinmiyor' };
  function ucret(y) { return y.ucretli ? 'ucretli' : y.bedava ? 'bedava' : 'yok'; }
  function ucretR(y) { return y.ucretli ? '<span class="rozet yt-ucretli">Ücretli</span>' : y.bedava ? '<span class="rozet">Ücretsiz</span>' : ''; }
  var KIP = { yaklasan: 'Yaklaşanlar', ay: 'Ay görünümü', hepsi: 'Bütün yarışmalar', ogrenci: 'Öğrenciye göre' };
  var S = { kip: 'yaklasan', k: '', ay: BUGUN.slice(0, 7), gun: '', q: '', kademe: '', uygun: 'bizim', alan: '', durum: '', ek: '', bil: '1', uc: '', kurum: 'gizle', oq: '', osube: '', o: '' }, takip = {}, bagli = {}, veri = false, TK = [], U = [], EK = null, ogr = null, yarAd = {}; // ogr: null yükleniyor, 'yok' okunamadı, true hazır
  YR_KATALOG.forEach(function (y) { y._d = yrDurum(y, BUGUN); });
  function bul(k) { return YR_KATALOG.find(function (y) { return y.kod === k; }); }
  function adres() { var p = new URLSearchParams(location.search); S.k = bul(p.get('k')) ? p.get('k') : ''; S.kip = KIP[p.get('g')] ? p.get('g') : 'yaklasan'; S.uc = UCRET[p.get('u')] ? p.get('u') : ''; S.bil = p.get('b') === 'hepsi' ? '' : '1'; }
  adres();

  T.basla(function () {
    T.acar = daHerhangi(T.P, ['sinif_yonet', 'zumre_gor', 'yetki_yonet']);
    return Promise.all([T.sb.from('yarisma_takip').select('kod, karar').eq('kisi', T.P.id), T.sb.from('yarismalar').select('id, ad, katalog_kod').order('olusturma'),
      T.sb.from('yarisma_takimlari').select('*').order('olusturma'), T.sayfali(function () { return T.sb.from('yarisma_uyeleri').select('takim_id, ogrenci_id').order('takim_id').order('ogrenci_id'); }).catch(function () { return []; }),
      T.sb.rpc('ogt_yarisma_ek').then(function (x) { return x.error ? null : x.data; }, function () { return null; })]).then(function (r) {
      veri = !T.P._oniz && !r[0].error && !r[1].error; // rol önizlemesinde yalnız bakılır
      if (veri) { r[0].data.forEach(function (x) { takip[x.kod] = x.karar; }); r[1].data.forEach(function (x) { yarAd[x.id] = x.ad; if (x.katalog_kod) bagli[x.katalog_kod] = x.id; }); TK = r[2].error ? [] : r[2].data; U = r[3]; EK = r[4]; }
      ciz(); T.goster();
      if (T.P._oniz) { ogr = 'oniz'; ogrTazele(); return; }
      daYarismaZilGordu(T.P.id, yrYaklasan(takip));
      T.ogrenciler().then(function () { T.ogr = T.ogr.filter(T.kurumda); ogr = true; }, // yalnız sol menüdeki kurum (6.35)
        function () { ogr = 'yok'; }).then(ogrTazele);
    });
  }, true);

  /* ---------- Uygun öğrenciler: kural yrUygunMu (js/yarisma-katalog.js). Öğrenciler sayfa açıldıktan sonra gelir. */
  function ogrTazele() {
    if (ogr === true) YR_KATALOG.forEach(function (y) {
      y._u = { evet: [], belki: [], bilgi: [] };
      T.ogr.forEach(function (o) { var u = yrUygunMu(y, o, BUGUN); if (u && y._u[u.k]) y._u[u.k].push({ o: o, ad: u.ad }); });
    });
    var e = document.getElementById('yt-ogr'), y = bul(S.k);
    if (e && y) e.innerHTML = uygunlar(y); else if (!y && S.kip !== 'yaklasan' && S.kip !== 'ay') govde();
  }
  function ogrNeden() { return { oniz: 'Rol önizlemesinde öğrenci bilgisi gösterilmez.', yok: 'Öğrenci listesi okunamadı. Sayfayı yenile.' }[ogr] || 'Öğrenciler yükleniyor…'; }
  function ogrBilgi(o) {
    var t = !o.okul_sinifi && o.dogum_tarihi ? yrSinifTahmin(o.dogum_tarihi, BUGUN) : 0;
    return [o.yas == null ? 'yaşı yazılmamış' : o.yas + ' yaş', o.okul_sinifi ? o.okul_sinifi + '. sınıf' : t > 0 && t < 13 ? 'tahminen ' + t + '. sınıf' : 'sınıfı yazılmamış', T.subeAd(o), T.kurumAd(o)].filter(Boolean).join(' · ');
  }
  function sayi(y) { return y._u ? y._u.evet.length + y._u.belki.length : 0; }
  function kosul(y) {
    return y.kur.map(function (k) {
      var g = k.g ? ' (' + T.tarih(k.g) + ' günü)' : '', l = [];
      if (k.s) l.push(k.s[0] === k.s[1] ? k.s[0] + '. sınıf' : k.s[0] + '-' + k.s[1] + '. sınıf');
      if (k.y) l.push((k.y[0] < 1 ? 'en çok ' + k.y[1] : k.y[1] > 90 ? 'en az ' + k.y[0] : k.y[0] + '-' + k.y[1]) + ' yaş' + g);
      if (k.d) l.push(T.tarih(k.d[0]) + ' – ' + T.tarih(k.d[1]) + ' doğumlu');
      return (k.ad ? '<b>' + hx(k.ad) + ':</b> ' : '') + (l.join(', ') || 'yaş ve sınıf sınırı yok');
    }).join(' &nbsp;•&nbsp; ');
  }
  function kisiler(l) {
    function li(x) { return '<li><button type="button" class="tk-link" data-ogr="' + x.o.id + '">' + hx(T.ad(x.o)) + '</button><small>' + hx(ogrBilgi(x.o)) + (x.ad.length ? '<br>' + hx('Kategori: ' + x.ad.join(', ')) : '') + '</small></li>'; }
    return '<ul class="yt-ogr">' + l.slice(0, 24).map(li).join('') + '</ul>' + (l.length > 24 ? '<details class="yt-dis"><summary>Kalan ' + (l.length - 24) + ' öğrenciyi göster</summary><ul class="yt-ogr">' + l.slice(24).map(li).join('') + '</ul></details>' : '');
  }
  function uygunlar(y) {
    if (y.uygun === 'kapali') return '<p class="pbos">Bu yarışma bize kapalı.</p>';
    if (!y.kur) return '<p class="pbos">Yaş ve sınıf koşulu bulunamadı. Önce düzenleyene sor.</p>';
    var h = '<p class="yt-kosul">' + kosul(y) + '</p>' + (y.ek ? '<p class="yt-neden sart"><b>Dikkat:</b> ' + hx(y.ek) + '</p>' : '');
    if (ogr !== true) return h + '<p class="note">' + ogrNeden() + '</p>';
    var u = y._u;
    if (bitmis(y)) h += '<p class="note">Bu sezonun kaydı bitti. Liste bugünkü yaş ve sınıfa göre.</p>';
    if (!sayi(y)) h += '<p class="pbos">Koşula uyan öğrenci yok.</p>';
    if (u.evet.length) h += '<h3 class="yt-h3">Uygun <span class="rozet ok">' + u.evet.length + ' öğrenci</span></h3>' + kisiler(u.evet);
    if (u.belki.length) h += '<h3 class="yt-h3">Büyük olasılıkla uygun <span class="rozet bek">' + u.belki.length + ' öğrenci</span></h3><p class="note">Doğum tarihi ya da okul sınıfı eksik, öbür bilgiden tahmin edildi. <a href="ogrenciler.html?g=sinif">Öğrenci listesinden</a> yazınca kesinleşir.</p>' + kisiler(u.belki);
    if (u.bilgi.length) h += '<p class="note">' + u.bilgi.length + ' öğrencinin doğum tarihi de okul sınıfı da yazılmamış; onlara bakılamadı. <a href="ogrenciler.html?g=sinif">Öğrenci listesi</a></p>';
    return h + (sayi(y) ? '<button type="button" class="btn" data-a="excel">Excel indir</button>' : '');
  }
  /* Öğrenciye göre: girebileceğimiz ve kaydı bitmemiş yarışmalar */
  function ogrYar(o) { return suz().filter(function (y) { if (bitmis(y)) return false; var u = yrUygunMu(y, o, BUGUN); return u && (u.k === 'evet' || u.k === 'belki'); }); }
  function ogrCiz() {
    if (ogr !== true) return '<section class="pkart"><p class="note">' + ogrNeden() + '</p></section>';
    var o = T.ogr.find(function (x) { return x.id === S.o; });
    if (o) {
      var l = ogrYar(o);
      return '<section class="pkart"><div class="pbas"><h2>' + hx(T.ad(o)) + '</h2><span style="flex:1"></span><button type="button" class="btn" data-a="ogr-geri">← Öğrenciler</button></div><p class="note">' + hx(ogrBilgi(o)) + '</p>' +
        '<p style="margin:8px 0 0">Yaşına ve sınıfına göre girebileceği, kaydı bitmemiş yarışmalar.' + (o.okul_sinifi && o.dogum_tarihi ? '' : ' Bilgisi eksik olduğu için bir kısmı tahmin.') + '</p></section>' + (l.length ? kartlar(l, o) : bos());
    }
    var sb = {}; T.ogr.forEach(function (x) { sb[x.sube_id] = 1; });
    return '<section class="pkart"><div class="yr-suz"><label>Öğrenci ara<input type="text" data-o="oq" value="' + hx(S.oq) + '" placeholder="Ad ya da kod" autocomplete="off"></label>' +
      '<label>Şube<select data-o="osube">' + T.secenek([['', 'Hepsi']].concat(Object.keys(sb).map(function (x) { return [x, T.subeTam(x)]; }).sort(function (a, b) { return a[1].localeCompare(b[1], 'tr'); })), S.osube) + '</select></label></div></section><section class="pkart" id="yt-ol">' + ogrListe() + '</section>';
  }
  function ogrListe() {
    var l = T.ogr.filter(function (o) { return T.uyar(o, S.oq) && (!S.osube || o.sube_id === S.osube); });
    if (!l.length) return '<p class="pbos">' + (T.ogr.length ? 'Aramana uyan öğrenci yok.' : T.K.id ? hx(daKurumAd(T.K)) + ' kurumunda öğrencin yok. Başka kurumunu sol menüden seçebilirsin.' : 'Görebileceğin öğrenci yok.') + '</p>';
    return '<ul class="yt-ogr">' + l.slice(0, 100).map(function (o) { return '<li><button type="button" class="tk-link" data-ogr="' + o.id + '">' + hx(T.ad(o)) + '</button><small>' + hx(ogrBilgi(o)) + '<br><b>' + ogrYar(o).length + ' yarışma</b></small></li>'; }).join('') + '</ul>' +
      (l.length > 100 ? '<p class="note">İlk 100 öğrenci gösteriliyor; ' + (l.length - 100) + ' öğrenci daha var. Ara ya da şube seç.</p>' : '');
  }

  function duz(x) { return String(x || '').toLocaleLowerCase('tr').replace(/[ıçğöşü]/g, function (c) { return { 'ı': 'i', 'ç': 'c', 'ğ': 'g', 'ö': 'o', 'ş': 's', 'ü': 'u' }[c]; }); }
  /* Takip edilen yarışma alan ve kurum süzgecine takılmaz. d: sayı için değiştirilen süzgeç */
  function suz(d) {
    var F = d ? Object.assign({}, S, d) : S, q = duz(F.q.trim());
    return YR_KATALOG.filter(function (y) {
      var t = takip[y.kod];
      if (F.ek === 'gizli' ? t !== 'gizle' : t === 'gizle') return false;
      if (F.ek === 'takip' && t !== 'takip') return false;
      if (F.bil && !y.bil && t !== 'takip' && F.ek !== 'gizli') return false;
      if (F.uc && ucret(y) !== F.uc) return false;
      if (F.kurum === 'gizle' ? y.kk === 'okul' && t !== 'takip' && F.ek !== 'gizli' : F.kurum && (y.kk || 'belirsiz') !== F.kurum) return false;
      if (F.ek === 'yeni' && !y.yeni) return false;
      if (F.uygun === 'bizim' ? y.uygun !== 'evet' && y.uygun !== 'sart' && t !== 'takip' && !(F.kademe === 'l' && y.uygun === 'lise') : F.uygun && y.uygun !== F.uygun) return false;
      if (F.kademe && (y.kademe || '').indexOf(F.kademe) < 0) return false;
      if (F.alan && y.alan !== F.alan) return false;
      if (F.durum && y._d.k !== F.durum) return false;
      return !q || duz([y.ad, y.duzenleyen, y.alan, y.yer, y.kategori, y.kod].join(' ')).indexOf(q) >= 0;
    });
  }
  function olaylar(l) {
    var o = []; l.forEach(function (y) { (y.tarih || []).forEach(function (e) { o.push({ y: y, e: e, t: yrSon(e), bas: e.t, bit: e.b || e.t }); }); });
    return o.sort(function (a, b) { return a.t < b.t ? -1 : a.t > b.t ? 1 : a.y.ad.localeCompare(b.y.ad, 'tr'); });
  }
  function kisa(t) { return new Date(t + 'T12:00:00').toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' }); }
  function aralik(e) { return !e.b || e.b === e.t ? T.tarih(e.t) : e.t.slice(0, 7) === e.b.slice(0, 7) ? +e.t.slice(8) + '–' + T.tarih(e.b) : kisa(e.t) + ' – ' + T.tarih(e.b); }
  function kalan(t) { var n = yrGunFark(t, BUGUN); return n < 0 ? 'geçti' : n === 0 ? 'bugün' : n === 1 ? 'yarın' : n + ' gün kaldı'; }
  function bitmis(y) { return y._d.k === 'kapandi' || y._d.k === 'bitti'; }
  /* Kaydı biten yarışmada "Girebiliriz" yazmak yanıltır */
  function uygunR(y) { if (y.kk === 'okul' && y.uygun !== 'kapali') return '<span class="rozet kirmizi">Yalnız okullar</span>'; if (bitmis(y) && y.uygun !== 'kapali' && y.uygun !== 'malzeme' && y.uygun !== 'lise') return '<span class="rozet">Gelecek sezon</span>'; return '<span class="rozet ' + UYGUN[y.uygun][1] + '">' + UYGUN[y.uygun][0] + '</span>'; }
  function durumAd(y) { return DURUM[y._d.k] + (y._d.k === 'acik' && !y._d.son ? ', son gün yazmıyor' : ''); }
  function sinifR(y) { var l = [['i', 'ilkokul'], ['o', 'ortaokul'], ['l', 'lise']].filter(function (x) { return (y.kademe || '').indexOf(x[0]) >= 0; }).map(function (x) { return x[1]; }), a = l.length > 1 ? l.slice(0, -1).join(', ') + ' ve ' + l[l.length - 1] : l[0] || ''; return a && a.charAt(0).toLocaleUpperCase('tr') + a.slice(1); }

  function ciz() {
    var y = bul(S.k);
    T.kok.innerHTML = '<p id="yt-msg" class="hmsg yr-msg" role="status" hidden></p>' + (y ? detay(y) : ana());
    if (!y) govde();
  }
  function yaz() { try { history.pushState(null, '', 'yarisma-takvimi.html' + (S.k ? '?k=' + S.k : [S.kip !== 'yaklasan' && 'g=' + S.kip, S.uc && 'u=' + S.uc, !S.bil && 'b=hepsi'].filter(Boolean).join('&').replace(/^(?=.)/, '?'))); } catch (e) {} }
  window.addEventListener('popstate', function () { adres(); ciz(); });

  function ana() {
    function icinde(y) { return !S.bil || y.bil; }
    function acik(u) { return YR_KATALOG.filter(function (y) { return icinde(y) && y.kk !== 'okul' && y.uygun === u && y._d.k === 'acik' && takip[y.kod] !== 'gizle'; }).length; }
    var tk = Object.keys(takip).filter(function (k) { return takip[k] === 'takip' && bul(k); }).length;
    function kutu(n, ad, k) { return '<button type="button" class="yt-say" data-kutu="' + k + '"><b>' + n + '</b><span>' + ad + '</span></button>'; }
    var alan = {}; YR_KATALOG.forEach(function (y) { if (icinde(y)) alan[y.alan] = 1; });
    if (!alan[S.alan]) S.alan = '';
    return '<section class="pkart"><div class="pbas"><h1>Yarışma takvimi</h1><span style="flex:1"></span><a class="btn" href="takimlar.html">Takımlarımız</a></div>' +
      '<div class="yt-ozet">' + kutu(yrYaklasan(takip, 0, '', !S.bil).length, YR_UYARI_GUN + ' gün içinde son günü olan', 'yak') + kutu(acik('evet'), 'Girebiliriz, başvurusu açık', 'evet') + kutu(acik('sart'), 'Şartı var, başvurusu açık', 'sart') + (veri ? kutu(tk, 'Takip ettiğim', 'takip') : kutu(YR_KATALOG.filter(icinde).length, 'Takvimdeki yarışma', 'hepsi')) + '</div>' +
      '<p class="note">Takvim ' + T.tarih(YR_KONTROL) + ' günü güncellendi. Başvurmadan önce tarihi yarışmanın kendi sayfasından doğrula.</p></section>' +
      '<section class="pkart"><div class="yt-kip" role="group" aria-label="Görünüm">' + Object.keys(KIP).map(function (k) { return '<button type="button" class="btn' + (S.kip === k ? ' primary' : '') + '" data-kip="' + k + '" aria-pressed="' + (S.kip === k) + '">' + KIP[k] + '</button>'; }).join('') + '</div>' +
      '<div id="yt-cipler"></div><div class="yr-suz yt-suz"><label>Ara<input type="text" data-s="q" value="' + hx(S.q) + '" placeholder="Yarışma, kurum, alan" autocomplete="off"></label>' +
      sec('uygun', 'Bize uygun mu?', [['bizim', 'Evet ya da şartlı'], ['', 'Hepsi']].concat(Object.keys(UYGUN).map(function (k) { return [k, 'Yalnız: ' + UYGUN[k][0].toLocaleLowerCase('tr')]; }))) +
      sec('kurum', 'Kurumumuz girebilir mi?', Object.keys(KURUM).map(function (k) { return [k, KURUM[k]]; }).concat([['', 'Hepsi']])) +
      sec('kademe', 'Kademe', [['', 'Hepsi'], ['i', 'İlkokul'], ['o', 'Ortaokul'], ['l', 'Lise']]) +
      sec('alan', 'Dal', [['', 'Hepsi']].concat(Object.keys(alan).sort(function (a, b) { return a.localeCompare(b, 'tr'); }).map(function (a) { return [a, a]; }))) +
      sec('durum', 'Durum', [['', 'Hepsi']].concat(Object.keys(DURUM).map(function (k) { return [k, DURUM[k]]; }))) +
      sec('ek', 'Göster', [['', 'Hepsi'], ['yeni', 'Yeni eklenenler']].concat(veri ? [['takip', 'Takip ettiklerim'], ['gizli', 'Gizlediklerim']] : [])) + '</div></section><div id="yt-govde"></div>';
  }
  function sec(k, ad, l) { return '<label>' + ad + '<select data-s="' + k + '">' + T.secenek(l, S[k]) + '</select></label>'; }
  /* Alan ve ücret düğmeleri; yanındaki sayı, öbür süzgeçler dururken kaç yarışma çıkacağıdır */
  function cipler() {
    function cip(k, v, ad) { var d = {}; d[k] = v; return '<button type="button" class="btn yt-cip' + (S[k] === v ? ' primary' : '') + '" data-cip="' + k + '" data-v="' + v + '" aria-pressed="' + (S[k] === v) + '">' + ad + ' <span>' + suz(d).length + '</span></button>'; }
    var ok = S.kurum === 'gizle' ? suz({ kurum: 'okul' }).length : 0;
    document.getElementById('yt-cipler').innerHTML = '<div class="yt-cipler" role="group" aria-label="Alan"><b>Alan</b>' + cip('bil', '1', 'Yalnız bilişim') + cip('bil', '', 'Bütün alanlar') + '</div>' +
      '<div class="yt-cipler" role="group" aria-label="Ücret"><b>Ücret</b>' + Object.keys(UCRET).map(function (k) { return cip('uc', k, UCRET[k]); }).join('') + '</div>' +
      (ok ? '<p class="note yt-gizli">Yalnız okulların girebildiği ' + ok + ' yarışma gizli. <button type="button" class="tk-link" data-a="okullar">Göster</button></p>' : '');
  }
  function govde() { cipler(); var g = document.getElementById('yt-govde'), l = suz(); g.innerHTML = S.kip === 'ay' ? ayCiz(l) : S.kip === 'hepsi' ? hepsiCiz(l) : S.kip === 'ogrenci' ? ogrCiz() : yakCiz(l); }
  function bos() { return '<section class="pkart"><p class="pbos">Bu süzgece uyan yarışma yok. <button type="button" class="tk-link" data-a="sifirla">Süzgeci temizle</button></p></section>'; }

  /* ---------- Yaklaşanlar */
  function satir(o) {
    var d = new Date(o.t + 'T12:00:00'), n = yrGunFark(o.t, BUGUN), acil = o.e.tur === 'son' && n <= 7;
    return '<li><a class="yt-satir' + (acil ? ' acil' : '') + '" href="yarisma-takvimi.html?k=' + o.y.kod + '" data-git="' + o.y.kod + '">' +
      '<span class="yt-gun"><b>' + d.getDate() + '</b><small>' + d.toLocaleDateString('tr-TR', { month: 'short' }) + '</small></span>' +
      '<span class="yt-orta"><b>' + hx(o.y.ad) + '</b><small><em class="yt-tur ' + o.e.tur + '">' + hx(o.e.ad) + '</em>' + hx(o.e.n || o.e.yer || '') + '</small></span>' +
      '<span class="yt-sag"><span class="yt-rz">' + ucretR(o.y) + uygunR(o.y) + '</span><small>' + (o.bas <= BUGUN && o.bit > BUGUN && o.e.tur === 'gun' ? 'sürüyor' : kalan(o.t)) + '</small></span></a></li>';
  }
  function yakCiz(l) {
    var g = { hafta: [], iki: [], ay: [], sonra: [] }, AD = { hafta: 'Önümüzdeki 7 gün', iki: '8-14 gün sonra', ay: '15-45 gün sonra', sonra: 'Daha sonra' };
    /* Takip edilmeyen ve takım kurulmayan yarışmada, kaydı kaçmış turnuvanın günü yazılmaz */
    function kacti(o) { return !bagli[o.y.kod] && takip[o.y.kod] !== 'takip' && o.e.tur !== 'son' && (bitmis(o.y) || (o.y._d.son && o.t < o.y._d.son && !o.y._d.ac && o.e.tur === 'gun')); }
    olaylar(l).forEach(function (o) { if (kacti(o) || o.bit < BUGUN || (o.e.tur === 'bas' && o.t < BUGUN)) return; var n = yrGunFark(o.t, BUGUN); g[n <= 7 ? 'hafta' : n <= 14 ? 'iki' : n <= 45 ? 'ay' : 'sonra'].push(o); });
    var h = Object.keys(g).filter(function (k) { return g[k].length; }).map(function (k) {
      return '<section class="pkart"><h2 class="yt-b">' + AD[k] + '</h2><ul class="yt-liste">' + g[k].map(satir).join('') + '</ul></section>'; }).join('');
    var bek = l.filter(function (y) { return y._d.k === 'bekleniyor'; });
    return (h || bos()) + (bek.length ? '<section class="pkart"><h2 class="yt-b">Duyurusu beklenenler</h2><p class="note">Tarihi açıklanınca takvime girer.</p><div class="yt-bek">' + bek.map(function (y) {
      return '<a href="yarisma-takvimi.html?k=' + y.kod + '" data-git="' + y.kod + '"><b>' + hx(y.ad) + '</b>' + (y.gecen ? '<small>Geçen sezon: ' + hx(y.gecen) + '</small>' : '') + '</a>'; }).join('') + '</div></section>' : '');
  }

  /* ---------- Ay görünümü */
  function ayCiz(l) {
    var y = +S.ay.slice(0, 4), a = +S.ay.slice(5), ilk = new Date(Date.UTC(y, a - 1, 1)), bosluk = (ilk.getUTCDay() + 6) % 7, son = new Date(Date.UTC(y, a, 0)).getUTCDate(), o = olaylar(l), h = '', i;
    /* Uzun süren olay yalnız başladığı ve bittiği gün yazılır; takvim dolup taşmasın */
    function gunde(t) { return o.filter(function (x) { return x.t === t || x.bas === t || x.bit === t; }); }
    if (S.gun.slice(0, 7) !== S.ay) S.gun = '';
    ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'].forEach(function (g) { h += '<div class="tk-bas">' + g + '</div>'; });
    for (i = 0; i < Math.ceil((bosluk + son) / 7) * 7; i++) {
      var n = i - bosluk + 1; if (n < 1 || n > son) { h += '<div class="tk-gun disi" aria-hidden="true"></div>'; continue; }
      var t = S.ay + '-' + ('0' + n).slice(-2), g = gunde(t);
      h += '<button type="button" class="tk-gun' + (t === BUGUN ? ' bugun' : '') + (t === S.gun ? ' sec' : '') + '" data-gun="' + t + '" aria-label="' + kisa(t) + ', ' + (g.length ? g.length + ' olay' : 'olay yok') + '"><span class="tk-no">' + n + '</span>' +
        g.slice(0, 3).map(function (x) { return '<span class="tk-cip yt-' + x.e.tur + '">' + hx(x.y.ad) + '</span>'; }).join('') + (g.length > 3 ? '<span class="tk-fazla">+' + (g.length - 3) + '</span>' : '') + '</button>';
    }
    var liste = S.gun ? gunde(S.gun) : o.filter(function (x) { return x.bas.slice(0, 7) <= S.ay && x.bit.slice(0, 7) >= S.ay; });
    return '<section class="pkart"><div class="tk-ust"><div class="tk-nav"><button type="button" class="btn" data-ay="-1" aria-label="Önceki ay">‹</button><b class="tk-baslik">' + ilk.toLocaleDateString('tr-TR', { month: 'long', year: 'numeric', timeZone: 'UTC' }) + '</b><button type="button" class="btn" data-ay="1" aria-label="Sonraki ay">›</button></div>' +
      '<button type="button" class="btn" data-ay="0">Bugün</button><span class="tk-renk yt-renk">' + Object.keys(TUR).map(function (k) { return '<span class="tk-cip yt-' + k + '">' + TUR[k] + '</span>'; }).join('') + '</span></div><div class="tk-izgara yt-ay">' + h + '</div>' +
      '<h2 class="yt-b" id="yt-gunb">' + (S.gun ? T.tarih(S.gun) : 'Bu ayın olayları') + '</h2>' + (liste.length ? '<ul class="yt-liste">' + liste.map(satir).join('') + '</ul>' : '<p class="pbos">' + (S.gun ? 'Bu günde olay yok.' : 'Bu ayda olay yok.') + '</p>') + '</section>';
  }

  /* ---------- Bütün yarışmalar */
  function siteAd(y) { return y.hb ? 'Haber sayfası' : 'Yarışma sitesi'; }
  function kartlar(l, o) {
    var sira = { acik: 0, acilacak: 1, bekleniyor: 2, sezon: 3, belirsiz: 4, kapandi: 5, bitti: 6 };
    l = l.slice().sort(function (a, b) { return sira[a._d.k] - sira[b._d.k] || (a._d.son || '9').localeCompare(b._d.son || '9') || a.ad.localeCompare(b.ad, 'tr'); });
    return '<p class="note" style="margin:0 0 10px">' + l.length + ' yarışma</p><div class="yr-kartlar">' + l.map(function (y) {
      var u = o && yrUygunMu(y, o, BUGUN);
      return '<div class="yt-kk"><a class="yr-kart" href="yarisma-takvimi.html?k=' + y.kod + '" data-git="' + y.kod + '"><span class="yt-rz">' + uygunR(y) + ucretR(y) + (takip[y.kod] === 'takip' ? '<span class="rozet">Takipte</span>' : '') + (u && u.k === 'belki' ? '<span class="rozet bek">Tahmin</span>' : '') + '</span><b>' + hx(y.ad) + '</b>' +
        '<span>' + hx([y.alan, sinifR(y)].filter(Boolean).join(' · ')) + '</span>' + (u ? (u.ad.length ? '<span>' + hx('Kategori: ' + u.ad.join(', ')) + '</span>' : '') : y._u && y.kur && y.uygun !== 'kapali' ? '<span>' + (sayi(y) ? sayi(y) + ' öğrencimiz girebilir' : 'Uygun öğrencimiz yok') + '</span>' : '') +
        '<small>' + (y._d.ac ? kisa(y._d.ac) + ' günü açılıyor' : y._d.son ? 'Son başvuru ' + kisa(y._d.son) + ' · ' + kalan(y._d.son) : durumAd(y)) + '</small></a>' + (y.bag ? '<a class="yt-site" href="' + hx(y.bag) + '" target="_blank" rel="noopener noreferrer" aria-label="' + hx(y.ad) + ', ' + siteAd(y).toLocaleLowerCase('tr') + '">' + siteAd(y) + ' ↗</a>' : '') + '</div>';
    }).join('') + '</div>';
  }
  function hepsiCiz(l) {
    if (!l.length) return bos();
    return kartlar(l) + (S.q || S.uygun !== '' ? '' : '<details class="pkart yt-dis"><summary>Takvime alınmayanlar (' + YR_DISI.length + ')</summary><ul>' + YR_DISI.map(function (x) { return '<li><b>' + hx(x[0]) + ':</b> ' + hx(x[1]) + '</li>'; }).join('') + '</ul></details>');
  }

  /* ---------- Tek yarışma */
  var KK = { okul: 'Hayır, yalnız okullar.', serbest: 'Okul şartı yok.' };
  function detay(y) {
    var t = takip[y.kod], bil = [['Kimler katılır', y.kimler], ['Kurumumuz girebilir mi?', KK[y.kk] ? KK[y.kk] + ' ' + (y.kkn || '') : y.bil && y.uygun !== 'kapali' ? 'Kuralda açıkça yazmıyor, önce sor. ' + (y.kkn || '') : ''], ['Takım', y.takim], ['Ücret', y.ucret || 'Bulunamadı; başvurmadan önce sor'], ['Kategoriler', y.kategori], ['Nasıl ilerliyor', y.surec], ['Ödül', y.odul], ['Düzenleyen', y.duzenleyen], ['Ev sahibi', y.ev], ['Yer', [y.yer, y.kapsam].filter(Boolean).join(' · ')], ['Geçen sezon', y.gecen], ['Dikkat', y.dikkat], ['İletişim', y.ilet]].filter(function (x) { return x[1]; });
    var bag = (y.belge || []).slice(); if (y.bag && !bag.some(function (b) { return b[1] === y.bag; })) bag.unshift([siteAd(y), y.bag]);
    function mad(b, l, c) { return l && l.length ? '<div class="yt-mlz ' + (c || '') + '">' + (b ? '<b>' + hx(b) + '</b>' : '') + '<ul>' + l.map(function (x) { return '<li>' + hx(x) + '</li>'; }).join('') + '</ul></div>' : ''; }
    var mlz = (y.mlz || []).map(function (m) { return mad(m[0] || 'Getirilecekler', m[1]); }).join('') + mad('Düzenleyen veriyor', y.ver, 'ok') + mad('Yasak', y.yasak, 'red');
    return '<p><button type="button" class="btn" data-a="geri">← Takvim</button></p><section class="pkart"><div class="yt-rz">' + uygunR(y) + '<span class="rozet">' + durumAd(y) + '</span>' + ucretR(y) + (y.bil ? '<span class="rozet">Bilişim</span>' : '') + '</div><h1 class="yt-ad">' + hx(y.ad) + '</h1>' +
      '<p class="yt-neden ' + y.uygun + '"><b>' + (y.kk === 'okul' && y.uygun !== 'kapali' ? 'Kurumumuz giremez' : UYGUN[y.uygun][0]) + '.</b> ' + hx(y.neden) + '</p>' +
      (y.sor ? '<div class="yt-sor"><b>Başvurmadan önce sor</b><ul>' + y.sor.map(function (x) { return '<li>' + hx(x) + '</li>'; }).join('') + '</ul></div>' : '') +
      '<div class="ad-duzen">' + (y.bag ? '<a class="btn primary" href="' + hx(y.bag) + '" target="_blank" rel="noopener noreferrer">' + (y.hb ? 'Haber sayfasını aç' : 'Yarışmanın sayfasını aç') + '</a>' : '') +
      (veri ? (bagli[y.kod] || T.acar && y.uygun !== 'kapali' ? '<button type="button" class="btn" data-a="takimlar">' + (takimlar(y).length ? 'Takımlarımız (' + takimlar(y).length + ')' : 'Takım kur') + '</button>' : '') +
        '<button type="button" class="btn" data-karar="takip" aria-pressed="' + (t === 'takip') + '">' + (t === 'takip' ? 'Takibi bırak' : 'Takip et') + '</button><button type="button" class="btn" data-karar="gizle" aria-pressed="' + (t === 'gizle') + '">' + (t === 'gizle' ? 'Yeniden göster' : 'Gizle') + '</button>' : '') + '</div>' +
      (veri ? '<p class="note" style="margin:10px 0 0">Takip ettiğin yarışmanın bütün günleri ' + YR_UYARI_GUN + ' gün kala bildirim olur. Gizlediğin bildirilmez ve senin öğrencilerine de gösterilmez.</p>' : '') +
      (y.hb ? '<p class="note" style="margin:10px 0 0">Açılan bir yarışma sitesi bulunamadı; bağlantı haber sayfasına gider.</p>' : '') +
      (bag.length ? '<h2 class="yt-b" style="margin-top:18px">Bağlantılar</h2><ul class="yt-bag">' + bag.map(function (b) { return '<li><a href="' + hx(b[1]) + '" target="_blank" rel="noopener noreferrer">' + hx(b[0]) + '</a></li>'; }).join('') + '</ul>' : '') + '</section>' +
      takimBolum(y) + '<section class="pkart"><h2 class="yt-b">Katılabilecek öğrenciler</h2><div id="yt-ogr">' + uygunlar(y) + '</div></section>' +
      '<section class="pkart"><h2 class="yt-b">Gerekli malzemeler</h2>' + (mlz ? '<div class="yt-mlzl">' + mlz + '</div>' : y.mbil ? '' : '<p class="pbos">Malzeme listesi bulunamadı. Şartname çıkınca buraya yazılır.</p>') + (y.mbil ? '<p class="note" style="margin:10px 0 0">' + hx(y.mbil) + '</p>' : '') + '</section>' +
      '<section class="pkart"><h2 class="yt-b">Tarihler</h2>' + ((y.tarih || []).length ? '<ul class="yt-tarih">' + y.tarih.map(function (e) {
        var gec = (e.b || e.t) < BUGUN;
        return '<li' + (gec ? ' class="gec"' : '') + '><b>' + aralik(e) + '</b><span><em class="yt-tur ' + e.tur + '">' + hx(e.ad) + '</em>' + hx([e.n, e.yer].filter(Boolean).join(' · ')) + '</span><small>' + (gec ? 'geçti' : e.t <= BUGUN && e.b ? (e.tur === 'gun' ? 'sürüyor' : kalan(e.b)) : kalan(e.t)) + '</small></li>'; }).join('') + '</ul>' : '<p class="pbos">Bu sezonun tarihi açıklanmadı.</p>') + '</section>' +
      '<section class="pkart"><h2 class="yt-b">Bilgiler</h2><dl class="yt-bilgi">' + bil.map(function (x) { return '<div><dt>' + x[0] + '</dt><dd>' + hx(x[1]).replace(/[\w.+-]+@[\w.-]+\w/g, '<a href="mailto:$&">$&</a>') + '</dd></div>'; }).join('') + '</dl>' +
      '<p class="note" style="margin:12px 0 0">' + KAYNAK[y.kaynak] + '. Son kontrol: ' + T.tarih(y.kon) + '.</p></section>';
  }

  /* ---------- Takımlar (6.66): bu yarışmanın takımları, yeni takım kurma ve davet; ayrıntısı Takımlar sayfasında */
  function takimlar(y) { return bagli[y.kod] ? TK.filter(function (t) { return t.yarisma_id === bagli[y.kod]; }) : []; }
  function kisi(t) { return U.filter(function (u) { return u.takim_id === t.id; }).length + (EK ? EK.uye.filter(function (u) { return u.takim_id === t.id; }).length : 0); }
  function takimBolum(y) {
    var l = takimlar(y), b = bagli[y.kod], kur = T.acar && y.uygun !== 'kapali';
    if (!veri || !b && !kur) return '';
    var adl = {}; l.forEach(function (t) { adl[t.ad.toLocaleLowerCase('tr')] = 1; });
    var hazir = EK ? TK.filter(function (t) { return t.yarisma_id !== b && !adl[t.ad.toLocaleLowerCase('tr')] && (t.olusturan === T.P.id || daYetki(T.P, 'yetki_yonet')) && kisi(t); }).map(function (t) { return { id: t.id, ad: t.ad, alt: (yarAd[t.yarisma_id] || '') + ' · ' + kisi(t) + ' öğrenci' }; }) : [];
    var bek = EK && b ? EK.davet.filter(function (d) { return d.yarisma_id === b && d.durum === 'bekliyor'; }).length : 0;
    return '<section class="pkart" id="yt-takim"><h2 class="yt-b">Takımlarımız</h2>' + (l.length ? '<ul class="yr-uyeler yt-takimlar">' + l.map(function (t) {
      var n = kisi(t); return '<li><span><b>' + hx(t.ad) + '</b><small>' + n + (y.boy ? ' / ' + y.boy[1] : '') + ' öğrenci' + (y.boy && n < y.boy[0] ? ' · ' + (y.boy[0] - n) + ' kişi eksik' : '') + '</small></span><a class="btn" href="takimlar.html?y=' + b + '&t=' + t.id + '">Aç</a></li>'; }).join('') + '</ul>' : '<p class="note">Bu yarışmada henüz takım yok.' + (kur ? ' İstediğin kadar takımı tek seferde kurabilirsin.' : '') + '</p>') +
      (kur ? yrKurForm(T, hazir) : '') +
      '<div class="ad-duzen yt-tdg">' + (kur && EK ? '<button type="button" class="btn" data-a="davet">Öğrenci davet et</button>' : '') + (b ? '<a class="btn" href="takimlar.html?y=' + b + '">Takımları ve davetleri aç' + (bek ? ' (' + bek + ' davet bekliyor)' : '') + '</a>' : '') + '</div></section>';
  }
  /* Takvimdeki yarışmanın Yarışmalar'daki kaydı; yoksa açılır */
  function kayit(y) {
    if (bagli[y.kod]) return Promise.resolve(bagli[y.kod]);
    var g = (y.tarih || []).filter(function (x) { return x.tur === 'gun' && x.t >= BUGUN; }), son = g[g.length - 1];
    return T.sec(T.sb.from('yarismalar').insert({ ad: y.ad.slice(0, 120), duzenleyen: (y.duzenleyen || '').slice(0, 120) || null, son_basvuru: y._d.son || null, tarih: son ? son.t : null, baglanti: y.bag || null, en_az: y.boy ? y.boy[0] : null, en_cok: y.boy ? y.boy[1] : null, notlar: ('Takım: ' + (y.takim || '-') + '\n' + y.neden).slice(0, 1000), katalog_kod: y.kod }).select('id'))
      .then(function (r) { yarAd[r[0].id] = y.ad; return bagli[y.kod] = r[0].id; });
  }
  T.kok.addEventListener('submit', function (e) {
    if (!e.target.dataset.kur) return; e.preventDefault();
    var f = e.target, y = bul(S.k), k = yrKurOku(f), b = f.querySelector('button.primary');
    if (!k.adlar.length && !k.kopya.length) { T.mesaj('Takımın adını yaz.', true); f.querySelector('[name=takim]').focus(); return; }
    b.disabled = true;
    kayit(y).then(function (id) { return yrKur(T, id, k); }).then(function (r) {
      if (r.takimlar.length === 1 && !r.eklenen) { location.href = 'takimlar.html?y=' + bagli[y.kod] + '&t=' + r.takimlar[0]; return; } // tek boş takım: hemen öğrenci seçilir
      return Promise.all([T.sec(T.sb.from('yarisma_takimlari').select('*').order('olusturma')), T.sayfali(function () { return T.sb.from('yarisma_uyeleri').select('takim_id, ogrenci_id').order('takim_id').order('ogrenci_id'); }), T.sb.rpc('ogt_yarisma_ek')]).then(function (a) {
        TK = a[0]; U = a[1]; if (!a[2].error) EK = a[2].data; ciz(); document.getElementById('yt-takim').scrollIntoView(); T.mesaj(yrKurSonuc(r));
      });
    }).catch(function (h) { b.disabled = false; T.mesaj(T.hata(h), true); });
  });

  /* ---------- olaylar */
  function git(k) { S.k = k; yaz(); ciz(); window.scrollTo(0, 0); }
  T.kok.addEventListener('input', function (e) { if (e.target.dataset.s === 'q') { S.q = e.target.value; govde(); } else if (e.target.dataset.o === 'oq') { S.oq = e.target.value; document.getElementById('yt-ol').innerHTML = ogrListe(); } });
  T.kok.addEventListener('change', function (e) { var k = e.target.dataset.s; if (k && k !== 'q') { S[k] = e.target.value; govde(); } else if (e.target.dataset.o === 'osube') { S.osube = e.target.value; document.getElementById('yt-ol').innerHTML = ogrListe(); } });
  T.kok.addEventListener('click', function (e) {
    var b = e.target.closest('button, a[data-git]'); if (!b || b.disabled) return;
    var d = b.dataset, y = bul(S.k);
    if (d.git) { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); git(d.git); }
    else if (d.a === 'geri') git('');
    else if (d.ogr) { S.o = d.ogr; S.kip = 'ogrenci'; git(''); }
    else if (d.a === 'ogr-geri') { S.o = ''; govde(); }
    else if (d.a === 'excel') {
      var rows = [['Durum', 'Ad Soyad', 'Yaş', 'Doğum Tarihi', 'Okul Sınıfı', 'Kategori', 'Şube', 'Kurum']];
      ['evet', 'belki'].forEach(function (k) { y._u[k].forEach(function (x) { rows.push([k === 'evet' ? 'Uygun' : 'Tahminle uygun', T.ad(x.o), x.o.yas == null ? '' : String(x.o.yas), T.tarih(x.o.dogum_tarihi), x.o.okul_sinifi ? x.o.okul_sinifi + '. sınıf' : '', x.ad.join(', '), T.subeAd(x.o), T.kurumAd(x.o)]); }); });
      daExcelIndir('uygun_ogrenciler_' + y.kod + '.xlsx', [{ name: 'Ogrenciler', widths: [16, 26, 8, 18, 12, 24, 20, 26], rows: rows }]);
    }
    else if (d.kip) { S.kip = d.kip; S.o = ''; yaz(); ciz(); T.kok.querySelector('[data-kip=' + d.kip + ']').focus(); }
    else if (d.a === 'sifirla') { sifir(''); S.bil = '1'; yaz(); ciz(); }
    else if (d.cip) { S[d.cip] = d.v; yaz(); if (d.cip === 'bil') ciz(); else govde(); T.kok.querySelector('[data-cip="' + d.cip + '"][data-v="' + d.v + '"]').focus(); }
    else if (d.a === 'okullar') { S.kurum = 'okul'; S.kip = 'hepsi'; yaz(); ciz(); T.kok.querySelector('[data-s="kurum"]').focus(); }
    else if (d.kutu) { sifir(d.kutu === 'hepsi' ? '' : 'bizim'); S.kip = d.kutu === 'yak' ? 'yaklasan' : 'hepsi'; if (UYGUN[d.kutu]) { S.uygun = d.kutu; S.durum = 'acik'; } if (d.kutu === 'takip') { S.uygun = ''; S.ek = 'takip'; } yaz(); ciz(); }
    else if (d.ay) {
      if (d.ay === '0') { S.ay = BUGUN.slice(0, 7); S.gun = BUGUN; } else { var n = new Date(Date.UTC(+S.ay.slice(0, 4), +S.ay.slice(5) - 1 + +d.ay, 1)); S.ay = n.toISOString().slice(0, 7); S.gun = ''; }
      govde(); T.kok.querySelector('[data-ay="' + d.ay + '"]').focus();
    }
    else if (d.gun) { S.gun = S.gun === d.gun ? '' : d.gun; govde(); var x = T.kok.querySelector('[data-gun="' + d.gun + '"]'); x.focus({ preventScroll: true }); document.getElementById('yt-gunb').scrollIntoView({ block: 'nearest' }); }
    else if (d.karar) {
      b.disabled = true; var sil = takip[y.kod] === d.karar, q = T.sb.from('yarisma_takip');
      T.sec(sil ? q.delete().eq('kisi', T.P.id).eq('kod', y.kod).select('kod') : q.upsert({ kisi: T.P.id, kod: y.kod, karar: d.karar }, { onConflict: 'kisi,kod' }).select('kod')).then(function () {
        if (sil) delete takip[y.kod]; else takip[y.kod] = d.karar;
        daYarismaZilGordu(T.P.id, yrYaklasan(takip));
        ciz(); T.mesaj(sil ? 'Kaldırıldı.' : d.karar === 'takip' ? 'Takibe alındı.' : 'Gizlendi.');
      }).catch(function (h) { b.disabled = false; T.mesaj(T.hata(h), true); });
    }
    else if (d.a === 'takimlar') document.getElementById('yt-takim').scrollIntoView({ behavior: 'smooth' });
    else if (d.kurEk) yrKurEk(b);
    else if (d.a === 'davet') {
      b.disabled = true;
      kayit(y).then(function (id) { location.href = 'takimlar.html?y=' + id + '&t=davet'; }).catch(function (h) { b.disabled = false; T.mesaj(T.hata(h), true); });
    }
  });
  function sifir(u) { S.q = S.kademe = S.alan = S.durum = S.ek = S.uc = ''; S.kurum = 'gizle'; S.uygun = u; }
}
