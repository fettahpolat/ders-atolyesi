/* Ders Atölyesi · Müfredat modülü (mufredat.html) — SQL 26
   Kurum seç → kurumdaki dersler → dersin haftalık müfredatı.
   Kurumda "kurum müfredatı" yoksa ana müfredat (data.py → oturumlar) salt okunur görünür; yetkili kişi
   "Kurum müfredatı oluştur" ile ana müfredatı kopyalar (ya da boş başlar), sonra hafta ekler, siler,
   başlığını/açıklamasını/kazanımını değiştirir, ana müfredattaki bir oturuma bağlar, sırasını değiştirir,
   açıp kapatır. Kapalı hafta plandan çıkar; takvim_durumu ve ders_bitti bu listeye göre çalışır.
   Kim: öğretmen (mufredat_duzenle) yalnız verdiği dersin, çalıştığı kurumdaki müfredatını; zümre başkanı
   (mufredat_yonet) zümresinin bütün derslerini her kurumda. Kurum yöneticisi ve koordinatör salt okur.
   İzin veritabanında (mufredati_duzenler_mu); bu sayfa yalnız ekrandır.
   RPC: mufredat_kapsam, mufredat_getir, mufredat_olustur, mufredat_aciklama, mufredat_hafta_kaydet,
   mufredat_hafta_aktif, mufredat_hafta_sil, mufredat_sirala, mufredat_sil. */

