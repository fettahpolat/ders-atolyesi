/* Ders Atölyesi · Panelden açılan dersin zengin tahta sunumu (docs/MIMARI.md 6.88)
   Site derslerinin tahtasıyla (tahta-<kod>.html) aynı düzen ve aynı araçlar: initBoard gezinmeyi, süreyi, kurayı ve kalemi kurar.
   Sayfalar kaynak/etkinlik/algoritma_tahta.py'dendir. [data-dokun] içine dokunmak sayfayı çevirmez (js/site.js initBoard). */
function daSunumKur(P) { // P: {sayfa: [html], ad, no, renk, acik, geri, geriAd, kagit(kod)}
  var ok = function (d) { return '<svg viewBox="0 0 24 24" width="38" height="38" aria-hidden="true"><path d="' + d + '" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'; };
  var e = document.createElement('div'); e.className = 'board drt'; e.style.setProperty('--ac', P.renk); e.style.setProperty('--acs', P.acik);
  e.innerHTML = '<div class="bbar"><a class="bx" href="' + daHx(P.geri) + '">&larr; ' + daHx(P.geriAd) + '</a><span class="btitle">Oturum ' + daHx(P.no) + ' · ' + daHx(P.ad) + '</span><span class="bnav"><span id="cnt"></span>' +
    '<button id="fs" type="button" title="Tam ekran (F)" aria-label="Tam ekran">⛶</button><button id="pr" type="button" title="Yazdır / PDF" aria-label="Yazdır">⎙</button></span></div>' +
    '<div class="stage">' + P.sayfa.map(function (h, i) { return '<section class="slide" data-i="' + i + '">' + h + '</section>'; }).join('') + '</div>' +
    '<button class="edge prev" id="eprev" type="button" aria-label="Önceki sayfa">' + ok('M15 4 L7 12 L15 20') + '</button><button class="edge next" id="enext" type="button" aria-label="Sonraki sayfa">' + ok('M9 4 L17 12 L9 20') + '</button>' +
    '<div class="prog"><span id="pbar"></span></div>';
  document.documentElement.classList.remove('koyu'); // tahta her derste aydınlıktır (6.81)
  document.body.classList.add('boardpage', 'drt-acik'); document.body.appendChild(e);
  e.querySelectorAll('[data-kagit]').forEach(function (a) { a.href = P.kagit(a.dataset.kagit); a.target = '_blank'; a.rel = 'noopener'; });
  e.querySelectorAll('[data-dongu]').forEach(daDongu);
  e.addEventListener('click', function (x) { var b = x.target.closest('[data-cevap]'); if (!b) return; b.hidden = true; b.nextElementSibling.hidden = false; if (typeof daSigdir === 'function') daSigdir(); });
  initBoard();
}

