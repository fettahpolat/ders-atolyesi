/* Yarışma takvimi (yarisma-takvimi.html, docs/MIMARI.md 6.37). Yarışma bilgisi js/yarisma-katalog.js'ten, kişinin takip
   ve gizleme seçimi ile kurduğu takım bağı veritabanından (52) gelir. 52 canlı değilse takvim yine açılır, düğmeler çıkmaz. */
function initYarismaTakvimi() {
  var T = yrTemel('Yarışma takvimi', 'yt', 'yarisma-takvimi.html'), hx = T.hx, BUGUN = yrBugun();
  var UYGUN = { evet: ['Girebiliriz', 'ok'], sart: ['Şartı var', 'bek'], malzeme: ['Malzeme gerekir', 'mlz'], teyit: ['Önce sorulmalı', ''], kapali: ['Bize kapalı', 'red'] };
  var DURUM = { acik: 'Başvuru açık', acilacak: 'Yakında açılıyor', kapandi: 'Kayıt bitti', sezon: 'Sezon sürüyor', bekleniyor: 'Duyuru bekleniyor', belirsiz: 'Başvurusu net değil', bitti: 'Bu sezon bitti' };
  var TUR = { son: 'Son başvuru', tes: 'Teslim', bas: 'Açılış', gun: 'Yarışma günü' };
  var KAYNAK = { resmi: 'Düzenleyenin sayfasından', kismen: 'Bir kısmı doğrulandı', ikincil: 'Resmî sayfadan doğrulanamadı' };
  var KIP = { yaklasan: 'Yaklaşanlar', ay: 'Ay görünümü', hepsi: 'Bütün yarışmalar' };
  var S = { kip: 'yaklasan', k: '', ay: BUGUN.slice(0, 7), gun: '', q: '', kademe: '', uygun: 'bizim', alan: '', durum: '', ek: '' }, takip = {}, bagli = {}, veri = false;
  YR_KATALOG.forEach(function (y) { y._d = yrDurum(y, BUGUN); });
  function bul(k) { return YR_KATALOG.find(function (y) { return y.kod === k; }); }
  function adres() { var p = new URLSearchParams(location.search); S.k = bul(p.get('k')) ? p.get('k') : ''; S.kip = KIP[p.get('g')] ? p.get('g') : 'yaklasan'; }
  adres();

  T.basla(function () {
    T.acar = daHerhangi(T.P, ['sinif_yonet', 'zumre_gor', 'yetki_yonet']);
    return Promise.all([T.sb.from('yarisma_takip').select('kod, karar').eq('kisi', T.P.id), T.sb.from('yarismalar').select('id, katalog_kod')]).then(function (r) {
      veri = !T.P._oniz && !r[0].error && !r[1].error; // rol önizlemesinde yalnız bakılır
      if (veri) { r[0].data.forEach(function (x) { takip[x.kod] = x.karar; }); r[1].data.forEach(function (x) { if (x.katalog_kod) bagli[x.katalog_kod] = x.id; }); }
      ciz(); T.goster();
      if (!T.P._oniz) daYarismaZilGordu(T.P.id, yrYaklasan(takip));
    });
  }, true);

  function duz(x) { return String(x || '').toLocaleLowerCase('tr').replace(/[ıçğöşü]/g, function (c) { return { 'ı': 'i', 'ç': 'c', 'ğ': 'g', 'ö': 'o', 'ş': 's', 'ü': 'u' }[c]; }); }
  function suz() {
    var q = duz(S.q.trim());
    return YR_KATALOG.filter(function (y) {
      var t = takip[y.kod];
      if (S.ek === 'gizli' ? t !== 'gizle' : t === 'gizle') return false;
      if (S.ek === 'takip' && t !== 'takip') return false;
      if (S.ek === 'bedava' && !y.bedava) return false;
      if (S.ek === 'yeni' && !y.yeni) return false;
      if (S.uygun === 'bizim' ? y.uygun !== 'evet' && y.uygun !== 'sart' && t !== 'takip' : S.uygun && y.uygun !== S.uygun) return false;
      if (S.kademe && (y.kademe || '').indexOf(S.kademe) < 0) return false;
      if (S.alan && y.alan !== S.alan) return false;
      if (S.durum && y._d.k !== S.durum) return false;
      return !q || duz([y.ad, y.duzenleyen, y.alan, y.yer, y.kategori].join(' ')).indexOf(q) >= 0;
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
  function uygunR(y) { if (bitmis(y) && y.uygun !== 'kapali' && y.uygun !== 'malzeme') return '<span class="rozet">Gelecek sezon</span>'; return '<span class="rozet ' + UYGUN[y.uygun][1] + '">' + UYGUN[y.uygun][0] + '</span>'; }
  function durumAd(y) { return DURUM[y._d.k] + (y._d.k === 'acik' && !y._d.son ? ', son gün yazmıyor' : ''); }
  function sinifR(y) { return { io: 'İlkokul ve ortaokul', i: 'İlkokul', o: 'Ortaokul' }[y.kademe] || ''; }

  function ciz() {
    var y = bul(S.k);
    T.kok.innerHTML = '<p id="yt-msg" class="hmsg yr-msg" role="status" hidden></p>' + (y ? detay(y) : ana());
    if (!y) govde();
  }
  function yaz() { try { history.pushState(null, '', 'yarisma-takvimi.html' + (S.k ? '?k=' + S.k : S.kip !== 'yaklasan' ? '?g=' + S.kip : '')); } catch (e) {} }
  window.addEventListener('popstate', function () { adres(); ciz(); });

  function ana() {
    function acik(u) { return YR_KATALOG.filter(function (y) { return y.uygun === u && y._d.k === 'acik' && takip[y.kod] !== 'gizle'; }).length; }
    var tk = Object.keys(takip).filter(function (k) { return takip[k] === 'takip' && bul(k); }).length;
    function kutu(n, ad, k) { return '<button type="button" class="yt-say" data-kutu="' + k + '"><b>' + n + '</b><span>' + ad + '</span></button>'; }
    var alan = {}; YR_KATALOG.forEach(function (y) { alan[y.alan] = 1; });
    return '<section class="pkart"><div class="pbas"><h1>Yarışma takvimi</h1><span style="flex:1"></span><a class="btn" href="yarismalar.html">Takımlarımız</a></div>' +
      '<div class="yt-ozet">' + kutu(yrYaklasan(takip).length, YR_UYARI_GUN + ' gün içinde son günü olan', 'yak') + kutu(acik('evet'), 'Girebiliriz, başvurusu açık', 'evet') + kutu(acik('sart'), 'Şartı var, başvurusu açık', 'sart') + (veri ? kutu(tk, 'Takip ettiğim', 'takip') : kutu(YR_KATALOG.length, 'Takvimdeki yarışma', 'hepsi')) + '</div>' +
      '<p class="note">Takvim ' + T.tarih(YR_KONTROL) + ' günü güncellendi. Başvurmadan önce tarihi yarışmanın kendi sayfasından doğrula.</p></section>' +
      '<section class="pkart"><div class="yt-kip" role="group" aria-label="Görünüm">' + Object.keys(KIP).map(function (k) { return '<button type="button" class="btn' + (S.kip === k ? ' primary' : '') + '" data-kip="' + k + '" aria-pressed="' + (S.kip === k) + '">' + KIP[k] + '</button>'; }).join('') + '</div>' +
      '<div class="yr-suz yt-suz"><label>Ara<input type="text" data-s="q" value="' + hx(S.q) + '" placeholder="Yarışma, kurum, alan" autocomplete="off"></label>' +
      sec('uygun', 'Bize uygun mu?', [['bizim', 'Evet ya da şartlı'], ['', 'Hepsi']].concat(Object.keys(UYGUN).map(function (k) { return [k, 'Yalnız: ' + UYGUN[k][0].toLocaleLowerCase('tr')]; }))) +
      sec('kademe', 'Kademe', [['', 'Hepsi'], ['i', 'İlkokul'], ['o', 'Ortaokul']]) +
      sec('alan', 'Alan', [['', 'Hepsi']].concat(Object.keys(alan).sort(function (a, b) { return a.localeCompare(b, 'tr'); }).map(function (a) { return [a, a]; }))) +
      sec('durum', 'Durum', [['', 'Hepsi']].concat(Object.keys(DURUM).map(function (k) { return [k, DURUM[k]]; }))) +
      sec('ek', 'Göster', [['', 'Hepsi'], ['bedava', 'Ücretsiz olanlar'], ['yeni', 'Yeni eklenenler']].concat(veri ? [['takip', 'Takip ettiklerim'], ['gizli', 'Gizlediklerim']] : [])) + '</div></section><div id="yt-govde"></div>';
  }
  function sec(k, ad, l) { return '<label>' + ad + '<select data-s="' + k + '">' + T.secenek(l, S[k]) + '</select></label>'; }
  function govde() { var g = document.getElementById('yt-govde'), l = suz(); g.innerHTML = S.kip === 'ay' ? ayCiz(l) : S.kip === 'hepsi' ? hepsiCiz(l) : yakCiz(l); }
  function bos() { return '<section class="pkart"><p class="pbos">Bu süzgece uyan yarışma yok. <button type="button" class="tk-link" data-a="sifirla">Süzgeci temizle</button></p></section>'; }

  /* ---------- Yaklaşanlar */
  function satir(o) {
    var d = new Date(o.t + 'T12:00:00'), n = yrGunFark(o.t, BUGUN), acil = o.e.tur === 'son' && n <= 7;
    return '<li><a class="yt-satir' + (acil ? ' acil' : '') + '" href="yarisma-takvimi.html?k=' + o.y.kod + '" data-git="' + o.y.kod + '">' +
      '<span class="yt-gun"><b>' + d.getDate() + '</b><small>' + d.toLocaleDateString('tr-TR', { month: 'short' }) + '</small></span>' +
      '<span class="yt-orta"><b>' + hx(o.y.ad) + '</b><small><em class="yt-tur ' + o.e.tur + '">' + hx(o.e.ad) + '</em>' + hx(o.e.n || o.e.yer || '') + '</small></span>' +
      '<span class="yt-sag">' + uygunR(o.y) + '<small>' + (o.bas <= BUGUN && o.bit > BUGUN && o.e.tur === 'gun' ? 'sürüyor' : kalan(o.t)) + '</small></span></a></li>';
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
  function hepsiCiz(l) {
    if (!l.length) return bos();
    var sira = { acik: 0, acilacak: 1, bekleniyor: 2, sezon: 3, belirsiz: 4, kapandi: 5, bitti: 6 };
    l = l.slice().sort(function (a, b) { return sira[a._d.k] - sira[b._d.k] || (a._d.son || '9').localeCompare(b._d.son || '9') || a.ad.localeCompare(b.ad, 'tr'); });
    return '<p class="note" style="margin:0 0 10px">' + l.length + ' yarışma</p><div class="yr-kartlar">' + l.map(function (y) {
      return '<a class="yr-kart" href="yarisma-takvimi.html?k=' + y.kod + '" data-git="' + y.kod + '"><span class="yt-rz">' + uygunR(y) + (y.bedava ? '<span class="rozet">Ücretsiz</span>' : '') + (takip[y.kod] === 'takip' ? '<span class="rozet">Takipte</span>' : '') + '</span><b>' + hx(y.ad) + '</b>' +
        '<span>' + hx([y.alan, sinifR(y)].filter(Boolean).join(' · ')) + '</span><small>' + (y._d.ac ? kisa(y._d.ac) + ' günü açılıyor' : y._d.son ? 'Son başvuru ' + kisa(y._d.son) + ' · ' + kalan(y._d.son) : durumAd(y)) + '</small></a>';
    }).join('') + '</div>' + (S.q || S.uygun !== '' ? '' : '<details class="pkart yt-dis"><summary>Takvime alınmayanlar (' + YR_DISI.length + ')</summary><ul>' + YR_DISI.map(function (x) { return '<li><b>' + hx(x[0]) + ':</b> ' + hx(x[1]) + '</li>'; }).join('') + '</ul></details>');
  }

  /* ---------- Tek yarışma */
  function detay(y) {
    var t = takip[y.kod], bil = [['Kimler katılır', y.kimler], ['Takım', y.takim], ['Ücret', y.ucret || 'Bulunamadı; başvurmadan önce sor'], ['Malzeme', y.malzeme], ['Kategoriler', y.kategori], ['Nasıl ilerliyor', y.surec], ['Ödül', y.odul], ['Düzenleyen', y.duzenleyen], ['Ev sahibi', y.ev], ['Yer', [y.yer, y.kapsam].filter(Boolean).join(' · ')], ['Geçen sezon', y.gecen], ['Dikkat', y.dikkat], ['İletişim', y.ilet]].filter(function (x) { return x[1]; });
    var bag = (y.belge || []).slice(); if (y.bag && !bag.some(function (b) { return b[1] === y.bag; })) bag.unshift(['Yarışma sayfası', y.bag]);
    return '<p><button type="button" class="btn" data-a="geri">← Takvim</button></p><section class="pkart"><div class="yt-rz">' + uygunR(y) + '<span class="rozet">' + durumAd(y) + '</span>' + (y.bedava ? '<span class="rozet">Ücretsiz</span>' : '') + '</div><h1 class="yt-ad">' + hx(y.ad) + '</h1>' +
      '<p class="yt-neden ' + y.uygun + '"><b>' + UYGUN[y.uygun][0] + '.</b> ' + hx(y.neden) + '</p>' +
      (y.sor ? '<div class="yt-sor"><b>Başvurmadan önce sor</b><ul>' + y.sor.map(function (x) { return '<li>' + hx(x) + '</li>'; }).join('') + '</ul></div>' : '') +
      '<div class="ad-duzen">' + (y.bag ? '<a class="btn primary" href="' + hx(y.bag) + '" target="_blank" rel="noopener noreferrer">Yarışmanın sayfasını aç</a>' : '') +
      (veri ? (bagli[y.kod] ? '<a class="btn" href="yarismalar.html?y=' + bagli[y.kod] + '">Takımlarımızı aç</a>' : T.acar && y.uygun !== 'kapali' ? '<button type="button" class="btn" data-a="takim">Takım kur</button>' : '') +
        '<button type="button" class="btn" data-karar="takip" aria-pressed="' + (t === 'takip') + '">' + (t === 'takip' ? 'Takibi bırak' : 'Takip et') + '</button><button type="button" class="btn" data-karar="gizle" aria-pressed="' + (t === 'gizle') + '">' + (t === 'gizle' ? 'Yeniden göster' : 'Gizle') + '</button>' : '') + '</div>' +
      (veri ? '<p class="note" style="margin:10px 0 0">Takip ettiğin yarışmanın bütün günleri ' + YR_UYARI_GUN + ' gün kala bildirim olur. Gizlediğin bildirilmez.</p>' : '') + '</section>' +
      '<section class="pkart"><h2 class="yt-b">Tarihler</h2>' + ((y.tarih || []).length ? '<ul class="yt-tarih">' + y.tarih.map(function (e) {
        var gec = (e.b || e.t) < BUGUN;
        return '<li' + (gec ? ' class="gec"' : '') + '><b>' + aralik(e) + '</b><span><em class="yt-tur ' + e.tur + '">' + hx(e.ad) + '</em>' + hx([e.n, e.yer].filter(Boolean).join(' · ')) + '</span><small>' + (gec ? 'geçti' : e.t <= BUGUN && e.b ? (e.tur === 'gun' ? 'sürüyor' : kalan(e.b)) : kalan(e.t)) + '</small></li>'; }).join('') + '</ul>' : '<p class="pbos">Bu sezonun tarihi açıklanmadı.</p>') + '</section>' +
      '<section class="pkart"><h2 class="yt-b">Bilgiler</h2><dl class="yt-bilgi">' + bil.map(function (x) { return '<div><dt>' + x[0] + '</dt><dd>' + hx(x[1]).replace(/[\w.+-]+@[\w.-]+\w/g, '<a href="mailto:$&">$&</a>') + '</dd></div>'; }).join('') + '</dl>' +
      (bag.length ? '<h2 class="yt-b" style="margin-top:20px">Kaynaklar</h2><ul class="yt-bag">' + bag.map(function (b) { return '<li><a href="' + hx(b[1]) + '" target="_blank" rel="noopener noreferrer">' + hx(b[0]) + '</a></li>'; }).join('') + '</ul>' : '') +
      '<p class="note" style="margin:12px 0 0">' + KAYNAK[y.kaynak] + '. Son kontrol: ' + T.tarih(y.kon) + '.</p></section>';
  }

  /* ---------- olaylar */
  function git(k) { S.k = k; yaz(); ciz(); window.scrollTo(0, 0); }
  T.kok.addEventListener('input', function (e) { if (e.target.dataset.s === 'q') { S.q = e.target.value; govde(); } });
  T.kok.addEventListener('change', function (e) { var k = e.target.dataset.s; if (k && k !== 'q') { S[k] = e.target.value; govde(); } });
  T.kok.addEventListener('click', function (e) {
    var b = e.target.closest('button, a[data-git]'); if (!b || b.disabled) return;
    var d = b.dataset, y = bul(S.k);
    if (d.git) { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); git(d.git); }
    else if (d.a === 'geri') git('');
    else if (d.kip) { S.kip = d.kip; yaz(); ciz(); T.kok.querySelector('[data-kip=' + d.kip + ']').focus(); }
    else if (d.a === 'sifirla') { sifir(''); ciz(); }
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
    else if (d.a === 'takim') {
      b.disabled = true; var g = (y.tarih || []).filter(function (x) { return x.tur === 'gun' && x.t >= BUGUN; }), son = g[g.length - 1];
      T.sec(T.sb.from('yarismalar').insert({ ad: y.ad.slice(0, 120), duzenleyen: (y.duzenleyen || '').slice(0, 120) || null, son_basvuru: y._d.son || null, tarih: son ? son.t : null, baglanti: y.bag || null, en_az: y.boy ? y.boy[0] : null, en_cok: y.boy ? y.boy[1] : null, notlar: ('Takım: ' + (y.takim || '-') + '\n' + y.neden).slice(0, 1000), katalog_kod: y.kod }).select('id')).then(function (r) {
        location.href = 'yarismalar.html?y=' + r[0].id;
      }).catch(function (h) { b.disabled = false; T.mesaj(T.hata(h), true); });
    }
  });
  function sifir(u) { S.q = S.kademe = S.alan = S.durum = S.ek = ''; S.uygun = u; }
}
