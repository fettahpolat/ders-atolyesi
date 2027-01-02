/* Ders Atölyesi · Şubeler (subeler.html)
   Kurum yetkilisi kurumu seçer; o kurumda şube açar, adını/gününü değiştirir, boş şubeyi siler
   ve şubenin öğrencilerini yönetir (tek tek, listeyle, Excel'le; düzenle, PIN, giriş kartları, çıkar).
   Ders ve öğretmen burada atanmaz: öğretmen Şube ayarları'ndan kurumunu, dersini ve boş şubeyi seçip kendine alır (SQL 19).
   Veri: SQL 17 RPC'leri (kurum_sube_verisi, kurum_sube_kaydet, kurum_sube_sil), sınıf kodu için
   sube_sinif_kodu_guncelle (19); öğrenciler doğrudan ogrenciler tablosuna yazılır (ogr_kurum_yaz kuralı).
   Aynı adlı şubeler bir sınıftır (73, sinif_dersleri): "Bu sınıfa başka ders ekle" aynı adla şube açar, liste kopyalanır. */

var SB_ETIKET_RE = /^[A-ZÇĞİÖŞÜ0-9][A-ZÇĞİÖŞÜ0-9. -]{0,7}$/;
var SB_ONCEKI = ['İlk kez katılıyor', 'Scratch', 'Code.org', 'Tinkercad 3D', 'Arduino', 'mBot2', 'Micro:bit', 'Python'];

