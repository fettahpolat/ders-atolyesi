/* Yapay Zeka Avi: gunluk hayattaki aletlerde yapay zeka var mi yok mu */
(function () {
  var K = [
    ['📱', 'Telefonun kilidini yüzünle açması', 1, 'Yüzündeki noktaları ölçüp seni tanımayı öğrenmiş.'],
    ['▶️', 'YouTube’un sıradaki videoyu seçmesi', 1, 'İzlediklerine bakıp beğeneceğin videoyu tahmin ediyor.'],
    ['🗣️', '“Yarın hava nasıl?” sorusuna cevap veren asistan', 1, 'Sesini yazıya çevirip ne istediğini tahmin ediyor.'],
    ['🗺️', 'Haritanın trafiğe göre yolu değiştirmesi', 1, 'Binlerce arabanın hızından öğrenip en hızlı yolu tahmin ediyor.'],
    ['📷', 'Fotoğraftaki yazıyı Türkçeye çeviren uygulama', 1, 'Harfleri tanıyor ve cümlenin anlamını tahmin ediyor.'],
    ['⌨️', 'Telefonda yazarken sıradaki kelimenin önerilmesi', 1, 'Daha önce yazdıklarından sıradaki kelimeyi tahmin ediyor.'],
    ['📧', 'Gereksiz e-postaları kendiliğinden ayıran posta kutusu', 1, 'Milyonlarca e-postadan öğrenip hangisinin gereksiz olduğunu tahmin ediyor.'],
    ['🧮', 'Hesap makinesi', 0, 'Hep aynı kuralla toplar. Öğrenmez, tahmin etmez. 2 + 2 her zaman 4.'],
    ['💡', 'Duvardaki ışık düğmesi', 0, 'Basınca yanar, basınca söner. Hiçbir şey öğrenmez.'],
    ['⏰', 'Her sabah 7’de çalan alarm', 0, 'Sen saati kurdun, o sadece bekliyor. Tahmin yok.'],
    ['🚗', 'Kumandalı oyuncak araba', 0, 'Arabayı sen yönetiyorsun. Kendi kararını vermiyor.'],
    ['🔦', 'Hareket edince yanan merdiven lambası', 0, 'Sadece hareketi algılıyor. Seni tanımıyor, öğrenmiyor.']
  ];
  var av = document.getElementById('av');
  var sira, i, puan, yanlis;

  function shuffle(a) { a = a.slice(); for (var x = a.length - 1; x > 0; x--) { var j = Math.floor(Math.random() * (x + 1)); var t = a[x]; a[x] = a[j]; a[j] = t; } return a; }
  function bar() { return '<div class="mbar"><span style="width:' + (i / sira.length * 100) + '%"></span></div>'; }
  function baslat() { sira = shuffle(K); i = 0; puan = 0; yanlis = []; soru(); }
  function soru() {
    if (i >= sira.length) { sonuc(); return; }
    var k = sira[i];
    av.innerHTML = '<p class="mstep">Kart ' + (i + 1) + ' / ' + sira.length + '</p>' +
      '<div class="memo">' + k[0] + '</div><div class="mname">' + k[1] + '</div>' +
      '<p class="mq">Bunda yapay zekâ var mı?</p>' +
      '<div class="mbtns"><button class="yes" data-a="1">Yapay zekâ var</button>' +
      '<button class="no" data-a="0">Yapay zekâ yok</button></div>' + bar();
  }
  function cevap(c) {
    var k = sira[i], dogru = (c === k[2]);
    if (dogru) puan++; else yanlis.push(k);
    av.innerHTML = '<p class="mstep">Kart ' + (i + 1) + ' / ' + sira.length + '</p>' +
      '<div class="memo">' + k[0] + '</div><div class="mname">' + k[1] + '</div>' +
      '<div class="avfb ' + (dogru ? 'd' : 'y') + '"><b>' + (dogru ? 'Doğru! ' : 'Yanıldın. ') +
      (k[2] ? 'Yapay zekâ var.' : 'Yapay zekâ yok.') + '</b> ' + k[3] + '</div>' +
      '<div class="mbtns"><button class="go" data-a="ileri">' + (i + 1 < sira.length ? 'Sıradaki kart' : 'Sonucu gör') + '</button></div>' + bar();
    i++;
  }
  function sonuc() {
    var var_ = K.filter(function (k) { return k[2]; });
    av.innerHTML = '<p class="mstep">Sonuç</p><div class="mscore">' + puan + ' / ' + sira.length + '</div>' +
      '<p class="mq">' + (puan >= 10 ? 'Harika bir avcısın!' : puan >= 7 ? 'İyi iş! Birkaç kart seni şaşırttı.' : 'Bazı kartlar zordu. Kuralı hatırla: öğreniyor ve tahmin ediyor mu?') + '</p>' +
      '<p class="mstep" style="margin-top:14px">İçinde yapay zekâ olanlar</p>' +
      '<ul class="avlist">' + var_.map(function (k) { return '<li>' + k[0] + ' ' + k[1] + '</li>'; }).join('') + '</ul>' +
      '<div class="avpaper"><b>Şimdi kâğıdına yaz:</b> Evinde kullandığın 3 görünmez asistan. Her birinin yanına neyi öğrendiğini yaz: sesimi, yüzümü, izlediklerimi...</div>' +
      '<div class="mbtns" style="margin-top:18px"><button class="go" data-a="bas">Yeniden oyna</button></div>';
  }
  av.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    var a = b.dataset.a;
    if (a === 'bas') baslat();
    else if (a === 'ileri') soru();
    else if (a === '1' || a === '0') cevap(+a);
  });
  baslat();
})();
