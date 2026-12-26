/* Ders Atölyesi · mBot dersi (docs/MIMARI.md 6.49)
   Robot seçici: seçim html[data-robot] özniteliğine ve bu tarayıcıya (da_robot) yazılır; css/robot.css yalnız seçili robotun
   parçalarını gösterir. Kod panelinde Bloklar / Metin / Yan yana sekmesi ve "Dosya indir" düğmesi. */
(function () {
  var kok = document.documentElement;
  function robotYaz(r) {
    r = r === 'mbot2' ? 'mbot2' : 'mbot';
    kok.setAttribute('data-robot', r);
    try { localStorage.setItem('da_robot', r); } catch (e) {}
    document.querySelectorAll('button[data-rb]').forEach(function (b) {
      var on = b.dataset.rb === r;
      b.classList.toggle('on', on); b.setAttribute('aria-pressed', on);
    });
  }
  function gorYaz(rk, g) {
    rk.setAttribute('data-gor', g);
    rk.querySelectorAll('button[data-gor]').forEach(function (b) {
      var on = b.dataset.gor === g;
      b.classList.toggle('on', on); b.setAttribute('aria-pressed', on);
    });
  }
  function indir(b) {
    var el = document.getElementById(b.dataset.kaynak);
    if (!el) return;
    var a = document.createElement('a'), u = URL.createObjectURL(new Blob([el.textContent.trim() + '\n'], { type: 'text/plain' }));
    a.href = u; a.download = b.dataset.dosya;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(u); }, 2000);
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.rb) robotYaz(b.dataset.rb);
    else if (b.dataset.gor) gorYaz(b.closest('.rk'), b.dataset.gor);
    else if (b.dataset.kaynak) indir(b);
  });
  /* Tahtada koda dokunmak (kaydırmak, seçmek) sayfa çevirmesin; düğmeler belgeye ulaşır */
  document.querySelectorAll('.rk').forEach(function (x) {
    x.addEventListener('click', function (e) { if (!e.target.closest('button, a, summary')) e.stopPropagation(); });
  });
  /* Tahtada düğme odaktayken boşluk ve Enter sayfa çevirmesin */
  document.querySelectorAll('.rk, .rb-sec').forEach(function (x) {
    x.addEventListener('keydown', function (e) { if (e.key === ' ' || e.key === 'Enter') e.stopPropagation(); });
  });
  /* mBlock atölyesi (mblock.html, 6.52): seçilen projeyi indirme bağlantısına yazar, gerçek mBlock'u çerçevede açar */
  function atolye(sec) {
    var fr = document.getElementById('mb-frame'), w = document.getElementById('mb-wrap'), q = new URLSearchParams(location.search), rb = 'mbot';
    try { rb = localStorage.getItem('da_robot') || rb; } catch (e) {}
    var ops = Array.prototype.slice.call(sec.options);
    var bas = ops.filter(function (o) { return o.value === q.get('p'); })[0] ||
      ops.filter(function (o) { return o.dataset.o === q.get('oturum') && o.value.split('-')[0] === rb; })[0] || ops.filter(function (o) { return o.value.split('-')[0] === rb; })[0];
    if (bas) sec.value = bas.value;
    function yaz() {
      var o = sec.options[sec.selectedIndex], a = document.getElementById('mb-indir');
      a.href = 'mblock/proje/' + o.value + '.mblock'; a.setAttribute('download', o.value.replace('-', '-oturum-') + '.mblock');
      document.getElementById('mb-oturum').href = 'mbot-' + o.dataset.o + '.html';
    }
    function cerceve() {
      var yok = (window.daYerel && daYerel()) || !navigator.onLine;
      fr.hidden = yok; document.getElementById('mb-yok').hidden = !yok;
      if (!yok && !fr.getAttribute('src')) fr.src = 'https://ide.mblock.cc';
    }
    function tam() { w.classList.toggle('full'); }
    sec.addEventListener('change', yaz); yaz(); cerceve(); window.addEventListener('online', cerceve);
    document.getElementById('mb-tam').onclick = tam; document.getElementById('mb-tam2').onclick = tam;
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') w.classList.remove('full'); });
  }
  if (document.getElementById('mb-proje')) atolye(document.getElementById('mb-proje'));
  var ilk = '';
  try { ilk = localStorage.getItem('da_robot') || ''; } catch (e) {}
  robotYaz(ilk);
  document.querySelectorAll('.rk').forEach(function (rk) { gorYaz(rk, rk.getAttribute('data-gor') || 'blok'); });
})();
