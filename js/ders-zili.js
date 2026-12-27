/* Ders Atölyesi · Ders ve teneffüs zili (docs/MIMARI.md 6.65, SQL 71). Bildirim ziliyle (site.js daZil…) ilgisi yoktur.
   Saatler ders programından gelir. site.js (daDersZiliYukle) bu dosyayı girişli öğretmene ve öğrenciye her sayfada yükler;
   program.html aynı dosyadaki daDersZili.ayar ile ayar bölümünü çizer.
   Zil yalnız site o bilgisayarda açıkken çalar. Saat sunucudan düzeltilir, çünkü okul bilgisayarının saati yanlış olabilir. */
(function () {
  var hx = daHx, ONB = 'da_dzil', SON = 'da_dz_son', SUS = 'da_dz_sus', KAPAT = 'da_dz_kapat';
  function oku(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function yaz(k, v) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }

  /* ================================================================ Sesler
     Hepsi burada üretilir, ses dosyası yoktur. Ezgiler telif süresi dolmuş eserlerdir (Beethoven, Mozart, Westminster çanı);
     "ksilofon" bizimdir. Yeni ses: buraya satır ekle, SQL gerekmez (kod yalnız küçük harf a-z). */
  var N = {}; ['C', 'Cs', 'D', 'Ds', 'E', 'F', 'Fs', 'G', 'Gs', 'A', 'As', 'B'].forEach(function (a, i) { for (var o = 3; o < 7; o++) N[a + o] = 440 * Math.pow(2, (i + (o - 4) * 12 - 9) / 12); });
  /* ezgi yazımı: "E5 D5:2 -:1" → nota:uzunluk (birim), - = sus */
  function ezgi(yazi, birim, calgi) {
    return function (c, cik, t0) {
      var t = t0; yazi.split(' ').forEach(function (x) { var p = x.split(':'), u = (+p[1] || 1) * birim; if (p[0] !== '-') calgi(c, cik, t, N[p[0]], u); t += u; });
      return t - t0 + 0.9;
    };
  }
  function vur(c, cik, t, f, sure, parcalar) {
    parcalar.forEach(function (p) {
      var o = c.createOscillator(), g = c.createGain(); o.type = p[3] || 'sine'; o.frequency.value = f * p[0]; o.connect(g); g.connect(cik);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(p[1], t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + sure * p[2]);
      o.start(t); o.stop(t + sure * p[2] + 0.05);
    });
  }
  function cinlak(c, k, t, f) { vur(c, k, t, f, 1.4, [[1, 0.42, 1], [2, 0.16, 0.6], [4, 0.07, 0.3]]); }                          // müzik kutusu
  function tahta(c, k, t, f) { vur(c, k, t, f, 0.5, [[1, 0.5, 1, 'triangle'], [3.93, 0.14, 0.3]]); }                               // ksilofon
  function can(c, k, t, f) { vur(c, k, t, f, 2.6, [[0.5, 0.2, 1], [1, 0.36, 0.9], [1.19, 0.14, 0.6], [2, 0.18, 0.45], [2.76, 0.1, 0.3]]); } // çan
  var SES = [
    { kod: 'klasik', ad: 'Klasik okul zili', cal: function (c, cik, t) {
      var g = c.createGain(), sn = 3.6, i; g.connect(cik); g.gain.setValueAtTime(0, t);
      for (i = 0; i < sn * 23; i++) { g.gain.setValueAtTime(0.3, t + i / 23); g.gain.setTargetAtTime(0.09, t + i / 23 + 0.002, 0.014); }
      g.gain.setTargetAtTime(0.0001, t + sn, 0.12);
      [[1865, 0.5], [2490, 0.42], [3340, 0.34], [4710, 0.2]].forEach(function (p) { var o = c.createOscillator(), a = c.createGain(); o.frequency.value = p[0]; a.gain.value = p[1]; o.connect(a); a.connect(g); o.start(t); o.stop(t + sn + 0.8); });
      return sn + 0.8; } },
    { kod: 'dingdong', ad: 'Ding dang dong (yumuşak)', cal: ezgi('G5:2 E5:2 C5:4 G5:2 E5:2 C5:3', 0.3, cinlak) },
    { kod: 'can', ad: 'Okul çanı', cal: ezgi('A5 A5 A5 A5 A5 A5 A5', 0.55, can) },
    { kod: 'ksilofon', ad: 'Neşeli ksilofon', cal: ezgi('C5 E5 G5 C6:2 G5 A5 F5 A5:2 G5 E5 F5 D5 B4 C5:3', 0.17, tahta) },
    { kod: 'elise', ad: 'Müzik: Für Elise', cal: ezgi('E5 Ds5 E5 Ds5 E5 B4 D5 C5 A4:3 C4 E4 A4 B4:3 E4 Gs4 B4 C5:3 E4 E5 Ds5 E5 Ds5 E5 B4 D5 C5 A4:3 C4 E4 A4 B4:3 E4 C5 B4 A4:4', 0.17, cinlak) },
    { kod: 'nese', ad: 'Müzik: Neşeye Övgü', cal: ezgi('E5:2 E5:2 F5:2 G5:2 G5:2 F5:2 E5:2 D5:2 C5:2 C5:2 D5:2 E5:2 E5:3 D5 D5:4 E5:2 E5:2 F5:2 G5:2 G5:2 F5:2 E5:2 D5:2 C5:2 C5:2 D5:2 E5:2 D5:3 C5 C5:4', 0.14, cinlak) },
    { kod: 'turk', ad: 'Müzik: Türk Marşı', cal: ezgi('B4 A4 Gs4 A4 C5:2 -:2 D5 C5 B4 C5 E5:2 -:2 F5 E5 Ds5 E5 B5 A5 Gs5 A5 B5 A5 Gs5 A5 C6:4', 0.15, tahta) },
    { kod: 'kule', ad: 'Saat kulesi', cal: ezgi('E5:2 Gs5:2 Fs5:2 B4:4 E5:2 Fs5:2 Gs5:2 E5:4', 0.32, can) }
  ];
  function sesBul(k) { return SES.find(function (s) { return s.kod === k; }) || SES[0]; }

  /* Tarayıcı, sayfaya bir kez dokunulmadan ses çalmaz. acikMi: ses çıkabilir mi */
  var AC = null, acildi = false, calan = null;
  function hazirla() {
    if (AC) return AC;
    var K = window.AudioContext || window.webkitAudioContext; if (!K) return null;
    try { AC = new K(); } catch (e) { return null; }
    AC.onstatechange = function () { if (AC.state === 'running') { acildi = true; ciz(); if (!calan) dinlen(); } };
    if (AC.state === 'running') { acildi = true; dinlen(); }
    return AC;
  }
  function dinlen() { setTimeout(function () { if (AC && !calan && AC.state === 'running' && dokunuldu()) AC.suspend().catch(function () {}); }, 1500); } // boşta işlemci harcamasın
  function dokunuldu() { return navigator.userActivation ? navigator.userActivation.hasBeenActive : acildi; }
  function dokun() { if (acildi || !D.olay.length) return; var c = hazirla(); if (c && c.state !== 'running') c.resume().catch(function () {}); }
  ['pointerdown', 'keydown', 'touchend'].forEach(function (o) { document.addEventListener(o, dokun, true); });

  /* Kendi müziği: yalnız bu tarayıcıda durur (IndexedDB), siteye yüklenmez */
  function depo(is) {
    return new Promise(function (ok, no) {
      if (!window.indexedDB) { no(new Error('Bu tarayıcı dosya saklayamıyor')); return; }
      var a = indexedDB.open('da-ders-zili', 1);
      a.onupgradeneeded = function () { a.result.createObjectStore('muzik'); };
      a.onerror = function () { no(a.error); };
      a.onsuccess = function () { var db = a.result, t = db.transaction('muzik', 'readwrite'), i = is(t.objectStore('muzik')); t.oncomplete = function () { db.close(); ok(i && i.result); }; t.onerror = t.onabort = function () { db.close(); no(t.error); }; };
    });
  }
  function muzikGetir() { return D.kim && D.kim.tip === 'ogretmen' ? depo(function (s) { return s.get(D.kim.id); }).catch(function () { return null; }) : Promise.resolve(null); }

  function sus() { if (!calan) return; var c = calan; calan = null; c.dur(); if (window.speechSynthesis) speechSynthesis.cancel(); ciz(); dinlen(); }
  /* Sesi çalar, bitince soyle varsa seslenir. Söz: çalabildi mi */
  function cal(kod, seviye, soyle) {
    sus();
    var c = hazirla(), g = Math.pow(Math.max(5, Math.min(100, seviye || 70)) / 100, 1.5);
    if (!c || !(acildi || dokunuldu())) return Promise.resolve(false); // izin yokken resume() bekler, sonra dokununca zil geç çalardı
    return Promise.race([c.resume(), new Promise(function (ok, no) { setTimeout(no, 2000); })]).then(function () { return kod === 'kendi' ? muzikGetir() : null; }).then(function (m) {
      var ben = {}, sn, z;
      function bitir() { if (calan !== ben) return; calan = null; ciz(); dinlen(); if (soyle) seslen(soyle, g); }
      if (m) {
        var a = new Audio(URL.createObjectURL(m.dosya)); a.volume = g; sn = 20;
        ben.dur = function () { clearTimeout(z); clearInterval(ben.sol); a.pause(); URL.revokeObjectURL(a.src); };
        a.onended = function () { ben.dur(); bitir(); };
        calan = ben; ciz();
        return a.play().then(function () {
          ben.sol = setInterval(function () { if (a.currentTime > sn - 1.5) a.volume = Math.max(0, a.volume - g / 15); }, 100);
          z = setTimeout(function () { ben.dur(); bitir(); }, sn * 1000); return true;
        });
      }
      var ana = c.createGain(), k = c.createDynamicsCompressor(); ana.gain.value = g * 1.6; ana.connect(k); k.connect(c.destination);
      sn = sesBul(kod).cal(c, ana, c.currentTime + 0.06);
      ben.dur = function () { clearTimeout(z); try { ana.gain.cancelScheduledValues(0); ana.gain.setTargetAtTime(0, c.currentTime, 0.03); } catch (e) {} setTimeout(function () { ana.disconnect(); }, 250); };
      calan = ben; z = setTimeout(function () { ben.dur(); bitir(); }, sn * 1000); ciz();
      return true;
    }).catch(function () { calan = null; ciz(); return false; });
  }
  function turkceSes() { return window.speechSynthesis ? speechSynthesis.getVoices().find(function (v) { return /^tr/i.test(v.lang); }) : null; }
  function seslen(t, g) {
    var v = turkceSes(); if (!v) return; // Türkçe ses yoksa yabancı ağızla okutma
    var u = new SpeechSynthesisUtterance(t); u.voice = v; u.lang = v.lang; u.rate = 0.95; u.volume = Math.min(1, g + 0.2); speechSynthesis.speak(u);
  }
  if (window.speechSynthesis) speechSynthesis.getVoices(); // liste sonradan dolar

  /* ================================================================ Saat ve ziller */
  var D = { kim: null, veri: null, fark: 0, mono: 0, bekle: 0, al: 0, dene: 0, yok: false, olay: [], say: 0, son: 0, demo: null }, isci = null;
  /* Bütün hesap sunucu saatiyledir: fark = sunucu saati - bu bilgisayarın saati. Bilgisayarın saati ve saat dilimi yanlış olabilir.
     Saat açıkken değişirse (elle ya da internetten düzeltilince, uykudan kalkınca) Date ile performance.now ayrışır: saatKaydi yakalar, sunucuya yeniden sorulur. */
  function simdi() { return Date.now() + D.fark; }
  function monoFark() { return Date.now() - performance.now(); }
  function saatKaydi() {
    if (Math.abs(monoFark() - D.mono) < 2000) return false;
    if (D.kim && D.kim.son) { D.olay = []; D.kart = null; return false; } // sorulacak oturum yok: yanlış saatte çalmaktansa sussun
    D.mono = monoFark(); D.bekle = Date.now() + 8000; D.dene = 0; getir().then(function () { D.bekle = 0; cizili = ''; ciz(); }); return true; // cevap gelene kadar zil çalınmaz, 8 saniyede gelmezse eldekiyle sürer
  }
  function gunu(ms) { return new Date(ms + 10800000).toISOString().slice(0, 10); } // Türkiye saati sabit +3
  function saat(ms) { return new Date(ms + 10800000).toISOString().slice(11, 16).replace(':', '.'); }
  function kimBul() {
    if (daGorunumAktif()) return null;
    var tok = oku('da_ogr_token'); if (tok) return { tip: 'ogrenci', id: 'o' + tok.slice(0, 10), tok: tok };
    if (DA.ben && DA.gercek && daHerhangi(DA.gercek, ['sinif_yonet', 'ders_sec'])) return { tip: 'ogretmen', id: DA.ben.id };
    /* Öğrencinin oturum süresi ders bitmeden dolabilir; o gün için bilinen ziller çalmayı sürdürür. Kendi çıkış yaparsa site.js önbelleği siler. */
    var o = onbellek(); if (DA.hazir && !DA.ben && o && o.kim[0] === 'o') return { tip: 'ogrenci', id: o.kim, son: true };
    return null;
  }
  function onbellek() { try { var o = JSON.parse(oku(ONB) || 'null'); return o && o.kim && o.veri ? o : null; } catch (e) { return null; } }

  /* Günün zil listesi: ders başı ve teneffüs sonu "giris", teneffüs başı ve ders sonu "cikis". Aynı ana ikisi düşerse yeni ders çalar. */
  function olaylar(l) {
    var o = [];
    (l || []).forEach(function (d) {
      if (!d.acik) return;
      o.push({ t: d.bas, tur: 'giris', ad: d.ad });
      (d.aralar || []).forEach(function (a) { o.push({ t: a[0], tur: 'cikis', bitis: a[1], ad: d.ad }, { t: a[1], tur: 'giris', ad: d.ad }); });
      o.push({ t: d.bit, tur: 'cikis', bitis: d.sonraki > d.bit ? d.sonraki : 0, ad: d.ad });
    });
    o.sort(function (a, b) { return a.t - b.t || (a.tur === 'giris' ? -1 : 1); });
    return o.filter(function (x, i) { return !i || o[i - 1].t !== x.t; });
  }
  function benimse(o) { if (!D.mono) D.mono = monoFark(); D.veri = o.veri; D.fark = o.fark; D.al = o.al; D.olay = o.veri.ayar && o.veri.ayar.acik ? olaylar(o.veri.bugun) : []; if (D.olay.length) dokunHazirla(); kur(); ciz(); }
  function dokunHazirla() { if (!AC && siradaki()) hazirla(); }
  function veriKoy(v, t0) {
    var t1 = Date.now(), fark = v.simdi - (t0 + t1) / 2; if (Math.abs(fark) < 1000) fark = 0;
    D.mono = monoFark(); var o = { kim: D.kim.id, veri: v, fark: Math.round(fark), al: t1 }; yaz(ONB, JSON.stringify(o)); benimse(o);
  }
  function getir() {
    if (!D.kim || D.kim.son || D.yok) return Promise.resolve();
    D.dene = Date.now(); var t0, kim = D.kim;
    return daSupa().then(function (sb) { t0 = Date.now(); return kim.tip === 'ogrenci' ? sb.rpc('ogr_zil', { p_token: kim.tok }) : sb.rpc('ders_zilim'); }).then(function (r) {
      if (D.kim !== kim) return;
      if (r.error) { if (/ders_zilim|ogr_zil|schema cache/.test(r.error.message || '')) D.yok = true; return; }
      if (!r.data) return; // öğrencinin oturumu bitmiş: o gün için bilinen liste kalır
      veriKoy(r.data, t0);
    }, function () {});
  }
  function siradaki() { var n = simdi(); return D.olay.find(function (x) { return x.t > n; }); }
  /* Şu an süren teneffüs */
  function ara() { var n = simdi(), e = null; D.olay.forEach(function (x) { if (x.t <= n) e = x; }); return e && e.tur === 'cikis' && e.bitis > n ? e : null; }

  /* Arka plandaki sekmede tarayıcı zamanlayıcıyı dakikada bire düşürür; işçi (Worker) düşmez. Yalnız bugün zil kaldıysa çalışır. */
  function kur() {
    var gerek = !!(siradaki() || ara() || D.kart || D.demo);
    if (gerek && !isci) {
      try { isci = new Worker(URL.createObjectURL(new Blob(['setInterval(function(){postMessage(0)},1000)'], { type: 'text/javascript' }))); isci.onmessage = vurus; }
      catch (e) { var z = setInterval(vurus, 1000); isci = { terminate: function () { clearInterval(z); } }; }
    } else if (!gerek && isci && !calan) { isci.terminate(); isci = null; }
  }
  var titresim = Math.random() * 60000; // bütün sınıf aynı anda sormasın
  function vurus() {
    if (saatKaydi()) return;
    if (D.bekle > Date.now()) return;
    var n = simdi(), e = null, s = siradaki();
    D.olay.forEach(function (x) { if (x.t <= n && n - x.t < 60000) e = x; }); // bilgisayar uykudan kalkınca eski zil çalmaz
    if (e && e.t !== D.son) { D.son = e.t; cagir(e); }
    /* Öğretmen son anda kapattıysa bilinsin: zilden 1-2 dakika önce bir kez daha sorulur */
    if (s && s.t - n < 60000 + titresim && Date.now() - D.al > 180000 && Date.now() - D.dene > 60000) getir();
    sayac(); kur();
  }
  /* Birkaç sekme açıksa yalnız biri çalar: önce görünen ve sesi açık olan. Haber kartı görünen her sekmede çıkar. */
  function cagir(e) {
    if (!e.bitis && +oku(SON) >= e.t && simdi() - e.t > 4000) return; // zilden sonra açılan sayfada "Ders başladı" yeniden çıkmasın
    D.demo = null; D.kart = e; D.kartT = simdi(); if (document.pointerLockElement) document.exitPointerLock(); ciz();
    var bekle = !acildi ? 1500 : document.hidden ? 200 : 0;
    setTimeout(function () {
      function al() { if (+oku(SON) >= e.t) return; yaz(SON, String(e.t));
        if (susuk()) return;
        var a = D.veri.ayar, kod = e.tur === 'giris' ? a.giris : a.cikis;
        cal(kod === 'kendi' && D.kim.tip === 'ogrenci' ? 'klasik' : kod, a.seviye, a.soyle && e.tur === 'cikis' ? (e.bitis ? 'Teneffüs' : 'Ders bitti') : '').then(function (ok) { if (ok) D.say++; }); }
      if (navigator.locks) navigator.locks.request('da-ders-zili', al); else al();
    }, bekle);
  }
  function susuk() { return oku(SUS) === gunu(simdi()); }

  /* ================================================================ Haber kartı, teneffüs sayacı, tahta düğmesi */
  function dkYazi(ms) { var s = Math.max(0, Math.ceil(ms / 1000)); return ('0' + Math.floor(s / 60)).slice(-2) + ':' + ('0' + s % 60).slice(-2); }
  function kutu(id, etiket, sinif) {
    var e = document.getElementById(id), f = document.fullscreenElement, yer = f && f !== document.documentElement && !/^(CANVAS|VIDEO|IFRAME|IMG)$/.test(f.tagName) ? f : document.body;
    if (!e) { e = document.createElement(etiket); e.id = id; e.className = sinif; }
    if (e.parentNode !== yer) yer.appendChild(e);
    return e;
  }
  function kaldir(id) { var e = document.getElementById(id); if (e) e.remove(); }
  var cizili = '';
  function ciz() {
    if (!document.body) return;
    var n = simdi(), e = D.demo || D.kart, t = D.demo || ara(), kapali = oku(KAPAT);
    if (e && !D.demo) {
      if (e.tur === 'cikis' && e.bitis ? e.bitis <= n : n - D.kartT > 15000 && !calan) e = D.kart = null;
    }
    if (!e && t && kapali !== String(t.t)) e = t; // teneffüste yeni sayfa açıldı
    if (e && !D.demo && kapali === String(e.t)) e = null;
    /* kart */
    var anahtar = [e && e.t, e && e.tur, !!calan, t && t.t, acildi, susuk(), D.olay.length].join('|');
    if (anahtar !== cizili) {
      cizili = anahtar;
      if (e) {
        var k = kutu('dz-kart', 'div', 'dz-kart'), tnf = e.tur === 'cikis' && e.bitis; k.setAttribute('role', 'status'); k.dataset.tur = tnf ? 'ara' : e.tur;
        k.innerHTML = '<span class="dz-ik">' + daSg('dzil') + '</span><b class="dz-bas">' + (tnf ? 'Teneffüs' : e.tur === 'giris' ? 'Ders başladı' : 'Ders bitti') + '</b>' +
          (tnf ? '<span class="dz-say" data-dz-say aria-hidden="true"></span><span class="dz-alt">' + Math.round((e.bitis - e.t) / 60000) + ' dakika teneffüs, ders saati ' + saat(e.bitis) + '</span>' : '<span class="dz-alt">' + saat(e.t) + (e.ad ? ' · ' + hx(e.ad) : '') + '</span>') +
          '<span class="dz-dug">' + (calan ? '<button type="button" data-dz="sus">Sesi kapat</button>' : '') + '<button type="button" data-dz="kapat">Tamam</button></span>';
      } else kaldir('dz-kart');
      /* köşedeki küçük düğme: kart kapatılınca kalan süre, ya da ses için dokunma hatırlatması */
      var s = siradaki(), kilit = !acildi && s && s.t - n < 3600000 && !susuk();
      if (!e && (t || kilit)) {
        var c = kutu('dz-cip', 'button', 'dz-cip'); c.type = 'button'; c.dataset.dz = t ? 'ac' : 'dokun';
        c.innerHTML = daSg('dzil') + (t ? '<span>Teneffüs</span> <b data-dz-say></b>' : '<span>Zil ' + saat(s.t) + '. Sesi açmak için dokun</span>');
      } else kaldir('dz-cip');
    }
    tahta2(); sayac();
  }
  function sayac() {
    var e = D.demo || ara(), n = simdi();
    document.querySelectorAll('[data-dz-say]').forEach(function (x) { if (e) x.textContent = dkYazi(e.bitis - n); });
    if ((D.kart && !(D.kart.bitis > n) && n - D.kartT > 15000 && !calan) || (!e && document.querySelector('[data-dz-say]')) || (D.demo && D.demo.bitis <= n)) { D.kart = null; D.demo = null; cizili = ''; ciz(); }
    var i = document.querySelector('#dz-tahta i'), s = siradaki(); if (i) { var y = susuk() ? 'susturuldu' : s ? saat(s.t) : ''; if (i.textContent !== y) i.textContent = y; }
  }
  /* Tahta sunumunda alt çubuğa düğme: sıradaki zil, bugünlük susturma, deneme */
  function tahta2() {
    var nav = document.querySelector('.bnav'), fs = document.getElementById('fs'), b = document.getElementById('dz-tahta');
    if (!nav || !fs || !D.kim || D.kim.tip !== 'ogretmen' || !D.olay.length) { if (b) { b.remove(); kaldir('dz-panel'); } return; }
    if (b) return;
    b = document.createElement('button'); b.type = 'button'; b.id = 'dz-tahta'; b.className = 'tool'; b.title = 'Ders zili'; b.setAttribute('aria-label', 'Ders zili'); b.dataset.dz = 'panel';
    b.innerHTML = 'Zil<i></i>'; nav.insertBefore(b, fs);
  }
  function panel() {
    var p = document.getElementById('dz-panel'); if (p) { p.remove(); return; }
    p = kutu('dz-panel', 'div', 'dz-panel'); panelCiz(p);
  }
  function panelCiz(p) {
    var n = simdi();
    p.innerHTML = '<div class="dz-pb"><b>Bugünün zilleri</b><button type="button" data-dz="panel" aria-label="Kapat" title="Kapat">✕</button></div><ul>' + D.olay.map(function (x) {
      return '<li' + (x.t <= n ? ' class="gecti"' : '') + '><b>' + saat(x.t) + '</b> ' + turAd(x) + '</li>'; }).join('') + '</ul>' +
      '<label class="dz-an"><input type="checkbox" data-dz-sus' + (susuk() ? ' checked' : '') + '> <span>Bugün bu bilgisayarda sustur</span></label><div class="dz-dug2"><button type="button" class="btn" data-dz="demo">Zili dene</button> <a class="btn" href="' + daKok() + 'program.html#zil" target="_blank" rel="noopener">Zil ayarları</a></div>';
  }
  function turAd(x) { return x.tur === 'giris' ? 'ders başlıyor' : x.bitis ? 'teneffüs (' + Math.round((x.bitis - x.t) / 60000) + ' dk)' : 'ders bitiyor'; }
  function demo(tur) { var n = simdi(), a = (D.veri && D.veri.ayar) || {}, g = tur === 'giris'; D.demo = { t: n, tur: g ? 'giris' : 'cikis', bitis: n + (g ? 12000 : 300000) }; cizili = ''; kur(); ciz(); return cal(g ? a.giris : a.cikis, a.seviye, a.soyle && !g ? 'Teneffüs' : ''); }
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-dz]'); if (!b) return;
    var is = b.dataset.dz;
    if (is === 'sus') sus();
    else if (is === 'kapat') { sus(); var t = D.demo ? null : D.kart || ara(); if (t) yaz(KAPAT, String(t.t)); D.kart = D.demo = null; cizili = ''; ciz(); }
    else if (is === 'ac') { yaz(KAPAT, null); cizili = ''; ciz(); }
    else if (is === 'dokun') dokun();
    else if (is === 'panel') panel();
    else if (is === 'demo') demo();
  });
  document.addEventListener('change', function (ev) { if (ev.target.matches('[data-dz-sus]')) { yaz(SUS, ev.target.checked ? gunu(simdi()) : null); if (ev.target.checked) sus(); cizili = ''; ciz(); } });
  document.addEventListener('fullscreenchange', function () { ['dz-kart', 'dz-cip', 'dz-panel'].forEach(function (i) { var e = document.getElementById(i); if (e) kutu(i, 'div', e.className); }); });
  window.addEventListener('storage', function (ev) {
    if (ev.key === ONB) { var o = onbellek(); if (o && D.kim && o.kim === D.kim.id) benimse(o); }
    else if (ev.key === KAPAT || ev.key === SUS) { cizili = ''; if (ev.key === SUS && susuk()) sus(); ciz(); }
  });

  /* ================================================================ Başlatma: kim değişti, gün döndü, liste eskidi */
  function bak() {
    var k = kimBul(), n; if (!isci && D.veri) saatKaydi();
    if ((k && k.id + !!k.son) !== (D.kim && D.kim.id + !!D.kim.son)) {
      D.kim = k; D.veri = null; D.olay = []; D.kart = null; D.dene = 0; cizili = '';
      var o = onbellek(); if (k && o && o.kim === k.id) benimse(o); else ciz();
    }
    if (!k) { kur(); return; }
    n = simdi();
    var eski = !D.veri || D.veri.gun !== gunu(n);
    if (eski && D.veri && D.olay.length) { D.olay = []; cizili = ''; ciz(); }
    if ((eski || Math.abs(Date.now() - D.al) > (D.ilk ? 1800000 : D.olay.length ? 120000 : 600000)) && Date.now() - D.dene > 60000) getir();
    D.ilk = true; kur();
  }

  /* ================================================================ Ayar bölümü (program.html) */
  var A = null; // {kok, gunler, msg, form, muzik}
  function ayarAc(kok, gunler) {
    A = A || { kok: kok, sira: Promise.resolve() }; A.gunler = gunler;
    if (!A.bagli) { A.bagli = true; ayarBagla(kok); }
    bak();
    return (D.veri && D.veri.dersler && Date.now() - D.al < 5000 ? Promise.resolve() : getir()).then(muzikGetir).then(function (m) { A.muzik = m; ayarCiz(); });
  }
  function anahtar(ad, on, veri, alt) { return '<label class="dz-an"><input type="checkbox" role="switch" ' + veri + (on ? ' checked' : '') + '> <span>' + ad + (alt ? '<small>' + alt + '</small>' : '') + '</span></label>'; }
  function hepsi() { return A.gunler.reduce(function (l, g) { return l.concat(g.dersler); }, []); }
  function dersBul(id) { return hepsi().find(function (d) { return d.id === id; }); }
  function dersZil(id) { var z = (D.veri.dersler || {})[id] || {}; return { acik: z.acik !== false, aralar: z.aralar || [] }; }
  function nk(t) { return String(t).replace(':', '.'); }
  function dkSay(t) { var p = t.split(':'); return +p[0] * 60 + +p[1]; }
  function saSay(n) { return ('0' + Math.floor(n / 60)).slice(-2) + ':' + ('0' + n % 60).slice(-2); }
  function ayarCiz() {
    var kok = A.kok; if (D.yok || !D.veri || !D.veri.ayar || !D.kim || D.kim.tip !== 'ogretmen' || !hepsi().length) { kok.innerHTML = ''; return; }
    var a = D.veri.ayar, odak = document.activeElement && kok.contains(document.activeElement) && document.activeElement.dataset.z, h;
    function sec(ad, alan) {
      return '<div class="dz-ses"><label>' + ad + '<select data-z="' + alan + '">' + SES.map(function (s) { return '<option value="' + s.kod + '"' + (a[alan] === s.kod ? ' selected' : '') + '>' + s.ad + '</option>'; }).join('') +
        '<option value="kendi"' + (a[alan] === 'kendi' ? ' selected' : '') + '>Kendi müziğim (dosya seç)</option></select></label><button type="button" class="btn" data-z-is="dinle" data-z="d-' + alan + '" data-alan="' + alan + '" aria-label="' + ad + ', dinle">Dinle</button></div>';
    }
    h = '<section class="pkart dz-ayar" id="zil"><h2>3. Ders zili</h2><p class="note">Ders başlarken, teneffüste ve ders bitince zil çalar. Saatleri yukarıdaki programdan alır. Zilin çalması için site o bilgisayarda açık olmalı.</p>' +
      (A.msg ? '<p class="hmsg ' + (A.msg.kotu ? 'hata' : 'ok') + '" role="status">' + hx(A.msg.t) + '</p>' : '') + anahtar(a.acik ? 'Zil açık' : 'Zil kapalı', a.acik, 'data-z="acik"');
    if (a.acik) {
      h += '<p class="dz-bugun">' + (D.olay.length ? '<b>Bugün:</b> ' + D.olay.map(function (x) { return saat(x.t) + ' ' + turAd(x); }).join(', ') : D.veri.tatil && D.veri.tatil.length ? '<b>Bugün zil çalmayacak:</b> ' + hx(D.veri.tatil.join(', ')) : '<b>Bugün zil yok:</b> programında bugün için zili açık ders yok.') + '</p>' +
        '<div class="dz-sesler">' + sec('Ders başlama zili', 'giris') + sec('Teneffüs zili', 'cikis') +
        '<label class="dz-sev">Ses yüksekliği<input type="range" min="10" max="100" step="5" data-z="seviye" value="' + a.seviye + '"></label></div>';
      if (a.giris === 'kendi' || a.cikis === 'kendi') h += '<div class="dz-muzik"><label class="btn">' + (A.muzik ? 'Başka dosya seç' : 'Müzik dosyası seç') + '<input type="file" accept="audio/*" data-z="dosya"></label> <b>' + (A.muzik ? hx(A.muzik.ad) : 'Bu bilgisayarda dosya yok, klasik zil çalar') + '</b>' +
        '<p class="note">Dosya siteye yüklenmez, yalnız bu bilgisayarda durur. İlk 20 saniyesi çalar. Başka bilgisayarda yeniden seçersin; öğrenci bilgisayarlarında yerine klasik zil çalar.</p></div>';
      h += '<div class="dz-anlar">' + anahtar('Öğrenci bilgisayarlarında da çalsın', a.ogrenci, 'data-z="ogrenci"', 'Giriş yapmış öğrencide zil çalar, teneffüste kalan süre görünür.') +
        anahtar('“Teneffüs” diye seslensin', a.soyle, 'data-z="soyle"', 'Bilgisayarda Türkçe ses yüklüyse söyler' + (turkceSes() ? '.' : '; bu bilgisayarda bulunamadı.')) +
        anahtar('Bugün bu bilgisayarda sustur', susuk(), 'data-dz-sus data-z="sus"', 'Yarın kendiliğinden açılır.') + '</div>' +
        '<p><button type="button" class="btn" data-dz="demo" data-z="demo">Teneffüsü dene</button></p>' +
        '<h3>Hangi derslerde çalsın?</h3><p class="note">Dersin ortasında teneffüs varsa saatini ekle. İki ders arasındaki teneffüs kendiliğinden bulunur.</p><div class="dz-dersler">' +
        [1, 2, 3, 4, 5, 6, 7].map(function (n) {
          var l = A.gunler.filter(function (g) { return g.gun === n; }).reduce(function (x, g) { return x.concat(g.dersler); }, []).sort(function (x, y) { return x.bas < y.bas ? -1 : 1; });
          return l.length ? '<div class="dz-gun"><h4>' + DA_GUN[n] + '</h4>' + l.map(dersSatir).join('') + '</div>' : '';
        }).join('') + '</div>';
    }
    kok.innerHTML = h + '</section>';
    if (odak) { var e = kok.querySelector('[data-z="' + odak + '"]'); if (e) e.focus(); }
  }
  function dersSatir(d) {
    var z = dersZil(d.id), F = A.form && A.form.id === d.id ? A.form : null;
    return '<div class="dz-ders' + (z.acik ? '' : ' kapali') + '">' + anahtar('<b>' + nk(d.bas) + '–' + nk(d.bit) + '</b> ' + hx(d.ad), z.acik, 'data-z="ders-' + d.id + '" data-ders="' + d.id + '"') +
      (z.acik ? '<div class="dz-aralar">' + z.aralar.map(function (x, i) { return '<span class="dz-ara">Teneffüs ' + nk(x.bas) + '–' + nk(x.bit) + ' <button type="button" data-z-is="arasil" data-id="' + d.id + '" data-i="' + i + '" aria-label="' + nk(x.bas) + ' teneffüsünü kaldır" title="Kaldır">✕</button></span>'; }).join('') +
        (F ? '<form class="dz-form" data-id="' + d.id + '"><label>Başlangıç<input type="time" name="bas" required value="' + F.bas + '"></label><label>Kaç dakika<input type="number" name="dk" min="1" max="60" required value="' + F.dk + '"></label><button type="submit" class="btn primary">Ekle</button> <button type="button" class="btn" data-z-is="vazgec">Vazgeç</button></form>'
          : z.aralar.length < 4 ? '<button type="button" class="tk-link" data-z-is="araekle" data-z="ara-' + d.id + '" data-id="' + d.id + '">+ Ders içine teneffüs ekle</button>' : '') + '</div>' : '') + '</div>';
  }
  function gonder(ad, arg, iyi) {
    A.sira = A.sira.then(function () { var t0; return daSupa().then(function (sb) { t0 = Date.now(); return sb.rpc(ad, arg()); }).then(function (r) { if (r.error) throw r.error; veriKoy(r.data, t0); A.form = null; A.msg = { t: iyi || 'Kaydedildi.' }; }); })
      .catch(function (e) { A.msg = { t: (e && e.message) || String(e), kotu: 1 }; }).then(ayarCiz);
    return A.sira;
  }
  function ayarYaz(deg, iyi) { // sıradaki kayıt öncekinin sonucunu görsün diye değerler gönderilirken okunur
    return gonder('ders_zili_kaydet', function () { var a = Object.assign({}, D.veri.ayar, deg); return { p_acik: a.acik, p_ogrenci: a.ogrenci, p_soyle: a.soyle, p_giris: a.giris, p_cikis: a.cikis, p_seviye: +a.seviye }; }, iyi);
  }
  function dersYaz(id, f, iyi) { return gonder('ders_zili_ders', function () { var z = f(dersZil(id)); return { p_ders: id, p_acik: z.acik, p_aralar: z.aralar }; }, iyi); }
  function ayarBagla(kok) {
    kok.addEventListener('change', function (ev) {
      var t = ev.target, z = t.dataset.z;
      if (t.dataset.ders) dersYaz(t.dataset.ders, function (x) { return { acik: t.checked, aralar: x.aralar }; }, t.checked ? 'Bu derste zil çalacak.' : 'Bu derste zil çalmayacak.');
      else if (/^(acik|ogrenci|soyle)$/.test(z)) { var d = {}; d[z] = t.checked; ayarYaz(d, z === 'acik' ? (t.checked ? 'Zil açıldı. Bütün derslerinde çalacak, istemediğini aşağıdan kapat.' : 'Zil kapatıldı.') : ''); }
      else if (/^(giris|cikis|seviye)$/.test(z)) { var e = {}; e[z] = t.value; ayarYaz(e).then(function () { if (!A.msg.kotu && !(t.value === 'kendi' && !A.muzik)) cal(D.veri.ayar[z === 'giris' ? 'giris' : 'cikis'], D.veri.ayar.seviye); }); }
      else if (z === 'dosya' && t.files[0]) {
        var f = t.files[0];
        if (!/^audio\//.test(f.type) || f.size > 15 * 1048576) { A.msg = { t: 'En çok 15 MB’lık bir müzik dosyası seç (mp3, m4a, wav).', kotu: 1 }; ayarCiz(); return; }
        depo(function (s) { return s.put({ ad: f.name.slice(0, 80), dosya: f }, D.kim.id); }).then(muzikGetir).then(function (m) { A.muzik = m; A.msg = { t: 'Müzik bu bilgisayara kaydedildi.' }; ayarCiz(); cal('kendi', D.veri.ayar.seviye); },
          function () { A.msg = { t: 'Müzik bu bilgisayara kaydedilemedi. Gizli pencerede ya da disk doluyken kaydedilmez.', kotu: 1 }; ayarCiz(); });
      }
    });
    kok.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-z-is]'); if (!b) return; var is = b.dataset.zIs, d;
      if (is === 'dinle') { if (calan) sus(); else cal(D.veri.ayar[b.dataset.alan], D.veri.ayar.seviye); }
      else if (is === 'araekle') { d = dersBul(b.dataset.id); var bas = dkSay(d.bas), u = dkSay(d.bit) - bas, dk = u >= 90 ? 10 : 5; A.form = { id: d.id, bas: saSay(bas + Math.max(1, Math.round((u - dk) / 2 / 5) * 5)), dk: dk }; A.msg = null; ayarCiz(); kok.querySelector('.dz-form [name=bas]').focus(); }
      else if (is === 'vazgec') { A.form = null; ayarCiz(); }
      else if (is === 'arasil') dersYaz(b.dataset.id, function (x) { return { acik: x.acik, aralar: x.aralar.filter(function (y, i) { return i !== +b.dataset.i; }) }; }, 'Teneffüs kaldırıldı.');
    });
    kok.addEventListener('submit', function (ev) {
      ev.preventDefault(); var f = ev.target, bas = f.bas.value, bit = dkSay(bas) + +f.dk.value; A.form = { id: f.dataset.id, bas: bas, dk: f.dk.value };
      if (bit > 1439) { A.msg = { t: 'Teneffüs dersin içinde olmalı.', kotu: 1 }; ayarCiz(); return; }
      dersYaz(f.dataset.id, function (x) { return { acik: x.acik, aralar: x.aralar.concat({ bas: bas, bit: saSay(bit) }) }; }, 'Teneffüs eklendi.');
    });
  }

  window.daDersZili = { basla: function () { bak(); setInterval(bak, 5000); }, ayar: ayarAc, olaylar: olaylar, SES: SES, dene: demo, cal: cal, sus: sus,
    durum: function () { return { kim: D.kim && D.kim.tip, olay: D.olay, say: D.say, acildi: acildi, calan: !!calan, fark: D.fark, yok: D.yok }; } };
})();
