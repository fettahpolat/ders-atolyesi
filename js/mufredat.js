/* Ders Atölyesi · Müfredat modülü (mufredat.html) — SQL 26 + 30
   Kurum seç → kurumdaki dersler → dersin haftalık müfredatı.
   Üç liste var:
   - Ana müfredat (data.py → oturumlar): her kurumda aynı, değişmez.
   - Kurum müfredatı (26): kurumun ortak listesi; zümre başkanı (mufredat_yonet) ve dersi veren öğretmen düzenler.
   - Benim müfredatım (30): öğretmenin kendi listesi. Kurum müfredatı (yoksa ana müfredat) kopyalanır; öğretmen
     konu ekler, siler, değiştirir, sıralar, açıp kapatır. Yalnız sahibi değiştirir; kurum ve diğer öğretmenler
     etkilenmez. Şubenin planı: öğretmenin kendi müfredatı > kurum müfredatı > ana müfredat.
   Her konuya (30): kaynak (YouTube, video, resim, site, uygulama; bağlantı ya da yüklenen dosya), konu sınavı için
   öğretmen sorusu (yalnız kendi şubelerinin öğrencilerine), şubede "işledim" tiki.
   İzin veritabanında; bu sayfa yalnız ekrandır.
   RPC: mufredat_kapsam, mufredat_getir(p_gorunum), mufredat_olustur(p_kendim), mufredat_aciklama, mufredat_hafta_kaydet,
   mufredat_hafta_aktif, mufredat_hafta_sil, mufredat_sirala, mufredat_sil, mufredat_kaynak_kaydet, mufredat_kaynak_sil,
   ogt_sorularim, ogt_soru_kaydet, ogt_soru_sil, konu_islendi_isaretle. Depolama: "mufredat" kovası (<kişi>/<uuid>.<uzantı>). */

