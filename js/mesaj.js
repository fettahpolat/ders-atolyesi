/* Ders Atölyesi · Öğrenci mesajları (mesajlar.html)
   Öğretmen için yalnız mesajlaşma ekranı: şube seç → öğrenci seç → yazış.
   Yoklama, kazanım vb. burada yoktur (onlar Sınıflarım'da).
   Veri yalnız SQL 14 RPC'leriyle gelir: ogt_mesaj_ozet, ogt_mesajlar, ogt_mesaj_gonder, ogt_mesaj_dosya.
   Canlı bağlantı (Realtime) yok; sayfa açıkken 10 saniyede bir yenilenir. */

function initMesajlar() {
  var kok = document.getElementById('ms'), yuk = document.getElementById('ms-yuk');
  if (!daAcik()) { yuk.textContent = 'Öğretmen girişi henüz kurulmadı.'; return; }
  var URLP = (function () { try { return new URLSearchParams(location.search); } catch (e) { return { get: function () { return null; } }; } })();
  var sb, P, Z = false, V = { subeler: [], kurumlar: [], dersler: [], ozet: [], cv: {}, zb: null };
  var S = { denetim: URLP.get('denetim') === '1', zbSube: URLP.get('zsube') || '', sube: URLP.get('sube') || '', ogr: URLP.get('ogr') || '', ara: '', liste: [], dosya: null, b64: '', gonder: false, hata: '', yukleniyor: false };
  var TURLER = ['pdf', 'png', 'jpg', 'jpeg', 'gif', 'webp', 'sb3', 'sb2', 'stl', 'txt', 'docx', 'pptx', 'xlsx'];

  function sec(q) { return q.then(function (r) { if (r.error) throw r.error; return r.data || []; }); }
  function hx2(s) { return daHx(s == null ? '' : s); }
  function hataYaz(e) { return typeof hataMetni === 'function' ? hataMetni(e) : ((e && e.message) || String(e)); }

  daSupa().then(function (s) { sb = s; return daBen(); }).then(function (r) {
    if (!r.ben) { location.replace('giris.html?geri=' + encodeURIComponent('mesajlar.html' + location.search)); return; }
    if (!r.profil) { yuk.textContent = 'Profilin bulunamadı.'; return; }
    P = daOnizProfil(r.profil) || daRolProfil(r.profil);
    if (P._oniz) { bilgiGoster('Rol önizlemesinde mesajlar gösterilmez; mesajlar gerçek hesabındır.'); return; }
    /* 29: öğrencilerin birbirine yazdığı mesajları yalnız zümre başkanı (zumre_gor) ya da tam yetkili görür */
    Z = daHerhangi(P, ['zumre_gor', 'yetki_yonet']);
    if (!daHerhangi(P, ['sinif_yonet', 'yoklama_al', 'kazanim_gir']) && !Z) { bilgiGoster('Bu sayfa ders veren öğretmenler ve zümre başkanı içindir.'); return; }
    return yukle();
  }).catch(function (e) { yuk.textContent = hataYaz(e); });

  function bilgiGoster(t) {
    kok.innerHTML = '<section class="pkart"><h1>Öğrenci mesajları</h1><p class="note">' + hx2(t) + '</p><a class="btn" href="panel.html">Panele dön</a></section>';
    yuk.hidden = true; kok.hidden = false;
  }

  function yukle() {
    return Promise.all([
      sec(sb.from('subeler').select('id, ad, kurum_id, ders_id').eq('ogretmen_id', P.id).order('olusturma')),
      sec(sb.from('kurumlar').select('id, ad')).catch(function () { return []; }),
      sec(sb.from('dersler').select('id, ad')).catch(function () { return []; }),
      daModuller(sb),
      ozetGetir(),
      cvGetir()
    ]).then(function (a) {
      V.subeler = a[0]; V.kurumlar = a[1]; V.dersler = a[2];
      if (!daModulAcik(a[3], 'mesaj') && !Z) { bilgiGoster('Mesajlaşma şu an kapalı (panelden açılabilir).'); return; }
      if (V.ozet == null && !Z) { bilgiGoster('Mesajlaşma henüz kurulmadı.'); return; }
      if (!V.subeler.length && Z) { S.denetim = true; V.ozet = V.ozet || []; }
      else if (!V.subeler.length) { bilgiGoster('Henüz şuben yok. Sınıflarım’dan şube açınca öğrencilerinle buradan yazışırsın.'); return; }
      if (S.denetim) { iskelet(); yuk.hidden = true; kok.hidden = false; return; }
      if (!V.subeler.some(function (s) { return s.id === S.sube; })) {
        // Öğrenci bağlantıyla geldiyse onun şubesi; yoksa okunmamış mesajı olan ilk şube; yoksa ilk şube
        var o = S.ogr && V.ozet.find(function (x) { return x.ogrenci_id === S.ogr; });
        var okn = V.ozet.find(function (x) { return x.okunmamis; });
        S.sube = (o && o.sube_id) || (okn && okn.sube_id) || V.subeler[0].id;
      }
      if (S.ogr && !kisi(S.ogr)) S.ogr = '';
      iskelet();
      yuk.hidden = true; kok.hidden = false;
      if (S.ogr) return sohbetAc(S.ogr, true);
    });
  }
  function ozetGetir() {
    return sb.rpc('ogt_mesaj_ozet').then(function (r) {
      V.ozet = r.error ? null : (r.data || []);
      if (V.ozet && typeof daZilGuncelle === 'function') daZilGuncelle(V.ozet);
    }, function () { V.ozet = null; });
  }
  /* 29: şu an sitede olan öğrenciler (öğretmen kendi şubesini, zümre başkanı zümresini görür) */
  function cvGetir() {
    return sb.rpc('cevrimici_ogrenciler').then(function (r) {
      var m = {}; (r.error ? [] : (r.data || [])).forEach(function (x) { m[x.id] = x; });
      V.cv = m;
    }, function () { V.cv = {}; });
  }
  function cvNokta(id) { return '<span class="cv-nokta' + (V.cv[id] ? ' on' : '') + '" title="' + (V.cv[id] ? 'Şu an sitede' : 'Sitede değil') + '"></span>'; }
  function kisi(id) { return (V.ozet || []).find(function (x) { return x.ogrenci_id === id; }); }
  function subeOkn(id) { return (V.ozet || []).filter(function (x) { return x.sube_id === id; }).reduce(function (t, x) { return t + (x.okunmamis || 0); }, 0); }
  function adBul(l, id) { var x = l.find(function (y) { return y.id === id; }); return x ? x.ad : ''; }
  function basHarf(ad) {
    var p = String(ad || '?').trim().split(/\s+/);
    return ((p[0] || '?').charAt(0) + (p.length > 1 ? p[p.length - 1].charAt(0) : '')).toLocaleUpperCase('tr-TR');
  }
  function zamanKisa(z) {
    if (!z) return '';
    var d = new Date(z), b = new Date();
    if (d.toDateString() === b.toDateString()) return d.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
    var dun = new Date(b); dun.setDate(b.getDate() - 1);
    if (d.toDateString() === dun.toDateString()) return 'Dün';
    return d.toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit' });
  }
  function gunBaslik(d) {
    var b = new Date(), dun = new Date(b); dun.setDate(b.getDate() - 1);
    if (d.toDateString() === b.toDateString()) return 'Bugün';
    if (d.toDateString() === dun.toDateString()) return 'Dün';
    return d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
  }
  function adresYaz() {
    try {
      var q = '?sube=' + encodeURIComponent(S.sube) + (S.ogr ? '&ogr=' + encodeURIComponent(S.ogr) : '');
      history.replaceState(null, '', 'mesajlar.html' + q);
    } catch (e) {}
  }

  /* ---------- Ekran: bir kez kurulur, parçalar ayrı ayrı güncellenir (yazılan metin kaybolmaz) */
  function iskelet() {
    if (S.denetim) {
      kok.innerHTML = '<section class="pkart msj-app" id="msj-app"><div class="msj-ust"><h1>Öğrenciler arası mesaj denetimi</h1>' +
        (V.subeler.length ? '<button type="button" class="btn" data-denetim="0">← Öğrenci mesajlarım</button>' : '') + '</div>' +
        '<p class="note">Öğrencilerin kendi sınıflarındaki arkadaşlarına yazdığı mesajları yalnız zümre başkanı görür; şubenin öğretmeni görmez. ' +
        'Kaba söz, izin verilmeyen bağlantı ve telefon numarası içeren mesajlar gönderilmez, “Engellenen denemeler”de görünür. Okundu bilgisi değişmez.</p>' +
        '<div class="msj-arkp" id="msj-ark"></div></section>';
      arkGetir();
      return;
    }
    kok.innerHTML = '<section class="pkart msj-app' + (S.ogr ? ' sohbet-acik' : '') + '" id="msj-app">' +
      '<div class="msj-ust"><h1>Öğrenci mesajları</h1>' +
        '<label class="msj-sube"><span>Şube</span><select id="msj-sube" aria-label="Şube seç"></select></label>' +
        '<button type="button" class="btn" data-toplu="1" title="Şubedeki bütün öğrencilere aynı mesajı gönder">Şubeye toplu mesaj</button>' +
        (Z ? '<button type="button" class="btn" data-denetim="1" title="Öğrencilerin birbirine yazdığı mesajlar (yalnız zümre başkanı)">Öğrenciler arası mesaj denetimi</button>' : '') + '</div>' +
      '<form class="msj-toplu" id="msj-toplu" hidden><label><span>Şubedeki bütün öğrencilere gidecek mesaj</span>' +
        '<textarea id="msj-toplu-m" rows="3" maxlength="2000" placeholder="Örnek: Yarın Scratch projelerinizi getirmeyi unutmayın."></textarea></label>' +
        '<div class="msj-toplu-alt"><button type="submit" class="btn primary">Hepsine gönder</button> <button type="button" class="btn" data-toplu-kapat="1">Vazgeç</button>' +
        ' <span class="note" id="msj-toplu-n"></span></div></form>' +
      '<div class="msj-govde">' +
        '<aside class="msj-kisiler"><div class="msj-ara"><input type="search" id="msj-ara" placeholder="Öğrenci ara" aria-label="Öğrenci ara"></div>' +
          '<div class="msj-kliste" id="msj-kliste" role="list"></div></aside>' +
        '<div class="msj-pano" id="msj-pano"></div>' +
      '</div></section>';
    subeCiz(); kisilerCiz(); panoCiz();
  }
  function subeCiz() {
    var el = document.getElementById('msj-sube'); if (!el) return;
    var kurL = [];
    V.subeler.forEach(function (s) { if (kurL.indexOf(s.kurum_id || '') < 0) kurL.push(s.kurum_id || ''); });
    function secenek(s) {
      var n = subeOkn(s.id), d = adBul(V.dersler, s.ders_id);
      return '<option value="' + s.id + '"' + (s.id === S.sube ? ' selected' : '') + '>' + hx2(s.ad) + (d ? ' · ' + hx2(d) : '') + (n ? ' (' + n + ' yeni)' : '') + '</option>';
    }
    el.innerHTML = kurL.length > 1 ? kurL.map(function (k) {
      return '<optgroup label="' + hx2(k ? (adBul(V.kurumlar, k) || '?') : 'Kurumu belirsiz') + '">' +
        V.subeler.filter(function (s) { return (s.kurum_id || '') === k; }).map(secenek).join('') + '</optgroup>';
    }).join('') : V.subeler.map(secenek).join('');
  }
  function kisilerCiz() {
    var el = document.getElementById('msj-kliste'); if (!el) return;
    var ara = S.ara.toLocaleLowerCase('tr-TR');
    var l = (V.ozet || []).filter(function (x) { return x.sube_id === S.sube; })
      .filter(function (x) { return !ara || String(x.ad + ' ' + x.etiket).toLocaleLowerCase('tr-TR').indexOf(ara) >= 0; })
      .sort(function (a, b) {
        if (!!b.okunmamis !== !!a.okunmamis) return b.okunmamis ? 1 : -1;
        if (!!V.cv[b.ogrenci_id] !== !!V.cv[a.ogrenci_id]) return V.cv[b.ogrenci_id] ? 1 : -1;
        if ((b.son_zaman || '') !== (a.son_zaman || '')) return (b.son_zaman || '') > (a.son_zaman || '') ? 1 : -1;
        return String(a.ad).localeCompare(String(b.ad), 'tr');
      });
    if (!l.length) {
      el.innerHTML = '<p class="msj-bos">' + (ara ? 'Bu adla öğrenci yok.' : 'Bu şubede kayıtlı öğrenci yok.') + '</p>';
      return;
    }
    var cvSay = (V.ozet || []).filter(function (x) { return x.sube_id === S.sube && V.cv[x.ogrenci_id]; }).length;
    el.innerHTML = '<p class="cv-ozet"><span class="cv-nokta on"></span> ' + (cvSay ? 'Şu an sitede: ' + cvSay + ' öğrenci' : 'Bu şubeden şu an sitede öğrenci yok') + '</p>' + l.map(function (x) {
      return '<button type="button" role="listitem" class="msj-k' + (x.ogrenci_id === S.ogr ? ' on' : '') + (x.okunmamis ? ' yeni' : '') + '" data-ogr="' + x.ogrenci_id + '">' +
        '<span class="msj-av">' + hx2(basHarf(x.ad)) + cvNokta(x.ogrenci_id) + '</span>' +
        '<span class="msj-kb"><span class="msj-ks"><b>' + hx2(x.ad) + '</b><small>' + zamanKisa(x.son_zaman) + '</small></span>' +
        '<span class="msj-ks"><small class="msj-on">' + (x.son_metin ? (x.son_yon === 'ogt' ? 'Sen: ' : '') + hx2(String(x.son_metin).slice(0, 80)) : 'Henüz mesaj yok') + '</small>' +
        (x.okunmamis ? '<em class="msj-say">' + x.okunmamis + '</em>' : '') + '</span></span></button>';
    }).join('');
  }
  function mesajlarHtml() {
    if (S.yukleniyor && !S.liste.length) return '<p class="msj-bos">Yükleniyor…</p>';
    if (!S.liste.length) return '<p class="msj-bos">Henüz mesaj yok. İlk mesajı sen yaz.</p>';
    var son = '', h = [];
    S.liste.forEach(function (m) {
      var d = new Date(m.zaman), g = d.toDateString();
      if (g !== son) { son = g; h.push('<div class="msj-gun"><span>' + gunBaslik(d) + '</span></div>'); }
      var ben = m.yon === 'ogt';
      h.push('<div class="msj-b ' + (ben ? 'ben' : 'o') + '">' +
        (m.metin ? '<div class="msj-t">' + hx2(m.metin).replace(/\n/g, '<br>') + '</div>' : '') +
        (m.dosya_ad ? '<button type="button" class="msj-dosya" data-indir="' + m.id + '">📎 ' + hx2(m.dosya_ad) + '</button>' : '') +
        '<small class="msj-z">' + d.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }) +
        (ben ? (m.okundu ? ' · <span class="msj-gor" title="Öğrenci okudu">✓✓ Görüldü</span>' : ' · ✓ Gönderildi') : '') + '</small></div>');
    });
    return h.join('');
  }
  function panoCiz() {
    var el = document.getElementById('msj-pano'), app = document.getElementById('msj-app'); if (!el) return;
    if (app) app.classList.toggle('sohbet-acik', !!S.ogr);
    var o = S.ogr && kisi(S.ogr);
    if (!o) {
      el.innerHTML = '<div class="msj-sec"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H8l-4 4z"/></svg>' +
        '<b>Bir öğrenci seç</b><span>Soldaki listeden öğrenciyi seçince yazışma burada açılır.</span></div>';
      return;
    }
    el.innerHTML = '<div class="msj-bas"><button type="button" class="btn msj-geri" data-geri="1" aria-label="Öğrenci listesine dön">←</button>' +
        '<span class="msj-av">' + hx2(basHarf(o.ad)) + cvNokta(o.ogrenci_id) + '</span><span class="msj-kb"><b>' + hx2(o.ad) + '</b><small>' + (V.cv[o.ogrenci_id] ? '<span class="cv-yazi">Şu an sitede</span> · ' : '') + hx2(o.sube_ad || '') + (o.etiket ? ' · ' + hx2(o.etiket) : '') + '</small></span></div>' +
      '<div class="msj-akis" id="msj-akis">' + mesajlarHtml() + '</div>' +
      '<p class="msj-hata" id="msj-hata"' + (S.hata ? '' : ' hidden') + '>' + hx2(S.hata) + '</p>' +
      '<form class="msj-yaz" id="msj-form">' +
        '<label class="msj-ekle" title="Dosya ekle (en çok 3 MB)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 11.5 12.5 20a5 5 0 0 1-7-7l9-9a3.3 3.3 0 0 1 4.7 4.7l-9 9a1.7 1.7 0 0 1-2.4-2.4l8.3-8.3"/></svg>' +
          '<input id="msj-dosya" type="file" accept=".' + TURLER.join(',.') + '" hidden></label>' +
        '<div class="msj-kutu"><span class="msj-ek" id="msj-ek" hidden></span>' +
          '<textarea id="msj-metin" rows="1" maxlength="2000" placeholder="Mesaj yaz… (Enter gönderir, Shift+Enter alt satır)"></textarea></div>' +
        '<button class="msj-gonder" type="submit" id="msj-gonder" aria-label="Gönder"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 20 21 12 3 4l2 8zM5 12h8"/></svg></button>' +
      '</form>';
    ekCiz(); alta();
  }
  function akisYenile() {
    var el = document.getElementById('msj-akis'); if (!el) return;
    var altta = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
    el.innerHTML = mesajlarHtml();
    if (altta) el.scrollTop = el.scrollHeight;
  }
  function ekCiz() {
    var e = document.getElementById('msj-ek'); if (!e) return;
    e.hidden = !S.dosya;
    e.innerHTML = S.dosya ? '📎 ' + hx2(S.dosya.name) + ' <button type="button" data-ek-sil="1" aria-label="Dosyayı kaldır">✕</button>' : '';
    var g = document.getElementById('msj-gonder'); if (g) g.disabled = S.gonder;
  }
  function hataGoster(t) {
    S.hata = t || '';
    var e = document.getElementById('msj-hata'); if (e) { e.textContent = S.hata; e.hidden = !S.hata; }
  }
  function alta() { var el = document.getElementById('msj-akis'); if (el) el.scrollTop = el.scrollHeight; }

  function sohbetAc(id, ilk) {
    S.ogr = id; S.liste = []; S.dosya = null; S.b64 = ''; S.hata = ''; S.yukleniyor = true;
    adresYaz(); kisilerCiz(); panoCiz();
    return sb.rpc('ogt_mesajlar', { p_ogrenci_id: id }).then(function (r) {
      if (S.ogr !== id) return;
      S.yukleniyor = false;
      if (r.error) throw r.error;
      S.liste = r.data || [];
      var k = kisi(id); if (k) k.okunmamis = 0;
      if (typeof daZilGuncelle === 'function') daZilGuncelle(V.ozet);
      akisYenile(); alta(); kisilerCiz(); subeCiz();
      if (!ilk || window.innerWidth > 900) { var ta = document.getElementById('msj-metin'); if (ta) ta.focus(); }
    }).catch(function (e) { S.yukleniyor = false; akisYenile(); hataGoster(hataYaz(e)); });
  }
  function gonder() {
    var ta = document.getElementById('msj-metin');
    var metin = ((ta && ta.value) || '').trim();
    if ((!metin && !S.b64) || S.gonder || !S.ogr) return;
    S.gonder = true; hataGoster(''); ekCiz();
    var id = S.ogr;
    sb.rpc('ogt_mesaj_gonder', { p_ogrenci_id: id, p_metin: metin || null, p_dosya_b64: S.b64 || null, p_dosya_ad: S.dosya ? S.dosya.name : null })
      .then(function (r) {
        S.gonder = false;
        if (r.error) throw r.error;
        if (S.ogr === id) { S.liste.push(r.data); if (ta) { ta.value = ''; boyutla(ta); } }
        S.dosya = null; S.b64 = '';
        var k = kisi(id); if (k) { k.son_metin = r.data.metin || ('📎 ' + r.data.dosya_ad); k.son_yon = 'ogt'; k.son_zaman = r.data.zaman; }
        ekCiz(); akisYenile(); alta(); kisilerCiz();
        if (ta) ta.focus();
      }).catch(function (e) { S.gonder = false; ekCiz(); hataGoster(hataYaz(e)); });
  }
  function boyutla(ta) { ta.style.height = 'auto'; ta.style.height = Math.min(ta.scrollHeight, 160) + 'px'; }

  /* ---------- Olaylar */
  kok.addEventListener('change', function (e) {
    var t = e.target;
    if (t.id === 'msj-sube') {
      S.sube = t.value; S.ogr = ''; S.liste = []; S.ara = '';
      var a = document.getElementById('msj-ara'); if (a) a.value = '';
      adresYaz(); kisilerCiz(); panoCiz();
      return;
    }
    if (t.id === 'zb-sube') { S.zbSube = t.value; arkGetir(); return; }
    if (t.id === 'msj-dosya' && t.files && t.files[0]) {
      var f = t.files[0], uz = (f.name.split('.').pop() || '').toLowerCase();
      t.value = '';
      if (TURLER.indexOf(uz) < 0) { hataGoster('Bu dosya türü gönderilemez. İzin verilenler: ' + TURLER.join(', ')); return; }
      if (f.size > 3 * 1024 * 1024) { hataGoster('Dosya 3 MB sınırını aşıyor.'); return; }
      f.arrayBuffer().then(function (buf) {
        var by = new Uint8Array(buf), parca = [];
        for (var i = 0; i < by.length; i += 0x8000) parca.push(String.fromCharCode.apply(null, by.subarray(i, i + 0x8000)));
        S.dosya = f; S.b64 = btoa(parca.join('')); hataGoster(''); ekCiz();
      }).catch(function () { hataGoster('Dosya okunamadı.'); });
    }
  });
  kok.addEventListener('input', function (e) {
    if (e.target.id === 'msj-ara') { S.ara = e.target.value || ''; kisilerCiz(); }
    if (e.target.id === 'msj-metin') boyutla(e.target);
  });
  kok.addEventListener('keydown', function (e) {
    if (e.target.id === 'msj-metin' && e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); gonder(); }
  });
  kok.addEventListener('submit', function (e) {
    if (e.target.id === 'msj-form') { e.preventDefault(); gonder(); }
    if (e.target.id === 'msj-toplu') { e.preventDefault(); topluGonder(); }
  });
  /* Toplu mesaj (SQL 21 ogt_toplu_mesaj): şubedeki her aktif öğrenciye ayrı bir mesaj olarak gider. */
  function topluGonder() {
    var t = document.getElementById('msj-toplu-m'), n = document.getElementById('msj-toplu-n'), m = t.value.trim();
    if (!m) { n.textContent = 'Önce mesajı yaz.'; return; }
    var adet = (V.ozet || []).filter(function (x) { return x.sube_id === S.sube; }).length;
    if (!confirm('Bu mesaj şubedeki ' + adet + ' öğrencinin her birine ayrı ayrı gidecek. Gönderilsin mi?')) return;
    n.textContent = 'Gönderiliyor…';
    sb.rpc('ogt_toplu_mesaj', { p_sube: S.sube, p_metin: m }).then(function (r) {
      if (r.error) throw r.error;
      t.value = ''; n.textContent = (r.data && r.data.gonderilen || 0) + ' öğrenciye gönderildi.';
      yenile();
    }).catch(function (er) { n.textContent = hataYaz(er); });
  }
  /* Öğrenciler arası mesajlar (SQL 24, 29): yalnız zümre başkanı ya da tam yetkili görür; okundu bilgisi değişmez.
     Uygunsuz mesaj "Kaldır" ile öğrencilerden gizlenir (işlem kaydına düşer), "Geri getir" ile döner.
     Filtreye takılan denemeler (zb_mesaj_engelleri) ayrı tabloda. */
  function arkGetir() {
    var el = document.getElementById('msj-ark'); if (!el) return;
    el.innerHTML = '<p class="note">Yükleniyor…</p>';
    var subeler = V.zb ? Promise.resolve(V.zb) : sb.rpc('zb_arkadas_subeler').then(function (r) { if (r.error) throw r.error; V.zb = r.data || []; return V.zb; });
    subeler.then(function (L) {
      if (!L.length) { el.innerHTML = '<p class="note">Denetleyebileceğin, öğrencisi olan şube yok.</p>'; return; }
      if (!L.some(function (x) { return x.id === S.zbSube; })) S.zbSube = (L.find(function (x) { return x.id === S.sube; }) || L[0]).id;
      var sec = '<label class="msj-sube"><span>Şube</span><select id="zb-sube" aria-label="Denetlenecek şube">' + L.map(function (x) {
        return '<option value="' + x.id + '"' + (x.id === S.zbSube ? ' selected' : '') + '>' + hx2((x.kurum_ad ? x.kurum_ad + ' · ' : '') + x.ad + (x.ders_ad ? ' · ' + x.ders_ad : '') +
          ' (' + x.mesaj7 + ' mesaj' + (x.engel7 ? ', ' + x.engel7 + ' engel' : '') + ' / 7 gün)') + '</option>';
      }).join('') + '</select></label>';
      var z = L.find(function (x) { return x.id === S.zbSube; });
      return Promise.all([
        sb.rpc('ogt_arkadas_mesajlar', { p_sube: S.zbSube }),
        sb.rpc('zb_mesaj_engelleri', { p_sube: S.zbSube })
      ]).then(function (a) {
        if (a[0].error) throw a[0].error;
        var M = a[0].data || [], E = a[1].error ? [] : (a[1].data || []);
        var zmn = function (t) { return hx2(new Date(t).toLocaleString('tr-TR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })); };
        el.innerHTML = '<div class="msj-arkb">' + sec + '<span class="note">Öğretmen: ' + hx2((z && z.ogretmen_ad) || '—') + (z && z.cevrimici ? ' · şu an sitede ' + z.cevrimici + ' öğrenci' : '') + '</span></div>' +
          '<h3>Mesajlar (son 300)</h3>' +
          (M.length ? '<div class="tablo-kap"><table class="tablo"><thead><tr><th>Zaman</th><th>Kimden → kime</th><th>Mesaj</th><th></th></tr></thead><tbody>' +
            M.map(function (m) {
              return '<tr' + (m.kaldirildi ? ' class="kaldirildi"' : '') + '><td>' + zmn(m.zaman) + '</td><td>' + hx2(m.gonderen) + ' → ' + hx2(m.alici) + '</td>' +
                '<td>' + (m.kaldirildi ? '<s>' + hx2(m.metin) + '</s> <small>(kaldırıldı)</small>' : hx2(m.metin)) + '</td>' +
                '<td><button type="button" class="btn" data-ark-kaldir="' + m.id + '" data-k="' + (m.kaldirildi ? '0' : '1') + '">' + (m.kaldirildi ? 'Geri getir' : 'Kaldır') + '</button></td></tr>';
            }).join('') + '</tbody></table></div>'
            : '<p class="note">Bu şubede öğrenciler henüz birbirine yazmadı.</p>') +
          '<h3>Engellenen denemeler (son 200)</h3>' +
          (E.length ? '<div class="tablo-kap"><table class="tablo"><thead><tr><th>Zaman</th><th>Kim</th><th>Nereye</th><th>Neden</th><th>Yazılan</th></tr></thead><tbody>' +
            E.map(function (x) {
              return '<tr><td>' + zmn(x.zaman) + '</td><td>' + hx2(x.ogrenci || '') + '</td><td>' + (x.kanal === 'arkadas' ? hx2(x.alici || 'arkadaşı') : 'öğretmenine') + '</td>' +
                '<td><small>' + hx2(x.neden) + '</small></td><td><small>' + hx2(x.metin || '') + '</small></td></tr>';
            }).join('') + '</tbody></table></div>'
            : '<p class="note">Bu şubede filtreye takılan mesaj yok.</p>');
      });
    }).catch(function (er) {
      if (er && (er.code === 'PGRST202' || /Could not find the function/i.test(er.message || ''))) { el.innerHTML = '<p class="note">Mesaj denetimi henüz kurulmadı.</p>'; return; }
      el.innerHTML = '<p class="msj-hata">' + hx2(hataYaz(er)) + '</p>';
    });
  }
  kok.addEventListener('click', function (e) {
    var dn = e.target.closest('[data-denetim]');
    if (dn) {
      S.denetim = dn.dataset.denetim === '1';
      try { history.replaceState(null, '', 'mesajlar.html' + (S.denetim ? '?denetim=1' : '?sube=' + encodeURIComponent(S.sube))); } catch (er) {}
      iskelet(); return;
    }
    var kd = e.target.closest('[data-ark-kaldir]');
    if (kd) {
      var kal = kd.dataset.k === '1';
      if (kal && !confirm('Bu mesaj öğrencilerden gizlensin mi? Sonra geri getirebilirsin.')) return;
      kd.disabled = true;
      sb.rpc('ogt_arkadas_mesaj_kaldir', { p_id: kd.dataset.arkKaldir, p_kaldir: kal }).then(function (r) {
        if (r.error) throw r.error; arkGetir();
      }).catch(function (er) { kd.disabled = false; alert(hataYaz(er)); });
      return;
    }
    var k = e.target.closest('[data-ogr]');
    if (k) { if (k.dataset.ogr !== S.ogr) sohbetAc(k.dataset.ogr); else document.getElementById('msj-app').classList.add('sohbet-acik'); return; }
    if (e.target.closest('[data-geri]')) { S.ogr = ''; adresYaz(); kisilerCiz(); panoCiz(); return; }
    if (e.target.closest('[data-ek-sil]')) { S.dosya = null; S.b64 = ''; ekCiz(); return; }
    if (e.target.closest('[data-toplu]')) { var f = document.getElementById('msj-toplu'); f.hidden = !f.hidden; if (!f.hidden) document.getElementById('msj-toplu-m').focus(); return; }
    if (e.target.closest('[data-toplu-kapat]')) { document.getElementById('msj-toplu').hidden = true; return; }
    var d = e.target.closest('[data-indir]');
    if (d) {
      d.disabled = true;
      sb.rpc('ogt_mesaj_dosya', { p_mesaj_id: d.dataset.indir }).then(function (r) {
        d.disabled = false; if (r.error) throw r.error;
        b64Indir(r.data.b64, r.data.ad);
      }).catch(function (er) { d.disabled = false; hataGoster(hataYaz(er)); });
    }
  });
  function b64Indir(b64, ad) {
    var bin = atob(b64), arr = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    var url = URL.createObjectURL(new Blob([arr], { type: 'application/octet-stream' }));
    var a = document.createElement('a'); a.href = url; a.download = ad || 'dosya';
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 3000);
  }

  /* ---------- Yenileme: 10 saniyede bir (sekme görünürken) */
  function yenile() {
    if (document.hidden || !sb || !document.getElementById('msj-app') || S.gonder || S.denetim) return;
    cvGetir();
    var once = S.ogr && kisi(S.ogr);
    var onceOkn = once ? once.okunmamis : 0, onceZ = once ? once.son_zaman : null;
    ozetGetir().then(function () {
      if (V.ozet == null) return;
      subeCiz(); kisilerCiz();
      var simdi = S.ogr && kisi(S.ogr);
      if (simdi && (simdi.okunmamis || simdi.son_zaman !== onceZ || onceOkn)) {
        var id = S.ogr;
        return sb.rpc('ogt_mesajlar', { p_ogrenci_id: id }).then(function (r) {
          if (r.error || S.ogr !== id) return;
          S.liste = r.data || []; simdi.okunmamis = 0; akisYenile(); kisilerCiz(); subeCiz();
          if (typeof daZilGuncelle === 'function') daZilGuncelle(V.ozet);
        });
      }
      // Görüldü işaretleri için açık sohbeti ara sıra yeniden oku
      if (simdi && S.liste.some(function (m) { return m.yon === 'ogt' && !m.okundu; })) {
        var id2 = S.ogr;
        return sb.rpc('ogt_mesajlar', { p_ogrenci_id: id2 }).then(function (r) {
          if (!r.error && S.ogr === id2) { S.liste = r.data || []; akisYenile(); }
        });
      }
    }).catch(function () {});
  }
  setInterval(yenile, 10000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) yenile(); });
}
