/* Ders Atölyesi · giriş ve panel (Öğretmen / Yönetim / Yazılım geliştirici sekmeleri)
   Yetkileri veritabanındaki kurallar uygular; bu dosya yalnızca ekranı çizer. */

var HESAP_AD = { beklemede: 'Onay bekliyor', aktif: 'Aktif', pasif: 'Pasif' };
var GRUP_AD = { ogretmen: 'Öğretmen', yonetim: 'Yönetim', gelistirici: 'Yazılım geliştirici' };
// Haftalık bağlantı denetiminin sonucu GitHub Pages'te durur (artifact kopyasında eski kalabilir)
var DA_PAGES = 'https://fettahpolat.github.io/ders-atolyesi/';
var DURUM_AD = { beklemede: 'Onay bekliyor', onaylandi: 'Onaylandı', reddedildi: 'Reddedildi' };
var DURUM_SINIF = { beklemede: 'bek', onaylandi: 'ok', reddedildi: 'red' };

function hx(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}
function hataMetni(e) {
  var m = (e && (e.message || e.error_description)) || String(e || '');
  if (/Invalid login credentials/i.test(m)) return 'E-posta ya da şifre yanlış.';
  if (/Email not confirmed/i.test(m)) return 'E-postanı henüz doğrulamadın. Gelen kutundaki bağlantıya tıkla.';
  if (/already registered|already been registered/i.test(m)) return 'Bu e-postayla zaten hesap var. Giriş yapmayı dene.';
  if (/Password should be at least/i.test(m)) return 'Şifre en az 8 karakter olmalı.';
  if (/rate limit|too many/i.test(m)) return 'Çok fazla deneme yapıldı. Biraz bekleyip tekrar dene.';
  return m;
}

/* ====================================================== GİRİŞ SAYFASI */
function initGiris() {
  if (!daAcik()) { document.getElementById('h-kapali').hidden = false; return; }
  var kutu = document.getElementById('h-kutu'), msg = document.getElementById('h-msg');
  var geri = new URLSearchParams(location.search).get('geri') || 'panel.html';
  if (!/^[a-z0-9\-]+\.html(\?[a-z0-9=&\-]*)?$/i.test(geri)) geri = 'panel.html';
  kutu.hidden = false;

  function yaz(t, hata) { msg.textContent = t; msg.hidden = !t; msg.classList.toggle('hata', !!hata); }
  function goster(s) {
    ['giris', 'kayit', 'unuttum', 'yeni'].forEach(function (k) {
      document.getElementById('f-' + k).hidden = k !== s;
    });
    document.querySelectorAll('.hsekme button').forEach(function (b) { b.classList.toggle('on', b.dataset.s === s); });
    document.querySelector('.hsekme').hidden = s === 'yeni';
    yaz('');
  }
  kutu.addEventListener('click', function (e) {
    var b = e.target.closest('[data-s]');
    if (b) { e.preventDefault(); goster(b.dataset.s); }
  });

  daSupa().then(function (sb) {
    var yenileme = /type=recovery/.test(location.hash) || /yeni=1/.test(location.search);
    sb.auth.onAuthStateChange(function (ev) {
      if (ev === 'PASSWORD_RECOVERY') goster('yeni');
    });
    if (yenileme) goster('yeni');
    else sb.auth.getSession().then(function (r) {
      if (r.data && r.data.session) location.replace(geri);
    });

    document.getElementById('f-giris').onsubmit = function (e) {
      e.preventDefault();
      var f = e.target; yaz('Giriş yapılıyor…');
      sb.auth.signInWithPassword({ email: f.eposta.value.trim(), password: f.sifre.value })
        .then(function (r) {
          if (r.error) { yaz(hataMetni(r.error), true); return; }
          location.replace(geri);
        });
    };
    document.getElementById('f-kayit').onsubmit = function (e) {
      e.preventDefault();
      var f = e.target; yaz('Hesap açılıyor…');
      sb.auth.signUp({
        email: f.eposta.value.trim(), password: f.sifre.value,
        options: { data: { ad_soyad: f.ad.value.trim() }, emailRedirectTo: daKok() + 'panel.html' }
      }).then(function (r) {
        if (r.error) { yaz(hataMetni(r.error), true); return; }
        f.reset();
        if (r.data && r.data.session) { location.replace('panel.html'); return; }
        yaz('Hesabın açıldı. Onaylanınca derslerini seçebilirsin.');
      });
    };
    document.getElementById('f-unuttum').onsubmit = function (e) {
      e.preventDefault();
      var f = e.target; yaz('Gönderiliyor…');
      sb.auth.resetPasswordForEmail(f.eposta.value.trim(), { redirectTo: daKok() + 'giris.html?yeni=1' })
        .then(function (r) {
          if (r.error) { yaz(hataMetni(r.error), true); return; }
          yaz('Bu e-postayla bir hesap varsa şifre yenileme bağlantısı gönderildi.');
        });
    };
    document.getElementById('f-yeni').onsubmit = function (e) {
      e.preventDefault();
      var f = e.target; yaz('Kaydediliyor…');
      sb.auth.updateUser({ password: f.sifre.value }).then(function (r) {
        if (r.error) { yaz(hataMetni(r.error), true); return; }
        yaz('Şifren değişti. Panele yönlendiriliyorsun…');
        setTimeout(function () { location.replace('panel.html'); }, 1200);
      });
    };
  }, function (e) { yaz(hataMetni(e), true); });
}

/* ====================================================== PANEL
   Panel üç sekmeden oluşur; her sekme kişinin o gruptaki yetkileri varsa görünür:
     Öğretmen            : ders, şube, yoklama, kazanım, kendi raporu
     Yönetim             : hesap onayı, ders onayı, zümre, genel bakış, yetki verme, işlem kaydı
                           (sekmenin adı kişinin unvanıdır: Zümre başkanı, Koordinatör ...)
     Yazılım geliştirici : önizleme, gelen öneriler, sistem bilgisi
   Yetki kodları ve hangi bölümün hangi yetkiyle açıldığı: docs/MIMARI.md */
