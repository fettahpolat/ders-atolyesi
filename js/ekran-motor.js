/* Ders Atölyesi · Ekran etkinliği motoru: ekranı olmayan hesap (MIMARI 6.61). js/ekran.js kullanır; Node'da da çalışır (scripts/ekran.js).
   Yön komutu: r l u d (sağ sol yukarı aşağı) · F R L (ileri, sağa dön, sola dön) · E "önünde engel varsa sağa dön, değilse ileri git"
   * bulunduğu kareyi işaretle · 3r üç kez sağa · 2(ru) grubu iki kez · !r engele kadar sağa · ~Kr K karesine kadar sağa · $A işlevi çağır.
   Harita satırları: S başlangıç, G hedef, . boş, * boyanacak kare, O hem başlangıç hem boyanacak; du içindeki her işaret engeldir, öbür harfler üstünden geçilen resimdir. */
var EkranMotor = (function () {
  var YON = { r: [0, 1], l: [0, -1], u: [-1, 0], d: [1, 0] }, SAG = { u: 'r', r: 'd', d: 'l', l: 'u' }, SOL = { u: 'l', l: 'd', d: 'r', r: 'u' };
  function parcala(kod) { // '3(ru)r!d$A' -> komut ağacı
    var i = 0;
    function dizi(son) {
      var o = [], n, k;
      while (i < kod.length && kod[i] !== son) {
        n = ''; while (/\d/.test(kod[i])) n += kod[i++];
        k = kod[i++];
        if (k === '(') { k = { t: 'grup', g: dizi(')') }; i++; } else if (k === '!') k = { t: 'dek', d: kod[i++] };
        else if (k === '~') k = { t: 'dek', h: kod[i++], d: kod[i++] }; else if (k === '$') k = { t: 'is', a: kod[i++] }; else k = { t: 'k', k: k };
        k.n = n === '' ? 1 : +n; o.push(k);
      }
      return o;
    }
    return dizi('');
  }
  function harita(G, no) {
    var s = Array.isArray(G.m[0]) ? G.m[no || 0] : G.m, h = { s: s, boy: s.length, en: s[0].length, du: G.du || { '#': '🧱' }, hedef: [] };
    s.forEach(function (x, r) { x.split('').forEach(function (c, k) { if (c === 'S' || c === 'O') h.bas = [r, k]; if (c === 'G') h.son = [r, k]; if (c === '*' || c === 'O') h.hedef.push(r + ',' + k); }); });
    h.el = function (r, c) { return r < 0 || c < 0 || r >= h.boy || c >= h.en ? null : s[r][c]; };
    h.engel = function (r, c) { var e = h.el(r, c); return e === null || Object.prototype.hasOwnProperty.call(h.du, e); };
    return h;
  }
  /* Programı yürütür. iz: [{r, c, y, i (kaçıncı kart), carp}] ; ilk eleman başlangıçtır. */
  function yurut(G, p, no) {
    var h = harita(G, no), r = h.bas[0], c = h.bas[1], y = G.yon || 'r', iz = [{ r: r, c: c, y: y, i: -1 }], boya = [], hata = '', adim = 0, is = {}, ad;
    for (ad in G.f || {}) is[ad] = parcala(G.f[ad].join(''));
    function git(d, i) {
      var R = r + YON[d][0], C = c + YON[d][1]; if (++adim > 200) { hata = 'cok'; return false; }
      if (h.engel(R, C)) { iz.push({ r: r, c: c, y: y, i: i, carp: [R, C] }); hata = 'carp'; return false; }
      r = R; c = C; iz.push({ r: r, c: c, y: y, i: i }); return true;
    }
    function calis(l, i, d) {
      if (d > 6) { hata = 'cok'; return false; }
      for (var a = 0; a < l.length; a++) for (var n = 0; n < l[a].n; n++) {
        var k = l[a], x;
        if (k.t === 'grup') { if (!calis(k.g, i, d + 1)) return false; }
        else if (k.t === 'is') { if (!calis(is[k.a] || [], i, d + 1)) return false; }
        else if (k.t === 'dek') {
          x = YON[k.d];
          if (k.h) { while (h.el(r, c) !== k.h) if (!git(k.d, i)) return false; } else while (!h.engel(r + x[0], c + x[1])) if (!git(k.d, i)) return false;
        } else if (k.k === '*') { boya.push(r + ',' + c); iz.push({ r: r, c: c, y: y, i: i, boya: 1 }); }
        else if (YON[k.k]) { if (!git(k.k, i)) return false; }
        else {
          x = k.k; if (x === 'E') x = h.engel(r + YON[y][0], c + YON[y][1]) ? 'R' : 'F';
          if (x === 'F') { if (!git(y, i)) return false; } else { y = x === 'R' ? SAG[y] : SOL[y]; iz.push({ r: r, c: c, y: y, i: i }); }
        }
      }
      return true;
    }
    for (var i = 0; i < p.length; i++) if (!calis(parcala(p[i]), i, 0)) break;
    var gecti = !hata && h.son && iz.some(function (q) { return q.r === h.son[0] && q.c === h.son[1]; }), vardi;
    if (h.hedef.length) { x = {}; boya.forEach(function (q) { x[q] = 1; }); vardi = !hata && Object.keys(x).length === h.hedef.length && h.hedef.every(function (q) { return x[q]; }); }
    else vardi = !hata && r === h.son[0] && c === h.son[1];
    return { iz: iz, hata: hata, vardi: vardi, gecti: !!gecti && !vardi, boya: boya, h: h };
  }
  /* En az adımla yol (tek ok = 1 adım); yoksa null */
  function enKisa(G, no) {
    var h = harita(G, no), q = [[h.bas[0], h.bas[1], '']], g = {}, a, d, R, C; g[h.bas] = 1; if (!h.son) return null;
    while (q.length) { a = q.shift(); if (a[0] === h.son[0] && a[1] === h.son[1]) return a[2]; for (d in YON) { R = a[0] + YON[d][0]; C = a[1] + YON[d][1]; if (!h.engel(R, C) && !g[R + ',' + C]) { g[R + ',' + C] = 1; q.push([R, C, a[2] + d]); } } }
    return null;
  }
  function izgara(G, st) {
    var p = (st && st.p) || [], no = Array.isArray(G.m[0]) ? G.m.length : 1, i, y;
    if (!p.length) return { ok: false, m: 'Önce komut kartlarını sıraya diz.' };
    for (i = 0; i < no; i++) {
      y = yurut(G, p, i); y.no = i; y.ok = false;
      if (y.hata === 'carp') { y.m = 'Çarptı! ' + (y.iz[y.iz.length - 1].i + 1) + '. karta bak.'; return y; }
      if (y.hata) { y.m = 'Bu program hiç bitmiyor. Bir kartı değiştir.'; return y; }
      if (!y.vardi) { y.m = y.h.hedef.length ? 'Desen tam olmadı. Eksik ya da fazla kare var.' : y.gecti ? 'Hedefe uğradı ama durmadı. Fazla adım var.' : 'Henüz hedefe varmadı.'; return y; }
    }
    if (G.iyi && p.length > G.iyi) { y.m = 'Ulaştın! ' + p.length + ' kart kullandın. ' + G.iyi + ' kartla da olur, dener misin?'; return y; }
    y.ok = true; return y;
  }
  /* Kart yerleştirme. st.y: {'satır,göz': kart} */
  function yer(G, st) {
    var y = (st && st.y) || {}, bos = 0, yan = [], m = '';
    G.r.forEach(function (s, r) {
      s.h.forEach(function (h, c) { if (typeof h === 'string') return; var v = y[r + ',' + c]; if (!v) bos++; else if (h.c && h.c.indexOf(v) < 0) yan.push(r + ',' + c); });
      if (s.per && !bos) { // kendi örüntün: aynı parça tekrar etmeli, parça tek kartın kopyası olmamalı
        var d = s.h.map(function (h, c) { return typeof h === 'string' ? h : y[r + ',' + c]; });
        d.forEach(function (v, c) { if (c >= s.per && v !== d[c - s.per]) yan.push(r + ',' + c); });
        if (!yan.length && d.slice(0, s.per).every(function (v) { return v === d[0]; })) { yan.push(r + ',1'); m = 'Örüntüde en az iki farklı kart olsun.'; }
      }
    });
    if (yan.length) return { ok: false, yan: yan, m: m || (yan.length === 1 ? 'Bir kart yerinde değil.' : yan.length + ' kart yerinde değil.') + (bos ? ' ' + bos + ' boş yer de var.' : '') };
    return bos ? { ok: false, yan: [], m: bos + ' boş yer kaldı.' } : { ok: true };
  }
  function esle(G, st) {
    var e = (st && st.e) || {}, yan = [], n = 0; G.a.forEach(function (_, i) { if (e[i] == null) return; n++; if (+e[i] !== i) yan.push(i); });
    if (yan.length) return { ok: false, yan: yan, m: yan.length + ' eşleştirme yanlış.' }; return n < G.a.length ? { ok: false, m: (G.a.length - n) + ' tane daha eşleştir.' } : { ok: true };
  }
  function pikselAc(kod) { return kod.replace(/(\d+)([A-Z])/g, function (_, n, h) { return new Array(+n + 1).join(h); }); } // '3B2S' -> 'BBBSS'
  function pikselSik(s) { return s.replace(/(.)\1*/g, function (a, h) { return a.length + h + ' '; }).trim(); }
  function piksel(G, st) {
    var n = G.en * G.boy, p = ((st && st.p) || '').padEnd(n, 'B'), yan = [], i, b, bs = 0;
    if (G.serbest) { b = p.replace(/B/g, '').length; return b >= G.serbest ? { ok: true } : { ok: false, m: 'En az ' + G.serbest + ' kare boya. Şimdi ' + b + ' kare boyalı.' }; }
    for (i = 0; i < G.boy; i++) if (p.slice(i * G.en, (i + 1) * G.en) !== pikselAc(G.kod[i])) { yan.push(i); if (/^B*$/.test(p.slice(i * G.en, (i + 1) * G.en))) bs++; }
    return yan.length ? { ok: false, yan: yan, m: bs === yan.length ? bs + ' satır daha var.' : yan.slice(0, 3).map(function (x) { return x + 1; }).join(', ') + '. satıra yeniden bak.' } : { ok: true };
  }
  /* Değişken: zincir (başlangıç, işlemler) ya da satırlar. Boş gözlerin doğrusu */
  function sayiGoz(G) {
    var o = {};
    (G.z || []).forEach(function (z, r) { var v = z.b; z.i.forEach(function (q, i) { v += +q; if (z.bos.indexOf(i + 1) >= 0) o['z' + r + ',' + (i + 1)] = v; }); });
    (G.l || []).forEach(function (l, r) { l.d.forEach(function (v, i) { if (v !== null) o['l' + r + ',' + i] = v; }); });
    return o;
  }
  function sayi(G, st) {
    var d = sayiGoz(G), v = (st && st.v) || {}, yan = [], bos = 0, k;
    for (k in d) if (v[k] == null || v[k] === '') bos++; else if (+v[k] !== d[k]) yan.push(k);
    if (yan.length) return { ok: false, yan: yan, m: yan.length === 1 ? 'Bir sayı yanlış. İlk yanlıştan sonrasını yeniden hesapla.' : yan.length + ' sayı yanlış. İlk yanlıştan başla.' };
    return bos ? { ok: false, yan: [], m: bos + ' boş kutu kaldı.' } : { ok: true };
  }
  /* Kabarcık sıralama: st {s: sıra, j: soldaki, g: geçiş, d: bu geçişte yer değişti mi, b: bitti} */
  function siralaBas(G) { return { s: G.l.map(function (_, i) { return i; }), j: 0, g: 0, d: 0, b: 0, y: 0 }; }
  function siralaAdim(G, st, degis) {
    var a = G.l[st.s[st.j]].d, b = G.l[st.s[st.j + 1]].d, t; if ((a > b) !== degis) { st.y++; return false; }
    if (degis) { t = st.s[st.j]; st.s[st.j] = st.s[st.j + 1]; st.s[st.j + 1] = t; st.d = 1; }
    st.j++; if (st.j >= st.s.length - 1 - st.g) { st.g++; st.j = 0; if (!st.d || st.g >= st.s.length - 1) st.b = 1; st.d = 0; }
    return true;
  }
  /* Karar ağacı: dal [soru, evet, hayır]; yaprak yazıdır. y: 'EH' */
  function agacDal(a, y) { for (var i = 0; i < y.length; i++) a = a[y[i] === 'E' ? 1 : 2]; return a; }
  /* Öğrencinin çizdiği harita: h {'r,c': işaret} → izgara satırları ve denetim */
  function haritaSatir(G, st) { var h = (st && st.h) || {}, o = [], r, c, s; for (r = 0; r < G.boy; r++) { s = ''; for (c = 0; c < G.en; c++) s += h[r + ',' + c] || '.'; o.push(s); } return o; }
  function haritaDenet(G, st) {
    var s = haritaSatir(G, st), t = s.join(''), say = function (l) { return t.split('').filter(function (x) { return l.indexOf(x) >= 0; }).length; }, e = Object.keys(G.du), o = Object.keys(G.od || {});
    if (say(['S']) !== 1) return { ok: false, m: 'Başlangıcı koy.' }; if (say(['G']) !== 1) return { ok: false, m: 'Hedefi koy.' };
    if (say(e) < G.enaz[0]) return { ok: false, m: 'En az ' + G.enaz[0] + ' engel koy. Şimdi ' + say(e) + ' engel var.' };
    if (say(o) < G.enaz[1]) return { ok: false, m: 'En az ' + G.enaz[1] + ' ödül koy. Şimdi ' + say(o) + ' ödül var.' };
    var y = enKisa({ m: s, du: G.du }); if (y === null) return { ok: false, m: 'Hedefe giden yol kapalı. Bir engeli kaldır.' };
    return y.length < 3 ? { ok: false, m: 'Hedef çok yakın. Biraz uzağa koy.' } : { ok: true };
  }
  /* Masa oyunu: 5x5 yılan yol, 0 başlangıç, 24 bitiş. T {kare: tür}, K {tür: etki}; etki: ileri/geri adım, 'bekle', 'zar', 'basa' */
  var ETKI = { i1: ['1 adım ileri git', 1], i2: ['2 adım ileri git', 2], i3: ['3 adım ileri git', 3], g1: ['1 adım geri git', -1], g2: ['2 adım geri git', -2], g3: ['3 adım geri git', -3], bekle: ['1 tur bekle'], zar: ['zarı bir daha at'], basa: ['başa dön'], puan: ['1 yıldız kazan'], can: ['1 yıldız kaybet'] };
  function masaKare(i) { var r = Math.floor(i / 5), c = i % 5; return [r, r % 2 ? 4 - c : c]; }
  function masaBas() { return { o: [{ k: 0, y: 0, b: 0 }, { k: 0, y: 0, b: 0 }], s: 0, n: 0, son: null }; }
  function masaAt(M, T, K, zar) { // durumu değiştirir, olanı anlatır
    var o = M.o[M.s], e, a = [], n = o.k + zar, tekrar = false; M.n++;
    if (n >= 24) { o.k = 24; M.son = M.s; return { zar: zar, kim: M.s, a: ['Bitişe ulaştı!'] }; }
    o.k = n; e = K[T[n]];
    if (T[n] && e) {
      a.push([T[n], ETKI[e][0]]);
      if (typeof ETKI[e][1] === 'number') o.k = Math.max(0, Math.min(23, n + ETKI[e][1])); else if (e === 'bekle') o.b = 1; else if (e === 'zar') tekrar = true; else if (e === 'basa') o.k = 0; else if (e === 'puan') o.y++; else o.y = Math.max(0, o.y - 1);
    }
    var kim = M.s; if (!tekrar) { M.s = 1 - M.s; if (M.o[M.s].b) { M.o[M.s].b = 0; M.s = 1 - M.s; a.push('bekle'); } }
    return { zar: zar, kim: kim, a: a, ara: n };
  }
  function cizimBoy(st) { var t = 0; ((st && st.c) || []).forEach(function (c) { for (var i = 4; i < c.length; i += 2) t += Math.abs(c[i] - c[i - 2]) + Math.abs(c[i + 1] - c[i - 1]); }); return t; }
  /* Görev tamam mı? Her tür için tek kapı. */
  function denet(G, st) {
    st = st || {};
    if (G.t === 'yer') return yer(G, st); if (G.t === 'izgara') return izgara(G, st); if (G.t === 'esle') return esle(G, st); if (G.t === 'piksel') return piksel(G, st); if (G.t === 'sayi') return sayi(G, st); if (G.t === 'harita') return haritaDenet(G, st);
    if (G.t === 'izle') return (st.n || 0) >= G.yol.length ? { ok: true } : { ok: false, m: (G.yol.length - (st.n || 0)) + ' adım kaldı.' };
    if (G.t === 'sec') { var n = 0; G.q.forEach(function (q, i) { if (((st.c || [])[i] || [])[0] === q.d) n++; }); return n === G.q.length ? { ok: true } : { ok: false, m: (G.q.length - n) + ' soru kaldı.' }; }
    if (G.t === 'sirala') return st.b ? { ok: true } : { ok: false, m: 'Karşılaştırmaya devam et.' };
    if (G.t === 'agac') return (st.i || 0) >= G.k.length ? { ok: true } : { ok: false, m: (G.k.length - (st.i || 0)) + ' kart kaldı.' };
    if (G.t === 'zar') return (st.z || []).length >= G.tur.length && !st.bek ? { ok: true } : { ok: false, m: (G.tur.length - (st.z || []).length + (st.bek ? 1 : 0)) + ' zar kaldı.' };
    if (G.t === 'ciz') return cizimBoy(st) > 300 ? { ok: true } : { ok: false, m: 'Kalemle çiz, sonra devam et.' };
    if (G.t === 'form') { var bos = G.l.filter(function (a, i) { var v = (st.f || {})[i]; return !a.bos && (v == null || String(v).trim() === ''); }); return bos.length ? { ok: false, m: 'Eksik: ' + bos[0].ad } : { ok: true }; }
    if (G.t === 'tahta') { var t = st.t || {}, k = Object.keys(t).length, u = {}; Object.keys(t).forEach(function (q) { u[t[q]] = 1; }); return k < G.enaz ? { ok: false, m: 'En az ' + G.enaz + ' özel kare koy. Şimdi ' + k + ' tane var.' } : Object.keys(u).length < 2 ? { ok: false, m: 'En az iki farklı özel kare kullan.' } : { ok: true }; }
    if (G.t === 'oyna') return st.bitti ? { ok: true } : { ok: false, m: 'Oyunu bitir.' };
    return { ok: true };
  }
  return { parcala: parcala, harita: harita, yurut: yurut, enKisa: enKisa, denet: denet, pikselAc: pikselAc, pikselSik: pikselSik, sayiGoz: sayiGoz, siralaBas: siralaBas, siralaAdim: siralaAdim, agacDal: agacDal, haritaSatir: haritaSatir, ETKI: ETKI, masaKare: masaKare, masaBas: masaBas, masaAt: masaAt };
})();
if (typeof module !== 'undefined') module.exports = EkranMotor;
