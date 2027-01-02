/* Ders Atölyesi · Canlı ders (SQL 60, docs/MIMARI.md 6.47)
   Öğretmen tahta sayfasında "Dersi başlat" der; konu şubedeki öğrencilerin ekranını kaplar ve öğretmenle birlikte ilerler.
   - site.js yalnız gerekince yükler (daCanliYukle): girişli öğrencide her sayfada; öğretmende tahta sayfasında ve ders sürerken.
   - Hal her zaman veritabanından okunur (ogr_canli / ogt_canli_durum). Realtime 'ders:<şube>' kanalından yalnız haber gider:
     h = yeni hal var, c = kalem ya da kura değişti (öğretmen), d = durumum değişti (öğrenci). Kanal kurulamazsa yoklama sürer.
   - Öğrencideki sunum, tahta sayfasının kendisidir: iframe içinde &izle=1 ile açılır, dokunulamaz.
   - Kalem ve kura (SQL 77): öğretmende tahtaYolla, öğrencide cizim ve kura. Çizim varken öğrencideki çerçeve öğretmenin ekran
     ölçüsünde açılıp küçültülür; slayt iki tarafta aynı dizilir, çizim yerinden kaymaz.
   - Tarayıcı bir sitenin pencereyi kapatmayı ya da küçültmeyi yasaklamasına izin vermez. Yapılan: tam ekran, tuş kilidi
     (Chrome/Edge), kapatırken soru ve öğretmenin ekranında ayrılanın adı. */
