/* Profilim (profil.html): kişi bilgileri, şifre değiştirme, kırpılabilir profil fotoğrafı.
   Kişi yalnız kendi satırında ad_soyad, telefon, foto yazar (15_profil.sql: sütun izni + RLS).
   Fotoğraf tarayıcıda kare kırpılıp 256x256 JPEG'e küçültülür; data URL olarak profiller.foto'da durur. */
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
    unvanAd().then(function (a) { var el = document.getElementById('pf-unvan'); if (el) el.value = a || '—'; });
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
      if (!/^image\/(jpeg|png|webp)$/.test(f.type)) { mesaj(m, 'JPG, PNG ya da WEBP bir fotoğraf seç.'); return; }
      if (f.size > 15 * 1024 * 1024) { mesaj(m, 'Fotoğraf 15 MB\'tan küçük olmalı.'); return; }
      var url = URL.createObjectURL(f), img = new Image();
      img.onload = function () { kirp(img, url); };
      img.onerror = function () { URL.revokeObjectURL(url); mesaj(m, 'Fotoğraf açılamadı.'); };
      img.src = url;
    }
  });

  kok.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-p]');
    if (!b) return;
    var a = b.dataset.p;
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

  /* Kırpma penceresi: fotoğraf sürüklenir, kaydırıcı ya da tekerlekle yakınlaşır; daire içindeki kare kaydedilir */
  function kirp(img, url) {
    var G = 300, CIKTI = 256;
    var ort = document.createElement('div');
    ort.className = 'pf-kirp-ort';
    ort.innerHTML = '<div class="pf-kirp" role="dialog" aria-modal="true" aria-label="Fotoğrafı kırp"><h3>Fotoğrafı kırp</h3>' +
      '<p class="note">Fotoğrafı sürükleyerek ortala, kaydırıcıyla yakınlaştır.</p>' +
      '<div class="pf-kirp-alan"><canvas width="' + G + '" height="' + G + '"></canvas><span class="pf-kirp-daire"></span></div>' +
      '<label class="pf-zoom">Yakınlaştır <input type="range" min="1" max="4" step="0.01" value="1"></label>' +
      '<div class="ad-duzen" style="justify-content:flex-end"><button class="btn" type="button" data-k="vazgec">Vazgeç</button>' +
      '<button class="btn" type="button" data-k="dondur">Döndür ⟳</button>' +
      '<button class="btn primary" type="button" data-k="kaydet">Kırp ve kaydet</button></div><p class="pf-msg" hidden></p></div>';
    document.body.appendChild(ort);
    var cv = ort.querySelector('canvas'), cx = cv.getContext('2d'), zoom = ort.querySelector('input[type=range]');
    var aci = 0, z = 1, x = 0, y = 0; // x,y: fotoğraf merkezinin alan merkezinden kayması (piksel)
    function boyut() { var d = aci % 180 !== 0; return { w: d ? img.height : img.width, h: d ? img.width : img.height }; }
    function temel() { var b = boyut(); return Math.max(G / b.w, G / b.h); }
    function sinirla() {
      var b = boyut(), o = temel() * z, mx = Math.max(0, (b.w * o - G) / 2), my = Math.max(0, (b.h * o - G) / 2);
      x = Math.max(-mx, Math.min(mx, x)); y = Math.max(-my, Math.min(my, y));
    }
    function ciz2(c, boy) {
      var k = boy / G, o = temel() * z * k;
      c.save(); c.fillStyle = '#fff'; c.fillRect(0, 0, boy, boy);
      c.translate(boy / 2 + x * k, boy / 2 + y * k); c.rotate(aci * Math.PI / 180);
      c.drawImage(img, -img.width * o / 2, -img.height * o / 2, img.width * o, img.height * o);
      c.restore();
    }
    function yenile() { sinirla(); ciz2(cx, G); }
    yenile();
    var surukle = null;
    cv.addEventListener('pointerdown', function (e) { surukle = { x: e.clientX, y: e.clientY }; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', function (e) {
      if (!surukle) return;
      var k = G / (cv.getBoundingClientRect().width || G); x += (e.clientX - surukle.x) * k; y += (e.clientY - surukle.y) * k; surukle = { x: e.clientX, y: e.clientY }; yenile();
    });
    cv.addEventListener('pointerup', function () { surukle = null; });
    cv.addEventListener('pointercancel', function () { surukle = null; });
    cv.addEventListener('wheel', function (e) {
      e.preventDefault(); z = Math.max(1, Math.min(4, z * (e.deltaY < 0 ? 1.08 : 1 / 1.08))); zoom.value = z; yenile();
    }, { passive: false });
    zoom.addEventListener('input', function () { z = +zoom.value; yenile(); });
    function kapat() { URL.revokeObjectURL(url); ort.remove(); document.removeEventListener('keydown', tus); }
    function tus(e) { if (e.key === 'Escape') kapat(); }
    document.addEventListener('keydown', tus);
    ort.addEventListener('click', function (e) {
      if (e.target === ort) { kapat(); return; }
      var b = e.target.closest('button[data-k]');
      if (!b) return;
      if (b.dataset.k === 'vazgec') { kapat(); return; }
      if (b.dataset.k === 'dondur') { aci = (aci + 90) % 360; x = 0; y = 0; yenile(); return; }
      var c2 = document.createElement('canvas'); c2.width = c2.height = CIKTI;
      ciz2(c2.getContext('2d'), CIKTI);
      var q = 0.88, veri = c2.toDataURL('image/jpeg', q);
      while (veri.length > 150000 && q > 0.4) { q -= 0.1; veri = c2.toDataURL('image/jpeg', q); }
      var m = ort.querySelector('.pf-msg');
      b.disabled = true;
      profilYaz({ foto: veri }).then(function () { kapat(); ciz(); mesaj(document.getElementById('pf-msg-foto'), 'Fotoğrafın kaydedildi.', true); },
        function (x2) { b.disabled = false; mesaj(m, hataMetni(x2)); });
    });
  }
}
