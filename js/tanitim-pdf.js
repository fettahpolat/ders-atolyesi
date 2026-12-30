/* Ders Atölyesi · Yarışma tanıtım PDF'i (docs/MIMARI.md 6.82, SQL 89)
   Yarışmanın bilgilerinden (ad, düzenleyen, tarihler, takım boyu, site, "Nedir", "Nasıl katılınır", not) A4 bir PDF hazırlar.
   Öğrenci bilgisi içermez. pdf-lib ve Türkçe harfli DejaVu yazı tipi yalnız gerektiğinde yüklenir (js/pdflib/).
   daTanitimPdf(y) -> Promise<Uint8Array> · daTanitimAdres(kod) -> velinin açacağı tanıtım sayfası */
(function () {
  var yuk = null;
  function betik(src) {
    return new Promise(function (tamam, red) {
      var el = document.createElement('script'); el.src = src; el.onload = tamam; el.onerror = function () { red(new Error('PDF aracı yüklenemedi.')); };
      document.head.appendChild(el);
    });
  }
  function hazirla() {
    if (yuk) return yuk;
    var k = (window.daKok ? daKok() : '') + 'js/pdflib/';
    yuk = Promise.all([window.PDFLib ? 0 : betik(k + 'pdf-lib.min.js'), window.fontkit ? 0 : betik(k + 'fontkit.umd.min.js'),
      fetch(k + 'DejaVuSans.ttf').then(function (r) { return r.arrayBuffer(); }), fetch(k + 'DejaVuSans-Bold.ttf').then(function (r) { return r.arrayBuffer(); })])
      .then(function (s) { return { normal: s[2], kalin: s[3] }; })
      .catch(function (e) { yuk = null; throw e; });
    return yuk;
  }
  function tarih(t) { return t ? new Date(t + 'T12:00:00').toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', weekday: 'long' }) : ''; }
  function boy(y) {
    if (y.en_az && y.en_cok) return y.en_az === y.en_cok ? y.en_az + ' kişilik takım' : y.en_az + '-' + y.en_cok + ' kişilik takım';
    if (y.en_cok) return 'Takımda en çok ' + y.en_cok + ' kişi';
    if (y.en_az) return 'Takımda en az ' + y.en_az + ' kişi';
    return '';
  }
  window.daTanitimAdres = function (kod) {
    var kok = location.origin + location.pathname.replace(/[^/]*$/, '');
    return kok + 'yarisma-tanitim.html?k=' + encodeURIComponent(kod);
  };
  window.daTanitimDosyaAdi = function (y) {
    return 'yarisma-' + (y.ad || 'tanitim').toLocaleLowerCase('tr').replace(/ı/g, 'i').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) + '.pdf';
  };
  window.daTanitimPdf = function (y) {
    return hazirla().then(function (f) {
      var L = window.PDFLib;
      return L.PDFDocument.create().then(function (doc) {
        doc.registerFontkit(window.fontkit);
        doc.setTitle(y.ad + ' · Yarışma tanıtımı'); doc.setCreator('Ders Atölyesi'); doc.setLanguage('tr-TR');
        return Promise.all([doc.embedFont(f.normal, { subset: true }), doc.embedFont(f.kalin, { subset: true })]).then(function (yt) {
          var N = yt[0], K = yt[1], W = 595.28, H = 841.89, M = 56, sayfa = doc.addPage([W, H]), yY = H - M;
          var MAVI = L.rgb(0.13, 0.32, 0.62), GRI = L.rgb(0.35, 0.35, 0.4), SIYAH = L.rgb(0.1, 0.1, 0.12);
          function yeni() { sayfa = doc.addPage([W, H]); yY = H - M; }
          function satirlar(metin, font, boyut, gen) {
            var cikti = [];
            String(metin || '').split(/\r?\n/).forEach(function (par) {
              var s = '', kel = par.split(/\s+/).filter(Boolean);
              if (!kel.length) { cikti.push(''); return; }
              kel.forEach(function (k) {
                var d = s ? s + ' ' + k : k;
                if (font.widthOfTextAtSize(d, boyut) <= gen) { s = d; return; }
                if (s) cikti.push(s);
                while (font.widthOfTextAtSize(k, boyut) > gen) { var i = k.length; while (i > 1 && font.widthOfTextAtSize(k.slice(0, i), boyut) > gen) i--; cikti.push(k.slice(0, i)); k = k.slice(i); }
                s = k;
              });
              cikti.push(s);
            });
            return cikti;
          }
          function yaz(metin, font, boyut, renk, ara) {
            satirlar(metin, font, boyut, W - 2 * M).forEach(function (s) {
              if (yY - boyut < M) yeni();
              yY -= boyut * 1.35;
              if (s) sayfa.drawText(s, { x: M, y: yY, size: boyut, font: font, color: renk });
            });
            yY -= ara || 0;
          }
          function bolum(baslik, metin) {
            if (!metin) return;
            if (yY - 60 < M) yeni();
            yaz(baslik, K, 13, MAVI, 4); yaz(metin, N, 11, SIYAH, 14);
          }
          sayfa.drawRectangle({ x: 0, y: H - 10, width: W, height: 10, color: MAVI });
          yaz('Yarışma tanıtımı', N, 11, GRI, 6);
          yaz(y.ad, K, 22, SIYAH, 8);
          if (y.duzenleyen) yaz('Düzenleyen: ' + y.duzenleyen, N, 11, GRI, 14);
          var bilgi = [['Son başvuru', tarih(y.son_basvuru)], ['Yarışma günü', tarih(y.tarih)], ['Takım', boy(y)], ['Yarışmanın sitesi', y.baglanti || '']].filter(function (x) { return x[1]; });
          if (bilgi.length) {
            bilgi.forEach(function (x) {
              if (yY - 20 < M) yeni();
              yY -= 16; sayfa.drawText(x[0] + ':', { x: M, y: yY, size: 11, font: K, color: SIYAH });
              var s = satirlar(x[1], N, 11, W - 2 * M - 120);
              s.forEach(function (t, i) { if (i) yY -= 15; sayfa.drawText(t, { x: M + 120, y: yY, size: 11, font: N, color: SIYAH }); });
            });
            yY -= 18;
          }
          bolum('Bu yarışma nedir?', y.nedir || y.tanitim_nedir);
          bolum('Nasıl katılınır?', y.katilim || y.tanitim_katilim);
          bolum('Ek bilgi', y.notlar);
          if (yY - 40 < M) yeni();
          yY -= 10; sayfa.drawLine({ start: { x: M, y: yY }, end: { x: W - M, y: yY }, thickness: 0.5, color: GRI }); yY -= 4;
          yaz('Katılmak için öğretmene yanıt vermeniz yeterlidir. · Ders Atölyesi', N, 9, GRI, 0);
          return doc.save();
        });
      });
    });
  };
})();
