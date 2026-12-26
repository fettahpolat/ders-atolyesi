/* Ders Atölyesi · Görev Sahası motoru (gorev-sahasi.html, js/saha.js, docs/MIMARI.md 6.56)
   Saf hesap: ekrana, belgeye ve ağa dokunmaz; Node'da da çalışır (scripts/saha.js bunu dener).
   - Birim santimetre ve derece. x sağa, y aşağı; yön 0 = sağa bakar, artı = saat yönü (robotun sağı).
   - Saha 236 x 114 cm (yarışma masasının iç ölçüsü). Yerleşim ve çizimler bizimdir, resmî mat değildir.
   - Robot dikdörtgendir; kol inince önünde 8 cm'lik uç oluşur. Kuvvet hesabı yoktur: takılan robot yerinde kalır, tekerleği boşa döner.
   - Program bir düğüm dizisidir: [{t:'ileri',cm:30}, {t:'tekrar',n:3,g:[…]}]. Bloklar js/saha.js'de bu biçime çevrilir. */
var daSaha = (function () {
  'use strict';
  var EN = 236, BOY = 114, SURE = 150, JETON = [0, 10, 15, 25, 35, 50, 50];
  var EV = { sol: { x: 0, y: 76, w: 42, h: 38 }, sag: { x: 194, y: 76, w: 42, h: 38 } };
  var ROBOT = { on: 9, arka: 7, yan: 7, uc: 17, ucYan: 1.5, renk: 6, birak: 14 };
  var HIZ = 50, IVME = 120, DT = 1 / 60;
  /* Siyah çizgiler: [x1, y1, x2, y2], kalınlık 2 cm */
  var CIZGI = [[52, 40, 210, 40], [44, 96, 106, 96], [75, 40, 75, 58], [192, 40, 192, 74]];

  /* Görevler. "no" resmî görev numarasıdır; ad, anlatım ve çizim bizimdir. Yalnız burada sayılan koşullar puanlanır. */
  var GOREV = [
    { kod: 'kok', no: 5, ad: 'Kökü uzat', x: 24, y: 44, yon: -90, beceri: 'Düz gitme', zor: 1,
      ne: 'Bitkinin kökünü duvara doğru it.', kosul: [['Kök yarıya kadar uzadı', 10], ['Kök sonuna kadar uzadı', 20]], tekKosul: true,
      ipucu: ['Çıkış alanından yukarı bakarak başla.', 'Kök en sona dayanınca durur. Biraz fazla ilerlemenin zararı olmaz.', 'Sonra aynı kadar geri gel, robot eve dönsün.'] },
    { kod: 'tas', no: 3, ad: 'Taşı oynat, yerine koy', x: 75, y: 22, yon: -90, beceri: 'İtme ve geri çekme', zor: 3,
      ne: 'Taşı itince bayrak iner. Taşı kancayla geri çekip ilk yerine getirirsen ek puan alırsın.', kosul: [['Bayrak indi', 20], ['Taş ilk yerine döndü', 10]],
      ipucu: ['Taşı kol yukarıdayken gövdeyle it.', 'Geri çekmek için 11 cm kadar geri gel, kolu indir, yavaşça geri git.', 'Taş ilk yerinden en çok 1 cm uzakta kalmalı. Ne kadar ittiysen o kadar çek.'] },
    { kod: 'karinca', no: 6, ad: 'Karıncayı yuvaya götür', x: 72, y: 96, yon: 0, yuva: { x: 118, y: 96, r: 10 }, beceri: 'Hız ayarı', zor: 2,
      ne: 'Sırtında 4 yaprak taşıyan karıncayı yuvaya it. Hızlı itersen yapraklar düşer.', kosul: [['Yuvadaki her yaprak', 10, 4]],
      ipucu: ['Karıncaya değmeden önce hızı yüzde 30 yap.', 'Yapraklar karıncanın sırtında: karıncanın ortası yuvanın içinde olmalı.', 'İş bitince geri gelirken karıncaya değmezsin, hızlanabilirsin.'] },
    { kod: 'mantar', no: 7, ad: 'Mantar ağını çek', x: 118, y: 16, yon: 90, beceri: 'Kanca kullanma', zor: 3,
      ne: 'Kolu mantar ağının halkasına indir ve ağı kendine doğru çek.', kosul: [['Ağ sonuna kadar açıldı', 20]],
      ipucu: ['Halkanın karşısında, kol yukarıdayken dur.', 'Kolu indirince kanca halkaya girer. Sonra 13 cm geri gel.', 'Kancayı kurtarmak için kolu kaldır, sonra yoluna devam et.'] },
    { kod: 'yuva', no: 10, ad: 'Küçük yuvalara dokunma', beceri: 'Yol planlama', zor: 1,
      ne: 'Örümceğin ve salyangozun evi yerinde kalsın. Bu puanı maçın başında alırsın, çarparsan kaybedersin.', kosul: [['Örümceğin evi yerinde', 10], ['Salyangozun evi yerinde', 10]],
      ipucu: ['Robotun yarı genişliği 7 cm. Yolun iki yanında en az bu kadar boşluk bırak.', 'Dönerken köşeler dışarı taşar. Dönüşü yuvalardan uzakta yap.'] },
    { kod: 'kapak', no: 11, ad: 'Kök kapağını indir', x: 166, y: 17, yon: 90, beceri: 'Kolla bastırma', zor: 2,
      ne: 'Kapağın üstüne kolunla bas, kapak mata değsin.', kosul: [['Kapak mata değdi', 20]],
      ipucu: ['Kapağın önüne kol yukarıdayken yanaş.', 'Kolu indirince ucu kapağın üstüne gelmeli.', 'Çizgiye göre dur: çizgi her denemede aynı yerdedir.'] },
    { kod: 'baston', no: 12, ad: 'Yaşlı ağaca destek ol', x: 204, y: 20, yon: -90, direk: { x: 228, y: 56 }, beceri: 'Kaldırma ve taşıma', zor: 3,
      ne: 'Bastonu kolunla kaldır. Destek bağını evden götürüp direğin dibine bırak.', kosul: [['Baston kalktı', 20], ['Bağ direğin dibinde', 10]],
      ipucu: ['Bastona kol aşağıdayken yaklaş, ucu altına girsin, sonra kolu kaldır.', 'Bağı ayrı bir çıkışta götürebilirsin: çıkış ayarından yük olarak "Destek bağı" seç.', 'Bağ, robotun 5 cm önüne düşer.'] },
    { kod: 'tohum', no: 14, ad: 'Tohumları istasyona bırak', x: 162, y: 96, yon: 0, alan: { x: 148, y: 84, w: 28, h: 24 }, beceri: 'Taşıma ve bırakma', zor: 2,
      ne: 'Evden aldığın 4 tohumu dikim istasyonunun içine bırak.', kosul: [['İstasyondaki her tohum', 5, 4], ['Mata değen her tohum', 5, 4]],
      ipucu: ['Çıkış ayarından yük olarak "4 tohum" seç.', 'Sağ evden sola bakarak çıkarsan yol dümdüz.', 'Tohumlar robotun 5 cm önüne düşer. İstasyonun ortasını hedefle.'] }
  ];

  function rad(d) { return d * Math.PI / 180; }
  function norm(d) { d = ((d + 180) % 360 + 360) % 360 - 180; return d === -180 ? 180 : d; }
  function sinirla(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rasgele(tohum) { var s = tohum >>> 0; return function () { s = (s + 0x6D2B79F5) >>> 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  /* Robot üzerindeki nokta: on = ileri, yan = sağa */
  function nokta(p, on, yan) { var a = rad(p.yon), c = Math.cos(a), s = Math.sin(a); return { x: p.x + on * c - (yan || 0) * s, y: p.y + on * s + (yan || 0) * c }; }
  function dortgen(p, arka, on, y1) { return [nokta(p, -arka, -y1), nokta(p, on, -y1), nokta(p, on, y1), nokta(p, -arka, y1)]; }
  function govde(p) { return dortgen(p, ROBOT.arka, ROBOT.on, ROBOT.yan); }
  function kolUcu(p) { return dortgen(p, -ROBOT.on, ROBOT.uc, ROBOT.ucYan); }
  function kutu(b) { return [{ x: b.x - b.w / 2, y: b.y - b.h / 2 }, { x: b.x + b.w / 2, y: b.y - b.h / 2 }, { x: b.x + b.w / 2, y: b.y + b.h / 2 }, { x: b.x - b.w / 2, y: b.y + b.h / 2 }]; }
  /* Dönük kutu: yerel u (yön doğrultusu) ve v (ona dik) eksenli */
  function donukKutu(x, y, yon, u, v) { return dortgen({ x: x, y: y, yon: yon }, u / 2, u / 2, v / 2); }
  function ayrik(A, B) { // ayıran eksen: iki dışbükey çokgen ayrık mı
    for (var k = 0; k < 2; k++) { var P = k ? B : A;
      for (var i = 0; i < P.length; i++) { var a = P[i], b = P[(i + 1) % P.length], nx = b.y - a.y, ny = a.x - b.x, mxA = -1e9, mnB = 1e9, mnA = 1e9, mxB = -1e9;
        A.forEach(function (q) { var d = q.x * nx + q.y * ny; if (d > mxA) mxA = d; if (d < mnA) mnA = d; });
        B.forEach(function (q) { var d = q.x * nx + q.y * ny; if (d > mxB) mxB = d; if (d < mnB) mnB = d; });
        if (mxA <= mnB + 1e-6 || mxB <= mnA + 1e-6) return true; } }
    return false;
  }
  /* Çembere en yakın çokgen noktası; içindeyse d eksi */
  function yakin(P, c) {
    var en = null, ic = true;
    for (var i = 0; i < P.length; i++) { var a = P[i], b = P[(i + 1) % P.length], ux = b.x - a.x, uy = b.y - a.y, t = sinirla(((c.x - a.x) * ux + (c.y - a.y) * uy) / (ux * ux + uy * uy), 0, 1), qx = a.x + ux * t, qy = a.y + uy * t, d = Math.hypot(c.x - qx, c.y - qy);
      if (ux * (c.y - a.y) - uy * (c.x - a.x) < 0) ic = false;
      if (!en || d < en.d) en = { x: qx, y: qy, d: d, nx: uy, ny: -ux }; }
    if (ic) en.d = -en.d;
    return en;
  }
  function icinde(b, q, pay) { pay = pay || 0; return q.x >= b.x - pay && q.x <= b.x + b.w + pay && q.y >= b.y - pay && q.y <= b.y + b.h + pay; }

  /* Yerleşim: {kod: {x, y, yon, ek:{x,y}}}. Boşsa bizim yerleşimimiz. Koç kendi matına göre taşıyabilir. */
  function duzenBos() {
    return { kok: { x: 24, y: 44, yon: -90 }, tas: { x: 75, y: 22, yon: -90 }, karinca: { x: 72, y: 96, yon: 0 }, karinca2: { x: 118, y: 96, yon: 0 }, mantar: { x: 118, y: 16, yon: 90 },
      orumcek: { x: 96, y: 52.5, yon: 0 }, salyangoz: { x: 141, y: 26.5, yon: 0 }, kapak: { x: 166, y: 17, yon: 90 }, baston: { x: 204, y: 20, yon: -90 }, direk: { x: 228, y: 56, yon: 0 }, tohum: { x: 162, y: 96, yon: 0 } };
  }
  var PARCA = { kok: ['Kök', 'kok'], tas: ['Taş', 'tas'], karinca: ['Karınca', 'karinca'], karinca2: ['Karınca yuvası', 'karinca'], mantar: ['Mantar ağı', 'mantar'], orumcek: ['Örümceğin evi', 'yuva'], salyangoz: ['Salyangozun evi', 'yuva'],
    kapak: ['Kök kapağı', 'kapak'], baston: ['Baston ve ağaç', 'baston'], direk: ['Direk', 'baston'], tohum: ['Dikim istasyonu', 'tohum'] };
  function duzenDuzelt(d) {
    var b = duzenBos(); if (!d || typeof d !== 'object') return b;
    Object.keys(b).forEach(function (k) { var v = d[k]; if (!v) return; var x = +v.x, y = +v.y, yon = +v.yon;
      if (isFinite(x) && isFinite(y)) { b[k].x = sinirla(x, 4, EN - 4); b[k].y = sinirla(y, 4, BOY - 4); }
      if (isFinite(yon)) b[k].yon = norm(Math.round(yon / 15) * 15); });
    return b;
  }

  /* ---------- Dünya ---------- */
  function dunya(ayar) {
    ayar = ayar || {};
    var D = duzenDuzelt(ayar.duzen), r = rasgele(ayar.tohum === undefined ? (Math.random() * 1e9) : ayar.tohum), sapma = +ayar.sapma || 0;
    function yond(k) { var a = rad(D[k].yon); return { x: Math.cos(a), y: Math.sin(a) }; }
    var W = { duzen: D, sapma: sapma, r: r, t: 0, jeton: 6, bitti: false, olay: [],
      robot: null, kol: 'yukari', kolT: 0, yuk: '', kanca: null, hiz: 50, iz: [],
      depo: { tohum: 'ev', bag: 'ev' },
      /* Kayan parçalar: s = ne kadar kaydı. u: kayma boyu, v: en. halka: kancanın gireceği yerin gövdeye uzaklığı (eksi = arkada) */
      kayan: {
        kok: { x: D.kok.x, y: D.kok.y, yon: D.kok.yon, e: yond('kok'), s: 0, en: 0, son: 12, u: 6, v: 12 },
        tas: { x: D.tas.x, y: D.tas.y, yon: D.tas.yon, e: yond('tas'), s: 0, en: -6, son: 10, u: 10, v: 13, halka: -8 },
        mantar: { x: D.mantar.x, y: D.mantar.y, yon: D.mantar.yon, e: yond('mantar'), s: 0, en: 0, son: 12, u: 6, v: 9, halka: 6 }
      },
      serbest: { karinca: { x: D.karinca.x, y: D.karinca.y, r: 3, yon: 0 }, orumcek: { x: D.orumcek.x, y: D.orumcek.y, r: 3.5, x0: D.orumcek.x, y0: D.orumcek.y }, salyangoz: { x: D.salyangoz.x, y: D.salyangoz.y, r: 3.5, x0: D.salyangoz.x, y0: D.salyangoz.y } },
      sabit: [], sicak: {}, yaprak: [1, 1, 1, 1].map(function () { return { ust: true }; }), hizliYol: 0, tohumlar: [], bag: null, bayrak: false, kapak: false, baston: false
    };
    var k = D.kapak, ka = yond('kapak'), b = D.baston, ba = yond('baston'), m = D.mantar, ma = yond('mantar');
    W.sabit.push({ ad: 'kapak', cok: donukKutu(k.x - ka.x * 10, k.y - ka.y * 10, k.yon, 10, 20) });
    W.sabit.push({ ad: 'agac', cember: { x: b.x + ba.x * 10 - ba.y * 11, y: b.y + ba.y * 10 + ba.x * 11, r: 6 } });
    W.sabit.push({ ad: 'mantar', cok: donukKutu(m.x - ma.x * 10, m.y - ma.y * 10, m.yon, 8, 16) });
    W.sabit.push({ ad: 'direk', cember: { x: D.direk.x, y: D.direk.y, r: 1.5 } });
    W.sicak = { kapak: { x: k.x, y: k.y, r: 3.5 }, baston: { x: b.x, y: b.y, r: 3.5 } };
    W.istasyon = { x: D.tohum.x - 14, y: D.tohum.y - 12, w: 28, h: 24 };
    W.yuva = { x: D.karinca2.x, y: D.karinca2.y, r: 10 };
    return W;
  }
  function not(W, m) { if (W.olay.length > 200) W.olay.shift(); W.olay.push({ t: W.t, m: m }); }
  function kayanYer(K) { return { x: K.x + K.e.x * K.s, y: K.y + K.e.y * K.s }; }
  function kayanCok(K) { var c = kayanYer(K); return donukKutu(c.x, c.y, K.yon, K.u, K.v); }
  function halka(K) { var c = kayanYer(K); return { x: c.x + K.e.x * K.halka, y: c.y + K.e.y * K.halka }; }

  function evde(W, p) { // robot (kol inikse ucuyla) tamamen hangi evde
    p = p || W.robot; if (!p) return '';
    var q = govde(p); if (W.kol === 'asagi') q = q.concat(kolUcu(p));
    return ['sol', 'sag'].filter(function (e) { return q.every(function (n) { return icinde(EV[e], n, 0.01); }); })[0] || '';
  }
  /* Çıkış: {ev, x, y, yon, yuk, kol}. Dönen metin doluysa çıkış olmaz. */
  function cikis(W, c) {
    if (W.bitti) return 'Süre doldu.';
    var p = { x: +c.x, y: +c.y, yon: norm(+c.yon || 0) }, onceki = W.kol;
    if (W.robot && !evde(W)) return 'Robot sahada duruyor. Önce "Robotu eve al" düğmesine bas.';
    W.kol = c.kol === 'asagi' ? 'asagi' : 'yukari';
    if (!evde(W, p)) { W.kol = onceki; return 'Robotun tamamı çıkış alanının içinde başlamalı.'; }
    yukGeri(W); W.kanca = null;
    if (c.yuk && W.depo[c.yuk] === undefined) c = Object.assign({}, c, { yuk: '' });
    if (c.yuk && W.depo[c.yuk] !== 'ev') { not(W, (c.yuk === 'tohum' ? 'Tohumlar' : 'Destek bağı') + ' daha önce bırakıldı, robot boş çıktı.'); c = Object.assign({}, c, { yuk: '' }); }
    W.yuk = c.yuk || ''; if (W.yuk) W.depo[W.yuk] = 'robot';
    var s = W.sapma, r = W.r;
    p.x += (r() - 0.5) * 0.5 * s; p.y += (r() - 0.5) * 0.5 * s; p.yon += (r() - 0.5) * 1.2 * s;
    W.robot = p; W.hiz = 50; W.v = 0; W.kolT = 0; W.iz = [{ x: p.x, y: p.y }]; W.basYon = norm(+c.yon || 0); W.gyro = 0; W.olcek = 1 + (r() - 0.5) * 0.02 * s; W.kay = (r() - 0.5) * 0.05 * s; W.takildi = 0;
    // Ev duvarına çok yakın konursa hata payı duvarın dışına itmesin
    govde(p).forEach(function (n) { if (n.x < 0) p.x -= n.x; if (n.x > EN) p.x -= n.x - EN; if (n.y < 0) p.y -= n.y; if (n.y > BOY) p.y -= n.y - BOY; });
    return '';
  }
  function yukGeri(W) { if (W.yuk) { W.depo[W.yuk] = 'ev'; W.yuk = ''; } }
  /* Robotu elle alma: evin dışındaysa bir hassasiyet jetonu gider. */
  function al(W) {
    if (!W.robot) return false;
    var disarda = !evde(W); if (disarda) { W.jeton = Math.max(0, W.jeton - 1); not(W, 'Robot evin dışında elle alındı, 1 jeton gitti.'); }
    yukGeri(W); W.kanca = null; W.robot = null; W.kol = 'yukari'; return disarda;
  }

  /* ---------- Hareket: yeni konum olur mu, olursa parçaları iter ---------- */
  function duvarda(p, W) { var q = govde(p); if (W.kol === 'asagi') q = q.concat(kolUcu(p)); return q.some(function (n) { return n.x < -0.01 || n.x > EN + 0.01 || n.y < -0.01 || n.y > BOY + 0.01; }); }
  function dene(W, p, hiz) {
    if (duvarda(p, W)) return 'duvar';
    var P = [govde(p)]; if (W.kol === 'asagi') P.push(kolUcu(p));
    var i, j;
    for (i = 0; i < W.sabit.length; i++) for (j = 0; j < P.length; j++) { var s = W.sabit[i]; if (s.cok ? !ayrik(P[j], s.cok) : yakin(P[j], s.cember).d < s.cember.r) return s.ad; }
    var yeniS = {}, yeniK = {}, ad;
    if (W.kanca) { // kancadaki parça ucun kayma doğrultusundaki yolunu izler
      var K = W.kayan[W.kanca], u0 = nokta(p, ROBOT.uc - 1.5), h = { x: K.x + K.e.x * K.halka, y: K.y + K.e.y * K.halka }, s2 = (u0.x - h.x) * K.e.x + (u0.y - h.y) * K.e.y, yan = Math.abs((u0.x - h.x) * -K.e.y + (u0.y - h.y) * K.e.x);
      s2 += W.kancaPay;
      if (yan > 5) { not(W, 'Kanca halkadan çıktı.'); W.kanca = null; }
      else if (s2 < K.en - 0.01 || s2 > K.son + 0.01) { if (Math.abs(s2 - K.s) > 0.001) return 'kanca'; }
      else yeniS[W.kanca] = s2;
    }
    for (ad in W.kayan) { if (ad === W.kanca) continue; var L = W.kayan[ad], c0 = L.s, yer = c0;
      for (j = 0; j < P.length; j++) { L.s = yer; var say = 0;
        while (!ayrik(P[j], kayanCok(L))) { // itilen yöne bak: önce ileri, olmazsa geri kaydır
          if (++say > 14) { L.s = c0; return ad; }
          var ileri = (W.robot.x - kayanYer(L).x) * L.e.x + (W.robot.y - kayanYer(L).y) * L.e.y < 0; L.s += ileri ? 0.1 : -0.1;
          if (L.s > L.son + 0.001 || L.s < L.en - 0.001) { L.s = c0; return ad; } }
        yer = L.s; }
      L.s = c0; if (yer !== c0) yeniS[ad] = yer; }
    for (ad in W.serbest) { var F = W.serbest[ad], f = { x: F.x, y: F.y };
      for (j = 0; j < P.length; j++) { var q = yakin(P[j], f); if (q.d >= F.r) continue;
        var nx, ny; if (q.d > 0.001) { nx = (f.x - q.x) / q.d; ny = (f.y - q.y) / q.d; } else { var l = Math.hypot(q.nx, q.ny); nx = q.nx / l; ny = q.ny / l; }
        f.x += nx * (F.r - q.d); f.y += ny * (F.r - q.d); }
      if (f.x === F.x && f.y === F.y) continue;
      if (f.x < F.r || f.x > EN - F.r || f.y < F.r || f.y > BOY - F.r) return ad;
      if (W.sabit.some(function (s) { return s.cok ? yakin(s.cok, f).d < F.r : Math.hypot(s.cember.x - f.x, s.cember.y - f.y) < s.cember.r + F.r; })) return ad;
      yeniK[ad] = f; }
    // Olur: yaz
    for (ad in yeniS) W.kayan[ad].s = yeniS[ad];
    for (ad in yeniK) { var G = W.serbest[ad], yol = Math.hypot(yeniK[ad].x - G.x, yeniK[ad].y - G.y);
      if (ad === 'karinca') { if (yol > 0.01) G.yon = Math.atan2(yeniK[ad].y - G.y, yeniK[ad].x - G.x) * 180 / Math.PI; if (hiz > 20) hizliIt(W, yol); }
      else if (!G.kaydi && Math.hypot(yeniK[ad].x - G.x0, yeniK[ad].y - G.y0) > 0.5) { G.kaydi = true; not(W, (ad === 'orumcek' ? 'Örümceğin' : 'Salyangozun') + ' evi yerinden oynadı.'); }
      G.x = yeniK[ad].x; G.y = yeniK[ad].y; }
    W.robot = p;
    if (!W.bayrak && W.kayan.tas.s >= 8) { W.bayrak = true; not(W, 'Taş itildi, bayrak indi.'); }
    return '';
  }
  function hizliIt(W, yol) { // her 3 cm hızlı itişte bir yaprak düşer
    W.hizliYol += yol; var y = W.yaprak.filter(function (a) { return a.ust; })[0];
    if (W.hizliYol > 3 && y) { W.hizliYol = 0; var k = W.serbest.karinca; y.ust = false; y.x = k.x + (W.r() - 0.5) * 7; y.y = k.y + (W.r() < 0.5 ? -1 : 1) * (4 + W.r() * 3); not(W, 'Karınca hızlı itildi, bir yaprak düştü.'); }
  }
  /* Duvara dayanınca robot duvara yaslanıp düzelir (küçük açı farkında) */
  function yasla(W) {
    var p = W.robot, hedef = Math.round(p.yon / 90) * 90, f = norm(hedef - p.yon); if (Math.abs(f) < 0.05 || Math.abs(f) > 25) return;
    var q = { x: p.x, y: p.y, yon: p.yon + sinirla(f, -1, 1) };
    var g = govde(q); if (W.kol === 'asagi') g = g.concat(kolUcu(q));
    g.forEach(function (n) { if (n.x < 0) q.x = Math.max(q.x, q.x - n.x); if (n.y < 0) q.y = Math.max(q.y, q.y - n.y); });
    var enX = Math.max.apply(null, g.map(function (n) { return n.x; })), enY = Math.max.apply(null, g.map(function (n) { return n.y; })), azX = Math.min.apply(null, g.map(function (n) { return n.x; })), azY = Math.min.apply(null, g.map(function (n) { return n.y; }));
    q.x = p.x + (azX < 0 ? -azX : enX > EN ? EN - enX : 0); q.y = p.y + (azY < 0 ? -azY : enY > BOY ? BOY - enY : 0);
    dene(W, q, 0);
  }
  /* Tekerlekler: v cm/sn düz, w derece/sn dönüş. Dönen: robot gerçekten yürüdü mü */
  function yuru(W, v, w, dt) {
    var p = W.robot, d = v * dt, a = p.yon + w * dt + (d * W.kay), o = rad(p.yon + w * dt / 2), q = { x: p.x + Math.cos(o) * d * W.olcek, y: p.y + Math.sin(o) * d * W.olcek, yon: a };
    var eng = dene(W, q, Math.abs(v));
    if (eng) { W.takildi += dt; if (W.takildi > 0.4 && !W.takNot) { W.takNot = true; if (eng !== 'kok' && eng !== 'duvar') not(W, 'Robot takıldı, tekerlekler boşa döndü.'); } if (eng === 'duvar' && v) yasla(W); }
    else { W.takildi = 0; W.takNot = false; }
    var s = W.iz[W.iz.length - 1]; if (W.robot && (!s || Math.hypot(s.x - W.robot.x, s.y - W.robot.y) > 1.5) && W.iz.length < 4000) W.iz.push({ x: W.robot.x, y: W.robot.y });
    return !eng;
  }

  /* ---------- Algılayıcılar ---------- */
  function isik(W) { // 0 siyah … 100 beyaz; 2 cm'lik ölçüm lekesi
    var n = nokta(W.robot, ROBOT.renk), en = 99;
    CIZGI.forEach(function (c) { var ux = c[2] - c[0], uy = c[3] - c[1], t = sinirla(((n.x - c[0]) * ux + (n.y - c[1]) * uy) / (ux * ux + uy * uy), 0, 1); en = Math.min(en, Math.hypot(n.x - c[0] - ux * t, n.y - c[1] - uy * t)); });
    return sinirla(Math.round((en - 0.5) * 100), 5, 95);
  }
  function mesafe(W) {
    var n = nokta(W.robot, ROBOT.on), a = rad(W.robot.yon), c = Math.cos(a), s = Math.sin(a);
    for (var d = 0; d < 200; d += 0.5) { var x = n.x + c * d, y = n.y + s * d, q = { x: x, y: y };
      if (x <= 0 || x >= EN || y <= 0 || y >= BOY) return d;
      if (W.sabit.some(function (e) { return e.cok ? yakin(e.cok, q).d <= 0 : Math.hypot(e.cember.x - x, e.cember.y - y) < e.cember.r; })) return d;
      for (var k in W.kayan) if (yakin(kayanCok(W.kayan[k]), q).d <= 0) return d;
      for (k in W.serbest) if (Math.hypot(W.serbest[k].x - x, W.serbest[k].y - y) < W.serbest[k].r) return d; }
    return 200;
  }
  function yonOlc(W) { return Math.round(norm(W.robot.yon - W.basYon + W.gyro)); }

  /* ---------- Komutlar: her biri adım(dt) ile ilerler, bitince true döner ---------- */
  function rampa(W, hedef, kalan, dt) { // yumuşak kalkış ve duruş
    var yavas = Math.sqrt(2 * IVME * Math.max(0, kalan)); hedef = Math.min(hedef, yavas + 1);
    W.v = W.v < hedef ? Math.min(hedef, W.v + IVME * dt) : hedef; return W.v;
  }
  function kDuz(W, cm) { var g = 0, y = cm < 0 ? -1 : 1, L = Math.abs(cm) * (1 + (W.r() - 0.5) * 0.016 * W.sapma); W.v = 0;
    return function (dt) { var v = rampa(W, W.hiz / 100 * HIZ, L - g, dt), d = Math.min(v * dt, L - g); yuru(W, y * d / dt, 0, dt); g += d; return g >= L - 1e-6; }; }
  function kDon(W, der) { var g = 0, y = der < 0 ? -1 : 1, L = Math.abs(der + (W.r() - 0.5) * 2 * W.sapma), t = 0;
    return function (dt) { var w = Math.min(Math.max(20, W.hiz / 100 * 300), Math.max(15, (L - g) * 6)), d = Math.min(w * dt, L - g); t += dt; if (yuru(W, 0, y * d / dt, dt)) g += d; return g >= L - 1e-6 || t > 6; }; }
  function kKadar(W, kosul, yon) { var t = 0; W.v = 0;
    return function (dt) { if (kosul()) { W.v = 0; return true; } t += dt; yuru(W, (yon || 1) * rampa(W, W.hiz / 100 * HIZ, 99, dt), 0, dt); if (t > 12) { not(W, 'Robot 12 saniye aradı, bulamadı ve durdu.'); return true; } return false; }; }
  function kIzle(W, cm) { var g = 0; W.v = 0; // çizginin kenarını izler: siyah azalınca sola kırar
    return function (dt) { var v = rampa(W, Math.min(W.hiz, 60) / 100 * HIZ, cm - g, dt), d = Math.min(v * dt, cm - g), hata = 50 - isik(W); yuru(W, d / dt, sinirla(hata * 1.6 * (v / 15), -140, 140), dt); g += d; return g >= cm - 1e-6; }; }
  function kKol(W, yon) { var t = 0;
    return function (dt) { t += dt; W.kolT = Math.min(1, t / 0.5); if (t < 0.5) return false; W.kolT = 0; kolBitti(W, yon); return true; }; }
  function kolBitti(W, yon) {
    var onceki = W.kol, u = nokta(W.robot, ROBOT.uc - 1.5); if (onceki === yon) return;
    if (yon === 'asagi') {
      var ad, uzak;
      for (ad in W.kayan) if (W.kayan[ad].halka) { var h = halka(W.kayan[ad]); uzak = Math.hypot(h.x - u.x, h.y - u.y); if (uzak <= 3) { var K = W.kayan[ad]; W.kol = 'asagi'; W.kanca = ad; W.kancaPay = K.s - ((u.x - K.x - K.e.x * K.halka) * K.e.x + (u.y - K.y - K.e.y * K.halka) * K.e.y); not(W, 'Kanca takıldı.'); return; } }
      if (Math.hypot(W.sicak.kapak.x - u.x, W.sicak.kapak.y - u.y) <= W.sicak.kapak.r && !W.kapak) { W.kapak = true; not(W, 'Kapak mata indi.'); }
      W.kol = 'asagi';
      var P = kolUcu(W.robot), dolu = P.some(function (n) { return n.x < 0 || n.x > EN || n.y < 0 || n.y > BOY; }) || W.sabit.some(function (s) { return s.cok ? !ayrik(P, s.cok) : yakin(P, s.cember).d < s.cember.r; });
      for (ad in W.kayan) if (!ayrik(P, kayanCok(W.kayan[ad]))) dolu = true;
      for (ad in W.serbest) if (yakin(P, W.serbest[ad]).d < W.serbest[ad].r) dolu = true;
      if (dolu) { W.kol = 'yukari'; not(W, 'Kol bir şeye çarptı, tam inmedi.'); }
    } else {
      W.kol = 'yukari'; W.kanca = null;
      if (Math.hypot(W.sicak.baston.x - u.x, W.sicak.baston.y - u.y) <= W.sicak.baston.r && !W.baston) { W.baston = true; not(W, 'Baston kalktı.'); }
    }
  }
  function kBirak(W) { var t = 0;
    return function (dt) { t += dt; if (t < 0.4) return false; var n = nokta(W.robot, ROBOT.birak);
      n.x = sinirla(n.x, 1, EN - 1); n.y = sinirla(n.y, 1, BOY - 1);
      if (!W.yuk) not(W, 'Robotta yük yok, bırakacak bir şey bulunamadı.');
      else if (W.yuk === 'tohum') { [[-1.6, -1.6], [1.6, -1.6], [-1.6, 1.6], [1.6, 1.6]].forEach(function (d) { W.tohumlar.push({ x: sinirla(n.x + d[0] + (W.r() - 0.5) * W.sapma, 0.8, EN - 0.8), y: sinirla(n.y + d[1] + (W.r() - 0.5) * W.sapma, 0.8, BOY - 0.8) }); }); W.depo.tohum = 'saha'; not(W, 'Tohumlar bırakıldı.'); }
      else { W.bag = n; W.depo.bag = 'saha'; not(W, 'Destek bağı bırakıldı.'); }
      W.yuk = ''; return true; }; }
  function kBekle(sn) { var t = 0; return function (dt) { t += dt; return t >= sn; }; }

  /* ---------- Program: düğümleri sırayla komuta çevirir ---------- */
  function deger(W, e) {
    if (typeof e === 'number') return e; if (!e || typeof e !== 'object') return +e || 0;
    var a, b; if (e.o === 'mesafe') return mesafe(W); if (e.o === 'isik') return isik(W); if (e.o === 'yon') return yonOlc(W);
    a = deger(W, e.a); b = deger(W, e.b); return e.o === '+' ? a + b : e.o === '-' ? a - b : e.o === '*' ? a * b : e.o === '/' ? (b ? a / b : 0) : 0;
  }
  function dogru(W, e) {
    if (!e) return false; if (e.o === 've') return dogru(W, e.a) && dogru(W, e.b); if (e.o === 'veya') return dogru(W, e.a) || dogru(W, e.b); if (e.o === 'degil') return !dogru(W, e.a);
    if (e.o === 'siyah') return isik(W) < 50; if (e.o === 'yuklu') return !!W.yuk;
    var a = deger(W, e.a), b = deger(W, e.b); return e.o === '<' ? a < b : e.o === '>' ? a > b : e.o === '=' ? a === b : false;
  }
  function* akis(W, liste) {
    for (var i = 0; i < (liste || []).length; i++) { var n = liste[i], j, k; W.blok = n.id || null;
      switch (n.t) {
        case 'ileri': yield kDuz(W, sinirla(deger(W, n.cm), -400, 400)); break;
        case 'don': yield kDon(W, sinirla(deger(W, n.d), -720, 720)); break;
        case 'yonel': yield kDon(W, norm(deger(W, n.d) - yonOlc(W))); break;
        case 'hiz': W.hiz = sinirla(deger(W, n.v), 5, 100); break;
        case 'cizgiye': yield kKadar(W, function () { return isik(W) < 50; }); break;
        case 'mesafeye': k = deger(W, n.cm); yield kKadar(W, function () { return mesafe(W) <= k; }); break;
        case 'izle': yield kIzle(W, sinirla(deger(W, n.cm), 0, 400)); break;
        case 'kol': yield kKol(W, n.y); break;
        case 'birak': yield kBirak(W); break;
        case 'bekle': yield kBekle(sinirla(deger(W, n.sn), 0, 60)); break;
        case 'tekrar': k = sinirla(Math.round(deger(W, n.n)), 0, 200); for (j = 0; j < k; j++) { yield* akis(W, n.g); yield kBekle(0); } break;
        case 'surece': for (j = 0; j < 5000 && dogru(W, n.k); j++) { yield* akis(W, n.g); yield kBekle(0); } break;
        case 'eger': yield* akis(W, dogru(W, n.k) ? n.g : n.d); break;
        case 'dur': return 'dur';
      }
    }
  }
  function program(W, liste) { return { a: akis(W, liste), k: null, bitti: false }; }
  /* Bir an ilerlet. pr yoksa yalnız süre akar. */
  function adim(W, pr, dt, sayac) {
    if (W.bitti) return; dt = dt || DT; W.t += dt;
    if (sayac && W.t >= SURE) { W.t = SURE; W.bitti = true; if (pr) pr.bitti = true; not(W, 'Süre doldu, robot olduğu yerde durdu.'); return; }
    if (!pr || pr.bitti || !W.robot) return;
    if (!pr.k) { var s = pr.a.next(); if (s.done) { pr.bitti = true; W.blok = null; return; } pr.k = s.value; }
    if (pr.k(dt)) pr.k = null;
  }
  /* Ekransız çalıştır: sağlamlık denemesi ve otomatik deneme bunu kullanır. */
  function calistir(W, cik, liste, sayac) { var h = cikis(W, cik); if (h) return h; var pr = program(W, liste), b = W.t; while (!pr.bitti && !W.bitti && W.t - b < SURE) adim(W, pr, DT, sayac); return ''; }

  /* ---------- Puan ---------- */
  function puan(W) {
    var g = {}, K = W.kayan, ant = W.serbest.karinca, y = W.yuva;
    function ek(kod, liste) { g[kod] = { kosul: liste, p: liste.reduce(function (t, a) { return t + a; }, 0) }; }
    ek('kok', K.kok.s >= 11.5 ? [0, 20] : K.kok.s >= 4 ? [10, 0] : [0, 0]);
    ek('tas', [W.bayrak ? 20 : 0, W.bayrak && Math.abs(K.tas.s) <= 1 && W.kanca !== 'tas' ? 10 : 0]);
    var deger2 = Math.hypot(ant.x - y.x, ant.y - y.y) < y.r + ant.r, ic = Math.hypot(ant.x - y.x, ant.y - y.y) <= y.r;
    ek('karinca', [deger2 ? 10 * W.yaprak.filter(function (a) { return a.ust ? ic : Math.hypot(a.x - y.x, a.y - y.y) <= y.r; }).length : 0]);
    ek('mantar', [K.mantar.s >= 11.5 ? 20 : 0]);
    ek('yuva', ['orumcek', 'salyangoz'].map(function (a) { var s = W.serbest[a]; return Math.hypot(s.x - s.x0, s.y - s.y0) <= 0.5 ? 10 : 0; }));
    ek('kapak', [W.kapak ? 20 : 0]);
    ek('baston', [W.baston ? 20 : 0, W.bag && Math.hypot(W.bag.x - W.duzen.direk.x, W.bag.y - W.duzen.direk.y) <= 6 ? 10 : 0]);
    var t = W.tohumlar.filter(function (a) { return icinde(W.istasyon, a); }).length; ek('tohum', [t * 5, t * 5]);
    var top = 0; for (var k in g) top += g[k].p;
    return { gorev: g, gorevTop: top, jeton: JETON[W.jeton], denetim: 20, toplam: top + JETON[W.jeton] + 20 };
  }
  function enCok(G) { return G.tekKosul ? Math.max.apply(null, G.kosul.map(function (k) { return k[1]; })) : G.kosul.reduce(function (t, k) { return t + k[1] * (k[2] || 1); }, 0); }

  return { EN: EN, BOY: BOY, SURE: SURE, JETON: JETON, EV: EV, ROBOT: ROBOT, CIZGI: CIZGI, GOREV: GOREV, PARCA: PARCA, DT: DT, dunya: dunya, cikis: cikis, al: al, evde: evde, program: program, adim: adim, calistir: calistir, puan: puan, enCok: enCok,
    duzenBos: duzenBos, duzenDuzelt: duzenDuzelt, mesafe: mesafe, isik: isik, yonOlc: yonOlc, nokta: nokta, govde: govde, kolUcu: kolUcu, kayanYer: kayanYer, kayanCok: kayanCok, halka: halka, kutu: kutu, norm: norm };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = daSaha;
