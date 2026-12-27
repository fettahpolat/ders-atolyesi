/* Ders Atölyesi · Öğretmen sunumları (PDF → tahta sunumu)
   Dosya kuryeyle Google Drive'da ya da Supabase'in gizli "sunumlar" kovasında durur (js/dosya.js, 6.73);
   kim görür kuralını veritabanı uygular (supabase/08_sunumlar.sql, 79_dosya_kuryesi.sql).
   PDF sayfaları pdf.js ile (js/pdfjs/, sitenin içinde) tuvale çizilir;
   tahta düğmeleri, kalem ve süre sayacı mevcut tahta sunumuyla aynıdır. */

var SUNUM_PDFJS = '3.11.174';

function daPdf() {
  if (window.__daPdf) return window.__daPdf;
  window.__daPdf = new Promise(function (ok, no) {
    function kur() {
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = daKok() + 'js/pdfjs/pdf.worker.min.js?v=' + SUNUM_PDFJS;
      ok(window.pdfjsLib);
    }
    if (window.pdfjsLib) { kur(); return; }
    var el = document.createElement('script');
    el.src = daKok() + 'js/pdfjs/pdf.min.js?v=' + SUNUM_PDFJS;
    el.onload = kur;
    el.onerror = function () { window.__daPdf = null; no(new Error('PDF gösterici yüklenemedi.')); };
    document.head.appendChild(el);
  });
  return window.__daPdf;
}
/* PDF'i açar. Güvenlik: PDF içindeki yazı tiplerinden kod üretimi kapalı. */
function daPdfAc(veri) {
  return daPdf().then(function (lib) {
    return lib.getDocument({ data: veri, isEvalSupported: false, enableXfa: false }).promise;
  });
}

