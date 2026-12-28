/* Ders Atölyesi · Oyun ilerlemesi hesapta (docs/MIMARI.md 6.77; supabase/83_oyun_ilerlemesi.sql, kurye/kurye.js GET|PUT /ilerleme)
   Kod Tuvali, Görev Sahası, Yağmur Ormanı, Turnuva Yolu, Blok Atölyesi ve PolatCraft (tek başına, 84) kaydını localStorage yerine daKayit'ten okur, ona yazar.
   - Giriş yapan (öğrenci ya da personel): kayıt Google Drive'da şifreli durur. Tarayıcıda kalmaz; yalnız gönderilmemiş son değişiklik
     sekme kapanana kadar sessionStorage'dadır.
   - Giriş yoksa, 83 canlıda değilse ya da kuryeye ulaşılamıyorsa: eskisi gibi bu bilgisayarda (localStorage).
   - Öğrenci görünümünde (6.13) hiçbir yere yazılmaz.
   Sayfa: daIlerleme(['da_tuval'], initTuval) — kayıt gelince oyunu başlatır. */
var daKayit = { getItem: function (k) { return localStorage.getItem(k); }, setItem: function (k, v) { localStorage.setItem(k, v); } };
(function () {
  var P = window, ARA = 15000, K = {}, kapaniyor = false, kisi = '', yetkiAl = null, cip = null, cipT = 0;
  try { if (window.parent !== window && window.parent.daSupa && !window.daSupa) P = window.parent; } catch (e) {} // blok.html çerçevesi
  var KURYE = P.daKurye ? P.daKurye() : '';
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  /* blok.html site.css'i yüklemez; biçim bu yüzden burada */
  var bic = document.createElement('style'); bic.textContent = '.ilr-cip{position:fixed;left:12px;bottom:12px;z-index:900;max-width:min(420px,calc(100vw - 24px));padding:8px 14px;border-radius:10px;background:#1d2733;color:#fff;font-size:14px;pointer-events:none}.ilr-cip[hidden]{display:none}.ilr-dug{position:fixed;inset:0;z-index:950;display:grid;place-items:center;padding:16px;background:rgba(15,27,45,.55)}.ilr-dug>div{max-width:460px;padding:22px 24px;border-radius:14px;background:#fff;color:#1d2733}.ilr-dug h2{margin:0 0 8px;font-size:20px}.ilr-dug .btn{min-height:44px;margin-top:8px}'; document.head.appendChild(bic);
  function bilgi(m, kalici) {
    if (!cip) { cip = document.createElement('div'); cip.className = 'ilr-cip'; cip.setAttribute('role', 'status'); document.body.appendChild(cip); }
    clearTimeout(cipT); cip.textContent = m; cip.hidden = !m;
    if (m && !kalici) cipT = setTimeout(function () { cip.hidden = true; }, 2500);
  }
  function sor(baslik, metin, evet, hayir) {
    return new Promise(function (ok) {
      var d = document.createElement('div'); d.className = 'ilr-dug'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', baslik);
      d.innerHTML = '<div><h2>' + esc(baslik) + '</h2><p>' + esc(metin) + '</p><button type="button" class="btn primary" data-c="1">' + esc(evet) + '</button> <button type="button" class="btn" data-c="">' + esc(hayir) + '</button></div>';
      d.addEventListener('click', function (e) { var b = e.target.closest('[data-c]'); if (b) { d.remove(); ok(!!b.dataset.c); } });
      document.body.appendChild(d); d.querySelector('button').focus();
    });
  }
  /* Personel oturumu önce gelir (sol menüyle aynı); yoksa öğrenci jetonu. Hiçbiri yoksa null. */
  function yetki() {
    return P.daSupa().then(function (sb) { return sb.auth.getSession(); }).then(function (r) { return r.data && r.data.session; }, function () { return null; }).then(function (o) {
      if (o) return 'Bearer ' + o.access_token;
      var t = ''; try { t = localStorage.getItem('da_ogr_token') || ''; } catch (e) {}
      return t ? 'Ogrenci ' + t : null;
    });
  }
  function iste(yontem, k, ek, govde, kapan) {
    return yetki().then(function (y) {
      if (!y) { var h = new Error('Oturum yok.'); h.kod = 401; throw h; }
      var bit = window.AbortController ? new AbortController() : null, s = kapan ? 0 : setTimeout(function () { if (bit) bit.abort(); }, yontem === 'GET' ? 10000 : 30000);
      /* Sayfa kapanırken 64 KB'a kadar istek tarayıcı tarafından tamamlanır */
      return fetch(KURYE + '/ilerleme?oyun=' + encodeURIComponent(k.replace(/^da_/, '')) + (ek || ''), { method: yontem, headers: { authorization: y }, body: govde, cache: 'no-store', keepalive: !!kapan && govde.length < 20000, // büyüğü için aşağıda beforeunload sorar
        signal: bit ? bit.signal : undefined })
        .then(function (r) {
          clearTimeout(s);
          if (r.ok) return r;
          return r.json().catch(function () { return {}; }).then(function (d) { var e = new Error(d.hata || ''); e.kod = r.status; throw e; });
        }, function (e) { clearTimeout(s); e.kod = 0; throw e; });
    });
  }
  function tampon(k) { return 'da_ilr_' + k; }
  function tamponYaz(k) { var x = K[k]; try { x.kirli ? sessionStorage.setItem(tampon(k), JSON.stringify({ kisi: kisi, surum: x.surum, v: x.v })) : sessionStorage.removeItem(tampon(k)); } catch (e) {} }

  function gonder(k, kapan) {
    var x = K[k]; clearTimeout(x.t); x.t = 0;
    if (!x.kirli || x.dur) return;
    if (x.yolda) { x.sonra = true; return; }
    var v = x.v; x.yolda = true;
    iste('PUT', k, '&surum=' + x.surum, v, kapan).then(function (r) { return r.json(); }).then(function (d) {
      x.yolda = false; if (x.hata || !/^da_pc_/.test(k)) bilgi('Kaydedildi'); /* oyunun ortasında her kayıtta yazı çıkmasın */
      x.surum = d.surum; x.hata = 0; x.kirli = x.v !== v; tamponYaz(k);
      if (x.kirli) { x.sonra ? gonder(k) : kur(k); } x.sonra = false;
    }, function (e) {
      x.yolda = false; x.sonra = false; x.hata = (x.hata || 0) + 1;
      if (e.kod === 409) { x.dur = true; bizim(k); return; }
      if (e.kod === 413) { x.dur = true; bilgi('Bu çalışma hesaba sığmayacak kadar büyüdü; son değişiklikler kaydedilmiyor.', true); return; }
      if (e.kod === 401 || e.kod === 403) { x.dur = true; bilgi('Oturumun kapandı, son değişiklikler kaydedilmedi. Yeniden giriş yap.', true); return; }
      bilgi('Kaydedilemedi, yeniden denenecek. Sayfayı kapatma.', true); kur(k, Math.min(ARA * x.hata, 60000));
    });
  }
  function kur(k, ms) { var x = K[k]; if (!x.t) x.t = setTimeout(function () { x.t = 0; gonder(k); }, ms || ARA); }
  /* Sayfa yenilenirken yola çıkan kayıt sonradan ulaşmış olabilir: sunucudaki, bu sekmenin kendi yazdığıysa sorulmaz */
  function bizim(k) {
    var x = K[k];
    iste('GET', k).then(function (r) { return r.text().then(function (v) {
      if (v !== x.v && v !== x.ilk) { cakisma(k); return; }
      x.surum = +r.headers.get('x-surum') || 0; x.dur = false; x.kirli = v !== x.v; tamponYaz(k); gonder(k);
    }); }).catch(function () { x.dur = false; kur(k); });
  }
  function cakisma(k) {
    var x = K[k];
    sor('Çalışman başka yerde de açık', 'Başka bir bilgisayarda ya da sekmede bu çalışmaya yeni kayıt yapılmış. Hangisi kalsın?', 'Oradaki kalsın', 'Buradaki kalsın').then(function (orada) {
      if (orada) { x.kirli = false; tamponYaz(k); kapaniyor = false; K = {}; daKayit = { getItem: function () { return null; }, setItem: function () {} }; location.reload(); return; }
      iste('GET', k).then(function (r) { x.surum = +r.headers.get('x-surum') || 0; x.dur = false; gonder(k); }, function () { x.dur = false; bilgi('Kaydedilemedi, yeniden denenecek. Sayfayı kapatma.', true); kur(k); });
    });
  }
  function bellek(k) { return { getItem: function (a) { return K[a] ? K[a].v : null; }, setItem: function (a, v) {
    var x = K[a] || (K[a] = { v: null, surum: 0 }); v = String(v);
    if (x.v === v) return;
    x.v = v; if (k) return; // öğrenci görünümü: yalnız bellekte
    x.kirli = true; tamponYaz(a); kapaniyor ? gonder(a, true) : kur(a);
  }, simdi: function () { if (!k) Object.keys(K).forEach(function (a) { gonder(a); }); } }; } // simdi: oyundan çıkınca beklemeden gönder
  function hepsi() { kapaniyor = true; Object.keys(K).forEach(function (k) { gonder(k, true); }); }
  function yerel(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  /* Boş açılıp kapanan oyunun kaydı "çalışma" sayılmaz; boşuna sorulmasın */
  function dolu(k, v) {
    try {
      var d = JSON.parse(v) || {}, n = function (o) { return o && typeof o === 'object' ? Object.keys(o).length : 0; };
      if (/^da_blok_/.test(k)) return (d.kuklalar || []).concat(d.sahne || {}).some(function (s) { return n((s.bloklar || {}).blocks && s.bloklar.blocks.blocks) > 0; });
      if (/^da_pc_/.test(k)) return n(d.d) + n(d.e) + n(d.g) + (d.xp || 0) > 0;
      return n(d.ok) + n(d.mac) + n(d.bitti) + n(d.soru) + n(d.defter) > 0 || n(d.p) > 1;
    } catch (e) { return false; }
  }
  function eskiler(L) {
    var E = L.filter(function (k) { var v = yerel(k); return v && v !== K[k].v && dolu(k, v); });
    try { if (!E.length || sessionStorage.getItem('da_ilr_hayir') === kisi) return; } catch (e) { return; }
    var var1 = E.some(function (k) { return K[k].v; });
    return sor('Bu bilgisayarda kayıtlı bir çalışma var', var1 ? 'Hesabında da kayıtlı çalışman var. Bu bilgisayardaki senin mi, hesabındakinin yerine geçsin mi?'
      : 'Sana aitse hesabına alalım, her bilgisayarda kaldığın yerden sürdür. Senin değilse dokunma.', var1 ? 'Evet, bunu kullan' : 'Evet, benim', var1 ? 'Hayır, hesabımdaki kalsın' : 'Hayır, benim değil').then(function (e) {
      if (!e) { try { sessionStorage.setItem('da_ilr_hayir', kisi); } catch (x) {} return; }
      E.forEach(function (k) { K[k].v = yerel(k); K[k].kirli = true; K[k].eski = true; tamponYaz(k); });
      /* Bilgisayardaki kopya, hesaba ulaştığı görülünce silinir */
      return Promise.all(E.map(function (k) { var v = K[k].v; return iste('PUT', k, '&surum=' + K[k].surum, v).then(function (r) { return r.json(); }).then(function (d) { K[k].surum = d.surum; K[k].kirli = false; tamponYaz(k); localStorage.removeItem(k); }, function () { kur(k); }); }));
    });
  }

  window.daIlerleme = function (L, basla) {
    var gor = P.daGorunumAktif && P.daGorunumAktif() || L.some(function (k) { return /^da_blok_(gor-|oynat)/.test(k); });
    if (gor) { daKayit = bellek(true); basla(); return; }
    if (!KURYE || !P.daSupa || (P.daYerel && P.daYerel())) { basla(); return; }
    yetki().then(function (y) {
      if (!y) return;
      return Promise.all(L.map(function (k) {
        return iste('GET', k).then(function (r) { return r.text().then(function (v) { return { k: k, v: v || null, surum: +r.headers.get('x-surum') || 0, kisi: r.headers.get('x-kisi') || '' }; }); });
      })).then(function (S) {
        kisi = S[0].kisi;
        S.forEach(function (s) {
          var x = K[s.k] = { v: s.v, surum: s.surum }, b = null;
          try { b = JSON.parse(sessionStorage.getItem(tampon(s.k)) || 'null'); } catch (e) {}
          if (b && b.kisi === kisi && b.surum === s.surum && b.v) { x.v = x.ilk = b.v; x.kirli = true; kur(s.k, 2000); } else tamponYaz(s.k);
        });
        return eskiler(L);
      }).then(function () {
        daKayit = bellek(false);
        addEventListener('pagehide', hepsi); addEventListener('pageshow', function () { kapaniyor = false; });
        document.addEventListener('visibilitychange', function () { if (document.hidden) { hepsi(); setTimeout(function () { kapaniyor = false; }); } }); // oyunların kendi saklaması bizden sonra çalışır
        /* Büyük kayıt kapanan sayfadan yetişmez: gönderilmemişse tarayıcı "çıkılsın mı" diye sorar, o arada gider */
        addEventListener('beforeunload', function (e) { if (Object.keys(K).some(function (k) { return K[k].kirli && !K[k].dur && K[k].v.length >= 20000; })) { hepsi(); kapaniyor = false; e.preventDefault(); e.returnValue = ''; } });
      }, function (e) {
        K = {}; if (e.kod !== 404 && e.kod !== 401 && e.kod !== 403) bilgi('Hesabına ulaşılamadı. Çalışman şimdilik bu bilgisayarda duruyor.', true);
      });
    }).catch(function () {}).then(function () { basla(); });
  };
})();
