/* Ders Atölyesi · Portfolyoda çalışma kâğıtları (docs/MIMARI.md 6.88, SQL 97): öğrencinin kâğıtta kestiği, yapıştırdığı, yazdığı ve çizdiği, küçük resim olarak.
   A: {rpc(ad, args), kim() öğrenci kimliği ya da jeton, token(), gorunum() öğretmenin baktığı öğrenci ya da '', yenile()}. Liste bir kez, çalışmalar görünür oldukça okunur.
   SQL 97 yoksa bölüm hiç görünmez. Bilgisayarda yapılan etkinliklerin (6.61) kâğıdı olmadığı için burada yer almazlar. */
function daKagitPortfolyo(A) {
  var hx = daHx, L = null, kim = null, V = {}, W = {}, goz = null;
  function dk(kod) { return String(kod).replace(/-\d+$/, ''); }
  function dizin(kod) { var d = typeof DA_ETKINLIK !== 'undefined' && DA_ETKINLIK[dk(kod)]; return d && !d.ekran ? d : null; }
  function ad(x) { var d = dizin(x.kod), s = ((d && d.kagit[x.kagit.split('-')[0]]) || []).find(function (y) { return y[0] === x.kagit; }); return s ? s[1] : ''; }
  function getir() {
    var k = A.kim(); if (!k || kim === k) return; kim = k; L = null; W = {};
    A.rpc('ogr_etkinlik_portfolyo', { p_token: A.token() }).then(function (r) { if (kim !== k || r.error || !Array.isArray(r.data)) return; L = r.data.filter(ad); if (L.length) A.yenile(); }, function () {});
  }
  function an(x) { return x.kod + '/' + x.kagit; }
  function adres(x) { return 'etkinlik.html?k=' + encodeURIComponent(x.kod) + '&e=' + encodeURIComponent(x.kagit) + (A.gorunum() ? '&ogr=' + encodeURIComponent(A.gorunum()) : ''); }
  function gun(t) { return new Date(t).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', timeZone: 'Europe/Istanbul' }); }
  function html() {
    getir(); if (!L || !L.length) return '';
    return '<section class="pkart" id="kagit-port"><h2>Çalışma kâğıtlarım (' + L.length + ')</h2><p class="note">Kestiğin, yapıştırdığın, yazdığın ve çizdiğin her şey burada durur. Resme dokununca kâğıt açılır.</p><ul class="etk-port">' + L.map(function (x, i) {
      return '<li><a class="etk-res" href="' + adres(x) + '" aria-label="' + hx(ad(x)) + ' kâğıdını aç"><div data-kp="' + i + '">' + (W[an(x)] || '<div class="etk-yer">Yükleniyor…</div>') + '</div></a><div class="etk-alt"><b>' + hx(ad(x)) + '</b><small>Oturum ' + (+x.no || '') + ' · ' + hx(x.baslik) + '</small><small>' +
        (x.toplam ? x.puan + ' / ' + x.toplam + ' doğru · ' : '') + (x.teslim ? 'Öğretmene verildi, ' + gun(x.teslim) : 'Son çalışma: ' + gun(x.son)) + '</small>' + (x.not ? '<div class="pr-not"><b>Öğretmen notu:</b> ' + hx(x.not) + '</div>' : '') + '</div></li>'; }).join('') + '</ul></section>';
  }
  function tanim(d) { return V[d.dosya] || (V[d.dosya] = fetch('js/etkinlik/' + d.dosya + '.json', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error('kâğıt dosyası'); return r.json(); }).catch(function (e) { delete V[d.dosya]; throw e; })); }
  function doldur(e) {
    var x = L && L[e.dataset.kp], d, bu = kim; if (!x || W[an(x)] || e.dataset.bak) return; e.dataset.bak = '1'; d = dizin(x.kod);
    Promise.all([tanim(d), A.rpc('ogr_etkinlik_al', { p_token: A.token(), p_kod: x.kod, p_kagit: x.kagit })]).then(function (a) {
      if (kim !== bu) return; var v = a[0].kagit.find(function (y) { return y.k === x.kagit; }); if (!v || a[1].error || !a[1].data || !a[1].data.veri) throw new Error('yok');
      W[an(x)] = DA_KAGIT.kucuk(v, a[1].data.veri, 'assets/etkinlik/' + d.dosya + '/' + x.kagit + '.webp');
      var h = document.querySelector('#kagit-port [data-kp="' + L.indexOf(x) + '"]'); if (h) h.innerHTML = W[an(x)];
    }).catch(function () { if (e.isConnected && kim === bu) e.innerHTML = '<div class="etk-yer">Resim açılamadı, dokunup kâğıdı aç.</div>'; });
  }
  /* Her yeniden çizimden sonra: yalnız ekrana giren kâğıdın çalışması okunur */
  function bagla() {
    if (goz) goz.disconnect(); var l = document.querySelectorAll('#kagit-port [data-kp]'); if (!l.length) return;
    if (!window.IntersectionObserver) { l.forEach(doldur); return; }
    goz = new IntersectionObserver(function (a) { a.forEach(function (y) { if (y.isIntersecting) { goz.unobserve(y.target); doldur(y.target); } }); }, { rootMargin: '300px' }); l.forEach(function (e) { goz.observe(e); });
  }
  return { html: html, bagla: bagla, sayi: function () { getir(); return L ? L.length : 0; } };
}
