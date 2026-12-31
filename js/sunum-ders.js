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
  e.querySelectorAll('[data-dene]').forEach(function (k) { ({ robot: daDongu, dans: daDans, izgara: daIzgara, oyun: daOyun })[k.dataset.dene](k); });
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

/* Denemelerin ortak saati: başlat, dur; sayfa çevrilince durur. adim() süre döndürürse o kadar sonra yeniden çağrılır, 0 ise biter. */
function daDeneSaat(dur) {
  var no = 0, z = null; function kes() { no++; clearTimeout(z); if (S.sur) { S.sur = false; dur(); } }
  var S = { sur: false, kes: kes, bas: function (adim) { kes(); var bu = no; S.sur = true; (function don() { if (bu !== no) return; var ms = adim(); if (ms) z = setTimeout(don, ms); else S.sur = false; })(); } };
  document.addEventListener('slide', kes); return S;
}
function daDeneDugme(kok, f) { kok.dataset.dokun = ''; kok.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) f(b.dataset, b); }); }
function daDeneSayi(ad, v, en, son) { return '<button type="button" class="btn" data-' + ad + '="-1" aria-label="Azalt"' + (v <= en ? ' disabled' : '') + '>−</button><b class="dng-n">' + v + '</b><button type="button" class="btn" data-' + ad + '="1" aria-label="Artır"' + (v >= son ? ' disabled' : '') + '>+</button>'; }

