/* Ders Atölyesi · Satranç (satranc.html, SQL 49, docs/MIMARI.md 6.44)
   - Öğrenci (da_ogr_token): sınıf arkadaşını çağırır, iki ekranda canlı oynar. Hamleyi sunucu denetler (ogr_satranc_hamle).
   - Personel: gördüğü şubelerin oyunlarını izler (ogt_satranc, ogt_satranc_bak), oynayamaz.
   - Herkes: aynı ekranda iki kişi (tahta, tek bilgisayar). Yalnız bu tarayıcıda durur, sunucuya gitmez.
   daSatranc motoru 49'daki satranc_* işlevleriyle aynı kuralı uygular; ikisi birlikte değişir. */

/* ---------- Kurallar. Hal: {t: 64 harf (a8..h1), s: 'w'|'b', r: rok, e: geçerken karesi|null, y: yarım hamle, h: hamleler, g: konumlar} */
var daSatranc = (function () {
  var CAPRAZ = [[-1, -1], [-1, 1], [1, -1], [1, 1]], DUZ = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  var AT = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
  function beyaz(c) { return c !== '.' && c === c.toUpperCase(); }
  function ic(y, x) { return y >= 0 && y < 8 && x >= 0 && x < 8; }
  function koy(t, i, c) { return t.slice(0, i) + c + t.slice(i + 1); }
  function kare(a) { return (8 - +a[1]) * 8 + a.charCodeAt(0) - 97; }
  function ad(i) { return 'abcdefgh'[i % 8] + (8 - Math.floor(i / 8)); }
  function saldiri(t, k, renk) {
    var s = Math.floor(k / 8), x = k % 8, w = renk === 'w';
    function tas(c) { return w ? c : c.toLowerCase(); }
    var y = s + (w ? 1 : -1);
    if (ic(y, x - 1) && t[y * 8 + x - 1] === tas('P')) return true;
    if (ic(y, x + 1) && t[y * 8 + x + 1] === tas('P')) return true;
    if (AT.some(function (d) { return ic(s + d[0], x + d[1]) && t[(s + d[0]) * 8 + x + d[1]] === tas('N'); })) return true;
    function isin(yonler, taslar) {
      return yonler.some(function (d) {
        for (var a = s + d[0], b = x + d[1], n = 1; ic(a, b); a += d[0], b += d[1], n++) {
          var c = t[a * 8 + b];
          if (c !== '.') return c === tas(taslar) || c === tas('Q') || (n === 1 && c === tas('K'));
        }
        return false;
      });
    }
    return isin(CAPRAZ, 'B') || isin(DUZ, 'R');
  }
  function sahta(t, renk) { return saldiri(t, t.indexOf(renk === 'w' ? 'K' : 'k'), renk === 'w' ? 'b' : 'w'); }
  function uygula(t, f, h, terfi) {
    var c = t[f], P = c.toUpperCase(), v = koy(koy(t, f, '.'), h, c), sat = Math.floor(h / 8);
    if (P === 'P') {
      if (f % 8 !== h % 8 && t[h] === '.') v = koy(v, Math.floor(f / 8) * 8 + h % 8, '.');
      if (sat === 0 || sat === 7) v = koy(v, h, c === 'P' ? (terfi || 'q').toUpperCase() : (terfi || 'q'));
    } else if (P === 'K' && Math.abs(f - h) === 2) {
      v = h > f ? koy(koy(v, f + 3, '.'), f + 1, t[f + 3]) : koy(koy(v, f - 4, '.'), f - 1, t[f - 4]);
    }
    return v;
  }
  /* f karesindeki taşın gidebileceği kareler */
  function gidis(d, f) {
    var t = d.t, c = t[f], w = d.s === 'w', s = Math.floor(f / 8), x = f % 8, l = [];
    if (c === '.' || beyaz(c) !== w) return l;
    function dene(y, k) { if (!ic(y, k)) return; var h = y * 8 + k; if (t[h] === '.' || beyaz(t[h]) !== w) l.push(h); }
    function kay(yonler) {
      yonler.forEach(function (m) {
        for (var a = s + m[0], b = x + m[1]; ic(a, b); a += m[0], b += m[1]) { dene(a, b); if (t[a * 8 + b] !== '.') break; }
      });
    }
    var P = c.toUpperCase();
    if (P === 'P') {
      var y = s + (w ? -1 : 1);
      if (ic(y, x) && t[y * 8 + x] === '.') {
        l.push(y * 8 + x);
        if (s === (w ? 6 : 1) && t[(2 * y - s) * 8 + x] === '.') l.push((2 * y - s) * 8 + x);
      }
      [x - 1, x + 1].forEach(function (k) { if (!ic(y, k)) return; var h = y * 8 + k; if (h === d.e || (t[h] !== '.' && beyaz(t[h]) !== w)) l.push(h); });
    } else if (P === 'N') AT.forEach(function (m) { dene(s + m[0], x + m[1]); });
    else if (P === 'K') {
      CAPRAZ.concat(DUZ).forEach(function (m) { dene(s + m[0], x + m[1]); });
      var dus = w ? 'b' : 'w';
      if (d.r.indexOf(w ? 'K' : 'k') >= 0 && t.substr(f + 1, 2) === '..' && !saldiri(t, f, dus) && !saldiri(t, f + 1, dus)) l.push(f + 2);
      if (d.r.indexOf(w ? 'Q' : 'q') >= 0 && t.substr(f - 3, 3) === '...' && !saldiri(t, f, dus) && !saldiri(t, f - 1, dus)) l.push(f - 2);
    } else kay(P === 'B' ? CAPRAZ : P === 'R' ? DUZ : CAPRAZ.concat(DUZ));
    return l.filter(function (h) { return !sahta(uygula(t, f, h), d.s); });
  }
  function hamleVar(d) { for (var i = 0; i < 64; i++) if (d.t[i] !== '.' && gidis(d, i).length) return true; return false; }
  function yetersiz(t) {
    var v = t.replace(/[.Kk]/g, '').toUpperCase(), r = {};
    if (v === '' || v === 'N' || v === 'B') return true;
    if (/[^B]/.test(v)) return false;
    for (var i = 0; i < 64; i++) if (t[i].toUpperCase() === 'B') r[(Math.floor(i / 8) + i % 8) % 2] = 1;
    return Object.keys(r).length === 1;
  }
  function konum(d) { return d.t + d.s + d.r + (d.e == null ? '-' : d.e); }
  function bas() { var d = { t: 'rnbqkbnrpppppppp' + '.'.repeat(32) + 'PPPPPPPPRNBQKBNR', s: 'w', r: 'KQkq', e: null, y: 0, h: [], sonuc: null, sebep: null }; d.g = [konum(d)]; return d; }
  /* Hamleyi uygular, yeni hal döner; kurala uymuyorsa null */
  function oyna(d, u) {
    var f = kare(u), h = kare(u.slice(2)), c = d.t[f], P = c.toUpperCase(), sat = Math.floor(h / 8);
    if (d.sonuc || gidis(d, f).indexOf(h) < 0 || (P === 'P' && (sat === 0 || sat === 7)) !== (u.length === 5)) return null;
    var n = { t: uygula(d.t, f, h, u[4]), s: d.s === 'w' ? 'b' : 'w', r: d.r, e: null, h: d.h.concat(u), sonuc: null, sebep: null };
    n.y = P === 'P' || d.t[h] !== '.' ? 0 : d.y + 1;
    if (P === 'K') n.r = n.r.replace(c === 'K' ? /[KQ]/g : /[kq]/g, '');
    [[63, 'K'], [56, 'Q'], [7, 'k'], [0, 'q']].forEach(function (x) { if (f === x[0] || h === x[0]) n.r = n.r.replace(x[1], ''); });
    if (P === 'P' && Math.abs(f - h) === 16) {
      var r = c === 'P' ? 'p' : 'P';
      if ((h % 8 > 0 && n.t[h - 1] === r) || (h % 8 < 7 && n.t[h + 1] === r)) n.e = (f + h) / 2;
    }
    var k = konum(n); n.g = n.y === 0 ? [k] : d.g.concat(k);
    if (!hamleVar(n)) { if (sahta(n.t, n.s)) { n.sonuc = d.s; n.sebep = 'mat'; } else { n.sonuc = 'berabere'; n.sebep = 'pat'; } }
    else if (yetersiz(n.t)) { n.sonuc = 'berabere'; n.sebep = 'tas'; }
    else if (n.g.filter(function (x) { return x === k; }).length >= 3) { n.sonuc = 'berabere'; n.sebep = 'tekrar'; }
    else if (n.y >= 100 || n.h.length >= 600) { n.sonuc = 'berabere'; n.sebep = 'elli'; }
    return n;
  }
  return { bas: bas, oyna: oyna, gidis: gidis, sahta: sahta, kare: kare, ad: ad };
})();

