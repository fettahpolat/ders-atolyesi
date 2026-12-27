/* Ders Atölyesi · Canlı ders (SQL 60, docs/MIMARI.md 6.47)
   Öğretmen tahta sayfasında "Dersi başlat" der; konu şubedeki öğrencilerin ekranını kaplar ve öğretmenle birlikte ilerler.
   - site.js yalnız gerekince yükler (daCanliYukle): girişli öğrencide her sayfada; öğretmende tahta sayfasında ve ders sürerken.
   - Hal her zaman veritabanından okunur (ogr_canli / ogt_canli_durum). Realtime 'ders:<şube>' kanalından yalnız haber gider:
     h = yeni hal var (öğretmen), d = durumum değişti (öğrenci). Kanal kurulamazsa yoklama sürer.
   - Öğrencideki sunum, tahta sayfasının kendisidir: iframe içinde &izle=1 ile açılır, dokunulamaz.
   - Tarayıcı bir sitenin pencereyi kapatmayı ya da küçültmeyi yasaklamasına izin vermez. Yapılan: tam ekran, tuş kilidi
     (Chrome/Edge), kapatırken soru ve öğretmenin ekranında ayrılanın adı. */
(function () {
  var KAN = null, KC = null, OGT_ANAHTAR = 'da_canli_ogt';
  function hx(s) { return daHx(s == null ? '' : s); }
  function oku(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function el(id) { return document.getElementById(id); }
  function adres(kod, sube) { return daKok() + daTahta(kod, sube).replace(/&amp;/g, '&'); }
  /* Yerel sınıf (6.51): aynı sorular öğretmenin bilgisayarındaki programa gider (yerel/ders.go); haber EventSource ile gelir */
  var YEREL = daYerel();
  function yerelRpc(ad, arg) {
    return fetch('/yerel/rpc/' + ad, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Yerel': '1' }, body: JSON.stringify(arg) }).then(function (r) { return r.json(); })
      .then(function (r) { if (r.error) throw new Error(r.error); return r.data; });
  }
  function rpc(ad, arg) { if (YEREL) return yerelRpc(ad, arg); return daSupa().then(function (s) { return s.rpc(ad, arg); }).then(function (r) { if (r.error) throw r.error; return r.data; }); }
  /* SQL 60 canlıda değilse işlev bulunamaz */
  function yokMu(e) { return !!e && (e.code === 'PGRST202' || /could not find the function|does not exist/i.test(e.message || '')); }

  function kanalAc(sube, olay, is, durum) {
    if (KAN && KAN.sube === sube) return; kanalKapat();
    if (YEREL) {
      var y = KAN = { sube: sube, acik: false }, es0 = y.es = new EventSource('/yerel/olay');
      var hal = function (a) { if (KAN === y && y.acik !== a) { y.acik = a; durum(a); } };
      es0.onopen = function () { hal(true); }; es0.onerror = function () { hal(false); };
      es0.addEventListener(olay, function () { if (KAN === y) is(); });
      return;
    }
    if (!window.supabase) return;
    /* Kanal ayrı ve oturumsuz istemciyle açılır: kişinin oturum anahtarı yenilenirken ya da süresi dolunca ders kopmaz */
    try { KC = KC || window.supabase.createClient(DA_AYAR.url, DA_AYAR.key, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: 'da-canli-kanal' } }); } catch (e) { return; }
    var k = KAN = { sube: sube, acik: false };
    k.c = KC.channel('ders:' + sube, { config: { broadcast: { self: false } } });
    k.c.on('broadcast', { event: olay }, function () { if (KAN === k) is(); })
      .subscribe(function (st) { if (KAN !== k) return; var es = k.acik; k.acik = st === 'SUBSCRIBED'; if (k.acik && k.bekleyen) { haber(k.bekleyen); k.bekleyen = ''; } if (es !== k.acik) durum(k.acik); });
  }
  function kanalKapat() { if (KAN) { var c = KAN.c, e0 = KAN.es; KAN = null; if (e0) { e0.close(); return; } try { KC.removeChannel(c); } catch (e) {} } }
  function haber(ad) { if (!KAN || YEREL) return; /* yerelde haberi program verir */ if (KAN.acik) KAN.c.send({ type: 'broadcast', event: ad, payload: {} }); else KAN.bekleyen = ad; }

  /* ================================================================ ÖĞRENCİ */
  function ogrenci() {
    var D = null, geldi = 0, basarili = Date.now(), katildi = false, sonDurum = '', saat = null, ucus = false, yine = false, dur = false;
    var kat = null, cer = null, cerHazir = false, benim = Math.random().toString(36).slice(2), zd = null, kapananlar = [];
    var tamVar = !!(document.fullscreenEnabled && document.documentElement.requestFullscreen);

    function tok() { return YEREL ? 'yerel' : oku('da_ogr_token'); }
    function sahip() { return oku('da_canli_sekme') === benim; }
    function durumum() {
      if (!katildi) return null;
      if (document.hidden || !document.hasFocus()) return 'arka';
      return tamVar && document.fullscreenElement !== kat ? 'pencere' : 'katildi';
    }
    function sonra(ms) { clearTimeout(saat); if (!dur) saat = setTimeout(bak, ms); }
    function ara() {
      var a = KAN && KAN.acik; /* kanal açıkken de seyrek yoklanır: öğretmenin haberi ulaşmayabilir */
      return D ? (a ? 8000 : 2500) : (a ? 20000 : 10000);
    }
    function bak() {
      if (dur) return; if (ucus) { yine = true; return; }
      var t = tok(); if (!t) { bitir(); kanalKapat(); return sonra(15000); }
      ucus = true; yine = false; clearTimeout(saat);
      var d = durumum(), a = { p_token: t }; if (d) a.p_durum = d;
      rpc('ogr_canli', a).then(function (r) {
        ucus = false; if (t !== tok()) return sonra(500);
        basarili = Date.now(); uygula(r);
        if (d && D && d !== sonDurum) { sonDurum = d; haber('d'); }
        if (yine) bak(); else sonra(ara());
      }, function (e) {
        ucus = false; if (yokMu(e)) { dur = true; return; }
        /* Bağlantı kesildi: sunum ekranda kalır; 3 dakikada dönmezse öğrenci kilitli kalmasın */
        if (D) { pil('Bağlantı yok, yeniden deneniyor…'); if (Date.now() - basarili > 180000) bitir('İnternet bağlantısı koptu.'); }
        sonra(4000);
      });
    }
    function uygula(r) {
      if (!r) { bitir(); return; }
      if (r.kanal) kanalAc(r.kanal, 'h', function () { clearTimeout(saat); saat = setTimeout(bak, 30); }, function (acik) { if (acik) bak(); else sonra(3000); });
      if (!r.ders) { if (D) bitir('Ders bitti. Teşekkürler!'); return; }
      if (r.kalan_sn > 0 && katildi) try { localStorage.setItem('da_ogr_bitis', oku('da_ogr_bas') + '|' + (Date.now() + r.kalan_sn * 1000)); } catch (e) {}
      var es = D; D = r.ders; geldi = Date.now();
      if (!es || es.id !== D.id) { katildi = false; sonDurum = ''; }
      if (!kat) kur();
      pil(); sunum(es && es.kod === D.kod); kart();
    }

    /* ---------- katman */
    function kur() {
      kat = document.createElement('div'); kat.id = 'da-canli'; kat.className = 'cnl'; kat.setAttribute('role', 'dialog'); kat.setAttribute('aria-modal', 'true'); kat.setAttribute('aria-label', 'Canlı ders');
      kat.innerHTML = '<iframe title="Ders sunumu" tabindex="-1" inert></iframe><div class="cnl-pil" role="status"></div><div class="cnl-ort"><div class="cnl-kart"></div></div>';
      document.body.appendChild(kat); cer = kat.querySelector('iframe');
      cer.addEventListener('load', function () { cerHazir = true; sunum(true); });
      kat.addEventListener('click', function (e) { if (e.target.closest('[data-katil]')) katil(); });
      Array.prototype.forEach.call(document.body.children, function (x) { if (x !== kat && !x.inert && !/^(SCRIPT|STYLE|LINK)$/.test(x.tagName)) { x.inert = true; kapananlar.push(x); } });
      document.querySelectorAll('audio,video').forEach(function (m) { try { m.pause(); } catch (e) {} });
      document.documentElement.classList.add('cnl-var');
      window.addEventListener('keydown', tus, true); window.addEventListener('keyup', tus, true); window.addEventListener('beforeunload', kapatma);
      document.addEventListener('contextmenu', sag, true);
    }
    /* Ders sürerken tuşlar sayfaya ulaşmaz; yalnız karttaki düğme çalışır */
    function tus(e) {
      if (e.target.closest && e.target.closest('[data-katil]') && /^(Enter| )$/.test(e.key)) { e.stopPropagation(); return; }
      e.preventDefault(); e.stopImmediatePropagation();
    }
    function sag(e) { e.preventDefault(); }
    function kapatma(e) { if (D && katildi && tok() && sahip()) { e.preventDefault(); e.returnValue = ''; } }
    function pil(m) { if (kat) kat.querySelector('.cnl-pil').innerHTML = m ? '<b class="k">' + hx(m) + '</b>' : '<i></i>Canlı ders · <b>' + hx(D.baslik) + '</b>'; }
    function kart() {
      var d = durumum(), o = kat.querySelector('.cnl-ort'), k = o.firstChild, h = '';
      if (!katildi) h = '<span class="cnl-ust">Canlı ders</span><h2>' + hx(D.baslik) + '</h2><p>Öğretmenin dersi başlattı. Düğmeye bas, ders ekranını kaplasın.</p>';
      else if (d === 'pencere') h = '<span class="cnl-ust k">Dersten ayrıldın</span><h2>Ders sürüyor</h2><p>Öğretmenin ekranında adın "ayrıldı" görünüyor. Derse geri dön.</p>';
      if (h) h += '<button type="button" class="btn primary" data-katil>' + (katildi ? 'Derse geri dön' : 'Derse katıl') + '</button>';
      o.hidden = !h; if (k.dataset.h === h) return; k.dataset.h = h; k.innerHTML = h;
      var b = k.querySelector('button'); if (b) b.focus();
    }
    function katil() {
      katildi = true; try { localStorage.setItem('da_canli_sekme', benim); } catch (e) {}
      var s = tamVar && document.fullscreenElement !== kat ? kat.requestFullscreen({ navigationUI: 'hide' }) : null;
      Promise.resolve(s).then(function () {
        /* Tam ekranda Esc, Windows tuşu ve Alt+Tab sayfaya gelir; çıkmak için Esc'ye basılı tutmak gerekir (Chrome, Edge) */
        if (tamVar && navigator.keyboard && navigator.keyboard.lock) navigator.keyboard.lock().catch(function () {});
      }, function () { tamVar = false; }).then(function () { if (D) { kart(); bak(); } });
    }
    function sunum(ayni) {
      var u = adres(D.kod); u += (u.indexOf('?') < 0 ? '?' : '&') + 'izle=1#' + (D.slayt + 1);
      if (!ayni || !cer.getAttribute('src')) { cerHazir = false; cer.src = u; return; }
      if (!cerHazir) return;
      try {
        var w = cer.contentWindow; if (w.location.hash !== '#' + (D.slayt + 1)) w.location.replace(w.location.href.split('#')[0] + '#' + (D.slayt + 1)); // tam adres: yalnız '#3' dış sayfaya göre çözülür
        setTimeout(video, 60);
      } catch (e) { cer.src = u; }
    }
    /* Öğretmen videoyu oynatınca öğrencide de sessiz oynar (ses tahtadan gelir) ve ders ekranını kaplar.
       Durdurunca kare büyük kalır; video bitince ya da sayfa değişince slayt geri gelir. */
    function video() {
      if (!D || !cer) return; var b, v; try { b = cer.contentDocument; v = b.querySelector('.slide.on video'); } catch (e) {} if (!b) return;
      if (!v) return kapla(b, null);
      if (!v.dataset.cnl) { v.dataset.cnl = '1'; ['loadedmetadata', 'ended', 'error'].forEach(function (x) { v.addEventListener(x, video); }); }
      v.muted = true; var x = D.video;
      if (!x) { if (!v.paused) v.pause(); return kapla(b, null); }
      var sn = x.sn + (x.oynar ? (Date.now() - geldi) / 1000 : 0), sure = v.duration || 0, uzak = Math.abs(v.currentTime - sn) > 1.2;
      if (sure && (sn > sure - 0.3 || (v.ended && !uzak))) { if (!v.paused) v.pause(); return kapla(b, null); }
      kapla(b, sure && !v.error ? v : null); // video henüz inmediyse kara ekran yerine slayt durur
      if (uzak) v.currentTime = sn;
      if (x.oynar && v.paused) { var p = v.play(); if (p) p.catch(function () {}); } else if (!x.oynar && !v.paused) v.pause();
    }
    /* Tarayıcının kendi video tam ekranı öğrencinin dokunuşunu ister ve "ayrıldı" saydırır; video bu yüzden çerçevenin içinde büyütülür */
    function kapla(b, v) {
      kat.classList.toggle('video', !!v);
      var es = b.querySelector('.cnl-tam'); if (es === v) return;
      if (es) { es.classList.remove('cnl-tam'); es.controls = true; }
      if (v) { v.classList.add('cnl-tam'); v.controls = false; } else cer.contentWindow.dispatchEvent(new Event('resize')); // slayt videosuyla yeniden sığdırılır (daSigdir)
    }
    function bitir(m) {
      if (!D) return; D = null; katildi = false; sonDurum = '';
      window.removeEventListener('keydown', tus, true); window.removeEventListener('keyup', tus, true); window.removeEventListener('beforeunload', kapatma);
      document.removeEventListener('contextmenu', sag, true);
      if (navigator.keyboard && navigator.keyboard.unlock) navigator.keyboard.unlock();
      if (document.fullscreenElement === kat) document.exitFullscreen().catch(function () {});
      kapananlar.forEach(function (x) { x.inert = false; }); kapananlar = [];
      document.documentElement.classList.remove('cnl-var'); kat.remove(); kat = cer = null; cerHazir = false;
      if (m) bildir(m);
    }
    /* Odak ve tam ekran değişince kısa bir bekleme: katılırken geçici değişiklikler sayılmasın */
    function degisti() { if (!D) return; kart(); clearTimeout(zd); zd = setTimeout(function () { if (D && katildi) { kart(); if (durumum() !== sonDurum) bak(); } }, 700); }
    ['fullscreenchange', 'visibilitychange'].forEach(function (x) { document.addEventListener(x, degisti); });
    ['blur', 'focus'].forEach(function (x) { window.addEventListener(x, degisti); });
    var gizli = null;
    document.addEventListener('visibilitychange', function () {
      clearTimeout(gizli);
      if (!document.hidden) return bak();
      if (!D) gizli = setTimeout(function () { if (!D && document.hidden) { kanalKapat(); clearTimeout(saat); } }, 60000); // arkadaki boş sekme bağlantı tutmasın
    });
    window.addEventListener('storage', function (e) { if (e.key === 'da_canli_sekme' && katildi && !sahip()) { katildi = false; sonDurum = ''; if (document.fullscreenElement) document.exitFullscreen().catch(function () {}); kart(); } });
    window.addEventListener('pagehide', function () {
      if (!D || !katildi || !sahip() || !tok()) return;
/* Sayfa kapanırken de giden tek yol; form biçimi ön izin isteği (CORS) doğurmaz. Ulaşmazsa 30 saniyede sunucu fark eder. */
      try { navigator.sendBeacon(YEREL ? '/yerel/rpc/ogr_canli' : DA_AYAR.url + '/rest/v1/rpc/ogr_canli?apikey=' + encodeURIComponent(DA_AYAR.key), new URLSearchParams({ p_token: tok(), p_durum: 'kapatti' })); } catch (e) {}
      haber('d');
    });
    bak();
  }

  function bildir(m, kotu) {
    var e = el('cnl-bildiri'); if (e) e.remove();
    e = document.createElement('div'); e.id = 'cnl-bildiri'; e.className = 'cnl-bildiri' + (kotu ? ' k' : ''); e.setAttribute('role', 'status'); e.textContent = m;
    document.body.appendChild(e); setTimeout(function () { e.remove(); }, 7000);
  }

  /* ================================================================ ÖĞRETMEN */
  var AD = { katildi: 'Derste', pencere: 'Tam ekrandan çıktı', arka: 'Başka pencerede', kapatti: 'Dersten ayrıldı', bekliyor: 'Henüz katılmadı', yok: 'Giriş yapmadı' };
  var SIRA = { kapatti: 0, arka: 1, pencere: 2, bekliyor: 3, katildi: 4, yok: 5 };
  function ayrik(d) { return d === 'kapatti' || d === 'arka' || d === 'pencere'; }
  function ogretmen(kod) {
    var D = null, L = [], S = [], HEPSI = [], KR = null, secili = new URLSearchParams(location.search).get('sube') || '', saat = null, acik = false, mesgul = false, hata = '', dug = null, pan = null;
    var gidiyor = false, bekleyen = null, no = 0;
    function slayt() { return Math.max(0, (parseInt(location.hash.slice(1), 10) || 1) - 1); }
    function burada() { return !!D && D.kod === kod; }

    /* S: panelde seçilebilen şubeler, yalnız sol menüdeki kurumun (6.35). Süren ders (D) kurum seçimine bakmaz. */
    function suz(istek) { S = KR ? daKurumSuz(KR, DA.profil, HEPSI, istek) : HEPSI; }
    Promise.all([rpc('ogt_canli_subeler', { p_kod: kod || null }), daKurumGetir(DA.profil)]).then(function (a) {
      var r = a[0]; if (!r) return; HEPSI = r.subeler || []; KR = a[1]; suz(r.ders ? '' : secili);
      if (!r.ders) try { localStorage.removeItem(OGT_ANAHTAR); } catch (e) {}
      if (kod) { if (!HEPSI.length) return; dugmeKur(); }
      if (r.ders) { basladi(r.ders); if (kod && burada()) yolla(); }
      ciz();
    }, function () {});

    function basladi(d) {
      D = d; L = []; try { localStorage.setItem(OGT_ANAHTAR, '1'); } catch (e) {}
      kanalAc(d.sube_id, 'd', function () { clearTimeout(saat); saat = setTimeout(durum, 60); }, function () {});
      durum();
    }
    function bitti(m) { D = null; L = []; clearTimeout(saat); kanalKapat(); try { localStorage.removeItem(OGT_ANAHTAR); } catch (e) {} if (m) bildir(m); ciz(); }
    function durum() {
      clearTimeout(saat); if (!D) return; var id = D.id, n = ++no;
      rpc('ogt_canli_durum', { p_ders: id }).then(function (r) {
        if (!D || D.id !== id || n !== no) return;
        if (!r) return bitti('Ders bitti.');
        var es = {}; L.forEach(function (o) { es[o.id] = o.durum; });
        var giden = r.ogrenciler.filter(function (o) { return es[o.id] === 'katildi' && ayrik(o.durum); });
        L = r.ogrenciler.sort(function (a, b) { return SIRA[a.durum] - SIRA[b.durum]; }); hata = '';
        if (giden.length) bildir(giden.map(function (o) { return o.ad; }).join(', ') + ' dersten ayrıldı', true);
        ciz(); saat = setTimeout(durum, 5000);
      }, function () { if (D && n === no) { hata = 'Bağlantı yok, yeniden deneniyor…'; ciz(); saat = setTimeout(durum, 4000); } });
    }
    function baslat() {
      var s = secili; if (!s || mesgul) return; mesgul = true; hata = ''; ciz();
      rpc('ogt_canli_baslat', { p_sube: s, p_kod: kod, p_slayt: slayt() }).then(function (d) { mesgul = false; basladi(d); haber('h'); videoBak(); ciz(); },
        function (e) { mesgul = false; hata = e.message || 'Başlatılamadı.'; ciz(); });
    }
    function bitir() {
      if (!D || mesgul) return; mesgul = true; ciz();
      rpc('ogt_canli_bitir', { p_ders: D.id }).then(function () { mesgul = false; haber('h'); acik = false; setTimeout(function () { bitti('Ders bitti. Öğrencilerin ekranı serbest.'); }, 150); },
        function () { mesgul = false; hata = 'Bitirilemedi, yeniden dene.'; ciz(); });
    }
    /* Sayfa ve video: aynı anda tek istek gider, arada değişen olursa en sonuncusu yollanır */
    function yolla(v) {
      if (!burada()) return; bekleyen = { p_ders: D.id, p_slayt: slayt(), p_oynar: v ? v.oynar : null, p_sn: v ? v.sn : 0 };
      if (gidiyor) return; gidiyor = true;
      (function git() {
        var b = bekleyen; bekleyen = null;
        rpc('ogt_canli_slayt', b).then(function (o) { if (o) haber('h'); }, function () { if (!bekleyen && D) { bekleyen = b; return new Promise(function (r) { setTimeout(r, 1500); }); } })
          .then(function () { if (bekleyen && D) git(); else gidiyor = false; });
      })();
    }
    function videoHal(v) { return { oynar: !v.paused && !v.ended, sn: v.currentTime }; }
    function videoBak() { var v = document.querySelector('.slide.on video'); if (v && v.currentTime > 0) yolla(videoHal(v)); }

    function dugmeKur() {
      dug = document.createElement('button'); dug.type = 'button'; dug.id = 'cnl-dug'; dug.className = 'cnl-dug tool'; dug.onclick = function () { acik = !acik; ciz(); };
      dugmeKoy();
      document.addEventListener('slide', function () { dugmeKoy(); yolla(); });
      ['play', 'pause', 'seeked'].forEach(function (x) { document.addEventListener(x, function (e) { if (e.target.tagName === 'VIDEO' && e.target.closest('.slide.on')) yolla(videoHal(e.target)); }, true); });
    }
    function dugmeKoy() {
      var fs = el('fs'), ust = document.querySelector('.dr-t-ust>span:last-child');
      if (fs) { if (!dug.isConnected) fs.parentNode.insertBefore(dug, fs.parentNode.firstChild); } else if (ust) ust.insertBefore(dug, ust.firstChild);
    }
    function ciz() {
      if (dug) {
        var g = L.filter(function (o) { return ayrik(o.durum); }).length, k = L.filter(function (o) { return o.durum === 'katildi'; }).length;
        dug.className = 'cnl-dug tool' + (D ? g ? ' kirmizi' : ' canli' : '');
        dug.innerHTML = D ? '<i></i>Derste ' + k + '/' + L.length : 'Dersi başlat';
        dug.setAttribute('aria-expanded', String(acik));
      }
      var goster = kod ? acik : !!D;
      if (!goster) { if (pan) { pan.remove(); pan = null; } return; }
      if (!pan) {
        pan = document.createElement('section'); pan.id = 'cnl-pan'; pan.setAttribute('aria-label', 'Canlı ders'); document.body.appendChild(pan);
        pan.addEventListener('click', function (e) {
          var b = e.target.closest('[data-cn]'); if (!b) return; var t = b.dataset.cn;
          if (t === 'kapat') { acik = false; ciz(); } else if (t === 'baslat') baslat(); else if (t === 'bitir') bitir(); else if (t === 'gec') { secili = D.sube_id; baslat(); }
          else if (t === 'kurum') { daKurumYaz(DA.profil.id, b.dataset.k); KR.id = b.dataset.k; suz(); ciz(); }
        });
        pan.addEventListener('change', function (e) { if (e.target.name === 'cnl-s') { secili = e.target.value; ciz(); } });
      }
      pan.className = 'cnl-pan' + (kod ? '' : ' serit');
      var h = kod ? panel() : serit(); if (pan.dataset.h !== h) { var o = document.activeElement, a = pan.contains(o) ? o.dataset.cn || o.value : null; pan.dataset.h = h; pan.innerHTML = h; if (a) { var y = pan.querySelector('[data-cn="' + a + '"],[value="' + a + '"]'); if (y) y.focus(); } }
    }
    function serit() {
      return '<span><i class="cnl-nk"></i>Ders sürüyor: <b>' + hx(D.sube) + '</b> · ' + hx(D.baslik) + '</span>' + (hata ? '<em>' + hx(hata) + '</em>' : '') + '<span class="cnl-dz"><a class="btn primary" href="' + hx(adres(D.kod, D.sube_id)) + '#' + (D.slayt + 1) + '">Tahtaya dön</a>' +
        '<button type="button" class="btn" data-cn="bitir"' + (mesgul ? ' disabled' : '') + '>Dersi bitir</button></span>';
    }
    function panel() {
      var h = '<header><b>' + (D ? '<i class="cnl-nk"></i>Ders sürüyor · ' + hx(D.sube) : 'Dersi öğrencilerin ekranında başlat') + '</b><button type="button" class="cnl-x" data-cn="kapat" aria-label="Paneli kapat">✕</button></header>';
      if (hata) h += '<p class="cnl-hata" role="alert">' + hx(hata) + '</p>';
      if (!D) {
        if (!S.some(function (s) { return s.id === secili; })) secili = S.length === 1 ? S[0].id : '';
        /* Tahta sayfasında sol menü yok: bu konuda şubesi olan öbür kuruma buradan geçilir, seçim bütün sitede değişir */
        var obur = KR && KR.id ? KR.liste.filter(function (k) { return k.id !== KR.id && HEPSI.some(function (s) { return s.kurum_id === k.id; }); }) : [];
        if (obur.length) h += '<p class="cnl-kr">' + (S.length ? 'Yalnız <b>' + hx(daKurumAd(KR)) + '</b> şubeleri görünüyor.' : 'Bu konuda <b>' + hx(daKurumAd(KR)) + '</b> şuben yok.') +
          obur.map(function (k) { return ' <button type="button" class="btn" data-cn="kurum" data-k="' + hx(k.id) + '">Kurumu değiştir: ' + hx(k.ad) + '</button>'; }).join('') + '</p>';
        if (!S.length) return h;
        return h + '<p>Bu konu öğrencilerin ekranında açılır, sen sayfayı değiştirdikçe onlarda da değişir. Ders bitene kadar sitede başka yere geçemezler.</p>' +
          '<div class="cnl-sb">' + S.map(function (s) { return '<label><input type="radio" name="cnl-s" value="' + hx(s.id) + '"' + (s.id === secili ? ' checked' : '') + '><span><b>' + hx(s.ad) + '</b><small>' + (s.kurum ? hx(s.kurum) + ' · ' : '') + s.acik + '/' + s.ogrenci + ' öğrenci sitede</small></span></label>'; }).join('') + '</div>' +
          '<button type="button" class="btn primary cnl-gn" data-cn="baslat"' + (secili && !mesgul ? '' : ' disabled') + '>' + (mesgul ? 'Başlatılıyor…' : 'Dersi başlat') + '</button>';
      }
      if (!burada()) h += '<p class="cnl-uy">Öğrenciler "' + hx(D.baslik) + '" konusunda. <button type="button" class="btn primary" data-cn="gec"' + (mesgul ? ' disabled' : '') + '>Bu konuya geçir</button></p>';
      return h + (L.length ? '<ul>' + L.map(function (o) { return '<li class="' + o.durum + '"><b>' + hx(o.ad) + '</b><span>' + AD[o.durum] + '</span></li>'; }).join('') + '</ul>' : '<p>Bu şubede öğrenci yok.</p>') +
        '<button type="button" class="btn cnl-gn bitir" data-cn="bitir"' + (mesgul ? ' disabled' : '') + '>Dersi bitir</button>';
    }
  }

  window.daCanli = { ogrenci: ogrenci, ogretmen: ogretmen };
})();