function sunumBoyut(b) { return b >= 1048576 ? (b / 1048576).toFixed(1).replace('.', ',') + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB'; }

/* Seçilen dosya yüklenebilir mi? Sorun varsa açıklama döner, yoksa ''. */
function sunumKontrol(dosya) {
  if (!dosya) return 'Önce bir dosya seç.';
  var ad = (dosya.name || '').toLowerCase();
  if (/\.(pptx?|ppsx?|odp|key)$/.test(ad)) {
    return 'PowerPoint dosyası tarayıcıda doğrudan gösterilemiyor. PowerPoint\'te Dosya > Farklı Kaydet > PDF seçip ' +
      'kaydettiğin PDF dosyasını yükle. Slaytlar aynen görünür; animasyonlar PDF\'te olmaz.';
  }
  if (!/\.pdf$/.test(ad) && dosya.type !== 'application/pdf') return 'Yalnızca PDF dosyası yükleyebilirsin.';
  if (dosya.size > daDosyaMB('sunumlar') * 1048576) return 'Dosya ' + sunumBoyut(dosya.size) + '. En çok ' + daDosyaMB('sunumlar') + ' MB olabilir. PowerPoint\'te PDF\'e kaydederken "En küçük boyut" seçeneğini dene.';
  if (!dosya.size) return 'Dosya boş görünüyor.';
  return '';
}

function sunumKimlik() {
  if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
  var b = new Uint8Array(16); crypto.getRandomValues(b);
  b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128;
  var h = Array.prototype.map.call(b, function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
  return h.slice(0, 8) + '-' + h.slice(8, 12) + '-' + h.slice(12, 16) + '-' + h.slice(16, 20) + '-' + h.slice(20);
}

/* Yükleme: PDF mi diye bakar, sayfa sayısını okur, dosyayı koyar, satırı yazar.
   Satır yazılamazsa dosyayı geri siler. bilgi: {ders_id, oturum_id, baslik, paylas}. */
function sunumYukle(sb, uid, bilgi, dosya, durum) {
  var hata = sunumKontrol(dosya);
  if (hata) return Promise.reject(new Error(hata));
  var id = sunumKimlik(), yol = uid + '/' + id + '.pdf', sayfa = null;
  durum = durum || function () {};
  durum('Dosya okunuyor…');
  return dosya.arrayBuffer().then(function (buf) {
    var bas = new Uint8Array(buf.slice(0, 5));
    if (String.fromCharCode.apply(null, bas) !== '%PDF-') throw new Error('Bu dosya PDF değil. PowerPoint\'te Farklı Kaydet > PDF ile kaydet.');
    return daPdfAc(buf.slice(0)).then(function (pdf) { sayfa = pdf.numPages; pdf.destroy(); }, function () {
      throw new Error('PDF açılamadı; dosya bozuk ya da parolalı olabilir.');
    }).then(function () {
      durum('Yükleniyor (' + sunumBoyut(dosya.size) + ', ' + sayfa + ' sayfa)…');
      return daDosya();
    }).then(function (d) {
      return d.yukle(sb, 'sunumlar', yol, dosya, { tur: 'application/pdf', ad: bilgi.baslik.replace(/\.pdf$/i, '') + '.pdf',
        durum: function (y) { durum('Yükleniyor: %' + y + ' (' + sunumBoyut(dosya.size) + ', ' + sayfa + ' sayfa)'); } });
    });
  }).then(function () {
    durum('Kaydediliyor…');
    return sb.from('sunumlar').insert({
      id: id, ogretmen_id: uid, ders_id: bilgi.ders_id, oturum_id: bilgi.oturum_id || null,
      baslik: bilgi.baslik, yol: yol, boyut: dosya.size, sayfa: sayfa, paylas: !!bilgi.paylas
    }).select('*').single().then(function (r2) {
      if (r2.error) {
        return daDosya().then(function (d) { return d.sil(sb, 'sunumlar', yol); }).then(function () { throw r2.error; }, function () { throw r2.error; });
      }
      return r2.data;
    });
  });
}

/* Silme: önce dosya, sonra satır. */
function sunumSil(sb, s) {
  return daDosya().then(function (d) { return d.sil(sb, 'sunumlar', s.yol); }).then(function () {
    return sb.from('sunumlar').delete().eq('id', s.id);
  }).then(function (r) { if (r.error) throw r.error; });
}

/* ---------- PDF ekranı: sunum.html (öğretmenin sunumu) ve oku.html (sitenin kitabı) ortak ----------
   Sayfa çevirme (düğme, ok tuşu, parmakla kaydırma), yakınlaştırma (düğme, iki parmak, Ctrl + tekerlek),
   indirme ve kaldığı sayfa. Kaldığı sayfa bu tarayıcıda, kişiye göre saklanır (docs/MIMARI.md 6.4). */
var SUNUM_ENCOK = 4, SUNUM_PIKSEL = 12e6; // iOS tek tuvalde 16,7 milyon pikselden fazlasını çizmez

/* Ortak bilgisayarda öğrenciler birbirinin sayfasından devam etmesin: anahtar kişiye bağlı. */
function sunumKisi() {
  if (window.DA && DA.ben && DA.ben.id) return 'p' + DA.ben.id;
  try {
    if (localStorage.getItem('da_ogr_token')) {
      var o = JSON.parse(localStorage.getItem('da_ogr_ozet') || 'null');
      if (o) return 'o' + (o.id || [o.ad, o.kurum, o.sube, o.ders].join('.'));
    }
  } catch (e) {}
  return 'z';
}
function sunumKaldi(ne, sayfa) {
  var k = 'da_kaldi_' + ne + '_' + sunumKisi();
  try {
    if (sayfa === undefined) return parseInt(localStorage.getItem(k), 10) || 0;
    localStorage.setItem(k, String(sayfa));
  } catch (e) {}
  return 0;
}

function sunumMesaj(m) {
  var stage = document.querySelector('.stage'), cnt = document.getElementById('cnt');
  stage.innerHTML = '<section class="slide on pdfmesaj"><div class="sl"><p class="lead">' + daHx(m) + '</p></div></section>';
  if (cnt) cnt.textContent = '';
}

/* o: {ne: kayıt adı, buf: PDF baytları, indir: {url, ad} (yoksa PDF'in kendisi iner), ad: dosya adı} */
function sunumEkrani(o) {
  var stage = document.querySelector('.stage'), nav = document.querySelector('.bnav');
  var blobUrl = URL.createObjectURL(new Blob([o.buf], { type: 'application/pdf' })); // pdf.js baytları devralır: önce kopya
  return daPdfAc(o.buf).then(function (pdf) {
    var n = pdf.numPages, simdiki = 0, zum = 1, zaman = null, durum = {}, h = [];
    for (var i = 1; i <= n; i++) h.push('<section class="slide pdfslide" data-i="' + (i - 1) + '"><canvas aria-label="Sayfa ' + i + '"></canvas></section>');
    stage.innerHTML = h.join('');
    var bolum = Array.prototype.slice.call(stage.querySelectorAll('.pdfslide'));

    function dugme(yazi, ad, is) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'zdug'; b.textContent = yazi; b.title = ad; b.setAttribute('aria-label', ad); b.onclick = is;
      nav.insertBefore(b, document.getElementById('fs')); return b;
    }
    var eksi = dugme('−', 'Uzaklaştır (-)', function () { yakinlastir(zum / 1.25); });
    var oran = dugme('%100', 'Sayfayı sığdır (0)', function () { yakinlastir(1); }); oran.classList.add('zoran');
    var arti = dugme('+', 'Yakınlaştır (+)', function () { yakinlastir(zum * 1.25); });
    var ind = document.createElement('a');
    ind.className = 'zindir'; ind.href = o.indir ? o.indir.url : blobUrl; ind.download = o.indir ? o.indir.ad : o.ad;
    ind.textContent = 'İndir'; nav.insertBefore(ind, document.getElementById('fs'));

    /* --- çizim: yalnız açık sayfa ve komşuları bellekte durur --- */
    function sigdir(v1) { return Math.min((stage.clientWidth - 24) / v1.width, (stage.clientHeight - 24) / v1.height); }
    function boyla(i) {
      var d = durum[i], cv = bolum[i].querySelector('canvas');
      if (!d || !d.v1) return;
      var k = sigdir(d.v1) * zum;
      cv.style.width = Math.floor(d.v1.width * k) + 'px'; cv.style.height = Math.floor(d.v1.height * k) + 'px';
    }
    function ciz(i) {
      if (i < 0 || i >= n || !stage.clientWidth) return;
      var anahtar = stage.clientWidth + 'x' + stage.clientHeight + 'x' + zum;
      var d = durum[i] = durum[i] || {};
      if (d.anahtar === anahtar) return;
      d.anahtar = anahtar;
      if (d.is) { d.is.cancel(); d.is = null; }
      pdf.getPage(i + 1).then(function (sayfa) {
        if (durum[i] !== d || d.anahtar !== anahtar) return null;
        d.v1 = sayfa.getViewport({ scale: 1 });
        boyla(i);
        var k = sigdir(d.v1) * zum * Math.min(window.devicePixelRatio || 1, 2.5);
        k = Math.min(k, Math.sqrt(SUNUM_PIKSEL / (d.v1.width * d.v1.height)));
        var v = sayfa.getViewport({ scale: k }), cv = document.createElement('canvas');
        cv.width = Math.floor(v.width); cv.height = Math.floor(v.height);
        cv.setAttribute('aria-label', 'Sayfa ' + (i + 1));
        var is = d.is = sayfa.render({ canvasContext: cv.getContext('2d'), viewport: v });
        return is.promise.then(function () {
          if (durum[i] !== d || d.anahtar !== anahtar) return;
          d.is = null;
          var eski = bolum[i].querySelector('canvas');
          bolum[i].replaceChild(cv, eski); eski.width = eski.height = 0; // çizilmiş tuvali tek seferde değiştir: ekran titremez
          boyla(i);
        });
      }).catch(function () { if (d.anahtar === anahtar) d.anahtar = ''; });
    }
    function tazele() {
      Object.keys(durum).forEach(function (k) {
        if (Math.abs(k - simdiki) <= 1) return;
        if (durum[k].is) durum[k].is.cancel();
        var cv = bolum[k].querySelector('canvas'); cv.width = cv.height = 0;
        delete durum[k];
      });
      ciz(simdiki);
      if (zum === 1) { ciz(simdiki + 1); ciz(simdiki - 1); }
    }
    function sonra() { clearTimeout(zaman); zaman = setTimeout(tazele, 180); }

    /* --- yakınlaştırma: (x, y) ekrandaki nokta yerinde kalır --- */
    /* Kalem açıkken sayfa yerinde durur, yoksa çizim altındaki yazıdan kayar */
    function ciziyor() { return document.body.classList.contains('drawing'); }
    function yakinlastir(z, x, y) {
      if (ciziyor()) return;
      z = Math.max(1, Math.min(SUNUM_ENCOK, z)); if (z < 1.04) z = 1;
      var s = bolum[simdiki], cv = s.querySelector('canvas'), r = s.getBoundingClientRect(), c = cv.getBoundingClientRect();
      if (x === undefined) { x = r.left + r.width / 2; y = r.top + r.height / 2; }
      var ox = (x - c.left) / (c.width || 1), oy = (y - c.top) / (c.height || 1);
      zum = z; boyla(simdiki);
      c = cv.getBoundingClientRect();
      s.scrollLeft += c.left + ox * c.width - x; s.scrollTop += c.top + oy * c.height - y;
      document.body.classList.toggle('yakin', zum > 1);
      oran.textContent = '%' + Math.round(zum * 100);
      eksi.disabled = zum <= 1; arti.disabled = zum >= SUNUM_ENCOK;
      sonra();
    }

    /* --- sayfa değişimi --- */
    document.addEventListener('slide', function (e) {
      simdiki = e.detail;
      bolum[simdiki].scrollLeft = bolum[simdiki].scrollTop = 0;
      boyla(simdiki); tazele();
      sunumKaldi(o.ne, simdiki + 1);
    });
    function cevir(yon) { document.getElementById(yon > 0 ? 'enext' : 'eprev').click(); }

    /* --- dokunma: tek parmak sayfayı çevirir, iki parmak yakınlaştırır; yakındayken tek parmak sayfayı gezdirir --- */
    var dok = null, kay = false;
    function ara(t) { return Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY); }
    function komsu(dx) {
      bolum.forEach(function (s, k) {
        var u = k - simdiki, yan = Math.abs(u) === 1 && dx !== null;
        s.classList.toggle('komsu', yan);
        s.style.transform = dx !== null && Math.abs(u) <= 1 ? 'translateX(calc(' + (u * 100) + '% + ' + dx + 'px))' : '';
      });
    }
    stage.addEventListener('touchstart', function (e) {
      if (kay || ciziyor()) return;
      if (e.touches.length === 2) { komsu(null); dok = { iki: ara(e.touches), z: zum }; return; }
      if (e.touches.length > 2) { dok = null; return; }
      var t = e.touches[0], s = bolum[simdiki];
      dok = { x: t.clientX, y: t.clientY, dx: 0, dy: 0, t: Date.now(), sol: s.scrollLeft <= 1, sag: s.scrollLeft + s.clientWidth >= s.scrollWidth - 1 };
    }, { passive: true });
    stage.addEventListener('touchmove', function (e) {
      if (!dok) return;
      if (dok.iki) {
        if (e.touches.length < 2) return;
        e.preventDefault();
        yakinlastir(dok.z * ara(e.touches) / dok.iki, (e.touches[0].clientX + e.touches[1].clientX) / 2, (e.touches[0].clientY + e.touches[1].clientY) / 2);
        return;
      }
      dok.dx = e.touches[0].clientX - dok.x; dok.dy = e.touches[0].clientY - dok.y;
      if (zum > 1) return;
      e.preventDefault();
      if (Math.abs(dok.dx) < 8 && !dok.oldu) return;
      dok.oldu = true;
      var son = dok.dx > 0 ? simdiki === 0 : simdiki === n - 1;
      komsu(son ? dok.dx / 4 : dok.dx);
    }, { passive: false });
    function birak(e) {
      var d = dok; if (!d) return;
      if (d.iki) { if (!e.touches.length) dok = null; return; }
      dok = null;
      var yon = d.dx < 0 ? 1 : -1, yatay = Math.abs(d.dx) > Math.abs(d.dy) * 1.3;
      var var_ = simdiki + yon >= 0 && simdiki + yon < n;
      if (zum > 1) {
        if (e.type === 'touchend' && yatay && Math.abs(d.dx) > 70 && var_ && (yon > 0 ? d.sag : d.sol)) cevir(yon);
        return;
      }
      if (!d.oldu) return;
      var hizli = Date.now() - d.t < 300 && Math.abs(d.dx) > 35;
      var don = e.type === 'touchend' && yatay && var_ && (hizli || Math.abs(d.dx) > stage.clientWidth * .22);
      kay = true; stage.classList.add('kayiyor');
      komsu(don ? -yon * stage.clientWidth : 0);
      setTimeout(function () {
        stage.classList.remove('kayiyor');
        komsu(null); kay = false;
        if (don) cevir(yon);
      }, 210);
    }
    stage.addEventListener('touchend', birak);
    stage.addEventListener('touchcancel', birak);

    /* --- fare: Ctrl + tekerlek yakınlaştırır, yakındayken sürükleyerek gezilir --- */
    stage.addEventListener('wheel', function (e) {
      if ((!e.ctrlKey && !e.metaKey) || ciziyor()) return;
      e.preventDefault(); yakinlastir(zum * Math.exp(-e.deltaY / 300), e.clientX, e.clientY);
    }, { passive: false });
    var tut = null;
    stage.addEventListener('mousedown', function (e) {
      if (zum === 1 || e.button || !e.target.closest('.pdfslide')) return;
      var s = bolum[simdiki]; e.preventDefault();
      tut = { x: e.clientX, y: e.clientY, l: s.scrollLeft, t: s.scrollTop };
    });
    window.addEventListener('mousemove', function (e) {
      if (!tut) return;
      var s = bolum[simdiki]; s.scrollLeft = tut.l - (e.clientX - tut.x); s.scrollTop = tut.t - (e.clientY - tut.y);
    });
    window.addEventListener('mouseup', function () { tut = null; });
    /* Yakındayken dokunmak/tıklamak sayfayı çevirmesin (initBoard yarım ekran tıklaması) */
    stage.addEventListener('click', function (e) { if (zum > 1 && e.target.closest('.pdfslide')) e.stopImmediatePropagation(); }, true);
    document.addEventListener('keydown', function (e) {
      if (ciziyor() || e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
      if (e.key === '+' || e.key === '=') yakinlastir(zum * 1.25);
      else if (e.key === '-') yakinlastir(zum / 1.25);
      else if (e.key === '0') yakinlastir(1);
      else if (e.key === 'ArrowDown') bolum[simdiki].scrollTop += 80;
      else if (e.key === 'ArrowUp') bolum[simdiki].scrollTop -= 80;
    });

    window.addEventListener('resize', sonra);
    document.addEventListener('fullscreenchange', sonra);

    /* --- kaldığı yer: adreste sayfa yoksa son bakılan sayfa açılır --- */
    var kaldi = sunumKaldi(o.ne);
    if (!/^#\d+$/.test(location.hash) && kaldi > 1 && kaldi <= n) {
      history.replaceState(null, '', '#' + kaldi);
      var k = document.createElement('div'); k.className = 'kaldi'; k.setAttribute('role', 'status');
      k.innerHTML = '<span>Kaldığın yer: sayfa ' + kaldi + '</span><button type="button">Baştan başla</button>';
      k.querySelector('button').onclick = function () { k.remove(); location.hash = '#1'; };
      document.querySelector('.board').appendChild(k);
      setTimeout(function () { k.remove(); }, 6000);
    }
    yakinlastir(1);
    initBoard();
    /* Yazdırma: ekranda yalnız birkaç sayfa çizili olduğundan PDF'in kendisi açılır */
    document.getElementById('pr').onclick = function () { window.open(blobUrl, '_blank'); };
    if (!document.documentElement.requestFullscreen) document.getElementById('fs').hidden = true;
  });
}

/* ---------- sunum.html: öğretmenin yüklediği PDF ---------- */
function initSunum() {
  var baslik = document.querySelector('.btitle');
  var arama = new URLSearchParams(location.search), id = arama.get('id') || '', geri = arama.get('geri') || 'sinif.html', ad = 'sunum';
  if (!/^[a-z]+\.html$/.test(geri)) geri = 'sinif.html';
  var gx = document.querySelector('.bx'); if (gx) gx.href = geri;
  if (!daAcik()) { sunumMesaj('Öğretmen girişi henüz kurulmadı.'); return; }
  if (!/^[0-9a-f-]{36}$/.test(id)) { sunumMesaj('Sunum adresi eksik. Sınıflarım > Sunumlar bölümünden aç.'); return; }
  var sb;
  sunumMesaj('Sunum yükleniyor…');
  daSupa().then(function (s) { sb = s; return daBen(); }).then(function (r) {
    if (!r.ben) { location.replace('giris.html?geri=' + encodeURIComponent('sunum.html?id=' + id)); return null; }
    return sb.from('sunumlar').select('id, baslik, yol, sayfa').eq('id', id).maybeSingle();
  }).then(function (r) {
    if (!r) return null;
    if (r.error) throw r.error;
    if (!r.data) throw new Error('Sunum bulunamadı ya da görme yetkin yok.');
    ad = r.data.baslik;
    document.title = ad + ' · Tahta';
    if (baslik) baslik.textContent = ad;
    return daDosya().then(function (d) { return d.indir(sb, 'sunumlar', r.data.yol); })
      .catch(function (e) { throw new Error(e && e.kod ? e.message : 'Dosya indirilemedi. İnternet bağlantısını kontrol et.'); });
  }).then(function (buf) {
    if (!buf) return null;
    return sunumEkrani({ ne: id, buf: buf, ad: ad.replace(/[\\/:*?"<>|]+/g, ' ').trim() + '.pdf' });
  }).catch(function (e) { sunumMesaj(e && e.message ? e.message : 'Sunum açılamadı.'); });
}

/* ---------- oku.html: sitenin kendi kitabı ve sınıf sunumu ---------- */
var OKU = {
  kitap: { ad: 'Sıfırdan Zirveye', pdf: 'assets/kitap/sifirdan-zirveye.pdf' },
  sunum: { ad: 'Sıfırdan Zirveye · Sınıf sunumu', pdf: 'assets/kitap/sifirdan-zirveye-sunum.pdf', indir: 'assets/kitap/sifirdan-zirveye-sunum.pptx' }
};
function initOku() {
  var ne = new URLSearchParams(location.search).get('d') || 'kitap', d = Object.prototype.hasOwnProperty.call(OKU, ne) ? OKU[ne] : null;
  if (!d) { sunumMesaj('Bu kitap bulunamadı.'); return; }
  document.title = d.ad; document.querySelector('.btitle').textContent = d.ad;
  sunumMesaj('Yükleniyor…');
  /* Kaldığı sayfa kişiye bağlı: personel oturumu belli olana dek (en çok 3 sn) bekle */
  var kim = new Promise(function (ok) {
    if (!window.DA || DA.hazir || !daAcik()) { ok(); return; }
    document.addEventListener('dahazir', ok, { once: true }); setTimeout(ok, 3000);
  });
  Promise.all([fetch(d.pdf).then(function (r) { if (!r.ok) throw new Error(); return r.arrayBuffer(); })
    .catch(function () { throw new Error('Dosya indirilemedi. İnternet bağlantısını kontrol et.'); }), kim]).then(function (r) {
    return sunumEkrani({ ne: ne, buf: r[0], ad: d.pdf.split('/').pop(), indir: d.indir ? { url: d.indir, ad: d.indir.split('/').pop() } : null });
  }).catch(function (e) { sunumMesaj(e && e.message ? e.message : 'Açılamadı.'); });
}

/* kitap.html: "Kaldığın yerden devam et" */
function initKitap() {
  function yaz() {
    var b = document.getElementById('kitap-devam'), k = sunumKaldi('kitap');
    b.hidden = k < 2; b.textContent = 'Devam et: sayfa ' + k; b.href = 'oku.html?d=kitap#' + k;
  }
  yaz(); document.addEventListener('dahazir', yaz); window.addEventListener('pageshow', yaz);
}
