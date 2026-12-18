/* Dogru mu, Uydurma mi? (Dijital Dunya, Oturum 16)
   Bir asistanin emin gorunen cevaplarini ogrenci kaynakla karsilastirir.
   Butun kartlar burada yazili: internet, hesap ya da dis servis gerekmez. */
(function () {
  /* [soru, asistanin cevabi, dogru mu (1/0), kaynak, kaynagin soyledigi] */
  var K = [
    ['Türkiye’nin başkenti neresidir?', 'Türkiye’nin başkenti İstanbul’dur. Kesin!', 0, 'Sosyal Bilgiler ders kitabı', 'Türkiye’nin başkenti Ankara’dır. İstanbul en kalabalık şehrimizdir ama başkent değildir.'],
    ['Örümceğin kaç bacağı vardır?', 'Örümceklerin 8 bacağı vardır.', 1, 'Fen Bilimleri ders kitabı', 'Örümceklerin 8 bacağı vardır. Böceklerin ise 6 bacağı vardır.'],
    ['Güneş nedir?', 'Güneş bir gezegendir. Kesin!', 0, 'Fen Bilimleri ders kitabı', 'Güneş bir yıldızdır. Dünya ise Güneş’in çevresinde dolanan bir gezegendir.'],
    ['Türkiye’nin en yüksek dağı hangisidir?', 'Türkiye’nin en yüksek dağı Ağrı Dağı’dır.', 1, 'Okul atlası', 'Türkiye’nin en yüksek dağı Ağrı Dağı’dır.'],
    ['Ay kendi ışığını üretir mi?', 'Evet, Ay kendi ışığını üretir. Bu yüzden geceleri parlar.', 0, 'Fen Bilimleri ders kitabı', 'Ay kendi ışığını üretmez. Güneş’ten aldığı ışığı yansıtır.'],
    ['Penguenler nerede yaşar?', 'Penguenler Kuzey Kutbu’nda yaşar. Kesin!', 0, 'Ansiklopedi', 'Penguenler Dünya’nın güney yarısında, en çok Antarktika çevresinde yaşar. Kuzey Kutbu’nda penguen yoktur.'],
    ['Yunuslar balık mıdır?', 'Hayır. Yunuslar memelidir; yavrularını sütle besler ve nefes almak için su yüzüne çıkar.', 1, 'Fen Bilimleri ders kitabı', 'Yunuslar memeli hayvanlardır. Akciğerleriyle nefes alırlar.'],
    ['Tamamı Türkiye’de olan en uzun akarsu hangisidir?', 'Kızılırmak’tır.', 1, 'Okul atlası', 'Kızılırmak, doğduğu yerden denize döküldüğü yere kadar tamamı Türkiye’de olan en uzun akarsudur.'],
    ['Su kaç derecede kaynar?', 'Deniz seviyesinde su 100 derecede kaynar.', 1, 'Fen Bilimleri ders kitabı', 'Deniz seviyesinde saf su 100 °C’de kaynar.'],
    ['Kediler günde kaç saat uyur?', 'Kediler günde 40 saat uyur. Kaynak: Uzay Kedileri Ansiklopedisi, 2019.', 0, 'Biraz düşünmek yeter', 'Bir günde zaten 24 saat var! Kediler günde yaklaşık 12 ile 16 saat uyur. “Uzay Kedileri Ansiklopedisi” diye bir kitap da yok; asistan kaynağı uydurdu.'],
    ['Bir yılda kaç mevsim vardır?', 'Bir yılda 4 mevsim vardır: ilkbahar, yaz, sonbahar ve kış.', 1, 'Hayat Bilgisi ders kitabı', 'Bir yılda 4 mevsim vardır.'],
    ['Ankara’nın denizi var mı?', 'Evet, Ankara Karadeniz kıyısındadır. Kesin!', 0, 'Okul atlası', 'Ankara İç Anadolu’dadır ve denize kıyısı yoktur.']
  ];
  var st = document.getElementById('dm');
  var sira, i, puan, yanlis;

  function shuffle(a) { a = a.slice(); for (var x = a.length - 1; x > 0; x--) { var j = Math.floor(Math.random() * (x + 1)); var t = a[x]; a[x] = a[j]; a[j] = t; } return a; }
  function bar() { return '<div class="mbar"><span style="width:' + (i / sira.length * 100) + '%"></span></div>'; }
  function kart(k) {
    return '<div class="dsoru"><span>Soru</span>' + k[0] + '</div>' +
      '<div class="dbalon"><span class="dbot" aria-hidden="true">🤖</span><div><small>Asistan</small><p>“' + k[1] + '”</p></div></div>';
  }
  function baslat() { sira = shuffle(K); i = 0; puan = 0; yanlis = []; soru(); }
  function soru() {
    if (i >= sira.length) { sonuc(); return; }
    st.innerHTML = '<p class="mstep">Kart ' + (i + 1) + ' / ' + sira.length + '</p>' + kart(sira[i]) +
      '<p class="mq">Asistanın cevabı doğru mu, uydurma mı?</p>' +
      '<div class="mbtns"><button class="yes" data-a="1">Doğru</button><button class="no" data-a="0">Uydurma</button></div>' + bar();
  }
  function cevap(c) {
    var k = sira[i], dogru = (c === k[2]);
    if (dogru) puan++; else yanlis.push(k);
    st.innerHTML = '<p class="mstep">Kart ' + (i + 1) + ' / ' + sira.length + '</p>' + kart(k) +
      '<div class="avfb ' + (dogru ? 'd' : 'y') + '"><b>' + (dogru ? 'Bildin! ' : 'Yanıldın. ') + '</b>Asistanın cevabı ' + (k[2] ? '<b>doğru</b>.' : '<b>uydurma</b>.') + '</div>' +
      '<div class="dkaynak"><b>' + k[3] + ':</b> ' + k[4] + '</div>' +
      '<div class="mbtns"><button class="go" data-a="ileri">' + (i + 1 < sira.length ? 'Sıradaki kart' : 'Sonucu gör') + '</button></div>' + bar();
    i++;
  }
  function sonuc() {
    var uyd = K.filter(function (k) { return !k[2]; });
    st.innerHTML = '<p class="mstep">Sonuç</p><div class="mscore">' + puan + ' / ' + sira.length + '</div>' +
      '<p class="mq">' + (puan >= 10 ? 'Harika bir dedektifsin!' : puan >= 7 ? 'İyi iş! Emin görünen cevaplar bazen seni şaşırttı.' : 'Bazı kartlar zordu. Emin konuşmak doğru söylemek demek değil.') + '</p>' +
      '<p class="mstep" style="margin-top:14px">Asistanın uydurduğu cevaplar</p>' +
      '<ul class="avlist">' + uyd.map(function (k) { return '<li>' + k[1].replace(/ Kesin!/, '') + '</li>'; }).join('') + '</ul>' +
      '<div class="avpaper"><b>Kontrol Avı:</b> Bu kartlardan iki bilgi seç. Birini ders kitabında ya da atlasta, birini öğretmeninle sonu .gov.tr olan bir sitede kontrol et. Kaynakların adını bilginin yanına yaz.</div>' +
      '<div class="mbtns" style="margin-top:18px"><button class="go" data-a="bas">Yeniden oyna</button></div>';
  }
  st.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    var a = b.dataset.a;
    if (a === 'bas') baslat();
    else if (a === 'ileri') soru();
    else if (a === '1' || a === '0') cevap(+a);
  });
  baslat();
})();
