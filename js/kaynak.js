/* Ders Atölyesi · Konu kaynakları (SQL 33, docs/MIMARI.md 6.18.1)
   Öğretmenin Müfredat'ta bir konuya eklediği video, resim, site ve uygulama bağlantıları, o öğretmenin şubesindeki
   öğrenci konu (oturum) sayfasını açınca "Öğretmeninin eklediği kaynaklar" kutusunda görünür.
   - Öğrenci (da_ogr_token): ogr_konu_kaynaklari. Başka şubenin öğretmeninin kaynağı gelmez (kuralı veritabanı uygular).
   - Öğrenci görünümündeki personel (6.13): ogt_ogrenci_konu_kaynaklari, kendi oturumuyla.
   - Girişsiz ziyaretçi ve normal öğretmen: kutu gizli kalır, hiçbir istek atılmaz.
   Yüklenen dosya özeldir: kurye (6.73; kapalıysa "mufredat-dosya" sunucu işlevi) kuralı denetleyip süreli bağlantı verir. */
function daKonuKaynak() {
  var el = document.getElementById('konu-kaynak');
  if (!el || el.dataset.kuruldu) return;
  el.dataset.kuruldu = '1';
  var kod = el.dataset.konu || '';
  var TUR = { youtube: 'YouTube', video: 'Video', resim: 'Resim', site: 'Site', uygulama: 'Uygulama', dosya: 'Dosya' };
  var yuklendi = false;

  function h(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function token() { try { return localStorage.getItem('da_ogr_token') || ''; } catch (e) { return ''; } }
  function gorunum() { return (typeof daGorunumAktif === 'function' && daGorunumAktif()) ? daGorunum() : null; }

  function ciz(liste, kim) {
    if (!liste || !liste.length) { el.hidden = true; el.innerHTML = ''; return; }
    var s = '<h3>Öğretmeninin eklediği kaynaklar</h3><ul class="kk-liste">';
    liste.forEach(function (k) {
      var tur = '<span class="kk-tur">' + h(TUR[k.tur] || k.tur) + '</span>';
      if (k.dosya) {
        s += '<li class="kk-dosya">' + tur + '<div class="kk-govde"><b>' + h(k.baslik) + '</b>' +
          '<div class="kk-medya" data-kaynak="' + h(k.id) + '" data-tur="' + (k.tur === 'resim' || k.tur === 'dosya' ? k.tur : 'video') + '">' +
          '<span class="note">Yükleniyor…</span></div></div></li>';
      } else if (k.url && /^https?:\/\//i.test(k.url)) {
        s += '<li>' + tur + '<a href="' + h(k.url) + '" target="_blank" rel="noopener noreferrer">' + h(k.baslik) + '</a></li>';
      }
    });
    s += '</ul><p class="note">Bağlantılar yeni sekmede açılır. Gerçek adını hiçbir siteye yazma.</p>';
    el.innerHTML = s;
    el.hidden = false;
    var kutular = el.querySelectorAll('.kk-medya');
    if (kutular.length) daSupa().then(function (sb) {
      Array.prototype.forEach.call(kutular, function (m) { dosyaGetir(sb, m, kim); });
    });
  }

  function dosyaGetir(sb, m, kim) {
    daDosya().then(function (d) { return d.kaynak(sb, m.dataset.kaynak, kim); }).then(function (r) {
      var url = h(r.adres);
      if (!/^https?:\/\//i.test(r.adres)) throw new Error();
      if (m.dataset.tur === 'resim') m.innerHTML = '<img src="' + url + '" alt="" loading="lazy">';
      else if (m.dataset.tur === 'dosya') m.innerHTML = '<a class="btn" href="' + url + '" target="_blank" rel="noopener">Dosyayı aç' + (r.boyut ? ' (' + (r.boyut >= 1048576 ? Math.round(r.boyut / 104857.6) / 10 + ' MB' : Math.ceil(r.boyut / 1024) + ' KB').replace('.', ',') + ')' : '') + '</a>';
      else m.innerHTML = '<video src="' + url + '" controls preload="metadata" playsinline></video>';
    }).catch(function () { m.innerHTML = '<span class="note">Dosya şu an açılamıyor.</span>'; });
  }

  function yukle() {
    if (yuklendi || !kod || typeof daAcik !== 'function' || !daAcik()) return;
    var g = gorunum();
    var tok = token();
    var ad, arg, kim;
    if (g) {
      if (!(window.DA && DA.hazir && DA.ben)) return; // personel oturumu henüz bilinmiyor: 'dahazir' bekle
      ad = 'ogt_ogrenci_konu_kaynaklari'; arg = { p_ogrenci: g.id, p_kod: kod }; kim = { ogrenci: g.id };
    } else if (tok) {
      ad = 'ogr_konu_kaynaklari'; arg = { p_token: tok, p_kod: kod }; kim = { token: tok };
    } else {
      return;
    }
    yuklendi = true;
    daSupa().then(function (sb) { return sb.rpc(ad, arg); }).then(function (r) {
      if (r.error || !r.data) { ciz([]); return; } // modül kapalı, jeton bitmiş ya da SQL 33 yok: sessizce gizli kalır
      ciz(r.data.kaynaklar || [], kim);
    }, function () { ciz([]); });
  }

  document.addEventListener('dahazir', yukle);
  yukle();
}
