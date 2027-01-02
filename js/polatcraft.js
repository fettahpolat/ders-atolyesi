/* Ders Atölyesi · Blok İstanbul (eski adı PolatCraft; dosya, adres ve kayıt adları aynı kaldı, 6.58.8; polatcraft.html, SQL 65-69 ve 74, docs/MIMARI.md 6.58; çanta, taşıt, düzenek, tarla: js/pc-macera.js; can, yaratık, vurma: js/pc-yasam.js; çarşı, arsa, buluşma: js/pc-carsi.js; tuşlar: js/pc-tus.js)
   - Öğrenci (da_ogr_token): öğretmeni açınca şubesinin dünyasına girer (ogr_pc_*). Öğretmen kendi şubesinin dünyasını açar, girer, yönetir (ogt_pc_*).
   - Herkes: "Tek başına" dünyaları (da_pc_yerel_N; çantası da_pc_mac_y, görevi da_pc_grv_y): girişli kişide hesabında, girişsiz ve yerel sınıfta bu bilgisayarda durur (js/ilerleme.js, 6.77). Sınıf dünyasındaki görev de hesaptadır (da_pc_grv_x, 85).
   - Eşleşme: saniyede bir tek RPC (…_es). Kendi yolum ve blok değişikliklerim gider, başkalarınınki gelir; arkadaşlar yaklaşık iki saniye geriden,
     ama akıcı görünür. Öğrencinin kurduğu sunucuda aynı istekler tek işlevden geçer (ogr_pc_s / ogt_pc_s, 104). Realtime kullanılmaz: ücretsiz sınır (saniyede 100 mesaj) 20 kişilik sınıfa yetmez, canlı ders ve satrançla ortaktır.
   - Yazışma yok; 8 hazır işaret var. Kan ve ölüm yok: canı biten bayılır, çantasıyla uyanır. Hayvanlar sevilir, onlara vurulmaz. */
