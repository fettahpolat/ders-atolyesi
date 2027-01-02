/* Ders Atölyesi · Öğretmen bütün oyunları şubesinde açar, kapatır (docs/MIMARI.md 6.58.9; SQL 106)
   - daOyunKapi('satranc'): oyun sayfasında çağrılır. Öğrencinin şubesinde oyun kapalıysa sayfanın içi yerine "Oyun şu an kapalı" kartı çıkar; 10 saniyede bir sorulur.
     Girişsiz kişi oynayabilir; yalnız son 30 günde öğrenci girişi yapılmış cihazda giriş istenir (da_ogr_cihaz), yoksa kapalıyken çıkış yapmak yeterdi. Akıllı tahta ve ziyaretçi etkilenmez.
   - daOyunIzin(kutu): öğretmenin düğmeleri; Oyun atölyesi sayfasının başında durur.
   Blok İstanbul kendi sayfasında sorar (js/polatcraft.js). SQL 106 canlıda değilken hiçbir şey görünmez, oyunlar eskisi gibi açıktır. */
var DA_OYUN_IZIN = [['polatcraft', 'Blok İstanbul'], ['oyun', 'Oyun atölyesi'], ['satranc', 'Satranç'], ['klavye', 'Klavye Kütüphanesi'], ['tuval', 'Kod Tuvali'], ['saha', 'Görev Sahası'], ['orman', 'Yağmur Ormanı'], ['turnuva', 'Sıfırdan Turnuvaya']];
function daOyunYok(e) { return !!e && (e.code === 'PGRST202' || /Could not find the function|does not exist/i.test(e.message || '')); }
function daOyunKapi(oyun) {
  if (!daAcik() || daGorunumAktif()) return;
  var ana = document.querySelector('main'), kart = null, saat = null;
  function oku(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function goster(h) {
    if (!kart) {
      kart = document.createElement('section'); kart.className = 'pkart oi-kapali'; kart.setAttribute('role', 'status'); ana.insertBefore(kart, ana.firstChild); ana.classList.add('oi-kapi');
      if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(function () {});
    }
    if (kart._h !== h) kart.innerHTML = kart._h = h;
  }
  function kapat(i) {
    var n = i.neden === 'ders' ? 'Ders sürerken oyunlar kapalı.' + (i.son ? ' Saat ' + new Date(i.son).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Istanbul' }) + ' olunca açılır.' : ' Ders bitince açılır.') : 'Öğretmenin bu oyunu kapattı. Açınca buradan oynarsın.';
    goster('<h2>Oyun şu an kapalı</h2><p>' + daHx(n) + '</p>');
  }
  function girisIste() { goster('<h2>Oynamak için giriş yap</h2><p>Öğrenciysen sınıf kodun ve PIN\'inle, öğretmensen e-postanla gir.</p><div class="oi-dug"><a class="btn primary" href="portfolyo.html' + daGeriEk() + '">Öğrenci girişi</a><a class="btn" href="giris.html' + daGeriEk() + '">Öğretmen girişi</a></div>'); }
  function girissiz() {
    return daBen().then(function (r) {
      if (!r.ben && Date.now() - (+oku('da_ogr_cihaz') || 0) < 30 * 86400000) girisIste();
    });
  }
  function sor() {
    clearTimeout(saat); var tok = oku('da_ogr_token'); if (document.hidden) { saat = setTimeout(sor, 3000); return; }
    if (!tok) { girissiz().catch(function () {}); return; }
    daSupa().then(function (sb) { return sb.rpc('ogr_oyun_izni', { p_token: tok, p_oyun: oyun }); }).then(function (r) {
      if (r.error) { if (daOyunYok(r.error)) return; if (/^Oturumun bitti/.test(r.error.message || '')) { girisIste(); return; } throw r.error; }
      if (r.data.acik) { if (kart) { location.reload(); return; } } else kapat(r.data); // açılınca sayfa baştan kurulur: gizliyken boyu sıfırlanan tuvaller bozuk kalmasın
      saat = setTimeout(sor, 10000);
    }).catch(function () { saat = setTimeout(sor, 10000); }); // internet kesilince oyun sürer
  }
  sor();
}

function daOyunIzin(kutu) {
  if (!kutu || !daAcik() || daGorunumAktif()) return;
  var DUR = [['acik', 'Açık'], ['ders', 'Derste kapalı'], ['kapali', 'Kapalı']], sb = null, K = null, L = null, acik = {}, hata = '', TUM = DA_OYUN_IZIN.map(function (o) { return o[0]; });
  function gorunen() { return K ? daKurumSuz(K, DA.profil, L) : L; }
  function ayni(l, f) { var d = l.length ? f(l[0]) : ''; return l.every(function (x) { return f(x) === d; }) ? d : ''; }
  function tum(s) { return ayni(TUM, function (o) { return s.izin[o]; }); }
  function dugme(s, o, secili, ad) { return '<div class="oi-sec" role="group" aria-label="' + daHx(ad) + '">' + DUR.map(function (d) { return '<button type="button" data-oi="' + d[0] + '" data-s="' + daHx(s) + '" data-o="' + o + '" aria-pressed="' + (secili === d[0]) + '"' + (secili === d[0] ? ' class="on ' + d[0] + '"' : '') + '>' + d[1] + '</button>'; }).join('') + '</div>'; }
  function not(s) {
    var v = tum(s), n = v === 'kapali' ? 'Öğrenciler hiçbir oyunu oynayamaz.' : !v ? 'Oyunların durumu farklı.' : v !== 'ders' ? '' : s.derste ? 'Şu an ders var, oyunlar kapalı.' : s.saatli ? 'Şu an ders yok, oyunlar açık.' : '';
    var saatsiz = !s.saatli && TUM.some(function (o) { return s.izin[o] === 'ders'; });
    return n || saatsiz ? '<small>' + n + (saatsiz ? ' Ders saati programında yok; yalnız canlı ders açıkken kapanır. <a href="program.html">Programını gir</a>' : '') + '</small>' : '';
  }
  function ciz() {
    var l = gorunen(); kutu.hidden = !l.length; if (!l.length) return;
    kutu.innerHTML = '<h2>Öğrenciler oyunları oynayabilsin mi?</h2><p class="note">Derste kapalı: ders saatinde kapanır, teneffüste ve evde açıktır. Kapatınca açık oyunlar da birkaç saniyede kapanır. Derste oyun oynatacaksan o oyunu Açık yap.</p>' +
      (hata ? '<p class="hmsg hata" role="alert">' + daHx(hata) + '</p>' : '') +
      (l.length > 1 ? '<div class="oi-sat oi-hep"><b>Bütün şubeler, bütün oyunlar</b>' + dugme('', '', ayni(l, tum), 'Bütün şubelerde bütün oyunlar') + '</div>' : '') +
      '<details class="oi-ac" data-k="l"' + (acik.l || l.length === 1 ? ' open' : '') + '><summary>Şube şube ayarla</summary>' + l.map(function (s) {
        return '<div class="oi-sube"><div class="oi-sat"><div class="oi-ad"><b>' + daHx(s.ad) + '</b><small>' + daHx(s.kurum || '') + '</small></div>' + dugme(s.id, '', tum(s), s.ad + ' şubesinde bütün oyunlar') + '</div>' + not(s) +
          '<details class="oi-ac" data-k="' + daHx(s.id) + '"' + (acik[s.id] ? ' open' : '') + '><summary>Oyun oyun seç</summary>' + DA_OYUN_IZIN.map(function (o) { return '<div class="oi-sat"><span>' + daHx(o[1]) + '</span>' + dugme(s.id, o[0], s.izin[o[0]], s.ad + ' şubesinde ' + o[1]) + '</div>'; }).join('') + '</details></div>';
      }).join('') + '</details>';
  }
  function al(r) { if (r.error) throw r.error; L = r.data; hata = ''; }
  kutu.addEventListener('toggle', function (e) { if (e.target.dataset.k) acik[e.target.dataset.k] = e.target.open; }, true);
  kutu.addEventListener('click', function (e) {
    var b = e.target.closest('[data-oi]'); if (!b) return; b.disabled = true;
    sb.rpc('ogt_oyun_izin', { p_subeler: b.dataset.s ? [b.dataset.s] : gorunen().map(function (s) { return s.id; }), p_oyunlar: b.dataset.o ? [b.dataset.o] : TUM, p_durum: b.dataset.oi }).then(al).catch(function (x) { hata = (x && x.message) || String(x); }).then(function () {
      ciz(); var y = kutu.querySelector('[data-oi="' + b.dataset.oi + '"][data-s="' + b.dataset.s + '"][data-o="' + b.dataset.o + '"]'); if (y) y.focus();
    });
  });
  daBen().then(function (r) {
    if (!r.ben || !r.profil || r.profil.durum !== 'aktif') return; sb = DA._sb;
    return daKurumGetir(daRolProfil(r.profil)).then(function (k) { K = k; return sb.rpc('ogt_oyun_izinleri'); }).then(function (x) { if (x.error && daOyunYok(x.error)) return; al(x); ciz(); });
  }).catch(function () {});
}
