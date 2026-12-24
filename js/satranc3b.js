/* Ders Atölyesi · Satranç tahtası, 3 boyutlu (js/satranc.js çağırır; docs/MIMARI.md 6.44)
   daSatranc3B(ayar) → {el, goster(hal), dondur(), yok()}. Kural bilmez; yalnız çizer, oynatır ve dokunuşu bildirir.
   ayar: {dokun(kare), tut(kare) → bu taş tutulabilir mi, birak(kare), yavas()}
   Taşlar ve dokular burada üretilir; dışarıdan model ya da resim gelmez. Yalnız hareket varken çizer (pil ve eski bilgisayar için). */
function daSatranc3B(ayar) {
  var T = THREE, DON = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
  var cz = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  var el = cz.domElement; el.className = 'st-3b'; el.setAttribute('aria-hidden', 'true');
  cz.outputColorSpace = T.SRGBColorSpace; cz.toneMapping = T.ACESFilmicToneMapping; cz.toneMappingExposure = 1.02;
  cz.shadowMap.enabled = true; cz.shadowMap.type = T.PCFSoftShadowMap;
  var oran = Math.min(window.devicePixelRatio || 1, 1.75); cz.setPixelRatio(oran);
  var sahne = new T.Scene(), kam = new T.PerspectiveCamera(30, 1, 1, 80);
  var pm = new T.PMREMGenerator(cz), oda = new T.RoomEnvironment(); sahne.environment = pm.fromScene(oda, 0.04).texture; sahne.environmentIntensity = 0.36; pm.dispose();
  var gunes = new T.DirectionalLight(0xfff1dc, 2.5); gunes.position.set(-5.5, 11, 4.5); gunes.castShadow = true;
  gunes.shadow.mapSize.set(2048, 2048); gunes.shadow.radius = 5; gunes.shadow.bias = -0.0004; gunes.shadow.normalBias = 0.02;
  var gk = gunes.shadow.camera; gk.left = gk.bottom = -8.5; gk.right = gk.top = 8.5; gk.near = 2; gk.far = 28;
  sahne.add(gunes); var dolgu = new T.DirectionalLight(0xcfe0ff, 0.45); dolgu.position.set(7, 6, -6); sahne.add(dolgu);

  /* ---------- dokular */
  var tohum = 7; function rs() { tohum = (tohum * 16807) % 2147483647; return tohum / 2147483647; }
  function tuval(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function damar(g, x, y, w, h, renk, koyu, yatay, guc) { // ağaç damarı
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = renk; g.fillRect(x, y, w, h);
    if (yatay) { g.translate(x + w / 2, y + h / 2); g.rotate(Math.PI / 2); g.translate(-h / 2, -w / 2); var t = w; w = h; h = t; x = y = 0; }
    var faz = rs() * 9, dal = 3 + rs() * 7;
    for (var i = -10; i < w + 10; i += 1.5 + rs() * 4) {
      g.globalAlpha = (0.05 + rs() * 0.2) * guc; g.strokeStyle = koyu; g.lineWidth = 0.6 + rs() * 2.2; g.beginPath();
      for (var j = 0; j <= h; j += 16) { var k = x + i + Math.sin(j / h * 2.6 + faz + i * 0.006) * dal; j ? g.lineTo(k, y + j) : g.moveTo(k, y + j); }
      g.stroke();
    }
    g.restore();
  }
  function doku(c, tekrar) { var d = new T.CanvasTexture(c); d.colorSpace = T.SRGBColorSpace; d.anisotropy = Math.min(8, cz.capabilities.getMaxAnisotropy()); if (tekrar) { d.wrapS = d.wrapT = T.RepeatWrapping; d.repeat.set(tekrar, tekrar); } return d; }
  var KN = 208, KR = 96, TOP = KN * 8 + KR * 2, tc = tuval(TOP, TOP), g = tc.getContext('2d');
  ['0', '1', '2', '3'].forEach(function (s) { // çerçeve, dört kenar
    var y = s === '0' ? 0 : TOP - KR; if (s < 2) damar(g, 0, y = s === '0' ? 0 : TOP - KR, TOP, KR, '#4a2713', '#1d0c04', true, 1); else damar(g, s === '2' ? 0 : TOP - KR, KR, KR, TOP - 2 * KR, '#4a2713', '#1d0c04', false, 1);
  });
  for (var a = 0; a < 64; a++) {
    var sy = Math.floor(a / 8), sx = a % 8, ko = (sy + sx) % 2, ton = Math.floor(rs() * 3);
    damar(g, KR + sx * KN, KR + sy * KN, KN, KN, ko ? ['#7a4526', '#734022', '#814a2a'][ton] : ['#e6c998', '#e1c28e', '#ebd1a4'][ton], ko ? '#2e1206' : '#a87a42', false, ko ? 1 : 0.75);
  }
  g.strokeStyle = '#d9b676'; g.lineWidth = 7; g.strokeRect(KR - 12, KR - 12, KN * 8 + 24, KN * 8 + 24);
  g.fillStyle = '#ecd3a2'; g.font = '600 46px Georgia,serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (a = 0; a < 8; a++) {
    var ha = 'abcdefgh'[a], m = KR + a * KN + KN / 2;
    [[m, TOP - 42, ha, 0], [m, 42, ha, 1], [42, m, 8 - a, 0], [TOP - 42, m, 8 - a, 1]].forEach(function (q) { g.save(); g.translate(q[0], q[1]); if (q[3]) g.rotate(Math.PI); g.fillText(q[2], 0, 0); g.restore(); });
  }
  var KEN = TOP / KN; // tahta kenarı, kare birimiyle
  var yanT = tuval(512, 64); damar(yanT.getContext('2d'), 0, 0, 512, 64, '#47240f', '#1b0a03', true, 1);
  var tm = new T.MeshPhysicalMaterial({ map: doku(tc), roughness: 0.42, clearcoat: 0.55, clearcoatRoughness: 0.28 }), ym = new T.MeshPhysicalMaterial({ map: doku(yanT), roughness: 0.45, clearcoat: 0.4 });
  var tahta = new T.Mesh(new T.BoxGeometry(KEN, 0.42, KEN), [ym, ym, tm, ym, ym, ym]); tahta.position.y = -0.21; tahta.receiveShadow = tahta.castShadow = true; sahne.add(tahta);
  var zemin = new T.Mesh(new T.PlaneGeometry(60, 60), new T.ShadowMaterial({ opacity: 0.3 })); zemin.rotation.x = -Math.PI / 2; zemin.position.y = -0.42; zemin.receiveShadow = true; sahne.add(zemin);

  /* ---------- taşlar: torna profili [yarıçap, yükseklik]; 'k' köşe, yoksa yumuşak */
  function torna(p) {
    var n = [], s = [];
    function bitir() { if (s.length > 2) n = n.concat(new T.SplineCurve(s.map(function (q) { return new T.Vector2(q[0], q[1]); })).getPoints(s.length * 5)); else s.forEach(function (q) { n.push(new T.Vector2(q[0], q[1])); }); }
    p.forEach(function (q) { s.push(q); if (q[2]) { bitir(); s = [q]; } }); bitir();
    n.forEach(function (v) { v.x = Math.max(0, v.x); });
    return new T.LatheGeometry(n, 40);
  }
  function taban(r) { return [[0, 0, 1], [r, 0, 1], [r, 0.05], [r * 1.02, 0.09], [r * 0.97, 0.14, 1], [r * 0.86, 0.155], [r * 0.88, 0.19], [r * 0.8, 0.235, 1]]; }
  function yer(o, x, y, z) { o.translate(x || 0, y || 0, z || 0); return o; }
  function kat(l) { return T.mergeGeometries(l.map(function (o) { o = o.index ? o.toNonIndexed() : o; Object.keys(o.attributes).forEach(function (k) { if (k !== 'position' && k !== 'normal' && k !== 'uv') o.deleteAttribute(k); }); return o; })); }
  function atBasi() {
    var s = new T.Shape(); // yandan görünüş, burun +x yönünde
    s.moveTo(-0.24, 0.2); s.bezierCurveTo(-0.34, 0.5, -0.31, 0.8, -0.12, 1.02); s.lineTo(-0.075, 1.17); s.lineTo(0.0, 1.075);
    s.bezierCurveTo(0.1, 1.05, 0.17, 0.97, 0.2, 0.9); s.bezierCurveTo(0.26, 0.82, 0.35, 0.76, 0.375, 0.7); s.bezierCurveTo(0.395, 0.63, 0.35, 0.575, 0.29, 0.575);
    s.bezierCurveTo(0.23, 0.6, 0.17, 0.66, 0.09, 0.66); s.bezierCurveTo(0.07, 0.56, 0.24, 0.45, 0.25, 0.2); s.lineTo(-0.24, 0.2);
    var o = new T.ExtrudeGeometry(s, { depth: 0.16, bevelEnabled: true, bevelThickness: 0.1, bevelSize: 0.05, bevelSegments: 7, curveSegments: 18, steps: 1 }); o.translate(0, 0, -0.08);
    var p = o.attributes.position;
    for (var i = 0; i < p.count; i++) { // boyun kalın, yele ve burun ince
      var x = p.getX(i), y = p.getY(i), k = y < 0.55 ? 1.35 - (y - 0.2) * 0.8 : 1.07 - Math.max(0, x - 0.05) * 1.1 - Math.max(0, y - 0.92) * 1.5; p.setZ(i, p.getZ(i) * Math.max(0.4, k));
    }
    o.deleteAttribute('normal'); o.deleteAttribute('uv'); o = T.mergeVertices(o, 0.002); o.computeVertexNormals();
    o.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(o.attributes.position.count * 2).map(function (_, i) { return i % 2 ? o.attributes.position.getY(i >> 1) : o.attributes.position.getX(i >> 1); }), 2));
    var l = [o];
    [-1, 1].forEach(function (z) { l.push(yer(new T.SphereGeometry(0.028, 12, 10), 0.115, 0.9, z * 0.142)); });
    for (i = 0; i < 6; i++) { var t = i / 5, b = new T.SphereGeometry(0.062, 12, 10); b.scale(0.8, 1.25, 1.1); l.push(yer(b, -0.285 + Math.pow(t, 2.2) * 0.15 - Math.sin(t * 3) * 0.018, 0.42 + t * 0.58, 0)); }
    return l;
  }
  var U = {
    P: function () { return [torna(taban(0.31).concat([[0.2, 0.3], [0.135, 0.42], [0.105, 0.55], [0.12, 0.6, 1], [0.205, 0.625], [0.2, 0.665], [0.1, 0.685, 1]])), yer(new T.SphereGeometry(0.172, 32, 24), 0, 0.81)]; },
    R: function () {
      var l = [torna(taban(0.355).concat([[0.26, 0.31], [0.215, 0.45], [0.2, 0.65], [0.215, 0.75, 1], [0.28, 0.79], [0.285, 0.83, 1], [0.27, 0.86, 1], [0.285, 0.96, 1], [0.19, 0.96, 1], [0.185, 0.9, 1], [0, 0.9, 1]]))];
      for (var i = 0; i < 6; i++) { var b = new T.CylinderGeometry(0.285, 0.285, 0.12, 8, 1, false, 0, 0.66), d = i * Math.PI / 3; // mazgal
        var s = new T.Shape(); s.absarc(0, 0, 0.285, d, d + 0.68, false); s.absarc(0, 0, 0.19, d + 0.68, d, true); b = new T.ExtrudeGeometry(s, { depth: 0.11, bevelEnabled: false, curveSegments: 8 }); b.rotateX(-Math.PI / 2); l.push(yer(b, 0, 0.955)); }
      return l;
    },
    N: function () { return [torna(taban(0.355).concat([[0.3, 0.25], [0.27, 0.29], [0, 0.31, 1]]))].concat(atBasi()); },
    B: function () { return [torna(taban(0.345).concat([[0.21, 0.31], [0.135, 0.48], [0.105, 0.72], [0.12, 0.8, 1], [0.215, 0.825], [0.21, 0.86, 1], [0.13, 0.88], [0.14, 0.91, 1], [0.185, 0.985], [0.19, 1.05], [0.15, 1.16], [0.08, 1.255], [0.045, 1.28, 1]])), yer(new T.SphereGeometry(0.062, 20, 16), 0, 1.32)]; },
    Q: function () {
      var l = [torna(taban(0.375).concat([[0.24, 0.32], [0.155, 0.52], [0.12, 0.88], [0.135, 0.97, 1], [0.24, 1.0], [0.235, 1.04, 1], [0.15, 1.06], [0.155, 1.1, 1], [0.17, 1.2], [0.25, 1.38, 1], [0.215, 1.385, 1], [0.17, 1.34], [0.1, 1.42], [0, 1.45, 1]])), yer(new T.SphereGeometry(0.062, 20, 16), 0, 1.49)];
      for (var i = 0; i < 9; i++) l.push(yer(new T.SphereGeometry(0.04, 12, 10), Math.cos(i * Math.PI / 4.5) * 0.232, 1.392, Math.sin(i * Math.PI / 4.5) * 0.232));
      return l;
    },
    K: function () {
      var h1 = new T.BoxGeometry(0.07, 0.25, 0.06), h2 = new T.BoxGeometry(0.2, 0.07, 0.06);
      return [torna(taban(0.385).concat([[0.25, 0.33], [0.165, 0.55], [0.13, 0.95], [0.145, 1.04, 1], [0.25, 1.07], [0.245, 1.11, 1], [0.16, 1.13], [0.165, 1.17, 1], [0.18, 1.28], [0.235, 1.45, 1], [0.2, 1.5], [0.08, 1.56], [0, 1.57, 1]])), yer(h1, 0, 1.68), yer(h2, 0, 1.7)];
    }
  };
  var bicim = {}; Object.keys(U).forEach(function (k) { bicim[k] = kat(U[k]()); if (k === 'N') bicim[k].rotateY(0.42); });
  function tasDoku(r, k) { var c = tuval(256, 256); damar(c.getContext('2d'), 0, 0, 256, 256, r, k, false, 0.8); return doku(c, 1); }
  var mal = {
    w: new T.MeshPhysicalMaterial({ map: tasDoku('#e3b768', '#8a5a22'), roughness: 0.36, clearcoat: 0.7, clearcoatRoughness: 0.18 }),
    b: new T.MeshPhysicalMaterial({ map: tasDoku('#3a221a', '#0c0504'), roughness: 0.32, clearcoat: 0.85, clearcoatRoughness: 0.16 })
  };
  var kece = new T.MeshStandardMaterial({ color: 0x2f5d3a, roughness: 1 }), keceB = new T.CylinderGeometry(0.33, 0.33, 0.012, 32);
  function tas(c) {
    var w = c === c.toUpperCase(), o = new T.Mesh(bicim[c.toUpperCase()], w ? mal.w : mal.b); o.castShadow = o.receiveShadow = true; o.userData.c = c;
    if (w) o.rotation.y = Math.PI; var kc = new T.Mesh(keceB, kece), kr = c.toUpperCase() === 'P' ? 0.86 : 0.98; kc.scale.set(kr, 1, kr); o.add(kc); return o;
  }
  function yerX(k) { return k % 8 - 3.5; } function yerZ(k) { return Math.floor(k / 8) - 3.5; }

  /* ---------- işaretler */
  function yuzey(b, renk, op) { var m = new T.Mesh(b, new T.MeshBasicMaterial({ color: renk, transparent: true, opacity: op, depthWrite: false, toneMapped: false })); m.rotation.x = -Math.PI / 2; m.visible = false; sahne.add(m); return m; }
  var kb = new T.PlaneGeometry(1, 1), sonI = [yuzey(kb, 0xf2c230, 0.42), yuzey(kb, 0xf2c230, 0.5)], secI = yuzey(kb, 0xffb01f, 0.7), sahI = yuzey(kb, 0xe3261b, 0.65), ustI = yuzey(kb, 0xffffff, 0.22), git = [];
  for (a = 0; a < 28; a++) git.push([yuzey(new T.CircleGeometry(0.15, 28), 0x17663a, 0.8), yuzey(new T.RingGeometry(0.4, 0.48, 40), 0x17663a, 0.9)]);
  function koyI(m, k, y) { m.visible = k >= 0; if (k >= 0) m.position.set(yerX(k), y, yerZ(k)); }

  /* ---------- hareket: süre ms, her karede f(0..1) */
  var har = [], kirli = true, dongu = 0, bitmis = false, sonT = 0, yavasN = 0, dusuk = 0;
  function yumusak(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function oynat(ms, f, son, bekle, kam) { har.push({ b: performance.now() + (bekle || 0), ms: DON ? 1 : ms, f: f, son: son, kam: kam }); iste(); }
  function iste() { kirli = true; if (!dongu && !bitmis) dongu = requestAnimationFrame(kare); }
  function kare(t) {
    dongu = 0; if (bitmis) return; var n = performance.now();
    var l = har; har = []; // geri çağrılar yeni hareket ekleyebilir
    l = l.filter(function (h) { var k = Math.min(1, (n - h.b) / h.ms); if (k < 0) return true; h.f(k); if (k >= 1) { if (h.son) h.son(); return false; } return true; }); har = l.concat(har);
    if (kirli || har.length) { kirli = false; cz.render(sahne, kam); }
    if (har.length) { // yavaş bilgisayar: önce kaliteyi düşür, sonra haber ver
      if (sonT && t - sonT > 90) yavasN++; else if (yavasN) yavasN -= 0.25; sonT = t;
      if (yavasN > 9) { yavasN = 0; dusuk++; if (dusuk === 1) { cz.setPixelRatio(1); gunes.shadow.mapSize.set(1024, 1024); if (gunes.shadow.map) { gunes.shadow.map.dispose(); gunes.shadow.map = null; } } else if (dusuk === 2) cz.shadowMap.enabled = false, gunes.castShadow = false; else if (dusuk === 3 && ayar.yavas) ayar.yavas(); }
      iste();
    } else sonT = 0;
  }

  /* ---------- kamera */
  var K = { aci: 0, egim: 1.02, taraf: 0, sapma: 0, w: 0, h: 0 };
  function kamera() {
    if (!K.w) return; kam.aspect = K.w / K.h; kam.updateProjectionMatrix();
    var genis = K.w / K.h > 1.15, x = genis ? 5.95 : KEN / 2, z = KEN / 2, az = K.taraf + K.sapma, alt = 4, ust = 40, v = new T.Vector3();
    for (var i = 0; i < 16; i++) { // tahtayı kareye tam sığdıran uzaklık
      var u = (alt + ust) / 2, sig = true; konum(u, az);
      [[-x, -0.4, -z], [x, -0.4, -z], [-x, -0.4, z], [x, -0.4, z], [-4, 1.5, -4], [4, 1.5, -4], [-4, 1.5, 4], [4, 1.5, 4]].forEach(function (q) { var c = Math.cos(K.taraf), s = Math.sin(K.taraf); v.set(q[0] * c + q[2] * s, q[1], -q[0] * s + q[2] * c).project(kam); if (Math.abs(v.x) > 0.985 || Math.abs(v.y) > 0.97) sig = false; });
      if (sig) ust = u; else alt = u;
    }
    konum(ust, az); iste();
  }
  function konum(u, az) { kam.position.set(Math.sin(az) * Math.cos(K.egim) * u, Math.sin(K.egim) * u, Math.cos(az) * Math.cos(K.egim) * u); kam.lookAt(0, 0.1, 0); kam.updateMatrixWorld(); }
  var go = new ResizeObserver(function () { var p = el.parentNode; if (!p) return; var w = p.clientWidth, h = p.clientHeight; if (!w || !h || (w === K.w && h === K.h)) return; K.w = w; K.h = h; cz.setSize(w, h, false); kamera(); cz.render(sahne, kam); });

  /* ---------- hal */
  var H = null, tahtaT = [], yan = { w: [], b: [] }, S = { sec: -1, rakip: -1 };
  function alinanYer(c, n) { var w = c === c.toUpperCase(), t = w ? -1 : 1; return [t * -(KEN / 2 + 0.42 + Math.floor(n / 8) * 0.62), t * (3.6 - (n % 8) * 0.8)]; }
  function sil(o) { sahne.remove(o); }
  function kur(t) { // tahtayı oynatmadan dizer
    har = har.filter(function (h) { return h.kam; }); tahtaT.forEach(function (o) { if (o) sil(o); }); yan.w.concat(yan.b).forEach(sil); yan = { w: [], b: [] }; tahtaT = [];
    for (var i = 0; i < 64; i++) if (t[i] !== '.') { var o = tas(t[i]); o.position.set(yerX(i), 0.006, yerZ(i)); tahtaT[i] = o; sahne.add(o); }
    var tam = { P: 8, N: 2, B: 2, R: 2, Q: 1 };
    ['w', 'b'].forEach(function (r) { ['Q', 'R', 'B', 'N', 'P'].forEach(function (p) { var c = r === 'w' ? p : p.toLowerCase(), n = Math.max(0, tam[p] - t.split(c).length + 1); while (n-- > 0) { var o = tas(c), y = alinanYer(c, yan[r].length); o.scale.setScalar(0.72); o.position.set(y[0], -0.42, y[1]); yan[r].push(o); sahne.add(o); } }); });
  }
  function kaldir(o, var_) { // seçilen taş havalanır
    if (!o || o.userData.tasiniyor) return; var b = o.position.y, h = var_ ? 0.3 : 0.006; if (Math.abs(b - h) < 0.01) return;
    o.userData.kal = (o.userData.kal || 0) + 1; var no = o.userData.kal; oynat(150, function (k) { if (o.userData.kal === no && !o.userData.tasiniyor) o.position.y = b + (h - b) * yumusak(k); });
  }
  function gotur(o, x, z, y, ms, yay, bekle, son) {
    var bx = o.position.x, by = o.position.y, bz = o.position.z; o.userData.tasiniyor = true;
    oynat(ms, function (k) { var e = yumusak(k); o.position.set(bx + (x - bx) * e, by + (y - by) * e + Math.sin(Math.PI * k) * yay, bz + (z - bz) * e); o.rotation.z = Math.sin(Math.PI * 2 * k) * -0.05 * Math.sign(x - bx || 1); }, function () { o.rotation.z = 0; o.userData.tasiniyor = false; if (son) son(); }, bekle);
  }
  function hamle(es, yeni, u) {
    var f = (8 - +u[1]) * 8 + u.charCodeAt(0) - 97, h = (8 - +u[3]) * 8 + u.charCodeAt(2) - 97, o = tahtaT[f], P = es[f].toUpperCase(), ak = tahtaT[h] ? h : P === 'P' && f % 8 !== h % 8 ? Math.floor(f / 8) * 8 + h % 8 : -1;
    var hizli = o.userData.elde, uz = Math.hypot(yerX(h) - o.position.x, yerZ(h) - o.position.z), ms = hizli ? 130 : 380 + uz * 55, dolu = false; o.userData.elde = false;
    for (var i = 1; i < 8; i++) { var q = f + Math.round((h - f) * i / 8); if (q !== f && q !== h && es[q] !== '.') dolu = true; }
    tahtaT[f] = null;
    if (ak >= 0 && tahtaT[ak]) {
      var a2 = tahtaT[ak], r = a2.userData.c === a2.userData.c.toUpperCase() ? 'w' : 'b', y = alinanYer(a2.userData.c, yan[r].length); tahtaT[ak] = null; yan[r].push(a2);
      gotur(a2, y[0], y[1], -0.42, 620, 1.5, hizli ? 0 : ms * 0.55); oynat(620, function (k) { a2.scale.setScalar(1 - 0.28 * k); }, null, hizli ? 0 : ms * 0.55);
    }
    tahtaT[h] = o;
    gotur(o, yerX(h), yerZ(h), 0.006, ms, hizli ? 0 : P === 'N' || dolu ? 1.15 : ak >= 0 ? 0.75 : 0.32, 0, function () {
      if (u[4]) { var c = yeni[h], n = tas(c); n.position.copy(o.position); if (tahtaT[h] === o) { sil(o); tahtaT[h] = n; sahne.add(n); oynat(420, function (k) { n.scale.set(1, 0.3 + 0.7 * (1 + 0.12 * Math.sin(k * Math.PI)) * k, 1); n.rotation.y = (c === c.toUpperCase() ? Math.PI : 0) + (1 - k) * 4; }, function () { n.scale.set(1, 1, 1); }); } }
      if (ayar.kondu) ayar.kondu(ak >= 0);
    });
    if (P === 'K' && Math.abs(f - h) === 2) { var kf = h > f ? f + 3 : f - 4, kh = h > f ? f + 1 : f - 1, ka = tahtaT[kf]; tahtaT[kf] = null; tahtaT[kh] = ka; gotur(ka, yerX(kh), yerZ(kh), 0.006, 480, 1.1, ms * 0.7, function () { if (ayar.kondu) ayar.kondu(false); }); }
    return ms;
  }
  function devrilme(t, k) { // mat olan şah boş tarafa devrilir: [x, z]
    var x = k % 8, z = Math.floor(k / 8), ic = z > 3 ? -1 : 1;
    return [[0, ic], [1, 0], [-1, 0], [0, -ic]].filter(function (y) { var a = x + y[0], b = z + y[1]; return a < 0 || b < 0 || a > 7 || b > 7 || t[b * 8 + a] === '.'; })[0] || [0, ic];
  }
  /* hal: {t, h (hamleler), once (son hamleden önceki tahta), taraf 'w'|'b', sec, git [kare], son [f,h], sah kare, rakip (rakibin elindeki kare), mat: devrilecek şahın karesi} */
  function goster(d) {
    var es = H, u = d.h[d.h.length - 1], bek = 0; H = d;
    if (!es) { kur(d.t); K.taraf = d.taraf === 'b' ? Math.PI : 0; kamera(); }
    else if (es.h.join() !== d.h.join() || es.t !== d.t) {
      S.sec = S.rakip = -1;
      if (d.h.length > es.h.length && d.once) { if (es.t !== d.once || es.h.length !== d.h.length - 1) kur(d.once); bek = hamle(d.once, d.t, u); } else kur(d.t);
    }
    if (es && es.taraf !== d.taraf) { var b0 = K.taraf, b1 = d.taraf === 'b' ? Math.PI : 0, s0 = K.sapma; oynat(900, function (k) { var e = yumusak(k); K.taraf = b0 + (b1 - b0) * e; K.sapma = s0 * (1 - e); kamera(); }, null, 0, true); }
    if (S.sec !== d.sec) { if (S.sec >= 0) kaldir(tahtaT[S.sec], false); if (d.sec >= 0) kaldir(tahtaT[d.sec], true); S.sec = d.sec; }
    if (S.rakip !== d.rakip) { if (S.rakip >= 0) kaldir(tahtaT[S.rakip], false); if (d.rakip >= 0) kaldir(tahtaT[d.rakip], true); S.rakip = d.rakip; }
    koyI(secI, d.sec, 0.006); koyI(sahI, d.sah, 0.005); koyI(sonI[0], d.son[0], 0.003); koyI(sonI[1], d.son[1], 0.003);
    var nn = 0, np = 0; git.forEach(function (x) { x[0].visible = x[1].visible = false; }); d.git.forEach(function (k) { koyI(d.t[k] === '.' ? git[nn++][0] : git[np++][1], k, 0.012); });
    if (d.mat >= 0 && !(es && es.mat >= 0)) { var o = tahtaT[d.mat], yn = devrilme(d.t, d.mat), bz = o && o.userData.c === 'K' ? 1 : -1; if (o) oynat(900, function (k) { var e = k < 0.75 ? Math.pow(k / 0.75, 2.4) : 1 - 0.06 * Math.sin((k - 0.75) * 4 * Math.PI); o.rotation.x = yn[1] * Math.PI / 2 * 0.93 * e; o.rotation.z = yn[0] * bz * Math.PI / 2 * 0.93 * e; o.position.y = 0.006 + 0.32 * e; }, function () { if (ayar.kondu) ayar.kondu(false); }, es ? bek + 350 : 0); }
    iste();
  }

  /* ---------- dokunma: taşa dokun ya da taşı sürükle; boş yerden sürükleyince bakış döner */
  var is = new T.Raycaster(), fp = new T.Vector2(), duz = new T.Plane(new T.Vector3(0, 1, 0), 0), nk = new T.Vector3(), B = null;
  function isin(e) { var r = el.getBoundingClientRect(); fp.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); is.setFromCamera(fp, kam); }
  function kareBul(e, yalnizYer) {
    isin(e); if (!yalnizYer) { var v = is.intersectObjects(tahtaT.filter(Boolean), false)[0]; if (v) return tahtaT.indexOf(v.object); }
    duz.constant = 0; if (!is.ray.intersectPlane(duz, nk)) return -1; var x = Math.floor(nk.x + 4), z = Math.floor(nk.z + 4); return x < 0 || z < 0 || x > 7 || z > 7 ? -1 : z * 8 + x;
  }
  el.addEventListener('pointerdown', function (e) {
    if (e.button || B) return; e.preventDefault(); var k = kareBul(e), hedef = H && H.git.indexOf(k) >= 0; B = { id: e.pointerId, x: e.clientX, y: e.clientY, k: k, tut: false, sapma: K.sapma, egim: K.egim };
    try { el.setPointerCapture(e.pointerId); } catch (x) {}
    if (hedef) return; var yk = kareBul(e, true); if (H && H.git.indexOf(yk) >= 0 && !(k >= 0 && ayar.tut(k, true))) { B.k = yk; return; } // arkadaki uzun taş öndeki kareyi kapatmasın
    if (k >= 0 && ayar.tut(k)) B.tut = true;
  });
  el.addEventListener('pointermove', function (e) {
    if (!B) { if (e.pointerType === 'mouse' && H) { var q = kareBul(e), v = ustI.visible, a0 = q >= 0 && (H.git.indexOf(q) >= 0 || ayar.tut(q, true)); koyI(ustI, a0 ? q : -1, 0.008); el.style.cursor = a0 ? 'pointer' : 'grab'; if (v || ustI.visible) iste(); } return; }
    if (e.pointerId !== B.id) return; var dx = e.clientX - B.x, dy = e.clientY - B.y; if (!B.sur && Math.hypot(dx, dy) < 7) return; B.sur = true;
    if (B.tut) { var o = tahtaT[B.k]; if (!o) return; isin(e); duz.constant = -0.45; if (is.ray.intersectPlane(duz, nk)) { o.userData.tasiniyor = true; o.userData.elde = true; o.position.set(Math.max(-5, Math.min(5, nk.x)), 0.45, Math.max(-5, Math.min(5, nk.z))); var h = kareEl(o); koyI(ustI, H.git.indexOf(h) >= 0 ? h : -1, 0.014); el.style.cursor = 'grabbing'; iste(); } }
    else { K.sapma = Math.max(-0.9, Math.min(0.9, B.sapma - dx * 0.005)); K.egim = Math.max(0.55, Math.min(1.5, B.egim + dy * 0.004)); kamera(); }
  });
  function kareEl(o) { var x = Math.floor(o.position.x + 4), z = Math.floor(o.position.z + 4); return x < 0 || z < 0 || x > 7 || z > 7 ? -1 : z * 8 + x; }
  function birak(e) {
    if (!B || e.pointerId !== B.id) return; var b = B; B = null; ustI.visible = false; el.style.cursor = '';
    if (b.tut && b.sur) {
      var o = tahtaT[b.k], h = o ? kareEl(o) : -1; if (!o) return; o.userData.tasiniyor = false;
      var once = H; if (e.type === 'pointerup' && H.git.indexOf(h) >= 0) ayar.dokun(h);
      if (H === once || H.h.length === once.h.length) { o.userData.elde = false; if (tahtaT[b.k] === o) gotur(o, yerX(b.k), yerZ(b.k), H.sec === b.k ? 0.3 : 0.006, 220, 0.15); }
      return;
    }
    if (!b.sur && e.type === 'pointerup' && !b.tut) ayar.dokun(b.k);
  }
  el.addEventListener('pointerup', birak); el.addEventListener('pointercancel', birak);
  el.addEventListener('webglcontextlost', function (e) { e.preventDefault(); if (!bitmis && ayar.yavas) ayar.yavas(); });
  return {
    el: el, goster: goster,
    yerles: function (p) { if (el.parentNode !== p) { p.appendChild(el); go.disconnect(); go.observe(p); } iste(); },
    ortala: function () { K.sapma = 0; K.egim = 1.02; kamera(); },
    /* deneme için: karenin ekrandaki yeri */
    nokta: function (k, y) { var v = new T.Vector3(yerX(k), y || 0.05, yerZ(k)).project(kam), r = el.getBoundingClientRect(); return [r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height]; },
    durgun: function () { return !har.length; },
    yok: function () { bitmis = true; go.disconnect(); cancelAnimationFrame(dongu); if (el.parentNode) el.remove(); cz.dispose(); cz.forceContextLoss(); }
  };
}
