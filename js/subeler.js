/* Ders Atölyesi · Şubeler (subeler.html)
   Kurum yetkilisi kurumu seçer, şube açar, öğrenci listesini ekler ve şubeye ders + öğretmen atar.
   Öğretmen yalnız kendisine atanan şubeleri Sınıflarım'da görür.
   Veri: SQL 17 RPC'leri (kurum_sube_verisi, kurum_sube_kaydet, sube_ata, kurum_sube_sil);
   öğrenciler doğrudan ogrenciler tablosuna yazılır (ogr_kurum_yaz kuralı). */

function initSubeler() {
  var kok = document.getElementById('sb'), yuk = document.getElementById('sb-yuk'), msg = document.getElementById('sb-msg');
  if (!daAcik()) { yuk.textContent = 'Öğretmen girişi henüz kurulmadı.'; return; }
  var URLP = (function () { try { return new URLSearchParams(location.search); } catch (e) { return { get: function () { return null; } }; } })();
  var sb, P, V = { kurumlar: [], subeler: [], ogretmenler: [], dersler: [], ogr: [] };
  var S = { kurum: URLP.get('kurum') || '', sube: URLP.get('sube') || '', oniz: null, onizHata: '', liste: '' };

  function sec(q) { return q.then(function (r) { if (r.error) throw r.error; return r.data; }); }
  function h(s) { return daHx(s == null ? '' : s); }
  function hataYaz(e) { return typeof hataMetni === 'function' ? hataMetni(e) : ((e && e.message) || String(e)); }
  function bilgi(t) {
    kok.innerHTML = '<section class="pkart"><h1>Şubeler</h1><p class="note">' + h(t) + '</p><a class="btn" href="panel.html">Panele dön</a></section>';
    yuk.hidden = true; kok.hidden = false;
  }
  function kaydedildi(t) {
    if (!msg) return; msg.textContent = t || 'Kaydedildi'; msg.hidden = false;
    clearTimeout(kaydedildi._t); kaydedildi._t = setTimeout(function () { msg.hidden = true; }, 2200);
  }

  daSupa().then(function (s) { sb = s; return daBen(); }).then(function (r) {
    if (!r.ben) { location.replace('giris.html?geri=' + encodeURIComponent('subeler.html' + location.search)); return; }
    if (!r.profil) { yuk.textContent = 'Profilin bulunamadı.'; return; }
    P = daOnizProfil(r.profil) || daRolProfil(r.profil);
    if (P._oniz) { bilgi('Rol önizlemesinde şube yönetimi gösterilmez.'); return; }
    if (!daHerhangi(P, ['sube_kur', 'sube_yonet', 'kurum_yonet', 'yetki_yonet'])) {
      bilgi('Şubeleri kurum yetkilisi açar ve öğretmenlere atar. Sana atanan şubeler Sınıflarım sayfasında görünür.'); return;
    }
    return Promise.all([
      sec(sb.from('dersler').select('id, ad, sinif, sira, aktif, arsiv').order('sira')).catch(function () { return []; }),
      veriGetir()
    ]).then(function (a) { V.dersler = (a[0] || []).filter(function (d) { return !d.arsiv && d.aktif !== false; }); return subeAc(S.sube); });
  }).catch(function (e) { yuk.textContent = hataYaz(e); });

  /* ---------- Veri */
  function veriGetir() {
    return sec(sb.rpc('kurum_sube_verisi', { p_kurum: S.kurum || null })).then(function (d) {
      d = d || {};
      V.kurumlar = d.kurumlar || []; V.subeler = d.subeler || []; V.ogretmenler = d.ogretmenler || [];
      if (!V.kurumlar.length) return;
      if (!V.kurumlar.some(function (k) { return k.id === S.kurum; })) {
        S.kurum = V.kurumlar[0].id;
        return veriGetir();
      }
    }, function (e) {
      // Adresteki kurum bu kişiye kapalıysa yetkili olduğu ilk kuruma geç
      if (S.kurum) { S.kurum = ''; S.sube = ''; return veriGetir(); }
      throw e;
    });
  }
  function ogrGetir() {
    if (!S.sube) { V.ogr = []; return Promise.resolve(); }
    return sec(sb.from('ogrenciler').select('id, etiket, ad_soyad, gorunen_ad, aktif').eq('sube_id', S.sube).order('etiket'))
      .then(function (l) { V.ogr = l || []; });
  }
  function subeAc(id) {
    S.sube = V.subeler.some(function (x) { return x.id === id; }) ? id : '';
    S.oniz = null; S.onizHata = ''; S.liste = '';
    adresYaz();
    return ogrGetir().then(ciz);
  }
  function yenile() { return veriGetir().then(function () { return subeAc(S.sube); }); }
  function adresYaz() {
    try { history.replaceState(null, '', 'subeler.html?kurum=' + encodeURIComponent(S.kurum) + (S.sube ? '&sube=' + encodeURIComponent(S.sube) : '')); } catch (e) {}
  }
  function sube() { return V.subeler.find(function (x) { return x.id === S.sube; }) || null; }
  function kurum() { return V.kurumlar.find(function (x) { return x.id === S.kurum; }) || {}; }
  function sonrakiKodlar(n) {
    var var_ = {}, out = [], i = 1;
    V.ogr.forEach(function (o) { var_[o.etiket] = 1; });
    while (out.length < n && i < 1000) { var k = 'Ö' + (i < 10 ? '0' + i : i); if (!var_[k]) out.push(k); i++; }
    return out;
  }
  function gunSecici(id, deger, bos) {
    var o = '<option value="">' + h(bos || 'Gün seç') + '</option>';
    for (var g = 1; g <= 7; g++) o += '<option value="' + g + '"' + (+deger === g ? ' selected' : '') + '>' + DA_GUN[g] + '</option>';
    return '<select id="' + id + '" aria-label="Ders günü">' + o + '</select>';
  }

  /* ---------- Ekran */
  function ciz() {
    var out = [];
    if (!V.kurumlar.length) {
      bilgi('Şube açabileceğin bir kurum yok. Kurumlar panelden eklenir; kurum yöneticisi olarak eklendiğinde burada görünür.');
      return;
    }
    var k = kurum();
    out.push('<section class="pkart"><div class="pbas"><h1>Şubeler</h1><span style="flex:1"></span>' +
      (V.kurumlar.length > 1
        ? '<label class="sb-kurum"><span class="note" style="margin:0 8px 0 0">Kurum</span><select id="kurum-sec" aria-label="Kurum seç">' +
          V.kurumlar.map(function (x) { return '<option value="' + x.id + '"' + (x.id === S.kurum ? ' selected' : '') + '>' + h(x.ad) + (x.aktif === false ? ' (pasif)' : '') + '</option>'; }).join('') + '</select></label>'
        : '<b>' + h(k.ad) + '</b>') + '</div>' +
      '<p class="note">Önce şubeyi aç ve öğrenci listesini ekle, sonra şubeye dersi ve öğretmeni ata. Öğretmen yalnız kendisine atanan şubeleri görür.</p></section>');

    out.push('<section class="pkart"><h2>' + h(k.ad) + ' şubeleri</h2>' + subeTablosu() +
      (k.aktif === false ? '<p class="note">Bu kurum pasif; yeni şube açılamaz.</p>'
        : '<div class="ad-duzen" style="margin-top:14px"><input type="text" id="yeni-ad" maxlength="40" placeholder="Yeni şube adı, örnek: 4-B veya Çarşamba RK1">' +
          gunSecici('yeni-gun', '', 'Ders günü (isteğe bağlı)') + '<button class="btn primary" type="button" data-a="sube-ac">+ Şube aç</button></div>') +
      '</section>');

    var s = sube();
    if (s) out.push(detay(s));
    kok.innerHTML = out.join('');
    yuk.hidden = true; kok.hidden = false;
  }

  function subeTablosu() {
    if (!V.subeler.length) return '<p class="pbos">Bu kurumda henüz şube yok.</p>';
    return '<div style="overflow-x:auto"><table class="ptab"><tr><th>Şube</th><th>Ders</th><th>Öğretmen</th><th>Gün</th><th>Öğrenci</th><th></th></tr>' +
      V.subeler.map(function (x) {
        var atanmadi = !x.ders_id || !x.ogretmen_id;
        return '<tr' + (x.id === S.sube ? ' class="on"' : '') + '><td><b>' + h(x.ad) + '</b></td>' +
          '<td>' + (x.ders_ad ? h(x.ders_ad) + (x.ders_sinif ? ' <small class="pbos">(' + h(x.ders_sinif) + ')</small>' : '') : '<span class="rozet">Atanmadı</span>') + '</td>' +
          '<td>' + (x.ogretmen_ad ? h(x.ogretmen_ad) : '<span class="rozet">Atanmadı</span>') + '</td>' +
          '<td>' + h(DA_GUN[x.ders_gunu] || '—') + '</td><td>' + (x.ogr_sayi || 0) + '</td>' +
          '<td class="act"><button class="btn' + (atanmadi && x.id !== S.sube ? ' primary' : '') + '" type="button" data-a="sec" data-id="' + x.id + '">' + (x.id === S.sube ? 'Açık' : 'Aç') + '</button></td></tr>';
      }).join('') + '</table></div>';
  }

  function detay(s) {
    var kilitli = s.ders_id && (s.yoklama_sayi || 0) > 0;
    var secDers = s.ders_id || '';
    var dersSec = '<select id="ata-ders" aria-label="Ders"' + (kilitli ? ' disabled' : '') + '><option value="">Ders seç</option>' +
      V.dersler.map(function (d) { return '<option value="' + d.id + '"' + (d.id === secDers ? ' selected' : '') + '>' + h(d.ad) + (d.sinif ? ' (' + h(d.sinif) + ')' : '') + '</option>'; }).join('') + '</select>';
    var ogtSec = '<select id="ata-ogt" aria-label="Öğretmen"><option value="">Öğretmen seç</option>' +
      V.ogretmenler.map(function (o) {
        return '<option value="' + o.id + '"' + (o.id === s.ogretmen_id ? ' selected' : '') + '>' + h(o.ad) + (o.kurumda ? '' : ' (kuruma eklenir)') + '</option>';
      }).join('') + '</select>';

    var aktif = V.ogr.filter(function (o) { return o.aktif !== false; }), pasif = V.ogr.filter(function (o) { return o.aktif === false; });
    var bos = !V.ogr.length && !(s.yoklama_sayi > 0);

    return '<section class="pkart"><div class="pbas"><h2>' + h(s.ad) + '</h2><span style="flex:1"></span>' +
        (bos ? '<button class="btn" type="button" data-a="sube-sil">Şubeyi sil</button>' : '') + '</div>' +
      '<div class="ad-duzen"><input type="text" id="d-ad" maxlength="40" value="' + h(s.ad) + '" aria-label="Şube adı">' +
        gunSecici('d-gun', s.ders_gunu, 'Ders günü') + '<button class="btn" type="button" data-a="sube-kaydet">Adı ve günü kaydet</button></div>' +

      '<h2 style="margin-top:22px">Ders ve öğretmen</h2>' +
      (s.ders_id && s.ogretmen_id
        ? '<p class="note">Şu an <b>' + h(s.ders_ad) + '</b> dersini <b>' + h(s.ogretmen_ad) + '</b> veriyor' + (s.baslangic ? ', başlangıç ' + h(trT(s.baslangic)) : '') + '.</p>'
        : '<p class="note">Bu şubeye henüz ders ve öğretmen atanmadı. Atayınca şube öğretmenin Sınıflarım sayfasında görünür ve öğrenciler sınıf koduyla giriş yapabilir.</p>') +
      '<div class="ad-duzen">' + dersSec + ogtSec +
        '<input type="date" id="ata-bas" value="' + h(s.baslangic || '') + '" aria-label="Başlangıç tarihi" title="Dersin başlangıç tarihi">' +
        '<button class="btn primary" type="button" data-a="ata">' + (s.ogretmen_id ? 'Atamayı güncelle' : 'Ata') + '</button></div>' +
      (kilitli ? '<p class="note">Bu şubede yoklama alındığı için ders değiştirilemez; öğretmeni değiştirebilirsin. Başka bir ders için yeni şube aç.</p>' : '') +

      '<h2 style="margin-top:22px">Öğrenciler <small class="pbos">(' + aktif.length + ')</small></h2>' +
      (aktif.length
        ? '<div style="overflow-x:auto"><table class="ptab"><tr><th>Kod</th><th>Ad soyad</th><th></th></tr>' + aktif.map(function (o) {
            return '<tr><td>' + h(o.etiket) + '</td><td>' + h(o.ad_soyad || o.gorunen_ad || '') + '</td>' +
              '<td class="act"><button class="btn" type="button" data-a="ogr-cikar" data-id="' + o.id + '">Çıkar</button></td></tr>';
          }).join('') + '</table></div>'
        : '<p class="pbos">Bu şubede öğrenci yok.</p>') +
      (pasif.length ? '<p class="note">Çıkarılan öğrenciler: ' + pasif.map(function (o) {
          return h(o.ad_soyad || o.gorunen_ad || o.etiket) + ' <button class="btn" type="button" data-a="ogr-geri" data-id="' + o.id + '">Geri al</button>';
        }).join(' · ') + '</p>' : '') +
      ekleKutusu() + '</section>';
  }

  function ekleKutusu() {
    var o = '<div class="ekle-kutu" style="margin-top:14px"><b>Öğrenci listesi ekle</b>' +
      '<p class="note" style="margin:4px 0 8px">Her satıra bir öğrenci yaz ya da Excel’den sütunları kopyalayıp yapıştır (Ad soyad, doğum tarihi, veli telefonu). Excel dosyası da yükleyebilirsin.</p>' +
      '<textarea id="liste" rows="5" placeholder="Ayşe Yılmaz&#10;Mehmet Kaya&#10;…">' + h(S.liste) + '</textarea>' +
      '<div class="ad-duzen" style="margin-top:8px"><button class="btn" type="button" data-a="liste-oku">Listeyi önizle</button>' +
      '<label class="btn" style="cursor:pointer">Excel dosyası seç<input type="file" id="excel" accept=".xlsx,.csv" hidden></label>' +
      '<button class="btn" type="button" data-a="sablon">Boş şablonu indir</button></div>';
    if (S.onizHata) o += '<p class="hmsg hata" style="margin-top:10px">' + h(S.onizHata) + '</p>';
    if (S.oniz && S.oniz.length) {
      var n = S.oniz.filter(function (x) { return x.secili; }).length;
      o += '<div style="overflow-x:auto;margin-top:10px"><table class="ptab"><tr><th></th><th>Ad soyad</th><th>Doğum</th><th>Veli telefonu</th><th>Not</th></tr>' +
        S.oniz.map(function (r, i) {
          return '<tr' + (r.secili ? '' : ' class="pasif"') + '><td><input type="checkbox" data-oz="' + i + '"' + (r.secili ? ' checked' : '') + ' aria-label="Ekle"></td>' +
            '<td>' + h(r.ad_soyad) + '</td><td>' + h(r.dogum_tarihi ? trT(r.dogum_tarihi) : '') + '</td><td>' + h(r.veli_telefon || '') + '</td>' +
            '<td><small class="pbos">' + h((r.uyarilar || []).join('; ')) + '</small></td></tr>';
        }).join('') + '</table></div>' +
        '<div class="ad-duzen" style="margin-top:8px"><button class="btn primary" type="button" data-a="liste-ekle"' + (n ? '' : ' disabled') + '>Seçili ' + n + ' öğrenciyi şubeye ekle</button>' +
        '<button class="btn" type="button" data-a="liste-iptal">Vazgeç</button></div>';
    }
    return o + '</div>';
  }
  function trT(s) { var p = String(s).split('-'); return p.length === 3 ? p[2] + '.' + p[1] + '.' + p[0] : s; }

  function onizle(rows) {
    if (typeof window.daExcelOgrenciCoz !== 'function') { S.onizHata = 'Excel modülü yüklenemedi; sayfayı yenile.'; return; }
    var r = window.daExcelOgrenciCoz(rows, V.ogr.filter(function (o) { return o.aktif !== false; }));
    S.oniz = null; S.onizHata = '';
    if (r.uyari) S.onizHata = r.uyari;
    else if (!r.kayitlar.length) S.onizHata = 'Eklenecek öğrenci bulunamadı.';
    else S.oniz = r.kayitlar;
  }

  /* ---------- Olaylar */
  kok.addEventListener('change', function (e) {
    var t = e.target;
    if (t.id === 'kurum-sec') { S.kurum = t.value; S.sube = ''; veriGetir().then(function () { return subeAc(''); }).catch(hata); }
    else if (t.id === 'excel' && t.files && t.files[0]) {
      if (typeof window.daExcelOku !== 'function') { S.onizHata = 'Excel modülü yüklenemedi; sayfayı yenile.'; ciz(); return; }
      window.daExcelOku(t.files[0]).then(function (rows) { onizle(rows); ciz(); }).catch(function (er) { S.onizHata = hataYaz(er); ciz(); });
    }
    else if (t.hasAttribute('data-oz')) {
      var i = +t.getAttribute('data-oz');
      if (S.oniz && S.oniz[i]) { S.oniz[i].secili = t.checked; ciz(); }
    }
  });
  kok.addEventListener('input', function (e) { if (e.target.id === 'liste') S.liste = e.target.value; });

  function hata(e) { alert(hataYaz(e)); }
  function deger(id) { var el = document.getElementById(id); return el ? el.value.trim() : ''; }

  kok.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-a]');
    if (!b || b.disabled) return;
    var a = b.getAttribute('data-a'), s = sube(), is = null, mesaj = 'Kaydedildi';
    if (a === 'sec') { subeAc(b.getAttribute('data-id')).catch(hata); return; }
    if (a === 'sablon') { if (typeof window.daOgrenciSablonIndir === 'function') window.daOgrenciSablonIndir(s ? s.ad : 'sube'); return; }
    if (a === 'liste-iptal') { S.oniz = null; S.onizHata = ''; ciz(); return; }
    if (a === 'liste-oku') {
      var satirlar = (S.liste || '').split(/\r?\n/).map(function (x) { return x.split('\t').map(function (c) { return c.trim(); }); })
        .filter(function (r) { return r.some(function (c) { return c; }); });
      onizle(satirlar); ciz(); return;
    }

    if (a === 'sube-ac') {
      var ad = deger('yeni-ad'), gun = deger('yeni-gun');
      if (ad.length < 1) { alert('Şubenin adını yaz.'); return; }
      is = sec(sb.rpc('kurum_sube_kaydet', { p_id: null, p_kurum: S.kurum, p_ad: ad, p_ders_gunu: gun ? +gun : null }))
        .then(function (id) { S.sube = id; });
      mesaj = 'Şube açıldı';
    } else if (a === 'sube-kaydet' && s) {
      var ad2 = deger('d-ad'), gun2 = deger('d-gun');
      if (!ad2) { alert('Şubenin adını yaz.'); return; }
      is = sec(sb.rpc('kurum_sube_kaydet', { p_id: s.id, p_kurum: S.kurum, p_ad: ad2, p_ders_gunu: gun2 ? +gun2 : null }));
    } else if (a === 'sube-sil' && s) {
      if (!confirm('"' + s.ad + '" şubesi silinsin mi?')) return;
      is = sec(sb.rpc('kurum_sube_sil', { p_sube: s.id })).then(function () { S.sube = ''; });
      mesaj = 'Şube silindi';
    } else if (a === 'ata' && s) {
      var dId = deger('ata-ders') || s.ders_id, oId = deger('ata-ogt'), bas = deger('ata-bas');
      if (!dId || !oId) { alert('Ders ve öğretmen seç.'); return; }
      is = sec(sb.rpc('sube_ata', { p_sube: s.id, p_ogretmen: oId, p_ders: dId, p_baslangic: bas || null, p_ders_gunu: null }));
      mesaj = 'Atama kaydedildi';
    } else if (a === 'liste-ekle' && s) {
      var secilen = (S.oniz || []).filter(function (x) { return x.secili && x.ad_soyad.length >= 2; });
      if (!secilen.length) return;
      var kodlar = sonrakiKodlar(secilen.length);
      var satir = secilen.map(function (r, i) {
        return { sube_id: s.id, etiket: kodlar[i], gorunen_ad: r.ad_soyad.slice(0, 24), ad_soyad: r.ad_soyad,
          dogum_tarihi: r.dogum_tarihi || null, veli_telefon: r.veli_telefon || null,
          onceki_bilgiler: r.onceki_bilgiler || null, yarismalar: r.yarismalar || null };
      });
      is = sec(sb.from('ogrenciler').insert(satir).select('id')).then(function () { S.oniz = null; S.liste = ''; });
      mesaj = satir.length + ' öğrenci eklendi';
    } else if ((a === 'ogr-cikar' || a === 'ogr-geri') && s) {
      var oid = b.getAttribute('data-id'), o = V.ogr.find(function (x) { return x.id === oid; });
      if (!o) return;
      if (a === 'ogr-cikar') {
        // Ders kaydı yoksa tamamen sil; yoklama varsa geçmiş kaybolmasın diye yalnız pasife al
        if (!(s.yoklama_sayi > 0)) {
          if (!confirm((o.ad_soyad || o.etiket) + ' şubeden silinsin mi?')) return;
          is = sec(sb.from('ogrenciler').delete().eq('id', oid));
        } else is = sec(sb.from('ogrenciler').update({ aktif: false }).eq('id', oid));
        mesaj = 'Öğrenci çıkarıldı';
      } else is = sec(sb.from('ogrenciler').update({ aktif: true }).eq('id', oid));
    }
    if (!is) return;
    b.disabled = true;
    is.then(yenile).then(function () { kaydedildi(mesaj); }).catch(function (er) { b.disabled = false; hata(er); });
  });
}
