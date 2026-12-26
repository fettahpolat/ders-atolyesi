/* Ders Atölyesi · Örnek Scratch dosyası (.sb2 / .sb3) indirme izni (SQL 36, docs/MIMARI.md 6.25)
   Öğrenci konu sayfasındaki örnek dosyayı indirmek için öğretmeninden izin ister; öğretmen Öğrenci talepleri sayfasından
   (talepler.html, 6.54) izin verir ya da reddeder. İzin konu başınadır: o konunun bütün örnek dosyaları birlikte açılır.
   Kuralı veritabanı uygular; dosya öğrenciye yalnız ogr_ornek_indir ile, izin varsa gelir.
   - daOrnek():         konu sayfası ([data-ornek] düğmeleri, #ornek-durum kutusu)
   - daIstekKutusu(ayar): öğretmenin istek kutusu (bekleyenler, son yanıtlananlar); js/ortak.js de kullanır
   - daOrnekIstekler(): talepler.html (#ornek-istek kutusu)
   SQL 36 yoksa sayfa eskisi gibi kalır (dosya bağlantıları olduğu gibi çalışır). */
function daOrnekYok(e) { return !!e && (e.code === 'PGRST202' || /Could not find the function/i.test(e.message || '')); }
function daOrnekHata(e) {
  var m = (e && e.message) || '';
  return /Failed to fetch|NetworkError|Load failed/i.test(m) || !m ? 'Bağlantı kurulamadı. İnterneti kontrol edip yeniden dene.' : m;
}
function daOrnekKaydet(d) {
  var bin = atob(String(d.b64 || '').replace(/\s+/g, '')), arr = new Uint8Array(bin.length);
  for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
  var url = URL.createObjectURL(new Blob([arr], { type: 'application/octet-stream' }));
  var a = document.createElement('a'); a.href = url; a.download = d.ad || 'ornek.sb2';
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
}

