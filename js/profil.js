/* Profilim (profil.html): kişi bilgileri, şifre değiştirme, kırpılabilir profil fotoğrafı.
   Kişi yalnız kendi satırında ad_soyad, telefon, foto yazar (15_profil.sql: sütun izni + RLS).
   Fotoğraf tarayıcıda kare kırpılıp 256x256 JPEG'e küçültülür (js/kirp.js); data URL olarak profiller.foto'da durur. */
function initProfil() {
  var kok = document.getElementById('pf'), yuk = document.getElementById('pf-yuk');
  if (!kok) return;
  var sb, ben, P;
  function hx(s) { return daHx(s == null ? '' : String(s)); }
  function mesaj(el, metin, iyi) { el.textContent = metin; el.className = 'pf-msg ' + (iyi ? 'ok' : 'hata'); el.hidden = !metin; }
  function hataMetni(e) {
    var m = String((e && (e.message || e.error_description)) || e || 'Bilinmeyen hata');
    if (/Invalid login credentials/i.test(m)) return 'Mevcut şifre yanlış.';
    if (/should be different/i.test(m)) return 'Yeni şifre eskisiyle aynı olamaz.';
    if (/at least|weak|short/i.test(m)) return 'Yeni şifre çok kısa ya da zayıf.';
    if (/profiller_telefon/.test(m)) return 'Telefon yalnız rakam, boşluk, +, ( ) ve - içerebilir (en çok 20 karakter).';
    if (/profiller_foto/.test(m)) return 'Fotoğraf çok büyük ya da biçimi uygun değil.';
    if (/foto|telefon/.test(m) && /column/.test(m)) return 'Veritabanı güncellemesi (15) henüz yapılmadı.';
    return m;
  }

  daSupa().then(function (s) { sb = s; return daBen(); }).then(function (r) {
    if (!r.ben) {
      yuk.hidden = true; kok.hidden = false;
      kok.innerHTML = '<section class="pkart"><h1>Profilim</h1><p class="note">Profilini görmek için giriş yap.</p>' +
        '<a class="btn primary" href="giris.html?geri=profil.html">Giriş yap</a></section>';
      return;
    }
    ben = r.ben; P = r.profil || { id: ben.id, ad_soyad: '', eposta: ben.email };
    ciz();
  }).catch(function (e) { yuk.textContent = 'Profil yüklenemedi: ' + hataMetni(e); });

  function unvanAd() {
    return sb.from('unvanlar').select('kod, ad').eq('kod', P.unvan || '').maybeSingle().then(function (r) { return r.data ? r.data.ad : ''; }, function () { return ''; });
  }
  function avatar(buyuk) {
    var harf = (P.ad_soyad || P.eposta || '?').trim().charAt(0).toLocaleUpperCase('tr-TR');
    return P.foto ? '<img class="pf-foto' + (buyuk ? ' buyuk' : '') + '" src="' + P.foto + '" alt="Profil fotoğrafın">'
      : '<span class="pf-foto bos' + (buyuk ? ' buyuk' : '') + '" aria-hidden="true">' + hx(harf) + '</span>';
  }
  function ciz() {
    var DURUM = { aktif: 'Aktif', beklemede: 'Onay bekliyor', pasif: 'Pasif' };
    kok.innerHTML =
      '<section class="pkart"><h1 style="margin:0 0 4px">Profilim</h1><p class="note" style="margin:0">Adını, telefonunu, fotoğrafını ve şifreni buradan değiştirirsin.</p></section>' +
      '<div class="pf-duzen">' +
      '<section class="pkart pf-sol"><h2>Fotoğraf</h2><div class="pf-av">' + avatar(true) + '</div>' +
        '<input type="file" id="pf-dosya" accept="image/jpeg,image/png,image/webp" hidden>' +
        '<div class="ad-duzen" style="justify-content:center"><button class="btn primary" type="button" data-p="foto-sec">' + (P.foto ? 'Fotoğrafı değiştir' : 'Fotoğraf yükle') + '</button>' +
        (P.foto ? '<button class="btn" type="button" data-p="foto-sil">Kaldır</button>' : '') + '</div>' +
        '<p class="note" style="text-align:center">Fotoğrafı seçince kırpma penceresi açılır. Fotoğraf yalnız sende ve yetkili yöneticilerde görünür.</p>' +
        '<p class="pf-msg" id="pf-msg-foto" hidden></p></section>' +
      '<div class="pf-sag">' +
      '<section class="pkart"><h2>Bilgilerim</h2><div class="ogr-grid pf-form">' +
        '<label>Ad soyad<input type="text" id="pf-ad" maxlength="80" value="' + hx(P.ad_soyad) + '" autocomplete="name"></label>' +
        '<label>Telefon<input type="tel" id="pf-tel" maxlength="20" value="' + hx(P.telefon || '') + '" placeholder="05xx xxx xx xx" autocomplete="tel"></label>' +
        '<label>E-posta<input type="text" value="' + hx(P.eposta || ben.email) + '" readonly title="E-posta giriş adındır, buradan değişmez"></label>' +
        '<label>Unvan<input type="text" id="pf-unvan" value="" readonly></label>' +
        '<label>Hesap durumu<input type="text" value="' + hx(DURUM[P.durum] || P.durum || '') + '" readonly></label>' +
        '</div><div class="ad-duzen"><button class="btn primary" type="button" data-p="bilgi">Bilgilerimi kaydet</button></div>' +
        '<p class="pf-msg" id="pf-msg-bilgi" hidden></p></section>' +
      '<section class="pkart" id="pf-excel" hidden></section>' +
      '<section class="pkart"><h2>Şifre değiştir</h2><div class="ogr-grid pf-form">' +
        '<label>Mevcut şifre<input type="password" id="pf-s0" autocomplete="current-password"></label>' +
        '<label>Yeni şifre<input type="password" id="pf-s1" autocomplete="new-password" minlength="8"></label>' +
        '<label>Yeni şifre (tekrar)<input type="password" id="pf-s2" autocomplete="new-password" minlength="8"></label>' +
        '</div><label class="kutu-satir"><input type="checkbox" id="pf-goster"> Şifreleri göster</label>' +
        '<p class="note">Yeni şifre en az 8 karakter olmalı; harf ve rakam birlikte kullan.</p>' +
        '<div class="ad-duzen"><button class="btn primary" type="button" data-p="sifre">Şifremi değiştir</button></div>' +
        '<p class="pf-msg" id="pf-msg-sifre" hidden></p></section>' +
      '</div></div>';
    yuk.hidden = true; kok.hidden = false;
    dosyalar();
    unvanAd().then(function (a) { var el = document.getElementById('pf-unvan'); if (el) el.value = a || '—'; });
  }
  /* Zümre başkanı: her kurumun ders takip Excel'inin Drive bağlantısı (SQL 90, 6.83). 90 canlı değilse bölüm çıkmaz. */
  var DRIVE = /^https:\/\/(docs|drive)\.google\.com\/[^\s<>"']+$/, EX = null;
  function dosyalar() {
    var el = document.getElementById('pf-excel'), rol = daRolProfil(P), Y = ['zumre_gor', 'yetki_yonet'];
    if (P.durum !== 'aktif' || !daHerhangi(P, Y)) return;
    if (!daHerhangi(rol, Y)) {
      el.innerHTML = '<h2>Kurumların Excel bağlantıları</h2><p class="note">Eklemek ya da değiştirmek için sol menüdeki Rolüm düğmesinden Zümre başkanı rolüne geç.</p>'; el.hidden = false; return;
    }
    (P.zumre_id ? Promise.resolve(P.zumre_id) : sb.from('zumreler').select('id').then(function (r) { return ((r.data || [])[0] || {}).id; })).then(function (z) {
      if (!z) return;
      return sb.rpc('takip_dosyasi_listesi', { p_zumre: z }).then(function (r) {
        if (r.error) return;
        EX = { zumre: z, l: r.data || [] };
        el.innerHTML = '<h2>Kurumların Excel bağlantıları</h2><p class="note">Her kurumun dijital ders takip Excel’inin Google Drive bağlantısını yapıştır. O kurumun öğretmenleri dosyayı Derslerim’de konunun altından açar. ' +
          'Öğretmen dosyayı ancak Drive’da onunla paylaşıldıysa açabilir.</p><div class="pf-form pf-excel">' + EX.l.map(function (k) {
            return '<label>' + hx(k.ad) + '<input type="url" inputmode="url" maxlength="600" autocomplete="off" placeholder="https://docs.google.com/…" data-kurum="' + hx(k.kurum_id) + '" value="' + hx(k.url || '') + '"></label>' +
              (k.url ? '<a class="btn" href="' + hx(k.url) + '" target="_blank" rel="noopener noreferrer" aria-label="' + hx(k.ad) + ' Excel’ini aç">Aç</a>' : '<span></span>'); }).join('') +
          '</div><div class="ad-duzen"><button class="btn primary" type="button" data-p="excel">Bağlantıları kaydet</button></div><p class="pf-msg" id="pf-msg-excel" role="status" hidden></p>';
        el.hidden = false;
      });
    }).catch(function () {});
  }
  function dosyaKaydet(b) {
    var m = document.getElementById('pf-msg-excel'), is = [], bozuk = null;
    EX.l.forEach(function (k) {
      var i = kok.querySelector('[data-kurum="' + k.kurum_id + '"]'), v = i.value.trim(); if (v === (k.url || '')) return;
      if (v && !DRIVE.test(v)) { bozuk = bozuk || [k, i]; return; }
      is.push({ p_zumre: EX.zumre, p_kurum: k.kurum_id, p_url: v });
    });
    if (bozuk) { mesaj(m, bozuk[0].ad + ': bağlantı https://docs.google.com ya da https://drive.google.com ile başlamalı.'); bozuk[1].focus(); return; }
    if (!is.length) { mesaj(m, 'Değişen bağlantı yok.', true); return; }
    b.disabled = true;
    is.reduce(function (s, x) { return s.then(function () { return sb.rpc('takip_dosyasi_kaydet', x).then(function (r) { if (r.error) throw r.error; EX.l.find(function (k) { return k.kurum_id === x.p_kurum; }).url = x.p_url; }); }); }, Promise.resolve())
      .then(function () { b.disabled = false; mesaj(m, is.length === 1 ? 'Bağlantı kaydedildi.' : is.length + ' bağlantı kaydedildi.', true); }, function (x) { b.disabled = false; mesaj(m, hataMetni(x)); });
  }
  function profilYaz(degis) {
    return sb.from('profiller').update(degis).eq('id', P.id).select('id').then(function (r) {
      if (r.error) throw r.error;
      if (!r.data || !r.data.length) throw new Error('Profil kaydedilemedi.');
      Object.keys(degis).forEach(function (k) { P[k] = degis[k]; if (DA.gercek) DA.gercek[k] = degis[k]; });
      if (typeof daYanCiz === 'function') daYanCiz();
    });
  }

  kok.addEventListener('change', function (e) {
    if (e.target.id === 'pf-goster') {
      ['pf-s0', 'pf-s1', 'pf-s2'].forEach(function (i) { document.getElementById(i).type = e.target.checked ? 'text' : 'password'; });
    }
    if (e.target.id === 'pf-dosya' && e.target.files && e.target.files[0]) {
      var f = e.target.files[0]; e.target.value = '';
      var m = document.getElementById('pf-msg-foto');
      daFotoKirp(f, function (veri) {
        return profilYaz({ foto: veri }).then(function () { ciz(); mesaj(document.getElementById('pf-msg-foto'), 'Fotoğrafın kaydedildi.', true); },
          function (x) { throw new Error(hataMetni(x)); });
      }, function (metin) { mesaj(m, metin); });
    }
  });

  kok.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-p]');
    if (!b) return;
    var a = b.dataset.p;
    if (a === 'excel') { dosyaKaydet(b); return; }
    if (a === 'foto-sec') { document.getElementById('pf-dosya').click(); return; }
    if (a === 'foto-sil') {
      if (!confirm('Profil fotoğrafın kaldırılsın mı?')) return;
      b.disabled = true;
      profilYaz({ foto: null }).then(ciz, function (x) { b.disabled = false; mesaj(document.getElementById('pf-msg-foto'), hataMetni(x)); });
      return;
    }
    if (a === 'bilgi') {
      var ad = document.getElementById('pf-ad').value.trim(), tel = document.getElementById('pf-tel').value.trim();
      var mb = document.getElementById('pf-msg-bilgi');
      if (ad.length < 3) { mesaj(mb, 'Adını ve soyadını yaz.'); return; }
      if (tel && !/^[0-9 +()-]{7,20}$/.test(tel)) { mesaj(mb, 'Telefon yalnız rakam, boşluk, +, ( ) ve - içerebilir.'); return; }
      b.disabled = true;
      profilYaz({ ad_soyad: ad, telefon: tel || null }).then(function () { b.disabled = false; mesaj(mb, 'Bilgilerin kaydedildi.', true); },
        function (x) { b.disabled = false; mesaj(mb, hataMetni(x)); });
      return;
    }
    if (a === 'sifre') {
      var s0 = document.getElementById('pf-s0').value, s1 = document.getElementById('pf-s1').value, s2 = document.getElementById('pf-s2').value;
      var ms = document.getElementById('pf-msg-sifre');
      if (!s0) { mesaj(ms, 'Mevcut şifreni yaz.'); return; }
      if (s1.length < 8) { mesaj(ms, 'Yeni şifre en az 8 karakter olmalı.'); return; }
      if (!/[A-Za-zçğıöşüÇĞİÖŞÜ]/.test(s1) || !/[0-9]/.test(s1)) { mesaj(ms, 'Yeni şifrede hem harf hem rakam olmalı.'); return; }
      if (s1 !== s2) { mesaj(ms, 'Yeni şifreler aynı değil.'); return; }
      if (s1 === s0) { mesaj(ms, 'Yeni şifre eskisiyle aynı olamaz.'); return; }
      b.disabled = true;
      /* Önce mevcut şifre doğrulanır (oturum aynı kişiyle yenilenir), sonra yeni şifre yazılır */
      sb.auth.signInWithPassword({ email: ben.email, password: s0 }).then(function (r) {
        if (r.error) throw r.error;
        return sb.auth.updateUser({ password: s1 });
      }).then(function (r) {
        if (r && r.error) throw r.error;
        ['pf-s0', 'pf-s1', 'pf-s2'].forEach(function (i) { document.getElementById(i).value = ''; });
        b.disabled = false; mesaj(ms, 'Şifren değişti. Bir sonraki girişte yeni şifreni kullan.', true);
      }).catch(function (x) { b.disabled = false; mesaj(ms, hataMetni(x)); });
    }
  });
}