function initHesapPanel() {
  var kok = document.getElementById('pn'), yuk = document.getElementById('pn-yuk');
  if (!daAcik()) { yuk.textContent = 'Öğretmen girişi henüz kurulmadı.'; return; }
  var sb, ben, P, GERCEK, V = {}, U = {}, ONIZ = false, SEKME = '';

  function hata(e) { alert(hataMetni(e)); }
  function rpc(ad, arg) {
    return sb.rpc(ad, arg).then(function (r) { if (r.error) throw r.error; return r.data; });
  }
  function sec(q) { return q.then(function (r) { if (r.error) throw r.error; return r.data || []; }); }
  function parca(ids, fn) { // uzun listeleri parça parça getir
    var p = [], i;
    for (i = 0; i < ids.length; i += 150) p.push(fn(ids.slice(i, i + 150)));
    return Promise.all(p).then(function (a) { return [].concat.apply([], a); });
  }
  function Y(k) { return daYetki(P, k); }
  function YH(l) { return daHerhangi(P, l); }

  daSupa().then(function (s) {
    sb = s;
    return daBen();
  }).then(function (r) {
    if (!r.ben) { location.replace('giris.html?geri=panel.html'); return; }
    ben = r.ben; GERCEK = r.profil;
    if (!GERCEK) { yuk.textContent = 'Profilin bulunamadı. Çıkış yapıp tekrar gir.'; return; }
    P = daOnizProfil(GERCEK) || GERCEK;
    ONIZ = !!P._oniz;
    return yukle();
  }).catch(function (e) { yuk.textContent = hataMetni(e); });

  function yukle() {
    var dersQ = sec(sb.from('dersler').select('id, kod, ad, sinif, renk, zumre_id, aktif, arsiv, arsiv_tarihi, arsiv_notu').order('sira'))
      .catch(function () { return sec(sb.from('dersler').select('id, kod, ad, sinif, renk, zumre_id, aktif').order('sira')); });
    var isler = [
      sec(sb.from('zumreler').select('id, ad').order('ad')),
      dersQ,
      sec(sb.from('ogretmen_ders').select('id, ogretmen_id, ders_id, durum, olusturma, karar_tarihi').order('olusturma')),
      sec(sb.from('profiller').select('id, ad_soyad, eposta, durum, unvan, yetkiler, zumre_id, olusturma').order('ad_soyad')),
      daYetki(GERCEK, 'kayit_gor') ? sec(sb.from('islem_kaydi').select('id, kim, ne, hedef, ayrinti, zaman').order('id', { ascending: false }).limit(20)) : Promise.resolve([]),
      sec(sb.from('geri_bildirim').select('id, gonderen, konu, aciklama, sayfa, durum, yanit, olusturma, guncelleme').order('olusturma', { ascending: false })),
      sec(sb.from('subeler').select('id, ad, ders_id, guncel_oturum_id, baslangic, kurum_id').eq('ogretmen_id', GERCEK.id).order('ad')),
      sec(sb.from('yetkiler').select('kod, ad, aciklama, grup, sira').order('sira')),
      sec(sb.from('unvanlar').select('kod, ad, yetkiler, sira').order('sira')),
      sec(sb.from('kurumlar').select('id, ad, aktif').order('ad')).catch(function () { return []; }),
      sec(sb.from('kurum_uyeleri').select('kurum_id, kisi_id, gorev')).catch(function () { return []; })
    ];
    return Promise.all(isler).then(function (a) {
      V = { zumreler: a[0], dersler: a[1], secimler: a[2], kisiler: a[3], kayit: a[4], oneriler: a[5], subeler: a[6],
            yetkiler: a[7], unvanlar: a[8], kurumlar: a[9], kuye: a[10], adlar: {}, oturumlar: [] };
      var dIds = V.subeler.map(function (x) { return x.ders_id; });
      if (!dIds.length) return;
      return sec(sb.from('oturumlar').select('id, ders_id, kod, no, baslik').in('ders_id', dIds).order('no'))
        .then(function (o) { V.oturumlar = o; }, function () {});
    }).then(function () {
      if (ONIZ) onizSuz();
      return Promise.all([uyariVerisi(), baglantiRaporu(), katalogEsitle(), sunumAlani()]);
    }).then(adlariGetir).then(ciz);
  }

  /* Profilini göremediği kişilerin (kurum yöneticisi, koordinatör) yalnızca adı */
  function adlariGetir() {
    var ids = [];
    U.subeler.forEach(function (s) { ids.push(s.ogretmen_id); });
    V.kuye.forEach(function (u) { ids.push(u.kisi_id); });
    ids = ids.filter(function (x, i) { return x && ids.indexOf(x) === i && !V.kisiler.some(function (k) { return k.id === x; }); });
    if (!ids.length) return;
    return rpc('kisi_adlari', { p_ids: ids }).then(function (r) {
      (r || []).forEach(function (x) { V.adlar[x.id] = x.ad_soyad; });
    }, function () {});
  }

  /* ====================================================== UYARI KUTUSU VERİSİ
     Hepsi kişinin kendi satır kurallarıyla okunur: öğretmen yalnız kendi şubelerini,
     zümre başkanı zümresini, koordinatör hepsini görür. Hata olursa panel yine açılır. */
  function uyariVerisi() {
    U = { subeler: [], oturumlar: [], yoklamalar: [], kayit: [], ogrenciler: [] };
    if (P.durum !== 'aktif' || !YH(['sinif_yonet', 'yoklama_al', 'zumre_gor', 'tum_gor', 'kurum_gor'])) return Promise.resolve();
    var genis = YH(['zumre_gor', 'tum_gor']), km = yonettigimKurumlar();
    return sec(sb.from('subeler').select('id, ad, ders_id, ogretmen_id, guncel_oturum_id, baslangic, kurum_id')).then(function (sl) {
      sl = sl.filter(function (s) {
        if (s.ogretmen_id === P.id) return true;
        if (s.kurum_id && km.indexOf(s.kurum_id) >= 0) return true;
        if (!genis) return false;
        return Y('tum_gor') || ders(s.ders_id).zumre_id === P.zumre_id || Y('yetki_yonet');
      });
      U.subeler = sl;
      var sIds = sl.map(function (s) { return s.id; }), dIds = [];
      sl.forEach(function (s) { if (dIds.indexOf(s.ders_id) < 0) dIds.push(s.ders_id); });
      if (!sIds.length) return;
      var once = new Date(Date.now() - 70 * 864e5).toISOString().slice(0, 10);
      return Promise.all([
        sec(sb.from('oturumlar').select('id, ders_id, no, baslik').in('ders_id', dIds).order('no')),
        parca(sIds, function (p) { return sec(sb.from('yoklamalar').select('id, sube_id, tarih').in('sube_id', p).gte('tarih', once)); }),
        parca(sIds, function (p) { return sec(sb.from('ogrenciler').select('id, sube_id, etiket, aktif').in('sube_id', p)); })
      ]).then(function (a) {
        U.oturumlar = a[0]; U.yoklamalar = a[1]; U.ogrenciler = a[2];
        var yIds = U.yoklamalar.map(function (y) { return y.id; });
        return parca(yIds, function (p) { return sec(sb.from('yoklama_kayit').select('yoklama_id, ogrenci_id, durum').in('yoklama_id', p)); });
      }).then(function (k) { U.kayit = k; });
    }).catch(function (e) { U.hata = hataMetni(e); });
  }
  function baglantiRaporu() {
    V.baglanti = null;
    if (!YH(['gelistirici', 'katalog_duzenle'])) return Promise.resolve();
    function al(adres) {
      return fetch(adres + (adres.indexOf('?') < 0 ? '?t=' : '&t=') + Date.now(), { cache: 'no-store' })
        .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
    }
    return al(DA_PAGES + 'durum/baglantilar.json').catch(function () { return al('durum/baglantilar.json'); })
      .then(function (j) { V.baglanti = j; }, function () { V.baglanti = null; });
  }
  /* Otomatik yayın: site yayınlanınca katalog.json değişir; katalog yetkilisi paneli açınca
     veritabanındaki ders/oturum listesi kendiliğinden güncellenir (06_otomasyon.sql). */
  function katalogEsitle() {
    V.katalog = null;
    if (ONIZ || !daYetki(GERCEK, 'katalog_duzenle')) return Promise.resolve();
    var j;
    return fetch('katalog.json?t=' + Date.now(), { cache: 'no-store' }).then(function (r) {
      if (!r.ok) throw new Error('katalog.json okunamadı (' + r.status + ')');
      return r.json();
    }).then(function (x) {
      j = x;
      return sec(sb.from('sistem').select('deger').eq('anahtar', 'katalog_surumu'));
    }).then(function (r) {
      if (r[0] && r[0].deger === j.surum) { V.katalog = { durum: 'ayni' }; return; }
      return rpc('katalog_esitle', { p: { dersler: j.dersler }, p_surum: j.surum }).then(function (d) {
        V.katalog = { durum: 'esitlendi', oturum: d && d.oturum };
      });
    }).catch(function (e) { V.katalog = { durum: 'hata', mesaj: hataMetni(e) }; });
  }

  /* Sunum dosyalarının kapladığı yer (ücretsiz planda toplam 1 GB) */
  function sunumAlani() {
    V.alan = null;
    if (ONIZ || !daHerhangi(GERCEK, ['gelistirici', 'yetki_yonet'])) return Promise.resolve();
    return rpc('sunum_alani', {}).then(function (d) { V.alan = d; }, function () { V.alan = null; });
  }
  function mb(b) { return (b / 1048576).toFixed(0) + ' MB'; }

  function uyarilar() {
    var L = [], bugun = new Date(); bugun.setMinutes(bugun.getMinutes() - bugun.getTimezoneOffset());
    var bug = bugun.toISOString().slice(0, 10), sekiz = new Date(Date.now() - 8 * 864e5).toISOString().slice(0, 10);
    function ekle(tur, metin, link) { L.push({ tur: tur, metin: metin, link: link }); }
    function subeAdi(s) {
      return '<b>' + hx(s.ad) + '</b> <small>' + hx(ders(s.ders_id).ad) + (s.ogretmen_id !== P.id ? ' · ' + kisiAd(kisi(s.ogretmen_id)) : '') + '</small>';
    }
    U.subeler.forEach(function (s) {
      var link = s.ogretmen_id === P.id ? 'sinif.html' : 'rapor.html';
      var ogr = U.ogrenciler.filter(function (o) { return o.sube_id === s.id && o.aktif; });
      var ys = U.yoklamalar.filter(function (y) { return y.sube_id === s.id; }).sort(function (a, b) { return a.tarih < b.tarih ? 1 : -1; });
      // Üst üste 2 ders gelmeyenler
      var gelmeyen = ogr.filter(function (o) {
        var son = [];
        ys.forEach(function (y) {
          if (son.length >= 2) return;
          var k = U.kayit.find(function (x) { return x.yoklama_id === y.id && x.ogrenci_id === o.id; });
          if (k) son.push(k.durum);
        });
        return son.length === 2 && son[0] === 'yok' && son[1] === 'yok';
      }).map(function (o) { return hx(o.etiket); });
      if (gelmeyen.length) ekle('kirmizi', subeAdi(s) + ': ' + gelmeyen.join(', ') + ' üst üste 2 derse gelmedi.', link);
      // Plana göre geride
      var k = U.oturumlar.filter(function (o) { return o.ders_id === s.ders_id; });
      var go = k.find(function (o) { return o.id === s.guncel_oturum_id; }), plan = daPlanNo(s.baslangic, k.length);
      if (go && plan && plan - go.no >= 2) ekle('turuncu', subeAdi(s) + ': plana göre ' + (plan - go.no) + ' hafta geride (şu an Oturum ' + go.no + ', plan Oturum ' + plan + ').', link);
      // Yoklama / ders kaydı eksik
      if (ogr.length && s.baslangic && s.baslangic <= sekiz && !(ys[0] && ys[0].tarih >= sekiz))
        ekle('turuncu', subeAdi(s) + ': son 8 günde ders kaydı yok' + (ys[0] ? ' (son kayıt ' + ys[0].tarih.split('-').reverse().join('.') + ').' : '.'), link);
    });
    if (Y('uye_onayla')) { var b = bekleyenler().length; if (b) ekle('mavi', '<b>' + b + ' kişi</b> hesap onayı bekliyor.', '#yonetim'); }
    if (Y('ders_onayla')) {
      var ds = V.secimler.filter(function (s) { return s.durum === 'beklemede' && s.ogretmen_id !== P.id && (Y('yetki_yonet') || ders(s.ders_id).zumre_id === P.zumre_id); }).length;
      if (ds) ekle('mavi', '<b>' + ds + ' ders seçimi</b> onay bekliyor.', '#yonetim');
    }
    if (Y('oneri_yonet')) { var yo = V.oneriler.filter(function (g) { return g.durum === 'yeni'; }).length; if (yo) ekle('mavi', '<b>' + yo + ' yeni öneri</b> gelmiş.', '#gelistirici'); }
    if (V.baglanti) {
      (V.baglanti.hepsi || []).forEach(function (x) {
        if (x.durum === 'ok') return;
        ekle(x.durum === 'engelli' ? 'mavi' : 'turuncu', (x.durum === 'engelli' ? 'Site otomatik denemeyi reddetti, elle bak: ' : 'Bağlantı açılmıyor: ') +
          '<a href="' + hx(x.url) + '" target="_blank" rel="noopener">' + hx(x.url.replace(/^https?:\/\//, '').slice(0, 60)) + '</a> <small>(' + hx((x.oturumlar || []).join(', ')) + ')</small>', null);
      });
      var gun = V.baglanti.zaman ? Math.floor((Date.now() - new Date(V.baglanti.zaman).getTime()) / 864e5) : 99;
      if (gun > 9) ekle('mavi', 'Bağlantı denetimi ' + gun + ' gündür çalışmadı.', null);
    }
    if (V.katalog && V.katalog.durum === 'hata') ekle('turuncu', 'Ders kataloğu veritabanına yazılamadı: ' + hx(V.katalog.mesaj), null);
    if (V.katalog && V.katalog.durum === 'esitlendi') ekle('mavi', 'Ders kataloğu sitenin son hâline göre güncellendi.', null);
    if (U.hata) ekle('mavi', 'Şube uyarıları okunamadı: ' + hx(U.hata), null);
    if (V.alan && V.alan.bayt > 0.8 * V.alan.sinir)
      ekle(V.alan.bayt > 0.95 * V.alan.sinir ? 'kirmizi' : 'turuncu', 'Sunum dosyaları ' + mb(V.alan.bayt) + ' yer kaplıyor; ücretsiz planda sınır ' + mb(V.alan.sinir) +
        '. Eski sunumları sildirmek gerekebilir.', null);
    return L;
  }
  function bolumUyari() {
    if (P.durum !== 'aktif') return '';
    var L = uyarilar(), sira = { kirmizi: 0, turuncu: 1, mavi: 2 };
    var ilgili = YH(['sinif_yonet', 'yoklama_al', 'zumre_gor', 'tum_gor', 'uye_onayla', 'ders_onayla', 'oneri_yonet', 'gelistirici', 'katalog_duzenle']);
    if (!L.length) return ilgili ? '<section class="pkart uyarikutu bos"><b>Dikkat edilecekler:</b> şu an bir şey yok.</section>' : '';
    L.sort(function (a, b) { return sira[a.tur] - sira[b.tur]; });
    return '<section class="pkart uyarikutu"><h2>Dikkat edilecekler</h2><ul class="uyari">' + L.map(function (u) {
      return '<li class="' + u.tur + '">' + u.metin + (u.link ? ' <a class="git" href="' + u.link + '"' +
        (u.link.charAt(0) === '#' ? ' data-sekme="' + u.link.slice(1) + '"' : '') + '>Aç</a>' : '') + '</li>';
    }).join('') + '</ul>' + (V.baglanti ? '<p class="note">Bağlantılar internetten denenir; okul ağında bir sitenin engelli olup olmadığını bu denetim bilemez.</p>' : '') + '</section>';
  }

  /* Önizlemede veriyi o yetkilerin göreceği kadarına indir (veritabanı kurallarıyla aynı mantık) */
  function onizSuz() {
    var benimZ = P.zumre_id, hepsi = Y('tum_gor') || Y('yetki_yonet');
    var zumreGor = Y('zumre_gor') || Y('uye_onayla');
    V.kisiler = V.kisiler.filter(function (k) {
      return k.id === P.id || hepsi || (zumreGor && (k.zumre_id === benimZ || k.durum === 'beklemede'));
    });
    V.secimler = V.secimler.filter(function (s) {
      if (s.ogretmen_id === P.id) return true;
      var dz = ders(s.ders_id).zumre_id;
      return Y('tum_gor') || ((Y('zumre_gor') || Y('ders_onayla')) && (Y('yetki_yonet') || dz === benimZ));
    });
    if (!Y('kayit_gor')) V.kayit = [];
    if (!YH(['kurum_yonet', 'uye_onayla', 'tum_gor', 'yetki_yonet'])) {
      var yk = yonettigimKurumlar();
      V.kuye = V.kuye.filter(function (u) { return u.kisi_id === P.id || yk.indexOf(u.kurum_id) >= 0; });
    }
    if (!Y('oneri_yonet')) V.oneriler = V.oneriler.filter(function (g) { return g.gonderen === P.id; });
    if (P.durum !== 'aktif') { V.subeler = []; V.secimler = []; }
  }

  function zumreAd(id) { var z = V.zumreler.find(function (x) { return x.id === id; }); return z ? z.ad : '—'; }
  function ders(id) { return V.dersler.find(function (x) { return x.id === id; }) || { ad: '?', kod: '', sinif: '' }; }
  function kisi(id) { return V.kisiler.find(function (x) { return x.id === id; }) || { ad_soyad: (V.adlar && V.adlar[id]) || '?', eposta: '', yetkiler: [] }; }
  function kurum(id) { return V.kurumlar.find(function (x) { return x.id === id; }) || { id: id, ad: '?', aktif: true }; }
  function kurumlarim(gorev, kimin) {
    var k = kimin || P.id;
    return V.kuye.filter(function (u) { return u.kisi_id === k && u.gorev === gorev; }).map(function (u) { return u.kurum_id; });
  }
  /* Yöneticisi olduğu kurumlar. Geliştirici önizlemesinde (tam yetkiliyle) bütün kurumlar gösterilir. */
  function yonettigimKurumlar() {
    if (!Y('kurum_gor')) return [];
    if (ONIZ && daYetki(GERCEK, 'yetki_yonet')) return V.kurumlar.map(function (k) { return k.id; });
    return kurumlarim('yonetici');
  }
  function unvan(kod) { return V.unvanlar.find(function (u) { return u.kod === kod; }); }
  function unvanAd(kod) { var u = unvan(kod); return u ? u.ad : (kod || ''); }
  function yetki(kod) { return V.yetkiler.find(function (y) { return y.kod === kod; }) || { kod: kod, ad: kod, grup: 'ogretmen' }; }
  function grupKodlari(g) { return V.yetkiler.filter(function (y) { return y.grup === g; }).map(function (y) { return y.kod; }); }
  function ustYetkili(k) { return (k.yetkiler || []).some(function (c) { return yetki(c).grup !== 'ogretmen'; }); }
  function rozet(metin, cls) { return '<span class="rozet' + (cls ? ' ' + cls : '') + '">' + hx(metin) + '</span>'; }
  function durumRozet(d) { return rozet(HESAP_AD[d] || d, d === 'beklemede' ? 'bek' : d === 'pasif' ? 'red' : ''); }
  function kisiAd(k) { return hx(k.ad_soyad || k.eposta || '?'); }
  function tarih(t) { return t ? new Date(t).toLocaleString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : ''; }

  /* ---------- Sekmeler */
  function yonetimAdi() {
    var u = unvan(P.unvan);
    if (u && u.yetkiler.some(function (c) { return yetki(c).grup === 'yonetim'; })) return u.ad;
    return GRUP_AD.yonetim;
  }
  function sekmeler() {
    var s = [];
    var ogr = grupKodlari('ogretmen').filter(function (k) { return k !== 'oneri_gonder'; });
    if (YH(ogr)) s.push({ id: 'ogretmen', ad: GRUP_AD.ogretmen, html: [bolumKisayol(), bolumDerslerim()] });
    if (YH(grupKodlari('yonetim'))) s.push({ id: 'yonetim', ad: yonetimAdi(), html: [
      bolumBekleyen(), bolumSecimOnay(), bolumKurumum(), bolumKurumlar(), bolumZumre(), bolumMufredatArsiv(), bolumGenel(), bolumKisiler(), bolumUnvanlar(), bolumKayit()] });
    if (YH(grupKodlari('gelistirici'))) s.push({ id: 'gelistirici', ad: GRUP_AD.gelistirici, html: [
      bolumGelistirici(), bolumOneriYonetim(), bolumSistem()] });
    if (Y('oneri_gonder') && !Y('oneri_yonet')) {
      if (s.length) s[0].html.push(bolumOneri());
      else s.push({ id: 'genel', ad: 'Panel', html: [bolumOneri()] });
    }
    return s;
  }

  function ciz() {
    var h = [];
    if (ONIZ) h.push('<section class="pkart oniz"><b>Önizleme:</b> ' + hx(P._oniz) + ' gözüyle görüyorsun. ' +
      'Kendi hesabının verileriyle gösterilir; düğmeler kapalı, hiçbir şey kaydedilmez. ' +
      '<button class="btn" type="button" data-oniz="">Kendi görünümüme dön</button></section>');
    h.push('<section class="pkart"><div class="pbas"><h1>Merhaba, ' + hx(P.ad_soyad || ben.email) + '</h1>' +
      (P.durum !== 'aktif' ? durumRozet(P.durum) : (P.unvan ? rozet(unvanAd(P.unvan)) : '')) +
      (Y('yetki_yonet') ? ' ' + rozet('Tam yetkili') : '') +
      (P.zumre_id && P.durum === 'aktif' ? ' ' + rozet(zumreAd(P.zumre_id) + ' zümresi') : '') +
      '<span style="flex:1"></span><button class="btn" data-a="cikis" type="button">Çıkış yap</button></div>' +
      '<div class="ad-duzen" style="margin-top:12px"><input type="text" id="ad-yeni" value="' + hx(P.ad_soyad) +
      '" placeholder="Ad soyad"><button class="btn" data-a="ad" type="button">Adımı kaydet</button></div>' +
      '</section>');
    h.push(bolumUyari());

    if (P.durum === 'beklemede') {
      h.push('<section class="pkart"><h2>Hesabın onay bekliyor</h2><p class="note">Hesabın onaylanınca derslerini seçebileceksin. Onaylandıktan sonra bu sayfayı yenile.</p></section>');
    } else if (P.durum === 'pasif') {
      h.push('<section class="pkart"><h2>Hesabın pasif</h2><p class="note">Bu hesapla şu an işlem yapılamıyor.</p></section>');
    } else {
      var s = sekmeler();
      var istenen = (location.hash || '').replace('#', '');
      SEKME = s.some(function (x) { return x.id === istenen; }) ? istenen : (s[0] ? s[0].id : '');
      if (s.length > 1) h.push('<nav class="psekme" role="tablist">' + s.map(function (x) {
        return '<button type="button" role="tab" data-sekme="' + x.id + '" aria-selected="' + (x.id === SEKME) + '"' +
          (x.id === SEKME ? ' class="on"' : '') + '>' + hx(x.ad) + ' paneli</button>';
      }).join('') + '</nav>');
      s.forEach(function (x) {
        h.push('<div class="psayfa" data-sayfa="' + x.id + '"' + (x.id === SEKME ? '' : ' hidden') + '>' + x.html.join('') + '</div>');
      });
      if (!s.length) h.push('<section class="pkart"><p class="pbos">Hesabına henüz bir yetki verilmedi.</p></section>');
    }

    var acik = Array.prototype.map.call(kok.querySelectorAll('details[open][data-kurum], details[open][data-kisi]'), function (d) {
      return d.getAttribute('data-kurum') ? '[data-kurum="' + d.getAttribute('data-kurum') + '"]' : '[data-kisi="' + d.getAttribute('data-kisi') + '"]';
    });
    kok.innerHTML = h.join('');
    acik.forEach(function (q) { var d = kok.querySelector('details' + q); if (d) d.open = true; });
    if (ONIZ) kok.querySelectorAll('button, input, select, textarea').forEach(function (el) {
      if (!el.hasAttribute('data-oniz') && !el.hasAttribute('data-sekme')) el.disabled = true;
    });
    yuk.hidden = true; kok.hidden = false;
  }
  function sekmeAc(id) {
    SEKME = id;
    kok.querySelectorAll('[data-sayfa]').forEach(function (d) { d.hidden = d.dataset.sayfa !== id; });
    kok.querySelectorAll('nav [data-sekme]').forEach(function (b) {
      var on = b.dataset.sekme === id; b.classList.toggle('on', on); b.setAttribute('aria-selected', on);
    });
    try { history.replaceState(null, '', '#' + id); } catch (x) { location.hash = id; }
  }

  /* ====================================================== ÖĞRETMEN SEKMESİ */
  function bolumKisayol() {
    var sinif = Y('sinif_yonet'), rapor = Y('rapor_kendi');
    if (!sinif && !rapor) return '';
    var hazir = window.DA_HAZIR || [];
    var hafta = sinif ? V.subeler.map(function (s) {
      var k = V.oturumlar.filter(function (o) { return o.ders_id === s.ders_id; });
      var go = k.find(function (o) { return o.id === s.guncel_oturum_id; });
      var gec = go ? daGecikme(daPlanNo(s.baslangic, k.length), go.no) : '';
      return '<tr><td><b>' + hx(s.ad) + '</b><br><small>' + hx(ders(s.ders_id).ad) +
        (s.kurum_id && kurumlarim('ogretmen').length > 1 ? ' · ' + hx(kurum(s.kurum_id).ad) : '') + '</small></td><td>' +
        (go ? 'Oturum ' + go.no + ': ' + hx(go.baslik) : '<span class="pbos">oturum seçilmedi</span>') +
        (gec && gec !== 'planla aynı' ? '<br><small>' + gec + '</small>' : '') + '</td><td class="act">' +
        (go && hazir.indexOf(go.kod) >= 0 ? '<a class="btn primary" href="tahta-' + hx(go.kod) + '.html">Tahta</a>' : '') + '</td></tr>';
    }).join('') : '';
    var km = kurumlarim('ogretmen');
    var kurumNot = !sinif ? '' : km.length
      ? '<p class="note">Ders verdiğin kurum' + (km.length > 1 ? 'lar' : '') + ': <b>' + km.map(function (k) { return hx(kurum(k).ad); }).join(', ') + '</b></p>'
      : '<p class="note"><b>Henüz bir kuruma eklenmedin.</b> Şube açabilmen için zümre başkanının seni ders verdiğin kuruma eklemesi gerekiyor.</p>';
    return '<section class="pkart"><h2>Sınıflarım</h2>' + kurumNot +
      (hafta ? '<h3 style="margin:6px 0">Bu haftam</h3><table class="ptab">' + hafta + '</table><p class="note" style="margin-top:8px">Bir hafta geciktiysen Sınıflarım sayfasından oturumunu geri alabilirsin.</p>' : '') +
      '<p class="note">' + (sinif ? 'Ders bitince Sınıflarım’da “Ders bitti” ekranını doldur: yoklama, kazanım ve işlendi işareti tek kayıtta; şube sonraki oturuma geçer, sınıf defteri metni hazır olur.' : 'Şubelerinin katılım ve kazanım raporları.') +
      '</p><div class="ad-duzen">' + (sinif ? '<a class="btn primary" href="sinif.html">Sınıflarım</a>' : '') +
      (rapor ? '<a class="btn' + (sinif ? '' : ' primary') + '" href="rapor.html">Raporlarım</a>' : '') + '</div></section>';
  }

  function dersArsivMi(d) { return !!(d && (d.arsiv || d.aktif === false)); }

  function bolumDerslerim() {
    if (!Y('ders_sec')) return '';
    var benim = V.secimler.filter(function (s) { return s.ogretmen_id === P.id; });
    var satir = benim.map(function (s) {
      var d = ders(s.ders_id);
      var ars = dersArsivMi(d);
      var linkler = s.durum === 'onaylandi'
        ? '<a class="btn" href="' + hx(d.kod) + '.html">Derse git</a> <a class="btn" href="ogretmen.html">Öğretmen notları</a>'
        : (s.durum === 'beklemede' ? '<button class="btn" data-a="secim-geri" data-id="' + s.id + '" type="button">Vazgeç</button>' : '');
      return '<tr' + (ars ? ' class="pasif"' : '') + '><td><b>' + hx(d.ad) + '</b> ' + (ars ? rozet('Arşivde', 'bek') : '') + '<br><small>' + hx(d.sinif) + '</small></td><td>' +
        rozet(DURUM_AD[s.durum], DURUM_SINIF[s.durum]) + '</td><td class="act">' + linkler + '</td></tr>';
    }).join('');
    var secilmis = benim.map(function (s) { return s.ders_id; });
    var acik = V.dersler.filter(function (d) {
      return !dersArsivMi(d) && (d.zumre_id === P.zumre_id || Y('yetki_yonet')) && secilmis.indexOf(d.id) < 0;
    });
    var kart = acik.map(function (d) {
      return '<div class="dk" style="--ac:' + hx(d.renk) + '"><b>' + hx(d.ad) + '</b><small>' + hx(d.sinif) +
        '</small><button class="btn primary" data-a="sec" data-id="' + d.id + '" type="button">Bu dersi vereceğim</button></div>';
    }).join('');
    return '<section class="pkart"><h2>Derslerim</h2><p class="note">Seçtiğin ders onaylanınca açılır; o dersin öğretmen notlarını görürsün.</p>' +
      (satir ? '<table class="ptab"><tr><th>Ders</th><th>Durum</th><th></th></tr>' + satir + '</table>' : '<p class="pbos">Henüz ders seçmedin.</p>') +
      '</section><section class="pkart"><h2>Ders seç</h2><p class="note">Zümrendeki aktif müfredatlar. Vereceğin dersi seç.</p>' +
      (kart ? '<div class="dsec">' + kart + '</div>' : '<p class="pbos">Seçilecek başka aktif ders yok.</p>') + '</section>';
  }

  /* Öneri / istek (öneri gönderen herkes; önerileri yöneten kişi görmez) */
  var GB_AD = { yeni: 'Yeni', inceleniyor: 'İnceleniyor', yapildi: 'Yapıldı' };
  var GB_SINIF = { yeni: 'bek', inceleniyor: '', yapildi: 'ok' };
  function gbTarih(t) { return t ? new Date(t).toLocaleDateString('tr-TR') : ''; }
  function bolumOneri() {
    var benim = V.oneriler.filter(function (g) { return g.gonderen === P.id; });
    var satir = benim.map(function (g) {
      return '<tr><td><b>' + hx(g.konu) + '</b><br><small>' + gbTarih(g.olusturma) + (g.sayfa ? ' · ' + hx(g.sayfa) : '') + '</small>' +
        (g.yanit ? '<div class="gbyanit"><b>Yanıt:</b> ' + hx(g.yanit) + '</div>' : '') + '</td><td>' + rozet(GB_AD[g.durum], GB_SINIF[g.durum]) + '</td></tr>';
    }).join('');
    return '<section class="pkart" id="oneri"><h2>Öneri / istek gönder</h2><p class="note">Sitede eksik gördüğün, eklenmesini istediğin bir şey varsa yaz.</p>' +
      '<div class="gbform"><input type="text" id="gb-konu" maxlength="120" placeholder="Konu, örnek: Yoklamaya not alanı"><textarea id="gb-aciklama" maxlength="2000" rows="3" placeholder="Ne istiyorsun, nerede lazım?"></textarea>' +
      '<input type="text" id="gb-sayfa" maxlength="200" placeholder="Hangi sayfa? (isteğe bağlı)"><button class="btn primary" type="button" data-a="gb-gonder">Gönder</button></div>' +
      (satir ? '<h3 style="margin:16px 0 6px">İsteklerim</h3><table class="ptab"><tr><th>İstek</th><th>Durum</th></tr>' + satir + '</table>' : '') + '</section>';
  }

  /* ====================================================== YÖNETİM SEKMESİ */
  function bekleyenler() { return V.kisiler.filter(function (k) { return k.durum === 'beklemede'; }); }
  function unvanSec(secili, attr) {
    return '<select ' + attr + ' aria-label="Unvan">' + V.unvanlar.map(function (u) {
      return '<option value="' + hx(u.kod) + '"' + (u.kod === secili ? ' selected' : '') + '>' + hx(u.ad) + '</option>';
    }).join('') + '</select>';
  }
  function zumreSec(secili, attr) {
    return '<select ' + attr + ' aria-label="Zümre"><option value="">—</option>' + V.zumreler.map(function (z) {
      return '<option value="' + z.id + '"' + (z.id === secili ? ' selected' : '') + '>' + hx(z.ad) + '</option>';
    }).join('') + '</select>';
  }

  function kurumSec(attr) {
    var ak = V.kurumlar.filter(function (k) { return k.aktif; });
    if (!ak.length) return '';
    return '<select ' + attr + ' aria-label="Kurum">' + (ak.length > 1 ? '<option value="">Kurum seç</option>' : '') + ak.map(function (k) {
      return '<option value="' + k.id + '">' + hx(k.ad) + '</option>';
    }).join('') + '</select>';
  }

  /* Kurum yöneticisi: yöneticisi olduğu kurumun öğretmenleri ve şubeleri (salt okunur) */
  function bolumKurumum() {
    var km = yonettigimKurumlar();
    if (!km.length) return Y('kurum_gor') ? '<section class="pkart"><h2>Kurumum</h2><p class="pbos">Henüz bir kurumun yöneticisi olarak eklenmedin.</p></section>' : '';
    return km.map(function (kid) {
      var kr = kurum(kid);
      var ogr = V.kuye.filter(function (u) { return u.kurum_id === kid && u.gorev === 'ogretmen'; });
      var sl = U.subeler.filter(function (s) { return s.kurum_id === kid; });
      var satir = sl.map(function (s) {
        var k = U.oturumlar.filter(function (o) { return o.ders_id === s.ders_id; });
        var go = k.find(function (o) { return o.id === s.guncel_oturum_id; });
        var gec = go ? daGecikme(daPlanNo(s.baslangic, k.length), go.no) : '';
        var n = U.ogrenciler.filter(function (o) { return o.sube_id === s.id && o.aktif; }).length;
        var son = U.yoklamalar.filter(function (y) { return y.sube_id === s.id; }).map(function (y) { return y.tarih; }).sort().pop();
        return '<tr><td><b>' + hx(s.ad) + '</b><br><small>' + hx(ders(s.ders_id).ad) + '</small></td><td>' + kisiAd(kisi(s.ogretmen_id)) +
          '</td><td>' + (go ? 'Oturum ' + go.no + (gec ? '<br><small>' + gec + '</small>' : '') : '<span class="pbos">—</span>') +
          '</td><td>' + n + '</td><td>' + (son ? son.split('-').reverse().join('.') : '<span class="pbos">kayıt yok</span>') + '</td></tr>';
      }).join('');
      return '<section class="pkart"><h2>' + hx(kr.ad) + '</h2>' +
        '<div class="psay"><div><b>' + ogr.length + '</b>öğretmen</div><div><b>' + sl.length + '</b>şube</div><div><b>' +
        sl.reduce(function (t, s) { return t + U.ogrenciler.filter(function (o) { return o.sube_id === s.id && o.aktif; }).length; }, 0) + '</b>öğrenci</div></div>' +
        (ogr.length ? '<p class="note">Öğretmenler: ' + ogr.map(function (u) { return kisiAd(kisi(u.kisi_id)); }).join(', ') + '</p>' : '') +
        (satir ? '<table class="ptab"><tr><th>Şube</th><th>Öğretmen</th><th>Oturum</th><th>Öğrenci</th><th>Son ders</th></tr>' + satir + '</table>'
               : '<p class="pbos">Bu kurumda henüz şube yok.</p>') +
        '<div class="ad-duzen"><a class="btn primary" href="rapor.html?kurum=' + kid + '">' + hx(kr.ad) + ' raporları</a></div></section>';
    }).join('');
  }

  /* Bilgi Evleri / Kurum yönetimi: bilgi evi ekle, çıkar/sil, adını değiştir, öğretmen ve yönetici ekle/çıkar */
  function bolumKurumlar() {
    if (!Y('kurum_yonet')) return '';
    var aktifler = V.kisiler.filter(function (k) { return k.durum === 'aktif'; });
    var kutu = V.kurumlar.map(function (kr) {
      var uy = V.kuye.filter(function (u) { return u.kurum_id === kr.id; });
      var subeSay = U.subeler.filter(function (s) { return s.kurum_id === kr.id; }).length;
      var satir = uy.map(function (u) {
        return '<tr><td>' + kisiAd(kisi(u.kisi_id)) + '</td><td>' + (u.gorev === 'yonetici' ? rozet('Kurum yöneticisi') : 'Öğretmen') +
          '</td><td class="act"><button class="btn" type="button" data-a="kurum-uye" data-kurum="' + kr.id + '" data-id="' + u.kisi_id +
          '" data-gorev="' + u.gorev + '" data-ekle="0">Çıkar</button></td></tr>';
      }).join('');
      var ogrSay = uy.filter(function (u) { return u.gorev === 'ogretmen'; }).length;
      return '<details class="kisiyetki" data-kurum="' + kr.id + '"><summary><b>' + hx(kr.ad) + '</b> ' + (kr.aktif ? '' : rozet('Pasif', 'red')) +
        ' <small class="pbos">' + ogrSay + ' öğretmen' + (subeSay ? ' · ' + subeSay + ' şube' : '') + '</small></summary>' +
        '<div class="ad-duzen"><label>Ad <input type="text" data-kr="ad" maxlength="80" value="' + hx(kr.ad) + '"></label>' +
        '<label><input type="checkbox" data-kr="aktif"' + (kr.aktif ? ' checked' : '') + '> Aktif</label>' +
        '<button class="btn primary" type="button" data-a="kurum-kaydet" data-id="' + kr.id + '">Kaydet</button>' +
        '<button class="btn" type="button" data-a="kurum-sil" data-id="' + kr.id + '" data-ad="' + hx(kr.ad) + '" title="Bağlı şube yoksa kalıcı siler">🗑 Bilgi Evini Çıkar</button></div>' +
        (satir ? '<table class="ptab"><tr><th>Kişi</th><th>Görev</th><th></th></tr>' + satir + '</table>' : '<p class="pbos">Bu bilgi evinde henüz öğretmen yok.</p>') +
        '<div class="ad-duzen"><select data-kr="kisi" aria-label="Kişi">' + aktifler.map(function (k) {
          return '<option value="' + k.id + '">' + kisiAd(k) + '</option>'; }).join('') + '</select>' +
        '<select data-kr="gorev" aria-label="Görev"><option value="ogretmen">Öğretmen olarak</option><option value="yonetici">Kurum yöneticisi olarak</option></select>' +
        '<button class="btn primary" type="button" data-a="kurum-uye-ekle" data-kurum="' + kr.id + '">Bilgi Evine Ekle</button></div></details>';
    }).join('');
    return '<section class="pkart" id="bilgi-evleri"><h2>🏫 Bilgi Evleri / Kurumlar (' + V.kurumlar.length + ')</h2><p class="note">Yeni bilgi evi ekleyebilir, mevcut bilgi evini pasife alabilir veya bağlı şubesi olmayan bilgi evini kalıcı olarak çıkarabilirsin. ' +
      'Bir öğretmen birden çok bilgi evinde ders verebilir; her şube bir bilgi evine bağlıdır.</p>' + kutu +
      '<div class="ad-duzen" style="margin-top:12px"><input type="text" id="kurum-yeni" maxlength="80" placeholder="Yeni bilgi evi adı, örnek: Halkalı Bilgi Evi">' +
      '<button class="btn primary" type="button" data-a="kurum-kaydet" data-id="">+ Bilgi Evi Ekle</button></div></section>';
  }

  function bolumBekleyen() {
    if (!Y('uye_onayla')) return '';
    var tam = Y('yetki_yonet'), liste = bekleyenler();
    var satir = liste.map(function (k) {
      var secim = (tam ? unvanSec('ogretmen', 'data-f="unvan"') + ' ' + zumreSec(P.zumre_id, 'data-f="zumre"') + ' ' : '') + kurumSec('data-f="kurum"') + ' ';
      return '<tr><td><b>' + kisiAd(k) + '</b><br><small>' + hx(k.eposta) + '</small></td><td><small>' + hx(tarih(k.olusturma)) + '</small></td><td class="act">' + secim +
        '<button class="btn primary" data-a="onayla" data-id="' + k.id + '" type="button">' + (tam ? 'Onayla' : 'Öğretmen olarak onayla') + '</button> ' +
        '<button class="btn" data-a="durum" data-id="' + k.id + '" data-durum="pasif" type="button">Reddet</button></td></tr>';
    }).join('');
    return '<section class="pkart" id="bekleyenler"><h2>Onay bekleyen hesaplar' + (liste.length ? ' (' + liste.length + ')' : '') + '</h2>' +
      '<p class="note">Siteden hesap açanlar buraya düşer. Onaylanan kişi seçtiğin unvanın yetkileriyle başlar. Tanımadığın bir adı onaylama; reddettiğin hesabı sonra tekrar aktif yapabilirsin.</p>' +
      (satir ? '<table class="ptab"><tr><th>Kişi</th><th>Kayıt tarihi</th><th></th></tr>' + satir + '</table>' : '<p class="pbos">Bekleyen hesap yok.</p>') + '</section>';
  }

  function bolumSecimOnay() {
    if (!Y('ders_onayla')) return '';
    var satir = V.secimler.filter(function (s) {
      return s.durum === 'beklemede' && (Y('yetki_yonet') || ders(s.ders_id).zumre_id === P.zumre_id);
    }).map(function (s) {
      var d = ders(s.ders_id), k = kisi(s.ogretmen_id);
      return '<tr><td><b>' + kisiAd(k) + '</b></td><td>' + hx(d.ad) + ' <small>' + hx(d.sinif) + '</small></td><td class="act">' +
        '<button class="btn primary" data-a="karar" data-id="' + s.id + '" data-onay="1" type="button">Onayla</button> ' +
        '<button class="btn" data-a="karar" data-id="' + s.id + '" data-onay="0" type="button">Reddet</button></td></tr>';
    }).join('');
    return '<section class="pkart"><h2>Ders seçimi onayları</h2>' +
      (satir ? '<table class="ptab"><tr><th>Öğretmen</th><th>Ders</th><th></th></tr>' + satir + '</table>' : '<p class="pbos">Bekleyen ders seçimi yok.</p>') + '</section>';
  }

  function bolumZumre() {
    if (!YH(['zumre_gor', 'uye_onayla'])) return '';
    var tam = Y('yetki_yonet');
    var liste = V.kisiler.filter(function (k) { return k.durum !== 'beklemede' && (tam || k.zumre_id === P.zumre_id); });
    var satir = liste.map(function (k) {
      var dersleri = V.secimler.filter(function (s) { return s.ogretmen_id === k.id && s.durum === 'onaylandi'; })
        .map(function (s) { return hx(ders(s.ders_id).ad); }).join(', ') || '<span class="pbos">ders yok</span>';
      var kl = kurumlarim('ogretmen', k.id).map(function (x) { return hx(kurum(x).ad); });
      if (kl.length) dersleri += '<br><small>🏫 ' + kl.join(', ') + '</small>';
      var islem = '';
      if (Y('uye_onayla') && k.id !== P.id && (tam || !ustYetkili(k))) {
        islem = k.durum === 'pasif'
          ? '<button class="btn" data-a="durum" data-id="' + k.id + '" data-durum="aktif" type="button">Tekrar aktif yap</button>'
          : '<button class="btn" data-a="durum" data-id="' + k.id + '" data-durum="pasif" type="button">Pasif yap</button> ' +
            '<button class="btn" data-a="ogretmen-cikar" data-id="' + k.id + '" data-ad="' + hx(k.ad_soyad || k.eposta) + '" type="button" title="Tüm bilgi evlerinden çıkarıp hesabı pasife alır">Çıkar</button>';
      }
      return '<tr' + (k.durum === 'pasif' ? ' class="pasif"' : '') + '><td><b>' + kisiAd(k) + '</b><br><small>' + hx(k.eposta) + '</small></td><td>' +
        (k.durum === 'aktif' ? rozet(unvanAd(k.unvan) || '—') : durumRozet(k.durum)) + '</td><td>' + dersleri + '</td><td class="act">' + islem + '</td></tr>';
    }).join('');

    var ekleKutu = '';
    if (Y('uye_onayla') || tam) {
      var aktifDers = V.dersler.filter(function (d) { return !dersArsivMi(d) && (tam || d.zumre_id === P.zumre_id); });
      var dersOpt = aktifDers.length
        ? '<label>İlk Ders (isteğe bağlı)<select id="yo-ders"><option value="">Seçilmedi</option>' +
          aktifDers.map(function (d) { return '<option value="' + d.id + '">' + hx(d.ad) + ' (' + hx(d.sinif) + ')</option>'; }).join('') + '</select></label>'
        : '';
      var kurOpt = V.kurumlar.filter(function (k) { return k.aktif; });
      var kurumAlani = kurOpt.length
        ? '<label>Bilgi Evi<select id="yo-kurum"><option value="">Seçilmedi</option>' +
          kurOpt.map(function (k) { return '<option value="' + k.id + '">' + hx(k.ad) + '</option>'; }).join('') + '</select></label>'
        : '';
      var unvanAlani = tam ? '<label>Unvan' + unvanSec('ogretmen', 'id="yo-unvan"') + '</label>' : '';
      var kayitLink = location.origin + location.pathname.replace(/[^/]*$/, '') + 'giris.html';
      ekleKutu = '<div class="ogr-form-kutu" style="margin-bottom:14px">' +
        '<div class="pbas" style="margin-bottom:8px"><b>➕ Yeni Öğretmen Ekle</b><span style="flex:1"></span>' +
        '<button class="btn" type="button" data-a="davet-kopya" data-url="' + hx(kayitLink) + '">📋 Öğretmen Kayıt Linkini Kopyala</button></div>' +
        '<p class="note" style="margin:0 0 10px">Öğretmeni doğrudan buradan ekleyip anında aktif edebilir, bilgi evini ve dersini atayabilirsin (kendi oturumun kapanmaz).</p>' +
        '<div class="ogr-grid">' +
          '<label>Ad Soyad *<input type="text" id="yo-ad" maxlength="80" placeholder="Örn. Ayşe Demir"></label>' +
          '<label>E-posta *<input type="email" id="yo-eposta" maxlength="120" placeholder="ornek@okul.edu.tr"></label>' +
          '<label>Geçici Şifre * (en az 6 karakter)<input type="text" id="yo-sifre" maxlength="64" placeholder="Örn. Bilgievi2026"></label>' +
        '</div>' +
        '<div class="ogr-grid" style="margin-top:10px">' + kurumAlani + dersOpt + unvanAlani + '</div>' +
        '<div class="ad-duzen" style="margin-top:10px">' +
          '<button class="btn primary" type="button" data-a="ogretmen-ekle">+ Öğretmeni Ekle ve Aktif Et</button>' +
          '<span id="yo-durum" class="note" style="margin:0"></span>' +
        '</div></div>';
    }

    return '<section class="pkart" id="ogretmenler"><h2>👩‍🏫 ' + (tam ? 'Öğretmenler' : 'Zümre öğretmenleri') + ' (' + liste.length + ')</h2>' +
      (Y('zumre_gor') ? '<p class="note">Şubelerin katılım ve kazanım raporları için <a href="rapor.html">Raporlar</a>.</p>' : '') +
      ekleKutu +
      (satir ? '<table class="ptab"><tr><th>Kişi</th><th>Unvan / Durum</th><th>Verdiği dersler ve bilgi evi</th><th></th></tr>' + satir + '</table>' : '<p class="pbos">Henüz öğretmen yok.</p>') + '</section>';
  }

  /* Müfredatlar ve Arşiv: aktif müfredatı arşive alma veya arşivden geri çıkarma */
  function bolumMufredatArsiv() {
    if (!YH(['katalog_duzenle', 'yetki_yonet'])) return '';
    var aktifler = V.dersler.filter(function (d) { return !dersArsivMi(d); });
    var arsivler = V.dersler.filter(function (d) { return dersArsivMi(d); });

    function satirYap(d, arsivde) {
      var ogSay = V.secimler.filter(function (s) { return s.ders_id === d.id && s.durum === 'onaylandi'; }).length;
      var subSay = U.subeler.filter(function (s) { return s.ders_id === d.id; }).length;
      var meta = ogSay + ' öğretmen' + (subSay ? ' · ' + subSay + ' şube' : '');
      var arsBilgi = arsivde
        ? '<br><small class="pbos">' + (d.arsiv_tarihi ? 'Arşiv: ' + tarih(d.arsiv_tarihi) : 'Arşivde') + (d.arsiv_notu ? ' · ' + hx(d.arsiv_notu) : '') + '</small>'
        : '';
      return '<tr' + (arsivde ? ' class="pasif"' : '') + '><td><b>' + hx(d.ad) + '</b> ' +
        (arsivde ? rozet('Arşivde', 'bek') : rozet('Aktif', 'ok')) +
        '<br><small>' + hx(d.sinif) + ' · <code>' + hx(d.kod) + '</code></small>' + arsBilgi + '</td>' +
        '<td><small>' + meta + '</small></td>' +
        '<td class="act">' +
          '<a class="btn" href="' + hx(d.kod) + '.html">Müfredatı Aç</a> ' +
          (arsivde
            ? '<button class="btn primary" type="button" data-a="ders-arsiv" data-id="' + d.id + '" data-arsiv="0" data-ad="' + hx(d.ad) + '">♻ Arşivden Çıkar</button>'
            : '<button class="btn" type="button" data-a="ders-arsiv" data-id="' + d.id + '" data-arsiv="1" data-ad="' + hx(d.ad) + '">📦 Arşive Al</button>') +
        '</td></tr>';
    }

    var aktifSatir = aktifler.map(function (d) { return satirYap(d, false); }).join('');
    var arsivSatir = arsivler.map(function (d) { return satirYap(d, true); }).join('');

    return '<section class="pkart" id="mufredat-arsiv"><h2>📚 Müfredatlar ve Arşiv</h2>' +
      '<p class="note">Var olan bir müfredatı arşive aldığında yeni ders seçimi ve yeni şube açma ekranlarında gizlenir; ' +
      '<b>eski şubeler, yoklama kayıtları, kazanımlar ve öğrenci portfolyoları silinmez, eksiksiz korunur.</b> İstediğin zaman arşivden geri çıkarabilirsin.</p>' +
      '<h3 style="margin:12px 0 6px">Aktif Müfredatlar (' + aktifler.length + ')</h3>' +
      (aktifSatir ? '<table class="ptab"><tr><th>Müfredat</th><th>Kullanım</th><th></th></tr>' + aktifSatir + '</table>' : '<p class="pbos">Aktif müfredat yok.</p>') +
      '<h3 style="margin:16px 0 6px">Arşivdeki Müfredatlar (' + arsivler.length + ')</h3>' +
      (arsivSatir ? '<table class="ptab"><tr><th>Müfredat</th><th>Kullanım</th><th></th></tr>' + arsivSatir + '</table>' : '<p class="pbos">Henüz arşive alınmış müfredat yok.</p>') +
      '</section>';
  }

  function bolumGenel() {
    if (!Y('tum_gor')) return '';
    var h = V.zumreler.map(function (z) {
      var ogr = V.kisiler.filter(function (k) { return k.zumre_id === z.id && k.durum === 'aktif' && daYetki(k, 'ders_sec'); });
      var drs = V.dersler.filter(function (d) { return d.zumre_id === z.id; });
      var esl = V.secimler.filter(function (s) { return s.durum === 'onaylandi' && drs.some(function (d) { return d.id === s.ders_id; }); });
      var satir = drs.map(function (d) {
        var kim = esl.filter(function (s) { return s.ders_id === d.id; }).map(function (s) { return kisiAd(kisi(s.ogretmen_id)); }).join(', ');
        return '<tr><td><b>' + hx(d.ad) + '</b> <small>' + hx(d.sinif) + '</small></td><td>' + (kim || '<span class="pbos">öğretmen yok</span>') + '</td></tr>';
      }).join('');
      return '<h3 style="margin:14px 0 6px">' + hx(z.ad) + ' zümresi</h3>' +
        '<div class="psay"><div><b>' + ogr.length + '</b>öğretmen</div><div><b>' + drs.length + '</b>ders</div><div><b>' + esl.length + '</b>onaylı ders ataması</div></div>' +
        (satir ? '<table class="ptab"><tr><th>Ders</th><th>Veren öğretmenler</th></tr>' + satir + '</table>' : '');
    }).join('');
    return '<section class="pkart"><h2>Genel bakış</h2><p class="note">Yoklama, katılım ve kazanım raporları için <a href="rapor.html">Raporlar</a> sayfasına bak. Dijital portfolyo sonraki aşamada eklenecek.</p>' + h + '</section>';
  }

  /* Yetki kutucukları: gruplara ayrılmış onay kutuları */
  function yetkiKutulari(secili, attr, kilitli) {
    return '<div class="ykutu">' + ['ogretmen', 'yonetim', 'gelistirici'].map(function (g) {
      return '<fieldset><legend>' + GRUP_AD[g] + '</legend>' + V.yetkiler.filter(function (y) { return y.grup === g; }).map(function (y) {
        var on = secili.indexOf(y.kod) >= 0, kilit = kilitli && kilitli.indexOf(y.kod) >= 0;
        return '<label title="' + hx(y.aciklama) + '"><input type="checkbox" ' + attr + ' value="' + hx(y.kod) + '"' + (on ? ' checked' : '') +
          (kilit ? ' disabled' : '') + '> ' + hx(y.ad) + '</label>';
      }).join('') + '</fieldset>';
    }).join('') + '</div>';
  }
  function bolumKisiler() {
    if (!Y('yetki_yonet')) return '';
    var satir = V.kisiler.map(function (k) {
      var kendim = k.id === P.id, ad = (k.yetkiler || []).length;
      return '<details class="kisiyetki" data-kisi="' + k.id + '"><summary><b>' + kisiAd(k) + '</b> <small>' + hx(k.eposta) + '</small> ' +
        (k.durum === 'aktif' ? rozet(unvanAd(k.unvan) || 'unvansız') : durumRozet(k.durum)) + ' <small class="pbos">' + ad + ' yetki</small></summary>' +
        '<div class="ad-duzen"><label>Durum <select data-k="durum"' + (kendim ? ' disabled' : '') + '>' + Object.keys(HESAP_AD).map(function (d) {
          return '<option value="' + d + '"' + (d === k.durum ? ' selected' : '') + '>' + HESAP_AD[d] + '</option>';
        }).join('') + '</select></label><label>Unvan ' + unvanSec(k.unvan, 'data-k="unvan"') + '</label><label>Zümre ' + zumreSec(k.zumre_id, 'data-k="zumre"') + '</label></div>' +
        '<p class="note">Unvanı değiştirince o unvanın hazır yetkileri işaretlenir; istersen tek tek değiştir, sonra kaydet.</p>' +
        yetkiKutulari(k.yetkiler || [], 'data-k="yetki"', kendim ? ['yetki_yonet'] : null) +
        '<button class="btn primary" type="button" data-a="yetki-kaydet" data-id="' + k.id + '">' + hx(k.ad_soyad || k.eposta) + ' için kaydet</button></details>';
    }).join('');
    return '<section class="pkart"><h2>Kişiler, unvanlar ve yetkiler</h2><p class="note">Bir kişinin üstüne tıkla: unvanını, zümresini ve yetkilerini değiştir. ' +
      'Kişi yalnızca işaretli yetkilerin bölümlerini görür; veritabanı da aynı yetkilere göre izin verir. Kendi tam yetkini kaldıramazsın.</p>' + satir + '</section>';
  }
  function bolumUnvanlar() {
    if (!Y('yetki_yonet')) return '';
    var satir = V.unvanlar.map(function (u) {
      return '<details class="kisiyetki" data-unvan="' + hx(u.kod) + '"><summary><b>' + hx(u.ad) + '</b> <small class="pbos">' + u.yetkiler.length + ' yetki</small></summary>' +
        '<div class="ad-duzen"><label>Ad <input type="text" data-u="ad" maxlength="40" value="' + hx(u.ad) + '"></label></div>' +
        yetkiKutulari(u.yetkiler, 'data-u="yetki"') +
        '<button class="btn primary" type="button" data-a="unvan-kaydet" data-kod="' + hx(u.kod) + '">Şablonu kaydet</button></details>';
    }).join('');
    return '<section class="pkart"><h2>Unvan şablonları</h2><p class="note">Unvan, hazır bir yetki setidir. Şablonu değiştirmek o unvandaki kişilerin yetkisini değiştirmez; yalnızca yeni atamalarda kullanılır.</p>' + satir +
      '<details class="kisiyetki" data-unvan=""><summary><b>Yeni unvan ekle</b></summary><div class="ad-duzen"><label>Ad <input type="text" data-u="ad" maxlength="40" placeholder="Örnek: Rehber öğretmen"></label></div>' +
      yetkiKutulari([], 'data-u="yetki"') + '<button class="btn primary" type="button" data-a="unvan-kaydet" data-kod="">Unvanı ekle</button></details></section>';
  }

  function bolumKayit() {
    if (!Y('kayit_gor') || !V.kayit.length) return '';
    var NE = { hesap_durumu: 'Hesap durumu değişti', yetki_ver: 'Yetki değişti', unvan_kaydet: 'Unvan şablonu kaydedildi',
      ders_secimi_karar: 'Ders seçimi karara bağlandı', ilk_yonetici: 'Sistem kuruldu', rol_ver: 'Rol değişti (eski sistem)', yonetici_yap: 'Yöneticilik değişti (eski sistem)',
      kurum_kaydet: 'Bilgi evi kaydedildi', kurum_sil: 'Bilgi evi çıkarıldı', kuruma_ekle: 'Bilgi evine eklendi', kurumdan_cikar: 'Bilgi evinden çıkarıldı',
      ogretmen_ekle: 'Yeni öğretmen eklendi', ogretmen_cikar: 'Öğretmen çıkarıldı',
      ders_arsivle: 'Müfredat arşive alındı', ders_arsiv_cikar: 'Müfredat arşivden çıkarıldı' };
    var adlar = function (l) { return (l || []).map(function (c) { return hx(yetki(c).ad); }).join(', '); };
    var satir = V.kayit.map(function (r) {
      var kim = r.kim ? kisiAd(kisi(r.kim)) : 'Kurulum', a = r.ayrinti || {}, ayr = '';
      if (r.ne === 'hesap_durumu') ayr = kisiAd(kisi(r.hedef)) + ': ' + hx(HESAP_AD[a.eski] || a.eski) + ' → ' + hx(HESAP_AD[a.yeni] || a.yeni) + (a.unvan ? ' (' + hx(unvanAd(a.unvan)) + ')' : '');
      else if (r.ne === 'yetki_ver') ayr = kisiAd(kisi(r.hedef)) + ': ' + hx(unvanAd(a.yeni_unvan) || '—') +
        ((a.eklenen || []).length ? ' · eklendi: ' + adlar(a.eklenen) : '') + ((a.cikan || []).length ? ' · çıkarıldı: ' + adlar(a.cikan) : '');
      else if (r.ne === 'unvan_kaydet' || r.ne === 'kurum_kaydet' || r.ne === 'kurum_sil') ayr = hx(a.ad || r.hedef);
      else if (r.ne === 'ogretmen_ekle' || r.ne === 'ogretmen_cikar') ayr = hx(a.ad || a.eposta || r.hedef);
      else if (r.ne === 'ders_arsivle' || r.ne === 'ders_arsiv_cikar') ayr = hx(a.ad || a.kod || r.hedef) + (a.not ? ' · ' + hx(a.not) : '');
      else if (r.ne === 'ders_secimi_karar') ayr = kisiAd(kisi(a.ogretmen)) + ' · ' + hx(ders(a.ders).ad) + ' · ' + (a.onay ? 'onaylandı' : 'reddedildi');
      return '<tr><td><small>' + new Date(r.zaman).toLocaleString('tr-TR') + '</small></td><td>' + kim + '</td><td>' + hx(NE[r.ne] || r.ne) + '</td><td>' + ayr + '</td></tr>';
    }).join('');
    return '<section class="pkart"><h2>Son işlemler</h2><table class="ptab"><tr><th>Zaman</th><th>Kim</th><th>İşlem</th><th>Ayrıntı</th></tr>' + satir + '</table></section>';
  }

  /* ====================================================== YAZILIM GELİŞTİRİCİ SEKMESİ */
  function bolumGelistirici() {
    if (!daYetki(GERCEK, 'gelistirici')) return '';
    var dugme = function (kod, ad) {
      var on = ONIZ && (P.unvan === kod || (kod === 'beklemede' && P.durum === 'beklemede'));
      return '<button class="btn' + (on ? ' primary' : '') + '" type="button" data-oniz="' + hx(kod) + '">' + hx(ad) + ' gözüyle</button>';
    };
    return '<section class="pkart gelistirici"><h2>Önizleme</h2><p class="note">Paneli, Sınıflarım ve Raporlar sayfalarını bir unvanın gözüyle aç. ' +
      'Başka hesaba girilmez, hiçbir şey kaydedilmez; bu bölümü yalnızca geliştirici yetkisi olanlar görür.</p><div class="ad-duzen">' +
      V.unvanlar.map(function (u) { return dugme(u.kod, u.ad); }).join('') + dugme('beklemede', 'Onay bekleyen') +
      (ONIZ ? '<button class="btn" type="button" data-oniz="">Kendi görünümüm</button>' : '') + '</div></section>';
  }
  function bolumOneriYonetim() {
    if (!Y('oneri_yonet')) return '';
    var satir = V.oneriler.map(function (g) {
      var k = kisi(g.gonderen);
      return '<tr><td><b>' + hx(g.konu) + '</b><br><small>' + kisiAd(k) + ' · ' + gbTarih(g.olusturma) + (g.sayfa ? ' · ' + hx(g.sayfa) : '') + '</small>' +
        (g.aciklama ? '<div class="gbacik">' + hx(g.aciklama) + '</div>' : '') + '</td><td><select data-gb-durum="' + g.id + '" aria-label="Durum">' +
        Object.keys(GB_AD).map(function (d) { return '<option value="' + d + '"' + (d === g.durum ? ' selected' : '') + '>' + GB_AD[d] + '</option>'; }).join('') +
        '</select></td><td><input type="text" data-gb-yanit="' + g.id + '" maxlength="1000" value="' + hx(g.yanit || '') + '" placeholder="Kısa yanıt"></td>' +
        '<td class="act"><button class="btn" type="button" data-a="gb-yanitla" data-id="' + g.id + '">Kaydet</button></td></tr>';
    }).join('');
    var yeni = V.oneriler.filter(function (g) { return g.durum === 'yeni'; }).length;
    return '<section class="pkart"><h2>Gelen öneriler' + (yeni ? ' (' + yeni + ' yeni)' : '') + '</h2><p class="note">Öğretmenlerin gönderdiği istekler. Gönderen kendi isteğinin durumunu ve yanıtını görür.</p>' +
      (satir ? '<table class="ptab"><tr><th>İstek</th><th>Durum</th><th>Yanıt</th><th></th></tr>' + satir + '</table>' : '<p class="pbos">Henüz öneri gelmedi.</p>') + '</section>';
  }
  function bolumSistem() {
    if (!Y('gelistirici')) return '';
    var say = function (f) { return V.kisiler.filter(f).length; };
    var surum = (document.querySelector('script[src*="js/hesap.js"]') || {}).src || '';
    surum = (surum.match(/[?&]v=([\w]+)/) || [])[1] || '—';
    var katalog = V.yetkiler.map(function (y) {
      return '<tr><td><code>' + hx(y.kod) + '</code></td><td>' + hx(y.ad) + '</td><td>' + GRUP_AD[y.grup] + '</td><td><small>' + hx(y.aciklama) + '</small></td><td>' +
        say(function (k) { return daYetki(k, y.kod); }) + '</td></tr>';
    }).join('');
    return '<section class="pkart"><h2>Sistem</h2>' +
      '<div class="psay"><div><b>' + say(function (k) { return k.durum === 'aktif'; }) + '</b>aktif hesap</div><div><b>' + say(function (k) { return k.durum === 'beklemede'; }) +
      '</b>onay bekleyen</div><div><b>' + say(function (k) { return k.durum === 'pasif'; }) + '</b>pasif</div><div><b>' + V.oneriler.length + '</b>öneri</div></div>' +
      '<p class="note">Site sürümü: <code>' + hx(surum) + '</code> · Mimari belgesi ve değişiklik günlüğü: <code>docs/MIMARI.md</code> (GitHub deposu). ' +
      'Kişi sayıları senin görebildiğin hesaplardır.</p>' +
      '<p class="note"><b>Bağlantı bekçisi:</b> ' + (V.baglanti ? 'son deneme ' + tarih(V.baglanti.zaman) + ', ' + V.baglanti.toplam + ' bağlantı, ' +
        V.baglanti.sorunlu + ' sorunlu.' : 'rapor henüz yok (GitHub her pazartesi çalıştırır).') +
      ' <b>Katalog:</b> ' + (!V.katalog ? 'bu hesap eşitlemez.' : V.katalog.durum === 'ayni' ? 'veritabanı sitedeki son hâliyle aynı.'
        : V.katalog.durum === 'esitlendi' ? 'az önce eşitlendi.' : 'eşitlenemedi: ' + hx(V.katalog.mesaj)) +
      (V.alan ? ' <b>Sunumlar:</b> ' + V.alan.adet + ' dosya, ' + mb(V.alan.bayt) + ' / ' + mb(V.alan.sinir) + ' (ücretsiz plan).' : '') + '</p>' +
      '<h3 style="margin:14px 0 6px">Yetki kataloğu</h3><table class="ptab"><tr><th>Kod</th><th>Ad</th><th>Panel</th><th>Ne sağlar</th><th>Kişi</th></tr>' + katalog + '</table></section>';
  }

  /* ---------- Düğmeler */
  function sonra(p) { return p.then(yukle).catch(function (e) { hata(e); yukle(); }); }
  function isaretli(kap, attr) {
    return Array.prototype.map.call(kap.querySelectorAll('input[' + attr + ']:checked'), function (i) { return i.value; });
  }
  function kodUret(ad) {
    var m = { 'ç': 'c', 'ğ': 'g', 'ı': 'i', 'i̇': 'i', 'ö': 'o', 'ş': 's', 'ü': 'u' };
    return ad.toLocaleLowerCase('tr-TR').replace(/[çğıöşü]/g, function (c) { return m[c]; })
      .replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').replace(/^([0-9])/, 'u_$1').slice(0, 30) || 'unvan';
  }

  kok.addEventListener('click', function (e) {
    var t = e.target.closest('[data-sekme]');
    if (t) { e.preventDefault(); sekmeAc(t.dataset.sekme); return; }
    var o = e.target.closest('button[data-oniz]');
    if (o && daYetki(GERCEK, 'gelistirici')) {
      var k = o.dataset.oniz, deger = null;
      if (k === 'beklemede') deger = { ad: 'Onay bekleyen', durum: 'beklemede', unvan: null, yetkiler: [] };
      else if (k) { var u = unvan(k); if (u) deger = { ad: u.ad, durum: 'aktif', unvan: u.kod, yetkiler: u.yetkiler }; }
      try { if (deger) sessionStorage.setItem('da_onizleme', JSON.stringify(deger)); else daOnizBitir(); } catch (x) {}
      location.hash = ''; location.reload(); return;
    }
    var b = e.target.closest('button[data-a]');
    if (!b || ONIZ) return;
    var a = b.dataset.a, id = b.dataset.id;
    if (a === 'cikis') { daOnizBitir(); sb.auth.signOut().then(function () { location.replace('giris.html'); }); return; }
    if (a === 'ad') {
      var v = document.getElementById('ad-yeni').value.trim();
      sonra(sec(sb.from('profiller').update({ ad_soyad: v }).eq('id', P.id).select()));
      return;
    }
    if (a === 'davet-kopya') {
      var uUrl = b.dataset.url || (location.origin + location.pathname.replace(/[^/]*$/, '') + 'giris.html');
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(uUrl).then(function () {
          var eski = b.textContent; b.textContent = 'Link Kopyalandı ✓';
          setTimeout(function () { b.textContent = eski; }, 1800);
        }, function () { prompt('Öğretmen kayıt bağlantısı:', uUrl); });
      } else { prompt('Öğretmen kayıt bağlantısı:', uUrl); }
      return;
    }
    b.disabled = true;
    if (a === 'sec') sonra(sec(sb.from('ogretmen_ders').insert({ ogretmen_id: P.id, ders_id: id }).select('id')));
    else if (a === 'secim-geri') sonra(sec(sb.from('ogretmen_ders').delete().eq('id', id).select('id')));
    else if (a === 'durum') sonra(rpc('hesap_durumu', { hedef: id, yeni_durum: b.dataset.durum }));
    else if (a === 'ogretmen-cikar') {
      var oad = b.dataset.ad || 'Bu öğretmen';
      if (!confirm('“' + oad + '” tüm bilgi evlerinden çıkarılıp hesabı pasife alınsın mı?\n\nEski şube, yoklama ve öğrenci kayıtları korunur.')) { b.disabled = false; return; }
      sonra(rpc('ogretmen_cikar', { p_kisi: id }).catch(function (err) {
        if (String(err && err.message || '').indexOf('ogretmen_cikar') >= 0) {
          return rpc('hesap_durumu', { hedef: id, yeni_durum: 'pasif' });
        }
        throw err;
      }));
    }
    else if (a === 'ogretmen-ekle') {
      var yAd = (document.getElementById('yo-ad').value || '').trim();
      var yEp = (document.getElementById('yo-eposta').value || '').trim().toLowerCase();
      var ySf = (document.getElementById('yo-sifre').value || '').trim();
      var yKrEl = document.getElementById('yo-kurum'), yKr = yKrEl ? yKrEl.value : '';
      var yDrEl = document.getElementById('yo-ders'), yDr = yDrEl ? yDrEl.value : '';
      var yUnEl = document.getElementById('yo-unvan'), yUn = yUnEl ? yUnEl.value : 'ogretmen';
      var yDur = document.getElementById('yo-durum');
      if (yAd.length < 2) { alert('Öğretmenin adını ve soyadını yaz.'); b.disabled = false; return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(yEp)) { alert('Geçerli bir e-posta adresi yaz.'); b.disabled = false; return; }
      if (ySf.length < 6) { alert('Geçici şifre en az 6 karakter olmalıdır.'); b.disabled = false; return; }
      if (yDur) yDur.textContent = 'Öğretmen hesabı oluşturuluyor…';
      var tmpSb = window.supabase.createClient(DA_AYAR.url, DA_AYAR.key, {
        auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: 'da_tmp_reg_' + Date.now() }
      });
      sonra(tmpSb.auth.signUp({ email: yEp, password: ySf, options: { data: { ad_soyad: yAd } } }).then(function (res) {
        if (res.error) throw res.error;
        var uid = res.data && res.data.user ? res.data.user.id : null;
        if (!uid) throw new Error('Hesap oluşturulamadı; e-posta zaten kayıtlı olabilir.');
        return new Promise(function (ok) { setTimeout(ok, 450); }).then(function () {
          return rpc('ogretmen_kurum_ve_ders_ata', {
            p_kisi: uid, p_ad_soyad: yAd, p_kurum: yKr || null, p_ders: yDr || null, p_unvan: yUn || 'ogretmen', p_zumre: P.zumre_id || null
          }).catch(function (err) {
            if (String(err && err.message || '').indexOf('ogretmen_kurum_ve_ders_ata') >= 0) {
              return rpc('hesap_durumu', { hedef: uid, yeni_durum: 'aktif', p_unvan: yUn || 'ogretmen', p_zumre: P.zumre_id || null })
                .then(function () { if (yKr) return rpc('kurum_uyelik', { p_kurum: yKr, p_kisi: uid, p_gorev: 'ogretmen', p_ekle: true }); });
            }
            throw err;
          });
        });
      }).then(function () {
        alert('Öğretmen eklendi ve aktif edildi ✓\n\nAd Soyad: ' + yAd + '\nE-posta: ' + yEp + '\nGeçici Şifre: ' + ySf + '\n\nBu bilgileri öğretmene iletebilirsin (ilk girişte şifresini değiştirebilir).');
      }));
    }
    else if (a === 'onayla') {
      var tr = b.closest('tr'), u1 = tr.querySelector('select[data-f="unvan"]'), z1 = tr.querySelector('select[data-f="zumre"]');
      var k1 = tr.querySelector('select[data-f="kurum"]');
      sonra(rpc('hesap_durumu', { hedef: id, yeni_durum: 'aktif', p_unvan: u1 ? u1.value : 'ogretmen', p_zumre: z1 && z1.value ? z1.value : null })
        .then(function () { if (k1 && k1.value) return rpc('kurum_uyelik', { p_kurum: k1.value, p_kisi: id, p_gorev: 'ogretmen', p_ekle: true }); }));
    }
    else if (a === 'kurum-kaydet') {
      var dk = b.closest('details');
      var kad = dk ? dk.querySelector('[data-kr="ad"]').value : document.getElementById('kurum-yeni').value;
      if (!kad.trim()) { alert('Bilgi evi / kurum adını yaz.'); b.disabled = false; return; }
      sonra(rpc('kurum_kaydet', { p_id: id || null, p_ad: kad, p_aktif: dk ? dk.querySelector('[data-kr="aktif"]').checked : true }));
    }
    else if (a === 'kurum-sil') {
      var kAd = b.dataset.ad || 'Bu bilgi evi';
      if (!confirm('“' + kAd + '” bilgi evini kalıcı olarak çıkarmak istiyor musun?\n\nNot: Bağlı şubesi varsa veri güvenliği için silmeye izin verilmez; o durumda Aktif kutusunu kaldırıp pasife alabilirsin.')) { b.disabled = false; return; }
      sonra(rpc('kurum_sil', { p_id: id }));
    }
    else if (a === 'ders-arsiv') {
      var arsivAl = b.dataset.arsiv === '1', dAd = b.dataset.ad || 'Bu müfredat';
      var not = null;
      if (arsivAl) {
        not = prompt('“' + dAd + '” müfredatını arşive alıyorsun.\nİsteğe bağlı arşiv notu yaz (ör. 2025-2026 dönemi tamamlandı):', '');
        if (not === null) { b.disabled = false; return; }
      } else {
        if (!confirm('“' + dAd + '” müfredatını arşivden çıkarıp tekrar aktif etmek istiyor musun?')) { b.disabled = false; return; }
      }
      sonra(rpc('ders_arsivle', { p_ders_id: id, p_arsiv: arsivAl, p_not: not || null }));
    }
    else if (a === 'kurum-uye') sonra(rpc('kurum_uyelik', { p_kurum: b.dataset.kurum, p_kisi: id, p_gorev: b.dataset.gorev, p_ekle: b.dataset.ekle === '1' }));
    else if (a === 'kurum-uye-ekle') {
      var dd = b.closest('details');
      sonra(rpc('kurum_uyelik', { p_kurum: b.dataset.kurum, p_kisi: dd.querySelector('[data-kr="kisi"]').value,
        p_gorev: dd.querySelector('[data-kr="gorev"]').value, p_ekle: true }));
    }
    else if (a === 'karar') sonra(rpc('ders_secimi_karar', { secim: id, onay: b.dataset.onay === '1' }));
    else if (a === 'yetki-kaydet') {
      var d = b.closest('details'), yl = isaretli(d, 'data-k="yetki"');
      if (id === P.id && yl.indexOf('yetki_yonet') < 0) yl.push('yetki_yonet');
      sonra(rpc('yetki_ver', {
        hedef: id, p_unvan: d.querySelector('[data-k="unvan"]').value || null, p_yetkiler: yl,
        p_zumre: d.querySelector('[data-k="zumre"]').value || null,
        p_durum: id === P.id ? 'aktif' : d.querySelector('[data-k="durum"]').value
      }).then(function () { if (id === P.id) location.reload(); }));
    }
    else if (a === 'unvan-kaydet') {
      var du = b.closest('details'), adU = du.querySelector('[data-u="ad"]').value.trim();
      if (adU.length < 2) { alert('Unvanın adını yaz.'); b.disabled = false; return; }
      var kod = b.dataset.kod || kodUret(adU);
      if (!b.dataset.kod && unvan(kod)) { alert('Bu adla bir unvan zaten var.'); b.disabled = false; return; }
      sonra(rpc('unvan_kaydet', { p_kod: kod, p_ad: adU, p_yetkiler: isaretli(du, 'data-u="yetki"') }));
    }
    else if (a === 'gb-gonder') {
      var konu = document.getElementById('gb-konu').value.trim();
      if (konu.length < 2) { alert('Konuyu yaz.'); b.disabled = false; return; }
      sonra(sec(sb.from('geri_bildirim').insert({
        konu: konu, aciklama: document.getElementById('gb-aciklama').value.trim(),
        sayfa: document.getElementById('gb-sayfa').value.trim()
      }).select('id')).then(function () { alert('İsteğin gönderildi. Durumunu bu bölümden takip edebilirsin.'); }));
    }
    else if (a === 'gb-yanitla') {
      sonra(rpc('geri_bildirim_yanitla', {
        gb: id, yeni_durum: kok.querySelector('select[data-gb-durum="' + id + '"]').value,
        yeni_yanit: kok.querySelector('input[data-gb-yanit="' + id + '"]').value.trim()
      }));
    }
  });
  /* Unvan seçilince o unvanın hazır yetkilerini işaretle (kaydetmeden önce değiştirilebilir) */
  kok.addEventListener('change', function (e) {
    var t = e.target;
    if (ONIZ || t.dataset.k !== 'unvan') return;
    var u = unvan(t.value), d = t.closest('details');
    if (!u || !d) return;
    d.querySelectorAll('input[data-k="yetki"]').forEach(function (i) {
      if (!i.disabled) i.checked = u.yetkiler.indexOf(i.value) >= 0;
    });
  });
}