function daOrnek() {
  var dugme = Array.prototype.slice.call(document.querySelectorAll('[data-ornek]'));
  if (!dugme.length) return;
  var kutu = document.getElementById('ornek-durum');
  var konu = (kutu && kutu.dataset.konu) || '';
  var S = { kim: '', durum: '', hata: '', bekle: false, kurulu: false };
  dugme.forEach(function (b) {
    b.dataset.metin = b.textContent;
    b.dataset.uz = (b.dataset.ornek.match(/\.sb[23]$/) || ['.sb2'])[0];
  });

  function token() { try { return localStorage.getItem('da_ogr_token') || ''; } catch (e) { return ''; } }
  function yaz(b, t, pasif) { b.textContent = t; b.setAttribute('aria-disabled', pasif ? 'true' : 'false'); b.classList.toggle('ornek-pasif', !!pasif); }

  function ciz() {
    dugme.forEach(function (b) {
      if (S.kim === 'personel' || (S.kim === 'ogrenci' && S.durum === 'izinli')) yaz(b, b.dataset.metin);
      else if (S.kim === 'ogrenci' && !b.dataset.konu) yaz(b, 'Yalnız öğretmen indirebilir', true);
      else if (S.kim === 'ogrenci') {
        if (S.durum === 'bekliyor') yaz(b, 'Öğretmeninin izni bekleniyor', true);
        else yaz(b, (S.durum === 'reddedildi' ? 'Yeniden izin iste (' : 'İndirme izni iste (') + b.dataset.uz + ')', S.bekle);
      }
      else if (S.kim === 'gorunum') yaz(b, 'İndirme izni iste (' + b.dataset.uz + ')', true);
      else if (b.tagName === 'BUTTON') yaz(b, 'İndirmek için giriş yap (' + b.dataset.uz + ')');
    });
    if (!kutu) return;
    if (S.kim !== 'ogrenci' && S.kim !== 'gorunum') { kutu.hidden = !S.hata; kutu.innerHTML = S.hata ? '<p class="ornek-hata">' + daHx(S.hata) + '</p>' : ''; return; }
    var iste = '<button type="button" class="btn primary" data-ornek-iste="1"' + (S.bekle || S.kim === 'gorunum' ? ' disabled' : '') + '>' +
      (S.durum === 'reddedildi' ? 'Yeniden izin iste' : 'Öğretmenimden izin iste') + '</button>';
    var m = {
      izinli: '<p><b>Öğretmenin izin verdi.</b> Bu konunun örnek dosyalarını indirebilirsin.</p>',
      bekliyor: '<p><b>İsteğin öğretmenine gitti.</b> İzin verince indirme düğmeleri burada kendiliğinden açılır.</p>',
      reddedildi: '<p><b>Öğretmenin şimdilik izin vermedi.</b> Önce kendin dene; takılırsan yeniden isteyebilirsin.</p>' + iste
    }[S.durum] || '<p>Bu konunun hazır örneğini indirmek için öğretmeninin izni gerekir. Önce projeyi kendin yapmayı dene.</p>' + iste;
    kutu.innerHTML = '<h3>Örnek Scratch dosyası</h3>' + m + (S.kim === 'gorunum' ? '<p class="note">Öğrenci görünümü: istek buradan gönderilmez.</p>' : '') +
      (S.hata ? '<p class="ornek-hata">' + daHx(S.hata) + '</p>' : '');
    kutu.hidden = false;
  }

  function cagir(ad, arg) {
    return daSupa().then(function (sb) { return sb.rpc(ad, arg); }).then(function (r) { if (r.error) throw r.error; return r.data; });
  }
  function durumGetir() {
    return cagir('ogr_ornek_durum', { p_token: token(), p_kod: konu }).then(function (d) {
      if (S.bekle) return; // o sırada istek gönderiliyor: eski durum üstüne yazılmasın
      S.kurulu = true; S.kim = 'ogrenci';
      var yeni = (d && d.durum) || '';
      if (yeni !== S.durum || kutu.hidden) { S.durum = yeni; S.hata = ''; ciz(); }
    });
  }
  function iste() {
    if (S.bekle || S.durum === 'bekliyor' || S.durum === 'izinli') return;
    S.bekle = true; S.hata = ''; ciz();
    cagir('ogr_ornek_iste', { p_token: token(), p_kod: konu }).then(function (d) {
      S.bekle = false; S.durum = (d && d.durum) || 'bekliyor'; S.hata = (d && d.hata) || ''; ciz();
    }).catch(function (e) { S.bekle = false; S.hata = daOrnekHata(e); ciz(); });
  }
  function indir(b) {
    if (b.dataset.iniyor) return;
    b.dataset.iniyor = '1'; yaz(b, 'İndiriliyor…', true); S.hata = '';
    var p = S.kim === 'personel' ? cagir('ogt_ornek_indir', { p_ad: b.dataset.ornek })
      : cagir('ogr_ornek_indir', { p_token: token(), p_kod: konu, p_ad: b.dataset.ornek });
    p.then(daOrnekKaydet).catch(function (e) {
      S.hata = daOrnekHata(e);
      if (S.kim === 'ogrenci') return durumGetir().catch(function () {}); // izin bu arada kaldırılmış olabilir
    }).then(function () { delete b.dataset.iniyor; ciz(); if (S.hata && !kutu) yaz(b, 'İndirilemedi, yeniden dene'); });
  }

  function kimBul() {
    var tok = token();
    if (typeof daGorunumAktif === 'function' && daGorunumAktif()) { S.kim = 'gorunum'; ciz(); return; }
    if (window.DA && DA.hazir && DA.ben) { S.kim = DA.profil && DA.profil.durum === 'aktif' ? 'personel' : 'ziyaretci'; ciz(); return; }
    if (tok && kutu) {
      if (S.kurulu) return;
      durumGetir().catch(function (e) {
        if (daOrnekYok(e)) return; // 36 henüz yok: düz bağlantılar kalır
        S.kim = 'ogrenci'; S.hata = daOrnekHata(e); ciz();
      });
      return;
    }
    if (window.DA && (DA.hazir || !daAcik())) { S.kim = tok ? 'ogrenci' : 'ziyaretci'; ciz(); }
  }

  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-ornek-iste]')) { iste(); return; }
    var b = e.target.closest('[data-ornek]');
    if (!b) return;
    var bag = b.tagName === 'A' && b.getAttribute('href');
    if (bag && S.kim !== 'ogrenci' && S.kim !== 'gorunum') return; // dosya hâlâ sitede: düz indirme
    e.preventDefault();
    if (b.getAttribute('aria-disabled') === 'true') return;
    if (S.kim === 'personel') indir(b);
    else if (S.kim === 'ogrenci') { if (S.durum === 'izinli') indir(b); else iste(); }
    else if (S.kim === 'ziyaretci') location.href = 'portfolyo.html';
  });
  document.addEventListener('dahazir', kimBul);
  kimBul();
  /* Öğretmenin yanıtı: beklerken 10 saniyede bir, izinliyken dakikada bir (izin geri alınmış olabilir) */
  var tur = 0;
  setInterval(function () {
    tur++;
    if (document.hidden || S.kim !== 'ogrenci' || !S.kurulu) return;
    if (S.durum === 'bekliyor' || (S.durum === 'izinli' && tur % 6 === 0)) durumGetir().catch(function () {});
  }, 10000);
}