function initPolatcraft() {
  'use strict';
  var kok = document.getElementById('pc'), yuk = document.getElementById('pc-yuk'), YER = 'da_pc_yerel_', S = { kim: 'ziyaretci', sb: null, tok: '', durum: null, ogt: null, hata: '', yok: false, kapi: false }; // kapi: giriş gerekiyor (6.58.6)
  var ISARET = ['', 'Selam!', 'Süper oldu!', 'Yardım eder misin?', 'Buraya gelin!', 'Teşekkürler', 'Çok güldüm', 'Meydanda buluşalım!', 'Yanıma gelin!'];
  var AYAR = oku('da_pc_ayar') || {}, GOR = AYAR.gor || [Math.floor(Math.random() * 8), Math.floor(Math.random() * 7), 1 + Math.floor(Math.random() * 7), Math.floor(Math.random() * 7)];
  var SERBEST = AYAR.cubuk || [54, 16, 18, 77, 109, 143, 168, 172, 31], CUBUK = SERBEST; // macerada CUBUK o dünyanın çantasından gelir
  function depo(k) { return typeof daKayit !== 'undefined' && /^da_pc_(yerel_\d|mac_y|grv_y)$/.test(k) ? daKayit : localStorage; } // ayar ve sınıf çantasının kopyası bu bilgisayarda
  /* Sınıf dünyasının görevi (85): hepsi hesapta tek kayıtta durur, { anahtar: görev }. Anahtarı sunucu verir ve kişiye özeldir; bu yüzden bilgisayarda
     kalmış eski kayıt sorulmadan sahibine geçer. Hesaba ulaşılamayan günden kalan daha yeni kopya varsa o alınır */
  var SGRV = 'da_pc_grv_x';
  function sinifGrv(k) { var m = /^da_pc_grv_([0-9a-f]{12})$/.exec(k); return m && typeof daKayit !== 'undefined' && daKayit.simdi ? m[1] : ''; }
  function sinifHepsi() { try { return JSON.parse(daKayit.getItem(SGRV) || 'null') || {}; } catch (e) { return {}; } }
  function buradaki(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  if (typeof daKayit !== 'undefined' && daKayit.simdi) { var H0 = sinifHepsi(); Object.keys(H0).forEach(function (a) { var k = 'da_pc_grv_' + a, b = buradaki(k); if (b && (b.an || 0) <= (H0[a].an || 0)) localStorage.removeItem(k); }); } // hesaba ulaşmış olanın kopyası silinir
  function oku(k) {
    var a = sinifGrv(k); if (a) { var h = sinifHepsi()[a] || null, b = buradaki(k); return b && (!h || (b.an || 0) > (h.an || 0)) ? b : h; }
    try { return JSON.parse(depo(k).getItem(k) || 'null'); } catch (e) { return null; }
  }
  function sakla(k, v) {
    var a = sinifGrv(k); if (/^da_pc_grv_/.test(k)) v = Object.assign({}, v, { an: Date.now() });
    if (a) { var H = sinifHepsi(); H[a] = v; Object.keys(H).sort(function (x, y) { return (H[y].an || 0) - (H[x].an || 0); }).slice(20).forEach(function (x) { delete H[x]; }); daKayit.setItem(SGRV, JSON.stringify(H)); return true; }
    try { depo(k).setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; }
  }
  function ayarSakla() { AYAR.gor = GOR; AYAR.cubuk = SERBEST; sakla('da_pc_ayar', AYAR); if (OY && OY.X) OY.X.sakla(); }
  var TUS = PCTus(AYAR, ayarSakla);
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
    if (!daAcik() || gorunum()) return Promise.resolve(); S.kapi = true;
    if (S.tok) { S.kim = 'ogrenci'; S.kapi = false; return daSupa().then(function (sb) { S.sb = sb; }); }
    return daBen().then(function (r) { S.sb = DA._sb; if (r.ben && r.profil && r.profil.durum === 'aktif') { S.kim = 'ogretmen'; S.kapi = false; return daKurumGetir(daRolProfil(r.profil)).then(function (K) { S.K = K; }); } });
  }
  var saat = null;
  function getir() {
    clearTimeout(saat); if (S.kim === 'ziyaretci' || OY || S.yok) return Promise.resolve();
    if (document.hidden) { saat = setTimeout(getir, 4000); return Promise.resolve(); }
    return (S.kim === 'ogrenci' ? rpc('ogr_pc_durum', { p_token: S.tok }).then(function (r) { S.durum = r; }) : rpc('ogt_pc_subeler').then(function (r) { S.ogt = r; }))
      .then(function () { S.hata = ''; }, function (e) { if (yokMu(e)) S.yok = true; else if (oturumBitti(e)) return; else S.hata = hataYaz(e); }).then(function () { if (!OY) { ciz(); saat = setTimeout(getir, S.kim === 'ogrenci' ? 6000 : 9000); } });
  }
  /* Öğretmenin açma kapama düğmesi (103, 6.58.6). Tek başına oyun tarayıcıda yürüdüğü için sayfa sunucuya sorar; 103 canlıda değilse eskisi gibi hep açıktır.
     Girişsiz oynanmaz: yoksa öğrenci çıkış yapıp kapalı oyuna girerdi. Kurulumu olmayan (yerel sınıf) ve öğretmenin öğrenci görünümü bunun dışındadır. */
  function oturumBitti(e) { if (!/^Oturumun bitti/.test((e && e.message) || '')) return false; S.kim = 'ziyaretci'; S.kapi = true; S.durum = null; S.hata = ''; return true; }
  function kapaliMi() { var i = S.kim === 'ogrenci' && S.durum && S.durum.izin; return i && !i.acik ? i : null; }
  function saatYaz(ms) { return new Date(ms).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Istanbul' }); }
  function kapaliYazi(i) { return i.neden === 'ders' ? 'Ders sürerken oyun kapalı.' + (i.son ? ' Saat ' + saatYaz(i.son) + ' olunca açılır.' : ' Ders bitince açılır.') : 'Öğretmenin oyunu kapattı. Açınca buradan oynarsın.'; }
  function girisHtml() { return '<section class="pkart pc-oy"><h2>Oynamak için giriş yap</h2><p>Öğrenciysen sınıf kodun ve PIN\'inle, öğretmensen e-postanla gir. Dünyan hesabında durur, kaldığın yerden sürer.</p><div class="pc-oyd"><a class="btn primary" href="portfolyo.html' + daGeriEk() + '">Öğrenci girişi</a><a class="btn" href="giris.html?geri=polatcraft.html">Öğretmen girişi</a></div></section>'; }

  kimlik().catch(function (e) { S.hata = hataYaz(e); }).then(function () { yuk.hidden = true; kok.hidden = false; ciz(); getir(); });

  /* öğrencinin bu haftaki konusu (js/hafta-konu.js, 6.64); öğretmen ve girişsiz kişi dersi oyundaki listeden seçer */
  function haftam() { var h = typeof daHaftaKonum === 'function' ? daHaftaKonum() : null; return h && h.no ? h : null; }
  function haftaHtml() { var h = haftam(), g = h ? PCGorevK.konudan(h.ders, h.no)[0] : null; return g ? '<section class="pkart pc-acikk"><h2>' + (h.tatil || h.eski ? 'Son konunun görevi: ' : 'Bu haftanın görevi: ') + hx(g.ad) + '</h2><p>' + hx(g.ne) + ' Dünyaya girince adım adım açılır. İstersen serbest oyna.</p><p class="note">Konu: ' + hx(h.baslik) + '. Tek başına dünyanda da yapabilirsin.</p></section>' : ''; }

  var SON = '';
  function dunyaSec(ek) { return '<div class="pc-dunyalar">' + PC.DUNYA.map(function (d, i) { return '<button type="button" class="pc-dn" style="--r:' + d.renk + '" ' + ek + ' data-d="' + i + '"><b>' + hx(d.ad) + '</b><small>' + hx(d.soz) + '</small></button>'; }).join('') + '</div>'; }
  /* Sayfa sade: tek büyük Oyna düğmesi; dünya seçme, karakter ve tuşlar kapalı bölümlerde. AC: kullanıcının açtığı bölümler */
  var AC = {}; kok.addEventListener('toggle', function (e) { var a = e.target.dataset && e.target.dataset.ac; if (a) { AC[a] = e.target.open; if (a === 'kar') yuzCiz(); } }, true);
  function bolum(ad, baslik, h) { return '<details class="pkart pc-det" data-ac="' + ad + '"' + (AC[ad] ? ' open' : '') + '><summary>' + baslik + '</summary>' + h + '</details>'; }
  function yerelD() { var d = AYAR.sonY; return d >= 0 && d < PC.DUNYA.length ? d : PC.KASABA; }
  function ciz() {
    var sinif = S.kim === 'ogrenci' && !S.yok && S.durum && S.durum.kalan > 0, h = '<section class="pc-bas"><canvas id="pc-afis" width="960" height="170" aria-hidden="true"></canvas><div><h1>Blok İstanbul</h1><p>Topla, yap, evini kur, çarşıda arkadaşlarınla buluş.</p></div></section>' +
      (S.hata || S.cikis ? '<p class="hmsg hata" role="alert">' + hx(S.hata || S.cikis) + '</p>' : '');
    if (S.kim === 'ogretmen' && !S.yok) h += ogtHtml(); h += oynaHtml(sinif) + sunucuHtml() + (S.kapi ? '' : haftaHtml()); var kp = S.kapi || kapaliMi();
    if (!kp || sinif) h += bolum('dun', 'Başka dünyadan başla', sinif ? '<p class="note">Sınıfının dünyaları:</p>' + dunyaSec('data-is="sinif"') + (kp ? '' : '<p class="note">Tek başına:</p>' + dunyaSec('data-is="yerel"')) : dunyaSec('data-is="yerel"')); h += bolum('kar', 'Karakterin', karakterHtml()) + bolum('tus', 'Nasıl oynanır, tuşlar', nasilHtml());
    if (h === SON) return; SON = h; kok.innerHTML = h; afis(); yuzCiz();
  }
  TUS.yenile = function () { if (OY) OY.tusYenile(); else { SON = ''; ciz(); } };
  function oynaHtml(sinif) {
    var d = S.durum, tek = '<button type="button" class="btn' + (sinif ? '' : ' primary pc-oyna') + '" data-is="yerel" data-d="' + yerelD() + '">' + (sinif || S.kim === 'ogrenci' ? 'Tek başına oyna' : 'Oyna') + '</button>', not = '<p class="note">Tek başına dünyan ' + (typeof daKayit !== 'undefined' && daKayit.simdi ? 'hesabında durur, her bilgisayarda' : 'yalnız bu bilgisayarda durur,') + ' kaldığın yerden devam edersin.</p>';
    if (S.kapi) return girisHtml(); var kp = kapaliMi();
    if (S.kim === 'ogrenci' && !S.yok) {
      if (!d) return '<section class="pkart pc-oy"><h2>Sınıfının dünyası</h2><p class="note">Yükleniyor…</p></section>';
      if (kp && !sinif) return '<section class="pkart pc-oy pc-kapali"><h2>Oyun şu an kapalı</h2><p>' + hx(kapaliYazi(kp)) + '</p><p class="note">Yaptıkların duruyor, silinmedi.</p></section>';
      if (!sinif) return '<section class="pkart pc-oy"><h2>Sınıfının dünyası</h2><p>Şu an kapalı. Öğretmenin açınca burada Oyna düğmesi çıkar.</p><div class="pc-oyd">' + tek + '</div>' + not + '</section>';
      return '<section class="pkart pc-acikk pc-oy"><h2>Sınıfının dünyası açık</h2><p>' + (d.icerde ? '<b>' + d.icerde + ' arkadaşın</b> içeride. ' : '') + 'Çarşı meydanında buluşun.</p><div class="pc-oyd"><button type="button" class="btn primary pc-oyna" data-is="sinif" data-d="' + PC.KASABA + '">Oyna</button>' + (kp ? '' : tek) + '</div>' + (kp ? '<p class="note">Tek başına oyun şu an kapalı.</p>' : '') + '</section>';
    }
    return '<section class="pkart pc-oy"><h2>' + (S.kim === 'ogretmen' ? 'Tek başına dene' : 'Hemen başla') + '</h2><div class="pc-oyd">' + tek + '</div>' + not + '</section>';
  }
  function gorunen() { var o = S.ogt, sl = S.K ? daKurumSuz(S.K, DA.profil, o.subeler) : o.subeler; return o.subeler.filter(function (s) { return s.kalan || sl.indexOf(s) >= 0; }); }
  function ogtHtml() {
    var o = S.ogt; if (!o) return '<section class="pkart"><h2>Sınıf dünyaları</h2><p class="note">Yükleniyor…</p></section>';
    if (!o.subeler.length) return '<section class="pkart"><h2>Sınıf dünyaları</h2><p>Şuben olunca burada her sınıfın kendi dünyası çıkar.</p></section>';
    var l = gorunen(); // yalnız sol menüdeki kurum (6.35); açık dünya kapatılabilsin diye hep görünür
    if (!l.length) return '<section class="pkart"><h2>Sınıf dünyaları</h2><p>' + hx(daKurumBosYazi(S.K)) + '</p></section>';
    var izinVar = l[0].izin !== undefined, pay = Math.min(100, Math.round(o.ay_bayt / o.ayar.ay_bayt * 100));
    return '<section class="pkart"><h2>Sınıf dünyaları</h2><p class="note">Süreyi seçince dünya açılır, öğrencilerin sayfasında giriş düğmesi çıkar. Yalnız o şubenin öğrencileri girer.</p>' + (izinVar ? izinAcikla(l) : '') + '<ul class="pc-sube">' + l.map(function (s) {
      return '<li class="' + (s.kalan ? 'acik' : izinVar && izinKapali(s) ? 'kpl' : '') + '"><div><b>' + hx(s.ad) + '</b><small>' + hx(s.kurum || '') + ' · ' + s.ogrenci + ' öğrenci · yıldız ' + s.yildiz + '/100</small>' + (s.kalan ? '<small class="pc-dur">Açık, ' + sureYaz(s.kalan) + ' kaldı · içeride ' + s.icerde + ' kişi</small>' : '') + '</div><div class="pc-dug">' +
        (s.kalan ? '<button type="button" class="btn primary" data-is="ogt-gir" data-s="' + hx(s.id) + '">Dünyaya gir</button><button type="button" class="btn" data-is="ac" data-dk="0" data-s="' + hx(s.id) + '">Kapat</button>'
          : '<span>Aç:</span>' + o.ayar.sure.map(function (d) { return '<button type="button" class="btn" data-is="ac" data-dk="' + d + '" data-s="' + hx(s.id) + '">' + d + ' dk</button>'; }).join('')) + '</div>' + (izinVar ? izinSatir(s) : '') + sunucuSatir(s) + '</li>';
    }).join('') + '</ul><p class="note">Bu ay kullanılan ücretsiz veri payı: %' + pay + '. Dolarsa sınıf dünyaları ay başına kadar açılmaz, sitenin kalanı etkilenmez.</p></section>';
  }
  /* ---------- öğrenci sunucusu (104, 6.58.7): süreyi seç, arkadaş çağır, aynı haritada oyna. Sf: açık form { dk, sec: {id: 1}, liste, acik: sunucu zaten açık mı } */
  var Sf = null;
  function sunucum() { var s = S.kim === 'ogrenci' && !S.yok && S.durum && S.durum.sunucu; return s || null; }
  function sunucuIste(is, a) { return rpc('ogr_pc_sunucu', Object.assign({ p_token: S.tok, p_is: is }, a || {})).then(function (r) { if (S.durum) S.durum.sunucu = { benim: r.benim, gelen: r.gelen }; return r; }); }
  function kisiSec(f) { // arkadaş düğmeleri; o an sitede olanlar önce
    if (!f.liste) return '<p class="note">Arkadaşların yükleniyor…</p>'; if (!f.liste.length) return '<p class="note">Sınıfında başka öğrenci yok.</p>';
    return '<div class="pc-ark">' + f.liste.slice().sort(function (a, b) { return b.burada - a.burada; }).map(function (k) { var v = !!f.sec[k.id]; return '<button type="button" data-is="sn-kisi" data-k="' + hx(k.id) + '" aria-pressed="' + v + '"' + (v ? ' class="on"' : '') + '>' + hx(k.ad) + (k.burada ? '<small>şu an sitede</small>' : '') + '</button>'; }).join('') + '</div>';
  }
  function secili(f) { return Object.keys(f.sec).filter(function (k) { return f.sec[k]; }); }
  function sunucuFormu(f) {
    var n = secili(f).length; return (f.acik ? '' : '<div class="pc-snr"><span>Ne kadar açık kalsın?</span><div class="pc-izin" role="group" aria-label="Sunucu süresi">' + [20, 40, 60].map(function (d) { return '<button type="button" data-is="sn-dk" data-dk="' + d + '" aria-pressed="' + (f.dk === d) + '"' + (f.dk === d ? ' class="on"' : '') + '>' + d + ' dakika</button>'; }).join('') + '</div></div>') +
      '<h3>Kimi çağırıyorsun?</h3>' + kisiSec(f) + '<div class="pc-oyd"><button type="button" class="btn primary ana" data-is="sn-tamam"' + (f.liste && !f.mesgul ? '' : ' disabled') + '>' + (f.acik ? 'Çağrıları kaydet' : 'Sunucuyu aç') + (n ? ' (' + n + ' arkadaş)' : '') + '</button><button type="button" class="btn" data-is="sn-vazgec">Vazgeç</button></div>';
  }
  function sunucuHtml() {
    var s = sunucum(); if (!s) return ''; var b = s.benim, acik = b && b.kalan > 0, h = '<section class="pkart pc-sn' + (acik || s.gelen.length ? ' pc-acikk' : '') + '"><h2>Arkadaşlarınla oyna</h2>';
    if (s.gelen.length) h += '<ul class="pc-sube">' + s.gelen.map(function (g) { return '<li class="acik"><div><b>' + hx(g.ad) + ' seni sunucusuna çağırdı</b><small>' + (g.icerde ? 'İçeride ' + g.icerde + ' kişi · ' : '') + sureYaz(g.kalan) + ' kaldı</small></div><div class="pc-dug"><button type="button" class="btn primary" data-is="sn-gir" data-o="' + g.oyun + '">Katıl</button></div></li>'; }).join('') + '</ul>';
    if (Sf) return h + sunucuFormu(Sf) + '</section>';
    if (acik) return h + '<p><b>Sunucun açık.</b> ' + sureYaz(b.kalan) + ' kaldı · içeride ' + b.icerde + ' kişi · ' + b.davetli + ' arkadaş çağrılı</p><div class="pc-oyd"><button type="button" class="btn primary" data-is="sn-gir" data-o="' + b.oyun + '">Sunucuma gir</button><button type="button" class="btn" data-is="sn-form">Arkadaş çağır</button><button type="button" class="btn" data-is="sn-kapat">Sunucuyu kapat</button></div></section>';
    return h + '<p>' + (b ? 'Sunucunun süresi doldu, dünyan duruyor. Yeniden aç, kaldığınız yerden sürdürün.' : 'Kendi sunucunu aç, sınıfından istediğin arkadaşlarını çağır, aynı haritada kurun.') + '</p><div class="pc-oyd"><button type="button" class="btn" data-is="sn-form">' + (b ? 'Sunucumu yeniden aç' : 'Sunucu aç') + '</button></div></section>';
  }
  /* Formun düğmeleri; sayfada ve oyunun içinde aynı. yenile: ekranı yeniden çizer, soyle: hata yazar. Dönen: iş bu düğmelerin miydi */
  function sunucuFormAc(yenile, soyle) {
    var s = sunucum(), f = Sf = { dk: 40, sec: {}, liste: null, acik: !!(s && s.benim && s.benim.kalan > 0) }; yenile();
    sunucuIste('bak').then(function (r) { if (Sf !== f) return; f.liste = r.arkadas; r.arkadas.forEach(function (k) { if (k.davetli) f.sec[k.id] = 1; }); yenile(); }, function (e) { if (Sf === f) Sf = null; soyle(hataYaz(e)); yenile(); });
  }
  function sunucuTikla(is, b, yenile, soyle, acildi) {
    if (is === 'sn-form') { sunucuFormAc(yenile, soyle); return true; } if (!Sf) return false; var f = Sf;
    if (is === 'sn-kisi') { f.sec[b.dataset.k] = f.sec[b.dataset.k] ? 0 : 1; yenile(); return true; } if (is === 'sn-dk') { f.dk = +b.dataset.dk; yenile(); return true; } if (is === 'sn-vazgec') { Sf = null; yenile(); return true; }
    if (is !== 'sn-tamam' || f.mesgul) return is === 'sn-tamam'; f.mesgul = true; yenile();
    sunucuIste(f.acik ? 'davet' : 'ac', f.acik ? { p_kisiler: secili(f) } : { p_dk: f.dk, p_kisiler: secili(f) }).then(function (r) { Sf = null; acildi(r, f.acik); }, function (e) { f.mesgul = false; soyle(hataYaz(e)); yenile(); }); return true;
  }
  function sunucuyaGir(no) { var s = sunucum(), ben = s && s.benim && s.benim.oyun === no, g = s && s.gelen.filter(function (x) { return x.oyun === no; })[0]; if (ben || g) basla({ tur: 'ogrenci', oyun: no, kuran: !!ben, ad: ben ? 'senin' : g.ad }, PC.KASABA); }

  /* Oyunu açma kapama: şube şube ya da hepsi birden */
  var IZIN = [['acik', 'Açık'], ['ders', 'Derste kapalı'], ['kapali', 'Kapalı']];
  function izinKapali(s) { return s.izin === 'kapali' || (s.izin === 'ders' && s.derste); }
  function izinDugme(s, secili, ad) { return '<div class="pc-izin" role="group" aria-label="' + hx(ad) + '">' + IZIN.map(function (d) { return '<button type="button" data-is="izin" data-v="' + d[0] + '" data-s="' + hx(s) + '" aria-pressed="' + (secili === d[0]) + '"' + (secili === d[0] ? ' class="on ' + d[0] + '"' : '') + '>' + d[1] + '</button>'; }).join('') + '</div>'; }
  function izinAcikla(l) {
    var ayni = l.every(function (s) { return s.izin === l[0].izin; }) ? l[0].izin : '';
    return '<div class="pc-hepsi"><div><b>Öğrenciler oyunu oynayabilsin mi?</b><small>Derste kapalı: ders saatinde kapanır, teneffüste ve evde açıktır. Kapatınca açık oyunlar da birkaç saniyede kapanır, yapılanlar durur. Öteki oyunlar <a href="oyunlar.html#oi">Oyun atölyesi</a> sayfasından kapatılır.</small></div>' + (l.length > 1 ? '<div class="pc-hps"><span>Hepsinde:</span>' + izinDugme('', ayni, 'Bütün şubelerde oyun') + '</div>' : '') + '</div>';
  }
  function izinSatir(s) {
    var n = s.izin === 'kapali' ? 'Öğrenciler oynayamaz. Yalnız senin süreyle açtığın sınıf dünyasına girerler.' : s.izin !== 'ders' ? '' : s.derste ? 'Şu an ders var, oyun kapalı.' : s.saatli ? 'Şu an ders yok, oyun açık.' : 'Bu şubenin ders saati programında yok; oyun yalnız canlı ders açıkken kapanır.';
    return '<div class="pc-izs"><span>Oyun:</span>' + izinDugme(s.id, s.izin, s.ad + ' şubesinde oyun') + (n ? '<small>' + n + (s.izin === 'ders' && !s.saatli ? ' <a href="program.html">Programını gir</a>' : '') + '</small>' : '') + '</div>';
  }
  function sunucuSatir(s) { // şubede öğrencilerin açtığı sunucular
    return (s.sunucular || []).length ? '<div class="pc-snl"><b>Öğrencilerin açtığı sunucular</b>' + s.sunucular.map(function (x) { return '<div><span>' + hx(x.ad) + '<small>içeride ' + x.icerde + ' kişi · ' + sureYaz(x.kalan) + ' kaldı</small></span><button type="button" class="btn" data-is="ogt-sn" data-o="' + x.oyun + '" data-ad="' + hx(x.ad) + '">Gir, bak</button><button type="button" class="btn" data-is="ogt-sn-kapat" data-o="' + x.oyun + '">Kapat</button></div>'; }).join('') + '</div>' : '';
  }
  function karakterHtml() {
    function sec(ad, i, l, f) { return '<div class="pc-sec"><span>' + ad + '</span>' + l.map(function (x, k) { return '<button type="button" class="' + f + (GOR[i] === k ? ' on' : '') + '" data-is="gor" data-i="' + i + '" data-k="' + k + '"' + (f === 'pc-rk' ? ' style="background:' + x + '" aria-label="' + ad + ' ' + (k + 1) + '"' : '') + ' aria-pressed="' + (GOR[i] === k) + '">' + (f === 'pc-rk' ? '' : hx(x)) + '</button>'; }).join('') + '</div>'; }
    return '<div class="pc-kar"><div class="pc-kar-ic"><canvas id="pc-yuz" width="260" height="300" aria-hidden="true"></canvas><div>' + sec('Giysi', 0, GIYSI, 'pc-rk') + sec('Yüz', 1, YUZ, 'pc-rk') + sec('Saç ve şapka', 2, SAC, 'pc-yz') + sec('Saç rengi', 3, SACRENK, 'pc-rk') + '</div></div></div>';
  }
  function nasilHtml() {
    var a = TUS.ad, T = [['Topla', a('kir') + ' basılı tut; düşen eşyanın yanına git'], ['Koy', a('koy') + '. Ayağının altına koymak için zıpla, havadayken bas'], ['Eşya yap', a('canta') + ' ile çantayı aç, Eşya yap'], ['Canın', 'Yemek ye, yara bandı sar. Bitince uyanırsın, çantan durur'], ['Gece', 'Yaratıklar gelir; ışık yak, eve gir ya da vur'], ['Buluş', a('bulus') + ' ile meydana git, arsa al, arkadaşını çağır']];
    return '<dl class="pc-tus">' + T.map(function (t) { return '<div><dt>' + t[0] + '</dt><dd>' + t[1] + '</dd></div>'; }).join('') + '</dl><p class="note">Tablet, telefon ve akıllı tahtada: solda yürüme topuzu, ekranı sürükleyince bakış. Dokununca kullanır ya da koyar, parmağını basılı tutunca kırar.</p><h3>Tuşlar</h3>' + TUS.html();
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
    var b = e.target.closest('[data-is]'); if (!b) return; var is = b.dataset.is; if (TUS.tikla(is, b)) return; TUS.birak();
    if (is === 'gor') { GOR[+b.dataset.i] = +b.dataset.k; ayarSakla(); SON = ''; ciz(); return; }
    if (is === 'yerel') return basla({ tur: 'yerel' }, +b.dataset.d);
    if (is === 'sinif') return basla({ tur: 'ogrenci' }, +b.dataset.d);
    if (is === 'sn-gir') return sunucuyaGir(+b.dataset.o); if (is === 'sn-kapat') { b.disabled = true; return sunucuIste('kapat').then(function () { S.hata = ''; }, function (x) { S.hata = hataYaz(x); }).then(function () { SON = ''; ciz(); }); }
    if (sunucuTikla(is, b, function () { if (!OY) { SON = ''; ciz(); } }, function (m) { S.hata = m; }, function (r, acikti) { S.hata = ''; SON = ''; ciz(); if (!acikti) sunucuyaGir(r.benim.oyun); })) return;
    if (is === 'ogt-sn') return basla({ tur: 'ogretmen', oyun: +b.dataset.o, ad: b.dataset.ad }, PC.KASABA); if (is === 'ogt-sn-kapat') { b.disabled = true; rpc('ogt_pc_sunucu_kapat', { p_oyun: +b.dataset.o }).then(function (r) { S.ogt = r; S.hata = ''; }, function (x) { S.hata = hataYaz(x); }).then(function () { SON = ''; ciz(); }); return; }
    if (is === 'ogt-gir') return basla({ tur: 'ogretmen', sube: b.dataset.s }, PC.KASABA);
    if (is === 'izin') { // kurum süzülüyse "Hepsinde" yalnız görünen şubeleri değiştirir
      b.disabled = true; rpc('ogt_pc_izin', { p_subeler: b.dataset.s ? [b.dataset.s] : gorunen().map(function (s) { return s.id; }), p_durum: b.dataset.v }).then(function (r) { S.ogt = r; S.hata = ''; }, function (x) { S.hata = hataYaz(x); }).then(function () { SON = ''; ciz(); }); return;
    }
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
    ['Mahalle', 'Beş ev, bir yol ve bir park yap. Her evin kapısı olsun.'], ['Piksel resim', 'Renkli bloklarla duvara bir kalp ya da gülen yüz çiz.'], ['Yeraltı evi', 'Tepenin içini oy, tavanına kristal yerleştir.'], ['Deniz feneri', 'Kırmızı beyaz çizgili olsun, tepesinde ışık yansın.'], ['Tren istasyonu', 'Hız yolundan ray yap, iki durağı bağla.'], ['Hayvan bahçesi', 'Hayvanlar için gölgelik ve su yap.'], ['Saat kulesi', 'Dört yüzüne de saat çiz.'], ['Roket', 'Metal levhadan gövde, renkli bloktan alev yap.'], ['Çiftlik', 'Tarla aç, üç ekin ek, çitle çevir. İçine bir ahır yap.'], ['Lunapark treni', 'Rayı tepeden aşağı döşe, altına hız yolu koy, vagonla dolaş.'], ['Kendi yanan sokak', 'Kablo çek; tek kolla bütün sokak lambaları yansın.'], ['Şifreli kapı', 'VE bloğuna iki kol bağla. Kapı yalnız ikisi de açıkken açılsın.'], ['Gece lambası', 'DEĞİL bloğunun üstüne lamba koy. Kolu açınca sönsün.'], ['Gökdelen', 'Beş kat yap, her kata asansör koy.'], ['Fişek gösterisi', 'Fişek kutularını sıraya diz, hepsini tek düğmeye bağla.']];
  var OY = null;
  function basla(ag, dunya) {
    if (OY) return; sesHazir(); clearTimeout(saat);
    var kap = document.createElement('div'); kap.className = 'pc-oyun'; kap.innerHTML = '<canvas class="pc-tuval" tabindex="0" aria-label="Blok İstanbul oyun alanı"></canvas><div class="pc-adlar"></div><i class="pc-arti" aria-hidden="true"></i><div class="pc-vur" hidden><i></i></div>' +
      '<div class="pc-ust"><div class="pc-sol"><div class="pc-bilgi" aria-live="off"></div><div class="pc-gorev" hidden></div></div><div class="pc-dgm"></div></div><div class="pc-cagri" hidden></div><div class="pc-hbr" role="status" aria-live="polite"></div><div class="pc-uyku" hidden></div><div class="pc-durum" hidden><div class="pc-etki" hidden></div><div class="pc-kalp" role="img"></div><div class="pc-nefes" hidden></div><div class="pc-enerji" role="img" title="Tokluk: yemek yiyince dolar" hidden></div><div class="pc-sev" role="img" title="Seviye" hidden></div></div><div class="pc-cubuk"></div>' +
      '<div class="pc-dok" hidden><div class="pc-topuz"><i></i></div><div class="pc-sag"><button type="button" data-t="uc">Uç</button><button type="button" data-t="kip"></button><button type="button" data-t="zipla">Zıpla</button><button type="button" data-t="egil">Eğil</button><button type="button" data-t="in" hidden>İn</button></div></div>' +
      '<div class="pc-pan" hidden></div><div class="pc-yukle"><b>Dünya hazırlanıyor</b><span></span></div>';
    document.body.appendChild(kap); document.body.classList.add('pc-acik');
    try { OY = Oyun(kap, ag, dunya); } catch (e) { kap.remove(); document.body.classList.remove('pc-acik'); OY = null; S.hata = e.message === 'webgl' || /shader/.test(e.message) ? 'Bu tarayıcı 3 boyutlu çizimi açamadı. Chrome ya da Edge ile dene.' : e.message; if (window.DA_DENE) console.log('PC', e.stack); SON = ''; ciz(); getir(); }
    if (window.DA_DENE) window.DA_PC = OY;
  }

  function Oyun(kap, ag, ilkDunya) {
    var q = function (s) { return kap.querySelector(s); }, tuval = q('.pc-tuval'), pan = q('.pc-pan'), bilgi = q('.pc-bilgi'), hbr = q('.pc-hbr'), adlar = q('.pc-adlar'), dok = q('.pc-dok'), yukle = q('.pc-yukle');
    var kaba = window.matchMedia && matchMedia('(pointer:coarse)').matches, kalite = AYAR.kalite; if (kalite === undefined) kalite = (navigator.hardwareConcurrency || 4) <= 2 || (navigator.deviceMemory || 8) <= 4 || kaba ? 0 : 1;
    var M = PCMotor(tuval, { kalite: kalite, hazir: function () {}, koptu: function () { haber('Ekran kartı durdu, dünya yeniden açılıyor…'); setTimeout(function () { if (bitti) return; var d = O.dunya; bitir(); basla(ag, d); }, 600); } });
    var P = { x: 0, y: 60, z: 8, vx: 0, vy: 0, vz: 0, yon: 0, egim: -0.08, yerde: false, uc: false, suda: false }, O = { ag: ag, M: M, P: P, dunya: ilkDunya, no: 0, yapim: true, kisiler: {}, yildiz: [], kural: 0, baygin: null, bagli: true, hazir: false, kac: 1, elt: 1, gor3: false };
    var tus = {}, sec = 0, son = 0, bitti = false, panAd = '', cikiyor = false, dokun = false, kip = 'kir', fark = 0; // fark: sunucu saati - yerel saat
    function simdi() { return Date.now() + fark; }
    var hs = 0; function haber(m, sn) { hbr.textContent = m; hbr.classList.add('on'); clearTimeout(hs); hs = setTimeout(function () { hbr.classList.remove('on'); }, (sn || 3) * 1000); }

    /* ---------- tek başına: yalnız değişen bloklar saklanır */
    var YD = null, ys = 0;
    function yerelAc(d) { AYAR.sonY = d; O.kural = AYAR.yk || 0; YD = oku(YER + d); if (!YD || !YD.tohum) YD = { tohum: Math.floor(Math.random() * 1e9), d: {}, yildiz: [] }; M.dunyaAc(d, YD.tohum); CR.yerelAc(YD); X.yukle('y'); GV.yukle('y'); X.guncelle(true); O.yildiz = YD.yildiz; var l = []; Object.keys(YD.d).forEach(function (k) { var a = k.split(','), v = YD.d[k]; for (var i = 0; i < v.length; i += 2) l.push(+a[0] * 16 + (v[i] & 15), v[i] >> 8, +a[1] * 16 + (v[i] >> 4 & 15), v[i + 1]); }); M.koy(l, true); }
    function yerelYaz(l) { for (var i = 0; i < l.length; i += 4) { var k = (l[i] >> 4) + ',' + (l[i + 2] >> 4), n = l[i + 1] * 256 + (l[i + 2] & 15) * 16 + (l[i] & 15), v = YD.d[k] = YD.d[k] || [], j = -1; for (var a = 0; a < v.length; a += 2) if (v[a] === n) { j = a; break; } if (j < 0) v.push(n, l[i + 3]); else v[j + 1] = l[i + 3]; } yerelSakla(); }
    var gelenVar = {}; ((sunucum() || {}).gelen || []).forEach(function (g) { gelenVar[g.oyun + ':' + g.ad] = 1; });
    var izinSaat = 0; // tek başına oynayan öğrenci: öğretmen kapattıysa ya da ders başladıysa oyun da kapanır. İnternet yoksa sürer
    function izinBak() {
      clearTimeout(izinSaat); if (bitti || ag.tur !== 'yerel' || S.kim !== 'ogrenci' || !S.durum || !S.durum.izin) return;
      izinSaat = setTimeout(function () { rpc('ogr_pc_izin', { p_token: S.tok }).then(function (i) {
        if (bitti) return; if (i.acik) { (i.gelen || []).forEach(function (g) { var a = g.oyun + ':' + g.ad; if (gelenVar[a]) return; gelenVar[a] = 1; haber(g.ad + ' seni sunucusuna çağırdı. Katılmak için oyundan çık.', 7); nota(660, 0, 0.14, 0.09); nota(880, 0.15, 0.2, 0.09); }); return; } S.durum.izin = i; cik((i.neden === 'ders' ? 'Ders başladı. ' : '') + kapaliYazi(i) + ' Yaptıkların saklandı.'); }, function (e) { if (!bitti && oturumBitti(e)) cik('Oturumun bitti. Yaptıkların saklandı; oynamak için yeniden giriş yap.'); }).then(izinBak); }, 10000);
    }
    function yerelSakla() { clearTimeout(ys); ys = setTimeout(yerelHemen, 1500); }
    function yerelHemen() { clearTimeout(ys); if (!YD || ag.tur !== 'yerel') return; YD.yildiz = O.yildiz; YD.yer = [P.x, P.y, P.z, P.yon]; if (!sakla(YER + O.dunya, YD)) haber('Bu bilgisayarda yer kalmadı; son yaptıkların saklanamadı.', 6); }

    /* ---------- sınıf: eşleşme. Bölge ve eş istekleri sırayla gider, üst üste binmez */
    var sira = 0, sonT = 0, giden = [], bekleyen = [], yol = [], bolge = {}, isaret = 0, yilGon = null, kisiAn = 0, sonCagri = '', sonK = {}, hataSay = 0, ARA = 1000, esSaat = 0, tur = 0;
    function pc(ad, a) { a = a || {}; if (ag.oyun) { var s_ = { p_oyun: ag.oyun, p_is: ad, p_v: a }; if (ag.tur === 'ogrenci') s_.p_token = S.tok; return rpc((ag.tur === 'ogrenci' ? 'ogr' : 'ogt') + '_pc_s', s_); } if (ag.tur === 'ogrenci') a.p_token = S.tok; else a.p_sube = ag.sube; return rpc((ag.tur === 'ogrenci' ? 'ogr' : 'ogt') + '_pc_' + ad, a); }
    function sinifAc(d) {
      var no = ++tur; clearTimeout(esSaat);
      return pc('gir', { p_dunya: d, p_gor: GOR.join('-') }).then(function (r) {
        if (bitti || no !== tur) return; O.no = r.no; fark = r.t - Date.now(); sonT = 0; sira = r.sira; O.yildiz = r.yildiz; O.yapim = r.yapim; O.kural = r.ku || 0; if (O.uyku) GC.kalk(); O.kayma = undefined; GC.kayma(r.ky || 0); CR.arsalar(r.arsa); X.yukle(r.k || 'x' + r.tohum + '-' + r.no, r.c); GV.yukle(r.k || 'x' + r.tohum + '-' + r.no); X.guncelle(true); O.kalan = r.kalan; O.kalanAn = Date.now(); bolge = {}; giden = []; bekleyen = []; yol = []; Object.keys(O.kisiler).forEach(function (n) { if (O.kisiler[n].et) O.kisiler[n].et.remove(); }); O.kisiler = {}; sonK = {};
        M.dunyaAc(d, r.tohum); yildizUygula(); dongu(no);
      });
    }
    var KAPANDI = ag.oyun ? 'Sunucu kapandı. Yaptıklarınız saklandı.' : 'Öğretmenin dünyayı kapattı. Yaptıkların saklandı.'; // hangi istek yakalarsa yakalasın aynı yazı
    function dongu(no) {
      if (bitti || no !== tur) return; var t0 = Date.now();
      if (document.hidden) { esSaat = setTimeout(function () { dongu(no); }, 1500); return; } // sekme arkadayken durur
      bolgeGetir().then(function () { return es(); }).then(function () { cantaGonder(); hataSay = 0; if (!O.bagli) { O.bagli = true; haber('Bağlantı geri geldi.'); } }, function (e) {
        if (no !== tur || bitti) return; hataSay++; bekleyen = giden.concat(bekleyen); giden = [];
        if (/Oturumun bitti|kapalı|yönetir|davetli değil/i.test(e.message || '')) return cik(/^Dünya şu an kapalı/.test(e.message) ? KAPANDI : e.message); if (hataSay > 1 && O.bagli) { O.bagli = false; haber('Bağlantı koptu. Oynamaya devam et, yeniden deneniyor…', 6); }
      }).then(function () { if (!bitti && no === tur) esSaat = setTimeout(function () { dongu(no); }, Math.max(60, (hataSay ? Math.min(8000, 1500 * hataSay) : bos() ? ARA * 3 : ARA) - (Date.now() - t0))); });
    }
    var cantaAn = Date.now(); function cantaGonder(hemen) { // çanta yarım dakikada bir ve çıkarken sunucuya da yazılır
      if (ag.tur === 'yerel' || (!hemen && Date.now() - cantaAn < 30000)) return Promise.resolve(); cantaAn = Date.now(); var v = X.gidecek(); return v ? pc('canta', { p_veri: v }).catch(function () { X.gitmedi(); }) : Promise.resolve();
    }
    function kuralGeldi(k) { if (k === O.kural) return; var e = O.kural; O.kural = k; X.guncelle(); if ((e ^ k) & 6) haber(k & 4 ? 'Birbirine vurma kapandı.' : k & 2 ? 'Birbirine vurma her yerde açıldı. Meydan yine güvenli.' : 'Yastık savaşı yalnız çarşıdaki oyun alanında.', 4); }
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
      if (!yol.length) return ''; var l = yol.slice(-5), a = l[0], ek = X.yolEk(), s = a.join(',') + ek; for (var i = 1; i < l.length; i++) s += ';' + (l[i][0] - l[i - 1][0]) + ',' + (l[i][1] - l[i - 1][1]) + ',' + (l[i][2] - l[i - 1][2]) + ',' + l[i][3];
      if (l.every(function (x) { return x.join() === a.join(); })) s = a.join(',') + ek; yol = l.slice(-1); return s;
    }
    function es() {
      giden = bekleyen.splice(0, 320); var y = yolYaz(), t0 = Date.now(), im = isaret, yg = yilGon; isaret = 0; if (!y) y = [Math.round(P.x * 10), Math.round(P.y * 10), Math.round(P.z * 10), 0].join(',');
      return pc('es', { p_sira: sira, p_t: sonT, p_yol: y, p_isaret: im, p_d: giden, p_yildiz: yg, p_yn: O.yildiz.length }).then(function (r) {
        giden = []; if (yilGon === yg) yilGon = null; if (r.kapali) return cik(KAPANDI); if (r.gir) { sinifAc(O.dunya); return; }
        var gel = Date.now(); fark = r.t - (t0 + gel) / 2; sonT = r.t; ARA = r.a || 1000; O.kac = r.kac; O.kalan = r.b; O.kalanAn = gel; O.sureMs = gel - t0;
        if (r.y !== O.yapim) { O.yapim = r.y; haber(r.y ? 'Yapım açıldı, kurabilirsin.' : 'Öğretmenin yapımı durdurdu. Şimdi keşif zamanı.', 5); }
        if (r.ku !== undefined) kuralGeldi(r.ku); if (r.ky !== undefined) GC.kayma(r.ky); if (r.ar) CR.arsalar(r.ar); if (r.cg) CR.cagriGeldi(r.cg);
        if (r.r) { uygula(r.r); if (O.yapim) haber('Bu değişiklik kabul edilmedi.'); }
        if (r.tazele) { bolge = {}; } else uygula(r.d, true); sira = r.s;
        if (r.yl) { O.yildiz = r.yl; yildizUygula(); }
        kisiIsle(r); if (r.c && r.c.an !== sonCagri) { sonCagri = r.c.an; cagrildim(r.c); }
      });
    }
    function uygula(d, efekt) {
      var kilit = {}, l = []; for (var i = 0; i < bekleyen.length; i += 4) kilit[bekleyen[i] + ',' + bekleyen[i + 1] + ',' + bekleyen[i + 2]] = 1;
      for (i = 0; i < d.length; i += 4) { if (kilit[d[i] + ',' + d[i + 1] + ',' + d[i + 2]]) continue; var es_ = M.blok(d[i], d[i + 1], d[i + 2]); if (M.var_(d[i], d[i + 2]) && es_ === d[i + 3]) continue; if (efekt && es_ && d[i + 3] === 0 && d.length < 120 && Math.hypot(d[i] - P.x, d[i + 2] - P.z) < 24) M.kir(d[i], d[i + 1], d[i + 2], es_); l.push(d[i], d[i + 1], d[i + 2], d[i + 3]); }
      if (l.length) { M.koy(l); if (efekt && l.length < 400) { O.uzakta = true; X.degisti(l); O.uzakta = false; } }
    }
    function yildizUygula() { var l = []; O.yildiz.forEach(function (i) { var p = M.yildiz[i]; if (p) l.push(p[0], p[1], p[2], 0); }); if (l.length) M.koy(l); }
    function kisiIsle(r) {
      var var_ = {}, yeni = false; r.n.forEach(function (n) { var_[n] = 1; if (!O.kisiler[n]) { O.kisiler[n] = { no: n, ad: '', gor: [0, 0, 1, 0], o: [] }; yeni = true; } if (!O.kisiler[n].ad) yeni = true; });
      Object.keys(O.kisiler).forEach(function (n) { if (!var_[n]) { var e = O.kisiler[n].et; if (e) e.remove(); delete O.kisiler[n]; } });
      r.k.forEach(function (k) {
        var p = O.kisiler[k[0]], t = r.t - k[1]; if (!p || Math.abs((sonK[k[0]] || 0) - t) < 3 || !k[2]) return; sonK[k[0]] = t; var s = k[2].split(';'), x = 0, y = 0, z = 0;
        var e0 = s[0].split(','); p.durum = +e0[4] || 0; p.olay = +e0[5] || 0;
        s.forEach(function (e, i) { e = e.split(',').map(Number); if (i) { x += e[0]; y += e[1]; z += e[2]; } else { x = e[0]; y = e[1]; z = e[2]; } var tt = t - (s.length - 1 - i) * 250, L = p.o[p.o.length - 1]; if (!L || tt > L.t + 20) p.o.push({ t: tt, x: x / 10, y: y / 10, z: z / 10, a: e[3] / 40.58 }); });
        if (p.o.length > 40) p.o.splice(0, p.o.length - 40); if (k[3]) { p.isaret = k[3]; p.isaretAn = Date.now(); nota(880, 0, 0.12, 0.06); } X.olayGeldi(p, p.olay || 0); YS.vurGeldi(p, +e0[6] || 0); YS.yarGeldi(p, e0.slice(7).map(Number));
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
    function yerles(v) { YS.isinlandi(); P.arac = null; P.x = v.x; P.y = v.y; P.z = v.z; P.vx = P.vy = P.vz = 0; if (v.yon !== undefined) P.yon = v.yon; if (v.uc !== undefined) P.uc = v.uc; O.sabit = true; YS.isinlandi(); }
    function git(v) { P.otur = null; if (v.dunya !== undefined && v.dunya !== O.dunya) return dunyaAc(v.dunya, v); if (v.y === undefined) v.y = Math.max(M.ur.yuzey(Math.floor(v.x), Math.floor(v.z)), PC.DENIZ) + 2; yerles(v); panelKapat(); }
    function yuklemeGoster(a) { yukle.hidden = !a; if (a) yukle.querySelector('span').textContent = PC.DUNYA[O.dunya].ad; }

    /* ---------- hareket ve çarpışma */
    var EN = 0.3, AYAKTA = 1.62, BOY = AYAKTA, gozY = 1.44; function goz() { return gozY; } // eğilince boy 0,96: bir blokluk aralıktan geçer
    /* Tam bloklar bütün hücre, ev eşyası (T 8) kendi kutularıyla çarpar. muaf: içinde kalınan eşya (kapanan kapı) oyuncuyu sıkıştırmaz. */
    var muaf = {}, EPS = 0.00005;
    function komsu(x, y, z) { return function (a, b, c) { return M.blok(x + a, y + b, z + c); }; }
    function carpan(x, y, z, f, boy) { boy = boy || BOY; // çarpan her kutu için f(üst yükseklik, eşya mı, hücre); f true dönerse durur
      for (var a = Math.floor(x - EN); a <= Math.floor(x + EN); a++) for (var b = Math.floor(y) - 1; b <= Math.floor(y + boy); b++) for (var c = Math.floor(z - EN); c <= Math.floor(z + EN); c++) {
        var n = M.blok(a, b, c); if (!n) continue; if (PC.tam(n)) { if (b >= Math.floor(y) && f(b + 1, false, '')) return true; continue; } var kt = PC.kutu(n); if (!kt && PC.T[n] !== 11) continue; var ad = a + ',' + b + ',' + c; if (muaf[ad]) continue;
        var l = kt ? [kt.map(function (v) { return v * 16; })] : PC.carpisma(n, komsu(a, b, c)) || []; for (var i = 0; i < l.length; i++) { var k = l[i]; if (x + EN > a + k[0] / 16 && x - EN < a + k[3] / 16 && y + boy > b + k[1] / 16 && y < b + k[4] / 16 - EPS && z + EN > c + k[2] / 16 && z - EN < c + k[5] / 16 && f(b + k[4] / 16, true, ad)) return true; }
      } return false;
    }
    function doluMu(x, y, z, boy) { return carpan(x, y, z, function () { return true; }, boy); }
    function tepe(x, y, z, boy) { var t = -1; carpan(x, y, z, function (u) { t = Math.max(t, u); }, boy); return t; }
    function kosu() { return tus.kos || tus.cift || tz.y < -0.95; }
    function tirmanir(b) { return PC.T[b] === 7 || (PC.T[b] === 11 && PC.B[b].es === 'merdiven'); }
    function adim(dt) {
      var B = function (y) { return M.blok(Math.floor(P.x), Math.floor(P.y + y), Math.floor(P.z)); };
      if (!M.var_(Math.floor(P.x), Math.floor(P.z))) return; // zemini gelmeden düşme
      muaf = {}; var ic = [], blokta = false; carpan(P.x, P.y, P.z, function (u, e, ad) { if (e) ic.push(ad); else blokta = true; }); ic.forEach(function (ad) { muaf[ad] = 1; });
      if (X.adim(dt)) return kenarBak(); var y0_ = P.y; if (X.asansor()) { if (Math.abs(P.y - y0_) > 2) GV.olay('asansor'); return; }
      if (P.otur) { if (tz.x || tz.y || tus.ileri || tus.geri || tus.sag || tus.sol || tus.zipla || tus.in_ || !oturak(M.blok(P.otur[0], P.otur[1], P.otur[2]))) { P.otur = null; P.y += 0.02; } else { P.vx = P.vy = P.vz = 0; P.yerde = true; O.hiz = 0; return; } }
      if (!P.uc && !O.sabit && blokta) P.y = Math.floor(P.y) + 1.0001; // üstüne blok gelen oyuncu yukarı çıkar
      if (O.sabit) { O.sabit = false; for (var n = 0; n < 60 && doluMu(P.x, P.y, P.z); n++) P.y += 1; }
      if (O.uyku) { if (tz.x || tz.y || tus.ileri || tus.geri || tus.sag || tus.sol || tus.zipla || tus.in_) GC.kalk(); else { P.vx = P.vy = P.vz = 0; P.yerde = true; O.hiz = 0; return; } }
      var bb = B(0.1), t0 = PC.T[bb], t1 = PC.T[B(0.9)], su = t0 === 3 || t1 === 3, tirman = tirmanir(bb) || tirmanir(B(0.9)), alt = B(-0.1), g = PC.DUNYA[O.dunya].yer; P.suda = PC.T[B(gozY)] === 3;
      var eg = tus.in_ && !P.uc && !P.arac && !su && !tirman && alt !== 239; if (eg) { P.egil = true; BOY = 0.96; } else if (P.egil && !doluMu(P.x, P.y, P.z, AYAKTA)) { P.egil = false; BOY = AYAKTA; } gozY += ((P.egil ? 0.82 : 1.44) - gozY) * Math.min(1, dt * 14); var yerdeydi = P.yerde && P.egil;
      var ix = (tus.sag ? 1 : 0) - (tus.sol ? 1 : 0) + tz.x, iz = (tus.geri ? 1 : 0) - (tus.ileri ? 1 : 0) + tz.y, L = Math.hypot(ix, iz); if (L > 1) { ix /= L; iz /= L; }
      var kos_ = kosu() && !P.egil && X.kosar(), hiz = (kos_ ? 6.6 : 4.5) * X.hizK(); if (P.arac === 'at') hiz = 10; if (P.egil) hiz = 1.8; if (P.uc) hiz = kosu() ? 22 : 12; else if (su) hiz = 3; if (!P.uc && P.yerde && alt === 32) hiz *= 2.4; if (guclu() && !P.uc) hiz *= 1.4; if (GC.et('hiz') && !P.uc) hiz *= 1.45;
      var c = Math.cos(P.yon), s = Math.sin(P.yon), hx_ = (ix * c + iz * s) * hiz, hz = (-ix * s + iz * c) * hiz, iv = P.uc ? 8 : P.yerde ? (alt === 9 ? 1.6 : 14) : 5; iv = Math.min(1, iv * dt);
      P.vx += (hx_ - P.vx) * iv; P.vz += (hz - P.vz) * iv;
      if (P.arac === 'planor') X.planor(dt); else if (P.uc) P.vy += (((tus.zipla ? 1 : 0) - (tus.in_ ? 1 : 0)) * 9 - P.vy) * Math.min(1, 9 * dt);
      else if (tirman) P.vy = tus.zipla || iz < -0.1 ? 3.2 : tus.in_ ? -3 : Math.max(P.vy * 0.8, -1.4);
      else if (su) { P.vy += (tus.zipla ? 9 : -5) * dt; P.vy *= 1 - Math.min(1, 2.4 * dt); if (tus.zipla && PC.T[B(0.9)] !== 3) P.vy = Math.max(P.vy, 5.4); }
      else { P.vy -= 25 * g * dt; if (P.vy < -46) P.vy = -46; if ((CUBUK[sec] === 304 || GC.et('tuy')) && P.vy < -2.4) P.vy = -2.4; if ((tus.zipla || ziplaT) && P.yerde) { P.vy = (g < 0.5 ? 6.4 : 8.1) * (GC.et('zipla') ? 1.45 : guclu() || P.arac === 'at' ? 1.25 : 1); P.yerde = false; } }
      if (P.yerde && alt === 31 && !tus.in_) { P.vy = g < 0.5 ? 11 : 17; P.yerde = false; nota(220, 0, 0.1, 0.1, 'sine'); nota(440, 0.06, 0.16, 0.1, 'sine'); }
      var once = P.vy, m = Math.max(1, Math.ceil(Math.max(Math.abs(P.vx), Math.abs(P.vy), Math.abs(P.vz)) * dt / 0.24)), h = dt / m; P.yerde = false;
      for (var i = 0; i < m; i++) {
        var y0 = P.y; P.y += P.vy * h; var tp_ = tepe(P.x, P.y, P.z); if (tp_ >= 0) { if (P.vy < 0) { P.y = tp_ + 0.0001; if (P.y > y0 + 0.02 || doluMu(P.x, P.y, P.z)) P.y = y0; P.yerde = true; } else P.y = y0; P.vy = 0; }
        var en = false; P.x += P.vx * h; if (doluMu(P.x, P.y, P.z)) { P.x -= P.vx * h; en = true; if (!basamak(P.vx * h, 0)) P.vx = 0; } else if (yerdeydi && P.vy <= 0 && tepe(P.x, P.y - 0.55, P.z) < 0) { P.x -= P.vx * h; P.vx = 0; } // eğilen kenardan düşmez
        P.z += P.vz * h; if (doluMu(P.x, P.y, P.z)) { P.z -= P.vz * h; en = true; if (!basamak(0, P.vz * h)) P.vz = 0; } else if (yerdeydi && P.vy <= 0 && tepe(P.x, P.y - 0.55, P.z) < 0) { P.z -= P.vz * h; P.vz = 0; }
      }
      if (P.yerde && P.uc && tus.in_) P.uc = false; if (P.yerde && once < -9) hisir(300, 0.12, Math.min(0.5, -once / 50));
      kenarBak();
      // adım sesi, nota taşı
      var yy = Math.hypot(P.vx, P.vz); O.hiz = P.yerde ? yy / 4.5 : 0; O.yurume = (O.yurume || 0) + (P.yerde ? yy * dt : 0); if (O.yurume > 2.1) { O.yurume = 0; hisir(PC.T[alt] === 1 ? 700 : 1800, 0.05, 0.07); X.yurudu(2.1, kos_); }
      var an = P.yerde && alt === 33 ? Math.floor(P.x) + ',' + Math.floor(P.z) : ''; if (an && an !== O.notaAn) notaCal(Math.floor(P.x), Math.floor(P.z)); O.notaAn = an;
      // geçit: içine girince o dünyaya gider
      var gc = PC.T[B(0.2)] === 6 ? B(0.2) : PC.T[B(1)] === 6 ? B(1) : 0; if (gc && Date.now() - O.gecis > 2500) { [523, 659, 784, 1047].forEach(function (f, i) { nota(f, i * 0.07, 0.3, 0.08); }); dunyaAc(gc - 42); }
    }
    function notaCal(x, z) { if (!O.uzakta) GV.olay('nota'); nota(GAM[(x + z) & 7], 0, 0.5, 0.16); }
    function kenarBak() { var K = PC.YARI - 1; P.x = Math.max(-K, Math.min(K, P.x)); P.z = Math.max(-K, Math.min(K, P.z)); if (P.y > 180) P.y = 180; if (P.y < -18) { haber('Düştün! Başlangıç meydanına döndün.'); yerles({ x: 0, y: PC.ORTA + 1, z: 8, yon: 0 }); } }
    function basamak(dx, dz) { // bir blokluk basamağı kendiliğinden çıkar
      if (P.uc || !(P.yerde || PC.T[M.blok(Math.floor(P.x), Math.floor(P.y + 0.1), Math.floor(P.z))] === 3) || AYAR.basamak === 0) return false;
      var t = tepe(P.x + dx, P.y, P.z + dz) + 0.0001; if (t - P.y <= 0.6 && !doluMu(P.x, t, P.z) && !doluMu(P.x + dx, t, P.z + dz)) { P.kay = (P.kay || 0) + t - P.y; P.y = t; P.x += dx; P.z += dz; return true; } // yarım blok ve basamak: zıplamadan
      if (t - P.y > 1.02 || P.egil) return false;
      if (doluMu(P.x, P.y + 1.02, P.z) || doluMu(P.x + dx * 2, P.y + 1.02, P.z + dz * 2)) return false; if (P.vy <= 0) P.vy = PC.DUNYA[O.dunya].yer < 0.5 ? 5 : 7.4; P.yerde = false; return true;
    }

    /* ---------- hedef blok, kır, koy */
    function isin(egim, yon) {
      var dx = -Math.sin(yon) * Math.cos(egim), dy = Math.sin(egim), dz = -Math.cos(yon) * Math.cos(egim), x = P.x, y = P.y + gozY, z = P.z, X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), sx = dx > 0 ? 1 : -1, sy = dy > 0 ? 1 : -1, sz = dz > 0 ? 1 : -1, n = [0, 0, 0];
      var tx = dx ? ((sx > 0 ? X + 1 : X) - x) / dx : 1e9, ty = dy ? ((sy > 0 ? Y + 1 : Y) - y) / dy : 1e9, tz_ = dz ? ((sz > 0 ? Z + 1 : Z) - z) / dz : 1e9, t = 0;
      function vur(b, X, Y, Z) { // eşyada ışın kutulara değerse
        var en_ = null; secim(b, X, Y, Z).forEach(function (k) { var o = [x - X, y - Y, z - Z], v = [dx, dy, dz], a = 0, c = 7, m = null; for (var i = 0; i < 3; i++) { var p0 = (k[i] / 16 - o[i]) / v[i], p1 = (k[i + 3] / 16 - o[i]) / v[i], yn = -1; if (p0 > p1) { var tt = p0; p0 = p1; p1 = tt; yn = 1; } if (p0 > a) { a = p0; m = [0, 0, 0]; m[i] = yn; } c = Math.min(c, p1); } if (a < c && m && (!en_ || a < en_.u)) en_ = { x: X, y: Y, z: Z, n: m, b: b, u: a }; });
        if (en_) en_.k = sinir(secim(b, X, Y, Z)); return en_;
      }
      if (!dx) dx = 1e-9; if (!dy) dy = 1e-9; if (!dz) dz = 1e-9; var ilk = M.blok(X, Y, Z), r = (PC.T[ilk] === 11 || PC.T[ilk] === 8) && vur(ilk, X, Y, Z); if (r) return r;
      while (t < 7) { if (tx < ty && tx < tz_) { X += sx; t = tx; tx += Math.abs(1 / dx); n = [-sx, 0, 0]; } else if (ty < tz_) { Y += sy; t = ty; ty += Math.abs(1 / dy); n = [0, -sy, 0]; } else { Z += sz; t = tz_; tz_ += Math.abs(1 / dz); n = [0, 0, -sz]; } var b = M.blok(X, Y, Z); if (b && (PC.T[b] === 11 || PC.T[b] === 8)) { r = vur(b, X, Y, Z); if (r) return r; continue; } if (b && PC.T[b] !== 3 && t < 7 && Y >= 0) return { x: X, y: Y, z: Z, n: n, b: b, u: t }; } return null;
    }
    function sinir(l) { var a = [16, 16, 16, 0, 0, 0]; l.forEach(function (k) { for (var i = 0; i < 6; i++) a[i] = i < 3 ? Math.min(a[i], Math.max(0, k[i])) : Math.max(a[i], Math.min(16, k[i])); }); return a; }
    function secim(b, x, y, z) { if (PC.T[b] === 8) return [[0, 0, 0, 16, 8, 16]]; var l = PC.model(b, komsu(x, y, z)); return PC.B[b].es === 'basamak' ? l : [sinir(l)]; }
    function meydanda(x, z) { return x >= -PC.KORU && x <= PC.KORU && z >= -PC.KORU && z <= PC.KORU; }
    function korunur(x, z) { return meydanda(x, z) || !!CR.yasak(x, z); } // değiştirilemeyen yer: meydan, çarşı, başkasının arsası
    var gecmis = [], sonCok = 0;
    function degistir(l, unut) {
      if (!unut) { var e = []; for (var j = 0; j < l.length; j += 4) e.push(l[j], l[j + 1], l[j + 2], M.blok(l[j], l[j + 1], l[j + 2]), l[j + 3]); gecmis.push(e); if (gecmis.length > 40) gecmis.shift(); }
      GV.degis(l, !unut); M.koy(l); if (ag.tur === 'yerel') yerelYaz(l); else { for (var i = 0; i < l.length; i++) bekleyen.push(l[i]); } X.degisti(l); X.devreTaze(l); }
    function izin(h, x, z) { if (!O.yapim) { haber('Yapım şu an kapalı.'); return false; } var ys_ = meydanda(x, z) ? 'Başlangıç meydanı herkesindir, değiştirilemez.' : CR.yasak(x, z); if (ys_) { haber(ys_, 2.5); return false; } if (Math.abs(x + 0.5) > PC.YARI || Math.abs(z + 0.5) > PC.YARI) { haber('Dünyanın kenarındasın.'); return false; } if (bekleyen.length > 1200) { haber('Biraz bekle, yaptıkların sınıfa gönderiliyor.'); return false; } return true; }
    function cokHazir(n) { if (ag.tur === 'yerel' || n < 40) return true; if (Date.now() - sonCok < 4500) { haber('Birkaç saniye bekle, yaptıkların sınıfa gönderiliyor.'); return false; } sonCok = Date.now(); return true; } // sunucu 10 saniyede 500 blok alır
    function geriAl() { // kendi son işim; araya başkasının bloğu girdiyse ona dokunmaz
      if (X.acik) return haber('Bloklar sınırlıyken geri alma yok; kırıp yeniden yapabilirsin.'); if (!O.yapim) return haber('Yapım şu an kapalı.'); var e = gecmis[gecmis.length - 1]; if (!e) return haber('Geri alınacak bir şey yok.'); if (!cokHazir(e.length / 5)) return; gecmis.pop();
      var l = []; for (var i = 0; i < e.length; i += 5) if (M.var_(e[i], e[i + 2]) && M.blok(e[i], e[i + 1], e[i + 2]) === e[i + 4] && PC.koyulur(e[i + 3]) && !(YD && YD.s && YD.s[e[i] + ',' + e[i + 1] + ',' + e[i + 2]])) l.push(e[i], e[i + 1], e[i + 2], e[i + 3]);
      if (!l.length) return haber('Orası sonradan değişmiş, geri alınmadı.'); degistir(l, true); nota(330, 0, 0.12, 0.08); haber('Son yaptığın geri alındı.', 1.6);
    }
    /* Doldur: iki köşe seçilir, arası seçili blokla dolar */
    var EN_COK = 150, kose = null; O.doldur = false;
    function doldurDegis(a) { O.doldur = a === undefined ? !O.doldur : a; kose = null; q('[data-p=doldur]').classList.toggle('on', O.doldur); if (a === undefined) haber(O.doldur ? 'Doldur açık: ilk köşeye blok koy, sonra karşı köşeye.' : 'Doldur kapandı.', O.doldur ? 5 : 2); if (O.doldur && dokun && kip === 'kir') { kip = 'koy'; dokGuncel(); } }
    function kutuAl(a, b) { var k = [0, 1, 2].map(function (i) { return Math.min(a[i], b[i]); }), n = [0, 1, 2].map(function (i) { return Math.abs(a[i] - b[i]) + 1; }); return k.concat(n); }
    function doldurKoy(b, y) {
      if (PC.T[b] > 8 || PC.T[b] === 5 || PC.T[b] === 7) return haber('Bu tek tek konur. Doldurmak için başka blok seç.');
      if (!kose) { kose = y; nota(660, 0, 0.1, 0.08); return haber('Şimdi karşı köşeyi seç.', 4); }
      var k = kutuAl(kose, y), n = k[3] * k[4] * k[5], l = []; if (n > EN_COK) return haber('Çok büyük: ' + n + ' blok. Bir seferde en çok ' + EN_COK + '.', 4);
      for (var c = k[1]; c < k[1] + k[4]; c++) for (var a = k[0]; a < k[0] + k[3]; a++) for (var d = k[2]; d < k[2] + k[5]; d++) {
        var v = M.blok(a, c, d); if (!M.var_(a, d) || (v && PC.T[v] !== 3 && (PC.T[v] !== 5 || v === 41)) || korunur(a, d) || Math.abs(a + 0.5) > PC.YARI || Math.abs(d + 0.5) > PC.YARI) continue;
        if (PC.dolu(b) && a + 1 > P.x - EN && a < P.x + EN && d + 1 > P.z - EN && d < P.z + EN && c + 1 > P.y && c < P.y + BOY) continue; l.push(a, c, d, b);
      }
      if (!l.length) return haber('Burada dolacak boş yer yok.'); if (!X.var_(b, l.length / 4)) return haber('Bunun için ' + l.length / 4 + ' tane gerekir, sende ' + X.adet(b) + ' var.', 3); if (!cokHazir(l.length / 4)) return; kose = null; kondu(b, l, l.length / 4); haber(l.length / 4 + ' blok kondu. Beğenmezsen Geri al.', 3);
    }
    function kapiCevir(h) { var l = [], y = h.y; while (eskiKapi(M.blok(h.x, y - 1, h.z))) y--; for (; eskiKapi(M.blok(h.x, y, h.z)); y++) { var b = M.blok(h.x, y, h.z); l.push(h.x, y, h.z, PC.T[h.b] === 9 ? b | 1 : b & ~1); } degistir(l, true); nota(PC.T[h.b] === 9 ? 330 : 247, 0, 0.09, 0.1); hisir(500, 0.1, 0.25); }
    function hayvanSec(h) { // bakılan hayvan (kısa uzaklıkta)
      var dx = -Math.sin(P.yon) * Math.cos(P.egim), dy = Math.sin(P.egim), dz = -Math.cos(P.yon) * Math.cos(P.egim), en = null; (O.hayvan || []).forEach(function (a) { var x = a.x - P.x, y = a.y + 0.4 - P.y - gozY, z = a.z - P.z, t = x * dx + y * dy + z * dz; if (t < 0 || t > 4.5 || (h && t > h.u + 0.3)) return; if (Math.hypot(x - dx * t, y - dy * t, z - dz * t) < 0.55) en = a; }); return en;
    }
    function sev(a) { O.sevilen = { no: a.no, an: Date.now() }; nota(900, 0, 0.1, 0.08, 'sine'); nota(1250, 0.09, 0.16, 0.08, 'sine'); }
    /* ---------- ev eşyası: kapı ve sandık açma, oturma, iki hücrelik eşya */
    function tur8(b) { return PC.T[b] === 11 ? PC.B[b].es : ''; }
    function oturak(b) { var e = tur8(b); return e === 'koltuk' || e === 'sandalye'; }
    function guclu() { return O.guc > Date.now(); }
    function parcalar(x, y, z) { // eşyanın kapladığı hücreler (kapı ve buzdolabı iki kat, yatak iki blok)
      var b = M.blok(x, y, z), e = tur8(b), l = [[x, y, z, b]]; var ana = PC.B[b] && PC.B[b].ana;
      if (e === 'kapi' || e === 'buzdolabi') { var y2 = PC.ustParca(b, komsu(x, y, z)) ? y - 1 : y + 1, c = M.blok(x, y2, z); if (PC.T[c] === 11 && PC.B[c].ana === ana) l.push([x, y2, z, c]); if (y2 < y) l.reverse(); }
      if (e === 'yatak') { var v = PC.donV(0, PC.B[b].h > 3 ? 1 : -1, b - ana), c2 = M.blok(x + v[0], y, z + v[1]); if (PC.T[c2] === 11 && c2 === PC.cevir(b)) l.push([x + v[0], y, z + v[1], c2]); }
      if (eskiKapi(b)) [-1, 1].forEach(function (i) { if (eskiKapi(M.blok(x, y + i, z))) l.push([x, y + i, z, M.blok(x, y + i, z)]); });
      return l;
    }
    function etkilesir(b) { var e = tur8(b); return X.etkilesir(b) || !!e && (!!PC.CEVIR[e] || PC.kapMi(b) || oturak(b) || e === 'yatak' || e === 'yemek'); }
    function eskiKapi(b) { return PC.T[b] === 9 || PC.T[b] === 10; } // ilk kapı (70-73)
    function saatNe() { return O.saatSabit || simdi() / 1000 + (O.kayma || 0); }
    function geceMi() { return !PC.DUNYA[O.dunya].gece && Math.sin((O.gok || saatNe() % 1200) / 1200 * 6.2832) < -0.75; }
    function kullan(h) { // sağ tık ya da dokunma: eşya ne yapıyorsa onu yapar
      if (X.kullan(h)) return; var e = tur8(h.b), b = h.b;
      if (PC.CEVIR[e]) { var l = []; parcalar(h.x, h.y, h.z).forEach(function (p) { l.push(p[0], p[1], p[2], PC.cevir(p[3])); }); var ac = !(PC.B[b].h & 4); if (e === 'kapi' || e === 'citkapi') { hisir(ac ? 520 : 340, 0.12, 0.25); nota(ac ? 240 : 170, 0, 0.12, 0.07); } else { nota(ac ? 660 : 440, 0, 0.09, 0.08, 'sine'); } degistir(l, true); return; }
      if (PC.kapMi(b)) return sandikAc(h);
      if (oturak(b)) { P.x = h.x + 0.5; P.z = h.z + 0.5; P.y = h.y + 0.5626; P.vx = P.vy = P.vz = 0; P.uc = false; P.otur = [h.x, h.y, h.z]; P.yon = PC.yonu(b) * 1.5708 + 3.1416; P.egim = -0.05; dokGuncel(); return haber('Oturdun. Kalkmak için yürü.', 2); }
      if (e === 'yatak' && ag.tur !== 'yerel' && geceMi()) GC.uyu(h); else if (e === 'yatak' && ag.tur === 'yerel' && geceMi()) { O.kayma = (O.kayma || 0) + 1260 - (saatNe() % 1200); kap.classList.add('uyku'); setTimeout(function () { kap.classList.remove('uyku'); }, 900); haber('Günaydın! Sabah oldu.', 3); }
      else if (e === 'yatak') haber('Evin burası oldu. Menüden "Evime git" ile dönersin.', 4);
      if (e === 'yatak') { AYAR.ev = AYAR.ev || {}; AYAR.ev[evAn()] = [P.x, P.y, P.z, P.yon]; ayarSakla(); [523, 440, 349].forEach(function (f, i) { nota(f, i * 0.14, 0.3, 0.07, 'sine'); }); return; }
      if (e === 'yemek') { X.ye(b); if (X.acik && O.yapim && !korunur(h.x, h.z)) degistir([h.x, h.y, h.z, 0], true); return; }
    }
    function dusenler(x, y, z, l) { // altı ya da arkası boşalan küçük eşya da kalkar
      var u = M.blok(x, y + 1, z), e = tur8(u); if (PC.T[u] === 5 && u !== 41 || (e && /^(yemek|caydanlik|tencere|saksi|hali|kablo|kol|dugme|plaka|ray|kamp)$/.test(e)) || (e === 'mesale' && !PC.B[u].h)) l.push(x, y + 1, z, 0);
      for (var d = 0; d < 4; d++) { var v = PC.donV(0, 1, d), n = M.blok(x + v[0], y, z + v[1]), t = tur8(n); if ((t === 'merdiven' || t === 'tablo' || (t === 'mesale' && PC.B[n].h)) && PC.yonu(n) === d) l.push(x + v[0], y, z + v[1], 0); }
    }
    function kir(h, tekrar, hemen) {
      O.elt = 0; var hd = YS.hedef(h); if (hd) return YS.vur(hd, tekrar); if (dokun && !tekrar) { var ky = X.koyluSec(h); if (ky) return X.koylu(ky); } var a = hayvanSec(h); if (a) { if (!tekrar && !(dokun && X.hayvan(a))) sev(a); return; } if (!kirilir(h)) return;
      if (X.acik && !hemen && PCKural.sure(h.b, CUBUK[sec]) > 0) { if (dokun && !tekrar) haber('Kırmak için parmağını basılı tut.', 1.6); return; } // süresi olan blok basılı tutunca kırılır (kirTut)
      kirSon(h);
    }
    function kirilir(h) { if (!h) return false; if (h.b === 41) { yildizAl(h); return false; } if (h.b === 1 || PC.T[h.b] === 6 || !izin(h, h.x, h.z)) return false; if (M.blok(h.x, h.y + 1, h.z) === 41) { haber('Önce yıldızı al.'); return false; } return true; }
    var tut = null, tutSon = 0, tutRed = '', vurEl = q('.pc-vur'); // basılı tutarak kırma: { k: hangi blok, s: geçen süre }
    function tutBirak() { if (tut && tut.s < 0.3 && tut.sure > 0.35 && (AYAR.tutS || 0) < 4) { AYAR.tutS = (AYAR.tutS || 0) + 1; haber('Kırmak için basılı tut.', 1.8); } tut = null; tutRed = ''; vurEl.hidden = true; }
    function kirTut(dt, ts) {
      var h = isin(P.egim, P.yon), hd = YS.hedef(h); if (hd) { tut = null; vurEl.hidden = true; if (ts - sonIs > 440) { sonIs = ts; O.elt = 0; YS.vur(hd, true); } return; }
      if (!X.acik) { if (ts - sonIs > 230) { if (h && PC.T[h.b] < 8) kir(h, true); sonIs = ts; } return; } if (!h || hayvanSec(h) || X.koyluSec(h) || ts - tutSon < 130) { tut = null; vurEl.hidden = true; return; }
      var k = h.x + ',' + h.y + ',' + h.z + ',' + h.b, a = CUBUK[sec]; if (!tut || tut.k !== k) { tut = null; vurEl.hidden = true; if (tutRed === k) return; if (!kirilir(h)) { tutRed = k; return; } tut = { k: k, s: 0, ses: 0 }; } tut.h = h; tut.sure = PCKural.sure(h.b, a) * (guclu() ? 0.75 : 1) * (GC.et('guc') ? 0.6 : 1) * (a > 300 && PCKural.sure(h.b, a) < PCKural.sure(h.b, 0) ? 1 - 0.2 * GC.derece(a, 'hiz') : 1); tut.s += dt; tut.ses -= dt;
      if (tut.ses <= 0) { tut.ses = 0.26; O.elt = 0; blokSes(h.b, true); M.kir(h.x + h.n[0] * 0.55, h.y + h.n[1] * 0.55, h.z + h.n[2] * 0.55, h.b, 3); } vurEl.hidden = tut.sure < 0.3; vurEl.firstChild.style.width = Math.min(100, Math.round(tut.s / tut.sure * 100)) + '%'; if (tut.s >= tut.sure) { tut = null; vurEl.hidden = true; tutSon = sonIs = ts; kirSon(h); }
    }
    function kirSon(h) {
      if (/^(301|332|313|331|334)$/.test(CUBUK[sec]) && PCKural.sure(h.b, 0) > 0.2) X.eskit(CUBUK[sec]);
      if (PC.kapMi(h.b)) { var p = parcalar(h.x, h.y, h.z)[0]; return sandikIste('bak', p, 0, 0, 0).then(function (r) { if (r.ic.length) haber('İçinde eşya var. Önce içini boşalt.'); else if (M.blok(h.x, h.y, h.z) === h.b) kirHemen(h); }, function (e) { haber(hataYaz(e)); }); }
      kirHemen(h);
    }
    function kirHemen(h) {
      var l = [], H = parcalar(h.x, h.y, h.z);
      if ((CUBUK[sec] === 332 || (CUBUK[sec] === 301 && !X.acik)) && PC.T[h.b] !== 11 && PC.T[h.b] !== 5) for (var i = -1; i < 2; i++) for (var j = -1; j < 2; j++) if (i || j) { // kazma: bakılan yüzde 3x3
        var x = h.x + (h.n[0] ? 0 : i), y = h.y + (h.n[1] ? 0 : j), z = h.z + (h.n[0] ? i : h.n[1] ? j : 0), b = M.blok(x, y, z); if (y > 0 && b !== 1 && b !== 41 && (PC.T[b] === 1 || PC.T[b] === 2 || PC.T[b] === 4) && !korunur(x, z) && M.blok(x, y + 1, z) !== 41) H.push([x, y, z, b]); }
      H.forEach(function (p, i) { l.push(p[0], p[1], p[2], 0); dusenler(p[0], p[1], p[2], l); if (i < 3) M.kir(p[0], p[1], p[2], p[3]); }); X.agacKes(h, l); X.kirildi(l); X.dok(l); blokSes(h.b, true); degistir(l);
    }
    var RENKLI = PC.B.filter(function (b) { return b && /^r_/.test(b.kod); }).map(function (b) { return b.no; }), TAKAS = [[PC.ES.kapi_t, PC.ES.kapi_m], [PC.ES.koltuk_k, PC.ES.koltuk_m]];
    function kondu(b, l, n) { blokSes(b, false); degistir(l); X.kondu(b, n || 1); }
    function boya(h) { // fırça
      if (!izin(h, h.x, h.z)) return; var b = h.b, e = tur8(b), l = [], i = RENKLI.indexOf(b);
      if (e === 'hali') l.push(h.x, h.y, h.z, PC.ES.hali_k + (b - PC.ES.hali_k + 1) % 3); else if (e) { TAKAS.forEach(function (t) { var a = PC.B[b].ana, y = a === t[0] ? t[1] : a === t[1] ? t[0] : 0; if (y) parcalar(h.x, h.y, h.z).forEach(function (p) { l.push(p[0], p[1], p[2], p[3] - a + y); }); }); }
      else if (PC.T[b] === 1 && PC.koyulur(b) && !PC.ISIK[b]) l.push(h.x, h.y, h.z, i < 0 ? RENKLI[0] : RENKLI[(i + 1) % RENKLI.length]);
      if (!l.length) return haber('Fırça bunu boyamıyor.', 1.5); hisir(1600, 0.12, 0.15); degistir(l);
    }
    function alet(b, h) { if (b === 303) { O.zoom = !O.zoom; return; } if (b === 302) return h && boya(h); if (PC.E[b].soz) haber(PC.E[b].soz, 2); else haber('Bunu sandığa koyup saklayabilirsin.', 2); }
    function yonBul() { return ((Math.round(P.yon / 1.5708) % 4) + 4) % 4; }
    function sagla(b, x, y, z, h) { // eşyanın koyulacağı hücreler; olmuyorsa neden
      var e = PC.B[b].es, d = yonBul(), alt = M.blok(x, y - 1, z), destek = PC.tam(alt) || (PC.T[alt] === 11 && !PC.INCE[PC.B[alt].es] && !/^(yemek|cit)$/.test(PC.B[alt].es)); function bos(X, Y, Z) { var v = M.blok(X, Y, Z); return Y < PC.BOY - 1 && (!v || PC.T[v] === 3 || PC.T[v] === 5 && v !== 41); }
      if (e === 'merdiven' || e === 'mesale' || e === 'ustdolap' || e === 'tablo') {
        var dv = -1; for (var i = 0; i < 4; i++) { var v = PC.donV(0, -1, i); if (h.n[1] === 0 ? v[0] === -h.n[0] && v[1] === -h.n[2] : i === d) dv = i; } var a = PC.donV(0, -1, dv), duvar = dv >= 0 && PC.tam(M.blok(x + a[0], y, z + a[1]));
        if (e === 'mesale' && (h.n[1] !== 0 || !duvar)) return destek ? [x, y, z, b] : 'Meşale yere ya da duvara konur.'; if (!duvar) return e === 'merdiven' ? 'El merdiveni duvara asılır.' : e === 'ustdolap' ? 'Üst dolap duvara asılır.' : e === 'tablo' ? 'Tablo duvara asılır.' : 'Meşale yere ya da duvara konur.'; return [x, y, z, b + dv + (e === 'mesale' ? 1 : 0)];
      }
      if (/^(kapi|yatak|hali|yemek|caydanlik|tencere|kazan|saksi|bilgisayar|tv|lamba|sandalye|masa|buzdolabi|kablo|kol|dugme|plaka|ray|kamp)$/.test(e) && !destek) return 'Altında sağlam bir yer olmalı.';
      if (e === 'kapi') { if (!bos(x, y + 1, z)) return 'Kapı iki blok yüksek, üstü dolu.'; var s = PC.donV(-1, 0, d), n = M.blok(x + s[0], y, z + s[1]), t = b + d + (PC.T[n] === 11 && PC.B[n].es === 'kapi' && (PC.B[n].h & 11) === d ? 8 : 0); return [x, y, z, t, x, y + 1, z, t]; }
      if (e === 'buzdolabi') return bos(x, y + 1, z) ? [x, y, z, b + d, x, y + 1, z, b + d] : 'Buzdolabı iki blok yüksek, üstü dolu.';
      if (e === 'yatak') { var q_ = PC.donV(0, -1, d), X = x + q_[0], Z = z + q_[1]; return bos(X, y, Z) && !korunur(X, Z) ? [x, y, z, b + d, X, y, Z, b + d + 4] : 'Yatak iki blok uzun, önü dolu.'; }
      return [x, y, z, /^(cit|masa|hali|yemek|caydanlik|tencere|kazan|saksi|lamba|kablo|kol|dugme|plaka|ray|kamp)$/.test(e) ? b : b + d];
    }
    function koy(h, tekrar) {
      O.elt = 0; var ky = X.koyluSec(h); if (ky) { if (!tekrar) X.koylu(ky); return; } var a = hayvanSec(h); if (a) { if (!tekrar && !X.hayvan(a)) sev(a); return; } var b = CUBUK[sec]; if (h && h.b === 41) return yildizAl(h);
      if (h && !tus.in_ && b !== 302 && b !== 312 && etkilesir(h.b)) { if (!tekrar) kullan(h); return; } if (b > 255) { if (!tekrar && !X.alet(b, h)) alet(b, h); return; } if (b && !X.var_(b)) return tekrar ? undefined : haber('Çantanda kalmadı.'); if (!h) return; if (h.b === 33 && !tus.in_) { notaCal(h.x, h.z); return; }
      if (eskiKapi(h.b) && !tus.in_) { if (!tekrar) kapiCevir(h); return; }
      if (!O.doldur && TAMI[b] && h.b === b && h.n[1] === 1) { if (!tekrar && izin(h, h.x, h.z)) { if (Math.abs(P.x - h.x - 0.5) < 0.5 + EN && Math.abs(P.z - h.z - 0.5) < 0.5 + EN && P.y < h.y + 1 && P.y + BOY > h.y + 0.5) return haber('Ayağının altına koymak için zıpla, havadayken bas.', 2.5); kondu(b, [h.x, h.y, h.z, TAMI[b]]); } return; } // iki yarım bir tam eder
      var ustune = PC.T[h.b] === 5 || tur8(h.b) === 'hali', x = h.x + (ustune ? 0 : h.n[0]), y = h.y + (ustune ? 0 : h.n[1]), z = h.z + (ustune ? 0 : h.n[2]); if (!b || y < 1 || y > PC.BOY - 2 || !izin(h, x, z)) return; var v = M.blok(x, y, z); if (v && PC.T[v] !== 3 && PC.T[v] !== 5 && !(ustune && b !== v)) return;
      if (O.doldur) return tekrar ? undefined : doldurKoy(b, [x, y, z]);
      if (b === 70) b = PC.ES.kapi_t; // çubukta kalmış ilk sürüm kapı
      if (PC.dolu(b) && x + 1 > P.x - EN && x < P.x + EN && z + 1 > P.z - EN && z < P.z + EN && y + 1 > P.y && y < P.y + BOY) { if (!tekrar && h.n[1] === 1 && y <= P.y + 0.6) haber('Ayağının altına koymak için zıpla, havadayken bas.', 2.5); return; } // oyuncunun durduğu yere blok konmaz
      if (PC.T[b] === 5 && !PC.tam(M.blok(x, y - 1, z))) return haber('Bitkiler yere dikilir.'); if (PCKural.ekinMi(b) && M.blok(x, y - 1, z) !== 212) return tekrar ? undefined : haber('Tohum tarlaya ekilir. Toprağı önce çapayla kaz.', 3);
      if (PC.T[b] === 11) {
        var l = sagla(b, x, y, z, h); if (typeof l === 'string') return tekrar ? undefined : haber(l);
        for (var i = 0; i < l.length; i += 4) if ((PC.carpisma(l[i + 3], komsu(l[i], l[i + 1], l[i + 2])) || []).some(function (k) { return P.x + EN > l[i] + k[0] / 16 && P.x - EN < l[i] + k[3] / 16 && P.z + EN > l[i + 2] + k[2] / 16 && P.z - EN < l[i + 2] + k[5] / 16 && P.y + BOY > l[i + 1] + k[1] / 16 && P.y < l[i + 1] + k[4] / 16 - 0.01; })) return tekrar ? undefined : haber('Biraz geri çekil, burada sen duruyorsun.', 1.5);
        return kondu(b, l);
      }
      kondu(b, [x, y, z, b]);
    }

    /* ---------- sandık, buzdolabı, dolap: içerik sınıfta sunucuda (pc_sandik), tek başına bu tarayıcıda. İçerik: [eşya, adet, …] */
    var GOZSAY = 18, snd = null, sndSaat = 0, sndAdet = 1;
    function sandikIste(is, p, goz, es_, adet) {
      if (ag.tur !== 'yerel') return pc('sandik', { p_x: p[0], p_y: p[1], p_z: p[2], p_is: is, p_goz: goz, p_esya: es_, p_adet: adet });
      YD.s = YD.s || {}; var an = p[0] + ',' + p[1] + ',' + p[2], ic = (YD.s[an] || []).slice(), i;
      if (is === 'koy') { for (i = 0; i < ic.length && adet; i += 2) if (ic[i] === es_) { var e = Math.min(adet, 99 - ic[i + 1]); ic[i + 1] += e; adet -= e; } if (adet) { if (ic.length >= GOZSAY * 2) return Promise.reject(new Error('Dolu. Önce bir şey al.')); ic.push(es_, adet); } }
      if (is === 'al') { i = goz * 2; if (ic[i] !== es_) return Promise.reject(new Error('Bunu az önce biri aldı.')); ic[i + 1] -= adet; if (ic[i + 1] <= 0) ic.splice(i, 2); }
      if (is !== 'bak') { if (ic.length) YD.s[an] = ic; else delete YD.s[an]; yerelSakla(); } return Promise.resolve({ ic: ic, y: true });
    }
    function sandikAc(h) {
      var p = parcalar(h.x, h.y, h.z)[0], benim = snd = { p: p, b: p[3], ic: null, y: true, deneme: 0 }; nota(196, 0, 0.14, 0.08); hisir(480, 0.1, 0.2); panel('sandik'); sandikTaze(benim);
    }
    function sandikTaze(s) { // açık durdukça iki saniyede bir bakar; yeni konan sandıkta önce sunucuya ulaşmasını bekler
      clearTimeout(sndSaat); if (bitti || snd !== s || panAd !== 'sandik') return;
      if (O.bekleyen() && s.deneme++ < 12) { sndSaat = setTimeout(function () { sandikTaze(s); }, 400); return; }
      if (s.mesgul) { sndSaat = setTimeout(function () { sandikTaze(s); }, 700); return; }
      sandikIste('bak', s.p, 0, 0, 0).then(function (r) { if (!s.mesgul) sandikGeldi(s, r); }, function (e) { if (snd !== s || panAd !== 'sandik') return; if (kopuk(e)) return; haber(hataYaz(e), 4); panelKapat(); }).then(function () { if (ag.tur !== 'yerel' && snd === s && panAd === 'sandik') sndSaat = setTimeout(function () { sandikTaze(s); }, 2000); });
    }
    function sandikGeldi(s, r) { s.ic = r.ic; if (r !== s) GV.sandik(s.p, r.ic); s.y = r.y; s.kim = r.kim; if (snd === s && panAd === 'sandik') { var k = pan.querySelector('.pc-ic'), h = sandikHtml(); if (k._h !== h) k.innerHTML = k._h = h; } }
    function sandikIs(is, goz, es_, adet) { var s = snd; if (!s || s.mesgul || !s.ic) return; s.mesgul = true; return sandikIste(is, s.p, goz, es_, adet).then(function (r) { s.mesgul = false; nota(is === 'koy' ? 520 : 700, 0, 0.08, 0.07, 'sine'); if (X.acik) { if (is === 'al') X.ver(es_, adet, true); else X.harca(es_, adet); X.saklaHemen(); } sandikGeldi(s, r); if (is === 'al' && !X.acik) eleAl(es_); }, function (e) { s.mesgul = false; haber(hataYaz(e), 3); s.deneme = 99; sandikTaze(s); }); }
    function eleAl(n) { if (CUBUK.indexOf(n) < 0) { CUBUK[sec] = n; ayarSakla(); cubukCiz(); } sandikGeldi(snd, snd); }
    function sandikElde() { return X.acik ? X.liste() : CUBUK; }
    function sandikHtml() {
      var ic = snd.ic, h = ''; if (!ic) return '<p>Açılıyor…</p>'; function goz(n, ad, ek) { var e = PC.nes(n); return e ? '<button type="button" ' + ek + ' title="' + hx(e.ad) + '" aria-label="' + hx(e.ad) + (ad ? ', ' + ad + ' tane' : '') + '"><img src="' + PCDoku.ikon(n, 48) + '" alt="">' + (ad ? '<i>' + ad + '</i>' : '') + '</button>' : ''; }
      for (var i = 0; i < GOZSAY; i++) h += ic[i * 2] ? goz(ic[i * 2], ic[i * 2 + 1], 'data-is="s-al" data-n="' + i + '"') : '<span></span>';
      return (snd.kim ? '<p class="pc-not">Son dokunan: <b>' + hx(snd.kim) + '</b></p>' : '') + '<div class="pc-blk pc-goz">' + h + '</div><p class="pc-not">' + (snd.y ? 'Dokunduğun eşyayı alırsın.' : (CR.yasak(snd.p[0], snd.p[2]) ? 'Bu sandık arsanın sahibinin. İçine bakabilirsin, eşya alamazsın.' : 'Yapım kapalı: içine bakabilirsin, eşya koyup alamazsın.')) + '</p>' +
        (snd.y ? '<h3>Elindekilerden koy</h3><div class="pc-blk pc-goz">' + sandikElde().map(function (n, i) { return goz(n, X.acik ? X.adet(n) : 0, 'data-is="s-koy" data-n="' + i + '"'); }).join('') + '</div><div class="pc-sekiz pc-adet"><span>Her dokunuşta:</span>' + [1, 10].map(function (n) { return '<button type="button" data-is="s-adet" data-n="' + n + '" class="' + (sndAdet === n ? 'on' : '') + '">' + n + ' tane</button>'; }).join('') + '</div>' + (X.acik ? '' : '<p class="pc-not">Başka bir şey koymak için onu önce çantadan eline al.</p>') : '');
    }
    function yildizAl(h) { var i = M.yildiz.findIndex(function (p) { return p[0] === h.x && p[1] === h.y && p[2] === h.z; }); if (i < 0 || O.yildiz.indexOf(i) >= 0) return; O.yildiz = O.yildiz.concat(i); M.koy([h.x, h.y, h.z, 0]); M.kutla(h.x + 0.5, h.y + 0.5, h.z + 0.5); [523, 659, 784, 1047, 1319].forEach(function (f, k) { nota(f, k * 0.09, 0.4, 0.12); }); haber('Yıldız taşı bulundu! Bu dünyada ' + O.yildiz.length + ' / 20', 5); X.basari('yildiz'); if (ag.tur === 'yerel') yerelSakla(); else yilGon = i; }
    var TAMI = { 66: 16, 67: 18, 68: 17, 69: 6, 76: 74 }, basili = 0, sonIs = 0;
    function isYap(ne, tekrar) { var h = isin(P.egim, P.yon); if (ne === 1) kir(h, tekrar); else if (ne === 2) koy(h, tekrar); else if (h && PC.koyulur(h.b)) { var an_ = PCKural.ana(h.b), yr_ = CUBUK.indexOf(an_); if (yr_ >= 0) sec = yr_; else if (X.acik ? X.adet(an_) : !(GV.acik() && X.sinirli())) CUBUK[sec] = an_; ayarSakla(); cubukCiz(); } sonIs = performance.now(); }

    /* ---------- girdi: klavye, fare, dokunma */
    var sonBosluk = 0, sonIleri = 0, egilT = false, tz = { x: 0, y: 0, id: null };
    function kilitli() { return document.pointerLockElement === tuval; }
    function ucDegis() { if (X.acik) return haber('Bloklar sınırlıyken uçulmaz. Planör yapıp yüksekten atlayabilirsin.', 3); X.inis(); P.uc = !P.uc; P.vy = 0; haber(P.uc ? 'Uçuyorsun. Boşluk yükseltir, Shift indirir.' : 'Uçmayı bıraktın.', 2); dokGuncel(); }
    function tusBas(e) { // hangi tuş ne yapar: js/pc-tus.js
      if (bitti || TUS.bekliyor() || document.getElementById('da-canli') || (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName))) return; sonGirdi = Date.now(); var t = TUS.eylem(e.code);
      if (panAd) { if (e.code === 'Escape' || (t === 'canta' && (panAd === 'canta' || panAd === 'sandik')) || (t === panAd && (t === 'harita' || t === 'bulus' || t === 'gorev'))) { e.preventDefault(); panelKapat(true); } return; }
      if (e.code === 'Escape') return panel('menu'); if (/^Digit[1-9]$/.test(e.code)) { sec = +e.code[5] - 1; cubukCiz(); return; } if (!t) { if (e.code === 'KeyP') panel('menu'); return; } if ((e.ctrlKey || e.metaKey || e.altKey) && !/^(ileri|geri|sol|sag|zipla|in_|kos)$/.test(t)) return; e.preventDefault(); eylem(t, e.repeat);
    }
    function eylem(t, tekrar) {
      if (/^(ileri|geri|sol|sag|zipla|in_|kos)$/.test(t)) {
        var s = performance.now(); if (t === 'zipla' && !tekrar) { if (X.ziplaBas()) { sonBosluk = 0; tus[t] = false; return; } if (!X.acik && s - sonBosluk < 300) { ucDegis(); sonBosluk = 0; } else sonBosluk = s; }
        if (t === 'ileri' && !tekrar) { if (s - sonIleri < 280) tus.cift = true; sonIleri = s; } tus[t] = true; if (t === 'zipla' && !tekrar) ziplaT = true; return;
      }
      if (tekrar) return; if (t === 'kir') { basili = 1; isYap(1); } else if (t === 'koy') { basili = O.doldur ? 0 : 2; isYap(2); } else if (t === 'sec') isYap(3); else if (t === 'gor3') O.gor3 = !O.gor3; else if (t === 'uc') ucDegis(); else if (t === 'doldur') { if (X.acik) haber('Doldur yalnız bloklar sınırsızken çalışır.', 2); else doldurDegis(); } else if (t === 'geri_al') geriAl(); else if (t === 'foto') fotoCek(); else if (t === 'gorev') GV.ac(); else if (t === 'ipucu') GV.ipucu(); else if (t === 'git') CR.cagriyaGit(); else panel(t);
    }
    var ziplaT = false; // kısa basış iki kare arasında başlayıp biterse de zıplatır (yavaş bilgisayar)
    function tusBirak(e) { var t = TUS.eylem(e.code); if (t) tus[t] = false; if (t === 'ileri') tus.cift = false; if (t === 'kir' || t === 'koy') { basili = 0; tutBirak(); } }
    function birak() { Object.keys(tus).forEach(function (k) { tus[k] = false; }); ziplaT = false; basili = 0; egilT = false; tutBirak(); }
    function fareIn(e) { if (e.pointerType === 'touch') return; sesHazir(); sonGirdi = Date.now(); tuval.focus({ preventScroll: true }); if (!kilitli()) { kilitle(); suruk = { x: e.clientX, y: e.clientY, id: e.pointerId, b: e.button, git: 0, t: son }; return; } var t = TUS.eylem('M' + e.button); if (t) eylem(t); }
    var suruk = null, kilitYok = false;
    function kilitle() { if (kilitYok || dokun || !tuval.requestPointerLock) { return; } try { var r = tuval.requestPointerLock(); if (r && r.catch) r.catch(function () { if (O.kilitOldu) haber('Oyuna dönmek için ekrana tıkla.'); else kilitYok = true; }); } catch (e) { kilitYok = true; } }
    function don(dx, dy, k) { k = (k || 0.0023) * (AYAR.hiz || 1); P.yon -= dx * k; P.egim = Math.max(-1.55, Math.min(1.55, P.egim - dy * k)); }
    function fareGez(e) { if (kilitli()) { sonGirdi = Date.now(); if (Math.abs(e.movementX) < 500) don(e.movementX, e.movementY, zoomlu() ? 0.0008 : 0); } else if (suruk && e.pointerType !== 'touch') { var dx = e.clientX - suruk.x, dy = e.clientY - suruk.y; suruk.git += Math.abs(dx) + Math.abs(dy); suruk.x = e.clientX; suruk.y = e.clientY; don(dx, dy, 0.005); } }
    function fareCik(e) { if (e.pointerType === 'touch') return; basili = 0; tutBirak(); if (suruk) { if (kilitYok && suruk.git < 6) { var t = TUS.eylem('M' + suruk.b); if (t === 'kir') isYap(1); else if (t) eylem(t); basili = 0; } suruk = null; } } // fare kilidi yoksa: sürükle bak, tıkla kır, sağ tıkla koy
    function tekerlek(e) { if (panAd) return; e.preventDefault(); sec = (sec + (e.deltaY > 0 ? 1 : 8)) % 9; cubukCiz(); }
    function kilitOlay() { if (kilitli() && (panAd || O.uyku || bitti)) return document.exitPointerLock(); /* kilit geç geldiyse açık panoda fare kaybolmasın */ if (!kilitli() && !panAd && !O.uyku && !bitti && !dokun && !kilitYok && O.kilitli) panel('menu'); O.kilitli = kilitli(); if (O.kilitli) O.kilitOldu = true; }
    var dk = {}; // dokunma: her parmak ayrı
    function dokIn(e) { if (e.pointerType !== 'touch') return; e.preventDefault(); sesHazir(); sonGirdi = Date.now(); if (!dokun) { dokun = true; dok.hidden = false; kap.classList.add('dokun'); dokGuncel(); } var d = dk[e.pointerId] = { x: e.clientX, y: e.clientY, git: 0, t: performance.now() }; d.s = setTimeout(function () { if (d.git < 10 && !bitti && !panAd) { d.bitti = true; if (X.acik) { d.tut = true; } else dokunIs(d.x, d.y, true); } }, X.acik ? 230 : 480); }
    function dokGez(e) { var d = dk[e.pointerId]; if (!d) return; var dx = e.clientX - d.x, dy = e.clientY - d.y; d.git += Math.abs(dx) + Math.abs(dy); d.x = e.clientX; d.y = e.clientY; if (d.git > (d.tut ? 26 : 8)) { if (d.tut) { d.tut = false; tutBirak(); } don(dx, dy, 0.0055); } }
    function dokCik(e) { var d = dk[e.pointerId]; if (!d) return; delete dk[e.pointerId]; clearTimeout(d.s); if (d.tut) tutBirak(); if (!d.bitti && d.git < 10 && performance.now() - d.t < 350) dokunIs(e.clientX, e.clientY); }
    function parmakta(x, y, f) { // parmağın gösterdiği yöne bakarmış gibi f'yi çalıştırır
      var w = tuval.clientWidth, h = tuval.clientHeight, a = Math.tan(aci() * Math.PI / 360), nx = (x / w * 2 - 1) * a * w / h, ny = (1 - y / h * 2) * a, c = Math.cos(P.egim), s = Math.sin(P.egim), by = ny * c + s, bz = -c + ny * s, yon = P.yon - Math.atan2(nx, -bz), eg = Math.atan2(by, Math.hypot(nx, bz)), es = [P.yon, P.egim]; P.yon = yon; P.egim = eg; f(isin(eg, yon)); if (!P.otur) { P.yon = es[0]; P.egim = es[1]; }
    }
    function dokunIs(x, y, uzun) { parmakta(x, y, function (hd) { if (uzun) kir(hd, false, true); else if (YS.hedef(hd) || (kip === 'kir' && !(hd && etkilesir(hd.b)) && CUBUK[sec] !== 302 && CUBUK[sec] !== 303 && !X.aletMi(CUBUK[sec]))) kir(hd, false); else koy(hd); }); }
    function dokGuncel() { q('[data-t=kip]').textContent = kip === 'kir' ? 'Kır' : 'Koy'; q('[data-t=kip]').classList.toggle('koy', kip === 'koy'); q('[data-t=in]').hidden = !P.uc && !P.arac; q('[data-t=egil]').hidden = P.uc || !!P.arac; q('[data-t=egil]').classList.toggle('on', egilT); q('[data-t=uc]').hidden = !!X.acik; q('[data-t=uc]').classList.toggle('on', P.uc); }
    q('.pc-sag').addEventListener('pointerdown', function (e) { var b = e.target.closest('button'); if (!b) return; e.preventDefault(); sonGirdi = Date.now(); var t = b.dataset.t; if (t === 'zipla') { if (!X.ziplaBas()) tus.zipla = ziplaT = true; } else if (t === 'in') tus.in_ = true; else if (t === 'egil') { egilT = !egilT; tus.in_ = egilT; dokGuncel(); } else if (t === 'uc') ucDegis(); else { kip = kip === 'kir' ? 'koy' : 'kir'; dokGuncel(); } });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (o) { q('.pc-sag').addEventListener(o, function () { tus.zipla = false; tus.in_ = egilT; }); });
    var tp = q('.pc-topuz'), tpi = tp.firstChild;
    function topuz(e) { var r = tp.getBoundingClientRect(), x = (e.clientX - r.left - r.width / 2) / (r.width * 0.38), y = (e.clientY - r.top - r.height / 2) / (r.width * 0.38), L = Math.max(1, Math.hypot(x, y)); tz.x = Math.abs(x / L) < 0.15 ? 0 : x / L; tz.y = Math.abs(y / L) < 0.15 ? 0 : y / L; tpi.style.transform = 'translate(' + tz.x * r.width * 0.3 + 'px,' + tz.y * r.width * 0.3 + 'px)'; }
    tp.addEventListener('pointerdown', function (e) { e.preventDefault(); sonGirdi = Date.now(); tz.id = e.pointerId; try { tp.setPointerCapture(e.pointerId); } catch (x) {} topuz(e); }); tp.addEventListener('pointermove', function (e) { if (e.pointerId === tz.id) { sonGirdi = Date.now(); topuz(e); } });
    ['pointerup', 'pointercancel'].forEach(function (o) { tp.addEventListener(o, function () { tz.id = null; tz.x = tz.y = 0; tpi.style.transform = ''; }); });
    var D = [[document, 'keydown', tusBas], [document, 'keyup', tusBirak], [window, 'blur', birak], [tuval, 'pointerdown', fareIn], [document, 'mousemove', function (e) { if (kilitli()) fareGez(e); }], [tuval, 'pointermove', function (e) { if (!kilitli()) fareGez(e); }], [document, 'pointerup', fareCik], [document, 'mouseup', function () { if (basili) { basili = 0; tutBirak(); } }], [tuval, 'wheel', tekerlek, { passive: false }], [kap, 'contextmenu', function (e) { e.preventDefault(); }],
      [document, 'pointerlockchange', kilitOlay], [tuval, 'pointerdown', dokIn], [tuval, 'pointermove', dokGez], [tuval, 'pointerup', dokCik], [tuval, 'pointercancel', dokCik], [window, 'pagehide', yerelHemen], [document, 'visibilitychange', function () { birak(); if (document.hidden) yerelHemen(); }]];
    D.forEach(function (d) { d[0].addEventListener(d[1], d[2], d[3]); });

    /* ---------- ekrandaki düğmeler ve panolar */
    function cubukCiz() { q('.pc-cubuk').innerHTML = CUBUK.map(function (b, i) { return '<button type="button" data-c="' + i + '" class="' + (i === sec ? 'on' : '') + '" aria-label="' + (PC.nes(b) ? hx(PC.nes(b).ad) : 'Boş göz') + '">' + (PC.nes(b) ? '<img src="' + PCDoku.ikon(b, 44) + '" alt=""' + (X.var_(b) ? '' : ' class="yok"') + '>' : '') + '<i>' + (i + 1) + '</i>' + (X.acik && b ? '<b>' + X.adet(b) + '</b>' + (X.omur(b) < 1 ? '<u><em style="width:' + Math.round(X.omur(b) * 100) + '%"></em></u>' : '') : '') + '</button>'; }).join(''); }
    q('.pc-cubuk').addEventListener('click', function (e) { var b = e.target.closest('[data-c]'); if (!b) return; if (+b.dataset.c === sec && dokun) panel('canta'); sec = +b.dataset.c; cubukCiz(); if (PC.nes(CUBUK[sec])) haber(PC.nes(CUBUK[sec]).ad, 1.2); });
    var IK = { geri: 'M8 5L3 10l5 5M3 10h11a6 6 0 0 1 0 12h-3', doldur: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z' };
    q('.pc-dgm').innerHTML = [['geri', 'geri', 'Geri al'], ['doldur', 'doldur', 'Doldur'], ['canta', 'klasor', 'Çanta'], ['harita', 'dunya', 'Harita'], ['bulus', 'ekip', 'Buluş']].concat(ag.tur === 'ogretmen' && !ag.oyun ? [['kisi', 'liste', 'Sınıf']] : ag.kuran ? [['sunucu', 'liste', 'Sunucu']] : [], [['menu', 'ayar', 'Menü']]).map(function (d) { return '<button type="button" data-p="' + d[0] + '">' + (IK[d[1]] ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + IK[d[1]] + '"/></svg>' : daSg(d[1])) + '<span>' + d[2] + '</span></button>'; }).join('');
    q('.pc-dgm').addEventListener('click', function (e) { var b = e.target.closest('[data-p]'); if (b && b.dataset.p === 'geri') { panelKapat(); return geriAl(); } if (b && b.dataset.p === 'doldur') { panelKapat(); return doldurDegis(); } if (b) panAd === b.dataset.p ? panelKapat() : panel(b.dataset.p); });
    function kipDegisti() { ['geri', 'doldur'].forEach(function (k) { q('[data-p=' + k + ']').hidden = !!X.acik; }); if (dok) dokGuncel(); } // sınırlı blokta geri al ve doldur yoktur
    function panelKapat(kl) { if (!panAd) return; TUS.birak(); if (panAd === 'bayildin') setTimeout(function () { if (!bitti) YS.uyan(); }, 0); panAd = ''; pan.hidden = true; pan.innerHTML = ''; kap.classList.remove('panli'); tuval.focus({ preventScroll: true }); if (kl) kilitle(); }
    function panel(ad) {
      panAd = ad; birak(); if (kilitli()) document.exitPointerLock(); kap.classList.add('panli'); pan.hidden = false; pan.className = 'pc-pan p-' + ad; var h = '', B = { canta: 'Çanta', harita: 'Harita', kisi: 'Sınıfı yönet', menu: 'Menü', ayar: 'Ayarlar', tuslar: 'Tuşlar', fikir: 'Ne yapsam?', sunucu: 'Sunucum', sandik: snd ? PC.B[snd.b].ad : '' }[ad] || X.panelAdi[ad]();
      if (ad === 'canta') h = X.acik ? X.cantaHtml() : GV.acik() && X.sinirli() ? gorevCanta() : cantaHtml(); else if (ad === 'ayar') h = ayarHtml(); else if (ad === 'tuslar') h = TUS.html(); else if (X.panelHtml[ad]) h = X.panelHtml[ad](); else if (ad === 'sandik') h = sandikHtml(); else if (ad === 'sunucu') h = sunucuPano(); else if (ad === 'menu') h = menuHtml(); else if (ad === 'fikir') h = fikirHtml(); else if (ad === 'kisi') h = '<div class="pc-kisiler"><p>Yükleniyor…</p></div>'; else if (ad === 'harita') h = '<div class="pc-hrt"><canvas width="512" height="512"></canvas><div class="pc-hrt-u"></div></div><p class="pc-not">Yeşil ok sensin. Yerin: ' + Math.floor(P.x) + ', ' + Math.floor(P.z) + ', yükseklik ' + Math.floor(P.y) + '.' + (ag.tur === 'yerel' ? '' : ' Arkadaşına dokununca yanına gidersin.') + '</p>';
      pan.innerHTML = '<div class="pc-kutu" role="dialog" aria-label="' + B + '"><header><b>' + B + '</b><button type="button" data-is="kapat">Kapat</button></header><div class="pc-ic">' + h + '</div></div>';
      if (ad === 'harita') haritaCiz(); if (ad === 'kisi' || (ad === 'bulus' && ag.tur !== 'yerel')) kisiPanel(); var y = pan.querySelector('#pc-yuz2'); if (y) yuzCiz(y); if (ad === 'canta') pan.querySelector('.pc-kutu').addEventListener('pointerover', function (e) { var b = e.target.closest('[data-b]'); if (b && pan.querySelector('.pc-adi')) pan.querySelector('.pc-adi').textContent = PC.nes(+b.dataset.b).ad; });
    }
    function cantaHtml() {
      var G = [['yapi', 'Yapı'], ['ev', 'Ev'], ['mutfak', 'Mutfak'], ['esya', 'Eşya'], ['doga', 'Doğa'], ['bahce', 'Bahçe'], ['duzenek', 'Düzenek'], ['renk', 'Renkli'], ['isik', 'Işıklı'], ['ozel', 'Özel']], L = PC.B.concat(Object.keys(PC.E).map(function (k) { return PC.E[k]; })), g = AYAR.grup || 'yapi';
      return '<div class="pc-grp">' + G.map(function (x) { return '<button type="button" data-is="grup" data-g="' + x[0] + '"' + (x[0] === g ? ' class="on"' : '') + '>' + x[1] + '</button>'; }).join('') + '</div><p class="pc-not">Seçtiğin ' + (sec + 1) + '. göze gelir. <b class="pc-adi"></b></p><div class="pc-blk pc-ad">' +
        L.filter(function (b) { return b && b.grup === g; }).map(function (b) { return '<button type="button" data-b="' + b.no + '" title="' + hx(b.ad) + '"' + (CUBUK[sec] === b.no ? ' class="on"' : '') + '><img src="' + PCDoku.ikon(b.no, 48) + '" alt=""><small>' + hx(b.ad) + '</small></button>'; }).join('') + '</div>';
    }
    function sunucuPano() { return Sf ? sunucuFormu(Sf) : '<p class="pc-not">Süre bitince sunucu kapanır, yaptıklarınız durur. Yeniden açınca kaldığınız yerden sürer.</p><div class="pc-mn"><button type="button" class="ana" data-is="sn-form">Arkadaş çağır ya da çıkar</button>' + [20, 40, 60].map(function (d) { return '<button type="button" data-is="sn-sure" data-dk="' + d + '">Süreyi ' + d + ' dakika yap</button>'; }).join('') + '<button type="button" class="kir" data-is="sn-kapa">Sunucuyu kapat</button></div>'; }
    function gorevCanta() { // sınırlı blokta görev: çantada yalnız görevin blokları
      return '<p class="pc-not">Görev sırasında görevin blokları sana verilir. Seçtiğin ' + (sec + 1) + '. göze gelir. <b class="pc-adi"></b></p><div class="pc-blk pc-ad">' + GV.cubuk().map(function (n) { return '<button type="button" data-b="' + n + '"' + (CUBUK[sec] === n ? ' class="on"' : '') + '><img src="' + PCDoku.ikon(n, 48) + '" alt=""><small>' + hx(PC.nes(n).ad) + '</small></button>'; }).join('') + '</div>';
    }
    function menuHtml() {
      return '<div class="pc-mn"><button type="button" class="ana" data-is="kapat">Oyuna dön</button><button type="button" data-is="g-liste">Görevler</button><button type="button" data-is="basari">Başarılar</button><button type="button" data-is="fikir">Ne yapsam?</button><button type="button" data-is="ev-koy">Burayı evim yap</button><button type="button" data-is="ev"' + (evBul() ? '' : ' disabled') + '>Evime git</button><button type="button" data-is="basa">Bu dünyanın meydanına git</button><button type="button" data-is="foto">Fotoğraf çek</button><button type="button" data-is="gor3">' + (O.gor3 ? 'Gözünden bak' : 'Kendini gör') + '</button><button type="button" data-is="p-tus">Tuşları değiştir</button><button type="button" data-is="p-ayar">Ayarlar</button><button type="button" class="kir" data-is="cik">Oyundan çık</button></div><h3>Dünyalar</h3>' + dunyaSec('data-is="dunya"');
    }
    function ayarHtml() {
      return '<div class="pc-mn"><button type="button" class="ana" data-is="kapat">Oyuna dön</button><button type="button" data-is="tam">' + (document.fullscreenElement ? 'Tam ekrandan çık' : 'Tam ekran') + '</button><button type="button" data-is="ses">Ses: ' + (sesAcik ? 'açık' : 'kapalı') + '</button><button type="button" data-is="p-tus">Tuşları değiştir</button></div>' + X.menuHtml() + (PC.DUNYA[O.dunya].gece || ag.tur === 'ogrenci' ? '' : '<h3>Gökyüzü</h3><div class="pc-sekiz">' + [[0, 'Kendiliğinden'], [300, 'Gündüz'], [900, 'Gece']].map(function (a) { return '<button type="button" data-is="gok" data-n="' + a[0] + '" class="' + ((O.gok || 0) === a[0] ? 'on' : '') + '">' + a[1] + '</button>'; }).join('') + '</div>') +
        '<h3>Görüntü</h3><div class="pc-sekiz">' + ['Hızlı (eski bilgisayar)', 'Dengeli', 'Güzel'].map(function (a, i) { return '<button type="button" data-is="kalite" data-n="' + i + '" class="' + (kalite === i ? 'on' : '') + '">' + a + '</button>'; }).join('') + '</div><h3>Fare hızı</h3><div class="pc-sekiz">' + [[0.6, 'Yavaş'], [1, 'Orta'], [1.6, 'Hızlı']].map(function (a) { return '<button type="button" data-is="hiz" data-n="' + a[0] + '" class="' + ((AYAR.hiz || 1) === a[0] ? 'on' : '') + '">' + a[1] + '</button>'; }).join('') + '</div>';
    }
    function fikirHtml() { var f = FIKIR[O.fikir = O.fikir === undefined ? Math.floor(Math.random() * FIKIR.length) : O.fikir]; return '<p class="pc-fikir"><b>' + f[0] + '</b>' + f[1] + '</p><div class="pc-sekiz"><button type="button" class="ana" data-is="kapat">Bunu yapayım</button><button type="button" data-is="fikir-yeni">Başka fikir</button></div>'; }
    function fotoCek() { O.foto = true; }
    function fotoVer() { X.basari('foto'); // çizimden hemen sonra çağrılır; adlar resimde değildir
      tuval.toBlob(function (b) { if (!b) return haber('Fotoğraf çekilemedi.'); var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'blok-istanbul-' + PC.DUNYA[O.dunya].kisa.toLocaleLowerCase('tr').replace(/ç/g, 'c').replace(/ö/g, 'o') + '-' + Date.now().toString(36) + '.png'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000); haber('Fotoğraf indirildi.'); }, 'image/png'); nota(1400, 0, 0.05, 0.1, 'square');
    }
    function evAn(d) { return (ag.tur === 'yerel' ? 'y' : ag.oyun ? 'n' + ag.oyun : ag.sube || 's') + (d === undefined ? O.dunya : d); }
    function evBul() { var e = AYAR.ev || {}, l = [O.dunya, PC.KASABA, 0, 1, 2, 3, 4]; for (var i = 0; i < l.length; i++) { var v = e[evAn(l[i])]; if (v) return { dunya: l[i], x: v[0], y: v[1], z: v[2], yon: v[3] }; } return null; } // önce bu dünyadaki ev
    function eveGit() { var e = evBul(); git(e && e.dunya === O.dunya ? e : { x: (Math.random() - 0.5) * 4, y: PC.ORTA + 1, z: 8, yon: 0 }); }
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
    function kisiPanel() { return kisileriGetir().then(function (l) { if (panAd !== 'kisi' && panAd !== 'bulus') return; pan.querySelector('.pc-kisiler').innerHTML = kisiHtml(l); }, function (e) { if (panAd === 'kisi' || panAd === 'bulus') pan.querySelector('.pc-kisiler').innerHTML = '<p>' + hx(hataYaz(e)) + '</p>'; }); }
    function kisiHtml(l) {
      var ogt = ag.tur === 'ogretmen' && panAd === 'kisi', h = '', ku = O.kural; function kd(ad, l) { return '<div class="pc-sekiz pc-krl"><span>' + ad + '</span>' + l.map(function (k) { return '<button type="button" data-is="kural" data-n="' + k[0] + '" class="' + (k[0] === ku ? 'on' : '') + '">' + k[1] + '</button>'; }).join('') + '</div>'; }
      if (ogt) h = '<div class="pc-yon"><button type="button" data-is="yapim" data-a="' + (O.sinifYapim === false ? 1 : 0) + '">' + (O.sinifYapim === false ? 'Yapımı aç' : 'Yapımı durdur') + '</button><button type="button" data-is="cagir">Herkesi yanıma çağır</button><button type="button" data-is="geri" data-dk="10">Son 10 dakikayı geri al</button><button type="button" data-is="sure" data-dk="40">Süreyi 40 dakika yap</button><button type="button" class="kir" data-is="kapa">Dünyayı kapat</button></div><p class="pc-not">Yapım durunca öğrenciler gezebilir ama blok koyup kıramaz. Geri alma, kimin ne yaptığını 7 gün hatırlar.</p><h3>Sınıf kuralları</h3>' + kd('Bloklar', [[ku & ~1, 'Sınırlı'], [ku | 1, 'Sınırsız']]) + kd('Birbirine vurma', [[ku & ~6 | 4, 'Kapalı'], [ku & ~6, 'Oyun alanında'], [ku & ~6 | 2, 'Her yerde']]) + kd('Gece yaratıkları', [[ku & ~8, 'Var'], [ku | 8, 'Yok']]) + (geceMi() ? '<div class="pc-yon"><button type="button" data-is="sabah">Geceyi bitir, sabah olsun</button></div>' : '') + '<h3>İçeridekiler</h3>';
      return h + '<ul>' + l.map(function (k) {
        var ben = k.no === O.no, burada = k.burada !== false; return '<li' + (burada ? '' : ' class="yok"') + '><span style="--r:' + PC.DUNYA[k.dunya].renk + '"><b>' + hx(k.ad) + (ben ? ' (sen)' : '') + '</b><small>' + (burada ? PC.DUNYA[k.dunya].ad : 'Çıktı') + (ogt && !k.ogretmen ? ' · son 1 saatte ' + k.blok + ' blok' : '') + (k.yapim === false ? ' · yapımı kapalı' : '') + '</small></span>' +
          (ben || !burada ? '' : '<button type="button" data-is="yanina" data-n="' + k.no + '">Yanına git</button>') + (ogt && !k.ogretmen ? '<button type="button" data-is="tek" data-n="' + k.no + '" data-a="' + (k.yapim === false ? 1 : 0) + '">' + (k.yapim === false ? 'Yapımını aç' : 'Yapımını kapat') + '</button><button type="button" data-is="geri" data-n="' + k.no + '" data-dk="60">Yaptıklarını geri al</button>' : '') + '</li>';
      }).join('') + '</ul>';
    }
    function yonet(ad, a, m) { return pc(ad, a).then(function (r) { haber(typeof m === 'function' ? m(r) : m, 4); return kisiPanel(); }, function (e) { haber(hataYaz(e), 5); }); }
    pan.addEventListener('change', function (e) { GV.sec(e.target); });
    pan.addEventListener('click', function (e) {
      if (e.target === pan) return panelKapat(); var b = e.target.closest('button'); if (!b) return; var is = b.dataset.is, n = b.dataset.n === undefined ? null : +b.dataset.n; sonGirdi = Date.now(); if (TUS.tikla(is, b) || X.tikla(is, b) || GC.tikla(is, b) || GV.tikla(is, b) || CR.tikla(is, b)) return;
      if (ag.kuran) {
        if (sunucuTikla(is, b, function () { if (!bitti && panAd === 'sunucu') panel('sunucu'); }, function (m) { haber(m, 5); }, function () { haber('Çağrılar kaydedildi.', 3); if (panAd === 'sunucu') panel('sunucu'); })) return;
        if (is === 'sn-sure') return sunucuIste('ac', { p_dk: +b.dataset.dk }).then(function (r) { O.kalan = r.benim.kalan; O.kalanAn = Date.now(); haber('Süre ' + b.dataset.dk + ' dakika oldu.', 3); }, function (x) { haber(hataYaz(x), 5); });
        if (is === 'sn-kapa') { if (!b.dataset.emin) { b.dataset.emin = 1; b.textContent = 'Emin misin? Herkes çıkar'; return; } return sunucuIste('kapat').then(function () { cik('Sunucun kapandı, yaptıklarınız saklandı.'); }, function (x) { haber(hataYaz(x), 5); }); }
      }
      if (b.dataset.b) { CUBUK[sec] = +b.dataset.b; ayarSakla(); cubukCiz(); return panelKapat(true); }
      if (is === 'grup') { AYAR.grup = b.dataset.g; ayarSakla(); return panel('canta'); } if (is === 's-adet') { sndAdet = n; return sandikGeldi(snd, snd); } if (is === 's-koy') { var kn = sandikElde()[n]; return sandikIs('koy', 0, kn, X.acik ? Math.min(sndAdet, X.adet(kn)) : sndAdet); } if (is === 's-al') return sandikIs('al', n, snd.ic[n * 2], Math.min(sndAdet, snd.ic[n * 2 + 1]));
      if (is === 'kapat') return panelKapat(true); if (is === 'cik') return cik(); if (is === 'basa') { P.uc = false; return git({ x: 0, y: PC.ORTA + 1, z: 8, yon: 0 }); }
      if (is === 'isaret') { if (ag.tur !== 'yerel') isaret = n; O.isaret = n; O.isaretAn = Date.now(); panelKapat(true); haber(n > 6 ? 'Arkadaşlarına haber verildi: ' + ISARET[n] : ISARET[n], 2.5); if (n === 7) CR.meydanaGit(); return; }
      if (is === 'p-ayar') return panel('ayar'); if (is === 'p-tus') return panel('tuslar'); if (is === 'kural') { kuralGeldi(n); return yonet('kural', { p_kural: n }, 'Sınıf kuralı değişti.'); }
      if (is === 'ev-koy') { AYAR.ev = AYAR.ev || {}; AYAR.ev[evAn()] = [P.x, P.y, P.z, P.yon]; ayarSakla(); haber('Evin burası oldu.'); return panel('menu'); } if (is === 'ev') { var v = evBul(); return v && git(v); }
      if (is === 'tam') { if (document.fullscreenElement) document.exitFullscreen(); else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(function () {}); return panelKapat(); }
      if (is === 'foto') { fotoCek(); return panelKapat(true); } if (is === 'fikir') return panel('fikir'); if (is === 'fikir-yeni') { O.fikir = (O.fikir + 1 + Math.floor(Math.random() * (FIKIR.length - 1))) % FIKIR.length; return panel('fikir'); } if (is === 'gok') { O.gok = n; return panel('ayar'); }
      if (is === 'gor3') { O.gor3 = !O.gor3; return panelKapat(true); } if (is === 'ses') { sesAcik = !sesAcik; AYAR.ses = sesAcik ? 1 : 0; ayarSakla(); return panel('ayar'); } if (is === 'hiz') { AYAR.hiz = n; ayarSakla(); return panel('ayar'); }
      if (is === 'kalite') { AYAR.kalite = n; ayarSakla(); var d = O.dunya, y = { x: P.x, y: P.y, z: P.z, yon: P.yon, uc: P.uc }; bitir(); basla(ag, d); if (OY) OY.git(y); return; }
      if (is === 'dunya') { panelKapat(); if (+b.dataset.d !== O.dunya) dunyaAc(+b.dataset.d); return; }
      if (is === 'yanina') { var k = (O.liste || []).filter(function (x) { return x.no === n; })[0]; if (!k || !k.yer) return; var p = k.yer.split(','); return git({ dunya: k.dunya, x: p[0] / 10 + 1, y: p[1] / 10 + 0.1, z: p[2] / 10 + 1 }); }
      if (is === 'yapim') { O.sinifYapim = b.dataset.a === '1'; return yonet('yapim', { p_no: null, p_acik: O.sinifYapim }, O.sinifYapim ? 'Yapım açıldı.' : 'Yapım durdu.'); } if (is === 'tek') return yonet('yapim', { p_no: n, p_acik: b.dataset.a === '1' }, 'Tamam.');
      if (is === 'sabah') return yonet('sabah', {}, function (r) { GC.kayma(r); return 'Bu dünyada sabah oldu.'; });
      if (is === 'cagir') return yonet('cagir', { p_dunya: O.dunya, p_x: Math.floor(P.x), p_y: Math.floor(P.y), p_z: Math.floor(P.z) }, 'Herkes birkaç saniyede yanına gelir.');
      if (is === 'sure') return pc('ac', { p_dk: +b.dataset.dk }).then(function () { haber('Süre ' + b.dataset.dk + ' dakika oldu.'); }, function (x) { haber(hataYaz(x), 5); });
      if (is === 'geri') { if (!b.dataset.emin) { b.dataset.emin = 1; b.textContent = 'Emin misin? Geri al'; b.classList.add('kir'); return; } b.disabled = true; return yonet('geri', { p_no: n, p_dk: +b.dataset.dk }, function (r) { return r + ' blok eski haline döndü.'; }); }
      if (is === 'kapa') { if (!b.dataset.emin) { b.dataset.emin = 1; b.textContent = 'Emin misin? Kapat'; return; } return pc('ac', { p_dk: 0 }).then(function () { cik('Dünya kapandı, yapılanlar saklandı.'); }, function (x) { haber(hataYaz(x), 5); }); }
    });

    /* ---------- kare */
    function zoomlu() { return O.zoom && CUBUK[sec] === 303; }
    function aci() { return zoomlu() ? 20 : YS.yayGer() ? 72 - 12 * YS.yayGer() : kosu() && O.hiz > 1.2 ? 78 : 72; }
    var sonOrnek = 0, sonBilgi = 0, acG = 72, GEC = [[-9, -4], [-5, -9], [0, -11], [5, -9], [9, -4]].map(function (g_) { return { x: g_[0] + 0.5, z: g_[1] + 0.5 }; });
    function yildizYon() { var en = null; M.yildiz.forEach(function (p, i) { if (O.yildiz.indexOf(i) >= 0) return; var u = Math.hypot(p[0] - P.x, p[2] - P.z); if (!en || u < en.u) en = { u: u, a: Math.atan2(-(p[0] + 0.5 - P.x), -(p[2] + 0.5 - P.z)) }; }); return en; }
    function bilgiYaz() {
      var y = yildizYon(), h = '<b>' + hx(PC.DUNYA[O.dunya].ad) + '</b><span>★ ' + O.yildiz.length + ' / 20' + (y ? ' <i class="pc-ok" style="transform:rotate(' + (P.yon - y.a).toFixed(2) + 'rad)">↑</i> ' + Math.round(y.u) + ' blok' : '') + '</span>';
      if (X.hedef()) h += '<span class="pc-hdf">Hedef: ' + hx(X.hedef()) + '</span>';
      if (ag.oyun) h += '<span>' + (ag.kuran ? 'Senin sunucun' : 'Sunucu: ' + hx(ag.ad)) + '</span>'; if (ag.tur !== 'yerel') h += '<span>' + (O.bagli ? O.kac + ' kişi içeride' + (O.kalan ? ' · ' + sureYaz(Math.max(0, O.kalan - (Date.now() - O.kalanAn) / 1000)) + ' kaldı' : '') : 'Bağlantı koptu, yeniden deneniyor') + '</span>'; if (h !== bilgi._h) bilgi.innerHTML = bilgi._h = h;
    }
    function etiket(p, x, y, z, m, uz) { var e = p.et; if (!e) { e = p.et = document.createElement('span'); adlar.appendChild(e); } var s = M.ekran(x, y, z), u = Math.hypot(x - P.x, z - P.z); if (!s || u > (uz || 70)) { e.style.display = 'none'; return; } if (e._m !== m) { e.textContent = e._m = m; e.className = p.isaretli ? 'isr' : p.ogretmen ? 'ogt' : ''; } e.style.display = ''; e.style.left = s[0] + '%'; e.style.top = s[1] + '%'; e.style.opacity = u > 45 ? 0.55 : 1; }
    function kare(ts) {
      if (bitti) return; requestAnimationFrame(kare); if (document.hidden) { son = ts; return; } var ms = ts - son, dt = Math.min(0.05, ms / 1000); son = ts; if (ms <= 0) return; if (O.hazir && !panAd && ms < 400) M.olcum(ms);
      if (!O.hazir && M.hazir >= Math.min(9, M.R * 2) && Date.now() - O.gecis > 250) { O.hazir = true; yuklemeGoster(false); if (!AYAR.gordu) { AYAR.gordu = 1; ayarSakla(); haber(kaba ? 'Soldaki topuzla yürü. Kırmak için parmağını basılı tut, koymak için dokun.' : 'Ekrana tıkla, fareyle bak. ' + TUS.ad('ileri') + ' ' + TUS.ad('sol') + ' ' + TUS.ad('geri') + ' ' + TUS.ad('sag') + ' ile yürü. Kırmak için ' + TUS.ad('kir').toLocaleLowerCase('tr') + ' basılı tut, koymak için ' + TUS.ad('koy').toLocaleLowerCase('tr') + '.', 9); } else haber(PC.DUNYA[O.dunya].soz, 3); if (GV.karsila()) panel('gorev'); }
      if (kilitli() && document.getElementById('da-canli')) document.exitPointerLock(); if (!O.baygin) adim(dt); ziplaT = false; if (!panAd) { if (basili === 2 && ts - sonIs > (P.yerde ? 230 : 70)) isYap(2, true); if (basili === 1 || (kilitYok && suruk && suruk.git < 6 && TUS.eylem('M' + suruk.b) === 'kir' && X.acik && ts - suruk.t > 180)) kirTut(dt, ts); else Object.keys(dk).some(function (n) { var d = dk[n]; if (d.tut) parmakta(d.x, d.y, function () { kirTut(dt, ts); }); return d.tut; }); }
      if (ts - sonOrnek > 250) { sonOrnek = ts; yol.push([Math.round(P.x * 10), Math.round(P.y * 10), Math.round(P.z * 10), Math.round(((P.yon % 6.2832) + 6.2832) % 6.2832 * 40.58)]); if (yol.length > 8) yol.shift(); if (panAd === 'harita') { var bn = pan.querySelector('.ben'); if (bn) { bn.style.left = yuzde(P.x); bn.style.top = yuzde(P.z); } } }
      var gr_ = YS.yayGer(); if (gr_ > 0) { vurEl.hidden = false; vurEl.classList.add('yay'); vurEl.firstChild.style.width = Math.round(gr_ * 100) + '%'; } else if (vurEl.classList.contains('yay')) { vurEl.classList.remove('yay'); vurEl.hidden = true; }
      if (ts - sonBilgi > 300) { sonBilgi = ts; bilgiYaz(); }
      var t = ts / 1000, sa = saatNe(), v = [], bak = simdi() - ARA - 900; O.hayvan = M.dunya >= 0 && M.ur ? M.hayvanlar(P.x, P.z, sa % 86400) : [];
      if (P.arac) { if (O.aracYer && O.aracYer[2] === P.arac) { var ay = Math.hypot(P.x - O.aracYer[0], P.z - O.aracYer[1]); if (ay > 0.001 && ay < 6) GV.olay(P.arac, ay); } O.aracYer = [P.x, P.z, P.arac]; } else O.aracYer = null;
      var dsn = []; GV.adim(t); X.kare(v, dt, t, sa); YS.kare(v, dt, dsn); GC.kare(dt); CR.kare(); if (O.ek) O.ek(t).forEach(function (e) { v.push(e); }); // ek: yalnız deneme görüntüsü
      O.hayvan.forEach(function (a) { if (X.gizli(a)) return; var sv = O.sevilen && O.sevilen.no === a.no && Date.now() - O.sevilen.an < 2500; v.push({ l: M.HAYVAN[a.tur](a.t, a.r, sv ? 1 : a.h), x: a.x, y: a.y, z: a.z, yon: sv ? Math.atan2(a.x - P.x, a.z - P.z) : a.yon, golge: a.tur === 'kus' || a.tur === 'isil' ? undefined : a.y, hv: 1 }); if (sv) { O.kalp = O.kalp || { isaretli: true }; etiket(O.kalp, a.x, a.y + 1.3, a.z, '♥'); } }); if (O.kalp && O.kalp.et && Date.now() - O.sevilen.an > 2500) { O.kalp.et.remove(); O.kalp = null; }
      Object.keys(O.kisiler).forEach(function (n) {
        var p = O.kisiler[n], y = yerAl(p, bak); if (!y) return; var hz = p.sy ? Math.hypot(y.x - p.sy.x, y.z - p.sy.z) / Math.max(0.001, dt) : 0; p.hz = (p.hz || 0) * 0.85 + Math.min(1.4, hz / 4.5) * 0.15; p.sy = { x: y.x, y: y.y, z: y.z }; var dd = PCKural.durumOku(p.durum);
        if (Math.hypot(y.x - P.x, y.z - P.z) < M.R * 16) { var pay_ = X.kisi(p, y, v, dt, t); v.push({ l: M.insan(p.gor, t + n * 1.7, pay_ ? 0 : p.hz, 0, p.ogretmen, dd), x: y.x, y: y.y + pay_, z: y.z, yon: y.a, golge: !pay_ && PC.dolu(M.blok(Math.floor(y.x), Math.floor(y.y - 0.3), Math.floor(y.z))) ? y.y : undefined }); } var otr = (p.hz || 0) < 0.12 && oturak(M.blok(Math.floor(y.x), Math.floor(y.y), Math.floor(y.z))); if (otr && v.length && v[v.length - 1].x === y.x) { v[v.length - 1].y -= 0.34; v[v.length - 1].golge = undefined; } var im = p.isaret && Date.now() - p.isaretAn < 4500; p.isaretli = im; etiket(p, y.x, y.y + (p.ogretmen ? 2.05 : dd.egil ? 1.35 : 1.75), y.z, im ? (p.ad.split(' ')[0] + ': ' + ISARET[p.isaret]) : p.ad || '…', dd.egil && !im ? 7 : 70); if (dd.uyku && !im && p.et) p.et.classList.add('uyr'); else if (p.et) p.et.classList.remove('uyr'); // eğilenin adı uzaktan görünmez
      });
      if (O.dunya >= 0 && Math.hypot(P.x, P.z) < 26) GEC.forEach(function (g_, i) { if (i !== O.dunya) etiket(g_, g_.x, PC.ORTA + 6.9, g_.z, PC.DUNYA[i].ad); else if (g_.et) g_.et.style.display = 'none'; }); else GEC.forEach(function (g_) { if (g_.et) g_.et.style.display = 'none'; });
      acG += (aci() - acG) * Math.min(1, dt * 8); P.kay = Math.abs(P.kay || 0) < 0.004 ? 0 : P.kay * Math.exp(-dt * 14); var kam = { x: P.x, y: P.y + gozY - P.kay - (P.otur ? 0.34 : 0) + X.bin(), z: P.z, yon: P.yon, egim: P.egim };
      if (O.gor3) { v.push({ l: M.insan(GOR, t, P.arac ? 0 : O.hiz || 0, P.egim * 0.6, ag.tur === 'ogretmen', { egil: P.egil, kask: X.acik && X.MC().z[335], yelek: X.acik && X.MC().z[336] }), x: P.x, y: P.y - P.kay - (P.otur ? 0.34 : 0) + X.bin(), z: P.z, yon: P.yon, golge: P.yerde && !P.otur && !P.arac ? P.y : undefined }); var dx = Math.sin(P.yon) * Math.cos(P.egim), dy = -Math.sin(P.egim), dz = Math.cos(P.yon) * Math.cos(P.egim), u = 0; while (u < 4.2 && !PC.dolu(M.blok(Math.floor(kam.x + dx * (u + 0.3)), Math.floor(kam.y + 0.3 + dy * (u + 0.3)), Math.floor(kam.z + dz * (u + 0.3))))) u += 0.15; kam.x += dx * u; kam.y += 0.3 + dy * u; kam.z += dz * u; }
      var h = panAd || dokun ? null : isin(P.egim, P.yon); O.elt = Math.min(1, O.elt + dt * 4.5);
      var kr = null; if (tut && tut.h) { var tk = tut.h.k || [0, 0, 0, 16, PC.T[tut.h.b] === 8 ? 8 : 16, 16]; kr = [tut.h.x + tk[0] / 16, tut.h.y + tk[1] / 16, tut.h.z + tk[2] / 16, (tk[3] - tk[0]) / 16, (tk[4] - tk[1]) / 16, (tk[5] - tk[2]) / 16, tut.s / Math.max(0.05, tut.sure)]; }
      var kt = null; if (kose && h) { var bt = PC.T[h.b] === 5, hy = [h.x + (bt ? 0 : h.n[0]), h.y + (bt ? 0 : h.n[1]), h.z + (bt ? 0 : h.n[2])]; kt = kutuAl(kose, hy); } else if (kose) kt = kutuAl(kose, kose);
      var fc = O.foto && O.hazir; O.foto = false;
      if (O.hazir) M.ciz({ dusen: dsn, kirik: fc ? null : kr, hava: X.hava(sa), kutu: fc ? null : kt, kam: kam, aci: acG, saat: O.gok || sa % 1200, t: t, gz: GC.et('gece') ? 1 : 0, suda: P.suda, varliklar: v, hedef: h && !fc && PC.T[h.b] !== 6 ? h.k ? [h.x + h.k[0] / 16, h.y + h.k[1] / 16, h.z + h.k[2] / 16, (h.k[3] - h.k[0]) / 16, (h.k[4] - h.k[1]) / 16, (h.k[5] - h.k[2]) / 16] : [h.x, h.y, h.z] : null, el: fc || O.gor3 || panAd ? 0 : CUBUK[sec], elt: O.elt, hiz: O.hiz, elIsik: M.kare ? M.aydinlik(P.x, P.y + 1, P.z) : null }, dt); else M.ciz({ kam: kam, aci: acG, saat: sa % 1200, t: t, varliklar: [], hedef: null, el: 0 }, dt); if (fc) fotoVer();
    }
    function bitir() { if (bitti) return; bitti = true; Sf = null; tur++; clearTimeout(esSaat); clearTimeout(izinSaat); YS.temizle(); yerelHemen(); X.kapat(); GV.kapat(); CR.kapat(); TUS.birak(); CUBUK = SERBEST; if (kilitli()) document.exitPointerLock(); D.forEach(function (d) { d[0].removeEventListener(d[1], d[2], d[3]); }); M.yok(); kap.remove(); document.body.classList.remove('pc-acik'); OY = null; }
    function cik(m) { // son değişiklikler gitmeden çıkma
      if (bitti || cikiyor) return; cikiyor = true; YS.temizle(); var gonder = ag.tur !== 'yerel' && !m; if (gonder && bekleyen.length) haber('Kaydediliyor…');
      var son_ = gonder ? Promise.race([Promise.all([bekleyen.length ? es().catch(function () {}) : 0, cantaGonder(true)]), new Promise(function (t) { setTimeout(t, 3000); })]) : Promise.resolve(); // internet yanıt vermese de çıkılır
      son_.then(function () { if (bitti) return; bitir(); if (typeof daKayit !== 'undefined' && daKayit.simdi) daKayit.simdi(); if (document.fullscreenElement) document.exitFullscreen().catch(function () {}); S.hata = ''; S.cikis = m || ''; SON = ''; ciz(); if (m) setTimeout(function () { if (S.cikis === m) { S.cikis = ''; if (!OY) ciz(); } }, 12000); /* sayfa tazelenince silinmesin, okunsun */ window.scrollTo(0, 0); getir(); });
    }
    function cubukVer(l) { CUBUK = l || SERBEST; cubukCiz(); }
    var X = PCMacera({ P: P, M: M, O: O, tus: tus, tz: tz, kap: kap, pan: pan, ayar: AYAR, oku: oku, sakla: sakla, ayarSakla: ayarSakla, hx: hx, haber: haber, nota: nota, hisir: hisir, notaCal: notaCal, blokSes: blokSes, ses: function () { return sesAcik ? SES : null; }, cubuk: function () { return CUBUK; }, sec: function () { return sec; }, cubukVer: cubukVer, cubukCiz: cubukCiz,
      degistir: degistir, parcalar: parcalar, izin: izin, korunur: korunur, cokHazir: cokHazir, doluMu: doluMu, sev: sev, panel: panel, panelKapat: panelKapat, doldurDegis: doldurDegis, bitti: function () { return bitti; }, goz: goz, gorevAcik: function () { return !!(GV && GV.acik()); }, kipDegisti: kipDegisti, yasam: function () { return YS; }, carsi: function () { return CR; }, guc: function () { return GC; } }); O.X = X;
    var GC = null, YS = PCYasam({ guc: function () { return GC; }, tutuyor: function () { return basili === 2; }, kilitli: kilitli, P: P, M: M, O: O, X: X, kap: kap, haber: haber, nota: nota, hisir: hisir, hx: hx, cubuk: function () { return CUBUK; }, sec: function () { return sec; }, goz: goz, panel: panel, panelAcik: function () { return !!panAd; }, degistir: degistir, korunur: korunur, geceMi: geceMi, eveGit: eveGit, doluMu: function (x, y, z) { return doluMu(x, y, z, AYAKTA); }, tepe: function (x, y, z) { return tepe(x, y, z, AYAKTA); } }); O.YS = YS;
    GC = PCGuc({ P: P, M: M, O: O, X: X, kap: kap, haber: haber, nota: nota, hisir: hisir, hx: hx, cubuk: function () { return CUBUK; }, sec: function () { return sec; }, panel: panel, yasam: function () { return YS; }, geceMi: geceMi, pc: pc }); O.GC = GC;
    var CR = PCCarsi({ P: P, O: O, X: X, ag: ag, kap: kap, haber: haber, nota: nota, hx: hx, panel: panel, etiket: etiket, git: git, pc: pc, hata: hataYaz, tus: TUS, ISARET: ISARET, evVar: function () { return !!evBul(); }, yerel: function () { return YD; }, yerelSakla: yerelSakla }); O.CR = CR;
    var GV = PCGorev({ O: O, M: M, P: P, X: X, kap: kap, hx: hx, haber: haber, nota: nota, oku: oku, sakla: sakla, panel: panel, panelKapat: panelKapat, cubukVer: cubukVer, hafta: haftam(), secmeli: !haftam() }); O.GV = GV; [['panelAdi', GV.panelAdi], ['panelHtml', GV.panelHtml], ['panelAdi', YS.panelAdi], ['panelHtml', YS.panelHtml], ['panelAdi', CR.panelAdi], ['panelHtml', CR.panelHtml], ['panelAdi', GC.panelAdi], ['panelHtml', GC.panelHtml]].forEach(function (a) { Object.keys(a[1]).forEach(function (k) { X[a[0]][k] = a[1][k]; }); });
    cubukCiz(); dokGuncel(); dunyaAc(ilkDunya); izinBak(); requestAnimationFrame(function (t) { son = t; requestAnimationFrame(kare); });
    O.tusYenile = function () { if (panAd === 'tuslar') panel('tuslar'); }; O.basili = function (n) { basili = n; if (n) isYap(n); else tutBirak(); }; O.tut = function () { return tut; }; O.eylem = eylem; O.geceMi = geceMi; O.goz = goz; O.kuralVer = kuralGeldi;
    O.git = git; O.cik = cik; O.koy = degistir; O.isin = isin; O.kir = kir; O.koyB = koy; O.geriAl = geriAl; O.doldurDegis = doldurDegis; O.doluMu = doluMu; O.sec = function (b) { CUBUK[sec] = b; cubukCiz(); }; O.tus = tus; O.panel = panel; O.kullan = kullan; O.sandik = sandikIste; O.sandikDurum = function () { return snd; }; O.elde = O.sec; O.dunyaAc = dunyaAc; O.bekleyen = function () { return bekleyen.length + giden.length; }; O.tusVer = function (t, a) { tus[t] = a; };
    return O;
  }
}
