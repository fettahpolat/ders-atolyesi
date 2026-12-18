/* Ders Atölyesi · İstek ve öneri (istek.html)
   Üst çubuktaki "İstek ve öneri" düğmesi buraya gelir. Personel (giriş yapmış) ve öğrenci
   (öğrenci girişi, da_ogr_token) istek, öneri ya da sorun bildirir ve kendi gönderdiklerini,
   durumunu ve yanıtı görür. oneri_yonet yetkisi olan (Fettah, geliştirici) gelenlerin hepsini
   görür, durumunu değiştirir ve yanıt yazar.
   Veri yalnız SQL 21 RPC'leriyle: istek_gonder, isteklerim, istek_listesi, ogr_istek_gonder,
   ogr_isteklerim; yanıt için 05'teki geri_bildirim_yanitla. */

function initIstek() {
  var kok = document.getElementById('is'), yuk = document.getElementById('is-yuk');
  var TUR = { istek: 'İstek', oneri: 'Öneri', sorun: 'Sorun' };
  var DURUM = { yeni: 'Yeni', inceleniyor: 'İnceleniyor', yapildi: 'Yapıldı' };
  var sb, kim = '', tok = '', P = null, gelen = null;
  var URLP = (function () { try { return new URLSearchParams(location.search); } catch (e) { return { get: function () { return null; } }; } })();
  var sayfa = (URLP.get('sayfa') || (document.referrer || '').split('/').pop().split('?')[0] || '').slice(0, 200);
  function hx(s) { return daHx(s); }
  function hata(e) { return typeof hataMetni === 'function' ? hataMetni(e) : ((e && e.message) || String(e)); }
  function tarih(t) { return t ? new Date(t).toLocaleString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : ''; }
  function goster(h) { kok.innerHTML = h; yuk.hidden = true; kok.hidden = false; }
  if (!daAcik()) { yuk.textContent = 'Giriş sistemi bu kopyada kapalı.'; return; }

  daSupa().then(function (s) { sb = s; return daBen(); }).then(function (r) {
    try { tok = localStorage.getItem('da_ogr_token') || ''; } catch (e) {}
    if (r.ben && r.profil && r.profil.durum === 'aktif') { kim = 'personel'; P = r.profil; }
    else if (tok) kim = 'ogrenci';
    else if (r.ben) { goster('<section class="pkart"><h1>İstek ve öneri</h1><p class="note">Hesabın onaylanınca buradan istek ve öneri gönderebilirsin.</p></section>'); return; }
    else {
      goster('<section class="pkart"><h1>İstek ve öneri</h1><p class="note">İstek, öneri ya da sorun bildirmek için önce giriş yap. Öğretmenler öğretmen hesabıyla, öğrenciler öğrenci girişiyle gönderir.</p>' +
        '<div class="ad-duzen"><a class="btn primary" href="giris.html?geri=istek.html">Giriş yap</a> <a class="btn" href="portfolyo.html">Öğrenci girişi</a></div></section>');
      return;
    }
    return ciz();
  }).catch(function (e) { yuk.textContent = hata(e); });

  function listeGetir() {
    var q = kim === 'ogrenci' ? sb.rpc('ogr_isteklerim', { p_token: tok }) : sb.rpc('isteklerim');
    return q.then(function (r) { if (r.error) throw r.error; return r.data || []; });
  }
  function gelenGetir() {
    if (kim !== 'personel' || !daYetki(P, 'oneri_yonet')) return Promise.resolve(null);
    return sb.rpc('istek_listesi').then(function (r) { return r.error ? null : (r.data || []); }, function () { return null; });
  }
  function kart(x, yonet) {
    return '<div class="is-oge" data-id="' + hx(x.id) + '"><div class="is-ust"><span class="rozet is-' + hx(x.tur) + '">' + hx(TUR[x.tur] || x.tur) + '</span>' +
      '<b>' + hx(x.konu) + '</b><span class="rozet' + (x.durum === 'yapildi' ? ' ok' : x.durum === 'yeni' ? ' bek' : '') + '">' + hx(DURUM[x.durum] || x.durum) + '</span></div>' +
      (yonet && x.kimden ? '<small class="note">' + hx(x.kimden) + '</small>' : '') +
      (x.aciklama ? '<p>' + hx(x.aciklama) + '</p>' : '') +
      '<small class="note">' + tarih(x.olusturma) + (x.sayfa ? ' · Sayfa: ' + hx(x.sayfa) : '') + '</small>' +
      (yonet ? '<div class="is-yonet"><select data-durum aria-label="Durum">' + Object.keys(DURUM).map(function (k) {
          return '<option value="' + k + '"' + (k === x.durum ? ' selected' : '') + '>' + DURUM[k] + '</option>'; }).join('') + '</select>' +
          '<input type="text" data-yanit maxlength="1000" placeholder="Yanıtın (isteyen görür)" value="' + hx(x.yanit || '') + '">' +
          '<button type="button" class="btn" data-kaydet>Kaydet</button><span class="note" data-not></span></div>'
        : (x.yanit ? '<p class="is-yanit"><b>Yanıt:</b> ' + hx(x.yanit) + '</p>' : '')) + '</div>';
  }
  function ciz() {
    return Promise.all([listeGetir(), gelenGetir()]).then(function (a) {
      var benim = a[0]; gelen = a[1];
      var h = '<section class="pkart"><h1>İstek ve öneri</h1><p class="note">Sistemde görmek istediğin bir şey, bir öneri ya da karşılaştığın bir sorun varsa yaz. ' +
        (kim === 'ogrenci' ? 'Yazdığını sistemi yöneten öğretmen okur.' : 'Yazdığını sistemin geliştiricisi okur, durumunu buradan takip edersin.') + '</p>' +
        '<form id="is-form" class="is-form"><div class="is-turler" role="radiogroup" aria-label="Tür">' + Object.keys(TUR).map(function (k, i) {
          return '<label><input type="radio" name="tur" value="' + k + '"' + (i === 1 ? ' checked' : '') + '> ' + TUR[k] + '</label>';
        }).join('') + '</div>' +
        '<label><span>Konu</span><input id="is-konu" maxlength="120" required placeholder="Kısaca ne istiyorsun?"></label>' +
        '<label><span>Açıklama</span><textarea id="is-ack" rows="4" maxlength="' + (kim === 'ogrenci' ? 1000 : 2000) + '" placeholder="Ayrıntı (isteğe bağlı)"></textarea></label>' +
        '<div class="ad-duzen"><button class="btn primary" type="submit">Gönder</button> <span class="note" id="is-not"></span></div></form></section>';
      if (gelen) h += '<section class="pkart"><h2>Gelen istekler (' + gelen.length + ')</h2>' +
        (gelen.length ? gelen.map(function (x) { return kart(x, true); }).join('') : '<p class="pbos">Henüz istek yok.</p>') + '</section>';
      h += '<section class="pkart"><h2>Gönderdiklerim</h2>' + (benim.length ? benim.map(function (x) { return kart(x, false); }).join('') : '<p class="pbos">Henüz bir şey göndermedin.</p>') + '</section>';
      goster(h);
    });
  }
  kok.addEventListener('submit', function (e) {
    if (e.target.id !== 'is-form') return;
    e.preventDefault();
    var tur = (kok.querySelector('input[name="tur"]:checked') || {}).value || 'oneri';
    var konu = document.getElementById('is-konu').value.trim(), ack = document.getElementById('is-ack').value.trim(), not = document.getElementById('is-not');
    if (konu.length < 2) { not.textContent = 'Konu en az 2 harf olmalı.'; return; }
    not.textContent = 'Gönderiliyor…';
    var q = kim === 'ogrenci'
      ? sb.rpc('ogr_istek_gonder', { p_token: tok, p_tur: tur, p_konu: konu, p_aciklama: ack, p_sayfa: sayfa })
      : sb.rpc('istek_gonder', { p_tur: tur, p_konu: konu, p_aciklama: ack, p_sayfa: sayfa });
    q.then(function (r) { if (r.error) throw r.error; return ciz(); })
      .then(function () { var n = document.getElementById('is-not'); if (n) n.textContent = 'Gönderildi, teşekkürler.'; })
      .catch(function (er) { not.textContent = hata(er); });
  });
  kok.addEventListener('click', function (e) {
    var b = e.target.closest('[data-kaydet]'); if (!b) return;
    var o = b.closest('.is-oge'), n = o.querySelector('[data-not]');
    b.disabled = true; n.textContent = 'Kaydediliyor…';
    sb.rpc('geri_bildirim_yanitla', { gb: o.dataset.id, yeni_durum: o.querySelector('[data-durum]').value, yeni_yanit: o.querySelector('[data-yanit]').value.trim() })
      .then(function (r) { b.disabled = false; if (r.error) throw r.error; n.textContent = 'Kaydedildi.'; })
      .catch(function (er) { b.disabled = false; n.textContent = hata(er); });
  });
}