/* Oturum 14: iki döngülü dans. Hareket düğmesine basınca sıradaki harekete geçer. */
var DANS = [['alkış', [[30, 16], [-30, 16]], 1], ['ayak vur', [[-30, 22], [30, 22]]], ['dön', [[-34, 0], [34, 0]]], ['zıpla', [[-34, -30], [34, -30]]], ['el salla', [[-26, 26], [30, -34]]], ['eğil', [[-20, 34], [20, 34]]]];
/* Ekransız hesap: [[hareket, döngü, tur]…] */
function daDansDizi(n1, a, n2, b) { var l = [], i; for (i = 1; i <= n1; i++) a.forEach(function (h) { l.push([h, 1, i]); }); for (i = 1; i <= n2; i++) b.forEach(function (h) { l.push([h, 2, i]); }); return l; }
function daDans(kok) {
  var n = [2, 3], h = [0, 1, 2], j = -1, vur = false, saat = daDeneSaat(function () { j = -1; vur = false; ciz(); });
  function dizi() { return daDansDizi(n[0], [h[0], h[1]], n[1], [h[2]]); }
  function har(i) { return '<button type="button" class="btn dns-h" data-h="' + i + '" title="Hareketi değiştir">' + DANS[h[i]][0] + '</button>'; }
  function cocuk(q) { // q: hareketin sırası, -1 dururken
    var d = q < 0 ? [[-26, 34], [26, 34]] : DANS[q][1], y = q === 3 && vur ? -34 : 0, eg = q === 5 && vur, L = function (a, b, c, e) { return '<path d="M' + a + ' ' + b + 'L' + c + ' ' + e + '"/>'; }, ba = eg ? 126 : 96;
    if (q >= 0 && !vur) d = [[-26, 34], [26, 34]];
    var s = '<g fill="none" stroke="#111" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" transform="translate(180 ' + (18 + y) + ')' + (q === 2 && vur ? ' scale(.35 1)' : '') + '"><circle cx="0" cy="' + (ba - 62) + '" r="31" fill="#fff"/><path d="M-9 ' + (ba - 54) + 'q9 9 18 0" stroke-width="5"/><circle cx="-11" cy="' + (ba - 68) + '" r="3" stroke-width="3" fill="#111"/><circle cx="11" cy="' + (ba - 68) + '" r="3" stroke-width="3" fill="#111"/>' +
      L(0, ba - 30, 0, 184) + d.map(function (k) { return L(0, ba - 4, k[0] * 1.75, ba - 4 + k[1] * 1.75); }).join('');
    if (q === 0 && vur) s += L(52, ba + 24, 6, ba + 34) + L(-52, ba + 24, -6, ba + 34);
    s += eg ? '<path d="M0 184L-34 206L-26 246M0 184L34 206L26 246"/>' : q === 1 && vur ? '<path d="M0 184L-30 246M0 184L46 196L42 236"/>' : '<path d="M0 184L-30 246M0 184L30 246"/>'; s += '</g>';
    if (q === 2 && vur) s += '<path d="M98 230A82 24 0 1 0 262 230" fill="none" stroke="#d9480f" stroke-width="8" stroke-linecap="round"/><path d="M280 208L274 246L246 226Z" fill="#d9480f"/>';
    if (q === 1 && vur) s += '<path d="M200 272H250" stroke="#d9480f" stroke-width="9" stroke-linecap="round"/>'; if (q === 3 && vur) s += '<path d="M130 282H230" stroke="#7d746a" stroke-width="6" stroke-linecap="round" stroke-dasharray="12 10"/>';
    if (q === 0 && vur) s += '<path d="M180 118V104M206 124L216 112M154 124L144 112" stroke="#d9480f" stroke-width="7" stroke-linecap="round" transform="translate(0 6)"/>';
    return s;
  }
  function ciz() {
    var l = dizi(), s = j < 0 ? null : l[j];
    kok.innerHTML = '<div class="dng-sol"><div class="dng-kod dns-1">' + daDeneSayi('n1', n[0], 1, 4) + '<span class="dng-ay">x [ ' + har(0) + ' , ' + har(1) + ' ]</span></div><div class="dng-kod dns-2"><b class="dns-arti">+</b>' + daDeneSayi('n2', n[1], 1, 4) + '<span class="dng-ay">x [ ' + har(2) + ' ]</span></div>' +
      '<div class="dng-is"><button type="button" class="btn primary" data-kos>Çalıştır</button><button type="button" class="btn" data-bas>Durdur</button></div><p class="dng-tur" role="status">' + (s ? '<b>' + s[1] + '. döngü, ' + s[2] + '. tur:</b> ' + DANS[s[0]][0] : j === -2 ? 'Bitti: <b>' + l.length + ' hareket</b>. ' + n[0] + ' x 2 + ' + n[1] + ' x 1' : 'Hareketin üstüne basınca değişir.') + '</p></div>' +
      '<div class="dns-sag"><svg class="dng-harita" viewBox="0 0 360 300" role="img" aria-label="Dans eden çocuk">' + cocuk(s ? s[0] : -1) + '</svg><div class="dns-ritim" aria-hidden="true">' + l.map(function (x, i) { return '<i class="' + (x[1] === 1 ? 'a' : 'b') + (i === j ? ' simdi' : i < j || j === -2 ? ' oldu' : '') + '"></i>'; }).join('') + '</div></div>';
  }
  daDeneDugme(kok, function (d) {
    if ('kos' in d) { j = -1; vur = false; saat.bas(function () { if (vur) { vur = false; ciz(); return 260; } if (++j >= dizi().length) { j = -2; saat.sur = false; ciz(); return 0; } vur = true; ciz(); return 620; }); return; }
    saat.kes(); j = -1; vur = false; if (d.n1) n[0] = Math.max(1, Math.min(4, n[0] + +d.n1)); if (d.n2) n[1] = Math.max(1, Math.min(4, n[1] + +d.n2)); if (d.h) h[d.h] = (h[d.h] + 1) % DANS.length; ciz();
    if (d.h && typeof daSigdir === 'function') daSigdir();
  });
  ciz();
}