function initSubeler() {
  var kok = document.getElementById('sb'), yuk = document.getElementById('sb-yuk'), msg = document.getElementById('sb-msg');
  if (!daAcik()) { yuk.textContent = 'Öğretmen girişi henüz kurulmadı.'; return; }
  var URLP = (function () { try { return new URLSearchParams(location.search); } catch (e) { return { get: function () { return null; } }; } })();
  var sb, P, V = { kurumlar: [], subeler: [], ogr: [] };
  var S = { kurum: URLP.get('kurum') || '', sube: URLP.get('sube') || '', oniz: null, onizHata: '', liste: '', duzen: null, kart: false };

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
      bilgi('Şubeleri kurum yetkilisi açar. Kendi şubeni Şube ayarları sayfasından kurumunu ve dersini seçip alabilirsin.'); return;
    }
    return veriGetir().then(function () { return subeAc(S.sube); });
  }).catch(function (e) { yuk.textContent = hataYaz(e); });

  /* ---------- Veri */
  function veriGetir() {
    return sec(sb.rpc('kurum_sube_verisi', { p_kurum: S.kurum || null })).then(function (d) {
      d = d || {};
      V.kurumlar = d.kurumlar || []; V.subeler = d.subeler || [];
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
  /* Arşivdeki şubeler (SQL 70, MIMARI 6.63); işlev yoksa ya da yetki yoksa boş kalır, bölüm çıkmaz */
  function arsivGetir() {
    if (!S.kurum) { V.arsiv = []; return Promise.resolve(); }
    return sb.rpc('sube_arsiv_listesi', { p_kurum: S.kurum }).then(function (r) { V.arsiv = r.error ? [] : r.data || []; }, function () { V.arsiv = []; });
  }
  function arsivBolumu() {
    if (!(V.arsiv || []).length) return '';
    return '<section class="pkart" id="sb-arsiv"><h2>Arşivdeki şubeler</h2><p class="note">Silinen şubeler burada durur. Öğrencileri giriş yapamaz; yoklama, puan ve projeler saklanır. Geri alınca şube öğretmenine döner, öğrenciler aynı sınıf kodu ve PIN ile girer.</p>' +
      '<div style="overflow-x:auto"><table class="ptab"><tr><th>Şube</th><th>Öğrenci</th><th>Ders ve öğretmen</th><th>Arşive kalktı</th><th></th></tr>' + V.arsiv.map(function (x) {
        return '<tr><td><b>' + h(x.ad) + '</b></td><td>' + (x.ogrenci || 0) + '</td><td>' + h([x.ders, x.ogretmen].filter(Boolean).join(' · ')) + '</td><td>' + h(trT(String(x.zaman).slice(0, 10))) + '</td>' +
          '<td class="act"><button class="btn" type="button" data-a="arsiv-geri" data-id="' + h(x.id) + '" data-ad="' + h(x.ad) + '">Geri al</button></td></tr>';
      }).join('') + '</table></div></section>';
  }
  function ogrGetir() {
    if (!S.sube) { V.ogr = []; return Promise.resolve(); }
    var sid = S.sube;
    return Promise.all([
      sec(sb.from('ogrenciler').select('id, etiket, ad_soyad, gorunen_ad, dogum_tarihi, veli_telefon, onceki_bilgiler, yarismalar, pin, aktif').eq('sube_id', sid).order('etiket')),
      sec(sb.from('subeler').select('sinif_kodu').eq('id', sid)).catch(function () { return []; }),
      // 73: aynı sınıfın (aynı kurumda aynı ad) diğer dersleri; işlev yoksa bölüm gizlenir
      sb.rpc('sinif_dersleri', { p_sube: sid }).then(function (r) { return r.error ? null : (r.data || []); }, function () { return null; })
    ]).then(function (a) { V.ogr = a[0] || []; V.kod = (a[1] && a[1][0] && a[1][0].sinif_kodu) || ''; V.sinif = a[2];
      // 89: veli e-postası; sütun yoksa alan çıkmaz
      return sec(sb.from('ogrenciler').select('id, veli_eposta').eq('sube_id', sid)).then(function (e) {
        var m = {}; e.forEach(function (x) { m[x.id] = x.veli_eposta; }); V.ogr.forEach(function (o) { o.veli_eposta = m[o.id] || null; }); V.epostaVar = true;
      }, function () { V.epostaVar = false; });
    });
  }
  function subeAc(id) {
    S.sube = V.subeler.some(function (x) { return x.id === id; }) ? id : '';
    if (S.sube !== S._son) { S.oniz = null; S.onizHata = ''; S.liste = ''; S.duzen = null; S.kart = false; }
    S._son = S.sube;
    adresYaz();
    return Promise.all([ogrGetir(), arsivGetir()]).then(ciz);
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
      '<p class="note">Kurumu seç, şubeleri aç ve öğrencilerini ekle. Dersi veren öğretmen şubeyi Şube ayarları sayfasından kendisi alır; öğretmen yalnız aldığı şubeleri görür.' +
      (daHerhangi(P, ['sube_yonet', 'yetki_yonet']) ? ' Öğretmenlerin şube açma ve silme isteklerini <a href="panel.html?bolum=onaylar.sube-istekleri#zumre">panelde</a> yanıtlarsın.' : '') + '</p></section>');

    out.push('<section class="pkart"><h2>' + h(k.ad) + ' şubeleri</h2>' + subeTablosu() +
      (k.aktif === false ? '<p class="note">Bu kurum pasif; yeni şube açılamaz.</p>'
        : '<div class="ad-duzen" style="margin-top:14px"><input type="text" id="yeni-ad" maxlength="40" placeholder="Yeni şube adı, örnek: 4-B veya Çarşamba RK1">' +
          gunSecici('yeni-gun', '', 'Ders günü (isteğe bağlı)') + '<button class="btn primary" type="button" data-a="sube-ac">+ Şube aç</button></div>') +
      '</section>');

    var s = sube();
    if (s) out.push(detay(s));
    out.push(arsivBolumu());
    kok.innerHTML = out.join('');
    yuk.hidden = true; kok.hidden = false;
  }

  function subeTablosu() {
    if (!V.subeler.length) return '<p class="pbos">Bu kurumda henüz şube yok.</p>';
    return '<div style="overflow-x:auto"><table class="ptab"><tr><th>Şube</th><th>Gün</th><th>Öğrenci</th><th>Ders ve öğretmen</th><th></th></tr>' +
      V.subeler.map(function (x) {
        return '<tr' + (x.id === S.sube ? ' class="on"' : '') + '><td><b>' + h(x.ad) + '</b></td>' +
          '<td>' + h(DA_GUN[x.ders_gunu] || '—') + '</td><td>' + (x.ogr_sayi || 0) + '</td>' +
          '<td>' + (x.ogretmen_id && x.ders_id ? h(x.ders_ad || '') + ' · ' + h(x.ogretmen_ad || '') : '<span class="rozet">Öğretmen almadı</span>') + '</td>' +
          '<td class="act"><button class="btn" type="button" data-a="sec" data-id="' + x.id + '">' + (x.id === S.sube ? 'Açık' : 'Aç') + '</button></td></tr>';
      }).join('') + '</table></div>';
  }

  function yas(d) {
    if (!d) return null;
    var p = String(d).slice(0, 10).split('-'); if (p.length !== 3) return null;
    var y = +p[0], m = +p[1] - 1, g = +p[2], bug = new Date(), n = bug.getFullYear() - y;
    if (bug.getMonth() < m || (bug.getMonth() === m && bug.getDate() < g)) n--;
    return n >= 0 && n < 100 ? n : null;
  }
  function bugunT() { var d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); }
  function ogrAd(o) { return o.ad_soyad || o.gorunen_ad || o.etiket; }
  function cipler(hedef) {
    return '<span class="chip-row">' + SB_ONCEKI.map(function (c) {
      return '<button type="button" class="chip-btn" data-chip="' + h(c) + '" data-hedef="' + hedef + '">+ ' + h(c) + '</button>';
    }).join('') + '</span>';
  }

  function detay(s) {
    var bos = !V.ogr.length && !(s.yoklama_sayi > 0);
    var durum = s.ogretmen_id && s.ders_id
      ? '<p class="note"><b>' + h(s.ders_ad || '') + '</b> dersini <b>' + h(s.ogretmen_ad || '') + '</b> veriyor' + (s.baslangic ? ', başlangıç ' + h(trT(s.baslangic)) : '') + '.</p>'
      : '<p class="note">Bu şubeyi henüz bir öğretmen almadı. Dersi verecek öğretmen Şube ayarları sayfasında bu kurumu ve dersini seçip şubeyi kendine alır; o zamana kadar öğrenciler giriş yapamaz.</p>';
    return '<section class="pkart"><div class="pbas"><h2>' + h(s.ad) + '</h2><span style="flex:1"></span>' +
        (bos ? '<button class="btn" type="button" data-a="sube-sil">Şubeyi sil</button>' : '') + '</div>' + durum +
      '<div class="ad-duzen"><input type="text" id="d-ad" maxlength="40" value="' + h(s.ad) + '" aria-label="Şube adı">' +
        gunSecici('d-gun', s.ders_gunu, 'Ders günü') + '<button class="btn" type="button" data-a="sube-kaydet">Adı ve günü kaydet</button></div>' +
      (V.kod ? '<div class="ad-duzen" style="margin-top:10px"><b>Öğrenci sınıf kodu:</b> <span class="kod-kutu">' + h(V.kod) + '</span>' +
        '<button class="btn" type="button" data-a="kod-yenile">Kodu değiştir</button></div>' : '') +
      (bos ? '' : '<p class="note">Öğrencisi olan şube silinmez; önce öğrencileri çıkar. Ders kaydı olan şube hiç silinmez.</p>') +
      sinifBolumu(s) + ogrBolumu(s) + '</section>';
  }

  /* 73: bir sınıf birden çok derse girer. Sınıf = bu kurumda aynı adı taşıyan şubeler. */
  function sinifBolumu(s) {
    if (V.sinif === null || V.sinif === undefined) return '';
    var diger = V.sinif, bosVar = !s.ders_id || diger.some(function (x) { return !x.ders; });
    var satir = diger.map(function (x) {
      return '<li>' + (x.ders ? '<b>' + h(x.ders) + '</b> · ' + h(x.ogretmen || '') : '<span class="rozet">Öğretmen almadı</span>') +
        ' · ' + (x.ogrenci || 0) + ' öğrenci' +
        (x.sube_id ? ' <button class="btn" type="button" data-a="sec" data-id="' + h(x.sube_id) + '">Aç</button>' : '') + '</li>';
    }).join('');
    return '<div class="sb-sinif" style="margin-top:14px"><h3>' + h(s.ad) + ' sınıfının dersleri</h3>' +
      (diger.length
        ? '<p class="note">Bu şubeden başka ' + h(s.ad) + ' adlı ' + diger.length + ' ders şubesi var. Öğrenci listesi ortaktır: buraya eklediğin öğrenci ve bilgisinde yaptığın değişiklik (ad, kod, PIN, doğum, veli telefonu) diğerlerine de işlenir. Bir dersten çıkarmak yalnız o dersi etkiler.</p><ul class="sb-sinif-liste">' + satir + '</ul>'
        : '<p class="note">' + h(s.ad) + ' şimdilik yalnız bu derse giriyor.</p>') +
      (bosVar ? (s.ders_id ? '<p class="note">Bu sınıfın öğretmen almamış bir ders şubesi zaten var; dersi verecek öğretmen onu Şube ayarları sayfasından alır.</p>' : '')
        : '<div class="ad-duzen" style="margin-top:8px"><button class="btn" type="button" data-a="sinif-ders-ekle">+ Bu sınıfa başka ders ekle</button></div>' +
          '<p class="note">Aynı adla yeni bir ders şubesi açılır, öğrenci listesi buradan gelir. Dersi verecek öğretmen onu Şube ayarları sayfasından kendine alır. Her dersin kendi sınıf kodu olur; aynı sınıfa aynı ders iki kez verilmez.</p>') +
      '</div>';
  }

  function ogrBolumu(s) {
    var aktif = V.ogr.filter(function (o) { return o.aktif !== false; });
    var o = '<h2 style="margin-top:22px">Öğrenciler <small class="pbos">(' + aktif.length + ' aktif)</small></h2>';

    // Excel
    o += '<div class="excel-kutu"><div class="pbas"><div><b>Excel ile toplu öğrenci aktarımı</b>' +
      '<p class="note" style="margin:2px 0 0">Şablonu indirip doldur, sonra yükle. Ad soyad, doğum tarihi, veli telefonu, ön bilgi ve yarışmalar eklenir; PIN ve Ö01 gibi kodlar kendiliğinden verilir.</p></div></div>' +
      '<div class="ad-duzen" style="margin-top:10px"><button class="btn" type="button" data-a="sablon">Excel şablonunu indir</button>' +
      '<label class="btn primary" style="cursor:pointer">Excel / CSV yükle<input type="file" id="excel" accept=".xlsx,.csv,.tsv,.txt" hidden></label>' +
      (V.ogr.length ? '<button class="btn" type="button" data-a="excel-disa">Listeyi Excel olarak indir</button>' : '') + '</div>' +
      '<details style="margin-top:10px"' + (S.liste ? ' open' : '') + '><summary style="cursor:pointer">Ya da listeyi yapıştır</summary>' +
      '<p class="note" style="margin:4px 0 8px">Her satıra bir öğrenci yaz ya da Excel’den sütunları kopyalayıp yapıştır (ad soyad, doğum tarihi, veli telefonu).</p>' +
      '<textarea id="liste" rows="5" placeholder="Ayşe Yılmaz&#10;Mehmet Kaya&#10;…">' + h(S.liste) + '</textarea>' +
      '<div class="ad-duzen" style="margin-top:8px"><button class="btn" type="button" data-a="liste-oku">Listeyi önizle</button></div></details>';
    if (S.onizHata) o += '<p class="hmsg hata" style="margin-top:10px">' + h(S.onizHata) + '</p>';
    if (S.oniz && S.oniz.length) {
      var n = S.oniz.filter(function (x) { return x.secili; }).length;
      o += '<div style="overflow-x:auto;margin-top:10px"><table class="ptab"><tr><th></th><th>Ad soyad</th><th>Doğum</th><th>Veli telefonu</th><th>Ön bilgi ve yarışmalar</th><th>Not</th></tr>' +
        S.oniz.map(function (r, i) {
          var ek = [r.onceki_bilgiler, r.yarismalar].filter(Boolean).join(' · ');
          return '<tr' + (r.secili ? '' : ' class="pasif"') + '><td><input type="checkbox" data-oz="' + i + '"' + (r.secili ? ' checked' : '') + ' aria-label="Ekle"></td>' +
            '<td>' + h(r.ad_soyad) + '</td><td>' + h(r.dogum_tarihi ? trT(r.dogum_tarihi) : '') + '</td><td>' + h(r.veli_telefon || '') + '</td>' +
            '<td><small>' + h(ek) + '</small></td><td><small class="pbos">' + h((r.uyarilar || []).join('; ')) + '</small></td></tr>';
        }).join('') + '</table></div>' +
        '<div class="ad-duzen" style="margin-top:8px"><button class="btn primary" type="button" data-a="liste-ekle"' + (n ? '' : ' disabled') + '>Seçili ' + n + ' öğrenciyi şubeye ekle</button>' +
        '<button class="btn" type="button" data-a="liste-iptal">Vazgeç</button></div>';
    }
    o += '</div>';

    // Tek öğrenci
    o += '<div class="ogr-form-kutu"><div class="pbas" style="margin-bottom:10px"><b>Tek öğrenci ekle</b><span style="flex:1"></span>' +
        (aktif.length ? '<button class="btn" type="button" data-a="kartlar">' + (S.kart ? 'Giriş kartlarını kapat' : 'Giriş kartları') + '</button>' : '') + '</div>' +
      '<div class="ogr-grid"><label>Ad soyad *<input type="text" id="y-adsoyad" maxlength="80" placeholder="Örnek: Ahmet Yılmaz"></label>' +
        '<label>Doğum tarihi<input type="date" id="y-dogum" max="' + bugunT() + '"></label>' +
        '<label>Veli telefonu<input type="tel" id="y-tel" maxlength="25" placeholder="0532 123 45 67"></label></div>' +
      '<div class="ogr-grid2"><label>Daha önce neler öğrenmiş?<input type="text" id="y-onceki" maxlength="500" placeholder="Scratch, Code.org, Tinkercad">' + cipler('y-onceki') + '</label>' +
        '<label>Katıldığı yarışmalar<input type="text" id="y-yarisma" maxlength="500" placeholder="Bilge Kunduz 2026"></label></div>' +
      '<div class="ad-duzen" style="margin-top:10px"><button class="btn primary" type="button" data-a="ogr-ekle">+ Öğrenciyi kaydet</button>' +
        '<details style="display:inline-block"><summary style="cursor:pointer;padding:6px 8px">Toplu kod ekle (Ö01, Ö02…)</summary>' +
        '<div class="ad-duzen" style="margin-top:6px"><input type="number" id="y-sayi" min="1" max="40" value="5" style="width:72px"> öğrenci ' +
        '<button class="btn" type="button" data-a="ogr-toplu">Kodları oluştur</button></div></details></div></div>';

    // Giriş kartları
    if (S.kart && aktif.length) {
      o += '<div class="ilerleme" style="margin-bottom:14px"><div class="pbas"><b>Öğrenci giriş kartları (' + h(s.ad) + ')</b><span style="flex:1"></span>' +
        '<button class="btn primary no-print" type="button" onclick="window.print()">Kartları yazdır</button></div>' +
        '<p class="note no-print" style="margin:4px 0 0">Kartları kesip öğrencilere dağıtabilirsin. Giriş adresi: portfolyo.html' +
        (s.ogretmen_id ? '' : '. Şubeyi bir öğretmen alana kadar giriş çalışmaz.') + '</p>' +
        '<div class="pin-kartlar">' + aktif.map(function (x) {
          return '<div class="pin-kart"><small>' + h(s.ad) + '</small><b>' + h(ogrAd(x)) + '</b><small>Sınıf kodu: <b>' + h(V.kod || '—') + '</b></small><br>PIN: <code>' + h(x.pin || '----') + '</code></div>';
        }).join('') + '</div></div>';
    }

    // Liste
    if (!V.ogr.length) return o + '<p class="pbos">Bu şubede henüz öğrenci yok.</p>';
    o += '<div style="overflow-x:auto"><table class="ptab"><tr><th>Öğrenci</th><th>Doğum / yaş</th><th>Veli telefonu</th><th>Ön bilgi ve yarışmalar</th><th>PIN</th><th></th></tr>' +
      V.ogr.map(function (x) {
        var y = yas(x.dogum_tarihi), acik = S.duzen === x.id, ek = [];
        if (x.onceki_bilgiler) ek.push('<b>Ön bilgi:</b> ' + h(x.onceki_bilgiler));
        if (x.yarismalar) ek.push('<b>Yarışmalar:</b> ' + h(x.yarismalar));
        var satir = '<tr' + (x.aktif === false ? ' class="pasif"' : '') + '><td><b>' + h(ogrAd(x)) + '</b> <small class="pbos">(' + h(x.etiket) + ')</small>' +
            (x.aktif === false ? ' <span class="rozet red">Çıktı</span>' : '') + '</td>' +
          '<td>' + (x.dogum_tarihi ? h(trT(x.dogum_tarihi)) + (y !== null ? ' <span class="rozet">' + y + ' yaş</span>' : '') : '—') + '</td>' +
          '<td>' + (x.veli_telefon ? '<a href="tel:' + h(x.veli_telefon.replace(/[^0-9+]/g, '')) + '">' + h(x.veli_telefon) + '</a>' : '—') + (x.veli_eposta ? '<br><small><a href="mailto:' + h(x.veli_eposta) + '">' + h(x.veli_eposta) + '</a></small>' : '') + '</td>' +
          '<td><small>' + (ek.join('<br>') || '—') + '</small></td>' +
          '<td><code>' + h(x.pin || '—') + '</code></td>' +
          '<td class="act"><button class="btn' + (acik ? ' primary' : '') + '" type="button" data-a="ogr-duzen" data-id="' + x.id + '">' + (acik ? 'Kapat' : 'Düzenle') + '</button> ' +
          (x.aktif === false ? '<button class="btn" type="button" data-a="ogr-geri" data-id="' + x.id + '">Geri al</button>'
            : '<button class="btn" type="button" data-a="ogr-cikar" data-id="' + x.id + '">Çıkar</button>') + '</td></tr>';
        if (acik) satir += '<tr class="duzen-satir"><td colspan="6"><div class="ogr-form-kutu" style="margin:4px 0">' +
          '<div class="ogr-grid"><label>Ad soyad<input type="text" id="e-ad" maxlength="80" value="' + h(x.ad_soyad || x.gorunen_ad || '') + '"></label>' +
          '<label>Kod<input type="text" id="e-kod" maxlength="8" value="' + h(x.etiket) + '"></label>' +
          '<label>4 haneli PIN<input type="text" id="e-pin" maxlength="4" inputmode="numeric" value="' + h(x.pin || '') + '"></label>' +
          '<label>Doğum tarihi<input type="date" id="e-dogum" max="' + bugunT() + '" value="' + h(x.dogum_tarihi || '') + '"></label>' +
          '<label>Veli telefonu<input type="tel" id="e-tel" maxlength="25" value="' + h(x.veli_telefon || '') + '"></label>' +
          (V.epostaVar ? '<label>Veli e-postası<input type="email" id="e-eposta" maxlength="120" value="' + h(x.veli_eposta || '') + '"></label>' : '') + '</div>' +
          '<div class="ogr-grid2"><label>Daha önce neler öğrenmiş?<input type="text" id="e-onceki" maxlength="500" value="' + h(x.onceki_bilgiler || '') + '">' + cipler('e-onceki') + '</label>' +
          '<label>Katıldığı yarışmalar<input type="text" id="e-yarisma" maxlength="500" value="' + h(x.yarismalar || '') + '"></label></div>' +
          '<div class="ad-duzen" style="margin-top:10px"><button class="btn primary" type="button" data-a="ogr-kaydet" data-id="' + x.id + '">Bilgileri kaydet</button>' +
          '<button class="btn" type="button" data-a="ogr-duzen" data-id="' + x.id + '">Vazgeç</button></div></div></td></tr>';
        return satir;
      }).join('') + '</table></div>' +
      '<p class="note">Her öğrenciye 4 haneli giriş PIN’i kendiliğinden verilir; Düzenle ile değiştirebilirsin. Ders kaydı olmayan şubede Çıkar öğrenciyi siler, ders kaydı varsa geçmiş kaybolmasın diye öğrenciyi pasife alır.</p>';
    return o;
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
    var chip = e.target.closest('button[data-chip]');
    if (chip) {
      var hd = document.getElementById(chip.getAttribute('data-hedef'));
      if (hd) {
        var parca = hd.value.trim() ? hd.value.split(',').map(function (x) { return x.trim(); }).filter(Boolean) : [];
        if (parca.indexOf(chip.getAttribute('data-chip')) < 0) parca.push(chip.getAttribute('data-chip'));
        hd.value = parca.join(', ');
      }
      return;
    }
    var b = e.target.closest('button[data-a]');
    if (!b || b.disabled) return;
    var a = b.getAttribute('data-a'), s = sube(), is = null, mesaj = 'Kaydedildi', id = b.getAttribute('data-id');
    if (a === 'sec') { subeAc(id).catch(hata); return; }
    if (a === 'sablon') { if (typeof window.daOgrenciSablonIndir === 'function') window.daOgrenciSablonIndir(s ? s.ad : 'sube'); return; }
    if (a === 'liste-iptal') { S.oniz = null; S.onizHata = ''; ciz(); return; }
    if (a === 'kartlar') { S.kart = !S.kart; ciz(); return; }
    if (a === 'ogr-duzen') { S.duzen = S.duzen === id ? null : id; ciz(); return; }
    if (a === 'liste-oku') {
      var satirlar = (S.liste || '').split(/\r?\n/).map(function (x) { return x.split('\t').map(function (c) { return c.trim(); }); })
        .filter(function (r) { return r.some(function (c) { return c; }); });
      onizle(satirlar); ciz(); return;
    }
    if (a === 'excel-disa' && s) {
      if (typeof window.daExcelIndir !== 'function') return;
      var dosyaAd = s.ad.replace(/[^a-zA-Z0-9çğıöşüÇĞİÖŞÜ _-]+/g, '').trim().replace(/\s+/g, '_') || 'sube';
      var rows = [['Kod', 'Ad Soyad', 'Doğum Tarihi', 'Yaş', 'Veli Telefon', 'Daha Önce Neler Öğrenmiş?', 'Katıldığı Yarışmalar', '4 Haneli PIN', 'Sınıf Kodu', 'Durum']];
      V.ogr.forEach(function (o) {
        var y = yas(o.dogum_tarihi);
        rows.push([o.etiket || '', ogrAd(o), o.dogum_tarihi ? trT(o.dogum_tarihi) : '', y !== null ? String(y) : '', o.veli_telefon || '',
          o.onceki_bilgiler || '', o.yarismalar || '', o.pin || '', V.kod || '', o.aktif === false ? 'Çıktı' : 'Aktif']);
      });
      window.daExcelIndir('ogrenci_listesi_' + dosyaAd + '.xlsx', [{ name: 'Ogrenciler', widths: [10, 24, 14, 8, 18, 30, 30, 12, 12, 10], rows: rows }]);
      return;
    }

    if (a === 'sube-ac') {
      var ad = deger('yeni-ad'), gun = deger('yeni-gun');
      if (ad.length < 1) { alert('Şubenin adını yaz.'); return; }
      is = sec(sb.rpc('kurum_sube_kaydet', { p_id: null, p_kurum: S.kurum, p_ad: ad, p_ders_gunu: gun ? +gun : null }))
        .then(function (yid) { S.sube = yid; });
      mesaj = 'Şube açıldı';
    } else if (a === 'sinif-ders-ekle' && s) {
      if (!confirm(s.ad + ' sınıfına yeni bir ders şubesi açılsın mı? Öğrenci listesi (' + V.ogr.filter(function (o) { return o.aktif !== false; }).length + ' öğrenci) yeni şubeye kopyalanır.')) return;
      is = sec(sb.rpc('kurum_sube_kaydet', { p_id: null, p_kurum: S.kurum, p_ad: s.ad, p_ders_gunu: null }))
        .then(function (yid) { S.sube = yid; });
      mesaj = 'Yeni ders şubesi açıldı, öğrenci listesi geldi';
    } else if (a === 'sube-kaydet' && s) {
      var ad2 = deger('d-ad'), gun2 = deger('d-gun');
      if (!ad2) { alert('Şubenin adını yaz.'); return; }
      is = sec(sb.rpc('kurum_sube_kaydet', { p_id: s.id, p_kurum: S.kurum, p_ad: ad2, p_ders_gunu: gun2 ? +gun2 : null }));
    } else if (a === 'sube-sil' && s) {
      if (!confirm('"' + s.ad + '" şubesi silinsin mi?')) return;
      is = sec(sb.rpc('kurum_sube_sil', { p_sube: s.id })).then(function () { S.sube = ''; });
      mesaj = 'Şube silindi';
    } else if (a === 'arsiv-geri') {
      if (!confirm('"' + b.getAttribute('data-ad') + '" şubesi arşivden geri alınsın mı?')) return;
      is = sec(sb.rpc('sube_geri_al', { p_sube: id })).then(function (r) {
        mesaj = r && r.ogretmen ? 'Şube geri alındı, öğretmenine döndü' : 'Şube geri alındı; eski öğretmeni bu dersi vermediği için boş duruyor';
      });
    } else if (a === 'kod-yenile' && s) {
      var yk = prompt('Yeni sınıf kodu (4–10 harf/rakam; boş bırakırsan yeni kod üretilir):', V.kod || '');
      if (yk === null) return;
      is = sec(sb.rpc('sube_sinif_kodu_guncelle', { p_sube_id: s.id, p_yeni_kod: yk.trim() || null })).then(function (k) { mesaj = 'Yeni sınıf kodu: ' + k; });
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
    } else if (a === 'ogr-ekle' && s) {
      var adS = deger('y-adsoyad'), tel = deger('y-tel');
      if (adS.length < 2 || adS.length > 80) { alert('Öğrencinin adını ve soyadını yaz (en az 2 karakter).'); return; }
      if (tel && (tel.length < 7 || tel.length > 25)) { alert('Veli telefonu 7–25 karakter olmalı.'); return; }
      is = sec(sb.from('ogrenciler').insert([{ sube_id: s.id, etiket: sonrakiKodlar(1)[0], ad_soyad: adS, gorunen_ad: adS.slice(0, 24),
        dogum_tarihi: deger('y-dogum') || null, veli_telefon: tel || null, onceki_bilgiler: deger('y-onceki') || null, yarismalar: deger('y-yarisma') || null }]).select('id'));
      mesaj = adS + ' eklendi';
    } else if (a === 'ogr-toplu' && s) {
      var n = Math.max(1, Math.min(40, parseInt(deger('y-sayi'), 10) || 1));
      is = sec(sb.from('ogrenciler').insert(sonrakiKodlar(n).map(function (k) { return { sube_id: s.id, etiket: k }; })).select('id'));
      mesaj = n + ' öğrenci kodu eklendi';
    } else if (a === 'ogr-kaydet' && s) {
      var kod = deger('e-kod').toLocaleUpperCase('tr-TR'), pin = deger('e-pin'), adE = deger('e-ad'), telE = deger('e-tel');
      if (!SB_ETIKET_RE.test(kod)) { alert('Kod en çok 8 karakter olmalı: büyük harf, rakam, nokta.'); return; }
      if (!/^[0-9]{4}$/.test(pin)) { alert('PIN tam 4 rakam olmalı (örnek: 4821).'); return; }
      if (adE && (adE.length < 2 || adE.length > 80)) { alert('Ad soyad 2–80 karakter olmalı.'); return; }
      if (telE && (telE.length < 7 || telE.length > 25)) { alert('Veli telefonu 7–25 karakter olmalı.'); return; }
      var guncel = { etiket: kod, pin: pin, ad_soyad: adE || null, gorunen_ad: adE ? adE.slice(0, 24) : null,
        dogum_tarihi: deger('e-dogum') || null, veli_telefon: telE || null, onceki_bilgiler: deger('e-onceki') || null, yarismalar: deger('e-yarisma') || null };
      if (document.getElementById('e-eposta')) {
        var epE = deger('e-eposta');
        if (epE && !/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(epE)) { alert('Veli e-postasını kontrol et (ör. ornek@eposta.com).'); return; }
        guncel.veli_eposta = epE || null;
      }
      is = sec(sb.from('ogrenciler').update(guncel)
        .eq('id', id).select('id')).then(function () { S.duzen = null; });
      mesaj = 'Öğrenci bilgileri kaydedildi';
    } else if ((a === 'ogr-cikar' || a === 'ogr-geri') && s) {
      var o = V.ogr.find(function (x) { return x.id === id; });
      if (!o) return;
      if (a === 'ogr-cikar') {
        // Ders kaydı yoksa tamamen sil; yoklama varsa geçmiş kaybolmasın diye yalnız pasife al
        if (!(s.yoklama_sayi > 0)) {
          if (!confirm(ogrAd(o) + ' şubeden silinsin mi?')) return;
          is = sec(sb.from('ogrenciler').delete().eq('id', id));
        } else is = sec(sb.from('ogrenciler').update({ aktif: false }).eq('id', id));
        mesaj = 'Öğrenci çıkarıldı';
      } else is = sec(sb.from('ogrenciler').update({ aktif: true }).eq('id', id));
    }
    if (!is) return;
    b.disabled = true;
    is.then(yenile).then(function () { kaydedildi(mesaj); }).catch(function (er) { b.disabled = false; hata(er); });
  });
}
