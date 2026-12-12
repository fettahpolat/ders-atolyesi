/* Ders Atolyesi */

/* ---------- kopyala dugmeleri ---------- */
document.addEventListener('click', function (e) {
  var b = e.target.closest('.cbtn');
  if (!b) return;
  var el = document.getElementById(b.dataset.t);
  if (!el) return;
  var txt = el.textContent.trim();
  var done = function () {
    var old = b.textContent;
    b.textContent = 'Kopyalandı';
    b.classList.add('done');
    setTimeout(function () { b.textContent = old; b.classList.remove('done'); }, 1600);
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(txt).then(done, function () { fallback(txt, done); });
  } else { fallback(txt, done); }
});
function fallback(txt, cb) {
  var t = document.createElement('textarea');
  t.value = txt; t.style.position = 'fixed'; t.style.opacity = '0';
  document.body.appendChild(t); t.select();
  try { document.execCommand('copy'); cb(); } catch (err) {}
  document.body.removeChild(t);
}

/* ---------- tahta sunumu ---------- */
function initBoard() {
  var slides = Array.prototype.slice.call(document.querySelectorAll('.slide'));
  if (!slides.length) return;
  var i = 0, cnt = document.getElementById('cnt');
  function show(n) {
    i = Math.max(0, Math.min(slides.length - 1, n));
    slides.forEach(function (s, k) { s.classList.toggle('on', k === i); });
    if (cnt) cnt.textContent = (i + 1) + ' / ' + slides.length;
    var pb = document.getElementById('pbar');
    if (pb) pb.style.width = ((i + 1) / slides.length * 100) + '%';
    var ep = document.getElementById('eprev'), en = document.getElementById('enext');
    if (ep) ep.disabled = (i === 0);
    if (en) en.disabled = (i === slides.length - 1);
    var v = slides[i].querySelector('video');
    slides.forEach(function (s) {
      var vv = s.querySelector('video');
      if (vv && vv !== v && !vv.paused) vv.pause();
    });
    if (location.hash !== '#' + (i + 1)) history.replaceState(null, '', '#' + (i + 1));
  }
  var start = parseInt((location.hash || '').slice(1), 10);
  show(isNaN(start) ? 0 : start - 1);

  function bind(id, fn) { var el = document.getElementById(id); if (el) el.onclick = fn; }
  bind('next', function () { show(i + 1); });
  bind('prev', function () { show(i - 1); });
  bind('enext', function () { show(i + 1); });
  bind('eprev', function () { show(i - 1); });
  document.getElementById('fs').onclick = function () {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen();
  };
  document.getElementById('pr').onclick = function () { window.print(); };

  document.addEventListener('keydown', function (e) {
    if (e.target.tagName === 'INPUT') return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') { e.preventDefault(); show(i + 1); }
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); show(i - 1); }
    else if (e.key === 'Home') show(0);
    else if (e.key === 'End') show(slides.length - 1);
    else if (e.key === 'f' || e.key === 'F') document.getElementById('fs').click();
  });
  /* dokunmatik tahta: sag/sol yariya dokunma */
  window.addEventListener('hashchange', function () {
    var n = parseInt((location.hash || '').slice(1), 10);
    if (!isNaN(n) && n - 1 !== i) show(n - 1);
  });
  document.querySelector('.stage').addEventListener('click', function (e) {
    if (e.target.closest('a,button')) return;
    show(e.clientX > window.innerWidth / 2 ? i + 1 : i - 1);
  });
}

/* ---------- ogretmen bolumu ---------- */
function unpack(b64, pin) {
  var bin = atob(b64), k = new TextEncoder().encode(pin), out = new Uint8Array(bin.length);
  for (var j = 0; j < bin.length; j++) out[j] = bin.charCodeAt(j) ^ k[j % k.length];
  var txt = new TextDecoder('utf-8').decode(out);
  return txt.slice(0, 4) === 'TDO1' ? txt.slice(4) : null;
}

/* ---------- ogretmen modu (tum sayfalarda) ---------- */
function normPin(p) {
  p = String(p || '').trim().toLowerCase();
  return p.normalize ? p.normalize('NFC') : p;
}
function tkOk(pin) {
  var tk = document.body.dataset.tk;
  if (!tk || !pin) return false;
  try { return unpack(tk, normPin(pin)) === 'OK'; } catch (e) { return false; }
}
function tPin() { try { return localStorage.getItem('dp') || ''; } catch (e) { return ''; } }
function tOn() { return tkOk(tPin()); }

