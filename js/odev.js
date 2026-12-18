/* Ders Atölyesi · Ödevler (odevler.html)
   Öğretmen kendi şubesine ödev verir (başlık, açıklama, isteğe bağlı bağlantı ve son tarih).
   Öğrenci portfolyosunun "Ödevlerim" sekmesinden cevabını ya da proje bağlantısını teslim eder.
   Öğretmen teslimleri görür, "Tamam" ya da "Tekrar yap" der, kısa not ve seviye (1-3) yazar.
   Ödev silinmez, kaldırılır (teslimler korunur). Veri yalnız SQL 21 RPC'leriyle. */

function initOdevler() {
  var kok = document.getElementById('od'), yuk = document.getElementById('od-yuk');
  var sb, P, V = { subeler: [], dersler: [], kurumlar: [] }, S = { sube: '', odev: '', duzen: null, veri: null, teslim: null };
  var DURUM = { teslim: 'Bekliyor', tamam: 'Tamam', tekrar: 'Tekrar yapacak' };
  function hx(s) { return daHx(s); }
  function hata(e) { return typeof hataMetni === 'function' ? hataMetni(e) : ((e && e.message) || String(e)); }
  function sec(q) { return q.then(function (r) { if (r.error) throw r.error; return r.data || []; }); }
  function tarih(t) { return t ? new Date(t.length === 10 ? t + 'T12:00:00' : t).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' }) : ''; }
  function bilgi(t) { kok.innerHTML = '<section class="pkart"><h1>Ödevler</h1><p class="note">' + hx(t) + '</p></section>'; yuk.hidden = true; kok.hidden = false; }
  if (!daAcik()) { yuk.textContent = 'Giriş sistemi bu kopyada kapalı.'; return; }
  try { var u = new URLSearchParams(location.search); S.sube = u.get('sube') || ''; } catch (e) {}

  daSupa().then(function (s) { sb = s; return daBen(); }).then(function (r) {
    if (!r.ben) { location.replace('giris.html?geri=odevler.html'); return; }
    P = daRolProfil(r.profil);
    if (!P || P.durum !== 'aktif') { bilgi('Hesabın onaylanınca ödev verebilirsin.'); return; }
    return Promise.all([
      sec(sb.from('subeler').select('id, ad, ders_id, kurum_id').eq('ogretmen_id', P.id).order('ad')),
      sec(sb.from('dersler').select('id, ad')).catch(function () { return []; }),
      sec(sb.from('kurumlar').select('id, ad')).catch(function () { return []; }),
      daModuller(sb)
    ]).then(function (a) {
      V.subeler = a[0]; V.dersler = a[1]; V.kurumlar = a[2];
      if (!daModulAcik(a[3], 'odev')) { bilgi('Ödev modülü şu an kapalı (panelden açılabilir).'); return; }
      if (!V.subeler.length) { bilgi('Henüz şuben yok. Şube alınca öğrencilerine buradan ödev verebilirsin.'); return; }
      if (!V.subeler.some(function (x) { return x.id === S.sube; })) S.sube = V.subeler[0].id;
      return yukle();
    });
  }).catch(function (e) { yuk.textContent = hata(e); });

  function adBul(l, id) { var x = l.find(function (y) { return y.id === id; }); return x ? x.ad : ''; }
  function yukle() {
    return sb.rpc('ogt_odevler', { p_sube: S.sube }).then(function (r) {
      if (r.error) throw r.error; S.veri = r.data; ciz();
    });
  }
  function ciz() {
    var v = S.veri || { odevler: [] };
    var h = '<section class="pkart"><div class="pbas"><h1>Ödevler</h1><span style="flex:1"></span>' +
      '<label class="msj-sube"><span>Şube</span><select id="od-sube">' + V.subeler.map(function (s) {
        var d = adBul(V.dersler, s.ders_id), k = adBul(V.kurumlar, s.kurum_id);
        return '<option value="' + s.id + '"' + (s.id === S.sube ? ' selected' : '') + '>' + hx(s.ad) + (d ? ' · ' + hx(d) : '') + (k ? ' · ' + hx(k) : '') + '</option>';
      }).join('') + '</select></label> <button type="button" class="btn primary" data-yeni>Yeni ödev</button></div>' +
      '<p class="note">Öğrenciler ödevi portfolyolarındaki <b>Ödevlerim</b> sekmesinde görür ve teslim eder. Şubede ' + (v.ogrenci_sayisi || 0) + ' öğrenci var.</p></section>';
    if (S.duzen) h += formHtml(S.duzen);
    var l = v.odevler || [];
    h += '<section class="pkart"><h2>Şubenin ödevleri</h2>' + (l.length ? '<div class="od-liste">' + l.map(function (o) {
      return '<div class="od-oge' + (o.aktif ? '' : ' kapali') + (o.id === S.odev ? ' on' : '') + '"><div class="od-bas"><b>' + hx(o.baslik) + '</b>' +
        (o.son_tarih ? '<span class="rozet' + (o.son_tarih < new Date().toISOString().slice(0, 10) ? ' red' : '') + '">Son gün ' + tarih(o.son_tarih) + '</span>' : '') +
        (o.aktif ? '' : '<span class="rozet">Kaldırıldı</span>') +
        '<span class="rozet' + (o.bekleyen ? ' bek' : ' ok') + '">' + o.teslim + ' / ' + (v.ogrenci_sayisi || 0) + ' teslim' + (o.bekleyen ? ', ' + o.bekleyen + ' bakılacak' : '') + '</span></div>' +
        (o.aciklama ? '<p>' + hx(o.aciklama).replace(/\n/g, '<br>') + '</p>' : '') +
        (o.link ? '<p><a href="' + hx(o.link) + '" target="_blank" rel="noopener">' + hx(o.link) + '</a></p>' : '') +
        '<div class="ad-duzen"><button type="button" class="btn" data-teslim="' + o.id + '">Teslimleri gör</button> ' +
        '<button type="button" class="btn" data-duzenle="' + o.id + '">Düzenle</button> ' +
        '<button type="button" class="btn" data-kaldir="' + o.id + '" data-aktif="' + (o.aktif ? '0' : '1') + '">' + (o.aktif ? 'Kaldır' : 'Geri getir') + '</button></div>' +
        (o.id === S.odev && S.teslim ? teslimHtml(S.teslim) : '') + '</div>';
    }).join('') + '</div>' : '<p class="pbos">Bu şubeye henüz ödev vermedin. Yukarıdaki <b>Yeni ödev</b> düğmesiyle başla.</p>') + '</section>';
    kok.innerHTML = h; yuk.hidden = true; kok.hidden = false;
  }
  function formHtml(o) {
    return '<section class="pkart"><h2>' + (o.id ? 'Ödevi düzenle' : 'Yeni ödev') + '</h2><form id="od-form" class="is-form">' +
      '<label><span>Başlık</span><input id="od-b" maxlength="120" required value="' + hx(o.baslik || '') + '" placeholder="Örnek: Scratch ile kendi oyununu yap"></label>' +
      '<label><span>Açıklama</span><textarea id="od-a" rows="4" maxlength="4000" placeholder="Öğrenci ne yapacak?">' + hx(o.aciklama || '') + '</textarea></label>' +
      '<label><span>Bağlantı (isteğe bağlı)</span><input id="od-l" type="url" maxlength="400" value="' + hx(o.link || '') + '" placeholder="https://"></label>' +
      '<label><span>Son gün (isteğe bağlı)</span><input id="od-t" type="date" value="' + hx(o.son_tarih || '') + '"></label>' +
      '<div class="ad-duzen"><button class="btn primary" type="submit">Kaydet</button> <button class="btn" type="button" data-vazgec>Vazgeç</button> <span class="note" id="od-not"></span></div></form></section>';
  }
  function teslimHtml(t) {
    var l = t.ogrenciler || [];
    if (!l.length) return '<p class="pbos">Şubede öğrenci yok.</p>';
    return '<div class="od-teslimler">' + l.map(function (g) {
      if (!g.durum) return '<div class="od-t yok"><b>' + hx(g.ad) + '</b><span class="note">Henüz teslim etmedi</span></div>';
      return '<div class="od-t" data-ogr="' + g.id + '"><div class="od-bas"><b>' + hx(g.ad) + '</b><span class="rozet' + (g.durum === 'tamam' ? ' ok' : g.durum === 'teslim' ? ' bek' : ' red') + '">' + DURUM[g.durum] + '</span>' +
        '<small class="note">' + new Date(g.teslim).toLocaleString('tr-TR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) + '</small></div>' +
        (g.metin ? '<p>' + hx(g.metin).replace(/\n/g, '<br>') + '</p>' : '') +
        (g.link ? '<p><a href="' + hx(g.link) + '" target="_blank" rel="noopener">' + hx(g.link) + '</a></p>' : '') +
        (t.yazabilir ? '<div class="is-yonet"><select data-sev aria-label="Seviye"><option value="">Seviye</option>' + [1, 2, 3].map(function (n) {
            return '<option value="' + n + '"' + (g.seviye === n ? ' selected' : '') + '>' + ['', 'Gelişiyor', 'Bildi', 'Çok iyi'][n] + '</option>'; }).join('') + '</select>' +
          '<input type="text" data-not maxlength="1000" placeholder="Öğrenciye kısa not" value="' + hx(g.ogretmen_notu || '') + '">' +
          '<button type="button" class="btn primary" data-deg="tamam">Tamam</button> <button type="button" class="btn" data-deg="tekrar">Tekrar yap</button><span class="note" data-sonuc></span></div>' : '') + '</div>';
    }).join('') + '</div>';
  }
  function odev(id) { return ((S.veri && S.veri.odevler) || []).find(function (x) { return x.id === id; }); }
  kok.addEventListener('change', function (e) {
    if (e.target.id === 'od-sube') { S.sube = e.target.value; S.odev = ''; S.teslim = null; S.duzen = null; yukle().catch(function (er) { alert(hata(er)); }); }
  });
  kok.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-yeni')) { S.duzen = {}; ciz(); document.getElementById('od-b').focus(); return; }
    if (b.hasAttribute('data-vazgec')) { S.duzen = null; ciz(); return; }
    if (b.dataset.duzenle) { S.duzen = odev(b.dataset.duzenle); ciz(); window.scrollTo(0, 0); return; }
    if (b.dataset.kaldir) {
      if (b.dataset.aktif === '0' && !confirm('Ödev öğrencilerin listesinden kalkacak. Teslimler silinmez. Devam edilsin mi?')) return;
      sb.rpc('ogt_odev_kaldir', { p_id: b.dataset.kaldir, p_aktif: b.dataset.aktif === '1' }).then(function (r) { if (r.error) throw r.error; return yukle(); }).catch(function (er) { alert(hata(er)); });
      return;
    }
    if (b.dataset.teslim) {
      if (S.odev === b.dataset.teslim) { S.odev = ''; S.teslim = null; ciz(); return; }
      S.odev = b.dataset.teslim; b.disabled = true;
      sb.rpc('ogt_odev_teslimler', { p_odev: S.odev }).then(function (r) { if (r.error) throw r.error; S.teslim = r.data; ciz(); }).catch(function (er) { b.disabled = false; alert(hata(er)); });
      return;
    }
    if (b.dataset.deg) {
      var t = b.closest('.od-t'), sv = t.querySelector('[data-sev]').value, son = t.querySelector('[data-sonuc]');
      son.textContent = 'Kaydediliyor…';
      sb.rpc('ogt_teslim_degerlendir', { p_odev: S.odev, p_ogrenci: t.dataset.ogr, p_durum: b.dataset.deg, p_not: t.querySelector('[data-not]').value, p_seviye: sv ? Number(sv) : null })
        .then(function (r) { if (r.error) throw r.error; return sb.rpc('ogt_odev_teslimler', { p_odev: S.odev }); })
        .then(function (r) { S.teslim = r.data; return yukle(); })
        .catch(function (er) { son.textContent = hata(er); });
    }
  });
  kok.addEventListener('submit', function (e) {
    if (e.target.id !== 'od-form') return;
    e.preventDefault();
    var n = document.getElementById('od-not'); n.textContent = 'Kaydediliyor…';
    sb.rpc('ogt_odev_kaydet', { p_id: S.duzen.id || null, p_sube: S.sube, p_baslik: document.getElementById('od-b').value,
      p_aciklama: document.getElementById('od-a').value, p_link: document.getElementById('od-l').value || null, p_son_tarih: document.getElementById('od-t').value || null })
      .then(function (r) { if (r.error) throw r.error; S.duzen = null; return yukle(); })
      .catch(function (er) { n.textContent = hata(er); });
  });
}
