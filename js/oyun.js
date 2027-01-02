/* Ders Atölyesi · Oyun atölyesi sayfası (oyunlar.html, SQL 38, docs/MIMARI.md 6.27)
   İçerik bir kez girilir, aynı içerik farklı oyunlarla oynanır (oyunlar js/oyun-motor.js'te).
   - Herkes: hazır oyunlar (oyunlar.json, kaynak/oyun_data.py). Hiçbir şey kaydedilmez.
   - Öğrenci (da_ogr_token): öğretmeninin verdiği oyunlar (ogr_oyunlarim, ogr_oyun_ac, ogr_oyun_bitti) ve kendi dersinin hazırları.
   - Öğretmen: Oyunlarım (hazırla, dene, sınıfa ver, sonuçlar) ve hazır oyunlar (tahtada oyna, kopyala).
   - Öğrenci görünümü (6.13): öğrencinin listesi, salt okunur (ogt_ogrenci_oyunlar).
   SQL 38 yokken yalnız hazır oyunlar görünür, sayfa eksiksiz çalışır.
   Adres: ?hazir=<kod>[&oyun=<oyun>] hazır oyunu doğrudan açar. */

function initOyunlar() {
  var kok = document.getElementById('oy'), yuk = document.getElementById('oy-yuk');
  var TUR = {
    cift: { ad: 'Kelime ve anlamı', ne: 'Her satırda bir kelime ve onun karşılığı.', orn: 'Klavye = Yazı yazmamızı sağlar' },
    soru: { ad: 'Şıklı soru', ne: 'Soru, 2-4 şık ve doğru cevap.', orn: 'Algoritma nedir? | Adım adım yol | Bir tuş | Bir renk' },
    grup: { ad: 'Gruplara ayırma', ne: 'Maddeler ve ait oldukları grup.', orn: 'Fare = Donanım' },
    sira: { ad: 'Adımları sıralama', ne: 'Baştan sona doğru sırayla adımlar.', orn: 'Diş macununu sür' }
  };
  var DERS = window.DA_DERS_KURUM || {}, dersAd = {};
  Array.prototype.forEach.call(document.querySelectorAll('#da-dersler a'), function (a) { dersAd[a.dataset.ders] = a.textContent; });
  var S = { ekran: 'liste', sekme: 'benim', hazir: [], kim: 'ziyaretci', sb: null, tok: '', ogt: null, ogr: null, secili: null, duzen: null, ver: null, sonuc: null, hata: '', bilgi: '', derin: 0, motor: null };

  function hx(s) { return daHx(s); }
  function hata(e) { return typeof hataMetni === 'function' ? hataMetni(e) : ((e && e.message) || String(e)); }
  function yok(e) { return !!e && (e.code === 'PGRST202' || /Could not find the function/i.test(e.message || '')); }
  function rpc(ad, a) { return S.sb.rpc(ad, a || {}).then(function (r) { if (r.error) throw r.error; return r.data; }); }
  function tarih(t) { return t ? new Date(t.length === 10 ? t + 'T12:00:00' : t).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' }) : ''; }
  function kopya(x) { return JSON.parse(JSON.stringify(x)); }
  function rozetYuzde(y) { return y >= 80 ? 'ok' : y >= 50 ? 'bek' : 'red'; }
  function goster() { yuk.hidden = true; kok.hidden = false; }

  /* ---------- ekranlar arası gezinme: tarayıcının Geri düğmesi bir ekran geri gider */
  function ileri(ekran) { S.derin++; try { history.pushState({ oy: S.derin }, ''); } catch (e) {} S.ekran = ekran; S.hata = ''; S.bilgi = ''; ciz(); window.scrollTo(0, 0); }
  function geri(n) { n = n || 1; if (S.derin >= n) history.go(-n); else while (n--) ust(); }
  function ust() {
    motorKapat();
    if (S.ekran === 'duzen') taslakSakla();
    S.ekran = S.ekran === 'oyun' ? (S.secili && S.secili.deneme ? 'duzen' : 'sec') : 'liste';
    if (S.ekran === 'liste') S.secili = null;
    S.hata = ''; ciz(); window.scrollTo(0, 0);
    if (S.ekran === 'liste') tazele();
  }
  window.addEventListener('popstate', function (e) {
    var h = (e.state && e.state.oy) || 0;
    if (h >= S.derin) { S.derin = h; return; }
    while (S.derin > h) { S.derin--; if (S.ekran !== 'liste') ust(); }
  });
  function motorKapat() { if (S.motor) { S.motor.kapat(); S.motor = null; } }

  /* ---------- açılış */
  var icerik = fetch(daKok() + 'oyunlar.json', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error('Hazır oyunlar okunamadı.'); return r.json(); });
  function gorunum() { return typeof daGorunumAktif === 'function' && daGorunumAktif() ? daGorunum() : null; }
  function kimlik() {
    try { S.tok = localStorage.getItem('da_ogr_token') || ''; } catch (e) {}
    if (!daAcik()) return Promise.resolve();
    if (S.tok && !gorunum()) { S.kim = 'ogrenci'; return daSupa().then(function (sb) { S.sb = sb; return ogrGetir(); }); }
    return daBen().then(function (r) {
      S.sb = DA._sb;
      if (!r.ben || !r.profil || r.profil.durum !== 'aktif') return;
      S.kisi = r.profil.id;
      if (gorunum()) { S.kim = 'gorunum'; return ogrGetir(); }
      S.kim = 'ogretmen'; return Promise.all([ogtGetir(), daKurumGetir(daRolProfil(r.profil)).then(function (K) { S.K = K; })]); // 6.38: yalnız kendi kurum türünün dersleri; 6.35: seçili kurumun şubeleri
    });
  }
  function ogrGetir() {
    var g = gorunum();
    return (g ? rpc('ogt_ogrenci_oyunlar', { p_ogrenci: g.id }) : rpc('ogr_oyunlarim', { p_token: S.tok }))
      .then(function (d) { S.ogr = d; }, function (e) { S.ogr = null; if (!yok(e)) S.hata = hata(e); });
  }
  function ogtGetir() {
    return rpc('ogt_oyunlar').then(function (d) { S.ogt = d && !d.kapali ? d : null; }, function (e) { S.ogt = null; if (!yok(e)) S.hata = hata(e); });
  }
  function tazele() {
    var p = S.kim === 'ogretmen' && S.ogt ? ogtGetir() : (S.kim === 'ogrenci' && S.ogr) ? ogrGetir() : null;
    if (p) p.then(function () { if (S.ekran === 'liste') ciz(); });
  }
  Promise.all([icerik.then(function (d) { S.hazir = d; }), kimlik().catch(function (e) { S.hata = hata(e); })]).then(function () {
    if (!S.ogt) S.sekme = 'hazir';
    goster();
    var u = new URLSearchParams(location.search), h = S.hazir.filter(function (x) { return x.kod === u.get('hazir'); })[0];
    if (h) {
      S.secili = secHazir(h); S.ekran = 'sec';
      if (S.secili.oyunlar.indexOf(u.get('oyun')) >= 0) return oyna(u.get('oyun'), true);
    }
    ciz();
  }).catch(function (e) { yuk.textContent = hata(e); });

  /* ---------- liste */
  function ciz() {
    if (S.ekran === 'oyun') return;
    var h = S.ekran === 'sec' ? secHtml() : S.ekran === 'duzen' ? duzenHtml() : S.ekran === 'ver' ? verHtml() : S.ekran === 'sonuc' ? sonucHtml() : listeHtml();
    if (S.bilgi) h = '<p class="hmsg">' + hx(S.bilgi) + '</p>' + h;
    if (S.hata) h = '<p class="hmsg hata" role="alert">' + hx(S.hata) + '</p>' + h;
    kok.innerHTML = h;
  }
  function benimDersim(x) {
    if (S.kim !== 'ogrenci' && S.kim !== 'gorunum') return x.dersler.some(function (d) { return d === 'genel' || daDersAcik(S.K, d, true); });
    var d = ''; try { d = (gorunum() || JSON.parse(localStorage.getItem('da_ogr_ozet') || '{}')).ders || ''; } catch (e) {}
    return !d || x.dersler.indexOf('genel') >= 0 || x.dersler.indexOf(d) >= 0;
  }
  function kart(x) { // {baslik, tur, madde, alt, dugmeler}
    return '<article class="oy-kart-l"><div class="oy-kl-ust"><b>' + hx(x.baslik) + '</b><small>' + hx(TUR[x.tur].ad) + ' · ' + x.madde + ' madde</small></div>' + (x.alt || '') + '<div class="ad-duzen">' + x.dugmeler + '</div></article>';
  }
  function hazirHtml() {
    var l = S.hazir.filter(benimDersim), gr = {}, sira = Object.keys(dersAd).concat('genel');
    l.forEach(function (x) { // her paket bir kez: öğrencide kendi dersi, diğerlerinde ilk dersi
      var d = x.dersler.filter(function (d) { return d === 'genel' || daDersAcik(S.K, d, true); })[0] || x.dersler[0]; (gr[d] = gr[d] || []).push(x);
    });
    var tek = S.kim === 'ogrenci' || S.kim === 'gorunum';
    function dizi(m) {
      return '<div class="oy-liste">' + m.map(function (x) {
        return kart({ baslik: x.baslik, tur: x.tur, madde: x.icerik.maddeler.length, dugmeler: '<button type="button" class="btn primary" data-hazir="' + hx(x.kod) + '">Oyna</button>' +
          (S.ogt ? '<button type="button" class="btn" data-hver="' + hx(x.kod) + '">Sınıfa ver</button><button type="button" class="btn" data-hkopya="' + hx(x.kod) + '">Kopyala ve düzenle</button>' : '') }); }).join('') + '</div>';
    }
    if (tek) return '<section class="pkart"><h2>Hazır oyunlar</h2><p class="note">Dilediğin kadar oyna. Bunların sonucu kaydedilmez.</p>' + dizi(l) + '</section>';
    return sira.filter(function (d) { return gr[d]; }).map(function (d) { return '<section class="pkart"><h2>' + hx(d === 'genel' ? 'Algoritma (bütün dersler)' : dersAd[d]) + '</h2>' + dizi(gr[d]) + '</section>'; }).join('');
  }
  function listeHtml() {
    if (S.kim === 'ogrenci' || S.kim === 'gorunum') return ogrListe();
    var h = '<section class="pkart"><div class="pbas"><h1>Oyun atölyesi</h1><span style="flex:1"></span>' + (S.ogt ? '<button type="button" class="btn primary" data-yeni>Yeni oyun hazırla</button>' : '') + '</div>';
    if (!S.ogt) return h + '<p class="note">Bir konu seç, sonra hangi oyunla oynayacağını seç. Aynı sorular farklı oyunlarla oynanır. Tahtada, bilgisayarda ve telefonda çalışır.</p></section>' + hazirHtml();
    h += '<p class="note">Soruları ya da kelimeleri bir kez yaz; aynı içerik farklı oyunlarla oynanır. Sınıfına verince öğrenciler kendi girişleriyle oynar, sonuçları burada görürsün.</p>' +
      '<div class="dn-sekmeler">' + [['benim', 'Oyunlarım'], ['hazir', 'Hazır oyunlar']].map(function (t) { return '<button type="button" data-sekme="' + t[0] + '"' + (S.sekme === t[0] ? ' class="on"' : '') + '>' + t[1] + '</button>'; }).join('') + '</div></section>';
    var t = taslak();
    if (t) h += '<section class="pkart oy-taslak"><b>Kaydetmediğin bir çalışma var' + (t.baslik ? ': ' + hx(t.baslik) : '') + '</b><div class="ad-duzen"><button type="button" class="btn primary" data-taslak="ac">Devam et</button><button type="button" class="btn" data-taslak="sil">Taslağı sil</button></div></section>';
    return h + (S.sekme === 'hazir' ? hazirHtml() : benimHtml());
  }
  function benimHtml() {
    var l = S.ogt.setler;
    if (!l.length) return '<section class="pkart"><h2>Oyunlarım</h2><p class="pbos">Henüz oyun hazırlamadın. <b>Yeni oyun hazırla</b> ile başla ya da Hazır oyunlar sekmesinden birini sınıfına ver.</p></section>';
    return '<section class="pkart"><h2>Oyunlarım</h2><div class="oy-liste genis">' + l.map(function (x) {
      var at = x.atamalar.filter(function (a) { return a.aktif || a.oynayan; });
      return kart({ baslik: x.baslik, tur: x.tur, madde: x.madde,
        alt: at.length ? '<ul class="oy-at">' + at.map(function (a) {
          return '<li><button type="button" class="hlink" data-sonuc="' + a.id + '">' + hx(a.sube) + '</button> <span class="rozet' + (a.oynayan ? ' ok' : '') + '">' + a.oynayan + ' / ' + a.ogrenci + ' oynadı</span>' +
            (a.aktif ? (a.bitti ? '<small>Süresi doldu</small>' : a.son_tarih ? '<small>Son gün ' + tarih(a.son_tarih) + '</small>' : '') : '<small>Geri alındı</small>') + '</li>'; }).join('') + '</ul>' : '<p class="note">Henüz bir sınıfa verilmedi.</p>',
        dugmeler: '<button type="button" class="btn primary" data-ver="' + x.id + '">Sınıfa ver</button><button type="button" class="btn" data-oyna="' + x.id + '">Oyna</button>' +
          '<button type="button" class="btn" data-duzenle="' + x.id + '">Düzenle</button><button type="button" class="btn" data-sil="' + x.id + '">Sil</button>' });
    }).join('') + '</div></section>';
  }
  function ogrListe() {
    var l = (S.ogr && !S.ogr.kapali && S.ogr.oyunlar) || [];
    var h = '<section class="pkart"><div class="pbas"><h1>Oyunlar</h1></div>' + (S.kim === 'gorunum' ? '<p class="note">Öğrencinin gözüyle bakıyorsun; oynanmaz, hiçbir şey kaydedilmez.</p>' : '<p class="note">Bir konu seç, sonra hangi oyunla oynayacağına sen karar ver.</p>') + '</section>';
    if (S.ogr && !S.ogr.kapali) h += '<section class="pkart"><h2>Öğretmeninin verdiği oyunlar</h2>' + (l.length ? '<div class="oy-liste">' + l.map(function (x) {
      var o = Object.keys(x.sonuc || {}), en = o.filter(function (k) { return k !== 'hafiza'; }).map(function (k) { return x.sonuc[k].yuzde; });
      return kart({ baslik: x.baslik, tur: x.tur, madde: x.madde,
        alt: '<p class="oy-durum">' + (o.length ? '<span class="rozet ok">' + (en.length ? 'En iyi sonucun %' + Math.max.apply(null, en) : 'Oynadın') + '</span>' : '<span class="rozet bek">Yeni</span>') + (x.son_tarih ? ' <small>Son gün ' + tarih(x.son_tarih) + '</small>' : '') + '</p>',
        dugmeler: '<button type="button" class="btn primary" data-atama="' + x.id + '"' + (S.kim === 'gorunum' ? ' disabled' : '') + '>Oyna</button>' });
    }).join('') + '</div>' : '<p class="pbos">Öğretmenin şu an oyun vermemiş. Aşağıdaki hazır oyunları oynayabilirsin.</p>') + '</section>';
    return h + hazirHtml();
  }

  /* ---------- oyun seçimi ve oynama */
  function secHazir(x) { return { baslik: x.baslik, tur: x.tur, icerik: x.icerik, oyunlar: daOyunUygun(x.tur, x.icerik), sonuc: {} }; }
  function secHtml() {
    var x = S.secili;
    return '<section class="pkart"><div class="pbas"><h1>' + hx(x.baslik) + '</h1><span style="flex:1"></span><button type="button" class="btn" data-geri>Oyunlara dön</button></div>' +
      '<p class="note">Hangi oyunla oynamak istersin?' + (x.atama ? ' Sonucun kaydedilir, öğretmenin görebilir.' : '') + '</p><div class="oy-secim">' + x.oyunlar.map(function (o) {
        var r = x.sonuc[o];
        return '<button type="button" class="oy-sec" data-oyun="' + o + '">' + daOyunIkon(o) + '<b>' + hx(DA_OYUNLAR[o].ad) + '</b><span>' + hx(DA_OYUNLAR[o].kisa) + '</span>' +
          (r ? '<em>' + (o === 'hafiza' ? 'En az ' + r.hamle + ' hamle' : 'En iyi %' + r.yuzde) + ' · ' + r.kez + ' kez</em>' : '') + '</button>'; }).join('') + '</div></section>';
  }
  function oyna(o, dogrudan) {
    if (!dogrudan) { S.derin++; try { history.pushState({ oy: S.derin }, ''); } catch (e) {} }
    var x = S.secili; S.ekran = 'oyun'; S.hata = ''; motorKapat(); window.scrollTo(0, 0);
    S.motor = daOyunOyna(kok, { baslik: x.baslik, tur: x.tur, icerik: x.icerik, oyun: o, cik: function (bitti) { S.motor = null; geri(bitti && !x.deneme ? 2 : 1); },
      baska: x.oyunlar.length > 1 ? function () { S.motor = null; geri(); } : null,
      kaydet: x.atama ? function (r) {
        return rpc('ogr_oyun_bitti', { p_token: S.tok, p_atama: x.atama, p_oyun: r.oyun, p_dogru: r.dogru, p_toplam: r.toplam, p_sure: r.sure, p_yanlis: r.yanlis, p_hamle: r.hamle, p_surum: x.surum }).then(function (d) {
          var e = x.sonuc[r.oyun], y = Math.round(100 * r.dogru / r.toplam);
          if (d && d.kaydedildi !== false) x.sonuc[r.oyun] = { kez: (e ? e.kez : 0) + 1, yuzde: Math.max(e ? e.yuzde : 0, y), hamle: r.hamle == null ? null : e && e.hamle ? Math.min(e.hamle, r.hamle) : r.hamle };
          return d;
        });
      } : null });
  }

  /* ---------- hazırlama (öğretmen) */
  function taslakAd() { return 'da_oyun_taslak_' + S.kisi; }
  function taslak() { try { return JSON.parse(localStorage.getItem(taslakAd()) || 'null'); } catch (e) { return null; } }
  function taslakYaz(d) { try { if (d) localStorage.setItem(taslakAd(), JSON.stringify(d)); else localStorage.removeItem(taslakAd()); } catch (e) {} }
  function bosMadde(t) { return t === 'cift' ? { a: '', b: '' } : t === 'soru' ? { s: '', c: ['', '', '', ''], d: 0 } : t === 'grup' ? { m: '', g: 0 } : { m: '' }; }
  function duzenAc(d) {
    if (d.tur) { while (d.icerik.maddeler.length < 5) d.icerik.maddeler.push(bosMadde(d.tur)); if (d.tur === 'soru') d.icerik.maddeler.forEach(function (x) { while (x.c.length < 4) x.c.push(''); }); }
    d.ilk = JSON.stringify(taslakKopya(d)); S.duzen = d; ileri('duzen');
  }
  function satir(t, x, i) {
    var h = '<li class="oy-st t-' + t + '" data-i="' + i + '"><i>' + (i + 1) + '</i>';
    if (t === 'cift') h += '<input type="text" data-f="a" maxlength="80" value="' + hx(x.a) + '" placeholder="Kelime" aria-label="' + (i + 1) + '. kelime"><input type="text" data-f="b" maxlength="160" value="' + hx(x.b) + '" placeholder="Karşılığı" aria-label="' + (i + 1) + '. karşılık">';
    else if (t === 'sira') h += '<input type="text" data-f="m" maxlength="120" value="' + hx(x.m) + '" placeholder="' + (i + 1) + '. adım" aria-label="' + (i + 1) + '. adım">';
    else if (t === 'grup') h += '<input type="text" data-f="m" maxlength="80" value="' + hx(x.m) + '" placeholder="Madde" aria-label="' + (i + 1) + '. madde"><select data-f="g" aria-label="' + (i + 1) + '. maddenin grubu">' + S.duzen.icerik.gruplar.map(function (g, k) { return '<option value="' + k + '"' + (k === x.g ? ' selected' : '') + '>' + hx(g || (k + 1) + '. grup') + '</option>'; }).join('') + '</select>';
    else h += '<div class="oy-st-soru"><input type="text" data-f="s" maxlength="200" value="' + hx(x.s) + '" placeholder="Soru" aria-label="' + (i + 1) + '. soru"><div class="oy-st-sik">' + x.c.map(function (c, k) {
      return '<label class="' + (k === x.d ? 'dogru' : '') + '"><input type="radio" name="oyd' + i + '" data-f="d" value="' + k + '"' + (k === x.d ? ' checked' : '') + ' title="Doğru şık" aria-label="' + (k + 1) + '. şık doğru"><input type="text" data-f="c" data-c="' + k + '" maxlength="100" value="' + hx(c) + '" placeholder="' + (k < 2 ? (k + 1) + '. şık' : (k + 1) + '. şık (isteğe bağlı)') + '" aria-label="' + (i + 1) + '. sorunun ' + (k + 1) + '. şıkkı"></label>'; }).join('') + '</div></div>';
    return h + '<button type="button" class="oy-x" data-satirsil="' + i + '" aria-label="' + (i + 1) + '. maddeyi sil" title="Sil">✕</button></li>';
  }
  function duzenHtml() {
    var d = S.duzen, h = '<section class="pkart"><div class="pbas"><h1>' + (d.id ? 'Oyunu düzenle' : 'Yeni oyun') + '</h1><span style="flex:1"></span><button type="button" class="btn" data-geri>Vazgeç</button></div>';
    if (!d.tur) return h + '<p class="note">Önce içeriğin türünü seç. Her tür, altında yazan oyunlarla oynanır.</p><div class="oy-turler">' + Object.keys(TUR).map(function (t) {
      return '<button type="button" class="oy-tur" data-tur="' + t + '"><b>' + TUR[t].ad + '</b><span>' + TUR[t].ne + '</span><q>' + hx(TUR[t].orn) + '</q><small>' + DA_OYUN_TUR[t].map(function (o) { return DA_OYUNLAR[o].ad; }).join(', ') + '</small></button>'; }).join('') + '</div></section>';
    var dersler = {}; S.ogt.subeler.forEach(function (s) { if (s.ders_id) dersler[s.ders_id] = s.ders; });
    h += '<div class="is-form oy-form"><label><span>Oyunun adı</span><input type="text" id="oy-b" maxlength="80" value="' + hx(d.baslik) + '" placeholder="Örnek: Bilgisayarın parçaları"></label>' +
      '<label><span>Ders</span><select id="oy-d"><option value="">Belirtme</option>' + Object.keys(dersler).map(function (k) { return '<option value="' + k + '"' + (k === d.ders_id ? ' selected' : '') + '>' + hx(dersler[k]) + '</option>'; }).join('') + '</select></label></div></section>';
    h += '<section class="pkart"><div class="pbas"><h2>' + TUR[d.tur].ad + '</h2><span style="flex:1"></span>' +
      (d.tur === 'soru' ? '<button type="button" class="btn" data-konudan>Konunun sorularından al</button>' : '') + '<button type="button" class="btn" data-toplu>Toplu yapıştır</button></div><p class="note">' + TUR[d.tur].ne + (d.tur === 'soru' ? ' Doğru şıkkın yanındaki yuvarlağı işaretle; şıkların yeri oyunda karışır.' : d.tur === 'sira' ? ' Oyunda karışık gelir, öğrenci sıraya dizer.' : '') + ' En az 3, en çok 40 madde.</p>';
    if (d.konu) h += konuHtml(d.konu);
    if (d.toplu != null) h += '<div class="oy-toplu"><label><span>Her satıra bir madde yaz ya da Excel’den kopyalayıp yapıştır</span><textarea id="oy-t" rows="6" placeholder="' + hx(topluOrnek(d.tur)) + '">' + hx(d.toplu) + '</textarea></label><div class="ad-duzen"><button type="button" class="btn primary" data-topluekle>Listeye ekle</button><button type="button" class="btn" data-toplukapat>Kapat</button></div></div>';
    if (d.tur === 'grup') h += '<div class="oy-grupad"><b>Gruplar</b>' + d.icerik.gruplar.map(function (g, k) {
      return '<span><input type="text" data-g="' + k + '" maxlength="40" value="' + hx(g) + '" placeholder="' + (k + 1) + '. grup" aria-label="' + (k + 1) + '. grubun adı">' + (d.icerik.gruplar.length > 2 ? '<button type="button" class="oy-x" data-grupsil="' + k + '" aria-label="' + (k + 1) + '. grubu sil">✕</button>' : '') + '</span>'; }).join('') +
      (d.icerik.gruplar.length < 5 ? '<button type="button" class="btn" data-grupekle>Grup ekle</button>' : '') + '</div>';
    h += '<ol class="oy-satirlar">' + d.icerik.maddeler.map(function (x, i) { return satir(d.tur, x, i); }).join('') + '</ol>' +
      '<div class="ad-duzen">' + (d.icerik.maddeler.length < 40 ? '<button type="button" class="btn" data-satirekle>Madde ekle</button>' : '') + '</div></section>' +
      '<section class="pkart oy-kaydet"><div class="ad-duzen"><button type="button" class="btn primary" data-kaydet="ver">Kaydet ve sınıfa ver</button><button type="button" class="btn" data-kaydet="liste">Kaydet</button><button type="button" class="btn" data-dene>Dene</button><span class="note" id="oy-not" role="status"></span></div></section>';
    return h;
  }
  function topluOrnek(t) {
    return t === 'cift' ? 'Klavye = Yazı yazmamızı sağlar\nFare = Oku hareket ettirir' : t === 'grup' ? 'Fare = Donanım\nPaint = Yazılım' : t === 'sira' ? 'Ellerini yıka\nBir dilim ekmek al' : 'Soru | doğru şık | yanlış şık | yanlış şık\nAlgoritma nedir? | Adım adım yol | Bir tuş | Bir renk';
  }
  /* Formdaki yazılanları S.duzen'e alır */
  function oku() {
    var d = S.duzen; if (S.ekran !== 'duzen' || !d || !d.tur) return d;
    var b = document.getElementById('oy-b'); if (!b) return d;
    d.baslik = b.value; d.ders_id = document.getElementById('oy-d').value || null;
    if (d.tur === 'grup') Array.prototype.forEach.call(kok.querySelectorAll('[data-g]'), function (g) { d.icerik.gruplar[Number(g.dataset.g)] = g.value; });
    Array.prototype.forEach.call(kok.querySelectorAll('.oy-st'), function (li) {
      var x = d.icerik.maddeler[Number(li.dataset.i)];
      Array.prototype.forEach.call(li.querySelectorAll('[data-f]'), function (e) {
        var f = e.dataset.f;
        if (f === 'c') x.c[Number(e.dataset.c)] = e.value; else if (f === 'd') { if (e.checked) x.d = Number(e.value); } else x[f] = f === 'g' ? Number(e.value) : e.value;
      });
    });
    var t = document.getElementById('oy-t'); if (t) d.toplu = t.value;
    return d;
  }
  /* Boş satırlar atılır, boş şıklar çıkarılır; kalan kurallar veritabanında (oyun_icerik), "Dene" için burada da bakılır. */
  function temiz(d) {
    function k(s) { return String(s || '').replace(/\s+/g, ' ').trim(); }
    var m = [], hatali = '';
    d.icerik.maddeler.forEach(function (x, i) {
      var no = (i + 1) + '. satır: ';
      if (d.tur === 'cift') { var a = k(x.a), b = k(x.b); if (!a && !b) return; if (!a || !b) hatali = hatali || no + 'kelimeyi ve karşılığını yaz.'; m.push({ a: a, b: b }); }
      else if (d.tur === 'soru') {
        var s = k(x.s), dg = k(x.c[x.d]), c = x.c.map(k).filter(Boolean); if (!s && !c.length) return;
        if (!s) hatali = hatali || no + 'soruyu yaz.'; else if (c.length < 2) hatali = hatali || no + 'en az iki şık yaz.'; else if (!dg) hatali = hatali || no + 'doğru şıkkı işaretle.';
        m.push({ s: s, c: c, d: c.indexOf(dg) });
      }
      else { var t = k(x.m); if (!t) return; m.push(d.tur === 'grup' ? { m: t, g: x.g } : { m: t }); }
    });
    var ic = { maddeler: m };
    if (d.tur === 'grup') { ic.gruplar = d.icerik.gruplar.map(k); if (ic.gruplar.some(function (g) { return !g; })) hatali = hatali || 'Bütün grupların adını yaz.'; }
    if (!hatali && m.length < 3) hatali = 'En az 3 madde yaz.';
    return { icerik: ic, hata: hatali };
  }
  function topluEkle() {
    var d = oku(), satirlar = d.toplu.split(/\r?\n/).filter(function (s) { return s.trim(); }), atla = 0;
    d.icerik.maddeler = d.icerik.maddeler.filter(function (x) { return (x.a || x.b || x.s || x.m || '').trim(); });
    satirlar.forEach(function (s) {
      var p = s.indexOf('\t') >= 0 ? s.split('\t') : d.tur === 'soru' ? s.split('|') : d.tur === 'sira' ? [s.replace(/^\s*\d+[.)]\s*/, '')] : s.split(/\s*=\s*/);
      p = p.map(function (x) { return x.trim(); }).filter(function (x, i) { return x || i < 2; });
      if (d.icerik.maddeler.length >= 40) { atla++; return; }
      if (d.tur === 'sira') { d.icerik.maddeler.push({ m: p.join(' ').slice(0, 120) }); return; }
      if (p.length < 2 || !p[0] || !p[1] || (d.tur === 'soru' && p.length < 3)) { atla++; return; }
      if (d.tur === 'cift') d.icerik.maddeler.push({ a: p[0].slice(0, 80), b: p.slice(1).join(' = ').slice(0, 160) });
      else if (d.tur === 'soru') { var c = p.slice(1, 5).map(function (x) { return x.slice(0, 100); }); while (c.length < 4) c.push(''); d.icerik.maddeler.push({ s: p[0].slice(0, 200), c: c, d: 0 }); }
      else {
        var g = d.icerik.gruplar, ad = p[1].slice(0, 40), n = g.findIndex(function (x) { return x.trim().toLocaleLowerCase('tr-TR') === ad.toLocaleLowerCase('tr-TR'); });
        if (n < 0) { n = g.findIndex(function (x, k) { return !x.trim() && !d.icerik.maddeler.some(function (y) { return y.g === k; }); }); if (n >= 0) g[n] = ad; else if (g.length < 5) { g.push(ad); n = g.length - 1; } }
        if (n < 0) { atla++; return; }
        d.icerik.maddeler.push({ m: p[0].slice(0, 80), g: n });
      }
    });
    d.toplu = null; while (d.icerik.maddeler.length < 3) d.icerik.maddeler.push(bosMadde(d.tur));
    S.hata = atla ? atla + ' satır eklenemedi: biçimi örnekteki gibi olmalı, en çok 40 madde.' : ''; taslakYaz(taslakKopya(d)); ciz(); S.hata = '';
  }
  /* Konunun hazır soruları: konu kontrolü (anlama.json) ve öğretmenin görebildiği konu sınavı soruları (28) */
  function konuHtml(k) {
    if (!k.liste) return '<div class="oy-toplu"><p class="note">Konular yükleniyor…</p></div>';
    return '<div class="oy-toplu"><label><span>Hangi konunun soruları?</span><select id="oy-k"><option value="">Konu seç</option>' + k.liste.map(function (x) { return '<option value="' + x.kod + '"' + (x.kod === k.kod ? ' selected' : '') + '>' + hx(x.ad) + '</option>'; }).join('') + '</select></label>' +
      (k.sorular ? (k.sorular.length ? '<p class="note">Eklemek istediklerini işaretle. <b>Konu sınavı</b> yazanlar öğrencinin konu sınavında da çıkar; sınavı yapılmadan oyuna koyarsan sınav sonucu yanıltır.</p><ul class="oy-ks">' + k.sorular.map(function (q, i) {
        return '<li><label><input type="checkbox" data-ks="' + i + '"' + (q.sinav ? '' : ' checked') + '> <span>' + hx(q.s) + ' <small>' + (q.sinav ? 'Konu sınavı' : 'Konu kontrolü') + '</small></span></label></li>'; }).join('') + '</ul>' : '<p class="note">Bu konuda uygun soru yok.</p>') : '') +
      '<div class="ad-duzen">' + (k.sorular && k.sorular.length ? '<button type="button" class="btn primary" data-ksekle>Seçilenleri ekle</button>' : '') + '<button type="button" class="btn" data-kskapat>Kapat</button></div></div>';
  }
  function konuAc() {
    var d = oku(); d.konu = { kod: '' }; ciz();
    fetch(daKok() + 'anlama.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (a) {
      if (!S.duzen || !S.duzen.konu) return; oku();
      S.duzen.konu.ic = a;
      S.duzen.konu.liste = Object.keys(a).map(function (k) { var ders = k.replace(/-\d+$/, ''); return { kod: k, ders: ders, ad: (dersAd[ders] || ders) + ' · ' + a[k].no + '. ' + a[k].baslik }; }).filter(function (x) { return daDersAcik(S.K, x.ders, true); });
      ciz();
    }).catch(function (e) { S.duzen.konu = null; S.hata = hata(e); ciz(); });
  }
  function konuSec(kod) {
    var k = oku().konu; k.kod = kod; k.sorular = null; if (!kod) return ciz();
    var l = ((k.ic[kod] || {}).parcalar || []).filter(function (p) { return p.d; }).map(function (p) { return { s: p.d.q, c: p.d.c, d: p.d.r }; });
    function bitir(ek) {
      if (!S.duzen || S.duzen.konu !== k || k.kod !== kod) return; oku();
      k.sorular = l.concat(ek).filter(function (q) { return q.s.length <= 200 && q.c.length >= 2 && q.c.length <= 4 && q.c.every(function (c) { return String(c).length <= 100; }); }); ciz();
    }
    rpc('ogt_sinav_onizle', { p_kod: kod }).then(function (r) { bitir((r.sorular || []).map(function (q) { return { s: q.soru, c: q.siklar, d: q.dogru, sinav: true }; })); }, function () { bitir([]); });
  }
  function konuEkle() {
    var d = oku(), k = d.konu; d.icerik.maddeler = d.icerik.maddeler.filter(function (x) { return x.s.trim(); });
    Array.prototype.forEach.call(kok.querySelectorAll('[data-ks]:checked'), function (c) {
      var q = k.sorular[Number(c.dataset.ks)]; if (d.icerik.maddeler.length >= 40 || d.icerik.maddeler.some(function (x) { return x.s === q.s; })) return;
      var s = q.c.map(String); while (s.length < 4) s.push(''); d.icerik.maddeler.push({ s: q.s, c: s, d: q.d });
    });
    d.konu = null; while (d.icerik.maddeler.length < 3) d.icerik.maddeler.push(bosMadde('soru')); taslakYaz(taslakKopya(d)); ciz();
  }
  function taslakKopya(d) { return { id: d.id, baslik: d.baslik, tur: d.tur, ders_id: d.ders_id, icerik: d.icerik }; }
  function taslakSakla() { // değişiklik varsa çıkarken saklanır, listede "Devam et" ile açılır
    var d = S.duzen; if (!d || !d.tur) return;
    oku(); if (JSON.stringify(taslakKopya(d)) !== d.ilk) taslakYaz(taslakKopya(d)); S.duzen = null;
  }
  function kaydet(sonra) {
    var d = oku(), t = temiz(d), not = document.getElementById('oy-not');
    if (d.baslik.trim().length < 2) { not.textContent = 'Oyuna bir ad ver.'; document.getElementById('oy-b').focus(); return; }
    if (t.hata) { not.textContent = t.hata; return; }
    not.textContent = 'Kaydediliyor…';
    rpc('ogt_oyun_kaydet', { p_id: d.id || null, p_baslik: d.baslik, p_tur: d.tur, p_icerik: t.icerik, p_ders: d.ders_id || null }).then(function (id) {
      taslakYaz(null); S.duzen = null; S.sekme = 'benim';
      return ogtGetir().then(function () { S.ekran = 'liste'; if (sonra === 'ver') { S.ver = verYeni(id); S.ekran = 'ver'; } S.bilgi = 'Oyun kaydedildi.'; ciz(); S.bilgi = ''; window.scrollTo(0, 0); });
    }).catch(function (e) { not.textContent = hata(e); });
  }

  /* ---------- sınıfa verme */
  function setBul(id) { return S.ogt.setler.filter(function (x) { return x.id === id; })[0]; }
  function verYeni(id) {
    var x = setBul(id), ac = x.atamalar.filter(function (a) { return a.aktif; });
    return { id: id, subeler: ac.map(function (a) { return a.sube_id; }), oyunlar: ac.length ? ac[0].oyunlar : null, son: ac.length ? ac[0].son_tarih || '' : '', uygun: null };
  }
  function verHazirla() { // hangi oyunların bu içeriğe yettiği içerikten bulunur
    var v = S.ver; if (v.uygun) return;
    v.uygun = [];
    rpc('ogt_oyun_getir', { p_id: v.id }).then(function (d) { v.uygun = daOyunUygun(d.tur, d.icerik); if (!v.oyunlar) v.oyunlar = v.uygun.slice(); if (S.ver === v && S.ekran === 'ver') { verOku(); ciz(); } })
      .catch(function (e) { S.hata = hata(e); ciz(); });
  }
  function verHtml() {
    var v = S.ver, x = setBul(v.id); verHazirla();
    var h = '<section class="pkart"><div class="pbas"><h1>Sınıfa ver: ' + hx(x.baslik) + '</h1><span style="flex:1"></span><button type="button" class="btn" data-geri>Oyunlara dön</button></div>';
    if (!S.ogt.subeler.length) return h + '<p class="pbos">Henüz şuben yok. Şube ayarları sayfasından şube alınca oyunu öğrencilerine verebilirsin.</p></section>';
    var sl = daKurumSuz(S.K, DA.profil, S.ogt.subeler); // yalnız sol menüdeki kurum
    if (!sl.length) return h + '<p class="pbos">' + hx(daKurumBosYazi(S.K)) + '</p></section>';
    h += '<fieldset class="oy-sec-alan"><legend>Hangi şubeler?</legend>' + sl.map(function (s) {
      var a = x.atamalar.filter(function (y) { return y.sube_id === s.id && y.aktif; })[0];
      return '<label><input type="checkbox" data-vs="' + s.id + '"' + (v.subeler.indexOf(s.id) >= 0 ? ' checked' : '') + '> <span><b>' + hx(s.ad) + '</b> <small>' + hx([s.ders, s.kurum, s.ogrenci + ' öğrenci'].filter(Boolean).join(' · ')) + '</small></span>' +
        (a ? ' <button type="button" class="btn" data-geri-al="' + a.id + '">Geri al</button>' : '') + '</label>'; }).join('') + '</fieldset>' +
      '<fieldset class="oy-sec-alan yana"><legend>Öğrenci hangi oyunlarla oynasın?</legend>' + (v.uygun.length ? v.uygun.map(function (o) {
        return '<label><input type="checkbox" data-vo="' + o + '"' + (v.oyunlar.indexOf(o) >= 0 ? ' checked' : '') + '> <span>' + hx(DA_OYUNLAR[o].ad) + '</span></label>'; }).join('') : '<span class="note">Yükleniyor…</span>') + '</fieldset>' +
      '<label class="oy-son"><span>Son gün (isteğe bağlı)</span><input type="date" id="oy-son" value="' + hx(v.son) + '"><small>Bu günden sonra oyun öğrencinin listesinden kalkar.</small></label>' +
      '<div class="ad-duzen"><button type="button" class="btn primary" data-vergonder>Öğrencilere ver</button><span class="note" id="oy-vnot" role="status"></span></div></section>';
    return h;
  }
  function verOku() {
    var v = S.ver, s = document.getElementById('oy-son'); if (!s) return v;
    function isaretli(q, k) { return Array.prototype.map.call(kok.querySelectorAll(q + ':checked'), function (e) { return e.dataset[k]; }); }
    v.subeler = isaretli('[data-vs]', 'vs'); if (kok.querySelector('[data-vo]')) v.oyunlar = isaretli('[data-vo]', 'vo'); v.son = s.value; return v;
  }
  function verGonder() {
    var v = verOku(), not = document.getElementById('oy-vnot');
    if (!v.subeler.length) { not.textContent = 'En az bir şube seç.'; return; }
    if (!v.oyunlar || !v.oyunlar.length) { not.textContent = 'En az bir oyun seç.'; return; }
    not.textContent = 'Veriliyor…';
    rpc('ogt_oyun_ver', { p_set: v.id, p_subeler: v.subeler, p_oyunlar: v.oyunlar, p_son: v.son || null }).then(function (n) {
      return ogtGetir().then(function () { S.sekme = 'benim'; S.ekran = 'liste'; S.ver = null; S.bilgi = 'Oyun ' + n + ' şubeye verildi. Öğrenciler Oyunlar sayfasında görür.'; ciz(); S.bilgi = ''; window.scrollTo(0, 0); });
    }).catch(function (e) { not.textContent = hata(e); });
  }

  /* ---------- sonuçlar */
  function sonucHtml() {
    var r = S.sonuc; if (!r) return '<section class="pkart"><p class="pbos">Sonuçlar yükleniyor…</p></section>';
    var oy = {}; r.ogrenciler.forEach(function (g) { Object.keys(g.oyunlar).forEach(function (o) { oy[o] = 1; }); });
    var sut = Object.keys(DA_OYUNLAR).filter(function (o) { return oy[o]; }), oynayan = r.ogrenciler.filter(function (g) { return g.son; });
    var h = '<section class="pkart"><div class="pbas"><h1>' + hx(r.baslik) + ' · ' + hx(r.sube) + '</h1><span style="flex:1"></span><button type="button" class="btn" data-geri>Oyunlara dön</button></div>' +
      '<p class="note">' + oynayan.length + ' / ' + r.ogrenciler.length + ' öğrenci oynadı. Yüzde, ilk denemede doğru yapılan maddelerdir. Oyun alıştırmadır; not vermek için konu sınavını kullan.</p>';
    if (!oynayan.length) return h + '<p class="pbos">Henüz oynayan yok. Öğrenciler giriş yapınca sol menüdeki <b>Oyunlar</b> sayfasında bulur.</p></section>';
    if (r.zor.length) h += '<div class="oy-zor"><b>En çok zorlanılan maddeler</b><ul>' + r.zor.map(function (z) { var m = daOyunMadde(r.tur, r.icerik, z.i); return m ? '<li>' + hx(m[0]) + ' <strong>' + hx(m[1]) + '</strong> <span class="rozet red">' + z.kisi + ' öğrenci yanıldı</span></li>' : ''; }).join('') + '</ul></div>';
    return h + '<div style="overflow-x:auto"><table class="ptab oy-tab"><thead><tr><th>Öğrenci</th>' + sut.map(function (o) { return '<th>' + hx(DA_OYUNLAR[o].ad) + '</th>'; }).join('') + '<th>Son oynama</th></tr></thead><tbody>' + r.ogrenciler.map(function (g) {
      return '<tr><td><b>' + hx(g.ad) + '</b></td>' + sut.map(function (o) {
        var x = g.oyunlar[o]; if (!x) return '<td class="pbos">—</td>';
        return '<td>' + (o === 'hafiza' ? '<span class="rozet">' + x.hamle + ' hamle</span>' : '<span class="rozet ' + rozetYuzde(x.ilk) + '">%' + x.ilk + '</span>' + (x.eniyi > x.ilk ? ' <small>en iyi %' + x.eniyi + '</small>' : '')) + ' <small>' + x.kez + ' kez</small></td>'; }).join('') +
        '<td>' + (g.son ? tarih(g.son) : '<span class="pbos">Oynamadı</span>') + '</td></tr>'; }).join('') + '</tbody></table></div></section>';
  }

  /* ---------- olaylar */
  function hazirBul(k) { return S.hazir.filter(function (x) { return x.kod === k; })[0]; }
  function dersId(x) { var s = S.ogt.subeler.filter(function (y) { return x.dersler.some(function (d) { return dersAd[d] === y.ders; }); })[0]; return s ? s.ders_id : null; }
  kok.addEventListener('click', function (e) {
    if (S.ekran === 'oyun') return;
    var b = e.target.closest('button'); if (!b || b.disabled) return;
    var v = b.dataset, x, d;
    function bekle(p) { b.disabled = true; p.catch(function (er) { b.disabled = false; S.hata = hata(er); ciz(); }); }
    if (b.hasAttribute('data-geri')) return geri();
    if (v.sekme) { S.sekme = v.sekme; S.hata = ''; return ciz(); }
    if (v.hazir) { S.secili = secHazir(hazirBul(v.hazir)); return ileri('sec'); }
    if (v.oyun) return oyna(v.oyun);
    if (v.atama) {
      x = S.ogr.oyunlar.filter(function (y) { return y.id === v.atama; })[0];
      return bekle(rpc('ogr_oyun_ac', { p_token: S.tok, p_atama: v.atama }).then(function (r) {
        var u = daOyunUygun(r.tur, r.icerik);
        S.secili = { baslik: r.baslik, tur: r.tur, icerik: r.icerik, surum: r.surum, atama: r.id, sonuc: x.sonuc || {}, oyunlar: r.oyunlar.filter(function (o) { return u.indexOf(o) >= 0; }) };
        ileri('sec');
      }));
    }
    if (v.oyna) return bekle(rpc('ogt_oyun_getir', { p_id: v.oyna }).then(function (r) { S.secili = secHazir(r); ileri('sec'); }));
    if (b.hasAttribute('data-yeni')) return duzenAc({ id: null, baslik: '', tur: '', ders_id: null, icerik: { maddeler: [] } });
    if (v.taslak) { if (v.taslak === 'ac') { duzenAc(taslak()); S.duzen.ilk = ''; } else if (confirm('Taslak silinsin mi?')) { taslakYaz(null); ciz(); } return; }
    if (v.duzenle) return bekle(rpc('ogt_oyun_getir', { p_id: v.duzenle }).then(function (r) { duzenAc({ id: r.id, baslik: r.baslik, tur: r.tur, ders_id: r.ders_id, icerik: r.icerik }); }));
    if (v.hkopya) { x = hazirBul(v.hkopya); return duzenAc({ id: null, baslik: x.baslik, tur: x.tur, ders_id: dersId(x), icerik: kopya(x.icerik) }); }
    if (v.hver) {
      x = hazirBul(v.hver);
      d = S.ogt.setler.filter(function (y) { return y.baslik === x.baslik && y.tur === x.tur; })[0]; // daha önce verildiyse ikinci kopya açılmaz
      if (d) { S.ver = verYeni(d.id); return ileri('ver'); }
      return bekle(rpc('ogt_oyun_kaydet', { p_id: null, p_baslik: x.baslik, p_tur: x.tur, p_icerik: x.icerik, p_ders: dersId(x) }).then(function (id) { return ogtGetir().then(function () { S.ver = verYeni(id); ileri('ver'); }); }));
    }
    if (v.ver) { S.ver = verYeni(v.ver); return ileri('ver'); }
    if (v.sil) {
      x = setBul(v.sil); if (!confirm('"' + x.baslik + '" silinsin mi? Öğrencilerin listesinden de kalkar.')) return;
      return bekle(rpc('ogt_oyun_sil', { p_id: v.sil }).then(ogtGetir).then(ciz));
    }
    if (v.sonuc) { S.sonuc = null; ileri('sonuc'); rpc('ogt_oyun_sonuc', { p_atama: v.sonuc }).then(function (r) { S.sonuc = r; if (S.ekran === 'sonuc') ciz(); }, function (er) { S.hata = hata(er); ciz(); }); return; }
    if (v.geriAl) { if (!confirm('Oyun bu şubenin listesinden kalkacak. Sonuçlar silinmez. Devam edilsin mi?')) return; return bekle(rpc('ogt_oyun_geri_al', { p_atama: v.geriAl }).then(ogtGetir).then(function () { S.ver = verYeni(S.ver.id); ciz(); })); }
    if (b.hasAttribute('data-vergonder')) return verGonder();
    if (S.ekran !== 'duzen') return;
    /* hazırlama ekranı */
    if (v.tur) { S.duzen.tur = v.tur; S.duzen.icerik = { maddeler: [0, 1, 2, 3, 4].map(function () { return bosMadde(v.tur); }) }; if (v.tur === 'grup') S.duzen.icerik.gruplar = ['', '']; ciz(); document.getElementById('oy-b').focus(); return; }
    d = oku();
    if (b.hasAttribute('data-satirekle')) { d.icerik.maddeler.push(bosMadde(d.tur)); ciz(); return odak(d.icerik.maddeler.length - 1); }
    if (v.satirsil) { d.icerik.maddeler.splice(Number(v.satirsil), 1); if (!d.icerik.maddeler.length) d.icerik.maddeler.push(bosMadde(d.tur)); taslakYaz(taslakKopya(d)); return ciz(); }
    if (b.hasAttribute('data-grupekle')) { d.icerik.gruplar.push(''); return ciz(); }
    if (v.grupsil) { var gs = Number(v.grupsil); d.icerik.gruplar.splice(gs, 1); d.icerik.maddeler.forEach(function (m) { if (m.g === gs) m.g = 0; else if (m.g > gs) m.g--; }); return ciz(); }
    if (b.hasAttribute('data-toplu')) { d.toplu = d.toplu || ''; d.konu = null; ciz(); document.getElementById('oy-t').focus(); return; }
    if (b.hasAttribute('data-toplukapat')) { d.toplu = null; return ciz(); }
    if (b.hasAttribute('data-topluekle')) return topluEkle();
    if (b.hasAttribute('data-konudan')) { d.toplu = null; return konuAc(); }
    if (b.hasAttribute('data-kskapat')) { d.konu = null; return ciz(); }
    if (b.hasAttribute('data-ksekle')) return konuEkle();
    if (b.hasAttribute('data-dene')) {
      var t = temiz(d), u = t.hata ? [] : daOyunUygun(d.tur, t.icerik);
      if (t.hata) { document.getElementById('oy-not').textContent = t.hata; return; }
      taslakYaz(taslakKopya(d));
      S.secili = { deneme: true, baslik: d.baslik || 'Deneme', tur: d.tur, icerik: t.icerik, oyunlar: u, sonuc: {} };
      return denemeSec(b);
    }
    if (v.kaydet) return kaydet(v.kaydet);
    if (v.dn) { S.secili = S.secili || {}; return oyna(v.dn); }
  });
  function denemeSec(b) { // "Dene": oyun adları düğmenin yanında açılır
    var k = b.parentNode, eski = k.querySelector('.oy-dn'); if (eski) { eski.remove(); return; }
    var s = document.createElement('span'); s.className = 'oy-dn';
    s.innerHTML = S.secili.oyunlar.map(function (o) { return '<button type="button" class="btn" data-dn="' + o + '">' + hx(DA_OYUNLAR[o].ad) + '</button>'; }).join('');
    b.insertAdjacentElement('afterend', s);
  }
  function odak(i) { var x = kok.querySelector('.oy-st[data-i="' + i + '"] input[type=text]'); if (x) x.focus(); }
  kok.addEventListener('keydown', function (e) {
    if (S.ekran !== 'duzen' || e.key !== 'Enter' || !e.target.closest('.oy-st')) return;
    e.preventDefault();
    var i = Number(e.target.closest('.oy-st').dataset.i), alan = Array.prototype.slice.call(e.target.closest('.oy-st').querySelectorAll('input[type=text]')), n = alan.indexOf(e.target);
    if (n < alan.length - 1) return alan[n + 1].focus();
    var d = oku(); if (i === d.icerik.maddeler.length - 1 && i < 39) { d.icerik.maddeler.push(bosMadde(d.tur)); ciz(); }
    odak(i + 1);
  });
  kok.addEventListener('change', function (e) {
    if (S.ekran !== 'duzen') return;
    if (e.target.id === 'oy-k') return konuSec(e.target.value);
    if (e.target.dataset.f === 'd') Array.prototype.forEach.call(e.target.closest('.oy-st-sik').children, function (l) { l.classList.toggle('dogru', l.firstChild.checked); });
    if (e.target.dataset.g != null) Array.prototype.forEach.call(kok.querySelectorAll('[data-f="g"]'), function (s) { s.options[Number(e.target.dataset.g)].textContent = e.target.value || (Number(e.target.dataset.g) + 1) + '. grup'; });
    taslakYaz(taslakKopya(oku()));
  });
  window.addEventListener('pagehide', function () { if (S.ekran === 'duzen' && S.duzen) { var d = S.duzen; taslakSakla(); S.duzen = d; } });
}