(function () {
  var KAN = null, KC = null, KHATA = 0, KBEK = 0, OGT_ANAHTAR = 'da_canli_ogt';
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

  function kanalAc(sube, isler, durum, sabir) { /* isler: {olay adı: ne yapılacağı} */
    if (KAN && KAN.sube === sube) return; kanalKapat();
    if (YEREL) {
      var y = KAN = { sube: sube, acik: false }, es0 = y.es = new EventSource('/yerel/olay');
      var hal = function (a) { if (KAN === y && y.acik !== a) { y.acik = a; durum(a); } };
      es0.onopen = function () { hal(true); }; es0.onerror = function () { hal(false); };
      Object.keys(isler).forEach(function (o) { es0.addEventListener(o, function () { if (KAN === y) isler[o](); }); });
      return;
    }
    if (!window.supabase || Date.now() < KBEK) return;
    /* Kanal ayrı ve oturumsuz istemciyle açılır: kişinin oturum anahtarı yenilenirken ya da süresi dolunca ders kopmaz */
    try { KC = KC || window.supabase.createClient(DA_AYAR.url, DA_AYAR.key, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: 'da-canli-kanal' } }); } catch (e) { return; }
    var k = KAN = { sube: sube, acik: false };
    k.c = KC.channel('ders:' + sube, { config: { broadcast: { self: false } } });
    Object.keys(isler).forEach(function (o) { k.c.on('broadcast', { event: o }, function () { if (KAN === k) isler[o](); }); });
    k.c.subscribe(function (st) { if (KAN !== k) return; var es = k.acik; k.acik = st === 'SUBSCRIBED'; if (k.acik && k.bekleyen) { haber(k.bekleyen); k.bekleyen = ''; } if (es !== k.acik) durum(k.acik);
      /* Yayın sunucusunda yer yoksa (ücretsizde 200 bağlantı) üst üste denenmez: bağlantı bırakılır, 5-10 dakika (ders sürerken 1-2) sonra yeniden denenir. Arada yoklama yürür. */
      if (k.acik) KHATA = 0; else if (sabir && /^(CHANNEL_ERROR|TIMED_OUT)$/.test(st) && ++KHATA >= 3) { KHATA = 0; KBEK = Date.now() + sabir() * (1 + Math.random()); kanalKapat(); try { KC.realtime.disconnect(); } catch (e) {} } });
  }
  function kanalKapat() { if (KAN) { var c = KAN.c, e0 = KAN.es; KAN = null; if (e0) { e0.close(); return; } try { KC.removeChannel(c); } catch (e) {} } }
  window.daCanliHaber = function (ad) { haber(ad); };
  function haber(ad) { if (!KAN || YEREL) return; /* yerelde haberi program verir */ if (KAN.acik) KAN.c.send({ type: 'broadcast', event: ad, payload: {} }); else if (KAN.bekleyen !== 'h') KAN.bekleyen = ad; }

  /* ================================================================ ÖĞRENCİ */
  function ogrenci() {
    var D = null, geldi = 0, basarili = Date.now(), katildi = false, sonDurum = '', saat = null, ucus = false, yine = false, dur = false;
    var T = bosTahta(), kat = null, cer = null, cerHazir = false, benim = Math.random().toString(36).slice(2), zd = null, kapananlar = [];
    var tamVar = !!(document.fullscreenEnabled && document.documentElement.requestFullscreen);

    function tok() { return YEREL ? 'yerel' : oku('da_ogr_token'); }
    function sahip() { return oku('da_canli_sekme') === benim; }
    function durumum() {
      if (!katildi) return null;
      if (document.hidden || !document.hasFocus()) return 'arka';
      return tamVar && document.fullscreenElement !== kat ? 'pencere' : 'katildi';
    }
    function sonra(ms) { clearTimeout(saat); if (!dur) saat = setTimeout(bak, ms); return ms; }
    function ara() {
      var a = KAN && KAN.acik; /* kanal açıkken de seyrek yoklanır: öğretmenin haberi ulaşmayabilir */
      return D ? daAra(a ? 8000 : 4000, 20000) : daAra(a ? 40000 : 15000, 90000); // derste en çok 26 sn: 30 saniye ses gelmeyen öğrenci ayrıldı sayılır (6.93)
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
        if (r && !YEREL) { if (r.arama) document.dispatchEvent(new Event('da-arama')); }
        if (yine) bak(); else { var ms = sonra(ara()); window.DA_CANLI_GEC = r && !YEREL && r.arama !== undefined ? Date.now() + ms + 15000 : 0; } // ses.js bu süre içinde ayrıca sormaz
      }, function (e) {
        ucus = false; if (yokMu(e)) { dur = true; return; }
        /* Bağlantı kesildi: sunum ekranda kalır; 3 dakikada dönmezse öğrenci kilitli kalmasın */
        if (D) { pil('Bağlantı yok, yeniden deneniyor…'); if (Date.now() - basarili > 180000) bitir('İnternet bağlantısı koptu.'); }
        sonra(daAra(4000, 20000));
      });
    }
    function uygula(r) {
      if (!r) { bitir(); return; }
      if (r.kanal) kanalAc(r.kanal, { h: function () { clearTimeout(saat); saat = setTimeout(bak, 30 + Math.random() * 250); }, c: function () { if (D && !document.hidden) tahtaBak(); }, a: function () { document.dispatchEvent(new Event('da-arama')); } }, function (acik) { if (acik) bak(); else sonra(daAra(3000, 15000)); }, function () { return D ? 60000 : 300000; });
      if (!r.ders) { if (D) bitir('Ders bitti. Teşekkürler!'); return; }
      if (r.kalan_sn > 0 && katildi) try { localStorage.setItem('da_ogr_bitis', oku('da_ogr_bas') + '|' + (Date.now() + r.kalan_sn * 1000)); } catch (e) {}
      var es = D; D = r.ders; geldi = Date.now();
      if (!es || es.id !== D.id) { katildi = false; sonDurum = ''; T = bosTahta(); }
      if (!kat) kur();
      pil(); sunum(es && es.kod === D.kod); kart();
      if (D.tahta !== undefined && T.anahtar !== D.tahta + '|' + D.slayt + '|' + D.kod) tahtaBak();
    }

    /* ---------- katman */
    function kur() {
      kat = document.createElement('div'); kat.id = 'da-canli'; kat.className = 'cnl'; kat.setAttribute('role', 'dialog'); kat.setAttribute('aria-modal', 'true'); kat.setAttribute('aria-label', 'Canlı ders');
      kat.innerHTML = '<iframe title="Ders sunumu" tabindex="-1" inert></iframe><div class="cnl-pil" role="status"></div>' +
        '<div class="kpanel cnl-kura" hidden><div class="kbox"><div class="thead"><b>Kura</b></div><div class="knum" aria-live="polite">?</div><div class="kdone"></div></div></div><div class="cnl-ort"><div class="cnl-kart"></div></div>';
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
        setTimeout(function () { cizim(); video(); }, 60);
      } catch (e) { cer.src = u; }
    }

    /* ---------- tahtadaki kalem ve kura (77) */
    function bosTahta() { return { anahtar: '', son: 0, nes: {}, liste: [], ucus: false, yine: false }; }
    /* Yalnız elde olmayan çizgiler istenir (p_bilinen). Aynı anda tek istek gider: yavaş ağda ara haller atlanır, son hal gelir. */
    function tahtaBak() {
      var t = T, kod = D && D.kod; if (!D || t.yok) return; if (t.ucus) { t.yine = true; return; }
      t.ucus = true; t.yine = false; var bas = t.son;
      rpc('ogr_canli_tahta', { p_token: tok(), p_bilinen: bas }).then(function (r) {
        t.ucus = false; if (t !== T || !D) return; if (!r) return;
        r.yeni.forEach(function (o) { t.nes[o.no] = o; t.son = Math.max(t.son, o.no); });
        var kalan = {}, eksik = false; r.sira.forEach(function (n) { if (t.nes[n]) kalan[n] = t.nes[n]; else eksik = true; });
        if (eksik && bas) { t.nes = {}; t.son = 0; return tahtaBak(); }
        t.nes = kalan; t.liste = r.sira.map(function (n) { return kalan[n]; }).filter(Boolean);
        t.anahtar = r.surum + '|' + r.slayt + '|' + kod; t.slayt = r.slayt; t.kod = kod; t.ekran = r.ekran;
        cizim(); video(); kura(r.kura); if (t.yine) tahtaBak();
      }, function (e) { t.ucus = false; if (yokMu(e)) t.yok = true; });
    }
    function cizili() { return !!(D && T.liste.length && T.ekran && T.slayt === D.slayt && T.kod === D.kod); }
    function cizim() {
      if (!cer || !cerHazir) return; var b = cer.contentDocument, w = cer.contentWindow, st = b.querySelector('.stage'), tv = b.getElementById('cnl-ciz'), e = T.ekran, v = cizili();
      if (!st) return;
      if (!v) {
        if (tv) tv.remove();
        if (cer.style.width) { cer.style.cssText = ''; st.style.cssText = ''; w.dispatchEvent(new Event('resize')); }
        return;
      }
      if (!w.daKalemIc) { kalemGetir(b); return; }
      /* Çerçeve öğretmenin penceresi kadardır; yalnız slayt alanı (stage) görünür ve ekrana sığacak kadar küçülür */
      var W = kat.clientWidth, H = kat.clientHeight, s = Math.min(W / e.sg, H / e.sh);
      var c1 = 'max-width:none;max-height:none;width:' + e.g + 'px;height:' + e.h + 'px;transform-origin:0 0;transform:translate(' + (W - e.sg * s) / 2 + 'px,' + ((H - e.sh * s) / 2 - e.sy * s) + 'px) scale(' + s + ');clip-path:inset(' + e.sy + 'px 0px ' + Math.max(0, e.h - e.sy - e.sh) + 'px 0px)';
      if (cer.dataset.yer !== c1 || !cer.style.width) {
        cer.dataset.yer = c1; cer.style.cssText = c1; st.style.cssText = 'position:absolute;left:0;top:' + e.sy + 'px;width:' + e.sg + 'px;height:' + e.sh + 'px;flex:none';
        w.dispatchEvent(new Event('resize'));
      }
      if (!tv) { tv = b.createElement('canvas'); tv.id = 'cnl-ciz'; tv.className = 'pencv'; st.appendChild(tv); }
      var o = Math.min(2, s * (window.devicePixelRatio || 1)), k = Math.min(e.sg / e.g0, e.sh / e.h0), c = tv.getContext('2d');
      tv.style.width = e.sg + 'px'; tv.style.height = e.sh + 'px'; tv.width = Math.round(e.sg * o); tv.height = Math.round(e.sh * o); // ölçü yazılınca tuval silinir
      c.setTransform(o * k, 0, 0, o * k, o * (e.sg / 2 - e.g0 / 2 * k), o * (e.sh / 2 - e.h0 / 2 * k));
      T.liste.forEach(function (n) { try { w.daKalemIc.ciz(c, n); } catch (x) {} });
    }
    function kalemGetir(b) {
      if (b.getElementById('cnl-kalem')) return;
      var x = b.createElement('script'); x.id = 'cnl-kalem'; x.src = b.querySelector('script[src*="js/site.js"]').src.replace('js/site.js', 'js/kalem.js');
      x.onload = function () { cizim(); video(); }; x.onerror = function () { x.remove(); }; b.head.appendChild(x);
    }
    /* Kura: öğretmendeki kutunun aynısı, düğmesiz ve sessiz. Yeni çekilişte adlar döner, tahtadakiyle aynı adda durur. */
    var KS = { cek: 0, saat: null };
    function kura(k) {
      var p = kat.querySelector('.cnl-kura'), n = p.querySelector('.knum'), l = p.querySelector('.kdone');
      if (!k) { clearTimeout(KS.saat); KS = { cek: 0, saat: null }; p.hidden = true; n.textContent = '?'; return; }
      var don = k.cek && k.cek !== KS.cek, sure = (k.isim ? 2000 : 700) - k.gecen, acik = !p.hidden; p.hidden = false;
      p.querySelector('.kbox').classList.toggle('isimli', k.isim);
      var iz = JSON.stringify([k.cek, k.goster, k.cekilen]); if (acik && iz === KS.iz) return; // kura aynı, yalnız çizim değişmiş
      clearTimeout(KS.saat); KS = { cek: k.cek, saat: null, iz: iz };
      function yaz(bitti) {
        n.textContent = k.goster == null ? '?' : k.goster; n.className = 'knum' + (k.isim && k.goster != null ? ' kad' : '') + (bitti ? ' kcikti' : '');
        l.innerHTML = k.cekilen.length ? '<b class="kbas">Çekilenler (' + k.cekilen.length + ')</b><ol class="kliste">' + k.cekilen.map(function (x) { return '<li>' + hx(x) + '</li>'; }).join('') + '</ol>' : '';
      }
      if (!don || sure < 250 || k.havuz.length < 2) return yaz(don && acik);
      var son = Date.now() + sure; n.className = 'knum spin' + (k.isim ? ' kad' : '');
      (function dondur() {
        var kal = son - Date.now(); if (kal <= 0) { KS.saat = null; return yaz(true); }
        n.textContent = k.havuz[Math.floor(Math.random() * k.havuz.length)]; KS.saat = setTimeout(dondur, Math.min(kal, 45 + 130 * Math.pow(1 - kal / sure, 2)));
      })();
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
      kapla(b, sure && !v.error && !cizili() ? v : null); // video henüz inmediyse kara ekran yerine slayt durur; üstünde çizim varsa tahtanın aynısı görünür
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
      if (!D) return; D = null; katildi = false; sonDurum = ''; clearTimeout(KS.saat); KS = { cek: 0, saat: null }; T = bosTahta();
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
    window.addEventListener('resize', function () { if (D) cizim(); });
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
      kanalAc(d.sube_id, { d: function () { clearTimeout(saat); saat = setTimeout(durum, 60); } }, function () {});
      durum(); tahtaBasla();
    }
    function bitti(m) { D = null; L = []; tahtaBirak(); clearTimeout(saat); kanalKapat(); try { localStorage.removeItem(OGT_ANAHTAR); } catch (e) {} if (m) bildir(m); ciz(); }
    function durum() {
      clearTimeout(saat); if (!D) return; var id = D.id, n = ++no;
      rpc('ogt_canli_durum', { p_ders: id }).then(function (r) {
        if (!D || D.id !== id || n !== no) return;
        if (!r) return bitti('Ders bitti.');
        var es = {}; L.forEach(function (o) { es[o.id] = o.durum; });
        var giden = r.ogrenciler.filter(function (o) { return es[o.id] === 'katildi' && ayrik(o.durum); });
        L = r.ogrenciler.sort(function (a, b) { return SIRA[a.durum] - SIRA[b.durum]; }); hata = '';
        if (giden.length) bildir(giden.map(function (o) { return o.ad; }).join(', ') + ' dersten ayrıldı', true);
        ciz(); saat = setTimeout(durum, daAra(5000, 20000));
      }, function () { if (D && n === no) { hata = 'Bağlantı yok, yeniden deneniyor…'; ciz(); saat = setTimeout(durum, daAra(4000, 20000)); } });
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
    /* ---------- kalem ve kura (77): tahtadaki hâl js/site.js DA_TAHTA'dan okunur, değiştikçe yollanır */
    /* Aynı anda tek istek gider, iki istek arası en az ara ms'dir; arada değişen olursa yalnız sonuncusu yollanır.
       yolla: değişen yoksa null, varsa isteğin sözü. */
    function kuyruk(ara, yolla) {
      var bekle = null, gidiyor = false, yine = false, an = 0, dur = false;
      function iste() { if (dur) return; if (gidiyor) yine = true; else if (!bekle) bekle = setTimeout(git, Math.max(ara ? 60 : 0, an + ara - Date.now())); }
      function git() {
        bekle = null; if (dur) return; var p = yolla(); if (!p) return; gidiyor = true; yine = false; an = Date.now();
        p.then(function (o) { if (o) haber('c'); return 0; }, function (e) { if (yokMu(e)) dur = true; return e && e.code ? 0 : 1500; }) // kodu olmayan hata: bağlantı koptu
          .then(function (ms) { gidiyor = false; if (dur) return; if (ms) bekle = setTimeout(git, ms); else if (yine) iste(); });
      }
      return { iste: iste, birak: function () { dur = true; clearTimeout(bekle); } };
    }
    var KQ = null, CQ = null;
    function tahtaBirak() { if (KQ) { KQ.birak(); CQ.birak(); KQ = CQ = null; } if (window.DA_TAHTA) { DA_TAHTA.dinle = null; DA_TAHTA.ders = ''; } }
    function tahtaBasla() {
      var A = window.DA_TAHTA, id = D.id; tahtaBirak(); if (!A || !burada() || D.tahta === undefined) return; // 77 kurulu değilse eskisi gibi
      /* D.tahta > 0: sayfa yenilendi, öğrencide eski çizim ya da kura kalmış olabilir; ilk iş boş hâl yollanır */
      var no = Date.now(), giden = new Map(), surenIz = '', surenNo = 0, iz = D.tahta ? '' : 'bos', kiz = D.tahta ? '' : 'null';
      KQ = kuyruk(0, function () {
        var k = A.kura(), y = JSON.stringify(k && [k.goster, k.cek, k.cekilen, k.havuz, k.n]); if (y === kiz) return null;
        return rpc('ogt_canli_kura', { p_ders: id, p_kura: k }).then(function (o) { if (o) kiz = y; return o; });
      });
      CQ = kuyruk(500, function () {
        if (!burada()) return null;
        var fs = document.fullscreenElement, h = A.kalem && !(fs && fs.tagName === 'VIDEO') ? A.kalem.anlik() : { nes: [] }; // tarayıcının video tam ekranında kalem tahtada da görünmez
        var sira = [], yeni = [], yg = new Map(), sn = h.suren ? JSON.stringify(h.suren) : '', st = document.querySelector('.stage').getBoundingClientRect(), sl = slayt();
        h.nes.forEach(function (o) { var n = giden.get(o); if (!n) { n = ++no; yeni.push(paket(o, n)); } yg.set(o, n); sira.push(n); });
        if (sn) { if (sn !== surenIz) { surenNo = ++no; yeni.push(paket(h.suren, surenNo)); } sira.push(surenNo); }
        var ek = sira.length ? { g: innerWidth, h: innerHeight, sy: st.top, sg: st.width, sh: st.height, g0: h.g0, h0: h.h0 } : null, y = ek ? sl + JSON.stringify(ek) + sira : 'bos';
        if (y === iz) return null;
        return rpc('ogt_canli_cizim', { p_ders: id, p_slayt: sl, p_ekran: ek, p_sira: sira, p_yeni: yeni }).then(function (o) {
          if (o === 'eksik') { giden = new Map(); surenIz = iz = ''; CQ.iste(); } else if (o) { giden = yg; surenIz = sn; iz = y; }
          return o;
        });
      });
      A.ders = D.sube_id; A.dinle = function (ne) { (ne === 'kura' ? KQ : CQ).iste(); }; KQ.iste(); CQ.iste();
    }
    /* Nesne küçültülür: elle çizilenin noktaları 3 pikselden sık gitmez */
    function paket(o, no) {
      var y = { no: no }, k; for (k in o) y[k] = o[k]; if (!o.n) return y;
      var son = null, el = o.t === 'ciz', kat = el ? 1 : 10; y.n = [];
      o.n.forEach(function (p, i) { if (el && son && i < o.n.length - 1 && Math.hypot(p[0] - son[0], p[1] - son[1]) < 3) return; son = p; y.n.push([Math.round(p[0] * kat) / kat, Math.round(p[1] * kat) / kat]); });
      return y;
    }
    function videoHal(v) { return { oynar: !v.paused && !v.ended, sn: v.currentTime }; }
    function videoBak() { var v = document.querySelector('.slide.on video'); if (v && v.currentTime > 0) yolla(videoHal(v)); }

    function dugmeKur() {
      dug = document.createElement('button'); dug.type = 'button'; dug.id = 'cnl-dug'; dug.className = 'cnl-dug tool'; dug.onclick = function () { acik = !acik; ciz(); };
      dugmeKoy();
      document.addEventListener('slide', function () { dugmeKoy(); yolla(); });
      document.addEventListener('fullscreenchange', function () { setTimeout(function () { if (CQ) CQ.iste(); }, 300); });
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
