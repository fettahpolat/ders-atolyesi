/* Ders Atölyesi · Arkadaşla yapılan proje (SQL 37, docs/MIMARI.md 6.26)
   Öğrenci yüklediği proje için "arkadaşımla yaptım" der, sınıfından bir arkadaş seçer; proje hemen ikisinin de
   portfolyosunda görünür (44). Puan, not, rozet ve kazanım arkadaşa öğretmen onaylayınca geçer; reddederse proje ondan kalkar. Kuralı veritabanı uygular (kim, kaç gün içinde, kim onaylar).
   - daOrtakBirlestir(profil, ort): ortak projeleri (onaylı ve onay bekleyen) öğrencinin proje listesine ekler (js/ogrenci.js)
   - daOrtakKutusu(p, ort, durum):  proje kartındaki / proje sayfasındaki ortaklık kutusu
   - daOrtakSec(ort, sec):          "Bu projeyi kiminle yaptın?" listesi (yükleme formu)
   - daOrtakSilme(p, ort):          silme isteğinin durumu {durum, benim, kim} ya da null (SQL 45)
   - daOrtakIstekler():             mesajlar.html (#ortak-istek ve #silme-istek kutuları; js/ornek.js daIstekKutusu)
   ort = ogr_ortaklarim çıktısı {gun, arkadaslar, projelerim, ortak}; SQL 37 yoksa null, hiçbir şey görünmez. */

/* Tekrar çağrılabilir: önce eklenen ortak projeler ve konu sayaçları geri alınır. */
function daOrtakBirlestir(profil, ort) {
  if (!profil) return;
  var konu = (profil.kazanim && profil.kazanim.konular) || [];
  function say(p, n) { konu.forEach(function (k) { if (p.oturum_id && k.oturum_id === p.oturum_id) k.proje_sayisi = (k.proje_sayisi || 0) + n; }); }
  (profil.projeler || []).forEach(function (p) { if (p.sahip) say(p, -1); });
  profil.projeler = (profil.projeler || []).filter(function (p) { return !p.sahip; });
  if (!ort || !ort.ortak || !ort.ortak.length) return;
  ort.ortak.forEach(function (p) { say(p, 1); });
  profil.projeler = profil.projeler.concat(ort.ortak).sort(function (a, b) { return new Date(b.olusturma) - new Date(a.olusturma); });
}

function daOrtakDurum(p, ort) { return ((ort && ort.projelerim) || []).filter(function (x) { return x.id === p.id; })[0] || {}; }

function daOrtakSilme(p, ort) { return (p.sahip ? p.silme : daOrtakDurum(p, ort).silme) || null; }

/* Ortak projeyi silmek öğretmen iznine bağlı: isteğin durumu iki öğrenciye de görünür */
function daSilmeKutusu(p, ort, d) {
  var s = daOrtakSilme(p, ort); if (!s) return '';
  var id = daHx(p.id), kapali = d.mesgul ? ' disabled' : '';
  var vaz = s.benim && !d.salt && s.durum !== 'reddedildi' ? '<button class="btn" type="button" data-a="silme-vazgec" data-id="' + id + '"' + kapali + '>Silmekten vazgeç</button>' : '';
  if (s.durum === 'bekliyor') return '<div class="ortak-kutu"><b>Silme izni bekleniyor</b><span>' + (s.benim ? 'Öğretmenin izin verirse projeyi silebilirsin.' : daHx(s.kim) + ' bu projeyi silmek için öğretmeninizden izin istedi.') + '</span>' + vaz + '</div>';
  if (s.durum === 'onayli') return '<div class="ortak-kutu"><b>Silme izni verildi</b><span>' + (s.benim ? 'Silersen proje ikinizin de portfolyosundan gider.' : daHx(s.kim) + ' bu projeyi silebilir. İstemiyorsan öğretmeninle konuş.') + '</span>' + vaz + '</div>';
  return '<div class="ortak-kutu"><b>Silme izni verilmedi</b><span>' + (s.benim ? 'Öğretmenin' : 'Öğretmeniniz') + ' projenin kalmasını istedi.</span></div>';
}

function daOrtakSec(ort, sec, ilk) {
  return '<option value="">' + ilk + '</option>' + ((ort && ort.arkadaslar) || []).map(function (a) {
    return '<option value="' + daHx(a.id) + '"' + (a.id === sec ? ' selected' : '') + '>' + daHx(a.ad) + '</option>';
  }).join('');
}

function daOrtakKutusu(p, ort, d) {
  var h = daOrtaklikKutusu(p, ort, d) + daSilmeKutusu(p, ort, d);
  return h + (d.hata && d.hata.id === p.id && h.indexOf('ornek-hata') < 0 ? '<p class="ornek-hata">' + daHx(d.hata.metin) + '</p>' : '');
}

