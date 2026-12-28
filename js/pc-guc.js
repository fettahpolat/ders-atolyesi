/* Ders Atölyesi · PolatCraft: seviye, güç masası, iksirler ve sınıfça uyuma (docs/MIMARI.md 6.58.5; SQL 78)
   PCGuc(A): oyunun içinde kurulur (js/polatcraft.js). Kurallar PCKural'dadır (seviye, GUC, GUCLU, IKSIR).
   - Deneyim yalnız artar; seviye not değildir, başkası görmez, sıralama yoktur. Her seviye bir güç puanı verir, puan güç masasında harcanır.
   - Güç, eşyanın türünde kalır: eşya eskiyip kırılsa da yenisi güçlü olur.
   - İksirin etkisi sürelidir, oyundan çıkınca biter.
   - Uyuma: gece yatağa sağ tıklanır. O dünyadakilerin en az yarısı yatınca sabah olur. Kimin yattığı yoldaki durum sayısındadır; son sözü sunucu söyler (pc_sabah). */
function PCGuc(A) {
  'use strict';
  var K = PCKural, P = A.P, O = A.O, X = A.X, M = A.M, haber = A.haber, nota = A.nota, hx = A.hx, G = {}, sevEl = A.kap.querySelector('.pc-sev'), etkEl = A.kap.querySelector('.pc-etki'), uykuEl = A.kap.querySelector('.pc-uyku');
  function MC() { return X.MC(); }
  function parla(renk, n) { M.serp(P.x - Math.sin(P.yon) * 2.2 - 0.5, P.y + 0.6, P.z - Math.cos(P.yon) * 2.2 - 0.5, renk, n); } // önünde: göze yakın parça ekranı kaplar

  /* ================================================================ DENEYİM VE SEVİYE */
  var sonSev = '';
  G.xp = function (n) {
    if (!X.acik || !n) return; var m = MC(), o = K.seviye(m.xp), y; m.xp = Math.min(200000, m.xp + n); y = K.seviye(m.xp); X.sakla(); G.ciz(); if (y <= o) return;
    [523, 659, 784, 1047].forEach(function (f, i) { nota(f, 0.05 + i * 0.09, 0.3, 0.1); }); parla([255, 211, 90], 26); haber('Seviye ' + y + '! Bir güç puanın oldu.' + (y === 1 ? ' Güç masasında eşyanı güçlendirirsin.' : ''), 4); if (y >= 10) X.basari('seviye');
  };
  G.puan = function () { return Math.max(0, K.seviye(MC().xp) - MC().hp); };
  G.ciz = function () {
    sevEl.hidden = !X.acik; if (!X.acik) return; var x = MC().xp, s = K.seviye(x), a = K.xpGerek(s), b = K.xpGerek(s + 1), h = s + ':' + Math.round((x - a) / (b - a) * 100); if (h === sonSev) return; sonSev = h;
    sevEl.innerHTML = '<b>' + s + '</b><i style="width:' + h.split(':')[1] + '%"></i>'; sevEl.setAttribute('aria-label', 'Seviye ' + s + ', sonraki seviyeye ' + (b - x) + ' deneyim');
  };
  /* Kırılan bloktan deneyim ve Bereketli gücü. Toprak, taş gibi sık bloklar deneyim vermez; koyup kırmakla seviye kazanılmaz diye yalnız maden ve ekin verir */
  G.kazildi = function (b, l) {
    var e = A.cubuk()[A.sec()], d = G.derece(e, 'bol'), v = 0;
    l.forEach(function (k) { if (k[0] === 327) v += 1; else if (k[0] === 328) v += 2; else if (b >= 213 && b <= 221 && k[0] >= 320 && k[0] <= 322) v += 2; if (d && (k[0] === 327 || k[0] === 328 || (b === 24 || b === 2) && k[0] === b) && Math.random() < 0.22 * d) k[1]++; }); G.xp(v); return l;
  };

  /* ================================================================ GÜÇ MASASI */
  G.derece = function (n, g) { var e = X.acik && n ? MC().g[n] : null; return e && e[g] ? Math.min(3, e[g]) : 0; };
  G.adet = function (n) { var e = MC().g[n], t = 0; if (e) Object.keys(e).forEach(function (k) { t += e[k]; }); return t; };
  var secili = 0;
  function bedel(d) { return { puan: d + 1, kristal: 2 * (d + 1) }; }
  G.panelAdi = { guc: function () { return 'Güç masası'; } };
  G.panelHtml = { guc: function () {
    if (!X.acik) return '<p>Güç masası bloklar sınırlıyken çalışır.</p>'; var l = Object.keys(K.GUCLU).map(Number).filter(function (n) { return X.adet(n); }), h = '<p class="pc-not">Seviyen <b>' + K.seviye(MC().xp) + '</b>, harcayabileceğin güç puanı <b>' + G.puan() + '</b>. Her seviye bir puan verir. Seviyen harcayınca düşmez.</p>';
    if (!l.length) return h + '<p>Çantanda güçlendirilecek alet yok. Önce kazma, balta, yay ya da yelek yap.</p>'; if (l.indexOf(secili) < 0) secili = l.indexOf(A.cubuk()[A.sec()]) >= 0 ? A.cubuk()[A.sec()] : l[0];
    h += '<h3>Hangi eşya?</h3><div class="pc-blk pc-ad">' + l.map(function (n) { var t = G.adet(n); return '<button type="button" data-is="u-sec" data-n="' + n + '"' + (n === secili ? ' class="on"' : '') + '><img src="' + PCDoku.ikon(n, 48) + '" alt=""><small>' + hx(PC.nes(n).ad) + '</small>' + (t ? '<i>+' + t + '</i>' : '') + '</button>'; }).join('') + '</div><h3>' + hx(PC.nes(secili).ad) + ' için güçler</h3><ul class="pc-yap">';
    return h + K.GUCLU[secili].map(function (g) {
      var u = K.GUC[g], d = G.derece(secili, g), b = bedel(d), olur = d < 3 && G.puan() >= b.puan && X.adet(u[2]) >= b.kristal; return '<li' + (olur || d > 2 ? '' : ' class="yok"') + '>' + X.resim(u[2], d < 3 ? b.kristal : 0, 42) + '<span><b>' + u[0] + ' <span class="pc-der" aria-label="' + d + ' / 3">' + '●'.repeat(d) + '○'.repeat(3 - d) + '</span></b><small>' + u[1] + (d < 3 ? ' <em' + (G.puan() >= b.puan ? '' : ' class="az"') + '>' + b.puan + ' güç puanı</em> + <em' + (X.adet(u[2]) >= b.kristal ? '' : ' class="az"') + '>' + b.kristal + ' ' + hx(PC.nes(u[2]).ad) + '</em>' : '') + '</small></span>' + (d < 3 ? '<button type="button" data-is="u-ver" data-g="' + g + '"' + (olur ? '' : ' disabled') + '>Güçlendir</button>' : '<b>Tamam</b>') + '</li>';
    }).join('') + '</ul>';
  } };
  G.tikla = function (is, b) {
    if (is === 'u-sec') { secili = +b.dataset.n; A.panel('guc'); return true; } if (is !== 'u-ver') return false;
    var g = b.dataset.g, u = K.GUC[g], d = G.derece(secili, g), c = bedel(d), m = MC(); if (!X.acik || !u || (K.GUCLU[secili] || []).indexOf(g) < 0 || d > 2 || G.puan() < c.puan || X.adet(u[2]) < c.kristal || !X.adet(secili)) return true;
    X.harca(u[2], c.kristal); m.hp += c.puan; m.g[secili] = m.g[secili] || {}; m.g[secili][g] = d + 1; X.sakla(); X.saklaHemen(); [392, 587, 784, 1175].forEach(function (f, i) { nota(f, i * 0.08, 0.4, 0.09, 'sine'); }); X.basari('guclu'); A.panel('guc'); haber(PC.nes(secili).ad + ': ' + u[0] + ' ' + (d + 1) + '. derece oldu.', 3); return true;
  };

  /* ================================================================ İKSİRLER */
  var et = {}, sonEt = '', ETAD = { hiz: 'Hız', zipla: 'Zıplama', gece: 'Gece görüşü', nefes: 'Su altı', guc: 'Kuvvet', tuy: 'Tüy', gizli: 'Gizli' };
  G.et = function (k) { return !!X.acik && (et[k] || 0) > Date.now(); };
  G.sil = function (k) { if (et[k]) { if (G.et(k)) haber('Gizlenmen bitti.', 1.6); delete et[k]; } };
  G.ic = function (n) {
    var i = K.IKSIR[n]; if (!X.acik) return haber('İksir bloklar sınırlıyken işe yarar.', 2.5); if (!X.adet(n)) return; if (i[0] === 'sifa') { if (!A.yasam().iyiles(10)) return haber('Canın zaten tam.', 2); } else et[i[0]] = Date.now() + i[1] * 1000;
    X.harca(n); X.ver(343, 1, true); X.basari('iksirci'); [330, 392, 494].forEach(function (f, k) { nota(f, k * 0.12, 0.14, 0.09, 'sine'); }); A.hisir(700, 0.3, 0.2); var c = parseInt(i[2].slice(1), 16); parla([c >> 16, c >> 8 & 255, c & 255], 18); haber(PC.nes(n).ad + ' içtin.' + (i[1] ? ' ' + i[1] + ' saniye sürer.' : ''), 2.5);
  };
  function etkiCiz() {
    var n = Date.now(), h = ''; if (X.acik) Object.keys(K.IKSIR).forEach(function (e) { var i = K.IKSIR[e], s = Math.ceil(((et[i[0]] || 0) - n) / 1000); if (s > 0) h += '<span style="--r:' + i[2] + '"><img src="' + PCDoku.ikon(+e, 32) + '" alt=""><b>' + ETAD[i[0]] + '</b> ' + (s > 59 ? Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2) : s) + '</span>'; });
    if (h !== sonEt) { sonEt = h; etkEl.innerHTML = h; etkEl.hidden = !h; }
  }

  /* ================================================================ SINIFÇA UYUMA */
  var yatis = 0, istek = 0;
  G.uyu = function (h) { // yatak: gece ise yatar
    if (O.uyku) return; O.uyku = { x: P.x, y: P.y, z: P.z }; yatis = Date.now(); istek = 0; P.vx = P.vy = P.vz = 0; P.x = h.x + 0.5; P.z = h.z + 0.5; P.y = h.y + 0.5626; A.kap.classList.add('uyur'); uykuEl.hidden = false; uykuCiz(); if (document.pointerLockElement) document.exitPointerLock(); nota(392, 0, 0.4, 0.06, 'sine'); nota(330, 0.3, 0.6, 0.06, 'sine');
  };
  G.kalk = function () { if (!O.uyku) return; var u = O.uyku; O.uyku = null; P.x = u.x; P.y = u.y + 0.01; P.z = u.z; A.kap.classList.remove('uyur'); uykuEl.hidden = true; A.yasam().yumusak(); };
  G.uyuyan = function () { var l = Object.keys(O.kisiler), n = l.filter(function (k) { return K.durumOku(O.kisiler[k].durum).uyku; }).length + (O.uyku ? 1 : 0); return { uyuyan: n, kisi: l.length + 1, gerek: Math.ceil((l.length + 1) / 2) }; };
  var sonU = '';
  function uykuCiz() { var u = G.uyuyan(), h = '<b>Uyuyorsun</b><span>Yatan ' + u.uyuyan + ', sabah için ' + u.gerek + ' kişi gerek. Yürürsen de kalkarsın.</span><button type="button" data-u="kalk">Kalk</button>'; if (h !== sonU) { sonU = h; uykuEl.innerHTML = h; } }
  uykuEl.addEventListener('click', function (e) { if (e.target.closest('[data-u]')) G.kalk(); });
  G.kayma = function (n) { // sunucudan: bu dünyanın saati ne kadar ileri alındı
    if (n === undefined || n === O.kayma) return; var gece = A.geceMi(), ilk = O.kayma === undefined; O.kayma = n; if (ilk || !gece || A.geceMi()) return; var yatti = !!O.uyku; G.kalk(); A.kap.classList.add('uyku'); setTimeout(function () { if (!O.baygin) A.kap.classList.remove('uyku'); }, 900); [523, 659, 784].forEach(function (f, i) { nota(f, 0.3 + i * 0.14, 0.4, 0.08, 'sine'); }); haber('Günaydın! Sabah oldu.', 4); if (yatti) { X.basari('uyku'); A.yasam().iyiles(6); }
  };
  function uykuAdim() {
    if (!O.uyku) return; if (!A.geceMi()) return G.kalk(); uykuCiz(); var u = G.uyuyan(), n = Date.now(); if (u.uyuyan < u.gerek || n - yatis < 2500) { istek = 0; return; }
    // herkes aynı anda istemesin: önce en küçük numaralı yatan ister, olmazsa ötekiler
    if (!istek) { var once = Object.keys(O.kisiler).filter(function (k) { return +k < O.no && K.durumOku(O.kisiler[k].durum).uyku; }).length; istek = n + Math.min(4, once) * 2500; } if (n < istek) return; istek = n + 5000; A.pc('sabah').then(function (k) { G.kayma(k); }, function () {});
  }

  /* ================================================================ her kare */
  var say = 0;
  G.kare = function () { var n = Date.now(); if (n - say > 250 || n < say) { say = n; etkiCiz(); uykuAdim(); } };
  G.temizle = function () { et = {}; etkiCiz(); };
  G.ciz(); return G;
}
