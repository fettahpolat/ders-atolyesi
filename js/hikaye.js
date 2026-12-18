/* Hikaye Makinesi (Dijital Dunya, Oturum 14)
   Ogrenci dort parca secer, makine kaliplardan bir taslak yazar ve bilerek bir hata yapar.
   Ogrenci hatayi bulur, duzeltir, kendi cumlesini ve basligini ekler. Hicbir sey kaydedilmez. */
(function () {
  var KAH = [
    { id: 'bip', t: 'meraklı robot', ad: 'Bip', gen: "Bip'in" },
    { id: 'pamuk', t: 'tembel kedi', ad: 'Pamuk', gen: "Pamuk'un" },
    { id: 'tontis', t: 'küçük dinozor', ad: 'Tontiş', gen: "Tontiş'in" },
    { id: 'minik', t: 'cesur karınca', ad: 'Minik', gen: "Minik'in" }
  ];
  var YER = [
    { id: 'uzay', t: 'uzay istasyonu', loc: 'uzay istasyonunda', ic: 'Pencereden yıldızlar pırıl pırıl görünürmüş.' },
    { id: 'orman', t: 'büyülü orman', loc: 'büyülü bir ormanda', ic: 'Ağaçların yaprakları rüzgârda şarkı söyler gibi hışırdarmış.' },
    { id: 'kutuphane', t: 'okul kütüphanesi', loc: 'okul kütüphanesinde', ic: 'Raflarda yüzlerce renkli kitap sıra sıra dizilirmiş.' },
    { id: 'deniz', t: 'deniz altı', loc: 'deniz altında', ic: 'Renkli balıklar mercanların arasında saklambaç oynarmış.' }
  ];
  var SOR = [
    { id: 'yol', t: 'yolunu kaybediyor',
      a: ['{A} bir gün keşfe çıkmış ama dönüş yolunu bulamamış.', 'Her yer birbirine benziyormuş.'],
      c: '{A} yol boyunca bıraktığı küçük taşları hatırlamış ve onları takip ederek evine dönmüş.' },
    { id: 'top', t: 'topu kayboluyor',
      a: ['{G} en sevdiği top bir sabah ortadan kaybolmuş.', 'Her yere bakmış ama bir türlü bulamamış.'],
      c: 'Sonunda topun eski bir kutunun arkasına yuvarlandığını görmüş.' },
    { id: 'kus', t: 'arkadaşıyla küsüyor',
      a: ['{A} en yakın arkadaşı Zıpzıp ile küsmüş.', 'İkisi de önce özür dilemek istemiyormuş.'],
      c: '{A} cesaretini toplamış, Zıpzıp’ın yanına gidip “Özür dilerim” demiş.' },
    { id: 'firtina', t: 'fırtına çıkıyor',
      a: ['Bir gün büyük bir fırtına çıkmış.', '{A} çok korkmuş.'],
      c: '{A} arkadaşlarıyla güvenli bir yere sığınmış ve fırtına geçene kadar birbirlerine fıkra anlatmışlar.' }
  ];
  var SON = [
    { id: 'mutlu', t: 'mutlu son', s: 'O günden sonra {A} her sabah gülümseyerek uyanmış.' },
    { id: 'surpriz', t: 'sürpriz son', s: 'Ama asıl sürpriz kapıda bekliyormuş: herkes ona kocaman bir parti hazırlamış!' },
    { id: 'komik', t: 'komik son', s: 'Sevincinden öyle bir zıplamış ki şapkası uçup bir kuşun yuvasına konmuş.' }
  ];
  var IPUCU = {
    ad: 'İpucu: Kahramanın adına dikkat et. Hikâyenin bir yerinde ad değişiyor.',
    zaman: 'İpucu: Gece mi, gündüz mü? Bir cümle kendisiyle çelişiyor.',
    tekrar: 'İpucu: Bir cümle hikâyede iki kez yazılmış.',
    yer: 'İpucu: Hikâye nerede geçiyordu? Bir cümlede yer karışmış.'
  };
  var ACIK = {
    ad: 'Makine kahramanın adını karıştırdı. Makine anlamı bilmez, sıradaki kelimeyi tahmin eder; bazen yanlış adı seçer.',
    zaman: 'Gece güneş tepede parlamaz. Makine güzel cümle kurdu ama mantığı kontrol etmedi.',
    tekrar: 'Aynı cümle iki kez yazıldı. Makine nerede kaldığını şaşırdı.',
    yer: 'Hikâye başka bir yerde geçiyordu. Makine yeri karıştırdı.'
  };
  var st = document.getElementById('hm');
  var sec = {}, cumle = [], hataI = -1, hataTur = '', durum = 'sec', mesaj = '', benim = '', baslik = '';

  function rnd(a) { return a[Math.floor(Math.random() * a.length)]; }
  function bul(l, id) { return l.filter(function (x) { return x.id === id; })[0]; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function doldur(s, k) { return s.replace(/\{A\}/g, k.ad).replace(/\{G\}/g, k.gen); }

  function yaz() {
    var k = bul(KAH, sec.k), y = bul(YER, sec.y), s = bul(SOR, sec.s), n = bul(SON, sec.n);
    cumle = [
      'Bir zamanlar ' + y.loc + ' ' + k.t + ' ' + k.ad + ' yaşarmış.',
      y.ic,
      doldur(s.a[0], k), doldur(s.a[1], k),
      doldur(s.c, k),
      doldur(n.s, k)
    ];
    var turler = ['ad', 'zaman', 'tekrar', 'yer'];
    hataTur = rnd(turler);
    if (hataTur === 'ad') {
      var baska = rnd(KAH.filter(function (x) { return x.id !== k.id; }));
      var i = cumle[4].indexOf(k.ad) >= 0 ? 4 : (cumle[5].indexOf(k.ad) >= 0 ? 5 : 3);
      if (cumle[i].indexOf(k.ad) < 0) { cumle[i] = baska.ad + ' bunu görünce çok şaşırmış.'; }
      else cumle[i] = cumle[i].split(k.gen).join(baska.gen).split(k.ad).join(baska.ad);
      hataI = i;
    } else if (hataTur === 'zaman') {
      cumle[1] = 'O gece her yer zifiri karanlıkmış ve güneş tepede pırıl pırıl parlıyormuş.';
      hataI = 1;
    } else if (hataTur === 'tekrar') {
      cumle.splice(3, 0, cumle[2]);
      hataI = 3;
    } else {
      var by = rnd(YER.filter(function (x) { return x.id !== y.id; }));
      cumle.splice(4, 0, 'Bu arada ' + k.ad + ' kendini birden ' + by.loc + ' bulmuş.');
      hataI = 4;
    }
    durum = 'yaziyor'; mesaj = ''; benim = ''; baslik = '';
  }

  function secimHtml() {
    function sira(b, k, l) {
      return '<div class="rrow"><b>' + b + '</b><div class="rchips">' + l.map(function (o) {
        return '<button type="button" class="rchip' + (sec[k] === o.id ? ' on' : '') + '" data-k="' + k + '" data-v="' + o.id + '">' + (o.ad ? o.t + ' ' + o.ad : o.t) + '</button>';
      }).join('') + '</div></div>';
    }
    var tam = sec.k && sec.y && sec.s && sec.n;
    return '<p class="mstep">1. Hikâyenin parçalarını seç</p>' + sira('KAHRAMAN', 'k', KAH) + sira('YER', 'y', YER) + sira('SORUN', 's', SOR) + sira('SON', 'n', SON) +
      '<div class="mbtns"><button class="go" data-a="yaz"' + (tam ? '' : ' disabled') + '>Hikâyeyi yaz</button></div>' +
      (tam ? '' : '<p class="rnote">Dört sıranın hepsinden birer kart seç.</p>');
  }
  function hikayeHtml() {
    return '<div class="hstory">' + cumle.map(function (c, i) {
      var cls = 'hs';
      if (durum !== 'yaziyor' && durum !== 'ara' && i === hataI) cls += durum === 'duzelt' ? ' bad' : ' fixed';
      return '<span class="' + cls + '" data-i="' + i + '" tabindex="0">' + esc(c) + '</span> ';
    }).join('') + '</div>';
  }
  function goster() {
    if (durum === 'sec') { st.innerHTML = secimHtml(); return; }
    if (durum === 'bitti') {
      st.innerHTML = '<p class="mstep">Bitmiş hikâyem</p><div class="hfinal"><h2>' + esc(baslik || 'Başlıksız hikâye') + '</h2><p>' +
        cumle.map(esc).join(' ') + (benim ? ' <b>' + esc(benim) + '</b>' : '') + '</p>' +
        '<p class="hnot">Makineden yardım aldım, düzelten ve tamamlayan benim.</p></div>' +
        '<div class="mbtns"><button data-a="yazdir">Yazdır</button><button class="go" data-a="yeni">Yeni hikâye</button></div>' +
        '<div class="avpaper"><b>Kâğıdına geçir:</b> Bitmiş hikâyeni yaz. Sayfa kapanınca hikâye silinir, hiçbir yere kaydedilmez.</div>';
      return;
    }
    var h = '<p class="mstep">2. Makinenin taslağı</p>' + hikayeHtml();
    if (durum === 'ara') {
      h += '<p class="mq">Makine bir yerde şaşırdı. Hatalı cümleyi bul ve üstüne tıkla.</p>' +
        (mesaj ? '<div class="avfb y">' + mesaj + '</div>' : '') +
        '<div class="mbtns"><button data-a="ipucu">İpucu</button></div>';
    } else if (durum === 'duzelt') {
      h += '<div class="avfb d"><b>Buldun!</b> ' + ACIK[hataTur] + '</div>' +
        '<label class="hlab" for="hdz">Bu cümlenin doğrusunu yaz:</label><textarea id="hdz" rows="2" placeholder="doğrusunu yaz…"></textarea>' +
        '<div class="mbtns"><button class="yes" data-a="duzelt">Düzelttim</button>' + (hataTur === 'tekrar' || hataTur === 'yer' ? '<button data-a="sil">Bu cümleyi sil</button>' : '') + '</div>';
    } else if (durum === 'tamamla') {
      h += '<p class="mstep" style="margin-top:18px">3. Hikâyeni tamamla</p>' +
        '<label class="hlab" for="hben">Benim cümlem (hikâyenin sonuna):</label><textarea id="hben" rows="2" placeholder="Makinenin hiç düşünmediği bir şey yaz…"></textarea>' +
        '<label class="hlab" for="hbas">Başlık:</label><input id="hbas" type="text" maxlength="60" placeholder="kısa bir başlık">' +
        '<p class="rnote">Hikâyeye gerçek adını, okulunu ya da adresini yazma.</p>' +
        '<div class="mbtns"><button class="go" data-a="bitir">Bitmiş hikâyem</button></div>';
    }
    st.innerHTML = h;
  }
  function daktilo() {
    goster();
    var spans = st.querySelectorAll('.hs'), i = 0;
    spans.forEach(function (s) { s.dataset.full = s.textContent; s.textContent = ''; });
    var kelime = [], si = 0;
    var t = setInterval(function () {
      if (si >= spans.length) { clearInterval(t); durum = 'ara'; goster(); return; }
      if (!kelime.length) kelime = spans[si].dataset.full.split(' ');
      spans[si].textContent += (spans[si].textContent ? ' ' : '') + kelime.shift();
      if (!kelime.length) si++;
      i++;
    }, 70);
  }
  st.addEventListener('click', function (e) {
    var s = e.target.closest('.hs');
    if (s && durum === 'ara') {
      var i = +s.dataset.i;
      if (i === hataI) { durum = 'duzelt'; goster(); var ta = document.getElementById('hdz'); if (ta) ta.focus(); }
      else if (hataTur === 'tekrar' && cumle[i] === cumle[hataI]) { mesaj = 'Bu cümle doğru, ama aynısı hikâyede bir daha var. Hangisi fazla?'; goster(); }
      else { mesaj = 'Bu cümlede bir sorun yok. Tekrar oku.'; goster(); }
      return;
    }
    var b = e.target.closest('button');
    if (!b || b.disabled) return;
    if (b.dataset.k) { sec[b.dataset.k] = b.dataset.v; goster(); return; }
    var a = b.dataset.a;
    if (a === 'yaz') { yaz(); daktilo(); }
    else if (a === 'ipucu') { mesaj = IPUCU[hataTur]; goster(); }
    else if (a === 'duzelt') {
      var v = document.getElementById('hdz').value.trim();
      if (!v) { document.getElementById('hdz').focus(); return; }
      cumle[hataI] = v; durum = 'tamamla'; goster();
    } else if (a === 'sil') { cumle.splice(hataI, 1); hataI = -1; durum = 'tamamla'; goster(); }
    else if (a === 'bitir') {
      benim = document.getElementById('hben').value.trim();
      baslik = document.getElementById('hbas').value.trim();
      durum = 'bitti'; goster();
    } else if (a === 'yazdir') window.print();
    else if (a === 'yeni') { durum = 'sec'; goster(); }
  });
  goster();
})();
