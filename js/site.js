/* Ders Atolyesi */

/* ---------- eski adresten taşıma (6.76) ----------
   Site fettahpolat.dev/ders-atolyesi/ adresindeydi. Tarayıcı kaydı adrese bağlıdır: oyun ilerlemesi ve taslaklar yeni adrese
   ilk gelişte bir kez alınır. Yazma işi yenilenen sayfanın başında yapılır; açık oyun kapanırken üstüne yazamaz. */
(function () {
  if (location.origin !== 'https://atolye.fettahpolat.dev' || window.top !== window) return;
  var ESKI = 'https://fettahpolat.dev', L, bas = Date.now();
  try {
    L = localStorage;
    var d = JSON.parse(L.getItem('da_tasinan') || 'null');
    if (d) { L.removeItem('da_tasinan'); Object.keys(d).forEach(function (k) { try { L.setItem(k, d[k]); } catch (e) {} }); }
    if (L.getItem('da_tasindi')) return;
  } catch (e) { return; }
  if (/access_token|[?&]code=/.test(location.search + location.hash)) return;
  var c = document.createElement('iframe');
  addEventListener('message', function al(e) {
    if (e.origin !== ESKI || e.source !== c.contentWindow || !e.data || !e.data.da_tasi) return;
    removeEventListener('message', al); c.remove();
    if (Date.now() - bas > 5000) return; // geç geldi, kişi yazmaya başlamış olabilir: sonraki sayfada yeniden denenir
    var v = {}, n = 0;
    Object.keys(e.data.da_tasi).forEach(function (k) {
      if (/^(da_|dl:|dfs:)/.test(k) && !/^da_(ogr_|veli|rol|yan_|canli_|kurum_|tasin)/.test(k) && typeof e.data.da_tasi[k] === 'string') { v[k] = e.data.da_tasi[k]; n++; }
    });
    try { if (n) L.setItem('da_tasinan', JSON.stringify(v)); L.setItem('da_tasindi', '1'); } catch (x) { return; }
    if (n) location.reload();
  });
  c.hidden = true; c.title = ''; c.src = ESKI + '/tasi.html'; document.body.appendChild(c);
})();

/* ---------- kopyala dugmeleri ---------- */
document.addEventListener('click', function (e) {
  var b = e.target.closest('.cbtn');
  if (!b) return;
  var txt;
  if (b.dataset.both) {
    var ids = b.dataset.both.split('|');
    var a1 = document.getElementById(ids[0]), a2 = document.getElementById(ids[1]);
    if (!a1 || !a2) return;
    txt = 'Kazanım: ' + a1.textContent.trim() + '\nEtkinlik: ' + a2.textContent.trim();
  } else {
    var el = document.getElementById(b.dataset.t);
    if (!el) return;
    txt = el.textContent.trim();
  }
  var done = function () {
    var old = b.textContent;
    b.textContent = 'Kopyalandı';
    b.classList.add('done');
    setTimeout(function () { b.textContent = old; b.classList.remove('done'); }, 1600);
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(txt).then(done, function () { fallback(txt, done); });
  } else { fallback(txt, done); }
});
function fallback(txt, cb) {
  var t = document.createElement('textarea');
  t.value = txt; t.style.position = 'fixed'; t.style.opacity = '0';
  document.body.appendChild(t); t.select();
  try { document.execCommand('copy'); cb(); } catch (err) {}
  document.body.removeChild(t);
}

/* ---------- slayt sığdırma ----------
   Tahta (.slide .sl) ve öğrenci adımı (.sstep) ekrana sığmazsa --olcek değeri 1'den 0,55'e
   kadar adım adım küçültülür; CSS'teki yazı ve çizim boyları bu değerle çarpılır.
   Böylece öğeler sıkışıp üst üste binmez, taşan kısım kesilmez. */
function daSigdir() {
  var el = document.querySelector('.slide.on .sl') || document.querySelector('.sstep.on');
  if (!el || !el.clientHeight) return;
  if (el.classList.contains('anl-kart') || el.classList.contains('sakis')) { el.style.setProperty('--olcek', '1'); return; } /* konu kontrolü kaydırılır, küçültülmez */
  var o = 1;
  el.style.setProperty('--olcek', '1');
  /* Telefonda yazı okunur kalsın: en çok 0,85'e iner, sığmayan kısım kaydırılır (6.48) */
  for (var k = 0, en = window.innerWidth <= 640 ? 3 : 9; k < en && (el.scrollHeight > el.clientHeight + 2 || el.scrollWidth > el.clientWidth + 2); k++) {
    o -= 0.05; el.style.setProperty('--olcek', o.toFixed(2));
  }
}
(function () {
  var zt = null;
  function sonra() { clearTimeout(zt); zt = setTimeout(daSigdir, 60); }
  document.addEventListener('slide', function () { daSigdir(); setTimeout(daSigdir, 250); });
  window.addEventListener('resize', sonra);
  document.addEventListener('fullscreenchange', sonra);
  window.addEventListener('load', sonra);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(sonra);
})();

/* ---------- tahta sunumu ---------- */
function initBoard() {
  var slides = Array.prototype.slice.call(document.querySelectorAll('.slide'));
  if (!slides.length) return;
  var i = 0, cnt = document.getElementById('cnt'), ilerle = (document.getElementById('enext') || {}).innerHTML, sonaGeldi = 0;
  function sonda() { return i === slides.length - 1; }
  /* Son sayfada ileri oku ✕ olur: sunumu kapatır (6.94). Oka hızlı hızlı basan kişi son sayfada yanlışlıkla kapatmasın diye ilk 0,8 saniye saymaz. */
  function kapat() {
    if (Date.now() - sonaGeldi < 800) return;
    var bx = document.querySelector('.bbar .bx'), g = '';
    try { var r = new URL(document.referrer); if (r.origin === location.origin && !/\/(giris|tahta-[^\/]*|ogrenci-[^\/]*)\.html$/.test(r.pathname)) g = r.href; } catch (e) {}
    if (!g && !bx) return;
    location.href = g || bx.href;
  }
  function show(n) {
    var once = i;
    i = Math.max(0, Math.min(slides.length - 1, n));
    if (sonda() && once !== i) sonaGeldi = Date.now();
    slides.forEach(function (s, k) { s.classList.toggle('on', k === i); });
    if (cnt) cnt.textContent = (i + 1) + ' / ' + slides.length;
    var pb = document.getElementById('pbar');
    if (pb) pb.style.width = ((i + 1) / slides.length * 100) + '%';
    var ep = document.getElementById('eprev'), en = document.getElementById('enext');
    if (ep) ep.disabled = (i === 0);
    if (en && en.classList.contains('bitir') !== sonda()) {
      en.classList.toggle('bitir', sonda());
      en.innerHTML = sonda() ? '<svg viewBox="0 0 24 24" width="36" height="36" aria-hidden="true"><path d="M5 5 L19 19 M19 5 L5 19" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/></svg>' : ilerle;
      en.setAttribute('aria-label', sonda() ? 'Sunumu kapat' : 'Sonraki sayfa'); en.title = sonda() ? 'Sunumu kapat' : '';
    }
    var v = slides[i].querySelector('video');
    slides.forEach(function (s) {
      var vv = s.querySelector('video');
      if (vv && vv !== v && !vv.paused) vv.pause();
    });
    if (location.hash !== '#' + (i + 1)) history.replaceState(null, '', '#' + (i + 1));
    document.dispatchEvent(new CustomEvent('slide', { detail: i }));
  }
  var start = parseInt((location.hash || '').slice(1), 10);
  show(isNaN(start) ? 0 : start - 1);

  function bind(id, fn) { var el = document.getElementById(id); if (el) el.onclick = fn; }
  bind('next', function () { show(i + 1); });
  bind('prev', function () { show(i - 1); });
  bind('enext', function () { if (sonda()) kapat(); else show(i + 1); });
  bind('eprev', function () { show(i - 1); });
  document.getElementById('fs').onclick = function () {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen();
  };
  document.getElementById('pr').onclick = function () { window.print(); };

  document.addEventListener('keydown', function (e) {
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || document.querySelector('.tpen:not([hidden])')) return;
    if (e.key === 'Escape') return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') { e.preventDefault(); show(i + 1); }
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); show(i - 1); }
    else if (e.key === 'Home') show(0);
    else if (e.key === 'End') show(slides.length - 1);
    else if (e.key === 'f' || e.key === 'F') document.getElementById('fs').click();
  });
  initTools();
  /* dokunmatik tahta: sag/sol yariya dokunma */
  window.addEventListener('hashchange', function () {
    var n = parseInt((location.hash || '').slice(1), 10);
    if (!isNaN(n) && n - 1 !== i) show(n - 1);
  });
  document.querySelector('.stage').addEventListener('click', function (e) {
    if (e.target.closest('a,button,video,.pentools,[data-dokun]')) return;
    if (document.body.classList.contains('drawing')) return;
    show(e.clientX > window.innerWidth / 2 ? i + 1 : i - 1);
  });
  document.querySelector('.stage').addEventListener('click', function (e) {
    var a = e.target.closest('a[data-pen]');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
    e.preventDefault(); daTahtaPen(a.dataset.pen, a.getAttribute('href'), a.hasAttribute('data-kalsin'), a);
  });
}

/* ---------- tahtanın üstünde açılan sayfa (6.94) ----------
   Kura kutusu gibi sunumun üstünde durur: ders aracı, ek etkinlik, öğrencinin adım adım sayfası, konu kontrolü. Sayfa menüsüz
   açılır (pencere=1, daGomme). kalsin: kapatınca sayfa silinmez, aynı düğme kaldığı yerden açar (Hikâye Makinesi'ndeki hikâye
   sayfa kapanınca kaybolurdu). Adres geçmişine dokunmaz; ✕, Esc ve kutunun dışına basmak kapatır. */
var DA_PENLER = {};
function daTahtaPen(ad, adres, kalsin, dugme) {
  var k = DA_PENLER[adres], u = adres.split('#'), tam = u[0] + (u[0].indexOf('?') < 0 ? '?' : '&') + 'pencere=1' + (u[1] ? '#' + u[1] : '');
  if (!k) {
    k = document.createElement('div'); k.className = 'tpen';
    k.innerHTML = '<div class="tpen-ic" role="dialog" aria-modal="true" aria-label="' + daHx(ad) + '"><div class="tpen-ust"><b>' + daHx(ad) + '</b><a class="tpen-yeni" target="_blank" rel="noopener" href="' + daHx(adres) + '">Yeni sekmede aç</a>' +
      '<button type="button" class="tpen-x" aria-label="Kapat">✕</button></div><iframe title="' + daHx(ad) + '" allow="autoplay; fullscreen; camera; microphone; clipboard-write"></iframe></div>';
    k.kapat = function () {
      var f = k.querySelector('iframe');
      document.removeEventListener('keydown', k.tus, true);
      if (kalsin) { k.hidden = true; try { f.contentDocument.querySelectorAll('audio,video').forEach(function (m) { m.pause(); }); } catch (e) {} }
      else { k.remove(); delete DA_PENLER[adres]; }
      if (k.dugme && document.contains(k.dugme)) k.dugme.focus({ preventScroll: true });
    };
    k.tus = function (e) { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); k.kapat(); } };
    k.addEventListener('click', function (e) { if (e.target === k || e.target.closest('.tpen-x')) k.kapat(); });
    k.querySelector('iframe').addEventListener('load', function () { try { this.contentWindow.document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !e.defaultPrevented) k.kapat(); }); } catch (e) {} });
    k.querySelector('iframe').src = tam;
    document.body.appendChild(k); DA_PENLER[adres] = k;
  }
  k.hidden = false; k.dugme = dugme;
  document.addEventListener('keydown', k.tus, true);
  k.querySelector('.tpen-x').focus();
}

/* ---------- ogretmen bolumu ---------- */

/* ---------- hesap ve ogretmen modu (tum sayfalarda) ----------
   Ogretmen modu artik sifreyle degil, Supabase hesabiyla acilir.
   Kim hangi notu gorebilir kuralini veritabani uygular. */
var DA = { t: false, ben: null, profil: null, hazir: false, _sb: null, _sbp: null };

/* ---------- Öğretmenin öğrenci görünümü (17, docs/MIMARI.md 6.13) ----------
   Öğretmen Sınıflarım'da "Profilini aç" deyince yeni sekmede portfolyo.html?gorunum=<öğrenci> açılır.
   Yalnız bu sekmede: sessionStorage 'da_gorunum' = {id, ad, ders, kurum, sube}. Öğrencinin PIN'i ya da
   token'ı kullanılmaz; veri öğretmenin kendi oturumuyla salt okunur ogt_ogrenci_* RPC'lerinden gelir
   (yalnız şubenin kendi öğretmeni). Bu sekmede site öğrenci gibi görünür, hiçbir şey yazılmaz.
   Personel sayfası açılınca görünüm kendiliğinden biter. */
