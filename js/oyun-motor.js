/* Ders Atölyesi · Oyun motoru (docs/MIMARI.md 6.27)
   Aynı içeriği farklı oyunlarla oynatır. Veritabanını ve sayfayı bilmez; js/oyun.js çağırır:
     daOyunOyna(kok, {baslik, tur, icerik, oyun, kaydet, baska, cik})
   İçerik türleri (SQL 38 oyun_icerik ile aynı biçim):
     cift {maddeler:[{a, b}]}   soru {maddeler:[{s, c:[şıklar], d:doğru}]}
     grup {gruplar:[ad], maddeler:[{m, g}]}   sira {maddeler:[{m}]}
   Ölçü: bir madde ilk denemede doğruysa "doğru" sayılır; yanlış yapılan maddelerin sırası sonuçla verilir.
   Yeni oyun: DA_OYUNLAR'a ad, DA_OYUN_TUR'a uygun türler, KUR'a kurucu eklenir (SQL'de oyun_uygun da değişir).
   Çizim ve sesler bizimdir (SVG/CSS, WebAudio); dış servis ve kütüphane yok. */
(function () {
  window.DA_OYUNLAR = {
    eslestir: { ad: 'Eşleştir', kisa: 'Kelimeyi karşılığıyla birleştir.', ik: 'M3 6h7v5H3zM14 13h7v5h-7zM10 8.5h2.5a2 2 0 0 1 2 2V13' },
    yaris: { ad: 'Soru yarışı', kisa: 'Soruyu oku, doğru renge dokun.', ik: 'M4 5h16v6H4zM4 14h7v5H4zM13 14h7v5h-7z' },
    balon: { ad: 'Balon patlat', kisa: 'Doğru cevabı taşıyan balonu patlat.', ik: 'M12 3a6 6.5 0 0 1 6 6.5c0 3.6-3 6.5-6 6.5s-6-2.9-6-6.5A6 6.5 0 0 1 12 3zM12 16l-1.2 1.8h2.4zM12 18c0 1.5-1.5 1.5-1.5 3' },
    hafiza: { ad: 'Hafıza kartları', kisa: 'Kartları çevir, eşlerini aklında tut.', ik: 'M4 4h7v9H4zM13 11h7v9h-7zM15.5 14.5l2 2M17.5 14.5l-2 2' },
    kelime: { ad: 'Kelimeyi bul', kisa: 'İpucuna bak, harfleri tahmin et.', ik: 'M3 8h5v8H3zM9.5 8h5v8h-5zM16 8h5v8h-5zM4.5 13.5l1-3 1 3M12 10.5v3' },
    kutu: { ad: 'Kutuyu aç', kisa: 'Bir kutu seç, içinden çıkan soruyu bil.', ik: 'M4 9l8-4 8 4v8l-8 4-8-4zM4 9l8 4 8-4M12 13v8' },
    grup: { ad: 'Gruplara ayır', kisa: 'Her maddeyi doğru gruba koy.', ik: 'M3 13h8v7H3zM13 13h8v7h-8zM5 4h4v4H5zM15 4h4v4h-4zM7 8v5M17 8v5' },
    sira: { ad: 'Sıraya diz', kisa: 'Adımları doğru sırayla seç.', ik: 'M9 6h11M9 12h11M9 18h11M4 5v3M3.5 11.5h1.5l-1.5 2.5h1.5M3.5 17h1.5v3H3.5' }
  };
  window.DA_OYUN_TUR = {
    cift: ['eslestir', 'yaris', 'balon', 'hafiza', 'kelime', 'kutu'],
    soru: ['yaris', 'balon', 'kutu'],
    grup: ['grup', 'yaris', 'balon', 'kutu'],
    sira: ['sira', 'yaris']
  };
  var RENK = [['k-kirmizi', '▲'], ['k-mavi', '◆'], ['k-sari', '●'], ['k-yesil', '■']];
  var EN_COK = 20; // bir oyunda en çok madde

  function hx(s) { return daHx(s); }
  function rast(n) { return Math.floor(Math.random() * n); }
  function karistir(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = rast(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function sirali(a) { return a.map(function (x, i) { return { i: i, x: x }; }); }
  function sakin() { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } }
  function boy(t) { t = String(t || '').length; return t > 70 ? ' uzun' : t > 28 ? ' orta' : ''; }

  /* ------------------------------------------------ içerikten soru üretme */
  function sorular(set) {
    var m = set.icerik.maddeler, l = [];
    if (set.tur === 'soru') l = m.map(function (x, i) { return { i: i, s: x.s, dogru: x.c[x.d], c: karistir(x.c) }; });
    else if (set.tur === 'cift') l = m.map(function (x, i) {
      var d = karistir(m.filter(function (y) { return y !== x; }).map(function (y) { return y.a; })).slice(0, 3);
      return { i: i, ust: 'Hangisi?', s: x.b, dogru: x.a, c: karistir(d.concat(x.a)) };
    });
    else if (set.tur === 'grup') l = m.map(function (x, i) {
      var g = set.icerik.gruplar, d = karistir(g.filter(function (y, k) { return k !== x.g; })).slice(0, 3);
      var hepsi = d.concat(g[x.g]);
      return { i: i, ust: 'Hangi gruba girer?', s: x.m, dogru: g[x.g], c: g.filter(function (y) { return hepsi.indexOf(y) >= 0; }) };
    });
    else if (set.tur === 'sira') {
      var ad = m.map(function (x) { return x.m; });
      if (ad.every(function (x, i) { return ad.indexOf(x) === i; })) l = m.slice(0, -1).map(function (x, i) {
        var d = karistir(ad.filter(function (y, k) { return k !== i && k !== i + 1; })).slice(0, 3);
        return { i: i + 1, ust: 'Bu adımdan hemen sonra ne gelir?', s: x.m, dogru: ad[i + 1], c: karistir(d.concat(ad[i + 1])) };
      });
    }
    return l;
  }
  function balonluk(set) { return sorular(set).filter(function (q) { return q.c.every(function (c) { return c.length <= 40; }); }); }
  function hafizalik(set) { return sirali(set.icerik.maddeler).filter(function (z) { return z.x.b.length <= 60 && z.x.a.length <= 60; }); }
  var ALFABE = 'ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ'.split('');
  function buyuk(s) { return String(s).toLocaleUpperCase('tr-TR').replace(/Â/g, 'A').replace(/Î/g, 'İ').replace(/Û/g, 'U'); }
  function kelimelik(set) { return sirali(set.icerik.maddeler).filter(function (z) { return /^[A-ZÇĞİÖŞÜ]+( [A-ZÇĞİÖŞÜ]+)*$/.test(buyuk(z.x.a)) && z.x.a.length >= 2 && z.x.a.length <= 18; }); }

  /* İçerik bu oyuna yeter mi (ör. "Kelimeyi bul" için en az 3 tek kelimelik madde) */
  window.daOyunUygun = function (tur, icerik) {
    var set = { tur: tur, icerik: icerik || {} };
    if (!set.icerik.maddeler || set.icerik.maddeler.length < 3) return [];
    return (DA_OYUN_TUR[tur] || []).filter(function (o) {
      if (o === 'yaris' || o === 'kutu') return sorular(set).length >= 2;
      if (o === 'balon') return balonluk(set).length >= 3;
      if (o === 'hafiza') return hafizalik(set).length >= 3;
      if (o === 'kelime') return kelimelik(set).length >= 3;
      return true;
    });
  };
  /* Maddenin doğrusu, yanlışlar listesi ve öğretmen raporu için: [soru, doğru cevap] */
  window.daOyunMadde = function (tur, icerik, i) {
    var x = icerik.maddeler[i]; if (!x) return null;
    if (tur === 'cift') return [x.b, x.a];
    if (tur === 'soru') return [x.s, x.c[x.d]];
    if (tur === 'grup') return [x.m, icerik.gruplar[x.g]];
    return [(i + 1) + '. adım', x.m];
  };
  window.daOyunIkon = function (o) { return '<svg class="oy-ik" viewBox="0 0 24 24" aria-hidden="true"><path d="' + ((DA_OYUNLAR[o] || {}).ik || '') + '"/></svg>'; };

  /* ------------------------------------------------ ses (kendi ürettiğimiz kısa tonlar) */
  var SC = null;
  function sesAcik() { try { return localStorage.getItem('da_oyun_ses') !== '0'; } catch (e) { return true; } }
  function ton(f, bas, sure, tip, guc) {
    var o = SC.createOscillator(), g = SC.createGain(), t = SC.currentTime + bas;
    o.type = tip || 'sine'; o.frequency.setValueAtTime(f, t);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(guc || 0.16, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + sure);
    o.connect(g); g.connect(SC.destination); o.start(t); o.stop(t + sure + 0.03);
  }
  function ses(ne) {
    if (!sesAcik()) return;
    try {
      SC = SC || new (window.AudioContext || window.webkitAudioContext)();
      if (SC.state === 'suspended') SC.resume();
      if (ne === 'dogru') { ton(587, 0, 0.14, 'triangle'); ton(880, 0.1, 0.22, 'triangle'); }
      else if (ne === 'yanlis') { ton(196, 0, 0.16, 'square', 0.06); ton(156, 0.13, 0.22, 'square', 0.06); }
      else if (ne === 'cevir') ton(420, 0, 0.07, 'triangle', 0.09);
      else if (ne === 'patla') { ton(700, 0, 0.05, 'square', 0.08); ton(240, 0.04, 0.09, 'triangle', 0.14); }
      else if (ne === 'bitti') [523, 659, 784, 1047].forEach(function (f, i) { ton(f, i * 0.12, 0.26, 'triangle'); });
    } catch (e) {}
  }
  function oku(metin) {
    try {
      speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(metin); u.lang = 'tr-TR'; u.rate = 0.92; speechSynthesis.speak(u);
    } catch (e) {}
  }

  /* ------------------------------------------------ sürükle bırak (dokunarak seçme her zaman da çalışır)
     Telefonda (dar ekran) sürükleme kapalıdır, sayfa kaydırılabilsin diye; seç ve dokun yolu kullanılır. */
  function surukle(O, alan, kaynak, hedef, birak) {
    var s = null;
    function bitir() {
      if (!s) return;
      if (s.kopya) s.kopya.remove();
      s.el.classList.remove('suruklenen');
      Array.prototype.forEach.call(alan.querySelectorAll('.uzerinde'), function (x) { x.classList.remove('uzerinde'); });
      s = null;
    }
    function altta(e) { var x = document.elementFromPoint(e.clientX, e.clientY); x = x && x.closest(hedef); return x && alan.contains(x) && x !== s.el ? x : null; }
    alan.addEventListener('pointerdown', function (e) {
      var el = e.target.closest(kaynak);
      if (!el || el.disabled || e.button > 0) return;
      if (e.pointerType === 'touch' && window.innerWidth < 900) return;
      s = { el: el, id: e.pointerId, x: e.clientX, y: e.clientY, kopya: null };
    });
    function hareket(e) {
      if (!s || e.pointerId !== s.id) return;
      if (!s.kopya) {
        if (Math.abs(e.clientX - s.x) + Math.abs(e.clientY - s.y) < 9) return;
        var r = s.el.getBoundingClientRect();
        s.kopya = s.el.cloneNode(true); s.kopya.classList.add('oy-kopya'); s.kopya.removeAttribute('data-k');
        s.kopya.style.width = r.width + 'px'; s.dx = s.x - r.left; s.dy = s.y - r.top;
        alan.appendChild(s.kopya); s.el.classList.add('suruklenen');
      }
      s.kopya.style.left = (e.clientX - s.dx) + 'px'; s.kopya.style.top = (e.clientY - s.dy) + 'px';
      var h = altta(e);
      Array.prototype.forEach.call(alan.querySelectorAll('.uzerinde'), function (x) { if (x !== h) x.classList.remove('uzerinde'); });
      if (h) h.classList.add('uzerinde');
    }
    function birakildi(e) {
      if (!s || e.pointerId !== s.id) return;
      var h = s.kopya ? altta(e) : null, el = s.el, sur = !!s.kopya;
      bitir();
      if (sur) { O.surukledi = Date.now(); if (h) birak(el, h); }
    }
    window.addEventListener('pointermove', hareket); window.addEventListener('pointerup', birakildi); window.addEventListener('pointercancel', bitir);
    O.kapat.push(function () { bitir(); window.removeEventListener('pointermove', hareket); window.removeEventListener('pointerup', birakildi); window.removeEventListener('pointercancel', bitir); });
  }

  /* ------------------------------------------------ OYUN KABUĞU */
  window.daOyunOyna = function (kok, A) {
    var set = { tur: A.tur, icerik: A.icerik };
    var O = { kapat: [], zamanlar: [], hatali: {}, biten: 0, toplam: 0, hamle: null, bas: Date.now(), bitti: false, surukledi: 0 };
    var alan;

    function sonra(f, ms) { var t = setTimeout(function () { if (!O.olu) f(); }, ms); O.zamanlar.push(t); }
    function temizle() {
      O.olu = true; O.zamanlar.forEach(clearTimeout); clearInterval(O.saat);
      O.kapat.forEach(function (f) { f(); }); O.kapat = []; kok.classList.remove('oy-dolu');
      try { speechSynthesis.cancel(); } catch (e) {}
    }
    function gecen() { return Math.round((Date.now() - O.bas) / 1000); }
    function sureYaz(s) { return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
    // Tarayıcı tam ekrana izin vermezse (iPhone, gömülü sayfa) oyun pencerenin tamamını kaplar.
    function dolu(ac) { kok.classList[ac ? 'add' : 'remove']('oy-dolu'); var d = bolum.querySelector('[data-kabuk=tam]'); if (d) d.textContent = ac ? 'Küçült' : 'Tam ekran'; }
    function tamMi() { return document.fullscreenElement || document.webkitFullscreenElement; }

    kok.innerHTML = '<section class="oy-oyun oyun-' + hx(A.oyun) + '" aria-label="' + hx(DA_OYUNLAR[A.oyun].ad) + '">' +
      '<div class="oy-ust"><button type="button" class="btn" data-kabuk="cik">Çık</button>' +
      '<div class="oy-ad"><b>' + hx(A.baslik) + '</b> <small>' + hx(DA_OYUNLAR[A.oyun].ad) + '</small></div>' +
      '<span class="oy-say" data-say aria-live="polite"></span><span class="oy-say" data-saat>0:00</span>' +
      '<button type="button" class="btn" data-kabuk="ses" aria-pressed="' + sesAcik() + '">' + (sesAcik() ? 'Ses açık' : 'Ses kapalı') + '</button>' +
      '<button type="button" class="btn oy-tam" data-kabuk="tam">Tam ekran</button>' +
      '</div><div class="oy-yol"><i data-yol></i></div><div class="oy-alan" data-alan></div></section>';
    var bolum = kok.querySelector('.oy-oyun');
    alan = kok.querySelector('[data-alan]');
    function yazSay() {
      kok.querySelector('[data-say]').textContent = O.biten + ' / ' + O.toplam;
      kok.querySelector('[data-yol]').style.width = (O.toplam ? 100 * O.biten / O.toplam : 0) + '%';
    }
    O.saat = setInterval(function () { var s = kok.querySelector('[data-saat]'); if (s && !O.bitti) s.textContent = sureYaz(gecen()); }, 500);

    /* Oyunların kullandığı ortak işlemler */
    var K = {
      O: O, alan: alan, sonra: sonra, ses: ses,
      kur: function (n) { O.toplam = n; yazSay(); },
      ilerle: function () { O.biten++; yazSay(); },
      dogru: function () { ses('dogru'); K.ilerle(); },
      yanlis: function (i) { O.hatali[i] = true; ses('yanlis'); },
      bitir: bitir
    };

    function bitir() {
      if (O.bitti) return;
      O.bitti = true; O.sure = gecen(); clearInterval(O.saat);
      var y = Object.keys(O.hatali).map(Number).sort(function (a, b) { return a - b; });
      O.sonuc = { oyun: A.oyun, dogru: Math.max(0, O.toplam - y.length), toplam: O.toplam, sure: O.sure, yanlis: y, hamle: O.hamle };
      ses('bitti'); sonucCiz(); kaydet();
    }
    function kaydet() {
      var not = kok.querySelector('[data-kayit]'); if (!A.kaydet || !not) return;
      not.textContent = 'Sonucun kaydediliyor…';
      A.kaydet(O.sonuc).then(function (r) {
        if (O.olu) return;
        not.textContent = r && r.kaydedildi === false ? 'Bugünlük kayıt sınırına ulaştın; bu sonuç yazılmadı.'
          : (r && r.rekor ? 'Kendi rekorunu kırdın! ' : '') + 'Sonucun kaydedildi, öğretmenin görebilir.';
      }, function (e) {
        if (O.olu) return;
        not.innerHTML = 'Sonucun kaydedilemedi: ' + hx((e && e.message) || 'bağlantı yok') + ' <button type="button" class="btn" data-kabuk="kaydet">Yeniden dene</button>';
      });
    }
    function sonucCiz() {
      var s = O.sonuc, yuz = Math.round(100 * s.dogru / s.toplam), haf = A.oyun === 'hafiza';
      var yildiz = haf ? (s.hamle <= s.toplam * 2 ? 3 : s.hamle <= s.toplam * 3 ? 2 : 1) : yuz >= 90 ? 3 : yuz >= 60 ? 2 : 1;
      var mesaj = yildiz === 3 ? 'Harika oynadın!' : yildiz === 2 ? 'Güzel gidiyor!' : 'Bir tur daha, bu kez daha iyi olacak.';
      alan.innerHTML = '<div class="oy-sonuc">' + (yildiz === 3 && !sakin() ? '<div class="oy-kutla" aria-hidden="true">' + new Array(25).join('<i></i>') + '</div>' : '') +
        '<div class="oy-yildizlar" role="img" aria-label="3 yıldızdan ' + yildiz + '">' + [1, 2, 3].map(function (n) {
          return '<svg viewBox="0 0 24 24" class="' + (n <= yildiz ? 'dolu' : '') + '"><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4L2.8 9.5l6.4-.8z"/></svg>'; }).join('') + '</div>' +
        '<h2>' + mesaj + '</h2><p class="oy-buyuk">' + (haf ? s.toplam + ' eş, ' + s.hamle + ' hamle' : s.toplam + ' maddenin ' + s.dogru + ' tanesini ilk denemede bildin') + ' · ' + sureYaz(s.sure) + '</p>' +
        (A.kaydet ? '<p class="note" data-kayit role="status"></p>' : '') +
        (s.yanlis.length ? '<div class="oy-tekrar"><b>Bunlara bir daha bak</b><ul>' + s.yanlis.map(function (i) {
          var m = daOyunMadde(set.tur, set.icerik, i); return m ? '<li>' + hx(m[0]) + ' <strong>' + hx(m[1]) + '</strong></li>' : ''; }).join('') + '</ul></div>' : '') +
        '<div class="oy-dugmeler"><button type="button" class="btn primary" data-kabuk="yeniden">Yeniden oyna</button>' +
        (A.baska ? '<button type="button" class="btn" data-kabuk="baska">Başka oyunla oyna</button>' : '') +
        '<button type="button" class="btn" data-kabuk="cik">Oyunlara dön</button></div></div>';
      var b = alan.querySelector('[data-kabuk="yeniden"]'); if (b) b.focus();
    }
    bolum.addEventListener('click', function (e) {
      var b = e.target.closest('[data-kabuk]'); if (!b) return;
      var k = b.dataset.kabuk;
      if (k === 'ses') {
        var ac = !sesAcik(); try { localStorage.setItem('da_oyun_ses', ac ? '1' : '0'); } catch (er) {}
        b.textContent = ac ? 'Ses açık' : 'Ses kapalı'; b.setAttribute('aria-pressed', ac); if (ac) ses('dogru');
      } else if (k === 'tam') {
        if (tamMi()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
        else if (kok.classList.contains('oy-dolu')) dolu(false);
        else {
          var r = kok.requestFullscreen || kok.webkitRequestFullscreen, p = r && r.call(kok);
          if (!r) dolu(true);
          else { if (p && p.catch) p.catch(function () {}); sonra(function () { if (!tamMi()) dolu(true); }, 900); }
        }
      } else if (k === 'kaydet') kaydet();
      else if (k === 'yeniden') { var gen = kok.classList.contains('oy-dolu'); temizle(); daOyunOyna(kok, A); if (gen) { kok.classList.add('oy-dolu'); kok.querySelector('[data-kabuk=tam]').textContent = 'Küçült'; } }
      else {
        temizle(); if (tamMi()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
        if (k === 'baska') A.baska(); else A.cik(O.bitti);
      }
    });
    KUR[A.oyun](K, set);
    return { kapat: temizle };
  };

  /* ------------------------------------------------ ortak soru kartı (Soru yarışı ve Kutuyu aç) */
  function soruKarti(K, kap, q, bitince) {
    var secildi = false;
    kap.innerHTML = '<div class="oy-soru">' + (q.ust ? '<small>' + hx(q.ust) + '</small>' : '') + '<p class="' + boy(q.s) + '">' + hx(q.s) + '</p>' +
      ('speechSynthesis' in window ? '<button type="button" class="oy-dinle" data-dinle aria-label="Soruyu sesli oku" title="Soruyu sesli oku"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h4L13 5v14l-5-4.5H4zM16.5 9a4 4 0 0 1 0 6M18.8 6.5a7.5 7.5 0 0 1 0 11"/></svg></button>' : '') + '</div>' +
      '<div class="oy-siklar">' + q.c.map(function (c, j) {
        return '<button type="button" class="oy-sik ' + RENK[j][0] + '" data-sik="' + j + '"><span aria-hidden="true">' + RENK[j][1] + '</span><b class="' + boy(c) + '">' + hx(c) + '</b></button>'; }).join('') +
      '</div><div class="oy-geri" data-geri role="status"></div>';
    function sec(j) {
      if (secildi || q.c[j] == null) return;
      secildi = true;
      var ok = q.c[j] === q.dogru;
      Array.prototype.forEach.call(kap.querySelectorAll('.oy-sik'), function (b, k) { b.disabled = true; b.classList.add(q.c[k] === q.dogru ? 'dogru' : k === j ? 'yanlis' : 'soluk'); });
      if (ok) K.ses('dogru'); else K.yanlis(q.i);
      var g = kap.querySelector('[data-geri]');
      if (ok) { g.className = 'oy-geri ok'; g.textContent = 'Doğru!'; K.sonra(function () { kap.onclick = null; bitince(true); }, 900); }
      else {
        g.className = 'oy-geri no'; g.innerHTML = 'Doğrusu: <b>' + hx(q.dogru) + '</b> <button type="button" class="btn primary" data-devam>Devam</button>';
        g.querySelector('[data-devam]').focus({ preventScroll: true });
      }
      return ok;
    }
    kap.onclick = function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-dinle')) oku((q.ust ? q.ust + ' ' : '') + q.s);
      else if (b.dataset.sik != null) sec(Number(b.dataset.sik));
      else if (b.hasAttribute('data-devam')) { kap.onclick = null; bitince(false); }
    };
    return sec;
  }
  function tusla(K, f) { function t(e) { if (!e.ctrlKey && !e.metaKey && !e.altKey) f(e); } document.addEventListener('keydown', t); K.O.kapat.push(function () { document.removeEventListener('keydown', t); }); }

  /* ------------------------------------------------ OYUNLAR */
  var KUR = {
    yaris: function (K, set) {
      var l = karistir(sorular(set)).slice(0, EN_COK), n = 0, sec;
      K.kur(l.length);
      tusla(K, function (e) { if (/^[1-4]$/.test(e.key) && sec) sec(Number(e.key) - 1); });
      (function siradaki() {
        if (n >= l.length) { sec = null; return K.bitir(); }
        sec = soruKarti(K, K.alan, l[n], function () { n++; K.ilerle(); siradaki(); });
      })();
    },

    kutu: function (K, set) {
      var l = karistir(sorular(set)).slice(0, EN_COK), kalan = l.length;
      K.kur(l.length);
      K.alan.innerHTML = '<p class="oy-yonerge">Bir kutu seç.</p><div class="oy-kutular" style="--s:' + (l.length < 5 ? l.length : l.length < 7 ? 3 : l.length < 9 ? 4 : 5) + '">' + l.map(function (q, n) {
        return '<button type="button" class="oy-kutu r' + (n % 5) + '" data-kutu="' + n + '"><span>' + (n + 1) + '</span></button>'; }).join('') + '</div>' +
        '<div class="oy-pencere" data-pencere role="dialog" aria-label="Kutunun sorusu" hidden><div class="oy-pencere-ic"></div></div>';
      var p = K.alan.querySelector('[data-pencere]'), sec = null;
      tusla(K, function (e) { if (/^[1-4]$/.test(e.key) && sec) sec(Number(e.key) - 1); });
      K.alan.querySelector('.oy-kutular').addEventListener('click', function (e) {
        var b = e.target.closest('[data-kutu]'); if (!b || b.disabled) return;
        b.disabled = true; K.ses('cevir'); p.hidden = false;
        sec = soruKarti(K, p.firstChild, l[Number(b.dataset.kutu)], function (ok) {
          sec = null; p.hidden = true; kalan--; b.classList.add(ok ? 'dogru' : 'yanlis'); b.firstChild.textContent = ok ? '✓' : '✗';
          K.ilerle();
          if (!kalan) K.sonra(K.bitir, 700);
        });
      });
    },

    balon: function (K, set) {
      var l = karistir(balonluk(set)).slice(0, EN_COK), n = 0, raf = 0, B = [], q, gok, dur = sakin(), kilit = false;
      K.kur(l.length);
      K.alan.innerHTML = '<div class="oy-soru kisa" data-soru></div><div class="oy-gok" data-gok></div>';
      gok = K.alan.querySelector('[data-gok]');
      K.O.kapat.push(function () { cancelAnimationFrame(raf); });
      function sor() {
        if (n >= l.length) return K.bitir();
        q = l[n]; kilit = false;
        K.alan.querySelector('[data-soru]').innerHTML = (q.ust ? '<small>' + hx(q.ust) + '</small>' : '') + '<p class="' + boy(q.s) + '">' + hx(q.s) + '</p>';
        var H = gok.clientHeight || 400, serit = gok.clientWidth < 620 ? 2 : q.c.length, sira = Math.ceil(q.c.length / serit);
        gok.innerHTML = q.c.map(function (c, j) {
          return '<button type="button" class="oy-balon ' + RENK[j][0] + '" data-b="' + j + '" style="left:' + ((j % serit) + 0.5) * 100 / serit + '%"><span class="' + (c.length > 18 ? 'orta' : '') + '">' + hx(c) + '</span></button>'; }).join('');
        B = Array.prototype.map.call(gok.children, function (el, j) {
          var bh = el.offsetHeight || 130, aralik = (H + bh) / sira;
          return { el: el, h: bh, y: dur ? 20 + Math.floor(j / serit) * (bh + 10) : H * 0.55 - Math.floor(j / serit) * aralik + (j % 2 ? 50 : 0) + rast(30), v: 34 + rast(14), f: rast(628) / 100 };
        });
        yerlestir(0);
      }
      function yerlestir(t) { B.forEach(function (b) { b.el.style.transform = 'translate(-50%,' + b.y.toFixed(1) + 'px) rotate(' + (dur ? 0 : (Math.sin(t / 700 + b.f) * 3).toFixed(2)) + 'deg)'; }); }
      var son = 0;
      function adim(t) {
        if (K.O.olu || K.O.bitti) return;
        var dt = Math.min(0.05, son ? (t - son) / 1000 : 0), H = gok.clientHeight || 400; son = t;
        if (!kilit) { B.forEach(function (b) { b.y -= b.v * dt; if (b.y < -b.h) b.y = H + 6; }); yerlestir(t); }
        raf = requestAnimationFrame(adim);
      }
      function vur(el) {
        if (kilit || !el || el.classList.contains('patladi')) return;
        el.classList.add('patladi'); el.disabled = true;
        if (q.c[Number(el.dataset.b)] === q.dogru) {
          kilit = true; K.ses('patla'); el.classList.add('dogru');
          K.sonra(function () { n++; K.dogru(); sor(); }, 520);
        } else K.yanlis(q.i);
      }
      gok.addEventListener('pointerdown', function (e) { var b = e.target.closest('.oy-balon'); if (b) { e.preventDefault(); vur(b); } });
      gok.addEventListener('click', function (e) { if (e.detail === 0) vur(e.target.closest('.oy-balon')); }); // klavye
      sor(); if (!dur) raf = requestAnimationFrame(adim);
    },

    eslestir: function (K, set) {
      var hepsi = karistir(sirali(set.icerik.maddeler)).slice(0, EN_COK), tur = [], secili = null;
      K.kur(hepsi.length);
      function turKur() {
        if (!hepsi.length) return K.bitir();
        tur = hepsi.splice(0, Math.ceil(hepsi.length / Math.ceil(hepsi.length / 5))); // en çok 5'er, turlar dengeli
        secili = null;
        function sutun(t, l) { return '<div class="oy-sutun">' + l.map(function (z) { return '<button type="button" class="oy-tas t-' + t + boy(z.x[t]) + '" data-k="' + z.i + '" data-t="' + t + '">' + hx(z.x[t]) + '</button>'; }).join('') + '</div>'; }
        var sag = karistir(tur); if (tur.length > 1 && sag.every(function (z, i) { return z === tur[i]; })) sag.push(sag.shift());
        K.alan.innerHTML = '<p class="oy-yonerge">Bir kelimeye, sonra karşılığına dokun.</p><div class="oy-esles">' + sutun('a', tur) + sutun('b', sag) + '</div>';
      }
      function birlestir(x, y) {
        if (!x || !y || x.disabled || y.disabled || x.dataset.t === y.dataset.t) return;
        birak();
        if (x.dataset.k === y.dataset.k) {
          [x, y].forEach(function (b) { b.disabled = true; b.classList.add('dogru'); });
          tur = tur.filter(function (z) { return z.i !== Number(x.dataset.k); }); K.dogru();
          if (!tur.length) K.sonra(turKur, 650);
        } else {
          K.yanlis(Number((x.dataset.t === 'a' ? x : y).dataset.k)); salla(K, [x, y]);
        }
      }
      function birak() { if (secili) { secili.classList.remove('secili'); secili.setAttribute('aria-pressed', 'false'); } secili = null; }
      K.alan.addEventListener('click', function (e) {
        var b = e.target.closest('.oy-tas'); if (!b || b.disabled || Date.now() - K.O.surukledi < 80) return;
        if (secili && secili !== b && secili.dataset.t !== b.dataset.t) return birlestir(secili, b);
        var ayni = secili === b; birak();
        if (!ayni) { secili = b; b.classList.add('secili'); b.setAttribute('aria-pressed', 'true'); K.ses('cevir'); }
      });
      surukle(K.O, K.alan, '.oy-tas', '.oy-tas', birlestir);
      turKur();
    },

    hafiza: function (K, set) {
      var l = karistir(hafizalik(set)).slice(0, 8), acik = [], bekle = false, kalan = l.length;
      K.O.hamle = 0; K.kur(l.length);
      var kart = karistir([].concat.apply([], l.map(function (z) { return [{ i: z.i, t: z.x.a }, { i: z.i, t: z.x.b }]; })));
      K.alan.innerHTML = '<p class="oy-yonerge">İki kart çevir. Kelime ile karşılığını bul. <b data-hamle>0 hamle</b></p><div class="oy-kartlar k' + kart.length + '">' + kart.map(function (c, n) {
        return '<button type="button" class="oy-kart" data-n="' + n + '" aria-label="Kapalı kart ' + (n + 1) + '"><span class="on"><img src="' + daKok() + 'assets/logo/ders-atolyesi-simge-acik.svg" alt=""></span><span class="arka' + boy(c.t) + '">' + hx(c.t) + '</span></button>'; }).join('') + '</div>';
      function kapat(b, n) { b.classList.remove('acik'); b.setAttribute('aria-label', 'Kapalı kart ' + (n + 1)); }
      K.alan.querySelector('.oy-kartlar').addEventListener('click', function (e) {
        var b = e.target.closest('.oy-kart'); if (!b || bekle || b.classList.contains('acik')) return;
        var n = Number(b.dataset.n); b.classList.add('acik'); b.setAttribute('aria-label', kart[n].t); K.ses('cevir'); acik.push({ b: b, n: n });
        if (acik.length < 2) return;
        K.O.hamle++; K.alan.querySelector('[data-hamle]').textContent = K.O.hamle + ' hamle';
        var x = acik[0], y = acik[1]; acik = [];
        if (kart[x.n].i === kart[y.n].i) {
          x.b.classList.add('dogru'); y.b.classList.add('dogru'); kalan--; K.dogru();
          if (!kalan) K.sonra(K.bitir, 900);
        } else { bekle = true; K.sonra(function () { kapat(x.b, x.n); kapat(y.b, y.n); bekle = false; }, 1300); }
      });
    },

    grup: function (K, set) {
      var g = set.icerik.gruplar, l = karistir(sirali(set.icerik.maddeler)).slice(0, EN_COK), secili = null;
      K.kur(l.length);
      K.alan.innerHTML = '<p class="oy-yonerge">Maddeyi seç, sonra ait olduğu gruba dokun.</p><div class="oy-havuz">' + l.map(function (z) {
        return '<button type="button" class="oy-tas" data-k="' + z.i + '">' + hx(z.x.m) + '</button>'; }).join('') + '</div>' +
        '<div class="oy-gruplar g' + g.length + '">' + g.map(function (ad, n) {
          return '<div class="oy-grup r' + n + '" data-g="' + n + '" role="button" tabindex="0" aria-label="' + hx(ad) + ' grubuna koy"><b>' + hx(ad) + '</b><div></div></div>'; }).join('') + '</div>';
      function sec(b) { if (secili) secili.classList.remove('secili'); secili = b || null; if (b) b.classList.add('secili'); }
      function koy(b, h) {
        if (!b || b.disabled || !h) return;
        var i = Number(b.dataset.k);
        if (set.icerik.maddeler[i].g === Number(h.dataset.g)) {
          var s = document.createElement('span'); s.textContent = b.textContent; h.lastChild.appendChild(s); b.remove(); K.dogru();
          var sonraki = K.alan.querySelector('.oy-havuz .oy-tas'); sec(sonraki);
          if (!sonraki) K.sonra(K.bitir, 700);
        } else { K.yanlis(i); sec(b); salla(K, [b, h]); }
      }
      K.alan.addEventListener('click', function (e) {
        if (Date.now() - K.O.surukledi < 80) return;
        var b = e.target.closest('.oy-havuz .oy-tas'), h = e.target.closest('.oy-grup');
        if (b) { sec(b); K.ses('cevir'); } else if (h) koy(secili, h);
      });
      K.alan.addEventListener('keydown', function (e) { var h = e.target.closest('.oy-grup'); if (h && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); koy(secili, h); } });
      surukle(K.O, K.alan, '.oy-havuz .oy-tas', '.oy-grup', koy);
      sec(K.alan.querySelector('.oy-havuz .oy-tas'));
    },

    sira: function (K, set) {
      var m = set.icerik.maddeler.slice(0, EN_COK), n = 0;
      K.kur(m.length);
      var h = karistir(sirali(m)); if (h.every(function (z, i) { return z.i === i; })) h.push(h.shift());
      K.alan.innerHTML = '<p class="oy-yonerge" data-yon></p><div class="oy-siralama"><ol class="oy-dizi">' + m.map(function (x, i) { return '<li data-yer="' + i + '"><i>' + (i + 1) + '</i><span></span></li>'; }).join('') + '</ol>' +
        '<div class="oy-havuz dik">' + h.map(function (z) { return '<button type="button" class="oy-tas' + boy(z.x.m) + '" data-k="' + z.i + '">' + hx(z.x.m) + '</button>'; }).join('') + '</div></div>';
      function yon() {
        K.alan.querySelector('[data-yon]').textContent = n < m.length ? (n ? (n + 1) + '. adım hangisi?' : 'İlk adım hangisi? Dokun.') : 'Sıralama tamam.';
        Array.prototype.forEach.call(K.alan.querySelectorAll('.oy-dizi li'), function (li, i) { li.classList.toggle('sirada', i === n); });
      }
      function koy(b) {
        if (!b || b.disabled || n >= m.length) return;
        if (m[Number(b.dataset.k)].m === m[n].m) {
          var li = K.alan.querySelector('[data-yer="' + n + '"]'); li.lastChild.textContent = m[n].m; li.classList.add('dolu'); b.remove(); n++; K.dogru(); yon();
          if (n >= m.length) K.sonra(K.bitir, 900);
        } else { K.yanlis(n); salla(K, [b]); }
      }
      K.alan.addEventListener('click', function (e) { if (Date.now() - K.O.surukledi >= 80) koy(e.target.closest('.oy-tas')); });
      surukle(K.O, K.alan, '.oy-tas', '.oy-dizi li', function (b) { koy(b); });
      yon();
    },

    kelime: function (K, set) {
      var l = karistir(kelimelik(set)).slice(0, EN_COK), n = 0, HAK = 6, D;
      K.kur(l.length);
      function sor() {
        if (n >= l.length) return K.bitir();
        var k = buyuk(l[n].x.a); D = { k: k, ac: {}, yan: 0, bitti: false };
        var ek = ['Q', 'W', 'X'].filter(function (h) { return k.indexOf(h) >= 0; });
        K.alan.innerHTML = '<div class="oy-soru kisa"><small>İpucu</small><p class="' + boy(l[n].x.b) + '">' + hx(l[n].x.b) + '</p></div>' +
          '<div class="oy-roket" role="img" data-roket></div><div class="oy-harfler" data-harfler></div>' +
          '<div class="oy-geri" data-geri role="status"></div>' +
          '<div class="oy-tuslar">' + ALFABE.concat(ek).map(function (h) { return '<button type="button" data-h="' + h + '">' + h + '</button>'; }).join('') + '</div>';
        ciz();
      }
      function ciz() {
        K.alan.querySelector('[data-harfler]').innerHTML = D.k.split(' ').map(function (w) {
          return '<span class="oy-kel">' + w.split('').map(function (h) { return '<i class="' + (D.ac[h] ? 'acik' : D.bitti ? 'kacan' : '') + '">' + (D.ac[h] || D.bitti ? h : '') + '</i>'; }).join('') + '</span>'; }).join('');
        var kalan = HAK - D.yan, r = K.alan.querySelector('[data-roket]');
        r.setAttribute('aria-label', kalan + ' yanlış hakkın kaldı');
        r.innerHTML = '<svg viewBox="0 0 220 56" aria-hidden="true"><path class="govde" d="M30 10h120c26 0 44 10 56 18-12 8-30 18-56 18H30z"/><path class="kanat" d="M34 10L14 0v18zM34 46L14 56V38z"/><circle class="cam" cx="168" cy="28" r="8"/>' +
          [0, 1, 2, 3, 4, 5].map(function (i) { return '<rect class="' + (i < kalan ? 'dolu' : '') + '" x="' + (38 + i * 19) + '" y="17" width="15" height="22" rx="3"/>'; }).join('') + '</svg><small>' + kalan + ' yanlış hakkın kaldı</small>';
      }
      function tahmin(h) {
        if (!D || D.bitti || D.ac[h] === false || D.ac[h]) return;
        var b = Array.prototype.filter.call(K.alan.querySelectorAll('[data-h]'), function (x) { return x.dataset.h === h; })[0]; if (!b) return;
        b.disabled = true;
        if (D.k.indexOf(h) >= 0) {
          D.ac[h] = true; b.classList.add('dogru');
          if (D.k.replace(/ /g, '').split('').every(function (x) { return D.ac[x]; })) {
            D.bitti = true; ciz(); geri('ok', 'Buldun!'); K.ses('dogru'); K.sonra(function () { n++; K.ilerle(); sor(); }, 1100); return;
          }
          K.ses('cevir');
        } else {
          D.ac[h] = false; D.yan++; b.classList.add('yanlis');
          if (D.yan >= HAK) {
            D.bitti = true; K.yanlis(l[n].i); ciz(); geri('no', 'Kelime: <b>' + hx(l[n].x.a) + '</b> <button type="button" class="btn primary" data-devam>Devam</button>');
            K.alan.querySelector('[data-devam]').focus({ preventScroll: true }); return;
          }
          K.ses('patla');
        }
        ciz();
      }
      function geri(c, h) { var g = K.alan.querySelector('[data-geri]'); g.className = 'oy-geri ' + c; g.innerHTML = h; }
      K.alan.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) return;
        if (b.dataset.h) tahmin(b.dataset.h);
        else if (b.hasAttribute('data-devam')) { n++; K.ilerle(); sor(); }
      });
      tusla(K, function (e) { if (e.key.length === 1) tahmin(buyuk(e.key)); });
      sor();
    }
  };
  function salla(K, l) { l.forEach(function (b) { b.classList.remove('salla'); void b.offsetWidth; b.classList.add('salla'); K.sonra(function () { b.classList.remove('salla'); }, 450); }); }
})();
