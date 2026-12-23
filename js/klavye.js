/* Ders Atölyesi · Klavye Kütüphanesi (klavye.html, docs/MIMARI.md 6.28)
   Kütüphane (kurs kartları, konu süzgeci, arama) → kurs (üniteler, yıldızlı dersler) → ders ya da oyun.
   Kurslar klavye.json'dadır (kaynak/klavye_data.py). Adres: #kurs=guvenli, #ders=guvenli-1-2 (ödeve bağlantı olarak konabilir).
   Türkçe Q klavye; basılacak tuş, Shift ve parmak ekranda gösterilir. Bitince kelime/dakika, doğruluk ve yıldız.
   Öğrenci girişi varsa sonuç veritabanına (SQL 21 ogr_klavye_kaydet) gider ve ilerleme oradan okunur; ortak
   bilgisayarda başkasının yıldızı görünmez. Giriş yoksa yalnız bu tarayıcıda (localStorage.da_klavye) tutulur. */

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
/* Shift ile çıkan işaretler: işaret → tuş */
var KLAVYE_SHIFT = { '!': '1', "'": '2', '+': '4', '%': '5', '/': '7', '(': '8', ')': '9', '=': '0', '?': '*', ':': '.', ';': ',' };
var KLAVYE_DUZEY = ['', 'Başlangıç', 'Orta', 'İleri'];
/* Kurs simgeleri: 48x48, tek renk çizgi */
var KLAVYE_SIMGE = {
  tus: '<rect x="5" y="13" width="38" height="23" rx="4"/><path d="M12 20h2M19 20h2M26 20h2M33 20h2M12 26h2M19 26h2M26 26h2M33 26h2M16 31h16"/>',
  hiz: '<path d="M8 34a17 17 0 1 1 32 0"/><path d="M24 31l8-11"/><circle cx="24" cy="32" r="2.5"/>',
  isaret: '<path d="M14 9v18M14 34v1M27 15a6 6 0 1 1 8 6c-2 1-3 2-3 5M32 34v1"/>',
  lamba: '<path d="M15 21a9 9 0 0 1 18 0v4H15z"/><path d="M20 25v6h8v-6M18 38h12M24 31v7M24 5v3M9 11l2 2M39 11l-2 2"/><path d="M21 19v1M27 19v1"/>',
  ucurtma: '<path d="M29 5l12 13-17 14-7-17z"/><path d="M29 5l-5 27M17 15l24 3M24 32c-3 5-8 2-11 6s-4 4-7 4"/>',
  kalkan: '<path d="M24 5l15 5v12c0 10-7 17-15 21C16 39 9 32 9 22V10z"/><path d="M17 23l5 5 9-10"/>',
  robot: '<rect x="11" y="16" width="26" height="20" rx="5"/><path d="M24 16V9M18 24v2M30 24v2M19 31h10M6 23v7M42 23v7"/><circle cx="24" cy="7" r="2"/>',
  kalp: '<path d="M24 40S7 30 7 18a9 9 0 0 1 17-4 9 9 0 0 1 17 4c0 12-17 22-17 22z"/>',
  kumbara: '<path d="M10 20h28v17a4 4 0 0 1-4 4H14a4 4 0 0 1-4-4z"/><path d="M8 14h32v6H8zM20 14h8"/><circle cx="24" cy="7" r="4"/>',
  kitap: '<path d="M24 13c-4-4-11-5-18-4v27c7-1 14 0 18 4 4-4 11-5 18-4V9c-7-1-14 0-18 4zM24 13v27"/>',
  gezegen: '<circle cx="24" cy="24" r="11"/><path d="M14 30C6 35 3 38 5 40c3 3 17-5 26-14S46 8 43 5c-2-2-6 1-10 5"/>',
  abc: '<path d="M5 33l6-18 6 18M7 27h8M22 15v18h5a5 5 0 0 0 0-9h-5 4a4.500 4.500 0 0 0 0-9zM43 18a7 7 0 1 0 0 12"/>'
};
var KLAVYE_KELIMELER = ['ev', 'kod', 'oyun', 'robot', 'kalem', 'defter', 'ekran', 'fare', 'masa', 'kitap', 'sınıf', 'okul', 'renk', 'çiçek', 'güneş',
  'bulut', 'yağmur', 'deniz', 'balık', 'kedi', 'köpek', 'elma', 'armut', 'şeker', 'top', 'bisiklet', 'tren', 'uçak', 'gemi', 'yıldız', 'ay', 'dünya',
  'harita', 'pusula', 'proje', 'sensör', 'motor', 'kablo', 'pil', 'lamba', 'ışık', 'ses', 'müzik', 'resim', 'boya', 'kağıt', 'makas', 'yapıştır'];

