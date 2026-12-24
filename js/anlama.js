/* Ders Atölyesi · Konu kontrolü (SQL 25)
   Öğrenci konunun sonunda her alt konu için "Anladım / Anlamadım" der.
   - Anladım: yeşil tik ve "Aferin".
   - Anlamadım: "Tekrar incele" der, ayrıntılı açıklama, örnek ve konudaki ilgili adımlar açılır. Öğrenci kontrol
     sorusunu doğru yanıtlayınca "Öğrendim" diyebilir; "Öğrenemedim" derse daha basit bir anlatım gelir, döngü
     öğrenene kadar sürer. İki turdan sonra öğretmenine yazması önerilir (öğretmen bu durumu zaten görür).
   - Bütün alt konular tamamsa büyük tik: "Aferin! Bu konuyu öğrendin."
   İçerik sayfaya gömülü (#anlama-veri) ya da anlama.json'dan gelir (kaynak/anlama_data.py).
   Kayıt: öğrenci girişi (da_ogr_token) varsa ogr_anlama / ogr_anlama_kaydet; yoksa yalnız bu tarayıcıda
   (localStorage da_anlama_<kod>). Öğretmen ve yönetici görünümü: daAnlamaRapor (sinif.js, takip.js, ogrenci.js). */

(function () {
  var TAMAM = { anladi: 1, ogrendi: 1 };
  function hx(s) { return typeof daHx === 'function' ? daHx(s) : String(s == null ? '' : s); }
  function tokenAl() { try { return localStorage.getItem('da_ogr_token') || ''; } catch (e) { return ''; } }
  function yerelAl(kod) { try { return JSON.parse(localStorage.getItem('da_anlama_' + kod) || '{}') || {}; } catch (e) { return {}; } }
  function yerelYaz(kod, d) { try { localStorage.setItem('da_anlama_' + kod, JSON.stringify(d)); } catch (e) {} }
  function hataYaz(e) { return typeof hataMetni === 'function' ? hataMetni(e) : ((e && e.message) || String(e)); }
  function yok(e) { return e && (e.code === 'PGRST202' || /Could not find the function/i.test(e.message || '')); }

  /* Konu içeriği: {kod: {baslik, url, parcalar:[{b,s,a,o,k,d:{q,c,r,n},adim:[]}]}} */
  var JSON_P = null;
  function daAnlamaIcerik() {
    if (JSON_P) return JSON_P;
    var kok = typeof daKok === 'function' ? daKok() : '';
    JSON_P = fetch(kok + 'anlama.json', { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error('Konu kontrolü içeriği okunamadı (' + r.status + ').');
      return r.json();
    });
    return JSON_P;
  }
  window.daAnlamaIcerik = daAnlamaIcerik;

  /* ------------------------------------------------------------ ÖĞRENCİ BİLEŞENİ */
  window.daAnlamaKur = function () {
    var ham = document.getElementById('anlama-veri');
    if (!ham) return;
    var K = JSON.parse(ham.textContent);
    Array.prototype.forEach.call(document.querySelectorAll('.anl[data-kod]'), function (el) { kur(el, K); });
  };

  function kur(el, K) {
    var kod = el.getAttribute('data-kod');
    var P = K.parcalar || [];
    var ogrSayfasi = !!document.querySelector('.sstep');
    /* durum: parça -> {durum, tur, yanlis}; secim: parça -> seçilen şık; acik: açıklaması açık tamam parçalar */
    var S = { durum: {}, secim: {}, dogru: {}, acik: {}, yan: {}, kim: 'misafir', tok: tokenAl(), sb: null, not: '' };
    var yer = yerelAl(kod);
    Object.keys(yer).forEach(function (k) { S.durum[k] = yer[k]; });

    /* Slayt sayfasındaki ok ve boşluk tuşları bileşenin içinde slayt değiştirmesin. */
    el.addEventListener('keydown', function (e) { if (e.key === ' ' || e.key === 'Enter' || /^Arrow/.test(e.key)) e.stopPropagation(); });

    ciz();
    if (typeof daAcik === 'function' && daAcik() && typeof daSupa === 'function') {
      daSupa().then(function (sb) {
        S.sb = sb;
        if (S.tok) {
          S.kim = 'ogrenci';
          return sb.rpc('ogr_anlama', { p_token: S.tok, p_kod: kod }).then(function (r) {
            if (r.error) {
              if (yok(r.error)) { S.kim = 'kapali'; ciz(); return; }
              if (/süresi doldu/i.test(r.error.message || '')) { S.kim = 'misafir'; S.not = 'Öğrenci girişinin süresi dolmuş. İşaretlerin şimdilik yalnız bu bilgisayarda kalır.'; ciz(); return; }
              throw r.error;
            }
            var d = r.data || {};
            if (d.kapali) { S.kim = 'kapali'; ciz(); return; }
            /* Sunucudaki durum esastır; sunucuda olmayan yerel işaretleri sunucuya taşı. */
            var sun = {};
            (d.parcalar || []).forEach(function (x) { sun[x.parca] = { durum: x.durum, tur: x.tur, yanlis: x.yanlis }; });
            Object.keys(S.durum).forEach(function (k) { if (!sun[k] && S.durum[k] && S.durum[k].durum) kaydet(+k, S.durum[k].durum, 0, true); });
            Object.keys(sun).forEach(function (k) { S.durum[k] = sun[k]; });
            yerelYaz(kod, S.durum);
            ciz();
          });
        }
        return typeof daBen === 'function' ? daBen().then(function (r) { if (r && r.ben) { S.kim = 'personel'; ciz(); } }) : null;
      }).catch(function (e) { if (S.tok) { S.not = 'Kayıt şu an yapılamıyor: ' + hataYaz(e); ciz(); } });
    }

    function kaydet(i, durum, yanlis, sessiz) {
      var p = P[i] || {};
      var eski = S.durum[i] || { tur: 0, yanlis: 0 };
      S.durum[i] = { durum: durum, tur: (eski.tur || 0) + ((durum === 'anlamadi' || durum === 'ogrenemedi') ? 1 : 0), yanlis: (eski.yanlis || 0) + (yanlis || 0) };
      yerelYaz(kod, S.durum);
      if (S.kim !== 'ogrenci' || !S.sb) return;
      S.sb.rpc('ogr_anlama_kaydet', { p_token: S.tok, p_kod: kod, p_parca: i, p_durum: durum, p_baslik: p.b || '', p_yanlis: yanlis || 0 }).then(function (r) {
        if (r.error) { S.not = 'Kaydedilemedi: ' + hataYaz(r.error); if (!sessiz) ciz(); }
        else if (S.not) { S.not = ''; if (!sessiz) ciz(); }
      }, function (e) { S.not = 'Kaydedilemedi: ' + hataYaz(e); if (!sessiz) ciz(); });
    }

    function adimLink(p) {
      if (!ogrSayfasi || !p.adim || !p.adim.length) return '';
      return '<p class="anl-geri"><b>Konuya geri dön:</b> ' + p.adim.map(function (n) {
        return '<a href="#' + (n + 1) + '" class="anl-adim">Adım ' + n + '</a>';
      }).join(' ') + '</p>';
    }
    function soruHtml(i, p) {
      var d = p.d || {}, sec = S.secim[i], dogru = S.dogru[i];
      var h = '<div class="anl-soru"><p><b>Kendini dene:</b> ' + hx(d.q) + '</p><div class="anl-siklar">' +
        (d.c || []).map(function (c, j) {
          var cls = sec === j ? (j === d.r ? ' dogru' : ' yanlis') : '';
          return '<button type="button" class="anl-sik' + cls + '" data-sik="' + j + '" data-i="' + i + '">' + hx(c) + '</button>';
        }).join('') + '</div>';
      if (sec != null) {
        h += dogru ? '<p class="anl-geri-bildirim ok">Doğru! ' + hx(d.n) + '</p>'
                   : '<p class="anl-geri-bildirim no">Olmadı. Açıklamayı bir daha oku ve başka bir şık dene.</p>';
      }
      return h + '</div>';
    }
    function parcaHtml(i) {
      var p = P[i], st = S.durum[i] || {}, du = st.durum || '';
      var h = '<div class="anl-parca anl-' + (du || 'yeni') + '" data-i="' + i + '"><div class="anl-ust"><span class="anl-no">' + (i + 1) + '</span><div><b>' + hx(p.b) + '</b><span>' + hx(p.s) + '</span></div>';
      if (TAMAM[du]) h += '<span class="anl-tik" aria-label="Tamam">✓</span>';
      h += '</div>';
      if (!du) {
        h += '<div class="anl-dugmeler"><button type="button" class="btn anl-evet" data-is="anladi" data-i="' + i + '">✓ Anladım</button>' +
             '<button type="button" class="btn anl-hayir" data-is="anlamadi" data-i="' + i + '">✗ Anlamadım</button></div>';
      } else if (TAMAM[du]) {
        h += '<p class="anl-aferin">' + (du === 'anladi' ? 'Aferin! Bunu anlamışsın.' : 'Aferin! Açıklamayı okuyup bunu öğrendin.') + '</p>';
        h += '<button type="button" class="anl-link" data-is="bak" data-i="' + i + '">' + (S.acik[i] ? 'Açıklamayı kapat' : 'Açıklamaya yine de bak') + '</button>';
        if (S.acik[i]) h += '<div class="anl-acikla"><p>' + hx(p.a) + '</p><p class="anl-ornek"><b>Örnek:</b> ' + hx(p.o) + '</p></div>';
      } else {
        var ikinci = du === 'ogrenemedi';
        h += '<p class="anl-tekrar">' + (ikinci ? 'Sorun değil, bir de böyle deneyelim. Tekrar bak, incele.' : 'Tekrar bak, incele. Sana bu kısmı ayrıntılı anlatayım.') + '</p>';
        h += '<div class="anl-acikla">';
        if (ikinci) h += '<p class="anl-basit"><b>Daha basit anlatayım:</b> ' + hx(p.k) + '</p>';
        h += '<p>' + hx(p.a) + '</p><p class="anl-ornek"><b>Örnek:</b> ' + hx(p.o) + '</p>' + adimLink(p) + '</div>';
        h += soruHtml(i, p);
        if ((st.tur || 0) >= 2) {
          h += '<p class="anl-ogretmen">Bu kısım biraz zor gelmiş. Öğretmenin hangi kısmı öğrenemediğini görüyor, sana yardım edecek.' +
               (S.kim === 'ogrenci' ? ' İstersen ona <a href="portfolyo.html?sekme=mesaj">buradan yaz</a>.' : '') + '</p>';
        }
        h += '<div class="anl-dugmeler"><button type="button" class="btn anl-evet" data-is="ogrendi" data-i="' + i + '"' + (S.dogru[i] ? '' : ' disabled title="Önce Kendini dene sorusunu doğru yanıtla"') + '>✓ Öğrendim</button>' +
             '<button type="button" class="btn anl-hayir" data-is="ogrenemedi" data-i="' + i + '">✗ Öğrenemedim</button></div>';
        if (!S.dogru[i]) h += '<small class="note">“Öğrendim” demek için önce yukarıdaki soruyu doğru yanıtla.</small>';
      }
      return h + '</div>';
    }
    function ciz() {
      var n = P.length, t = 0, bas = 0;
      for (var i = 0; i < n; i++) { var d = (S.durum[i] || {}).durum; if (TAMAM[d]) t++; else if (d) bas++; }
      var h = '<div class="anl-bas"><h3>Konuyu anladın mı?</h3><span class="anl-say">' + t + ' / ' + n + ' tamam</span></div>';
      if (n && t === n) h += '<div class="anl-bitti"><span class="anl-buyuk-tik">✓</span><div><b>Aferin! Bu konuyu öğrendin.</b><span>Bütün kısımları anladın. Böyle devam!</span></div></div>';
      else if (bas) h += '<p class="anl-durum">Tekrar bak, incele: ' + (n - t) + ' kısım daha var. Açıklamayı oku, soruyu yanıtla, sonra “Öğrendim” de.</p>';
      else h += '<p class="anl-durum">Her kısım için dürüstçe seç. Anlamadığın kısmı sana ayrıntılı anlatacağım.</p>';
      h += P.map(function (_, i) { return parcaHtml(i); }).join('');
      if (S.kim === 'misafir') h += '<p class="note anl-not">Öğrenci girişi yapmadın; işaretlerin yalnız bu bilgisayarda kalır. Öğretmenin görsün istersen önce <a href="portfolyo.html">öğrenci girişi</a> yap.</p>';
      else if (S.kim === 'personel') h += '<p class="note anl-not">Öğretmen olarak deniyorsun; işaretler kaydedilmez, yalnız bu tarayıcıda kalır.</p>';
      else if (S.kim === 'kapali') h += '<p class="note anl-not">Konu kontrolünün kaydı şu an kapalı; işaretlerin yalnız bu bilgisayarda kalır.</p>';
      else h += '<p class="note anl-not">İşaretlerin kaydediliyor; öğretmenin hangi kısımları anladığını görür.</p>';
      if (S.not) h += '<p class="hmsg hata">' + hx(S.not) + '</p>';
      if (n && t === n) h += '<p class="anl-sifirla"><button type="button" class="anl-link" data-is="sifirla">Baştan kendimi bir daha dene</button></p>';
      el.innerHTML = h;
    }

    el.addEventListener('click', function (e) {
      var sk = e.target.closest('.anl-sik');
      if (sk) {
        var i = +sk.getAttribute('data-i'), j = +sk.getAttribute('data-sik'), p = P[i];
        if (S.dogru[i]) return;
        S.secim[i] = j;
        if (j === (p.d || {}).r) S.dogru[i] = true;
        else S.yan[i] = (S.yan[i] || 0) + 1;
        ciz(); return;
      }
      var b = e.target.closest('[data-is]');
      if (!b) return;
      var is = b.getAttribute('data-is'), k = +b.getAttribute('data-i');
      if (is === 'bak') { S.acik[k] = !S.acik[k]; ciz(); return; }
      if (is === 'sifirla') {
        /* Yalnız ekranda yeniden dener; kayıttaki durumu "Anladım" ya da "Anlamadım" deyince güncellenir. */
        S.durum = {}; S.secim = {}; S.dogru = {}; S.acik = {}; S.yan = {}; ciz(); return;
      }
      if (is === 'ogrendi' && !S.dogru[k]) return;
      var yan = S.yan[k] || 0; S.yan[k] = 0;
      if (is === 'anlamadi' || is === 'ogrenemedi') { delete S.secim[k]; delete S.dogru[k]; }
      kaydet(k, is, yan);
      ciz();
      var kutu = el.querySelector('.anl-parca[data-i="' + k + '"]');
      if (kutu && kutu.scrollIntoView && (is === 'anlamadi' || is === 'ogrenemedi')) kutu.scrollIntoView({ block: 'start', behavior: 'smooth' });
    });
  }

  /* ------------------------------------------------------------ ÖZET YARDIMCILARI */
  /* kayitlar: [{kod,no,konu,parca,baslik,durum,tur,yanlis,son}] -> {kod: {kod,no,konu,parcalar:{parca:kayit}}} */
  function konulara(kayitlar) {
    var m = {};
    (kayitlar || []).forEach(function (x) {
      var k = m[x.kod] || (m[x.kod] = { kod: x.kod, no: x.no, konu: x.konu, parcalar: {}, son: '' });
      k.parcalar[x.parca] = x;
      if (!k.son || x.son > k.son) k.son = x.son;
    });
    return m;
  }
  function parcaAdi(ic, kod, i, yedek) {
    var c = ic && ic[kod], p = c && c.parcalar && c.parcalar[i];
    return (p && p.b) || yedek || ('Kısım ' + (i + 1));
  }
  function durumYazi(x) {
    if (!x) return 'Bakmadı';
    if (x.durum === 'anladi') return 'Anladı';
    if (x.durum === 'ogrendi') return 'Açıklamayla öğrendi' + (x.tur > 1 ? ' (' + x.tur + ' tur)' : '');
    if (x.durum === 'anlamadi') return 'Anlamadı, açıklamayı okuyor';
    return 'Öğrenemedi' + (x.tur > 1 ? ' (' + x.tur + ' tur)' : '');
  }
  function durumSinif(x) { return !x ? 'bos' : TAMAM[x.durum] ? 'ok' : x.durum === 'ogrenemedi' ? 'zor' : 'bek'; }

  /* Öğrenci portfolyosu: "Konu kontrolüm" kartı. kayitlar ogr_anlamalarim'dan. */
  window.daAnlamaOgrenciKart = function (kayitlar, ic) {
    var m = konulara(kayitlar), L = Object.keys(m).map(function (k) { return m[k]; });
    var h = '<section class="pkart anl-ozet"><h2>Konu kontrolüm</h2>';
    if (!L.length) return h + '<p class="pbos">Bir konuyu inceledikten sonra en alttaki “Konuyu anladın mı?” bölümünü doldur. Burada hangi konuları öğrendiğin görünür.</p></section>';
    L.sort(function (a, b) { return a.son < b.son ? 1 : -1; });
    var tam = 0;
    h += '<ul class="anl-liste">' + L.map(function (k) {
      var top = ic && ic[k.kod] ? ic[k.kod].parcalar.length : Object.keys(k.parcalar).length;
      var ok = 0; Object.keys(k.parcalar).forEach(function (i) { if (TAMAM[k.parcalar[i].durum]) ok++; });
      var bitti = ok >= top; if (bitti) tam++;
      var url = (ic && ic[k.kod] && ic[k.kod].url) || (daOzelDers(k.kod) ? daSayfa(k.kod) : '');
      return '<li class="' + (bitti ? 'ok' : 'bek') + '"><span class="anl-l-tik">' + (bitti ? '✓' : '!') + '</span><div><b>Oturum ' + hx(k.no) + ' · ' + hx(k.konu) + '</b>' +
        '<span>' + (bitti ? 'Aferin, bu konuyu öğrendin.' : 'Tekrar bak, incele: ' + (top - ok) + ' kısım kaldı.') + '</span></div>' +
        (url && !bitti ? '<a class="btn" href="' + hx(url) + '">Tekrar incele</a>' : '') + '</li>';
    }).join('') + '</ul>';
    return h.replace('<h2>Konu kontrolüm</h2>', '<h2>Konu kontrolüm</h2><p class="note">' + tam + ' konuyu tamamen öğrendin, ' + (L.length - tam) + ' konuda tekrar bakman gereken kısım var.</p>') + '</section>';
  };

  /* Öğretmen ve yönetici: şubenin konu kontrolü. veri ogt_anlama_sube'den. */
  window.daAnlamaRapor = function (veri, ic) {
    var O = (veri && veri.ogrenciler) || [];
    if (veri && veri.kapali) return '<p class="note">Konu kontrolü modülü kapalı. Panel › Modüller’den açılabilir.</p>';
    var konu = {};
    O.forEach(function (g) {
      (g.kayitlar || []).forEach(function (x) {
        var k = konu[x.kod] || (konu[x.kod] = { kod: x.kod, no: x.no, konu: x.konu, parca: {} });
        (k.parca[x.parca] || (k.parca[x.parca] = { baslik: x.baslik, ok: [], bek: [], zor: [] }))[durumSinif(x)].push({ ad: g.ad, x: x });
      });
    });
    var L = Object.keys(konu).map(function (k) { return konu[k]; }).sort(function (a, b) { return (a.kod < b.kod ? -1 : 1); });
    L.sort(function (a, b) { return a.kod.split('-')[0] === b.kod.split('-')[0] ? a.no - b.no : (a.kod < b.kod ? -1 : 1); });
    if (!L.length) return '<p class="note">Henüz hiçbir öğrenci konu kontrolü yapmadı. Öğrenci girişi yapan öğrenci konu sayfasının sonundaki “Konuyu anladın mı?” bölümünü doldurunca burada görünür.</p>';
    var h = '<p class="note">Öğrenci her konunun sonunda her kısım için “Anladım / Anlamadım” der. Anlamadığı kısmın açıklamasını okur ve kontrol sorusunu doğru yanıtlayınca “Öğrendim” der. <b>Kırmızı</b>: öğrenci açıklamadan sonra da öğrenemedi, senin desteğin gerekebilir.</p>';
    h += L.map(function (k) {
      var parcalar = Object.keys(k.parca).sort();
      var zor = 0, bek = 0;
      parcalar.forEach(function (i) { zor += k.parca[i].zor.length; bek += k.parca[i].bek.length; });
      var ozet = (zor ? '<span class="rozet anl-r-zor">' + zor + ' öğrenemedi</span>' : '') + (bek ? '<span class="rozet bek">' + bek + ' tekrar bakıyor</span>' : '') + (!zor && !bek ? '<span class="rozet ok">Herkes anladı</span>' : '');
      return '<details class="anl-rapor"' + (zor ? ' open' : '') + '><summary><b>Oturum ' + hx(k.no) + ' · ' + hx(k.konu) + '</b> ' + ozet + '</summary>' +
        parcalar.map(function (i) {
          var p = k.parca[i];
          function kisi(a, cls) { return a.map(function (y) { return '<span class="anl-kisi ' + cls + '" title="' + hx(durumYazi(y.x) + (y.x.yanlis ? ' · kontrol sorusunda ' + y.x.yanlis + ' yanlış' : '')) + '">' + hx(y.ad) + (y.x.tur > 1 ? ' ×' + y.x.tur : '') + '</span>'; }).join(''); }
          return '<div class="anl-r-parca"><b>' + hx(parcaAdi(ic, k.kod, +i, p.baslik)) + '</b>' +
            '<div><small>Anladı / öğrendi (' + p.ok.length + ')</small>' + (kisi(p.ok, 'ok') || '<i>yok</i>') + '</div>' +
            (p.bek.length ? '<div><small>Tekrar bakıyor (' + p.bek.length + ')</small>' + kisi(p.bek, 'bek') + '</div>' : '') +
            (p.zor.length ? '<div><small>Öğrenemedi (' + p.zor.length + ')</small>' + kisi(p.zor, 'zor') + '</div>' : '') + '</div>';
        }).join('') + '</details>';
    }).join('');
    return h;
  };

  /* Tek öğrenci (öğrenci görünümü, denetim): kayitlar ogt_ogrenci_anlama'dan. */
  window.daAnlamaOgrenciRapor = function (kayitlar, ic) {
    var m = konulara(kayitlar), L = Object.keys(m).map(function (k) { return m[k]; });
    if (!L.length) return '<p class="note">Bu öğrenci henüz konu kontrolü yapmadı.</p>';
    return '<ul class="anl-liste">' + L.map(function (k) {
      return '<li><div><b>Oturum ' + hx(k.no) + ' · ' + hx(k.konu) + '</b><span>' + Object.keys(k.parcalar).sort().map(function (i) {
        var x = k.parcalar[i];
        return '<span class="anl-kisi ' + durumSinif(x) + '">' + hx(parcaAdi(ic, k.kod, +i, x.baslik)) + ': ' + hx(durumYazi(x)) + '</span>';
      }).join(' ') + '</span></div></li>';
    }).join('') + '</ul>';
  };
})();
