/* Ders Atölyesi · Altbilgi (footer) ve logo yönetimi (32_altbilgi.sql, docs/MIMARI.md 6.23)
   daAltbilgiYonet(el, sb): Yazılım geliştirici paneli > Altbilgi. Göster/gizle, logo (yükle, kaldır,
   boy, bağlantı), yazı ve en çok 6 bağlantı; altında canlı önizleme. Çizim js/site.js daAltbilgiHtml.
   Yazma izni veritabanında: altbilgi_yoneticisi() = 'gelistirici' yetkisi. */
function daAltbilgiYonet(el, sb) {
  if (!el || el.dataset.abHazir) return;
  el.dataset.abHazir = '1';
  var V = null, KAYITLI = null, YENI = null, YENIURL = '', MESAJ = '';
  var BOY = { kucuk: 'Küçük', orta: 'Orta', buyuk: 'Büyük' };
  function bos() { return { goster: true, logo: null, logo_ad: '', logo_boy: 'orta', logo_url: '', metin: DA_ALTBILGI_HAZIR, baglantilar: [] }; }
  function mesaj(m, kotu) { MESAJ = m ? '<p class="hmsg' + (kotu ? ' hata' : '') + '" role="status">' + daHx(m) + '</p>' : ''; }
  function hataYaz(e) { mesaj((e && e.message) || String(e), true); ciz(); }

  function yukle() {
    return sb.from('altbilgi').select(DA_ALTBILGI_SUTUN).then(function (r) {
      if (r.error) throw r.error;
      KAYITLI = (r.data || [])[0] || null;
      V = Object.assign(bos(), KAYITLI || {});
      V.baglantilar = (Array.isArray(V.baglantilar) ? V.baglantilar : []).map(function (b) { return { ad: b.ad, url: b.url }; });
      yeniTemizle(); ciz();
    }).catch(function (e) {
      el.innerHTML = '<h2>Altbilgi ve logo</h2><p class="pbos">' + (/altbilgi/.test(String(e && e.message)) ?
        'Altbilgi ayarı henüz kurulmadı (32. SQL dosyası).' : daHx((e && e.message) || String(e))) + '</p>';
    });
  }
  function yeniTemizle() { if (YENIURL) URL.revokeObjectURL(YENIURL); YENI = null; YENIURL = ''; }

  function ciz() {
    var logoVar = !!(YENI || V.logo);
    el.innerHTML = '<h2>Altbilgi ve logo</h2><p class="note">Sayfaların en altında ne görüneceğini buradan ayarlarsın. ' +
      (KAYITLI ? '' : 'Şu an hazır altbilgi görünüyor: logo yok, yalnız yazı. ') + 'Kaydedince bütün sayfalarda, herkes için değişir.</p>' + MESAJ +
      '<div class="tn-duzen ab-form">' +
      '<label class="ab-tik"><input type="checkbox" data-ab="goster"' + (V.goster ? ' checked' : '') + '> Altbilgiyi göster</label>' +
      '<fieldset><legend>Logo</legend>' +
      '<label class="ab-dosya">' + (logoVar ? 'Logoyu değiştir' : 'Logo seç') + ' <input type="file" accept="image/png,image/jpeg,image/webp" data-ab="dosya"></label>' +
      '<p class="note">PNG, JPG ya da WEBP. Arka planı saydam PNG en iyi görünür.</p>' +
      (logoVar ? '<label>Logonun adı (görmeyenler için okunur) <input type="text" maxlength="80" data-ab="logo_ad" value="' + daHx(V.logo_ad || '') + '"></label>' +
        '<label>Boyu <select data-ab="logo_boy">' + Object.keys(BOY).map(function (k) {
          return '<option value="' + k + '"' + (V.logo_boy === k ? ' selected' : '') + '>' + BOY[k] + '</option>'; }).join('') + '</select></label>' +
        '<label>Tıklanınca açılacak adres (isteğe bağlı) <input type="url" maxlength="500" placeholder="https://…" data-ab="logo_url" value="' + daHx(V.logo_url || '') + '"></label>' +
        '<div><button type="button" class="btn tehlike" data-ab-is="logo-kaldir">Logoyu kaldır</button></div>' : '') + '</fieldset>' +
      '<label>Yazı (boş bırakılabilir)<textarea rows="3" maxlength="600" data-ab="metin">' + daHx(V.metin || '') + '</textarea></label>' +
      '<fieldset><legend>Bağlantılar</legend>' + V.baglantilar.map(function (b, i) {
        return '<div class="ab-bag" data-ab-bag="' + i + '"><input type="text" maxlength="40" placeholder="Görünen ad" aria-label="Bağlantının adı" data-ab-b="ad" value="' + daHx(b.ad || '') + '">' +
          '<input type="text" maxlength="500" placeholder="https://…" aria-label="Bağlantının adresi" data-ab-b="url" value="' + daHx(b.url || '') + '">' +
          '<button type="button" class="btn" data-ab-is="bag-sil" data-i="' + i + '" aria-label="Bağlantıyı çıkar">✕</button></div>';
      }).join('') + (V.baglantilar.length < 6 ? '<div><button type="button" class="btn" data-ab-is="bag-ekle">+ Bağlantı ekle</button></div>' : '<p class="note">En çok 6 bağlantı eklenebilir.</p>') + '</fieldset></div>' +
      '<h3>Önizleme</h3><div class="ab-oniz" data-ab-oniz></div>' +
      '<div class="tn-dug"><button type="button" class="btn primary" data-ab-is="kaydet">Kaydet</button>' +
      (KAYITLI ? '<button type="button" class="btn" data-ab-is="sifirla">Hazır hâline dön</button>' : '') + '</div>';
    onizle();
  }
  function onizle() {
    var k = el.querySelector('[data-ab-oniz]'); if (!k) return;
    var h = V.goster ? daAltbilgiHtml(V, YENIURL) : '';
    k.innerHTML = h ? '<div class="foot">' + h + '</div>' : '<p class="pbos">Altbilgi görünmeyecek.</p>';
  }

  /* Logo tarayıcıda yeniden çizilir (en çok 800×320, saydamlık korunur): dosyadaki gizli bilgi ve
     fazla boyut gider, kovaya yalnız düz PNG çıkar. */
  function logoHazirla(dosya) {
    return new Promise(function (ok, no) {
      if (!/^image\/(jpeg|png|webp)$/.test(dosya.type)) { no(new Error('Yalnız PNG, JPG ya da WEBP logo yüklenebilir.')); return; }
      if (dosya.size > 10485760) { no(new Error('Dosya 10 MB\'tan büyük. Daha küçük bir logo seç.')); return; }
      var img = new Image(), url = URL.createObjectURL(dosya);
      img.onload = function () {
        var o = Math.min(1, 800 / img.width, 320 / img.height), c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(img.width * o)); c.height = Math.max(1, Math.round(img.height * o));
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        c.toBlob(function (bl) {
          if (!bl) no(new Error('Logo hazırlanamadı.'));
          else if (bl.size > 1048576) no(new Error('Logo çok ayrıntılı (1 MB\'ı geçti). Daha sade bir görsel seç.'));
          else ok(bl);
        }, 'image/png');
      };
      img.onerror = function () { URL.revokeObjectURL(url); no(new Error('Logo açılamadı.')); };
      img.src = url;
    });
  }
  function uuid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) { var r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16); });
  }
  function dosyaSil(ad) { if (ad) return sb.storage.from('altbilgi').remove([ad]).then(function () {}, function () {}); }
  function rpc(ad, arg) { return sb.rpc(ad, arg).then(function (r) { if (r.error) throw r.error; return r.data; }); }

  function kaydet() {
    V.baglantilar = V.baglantilar.filter(function (b) { return (b.ad || '').trim() || (b.url || '').trim(); });
    var kotu = V.baglantilar.filter(function (b) { return !(b.ad || '').trim() || !daAltbilgiAdres((b.url || '').trim()); })[0];
    if (kotu) { hataYaz(new Error('Her bağlantının adı ve https:// ile başlayan adresi olmalı.')); return; }
    if ((YENI || V.logo) && (V.logo_url || '').trim() && !daAltbilgiAdres(V.logo_url.trim())) { hataYaz(new Error('Logonun adresi https:// ile başlamalı.')); return; }
    var eski = KAYITLI && KAYITLI.logo, yeniAd = YENI ? uuid() + '.png' : null;
    (YENI ? sb.storage.from('altbilgi').upload(yeniAd, YENI, { contentType: 'image/png', upsert: false, cacheControl: '31536000' })
      .then(function (r) { if (r.error) throw r.error; }) : Promise.resolve()).then(function () {
      var logo = yeniAd || V.logo || null;
      return rpc('altbilgi_kaydet', { p: { goster: !!V.goster, logo: logo, logo_ad: logo ? V.logo_ad : null, logo_boy: V.logo_boy,
        logo_url: logo ? V.logo_url : null, metin: V.metin, baglantilar: V.baglantilar } })
        .catch(function (e) { dosyaSil(yeniAd); throw e; });
    }).then(function (son) {
      if (eski && eski !== (son && son.logo)) dosyaSil(eski);
      daAltbilgiYaz(son || null);
      mesaj('Kaydedildi. Açık sayfalarda en geç 10 dakika içinde, yenilenince görünür.');
      return yukle();
    }).catch(hataYaz);
  }

  el.addEventListener('input', function (e) {
    var a = e.target.getAttribute('data-ab'), b = e.target.getAttribute('data-ab-b');
    if (a && a !== 'dosya') V[a] = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    else if (b) V.baglantilar[+e.target.closest('[data-ab-bag]').getAttribute('data-ab-bag')][b] = e.target.value;
    else return;
    onizle();
  });
  el.addEventListener('change', function (e) {
    if (e.target.getAttribute('data-ab') !== 'dosya' || !e.target.files[0]) return;
    logoHazirla(e.target.files[0]).then(function (bl) {
      yeniTemizle(); YENI = bl; YENIURL = URL.createObjectURL(bl); mesaj(''); ciz();
    }).catch(hataYaz);
  });
  el.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-ab-is]'); if (!b || b.disabled) return;
    var is = b.getAttribute('data-ab-is');
    mesaj('');
    if (is === 'bag-ekle') { V.baglantilar.push({ ad: '', url: '' }); ciz(); }
    else if (is === 'bag-sil') { V.baglantilar.splice(+b.dataset.i, 1); ciz(); }
    else if (is === 'logo-kaldir') { yeniTemizle(); V.logo = null; ciz(); }
    else if (is === 'kaydet') { b.disabled = true; b.textContent = 'Bekle…'; kaydet(); }
    else if (is === 'sifirla') {
      if (!confirm('Altbilgi hazır hâline dönsün mü? Eklediğin logo, yazı ve bağlantılar kalkar.')) return;
      b.disabled = true;
      var eski = KAYITLI && KAYITLI.logo;
      rpc('altbilgi_sifirla').then(function () { dosyaSil(eski); daAltbilgiYaz(null); mesaj('Altbilgi hazır hâline döndü.'); return yukle(); }).catch(hataYaz);
    }
  });
  yukle();
}
