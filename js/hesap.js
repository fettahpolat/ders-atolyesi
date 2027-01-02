/* Ders Atölyesi · giriş ve panel (Öğretmen / Yönetim / Yazılım geliştirici sekmeleri)
   Yetkileri veritabanındaki kurallar uygular; bu dosya yalnızca ekranı çizer. */

var HESAP_AD = { beklemede: 'Onay bekliyor', aktif: 'Aktif', pasif: 'Pasif' };
var GRUP_AD = { ogretmen: 'Öğretmen', yonetim: 'Yönetim', gelistirici: 'Yazılım geliştirici' };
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
  var geri = daGeriTemiz(new URLSearchParams(location.search).get('geri')) || 'panel.html';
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

    /* Yalnız ilk tıklama sayılır (6.92): cevap gelene kadar düğme kapalıdır. is() true dönerse kapalı kalır, sayfa değişiyordur. */
    function tekTik(f, is) {
      var d = f.querySelector('[type=submit]'); if (d.disabled) return; d.disabled = true;
      is().then(function (k) { if (k !== true) d.disabled = false; }, function (er) { d.disabled = false; yaz(hataMetni(er), true); });
    }
    document.getElementById('f-giris').onsubmit = function (e) {
      e.preventDefault();
      var f = e.target; yaz('Giriş yapılıyor…');
      tekTik(f, function () { return sb.auth.signInWithPassword({ email: f.eposta.value.trim(), password: f.sifre.value })
        .then(function (r) {
          if (r.error) { yaz(hataMetni(r.error), true); return; }
          /* Rol sorulmaz: her giriş varsayılan rolle başlar (panelde rolKur), sonra sol menüdeki Rolüm'den değişir */
          daRolSil();
          location.replace('panel.html?rolsec=1' + (geri !== 'panel.html' ? '&geri=' + encodeURIComponent(geri) : '')); return true;
        }); });
    };
    document.getElementById('f-kayit').onsubmit = function (e) {
      e.preventDefault();
      var f = e.target; yaz('Hesap açılıyor…');
      tekTik(f, function () { return sb.auth.signUp({
        email: f.eposta.value.trim(), password: f.sifre.value,
        options: { data: { ad_soyad: f.ad.value.trim() }, emailRedirectTo: daKok() + 'panel.html' }
      }).then(function (r) {
        if (r.error) { yaz(hataMetni(r.error), true); return; }
        f.reset();
        if (r.data && r.data.session) { location.replace('panel.html'); return true; }
        yaz('Hesabın açıldı. Onaylanınca derslerini seçebilirsin.');
      }); });
    };
    document.getElementById('f-unuttum').onsubmit = function (e) {
      e.preventDefault();
      var f = e.target; yaz('Gönderiliyor…');
      tekTik(f, function () { return sb.auth.resetPasswordForEmail(f.eposta.value.trim(), { redirectTo: daKok() + 'giris.html?yeni=1' })
        .then(function (r) {
          if (r.error) { yaz(hataMetni(r.error), true); return; }
          yaz('Bu e-postayla bir hesap varsa şifre yenileme bağlantısı gönderildi.');
        }); });
    };
    document.getElementById('f-yeni').onsubmit = function (e) {
      e.preventDefault();
      var f = e.target; yaz('Kaydediliyor…');
      tekTik(f, function () { return sb.auth.updateUser({ password: f.sifre.value }).then(function (r) {
        if (r.error) { yaz(hataMetni(r.error), true); return; }
        yaz('Şifren değişti. Panele yönlendiriliyorsun…');
        setTimeout(function () { location.replace('panel.html'); }, 1200); return true;
      }); });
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
  /* Rol: kişinin görebildiği paneller (ROLLER) ve şu an seçili olan (ROL). BOLUM: her panelde açık olan bölüm. */
  var ROLLER = [], ROL = '', BOLUM = {};
  var QS = new URLSearchParams(location.search);
  var ROLSEC = QS.get('rolsec') === '1';
  var GERI = daGeriTemiz(QS.get('geri'));
  if (GERI === 'panel.html') GERI = '';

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
    if (window.daIdariTazele) daIdariTazele();
    var dersQ = sec(sb.from('dersler').select('*').order('sira')) // kurum_turu 53 ile gelir; yoksa daDersTuru koddan bulur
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
      sec(sb.from('kurumlar').select('id, ad, aktif, tur').order('ad'))
        .catch(function () { return sec(sb.from('kurumlar').select('id, ad, aktif').order('ad')); }).catch(function () { return []; }),
      sec(sb.from('kurum_uyeleri').select('kurum_id, kisi_id, gorev')).catch(function () { return []; }),
      // 13: paneller, modüller, akademik takvim (tablo yoksa null: panel eski düzenle açılır)
      sec(sb.from('paneller').select('kod, ad, aciklama, yetkiler, aktif, sira, yerlesik').order('sira')).catch(function () { return null; }),
      sec(sb.from('sistem_modulleri').select('kod, ad, aciklama, panel, yetki, aktif, baglanti, sira, yerlesik').order('sira')).catch(function () { return []; }),
      sec(sb.from('takvim_olaylari').select('id, baslangic, bitis, tur, ad, ders_yok, ders_var, yerine_gun, kurum_id, sube_id, donem_id').order('baslangic'))
        .catch(function () { return sec(sb.from('takvim_olaylari').select('id, baslangic, bitis, tur, ad, ders_yok, kurum_id, sube_id, donem_id').order('baslangic')); })
        .catch(function () { return null; }),
      sec(sb.from('yetkiler').select('kod, yerlesik')).catch(function () { return []; }),
      // 20: eğitim yılları ve olay türleri (tablo yoksa turler null: takvim eski düzenle çalışır)
      sec(sb.from('donemler').select('id, ad, baslangic, bitis, aktif').order('baslangic')).catch(function () { return []; }),
      sec(sb.from('takvim_turleri').select('kod, ad, renk, ders_yok, sira, yerlesik').order('sira')).catch(function () { return null; })
    ];
    return Promise.all(isler).then(function (a) {
      V = { zumreler: a[0], dersler: a[1], secimler: a[2], kisiler: a[3], kayit: a[4], oneriler: a[5], subeler: a[6],
            yetkiler: a[7], unvanlar: a[8], kurumlar: a[9], kuye: a[10], paneller: a[11], moduller: a[12] || [], olaylar: a[13],
            donemler: a[15] || [], turler: a[16], adlar: {}, oturumlar: [] };
      (a[14] || []).forEach(function (x) { var y = V.yetkiler.find(function (z) { return z.kod === x.kod; }); if (y) y.yerlesik = x.yerlesik; });
      return Promise.all([idariCek(), kurumIstekGetir(), subeIstekGetir(), daProgramGetir(P).then(function (m) { V.program = m; })]);
    }).then(function () {
      var dIds = V.subeler.map(function (x) { return x.ders_id; });
      if (!dIds.length) return;
      return sec(sb.from('oturumlar').select('id, ders_id, kod, no, baslik').in('ders_id', dIds).order('no'))
        .then(function (o) { V.oturumlar = o; }, function () {});
    }).then(function () {
      if (ONIZ) onizSuz(); else rolKur();
      return daKurumGetir(P).then(function (K) { V.K = K; V.kurumSec = K.id; V.kurumYok = !!K.yok; V.kurumBek = daKurumBekleyen(K); }); // sol menüdeki kurum (50)
    }).then(function () {
      /* Girişten gelen kişi doğrudan istediği sayfaya döner */
      if (!ONIZ && ROLSEC && GERI && GERCEK.durum === 'aktif') { location.replace(GERI); return new Promise(function () {}); }
      return Promise.all([uyariVerisi(), baglantiRaporu(), katalogEsitle(), sunumAlani(), mesajOzeti(), cevrimiciOzeti(), denetimOzeti()]);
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

  /* 50: öğretmenlerin onay bekleyen kurum istekleri (işlev yoksa null: bölüm çıkmaz) */
  function kurumIstekGetir() {
    V.kistek = null;
    if (ONIZ || !daHerhangi(GERCEK, ['uye_onayla', 'kurum_yonet', 'yetki_yonet'])) return Promise.resolve();
    return sb.rpc('kurum_istekleri_bekleyen').then(function (r) { if (!r.error) V.kistek = r.data || []; }, function () {});
  }
  /* 70: öğretmenlerin şube açma ve silme istekleri; yalnız karar verebildiklerim gelir (işlev yoksa null: bölüm çıkmaz) */
  function subeIstekGetir() {
    V.sistek = null;
    if (ONIZ || !daHerhangi(GERCEK, ['sube_yonet', 'yetki_yonet'])) return Promise.resolve();
    return sb.rpc('sube_istekleri_bekleyen').then(function (r) { if (!r.error) V.sistek = r.data || []; }, function () {});
  }
  function kurumIstekleri() { return (V.kistek || []).filter(function (x) { return x.hesap === 'aktif'; }); }
  function kurumIstekKarar() { return YH(['uye_onayla', 'kurum_yonet', 'yetki_yonet']); }
  function seciliSubeler() { return V.kurumSec ? V.subeler.filter(function (s) { return s.kurum_id === V.kurumSec; }) : V.subeler; }

  /* ====================================================== UYARI KUTUSU VERİSİ
     Hepsi kişinin kendi satır kurallarıyla okunur: öğretmen yalnız kendi şubelerini,
     zümre başkanı zümresini, koordinatör hepsini görür. Hata olursa panel yine açılır. */
  function uyariVerisi() {
    U = { subeler: [], oturumlar: [], yoklamalar: [], kayit: [], ogrenciler: [], takvim: {} };
    if (P.durum !== 'aktif' || !YH(['sinif_yonet', 'yoklama_al', 'zumre_gor', 'tum_gor', 'kurum_gor'])) return Promise.resolve();
    var genis = YH(['zumre_gor', 'tum_gor']), km = yonettigimKurumlar();
    var alan = 'id, ad, ders_id, ogretmen_id, guncel_oturum_id, baslangic, kurum_id';
    return sec(sb.from('subeler').select(alan + ', ders_gunu')).catch(function () { return sec(sb.from('subeler').select(alan)); }).then(function (sl) {
      sl = sl.filter(function (s) {
        if (!s.ders_id || !s.ogretmen_id) return false; // ders/öğretmen atanmamış şube (Şubeler sayfası) uyarı üretmez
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
        sec(sb.from('oturumlar').select('id, ders_id, kod, no, baslik').in('ders_id', dIds).order('no')),
        parca(sIds, function (p) { return sec(sb.from('yoklamalar').select('id, sube_id, tarih, oturum_id').in('sube_id', p).gte('tarih', once)); }),
        parca(sIds, function (p) { return sec(sb.from('ogrenciler').select('id, sube_id, etiket, aktif').in('sube_id', p)); }),
        daModulAcik(V.moduller, 'takvim') ? sb.rpc('takvim_durumu', { p_subeler: sIds }).then(function (r) { return r.error ? {} : (r.data || {}); }, function () { return {}; }) : {}
      ]).then(function (a) {
        U.oturumlar = a[0]; U.yoklamalar = a[1]; U.ogrenciler = a[2]; U.takvim = a[3] || {};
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
    return al('durum/baglantilar.json')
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
  /* 79: Drive'daki yer (6.73). Panel bunu beklemez; Google yavaşsa yalnız bu satır geç dolar. */
  function depoYaz(el) {
    if (!V.depo) V.depo = daDosya().then(function (d) { return d.durum(sb); }).catch(function (e) { return { bagli: false, neden: e.message }; });
    V.depo.then(function (d) {
      var gb = function (b) { return (b / 1073741824).toFixed(1).replace('.', ',') + ' GB'; };
      el.textContent = d.bagli ? d.adet + ' dosya, ' + mb(d.bayt) + '. Drive\'ın tamamında ' + gb(d.dolu) + (d.sinir ? ' / ' + gb(d.sinir) : '') + ' dolu.' +
        (d.sinir && d.dolu > d.sinir * 0.85 ? ' Yer azalıyor: Drive\'da ya da Gmail\'de yer aç.' : '') : 'bağlı değil. ' + (d.neden || '');
      if (d.gizli) gizliYaz(el, d.gizli);
    });
  }
  /* 80: öğrenci dosyalarını şifreli taşıma */
  function gizliYaz(el, g) {
    var s = document.createElement('span'), b = document.createElement('button');
    s.innerHTML = '<br><b>Öğrenci dosyaları (proje, mesaj eki, ses):</b> ' + (g.acik ? 'şifrelenip Drive\'a taşınıyor. ' : 'taşıma kapalı. ') +
      g.adet + ' dosya Drive\'da (' + (g.bayt / 1048576).toFixed(1).replace('.', ',') + ' MB), ' + g.bekleyen + ' dosya veritabanında. ';
    b.type = 'button'; b.className = 'btn'; b.textContent = g.acik ? 'Taşımayı durdur' : 'Taşımayı başlat';
    b.addEventListener('click', function () {
      if (!g.acik && !confirm((V.veliVar ? 'Velisi izin veren öğrencilerin' : 'Bütün öğrencilerin') + ' bir günden eski projeleri, mesaj ekleri ve sesli mesajları şifrelenip Google Drive\'a taşınacak. Drive\'daki kilitli dosyaları elle silme; silinen dosya geri gelmez. Başlasın mı?')) return;
      b.disabled = true;
      daDosya().then(function (d) { return d.tasi(sb, !g.acik); }).then(function (r) { g.acik = r.acik; s.remove(); gizliYaz(el, g); })
        .catch(function (e) { b.disabled = false; alert(e.message); });
    });
    s.appendChild(b); el.appendChild(s);
    /* 81: veli formunun durumu; SQL yoksa satır çıkmaz */
    if (!V.veliMetin) V.veliMetin = rpc('veli_metni', {}).catch(function () { return null; });
    V.veliMetin.then(function (m) {
      V.veliVar = !!m;
      if (!m || !s.isConnected) return;
      var v = document.createElement('span');
      v.innerHTML = '<br><b>Veli formu:</b> ' + (m.yayin ? 'yayında. Yalnız velisi izin veren öğrencinin dosyası taşınır. ' : 'taslak, yayında değil' + (m.eksik ? '; ' + m.eksik + ' yer doldurulacak' : '') + '. Yayınlanana kadar öğrenci dosyası taşınmaz. ') + '<a class="btn" href="veli.html?taslak=1">Formu gör</a>';
      s.appendChild(v);
    });
    saklamaYaz(s);
  }
  /* 96: saklama süresi dolanlar. Liste hiçbir şeyi değiştirmez; silme yalnız modül açıkken ve onayla. SQL yoksa satır çıkmaz. */
  function saklamaYaz(el) {
    rpc('saklama_listesi', {}).then(function (l) {
      if (!l || !el.isConnected) return;
      var d = document.createElement('div'), n = l.ogrenciler.length, tr = function (t) { return new Date(t).toLocaleDateString('tr-TR'); };
      d.className = 'sak'; d.setAttribute('data-saklama', '');
      d.innerHTML = '<b>Saklama süresi:</b> ' + (l.acik ? 'silme açık. ' : 'silme kapalı (Modüller). ') + n + ' öğrencinin kurstan ayrılmasının üstünden 1 yıl geçti; ' +
        l.eski_izin + ' eski veli izni ve ' + l.arsiv + ' arşivlenmiş izin 3 yılı geçti.';
      if (n) {
        var ay = document.createElement('details'), u = document.createElement('ul');
        ay.innerHTML = '<summary>Silinecek öğrenciler</summary>';
        l.ogrenciler.forEach(function (o) { var li = document.createElement('li'); li.textContent = o.sube + ' · ' + o.etiket + ' · ayrıldı: ' + tr(o.ayrilma); u.appendChild(li); });
        ay.appendChild(u); d.appendChild(ay);
      }
      if (l.acik && (n || l.eski_izin || l.arsiv)) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'btn'; b.textContent = 'Süresi dolanları sil';
        b.addEventListener('click', function () {
          if (!confirm(n + ' öğrencinin bütün bilgileri (projeleri, yazışmaları, ilerlemesi) ve süresi dolan izin kayıtları kalıcı olarak silinecek. Geri alınamaz. Silinsin mi?')) return;
          b.disabled = true;
          rpc('saklama_sil', {}).then(function (r) { alert(r.ogrenci + ' öğrenci, ' + r.eski_izin + ' eski izin, ' + r.arsiv + ' arşiv kaydı silindi.'); d.remove(); saklamaYaz(el); })
            .catch(function (e) { b.disabled = false; alert(e.message); });
        });
        d.appendChild(b);
      }
      el.appendChild(d);
    }).catch(function () {});
  }
  /* 14: öğrenci mesajlarının özeti (kendi şubeleri); işlev yoksa ya da önizlemedeyse bölüm çıkmaz */
  function mesajOzeti() {
    V.msjOzet = null;
    if (ONIZ || !V.subeler.length || !daModulAcik(V.moduller, 'mesaj')) return Promise.resolve();
    return sb.rpc('ogt_mesaj_ozet').then(function (r) { V.msjOzet = r.error ? null : (r.data || []); }, function () { V.msjOzet = null; });
  }
  /* 47: oturumu açık öğrenciler (sitede olan ve sayfayı kapatıp çıkmayan). Öğretmen kendi şubelerini, zümre başkanı zümresini görür (veritabanı süzer). */
  function cevrimiciOzeti() {
    V.cv = null;
    if (ONIZ) return Promise.resolve();
    return sb.rpc('ogt_acik_oturumlar').then(function (r) { V.cv = r.error ? null : (r.data || []); }, function () { V.cv = null; });
  }
  function denetimOzeti() {
    V.zb = null;
    if (ONIZ || !YH(['zumre_gor', 'yetki_yonet'])) return Promise.resolve();
    return sb.rpc('zb_arkadas_subeler').then(function (r) { V.zb = r.error ? null : (r.data || []); }, function () { V.zb = null; });
  }
  function bolumCevrimici(kapsam) {
    if (V.cv == null) return '';
    var l = kapsam === 'ogretmen' ? V.cv.filter(function (x) { return x.kendi; }) : V.cv;
    if (kapsam === 'ogretmen' && !V.subeler.length) return '';
    var gruplar = [];
    l.forEach(function (x) { var g = gruplar.find(function (y) { return y.id === x.sube_id; }); if (!g) gruplar.push(g = { id: x.sube_id, x: x, l: [] }); g.l.push(x); });
    var tablo = gruplar.map(function (g) {
      return '<tr><td><b>' + hx(g.x.sube_ad) + '</b><br><small>' + hx([g.x.kurum_ad, g.x.ders_ad, kapsam === 'ogretmen' ? '' : g.x.ogretmen_ad].filter(Boolean).join(' · ')) + '</small></td>' +
        '<td>' + g.l.map(function (x) { return '<span class="cv-cip"><span class="cv-nokta' + (x.sitede ? ' on' : '') + '" title="' + (x.sitede ? 'Şu an sitede' : 'Oturumu açık, sitede değil') + '"></span>' + hx(x.ad) +
          ' <small>' + saat(x.giris) + '</small><button type="button" class="cv-kapat" data-otr-kapat="' + x.id + '" data-ad="' + hx(x.ad) + '" title="Oturumu kapat" aria-label="' + hx(x.ad) + ' oturumunu kapat">✕</button></span>'; }).join(' ') + '</td>' +
        '<td class="act">' + (g.x.kendi ? '<a class="btn" href="mesajlar.html?sube=' + encodeURIComponent(g.id) + '">Yaz</a> ' : '') +
          '<button type="button" class="btn" data-otr-sube="' + g.id + '" data-ad="' + hx(g.x.sube_ad) + '" data-n="' + g.l.length + '">Hepsini kapat</button></td></tr>';
    }).join('');
    var sitede = l.filter(function (x) { return x.sitede; }).length;
    return '<section class="pkart" data-cv-kok="' + kapsam + '"><h2>Oturumu açık öğrenciler <span class="cv-say">' + l.length + '</span></h2>' +
      (tablo ? '<div class="tablo-kay"><table class="ptab">' + tablo + '</table></div>' : '<p class="pbos">' + (kapsam === 'ogretmen' ? 'Şubelerinde açık oturum yok.' : 'Zümrendeki şubelerde açık oturum yok.') + '</p>') +
      '<p class="note">Yeşil: şu an sitede (' + sitede + '). Gri: sayfayı kapatmış ama çıkış yapmamış. Yandaki saat giriş saatidir. ✕ o öğrencinin oturumunu kapatır; öğrenci en geç bir dakikada çıkarılır ve PIN\'iyle yeniden girebilir. Liste dakikada bir yenilenir.</p>' +
      '<div class="ad-duzen"><a class="btn" href="mesajlar.html?yonet=1">Arkadaş sohbetini yönet</a></div></section>';
  }
  function bolumMesajDenetim() {
    if (V.zb == null) return '';
    var m7 = V.zb.reduce(function (t, x) { return t + (+x.mesaj7 || 0); }, 0), e7 = V.zb.reduce(function (t, x) { return t + (+x.engel7 || 0); }, 0);
    var satir = V.zb.filter(function (x) { return +x.engel7 || +x.mesaj7; }).slice(0, 8).map(function (x) {
      return '<tr><td><b>' + hx(x.ad) + '</b><br><small>' + hx([x.kurum_ad, x.ders_ad, x.ogretmen_ad].filter(Boolean).join(' · ')) + '</small></td>' +
        '<td>' + x.mesaj7 + ' mesaj' + (+x.engel7 ? ' · <span class="msj-say">' + x.engel7 + ' engellendi</span>' : '') + '</td>' +
        '<td class="act"><a class="btn" href="mesajlar.html?denetim=1&zsube=' + encodeURIComponent(x.id) + '">İncele</a></td></tr>';
    }).join('');
    return '<section class="pkart"><h2>Öğrenciler arası mesaj denetimi</h2>' +
      '<p class="note">Öğrencilerin sınıf arkadaşlarına yazdığı mesajları yalnız zümre başkanı görür, öğretmen görmez. Son 7 günde ' + m7 + ' mesaj yazıldı, ' + e7 + ' mesaj filtreye takıldı (kaba söz, izin verilmeyen bağlantı, telefon numarası).</p>' +
      (satir ? '<table class="ptab">' + satir + '</table>' : '') +
      '<div class="ad-duzen"><a class="btn primary" href="mesajlar.html?denetim=1">Mesajları incele</a></div></section>';
  }
  function saat(z) { return z ? new Date(z).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }) : ''; }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-otr-kapat],[data-otr-sube]'); if (!b || ONIZ) return;
    var tek = b.dataset.otrKapat;
    if (!confirm((tek ? b.dataset.ad + ' adlı öğrencinin oturumu' : b.dataset.ad + ' şubesindeki ' + b.dataset.n + ' öğrencinin oturumu') + ' kapatılsın mı?\n\nKaydetmediği çalışma (örneğin Scratch) kaybolabilir.')) return;
    b.disabled = true;
    sb.rpc('ogt_oturum_kapat', tek ? { p_ogrenci: tek } : { p_sube: b.dataset.otrSube }).then(function (r) { if (r.error) throw r.error; cvYenile(); })
      .catch(function (er) { b.disabled = false; alert(hataMetni(er)); });
  });
  function cvYenile() {
    if (document.hidden || ONIZ || !kok || !kok.querySelector('[data-cv-kok]')) return;
    cevrimiciOzeti().then(function () {
      kok.querySelectorAll('[data-cv-kok]').forEach(function (el) {
        var g = document.createElement('div'); g.innerHTML = bolumCevrimici(el.getAttribute('data-cv-kok'));
        if (g.firstChild) el.replaceWith(g.firstChild);
      });
    });
  }
  daYokla(cvYenile, 60000, 180000);
  function bolumMesajlar() {
    if (V.msjOzet == null) return '';
    var yazan = V.msjOzet.filter(function (x) { return x.son_zaman; });
    var top = V.msjOzet.reduce(function (t, x) { return t + (x.okunmamis || 0); }, 0);
    var git = function (x) { return 'mesajlar.html?sube=' + encodeURIComponent(x.sube_id) + '&ogr=' + encodeURIComponent(x.ogrenci_id); };
    var satir = yazan.slice(0, 10).map(function (x) {
      return '<tr><td><b>' + hx(x.ad) + '</b>' + (x.okunmamis ? ' <span class="msj-say">' + x.okunmamis + ' yeni</span>' : '') +
        '<br><small>' + hx(x.sube_ad || '') + '</small></td><td><small>' + (x.son_yon === 'ogt' ? 'Sen: ' : '') + hx(String(x.son_metin || '').replace(/📎 sesli-mesaj-\d+sn\.\w+/, '🎤 Sesli mesaj').slice(0, 70)) +
        '</small></td><td class="act"><a class="btn' + (x.okunmamis ? ' primary' : '') + '" href="' + git(x) + '">Aç</a></td></tr>';
    }).join('');
    return '<section class="pkart"><h2>Öğrenci mesajları' + (top ? ' <span class="msj-say">' + top + ' yeni</span>' : '') + '</h2>' +
      (satir ? '<table class="ptab">' + satir + '</table>'
        : '<p class="pbos">Henüz mesaj yok.</p>') +
      '<p class="note">Öğrenciler portfolyo sayfasındaki <b>' + daSg('mesaj') + 'Öğretmenime Yaz</b> düğmesiyle yalnızca kendi öğretmenine yazar, dosya da gönderebilir. ' +
      'Sen de soldaki <b>Öğrenci mesajları</b> sayfasından şube ve öğrenci seçip yazabilirsin.</p>' +
      '<div class="ad-duzen"><a class="btn" href="mesajlar.html">Tüm yazışmalar</a></div></section>';
  }
  function mb(b) { return (b / 1048576).toFixed(0) + ' MB'; }

  function uyarilar() {
    var L = [], bugun = new Date(); bugun.setMinutes(bugun.getMinutes() - bugun.getTimezoneOffset());
    var bug = bugun.toISOString().slice(0, 10), sekiz = new Date(Date.now() - 8 * 864e5).toISOString().slice(0, 10);
    function ekle(tur, metin, link) { L.push({ tur: tur, metin: metin, link: link }); }
    function subeAdi(s) {
      return '<b>' + hx(s.ad) + '</b> <small>' + hx(ders(s.ders_id).ad) + (s.ogretmen_id !== P.id ? ' · ' + kisiAd(kisi(s.ogretmen_id)) : '') + '</small>';
    }
    /* Öğretmen ekranında yalnız sol menüde seçili kurumun şubeleri (6.35); yönetim rollerinde kurumSec boştur, hepsi gelir */
    U.subeler.forEach(function (s) {
      if (V.kurumSec && s.kurum_id !== V.kurumSec) return;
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
      var go = k.find(function (o) { return o.id === s.guncel_oturum_id; }), plan = daPlanTakvim(U.takvim, s, k.length), tk = U.takvim[s.id];
      var tatilN = tk && (tk.kayip_liste || []).filter(function (x) { return x.gecti; }).length;
      if (go && plan && plan - go.no >= 2) ekle('turuncu', subeAdi(s) + ': ' + (tk ? 'takvime' : 'plana') + ' göre ' + (plan - go.no) + ' oturum geride (şu an Oturum ' + go.no + ', plan Oturum ' + plan + ')' +
        (tatilN ? '; ' + tatilN + ' hafta tatil zaten plandan düşüldü.' : '.'), link);
      if (tk && tk.yetmiyor) ekle('turuncu', subeAdi(s) + ': dönem sonuna kadar ' + tk.yetmiyor + ' oturum sığmıyor.', link);
      // Yoklama / ders kaydı eksik
      var tatilde = tk && tk.bu_hafta && tk.bu_hafta.durum === 'tatil';
      if (ogr.length && !tatilde && s.baslangic && s.baslangic <= sekiz && !(ys[0] && ys[0].tarih >= sekiz))
        ekle('turuncu', subeAdi(s) + ': son 8 günde ders kaydı yok' + (ys[0] ? ' (son kayıt ' + ys[0].tarih.split('-').reverse().join('.') + ').' : '.'), link);
    });
    if (Y('uye_onayla')) { var b = bekleyenler().length; if (b) ekle('mavi', '<b>' + b + ' kişi</b> hesap onayı bekliyor.', '#' + yonetimSekmesi()); }
    if (kurumIstekKarar() && kurumIstekleri().length) ekle('mavi', '<b>' + kurumIstekleri().length + ' kurum isteği</b> onay bekliyor.', '#' + yonetimSekmesi());
    if (YH(['sube_yonet', 'yetki_yonet']) && (V.sistek || []).length) ekle('mavi', '<b>' + V.sistek.length + ' şube isteği</b> onay bekliyor.', '#' + yonetimSekmesi());
    if (Y('ders_onayla')) {
      var ds = V.secimler.filter(function (s) { return s.durum === 'beklemede' && s.ogretmen_id !== P.id && (Y('yetki_yonet') || ders(s.ders_id).zumre_id === P.zumre_id); }).length;
      if (ds) ekle('mavi', '<b>' + ds + ' ders seçimi</b> onay bekliyor.', '#' + yonetimSekmesi());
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
    /* Site geneli iki uyarı (katalog, sunum alanı) sınıfla ilgili değildir: birden çok rolü olan kişi bunları yönetim rolünde görür */
    var site = !(ROL === 'ogretmen' && ROLLER.length > 1);
    if (site && V.katalog && V.katalog.durum === 'hata') ekle('turuncu', 'Ders kataloğu veritabanına yazılamadı: ' + hx(V.katalog.mesaj), null);
    if (site && V.katalog && V.katalog.durum === 'esitlendi') ekle('mavi', 'Ders kataloğu sitenin son hâline göre güncellendi.', null);
    if (U.hata) ekle('mavi', 'Şube uyarıları okunamadı: ' + hx(U.hata), null);
    if (site && V.alan && V.alan.bayt > 0.8 * V.alan.sinir)
      ekle(V.alan.bayt > 0.95 * V.alan.sinir ? 'kirmizi' : 'turuncu', 'Sunum dosyaları ' + mb(V.alan.bayt) + ' yer kaplıyor; ücretsiz planda sınır ' + mb(V.alan.sinir) +
        '. Eski sunumları sildirmek gerekebilir.', null);
    return L;
  }
  function bolumUyari() {
    if (P.durum !== 'aktif') return '';
    var L = uyarilar(), sira = { kirmizi: 0, turuncu: 1, mavi: 2 };
    var ilgili = YH(['sinif_yonet', 'yoklama_al', 'zumre_gor', 'tum_gor', 'uye_onayla', 'ders_onayla', 'oneri_yonet', 'gelistirici', 'katalog_duzenle']);
    if (!L.length) return ilgili ? 'yok' : '';
    L.sort(function (a, b) { return sira[a.tur] - sira[b.tur]; });
    return '<section class="pkart uyarikutu" id="uyarilar" data-n="' + L.length + '"><h2>Dikkat edilecekler</h2><ul class="uyari">' + L.map(function (u) {
      return '<li class="' + u.tur + '">' + u.metin + (u.link ? ' <a class="git" href="' + u.link + '"' +
        (u.link.charAt(0) === '#' ? ' data-sekme="' + u.link.slice(1) + '"' : '') + '>Aç</a>' : '') + '</li>';
    }).join('') + '</ul>' + (L.length > 3 ? '<button type="button" class="uyari-hepsi" data-uyari="hepsi">' + (L.length - 3) + ' uyarı daha göster</button>' : '') + (V.baglanti ? '<p class="note">Bağlantılar internetten denenir; okul ağında bir sitenin engelli olup olmadığını bu denetim bilemez.</p>' : '') + '</section>';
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
  /* ---------- Roller: görünen her panel bir roldür. Öğretmen rolünde yalnız öğretmen yetkileri kullanılır
     (daRolProfil); diğer rollerde yetkiler aynı kalır, panelde yalnız o rolün sayfası açılır. */
  function rolKur() {
    P = GERCEK;
    ROLLER = (V.paneller || []).filter(function (p) { return p.aktif && YH(p.yetkiler); })
      .map(function (p) { return { id: p.kod, ad: p.kod === 'zumre' ? yonetimAdi() : p.ad, aciklama: p.aciklama || '' }; });
    var r = daRolOku(GERCEK);
    ROL = r && ROLLER.some(function (x) { return x.id === r.kod; }) ? r.kod : '';
    /* Rol seçilmemişse sorulmaz: öğretmen rolü varsa o, yoksa kişinin unvanının paneli, o da yoksa ilk panel.
       Yazılmazsa sol menü yönetim rolündekine de öğretmen menüsünü gösterir. */
    if (!ROL && ROLLER.length) {
      var v = ['ogretmen', DA_UNVAN_ROL[GERCEK.unvan]].find(function (k) { return ROLLER.some(function (x) { return x.id === k; }); });
      ROL = v || ROLLER[0].id;
      daRolYaz(GERCEK, ROL, rolAd(ROL));
    }
    if (!ROL) daRolSil();
    P = ROL ? daRolProfil(GERCEK) : GERCEK;
    try { localStorage.setItem('da_yan_roller', JSON.stringify({ kisi: GERCEK.id, liste: ROLLER.map(function (x) { return { id: x.id, ad: x.ad }; }) })); } catch (e) {}
    if (typeof daYanCiz === 'function') { DA.profil = P; daYanCiz(); }
  }
  function rolAd(id) { var r = ROLLER.find(function (x) { return x.id === id; }); return r ? r.ad : id; }
  function rolSec(kod) {
    daRolYaz(GERCEK, kod, rolAd(kod));
    if (GERI) { location.replace(GERI); return; }
    try { history.replaceState(null, '', 'panel.html#' + kod); } catch (x) {}
    location.reload();
  }
  /* Bölüm: PANEL_BOLUM öğeleri ['Kategori', html] ya da yalnız html olabilir */
  function bolumBaslik(html, yedek) {
    var m = /<h2(?![^>]*data-ek)[^>]*>([\s\S]*?)<\/h2>/i.exec(html || ''); // data-ek: bölümün üstündeki yardımcı kart, düğmeye adını vermez
    var t = m ? m[1].replace(/<span class="msj-say"[^>]*>([^<]*)<\/span>/g, ' ($1)').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim() : '';
    try { t = t.replace(/\p{Extended_Pictographic}\uFE0F?/gu, '').replace(/\s+/g, ' ').trim(); } catch (e) {}
    return t || yedek;
  }
  function bolumListe(liste) {
    return liste.map(function (x) { return Array.isArray(x) ? { kat: x[0], html: x[1] } : { kat: 'Bölümler', html: x }; })
      .filter(function (x) { return x.html; });
  }

  /* Eski bağlantılar (#yonetim) yeni panel adına (#zumre) yönlenir */
  function yonetimSekmesi() { return V.paneller ? 'zumre' : 'yonetim'; }
  var PANEL_BOLUM = {
    ogretmen:    function () { return [['Bu hafta', bolumTatil('ogretmen', bolumKisayol())], ['Mesajlar', bolumMesajlar()], ['Mesajlar', bolumCevrimici('ogretmen')], ['Kurumlar ve şubeler', bolumKurumlarim()], ['Dersler', bolumDerslerim()]]; },
    zumre:       function () { return [['Bu hafta', bolumTatil('yonetim', bolumHafta())], ['Onaylar', bolumBekleyen()], ['Onaylar', bolumSecimOnay()], ['Onaylar', bolumKurumIstek()], ['Onaylar', bolumSubeIstek()],
                                       ['İdari işler', bolumIdari('ozet')], ['İdari işler', bolumIdari('kayit')], ['İdari işler', bolumIdari('grup')],
                                       ['İdari işler', bolumIdari('kitapcik')], ['İdari işler', bolumIdari('toplanti')], ['İdari işler', bolumIdari('ayar')],
                                       ['Öğretmenler ve yetkiler', bolumZumre()], ['Öğretmenler ve yetkiler', bolumYetkiDagit()],
                                       ['Öğretmenler ve yetkiler', bolumKisiler()], ['Öğretmenler ve yetkiler', bolumUnvanlar()],
                                       ['Öğrenciler', bolumCevrimici('zumre')], ['Öğrenciler', bolumMesajDenetim()],
                                       ['Kurumlar ve şubeler', bolumSubeAtama()], ['Kurumlar ve şubeler', bolumKurumlar()],
                                       ['Müfredat ve takvim', bolumMufredatArsiv()], ['Müfredat ve takvim', bolumTakvimYonet()],
                                       ['Site', bolumTanitim()], ['Site', bolumModuller()], ['Site', bolumKayit()]]; },
    kurum:       function () { return [['Kurumum', bolumTatil('kurum', bolumKurumum())], ['Takvim', Y('takvim_yonet') && ROL !== 'kurum' ? '' : bolumTakvimYonet()]]; },
    koordinator: function () { return [['Bu hafta', bolumTatil('yonetim', bolumHafta())], ['Takvim', bolumTakvimYonet()], ['Genel bakış', bolumGenel()], ['Kayıtlar', panelGorur('zumre') && !ROL ? '' : bolumKayit()]]; },
    sef:         function () { return [['Özet', bolumTatil('yonetim', bolumSefOzet())]]; },
    gelistirici: function () { return [['Önizleme', bolumGelistirici()], ['Site görünümü', bolumAltbilgi()], ['Modüller', bolumModuller()], ['Öneriler', bolumOneriYonetim()], ['Sistem', bolumSistem()]]; }
  };
  function panelGorur(kod) { var p = (V.paneller || []).find(function (x) { return x.kod === kod; }); return !!(p && p.aktif && YH(p.yetkiler)); }
  function sekmeler() {
    if (V.paneller) return panelSekmeleri();
    return eskiSekmeler();
  }
  function panelSekmeleri() {
    var s = [];
    V.paneller.forEach(function (p) {
      if (!p.aktif || !YH(p.yetkiler)) return;
      /* Rol seçiliyse yalnız o rolün sayfası çizilir (diğer bölümlerin verisi gereksiz yere hazırlanmaz) */
      if (ROL && p.kod !== ROL) return;
      var html = bolumListe((PANEL_BOLUM[p.kod] ? PANEL_BOLUM[p.kod]() : []).concat([['Bağlantılar', bolumModulBaglanti(p.kod)]]));
      if (!html.length) html = [{ kat: 'Bölümler', html: '<section class="pkart"><p class="pbos">' + hx(p.ad) + ' panelinde şu an gösterilecek bir şey yok.' + (p.aciklama ? ' ' + hx(p.aciklama) : '') + '</p></section>' }];
      s.push({ id: p.kod, ad: p.kod === 'zumre' ? yonetimAdi() : p.ad, html: html });
    });
    if (Y('oneri_gonder') && !Y('oneri_yonet') && daModulAcik(V.moduller, 'oneri')) {
      if (s.length) s[0].html.push({ kat: 'Öneri ve istek', html: bolumOneri() });
      else s.push({ id: 'genel', ad: 'Panel', html: [{ kat: 'Öneri ve istek', html: bolumOneri() }] });
    }
    return s;
  }
  function eskiSekmeler() {
    var s = [];
    var ogr = grupKodlari('ogretmen').filter(function (k) { return k !== 'oneri_gonder'; });
    if (YH(ogr)) s.push({ id: 'ogretmen', ad: GRUP_AD.ogretmen, html: bolumListe([bolumTatil('ogretmen', bolumKisayol()), bolumDerslerim()]) });
    if (YH(grupKodlari('yonetim'))) s.push({ id: 'yonetim', ad: yonetimAdi(), html: bolumListe([
      bolumBekleyen(), bolumSecimOnay(), bolumKurumIstek(), bolumSubeIstek(), bolumKurumum(), bolumKurumlar(), bolumZumre(), bolumMufredatArsiv(), bolumGenel(), bolumKisiler(), bolumUnvanlar(), bolumKayit()]) });
    if (YH(grupKodlari('gelistirici'))) s.push({ id: 'gelistirici', ad: GRUP_AD.gelistirici, html: bolumListe([
      bolumGelistirici(), bolumOneriYonetim(), bolumSistem()]) });
    if (Y('oneri_gonder') && !Y('oneri_yonet')) {
      if (s.length) s[0].html.push({ kat: 'Öneri ve istek', html: bolumOneri() });
      else s.push({ id: 'genel', ad: 'Panel', html: [{ kat: 'Öneri ve istek', html: bolumOneri() }] });
    }
    return s;
  }

  function ciz() {
    var h = [];
    if (ONIZ) h.push('<section class="pkart oniz"><b>Önizleme:</b> ' + hx(P._oniz) + ' gözüyle görüyorsun. ' +
      'Kendi hesabının verileriyle gösterilir; düğmeler kapalı, hiçbir şey kaydedilmez. ' +
      '<button class="btn" type="button" data-oniz="">Kendi görünümüme dön</button></section>');
    /* Çıkış ve şu anki rol sol menüde; uyarı yoksa ayrı kutu yerine başlıkta küçük rozet */
    var uyari = bolumUyari();
    h.push('<section class="pkart pkarsi"><div class="pbas"><h1>Merhaba, ' + hx(P.ad_soyad || ben.email) + '</h1>' +
      (P.durum !== 'aktif' ? durumRozet(P.durum) : (P.unvan ? rozet(unvanAd(P.unvan)) : '')) +
      (Y('yetki_yonet') ? ' ' + rozet('Tam yetkili') : '') +
      (P.zumre_id && P.durum === 'aktif' ? ' ' + rozet(zumreAd(P.zumre_id) + ' zümresi') : '') +
      (uyari === 'yok' ? '<span style="flex:1"></span>' + rozet(V.kurumSec ? 'Bu kurumda uyarı yok' : 'Derslerde uyarı yok', 'ok')
        : uyari ? '<span style="flex:1"></span><button type="button" class="uyari-ac" data-uyari="git" hidden>Dikkat: ' + uyari.match(/data-n="(\d+)"/)[1] + ' uyarı</button>' : '') +
      (P.durum !== 'aktif' ? '<span style="flex:1"></span><button class="btn" data-a="cikis" type="button">Çıkış yap</button>' : '') + '</div>' +
      (P.durum === 'aktif' ? haftaSatiri() : '') + '</section>');

    if (P.durum === 'beklemede') {
      h.push('<section class="pkart"><h2>Hesabın onay bekliyor</h2><p class="note">Hesabın onaylanınca derslerini seçebileceksin. Onaylandıktan sonra bu sayfayı yenile.</p>' +
        (ONIZ ? '' : '<p class="note">Beklerken ders verdiğin kurumları işaretleyebilirsin; zümre başkanın hesabını onaylarken görür.</p><button class="btn primary" type="button" data-kurum-sor="1">Kurumlarımı seç</button>') + '</section>');
    } else if (P.durum === 'pasif') {
      h.push('<section class="pkart"><h2>Hesabın pasif</h2><p class="note">Bu hesapla şu an işlem yapılamıyor.</p></section>');
    } else {
      var s = sekmeler();
      var istenen = (location.hash || '').replace('#', '');
      if (istenen === 'yonetim' && V.paneller) istenen = 'zumre';
      SEKME = ROL && s.some(function (x) { return x.id === ROL; }) ? ROL
        : s.some(function (x) { return x.id === istenen; }) ? istenen : (s[0] ? s[0].id : '');
      if (s.length) h.push(panelDuzen(s, uyari === 'yok' ? '' : uyari));
      else h.push('<section class="pkart"><p class="pbos">Hesabına henüz bir yetki verilmedi.</p></section>');
    }

    var acik = Array.prototype.map.call(kok.querySelectorAll('details[open][data-kurum], details[open][data-kisi]'), function (d) {
      return d.getAttribute('data-kurum') ? '[data-kurum="' + d.getAttribute('data-kurum') + '"]' : '[data-kisi="' + d.getAttribute('data-kisi') + '"]';
    });
    kok.innerHTML = h.join('');
    acik.forEach(function (q) { var d = kok.querySelector('details' + q); if (d) d.open = true; });
    if (ONIZ) kok.querySelectorAll('button, input, select, textarea').forEach(function (el) {
      if (!el.hasAttribute('data-oniz') && !el.hasAttribute('data-uyari') && !el.hasAttribute('data-sekme') && !el.hasAttribute('data-bolum') && !el.hasAttribute('data-rolsec') &&
          !el.hasAttribute('data-tk-gun') && !el.hasAttribute('data-tk-ay') && !el.hasAttribute('data-tk-git') && !el.hasAttribute('data-tk-kapat') && !el.hasAttribute('data-tk-kapsam') &&
          !el.hasAttribute('data-kurum-sec') && !el.hasAttribute('data-kurum-duzenle')) el.disabled = true;
    });
    if (!ONIZ && window.daTanitimYonet) kok.querySelectorAll('[data-tn-kok]').forEach(function (el) { daTanitimYonet(el, sb); });
    if (!ONIZ && window.daIdariYonet) daIdariYonet(kok, sb, {
      zumre: P.zumre_id || (V.zumreler[0] || {}).id, zumreAd: zumreAd(P.zumre_id || (V.zumreler[0] || {}).id), donemler: V.donemler || [],
      kurumlar: V.kurumlar.filter(function (k) { return k.aktif && k.tur === 'bilgi_evi'; }), kisiler: V.kisiler,
      ac: function (kod) {
        var el = kok.querySelector('[data-idr-kok="' + kod + '"]'), b = el && el.closest('.pbolum');
        if (b) { bolumAc(b.dataset.sayfaB, b.dataset.bid); window.scrollTo({ top: Math.max(0, kok.querySelector('.pmenu').offsetTop - 80) }); }
      }
    });
    if (!ONIZ && daKurye()) kok.querySelectorAll('[data-depo]').forEach(depoYaz);
    if (!ONIZ && window.daAltbilgiYonet) kok.querySelectorAll('[data-ab-kok]').forEach(function (el) { daAltbilgiYonet(el, sb); });
    yuk.hidden = true; kok.hidden = false;
  }
  /* Panel menüsü iki sıra: üstte ana başlıklar (kategori), altında yalnız seçili başlığın bölümleri.
     Bir anda bir bölüm görünür; "Tümü" hepsini alt alta açar. Bölüm kimliği "panel-kategori.bolum" yazısındandır,
     adreste ?bolum=kategori.bolum (ya da yalnız kategori) olarak durur: sol menüden doğrudan açılır, yenileyince korunur. */
  function kisaAd(t) {
    var m = { 'ç': 'c', 'ğ': 'g', 'ı': 'i', 'ö': 'o', 'ş': 's', 'ü': 'u', 'â': 'a', 'î': 'i' };
    return String(t).replace(/\([^)]*\)|\d+/g, '').toLocaleLowerCase('tr').replace(/[çğıöşüâî]/g, function (c) { return m[c]; }).replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '') || 'bolum';
  }
  function adresBolum() { return new URLSearchParams(location.search).get('bolum') || ''; }
  /* Bölüm başlığının simgesi (anahtar: kisaAd) */
  var KAT_IK = { 'bu-hafta': 'takvim', mesajlar: 'mesaj', 'kurumlar-ve-subeler': 'kurum', dersler: 'ders', 'oneri-ve-istek': 'istek', oneriler: 'istek', onaylar: 'odev', 'idari-isler': 'defter',
    'ogretmenler-ve-yetkiler': 'ekip', ogrenciler: 'kisi', 'mufredat-ve-takvim': 'mufredat', site: 'dunya', 'site-gorunumu': 'dunya', kurumum: 'kurum', takvim: 'takvim', 'genel-bakis': 'rapor', kayitlar: 'defter',
    ozet: 'rapor', onizleme: 'goz', moduller: 'uygulama', sistem: 'ayar', baglantilar: 'baglanti' };
  function panelDuzen(s, uyari) {
    var menu = [], icerik = [];
    if (s.length > 1) {
      menu.push('<label class="prol"><span>Rolüm</span><select data-rolsec aria-label="Rol değiştir">' + s.map(function (x) {
        return '<option value="' + hx(x.id) + '"' + (x.id === SEKME ? ' selected' : '') + '>' + hx(x.ad) + '</option>';
      }).join('') + '</select></label>');
    } else if (s[0]) {
      if (s[0].html.length < 2) menu.push('<div class="prol"><b>' + hx(s[0].ad) + '</b></div>');
    }
    s.forEach(function (x) {
      var kats = [], gruplar = {}, idler = {}, ilk = '';
      x.html.forEach(function (b) {
        var kk = kisaAd(b.kat), ad = bolumBaslik(b.html, b.kat), id = x.id + '-' + kk + '.' + kisaAd(ad), n = 1;
        while (idler[id]) id = id.replace(/~\d+$/, '') + '~' + (++n);
        idler[id] = kk; if (!ilk) ilk = id;
        if (!gruplar[kk]) { gruplar[kk] = { ad: b.kat, l: [] }; kats.push(kk); }
        gruplar[kk].l.push({ id: id, ad: ad });
        icerik.push('<div class="pbolum" data-sayfa-b="' + x.id + '" data-kat="' + kk + '" data-bid="' + id + '">' + b.html + '</div>');
      });
      /* Önce bu oturumda açık olan, sonra adresteki, sonra son bakılan, yoksa ilk bölüm */
      var sec = BOLUM[x.id], adr = adresBolum(), son = '';
      try { son = sessionStorage.getItem('da_pbolum_' + x.id) || ''; } catch (e) {}
      if (!sec && adr) sec = adr === 'hepsi' ? adr : idler[x.id + '-' + adr] ? x.id + '-' + adr : idler[son] === adr ? son : gruplar[adr] ? gruplar[adr].l[0].id : '';
      if (!sec) sec = son;
      if (sec !== 'hepsi' && !idler[sec]) sec = ilk;
      BOLUM[x.id] = sec;
      menu.push('<nav class="pkatlar" aria-label="Panel bölümleri" data-sayfa-m="' + x.id + '"' + (x.id === SEKME ? '' : ' hidden') + '><div class="psira">' +
        (kats.length > 1 ? kats.map(function (k) {
          return '<button type="button" data-bolum="' + gruplar[k].l[0].id + '" data-kat="' + k + '" data-sayfa="' + x.id + '">' + daIkon(KAT_IK[k] || 'uygulama') + hx(gruplar[k].ad) + '</button>';
        }).join('') + (x.html.length > 2 ? '<button type="button" class="phepsi" data-bolum="hepsi" data-kat="hepsi" data-sayfa="' + x.id + '">' + daIkon('sinif') + 'Tümü</button>' : '') : '') + '</div>' +
        kats.map(function (k) {
          return gruplar[k].l.length < 2 ? '' : '<div class="palt" data-alt="' + k + '" hidden>' + gruplar[k].l.map(function (g) {
            return '<button type="button" data-bolum="' + g.id + '" data-sayfa="' + x.id + '">' + hx(g.ad) + '</button>';
          }).join('') + '</div>';
        }).join('') + '</nav>');
    });
    var html = '<div class="pduzen"><aside class="pmenu">' + menu.join('') + '</aside>' + (uyari || '') + '<div class="picerik">' + icerik.join('') + '</div></div>';
    setTimeout(bolumGoster, 0);
    return html;
  }
  function bolumGoster() {
    var sec = BOLUM[SEKME] || 'hepsi';
    kok.querySelectorAll('.pbolum').forEach(function (d) {
      d.hidden = d.dataset.sayfaB !== SEKME || (sec !== 'hepsi' && d.dataset.bid !== sec);
    });
    kok.querySelectorAll('.pkatlar').forEach(function (n) { n.hidden = n.dataset.sayfaM !== SEKME; });
    var ac = sec === 'hepsi' ? null : Array.prototype.find.call(kok.querySelectorAll('.pbolum'), function (d) { return d.dataset.bid === sec; }), kat = sec === 'hepsi' ? 'hepsi' : ac ? ac.dataset.kat : '';
    kok.querySelectorAll('[data-bolum]').forEach(function (b) {
      var on = b.dataset.sayfa === SEKME && (b.dataset.kat ? b.dataset.kat === kat : b.dataset.bolum === sec);
      b.classList.toggle('on', on); if (on) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
    });
    kok.querySelectorAll('.palt').forEach(function (d) { d.hidden = d.dataset.alt !== kat; });
    /* Uyarı kutusu yalnız ilk bölümde durur; öbür bölümlerde başlıktaki "Dikkat" düğmesi ilk bölüme götürür */
    var uk = kok.querySelector('.uyarikutu'), ua = kok.querySelector('.uyari-ac'), ilkB = kok.querySelector('.pbolum[data-sayfa-b="' + SEKME + '"]');
    if (uk) { uk.hidden = !(sec === 'hepsi' || (ilkB && ilkB.dataset.bid === sec)); if (ua) ua.hidden = !uk.hidden; }
    if (!SEKME || !kok.querySelector('.pbolum')) return;
    var yeni = sec === 'hepsi' ? sec : sec.slice(SEKME.length + 1);
    if (yeni === adresBolum()) return;
    try { history.replaceState(null, '', location.pathname + '?bolum=' + yeni + location.hash); } catch (e) { return; }
    if (window.daYanCiz) daYanCiz(); // sol menüde açık olan satır
  }
  function bolumAc(sayfa, id) {
    BOLUM[sayfa] = id;
    try { sessionStorage.setItem('da_pbolum_' + sayfa, id); } catch (e) {}
    bolumGoster();
    /* İdari işlerde grup öğretmeni değişmiş olabilir: liste açılırken tazelenir (yarım kalmış yazı varsa dokunulmaz) */
    if (V.idari && /-ogretmenler-ve-yetkiler\./.test(id) && !OGRDUZ && !(document.getElementById('yo-ad') || {}).value) idariCek().then(function () {
      var e = document.getElementById('ogretmenler'); if (e && !OGRDUZ && !(document.getElementById('yo-ad') || {}).value) e.outerHTML = bolumZumre();
    });
    var c = kok.querySelector('.picerik');
    if (c && c.getBoundingClientRect && c.getBoundingClientRect().top < 0) c.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function sekmeAc(id) {
    /* Rol modunda başka bir panele gidiş (uyarı kutusundaki bağlantılar) rol değiştirir */
    if (ROL && id !== ROL && ROLLER.some(function (x) { return x.id === id; })) { rolSec(id); return; }
    if (!kok.querySelector('[data-sayfa-m="' + id + '"]')) return;
    SEKME = id;
    var rs = kok.querySelector('select[data-rolsec]'); if (rs) rs.value = id;
    bolumGoster();
    try { history.replaceState(null, '', '#' + id); } catch (x) { location.hash = id; }
  }

  /* ====================================================== ÖĞRETMEN SEKMESİ */
  function bolumKisayol() {
    var sinif = Y('sinif_yonet'), rapor = Y('rapor_kendi');
    if (!sinif && !rapor) return '';
    var hafta = sinif ? daProgramSirala(seciliSubeler(), V.program).map(function (s) {
      var pr = (V.program || {})[s.id];
      var k = V.oturumlar.filter(function (o) { return o.ders_id === s.ders_id; });
      var hk = daHaftaKonusu(s, k, U.yoklamalar, U.takvim), ho = hk.konular[hk.konular.length - 1] || hk.sonraki;
      return '<tr><td><b>' + hx(s.ad) + '</b><br><small>' + (pr ? '<b>' + hx(pr.metin) + '</b><br>' : '') + hx(ders(s.ders_id).ad) +
        (s.kurum_id && !V.kurumSec && kurumlarim('ogretmen').length > 1 ? ' · ' + hx(kurum(s.kurum_id).ad) : '') + '</small></td><td>' +
        daHaftaHtml(hk) + planSatiri(s, hk, k.length) + '</td><td class="act">' +
        (ho && daMateryalVar(ho.kod) ? '<a class="btn primary" href="' + daTahta(ho.kod, s.id) + '">Tahta</a> ' : '') + '<a class="btn" href="sinif.html?sube=' + s.id + '&amp;sekme=kart">Giriş kartları</a></td></tr>';
    }).join('') : '';
    var km = kurumlarim('ogretmen');
    var kurumNot = !sinif || V.kurumSec ? '' : km.length
      ? '<p class="note">Ders verdiğin kurum' + (km.length > 1 ? 'lar' : '') + ': <b>' + km.map(function (k) { return hx(kurum(k).ad); }).join(', ') + '</b></p>'
      : V.kurumBek ? '<p class="note"><b>' + hx(V.kurumBek) + '</b> için onay bekleniyor. Zümre başkanın onaylayınca buradan şube alabilirsin. <button class="btn" type="button" data-kurum-sor="1">Kurumlarımı düzenle</button></p>'
      : '<p class="note"><b>Henüz bir kuruma eklenmedin.</b> ' + (V.kurumYok ? 'Zümre başkanının seni ders verdiğin kuruma eklemesi gerekiyor.' : 'Kurumunu seç; zümre başkanın onaylayınca şube alabilirsin. <button class="btn" type="button" data-kurum-sor="1">Kurumlarımı seç</button>') + '</p>';
    return '<section class="pkart"><h2>Sınıflarım</h2>' + kurumNot +
      (hafta ? '<h3 style="margin:6px 0">Bu haftam</h3><table class="ptab">' + hafta + '</table><p class="note" style="margin-top:8px">Bu hafta ders kaydı girdiğin konu, pazar gününe kadar burada kalır. Bir hafta geciktiysen Sınıflarım sayfasından oturumunu geri alabilirsin.</p>' : '') +
      '<p class="note">' + (sinif ? 'Ders bitince Sınıflarım’da “Ders bitti” ekranını doldur: yoklama ve kazanım tek kayıtta. Konu bitince “Konuyu işlendi yap” düğmesine bas; şube sonraki konuya o zaman geçer.' : 'Şubelerinin katılım ve kazanım raporları.') +
      '</p><div class="ad-duzen">' + (sinif ? '<a class="btn primary" href="sinif.html">Sınıflarım</a><a class="btn" href="program.html">' + (Object.keys(V.program || {}).length ? 'Ders programım' : 'Ders programını gir') + '</a>' : '') +
      (rapor ? '<a class="btn' + (sinif ? '' : ' primary') + '" href="rapor.html">Raporlarım</a>' : '') +
      V.dersler.filter(function (d) { return daOrtakDers(d.kod) && !dersArsivMi(d); }).map(function (d) { return '<a class="btn" data-ortak href="' + daSayfa(d.kod) + '">' + hx(d.ad.split(':')[0]) + ' dersi</a>'; }).join('') + '</div></section>';
  }

  function dersArsivMi(d) { return !!(d && (d.arsiv || d.aktif === false)); }

  function bolumDerslerim() {
    if (!Y('ders_sec')) return '';
    var hepsi = V.secimler.filter(function (s) { return s.ogretmen_id === P.id; });
    var benim = hepsi.filter(function (s) { var d = ders(s.ders_id); return d.kod ? daDersAcik(V.K, d, true) : !(V.K && V.K.ogt); }), gizli = hepsi.length - benim.length; // seçili kurumun dersleri (6.38)
    var satir = benim.map(function (s) {
      var d = ders(s.ders_id);
      var ars = dersArsivMi(d);
      var linkler = s.durum === 'onaylandi'
        ? '<a class="btn" href="' + daSayfa(d.kod) + '">Derse git</a> <a class="btn" href="ogretmen.html">Öğretmen notları</a>'
        : (s.durum === 'beklemede' ? '<button class="btn" data-a="secim-geri" data-id="' + s.id + '" type="button">Vazgeç</button>' : '');
      return '<tr' + (ars ? ' class="pasif"' : '') + '><td><b>' + hx(d.ad) + '</b> ' + (ars ? rozet('Arşivde', 'bek') : '') + '<br><small>' + hx(d.sinif) + '</small></td><td>' +
        rozet(DURUM_AD[s.durum], DURUM_SINIF[s.durum]) + '</td><td class="act">' + linkler + '</td></tr>';
    }).join('');
    var secilmis = hepsi.map(function (s) { return s.ders_id; });
    var acik = V.dersler.filter(function (d) {
      return !dersArsivMi(d) && (d.zumre_id === P.zumre_id || Y('yetki_yonet')) && secilmis.indexOf(d.id) < 0 && daDersAcik(V.K, d, true);
    });
    var kart = acik.map(function (d) {
      return '<div class="dk" style="--ac:' + hx(d.renk) + '"><b>' + hx(d.ad) + '</b><small>' + hx(d.sinif) + (KURUM_TUR[daDersTuru(d)] ? ' · ' + KURUM_TUR[daDersTuru(d)] : '') +
        '</small><button class="btn primary" data-a="sec" data-id="' + d.id + '" type="button">Bu dersi vereceğim</button></div>';
    }).join('');
    return daOrtakKartlar(V.dersler) + '<section class="pkart"><h2>Derslerim</h2><p class="note">Seçtiğin ders onaylanınca açılır; o dersin öğretmen notlarını görürsün.</p>' +
      (satir ? '<table class="ptab"><tr><th>Ders</th><th>Durum</th><th></th></tr>' + satir + '</table>' : '<p class="pbos">' + (gizli ? 'Bu kurumda seçtiğin ders yok.' : 'Henüz ders seçmedin.') + '</p>') +
      (gizli && V.K && V.K.cok ? '<p class="note">Öbür kurumundaki derslerin için sol menüden kurumu değiştir.</p>' : '') +
      '</section><section class="pkart"><h2>Ders seç</h2><p class="note">Ders verdiğin kurumun aktif müfredatları. Vereceğin dersi seç.</p>' +
      (kart ? '<div class="dsec">' + kart + '</div>' : '<p class="pbos">' + (V.K && V.K.ogt && !V.K.liste.length ? 'Önce kurumun onaylanmalı; sonra o kurumun dersleri burada çıkar.' : 'Seçilecek başka aktif ders yok.') + '</p>') + '</section>';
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

  function kurumSec(attr, secili) {
    var ak = V.kurumlar.filter(function (k) { return k.aktif; });
    if (!ak.length) return '';
    return '<select ' + attr + ' aria-label="Kurum">' + (ak.length > 1 ? '<option value="">Kurum seç</option>' : '') + ak.map(function (k) {
      return '<option value="' + k.id + '"' + (k.id === secili ? ' selected' : '') + '>' + hx(k.ad) + '</option>';
    }).join('') + '</select>';
  }

  /* Yönetim: hangi şube bu hafta hangi konuda (6.38). Kurum türüne ve kuruma göre gruplu; veriler uyariVerisi'nden. */
  function bolumHafta() {
    if (!YH(['zumre_gor', 'tum_gor'])) return '';
    var kl = V.kurumlar.filter(function (k) { return U.subeler.some(function (s) { return s.kurum_id === k.id; }); })
      .sort(function (a, b) { return (a.tur || '').localeCompare(b.tur || '') || a.ad.localeCompare(b.ad, 'tr'); });
    var govde = kl.map(function (k) {
      var sl = U.subeler.filter(function (s) { return s.kurum_id === k.id; }).sort(function (a, b) { return (a.ders_gunu || 9) - (b.ders_gunu || 9) || a.ad.localeCompare(b.ad, 'tr'); });
      return '<h3 style="margin:14px 0 6px">' + hx(k.ad) + (KURUM_TUR[k.tur] && k.ad.indexOf(KURUM_TUR[k.tur]) < 0 ? ' <small class="pbos">' + hx(KURUM_TUR[k.tur]) + '</small>' : '') + '</h3><table class="ptab"><tr><th>Şube</th><th>Öğretmen</th><th>Bu haftanın konusu</th></tr>' + sl.map(function (s) {
        return '<tr><td><b>' + hx(s.ad) + '</b><br><small>' + hx(ders(s.ders_id).ad) + (s.ders_gunu ? ' · ' + DA_GUN[s.ders_gunu] : '') + '</small></td><td>' + kisiAd(kisi(s.ogretmen_id)) + '</td><td>' + haftaHucre(s) + '</td></tr>';
      }).join('') + '</table>';
    }).join('');
    return '<section class="pkart"><h2>Şubeler bu hafta hangi konuda</h2><p class="note">Bu hafta ders kaydı girilen konu, pazar gününe kadar burada kalır. Kayıt yoksa şubenin sıradaki konusu görünür.</p>' +
      (govde || '<p class="pbos">Dersi ve öğretmeni olan şube yok.</p>') + '</section>';
  }
  function haftaHucre(s) {
    var k = U.oturumlar.filter(function (o) { return o.ders_id === s.ders_id; }), hk = daHaftaKonusu(s, k, U.yoklamalar, U.takvim);
    return daHaftaHtml(hk) + planSatiri(s, hk, k.length);
  }

  /* ---------- Kaçıncı hafta ve yaklaşan tatiller (docs/MIMARI.md 6.67; hesap js/yakin-tatil.js) */
  function takvimVar() { return !!window.daYakinTatil && V.olaylar != null && daModulAcik(V.moduller, 'takvim'); }
  function gunAy(t) { return daTarihKisa(t) + ' ' + DA_GUN[daYakinTatil.gun(t)]; }
  /* Panelin başlığında, her bölümde görünen satır: eğitim yılının kaçıncı haftası */
  function haftaSatiri() {
    if (!takvimVar()) return '';
    var h = daYakinTatil.hafta(V.donemler, V.olaylar, tkIso(new Date()));
    if (!h) return '';
    if (h.durum !== 'icinde') return '<p class="tat-hafta">' + hx(h.yil.ad) + ' eğitim yılı ' + (h.durum === 'once' ? 'başlangıcı: <b>' + gunAy(h.yil.baslangic) + '</b>' : '<b>' + gunAy(h.yil.bitis) + '</b> günü bitti') + '</p>';
    var a = h.bas.split('-'), b = h.bit.split('-');
    return '<p class="tat-hafta">Akademik takvime göre <b class="tat-no">' + h.no + '. hafta</b>' +
      '<span>' + (a[1] === b[1] ? +a[2] : daTarihKisa(h.bas)) + ' – ' + daTarihKisa(h.bit) + (h.donem ? ' · ' + h.donem + '. dönem' : '') + '</span>' +
      (h.tatil ? rozet((h.tatil.hafta ? 'Bu hafta tatil: ' : 'Bugün tatil: ') + h.tatil.ad, 'bek') : '') +
      '<small>Eğitim yılı ' + daTarihKisa(h.yil.baslangic) + ' haftasından sayılır, tatil haftaları da sayıya girer' + (h.tatilHafta ? ' (şimdiye kadar ' + h.tatilHafta + ')' : '') + '.</small></p>';
  }
  /* Şubenin takvime göre olması gereken konu ve farkı. Tatile denk gelen dersler plandan çıkarılmıştır (5.5). */
  function planSatiri(s, hk, toplam) {
    var t = (U.takvim || {})[s.id], gec = daHaftaGecikme(hk, daPlanTakvim(U.takvim, s, toplam)).replace('hafta', 'oturum');
    if (!t) return gec && gec !== 'planla aynı' ? '<br><small>' + gec + '</small>' : '';
    if (t.baslangic_yok) return '<br><small class="pbos">Derse başlama tarihi yok, takvimdeki yeri hesaplanamıyor.' + (s.ogretmen_id && s.ogretmen_id !== P.id ? '' : ' <a href="sinif.html?sube=' + s.id + '&amp;sekme=ayar">Tarihi gir</a>') + '</small>';
    if (!t.plan_no) return '';
    return '<br><small class="tat-plan">Takvime göre olması gereken: <b>Oturum ' + t.plan_no + '</b>' + (t.kayip ? ' (tatile gelen ' + t.kayip + ' ders sayılmadı)' : '') +
      (gec ? ' · <b class="' + (/geride/.test(gec) ? 'tat-geri' : 'tat-iyi') + '">' + gec + '</b>' : '') + '</small>';
  }
  /* Bölümün üstüne "Yaklaşan tatiller" kartını koyar. kapsam: ogretmen (kendi şubeleri, sol menüdeki kurum), kurum (yönettiği kurumlar), yonetim (gördüğü bütün şubeler) */
  function bolumTatil(kapsam, govde) {
    if (!govde || !takvimVar()) return govde;
    var ogt = kapsam === 'ogretmen', bugun = tkIso(new Date()), km = kapsam === 'kurum' ? yonettigimKurumlar() : null, ek = ogt ? V.program && DA._progEk || [] : [];
    var hepsi = U.subeler.filter(function (s) { return ogt ? s.ogretmen_id === P.id : !km || km.indexOf(s.kurum_id) >= 0; });
    function secili(x) { return !ogt || !V.kurumSec || x.kurum_id === V.kurumSec; }
    var sub = daProgramSirala(hepsi.filter(secili), V.program), kl = km || sub.map(function (s) { return s.kurum_id; }).concat(ogt ? (V.kurumSec ? [V.kurumSec] : kurumlarim('ogretmen')) : []);
    kl = kl.filter(function (x, i) { return x && kl.indexOf(x) === i; });
    var g = { bugun: bugun, olaylar: ogt ? V.olaylar : V.olaylar.filter(function (o) { return !o.sube_id; }), kurumlar: kl, subeler: sub, takvim: U.takvim, ek: ek.filter(secili),
      yil: tkYili(bugun) || tkEtkinYil(), yarim: function (o) { return ['resmi_tatil', 'ara_tatil', 'yariyil'].indexOf(o.tur) >= 0; } };
    var L = daYakinTatil.liste(g);
    /* Kurum seçiliyken öbür kurumdaki dersler sayılıp yazılır; yoksa "dersin yok" yanlış anlaşılır */
    var obur = {};
    if (ogt && V.kurumSec) {
      var dis = hepsi.filter(function (s) { return !secili(s); }), disEk = ek.filter(function (d) { return !secili(d); });
      if (dis.length || disEk.length) daYakinTatil.liste(Object.assign({}, g, { subeler: dis, ek: disEk, kurumlar: [] })).forEach(function (x) { obur[x.olay.id] = x.ders; });
    }
    var bilinen = sub.filter(function (s) { var t = (U.takvim || {})[s.id]; return t && !t.baslangic_yok; }), tarihsiz = sub.filter(function (s) { return ((U.takvim || {})[s.id] || {}).baslangic_yok; });
    var dersli = bilinen.length + g.ek.length > 0, saatsiz = false;
    function dersYaz(d, t) {
      var x = d.sube, saat = '', kr = kl.length > 1 && (d.sube || d.ek).kurum_id;
      if (d.ek) return '<li><b>' + hx(d.ek.ad) + '</b> <span class="tat-saat">' + d.ek.bas + '–' + d.ek.bit + '</span>' + (kr ? ' <small>' + hx(kurum(kr).ad) + '</small>' : '') + '</li>';
      (((V.program || {})[x.id] || {}).g || []).forEach(function (y) { if (y[0] === daYakinTatil.gun(t)) saat = y[1].join(', '); });
      if (!saat) saatsiz = true;
      return '<li><b>' + hx(x.ad) + '</b> ' + (saat ? '<span class="tat-saat">' + hx(saat) + '</span> ' : '') +
        '<small>' + [hx(ders(x.ders_id).ad), x.ogretmen_id !== P.id ? kisiAd(kisi(x.ogretmen_id)) : '', kr ? hx(kurum(kr).ad) : ''].filter(Boolean).join(' · ') + '</small></li>';
    }
    function dersler(x) {
      if (x.yarim) return '<p class="tat-yok">Takvimde bu gün ders var görünüyor.</p>';
      var o = x.olay, ob = obur[o.id] ? ' Öbür kurumunda ' + obur[o.id] + ' ders yapılmayacak.' : '';
      if (!dersli) return ob ? '<p class="tat-yok">' + ob.trim() + '</p>' : '';
      if (!x.ders) return '<p class="tat-yok">' + (ogt ? (V.kurumSec ? 'Bu kurumda o ' : 'O ') + (o.baslangic === o.bitis ? 'gün' : 'günlerde') + ' dersin yok.' : 'Bu tarihe denk gelen ders yok.') + ob + '</p>';
      var tek = o.baslangic === o.bitis, ic = x.gunler.map(function (d) {
        return (tek ? '' : '<p class="tat-gun">' + gunAy(d.tarih) + '</p>') + '<ul>' + d.dersler.map(function (y) { return dersYaz(y, d.tarih); }).join('') + '</ul>';
      }).join('');
      var ozet = '<b>' + x.ders + ' ders yapılmayacak</b>' + (tek ? '' : ' <small>(' + x.gunler.length + ' gün)</small>');
      return (ogt && x.ders <= 6 ? '<p class="tat-ozet">' + ozet + '</p>' + ic : '<details><summary>' + ozet + '</summary>' + ic + '</details>') + (ob ? '<p class="tat-yok">' + ob.trim() + '</p>' : '');
    }
    function satir(x) {
      var o = x.olay, b = o.baslangic.split('-'), suren = o.baslangic <= bugun;
      return '<li class="tat-satir"><div class="tat-tarih" aria-hidden="true"><b>' + (+b[2]) + '</b><span>' + daTarihKisa(o.baslangic).split(' ')[1] + '</span></div><div class="tat-ic"><p class="tat-ad"><b>' + hx(o.ad) + '</b> ' +
        rozet(suren ? (o.bitis === bugun ? 'Bugün' : 'Sürüyor') : x.kalan === 1 ? 'Yarın' : x.kalan + ' gün sonra', x.kalan <= 7 ? 'bek' : '') + '</p>' +
        '<p class="tat-ne">' + gunAy(o.baslangic) + (o.bitis !== o.baslangic ? ' – ' + gunAy(o.bitis) : '') + (genel1(o) ? '' : ' · yalnız ' + tkKapsamAd(o)) +
        (x.icinde.length ? ' · içinde: ' + x.icinde.map(function (i) { return hx(i.ad); }).join(', ') : '') + '</p>' + dersler(x) + '</div></li>';
    }
    function genel1(o) { return !o.kurum_id && !o.sube_id; }
    var ilk = L.slice(0, 3).map(satir).join(''), kalan = L.slice(3).map(satir).join('');
    var not = [];
    if (ogt && !dersli && !tarihsiz.length) not.push(sub.length ? 'Ders bilgisi şu an okunamadı; yalnız tatiller gösteriliyor.' : 'Şuben ya da ders programın olunca, o gün hangi derslerin yapılmayacağı da burada yazar. <a href="program.html">Ders programı</a>');
    if (tarihsiz.length) not.push(ogt ? tarihsiz.map(function (s) { return '<a href="sinif.html?sube=' + s.id + '&amp;sekme=ayar">' + hx(s.ad) + '</a>'; }).join(', ') + ' için derse başlama tarihi yok; bu ' + (tarihsiz.length > 1 ? 'şubeler' : 'şube') + ' listeye girmedi.'
      : tarihsiz.length + ' şubenin derse başlama tarihi yok; dersleri listeye girmedi.');
    if (ogt && saatsiz) not.push('Saati yazmayan şubeyi <a href="program.html">Ders programına</a> eklersen saati de görünür.');
    return '<section class="pkart tat-kart"><h2 data-ek>Yaklaşan tatiller</h2>' + (ilk ? '<ul class="tat-liste">' + ilk + '</ul>' : '<p class="pbos">Takvimde yaklaşan tatil yok.</p>') +
      (kalan ? '<details class="tat-hepsi"><summary>Sonraki tatiller (' + (L.length - 3) + ')</summary><ul class="tat-liste">' + kalan + '</ul></details>' : '') +
      not.map(function (n) { return '<p class="note">' + n + '</p>'; }).join('') + '</section>' + govde;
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
        var n = U.ogrenciler.filter(function (o) { return o.sube_id === s.id && o.aktif; }).length;
        var son = U.yoklamalar.filter(function (y) { return y.sube_id === s.id; }).map(function (y) { return y.tarih; }).sort().pop();
        return '<tr><td><b>' + hx(s.ad) + '</b><br><small>' + hx(ders(s.ders_id).ad) + '</small></td><td>' + kisiAd(kisi(s.ogretmen_id)) +
          '</td><td>' + haftaHucre(s) +
          '</td><td>' + n + '</td><td>' + (son ? son.split('-').reverse().join('.') : '<span class="pbos">kayıt yok</span>') + '</td></tr>';
      }).join('');
      return '<section class="pkart"><h2>' + hx(kr.ad) + '</h2>' +
        '<div class="psay"><div><b>' + ogr.length + '</b>öğretmen</div><div><b>' + sl.length + '</b>şube</div><div><b>' +
        sl.reduce(function (t, s) { return t + U.ogrenciler.filter(function (o) { return o.sube_id === s.id && o.aktif; }).length; }, 0) + '</b>öğrenci</div></div>' +
        (ogr.length ? '<p class="note">Öğretmenler: ' + ogr.map(function (u) { return kisiAd(kisi(u.kisi_id)); }).join(', ') + '</p>' : '') +
        (satir ? '<table class="ptab"><tr><th>Şube</th><th>Öğretmen</th><th>Bu hafta</th><th>Öğrenci</th><th>Son ders</th></tr>' + satir + '</table>'
               : '<p class="pbos">Bu kurumda henüz şube yok.</p>') +
        '<div class="ad-duzen"><a class="btn primary" href="rapor.html?kurum=' + kid + '">' + hx(kr.ad) + ' raporları</a></div></section>';
    }).join('');
  }

  /* Kurumlar: üstte kurum seçici ve özet tablo; seçilen kurumun adı, türü, durumu ve üyeleri düzenlenir.
     İzin: kurum_yonet (RPC'ler veritabanında da denetler: kurum_kaydet, kurum_tur_ayarla, kurum_uyelik, kurum_sil). */
  var KURUM_SEC = null;
  try { KURUM_SEC = sessionStorage.getItem('da_kurum_sec'); } catch (e) {}
  function kurumSecKaydet(id) { KURUM_SEC = id; try { sessionStorage.setItem('da_kurum_sec', id); } catch (e) {} }
  function bolumKurumlar() {
    if (!Y('kurum_yonet')) return '';
    var turVar = V.kurumlar.some(function (k) { return k.tur !== undefined; });
    var liste = V.kurumlar.slice().sort(function (a, b) { return a.ad.localeCompare(b.ad, 'tr'); });
    if (KURUM_SEC !== 'yeni' && !liste.some(function (k) { return k.id === KURUM_SEC; })) KURUM_SEC = liste[0] ? liste[0].id : 'yeni';
    function sayilar(kr) {
      var uy = V.kuye.filter(function (u) { return u.kurum_id === kr.id; });
      return { uy: uy, ogr: uy.filter(function (u) { return u.gorev === 'ogretmen'; }).length,
        yon: uy.filter(function (u) { return u.gorev === 'yonetici'; }).length,
        sube: U.subeler.filter(function (s) { return s.kurum_id === kr.id; }).length };
    }
    var secici = '<div class="ad-duzen kurum-secici"><label>Kurum <select data-kurum-sec aria-label="Düzenlenecek kurum">' +
      liste.map(function (k) { return '<option value="' + k.id + '"' + (k.id === KURUM_SEC ? ' selected' : '') + '>' + hx(k.ad) + (k.aktif ? '' : ' (pasif)') + '</option>'; }).join('') +
      '<option value="yeni"' + (KURUM_SEC === 'yeni' ? ' selected' : '') + '>+ Yeni kurum ekle</option></select></label></div>';
    var form;
    if (KURUM_SEC === 'yeni') {
      form = '<div class="kurum-form" data-kurum-form=""><h3>Yeni kurum</h3><div class="ogr-grid">' +
        '<label>Kurum adı<input type="text" data-kr="ad" maxlength="80" placeholder="Örnek: Halkalı Bilgi Evi"></label>' +
        (turVar ? '<label>Tür' + turSec('bilgi_evi', 'data-kr="tur"') + '</label>' : '') + '</div>' +
        '<div class="ad-duzen"><button class="btn primary" type="button" data-a="kurum-kaydet" data-id="">Kurumu ekle</button></div></div>';
    } else {
      var kr = kurum(KURUM_SEC), n = sayilar(kr), aktifler = V.kisiler.filter(function (k) { return k.durum === 'aktif'; });
      var uyeSatir = n.uy.map(function (u) {
        return '<tr><td>' + kisiAd(kisi(u.kisi_id)) + '</td><td>' + (u.gorev === 'yonetici' ? rozet('Kurum yöneticisi') : 'Öğretmen') +
          '</td><td class="act"><button class="btn" type="button" data-a="kurum-uye" data-kurum="' + kr.id + '" data-id="' + u.kisi_id +
          '" data-gorev="' + u.gorev + '" data-ekle="0">Çıkar</button></td></tr>';
      }).join('');
      var subeSatir = U.subeler.filter(function (s) { return s.kurum_id === kr.id; }).map(function (s) {
        return '<tr><td><b>' + hx(s.ad) + '</b></td><td>' + hx(ders(s.ders_id).ad) + '</td><td>' + kisiAd(kisi(s.ogretmen_id)) + '</td></tr>';
      }).join('');
      form = '<div class="kurum-form" data-kurum-form="' + kr.id + '"><h3>' + hx(kr.ad) + ' ' + (kr.aktif ? rozet('Aktif', 'ok') : rozet('Pasif', 'red')) + '</h3>' +
        '<div class="psay"><div><b>' + n.ogr + '</b>öğretmen</div><div><b>' + n.yon + '</b>yönetici</div><div><b>' + n.sube + '</b>şube</div></div>' +
        '<div class="ogr-grid"><label>Kurum adı<input type="text" data-kr="ad" maxlength="80" value="' + hx(kr.ad) + '"></label>' +
        (turVar ? '<label>Tür' + turSec(kr.tur, 'data-kr="tur"') + '</label>' : '') +
        '<label class="kutu-satir"><input type="checkbox" data-kr="aktif"' + (kr.aktif ? ' checked' : '') + '> Aktif (pasif kurumda yeni şube açılmaz, öğrenci girişte göremez)</label></div>' +
        '<div class="ad-duzen"><button class="btn primary" type="button" data-a="kurum-kaydet" data-id="' + kr.id + '">Değişiklikleri kaydet</button>' +
        '<span style="flex:1"></span><button class="btn" type="button" data-a="kurum-sil" data-id="' + kr.id + '" data-ad="' + hx(kr.ad) + '"' +
        (n.sube ? ' disabled title="Bağlı şubesi olan kurum silinemez; pasife alabilirsin"' : ' title="Kalıcı siler"') + '>Kurumu sil</button></div>' +
        '<h3>Öğretmenler ve yöneticiler</h3>' +
        (uyeSatir ? '<table class="ptab"><tr><th>Kişi</th><th>Görev</th><th></th></tr>' + uyeSatir + '</table>' : '<p class="pbos">Bu kurumda henüz kimse yok.</p>') +
        '<div class="ad-duzen"><select data-kr="kisi" aria-label="Kişi">' + aktifler.map(function (k) {
          return '<option value="' + k.id + '">' + kisiAd(k) + '</option>'; }).join('') + '</select>' +
        '<select data-kr="gorev" aria-label="Görev"><option value="ogretmen">Öğretmen olarak</option><option value="yonetici">Kurum yöneticisi olarak</option></select>' +
        '<button class="btn" type="button" data-a="kurum-uye-ekle" data-kurum="' + kr.id + '">Kuruma ekle</button></div>' +
        (subeSatir ? '<h3>Şubeler</h3><table class="ptab"><tr><th>Şube</th><th>Ders</th><th>Öğretmen</th></tr>' + subeSatir + '</table>' +
          '<p class="note">Şubenin kurumunu değiştirmek için “Şubeler, kurumları ve öğretmenleri” bölümünü kullan.</p>' : '') + '</div>';
    }
    var ozet = liste.map(function (k) {
      var n = sayilar(k);
      return '<tr' + (k.id === KURUM_SEC ? ' class="secili"' : '') + '><td><b>' + hx(k.ad) + '</b></td><td>' + (turVar ? hx(KURUM_TUR[k.tur] || '—') : '') + '</td><td>' + n.ogr +
        '</td><td>' + n.sube + '</td><td>' + (k.aktif ? rozet('Aktif', 'ok') : rozet('Pasif', 'red')) +
        '</td><td class="act"><button class="btn" type="button" data-kurum-duzenle="' + k.id + '">Düzenle</button></td></tr>';
    }).join('');
    return '<section class="pkart" id="bilgi-evleri"><h2>Kurumlar (' + V.kurumlar.length + ')</h2>' +
      '<p class="note">Listeden bir kurum seç, bilgilerini ve üyelerini düzenle. Bir öğretmen birden çok kurumda ders verebilir; her şube bir kuruma bağlıdır.</p>' +
      secici + form +
      (ozet ? '<details class="kurum-liste"' + (liste.length <= 12 ? ' open' : '') + '><summary>Bütün kurumlar</summary><table class="ptab"><tr><th>Kurum</th><th>' + (turVar ? 'Tür' : '') +
        '</th><th>Öğretmen</th><th>Şube</th><th>Durum</th><th></th></tr>' + ozet + '</table></details>' : '') + '</section>';
  }

  function bolumBekleyen() {
    if (!Y('uye_onayla')) return '';
    var tam = Y('yetki_yonet'), liste = bekleyenler();
    var satir = liste.map(function (k) {
      var ist = (V.kistek || []).filter(function (x) { return x.kisi_id === k.id; });
      var secim = (tam ? unvanSec('ogretmen', 'data-f="unvan"') + ' ' + zumreSec(P.zumre_id, 'data-f="zumre"') + ' ' : '') + kurumSec('data-f="kurum"', ist[0] && ist[0].kurum_id) + ' ';
      return '<tr><td><b>' + kisiAd(k) + '</b><br><small>' + hx(k.eposta) + '</small>' + (ist.length ? '<br><small>Seçtiği kurum: ' + ist.map(function (x) { return hx(x.kurum); }).join(', ') + '</small>' : '') + '</td><td><small>' + hx(tarih(k.olusturma)) + '</small></td><td class="act">' + secim +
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

  /* 50: öğretmenin kendi seçtiği kurumlar. Hesabı bekleyenlerin istekleri "Onay bekleyen hesaplar"da yazar. */
  function bolumKurumIstek() {
    if (!V.kistek || !kurumIstekKarar()) return '';
    var satir = kurumIstekleri().map(function (x) {
      return '<tr><td><b>' + hx(x.ad_soyad || x.eposta) + '</b></td><td>' + hx(x.kurum) + '<br><small>' + hx(tarih(x.olusturma)) + '</small></td><td class="act">' +
        '<button class="btn primary" data-a="kurum-karar" data-id="' + x.id + '" data-onay="1" type="button">Onayla</button> ' +
        '<button class="btn" data-a="kurum-karar" data-id="' + x.id + '" data-onay="0" type="button">Reddet</button></td></tr>';
    }).join('');
    return '<section class="pkart"><h2>Kurum istekleri</h2><p class="note">Öğretmenin ders verdiğini söylediği kurumlar. Onaylayınca öğretmen o kurumun boş şubelerini görür ve alabilir. Senin eklediğin kurumlar onay beklemez.</p>' +
      (satir ? '<table class="ptab"><tr><th>Öğretmen</th><th>Kurum</th><th></th></tr>' + satir + '</table>' : '<p class="pbos">Bekleyen kurum isteği yok.</p>') + '</section>';
  }

  /* 70: öğretmenin şube açma ve silme isteği (6.63). Silme şubeyi arşive kaldırır; öğrenci kayıtları durur. */
  function subeIstekKayit(x) { return (x.ogrenci || 0) + ' öğrenci, ' + (x.yoklama || 0) + ' ders kaydı' + (x.proje ? ', ' + x.proje + ' proje' : ''); }
  function bolumSubeIstek() {
    if (!V.sistek || !YH(['sube_yonet', 'yetki_yonet'])) return '';
    var satir = V.sistek.map(function (x) {
      return '<tr><td><b>' + hx(x.ogretmen) + '</b><br><small>' + hx(tarih(x.olusturma)) + '</small></td><td>' + rozet({ ekle: 'Yeni şube', devir: 'Şube devri' }[x.tur] || 'Şube silme', { ekle: 'ok', devir: 'bek' }[x.tur] || 'red') + ' <b>' + hx(x.ad) + '</b>' + (x.tur === 'devir' ? ' → <b>' + hx(x.hedef) + '</b>' : '') + '<br><small>' +
        hx([x.ders, x.kurum, x.ders_gunu ? DA_GUN[x.ders_gunu] : ''].filter(Boolean).join(' · ')) + '</small>' + (x.aciklama ? '<br><small>Not: ' + hx(x.aciklama) + '</small>' : '') +
        (x.tur !== 'ekle' && x.ogrenci != null ? '<br>Şubede <b>' + hx(subeIstekKayit(x)) + '</b> var.' : '') + (x.hedef_yeni && !x.engel ? '<br><small>' + hx(x.hedef) + ' bu kurumda kayıtlı değil; onaylayınca kuruma da eklenir.</small>' : '') + (x.engel ? '<br><small class="hata">Onaylanamaz: ' + hx(x.engel) + '</small>' : '') + '</td><td class="act">' +
        (x.engel ? '' : '<button class="btn primary" data-a="sube-karar" data-id="' + x.id + '" data-onay="1" type="button">Onayla</button> ') +
        '<button class="btn" data-a="sube-karar" data-id="' + x.id + '" data-onay="0" type="button">Reddet</button></td></tr>';
    }).join('');
    return '<section class="pkart"><h2>Şube istekleri</h2><p class="note">Yeni şubeyi onaylayınca açılır ve isteyen öğretmene atanır. Devri onaylayınca şube öğrencileri ve bütün kayıtlarıyla yeni öğretmene geçer. Silmeyi onaylayınca şube arşive kalkar: öğrencileri giriş yapamaz, yoklama, puan ve projeler silinmez. <a href="subeler.html">Şubeler</a> sayfasındaki arşivden geri alabilirsin.</p>' +
      (satir ? '<table class="ptab"><tr><th>Öğretmen</th><th>İstek</th><th></th></tr>' + satir + '</table>' : '<p class="pbos">Bekleyen şube isteği yok.</p>') + '</section>';
  }

  /* Tek öğretmen listesi (6.31): site hesapları + İdari işlerdeki gruplarda, toplantı saatlerinde ve idari_ogretmenler'de geçen
     adlar. Eşleşme ada göre (adDuz; veritabanında ad_duz). Hesabı olmayanın anahtarı "ad:<düz ad>". */
  var OGRDUZ = new URLSearchParams(location.search).get('ogretmen') || '';
  function adDuz(a) { return String(a || '').trim().replace(/\s+/g, ' ').toLocaleLowerCase('tr'); }
  function idariZumre() { return P.zumre_id || (V.zumreler[0] || {}).id; }
  function idariCek() {
    var z = idariZumre(), d = (V.donemler || []).find(function (x) { return x.aktif; }) || (V.donemler || [])[0];
    if (ONIZ || !z || !d || !daHerhangi(GERCEK, ['zumre_gor', 'yetki_yonet'])) { V.idari = null; return Promise.resolve(); }
    return Promise.all([sec(sb.from('idari_ogretmenler').select('ad, aciklama, calisma').eq('zumre_id', z)),
      sec(sb.from('idari_gruplar').select('ogretmen, kurum_id').eq('zumre_id', z).eq('donem_id', d.id)),
      sec(sb.from('idari_musait').select('ad').eq('zumre_id', z).eq('donem_id', d.id))
    ]).then(function (a) { V.idari = { donem: d, liste: a[0], grup: a[1], musait: a[2] }; }, function () { V.idari = null; });
  }
  function ogretmenListe() {
    var tam = Y('yetki_yonet'), m = {}, l = [], z = idariZumre();
    V.kisiler.forEach(function (k) {
      if (k.durum === 'beklemede' || !(tam || k.zumre_id === P.zumre_id)) return;
      var o = { id: k.id, k: adDuz(k.ad_soyad), ad: k.ad_soyad || k.eposta || '?', hesap: k, yazim: [], grup: [], musait: false, not: '' };
      l.push(o); if (o.k && k.zumre_id === z && !m[o.k]) m[o.k] = o;
    });
    var al = function (ad) {
      ad = String(ad || '').trim(); if (!ad) return null;
      var k = adDuz(ad), o = m[k];
      if (!o) { o = m[k] = { id: 'ad:' + k, k: k, ad: ad, hesap: null, yazim: [], grup: [], musait: false, not: '' }; l.push(o); }
      if (o.yazim.indexOf(ad) < 0) o.yazim.push(ad);
      return o;
    };
    if (V.idari) {
      V.idari.liste.forEach(function (x) { var o = al(x.ad); o.not = o.not || x.aciklama || ''; o.calisma = o.calisma || x.calisma || ''; o.kayitli = o.kayitli || x.ad; });
      V.idari.grup.forEach(function (g) { var o = al(g.ogretmen); if (o) o.grup.push(g); });
      V.idari.musait.forEach(function (x) { var o = al(x.ad); if (o) o.musait = true; });
    }
    return l.sort(function (a, b) { return a.ad.localeCompare(b.ad, 'tr'); });
  }
  /* "Hülya" yazılmış, listede tek bir "Hülya …" var: aynı kişi olabilir */
  function ogrBenzer(o, l) {
    if (o.hesap) return null;
    var b = l.filter(function (x) { return x !== o && x.k.indexOf(o.k + ' ') === 0; });
    return b.length === 1 ? b[0] : null;
  }
  function idariAdDegis(o, hedef, ad) { return rpc('idari_ogretmen_adi', { p_zumre: idariZumre(), p_eski: o.yazim.concat(hedef ? hedef.yazim : []), p_yeni: ad }); }
  function birlesSor(a, b) {
    return confirm('“' + a + '” ile “' + b + '” aynı kişi olarak birleştirilsin mi?\n\nGrupları ve toplantı saatleri tek kişide toplanır. Geri ayırmak için grupları tek tek düzeltmen gerekir.');
  }
  var CALISMA = { tam: 'Tam zamanlı', part: 'Part time' }; // idari_ogretmenler.calisma (43)
  function calismaSec(v, ek) {
    return '<label>Çalışma şekli<select ' + ek + '><option value="">Seçilmedi</option>' + Object.keys(CALISMA).map(function (c) {
      return '<option value="' + c + '"' + (c === v ? ' selected' : '') + '>' + CALISMA[c] + '</option>'; }).join('') + '</select></label>';
  }
  function ogretmenDuzenForm(o) {
    var tam = Y('yetki_yonet'), k = o.hesap, ad = hx(o.ad), id = hx(o.id);
    var bas = '<div class="ogr-form-kutu" data-ogr-form="' + id + '"><h3>' + ad + '</h3><div class="ogr-grid"><label>Ad soyad<input type="text" data-od="ad" maxlength="60" value="' + hx(k ? k.ad_soyad : o.ad) + '"></label>' +
      (V.idari && (!k || k.zumre_id === idariZumre()) ? calismaSec(o.calisma, 'data-od="calisma"') + '<label>Not (branş, görev)<input type="text" data-od="not" maxlength="120" value="' + hx(o.not) + '"></label>' : '') + '</div>';
    var kaydet = '<div class="ad-duzen"><button class="btn primary" type="button" data-a="ogretmen-kaydet" data-id="' + id + '">Kaydet</button>';
    if (!k) return bas + '<p class="note">Aynı kişinin adını tam yazarsan iki satır birleşir.</p>' + kaydet + '</div><div class="ogr-ayril"><p class="note">Siteye giriş hesabı yok.' +
      (o.grup.length ? ' Silersen ' + hx(V.idari.donem.ad) + ' yılındaki ' + o.grup.length + ' grubunun öğretmeni boş kalır.' : '') + '</p>' +
      (Y('uye_onayla') || tam ? '<button class="btn" data-a="ogretmen-hesap" data-id="' + id + '" type="button">Site hesabı aç</button> ' : '') +
      '<button class="btn idr-sil" data-a="ogretmen-sil" data-id="' + id + '" type="button">Sil</button></div></div>';
    var kl = kurumlarim('ogretmen', k.id);
    var dl = V.secimler.filter(function (s) { return s.ogretmen_id === k.id && s.durum === 'onaylandi'; }).map(function (s) { return s.ders_id; });
    var tik = function (tur, id, yazi, on) { return '<label class="idr-tik"><input type="checkbox" data-od="' + tur + '" value="' + id + '"' + (on ? ' checked' : '') + '> ' + hx(yazi) + '</label>'; };
    return bas +
      '<fieldset><legend>Bilgi evleri</legend><div class="idr-tikler">' + V.kurumlar.filter(function (x) { return x.aktif; }).map(function (x) { return tik('kurum', x.id, x.ad, kl.indexOf(x.id) >= 0); }).join('') + '</div></fieldset>' +
      '<fieldset><legend>Verdiği dersler</legend><div class="idr-tikler">' + V.dersler.filter(function (d) { return !dersArsivMi(d) && (tam || d.zumre_id === P.zumre_id); }).map(function (d) { return tik('ders', d.id, d.ad + ' (' + d.sinif + ')', dl.indexOf(d.id) >= 0); }).join('') + '</div></fieldset>' +
      kaydet + '</div>' +
      (k.id === P.id ? '' : '<div class="ogr-ayril"><p class="note">Ayrılan öğretmeni <b>bilgi evlerinden çıkar</b>: hesabı kapanır, kayıtları kalır. <b>Hesabı sil</b> yalnız şubesi ve hazırladığı içerik olmayan hesapta çalışır; gruplardaki adı kalır.</p>' +
        (k.durum === 'pasif' ? '' : '<button class="btn" data-a="ogretmen-cikar" data-id="' + id + '" data-ad="' + ad + '" type="button">Bilgi evlerinden çıkar</button> ') +
        '<button class="btn idr-sil" data-a="ogretmen-sil" data-id="' + id + '" type="button">Hesabı sil</button></div>') + '</div>';
  }
  function bolumZumre() {
    if (!YH(['zumre_gor', 'uye_onayla'])) return '';
    var tam = Y('yetki_yonet'), ekler = Y('uye_onayla') || tam, liste = ogretmenListe();
    var satir = liste.map(function (o) {
      var k = o.hesap, acik = OGRDUZ === o.id, izin = k ? tam || (Y('uye_onayla') && k.id !== P.id && !ustYetkili(k)) : true, b = ogrBenzer(o, liste), bilgi = [];
      if (k) {
        var dl = V.secimler.filter(function (s) { return s.ogretmen_id === k.id && s.durum === 'onaylandi'; }).map(function (s) { return hx(ders(s.ders_id).ad); });
        var kl = kurumlarim('ogretmen', k.id).map(function (x) { return hx(kurum(x).ad); });
        if (dl.length) bilgi.push(dl.join(', '));
        if (kl.length) bilgi.push('<small>Site: ' + kl.join(', ') + '</small>');
      }
      if (o.grup.length) bilgi.push('<small>' + o.grup.length + ' grup: ' + V.kurumlar.filter(function (x) { return o.grup.some(function (g) { return g.kurum_id === x.id; }); }).map(function (x) { return hx(x.ad); }).join(', ') + '</small>');
      if (o.not) bilgi.push('<small>' + hx(o.not) + '</small>');
      var islem = (b ? '<button class="btn" data-a="ogretmen-birles" data-id="' + hx(o.id) + '" data-hedef="' + hx(b.id) + '" type="button">' + hx(b.ad) + ' ile birleştir</button> ' : '') +
        (izin ? '<button class="btn" data-a="ogretmen-duzenle" data-id="' + hx(o.id) + '" type="button" aria-expanded="' + acik + '">' + (acik ? 'Kapat' : 'Düzenle') + '</button> ' : '') +
        (k && izin && Y('uye_onayla') && k.id !== P.id ? '<button class="btn" data-a="durum" data-id="' + k.id + '" data-durum="' + (k.durum === 'pasif' ? 'aktif" type="button">Tekrar aktif yap' : 'pasif" type="button">Pasif yap') + '</button>' : '');
      return '<tr' + (k && k.durum === 'pasif' ? ' class="pasif"' : '') + '><td><b>' + hx(o.ad) + '</b>' + (o.calisma ? '<br>' + rozet(CALISMA[o.calisma], 'cal-' + o.calisma) : '') + (k ? '<br><small>' + hx(k.eposta) + '</small>' : '') + '</td><td>' +
        (!k ? '<span class="pbos">Hesabı yok</span>' : k.durum === 'aktif' ? rozet(unvanAd(k.unvan) || '—') : durumRozet(k.durum)) + '</td><td>' + (bilgi.join('<br>') || '–') + '</td><td class="act">' + islem + '</td></tr>' +
        (acik && izin ? '<tr class="ogr-duz"><td colspan="4">' + ogretmenDuzenForm(o) + '</td></tr>' : '');
    }).join('');

    var ekleKutu = '';
    if (ekler || V.idari) {
      var sade = !V.idari; // idari liste yoksa ekleme her zaman hesapla olur
      var opt = function (l, f) { return '<option value="">Seçilmedi</option>' + l.map(function (x) { return '<option value="' + x.id + '">' + hx(f(x)) + '</option>'; }).join('') + '</select></label>'; };
      var kayitLink = location.origin + location.pathname.replace(/[^/]*$/, '') + 'giris.html';
      ekleKutu = '<div class="ogr-form-kutu" id="yo-kutu"><div class="pbas"><h3>Öğretmen ekle</h3><span style="flex:1"></span>' +
        (ekler ? '<button class="btn" type="button" data-a="davet-kopya" data-url="' + hx(kayitLink) + '">Kayıt bağlantısını kopyala</button>' : '') + '</div>' +
        '<div class="ogr-grid"><label>Ad soyad<input type="text" id="yo-ad" maxlength="60" placeholder="Örn. Ayşe Demir"></label>' +
        (V.idari ? calismaSec('', 'id="yo-calisma"') + '<label>Not (isteğe bağlı)<input type="text" id="yo-not" maxlength="120" placeholder="Branş, görev"></label>' : '') + '</div>' +
        (ekler ? '<label class="idr-tik"' + (sade ? ' hidden' : '') + '><input type="checkbox" id="yo-hesap"' + (sade ? ' checked' : '') + '> Siteye giriş hesabı da aç</label>' +
          '<div id="yo-hesap-alan"' + (sade ? '' : ' hidden') + '><div class="ogr-grid"><label>E-posta<input type="email" id="yo-eposta" maxlength="120" placeholder="ornek@okul.edu.tr"></label>' +
          '<label>Geçici şifre (en az 8 karakter)<input type="text" id="yo-sifre" maxlength="64" placeholder="Örn. Bilgievi2026"></label>' +
          '<label>Bilgi evi<select id="yo-kurum">' + opt(V.kurumlar.filter(function (x) { return x.aktif; }), function (x) { return x.ad; }) +
          '<label>İlk ders<select id="yo-ders">' + opt(V.dersler.filter(function (d) { return !dersArsivMi(d) && (tam || d.zumre_id === P.zumre_id); }), function (d) { return d.ad + ' (' + d.sinif + ')'; }) +
          (tam ? '<label>Unvan' + unvanSec('ogretmen', 'id="yo-unvan"') + '</label>' : '') + '</div></div>' : '') +
        '<div class="ad-duzen"><button class="btn primary" type="button" data-a="ogretmen-ekle">Öğretmeni ekle</button><span id="yo-durum" class="note" style="margin:0"></span></div></div>';
    }
    var sayCal = function (c) { return liste.filter(function (o) { return (o.calisma || '') === c && !(o.hesap && o.hesap.durum === 'pasif'); }).length; };
    return '<section class="pkart" id="ogretmenler"><h2>' + (tam ? 'Öğretmenler' : 'Zümre öğretmenleri') + ' (' + liste.length + ')</h2>' +
      '<p class="note">Bütün öğretmenler burada: siteye girenler de, yalnız gruplarda adı geçenler de. Ad burada değişince her yerde değişir.</p>' +
      (V.idari ? '<p class="note"><b>' + sayCal('tam') + '</b> tam zamanlı, <b>' + sayCal('part') + '</b> part time' + (sayCal('') ? ', <b>' + sayCal('') + '</b> seçilmedi' : '') + '</p>' : '') + ekleKutu +
      (satir ? '<table class="ptab"><tr><th>Öğretmen</th><th>Site hesabı</th><th>Dersler, bilgi evleri ve gruplar</th><th></th></tr>' + satir + '</table>' : '<p class="pbos">Henüz öğretmen yok.</p>') + '</section>';
  }

  /* Müfredatlar ve Arşiv: aktif müfredatı arşive alma veya arşivden geri çıkarma */
  function bolumMufredatArsiv() {
    if (!YH(['katalog_duzenle', 'yetki_yonet'])) return '';
    // Panelden eklenen ve henüz yayınlanmamış ders (48) arşivde değil, taslaktır
    function taslak(d) { return daOzelDers(d.kod) && d.aktif === false && !d.arsiv; }
    var aktifler = V.dersler.filter(function (d) { return !dersArsivMi(d) || taslak(d); });
    var arsivler = V.dersler.filter(function (d) { return dersArsivMi(d) && !taslak(d); });

    function satirYap(d, arsivde) {
      var ogSay = V.secimler.filter(function (s) { return s.ders_id === d.id && s.durum === 'onaylandi'; }).length;
      var subSay = U.subeler.filter(function (s) { return s.ders_id === d.id; }).length;
      var meta = ogSay + ' öğretmen' + (subSay ? ' · ' + subSay + ' şube' : '');
      var arsBilgi = arsivde
        ? '<br><small class="pbos">' + (d.arsiv_tarihi ? 'Arşiv: ' + tarih(d.arsiv_tarihi) : 'Arşivde') + (d.arsiv_notu ? ' · ' + hx(d.arsiv_notu) : '') + '</small>'
        : '';
      return '<tr' + (arsivde ? ' class="pasif"' : '') + '><td><b>' + hx(d.ad) + '</b> ' +
        (arsivde ? rozet('Arşivde', 'bek') : taslak(d) ? rozet('Taslak', 'bek') : rozet('Aktif', 'ok')) +
        '<br><small>' + hx(d.sinif) + ' · <code>' + hx(d.kod) + '</code></small>' + arsBilgi + '</td>' +
        '<td><small>' + meta + '</small></td>' +
        '<td class="act">' + (daOzelDers(d.kod) ? '<a class="btn" href="mufredat.html?yap=' + d.id + '">Düzenle</a> ' : '') +
          '<a class="btn" href="' + daSayfa(d.kod) + '">Müfredatı Aç</a> ' +
          (taslak(d) ? '' : arsivde
            ? '<button class="btn primary" type="button" data-a="ders-arsiv" data-id="' + d.id + '" data-arsiv="0" data-ad="' + hx(d.ad) + '">' + daSg('yenile') + 'Arşivden Çıkar</button>'
            : '<button class="btn" type="button" data-a="ders-arsiv" data-id="' + d.id + '" data-arsiv="1" data-ad="' + hx(d.ad) + '">' + daSg('arsiv') + 'Arşive Al</button>') +
        '</td></tr>';
    }

    var aktifSatir = aktifler.map(function (d) { return satirYap(d, false); }).join('');
    var arsivSatir = arsivler.map(function (d) { return satirYap(d, true); }).join('');

    return '<section class="pkart" id="mufredat-arsiv"><h2>' + daSg('ders') + 'Müfredatlar ve Arşiv</h2>' +
      '<p class="note">Var olan bir müfredatı arşive aldığında yeni ders seçimi ve yeni şube açma ekranlarında gizlenir; ' +
      '<b>eski şubeler, yoklama kayıtları, kazanımlar ve öğrenci portfolyoları silinmez, eksiksiz korunur.</b> İstediğin zaman arşivden geri çıkarabilirsin.</p>' +
      (YH(['mufredat_yonet', 'yetki_yonet']) ? '<p><a class="btn primary" href="mufredat.html?yap=yeni">Yeni ders ekle</a></p>' : '') +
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
      ders_secimi_karar: 'Ders seçimi karara bağlandı', kurum_istegi: 'Öğretmen kurum seçti', kurum_istegi_red: 'Kurum isteği reddedildi', kurumdan_ayril: 'Öğretmen kurumdan ayrıldı', sube_istek: 'Şube isteği geldi', sube_istek_karar: 'Şube isteği karara bağlandı', sube_istek_ac: 'Şube açıldı', sube_arsivle: 'Şube arşive kaldırıldı', sube_geri_al: 'Şube arşivden geri alındı', sube_devret: 'Şube devredildi', ilk_yonetici: 'Sistem kuruldu', rol_ver: 'Rol değişti (eski sistem)', yonetici_yap: 'Yöneticilik değişti (eski sistem)',
      kurum_kaydet: 'Bilgi evi kaydedildi', kurum_sil: 'Bilgi evi çıkarıldı', kuruma_ekle: 'Bilgi evine eklendi', kurumdan_cikar: 'Bilgi evinden çıkarıldı',
      ogretmen_ekle: 'Yeni öğretmen eklendi', ogretmen_cikar: 'Öğretmen çıkarıldı', ogretmen_guncelle: 'Öğretmen düzenlendi', ogretmen_sil: 'Öğretmen hesabı silindi',
      ders_arsivle: 'Müfredat arşive alındı', ders_arsiv_cikar: 'Müfredat arşivden çıkarıldı',
      ders_ekle: 'Yeni ders eklendi', ders_degistir: 'Ders bilgisi değişti', ders_yayinla: 'Ders yayına alındı', ders_taslak: 'Ders taslağa alındı', ders_sil: 'Ders silindi', ders_ogretmen_ata: 'Dersin öğretmenleri değişti',
      ders_konu_ekle: 'Derse konu eklendi', ders_konu_toplu: 'Derse toplu konu eklendi', ders_konu_degistir: 'Konu düzenlendi', ders_konu_sil: 'Konu silindi', ders_konu_sirala: 'Konuların sırası değişti',
      kurum_tur: 'Kurum türü değişti', sube_yonet: 'Şube düzenlendi', yetki_dagit: 'Zümrede yetki değişti', yetki_tanimla: 'Yeni yetki tanımlandı',
      yetki_sil: 'Yetki silindi', panel_kaydet: 'Panel kaydedildi', panel_sil: 'Panel silindi', modul_kaydet: 'Modül kaydedildi', modul_sil: 'Modül silindi' };
    var adlar = function (l) { return (l || []).map(function (c) { return hx(yetki(c).ad); }).join(', '); };
    var satir = V.kayit.map(function (r) {
      var kim = r.kim ? kisiAd(kisi(r.kim)) : 'Kurulum', a = r.ayrinti || {}, ayr = '';
      if (r.ne === 'hesap_durumu') ayr = kisiAd(kisi(r.hedef)) + ': ' + hx(HESAP_AD[a.eski] || a.eski) + ' → ' + hx(HESAP_AD[a.yeni] || a.yeni) + (a.unvan ? ' (' + hx(unvanAd(a.unvan)) + ')' : '');
      else if (r.ne === 'yetki_dagit') ayr = kisiAd(kisi(r.hedef)) + ((a.eklenen || []).length ? ' · eklendi: ' + adlar(a.eklenen) : '') + ((a.cikan || []).length ? ' · çıkarıldı: ' + adlar(a.cikan) : '');
      else if (/^(panel|modul|yetki)_(kaydet|sil|tanimla)$/.test(r.ne)) ayr = hx(a.ad || r.hedef) + (a.aktif === false ? ' · kapalı' : '');
      else if (r.ne === 'kurum_tur') ayr = hx(kurum(r.hedef).ad) + ' → ' + hx(KURUM_TUR[a.tur] || a.tur);
      else if (r.ne === 'sube_yonet') ayr = hx((U.subeler.find(function (x) { return x.id === r.hedef; }) || { ad: 'şube' }).ad) +
        (a.kurum && a.kurum !== a.eski_kurum ? ' → ' + hx(kurum(a.kurum).ad) : '') + (a.ogretmen && a.ogretmen !== a.eski_ogretmen ? ' · öğretmen: ' + kisiAd(kisi(a.ogretmen)) : '');
      else if (r.ne === 'yetki_ver') ayr = kisiAd(kisi(r.hedef)) + ': ' + hx(unvanAd(a.yeni_unvan) || '—') +
        ((a.eklenen || []).length ? ' · eklendi: ' + adlar(a.eklenen) : '') + ((a.cikan || []).length ? ' · çıkarıldı: ' + adlar(a.cikan) : '');
      else if (/^sube_(istek|istek_karar|istek_ac|arsivle|geri_al|devret)$/.test(r.ne)) ayr = hx(a.ad || '') + (a.ogretmen ? ' · ' + kisiAd(kisi(a.ogretmen)) : '') + (r.ne === 'sube_istek_karar' ? ' · ' + (a.onay ? 'onaylandı' : 'reddedildi') : '');
      else if (r.ne === 'unvan_kaydet' || r.ne === 'kurum_kaydet' || r.ne === 'kurum_sil') ayr = hx(a.ad || r.hedef);
      else if (/^ogretmen_(ekle|cikar|guncelle|sil)$/.test(r.ne)) ayr = hx(a.ad || a.eposta || r.hedef);
      else if (r.ne === 'ders_arsivle' || r.ne === 'ders_arsiv_cikar') ayr = hx(a.ad || a.kod || r.hedef) + (a.not ? ' · ' + hx(a.not) : '');
      else if (/^ders_(ekle|degistir|yayinla|taslak|sil|ogretmen_ata|konu_)/.test(r.ne)) ayr = hx(a.ad || a.baslik || ders(r.hedef).ad);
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
  /* Altbilgi (footer) ve logo (32, js/altbilgi.js): içerik ciz() sonunda daAltbilgiYonet ile dolar */
  function bolumAltbilgi() {
    if (!Y('gelistirici')) return '';
    return '<section class="pkart"' + (ONIZ ? '' : ' data-ab-kok') + '><h2>Altbilgi ve logo</h2><p class="' + (ONIZ ? 'pbos">Önizlemede altbilgi ayarı gösterilmez.' : 'note">Yükleniyor…') + '</p></section>';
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
      (daKurye() ? ' <b>Dosya deposu (Google Drive):</b> <span data-depo>bakılıyor…</span>' : '') +
      (V.alan && !daKurye() ? ' <b>Sunumlar:</b> ' + V.alan.adet + ' dosya, ' + mb(V.alan.bayt) + ' / ' + mb(V.alan.sinir) + ' (ücretsiz plan).' : '') + '</p>' +
      '<h3 style="margin:14px 0 6px">Yetki kataloğu</h3><table class="ptab"><tr><th>Kod</th><th>Ad</th><th>Panel</th><th>Ne sağlar</th><th>Kişi</th></tr>' + katalog + '</table></section>';
  }

  /* ====================================================== 13: KURUMLAR, ŞUBE ATAMA, TAKVİM, ŞEF, MODÜLLER
     Bölümler aynı anda iki panelde çizilebilir (ör. modüller hem zümre hem geliştirici panelinde);
     bu yüzden düğmeler alanlarını id ile değil, kendi kutularının içinde (closest) arar. */
  var OLAY_AD = { resmi_tatil: 'Resmî tatil', ara_tatil: 'Ara tatil', yariyil: 'Yarıyıl tatili', hava: 'Yağış / hava', zorunlu: 'Zorunlu hal', etkinlik: 'Etkinlik', diger: 'Diğer' };
  function gunSec(secili) {
    return '<select data-sy="gun" aria-label="Ders günü"><option value="">Başlangıç günü</option>' + [1, 2, 3, 4, 5, 6, 7].map(function (g) {
      return '<option value="' + g + '"' + (+secili === g ? ' selected' : '') + '>' + DA_GUN[g] + '</option>';
    }).join('') + '</select>';
  }
  function turSec(secili, attr) {
    return '<select ' + attr + ' aria-label="Kurum türü">' + Object.keys(KURUM_TUR).map(function (t) {
      return '<option value="' + t + '"' + (t === (secili || 'diger') ? ' selected' : '') + '>' + KURUM_TUR[t] + '</option>';
    }).join('') + '</select>';
  }
  function oturumNo(s) {
    var o = U.oturumlar.find(function (x) { return x.id === s.guncel_oturum_id; });
    return o ? o.no : null;
  }
  function takvimKisa(s) {
    var t = (U.takvim || {})[s.id];
    if (!t) return '';
    if (t.baslangic_yok) return '<small class="pbos">başlangıç tarihi yok</small>';
    var p = [];
    if (t.bu_hafta && t.bu_hafta.durum === 'tatil') p.push('bu hafta ders yok (' + hx(t.bu_hafta.neden) + ')');
    else if (t.plan_no) p.push('plan: Oturum ' + t.plan_no);
    var no = oturumNo(s);
    if (no != null && t.plan_no && t.plan_no - no > 0) p.push('<b>' + (t.plan_no - no) + ' geride</b>');
    if (t.kayip) p.push(t.kayip + ' hafta tatil');
    if (t.yetmiyor) p.push('<b>' + t.yetmiyor + ' oturum sığmıyor</b>');
    return '<small>' + p.join(' · ') + '</small>';
  }

  /* Öğretmen paneli: çalıştığı kurumlar (birden çok olabilir) ve o kurumlardaki kendi şubeleri */
  function bolumKurumlarim() {
    if (!YH(['sinif_yonet', 'ders_sec'])) return '';
    var ids = kurumlarim('ogretmen').concat(kurumlarim('yonetici'));
    V.subeler.forEach(function (s) { if (s.kurum_id) ids.push(s.kurum_id); });
    ids = ids.filter(function (x, i) { return ids.indexOf(x) === i && (!V.kurumSec || x === V.kurumSec); });
    var kurumsuz = V.kurumSec ? [] : V.subeler.filter(function (s) { return !s.kurum_id; });
    if (!ids.length && !V.subeler.length) return '<section class="pkart"><h2>Kurumlarım ve şubelerim</h2><p class="pbos">' + (V.kurumBek ? '<b>' + hx(V.kurumBek) + '</b> için onay bekleniyor.' : 'Henüz bir kuruma eklenmedin.') + ' Onaylanan kurumların burada görünür.</p>' + (V.kurumYok ? '' : '<button class="btn" type="button" data-kurum-sor="1">Kurumlarımı seç</button>') + '</section>';
    function satirlar(liste) {
      return liste.map(function (s) {
        var t = (U.subeler || []).find(function (x) { return x.id === s.id; }) || s;
        return '<tr><td><b>' + hx(s.ad) + '</b><br><small>' + hx(ders(s.ders_id).ad) + '</small></td><td>' + (t.ders_gunu ? DA_GUN[t.ders_gunu] : '<span class="pbos">—</span>') +
          '</td><td>' + (oturumNo(t) != null ? 'Oturum ' + oturumNo(t) : '<span class="pbos">—</span>') + '</td><td>' + takvimKisa(t) + '</td></tr>';
      }).join('');
    }
    var govde = ids.map(function (kid) {
      var kr = kurum(kid), sl = V.subeler.filter(function (s) { return s.kurum_id === kid; });
      var gorev = kurumlarim('yonetici').indexOf(kid) >= 0 ? ' · kurum yöneticisi' : '';
      return '<tr class="grup"><td colspan="4">' + hx(kr.ad) + ' <small>' + hx(KURUM_TUR[kr.tur] || '') + gorev + ' · ' +
        (sl.length ? sl.length + ' şube' : 'bu kurumda henüz şuben yok') + '</small></td></tr>' + satirlar(sl);
    }).join('') + (kurumsuz.length ? '<tr class="grup"><td colspan="4">Kurumu seçilmemiş şubeler</td></tr>' + satirlar(kurumsuz) : '');
    return '<section class="pkart"><h2>Kurumlarım ve şubelerim</h2><p class="note">Çalıştığın her kurum ve o kurumdaki kendi şubelerin. Plan, akademik takvime göre hesaplanır (tatil ve yağış haftaları atlanır).</p>' +
      '<table class="ptab"><tr><th>Şube</th><th>Ders günü</th><th>Şu an</th><th>Takvim</th></tr>' + govde + '</table>' +
      '<div class="ad-duzen"><a class="btn primary" href="sinif.html">Sınıflarıma git</a>' + (V.kurumYok ? '' : ' <button class="btn" type="button" data-kurum-sor="1">Kurumlarımı düzenle</button>') + '</div></section>';
  }

  /* Zümre başkanı: her şubenin kurumunu, öğretmenini, ders gününü, başlangıcını değiştirir */
  function bolumSubeAtama() {
    if (!YH(['sube_yonet', 'kurum_yonet', 'yetki_yonet'])) return '';
    var sl = U.subeler.filter(function (s) { return Y('yetki_yonet') || Y('kurum_yonet') || ders(s.ders_id).zumre_id === P.zumre_id; });
    var ogretmenler = V.kisiler.filter(function (k) { return k.durum === 'aktif'; });
    var akKurum = V.kurumlar.filter(function (k) { return k.aktif; });
    var satir = sl.map(function (s) {
      return '<tr data-sube="' + s.id + '"><td><input type="text" data-sy="ad" maxlength="60" value="' + hx(s.ad) + '" aria-label="Şube adı"><br><small>' + hx(ders(s.ders_id).ad) + '</small></td>' +
        '<td><select data-sy="kurum" aria-label="Kurum">' + akKurum.map(function (k) {
          return '<option value="' + k.id + '"' + (k.id === s.kurum_id ? ' selected' : '') + '>' + hx(k.ad) + '</option>'; }).join('') + '</select></td>' +
        '<td><select data-sy="ogretmen" aria-label="Öğretmen">' + ogretmenler.map(function (k) {
          return '<option value="' + k.id + '"' + (k.id === s.ogretmen_id ? ' selected' : '') + '>' + kisiAd(k) + '</option>'; }).join('') +
          (ogretmenler.some(function (k) { return k.id === s.ogretmen_id; }) ? '' : '<option value="' + s.ogretmen_id + '" selected>' + kisiAd(kisi(s.ogretmen_id)) + '</option>') + '</select></td>' +
        '<td>' + gunSec(s.ders_gunu) + '</td><td><input type="date" data-sy="bas" value="' + hx(s.baslangic || '') + '" aria-label="Derse başlama"></td>' +
        '<td>' + takvimKisa(s) + '</td><td class="act"><button class="btn primary" type="button" data-a="sube-yonet" data-id="' + s.id + '">Kaydet</button></td></tr>';
    }).join('');
    return '<section class="pkart"><h2>Şubeler, kurumları ve öğretmenleri</h2><p class="note">Her şube bir Bilgi Evine ya da Çocuk Üniversitesine bağlıdır. Burada şubenin kurumunu, öğretmenini, ders gününü ve derse başlama tarihini değiştirebilirsin. ' +
      'Öğretmen o kurumun ya da dersin listesinde yoksa kendiliğinden eklenir.' + (YH(['uye_onayla', 'yetki_yonet']) ? ' Listede olmayan öğretmeni önce <a href="panel.html?bolum=ogretmenler-ve-yetkiler">Öğretmenler</a> bölümünden ekle.' : '') + '</p>' +
      (satir ? '<table class="ptab"><tr><th>Şube</th><th>Kurum</th><th>Öğretmen</th><th>Gün</th><th>Başlangıç</th><th>Takvim</th><th></th></tr>' + satir + '</table>'
             : '<p class="pbos">Görebildiğin şube yok.</p>') + '</section>';
  }

  /* Zümre başkanı (tam yetkili değilse): kendi zümresindeki kişilere kendi sahip olduğu yetkileri verir/alır */
  function bolumYetkiDagit() {
    if (!Y('yetki_dagit') || Y('yetki_yonet')) return '';
    var korunan = ['yetki_yonet', 'yetki_dagit', 'modul_yonet'];
    var verebildigim = (P.yetkiler || []).filter(function (k) { return korunan.indexOf(k) < 0; });
    var kisiler = V.kisiler.filter(function (k) {
      return k.id !== P.id && (k.yetkiler || []).indexOf('yetki_yonet') < 0 && (k.durum === 'beklemede' || k.zumre_id === P.zumre_id);
    });
    var satir = kisiler.map(function (k) {
      var kilit = V.yetkiler.map(function (y) { return y.kod; }).filter(function (c) { return verebildigim.indexOf(c) < 0; });
      return '<details class="kisiyetki" data-kisi="' + k.id + '"><summary><b>' + kisiAd(k) + '</b> ' + (k.durum === 'aktif' ? rozet(unvanAd(k.unvan) || 'unvansız') : durumRozet(k.durum)) + '</summary>' +
        '<div class="ad-duzen"><label>Unvan ' + unvanSec(k.unvan, 'data-k="unvan"') + '</label></div>' +
        yetkiKutulari(k.yetkiler || [], 'data-k="yetki"', kilit) +
        '<button class="btn primary" type="button" data-a="yetki-dagit" data-id="' + k.id + '">Kaydet</button></details>';
    }).join('');
    return '<section class="pkart"><h2>Zümremde yetki ver / al</h2><p class="note">Yalnızca kendi sahip olduğun yetkileri, kendi zümrendeki ya da onay bekleyen kişilere verebilir veya geri alabilirsin. Gri kutular senin yetkinde olmayanlar.</p>' +
      (satir || '<p class="pbos">Zümrende yetki verebileceğin kişi yok.</p>') + '</section>';
  }

  /* Akademik takvim: gerçek aylık takvim. Güne tıklanınca o günün olayları açılır;
     takvim_yonet (koordinatör, zümre başkanı) ya da tam yetkili genel/kurum olayını ekler, değiştirir, siler.
     Kurum yöneticisi yalnız kendi kurumunun olaylarını. İzni veritabanı da denetler (takvim_yazabilir, RLS). */
  var AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  var TK = { ay: new Date().toISOString().slice(0, 7), gun: null, kapsam: '', acik: {} };
  try { var tkk = JSON.parse(sessionStorage.getItem('da_takvim') || 'null'); if (tkk && /^\d{4}-\d{2}$/.test(tkk.ay)) { TK.ay = tkk.ay; TK.kapsam = tkk.kapsam || ''; } } catch (e) {}
  function tkKaydet() { try { sessionStorage.setItem('da_takvim', JSON.stringify({ ay: TK.ay, kapsam: TK.kapsam })); } catch (e) {} }
  function tkIso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function tkTarih(t) { var p = t.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function tkUzun(t) { var d = tkTarih(t), g = d.getDay() || 7; return d.getDate() + ' ' + AYLAR[d.getMonth()] + ' ' + d.getFullYear() + ', ' + DA_GUN[g]; }
  function tkYetki() {
    var genel = YH(['takvim_yonet', 'yetki_yonet', 'zumre_gor']), km = kurumlarim('yonetici');
    var kurumYon = Y('kurum_gor') && km.length > 0;
    var kapsamlar = (genel ? [{ id: '', ad: 'Tüm kurumlar' }] : []).concat(V.kurumlar.filter(function (k) {
      return k.aktif && (genel || km.indexOf(k.id) >= 0);
    }));
    function yazabilir(o) {
      if (genel) return true;
      if (o.sube_id) return false; // şube iptali Şube ayarları > Takvim planı'ndan, şubenin öğretmeniyle
      return !!o.kurum_id && kurumYon && km.indexOf(o.kurum_id) >= 0;
    }
    return { genel: genel, km: km, kurumYon: kurumYon, kapsamlar: kapsamlar, yazabilir: yazabilir };
  }
  function tkGorunen() {
    var f = TK.kapsam;
    return (V.olaylar || []).filter(function (o) {
      if (!f) return true;
      if (!o.kurum_id && !o.sube_id) return true;
      if (o.kurum_id) return o.kurum_id === f;
      var s = U.subeler.find(function (x) { return x.id === o.sube_id; });
      return !!(s && s.kurum_id === f);
    });
  }
  function tkKapsamAd(o) {
    return o.sube_id ? 'Şube: ' + hx((U.subeler.find(function (s) { return s.id === o.sube_id; }) || { ad: '?' }).ad)
      : o.kurum_id ? hx(kurum(o.kurum_id).ad) : 'Tüm kurumlar';
  }
  /* 20: olay türleri tablodan (ad, renk, varsayılan "ders yok"); tablo yoksa yerleşik liste */
  var TUR_RENK = { resmi_tatil: '#d93025', ara_tatil: '#e8710a', yariyil: '#c2410c', hava: '#1a73e8', zorunlu: '#8e44d8', etkinlik: '#1e8e3e', telafi: '#0f766e', diger: '#94a3b8' };
  var TK20 = function () { return V.turler != null; };
  function tkTurler() {
    if (V.turler && V.turler.length) return V.turler;
    return Object.keys(OLAY_AD).map(function (k, i) { return { kod: k, ad: OLAY_AD[k], renk: TUR_RENK[k] || '#94a3b8', ders_yok: k !== 'etkinlik', sira: i, yerlesik: true }; });
  }
  function tkTur(kod) { return tkTurler().find(function (t) { return t.kod === kod; }) || { kod: kod, ad: OLAY_AD[kod] || kod, renk: TUR_RENK[kod] || '#94a3b8', ders_yok: true }; }
  function tkRenk(kod) { var r = tkTur(kod).renk; return /^#[0-9a-fA-F]{6}$/.test(r) ? r : '#94a3b8'; }
  function tkCip(o, metin, ek) {
    var r = tkRenk(o.tur);
    return '<span class="tk-cip' + (o.ders_yok ? '' : ' var') + (o.ders_var ? ' tel' : '') + (ek || '') + '" style="--tkr:' + r + ';border-left-color:' + r + ';background:' + r + '1f"' +
      ' title="' + hx(o.ad + ' · ' + tkTur(o.tur).ad + (o.ders_var ? ' · telafi dersi' : '')) + '">' + hx(metin == null ? o.ad : metin) + '</span>';
  }
  function tkEtki(o) { return o.ders_var ? 'telafi' : o.ders_yok ? 'yok' : 'etkisiz'; }
  function tkEtkiRozet(o) { return o.ders_var ? rozet('telafi dersi', 'tel') : o.ders_yok ? rozet('ders yok', 'red') : ''; }
  function tkTurSec(secili) {
    var l = tkTurler();
    if (secili && !l.some(function (t) { return t.kod === secili; })) l = l.concat([tkTur(secili)]);
    return '<select data-to="tur" aria-label="Tür">' + l.map(function (t) {
      return '<option value="' + hx(t.kod) + '"' + (t.kod === secili ? ' selected' : '') + '>' + hx(t.ad) + '</option>'; }).join('') + '</select>';
  }
  function tkEtkiSec(o) {
    if (!TK20()) return '<label class="kutu-satir"><input type="checkbox" data-to="yok"' + (o.ders_yok ? ' checked' : '') + '> Ders yapılmaz</label>';
    var e = tkEtki(o), sec = function (v, ad) { return '<option value="' + v + '"' + (e === v ? ' selected' : '') + '>' + ad + '</option>'; };
    return '<label>Derse etkisi<select data-to="etki">' + sec('yok', 'Ders yapılmaz (plan bir hafta kayar)') + sec('etkisiz', 'Ders saatini etkilemez') +
      sec('telafi', 'Telafi: bu gün ek ders yapılır') + '</select></label>' +
      '<label class="tk-yerine"' + (e === 'telafi' ? '' : ' hidden') + '>Hangi şubeler<select data-to="yerine"><option value="">Kapsamdaki bütün şubeler</option>' +
      [1, 2, 3, 4, 5, 6, 7].map(function (g) { return '<option value="' + g + '"' + (+o.yerine_gun === g ? ' selected' : '') + '>Yalnız ' + DA_GUN[g] + ' şubeleri</option>'; }).join('') +
      '</select></label>';
  }
  function tkKapsamSec(kapsamlar, secili) {
    return '<select data-to="kapsam" aria-label="Kapsam">' + kapsamlar.map(function (k) {
      return '<option value="' + k.id + '"' + (k.id === (secili || '') ? ' selected' : '') + '>' + hx(k.ad) + '</option>'; }).join('') + '</select>';
  }
  /* Eğitim yılı: etkin yıl, bir günün yılı; 1. ve 2. dönem yarıyıl tatilinden çıkarılır */
  function tkEtkinYil() { var d = V.donemler || []; return d.find(function (x) { return x.aktif; }) || d[d.length - 1] || null; }
  function tkYili(t) { return (V.donemler || []).find(function (x) { return x.baslangic && x.bitis && x.baslangic <= t && x.bitis >= t; }) || null; }
  function tkGunEkle(t, n) { var d = tkTarih(t); d.setDate(d.getDate() + n); return tkIso(d); }
  function tkDonemler(y) {
    if (!y || !y.baslangic || !y.bitis) return null;
    var yy = (V.olaylar || []).filter(function (o) { return o.tur === 'yariyil' && !o.kurum_id && !o.sube_id && o.baslangic > y.baslangic && o.bitis < y.bitis; })
      .sort(function (a, b) { return a.baslangic < b.baslangic ? -1 : 1; })[0];
    if (!yy) return null;
    return [[y.baslangic, tkGunEkle(yy.baslangic, -1)], [tkGunEkle(yy.bitis, 1), y.bitis]];
  }
  function tkYilOzet(y) {
    if (!y) return '<p class="tk-yil pbos">Takvimde eğitim yılı yok.</p>';
    var dn = tkDonemler(y);
    return '<p class="tk-yil"><b>Eğitim yılı ' + hx(y.ad) + '</b>' + (y.baslangic && y.bitis ? ' · ' + tkUzun(y.baslangic).replace(/,.*$/, '') + ' – ' + tkUzun(y.bitis).replace(/,.*$/, '') : '') +
      (dn ? '<br><small>1. dönem ' + daTarihKisa(dn[0][0]) + ' – ' + daTarihKisa(dn[0][1]) + ' · 2. dönem ' + daTarihKisa(dn[1][0]) + ' – ' + daTarihKisa(dn[1][1]) + ' (yarıyıl tatiline göre)</small>' : '') + '</p>';
  }
  function tkAyHtml(yt) {
    var p = TK.ay.split('-'), y = +p[0], m = +p[1] - 1;
    var ilk = new Date(y, m, 1), bas = new Date(y, m, 1 - ((ilk.getDay() || 7) - 1));
    var son = new Date(y, m + 1, 0), bit = new Date(y, m + 1, 0 + (7 - (son.getDay() || 7)));
    var bug = tkIso(new Date()), ol = tkGorunen(), yillar = TK20() ? (V.donemler || []).filter(function (x) { return x.baslangic && x.bitis; }) : [];
    var h = '<div class="tk-izgara" role="grid">' + ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'].map(function (g) { return '<div class="tk-bas" role="columnheader">' + g + '</div>'; }).join('');
    for (var d = new Date(bas); d <= bit; d.setDate(d.getDate() + 1)) {
      var t = tkIso(d), gunOl = ol.filter(function (o) { return o.baslangic <= t && o.bitis >= t; });
      var yok = gunOl.some(function (o) { return o.ders_yok; }), tel = gunOl.some(function (o) { return o.ders_var; });
      var yil = yillar.length ? tkYili(t) : true;
      var cls = 'tk-gun' + (d.getMonth() !== m ? ' disi' : '') + (t === bug ? ' bugun' : '') + ((d.getDay() === 0 || d.getDay() === 6) ? ' hs' : '') +
        (yok ? ' yok' : '') + (tel ? ' tel' : '') + (!yil ? ' dd' : '') + (t === TK.gun ? ' sec' : '');
      var sinir = yillar.filter(function (x) { return x.baslangic === t || x.bitis === t; }).map(function (x) {
        return '<span class="tk-cip tk-sinir">' + hx(x.ad) + (x.baslangic === t ? ' başlar' : ' biter') + '</span>'; }).join('');
      var cipler = sinir + gunOl.slice(0, 3).map(function (o) { return tkCip(o); }).join('') + (gunOl.length > 3 ? '<span class="tk-fazla">+' + (gunOl.length - 3) + ' daha</span>' : '');
      h += '<button type="button" class="' + cls + '" data-tk-gun="' + t + '" aria-label="' + hx(tkUzun(t) + (!yil ? ', eğitim yılı dışında' : '') + (gunOl.length ? ', ' + gunOl.length + ' olay' : '')) + '">' +
        '<span class="tk-no">' + d.getDate() + '</span>' + cipler + '</button>';
    }
    return h + '</div>';
  }
  function tkOlayForm(o, yt, yeni) {
    return '<div class="ogr-grid"><label>Olayın adı<input type="text" data-to="ad" maxlength="80"' + (yeni ? ' placeholder="Örnek: Kar tatili"' : ' value="' + hx(o.ad) + '"') + '></label>' +
      '<label>Tür' + tkTurSec(o.tur) + '</label>' +
      '<label>Başlangıç<input type="date" data-to="bas" value="' + o.baslangic + '"></label>' +
      '<label>Bitiş<input type="date" data-to="bit" value="' + o.bitis + '"' + (o.ders_var ? ' disabled' : '') + '></label>' +
      '<label>Kapsam' + tkKapsamSec(yt.kapsamlar, o.kurum_id) + '</label>' + tkEtkiSec(o) + '</div>';
  }
  function tkGunHtml(yt) {
    if (!TK.gun) return '';
    var t = TK.gun, ol = tkGorunen().filter(function (o) { return o.baslangic <= t && o.bitis >= t; });
    var yok = ol.filter(function (o) { return o.ders_yok; }), tel = ol.filter(function (o) { return o.ders_var; });
    var yil = TK20() && (V.donemler || []).length ? tkYili(t) : true;
    var durum = !yil ? '<p class="tk-durum yok">Bu gün hiçbir eğitim yılının içinde değil; ders planına girmez.</p>'
      : tel.length ? '<p class="tk-durum tel">Bu gün telafi dersi yapılır: ' + tel.map(function (o) { return hx(o.ad) + (o.yerine_gun ? ' (' + DA_GUN[o.yerine_gun] + ' şubeleri)' : ''); }).join(', ') + '</p>'
      : yok.length ? '<p class="tk-durum yok">Bu gün ders yapılmaz: ' + yok.map(function (o) { return hx(o.ad); }).join(', ') + '</p>'
      : '<p class="tk-durum">Bu gün ders var' + (ol.length ? ' (olay ders saatini etkilemiyor)' : '') + '.</p>';
    var kartlar = ol.map(function (o) {
      var yaz = yt.yazabilir(o) && !ONIZ;
      if (!yaz) return '<div class="tk-olay"><b>' + hx(o.ad) + '</b> ' + (tkEtkiRozet(o) || rozet('ders var')) +
        '<br><small>' + hx(tkTur(o.tur).ad) + ' · ' + daTarihKisa(o.baslangic) + (o.bitis !== o.baslangic ? ' – ' + daTarihKisa(o.bitis) : '') + ' · ' + tkKapsamAd(o) + '</small>' +
        (o.sube_id ? '<br><small class="pbos">Şube iptalini şubenin öğretmeni Sınıflarım &gt; Takvim planı bölümünden değiştirir.</small>' : '') + '</div>';
      return '<div class="tk-olay tk-form" data-tk-olay="' + o.id + '">' + tkOlayForm(o, yt) +
        '<div class="ad-duzen"><button class="btn primary" type="button" data-a="tk-kaydet" data-id="' + o.id + '">Kaydet</button>' +
        '<button class="btn" type="button" data-a="takvim-sil" data-id="' + o.id + '" data-ad="' + hx(o.ad) + '">Sil</button></div></div>';
    }).join('');
    var vt = tkTur('hava');
    var ekle = yt.kapsamlar.length && !ONIZ ? '<div class="tk-olay tk-form tk-yeni" data-tk-olay=""><h3>Bu güne olay ekle</h3>' +
      tkOlayForm({ ad: '', tur: 'hava', baslangic: t, bitis: t, kurum_id: TK.kapsam, ders_yok: vt.ders_yok !== false, ders_var: false }, yt, true) +
      '<div class="ad-duzen"><button class="btn primary" type="button" data-a="tk-ekle">Takvime ekle</button></div></div>' : '';
    /* Pencere örtünün İÇİNDE durur: eskiden ikisi kardeşti, örtü (z-index 1000) pencerenin üstünü kapatıyor,
       her tıklama örtüye gidip pencereyi kapatıyordu (2026-12-21). Örtüye yalnız boş yerden tıklanınca kapanır. */
    return '<div class="tk-ort" data-tk-ort><div class="tk-pencere" role="dialog" aria-modal="true" aria-label="' + hx(tkUzun(t)) + '">' +
      '<div class="tk-pbas"><h3>' + hx(tkUzun(t)) + '</h3><button type="button" class="btn" data-tk-kapat aria-label="Kapat">Kapat</button></div>' +
      durum + (kartlar || '<p class="pbos">Bu gün için takvimde olay yok.</p>') + ekle +
      (!yt.kapsamlar.length ? '<p class="note">Takvimi yalnız koordinatör, zümre başkanı ya da kurum yöneticisi değiştirir.</p>' : '') + '</div></div>';
  }
  /* İdari işler (39, js/idari.js): içerik ciz() sonunda daIdariYonet ile dolar */
  function bolumIdari(kod) {
    if (ONIZ || !window.daIdariBolum || !YH(['zumre_gor', 'yetki_yonet'])) return '';
    return daIdariBolum(kod);
  }
  /* Tanıtım anasayfası yönetimi (16, js/tanitim.js): içerik ciz() sonunda daTanitimYonet ile dolar */
  function bolumTanitim() {
    if (!Y('tanitim_yonet') && !Y('yetki_yonet')) return '';
    if (ONIZ) return '<section class="pkart"><h2>Tanıtım sayfası</h2><p class="pbos">Önizlemede tanıtım yönetimi gösterilmez.</p></section>';
    return '<section class="pkart tn-yonet" data-tn-kok><h2>Tanıtım sayfası</h2><p class="note">Yükleniyor…</p></section>';
  }
  /* 20: koordinatörün ayarları: eğitim yılları, olay türleri, yılın bütün olayları (açık kalanlar TK.acik'te) */
  function tkDet(kod, baslik, ic) {
    return '<details class="tk-ayar" data-tk-det="' + kod + '"' + (TK.acik[kod] ? ' open' : '') + '><summary>' + baslik + '</summary>' + ic + '</details>';
  }
  function tkYilAyar() {
    var satir = function (d) {
      var yeni = !d.id;
      return '<tr data-tk-yil="' + (d.id || '') + '"><td><input type="text" data-ty="ad" maxlength="40" value="' + hx(d.ad || '') + '" placeholder="2027-2028" aria-label="Eğitim yılının adı"></td>' +
        '<td><input type="date" data-ty="bas" value="' + (d.baslangic || '') + '" aria-label="Başlangıç"></td>' +
        '<td><input type="date" data-ty="bit" value="' + (d.bitis || '') + '" aria-label="Bitiş"></td>' +
        '<td><label class="kutu-satir"><input type="radio" name="tk-etkin" data-ty="aktif"' + (d.aktif ? ' checked' : '') + '> Etkin</label></td>' +
        '<td class="tk-dug"><button class="btn primary" type="button" data-a="tk-yil-kaydet" data-id="' + (d.id || '') + '">' + (yeni ? 'Ekle' : 'Kaydet') + '</button>' +
        (yeni || d.aktif ? '' : '<button class="btn" type="button" data-a="tk-yil-sil" data-id="' + d.id + '" data-ad="' + hx(d.ad) + '">Sil</button>') + '</td></tr>';
    };
    return '<p class="note">Ders planı bu tarihlere göre hesaplanır: ilk ders, şubenin başlama tarihi ile yılın başlangıcından hangisi sonraysa ondan sonraki ders günüdür; son ders, yılın bitişine kadardır. ' +
      'Etkin yıl, yeni açılan şubelerin ve takvimin varsayılan yılıdır. Yıllar çakışamaz. Ders kaydı (yoklama) olan ya da şubesi bağlı olan yıl silinmez.</p>' +
      '<div class="tablo-kay"><table class="tk-tab"><thead><tr><th>Eğitim yılı</th><th>Başlangıç</th><th>Bitiş</th><th>Etkin</th><th></th></tr></thead><tbody>' +
      (V.donemler || []).map(satir).join('') + satir({}) + '</tbody></table></div>';
  }
  function tkTurAyar() {
    var satir = function (t) {
      var yeni = !t.kod;
      return '<tr data-tk-tur="' + hx(t.kod || '') + '"><td><input type="color" data-tt="renk" value="' + (t.renk || '#64748b') + '" aria-label="Renk"></td>' +
        '<td><input type="text" data-tt="ad" maxlength="40" value="' + hx(t.ad || '') + '" placeholder="Örnek: Sınav haftası" aria-label="Türün adı"></td>' +
        '<td><label class="kutu-satir"><input type="checkbox" data-tt="yok"' + (yeni || t.ders_yok ? ' checked' : '') + '> Ders yapılmaz</label></td>' +
        '<td><input type="number" data-tt="sira" min="0" max="999" value="' + (t.sira != null ? t.sira : 100) + '" aria-label="Sıra" class="tk-sira"></td>' +
        '<td class="tk-dug"><button class="btn primary" type="button" data-a="tk-tur-kaydet" data-kod="' + hx(t.kod || '') + '">' + (yeni ? 'Ekle' : 'Kaydet') + '</button>' +
        (yeni || t.yerlesik ? '' : '<button class="btn" type="button" data-a="tk-tur-sil" data-kod="' + hx(t.kod) + '" data-ad="' + hx(t.ad) + '">Sil</button>') + '</td></tr>';
    };
    return '<p class="note">Takvimdeki renkler ve tür adları buradan gelir. "Ders yapılmaz" yeni olayda hazır gelen seçimdir; her olayda ayrıca değiştirilebilir. Yerleşik türler silinmez, adı ve rengi değişir. Silinen türdeki olaylar "Diğer" olur.</p>' +
      '<div class="tablo-kay"><table class="tk-tab"><thead><tr><th>Renk</th><th>Tür</th><th>Yeni olayda</th><th>Sıra</th><th></th></tr></thead><tbody>' +
      (V.turler || []).map(satir).join('') + satir({}) + '</tbody></table></div>';
  }
  function tkTumOlaylar(yt) {
    var y = tkEtkinYil();
    var l = tkGorunen().filter(function (o) { return !y || !y.baslangic || (o.bitis >= y.baslangic && o.baslangic <= y.bitis); })
      .sort(function (a, b) { return a.baslangic < b.baslangic ? -1 : 1; });
    if (!l.length) return '<p class="pbos">Bu yıl için takvimde olay yok.</p>';
    return '<div class="tablo-kay"><table class="tk-tab"><thead><tr><th>Tarih</th><th>Olay</th><th>Tür</th><th>Kapsam</th><th>Derse etkisi</th><th></th></tr></thead><tbody>' +
      l.map(function (o) {
        return '<tr><td><button type="button" class="tk-link" data-tk-git="' + o.baslangic + '">' + daTarihKisa(o.baslangic) + (o.bitis !== o.baslangic ? ' – ' + daTarihKisa(o.bitis) : '') + '</button></td>' +
          '<td>' + hx(o.ad) + '</td><td>' + tkCip(o, tkTur(o.tur).ad, ' tk-inl') + '</td><td><small>' + tkKapsamAd(o) + '</small></td>' +
          '<td>' + (tkEtkiRozet(o) || '<small class="pbos">etkilemez</small>') + (o.yerine_gun ? ' <small>' + DA_GUN[o.yerine_gun] + ' şubeleri</small>' : '') + '</td>' +
          '<td>' + (yt.yazabilir(o) && !ONIZ ? '<button class="btn" type="button" data-a="takvim-sil" data-id="' + o.id + '" data-ad="' + hx(o.ad) + '">Sil</button>' : '') + '</td></tr>';
      }).join('') + '</tbody></table></div>';
  }
  function bolumTakvimYonet() {
    var yt = tkYetki();
    if (V.olaylar == null) return yt.genel ? '<section class="pkart"><h2>Akademik takvim</h2><p class="pbos">Takvim tablosu henüz kurulmadı (13. SQL dosyası).</p></section>' : '';
    if (!yt.genel && !yt.kurumYon) return '';
    if (!daModulAcik(V.moduller, 'takvim')) return '<section class="pkart"><h2>Akademik takvim</h2><p class="pbos">Takvim modülü kapalı. Modüller bölümünden açılabilir.</p></section>';
    var p = TK.ay.split('-'), baslik = AYLAR[+p[1] - 1] + ' ' + p[0];
    var filtre = [{ id: '', ad: 'Bütün kurumlar' }].concat(V.kurumlar.filter(function (k) { return k.aktif && (yt.genel || yt.km.indexOf(k.id) >= 0); }));
    var bug = tkIso(new Date());
    var yaklasan = tkGorunen().filter(function (o) { return o.bitis >= bug; }).sort(function (a, b) { return a.baslangic < b.baslangic ? -1 : 1; }).slice(0, 8)
      .map(function (o) {
        return '<li><button type="button" class="tk-link" data-tk-git="' + o.baslangic + '">' + daTarihKisa(o.baslangic) + (o.bitis !== o.baslangic ? ' – ' + daTarihKisa(o.bitis) : '') +
          '</button> <b>' + hx(o.ad) + '</b> <small>' + tkKapsamAd(o) + '</small> ' + tkEtkiRozet(o) + '</li>';
      }).join('');
    var y = tkEtkinYil(), ayarlar = '';
    if (TK20()) {
      var yilDug = y && y.baslangic ? '<button type="button" class="btn" data-tk-git-ay="' + y.baslangic.slice(0, 7) + '">Yılın başı</button>' +
        '<button type="button" class="btn" data-tk-git-ay="' + y.bitis.slice(0, 7) + '">Yılın sonu</button>' : '';
      ayarlar = '<div class="tk-yilsatir">' + tkYilOzet(y) + '<div class="tk-yildug">' + yilDug + '</div></div>' +
        (yt.genel && !ONIZ ? tkDet('yil', 'Eğitim yılı: başlangıç, bitiş, yeni yıl', tkYilAyar()) + tkDet('tur', 'Olay türleri ve renkleri', tkTurAyar()) : '') +
        tkDet('liste', 'Bu yılın bütün olayları (' + tkGorunen().filter(function (o) { return !y || !y.baslangic || (o.bitis >= y.baslangic && o.baslangic <= y.bitis); }).length + ')', tkTumOlaylar(yt));
    }
    var lejant = tkTurler().map(function (t) { return tkCip({ tur: t.kod, ad: t.ad, ders_yok: t.ders_yok, ders_var: t.kod === 'telafi' }); }).join('');
    return '<section class="pkart takvim-kart" data-tk-kok><h2>Akademik takvim</h2>' + ayarlar +
      '<div class="tk-ust"><div class="tk-nav"><button type="button" class="btn" data-tk-ay="-1" aria-label="Önceki ay">‹</button>' +
      '<b class="tk-baslik">' + baslik + '</b><button type="button" class="btn" data-tk-ay="1" aria-label="Sonraki ay">›</button>' +
      '<button type="button" class="btn" data-tk-ay="0">Bugün</button></div>' +
      '<label class="tk-filtre">Göster <select data-tk-kapsam aria-label="Hangi kurumun takvimi">' + filtre.map(function (k) {
        return '<option value="' + k.id + '"' + (k.id === TK.kapsam ? ' selected' : '') + '>' + hx(k.ad) + '</option>'; }).join('') + '</select></label></div>' +
      '<p class="note">' + (yt.kapsamlar.length ? 'Bir güne tıkla: o günün olaylarını değiştir ya da yeni olay ekle. ' : 'Bir güne tıklayınca o günün olayları açılır. ') +
      '“Ders yapılmaz” günler müfredat planından düşülür, sonraki oturum bir hafta kayar.' + (TK20() ? ' “Telafi” günü plana ek ders olarak girer. Gri günler eğitim yılının dışındadır.' : '') + '</p>' +
      '<div class="tk-renk">' + lejant + '</div>' +
      tkAyHtml(yt) + (yaklasan ? '<h3>Yaklaşan olaylar</h3><ul class="tk-yaklasan">' + yaklasan + '</ul>' : '') +
      tkGunHtml(yt) + '</section>';
  }
  function tkYenidenCiz() {
    var html = bolumTakvimYonet(), odak = null;
    kok.querySelectorAll('[data-tk-kok]').forEach(function (eski) {
      var g = document.createElement('div'); g.innerHTML = html;
      var yeni = g.firstChild;
      if (!yeni) return;
      eski.replaceWith(yeni);
      if (!odak && yeni.offsetParent !== null) odak = yeni.querySelector('.tk-pencere input, .tk-pencere button');
    });
    if (odak) odak.focus();
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && TK.gun) { TK.gun = null; tkYenidenCiz(); }
  });
  function tkTiklama(e) {
    var g = e.target.closest('[data-tk-gun], [data-tk-git]');
    if (g) {
      TK.gun = g.dataset.tkGun || g.dataset.tkGit;
      if (g.dataset.tkGit) { TK.ay = TK.gun.slice(0, 7); tkKaydet(); }
      tkYenidenCiz(); return true;
    }
    var ga = e.target.closest('[data-tk-git-ay]');
    if (ga) { TK.ay = ga.dataset.tkGitAy; tkKaydet(); tkYenidenCiz(); return true; }
    var n = e.target.closest('[data-tk-ay]');
    if (n) {
      var v = +n.dataset.tkAy;
      if (!v) TK.ay = new Date().toISOString().slice(0, 7);
      else { var p = TK.ay.split('-'), d = new Date(+p[0], +p[1] - 1 + v, 1); TK.ay = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2); }
      tkKaydet(); tkYenidenCiz(); return true;
    }
    if (e.target.closest('[data-tk-kapat]') || (e.target.hasAttribute && e.target.hasAttribute('data-tk-ort'))) { TK.gun = null; tkYenidenCiz(); return true; }
    return false;
  }
  /* Tür ya da etki değişince formu uydur: türün varsayılan etkisi; telafi tek gündür */
  function tkFormDegisti(t) {
    var kap = t.closest('.tk-form'); if (!kap) return false;
    var q = function (k) { return kap.querySelector('[data-to="' + k + '"]'); };
    if (t.dataset.to === 'tur' && q('etki')) {
      var tr = tkTur(t.value);
      q('etki').value = t.value === 'telafi' ? 'telafi' : tr.ders_yok ? 'yok' : 'etkisiz';
    } else if (t.dataset.to === 'tur' && q('yok')) { q('yok').checked = tkTur(t.value).ders_yok !== false; }
    if (t.dataset.to !== 'tur' && t.dataset.to !== 'etki' && t.dataset.to !== 'bas') return true;
    if (q('etki')) {
      var tel = q('etki').value === 'telafi';
      kap.querySelector('.tk-yerine').hidden = !tel;
      q('bit').disabled = tel;
      if (tel) q('bit').value = q('bas').value;
    }
    return true;
  }
  function tkOlayVeri(kap) {
    var q = function (k) { return kap.querySelector('[data-to="' + k + '"]'); };
    var v = { ad: q('ad').value.trim(), tur: q('tur').value, baslangic: q('bas').value, bitis: q('bit').value || q('bas').value,
      kurum_id: q('kapsam') ? (q('kapsam').value || null) : undefined };
    if (q('etki')) {
      var e = q('etki').value;
      v.ders_yok = e === 'yok'; v.ders_var = e === 'telafi';
      v.yerine_gun = v.ders_var && q('yerine').value ? +q('yerine').value : null;
      if (v.ders_var) v.bitis = v.baslangic;
    } else v.ders_yok = q('yok').checked;
    if (!v.baslangic || v.ad.length < 2) return 'Başlangıç tarihini ve olayın adını yaz.';
    if (v.bitis < v.baslangic) return 'Bitiş, başlangıçtan önce olamaz.';
    var sinir = TK20() ? 370 : 120;
    if ((tkTarih(v.bitis) - tkTarih(v.baslangic)) / 864e5 > sinir) return 'Bir olay en çok ' + sinir + ' gün sürebilir.';
    return v;
  }

  /* Şef: bütün kurumların tek tabloda özeti */
  function bolumSefOzet() {
    if (!YH(['ozet_gor'])) return '';
    var satir = V.kurumlar.map(function (kr) {
      var sl = U.subeler.filter(function (s) { return s.kurum_id === kr.id; });
      var ogr = V.kuye.filter(function (u) { return u.kurum_id === kr.id && u.gorev === 'ogretmen'; }).length;
      var n = sl.reduce(function (t, s) { return t + U.ogrenciler.filter(function (o) { return o.sube_id === s.id && o.aktif; }).length; }, 0);
      var geri = sl.filter(function (s) { var t = (U.takvim || {})[s.id], no = oturumNo(s); return t && t.plan_no && no != null && t.plan_no - no >= 2; }).length;
      var tatil = sl.filter(function (s) { var t = (U.takvim || {})[s.id]; return t && t.bu_hafta && t.bu_hafta.durum === 'tatil'; }).length;
      return '<tr><td><b>' + hx(kr.ad) + '</b><br><small>' + hx(KURUM_TUR[kr.tur] || '') + (kr.aktif ? '' : ' · pasif') + '</small></td><td>' + ogr + '</td><td>' + sl.length + '</td><td>' + n +
        '</td><td>' + (geri ? '<b>' + geri + '</b>' : '0') + '</td><td>' + (tatil ? tatil + ' şubede ders yok' : '—') + '</td></tr>';
    }).join('');
    return '<section class="pkart"><h2>Kurumların özeti</h2><p class="note">“Geride” sütunu, akademik takvime göre 2 oturum ya da daha fazla geride kalan şube sayısıdır.</p>' +
      '<table class="ptab"><tr><th>Kurum</th><th>Öğretmen</th><th>Şube</th><th>Öğrenci</th><th>Geride</th><th>Bu hafta</th></tr>' + satir + '</table>' +
      '<div class="ad-duzen"><a class="btn primary" href="rapor.html">Ayrıntılı raporlar</a></div></section>';
  }

  /* Modüller, paneller ve yetki tanımları (zümre başkanı ve yazılım geliştirici) */
  function bolumModuller() {
    if (!YH(['modul_yonet', 'yetki_yonet'])) return '';
    if (V.paneller == null) return '<section class="pkart"><h2>Modüller ve paneller</h2><p class="pbos">Modül tabloları henüz kurulmadı (13. SQL dosyası).</p></section>';
    var panelSec = function (secili) {
      return '<select data-m="panel" aria-label="Panel"><option value="">—</option>' + V.paneller.map(function (p) {
        return '<option value="' + hx(p.kod) + '"' + (p.kod === secili ? ' selected' : '') + '>' + hx(p.ad) + '</option>'; }).join('') + '</select>';
    };
    var yetkiSec = function (secili) {
      return '<select data-m="yetki" aria-label="Gereken yetki"><option value="">Panelin herkesi</option>' + V.yetkiler.map(function (y) {
        return '<option value="' + hx(y.kod) + '"' + (y.kod === secili ? ' selected' : '') + '>' + hx(y.ad) + '</option>'; }).join('') + '</select>';
    };
    var mod = V.moduller.map(function (m) {
      return '<tr data-modul="' + hx(m.kod) + '"><td><input type="text" data-m="ad" maxlength="60" value="' + hx(m.ad) + '" aria-label="Modül adı"><br><small>' + hx(m.aciklama || '') + '</small></td>' +
        '<td>' + panelSec(m.panel) + '</td><td>' + yetkiSec(m.yetki) + '</td><td><input type="url" data-m="baglanti" value="' + hx(m.baglanti || '') + '" placeholder="https://… (isteğe bağlı)"></td>' +
        '<td><label><input type="checkbox" data-m="aktif"' + (m.aktif ? ' checked' : '') + '> Açık</label></td><td class="act">' +
        '<button class="btn primary" type="button" data-a="modul-kaydet" data-kod="' + hx(m.kod) + '">Kaydet</button>' +
        (m.yerlesik ? '' : ' <button class="btn" type="button" data-a="modul-sil" data-kod="' + hx(m.kod) + '">Sil</button>') + '</td></tr>';
    }).join('');
    var pan = V.paneller.map(function (p) {
      return '<details class="kisiyetki" data-panel="' + hx(p.kod) + '"><summary><b>' + hx(p.ad) + '</b> ' + (p.aktif ? '' : rozet('Kapalı', 'red')) +
        ' <small class="pbos">' + p.yetkiler.length + ' yetkiyle açılır' + (p.yerlesik ? ' · yerleşik' : '') + '</small></summary>' +
        '<div class="ad-duzen"><label>Ad <input type="text" data-p="ad" maxlength="40" value="' + hx(p.ad) + '"></label>' +
        '<label><input type="checkbox" data-p="aktif"' + (p.aktif ? ' checked' : '') + '> Açık</label></div>' +
        '<p class="note">' + hx(p.aciklama || '') + ' İşaretli yetkilerden biri olan kişi bu paneli görür.</p>' +
        yetkiKutulari(p.yetkiler, 'data-p="yetki"') +
        '<div class="ad-duzen"><button class="btn primary" type="button" data-a="panel-kaydet" data-kod="' + hx(p.kod) + '">Paneli kaydet</button>' +
        (p.yerlesik ? '' : '<button class="btn" type="button" data-a="panel-sil" data-kod="' + hx(p.kod) + '">Paneli sil</button>') + '</div></details>';
    }).join('');
    var ozel = V.yetkiler.filter(function (y) { return y.yerlesik === false; }).map(function (y) {
      return '<tr><td><code>' + hx(y.kod) + '</code></td><td>' + hx(y.ad) + '</td><td>' + GRUP_AD[y.grup] + '</td><td class="act"><button class="btn" type="button" data-a="yetki-sil" data-kod="' + hx(y.kod) + '">Sil</button></td></tr>';
    }).join('');
    return '<section class="pkart"><h2>Modüller</h2><p class="note">Bir modülü kapatınca o özellik herkes için gizlenir (ör. öğrenci hesap kasası kapanırsa öğrenciler Scratch bilgisi kaydedemez). ' +
      'Bağlantı verilen modül, seçilen panelde düğme olarak görünür.</p>' +
      '<table class="ptab"><tr><th>Modül</th><th>Panel</th><th>Kim görür</th><th>Bağlantı</th><th>Durum</th><th></th></tr>' + mod + '</table>' +
      '<details class="kisiyetki modul-yeni"><summary><b>Yeni modül tanımla</b></summary><div class="ad-duzen"><input type="text" data-m="ad" maxlength="60" placeholder="Ad: örnek Veli duyuruları">' +
      panelSec('') + yetkiSec('') + '<input type="url" data-m="baglanti" placeholder="https://…"><input type="text" data-m="aciklama" maxlength="200" placeholder="Kısa açıklama">' +
      '<button class="btn primary" type="button" data-a="modul-kaydet" data-kod="">Modülü ekle</button></div></details></section>' +
      '<section class="pkart"><h2>Paneller</h2><p class="note">Paneller, sayfanın üstündeki sekmelerdir. Kişi, panelin işaretli yetkilerinden birine sahipse o paneli görür. Yerleşik paneller silinemez, kapatılabilir.</p>' + pan +
      '<details class="kisiyetki panel-yeni"><summary><b>Yeni panel tanımla</b></summary><div class="ad-duzen"><label>Ad <input type="text" data-p="ad" maxlength="40" placeholder="Örnek: Rehberlik"></label>' +
      '<label>Açıklama <input type="text" data-p="aciklama" maxlength="200"></label></div>' + yetkiKutulari([], 'data-p="yetki"') +
      '<button class="btn primary" type="button" data-a="panel-kaydet" data-kod="">Paneli ekle</button></details></section>' +
      '<section class="pkart"><h2>Yetki tanımları</h2><p class="note">Yeni bir yetki tanımlayıp unvanlara, panellere ve kişilere verebilirsin. Yerleşik yetkiler silinemez.</p>' +
      (ozel ? '<table class="ptab"><tr><th>Kod</th><th>Ad</th><th>Grup</th><th></th></tr>' + ozel + '</table>' : '<p class="pbos">Henüz özel yetki yok.</p>') +
      '<div class="ad-duzen yetki-yeni"><input type="text" data-y="ad" maxlength="60" placeholder="Ad: örnek Veli mesajı gönderir">' +
      '<input type="text" data-y="aciklama" maxlength="200" placeholder="Ne sağlar?"><select data-y="grup" aria-label="Grup">' +
      Object.keys(GRUP_AD).map(function (g) { return '<option value="' + g + '">' + GRUP_AD[g] + '</option>'; }).join('') + '</select>' +
      '<button class="btn primary" type="button" data-a="yetki-tanimla">Yetkiyi ekle</button></div></section>';
  }

  /* Panele bağlanmış özel modüllerin düğmeleri */
  function bolumModulBaglanti(panel) {
    var l = (V.moduller || []).filter(function (m) { return m.panel === panel && m.aktif && m.baglanti && (!m.yetki || Y(m.yetki)); });
    if (!l.length) return '';
    return '<section class="pkart"><h2>Modüller</h2><div class="ad-duzen">' + l.map(function (m) {
      return '<a class="btn" href="' + hx(m.baglanti) + '" target="_blank" rel="noopener" title="' + hx(m.aciklama || '') + '">' + hx(m.ad) + ' ↗</a>';
    }).join('') + '</div></section>';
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

  kok.addEventListener('toggle', function (e) {
    var d = e.target; if (d && d.dataset && d.dataset.tkDet) TK.acik[d.dataset.tkDet] = d.open;
  }, true);
  kok.addEventListener('click', function (e) {
    var t = e.target.closest('[data-sekme]');
    if (t) { e.preventDefault(); sekmeAc(t.dataset.sekme); return; }
    var bo = e.target.closest('button[data-bolum]');
    if (bo) { bolumAc(bo.dataset.sayfa, bo.dataset.bolum); return; }
    var o = e.target.closest('button[data-oniz]');
    if (o && daYetki(GERCEK, 'gelistirici')) {
      var k = o.dataset.oniz, deger = null;
      if (k === 'beklemede') deger = { ad: 'Onay bekleyen', durum: 'beklemede', unvan: null, yetkiler: [] };
      else if (k) { var u = unvan(k); if (u) deger = { ad: u.ad, durum: 'aktif', unvan: u.kod, yetkiler: u.yetkiler }; }
      try { if (deger) sessionStorage.setItem('da_onizleme', JSON.stringify(deger)); else daOnizBitir(); } catch (x) {}
      location.hash = ''; location.reload(); return;
    }
    if (tkTiklama(e)) return;
    var uy = e.target.closest('[data-uyari]');
    if (uy) {
      var uk = document.getElementById('uyarilar'), ib = kok.querySelector('.pbolum[data-sayfa-b="' + SEKME + '"]'); if (!uk) return;
      if (uy.dataset.uyari === 'git' && ib) bolumAc(SEKME, ib.dataset.bid);
      uk.classList.add('acik'); uk.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); return;
    }
    var kd = e.target.closest('[data-kurum-duzenle]');
    if (kd) { kurumSecKaydet(kd.dataset.kurumDuzenle); ciz(); var kf = kok.querySelector('[data-kurum-form]'); if (kf && kf.scrollIntoView) kf.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    var b = e.target.closest('button[data-a]');
    if (!b || ONIZ) return;
    var a = b.dataset.a, id = b.dataset.id;
    if (a === 'cikis') { daOnizBitir(); daRolSil(); sb.auth.signOut().then(function () { location.replace('giris.html'); }); return; }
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
    if (a === 'ogretmen-duzenle') { OGRDUZ = OGRDUZ === id ? '' : id; ciz(); var oy = kok.querySelector(OGRDUZ ? '[data-od="ad"]' : '[data-a="ogretmen-duzenle"][data-id="' + id + '"]'); if (oy) oy.focus(); return; }
    if (a === 'ogretmen-hesap') {
      var ho = ogretmenListe().find(function (x) { return x.id === id; }), hk = document.getElementById('yo-kutu'); if (!ho || !hk) return;
      hk.dataset.eski = id; document.getElementById('yo-ad').value = ho.ad; document.getElementById('yo-hesap').checked = true; document.getElementById('yo-hesap-alan').hidden = false;
      hk.scrollIntoView({ behavior: 'smooth', block: 'center' }); document.getElementById('yo-eposta').focus({ preventScroll: true }); return;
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
    else if (a === 'ogretmen-kaydet') {
      var of = b.closest('[data-ogr-form]'), oal = function (x) { var e = of.querySelector('[data-od="' + x + '"]'); return e ? e.value.trim().replace(/\s+/g, ' ') : null; };
      var oa = oal('ad'), on = oal('not'), oc = oal('calisma'), ol = ogretmenListe(), ok = ol.find(function (x) { return x.id === id; });
      if (!ok || oa.length < 2) { alert('Öğretmenin adını ve soyadını yaz.'); b.disabled = false; return; }
      var ohd = adDuz(oa) !== ok.k && ol.find(function (x) { return x.k === adDuz(oa) && !(ok.hesap && x.hesap); });
      if (ohd && !birlesSor(ok.ad, ohd.ad)) { b.disabled = false; return; }
      if (ohd && ohd.hesap) oa = ohd.ad;
      sonra(Promise.resolve(on != null && (on !== ok.not || oc !== (ok.calisma || '')) ? sec(sb.from('idari_ogretmenler').upsert({ zumre_id: idariZumre(), ad: ok.kayitli || ok.ad, aciklama: on || null, calisma: oc || null }, { onConflict: 'zumre_id,ad' }).select('id')) : null).then(function () {
        if (ok.hesap) return rpc('ogretmen_guncelle', { p_kisi: id, p_ad: oa, p_kurumlar: isaretli(of, 'data-od="kurum"'), p_dersler: isaretli(of, 'data-od="ders"') });
        if (ohd || oa !== ok.ad) return idariAdDegis(ok, ohd, oa);
      }).then(function () { // birleşmede öbür kişininki değil, formda seçilen kalsın
        if (ohd && oc) return sec(sb.from('idari_ogretmenler').upsert({ zumre_id: idariZumre(), ad: oa, calisma: oc }, { onConflict: 'zumre_id,ad' }).select('id'));
      }).then(function () { OGRDUZ = ''; }));
    }
    else if (a === 'ogretmen-birles') {
      var bl = ogretmenListe(), b1 = bl.find(function (x) { return x.id === id; }), b2 = bl.find(function (x) { return x.id === b.dataset.hedef; });
      if (!b1 || !b2 || !birlesSor(b1.ad, b2.ad)) { b.disabled = false; return; }
      sonra(idariAdDegis(b1, b2, b2.ad));
    }
    else if (a === 'ogretmen-sil') {
      var so = ogretmenListe().find(function (x) { return x.id === id; });
      if (!so || !confirm(so.hesap ? '“' + so.ad + '” hesabı kalıcı olarak silinsin mi?\n\nGiriş hesabı, ekip mesajları ve gönderdiği öneriler silinir. Bu işlem geri alınamaz.'
        : '“' + so.ad + '” silinsin mi?' + (so.grup.length ? '\n\n' + V.idari.donem.ad + ' yılındaki ' + so.grup.length + ' grubunun öğretmeni boş kalır; gruplar ve öğrenci sayıları silinmez.' : '') + (so.musait ? '\nToplantı saatleri de silinir.' : ''))) { b.disabled = false; return; }
      sonra((so.hesap ? rpc('ogretmen_sil', { p_kisi: id }) : rpc('idari_ogretmen_sil', { p_zumre: idariZumre(), p_adlar: so.yazim, p_donem: V.idari.donem.id })).then(function () { OGRDUZ = ''; }));
    }
    else if (a === 'ogretmen-ekle') {
      var yo = function (x) { var e = document.getElementById('yo-' + x); return e ? e.value.trim() : ''; };
      var yAd = yo('ad').replace(/\s+/g, ' '), yEp = yo('eposta').toLowerCase(), ySf = yo('sifre'), yKr = yo('kurum'), yDr = yo('ders'), yUn = yo('unvan') || 'ogretmen', yNot = yo('not'), yCal = yo('calisma');
      var yDur = document.getElementById('yo-durum'), yHe = document.getElementById('yo-hesap'), yl = ogretmenListe(), yVar = yl.find(function (x) { return x.k === adDuz(yAd); });
      var yEski = yl.find(function (x) { return x.id === document.getElementById('yo-kutu').dataset.eski; });
      if (yAd.length < 2) { alert('Öğretmenin adını ve soyadını yaz.'); b.disabled = false; return; }
      if (yVar && (yVar.hesap || !(yHe && yHe.checked))) { alert(yVar.ad + ' listede zaten var.' + (yVar.hesap ? ' Site hesabı da var.' : '')); b.disabled = false; return; }
      var yNotYaz = function () { return V.idari ? sec(sb.from('idari_ogretmenler').upsert(Object.assign({ zumre_id: idariZumre(), ad: yVar && yVar.kayitli || yAd }, yNot ? { aciklama: yNot } : {}, yCal ? { calisma: yCal } : {}), { onConflict: 'zumre_id,ad' }).select('id')) : null; };
      if (!(yHe && yHe.checked)) { sonra(yNotYaz()); return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(yEp)) { alert('Geçerli bir e-posta adresi yaz.'); b.disabled = false; return; }
      if (ySf.length < 8) { alert('Geçici şifre en az 8 karakter olmalıdır.'); b.disabled = false; return; }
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
      }).then(yNotYaz).then(function () {
        if (yEski && !yEski.hesap && yEski.k !== adDuz(yAd)) return idariAdDegis(yEski, yVar, yAd); // kısa adla yazılı grupları da onun olsun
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
      var dk = b.closest('[data-kurum-form]'), kq = function (k) { return dk.querySelector('[data-kr="' + k + '"]'); };
      var kad = kq('ad').value.trim();
      if (kad.length < 2) { alert('Kurumun adını yaz.'); b.disabled = false; return; }
      var turEl = kq('tur'), aktEl = kq('aktif');
      var eskiTur = id ? kurum(id).tur : null;
      sonra(rpc('kurum_kaydet', { p_id: id || null, p_ad: kad, p_aktif: aktEl ? aktEl.checked : true }).then(function (yeniId) {
        if (!id && yeniId) kurumSecKaydet(yeniId);
        if (turEl && turEl.value !== eskiTur) return rpc('kurum_tur_ayarla', { p_id: id || yeniId, p_tur: turEl.value });
      }));
    }
    else if (a === 'kurum-sil') {
      var kAd = b.dataset.ad || 'Bu bilgi evi';
      if (!confirm('“' + kAd + '” kurumu kalıcı olarak silinsin mi?\n\nBağlı şubesi olan kurum silinemez; o durumda Aktif kutusunu kaldırıp pasife alabilirsin.')) { b.disabled = false; return; }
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
      var dd = b.closest('[data-kurum-form]');
      sonra(rpc('kurum_uyelik', { p_kurum: b.dataset.kurum, p_kisi: dd.querySelector('[data-kr="kisi"]').value,
        p_gorev: dd.querySelector('[data-kr="gorev"]').value, p_ekle: true }));
    }
    else if (a === 'kurum-karar') sonra(rpc('kurum_istek_karar', { p_istek: id, p_onay: b.dataset.onay === '1' }));
    else if (a === 'sube-karar') {
      var si = (V.sistek || []).find(function (x) { return x.id === id; }) || {}, sOnay = b.dataset.onay === '1', sNeden = null;
      if (sOnay && si.tur === 'sil' && !confirm('“' + si.ad + '” şubesi arşive kalksın mı?\n\nŞubede ' + subeIstekKayit(si) + ' var. Öğrenciler giriş yapamaz; kayıtlar silinmez, şubeyi arşivden geri alabilirsin.')) { b.disabled = false; return; }
      if (sOnay && si.tur === 'devir' && !confirm('“' + si.ad + '” şubesi ' + si.hedef + ' adlı öğretmene geçsin mi?\n\nŞubede ' + subeIstekKayit(si) + ' var; hepsi olduğu gibi geçer. ' + si.ogretmen + ' bu şubeyi artık görmez.')) { b.disabled = false; return; }
      if (!sOnay) { sNeden = prompt('“' + (si.ad || 'Bu istek') + '” isteğini reddediyorsun.\nNedenini yazarsan öğretmen görür (isteğe bağlı):', ''); if (sNeden === null) { b.disabled = false; return; } }
      sonra(rpc('sube_istek_karar', { p_istek: id, p_onay: sOnay, p_neden: sNeden || null }));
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
    else if (a === 'sube-yonet') {
      var tr2 = b.closest('tr'), sy = function (k) { var el = tr2.querySelector('[data-sy="' + k + '"]'); return el ? el.value : ''; };
      sonra(rpc('sube_yonet', { p_sube: id, p_kurum: sy('kurum') || null, p_ogretmen: sy('ogretmen') || null, p_ad: sy('ad') || null,
        p_ders_gunu: sy('gun') ? +sy('gun') : null, p_baslangic: sy('bas') || null }));
    }
    else if (a === 'yetki-dagit') {
      var dy = b.closest('details');
      sonra(rpc('yetki_dagit', { p_kisi: id, p_yetkiler: isaretli(dy, 'data-k="yetki"'), // gri (kilitli) işaretliler de gider: değişmez
        p_unvan: dy.querySelector('[data-k="unvan"]').value || null }));
    }
    else if (a === 'tk-ekle' || a === 'tk-kaydet') {
      var tv = tkOlayVeri(b.closest('[data-tk-olay]'));
      if (typeof tv === 'string') { alert(tv); b.disabled = false; return; }
      if (tv.kurum_id === undefined) delete tv.kurum_id;
      var tq = a === 'tk-ekle' ? sb.from('takvim_olaylari').insert(tv).select('id') : sb.from('takvim_olaylari').update(tv).eq('id', id).select('id');
      sonra(sec(tq).then(function (r) { if (!r.length) throw new Error('Bu olayı değiştirme yetkin yok.'); }));
    }
    else if (a === 'takvim-sil') {
      if (!confirm('“' + (b.dataset.ad || 'Bu olay') + '” takvimden silinsin mi? Plan yeniden hesaplanır.')) { b.disabled = false; return; }
      sonra(sec(sb.from('takvim_olaylari').delete().eq('id', id).select('id')).then(function (r) { if (!r.length) throw new Error('Bu olayı silme yetkin yok.'); }));
    }
    else if (a === 'tk-yil-kaydet') {
      var yr = b.closest('tr'), yq = function (k) { return yr.querySelector('[data-ty="' + k + '"]'); };
      var yAd = yq('ad').value.trim(), yBas = yq('bas').value, yBit = yq('bit').value;
      if (yAd.length < 2 || !yBas || !yBit) { alert('Eğitim yılının adını, başlangıcını ve bitişini yaz.'); b.disabled = false; return; }
      if (yBit <= yBas) { alert('Bitiş, başlangıçtan sonra olmalı.'); b.disabled = false; return; }
      sonra(rpc('takvim_donem_kaydet', { p_id: id || null, p_ad: yAd, p_baslangic: yBas, p_bitis: yBit, p_aktif: yq('aktif').checked }));
    }
    else if (a === 'tk-yil-sil') {
      var ySay = (V.olaylar || []).filter(function (o) { return o.donem_id === id; }).length;
      if (!confirm('“' + (b.dataset.ad || 'Bu yıl') + '” eğitim yılı silinsin mi?' + (ySay ? ' Bu yıla ait ' + ySay + ' takvim olayı da silinir.' : ''))) { b.disabled = false; return; }
      sonra(rpc('takvim_donem_sil', { p_id: id }));
    }
    else if (a === 'tk-tur-kaydet') {
      var tr3 = b.closest('tr'), tq3 = function (k) { return tr3.querySelector('[data-tt="' + k + '"]'); };
      var tAd = tq3('ad').value.trim();
      if (tAd.length < 2) { alert('Türün adını yaz.'); b.disabled = false; return; }
      var tKod = b.dataset.kod || kodUret(tAd);
      if (!b.dataset.kod && (V.turler || []).some(function (t) { return t.kod === tKod; })) { alert('Bu adda bir tür zaten var.'); b.disabled = false; return; }
      sonra(rpc('takvim_tur_kaydet', { p_kod: tKod, p_ad: tAd, p_renk: tq3('renk').value, p_ders_yok: tq3('yok').checked, p_sira: +tq3('sira').value || 0 }));
    }
    else if (a === 'tk-tur-sil') {
      var tSay = (V.olaylar || []).filter(function (o) { return o.tur === b.dataset.kod; }).length;
      if (!confirm('“' + (b.dataset.ad || 'Bu tür') + '” türü silinsin mi?' + (tSay ? ' Bu türdeki ' + tSay + ' olay “Diğer” olur.' : ''))) { b.disabled = false; return; }
      sonra(rpc('takvim_tur_sil', { p_kod: b.dataset.kod }));
    }
    else if (a === 'modul-kaydet') {
      var mk = b.dataset.kod, kap = mk ? b.closest('tr') : b.closest('.modul-yeni'), mq = function (k) { return kap.querySelector('[data-m="' + k + '"]'); };
      var mAd = mq('ad').value.trim();
      if (mAd.length < 2) { alert('Modülün adını yaz.'); b.disabled = false; return; }
      var mEski = mk ? V.moduller.find(function (m) { return m.kod === mk; }) : null;
      var mKod = mk || kodUret(mAd);
      if (!mk && V.moduller.some(function (m) { return m.kod === mKod; })) { alert('Bu adla bir modül zaten var.'); b.disabled = false; return; }
      sonra(rpc('modul_kaydet', { p_kod: mKod, p_ad: mAd, p_aciklama: mEski ? mEski.aciklama : (mq('aciklama').value.trim() || null),
        p_panel: mq('panel').value || null, p_yetki: mq('yetki').value || null, p_aktif: mq('aktif') ? mq('aktif').checked : true,
        p_baglanti: mq('baglanti').value.trim() || null, p_sira: mEski ? mEski.sira : null }));
    }
    else if (a === 'modul-sil') {
      if (!confirm('Bu modül tanımı silinsin mi?')) { b.disabled = false; return; }
      sonra(rpc('modul_sil', { p_kod: b.dataset.kod }));
    }
    else if (a === 'panel-kaydet') {
      var pk = b.dataset.kod, dp = b.closest('details'), pAd = dp.querySelector('[data-p="ad"]').value.trim();
      if (pAd.length < 2) { alert('Panelin adını yaz.'); b.disabled = false; return; }
      var pEski = pk ? V.paneller.find(function (x) { return x.kod === pk; }) : null, pKod = pk || kodUret(pAd);
      if (!pk && V.paneller.some(function (x) { return x.kod === pKod; })) { alert('Bu adla bir panel zaten var.'); b.disabled = false; return; }
      var pAc = dp.querySelector('[data-p="aciklama"]'), pAk = dp.querySelector('[data-p="aktif"]');
      sonra(rpc('panel_kaydet', { p_kod: pKod, p_ad: pAd, p_aciklama: pAc ? pAc.value.trim() || null : (pEski ? pEski.aciklama : null),
        p_yetkiler: isaretli(dp, 'data-p="yetki"'), p_aktif: pAk ? pAk.checked : true, p_sira: pEski ? pEski.sira : null }));
    }
    else if (a === 'panel-sil') {
      if (!confirm('Bu panel silinsin mi? Paneldeki modüllerin panel bağı boşalır.')) { b.disabled = false; return; }
      sonra(rpc('panel_sil', { p_kod: b.dataset.kod }));
    }
    else if (a === 'yetki-tanimla') {
      var yk2 = b.closest('.yetki-yeni'), yAd = yk2.querySelector('[data-y="ad"]').value.trim();
      if (yAd.length < 2) { alert('Yetkinin adını yaz.'); b.disabled = false; return; }
      var yKod = kodUret(yAd);
      if (V.yetkiler.some(function (y) { return y.kod === yKod; })) { alert('Bu adla bir yetki zaten var.'); b.disabled = false; return; }
      sonra(rpc('yetki_tanimla', { p_kod: yKod, p_ad: yAd, p_aciklama: yk2.querySelector('[data-y="aciklama"]').value.trim() || null,
        p_grup: yk2.querySelector('[data-y="grup"]').value }));
    }
    else if (a === 'yetki-sil') {
      if (!confirm('“' + b.dataset.kod + '” yetkisi silinsin mi? Kişilerden, unvanlardan ve panellerden de kaldırılır.')) { b.disabled = false; return; }
      sonra(rpc('yetki_sil', { p_kod: b.dataset.kod }));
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
    if (e.target.id === 'yo-hesap') { document.getElementById('yo-hesap-alan').hidden = !e.target.checked; return; }
    if (e.target.matches && e.target.matches('select[data-rolsec]')) {
      var v = e.target.value;
      if (!ONIZ && ROLLER.some(function (x) { return x.id === v; })) rolSec(v); else sekmeAc(v);
      return;
    }
    if (e.target.matches && e.target.matches('select[data-kurum-sec]')) { kurumSecKaydet(e.target.value); ciz(); return; }
    if (e.target.matches && e.target.matches('select[data-tk-kapsam]')) { TK.kapsam = e.target.value; tkKaydet(); tkYenidenCiz(); return; }
    if (e.target.dataset && e.target.dataset.to && tkFormDegisti(e.target)) return;
    var t = e.target;
    if (ONIZ || t.dataset.k !== 'unvan') return;
    var u = unvan(t.value), d = t.closest('details');
    if (!u || !d) return;
    d.querySelectorAll('input[data-k="yetki"]').forEach(function (i) {
      if (!i.disabled) i.checked = u.yetkiler.indexOf(i.value) >= 0;
    });
  });
}