function initMufredat() {
  var kok = document.getElementById('mf'), yuk = document.getElementById('mf-yuk');
  var sb, BEN = null;
  var S = { kurum: '', ders: '', gor: '', K: null, M: null, form: null, mesaj: '', hata: false, mesg: 0, v30: true,
    acik: {}, sube: '', sorular: {}, kform: null, sform: null, url: {} };
  var NE = {
    mufredat_olustur: 'Müfredatı oluşturdu', mufredat_aciklama: 'Açıklamayı değiştirdi',
    mufredat_hafta_ekle: 'Hafta ekledi', mufredat_hafta_degistir: 'Haftayı değiştirdi', mufredat_hafta_ac: 'Haftayı açtı',
    mufredat_hafta_kapat: 'Haftayı kapattı', mufredat_hafta_sil: 'Haftayı sildi', mufredat_sirala: 'Sırayı değiştirdi'
  };
  var TUR = { youtube: 'YouTube', video: 'Video', resim: 'Resim', site: 'Site', uygulama: 'Uygulama' };
  var TIK = { youtube: '▶', video: '🎬', resim: '🖼', site: '🔗', uygulama: '🧩' };
  function hx(s) { return daHx(s == null ? '' : s); }
  function hata(e) {
    var m = typeof hataMetni === 'function' ? hataMetni(e) : ((e && e.message) || String(e));
    if (/mufredat_|ogt_soru|konu_islendi|could not find the function|does not exist/i.test(m) && !/yetkin|Hafta|başlı|oturum|Sıra|kapalı|zaten|sahibi|kaynak|soru|şık|Bağlantı|YouTube|Dosya/i.test(m))
      return 'Bu özellik veritabanı güncellemesinden sonra açılır.';
    return m;
  }
  function tarih(t) {
    return t ? new Date(t).toLocaleString('tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '';
  }
  function rpc(ad, a) { return sb.rpc(ad, a || {}).then(function (r) { if (r.error) throw r.error; return r.data; }); }
  function bilgi(t) { kok.innerHTML = '<section class="pkart"><h1>Müfredat</h1><p class="note">' + hx(t) + '</p></section>'; yuk.hidden = true; kok.hidden = false; }
  function uuid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) { var r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16); });
  }
  if (!daAcik()) { yuk.textContent = 'Giriş sistemi bu kopyada kapalı.'; return; }

  function adresOku() {
    try { var u = new URLSearchParams(location.search); S.kurum = u.get('kurum') || ''; S.ders = u.get('ders') || ''; S.gor = u.get('gorunum') || ''; } catch (e) {}
  }
  function adresYaz() {
    var q = [];
    if (S.kurum) q.push('kurum=' + encodeURIComponent(S.kurum));
    if (S.ders) q.push('ders=' + encodeURIComponent(S.ders));
    if (S.gor) q.push('gorunum=' + encodeURIComponent(S.gor));
    try { history.pushState(null, '', 'mufredat.html' + (q.length ? '?' + q.join('&') : '')); } catch (e) {}
  }
  window.addEventListener('popstate', function () { adresOku(); sifirla(); dersYukle(); });
  function sifirla() { S.form = null; S.acik = {}; S.kform = null; S.sform = null; S.sorular = {}; }

  daSupa().then(function (s) { sb = s; return daBen(); }).then(function (r) {
    if (!r.ben) { location.replace('giris.html?geri=mufredat.html'); return; }
    if (!r.profil || r.profil.durum !== 'aktif') { bilgi('Hesabın henüz onaylanmadı.'); return; }
    BEN = r.ben;
    adresOku();
    return kapsamYukle().then(dersYukle);
  }).catch(function (e) { bilgi(hata(e)); });

  function kapsamYukle() {
    return rpc('mufredat_kapsam').then(function (k) {
      S.K = k || { kurumlar: [] };
      var ks = S.K.kurumlar || [];
      if (!ks.some(function (x) { return x.id === S.kurum; })) {
        var ilk = ks.find(function (x) { return (x.dersler || []).some(function (d) { return d.verilen || d.mufredat || d.benim; }); }) || ks[0];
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
      var pa = (a.verilen || a.mufredat || a.benim) ? 0 : 1, pb = (b.verilen || b.mufredat || b.benim) ? 0 : 1;
      return pa - pb;
    });
  }
  function dersYukle() {
    if (!S.kurum || !S.ders) { S.M = null; ciz(); return Promise.resolve(); }
    var p = { p_kurum: S.kurum, p_ders: S.ders };
    if (S.v30) p.p_gorunum = S.gor || null;
    return rpc('mufredat_getir', p).catch(function (e) {
      // 30 canlıda değilse eski imza (yalnız kurum müfredatı) ile çalış
      if (S.v30 && /could not find the function|p_gorunum/i.test((e && e.message) || '')) { S.v30 = false; return rpc('mufredat_getir', { p_kurum: S.kurum, p_ders: S.ders }); }
      throw e;
    }).then(function (m) {
      S.M = m;
      if (S.v30 && m && m.gorunum === undefined) S.v30 = false;
      var benimSube = subelerim();
      if (!benimSube.some(function (s) { return s.id === S.sube; })) S.sube = benimSube.length ? benimSube[0].id : '';
      ciz();
    }).catch(function (e) { S.M = null; mesaj(hata(e), true); ciz(); });
  }
  function yenile(t) {
    if (t) mesaj(t);
    return kapsamYukle().then(dersYukle).catch(function (e) { mesaj(hata(e), true); ciz(); });
  }
  function mesaj(t, h) { S.mesaj = t || ''; S.hata = !!h; S.mesg++; var n = S.mesg; if (t && !h) setTimeout(function () { if (S.mesg === n) { S.mesaj = ''; var e = kok.querySelector('.mf-mesaj'); if (e) e.hidden = true; } }, 5000); }
  function subelerim() { return ((S.M && S.M.subeler) || []).filter(function (s) { return s.benim; }); }
  function isaretli(x) {
    return ((S.M && S.M.isaretler) || []).some(function (i) {
      return i.sube === S.sube && (x.oturum_id ? i.oturum === x.oturum_id : i.anahtar === x.anahtar);
    });
  }
  function kaynaklari(x) {
    return ((S.M && S.M.kaynaklar) || []).filter(function (k) { return x.oturum_id ? k.oturum === x.oturum_id : (k.anahtar && k.anahtar === x.anahtar); });
  }
  function soruSay(x) { var s = x.oturum_id && S.M && S.M.sorular && S.M.sorular[x.oturum_id]; return s ? (s.benim || 0) : 0; }
  function satirAnahtar(x) { return x.id || x.oturum_id; }

  /* ------------------------------------------------------------ çizim */
  function ciz() {
    var ks = (S.K && S.K.kurumlar) || [];
    var h = '<section class="pkart mf-ust"><div class="pbas"><div><h1>Müfredat</h1>' +
      '<p class="note">Kurumdaki her dersin haftalık müfredatı. Kendi müfredatını açıp konu ekleyebilir, silebilir, açıp kapatabilir; her konuya video, resim, bağlantı ve sınav sorusu ekleyebilir, işlediğin konuları tikleyebilirsin.</p></div>' +
      '<span style="flex:1"></span>' + kurumSecici(ks) + '</div>' +
      (S.K && S.K.modul === false ? '<p class="mf-uyari">Müfredat modülü şu an kapalı. Liste görünür ama değiştirilemez; ders planı ana müfredatla hesaplanır.</p>' : '') +
      (!S.v30 ? '<p class="mf-uyari">Kendi müfredatın, konu kaynakları, öğretmen soruları ve işledim tiki veritabanı güncellemesinden (30) sonra açılır.</p>' : '') +
      '</section>';
    // Yeni üç seviyeli müfredat taslağına kapı (robotik-yeni*.html, 6.43)
    if (daOgretmenMi()) h += '<section class="pkart mf-yeni"><h2>Yeni müfredat <span class="rozet">Taslak</span></h2>' +
      '<p class="note">Birbirinin devamı olan üç robotik seviyesi. Öğrenciler görmez.</p><div class="mf-yeni-s">' +
      [['s1', '#2563eb', '1. Seviye', 'Robotik ve Kodlamaya Giriş'], ['s2', '#0f766e', '2. Seviye', 'Robotik Kodlama'], ['s3', '#b45309', '3. Seviye', 'Robotik Mühendisliği']].map(function (s) {
        return '<a class="mf-ders" style="--ac:' + s[1] + '" href="robotik-yeni-' + s[0] + '.html"><b>' + s[2] + '</b><small>' + s[3] + ' · 32 hafta</small></a>';
      }).join('') + '</div><p><a class="btn" href="robotik-yeni.html">Üç yılın haritasını aç</a></p></section>';
    h += '<p class="hmsg mf-mesaj' + (S.hata ? ' hata' : '') + '"' + (S.mesaj ? '' : ' hidden') + ' role="status">' + hx(S.mesaj) + '</p>';
    if (!ks.length) {
      h += '<section class="pkart"><p class="pbos">Müfredatını görebileceğin bir kurum yok. Bir kuruma öğretmen olarak eklenince ve dersin onaylanınca burada görünür.</p></section>';
    } else {
      h += '<div class="mf-duzen"><aside class="mf-dersler" aria-label="Dersler">' + dersListesi() + '</aside><div class="mf-icerik">' + icerik() + '</div></div>';
    }
    kok.innerHTML = h; yuk.hidden = true; kok.hidden = false;
    var f = kok.querySelector('#mf-f-baslik'); if (f && S.form && S.form.odak) { f.focus(); S.form.odak = false; }
    dosyaUrlleri();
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
    var verilen = l.filter(function (d) { return d.verilen || d.mufredat || d.benim; }), diger = l.filter(function (d) { return !(d.verilen || d.mufredat || d.benim); });
    function kart(d) {
      var m = d.mufredat, b = d.benim;
      return '<button type="button" class="mf-ders' + (d.id === S.ders ? ' on' : '') + '" data-ders="' + d.id + '" style="--ac:' + hx(d.renk || '#0b4f8c') + '">' +
        '<b>' + hx(d.ad) + '</b><small>' + hx([d.sinif, d.sube ? d.sube + ' şube' : ''].filter(Boolean).join(' · ')) + '</small>' +
        '<span class="mf-durum' + (m ? ' ozel' : '') + '">' + (m ? 'Kurum müfredatı · ' + m.aktif + '/' + m.hafta + ' hafta açık' : 'Ana müfredat · ' + d.katalog + ' oturum') + '</span>' +
        (b ? '<span class="mf-durum benim">Benim müfredatım · ' + b.aktif + '/' + b.hafta + ' hafta</span>' : '') +
        (d.duzenler || d.kendim || b ? '' : '<span class="mf-salt">Salt okunur</span>') + '</button>';
    }
    return (verilen.length ? '<h2>Bu kurumdaki dersler</h2>' + verilen.map(kart).join('') : '') +
      (diger.length ? '<h2>' + (verilen.length ? 'Diğer dersler' : 'Dersler') + '</h2>' + diger.map(kart).join('') : '');
  }

  function gorunumSekme(M) {
    if (!S.v30) return '';
    var g = M.gorunum, om = M.ogretmen_mufredatlari || [];
    var kendisi = M.kendim || M.benim;
    if (!kendisi && !om.length) return '';
    return '<div class="mf-gor" role="tablist">' +
      '<button type="button" role="tab" class="' + (g === 'kurum' ? 'on' : '') + '" data-mf-gor="kurum">' + (M.kurum_mufredat ? 'Kurum müfredatı' : 'Kurum (ana müfredat)') + '</button>' +
      (kendisi ? '<button type="button" role="tab" class="' + (g === 'benim' ? 'on' : '') + '" data-mf-gor="benim">Benim müfredatım' + (M.benim ? ' · ' + M.benim.aktif + '/' + M.benim.hafta : '') + '</button>' : '') +
      (om.length ? '<label class="mf-gor-ogt"><span>Öğretmen müfredatları</span><select id="mf-ogt-sec"><option value="">Seç (' + om.length + ')</option>' +
        om.map(function (x) { return '<option value="' + x.id + '"' + (g === 'ogretmen' && M.mufredat && M.mufredat.id === x.id ? ' selected' : '') + '>' + hx(x.sahip) + ' · ' + x.aktif + '/' + x.hafta + ' hafta</option>'; }).join('') +
        '</select></label>' : '') + '</div>';
  }

  function icerik() {
    var M = S.M;
    if (!M) return '<section class="pkart"><p class="pbos">Soldan bir ders seç.</p></section>';
    var d = M.ders || {}, k = M.kurum || {}, H = M.haftalar || [], muf = M.mufredat, duz = !!M.duzenler, g = M.gorunum || 'kurum';
    var acik = H.filter(function (x) { return x.aktif; }).length, ek = H.filter(function (x) { return !x.oturum_id; }).length;
    var not, dug = '';
    if (g === 'benim') {
      not = muf ? 'Senin kendi müfredatın. Yalnız sen değiştirirsin; şubelerin bu listeyle ilerler. Kurum müfredatı ve diğer öğretmenler etkilenmez. Son değişiklik: ' + hx(tarih(muf.guncelleme)) + '.'
        : 'Henüz kendi müfredatın yok. Aşağıda ' + (M.kurum_mufredat ? 'kurum müfredatı' : 'ana müfredat') + ' görünüyor. "Kendi müfredatımı oluştur" dersen bu liste sana kopyalanır; sonra konu ekler, siler, açıp kapatırsın.';
      dug = muf ? (duz ? '<button type="button" class="btn primary" data-mf="ekle">Konu ekle</button> <button type="button" class="btn mf-tehlike" data-mf="sil-muf">Kurum müfredatına dön</button>' : '')
        : (M.kendim ? '<button type="button" class="btn primary" data-mf="kendim">Kendi müfredatımı oluştur</button> <button type="button" class="btn" data-mf="kendim-bos">Boş başlat</button>' : '');
    } else if (g === 'ogretmen') {
      not = hx(muf && muf.sahip) + ' öğretmeninin kendi müfredatı. Salt okunur; yalnız sahibi değiştirir. Son değişiklik: ' + hx(tarih(muf && muf.guncelleme)) + '.';
    } else {
      not = muf ? 'Bu kurumun ortak müfredatı. Son değişiklik: ' + hx(tarih(muf.guncelleme)) + (muf.guncelleyen ? ', ' + hx(muf.guncelleyen) : '') + '.'
        : 'Bu kurumda ana müfredat kullanılıyor (her kurumda aynı). ' + (duz ? 'Değiştirmek için kurum müfredatı oluştur' + (M.kendim ? ' ya da yalnız kendin için "Benim müfredatım"ı aç.' : '.') : (M.kendim ? 'Kendi listen için "Benim müfredatım" sekmesini aç.' : ''));
      dug = duz ? (muf
        ? '<button type="button" class="btn primary" data-mf="ekle">Hafta ekle</button> <button type="button" class="btn mf-tehlike" data-mf="sil-muf">Ana müfredata döndür</button>'
        : '<button type="button" class="btn primary" data-mf="olustur">Kurum müfredatı oluştur</button> <button type="button" class="btn" data-mf="olustur-bos">Boş müfredat başlat</button>') : '';
    }
    var sub = subelerim();
    var h = '<section class="pkart mf-bas" style="--ac:' + hx(d.renk || '#0b4f8c') + '"><div class="mf-bas-ust"><div>' +
      '<span class="mf-ust-y">' + hx([d.sinif, k.ad].filter(Boolean).join(' · ')) + '</span>' +
      '<h2>' + hx(d.ad) + '</h2><p class="note">' + not + '</p></div>' +
      '<div class="mf-dug">' + dug + ' <a class="btn" href="' + hx(d.kod) + '.html">Ders sayfası</a></div></div>' +
      gorunumSekme(M) +
      '<div class="mf-sayilar"><span><b>' + H.length + '</b> hafta</span><span><b>' + acik + '</b> açık</span><span><b>' + (H.length - acik) + '</b> kapalı</span>' +
      (ek ? '<span><b>' + ek + '</b> ek konu</span>' : '') +
      (S.v30 && S.sube ? '<span><b>' + H.filter(isaretli).length + '</b> işlendi (' + hx((sub.find(function (s) { return s.id === S.sube; }) || {}).ad) + ')</span>' : '') +
      (g === 'kurum' ? '<span><b>' + (M.subeler || []).filter(function (s) { return !s.kendi_mufredati; }).length + '</b> şube bu listeyle ilerler</span>' : '') + '</div>' +
      (muf && g !== 'ogretmen' ? aciklamaHtml(muf, duz) : (muf && muf.aciklama ? '<p class="mf-aciklama">' + hx(muf.aciklama) + '</p>' : '')) + '</section>';
    if (S.form) h += formHtml();
    var isleBas = S.v30 && sub.length ? '<label class="mf-isle-sube"><span>İşledim tiki</span>' + (sub.length === 1 ? '<b>' + hx(sub[0].ad) + '</b>'
      : '<select id="mf-sube">' + sub.map(function (s) { return '<option value="' + s.id + '"' + (s.id === S.sube ? ' selected' : '') + '>' + hx(s.ad) + '</option>'; }).join('') + '</select>') + '</label>' : '';
    h += '<section class="pkart"><div class="mf-h-bas"><h2>Haftalar</h2>' + isleBas + '</div>' +
      (H.length ? tablo(H, duz && !!muf) : '<p class="pbos">Henüz hafta yok. "' + (g === 'benim' ? 'Konu ekle' : 'Hafta ekle') + '" ile başla.</p>') + '</section>';
    if ((M.subeler || []).length) {
      h += '<section class="pkart"><h2>Bu dersin şubeleri</h2><div class="tablo-kap"><table class="tablo"><thead><tr><th>Şube</th><th>Öğretmen</th><th>Liste</th><th>Şu anki oturum</th>' + (S.v30 ? '<th>İşlendi</th>' : '') + '<th></th></tr></thead><tbody>' +
        M.subeler.map(function (s) {
          return '<tr><td><b>' + hx(s.ad) + '</b></td><td>' + hx(s.ogretmen || '—') + '</td><td>' + (s.kendi_mufredati ? 'Öğretmenin kendi müfredatı' : (M.kurum_mufredat ? 'Kurum müfredatı' : 'Ana müfredat')) + '</td>' +
            '<td>' + (s.guncel_no ? 'Oturum ' + s.guncel_no : '—') + '</td>' + (S.v30 ? '<td>' + (s.islendi || 0) + ' konu</td>' : '') +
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
    return '<form class="mf-aciklama-f" data-mf-form="aciklama"><label for="mf-aciklama">Müfredat notu <small class="note">(neden farklı, kimin için)</small></label>' +
      '<div><textarea id="mf-aciklama" rows="2" maxlength="1000" placeholder="Örnek: Bilgi evinde haftada bir ders olduğu için 3D tasarım haftaları birleştirildi.">' + hx(muf.aciklama) + '</textarea>' +
      '<button type="submit" class="btn">Kaydet</button></div></form>';
  }
  function tablo(H, duz) {
    var no = 0, tik = S.v30 && !!S.sube, ekstra = S.v30;
    var kol = 4 + (tik ? 1 : 0) + (duz ? 1 : 0);
    return '<div class="tablo-kap"><table class="tablo mf-tablo"><thead><tr><th class="mf-c-no">Hafta</th>' + (tik ? '<th class="mf-c-tik">İşledim</th>' : '') +
      '<th>Konu</th><th class="mf-c-arac">Araç</th><th class="mf-c-d">Durum</th>' +
      (duz ? '<th class="mf-c-is">İşlem</th>' : '') + '</tr></thead><tbody>' +
      H.map(function (x, i) {
        if (x.aktif) no++;
        var sa = satirAnahtar(x), ac = S.acik[sa];
        var bag = x.oturum_id
          ? '<small class="mf-bag">Ana müfredat: Oturum ' + hx(x.oturum_no) + (x.oturum_baslik && x.oturum_baslik !== x.baslik ? ' · ' + hx(x.oturum_baslik) : '') + '</small>'
          : '<small class="mf-bag ek">Ek konu (ana müfredatta yok)</small>';
        var ayr = (x.aciklama ? '<p>' + hx(x.aciklama) + '</p>' : '') + (x.kazanim ? '<p><b>Kazanım:</b> ' + hx(x.kazanim) + '</p>' : '');
        var nk = kaynaklari(x).length, ns = soruSay(x);
        var cips = ekstra ? '<div class="mf-cips"><button type="button" class="mf-cip' + (ac === 'k' ? ' on' : '') + '" data-mf-ac="k" data-sa="' + hx(sa) + '">Kaynaklar' + (nk ? ' <b>' + nk + '</b>' : '') + '</button>' +
          (x.oturum_id ? '<button type="button" class="mf-cip' + (ac === 's' ? ' on' : '') + '" data-mf-ac="s" data-sa="' + hx(sa) + '">Sorularım' + (ns ? ' <b>' + ns + '</b>' : '') + '</button>' : '') + '</div>' : '';
        var satir = '<tr class="' + (x.aktif ? '' : 'mf-kapali') + (S.form && S.form.id && S.form.id === x.id ? ' mf-secili' : '') + (isaretli(x) && tik ? ' mf-islendi' : '') + '">' +
          '<td class="mf-c-no">' + (x.aktif ? '<b>' + no + '</b>' : '<span class="note">—</span>') + '</td>' +
          (tik ? '<td class="mf-c-tik"><label class="mf-tik" title="Bu şubede işledim"><input type="checkbox" data-mf-isle="' + hx(sa) + '"' + (isaretli(x) ? ' checked' : '') + ' aria-label="İşledim"></label></td>' : '') +
          '<td><div class="mf-konu">' + hx(x.baslik) + '</div>' + bag + (ayr ? '<div class="mf-ayr">' + ayr + '</div>' : '') + cips + '</td>' +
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
        if (ac === 'k') satir += '<tr class="mf-acilir"><td colspan="' + kol + '">' + kaynakPanel(x) + '</td></tr>';
        else if (ac === 's') satir += '<tr class="mf-acilir"><td colspan="' + kol + '">' + soruPanel(x) + '</td></tr>';
        return satir;
      }).join('') + '</tbody></table></div>';
  }

  /* ---------- konu kaynakları */
  function ytId(u) { var m = String(u || '').match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([A-Za-z0-9_-]{6,})/); return m ? m[1] : ''; }
  function kaynakPanel(x) {
    var l = kaynaklari(x), ekler = !!(S.M && S.M.icerik_ekler), sa = satirAnahtar(x);
    var h = '<div class="mf-kp"><div class="mf-kp-bas"><b>' + hx(x.baslik) + ' · kaynaklar</b><small class="note">Video, resim, site ve uygulama bağlantıları. "Herkes görsün" işaretli olanları bu dersi veren bütün öğretmenler görür.</small></div>';
    h += l.length ? '<ul class="mf-kaynak">' + l.map(function (k) {
      var yol = k.dosya_yolu, adres = k.url || (yol && S.url[yol]) || '';
      var onz = '';
      if (k.tur === 'resim' && adres) onz = '<a href="' + hx(adres) + '" target="_blank" rel="noopener"><img class="mf-onz" src="' + hx(adres) + '" alt="" loading="lazy"></a>';
      else if (k.tur === 'video' && yol && adres) onz = '<video class="mf-onz" src="' + hx(adres) + '" controls preload="metadata"></video>';
      return '<li><span class="mf-k-tur" title="' + hx(TUR[k.tur] || k.tur) + '">' + (TIK[k.tur] || '•') + '</span><div class="mf-k-g">' +
        (adres ? '<a href="' + hx(adres) + '" target="_blank" rel="noopener"><b>' + hx(k.baslik) + '</b></a>' : '<b>' + hx(k.baslik) + '</b> <small class="note">(dosya açılıyor…)</small>') +
        '<small class="note">' + hx(TUR[k.tur] || k.tur) + (k.url ? ' · ' + hx(k.url.replace(/^https?:\/\//, '').slice(0, 60)) : (k.boyut ? ' · ' + (Math.round(k.boyut / 1024 / 102.4) / 10) + ' MB' : '')) +
        ' · ' + (k.benim ? (k.herkes ? 'herkes görür' : 'yalnız sen') : 'ekleyen: ' + hx(k.ekleyen)) + '</small>' + onz + '</div>' +
        (k.benim ? '<div class="mf-k-is"><label class="mf-onay"><input type="checkbox" data-mf-kherkes="' + k.id + '"' + (k.herkes ? ' checked' : '') + '> Herkes görsün</label>' +
          '<button type="button" class="btn mf-kucuk mf-tehlike" data-mf="ksil" data-id="' + k.id + '">Sil</button></div>' : '') + '</li>';
    }).join('') + '</ul>' : '<p class="pbos">Bu konuya henüz kaynak eklenmedi.</p>';
    if (ekler) {
      var f = (S.kform && S.kform.sa === sa) ? S.kform : { sa: sa, tur: 'youtube' };
      var dosyali = f.tur === 'resim' || f.tur === 'video';
      h += '<form class="mf-kform" data-mf-form="kaynak" data-sa="' + hx(sa) + '">' +
        '<label>Tür <select name="tur" data-mf-ktur="1">' + Object.keys(TUR).map(function (t) { return '<option value="' + t + '"' + (t === f.tur ? ' selected' : '') + '>' + TUR[t] + '</option>'; }).join('') + '</select></label>' +
        '<label>Adı <input type="text" name="baslik" maxlength="160" required placeholder="Örnek: Konu anlatım videosu"></label>' +
        '<label class="mf-k-url">Bağlantı <input type="url" name="url" maxlength="1000" placeholder="' + (f.tur === 'youtube' ? 'https://www.youtube.com/watch?v=…' : 'https://…') + '"' + (dosyali ? '' : ' required') + '></label>' +
        (dosyali ? '<label>ya da dosya <input type="file" name="dosya" accept="' + (f.tur === 'resim' ? 'image/jpeg,image/png,image/webp,image/gif' : 'video/mp4,video/webm') + '"><small class="note">' +
          (f.tur === 'resim' ? 'En çok 5 MB' : 'En çok 50 MB; büyük videolar için YouTube bağlantısı daha iyi') + '</small></label>' : '') +
        '<label class="mf-onay"><input type="checkbox" name="herkes"> Bu dersi veren bütün öğretmenler görsün</label>' +
        '<div class="mf-form-dug"><button type="submit" class="btn primary">Kaynak ekle</button></div></form>';
    }
    return h + '</div>';
  }
  function dosyaUrlleri() {
    if (!S.M || !sb || !sb.storage) return;
    var acikSa = Object.keys(S.acik).filter(function (k) { return S.acik[k] === 'k'; });
    if (!acikSa.length) return;
    var H = S.M.haftalar || [], gerek = [];
    acikSa.forEach(function (sa) {
      var x = H.find(function (y) { return satirAnahtar(y) === sa; }); if (!x) return;
      kaynaklari(x).forEach(function (k) { if (k.dosya_yolu && !S.url[k.dosya_yolu] && gerek.indexOf(k.dosya_yolu) < 0) gerek.push(k.dosya_yolu); });
    });
    if (!gerek.length) return;
    Promise.all(gerek.map(function (yol) {
      return sb.storage.from('mufredat').createSignedUrl(yol, 3600).then(function (r) { if (!r.error && r.data) S.url[yol] = r.data.signedUrl || r.data.signedURL; });
    })).then(function () { if (gerek.some(function (y) { return S.url[y]; })) ciz(); }).catch(function () {});
  }

  /* ---------- öğretmen soruları */
  function soruPanel(x) {
    var d = S.sorular[x.oturum_id];
    var h = '<div class="mf-kp"><div class="mf-kp-bas"><b>' + hx(x.baslik) + ' · sorularım</b><small class="note">Eklediğin sorular yalnız senin şubelerindeki öğrencilerin konu sınavına girer. Sınav her denemede en çok 10 soru çeker.</small></div>';
    if (!d) return h + '<p class="note">Yükleniyor…</p></div>';
    if (d.hata) return h + '<p class="hmsg hata">' + hx(d.hata) + '</p></div>';
    h += '<p class="note">Bankada bu konunun <b>' + (d.banka || 0) + '</b> hazır sorusu var' + (x.oturum_kod ? ' · <a href="sinav.html?k=' + encodeURIComponent(x.oturum_kod) + '" target="_blank" rel="noopener">Sınavı önizle</a>' : '') + '.</p>';
    var L = d.sorular || [];
    h += L.length ? '<ol class="mf-sorular">' + L.map(function (q) {
      return '<li><div><b>' + hx(q.soru) + '</b><ul>' + (q.siklar || []).map(function (s, i) { return '<li class="' + (i === q.dogru ? 'dogru' : '') + '">' + hx(s) + (i === q.dogru ? ' ✓' : '') + '</li>'; }).join('') + '</ul>' +
        (q.aciklama ? '<small class="note">' + hx(q.aciklama) + '</small>' : '') + '</div><div class="mf-k-is"><button type="button" class="btn mf-kucuk" data-mf="sduzenle" data-id="' + q.id + '" data-otr="' + x.oturum_id + '">Düzenle</button>' +
        '<button type="button" class="btn mf-kucuk mf-tehlike" data-mf="ssil" data-id="' + q.id + '" data-otr="' + x.oturum_id + '">Sil</button></div></li>';
    }).join('') + '</ol>' : '<p class="pbos">Bu konuya henüz soru eklemedin.</p>';
    var f = (S.sform && S.sform.otr === x.oturum_id) ? S.sform : { otr: x.oturum_id, id: null, soru: '', siklar: ['', '', '', ''], dogru: 0, aciklama: '' };
    var sk = f.siklar.slice(); while (sk.length < 4) sk.push('');
    h += '<form class="mf-sform" data-mf-form="soru" data-otr="' + x.oturum_id + '"><h3>' + (f.id ? 'Soruyu düzenle' : 'Yeni soru') + '</h3>' +
      '<label class="mf-gen">Soru <textarea name="soru" rows="2" maxlength="300" required placeholder="Örnek: Tasarımın ilk adımı nedir?">' + hx(f.soru) + '</textarea></label>' +
      '<div class="mf-siklar">' + sk.map(function (s, i) {
        return '<label class="mf-sik"><input type="radio" name="dogru" value="' + i + '"' + (i === f.dogru ? ' checked' : '') + ' title="Doğru şık"><span>' + 'ABCD'[i] + '</span><input type="text" name="sik' + i + '" maxlength="120" value="' + hx(s) + '" placeholder="' + (i < 2 ? 'Şık (gerekli)' : 'Şık (isteğe bağlı)') + '"' + (i < 2 ? ' required' : '') + '></label>';
      }).join('') + '</div><small class="note">Doğru şıkkın solundaki yuvarlağı işaretle.</small>' +
      '<label class="mf-gen">Açıklama <input type="text" name="aciklama" maxlength="400" value="' + hx(f.aciklama) + '" placeholder="Cevaptan sonra öğrenciye gösterilir (isteğe bağlı)"></label>' +
      '<div class="mf-form-dug"><button type="submit" class="btn primary">' + (f.id ? 'Değişikliği kaydet' : 'Soruyu ekle') + '</button>' + (f.id ? ' <button type="button" class="btn" data-mf="svazgec">Vazgeç</button>' : '') + '</div></form>';
    return h + '</div>';
  }
  function sorulariYukle(otr) {
    return rpc('ogt_sorularim', { p_oturum: otr }).then(function (d) { S.sorular[otr] = d || { sorular: [] }; })
      .catch(function (e) { S.sorular[otr] = { hata: hata(e) }; }).then(ciz);
  }

  function formHtml() {
    var f = S.form, K = (S.M && S.M.katalog) || [], H = (S.M && S.M.haftalar) || [];
    var n = H.length + (f.id ? 0 : 1);
    return '<section class="pkart mf-form-kart"><h2>' + (f.id ? 'Haftayı düzenle' : 'Yeni hafta') + '</h2>' +
      '<form class="mf-form" data-mf-form="hafta">' +
      '<label class="mf-gen">Başlık <input type="text" id="mf-f-baslik" maxlength="160" required value="' + hx(f.baslik) + '" placeholder="Örnek: Proje sunum haftası"></label>' +
      '<label>Ana müfredattaki oturum <select id="mf-f-oturum"><option value="">Bağlı değil (ek konu)</option>' +
        K.map(function (o) { return '<option value="' + o.id + '"' + (o.id === f.oturum_id ? ' selected' : '') + '>Oturum ' + o.no + ' · ' + hx(o.baslik) + '</option>'; }).join('') +
      '</select><small class="note">Bağlı haftada oturum sayfası, tahta sunumu, yoklama, kazanım ve konu sınavı o oturumdan gelir.</small></label>' +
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
  function haftaSa(sa) { return ((S.M && S.M.haftalar) || []).find(function (x) { return satirAnahtar(x) === sa; }); }
  function mid() { return S.M && S.M.mufredat && S.M.mufredat.id; }
  function kilit() { kok.querySelectorAll('button').forEach(function (b) { b.disabled = true; }); }
  function is(p, basari) {
    kilit();
    return p.then(function () { return yenile(basari); }).catch(function (e) { mesaj(hata(e), true); ciz(); });
  }
  function tasi(id, yon) {
    var H = S.M.haftalar.map(function (x) { return x.id; }), i = H.indexOf(id), j = i + yon;
    if (i < 0 || j < 0 || j >= H.length) return;
    H[i] = H[j]; H[j] = id;
    is(rpc('mufredat_sirala', { p_mufredat: mid(), p_sira: H }), '');
  }
  function gorunumAc(g) { S.gor = g; sifirla(); adresYaz(); dersYukle(); }

  kok.addEventListener('change', function (e) {
    var t = e.target;
    if (t.id === 'mf-kurum') { S.kurum = t.value; S.ders = ''; S.gor = ''; sifirla(); var kr = kurum(); var d0 = kr && sirali(kr.dersler)[0]; S.ders = d0 ? d0.id : ''; adresYaz(); dersYukle(); return; }
    if (t.id === 'mf-ogt-sec') { if (t.value) gorunumAc(t.value); return; }
    if (t.id === 'mf-sube') { S.sube = t.value; ciz(); return; }
    if (t.dataset.mfAktif) {
      var x = hafta(t.dataset.mfAktif);
      is(rpc('mufredat_hafta_aktif', { p_id: t.dataset.mfAktif, p_aktif: t.checked }),
        (t.checked ? 'Açıldı: ' : 'Kapatıldı, plandan çıktı: ') + (x ? x.baslik : ''));
      return;
    }
    if (t.dataset.mfIsle) {
      var y = haftaSa(t.dataset.mfIsle); if (!y || !S.sube) return;
      var on = t.checked; t.disabled = true;
      rpc('konu_islendi_isaretle', { p_sube: S.sube, p_oturum: y.oturum_id || null, p_anahtar: y.oturum_id ? null : y.anahtar, p_islendi: on }).then(function () {
        var L = S.M.isaretler || (S.M.isaretler = []);
        if (on) L.push({ sube: S.sube, oturum: y.oturum_id || null, anahtar: y.oturum_id ? null : y.anahtar, zaman: new Date().toISOString() });
        else S.M.isaretler = L.filter(function (i) { return !(i.sube === S.sube && (y.oturum_id ? i.oturum === y.oturum_id : i.anahtar === y.anahtar)); });
        (S.M.subeler || []).forEach(function (s) { if (s.id === S.sube) s.islendi = Math.max(0, (s.islendi || 0) + (on ? 1 : -1)); });
        mesaj((on ? 'İşlendi: ' : 'Tik kaldırıldı: ') + y.baslik); ciz();
      }).catch(function (er) { mesaj(hata(er), true); ciz(); });
      return;
    }
    if (t.dataset.mfKherkes) {
      var k = ((S.M && S.M.kaynaklar) || []).find(function (z) { return z.id === t.dataset.mfKherkes; }); if (!k) return;
      rpc('mufredat_kaynak_kaydet', { p_id: k.id, p_ders: S.ders, p_oturum: k.oturum, p_anahtar: k.anahtar, p_tur: k.tur, p_baslik: k.baslik,
        p_url: k.url, p_dosya_yolu: null, p_dosya_tur: null, p_boyut: null, p_herkes: t.checked })
        .then(function () { k.herkes = t.checked; mesaj(t.checked ? 'Bu dersi veren öğretmenler görecek.' : 'Artık yalnız sen görüyorsun.'); ciz(); })
        .catch(function (er) { mesaj(hata(er), true); ciz(); });
      return;
    }
    if (t.dataset.mfKtur) {
      var fr = t.closest('form'); S.kform = { sa: fr.dataset.sa, tur: t.value };
      var bas = fr.querySelector('[name=baslik]').value; ciz();
      var yeni = kok.querySelector('form[data-mf-form="kaynak"][data-sa="' + fr.dataset.sa + '"]'); if (yeni) yeni.querySelector('[name=baslik]').value = bas;
      return;
    }
    if (t.id === 'mf-f-oturum' && t.value) {
      var b = kok.querySelector('#mf-f-baslik'), o = ((S.M && S.M.katalog) || []).find(function (q) { return q.id === t.value; });
      if (b && o && !b.value.trim()) b.value = o.baslik;
      var a = kok.querySelector('#mf-f-arac'); if (a && o && !a.value.trim()) a.value = o.arac || '';
    }
  });

  kok.addEventListener('click', function (e) {
    var dk = e.target.closest('[data-ders]');
    if (dk) { S.ders = dk.dataset.ders; S.gor = ''; sifirla(); adresYaz(); dersYukle(); return; }
    var gb = e.target.closest('[data-mf-gor]');
    if (gb) { gorunumAc(gb.dataset.mfGor); return; }
    var ab = e.target.closest('[data-mf-ac]');
    if (ab) {
      var sa = ab.dataset.sa, tur = ab.dataset.mfAc;
      S.acik[sa] = S.acik[sa] === tur ? null : tur;
      if (S.acik[sa] === 's') { var x0 = haftaSa(sa); if (x0 && x0.oturum_id && !S.sorular[x0.oturum_id]) { ciz(); sorulariYukle(x0.oturum_id); return; } }
      ciz(); return;
    }
    var b = e.target.closest('[data-mf]'); if (!b) return;
    var ne = b.dataset.mf, M = S.M, d = (M && M.ders) || {}, k = (M && M.kurum) || {};
    if (ne === 'olustur' || ne === 'olustur-bos') {
      var bos = ne === 'olustur-bos';
      if (!confirm(k.ad + ' için "' + d.ad + '" dersinin kurum müfredatı ' + (bos ? 'boş olarak' : 'ana müfredatın ' + (M.katalog || []).length + ' oturumu kopyalanarak') +
        ' oluşturulsun mu?\n\nBu kurumdaki şubeler (kendi müfredatı olmayan öğretmenlerin şubeleri) bundan sonra bu listeye göre ilerler. Diğer kurumlar etkilenmez.')) return;
      var pa = { p_kurum: S.kurum, p_ders: S.ders, p_bos: bos }; if (S.v30) pa.p_kendim = false;
      is(rpc('mufredat_olustur', pa), 'Kurum müfredatı oluşturuldu.');
    } else if (ne === 'kendim' || ne === 'kendim-bos') {
      var bos2 = ne === 'kendim-bos';
      if (!confirm('"' + d.ad + '" dersi için kendi müfredatın ' + (bos2 ? 'boş olarak' : (M.kurum_mufredat ? 'kurum müfredatı' : 'ana müfredat') + ' kopyalanarak') +
        ' oluşturulsun mu?\n\n' + k.ad + ' kurumundaki şubelerin bundan sonra senin listene göre ilerler. Kurum müfredatı ve diğer öğretmenler etkilenmez.')) return;
      S.gor = 'benim'; adresYaz();
      is(rpc('mufredat_olustur', { p_kurum: S.kurum, p_ders: S.ders, p_bos: bos2, p_kendim: true }), 'Kendi müfredatın oluşturuldu. Artık konu ekleyip çıkarabilirsin.');
    } else if (ne === 'sil-muf') {
      var kendi = M.gorunum === 'benim';
      if (!confirm(kendi ? 'Kendi müfredatın silinsin ve kurum müfredatına dönülsün mü?\n\nEklediğin ' + (M.haftalar || []).length + ' haftanın listesi silinir. Kaynakların, soruların, işledim tiklerin, yoklama ve kazanım kayıtları silinmez.'
        : k.ad + ' kurumundaki "' + d.ad + '" müfredatı silinsin ve ana müfredata dönülsün mü?\n\nEklenen ' + (M.haftalar || []).length + ' haftanın listesi silinir. Yoklama ve kazanım kayıtları silinmez.')) return;
      is(rpc('mufredat_sil', { p_mufredat: mid() }), kendi ? 'Kurum müfredatına dönüldü.' : 'Ana müfredata dönüldü.');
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
      if (!confirm('"' + y.baslik + '" haftası müfredattan silinsin mi?' + (y.oturum_id ? '\n\nAna müfredattaki oturum ve sayfası silinmez; yalnız bu listeden çıkar.' : ''))) return;
      if (S.form && S.form.id === y.id) S.form = null;
      is(rpc('mufredat_hafta_sil', { p_id: y.id }), 'Hafta silindi: ' + y.baslik);
    } else if (ne === 'yukari' || ne === 'asagi') {
      tasi(b.dataset.id, ne === 'yukari' ? -1 : 1);
    } else if (ne === 'ksil') {
      var kk = ((S.M && S.M.kaynaklar) || []).find(function (z) { return z.id === b.dataset.id; }); if (!kk) return;
      if (!confirm('"' + kk.baslik + '" kaynağı silinsin mi?')) return;
      kilit();
      rpc('mufredat_kaynak_sil', { p_id: kk.id }).then(function (r) {
        if (r && r.dosya_sil && r.dosya_yolu) return sb.storage.from('mufredat').remove([r.dosya_yolu]).catch(function () {});
      }).then(function () { return yenile('Kaynak silindi: ' + kk.baslik); }).catch(function (er) { mesaj(hata(er), true); ciz(); });
    } else if (ne === 'sduzenle') {
      var L = (S.sorular[b.dataset.otr] || {}).sorular || [], q = L.find(function (z) { return z.id === b.dataset.id; }); if (!q) return;
      S.sform = { otr: b.dataset.otr, id: q.id, soru: q.soru, siklar: (q.siklar || []).slice(), dogru: q.dogru, aciklama: q.aciklama || '' };
      ciz(); var fs = kok.querySelector('form[data-mf-form="soru"]'); if (fs) fs.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } else if (ne === 'svazgec') {
      S.sform = null; ciz();
    } else if (ne === 'ssil') {
      if (!confirm('Bu soru silinsin mi?\n\nÖğrenciler cevaplamışsa raporlar bozulmasın diye yalnız sınavdan çıkarılır.')) return;
      var otr = b.dataset.otr; kilit();
      rpc('ogt_soru_sil', { p_id: b.dataset.id }).then(function () {
        mesaj('Soru silindi.'); var s = S.M.sorular && S.M.sorular[otr]; if (s) s.benim = Math.max(0, (s.benim || 0) - 1);
        return sorulariYukle(otr);
      }).catch(function (er) { mesaj(hata(er), true); ciz(); });
    }
  });

  kok.addEventListener('submit', function (e) {
    var f = e.target.closest('[data-mf-form]'); if (!f) return;
    e.preventDefault();
    var tur = f.dataset.mfForm;
    if (tur === 'aciklama') {
      is(rpc('mufredat_aciklama', { p_mufredat: mid(), p_aciklama: kok.querySelector('#mf-aciklama').value }), 'Müfredat notu kaydedildi.');
      return;
    }
    if (tur === 'kaynak') { kaynakGonder(f); return; }
    if (tur === 'soru') { soruGonder(f); return; }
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

  function kaynakGonder(f) {
    var x = haftaSa(f.dataset.sa); if (!x) return;
    var tur = f.querySelector('[name=tur]').value, baslik = f.querySelector('[name=baslik]').value.trim();
    var url = ((f.querySelector('[name=url]') || {}).value || '').trim(), inp = f.querySelector('[name=dosya]'), dosya = inp && inp.files && inp.files[0];
    var herkes = f.querySelector('[name=herkes]').checked;
    if (!baslik) { mesaj('Kaynağa bir ad yaz.', true); ciz(); return; }
    if (!url && !dosya) { mesaj('Bağlantı yaz ya da dosya seç.', true); ciz(); return; }
    if (url && !/^https?:\/\/\S+$/i.test(url)) { mesaj('Bağlantı http:// ya da https:// ile başlamalı.', true); ciz(); return; }
    if (tur === 'youtube' && !/^https?:\/\/([a-z0-9-]+\.)?(youtube\.com|youtu\.be|youtube-nocookie\.com)\//i.test(url)) { mesaj('YouTube bağlantısı youtube.com ya da youtu.be adresi olmalı.', true); ciz(); return; }
    var yol = null, dosyaTur = null, boyut = null, hazir = Promise.resolve();
    if (dosya && !url) {
      var resim = /^image\/(jpeg|png|webp|gif)$/.test(dosya.type), video = /^video\/(mp4|webm)$/.test(dosya.type);
      if (tur === 'resim' && !resim) { mesaj('Resim JPG, PNG, WEBP ya da GIF olmalı.', true); ciz(); return; }
      if (tur === 'video' && !video) { mesaj('Video MP4 ya da WEBM olmalı.', true); ciz(); return; }
      if (resim && dosya.size > 5 * 1024 * 1024) { mesaj('Resim en çok 5 MB olabilir.', true); ciz(); return; }
      if (video && dosya.size > 50 * 1024 * 1024) { mesaj('Video en çok 50 MB olabilir. Büyük videoyu YouTube\'a yükleyip bağlantısını ekleyebilirsin.', true); ciz(); return; }
      var uz = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif', 'video/mp4': 'mp4', 'video/webm': 'webm' }[dosya.type];
      yol = BEN.id + '/' + uuid() + '.' + uz; dosyaTur = dosya.type; boyut = dosya.size;
      mesaj('Dosya yükleniyor…'); ciz(); kilit();
      hazir = sb.storage.from('mufredat').upload(yol, dosya, { contentType: dosya.type, upsert: false }).then(function (r) { if (r.error) throw r.error; });
    } else kilit();
    hazir.then(function () {
      return rpc('mufredat_kaynak_kaydet', { p_id: null, p_ders: S.ders, p_oturum: x.oturum_id || null, p_anahtar: x.oturum_id ? null : x.anahtar,
        p_tur: tur, p_baslik: baslik, p_url: url || null, p_dosya_yolu: url ? null : yol, p_dosya_tur: dosyaTur, p_boyut: boyut, p_herkes: herkes })
        .catch(function (er) { if (yol) sb.storage.from('mufredat').remove([yol]).catch(function () {}); throw er; });
    }).then(function () { S.kform = null; return yenile('Kaynak eklendi: ' + baslik); })
      .catch(function (er) { mesaj(hata(er), true); ciz(); });
  }
  function soruGonder(f) {
    var otr = f.dataset.otr, soru = f.querySelector('[name=soru]').value.trim();
    var siklar = [0, 1, 2, 3].map(function (i) { return f.querySelector('[name=sik' + i + ']').value.trim(); });
    var dr = f.querySelector('[name=dogru]:checked'), dogru = dr ? +dr.value : -1;
    // boş şıkları at, doğru şıkkın yerini koru
    var dolu = [], yeniDogru = -1;
    siklar.forEach(function (s, i) { if (s) { if (i === dogru) yeniDogru = dolu.length; dolu.push(s); } });
    if (soru.length < 3) { mesaj('Soruyu yaz.', true); ciz(); return; }
    if (dolu.length < 2) { mesaj('En az 2 şık yaz.', true); ciz(); return; }
    if (yeniDogru < 0) { mesaj('Doğru şıkkı işaretle (dolu bir şık olmalı).', true); ciz(); return; }
    var id = S.sform && S.sform.otr === otr ? S.sform.id : null;
    kilit();
    rpc('ogt_soru_kaydet', { p_id: id, p_oturum: otr, p_soru: soru, p_siklar: dolu, p_dogru: yeniDogru, p_aciklama: f.querySelector('[name=aciklama]').value.trim() })
      .then(function () {
        S.sform = null;
        if (!id) { var s = S.M.sorular || (S.M.sorular = {}); s[otr] = s[otr] || { banka: 0, benim: 0 }; s[otr].benim = (s[otr].benim || 0) + 1; }
        mesaj(id ? 'Soru güncellendi.' : 'Soru eklendi. Şubelerindeki öğrencilerin konu sınavına girer.');
        return sorulariYukle(otr);
      }).catch(function (er) { mesaj(hata(er), true); ciz(); });
  }
}
