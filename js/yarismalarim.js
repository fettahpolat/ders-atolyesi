/* Ders Atölyesi · Öğrencinin yarışmaları (yarismalarim.html, SQL 61, docs/MIMARI.md 6.52)
   Yaşına ve okul sınıfına uyan, kaydı bitmemiş yarışmalar; her birinin çocuk diliyle anlatımı (js/yarisma-cocuk.js), hazır
   cevaplar ve katılma isteği. Uygunluk js/yarisma-katalog.js yrUygunMu ile burada hesaplanır; kaydı öğretmen yapar.
   ycUygunlar portfolyodaki kartta da kullanılır (js/ogrenci.js). */
function ycUygunlar(B, sinif, bugun) {
  var g = bugun || yrBugun(), o = { dogum_tarihi: B.dogum_tarihi, okul_sinifi: B.okul_sinifi || sinif || null };
  return YR_KATALOG.filter(function (y) {
    if (y.uygun !== 'evet' && y.uygun !== 'sart' && y.uygun !== 'lise') return false; // lise olanı sınıf kuralı yalnız lise öğrencisine düşürür
    if ((B.secim || {})[y.kod] === 'gizle') return false;
    y._d = yrDurum(y, g); y._u = yrUygunMu(y, o, g);
    return ['acik', 'acilacak', 'bekleniyor', 'belirsiz'].indexOf(y._d.k) >= 0 && y._u && (y._u.k === 'evet' || y._u.k === 'belki');
  }).sort(function (a, b) {
    function s(y) { return y._d.k === 'acik' ? 0 : y._d.k === 'acilacak' ? 1 : 2; }
    return s(a) - s(b) || (a._d.son || '9').localeCompare(b._d.son || '9') || a.ad.localeCompare(b.ad, 'tr');
  });
}
/* Daha önce görülen yarışmalar (bu bilgisayarda, öğrenciye göre): yenisine "Yeni" yazılır */
function ycGorulen(kim, yaz) {
  var a = 'da_yr_gorulen', z = {}; try { z = JSON.parse(localStorage.getItem(a) || '{}') || {}; } catch (e) {}
  if (yaz) { z[kim] = yaz; try { localStorage.setItem(a, JSON.stringify(z)); } catch (e) {} }
  return z[kim] || null;
}

