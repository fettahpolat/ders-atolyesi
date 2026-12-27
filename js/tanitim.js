/* Ders Atölyesi · Tanıtım anasayfası (16_tanitim.sql, docs/MIMARI.md §6.12)
   1) daTanitimAnasayfa(): index.html'de girişsiz ziyaretçiye tanıtım bölümlerini çizer
      (karşılama, video, görseller, başarılar, verilen dersler, duyurular). Tablo yoksa ya da
      okunamazsa sabit karşılama ve giriş kutusu yerinde kalır. index.html?tanitim=1 girişliyken
      ziyaretçi görünümünü önizler.
   2) daTanitimYonet(el, sb): zümre panelindeki "Tanıtım sayfası" bölümü. Bölümleri açar/kapatır,
      sıralar, başlık/metin, video (dosya ya da YouTube), görsel, başarı ve duyuru ekler.
      Yazma izni veritabanında: tanitim_yoneticisi() (tanitim_yonet yetkisi ya da tam yetkili). */

var DA_TN_TUR = { gorseller: 'Görsel', basarilar: 'Başarı', duyurular: 'Duyuru' };

function daTnDosyaAdresi(ad) {
  return daAcikDosya('tanitim', ad);
}
function daTnYoutubeId(u) {
  var m = /^https:\/\/(?:www\.)?(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([A-Za-z0-9_-]{6,20})/.exec(u || '');
  return m ? m[1] : '';
}
function daTnTarih(t) {
  if (!t) return '';
  var AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  var d = new Date(t + 'T00:00:00'); return d.getDate() + ' ' + AY[d.getMonth()] + ' ' + d.getFullYear();
}
function daTnMetin(s) { return daHx(s || '').replace(/\n/g, '<br>'); }

/* ------------------------------------------------------------------ 1. ANASAYFA */
function daTanitimAnasayfa() {
  var kok = document.getElementById('ana-tanitim');
  if (!kok || !daAcik()) return;
  var zorla = /[?&]tanitim=1(&|$)/.test(location.search);
  function ogrenciMi() { try { return !!localStorage.getItem('da_ogr_token'); } catch (e) { return false; } }
  var n = 0, t = setInterval(function () {
    n++;
    if (DA.hazir || n > 60) {
      clearInterval(t);
      if (zorla || (!DA.ben && !ogrenciMi())) yukle();
    }
  }, 150);

  function yukle() {
    daSupa().then(function (sb) {
      return Promise.all([
        sb.from('tanitim_bolumleri').select('kod, ad, aktif, sira, baslik, metin, ayar').order('sira'),
        sb.from('tanitim_ogeleri').select('id, bolum, baslik, metin, tarih, gorsel, baglanti, sira, aktif').order('sira').order('tarih', { ascending: false })
      ]);
    }).then(function (r) {
      if (r[0].error) throw r[0].error;
      var B = (r[0].data || []).filter(function (b) { return b.aktif; });
      var O = (r[1].data || []).filter(function (o) { return o.aktif; });
      var html = B.map(function (b) { return bolumHtml(b, O.filter(function (o) { return o.bolum === b.kod; })); }).filter(Boolean).join('');
      if (!html) return;
      if (zorla && DA.ben) html = '<section class="pkart tn-oniz"><b>Önizleme:</b> girişsiz ziyaretçi anasayfada bunu görür. <a href="index.html">Kendi görünümüme dön</a></section>' + html;
      kok.innerHTML = html; kok.hidden = false;
      document.querySelectorAll('main > .hero, #ana-kapi').forEach(function (x) { x.hidden = true; });
      if (zorla) { var ic = document.getElementById('ana-icerik'); if (ic) ic.hidden = true; }
    }).catch(function () { /* tablo yok ya da ağ hatası: sabit karşılama kalır */ });
  }

  function girisDugmeleri() {
    return '<div class="tn-dug"><a class="btn primary" href="portfolyo.html">Öğrenci girişi</a> <a class="btn" href="giris.html?geri=index.html">Öğretmen girişi</a></div>';
  }
  function bolumHtml(b, O) {
    var bas = b.baslik ? '<h2>' + daHx(b.baslik) + '</h2>' : '', met = b.metin ? '<p class="tn-metin">' + daTnMetin(b.metin) + '</p>' : '';
    var a = b.ayar || {};
    if (b.kod === 'karsilama') {
      return '<section class="tn-karsi"><h1>' + daHx(b.baslik || 'Ders Atölyesi') + '</h1>' + met + girisDugmeleri() + '</section>';
    }
    if (b.kod === 'video') {
      var v = '';
      if (a.kaynak === 'dosya' && a.yol) v = '<video controls preload="metadata" playsinline src="' + daHx(daTnDosyaAdresi(a.yol)) + '"></video>';
      else if (a.kaynak === 'youtube' && daTnYoutubeId(a.url)) v = '<iframe src="https://www.youtube-nocookie.com/embed/' + daTnYoutubeId(a.url) +
        '" title="' + daHx(b.baslik || 'Tanıtım videosu') + '" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen loading="lazy"></iframe>';
      if (!v) return '';
      return '<section class="pkart tn-bolum tn-video">' + bas + met + '<div class="tn-oran">' + v + '</div></section>';
    }
    if (b.kod === 'gorseller') {
      var g = O.filter(function (o) { return o.gorsel; });
      if (!g.length) return '';
      return '<section class="pkart tn-bolum">' + bas + met + '<div class="tn-galeri">' + g.map(function (o) {
        return '<figure><img loading="lazy" src="' + daHx(daTnDosyaAdresi(o.gorsel)) + '" alt="' + daHx(o.baslik) + '"><figcaption>' + daHx(o.baslik) +
          (o.metin ? '<small>' + daHx(o.metin) + '</small>' : '') + '</figcaption></figure>';
      }).join('') + '</div></section>';
    }
    if (b.kod === 'basarilar') {
      if (!O.length) return '';
      return '<section class="pkart tn-bolum">' + bas + met + '<div class="tn-basari">' + O.map(function (o) {
        return '<article>' + (o.gorsel ? '<img loading="lazy" src="' + daHx(daTnDosyaAdresi(o.gorsel)) + '" alt="">' : '') +
          '<div>' + (o.tarih ? '<small>' + daTnTarih(o.tarih) + '</small>' : '') + '<h3>' + daHx(o.baslik) + '</h3>' +
          (o.metin ? '<p>' + daTnMetin(o.metin) + '</p>' : '') +
          (o.baglanti ? '<a href="' + daHx(o.baglanti) + '" target="_blank" rel="noopener noreferrer">Ayrıntı</a>' : '') + '</div></article>';
      }).join('') + '</div></section>';
    }
    if (b.kod === 'duyurular') {
      if (!O.length) return '';
      return '<section class="pkart tn-bolum">' + bas + met + '<ul class="tn-duyuru">' + O.map(function (o) {
        return '<li>' + (o.tarih ? '<time>' + daTnTarih(o.tarih) + '</time>' : '') + '<b>' + daHx(o.baslik) + '</b>' +
          (o.metin ? '<p>' + daTnMetin(o.metin) + '</p>' : '') +
          (o.baglanti ? '<a href="' + daHx(o.baglanti) + '" target="_blank" rel="noopener noreferrer">Ayrıntı</a>' : '') + '</li>';
      }).join('') + '</ul></section>';
    }
    if (b.kod === 'dersler') {
      var gizli = Array.isArray(a.gizli) ? a.gizli : [];
      var D = (window.DA_TANITIM_DERSLER || []).filter(function (d) { return gizli.indexOf(d.kod) < 0; });
      if (!D.length) return '';
      var gruplar = [];
      D.forEach(function (d) { var g = gruplar.find(function (x) { return x.ad === d.grup; }); if (!g) gruplar.push(g = { ad: d.grup, l: [] }); g.l.push(d); });
      return '<section class="pkart tn-bolum">' + bas + met + gruplar.map(function (g) {
        return '<h3 class="tn-grup">' + daHx(g.ad) + '</h3><div class="tn-dersler">' + g.l.map(function (d) {
          return '<article class="tn-ders" style="--ac:' + daHx(d.renk) + ';--acs:' + daHx(d.acik) + '"><span>' + daHx(d.sinif) + '</span><h4>' + daHx(d.ad) +
            '</h4><p>' + daHx(d.tanitim) + '</p><small>' + d.oturum + ' oturum</small></article>';
        }).join('') + '</div>';
      }).join('') + '</section>';
    }
    return '';
  }
}

/* ------------------------------------------------------------------ 2. ZÜMRE PANELİ */
function daTanitimYonet(el, sb) {
  if (!el || el.dataset.tnHazir) return;
  el.dataset.tnHazir = '1';
  var B = [], O = [], D = [], ACIK = (function () { try { return sessionStorage.getItem('da_tn_acik') || ''; } catch (e) { return ''; } })();
  var MESAJ = '';
  function sec(q) { return q.then(function (r) { if (r.error) throw r.error; return r.data || []; }); }
  function hata(e) { MESAJ = '<p class="hmsg hata">' + daHx((e && e.message) || String(e)) + '</p>'; ciz(); }
  function acikYaz(k) { ACIK = k; try { sessionStorage.setItem('da_tn_acik', k); } catch (e) {} }

  function yukle() {
    return Promise.all([
      sec(sb.from('tanitim_bolumleri').select('kod, ad, aktif, sira, baslik, metin, ayar').order('sira')),
      sec(sb.from('tanitim_ogeleri').select('id, bolum, baslik, metin, tarih, gorsel, baglanti, sira, aktif').order('sira').order('tarih', { ascending: false })),
      sec(sb.from('dersler').select('kod, ad, sinif, aktif, arsiv').order('sira')).catch(function () { return []; })
    ]).then(function (a) { B = a[0]; O = a[1]; D = a[2].filter(function (d) { return d.aktif !== false && !d.arsiv; }); ciz(); })
      .catch(function (e) {
        el.innerHTML = '<h2>Tanıtım sayfası</h2><p class="pbos">' + (/tanitim_/.test(String(e && e.message)) ?
          'Tanıtım tabloları henüz kurulmadı (16. SQL dosyası).' : daHx((e && e.message) || String(e))) + '</p>';
      });
  }

  function ciz() {
    var h = '<h2>Tanıtım sayfası</h2><p class="note">Giriş yapmamış ziyaretçi anasayfada yalnız <b>açık</b> bölümleri, bu sırayla görür. ' +
      'Görsel ve videolar herkese açıktır; dosya başına en çok ' + daDosyaMB('tanitim') + ' MB. ' +
      '<a href="index.html?tanitim=1" target="_blank" rel="noopener">Ziyaretçi gözüyle aç</a></p>' + MESAJ +
      '<div class="tn-liste">' + B.map(function (b, i) {
        var say = O.filter(function (o) { return o.bolum === b.kod; }).length;
        return '<div class="tn-satir' + (ACIK === b.kod ? ' acik' : '') + '"><div class="tn-sbas">' +
          '<label class="tn-anahtar"><input type="checkbox" data-tn-ac="' + b.kod + '"' + (b.aktif ? ' checked' : '') + '><span>' + (b.aktif ? 'Açık' : 'Kapalı') + '</span></label>' +
          '<b>' + daHx(b.ad) + '</b><small>' + daHx(b.baslik || '') + (DA_TN_TUR[b.kod] ? ' · ' + say + ' öğe' : '') + '</small>' +
          '<span class="tn-sira"><button type="button" class="btn" data-tn-sira="' + b.kod + '" data-yon="-1"' + (i === 0 ? ' disabled' : '') + ' aria-label="Yukarı taşı">↑</button>' +
          '<button type="button" class="btn" data-tn-sira="' + b.kod + '" data-yon="1"' + (i === B.length - 1 ? ' disabled' : '') + ' aria-label="Aşağı taşı">↓</button></span>' +
          '<button type="button" class="btn" data-tn-duzen="' + b.kod + '">' + (ACIK === b.kod ? 'Kapat' : 'Düzenle') + '</button></div>' +
          (ACIK === b.kod ? duzenHtml(b) : '') + '</div>';
      }).join('') + '</div>';
    el.innerHTML = h;
  }

  function duzenHtml(b) {
    var a = b.ayar || {}, h = '<div class="tn-duzen" data-tn-form="' + b.kod + '">' +
      '<label>Başlık<input type="text" maxlength="120" data-f="baslik" value="' + daHx(b.baslik || '') + '"></label>' +
      '<label>' + (b.kod === 'karsilama' ? 'Karşılama yazısı' : 'Açıklama (isteğe bağlı)') + '<textarea rows="3" maxlength="2000" data-f="metin">' + daHx(b.metin || '') + '</textarea></label>';
    if (b.kod === 'video') {
      var kay = a.kaynak || 'youtube';
      h += '<fieldset class="tn-kaynak"><legend>Video</legend>' +
        '<label><input type="radio" name="tn-kay" value="youtube" data-f="kaynak"' + (kay === 'youtube' ? ' checked' : '') + '> YouTube bağlantısı</label>' +
        '<input type="url" placeholder="https://www.youtube.com/watch?v=..." data-f="url" value="' + daHx(a.url || '') + '">' +
        '<label><input type="radio" name="tn-kay" value="dosya" data-f="kaynak"' + (kay === 'dosya' ? ' checked' : '') + '> Kendi video dosyam (MP4 / WEBM, en çok 50 MB)</label>' +
        '<input type="file" accept="video/mp4,video/webm" data-f="video">' +
        (a.yol ? '<p class="note">Yüklü video: <a href="' + daHx(daTnDosyaAdresi(a.yol)) + '" target="_blank" rel="noopener">izle</a></p>' : '') +
        '<p class="note">Belediye ağında YouTube kapalı olabilir; o zaman dosya yüklemek daha güvenli.</p></fieldset>';
    }
    if (b.kod === 'dersler') {
      var gizli = Array.isArray(a.gizli) ? a.gizli : [];
      h += '<fieldset class="tn-gizli"><legend>Anasayfada gösterilecek dersler</legend>' + (D.length ? D.map(function (d) {
        return '<label><input type="checkbox" data-tn-ders="' + daHx(d.kod) + '"' + (gizli.indexOf(d.kod) < 0 ? ' checked' : '') + '> ' + daHx(d.ad) + (d.sinif ? ' <small>' + daHx(d.sinif) + '</small>' : '') + '</label>';
      }).join('') : '<p class="note">Ders listesi okunamadı.</p>') + '</fieldset>';
    }
    h += '<div class="tn-dug"><button type="button" class="btn primary" data-tn-kaydet="' + b.kod + '">Kaydet</button></div>';
    if (DA_TN_TUR[b.kod]) h += ogelerHtml(b);
    return h + '</div>';
  }

  function ogelerHtml(b) {
    var l = O.filter(function (o) { return o.bolum === b.kod; }), tur = DA_TN_TUR[b.kod];
    return '<h3>' + tur + ' listesi</h3>' + (l.length ? '<ul class="tn-ogeler">' + l.map(function (o) {
      return '<li' + (o.aktif ? '' : ' class="pasif"') + '>' + (o.gorsel ? '<img src="' + daHx(daTnDosyaAdresi(o.gorsel)) + '" alt="">' : '') +
        '<div><b>' + daHx(o.baslik) + '</b>' + (o.tarih ? ' <small>' + daTnTarih(o.tarih) + '</small>' : '') + (o.aktif ? '' : ' <small>(gizli)</small>') +
        (o.metin ? '<p>' + daHx(o.metin) + '</p>' : '') + '</div>' +
        '<span class="tn-sira"><button type="button" class="btn" data-tn-ogesira="' + o.id + '" data-yon="-1" aria-label="Yukarı">↑</button>' +
        '<button type="button" class="btn" data-tn-ogesira="' + o.id + '" data-yon="1" aria-label="Aşağı">↓</button></span>' +
        '<button type="button" class="btn" data-tn-ogegizle="' + o.id + '">' + (o.aktif ? 'Gizle' : 'Göster') + '</button>' +
        '<button type="button" class="btn tehlike" data-tn-ogesil="' + o.id + '">Sil</button></li>';
    }).join('') + '</ul>' : '<p class="pbos">Henüz ' + tur.toLowerCase() + ' eklenmedi.</p>') +
      '<div class="tn-yeni" data-tn-yeni="' + b.kod + '"><h4>Yeni ' + tur.toLowerCase() + '</h4>' +
      '<label>Başlık<input type="text" maxlength="120" data-y="baslik"></label>' +
      '<label>Açıklama<textarea rows="2" maxlength="1000" data-y="metin"></textarea></label>' +
      (b.kod !== 'gorseller' ? '<label>Tarih<input type="date" data-y="tarih"></label>' : '') +
      '<label>Görsel' + (b.kod === 'gorseller' ? '' : ' (isteğe bağlı)') + '<input type="file" accept="image/jpeg,image/png,image/webp" data-y="gorsel"></label>' +
      (b.kod !== 'gorseller' ? '<label>Bağlantı (isteğe bağlı, https://…)<input type="url" maxlength="500" data-y="baglanti"></label>' : '') +
      '<div class="tn-dug"><button type="button" class="btn primary" data-tn-ekle="' + b.kod + '">Ekle</button></div></div>';
  }

  function uuid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) { var r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16); });
  }
  /* Görseli tarayıcıda en çok 1600 px JPEG'e küçültür (yükleme hızlı, depolama az) */
  function gorselKucult(dosya) {
    return new Promise(function (ok, no) {
      if (!/^image\/(jpeg|png|webp)$/.test(dosya.type)) { no(new Error('Yalnız JPG, PNG ya da WEBP görsel yüklenebilir.')); return; }
      var img = new Image(), url = URL.createObjectURL(dosya);
      img.onload = function () {
        var o = Math.min(1, 1600 / Math.max(img.width, img.height)), c = document.createElement('canvas');
        c.width = Math.round(img.width * o); c.height = Math.round(img.height * o);
        var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        c.toBlob(function (bl) { bl ? ok(bl) : no(new Error('Görsel hazırlanamadı.')); }, 'image/jpeg', 0.85);
      };
      img.onerror = function () { URL.revokeObjectURL(url); no(new Error('Görsel açılamadı.')); };
      img.src = url;
    });
  }
  function yukleDosya(blob, uzanti, tur, gorunen, dugme) {
    var ad = uuid() + '.' + uzanti;
    return daDosya().then(function (d) {
      return d.yukle(sb, 'tanitim', ad, blob, { tur: tur, ad: gorunen, durum: function (y) { if (dugme) dugme.textContent = 'Yükleniyor %' + y; } });
    }).then(function () { return ad; });
  }
  function dosyaSil(ad) { if (ad) return daDosya().then(function (d) { return d.sil(sb, 'tanitim', ad); }).catch(function () {}); }
  function islem(dugme, p) {
    MESAJ = '';
    if (dugme) { dugme.disabled = true; dugme.dataset.eski = dugme.textContent; dugme.textContent = 'Bekle…'; }
    return p.then(yukle).catch(function (e) { hata(e); });
  }
  function bolum(kod) { return B.find(function (b) { return b.kod === kod; }); }
  function guncelle(kod, deg) {
    return sec(sb.from('tanitim_bolumleri').update(deg).eq('kod', kod).select('kod')).then(function (r) {
      if (!r.length) throw new Error('Bu değişikliği yapma yetkin yok.');
    });
  }

  el.addEventListener('change', function (e) {
    var c = e.target.closest('[data-tn-ac]');
    if (c) islem(null, guncelle(c.getAttribute('data-tn-ac'), { aktif: c.checked }));
  });
  el.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b || b.disabled) return;
    var k;
    if ((k = b.getAttribute('data-tn-duzen'))) { acikYaz(ACIK === k ? '' : k); MESAJ = ''; ciz(); return; }
    if ((k = b.getAttribute('data-tn-sira'))) {
      var i = B.findIndex(function (x) { return x.kod === k; }), j = i + (+b.dataset.yon);
      if (j < 0 || j >= B.length) return;
      var l = B.slice(); var t = l[i]; l[i] = l[j]; l[j] = t;
      islem(b, Promise.all(l.map(function (x, n) { return (n + 1) * 10 === x.sira ? null : guncelle(x.kod, { sira: (n + 1) * 10 }); })));
      return;
    }
    if ((k = b.getAttribute('data-tn-kaydet'))) {
      var f = el.querySelector('[data-tn-form="' + k + '"]'), bb = bolum(k);
      var deg = { baslik: f.querySelector('[data-f="baslik"]').value.trim() || null, metin: f.querySelector('[data-f="metin"]').value.trim() || null };
      var is = Promise.resolve();
      if (k === 'video') {
        var kay = (f.querySelector('[data-f="kaynak"]:checked') || {}).value || 'youtube';
        var url = f.querySelector('[data-f="url"]').value.trim(), fl = f.querySelector('[data-f="video"]').files[0];
        var eski = (bb.ayar || {}).yol || '';
        if (kay === 'youtube' && url && !daTnYoutubeId(url)) { hata(new Error('YouTube bağlantısı tanınmadı. Örnek: https://www.youtube.com/watch?v=…')); return; }
        if (kay === 'dosya' && !fl && !eski) { hata(new Error('Bir video dosyası seç.')); return; }
        if (fl && !/^video\/(mp4|webm)$/.test(fl.type)) { hata(new Error('Yalnız MP4 ya da WEBM video yüklenebilir.')); return; }
        if (fl && fl.size > daDosyaMB('tanitim') * 1048576) { hata(new Error('Video ' + daDosyaMB('tanitim') + ' MB sınırını aşıyor. Daha kısa ya da sıkıştırılmış bir dosya seç.')); return; }
        is = (fl && kay === 'dosya' ? yukleDosya(fl, fl.type === 'video/webm' ? 'webm' : 'mp4', fl.type, fl.name, b) : Promise.resolve(eski)).then(function (yol) {
          deg.ayar = { kaynak: kay, url: url, yol: yol };
          return guncelle(k, deg).then(function () { if (yol !== eski) dosyaSil(eski); });
        });
      } else if (k === 'dersler') {
        var gz = Array.prototype.filter.call(f.querySelectorAll('[data-tn-ders]'), function (x) { return !x.checked; }).map(function (x) { return x.getAttribute('data-tn-ders'); });
        deg.ayar = { gizli: gz };
        is = guncelle(k, deg);
      } else is = guncelle(k, deg);
      islem(b, is);
      return;
    }
    if ((k = b.getAttribute('data-tn-ekle'))) {
      var y = el.querySelector('[data-tn-yeni="' + k + '"]');
      var v = function (a) { var x = y.querySelector('[data-y="' + a + '"]'); return x ? x.value.trim() : ''; };
      var gf = y.querySelector('[data-y="gorsel"]').files[0], bag = v('baglanti');
      if (!v('baslik')) { hata(new Error('Başlık yaz.')); return; }
      if (k === 'gorseller' && !gf) { hata(new Error('Bir görsel seç.')); return; }
      if (bag && !/^https:\/\/[^\s"<>]{3,500}$/.test(bag)) { hata(new Error('Bağlantı https:// ile başlamalı.')); return; }
      var son = O.filter(function (o) { return o.bolum === k; }).reduce(function (m, o) { return Math.max(m, o.sira); }, 0);
      islem(b, (gf ? gorselKucult(gf).then(function (bl) { return yukleDosya(bl, 'jpg', 'image/jpeg', v('baslik') + '.jpg', b); }) : Promise.resolve(null)).then(function (ad) {
        return sec(sb.from('tanitim_ogeleri').insert({ bolum: k, baslik: v('baslik'), metin: v('metin') || null, tarih: v('tarih') || null,
          gorsel: ad, baglanti: bag || null, sira: son + 10 }).select('id')).catch(function (e) { dosyaSil(ad); throw e; });
      }));
      return;
    }
    if ((k = b.getAttribute('data-tn-ogegizle'))) {
      var o = O.find(function (x) { return x.id === k; });
      islem(b, sec(sb.from('tanitim_ogeleri').update({ aktif: !o.aktif }).eq('id', k).select('id')));
      return;
    }
    if ((k = b.getAttribute('data-tn-ogesira'))) {
      var o2 = O.find(function (x) { return x.id === k; });
      var l2 = O.filter(function (x) { return x.bolum === o2.bolum; }), i2 = l2.indexOf(o2), j2 = i2 + (+b.dataset.yon);
      if (j2 < 0 || j2 >= l2.length) return;
      var t2 = l2[i2]; l2[i2] = l2[j2]; l2[j2] = t2;
      islem(b, Promise.all(l2.map(function (x, n) { return sec(sb.from('tanitim_ogeleri').update({ sira: (n + 1) * 10 }).eq('id', x.id).select('id')); })));
      return;
    }
    if ((k = b.getAttribute('data-tn-ogesil'))) {
      var o3 = O.find(function (x) { return x.id === k; });
      if (!confirm('"' + o3.baslik + '" silinsin mi? Görseli de silinir.')) return;
      islem(b, sec(sb.from('tanitim_ogeleri').delete().eq('id', k).select('id')).then(function (r) {
        if (!r.length) throw new Error('Bu öğeyi silme yetkin yok.');
        return dosyaSil(o3.gorsel);
      }));
    }
  });

  el.innerHTML = '<h2>Tanıtım sayfası</h2><p class="note">Yükleniyor…</p>';
  yukle();
}