/* ---------- Öğretmen: istek kutusu (talepler.html): yalnız sol menüde seçili kurumun öğrencileri (site.js daTalepSuz)
   ayar: kutu (öğe id'si), liste / yanitla (RPC adları), yanitArg(idler, evet) → RPC girdisi, baslik, not, alt(x) → satırın
   küçük yazısı, isteğe bağlı kim(x) (kalın yazı) ve bag(x) → {ad, href}, ver / hepsi / kaldir (düğmeler), verildi(x) / yok (son yanıtlananların durumu), zil(bekleyen sayısı): sayı menüye ve sayfa başlığına gider, olmadi(): liste okunamadı */
function daIstekKutusu(ayar) {
  var kok = document.getElementById(ayar.kutu); if (!kok) return;
  var V = { bekleyen: [], son: [] }, acik = false, mesgul = false, hata = '', son = '', dur = false;

  function zaman(z) {
    var d = new Date(z), b = new Date();
    return (d.toDateString() === b.toDateString() ? '' : d.toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit' }) + ' ') +
      d.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
  }
  function satir(x, dugmeler) {
    var l = ayar.bag && ayar.bag(x);
    return '<li><span class="oi-kim"><b>' + daHx(ayar.kim ? ayar.kim(x) : x.ad) + '</b><small>' + daHx(ayar.alt(x)) + ' · ' + daHx(zaman(x.zaman)) + '</small></span>' + (l ? '<a class="btn" href="' + daHx(l.href) + '">' + l.ad + '</a>' : '') + dugmeler + '</li>';
  }
  function btn(id, izin, ad, ana) {
    return '<button type="button" class="btn' + (ana ? ' primary' : '') + '" data-oi="' + daHx(id) + '" data-izin="' + (izin ? 1 : 0) + '"' + (mesgul ? ' disabled' : '') + '>' + ad + '</button>';
  }
  function ciz() {
    var B = V.bekleyen, L = V.son;
    kok.hidden = !B.length && !L.length;
    if (kok.hidden) { kok.innerHTML = ''; return; }
    var subeler = [];
    B.forEach(function (x) { if (subeler.indexOf(x.sube_id) < 0) subeler.push(x.sube_id); });
    kok.innerHTML = '<h2>' + ayar.baslik + (B.length ? ' <em class="oi-say">' + B.length + '</em>' : '') + '</h2>' +
      (B.length ? '<p class="note">' + ayar.not + '</p>' : '<p class="note">Bekleyen istek yok.</p>') +
      subeler.map(function (id) {
        var l = B.filter(function (x) { return x.sube_id === id; });
        return '<div class="oi-sube"><div class="oi-ust"><b>' + daHx(l[0].sube_ad) + '</b>' +
          (l.length > 1 ? btn(l.map(function (x) { return x.id; }).join(','), true, ayar.hepsi + ' (' + l.length + ')') : '') + '</div><ul class="oi-liste">' +
          l.map(function (x) { return satir(x, '<span class="oi-dug">' + btn(x.id, true, ayar.ver, true) + btn(x.id, false, 'Reddet') + '</span>'); }).join('') + '</ul></div>';
      }).join('') +
      (L.length ? '<details class="oi-son"' + (acik ? ' open' : '') + '><summary>Son yanıtladıkların (' + L.length + ')</summary><ul class="oi-liste">' +
        L.map(function (x) {
          return satir(x, '<span class="oi-dug"><small class="oi-durum">' + (x.durum === 'reddedildi' ? ayar.yok : ayar.verildi(x)) + '</small>' +
            (x.durum === 'reddedildi' ? btn(x.id, true, ayar.ver) : btn(x.id, false, ayar.kaldir)) + '</span>');
        }).join('') + '</ul></details>' : '') +
      (hata ? '<p class="ornek-hata">' + daHx(hata) + '</p>' : '');
  }
  function getir(zorla) {
    if (dur || (mesgul && !zorla) || !(window.DA && DA.hazir && DA.ben) || (DA.profil && DA.profil._oniz)) return Promise.resolve();
    return daSupa().then(function (sb) {
      return sb.rpc(ayar.liste).then(function (r) {
        if (r.error && daOrnekYok(r.error)) { dur = true; ayar.zil(0); return null; }
        if (r.error) throw r.error;
        return Promise.all([daTalepSuz(sb, (r.data && r.data.bekleyen) || []), daTalepSuz(sb, (r.data && r.data.son) || [])]);
      });
    }).then(function (a) {
      if (!a || (mesgul && !zorla)) return;
      ayar.zil(a[0].length);
      var iz = JSON.stringify(a);
      if (iz === son && !zorla) return;
      son = iz; V = { bekleyen: a[0], son: a[1] };
      ciz();
    }).catch(function () { if (!son && ayar.olmadi) ayar.olmadi(); });
  }
  kok.addEventListener('toggle', function (e) { if (e.target.classList.contains('oi-son')) acik = e.target.open; }, true);
  kok.addEventListener('click', function (e) {
    var b = e.target.closest('[data-oi]'); if (!b || mesgul) return;
    mesgul = true; hata = ''; ciz();
    daSupa().then(function (sb) { return sb.rpc(ayar.yanitla, ayar.yanitArg(b.dataset.oi.split(','), b.dataset.izin === '1')); }).then(function (r) {
      if (r.error) throw r.error;
    }).catch(function (er) { hata = daOrnekHata(er); }).then(function () { return getir(true); }).then(function () { mesgul = false; ciz(); });
  });
  document.addEventListener('dahazir', function () { getir(); });
  getir();
  setInterval(function () { if (!document.hidden) getir(); }, 10000);
}

/* Örnek dosya indirme izni istekleri (SQL 36) */
function daOrnekIstekler(zil, olmadi) {
  daIstekKutusu({
    kutu: 'ornek-istek', liste: 'ogt_ornek_istekler', yanitla: 'ogt_ornek_yanitla',
    yanitArg: function (idler, evet) { return { p_idler: idler, p_izin: evet }; },
    baslik: 'Örnek dosya indirme istekleri', not: 'İzin verince öğrenci yalnız o haftanın Scratch örneklerini indirebilir.',
    alt: function (x) { return x.no + '. hafta · ' + x.konu; },
    ver: 'İzin ver', hepsi: 'Hepsine izin ver', kaldir: 'İzni kaldır',
    verildi: function (x) { return x.indirme ? 'İzin verildi, indirdi' : 'İzin verildi'; }, yok: 'İzin yok',
    olmadi: olmadi, zil: function (n) { zil('ornek', n); }
  });
}
