/* Ders Atölyesi · Panelden eklenen dersin sayfası (ders.html?k=<ders kodu> ya da <konu kodu>; SQL 48, docs/MIMARI.md 6.18.2)
   Site derslerinin durağan sayfası vardır; "ozel" kodlu dersler buradan, veritabanından çizilir: ders sayfası (bölümler, konular),
   konu sayfası (kazanım, etkinlik, malzeme, ödev, kaynaklar, sınav; öğretmene ders akışı ve özel not) ve &tahta=1 ile tahta sunumu.
   Yazılar düz metindir, hepsi daHx ile kaçırılır. */
function initDers() {
  var kok = document.getElementById('dr'), yuk = document.getElementById('dr-yuk');
  var u = new URLSearchParams(location.search), K = u.get('k') || '', tahta = u.get('tahta') === '1', sube = u.get('sube') || '';
  var dk = K.replace(/-\d+$/, ''), konuMu = dk !== K, sb, basladi = false, D, L, M;
  function hx(s) { return daHx(s == null ? '' : s); }
  function goster(h) { kok.innerHTML = h; yuk.hidden = true; kok.hidden = false; }
  function bilgi(b, t, dg) { goster('<section class="pkart"><h1>' + hx(b) + '</h1><p class="note">' + hx(t) + '</p>' + (dg ? '<div class="ad-duzen">' + dg + '</div>' : '') + '</section>'); }
  function satirlar(t) { return String(t || '').split('\n').map(function (x) { return x.replace(/^\s*(?:[-*•]|\d{1,2}[.)])\s+/, '').trim(); }).filter(Boolean); }
  function liste(t, sirali) { var s = satirlar(t); return s.length > 1 ? '<' + (sirali ? 'ol' : 'ul') + '>' + s.map(function (x) { return '<li>' + hx(x) + '</li>'; }).join('') + '</' + (sirali ? 'ol' : 'ul') + '>' : '<p>' + hx(s[0] || '') + '</p>'; }
  if (!daAcik()) { yuk.textContent = 'Giriş sistemi bu kopyada kapalı.'; return; }
  if (!daOzelDers(K)) { bilgi('Ders bulunamadı', 'Adres eksik ya da hatalı.', '<a class="btn" href="index.html">Ana sayfa</a>'); return; }

  function kimim() {
    if (daGorunumAktif()) return { ogr: true, ders: (daGorunum() || {}).ders };
    if (DA.ben && DA.profil && DA.profil.durum === 'aktif') return { ogt: true };
    try { var o = JSON.parse(localStorage.getItem('da_ogr_ozet') || 'null'); if (o && localStorage.getItem('da_ogr_token')) return { ogr: true, ders: o.ders, tok: localStorage.getItem('da_ogr_token') }; } catch (e) {}
    return null;
  }
  function basla() {
    if (basladi) return; basladi = true;
    var kim = kimim();
    if (!kim) { bilgi('Derse girmek için giriş yap', 'Öğrenciysen sınıf kodun ve PIN\'inle, öğretmensen e-postanla giriş yap.', '<a class="btn primary" href="portfolyo.html' + daGeriEk() + '">Öğrenci girişi</a> <a class="btn" href="giris.html?geri=' + encodeURIComponent('ders.html?k=' + K) + '">Öğretmen girişi</a>'); return; }
    if (kim.ogr && kim.ders !== dk) { bilgi('Bu ders senin dersin değil', 'Kendi dersini ana sayfada ya da portfolyonda bulabilirsin.', '<a class="btn primary" href="index.html">Ana sayfa</a> <a class="btn" href="portfolyo.html">Portfolyom</a>'); return; }
    // Öğretmende başka kurumun dersi açılmaz (6.38); yönetim rollerinde ve öğrencide KR süzmez
    var KR = null;
    daSupa().then(function (s) { sb = s; return kim.ogt ? daKurumGetir(DA.profil).then(function (K) { KR = K; }) : null; })
      .then(function () { return sb.from('dersler').select('id, kod, ad, sinif, renk, renk_acik, tanitim, aktif, arsiv').eq('kod', dk).maybeSingle(); }).then(function (r) {
      if (r.error) throw r.error;
      if (KR && !daDersAcik(KR, dk)) { bilgi('Bu ders sana açık değil', 'Başka bir kurumun dersi ya da silinmiş olabilir. Sen yalnız ders verdiğin kurumun derslerini görürsün.', '<a class="btn primary" href="index.html">Ana sayfa</a> <a class="btn" href="panel.html">Panel</a>'); return; }
      D = r.data; if (!D) { bilgi('Ders bulunamadı', 'Bu ders silinmiş olabilir.', '<a class="btn" href="index.html">Ana sayfa</a>'); return; }
      return Promise.all([sb.from('oturumlar').select('id, kod, no, baslik, arac, durum, modul_id').eq('ders_id', D.id).order('no'), sb.from('moduller').select('id, ad').eq('ders_id', D.id)]).then(function (a) {
        if (a[0].error) throw a[0].error;
        L = a[0].data || []; M = {}; (a[1].data || []).forEach(function (m) { M[m.id] = m.ad; });
        kok.style.setProperty('--ac', D.renk); kok.style.setProperty('--acs', D.renk_acik);
        if (!konuMu) { document.title = D.ad + ' · Ders Atölyesi'; dersCiz(kim); return; }
        var o = L.find(function (x) { return x.kod === K; });
        if (!o) { bilgi('Konu bulunamadı', 'Bu konu silinmiş olabilir.', '<a class="btn" href="' + daSayfa(dk) + '">Ders sayfası</a>'); return; }
        if (kim.ogr && o.durum !== 'hazir') { bilgi(o.baslik, 'Bu konu henüz hazırlanıyor.', '<a class="btn" href="' + daSayfa(dk) + '">Ders sayfası</a>'); return; }
        return sb.from('oturumlar').select('icerik').eq('id', o.id).maybeSingle().then(function (r2) {
          if (r2.error) throw r2.error;
          o.icerik = (r2.data && r2.data.icerik) || {}; document.title = o.baslik + ' · ' + D.ad;
          if (tahta) return sunumVeri(o).then(function (l) { if (l) sunumAc(o, l); else return tahtaVeri(o).then(function (v) { tahtaCiz(o, v); }); }); konuCiz(o, kim);
        });
      });
    }).catch(function (e) { bilgi('Ders açılamadı', (e && e.message) || String(e), '<a class="btn" href="index.html">Ana sayfa</a>'); });
  }

  function dersCiz(kim) {
    var son = null, h = '<section class="dr-bas"><span>' + hx(D.sinif) + '</span><h1>' + hx(D.ad) + '</h1>' + (D.tanitim ? '<p>' + hx(D.tanitim).replace(/\n/g, '<br>') + '</p>' : '') +
      (kim.ogt && !D.aktif && !D.arsiv ? '<p class="mf-uyari">Bu ders taslak. Yayına alınınca öğretmenler ve şubeler kullanabilir.</p>' : '') +
      (kim.ogt && daHerhangi(DA.profil, ['mufredat_yonet', 'yetki_yonet']) ? '<div class="ad-duzen"><a class="btn" href="mufredat.html?yap=' + D.id + '">Dersi düzenle</a></div>' : '') + '</section>';
    if (!L.length) { goster(h + '<section class="pkart"><p class="pbos">Bu derse henüz konu eklenmedi.</p></section>'); return; }
    h += '<section class="pkart dr-liste">';
    L.forEach(function (o, i) {
      if (i === 0 || o.modul_id !== son) { h += (i ? '</ol>' : '') + (M[o.modul_id] ? '<h2>' + hx(M[o.modul_id]) + '</h2>' : '') + '<ol>'; son = o.modul_id; }
      var acik = o.durum === 'hazir' || kim.ogt;
      h += '<li><b class="dr-no">' + o.no + '</b><span class="dr-ad">' + (acik ? '<a href="' + daSayfa(o.kod) + '">' + hx(o.baslik) + '</a>' : hx(o.baslik)) +
        (o.arac ? '<small>' + hx(o.arac) + '</small>' : '') + '</span>' + (o.durum === 'hazir' ? '' : '<span class="rozet">Hazırlanıyor</span>') +
        (kim.ogt ? '<a class="btn" href="' + daTahta(o.kod) + '">Tahta</a>' : '') + '</li>';
    });
    goster(h + '</ol></section>');
  }

  function kutu(b, ic, sinif) { return ic ? '<section class="pkart ' + (sinif || '') + '"><h2>' + b + '</h2>' + ic + '</section>' : ''; }
  function konuCiz(o, kim) {
    var c = o.icerik, i = L.indexOf(o), on = L[i - 1], so = L[i + 1], bos = !(c.aim || c.etkinlik || c.malzeme || c.odev);
    if (kim.ogr && so && so.durum !== 'hazir') so = null; if (kim.ogr && on && on.durum !== 'hazir') on = null;
    var h = '<section class="dr-bas"><span><a href="' + daSayfa(dk) + '">' + hx(D.ad) + '</a>' + (M[o.modul_id] ? ' · ' + hx(M[o.modul_id]) : '') + '</span><h1>Oturum ' + o.no + ': ' + hx(o.baslik) + '</h1>' +
      (o.arac ? '<p>Araç: ' + hx(o.arac) + '</p>' : '') + (kim.ogt ? '<div class="ad-duzen"><a class="btn primary" href="' + daTahta(o.kod) + '">Tahta sunumunu aç</a> <a class="btn" href="sinav.html?k=' + encodeURIComponent(o.kod) + '">Konu sınavını önizle</a></div>' : '') + '</section>' +
      (kim.ogr && sunumMu(o) ? kutu('Konuyu öğren', '<p>' + hx(DA_SUNUM[o.kod]) + '</p><div class="ad-duzen"><a class="btn primary" href="' + daTahta(o.kod) + '">Konu anlatımını aç</a></div>') : '') +
      (bos && !kagitVar(o).length ? '<section class="pkart"><p class="pbos">Bu konunun açıklaması henüz yazılmadı.</p></section>' : '') +
      (ekranMi() ? kagitlar(o, kim) : '') + kutu('Bu derste ne öğreneceğiz?', c.aim && liste(c.aim)) + kutu('Gerekenler', c.malzeme && liste(c.malzeme)) + kutu('Etkinlik: adım adım', c.etkinlik && !(ekranMi() && kim.ogr) && liste(c.etkinlik, true)) + (ekranMi() ? '' : kagitlar(o, kim)) + ekKutu(o) +
      kutu('Ödev', c.odev && liste(c.odev)) + '<section class="panel konu-kaynak" id="konu-kaynak" data-konu="' + hx(o.kod) + '" hidden></section>' +
      (kim.ogr ? '<div id="dr-anl"></div><div id="dr-snv"></div>' : '') +
      (kim.ogt ? kutu('Ders akışı <small class="note">(öğretmen için)</small>', c.akis && liste(c.akis), 'dr-ogt') + kutu('Sınıf defteri <small class="note">(öğretmen için)</small>', c.defter && '<p>' + hx(c.defter) + '</p>', 'dr-ogt') + '<div id="dr-kay"></div><div id="dr-not"></div>' : '') +
      '<nav class="dr-gez">' + (on ? '<a class="btn" href="' + daSayfa(on.kod) + '">&larr; ' + hx(on.baslik) + '</a>' : '<span></span>') + (so ? '<a class="btn" href="' + daSayfa(so.kod) + '">' + hx(so.baslik) + ' &rarr;</a>' : '') + '</nav>' + (kim.ogt ? '<section class="pkart kni" id="konu-is" data-konu="' + hx(o.kod) + '" hidden></section>' : '');
    goster(h);
    if (kim.ogt) daKonuIsSayfa(); // 6.83
    if (typeof daKonuKaynak === 'function') daKonuKaynak();
    if (kim.ogt) notGetir(o.kod).then(function (n) { if (n) document.getElementById('dr-not').innerHTML = kutu('Öğretmen notu <small class="note">(öğrenci görmez)</small>', n, 'dr-ogt'); });
    if (kim.ogt) sb.rpc('ders_konu_kaynaklari', { p_oturum: o.id }).then(function (r) {
      var l = (!r.error && r.data) || []; if (!l.length) return;
      document.getElementById('dr-kay').innerHTML = kutu('Kaynaklar', '<ul>' + l.map(function (k) {
        return '<li>' + (/^https?:\/\//i.test(k.url || '') ? '<a href="' + hx(k.url) + '" target="_blank" rel="noopener noreferrer">' + hx(k.baslik) + '</a>' : hx(k.baslik) + ' <small class="note">(dosya; <a href="mufredat.html">Müfredat</a> sayfasından açılır)</small>') + '</li>'; }).join('') + '</ul>');
    }, function () {});
    if (kim.tok) ogrenciKutulari(o, kim.tok);
    if (kagitVar(o).length) kagitDurum(o, kim);
  }
  /* Çalışma kâğıtları (6.39): konu kodunun sonundaki sayı kâğıdın oturumudur, konunun sırası değişse de bozulmaz */
  function kagitVar(o) { var d = typeof DA_ETKINLIK !== 'undefined' && DA_ETKINLIK[dk]; return (d && d.kagit[(o.kod.match(/-(\d+)$/) || [])[1]]) || []; }
  /* Ek etkinlik (6.46): DA_EK ders.html'e derlemede yazılır; anahtar konu kodudur */
  function ekKutu(o) { var e = typeof DA_EK !== 'undefined' && DA_EK[o.kod]; return e ? kutu('Ek etkinlik: ' + hx(e[0]), '<p>' + hx(e[2]) + '</p><p class="note">Süre: ' + e[1] + ' dakika.</p><div class="ad-duzen"><a class="btn primary" href="ek-' + hx(o.kod) + '.html">Etkinliği aç</a></div>') : ''; }
  /* Bilgisayarda yapılan etkinlikler (6.61): dizinde ekran:1 olan derste kâğıt yerine ekran.html açılır, kutuda simge görünür */
  function ekranMi() { return typeof DA_ETKINLIK !== 'undefined' && !!(DA_ETKINLIK[dk] || {}).ekran; }
  function kagitAdres(o, k, ek) { return (ekranMi() ? 'ekran.html?k=' : 'etkinlik.html?k=') + encodeURIComponent(o.kod) + '&e=' + k + (ek || ''); }
  function kagitlar(o, kim) {
    var l = kagitVar(o); if (!l.length) return '';
    if (ekranMi()) return kutu('Bilgisayar etkinlikleri', '<p class="note">' + (kim.ogt ? 'Tahtada açıp birlikte deneyebilir, sonra öğrencilere kendi bilgisayarlarında yaptırabilirsin. Ekran cevabı kendisi kontrol eder.' : 'Bir etkinlik seç ve başla. Yaptıkların kaydedilir.') + '</p><ul class="etk-liste">' + l.map(function (x) {
      return '<li><a class="ekr-tas" href="' + kagitAdres(o, x[0]) + '"><span>' + daSimge(x[2], DA_ETKINLIK[dk].simge) + '</span><b>' + hx(x[1]) + '</b><small data-etk="' + x[0] + '">' + x[3] + ' görev</small></a></li>'; }).join('') + '</ul>' + (kim.ogt ? '<div id="dr-etk"></div>' : ''));
    return kutu(kim.ogt ? 'Çalışma kâğıtları' : 'Çalışma kâğıtların', '<p class="note">' + (kim.ogt ? 'Tahtada açıp birlikte yapabilir, yazdırabilir ya da öğrencilere kendi ekranlarında yaptırabilirsin.' : 'Kâğıdı aç: kartları kes, yapıştır, çiz ve yaz. Yaptıkların kaydedilir.') + '</p><ul class="etk-liste">' + l.map(function (x) {
      return '<li><a href="' + kagitAdres(o, x[0]) + '"><img src="assets/etkinlik/' + DA_ETKINLIK[dk].dosya + '/' + x[0] + '.webp" alt="" loading="lazy"><b>' + hx(x[1]) + '</b><small data-etk="' + x[0] + '">' + (x[2].indexOf('k') >= 0 ? 'Kes ve yapıştır' : x[2].indexOf('p') >= 0 ? 'Boya ve yaz' : 'Yaz ve çiz') + '</small></a>' + (kim.ogt ? '<a class="btn etk-bosyaz" target="_blank" rel="noopener" href="' + kagitAdres(o, x[0], '&yazdir=1') + '">Boş kâğıdı yazdır</a>' : '') + '</li>'; }).join('') + '</ul>' + (kim.ogr ? '<p class="note"><a href="portfolyo.html?sekme=projeler">Yaptığın kâğıtlar portfolyonda durur.</a></p>' : '') + (kim.ogt ? '<div id="dr-etk"></div>' : ''));
  }
  function kagitDurum(o, kim) {
    function yaz(x) { return (x.teslim ? '✓ Verildi' : 'Başlandı') + (x.toplam ? ' · ' + x.puan + '/' + x.toplam : '') + (x.not ? ' · Not var' : ''); }
    if (kim.tok) sb.rpc('ogr_etkinlik_liste', { p_token: kim.tok, p_kod: o.kod }).then(function (r) {
      ((!r.error && r.data && r.data.kagitlar) || []).forEach(function (x) { var e = kok.querySelector('[data-etk="' + x.kagit + '"]'); if (e) { e.textContent = yaz(x); e.className = 'v'; } });
    }, function () {});
    if (!kim.ogt) return;
    Promise.all([sb.from('subeler').select('id, ad, kurum_id').eq('ders_id', D.id).order('ad'), daKurumGetir(DA.profil)]).then(function (a) {
      var r = a[0], hepsi = (!r.error && r.data) || [], l = daKurumSuz(a[1], DA.profil, hepsi, sube), e = document.getElementById('dr-etk'); if (!hepsi.length) return; // yalnız sol menüdeki kurum (6.35)
      if (!l.length) { e.innerHTML = '<p class="note">Bu derste ' + hx(daKurumBosYazi(a[1])) + '</p>'; return; }
      e.innerHTML = '<h3>' + (ekranMi() ? 'Öğrencilerin yaptıkları' : 'Öğrencilerin kâğıtları') + '</h3><label>Şube <select class="uinp" id="dr-etk-s">' + l.map(function (x) { return '<option value="' + x.id + '"' + (x.id === sube ? ' selected' : '') + '>' + hx(x.ad) + '</option>'; }).join('') + '</select></label><div class="etk-tablo" id="dr-etk-t"></div>';
      var s = document.getElementById('dr-etk-s'), t = document.getElementById('dr-etk-t'), K = kagitVar(o);
      function getir() {
        t.innerHTML = '<p class="note">Yükleniyor…</p>'; var bu = s.value;
        sb.rpc('ogt_etkinlik_sube', { p_sube: bu, p_kod: o.kod }).then(function (q) {
          if (s.value !== bu) return; if (q.error || !q.data) { t.innerHTML = '<p class="note">' + hx(q.error ? q.error.message : 'Açılamadı.') + '</p>'; return; }
          var g = q.data.ogrenciler || [];
          t.innerHTML = (q.data.kapali ? '<p class="mf-uyari">Çalışma kâğıdı kaydı kapalı.</p>' : '') + (!g.length ? '<p class="note">Bu şubede öğrenci yok.</p>' : '<table><thead><tr><th>Öğrenci</th>' + K.map(function (x) { return '<th>' + hx(x[1]) + '</th>'; }).join('') + '</tr></thead><tbody>' + g.map(function (a) {
            return '<tr><td>' + hx(a.ad) + '</td>' + K.map(function (x) { var y = (a.kagitlar || []).find(function (z) { return z.kagit === x[0]; }); return '<td>' + (y ? '<a' + (y.teslim ? ' class="v"' : '') + ' href="' + kagitAdres(o, x[0], '&ogr=' + a.id) + '">' + hx(yaz(y)) + '</a>' : '<span class="note">Başlamadı</span>') + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>');
        }, function () { t.innerHTML = '<p class="note">İnternet yok, tekrar dene.</p>'; });
      }
      s.addEventListener('change', getir); getir();
    }, function () {});
  }

  function ogrenciKutulari(o, tok) {
    var el = document.getElementById('dr-anl');
    function ciz(durum, m) {
      el.innerHTML = '<section class="pkart dr-anl"><h2>Konuyu anladın mı?</h2><div class="ad-duzen"><button type="button" class="btn' + (durum === 'anladi' || durum === 'ogrendi' ? ' primary' : '') + '" data-anl="anladi">Anladım</button>' +
        '<button type="button" class="btn' + (durum === 'anlamadi' || durum === 'ogrenemedi' ? ' primary' : '') + '" data-anl="anlamadi">Anlamadım</button></div><p class="note" role="status">' + hx(m || 'Cevabını öğretmenin görür, sana yardım eder.') + '</p></section>';
    }
    sb.rpc('ogr_anlama', { p_token: tok, p_kod: o.kod }).then(function (r) {
      if (r.error || (r.data && r.data.kapali)) return;
      var l = (r.data && (r.data.parcalar || r.data.kayitlar)) || (Array.isArray(r.data) ? r.data : []), x = l.find(function (y) { return y.parca === 0; });
      ciz(x && x.durum);
      el.addEventListener('click', function (e) {
        var b = e.target.closest('[data-anl]'); if (!b) return; var d = b.dataset.anl; b.disabled = true;
        sb.rpc('ogr_anlama_kaydet', { p_token: tok, p_kod: o.kod, p_parca: 0, p_durum: d, p_baslik: o.baslik.slice(0, 80) }).then(function (q) {
          ciz(q.error ? null : d, q.error ? q.error.message : d === 'anladi' ? 'Harika, kaydedildi.' : 'Kaydedildi. Öğretmenine sorabilirsin.'); }, function () { ciz(null, 'Kaydedilemedi, tekrar dene.'); });
      });
    }, function () {});
    sb.rpc('ogr_sinav_durum', { p_token: tok, p_kod: o.kod }).then(function (r) {
      if (r.error || !r.data || r.data.kapali || !r.data.var) return;
      document.getElementById('dr-snv').innerHTML = '<div class="ks-giris"><div><b>Konu sınavı</b><span>' + (r.data.acik ? 'Süreli kısa sınavla konuyu ne kadar anladığını gör. Sonucunu öğretmenin görür.' : 'Konu derste işlenince açılır.') + '</span></div>' +
        (r.data.acik ? '<a class="btn primary" href="sinav.html?k=' + encodeURIComponent(o.kod) + '">Sınava gir</a>' : '') + '</div>';
    }, function () {});
  }

  /* Ekran etkinliği olan derste sunum zengindir (6.61): günün sözcüğü, sınıf oyunu, etkinlik düğmeleri, sorular. Dosya açılmazsa düz sunum gelir. */
  function tahtaVeri(o) {
    if (!ekranMi()) return Promise.resolve(null);
    return fetch('js/etkinlik/' + DA_ETKINLIK[dk].dosya + '.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (v) { var n = (o.kod.match(/-(\d+)$/) || [])[1]; return v && v.tahta[n] ? { t: v.tahta[n], s: v.simge } : null; }, function () { return null; });
  }
  /* Zengin sunum (6.88): Tasarım Odaklı Düşünme'nin tahtasıyla aynı görünüm ve araçlar. DA_SUNUM ders.html'e derlemede yazılır; dosya açılmazsa düz sunum gelir. */
  function sunumMu(o) { return typeof DA_SUNUM !== 'undefined' && !!DA_SUNUM[o.kod]; }
  function sunumVeri(o) {
    if (!sunumMu(o)) return Promise.resolve(null);
    return fetch('js/etkinlik/algoritma-tahta.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (v) { return (v && v[(o.kod.match(/-(\d+)$/) || [])[1]]) || null; }, function () { return null; });
  }
  function sunumAc(o, l) {
    goster(''); daSunumKur({ sayfa: l, ad: o.baslik, no: o.no, renk: D.renk, acik: D.renk_acik, geri: sube ? 'sinif.html?sube=' + encodeURIComponent(sube) : daSayfa(o.kod), geriAd: sube ? 'Sınıflarım' : 'Oturum sayfası', kagit: function (k) { return kagitAdres(o, k); } });
  }
  /* Tahta sunumu: konunun yazılarından büyük yazılı sayfalar; ok tuşları, tıklama, Esc */
  function tahtaCiz(o, V) {
    var c = o.icerik, P = [{ b: o.baslik, alt: D.ad + ' · Oturum ' + o.no, kapak: true }], n = (parseInt(location.hash.slice(1), 10) || 1) - 1;
    function ekle(b, t, sirali) { var s = satirlar(t), i; for (i = 0; i < s.length; i += 4) P.push({ b: b, l: s.slice(i, i + 4), bas: sirali ? i + 1 : 0 }); }
    var rx = V && new RegExp(V.s.slice().sort(function (a, b) { return b.length - a.length; }).join('|'), 'g');
    function yz(t) { return V ? hx(t).replace(rx, function (x) { return daSimge(V.s.indexOf(x), V.s.length); }) : hx(t); }
    ekle('Bugün ne öğreneceğiz?', c.aim);
    if (V) {
      P[0].s = V.t.s; P.push({ b: V.t.kav[0], ust: 'Günün sözcüğü', h: '<p class="dr-t-kav">' + yz(V.t.kav[1]) + '</p><p class="dr-t-orn"><b>Örnek:</b> ' + yz(V.t.kav[2]) + '</p>' });
      P.push({ b: V.t.oyun[0], ust: 'Sınıf oyunu', l: V.t.oyun[1], bas: 1 });
      P.push({ b: 'Şimdi bilgisayar zamanı!', ust: 'Etkinlik', h: '<div class="dr-t-etk">' + kagitVar(o).map(function (x) { return '<a class="ekr-tas" target="_blank" rel="noopener" href="' + kagitAdres(o, x[0]) + '"><span>' + daSimge(x[2], V.s.length) + '</span><b>' + hx(x[1]) + '</b></a>'; }).join('') + '</div><p>Ders Atölyesi’nde konunu aç, sırayla yap.</p>' });
      P.push({ b: 'Konuşalım', l: V.t.soru });
    } else { ekle('Gerekenler', c.malzeme); ekle('Etkinlik', c.etkinlik, true); }
    ekle('Ödev', c.odev);
    if (P.length === 1) P.push({ b: 'Bu konunun yazısı henüz eklenmedi', l: ['Müfredat sayfasından konuyu düzenleyip kazanım ve etkinlik yazabilirsin.'] });
    var e = document.createElement('div'); e.className = 'dr-tahta'; e.style.setProperty('--ac', D.renk); e.style.setProperty('--acs', D.renk_acik);
    document.body.appendChild(e); document.body.classList.add('dr-tahtada'); goster('');
    function kapat() { if (document.fullscreenElement) document.exitFullscreen(); location.href = sube ? 'sinif.html?sube=' + encodeURIComponent(sube) : daSayfa(o.kod); }
    function ciz() {
      var p = P[n];
      e.innerHTML = '<div class="dr-t-ust"><span>' + hx(D.ad) + '</span><span><button type="button" class="btn" data-t="tam">Tam ekran</button> <button type="button" class="btn" data-t="kapat">Kapat</button></span></div>' +
        '<div class="dr-t-ic' + (p.kapak ? ' kapak' : '') + '">' + (p.s ? '<div class="dr-t-s">' + yz(p.s) + '</div>' : '') + (p.ust ? '<span class="dr-t-et">' + hx(p.ust) + '</span>' : '') + '<h1>' + yz(p.b) + '</h1>' + (p.h || '') + (p.alt ? '<p>' + hx(p.alt) + '</p>' : '') +
        (p.l ? (p.bas ? '<ol start="' + p.bas + '">' : '<ul>') + p.l.map(function (x) { return '<li>' + yz(x) + '</li>'; }).join('') + (p.bas ? '</ol>' : '</ul>') : '') + '</div>' +
        '<div class="dr-t-alt"><button type="button" class="btn" data-t="geri"' + (n ? '' : ' disabled') + '>&larr; Geri</button><b>' + (n + 1) + ' / ' + P.length + '</b><button type="button" class="btn primary" data-t="ileri"' + (n < P.length - 1 ? '' : ' disabled') + '>İleri &rarr;</button></div>';
    }
    /* Adresteki #sayfa ve 'slide' olayı site tahtasındaki gibi: canlı ders (6.47) ikisini de bunlarla izler */
    function git(y) {
      n = Math.max(0, Math.min(P.length - 1, n + y)); ciz();
      if (location.hash !== '#' + (n + 1)) history.replaceState(null, '', '#' + (n + 1));
      document.dispatchEvent(new CustomEvent('slide', { detail: n }));
    }
    window.addEventListener('hashchange', function () { var y = parseInt(location.hash.slice(1), 10); if (y > 0 && y - 1 !== n) git(y - 1 - n); });
    e.addEventListener('click', function (x) {
      var b = x.target.closest('[data-t]'); if (!b) return; var t = b.dataset.t;
      if (t === 'geri') git(-1); else if (t === 'ileri') git(1); else if (t === 'kapat') kapat();
      else if (document.fullscreenElement) document.exitFullscreen(); else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen();
    });
    document.addEventListener('keydown', function (x) {
      if (/^(ArrowRight|PageDown| )$/.test(x.key)) { x.preventDefault(); git(1); } else if (/^(ArrowLeft|PageUp)$/.test(x.key)) { x.preventDefault(); git(-1); } else if (x.key === 'Escape' && !document.fullscreenElement) kapat();
    });
    git(0);
  }

  if (DA.hazir) basla(); else { document.addEventListener('dahazir', basla); setTimeout(basla, 9000); }
}