function paintTeacher() {
  var on = tOn();
  document.body.classList.toggle('tmode', on);
  var btn = document.getElementById('tbtn'), bdg = document.querySelector('.tbadge');
  if (btn) { btn.textContent = on ? 'Öğrenci görünümü' : 'Öğretmen'; btn.classList.toggle('on', on); }
  if (bdg) bdg.hidden = !on;
  document.querySelectorAll('.tonly').forEach(function (el) { el.hidden = !on; });
  document.dispatchEvent(new CustomEvent('tmode', { detail: on }));
}

function initTeacherBar() {
  var btn = document.getElementById('tbtn'), form = document.getElementById('tform');
  paintTeacher();
  if (!btn || !form) return;
  btn.onclick = function () {
    if (tOn()) { try { localStorage.removeItem('dp'); } catch (e) {} paintTeacher(); form.hidden = true; }
    else { form.hidden = !form.hidden; if (!form.hidden) document.getElementById('pin').focus(); }
  };
  form.onsubmit = function (e) {
    e.preventDefault();
    var inp = document.getElementById('pin'), err = document.getElementById('gerr');
    var pin = inp.value.trim();
    if (tkOk(pin)) {
      try { localStorage.setItem('dp', pin); } catch (e2) {}
      err.hidden = true; inp.value = ''; form.hidden = true; paintTeacher();
    } else { err.hidden = false; inp.value = ''; inp.focus(); }
  };
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !form.hidden) form.hidden = true;
  });
}

/* ---------- oturum baglantilari (Kahoot, video) ---------- */
var LBL = { kahoot: 'Kahoot', video: 'Video', arac: 'Araç', ek: 'Ek bağlantı' };

function linkKey(sk) { return 'dl:' + sk; }
function getLinks(sk) {
  try { return JSON.parse(localStorage.getItem(linkKey(sk)) || '{}'); } catch (e) { return {}; }
}

