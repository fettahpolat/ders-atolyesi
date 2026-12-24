/* Ders Atölyesi · Fotoğraf kırpma penceresi (js/profil.js ve js/ogrenci.js ortak kullanır)
   daFotoKirp(dosya, kaydet, hata): dosyayı denetler, pencereyi açar; "Kırp ve kaydet"te kaydet(dataURL) çağrılır (Promise döner:
   başarılıysa pencere kapanır, hata olursa iletisi pencerede yazar). Çıktı 256x256 JPEG, en çok 150 KB. */
function daFotoKirp(f, kaydet, hata) {
  if (!/^image\/(jpeg|png|webp)$/.test(f.type)) { hata('JPG, PNG ya da WEBP bir fotoğraf seç.'); return; }
  if (f.size > 15 * 1024 * 1024) { hata('Fotoğraf 15 MB\'tan küçük olmalı.'); return; }
  var url = URL.createObjectURL(f), img = new Image();
  img.onload = function () { daKirpPencere(img, url, kaydet); };
  img.onerror = function () { URL.revokeObjectURL(url); hata('Fotoğraf açılamadı.'); };
  img.src = url;
}

/* Kırpma penceresi: fotoğraf sürüklenir, kaydırıcı ya da tekerlekle yakınlaşır; daire içindeki kare kaydedilir */
function daKirpPencere(img, url, kaydet) {
  var G = 300, CIKTI = 256;
  var ort = document.createElement('div');
  ort.className = 'pf-kirp-ort';
  ort.innerHTML = '<div class="pf-kirp" role="dialog" aria-modal="true" aria-label="Fotoğrafı kırp"><h3>Fotoğrafı kırp</h3>' +
    '<p class="note">Fotoğrafı sürükleyerek ortala, kaydırıcıyla yakınlaştır.</p>' +
    '<div class="pf-kirp-alan"><canvas width="' + G + '" height="' + G + '"></canvas><span class="pf-kirp-daire"></span></div>' +
    '<label class="pf-zoom">Yakınlaştır <input type="range" min="1" max="4" step="0.01" value="1"></label>' +
    '<div class="ad-duzen" style="justify-content:flex-end"><button class="btn" type="button" data-k="vazgec">Vazgeç</button>' +
    '<button class="btn" type="button" data-k="dondur">Döndür ⟳</button>' +
    '<button class="btn primary" type="button" data-k="kaydet">Kırp ve kaydet</button></div><p class="pf-msg" hidden></p></div>';
  document.body.appendChild(ort);
  var cv = ort.querySelector('canvas'), cx = cv.getContext('2d'), zoom = ort.querySelector('input[type=range]');
  var aci = 0, z = 1, x = 0, y = 0; // x,y: fotoğraf merkezinin alan merkezinden kayması (piksel)
  function boyut() { var d = aci % 180 !== 0; return { w: d ? img.height : img.width, h: d ? img.width : img.height }; }
  function temel() { var b = boyut(); return Math.max(G / b.w, G / b.h); }
  function sinirla() {
    var b = boyut(), o = temel() * z, mx = Math.max(0, (b.w * o - G) / 2), my = Math.max(0, (b.h * o - G) / 2);
    x = Math.max(-mx, Math.min(mx, x)); y = Math.max(-my, Math.min(my, y));
  }
  function ciz2(c, boy) {
    var k = boy / G, o = temel() * z * k;
    c.save(); c.fillStyle = '#fff'; c.fillRect(0, 0, boy, boy);
    c.translate(boy / 2 + x * k, boy / 2 + y * k); c.rotate(aci * Math.PI / 180);
    c.drawImage(img, -img.width * o / 2, -img.height * o / 2, img.width * o, img.height * o);
    c.restore();
  }
  function yenile() { sinirla(); ciz2(cx, G); }
  yenile();
  var surukle = null;
  cv.addEventListener('pointerdown', function (e) { surukle = { x: e.clientX, y: e.clientY }; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', function (e) {
    if (!surukle) return;
    var k = G / (cv.getBoundingClientRect().width || G); x += (e.clientX - surukle.x) * k; y += (e.clientY - surukle.y) * k; surukle = { x: e.clientX, y: e.clientY }; yenile();
  });
  cv.addEventListener('pointerup', function () { surukle = null; });
  cv.addEventListener('pointercancel', function () { surukle = null; });
  cv.addEventListener('wheel', function (e) {
    e.preventDefault(); z = Math.max(1, Math.min(4, z * (e.deltaY < 0 ? 1.08 : 1 / 1.08))); zoom.value = z; yenile();
  }, { passive: false });
  zoom.addEventListener('input', function () { z = +zoom.value; yenile(); });
  function kapat() { URL.revokeObjectURL(url); ort.remove(); document.removeEventListener('keydown', tus); }
  function tus(e) { if (e.key === 'Escape') kapat(); }
  document.addEventListener('keydown', tus);
  ort.addEventListener('click', function (e) {
    if (e.target === ort) { kapat(); return; }
    var b = e.target.closest('button[data-k]');
    if (!b) return;
    if (b.dataset.k === 'vazgec') { kapat(); return; }
    if (b.dataset.k === 'dondur') { aci = (aci + 90) % 360; x = 0; y = 0; yenile(); return; }
    var c2 = document.createElement('canvas'); c2.width = c2.height = CIKTI;
    ciz2(c2.getContext('2d'), CIKTI);
    var q = 0.88, veri = c2.toDataURL('image/jpeg', q);
    while (veri.length > 150000 && q > 0.4) { q -= 0.1; veri = c2.toDataURL('image/jpeg', q); }
    var m = ort.querySelector('.pf-msg');
    b.disabled = true;
    m.hidden = true;
    Promise.resolve(kaydet(veri)).then(kapat, function (x2) {
      b.disabled = false; m.textContent = (x2 && x2.message) || 'Fotoğraf kaydedilemedi.'; m.className = 'pf-msg hata'; m.hidden = false;
    });
  });
}