function initMufredat() {
  var kok = document.getElementById('mf'), yuk = document.getElementById('mf-yuk');
  var sb, S = { kurum: '', ders: '', K: null, M: null, form: null, mesaj: '', hata: false, mesg: 0 };
  var NE = {
    mufredat_olustur: 'Kurum müfredatını oluşturdu', mufredat_aciklama: 'Açıklamayı değiştirdi',
    mufredat_hafta_ekle: 'Hafta ekledi', mufredat_hafta_degistir: 'Haftayı değiştirdi', mufredat_hafta_ac: 'Haftayı açtı',
    mufredat_hafta_kapat: 'Haftayı kapattı', mufredat_hafta_sil: 'Haftayı sildi', mufredat_sirala: 'Sırayı değiştirdi'
  };
  function hx(s) { return daHx(s == null ? '' : s); }
  function hata(e) {
    var m = typeof hataMetni === 'function' ? hataMetni(e) : ((e && e.message) || String(e));
    if (/mufredat_|could not find the function|does not exist/i.test(m) && !/yetkin|Hafta|başlı|oturum|Sıra|kapalı|zaten/i.test(m))
      return 'Müfredat modülü veritabanı güncellemesinden (26) sonra açılır.';
    return m;
  }
  function tarih(t) {
    return t ? new Date(t).toLocaleString('tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '';
  }
  function rpc(ad, a) { return sb.rpc(ad, a || {}).then(function (r) { if (r.error) throw r.error; return r.data; }); }
  function bilgi(t) { kok.innerHTML = '<section class="pkart"><h1>Müfredat</h1><p class="note">' + hx(t) + '</p></section>'; yuk.hidden = true; kok.hidden = false; }
  if (!daAcik()) { yuk.textContent = 'Giriş sistemi bu kopyada kapalı.'; return; }

  function adresOku() {
    try { var u = new URLSearchParams(location.search); S.kurum = u.get('kurum') || ''; S.ders = u.get('ders') || ''; } catch (e) {}
  }
  function adresYaz() {
    var q = [];
    if (S.kurum) q.push('kurum=' + encodeURIComponent(S.kurum));
    if (S.ders) q.push('ders=' + encodeURIComponent(S.ders));
    try { history.pushState(null, '', 'mufredat.html' + (q.length ? '?' + q.join('&') : '')); } catch (e) {}
  }
  window.addEventListener('popstate', function () { adresOku(); S.form = null; dersYukle(); });

  daSupa().then(function (s) { sb = s; return daBen(); }).then(function (r) {
    if (!r.ben) { location.replace('giris.html?geri=mufredat.html'); return; }
    if (!r.profil || r.profil.durum !== 'aktif') { bilgi('Hesabın henüz onaylanmadı.'); return; }
    adresOku();
    return kapsamYukle().then(dersYukle);
  }).catch(function (e) { bilgi(hata(e)); });

  function kapsamYukle() {
    return rpc('mufredat_kapsam').then(function (k) {
      S.K = k || { kurumlar: [] };
      var ks = S.K.kurumlar || [];
      if (!ks.some(function (x) { return x.id === S.kurum; })) {
        // Önce dersi verilen ya da müfredatı olan ilk kurum
        var ilk = ks.find(function (x) { return (x.dersler || []).some(function (d) { return d.verilen || d.mufredat; }); }) || ks[0];
        S.kurum = ilk ? ilk.id : '';
      }
      var kr = kurum();
      if (kr && !(kr.dersler || []).some(function (d) { return d.id === S.ders; })) {
        var d0 = sirali(kr.dersler)[0]; S.ders = d0 ? d0.id : '';
      }
    });
  }
  function kurum() { return ((S.K && S.K.kurumlar) || []).find(function (x) { return x.id === S.kurum; }) || null; }
  function sirali(l) {
    return (l || []).slice().sort(function (a, b) {
      var pa = (a.verilen || a.mufredat) ? 0 : 1, pb = (b.verilen || b.mufredat) ? 0 : 1;
      return pa - pb;
    });
  }
  function dersYukle() {
    if (!S.kurum || !S.ders) { S.M = null; ciz(); return Promise.resolve(); }
    return rpc('mufredat_getir', { p_kurum: S.kurum, p_ders: S.ders }).then(function (m) { S.M = m; ciz(); })
      .catch(function (e) { S.M = null; mesaj(hata(e), true); ciz(); });
  }
  function yenile(t) {
    if (t) mesaj(t);
    return kapsamYukle().then(dersYukle).catch(function (e) { mesaj(hata(e), true); ciz(); });
  }
  function mesaj(t, h) { S.mesaj = t || ''; S.hata = !!h; S.mesg++; var n = S.mesg; if (t && !h) setTimeout(function () { if (S.mesg === n) { S.mesaj = ''; var e = kok.querySelector('.mf-mesaj'); if (e) e.hidden = true; } }, 5000); }

  /* ------------------------------------------------------------ çizim */
  function ciz() {
    var ks = (S.K && S.K.kurumlar) || [];
    var h = '<section class="pkart mf-ust"><div class="pbas"><div><h1>Müfredat</h1>' +
      '<p class="note">Kurumdaki her dersin haftalık müfredatı. Hafta ekleyebilir, silebilir, değiştirebilir, sırasını değiştirebilir ve kapatabilirsin; kapalı haftalar ders planından çıkar.</p></div>' +
      '<span style="flex:1"></span>' + kurumSecici(ks) + '</div>' +
      (S.K && S.K.modul === false ? '<p class="mf-uyari">Müfredat modülü şu an kapalı. Liste görünür ama değiştirilemez; ders planı ana müfredatla hesaplanır.</p>' : '') +
      '</section>';
    h += '<p class="hmsg mf-mesaj' + (S.hata ? ' hata' : '') + '"' + (S.mesaj ? '' : ' hidden') + ' role="status">' + hx(S.mesaj) + '</p>';
    if (!ks.length) {
      h += '<section class="pkart"><p class="pbos">Müfredatını görebileceğin bir kurum yok. Bir kuruma öğretmen olarak eklenince ve dersin onaylanınca burada görünür.</p></section>';
    } else {
      h += '<div class="mf-duzen"><aside class="mf-dersler" aria-label="Dersler">' + dersListesi() + '</aside><div class="mf-icerik">' + icerik() + '</div></div>';
    }
    kok.innerHTML = h; yuk.hidden = true; kok.hidden = false;
    var f = kok.querySelector('#mf-f-baslik'); if (f && S.form && S.form.odak) { f.focus(); S.form.odak = false; }
  }
  function kurumSecici(ks) {
    if (!ks.length) return '';
    if (ks.length === 1) return '<span class="rozet">' + hx(ks[0].ad) + '</span>';
    return '<label class="msj-sube"><span>Kurum</span><select id="mf-kurum">' + ks.map(function (k) {
      return '<option value="' + k.id + '"' + (k.id === S.kurum ? ' selected' : '') + '>' + hx(k.ad) + '</option>'; }).join('') + '</select></label>';
  }
  function dersListesi() {
    var kr = kurum(); if (!kr) return '';
    var l = sirali(kr.dersler);
    if (!l.length) return '<p class="pbos">Bu kurumda görebildiğin ders yok.</p>';
    var verilen = l.filter(function (d) { return d.verilen || d.mufredat; }), diger = l.filter(function (d) { return !(d.verilen || d.mufredat); });
    function kart(d) {
      var m = d.mufredat;
      return '<button type="button" class="mf-ders' + (d.id === S.ders ? ' on' : '') + '" data-ders="' + d.id + '" style="--ac:' + hx(d.renk || '#0b4f8c') + '">' +
        '<b>' + hx(d.ad) + '</b><small>' + hx([d.sinif, d.sube ? d.sube + ' şube' : ''].filter(Boolean).join(' · ')) + '</small>' +
        '<span class="mf-durum' + (m ? ' ozel' : '') + '">' + (m ? 'Kurum müfredatı · ' + m.aktif + '/' + m.hafta + ' hafta açık' : 'Ana müfredat · ' + d.katalog + ' oturum') + '</span>' +
        (d.duzenler ? '' : '<span class="mf-salt">Salt okunur</span>') + '</button>';
    }
    return (verilen.length ? '<h2>Bu kurumdaki dersler</h2>' + verilen.map(kart).join('') : '') +
      (diger.length ? '<h2>' + (verilen.length ? 'Diğer dersler' : 'Dersler') + '</h2>' + diger.map(kart).join('') : '');
  }

  function icerik() {
    var M = S.M;
    if (!M) return '<section class="pkart"><p class="pbos">Soldan bir ders seç.</p></section>';
    var d = M.ders || {}, k = M.kurum || {}, H = M.haftalar || [], muf = M.mufredat, duz = !!M.duzenler;
    var acik = H.filter(function (x) { return x.aktif; }).length, ek = H.filter(function (x) { return !x.oturum_id; }).length;
    var h = '<section class="pkart mf-bas" style="--ac:' + hx(d.renk || '#0b4f8c') + '"><div class="mf-bas-ust"><div>' +
      '<span class="mf-ust-y">' + hx([d.sinif, k.ad].filter(Boolean).join(' · ')) + '</span>' +
      '<h2>' + hx(d.ad) + '</h2>' +
      '<p class="note">' + (muf ? 'Bu kurumun kendi müfredatı. Son değişiklik: ' + hx(tarih(muf.guncelleme)) + (muf.guncelleyen ? ', ' + hx(muf.guncelleyen) : '') + '.'
        : 'Bu kurumda ana müfredat kullanılıyor (her kurumda aynı). ' + (duz ? 'Değiştirmek için önce kurum müfredatı oluştur.' : '')) + '</p></div>' +
      '<div class="mf-dug">' + (duz ? (muf
        ? '<button type="button" class="btn primary" data-mf="ekle">Hafta ekle</button> <button type="button" class="btn mf-tehlike" data-mf="sil-muf">Ana müfredata döndür</button>'
        : '<button type="button" class="btn primary" data-mf="olustur">Kurum müfredatı oluştur</button> <button type="button" class="btn" data-mf="olustur-bos">Boş müfredat başlat</button>') : '') +
      ' <a class="btn" href="' + hx(d.kod) + '.html">Ders sayfası</a></div></div>' +
      '<div class="mf-sayilar"><span><b>' + H.length + '</b> hafta</span><span><b>' + acik + '</b> açık</span><span><b>' + (H.length - acik) + '</b> kapalı</span>' +
      (ek ? '<span><b>' + ek + '</b> ek hafta</span>' : '') + '<span><b>' + (M.subeler || []).length + '</b> şube bu listeyle ilerler</span></div>' +
      (muf ? aciklamaHtml(muf, duz) : '') + '</section>';
    if (S.form) h += formHtml();
    h += '<section class="pkart"><h2>Haftalar</h2>' + (H.length ? tablo(H, duz && !!muf) : '<p class="pbos">Henüz hafta yok. "Hafta ekle" ile başla.</p>') + '</section>';
    if ((M.subeler || []).length) {
      h += '<section class="pkart"><h2>Bu müfredatla ilerleyen şubeler</h2><div class="tablo-kap"><table class="tablo"><thead><tr><th>Şube</th><th>Öğretmen</th><th>Şu anki oturum</th><th></th></tr></thead><tbody>' +
        M.subeler.map(function (s) {
          return '<tr><td><b>' + hx(s.ad) + '</b></td><td>' + hx(s.ogretmen || '—') + '</td><td>' + (s.guncel_no ? 'Oturum ' + s.guncel_no : '—') + '</td>' +
            '<td><a class="tk-link" href="dersplan.html?sube=' + s.id + '">Ders planı</a></td></tr>';
        }).join('') + '</tbody></table></div></section>';
    }
    if ((M.kayit || []).length) {
      h += '<section class="pkart"><details><summary><b>Değişiklik geçmişi</b> <small class="note">(son ' + M.kayit.length + ')</small></summary><ul class="mf-kayit">' +
        M.kayit.map(function (x) {
          var a = x.ayrinti || {};
          return '<li><time>' + hx(tarih(x.zaman)) + '</time> <b>' + hx(x.kim) + '</b> ' + hx(NE[x.ne] || x.ne) + (a.baslik ? ': ' + hx(a.baslik) : '') + '</li>';
        }).join('') + '</ul></details></section>';
    }
    return h;
  }
  function aciklamaHtml(muf, duz) {
    if (!duz) return muf.aciklama ? '<p class="mf-aciklama">' + hx(muf.aciklama) + '</p>' : '';
    return '<form class="mf-aciklama-f" data-mf-form="aciklama"><label for="mf-aciklama">Müfredat notu <small class="note">(bu kurumda neden farklı, kimin için)</small></label>' +
      '<div><textarea id="mf-aciklama" rows="2" maxlength="1000" placeholder="Örnek: Bilgi evinde haftada bir ders olduğu için 3D tasarım haftaları birleştirildi.">' + hx(muf.aciklama) + '</textarea>' +
      '<button type="submit" class="btn">Kaydet</button></div></form>';
  }
  function tablo(H, duz) {
    var no = 0;
    return '<div class="tablo-kap"><table class="tablo mf-tablo"><thead><tr><th class="mf-c-no">Hafta</th><th>Konu</th><th class="mf-c-arac">Araç</th><th class="mf-c-d">Durum</th>' +
      (duz ? '<th class="mf-c-is">İşlem</th>' : '') + '</tr></thead><tbody>' +
      H.map(function (x, i) {
        if (x.aktif) no++;
        var bag = x.oturum_id
          ? '<small class="mf-bag">Ana müfredat: Oturum ' + hx(x.oturum_no) + (x.oturum_baslik && x.oturum_baslik !== x.baslik ? ' · ' + hx(x.oturum_baslik) : '') + '</small>'
          : '<small class="mf-bag ek">Ek hafta (ana müfredatta yok)</small>';
        var ayr = (x.aciklama ? '<p>' + hx(x.aciklama) + '</p>' : '') + (x.kazanim ? '<p><b>Kazanım:</b> ' + hx(x.kazanim) + '</p>' : '');
        return '<tr class="' + (x.aktif ? '' : 'mf-kapali') + (S.form && S.form.id === x.id ? ' mf-secili' : '') + '">' +
          '<td class="mf-c-no">' + (x.aktif ? '<b>' + no + '</b>' : '<span class="note">—</span>') + '</td>' +
          '<td><div class="mf-konu">' + hx(x.baslik) + '</div>' + bag + (ayr ? '<div class="mf-ayr">' + ayr + '</div>' : '') + '</td>' +
          '<td class="mf-c-arac">' + hx(x.arac || '') + '</td>' +
          '<td class="mf-c-d">' + (duz
            ? '<label class="mf-anahtar"><input type="checkbox" data-mf-aktif="' + x.id + '"' + (x.aktif ? ' checked' : '') + '><span>' + (x.aktif ? 'Açık' : 'Kapalı') + '</span></label>'
            : '<span class="rozet' + (x.aktif ? ' ok' : '') + '">' + (x.aktif ? 'Açık' : 'Kapalı') + '</span>') + '</td>' +
          (duz ? '<td class="mf-c-is"><div class="mf-is">' +
            '<button type="button" class="mf-ikon" data-mf="yukari" data-id="' + x.id + '" title="Yukarı taşı" aria-label="Yukarı taşı"' + (i === 0 ? ' disabled' : '') + '>&#8593;</button>' +
            '<button type="button" class="mf-ikon" data-mf="asagi" data-id="' + x.id + '" title="Aşağı taşı" aria-label="Aşağı taşı"' + (i === H.length - 1 ? ' disabled' : '') + '>&#8595;</button>' +
            '<button type="button" class="btn mf-kucuk" data-mf="duzenle" data-id="' + x.id + '">Düzenle</button>' +
            '<button type="button" class="btn mf-kucuk" data-mf="araya" data-sira="' + (i + 2) + '" title="Bu haftanın altına yeni hafta ekle">Altına ekle</button>' +
            '<button type="button" class="btn mf-kucuk mf-tehlike" data-mf="sil" data-id="' + x.id + '">Sil</button></div></td>' : '') +
          '</tr>';
      }).join('') + '</tbody></table></div>';
  }
  function formHtml() {
    var f = S.form, K = (S.M && S.M.katalog) || [], H = (S.M && S.M.haftalar) || [];
    var n = H.length + (f.id ? 0 : 1);
    return '<section class="pkart mf-form-kart"><h2>' + (f.id ? 'Haftayı düzenle' : 'Yeni hafta') + '</h2>' +
      '<form class="mf-form" data-mf-form="hafta">' +
      '<label class="mf-gen">Başlık <input type="text" id="mf-f-baslik" maxlength="160" required value="' + hx(f.baslik) + '" placeholder="Örnek: Proje sunum haftası"></label>' +
      '<label>Ana müfredattaki oturum <select id="mf-f-oturum"><option value="">Bağlı değil (ek hafta)</option>' +
        K.map(function (o) { return '<option value="' + o.id + '"' + (o.id === f.oturum_id ? ' selected' : '') + '>Oturum ' + o.no + ' · ' + hx(o.baslik) + '</option>'; }).join('') +
      '</select><small class="note">Bağlı haftada oturum sayfası, tahta sunumu, yoklama ve kazanım o oturumdan gelir.</small></label>' +
      '<label>Sırası <input type="number" id="mf-f-sira" min="1" max="' + n + '" value="' + (f.sira || n) + '"></label>' +
      '<label class="mf-gen">Açıklama <textarea id="mf-f-aciklama" rows="2" maxlength="2000" placeholder="Bu hafta ne yapılacak (öğretmenin göreceği kısa not)">' + hx(f.aciklama) + '</textarea></label>' +
      '<label class="mf-gen">Kazanım <textarea id="mf-f-kazanim" rows="2" maxlength="2000" placeholder="Öğrenci bu hafta ne öğrenecek">' + hx(f.kazanim) + '</textarea></label>' +
      '<label>Araç <input type="text" id="mf-f-arac" maxlength="120" value="' + hx(f.arac) + '" placeholder="Örnek: Tinkercad"></label>' +
      '<label class="mf-onay"><input type="checkbox" id="mf-f-aktif"' + (f.aktif !== false ? ' checked' : '') + '> Hafta açık (plana girer)</label>' +
      '<div class="mf-gen mf-form-dug"><button type="submit" class="btn primary">' + (f.id ? 'Değişikliği kaydet' : 'Haftayı ekle') + '</button> <button type="button" class="btn" data-mf="vazgec">Vazgeç</button></div>' +
      '</form></section>';
  }

  /* ------------------------------------------------------------ olaylar */
  function hafta(id) { return ((S.M && S.M.haftalar) || []).find(function (x) { return x.id === id; }); }
  function mid() { return S.M && S.M.mufredat && S.M.mufredat.id; }
  function is(p, basari) {
    kok.querySelectorAll('button').forEach(function (b) { b.disabled = true; });
    return p.then(function () { return yenile(basari); }).catch(function (e) { mesaj(hata(e), true); ciz(); });
  }
  function tasi(id, yon) {
    var H = S.M.haftalar.map(function (x) { return x.id; }), i = H.indexOf(id), j = i + yon;
    if (i < 0 || j < 0 || j >= H.length) return;
    H[i] = H[j]; H[j] = id;
    is(rpc('mufredat_sirala', { p_mufredat: mid(), p_sira: H }), '');
  }

  kok.addEventListener('change', function (e) {
    var t = e.target;
    if (t.id === 'mf-kurum') { S.kurum = t.value; S.ders = ''; S.form = null; var kr = kurum(); var d0 = kr && sirali(kr.dersler)[0]; S.ders = d0 ? d0.id : ''; adresYaz(); dersYukle(); return; }
    if (t.dataset.mfAktif) {
      var x = hafta(t.dataset.mfAktif);
      is(rpc('mufredat_hafta_aktif', { p_id: t.dataset.mfAktif, p_aktif: t.checked }),
        (t.checked ? 'Açıldı: ' : 'Kapatıldı, plandan çıktı: ') + (x ? x.baslik : ''));
    }
    if (t.id === 'mf-f-oturum' && t.value) {
      var b = kok.querySelector('#mf-f-baslik'), o = ((S.M && S.M.katalog) || []).find(function (k) { return k.id === t.value; });
      if (b && o && !b.value.trim()) b.value = o.baslik;
      var a = kok.querySelector('#mf-f-arac'); if (a && o && !a.value.trim()) a.value = o.arac || '';
    }
  });

  kok.addEventListener('click', function (e) {
    var dk = e.target.closest('[data-ders]');
    if (dk) { S.ders = dk.dataset.ders; S.form = null; adresYaz(); dersYukle(); return; }
    var b = e.target.closest('[data-mf]'); if (!b) return;
    var ne = b.dataset.mf, M = S.M, d = (M && M.ders) || {}, k = (M && M.kurum) || {};
    if (ne === 'olustur' || ne === 'olustur-bos') {
      var bos = ne === 'olustur-bos';
      if (!confirm(k.ad + ' için "' + d.ad + '" dersinin kurum müfredatı ' + (bos ? 'boş olarak' : 'ana müfredatın ' + (M.katalog || []).length + ' oturumu kopyalanarak') +
        ' oluşturulsun mu?\n\nBu kurumdaki şubeler bundan sonra bu listeye göre ilerler. Diğer kurumlar etkilenmez.')) return;
      is(rpc('mufredat_olustur', { p_kurum: S.kurum, p_ders: S.ders, p_bos: bos }), 'Kurum müfredatı oluşturuldu.');
    } else if (ne === 'sil-muf') {
      if (!confirm(k.ad + ' kurumundaki "' + d.ad + '" müfredatı silinsin ve ana müfredata dönülsün mü?\n\nEklenen ' +
        (M.haftalar || []).length + ' haftanın listesi silinir. Yoklama ve kazanım kayıtları silinmez.')) return;
      is(rpc('mufredat_sil', { p_mufredat: mid() }), 'Ana müfredata dönüldü.');
    } else if (ne === 'ekle' || ne === 'araya') {
      S.form = { id: null, baslik: '', oturum_id: '', aciklama: '', kazanim: '', arac: '', aktif: true, sira: ne === 'araya' ? +b.dataset.sira : null, odak: true };
      ciz(); kok.querySelector('.mf-form-kart').scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (ne === 'duzenle') {
      var x = hafta(b.dataset.id); if (!x) return;
      S.form = { id: x.id, baslik: x.baslik, oturum_id: x.oturum_id || '', aciklama: x.aciklama, kazanim: x.kazanim, arac: x.arac, aktif: x.aktif, sira: x.sira, odak: true };
      ciz(); kok.querySelector('.mf-form-kart').scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (ne === 'vazgec') {
      S.form = null; ciz();
    } else if (ne === 'sil') {
      var y = hafta(b.dataset.id); if (!y) return;
      if (!confirm('"' + y.baslik + '" haftası müfredattan silinsin mi?' + (y.oturum_id ? '\n\nAna müfredattaki oturum ve sayfası silinmez; yalnız bu kurumun listesinden çıkar.' : ''))) return;
      if (S.form && S.form.id === y.id) S.form = null;
      is(rpc('mufredat_hafta_sil', { p_id: y.id }), 'Hafta silindi: ' + y.baslik);
    } else if (ne === 'yukari' || ne === 'asagi') {
      tasi(b.dataset.id, ne === 'yukari' ? -1 : 1);
    }
  });

  kok.addEventListener('submit', function (e) {
    var f = e.target.closest('[data-mf-form]'); if (!f) return;
    e.preventDefault();
    if (f.dataset.mfForm === 'aciklama') {
      is(rpc('mufredat_aciklama', { p_mufredat: mid(), p_aciklama: kok.querySelector('#mf-aciklama').value }), 'Müfredat notu kaydedildi.');
      return;
    }
    function v(id) { var el = kok.querySelector('#' + id); return el ? el.value : ''; }
    var baslik = v('mf-f-baslik').trim(), sira = parseInt(v('mf-f-sira'), 10);
    if (!baslik) { mesaj('Haftanın başlığını yaz.', true); ciz(); return; }
    var id = S.form.id;
    var p = {
      p_mufredat: mid(), p_id: id, p_baslik: baslik, p_aciklama: v('mf-f-aciklama').trim(), p_kazanim: v('mf-f-kazanim').trim(),
      p_arac: v('mf-f-arac').trim(), p_oturum: v('mf-f-oturum') || null, p_aktif: kok.querySelector('#mf-f-aktif').checked,
      p_sira: isNaN(sira) ? null : sira
    };
    S.form = null;
    is(rpc('mufredat_hafta_kaydet', p), (id ? 'Hafta güncellendi: ' : 'Hafta eklendi: ') + baslik);
  });
}