/* d: {acik: seçim kutusu açık olan proje, sec: seçilen arkadaş, mesgul, hata: {id, metin}, salt: öğretmenin öğrenci görünümü} */
function daOrtaklikKutusu(p, ort, d) {
  if (!ort) return '';
  if (p.sahip && p.ortak_durum === 'bekliyor') return '<div class="ortak-kutu"><b>Ortak proje</b><span>' + daHx(p.sahip) + ' seninle birlikte yaptığını yazdı. Sen de devam edebilirsin. Öğretmenin onaylayınca puan ve not da görünür.</span></div>';
  if (p.sahip) return '<div class="ortak-kutu tamam"><b>Ortak proje</b><span>' + daHx(p.sahip) + ' ile birlikte yaptın.</span></div>';
  var o = daOrtakDurum(p, ort), id = daHx(p.id), kapali = d.mesgul ? ' disabled' : '';
  var hata = d.hata && d.hata.id === p.id ? '<p class="ornek-hata">' + daHx(d.hata.metin) + '</p>' : '';
  if (o.durum === 'onayli') return '<div class="ortak-kutu tamam"><b>Ortak proje</b><span>' + daHx(o.ortak) + ' ile birlikte yaptın.</span></div>';
  if (o.durum === 'bekliyor') {
    return '<div class="ortak-kutu"><b>Öğretmeninin onayı bekleniyor</b><span>' + daHx(o.ortak) + ' ile yaptığını yazdın. O da görüp düzenleyebilir; puan ve not onaydan sonra ona da geçer.</span>' +
      (d.salt ? '' : '<button class="btn" type="button" data-a="ortak-vazgec" data-id="' + id + '"' + kapali + '>Vazgeç</button>') + hata + '</div>';
  }
  var ret = o.durum === 'reddedildi' ? '<b>Öğretmenin onaylamadı</b><span>' + daHx(o.ortak) + ' ortak olarak eklenmedi. Yanlışlık varsa öğretmeninle konuş.</span>' : '';
  if (!o.istenebilir || d.salt || !ort.arkadaslar.length) return ret ? '<div class="ortak-kutu">' + ret + '</div>' : '';
  if (d.acik !== p.id) {
    return '<div class="ortak-kutu' + (ret ? '' : ' sade') + '">' + ret +
      '<button class="btn" type="button" data-a="ortak-ac" data-id="' + id + '">' + (ret ? 'Yeniden gönder' : 'Arkadaşımla yaptım') + '</button></div>';
  }
  return '<div class="ortak-kutu"><label><b>Hangi arkadaşınla yaptın?</b><select data-ortak-sec>' + daOrtakSec(ort, d.sec, 'Arkadaşını seç') + '</select></label>' +
    '<span>Proje onun portfolyosunda da hemen görünür, o da düzenleyebilir. Öğretmenin onaylayınca puan ve not ikinizin olur.</span>' +
    '<div class="ad-duzen"><button class="btn primary" type="button" data-a="ortak-gonder" data-id="' + id + '"' + (d.mesgul || !d.sec ? ' disabled' : '') + '>Arkadaşımı ekle</button>' +
    '<button class="btn" type="button" data-a="ortak-kapat"' + kapali + '>Kapat</button></div>' + hata + '</div>';
}

function daOrtakIstekler() {
  daIstekKutusu({
    kutu: 'ortak-istek', liste: 'ogt_ortak_istekler', yanitla: 'ogt_ortak_yanitla',
    yanitArg: function (idler, evet) { return { p_idler: idler, p_onay: evet }; },
    baslik: 'Arkadaşla yapılan projeler',
    not: 'İlk yazan öğrenci projeyi yükledi, yanındaki arkadaşıyla yaptığını söylüyor. Proje şimdiden ikisinin de portfolyosunda görünüyor. Onaylarsan puanın, notun ve rozetin ikisi için geçerli olur; reddedersen proje arkadaşından kalkar.',
    kim: function (x) { return x.ad + ' ve ' + x.ortak; },
    alt: function (x) { return x.baslik + (x.no ? ' · ' + x.no + '. hafta' : ''); },
    bag: function (x) { return { ad: 'Projeyi gör', href: 'sinif.html?sube=' + encodeURIComponent(x.sube_id) + '&sekme=portfolyo&ogr=' + encodeURIComponent(x.ogrenci_id) }; },
    ver: 'Onayla', hepsi: 'Hepsini onayla', kaldir: 'Onayı kaldır',
    verildi: function () { return 'Onaylandı'; }, yok: 'Onaylanmadı',
    zil: function (n) { if (typeof daZilIstek === 'function') daZilIstek('ortak', n); }
  });
  daIstekKutusu({
    kutu: 'silme-istek', liste: 'ogt_silme_istekler', yanitla: 'ogt_silme_yanitla',
    yanitArg: function (idler, evet) { return { p_idler: idler, p_onay: evet }; },
    baslik: 'Ortak projeyi silme istekleri',
    not: 'İzin verirsen isteyen öğrenci projeyi silebilir; proje iki öğrencinin de portfolyosundan, puanı ve notuyla birlikte gider. İzin verdiğin anda silinmez, öğrenci silene kadar izni kaldırabilirsin.',
    kim: function (x) { return x.ad + ' silmek istiyor'; },
    alt: function (x) { return x.baslik + (x.no ? ' · ' + x.no + '. hafta' : '') + ' · ortağı ' + x.ortak; },
    bag: function (x) { return { ad: 'Projeyi gör', href: 'sinif.html?sube=' + encodeURIComponent(x.sube_id) + '&sekme=portfolyo&ogr=' + encodeURIComponent(x.ogrenci_id) }; },
    ver: 'İzin ver', hepsi: 'Hepsine izin ver', kaldir: 'İzni kaldır',
    verildi: function () { return 'İzin verildi, henüz silinmedi'; }, yok: 'İzin verilmedi',
    zil: function (n) { if (typeof daZilIstek === 'function') daZilIstek('silme', n); }
  });
}