function initYarismalarim() {
  var kok = document.getElementById('yc'), yuk = document.getElementById('yc-yuk'), hx = daHx, BUGUN = yrBugun();
  var gor = daGorunum(), tok = '', kim = '', sb, B, L = [], GORULEN = null, msjAcik = true;
  var S = { k: '', alan: '', hepsi: false, sinif: 0, hata: '', not: '', gonder: false, sorNot: '', f: { neden: '', kiminle: '', aile: false, okudum: false } };
  var ISTEK = { bekliyor: ['Öğretmenin bakacak', 'bek'], onay: ['Kabul edildi', 'ok'], olmaz: ['Bu sefer olmadı', ''] };
  var IPUCU = ['Bu konuyu seviyorum', 'Yeni bir şey öğrenmek istiyorum', 'Arkadaşlarımla takım olmak istiyorum', 'Daha önce benzer bir proje yaptım'];

  function goster(h) { kok.innerHTML = h; yuk.hidden = true; kok.hidden = false; }
  function bilgi(b, t, dg) { goster('<section class="pkart"><h1>' + hx(b) + '</h1><p class="note">' + hx(t) + '</p>' + (dg ? '<div class="ad-duzen">' + dg + '</div>' : '') + '</section>'); }
  function tarih(t, yil) { return new Date(t + 'T12:00:00').toLocaleDateString('tr-TR', yil ? { day: 'numeric', month: 'long', year: 'numeric' } : { day: 'numeric', month: 'long' }); }
  function bul(k) { return YR_KATALOG.find(function (y) { return y.kod === k; }); }
  function istek(k) { return B.istekler.find(function (i) { return i.kod === k; }); }
  /* Davetler (72, 6.66): takıma girmişse "Takımdasın" yazar, davet ayrıca sorulmaz */
  function davetler() { return (B.davetler || []).filter(function (d) { return !d.takimda; }); }
  function davet(k) { return k && davetler().find(function (d) { return d.kod === k; }); }
  function davetKutu(d) {
    var bil = [d.takim ? 'Takım: ' + d.takim : '', d.son_basvuru ? 'Son başvuru ' + tarih(d.son_basvuru, true) : '', d.tarih ? 'Yarışma günü ' + tarih(d.tarih, true) : ''].filter(Boolean).join(' · ');
    var h = '<div class="yc-davet ' + d.durum + '"><b>' + hx(d.yarisma) + '</b>' + (bil ? '<small>' + hx(bil) + '</small>' : '') + (d.not ? '<p>“' + hx(d.not) + '”</p>' : '');
    if (d.durum === 'kabul') h += '<p><b>Daveti kabul ettin.</b> Takımını öğretmenin yazacak.</p>';
    else if (d.durum === 'red') h += '<p><b>Bu sefer katılmayacağını söyledin.</b> Fikrin değişirse öğretmenine söyle.</p>';
    else if (!gor) h += '<label class="yc-sec"><input type="checkbox" data-daile="' + d.id + '">Aileme söyledim. (Daha söylemediysen boş bırak.)</label>';
    return h + '<div class="ad-duzen">' + (d.durum === 'bekliyor' && !gor ? '<button type="button" class="btn primary" data-dyanit="1" data-id="' + d.id + '">Katılmak istiyorum</button><button type="button" class="btn" data-dyanit="0" data-id="' + d.id + '">Bu sefer katılmayacağım</button>' : '') +
      (d.kod && bul(d.kod) && S.k !== d.kod ? '<a class="btn" href="yarismalarim.html?k=' + d.kod + '" data-git="' + d.kod + '">Yarışmayı incele</a>' : !d.kod && /^https?:\/\//i.test(d.baglanti || '') ? '<a class="btn" href="' + hx(d.baglanti) + '" target="_blank" rel="noopener noreferrer">Yarışmanın sitesi ↗</a>' : '') + '</div></div>';
  }
  function davetBolum(l) { return l.length ? '<section class="pkart yc-davetler" id="yc-davet"><h2>' + (l.some(function (d) { return d.durum === 'bekliyor'; }) ? 'Öğretmenin seni davet etti' : 'Davetlerin') + '</h2>' + l.map(davetKutu).join('') + '</section>' : ''; }
  function takimi(k) { return B.takimlar.find(function (t) { return t.kod === k; }); }
  function hataYaz(e) {
    var m = (e && e.message) || String(e || '');
    if (/PGRST202|could not find|does not exist|schema cache/i.test(((e && e.code) || '') + m)) return 'Yarışmalar sayfası henüz açılmadı.';
    return /fetch|network/i.test(m) ? 'Bağlantı kurulamadı. İnternetini kontrol edip yeniden dene.' : m;
  }
  function adres() { var k = new URLSearchParams(location.search).get('k'); S.k = bul(k) ? k : ''; }

  if (!daAcik()) { yuk.textContent = 'Giriş sistemi bu kopyada kapalı.'; return; }
  try { tok = localStorage.getItem('da_ogr_token') || ''; } catch (e) {}
  if (!gor && !tok) { bilgi('Yarışmalar', 'Sana uygun yarışmaları görmek için sınıf kodun ve PIN’inle giriş yap.', '<a class="btn primary" href="portfolyo.html">Öğrenci girişi</a> <a class="btn" href="yarisma-takvimi.html">Öğretmenim</a>'); return; }
  try { kim = gor ? gor.id : (JSON.parse(localStorage.getItem('da_ogr_ozet') || '{}').ad || '') + '|' + (JSON.parse(localStorage.getItem('da_ogr_ozet') || '{}').sube || ''); } catch (e) {}
  if (!gor) try { var ks = JSON.parse(localStorage.getItem('da_yr_sinif') || '{}'); if (ks.kim === kim) S.sinif = +ks.sinif || 0; } catch (e) {}
  daSupa().then(function (s) {
    sb = s;
    return Promise.all([gor ? sb.rpc('ogt_ogrenci_yarismalar', { p_ogrenci_id: gor.id }) : sb.rpc('ogr_yarismalarim', { p_token: tok }), daModuller(sb)]);
  }).then(function (a) {
    if (a[0].error) throw a[0].error;
    if (!a[0].data) { bilgi('Yarışmalar', 'Yarışmalar şu an kapalı. Öğretmenin açınca burada göreceksin.', '<a class="btn" href="portfolyo.html">Portfolyom</a>'); return; }
    B = a[0].data; msjAcik = daModulAcik(a[1], 'mesaj');
    GORULEN = gor ? null : ycGorulen(kim);
    adres(); hesapla(); if (L.length && !gor) ycGorulen(kim, L.map(function (y) { return y.kod; }));
    ciz();
  }).catch(function (e) { bilgi('Yarışmalar', hataYaz(e), '<a class="btn" href="portfolyo.html">Portfolyom</a>'); });

  function eksik() { return !B.dogum_tarihi && !B.okul_sinifi; }
  function hesapla() { L = ycUygunlar(B, S.sinif, BUGUN); }
  function yeniMi(y) { return !!GORULEN && GORULEN.indexOf(y.kod) < 0; }
  function sonGun(y) {
    var d = y._d; if (!d) d = y._d = yrDurum(y, BUGUN);
    if (d.k === 'acilacak') return d.ac ? tarih(d.ac) + ' günü açılıyor' : 'Yakında açılıyor';
    if (d.k === 'bekleniyor') return 'Tarihi henüz açıklanmadı';
    if (d.k === 'acik' && d.son) { var n = yrGunFark(d.son, BUGUN); return 'Son gün ' + tarih(d.son) + (n === 0 ? ' · bugün' : n === 1 ? ' · yarın' : ' · ' + n + ' gün kaldı'); }
    return d.k === 'acik' ? 'Başvurusu açık' : d.k === 'kapandi' || d.k === 'bitti' ? 'Bu sezon bitti' : 'Tarihini öğretmenin soracak';
  }
  function acil(y) { return y._d.k === 'acik' && y._d.son && yrGunFark(y._d.son, BUGUN) <= 7; }
  function sen() {
    var l = [], sn = B.okul_sinifi || S.sinif, t = !sn && B.dogum_tarihi ? yrSinifTahmin(B.dogum_tarihi, BUGUN) : 0;
    if (B.dogum_tarihi) l.push(yrGundeYas(B.dogum_tarihi, BUGUN) + ' yaş');
    if (sn) l.push(sn + '. sınıf'); else if (t > 0 && t < 13) l.push('yaklaşık ' + t + '. sınıf');
    return l.join(', ');
  }
  function rozetler(y) {
    var i = istek(y.kod), t = takimi(y.kod);
    return '<span class="yt-rz">' + (t ? '<span class="rozet ok">Takımdasın</span>' : davet(y.kod) && davet(y.kod).durum === 'bekliyor' ? '<span class="rozet yc-yeni">Davetlisin</span>' : i ? '<span class="rozet ' + ISTEK[i.durum][1] + '">' + ISTEK[i.durum][0] + '</span>' : '') +
      (yeniMi(y) ? '<span class="rozet yc-yeni">Yeni</span>' : '') + ((B.secim || {})[y.kod] === 'takip' ? '<span class="rozet">Öğretmenin takip ediyor</span>' : '') + (y.bedava ? '<span class="rozet">Ücretsiz</span>' : '') + '</span>';
  }
  function kutu(b, ic, c) { return ic ? '<section class="pkart ' + (c || '') + '"><h2>' + b + '</h2>' + ic + '</section>' : ''; }

  function ciz() {
    var y = S.k && bul(S.k); // öğretmenin gizlediği ya da öğrenciye uymayan yarışma bağlantıyla da açılmaz
    if (y && L.indexOf(y) < 0 && !istek(S.k) && !takimi(S.k) && !davet(S.k)) { S.k = ''; y = null; }
    goster(y ? detay(y) : liste());
    document.title = (y ? yrKisaAd(y) : 'Yarışmalar') + ' · Ders Atölyesi';
  }

  /* ---------- Liste */
  function kart(y) {
    return '<a class="yc-kart" href="yarismalarim.html?k=' + y.kod + '" data-git="' + y.kod + '">' + rozetler(y) + '<b>' + hx(yrKisaAd(y)) + '</b><span>' + hx(ycBul(y).ne) + '</span>' +
      '<small class="' + (acil(y) ? 'acil' : '') + '">' + hx(sonGun(y)) + '</small></a>';
  }
  function liste() {
    var h = (S.not ? '<p class="hmsg" role="status">' + hx(S.not) + '</p>' : '') + davetBolum(davetler()) + '<section class="pkart yc-bas"><h1>Sana uygun yarışmalar</h1>';
    if (eksik()) h += '<p>' + (S.sinif ? 'Yarışmaları yazdığın sınıfa göre seçtik.' : 'Hangi yarışmalara girebileceğini bulmak için okulda kaçıncı sınıfta olduğunu seç.') + '</p>' +
      '<label class="yc-sinif">Okul sınıfım<select id="yc-sinif"><option value="">Seç</option>' + [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(function (n) { return '<option value="' + n + '"' + (n === S.sinif ? ' selected' : '') + '>' + n + '. sınıf</option>'; }).join('') + '</select></label>';
    else h += '<p>Yaşına ve sınıfına uyanları seçtik' + (sen() ? ' (' + hx(sen()) + ')' : '') + '. İncele, sevdiğine istek gönder.</p>';
    h += '<ol class="yc-yol"><li><b>İncele</b>Ne yapılıyor, sana ne kazandırır, oku.</li><li><b>İstek gönder</b>Neden istediğini yaz.</li><li><b>Yanıtı bekle</b>Öğretmenin bakar, kaydı o yapar.</li></ol></section>';
    var ist = B.istekler.filter(function (i) { return bul(i.kod); }), tk = B.takimlar.filter(function (t) { return !istek(t.kod); });
    if (ist.length || tk.length) h += kutu('İsteklerim', '<ul class="yc-istek">' + ist.map(function (i) {
      var t = takimi(i.kod);
      return '<li><a href="yarismalarim.html?k=' + i.kod + '" data-git="' + i.kod + '">' + hx(yrKisaAd(bul(i.kod))) + '</a><span class="rozet ' + (t ? 'ok' : ISTEK[i.durum][1]) + '">' + (t ? 'Takımdasın' : ISTEK[i.durum][0]) + '</span>' + (i.cevap ? '<p>' + hx(i.cevap) + '</p>' : '') + '</li>';
    }).join('') + tk.map(function (t) { return '<li><b>' + hx(t.yarisma) + '</b><span class="rozet ok">Takımdasın</span><p>' + hx('Takımın: ' + t.takim + (t.sonuc ? ' · Sonuç: ' + t.sonuc : '')) + '</p></li>'; }).join('') + '</ul>');
    if (eksik() && !S.sinif) return h;
    var al = {}; L.forEach(function (y) { al[y.alan] = (al[y.alan] || 0) + 1; });
    if (!al[S.alan]) S.alan = '';
    if (Object.keys(al).length > 1) h += '<div class="yc-alan" role="group" aria-label="Alan">' + [''].concat(Object.keys(al).sort(function (a, b) { return a.localeCompare(b, 'tr'); })).map(function (a) {
      return '<button type="button" class="btn' + (a === S.alan ? ' primary' : '') + '" data-alan="' + hx(a) + '" aria-pressed="' + (a === S.alan) + '">' + hx(a || 'Hepsi') + ' ' + (a ? al[a] : L.length) + '</button>'; }).join('') + '</div>';
    var l = L.filter(function (y) { return !S.alan || y.alan === S.alan; }), a = l.filter(function (y) { return y._d.k === 'acik'; }), s = l.filter(function (y) { return y._d.k !== 'acik'; });
    /* Liste uzun: önce günü en yakın 12 yarışma, gerisi düğmeyle; tarihi belli olmayanlar kapalı bölümde */
    var ilk = S.hepsi ? a : a.slice(0, 12);
    if (a.length) h += '<h2 class="yc-b">Başvurusu açık</h2><div class="yc-kartlar">' + ilk.map(kart).join('') + '</div>' + (a.length > ilk.length ? '<p class="yc-daha"><button type="button" class="btn" data-a="hepsi">' + (a.length - ilk.length) + ' yarışma daha göster</button></p>' : '');
    if (s.length) h += '<details class="yc-yakin"' + (a.length ? '' : ' open') + '><summary>Yakında açılacak ' + s.length + ' yarışma</summary><p class="note">Tarihi belli olmayanlara da istek gönderebilirsin. Öğretmenin seni hazırlığa alabilir.</p><div class="yc-kartlar">' + s.map(kart).join('') + '</div></details>';
    return h + (l.length ? '' : '<section class="pkart"><p class="pbos">Şu an yaşına ve sınıfına uyan açık yarışma yok. Yenileri çıkınca burada göreceksin.</p></section>');
  }

  /* ---------- Tek yarışma */
  function sart(y) {
    var u = y._u || (y._u = yrUygunMu(y, { dogum_tarihi: B.dogum_tarihi, okul_sinifi: B.okul_sinifi || S.sinif || null }, BUGUN)), l = [], c = ycBul(y), k = u && u.k;
    if (k === 'evet' || k === 'belki') l.push([1, (sen() ? 'Yaşın ve sınıfın uyuyor: ' + sen() + '.' : 'Yaş ve sınıf sınırı yok.') + (u.ad.length ? ' Kategorin: ' + u.ad.join(', ') + '.' : '') + (k === 'belki' ? ' Bilgin eksik olduğu için öğretmenin bir daha bakacak.' : '')]);
    if (y.boy) l.push([1, y.boy[1] === 1 ? 'Tek başına katılırsın.' : y.boy[0] === 1 ? 'Tek başına ya da en çok ' + y.boy[1] + ' kişilik takımla katılırsın.' : y.boy[0] + '-' + y.boy[1] + ' kişilik takım gerekiyor. Takımı öğretmenin kurar.']);
    if (c.oz) l.push([0, c.oz]);
    if (y.uygun === 'sart') l.push([0, 'Öğretmenin önce katılıp katılamayacağımızı yarışmayı yapanlara soracak. İsteğin kabul edilse de bu cevap beklenir.']);
    return '<ul class="yc-sart">' + l.map(function (x) { return '<li class="' + (x[0] ? 'ok' : 'dik') + '">' + hx(x[1]) + '</li>'; }).join('') + '</ul>';
  }
  function sss(y, c) {
    var m = []; (y.mlz || []).forEach(function (x) { if (x[1].length) m.push((x[0] ? x[0] + ': ' : '') + x[1].join(', ')); });
    var l = [
      ['Daha önce hiç yarışmaya girmedim, katılabilir miyim?', 'Evet. Herkesin bir ilk yarışması vardır. İsteğinde bunu yaz, öğretmenin sana uygun hazırlığı söyler.'],
      ['Para ödeyecek miyim?', y.bedava ? 'Hayır, katılım ücretsiz.' : 'Ücreti olabilir. Öğretmenin öğrenip ailene söyler. Sen hiçbir siteye ödeme yapma.'],
      ['Arkadaşımla katılabilir miyim?', y.boy ? (y.boy[1] === 1 ? 'Bu yarışmaya herkes tek başına giriyor. Arkadaşın da kendi isteğini gönderebilir.' : 'Evet. Arkadaşın da bu sayfadan istek göndersin, öğretmenin sizi aynı takıma yazabilir.') : 'Arkadaşın da istek gönderebilir. Aynı takımda olup olamayacağınızı öğretmenin söyler.'],
      ['Yarışma nerede?', y.yer ? y.yer + '.' : ''], ['Neler gerekiyor?', m.length ? m.join('. ') + '. Hepsini senin alman gerekmez, önce öğretmenine sor.' : ''],
      ['Kazanırsam ne oluyor?', c.od || 'Ödülü yarışmanın sayfasında ya da öğretmeninden öğrenebilirsin.'],
      ['Ne zaman?', (y.tarih || []).filter(function (e) { return (e.b || e.t) >= BUGUN; }).map(function (e) { return e.ad + ': ' + tarih(e.t, true) + (e.b && e.b !== e.t ? ' – ' + tarih(e.b, true) : ''); }).join('. ') || 'Tarihi henüz açıklanmadı.'],
      ['İstek gönderince kayıt olmuş oluyor muyum?', 'Hayır. İsteğin öğretmenine gider. Kabul ederse kaydı o yapar, ailenden izin de alınır.'],
      ['Sonra vazgeçersem?', 'Öğretmenin yanıtlamadan önce bu sayfadan vazgeçebilirsin. Sonra vazgeçersen öğretmenine söyle.']];
    return l.filter(function (x) { return x[1]; }).map(function (x) { return '<details><summary>' + hx(x[0]) + '</summary><p>' + hx(x[1]) + '</p></details>'; }).join('') +
      (msjAcik && !gor ? '<form id="yc-sor" class="yc-sor"><label for="yc-soru">Cevabını bulamadın mı? Öğretmenine sor</label><textarea id="yc-soru" rows="2" maxlength="400" required placeholder="Sorunu yaz"></textarea><button class="btn">Soruyu gönder</button><p class="note" id="yc-sornot" role="status">' + hx(S.sorNot) + '</p></form>' : '');
  }
  function form(y) {
    var i = istek(y.kod), t = takimi(y.kod);
    if (t) return '<p class="yc-son ok"><b>Bu yarışmada takımdasın.</b> Takımın: ' + hx(t.takim) + (t.sonuc ? '. Sonuç: ' + hx(t.sonuc) : '') + '</p>';
    var dv = davet(y.kod); if (dv) return davetKutu(dv);
    if (i) return '<p class="yc-son ' + i.durum + '"><b>' + { bekliyor: 'İsteğin öğretmenine gitti.', onay: 'İsteğin kabul edildi!', olmaz: 'Bu sefer olmadı.' }[i.durum] + '</b> ' + { bekliyor: 'Yanıtlayınca burada ve mesajlarında göreceksin.', onay: 'Sıradaki adımı öğretmeninle konuş.', olmaz: 'Başka yarışmalara istek gönderebilirsin.' }[i.durum] + '</p>' +
      (i.cevap ? '<p><b>Öğretmenin:</b> ' + hx(i.cevap) + '</p>' : '') + '<p class="note">Sen yazdın: ' + hx(i.neden) + '</p>' + (i.durum === 'bekliyor' && !gor ? '<button type="button" class="btn" data-a="vazgec">İsteğimden vazgeç</button>' : '');
    if (y._d.k === 'kapandi' || y._d.k === 'bitti') return '<p class="pbos">Bu sezonun kaydı bitti.</p>';
    if (gor) return '<p class="note">Öğrenci buradan istek gönderir. Öğrenci görünümünde gönderilmez.</p>';
    if (!B.ogretmen) return '<p class="pbos">Sınıfının öğretmeni belli olunca istek gönderebilirsin.</p>';
    var f = S.f;
    return '<form id="yc-form" class="yc-form"><label for="yc-neden">Neden katılmak istiyorsun?</label><div class="yc-ipucu">' + IPUCU.map(function (x) { return '<button type="button" class="btn" data-ipucu="' + hx(x) + '">' + hx(x) + '</button>'; }).join('') + '</div>' +
      '<textarea id="yc-neden" rows="3" maxlength="300" required placeholder="Kendi cümlenle yaz">' + hx(f.neden) + '</textarea>' +
      '<fieldset><legend>Kiminle katılmak istersin?</legend>' + [['tek', 'Tek başıma'], ['arkadas', 'Arkadaşımla'], ['farketmez', 'Fark etmez']].map(function (x) { return '<label class="yc-sec"><input type="radio" name="kiminle" value="' + x[0] + '" required' + (f.kiminle === x[0] ? ' checked' : '') + '>' + x[1] + '</label>'; }).join('') + '</fieldset>' +
      '<label class="yc-sec"><input type="checkbox" id="yc-okudum" required' + (f.okudum ? ' checked' : '') + '>Şartlarını okudum.</label><label class="yc-sec"><input type="checkbox" id="yc-aile"' + (f.aile ? ' checked' : '') + '>Aileme söyledim. (Daha söylemediysen boş bırak.)</label>' +
      (S.hata ? '<p class="hmsg hata" role="alert">' + hx(S.hata) + '</p>' : '') + '<button class="btn primary"' + (S.gonder ? ' disabled' : '') + '>Katılma isteği gönder</button></form>';
  }
  function detay(y) {
    var c = ycBul(y), i = istek(y.kod), t = takimi(y.kod); if (!y._d) y._d = yrDurum(y, BUGUN);
    return '<p><button type="button" class="btn" data-a="geri">← Yarışmalar</button></p>' + (S.not ? '<p class="hmsg" role="status">' + hx(S.not) + '</p>' : '') +
      '<section class="pkart yc-kapak">' + rozetler(y) + '<h1>' + hx(yrKisaAd(y)) + '</h1><p class="yc-ne">' + hx(c.ne) + '</p><p class="yc-gun' + (acil(y) ? ' acil' : '') + '">' + hx(sonGun(y)) + '</p>' +
      '<div class="ad-duzen"><button type="button" class="btn primary" data-a="iste">' + (i || t ? 'Durumumu göster' : davet(y.kod) ? 'Davetini gör' : 'Katılmak istiyorum') + '</button>' + (y.bag ? '<a class="btn" href="' + hx(y.bag) + '" target="_blank" rel="noopener noreferrer">' + (y.hb ? 'Haberi aç' : 'Yarışmanın sitesi') + ' ↗</a>' : '') + '</div>' +
      (y.bag ? '<p class="note">Yarışmanın sitesine adını, telefonunu, adresini yazma. Kaydı öğretmenin yapar.</p>' : '') + '</section>' +
      kutu('Neden katılmalısın?', '<p>' + hx(c.neden) + '</p>' + (c.sev ? '<p class="yc-sev"><b>Kime göre:</b> ' + hx(c.sev) + '</p>' : '')) +
      kutu('Sana ne kazandırır?', '<ul class="yc-kaz">' + c.kaz.map(function (x) { return '<li>' + hx(x) + '</li>'; }).join('') + '</ul>') +
      kutu('Şartlar sana uyuyor mu?', sart(y)) +
      kutu('Adım adım ne yapacaksın?', '<ol class="yc-adim">' + c.yap.map(function (x) { return '<li>' + hx(x) + '</li>'; }).join('') + '</ol>') +
      kutu('Merak ettiklerin', sss(y, c), 'yc-sss') +
      '<section class="pkart yc-iste" id="yc-iste"><h2>' + (!t && davet(y.kod) ? 'Davetin' : i || t ? 'İsteğin' : 'Katılmak istiyorum') + '</h2>' + form(y) + '</section>';
  }

  /* ---------- Olaylar */
  function git(k) { S.k = k; S.hata = S.not = S.sorNot = ''; S.f = { neden: '', kiminle: '', aile: false, okudum: false }; try { history.pushState(null, '', 'yarismalarim.html' + (k ? '?k=' + k : '')); } catch (e) {} ciz(); window.scrollTo(0, 0); }
  window.addEventListener('popstate', function () { if (!B) return; adres(); S.hata = S.not = S.sorNot = ''; S.f = { neden: '', kiminle: '', aile: false, okudum: false }; ciz(); });
  function oku() {
    var r = kok.querySelector('[name=kiminle]:checked');
    S.f = { neden: document.getElementById('yc-neden').value.trim(), kiminle: r ? r.value : '', aile: document.getElementById('yc-aile').checked, okudum: document.getElementById('yc-okudum').checked };
  }
  kok.addEventListener('change', function (e) {
    if (e.target.id !== 'yc-sinif') return;
    S.sinif = +e.target.value || 0; if (!gor) try { localStorage.setItem('da_yr_sinif', JSON.stringify({ kim: kim, sinif: S.sinif })); } catch (x) {}
    hesapla(); ciz(); document.getElementById('yc-sinif').focus();
  });
  kok.addEventListener('click', function (e) {
    var b = e.target.closest('button, a[data-git]'); if (!b || b.disabled) return; var d = b.dataset;
    if (d.git) { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); git(d.git); }
    else if (d.alan != null) { S.alan = d.alan; S.hepsi = false; ciz(); }
    else if (d.a === 'hepsi') { S.hepsi = true; ciz(); var y13 = kok.querySelectorAll('.yc-kart')[12]; if (y13) y13.focus(); }
    else if (d.a === 'geri') git('');
    else if (d.a === 'iste') document.getElementById('yc-iste').scrollIntoView({ behavior: 'smooth' });
    else if (d.ipucu) { var n = document.getElementById('yc-neden'); if (n.value.indexOf(d.ipucu) < 0) n.value = (n.value.trim() ? n.value.trim().replace(/[.!?]?$/, '. ') : '') + d.ipucu + '. '; n.focus(); }
    else if (d.dyanit) {
      var kabul = d.dyanit === '1', ail = kok.querySelector('[data-daile="' + d.id + '"]');
      if (!kabul && !confirm('Bu yarışmaya katılmayacağını öğretmenine bildirelim mi?')) return;
      b.disabled = true; S.not = '';
      sb.rpc('ogr_yarisma_davet_yanit', { p_token: tok, p_id: d.id, p_kabul: kabul, p_aile: !!(ail && ail.checked) }).then(function (r) {
        if (r.error) throw r.error; B = r.data; S.not = kabul ? 'Harika! Yanıtın öğretmenine gitti.' : 'Yanıtın öğretmenine gitti.'; ciz(); window.scrollTo(0, 0);
      }).catch(function (x) { S.not = hataYaz(x); ciz(); window.scrollTo(0, 0); });
    }
    else if (d.a === 'vazgec' && confirm('Bu yarışma isteğinden vazgeçiyor musun?')) {
      b.disabled = true;
      sb.rpc('ogr_yarisma_vazgec', { p_token: tok, p_kod: S.k }).then(function (r) { if (r.error) throw r.error; B = r.data; S.not = 'İsteğin geri alındı.'; ciz(); window.scrollTo(0, 0); }).catch(function (x) { S.not = hataYaz(x); ciz(); window.scrollTo(0, 0); });
    }
  });
  kok.addEventListener('submit', function (e) {
    e.preventDefault(); var y = bul(S.k);
    if (e.target.id === 'yc-sor') {
      var ta = document.getElementById('yc-soru'), dg = e.target.querySelector('button'), nt = document.getElementById('yc-sornot'), v = ta.value.trim(); if (!v) return;
      dg.disabled = true;
      sb.rpc('ogr_mesaj_gonder', { p_token: tok, p_metin: 'Yarışma sorusu (' + yrKisaAd(y).replace(/\./g, '') + '): ' + v, p_dosya_b64: null, p_dosya_ad: null }).then(function (r) {
        if (r.error) throw r.error; if (r.data && r.data.engellendi) throw new Error(r.data.hata);
        ta.value = ''; nt.textContent = S.sorNot = 'Sorun gönderildi. Yanıtı “Öğretmenime yaz” sayfasında göreceksin.';
      }).catch(function (x) { nt.textContent = hataYaz(x); }).then(function () { dg.disabled = false; });
      return;
    }
    if (e.target.id !== 'yc-form' || S.gonder) return;
    oku(); S.gonder = true; S.hata = ''; e.target.querySelector('.btn.primary').disabled = true;
    sb.rpc('ogr_yarisma_iste', { p_token: tok, p_kod: y.kod, p_neden: S.f.neden, p_kiminle: S.f.kiminle, p_aile: S.f.aile, p_sinif: !B.okul_sinifi && S.sinif ? S.sinif : null }).then(function (r) {
      if (r.error) throw r.error; if (r.data && r.data.engellendi) throw new Error(r.data.hata);
      B = r.data; S.gonder = false; ciz();
    }).catch(function (x) { S.gonder = false; S.hata = hataYaz(x); ciz(); }).then(function () { var k = document.getElementById('yc-iste'); if (k) k.scrollIntoView(); });
  });
}