function initLinks() {
  var host = document.querySelector('[data-sk]');
  if (!host) return;
  var sk = host.dataset.sk;

  function paintBoard() {
    var L = getLinks(sk);
    var bar = document.querySelector('.blinks');
    if (bar) {
      var out = '';
      ['kahoot', 'video', 'arac', 'ek'].forEach(function (k) {
        if (L[k]) out += '<a class="blink" href="' + encodeURI(L[k]) +
          '" target="_blank" rel="noopener">' + LBL[k] + '</a>';
      });
      bar.innerHTML = out;
    }
    var sb = document.querySelector('.slinks');
    if (sb) {
      var o2 = '';
      ['kahoot', 'video', 'arac', 'ek'].forEach(function (k) {
        if (L[k]) o2 += '<a class="btn linkbtn" href="' + encodeURI(L[k]) +
          '" target="_blank" rel="noopener">' + LBL[k] + '</a>';
      });
      sb.innerHTML = o2;
      sb.hidden = !o2 || !document.body.classList.contains('tmode');
    }
  }
  document.addEventListener('tmode', paintBoard);
  paintBoard();

  var save = document.getElementById('lsave');
  if (!save) return;
  var L = getLinks(sk);
  document.querySelectorAll('.lfield input[data-k]').forEach(function (i) {
    i.value = L[i.dataset.k] || '';
    var lp = i.closest('[data-sk]');
    var def = lp && lp.dataset['def' + i.dataset.k.charAt(0).toUpperCase() + i.dataset.k.slice(1)];
    if (def) i.placeholder = 'Şu an: ' + def;
  });

  var msg = document.getElementById('lmsg');
  save.onclick = function () {
    var o = {}, bad = null;
    document.querySelectorAll('.lfield input[data-k]').forEach(function (i) {
      var v = i.value.trim();
      if (!v) return;
      if (!/^https?:\/\//i.test(v)) { bad = i; return; }
      o[i.dataset.k] = v;
    });
    if (bad) { msg.textContent = 'Bağlantı https:// ile başlamalı.'; msg.className = 'lmsg bad'; bad.focus(); return; }
    try { localStorage.setItem(linkKey(sk), JSON.stringify(o)); }
    catch (e) { msg.textContent = 'Kaydedilemedi.'; msg.className = 'lmsg bad'; return; }
    msg.textContent = 'Bu tarayıcıya kaydedildi.'; msg.className = 'lmsg ok';
    paintBoard();
    document.dispatchEvent(new CustomEvent('links'));
    setTimeout(function () { msg.textContent = ''; }, 3000);
  };

  var ex = document.getElementById('lexport'), out = document.getElementById('lout');
  if (ex) ex.onclick = function () {
    out.hidden = !out.hidden;
    out.value = JSON.stringify({ oturum: sk, baglantilar: getLinks(sk) }, null, 2);
    if (!out.hidden) out.select();
  };
}

/* ---------- ogretmen notu sayfasi ---------- */
function initVault() {
  var raw = document.getElementById('tdata');
  if (!raw) return;
  var packs = JSON.parse(raw.textContent);
  var gate = document.getElementById('gate'), vault = document.getElementById('vault');
  var box = document.getElementById('tncontent');
  var want = new URLSearchParams(location.search).get('o');

  function show(key, pin) {
    var h = unpack(packs[key], normPin(pin));
    box.innerHTML = h || '<p class="gerr">Bu oturum açılamadı.</p>';
  }
  function render() {
    var pin = tPin();
    if (!tkOk(pin)) { gate.hidden = false; vault.hidden = true; return; }
    gate.hidden = true; vault.hidden = false;
    var keys = Object.keys(packs);
    var pick = (want && packs[want]) ? want : (keys.length === 1 ? keys[0] : null);
    if (pick) show(pick, pin);
    vault.querySelectorAll('[data-o]').forEach(function (a) {
      a.onclick = function (e) { e.preventDefault(); show(a.dataset.o, pin); };
    });
  }
  document.addEventListener('tmode', render);
  render();
}

/* ---------- ders akisi ---------- */
function hiddenSteps(sk) {
  try { return JSON.parse(localStorage.getItem('dfs:' + sk) || '[]'); } catch (e) { return []; }
}

function initFlow() {
  var host = document.querySelector('.flow');
  if (!host) return;
  var sk = host.dataset.sk, key = 'df:' + sk;
  var steps = Array.prototype.slice.call(host.querySelectorAll('.fstep'));

  function load() {
    try { return JSON.parse(localStorage.getItem(key) || '{}'); } catch (e) { return {}; }
  }
  function save(o) { try { localStorage.setItem(key, JSON.stringify(o)); } catch (e) {} }

  function paint() {
    var done = load(), L = getLinks(sk), next = null;
    var gizli = hiddenSteps(sk), sira = 0;
    steps.forEach(function (el) {
      var k = el.dataset.k, need = el.dataset.need;
      if (gizli.indexOf(k) >= 0) { el.hidden = true; return; }
      el.hidden = false;
      sira += 1;
      var no = el.querySelector('.fno');
      if (no) no.textContent = sira;
      var go = el.querySelector('.fgo');
      var href = go.dataset.href;
      if (need && L[need]) href = L[need];
      if (href) {
        go.href = href; go.hidden = false; go.textContent = 'Aç';
        el.classList.remove('nolink');
      } else {
        go.removeAttribute('href'); go.hidden = true;
        el.classList.add('nolink');
      }
      var d = !!done[k];
      el.classList.toggle('done', d);
      if (!d && !next) { next = el; }
      el.classList.remove('now');
    });
    if (next) next.classList.add('now');
  }

  host.addEventListener('click', function (e) {
    var b = e.target.closest('.fdone');
    if (b) {
      var el = b.closest('.fstep'), o = load();
      o[el.dataset.k] = !o[el.dataset.k];
      if (!o[el.dataset.k]) delete o[el.dataset.k];
      save(o); paint(); return;
    }
    var g = e.target.closest('.fgo');
    if (g && g.getAttribute('href')) {
      var el2 = g.closest('.fstep'), o2 = load();
      o2[el2.dataset.k] = true; save(o2); setTimeout(paint, 60);
    }
    var r = e.target.closest('.freset');
    if (r) { try { localStorage.removeItem(key); } catch (er) {} paint(); }
    var ed = e.target.closest('.fedit');
    if (ed) {
      var panel = document.querySelector('.panel.tonly');
      if (document.body.classList.contains('tmode') && panel) {
        panel.scrollIntoView({ behavior: 'smooth', block: 'center' });
        panel.classList.add('flash');
        setTimeout(function () { panel.classList.remove('flash'); }, 1400);
      } else {
        var btn = document.getElementById('tbtn');
        if (btn) { btn.click(); btn.scrollIntoView({ block: 'center' }); }
      }
    }
  });

  document.addEventListener('tmode', paint);
  document.addEventListener('links', paint);
  paint();
}

/* ---------- ogrenci adim adim sayfasi ---------- */
function initSteps() {
  var cards = Array.prototype.slice.call(document.querySelectorAll('.sstep'));
  if (!cards.length) return;
  var i = 0, cnt = document.getElementById('cnt'), audio = new Audio();

  function stopAudio() {
    audio.pause();
    document.querySelectorAll('.say.on').forEach(function (b) {
      b.classList.remove('on'); b.querySelector('.sayi').textContent = '▶';
    });
  }
  function show(n) {
    stopAudio();
    i = Math.max(0, Math.min(cards.length - 1, n));
    cards.forEach(function (s, k) { s.classList.toggle('on', k === i); });
    var lbl = cards[i].querySelector('.sno');
    if (cnt) cnt.textContent = lbl ? lbl.textContent : (i + 1) + ' / ' + cards.length;
    var pb = document.getElementById('pbar');
    if (pb) pb.style.width = ((i + 1) / cards.length * 100) + '%';
    var ep = document.getElementById('eprev'), en = document.getElementById('enext');
    if (ep) ep.disabled = (i === 0);
    if (en) en.disabled = (i === cards.length - 1);
    if (location.hash !== '#' + (i + 1)) history.replaceState(null, '', '#' + (i + 1));
  }
  var start = parseInt((location.hash || '').slice(1), 10);
  show(isNaN(start) ? 0 : start - 1);

  function bind(id, fn) { var el = document.getElementById(id); if (el) el.onclick = fn; }
  bind('enext', function () { show(i + 1); });
  bind('eprev', function () { show(i - 1); });
  bind('fs', function () {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen();
  });
  bind('pr', function () { window.print(); });

  document.addEventListener('click', function (e) {
    var b = e.target.closest('.say');
    if (!b) return;
    var wasOn = b.classList.contains('on');
    stopAudio();
    if (wasOn) return;
    audio.src = b.dataset.a;
    audio.play().then(function () {
      b.classList.add('on'); b.querySelector('.sayi').textContent = '❚❚';
    }, function () {
      b.querySelector('.sayi').textContent = '▶';
      b.lastChild.textContent = ' Ses açılmadı';
    });
  });
  audio.addEventListener('ended', stopAudio);

  window.addEventListener('hashchange', function () {
    var n = parseInt((location.hash || '').slice(1), 10);
    if (!isNaN(n) && n - 1 !== i) show(n - 1);
  });
  document.addEventListener('keydown', function (e) {
    if (e.target.tagName === 'INPUT') return;
    if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); show(i + 1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); show(i - 1); }
    else if (e.key === 'f' || e.key === 'F') document.getElementById('fs').click();
  });
}

