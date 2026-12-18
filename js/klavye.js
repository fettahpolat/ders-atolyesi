/* Ders Atölyesi · Klavye oyunları (klavye.html)
   On parmak klavye öğrenme (Türkçe Q klavye). İki bölüm:
   1) Dersler: sıra sıra tuş öğretimi. Ekranda klavye, basılacak tuş ve hangi parmakla basılacağı
      renkle gösterilir. Bitince kelime/dakika (WPM) ve doğruluk çıkar; yıldız kazanılır.
   2) Oyunlar: "Balon patlat" (düşen kelimeleri yazarak patlat) ve "Hız yarışı" (60 saniyede kaç kelime).
   Öğrenci girişi varsa sonuç veritabanına (SQL 21 ogr_klavye_kaydet) gider; öğretmen ve zümre
   başkanı öğrencinin en iyi sonucunu görür. Giriş yoksa yalnız bu tarayıcıda (localStorage) tutulur. */

var KLAVYE_SIRALAR = [
  ['"', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '*', '-'],
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'ı', 'o', 'p', 'ğ', 'ü'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', 'ş', 'i', ','],
  ['<', 'z', 'x', 'c', 'v', 'b', 'n', 'm', 'ö', 'ç', '.']
];
/* Parmak: 1 sol serçe, 2 sol yüzük, 3 sol orta, 4 sol işaret, 5 sağ işaret, 6 sağ orta, 7 sağ yüzük, 8 sağ serçe */
var KLAVYE_PARMAK = {
  '"': 1, '1': 1, '2': 2, '3': 3, '4': 4, '5': 4, '6': 5, '7': 5, '8': 6, '9': 7, '0': 8, '*': 8, '-': 8,
  q: 1, w: 2, e: 3, r: 4, t: 4, y: 5, u: 5, 'ı': 6, o: 7, p: 8, 'ğ': 8, 'ü': 8,
  a: 1, s: 2, d: 3, f: 4, g: 4, h: 5, j: 5, k: 6, l: 7, 'ş': 8, i: 8, ',': 8,
  '<': 1, z: 1, x: 2, c: 3, v: 4, b: 4, n: 5, m: 5, 'ö': 6, 'ç': 7, '.': 8
};
var KLAVYE_PARMAK_AD = ['', 'sol serçe', 'sol yüzük', 'sol orta', 'sol işaret', 'sağ işaret', 'sağ orta', 'sağ yüzük', 'sağ serçe'];
var KLAVYE_DERSLER = [
  { id: 'ana-1', ad: 'Ana sıra: a s d f', metin: 'asdf fdsa adsf sfad dasf fads asdf sdfa' },
  { id: 'ana-2', ad: 'Ana sıra: j k l ş', metin: 'jklş şlkj jlkş kşjl ljşk şkjl jklş klşj' },
  { id: 'ana-3', ad: 'Ana sıra bir arada', metin: 'asdf jklş fj dk sl aş fjdk slaş ajsk dlfş' },
  { id: 'ana-4', ad: 'g ve h tuşları', metin: 'fg hj gh fgh jhg gaga hala dağ şal kalk' },
  { id: 'ust-1', ad: 'Üst sıra: e r t y u', metin: 'ere tut yur rey tuy ter yet uyu rette' },
  { id: 'ust-2', ad: 'Üst sıra: q w ı o p ğ ü', metin: 'olu pul ışık oyun ütü düğü soğuk kuş öğün' },
  { id: 'alt-1', ad: 'Alt sıra: z x c v b n m', metin: 'can bam nem zor cam bina vazo masa zemin' },
  { id: 'alt-2', ad: 'ö ç ve noktalama', metin: 'göç, çöp. öykü, çiçek. böcek, gölge. çocuk.' },
  { id: 'kelime', ad: 'Kelimeler', metin: 'bilgisayar klavye fare ekran robot kodlama oyun proje sınıf öğretmen' },
  { id: 'cumle', ad: 'Cümleler', metin: 'Bugün atölyede robot yaptık. Scratch ile oyun kodladık. Klavyeyi on parmak kullanıyorum.' }
];
var KLAVYE_KELIMELER = ['ev', 'kod', 'oyun', 'robot', 'kalem', 'defter', 'ekran', 'fare', 'masa', 'kitap', 'sınıf', 'okul', 'renk', 'çiçek', 'güneş',
  'bulut', 'yağmur', 'deniz', 'balık', 'kedi', 'köpek', 'elma', 'armut', 'şeker', 'top', 'bisiklet', 'tren', 'uçak', 'gemi', 'yıldız', 'ay', 'dünya',
  'harita', 'pusula', 'proje', 'sensör', 'motor', 'kablo', 'pil', 'lamba', 'ışık', 'ses', 'müzik', 'resim', 'boya', 'kağıt', 'makas', 'yapıştır'];

