/* Ders Atölyesi · Öğretmenler (ogretmenler.html) — zümre başkanı ve yöneticiler için denetim
   Akış: kurum seç → öğretmen seç → öğretmenin dersleri, şubeleri, müfredatı (işlenen oturumlar),
   yoklamaları, öğrencileri ve ödevleri → öğrenci seç → öğrencinin yoklama geçmişi, kazanımları,
   projeleri, ödevleri, klavye sonuçları. "Öğrenci görünümünü aç" öğrencinin sitesini salt okunur açar.
   Hepsi salt okunurdur; hiçbir şey yazılmaz. Öğrenci–öğretmen mesajları gizlidir (yalnız şubenin
   öğretmeni görür, KVKK). Veri yalnız SQL 21 RPC'leriyle: yon_kurumlar, yon_ogretmenler,
   yon_ogretmen_detay, yon_ogrenci_detay. Kapsam veritabanında süzülür (subeyi_gorur_mu). */

function initDenetim() {
  var kok = document.getElementById('dn'), yuk = document.getElementById('dn-yuk');
  var YON = false; // öğretmen ekleyip düzenleyebilir mi (düğmeler panele götürür)
  var sb, S = { kurum: '', ogretmen: '', ogrenci: '', kurumlar: [], ogretmenler: [], detay: null, ogr: null, sube: '' };
  var DURUM = { var: 'Var', yok: 'Yok', gec: 'Geç', izinli: 'İzinli' };
  var SEV = ['', 'Gelişiyor', 'Bildi', 'Çok iyi'];
  function hx(s) { return daHx(s); }
  function hata(e) { return typeof hataMetni === 'function' ? hataMetni(e) : ((e && e.message) || String(e)); }
  function tarih(t) { return t ? new Date(String(t).length === 10 ? t + 'T12:00:00' : t).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'; }
  function bilgi(t) { kok.innerHTML = '<section class="pkart"><h1>Öğretmenler</h1><p class="note">' + hx(t) + '</p></section>'; yuk.hidden = true; kok.hidden = false; }
  function rpc(ad, a) { return sb.rpc(ad, a || {}).then(function (r) { if (r.error) throw r.error; return r.data; }); }
  if (!daAcik()) { yuk.textContent = 'Giriş sistemi bu kopyada kapalı.'; return; }
  function adresOku() {
    try { var u = new URLSearchParams(location.search); S.kurum = u.get('kurum') || ''; S.ogretmen = u.get('ogretmen') || ''; S.ogrenci = u.get('ogrenci') || ''; } catch (e) {}
  }
  function adresYaz() {
    var q = [];
    if (S.kurum) q.push('kurum=' + encodeURIComponent(S.kurum));
    if (S.ogretmen) q.push('ogretmen=' + encodeURIComponent(S.ogretmen));
    if (S.ogrenci) q.push('ogrenci=' + encodeURIComponent(S.ogrenci));
    try { history.pushState(null, '', 'ogretmenler.html' + (q.length ? '?' + q.join('&') : '')); } catch (e) {}
  }
  window.addEventListener('popstate', function () { adresOku(); git(); });

  daSupa().then(function (s) { sb = s; return daBen(); }).then(function (r) {
    if (!r.ben) { location.replace('giris.html?geri=ogretmenler.html'); return; }
    var P = r.profil;
    if (!P || P.durum !== 'aktif' || !daHerhangi(P, ['zumre_gor', 'tum_gor', 'kurum_gor', 'yetki_yonet'])) {
      bilgi('Bu sayfa zümre başkanı, kurum yöneticisi ve koordinatör içindir.'); return;
    }
    YON = daHerhangi(P, ['uye_onayla', 'yetki_yonet']);
    return rpc('yon_kurumlar').then(function (k) {
      S.kurumlar = k || [];
      adresOku();
      if (!S.kurum && S.kurumlar.length === 1) S.kurum = S.kurumlar[0].id;
      return git();
    });
  }).catch(function (e) { yuk.textContent = hata(e); });

  function git() {
    var is = Promise.resolve();
    if (S.kurum) is = is.then(function () { return rpc('yon_ogretmenler', { p_kurum: S.kurum }).then(function (l) { S.ogretmenler = l || []; }); });
    if (S.ogretmen) is = is.then(function () { return rpc('yon_ogretmen_detay', { p_ogretmen: S.ogretmen, p_kurum: S.kurum || null }).then(function (d) { S.detay = d; }); });
    else S.detay = null;
    if (S.ogrenci) is = is.then(function () { return rpc('yon_ogrenci_detay', { p_ogrenci: S.ogrenci }).then(function (d) { S.ogr = d; }); });
    else S.ogr = null;
    return is.then(ciz).catch(function (e) { bilgi(hata(e)); });
  }
  function kurumAd() { var k = S.kurumlar.find(function (x) { return x.id === S.kurum; }); return k ? k.ad : ''; }
  function yol() {
    var p = ['<a href="#" data-git="">Kurumlar</a>'];
    if (S.kurum) p.push('<a href="#" data-git="kurum">' + hx(kurumAd()) + '</a>');
    if (S.detay && S.detay.ogretmen) p.push('<a href="#" data-git="ogretmen">' + hx(S.detay.ogretmen.ad) + '</a>');
    if (S.ogr) p.push('<span>' + hx(S.ogr.ogrenci.ad) + '</span>');
    return '<nav class="dn-yol">' + p.join(' <span aria-hidden="true">›</span> ') + '</nav>';
  }
  function ciz() {
    var h = '<section class="pkart"><div class="pbas"><h1>Öğretmenler</h1><span style="flex:1"></span>' + (YON ? '<a class="btn" href="panel.html?bolum=ogretmenler-ve-yetkiler">Öğretmen ekle, düzenle, sil</a>' : '') + '</div>' + yol() +
      '<p class="note">Salt okunur denetim. Öğrenci–öğretmen mesajları gizlidir; yalnız şubenin öğretmeni görür.</p></section>';
    if (S.ogr) h += ogrenciHtml(S.ogr);
    else if (S.detay) h += ogretmenHtml(S.detay);
    else if (S.kurum) h += ogretmenListeHtml();
    else h += kurumListeHtml();
    kok.innerHTML = h; yuk.hidden = true; kok.hidden = false;
    window.scrollTo(0, 0);
  }
  function kurumListeHtml() {
    if (!S.kurumlar.length) return '<section class="pkart"><p class="pbos">Görebildiğin bir kurum yok.</p></section>';
    return '<section class="pkart"><h2>Kurum seç</h2><div class="dn-kartlar">' + S.kurumlar.map(function (k) {
      return '<button type="button" class="dn-kart" data-kurum="' + k.id + '"><b>' + hx(k.ad) + '</b><small>' + k.ogretmen + ' öğretmen · ' + k.sube + ' şube</small></button>';
    }).join('') + '</div></section>';
  }
  function ogretmenListeHtml() {
    var l = S.ogretmenler;
    if (!l.length) return '<section class="pkart"><p class="pbos">Bu kurumda öğretmen yok.</p></section>';
    return '<section class="pkart"><h2>' + hx(kurumAd()) + ' · öğretmen seç</h2><div class="tablo-kap"><table class="tablo dn-tablo"><thead><tr><th>Öğretmen</th><th>Dersler</th><th>Şube</th><th>Öğrenci</th><th>Son yoklama</th></tr></thead><tbody>' +
      l.map(function (o) {
        return '<tr data-ogretmen="' + o.id + '" tabindex="0"><td><b>' + hx(o.ad) + '</b>' + (o.unvan ? '<br><small class="note">' + hx(o.unvan) + '</small>' : '') + '</td>' +
          '<td>' + hx((o.dersler || []).join(', ') || '—') + '</td><td>' + o.sube + '</td><td>' + o.ogrenci + '</td><td>' + tarih(o.son_yoklama) + '</td></tr>';
      }).join('') + '</tbody></table></div></section>';
  }
  function ogretmenHtml(d) {
    var o = d.ogretmen || {}, sl = d.subeler || [];
    var h = '<section class="pkart"><div class="pbas"><h2>' + hx(o.ad) + '</h2>' + (o.unvan ? '<span class="rozet">' + hx(o.unvan) + '</span>' : '') +
      (YON ? '<span style="flex:1"></span><a class="btn" href="panel.html?bolum=ogretmenler-ve-yetkiler&amp;ogretmen=' + encodeURIComponent(S.ogretmen) + '">Düzenle</a>' : '') + '</div>' +
      (d.ders_secimleri && d.ders_secimleri.length ? '<p class="note">Ders seçimleri: ' + d.ders_secimleri.map(function (x) {
        return hx(x.ders) + ' (' + hx(x.durum === 'onayli' ? 'onaylı' : x.durum) + ')'; }).join(', ') + '</p>' : '') +
      (sl.length > 1 ? '<div class="dn-sekmeler">' + sl.map(function (s) {
        return '<button type="button" data-sube="' + s.id + '"' + ((S.sube || sl[0].id) === s.id ? ' class="on"' : '') + '>' + hx(s.ad) + ' · ' + hx(s.ders.ad) + '</button>'; }).join('') + '</div>' : '') +
      '</section>';
    if (!sl.length) return h + '<section class="pkart"><p class="pbos">Bu öğretmenin bu kurumda şubesi yok.</p></section>';
    var s = sl.find(function (x) { return x.id === S.sube; }) || sl[0];
    var islenen = (s.mufredat || []).filter(function (m) { return m.islendi; }).length;
    h += '<section class="pkart" style="--ac:' + hx(s.ders.renk || '') + '"><h2>' + hx(s.ad) + ' · ' + hx(s.ders.ad) + '</h2>' +
      '<div class="dn-ozet"><span><b>' + (s.ogrenciler || []).filter(function (g) { return g.aktif; }).length + '</b> öğrenci</span><span><b>' + islenen + ' / ' + s.toplam_oturum + '</b> oturum işlendi</span>' +
      '<span><b>' + (s.yoklamalar || []).length + '</b> yoklama</span><span><b>' + (s.odevler || []).length + '</b> ödev</span>' +
      (s.guncel ? '<span>Şu an: <b>' + s.guncel.no + '. ' + hx(s.guncel.baslik) + '</b></span>' : '') + '</div>' +
      '<div class="dn-ilerleme" aria-label="Müfredat ilerlemesi"><i style="width:' + (s.toplam_oturum ? Math.round(100 * islenen / s.toplam_oturum) : 0) + '%"></i></div></section>';
    h += '<section class="pkart"><h3>Öğrenciler</h3>' + ((s.ogrenciler || []).length ? '<div class="tablo-kap"><table class="tablo dn-tablo"><thead><tr><th>Öğrenci</th><th>Katılım</th><th>Proje</th><th>Ödev</th><th></th></tr></thead><tbody>' +
      s.ogrenciler.map(function (g) {
        return '<tr data-ogrenci="' + g.id + '" tabindex="0"' + (g.aktif ? '' : ' class="pasif"') + '><td><b>' + hx(g.ad) + '</b>' + (g.aktif ? '' : ' <small class="note">(ayrıldı)</small>') + '</td>' +
          '<td>' + (g.katilim == null ? '—' : '%' + g.katilim) + '</td><td>' + g.proje + '</td><td>' + g.odev + '</td><td><span class="note">Aç ›</span></td></tr>';
      }).join('') + '</tbody></table></div>' : '<p class="pbos">Şubede öğrenci yok.</p>') + '</section>';
    h += '<section class="pkart"><h3>Müfredat</h3><ol class="dn-muf">' + (s.mufredat || []).map(function (m) {
      return '<li class="' + (m.islendi ? 'ok' : '') + (s.guncel && s.guncel.no === m.no ? ' simdi' : '') + '"><span>' + m.no + '</span>' + hx(m.baslik) + (m.islendi ? ' <small class="note">işlendi</small>' : '') + '</li>';
    }).join('') + '</ol></section>';
    h += '<section class="pkart"><h3>Yoklamalar</h3>' + ((s.yoklamalar || []).length ? '<div class="tablo-kap"><table class="tablo"><thead><tr><th>Tarih</th><th>Oturum</th><th>Var</th><th>Geç</th><th>Yok</th><th>İzinli</th></tr></thead><tbody>' +
      s.yoklamalar.map(function (y) { return '<tr><td>' + tarih(y.tarih) + '</td><td>' + (y.oturum || '—') + '</td><td>' + y.var + '</td><td>' + y.gec + '</td><td>' + y.yok + '</td><td>' + y.izinli + '</td></tr>'; }).join('') +
      '</tbody></table></div>' : '<p class="pbos">Henüz yoklama alınmadı.</p>') + '</section>';
    if ((s.odevler || []).length) h += '<section class="pkart"><h3>Ödevler</h3><ul class="dn-liste">' + s.odevler.map(function (o) {
      return '<li><b>' + hx(o.baslik) + '</b> · ' + o.teslim + ' teslim' + (o.son_tarih ? ' · son gün ' + tarih(o.son_tarih) : '') + (o.aktif ? '' : ' · kaldırıldı') + '</li>'; }).join('') + '</ul></section>';
    return h;
  }
  function ogrenciHtml(d) {
    var g = d.ogrenci, s = d.sube || {};
    var yk = d.yoklama || [], var_ = yk.filter(function (y) { return y.durum === 'var' || y.durum === 'gec'; }).length;
    var h = '<section class="pkart"><div class="pbas"><h2>' + hx(g.ad) + '</h2>' + (g.aktif ? '' : '<span class="rozet red">Ayrıldı</span>') + '<span style="flex:1"></span>' +
      (g.aktif ? '<a class="btn primary" href="portfolyo.html?gorunum=' + encodeURIComponent(g.id) + '" target="_blank" rel="noopener">Öğrenci görünümünü aç</a>' : '') + '</div>' +
      '<div class="dn-ozet"><span>Şube: <b>' + hx(s.ad || '') + '</b></span><span>Ders: <b>' + hx(s.ders || '') + '</b></span><span>Öğretmen: <b>' + hx(s.ogretmen || '') + '</b></span>' +
      (s.kurum ? '<span>Kurum: <b>' + hx(s.kurum) + '</b></span>' : '') + (g.yas != null ? '<span>Yaş: <b>' + g.yas + '</b></span>' : '') +
      '<span>Katılım: <b>' + (yk.length ? '%' + Math.round(100 * var_ / yk.length) : '—') + '</b></span></div>' +
      (g.onceki_bilgiler ? '<p class="note">Önceki bilgiler: ' + hx(g.onceki_bilgiler) + '</p>' : '') +
      (g.yarismalar ? '<p class="note">Yarışmalar: ' + hx(g.yarismalar) + '</p>' : '') +
      '<p class="note">Öğrenci ile öğretmeni arasındaki mesajlar burada gösterilmez.</p></section>';
    h += '<section class="pkart"><h3>Yoklama geçmişi</h3>' + (yk.length ? '<div class="tablo-kap"><table class="tablo"><thead><tr><th>Tarih</th><th>Oturum</th><th>Durum</th></tr></thead><tbody>' +
      yk.map(function (y) { return '<tr><td>' + tarih(y.tarih) + '</td><td>' + hx(y.oturum || '—') + '</td><td>' + hx(DURUM[y.durum] || y.durum) + '</td></tr>'; }).join('') + '</tbody></table></div>' : '<p class="pbos">Kayıt yok.</p>') + '</section>';
    h += '<section class="pkart"><h3>Kazanımlar</h3>' + ((d.kazanimlar || []).length ? '<ul class="dn-liste">' + d.kazanimlar.map(function (k) {
      return '<li>' + k.oturum + '. ' + hx(k.baslik) + ' · <b>' + hx(SEV[k.seviye] || k.seviye) + '</b></li>'; }).join('') + '</ul>' : '<p class="pbos">Henüz kazanım girilmedi.</p>') + '</section>';
    h += '<section class="pkart"><h3>Projeler</h3>' + ((d.projeler || []).length ? '<ul class="dn-liste">' + d.projeler.map(function (p) {
      return '<li><b>' + hx(p.baslik) + '</b>' + (p.ortak ? ' · arkadaşıyla (ortak proje)' : '') + (p.tur ? ' · ' + hx(p.tur) : '') + (p.seviye ? ' · ' + hx(SEV[p.seviye] || '') : '') + (p.rozet ? ' · ' + hx(p.rozet) : '') +
        (p.link && /^https?:\/\//.test(p.link) ? ' · <a href="' + hx(p.link) + '" target="_blank" rel="noopener">bağlantı</a>' : '') +
        (p.ogretmen_notu ? '<br><small class="note">Öğretmen notu: ' + hx(p.ogretmen_notu) + '</small>' : '') + '</li>'; }).join('') + '</ul>' : '<p class="pbos">Proje yok.</p>') + '</section>';
    h += '<section class="pkart"><h3>Ödevler</h3>' + ((d.odevler || []).length ? '<ul class="dn-liste">' + d.odevler.map(function (o) {
      return '<li><b>' + hx(o.baslik) + '</b> · ' + (o.durum ? hx({ teslim: 'teslim etti', tamam: 'tamamlandı', tekrar: 'tekrar yapacak' }[o.durum]) : 'teslim etmedi') +
        (o.ogretmen_notu ? '<br><small class="note">' + hx(o.ogretmen_notu) + '</small>' : '') + '</li>'; }).join('') + '</ul>' : '<p class="pbos">Ödev yok.</p>') + '</section>';
    /* Klavye Kütüphanesi: ders kodları kurs kurs toplanır (kod başı: kaynak/klavye_data.py KURSLAR) */
    if ((d.klavye || []).length) {
      var kurs = {}, KAD = { tus: 'Tuş Atölyesi', isaret: 'Rakam ve İşaretler', 'oyku-isik': 'Pırıl\'ın Işığı', 'oyku-ruzgar': 'Rüzgâr Haritası', guvenli: 'Güvenli İnternet',
        robot: 'Robot ve Kod', duygu: 'Duygular ve Arkadaşlık', harclik: 'Akıllı Harçlık', kelime: 'Kelime Hazinesi', merak: 'Merak Köşesi', ingilizce: 'First English Lines' };
      d.klavye.forEach(function (k) {
        var m = /^(.+?)-\d+-(\d+|b)$/.exec(k.ders), ad = m ? KAD[m[1]] || m[1] : k.ders === 'balon' || k.ders === 'hiz' ? 'Serbest oyunlar' : 'On Adımda Klavye';
        var x = kurs[ad] = kurs[ad] || { ders: 0, deneme: 0, wpm: 0, dog: 0 };
        x.ders++; x.deneme += Number(k.deneme) || 0;
        if (!(m && m[2] === 'b') && k.ders !== 'balon') { x.wpm = Math.max(x.wpm, k.en_iyi_wpm); x.dog = Math.max(x.dog, k.en_iyi_dogruluk); }
      });
      h += '<section class="pkart"><h3>Klavye Kütüphanesi</h3><ul class="dn-liste">' + Object.keys(kurs).map(function (ad) {
        var x = kurs[ad];
        return '<li><b>' + hx(ad) + '</b> · ' + x.ders + ' ders denedi · ' + x.deneme + ' deneme' + (x.wpm ? ' · en iyi ' + x.wpm + ' kelime/dk, %' + x.dog + ' doğruluk' : '') + '</li>'; }).join('') + '</ul></section>';
    }
    return h;
  }
  kok.addEventListener('click', function (e) {
    var a = e.target.closest('[data-git]');
    if (a) {
      e.preventDefault();
      if (a.dataset.git === '') { S.kurum = ''; S.ogretmen = ''; S.ogrenci = ''; }
      else if (a.dataset.git === 'kurum') { S.ogretmen = ''; S.ogrenci = ''; }
      else if (a.dataset.git === 'ogretmen') { S.ogrenci = ''; }
      adresYaz(); git(); return;
    }
    var k = e.target.closest('[data-kurum]'); if (k) { S.kurum = k.dataset.kurum; adresYaz(); git(); return; }
    var o = e.target.closest('[data-ogretmen]'); if (o) { S.ogretmen = o.dataset.ogretmen; S.sube = ''; adresYaz(); git(); return; }
    var sb2 = e.target.closest('[data-sube]'); if (sb2) { S.sube = sb2.dataset.sube; ciz(); return; }
    var g = e.target.closest('[data-ogrenci]'); if (g) { S.ogrenci = g.dataset.ogrenci; adresYaz(); git(); }
  });
  kok.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && e.target.matches('tr[data-ogretmen], tr[data-ogrenci]')) e.target.click();
  });
}