function initKlavye() {
  var kok = document.getElementById('kl'), yuk = document.getElementById('kl-yuk');
  var tok = ''; try { tok = localStorage.getItem('da_ogr_token') || ''; } catch (e) {}
  var S = { ekran: '', ders: null, i: 0, hata: 0, bas: 0, oyun: null, konu: '', ara: '' };
  var sb = null, K = [], DERS = {}, ilerleme = {};
  function hx(s) { return daHx(s); }
  function say(n) { return Number(n) || 0; }
  function yerelOku() { try { return JSON.parse(localStorage.getItem('da_klavye') || '{}') || {}; } catch (e) { return {}; } }
  function enIyi() { return ilerleme; }
  function isle(ders, wpm, dog) {
    var x = ilerleme[ders];
    ilerleme[ders] = { wpm: Math.max(x ? x.wpm : 0, wpm), dog: Math.max(x ? x.dog : 0, dog) };
  }
  function kaydet(ders, wpm, dog, sure) {
    isle(ders, wpm, dog);
    if (!tok) { try { localStorage.setItem('da_klavye', JSON.stringify(ilerleme)); } catch (er) {} return; }
    if (sb) sb.rpc('ogr_klavye_kaydet', { p_token: tok, p_ders: ders, p_wpm: wpm, p_dogruluk: dog, p_sure: Math.round(sure) }).then(function () {}, function () {});
  }
  function yildiz(wpm, dog, tur) {
    if (tur === 'balon') return wpm >= 20 ? 3 : wpm >= 10 ? 2 : wpm >= 4 ? 1 : 0;
    return dog < 80 ? 0 : wpm >= 25 && dog >= 95 ? 3 : wpm >= 15 && dog >= 90 ? 2 : 1;
  }
  function dersYildiz(d) { var x = ilerleme[d.id]; return x ? yildiz(x.wpm, x.dog, d.t) : -1; }
  function yildizHtml(n) { return '<span class="kl-yildiz" role="img" aria-label="' + n + ' yıldız">' + [1, 2, 3].map(function (i) { return i <= n ? '★' : '☆'; }).join('') + '</span>'; }
  function simge(k) { return '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (KLAVYE_SIMGE[k.simge] || KLAVYE_SIMGE.tus) + '</svg>'; }
  function dersler(k) { return k.u.reduce(function (a, u) { return a.concat(u.d); }, []); }
  function biten(k) { return dersler(k).filter(function (d) { return dersYildiz(d) > 0; }).length; }
  function siradaki(k) { return dersler(k).filter(function (d) { return dersYildiz(d) < 1; })[0] || null; }
  function cubuk(b, t) { return '<span class="kl-cubuk" role="img" aria-label="' + t + ' dersin ' + b + ' tanesi bitti"><i style="width:' + Math.round(100 * b / t) + '%"></i></span>'; }
  function goster(h) { kok.innerHTML = h; yuk.hidden = true; kok.hidden = false; }

  /* ---------- Ekran klavyesi: c karakteri için tuş, Shift ve parmak */
  function tusBul(c) {
    if (c === ' ') return { t: ' ', p: 0, shift: 0 };
    var t = KLAVYE_SHIFT[c] || c.toLocaleLowerCase('tr-TR'), p = KLAVYE_PARMAK[t] || 0, buyuk = !!KLAVYE_SHIFT[c] || t !== c;
    return { t: t, p: p, shift: buyuk ? (p <= 4 ? 2 : 1) : 0 }; /* 1 sol Shift, 2 sağ Shift: harfin karşı eli */
  }
  function klavyeHtml() {
    return '<div class="kl-klavye" aria-hidden="true">' + KLAVYE_SIRALAR.map(function (sira, r) {
      var orta = sira.map(function (t) {
        return '<span class="kl-tus p' + KLAVYE_PARMAK[t] + (r === 2 && (t === 'f' || t === 'j') ? ' cikinti' : '') + '" data-t="' + hx(t) + '">' + hx(t.toLocaleUpperCase('tr-TR')) + '</span>';
      }).join('');
      if (r === 3) orta = '<span class="kl-tus kl-shift" data-t="sh1">⇧</span>' + orta + '<span class="kl-tus kl-shift" data-t="sh2">⇧</span>';
      return '<div class="kl-sira kl-s' + r + '">' + orta + '</div>';
    }).join('') + '<div class="kl-sira"><span class="kl-tus bosluk" data-t=" ">boşluk</span></div>' +
      '<div class="kl-eller">' + [1, 2, 3, 4, 0, 5, 6, 7, 8].map(function (p) { return '<i class="kl-parmak p' + p + '" data-p="' + p + '"></i>'; }).join('') + '</div></div>';
  }
  function klavyeIsaretle(c) {
    var h = c ? tusBul(c) : null;
    kok.querySelectorAll('.kl-tus').forEach(function (el) {
      var t = el.dataset.t;
      el.classList.toggle('hedef', !!h && (t === h.t || (h.shift && t === 'sh' + h.shift)));
    });
    kok.querySelectorAll('.kl-parmak').forEach(function (el) {
      var p = Number(el.dataset.p);
      el.classList.toggle('hedef', !!h && (p === h.p || (h.shift === 1 && p === 1) || (h.shift === 2 && p === 8)));
    });
    return h;
  }

  /* ---------- Kütüphane */
  function kutuphane() {
    S.ekran = 'kutuphane';
    var konular = K.map(function (k) { return k.konu; }).filter(function (x, i, a) { return a.indexOf(x) === i; });
    var top = 0, yil = 0, hiz = 0;
    K.forEach(function (k) { dersler(k).forEach(function (d) { var y = dersYildiz(d); if (y > 0) { top++; yil += y; } if (d.t !== 'balon' && ilerleme[d.id]) hiz = Math.max(hiz, ilerleme[d.id].wpm); }); });
    goster('<section class="kl-bas"><div><h1>Klavye Kütüphanesi</h1><p>Bir kurs seç, on parmak yazmayı öğren. Yazarken yeni şeyler de öğrenirsin.' +
      (tok ? ' Sonuçların öğretmenine gider.' : ' Yıldızların bu bilgisayarda saklanır. Öğrenci girişi yaparsan öğretmenin de görür.') + '</p></div>' +
      '<dl class="kl-ozet"><div><dt>Biten ders</dt><dd>' + top + '</dd></div><div><dt>Yıldız</dt><dd>' + yil + '</dd></div><div><dt>En hızlı</dt><dd>' + hiz + ' <small>kelime/dk</small></dd></div></dl></section>' +
      '<div class="kl-suz"><div class="kl-konular" role="group" aria-label="Konuya göre süz">' + [''].concat(konular).map(function (x) {
        return '<button type="button" data-konu="' + hx(x) + '" aria-pressed="' + (S.konu === x) + '">' + hx(x || 'Hepsi') + '</button>';
      }).join('') + '</div><input type="search" id="kl-ara" placeholder="Kurs ya da ünite ara" aria-label="Kurs ya da ünite ara" value="' + hx(S.ara) + '"></div>' +
      '<div class="kl-kartlar" id="kl-kartlar"></div>' +
      '<section class="pkart"><h2>Serbest oyunlar</h2><div class="kl-dersler">' +
      '<button type="button" class="kl-ders kl-oyunk" data-oyun="balon"><b>Balon patlat</b><small>Yükselen balonlardaki kelimeleri yaz, tavana varmadan patlat.</small>' + (ilerleme.balon ? '<small>En iyi: ' + say(ilerleme.balon.wpm) + ' balon</small>' : '') + '</button>' +
      '<button type="button" class="kl-ders kl-oyunk" data-oyun="hiz"><b>Hız yarışı</b><small>60 saniyede yazabildiğin kadar kelime yaz.</small>' + (ilerleme.hiz ? '<small>En iyi: ' + say(ilerleme.hiz.wpm) + ' kelime/dk</small>' : '') + '</button></div></section>');
    kartlar();
  }
  function kartlar() {
    var a = S.ara.toLocaleLowerCase('tr-TR').trim();
    var l = K.filter(function (k) {
      return (!S.konu || k.konu === S.konu) && (!a || (k.ad + ' ' + k.acik + ' ' + k.konu + ' ' + k.u.map(function (u) { return u.ad; }).join(' ')).toLocaleLowerCase('tr-TR').indexOf(a) >= 0);
    });
    document.getElementById('kl-kartlar').innerHTML = l.map(function (k) {
      var t = dersler(k).length, b = biten(k);
      return '<a class="kl-kart" href="#kurs=' + k.kod + '" style="--k:' + k.renk + '"><span class="kl-kapak">' + simge(k) + '<em>' + hx(k.konu) + '</em></span>' +
        '<span class="kl-ic"><b>' + hx(k.ad) + '</b><span>' + hx(k.acik) + '</span><small>' + KLAVYE_DUZEY[k.duzey] + ' · ' + hx(k.sinif) + ' · ' + t + ' ders</small>' +
        (b ? cubuk(b, t) + '<small>' + b + ' / ' + t + ' bitti</small>' : '') + '</span></a>';
    }).join('') || '<p class="pbos">Bu aramaya uyan kurs yok. Başka bir kelime dene.</p>';
  }

  /* ---------- Kurs */
  function kurs(k) {
    S.ekran = 'kurs';
    var t = dersler(k).length, b = biten(k), sir = siradaki(k);
    goster('<section class="kl-kbas" style="--k:' + k.renk + '"><span class="kl-kapak">' + simge(k) + '</span><div><a href="#" class="kl-geri">← Kütüphane</a><h1>' + hx(k.ad) + '</h1><p>' + hx(k.acik) + '</p>' +
      '<p class="kl-kalt">' + cubuk(b, t) + '<span>' + b + ' / ' + t + ' ders bitti</span></p></div>' +
      (sir ? '<a class="btn primary" href="#ders=' + sir.id + '">' + (b ? 'Devam et' : 'Başla') + '</a>' : '<strong class="rozet ok">Kurs bitti!</strong>') + '</section>' +
      k.u.map(function (u, n) {
        return '<section class="pkart"><h2>' + (k.u.length > 1 ? (n + 1) + '. ' : '') + hx(u.ad) + '</h2><div class="kl-adimlar">' + u.d.map(function (d, i) {
          var y = dersYildiz(d);
          return '<a href="#ders=' + d.id + '" class="kl-adim' + (y > 0 ? ' bitti' : '') + (d === sir ? ' sirada' : '') + '" style="--k:' + k.renk + '"><i>' + (d.t === 'balon' ? '●' : i + 1) + '</i><b>' + hx(d.ad) + '</b>' +
            (y >= 0 ? yildizHtml(y) : '<small>' + (d === sir ? 'Sıradaki' : 'Yeni') + '</small>') + '</a>';
        }).join('') + '</div></section>';
      }).join(''));
  }

  /* ---------- Ders */
  function dersBasla(d) {
    if (d.t === 'balon') return oyunBasla('balon', d);
    S.ekran = 'ders'; S.ders = d; S.i = 0; S.hata = 0; S.bas = 0;
    var p = '', i = 0;
    /* kelimeler satır sonunda bölünmesin */
    d.m.split(' ').forEach(function (w, n) {
      if (n) { p += '<span class="kl-h bos" data-i="' + i + '"> </span>'; i++; }
      p += '<span class="kl-kel">' + w.split('').map(function (ch) { return '<span class="kl-h" data-i="' + (i++) + '">' + hx(ch) + '</span>'; }).join('') + '</span>';
    });
    goster('<section class="pkart kl-alan"><div class="pbas"><div><small class="note">' + hx(d.kurs.ad) + ' · ' + hx(d.unite) + '</small><h1>' + hx(d.ad) + '</h1></div><span style="flex:1"></span><a class="btn" href="#kurs=' + d.kurs.kod + '">Kursa dön</a></div>' +
      (d.y ? '<p class="kl-yeni">Bu ünitenin tuşları: ' + d.y.split('').map(function (c) { return '<kbd>' + hx(c.toLocaleUpperCase('tr-TR')) + '</kbd> ' + KLAVYE_PARMAK_AD[KLAVYE_PARMAK[c]]; }).join(', ') + ' parmak</p>' : '') +
      '<div class="kl-metin' + (d.t === 'metin' ? ' uzun' : '') + '" lang="' + (d.kurs.kod === 'ingilizce' ? 'en' : 'tr') + '">' + p + '</div>' +
      '<p class="kl-ipucu" id="kl-ipucu"></p><p class="kl-caps" id="kl-caps" role="alert" hidden>Büyük harf kilidi (Caps Lock) açık. Kapatmak için bir kez bas.</p>' + klavyeHtml() +
      '<p class="note kl-not">Yazmaya başla. Yanlış tuşa basarsan doğrusunu bulana kadar ilerlemez.</p></section>');
    S.harf = kok.querySelectorAll('.kl-h');
    imlec();
  }
  function imlec() {
    var c = S.ders.m.charAt(S.i), h = klavyeIsaretle(c);
    S.harf[S.i].classList.add('imlec');
    document.getElementById('kl-ipucu').innerHTML = 'Sıradaki: <b>' + (c === ' ' ? 'boşluk' : hx(c)) + '</b> · ' + (h.p ? KLAVYE_PARMAK_AD[h.p] + ' parmak' : 'başparmak') +
      (h.shift ? ' + ' + (h.shift === 1 ? 'sol' : 'sağ') + ' Shift' : '');
  }
  function dersTus(k) {
    var m = S.ders.m, el = S.harf[S.i];
    if (k.length !== 1) return;
    if (!S.bas) S.bas = Date.now();
    if (k !== m.charAt(S.i)) {
      S.hata++; el.classList.add('yanlis');
      var a = kok.querySelector('.kl-alan'); a.classList.remove('sars'); void a.offsetWidth; a.classList.add('sars');
      return;
    }
    el.classList.remove('imlec'); if (!el.classList.contains('yanlis')) el.classList.add('dogru');
    S.i++;
    if (S.i >= m.length) dersBitti(); else imlec();
  }
  function sonraki(d) { var l = dersler(d.kurs); return l[l.indexOf(d) + 1] || null; }
  function sonucDugme(d) {
    var s = sonraki(d);
    return '<div class="ad-duzen"><button type="button" class="btn" data-tekrar>Tekrar</button> ' +
      (s ? '<a class="btn primary" href="#ders=' + s.id + '">Sonraki: ' + hx(s.ad) + '</a> ' : '') + '<a class="btn" href="#kurs=' + d.kurs.kod + '">Kursa dön</a></div>';
  }
  function dersBitti() {
    var d = S.ders, m = d.m, sure = (Date.now() - S.bas) / 1000;
    var wpm = Math.min(300, Math.round((m.length / 5) / Math.max(sure / 60, 1 / 60))), dog = Math.max(0, Math.round(100 * m.length / (m.length + S.hata)));
    kaydet(d.id, wpm, dog, sure);
    var y = yildiz(wpm, dog, d.t);
    S.ekran = 'sonuc';
    goster('<section class="pkart kl-sonuc" role="status"><h1>' + (y >= 2 ? 'Harika!' : y === 1 ? 'Güzel gidiyor!' : 'Biraz daha deneyelim') + '</h1>' + yildizHtml(y) +
      '<div class="dn-ozet"><span><b>' + wpm + '</b> kelime/dakika</span><span><b>%' + dog + '</b> doğruluk</span><span><b>' + Math.round(sure) + '</b> saniye</span></div>' +
      '<p class="note">' + (dog < 90 ? 'Hız değil doğruluk önemli. Klavyeye bakmadan, yavaş ve doğru yaz.' : y < 3 ? 'Üç yıldız için dakikada 25 kelime ve %95 doğruluk gerekir.' : 'Üç yıldızın hepsini aldın.') + '</p>' + sonucDugme(d) + '</section>');
  }

  /* ---------- Oyunlar */
  function rast(n) { var a = new Uint32Array(1); (window.crypto || window.msCrypto).getRandomValues(a); return a[0] % n; }
  function kelime() { var l = S.liste || KLAVYE_KELIMELER; return l[rast(l.length)]; }
  function oyunDur() { if (S.oyun && S.oyun.t) { clearInterval(S.oyun.t); cancelAnimationFrame(S.oyun.raf); } S.oyun = null; }
  function oyunBasla(tur, d) {
    oyunDur(); S.ekran = 'oyun'; S.ders = d || null; S.liste = d ? d.m.split(' ') : null;
    S.oyun = { tur: tur, puan: 0, can: 3, yazi: '', balonlar: [], bas: Date.now(), harf: 0, hata: 0, kalan: 60, kelimeler: [kelime(), kelime(), kelime(), kelime(), kelime(), kelime()] };
    goster('<section class="pkart kl-alan"><div class="pbas"><h1>' + (tur === 'balon' ? 'Balon patlat' + (d ? ': ' + hx(d.unite) : '') : 'Hız yarışı') + '</h1><span style="flex:1"></span>' +
      '<span class="kl-skor" id="kl-skor"></span><button type="button" class="btn" data-bitir>Bitir</button></div>' +
      (tur === 'balon' ? '<div class="kl-gok" id="kl-gok"></div>' : '<div class="kl-metin kl-hiz" id="kl-hiz"></div>') +
      '<div class="kl-yazi" id="kl-yazi" aria-live="polite">&nbsp;</div><p class="note">Kelimeyi yazıp boşluğa bas.</p></section>');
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
    deger = Math.min(300, deger);
    kaydet(S.ders ? S.ders.id : O.tur, deger, dog, sure);
    S.ekran = 'sonuc'; S.oyunTur = O.tur;
    goster('<section class="pkart kl-sonuc" role="status"><h1>Oyun bitti</h1>' + (S.ders ? yildizHtml(yildiz(deger, dog, O.tur)) : '') + '<div class="dn-ozet"><span><b>' + (O.tur === 'balon' ? deger + '</b> balon patlattın' : deger + '</b> kelime/dakika') + '</span>' +
      '<span><b>%' + dog + '</b> doğruluk</span></div>' + (S.ders ? sonucDugme(S.ders) : '<div class="ad-duzen"><button type="button" class="btn primary" data-tekrar>Tekrar oyna</button> <button type="button" class="btn" data-menu>Kütüphaneye dön</button></div>') + '</section>');
  }

  /* ---------- Yön: adres (#) neyi gösteriyorsa o açılır; geri tuşu çalışır */
  function ac() {
    oyunDur();
    var m = /^#(kurs|ders)=([a-z0-9_-]+)$/.exec(location.hash), k;
    if (m && m[1] === 'ders' && DERS[m[2]]) dersBasla(DERS[m[2]]);
    else if (m && m[1] === 'kurs' && (k = K.filter(function (x) { return x.kod === m[2]; })[0])) kurs(k);
    else kutuphane();
    window.scrollTo(0, 0);
  }
  kok.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.konu != null) {
      S.konu = b.dataset.konu;
      kok.querySelectorAll('[data-konu]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      return kartlar();
    }
    b.blur();
    if (b.hasAttribute('data-bitir')) oyunBitti();
    else if (b.hasAttribute('data-menu')) ac();
    else if (b.hasAttribute('data-tekrar')) { if (S.ders) dersBasla(S.ders); else oyunBasla(S.oyunTur); }
    else if (b.dataset.oyun) oyunBasla(b.dataset.oyun);
  });
  kok.addEventListener('input', function (e) { if (e.target.id === 'kl-ara') { S.ara = e.target.value; kartlar(); } });
  window.addEventListener('hashchange', ac);
  document.addEventListener('keydown', function (e) {
    /* AltGr bazı klavyelerde ctrl+alt görünür; kısayollara karışma */
    if (e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test((e.target.tagName || ''))) return;
    /* klavyeyle gezen biri bağlantıda ya da düğmedeyse Enter ve boşluk onundur */
    if (/^(A|BUTTON)$/.test(e.target.tagName || '') && (e.key === 'Enter' || e.key === ' ')) return;
    if (S.ekran === 'ders') {
      var c = document.getElementById('kl-caps'); if (c && e.getModifierState) c.hidden = !e.getModifierState('CapsLock');
      if (e.key.length === 1) { e.preventDefault(); if (!e.repeat) dersTus(e.key); }
    } else if (S.ekran === 'oyun') oyunTus(e);
  });

  function sunucudan() {
    if (!tok || !daAcik()) return Promise.resolve();
    return daSupa().then(function (s) { sb = s; return s.rpc('ogr_klavye_sonuclarim', { p_token: tok }); }).then(function (r) {
      if (r && !r.error) (r.data || []).forEach(function (x) { isle(x.ders, say(x.en_iyi_wpm), say(x.en_iyi_dogruluk)); });
    }).catch(function () {});
  }
  if (!tok) ilerleme = yerelOku();
  Promise.all([
    fetch(daKok() + 'klavye.json', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(); return r.json(); }),
    sunucudan()
  ]).then(function (v) {
    K = v[0].kurslar;
    K.forEach(function (k) { k.u.forEach(function (u) { u.d.forEach(function (d) { d.kurs = k; d.unite = u.ad; DERS[d.id] = d; }); }); });
    ac();
  }).catch(function () {
    goster('<section class="pkart"><h1>Klavye Kütüphanesi</h1><p>Dersler yüklenemedi. İnternet bağlantını kontrol edip sayfayı yenile.</p></section>');
  });
}
