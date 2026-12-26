/* Ders Atölyesi · PolatCraft (polatcraft.html, SQL 65, docs/MIMARI.md 6.58)
   - Öğrenci (da_ogr_token): öğretmeni açınca şubesinin dünyasına girer (ogr_pc_*). Öğretmen kendi şubesinin dünyasını açar, girer, yönetir (ogt_pc_*).
   - Herkes: "Tek başına" dünyaları; yalnız bu tarayıcıda durur (localStorage da_pc_yerel_N), sunucuya gitmez, girişsiz ve yerel sınıfta da çalışır.
   - Eşleşme: saniyede bir tek RPC (…_es). Kendi yolum ve blok değişikliklerim gider, başkalarınınki gelir; arkadaşlar yaklaşık iki saniye geriden,
     ama akıcı görünür. Realtime kullanılmaz: ücretsiz sınır (saniyede 100 mesaj) 20 kişilik sınıfa yetmez, canlı ders ve satrançla ortaktır.
   - Yazışma yok; 6 hazır işaret var. Kan, silah, ölüm yok; hayvanlar sevilir. */
function initPolatcraft() {
  'use strict';
  var kok = document.getElementById('pc'), yuk = document.getElementById('pc-yuk'), YER = 'da_pc_yerel_', S = { kim: 'ziyaretci', sb: null, tok: '', durum: null, ogt: null, hata: '', yok: false };
  var ISARET = ['', 'Selam!', 'Süper oldu!', 'Yardım eder misin?', 'Buraya gelin!', 'Teşekkürler', 'Çok güldüm'];
  var AYAR = oku('da_pc_ayar') || {}, GOR = AYAR.gor || [Math.floor(Math.random() * 8), Math.floor(Math.random() * 7), 1 + Math.floor(Math.random() * 7), Math.floor(Math.random() * 7)];
  var CUBUK = AYAR.cubuk || [54, 16, 18, 17, 19, 20, 50, 48, 31];
  function oku(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function sakla(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function ayarSakla() { AYAR.gor = GOR; AYAR.cubuk = CUBUK; sakla('da_pc_ayar', AYAR); }
  function hx(s) { return daHx(s); }
  function rpc(ad, a) { return S.sb.rpc(ad, a || {}).then(function (r) { if (r.error) throw r.error; return r.data; }); }
  function yokMu(e) { return (e && e.code === 'PGRST202') || /Could not find the function|does not exist/i.test((e && e.message) || ''); }
  function kopuk(e) { return /Failed to fetch|NetworkError|Load failed|timeout|aborted/i.test((e && e.message) || ''); }
  function hataYaz(e) { return kopuk(e) ? 'İnternet bağlantısı yok. Yeniden deneniyor…' : (e && e.message) || String(e); }
  function sureYaz(sn) { var d = Math.ceil(sn / 60); return d >= 60 ? Math.floor(d / 60) + ' saat' + (d % 60 ? ' ' + d % 60 + ' dakika' : '') : d + ' dakika'; }

  /* ================================================================ BEKLEME SAYFASI */
  function gorunum() { return typeof daGorunumAktif === 'function' && daGorunumAktif(); }
  function kimlik() {
    try { S.tok = localStorage.getItem('da_ogr_token') || ''; } catch (e) {}
    if (!daAcik() || gorunum()) return Promise.resolve();
    if (S.tok) { S.kim = 'ogrenci'; return daSupa().then(function (sb) { S.sb = sb; }); }
    return daBen().then(function (r) { S.sb = DA._sb; if (r.ben && r.profil && r.profil.durum === 'aktif') S.kim = 'ogretmen'; });
  }
  var saat = null;
  function getir() {
    clearTimeout(saat); if (S.kim === 'ziyaretci' || OY || S.yok) return Promise.resolve();
    if (document.hidden) { saat = setTimeout(getir, 4000); return Promise.resolve(); }
    return (S.kim === 'ogrenci' ? rpc('ogr_pc_durum', { p_token: S.tok }).then(function (r) { S.durum = r; }) : rpc('ogt_pc_subeler').then(function (r) { S.ogt = r; }))
      .then(function () { S.hata = ''; }, function (e) { if (yokMu(e)) S.yok = true; else S.hata = hataYaz(e); }).then(function () { if (!OY) { ciz(); saat = setTimeout(getir, S.kim === 'ogrenci' ? 6000 : 9000); } });
  }
  kimlik().catch(function (e) { S.hata = hataYaz(e); }).then(function () { yuk.hidden = true; kok.hidden = false; ciz(); getir(); });

  var SON = '';
  function dunyaSec(ek) { return '<div class="pc-dunyalar">' + PC.DUNYA.map(function (d, i) { return '<button type="button" class="pc-dn" style="--r:' + d.renk + '" ' + ek + ' data-d="' + i + '"><b>' + hx(d.ad) + '</b><small>' + hx(d.soz) + '</small></button>'; }).join('') + '</div>'; }
  function ciz() {
    var h = '<section class="pc-bas"><canvas id="pc-afis" width="960" height="170" aria-hidden="true"></canvas><div><h1>PolatCraft</h1><p>Beş büyük dünya. Kur, keşfet, sınıfça yıldızları topla.</p></div></section>' +
      (S.hata ? '<p class="hmsg hata" role="alert">' + hx(S.hata) + '</p>' : '');
    if (S.kim === 'ogrenci' && !S.yok) h += ogrHtml(); else if (S.kim === 'ogretmen' && !S.yok) h += ogtHtml();
    h += '<section class="pkart"><h2>Tek başına oyna</h2><p class="note">Bu dünya yalnız bu bilgisayarda durur, kaldığın yerden devam edersin.</p>' + dunyaSec('data-is="yerel"') + '</section>' + karakterHtml() + nasilHtml();
    if (h === SON) return; SON = h; kok.innerHTML = h; afis(); yuzCiz();
  }
  function ogrHtml() {
    var d = S.durum; if (!d) return '<section class="pkart"><h2>Sınıfının dünyası</h2><p class="note">Yükleniyor…</p></section>';
    if (!d.kalan) return '<section class="pkart"><h2>Sınıfının dünyası</h2><p>Şu an kapalı. Öğretmenin açınca giriş düğmesi burada kendiliğinden çıkar.</p>' + (d.yildiz ? '<p class="note">Sınıfının bulduğu yıldız: <b>' + d.yildiz + ' / 100</b></p>' : '') + '</section>';
    return '<section class="pkart pc-acikk"><h2>Sınıfının dünyası açık</h2><p>' + (d.icerde ? '<b>' + d.icerde + ' arkadaşın</b> içeride. ' : '') + 'Bulunan yıldız: <b>' + d.yildiz + ' / 100</b>. Hangi dünyadan başlayalım?</p>' + dunyaSec('data-is="sinif"') + '</section>';
  }
  function ogtHtml() {
    var o = S.ogt; if (!o) return '<section class="pkart"><h2>Sınıf dünyaları</h2><p class="note">Yükleniyor…</p></section>';
    if (!o.subeler.length) return '<section class="pkart"><h2>Sınıf dünyaları</h2><p>Şuben olunca burada her sınıfın kendi dünyası çıkar.</p></section>';
    var pay = Math.min(100, Math.round(o.ay_bayt / o.ayar.ay_bayt * 100));
    return '<section class="pkart"><h2>Sınıf dünyaları</h2><p class="note">Süreyi seçince dünya açılır, öğrencilerin sayfasında giriş düğmesi çıkar. Yalnız o şubenin öğrencileri girer.</p><ul class="pc-sube">' + o.subeler.map(function (s) {
      return '<li' + (s.kalan ? ' class="acik"' : '') + '><div><b>' + hx(s.ad) + '</b><small>' + hx(s.kurum || '') + ' · ' + s.ogrenci + ' öğrenci · yıldız ' + s.yildiz + '/100</small>' + (s.kalan ? '<small class="pc-dur">Açık, ' + sureYaz(s.kalan) + ' kaldı · içeride ' + s.icerde + ' kişi</small>' : '') + '</div><div class="pc-dug">' +
        (s.kalan ? '<button type="button" class="btn primary" data-is="ogt-gir" data-s="' + hx(s.id) + '">Dünyaya gir</button><button type="button" class="btn" data-is="ac" data-dk="0" data-s="' + hx(s.id) + '">Kapat</button>'
          : '<span>Aç:</span>' + o.ayar.sure.map(function (d) { return '<button type="button" class="btn" data-is="ac" data-dk="' + d + '" data-s="' + hx(s.id) + '">' + d + ' dk</button>'; }).join('')) + '</div></li>';
    }).join('') + '</ul><p class="note">Bu ay kullanılan ücretsiz veri payı: %' + pay + '. Dolarsa sınıf dünyaları ay başına kadar açılmaz, sitenin kalanı etkilenmez.</p></section>';
  }
  function karakterHtml() {
    function sec(ad, i, l, f) { return '<div class="pc-sec"><span>' + ad + '</span>' + l.map(function (x, k) { return '<button type="button" class="' + f + (GOR[i] === k ? ' on' : '') + '" data-is="gor" data-i="' + i + '" data-k="' + k + '"' + (f === 'pc-rk' ? ' style="background:' + x + '" aria-label="' + ad + ' ' + (k + 1) + '"' : '') + ' aria-pressed="' + (GOR[i] === k) + '">' + (f === 'pc-rk' ? '' : hx(x)) + '</button>'; }).join('') + '</div>'; }
    return '<section class="pkart pc-kar"><h2>Karakterin</h2><div class="pc-kar-ic"><canvas id="pc-yuz" width="260" height="300" aria-hidden="true"></canvas><div>' + sec('Giysi', 0, GIYSI, 'pc-rk') + sec('Yüz', 1, YUZ, 'pc-rk') + sec('Saç ve şapka', 2, SAC, 'pc-yz') + sec('Saç rengi', 3, SACRENK, 'pc-rk') + '</div></div></section>';
  }
  function nasilHtml() {
    var T = [['Yürü', 'W A S D ya da ok tuşları'], ['Bak', 'Fare'], ['Kır', 'Sol tık'], ['Koy', 'Sağ tık'], ['Zıpla', 'Boşluk'], ['Uç', 'Boşluk iki kez; inmek için Shift'], ['Koş', 'Ctrl'], ['Blok seç', '1-9 ya da fare tekerleği'], ['Çanta', 'E'], ['Harita', 'M'], ['İşaret ver', 'T'], ['Kendini gör', 'V'], ['Geri al', 'Z'], ['Doldur', 'R; iki köşe seç, arası dolar'], ['Kapı aç', 'Kapıya sağ tık'], ['Fotoğraf', 'C'], ['Menü', 'Esc']];
    return '<section class="pkart"><h2>Nasıl oynanır</h2><dl class="pc-tus">' + T.map(function (t) { return '<div><dt>' + t[0] + '</dt><dd>' + t[1] + '</dd></div>'; }).join('') + '</dl><p class="note">Tablet, telefon ve akıllı tahtada: solda yürüme topuzu, ekranı sürükleyince bakış; dokununca blok koyar ya da kırar.</p></section>';
  }
  var GIYSI = ['#3f8ae2', '#dc463e', '#3f9f52', '#f08f30', '#8f50c9', '#f392c0', '#33bab4', '#f7d343', '#30333b', '#f5f6f8'], YUZ = ['#f6cfa8', '#e3ab7c', '#b9794c', '#80512f', '#8fc7f5', '#a5e08c', '#cfa6f2'],
    SAC = ['Yok', 'Kısa saç', 'Uzun saç', 'Kep', 'Taç', 'Kedi kulağı', 'Anten', 'Bere'], SACRENK = ['#33241c', '#7a4a26', '#e8b64a', '#c8452e', '#3a6fd8', '#e05a9c', '#4bab62', '#f5f6f8'];
  function afis() { // kendi bloklarımızdan küçük bir manzara; yazı solda, gökyüzünün üstünde
    var c = document.getElementById('pc-afis'); if (!c) return; var g = c.getContext('2d'), k = 28, d = g.createLinearGradient(0, 0, 0, 170); d.addColorStop(0, '#8cc6ee'); d.addColorStop(1, '#e3f3fa'); g.fillStyle = d; g.fillRect(0, 0, 960, 170);
    g.fillStyle = 'rgba(255,255,255,.85)'; [[560, 26, 56], [610, 20, 40], [860, 34, 44]].forEach(function (b) { g.beginPath(); g.ellipse(b[0], b[1], b[2], 10, 0, 0, 7); g.fill(); });
    var y = [1, 1, 1, 1, 1, 0, 0, 0, 1, 1, 1, 1, 2, 2, 1, 1, 2, 2, 3, 3, 2, 2, 1, 1, 0, 0, 1, 1, 2, 2, 3, 3, 2, 2, 2]; function b(ad, x, s) { g.drawImage(PCDoku.doku(ad), x * k, 170 - (s + 1) * k, k + 0.6, k + 0.6); }
    y.forEach(function (n, x) { if (n === 0) b('su', x, 0); for (var s = 0; s < n; s++) b(s === n - 1 ? 'cimen_yan' : 'toprak', x, s); });
    [[13, 2, 'yaprak'], [29, 2, 'pembe']].forEach(function (a) { b('govde', a[0], a[1]); [-1, 0, 1].forEach(function (i) { b(a[2], a[0] + i, a[1] + 1); }); b(a[2], a[0], a[1] + 2); });
    b('c_sari', 1, 1); b('ot', 3, 1); b('c_kirmizi', 9, 1); b('fener', 15, 1); b('kesme', 18, 3); b('cam', 18, 4); b('kesme', 19, 3); b('tugla', 19, 4); b('k_mavi', 22, 1); b('k_mor', 23, 1); b('yildiz', 26, 3); b('c_mavi', 27, 1); b('ot', 32, 2); b('c_sari', 33, 2);
  }
  function yuzCiz(t) { // karakterin önden görünüşü
    var c = t || document.getElementById('pc-yuz'); if (!c) return; var g = c.getContext('2d'), G = GIYSI[GOR[0]], Y = YUZ[GOR[1]], H = SACRENK[GOR[3]], s = GOR[2], K = '#2b2f3a'; g.clearRect(0, 0, 260, 300);
    function yk(x, y, w, h, r, f) { g.fillStyle = f; g.beginPath(); if (g.roundRect) g.roundRect(x - w, y - h, w * 2, h * 2, r); else g.rect(x - w, y - h, w * 2, h * 2); g.fill(); } function el(x, y, w, h, f) { g.fillStyle = f; g.beginPath(); g.ellipse(x, y, w, h, 0, 0, 7); g.fill(); }
    el(130, 285, 70, 9, 'rgba(20,40,70,.15)'); if (s === 2) { yk(80, 128, 14, 50, 12, H); yk(180, 128, 14, 50, 12, H); } yk(106, 272, 19, 14, 9, K); yk(154, 272, 19, 14, 9, K); yk(130, 214, 45, 54, 26, G); yk(130, 246, 46, 8, 4, K); el(130, 200, 10, 10, '#ffe28a'); el(66, 216, 16, 16, Y); el(194, 216, 16, 16, Y);
    if (s === 5) { g.fillStyle = H; [[88, 1], [172, -1]].forEach(function (q) { g.beginPath(); g.moveTo(q[0] - 20, 74); g.lineTo(q[0] - 4 * q[1], 26); g.lineTo(q[0] + 20, 62); g.fill(); }); } if (s === 6) { g.strokeStyle = K; g.lineWidth = 5; [108, 152].forEach(function (x) { g.beginPath(); g.moveTo(x, 66); g.lineTo(x, 24); g.stroke(); el(x, 20, 10, 10, H); }); }
    yk(130, 108, 56, 50, 30, Y); if (s === 1 || s === 2 || s === 5) yk(130, 70, 59, 24, 20, H); if (s === 3) { yk(130, 68, 59, 24, 20, H); yk(130, 91, 44, 6, 5, H); } if (s === 7) { yk(130, 68, 60, 28, 26, H); yk(130, 88, 62, 9, 8, '#fff'); el(130, 32, 15, 15, '#fff'); }
    if (s === 4) { g.fillStyle = '#ffd03e'; g.beginPath(); g.moveTo(82, 74); [82, 98, 114, 130, 146, 162, 178].forEach(function (x, i) { g.lineTo(x, i % 2 ? 56 : 30); }); g.lineTo(178, 74); g.fill(); }
    el(108, 112, 7, 11, K); el(152, 112, 7, 11, K); el(110, 108, 2.6, 2.6, '#fff'); el(154, 108, 2.6, 2.6, '#fff'); el(92, 130, 9, 5, 'rgba(255,120,120,.55)'); el(168, 130, 9, 5, 'rgba(255,120,120,.55)'); g.strokeStyle = '#9c3b3b'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.arc(130, 124, 11, 0.4, 2.74); g.stroke();
  }
  kok.addEventListener('click', function (e) {
    var b = e.target.closest('[data-is]'); if (!b) return; var is = b.dataset.is;
    if (is === 'gor') { GOR[+b.dataset.i] = +b.dataset.k; ayarSakla(); SON = ''; ciz(); return; }
    if (is === 'yerel') return basla({ tur: 'yerel' }, +b.dataset.d);
    if (is === 'sinif') return basla({ tur: 'ogrenci' }, +b.dataset.d);
    if (is === 'ogt-gir') return basla({ tur: 'ogretmen', sube: b.dataset.s }, 0);
    if (is === 'ac') { b.disabled = true; rpc('ogt_pc_ac', { p_sube: b.dataset.s, p_dk: +b.dataset.dk }).then(function (r) { S.ogt = r; S.hata = ''; }, function (x) { S.hata = hataYaz(x); }).then(function () { SON = ''; ciz(); }); }
  });

  /* ================================================================ SES (dosya yok, hepsi üretilir) */
  var SES = null, sesAcik = AYAR.ses !== 0;
  function sesHazir() { try { if (!SES) SES = new (window.AudioContext || window.webkitAudioContext)(); if (SES.state === 'suspended') SES.resume(); } catch (e) {} }
  function nota(f, t0, sure, g, tip) { if (!SES || !sesAcik || SES.state !== 'running') return; var t = SES.currentTime + (t0 || 0), o = SES.createOscillator(), k = SES.createGain(); o.type = tip || 'triangle'; o.frequency.value = f; k.gain.setValueAtTime(0.0001, t); k.gain.exponentialRampToValueAtTime(g || 0.12, t + 0.015); k.gain.exponentialRampToValueAtTime(0.0001, t + sure); o.connect(k); k.connect(SES.destination); o.start(t); o.stop(t + sure + 0.02); }
  function hisir(frek, sure, g) { if (!SES || !sesAcik || SES.state !== 'running') return; var n = SES.createBuffer(1, SES.sampleRate * sure, SES.sampleRate), v = n.getChannelData(0); for (var i = 0; i < v.length; i++) v[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / v.length, 3); var b = SES.createBufferSource(), s = SES.createBiquadFilter(), k = SES.createGain(); b.buffer = n; s.type = 'bandpass'; s.frequency.value = frek; s.Q.value = 0.9; k.gain.value = g; b.connect(s); s.connect(k); k.connect(SES.destination); b.start(); }
  var GAM = [261.6, 293.7, 329.6, 349.2, 392, 440, 493.9, 523.3];
  function blokSes(b, kir) { var t = PC.T[b], ad = (PC.B[b] || {}).kod || ''; if (/^k_|cam|buz/.test(ad)) { nota(kir ? 1200 : 1500, 0, 0.16, 0.05); nota(kir ? 1700 : 2100, 0.03, 0.14, 0.04); } hisir(/tahta|govde|palmiye|kitap/.test(ad) ? 420 : t === 2 || t === 5 || /cimen|kar|kum|bulut|saman/.test(ad) ? 2400 : 900, kir ? 0.16 : 0.09, kir ? 0.3 : 0.2); }

  /* ================================================================ OYUN */
  var FIKIR = [['Balıkçı evi', 'Göl kenarına küçük bir ev ve suya uzanan bir iskele yap.'], ['Gözetleme kulesi', 'Üç kat yüksek olsun. Yukarı basamakla çıkılsın.'], ['Köprü', 'İki tepeyi birbirine bağla. Kenarlarına korkuluk ve fener koy.'], ['Kütüphane', 'Kitaplıkları diz, ortaya okuma masası yap.'], ['Sera', 'Duvarları ve çatısı cam olsun, içine çiçek dik.'], ['Labirent', 'Duvarlar iki blok yüksek olsun. Çıkışa bir yıldız şekli yap.'],
    ['Ağaç ev', 'Büyük bir ağacın tepesine kur, sarmaşıkla tırmanılsın.'], ['Kendi adının ilk harfi', 'Uzaktan okunacak kadar büyük olsun.'], ['Müzik yolu', 'Nota taşlarını yan yana diz, üstünde yürüyünce ezgi çıksın.'], ['Simetrik saray', 'Ortadan çizgi çek; sağı ile solu birbirinin aynısı olsun.'], ['Yüzme havuzu', 'Kenarlarına mermer döşe, dibine renkli ışık koy.'], ['Zıplama parkuru', 'Zıplatan bloklarla ve hız yoluyla bir yarış pisti kur.'],
    ['Mahalle', 'Beş ev, bir yol ve bir park yap. Her evin kapısı olsun.'], ['Piksel resim', 'Renkli bloklarla duvara bir kalp ya da gülen yüz çiz.'], ['Yeraltı evi', 'Tepenin içini oy, tavanına kristal yerleştir.'], ['Deniz feneri', 'Kırmızı beyaz çizgili olsun, tepesinde ışık yansın.'], ['Tren istasyonu', 'Hız yolundan ray yap, iki durağı bağla.'], ['Hayvan bahçesi', 'Hayvanlar için gölgelik ve su yap.'], ['Saat kulesi', 'Dört yüzüne de saat çiz.'], ['Roket', 'Metal levhadan gövde, renkli bloktan alev yap.']];
  var OY = null;
  function basla(ag, dunya) {
    if (OY) return; sesHazir(); clearTimeout(saat);
    var kap = document.createElement('div'); kap.className = 'pc-oyun'; kap.innerHTML = '<canvas class="pc-tuval" tabindex="0" aria-label="PolatCraft oyun alanı"></canvas><div class="pc-adlar"></div><i class="pc-arti" aria-hidden="true"></i>' +
      '<div class="pc-ust"><div class="pc-bilgi" aria-live="off"></div><div class="pc-dgm"></div></div><div class="pc-hbr" role="status" aria-live="polite"></div><div class="pc-cubuk"></div>' +
      '<div class="pc-dok" hidden><div class="pc-topuz"><i></i></div><div class="pc-sag"><button type="button" data-t="uc">Uç</button><button type="button" data-t="kip"></button><button type="button" data-t="zipla">Zıpla</button><button type="button" data-t="in" hidden>İn</button></div></div>' +
      '<div class="pc-pan" hidden></div><div class="pc-yukle"><b>Dünya hazırlanıyor</b><span></span></div>';
    document.body.appendChild(kap); document.body.classList.add('pc-acik');
    try { OY = Oyun(kap, ag, dunya); } catch (e) { kap.remove(); document.body.classList.remove('pc-acik'); OY = null; S.hata = e.message === 'webgl' || /shader/.test(e.message) ? 'Bu tarayıcı 3 boyutlu çizimi açamadı. Chrome ya da Edge ile dene.' : e.message; if (window.DA_DENE) console.log('PC', e.stack); SON = ''; ciz(); getir(); }
    if (window.DA_DENE) window.DA_PC = OY;
  }

  function Oyun(kap, ag, ilkDunya) {
    var q = function (s) { return kap.querySelector(s); }, tuval = q('.pc-tuval'), pan = q('.pc-pan'), bilgi = q('.pc-bilgi'), hbr = q('.pc-hbr'), adlar = q('.pc-adlar'), dok = q('.pc-dok'), yukle = q('.pc-yukle');
    var kaba = window.matchMedia && matchMedia('(pointer:coarse)').matches, kalite = AYAR.kalite; if (kalite === undefined) kalite = (navigator.hardwareConcurrency || 4) <= 2 || (navigator.deviceMemory || 8) <= 4 || kaba ? 0 : 1;
    var M = PCMotor(tuval, { kalite: kalite, hazir: function () {}, koptu: function () { haber('Ekran kartı durdu, dünya yeniden açılıyor…'); setTimeout(function () { if (bitti) return; var d = O.dunya; bitir(); basla(ag, d); }, 600); } });
    var P = { x: 0, y: 60, z: 8, vx: 0, vy: 0, vz: 0, yon: 0, egim: -0.08, yerde: false, uc: false, suda: false }, O = { ag: ag, M: M, P: P, dunya: ilkDunya, no: 0, yapim: true, kisiler: {}, yildiz: [], bagli: true, hazir: false, kac: 1, elt: 1, gor3: false };
    var tus = {}, sec = 0, son = 0, bitti = false, panAd = '', cikiyor = false, dokun = false, kip = 'kir', fark = 0; // fark: sunucu saati - yerel saat
    function simdi() { return Date.now() + fark; }
    var hs = 0; function haber(m, sn) { hbr.textContent = m; hbr.classList.add('on'); clearTimeout(hs); hs = setTimeout(function () { hbr.classList.remove('on'); }, (sn || 3) * 1000); }

    /* ---------- tek başına: değişen bloklar bu tarayıcıda */
    var YD = null, ys = 0;
    function yerelAc(d) { YD = oku(YER + d); if (!YD || !YD.tohum) YD = { tohum: Math.floor(Math.random() * 1e9), d: {}, yildiz: [] }; M.dunyaAc(d, YD.tohum); O.yildiz = YD.yildiz; var l = []; Object.keys(YD.d).forEach(function (k) { var a = k.split(','), v = YD.d[k]; for (var i = 0; i < v.length; i += 2) l.push(+a[0] * 16 + (v[i] & 15), v[i] >> 8, +a[1] * 16 + (v[i] >> 4 & 15), v[i + 1]); }); M.koy(l, true); }
    function yerelYaz(l) { for (var i = 0; i < l.length; i += 4) { var k = (l[i] >> 4) + ',' + (l[i + 2] >> 4), n = l[i + 1] * 256 + (l[i + 2] & 15) * 16 + (l[i] & 15), v = YD.d[k] = YD.d[k] || [], j = -1; for (var a = 0; a < v.length; a += 2) if (v[a] === n) { j = a; break; } if (j < 0) v.push(n, l[i + 3]); else v[j + 1] = l[i + 3]; } yerelSakla(); }
    function yerelSakla() { clearTimeout(ys); ys = setTimeout(yerelHemen, 1500); }
    function yerelHemen() { clearTimeout(ys); if (!YD || ag.tur !== 'yerel') return; YD.yildiz = O.yildiz; YD.yer = [P.x, P.y, P.z, P.yon]; if (!sakla(YER + O.dunya, YD)) haber('Bu bilgisayarda yer kalmadı; son yaptıkların saklanamadı.', 6); }

    /* ---------- sınıf: eşleşme. Bölge ve eş istekleri sırayla gider, üst üste binmez */
    var sira = 0, sonT = 0, giden = [], bekleyen = [], yol = [], bolge = {}, isaret = 0, yilGon = null, kisiAn = 0, sonCagri = '', sonK = {}, hataSay = 0, ARA = 1000, esSaat = 0, tur = 0;
    function pc(ad, a) { a = a || {}; if (ag.tur === 'ogrenci') a.p_token = S.tok; else a.p_sube = ag.sube; return rpc((ag.tur === 'ogrenci' ? 'ogr' : 'ogt') + '_pc_' + ad, a); }
    function sinifAc(d) {
      var no = ++tur; clearTimeout(esSaat);
      return pc('gir', { p_dunya: d, p_gor: GOR.join('-') }).then(function (r) {
        if (bitti || no !== tur) return; O.no = r.no; fark = r.t - Date.now(); sonT = 0; sira = r.sira; O.yildiz = r.yildiz; O.yapim = r.yapim; O.kalan = r.kalan; O.kalanAn = Date.now(); bolge = {}; giden = []; bekleyen = []; yol = []; Object.keys(O.kisiler).forEach(function (n) { if (O.kisiler[n].et) O.kisiler[n].et.remove(); }); O.kisiler = {}; sonK = {};
        M.dunyaAc(d, r.tohum); yildizUygula(); dongu(no);
      });
    }
    function dongu(no) {
      if (bitti || no !== tur) return; var t0 = Date.now();
      if (document.hidden) { esSaat = setTimeout(function () { dongu(no); }, 1500); return; } // sekme arkadayken durur
      bolgeGetir().then(function () { return es(); }).then(function () { hataSay = 0; if (!O.bagli) { O.bagli = true; haber('Bağlantı geri geldi.'); } }, function (e) {
        if (no !== tur || bitti) return; hataSay++; bekleyen = giden.concat(bekleyen); giden = [];
        if (/Oturumun bitti|kapalı|yönetir/i.test(e.message || '')) return cik(e.message); if (hataSay > 1 && O.bagli) { O.bagli = false; haber('Bağlantı koptu. Oynamaya devam et, yeniden deneniyor…', 6); }
      }).then(function () { if (!bitti && no === tur) esSaat = setTimeout(function () { dongu(no); }, Math.max(60, (hataSay ? Math.min(8000, 1500 * hataSay) : bos() ? ARA * 3 : ARA) - (Date.now() - t0))); });
    }
    var sonGirdi = Date.now(); function bos() { return Date.now() - sonGirdi > 60000; }
    function bolgeGetir() {
      var R = M.RMAX * 16 + 16, l = [], a, b, x0 = Math.floor((P.x - R) / 128), x1 = Math.floor((P.x + R) / 128), z0 = Math.floor((P.z - R) / 128), z1 = Math.floor((P.z + R) / 128);
      for (a = x0; a <= x1; a++) for (b = z0; b <= z1; b++) if (!bolge[a + ',' + b] && l.length < 18) l.push(a, b);
      if (!l.length) return Promise.resolve();
      return pc('bolge', { p_b: l }).then(function (r) {
        var d = []; for (var i = 0; i < l.length; i += 2) bolge[l[i] + ',' + l[i + 1]] = 1;
        r.p.forEach(function (p) {
          function ekle(n, b) { d.push(p[0] * 16 + (n & 15), p[2] * 16 + (n >> 8), p[1] * 16 + (n >> 4 & 15), b); }
          if (/^\d+,/.test(p[3])) { var v = p[3].split(','); for (var i = 0; i < v.length; i += 2) ekle(+v[i], +v[i + 1]); } else { var s = atob(p[3]); for (i = 0; i < s.length; i++) if (s.charCodeAt(i) !== 255) ekle(i, s.charCodeAt(i)); }
        });
        if (d.length) M.koy(d, true); if (bekleyen.length) M.koy(bekleyen.slice());
      });
    }
    function yolYaz() { // en çok 5 örnek, 250 ms arayla; ilki tam, sonrakiler fark
      if (!yol.length) return ''; var l = yol.slice(-5), a = l[0], s = a.join(','); for (var i = 1; i < l.length; i++) s += ';' + (l[i][0] - l[i - 1][0]) + ',' + (l[i][1] - l[i - 1][1]) + ',' + (l[i][2] - l[i - 1][2]) + ',' + l[i][3];
      if (l.every(function (x) { return x.join() === a.join(); })) s = a.join(','); yol = l.slice(-1); return s;
    }
    function es() {
      giden = bekleyen.splice(0, 320); var y = yolYaz(), t0 = Date.now(), im = isaret, yg = yilGon; isaret = 0; if (!y) y = [Math.round(P.x * 10), Math.round(P.y * 10), Math.round(P.z * 10), 0].join(',');
      return pc('es', { p_sira: sira, p_t: sonT, p_yol: y, p_isaret: im, p_d: giden, p_yildiz: yg, p_yn: O.yildiz.length }).then(function (r) {
        giden = []; if (yilGon === yg) yilGon = null; if (r.kapali) return cik('Öğretmenin dünyayı kapattı. Yaptıkların saklandı.'); if (r.gir) { sinifAc(O.dunya); return; }
        var gel = Date.now(); fark = r.t - (t0 + gel) / 2; sonT = r.t; ARA = r.a || 1000; O.kac = r.kac; O.kalan = r.b; O.kalanAn = gel; O.sureMs = gel - t0;
        if (r.y !== O.yapim) { O.yapim = r.y; haber(r.y ? 'Yapım açıldı, kurabilirsin.' : 'Öğretmenin yapımı durdurdu. Şimdi keşif zamanı.', 5); }
        if (r.r) { uygula(r.r); if (O.yapim) haber('Bu değişiklik kabul edilmedi.'); }
        if (r.tazele) { bolge = {}; } else uygula(r.d, true); sira = r.s;
        if (r.yl) { O.yildiz = r.yl; yildizUygula(); }
        kisiIsle(r); if (r.c && r.c.an !== sonCagri) { sonCagri = r.c.an; cagrildim(r.c); }
      });
    }
    function uygula(d, efekt) {
      var kilit = {}, l = []; for (var i = 0; i < bekleyen.length; i += 4) kilit[bekleyen[i] + ',' + bekleyen[i + 1] + ',' + bekleyen[i + 2]] = 1;
      for (i = 0; i < d.length; i += 4) { if (kilit[d[i] + ',' + d[i + 1] + ',' + d[i + 2]]) continue; var es_ = M.blok(d[i], d[i + 1], d[i + 2]); if (M.var_(d[i], d[i + 2]) && es_ === d[i + 3]) continue; if (efekt && es_ && d[i + 3] === 0 && d.length < 120 && Math.hypot(d[i] - P.x, d[i + 2] - P.z) < 24) M.kir(d[i], d[i + 1], d[i + 2], es_); l.push(d[i], d[i + 1], d[i + 2], d[i + 3]); }
      if (l.length) M.koy(l);
    }
    function yildizUygula() { var l = []; O.yildiz.forEach(function (i) { var p = M.yildiz[i]; if (p) l.push(p[0], p[1], p[2], 0); }); if (l.length) M.koy(l); }
    function kisiIsle(r) {
      var var_ = {}, yeni = false; r.n.forEach(function (n) { var_[n] = 1; if (!O.kisiler[n]) { O.kisiler[n] = { no: n, ad: '', gor: [0, 0, 1, 0], o: [] }; yeni = true; } if (!O.kisiler[n].ad) yeni = true; });
      Object.keys(O.kisiler).forEach(function (n) { if (!var_[n]) { var e = O.kisiler[n].et; if (e) e.remove(); delete O.kisiler[n]; } });
      r.k.forEach(function (k) {
        var p = O.kisiler[k[0]], t = r.t - k[1]; if (!p || Math.abs((sonK[k[0]] || 0) - t) < 3 || !k[2]) return; sonK[k[0]] = t; var s = k[2].split(';'), x = 0, y = 0, z = 0;
        s.forEach(function (e, i) { e = e.split(',').map(Number); if (i) { x += e[0]; y += e[1]; z += e[2]; } else { x = e[0]; y = e[1]; z = e[2]; } var tt = t - (s.length - 1 - i) * 250, L = p.o[p.o.length - 1]; if (!L || tt > L.t + 20) p.o.push({ t: tt, x: x / 10, y: y / 10, z: z / 10, a: e[3] / 40.58 }); });
        if (p.o.length > 40) p.o.splice(0, p.o.length - 40); if (k[3]) { p.isaret = k[3]; p.isaretAn = Date.now(); nota(880, 0, 0.12, 0.06); }
      });
      if (yeni && Date.now() - kisiAn > 2500) kisileriGetir();
    }
    function kisileriGetir() { kisiAn = Date.now(); return pc('kisiler').then(function (l) { O.liste = l; l.forEach(function (k) { var p = O.kisiler[k.no]; if (p) { p.ad = k.ad; p.ogretmen = k.ogretmen; p.gor = (k.gor || '0-0-1-0').split('-').map(Number); } }); return l; }); }
    function yerAl(p, t) { // t anındaki yer, iki örnek arasında
      var o = p.o; if (!o.length) return null; while (o.length > 2 && o[1].t < t) o.shift(); var a = o[0], b = o[1]; if (!b || t <= a.t) return a; var u = Math.min(1, (t - a.t) / Math.max(1, b.t - a.t)); if (Math.hypot(b.x - a.x, b.z - a.z) > 12) return u < 0.5 ? a : b;
      var da = b.a - a.a; da -= Math.round(da / 6.2832) * 6.2832; return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, z: a.z + (b.z - a.z) * u, a: a.a + da * u };
    }
    function cagrildim(c) { haber('Öğretmenin herkesi yanına çağırdı.', 4); git({ dunya: c.dunya, x: c.x + 0.5 + (Math.random() - 0.5) * 3, y: c.y, z: c.z + 0.5 + (Math.random() - 0.5) * 3 }); }

    /* ---------- dünya değiştir, ışınlan */
    var varis = null;
    function dunyaAc(d, yer) {
      yerelHemen(); gecmis = []; if (O.doldur) doldurDegis(false); O.dunya = d; O.hazir = false; varis = yer || null; P.vx = P.vy = P.vz = 0; yuklemeGoster(true); O.gecis = Date.now();
      if (ag.tur === 'yerel') { yerelAc(d); if (!yer && YD.yer) varis = { x: YD.yer[0], y: YD.yer[1], z: YD.yer[2], yon: YD.yer[3] }; } else sinifAc(d).catch(function (e) { cik(hataYaz(e)); });
      if (!varis) varis = { x: (Math.random() - 0.5) * 6, y: PC.ORTA + 1, z: 7 + Math.random() * 2, yon: 0 }; yerles(varis);
    }
    function yerles(v) { P.x = v.x; P.y = v.y; P.z = v.z; P.vx = P.vy = P.vz = 0; if (v.yon !== undefined) P.yon = v.yon; if (v.uc !== undefined) P.uc = v.uc; O.sabit = true; }
    function git(v) { if (v.dunya !== undefined && v.dunya !== O.dunya) return dunyaAc(v.dunya, v); if (v.y === undefined) v.y = Math.max(M.ur.yuzey(Math.floor(v.x), Math.floor(v.z)), PC.DENIZ) + 2; yerles(v); panelKapat(); }
    function yuklemeGoster(a) { yukle.hidden = !a; if (a) yukle.querySelector('span').textContent = PC.DUNYA[O.dunya].ad; }

    /* ---------- hareket ve çarpışma */
    var EN = 0.3, BOY = 1.62, GOZ = 1.44;
    function doluMu(x, y, z, uclar) { var var_ = false; // uclar: değilen kutuların en üstü ve en altı
      for (var a = Math.floor(x - EN); a <= Math.floor(x + EN); a++) for (var b = Math.floor(y); b <= Math.floor(y + BOY); b++) for (var c = Math.floor(z - EN); c <= Math.floor(z + EN); c++) { var k = PC.kutu(M.blok(a, b, c)); if (k && x + EN > a + k[0] && x - EN < a + k[3] && y + BOY > b + k[1] && y < b + k[4] && z + EN > c + k[2] && z - EN < c + k[5]) { if (!uclar) return true; var_ = true; uclar.ust = Math.max(uclar.ust, b + k[4]); uclar.alt = Math.min(uclar.alt, b + k[1]); } } return var_; }
    function kapida() { for (var i = 0; i < 2; i++) if (PC.T[M.blok(Math.floor(P.x), Math.floor(P.y + 0.1) + i, Math.floor(P.z))] === 9) return M.blok(Math.floor(P.x), Math.floor(P.y + 0.1) + i, Math.floor(P.z)); return 0; }
    function adim(dt) {
      var uc_;
      var B = function (y) { return M.blok(Math.floor(P.x), Math.floor(P.y + y), Math.floor(P.z)); };
      if (!M.var_(Math.floor(P.x), Math.floor(P.z))) return; // zemini gelmeden düşme
      if (!P.uc && !O.sabit && doluMu(P.x, P.y, P.z, uc_ = { ust: -99, alt: 999 }) && kapida()) { var ek = kapida() === 70 ? 'z' : 'x'; P[ek] += (P[ek] - Math.floor(P[ek]) < 0.5 ? -1 : 1) * dt * 4; } // üstüne kapı kapanan oyuncu yana kayar
      else if (!P.uc && !O.sabit && uc_ && uc_.ust > -99) P.y = Math.min(Math.floor(P.y) + 1, Math.max(uc_.ust, P.y)) + 0.0001; // üstüne blok gelen oyuncu yukarı çıkar
      if (O.sabit) { O.sabit = false; for (var n = 0; n < 60 && doluMu(P.x, P.y, P.z); n++) P.y += 1; }
      var bb = B(0.1), t0 = PC.T[bb], t1 = PC.T[B(0.9)], su = t0 === 3 || t1 === 3, tirman = t0 === 7 || t1 === 7, alt = B(-0.1), g = PC.DUNYA[O.dunya].yer; P.suda = PC.T[B(GOZ)] === 3;
      var ix = (tus.sag ? 1 : 0) - (tus.sol ? 1 : 0) + tz.x, iz = (tus.geri ? 1 : 0) - (tus.ileri ? 1 : 0) + tz.y, L = Math.hypot(ix, iz); if (L > 1) { ix /= L; iz /= L; }
      var hiz = (tus.kos || (tz.y < -0.95)) ? 6.6 : 4.5; if (P.uc) hiz = tus.kos ? 22 : 12; else if (su) hiz = 3; if (!P.uc && P.yerde && alt === 32) hiz *= 2.4;
      var c = Math.cos(P.yon), s = Math.sin(P.yon), hx_ = (ix * c + iz * s) * hiz, hz = (-ix * s + iz * c) * hiz, iv = P.uc ? 8 : P.yerde ? (alt === 9 ? 1.6 : 14) : 5; iv = Math.min(1, iv * dt);
      P.vx += (hx_ - P.vx) * iv; P.vz += (hz - P.vz) * iv;
      if (P.uc) P.vy += (((tus.zipla ? 1 : 0) - (tus.in_ ? 1 : 0)) * 9 - P.vy) * Math.min(1, 9 * dt);
      else if (tirman) P.vy = tus.zipla || iz < -0.1 ? 3.2 : tus.in_ ? -3 : Math.max(P.vy * 0.8, -1.4);
      else if (su) { P.vy += (tus.zipla ? 9 : -5) * dt; P.vy *= 1 - Math.min(1, 2.4 * dt); if (tus.zipla && PC.T[B(0.9)] !== 3) P.vy = Math.max(P.vy, 5.4); }
      else { P.vy -= 25 * g * dt; if (P.vy < -46) P.vy = -46; if (tus.zipla && P.yerde) { P.vy = g < 0.5 ? 6.4 : 8.1; P.yerde = false; } }
      if (P.yerde && alt === 31 && !tus.in_) { P.vy = g < 0.5 ? 11 : 17; P.yerde = false; nota(220, 0, 0.1, 0.1, 'sine'); nota(440, 0.06, 0.16, 0.1, 'sine'); }
      var once = P.vy, m = Math.max(1, Math.ceil(Math.max(Math.abs(P.vx), Math.abs(P.vy), Math.abs(P.vz)) * dt / 0.24)), h = dt / m; P.yerde = false;
      for (var i = 0; i < m; i++) {
        P.y += P.vy * h; if (doluMu(P.x, P.y, P.z, uc_ = { ust: -99, alt: 999 })) { var ey = P.y; if (P.vy < 0) { P.y = uc_.ust + 0.0001; if (P.y - ey > 0.6 || doluMu(P.x, P.y, P.z)) P.y = ey - P.vy * h; P.yerde = true; } else { P.y = uc_.alt - BOY - 0.0001; if (ey - P.y > 0.6 || doluMu(P.x, P.y, P.z)) P.y = ey - P.vy * h; } P.vy = 0; }
        var en = false; P.x += P.vx * h; if (doluMu(P.x, P.y, P.z)) { P.x -= P.vx * h; en = true; if (!basamak(P.vx * h, 0)) P.vx = 0; }
        P.z += P.vz * h; if (doluMu(P.x, P.y, P.z)) { P.z -= P.vz * h; en = true; if (!basamak(0, P.vz * h)) P.vz = 0; }
      }
      if (P.yerde && P.uc && tus.in_) P.uc = false; if (P.yerde && once < -9) hisir(300, 0.12, Math.min(0.5, -once / 50));
      var K = PC.YARI - 1; P.x = Math.max(-K, Math.min(K, P.x)); P.z = Math.max(-K, Math.min(K, P.z)); if (P.y > 180) P.y = 180;
      if (P.y < -18) { haber('Düştün! Başlangıç meydanına döndün.'); yerles({ x: 0, y: PC.ORTA + 1, z: 8, yon: 0 }); }
      // adım sesi, nota taşı
      var yy = Math.hypot(P.vx, P.vz); O.hiz = P.yerde ? yy / 4.5 : 0; O.yurume = (O.yurume || 0) + (P.yerde ? yy * dt : 0); if (O.yurume > 2.1) { O.yurume = 0; hisir(PC.T[alt] === 1 ? 700 : 1800, 0.05, 0.07); }
      var an = P.yerde && alt === 33 ? Math.floor(P.x) + ',' + Math.floor(P.z) : ''; if (an && an !== O.notaAn) nota(GAM[(Math.floor(P.x) + Math.floor(P.z)) & 7], 0, 0.5, 0.16); O.notaAn = an;
      // geçit: içine girince o dünyaya gider
      var gc = PC.T[B(0.2)] === 6 ? B(0.2) : PC.T[B(1)] === 6 ? B(1) : 0; if (gc && Date.now() - O.gecis > 2500) { [523, 659, 784, 1047].forEach(function (f, i) { nota(f, i * 0.07, 0.3, 0.08); }); dunyaAc(gc - 42); }
    }
    function basamak(dx, dz) { // bir blokluk basamağı kendiliğinden çıkar
      if (!P.uc && P.yerde) { var u = { ust: -99, alt: 999 }; if (doluMu(P.x + dx, P.y, P.z + dz, u) && u.ust - P.y < 0.52 && !doluMu(P.x + dx, P.y + 0.52, P.z + dz)) { O.kayma = (O.kayma || 0) + Math.max(0, u.ust - P.y); P.y = Math.max(P.y, u.ust) + 0.0001; P.x += dx; P.z += dz; return true; } } // yarım basamak: zıplamadan çıkılır
      if (P.uc || !(P.yerde || PC.T[M.blok(Math.floor(P.x), Math.floor(P.y + 0.1), Math.floor(P.z))] === 3) || AYAR.basamak === 0) return false;
      if (doluMu(P.x, P.y + 1.02, P.z) || doluMu(P.x + dx * 2, P.y + 1.02, P.z + dz * 2)) return false; if (P.vy <= 0) P.vy = PC.DUNYA[O.dunya].yer < 0.5 ? 5 : 7.4; P.yerde = false; return true;
    }

    /* ---------- hedef blok, kır, koy */
    function isin(egim, yon) {
      var dx = -Math.sin(yon) * Math.cos(egim), dy = Math.sin(egim), dz = -Math.cos(yon) * Math.cos(egim), x = P.x, y = P.y + GOZ, z = P.z, X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), sx = dx > 0 ? 1 : -1, sy = dy > 0 ? 1 : -1, sz = dz > 0 ? 1 : -1, n = [0, 0, 0];
      var tx = dx ? ((sx > 0 ? X + 1 : X) - x) / dx : 1e9, ty = dy ? ((sy > 0 ? Y + 1 : Y) - y) / dy : 1e9, tz_ = dz ? ((sz > 0 ? Z + 1 : Z) - z) / dz : 1e9, t = 0;
      while (t < 7) { if (tx < ty && tx < tz_) { X += sx; t = tx; tx += Math.abs(1 / dx); n = [-sx, 0, 0]; } else if (ty < tz_) { Y += sy; t = ty; ty += Math.abs(1 / dy); n = [0, -sy, 0]; } else { Z += sz; t = tz_; tz_ += Math.abs(1 / dz); n = [0, 0, -sz]; } var b = M.blok(X, Y, Z); if (b && PC.T[b] === 8 && t < 7 && y + dy * t - Y > 0.5) { var t5 = dy < 0 ? (Y + 0.5 - y) / dy : 99; if (t5 < Math.min(tx, ty, tz_, 7)) return { x: X, y: Y, z: Z, n: [0, 1, 0], b: b, u: t5 }; continue; }
        if (b && PC.T[b] !== 3 && t < 7 && Y >= 0) return { x: X, y: Y, z: Z, n: n, b: b, u: t }; } return null;
    }
    function korunur(x, z) { return x >= -PC.KORU && x <= PC.KORU && z >= -PC.KORU && z <= PC.KORU; }
    var gecmis = [], sonCok = 0;
    function degistir(l, unut) {
      if (!unut) { var e = []; for (var j = 0; j < l.length; j += 4) e.push(l[j], l[j + 1], l[j + 2], M.blok(l[j], l[j + 1], l[j + 2]), l[j + 3]); gecmis.push(e); if (gecmis.length > 40) gecmis.shift(); }
      M.koy(l); if (ag.tur === 'yerel') yerelYaz(l); else { for (var i = 0; i < l.length; i++) bekleyen.push(l[i]); } }
    function izin(h, x, z) { if (!O.yapim) { haber('Yapım şu an kapalı.'); return false; } if (korunur(x, z)) { haber('Başlangıç meydanı herkesindir, değiştirilemez.'); return false; } if (Math.abs(x + 0.5) > PC.YARI || Math.abs(z + 0.5) > PC.YARI) { haber('Dünyanın kenarındasın.'); return false; } if (bekleyen.length > 1200) { haber('Biraz bekle, yaptıkların sınıfa gönderiliyor.'); return false; } return true; }
    function cokHazir(n) { if (ag.tur === 'yerel' || n < 40) return true; if (Date.now() - sonCok < 4500) { haber('Birkaç saniye bekle, yaptıkların sınıfa gönderiliyor.'); return false; } sonCok = Date.now(); return true; } // sunucu 10 saniyede 500 blok alır
    function geriAl() { // kendi son işim; araya başkasının bloğu girdiyse ona dokunmaz
      if (!O.yapim) return haber('Yapım şu an kapalı.'); var e = gecmis[gecmis.length - 1]; if (!e) return haber('Geri alınacak bir şey yok.'); if (!cokHazir(e.length / 5)) return; gecmis.pop();
      var l = []; for (var i = 0; i < e.length; i += 5) if (M.var_(e[i], e[i + 2]) && M.blok(e[i], e[i + 1], e[i + 2]) === e[i + 4] && PC.koyulur(e[i + 3])) l.push(e[i], e[i + 1], e[i + 2], e[i + 3]);
      if (!l.length) return haber('Orası sonradan değişmiş, geri alınmadı.'); degistir(l, true); nota(330, 0, 0.12, 0.08); haber('Son yaptığın geri alındı.', 1.6);
    }
    /* Doldur: iki köşe seçilir, arası seçili blokla dolar */
    var EN_COK = 150, kose = null; O.doldur = false;
    function doldurDegis(a) { O.doldur = a === undefined ? !O.doldur : a; kose = null; q('[data-p=doldur]').classList.toggle('on', O.doldur); if (a === undefined) haber(O.doldur ? 'Doldur açık: ilk köşeye blok koy, sonra karşı köşeye.' : 'Doldur kapandı.', O.doldur ? 5 : 2); if (O.doldur && dokun && kip === 'kir') { kip = 'koy'; dokGuncel(); } }
    function kutuAl(a, b) { var k = [0, 1, 2].map(function (i) { return Math.min(a[i], b[i]); }), n = [0, 1, 2].map(function (i) { return Math.abs(a[i] - b[i]) + 1; }); return k.concat(n); }
    function doldurKoy(b, y) {
      if (PC.T[b] > 8 || PC.T[b] === 5 || PC.T[b] === 7) return haber('Bu blok tek tek konur. Doldurmak için başka blok seç.');
      if (!kose) { kose = y; nota(660, 0, 0.1, 0.08); return haber('Şimdi karşı köşeyi seç.', 4); }
      var k = kutuAl(kose, y), n = k[3] * k[4] * k[5], l = []; if (n > EN_COK) return haber('Çok büyük: ' + n + ' blok. Bir seferde en çok ' + EN_COK + '.', 4);
      for (var c = k[1]; c < k[1] + k[4]; c++) for (var a = k[0]; a < k[0] + k[3]; a++) for (var d = k[2]; d < k[2] + k[5]; d++) {
        var v = M.blok(a, c, d); if (!M.var_(a, d) || (v && PC.T[v] !== 3 && (PC.T[v] !== 5 || v === 41)) || korunur(a, d) || Math.abs(a + 0.5) > PC.YARI || Math.abs(d + 0.5) > PC.YARI) continue;
        if (PC.dolu(b) && a + 1 > P.x - EN && a < P.x + EN && d + 1 > P.z - EN && d < P.z + EN && c + 1 > P.y && c < P.y + BOY) continue; l.push(a, c, d, b);
      }
      if (!l.length) return haber('Burada dolacak boş yer yok.'); if (!cokHazir(l.length / 4)) return; kose = null; blokSes(b, false); degistir(l); haber(l.length / 4 + ' blok kondu. Beğenmezsen Geri al.', 3);
    }
    function kapiCevir(h) { var l = [], y = h.y; while (PC.T[M.blok(h.x, y - 1, h.z)] > 8) y--; for (; PC.T[M.blok(h.x, y, h.z)] > 8; y++) { var b = M.blok(h.x, y, h.z); l.push(h.x, y, h.z, PC.T[h.b] === 9 ? b | 1 : b & ~1); } degistir(l, true); nota(PC.T[h.b] === 9 ? 330 : 247, 0, 0.09, 0.1); hisir(500, 0.1, 0.25); }
    function hayvanSec(h) { // bakılan hayvan (kısa uzaklıkta)
      var dx = -Math.sin(P.yon) * Math.cos(P.egim), dy = Math.sin(P.egim), dz = -Math.cos(P.yon) * Math.cos(P.egim), en = null; (O.hayvan || []).forEach(function (a) { var x = a.x - P.x, y = a.y + 0.4 - P.y - GOZ, z = a.z - P.z, t = x * dx + y * dy + z * dz; if (t < 0 || t > 4.5 || (h && t > h.u + 0.3)) return; if (Math.hypot(x - dx * t, y - dy * t, z - dz * t) < 0.55) en = a; }); return en;
    }
    function sev(a) { O.sevilen = { no: a.no, an: Date.now() }; nota(900, 0, 0.1, 0.08, 'sine'); nota(1250, 0.09, 0.16, 0.08, 'sine'); }
    function kir(h) {
      O.elt = 0; var a = hayvanSec(h); if (a) return sev(a); if (!h) return; if (h.b === 41) return yildizAl(h); if (h.b === 1 || PC.T[h.b] === 6 || !izin(h, h.x, h.z)) return;
      var l = [h.x, h.y, h.z, 0], u = M.blok(h.x, h.y + 1, h.z); if (PC.T[u] === 5 && u !== 41) l.push(h.x, h.y + 1, h.z, 0); if (PC.T[h.b] > 8) [-1, 1].forEach(function (i) { if (PC.T[M.blok(h.x, h.y + i, h.z)] > 8) l.push(h.x, h.y + i, h.z, 0); }); if (u === 41) return haber('Önce yıldızı al.'); M.kir(h.x, h.y, h.z, h.b); blokSes(h.b, true); degistir(l);
    }
    function koy(h) {
      O.elt = 0; var a = hayvanSec(h); if (a) return sev(a); if (!h) return; if (h.b === 41) return yildizAl(h); if (h.b === 33 && !tus.in_) { nota(GAM[(h.x + h.z) & 7], 0, 0.5, 0.16); return; }
      if (PC.T[h.b] > 8 && !tus.in_) { if (izin(h, h.x, h.z)) kapiCevir(h); return; }
      if (!O.doldur && PC.T[h.b] === 8 && CUBUK[sec] === h.b && h.n[1] === 1) { if (izin(h, h.x, h.z) && !doluMu(P.x, P.y + 0.5, P.z)) { if (P.yerde && Math.abs(P.x - h.x - 0.5) < 0.8 && Math.abs(P.z - h.z - 0.5) < 0.8 && P.y < h.y + 1) P.y = h.y + 1.001; blokSes(h.b, false); degistir([h.x, h.y, h.z, TAMI[h.b]]); } return; } // iki yarım bir tam eder
      var b = CUBUK[sec], bitki = PC.T[h.b] === 5, x = h.x + (bitki ? 0 : h.n[0]), y = h.y + (bitki ? 0 : h.n[1]), z = h.z + (bitki ? 0 : h.n[2]); if (!b || y < 1 || y > PC.BOY - 2 || !izin(h, x, z)) return; var v = M.blok(x, y, z); if (v && PC.T[v] !== 3 && PC.T[v] !== 5) return;
      if (O.doldur) return doldurKoy(b, [x, y, z]);
      if (b === 70) { var us = M.blok(x, y + 1, z); if (y > PC.BOY - 3 || us === 41 || (us && PC.T[us] !== 3 && PC.T[us] !== 5)) return haber('Kapı iki blok yüksek yer ister.'); if (x + 1 > P.x - EN && x < P.x + EN && z + 1 > P.z - EN && z < P.z + EN && Math.abs(P.y - y) < 1.8) return haber('Kapıyı koymak için biraz geri çekil.'); var kb = Math.abs(Math.cos(P.yon)) > 0.707 ? 70 : 72; blokSes(16, false); return degistir([x, y, z, kb, x, y + 1, z, kb]); }
      if (PC.dolu(b) && x + 1 > P.x - EN && x < P.x + EN && z + 1 > P.z - EN && z < P.z + EN && y + 1 > P.y && y < P.y + BOY) { if (h.n[1] === 1 && P.vy <= 0.1 && !doluMu(P.x, P.y + 1.01, P.z)) P.y = y + 1.001; else return; }
      if (PC.T[b] === 5 && (!PC.dolu(M.blok(x, y - 1, z)) || PC.T[M.blok(x, y - 1, z)] > 7)) return haber('Bitkiler yere dikilir.'); blokSes(b, false); degistir([x, y, z, b]);
    }
    function yildizAl(h) { var i = M.yildiz.findIndex(function (p) { return p[0] === h.x && p[1] === h.y && p[2] === h.z; }); if (i < 0 || O.yildiz.indexOf(i) >= 0) return; O.yildiz = O.yildiz.concat(i); M.koy([h.x, h.y, h.z, 0]); M.kutla(h.x + 0.5, h.y + 0.5, h.z + 0.5); [523, 659, 784, 1047, 1319].forEach(function (f, k) { nota(f, k * 0.09, 0.4, 0.12); }); haber('Yıldız taşı bulundu! Bu dünyada ' + O.yildiz.length + ' / 20', 5); if (ag.tur === 'yerel') yerelSakla(); else yilGon = i; }
    var TAMI = { 66: 16, 67: 18, 68: 17, 69: 6, 76: 74 }, basili = 0, sonIs = 0;
    function isYap(ne) { var h = isin(P.egim, P.yon); if (ne === 1) kir(h); else if (ne === 2) koy(h); else if (h && PC.koyulur(h.b)) { CUBUK[sec] = PC.T[h.b] > 8 ? 70 : h.b; ayarSakla(); cubukCiz(); } sonIs = performance.now(); }

    /* ---------- girdi: klavye, fare, dokunma */
    var TUS = { KeyW: 'ileri', ArrowUp: 'ileri', KeyS: 'geri', ArrowDown: 'geri', KeyA: 'sol', ArrowLeft: 'sol', KeyD: 'sag', ArrowRight: 'sag', Space: 'zipla', ShiftLeft: 'in_', ShiftRight: 'in_', ControlLeft: 'kos', ControlRight: 'kos' }, sonBosluk = 0, tz = { x: 0, y: 0, id: null };
    function kilitli() { return document.pointerLockElement === tuval; }
    function ucDegis() { P.uc = !P.uc; P.vy = 0; haber(P.uc ? 'Uçuyorsun. Boşluk yükseltir, Shift indirir.' : 'Uçmayı bıraktın.', 2); dokGuncel(); }
    function tusBas(e) {
      if (bitti || document.getElementById('da-canli') || (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName))) return; sonGirdi = Date.now(); var t = TUS[e.code];
      if (panAd) { if (e.code === 'Escape' || (e.code === 'KeyE' && panAd === 'canta') || (e.code === 'KeyM' && panAd === 'harita')) { e.preventDefault(); panelKapat(true); } return; }
      if (e.code === 'KeyZ') { e.preventDefault(); if (!e.repeat) geriAl(); return; }
      if (t) { e.preventDefault(); if (t === 'zipla' && !e.repeat) { var s = performance.now(); if (s - sonBosluk < 300) { ucDegis(); sonBosluk = 0; } else sonBosluk = s; } tus[t] = true; return; }
      if (/^Digit[1-9]$/.test(e.code)) { sec = +e.code[5] - 1; cubukCiz(); } else if (e.code === 'KeyE') { e.preventDefault(); panel('canta'); } else if (e.code === 'KeyM') panel('harita'); else if (e.code === 'KeyT') panel('isaret'); else if (e.code === 'KeyV') O.gor3 = !O.gor3; else if (e.code === 'KeyF') ucDegis(); else if (e.code === 'KeyR' && !e.ctrlKey) doldurDegis(); else if (e.code === 'KeyC' && !e.ctrlKey) fotoCek(); else if (e.code === 'Escape' || e.code === 'KeyP') panel('menu'); else if (e.ctrlKey && /^Key[RW]$/.test(e.code)) return; else return;
    }
    function tusBirak(e) { var t = TUS[e.code]; if (t) tus[t] = false; }
    function birak() { tus = {}; basili = 0; }
    function fareIn(e) { if (e.pointerType === 'touch') return; sesHazir(); sonGirdi = Date.now(); tuval.focus({ preventScroll: true }); if (!kilitli()) { kilitle(); suruk = { x: e.clientX, y: e.clientY, id: e.pointerId, b: e.button, git: 0 }; return; } basili = e.button === 0 ? 1 : e.button === 2 ? 2 : 3; isYap(basili); if (basili === 3 || (basili === 2 && O.doldur)) basili = 0; }
    var suruk = null, kilitYok = false;
    function kilitle() { if (kilitYok || dokun || !tuval.requestPointerLock) { return; } try { var r = tuval.requestPointerLock(); if (r && r.catch) r.catch(function () { if (O.kilitOldu) haber('Oyuna dönmek için ekrana tıkla.'); else kilitYok = true; }); } catch (e) { kilitYok = true; } }
    function don(dx, dy, k) { k = (k || 0.0023) * (AYAR.hiz || 1); P.yon -= dx * k; P.egim = Math.max(-1.55, Math.min(1.55, P.egim - dy * k)); }
    function fareGez(e) { if (kilitli()) { sonGirdi = Date.now(); if (Math.abs(e.movementX) < 500) don(e.movementX, e.movementY); } else if (suruk && e.pointerType !== 'touch') { var dx = e.clientX - suruk.x, dy = e.clientY - suruk.y; suruk.git += Math.abs(dx) + Math.abs(dy); suruk.x = e.clientX; suruk.y = e.clientY; don(dx, dy, 0.005); } }
    function fareCik(e) { basili = 0; if (suruk && e.pointerType !== 'touch') { if (kilitYok && suruk.git < 6) isYap(suruk.b === 2 ? 2 : 1); suruk = null; } } // fare kilidi yoksa: sürükle bak, tıkla kır, sağ tıkla koy
    function tekerlek(e) { if (panAd) return; e.preventDefault(); sec = (sec + (e.deltaY > 0 ? 1 : 8)) % 9; cubukCiz(); }
    function kilitOlay() { if (!kilitli() && !panAd && !bitti && !dokun && !kilitYok && O.kilitli) panel('menu'); O.kilitli = kilitli(); if (O.kilitli) O.kilitOldu = true; }
    var dk = {}; // dokunma: her parmak ayrı
    function dokIn(e) { if (e.pointerType !== 'touch') return; e.preventDefault(); sesHazir(); sonGirdi = Date.now(); if (!dokun) { dokun = true; dok.hidden = false; kap.classList.add('dokun'); dokGuncel(); } dk[e.pointerId] = { x: e.clientX, y: e.clientY, git: 0, t: performance.now() }; }
    function dokGez(e) { var d = dk[e.pointerId]; if (!d) return; var dx = e.clientX - d.x, dy = e.clientY - d.y; d.git += Math.abs(dx) + Math.abs(dy); d.x = e.clientX; d.y = e.clientY; if (d.git > 8) don(dx, dy, 0.0055); }
    function dokCik(e) { var d = dk[e.pointerId]; if (!d) return; delete dk[e.pointerId]; if (d.git < 10 && performance.now() - d.t < 350) dokunIs(e.clientX, e.clientY); }
    function dokunIs(x, y) { var w = tuval.clientWidth, h = tuval.clientHeight, a = Math.tan(aci() * Math.PI / 360), nx = (x / w * 2 - 1) * a * w / h, ny = (1 - y / h * 2) * a, c = Math.cos(P.egim), s = Math.sin(P.egim), by = ny * c + s, bz = -c + ny * s, yon = P.yon - Math.atan2(nx, -bz), eg = Math.atan2(by, Math.hypot(nx, bz)), es = [P.yon, P.egim]; P.yon = yon; P.egim = eg; var hd = isin(eg, yon); if (kip === 'kir') kir(hd); else koy(hd); P.yon = es[0]; P.egim = es[1]; }
    function dokGuncel() { q('[data-t=kip]').textContent = kip === 'kir' ? 'Kır' : 'Koy'; q('[data-t=kip]').classList.toggle('koy', kip === 'koy'); q('[data-t=in]').hidden = !P.uc; q('[data-t=uc]').classList.toggle('on', P.uc); }
    q('.pc-sag').addEventListener('pointerdown', function (e) { var b = e.target.closest('button'); if (!b) return; e.preventDefault(); sonGirdi = Date.now(); var t = b.dataset.t; if (t === 'zipla') tus.zipla = true; else if (t === 'in') tus.in_ = true; else if (t === 'uc') ucDegis(); else { kip = kip === 'kir' ? 'koy' : 'kir'; dokGuncel(); } });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (o) { q('.pc-sag').addEventListener(o, function () { tus.zipla = tus.in_ = false; }); });
    var tp = q('.pc-topuz'), tpi = tp.firstChild;
    function topuz(e) { var r = tp.getBoundingClientRect(), x = (e.clientX - r.left - r.width / 2) / (r.width * 0.38), y = (e.clientY - r.top - r.height / 2) / (r.width * 0.38), L = Math.max(1, Math.hypot(x, y)); tz.x = Math.abs(x / L) < 0.15 ? 0 : x / L; tz.y = Math.abs(y / L) < 0.15 ? 0 : y / L; tpi.style.transform = 'translate(' + tz.x * r.width * 0.3 + 'px,' + tz.y * r.width * 0.3 + 'px)'; }
    tp.addEventListener('pointerdown', function (e) { e.preventDefault(); sonGirdi = Date.now(); tz.id = e.pointerId; try { tp.setPointerCapture(e.pointerId); } catch (x) {} topuz(e); }); tp.addEventListener('pointermove', function (e) { if (e.pointerId === tz.id) { sonGirdi = Date.now(); topuz(e); } });
    ['pointerup', 'pointercancel'].forEach(function (o) { tp.addEventListener(o, function () { tz.id = null; tz.x = tz.y = 0; tpi.style.transform = ''; }); });
    var D = [[document, 'keydown', tusBas], [document, 'keyup', tusBirak], [window, 'blur', birak], [tuval, 'pointerdown', fareIn], [document, 'mousemove', function (e) { if (kilitli()) fareGez(e); }], [tuval, 'pointermove', function (e) { if (!kilitli()) fareGez(e); }], [document, 'pointerup', fareCik], [document, 'mouseup', function () { basili = 0; }], [tuval, 'wheel', tekerlek, { passive: false }], [kap, 'contextmenu', function (e) { e.preventDefault(); }],
      [document, 'pointerlockchange', kilitOlay], [tuval, 'pointerdown', dokIn], [tuval, 'pointermove', dokGez], [tuval, 'pointerup', dokCik], [tuval, 'pointercancel', dokCik], [window, 'pagehide', yerelHemen], [document, 'visibilitychange', function () { birak(); if (document.hidden) yerelHemen(); }]];
    D.forEach(function (d) { d[0].addEventListener(d[1], d[2], d[3]); });

    /* ---------- ekrandaki düğmeler ve panolar */
    function cubukCiz() { q('.pc-cubuk').innerHTML = CUBUK.map(function (b, i) { return '<button type="button" data-c="' + i + '" class="' + (i === sec ? 'on' : '') + '" aria-label="' + hx(PC.B[b].ad) + '"><img src="' + PCDoku.ikon(b, 44) + '" alt=""><i>' + (i + 1) + '</i></button>'; }).join(''); }
    q('.pc-cubuk').addEventListener('click', function (e) { var b = e.target.closest('[data-c]'); if (!b) return; if (+b.dataset.c === sec && dokun) panel('canta'); sec = +b.dataset.c; cubukCiz(); if (PC.B[CUBUK[sec]]) haber(PC.B[CUBUK[sec]].ad, 1.2); });
    var IK = { geri: 'M8 5L3 10l5 5M3 10h11a6 6 0 0 1 0 12h-3', doldur: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z' };
    q('.pc-dgm').innerHTML = [['geri', 'geri', 'Geri al'], ['doldur', 'doldur', 'Doldur'], ['canta', 'klasor', 'Çanta'], ['harita', 'dunya', 'Harita'], ['isaret', 'yazis', 'İşaret']].concat(ag.tur === 'yerel' ? [] : [['kisi', 'ekip', 'Sınıf']], [['menu', 'ayar', 'Menü']]).map(function (d) { return '<button type="button" data-p="' + d[0] + '">' + (IK[d[1]] ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + IK[d[1]] + '"/></svg>' : daSg(d[1])) + '<span>' + d[2] + '</span></button>'; }).join('');
    q('.pc-dgm').addEventListener('click', function (e) { var b = e.target.closest('[data-p]'); if (b && b.dataset.p === 'geri') { panelKapat(); return geriAl(); } if (b && b.dataset.p === 'doldur') { panelKapat(); return doldurDegis(); } if (b) panAd === b.dataset.p ? panelKapat() : panel(b.dataset.p); });
    function panelKapat(kl) { if (!panAd) return; panAd = ''; pan.hidden = true; pan.innerHTML = ''; kap.classList.remove('panli'); tuval.focus({ preventScroll: true }); if (kl) kilitle(); }
    function panel(ad) {
      panAd = ad; birak(); if (kilitli()) document.exitPointerLock(); kap.classList.add('panli'); pan.hidden = false; pan.className = 'pc-pan p-' + ad; var h = '', B = { canta: 'Çanta', harita: 'Harita', isaret: 'İşaret ver', kisi: ag.tur === 'ogretmen' ? 'Sınıfı yönet' : 'Kim nerede', menu: 'Menü', fikir: 'Ne yapsam?' }[ad];
      if (ad === 'canta') h = cantaHtml(); else if (ad === 'isaret') h = '<div class="pc-isaretler">' + ISARET.slice(1).map(function (s, i) { return '<button type="button" data-is="isaret" data-n="' + (i + 1) + '">' + s + '</button>'; }).join('') + '</div>'; else if (ad === 'menu') h = menuHtml(); else if (ad === 'fikir') h = fikirHtml(); else if (ad === 'kisi') h = '<div class="pc-kisiler"><p>Yükleniyor…</p></div>'; else if (ad === 'harita') h = '<div class="pc-hrt"><canvas width="512" height="512"></canvas><div class="pc-hrt-u"></div></div><p class="pc-not">Dünya ' + PC.YARI * 2 + ' × ' + PC.YARI * 2 + ' blok. Yeşil nokta sensin.' + (ag.tur === 'yerel' ? '' : ' Arkadaşına dokununca yanına gidersin.') + '</p>';
      pan.innerHTML = '<div class="pc-kutu" role="dialog" aria-label="' + B + '"><header><b>' + B + '</b><button type="button" data-is="kapat">Kapat</button></header><div class="pc-ic">' + h + '</div></div>';
      if (ad === 'harita') haritaCiz(); if (ad === 'kisi') kisiPanel(); var y = pan.querySelector('#pc-yuz2'); if (y) yuzCiz(y); if (ad === 'canta') pan.querySelector('.pc-kutu').addEventListener('pointerover', function (e) { var b = e.target.closest('[data-b]'); if (b) pan.querySelector('.pc-adi').textContent = PC.B[+b.dataset.b].ad; });
    }
    function cantaHtml() { var G = [['doga', 'Doğa'], ['yapi', 'Yapı'], ['renk', 'Renkli'], ['isik', 'Işıklı'], ['ozel', 'Özel']]; return '<p class="pc-not">Seçtiğin blok ' + (sec + 1) + '. göze gelir. <b class="pc-adi"></b></p>' + G.map(function (g) { return '<h3>' + g[1] + '</h3><div class="pc-blk">' + PC.B.filter(function (b) { return b && b.grup === g[0]; }).map(function (b) { return '<button type="button" data-b="' + b.no + '" title="' + hx(b.ad) + '" aria-label="' + hx(b.ad) + '"' + (CUBUK[sec] === b.no ? ' class="on"' : '') + '><img src="' + PCDoku.ikon(b.no, 48) + '" alt=""></button>'; }).join('') + '</div>'; }).join(''); }
    function menuHtml() {
      return '<div class="pc-mn"><button type="button" class="ana" data-is="kapat">Oyuna dön</button><button type="button" data-is="basa">Başlangıç meydanına git</button><button type="button" data-is="ev-koy">Burayı evim yap</button><button type="button" data-is="ev"' + ((AYAR.ev || {})[evAn()] ? '' : ' disabled') + '>Evime git</button><button type="button" data-is="tam">' + (document.fullscreenElement ? 'Tam ekrandan çık' : 'Tam ekran') + '</button><button type="button" data-is="foto">Fotoğraf çek</button><button type="button" data-is="fikir">Ne yapsam?</button><button type="button" data-is="gor3">' + (O.gor3 ? 'Gözünden bak' : 'Kendini gör') + '</button><button type="button" data-is="ses">Ses: ' + (sesAcik ? 'açık' : 'kapalı') + '</button><button type="button" class="kir" data-is="cik">Oyundan çık</button></div>' +
        (PC.DUNYA[O.dunya].gece ? '' : '<h3>Gökyüzü</h3><div class="pc-sekiz">' + [[0, 'Kendiliğinden'], [300, 'Gündüz'], [900, 'Gece']].map(function (a) { return '<button type="button" data-is="gok" data-n="' + a[0] + '" class="' + ((O.gok || 0) === a[0] ? 'on' : '') + '">' + a[1] + '</button>'; }).join('') + '</div>') +
        '<h3>Görüntü</h3><div class="pc-sekiz">' + ['Hızlı (eski bilgisayar)', 'Dengeli', 'Güzel'].map(function (a, i) { return '<button type="button" data-is="kalite" data-n="' + i + '" class="' + (kalite === i ? 'on' : '') + '">' + a + '</button>'; }).join('') + '</div><h3>Fare hızı</h3><div class="pc-sekiz">' + [[0.6, 'Yavaş'], [1, 'Orta'], [1.6, 'Hızlı']].map(function (a) { return '<button type="button" data-is="hiz" data-n="' + a[0] + '" class="' + ((AYAR.hiz || 1) === a[0] ? 'on' : '') + '">' + a[1] + '</button>'; }).join('') + '</div>' +
        '<h3>Dünyalar</h3>' + dunyaSec('data-is="dunya"');
    }
    function fikirHtml() { var f = FIKIR[O.fikir = O.fikir === undefined ? Math.floor(Math.random() * FIKIR.length) : O.fikir]; return '<p class="pc-fikir"><b>' + f[0] + '</b>' + f[1] + '</p><div class="pc-sekiz"><button type="button" class="ana" data-is="kapat">Bunu yapayım</button><button type="button" data-is="fikir-yeni">Başka fikir</button></div>'; }
    function fotoCek() { O.foto = true; }
    function fotoVer() { // çizimden hemen sonra çağrılır; adlar resimde değildir
      tuval.toBlob(function (b) { if (!b) return haber('Fotoğraf çekilemedi.'); var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'polatcraft-' + PC.DUNYA[O.dunya].kisa.toLocaleLowerCase('tr').replace(/ç/g, 'c').replace(/ö/g, 'o') + '-' + Date.now().toString(36) + '.png'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000); haber('Fotoğraf indirildi.'); }, 'image/png'); nota(1400, 0, 0.05, 0.1, 'square');
    }
    function evAn() { return (ag.tur === 'yerel' ? 'y' : ag.sube || 's') + O.dunya; }
    var hrt = null;
    function haritaCiz() {
      M.harita(256, function (m) { if (panAd !== 'harita') return; var c = document.createElement('canvas'); c.width = c.height = 256; var g = c.getContext('2d'), v = g.createImageData(256, 256); for (var i = 0; i < 65536; i++) { v.data[i * 4] = m.r[i * 3]; v.data[i * 4 + 1] = m.r[i * 3 + 1]; v.data[i * 4 + 2] = m.r[i * 3 + 2]; v.data[i * 4 + 3] = 255; } g.putImageData(v, 0, 0); hrt = c; var t = pan.querySelector('.pc-hrt canvas'); t.getContext('2d').imageSmoothingEnabled = false; t.getContext('2d').drawImage(c, 0, 0, 512, 512); });
      if (ag.tur !== 'yerel') kisileriGetir().then(haritaNokta, function () {}); haritaNokta();
    }
    function yuzde(x) { return ((x + PC.YARI) / (2 * PC.YARI) * 100).toFixed(2) + '%'; }
    function haritaNokta() {
      var u = pan.querySelector('.pc-hrt-u'); if (!u) return; var h = '<i class="bas" style="left:50%;top:50%" title="Başlangıç"></i>'; O.yildiz.forEach(function (i) { var p = M.yildiz[i]; if (p) h += '<i class="yl" style="left:' + yuzde(p[0]) + ';top:' + yuzde(p[2]) + '">★</i>'; });
      (O.liste || []).forEach(function (k) { if (k.dunya !== O.dunya || k.no === O.no || !k.yer) return; var y = k.yer.split(','); h += '<button type="button" data-is="yanina" data-n="' + k.no + '" style="left:' + yuzde(y[0] / 10) + ';top:' + yuzde(y[2] / 10) + '"' + (k.ogretmen ? ' class="ogt"' : '') + '>' + hx(k.ad.split(' ')[0]) + '</button>'; });
      u.innerHTML = h + '<i class="ben" style="left:' + yuzde(P.x) + ';top:' + yuzde(P.z) + ';transform:rotate(' + (-P.yon) + 'rad)"></i>';
    }
    function kisiPanel() { return kisileriGetir().then(function (l) { if (panAd !== 'kisi') return; pan.querySelector('.pc-kisiler').innerHTML = kisiHtml(l); }, function (e) { if (panAd === 'kisi') pan.querySelector('.pc-kisiler').innerHTML = '<p>' + hx(hataYaz(e)) + '</p>'; }); }
    function kisiHtml(l) {
      var ogt = ag.tur === 'ogretmen', h = '';
      if (ogt) h = '<div class="pc-yon"><button type="button" data-is="yapim" data-a="' + (O.sinifYapim === false ? 1 : 0) + '">' + (O.sinifYapim === false ? 'Yapımı aç' : 'Yapımı durdur') + '</button><button type="button" data-is="cagir">Herkesi yanıma çağır</button><button type="button" data-is="geri" data-dk="10">Son 10 dakikayı geri al</button><button type="button" data-is="sure" data-dk="40">Süreyi 40 dakika yap</button><button type="button" class="kir" data-is="kapa">Dünyayı kapat</button></div><p class="pc-not">Yapım durunca öğrenciler gezebilir ama blok koyup kıramaz. Geri alma, kimin ne yaptığını 7 gün hatırlar.</p>';
      return h + '<ul>' + l.map(function (k) {
        var ben = k.no === O.no, burada = k.burada !== false; return '<li' + (burada ? '' : ' class="yok"') + '><span style="--r:' + PC.DUNYA[k.dunya].renk + '"><b>' + hx(k.ad) + (ben ? ' (sen)' : '') + '</b><small>' + (burada ? PC.DUNYA[k.dunya].ad : 'Çıktı') + (ogt && !k.ogretmen ? ' · son 1 saatte ' + k.blok + ' blok' : '') + (k.yapim === false ? ' · yapımı kapalı' : '') + '</small></span>' +
          (ben || !burada ? '' : '<button type="button" data-is="yanina" data-n="' + k.no + '">Yanına git</button>') + (ogt && !k.ogretmen ? '<button type="button" data-is="tek" data-n="' + k.no + '" data-a="' + (k.yapim === false ? 1 : 0) + '">' + (k.yapim === false ? 'Yapımını aç' : 'Yapımını kapat') + '</button><button type="button" data-is="geri" data-n="' + k.no + '" data-dk="60">Yaptıklarını geri al</button>' : '') + '</li>';
      }).join('') + '</ul>';
    }
    function yonet(ad, a, m) { return pc(ad, a).then(function (r) { haber(typeof m === 'function' ? m(r) : m, 4); return kisiPanel(); }, function (e) { haber(hataYaz(e), 5); }); }
    pan.addEventListener('click', function (e) {
      if (e.target === pan) return panelKapat(); var b = e.target.closest('button'); if (!b) return; var is = b.dataset.is, n = b.dataset.n === undefined ? null : +b.dataset.n; sonGirdi = Date.now();
      if (b.dataset.b) { CUBUK[sec] = +b.dataset.b; ayarSakla(); cubukCiz(); return panelKapat(true); }
      if (is === 'kapat') return panelKapat(true); if (is === 'cik') return cik(); if (is === 'basa') { P.uc = false; return git({ x: 0, y: PC.ORTA + 1, z: 8, yon: 0 }); }
      if (is === 'isaret') { if (ag.tur !== 'yerel') isaret = n; O.isaret = n; O.isaretAn = Date.now(); haber(ISARET[n], 2); return panelKapat(true); }
      if (is === 'ev-koy') { AYAR.ev = AYAR.ev || {}; AYAR.ev[evAn()] = [P.x, P.y, P.z, P.yon]; ayarSakla(); haber('Evin burası oldu.'); return panel('menu'); } if (is === 'ev') { var v = AYAR.ev[evAn()]; return git({ x: v[0], y: v[1], z: v[2], yon: v[3] }); }
      if (is === 'tam') { if (document.fullscreenElement) document.exitFullscreen(); else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(function () {}); return panelKapat(); }
      if (is === 'foto') { fotoCek(); return panelKapat(true); } if (is === 'fikir') return panel('fikir'); if (is === 'fikir-yeni') { O.fikir = (O.fikir + 1 + Math.floor(Math.random() * (FIKIR.length - 1))) % FIKIR.length; return panel('fikir'); } if (is === 'gok') { O.gok = n; return panel('menu'); }
      if (is === 'gor3') { O.gor3 = !O.gor3; return panelKapat(true); } if (is === 'ses') { sesAcik = !sesAcik; AYAR.ses = sesAcik ? 1 : 0; ayarSakla(); return panel('menu'); } if (is === 'hiz') { AYAR.hiz = n; ayarSakla(); return panel('menu'); }
      if (is === 'kalite') { AYAR.kalite = n; ayarSakla(); var d = O.dunya, y = { x: P.x, y: P.y, z: P.z, yon: P.yon, uc: P.uc }; bitir(); basla(ag, d); if (OY) OY.git(y); return; }
      if (is === 'dunya') { panelKapat(); if (+b.dataset.d !== O.dunya) dunyaAc(+b.dataset.d); return; }
      if (is === 'yanina') { var k = (O.liste || []).filter(function (x) { return x.no === n; })[0]; if (!k || !k.yer) return; var p = k.yer.split(','); return git({ dunya: k.dunya, x: p[0] / 10 + 1, y: p[1] / 10 + 0.1, z: p[2] / 10 + 1 }); }
      if (is === 'yapim') { O.sinifYapim = b.dataset.a === '1'; return yonet('yapim', { p_no: null, p_acik: O.sinifYapim }, O.sinifYapim ? 'Yapım açıldı.' : 'Yapım durdu.'); } if (is === 'tek') return yonet('yapim', { p_no: n, p_acik: b.dataset.a === '1' }, 'Tamam.');
      if (is === 'cagir') return yonet('cagir', { p_dunya: O.dunya, p_x: Math.floor(P.x), p_y: Math.floor(P.y), p_z: Math.floor(P.z) }, 'Herkes birkaç saniyede yanına gelir.');
      if (is === 'sure') return pc('ac', { p_dk: +b.dataset.dk }).then(function () { haber('Süre ' + b.dataset.dk + ' dakika oldu.'); }, function (x) { haber(hataYaz(x), 5); });
      if (is === 'geri') { if (!b.dataset.emin) { b.dataset.emin = 1; b.textContent = 'Emin misin? Geri al'; b.classList.add('kir'); return; } b.disabled = true; return yonet('geri', { p_no: n, p_dk: +b.dataset.dk }, function (r) { return r + ' blok eski haline döndü.'; }); }
      if (is === 'kapa') { if (!b.dataset.emin) { b.dataset.emin = 1; b.textContent = 'Emin misin? Kapat'; return; } return pc('ac', { p_dk: 0 }).then(function () { cik('Dünya kapandı, yapılanlar saklandı.'); }, function (x) { haber(hataYaz(x), 5); }); }
    });

    /* ---------- kare */
    function aci() { return tus.kos && O.hiz > 1.2 ? 78 : 72; }
    var sonOrnek = 0, sonBilgi = 0, acG = 72, GEC = [[-9, -4], [-5, -9], [0, -11], [5, -9], [9, -4]].map(function (g_) { return { x: g_[0] + 0.5, z: g_[1] + 0.5 }; });
    function yildizYon() { var en = null; M.yildiz.forEach(function (p, i) { if (O.yildiz.indexOf(i) >= 0) return; var u = Math.hypot(p[0] - P.x, p[2] - P.z); if (!en || u < en.u) en = { u: u, a: Math.atan2(-(p[0] + 0.5 - P.x), -(p[2] + 0.5 - P.z)) }; }); return en; }
    function bilgiYaz() {
      var y = yildizYon(), h = '<b>' + hx(PC.DUNYA[O.dunya].ad) + '</b><span>' + Math.floor(P.x) + ', ' + Math.floor(P.z) + ' · yükseklik ' + Math.floor(P.y) + '</span><span>★ ' + O.yildiz.length + ' / 20' + (y ? ' · en yakını <i class="pc-ok" style="transform:rotate(' + (P.yon - y.a).toFixed(2) + 'rad)">↑</i> ' + Math.round(y.u) + ' blok' : '') + '</span>';
      if (ag.tur !== 'yerel') h += '<span>' + (O.bagli ? O.kac + ' kişi içeride' + (O.kalan ? ' · ' + sureYaz(Math.max(0, O.kalan - (Date.now() - O.kalanAn) / 1000)) + ' kaldı' : '') : 'Bağlantı koptu, yeniden deneniyor') + '</span>'; if (h !== bilgi._h) bilgi.innerHTML = bilgi._h = h;
    }
    function etiket(p, x, y, z, m) { var e = p.et; if (!e) { e = p.et = document.createElement('span'); adlar.appendChild(e); } var s = M.ekran(x, y, z), u = Math.hypot(x - P.x, z - P.z); if (!s || u > 70) { e.style.display = 'none'; return; } if (e._m !== m) { e.textContent = e._m = m; e.className = p.isaretli ? 'isr' : p.ogretmen ? 'ogt' : ''; } e.style.display = ''; e.style.left = s[0] + '%'; e.style.top = s[1] + '%'; e.style.opacity = u > 45 ? 0.55 : 1; }
    function kare(ts) {
      if (bitti) return; requestAnimationFrame(kare); if (document.hidden) { son = ts; return; } var ms = ts - son, dt = Math.min(0.05, ms / 1000); son = ts; if (ms <= 0) return; if (O.hazir && !panAd && ms < 400) M.olcum(ms);
      if (!O.hazir && M.hazir >= Math.min(9, M.R * 2) && Date.now() - O.gecis > 250) { O.hazir = true; yuklemeGoster(false); if (!AYAR.gordu) { AYAR.gordu = 1; ayarSakla(); haber(kaba ? 'Soldaki topuzla yürü, dokunarak kur. Kır/Koy düğmesiyle değiştir.' : 'Ekrana tıkla, fareyle bak. W A S D ile yürü, sol tık kırar, sağ tık koyar.', 9); } else haber(PC.DUNYA[O.dunya].soz, 3); }
      if (kilitli() && document.getElementById('da-canli')) document.exitPointerLock(); adim(dt); if (basili && basili < 3 && ts - sonIs > 230 && !panAd) isYap(basili);
      if (ts - sonOrnek > 250) { sonOrnek = ts; yol.push([Math.round(P.x * 10), Math.round(P.y * 10), Math.round(P.z * 10), Math.round(((P.yon % 6.2832) + 6.2832) % 6.2832 * 40.58)]); if (yol.length > 8) yol.shift(); if (panAd === 'harita') { var bn = pan.querySelector('.ben'); if (bn) { bn.style.left = yuzde(P.x); bn.style.top = yuzde(P.z); } } }
      if (ts - sonBilgi > 300) { sonBilgi = ts; bilgiYaz(); }
      var t = ts / 1000, sa = O.saatSabit || simdi() / 1000, v = [], bak = simdi() - ARA - 900; O.hayvan = M.dunya >= 0 && M.ur ? M.hayvanlar(P.x, P.z, sa % 86400) : [];
      O.hayvan.forEach(function (a) { var sv = O.sevilen && O.sevilen.no === a.no && Date.now() - O.sevilen.an < 2500; v.push({ l: M.HAYVAN[a.tur](a.t, a.r, sv ? 1 : a.h), x: a.x, y: a.y, z: a.z, yon: sv ? Math.atan2(a.x - P.x, a.z - P.z) : a.yon, golge: a.tur === 'kus' || a.tur === 'isil' ? undefined : a.y }); if (sv) { O.kalp = O.kalp || { isaretli: true }; etiket(O.kalp, a.x, a.y + 1.3, a.z, '♥'); } }); if (O.kalp && O.kalp.et && Date.now() - O.sevilen.an > 2500) { O.kalp.et.remove(); O.kalp = null; }
      Object.keys(O.kisiler).forEach(function (n) {
        var p = O.kisiler[n], y = yerAl(p, bak); if (!y) return; var hz = p.sy ? Math.hypot(y.x - p.sy.x, y.z - p.sy.z) / Math.max(0.001, dt) : 0; p.hz = (p.hz || 0) * 0.85 + Math.min(1.4, hz / 4.5) * 0.15; p.sy = { x: y.x, z: y.z };
        if (Math.hypot(y.x - P.x, y.z - P.z) < M.R * 16) v.push({ l: M.insan(p.gor, t + n * 1.7, p.hz, 0, p.ogretmen), x: y.x, y: y.y, z: y.z, yon: y.a, golge: PC.dolu(M.blok(Math.floor(y.x), Math.floor(y.y - 0.3), Math.floor(y.z))) ? y.y : undefined }); var im = p.isaret && Date.now() - p.isaretAn < 4500; p.isaretli = im; etiket(p, y.x, y.y + (p.ogretmen ? 2.05 : 1.75), y.z, im ? (p.ad.split(' ')[0] + ': ' + ISARET[p.isaret]) : p.ad || '…');
      });
      if (O.dunya >= 0 && Math.hypot(P.x, P.z) < 26) GEC.forEach(function (g_, i) { if (i !== O.dunya) etiket(g_, g_.x, PC.ORTA + 6.9, g_.z, PC.DUNYA[i].ad); else if (g_.et) g_.et.style.display = 'none'; }); else GEC.forEach(function (g_) { if (g_.et) g_.et.style.display = 'none'; });
      acG += (aci() - acG) * Math.min(1, dt * 8); O.kayma = (O.kayma || 0) * Math.max(0, 1 - dt * 12); var kam = { x: P.x, y: P.y + GOZ - O.kayma, z: P.z, yon: P.yon, egim: P.egim };
      if (O.gor3) { v.push({ l: M.insan(GOR, t, O.hiz || 0, P.egim * 0.6, ag.tur === 'ogretmen'), x: P.x, y: P.y, z: P.z, yon: P.yon, golge: P.yerde ? P.y : undefined }); var dx = Math.sin(P.yon) * Math.cos(P.egim), dy = -Math.sin(P.egim), dz = Math.cos(P.yon) * Math.cos(P.egim), u = 0; while (u < 4.2 && !PC.dolu(M.blok(Math.floor(kam.x + dx * (u + 0.3)), Math.floor(kam.y + 0.3 + dy * (u + 0.3)), Math.floor(kam.z + dz * (u + 0.3))))) u += 0.15; kam.x += dx * u; kam.y += 0.3 + dy * u; kam.z += dz * u; }
      var h = panAd || dokun ? null : isin(P.egim, P.yon); O.elt = Math.min(1, O.elt + dt * 4.5);
      var kt = null; if (kose && h) { var bt = PC.T[h.b] === 5, hy = [h.x + (bt ? 0 : h.n[0]), h.y + (bt ? 0 : h.n[1]), h.z + (bt ? 0 : h.n[2])]; kt = kutuAl(kose, hy); } else if (kose) kt = kutuAl(kose, kose);
      var fc = O.foto && O.hazir; O.foto = false;
      if (O.hazir) M.ciz({ kutu: fc ? null : kt, kam: kam, aci: acG, saat: O.gok || sa % 1200, t: t, suda: P.suda, varliklar: v, hedef: h && !fc && PC.T[h.b] !== 6 ? [h.x, h.y, h.z, 1, PC.T[h.b] === 8 ? 0.5 : 1, 1] : null, el: fc || O.gor3 || panAd ? 0 : CUBUK[sec], elt: O.elt, hiz: O.hiz, elIsik: M.kare ? M.aydinlik(P.x, P.y + 1, P.z) : null }, dt); else M.ciz({ kam: kam, aci: acG, saat: sa % 1200, t: t, varliklar: [], hedef: null, el: 0 }, dt); if (fc) fotoVer();
    }
    function bitir() { if (bitti) return; bitti = true; tur++; clearTimeout(esSaat); yerelHemen(); if (kilitli()) document.exitPointerLock(); D.forEach(function (d) { d[0].removeEventListener(d[1], d[2], d[3]); }); M.yok(); kap.remove(); document.body.classList.remove('pc-acik'); OY = null; }
    function cik(m) { // son değişiklikler gitmeden çıkma
      if (bitti || cikiyor) return; cikiyor = true; var gonder = ag.tur !== 'yerel' && bekleyen.length && !m; if (gonder) haber('Kaydediliyor…');
      var son_ = gonder ? Promise.race([es().catch(function () {}), new Promise(function (t) { setTimeout(t, 3000); })]) : Promise.resolve(); // internet yanıt vermese de çıkılır
      son_.then(function () { if (bitti) return; bitir(); if (document.fullscreenElement) document.exitFullscreen().catch(function () {}); S.hata = ''; SON = ''; ciz(); if (m) { S.hata = m; SON = ''; ciz(); setTimeout(function () { S.hata = ''; }, 7000); } window.scrollTo(0, 0); getir(); });
    }
    cubukCiz(); dokGuncel(); dunyaAc(ilkDunya); requestAnimationFrame(function (t) { son = t; requestAnimationFrame(kare); });
    O.git = git; O.cik = cik; O.koy = degistir; O.isin = isin; O.kir = kir; O.koyB = koy; O.geriAl = geriAl; O.doldurDegis = doldurDegis; O.doluMu = doluMu; O.sec = function (b) { CUBUK[sec] = b; cubukCiz(); }; O.tus = tus; O.panel = panel; O.dunyaAc = dunyaAc; O.bekleyen = function () { return bekleyen.length + giden.length; }; O.tusVer = function (t, a) { tus[t] = a; };
    return O;
  }
}
