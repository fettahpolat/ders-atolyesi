/* Ders Atölyesi · Kod Tuvali motoru (kod-tuvali.html; js/tuval.js, js/tuval-proje.js, docs/MIMARI.md 6.62)
   Masadaki sanal parçalar (araba = çift motor, motor = tek motor, renk sensörü, kumanda) ve aynı anda çalışan programlar.
   Ekrana dokunmaz, Node'da da çalışır. Program ağacı js/orman-dil.js ile aynı biçimdedir (yaz() ile Python metnine dönüşür); eval YOKTUR.
   Ölçü santimetre, açı derece (0 sağ, 90 aşağı), adım 1/60 saniye. */
var daTuval = (function () {
  'use strict';
  var EN = 160, BOY = 100, DT = 1 / 60, TUR_CM = 17.6, IZ = 12, CARK = 818, HIZ = 600, UC = 11, KART = 15, RAD = Math.PI / 180;
  var RENK = ['RED', 'ORANGE', 'YELLOW', 'GREEN', 'BLUE', 'PURPLE'];
  function kis(v, a, b) { return v < a ? a : v > b ? b : v; }
  function norm(a) { a = (a + 180) % 360; if (a < 0) a += 360; return a - 180; }
  function Hata(m) { this.message = m; }
  function at(m) { throw new Hata(m); }
  function yerDuzelt(y) { y = y && typeof y === 'object' ? y : {}; var s = function (v, a, b, o) { return isFinite(v) && v !== null ? kis(+v, a, b) : o; }, n = function (o, x, yy) { o = o || {}; return { x: s(o.x, 9, EN - 9, x), y: s(o.y, 9, BOY - 9, yy) }; }, a = n(y.araba, 26, 66); a.a = s(y.araba && y.araba.a, -360, 360, 0);
    return { araba: a, motor: n(y.motor, 134, 24), renk: n(y.renk, 80, 50), tak: !!y.tak, uc: ['kol', 'cark'].indexOf(y.uc) >= 0 ? y.uc : 'pervane', kart: (Array.isArray(y.kart) ? y.kart : []).filter(function (k) { return k && RENK.indexOf(k.r) >= 0; }).slice(0, 12).map(function (k) { return { r: k.r, x: s(k.x, 0, EN, 80), y: s(k.y, 0, BOY, 50) }; }) }; }

  /* ---------- Masa ---------- */
  function dunya(par, yer) { var y = yerDuzelt(yer), p = {}; (par || []).forEach(function (k) { p[k] = true; });
    return { t: 0, par: p, uc: y.uc, tak: y.tak, isik: {}, kart: y.kart, olay: [], dugme: [], kenar: false,
      araba: { x: y.araba.x, y: y.araba.y, a: y.araba.a, yaw: 0, l: 0, r: 0, hl: 0, hr: 0, sol: 0, sag: 0, yol: 0, k: null, iz: [[y.araba.x, y.araba.y]] },
      motor: { x: y.motor.x, y: y.motor.y, aci: 0, v: 0, ileri: 0, geri: 0, k: null }, sensor: { x: y.renk.x, y: y.renk.y }, kum: { l: 0, r: 0 },
      kayit: { isik: [], ses: [], haber: [], dugme: 0, gor: [], yaz: [], don: [], git: [], donus: [] }, gl: {} }; }
  function goz(W) { var A = W.araba; return W.tak && W.par.araba ? { x: A.x + Math.cos(A.a * RAD) * UC, y: A.y + Math.sin(A.a * RAD) * UC } : W.sensor; }
  function renk(W) { if (!W.par.renk) return 'NOCOLOR'; var g = goz(W); for (var i = W.kart.length - 1; i >= 0; i--) { var k = W.kart[i]; if (Math.abs(k.x - g.x) <= KART / 2 && Math.abs(k.y - g.y) <= KART / 2) return k.r; } return 'NOCOLOR'; }
  function arabaSur(W, k) { var A = W.araba; if (A.k) A.k.bitti = true; A.k = k; if (k && k.m === 'don') { k.b = A.yaw; W.kayit.donus.push(k.h * k.y); } if (k && k.m === 'derece') W.kayit.git.push(k.kal * Math.sign(k.l)); if (!k) A.l = A.r = 0; return k; }
  function motorSur(W, k) { var M = W.motor; if (M.k) M.k.bitti = true; M.k = k; if (!k) M.v = 0; else if (k.m === 'sure' || k.m === 'derece') W.kayit.don.push(k.m === 'derece' ? k.kal * Math.sign(k.v) : k.v); return k; }
  function adim(W) { var A = W.araba, k = A.k, hl = 0, hr = 0, iv = 420 * DT; W.t += DT;
    if (k && !k.bitti) { if (k.m === 'tank') { hl = k.l; hr = k.r; } else if (k.m === 'sure') { k.kal -= DT; hl = k.l; hr = k.r; if (k.kal <= 0) k.bitti = true; }
      else if (k.m === 'derece') { hl = k.l; hr = k.r; var mx = Math.max(Math.abs(hl), Math.abs(hr), 1), sn = Math.min(1, Math.max(12, k.kal / 360 * TUR_CM * 9) / mx); hl *= sn; hr *= sn; if (k.kal <= 0) k.bitti = true; }
      else if (k.m === 'don') { var kalan = k.h - Math.abs(A.yaw - k.b), v = Math.min(k.v, Math.max(6, kalan * 1.1)); hl = k.y * v; hr = -k.y * v; if (kalan <= 0.3) k.bitti = true; }
      if (k.bitti) { hl = hr = 0; A.k = null; } }
    A.l += kis(hl - A.l, -iv, iv); A.r += kis(hr - A.r, -iv, iv); if (k && k.bitti && k.m !== 'tank') A.l = A.r = 0;
    if (A.l || A.r) { var cm = CARK / 360 * TUR_CM / 100, vl = A.l * cm, vr = A.r * cm, ileri = (vl + vr) / 2 * DT, don = (vl - vr) / IZ / RAD * DT; A.a = norm(A.a + don); A.yaw += don; var x = A.x + Math.cos(A.a * RAD) * ileri, y = A.y + Math.sin(A.a * RAD) * ileri; A.x = kis(x, 9, EN - 9); A.y = kis(y, 9, BOY - 9);
      if (A.x !== x || A.y !== y) { if (!W.kenar) W.olay.push({ tip: 'kenar' }); W.kenar = true; } else W.kenar = false;
      A.yol += Math.abs(ileri); A.sol += A.l / 100 * CARK * DT; A.sag += A.r / 100 * CARK * DT; if (k && k.m === 'derece') k.kal -= Math.max(Math.abs(A.l), Math.abs(A.r)) / 100 * CARK * DT;
      var s = A.iz[A.iz.length - 1]; if (Math.hypot(s[0] - A.x, s[1] - A.y) > 1) { A.iz.push([A.x, A.y]); if (A.iz.length > 1500) A.iz.splice(1, 1); } }
    var M = W.motor, m = M.k, d = 0; if (m && !m.bitti) { d = m.v / 100 * HIZ * DT; if (m.m === 'sure') { m.kal -= DT; if (m.kal <= 0) { d = 0; m.bitti = true; } } else if (m.m === 'derece') { if (m.kal <= Math.abs(d)) { d = Math.sign(d) * m.kal; m.bitti = true; } m.kal -= Math.abs(d); } if (m.bitti) M.k = null; }
    M.aci += d; M.v = d / DT; if (d > 0) M.ileri += d; else M.geri -= d; if (!d && M.ileri > 0) W.kayit.durdu = (W.kayit.durdu || 0) + DT;
    var g = renk(W), l = W.kayit.gor; if (l[l.length - 1] !== g) l.push(g); }

  /* ---------- Programlar ---------- */
  var KOMUT = { araba: 'movement_move_for_degrees movement_move_for_time movement_turn_for_degrees movement_move_tank movement_stop light_color beep', motor: 'motor_run motor_run_for_degrees motor_run_for_time motor_run_to_absolute_position motor_stop light_color beep', renk: 'light_color beep', kumanda: 'light_color beep', random: 'randint' };
  /* programlar: [{hat: {t: 'basla' | 'renk' | 'kol' | 'dugme' | 'haber', ...}, g: [deyimler]}] ; cikti(metin) */
  function kosucu(W, pr, cikti) {
    var gl = W.gl = Object.create(null), ipler = [], once = {}, son = {}, kir = {}, dur = false;
    function sayi(v, ne) { if (typeof v === 'boolean') v = +v; if (typeof v !== 'number' || !isFinite(v)) at((ne || 'Bu değer') + ' sayı olmalı.'); return v; }
    function metin(v) { return typeof v === 'number' ? String(Math.round(v * 100) / 100).replace('.', ',') : v === true ? 'doğru' : v === false ? 'yanlış' : String(v); }
    function deger(e) { if (e === null || typeof e !== 'object') return e; var a, b;
      switch (e.o) { case 'ad': return e.ad in gl ? gl[e.ad] : 0; case 'sabit': return e.ad; case 'and': return deger(e.a) && deger(e.b); case 'or': return deger(e.a) || deger(e.b); case 'not': return !deger(e.a);
        case 'oku': if (e.c === 'renk') return 'LEGO_COLOR_' + renk(W); if (e.c === 'motor') return Math.round(W.motor.aci); return e.yol === 'sensor.leftPercent' ? W.kum.l : W.kum.r;
        case 'komut': a = Math.round(sayi(deger(e.arg[0]))); b = Math.round(sayi(deger(e.arg[1]))); if (b < a) { var c = a; a = b; b = c; } return a + Math.floor(Math.random() * (b - a + 1)); }
      a = deger(e.a); b = deger(e.b); if (e.o === '==') return a === b; a = sayi(a); b = sayi(b);
      switch (e.o) { case '+': return a + b; case '-': return a - b; case '*': return a * b; case '<': return a < b; case '>': return a > b; case '/': if (!b) at('Sıfıra bölünmez.'); return a / b; } return 0; }
    function* komut(e) { var v = {}, k = null, i, a = e.arg.map(deger); for (i in e.kw) v[i] = deger(e.kw[i]); if (!KOMUT[e.c] || KOMUT[e.c].split(' ').indexOf(e.ad) < 0) at('Bu komut tanınmıyor.');
      var h = 'speed' in v ? kis(sayi(v.speed, 'Hız'), -100, 100) : 50, y = /BACKWARD|LEFT|COUNTER/.test(v.direction) ? -1 : 1, n = e.ad === 'light_color' || !a.length ? 0 : sayi(a[0]);
      if (e.ad === 'light_color') { var r = String(a[0]).replace('LEGO_COLOR_', ''); var ay = (W.isik[e.c] || 'NOCOLOR') === r; W.isik[e.c] = r === 'NOCOLOR' ? '' : r; if (!ay) W.kayit.isik.push({ c: e.c, r: r, t: W.t }); return; }
      if (e.ad === 'beep') { W.kayit.ses.push({ c: e.c, f: v.frequency || 440, t: W.t, gor: renk(W) }); W.olay.push({ tip: 'ses', f: v.frequency || 440, c: e.c }); return; }
      if (e.c === 'araba') { if (e.ad === 'movement_stop') { arabaSur(W, null); return; } if (e.ad === 'movement_move_tank') { arabaSur(W, { m: 'tank', l: kis(n, -100, 100), r: kis(sayi(a[1]), -100, 100) }); return; }
        if (!h) at('Hız 0 iken araba kıpırdamaz.'); if (n < 0) { n = -n; y = -y; } if (e.ad === 'movement_turn_for_degrees') { if (h < 0) y = -y; k = { m: 'don', y: y, h: n, v: Math.max(10, Math.abs(h)) }; } else k = { m: e.ad === 'movement_move_for_time' ? 'sure' : 'derece', l: y * h, r: y * h, kal: e.ad === 'movement_move_for_time' ? n / 1000 : n }; arabaSur(W, k); }
      else { if (e.ad === 'motor_stop') { motorSur(W, null); return; } if (e.ad === 'motor_run') { motorSur(W, { m: 'sur', v: y * h }); return; } if (!h) at('Hız 0 iken motor dönmez.');
        if (e.ad === 'motor_run_to_absolute_position') { n = norm(n - W.motor.aci); if (Math.abs(n) < 0.5) return; k = { m: 'derece', v: Math.sign(n) * Math.abs(h), kal: Math.abs(n) }; }
        else { if (n < 0) { n = -n; y = -y; } k = e.ad === 'motor_run_for_time' ? { m: 'sure', v: y * h, kal: n / 1000 } : { m: 'derece', v: y * h, kal: n }; } motorSur(W, k); }
      while (!k.bitti) yield; }
    function* govde(l, ip) { for (var i = 0; i < l.length; i++) { var s = l[i], r, n, t; if (s.bid) ip.yer = s.bid;
        switch (s.t) { case 'son': return son; case 'kir': return kir; case 'ata': gl[s.ad] = deger(s.d); break; case 'yaz': t = s.a.map(function (a) { return metin(deger(a)); }).join(' ').slice(0, 200); W.kayit.yaz.push(t); cikti(t); break;
          case 'uyu': t = W.t + sayi(deger(s.sn), 'Bekleme süresi'); while (W.t < t - 1e-9) yield; break; case 'komut': yield* komut(s.d); break;
          case 'haber': W.kayit.haber.push(s.ad); haberVer(s.ad); yield; break;
          case 'eger': r = yield* govde(deger(s.k) ? s.g : s.d || [], ip); if (r) return r; break;
          case 'surece': while (deger(s.k)) { r = yield* govde(s.g, ip); if (r === kir) break; if (r) return r; yield; if (s.bid) ip.yer = s.bid; } break;
          case 'icin': n = Math.floor(sayi(deger(s.b))); for (t = 0; t < n; t++) { gl[s.ad] = t; r = yield* govde(s.g, ip); if (r === kir) break; if (r) return r; yield; } break; } } }
    function basla(i) { ipler = ipler.filter(function (p) { return p.i !== i; }); var ip = { i: i, yer: '' }; ip.gen = govde(pr[i].g, ip); ipler.push(ip); }
    function haberVer(ad) { pr.forEach(function (p, i) { if (p.hat.t === 'haber' && p.hat.ad === ad) basla(i); }); }
    function tetik(h, i) { var v = false; if (h.t === 'renk') v = renk(W) === h.r; else if (h.t === 'kol') { var k = h.k === 'l' ? W.kum.l : W.kum.r; v = h.y === 'ileri' ? k > 30 : h.y === 'geri' ? k < -30 : k === 0; if (h.y === 'birak' && !(i in once)) once[i] = true; } else return false; var o = once[i]; once[i] = v; return v && !o; }
    pr.forEach(function (p, i) { if (p.hat.t === 'basla') basla(i); });
    var K = { W: W, olayli: pr.some(function (p) { return p.hat.t !== 'basla'; }), bitti: false, gl: gl, sayac: ipler.length,
      yerler: function () { return ipler.map(function (p) { return p.yer; }).filter(Boolean); }, ip: function () { return ipler.length; },
      adim: function () { if (K.bitti) return; var d = W.dugme.splice(0); pr.forEach(function (p, i) { if (tetik(p.hat, i) || (p.hat.t === 'dugme' && d.indexOf(p.hat.c) >= 0)) { basla(i); K.sayac++; } }); W.kayit.dugme += d.length;
        ipler.slice().forEach(function (p) { if (ipler.indexOf(p) < 0) return; var r; try { r = p.gen.next(); } catch (e) { K.dur(); if (!(e instanceof Hata)) throw e; e.bid = p.yer; throw e; } if (r.done) { ipler = ipler.filter(function (x) { return x !== p; }); if (r.value === son) dur = true; } });
        if (dur) K.dur(); else if (!ipler.length && !K.olayli && !W.araba.k && !W.motor.k) K.bitti = true; adim(W); },
      dur: function () { ipler = []; K.bitti = true; arabaSur(W, null); motorSur(W, null); W.dugme = []; } };
    return K; }

  /* Gerçek sete taşıma: başa bağlantı satırları, sona ayırma */
  var CIHAZ = { araba: 'DoubleMotor', motor: 'SingleMotor', renk: 'ColorSensor', kumanda: 'Controller' };
  function tasi(m) { var g = Object.keys(CIHAZ).filter(function (c) { return new RegExp('(^|[^.\\w])' + c + '\\.').test(m); });
    return 'import legoeducation as le\n' + (/random\./.test(m) ? 'import random\n' : '') + 'import time\n\n# Kendi bağlantı kartının rengini ve üstündeki numarayı yaz\nkart_renk = le.LEGO_COLOR_AZURE\nkart_no = "0000"\n\n' + g.map(function (c) { return c + ' = le.' + CIHAZ[c] + '()\n' + c + '.connect(card_color=kart_renk, card_serial=kart_no)\n'; }).join('') + '\n' + m.replace(/\s*$/, '\n') + '\n' + g.map(function (c) { return c + '.disconnect()\n'; }).join(''); }
  var A = { EN: EN, BOY: BOY, DT: DT, KART: KART, UC: UC, RENK: RENK, Hata: Hata, kis: kis, norm: norm, dunya: dunya, yerDuzelt: yerDuzelt, adim: adim, goz: goz, renk: renk, arabaSur: arabaSur, motorSur: motorSur, kosucu: kosucu, tasi: tasi };
  if (typeof module !== 'undefined') module.exports = A;
  return A;
})();
