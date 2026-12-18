/* Resim Makinesi (Dijital Dunya, Oturum 13)
   Ogrenci tarifin parcalarini secer; secmedigi parcalari makine rastgele secer.
   Resim tamamen SVG ile burada cizilir: internet, hesap ya da dis servis gerekmez. */
(function () {
  var SIRA = [
    { k: 'ne', b: 'NE?', o: [['kedi', 'kedi'], ['robot', 'robot'], ['roket', 'roket'], ['kaplumbaga', 'kaplumbağa']] },
    { k: 'yer', b: 'NEREDE?', o: [['deniz', 'deniz kenarı'], ['uzay', 'uzay'], ['orman', 'orman'], ['sehir', 'şehir']] },
    { k: 'zaman', b: 'NE ZAMAN?', o: [['gunduz', 'gündüz'], ['aksam', 'akşam'], ['gece', 'gece']] },
    { k: 'stil', b: 'NASIL?', o: [['renkli', 'renkli'], ['kalem', 'kara kalem'], ['sulu', 'sulu boya']] }
  ];
  var st = document.getElementById('rm');
  var secim = {}, son = null, sayac = 0, hataAcik = false;

  function rnd(a) { return a[Math.floor(Math.random() * a.length)]; }
  function ad(k, v) { var r = SIRA.filter(function (s) { return s.k === k; })[0]; return r.o.filter(function (o) { return o[0] === v; })[0][1]; }

  /* ---------------- cizim parcalari (viewBox 640x400) */
  function gok(yer, zaman) {
    if (yer === 'uzay') return '<rect width="640" height="400" fill="#0b1020"/>';
    if (zaman === 'gece') return '<rect width="640" height="400" fill="#1e293b"/>';
    if (zaman === 'aksam') return '<defs><linearGradient id="ak" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7c3aed"/><stop offset=".55" stop-color="#f472b6"/><stop offset="1" stop-color="#fdba74"/></linearGradient></defs><rect width="640" height="400" fill="url(#ak)"/>';
    return '<rect width="640" height="400" fill="#bae6fd"/>';
  }
  function yildizlar(n) {
    var s = '';
    for (var i = 0; i < n; i++) s += '<circle cx="' + Math.round(Math.random() * 640) + '" cy="' + Math.round(Math.random() * 220) + '" r="' + (1 + Math.random() * 2).toFixed(1) + '" fill="#fff"/>';
    return s;
  }
  function gunes(x, y) { return '<circle cx="' + x + '" cy="' + y + '" r="34" fill="#facc15" stroke="#111" stroke-width="3"/>'; }
  function ay(x, y) { return '<circle cx="' + x + '" cy="' + y + '" r="28" fill="#fef9c3"/><circle cx="' + (x + 13) + '" cy="' + (y - 7) + '" r="25" fill="#1e293b"/>'; }
  function gokCisim(yer, zaman) {
    var s = '';
    if (zaman === 'gece' || yer === 'uzay') s += yildizlar(40);
    if (zaman === 'gunduz') s += gunes(560, 70);
    else if (zaman === 'aksam') s += '<circle cx="520" cy="250" r="44" fill="#fb923c"/>';
    else if (yer === 'uzay') s += '<circle cx="560" cy="70" r="30" fill="#facc15"/>';
    else s += ay(560, 70);
    return s;
  }
  function zemin(yer, zaman) {
    var gece = zaman === 'gece';
    if (yer === 'deniz') return '<rect y="250" width="640" height="80" fill="' + (gece ? '#1e3a8a' : '#38bdf8') + '"/>' +
      '<path d="M0 262 q20 -10 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0" fill="none" stroke="#fff" stroke-width="3" opacity=".6"/>' +
      '<rect y="320" width="640" height="80" fill="' + (gece ? '#a16207' : '#fde68a') + '"/>';
    if (yer === 'uzay') return '<ellipse cx="320" cy="430" rx="460" ry="120" fill="#9ca3af" stroke="#111" stroke-width="3"/>' +
      '<ellipse cx="140" cy="350" rx="34" ry="9" fill="#6b7280"/><ellipse cx="500" cy="365" rx="44" ry="11" fill="#6b7280"/>';
    if (yer === 'orman') {
      var t = '<rect y="300" width="640" height="100" fill="' + (gece ? '#14532d' : '#4ade80') + '"/>';
      [[70, 300], [170, 290], [470, 292], [580, 304]].forEach(function (p) {
        t += '<rect x="' + (p[0] - 8) + '" y="' + (p[1] - 50) + '" width="16" height="52" fill="#78350f"/>' +
          '<path d="M' + (p[0] - 48) + ' ' + (p[1] - 40) + ' L' + p[0] + ' ' + (p[1] - 150) + ' L' + (p[0] + 48) + ' ' + (p[1] - 40) + ' z" fill="' + (gece ? '#166534' : '#16a34a') + '" stroke="#111" stroke-width="3"/>';
      });
      return t;
    }
    var b = '<rect y="320" width="640" height="80" fill="#6b7280"/><rect y="352" width="640" height="6" fill="#f8fafc" opacity=".7"/>';
    [[20, 150, 90], [130, 200, 70], [450, 130, 80], [550, 190, 80]].forEach(function (p) {
      b += '<rect x="' + p[0] + '" y="' + (320 - p[1]) + '" width="' + p[2] + '" height="' + p[1] + '" fill="#cbd5e1" stroke="#111" stroke-width="3"/>';
      for (var yy = 320 - p[1] + 16; yy < 300; yy += 34)
        for (var xx = p[0] + 12; xx < p[0] + p[2] - 18; xx += 26)
          b += '<rect x="' + xx + '" y="' + yy + '" width="14" height="18" fill="' + (gece ? '#fde047' : '#e0f2fe') + '" stroke="#111" stroke-width="1.5"/>';
    });
    return b;
  }
  function goz(x, y) { return '<circle cx="' + x + '" cy="' + y + '" r="6" fill="#111"/>'; }
  function ozne(ne, x, hata) {
    var y = 300, s = '';
    if (ne === 'kedi') {
      s += '<path d="M' + (x + 60) + ' ' + (y - 20) + ' q50 -10 40 -70" fill="none" stroke="#111" stroke-width="12" stroke-linecap="round"/>' +
        '<path d="M' + (x + 60) + ' ' + (y - 20) + ' q50 -10 40 -70" fill="none" stroke="#fb923c" stroke-width="7" stroke-linecap="round"/>';
      var bac = hata === 'bacak' ? [-40, -22, -4, 26, 44] : [-36, -14, 22, 44];
      bac.forEach(function (d) { s += '<rect x="' + (x + d) + '" y="' + (y - 10) + '" width="13" height="34" rx="5" fill="#fb923c" stroke="#111" stroke-width="3"/>'; });
      s += '<ellipse cx="' + x + '" cy="' + (y - 20) + '" rx="72" ry="40" fill="#fb923c" stroke="#111" stroke-width="3"/>' +
        '<path d="M' + (x - 92) + ' ' + (y - 86) + ' l8 -40 l26 26 z M' + (x - 38) + ' ' + (y - 86) + ' l-8 -40 l-26 26 z" fill="#fb923c" stroke="#111" stroke-width="3"/>' +
        '<circle cx="' + (x - 65) + '" cy="' + (y - 72) + '" r="38" fill="#fb923c" stroke="#111" stroke-width="3"/>' +
        goz(x - 80, y - 78) + goz(x - 50, y - 78) + (hata === 'goz' ? goz(x - 65, y - 92) : '') +
        '<path d="M' + (x - 72) + ' ' + (y - 58) + ' q7 7 14 0" fill="none" stroke="#111" stroke-width="3"/>';
      return { svg: s, hx: hata === 'bacak' ? x : x - 65, hy: hata === 'bacak' ? y + 6 : y - 85 };
    }
    if (ne === 'robot') {
      s += '<line x1="' + x + '" y1="' + (y - 168) + '" x2="' + x + '" y2="' + (y - 140) + '" stroke="#111" stroke-width="4"/><circle cx="' + x + '" cy="' + (y - 172) + '" r="8" fill="#dc2626" stroke="#111" stroke-width="3"/>' +
        '<rect x="' + (x - 42) + '" y="' + (y - 140) + '" width="84" height="62" rx="10" fill="#94a3b8" stroke="#111" stroke-width="3"/>' +
        goz(x - 18, y - 112) + goz(x + 18, y - 112) + (hata === 'goz' ? goz(x, y - 126) : '') +
        '<rect x="' + (x - 18) + '" y="' + (y - 96) + '" width="36" height="8" fill="#111"/>' +
        '<rect x="' + (x - 58) + '" y="' + (y - 74) + '" width="116" height="84" rx="10" fill="#cbd5e1" stroke="#111" stroke-width="3"/>' +
        '<circle cx="' + x + '" cy="' + (y - 32) + '" r="14" fill="#22d3ee" stroke="#111" stroke-width="3"/>' +
        '<rect x="' + (x - 80) + '" y="' + (y - 66) + '" width="20" height="60" rx="8" fill="#94a3b8" stroke="#111" stroke-width="3"/>' +
        '<rect x="' + (x + 60) + '" y="' + (y - 66) + '" width="20" height="60" rx="8" fill="#94a3b8" stroke="#111" stroke-width="3"/>' +
        '<rect x="' + (x - 40) + '" y="' + (y + 10) + '" width="22" height="20" fill="#475569" stroke="#111" stroke-width="3"/><rect x="' + (x + 18) + '" y="' + (y + 10) + '" width="22" height="20" fill="#475569" stroke="#111" stroke-width="3"/>';
      return { svg: s, hx: x, hy: y - 115 };
    }
    if (ne === 'roket') {
      s += '<path d="M' + (x - 20) + ' ' + (y + 10) + ' q20 50 40 0 z" fill="#f97316" stroke="#111" stroke-width="3"/>' +
        '<path d="M' + (x - 34) + ' ' + (y - 30) + ' l-30 40 l30 0 z M' + (x + 34) + ' ' + (y - 30) + ' l30 40 l-30 0 z" fill="#dc2626" stroke="#111" stroke-width="3"/>' +
        '<path d="M' + (x - 34) + ' ' + (y + 10) + ' L' + (x - 34) + ' ' + (y - 110) + ' Q' + x + ' ' + (y - 190) + ' ' + (x + 34) + ' ' + (y - 110) + ' L' + (x + 34) + ' ' + (y + 10) + ' z" fill="#f8fafc" stroke="#111" stroke-width="3"/>' +
        '<circle cx="' + x + '" cy="' + (y - 90) + '" r="16" fill="#38bdf8" stroke="#111" stroke-width="3"/>' +
        (hata === 'kanat' ? '<path d="M' + (x - 34) + ' ' + (y - 80) + ' l-26 30 l26 0 z" fill="#dc2626" stroke="#111" stroke-width="3"/>' : '');
      return { svg: s, hx: x - 45, hy: y - 60 };
    }
    s += '<rect x="' + (x - 62) + '" y="' + (y - 14) + '" width="22" height="28" rx="8" fill="#86efac" stroke="#111" stroke-width="3"/><rect x="' + (x + 40) + '" y="' + (y - 14) + '" width="22" height="28" rx="8" fill="#86efac" stroke="#111" stroke-width="3"/>' +
      (hata === 'bacak' ? '<rect x="' + (x - 11) + '" y="' + (y - 14) + '" width="22" height="28" rx="8" fill="#86efac" stroke="#111" stroke-width="3"/>' : '') +
      '<path d="M' + (x + 70) + ' ' + (y - 24) + ' l14 6 l-14 6 z" fill="#86efac" stroke="#111" stroke-width="2"/>' +
      '<circle cx="' + (x - 88) + '" cy="' + (y - 34) + '" r="24" fill="#86efac" stroke="#111" stroke-width="3"/>' + goz(x - 96, y - 40) + (hata === 'goz' ? goz(x - 82, y - 46) : '') +
      '<path d="M' + (x - 76) + ' ' + (y - 4) + ' A76 66 0 0 1 ' + (x + 76) + ' ' + (y - 4) + ' z" fill="#15803d" stroke="#111" stroke-width="3"/>' +
      '<path d="M' + (x - 30) + ' ' + (y - 4) + ' l14 -40 l32 0 l14 40 M' + (x - 16) + ' ' + (y - 44) + ' l-30 -10 M' + (x + 16) + ' ' + (y - 44) + ' l30 -10" fill="none" stroke="#14532d" stroke-width="3"/>';
    return { svg: s, hx: hata === 'bacak' ? x : x - 88, hy: hata === 'bacak' ? y : y - 40 };
  }
  var FILTRE = '<defs><filter id="kk"><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncR type="linear" slope="1.25" intercept="-.08"/><feFuncG type="linear" slope="1.25" intercept="-.08"/><feFuncB type="linear" slope="1.25" intercept="-.08"/></feComponentTransfer></filter>' +
    '<filter id="sb"><feTurbulence type="fractalNoise" baseFrequency=".025" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="9"/><feGaussianBlur stdDeviation="1.1"/></filter></defs>';

  /* ---------------- hatalar */
  var HATA_ACIK = {
    goz: 'Bu canlının üç gözü var. Makine gözlerin sayısını karıştırdı.',
    bacak: 'Bacak sayısı yanlış. Makine bacakları saymaz, neye benzediğini tahmin eder.',
    kanat: 'Roketin bir yanında iki kanatçık, öbür yanında bir kanatçık var.',
    gunesgece: 'Gece olduğu hâlde gökyüzünde hem Ay hem güneş var.',
    balik: 'Gökyüzünde bir balık uçuyor. Burada olmaması gerekirdi.'
  };
  function hataSec(t) {
    var h = [];
    if (t.ne !== 'roket') h.push('goz');
    if (t.ne === 'kedi' || t.ne === 'kaplumbaga') h.push('bacak');
    if (t.ne === 'roket') h.push('kanat');
    if (t.zaman === 'gece' && t.yer !== 'uzay') h.push('gunesgece');
    if (t.yer !== 'deniz' && t.yer !== 'uzay') h.push('balik');
    return Math.random() < 0.8 ? rnd(h) : null;
  }

  function ciz(t) {
    var x = 320 + Math.round((Math.random() - 0.5) * (eksikSay(t.kaynak) ? 160 : 30));
    var o = ozne(t.ne, x, t.hata);
    var ek = '', hx = o.hx, hy = o.hy;
    if (t.hata === 'gunesgece') { ek = gunes(90, 70); hx = 90; hy = 70; }
    if (t.hata === 'balik') { ek = '<g transform="translate(150 90)"><ellipse rx="30" ry="15" fill="#f472b6" stroke="#111" stroke-width="3"/><path d="M28 0 l20 -14 l0 28 z" fill="#f472b6" stroke="#111" stroke-width="3"/><circle cx="-14" cy="-3" r="3" fill="#111"/></g>'; hx = 160; hy = 90; }
    var f = t.stil === 'kalem' ? ' filter="url(#kk)"' : t.stil === 'sulu' ? ' filter="url(#sb)" opacity=".92"' : '';
    var halka = hataAcik && t.hata ? '<circle cx="' + hx + '" cy="' + hy + '" r="46" fill="none" stroke="#dc2626" stroke-width="6" stroke-dasharray="10 6"/>' : '';
    return '<svg viewBox="0 0 640 400" role="img" aria-label="Makinenin yaptığı resim">' + FILTRE +
      '<g' + f + '>' + gok(t.yer, t.zaman) + gokCisim(t.yer, t.zaman) + zemin(t.yer, t.zaman) + ek + o.svg + '</g>' + halka + '</svg>';
  }
  function eksikSay(k) { return ['ne', 'yer', 'zaman', 'stil'].filter(function (x) { return k[x] === 'makine'; }).length; }

  function uret() {
    var t = { kaynak: {} };
    SIRA.forEach(function (s) {
      if (secim[s.k]) { t[s.k] = secim[s.k]; t.kaynak[s.k] = 'sen'; }
      else { t[s.k] = rnd(s.o)[0]; t.kaynak[s.k] = 'makine'; }
    });
    t.hata = hataSec(t);
    hataAcik = false;
    sayac++;
    son = t;
  }

  /* ---------------- ekran */
  function satirlar() {
    return SIRA.map(function (s) {
      return '<div class="rrow"><b>' + s.b + '</b><div class="rchips">' + s.o.map(function (o) {
        return '<button type="button" class="rchip' + (secim[s.k] === o[0] ? ' on' : '') + '" data-k="' + s.k + '" data-v="' + o[0] + '">' + o[1] + '</button>';
      }).join('') + '</div></div>';
    }).join('');
  }
  function tarifHtml(t) {
    return '<div class="rtarif"><span class="rtl">Makinenin okuduğu tarif:</span> ' + ['ne', 'yer', 'zaman', 'stil'].map(function (k) {
      var v = ad(k, t[k]);
      return t.kaynak[k] === 'makine' ? '<span class="m">' + v + '</span>' : '<span class="s">' + v + '</span>';
    }).join(' · ') + (eksikSay(t.kaynak) ? '<br><small><span class="m">turuncu</span> yazanları sen söylemedin, makine kendisi seçti.</small>'
      : '<br><small>Tarifin hepsini sen verdin. Makineye seçecek yer bırakmadın.</small>') + '</div>';
  }
  function goster() {
    var secilen = Object.keys(secim).length;
    var h = '<p class="mstep">1. Tarifini seç</p>' + satirlar() +
      '<p class="rnote">' + (secilen ? secilen + ' parça seçtin. Seçmediğin parçaları makine kendisi seçecek.' : 'Hiç seçmezsen her şeyi makine seçer.') + '</p>' +
      '<div class="mbtns"><button class="go" data-a="yap">Resmi yap</button>' + (secilen ? '<button data-a="temizle">Seçimleri temizle</button>' : '') + '</div>';
    if (son) {
      h += '<p class="mstep" style="margin-top:22px">2. Makinenin resmi</p>' + tarifHtml(son) +
        '<div class="rcanvas">' + ciz(son) + '</div>' +
        '<p class="rnote">Bu tarifle yapılan ' + sayac + '. resim</p>' +
        (hataAcik ? '<div class="avfb ' + (son.hata ? 'y' : 'd') + '">' + (son.hata ? '<b>Buldun mu?</b> ' + HATA_ACIK[son.hata] : '<b>Bu kez hata görünmüyor.</b> Ama her resimde dikkatli bakmak gerek.') + '</div>' : '') +
        '<div class="mbtns"><button data-a="yeniden">Yeniden yap</button><button class="no" data-a="bak">Dikkatli bak</button></div>' +
        '<div class="avpaper"><b>Kâğıdına yaz:</b> Kısa tarifte ne oldu? Ayrıntılı tarifte ne oldu? Örnek: “Sadece kedi deyince yeri makine seçti.”</div>';
    }
    st.innerHTML = h;
  }
  function yap(sifirla) {
    if (sifirla) sayac = 0;
    st.querySelector('.mbtns').insertAdjacentHTML('afterend', '<p class="rnote rbusy">Makine çiziyor…</p>');
    setTimeout(function () { uret(); goster(); var c = st.querySelector('.rcanvas'); if (c) c.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 550);
  }
  st.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.k) {
      secim[b.dataset.k] = secim[b.dataset.k] === b.dataset.v ? undefined : b.dataset.v;
      if (!secim[b.dataset.k]) delete secim[b.dataset.k];
      son = null; sayac = 0; goster(); return;
    }
    var a = b.dataset.a;
    if (a === 'yap') yap(true);
    else if (a === 'yeniden') yap(false);
    else if (a === 'temizle') { secim = {}; son = null; sayac = 0; goster(); }
    else if (a === 'bak') { hataAcik = true; goster(); }
  });
  goster();
})();
