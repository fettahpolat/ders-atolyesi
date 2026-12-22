/* Ders Atölyesi · Blok Atölyesi çizim düzenleyicisi (Kılıklar / Dekorlar sekmesi)
   Öğrenci kendi kuklasını, kılığını ya da dekorunu çizer (istek kutusu 2026-12-19: "kendi karakterini tasarlama").
   Araçlar: fırça, silgi, doldur, çizgi, daire, dikdörtgen, yazı; dolgu ve kenar rengi (renk, doygunluk, parlaklık
   kaydırıcıları ve hazır renkler), kalınlık, geri al / ileri al. Tamamen bizim kodumuz; dış kütüphane yok.
   Çizim 960×720 tuvalde (2 kat) yapılır, sonuç 1 kat PNG olarak verilir. Kuklada boş kenarlar merkezden eşit
   kırpılır; böylece kukla sahnede yerinden kaymaz. */
(function () {
  'use strict';
  var W = 960, H = 720;
  var HAZIR = ['#ffffff', '#c8c8c8', '#808080', '#000000', '#ff4c4c', '#ff8c1a', '#ffd500', '#8bd448', '#2fb54a', '#1ec6c6',
    '#4c97ff', '#2c3e9e', '#9966ff', '#ff66b3', '#8b5a2b', '#f5c99b'];
  var ARACLAR = [
    ['firca', 'Fırça', '<path d="M4 20c2 0 4-1 4-3s-1-2-2-2-2 1-2 3v2zM9 15l9-9a2 2 0 0 1 3 3l-9 9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'],
    ['silgi', 'Silgi', '<path d="M7 20h10M4 15l8-8 6 6-5 5H8z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>'],
    ['doldur', 'Doldur', '<path d="M5 12l6-6 7 7-6 6zM18 15s2 2.5 2 4a2 2 0 0 1-4 0c0-1.5 2-4 2-4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>'],
    ['cizgi', 'Çizgi', '<path d="M5 19L19 5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>'],
    ['daire', 'Daire', '<circle cx="12" cy="12" r="7.5" fill="none" stroke="currentColor" stroke-width="2"/>'],
    ['kare', 'Dikdörtgen', '<rect x="4.5" y="6.5" width="15" height="11" rx="1" fill="none" stroke="currentColor" stroke-width="2"/>'],
    ['yazi', 'Yazı', '<path d="M6 6h12M12 6v13" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>']
  ];
  function hx(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function hsv2hex(h, s, v) {
    h = (h % 360 + 360) % 360; s = Math.max(0, Math.min(1, s)); v = Math.max(0, Math.min(1, v));
    var c = v * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = v - c, r, g, b;
    if (h < 60) { r = c; g = x; b = 0; } else if (h < 120) { r = x; g = c; b = 0; } else if (h < 180) { r = 0; g = c; b = x; }
    else if (h < 240) { r = 0; g = x; b = c; } else if (h < 300) { r = x; g = 0; b = c; } else { r = c; g = 0; b = x; }
    function t(n) { return ('0' + Math.round((n + m) * 255).toString(16)).slice(-2); }
    return '#' + t(r) + t(g) + t(b);
  }
  function hex2hsv(hex) {
    var r = parseInt(hex.slice(1, 3), 16) / 255, g = parseInt(hex.slice(3, 5), 16) / 255, b = parseInt(hex.slice(5, 7), 16) / 255;
    var mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn, h = 0;
    if (d) h = mx === r ? 60 * (((g - b) / d) % 6) : mx === g ? 60 * ((b - r) / d + 2) : 60 * ((r - g) / d + 4);
    return { h: (h + 360) % 360, s: mx ? d / mx : 0, v: mx };
  }

  function ac(o) {
    var kok = o.kok, dekor = !!o.dekor;
    var S = { arac: 'firca', dolgu: o.dolgu || '#4c97ff', kenar: o.kenar || '#000000', kalin: 8, gecmis: [], ileri: [], cizer: false, panel: null };
    kok.innerHTML =
      '<div class="bb">' +
        '<div class="bb-ust">' +
          '<label class="bb-grup">Dolgu <button type="button" class="bb-renk" data-bb="renk" data-r="dolgu" aria-label="Dolgu rengi"></button></label>' +
          '<label class="bb-grup">Kenar <button type="button" class="bb-renk" data-bb="renk" data-r="kenar" aria-label="Kenar rengi"></button></label>' +
          '<label class="bb-grup">Kalınlık <input type="range" min="1" max="60" value="8" data-bb="kalin" aria-label="Kalınlık"><b data-bb="kalin-y">8</b></label>' +
          '<span class="bb-bosluk"></span>' +
          '<button type="button" class="bb-d" data-bb="geri" title="Geri al (Ctrl+Z)" aria-label="Geri al">↶</button>' +
          '<button type="button" class="bb-d" data-bb="ileri" title="İleri al" aria-label="İleri al">↷</button>' +
          '<button type="button" class="bb-d" data-bb="temizle" title="Hepsini sil">Temizle</button>' +
        '</div>' +
        '<div class="bb-govde">' +
          '<div class="bb-araclar" role="toolbar" aria-label="Çizim araçları">' + ARACLAR.map(function (a) {
            return '<button type="button" class="bb-arac' + (a[0] === S.arac ? ' on' : '') + '" data-bb="arac" data-arac="' + a[0] + '" title="' + a[1] + '" aria-label="' + a[1] + '">' +
              '<svg viewBox="0 0 24 24" aria-hidden="true">' + a[2] + '</svg><span>' + a[1] + '</span></button>';
          }).join('') + '</div>' +
          '<div class="bb-tuval-kap' + (dekor ? ' dekor' : '') + '"><div class="bb-tuval-ic"><canvas class="bb-tuval"></canvas><canvas class="bb-on"></canvas></div></div>' +
        '</div>' +
        '<div class="bb-panel" hidden></div>' +
      '</div>';
    var tv = kok.querySelector('.bb-tuval'), on = kok.querySelector('.bb-on'), panel = kok.querySelector('.bb-panel');
    tv.width = on.width = W; tv.height = on.height = H;
    var c = tv.getContext('2d', { willReadFrequently: true }), oc = on.getContext('2d');
    if (!c || !oc) { kok.innerHTML = '<p class="bb-not">Bu tarayıcı çizim yapmayı desteklemiyor.</p>'; return { kapat: function () {} }; }

    function renkleriBoya() {
      Array.prototype.forEach.call(kok.querySelectorAll('.bb-renk'), function (b) {
        var r = S[b.dataset.r]; b.style.background = r === 'yok' ? 'linear-gradient(135deg,#fff 45%,#e33 45%,#e33 55%,#fff 55%)' : r;
      });
    }
    renkleriBoya();
    function anlik() { return c.getImageData(0, 0, W, H); }
    function kaydetGecmis() { S.gecmis.push(anlik()); if (S.gecmis.length > 25) S.gecmis.shift(); S.ileri = []; }
    function bitti() {
      if (typeof o.degisti !== 'function') return;
      clearTimeout(S.zaman);
      S.zaman = setTimeout(function () { o.degisti(cikti()); }, 150);
    }
    /* Kuklada boş kenarları merkezden eşit kırp; dekorda 480×360 */
    function cikti() {
      var k = document.createElement('canvas');
      if (dekor) { k.width = 480; k.height = 360; var kc = k.getContext('2d'); kc.drawImage(tv, 0, 0, 480, 360); return k.toDataURL('image/png'); }
      var d = c.getImageData(0, 0, W, H).data, x0 = W, y0 = H, x1 = -1, y1 = -1;
      for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      if (x1 < 0) { k.width = 2; k.height = 2; return k.toDataURL('image/png'); }
      var yx = Math.max(W / 2 - x0, x1 + 1 - W / 2) + 2, yy = Math.max(H / 2 - y0, y1 + 1 - H / 2) + 2;
      yx = Math.min(W / 2, Math.ceil(yx / 2) * 2); yy = Math.min(H / 2, Math.ceil(yy / 2) * 2);
      k.width = Math.max(2, yx); k.height = Math.max(2, yy);
      k.getContext('2d').drawImage(tv, W / 2 - yx, H / 2 - yy, yx * 2, yy * 2, 0, 0, k.width, k.height);
      return k.toDataURL('image/png');
    }
    function yukle(src) {
      c.clearRect(0, 0, W, H);
      if (!src) { S.gecmis = []; return; }
      var im = new Image();
      im.onload = function () {
        c.clearRect(0, 0, W, H);
        if (dekor) c.drawImage(im, 0, 0, W, H);
        else {
          var w = (im.naturalWidth || im.width) * 2, h = (im.naturalHeight || im.height) * 2, s = Math.min(1, W / w, H / h);
          c.drawImage(im, (W - w * s) / 2, (H - h * s) / 2, w * s, h * s);
        }
        S.gecmis = []; S.ileri = [];
      };
      im.src = src;
    }
    yukle(o.src);

    function nokta(e) {
      var r = on.getBoundingClientRect();
      return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height };
    }
    function kalem(ctx, renk, kalin) { ctx.strokeStyle = renk; ctx.lineWidth = kalin; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; }
    function sekil(ctx, a, b, kaydir) {
      var x = Math.min(a.x, b.x), y = Math.min(a.y, b.y), w = Math.abs(b.x - a.x), h = Math.abs(b.y - a.y);
      if (kaydir) { var m = Math.max(w, h); w = h = m; x = b.x < a.x ? a.x - m : a.x; y = b.y < a.y ? a.y - m : a.y; }
      ctx.beginPath();
      if (S.arac === 'daire') ctx.ellipse(x + w / 2, y + h / 2, Math.max(0.5, w / 2), Math.max(0.5, h / 2), 0, 0, Math.PI * 2);
      else ctx.rect(x, y, w, h);
      if (S.dolgu !== 'yok') { ctx.fillStyle = S.dolgu; ctx.fill(); }
      if (S.kenar !== 'yok') { kalem(ctx, S.kenar, S.kalin); ctx.stroke(); }
    }
    function doldur(p) {
      if (S.dolgu === 'yok') return;
      var img = c.getImageData(0, 0, W, H), d = img.data, x0 = Math.floor(p.x), y0 = Math.floor(p.y);
      if (x0 < 0 || y0 < 0 || x0 >= W || y0 >= H) return;
      var i0 = (y0 * W + x0) * 4, hr = d[i0], hg = d[i0 + 1], hb = d[i0 + 2], ha = d[i0 + 3];
      var yr = parseInt(S.dolgu.slice(1, 3), 16), yg = parseInt(S.dolgu.slice(3, 5), 16), yb = parseInt(S.dolgu.slice(5, 7), 16);
      if (hr === yr && hg === yg && hb === yb && ha === 255) return;
      function benzer(i) {
        if (ha < 20) return d[i + 3] < 20;
        return Math.abs(d[i] - hr) + Math.abs(d[i + 1] - hg) + Math.abs(d[i + 2] - hb) + Math.abs(d[i + 3] - ha) < 90;
      }
      var gor = new Uint8Array(W * H), yigin = [x0, y0];
      while (yigin.length) {
        var y = yigin.pop(), x = yigin.pop(), j = y * W + x;
        while (x >= 0 && !gor[j] && benzer(j * 4)) { x--; j--; }
        x++; j++;
        var ust = false, alt = false;
        while (x < W && !gor[j] && benzer(j * 4)) {
          gor[j] = 1; var i = j * 4; d[i] = yr; d[i + 1] = yg; d[i + 2] = yb; d[i + 3] = 255;
          if (y > 0) { var u = j - W; if (!gor[u] && benzer(u * 4)) { if (!ust) { yigin.push(x, y - 1); ust = true; } } else ust = false; }
          if (y < H - 1) { var a = j + W; if (!gor[a] && benzer(a * 4)) { if (!alt) { yigin.push(x, y + 1); alt = true; } } else alt = false; }
          x++; j++;
        }
      }
      c.putImageData(img, 0, 0);
    }

    on.addEventListener('pointerdown', function (e) {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      e.preventDefault(); panelKapat();
      var p = nokta(e);
      if (S.arac === 'doldur') { kaydetGecmis(); doldur(p); bitti(); return; }
      if (S.arac === 'yazi') {
        var m = window.prompt('Yazılacak metin:', ''); if (!m) return;
        kaydetGecmis();
        c.font = '600 ' + Math.max(16, S.kalin * 6) + 'px "Helvetica Neue", Arial, sans-serif'; c.textBaseline = 'middle';
        c.fillStyle = S.dolgu === 'yok' ? S.kenar : S.dolgu; c.fillText(m.slice(0, 80), p.x, p.y); bitti(); return;
      }
      kaydetGecmis();
      S.cizer = true; S.bas = p; S.son = p;
      try { on.setPointerCapture(e.pointerId); } catch (er) { /* eski tarayıcı */ }
      if (S.arac === 'firca' || S.arac === 'silgi') {
        c.save(); if (S.arac === 'silgi') c.globalCompositeOperation = 'destination-out';
        c.fillStyle = S.arac === 'silgi' ? '#000' : (S.dolgu === 'yok' ? S.kenar : S.dolgu);
        c.beginPath(); c.arc(p.x, p.y, S.kalin / 2, 0, Math.PI * 2); c.fill(); c.restore();
      }
    });
    on.addEventListener('pointermove', function (e) {
      if (!S.cizer) return;
      var p = nokta(e);
      if (S.arac === 'firca' || S.arac === 'silgi') {
        c.save(); if (S.arac === 'silgi') c.globalCompositeOperation = 'destination-out';
        kalem(c, S.arac === 'silgi' ? '#000' : (S.dolgu === 'yok' ? S.kenar : S.dolgu), S.kalin);
        c.beginPath(); c.moveTo(S.son.x, S.son.y); c.lineTo(p.x, p.y); c.stroke(); c.restore();
      } else {
        oc.clearRect(0, 0, W, H);
        if (S.arac === 'cizgi') { kalem(oc, S.kenar === 'yok' ? S.dolgu : S.kenar, S.kalin); oc.beginPath(); oc.moveTo(S.bas.x, S.bas.y); oc.lineTo(p.x, p.y); oc.stroke(); }
        else sekil(oc, S.bas, p, e.shiftKey);
      }
      S.son = p;
    });
    function birak(e) {
      if (!S.cizer) return;
      S.cizer = false; oc.clearRect(0, 0, W, H);
      var p = e && e.clientX != null ? nokta(e) : S.son;
      if (S.arac === 'cizgi') { kalem(c, S.kenar === 'yok' ? S.dolgu : S.kenar, S.kalin); c.beginPath(); c.moveTo(S.bas.x, S.bas.y); c.lineTo(p.x, p.y); c.stroke(); }
      else if (S.arac === 'daire' || S.arac === 'kare') sekil(c, S.bas, p, e && e.shiftKey);
      bitti();
    }
    on.addEventListener('pointerup', birak);
    on.addEventListener('pointercancel', birak);

    function geriAl() { if (!S.gecmis.length) return; S.ileri.push(anlik()); c.putImageData(S.gecmis.pop(), 0, 0); bitti(); }
    function ileriAl() { if (!S.ileri.length) return; S.gecmis.push(anlik()); c.putImageData(S.ileri.pop(), 0, 0); bitti(); }

    /* Renk paneli: hazır renkler + renk / doygunluk / parlaklık kaydırıcıları */
    function panelAc(hangi, dugme) {
      S.panel = hangi;
      var r = S[hangi] === 'yok' ? '#000000' : S[hangi], v = hex2hsv(r);
      panel.innerHTML = '<div class="bb-hazir">' + HAZIR.map(function (h) {
        return '<button type="button" class="bb-sw" data-bb="sw" data-renk="' + h + '" style="background:' + h + '" aria-label="' + h + '"></button>'; }).join('') +
        '<button type="button" class="bb-sw yok" data-bb="sw" data-renk="yok" title="Renk yok" aria-label="Renk yok"></button></div>' +
        '<label>Renk<input type="range" min="0" max="100" value="' + Math.round(v.h / 3.6) + '" data-bb="h" class="bb-k bb-kh"></label>' +
        '<label>Doygunluk<input type="range" min="0" max="100" value="' + Math.round(v.s * 100) + '" data-bb="s" class="bb-k"></label>' +
        '<label>Parlaklık<input type="range" min="0" max="100" value="' + Math.round(v.v * 100) + '" data-bb="v" class="bb-k"></label>';
      var rr = dugme.getBoundingClientRect(), kr = kok.getBoundingClientRect();
      panel.style.left = Math.max(4, rr.left - kr.left) + 'px'; panel.style.top = (rr.bottom - kr.top + 6) + 'px';
      panel.hidden = false; izleriBoya();
    }
    function izleriBoya() {
      var h = +panel.querySelector('[data-bb="h"]').value * 3.6, s = +panel.querySelector('[data-bb="s"]').value / 100, v = +panel.querySelector('[data-bb="v"]').value / 100;
      panel.querySelector('[data-bb="s"]').style.background = 'linear-gradient(90deg,' + hsv2hex(h, 0, v) + ',' + hsv2hex(h, 1, v) + ')';
      panel.querySelector('[data-bb="v"]').style.background = 'linear-gradient(90deg,#000,' + hsv2hex(h, s, 1) + ')';
      return hsv2hex(h, s, v);
    }
    function panelKapat() { panel.hidden = true; S.panel = null; }

    kok.addEventListener('click', function (e) {
      var t = e.target.closest('[data-bb]'); if (!t) { if (!e.target.closest('.bb-panel')) panelKapat(); return; }
      var a = t.dataset.bb;
      if (a === 'arac') {
        S.arac = t.dataset.arac;
        Array.prototype.forEach.call(kok.querySelectorAll('.bb-arac'), function (b) { b.classList.toggle('on', b === t); });
        panelKapat();
      } else if (a === 'renk') { e.preventDefault(); if (S.panel === t.dataset.r) panelKapat(); else panelAc(t.dataset.r, t); }
      else if (a === 'sw' && S.panel) { S[S.panel] = t.dataset.renk; renkleriBoya(); if (t.dataset.renk !== 'yok') { var v = hex2hsv(t.dataset.renk);
        panel.querySelector('[data-bb="h"]').value = Math.round(v.h / 3.6); panel.querySelector('[data-bb="s"]').value = Math.round(v.s * 100);
        panel.querySelector('[data-bb="v"]').value = Math.round(v.v * 100); izleriBoya(); } }
      else if (a === 'geri') geriAl();
      else if (a === 'ileri') ileriAl();
      else if (a === 'temizle') { kaydetGecmis(); c.clearRect(0, 0, W, H); if (dekor) { c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); } bitti(); }
    });
    kok.addEventListener('input', function (e) {
      var t = e.target;
      if (t.dataset.bb === 'kalin') { S.kalin = +t.value; kok.querySelector('[data-bb="kalin-y"]').textContent = t.value; }
      else if (S.panel && /^[hsv]$/.test(t.dataset.bb)) { S[S.panel] = izleriBoya(); renkleriBoya(); }
    });
    function tus(e) {
      if (!kok.isConnected || kok.offsetParent === null) return;
      if (e.target && /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
      if ((e.ctrlKey || e.metaKey) && (e.key === 'z' || e.key === 'Z')) { e.preventDefault(); if (e.shiftKey) ileriAl(); else geriAl(); }
    }
    document.addEventListener('keydown', tus);
    return {
      yukle: yukle,
      kapat: function () { document.removeEventListener('keydown', tus); clearTimeout(S.zaman); kok.innerHTML = ''; }
    };
  }
  window.BlokBoya = { ac: ac, hsv2hex: hsv2hex };
})();
