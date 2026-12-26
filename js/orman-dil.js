/* Ders Atölyesi · Yağmur Ormanı kod dili (js/orman.js, js/orman-motor.js, docs/MIMARI.md 6.59)
   Python'un küçük bir alt kümesi. Bloklar da metin de aynı ağaca (AST) çevrilir: coz() metinden okur, yaz() ağaçtan metin üretir, kos() ağacı adım adım yürütür.
   eval / Function YOKTUR; bilinmeyen her şey satır numaralı Türkçe hata verir. Komut adları LEGO Education Python kitaplığıyla aynıdır, böylece kod gerçek sete taşınabilir (tasi). */
var daOrmanDil = (function () {
  'use strict';
  var M = typeof daOrman !== 'undefined' ? daOrman : require('./orman-motor.js');
  function Hata(m, s) { this.message = m; this.satir = s; }
  function at(m, s) { throw new Hata(m, s); }
  var CIHAZ = { taban: 'DoubleMotor', agac: 'DoubleMotor', kol: 'SingleMotor', renk: 'ColorSensor', kumanda: 'Controller', kamera: '' };
  var RENKLER = ['NOCOLOR', 'RED', 'YELLOW', 'BLUE', 'TEAL', 'GREEN', 'PURPLE', 'WHITE', 'MAGENTA', 'ORANGE', 'AZURE'];
  var SABIT = { MOTOR_LEFT: 1, MOTOR_RIGHT: 2, MOTOR_BOTH: 3, MOTOR_MOVE_DIRECTION_CLOCKWISE: 1, MOTOR_MOVE_DIRECTION_COUNTERCLOCKWISE: -1, MOVEMENT_DIRECTION_FORWARD: 1, MOVEMENT_DIRECTION_BACKWARD: -1, MOVEMENT_DIRECTION_LEFT: -2, MOVEMENT_DIRECTION_RIGHT: 2, MOVEMENT_MOVE_DIRECTION_FORWARD: 1, MOVEMENT_MOVE_DIRECTION_BACKWARD: -1, MOVEMENT_TURN_DIRECTION_LEFT: -1, MOVEMENT_TURN_DIRECTION_RIGHT: 1 };
  RENKLER.forEach(function (r) { SABIT['LEGO_COLOR_' + r] = 'renk:' + r; });
  /* komut: [sıradaki adsız değerler], izinli adlı değerler */
  var MOT = { motor_run: [[], 'direction motor speed'], motor_run_for_time: [['time_ms'], 'direction motor speed'], motor_run_for_degrees: [['degrees'], 'direction motor speed'], motor_run_to_relative_position: [['position'], 'motor speed'], motor_set_speed: [['speed'], 'motor'], motor_stop: [[], 'motor'] };
  var ORT = { light_color: [['color'], 'pattern intensity'], beep: [[], 'pattern frequency'], connect: [[], 'card_color card_serial'], disconnect: [[], ''] };
  var KOMUT = {
    taban: Object.assign({ movement_move: [[], 'direction speed'], movement_move_for_time: [['time_ms'], 'direction speed'], movement_move_for_degrees: [['degrees'], 'direction speed'], movement_move_tank: [['speed_left', 'speed_right'], ''], movement_turn_for_degrees: [['degrees'], 'direction speed'], movement_set_speed: [['speed'], ''], movement_stop: [[], ''], imu_reset_yaw_axis: [['yaw'], ''] }, ORT),
    kol: Object.assign({}, MOT, ORT), agac: Object.assign({}, MOT, ORT), renk: ORT, kumanda: ORT, kamera: {} };
  delete KOMUT.agac.motor_run_to_relative_position; KOMUT.agac = Object.assign({}, KOMUT.agac); delete KOMUT.agac.motor_run_to_relative_position;
  var OKU = { taban: ['imu_device.yaw'], kol: ['motor.position'], agac: [], renk: ['sensor.color'], kumanda: ['sensor.leftPercent', 'sensor.rightPercent'], kamera: ['tahmin'] };

  [CIHAZ, SABIT, KOMUT, OKU].concat(Object.keys(KOMUT).map(function (k) { return KOMUT[k]; })).forEach(function (o) { if (Object.getPrototypeOf(o)) Object.setPrototypeOf(o, null); });

  /* ---------- Okuma ---------- */
  var KEL = /\s*(?:(\d+\.\d*|\.\d+|\d+)|([A-Za-z_çğıöşüÇĞİÖŞÜ][\wçğıöşüÇĞİÖŞÜ]*)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|(\*\*|\/\/|==|!=|<=|>=|\+=|-=|\*=|\/=|[-+*\/%<>=()\[\],.:])|(#.*)|(\S))/g;
  function parcala(satir, no) { var l = [], m; KEL.lastIndex = 0; while ((m = KEL.exec(satir))) { if (m[5]) break; if (m[6]) at('“' + m[6] + '” burada kullanılamaz.' + (/[“”‘’]/.test(m[6]) ? ' Düz tırnak kullan: "' : ''), no); l.push(m[1] ? { t: 's', v: +m[1] } : m[2] ? { t: 'a', v: m[2] } : m[3] ? { t: 'y', v: m[3].slice(1, -1).replace(/\\(.)/g, '$1') } : { t: 'i', v: m[4] }); if (KEL.lastIndex >= satir.length) break; } return l; }
  function coz(metin) {
    var L = [], derin = 0, birik = null; String(metin).replace(/\t/g, '    ').split(/\r?\n/).slice(0, 400).forEach(function (s, i) {
      var p = parcala(s, i + 1); if (!p.length) return; if (birik) { birik.p = birik.p.concat(p); } else L.push(birik = { no: i + 1, g: s.match(/^ */)[0].length, p: p });
      derin += p.reduce(function (n, x) { return n + (x.t !== 'i' ? 0 : x.v === '(' || x.v === '[' ? 1 : x.v === ')' || x.v === ']' ? -1 : 0); }, 0); if (derin <= 0) { if (derin < 0) at('Fazladan kapatma ayracı var.', i + 1); birik = null; } });
    if (birik) at('Açılan ayraç kapanmamış.', birik.no);
    var n = 0, P, k, no;
    function bak(v) { var x = P[k]; return !!x && x.v === v && x.t !== 'y'; } function al(v, ne) { if (!bak(v)) at((ne || '“' + v + '” bekleniyordu') + (P[k] ? ', “' + P[k].v + '” yazıyor.' : '.'), no); k++; }
    function ad() { var x = P[k]; if (!x || x.t !== 'a') at('Burada bir ad olmalı.', no); k++; return x.v; }
    function ifade() { var a = ve(); while (bak('or')) { k++; a = { o: 'or', a: a, b: ve() }; } return a; }
    function ve() { var a = degil(); while (bak('and')) { k++; a = { o: 'and', a: a, b: degil() }; } return a; }
    function degil() { if (bak('not')) { k++; return { o: 'not', a: degil() }; } return kars(); }
    function kars() { var a = top(), x = P[k]; if (x && x.t === 'i' && /^(==|!=|<|>|<=|>=)$/.test(x.v)) { k++; return { o: x.v, a: a, b: top() }; } if (bak('=')) at('Karşılaştırmada iki eşittir kullanılır: ==', no); return a; }
    function top() { var a = carp(); while (P[k] && P[k].t === 'i' && (P[k].v === '+' || P[k].v === '-')) { var o = P[k++].v; a = { o: o, a: a, b: carp() }; } return a; }
    function carp() { var a = tek(); while (P[k] && P[k].t === 'i' && /^(\*|\/|\/\/|%)$/.test(P[k].v)) { var o = P[k++].v; a = { o: o, a: a, b: tek() }; } return a; }
    function tek() { if (bak('-')) { k++; var t = tek(); return typeof t === 'number' ? -t : { o: 'eksi', a: t }; } if (bak('+')) { k++; return tek(); } return kok(); }
    function kok() { var x = P[k]; if (!x) at('Satır yarım kalmış.', no); if (x.t === 's' || x.t === 'y') { k++; return x.v; } if (bak('(')) { k++; var e = ifade(); al(')'); return e; }
      if (x.t !== 'a') at('“' + x.v + '” burada olmaz.', no); k++; if (x.v === 'True') return true; if (x.v === 'False') return false; if (x.v === 'None') return 0;
      if (x.v === 'le') { al('.'); var s = ad(); if (bak('(')) { k++; al(')'); return { o: 'kur', ad: s }; } if (!(s in SABIT) && !/^(LIGHT|SOUND)_PATTERN_/.test(s)) at('le.' + s + ' tanınmıyor.', no); return { o: 'sabit', ad: s }; }
      if (bak('(')) return { o: 'cagir', ad: x.v, arg: degerler().arg, no: no };
      if (bak('.')) { var yol = []; while (bak('.')) { k++; yol.push(ad()); } if (bak('(')) { if (yol.length > 1) at('Bu komut yazımı tanınmıyor.', no); var d = degerler(); return { o: 'komut', c: x.v, ad: yol[0], arg: d.arg, kw: d.kw, no: no }; } return { o: 'oku', c: x.v, yol: yol.join('.'), no: no }; }
      return { o: 'ad', ad: x.v, no: no }; }
    function degerler() { var arg = [], kw = {}; al('('); while (!bak(')')) { if (P[k] && P[k].t === 'a' && P[k + 1] && P[k + 1].v === '=' ) { var a = ad(); k++; kw[a] = ifade(); } else { if (Object.keys(kw).length) at('Adsız değerler önce yazılır.', no); arg.push(ifade()); } if (!bak(')')) al(','); } k++; return { arg: arg, kw: kw }; }
    function blok(g) { al(':', 'Satırın sonunda iki nokta (:) olmalı'); if (k < P.length) at('İki noktadan sonrası alt satıra yazılır.', no); if (!L[n] || L[n].g <= g) at('Bu satırın altı içeriden başlamalı (4 boşluk).', no); return govde(L[n].g); }
    function govde(g) { var c = []; while (n < L.length && L[n].g === g) { var s = satir(g); if (s) c.push(s); } if (n < L.length && L[n].g > g) at('Bu satır fazla içeride başlıyor.', L[n].no); return c; }
    function bitti() { if (k < P.length) at('“' + P[k].v + '” burada beklenmiyordu.', no); }
    function satir(g) { var S = L[n++], x, d; P = S.p; k = 0; no = S.no; x = P[0]; var ben = no;
      function ver(o) { o.no = ben; return o; }
      if (x.t === 'a') switch (x.v) {
        case 'import': case 'from': return null; case 'pass': k++; bitti(); return ver({ t: 'gec' }); case 'break': k++; bitti(); return ver({ t: 'kir' }); case 'continue': k++; bitti(); return ver({ t: 'devam' });
        case 'return': k++; d = k < P.length ? ifade() : 0; bitti(); return ver({ t: 'don', d: d });
        case 'while': k++; d = ifade(); return ver({ t: 'surece', k: d, g: blok(g) });
        case 'if': k++; d = ifade(); return ver({ t: 'eger', k: d, g: blok(g), d: degilse(g) });
        case 'elif': case 'else': at('“' + x.v + '” için üstte aynı hizada bir if olmalı.', no); break;
        case 'for': k++; d = ad(); al('in'); al('range', 'for yalnız range ile kullanılır'); var a = degerler().arg; if (!a.length || a.length > 3) at('range içine 1, 2 ya da 3 sayı yazılır.', no); return ver({ t: 'icin', ad: d, a: a.length > 1 ? a[0] : 0, b: a.length > 1 ? a[1] : a[0], s: a.length > 2 ? a[2] : 1, g: blok(g) });
        case 'def': k++; d = ad(); al('('); var p = []; while (!bak(')')) { p.push(ad()); if (!bak(')')) al(','); } k++; return ver({ t: 'tanim', ad: d, p: p, g: blok(g) }); }
      if (x.t === 'a' && x.v === 'time' && P[1] && P[1].v === '.') { k = 2; if (ad() !== 'sleep') at('time içinden yalnız sleep kullanılır.', no); d = degerler().arg; bitti(); if (d.length !== 1) at('time.sleep içine saniye yazılır.', no); return ver({ t: 'uyu', sn: d[0] }); }
      if (x.t === 'a' && P[1] && P[1].t === 'i' && /^([-+*\/]?=)$/.test(P[1].v)) { var op = P[1].v; k = 2; if (CIHAZ[x.v] !== undefined && !(P[2] && P[2].v === 'le')) at('“' + x.v + '” bir cihazın adı, değişken yapılamaz.', no); d = ifade(); bitti(); if (d && d.o === 'kur') { if (CIHAZ[x.v] !== d.ad) at('Sanal takımda cihaz adları: taban ve agac (DoubleMotor), kol (SingleMotor), renk (ColorSensor), kumanda (Controller).', no); return null; }
        return ver({ t: 'ata', ad: x.v, d: op === '=' ? d : { o: op[0], a: { o: 'ad', ad: x.v, no: no }, b: d } }); }
      d = ifade(); bitti(); if (d && d.o === 'cagir' && d.ad === 'print') return ver({ t: 'yaz', a: d.arg }); if (d && d.o === 'cagir' && d.ad === 'exit') return ver({ t: 'son' });
      if (d && d.o === 'komut') { denetle(d, no); return ver({ t: 'komut', d: d }); } if (d && d.o === 'cagir') return ver({ t: 'komut', d: d }); at('Bu satır bir iş yapmıyor.', no); }
    function degilse(g) { var S = L[n]; if (!S || S.g !== g || S.p[0].t !== 'a') return []; if (S.p[0].v === 'elif') { S.p[0] = { t: 'a', v: 'if' }; return [satir(g)]; } if (S.p[0].v === 'else') { n++; P = S.p; k = 1; no = S.no; return blok(g); } return []; }
    if (L.length && L[0].g) at('İlk satır en soldan başlamalı.', L[0].no); return govde(0); }
  function denetle(d, no) { var c = KOMUT[d.c]; if (!c) at('“' + d.c + '” diye bir cihaz yok. Cihazlar: taban, kol, renk, agac, kumanda.', no); var t = c[d.ad]; if (!t) at(d.c + '.' + d.ad + ' komutu sanal takımda yok.', no);
    if (d.arg.length > t[0].length) at(d.ad + ' için fazla değer yazılmış.', no); for (var a in d.kw) if (t[0].concat(t[1].split(' '), 'blocking').indexOf(a) < 0) at(d.ad + ' için “' + a + '” kullanılmaz.', no); t[0].forEach(function (x, i) { if (d.arg.length <= i && !(x in d.kw) && x !== 'yaw') at(d.ad + ' için “' + x + '” değeri eksik.', no); }); }

  /* ---------- Ağaçtan metin ---------- */
  var ONC = { or: 1, and: 2, not: 3, '==': 4, '!=': 4, '<': 4, '>': 4, '<=': 4, '>=': 4, '+': 5, '-': 5, '*': 6, '/': 6, '//': 6, '%': 6, eksi: 7 };
  function iy(e, ust) { if (typeof e === 'number') return String(e); if (typeof e === 'string') return '"' + e.replace(/[\\"]/g, '\\$&') + '"'; if (typeof e === 'boolean') return e ? 'True' : 'False'; if (!e) return 'False';
    var o = ONC[e.o], s; switch (e.o) { case 'ad': return e.ad; case 'sabit': return 'le.' + e.ad; case 'oku': return e.c + '.' + e.yol; case 'cagir': return e.ad + '(' + e.arg.map(function (a) { return iy(a); }).join(', ') + ')'; case 'komut': return e.c + '.' + e.ad + '(' + e.arg.map(function (a) { return iy(a); }).concat(Object.keys(e.kw).map(function (k) { return k + '=' + iy(e.kw[k]); })).join(', ') + ')';
      case 'not': s = 'not ' + iy(e.a, o); break; case 'eksi': s = '-' + iy(e.a, o); break; default: s = iy(e.a, o === 4 ? 5 : o) + ' ' + e.o + ' ' + iy(e.b, o === 4 ? 5 : o + 1); } return ust && o < ust ? '(' + s + ')' : s; }
  function yaz(l, g) { g = g || ''; if (!l.length) return g + 'pass\n'; return l.map(function (s) { var i = g + '    '; switch (s.t) {
      case 'gec': return g + 'pass\n'; case 'kir': return g + 'break\n'; case 'devam': return g + 'continue\n'; case 'son': return g + 'exit(0)\n'; case 'don': return g + 'return ' + iy(s.d) + '\n'; case 'uyu': return g + 'time.sleep(' + iy(s.sn) + ')\n'; case 'yaz': return g + 'print(' + s.a.map(function (a) { return iy(a); }).join(', ') + ')\n';
      case 'ata': return g + s.ad + ' = ' + iy(s.d) + '\n'; case 'komut': return g + iy(s.d) + '\n'; case 'surece': return g + 'while ' + iy(s.k) + ':\n' + yaz(s.g, i); case 'tanim': return g + 'def ' + s.ad + '(' + s.p.join(', ') + '):\n' + yaz(s.g, i);
      case 'icin': return g + 'for ' + s.ad + ' in range(' + (s.s !== 1 ? [s.a, s.b, s.s] : s.a ? [s.a, s.b] : [s.b]).map(function (a) { return iy(a); }).join(', ') + '):\n' + yaz(s.g, i);
      case 'eger': return g + 'if ' + iy(s.k) + ':\n' + yaz(s.g, i) + (s.d && s.d.length ? g + 'else:\n' + yaz(s.d, i) : ''); } return ''; }).join(''); }

  /* ---------- Yürütme: üreteç; her yield bir motor adımıdır ---------- */
  function kos(ast, W, T, cikti) { var R = T.robot, hiz = { taban: 50, kol: 50, l: 50, r: 50 }, gl = Object.create(null), fn = Object.create(null), kir = {}, dev = {}, son = {};
    function sayi(v, no, ne) { if (typeof v === 'boolean') v = +v; if (typeof v !== 'number' || !isFinite(v)) at((ne || 'Bu değer') + ' sayı olmalı.', no); return v; }
    function* deger(e, y, no, d) { if (e === null || typeof e !== 'object') return e;
      switch (e.o) { case 'ad': if (e.ad in y) return y[e.ad]; if (e.ad in gl) return gl[e.ad]; at('“' + e.ad + '” henüz tanımlanmadı.', no); break;
        case 'sabit': return e.ad in SABIT ? SABIT[e.ad] : 0; case 'and': return (yield* deger(e.a, y, no, d)) && (yield* deger(e.b, y, no, d)); case 'or': return (yield* deger(e.a, y, no, d)) || (yield* deger(e.b, y, no, d)); case 'not': return !(yield* deger(e.a, y, no, d)); case 'eksi': return -sayi(yield* deger(e.a, y, no, d), no);
        case 'oku': return oku(e, no); case 'komut': at('Komutlar ayrı satıra yazılır.', no); break; case 'cagir': return yield* cagir(e, y, no, d); }
      var a = yield* deger(e.a, y, no, d), b = yield* deger(e.b, y, no, d); if (e.o === '==') return a === b; if (e.o === '!=') return a !== b; if (e.o === '+' && typeof a === 'string' && typeof b === 'string') return (a + b).slice(0, 500);
      a = sayi(a, no); b = sayi(b, no); switch (e.o) { case '+': return a + b; case '-': return a - b; case '*': return a * b; case '<': return a < b; case '>': return a > b; case '<=': return a <= b; case '>=': return a >= b; } if (!b) at('Sıfıra bölünmez.', no); return e.o === '/' ? a / b : e.o === '//' ? Math.floor(a / b) : a - Math.floor(a / b) * b; }
    function oku(e, no) { var l = OKU[e.c]; if (!l) at('“' + e.c + '” diye bir cihaz yok. Cihazlar: taban, kol, renk, agac, kumanda.', no); if (l.indexOf(e.yol) < 0) at(e.c + '.' + e.yol + ' okunamıyor.' + (l.length ? ' Okunabilen: ' + e.c + '.' + l.join(', ') : ''), no);
      switch (e.c) { case 'renk': return 'renk:' + M.renk(T); case 'kamera': return M.kamera(W, T); case 'taban': return Math.round(M.norm(R.yaw - (R.yaw0 || 0)) * 10) / 10; case 'kol': return Math.round(T.kol.aci); default: return e.yol === 'sensor.leftPercent' ? T.kum.l : T.kum.r; } }
    function* cagir(e, y, no, d) { var a = []; for (var i = 0; i < e.arg.length; i++) a.push(yield* deger(e.arg[i], y, no, d));
      if (e.ad === 'abs') return Math.abs(sayi(a[0], no)); if (e.ad === 'round') return Math.round(sayi(a[0], no)); if (e.ad === 'int') return Math.trunc(sayi(a[0], no)); if (e.ad === 'str') return metin(a[0]); if (e.ad === 'min' || e.ad === 'max') return Math[e.ad].apply(null, a.map(function (x) { return sayi(x, no); }));
      var f = fn[e.ad]; if (!f) at('“' + e.ad + '” diye bir fonksiyon yok.', no); if (d > 30) at('Fonksiyon kendini çok fazla çağırıyor.', no); if (a.length !== f.p.length) at(e.ad + ' için ' + f.p.length + ' değer yazılmalı.', no); var yer = Object.create(null); f.p.forEach(function (p, n) { yer[p] = a[n]; }); yield; var r = yield* govde(f.g, yer, d + 1); return r && r.don !== undefined ? r.don : r === son ? son : 0; }
    function* komut(e, y, no, d) { var c = KOMUT[e.c] && KOMUT[e.c][e.ad], v = {}, i; if (!c) denetle(e, no); for (i = 0; i < e.arg.length; i++) v[c[0][i]] = yield* deger(e.arg[i], y, no, d); for (i in e.kw) v[i] = yield* deger(e.kw[i], y, no, d);
      var yon = v.direction === undefined ? 1 : v.direction, bek = v.blocking !== false, k = [], h; ['degrees', 'time_ms', 'speed', 'position', 'speed_left', 'speed_right'].forEach(function (a) { if (a in v) v[a] = sayi(v[a], no, a); }); if ('speed' in v) v.speed = M.kis(v.speed, -100, 100);
      if (e.ad === 'light_color') { T.isik = String(v.color).replace('renk:', ''); return; } if (e.ad === 'beep') { cikti('(bip)', 'ses'); return; } if (e.ad === 'connect' || e.ad === 'disconnect') return;
      if (e.c === 'taban') { h = 'speed' in v ? v.speed : hiz.taban; if (e.ad === 'imu_reset_yaw_axis') { R.yaw0 = R.yaw - (v.yaw || 0); return; } if (e.ad === 'movement_set_speed') { hiz.taban = h; return; } if (e.ad === 'movement_stop') { M.taban(W, T, null); return; }
        if (e.ad === 'movement_move_tank') { M.taban(W, T, { m: 'tank', l: M.kis(v.speed_left, -100, 100), r: M.kis(v.speed_right, -100, 100) }); return; }
        if (e.ad === 'movement_turn_for_degrees') { v.degrees *= h < 0 ? -1 : 1; k = [M.taban(W, T, { m: 'don', y: (yon < 0 ? -1 : 1) * (v.degrees < 0 ? -1 : 1), h: Math.abs(v.degrees), v: Math.max(10, Math.abs(h)) })]; }
        else { var l = Math.abs(yon) === 2 ? yon / 2 * h : yon * h, r = Math.abs(yon) === 2 ? -yon / 2 * h : yon * h; if (e.ad === 'movement_move') { M.taban(W, T, { m: 'tank', l: l, r: r }); return; } if (!h) at('Hız 0 iken taban ilerlemez.', no); if (e.ad === 'movement_move_for_time') k = [M.taban(W, T, { m: 'sure', l: l, r: r, kal: v.time_ms / 1000 })]; else { if (v.degrees < 0) { l = -l; r = -r; } k = [M.taban(W, T, { m: 'derece', l: l, r: r, kal: Math.abs(v.degrees) })]; } } }
      else { var yan = e.c === 'kol' ? ['kol'] : v.motor === 1 ? ['l'] : v.motor === 2 ? ['r'] : ['l', 'r'];
        yan.forEach(function (s) { var kur = function (x) { return s === 'kol' ? M.kolSur(T, x) : M.agacSur(T, s, x); }, h = 'speed' in v ? v.speed : hiz[s]; if (e.ad === 'motor_set_speed') { hiz[s] = h; var o = s === 'kol' ? T.kol.k : T.agac[s]; if (o && o.m === 'sur') o.v = h; return; } if (e.ad === 'motor_stop') { kur(null); return; } if (e.ad === 'motor_run') { kur({ m: 'sur', v: yon * h }); return; } if (!h) at('Hız 0 iken motor dönmez.', no);
          if (e.ad === 'motor_run_for_time') k.push(kur({ m: 'sure', v: yon * h, kal: v.time_ms / 1000 })); else if (e.ad === 'motor_run_for_degrees') k.push(kur({ m: 'derece', v: yon * h * (v.degrees < 0 ? -1 : 1), kal: Math.abs(v.degrees) })); else k.push(kur({ m: 'konum', h: M.kis(v.position, -130, 130), v: h })); }); }
      yield; if (bek) while (k.some(function (x) { return !x.bitti && (e.c === 'taban' ? R.k === x : e.c === 'kol' ? T.kol.k === x : T.agac.l === x || T.agac.r === x); })) yield; }
    function metin(v) { return typeof v === 'number' ? String(Math.round(v * 100) / 100) : v === true ? 'True' : v === false ? 'False' : String(v).replace('renk:', 'LEGO_COLOR_'); }
    function* govde(l, y, d) { for (var i = 0; i < l.length; i++) { var s = l[i], r, v, b, a; if (s.bid || s.no) kos.yer = s;
        switch (s.t) { case 'son': return son; case 'kir': return kir; case 'devam': return dev; case 'don': return { don: yield* deger(s.d, y, s.no, d) }; case 'tanim': fn[s.ad] = s; break;
          case 'ata': v = yield* deger(s.d, y, s.no, d); y[s.ad] = v; break; case 'yaz': a = []; for (b = 0; b < s.a.length; b++) a.push(metin(yield* deger(s.a[b], y, s.no, d))); cikti(a.join(' '), ''); break;
          case 'uyu': b = W.t + sayi(yield* deger(s.sn, y, s.no, d), s.no, 'Bekleme süresi'); while (W.t < b - 1e-9) yield; break;
          case 'komut': if (s.d.o === 'cagir') { r = yield* cagir(s.d, y, s.no, d); if (r === son) return son; } else yield* komut(s.d, y, s.no, d); break;
          case 'eger': r = yield* govde((yield* deger(s.k, y, s.no, d)) ? s.g : s.d || [], y, d); if (r) return r; break;
          case 'surece': while (yield* deger(s.k, y, s.no, d)) { r = yield* govde(s.g, y, d); if (r === kir) break; if (r && r !== dev) return r; yield; } break;
          case 'icin': a = sayi(yield* deger(s.a, y, s.no, d), s.no); b = sayi(yield* deger(s.b, y, s.no, d), s.no); v = sayi(yield* deger(s.s, y, s.no, d), s.no); if (!v) at('range adımı 0 olamaz.', s.no); for (; v > 0 ? a < b : a > b; a += v) { y[s.ad] = a; r = yield* govde(s.g, y, d); if (r === kir) break; if (r && r !== dev) return r; yield; } break; } } }
    return govde(ast, gl, 0); }

  /* Gerçek sete taşıma: başa bağlantı satırları, sona ayırma */
  function tasi(metin) { var g = []; Object.keys(CIHAZ).forEach(function (c) { if (CIHAZ[c] && new RegExp('\\b' + c + '\\.').test(metin)) g.push(c); });
    return 'import legoeducation as le\nimport time\n\n# Kendi bağlantı kartının rengini ve üstündeki numarayı yaz\nkart_renk = le.LEGO_COLOR_AZURE\nkart_no = "0000"\n\n' + g.map(function (c) { return c + ' = le.' + CIHAZ[c] + '()\n' + c + '.connect(card_color=kart_renk, card_serial=kart_no)\n'; }).join('') + (g.length > 1 ? '# İki cihaz ayrı karttaysa ikincisinin satırına kendi kartını yaz\n' : '') + (/\bkamera\./.test(metin) ? '# DİKKAT: kamera.tahmin yalnız sanal sahada vardır, bu satırları değiştir\n' : '') + '\n' + metin.replace(/\s*$/, '\n') + '\n' + g.map(function (c) { return c + '.disconnect()\n'; }).join(''); }
  var A = { coz: coz, yaz: yaz, kos: kos, tasi: tasi, Hata: Hata, RENKLER: RENKLER, KOMUT: KOMUT, OKU: OKU };
  if (typeof module !== 'undefined') module.exports = A;
  return A;
})();