/* Oturum 15: iç içe döngüyle boyama. Satır sonunda en sola dönme adımı kapatılınca robot tahtadan çıkar. */
/* Ekransız hesap: adımlar [tür, satır, kare]: b boya, s satır sonu, x tahta dışı */
function daIzgaraAdim(satir, kare, don) { var l = [], i, j; for (i = 0; i < satir; i++) { if (i && !don) { l.push(['x', i, kare]); return l; } for (j = 0; j < kare; j++) l.push(['b', i, j]); l.push(['s', i, kare]); } return l; }
function daIzgara(kok) {
  var s = 3, k = 3, don = true, j = -1, saat = daDeneSaat(function () { j = -1; ciz(); });
  function ciz() {
    var l = daIzgaraAdim(s, k, don), a = j >= 0 && j < l.length ? l[j] : null, bitti = j >= l.length, top = l.slice(0, bitti ? l.length : j + 1).filter(function (q) { return q[0] === 'b'; }).length, B = Math.min(58, 300 / k, 232 / s), x0 = (360 - k * B) / 2 - 14, y0 = (290 - s * B) / 2, h = '', i, t;
    for (i = 0; i < s; i++) for (t = 0; t < k; t++) { var no = i * k + t, dolu = no < top; h += '<rect x="' + (x0 + t * B + 2) + '" y="' + (y0 + i * B + 2) + '" width="' + (B - 4) + '" height="' + (B - 4) + '" rx="6" fill="' + (dolu ? '#fdba74' : '#fff') + '" stroke="#111" stroke-width="3"/>' + (dolu ? '<text x="' + (x0 + t * B + B / 2) + '" y="' + (y0 + i * B + B / 2 + B * .14) + '" text-anchor="middle" font-size="' + B * .42 + '" font-weight="700" fill="#111">' + (no + 1) + '</text>' : ''); }
    var r = a ? a[0] === 'b' ? [a[1], a[2]] : a[0] === 's' ? [a[1], k] : [a[1], k] : bitti && l[l.length - 1][0] === 'x' ? [1, k] : null;
    if (r) h += '<g transform="translate(' + (x0 + r[1] * B + (r[1] === k ? B * .5 : B * .78)) + ' ' + (y0 + r[0] * B + (r[1] === k ? B * .5 : B * .24)) + ') scale(' + B / 78 + ')"><rect x="-19" y="-17" width="38" height="34" rx="9" fill="#fff" stroke="#111" stroke-width="5"/><circle cx="-8" cy="-4" r="4" fill="#111"/><circle cx="8" cy="-4" r="4" fill="#111"/><path d="M-8 8H8" stroke="#111" stroke-width="4" stroke-linecap="round"/></g>';
    var hata = (a && a[0] === 'x') || (bitti && !don && s > 1), y = function (q) { return a && a[0] === q ? ' simdi' : ''; };
    kok.innerHTML = '<div class="dng-sol"><div class="izg-kod"><div class="izg-d' + (a ? ' acik' : '') + '"><div class="dng-kod">' + daDeneSayi('s', s, 1, 4) + '<span>kez: satır</span></div><div class="izg-i' + (a && a[0] === 'b' ? ' acik' : '') + '"><div class="dng-kod">' + daDeneSayi('k', k, 1, 6) + '<span>kez: kare</span></div><p class="izg-k' + y('b') + '">1 kare boya, sağa geç</p></div>' +
      '<p class="izg-k' + y('s') + (hata ? ' hata' : '') + (don ? '' : ' yok') + '">alt satıra geç' + (don ? ', en sola dön' : '') + '</p></div></div><div class="dng-is"><button type="button" class="btn primary" data-kos>Çalıştır</button><button type="button" class="btn" data-don aria-pressed="' + !don + '">' + (don ? '“En sola dön”ü sil' : '“En sola dön”ü geri koy') + '</button></div></div>' +
      '<div class="dns-sag"><svg class="dng-harita" viewBox="0 0 360 290" role="img" aria-label="Boyanan kareler">' + h + '</svg><p class="dng-tur" role="status">' + (hata ? '<b class="izg-hata">Robot tahtanın dışına çıktı!</b> Satır başına dönmedi.' : bitti ? 'Bitti: <b>' + s + ' x ' + k + ' = ' + s * k + ' kare</b>' : a ? '<b>Dış: ' + (a[1] + 1) + '. tur</b>, iç: ' + (a[0] === 'b' ? a[2] + 1 + '. tur' : 'bitti') : 'Dış döngü satırı, iç döngü kareyi sayar.') + '</p></div>';
  }
  daDeneDugme(kok, function (d) {
    if ('kos' in d) { j = -1; saat.bas(function () { var l = daIzgaraAdim(s, k, don); if (++j >= l.length) { saat.sur = false; ciz(); return 0; } ciz(); return l[j][0] === 'b' ? 480 : 720; }); return; }
    saat.kes(); j = -1; if (d.s) s = Math.max(1, Math.min(4, s + +d.s)); if (d.k) k = Math.max(1, Math.min(6, k + +d.k)); if ('don' in d) don = !don; ciz();
  });
  ciz();
}