var DA_GOR_ANAHTAR = 'da_gorunum';
var DA_PERSONEL_SAYFA = /^(panel|sinif|rapor|mesajlar|dersplan|profil|ogretmen|giris|defter|scratch|sunum|subeler|ogretmenler|odevler|ekip|istek|ogrenciler|yarismalar|takimlar|yarisma-takvimi|uygunluk|program|toplanti|egitimler|okuldan|talepler|isler)\.html$/;
function daGorunum() {
  try { var g = JSON.parse(sessionStorage.getItem(DA_GOR_ANAHTAR) || 'null'); return g && g.id ? g : null; } catch (e) { return null; }
}
function daGorunumYaz(g) { try { g ? sessionStorage.setItem(DA_GOR_ANAHTAR, JSON.stringify(g)) : sessionStorage.removeItem(DA_GOR_ANAHTAR); } catch (e) {} }
function daGorunumBitir() { daGorunumYaz(null); }
/* Görünüm yalnız öğretmen oturumu varken geçerlidir (oturum yoksa ya da henüz bilinmiyorsa son girişe bakılır). */
function daGorunumAktif() {
  if (!daGorunum()) return false;
  if (DA.hazir) return !!DA.ben;
  try { return localStorage.getItem('da_yan_ogt') === '1'; } catch (e) { return false; }
}
function daGorunumKapat() {
  daGorunumBitir();
  /* Şef'in "Öğrenci" rolü aynı sekmede açar; kapatınca geldiği panele döner (da_gorunum_donus). */
  var donus = ''; try { donus = sessionStorage.getItem('da_gorunum_donus') || ''; sessionStorage.removeItem('da_gorunum_donus'); } catch (e) {}
  if (/^[a-z]+\.html(#[a-z]+)?$/.test(donus)) { location.href = daKok() + donus; return; }
  try { window.close(); } catch (e) {}
  /* Sekme bir bağlantıyla açılmadıysa tarayıcı kapatmaz: öğretmen Sınıflarım'a döner. */
  setTimeout(function () { location.href = daKok() + 'sinif.html'; }, 150);
}
function daGorunumSerit() {
  var el = document.getElementById('da-gor-serit'), g = daGorunum();
  if (!g || !daGorunumAktif() || document.body.classList.contains('boardpage')) { if (el) el.parentNode.removeChild(el); document.body.classList.remove('gorunum'); return; }
  if (!el) {
    el = document.createElement('div'); el.id = 'da-gor-serit'; el.className = 'gor-serit'; el.setAttribute('role', 'status');
    var top = document.querySelector('header.top');
    if (top && top.parentNode) top.parentNode.insertBefore(el, top.nextSibling); else document.body.insertBefore(el, document.body.firstChild);
    el.addEventListener('click', function (e) { if (e.target.closest('[data-gor-kapat]')) daGorunumKapat(); });
  }
  el.innerHTML = '<span>' + daSg('goz') + '<b>' + daHx(g.ad || 'Öğrenci') + '</b> öğrencisinin görünümü · salt okunur, hiçbir şey kaydedilmez</span>' +
    '<button type="button" class="btn" data-gor-kapat="1">Görünümü kapat ✕</button>';
  document.body.classList.add('gorunum');
}
(function () {
  try {
    var sayfa = location.pathname.split('/').pop() || 'index.html';
    var m = location.search.match(/[?&]gorunum=([0-9a-f-]{36})(?:&|$)/i);
    if (m && sayfa === 'portfolyo.html') {
      var g = daGorunum();
      if (!g || g.id !== m[1].toLowerCase()) daGorunumYaz({ id: m[1].toLowerCase() });
    } else if (DA_PERSONEL_SAYFA.test(sayfa)) daGorunumBitir();
  } catch (e) {}
})();

/* Yetki: kisinin hesabi aktif mi ve bu yetkisi var mi (ekrani cizmek icin;
   asil denetimi veritabani kurallari yapar). Yetki kodlari: docs/MIMARI.md */
function daYetki(p, k) { return !!(p && p.durum === 'aktif' && (p.yetkiler || []).indexOf(k) >= 0); }
function daHerhangi(p, liste) { return liste.some(function (k) { return daYetki(p, k); }); }
/* Gelistirici onizlemesi: yalnizca "gelistirici" yetkisi olan, yalnizca bu sekmede.
   sessionStorage 'da_onizleme' = {ad, unvan, durum, yetkiler}. Veritabanina hicbir sey yazilmaz. */
function daOnizProfil(gercek) {
  if (!daYetki(gercek, 'gelistirici')) return null;
  try {
    var o = JSON.parse(sessionStorage.getItem('da_onizleme') || 'null');
    if (!o || !Array.isArray(o.yetkiler)) return null;
    return Object.assign({}, gercek, { unvan: o.unvan || null, durum: o.durum || 'aktif', yetkiler: o.yetkiler, _oniz: o.ad || 'Önizleme' });
  } catch (e) { return null; }
}
function daOnizBitir() { try { sessionStorage.removeItem('da_onizleme'); } catch (e) {} }

/* Rol: birden çok paneli olan kişi (ör. hem öğretmen hem zümre başkanı) girişte rolünü seçer.
   localStorage 'da_rol' = {kisi, kod, ad}; yalnız bu kişi için geçerli. Bu yalnızca ekranı değiştirir:
   "ogretmen" rolünde yetkiler öğretmen yetkilerine indirilir, diğer rollerde aynı kalır.
   Asıl izinleri her zaman veritabanı kuralları denetler. */
var DA_OGRETMEN_YETKI = ['ders_sec', 'sinif_yonet', 'yoklama_al', 'kazanim_gir', 'rapor_kendi', 'oneri_gonder', 'mufredat_duzenle'];
function daRolOku(p) {
  try {
    var r = JSON.parse(localStorage.getItem('da_rol') || 'null');
    return r && p && r.kisi === p.id && r.kod ? r : null;
  } catch (e) { return null; }
}
function daRolYaz(p, kod, ad) { try { localStorage.setItem('da_rol', JSON.stringify({ kisi: p.id, kod: kod, ad: ad || kod })); } catch (e) {} }
function daRolSil() { try { localStorage.removeItem('da_rol'); } catch (e) {} }
function daRolProfil(p) {
  var r = daRolOku(p);
  if (!r || !p) return p;
  var k = { _rol: r.kod, _rolAd: r.ad };
  if (r.kod === 'ogretmen') k.yetkiler = (p.yetkiler || []).filter(function (x) { return DA_OGRETMEN_YETKI.indexOf(x) >= 0; });
  return Object.assign({}, p, k);
}

/* Yerel sınıf (yerel/, docs/MIMARI.md 6.51): site öğretmenin bilgisayarından, internetsiz açılır. Program her sayfaya
   DA_YEREL = {rol: 'ogretmen' | 'ogrenci', ad} yazar; hesap ve veritabanı yoktur, dersler ve oyunlar girişsiz açıktır. */
function daYerel() { return window.DA_YEREL || null; }
function daAcik() { return !daYerel() && !!(window.DA_AYAR && DA_AYAR.url && DA_AYAR.key); }
function daKok() {
  var sc = document.querySelector('script[src*="js/site.js"]');
  return sc ? sc.src.replace(/js\/site\.js.*$/, '') : '';
}
/* Veritabanına giden istekler (6.90, 6.92). Ücretsiz sunucu küçüktür; 2027-01-02'de bir sınıf aynı anda girince sayfa başına 15 istek ve yenilenen sayaçlar kuyruğu doldurdu, site 8 dakika açılmadı.
   Sekme başına en çok 3 istek birlikte gider, gerisi sıra bekler; sayaçlar (ARKA) en sona kalır. Sunucu hata verince sayaçlar 1-2 dakika susar.
   Birlikte sorulan okumalar (OGR, OGT) tek istekte gider: ogr_toplu / ogt_toplu (SQL 108). O işlevler yoksa her biri eskisi gibi ayrı gider.
   Aynı soru yoldayken yenisi gönderilmez, ikisi de aynı cevabı alır: düğmeye üst üste basmak sunucuya tek istek olarak ulaşır.
   Giriş sıraya girmez (HIZLI). Canlı ders, satranç ve blok oyunu kendi düzeninde gider (AYRI).
   Sunucu yetişemezse istek hata vermez, araları açılarak yeniden denenir (daAgYine, 6.93); alttaki küçük yazı sırada beklendiğini söyler. */
var DA_AG = { giden: 0, sira: [], ayni: {}, sus: 0, tur: 0, top: {}, tekSon: 0,
  HIZLI: /^ogr_(giris|cikis|sube_dogrula|kurumlar)$/, AYRI: /^og[rt]_canli|_pc_|satranc/, ARKA: /okunmamis$|^ogr_nabiz$|^ogt_mesaj_ozet$|_sayi$/,
  OGR: /^ogr_(nabiz|mesaj_okunmamis|arkadas_okunmamis|arkadaslar|gruplarim|ortaklarim|konularim|profil|profilim|sinavlarim|sertifikalarim|yarismalarim|tanima|anlamalarim|etkinlik_portfolyo|odevler)$/,
  OGT: /^(pm_okunmamis|ogt_mesaj_ozet|ogt_(ornek|ortak|silme|yarisma_istek|yarisma_davet)_sayi|(kurum_istek|sube_istek|sube_devir|is_yeni|is_gunu)_sayi|kurumlarim|programim|kura_dersim)$/ };
function daAg(u, o) {
  var m = /\/rest\/v1\/(rpc\/)?([a-z0-9_]+)/.exec(String((u && u.url) || u)), ad = m ? m[2] : '', b = o && o.body;
  if (!ad) return fetch(u, o);
  if (DA_AG.AYRI.test(ad)) { // canlı ders ve satranç aralığını kendisi bulur (daAra); blok oyununun soruları burada yavaşlar
    if (DA_YUK.k > 1.5 && /_pc_/.test(ad)) return new Promise(function (ok) { setTimeout(ok, Math.min(4000, (DA_YUK.k - 1) * 600)); }).then(function () { return daAgGit(u, o); });
    return daAgGit(u, o);
  }
  var arka = DA_AG.ARKA.test(ad), hizli = DA_AG.HIZLI.test(ad);
  if (arka && Date.now() < DA_AG.sus) return Promise.resolve(daAgCevap({ code: 'DA503', message: 'Sunucu yoğun' }, 503));
  if (!m[1] || (b != null && (typeof b !== 'string' || b.length > 2000))) return daAgSira(u, o, false); // tablo okuma ve dosya gönderme paylaşılmaz
  var k = ad + '|' + (b || '') + '|' + daAgKim(o), e = DA_AG.ayni[k];
  /* Araya başka bir iş girdiyse cevabı eskimiş olabilir, yeniden sorulur; sayaçta fark etmez */
  if (!e || (!arka && e.tur !== DA_AG.tur)) {
    if (!arka) DA_AG.tur++;
    e = DA_AG.ayni[k] = { tur: DA_AG.tur, p: hizli ? daAgGit(u, o) : daAgToplu(ad, u, o, arka) || daAgSira(u, o, arka) };
    var bitti = function () { clearTimeout(z); if (DA_AG.ayni[k] === e) delete DA_AG.ayni[k]; }, z = setTimeout(bitti, hizli ? 20000 : 180000); e.p.then(bitti, bitti);
  }
  return e.p.then(function (r) { return r.clone(); });
}
function daAgKim(o) { try { return new Headers(o && o.headers).get('Authorization') || ''; } catch (e) { return ''; } }
function daAgCevap(v, durum) { return new Response(JSON.stringify(v === undefined ? null : v), { status: durum || 200, headers: { 'Content-Type': 'application/json' } }); }
/* Aynı anda sorulanlar 25 ms toplanır, tek istekte gider. Toplanamıyorsa null. */
function daAgToplu(ad, u, o, arka) {
  var b = (o && o.body) || '{}', d = null, ogr = DA_AG.OGR.test(ad);
  if ((!ogr && !DA_AG.OGT.test(ad)) || Date.now() < DA_AG.tekSon) return null;
  try { d = JSON.parse(b); } catch (e) { return null; }
  var al = Object.keys(d || {}); if (ogr ? al.length !== 1 || typeof d.p_token !== 'string' : al.length) return null;
  var k = (ogr ? 'ogr' : 'ogt') + '|' + b + '|' + daAgKim(o), g = DA_AG.top[k];
  if (!g) { g = DA_AG.top[k] = { u: String(u.url || u), ogr: ogr, d: d, is: [] }; setTimeout(function () { delete DA_AG.top[k]; daAgTopluGit(g); }, 25); }
  return new Promise(function (ok, no) { g.is.push({ ad: ad, u: u, o: o, arka: arka, ok: ok, no: no }); });
}
function daAgTopluGit(g) {
  function tek(x) { daAgSira(x.u, x.o, x.arka).then(x.ok, x.no); }
  if (g.is.length < 2) { g.is.forEach(tek); return; }
  var v = { p_adlar: g.is.map(function (x) { return x.ad; }).filter(function (x, i, l) { return l.indexOf(x) === i; }) }; if (g.ogr) v.p_token = g.d.p_token;
  daAgSira(g.u.replace(/\/rpc\/[a-z0-9_]+/, '/rpc/' + (g.ogr ? 'ogr_toplu' : 'ogt_toplu')), Object.assign({}, g.is[0].o, { body: JSON.stringify(v) }), g.is.every(function (x) { return x.arka; })).then(function (r) {
    if (r.status === 404) { DA_AG.tekSon = Date.now() + 600000; g.is.forEach(tek); return; } // 108 canlıda değil
    if (!r.ok) {
      /* Hepsi birden 3 saniyeye sığmadıysa asıl işler biraz bekleyip tek tek yeniden sorulur, sayaçlar sorulmaz */
      g.is.forEach(function (x) { if (x.arka || r.status < 500) x.ok(r.clone()); else setTimeout(function () { tek(x); }, 1500 + Math.random() * 3500); });
      return;
    }
    return r.json().then(function (c) {
      g.is.forEach(function (x) {
        var y = (c || {})[x.ad]; if (!y) { tek(x); return; }
        if (!y.h) { x.ok(daAgCevap(y.d)); return; }
        if (y.h.code === '42883') { x.ok(daAgCevap({ code: 'PGRST202', message: 'Could not find the function public.' + x.ad + ' in the schema cache' }, 404)); return; } // o işlevin SQL'i canlıda değil
        x.ok(daAgCevap(y.h, /^(08|40|53|55|57)/.test(y.h.code) ? 503 : y.h.code === '42501' ? 403 : 400));
      });
    });
  }).catch(function (e) { g.is.forEach(function (x) { x.no(e); }); });
}
function daAgSira(u, o, arka, n) {
  return new Promise(function (ok, no) {
    DA_AG.sira.push({ arka: arka, git: function () {
      return daAgGit(u, o).then(function (r) {
        if (r.status < 500) { ok(r); return; }
        DA_AG.sus = Date.now() + 60000 + Math.random() * 60000;
        if (arka) { ok(r); return; }
        return r.clone().text().then(function (m) { if (daAgYine(u, o, m, n || 0)) daAgBekle(u, o, n || 0).then(ok, no); else ok(r); });
      }, function (e) { if (!arka && navigator.onLine !== false && daAgYine(u, o, '', n || 0)) daAgBekle(u, o, n || 0).then(ok, no); else no(e); });
    } });
    daAgIsle();
  });
}
/* Yeniden denenir mi? Bu kodlarda iş hiç başlamamış ya da bütünüyle geri alınmıştır, kayıt da güvenle yeniden gönderilir. Başka 5xx'te ve kopmada yalnız okuma yeniden denenir:
   kayıt yerine ulaşmış olabilir. 57014 (süre aşımı) en çok iki kez: gerçekten ağır bir sorgu sunucuyu boşuna yormasın; toplu istek ise hemen tek tek sorulur. */
function daAgYine(u, o, m, n) {
  var a = String((u && u.url) || u), kod = (/"code"\s*:\s*"([A-Z0-9]+)"/.exec(m) || [])[1] || '', ad = (/\/rpc\/([a-z0-9_]+)/.exec(a) || [])[1];
  if (n >= 7) return false;
  if (kod === '57014') return !/_toplu$/.test(ad || '') && n < 2;
  if (/^(53\d\d\d|40001|40P01|55P03|PGRST00[0-3])$/.test(kod)) return true;
  return ad ? /_toplu$/.test(ad) || DA_AG.OGR.test(ad) || DA_AG.OGT.test(ad) : !(o && o.method) || /^(GET|HEAD)$/i.test(o.method);
}
function daAgBekle(u, o, n) {
  daKalabalik(1);
  return new Promise(function (ok) { setTimeout(ok, Math.min(15000, 1200 * Math.pow(1.8, n)) * (.6 + Math.random() * .8)); }).then(function () { daKalabalik(-1); return daAgSira(u, o, false, n + 1); });
}
function daKalabalik(f) {
  DA_AG.bekleyen = Math.max(0, (DA_AG.bekleyen || 0) + f);
  clearTimeout(DA_AG.yaz); DA_AG.yaz = setTimeout(function () {
    var e = document.getElementById('da-sira');
    if (!DA_AG.bekleyen) { if (e) e.remove(); return; }
    if (e || !document.body || document.body.classList.contains('boardpage') || window.top !== window) return;
    e = document.createElement('div'); e.id = 'da-sira'; e.className = 'da-sira'; e.setAttribute('role', 'status'); e.textContent = 'Site şu an kalabalık, sırada bekleniyor. Sayfa kendiliğinden yüklenecek.'; document.body.appendChild(e);
  }, DA_AG.bekleyen ? 800 : 400);
}
/* Sunucunun hali (6.93): k = 1 rahat, 8 çok yoğun. Her cevabın süresinden ölçülür, hata gelince hemen büyür. Düzenli soran her şey aralığını daAra ile bulur:
   sunucu yavaşlayınca herkes seyrek sorar, hızlanınca (ya da paketi yükseltilince) kendiliğinden sıklaşır. Kodda sunucuya göre ayar yoktur. */
var DA_YUK = (function () { try { var v = JSON.parse(sessionStorage.getItem('da_yuk') || 'null'); if (v && Date.now() - v.t < 120000 && v.k >= 1 && v.k <= 8) return { k: v.k, t: 0 }; } catch (e) {} return { k: 1, t: 0 }; })();
function daYukOlc(ms, durum) {
  var k = DA_YUK.k; k = durum >= 500 ? Math.max(2, k * 1.5) : k * .75 + Math.max(1, ms / 700) * .25;
  DA_YUK.k = k = Math.min(8, Math.max(1, k));
  if (Date.now() - DA_YUK.t > 5000) { DA_YUK.t = Date.now(); try { if (k > 1.2) sessionStorage.setItem('da_yuk', JSON.stringify({ k: k, t: Date.now() })); else sessionStorage.removeItem('da_yuk'); } catch (e) {} }
}
function daAgGit(u, o) {
  var t = Date.now(), b = o && o.body, buyuk = b != null && (typeof b !== 'string' || b.length > 20000); // dosya gönderirken geçen süre sunucunun yavaşlığı değildir
  return fetch(u, o).then(function (r) { daYukOlc(buyuk ? 0 : Date.now() - t, r.status); return r; }, function (e) { if (navigator.onLine !== false) daYukOlc(0, 599); throw e; });
}
/* ms: sunucu rahatken beklenecek süre; en: yoğunken aşılmayacak süre. Her sekmede biraz farklıdır, herkes aynı anda sormaz. */
function daAra(ms, en) { var s = ms * DA_YUK.k; return (en ? Math.min(en, s) : s) * (1 + Math.random() * .3); }
/* Düzenli soru: setInterval yerine bu kullanılır. Arkadaki sekme sormaz. */
function daYokla(f, ms, en) { (function don() { setTimeout(function () { if (!document.hidden) try { f(); } catch (e) {} don(); }, daAra(ms, en)); })(); }
function daAgIsle() {
  while (DA_AG.giden < 3 && DA_AG.sira.length) {
    var i = DA_AG.sira.findIndex(function (x) { return !x.arka; }), x = DA_AG.sira.splice(Math.max(0, i), 1)[0];
    DA_AG.giden++; Promise.race([x.git(), new Promise(function (ok) { setTimeout(ok, 15000); })]).then(function () { DA_AG.giden--; daAgIsle(); }); // 15 saniyede dönmeyen istek sırayı tutmaz
  }
}
/* Sayfadaki bütün sayaçlar aynı anda yenilenir, böylece tek istekte giderler. Her sekmenin anı farklıdır (herkes birden sormasın). Arkadaki sekme sormaz. */
var DA_SAAT = [];
function daSaat(f) {
  DA_SAAT.push(f); if (DA_SAAT.z) return; DA_SAAT.z = true;
  daYokla(function () { DA_SAAT.forEach(function (g) { try { g(); } catch (e) {} }); }, 60000, 120000); // en çok 2,5 dakika: 3 dakikada ses gelmeyen öğrenci çevrimdışı sayılır
}
function daSupa() {
  if (DA._sbp) return DA._sbp;
  DA._sbp = new Promise(function (ok, no) {
    if (!daAcik()) { no(new Error('kapali')); return; }
    function kur() {
      DA._sb = window.supabase.createClient(DA_AYAR.url, DA_AYAR.key, {
        auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }, global: { fetch: daAg }
      });
      ok(DA._sb);
    }
    if (window.supabase && window.supabase.createClient) { kur(); return; }
    var el = document.createElement('script');
    el.src = daKok() + 'js/supabase.js';
    el.onload = kur;
    el.onerror = function () { no(new Error('Supabase kütüphanesi yüklenemedi')); };
    document.head.appendChild(el);
  });
  return DA._sbp;
}
/* Oturumdaki kullaniciyi ve profilini getirir: {ben, profil} ya da {ben:null} */
function daBen() {
  return daSupa().then(function (sb) {
    return sb.auth.getSession().then(function (r) {
      var u = r.data && r.data.session ? r.data.session.user : null;
      if (!u) return { ben: null, profil: null };
      return sb.from('profiller').select('*').eq('id', u.id).maybeSingle().then(function (p) {
        return { ben: u, profil: p.data || null };
      });
    });
  });
}
/* Girişli personel mi (oturum henüz okunmadıysa son girişe bakar; yalnız ekran için). */
function daPersonelGibi() {
  if (DA.hazir) return !!DA.ben;
  try { return localStorage.getItem('da_yan_ogt') === '1'; } catch (e) { return false; }
}
/* Tahta araçları (süre, kura, kalem) görünsün mü? Yalnız oturumu okunmuş, onaylı personel. Oturum okunana
   kadar hayır (öğrenciye bir an bile görünmesin). Öğrenci görünümünde (6.13) ve aynı tarayıcıda öğrenci
   girişi açıkken de hayır: ortak bilgisayarda öğretmenin oturumu açık kalmış olabilir. */
function daTahtaAracGorur() {
  if (daYerel()) return daYerel().rol === 'ogretmen';
  if (!DA.hazir || !DA.ben || daGorunumAktif()) return false;
  if (DA.profil && DA.profil.durum !== 'aktif') return false;
  try { if (localStorage.getItem('da_ogr_token')) return false; } catch (e) {}
  return true;
}
/* Yeni müfredat taslağı (robotik-yeni*.html, 6.43): yalnız zümre başkanı. Birden çok rolü olan kişide
   "Zümre başkanı" rolü seçiliyken açılır; öğretmen ve diğer rollerde, öğrenci görünümünde kapalıdır. */
function daYeniMufGorur() {
  return !!DA.ben && !daGorunumAktif() && daYetki(DA.profil, 'zumre_gor') && (!DA.profil._rol || DA.profil._rol === 'zumre');
}
function daOgretmenMi() { return daHerhangi(DA.profil, ['ders_sec', 'katalog_duzenle', 'zumre_gor', 'tum_gor']); }

function tOn() { return DA.t; }

function paintTeacher() {
  var on = tOn();
  document.body.classList.toggle('tmode', on);
  var btn = document.getElementById('tbtn'), bdg = document.querySelector('.tbadge');
  /* Girişli kişide üst sağda "öğretmen/öğrenci modu" yazısı ya da düğmesi yok (Dec 18). Öğrencinin
     gözünden bakmak için Sınıflarım'da öğrencinin "Profilini aç" düğmesi var (6.13).
     Ziyaretçide bu düğme öğretmen girişine götürür. */
  if (btn) {
    btn.textContent = 'Öğretmen';
    btn.hidden = daPersonelGibi();
  }
  if (bdg) bdg.hidden = true;
  document.querySelectorAll('.tonly').forEach(function (el) { el.hidden = !on; });
  daScratchBaglantilari(on);
  document.dispatchEvent(new CustomEvent('tmode', { detail: on }));
}

/* Ders sayfalarindaki "Sitede Scratch Ac" dugmeleri ogrenci portfolyosuna gider (ogrenci girisi ister).
   Ogretmen modunda ayni dugmeler ogretmenin kendi Scratch sayfasini (scratch.html) acar. */
function daScratchBaglantilari(on) {
  document.querySelectorAll('a[href*="portfolyo.html"][href*="sekme=atolye"], a[data-ogr-href]').forEach(function (a) {
    if (!a.dataset.ogrHref) a.dataset.ogrHref = a.getAttribute('href');
    var m = a.dataset.ogrHref.match(/[?&]oturum=([^&]+)/);
    a.setAttribute('href', on ? daKok() + 'scratch.html' + (m ? '?oturum=' + m[1] : '') : a.dataset.ogrHref);
  });
}

/* [data-ekrana-sigdir] bölümü, bulunduğu yerden ekranın altına kadar uzanır (6.85): Scratch tam ekran tuşuna basmadan yüksekliğe sığar.
   Üst çubuk, duyuru şeridi ya da telefondaki alt çubuk ölçülür, sabit sayı yazılmaz. */
function daEkranaSigdir() {
  var el = document.querySelector('[data-ekrana-sigdir]'); if (!el || !el.offsetParent) return;
  if (!daEkranaSigdir.kurulu) {
    daEkranaSigdir.kurulu = true;
    window.addEventListener('resize', daEkranaSigdir);
    var ust = document.querySelector('.top');
    if (ust && window.ResizeObserver) new ResizeObserver(daEkranaSigdir).observe(ust);
  }
  var dok = document.querySelector('.dok'), alt = dok ? dok.offsetHeight : 0;
  el.style.height = Math.max(440, Math.floor(window.innerHeight - (el.getBoundingClientRect().top + window.scrollY) - alt - 8)) + 'px';
}
/* scratch.html: ogretmen ogrenciden bagimsiz Scratch atolyesini (Scratch'in kendi duzenleyicisi, scratch3/) acar.
   Yalnizca ogretmen hesabiyla; kendi Scratch kullanici adi yalnizca bu tarayicida (localStorage) tutulur, sifre tutulmaz. */
function initScratchOgretmen() {
  var kapi = document.getElementById('sc-kapi'), km = document.getElementById('sc-kapi-m'), kb = document.getElementById('sc-kapi-b');
  var ic = document.getElementById('sc-ic');
  if (!kapi || !ic) return;
  function kapali(metin) { km.textContent = metin; kb.hidden = false; }
  function ac() {
    kapi.hidden = true; ic.hidden = false; daEkranaSigdir();
    /* Scratch'in kendi düzenleyicisi (scratch3/); Blok Atölyesi 2026-12-22'de kaldırıldı (Fettah'ın isteği) */
    var fr = document.getElementById('sc-frame');
    if (fr && !fr.getAttribute('src')) fr.setAttribute('src', 'scratch3/index.html?s=3');
    var m = location.search.match(/[?&]oturum=([a-z0-9-]+)/);
    var geri = document.getElementById('sc-geri');
    if (m && geri) { geri.href = m[1] + '.html'; geri.hidden = false; }
    var w = document.getElementById('sc-wrap');
    function tam() { w.classList.toggle('full'); }
    document.getElementById('sc-tam').onclick = tam;
    document.getElementById('sc-tam2').onclick = tam;
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') w.classList.remove('full'); });
    var giris = document.getElementById('sc-ad'), msg = document.getElementById('sc-msg');
    try { giris.value = localStorage.getItem('da_ogretmen_scratch') || ''; } catch (e) {}
    document.getElementById('sc-ac').onclick = function () {
      var ad = giris.value.trim().replace(/^@/, '');
      if (ad && !/^[A-Za-z0-9_-]{1,40}$/.test(ad)) { msg.textContent = 'Scratch kullanıcı adında yalnızca harf, rakam, - ve _ olur.'; return; }
      try { ad ? localStorage.setItem('da_ogretmen_scratch', ad) : localStorage.removeItem('da_ogretmen_scratch'); } catch (e) {}
      window.open(ad ? 'https://scratch.mit.edu/users/' + encodeURIComponent(ad) + '/' : 'https://scratch.mit.edu/', '_blank', 'noopener');
      if (ad && navigator.clipboard) {
        navigator.clipboard.writeText(ad).then(function () { msg.textContent = 'Scratch yeni sekmede açıldı, kullanıcı adın (' + ad + ') kopyalandı.'; },
          function () { msg.textContent = 'Scratch yeni sekmede açıldı.'; });
      } else { msg.textContent = 'Scratch yeni sekmede açıldı.'; }
    };
  }
  if (daYerel()) { ic.querySelector('h2').textContent = 'Scratch'; ic.lastElementChild.hidden = true; ac(); return; }
  if (!daAcik()) { kapali('Giriş sistemi bu kopyada kapalı.'); return; }
  function bak() {
    if (!DA.ben) { kapali('Bu sayfa öğretmenler içindir. Öğretmen hesabınla giriş yap; öğrenci girişi gerekmez.'); return; }
    if (!daOgretmenMi()) { kapali('Hesabın henüz öğretmen olarak onaylanmamış. Zümre başkanın onaylayınca bu sayfa açılır.'); kb.hidden = true; return; }
    ac();
  }
  var n = 0, t = setInterval(function () {
    n++;
    if (DA.hazir) { clearInterval(t); bak(); }
    else if (n > 60) { clearInterval(t); kapali('Bağlantı kurulamadı. Sayfayı yenile ya da giriş yap.'); }
  }, 200);
}

/* Müfredat kapısı (index ve ders sayfaları): giriş yapmayana müfredat gösterilmez.
   Öğretmen yalnız ders verdiği kurum türünün derslerini görür (daDersAcik, 6.38); yönetim rolleri hepsini.
   Öğrenci yalnız kendi dersini görür (DA_DERS_KURUM, data.py'deki grup adından üretilir).
   Not: site durağan olduğu için oturum sayfaları doğrudan bağlantıyla yine açılır; kapı yalnız göstermeyi düzenler. */
/* Panelden eklenen dersler (48, 6.18.2): kodu "ozel" ile başlar, durağan sayfası yoktur; ders.html veritabanından çizer. */
function daOzelDers(kod) { return /^ozel[a-z]+(-\d+)?$/.test(kod || ''); }
function daSayfa(kod) { return daOzelDers(kod) ? 'ders.html?k=' + encodeURIComponent(kod) : daHx(kod) + '.html'; }
function daTahta(kod, sube) {
  return daOzelDers(kod) ? 'ders.html?k=' + encodeURIComponent(kod) + '&tahta=1' + (sube ? '&sube=' + encodeURIComponent(sube) : '')
    : 'tahta-' + daHx(kod) + '.html' + (sube ? '?sube=' + encodeURIComponent(sube) : '');
}
function daMateryalVar(kod) { return daOzelDers(kod) || (window.DA_HAZIR || []).indexOf(kod) >= 0; }
/* ---------- Bilgi Evi ve Çocuk Üniversitesi dersleri ayrı (53, docs/MIMARI.md 6.38) ----------
   Dersin kurum türü: veritabanındaki dersler.kurum_turu (öğretmende daKurumGetir okur: DA_DERS_TUR); o okunmadıysa
   DA_DERS_KURUM. Türü olmayan ders herkese açıktır. Panelden eklenen ders ("ozel…") derlemede bilinmez: öğretmenin
   veritabanından okuyabildiği dersler arasında yoksa başka kurumundur, kapalıdır.
   K = daKurumGetir çıktısı. Yalnız öğretmen ekranı süzülür (K.ogt); yönetim rolleri, önizleme ve 50 canlı değilken herkes
   hepsini görür. secili: true ise sol menüde seçili kuruma, değilse öğretmenin bütün kurumlarına bakılır. */
var DA_DERS_TUR = null; // {ders kodu: kurum türü}; null: okunmadı ya da 53 canlı değil
function daDersTuru(d) {
  if (d && typeof d === 'object') { if (d.kurum_turu !== undefined) return d.kurum_turu || ''; d = d.kod; }
  return (DA_DERS_TUR && DA_DERS_TUR[d]) || (window.DA_DERS_KURUM || {})[d] || '';
}
function daDersAcik(K, d, secili) {
  var tur = daDersTuru(d);
  if (!K || !K.ogt) return true;
  if (!tur) return !(DA_DERS_TUR && typeof d === 'string' && daOzelDers(d) && DA_DERS_TUR[d] === undefined);
  return K.liste.some(function (k) { return (!secili || !K.id || k.id === K.id) && (k.tur === tur || ['bilgi_evi', 'cocuk_universitesi'].indexOf(k.tur) < 0); });
}
/* Ortak ders (mBot, 6.49): kurum türü boş yazılan derleme dersi. Her kurumun öğretmeni ve başka derse kayıtlı öğrenciler de açar. */
function daOrtakDers(kod) { var km = window.DA_DERS_KURUM || {}; return Object.prototype.hasOwnProperty.call(km, kod) && !km[kod]; }
/* Öğretmen ekranında ortak dersler: şube ve onay istemez, her kurumda görünür (panel ve Derslerim). dersler: veritabanı satırları */
function daOrtakKartlar(dersler) {
  var l = (dersler || []).filter(function (d) { return daOrtakDers(d.kod) && !d.arsiv && d.aktif !== false; });
  return l.length ? '<section class="pkart" id="ortak-dersler"><h2>Herkese açık dersler</h2><p class="note">Her kurumda ve her şubede kullanabilirsin. Şube almana ya da onay beklemene gerek yok.</p><div class="dp-secim">' + l.map(function (d) {
    return '<a class="dp-sk" href="' + daSayfa(d.kod) + '" style="--ac:' + daHx(d.renk || 'var(--marka)') + '"><b>' + daHx(d.ad) + '</b><span>' + daHx(d.sinif || '') + '</span></a>'; }).join('') + '</div></section>' : '';
}
function daDersKapaliYazi(kod) {
  return 'Bu bir ' + (KURUM_TUR[daDersTuru(kod)] || 'başka kurum') + ' dersi. Sen yalnız ders verdiğin kurumun derslerini görürsün.';
}
/* Sayfadaki [data-ders] öğelerinden öbür kurum türünün derslerini gizler (Öğretmen notları, Sınıf defteri) */
function daDersleriSuz(secici) {
  if (!DA.ben || !document.querySelector(secici)) return;
  daKurumGetir(DA.profil).then(function (K) {
    document.querySelectorAll(secici).forEach(function (e) { e.hidden = !daDersAcik(K, e.dataset.ders, true); });
  });
}
function daOzelKartlar(ic, kod, K) { // K: öğretmende daKurumGetir çıktısı, yalnız seçili kurumun dersleri (6.38)
  if (ic.querySelector('[data-ozel]')) return;
  var g = document.createElement('section'); g.className = 'cgroup'; g.dataset.ozel = '1'; g.hidden = true;
  ic.insertBefore(g, ic.querySelector('.howto'));
  daSupa().then(function (sb) {
    var q = sb.from('dersler').select('kod, ad, sinif, tanitim, renk, renk_acik, oturumlar(count)').eq('panelden', true).eq('aktif', true).eq('arsiv', false).order('sira');
    return kod ? q.eq('kod', kod) : q;
  }).then(function (r) {
    var l = r.error ? [] : (r.data || []).filter(function (d) { return daDersAcik(K, d.kod, true); }); if (!l.length) return;
    g.innerHTML = '<div class="cghead"><h2>' + (kod ? 'Dersin' : 'Zümrenin eklediği dersler') + '</h2>' + (kod ? '' : '<span>' + l.length + ' ders</span>') + '</div><div class="cards">' + l.map(function (d) {
      var n = ((d.oturumlar || [])[0] || {}).count;
      return '<a class="ccard" data-ders="' + daHx(d.kod) + '" href="' + daSayfa(d.kod) + '" style="--ac:' + daHx(d.renk) + ';--acs:' + daHx(d.renk_acik) + '"><span class="cgrade">' + daHx(d.sinif) +
        '</span><h2>' + daHx(d.ad) + '</h2><p>' + daHx(d.tanitim) + '</p>' + (n ? '<span class="cmeta">' + n + ' oturum</span>' : '') + '</a>'; }).join('') + '</div>';
    g.hidden = false;
  }).catch(function () {});
}
function daMufredatKapisi(tur) {
  var kapi = document.getElementById('ana-kapi'), ic = document.getElementById('ana-icerik');
  if (!kapi || !ic) return;
  var bas = document.getElementById('ana-kapi-b'), msj = document.getElementById('ana-kapi-m'), dz = document.getElementById('ana-kapi-d');
  function ac() { kapi.hidden = true; ic.hidden = false; }
  if (!daAcik()) { ac(); return; }
  function ogrenci() {
    try {
      var o = JSON.parse(localStorage.getItem('da_ogr_ozet') || 'null');
      return o && o.ders && localStorage.getItem('da_ogr_token') ? o : null;
    } catch (e) { return null; }
  }
  function ogrenciGoster(o) {
    var km = window.DA_DERS_KURUM || {}, kurum = km[o.ders] || '';
    if (tur === 'ana') {
      /* Öğrenci yalnız kendisine tanımlı dersi görür (2026-12-20): aynı kurumun öbür dersleri de gizlenir */
      ic.querySelectorAll('.cgroup').forEach(function (g) {
        var kartlar = g.querySelectorAll('.cards > *');
        var ortak = 0; // herkese açık ders kendi dersinin yanında durur
        kartlar.forEach(function (c) { var ac = daOrtakDers(c.dataset.ders); if (ac) ortak++; c.hidden = c.dataset.ders !== o.ders && !ac; });
        var benim = !!g.querySelector('.cards > [data-ders="' + o.ders + '"]');
        g.hidden = !benim && !ortak;
        var say = g.querySelector('.cghead > span:not(.cgbtns)');
        if (say) say.textContent = benim ? 'Dersin' : 'Herkese açık ders';
      });
      daHaftaOgrenci(o, ic.querySelector('section.week'));
      ic.querySelectorAll('.tonly-ana').forEach(function (x) { x.hidden = true; });
      bas.textContent = 'Merhaba ' + (o.ad || '') + '!';
      msj.textContent = (o.kurum ? o.kurum + ' öğrencisisin. ' : '') + 'Aşağıda kendi dersin var.';
      dz.innerHTML = '<a class="btn primary" href="portfolyo.html">Portfolyoma git</a>';
      if (daOzelDers(o.ders)) daOzelKartlar(ic, o.ders);
      kapi.hidden = false; ic.hidden = false;
      return;
    }
    if (daOrtakDers(ic.dataset.ders) && ic.dataset.ders !== o.ders) { ac(); return; }
    if (ic.dataset.ders === o.ders) { ac(); daHaftaOgrenci(o, ic.querySelector('.whaftam')); return; }
    bas.textContent = 'Bu ders senin dersin değil';
    msj.textContent = 'Kendi derslerini ana sayfada ya da portfolyonda bulabilirsin.';
    dz.innerHTML = '<a class="btn primary" href="index.html">Ana sayfa</a> <a class="btn" href="portfolyo.html">Portfolyom</a>';
  }
  function personelGoster(K) {
    if (tur !== 'ana') {
      if (daDersAcik(K, ic.dataset.ders)) { ac(); return; }
      bas.textContent = 'Bu ders senin kurumunun dersi değil';
      msj.textContent = daDersKapaliYazi(ic.dataset.ders);
      dz.innerHTML = '<a class="btn primary" href="index.html">Ana sayfa</a> <a class="btn" href="panel.html">Panel</a>';
      return;
    }
    var gorunen = 0;
    ic.querySelectorAll('.cgroup:not([data-ozel])').forEach(function (g) {
      var n = 0;
      g.querySelectorAll('.cards > [data-ders]').forEach(function (c) { c.hidden = !daDersAcik(K, c.dataset.ders, true); if (!c.hidden) n++; });
      g.hidden = !n; gorunen += n;
    });
    ac(); daOzelKartlar(ic, '', K);
    if (gorunen) return;
    kapi.hidden = false;
    bas.textContent = K.liste.length ? 'Bu kurumda sana açık ders yok' : 'Dersler, kurumun onaylanınca açılır';
    msj.textContent = K.liste.length ? 'Başka bir kurumunu sol menüden seçebilirsin.' : 'Ders verdiğin kurumu seç. Zümre başkanın onaylayınca o kurumun dersleri burada görünür.';
    dz.innerHTML = K.liste.length ? '' : '<button type="button" class="btn primary" data-kurum-sor="1">Kurumlarım</button>';
  }
  function bak() {
    var gor = daGorunumAktif() ? daGorunum() : null;
    if (gor && gor.ders) { ogrenciGoster(gor); return; }
    if (DA.ben && DA.profil && DA.profil.durum === 'aktif') { daKurumGetir(DA.profil).then(personelGoster); return; }
    var o = ogrenci();
    if (o) { ogrenciGoster(o); return; }
    if (DA.ben) msj.textContent = 'Hesabın henüz onaylanmadı. Zümre başkanın onaylayınca müfredatı görürsün.';
  }
  var n = 0, t = setInterval(function () {
    n++;
    if (DA.hazir) { clearInterval(t); bak(); }
    else if (n > 60) { clearInterval(t); var o = ogrenci(); if (o) ogrenciGoster(o); }
  }, 200);
}

function paintStudentBar() {
  if (DA.hazir && document.getElementById('da-yan')) { daYanCiz(); daYanSayGetir(); }
  var ob = document.getElementById('obtn');
  if (!ob) return;
  if (daYerel()) { ob.hidden = true; var ib = document.getElementById('ibtn'); if (ib) ib.hidden = true; return; } // giriş ve istek internet ister
  var g = daGorunumAktif() ? daGorunum() : null;
  if (g) {
    ob.hidden = false; ob.textContent = (g.ad || 'Öğrenci') + ' · Portfolyom'; ob.classList.add('on');
    ob.setAttribute('href', daKok() + 'portfolyo.html');
    return;
  }
  ob.hidden = daPersonelGibi();
  try {
    var o = JSON.parse(localStorage.getItem('da_ogr_ozet') || 'null');
    if (o && o.ad && localStorage.getItem('da_ogr_token')) {
      ob.textContent = o.ad + ' · Portfolyom';
      ob.classList.add('on');
      return;
    }
  } catch (e) {}
  ob.textContent = 'Öğrenci';
  ob.classList.remove('on');
}


/* ---------- Sabit sol menü (her sayfada aynı) ----------
   Üst çubuğu olan her sayfada (tahta ve sunum hariç) solda sabit menü çıkar.
   Menüdeki düğmeler sayfadan sayfaya değişmez; sayfaya özel düğmeler üstte ya da sağda durur.
   Kimlik: öğretmen (Supabase oturumu), öğrenci (da_ogr_token) ya da ziyaretçi. */
var DA_IKON = {
  ara: 'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.5 15.5 21 21',
  ev: 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
  klasor: 'M3 6h6l2 2h10v11H3z',
  etkinlik: 'M12 3.500l2.600 5.300 5.900.800-4.300 4.100 1 5.800L12 16.700l-5.200 2.800 1-5.800L3.500 9.600l5.900-.800z',
  mufredat: 'M5 4h14v16H5zM8 8h1M11 8h5M8 12h1M11 12h5M8 16h1M11 16h3',
  panel: 'M4 4h7v7H4zM13 4h7v4h-7zM13 10h7v10h-7zM4 13h7v7H4z',
  sinif: 'M3 7h18M3 12h18M3 17h12',
  mesaj: 'M4 5h16v11H8l-4 4z',
  rapor: 'M5 20V10M12 20V4M19 20v-7',
  defter: 'M6 3h11a2 2 0 0 1 2 2v16H7a2 2 0 0 1-2-2V4a1 1 0 0 1 1-1zM9 7h7M9 11h7',
  kod: 'M8 8l-4 4 4 4M16 8l4 4-4 4M14 5l-4 14',
  ders: 'M4 5h7a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H4zM20 5h-7a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h7z',
  kisi: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',
  giris: 'M10 17l5-5-5-5M15 12H3M14 4h5a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-5',
  cikis: 'M14 7l5 5-5 5M19 12H8M10 20H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h5',
  takvim: 'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5M8 14h3',
  kurum: 'M4 20V8l8-4 8 4v12M4 20h16M9 20v-5h6v5M8 11h2M14 11h2',
  odev: 'M9 4h6l1 2h3v15H5V6h3zM9 12l2 2 4-4',
  oyun: 'M7 8h10a5 5 0 0 1 4.6 7l-.6 1.6a2.2 2.2 0 0 1-3.8.5L15.5 15h-7l-1.7 2.1a2.2 2.2 0 0 1-3.8-.5L2.4 15A5 5 0 0 1 7 8zM7.5 10v3M6 11.5h3M15.5 10.5h.5M17 12.5h.5',
  klavye: 'M3 7h18v10H3zM6 10h1M9 10h1M12 10h1M15 10h1M18 10h1M7 14h10',
  ekip: 'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 20a6 6 0 0 1 12 0M16 11a3 3 0 1 0 0-6M17 14a5 5 0 0 1 4 6',
  istek: 'M12 3a6 6 0 0 1 4 10.5V16H8v-2.5A6 6 0 0 1 12 3zM9 19h6M10 22h4',
  rol: 'M4 7h11M4 12h7M4 17h11M17 5l3 2-3 2M17 15l3 2-3 2',
  takip: 'M4 19h16M5 15l4-5 4 3 6-8M16 5h3v3',
  polatcraft: 'M12 3l8 4.500v9L12 21l-8-4.500v-9zM4 7.500l8 4.500 8-4.500M12 12v9M8 14.200v3.200M16 14.200v3.200',
  robot: 'M5 9h14v9H5zM12 9V5M12 5h.01M9 13h.01M15 13h.01M3 12v3M21 12v3M8 18v2M16 18v2',
  satranc: 'M9.5 20h5M7 20h10M8.500 17h7M10 17c.400-3 .600-5 .600-7M14 17c-.400-3-.600-5-.600-7M9 10h6M12 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  yazis: 'M4 5h12v8H9l-3 3v-3H4zM18 9h2v8h-2v3l-3-3h-5',
  egitim: 'M2 9l10-5 10 5-10 5zM6 11.200V16c3 2.600 9 2.600 12 0v-4.800M22 9v6',
  uygulama: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  toplanti: 'M3 4h18v11H3zM12 15v3M8 21l4-3 4 3M8 11l3-3 2 2 3-3',
  takim: 'M12 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6.500 20a5.500 5.500 0 0 1 11 0M5 12a2.200 2.200 0 1 0 0-4.400A2.200 2.200 0 0 0 5 12zM1.500 19a4 4 0 0 1 4-4.500M19 12a2.200 2.200 0 1 0 0-4.400 2.200 2.200 0 0 0 0 4.400zM22.500 19a4 4 0 0 0-4-4.500',
  kupa: 'M8 4h8v5a4 4 0 0 1-8 0zM8 6H4v1a4 4 0 0 0 4 3M16 6h4v1a4 4 0 0 1-4 3M12 13v4M8 20h8M10 17h4v3h-4z',
  denetim: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4M8 11l2 2 4-4',
  /* Düğme ve başlık simgeleri (daSg): sitede emoji yerine hep bu çizgi simgeler kullanılır */
  agac: 'M12 21v-7M12 17l3.5-2.500M9 21h6M12 3a5 5 0 0 0-4.800 6.300A4 4 0 0 0 8 17h8a4 4 0 0 0 .800-7.700A5 5 0 0 0 12 3z',
  telefon: 'M6 3h3l2 5-2.500 1.500a11 11 0 0 0 6 6L16 13l5 2v3a3 3 0 0 1-3 3A15 15 0 0 1 3 6a3 3 0 0 1 3-3z',
  mikrofon: 'M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM6 11a6 6 0 0 0 12 0M12 17v4M9 21h6',
  atac: 'M21 11.500 12.500 20a5 5 0 0 1-7-7l9-9a3.300 3.300 0 0 1 4.700 4.700l-9 9a1.700 1.700 0 0 1-2.400-2.400l8.300-8.300',
  resim: 'M4 5h16v14H4zM4 16l5-5 4 4 2-2 5 5M15 9h.500',
  blok: 'M4 5h16v6H4zM4 14h10v5H4z',
  sayi: 'M9 4 7 20M17 4l-2 16M4 9h16M3 15h16',
  kopya: 'M9 9h11v11H9zM15 9V4H4v11h5',
  goz: 'M2 12s3.500-6 10-6 10 6 10 6-3.500 6-10 6-10-6-10-6zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  gozkapa: 'M4 4l16 16M9.500 6.300A10 10 0 0 1 12 6c6.500 0 10 6 10 6a17 17 0 0 1-3.200 3.700M6 7.700A16 16 0 0 0 2 12s3.500 6 10 6a10 10 0 0 0 4-.800',
  dunya: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',
  kalem: 'M4 20l1-4L16 5l3 3L8 19zM14 7l3 3',
  arti: 'M12 5v14M5 12h14',
  kaydet: 'M5 4h11l4 4v12H4V5a1 1 0 0 1 1-1zM8 4v5h7V4M8 20v-6h8v6',
  indir: 'M12 4v11M7 11l5 5 5-5M4 20h16',
  yukle: 'M12 16V4M7 9l5-5 5 5M4 20h16',
  tamekran: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',
  anahtar: 'M8 19a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM11 12l8-8M16 7l3 3',
  ac: 'M13 4h7v7M20 4l-9 9M18 14v6H4V6h6',
  kup: 'M12 3l8 4.500v9L12 21l-8-4.500v-9zM4 7.500l8 4.500 8-4.500M12 12v9',
  hedef: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',
  talep: 'M4 4h16v10H4zM8 9l2.500 2.500L16 6.500M4 18h16M7 21h10',
  dzil: 'M12 4a6 6 0 0 1 6 6v4l2 3H4l2-3v-4a6 6 0 0 1 6-6zM12 2v2M10 20a2 2 0 0 0 4 0M2.500 9A9 9 0 0 1 5 4M21.500 9A9 9 0 0 0 19 4',
  yenile: 'M20 11a8 8 0 0 0-14-4L4 9M4 4v5h5M4 13a8 8 0 0 0 14 4l2-2M20 20v-5h-5',
  arsiv: 'M3 4h18v5H3zM5 9v11h14V9M10 13h4',
  video: 'M3 6h12v12H3zM15 10l6-3v10l-6-3',
  oynat: 'M7 4l12 8-12 8z',
  baglanti: 'M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1',
  ayar: 'M4 7h9M17 7h3M15 5v4M4 17h3M11 17h9M9 15v4'
};
function daIkon(k) {
  return '<svg class="yan-ik" viewBox="0 0 24 24" aria-hidden="true"><path d="' + (DA_IKON[k] || DA_IKON.ders) + '"/></svg>';
}
/* Yazının başındaki küçük simge (düğme, başlık, rozet) */
function daSg(k) { return daIkon(k).replace('yan-ik', 'yan-ik sg'); }
var DA_YAN = { kurulu: false, sayac: 0 };
function daYanUygun() {
  return !daGomme() && !!document.querySelector('header.top') && !document.body.classList.contains('boardpage');
}
function daYanKim() {
  if (daYerel()) return 'yerel';
  if (daGorunumAktif()) return 'ogrenci';
  if (DA.ben) return 'ogretmen';
  try { if (localStorage.getItem('da_ogr_token')) return 'ogrenci'; } catch (e) {}
  try { if (!DA.hazir && localStorage.getItem('da_yan_ogt') === '1') return 'ogretmen'; } catch (e) {}
  return 'ziyaretci';
}
function daYanCiz() {
  if (!daYanUygun()) return;
  var kok = daKok(), kim = daYanKim(), sayfa = (location.pathname.split('/').pop() || 'index.html');
  var dersler = Array.prototype.map.call(document.querySelectorAll('#da-dersler a'), function (a) {
    return { href: a.getAttribute('href'), ad: a.textContent, kod: a.dataset.ders };
  });
  var gor = daGorunumAktif() ? daGorunum() : null;
  var ozet = gor; if (!gor) { try { ozet = JSON.parse(localStorage.getItem('da_ogr_ozet') || 'null'); } catch (e) {} }
  function ogeler(liste) {
    return liste.map(function (x) {
      var aktif = aktifMi(x);
      return '<a class="yan-oge' + (aktif ? ' on' : '') + '"' + (aktif ? ' aria-current="page"' : '') + ' href="' + kok + x.href + '"' + (x.id ? ' id="' + x.id + '"' : '') + '>' +
        daIkon(x.ik) + '<span>' + daHx(x.ad) + (x.ek ? '<small class="yan-ek">' + daHx(x.ek) + '</small>' : '') + '</span>' + (x.say ? '<em class="yan-say" hidden></em>' : '') + '</a>';
    }).join('');
  }
  function aktifMi(x) { return x.esle ? x.esle.test(sayfa + location.search + location.hash) : sayfa === x.href.split(/[?#]/)[0]; }
  /* Açılır başlık (2026-12-24, 6.10): başlığa dokununca içindekiler açılır, bir anda tek başlık açık durur. Bulunulan sayfanın
     başlığı açık gelir. İçinde tek bağlantı kalan başlık yerine bağlantının kendisi çizilir. */
  DA_YAN.model = [];
  function grup(baslik, liste, ik) {
    if (liste.length) DA_YAN.model.push({ ad: baslik, ik: ik, liste: liste.map(function (x) { return { ad: x.ad, ek: x.ek || '', ik: x.ik, href: x.href, id: x.id || '', aktif: aktifMi(x) }; }) });
    if (!baslik || liste.length < 2) return liste.length ? '<div class="yan-grup">' + ogeler(liste) + '</div>' : '';
    var icinde = liste.some(aktifMi), acik = DA_YAN.acik === undefined ? icinde : DA_YAN.acik === baslik;
    return '<div class="yan-grup yan-ak' + (acik ? ' acik' : '') + (icinde ? ' icinde' : '') + '"><button type="button" class="yan-oge yan-bas" data-yan-bas="' + daHx(baslik) + '" aria-expanded="' + acik + '">' + daIkon(ik) +
      '<span>' + daHx(baslik) + '</span><em class="yan-say yan-top" hidden></em><i class="yan-ok" aria-hidden="true">▾</i></button><div class="yan-ic"' + (acik ? '' : ' hidden') + '>' + ogeler(liste) + '</div></div>';
  }
  var dersOge = dersler.map(function (d) { return { href: d.href, ad: d.ad, ik: 'ders', esle: new RegExp('^(ogrenci-|tahta-)?' + d.kod + '(-yeni)?(-\\d+)?\\.html') }; });
  /* Sınıflarım'da hangi bölüm açık (js/sinif.js bildirir; yoksa adresten) */
  var sn = !/^sinif\.html/.test(sayfa) ? null : DA_YAN.sn || (function (u) { return { sekme: u.get('sekme') || '' }; })(new URLSearchParams(location.search));
  function snEs(f) { return { test: function () { return !!sn && f(sn); } }; }
  var h = '', kitapOge = { href: 'kitap.html', ad: 'Sıfırdan Zirveye', ek: 'Kitap', ik: 'defter', esle: /^kitap\.html/ };
  /* İki ortak başlık (6.72): oyunlar ayrı, kod yazılan yerler ayrı. `once`: o kişide başa gelen bağlantılar (Scratch) */
  function oyunGrup() { return grup('Oyunlar', [{ href: 'oyunlar.html', ad: 'Oyun atölyesi', ik: 'oyun', esle: /^oyunlar\.html/ },
    { href: 'polatcraft.html', ad: 'PolatCraft', ek: 'Sınıfça blok dünyası', ik: 'polatcraft', esle: /^polatcraft\.html/ },
    { href: 'satranc.html', ad: 'Satranç', ik: 'satranc', esle: /^satranc\.html/ },
    { href: 'klavye.html', ad: 'Klavye Kütüphanesi', ik: 'klavye', esle: /^klavye\.html/ }], 'oyun'); }
  function kodGrup(once) { return grup('Kodlama ve robotik', (once || []).concat([{ href: 'sifirdan-turnuvaya.html', ad: 'Sıfırdan Turnuvaya', ek: 'Robot yarışmasına hazırlık', ik: 'hedef', esle: /^sifirdan-turnuvaya\.html/ },
    { href: 'kod-tuvali.html', ad: 'Kod Tuvali', ek: 'Sanal motor ve sensör', ik: 'blok', esle: /^kod-tuvali\.html/ },
    { href: 'gorev-sahasi.html', ad: 'Görev Sahası', ek: 'Robot simülasyonu', ik: 'robot', esle: /^gorev-sahasi\.html/ },
    { href: 'yagmur-ormani.html', ad: 'Yağmur Ormanı', ek: 'Dört rollü robot takımı', ik: 'agac', esle: /^yagmur-ormani\.html/ }]), 'kod'); }
  var scratchOge = { href: 'scratch.html', ad: 'Scratch', ik: 'kod', esle: /^scratch\.html/ };
  if (kim === 'ogretmen') {
    /* Rol düzeni (el yazısı talimatlar, Dec 18): öğretmen rolü öğretmenlik işlerini, yönetim rolleri
       (zümre başkanı, kurum yöneticisi, koordinatör, şef, geliştirici) idari işleri görür.
       Rol değiştirme bu menünün "Rolüm" bölümündedir (birden çok rolü olana). Yetki yine veritabanında. */
    var rol = DA.profil && DA.profil._rol, idari = !!rol && rol !== 'ogretmen', P = DA.profil;
    var tumRol = daYanRoller(), roller = daRolMenu(tumRol, rol);
    /* Rolüm (2026-12-21): tek düğme; tıklanınca açılır menüde roller. Şef rolü olan "Öğrenci" rolünü de
       seçebilir: şube ve öğrenci seçilir, site o öğrencinin gözüyle salt okunur açılır (6.13 görünümü). */
    var sefMi = roller.some(function (r) { return r.id === 'sef'; });
    var rolSimdi = tumRol.find(function (r) { return r.id === rol; });
    var rolOge = roller.length > 1 || sefMi ? '<div class="yan-grup yan-roller">' +
      '<button type="button" class="yan-oge yan-rol-ac" data-yan-rolac="1" aria-haspopup="true" aria-expanded="false">' + daIkon('rol') +
        '<span>Rolüm<small class="yan-ek">' + daHx(rolSimdi ? rolSimdi.ad : (rol ? (P && P._rolAd) || rol : 'Seçilmedi')) + '</small></span><i class="yan-ok" aria-hidden="true">▾</i></button>' +
      '<div class="yan-rol-menu" role="menu" hidden>' + roller.map(function (r) {
        return '<button type="button" role="menuitem" class="yan-oge' + (r.id === rol ? ' on' : '') + '" data-yan-rol="' + daHx(r.id) + '" data-yan-rolad="' + daHx(r.ad) + '"' +
          (r.id === rol ? ' aria-current="true"' : '') + '>' + daIkon(r.id === 'ogretmen' ? 'sinif' : 'rol') + '<span>' + daHx(r.ad) + '</span></button>';
      }).join('') + (sefMi ? '<button type="button" role="menuitem" class="yan-oge" data-yan-ogrrol="1">' + daIkon('kisi') + '<span>Öğrenci<small class="yan-ek">Öğrencinin gözüyle</small></span></button>' : '') +
      '</div></div>' : '';
    var isOge = { href: 'isler.html', ad: 'İş takibi', ek: 'İşler, talepler, son günler', ik: 'odev', id: 'yan-is', say: 1, esle: /^isler\.html/ }; // 6.75
    var subeYetki = daHerhangi(P, ['sube_kur', 'sube_yonet', 'kurum_yonet', 'yetki_yonet']);
    var ekipOge = { href: 'ekip.html', ad: 'Ekip mesajları', ik: 'ekip', id: 'yan-pm', say: 1, esle: /^ekip\.html/ }, istekOge = { href: 'istek.html', ad: 'İstek ve öneri', ik: 'istek', esle: /^istek\.html/ };
    var ogrOge = [{ href: 'ogrenciler.html', ad: 'Öğrenci listesi', ek: 'Yaşa ve sınıfa göre', ik: 'kisi', esle: /^ogrenciler\.html/ }, { href: 'yarismalar.html', ad: 'Yarışmalar', ek: 'Bilgi ve katılma istekleri', ik: 'kupa', esle: /^yarismalar\.html/ }, { href: 'takimlar.html', ad: 'Takımlar', ek: 'Takım kur, öğrenci ekle', ik: 'takim', esle: /^takimlar\.html/ }, { href: 'yarisma-takvimi.html', ad: 'Yarışma takvimi', ek: 'Son günler', ik: 'takvim', esle: /^yarisma-takvimi\.html/ }, { href: 'uygunluk.html', ad: 'Kim hangi yarışmaya uygun', ek: 'Öğrencinin cevaplarına göre', ik: 'hedef', esle: /^uygunluk\.html/ }];
    var egitimOge = { href: 'egitimler.html', ad: 'Ücretsiz eğitimler', ek: 'Öğretmenler için', ik: 'egitim', esle: /^egitimler\.html/ }; // 6.42
    var ekOge = { href: 'okuldan.html', ad: 'Ek etkinlikler', ek: 'Yapay zekâ, tasarım, kodlama', ik: 'etkinlik', esle: /^okuldan\.html/ }; // 6.46
    var subeOge = { href: 'subeler.html', ad: 'Şubeler', ik: 'kurum', esle: /^subeler\.html/ }, raporOge = { href: 'rapor.html', ad: 'Raporlar', ik: 'rapor' }, mufOge = { href: 'mufredat.html', ad: 'Müfredat', ik: 'mufredat', esle: /^mufredat\.html/ };
    // Yeni müfredat taslağı (robotik-yeni*.html, 6.43): yalnız zümre başkanı, "Müfredat" başlığı altında
    var yeniMuf = daYeniMufGorur() ? [{ href: 'robotik-yeni.html', ad: 'Yeni müfredat', ek: '3 seviye · taslak', ik: 'ders', esle: /^robotik-yeni/ }] : [];
    /* Şube ayarları (6.71): şubenin bütün işleri tek bağlantıdadır, sayfada simge simge durur; şubelerin kendisi menüde sıralanmaz, sayfada seçilir (6.72) */
    var SUBE_IS = ['ayar', 'takvim', 'yeni', 'al', 'devir', 'sil'];
    var subeIs = !daHerhangi(P, ['sinif_yonet', 'yoklama_al', 'kazanim_gir']) ? [] : [
      { href: 'sinif.html?sekme=ayar', ad: 'Şube ayarları', ek: 'Takvim, şube aç, devret, sil', ik: 'ayar', esle: snEs(function (y) { return SUBE_IS.indexOf(y.sekme) >= 0; }) }].concat(subeYetki && !rol ? [subeOge] : []);
    if (idari) {
      h = grup('', [{ href: 'index.html', ad: 'Ana sayfa', ik: 'ev' }, { href: 'panel.html', ad: 'Yönetim paneli', ik: 'panel', esle: rol === 'zumre' ? /^panel\.html(?!.*bolum=idari-isler)/ : /^panel\.html/ }, isOge].concat(
          rol === 'zumre' && daHerhangi(P, ['zumre_gor', 'yetki_yonet']) ? [{ href: 'panel.html?bolum=idari-isler', ad: 'İdari işler', ek: 'Kayıt, grup, sınav', ik: 'odev', esle: /^panel\.html.*bolum=idari-isler/ }, { href: 'toplanti.html', ad: 'Toplantı akışı', ek: 'Danışman, koordinatör, zümre', ik: 'toplanti', esle: /^toplanti\.html/ }, { href: 'zumre-takibi.html', ad: 'Zümre takibi', ek: 'Bilgi evi, program, malzeme', ik: 'takip', esle: /^zumre-takibi\.html/ }] : [], [egitimOge])) +
        grup('Müfredat', (daHerhangi(P, ['mufredat_yonet', 'yetki_yonet', 'zumre_gor', 'tum_gor', 'kurum_gor']) ? [mufOge] : []).concat(yeniMuf, [ekOge]), 'mufredat') +
        grup('Kurum ve kadro', [].concat(
          daHerhangi(P, ['zumre_gor', 'tum_gor', 'kurum_gor', 'yetki_yonet']) ? [{ href: 'ogretmenler.html', ad: 'Öğretmenler', ik: 'denetim', esle: /^ogretmenler\.html/ }] : [],
          daHerhangi(P, ['zumre_gor', 'tum_gor', 'kurum_gor', 'yetki_yonet']) ? [{ href: 'program.html', ad: 'Ders programları', ek: 'Kim, hangi gün, nerede', ik: 'takvim', esle: /^program\.html/ }] : [],
          subeYetki ? [subeOge] : [], daHerhangi(P, ['zumre_gor', 'tum_gor', 'kurum_gor', 'sube_kur', 'sube_yonet', 'kurum_yonet', 'yetki_yonet']) ? ogrOge.slice(0, 1) : []), 'kurum') +
        (daHerhangi(P, ['zumre_gor', 'tum_gor', 'kurum_gor', 'sube_kur', 'sube_yonet', 'kurum_yonet', 'yetki_yonet']) ? grup('Yarışmalar', ogrOge.slice(1), 'kupa') + kodGrup() : '') +
        grup('Takip', [].concat(
          daHerhangi(P, ['zumre_gor', 'tum_gor', 'kurum_gor', 'yetki_yonet']) ? [{ href: 'takip.html', ad: 'Ders takibi', ik: 'takip', esle: /^takip\.html/ }] : [],
          daHerhangi(P, ['zumre_gor', 'tum_gor', 'kurum_gor', 'ozet_gor', 'rapor_kendi']) ? [raporOge] : [],
          daHerhangi(P, ['zumre_gor', 'yetki_yonet']) ? [{ href: 'mesajlar.html?denetim=1', ad: 'Mesaj denetimi', ik: 'mesaj', esle: /^mesajlar\.html.*denetim=1/ }] : []), 'takip') +
        grup('İletişim', [ekipOge, istekOge], 'yazis') + rolOge;
    } else {
      // Derslerim tek bağlantı: dersplan.html önce kurum, sonra ders/şube seçtirir, sonra dersin haftalık planı açılır.
      // Hesap/Profilim menünün altındaki ad + fotoğraf kutusundadır (ikinci kez eklenmez).
      h = grup('', [{ href: 'index.html', ad: 'Ana sayfa', ik: 'ev' }, { href: 'panel.html', ad: 'Panel', ik: 'panel' },
        { href: 'sinif.html', ad: 'Sınıflarım', ek: 'Şube, yoklama, ders', ik: 'sinif', esle: snEs(function (y) { return SUBE_IS.indexOf(y.sekme) < 0; }) }].concat(subeIs, [isOge])) +
        grup('Öğrenci takibi', ogrOge.slice(0, 1).concat([{ href: 'talepler.html', ad: 'Öğrenci talepleri', ek: 'Ortak proje, örnek dosya', ik: 'talep', say: 1, id: 'yan-talep' }, // 6.54
          { href: 'odevler.html', ad: 'Ödev ve sınav', ik: 'odev', esle: /^odevler\.html/ }, { href: 'defter.html', ad: 'Sınıf defteri', ik: 'defter' }, raporOge]), 'takip') +
        grup('Ders ve müfredat', [{ href: 'dersplan.html', ad: 'Derslerim', ik: 'ders', esle: /^dersplan\.html/ }, { href: 'program.html', ad: 'Ders programım', ek: 'Gün, saat, şube', ik: 'takvim', esle: /^program\.html/ }].concat(
          dersler.filter(function (d) { return daOrtakDers(d.kod); }).map(function (d) { return { href: d.href, ad: d.ad.split(':')[0], ek: 'Herkese açık ders', ik: 'ders', esle: new RegExp('^(ogrenci-|tahta-)?' + d.kod + '(-\\d+)?\\.html') }; }),
          daHerhangi(P, ['mufredat_duzenle', 'mufredat_yonet', 'yetki_yonet']) ? [mufOge] : [], yeniMuf, [ekOge, kitapOge, egitimOge]), 'mufredat') +
        kodGrup([scratchOge]) + oyunGrup() + grup('Yarışmalar', ogrOge.slice(1), 'kupa') +
        grup('İletişim', [{ href: 'mesajlar.html', ad: 'Öğrenci mesajları', ik: 'mesaj', say: 1, id: 'yan-msj', esle: /^mesajlar\.html/ }, ekipOge, istekOge], 'yazis') + rolOge;
    }
  } else if (kim === 'ogrenci') {
    h = grup('', [{ href: 'index.html', ad: 'Ana sayfa', ik: 'ev' }]) +
      grup('Derslerim', dersOge.filter(function (d) { return !ozet || !ozet.ders || d.href.indexOf(ozet.ders) === 0; }).concat(
        ozet && daOzelDers(ozet.ders) ? [{ href: daSayfa(ozet.ders), ad: ozet.dersAd || 'Dersim', ik: 'ders', esle: /^ders\.html/ }] : [],
        [{ href: 'portfolyo.html?sekme=odev', ad: 'Ödevlerim', ik: 'odev', esle: /^portfolyo\.html.*sekme=odev/ }, kitapOge]), 'ders') +
      grup('Çalışmalarım', [{ href: 'portfolyo.html', ad: 'Portfolyom', ik: 'klasor', esle: /^portfolyo\.html(?!.*sekme=(mesaj|atolye|odev|scratch|profil))/ },
        { href: 'portfolyo.html?sekme=atolye', ad: 'Scratch', ik: 'kod', esle: /^portfolyo\.html.*sekme=atolye/ },
        { href: 'portfolyo.html?sekme=scratch', ad: 'Scratch Sayfam', ik: 'uygulama', esle: /^portfolyo\.html.*sekme=scratch/ },
        { href: 'yarismalarim.html', ad: 'Yarışmalar', ek: 'Sana uygun olanlar', ik: 'kupa', esle: /^yarismalarim\.html/ }], 'klasor') + kodGrup() + oyunGrup() +
      grup('İletişim', [{ href: 'portfolyo.html?sekme=mesaj', ad: 'Öğretmenime yaz', ik: 'mesaj', say: 1, id: 'yan-msj', esle: /^portfolyo\.html.*sekme=mesaj/ },
        { href: 'istek.html', ad: 'İstek ve öneri', ik: 'istek', esle: /^istek\.html/ }], 'yazis');
  } else if (kim === 'yerel') {
    h = grup('', (daYerel().rol === 'ogretmen' ? [{ href: 'yerel/', ad: 'Yerel sınıf', ek: 'Adres, öğrenciler, sürüm', ik: 'panel' }] : []).concat({ href: 'index.html', ad: 'Ana sayfa', ik: 'ev' })) +
      grup('Dersler', dersOge.concat(kitapOge), 'ders') + kodGrup([scratchOge]) + oyunGrup();
  } else {
    // Giriş yapmayan ziyaretçi: menüde yalnız Giriş yap (giris.html'de öğrenci girişine de bağlantı var)
    h = grup('', [{ href: 'giris.html', ad: 'Giriş yap', ik: 'giris', esle: /^(giris|portfolyo)\.html/ }]);
  }
  var kimAd = kim === 'ogretmen' ? ((DA.gercek && DA.gercek.ad_soyad) || (DA.ben && DA.ben.email) || 'Öğretmen')
    : kim === 'ogrenci' ? ((ozet && ozet.ad) || 'Öğrenci') : '';
  var foto = kim === 'ogretmen' && DA.gercek && /^data:image\/(jpeg|png|webp);base64,/.test(DA.gercek.foto || '') ? '<img class="yan-foto" src="' + DA.gercek.foto + '" alt="">' : daIkon('kisi');
  var alt = kim === 'yerel' ? '<div class="yan-alt"><div class="yan-kim">' + daIkon('kisi') + '<span>' + daHx(daYerel().ad) + '<small>Yerel sınıf</small></span></div>' +
    (daYerel().rol === 'ogrenci' ? '<button type="button" class="yan-oge yan-cik" data-yan-cikis="yerel">' + daIkon('cikis') + '<span>Çıkış yap</span></button>' : '') + '</div>' : kim === 'ziyaretci' ? '' : '<div class="yan-alt">' + (kim === 'ogretmen' ? '<a class="yan-kim" href="' + kok + 'profil.html" title="Profilim">' : kim === 'ogrenci' ? '<a class="yan-kim" href="' + kok + 'portfolyo.html?sekme=profil" title="Profilim">' : '<div class="yan-kim">') + foto + '<span><b>' + daHx(kimAd) + '</b><small>' +
    (kim === 'ogretmen' ? (DA.profil && DA.profil._rolAd ? daHx(DA.profil._rolAd) : 'Öğretmen') : (ozet && ozet.kurum ? daHx(ozet.kurum) : 'Öğrenci')) +
    '</small></span>' + (kim === 'ogretmen' || kim === 'ogrenci' ? '</a>' : '</div>') + (gor ? '<button type="button" class="yan-oge yan-cik" data-yan-cikis="gorunum">' + daIkon('cikis') + '<span>Görünümü kapat</span></button></div>'
      : '<button type="button" class="yan-oge yan-cik" data-yan-cikis="' + kim + '">' + daIkon('cikis') + '<span>Çıkış yap</span></button></div>');
  var limg = document.querySelector('header.top .brand img');
  var yan = document.getElementById('da-yan');
  if (!yan) {
    yan = document.createElement('aside'); yan.id = 'da-yan'; yan.className = 'yan'; yan.setAttribute('aria-label', 'Ana menü');
    document.body.insertBefore(yan, document.body.firstChild);
    var ort = document.createElement('div'); ort.className = 'yan-ort'; ort.addEventListener('click', daYanMobilKapat);
    document.body.insertBefore(ort, yan.nextSibling);
    var top = document.querySelector('header.top');
    var ac = document.createElement('button'); ac.type = 'button'; ac.className = 'yan-ac'; ac.setAttribute('aria-controls', 'da-yan');
    ac.innerHTML = '<svg class="yan-nokta" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5h.01M12 12h.01M12 19h.01"/></svg><svg class="yan-cev" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg><span>Menü</span>';
    ac.addEventListener('click', daYanAcKapa);
    top.insertBefore(ac, top.firstChild); // bilgisayarda menünün kenarına taşınır: daYanDurum
    // Rolüm menüsü: dışarı tıklayınca ya da Esc ile kapanır
    document.addEventListener('click', function (e) {
      var rm = yan.querySelector('.yan-rol-menu');
      if (rm && !rm.hidden && !e.target.closest('.yan-roller')) daYanRolKapat();
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') daYanRolKapat(); });
    yan.addEventListener('click', function (e) {
      var c = e.target.closest('[data-yan-cikis]');
      if (c) { daYanCikis(c.dataset.yanCikis); return; }
      var gb = e.target.closest('[data-yan-bas]');
      if (gb) {
        var ac2 = gb.getAttribute('aria-expanded') !== 'true';
        DA_YAN.acik = ac2 ? gb.dataset.yanBas : null;
        yan.querySelectorAll('.yan-ak').forEach(function (g) {
          var b = g.querySelector('.yan-bas'), a = ac2 && b === gb;
          g.classList.toggle('acik', a); b.setAttribute('aria-expanded', a ? 'true' : 'false'); g.querySelector('.yan-ic').hidden = !a;
        });
        daYanTopla(); if (ac2) gb.parentNode.scrollIntoView({ block: 'nearest' });
        return;
      }
      var ra = e.target.closest('[data-yan-rolac]');
      if (ra) {
        var rm = yan.querySelector('.yan-rol-menu');
        if (rm) { rm.hidden = !rm.hidden; ra.setAttribute('aria-expanded', rm.hidden ? 'false' : 'true'); ra.classList.toggle('acik', !rm.hidden); if (!rm.hidden) rm.scrollIntoView({ block: 'nearest' }); }
        return;
      }
      if (e.target.closest('[data-yan-ogrrol]')) { daYanMobilKapat(); daOgrRolSec(); return; }
      var rb = e.target.closest('[data-yan-rol]');
      if (rb && DA.gercek) {
        daRolYaz(DA.gercek, rb.dataset.yanRol, rb.dataset.yanRolad);
        location.href = kokYan() + 'panel.html#' + rb.dataset.yanRol;
        if (/panel\.html$/.test(location.pathname)) location.reload();
        return;
      }
      if (e.target.closest('a.yan-oge')) daYanMobilKapat();
    });
    document.body.classList.add('yanli', 'yan-kapali'); // her sayfa menü kapalı başlar
    try { localStorage.removeItem('da_yan_kapali'); } catch (e) {}
    window.addEventListener('resize', daYanDurum);
    daYanDurum();
  }
  var kay = yan.querySelector('.yan-nav'); kay = kay ? kay.scrollTop : 0; // yeniden çizilince menü başa sarmaz
  yan.innerHTML = '<a class="yan-marka" href="' + kok + 'index.html">' + (limg ? '<img src="' + daHx(limg.getAttribute('data-koyu') || limg.getAttribute('src')) + '" alt="">' : '') +
    '<span><b>Ders Atölyesi</b></span></a><nav class="yan-nav">' + (kim === 'ogretmen' ? daKurumYanHtml() : '') + h + '</nav>' + alt;
  if (kay) yan.querySelector('.yan-nav').scrollTop = kay;
  daYanSay(DA_YAN.sayac);
  daPencere(kim); daMasaustu(kim, ozet); daYanTopla();
}
/* ---------- Masaüstü teması (MIMARI 6.50) ----------
   Üst çubukta her sayfanın simgesi ve adı durur; ana sayfa, sol menünün aynı başlıklarını simge simge gösterir;
   telefonda altta en sık gidilen yerler durur. Üçü de menünün modelinden (DA_YAN.model) çizilir: menüye eklenen
   bağlantı masaüstünde kendiliğinden çıkar, yetkisi olmayana görünmez. */
var DA_RENK = { '': '#0b4f8c', 'Dersler': '#0b4f8c', 'Ders ve müfredat': '#0b4f8c', 'Müfredat': '#0b4f8c', 'Derslerim': '#0b4f8c', 'Öğrenci takibi': '#0f766e',
  'Çalışmalarım': '#0f766e', 'Kurum ve kadro': '#0f766e', 'Yarışmalar': '#a35200', 'Takip': '#a35200', 'Kodlama ve robotik': '#6a4c93', 'Oyunlar': '#a02c5a', 'İletişim': '#475569' };
/* Menüde karşılığı olmayan sayfanın simgesi (ziyaretçi, giriş, lisanslar) */
var DA_SAYFA_IK = { index: 'ev', giris: 'giris', portfolyo: 'giris', istek: 'istek', lisanslar: 'defter', oyunlar: 'oyun', satranc: 'satranc', polatcraft: 'polatcraft', 'gorev-sahasi': 'robot', 'kod-tuvali': 'blok', 'sifirdan-turnuvaya': 'hedef', 'yagmur-ormani': 'agac', klavye: 'klavye', scratch: 'kod', profil: 'kisi', talepler: 'talep' };
var DA_DOK = {
  yerel: [['yerel/', 'Sınıf'], ['index.html', 'Ana sayfa'], ['oyunlar.html', 'Oyunlar'], ['klavye.html', 'Klavye'], ['scratch.html', 'Scratch']],
  ogrenci: [['index.html', 'Ana sayfa'], ['portfolyo.html', 'Portfolyom'], ['portfolyo.html?sekme=atolye', 'Scratch'], ['portfolyo.html?sekme=odev', 'Ödevlerim'], ['portfolyo.html?sekme=mesaj', 'Mesaj']],
  ogretmen: [['index.html', 'Ana sayfa'], ['panel.html', 'Panel'], ['sinif.html', 'Sınıflarım'], ['dersplan.html', 'Derslerim'], ['mesajlar.html', 'Mesajlar'], ['takip.html', 'Takip'], ['ekip.html', 'Ekip']]
};
function daPencere(kim) {
  var top = document.querySelector('header.top'), cr = top && top.querySelector('.crumbs'); if (!top) return;
  var sayfa = (location.pathname.split('/').pop() || 'index.html').replace(/\.html$/, '');
  var g = DA_YAN.model.find(function (x) { return x.liste.some(function (y) { return y.aktif; }); }), o = g && g.liste.find(function (y) { return y.aktif; });
  var p = top.querySelector('.pnc-ik');
  if (!p) { p = document.createElement('span'); p.className = 'pnc-ik'; p.setAttribute('aria-hidden', 'true'); top.insertBefore(p, cr || top.querySelector('.tctl')); }
  p.innerHTML = daIkon(o ? o.ik : DA_SAYFA_IK[sayfa] || 'ders'); p.style.background = DA_RENK[g ? g.ad : ''] || '#0b4f8c';
  /* Ana sayfa düğmesi her sayfada aynı yerde (6.94); ana sayfanın kendi simgesi zaten evdir */
  if (sayfa !== 'index' && !top.querySelector('.pnc-ev')) {
    var ev = document.createElement('a'); ev.className = 'pnc-ev'; ev.href = daKok() + 'index.html'; ev.title = 'Ana sayfa'; ev.setAttribute('aria-label', 'Ana sayfa'); ev.innerHTML = daIkon('ev'); top.insertBefore(ev, p);
  }
  if (!cr) { cr = document.createElement('nav'); cr.className = 'crumbs'; cr.innerHTML = '<span></span>'; p.after(cr); cr.firstChild.textContent = 'Ana sayfa'; }
  /* Sayfanın adı menüdeki adıyla aynı yazılır; alt sayfalar (oturum, taslak hafta) kendi adını korur */
  var son = cr.lastElementChild;
  if (o && son && son.localName === 'span' && o.href.split(/[?#]/)[0] === sayfa + '.html') son.textContent = o.ad;
  document.body.classList.add('pnc-var');
  /* Üst çubuktaki Scratch kısayolu yalnız menüsünde Scratch olmayan rolde (yönetim) kalır */
  document.body.classList.toggle('masa-sc', DA_YAN.model.some(function (x) { return x.liste.some(function (y) { return y.href === 'scratch.html'; }); }));
  /* Telefonda alt çubuk: ziyaretçide yoktur; menüde yeri olmayan (yetkisiz) sayfa çubuğa da girmez */
  var d = document.getElementById('da-dok');
  document.body.classList.toggle('dok-var', kim !== 'ziyaretci');
  if (kim === 'ziyaretci') { if (d) d.remove(); return; }
  var hepsi = [].concat.apply([], DA_YAN.model.map(function (x) { return x.liste; }));
  var l = DA_DOK[kim].map(function (x) { var y = hepsi.find(function (z) { return z.href === x[0]; }); return y && [y, x[1]]; }).filter(Boolean).slice(0, 5);
  if (!d) {
    d = document.createElement('nav'); d.id = 'da-dok'; d.className = 'dok'; d.setAttribute('aria-label', 'Sık kullanılanlar'); document.body.appendChild(d);
    /* Yazı yazarken klavyenin üstünde yer kaplamasın */
    var yazi = function (e) { return !!e.target.closest && !!e.target.closest('textarea,[contenteditable="true"],input:not([type=checkbox]):not([type=radio]):not([type=button]):not([type=submit]):not([type=file]):not([type=range]):not([type=color])'); };
    document.addEventListener('focusin', function (e) { document.body.classList.toggle('yaziyor', yazi(e)); });
    document.addEventListener('focusout', function (e) { if (yazi(e)) setTimeout(function () { if (!yazi({ target: document.activeElement || document.body })) document.body.classList.remove('yaziyor'); }, 150); });
  }
  d.innerHTML = l.map(function (x) { return '<a href="' + daKok() + x[0].href + '"' + (x[0].aktif ? ' class="on" aria-current="page"' : '') + '>' + daIkon(x[0].ik) + '<span>' + x[1] + '</span>' + daSayYeri(x[0]) + '</a>'; }).join('');
}
function daSayYeri(x) { return x.id ? '<em class="masa-say" data-yan-say="' + daHx(x.id) + '" hidden></em>' : ''; }
function daMasaustu(kim, ozet) {
  var hero = document.querySelector('main > .hero'), m = document.getElementById('da-masa'); if (!hero || !document.getElementById('ana-icerik')) return;
  if (kim === 'ziyaretci') { if (m) { var tn = document.getElementById('ana-tanitim'); m.remove(); hero.hidden = !!tn && !tn.hidden; } document.body.classList.remove('masa-var', 'masa-ogr'); return; }
  var l = DA_YAN.model.map(function (g) { return { ad: g.ad, liste: g.liste.filter(function (x) { return x.href !== 'index.html'; }) }; }).filter(function (g) { return g.liste.length; });
  if (l[1] && !l[0].ad && l[0].liste.length < 2) { l[1].liste = l[0].liste.concat(l[1].liste); l.shift(); }
  if (!m) { m = document.createElement('section'); m.id = 'da-masa'; m.className = 'masa'; m.setAttribute('aria-label', 'Uygulamalar'); hero.after(m); }
  hero.hidden = true; document.body.classList.add('masa-var'); document.body.classList.toggle('masa-ogr', kim === 'ogrenci' || (kim === 'yerel' && daYerel().rol === 'ogrenci'));
  var ad = kim === 'yerel' ? daYerel().ad : kim === 'ogrenci' ? (ozet && ozet.ad) || '' : (DA.gercek && DA.gercek.ad_soyad) || '';
  var gun = new Date().toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long' });
  /* Menü her yenilendiğinde burası da yeniden çizilir; arama kutusu (js/ara.js) yerinde kalır, yazılan silinmez */
  if (!m.firstChild) m.innerHTML = '<div class="masa-ust"></div><div class="masa-ara" hidden></div><div class="masa-gruplar"></div>';
  m.children[0].innerHTML = '<h1>Merhaba' + (ad ? ', ' + daHx(ad) : '') + '</h1><span>' + gun + '</span>';
  m.children[1].hidden = kim !== 'ogretmen';
  m.children[2].className = 'masa-gruplar' + (l.length === 4 ? ' dort' : '');
  m.children[2].innerHTML = l.map(function (g) {
    return '<div class="masa-g"><h2>' + daHx(g.ad || 'Başlangıç') + '</h2><div class="masa-i">' + g.liste.map(function (x) {
      return '<a href="' + daKok() + x.href + '"><i style="background:' + (DA_RENK[g.ad] || '#0b4f8c') + '">' + daIkon(x.ik) + '</i><span>' + daHx(x.ad) + '</span>' + daSayYeri(x) + '</a>';
    }).join('') + '</div></div>';
  }).join('');
  if (kim === 'ogretmen' && window.daAraKur) daAraKur(m.children[1]);
}
function kokYan() { return daKok(); }
/* Menüyü aç/kapat (bilgisayarda menünün kenarındaki çıkıntı, telefonda ⋮): her sayfa menü kapalı başlar, seçim saklanmaz (2026-12-24). Geniş ekranda (901 px ve üstü)
   body.yan-kapali menüyü tamamen gizler, içerik boşalan yeri kullanır; telefonda body.yan-acik menüyü üste açar. */
function daYanDar() { return window.matchMedia('(max-width:900px)').matches; }
function daYanMobilKapat() { document.body.classList.remove('yan-acik'); daYanDurum(); }
function daYanAcKapa() {
  var b = document.body;
  if (daYanDar()) b.classList.toggle('yan-acik');
  else {
    b.classList.add('yan-gec');
    b.classList.toggle('yan-kapali');
  }
  daYanRolKapat(); daYanDurum();
}
function daYanDurum() {
  var ac = document.querySelector('.yan-ac'), top = document.querySelector('header.top'); if (!ac) return;
  /* Bilgisayarda sol menünün kenarında çıkıntı (menünün hemen ardında), telefon ve tablette üst çubuğun başında ⋮. Klavye sırası da
     görünen sıra olsun diye yer HTML'de değişir. */
  if (daYanDar()) { if (top.firstChild !== ac) top.insertBefore(ac, top.firstChild); }
  else { var ort = document.querySelector('.yan-ort'); if (ort.nextSibling !== ac) ort.after(ac); }
  var acik = daYanDar() ? document.body.classList.contains('yan-acik') : !document.body.classList.contains('yan-kapali');
  var ad = acik ? 'Menüyü kapat' : 'Menüyü aç';
  ac.setAttribute('aria-expanded', acik ? 'true' : 'false'); ac.setAttribute('aria-label', ad); ac.title = ad;
}
function daYanRolKapat() {
  var rm = document.querySelector('#da-yan .yan-rol-menu'), ra = document.querySelector('#da-yan [data-yan-rolac]');
  if (rm) rm.hidden = true;
  if (ra) { ra.setAttribute('aria-expanded', 'false'); ra.classList.remove('acik'); }
}
/* Şef'in "Öğrenci" rolü (2026-12-21): kurum → şube → öğrenci seçilir, aynı sekmede portfolyo.html?gorunum=<id>
   açılır (6.13 salt okunur öğrenci görünümü). Liste kişinin kendi satır kurallarıyla okunur (Şef tum_gor ile
   bütün şubeleri görür); öğrencinin verisi de veritabanında ogrenciyi_gorur_mu ile denetlenir. */
function daOgrRolSec() {
  daYanRolKapat();
  var eski = document.getElementById('da-ogrrol'); if (eski) eski.parentNode.removeChild(eski);
  var d = document.createElement('div'); d.id = 'da-ogrrol'; d.className = 'ogrrol-ort';
  d.innerHTML = '<div class="ogrrol" role="dialog" aria-modal="true" aria-labelledby="ogrrol-b"><div class="ogrrol-bas"><h2 id="ogrrol-b">Öğrenci rolü</h2>' +
    '<button type="button" class="ogrrol-x" data-ogrrol-kapat="1" aria-label="Kapat">✕</button></div>' +
    '<p class="note">Bir öğrenci seç; site o öğrencinin gördüğü gibi açılır. Salt okunurdur, hiçbir şey kaydedilmez. Sol menüdeki "Görünümü kapat" ile geri dönersin.</p>' +
    '<div class="ogrrol-g"><label>Kurum <select id="ogrrol-kurum"><option value="">Yükleniyor…</option></select></label>' +
    '<label>Şube <select id="ogrrol-sube" disabled><option value="">Önce kurum seç</option></select></label>' +
    '<label>Öğrenci <select id="ogrrol-ogr" disabled><option value="">Önce şube seç</option></select></label></div>' +
    '<p class="hmsg" id="ogrrol-m" hidden></p>' +
    '<div class="ogrrol-dug"><button type="button" class="btn primary" id="ogrrol-ac" disabled>Öğrencinin gözüyle aç</button> <button type="button" class="btn" data-ogrrol-kapat="1">Vazgeç</button></div></div>';
  document.body.appendChild(d);
  var $ = function (id) { return document.getElementById(id); }, SB, SUBE = [], KUR = {}, DERS = {};
  function msj(t) { var m = $('ogrrol-m'); m.textContent = t || ''; m.hidden = !t; m.classList.toggle('hata', !!t); }
  function kapat() { if (d.parentNode) d.parentNode.removeChild(d); document.removeEventListener('keydown', esc); }
  function esc(e) { if (e.key === 'Escape') kapat(); }
  document.addEventListener('keydown', esc);
  d.addEventListener('click', function (e) { if (e.target === d || e.target.closest('[data-ogrrol-kapat]')) kapat(); });
  function opt(l, bos) { return '<option value="">' + bos + '</option>' + l.map(function (x) { return '<option value="' + daHx(x.id) + '">' + daHx(x.ad) + '</option>'; }).join(''); }
  daSupa().then(function (sb) {
    SB = sb;
    return Promise.all([sb.from('subeler').select('id, ad, kurum_id, ders_id').not('ders_id', 'is', null).order('ad'),
      sb.from('kurumlar').select('id, ad').order('ad'), sb.from('dersler').select('id, ad')]);
  }).then(function (r) {
    if (r[0].error) throw r[0].error;
    SUBE = r[0].data || [];
    (r[1].data || []).forEach(function (k) { KUR[k.id] = k.ad; });
    (r[2].data || []).forEach(function (x) { DERS[x.id] = x.ad; });
    var ks = Object.keys(SUBE.reduce(function (a, s) { if (s.kurum_id) a[s.kurum_id] = 1; return a; }, {}))
      .map(function (id) { return { id: id, ad: KUR[id] || 'Kurum' }; }).sort(function (a, b) { return a.ad.localeCompare(b.ad, 'tr'); });
    $('ogrrol-kurum').innerHTML = ks.length ? opt(ks, 'Kurum seç') : '<option value="">Görebildiğin şube yok</option>';
    if (ks.length === 1) { $('ogrrol-kurum').value = ks[0].id; $('ogrrol-kurum').dispatchEvent(new Event('change')); }
  }).catch(function (e) { msj((e && e.message) || 'Liste okunamadı.'); });
  $('ogrrol-kurum').addEventListener('change', function () {
    var k = this.value, l = SUBE.filter(function (s) { return s.kurum_id === k; }).map(function (s) { return { id: s.id, ad: s.ad + (DERS[s.ders_id] ? ' · ' + DERS[s.ders_id] : '') }; });
    $('ogrrol-sube').innerHTML = opt(l, k ? 'Şube seç' : 'Önce kurum seç'); $('ogrrol-sube').disabled = !k;
    $('ogrrol-ogr').innerHTML = '<option value="">Önce şube seç</option>'; $('ogrrol-ogr').disabled = true; $('ogrrol-ac').disabled = true;
  });
  $('ogrrol-sube').addEventListener('change', function () {
    var s = this.value; $('ogrrol-ac').disabled = true; msj('');
    if (!s) { $('ogrrol-ogr').innerHTML = '<option value="">Önce şube seç</option>'; $('ogrrol-ogr').disabled = true; return; }
    $('ogrrol-ogr').innerHTML = '<option value="">Yükleniyor…</option>';
    SB.from('ogrenciler').select('id, etiket, gorunen_ad, ad_soyad').eq('sube_id', s).eq('aktif', true).order('etiket').then(function (r) {
      if (r.error) throw r.error;
      var l = (r.data || []).map(function (g) { return { id: g.id, ad: (g.ad_soyad || g.gorunen_ad || g.etiket) + (g.etiket && (g.ad_soyad || g.gorunen_ad) ? ' (' + g.etiket + ')' : '') }; });
      $('ogrrol-ogr').innerHTML = l.length ? opt(l, 'Öğrenci seç') : '<option value="">Bu şubede öğrenci yok</option>';
      $('ogrrol-ogr').disabled = !l.length;
    }).catch(function (e) { msj((e && e.message) || 'Öğrenciler okunamadı.'); });
  });
  $('ogrrol-ogr').addEventListener('change', function () { $('ogrrol-ac').disabled = !this.value; });
  $('ogrrol-ac').addEventListener('click', function () {
    var id = $('ogrrol-ogr').value; if (!id) return;
    var sec = $('ogrrol-ogr').selectedOptions[0];
    daGorunumYaz({ id: id, ad: sec ? sec.textContent : '' });
    var don = (location.pathname.split('/').pop() || 'index.html') + (location.hash || '');
    if (!/^[a-z]+\.html(#[a-z]+)?$/.test(don) || /^portfolyo/.test(don)) don = 'panel.html';
    try { sessionStorage.setItem('da_gorunum_donus', don); } catch (e) {}
    location.href = daKok() + 'portfolyo.html?gorunum=' + encodeURIComponent(id);
  });
}
/* Görebildiği roller (paneller tablosundan; sol menünün Rolüm bölümü için tarayıcıda saklanır). */
var DA_UNVAN_ROL = { ogretmen: 'ogretmen', zumre_baskani: 'zumre', kurum_yoneticisi: 'kurum', koordinator: 'koordinator', sef: 'sef', yazilim_gelistirici: 'gelistirici' };
/* Rolüm menüsünde görünen roller (6.1): Yazılım geliştirici rolü de olan kişide kendi unvanı dışındaki kurum yöneticisi, koordinatör ve şef
   yalnız Yazılım geliştirici rolündeyken görünür. O rolü olmayanın menüsünden bir şey eksilmez. */
function daRolMenu(roller, rol) {
  if (rol === 'gelistirici' || !roller.some(function (r) { return r.id === 'gelistirici'; })) return roller;
  var kendi = DA_UNVAN_ROL[(DA.gercek || {}).unvan];
  return roller.filter(function (r) { return ['kurum', 'koordinator', 'sef'].indexOf(r.id) < 0 || r.id === kendi; });
}
function daYanRoller() {
  try {
    var c = JSON.parse(localStorage.getItem('da_yan_roller') || 'null');
    return c && DA.gercek && c.kisi === DA.gercek.id ? c.liste || [] : [];
  } catch (e) { return []; }
}
function daRollerGetir() {
  if (!DA.gercek || DA.gercek.durum !== 'aktif') return;
  daSupa().then(function (sb) {
    return sb.from('paneller').select('kod, ad, yetkiler, aktif, sira').order('sira');
  }).then(function (r) {
    if (r.error || !r.data) return;
    var liste = r.data.filter(function (p) { return p.aktif && daHerhangi(DA.gercek, p.yetkiler || []); })
      .map(function (p) { return { id: p.kod, ad: p.kod === 'zumre' && DA.profil && DA.profil._rol === 'zumre' && DA.profil._rolAd ? DA.profil._rolAd : p.ad }; });
    var eski = JSON.stringify(daYanRoller());
    try { localStorage.setItem('da_yan_roller', JSON.stringify({ kisi: DA.gercek.id, liste: liste })); } catch (e) {}
    if (eski !== JSON.stringify(liste)) daYanCiz();
  }).catch(function () {});
}
function daYanSay(n) {
  DA_YAN.sayac = n || 0;
  var e = document.querySelector('#yan-msj .yan-say');
  if (e) { e.textContent = n > 99 ? '99+' : String(n || ''); e.hidden = !n; }
  daTalepYaz();
}
/* Kapalı başlıkta içindeki okunmamışların toplamı görünür */
function daYanTopla() {
  document.querySelectorAll('#da-yan .yan-ak').forEach(function (g) {
    var n = 0, t = g.querySelector('.yan-top');
    g.querySelectorAll('.yan-ic .yan-say:not([hidden])').forEach(function (e) { n += parseInt(e.textContent, 10) || 0; });
    t.textContent = n > 99 ? '99+' : String(n || ''); t.hidden = !n || g.classList.contains('acik');
  });
  /* Aynı sayı masaüstü simgesinde ve telefonun alt çubuğunda da görünür */
  document.querySelectorAll('.masa-say').forEach(function (e) {
    var k = document.querySelector('#' + e.dataset.yanSay + ' .yan-say');
    e.textContent = k ? k.textContent : ''; e.hidden = !k || k.hidden;
  });
}
function daYanSayGetir() {
  var kim = daYanKim();
  if (!daAcik() || kim === 'ziyaretci' || daGorunumAktif()) return;
  daSupa().then(function (sb) {
    if (kim === 'ogretmen') {
      sb.rpc('pm_okunmamis').then(function (r) {
        var e = document.querySelector('#yan-pm .yan-say'), n = !r.error && typeof r.data === 'number' ? r.data : 0;
        if (e) { e.textContent = n > 99 ? '99+' : String(n || ''); e.hidden = !n; }
        daYanTopla();
      }, function () {});
      return Promise.all(DA_ZIL_ISTEK.map(function (t) { // onay bekleyen istekler (36 örnek dosya, 37 proje ortağı, 45 silme)
        return t.yok || !t.rpc ? null : sb.rpc(t.rpc).then(function (r) {
          if (r.error && r.error.code === 'PGRST202') t.yok = true;
          var n = !r.error && typeof r.data === 'number' ? r.data : 0;
          return n && t.liste ? daTalepKurumSay(sb, t.liste, n) : n;
        }).then(function (n) { t.n = n; }, function () {});
      }).concat(daYarismaZil(sb))).then(function () { return sb.rpc('ogt_mesaj_ozet'); }).then(function (r) {
        if (!r.error) daZilGuncelle(r.data || []);
      });
    }
    var tok = ''; try { tok = localStorage.getItem('da_ogr_token') || ''; } catch (e) {}
    return sb.rpc('ogr_mesaj_okunmamis', { p_token: tok }).then(function (r) {
      if (!r.error) daZilSay(typeof r.data === 'number' ? r.data : (r.data && r.data.okunmamis) || 0, null);
    });
  }).catch(function () {});
}

/* ---------- Üst çubukta sağda mesaj bildirimi (zil) ----------
   Öğretmen: okunmamış öğrenci mesajı sayısı; tek yazışmada yeni mesaj varsa tıklayınca doğrudan
   o yazışma (mesajlar.html?sube=&ogr=) açılır, birden çoksa kısa liste, hiç yoksa Öğrenci mesajları.
   Öğrenci: öğretmenden gelen okunmamış mesaj; tıklayınca portfolyo.html?sekme=mesaj.
   Sayı yaklaşık dakikada bir (sekme görünürken, daSaat) yenilenir; mesajlar.html kendi yenilemesinde de günceller. */
var DA_ZIL = { ozet: null, n: 0, baslik: '' };
/* Mesaj dışında zile düşen istekler. liste: Öğrenci talepleri sayfasındakiler (talepler.html, 6.54); yalnız seçili kurum sayılır.
   dis / panel: mesajlarda değil başka sayfada yanıtlanır. yok: SQL'i canlı değil */
var DA_ZIL_ISTEK = [
  { kod: 'ornek', rpc: 'ogt_ornek_sayi', liste: 'ogt_ornek_istekler', n: 0, ad: 'Örnek dosya indirme isteği', alt: 'Öğrencilerin izin bekliyor', dis: 1, bag: 'talepler.html' },
  { kod: 'ortak', rpc: 'ogt_ortak_sayi', liste: 'ogt_ortak_istekler', n: 0, ad: 'Arkadaşla yapılan proje', alt: 'Öğrencilerin onay bekliyor', dis: 1, bag: 'talepler.html' },
  { kod: 'silme', rpc: 'ogt_silme_sayi', liste: 'ogt_silme_istekler', n: 0, ad: 'Ortak projeyi silme isteği', alt: 'Öğrencilerin izin bekliyor', dis: 1, bag: 'talepler.html' },
  { kod: 'kurum', rpc: 'kurum_istek_sayi', n: 0, ad: 'Kurum isteği', alt: 'Öğretmenlerin onayını bekliyor', panel: 'zumre', bag: 'panel.html?bolum=onaylar.kurum-istekleri#zumre' }, // 50
  { kod: 'sube', rpc: 'sube_istek_sayi', n: 0, ad: 'Şube isteği', alt: 'Öğretmenlerin onayını bekliyor', panel: 'zumre', bag: 'panel.html?bolum=onaylar.sube-istekleri#zumre' }, // 70
  { kod: 'devir', rpc: 'sube_devir_sayi', n: 0, ad: 'Sana devredilen şube', alt: 'Öğrencileri ve kayıtlarıyla geldi', dis: 1, bag: 'dersplan.html' }, // 88
  { kod: 'yarisma', n: 0, ad: 'Yaklaşan yarışma', alt: 'Son başvuru günü yakın', dis: 1, bag: 'yarisma-takvimi.html' }, // 6.37, daYarismaZil
  { kod: 'yaristek', rpc: 'ogt_yarisma_istek_sayi', n: 0, ad: 'Yarışmaya katılma isteği', alt: 'Öğrencilerin yanıt bekliyor', dis: 1, bag: 'yarismalar.html#istekler' }, // 6.52
  { kod: 'yardavet', rpc: 'ogt_yarisma_davet_sayi', n: 0, ad: 'Yarışma davetine yanıt', alt: 'Öğrencilerin yanıtladı', dis: 1, bag: 'takimlar.html' }, // 6.66
  { kod: 'isyeni', rpc: 'is_yeni_sayi', is: 1, n: 0, ad: 'İş ve taleplerde yenilik', alt: 'Yeni iş, talep, not ya da yanıt', dis: 1, bag: 'isler.html' }, // 6.75
  { kod: 'isgun', rpc: 'is_gunu_sayi', is: 1, n: 0, ad: 'Son günü gelen iş', alt: 'Bugün bitmeli ya da gecikti', dis: 1, bag: 'isler.html' }
];
/* Yaklaşan yarışmalar (6.37): günde bir kez katalog ve kişinin takip/gizle seçimi okunur, sonuç localStorage 'da_yr_zil' =
   {gun, kisi, l: [{k, ad, olay, t}], gor: ['kod|gün']} içinde durur. Takvimi açınca görülmüş sayılır, sayı düşer. */
function daYarismaOku() { try { return JSON.parse(localStorage.getItem('da_yr_zil') || 'null') || {}; } catch (e) { return {}; } }
function daYarismaKoy(z) {
  try { localStorage.setItem('da_yr_zil', JSON.stringify(z)); } catch (e) {}
  var y = z.l.filter(function (x) { return z.gor.indexOf(x.k + '|' + x.t) < 0; }), t = DA_ZIL_ISTEK.find(function (x) { return x.kod === 'yarisma'; });
  t.n = y.length;
  if (y.length) t.alt = new Date(y[0].t + 'T12:00:00').toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' }) + ' · ' + y[0].ad;
}
function daYarismaZilGordu(kisi, l) {
  daYarismaKoy({ gun: daKurumGun(), kisi: kisi, l: l, gor: l.map(function (x) { return x.k + '|' + x.t; }) });
  if (DA_ZIL.ozet) daZilGuncelle(DA_ZIL.ozet);
}
function daYarismaZil(sb) {
  var P = DA.profil, z = daYarismaOku();
  if (!P || P._oniz || !daHerhangi(P, ['sinif_yonet', 'zumre_gor', 'yetki_yonet'])) return Promise.resolve();
  if (z.gun === daKurumGun() && z.kisi === P.id) { daYarismaKoy(z); return Promise.resolve(); }
  return (window.YR_KATALOG ? Promise.resolve() : new Promise(function (ok, no) {
    var el = document.createElement('script'); el.src = daKok() + 'js/yarisma-katalog.js?g=' + daKurumGun(); el.onload = ok; el.onerror = no; document.head.appendChild(el);
  })).then(function () { return sb.from('yarisma_takip').select('kod, karar').eq('kisi', P.id); }).then(function (r) {
    var t = {}; (r.error ? [] : r.data || []).forEach(function (x) { t[x.kod] = x.karar; });
    daYarismaKoy({ gun: daKurumGun(), kisi: P.id, l: yrYaklasan(t), gor: z.kisi === P.id && z.gor || [] });
  }).catch(function () {});
}
/* ---------- Öğrenci talepleri (talepler.html, MIMARI 6.54): öğretmen yalnız sol menüde seçili kurumun taleplerini görür ----------
   Liste işlevleri öğretmenin bütün şubelerini döndürür; burada seçili kurumun şubelerine indirilir. Kurum seçili değilse hepsi. */
var DA_TALEP_SUBE = {};
function daTalepSuz(sb, liste) {
  return daKurumGetir(DA.profil).then(function (K) {
    if (!K.id) return liste;
    if (!DA_TALEP_SUBE[K.id]) DA_TALEP_SUBE[K.id] = sb.from('subeler').select('id').eq('ogretmen_id', DA.profil.id).eq('kurum_id', K.id).then(function (r) {
      if (r.error) { delete DA_TALEP_SUBE[K.id]; throw r.error; }
      return (r.data || []).map(function (x) { return x.id; });
    });
    return DA_TALEP_SUBE[K.id].then(function (l) { return liste.filter(function (x) { return l.indexOf(x.sube_id) >= 0; }); });
  });
}
function daTalepKurumSay(sb, rpc, hepsi) {
  return daKurumGetir(DA.profil).then(function (K) {
    return !K.id ? hepsi : sb.rpc(rpc).then(function (r) { if (r.error) throw r.error; return daTalepSuz(sb, (r.data && r.data.bekleyen) || []); }).then(function (l) { return l.length; });
  });
}
/* Menüdeki "Öğrenci talepleri" düğmesinin sayısı */
function daTalepYaz() {
  var e = document.querySelector('#yan-talep .yan-say'), n = DA_ZIL_ISTEK.reduce(function (t, x) { return t + (x.liste ? x.n : 0); }, 0);
  if (e) { e.textContent = n > 99 ? '99+' : String(n || ''); e.hidden = !n; }
  e = document.querySelector('#yan-is .yan-say'); n = DA_ZIL_ISTEK.reduce(function (t, x) { return t + (x.is ? x.n : 0); }, 0); // İş takibi (6.75)
  if (e) { e.textContent = n > 99 ? '99+' : String(n || ''); e.hidden = !n; }
  daYanTopla();
}
/* ---------- Karanlık mod (MIMARI 6.81): üst çubukta güneş/ay düğmesi. Seçim bu cihazda durur; ilk açılış aydınlıktır ----------
   Yalnız build.py'nin data-koyu yazdığı sayfalarda çıkar. Baskı ve sunum her zaman aydınlıktır (css ekran içindir). */
var DA_TEMA_IK = { koyu: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>', acik: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/>' };
function daTemaUygula(koyu) {
  var h = document.documentElement, l = document.getElementById('koyu-css'), b = document.getElementById('da-tema');
  var logo = document.querySelector('header.top .brand img[data-koyu]');
  if (logo) { if (!logo.dataset.acik) logo.dataset.acik = logo.getAttribute('src'); logo.src = koyu ? logo.dataset.koyu : logo.dataset.acik; }
  var bitir = function () { h.classList.toggle('koyu', koyu); };
  if (koyu && !l) { // css gelmeden sınıf konmaz, yarım renkli an görünmesin
    l = document.createElement('link'); l.id = 'koyu-css'; l.rel = 'stylesheet'; l.media = 'screen'; l.onload = bitir; l.href = h.dataset.koyu; document.head.appendChild(l);
  } else bitir();
  if (b) {
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + DA_TEMA_IK[koyu ? 'koyu' : 'acik'] + '</svg>';
    b.title = koyu ? 'Aydınlık moda geç' : 'Karanlık moda geç'; b.setAttribute('aria-label', b.title);
  }
}
/* Tam ekran toplantı sunumu açıkken sayfa aydınlığa döner, kapanınca seçime */
function daTemaSunum(acik) {
  var k = false; try { k = localStorage.getItem('da_tema') === 'koyu'; } catch (e) {}
  if (document.getElementById('koyu-css')) document.documentElement.classList.toggle('koyu', k && !acik);
}
function daTemaKur() {
  var h = document.documentElement, yer = document.querySelector('header.top .tctl');
  if (!h.dataset.koyu || !yer || document.getElementById('da-tema')) return;
  var b = document.createElement('button'); b.type = 'button'; b.id = 'da-tema'; b.className = 'tema-dug';
  yer.appendChild(b); daTemaUygula(h.classList.contains('koyu'));
  b.addEventListener('click', function () {
    var k = !h.classList.contains('koyu');
    try { localStorage.setItem('da_tema', k ? 'koyu' : 'acik'); } catch (e) {}
    daTemaUygula(k);
  });
  window.addEventListener('storage', function (e) { if (e.key === 'da_tema') daTemaUygula(e.newValue === 'koyu'); }); // öbür sekmeler
}
function daZilIstekSay() { return DA_ZIL_ISTEK.reduce(function (t, x) { return t + x.n; }, 0); }
function daZilPanelSay() { return DA_ZIL_ISTEK.reduce(function (t, x) { return t + (x.panel || x.dis ? x.n : 0); }, 0); } // mesajlar sayfasında değil başka sayfada yanıtlananlar
function daZilKur() {
  var kim = daYanKim(), z = document.getElementById('da-zil');
  if (!daYanUygun() || kim === 'ziyaretci' || daGorunumAktif()) { if (z) z.parentNode.removeChild(z); return null; }
  if (z) { z.dataset.kim = kim; return z; }
  var yer = document.querySelector('header.top .tctl') || document.querySelector('header.top');
  if (!yer) return null;
  z = document.createElement('div'); z.id = 'da-zil'; z.className = 'zil-kap'; z.dataset.kim = kim; z.hidden = true;
  z.innerHTML = '<button type="button" class="zil" aria-haspopup="true" aria-expanded="false" aria-label="Mesaj bildirimleri">' +
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0"/></svg>' +
    '<em class="zil-say" hidden></em></button><div class="zil-pan" role="menu" hidden></div>';
  yer.insertBefore(z, yer.firstChild);
  z.querySelector('.zil').addEventListener('click', function (e) { e.stopPropagation(); daZilTikla(); });
  document.addEventListener('click', function (e) {
    if (!e.target.closest('#da-zil')) { daZilKapat(); return; }
    // Panelde yanıtlanan istek: öğretmen rolündeyken tıklanırsa o panelin rolüne geçilir
    var zp = e.target.closest('[data-zil-panel]'), r = zp && daYanRoller().find(function (x) { return x.id === zp.dataset.zilPanel; });
    if (r && DA.gercek && DA.profil && DA.profil._rol !== r.id) daRolYaz(DA.gercek, r.id, r.ad);
    if (zp && /panel\.html$/.test(location.pathname)) { e.preventDefault(); location.href = zp.href; location.reload(); }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') daZilKapat(); });
  return z;
}
function daZilBag(x) { return daKok() + 'mesajlar.html?sube=' + encodeURIComponent(x.sube_id) + '&ogr=' + encodeURIComponent(x.ogrenci_id); }
function daZilKapat() {
  var z = document.getElementById('da-zil'); if (!z) return;
  z.querySelector('.zil-pan').hidden = true; z.querySelector('.zil').setAttribute('aria-expanded', 'false');
}
function daZilTikla() {
  var z = document.getElementById('da-zil'); if (!z) return;
  if (z.dataset.kim === 'ogrenci') { location.href = daKok() + 'portfolyo.html?sekme=mesaj'; return; }
  var yeni = (DA_ZIL.ozet || []).filter(function (x) { return x.okunmamis; });
  if (yeni.length === 1 && !daZilIstekSay()) { location.href = daZilBag(yeni[0]); return; }
  if (!yeni.length && !daZilPanelSay()) { location.href = daKok() + 'mesajlar.html'; return; }
  var pan = z.querySelector('.zil-pan');
  if (!pan.hidden) { daZilKapat(); return; }
  pan.innerHTML = '<b class="zil-bas">' + (yeni.length ? 'Yeni mesajlar' : 'Bildirimler') + '</b>' + DA_ZIL_ISTEK.filter(function (t) { return t.n; }).map(function (t) {
    return '<a role="menuitem"' + (t.panel ? ' data-zil-panel="' + t.panel + '"' : '') + ' href="' + daKok() + (t.bag || 'mesajlar.html') + '"><span><b>' + t.ad + '</b><small>' + t.alt + '</small></span><em class="zil-say">' + t.n + '</em></a>';
  }).join('') + yeni.slice(0, 8).map(function (x) {
    return '<a role="menuitem" href="' + daZilBag(x) + '"><span><b>' + daHx(x.ad) + '</b><small>' + daHx(x.sube_ad || '') + '</small>' +
      '<small class="zil-on">' + daHx(String(x.son_metin || '').slice(0, 70)) + '</small></span><em class="zil-say">' + x.okunmamis + '</em></a>';
  }).join('') + '<a class="zil-tum" href="' + daKok() + 'mesajlar.html">Tüm mesajlar</a>';
  pan.hidden = false; z.querySelector('.zil').setAttribute('aria-expanded', 'true');
}
function daZilGuncelle(ozet) {
  daZilSay((ozet || []).reduce(function (t, x) { return t + (x.okunmamis || 0); }, 0) + daZilIstekSay(), ozet || []);
}
function daZilIstek(kod, n) { DA_ZIL_ISTEK.forEach(function (t) { if (t.kod === kod) t.n = n || 0; }); daTalepYaz(); if (DA_ZIL.ozet) daZilGuncelle(DA_ZIL.ozet); }
function daZilSay(n, ozet) {
  DA_ZIL.n = n || 0; if (ozet) DA_ZIL.ozet = ozet;
  daYanSay(DA_ZIL.n - (ozet ? daZilPanelSay() : 0));
  var z = daZilKur();
  if (z) {
    z.hidden = !!(ozet && !ozet.length && !daZilPanelSay()); // öğrencisi olmayan (ör. ders vermeyen) hesapta zil çıkmaz
    var e = z.querySelector('.zil-say'), b = z.querySelector('.zil');
    e.textContent = n > 99 ? '99+' : String(n || ''); e.hidden = !n;
    b.classList.toggle('var', !!n);
    b.title = !n ? 'Yeni mesaj yok' : daZilIstekSay() && ozet ? n + ' yeni bildirim' : n + ' okunmamış mesaj';
  }
  if (!DA_ZIL.baslik) DA_ZIL.baslik = document.title.replace(/^\(\d+\+?\) /, '');
  document.title = (n ? '(' + (n > 99 ? '99+' : n) + ') ' : '') + DA_ZIL.baslik;
}
function daZilZamanla() {
  if (DA_ZIL.zaman) return;
  DA_ZIL.zaman = true; daSaat(daYanSayGetir);
}
function daYanCikis(kim) {
  if (kim === 'yerel') { fetch('/yerel/cik', { method: 'POST' }).then(function () { location.href = '/yerel/gir'; }); return; }
  if (kim === 'gorunum') { daGorunumKapat(); return; }
  if (kim === 'ogrenci') {
    if (typeof window.daScratchBitir === 'function' && !daYanCikis.bitti) { // atölyedeki son değişiklik oturum kapanmadan kaydedilsin (6.85)
      daYanCikis.bitti = true; window.daScratchBitir().then(function () { daYanCikis(kim); }); return;
    }
    var tok = ''; try { tok = localStorage.getItem('da_ogr_token') || ''; localStorage.removeItem('da_ogr_token'); localStorage.removeItem('da_ogr_ozet'); localStorage.removeItem('da_ogr_bas'); localStorage.removeItem('da_ogr_bitis'); localStorage.removeItem('da_ogr_uyari'); localStorage.removeItem('da_dzil'); } catch (e) {}
    var git = function () { location.href = daKok() + 'portfolyo.html'; };
    if (!daAcik() || !tok) { git(); return; }
    daSupa().then(function (sb) { return sb.rpc('ogr_cikis', { p_token: tok }); }).then(git, git);
    return;
  }
  try { localStorage.removeItem('da_yan_ogt'); localStorage.removeItem('da_yan_ders'); localStorage.removeItem('da_yan_roller'); } catch (e) {}
  daGorunumBitir();
  if (typeof daOnizBitir === 'function') daOnizBitir();
  if (typeof daRolSil === 'function') daRolSil();
  daSupa().then(function (sb) { return sb.auth.signOut(); }).then(function () { location.href = daKok() + 'giris.html'; }, function () { location.href = daKok() + 'giris.html'; });
}

/* ---------- Öğrenci oturum süresi (2026-12-20, uzatma 2026-12-23) ----------
   Öğrenci girişi DA_OGR_SURE_DK (50) dakikayla başlar. Giriş anı localStorage.da_ogr_bas (ms;
   ogrenci.js girişte yazar; yoksa ilk görüldüğü an yazılır). Öğrenci süreyi uzatınca yeni bitiş
   da_ogr_bitis = "<bas>|<bitiş ms>" (başka girişten kalmışsa sayılmaz).
   5 dakika kala uyarı çıkar ve öğrenci kaç dakika uzatacağını seçer. Seçenekleri ve üst sınırı veritabanı
   verir (supabase/35 ogr_sure_ayar); 35 yoksa ya da ağ yoksa uyarı seçeneksiz kalır. Uyarı, öğrenci cevap
   verene kadar açılan her sayfada yeniden çıkar (da_ogr_uyari = cevaplanan bitiş). Süre dolunca ogr_cikis
   çağrılır, anahtarlar silinir ve portfolyo.html?sure=1 açılır. Her sayfada initTeacherBar kurar;
   15 saniyede bir ve sekmeye dönünce bakar. Öğretmenin öğrenci görünümünde çalışmaz.
   Asıl sınır veritabanındadır (ogrenci_oturumlari.bitis; 27 ve 35).
   Ders bitince kapanma (76, MIMARI 6.70): öğretmen açtıysa bitiş ders sonunu geçmez. Kalan süre ve ders sonu nabızla gelir
   (da_ogr_ders = "<bas>|<ders sonu ms>"); uyarı "ders bitiyor" der, son dakikada bir kez daha çıkar, süre dolunca "Ders bitti" perdesi açılır. */
var DA_OGR_SURE_DK = 50;
var DA_OGR_SURE = { zaman: null, tam: null, soru: false, vardi: false };
/* Sunucunun söylediği kalan süre. Birkaç saniyelik fark yazılmaz, yoksa kapatılan uyarı yeniden çıkar. */
function daOgrSureYaz(r) {
  var bas = 0, n = Date.now(); try { bas = parseInt(localStorage.getItem('da_ogr_bas'), 10) || 0; } catch (e) {}
  if (!bas || !r || typeof r.kalan_sn !== 'number') return;
  function koy(k, eski, ms) { if (Math.abs(eski - ms) > 5000) try { localStorage.setItem(k, bas + '|' + ms); } catch (e) {} }
  if (typeof r.ders_sn === 'number') koy('da_ogr_ders', daOgrDersSonu(bas), n + r.ders_sn * 1000);
  else if (daOgrDersSonu(bas)) try { localStorage.removeItem('da_ogr_ders'); } catch (e) {}
  koy('da_ogr_bitis', daOgrSureBitis(bas), n + r.kalan_sn * 1000);
}
function daOgrDersSonu(bas) {
  var p = ''; try { p = localStorage.getItem('da_ogr_ders') || ''; } catch (e) {}
  p = p.split('|'); return p[0] === String(bas) ? +p[1] || 0 : 0;
}
function daOgrSureBitis(bas) {
  var p = ''; try { p = localStorage.getItem('da_ogr_bitis') || ''; } catch (e) {}
  p = p.split('|');
  return p[0] === String(bas) && +p[1] ? +p[1] : bas + DA_OGR_SURE_DK * 60000;
}
function daOgrSureBak() {
  if (daGorunumAktif()) return;
  var tok = '', bas = 0, uyari = '';
  try { tok = localStorage.getItem('da_ogr_token') || ''; bas = parseInt(localStorage.getItem('da_ogr_bas'), 10) || 0; uyari = localStorage.getItem('da_ogr_uyari') || ''; } catch (e) { return; }
  if (!tok) { daOgrSureKapat(); return; }
  daCanliYukle(); daDersZiliYukle(); DA_OGR_SURE.vardi = true;
  if (!bas || bas > Date.now()) { bas = Date.now(); try { localStorage.setItem('da_ogr_bas', String(bas)); } catch (e) {} }
  var bitis = daOgrSureBitis(bas), kalan = bitis - Date.now(), ders = daOgrDersSonu(bas), dersle = ders > 0 && bitis > ders - 10000;
  /* Ders sonunda 3 saniye beklenir: çıkış zili (6.65) çalmaya başlasın */
  var kapan = kalan + (dersle ? 3000 : 0);
  if (kapan <= 0) { daOgrSureDoldu(dersle); return; }
  clearTimeout(DA_OGR_SURE.tam); if (kapan < 20000) DA_OGR_SURE.tam = setTimeout(daOgrSureBak, kapan + 50);
  var son = dersle && kalan <= 60000;
  /* Canlı ders ekranı kaplarken uyarı görünmez; ders bitince çıkar */
  if (kalan <= 5 * 60000 && uyari !== bitis + 's' && (son || uyari !== String(bitis)) && !document.getElementById('da-canli')) daOgrSureUyar(bas, bitis, dersle ? ders : 0);
  else daOgrSureKapat();
}
function daOgrSureKapat() {
  var d = document.getElementById('ogr-sure-uyari');
  if (d && !d.dataset.bitti) d.remove();
}
function daOgrSureUyar(bas, bitis, ders) {
  if (!document.body) return;
  var dk = Math.max(1, Math.ceil((bitis - Date.now()) / 60000)) + ' dakika';
  var d = document.getElementById('ogr-sure-uyari');
  if (d && !d.dataset.bitti) { var b = d.querySelector('[data-kalan]'); if (b && b.textContent !== dk) b.textContent = dk; return; }
  if (d) d.remove();
  d = document.createElement('div');
  d.id = 'ogr-sure-uyari'; d.className = 'ogr-sure-uyari'; d.setAttribute('role', 'alert');
  d.innerHTML = '<span>⏰ ' + (!ders ? 'Oturumun' : ders > Date.now() ? 'Ders bitiyor. Oturumun' : 'Ders bitti. Oturumun') + ' <b data-kalan>' + dk + '</b> sonra kapanacak. <span data-not>Çalışmanı şimdi ' + (ders ? '' : 'portfolyona ') + 'kaydet.</span></span>' +
    '<span class="osu-dug"><button type="button" data-kapat>Tamam</button></span>';
  var not = d.querySelector('[data-not]'), dug = d.querySelector('.osu-dug');
  function kapatBagla() {
    dug.querySelector('[data-kapat]').onclick = function () {
      try { localStorage.setItem('da_ogr_uyari', bitis + (ders && bitis - Date.now() <= 60000 ? 's' : '')); } catch (e) {}
      d.remove();
    };
  }
  kapatBagla();
  document.body.appendChild(d);
  var tok = ''; try { tok = localStorage.getItem('da_ogr_token') || ''; } catch (e) {}
  if (!daAcik() || !tok || ders) return;
  function cagir(ad, arg) {
    return daSupa().then(function (sb) { return sb.rpc(ad, arg); }).then(function (r) { if (r.error) throw r.error; return r.data; });
  }
  /* Bu arada çıkılmış ya da başka hesapla girilmişse gelen cevap yazılmaz */
  function ayniGiris() { try { return localStorage.getItem('da_ogr_token') === tok; } catch (e) { return false; } }
  function bitisYaz(sn) {
    try { localStorage.setItem('da_ogr_bitis', bas + '|' + (Date.now() + sn * 1000)); } catch (e) {}
  }
  function secenekCiz(r) {
    var s = (r && r.secenekler) || [];
    if (!s.length) {
      not.textContent = 'En uzun süreye (' + (+r.azami_dk) + ' dakika) ulaştın. Çalışmanı kaydet, kapanınca yeniden giriş yapabilirsin.';
      return;
    }
    not.textContent = 'Ne kadar uzatmak istersin?';
    dug.innerHTML = s.map(function (x) { return '<button type="button" data-uzat="' + (+x) + '">' + (+x) + ' dakika</button>'; }).join('') +
      '<button type="button" class="osu-hayir" data-kapat>Şimdi değil</button>';
    kapatBagla();
    dug.querySelectorAll('[data-uzat]').forEach(function (b) { b.onclick = function () { uzat(+b.dataset.uzat); }; });
  }
  function uzat(n) {
    dug.querySelectorAll('button').forEach(function (b) { b.disabled = true; });
    not.textContent = 'Uzatılıyor…';
    cagir('ogr_sure_uzat', { p_token: tok, p_dk: n }).then(function (r) {
      if (!ayniGiris()) { d.remove(); return; }
      bitisYaz(r.kalan_sn);
      d.dataset.bitti = '1'; d.classList.add('oldu');
      d.innerHTML = '<span>✓ Oturumun <b>' + n + ' dakika</b> uzadı. ' + Math.round(r.kalan_sn / 60) + ' dakika sonra kapanacak.</span>';
      setTimeout(function () { d.remove(); }, 6000);
    }).catch(function () {
      dug.querySelectorAll('button').forEach(function (b) { b.disabled = false; });
      not.textContent = 'Uzatılamadı. İnternetini kontrol edip yeniden dene.';
    });
  }
  cagir('ogr_sure_durum', { p_token: tok }).then(function (r) {
    if (!r || !d.isConnected || !ayniGiris()) return;
    /* Oturum başka sekmede uzatılmışsa buradaki süre de düzelir ve uyarı kapanır */
    if (r.kalan_sn > 5 * 60 + 30) { bitisYaz(r.kalan_sn); d.remove(); return; }
    if (typeof r.ders_sn === 'number' && r.kalan_sn > r.ders_sn - 10) { bitisYaz(r.kalan_sn); daOgrSureYaz(r); d.remove(); daOgrSureBak(); return; }
    secenekCiz(r);
  }).catch(function () {});
}
/* Kapatmadan önce sunucuya sorulur: bilgisayarın saati ileri kaymış ya da öğretmen dersi uzatmış olabilir */
function daOgrSureDoldu(ders) {
  var tok = '', bitti = false; try { tok = localStorage.getItem('da_ogr_token') || ''; } catch (e) {}
  if (DA_OGR_SURE.soru) return;
  if (!daAcik() || !tok) { daOgrSureKapan(ders); return; }
  DA_OGR_SURE.soru = true;
  function son(r) {
    if (bitti) return; bitti = true; DA_OGR_SURE.soru = false;
    var simdi = ''; try { simdi = localStorage.getItem('da_ogr_token') || ''; } catch (e) {}
    if (simdi && simdi !== tok) return;
    if (r && !r.error && r.data && r.data.kalan_sn > 3) {
      try { localStorage.setItem('da_ogr_bitis', localStorage.getItem('da_ogr_bas') + '|' + (Date.now() + r.data.kalan_sn * 1000)); } catch (e) {}
      daOgrSureYaz(r.data); daOgrSureBak(); return;
    }
    daOgrSureKapan(ders);
  }
  setTimeout(son, 4000);
  daSupa().then(function (sb) { return sb.rpc('ogr_sure_durum', { p_token: tok }); }).then(son, function () { son(); });
}
function daOgrSureKapan(ders) {
  var tok = '';
  try {
    tok = localStorage.getItem('da_ogr_token') || '';
    if (ders) localStorage.setItem('da_ogr_ders_bitti', String(Date.now())); // öteki sekmelerde de perde açılsın
    ['da_ogr_token', 'da_ogr_ozet', 'da_ogr_bas', 'da_ogr_bitis', 'da_ogr_uyari'].forEach(function (k) { localStorage.removeItem(k); });
  } catch (e) {}
  if (DA_OGR_SURE.zaman) { clearInterval(DA_OGR_SURE.zaman); DA_OGR_SURE.zaman = null; }
  if (ders) {
    daDersBittiPerde();
    if (daAcik() && tok) daSupa().then(function (sb) { return sb.rpc('ogr_cikis', { p_token: tok }); }).catch(function () {});
    return;
  }
  var ek = document.documentElement.dataset.giris ? daGeriEk().replace('?', '&') : ''; // ders sayfasındaysa girişten sonra oraya döner (6.69)
  var git = function () { location.href = daKok() + 'portfolyo.html?sure=1' + ek; };
  if (!daAcik() || !tok) { git(); return; }
  var bitti = false, son = function () { if (!bitti) { bitti = true; git(); } };
  setTimeout(son, 3000);
  daSupa().then(function (sb) { return sb.rpc('ogr_cikis', { p_token: tok }); }).then(son, son);
}
/* Ders bitti: çalışma örtülür, zil susmasın diye sayfa hemen değişmez; 15 saniye sonra ya da düğmeyle giriş sayfası açılır */
function daDersBittiPerde() {
  if (!document.body || window.self !== window.top || document.getElementById('da-ders-bitti')) return;
  daOgrSureKapat();
  if (document.fullscreenElement) document.exitFullscreen().catch(function () {});
  if (document.pointerLockElement) document.exitPointerLock();
  Array.prototype.forEach.call(document.body.children, function (x) { if (!/^(SCRIPT|STYLE|LINK)$/.test(x.tagName)) x.inert = true; });
  var d = document.createElement('div'); d.id = 'da-ders-bitti'; d.className = 'ders-bitti';
  d.setAttribute('role', 'alertdialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', 'Ders bitti');
  d.innerHTML = '<div><b>Ders bitti</b><p>Oturumun kapandı. Devam etmek istersen yeniden giriş yapabilirsin.</p><button type="button" class="btn primary">Giriş sayfasına git</button></div>';
  function git() { // dönüş adresi (6.69) verilmez: aynı bilgisayara sıradaki sınıfın öğrencisi girebilir
    window.addEventListener('beforeunload', function (e) { e.stopImmediatePropagation(); }, true); // "Siteden ayrılsın mı?" sorusu çıkmasın, oturum zaten kapandı
    location.href = daKok() + 'portfolyo.html?bitti=1';
  }
  document.body.appendChild(d); d.querySelector('button').onclick = git; d.querySelector('button').focus();
  setTimeout(git, 15000);
}
function daOgrSureKur() {
  daOgrSureBak();
  if (DA_OGR_SURE.zaman) return;
  DA_OGR_SURE.zaman = setInterval(daOgrSureBak, 15000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { daOgrSureBak(); daOgrNabiz(); } });
  /* Başka sekmede uzatıldı ya da kapatıldıysa buradaki uyarı da kapansın */
  window.addEventListener('storage', function (e) { if (e.key === 'da_ogr_bitis' || e.key === 'da_ogr_uyari') daOgrSureBak(); else if (e.key === 'da_ogr_ders_bitti' && e.newValue && DA_OGR_SURE.vardi && !DA.ben && !daGorunumAktif()) daDersBittiPerde(); });
  daOgrNabiz();
  daSaat(daOgrNabiz);
}
/* Çevrimiçi (29): öğrenci sitede bir sayfa açıkken yaklaşık dakikada bir "buradayım" der (ogr_nabiz).
   3 dakika ses gelmezse ya da çıkış yapınca çevrimdışı sayılır. Öğretmen kendi şubesini, zümre başkanı
   zümresini, öğrenci yalnız kendi sınıfındaki arkadaşlarını çevrimiçi görür. Sekme arkadayken gönderilmez. */
var DA_NABIZ_SON = 0;
function daOgrNabiz() {
  if (document.hidden || daGorunumAktif() || !daAcik()) return;
  var tok = ''; try { tok = localStorage.getItem('da_ogr_token') || ''; } catch (e) { return; }
  if (!tok || Date.now() - DA_NABIZ_SON < 45000) return;
  DA_NABIZ_SON = Date.now();
  daSupa().then(function (sb) { return sb.rpc('ogr_nabiz', { p_token: tok }); }).then(function (r) {
    /* 47: öğretmen oturumu kapattıysa öğrenci çıkarılır */
    var simdi = ''; try { simdi = localStorage.getItem('da_ogr_token') || ''; } catch (e) {}
    if (r && !r.error && r.data && simdi === tok) { daSatrancCagri(r.data.satranc); if (r.data.ok) { daOgrSureYaz(r.data); daOgrSureBak(); } }
    if (!r || r.error || !r.data || r.data.ok !== false || simdi !== tok) return;
    if (r.data.ders) { daOgrSureKapan(true); return; }
    try { ['da_ogr_token', 'da_ogr_ozet', 'da_ogr_bas', 'da_ogr_bitis', 'da_ogr_uyari'].forEach(function (k) { localStorage.removeItem(k); }); } catch (e) {}
    location.href = daKok() + 'portfolyo.html?kapandi=1';
  }, function () {});
}

/* Girişte bilişim soruları (93, 6.86): öğrenci girince cevaplamadığı sorular pencerede sorulur (js/tanima.js), her girişte bir kez.
   localStorage 'da_tanima' = sorulmuş girişin damgası; çıkıp yeniden girince değişir. 93 canlı değilse ya da modül kapalıysa hiçbir şey çıkmaz.
   Tahtada ve öğretmen görünümünde sorulmaz. portfolyo.html'de girişten hemen sonra js/ogrenci.js de çağırır. */
function daTanimaDosya() {
  var sc = document.querySelector('script[src*="js/site.js"]'), kaynak = sc ? sc.src : daKok() + 'js/site.js';
  return new Promise(function (ok, no) {
    if (window.daTanima) return ok(window.daTanima);
    var el = document.createElement('script'); el.src = kaynak.replace('js/site.js', 'js/tanima.js');
    el.onload = function () { ok(window.daTanima); }; el.onerror = function () { el.remove(); no(new Error('Sorular yüklenemedi')); }; document.head.appendChild(el);
  });
}
function daTanimaSor() {
  if (!daAcik() || daIzle() || daGorunumAktif() || daTahtaKodu() || daPersonelGibi()) return;
  var tok = '', damga; try { tok = localStorage.getItem('da_ogr_token') || ''; damga = tok.slice(-12); if (!tok || localStorage.getItem('da_tanima') === damga || sessionStorage.getItem('da_tanima_yok')) return; } catch (e) { return; }
  function sordu() { try { localStorage.setItem('da_tanima', damga); } catch (e) {} }
  daSupa().then(function (sb) {
    return daModuller(sb).then(function (M) {
      if (!M.length) return;
      if (!M.some(function (m) { return m.kod === 'ogrenci_tanima' && m.aktif !== false; })) { try { sessionStorage.setItem('da_tanima_yok', '1'); } catch (e) {} return; }
      return Promise.all([sb.rpc('ogr_tanima', { p_token: tok }), daTanimaDosya()]).then(function (a) {
        var simdi = ''; try { simdi = localStorage.getItem('da_ogr_token') || ''; } catch (e) {}
        if (a[0].error || !a[0].data || simdi !== tok || DA.ben) return;
        if (!a[1].kalan(a[0].data).length) { sordu(); return; }
        a[1].pencere(sb, tok, a[0].data, function (b) { sordu(); document.dispatchEvent(new CustomEvent('datanima', { detail: b })); });
      });
    });
  }).catch(function () {});
}

/* Satranç çağrısı (49): arkadaşı çağırınca öğrenci hangi sayfadaysa sağ altta haber çıkar (nabızla, en geç 1 dakikada) */
function daSatrancCagri(ad) {
  var e = document.getElementById('da-stcagri');
  if (!ad || /(^|\/)satranc\.html$/.test(location.pathname)) { if (e) e.remove(); return; }
  if (e || DA_NABIZ_CAGRI === ad) return;
  e = document.createElement('div'); e.id = 'da-stcagri'; e.className = 'st-haber'; e.setAttribute('role', 'status');
  e.innerHTML = '<b>' + daHx(ad) + ' seni satranca çağırıyor</b><div><a class="btn primary" href="' + daKok() + 'satranc.html">Satranca git</a> <button type="button" class="btn">Kapat</button></div>';
  e.querySelector('button').onclick = function () { DA_NABIZ_CAGRI = ad; e.remove(); };
  document.body.appendChild(e);
}
var DA_NABIZ_CAGRI = '';

/* ---------- Ders sayfasının kapısı (6.0, 6.69) ----------
   Girişsiz kişi: içerik gizlenir, giriş düğmeleri çıkar; giriş yapınca aynı sayfaya döner. Hesabı onaylanmamış personele de kapalıdır.
   Öğretmende: ders verdiği kurum türünün dersi değilse aynı biçimde kapatılır (6.38).
   Öğrenci girişliyken (personel değil) başka bir dersin oturum, tahta ya da adım sayfası açılırsa
   içerik kapatılır: "Bu ders senin dersin değil". Ders adı dosya adından okunur
   ((ogrenci-|tahta-|atolye-|ek-)?<ders>(-N)?.html, ders DA_DERS_KURUM'da olmalı) ya da DA_DERS_ARAC'tan. Ders listesi sayfaları
   (#ana-kapi) daMufredatKapisi ile ayrıca düzenlenir. Site durağandır: bu yalnız göstermeyi düzenler. */
/* Tek bir dersin yardımcı sayfaları (adından dersi anlaşılmayanlar) */
var DA_DERS_ARAC = { 'hikaye-makinesi': 'dijital', 'dogru-mu': 'dijital', 'cizimi-tahmin': 'dijital', 'yz-avi': 'dijital',
  'komut-ustasi': 'dijital', 'makineye-ogret': 'dijital', 'oneri-makinesi': 'dijital', 'resim-makinesi': 'dijital', 'mbot-rehber': 'mbot' };
/* Girişten sonra dönülecek adres: yalnız bu sitenin sayfası olabilir. Adrese eklenmiş yabancı ek (?fbclid=...) atılır. */
function daGeriTemiz(s) { return /^[a-z0-9\-]+\.html(\?[a-z0-9=&\-]*)?(#[a-z0-9\-]*)?$/i.test(s || '') ? s : ''; }
function daGeriEk() {
  var d = location.pathname.split('/').pop() || 'index.html';
  return '?geri=' + encodeURIComponent(daGeriTemiz(d + location.search + location.hash) || daGeriTemiz(d + location.hash) || d);
}
/* Bu tarayıcıda açık bir giriş var mı? Süresi biten giriş silinir; internet kesilince silinmez, ders sürerken sayfa kapanmaz.
   Aynı soruyu sayfanın başındaki kısa betik de sorar (build.py GIRIS_BETIK), içerik bir an bile görünmesin diye. */
function daGirisIzi() {
  try { for (var i = 0; i < localStorage.length; i++) if (/^(da_ogr_token|sb-.*-auth-token)$/.test(localStorage.key(i))) return true; } catch (e) {}
  return false;
}
function daDersKilidi() {
  if (document.getElementById('ana-kapi')) return;
  var dosya = location.pathname.split('/').pop() || '';
  var m = dosya.match(/^(?:ogrenci-|tahta-|atolye-|ek-)?([a-z]+)(?:-\d+)?\.html$/);
  var km = window.DA_DERS_KURUM || {}, ders = DA_DERS_ARAC[dosya.replace(/\.html$/, '')] || (m && m[1]);
  if (!ders || !(Object.prototype.hasOwnProperty.call(km, ders) || (daOzelDers(ders) && /^ek-/.test(dosya)))) return;
  var ogtKapali = false;
  function benimDersim() {
    if (daGorunumAktif()) return true;
    if (ogtKapali) return false;
    var o = null; try { o = localStorage.getItem('da_ogr_token') ? JSON.parse(localStorage.getItem('da_ogr_ozet') || 'null') : null; } catch (e) {}
    return !o || !o.ders || o.ders === ders || daOrtakDers(ders) || daPersonelGibi();
  }
  function kapali() {
    if (!daAcik()) return ''; // yerel sınıf (6.51): hesap yoktur, dersler açıktır
    if (!daGirisIzi()) return 'giris';
    var ogr = ''; try { ogr = localStorage.getItem('da_ogr_token'); } catch (e) {}
    return !ogr && DA.ben && DA.profil && DA.profil.durum !== 'aktif' ? 'onay' : '';
  }
  function uygula() {
    var k = document.getElementById('ders-kilit'), neden = kapali();
    document.documentElement.classList.toggle('giris-bekle', !!neden);
    if (!neden && benimDersim()) { if (k) k.remove(); document.body.classList.remove('ders-kilitli'); return; }
    if (k && k.dataset.neden === neden) return;
    if (k) k.remove();
    k = document.createElement('div'); k.id = 'ders-kilit'; k.className = 'ders-kilit'; k.dataset.neden = neden;
    k.innerHTML = neden === 'giris' ? '<div class="pkart"><h2>Bu ders sayfası girişle açılır</h2>' +
      '<p class="note">Öğrenciysen sınıf kodun ve PIN\'inle, öğretmensen e-postanla giriş yap. Girince bu sayfaya dönersin.</p>' +
      '<p><a class="btn primary" href="' + daKok() + 'portfolyo.html' + daGeriEk() + '">Öğrenci girişi</a> <a class="btn" href="' + daKok() + 'giris.html' + daGeriEk() + '">Öğretmen girişi</a></p>' +
      '<p><a href="' + daKok() + 'index.html">Ana sayfa</a></p></div>'
      : neden ? '<div class="pkart"><h2>Hesabın henüz onaylanmadı</h2><p class="note">Zümre başkanın onaylayınca ders sayfaları açılır.</p>' +
      '<p><a class="btn primary" href="' + daKok() + 'panel.html">Panel</a> <a class="btn" href="' + daKok() + 'index.html">Ana sayfa</a></p></div>'
      : ogtKapali ? '<div class="pkart"><h2>Bu ders senin kurumunun dersi değil</h2><p class="note">' + daHx(daDersKapaliYazi(ders)) + '</p>' +
      '<p><a class="btn primary" href="' + daKok() + 'index.html">Ana sayfa</a> <a class="btn" href="' + daKok() + 'panel.html">Panel</a></p></div>'
      : '<div class="pkart"><h2>Bu ders senin dersin değil</h2>' +
      '<p class="note">Kendi dersini ana sayfada ya da portfolyonda bulabilirsin.</p>' +
      '<p><a class="btn primary" href="' + daKok() + 'index.html">Ana sayfa</a> <a class="btn" href="' + daKok() + 'portfolyo.html">Portfolyom</a></p></div>';
    document.body.appendChild(k); document.body.classList.add('ders-kilitli');
  }
  uygula();
  document.addEventListener('dahazir', function () {
    uygula();
    if (DA.ben && !daGorunumAktif()) daKurumGetir(DA.profil).then(function (K) { ogtKapali = !daDersAcik(K, ders); uygula(); });
  });
}

/* Üst çubukta geri / ileri (tarayıcı geçmişi). Geçmiş yoksa geri ana sayfaya gider. */
function daGezinKur() {
  document.querySelectorAll('.tgez').forEach(function (b) {
    if (b.dataset.kurulu) return; b.dataset.kurulu = '1';
    b.addEventListener('click', function () {
      if (b.dataset.gez === '-1') {
        if (history.length > 1 && document.referrer) history.back(); else location.href = daKok() + 'index.html';
      } else history.forward();
    });
  });
}

/* ---------- Canlı ders (60, js/canli.js, docs/MIMARI.md 6.47) ----------
   Öğrencinin ekranındaki sunum aynı tahta sayfasıdır, iframe içinde izle=1 ile açılır: orada süre, nabız ve ders dinleme çalışmaz. */
function daIzle() { try { return window.self !== window.top && /[?&]izle=1(&|$)/.test(location.search); } catch (e) { return false; } }
/* Sayfa başka bir sayfanın penceresinde mi açıldı (js/konu-is.js daIsPencere, 6.83)? Menü, üst çubuk ve altbilgi gizlenir. */
function daGomme() { try { return window.self !== window.top && /[?&]pencere=1(&|$)/.test(location.search); } catch (e) { return false; } }
/* Bu sayfa hangi konunun tahtası? ('robotik-1' ya da '') */
function daTahtaKodu() {
  var m = location.pathname.match(/\/tahta-([a-z]+-\d+)\.html$/), u = new URLSearchParams(location.search);
  return m ? m[1] : /\/ders\.html$/.test(location.pathname) && u.get('tahta') === '1' ? u.get('k') || '' : '';
}
var DA_CANLI = '';
function daCanliDosya() {
  /* ?v= eki site.js'ten alınır; build.py bu eki canli dosyalarından da hesaplar */
  var sc = document.querySelector('script[src*="js/site.js"]'), kaynak = sc ? sc.src : daKok() + 'js/site.js';
  if (!document.getElementById('cnl-css')) { var st = document.createElement('link'); st.id = 'cnl-css'; st.rel = 'stylesheet'; st.href = kaynak.replace('js/site.js', 'css/canli.css'); document.head.appendChild(st); }
  return new Promise(function (ok, no) {
    if (window.daCanli) return ok(window.daCanli);
    var el = document.createElement('script'); el.src = kaynak.replace('js/site.js', 'js/canli.js');
    el.onload = function () { ok(window.daCanli); }; el.onerror = function () { el.remove(); no(new Error('Canlı ders yüklenemedi')); }; document.head.appendChild(el);
  });
}
function daCanliYukle() {
  if (DA_CANLI || !(daAcik() || daYerel()) || daIzle() || daGorunumAktif()) return;
  var ogr = '', ders = ''; try { ogr = localStorage.getItem('da_ogr_token') || ''; ders = localStorage.getItem('da_canli_ogt') || ''; } catch (e) { return; }
  var kod = daTahtaKodu(), kim = daYerel() ? (daYerel().rol === 'ogrenci' ? 'ogrenci' : kod || ders ? 'ogretmen' : '') : ogr ? 'ogrenci' : daTahtaAracGorur() && (kod || ders) ? 'ogretmen' : '';
  if (!kim) return;
  DA_CANLI = kim;
  daCanliDosya().then(function (c) { c[kim](kod); }, function () { DA_CANLI = ''; });
}

/* ---------- Dosya deposu (79, docs/MIMARI.md 6.73) ----------
   Kurye adresi doluysa panelden yüklenen dosyalar Google Drive'da durur; boşsa Supabase deposunda. İş js/dosya.js'tedir. */
function daKurye() { return ((window.DA_AYAR && DA_AYAR.kurye) || '').replace(/\/$/, ''); }
/* Dosya başına sınır (MB). Kurye açıkken 79'daki dosya_siniri ile aynı; kapalıyken Supabase'in ücretsiz sınırı. */
function daDosyaMB(kova) { return daKurye() ? { sunumlar: 200, mufredat: 500, tanitim: 200 }[kova] : 50; }
/* Herkese açık dosya (tanıtım sayfası, altbilgi logosu) */
function daAcikDosya(kova, ad) {
  if (!ad || !window.DA_AYAR) return '';
  return (daKurye() ? daKurye() + '/a/' : DA_AYAR.url.replace(/\/$/, '') + '/storage/v1/object/public/') + kova + '/' + encodeURIComponent(ad);
}
/* Öğrenci dosyasını veren işlev (80). Dosya Drive'a taşındıysa içeriği kuryeden getirir; yanıtın biçimi değişmez. */
function daGizliRpc(sb, ad, p) {
  return Promise.resolve(sb.rpc(ad, p)).then(function (r) {
    var d = r.data;
    if (r.error || !d || !d.kurye || d.icerik_b64 || d.b64) return r;
    return daDosya().then(function (x) { return x.gizli(sb, ad, p); }).then(function (t) {
      d['b64' in d ? 'b64' : 'icerik_b64'] = t; return r;
    }, function (e) { return { data: null, error: e }; });
  });
}
function daDosya() {
  if (!DA._dosya) DA._dosya = new Promise(function (ok, no) {
    /* ?v= eki site.js'ten alınır; build.py bu eki js/dosya.js'ten de hesaplar */
    var sc = document.querySelector('script[src*="js/site.js"]'), el = document.createElement('script');
    el.src = (sc ? sc.src : daKok() + 'js/site.js').replace('js/site.js', 'js/dosya.js');
    el.onload = function () { ok(window.daDosyaIs); };
    el.onerror = function () { DA._dosya = null; el.remove(); no(new Error('Sayfanın dosya bölümü yüklenemedi. Sayfayı yenile.')); };
    document.head.appendChild(el);
  });
  return DA._dosya;
}

/* ---------- Ders ve teneffüs zili (71, docs/MIMARI.md 6.65) ----------
   js/ders-zili.js yalnız gerekene yüklenir: girişli öğretmen, girişli öğrenci ve oturum süresi yeni dolmuş öğrencinin bilgisayarı.
   Sayfa içindeki çerçevelerde çalışmaz, yoksa zil iki kez çalar. */
function daDersZiliDosya() {
  if (!DA._dz) DA._dz = new Promise(function (ok, no) {
    /* ?v= eki site.js'ten alınır; build.py bu eki zil dosyalarından da hesaplar */
    var sc = document.querySelector('script[src*="js/site.js"]'), kaynak = sc ? sc.src : daKok() + 'js/site.js';
    var st = document.createElement('link'); st.rel = 'stylesheet'; st.href = kaynak.replace('js/site.js', 'css/ders-zili.css'); document.head.appendChild(st);
    var el = document.createElement('script'); el.src = kaynak.replace('js/site.js', 'js/ders-zili.js');
    el.onload = function () { window.daDersZili.basla(); ok(window.daDersZili); };
    el.onerror = function () { DA._dz = null; el.remove(); st.remove(); no(new Error('Zil yüklenemedi')); };
    document.head.appendChild(el);
  });
  return DA._dz;
}
function daDersZiliYukle() {
  if (DA._dz || !daAcik() || window.self !== window.top || daGorunumAktif()) return;
  var ogr = '', son = ''; try { ogr = localStorage.getItem('da_ogr_token') || ''; son = localStorage.getItem('da_dzil') || ''; } catch (e) { return; }
  if (ogr || DA.hazir && (DA.ben ? daHerhangi(DA.gercek, ['sinif_yonet', 'ders_sec']) : /^\{"kim":"o/.test(son))) daDersZiliDosya().catch(function () {});
}

function initTeacherBar() {
  if (daIzle()) { document.body.classList.add('izle'); daCanliDosya().catch(function () {}); }
  else { daOgrSureKur(); if (!daGomme()) setTimeout(daTanimaSor, 600); }
  daTemaKur();
  if (daGomme()) {
    document.body.classList.add('gomme');
    /* Pencerenin içinden geçilen site sayfası da menüsüz açılsın (6.94) */
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a[href]'); if (!a || a.target || a.hasAttribute('download') || a.origin !== location.origin || !/\.html$/.test(a.pathname) || a.pathname === location.pathname && a.hash) return;
      if (!/[?&]pencere=1(&|$)/.test(a.search)) a.search += (a.search ? '&' : '?') + 'pencere=1';
    }, true);
  }
  else { daCanliYukle(); daDersZiliYukle(); }
  daDersKilidi();
  daYanCiz();
  var btn = document.getElementById('tbtn');
  paintTeacher();
  paintStudentBar();
  daGorunumSerit();
  if (btn) btn.onclick = function () {
    if (!daAcik()) { location.href = daKok() + 'giris.html'; return; }
    if (!DA.ben) { location.href = daKok() + 'giris.html?geri=' + encodeURIComponent(location.pathname.split('/').pop() + location.search); return; }
    location.href = daKok() + 'panel.html';
  };
  daGezinKur();
  if (!daAcik()) return;
  daBen().then(function (r) {
    DA.ben = r.ben; DA.gercek = r.profil; DA.profil = daRolProfil(r.profil); DA.hazir = true;
    if (!DA.ben) daGorunumBitir();
    DA.t = daOgretmenMi() && !daGorunumAktif();
    try { if (DA.ben) localStorage.setItem('da_yan_ogt', '1'); else { localStorage.removeItem('da_yan_ogt'); localStorage.removeItem('da_yan_ders'); } localStorage.removeItem('da_yan_sube'); /* menüdeki şube listesi kalktı (6.72) */ } catch (e) {}
    daYanCiz(); daYanSayGetir(); daZilZamanla(); daRollerGetir(); daKurumBaslat();
    paintTeacher(); paintStudentBar(); daGorunumSerit();
    document.dispatchEvent(new CustomEvent('dahazir'));
    if (!daGomme()) { daCanliYukle(); daDersZiliYukle(); }
  }, function () { DA.hazir = true; daGorunumBitir(); daYanCiz(); paintTeacher(); paintStudentBar(); daGorunumSerit(); });
}

/* ---------- Öğretmenin kurumu (50, docs/MIMARI.md 6.35) ----------
   Öğretmen ekranında tek kurum seçici sol menünün başındadır; Panel, Derslerim, Müfredat, Sınıflarım, Ödev, Raporlar ve
   şube seçtiren her yer (canlı ders, kura, oyun verme, PolatCraft, çalışma kâğıtları, yarışma) seçili kuruma uyar. Öğrenci talepleri (6.54) de seçili kuruma uyar; mesajlar ve öbür bildirimler hep bütün kurumlardan gelir. Kurumları öğretmen kendi işaretler, zümre
   başkanı onaylar (kurumlarimi_sec). Seçim yalnız ekranı süzer; asıl izinler veritabanındadır.
   localStorage 'da_kurum_ogt' = {kisi, id, gun}: elle seçilen kurum o gün geçerlidir ('' = bütün kurumlar). Yeni günde önce
   o gün dersi olan kurum, yoksa son seçilen açılır. 50 canlı değilse seçici çıkmaz, sayfalar eskisi gibi çalışır. */
var DA_KURUM = { hazir: null, k: null };
function daKurumRolu(p) {
  if (!p || p._oniz || p.durum !== 'aktif' || !daHerhangi(p, ['sinif_yonet', 'ders_sec'])) return false;
  return p._rol ? p._rol === 'ogretmen' : !daHerhangi(p, ['zumre_gor', 'tum_gor', 'kurum_gor', 'kurum_yonet', 'yetki_yonet']);
}
function daKurumGun() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
function daKurumYaz(kisi, id) {
  try { localStorage.setItem('da_kurum_ogt', JSON.stringify({ kisi: kisi, id: id, gun: daKurumGun() })); } catch (e) {}
  if (DA_KURUM.k) { DA_KURUM.k.id = id; daYanSayGetir(); } // talep sayısı yeni kuruma göre
}
/* {hepsi: veritabanındaki kurum listesi, liste: öğretmenin kurumları, id: seçili kurum ya da '', cok: birden çok mu, ogt: öğretmen ekranı (ders süzülür)} */
function daKurumHesapla(hepsi, kisi) {
  var l = (hepsi || []).filter(function (k) { return k.uye || k.sube > 0; }), son = null, id = '';
  if (l.length > 1) {
    try { son = JSON.parse(localStorage.getItem('da_kurum_ogt') || 'null'); } catch (e) {}
    if (!son || son.kisi !== kisi || (son.id && !l.some(function (k) { return k.id === son.id; }))) son = null;
    if (son && son.gun === daKurumGun()) id = son.id;
    else {
      var g = new Date().getDay() || 7, bugun = l.filter(function (k) { return (k.gunler || []).indexOf(g) >= 0; });
      var ayni = son && bugun.find(function (k) { return k.id === son.id; });
      id = ayni ? ayni.id : bugun[0] ? bugun[0].id : son ? son.id : '';
    }
  }
  return { hepsi: hepsi || [], liste: l, id: id, cok: l.length > 1, ogt: true };
}
/* Sayfalar şube listesini çizmeden önce bunu bekler. Öğretmen ekranı değilse id hep boştur (süzme yok). */
function daKurumGetir(p) {
  if (!daKurumRolu(p)) return Promise.resolve({ hepsi: [], liste: [], id: '', cok: false });
  if (!DA_KURUM.hazir) DA_KURUM.hazir = daSupa().then(function (sb) {
    return Promise.all([sb.rpc('kurumlarim'), sb.from('dersler').select('kod, kurum_turu').then(function (x) { return x; }, function (e) { return { error: e }; })]);
  }).then(function (a) {
    var r = a[0];
    if (!a[1].error && a[1].data) { DA_DERS_TUR = {}; a[1].data.forEach(function (d) { DA_DERS_TUR[d.kod] = d.kurum_turu || ''; }); }
    if (r.error) return { hepsi: [], liste: [], id: '', cok: false, yok: true };
    return (DA_KURUM.k = daKurumHesapla(r.data, p.id));
  }, function () { return { hepsi: [], liste: [], id: '', cok: false, yok: true }; });
  return DA_KURUM.hazir;
}
/* Şubeleri seçili kuruma indirir. Şube seçtiren her yer bundan geçer (6.35). Sunucu işlevinden gelen satırda kurum_id yoksa
   kurumun adından bulunur (kurum adı tektir). istek: adresteki şube (bildirimden, takvimden gelen bağlantı) başka kurumdaysa seçim o kuruma geçer. */
function daKurumSuz(K, p, subeler, istek) {
  if (!K.id) return subeler;
  subeler.forEach(function (x) { if (x.kurum_id === undefined && x.kurum) x.kurum_id = (K.liste.find(function (k) { return k.ad === x.kurum; }) || {}).id || null; });
  var s = istek && subeler.find(function (x) { return x.id === istek; });
  if (s && s.kurum_id && s.kurum_id !== K.id) { daKurumYaz(p.id, s.kurum_id); K.id = s.kurum_id; daYanCiz(); daKurumSerit(); }
  return subeler.filter(function (x) { return x.kurum_id === K.id; });
}
/* Liste seçili kurum yüzünden boşsa ekrana yazılan düz metin; kurum seçili değilse '' */
function daKurumBosYazi(K) { return K && K.id ? daKurumAd(K) + ' kurumunda şuben yok. Başka kurumunu sol menüden seçebilirsin.' : ''; }
/* Onay bekleyen kurumların adları (öğretmene "seç" yerine "bekliyor" denir) */
function daKurumBekleyen(K) { return ((K || {}).hepsi || []).filter(function (k) { return k.istek === 'beklemede'; }).map(function (k) { return k.ad; }).join(', '); }
function daKurumAd(K) { var k = K && K.liste.find(function (x) { return x.id === K.id; }); return k ? k.ad : ''; }
/* Seçim değişince sayfa yeni kurumla baştan açılır; eski kurumun şube/öğrenci adresi bırakılmaz. */
function daKurumDegis(id) {
  daKurumYaz(DA.profil.id, id);
  var u = new URL(location.href);
  ['sube', 'kurum', 'ogr'].forEach(function (x) { u.searchParams.delete(x); });
  if (u.href === location.href) location.reload();
  else { location.replace(u.href); }
}
function daKurumYanHtml() {
  var K = DA_KURUM.k; if (!K || !daKurumRolu(DA.profil)) return '';
  var bek = K.hepsi.filter(function (k) { return k.istek === 'beklemede'; }).length;
  return '<div class="yan-kurum">' + (K.cok ? '<label for="yan-kurum">Kurumum</label><select id="yan-kurum"><option value="">Tüm kurumlarım</option>' + K.liste.map(function (k) {
      return '<option value="' + daHx(k.id) + '"' + (k.id === K.id ? ' selected' : '') + '>' + daHx(k.ad) + '</option>'; }).join('') + '</select>'
    : '<span class="yan-kurum-b">Kurumum</span><b>' + (K.liste[0] ? daHx(K.liste[0].ad) : 'Henüz yok') + '</b>') +
    (bek ? '<small>' + bek + ' kurum onay bekliyor</small>' : '') +
    '<button type="button" data-kurum-sor="1">' + (K.liste.length || bek ? 'Kurumlarımı düzenle' : 'Kurumumu seç') + '</button></div>';
}
/* Menü kapalıyken de hangi kurumda olduğu görünsün: kuruma uyan sayfalarda üst çubuğun altında ince satır */
function daKurumSerit() {
  var K = DA_KURUM.k, e = document.getElementById('da-kurum-serit'), top = document.querySelector('header.top');
  var var1 = K && K.cok && top && daKurumRolu(DA.profil) && !daTahtaKodu() && /^(panel|sinif|odevler|dersplan|rapor|mufredat|talepler|oyunlar|polatcraft|ders|yarismalar|takimlar|yarisma-takvimi|uygunluk|index)?(\.html)?$/.test(location.pathname.split('/').pop());
  if (!var1) { if (e) e.parentNode.removeChild(e); return; }
  if (!e) { e = document.createElement('div'); e.id = 'da-kurum-serit'; e.className = 'kurum-serit'; top.parentNode.insertBefore(e, top.nextSibling); }
  e.innerHTML = '<span>Kurum: <b>' + daHx(daKurumAd(K) || 'Tüm kurumlarım') + '</b></span> <button type="button" data-kurum-ac="1">Değiştir</button>';
}
/* Üst çubuktaki yol bağlantısı başka kurumun dersine götürüyorsa gizlenir (Blok Sözlüğü ortak, yolu Robotik'ten geçer) */
function daKirintiSuz(K) {
  document.querySelectorAll('header.top .crumbs a[href]').forEach(function (a) {
    var m = a.getAttribute('href').match(/^([a-z]+)\.html$/);
    if (!m || !(window.DA_DERS_KURUM || {})[m[1]] || daDersAcik(K, m[1], true)) return;
    a.hidden = true;
    if (a.nextElementSibling && a.nextElementSibling.localName === 'i') a.nextElementSibling.hidden = true;
  });
}
function daKurumBaslat() {
  var p = DA.profil;
  if (!daKurumRolu(p) || daGorunumAktif()) return;
  daKurumGetir(p).then(function (K) {
    if (K.yok) return;
    daYanCiz(); daKurumSerit(); daKirintiSuz(K);
    // İlk giriş: hiç kurumu ve bekleyen isteği yoksa sorulur; "Sonra" denirse bu oturumda bir daha sorulmaz
    var sor = !K.liste.length && !K.hepsi.some(function (k) { return k.istek === 'beklemede'; }) && K.hepsi.length && daYanUygun();
    try { if (sessionStorage.getItem('da_kurum_sonra')) sor = false; } catch (e) {}
    if (sor) daKurumSor();
  });
}
/* "Hangi kurumlarda ders veriyorsun?" penceresi. Onay bekleyen hesap da panelden açar. */
function daKurumSor() {
  var eski = document.getElementById('da-kurum-sor'); if (eski) eski.parentNode.removeChild(eski);
  var d = document.createElement('div'); d.id = 'da-kurum-sor'; d.className = 'ogrrol-ort';
  d.innerHTML = '<div class="ogrrol" role="dialog" aria-modal="true" aria-labelledby="ks-b"><div class="ogrrol-bas"><h2 id="ks-b" tabindex="-1">Hangi kurumlarda ders veriyorsun?</h2>' +
    '<button type="button" class="ogrrol-x" data-ks-kapat="1" aria-label="Kapat">✕</button></div>' +
    '<p class="note">Bir ya da birkaç kurum işaretle. Yeni seçtiğin kurum zümre başkanın onaylayınca açılır.</p>' +
    '<div class="ks-liste"><p class="pbos">Yükleniyor…</p></div><p class="hmsg hata" id="ks-m" role="alert" hidden></p>' +
    '<div class="ogrrol-dug"><button type="button" class="btn primary" id="ks-kaydet" disabled>Kaydet</button> <button type="button" class="btn" data-ks-kapat="1">Sonra</button></div></div>';
  document.body.appendChild(d);
  var once = document.activeElement, L = [], sb, kay = d.querySelector('#ks-kaydet'), m = d.querySelector('#ks-m');
  function msj(t) { m.textContent = t || ''; m.hidden = !t; }
  function kapat() {
    try { sessionStorage.setItem('da_kurum_sonra', '1'); } catch (e) {}
    if (d.parentNode) d.parentNode.removeChild(d); document.removeEventListener('keydown', tus);
    if (once && once.focus) once.focus();
  }
  function tus(e) {
    if (e.key === 'Escape') { kapat(); return; }
    if (e.key !== 'Tab') return;
    var o = d.querySelectorAll('button:not(:disabled),input:not(:disabled)'), i = o[0], s = o[o.length - 1];
    if (!d.contains(document.activeElement)) { e.preventDefault(); i.focus(); }
    else if (e.shiftKey && document.activeElement === i) { e.preventDefault(); s.focus(); }
    else if (!e.shiftKey && document.activeElement === s) { e.preventDefault(); i.focus(); }
  }
  document.addEventListener('keydown', tus);
  d.addEventListener('click', function (e) { if (e.target.closest('[data-ks-kapat]')) kapat(); });
  d.querySelector('#ks-b').focus();
  daSupa().then(function (s) { sb = s; return sb.rpc('kurumlarim'); }).then(function (r) {
    if (r.error) throw r.error;
    L = r.data || [];
    d.querySelector('.ks-liste').innerHTML = L.map(function (k) {
      var durum = k.sube ? k.sube + ' şuben var' : k.uye ? 'Kayıtlısın' : k.istek === 'beklemede' ? 'Onay bekliyor' : k.istek === 'reddedildi' ? 'Onaylanmadı' : '';
      return '<label><input type="checkbox" value="' + daHx(k.id) + '"' + (k.uye || k.sube || k.istek === 'beklemede' ? ' checked' : '') + (k.sube || !k.aktif ? ' disabled' : '') + '> <span>' +
        daHx(k.ad) + '</span>' + (durum ? '<small' + (k.istek && !k.uye ? ' class="' + k.istek + '"' : '') + '>' + durum + '</small>' : '') + '</label>';
    }).join('') || '<p class="pbos">Açık kurum yok.</p>';
    if (L.some(function (k) { return k.sube; })) d.querySelector('.ks-liste').insertAdjacentHTML('beforeend', '<p class="note">Şuben olan kurumdan ayrılmak için önce <a href="' + daKok() + 'sinif.html?sekme=devir">şubeni yeni öğretmene devret</a>.</p>');
    kay.disabled = !L.length;
  }).catch(function (e) { d.querySelector('.ks-liste').innerHTML = ''; msj((e && e.message) || 'Kurumlar okunamadı.'); });
  kay.addEventListener('click', function () {
    var sec = Array.prototype.filter.call(d.querySelectorAll('.ks-liste input'), function (x) { return x.checked; }).map(function (x) { return x.value; });
    var ayril = L.filter(function (k) { return k.uye && sec.indexOf(k.id) < 0; });
    if (!sec.length && !ayril.length && !L.some(function (k) { return k.istek === 'beklemede'; })) { msj('En az bir kurum işaretle.'); return; }
    if (ayril.length && !confirm(ayril.map(function (k) { return k.ad; }).join(', ') + ' listenden çıkarılsın mı? Yeniden eklemek için onay gerekir.')) return;
    kay.disabled = true; msj('');
    sb.rpc('kurumlarimi_sec', { p_kurumlar: sec }).then(function (r) { if (r.error) throw r.error; location.reload(); })
      .catch(function (e) { kay.disabled = false; msj((e && e.message) || 'Kaydedilemedi.'); });
  });
}
document.addEventListener('click', function (e) {
  if (e.target.closest('[data-kurum-sor]')) { daYanMobilKapat(); daKurumSor(); return; }
  if (e.target.closest('[data-kurum-ac]')) {
    var acik = daYanDar() ? document.body.classList.contains('yan-acik') : !document.body.classList.contains('yan-kapali');
    if (!acik) daYanAcKapa();
    var s = document.getElementById('yan-kurum'); if (s) s.focus();
  }
});
document.addEventListener('change', function (e) { if (e.target.id === 'yan-kurum') daKurumDegis(e.target.value); });

/* ---------- ogretmenin kendi haftasi ----------
   Her sube icin ogretmen "su an hangi oturumdayim" bilgisini kendisi ayarlar.
   Plan: baslangic tarihinden itibaren haftada bir oturum. */
function daPlanNo(bas, toplam) {
  if (!bas) return null;
  var g = Math.floor((Date.now() - new Date(bas + 'T00:00:00').getTime()) / 864e5 / 7) + 1;
  g = Math.max(1, g);
  return toplam ? Math.min(toplam, g) : g;
}
function daGecikme(plan, simdi) {
  if (plan == null || simdi == null) return '';
  var f = plan - simdi;
  return f > 0 ? f + ' hafta geride' : f < 0 ? (-f) + ' hafta önde' : 'planla aynı';
}
/* ---------- akademik takvim cekirdegi ----------
   Veritabanindaki takvim_durumu(subeler) her sube icin haftalik ders tarihlerini,
   tatil / yagis / zorunlu hal haftalarini ve plana gore oturumu hesaplar (docs/MIMARI.md §5.5).
   Takvim modulu kapaliysa ya da 13. SQL yoksa {} doner; sayfa eski hesaba (daPlanNo) duser. */
var KURUM_TUR = { bilgi_evi: 'Bilgi Evi', cocuk_universitesi: 'Çocuk Üniversitesi', okul: 'Okul', diger: 'Diğer' };
var DA_GUN = ['', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'];
function daModuller(sb) {
  if (DA._mod) return DA._mod;
  DA._mod = sb.from('sistem_modulleri').select('kod, ad, aciklama, panel, yetki, aktif, baglanti, sira').order('sira')
    .then(function (r) { return r.error ? [] : (r.data || []); }, function () { return []; });
  return DA._mod;
}
function daModulAcik(liste, kod) {
  var m = (liste || []).find(function (x) { return x.kod === kod; });
  return !m || m.aktif !== false;
}
function daTakvim(sb, ids) {
  if (!ids || !ids.length) return Promise.resolve({});
  return daModuller(sb).then(function (M) {
    if (!daModulAcik(M, 'takvim')) return {};
    return sb.rpc('takvim_durumu', { p_subeler: ids }).then(function (r) { return r.error ? {} : (r.data || {}); }, function () { return {}; });
  });
}
function daTarihKisa(t) {
  if (!t) return '';
  var a = String(t).split('-'), ay = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  return (+a[2]) + ' ' + ay[(+a[1]) - 1];
}
/* Plan numarasi: takvim varsa oradan, yoksa eski haftalik sayim */
function daPlanTakvim(T, s, toplam) {
  var t = T && T[s.id];
  if (t && !t.baslangic_yok) return t.plan_no || null;
  return daPlanNo(s.baslangic, toplam);
}
/* Bir sube icin kisa durum cumlesi (HTML) */
function daTakvimMetin(t, guncelNo) {
  if (!t) return '';
  if (t.baslangic_yok) return 'Derse başlama tarihi girilmedi; plan hesaplanamıyor.';
  var p = [];
  if (t.bu_hafta && t.bu_hafta.durum === 'tatil') p.push('Bu hafta ders yok: <b>' + daHx(t.bu_hafta.neden) + '</b>.');
  else if (t.mufredat && t.bu_hafta && t.bu_hafta.ozel) p.push('Takvime göre bu hafta ek hafta: <b>' + daHx(t.bu_hafta.baslik) + '</b>.');
  else if (t.plan_no) p.push('Takvime göre bu hafta <b>Oturum ' + t.plan_no + '</b>.');
  var gecmis = (t.kayip_liste || []).filter(function (k) { return k.gecti; });
  if (gecmis.length) p.push(gecmis.length + ' hafta tatil nedeniyle kaydı (' + gecmis.slice(-3).map(function (k) { return daHx(k.neden) + ', ' + daTarihKisa(k.tarih); }).join('; ') + ').');
  if (guncelNo != null && t.plan_no) {
    var f = t.plan_no - guncelNo;
    p.push(f > 0 ? 'Şu an Oturum ' + guncelNo + ': <b>' + f + ' oturum geride</b>.' : f < 0 ? 'Şu an Oturum ' + guncelNo + ': ' + (-f) + ' oturum önde.' : 'Plana uygun.');
  }
  if (t.kayitsiz) p.push(t.kayitsiz + ' ders haftasında yoklama yok.');
  if (t.yetmiyor) p.push('<b>Dönem sonuna kadar ' + t.yetmiyor + (t.mufredat ? ' hafta' : ' oturum') + ' sığmıyor.</b>');
  else if (t.tahmini_bitis) p.push('Son oturum ' + daTarihKisa(t.tahmini_bitis) + '.');
  if (t.mufredat) p.push('Plan bu kurumun kendi müfredatına göre (kapalı haftalar atlanır).');
  return p.join(' ');
}
function daHx(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}
/* ---------- altbilgi (32, docs/MIMARI.md 6.23) ----------
   Yazılım geliştiricinin panelden kaydettiği altbilgi (logo, yazı, bağlantılar) sayfadaki hazır altbilginin
   yerine geçer. Kayıt yoksa, tablo yoksa ya da ağ yoksa sayfadaki hazır altbilgi (logosuz) kalır.
   localStorage 'da_altbilgi' = {t, v}: sayfa açılınca hemen çizilir, 10 dakikada bir yeniden okunur.
   Bütün değerler çizilirken yeniden denetlenir (daHx, dosya adı ve adres kalıbı); hiçbiri HTML sayılmaz. */
var DA_ALTBILGI_HAZIR = 'Ders Atölyesi';
var DA_ALTBILGI_SUTUN = 'goster,logo,logo_ad,logo_boy,logo_url,metin,baglantilar,guncellendi';
function daAltbilgiAdres(u) {
  return typeof u === 'string' && u.length <= 500 &&
    (/^https:\/\/[A-Za-z0-9.-]+\.[A-Za-z]{2,}(:[0-9]{1,5})?([\/?#][^\s"<>\\]*)?$/.test(u) || /^[a-z0-9-]+\.html([?#][A-Za-z0-9=&_#-]*)?$/.test(u)) ? u : '';
}
function daAltbilgiHtml(v, oniz) {
  if (!v) return '';
  function bag(u, ic, sinif) {
    var a = daAltbilgiAdres(u); if (!a) return ic;
    var dis = /^https:/.test(a);
    return '<a' + (sinif ? ' class="' + sinif + '"' : '') + ' href="' + daHx(dis ? a : daKok() + a) + '"' + (dis ? ' target="_blank" rel="noopener noreferrer"' : '') + '>' + ic + '</a>';
  }
  var h = '', src = /^blob:/.test(oniz || '') ? oniz : /^[0-9a-f-]{36}\.(png|jpg|webp)$/.test(v.logo || '') ? daAcikDosya('altbilgi', v.logo) : '';
  if (src) h += bag(v.logo_url, '<img class="flogo fl-' + (/^(kucuk|orta|buyuk)$/.test(v.logo_boy) ? v.logo_boy : 'orta') + '" src="' + daHx(src) + '" alt="' + daHx(v.logo_ad || 'Logo') + '">');
  if (String(v.metin || '').trim()) h += '<span class="fsub">' + daHx(String(v.metin).trim()).replace(/\n/g, '<br>') + '</span>';
  var l = (Array.isArray(v.baglantilar) ? v.baglantilar : []).filter(function (b) { return b && b.ad && daAltbilgiAdres(b.url); }).slice(0, 6);
  if (l.length) h += '<nav class="fbag" aria-label="Altbilgi bağlantıları">' + l.map(function (b) { return bag(b.url, daHx(b.ad)); }).join('') + '</nav>';
  return h;
}
function daAltbilgiCiz(v) {
  Array.prototype.forEach.call(document.querySelectorAll('footer.foot'), function (f) {
    if (f._hazir == null) f._hazir = f.innerHTML;
    var h = v ? (v.goster === false ? '' : daAltbilgiHtml(v)) : f._hazir;
    f.innerHTML = h; f.hidden = !h;
  });
}
function daAltbilgiYaz(v) {
  try { localStorage.setItem('da_altbilgi', JSON.stringify({ t: Date.now(), v: v })); } catch (e) {}
  daAltbilgiCiz(v);
}
function daAltbilgi() {
  if (!document.querySelector('footer.foot') || !daAcik() || !window.fetch) return;
  var o = null; try { o = JSON.parse(localStorage.getItem('da_altbilgi') || 'null'); } catch (e) {}
  if (o && o.v) daAltbilgiCiz(o.v);
  if (o && Date.now() - o.t < 600000 && Date.now() >= o.t) return;
  fetch(DA_AYAR.url.replace(/\/$/, '') + '/rest/v1/altbilgi?select=' + DA_ALTBILGI_SUTUN, { headers: { apikey: DA_AYAR.key } })
    .then(function (r) { if (r.status === 404) return []; if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (l) { daAltbilgiYaz((Array.isArray(l) && l[0]) || null); })
    .catch(function () { /* ağ yok: ekrandaki altbilgi kalır */ });
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', daAltbilgi); else daAltbilgi();

/* ---------- Ders programı (56, docs/MIMARI.md 6.41) ----------
   Öğretmenin programındaki şubeler: {şube id: {gun, bas, metin: 'Perşembe 09.30–10.50'}}. 56 canlı değilse ya da program boşsa {}. */
function daProgramGetir(P) {
  if (!P || P._oniz || !daHerhangi(P, ['sinif_yonet', 'ders_sec'])) return Promise.resolve({});
  if (!DA._prog) DA._prog = daSupa().then(function (sb) { return sb.rpc('programim'); }).then(function (r) {
    var m = {}; DA._progEk = []; // şubeye bağlanmamış ders satırları: paneldeki tatil listesi okur (6.67)
    (r.error || !r.data ? [] : r.data.gunler).forEach(function (g) { g.dersler.forEach(function (d) {
      if (!d.sube_id) { DA._progEk.push({ gun: g.gun, kurum_id: g.kurum_id, ad: d.ad, bas: d.bas.replace(':', '.'), bit: d.bit.replace(':', '.') }); return; }
      var x = m[d.sube_id], a = (d.bas + '–' + d.bit).replace(/:/g, '.');
      /* Aynı gündeki saatler virgülle, başka gün kendi adıyla yazılır; ikiden çok gün varsa saatler Ders programı sayfasında */
      if (!x) x = m[d.sube_id] = { gun: g.gun, bas: d.bas, g: [] };
      var son = x.g[x.g.length - 1];
      if (son && son[0] === g.gun) son[1].push(a); else x.g.push([g.gun, [a]]);
    }); });
    Object.keys(m).forEach(function (k) {
      var l = m[k].g;
      m[k].metin = l.length > 2 ? l.map(function (y) { return DA_GUN[y[0]]; }).join(', ') : l.map(function (y) { return DA_GUN[y[0]] + ' ' + y[1].join(', '); }).join(' · ');
    });
    return m;
  }, function () { return {}; });
  return DA._prog;
}
/* Şubeleri programdaki gün ve saate göre dizer; programda olmayanlar sonda, eski sırasıyla */
function daProgramSirala(l, M) {
  function s(x) { var p = (M || {})[x.id]; return p ? p.gun + p.bas : '9'; }
  return l.map(function (x, i) { return [s(x), i, x]; }).sort(function (a, b) { return a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : a[1] - b[1]; }).map(function (a) { return a[2]; });
}

/* ---------- Bu haftanın konusu (docs/MIMARI.md 6.38) ----------
   Hafta pazartesi başlar, pazar biter. Bu hafta ders kaydı (yoklama) varsa o kaydın konusu haftanın konusudur ve hafta bitene
   kadar kalır; "işlendi" denince şube sonraki konuya geçse de o konu "sıradaki" diye altta yazar. Kayıt yoksa şubenin şu anki konusu.
   s: şube, O: oturumlar, Y: yoklamalar (sube_id, tarih, oturum_id), T: takvim_durumu */
function daHaftaAralik(gun) {
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  var d = gun ? new Date(gun + 'T12:00:00') : new Date(); d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); var bas = iso(d); d.setDate(d.getDate() + 6);
  return [bas, iso(d)];
}
function daHaftaKonusu(s, O, Y, T) {
  var h = daHaftaAralik(), t = T && T[s.id], simdi = O.find(function (o) { return o.id === s.guncel_oturum_id; }) || null;
  var ids = (Y || []).filter(function (y) { return y.sube_id === s.id && y.oturum_id && y.tarih >= h[0] && y.tarih <= h[1]; }).map(function (y) { return y.oturum_id; });
  var l = O.filter(function (o) { return ids.indexOf(o.id) >= 0; }).sort(function (a, b) { return a.no - b.no; });
  var tatil = !l.length && t && t.bu_hafta && t.bu_hafta.durum === 'tatil' ? t.bu_hafta.neden || 'tatil' : '';
  var suruyor = !!simdi && l.some(function (o) { return o.id === simdi.id; });
  return { konular: l.length ? l : simdi && !tatil ? [simdi] : [], ders: l.length > 0, suruyor: suruyor, tatil: tatil,
    sonraki: simdi && !suruyor && (l.length || tatil) ? simdi : null, simdi: simdi };
}
/* Plana göre durum: bu hafta ders yapıldıysa o derse, yapılmadıysa şubenin şu anki konusuna bakılır */
function daHaftaGecikme(k, plan) {
  var o = k.ders ? k.konular[k.konular.length - 1] : k.simdi;
  return o ? daGecikme(plan, o.no) : '';
}
/* Tablo hücresi: haftanın konusu, durumu ve sıradaki konu (HTML) */
function daHaftaHtml(k) {
  if (!k.konular.length && !k.tatil) return '<span class="pbos">oturum seçilmedi</span>';
  return (k.tatil ? '<b>Bu hafta ders yok:</b> ' + daHx(k.tatil) : k.konular.map(function (o) { return '<b>Oturum ' + o.no + ':</b> ' + daHx(o.baslik); }).join('<br>')) +
    (k.ders ? ' <span class="rozet' + (k.suruyor ? '' : ' ok') + '">' + (k.suruyor ? 'Bu hafta derste' : 'Bu hafta işlendi') + '</span>' : '') +
    (k.sonraki ? '<br><small>Sıradaki: Oturum ' + k.sonraki.no + ' · ' + daHx(k.sonraki.baslik) + '</small>' : '');
}
function daHaftaKarti(d, ust, k, ek, sube) {
  var kok = daKok(), o = k.konular[k.konular.length - 1] || k.sonraki;
  return '<div class="wcard" style="--ac:' + daHx(d.renk || '#0b4f8c') + ';--acs:' + daHx(d.renk_acik || '#e8f1fa') + '"><span class="cgrade">' + ust +
    (o && !k.tatil ? ' · Oturum ' + o.no : '') + '</span><h3>' + (k.tatil ? 'Bu hafta ders yok: ' + daHx(k.tatil) : k.konular.length ? k.konular.map(function (x) { return daHx(x.baslik); }).join(' + ') : 'Oturum seçilmedi') + '</h3><p>' +
    (k.ders && !k.suruyor ? '<b>Bu hafta işlendi.</b> ' : '') + (k.sonraki ? 'Sıradaki konu: Oturum ' + k.sonraki.no + ', ' + daHx(k.sonraki.baslik) + '. ' : '') + ek + '</p><div class="wbtns">' +
    (o && daMateryalVar(o.kod) ? (sube === null ? '' : '<a class="btn primary" href="' + kok + daTahta(o.kod, sube) + '">Tahta sunumu</a> ') + '<a class="btn' + (sube === null ? ' primary' : '') + '" href="' + kok + daSayfa(o.kod) + '">Oturum sayfası</a>'
      : '<a class="btn" href="' + kok + daSayfa(d.kod) + '">Ders sayfası</a>') + '</div></div>';
}
/* Öğrencinin haftası: ogr_profil çıktısından (kendi yoklama kayıtları ve şubesinin konusu) */
function daOgrHafta(P) {
  if (!P || !P.sube) return null;
  var O = ((P.kazanim || {}).konular || []).map(function (k) { return { id: k.oturum_id || k.kod, no: k.no, kod: k.kod, baslik: k.baslik }; });
  var g = O.find(function (o) { return o.kod === P.sube.guncel_kod; });
  var Y = ((P.yoklama || {}).son_kayitlar || []).map(function (y) { var o = O.find(function (x) { return x.no === y.oturum_no; }); return { sube_id: 'b', tarih: y.tarih, oturum_id: o && o.id }; });
  var k = daHaftaKonusu({ id: 'b', guncel_oturum_id: g && g.id }, O, Y, null); k.hafta = daHaftaAralik()[0];
  return k;
}
/* Ana sayfa ve ders sayfası (öğrenci): portfolyonun son açılışta yazdığı haftalık konu (o.hafta). Bilgi yoksa ya da geçen haftadansa kart çıkmaz. */
function daHaftaOgrenci(o, yer) {
  var b = document.querySelector('.wbanner'); if (b) b.hidden = true;
  if (!yer) return;
  var k = o.hafta && o.hafta.hafta === daHaftaAralik()[0] ? o.hafta : null;
  yer.hidden = !k || !k.konular.length; if (yer.hidden) return;
  yer.innerHTML = '<h2>Bu hafta</h2><div class="wgrid">' + daHaftaKarti({ kod: o.ders, renk: o.renk }, daHx(o.dersAd || 'Dersin'), k, '', null) + '</div>';
}
/* Ana sayfada ve ders sayfasında "Bu hafta": öğretmende kendi şubeleri, yönetim rollerinde gördüğü bütün şubeler
   (aynı ders ve aynı konu tek kartta). Durağan "Bu hafta" kartları girişli kişide gösterilmez; onlar bir şubeye bağlı değildir. */
function daHaftamCiz() {
  var hafta = document.querySelector('section.week'), kutu = document.querySelector('.whaftam'), P = DA.profil;
  if ((!hafta && !kutu) || !DA.ben || !P || P.durum !== 'aktif' || daGorunumAktif()) return;
  var yonetim = !!P._rol && P._rol !== 'ogretmen' || !daKurumRolu(P), eski = document.querySelector('.wbanner'), sb, kok = daKok();
  if (hafta) hafta.hidden = true;
  if (eski) eski.hidden = true;
  if (yonetim ? !daHerhangi(P, ['zumre_gor', 'tum_gor', 'kurum_gor']) : !daYetki(P, 'sinif_yonet')) return;
  daSupa().then(function (s) {
    sb = s;
    var q = sb.from('subeler').select('id, ad, ders_id, guncel_oturum_id, baslangic, kurum_id').order('ad');
    return Promise.all([yonetim ? q.not('ders_id', 'is', null).not('ogretmen_id', 'is', null) : q.eq('ogretmen_id', P.id), daKurumGetir(P), yonetim ? {} : daProgramGetir(P)]);
  }).then(function (r) {
    var PR = r[2], sub = daProgramSirala(daKurumSuz(r[1], P, r[0].data || []), PR);
    if (!sub.length) return;
    var dIds = sub.map(function (x) { return x.ders_id; }).filter(function (x, i, l) { return x && l.indexOf(x) === i; }), sIds = sub.map(function (x) { return x.id; }), h = daHaftaAralik();
    return Promise.all([
      sb.from('dersler').select('id, kod, ad, sinif, renk, renk_acik').in('id', dIds),
      sb.from('oturumlar').select('id, ders_id, kod, no, baslik').in('ders_id', dIds).order('no'),
      daTakvim(sb, sIds),
      sb.from('yoklamalar').select('id, sube_id, tarih, oturum_id').in('sube_id', sIds).gte('tarih', h[0]).lte('tarih', h[1])
    ]).then(function (a) {
      var D = a[0].data || [], O = a[1].data || [], T = a[2] || {}, Y = a[3].data || [], gr = [];
      sub.forEach(function (s) {
        var d = D.find(function (x) { return x.id === s.ders_id; });
        if (!d || (kutu && kutu.dataset.ders !== d.kod)) return;
        var dersO = O.filter(function (o) { return o.ders_id === d.id; }), k = daHaftaKonusu(s, dersO, Y, T);
        var anah = yonetim ? [d.id, k.tatil, k.ders, k.suruyor, k.konular.map(function (o) { return o.id; }), k.sonraki && k.sonraki.id].join('|') : s.id;
        var g = gr.find(function (x) { return x.anah === anah; });
        if (g) g.sube.push(s); else gr.push({ anah: anah, d: d, k: k, n: dersO.length, sube: [s] });
      });
      var kart = gr.map(function (g) {
        var s = g.sube[0], son = g.k.konular[g.k.konular.length - 1] || g.k.sonraki;
        if (yonetim) return daHaftaKarti(g.d, daHx(g.d.ad), g.k, daHx(g.sube.map(function (x) { return x.ad; }).join(', ')) + '.', '');
        var gec = daHaftaGecikme(g.k, daPlanTakvim(T, s, g.n));
        return daHaftaKarti(g.d, (PR[s.id] ? daHx(PR[s.id].metin) + ' · ' : '') + daHx(s.ad) + ' · ' + daHx(g.d.ad), g.k, (gec && gec !== 'planla aynı' ? '<b>' + gec.replace('hafta', 'oturum') + '.</b> ' : '') +
          (son && !daMateryalVar(son.kod) ? 'Bu oturumun materyali henüz hazır değil. ' : '') + '<a href="' + kok + 'sinif.html">Haftanı değiştir</a>', s.id);
      }).join('');
      if (!kart) return;
      if (hafta) {
        hafta.innerHTML = '<h2>' + (yonetim ? 'Şubeler bu hafta hangi konuda' : 'Senin haftan') + '</h2><div class="wgrid">' + kart + '</div>' +
          '<p class="note" style="margin-top:8px">Bu hafta ders kaydı girilen konu, pazar gününe kadar burada kalır.' + (yonetim ? '' : ' Bir hafta geciktiysen Sınıflarım sayfasından geri alabilirsin.') + '</p>';
        hafta.hidden = false;
      } else {
        kutu.innerHTML = '<div class="wgrid">' + kart + '</div>';
        kutu.hidden = false;
      }
    });
  }).catch(function () {});
}
document.addEventListener('dahazir', daHaftamCiz);
document.addEventListener('dahazir', function () { daDersleriSuz('.dlist > .panel[data-ders]'); });

/* Ogretmen notunu veritabanindan getirir. Yetki yoksa bos doner. */
function notGetir(kod) {
  return daSupa().then(function (sb) {
    return sb.from('oturumlar').select('id, ogretmen_notlari(html)').eq('kod', kod).maybeSingle();
  }).then(function (r) {
    var n = r.data && r.data.ogretmen_notlari;
    if (Array.isArray(n)) n = n[0];
    return n && n.html ? n.html : '';
  }, function () { return ''; });
}

/* ---------- oturum baglantilari (Kahoot, video) ---------- */
var LBL = { kahoot: 'Kahoot', video: 'Video', arac: 'Araç', ek: 'Ek bağlantı' };

function linkKey(sk) { return 'dl:' + sk; }
function getLinks(sk) {
  try { return JSON.parse(localStorage.getItem(linkKey(sk)) || '{}'); } catch (e) { return {}; }
}

function initLinks() {
  var host = document.querySelector('[data-sk]');
  if (!host) return;
  var sk = host.dataset.sk;

  function paintBoard() {
    var L = getLinks(sk);
    var bar = document.querySelector('.blinks');
    if (bar) {
      var out = '';
      ['kahoot', 'video', 'arac', 'ek'].forEach(function (k) {
        if (L[k]) out += '<a class="blink" href="' + encodeURI(L[k]) +
          '" target="_blank" rel="noopener">' + LBL[k] + '</a>';
      });
      bar.innerHTML = out;
    }
    /* Son sayfadaki Kahoot kartı (6.94): öğretmen kendi bağlantısını kaydettiyse o açılır, adımı kapattıysa kart durmaz */
    document.querySelectorAll('.slide a[data-kahoot]').forEach(function (a) { if (L.kahoot) a.href = encodeURI(L.kahoot); if (hiddenSteps(sk).indexOf('kahoot') >= 0) a.remove(); });
    var sb = document.querySelector('.slinks');
    if (sb) {
      var o2 = '';
      ['kahoot', 'video', 'arac', 'ek'].forEach(function (k) {
        if (L[k]) o2 += '<a class="btn linkbtn" href="' + encodeURI(L[k]) +
          '" target="_blank" rel="noopener">' + LBL[k] + '</a>';
      });
      sb.innerHTML = o2;
      sb.hidden = !o2 || !document.body.classList.contains('tmode');
    }
  }
  document.addEventListener('tmode', paintBoard);
  paintBoard();

  var save = document.getElementById('lsave');
  if (!save) return;
  var L = getLinks(sk);
  document.querySelectorAll('.lfield input[data-k]').forEach(function (i) {
    i.value = L[i.dataset.k] || '';
    var lp = i.closest('[data-sk]');
    var def = lp && lp.dataset['def' + i.dataset.k.charAt(0).toUpperCase() + i.dataset.k.slice(1)];
    if (def) i.placeholder = 'Şu an: ' + def;
  });

  var msg = document.getElementById('lmsg');
  save.onclick = function () {
    var o = {}, bad = null;
    document.querySelectorAll('.lfield input[data-k]').forEach(function (i) {
      var v = i.value.trim();
      if (!v) return;
      if (!/^https?:\/\//i.test(v)) { bad = i; return; }
      o[i.dataset.k] = v;
    });
    if (bad) { msg.textContent = 'Bağlantı https:// ile başlamalı.'; msg.className = 'lmsg bad'; bad.focus(); return; }
    try { localStorage.setItem(linkKey(sk), JSON.stringify(o)); }
    catch (e) { msg.textContent = 'Kaydedilemedi.'; msg.className = 'lmsg bad'; return; }
    msg.textContent = 'Bu tarayıcıya kaydedildi.'; msg.className = 'lmsg ok';
    paintBoard();
    document.dispatchEvent(new CustomEvent('links'));
    setTimeout(function () { msg.textContent = ''; }, 3000);
  };

  var ex = document.getElementById('lexport'), out = document.getElementById('lout');
  if (ex) ex.onclick = function () {
    out.hidden = !out.hidden;
    out.value = JSON.stringify({ oturum: sk, baglantilar: getLinks(sk) }, null, 2);
    if (!out.hidden) out.select();
  };
}

/* ---------- ogretmen notu sayfasi ---------- */
function initVault() {
  var raw = document.getElementById('tdata');
  if (!raw) return;
  var gate = document.getElementById('gate'), vault = document.getElementById('vault');
  var box = document.getElementById('tncontent');
  var want = new URLSearchParams(location.search).get('o');

  function show(key) {
    notGetir(key).then(function (h) {
      box.innerHTML = h || '<p class="gerr">Bu oturumun notunu görme yetkin yok ya da not henüz eklenmedi.</p>';
    });
  }
  function render() {
    if (!tOn()) { gate.hidden = false; vault.hidden = true; return; }
    gate.hidden = true; vault.hidden = false;
    if (want) show(want);
    vault.querySelectorAll('[data-o]').forEach(function (a) {
      a.onclick = function (e) { e.preventDefault(); show(a.dataset.o); };
    });
  }
  document.addEventListener('tmode', render);
  render();
}

/* ---------- ders akisi ---------- */
function hiddenSteps(sk) {
  try { return JSON.parse(localStorage.getItem('dfs:' + sk) || '[]'); } catch (e) { return []; }
}

function initFlow() {
  var host = document.querySelector('.flow');
  if (!host) return;
  var sk = host.dataset.sk, key = 'df:' + sk;
  var steps = Array.prototype.slice.call(host.querySelectorAll('.fstep'));

  function load() {
    try { return JSON.parse(localStorage.getItem(key) || '{}'); } catch (e) { return {}; }
  }
  function save(o) { try { localStorage.setItem(key, JSON.stringify(o)); } catch (e) {} }

  function paint() {
    var done = load(), L = getLinks(sk), next = null;
    var gizli = hiddenSteps(sk), sira = 0;
    steps.forEach(function (el) {
      var k = el.dataset.k, need = el.dataset.need;
      if (gizli.indexOf(k) >= 0) { el.hidden = true; return; }
      el.hidden = false;
      sira += 1;
      var no = el.querySelector('.fno');
      if (no) no.textContent = sira;
      var go = el.querySelector('.fgo');
      var href = go.dataset.href;
      if (need && L[need]) href = L[need];
      if (href) {
        go.href = href; go.hidden = false; go.textContent = 'Aç';
        el.classList.remove('nolink');
      } else {
        go.removeAttribute('href'); go.hidden = true;
        el.classList.add('nolink');
      }
      var d = !!done[k];
      el.classList.toggle('done', d);
      if (!d && !next) { next = el; }
      el.classList.remove('now');
    });
    if (next) next.classList.add('now');
  }

  host.addEventListener('click', function (e) {
    var b = e.target.closest('.fdone');
    if (b) {
      var el = b.closest('.fstep'), o = load();
      o[el.dataset.k] = !o[el.dataset.k];
      if (!o[el.dataset.k]) delete o[el.dataset.k];
      save(o); paint(); return;
    }
    var g = e.target.closest('.fgo');
    if (g && g.getAttribute('href')) {
      var el2 = g.closest('.fstep'), o2 = load();
      o2[el2.dataset.k] = true; save(o2); setTimeout(paint, 60);
    }
    var r = e.target.closest('.freset');
    if (r) { try { localStorage.removeItem(key); } catch (er) {} paint(); }
    var ed = e.target.closest('.fedit');
    if (ed) {
      var panel = document.querySelector('.panel.tonly');
      if (document.body.classList.contains('tmode') && panel) {
        panel.scrollIntoView({ behavior: 'smooth', block: 'center' });
        panel.classList.add('flash');
        setTimeout(function () { panel.classList.remove('flash'); }, 1400);
      } else {
        location.href = daKok() + 'giris.html?geri=' + encodeURIComponent(location.pathname.split('/').pop());
      }
    }
  });

  document.addEventListener('tmode', paint);
  document.addEventListener('links', paint);
  paint();
}

/* ---------- ogrenci adim adim sayfasi ---------- */
function initSteps() {
  var cards = Array.prototype.slice.call(document.querySelectorAll('.sstep'));
  if (!cards.length) return;
  var i = 0, cnt = document.getElementById('cnt'), audio = new Audio();

  function stopAudio() {
    audio.pause();
    if (window.speechSynthesis) speechSynthesis.cancel();
    document.querySelectorAll('.say.on').forEach(function (b) {
      b.classList.remove('on'); b.querySelector('.sayi').textContent = '▶';
    });
  }
  function show(n) {
    stopAudio();
    i = Math.max(0, Math.min(cards.length - 1, n));
    cards.forEach(function (s, k) { s.classList.toggle('on', k === i); });
    var lbl = cards[i].querySelector('.sno');
    if (cnt) cnt.textContent = lbl ? lbl.textContent : (i + 1) + ' / ' + cards.length;
    var pb = document.getElementById('pbar');
    if (pb) pb.style.width = ((i + 1) / cards.length * 100) + '%';
    var ep = document.getElementById('eprev'), en = document.getElementById('enext');
    if (ep) ep.disabled = (i === 0);
    if (en) en.disabled = (i === cards.length - 1);
    if (location.hash !== '#' + (i + 1)) history.replaceState(null, '', '#' + (i + 1));
    document.dispatchEvent(new CustomEvent('slide', { detail: i }));
  }
  var start = parseInt((location.hash || '').slice(1), 10);
  show(isNaN(start) ? 0 : start - 1);
  initTools();

  function bind(id, fn) { var el = document.getElementById(id); if (el) el.onclick = fn; }
  bind('enext', function () { show(i + 1); });
  bind('eprev', function () { show(i - 1); });
  bind('fs', function () {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen();
  });
  bind('pr', function () { window.print(); });

  document.addEventListener('click', function (e) {
    var b = e.target.closest('.say');
    if (!b) return;
    var wasOn = b.classList.contains('on');
    stopAudio();
    if (wasOn) return;
    function acik() { b.classList.add('on'); b.querySelector('.sayi').textContent = '❚❚'; }
    function olmadi() {
      b.querySelector('.sayi').textContent = '▶';
      b.lastChild.textContent = ' Ses açılmadı';
    }
    function oku() {
      /* Hazir ses dosyasi yoksa tarayicinin kendi Turkce sesi okur. */
      if (!window.speechSynthesis) { olmadi(); return; }
      var kart = b.closest('.sstep'), parca = [];
      ['h2', '.slead', '.yapli li', '.sdene', '.sstuck'].forEach(function (q) {
        if (kart) kart.querySelectorAll(q).forEach(function (el) { parca.push(el.textContent); });
      });
      var u = new SpeechSynthesisUtterance(parca.join('. '));
      u.lang = 'tr-TR'; u.rate = 0.95;
      var tr = speechSynthesis.getVoices().filter(function (v) { return /^tr/i.test(v.lang); })[0];
      if (tr) u.voice = tr;
      u.onend = stopAudio; u.onerror = stopAudio;
      speechSynthesis.speak(u); acik();
    }
    if (b.dataset.tts || !b.dataset.a) { oku(); return; }
    audio.src = b.dataset.a;
    audio.play().then(acik, oku);
  });
  audio.addEventListener('ended', stopAudio);

  window.addEventListener('hashchange', function () {
    var n = parseInt((location.hash || '').slice(1), 10);
    if (!isNaN(n) && n - 1 !== i) show(n - 1);
  });
  document.addEventListener('keydown', function (e) {
    if (e.target.tagName === 'INPUT') return;
    if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); show(i + 1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); show(i - 1); }
    else if (e.key === 'f' || e.key === 'F') document.getElementById('fs').click();
  });
}

/* ---------- ogretmen paneli ---------- */
function initPanel() {
  var fraw = document.getElementById('fdata');
  if (!fraw) return;
  var meta = JSON.parse(fraw.textContent);
  var gate = document.getElementById('gate'), vault = document.getElementById('vault');
  var work = document.getElementById('pwork'), box = document.getElementById('tncontent');
  var secili = new URLSearchParams(location.search).get('o');

  function skey(s) { return 'dfs:' + s; }
  function gizli(s) { try { return JSON.parse(localStorage.getItem(skey(s)) || '[]'); } catch (e) { return []; } }
  function gizliYaz(s, a) {
    try { a.length ? localStorage.setItem(skey(s), JSON.stringify(a)) : localStorage.removeItem(skey(s)); }
    catch (e) {}
  }

  function adimlariCiz(s) {
    var m = meta[s], g = gizli(s), ul = document.getElementById('p-steps');
    ul.innerHTML = m.adimlar.map(function (a) {
      var acik = g.indexOf(a.k) < 0;
      return '<li class="ptog' + (acik ? '' : ' off') + '">' +
        '<label><input type="checkbox" data-sk="' + a.k + '"' + (acik ? ' checked' : '') + '>' +
        '<span class="ptt"><b>' + a.t + '</b><i>' + a.s + '</i></span></label></li>';
    }).join('');
  }

  function sec(s) {
    var m = meta[s];
    if (!m) return;
    secili = s;
    work.hidden = false;
    document.querySelector('.pcourses').hidden = true;
    document.getElementById('p-grade').textContent = m.ders + ' · ' + m.sinif + ' · Oturum ' + m.no;
    document.getElementById('p-title').textContent = m.baslik;
    document.getElementById('p-open').href = s + '.html';
    work.style.setProperty('--ac', m.renk);
    work.style.setProperty('--acs', m.renks);
    adimlariCiz(s);
    var L = {};
    try { L = JSON.parse(localStorage.getItem('dl:' + s) || '{}'); } catch (e) {}
    document.querySelectorAll('#p-links input[data-k]').forEach(function (i) {
      i.value = L[i.dataset.k] || '';
      var def = m['def'][i.dataset.k];
      if (def) i.placeholder = 'Şu an: ' + def;
    });
    box.innerHTML = '<p class="note">Öğretmen notu yükleniyor…</p>';
    notGetir(s).then(function (h) {
      if (secili !== s) return;
      box.innerHTML = h || '<p class="note">Bu oturumun öğretmen notunu görme yetkin yok ya da not henüz eklenmedi.</p>';
    });
    history.replaceState(null, '', '?o=' + s);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function render() {
    if (!tOn()) { gate.hidden = false; vault.hidden = true; return; }
    gate.hidden = true; vault.hidden = false;
    daDersleriSuz('.pcourse[data-ders]');
    if (secili && meta[secili]) sec(secili);
  }

  vault.addEventListener('click', function (e) {
    var p = e.target.closest('.pick');
    if (p) { sec(p.dataset.o); return; }
    if (e.target.closest('#p-close')) {
      work.hidden = true;
      document.querySelector('.pcourses').hidden = false;
      history.replaceState(null, '', location.pathname);
      return;
    }
    if (e.target.closest('#p-allon')) {
      gizliYaz(secili, []); adimlariCiz(secili);
      document.getElementById('p-smsg').textContent = 'Tüm adımlar açık.';
      setTimeout(function () { document.getElementById('p-smsg').textContent = ''; }, 2500);
      return;
    }
    if (e.target.closest('#p-reset')) {
      try { localStorage.removeItem(skey(secili)); localStorage.removeItem('df:' + secili); } catch (er) {}
      adimlariCiz(secili);
      document.getElementById('p-smsg').textContent = 'Varsayılana döndü.';
      setTimeout(function () { document.getElementById('p-smsg').textContent = ''; }, 2500);
      return;
    }
    if (e.target.closest('#lsave')) {
      var o = {}, bad = null;
      document.querySelectorAll('#p-links input[data-k]').forEach(function (i) {
        var v = i.value.trim();
        if (!v) return;
        if (!/^https?:\/\//i.test(v)) { bad = i; return; }
        o[i.dataset.k] = v;
      });
      var msg = document.getElementById('lmsg');
      if (bad) { msg.textContent = 'Bağlantı https:// ile başlamalı.'; msg.className = 'lmsg bad'; bad.focus(); return; }
      try { localStorage.setItem('dl:' + secili, JSON.stringify(o)); }
      catch (er) { msg.textContent = 'Kaydedilemedi.'; msg.className = 'lmsg bad'; return; }
      msg.textContent = 'Kaydedildi.'; msg.className = 'lmsg ok';
      setTimeout(function () { msg.textContent = ''; }, 2500);
      return;
    }
    if (e.target.closest('#lexport')) {
      var out = document.getElementById('lout');
      var cur = {};
      try { cur = JSON.parse(localStorage.getItem('dl:' + secili) || '{}'); } catch (er) {}
      out.hidden = !out.hidden;
      out.value = JSON.stringify({ oturum: secili, baglantilar: cur, kapali_adimlar: gizli(secili) }, null, 2);
      if (!out.hidden) out.select();
    }
  });

  vault.addEventListener('change', function (e) {
    var cb = e.target.closest('#p-steps input[type=checkbox]');
    if (!cb) return;
    var g = gizli(secili), k = cb.dataset.sk, i = g.indexOf(k);
    if (cb.checked) { if (i >= 0) g.splice(i, 1); } else if (i < 0) { g.push(k); }
    gizliYaz(secili, g);
    cb.closest('.ptog').classList.toggle('off', !cb.checked);
    var msg = document.getElementById('p-smsg');
    msg.textContent = 'Kaydedildi.'; msg.className = 'lmsg ok';
    setTimeout(function () { msg.textContent = ''; }, 2000);
  });

  document.addEventListener('tmode', render);
  render();
}

/* ---------- tahta araclari: sure sayaci, kura, kalem ---------- */
function initTools() {
  var board = document.querySelector('.board'), nav = document.querySelector('.bnav');
  var stage = document.querySelector('.stage');
  if (!board || !nav || !stage || board.dataset.tools) return;
  board.dataset.tools = '1';

  function mk(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function tbtn(ico, title) {
    var b = mk('button', 'tool', ico); b.type = 'button'; b.title = title; b.setAttribute('aria-label', title);
    nav.insertBefore(b, document.getElementById('fs')); return b;
  }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  /* Canlı derse (js/canli.js, 6.47) açılan kapı: kalem ve kuranın o anki hâli, değişince dinle(ne). ders: süren dersin şubesi */
  var TA = window.DA_TAHTA = { kalem: null, kura: function () { return kuraHali(); }, ders: '', dinle: null };
  function tahtaDe(ne) { if (TA.dinle) TA.dinle(ne); }

  /* --- ses --- */
  var actx = null;
  function beep(n) {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      for (var k = 0; k < n; k++) {
        var o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime + k * 0.45;
        o.frequency.value = 880; o.connect(g); g.connect(actx.destination);
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.4, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35); o.start(t); o.stop(t + 0.4);
      }
    } catch (e) {}
  }

  /* --- sure sayaci --- */
  var tp = mk('div', 'tpanel', '' +
    '<div class="thead"><b>Süre</b><span><button type="button" class="tbig" title="Büyüt">⤢</button>' +
    '<button type="button" class="tx" title="Kapat">✕</button></span></div>' +
    '<div class="tdig">05:00</div>' +
    '<div class="tpre"><button type="button" data-m="1">1 dk</button><button type="button" data-m="2">2 dk</button>' +
    '<button type="button" data-m="3">3 dk</button><button type="button" data-m="5">5 dk</button>' +
    '<button type="button" data-m="10">10 dk</button></div>' +
    '<div class="tctl2"><button type="button" class="tgo">Başlat</button>' +
    '<button type="button" class="tadd">+1 dk</button><button type="button" class="treset">Sıfırla</button></div>');
  tp.hidden = true; board.appendChild(tp);
  var dig = tp.querySelector('.tdig'), go = tp.querySelector('.tgo');
  var total = 300, left = 300, timer = null, endAt = 0;
  /* 60 dk ve üstü saat:dakika:saniye gösterilir (eskiden 99 dk'dan sonra 00'a dönüyordu). */
  function iki(n) { return (n < 10 ? '0' : '') + n; }
  function fmt(s) { s = Math.max(0, Math.ceil(s)); var sa = Math.floor(s / 3600), dk = Math.floor(s / 60) % 60; return (sa ? sa + ':' + iki(dk) : iki(dk)) + ':' + iki(s % 60); }
  function paintT() {
    dig.textContent = fmt(left);
    tp.classList.toggle('last', left > 0 && left <= 10);
    tp.classList.toggle('over', left <= 0);
    tp.classList.toggle('uzun', left >= 3600);
    go.textContent = timer ? 'Durdur' : (left <= 0 ? 'Yeniden' : 'Başlat');
    tb.classList.toggle('run', !!timer);
    tb.querySelector('i') && (tb.querySelector('i').textContent = timer ? fmt(left) : '');
  }
  function stopT() { if (timer) { clearInterval(timer); timer = null; } }
  function setT(m) { stopT(); total = left = m * 60; paintT(); }
  function startT() {
    try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.resume) actx.resume(); } catch (e) {}
    if (left <= 0) left = total;
    endAt = Date.now() + left * 1000;
    timer = setInterval(function () {
      left = (endAt - Date.now()) / 1000;
      if (left <= 0) { left = 0; stopT(); beep(3); }
      paintT();
    }, 250);
    paintT();
  }
  var tb = tbtn('⏱ Süre<i></i>', 'Süre sayacı');
  tb.onclick = function () { tp.hidden = !tp.hidden; };
  tp.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.m) { setT(+b.dataset.m); store('ts-m', b.dataset.m); }
    else if (b.classList.contains('tgo')) { timer ? (stopT(), paintT()) : startT(); }
    else if (b.classList.contains('tadd')) { if (left + 60 > 35999) return; left += 60; total = Math.max(total, left); if (timer) endAt += 60000; paintT(); }
    else if (b.classList.contains('treset')) { stopT(); left = total; paintT(); }
    else if (b.classList.contains('tbig')) { tp.classList.toggle('big'); }
    else if (b.classList.contains('tx')) { tp.hidden = true; tp.classList.remove('big'); }
  });
  var savedM = parseInt(store('ts-m'), 10); setT(isNaN(savedM) ? 5 : savedM);

  /* --- kura ---
     Öğretmen oturumu varsa şube seçilir ve ad soyadla çekilir. Kimlerin çıkacağını sunucu söyler (kura_havuzu, SQL 98):
     derse giriş yapanlar ve bugünkü yoklamada gelenler; "yok/izinli" çıkmaz. Kimse yoksa liste boştur, ad çıkmaz.
     Oturum ya da şube yoksa numara kurası. İsimler yalnız öğretmenin kendi oturumunda okunur, hiçbir yere yazılmaz. */
  var kp = mk('div', 'kpanel', '' +
    '<div class="kbox"><div class="thead"><b>Kura</b><button type="button" class="tx" title="Kapat">✕</button></div>' +
    '<div class="ksube" hidden><select aria-label="Şube"></select></div>' +
    '<label class="kn">Sınıf mevcudu <input type="number" min="2" max="60" inputmode="numeric"></label>' +
    '<p class="kbilgi" hidden></p>' +
    '<div class="knum">?</div>' +
    '<div class="tctl2"><button type="button" class="kdraw">Çek</button><button type="button" class="kreset">Baştan başla</button></div>' +
    '<p class="kdone"></p></div>');
  kp.hidden = true; board.appendChild(kp);
  var kin = kp.querySelector('input'), knum = kp.querySelector('.knum'), kdone = kp.querySelector('.kdone');
  var kbilgi = kp.querySelector('.kbilgi'), ksube = kp.querySelector('.ksube'), ksel = ksube.querySelector('select');
  var kbox = kp.querySelector('.kbox'), kcek = kp.querySelector('.kdraw');
  kin.value = store('kura-n') || 20;
  /* K: isim modu verisi. K.liste = [{id, ad}] (kuraya girenler; kimse yoksa boş, numara kurasında null), K.mevcut = aktif öğrenci
     sayısı, K.an = listenin okunduğu an, K.soz = süren tazeleme, K.ilk = ilk okuma */
  var K = { yuklendi: false, yukleniyor: false, subeler: [], sube: null, liste: null, mevcut: 0, kaynak: '', an: 0, soz: null, ilk: null };
  /* Kutuda duran: goster = ekrandaki ad ya da numara, cek = çekilişin anı (0: çekilmedi), liste = dönerken de sonuncuyu içeren çekilenler */
  var kson = { goster: null, cek: 0, liste: null };
  function kBaskaSube() { return !!(TA.ders && K.liste && K.sube !== TA.ders); }
  /* Öğrencilerin ekranına giden hâl; kapalıysa null. Ad gitmez, kimlik gider: adı sunucu dersin şubesinden bulur. */
  function kuraHali() {
    if (kp.hidden || K.yukleniyor || kBaskaSube()) return null;
    var d = kson.liste || drawn(), h = { goster: kson.goster, cek: kson.cek, gecen: kson.cek ? Date.now() - kson.cek : 0 };
    if (K.liste) { h.havuz = K.liste.map(function (x) { return x.id; }); h.cekilen = d.filter(function (x) { return kAd(x); }); }
    else { h.n = Math.max(2, Math.min(60, parseInt(kin.value, 10) || 20)); h.cekilen = d; }
    return h;
  }
  function dkey() { return K.liste ? 'kura-d-' + K.sube + '-' + bugun() : 'kura-d'; } // açık kalan tahtada önceki dersin çekilenleri sayılmaz
  function drawn() { try { return JSON.parse(sessionStorage.getItem(dkey()) || '[]'); } catch (e) { return []; } }
  function setDrawn(a) { try { sessionStorage.setItem(dkey(), JSON.stringify(a)); } catch (e) {} }
  function kAd(id) { var o = (K.liste || []).find(function (x) { return x.id === id; }); return o ? o.ad : ''; }
  /* Çekilenler iki sütunda, yukarıdan aşağı sırayla (1, 2, 3 soldan başlar) */
  function paintK() {
    var d = drawn(), ad = K.liste ? kAd : function (x) { return x; };
    if (K.liste) d = d.filter(function (id) { return kAd(id); });
    if (!d.length) { kdone.textContent = K.liste ? 'Her öğrenci bir kez çıkar. Herkes çıkınca baştan başlar.' : 'Her numara bir kez çıkar. Bitince baştan başlar.'; return; }
    kdone.innerHTML = '<b class="kbas">Çekilenler (' + d.length + ')</b><ol class="kliste">' +
      d.map(function (x) { return '<li>' + daHx(ad(x)) + '</li>'; }).join('') + '</ol>';
  }
  /* Gerçek rastgele: tarayıcının şifreleme üretecinden (yoksa Math.random) 0..n-1 */
  function rast(n) {
    try {
      var a = new Uint32Array(1), sinir = Math.floor(4294967296 / n) * n;
      do { crypto.getRandomValues(a); } while (a[0] >= sinir);
      return a[0] % n;
    } catch (e) { return Math.floor(Math.random() * n); }
  }
  /* koru: liste tazelendi, kutuda duran ad silinmez */
  function kModu(koru) {
    var isim = !!K.liste;
    kbox.classList.toggle('isimli', isim);
    kin.readOnly = isim;
    kin.parentNode.classList.toggle('kilitli', isim);
    if (isim) kin.value = K.mevcut;
    var not = kBaskaSube() ? 'Süren ders başka şubede; bu kura öğrencilerin ekranında görünmez.' : K.kaynak;
    kbilgi.hidden = !not; kbilgi.textContent = not; kbilgi.classList.toggle('kbos', isim && !K.liste.length);
    ksube.hidden = K.subeler.length < 2; kcek.classList.toggle('bos', isim && !K.liste.length);
    if (koru !== true) kSifir(); paintK(); tahtaDe('kura');
  }
  function kSifir() { knum.textContent = '?'; knum.classList.remove('kad', 'kcikti'); kson = { goster: null, cek: 0, liste: null }; }
  function bugun() {
    try { return new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/Istanbul' }); }
    catch (e) { var t = new Date(); return t.getFullYear() + '-' + ('0' + (t.getMonth() + 1)).slice(-2) + '-' + ('0' + t.getDate()).slice(-2); }
  }
  function sayfaKodu() {
    var m = (location.pathname.split('/').pop() || '').match(/^(?:tahta|ogrenci)-(.+)\.html$/);
    return m ? m[1] : daTahtaKodu();
  }
  /* Kuraya girenleri sunucudan okur (SQL 98) */
  function kSubeYukle(sb, id) {
    K.sube = id;
    return sb.rpc('kura_havuzu', { p_sube: id }).then(function (r) {
      if (K.sube !== id) return; // bu sırada başka şube seçildi
      var v = r.data; if (r.error || !v) throw r.error || new Error('Kura listesi yok');
      var l = v.ogrenciler, yok = l.filter(function (o) { return !o.giris; }).length; // yalnız yoklamadan gelen
      K.an = Date.now(); K.mevcut = v.mevcut;
      if (!v.mevcut) { K.liste = null; K.kaynak = 'Bu şubede öğrenci kaydı yok; numara kurası çekiliyor.'; return; }
      K.liste = l.map(function (o) { return { id: o.id, ad: o.ad }; }).sort(function (x, y) { return x.ad.localeCompare(y.ad, 'tr'); });
      K.kaynak = l.length ? (!yok ? 'Kurada derse giriş yapan ' + l.length + ' öğrenci var.'
          : yok === l.length ? 'Kurada bugünkü yoklamada gelen ' + l.length + ' öğrenci var.'
          : 'Kurada ' + l.length + ' öğrenci var: derse giriş yapanlar ve bugünkü yoklamada gelenler.')
        : v.derste ? 'Derse henüz giriş yapan yok. Öğrenciler giriş yapınca ya da bugünün yoklamasını işaretleyince adları burada çıkar.'
          : 'Şu an bu şubenin ders saati değil. Adlar, ders saatinde giriş yapılınca ya da bugünün yoklaması işaretlenince çıkar.';
    });
  }
  function kHata() { K.liste = null; K.kaynak = 'Sınıf listesi alınamadı; numara kurası çekiliyor.'; }
  /* Kutu açıkken liste tazelenir: sonradan giriş yapan eklenir, "yok" işaretlenen çıkar. Bağlantı koparsa eldeki liste kalır. */
  function kTaze() {
    if (K.soz) return K.soz;
    if (!K.yuklendi || !K.sube || spinning) return Promise.resolve();
    var id = K.sube, adli = !!K.liste;
    return K.soz = daSupa().then(function (sb) { return kSubeYukle(sb, id); }).then(function () { if (!spinning && K.sube === id) kModu(adli === !!K.liste); }, function () {})
      .then(function () { K.soz = null; });
  }
  setInterval(function () { if (!kp.hidden && !document.hidden) kTaze(); }, 15000);
  /* Son seçilen şube (bu sekmede): {id, an}. Seçimden sonra başka şubenin dersi başladıysa sayılmaz. */
  function kSecilen(id) {
    try {
      if (id) sessionStorage.setItem('kura-sube', JSON.stringify({ id: id, an: Date.now() }));
      else return JSON.parse(sessionStorage.getItem('kura-sube')) || {};
    } catch (e) { return {}; }
  }
  function kYukle() {
    if (K.yuklendi && !spinning && TA.ders && K.sube !== TA.ders) K.yuklendi = false; // ders süren şube, önceden açılan kuradan önde gelir
    if (K.yukleniyor) return K.ilk;
    if (K.yuklendi) return Promise.resolve();
    if (!DA.hazir || !DA.ben || !daAcik()) return Promise.resolve();
    K.yukleniyor = true;
    var sb, P = DA.profil || {}, istek = TA.ders || new URLSearchParams(location.search).get('sube');
    var onceki = kSecilen();
    return K.ilk = daSupa().then(function (s) {
      sb = s;
      return Promise.all([
        sb.from('subeler').select('id, ad, ders_id, ders_gunu, baslangic, guncel_oturum_id, kurum_id').eq('ogretmen_id', P.id || DA.ben.id).order('ad'),
        sayfaKodu() ? sb.from('oturumlar').select('id, ders_id').eq('kod', sayfaKodu()).maybeSingle() : Promise.resolve({ data: null }),
        istek ? sb.from('subeler').select('id, ad, ders_id, ders_gunu, baslangic, guncel_oturum_id').eq('id', istek).maybeSingle() : Promise.resolve({ data: null }),
        daKurumGetir(P),
        sb.rpc('kura_dersim')
      ]);
    }).then(function (a) {
      var simdi = (a[4] && a[4].data) || null; // şu an dersi olan şube
      var hepsi = a[0].data || [], l = daKurumSuz(a[3], P, hepsi, TA.ders ? '' : istek), ot = a[1].data, tek = a[2].data; // yalnız seçili kurumun şubeleri (6.35); süren dersin şubesi seçili kurumu değiştirmez
      if (!l.length && hepsi.length && !tek) K.kaynak = daKurumAd(a[3]) + ' kurumunda şuben yok; numara kurası çekiliyor. Kurumu ana sayfada sol menüden değiştirebilirsin.';
      if (ot) { var ayni = l.filter(function (x) { return x.ders_id === ot.ders_id; }); if (ayni.length) l = ayni; }
      if (tek && !l.some(function (x) { return x.id === tek.id; })) l.unshift(tek);
      K.subeler = l;
      if (!l.length) return;
      var gun = new Date().getDay() || 7;
      function gunu(x) { return x.ders_gunu || (x.baslangic ? (new Date(x.baslangic + 'T12:00:00').getDay() || 7) : 0); }
      var sec = (tek && tek.id) ||
        (l.some(function (x) { return x.id === onceki.id; }) && !(simdi && onceki.an < Date.parse(simdi.bas)) ? onceki.id : '') ||
        (simdi && l.some(function (x) { return x.id === simdi.sube_id; }) ? simdi.sube_id : '') ||
        ((l.find(function (x) { return gunu(x) === gun; }) || {}).id) ||
        ((ot && l.find(function (x) { return x.guncel_oturum_id === ot.id; })) || {}).id || l[0].id;
      ksel.innerHTML = l.map(function (x) { return '<option value="' + daHx(x.id) + '">' + daHx(x.ad) + '</option>'; }).join('');
      ksel.value = sec; kSecilen(sec);
      return kSubeYukle(sb, sec);
    }).catch(kHata).then(function () {
      K.yuklendi = true; K.yukleniyor = false; kModu();
    });
  }
  ksel.onchange = function () {
    var id = ksel.value; kSecilen(id);
    daSupa().then(function (sb) { return kSubeYukle(sb, id); }).catch(function () { if (K.sube === id) kHata(); }).then(function () { if (K.sube === id) kModu(); });
  };
  document.addEventListener('dahazir', function () { if (!kp.hidden) kYukle(); });
  var kb = tbtn('Kura', 'Kura çek');
  kb.onclick = function () { kp.hidden = !kp.hidden; paintK(); if (!kp.hidden) kYukle(); };
  /* --- sorunun sonundaki "Kura çek" düğmesi (6.4.3) ---
     Kutuyu açar ve tek basışla çeker. Kimin çıkacağına karışmaz: liste kYukle'den, çekiliş kutunun kendi "Çek" düğmesinden. */
  var soruDug = [];
  function kuraSor() {
    if (spinning) return;
    kp.hidden = false; paintK();
    kYukle().then(function cek() {
      if (kp.hidden) return;
      if (K.yukleniyor) { setTimeout(cek, 100); return; } // liste az önce istenmiş, daha gelmemiş
      kp.querySelector('.kdraw').click();
    });
  }
  stage.querySelectorAll('.slide .hand, .slide .qbig, .slide .note').forEach(function (p) {
    var y = p.textContent.trim();
    if (p.classList.contains('qbig') ? !/\?$/.test(y) : p.classList.contains('note') && !/^(Önce kura|Kura) çek/.test(y)) return;
    var b = mk('button', 'ksor', 'Kura çek'); b.type = 'button'; b.hidden = true;
    b.onclick = function () { b.blur(); kuraSor(); }; // odak düğmede kalırsa boşluk tuşu sayfayı çevirmek yerine ona da basar
    p.appendChild(document.createTextNode(' ')); p.appendChild(b); soruDug.push(b);
  });
  stage.querySelectorAll('.slide a[data-kahoot]').forEach(function (a) { soruDug.push(a); }); // Kahoot kartı da yalnız öğretmende (6.94)
  /* Kutu nereden kapanırsa kapansın (✕, dışına basma, Esc, oturumun kapanması) öğrencide de kapanır */
  new MutationObserver(function () { tahtaDe('kura'); if (!kp.hidden) kTaze(); }).observe(kp, { attributes: true, attributeFilter: ['hidden'] });
  kin.onchange = function () {
    if (K.liste) return;
    var n = Math.max(2, Math.min(60, parseInt(kin.value, 10) || 20)); kin.value = n; store('kura-n', n);
    setDrawn([]); kSifir(); paintK(); tahtaDe('kura');
  };
  /* kucuk konfeti: renkli parcalar kutunun ustunden dagilir */
  function konfeti() {
    var renk = ['#f59e0b', '#ef4444', '#3b82f6', '#10b981', '#a855f7', '#ec4899'];
    for (var k = 0; k < 36; k++) {
      var c = mk('i', 'kkonf');
      c.style.left = (10 + Math.random() * 80) + '%';
      c.style.background = renk[k % renk.length];
      c.style.setProperty('--dx', (Math.random() * 240 - 120) + 'px');
      c.style.animationDelay = (Math.random() * 0.25) + 's';
      kbox.appendChild(c);
      setTimeout(function (el) { return function () { el.remove(); }; }(c), 1800);
    }
  }
  function tik(f) {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      var o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime;
      o.frequency.value = f; o.connect(g); g.connect(actx.destination);
      g.gain.setValueAtTime(0.12, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.08); o.start(t); o.stop(t + 0.1);
    } catch (e) {}
  }
  var spinning = false;
  kp.addEventListener('click', function (e) {
    if (e.target === kp) { kp.hidden = true; return; }
    var b = e.target.closest('button'); if (!b) return;
    if (b.classList.contains('tx')) { kp.hidden = true; return; }
    if (b.classList.contains('kreset')) { if (spinning) return; setDrawn([]); kSifir(); paintK(); tahtaDe('kura'); return; }
    if (!b.classList.contains('kdraw') || spinning) return;
    /* Liste okunurken, boşsa ya da eskiyse önce yenisi beklenir, sonra çekilir */
    if (K.yukleniyor) { K.ilk.then(kCek); return; }
    if (K.liste && (!K.liste.length || Date.now() - K.an > 30000)) { kTaze().then(kCek); return; }
    kCek();
  });
  function kCek() {
    if (spinning || kp.hidden || (K.liste && !K.liste.length)) return;
    var d = drawn(), pool = [], hepsi, goster, k;
    if (K.liste) {
      hepsi = K.liste.map(function (x) { return x.id; });
      d = d.filter(function (id) { return hepsi.indexOf(id) >= 0; });
      goster = kAd;
    } else {
      var n = Math.max(2, Math.min(60, parseInt(kin.value, 10) || 20));
      hepsi = []; for (k = 1; k <= n; k++) hepsi.push(k);
      goster = function (x) { return x; };
    }
    pool = hepsi.filter(function (x) { return d.indexOf(x) < 0; });
    if (!pool.length) { d = []; pool = hepsi.slice(); }
    // Yeni tur başlarken bir önceki derste/turda ilk çıkan kişi yine ilk çıkmasın
    var sonKey = 'kura-ilk-' + (K.liste ? K.sube : 'no'), sonIlk = store(sonKey);
    if (!d.length && pool.length > 1) {
      var ayik = pool.filter(function (x) { return String(x) !== sonIlk; });
      if (ayik.length) pool = ayik;
    }
    var pick = pool[rast(pool.length)], adim = 0, son = K.liste ? 22 : 12;
    if (!d.length) store(sonKey, String(pick));
    kson = { goster: pick, cek: Date.now(), liste: d.concat([pick]) }; tahtaDe('kura'); // öğrencide de aynı anda dönsün
    try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.resume) actx.resume(); } catch (er) {}
    spinning = true; knum.classList.toggle('kad', !!K.liste); knum.classList.remove('kcikti'); knum.classList.add('spin');
    (function don() {
      adim++;
      if (adim < son) {
        knum.textContent = goster(hepsi[rast(hepsi.length)]);
        if (K.liste) tik(500 + adim * 15);
        setTimeout(don, K.liste ? 40 + adim * adim * 0.35 : 60);
        return;
      }
      knum.textContent = goster(pick); knum.classList.remove('spin');
      if (K.liste) { knum.classList.add('kcikti'); konfeti(); beep(1); }
      d.push(pick); setDrawn(d); kson.liste = null; paintK(); spinning = false;
    })();
  }

  /* --- kalem: js/kalem.js + css/kalem.css (MIMARI 6.4.2) ---
     Yalnız personele yüklenir (personelAraclari). Öğrencinin ders ekranına yalnız çizimi göstermek için iner (js/canli.js). */
  var kalem = null, kalemSoz = null, pb = tbtn('✎ Kalem', 'Kalemle çiz, yaz, şekil ekle');
  function kalemYukle() {
    if (kalemSoz) return kalemSoz;
    kalemSoz = new Promise(function (ok, no) {
      /* site.js'in ?v= eki kullanılır; build.py bu eki kalem dosyalarından da hesaplar */
      var sc = document.querySelector('script[src*="js/site.js"]'), kaynak = sc ? sc.src : 'js/site.js';
      var st = document.createElement('link'); st.rel = 'stylesheet'; st.href = kaynak.replace('js/site.js', 'css/kalem.css');
      document.head.appendChild(st);
      var el = document.createElement('script'); el.src = kaynak.replace('js/site.js', 'js/kalem.js');
      el.onload = function () { kalem = window.daKalemKur({ stage: stage, durum: function (on) { pb.classList.toggle('run', on); }, degisti: function () { tahtaDe('kalem'); } }); TA.kalem = kalem; ok(kalem); };
      el.onerror = function () { kalemSoz = null; el.remove(); st.remove(); no(new Error('Kalem yüklenemedi')); };
      document.head.appendChild(el);
    });
    return kalemSoz;
  }
  pb.onclick = function () {
    kalemYukle().then(function (k) { if (!daTahtaAracGorur()) return; k.acik() ? k.kapat() : k.ac(); },
      function () { pb.title = 'Kalem yüklenemedi. İnternet bağlantısını kontrol edip yeniden bas.'; });
  };

  /* Süre, kura ve kalem yalnız personelde (2026-12-22): öğrenci, girişsiz ziyaretçi ve Şef'in Öğrenci
     rolü (6.13) hiçbirini görmez. Karar daTahtaAracGorur'dan; oturum okununca yeniden bakılır. */
  function personelAraclari() {
    var p = daTahtaAracGorur();
    tb.hidden = kb.hidden = pb.hidden = !p;
    /* Canlı derste öğrencide düğme görünmez ama yeri durur: slayt tahtadakiyle aynı dizilsin, çizim kaymasın (6.47) */
    var iz = daIzle(), eski = soruDug.length && soruDug[0].hidden;
    soruDug.forEach(function (b) { b.hidden = !p && !iz; b.classList.toggle('yer', !p); });
    if (soruDug.length && eski !== soruDug[0].hidden) daSigdir();
    if (p) { kalemYukle().catch(function () {}); return; }
    if (timer) { stopT(); left = total; paintT(); }
    tp.hidden = kp.hidden = true; tp.classList.remove('big');
    if (kalem) { kalem.bosalt(); kalem.kapat(); }
  }
  personelAraclari();
  document.addEventListener('dahazir', personelAraclari);
  /* Oturum hiç okunamazsa dahazir gelmez; DA.hazir olunca bir kez daha bakılır. */
  (function bekle(n) { if (DA.hazir) personelAraclari(); else if (n) setTimeout(function () { bekle(n - 1); }, 250); })(60);

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (!kp.hidden) kp.hidden = true;
    else if (tp.classList.contains('big')) tp.classList.remove('big');
    else if (kalem && kalem.acik()) kalem.esc();
  });
}
