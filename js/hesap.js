/* Ders Atölyesi · giriş ve rol paneli
   Yetkileri veritabanındaki kurallar uygular; bu dosya yalnızca ekranı çizer. */

var ROL_AD = {
  beklemede: 'Onay bekliyor', ogretmen: 'Öğretmen', zumre_baskani: 'Zümre başkanı',
  koordinator: 'Koordinatör', pasif: 'Pasif'
};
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

/* ====================================================== PANEL */
function initHesapPanel() {
  var kok = document.getElementById('pn'), yuk = document.getElementById('pn-yuk');
  if (!daAcik()) { yuk.textContent = 'Öğretmen girişi henüz kurulmadı.'; return; }
  var sb, ben, P, GERCEK, V = {}, ONIZ = '';

  function hata(e) { alert(hataMetni(e)); }
  function rpc(ad, arg) {
    return sb.rpc(ad, arg).then(function (r) { if (r.error) throw r.error; return r.data; });
  }
  function sec(q) { return q.then(function (r) { if (r.error) throw r.error; return r.data || []; }); }

  daSupa().then(function (s) {
    sb = s;
    return daBen();
  }).then(function (r) {
    if (!r.ben) { location.replace('giris.html?geri=panel.html'); return; }
    ben = r.ben; P = r.profil;
    if (!P) { yuk.textContent = 'Profilin bulunamadı. Çıkış yapıp tekrar gir.'; return; }
    GERCEK = P;
    // Geliştirici önizlemesi: yalnızca yönetici, yalnızca bu sekmede, yalnızca ekranda
    try { ONIZ = P.yonetici ? (sessionStorage.getItem('da_onizleme') || '') : ''; } catch (x) { ONIZ = ''; }
    if (ONIZ && !ROL_AD[ONIZ]) ONIZ = '';
    if (ONIZ) P = Object.assign({}, GERCEK, { rol: ONIZ, yonetici: false });
    return yukle();
  }).catch(function (e) { yuk.textContent = hataMetni(e); });

  function yukle() {
    var zb = GERCEK.rol === 'zumre_baskani' || GERCEK.yonetici, ko = GERCEK.rol === 'koordinator' || GERCEK.yonetici;
    var isler = [
      sec(sb.from('zumreler').select('id, ad').order('ad')),
      sec(sb.from('dersler').select('id, kod, ad, sinif, renk, zumre_id, aktif').order('sira')),
      sec(sb.from('ogretmen_ders').select('id, ogretmen_id, ders_id, durum, olusturma, karar_tarihi').order('olusturma')),
      sec(sb.from('profiller').select('id, ad_soyad, eposta, rol, yonetici, zumre_id, olusturma').order('ad_soyad')),
      (zb || ko) ? sec(sb.from('islem_kaydi').select('id, kim, ne, hedef, ayrinti, zaman').order('id', { ascending: false }).limit(15)) : Promise.resolve([]),
      sec(sb.from('geri_bildirim').select('id, gonderen, konu, aciklama, sayfa, durum, yanit, olusturma, guncelleme').order('olusturma', { ascending: false }))
        .catch(function () { return []; }), // tablo yoksa panel yine açılsın
      sec(sb.from('subeler').select('id, ad, ders_id, guncel_oturum_id, baslangic').eq('ogretmen_id', GERCEK.id).order('ad')).catch(function () { return []; })
    ];
    return Promise.all(isler).then(function (a) {
      V = { zumreler: a[0], dersler: a[1], secimler: a[2], kisiler: a[3], kayit: a[4], oneriler: a[5], subeler: a[6], oturumlar: [] };
      var dIds = V.subeler.map(function (x) { return x.ders_id; });
      if (!dIds.length) return;
      return sec(sb.from('oturumlar').select('id, ders_id, kod, no, baslik').in('ders_id', dIds).order('no'))
        .then(function (o) { V.oturumlar = o; }, function () {});
    }).then(function () {
      if (ONIZ) onizSuz();
      ciz();
    });
  }

  /* Önizlemede veriyi o rolün göreceği kadarına indir (veritabanı kuralları ile aynı mantık) */
  function onizSuz() {
    var ben_ = function (k) { return k.id === P.id; };
    if (ONIZ === 'ogretmen' || ONIZ === 'beklemede' || ONIZ === 'pasif') {
      V.kisiler = V.kisiler.filter(ben_);
      V.secimler = V.secimler.filter(function (s) { return s.ogretmen_id === P.id; });
      V.kayit = [];
    } else if (ONIZ === 'zumre_baskani') {
      V.kisiler = V.kisiler.filter(function (k) { return ben_(k) || k.zumre_id === P.zumre_id || k.rol === 'beklemede'; });
    }
    if (ONIZ === 'beklemede' || ONIZ === 'pasif') V.secimler = [];
    V.oneriler = V.oneriler.filter(function (g) { return g.gonderen === P.id; });
  }

  function zumreAd(id) { var z = V.zumreler.find(function (x) { return x.id === id; }); return z ? z.ad : '—'; }
  function ders(id) { return V.dersler.find(function (x) { return x.id === id; }) || { ad: '?', kod: '', sinif: '' }; }
  function kisi(id) { return V.kisiler.find(function (x) { return x.id === id; }) || { ad_soyad: '?', eposta: '' }; }
  function rozet(rol) {
    var c = rol === 'beklemede' ? ' bek' : rol === 'pasif' ? ' red' : '';
    return '<span class="rozet' + c + '">' + hx(ROL_AD[rol] || rol) + '</span>';
  }
  function kisiAd(k) { return hx(k.ad_soyad || k.eposta || '?'); }

  function ciz() {
    var h = [];
    if (ONIZ) h.push('<section class="pkart oniz"><b>Önizleme:</b> ' + hx(ROL_AD[ONIZ]) + ' gözüyle görüyorsun. ' +
      'Kendi hesabının verileriyle gösterilir; düğmeler kapalı, hiçbir şey kaydedilmez. ' +
      '<button class="btn" type="button" data-oniz="">Kendi görünümüme dön</button></section>');
    h.push('<section class="pkart"><div class="pbas"><h1>Merhaba, ' + hx(P.ad_soyad || ben.email) + '</h1>' +
      (P.rol === 'zumre_baskani' ? rozet('ogretmen') + ' ' : '') + rozet(P.rol) + (P.yonetici ? ' <span class="rozet">Yönetici</span>' : '') +
      (P.zumre_id ? ' <span class="rozet">' + hx(zumreAd(P.zumre_id)) + ' zümresi</span>' : '') +
      '<span style="flex:1"></span><button class="btn" data-a="cikis" type="button">Çıkış yap</button></div>' +
      '<div class="ad-duzen" style="margin-top:12px"><input type="text" id="ad-yeni" value="' + hx(P.ad_soyad) +
      '" placeholder="Ad soyad"><button class="btn" data-a="ad" type="button">Adımı kaydet</button></div>' +
      ((P.rol === 'zumre_baskani' || P.yonetici) && bekleyenler().length
        ? '<p class="note" style="margin-top:12px"><a href="#bekleyenler"><b>' + bekleyenler().length + ' kişi</b> hesap onayını bekliyor.</a></p>' : '') +
      '</section>');

    if (P.rol === 'beklemede') {
      h.push('<section class="pkart"><h2>Hesabın onay bekliyor</h2><p class="note">Hesabın onaylanınca derslerini seçebileceksin. Onaylandıktan sonra bu sayfayı yenile.</p></section>');
    } else if (P.rol === 'pasif') {
      h.push('<section class="pkart"><h2>Hesabın pasif</h2><p class="note">Bu hesapla şu an işlem yapılamıyor.</p></section>');
    }
    if (GERCEK.yonetici) h.push(bolumGelistirici());
    h.push(bolumKisayol());
    if (P.rol === 'zumre_baskani' || P.yonetici) h.push(bolumBekleyen());
    if (P.rol === 'ogretmen' || P.rol === 'zumre_baskani') h.push(bolumDerslerim());
    if (P.rol === 'zumre_baskani' || P.yonetici) h.push(bolumZumre());
    if (P.rol === 'koordinator' || P.yonetici) h.push(bolumGenel());
    if (P.yonetici) h.push(bolumRoller());
    if (V.kayit.length) h.push(bolumKayit());
    if (P.yonetici) h.push(bolumOneriYonetim());
    if (P.rol !== 'pasif') h.push(bolumOneri());

    kok.innerHTML = h.join('');
    if (ONIZ) kok.querySelectorAll('button, input, select, textarea').forEach(function (el) {
      if (!el.hasAttribute('data-oniz')) el.disabled = true;
    });
    yuk.hidden = true; kok.hidden = false;
  }

  /* ---------- Yönetici: rolün gözünden gör (yalnızca ekran) */
  function bolumGelistirici() {
    var r = [['ogretmen', 'Öğretmen'], ['zumre_baskani', 'Zümre başkanı'], ['koordinator', 'Koordinatör'], ['beklemede', 'Onay bekleyen']];
    return '<section class="pkart gelistirici"><h2>Geliştirici görünümü</h2><p class="note">Paneli ve sayfaları başka bir rolün gözüyle aç. ' +
      'Başka hesaba girilmez, hiçbir şey kaydedilmez; bu bölümü yalnızca yöneticiler görür.</p><div class="ad-duzen">' +
      r.map(function (x) {
        return '<button class="btn' + (ONIZ === x[0] ? ' primary' : '') + '" type="button" data-oniz="' + x[0] + '">' + x[1] + ' gözüyle</button>';
      }).join('') + (ONIZ ? '<button class="btn" type="button" data-oniz="">Kendi görünümüm</button>' : '') + '</div></section>';
  }

  /* ---------- Kısayollar */
  function bolumKisayol() {
    var ders_ = P.rol === 'ogretmen' || P.rol === 'zumre_baskani';
    var rapor = ders_ || P.rol === 'koordinator' || P.yonetici;
    if (!ders_ && !rapor) return '';
    var hazir = window.DA_HAZIR || [];
    var hafta = ders_ ? V.subeler.map(function (s) {
      var k = V.oturumlar.filter(function (o) { return o.ders_id === s.ders_id; });
      var go = k.find(function (o) { return o.id === s.guncel_oturum_id; });
      var gec = go ? daGecikme(daPlanNo(s.baslangic, k.length), go.no) : '';
      return '<tr><td><b>' + hx(s.ad) + '</b><br><small>' + hx(ders(s.ders_id).ad) + '</small></td><td>' +
        (go ? 'Oturum ' + go.no + ': ' + hx(go.baslik) : '<span class="pbos">oturum seçilmedi</span>') +
        (gec && gec !== 'planla aynı' ? '<br><small>' + gec + '</small>' : '') + '</td><td class="act">' +
        (go && hazir.indexOf(go.kod) >= 0 ? '<a class="btn primary" href="tahta-' + hx(go.kod) + '.html">Tahta</a>' : '') + '</td></tr>';
    }).join('') : '';
    return '<section class="pkart"><h2>Sınıflar ve raporlar</h2>' +
      (hafta ? '<h3 style="margin:6px 0">Bu haftam</h3><table class="ptab">' + hafta + '</table><p class="note" style="margin-top:8px">Bir hafta geciktiysen Sınıflarım sayfasından oturumunu geri alabilirsin.</p>' : '') +
      '<p class="note">' +
      (ders_ ? 'Şube aç, öğrenci listeni kur, yoklama al ve konu kazanımlarını işaretle.' : 'Öğretmenlerin şubelerindeki katılım ve kazanım raporları.') +
      '</p><div class="ad-duzen">' + (ders_ ? '<a class="btn primary" href="sinif.html">Sınıflarım</a>' : '') +
      (rapor ? '<a class="btn' + (ders_ ? '' : ' primary') + '" href="rapor.html">Raporlar</a>' : '') + '</div></section>';
  }

  /* ---------- Öneri / istek */
  var GB_AD = { yeni: 'Yeni', inceleniyor: 'İnceleniyor', yapildi: 'Yapıldı' };
  var GB_SINIF = { yeni: 'bek', inceleniyor: '', yapildi: 'ok' };
  function gbTarih(t) { return t ? new Date(t).toLocaleDateString('tr-TR') : ''; }
  function bolumOneri() {
    var benim = V.oneriler.filter(function (g) { return g.gonderen === P.id; });
    var satir = benim.map(function (g) {
      return '<tr><td><b>' + hx(g.konu) + '</b><br><small>' + gbTarih(g.olusturma) + (g.sayfa ? ' · ' + hx(g.sayfa) : '') + '</small>' +
        (g.yanit ? '<div class="gbyanit"><b>Yanıt:</b> ' + hx(g.yanit) + '</div>' : '') + '</td><td><span class="rozet ' + GB_SINIF[g.durum] + '">' +
        GB_AD[g.durum] + '</span></td></tr>';
    }).join('');
    return '<section class="pkart" id="oneri"><h2>Öneri / istek gönder</h2><p class="note">Sitede eksik gördüğün, eklenmesini istediğin bir şey varsa yaz.</p>' +
      '<div class="gbform"><input type="text" id="gb-konu" maxlength="120" placeholder="Konu, örnek: Yoklamaya not alanı"><textarea id="gb-aciklama" maxlength="2000" rows="3" placeholder="Ne istiyorsun, nerede lazım?"></textarea>' +
      '<input type="text" id="gb-sayfa" maxlength="200" placeholder="Hangi sayfa? (isteğe bağlı)"><button class="btn primary" type="button" data-a="gb-gonder">Gönder</button></div>' +
      (satir ? '<h3 style="margin:16px 0 6px">İsteklerim</h3><table class="ptab"><tr><th>İstek</th><th>Durum</th></tr>' + satir + '</table>' : '') + '</section>';
  }
  function bolumOneriYonetim() {
    var satir = V.oneriler.map(function (g) {
      var k = kisi(g.gonderen);
      return '<tr><td><b>' + hx(g.konu) + '</b><br><small>' + kisiAd(k) + ' · ' + gbTarih(g.olusturma) + (g.sayfa ? ' · ' + hx(g.sayfa) : '') + '</small>' +
        (g.aciklama ? '<div class="gbacik">' + hx(g.aciklama) + '</div>' : '') + '</td><td><select data-gb-durum="' + g.id + '" aria-label="Durum">' +
        Object.keys(GB_AD).map(function (d) { return '<option value="' + d + '"' + (d === g.durum ? ' selected' : '') + '>' + GB_AD[d] + '</option>'; }).join('') +
        '</select></td><td><input type="text" data-gb-yanit="' + g.id + '" maxlength="1000" value="' + hx(g.yanit || '') + '" placeholder="Kısa yanıt"></td>' +
        '<td class="act"><button class="btn" type="button" data-a="gb-yanitla" data-id="' + g.id + '">Kaydet</button></td></tr>';
    }).join('');
    var yeni = V.oneriler.filter(function (g) { return g.durum === 'yeni'; }).length;
    return '<section class="pkart"><h2>Gelen öneriler' + (yeni ? ' (' + yeni + ' yeni)' : '') + '</h2><p class="note">Öğretmenlerin gönderdiği istekler. Yalnızca yöneticiler görür; gönderen kendi isteğinin durumunu ve yanıtını görür.</p>' +
      (satir ? '<table class="ptab"><tr><th>İstek</th><th>Durum</th><th>Yanıt</th><th></th></tr>' + satir + '</table>' : '<p class="pbos">Henüz öneri gelmedi.</p>') + '</section>';
  }

  /* ---------- Öğretmen: derslerim ve ders seçimi */
  function bolumDerslerim() {
    var benim = V.secimler.filter(function (s) { return s.ogretmen_id === P.id; });
    var satir = benim.map(function (s) {
      var d = ders(s.ders_id);
      var linkler = s.durum === 'onaylandi'
        ? '<a class="btn" href="' + hx(d.kod) + '.html">Derse git</a> <a class="btn" href="ogretmen.html">Öğretmen notları</a>'
        : (s.durum === 'beklemede' ? '<button class="btn" data-a="secim-geri" data-id="' + s.id + '" type="button">Vazgeç</button>' : '');
      return '<tr><td><b>' + hx(d.ad) + '</b><br><small>' + hx(d.sinif) + '</small></td><td><span class="rozet ' +
        DURUM_SINIF[s.durum] + '">' + DURUM_AD[s.durum] + '</span></td><td class="act">' + linkler + '</td></tr>';
    }).join('');
    var secilmis = benim.map(function (s) { return s.ders_id; });
    var acik = V.dersler.filter(function (d) {
      return d.aktif && d.zumre_id === P.zumre_id && secilmis.indexOf(d.id) < 0;
    });
    var kart = acik.map(function (d) {
      return '<div class="dk" style="--ac:' + hx(d.renk) + '"><b>' + hx(d.ad) + '</b><small>' + hx(d.sinif) +
        '</small><button class="btn primary" data-a="sec" data-id="' + d.id + '" type="button">Bu dersi vereceğim</button></div>';
    }).join('');
    return '<section class="pkart"><h2>Derslerim</h2><p class="note">Seçtiğin ders onaylanınca açılır; o dersin öğretmen notlarını görürsün.</p>' +
      (satir ? '<table class="ptab"><tr><th>Ders</th><th>Durum</th><th></th></tr>' + satir + '</table>' : '<p class="pbos">Henüz ders seçmedin.</p>') +
      '</section><section class="pkart"><h2>Ders seç</h2><p class="note">Zümrendeki dersler. Vereceğin dersi seç.</p>' +
      (kart ? '<div class="dsec">' + kart + '</div>' : '<p class="pbos">Seçilecek başka ders yok.</p>') + '</section>';
  }

  /* ---------- Onay bekleyen hesaplar (zümre başkanı ve yönetici) */
  function bekleyenler() { return V.kisiler.filter(function (k) { return k.rol === 'beklemede'; }); }
  function bolumBekleyen() {
    var liste = bekleyenler();
    var satir = liste.map(function (k) {
      var tarih = k.olusturma ? new Date(k.olusturma).toLocaleString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '';
      var sec = '';
      if (P.yonetici) {
        sec = '<select data-f="rol" aria-label="Rol"><option value="ogretmen">Öğretmen</option><option value="zumre_baskani">Zümre başkanı</option><option value="koordinator">Koordinatör</option></select> ' +
          '<select data-f="zumre" aria-label="Zümre">' + V.zumreler.map(function (z) {
            return '<option value="' + z.id + '"' + (z.id === P.zumre_id ? ' selected' : '') + '>' + hx(z.ad) + '</option>';
          }).join('') + '</select> ';
      }
      return '<tr><td><b>' + kisiAd(k) + '</b><br><small>' + hx(k.eposta) + '</small></td><td><small>' + hx(tarih) + '</small></td><td class="act">' + sec +
        (P.yonetici
          ? '<button class="btn primary" data-a="onayla" data-id="' + k.id + '" type="button">Onayla</button> '
          : '<button class="btn primary" data-a="rol" data-id="' + k.id + '" data-rol="ogretmen" type="button">Öğretmen olarak onayla</button> ') +
        '<button class="btn" data-a="rol" data-id="' + k.id + '" data-rol="pasif" type="button">Reddet</button></td></tr>';
    }).join('');
    return '<section class="pkart" id="bekleyenler"><h2>Onay bekleyen hesaplar' + (liste.length ? ' (' + liste.length + ')' : '') + '</h2>' +
      '<p class="note">Siteden hesap açan öğretmenler buraya düşer. Onaylamadığın kişi hiçbir öğretmen verisini göremez. Tanımadığın bir adı onaylama; reddettiğin hesabı sonra tekrar aktif yapabilirsin.</p>' +
      (satir ? '<table class="ptab"><tr><th>Kişi</th><th>Kayıt tarihi</th><th></th></tr>' + satir + '</table>' : '<p class="pbos">Bekleyen hesap yok.</p>') + '</section>';
  }

  /* ---------- Zümre başkanı */
  function bolumZumre() {
    var sb2 = V.secimler.filter(function (s) {
      var d = ders(s.ders_id); return s.durum === 'beklemede' && (P.yonetici || d.zumre_id === P.zumre_id);
    }).map(function (s) {
      var d = ders(s.ders_id), k = kisi(s.ogretmen_id);
      return '<tr><td><b>' + kisiAd(k) + '</b></td><td>' + hx(d.ad) + ' <small>' + hx(d.sinif) + '</small></td><td class="act">' +
        '<button class="btn primary" data-a="karar" data-id="' + s.id + '" data-onay="1" type="button">Onayla</button> ' +
        '<button class="btn" data-a="karar" data-id="' + s.id + '" data-onay="0" type="button">Reddet</button></td></tr>';
    }).join('');

    var ogretmenler = V.kisiler.filter(function (k) {
      return k.rol !== 'beklemede' && k.rol !== 'koordinator' && (P.yonetici || k.zumre_id === P.zumre_id);
    });
    var ho = ogretmenler.map(function (k) {
      var dersleri = V.secimler.filter(function (s) { return s.ogretmen_id === k.id && s.durum === 'onaylandi'; })
        .map(function (s) { return hx(ders(s.ders_id).ad); }).join(', ') || '<span class="pbos">ders yok</span>';
      var islem = '';
      if (k.id !== P.id && !k.yonetici && k.rol !== 'zumre_baskani') {
        islem = k.rol === 'pasif'
          ? '<button class="btn" data-a="rol" data-id="' + k.id + '" data-rol="ogretmen" type="button">Tekrar aktif yap</button>'
          : '<button class="btn" data-a="rol" data-id="' + k.id + '" data-rol="pasif" type="button">Pasif yap</button>';
      }
      return '<tr><td><b>' + kisiAd(k) + '</b><br><small>' + hx(k.eposta) + '</small></td><td>' + rozet(k.rol) +
        '</td><td>' + dersleri + '</td><td class="act">' + islem + '</td></tr>';
    }).join('');

    return '<section class="pkart"><h2>Ders seçimi onayları</h2>' +
      (sb2 ? '<table class="ptab"><tr><th>Öğretmen</th><th>Ders</th><th></th></tr>' + sb2 + '</table>' : '<p class="pbos">Bekleyen ders seçimi yok.</p>') + '</section>' +
      '<section class="pkart"><h2>Zümre öğretmenleri</h2>' +
      (ho ? '<table class="ptab"><tr><th>Öğretmen</th><th>Rol</th><th>Verdiği dersler</th><th></th></tr>' + ho + '</table>' : '<p class="pbos">Henüz öğretmen yok.</p>') + '</section>';
  }

  /* ---------- Koordinatör: genel bakış */
  function bolumGenel() {
    var h = V.zumreler.map(function (z) {
      var ogr = V.kisiler.filter(function (k) { return k.zumre_id === z.id && (k.rol === 'ogretmen' || k.rol === 'zumre_baskani'); });
      var drs = V.dersler.filter(function (d) { return d.zumre_id === z.id; });
      var esl = V.secimler.filter(function (s) { return s.durum === 'onaylandi' && drs.some(function (d) { return d.id === s.ders_id; }); });
      var bas = ogr.filter(function (k) { return k.rol === 'zumre_baskani'; }).map(kisiAd).join(', ') || '—';
      var satir = drs.map(function (d) {
        var kim = esl.filter(function (s) { return s.ders_id === d.id; }).map(function (s) { return kisiAd(kisi(s.ogretmen_id)); }).join(', ');
        return '<tr><td><b>' + hx(d.ad) + '</b> <small>' + hx(d.sinif) + '</small></td><td>' + (kim || '<span class="pbos">öğretmen yok</span>') + '</td></tr>';
      }).join('');
      return '<h3 style="margin:14px 0 6px">' + hx(z.ad) + ' zümresi <small class="pbos">· Zümre başkanı: ' + bas + '</small></h3>' +
        '<div class="psay"><div><b>' + ogr.length + '</b>öğretmen</div><div><b>' + drs.length + '</b>ders</div><div><b>' + esl.length + '</b>onaylı ders ataması</div></div>' +
        (satir ? '<table class="ptab"><tr><th>Ders</th><th>Veren öğretmenler</th></tr>' + satir + '</table>' : '');
    }).join('');
    return '<section class="pkart"><h2>Genel bakış</h2><p class="note">Yoklama, katılım ve kazanım raporları için <a href="rapor.html">Raporlar</a> sayfasına bak. Dijital portfolyo sonraki aşamada eklenecek.</p>' + h + '</section>';
  }

  /* ---------- Yönetici: tüm roller */
  function bolumRoller() {
    var rolSec = function (k) {
      return '<select data-a="rolsec" data-id="' + k.id + '"' + (k.id === P.id ? ' disabled' : '') + '>' +
        Object.keys(ROL_AD).map(function (r) { return '<option value="' + r + '"' + (r === k.rol ? ' selected' : '') + '>' + ROL_AD[r] + '</option>'; }).join('') + '</select>';
    };
    var zSec = function (k) {
      return '<select data-a="zumresec" data-id="' + k.id + '"><option value="">—</option>' +
        V.zumreler.map(function (z) { return '<option value="' + z.id + '"' + (z.id === k.zumre_id ? ' selected' : '') + '>' + hx(z.ad) + '</option>'; }).join('') + '</select>';
    };
    var satir = V.kisiler.map(function (k) {
      return '<tr><td><b>' + kisiAd(k) + '</b><br><small>' + hx(k.eposta) + '</small></td><td>' + rolSec(k) + '</td><td>' + zSec(k) +
        '</td><td><label><input type="checkbox" data-a="yon" data-id="' + k.id + '"' + (k.yonetici ? ' checked' : '') + (k.id === P.id ? ' disabled' : '') + '> Yönetici</label></td></tr>';
    }).join('');
    return '<section class="pkart"><h2>Kullanıcılar ve roller</h2><p class="note">Yalnızca yöneticiler görür. Koordinatör ve zümre başkanı rolünü buradan verirsin. Değişiklik hemen kaydedilir.</p>' +
      '<table class="ptab"><tr><th>Kişi</th><th>Rol</th><th>Zümre</th><th></th></tr>' + satir + '</table></section>';
  }

  /* ---------- İşlem kaydı */
  function bolumKayit() {
    var NE = { rol_ver: 'Rol değişti', yonetici_yap: 'Yöneticilik değişti', ders_secimi_karar: 'Ders seçimi karara bağlandı', ilk_yonetici: 'Sistem kuruldu' };
    var satir = V.kayit.map(function (r) {
      var kim = r.kim ? kisiAd(kisi(r.kim)) : 'Kurulum';
      var ayr = '';
      if (r.ne === 'rol_ver' && r.ayrinti) ayr = kisiAd(kisi(r.hedef)) + ': ' + hx(ROL_AD[r.ayrinti.eski] || r.ayrinti.eski) + ' → ' + hx(ROL_AD[r.ayrinti.yeni] || r.ayrinti.yeni);
      else if (r.ne === 'ders_secimi_karar' && r.ayrinti) ayr = kisiAd(kisi(r.ayrinti.ogretmen)) + ' · ' + hx(ders(r.ayrinti.ders).ad) + ' · ' + (r.ayrinti.onay ? 'onaylandı' : 'reddedildi');
      else if (r.ne === 'yonetici_yap' && r.ayrinti) ayr = kisiAd(kisi(r.hedef)) + ': ' + (r.ayrinti.deger ? 'yönetici yapıldı' : 'yöneticilik kaldırıldı');
      return '<tr><td><small>' + new Date(r.zaman).toLocaleString('tr-TR') + '</small></td><td>' + kim + '</td><td>' + hx(NE[r.ne] || r.ne) + '</td><td>' + ayr + '</td></tr>';
    }).join('');
    return '<section class="pkart"><h2>Son işlemler</h2><table class="ptab"><tr><th>Zaman</th><th>Kim</th><th>İşlem</th><th>Ayrıntı</th></tr>' + satir + '</table></section>';
  }

  /* ---------- Düğmeler */
  function sonra(p) { return p.then(yukle).catch(hata); }

  kok.addEventListener('click', function (e) {
    var o = e.target.closest('button[data-oniz]');
    if (o && GERCEK.yonetici) {
      try { if (o.dataset.oniz) sessionStorage.setItem('da_onizleme', o.dataset.oniz); else sessionStorage.removeItem('da_onizleme'); } catch (x) {}
      location.reload(); return;
    }
    var b = e.target.closest('button[data-a]');
    if (!b || ONIZ) return;
    var a = b.dataset.a, id = b.dataset.id;
    if (a === 'cikis') { sb.auth.signOut().then(function () { location.replace('giris.html'); }); return; }
    if (a === 'ad') {
      var v = document.getElementById('ad-yeni').value.trim();
      sonra(sec(sb.from('profiller').update({ ad_soyad: v }).eq('id', P.id).select()).then(function () { P.ad_soyad = v; }));
      return;
    }
    b.disabled = true;
    if (a === 'sec') sonra(sec(sb.from('ogretmen_ders').insert({ ogretmen_id: P.id, ders_id: id }).select('id')));
    else if (a === 'secim-geri') sonra(sec(sb.from('ogretmen_ders').delete().eq('id', id).select('id')));
    else if (a === 'rol') sonra(rpc('rol_ver', { hedef: id, yeni_rol: b.dataset.rol }));
    else if (a === 'onayla') {
      var tr = b.closest('tr'), r1 = tr.querySelector('select[data-f="rol"]'), z1 = tr.querySelector('select[data-f="zumre"]');
      sonra(rpc('rol_ver', { hedef: id, yeni_rol: r1 ? r1.value : 'ogretmen', yeni_zumre: z1 && z1.value ? z1.value : null }));
    }
    else if (a === 'karar') sonra(rpc('ders_secimi_karar', { secim: id, onay: b.dataset.onay === '1' }));
    else if (a === 'gb-gonder') {
      var konu = document.getElementById('gb-konu').value.trim();
      if (konu.length < 2) { alert('Konuyu yaz.'); b.disabled = false; return; }
      sonra(sec(sb.from('geri_bildirim').insert({
        konu: konu, aciklama: document.getElementById('gb-aciklama').value.trim() || null,
        sayfa: document.getElementById('gb-sayfa').value.trim() || null
      }).select('id')).then(function () { alert('İsteğin gönderildi. Durumunu bu bölümden takip edebilirsin.'); }));
    }
    else if (a === 'gb-yanitla') {
      sonra(rpc('geri_bildirim_yanitla', {
        gb: id, yeni_durum: kok.querySelector('select[data-gb-durum="' + id + '"]').value,
        yeni_yanit: kok.querySelector('input[data-gb-yanit="' + id + '"]').value.trim() || null
      }));
    }
  });
  kok.addEventListener('change', function (e) {
    if (ONIZ) return;
    var t = e.target, a = t.dataset.a, id = t.dataset.id;
    if (a === 'rolsec') {
      var k = kisi(id);
      sonra(rpc('rol_ver', { hedef: id, yeni_rol: t.value, yeni_zumre: k.zumre_id || null }));
    } else if (a === 'zumresec' && t.value) {
      sonra(rpc('rol_ver', { hedef: id, yeni_rol: kisi(id).rol, yeni_zumre: t.value }));
    } else if (a === 'yon') {
      sonra(rpc('yonetici_yap', { hedef: id, deger: t.checked }));
    }
  });
}
