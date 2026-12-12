/* Ders Atölyesi · Öğretmen sunumları (PDF → tahta sunumu)
   Dosya Supabase Storage'daki gizli "sunumlar" kovasında durur; kim görür
   kuralını veritabanı uygular (supabase/08_sunumlar.sql).
   PDF sayfaları pdf.js ile (js/pdfjs/, sitenin içinde) tuvale çizilir;
   tahta düğmeleri, kalem ve süre sayacı mevcut tahta sunumuyla aynıdır. */

var SUNUM_SINIR = 50 * 1024 * 1024; // ücretsiz plan: dosya başına 50 MB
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
  if (dosya.size > SUNUM_SINIR) return 'Dosya ' + sunumBoyut(dosya.size) + '. En çok 50 MB olabilir. PowerPoint\'te PDF\'e kaydederken "En küçük boyut" seçeneğini dene.';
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
      return sb.storage.from('sunumlar').upload(yol, new Blob([buf], { type: 'application/pdf' }), { contentType: 'application/pdf', upsert: false });
    });
  }).then(function (r) {
    if (r.error) throw r.error;
    durum('Kaydediliyor…');
    return sb.from('sunumlar').insert({
      id: id, ogretmen_id: uid, ders_id: bilgi.ders_id, oturum_id: bilgi.oturum_id || null,
      baslik: bilgi.baslik, yol: yol, boyut: dosya.size, sayfa: sayfa, paylas: !!bilgi.paylas
    }).select('*').single().then(function (r2) {
      if (r2.error) {
        return sb.storage.from('sunumlar').remove([yol]).then(function () { throw r2.error; }, function () { throw r2.error; });
      }
      return r2.data;
    });
  });
}

/* Silme: önce dosya, sonra satır. */
function sunumSil(sb, s) {
  return sb.storage.from('sunumlar').remove([s.yol]).then(function (r) {
    if (r.error) throw r.error;
    return sb.from('sunumlar').delete().eq('id', s.id);
  }).then(function (r) { if (r.error) throw r.error; });
}

/* ---------- sunum.html: tahtada göster ---------- */
function initSunum() {
  var stage = document.querySelector('.stage'), baslik = document.querySelector('.btitle'), cnt = document.getElementById('cnt');
  var arama = new URLSearchParams(location.search), id = arama.get('id') || '', geri = arama.get('geri') || 'sinif.html';
  if (!/^[a-z]+\.html$/.test(geri)) geri = 'sinif.html';
  var gx = document.querySelector('.bx'); if (gx) gx.href = geri;
  function mesaj(m) { stage.innerHTML = '<section class="slide on pdfmesaj"><div class="sl"><p class="lead">' + daHx(m) + '</p></div></section>'; if (cnt) cnt.textContent = ''; }
  if (!daAcik()) { mesaj('Öğretmen girişi henüz kurulmadı.'); return; }
  if (!/^[0-9a-f-]{36}$/.test(id)) { mesaj('Sunum adresi eksik. Sınıflarım > Sunumlar bölümünden aç.'); return; }
  var sb, pdf, cizildi = {}, olcu = '';
  mesaj('Sunum yükleniyor…');
  daSupa().then(function (s) { sb = s; return daBen(); }).then(function (r) {
    if (!r.ben) { location.replace('giris.html?geri=' + encodeURIComponent('sunum.html?id=' + id)); return null; }
    return sb.from('sunumlar').select('id, baslik, yol, sayfa').eq('id', id).maybeSingle();
  }).then(function (r) {
    if (!r) return null;
    if (r.error) throw r.error;
    if (!r.data) throw new Error('Sunum bulunamadı ya da görme yetkin yok.');
    document.title = r.data.baslik + ' · Tahta';
    if (baslik) baslik.textContent = r.data.baslik;
    return sb.storage.from('sunumlar').download(r.data.yol);
  }).then(function (r) {
    if (!r) return null;
    if (r.error) throw new Error('Dosya indirilemedi. İnternet bağlantısını kontrol et.');
    return r.data.arrayBuffer();
  }).then(function (buf) {
    if (!buf) return null;
    return daPdfAc(buf);
  }).then(function (p) {
    if (!p) return;
    pdf = p;
    var h = [];
    for (var i = 1; i <= pdf.numPages; i++) h.push('<section class="slide pdfslide" data-i="' + (i - 1) + '"><canvas aria-label="Sayfa ' + i + '"></canvas></section>');
    stage.innerHTML = h.join('');
    document.addEventListener('slide', function (e) { goster(e.detail); });
    window.addEventListener('resize', yenidenCiz);
    document.addEventListener('fullscreenchange', function () { setTimeout(yenidenCiz, 150); });
    initBoard();
  }).catch(function (e) { mesaj(e && e.message ? e.message : 'Sunum açılamadı.'); });

  var simdiki = 0, zaman = null;
  function goster(i) {
    simdiki = i;
    ciz(i); if (i + 1 < pdf.numPages) ciz(i + 1); if (i > 0) ciz(i - 1);
  }
  function yenidenCiz() {
    clearTimeout(zaman);
    zaman = setTimeout(function () { cizildi = {}; goster(simdiki); }, 200);
  }
  function ciz(i) {
    var sec = stage.querySelector('.pdfslide[data-i="' + i + '"]');
    if (!sec) return;
    var w = stage.clientWidth, h = stage.clientHeight, anahtar = w + 'x' + h;
    if (cizildi[i] === anahtar) return;
    cizildi[i] = anahtar;
    pdf.getPage(i + 1).then(function (sayfa) {
      var v1 = sayfa.getViewport({ scale: 1 });
      var olcek = Math.min((w - 24) / v1.width, (h - 24) / v1.height);
      var dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      var v = sayfa.getViewport({ scale: olcek * dpr });
      var cv = sec.querySelector('canvas'), ctx = cv.getContext('2d');
      cv.width = Math.floor(v.width); cv.height = Math.floor(v.height);
      cv.style.width = Math.floor(v.width / dpr) + 'px'; cv.style.height = Math.floor(v.height / dpr) + 'px';
      return sayfa.render({ canvasContext: ctx, viewport: v }).promise;
    }).catch(function () { cizildi[i] = ''; });
  }
}
