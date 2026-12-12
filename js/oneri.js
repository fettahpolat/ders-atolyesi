/* Oneri Makinesi: secilen videolara gore kategori sayip yeni video oneren oyun */
(function () {
  var KAT = { hayvan: 'Hayvan', spor: 'Spor', uzay: 'Uzay', mutfak: 'Mutfak' };
  var V = [
    ['hayvan', '🐱', 'Kedi yavrusu ilk kez kar görüyor'], ['hayvan', '🐶', 'Köpeklerin top yakalama yarışı'],
    ['hayvan', '🐼', 'Panda kızakla kayıyor'], ['hayvan', '🐧', 'Penguenler sıraya girdi'],
    ['hayvan', '🐬', 'Yunuslar topla oynuyor'], ['hayvan', '🦜', 'Konuşan papağan'],
    ['spor', '⚽', 'Haftanın en güzel 10 golü'], ['spor', '🏀', 'Yarı sahadan basket'],
    ['spor', '🏐', 'Voleybol finalinde son sayı'], ['spor', '🚴', 'Bisikletle rampa atlama'],
    ['spor', '🏊', 'Yüzme yarışında fotofiniş'], ['spor', '🥋', 'Taekwondo ile tahta kırma'],
    ['uzay', '🚀', 'Roket fırlatılıyor'], ['uzay', '🪐', 'Satürn’ün halkaları neden var?'],
    ['uzay', '🌕', 'Ay’da yürümek nasıl bir şey?'], ['uzay', '👩‍🚀', 'Astronot uzayda diş fırçalıyor'],
    ['uzay', '☄️', 'Kuyruklu yıldız geçiyor'], ['uzay', '🔭', 'Teleskopla Jüpiter’e baktık'],
    ['mutfak', '🍰', '5 dakikada bardakta kek'], ['mutfak', '🍕', 'Evde pizza yapıyoruz'],
    ['mutfak', '🍪', 'Kurabiye süsleme yarışı'], ['mutfak', '🥞', 'Krep çevirme denemesi'],
    ['mutfak', '🍓', 'Meyveli dondurma tarifi'], ['mutfak', '🧁', 'Gökkuşağı renkli kek']
  ];
  var HEDEF = 5;
  var om = document.getElementById('om');
  var izlenen, sahne, oneriTik;

  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function sayilar() {
    var n = { hayvan: 0, spor: 0, uzay: 0, mutfak: 0 };
    izlenen.forEach(function (i) { n[V[i][0]]++; });
    return n;
  }
  function sirali() {
    var n = sayilar();
    return Object.keys(n).sort(function (a, b) { return n[b] - n[a] || Math.random() - 0.5; });
  }
  function kart(i, cls, dis) {
    return '<button class="ov ' + (cls || '') + '" data-i="' + i + '"' + (dis ? ' disabled' : '') + '>' +
      '<span class="ok">' + V[i][1] + '</span><span class="ot">' + V[i][2] + '</span></button>';
  }
  function cubuklar() {
    var n = sayilar(), top = Math.max(1, izlenen.length);
    return '<div class="ovbars"><p class="mstep" style="text-align:center">Makinenin senin hakkında öğrendikleri</p>' +
      sirali().map(function (k) {
        return '<div class="ovbar"><span>' + KAT[k] + '</span><div class="mbar"><span style="width:' +
          (n[k] / top * 100) + '%"></span></div><b>' + n[k] + '</b></div>';
      }).join('') + '</div>';
  }
  function baslat() {
    izlenen = []; oneriTik = 0;
    var ilk = [];
    Object.keys(KAT).forEach(function (k) {
      var idx = []; V.forEach(function (v, i) { if (v[0] === k) idx.push(i); });
      ilk = ilk.concat(shuffle(idx).slice(0, 3));
    });
    sahne = shuffle(ilk);
    secim();
  }
  function secim() {
    var kalan = HEDEF - izlenen.length;
    om.innerHTML = '<p class="mstep">1. İzlemek istediklerini seç</p>' +
      '<p class="ovcount">' + (kalan > 0 ? 'Daha ' + kalan + ' video seç.' : 'Tamam!') + '</p>' +
      '<div class="ovgrid">' + sahne.map(function (i) {
        var iz = izlenen.indexOf(i) >= 0;
        return kart(i, iz ? 'izl' : '', iz);
      }).join('') + '</div>' +
      '<div class="mbar"><span style="width:' + (izlenen.length / HEDEF * 100) + '%"></span></div>';
  }
  function oner() {
    var sira = sirali(), n = sayilar(), sec = [];
    var kalanlar = function (k) {
      var r = []; V.forEach(function (v, i) { if (v[0] === k && izlenen.indexOf(i) < 0) r.push(i); });
      return shuffle(r);
    };
    var plan = [sira[0], sira[0], n[sira[1]] > 0 ? sira[1] : sira[0]];
    plan.forEach(function (k) {
      var aday = kalanlar(k).filter(function (i) { return sec.indexOf(i) < 0; });
      if (!aday.length) {
        for (var j = 0; j < sira.length && !aday.length; j++)
          aday = kalanlar(sira[j]).filter(function (i) { return sec.indexOf(i) < 0; });
      }
      if (aday.length) sec.push(aday[0]);
    });
    var bas = sira[0], ikinci = sira[1];
    var neden = 'Sen ' + izlenen.length + ' videonun <b>' + n[bas] + '</b> tanesinde <b>' + KAT[bas].toLowerCase() +
      '</b> videosu seçtin. Makine bundan senin en çok ' + KAT[bas].toLowerCase() + ' videolarını sevdiğini tahmin etti.';
    if (n[ikinci] > 0) neden += ' Biraz da ' + KAT[ikinci].toLowerCase() + ' sevdiğini fark etti.';
    var not = oneriTik >= 2 ? '<p class="ovnote">Fark ettin mi? Öneriler hep aynı türden geliyor. Makine sadece tıkladıklarından öğreniyor; ' +
      'başka türleri hiç göstermiyor.</p>' : '';
    om.innerHTML = '<p class="mstep">2. Makinenin önerileri</p>' +
      '<div class="ovwhy">' + neden + '</div>' +
      '<p class="mq" style="margin-top:10px">Senin için seçtikleri. Birine tıkla, izlemiş ol:</p>' +
      (sec.length ? '<div class="ovgrid">' + sec.map(function (i) { return kart(i, 'oner'); }).join('') + '</div>' : '<p class="ovnote">Bütün videoları izledin! Makinenin önerecek videosu kalmadı.</p>') + not +
      cubuklar() +
      '<p class="mtip">Makine adını, yaşını, yüzünü bilmiyor. Sadece neye tıkladığını biliyor.</p>' +
      '<div class="mbtns"><button class="go" data-a="bas">Baştan başla</button></div>';
  }
  om.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b || b.disabled) return;
    if (b.dataset.a === 'bas') { baslat(); return; }
    var i = +b.dataset.i;
    if (isNaN(i) || izlenen.indexOf(i) >= 0) return;
    izlenen.push(i);
    if (b.classList.contains('oner')) { oneriTik++; oner(); return; }
    if (izlenen.length >= HEDEF) oner(); else secim();
  });
  baslat();
})();