/* ---------- ogretmen paneli ---------- */
function initPanel() {
  var raw = document.getElementById('tdata'), fraw = document.getElementById('fdata');
  if (!raw || !fraw) return;
  var packs = JSON.parse(raw.textContent), meta = JSON.parse(fraw.textContent);
  var gate = document.getElementById('gate'), vault = document.getElementById('vault');
  var work = document.getElementById('pwork'), box = document.getElementById('tncontent');
  var secili = new URLSearchParams(location.search).get('o');

  function skey(s) { return 'dfs:' + s; }
  function gizli(s) { try { return JSON.parse(localStorage.getItem(skey(s)) || '[]'); } catch (e) { return []; } }
  function gizliYaz(s, a) {
    try { a.length ? localStorage.setItem(skey(s), JSON.stringify(a)) : localStorage.removeItem(skey(s)); }
    catch (e) {}
  }

  function adimlariCiz(s) {
    var m = meta[s], g = gizli(s), ul = document.getElementById('p-steps');
    ul.innerHTML = m.adimlar.map(function (a) {
      var acik = g.indexOf(a.k) < 0;
      return '<li class="ptog' + (acik ? '' : ' off') + '">' +
        '<label><input type="checkbox" data-sk="' + a.k + '"' + (acik ? ' checked' : '') + '>' +
        '<span class="ptt"><b>' + a.t + '</b><i>' + a.s + '</i></span></label></li>';
    }).join('');
  }

  function sec(s) {
    var m = meta[s];
    if (!m) return;
    secili = s;
    work.hidden = false;
    document.querySelector('.pcourses').hidden = true;
    document.getElementById('p-grade').textContent = m.ders + ' · ' + m.sinif + ' · Oturum ' + m.no;
    document.getElementById('p-title').textContent = m.baslik;
    document.getElementById('p-open').href = s + '.html';
    work.style.setProperty('--ac', m.renk);
    work.style.setProperty('--acs', m.renks);
    adimlariCiz(s);
    var L = {};
    try { L = JSON.parse(localStorage.getItem('dl:' + s) || '{}'); } catch (e) {}
    document.querySelectorAll('#p-links input[data-k]').forEach(function (i) {
      i.value = L[i.dataset.k] || '';
      var def = m['def'][i.dataset.k];
      if (def) i.placeholder = 'Şu an: ' + def;
    });
    box.innerHTML = packs[s] ? (unpack(packs[s], tPin()) || '') : '';
    history.replaceState(null, '', '?o=' + s);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function render() {
    if (!tkOk(tPin())) { gate.hidden = false; vault.hidden = true; return; }
    gate.hidden = true; vault.hidden = false;
    if (secili && meta[secili]) sec(secili);
  }

  vault.addEventListener('click', function (e) {
    var p = e.target.closest('.pick');
    if (p) { sec(p.dataset.o); return; }
    if (e.target.closest('#p-close')) {
      work.hidden = true;
      document.querySelector('.pcourses').hidden = false;
      history.replaceState(null, '', location.pathname);
      return;
    }
    if (e.target.closest('#p-allon')) {
      gizliYaz(secili, []); adimlariCiz(secili);
      document.getElementById('p-smsg').textContent = 'Tüm adımlar açık.';
      setTimeout(function () { document.getElementById('p-smsg').textContent = ''; }, 2500);
      return;
    }
    if (e.target.closest('#p-reset')) {
      try { localStorage.removeItem(skey(secili)); localStorage.removeItem('df:' + secili); } catch (er) {}
      adimlariCiz(secili);
      document.getElementById('p-smsg').textContent = 'Varsayılana döndü.';
      setTimeout(function () { document.getElementById('p-smsg').textContent = ''; }, 2500);
      return;
    }
    if (e.target.closest('#lsave')) {
      var o = {}, bad = null;
      document.querySelectorAll('#p-links input[data-k]').forEach(function (i) {
        var v = i.value.trim();
        if (!v) return;
        if (!/^https?:\/\//i.test(v)) { bad = i; return; }
        o[i.dataset.k] = v;
      });
      var msg = document.getElementById('lmsg');
      if (bad) { msg.textContent = 'Bağlantı https:// ile başlamalı.'; msg.className = 'lmsg bad'; bad.focus(); return; }
      try { localStorage.setItem('dl:' + secili, JSON.stringify(o)); }
      catch (er) { msg.textContent = 'Kaydedilemedi.'; msg.className = 'lmsg bad'; return; }
      msg.textContent = 'Kaydedildi.'; msg.className = 'lmsg ok';
      setTimeout(function () { msg.textContent = ''; }, 2500);
      return;
    }
    if (e.target.closest('#lexport')) {
      var out = document.getElementById('lout');
      var cur = {};
      try { cur = JSON.parse(localStorage.getItem('dl:' + secili) || '{}'); } catch (er) {}
      out.hidden = !out.hidden;
      out.value = JSON.stringify({ oturum: secili, baglantilar: cur, kapali_adimlar: gizli(secili) }, null, 2);
      if (!out.hidden) out.select();
    }
  });

  vault.addEventListener('change', function (e) {
    var cb = e.target.closest('#p-steps input[type=checkbox]');
    if (!cb) return;
    var g = gizli(secili), k = cb.dataset.sk, i = g.indexOf(k);
    if (cb.checked) { if (i >= 0) g.splice(i, 1); } else if (i < 0) { g.push(k); }
    gizliYaz(secili, g);
    cb.closest('.ptog').classList.toggle('off', !cb.checked);
    var msg = document.getElementById('p-smsg');
    msg.textContent = 'Kaydedildi.'; msg.className = 'lmsg ok';
    setTimeout(function () { msg.textContent = ''; }, 2000);
  });

  document.addEventListener('tmode', render);
  render();
}
