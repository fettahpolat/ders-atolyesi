/* Ders Atölyesi · PolatCraft: can, malzeme toplama, vuruş ve gece yaratıkları (docs/MIMARI.md 6.58.4; SQL 74)
   PCYasam(A): oyunun içinde kurulur (js/polatcraft.js). Yalnız bloklar sınırlıyken (X.acik) çalışır; görev sırasında ve sınırsızda can yoktur.
   - Can 20 yarım kalptir, çantayla birlikte saklanır. Bitince oyuncu bayılır, evinde ya da meydanda uyanır, çantası durur. Kan ve ölüm yoktur.
   - Yaratıkları her oyuncunun kendi tarayıcısı yürütür; arkadaşları görsün ve yardım etsin diye en yakın 5'i yolun ilk örneğine eklenir (PCKural.yarYaz).
   - Vuruş da aynı yolla gider (vurYaz). Arkadaşa vuruşu kabul eden vurulanın sayfasıdır: sınıf kuralına, yere ve uzaklığa bakar. */
function PCYasam(A) {
  'use strict';
  var K = PCKural, P = A.P, M = A.M, O = A.O, X = A.X, haber = A.haber, nota = A.nota, hisir = A.hisir, Y = {}, kalpEl = A.kap.querySelector('.pc-kalp'), durEl = A.kap.querySelector('.pc-durum'), hvEl = A.kap.querySelector('.pc-nefes');
  function MC() { return X.MC(); } function el() { return A.cubuk()[A.sec()]; } function acik() { return !!X.acik; }
  function bakis() { return [-Math.sin(P.yon) * Math.cos(P.egim), Math.sin(P.egim), -Math.cos(P.yon) * Math.cos(P.egim)]; }

  /* ================================================================ CAN */
  var koruma = 0, nefes = 12, boSay = 0, topla = 0, acliK = 0, yanS = 0, dusY = 0, sonHtml = '';
  var KALP = '<svg viewBox="0 0 24 22" aria-hidden="true"><path d="M12 21C5 15 1 11.500 1 6.800 1 3.300 3.700 1 6.700 1c2.200 0 4.200 1.200 5.300 3.200C13.100 2.200 15.100 1 17.300 1 20.300 1 23 3.300 23 6.800 23 11.500 19 15 12 21z"/></svg>';
  Y.ciz = function () {
    durEl.hidden = !acik(); if (!acik()) return; var c = Math.max(0, Math.min(20, Math.round(MC().can))), h = ''; for (var i = 0; i < 10; i++) h += '<i class="' + (c >= i * 2 + 2 ? 'dolu' : c === i * 2 + 1 ? 'yari' : '') + '">' + KALP + '</i>';
    var z = [335, 336].filter(function (n) { return MC().z[n]; }); h += z.map(function (n) { return '<img src="' + PCDoku.ikon(n, 24) + '" alt="' + PC.nes(n).ad + '" title="' + PC.nes(n).ad + '">'; }).join(''); if (h !== sonHtml) { sonHtml = h; kalpEl.innerHTML = h; kalpEl.setAttribute('aria-label', 'Can: ' + c / 2 + ' / 10 kalp'); } durEl.classList.toggle('az', c <= 6);
  };
  /* açlık: on elma, enerjiyle birlikte (0-100) azalır */
  var acEl = A.kap.querySelector('.pc-enerji'), sonAc = '', ELMA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 7.500C9.500 5.500 3 6 3 13c0 5 3.500 9 6.500 9 1.200 0 1.600-.6 2.500-.6s1.300.6 2.500.6c3 0 6.500-4 6.500-9 0-7-6.500-7.500-9-5.500z"/><path d="M12 7c0-3 1.500-5 4.500-5.500C16.500 4.500 15 6.500 12 7z"/></svg>';
  Y.acCiz = function () { var c = Math.round(MC().en / 5), h = ''; acEl.hidden = !acik(); for (var i = 9; i >= 0; i--) h += '<i class="' + (c >= i * 2 + 2 ? 'dolu' : c === i * 2 + 1 ? 'yari' : '') + '">' + ELMA + '</i>'; if (h !== sonAc) { sonAc = h; acEl.innerHTML = h; acEl.setAttribute('aria-label', 'Tokluk: ' + c / 2 + ' / 10'); } acEl.classList.toggle('az', c <= 4); };
  Y.iyiles = function (n) { var m = MC(); if (!acik() || m.can >= 20) return false; m.can = Math.min(20, m.can + n); X.sakla(); Y.ciz(); return true; };
  function zirh() { var z = MC().z; function d(n) { return 0.06 * A.guc().derece(n, 'kor'); } return (z[335] ? 0.18 + d(335) : 0) + (z[336] ? 0.32 + d(336) : 0); }
  /* n yarım kalp gider. kx, kz: vuranın yeri (geri iter). neden: bayılınca yazılır */
  Y.hasar = function (n, neden, kx, kz, itme) {
    if (!acik() || O.baygin || !O.hazir || Date.now() < koruma) return false; if (O.uyku && n) A.guc().kalk(); var m = MC(), g = n;
    if (kx !== undefined) { var u = Math.hypot(P.x - kx, P.z - kz) || 1, it = itme || 5; P.vx += (P.x - kx) / u * it; P.vz += (P.z - kz) / u * it; if (P.yerde) P.vy = 4.2; P.otur = null; if (n) { g = n * (1 - zirh()); g = Math.floor(g) + (Math.random() < g % 1 ? 1 : 0); [335, 336].forEach(function (z) { if (m.z[z]) X.eskit(z); }); } }
    if (n) { m.can -= g; topla = 0; A.kap.classList.remove('acidi'); void A.kap.offsetWidth; A.kap.classList.add('acidi'); hisir(420, 0.12, 0.35); nota(196, 0, 0.14, 0.1, 'square'); } else hisir(900, 0.1, 0.25);
    X.sakla(); Y.ciz(); if (m.can <= 0) bayil(neden); return true;
  };
  function bayil(neden) { var m = MC(); m.can = 0; O.baygin = { neden: neden || 'Çok yoruldun.' }; X.inis(); yar = []; mermi = mermi.filter(function (t) { return t.benim; }); [392, 330, 262].forEach(function (f, i) { nota(f, i * 0.16, 0.35, 0.1, 'sine'); }); A.kap.classList.add('uyku'); A.panel('bayildin'); }
  Y.uyan = function () { // bayılınca: evin varsa evinde, yoksa bu dünyanın meydanında; çanta durur
    if (!O.baygin) return; O.baygin = null; var m = MC(); m.can = 20; m.en = Math.max(60, m.en); nefes = 12; koruma = Date.now() + 8000; X.sakla(); A.kap.classList.remove('uyku'); X.ciz(); A.eveGit(); haber('Uyandın. Çantan yerinde.', 3);
  };
  Y.panelAdi = { bayildin: function () { return 'Bayıldın'; } };
  Y.panelHtml = { bayildin: function () { return '<p class="pc-fikir"><b>' + A.hx((O.baygin || {}).neden || '') + '</b>Biraz dinlen, sonra kaldığın yerden devam et. Çantandaki hiçbir şey kaybolmadı.</p><div class="pc-sekiz"><button type="button" class="ana" data-is="kapat">Uyan</button></div>'; } };
  Y.isinlandi = function () { dusY = P.y; nefes = 12; koruma = Math.max(koruma, Date.now() + 2500); yar = []; mermi = []; duse.forEach(al); duse = []; };
  Y.yumusak = function () { dusY = P.y; }; // taşıt, tırmanma, uçma: düşüş sayılmaz

  function ortam(dt) { // düşme, boğulma, yanma, açlık, iyileşme
    var m = MC(), x = Math.floor(P.x), y = Math.floor(P.y + 0.1), z = Math.floor(P.z), b = M.blok(x, y, z), alt = M.blok(x, Math.floor(P.y - 0.1), z), t = PC.T[b];
    if (P.uc || P.arac || t === 3 || t === 7 || P.otur || el() === 304 || A.guc().et('tuy') || (t === 11 && PC.B[b].es === 'merdiven')) dusY = P.y;
    else if (P.yerde) { var d = dusY - P.y, h = alt === 31 || alt === 63 || alt === 26 ? 0 : K.dusme(d, PC.DUNYA[O.dunya].yer); dusY = P.y; if (h > 0) Y.hasar(h, 'Yüksekten düştün.'); } else dusY = Math.max(dusY, P.y);
    if (P.suda && !A.guc().et('nefes')) { nefes -= dt; if (nefes <= 0) { boSay += dt; if (boSay > 1) { boSay = 0; Y.hasar(2, 'Nefesin bitti.'); } } } else { nefes = Math.min(12, nefes + dt * 5); boSay = 0; }
    var nk = (P.suda && !A.guc().et('nefes')) || nefes < 11.5 ? Math.max(0, Math.ceil(nefes / 1.2)) : -1; if (nk !== hvEl._n) { hvEl._n = nk; hvEl.hidden = nk < 0; hvEl.textContent = nk > 0 ? '●'.repeat(nk) : 'Nefesin bitti!'; }
    if (b === 248 || b === 40) { yanS += dt; if (yanS > 0.7) { yanS = 0; Y.hasar(1, b === 248 ? 'Kamp ateşine bastın.' : 'Dikene bastın.'); } } else yanS = 0.5;
    if (m.en <= 0) { acliK += dt; if (acliK > 6) { acliK = 0; if (m.can > 2) { Y.hasar(1, 'Çok acıktın.'); haber('Açlıktan canın azalıyor. Bir şeyler ye.', 3); } } } else acliK = 0;
    if (m.can < 20 && m.en > 25) { topla += dt; if (topla > (m.en > 70 ? 3 : 7)) { topla = 0; m.can = Math.min(20, m.can + 1); X.enerji(0.8); X.sakla(); Y.ciz(); } }
  }

  /* ================================================================ YERE DÖKÜLEN EŞYA */
  var duse = [], yeni = {}, yeniS = 0;
  Y.dok = function (n, ad, x, y, z) { if (!acik()) return; if (duse.length > 90) { al(duse.shift()); } duse.push({ n: n, ad: ad, x: x, y: y, z: z, vx: (Math.random() - 0.5) * 2, vy: 2.6, vz: (Math.random() - 0.5) * 2, t: 0, a: Math.random() * 6 }); };
  function al(d) { X.ver(d.n, d.ad, true); yeni[d.n] = (yeni[d.n] || 0) + d.ad; yeniS = 0.25; nota(880 + Math.random() * 220, 0, 0.07, 0.06, 'sine'); }
  function duseAdim(dt) {
    var g = PC.DUNYA[O.dunya].yer; duse = duse.filter(function (d) {
      d.t += dt; d.a += dt * 1.8; var dx = P.x - d.x, dy = P.y + 0.6 - d.y, dz = P.z - d.z, u = Math.hypot(dx, dy, dz); if (d.t > 0.35 && u < 2.6 || d.cek) { d.cek = u < 6; var h = 9 * dt / Math.max(0.2, u); d.x += dx * h; d.y += dy * h; d.z += dz * h; if (u < 0.7) { al(d); return false; } return true; }
      if (d.t > 75 || d.y < 1) { al(d); return false; } // kaybolmaz: bir süre sonra kendiliğinden gelir
      d.vy = Math.max(-18, d.vy - 20 * g * dt); var ny = d.y + d.vy * dt, xi = Math.floor(d.x), zi = Math.floor(d.z), b = M.blok(xi, Math.floor(ny), zi); if (PC.dolu(b) || (PC.T[b] === 11 && !PC.INCE[PC.B[b].es])) { d.y = Math.floor(ny) + (PC.T[b] === 8 ? 0.5 : 1); d.vy = 0; d.vx = d.vz = 0; } else d.y = ny; if (PC.T[b] === 3) d.vy = 0.8;
      if (d.vx || d.vz) { if (PC.dolu(M.blok(Math.floor(d.x + d.vx * dt), Math.floor(d.y + 0.1), Math.floor(d.z + d.vz * dt)))) d.vx = d.vz = 0; else { d.x += d.vx * dt; d.z += d.vz * dt; } } return true;
    });
    if (yeniS > 0) { yeniS -= dt; if (yeniS <= 0) { haber(Object.keys(yeni).map(function (n) { return '+' + yeni[n] + ' ' + PC.nes(+n).ad; }).join(', '), 1.8); yeni = {}; } }
  }

  /* ================================================================ GECE YARATIKLARI */
  var TUR = [null, { kod: 'zombi', ad: 'Zombi', can: 14, guc: 3, hiz: 2.3, yanar: 1, ver: [[320, 1, 0.5], [305, 1, 0.35], [322, 1, 0.2]] }, { kod: 'iskelet', ad: 'İskelet', can: 12, guc: 2, hiz: 2.1, yanar: 1, atar: 1, ver: [[337, 2, 0.8], [342, 3, 0.7], [305, 1, 0.3]] }, { kod: 'orumcek', ad: 'Dev örümcek', can: 11, guc: 2, hiz: 3.5, tirman: 1, ver: [[338, 2, 0.8], [305, 1, 0.25]] },
    { kod: 'jole', ad: 'Jöle', can: 8, guc: 1, hiz: 2.7, zip: 1, ver: [[339, 2, 0.9]] }, { kod: 'hayalet', ad: 'Hayalet', can: 7, guc: 2, hiz: 2.2, ucar: 1, yanar: 1, ver: [[21, 1, 0.3], [305, 1, 0.5]] }, { kod: 'patpat', ad: 'Patpat', can: 10, guc: 0, hiz: 2.5, patlar: 1, ver: [[319, 1, 0.7], [305, 1, 0.4]] }];
  // Patpat yolda üç hâlde gider: 6 yürüyor, 7 şişiyor, 8 patladı (arkadaşın ekranında da patlasın)
  Y.TUR = TUR; var yar = [], mermi = [], dogS = 4, yarNo = 0;
  Y.canavarVar = function () { return acik() && !(O.kural & 8); };
  function guvenli(x, z) { return O.dunya === PC.KASABA ? Math.max(Math.abs(x), Math.abs(z)) < 82 : Math.hypot(x, z) < 24; }
  function isikli(x, y, z) { for (var a = -7; a < 8; a++) for (var c = -7; c < 8; c++) for (var b = -3; b < 5; b++) if (PC.ISIK[M.blok(x + a, y + b, z + c)] > 9) return true; return false; }
  function yerBul(x, z) { // ayakta durulacak boş yer; yoksa -1
    var y = Math.floor(P.y) + 8; for (var n = 0; n < 20 && y > 2; n++, y--) if (PC.tam(M.blok(x, y - 1, z)) && !M.blok(x, y, z) && !M.blok(x, y + 1, z) && M.blok(x, y - 1, z) !== 31) return y; return -1;
  }
  function dogur() {
    var gece = A.geceMi(), alti = M.altindaMi(P.x, P.y + 1.7, P.z) && P.y < M.ur.yuzey(Math.floor(P.x), Math.floor(P.z)) - 6; if (!(gece || alti) || !O.hazir) return; var yakin = yar.length; Object.keys(O.kisiler).forEach(function (n) { yakin += (O.kisiler[n].yar || []).length; });
    if (yar.length >= 4 || yakin >= 7) return; var a = Math.random() * 6.283, u = (alti ? 8 : 13) + Math.random() * 8, x = Math.floor(P.x + Math.sin(a) * u), z = Math.floor(P.z + Math.cos(a) * u); if (!M.var_(x, z) || guvenli(x, z)) return; var y = yerBul(x, z); if (y < 0 || isikli(x, y, z)) return; if (!gece && !M.altindaMi(x, y + 1, z)) return;
    var r = Math.random(), t = r < 0.3 ? 1 : r < 0.52 ? 2 : r < 0.67 ? 3 : r < 0.78 ? 4 : r < 0.87 ? 5 : 6; Y.yarat(t, x + 0.5, y, z + 0.5);
  }
  Y.yarat = function (t, x, y, z) { for (var id = 0; yar.some(function (e) { return e.id === id; }); id++); if (id > 7) return null; yarNo++; var e = { id: id, tur: t, x: x, y: y, z: z, vx: 0, vy: 0, vz: 0, can: TUR[t].can, yon: 0, t: Math.random() * 9, h: 0, bek: 1, at: 2, itme: 0, r: yarNo % 6, yas: 0 }; yar.push(e); return e; };
  function gorur(x0, y0, z0, x1, y1, z1) { var u = Math.hypot(x1 - x0, y1 - y0, z1 - z0), n = Math.ceil(u / 0.5); for (var i = 1; i < n; i++) { var k = i / n; if (PC.dolu(M.blok(Math.floor(x0 + (x1 - x0) * k), Math.floor(y0 + (y1 - y0) * k), Math.floor(z0 + (z1 - z0) * k)))) return false; } return true; }
  function gizli() { return A.guc().et('gizli'); }
  function yarAdim(e, dt, gece) { // false: gitti
    var T = TUR[e.tur], dx = P.x - e.x, dy = P.y - e.y, dz = P.z - e.z, u = Math.hypot(dx, dz), g = PC.DUNYA[O.dunya].yer; e.t += dt; e.yas += dt; e.bek -= dt; e.itme -= dt; e.vurAn = (e.vurAn || 0) - dt;
    if (e.patladi) { e.patladi -= dt; return e.patladi > 0; } if (u > 46 || Math.abs(dy) > 30 || e.y < 0 || guvenli(e.x, e.z) || !M.var_(Math.floor(e.x), Math.floor(e.z))) return false;
    if (!gece && e.y > M.ur.yuzey(Math.floor(e.x), Math.floor(e.z)) - 5) { // gündüz yalnız derin mağarada kalırlar; ağaç altı ve ev içi saklamaz
       if (T.yanar || u > 12 || e.yas > 20) { e.can -= dt * (T.yanar ? 4 : 2); if (Math.random() < dt * 8) M.serp(e.x - 0.5, e.y + 0.6, e.z - 0.5, [230, 230, 235], 3); if (e.can <= 0) { M.serp(e.x - 0.5, e.y + 0.4, e.z - 0.5, [240, 240, 245], 16); return false; } } }
    if (T.patlar) { // yaklaşınca şişer; uzaklaşırsan söner, durursan patlar
      var ya = !O.baygin && !gizli() && Date.now() > koruma && Math.hypot(dx, dz) < (e.sis ? 4.2 : 2.6) && Math.abs(dy) < 2.6 && gorur(e.x, e.y + 0.6, e.z, P.x, P.y + 1, P.z); if (ya && !e.sis) { hisir(2600, 1.2, 0.22); if (!patUyari) { patUyari = true; haber('Patpat şişiyor, uzaklaş!', 2.5); } }
      e.sis = Math.max(0, Math.min(1, (e.sis || 0) + (ya ? dt / 1.5 : -dt / 1.1))); if (e.sis >= 1) { patla(e); return true; }
    }
    var hz = T.hiz * (e.sis ? 0.12 : 1), yn = 1, kizgin = u < 18 && !gizli(); if (T.atar) yn = u < 5 ? -0.8 : u < 10 && gorur(e.x, e.y + 1.2, e.z, P.x, P.y + 1, P.z) ? 0 : 1; if (O.baygin || !kizgin || Date.now() < koruma) { e.g = e.g === undefined || Math.random() < dt * 0.4 ? Math.random() * 6.283 : e.g; dx = Math.sin(e.g); dz = Math.cos(e.g); u = 1; yn = 0.45; }
    var ix = dx / Math.max(0.01, u) * hz * yn, iz = dz / Math.max(0.01, u) * hz * yn; if (u < 0.9 && !T.atar) ix = iz = 0; if (yn || T.atar) e.yon = Math.atan2(-dx, -dz);
    if (T.ucar) { var hy = P.y + 0.7 - e.y; if (e.itme <= 0) { e.vx += (ix - e.vx) * dt * 3; e.vz += (iz - e.vz) * dt * 3; } e.vy = Math.max(-2, Math.min(2, hy)); e.x += e.vx * dt; e.y += e.vy * dt; e.z += e.vz * dt; e.h = 1; }
    else {
      if (e.itme <= 0) { if (T.zip) { if (e.yerde && e.at <= 0 && (ix || iz)) { e.vx = ix * 1.3; e.vz = iz * 1.3; e.vy = 6.6; e.at = 0.5 + Math.random() * 0.5; e.yerde = false; } else if (e.yerde) { e.vx = e.vz = 0; } e.at -= dt; } else { e.vx = ix; e.vz = iz; } }
      e.vy = Math.max(-30, e.vy - 25 * g * dt); var su = PC.T[M.blok(Math.floor(e.x), Math.floor(e.y + 0.4), Math.floor(e.z))] === 3; if (su) e.vy = 1.6; var engel = false, nx = e.x + e.vx * dt, nz = e.z + e.vz * dt;
      if (A.doluMu(nx, e.y, e.z)) engel = true; else e.x = nx; if (A.doluMu(e.x, e.y, nz)) engel = true; else e.z = nz; var ny = e.y + e.vy * dt, tp = A.tepe(e.x, ny, e.z); e.yerde = false; if (tp >= 0) { if (e.vy < 0) { if (tp - e.y < 0.6) e.y = tp + 0.0001; e.yerde = true; } e.vy = 0; } else e.y = ny;
      if (engel) { if (T.tirman) e.vy = 3.4; else if (e.yerde && !T.zip) { e.vy = 8.1; e.yerde = false; } } e.h += ((Math.abs(e.vx) + Math.abs(e.vz) > 0.4 ? 1 : 0) - e.h) * Math.min(1, dt * 6); if (A.doluMu(e.x, e.y, e.z)) e.y += 0.5;
    }
    var gu = Math.hypot(P.x - e.x, P.z - e.z), gy = Math.abs(P.y - e.y); e.k = kizgin && gu < 4;
    if (T.atar) { e.at -= dt; e.k = e.at < 0.5 && gu < 13; if (kizgin && gu < 13 && e.at <= 0 && Date.now() > koruma && gorur(e.x, e.y + 1.2, e.z, P.x, P.y + 1, P.z)) { e.at = 2.6 + Math.random(); var s = 13, tt = Math.max(0.2, gu / s); mermi.push({ x: e.x, y: e.y + 1, z: e.z, vx: (P.x - e.x) / tt + (Math.random() - 0.5) * 1.6, vy: (P.y + 1 - e.y - 1) / tt + 5 * tt, vz: (P.z - e.z) / tt + (Math.random() - 0.5) * 1.6, ok: 1, t: 0, guc: T.guc, ad: T.ad }); hisir(2400, 0.09, 0.16); nota(420, 0, 0.06, 0.05, 'triangle'); } }
    else if (T.guc && gu < (e.tur === 3 ? 1.5 : 1.2) && gy < 1.5 && e.bek <= 0 && !O.baygin && !gizli()) { e.bek = 1.3; Y.hasar(T.guc, T.ad + ' seni yordu.', e.x, e.z); }
    if (Math.random() < dt * 0.12 && gu < 16) ses(e.tur, gu); return true;
  }
  /* Patlama: yakındaki oyuncunun canını yakar ve iter. Yalnız açık arazide küçük bir çukur açar; insan eli değmiş yere dokunmaz */
  var patUyari = false, DOGAL = /^(toprak|cimen|karli|kum|kar|aytozu|bulut|cakil)$/, KIR = /^(oz|tas|toprak|cimen|kum|kumtasi|kar|karli|su|buz|govde|palmiye|yaprak|pembe|cam_yaprak|k_\w+|aytasi|aytozu|bulut|kizil|turuncu|cakil|ot|c_\w+|mantar|diken|sarmasik)$/; // DOGAL: çukur açılan yumuşak yer; KIR: el değmemiş arazide bulunanlar
  function gumle(x, y, z) {
    var u = Math.hypot(P.x - x, P.y - y, P.z - z), g = 0.32 * Math.max(0.1, 1 - u / 30); hisir(260, 0.7, g * 2.2); hisir(900, 0.3, g); nota(62, 0, 0.5, g, 'sine'); for (var i = 0; i < 3; i++) { M.serp(x - 0.5 + (i - 1) * 0.6, y + 0.2 + i * 0.3, z - 0.5, [240, 138, 60], 16); M.serp(x - 0.5, y + 0.3 + i * 0.3, z - 0.5 + (i - 1) * 0.6, [255, 235, 190], 14); M.serp(x - 0.5, y + 0.6, z - 0.5, [123, 79, 163], 8); }
    if (u < 5.5 && acik()) { var h = Math.round(13 * (1 - u / 5.5)); if (!gorur(x, y + 0.6, z, P.x, P.y + 1, P.z)) h = Math.round(h / 3); if (h > 0) Y.hasar(h, 'Patpat yanında patladı.', x, z, 8); }
  }
  function cukur(x, y, z) {
    var bx = Math.floor(x), by = Math.floor(y), bz = Math.floor(z), l = [], a, b, c, n, k; if (!O.yapim) return;
    for (a = -6; a < 7; a++) for (c = -6; c < 7; c++) { if (A.korunur(bx + a, bz + c) || !M.var_(bx + a, bz + c)) return; k = M.ur.yuzey(bx + a, bz + c); for (b = -3; b < 6; b++) { n = M.blok(bx + a, by + b, bz + c); if (n && (!KIR.test(PC.B[n].kod) || (by + b > k && DOGAL.test(PC.B[n].kod)))) return; } }
    for (a = -2; a < 3; a++) for (c = -2; c < 3; c++) for (b = -2; b < 1; b++) { n = M.blok(bx + a, by + b, bz + c); if (!n || a * a + c * c + b * b * 1.6 > 4.6 || !DOGAL.test(PC.B[n].kod)) continue; l.push(bx + a, by + b, bz + c, 0); M.kir(bx + a, by + b, bz + c, n, 5); if (PC.T[M.blok(bx + a, by + b + 1, bz + c)] === 5) l.push(bx + a, by + b + 1, bz + c, 0); }
    if (l.length) A.degistir(l, true);
  }
  function patla(e) { e.patladi = 2.6; e.sis = 0; gumle(e.x, e.y, e.z); cukur(e.x, e.y, e.z); }
  function ses(t, u) { if (t === 6) return nota(300 + Math.random() * 80, 0, 0.1, 0.07 * Math.max(0.15, 1 - u / 18), 'triangle'); var g = 0.07 * Math.max(0.15, 1 - u / 18); if (t === 1) { nota(110, 0, 0.5, g, 'sawtooth'); nota(98, 0.25, 0.4, g, 'sawtooth'); } else if (t === 2) { [0, 0.08, 0.16].forEach(function (s) { nota(620 - s * 900, s, 0.05, g, 'square'); }); } else if (t === 3) hisir(3200, 0.25, g * 2); else if (t === 4) nota(180, 0, 0.12, g * 1.5, 'sine'); else { nota(520, 0, 0.6, g, 'sine'); nota(470, 0.3, 0.6, g, 'sine'); } }
  function yaraVer(e, guc, kx, kz, it) { // kendi yaratığım vuruldu
    var u = Math.hypot(e.x - kx, e.z - kz) || 1; e.can -= guc; e.itme = 0.32; e.vurAn = 0.25; e.vx = (e.x - kx) / u * it; e.vz = (e.z - kz) / u * it; if (e.yerde) { e.vy = 4; e.yerde = false; }
    if (e.can > 0) return; yar = yar.filter(function (q) { return q !== e; }); M.serp(e.x - 0.5, e.y + 0.3, e.z - 0.5, [235, 240, 220], 22); M.serp(e.x - 0.5, e.y + 0.8, e.z - 0.5, [255, 220, 120], 10); [523, 392, 659].forEach(function (f, i) { nota(f, i * 0.06, 0.16, 0.08, 'square'); });
    TUR[e.tur].ver.forEach(function (v) { if (Math.random() < v[2]) Y.dok(v[0], v[1], e.x, e.y + 0.5, e.z); }); X.basari('gece'); A.guc().xp(5); X.sayac('yar', 1, 25, 'cesur'); haber(TUR[e.tur].ad + ' kaçtı!', 1.6);
  }

  /* ================================================================ VURMA: yaratığa her yerde; arkadaşa sınıf kuralı izin veriyorsa */
  var vurAn = 0, giden = null, vurSira = Math.floor(Math.random() * 9), vurGon = 0, uyariAn = 0;
  function vurulur(x, z) { return !(O.kural & 4) && ((O.kural & 2) && !guvenliMeydan(x, z) || PC.oyunAlani(O.dunya, Math.floor(x), Math.floor(z))); }
  function guvenliMeydan(x, z) { return O.dunya === PC.KASABA ? Math.abs(x) < 35 && Math.abs(z) < 35 : Math.hypot(x, z) < 15; }
  Y.vurulur = vurulur;
  /* patlayan yaratık 2,6 saniye daha listede durur ki arkadaşına da ulaşsın; o sırada vurulmaz */
  Y.hedef = function (h) { // bakılan yaratık ya da arkadaş, en çok 3,6 blok
    if (!acik()) return null; var v = bakis(), en = null, eu = Math.min(3.6, h ? h.u + 0.4 : 9); function dene(x, y, z, boy, o) { var ax = x - P.x, az = z - P.z, ay = y - P.y - A.goz(), t = ax * v[0] + (ay + boy / 2) * v[1] + az * v[2]; if (t < 0 || t > eu) return; if (Math.hypot(ax - v[0] * t, az - v[2] * t) < 0.55 && v[1] * t > ay - 0.25 && v[1] * t < ay + boy + 0.25) { eu = t; en = o; } }
    yar.forEach(function (e) { if (!e.patladi) dene(e.x, e.y, e.z, 1.3, { e: e }); }); Object.keys(O.kisiler).forEach(function (n) { var p = O.kisiler[n]; (p.yar || []).forEach(function (q) { dene(q.x, q.y, q.z, 1.3, { p: p, q: q }); }); if (p.sy) dene(p.sy.x, p.sy.y, p.sy.z, 1.6, { p: p }); }); return en;
  };
  Y.vur = function (o, tekrar) { // true: iş bitti
    var t = Date.now(), n = el(), g = K.VURUS[n] || [2, 4], G = A.guc(), krt = !P.yerde && P.vy < -1 ? 1.5 : 1; if (t - vurAn < 420) return true;
    if (o.p && !o.q) { // arkadaş
      if (o.p.ogretmen) return tekrar || (haber('Öğretmenine vurulmaz.', 1.5), true); if (!vurulur(P.x, P.z) || !vurulur(o.p.sy.x, o.p.sy.z)) { if (!tekrar && t - uyariAn > 2500) { uyariAn = t; haber(O.kural & 4 ? 'Birbirine vurma kapalı.' : 'Burada vurulmaz. Yastık savaşı Çarşı\'daki oyun alanında.', 2.6); } return true; }
      vurAn = t; gonder(o.p.no, 0, n === 330 ? 2 : 1); if (n === 330) X.basari('yastik'); hisir(n === 330 ? 600 : 800, 0.12, 0.35); o.p.vuruldu = t; X.eskit(n); X.enerji(0.15); return true;
    }
    vurAn = t; G.sil('gizli'); var guc = Math.round((g[0] + 2 * G.derece(n, 'kes') + (G.et('guc') ? 3 : 0)) * krt); hisir(700, 0.1, 0.4); nota(krt > 1 ? 330 : 247, 0, 0.07, 0.09, 'square'); X.eskit(n); X.enerji(0.15); var e = o.e || o.q; M.serp(e.x - 0.5, e.y + 0.7, e.z - 0.5, krt > 1 ? [255, 230, 120] : [255, 255, 255], krt > 1 ? 10 : 5);
    if (o.e) yaraVer(o.e, guc, P.x, P.z, g[1] + 2); else { o.q.vurAn = 0.25; gonder(o.p.no, o.q.id + 1, guc); X.basari('gece'); } return true;
  };
  function gonder(no, m, guc) { if (giden && giden.no === no && giden.m === m && !giden.gitti) { giden.guc = Math.min(99, giden.guc + guc); return; } vurSira = vurSira % 9 + 1; giden = { no: no, m: m, guc: guc, an: Date.now(), gitti: false }; }
  Y.vurEk = function () { if (!giden) return 0; if (giden.gitti && Date.now() - giden.gitti > 2600) { giden = null; return 0; } if (!giden.gitti) { giden.gitti = Date.now(); vurGon = K.vurYaz(vurSira, giden.no, giden.m, giden.guc); } return vurGon; };
  Y.vurGeldi = function (p, n) { // başka oyuncudan: bana ya da yaratığıma mı
    if (p.sonVur === undefined) { p.sonVur = n || 0; return; } if (!n || n === p.sonVur) return; p.sonVur = n; var v = K.vurOku(n), o = p.o[p.o.length - 1]; if (v.no !== O.no || !o || !acik()) return;
    if (v.m) { var e = yar.filter(function (q) { return q.id === v.m - 1; })[0]; if (e) yaraVer(e, Math.min(24, v.guc), o.x, o.z, 6); return; }
    if (!vurulur(P.x, P.z) || Math.hypot(o.x - P.x, o.z - P.z) > 9 || O.baygin) return; if (Y.hasar(Math.min(3, v.guc), (p.ad || 'Arkadaşın').split(' ')[0] + ' yastık savaşını kazandı.', o.x, o.z, v.guc > 1 ? 9 : 6)) haber((p.ad || 'Arkadaşın').split(' ')[0] + ' sana vurdu.', 1.5);
  };
  /* yakın 5 yaratık yola eklenir; gelenler oyuncunun yerine göre açılır */
  Y.yarEk = function () { return yar.slice().sort(function (a, b) { return Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z); }).slice(0, 5).map(function (e) { return K.yarYaz(e.patladi ? 8 : e.sis ? 7 : e.tur, e.id, e.x - P.x, e.y - P.y, e.z - P.z); }); };
  Y.yarGeldi = function (p, l) { var o = p.o[p.o.length - 1], es = p.yar || []; if (!o) return; p.yar = l.slice(0, 5).map(function (n) { var d = K.yarOku(n), hal = d.tur > 6 ? d.tur : 0, e; if (hal) d.tur = 6; e = es.filter(function (q) { return q.id === d.id && q.tur === d.tur; })[0]; if (!TUR[d.tur]) return null; if (!e) e = { id: d.id, tur: d.tur, x: o.x + d.dx, y: o.y + d.dy, z: o.z + d.dz, t: Math.random() * 9, h: 0, yon: 0 }; e.hx = o.x + d.dx; e.hy = o.y + d.dy; e.hz = o.z + d.dz; e.sis = hal === 7 ? 0.7 : 0; if (hal === 8 && !e.patladi) gumle(e.hx, e.hy, e.hz); e.patladi = hal === 8 ? 1 : 0; return e; }).filter(Boolean); };

  /* ---------- kartopu ve iskeletin attığı ok */
  var topAn = 0; Y.topAt = function () { if (Date.now() - topAn < 350) return false; topAn = Date.now(); var v = bakis(); mermi.push({ x: P.x + v[0] * 0.5, y: P.y + A.goz() + v[1] * 0.5, z: P.z + v[2] * 0.5, vx: v[0] * 19, vy: v[1] * 19 + 1.5, vz: v[2] * 19, benim: 1, t: 0 }); hisir(1700, 0.1, 0.2); X.olayVer(7); return true; };
  Y.topGeldi = function (o, ok) { mermi.push({ x: o.x - Math.sin(o.a) * 0.5, y: o.y + 1.4, z: o.z - Math.cos(o.a) * 0.5, vx: -Math.sin(o.a) * (ok ? 26 : 18), vy: 2.5, vz: -Math.cos(o.a) * (ok ? 26 : 18), ok: ok ? 1 : 0, gor: 1, t: 0 }); };
  /* oyuncunun yayı: koyma tuşu basılı tutuldukça gerilir, bırakınca atar. Dokunmatikte dokununca orta güçte atar. Arkadaşa ok yalnız vurmanın serbest olduğu yerde değer */
  var yay = null; function gerSure() { return 0.95 * (1 - 0.2 * A.guc().derece(341, 'hiz')); }
  Y.yayBas = function () { if (yay || O.baygin) return; if (!X.var_(342)) return haber('Okun yok. Tahta ve taştan ok yap.', 2.5); yay = { t: 0, an: Date.now() }; hisir(1100, 0.2, 0.08); if (!A.tutuyor()) yayBirak(0.75); };
  Y.yayGer = function () { return yay ? Math.min(1, yay.t / gerSure()) : 0; };
  function yayBirak(k) { yay = null; if (el() !== 341) return; var v = bakis(), h = 15 + 19 * k; X.harca(342); X.eskit(341); G_sil(); mermi.push({ x: P.x + v[0] * 0.5, y: P.y + A.goz() + v[1] * 0.5, z: P.z + v[2] * 0.5, vx: v[0] * h, vy: v[1] * h + 1, vz: v[2] * h, benim: 1, ok: 1, guc: Math.round(2 + 5 * k + 2 * A.guc().derece(341, 'kes') + (A.guc().et('guc') ? 2 : 0)), t: 0 }); O.elt = 0; hisir(2400, 0.1, 0.25); nota(300 + 160 * k, 0, 0.09, 0.09, 'triangle'); X.olayVer(8); }
  function G_sil() { A.guc().sil('gizli'); }
  function mermiAdim(dt) { // hızlı ok ince duvarı ve yaratığı atlamasın diye yarım blokluk adımlarla gider
    mermi = mermi.filter(function (m) { var a = Math.max(1, Math.ceil(Math.hypot(m.vx, m.vy, m.vz) * dt / 0.5)); for (var i = 0; i < a; i++) if (!mermiIlerle(m, dt / a)) return false; return true; });
  }
  function mermiIlerle(m, dt) {
      m.t += dt; if (m.t > 4) return false; m.vy -= 10 * dt * PC.DUNYA[O.dunya].yer; m.x += m.vx * dt; m.y += m.vy * dt; m.z += m.vz * dt; if (PC.dolu(M.blok(Math.floor(m.x), Math.floor(m.y), Math.floor(m.z)))) { M.serp(m.x - 0.5, m.y, m.z - 0.5, [255, 255, 255], 5); if (m.benim && m.ok) { hisir(1500, 0.07, 0.2); Y.dok(342, 1, m.x - m.vx * dt, m.y - m.vy * dt, m.z - m.vz * dt); } return false; }
      if (m.ok && !m.benim && !m.gor && Math.hypot(m.x - P.x, m.z - P.z) < 0.55 && m.y > P.y - 0.1 && m.y < P.y + 1.7) { Y.hasar(m.guc, m.ad + ' seni okla vurdu.', m.x - m.vx, m.z - m.vz, 3); return false; }
      if (m.benim) { var vurdu = false; yar.slice().forEach(function (e) { if (!vurdu && Math.hypot(m.x - e.x, m.z - e.z) < 0.7 && m.y > e.y - 0.1 && m.y < e.y + 1.6) { vurdu = true; if (m.ok && e.can <= m.guc) X.basari('okcu'); yaraVer(e, m.ok ? m.guc : 2, m.x - m.vx, m.z - m.vz, 7); } }); if (!vurdu) Object.keys(O.kisiler).forEach(function (n) { var p = O.kisiler[n]; (p.yar || []).forEach(function (q) { if (!vurdu && Math.hypot(m.x - q.x, m.z - q.z) < 0.7 && Math.abs(m.y - q.y - 0.7) < 0.9) { vurdu = true; q.vurAn = 0.25; gonder(p.no, q.id + 1, m.ok ? m.guc : 2); } }); if (!vurdu && p.sy && Math.hypot(m.x - p.sy.x, m.z - p.sy.z) < 0.6 && Math.abs(m.y - p.sy.y - 0.8) < 0.95) { vurdu = true; if (vurulur(p.sy.x, p.sy.z) && !p.ogretmen) gonder(p.no, 0, m.ok ? 1 : 0); } }); if (vurdu) { M.serp(m.x - 0.5, m.y - 0.2, m.z - 0.5, [255, 255, 255], 12); hisir(1300, 0.1, 0.25); return false; } }
      return true;
  }

  /* ================================================================ her kare */
  var gectiGece = false;
  Y.kare = function (v, dt, dusen) {
    if (yay) { yay.t = (Date.now() - yay.an) / 1000; // gerçek zaman: yavaş bilgisayarda da bir saniyede gerilir
      if (el() !== 341 || A.panelAcik() || O.baygin) yay = null; else if (!A.tutuyor()) yayBirak(A.kilitli() ? Math.max(0.25, Y.yayGer()) : 0.75); }
    if (A.panelAcik()) koruma = Math.max(koruma, Date.now() + 700); // çanta ya da menü açıkken saldırılmaz
    if (acik() && O.hazir && !O.baygin && !P.uc) { ortam(dt); }
    if (acik()) duseAdim(dt); else if (duse.length) duse = []; var gece = A.geceMi();
    if (Y.canavarVar()) { if (gece !== gectiGece) { gectiGece = gece; if (gece && !guvenli(P.x, P.z)) haber('Hava karardı. Işık yak ya da eve gir, yaratıklar ışığa gelmez.', 5); } dogS -= dt; if (dogS <= 0) { dogS = 1.6; dogur(); } yar = yar.filter(function (e) { return yarAdim(e, dt, gece); }); } else yar = [];
    mermiAdim(dt); duse.forEach(function (d) { dusen.push({ n: d.n, x: d.x, y: d.y + 0.08 + Math.sin(d.a * 1.6) * 0.05, z: d.z, a: d.a }); });
    yar.forEach(function (e) { cizY(v, e); }); mermi.forEach(function (m) { v.push({ l: m.ok ? M.OK : M.TOP, x: m.x, y: m.y, z: m.z, yon: m.ok ? Math.atan2(-m.vx, -m.vz) : m.t * 9 }); });
    Object.keys(O.kisiler).forEach(function (n) { (O.kisiler[n].yar || []).forEach(function (e) { var k = Math.min(1, dt * 3.5), dx = e.hx - e.x, dz = e.hz - e.z, u = Math.hypot(dx, dz); e.x += dx * k; e.y += (e.hy - e.y) * k; e.z += dz * k; e.t += dt; e.h += ((u > 0.25 ? 1 : 0) - e.h) * Math.min(1, dt * 5); if (u > 0.2) e.yon = Math.atan2(-dx, -dz); e.vurAn = (e.vurAn || 0) - dt; if (Math.hypot(e.x - P.x, e.z - P.z) < 48) cizY(v, e); }); });
  };
  function cizY(v, e) { if (e.patladi) return; v.push({ l: M.YARATIK[TUR[e.tur].kod](e.t, e.r || e.id, e.h, TUR[e.tur].patlar ? e.sis : e.k, e.vurAn > 0), x: e.x, y: e.y, z: e.z, yon: e.yon, golge: TUR[e.tur].ucar ? undefined : e.y }); }
  Y.yaratiklar = function () { return yar; }; Y.dusenler = function () { return duse; }; Y.mermiler = function () { return mermi; }; Y.temizle = function () { yar = []; duse.forEach(al); duse = []; mermi = []; }; Y.korumaSil = function () { koruma = 0; };
  return Y;
}