/* Oturum 16: örnek masaüstü oyunu. Kırmızı karede 2 geri, mor karede 2 kez daha zar. Solda akışın o an çalışan kutusu yanar. */
var OYUN16 = { N: 17, kirmizi: [5, 10, 14], mor: [7] };
/* Ekransız hesap: bir zar. {iz: geçilen kareler, geri: kırmızıya geldi mi, mor, son: varılan kare} */
function daOyunTur(yer, zar) { var iz = [], i, y = yer, r = { geri: false, mor: false }; for (i = 0; i < zar && y < OYUN16.N; i++) iz.push(++y); if (OYUN16.kirmizi.indexOf(y) >= 0) { r.geri = true; iz.push(--y, --y); } r.mor = !r.geri && OYUN16.mor.indexOf(y) >= 0; r.iz = iz; r.son = y; return r; }
function daOyun(kok) {
  var AK = [['bas', 'Başla'], ['zar', 'Zar at, ilerle'], ['kir', 'Eğer kırmızıdaysan: 2 geri git'], ['mor', 'Eğer mordaysan: 2 kez tekrar et: zar at'], ['bit', 'Eğer bitişteysen: Bitir']], yer = 0, zar = 0, atis = 0, simdi = 'bas', soz = '', saat = daDeneSaat(function () { yer = 0; zar = 0; atis = 0; simdi = 'bas'; soz = ''; ciz(); });
  function xy(i) { var s = Math.floor(i / 6), k = i % 6; return [12 + (s % 2 ? 5 - k : k) * 56, 200 - s * 84]; }
  function nokta(n) { return ({ 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, 1], [-1, 1], [1, -1]], 5: [[-1, -1], [1, 1], [-1, 1], [1, -1], [0, 0]], 6: [[-1, -1], [1, 1], [-1, 1], [1, -1], [-1, 0], [1, 0]] })[n] || []; }
  function ciz() {
    var h = '', i, p, bitti = yer === OYUN16.N && !saat.sur; for (i = 0; i <= OYUN16.N; i++) { p = xy(i); if (i < OYUN16.N) { var q = xy(i + 1); h = '<path d="M' + (p[0] + 25) + ' ' + (p[1] + 25) + 'L' + (q[0] + 25) + ' ' + (q[1] + 25) + '" stroke="#cbd5e1" stroke-width="10"/>' + h; } }
    for (i = 0; i <= OYUN16.N; i++) { p = xy(i); var r = OYUN16.kirmizi.indexOf(i) >= 0 ? '#dc2626' : OYUN16.mor.indexOf(i) >= 0 ? '#7c3aed' : i === 0 || i === OYUN16.N ? '#15803d' : '#fff'; h += '<rect x="' + p[0] + '" y="' + p[1] + '" width="50" height="50" rx="8" fill="' + r + '" stroke="#111" stroke-width="3"/><text x="' + (p[0] + 25) + '" y="' + (p[1] + (i === 0 || i === OYUN16.N ? 30 : 33)) + '" text-anchor="middle" font-size="' + (i === 0 || i === OYUN16.N ? 14 : 21) + '" font-weight="700" fill="' + (r === '#fff' ? '#111' : '#fff') + '">' + (i === 0 ? 'Başla' : i === OYUN16.N ? 'Bitiş' : i) + '</text>'; }
    p = xy(yer); h += '<g transform="translate(' + (p[0] + 40) + ' ' + (p[1] + 2) + ')"><path d="M-13 18C-13 4 -6 4 -5 -4A10 10 0 1 1 5 -4C6 4 13 4 13 18Z" fill="#facc15" stroke="#111" stroke-width="4" stroke-linejoin="round"/></g>';
    kok.innerHTML = '<div class="dng-sol"><ol class="oyn-akis">' + AK.map(function (a) { return '<li class="' + a[0] + (simdi === a[0] ? ' simdi' : '') + '">' + a[1] + '</li>'; }).join('') + '</ol><div class="dng-is oyn-is"><svg class="oyn-zar" viewBox="-30 -30 60 60" role="img" aria-label="' + (zar ? 'Zar: ' + zar : 'Zar atılmadı') + '"><rect x="-26" y="-26" width="52" height="52" rx="10" fill="#fff" stroke="#111" stroke-width="5"/>' + nokta(zar).map(function (a) { return '<circle cx="' + a[0] * 14 + '" cy="' + a[1] * 14 + '" r="5" fill="#111"/>'; }).join('') + '</svg>' +
      '<button type="button" class="btn primary" data-at' + (saat.sur || bitti ? ' disabled' : '') + '>Zar at</button><button type="button" class="btn" data-bas>Baştan</button></div></div><div class="dns-sag"><svg class="dng-harita" viewBox="0 0 356 262" role="img" aria-label="Oyun yolu, piyon ' + yer + '. karede">' + h + '</svg><p class="dng-tur" role="status">' + (soz || 'Zarı at, yanan kutuyu izle.') + '</p></div>';
  }
  function at() {
    var ek = 0, sira = [], T = null;
    function tur() { zar = 1 + Math.floor(Math.random() * 6); atis++; T = daOyunTur(yer, zar); sira = T.iz.slice(); simdi = 'zar'; soz = '<b>' + atis + '. atış:</b> ' + zar + ' geldi.'; ciz(); return 700; }
    var ilk = true;
    saat.bas(function () {
      if (ilk) { ilk = false; return tur(); }
      if (sira.length) { if (T.geri && sira.length === 2) { if (simdi !== 'kir') { simdi = 'kir'; soz = '<b>Kırmızı kare!</b> 2 adım geri.'; ciz(); return 900; } } yer = sira.shift(); ciz(); return 330; }
      if (yer === OYUN16.N) { simdi = 'bit'; saat.sur = false; soz = '<b>Bitiş!</b> ' + atis + ' atışta geldin.'; ciz(); return 0; }
      if (T.mor && !ek) { ek = 2; simdi = 'mor'; soz = '<b>Mor kare!</b> 2 kez daha zar at.'; T = { iz: [] }; ciz(); return 1100; }
      if (ek) { ek--; return tur(); }
      saat.sur = false; simdi = 'zar'; soz = '<b>' + yer + '. karedesin.</b> Bitişe gelmedin, yeniden zar at.'; ciz(); return 0;
    });
  }
  daDeneDugme(kok, function (d) { if ('at' in d) { if (!saat.sur) at(); } else { saat.kes(); yer = 0; zar = 0; atis = 0; simdi = 'bas'; soz = ''; ciz(); } });
  ciz();
}
if (typeof module !== 'undefined') module.exports = { yol: daDonguYol, en: daDonguEn, dans: daDansDizi, izgara: daIzgaraAdim, oyun: daOyunTur, OYUN16: OYUN16 };
