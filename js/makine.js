/* Makineye Ogret: k-en-yakin-komsu ile basit ogrenme oyunu */
(function () {
  /* ozellikler: yenir, tatli, bitkide yetisir, yuvarlak, hayvan */
  var MEYVE = [['🍎','Elma',[1,1,1,1,0]],['🍌','Muz',[1,1,1,0,0]],['🍇','Üzüm',[1,1,1,1,0]],['🍓','Çilek',[1,1,1,0,0]],
    ['🍊','Portakal',[1,1,1,1,0]],['🍉','Karpuz',[1,1,1,1,0]],['🍐','Armut',[1,1,1,0,0]],['🍒','Kiraz',[1,1,1,1,0]],
    ['🍍','Ananas',[1,1,1,0,0]],['🥝','Kivi',[1,0,1,1,0]],['🍑','Şeftali',[1,1,1,1,0]],['🍋','Limon',[1,0,1,1,0]]];
  var DEGIL = [['⚽','Top',[0,0,0,1,0]],['🚗','Araba',[0,0,0,0,0]],['🐟','Balık',[1,0,0,0,1]],['🥕','Havuç',[1,0,1,0,0]],
    ['🍞','Ekmek',[1,0,0,0,0]],['🧀','Peynir',[1,0,0,0,0]],['🌳','Ağaç',[0,0,1,0,0]],['🐶','Köpek',[0,0,0,0,1]],
    ['🎈','Balon',[0,0,0,1,0]],['🥦','Brokoli',[1,0,1,0,0]],['🍪','Kurabiye',[1,1,0,1,0]],['🧸','Oyuncak ayı',[0,0,0,0,0]],
    ['🍩','Halka tatlı',[1,1,0,1,0]],['🐞','Uğur böceği',[0,0,0,1,1]]];
  var NT = 12, NS = 8;
  var ms = document.getElementById('ms');
  var train, test, learned, ti, si, guesses;

  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function start() {
    var m = shuffle(MEYVE), d = shuffle(DEGIL);
    train = shuffle(m.slice(0, 6).concat(d.slice(0, 6)));
    test = shuffle(m.slice(6, 10).concat(d.slice(6, 10)));
    learned = []; ti = 0; si = 0; guesses = [];
    drawTrain();
  }
  function cols() {
    var y = '', n = '';
    learned.forEach(function (l) { if (l.lab) y += l.it[0]; else n += l.it[0]; });
    return '<div class="mcols"><div class="mcol"><b>Meyve dediklerin</b><div>' + y + '</div></div>' +
      '<div class="mcol"><b>Meyve değil dediklerin</b><div>' + n + '</div></div></div>';
  }
  function bar(a, b) { return '<div class="mbar"><span style="width:' + (a / b * 100) + '%"></span></div>'; }
  function drawTrain() {
    if (ti >= NT) {
      ms.innerHTML = '<p class="mstep">Öğretme bitti</p><p class="mq" style="margin-top:12px">Makineye ' + NT +
        ' örnek gösterdin. Şimdi hiç görmediği resimleri tahmin etsin.</p>' +
        '<div class="mbtns"><button class="go" data-a="sina">Makineyi sına</button></div>' + cols();
      return;
    }
    var it = train[ti];
    ms.innerHTML = '<p class="mstep">1. Öğret · ' + (ti + 1) + ' / ' + NT + '</p>' +
      '<div class="memo">' + it[0] + '</div><div class="mname">' + it[1] + '</div>' +
      '<p class="mq">Bu bir meyve mi?</p>' +
      '<div class="mbtns"><button class="yes" data-a="e">Meyve</button><button class="no" data-a="h">Meyve değil</button></div>' +
      bar(ti, NT) + cols();
  }
  function guess(f) {
    if (!learned.length) return Math.random() < 0.5;
    var near = learned.map(function (l) {
      var dd = 0; for (var k = 0; k < f.length; k++) if (l.it[2][k] !== f[k]) dd++;
      return { d: dd + Math.random() * 0.01, lab: l.lab };
    }).sort(function (a, b) { return a.d - b.d; }).slice(0, 3);
    var yes = near.filter(function (x) { return x.lab; }).length;
    return yes * 2 > near.length;
  }
  function drawTest() {
    if (si >= NS) {
      var ok = guesses.filter(function (g) { return g.ok; }).length;
      var tip = ok >= 7 ? 'Çok iyi öğrettin! Ama bak: makine yine de bazılarında zorlanabilir.' :
        ok >= 5 ? 'Fena değil. Makine benzer resimleri karıştırdı. Tatlı ve yuvarlak olan her şey meyve mi?' :
        'Makine çok yanıldı. Öğretirken yanlış örnek verdiysen o da yanlış öğrendi.';
      ms.innerHTML = '<p class="mstep">Sonuç</p><div class="mscore">' + ok + ' / ' + NS + '</div>' +
        '<p class="mq">Makine ' + NS + ' tahminden ' + ok + ' tanesini doğru bildi.</p>' +
        '<p class="mtip">' + tip + ' Bir de bilerek birkaç örneği yanlış öğretip dene: ne olacak?</p>' +
        '<div class="mbtns"><button class="go" data-a="yeni">Baştan oyna</button></div>';
      return;
    }
    var it = test[si], g = guess(it[2]);
    ms.innerHTML = '<p class="mstep">2. Sına · ' + (si + 1) + ' / ' + NS + '</p>' +
      '<div class="memo">' + it[0] + '</div><div class="mname">' + it[1] + '</div>' +
      '<div class="mguess">Makinenin tahmini: ' + (g ? 'Meyve' : 'Meyve değil') + '</div>' +
      '<p class="mq">Makine doğru mu bildi?</p>' +
      '<div class="mbtns"><button class="yes" data-a="d" data-g="' + (g ? 1 : 0) + '">Doğru</button>' +
      '<button class="no" data-a="y" data-g="' + (g ? 1 : 0) + '">Yanlış</button></div>' + bar(si, NS);
  }
  ms.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var a = b.dataset.a;
    if (a === 'e' || a === 'h') { learned.push({ it: train[ti], lab: a === 'e' }); ti++; drawTrain(); }
    else if (a === 'sina') { drawTest(); }
    else if (a === 'd' || a === 'y') { guesses.push({ ok: a === 'd' }); si++; drawTest(); }
    else if (a === 'yeni') { start(); }
  });
  start();
})();