/* ---------- Taşlar (kendi çizimimiz) */
var DA_TAS = {
  P: '<circle cx="22.5" cy="12.5" r="5.5"/><path d="M18 18h9c0 6 2 11 5 15H13c3-4 5-9 5-15z"/>',
  R: '<path d="M12 8h5v4h3.5V8h4v4H28V8h5v9l-3 3v13H15V20l-3-3z"/><path d="M15 20h15" fill="none"/>',
  N: '<path d="M14 33c0-7 7-9 7-14-3 1-5 4-8 5-2 .600-4-1.500-3-4l6-9 .500-5.500 4.500 3.500c9 1 14 9 13 24z"/><circle class="goz" cx="18.500" cy="14" r="1.300"/>',
  B: '<circle cx="22.5" cy="7.5" r="2.500"/><path d="M22.5 10c6 4 8 9 8 13 0 3-2 5-4 6l2 4h-12l2-4c-2-1-4-3-4-6 0-4 2-9 8-13z"/><path d="M22.5 16v8M18.500 20h8" fill="none"/>',
  Q: '<path d="M9 14l5 19h17l5-19-7 9-2.500-13-4 12-4-12L16 23z"/><circle cx="9" cy="12.500" r="2.200"/><circle cx="18.500" cy="8.500" r="2.200"/><circle cx="26.500" cy="8.500" r="2.200"/><circle cx="36" cy="12.500" r="2.200"/>',
  K: '<path d="M22.5 4v10M18.500 8h8" fill="none"/><path d="M22.5 13c-3 0-4 3-4 6-4-3-10-1-10 5 0 4 4 6 5 9h18c1-3 5-5 5-9 0-6-6-8-10-5 0-3-1-6-4-6z"/>'
};
var DA_TAS_AD = { P: 'Piyon', R: 'Kale', N: 'At', B: 'Fil', Q: 'Vezir', K: 'Şah' };
function daTasSvg(c) {
  return '<svg class="st-tas ' + (c === c.toUpperCase() ? 'w' : 'b') + '" viewBox="0 0 45 45" aria-hidden="true">' + DA_TAS[c.toUpperCase()] + '<path d="M10.500 39.500h24v-2.500c0-2.500-2-4-4-4h-16c-2 0-4 1.500-4 4z"/></svg>';
}