/* Döngü denemesi: sayıyı ve parçayı seç, robot ayracın içini o kadar kez yapsın. Uzun kodda o anki ok yanar, tur sayılır. */
var DONGU_YON = { r: [1, 0, 'sağa'], l: [-1, 0, 'sola'], u: [0, -1, 'yukarı'], d: [0, 1, 'aşağı'] };
/* Ekransız hesap: robotun geçtiği kareler. Denemede Node'dan da çağrılır. */
function daDonguYol(parca, n, bas) { var x = bas[0], y = bas[1], iz = [[x, y]], i, j; for (i = 0; i < n; i++) for (j = 0; j < parca.length; j++) { x += DONGU_YON[parca[j]][0]; y += DONGU_YON[parca[j]][1]; iz.push([x, y]); } return iz; }
function daDonguEn(parca, bas, en, boy) { var n = 1; while (n < 9 && daDonguYol(parca, n + 1, bas).every(function (k) { return k[0] >= 0 && k[1] >= 0 && k[0] < en && k[1] < boy; })) n++; return n; }
function daDongu(kok) {
  var EN = 9, BOY = 6, BAS = [0, 5], K = 50, PARCA = ['r', 'ru', 'rru'], p = 'ru', n = 3, no = 0, adim = 0, suruyor = false;
  function ok(c, ek) { return '<i class="okc ' + c + (ek || '') + '" role="img" aria-label="' + DONGU_YON[c][2] + '"></i>'; }
  function oklar(s) { return s.split('').map(function (c) { return ok(c); }).join(''); }
  kok.dataset.dokun = '';
  kok.innerHTML = '<div class="dng-sol"><div class="dng-kod"><button type="button" class="btn" data-n="-1" aria-label="Sayıyı azalt">−</button><b class="dng-n"></b><button type="button" class="btn" data-n="1" aria-label="Sayıyı artır">+</button><span class="dng-ay">x [ <span class="dng-ic"></span> ]</span></div>' +
    '<div class="dng-par" role="group" aria-label="Tekrar eden parça">' + PARCA.map(function (s) { return '<button type="button" class="btn" data-p="' + s + '">' + oklar(s) + '</button>'; }).join('') + '</div>' +
    '<div class="dng-is"><button type="button" class="btn primary" data-kos>Çalıştır</button><button type="button" class="btn" data-bas>Başa al</button></div>' +
    '<p class="dng-tur" role="status"></p><div class="dng-uz"><span>Uzun kod:</span><span class="dng-ok"></span></div></div>' +
    '<svg class="dng-harita" viewBox="0 0 ' + EN * K + ' ' + BOY * K + '" role="img" aria-label="Robotun yürüdüğü kareli zemin"></svg>';
  var q = function (s) { return kok.querySelector(s); }, svg = q('.dng-harita');
  function ciz(tur) {
    var iz = daDonguYol(p, n, BAS), h = '', i;
    for (i = 1; i < EN; i++) h += '<path d="M' + i * K + ' 0V' + BOY * K + '"/>'; for (i = 1; i < BOY; i++) h += '<path d="M0 ' + i * K + 'H' + EN * K + '"/>';
    function m(k) { return [k[0] * K + K / 2, k[1] * K + K / 2]; }
    var y = iz.slice(0, adim + 1).map(m), r = y[y.length - 1], b = m(BAS);
    svg.innerHTML = '<g stroke="#cbd5e1" stroke-width="2">' + h + '</g><circle cx="' + b[0] + '" cy="' + b[1] + '" r="9" fill="#111"/>' + (y.length > 1 ? '<polyline points="' + y.join(' ') + '" fill="none" stroke="var(--ac)" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>' : '') +
      '<g transform="translate(' + r.join(' ') + ')"><path d="M0 -24V-15" stroke="#111" stroke-width="3"/><circle cy="-24" r="3.500" fill="#d9480f"/><rect x="-17" y="-16" width="34" height="31" rx="8" fill="#fff" stroke="#111" stroke-width="4"/><circle cx="-7" cy="-3" r="3.500" fill="#111"/><circle cx="7" cy="-3" r="3.500" fill="#111"/><path d="M-7 7H7" stroke="#111" stroke-width="3" stroke-linecap="round"/></g>';
    q('.dng-n').textContent = n; q('.dng-ic').innerHTML = oklar(p);
    q('.dng-ok').innerHTML = p.repeat(n).split('').map(function (c, j) { return ok(c, (j < adim ? ' oldu' : '') + (suruyor && j === adim - 1 ? ' simdi' : '') + (j % p.length === p.length - 1 ? ' son' : '')); }).join('');
    kok.querySelectorAll('[data-p]').forEach(function (x) { var v = x.dataset.p === p; x.classList.toggle('secili', v); x.setAttribute('aria-pressed', v); });
    q('[data-n="-1"]').disabled = n <= 1; q('[data-n="1"]').disabled = n >= daDonguEn(p, BAS, EN, BOY);
    q('.dng-tur').innerHTML = tur || (n * p.length + ' ok yazmak yerine <b>tek satır</b>.');
  }
  function basaAl() { no++; adim = 0; suruyor = false; ciz(); }
  function kos() {
    var bu = ++no, top = n * p.length; adim = 0; suruyor = true; ciz('Robot hazır…');
    (function don() {
      if (bu !== no) return; if (adim >= top) { suruyor = false; ciz('Bitti: <b>' + n + ' tur</b>, ' + top + ' adım.'); return; }
      adim++; ciz('<b>' + Math.ceil(adim / p.length) + '. tur</b> / ' + n); setTimeout(don, 520);
    })();
  }
  kok.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return; var d = b.dataset;
    if (d.n) { n = Math.max(1, Math.min(daDonguEn(p, BAS, EN, BOY), n + +d.n)); basaAl(); } else if (d.p) { p = d.p; n = Math.min(n, daDonguEn(p, BAS, EN, BOY)); basaAl(); }
    else if ('kos' in d) kos(); else basaAl();
    if (typeof daSigdir === 'function' && !('kos' in d)) daSigdir();
  });
  document.addEventListener('slide', function () { if (suruyor) basaAl(); });
  ciz();
}
if (typeof module !== 'undefined') module.exports = { yol: daDonguYol, en: daDonguEn };
