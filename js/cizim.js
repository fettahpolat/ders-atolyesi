/* Cizimi Tahmin Et: cocuklarin ogrettigi cizimlerden k-en-yakin-komsu ile tahmin */
(function () {
  var KAT = [
    { id: 'gunes', ad: 'Güneş', em: '☀️', cagri: 'bir GÜNEŞ' },
    { id: 'ev', ad: 'Ev', em: '🏠', cagri: 'bir EV' },
    { id: 'balik', ad: 'Balık', em: '🐟', cagri: 'bir BALIK' }
  ];
  var TUR = 4;            /* her seyden 4 ornek */
  var G = 32;             /* ozellik izgarasi */
  var W = 640, H = 440;   /* cizim alani ic boyutu */
  var cz = document.getElementById('cz');
  var ex = [];            /* {k, s (cizgiler), f (ozellik)} */
  var mode = 'ogret', ti = 0, ok = 0, top = 0, son = null;
  var strokes = [], cur = null, cv, ctx;

  function katBy(id) { for (var i = 0; i < KAT.length; i++) if (KAT[i].id === id) return KAT[i]; }
  function hedef() { return KAT[ti % KAT.length]; }
  function sayi(id) { return ex.filter(function (e) { return e.k === id; }).length; }

  /* ---------- cizim ---------- */
  function ciz(c, list, w, h, lw) {
    c.clearRect(0, 0, w, h);
    c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = lw; c.strokeStyle = '#1f2937';
    list.forEach(function (s) {
      c.beginPath();
      c.moveTo(s[0][0], s[0][1]);
      if (s.length === 1) c.lineTo(s[0][0] + 0.1, s[0][1]);
      for (var i = 1; i < s.length; i++) c.lineTo(s[i][0], s[i][1]);
      c.stroke();
    });
  }
  function pos(e) {
    var r = cv.getBoundingClientRect();
    return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H];
  }
  function bagla() {
    cv = document.getElementById('czcv');
    ctx = cv.getContext('2d');
    cv.addEventListener('pointerdown', function (e) {
      e.preventDefault(); cv.setPointerCapture(e.pointerId);
      cur = [pos(e)]; strokes.push(cur); ciz(ctx, strokes, W, H, 12);
    });
    cv.addEventListener('pointermove', function (e) {
      if (!cur) return; e.preventDefault();
      cur.push(pos(e)); ciz(ctx, strokes, W, H, 12);
    });
    function bit() { cur = null; durum(); }
    cv.addEventListener('pointerup', bit);
    cv.addEventListener('pointercancel', bit);
    ciz(ctx, strokes, W, H, 12);
  }

  /* ---------- ozellik: kirp, olcekle, bulanikla ---------- */
  var off = document.createElement('canvas'); off.width = off.height = G;
  var octx = off.getContext('2d');
  function ozellik(list) {
    var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    list.forEach(function (s) { s.forEach(function (p) {
      if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0]; if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1];
    }); });
    var w = Math.max(x1 - x0, 1), h = Math.max(y1 - y0, 1), sc = (G - 6) / Math.max(w, h);
    var dx = (G - w * sc) / 2 - x0 * sc, dy = (G - h * sc) / 2 - y0 * sc;
    var t = list.map(function (s) { return s.map(function (p) { return [p[0] * sc + dx, p[1] * sc + dy]; }); });
    ciz(octx, t, G, G, 2.2);
    var d = octx.getImageData(0, 0, G, G).data, a = new Float32Array(G * G), b = new Float32Array(G * G);
    for (var i = 0; i < G * G; i++) a[i] = d[i * 4 + 3] / 255;
    for (var y = 0; y < G; y++) for (var x = 0; x < G; x++) {
      var s = 0, n = 0;
      for (var yy = -1; yy <= 1; yy++) for (var xx = -1; xx <= 1; xx++) {
        var X = x + xx, Y = y + yy;
        if (X >= 0 && Y >= 0 && X < G && Y < G) { s += a[Y * G + X]; n++; }
      }
      b[y * G + x] = s / n;
    }
    var m = 0; for (i = 0; i < b.length; i++) m += b[i] * b[i];
    m = Math.sqrt(m) || 1; for (i = 0; i < b.length; i++) b[i] /= m;
    return b;
  }
  function benzer(a, b) { var s = 0; for (var i = 0; i < a.length; i++) s += a[i] * b[i]; return s; }
  function tahmin(f) {
    var near = ex.map(function (e) { return { k: e.k, s: benzer(f, e.f) }; })
      .sort(function (a, b) { return b.s - a.s; });
    var en = {}; KAT.forEach(function (k) { en[k.id] = 0; });
    near.forEach(function (n) { if (n.s > en[n.k]) en[n.k] = n.s; });
    var oy = {}; near.slice(0, Math.min(3, near.length)).forEach(function (n) { oy[n.k] = (oy[n.k] || 0) + n.s; });
    var best = null; for (var k in oy) if (!best || oy[k] > oy[best]) best = k;
    var tot = 0, p = {};
    KAT.forEach(function (k) { p[k.id] = Math.pow(Math.max(en[k.id], 0.01), 6); tot += p[k.id]; });
    KAT.forEach(function (k) { p[k.id] = p[k.id] / tot; });
    return { k: best, p: p };
  }

  /* ---------- ekran ---------- */
  function kucuk(list) {
    var c = document.createElement('canvas'); c.width = 64; c.height = 44;
    var t = list.map(function (s) { return s.map(function (p) { return [p[0] / 10, p[1] / 10]; }); });
    ciz(c.getContext('2d'), t, 64, 44, 1.6);
    return c;
  }
  function raflar() {
    var h = '<div class="czraf">';
    KAT.forEach(function (k) {
      h += '<div class="czrow"><b>' + k.em + ' ' + k.ad + ' <i>' + sayi(k.id) + '</i></b><div class="czth" data-k="' + k.id + '"></div></div>';
    });
    return h + '</div>';
  }
  function rafDoldur() {
    ex.forEach(function (e) {
      var box = cz.querySelector('.czth[data-k="' + e.k + '"]');
      if (box) box.appendChild(kucuk(e.s));
    });
  }
  function alan() {
    return '<div class="czwrap"><canvas id="czcv" width="' + W + '" height="' + H + '"></canvas>' +
      '<p class="czhint">Parmağınla ya da kalemle buraya çiz</p></div>';
  }
  function durum() {
    var bos = !strokes.length, hint = cz.querySelector('.czhint');
    if (hint) hint.style.display = bos ? '' : 'none';
    cz.querySelectorAll('[data-need]').forEach(function (b) { b.disabled = bos; });
  }
  function ogretEkran() {
    mode = 'ogret'; strokes = [];
    var n = KAT.length * TUR, k = hedef(), hazir = KAT.every(function (x) { return sayi(x.id) >= 3; });
    var h = '<p class="mstep">1. Öğret · ' + Math.min(ex.length + 1, n) + ' / ' + n + '</p>';
    if (ex.length >= n) {
      h += '<p class="mq">Makineye ' + ex.length + ' çizim öğrettin. Şimdi hiç görmediği çizimleri tahmin etsin.</p>' +
        '<div class="mbtns"><button class="go" data-a="sina">Makineyi sına</button>' +
        '<button data-a="tur">Bir tur daha öğret</button></div>' + raflar();
      cz.innerHTML = h; rafDoldur(); return;
    }
    h += '<p class="czcall">Şimdi ' + k.cagri + ' çiz ' + k.em + '</p>' + alan() +
      '<div class="mbtns"><button class="yes" data-a="ekle" data-need>' + k.ad + ' olarak öğret</button>' +
      '<button data-a="sil" data-need>Sil</button>' +
      (hazir ? '<button class="go" data-a="sina">Yeter, sına</button>' : '') + '</div>' +
      '<div class="mbar"><span style="width:' + (ex.length / n * 100) + '%"></span></div>' + raflar();
    cz.innerHTML = h; rafDoldur(); bagla(); durum();
  }
  function sinaEkran(not) {
    mode = 'sina'; strokes = []; son = null;
    var h = '<p class="mstep">2. Sına · Doğru: ' + ok + ' / ' + top + '</p>' +
      '<p class="czcall">Güneş, ev ya da balık çiz. Makine tahmin etsin.</p>' + alan() +
      '<div class="mbtns"><button class="go" data-a="tahmin" data-need>Ne çizdim?</button>' +
      '<button data-a="sil" data-need>Sil</button></div>' +
      '<div id="czres"></div>' +
      (not ? '<p class="mtip">' + not + '</p>' :
        '<p class="mtip">Bir de makineye hiç öğretmediğin bir şey çiz, mesela bir kedi. Ne diyecek?</p>') +
      '<div class="mbtns czalt"><button data-a="ogretmeye">Biraz daha öğret</button><button data-a="bastan">Baştan başla</button></div>';
    cz.innerHTML = h; bagla(); durum();
  }
  function sonucGoster() {
    var f = ozellik(strokes), t = tahmin(f), k = katBy(t.k);
    son = { s: strokes.slice(), f: f, k: t.k };
    var bars = KAT.map(function (x) {
      var p = Math.round(t.p[x.id] * 100);
      return '<div class="czbar"><span>' + x.em + ' ' + x.ad + '</span><div class="mbar"><span style="width:' + p + '%"></span></div><b>%' + p + '</b></div>';
    }).join('');
    document.getElementById('czres').innerHTML =
      '<p class="mq">Makine diyor ki:</p><div class="mguess">' + k.em + ' ' + k.ad + '</div>' + bars +
      '<p class="mq" style="margin-top:14px">Doğru bildi mi?</p>' +
      '<div class="mbtns"><button class="yes" data-a="dogru">Doğru</button><button class="no" data-a="yanlis">Yanlış</button></div>';
    cz.querySelectorAll('[data-a="tahmin"],[data-a="sil"]').forEach(function (b) { b.disabled = true; });
  }
  function neydi() {
    var h = '<p class="mq">Aslında ne çizmiştin?</p><div class="mbtns">';
    KAT.forEach(function (x) { if (x.id !== son.k) h += '<button data-a="asil" data-k="' + x.id + '">' + x.em + ' ' + x.ad + '</button>'; });
    h += '<button data-a="asil" data-k="">Hiçbiri</button></div>';
    document.getElementById('czres').innerHTML = h;
  }

  cz.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b || b.disabled) return;
    var a = b.getAttribute('data-a');
    if (a === 'sil') { strokes = []; ciz(ctx, strokes, W, H, 12); durum(); }
    else if (a === 'ekle') {
      ex.push({ k: hedef().id, s: strokes.slice(), f: ozellik(strokes) }); ti++; ogretEkran();
    }
    else if (a === 'tur') { TUR += 2; ogretEkran(); }
    else if (a === 'sina') { sinaEkran(); }
    else if (a === 'tahmin') { sonucGoster(); }
    else if (a === 'dogru') { ok++; top++; sinaEkran('Makine doğru bildi. Çünkü buna benzeyen çizimler görmüştü.'); }
    else if (a === 'yanlis') { top++; neydi(); }
    else if (a === 'asil') {
      var k = b.getAttribute('data-k');
      if (k) {
        ex.push({ k: k, s: son.s, f: son.f });
        sinaEkran('Makine yanıldı. Bu çizimi ' + katBy(k).ad.toLowerCase() + ' olarak ona öğrettin; bir dahakine daha iyi tahmin edebilir.');
      } else {
        sinaEkran('Makine sadece öğrettiğin üç şeyi biliyor. Hiç görmediği bir şeyi görünce de yine bu üçünden birini söylüyor.');
      }
    }
    else if (a === 'ogretmeye') { ogretEkran(); }
    else if (a === 'bastan') { ex = []; ti = 0; ok = 0; top = 0; TUR = 4; ogretEkran(); }
  });

  ogretEkran();
})();