function initKlavye() {
  var kok = document.getElementById('kl'), yuk = document.getElementById('kl-yuk');
  var tok = ''; try { tok = localStorage.getItem('da_ogr_token') || ''; } catch (e) {}
  var S = { ekran: 'menu', ders: null, i: 0, hata: 0, bas: 0, yazilan: [], oyun: null };
  var sb = null;
  if (daAcik()) daSupa().then(function (s) { sb = s; }).catch(function () {});
  function hx(s) { return daHx(s); }
  function enIyi() { try { return JSON.parse(localStorage.getItem('da_klavye') || '{}'); } catch (e) { return {}; } }
  function kaydet(ders, wpm, dog, sure) {
    var e = enIyi(), x = e[ders] || { wpm: 0, dog: 0 };
    e[ders] = { wpm: Math.max(x.wpm, wpm), dog: Math.max(x.dog, dog) };
    try { localStorage.setItem('da_klavye', JSON.stringify(e)); } catch (er) {}
    if (sb && tok) sb.rpc('ogr_klavye_kaydet', { p_token: tok, p_ders: ders, p_wpm: wpm, p_dogruluk: dog, p_sure: Math.round(sure) }).then(function () {}, function () {});
  }
  function yildiz(wpm, dog) { return dog < 80 ? 0 : wpm >= 25 && dog >= 95 ? 3 : wpm >= 15 && dog >= 90 ? 2 : 1; }
  function yildizHtml(n) { return '<span class="kl-yildiz" aria-label="' + n + ' yıldız">' + [1, 2, 3].map(function (i) { return i <= n ? '★' : '☆'; }).join('') + '</span>'; }

  function klavyeHtml(siradaki) {
    var s = (siradaki || '').toLocaleLowerCase('tr-TR');
    return '<div class="kl-klavye" aria-hidden="true">' + KLAVYE_SIRALAR.map(function (sira, r) {
      return '<div class="kl-sira kl-s' + r + '">' + sira.map(function (t) {
        return '<span class="kl-tus p' + KLAVYE_PARMAK[t] + (t === s ? ' hedef' : '') + (r === 2 && (t === 'f' || t === 'j') ? ' cikinti' : '') + '">' + hx(t.toLocaleUpperCase('tr-TR')) + '</span>';
      }).join('') + '</div>';
    }).join('') + '<div class="kl-sira"><span class="kl-tus bosluk' + (s === ' ' ? ' hedef' : '') + '">boşluk</span></div></div>';
  }
  function menu() {
    S.ekran = 'menu'; oyunDur();
    var e = enIyi();
    kok.innerHTML = '<section class="pkart"><h1>Klavye oyunları</h1><p class="note">On parmak yazmayı öğren. Parmaklarını ana sıraya koy: sol el <b>A S D F</b>, sağ el <b>J K L Ş</b>. F ve J tuşlarındaki çıkıntıları hisset.' +
      (tok ? ' Sonuçların öğretmenine gider.' : ' Öğrenci girişi yaparsan sonuçların öğretmenine de gider.') + '</p>' + klavyeHtml('') + '</section>' +
      '<section class="pkart"><h2>Dersler</h2><div class="kl-dersler">' + KLAVYE_DERSLER.map(function (d, i) {
        var x = e[d.id];
        return '<button type="button" class="kl-ders" data-ders="' + i + '"><small>' + (i + 1) + '. ders</small><b>' + hx(d.ad) + '</b>' +
          (x ? yildizHtml(yildiz(x.wpm, x.dog)) + '<small>' + x.wpm + ' kelime/dk · %' + x.dog + '</small>' : '<small>Henüz denemedin</small>') + '</button>';
      }).join('') + '</div></section>' +
      '<section class="pkart"><h2>Oyunlar</h2><div class="kl-dersler">' +
      '<button type="button" class="kl-ders kl-oyunk" data-oyun="balon"><b>Balon patlat</b><small>Yükselen balonlardaki kelimeleri yaz, tavana varmadan patlat.</small>' + (e.balon ? '<small>En iyi: ' + e.balon.wpm + ' balon</small>' : '') + '</button>' +
      '<button type="button" class="kl-ders kl-oyunk" data-oyun="hiz"><b>Hız yarışı</b><small>60 saniyede yazabildiğin kadar kelime yaz.</small>' + (e.hiz ? '<small>En iyi: ' + e.hiz.wpm + ' kelime/dk</small>' : '') + '</button>' +
      '</div></section>';
    yuk.hidden = true; kok.hidden = false;
  }

  /* ---------- Ders */
  function dersBasla(n) {
    var d = KLAVYE_DERSLER[n];
    S.ekran = 'ders'; S.ders = d; S.no = n; S.i = 0; S.hata = 0; S.bas = 0; S.yanlis = {};
    dersCiz();
  }
  function dersCiz() {
    var d = S.ders, m = d.metin, c = m.charAt(S.i);
    var p = c === ' ' ? 'başparmak' : (KLAVYE_PARMAK_AD[KLAVYE_PARMAK[c.toLocaleLowerCase('tr-TR')]] || '') + ' parmak';
    kok.innerHTML = '<section class="pkart kl-alan"><div class="pbas"><h1>' + hx(d.ad) + '</h1><span style="flex:1"></span><button type="button" class="btn" data-menu>Derslere dön</button></div>' +
      '<div class="kl-metin" aria-live="polite">' + m.split('').map(function (ch, i) {
        return '<span class="' + (i < S.i ? (S.yanlis[i] ? 'yanlis' : 'dogru') : i === S.i ? 'imlec' : '') + '">' + (ch === ' ' ? '&nbsp;' : hx(ch)) + '</span>';
      }).join('') + '</div>' +
      '<p class="kl-ipucu">' + (S.i < m.length ? 'Sıradaki: <b>' + (c === ' ' ? 'boşluk' : hx(c)) + '</b> · ' + hx(p) : '') + '</p>' + klavyeHtml(c) +
      '<p class="note kl-not">Yazmaya başla. Yanlış tuşa basarsan doğrusunu bulana kadar ilerlemez.</p></section>';
  }
  function dersTus(k) {
    var m = S.ders.metin, c = m.charAt(S.i);
    if (k.length !== 1) return;
    if (!S.bas) S.bas = Date.now();
    if (k === c) { S.i++; if (S.i >= m.length) return dersBitti(); }
    else { S.hata++; S.yanlis[S.i] = true; kok.querySelector('.kl-alan').classList.remove('sars'); void kok.offsetWidth; kok.querySelector('.kl-alan').classList.add('sars'); return; }
    dersCiz();
  }
  function dersBitti() {
    var m = S.ders.metin, sure = (Date.now() - S.bas) / 1000;
    var wpm = Math.round((m.length / 5) / Math.max(sure / 60, 1 / 60)), dog = Math.max(0, Math.round(100 * m.length / (m.length + S.hata)));
    kaydet(S.ders.id, wpm, dog, sure);
    var y = yildiz(wpm, dog);
    kok.innerHTML = '<section class="pkart kl-sonuc"><h1>' + (y >= 2 ? 'Harika!' : y === 1 ? 'Güzel gidiyor!' : 'Biraz daha deneyelim') + '</h1>' + yildizHtml(y) +
      '<div class="dn-ozet"><span><b>' + wpm + '</b> kelime/dakika</span><span><b>%' + dog + '</b> doğruluk</span><span><b>' + Math.round(sure) + '</b> saniye</span></div>' +
      '<p class="note">' + (dog < 90 ? 'Hız değil doğruluk önemli. Klavyeye bakmadan, yavaş ve doğru yaz.' : 'Bir sonraki derse geçebilirsin.') + '</p>' +
      '<div class="ad-duzen"><button type="button" class="btn" data-ders="' + S.no + '">Tekrar</button> ' +
      (S.no + 1 < KLAVYE_DERSLER.length ? '<button type="button" class="btn primary" data-ders="' + (S.no + 1) + '">Sonraki ders</button> ' : '') +
      '<button type="button" class="btn" data-menu>Derslere dön</button></div></section>';
    S.ekran = 'sonuc';
  }

  /* ---------- Oyunlar */
  function rast(n) { var a = new Uint32Array(1); (window.crypto || window.msCrypto).getRandomValues(a); return a[0] % n; }
  function kelime() { return KLAVYE_KELIMELER[rast(KLAVYE_KELIMELER.length)]; }
  function oyunDur() { if (S.oyun && S.oyun.t) { clearInterval(S.oyun.t); cancelAnimationFrame(S.oyun.raf); } S.oyun = null; }
  function oyunBasla(tur) {
    oyunDur(); S.ekran = 'oyun';
    S.oyun = { tur: tur, puan: 0, can: 3, yazi: '', balonlar: [], bas: Date.now(), harf: 0, hata: 0, kalan: 60, kelimeler: [kelime(), kelime(), kelime(), kelime(), kelime(), kelime()] };
    kok.innerHTML = '<section class="pkart kl-alan"><div class="pbas"><h1>' + (tur === 'balon' ? 'Balon patlat' : 'Hız yarışı') + '</h1><span style="flex:1"></span>' +
      '<span class="kl-skor" id="kl-skor"></span><button type="button" class="btn" data-menu>Bitir</button></div>' +
      (tur === 'balon' ? '<div class="kl-gok" id="kl-gok"></div>' : '<div class="kl-metin kl-hiz" id="kl-hiz"></div>') +
      '<div class="kl-yazi" id="kl-yazi" aria-live="polite">&nbsp;</div><p class="note">Kelimeyi yazıp boşluğa bas.</p></section>';
    var O = S.oyun;
    if (tur === 'balon') {
      var son = performance.now(), dogum = 0;
      var adim = function (t) {
        if (S.oyun !== O) return;
        var dt = (t - son) / 1000; son = t; dogum -= dt;
        var hiz = 30 + O.puan * 1.5;
        if (dogum <= 0) { O.balonlar.push({ k: kelime(), x: 8 + rast(78), y: 0, id: Math.random() }); dogum = Math.max(0.9, 2.6 - O.puan * 0.05); }
        O.balonlar.forEach(function (b) { b.y += hiz * dt; });
        var gok = document.getElementById('kl-gok'); if (!gok) return;
        var H = gok.clientHeight || 360;
        O.balonlar = O.balonlar.filter(function (b) { if (b.y > H - 40) { O.can--; return false; } return true; });
        gok.innerHTML = O.balonlar.map(function (b) {
          var es = O.yazi && b.k.indexOf(O.yazi) === 0;
          return '<span class="kl-balon' + (es ? ' es' : '') + '" style="left:' + b.x + '%;bottom:' + b.y + 'px">' + hx(b.k) + '</span>';
        }).join('');
        skor();
        if (O.can <= 0) return oyunBitti();
        O.raf = requestAnimationFrame(adim);
      };
      O.raf = requestAnimationFrame(adim);
    } else {
      O.t = setInterval(function () { O.kalan--; skor(); if (O.kalan <= 0) oyunBitti(); }, 1000);
      hizCiz();
    }
    skor();
  }
  function hizCiz() {
    var O = S.oyun, el = document.getElementById('kl-hiz'); if (!el) return;
    el.innerHTML = O.kelimeler.map(function (k, i) {
      return '<span class="' + (i === 0 ? (O.yazi && k.indexOf(O.yazi) !== 0 ? 'yanlis imlec' : 'imlec') : '') + '">' + hx(k) + '</span>';
    }).join(' ');
  }
  function skor() {
    var O = S.oyun, el = document.getElementById('kl-skor'); if (!el || !O) return;
    el.innerHTML = O.tur === 'balon' ? 'Puan <b>' + O.puan + '</b> · Can <b>' + '♥'.repeat(Math.max(0, O.can)) + '</b>' : 'Kelime <b>' + O.puan + '</b> · Süre <b>' + O.kalan + '</b>';
  }
  function oyunTus(e) {
    var O = S.oyun; if (!O) return;
    if (e.key === 'Backspace') { O.yazi = O.yazi.slice(0, -1); }
    else if (e.key === ' ' || e.key === 'Enter') {
      if (O.tur === 'balon') {
        var b = O.balonlar.findIndex(function (x) { return x.k === O.yazi; });
        if (b >= 0) { O.balonlar.splice(b, 1); O.puan++; O.harf += O.yazi.length + 1; } else if (O.yazi) O.hata++;
      } else {
        if (O.yazi === O.kelimeler[0]) { O.puan++; O.harf += O.yazi.length + 1; } else if (O.yazi) O.hata++;
        O.kelimeler.shift(); O.kelimeler.push(kelime());
      }
      O.yazi = '';
    } else if (e.key.length === 1) { O.yazi += e.key.toLocaleLowerCase('tr-TR'); }
    else return;
    e.preventDefault();
    var y = document.getElementById('kl-yazi'); if (y) y.innerHTML = O.yazi ? hx(O.yazi) : '&nbsp;';
    if (O.tur === 'hiz') hizCiz();
    skor();
  }
  function oyunBitti() {
    var O = S.oyun; if (!O) return;
    oyunDur();
    var sure = (Date.now() - O.bas) / 1000, dog = Math.round(100 * O.puan / Math.max(1, O.puan + O.hata));
    var deger = O.tur === 'balon' ? O.puan : Math.round((O.harf / 5) / Math.max(sure / 60, 1 / 60));
    kaydet(O.tur, deger, dog, sure);
    kok.innerHTML = '<section class="pkart kl-sonuc"><h1>Oyun bitti</h1><div class="dn-ozet"><span><b>' + (O.tur === 'balon' ? O.puan + '</b> balon patlattın' : deger + '</b> kelime/dakika') + '</span>' +
      '<span><b>%' + dog + '</b> doğruluk</span></div><div class="ad-duzen"><button type="button" class="btn primary" data-oyun="' + O.tur + '">Tekrar oyna</button> <button type="button" class="btn" data-menu>Menüye dön</button></div></section>';
    S.ekran = 'sonuc';
  }

  kok.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-menu')) { if (S.ekran === 'oyun') oyunBitti(); else menu(); return; }
    if (b.dataset.ders != null) { dersBasla(Number(b.dataset.ders)); b.blur(); return; }
    if (b.dataset.oyun) { oyunBasla(b.dataset.oyun); b.blur(); }
  });
  document.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test((e.target.tagName || ''))) return;
    if (S.ekran === 'ders') { if (e.key === ' ' || e.key.length === 1) e.preventDefault(); dersTus(e.key); }
    else if (S.ekran === 'oyun') oyunTus(e);
  });
  menu();
}