function initSatranc() {
  var kok = document.getElementById('st'), yuk = document.getElementById('st-yuk'), YEREL = 'da_satranc_yerel';
  var S = { ekran: 'salon', kim: 'ziyaretci', sb: null, tok: '', salon: null, izle: null, oyun: null, d: null, sec: null, terfi: null, cevir: false, hata: '', bagli: true, bekle: false, sor: null, no: 0 };
  var SEBEP = { mat: 'Şah mat.', pat: 'Pat: sıradaki oyuncunun oynayacak hamlesi yok.', tas: 'Mat edecek taş kalmadı.', tekrar: 'Aynı konum üç kez tekrarlandı.', elli: 'Uzun süre taş alınmadı.', teslim: 'Rakip teslim oldu.', anlasma: 'İki oyuncu anlaştı.', ayrildi: 'Oyunculardan biri ayrıldı.', sure: 'Uzun süre hamle yapılmadı.' };
  function hx(s) { return daHx(s); }
  function rpc(ad, a) { return S.sb.rpc(ad, a || {}).then(function (r) { if (r.error) throw r.error; return r.data; }); }
  function hata(e) {
    var m = (e && e.message) || String(e);
    if ((e && e.code === 'PGRST202') || /Could not find the function/i.test(m)) return 'Sınıf arkadaşıyla oyun henüz açılmadı.';
    if (/Failed to fetch|NetworkError|Load failed/i.test(m)) return 'İnternet bağlantısı yok. Yeniden deneniyor…';
    return m;
  }
  function kopuk(e) { return /Failed to fetch|NetworkError|Load failed/i.test((e && e.message) || ''); }
  function renkAd(r) { return r === 'w' ? 'Beyaz' : 'Siyah'; }

  /* ---------- açılış */
  function gorunum() { return typeof daGorunumAktif === 'function' && daGorunumAktif(); }
  function kimlik() {
    try { S.tok = localStorage.getItem('da_ogr_token') || ''; } catch (e) {}
    if (!daAcik() || gorunum()) return Promise.resolve();
    if (S.tok) { S.kim = 'ogrenci'; return daSupa().then(function (sb) { S.sb = sb; }); }
    return daBen().then(function (r) { S.sb = DA._sb; if (r.ben && r.profil && r.profil.durum === 'aktif') S.kim = 'ogretmen'; });
  }
  kimlik().catch(function (e) { S.hata = hata(e); }).then(function () { yuk.hidden = true; kok.hidden = false; ciz(); dongu(); });

  /* ---------- sunucuyla eşleşme: tek döngü, sekme arkadayken durur */
  var saat = null, NO = 0;
  function dongu() { clearTimeout(saat); if (S.kim === 'ziyaretci') return; tur(); }
  function sonra(ms) { clearTimeout(saat); saat = setTimeout(tur, ms); }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) dongu(); });
  function tur() {
    if (document.hidden || S.ekran === 'yerel') return;
    if (S.bekle) return sonra(700);
    var no = ++NO, ek = S.ekran;
    var is = ek === 'oyun' ? bak() : S.kim === 'ogrenci' ? salonGetir() : ek === 'izle' ? izleBak() : rpc('ogt_satranc').then(function (r) { S.izle = r; });
    is.then(function () { if (no !== NO) return; S.bagli = true; S.hata = ''; }, function (e) {
      if (no !== NO) return;
      S.hata = hata(e); S.bagli = !kopuk(e);
      if (ek === 'oyun' && /Oyun bulunamadı/.test(S.hata)) { S.ekran = 'salon'; S.oyun = null; }
    }).then(function () {
      if (no !== NO || S.ekran === 'yerel') return;
      ciz();
      var o = S.oyun;
      if (S.ekran === 'oyun' || S.ekran === 'izle') { if (o && o.durum === 'bitti') return; sonra(!S.bagli ? 5000 : S.ekran === 'izle' ? 3000 : o && o.sira !== o.renk ? 1800 : 4000); }
      else sonra(S.kim === 'ogrenci' ? 3500 : 8000);
    });
  }
  function salonGetir() {
    return rpc('ogr_satranc_salon', { p_token: S.tok }).then(function (r) { S.salon = r; if (r.oyun) oyunaGir(r.oyun); });
  }
  function oyunaGir(id) { S.ekran = 'oyun'; S.oyun = { id: id, surum: -1 }; S.d = null; S.sec = S.terfi = S.sor = null; S.cevir = false; return bak(); }
  function yeniHal(r) {
    var es = S.oyun || {};
    if (r.tahta === undefined) { es.rakip_burada = r.rakip_burada; return; }
    if (es.id === r.id && r.surum < es.surum) return;
    if (r.rakip_burada === undefined) r.rakip_burada = es.rakip_burada;
    S.oyun = r; S.sec = S.terfi = null;
    S.d = { t: r.tahta, s: r.sira, r: r.rok, e: r.gecerken, y: 0, h: r.hamleler, g: [], sonuc: r.sonuc, sebep: r.sebep };
  }
  function bak() { var id = S.oyun.id; return rpc('ogr_satranc_bak', { p_token: S.tok, p_oyun: id, p_surum: S.oyun.surum }).then(function (r) { if (S.oyun && S.oyun.id === id && !S.bekle) yeniHal(r); }); }
  function izleBak() { var id = S.oyun.id; return rpc('ogt_satranc_bak', { p_oyun: id, p_surum: S.oyun.surum }).then(function (r) { if (S.oyun && S.oyun.id === id) yeniHal(r); }); }
  function yap(p, sonuc) { // düğmeyle yapılan işlem
    if (S.bekle) return; S.bekle = true; S.hata = ''; ciz();
    p.then(function (r) { S.bekle = false; NO++; return sonuc(r); }).catch(function (e) { S.bekle = false; NO++; S.hata = hata(e); }).then(function () { var h = S.hata; ciz(); if (h) { clearTimeout(saat); sonra(4000); } else dongu(); });
  }

  /* ---------- hamle */
  function hamleYap(u) {
    var n = daSatranc.oyna(S.d, u); S.sec = S.terfi = null;
    if (!n) return ciz();
    if (S.ekran === 'yerel') { S.d = n; yerelSakla(); return ciz(); }
    var es = S.d, o = S.oyun; S.d = n; S.bekle = true; S.hata = ''; ciz();
    rpc('ogr_satranc_hamle', { p_token: S.tok, p_oyun: o.id, p_surum: o.surum, p_hamle: u }).then(function (r) { S.bekle = false; NO++; yeniHal(r); ciz(); sonra(r.durum === 'bitti' ? 1e9 : 1500); if (r.durum === 'bitti') clearTimeout(saat); },
      function (e) { S.bekle = false; NO++; S.d = es; S.hata = hata(e); ciz(); o.surum = -1; sonra(2500); });
  }
  function oynayabilir() { return S.d && !S.d.sonuc && !S.bekle && (S.ekran === 'yerel' || (S.ekran === 'oyun' && S.oyun.durum === 'oyun' && S.oyun.renk === S.d.s)); }
  function kareTik(i) {
    if (!oynayabilir()) return;
    var c = S.d.t[i], benim = c !== '.' && (c === c.toUpperCase()) === (S.d.s === 'w');
    if (S.sec !== null && daSatranc.gidis(S.d, S.sec).indexOf(i) >= 0) {
      var u = daSatranc.ad(S.sec) + daSatranc.ad(i), s = Math.floor(i / 8);
      if (S.d.t[S.sec].toUpperCase() === 'P' && (s === 0 || s === 7)) { S.terfi = u; return ciz(); }
      return hamleYap(u);
    }
    S.sec = benim && S.sec !== i ? i : null; ciz();
  }

  /* ---------- aynı ekranda iki kişi */
  function yerelOku() { try { var h = JSON.parse(localStorage.getItem(YEREL) || 'null'); if (!Array.isArray(h) || !h.length) return null; return h.reduce(function (d, u) { return d && daSatranc.oyna(d, u); }, daSatranc.bas()); } catch (e) { return null; } }
  function yerelSakla() { try { S.d.sonuc || !S.d.h.length ? localStorage.removeItem(YEREL) : localStorage.setItem(YEREL, JSON.stringify(S.d.h)); } catch (e) {} }
  function yerelAc(d) { clearTimeout(saat); NO++; S.ekran = 'yerel'; S.oyun = null; S.d = d; S.sec = S.terfi = S.sor = null; S.hata = ''; S.cevir = false; ciz(); window.scrollTo(0, 0); }
  function salonaDon() { NO++; S.ekran = 'salon'; S.oyun = S.d = S.sec = S.terfi = S.sor = null; S.hata = ''; ciz(); dongu(); }

  /* ---------- çizim */
  var SON = '';
  function ciz() {
    var h = (S.hata ? '<p class="hmsg hata" role="alert">' + hx(S.hata) + '</p>' : '') + (S.ekran === 'salon' ? salonHtml() : oyunHtml());
    if (h === SON) return;
    var od = document.activeElement && kok.contains(document.activeElement) ? document.activeElement.getAttribute('data-k') : null;
    SON = h; kok.innerHTML = h;
    if (od !== null) { var e = kok.querySelector('[data-k="' + od + '"]'); if (e) e.focus({ preventScroll: true }); }
    var l = kok.querySelector('.st-hamleler ol'); if (l) l.scrollTop = l.scrollHeight;
  }
  function yerelKart() {
    var d = yerelOku();
    return '<section class="pkart"><h2>Aynı ekranda iki kişi</h2><p class="note">Akıllı tahtada ya da tek bilgisayarda sırayla oynayın.</p><div class="ad-duzen">' +
      (d ? '<button type="button" class="btn primary" data-is="yerel-devam">Kaldığın yerden devam et</button>' : '') +
      '<button type="button" class="btn' + (d ? '' : ' primary') + '" data-is="yerel-yeni">Yeni oyun</button></div></section>';
  }
  function salonHtml() {
    var h = '<section class="pkart"><h1>Satranç</h1><p class="note">' + (S.kim === 'ogrenci' ? 'Sınıfından bir arkadaşını çağır. O kabul edince oyun iki ekranda birden başlar.'
      : S.kim === 'ogretmen' ? 'Aynı sınıftan iki öğrenci kendi ekranlarından karşılıklı oynar. Sen oyunları buradan izlersin.' : gorunum() ? 'Öğrenci burada sınıf arkadaşlarını görür ve oyuna çağırır.' : 'Sınıf arkadaşınla iki ayrı ekranda oynamak için öğrenci girişi yap.') + '</p>' +
      (S.kim === 'ziyaretci' && !gorunum() ? '<p><a class="btn" href="portfolyo.html">Öğrenci girişi</a></p>' : '') + '</section>';
    if (S.kim === 'ogrenci' && S.salon) h += arkadasHtml();
    if (S.kim === 'ogretmen' && S.izle) h += izleListe();
    return h + yerelKart();
  }
  function arkadasHtml() {
    var l = S.salon.arkadaslar, gelen = l.filter(function (a) { return a.davet && !a.davet_benden; }), dis = S.bekle ? ' disabled' : '';
    var h = gelen.map(function (a) {
      return '<section class="pkart st-cagri" role="alert"><b>' + hx(a.ad) + ' seni satranca çağırıyor</b><div class="ad-duzen"><button type="button" class="btn primary" data-kabul="' + a.davet + '"' + dis + '>Kabul et</button><button type="button" class="btn" data-ret="' + a.davet + '"' + dis + '>Şimdi değil</button></div></section>';
    }).join('');
    function sira(a) { return a.oyunda ? 2 : a.burada ? 0 : a.sitede ? 1 : 3; }
    l = l.slice().sort(function (a, b) { return sira(a) - sira(b); });
    return h + '<section class="pkart"><h2>Sınıf arkadaşların</h2>' + (l.length ? '<ul class="st-ark">' + l.map(function (a) {
      var n = sira(a);
      return '<li><span class="st-nokta d' + n + '"></span><span><b>' + hx(a.ad) + '</b><small>' + ['Satranç sayfasında', 'Sitede', 'Oyunda', 'Şu an sitede değil'][n] + '</small></span>' +
        (a.davet && a.davet_benden ? '<em>Cevap bekleniyor</em><button type="button" class="btn" data-ret="' + a.davet + '"' + dis + '>Vazgeç</button>'
          : n < 2 && !a.davet ? '<button type="button" class="btn primary" data-cagir="' + a.id + '"' + dis + '>Çağır</button>' : '') + '</li>';
    }).join('') + '</ul>' : '<p class="pbos">Sınıfında başka öğrenci görünmüyor.</p>') + '</section>';
  }
  function sonucYaz(o) { return o.sonuc === 'yarida' ? 'Yarıda kaldı' : o.sonuc === 'berabere' ? 'Berabere' : (o.sonuc === 'w' ? o.beyaz : o.siyah) + ' kazandı'; }
  function izleListe() {
    if (S.izle.kapali) return '<section class="pkart"><p class="pbos">Satranç modülü kapalı. Yönetim panelindeki modüllerden açılır.</p></section>';
    var l = S.izle.oyunlar;
    return '<section class="pkart"><h2>Son 24 saatin oyunları</h2>' + (l.length ? '<ul class="st-ark">' + l.map(function (o) {
      return '<li><span class="st-nokta ' + (o.suruyor ? 'd0' : 'd3') + '"></span><span><b>' + hx(o.beyaz) + ' – ' + hx(o.siyah) + '</b><small>' + hx([o.sube, o.ders].filter(Boolean).join(' · ')) + ' · ' + (o.suruyor ? 'Sürüyor' : hx(o.sonuc ? sonucYaz(o) : 'Yarıda kaldı')) + ' · ' + o.hamle + ' hamle</small></span><button type="button" class="btn" data-izle="' + o.id + '">' + (o.suruyor ? 'İzle' : 'Tahtaya bak') + '</button></li>';
    }).join('') + '</ul>' : '<p class="pbos">Bugün oynanan oyun yok.</p>') + '</section>';
  }
  function tahtaHtml() {
    var d = S.d, ters = (S.ekran === 'oyun' && S.oyun.renk === 'b') !== S.cevir, git = S.sec !== null ? daSatranc.gidis(d, S.sec) : [], son = d.h[d.h.length - 1] || '';
    var sf = son ? daSatranc.kare(son) : -1, sh = son ? daSatranc.kare(son.slice(2)) : -1, sah = daSatranc.sahta(d.t, d.s) ? d.t.indexOf(d.s === 'w' ? 'K' : 'k') : -1, h = '', acik = oynayabilir();
    for (var n = 0; n < 64; n++) {
      var i = ters ? 63 - n : n, c = d.t[i], s = Math.floor(i / 8), k = i % 8, hedef = git.indexOf(i) >= 0;
      h += '<button type="button" class="st-k ' + ((s + k) % 2 ? 'ko' : 'ac') + (i === sf || i === sh ? ' son' : '') + (i === S.sec ? ' sec' : '') + (hedef ? c === '.' ? ' git' : ' al' : '') + (i === sah ? ' sah' : '') + '" data-k="' + i + '" aria-label="' + daSatranc.ad(i) +
        (c === '.' ? '' : ' ' + renkAd(c === c.toUpperCase() ? 'w' : 'b').toLocaleLowerCase('tr') + ' ' + DA_TAS_AD[c.toUpperCase()].toLocaleLowerCase('tr')) + (hedef ? ', buraya gidebilir' : '') + '"' + (acik ? '' : ' tabindex="-1"') + '>' +
        (n % 8 === 0 ? '<i class="st-sa">' + (8 - s) + '</i>' : '') + (n > 55 ? '<i class="st-ha">' + 'abcdefgh'[k] + '</i>' : '') + (c === '.' ? '' : daTasSvg(c)) + '</button>';
    }
    return '<div class="st-tahta' + (acik ? ' acik' : '') + '" role="group" aria-label="Satranç tahtası">' + h + '</div>';
  }
  function alinan(renk) { // bu renkten alınan taşlar
    var tam = { P: 8, N: 2, B: 2, R: 2, Q: 1 }, h = '';
    ['Q', 'R', 'B', 'N', 'P'].forEach(function (p) {
      var c = renk === 'w' ? p : p.toLowerCase(), n = Math.max(0, tam[p] - S.d.t.split(c).length + 1);
      while (n-- > 0) h += daTasSvg(c);
    });
    return h;
  }
  function oyuncu(renk) {
    var o = S.oyun, ben = S.ekran === 'oyun' && o.renk === renk, ad = o ? (renk === 'w' ? o.beyaz : o.siyah) : renkAd(renk), sira = !S.d.sonuc && S.d.s === renk;
    return '<div class="st-oy' + (sira ? ' sira' : '') + '"><span class="st-renk ' + renk + '"></span><b>' + hx(ad) + (ben ? ' (sen)' : '') + '</b>' +
      (S.ekran === 'oyun' && !ben && o.rakip_burada === false && !S.d.sonuc ? '<small>Sayfada değil</small>' : '') + '<span class="st-alinan">' + alinan(renk === 'w' ? 'b' : 'w') + '</span></div>';
  }
  function durumYaz() {
    var d = S.d, o = S.oyun, ben = S.ekran === 'oyun' ? o.renk : null;
    if (d.sonuc) {
      var b = d.sonuc === 'yarida' ? 'Oyun yarıda kaldı' : d.sonuc === 'berabere' ? 'Berabere' : ben ? (d.sonuc === ben ? 'Kazandın!' : 'Bu oyunu arkadaşın kazandı') : (o ? hx(d.sonuc === 'w' ? o.beyaz : o.siyah) : renkAd(d.sonuc)) + ' kazandı';
      return '<b>' + b + '</b><small>' + (d.sebep === 'teslim' && ben && d.sonuc !== ben ? 'Teslim oldun.' : SEBEP[d.sebep] || '') + '</small>';
    }
    var sah = daSatranc.sahta(d.t, d.s);
    return '<b>' + (ben ? (d.s === ben ? 'Sıra sende' : 'Sıra arkadaşında') : 'Sıra: ' + (o ? hx(d.s === 'w' ? o.beyaz : o.siyah) : renkAd(d.s))) + '</b><small>' + (sah ? 'Şah! ' + (ben === d.s ? 'Şahını korumalısın.' : '') : ben === d.s && S.sec === null ? 'Oynayacağın taşa dokun.' : ben === d.s ? 'Gideceği kareye dokun.' : '&nbsp;') + '</small>';
  }
  function hamleListe() {
    var h = S.d.h; if (!h.length) return '<p class="note">Henüz hamle yok.</p>';
    var d = daSatranc.bas(), y = h.map(function (u) { var c = d.t[daSatranc.kare(u)].toUpperCase(); d = daSatranc.oyna(d, u) || d; return (c === 'P' ? '' : DA_TAS_AD[c] + ' ') + u.slice(0, 2) + '-' + u.slice(2, 4) + (u[4] ? ' ' + DA_TAS_AD[u[4].toUpperCase()] : ''); }), l = '';
    for (var i = 0; i < y.length; i += 2) l += '<li><span>' + y[i] + '</span><span>' + (y[i + 1] || '') + '</span></li>';
    return '<ol>' + l + '</ol>';
  }
  function oyunHtml() {
    if (!S.d) return '<section class="pkart"><p class="note">Oyun açılıyor…</p></section>';
    var o = S.oyun, on = S.ekran === 'oyun', bitti = !!S.d.sonuc, ters = (on && o.renk === 'b') !== S.cevir, dis = S.bekle ? ' disabled' : '', dug = '';
    if (S.sor) dug = '<p class="st-sor"><b>' + (S.sor === 'cekil' ? 'Teslim olursan arkadaşın kazanır. Emin misin?' : 'Bu oyun silinsin mi?') + '</b></p><button type="button" class="btn primary" data-is="sor-evet"' + dis + '>' + (S.sor === 'cekil' ? 'Teslim ol' : 'Yeni oyun aç') + '</button><button type="button" class="btn" data-is="sor-hayir">Oyuna dön</button>';
    else if (on && !bitti) {
      if (o.teklif === 'bana') dug = '<p class="st-sor" role="alert"><b>Arkadaşın berabere kalmayı teklif ediyor</b></p><button type="button" class="btn primary" data-islem="kabul"' + dis + '>Kabul et</button><button type="button" class="btn" data-islem="ret"' + dis + '>Oyuna devam</button>';
      else dug = (o.rakip_burada === false ? '<button type="button" class="btn" data-islem="birak"' + dis + '>Oyunu yarıda bitir</button>' : '') +
        '<button type="button" class="btn" data-islem="teklif"' + (o.teklif ? ' disabled' : dis) + '>' + (o.teklif ? 'Teklifin gitti' : 'Berabere teklif et') + '</button><button type="button" class="btn" data-is="cekil">Teslim ol</button>';
    } else if (S.ekran === 'yerel') dug = (S.d.h.length ? '<button type="button" class="btn" data-is="geri-al">Hamleyi geri al</button>' : '') + '<button type="button" class="btn" data-is="yeni">Yeni oyun</button>';
    if (!S.sor) dug += '<button type="button" class="btn" data-is="cevir">Tahtayı çevir</button>' + (!on || bitti ? '<button type="button" class="btn' + (bitti && on ? ' primary' : '') + '" data-is="salon">' + (on ? 'Yeni oyun için arkadaş seç' : 'Satranç sayfasına dön') + '</button>' : '');
    return '<div class="st-oyun"><div class="st-sol">' + oyuncu(ters ? 'w' : 'b') + '<div class="st-cer">' + tahtaHtml() + terfiHtml() + '</div>' + oyuncu(ters ? 'b' : 'w') + '</div>' +
      '<aside class="pkart st-yan"><p class="st-durum' + (bitti ? ' bitti' : '') + '" role="status">' + durumYaz() + '</p><div class="st-dug">' + dug + '</div><div class="st-hamleler"><h2>Hamleler</h2>' + hamleListe() + '</div></aside></div>';
  }
  function terfiHtml() {
    if (!S.terfi) return '';
    return '<div class="st-terfi" role="dialog" aria-label="Yeni taşını seç"><b>Piyonun son sıraya ulaştı. Yeni taşını seç:</b><div>' + ['q', 'r', 'b', 'n'].map(function (p) {
      return '<button type="button" data-terfi="' + p + '">' + daTasSvg(S.d.s === 'w' ? p.toUpperCase() : p) + '<span>' + DA_TAS_AD[p.toUpperCase()] + '</span></button>'; }).join('') + '</div></div>';
  }

  /* ---------- olaylar */
  kok.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b || b.disabled) return;
    var v = b.dataset;
    if (v.k !== undefined) return kareTik(+v.k);
    if (v.terfi) return hamleYap(S.terfi + v.terfi);
    if (v.cagir) return yap(rpc('ogr_satranc_davet', { p_token: S.tok, p_arkadas: v.cagir }), function (r) { return r.oyun ? oyunaGir(r.oyun) : salonGetir(); });
    if (v.kabul) return yap(rpc('ogr_satranc_yanit', { p_token: S.tok, p_oyun: v.kabul, p_kabul: true }), function (r) { return oyunaGir(r.oyun); });
    if (v.ret) return yap(rpc('ogr_satranc_yanit', { p_token: S.tok, p_oyun: v.ret, p_kabul: false }), salonGetir);
    if (v.islem) return yap(rpc('ogr_satranc_islem', { p_token: S.tok, p_oyun: S.oyun.id, p_islem: v.islem }), yeniHal);
    if (v.izle) { S.ekran = 'izle'; S.oyun = { id: v.izle, surum: -1 }; S.d = null; S.cevir = false; ciz(); window.scrollTo(0, 0); return dongu(); }
    var is = v.is;
    if (is === 'yerel-devam') yerelAc(yerelOku() || daSatranc.bas());
    else if (is === 'yerel-yeni') yerelAc(daSatranc.bas());
    else if (is === 'cevir') { S.cevir = !S.cevir; ciz(); }
    else if (is === 'salon') salonaDon();
    else if (is === 'cekil') { S.sor = 'cekil'; ciz(); }
    else if (is === 'yeni') { if (S.d.h.length && !S.d.sonuc) { S.sor = 'yeni'; ciz(); } else yerelAc(daSatranc.bas()); }
    else if (is === 'sor-hayir') { S.sor = null; ciz(); }
    else if (is === 'sor-evet') {
      if (S.sor === 'yeni') { S.sor = null; yerelAc(daSatranc.bas()); return yerelSakla(); }
      S.sor = null; yap(rpc('ogr_satranc_islem', { p_token: S.tok, p_oyun: S.oyun.id, p_islem: 'cekil' }), yeniHal);
    } else if (is === 'geri-al') { S.d = S.d.h.slice(0, -1).reduce(function (d, u) { return daSatranc.oyna(d, u); }, daSatranc.bas()); S.sec = S.terfi = null; yerelSakla(); ciz(); }
  });
  kok.addEventListener('keydown', function (e) { // ok tuşlarıyla kare kare gezinme
    var b = e.target.closest('[data-k]'), y = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -8, ArrowDown: 8 }[e.key];
    if (!b || !y) return;
    var l = Array.prototype.slice.call(kok.querySelectorAll('[data-k]')), n = l.indexOf(b) + y;
    if (l[n]) { e.preventDefault(); l[n].focus(); }
  });
}
