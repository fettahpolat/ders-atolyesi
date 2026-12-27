/* Ders Atölyesi · PolatCraft tuşları (docs/MIMARI.md 6.58.4): hangi tuş hangi işi yapar, oyuncu değiştirir. Seçim bu tarayıcıda, da_pc_ayar.tus'ta durur.
   Kod: klavyede KeyboardEvent.code, farede M0 sol, M1 orta, M2 sağ. Ok tuşları her zaman yürütür, 1-9 blok seçer, Esc menüdür; bunlar değişmez. */
function PCTus(AYAR, sakla) {
  'use strict';
  var L = [['ileri', 'İleri yürü', 'KeyW', 'W'], ['geri', 'Geri yürü', 'KeyS', 'S'], ['sol', 'Sola yürü', 'KeyA', 'A'], ['sag', 'Sağa yürü', 'KeyD', 'D'], ['zipla', 'Zıpla', 'Space', 'Boşluk'], ['in_', 'Eğil (uçarken alçal, taşıttan in)', 'ShiftLeft', 'Shift'], ['kos', 'Koş', 'KeyQ', 'Q'],
    ['kir', 'Kır, vur (basılı tut)', 'M0', 'Sol tık'], ['koy', 'Koy, aç, kullan', 'M2', 'Sağ tık'], ['sec', 'Baktığın bloğu eline al', 'M1', 'Orta tık'], ['canta', 'Çanta', 'KeyE', 'E'], ['harita', 'Harita', 'KeyM', 'M'], ['bulus', 'Buluş ve işaretler', 'KeyT', 'T'], ['git', 'Çağrılınca yanına git', 'KeyY', 'Y'], ['gorev', 'Görevler', 'KeyG', 'G'], ['ipucu', 'Görev ipucu', 'KeyH', 'H'],
    ['gor3', 'Kendini gör', 'KeyV', 'V'], ['foto', 'Fotoğraf çek', 'KeyC', 'C'], ['uc', 'Uç (yalnız sınırsız blokta)', 'KeyF', 'F'], ['geri_al', 'Geri al (yalnız sınırsız blokta)', 'KeyZ', 'Z'], ['doldur', 'Doldur (yalnız sınırsız blokta)', 'KeyR', 'R']];
  var OK = { ArrowUp: 'ileri', ArrowDown: 'geri', ArrowLeft: 'sol', ArrowRight: 'sag', ShiftRight: 'in_' }, T = {}, H = {}, bekle = null, uyari = '';
  var ADI = { Space: 'Boşluk', Enter: 'Enter', Tab: 'Tab', Backspace: 'Silme', CapsLock: 'Caps Lock', ShiftLeft: 'Shift', ShiftRight: 'Sağ Shift', ControlLeft: 'Ctrl', ControlRight: 'Sağ Ctrl', AltLeft: 'Alt', M0: 'Sol tık', M1: 'Orta tık', M2: 'Sağ tık' };
  function kur() { var S = AYAR.tus || {}, v = {}; H = {}; L.forEach(function (e) { var s = S[e[0]]; T[e[0]] = s && /^[A-Za-z0-9]{2,20}$/.test(s.c) ? { c: s.c, a: String(s.a).slice(0, 12) } : { c: e[2], a: e[3] }; }); L.forEach(function (e) { if (v[T[e[0]].c]) T[e[0]] = { c: '', a: '-' }; else { v[T[e[0]].c] = 1; H[T[e[0]].c] = e[0]; } }); Object.keys(OK).forEach(function (k) { if (!H[k]) H[k] = OK[k]; }); }
  function yaz() { var S = {}, d = false; L.forEach(function (e) { if (T[e[0]].c !== e[2]) { S[e[0]] = T[e[0]]; d = true; } }); AYAR.tus = d ? S : null; sakla(); kur(); }
  function ver(ey, c, a) { var es = L.filter(function (e) { return T[e[0]].c === c; })[0]; if (es && es[0] !== ey) { T[es[0]] = T[ey]; uyari = es[1] + ' ile yer değiştirdi.'; } else uyari = ''; T[ey] = { c: c, a: a }; yaz(); }
  function etiket(e) { return ADI[e.code] || (/^Arrow/.test(e.code) ? { ArrowUp: 'Yukarı ok', ArrowDown: 'Aşağı ok', ArrowLeft: 'Sol ok', ArrowRight: 'Sağ ok' }[e.code] : e.key && e.key.length === 1 && e.key !== ' ' ? e.key.toLocaleUpperCase('tr') : e.code.replace(/^(Key|Digit|Numpad)/, '')); }
  var F = { yenile: function () {} };
  function dur() { bekle = null; window.removeEventListener('keydown', tusla, true); window.removeEventListener('mousedown', farele, true); window.removeEventListener('contextmenu', yut, true); }
  function yut(e) { e.preventDefault(); e.stopPropagation(); }
  function tusla(e) { yut(e); if (e.code === 'Escape' || !e.code) { uyari = ''; dur(); return F.yenile(); } if (/^(Digit\d|F\d+|Meta|ContextMenu|OS)/.test(e.code) || /^Control/.test(e.code)) { uyari = /^Digit/.test(e.code) ? '1-9 blok seçer, başka bir tuş seç.' : 'Bu tuşu tarayıcı kullanıyor, başka bir tuş seç.'; return F.yenile(); } var ey = bekle; dur(); ver(ey, e.code, etiket(e)); F.yenile(); }
  function farele(e) { if (e.target.closest && e.target.closest('[data-is="t-vazgec"]')) { return; } if (!/^(kir|koy|sec)$/.test(bekle)) { if (e.target.closest && e.target.closest('[data-is]')) return; uyari = 'Bu iş için klavyeden bir tuş seç.'; return F.yenile(); } if (e.button > 2) return; yut(e); var ey = bekle; dur(); ver(ey, 'M' + e.button, ADI['M' + e.button]); setTimeout(F.yenile, 0); }
  F.eylem = function (c) { return H[c] || ''; }; F.ad = function (ey) { return T[ey].a; }; F.kod = function (ey) { return T[ey].c; }; F.bekliyor = function () { return !!bekle; }; F.birak = function () { uyari = ''; if (bekle) dur(); };
  F.html = function () {
    return '<p class="pc-not">Değiştirmek istediğin işe dokun, sonra yeni tuşa bas.</p>' + (uyari ? '<p class="pc-not" role="status"><b>' + uyari + '</b></p>' : '') + '<ul class="pc-tusl">' + L.map(function (e) { var b = bekle === e[0]; return '<li><span>' + e[1] + '</span><button type="button" data-is="' + (b ? 't-vazgec' : 't-sec') + '" data-t="' + e[0] + '"' + (b ? ' class="on"' : '') + '>' + (b ? 'Tuşa bas…' : T[e[0]].a) + '</button></li>'; }).join('') + '</ul><p class="pc-not">Ok tuşları da yürütür. İleri tuşuna iki kez basınca da koşarsın.</p><div class="pc-sekiz"><button type="button" data-is="t-bas"' + (AYAR.tus ? '' : ' disabled') + '>Baştaki tuşlara dön</button></div>';
  };
  F.tikla = function (is, b) { // düğmeler; true: benimdi
    if (is === 't-sec') { if (bekle) dur(); bekle = b.dataset.t; uyari = ''; window.addEventListener('keydown', tusla, true); window.addEventListener('mousedown', farele, true); window.addEventListener('contextmenu', yut, true); F.yenile(); return true; }
    if (is === 't-vazgec') { dur(); F.yenile(); return true; } if (is === 't-bas') { dur(); AYAR.tus = null; sakla(); kur(); uyari = 'Bütün tuşlar baştaki hâline döndü.'; F.yenile(); return true; } return false;
  };
  kur(); return F;
}
