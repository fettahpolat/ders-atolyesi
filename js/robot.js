/* Ders Atölyesi · mBot dersi (docs/MIMARI.md 6.48)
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
    x.addEventListener('click', function (e) { if (!e.target.closest('button')) e.stopPropagation(); });
  });
  /* Tahtada düğme odaktayken boşluk ve Enter sayfa çevirmesin */
  document.querySelectorAll('.rk, .rb-sec').forEach(function (x) {
    x.addEventListener('keydown', function (e) { if (e.key === ' ' || e.key === 'Enter') e.stopPropagation(); });
  });
  var ilk = '';
  try { ilk = localStorage.getItem('da_robot') || ''; } catch (e) {}
  robotYaz(ilk);
  document.querySelectorAll('.rk').forEach(function (rk) { gorYaz(rk, rk.getAttribute('data-gor') || 'blok'); });
})();
