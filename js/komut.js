/* Komut Ustasi (Dijital Dunya, Oturum 15)
   8 turda en acik komutu sec; sonra Komut Kurucu ile dort parcali komut kur.
   Cevaplar onceden yazilmistir: internet, hesap ya da dis servis gerekmez. */
(function () {
  /* [istek, [[komut, makinenin cevabi, not], ...], dogru komuttaki parcalar]; dogru komutun sirasi DOGRU listesinde */
  var TUR = [
    ['5 yaşındaki kardeşin için kısa bir uyku masalı istiyorsun.', [
      ['5 yaşındaki kardeşim için 3 cümlelik, mutlu sonlu bir tavşan masalı yaz.', 'Pofuduk tavşan havucunu kaybetmiş. Arkadaşı sincap onu bulmasına yardım etmiş. İkisi havucu paylaşıp mutlu olmuş.', 'Ne, konu, kimin için ve nasıl: dördü de var.'],
      ['Masal yaz.', 'Bir zamanlar uzak bir krallıkta yaşlı bir kral varmış. Kralın yedi oğlu, her oğlunun yedi atı varmış… (sayfalarca sürüyor)', 'Ne istediğin belli ama konusu, kimin için ve ne uzunlukta olduğu yok.'],
      ['Tavşan masalı yaz.', 'Ormanın derinliklerinde yaşayan tavşanların beslenme alışkanlıkları ve yuva yapma yöntemleri üzerine uzun bir masal…', 'Konu var ama kimin için ve ne kadar olacağı yok. 5 yaşına uzun ve zor.']
    ], ['masal yaz', 'tavşan', '5 yaşındaki kardeşim', '3 cümle, mutlu sonlu']],
    ['Fen ödevin için suyun döngüsünü anlamak istiyorsun.', [
      ['Suyu anlat.', 'Su, iki hidrojen ve bir oksijen atomundan oluşan, 0 derecede donan, 100 derecede kaynayan bir maddedir…', 'Konu çok geniş. Döngüyü istediğini söylemedin.'],
      ['4. sınıf öğrencisine suyun döngüsünü 4 kısa adımda anlat.', '1. Güneş suyu ısıtır, su buhar olur. 2. Buhar yükselip soğur, bulut olur. 3. Bulut ağırlaşınca yağmur yağar. 4. Su derelerden denize döner.', 'Dört parça da var: anlat, suyun döngüsü, 4. sınıf öğrencisi, 4 kısa adım.'],
      ['Su.', 'Su hakkında ne bilmek istiyorsun? İçmek mi, yüzmek mi, kimyası mı?', 'Tek kelime komut değildir. Makine ne istediğini soruyor.']
    ], ['anlat', 'suyun döngüsü', '4. sınıf öğrencisi', '4 kısa adım']],
    ['En yakın arkadaşının doğum günü kartına bir mesaj yazmak istiyorsun.', [
      ['Doğum günü yaz.', 'Doğum günü, bir kişinin doğduğu günün yıl dönümüdür. İnsanlar bu günü farklı şekillerde kutlar.', 'Makine sözlük gibi tanım yazdı. Kart için olduğunu söylemedin.'],
      ['Bir şey yaz.', 'Neyle ilgili yazayım? Bir tarif mi, bir şiir mi, hava durumu mu?', 'Çok belirsiz. Makine tahmin bile edemedi.'],
      ['En yakın arkadaşımın doğum günü kartı için 2 cümlelik, eğlenceli bir mesaj yaz.', 'İyi ki doğdun! Bu yıl da birlikte bol bol gülelim, pastanın en büyük dilimi senin!', 'Ne, konu, kimin için ve nasıl: dördü de var.']
    ], ['mesaj yaz', 'doğum günü kartı', 'en yakın arkadaşım', '2 cümle, eğlenceli']],
    ['Resim makinesinden kitabının kapağı için bir resim istiyorsun.', [
      ['Ejderha çiz.', '(Karanlık bir mağarada, korkutucu kırmızı gözlü bir ejderha.)', 'Konu var ama nasıl olacağını söylemediğin için makine kendisi seçti.'],
      ['Çocuk kitabı kapağı için gündüz, dağların üstünde uçan sevimli yeşil bir ejderhayı renkli çiz.', '(Güneşli dağların üstünde gülümseyen, sevimli yeşil bir ejderha.)', 'Tarif açık: ne, nerede, ne zaman, nasıl ve kimin için.'],
      ['Resim yap.', '(Beyaz bir duvarın önünde tahta bir sandalye.)', 'Makine her şeyi kendisi seçti. Senin istediğinle ilgisi yok.']
    ], ['çiz', 'yeşil ejderha', 'çocuk kitabı kapağı', 'sevimli, renkli, gündüz']],
    ['7 yaşındaki kardeşin çarpmayı öğrenmekte zorlanıyor.', [
      ['Matematik.', 'Matematik; sayılar, şekiller ve ölçülerle ilgilenen bilimdir. Hangi konuyu merak ediyorsun?', 'Tek kelime. Makine ne istediğini anlamadı.'],
      ['Çarpmayı anlat.', 'Çarpma, bir sayının tekrarlı toplanmasıdır. Değişme, birleşme ve dağılma özellikleri vardır…', 'Konu var ama kimin için olduğu yok. 7 yaşına çok zor anlattı.'],
      ['7 yaşındaki kardeşime çarpmayı şeker örneğiyle, kısa ve kolay anlat.', '3 tabağın var, her tabakta 2 şeker. 2 + 2 + 2 = 6. Bunun kısa yolu: 3 × 2 = 6!', 'Ne, konu, kimin için ve nasıl: dördü de var.']
    ], ['anlat', 'çarpma', '7 yaşındaki kardeşim', 'şeker örneğiyle, kısa ve kolay']],
    ['Hikâyende bir kahraman olsun istiyorsun.', [
      ['Benim adım Ayşe Yılmaz, Halkalı’daki okulda okuyorum. Beni hikâyeye kahraman yap.', '(Bir hikâye geliyor ama gerçek adın ve okulun artık bir yerde kayıtlı olabilir.)', 'Komuta gerçek adını ve okulunu yazdın. Komuta kişisel bilgi yazılmaz.'],
      ['Adı Yıldız olan meraklı bir çocuğun okulda geçen 4 cümlelik hikâyesini yaz.', 'Yıldız o sabah sınıfta kapağı kilitli küçük bir kutu buldu. Kutunun üstünde “Beni aç” yazıyordu. Anahtarı kütüphanede, bir kitabın içinde buldu. Kutudan sınıfın yeni akvaryum balığı için yem çıktı!', 'Açık bir komut ve hiçbir kişisel bilgi yok. Kahramana uydurma bir ad verdin.'],
      ['Kahraman yap.', 'Hangi kahraman? Süper kahraman mı, masal kahramanı mı?', 'Çok belirsiz.']
    ], ['hikâye yaz', 'Yıldız adlı meraklı çocuk', '', '4 cümle, okulda']],
    ['Makine çok uzun bir cevap verdi. Kısaltmak istiyorsun.', [
      ['Yanlış!', 'Özür dilerim, neyi yanlış yaptım? Biraz daha açıklar mısın?', 'Neyin yanlış olduğunu söylemedin.'],
      ['Tekrar yaz.', '(Yine aynı uzunlukta yazdı.)', 'Neyi değiştirmesi gerektiğini söylemedin.'],
      ['Bunu 3 kısa cümleye indir ve kolay kelimeler kullan.', '(Kısa ve kolay hâli geldi.)', 'Sor, bak, düzelt: ne istediğini açıkça söyledin.']
    ], ['kısalt', 'önceki cevap', '', '3 kısa cümle, kolay kelimeler']],
    ['Sınıf arkadaşlarına sormak için kolay bir bilmece istiyorsun.', [
      ['4. sınıf öğrencileri için cevabı bir hayvan olan, kısa ve kolay bir bilmece yaz.', 'Uzun boynum var, yaprak yerim, Afrika’da gezerim. Ben kimim? (Zürafa)', 'Ne, konu, kimin için ve nasıl: dördü de var.'],
      ['Bilmece.', 'Bilmece, bir şeyin adını söylemeden onu anlatan bir söz oyunudur.', 'Makine tanım yazdı. Bilmece istediğini söylemedin.'],
      ['Hayvan bilmecesi sor.', 'Zebraya benzerim ama zürafa akrabasıyım, Kongo ormanlarında yaşarım. Ben kimim? (Okapi)', 'Konu var ama kimin için olduğu yok. Çok zor bir bilmece geldi.']
    ], ['bilmece yaz', 'bir hayvan', '4. sınıf öğrencileri', 'kısa ve kolay']]
  ];
  var DOGRU = [0, 1, 2, 1, 2, 1, 2, 0];
  var ETK = ['NE?', 'KONU?', 'KİMİN İÇİN?', 'NASIL?'];

  var KUR = [
    { k: 'kim', b: 'KİMİN İÇİN?', o: ['5 yaşındaki kardeşim için', 'sınıf arkadaşlarım için', 'dedem için', 'kendim için'] },
    { k: 'konu', b: 'KONU?', o: ['bir tavşan hakkında', 'uzay hakkında', 'yağmur hakkında', 'dostluk hakkında'] },
    { k: 'nasil', b: 'NASIL?', o: ['3 cümlelik', 'komik', 'renkli', 'kolay anlaşılır'] },
    { k: 'ne', b: 'NE?', o: ['bir masal yaz', 'bir şiir yaz', 'bir resim yap', 'bir açıklama yaz'] }
  ];
  var EKSIK = {
    ne: 'Ne istediğini seç: masal mı, şiir mi, resim mi?',
    konu: 'Konuyu eklersen makine neyi anlatacağını bilir.',
    kim: 'Kimin için olduğunu eklersen makine ona göre yazar.',
    nasil: 'Nasıl olacağını eklersen uzunluğu ve şekli sen seçmiş olursun.'
  };

  var st = document.getElementById('ku');
  var sira, i, puan, kur = {};

  function shuffle(a) { a = a.slice(); for (var x = a.length - 1; x > 0; x--) { var j = Math.floor(Math.random() * (x + 1)); var t = a[x]; a[x] = a[j]; a[j] = t; } return a; }
  function bar() { return '<div class="mbar"><span style="width:' + (i / TUR.length * 100) + '%"></span></div>'; }
  function baslat() {
    sira = TUR.map(function (t, r) { return { istek: t[0], s: shuffle(t[1].map(function (o, n) { return o.concat([n === DOGRU[r]]); })), p: t[2] }; });
    i = 0; puan = 0; tur();
  }
  function tur() {
    if (i >= sira.length) { sonuc(); return; }
    var t = sira[i];
    st.innerHTML = '<p class="mstep">Tur ' + (i + 1) + ' / ' + sira.length + '</p>' +
      '<div class="kistek">' + t.istek + '</div><p class="mq">Hangi komut en açık?</p>' +
      '<div class="kopts">' + t.s.map(function (o, n) { return '<button type="button" class="kopt" data-n="' + n + '">“' + o[0] + '”</button>'; }).join('') + '</div>' + bar();
  }
  function cevap(n) {
    var t = sira[i], dogru = t.s[n][3];
    if (dogru) puan++;
    var h = '<p class="mstep">Tur ' + (i + 1) + ' / ' + sira.length + '</p><div class="kistek">' + t.istek + '</div>' +
      '<div class="avfb ' + (dogru ? 'd' : 'y') + '"><b>' + (dogru ? 'Doğru seçim!' : 'Bu komut belirsiz kaldı.') + '</b> Makinenin üç komuta verdiği cevaplara bak:</div>' +
      t.s.map(function (o, m) {
        return '<div class="kans' + (o[3] ? ' iyi' : '') + (m === n ? ' sen' : '') + '"><b>' + (m === n ? 'Senin seçimin: ' : '') + '“' + o[0] + '”</b>' +
          '<p class="kcev">' + o[1] + '</p><p class="knot">' + o[2] + '</p>' +
          (o[3] ? '<div class="ketk">' + t.p.map(function (p, j) { return p ? '<span><i>' + ETK[j] + '</i> ' + p + '</span>' : ''; }).join('') + '</div>' : '') + '</div>';
      }).join('') +
      '<div class="mbtns" style="margin-top:14px"><button class="go" data-a="ileri">' + (i + 1 < sira.length ? 'Sıradaki tur' : 'Sonucu gör') + '</button></div>';
    i++;
    st.innerHTML = h + bar();
    st.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function sonuc() {
    st.innerHTML = '<p class="mstep">Sonuç</p><div class="mscore">' + puan + ' / ' + sira.length + '</div>' +
      '<p class="mq">' + (puan >= 7 ? 'Tam bir komut ustasısın!' : puan >= 5 ? 'İyi iş! Dört parçayı hatırla: ne, konu, kimin için, nasıl.' : 'Bazı turlar zordu. Açık komutta dört parça olur: ne, konu, kimin için, nasıl.') + '</p>' +
      '<div class="avpaper"><b>Kâğıdına yaz:</b> Puanın ve seni en çok şaşırtan tur.</div>' +
      '<div class="mbtns" style="margin-top:18px"><button class="go" data-a="kurucu">Komut Kurucu</button><button data-a="bas">Yeniden oyna</button></div>';
  }
  function kurucu() {
    var dolu = KUR.filter(function (s) { return kur[s.k] !== undefined; });
    var cumle = KUR.filter(function (s) { return kur[s.k] !== undefined; }).map(function (s) { return s.o[kur[s.k]]; }).join(' ');
    var eksik = KUR.filter(function (s) { return kur[s.k] === undefined; });
    var yildiz = '';
    for (var n = 0; n < 4; n++) yildiz += n < dolu.length ? '★' : '☆';
    st.innerHTML = '<p class="mstep">Komut Kurucu</p><p class="mq">Dört sıradan birer parça seç. Her parça bir yıldız yakar.</p>' +
      KUR.map(function (s) {
        return '<div class="rrow"><b>' + s.b + '</b><div class="rchips">' + s.o.map(function (o, n) {
          return '<button type="button" class="rchip' + (kur[s.k] === n ? ' on' : '') + '" data-kk="' + s.k + '" data-v="' + n + '">' + o + '</button>';
        }).join('') + '</div></div>';
      }).join('') +
      '<div class="kyildiz" aria-label="' + dolu.length + ' yıldız">' + yildiz + '</div>' +
      '<div class="kkomut">' + (cumle ? '“' + cumle.charAt(0).toUpperCase() + cumle.slice(1) + '.”' : 'Komutun burada görünecek.') + '</div>' +
      (eksik.length ? '<p class="rnote">' + EKSIK[eksik[0].k] + '</p>' : '<div class="avfb d"><b>Harika!</b> Bu komut açık. Kâğıdına yaz, sonra bir resim için ikinci bir komut kur.</div>') +
      '<p class="rnote">Komutlara gerçek adını, adresini ya da okulunu yazmıyoruz.</p>' +
      '<div class="mbtns"><button data-a="temizle">Temizle</button><button data-a="bas">Turlara dön</button></div>';
  }
  st.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.n !== undefined) { cevap(+b.dataset.n); return; }
    if (b.dataset.kk) { var v = +b.dataset.v; kur[b.dataset.kk] = kur[b.dataset.kk] === v ? undefined : v; kurucu(); return; }
    var a = b.dataset.a;
    if (a === 'ileri') tur();
    else if (a === 'bas') baslat();
    else if (a === 'kurucu') kurucu();
    else if (a === 'temizle') { kur = {}; kurucu(); }
  });
  baslat();
})();
