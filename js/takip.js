/* Ders Atölyesi · Ders takibi (takip.html) — koordinatör, kurum yöneticisi, zümre başkanı
   Kurum seç → kurumun bütün şubeleri tek tabloda: öğretmen, ders, işlenen ders ve saat, şu anki konu,
   takvime göre geride/ileride, katılım, öğrenci/kontenjan, yedek, ödev teslim oranı, sınav ortalaması.
   Şube seç → konular (kazanım, işlendiği gün, o derse gelmeyenler), öğrenciler (katılım, devamsız
   olduğu konular, ödev, sınav puanları), ödevler, sınavlar, yedek liste.
   Yazma: kontenjan ve ders saati kurum şube yetkilisi; yedek öğrenci şube yetkilisi ya da şubenin
   öğretmeni. Geri kalan her şey salt okunur. Veri SQL 23 RPC'leriyle: takip_ozet, takip_sube,
   takip_sube_ayar, takip_yedek_kaydet, takip_yedek_durum, takip_yedek_al; plan durumu takvim_durumu
   (daTakvim). Kapsam veritabanında süzülür (subeyi_gorur_mu). Öğrenci–öğretmen mesajları burada yok. */

function initTakip() {
  var kok = document.getElementById('tk'), yuk = document.getElementById('tk-yuk');
  var sb, S = { kurum: '', sube: '', kurumlar: [], ozet: null, T: {}, detay: null, sekme: 'konular', form: '' };
  var GUN = ['', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'];
  var DURUM = { yok: 'Gelmedi', izinli: 'İzinli' };
  function hx(s) { return daHx(s); }
  function hata(e) {
    var m = typeof hataMetni === 'function' ? hataMetni(e) : ((e && e.message) || String(e));
    if (/takip_ozet|takip_sube|could not find the function|does not exist/i.test(m)) return 'Ders takibi veritabanı güncellemesinden (23) sonra açılır.';
    return m;
  }
  function tarih(t) { return t ? new Date(String(t).length === 10 ? t + 'T12:00:00' : t).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' }) : '—'; }
  function yuzde(n) { return n == null ? '—' : '%' + n; }
  function bilgi(t) { kok.innerHTML = '<section class="pkart"><h1>Ders takibi</h1><p class="note">' + hx(t) + '</p></section>'; yuk.hidden = true; kok.hidden = false; }
  function rpc(ad, a) { return sb.rpc(ad, a || {}).then(function (r) { if (r.error) throw r.error; return r.data; }); }
  if (!daAcik()) { yuk.textContent = 'Giriş sistemi bu kopyada kapalı.'; return; }

  function adresOku() {
    try { var u = new URLSearchParams(location.search); S.kurum = u.get('kurum') || ''; S.sube = u.get('sube') || ''; } catch (e) {}
  }
  function adresYaz() {
    var q = [];
    if (S.kurum) q.push('kurum=' + encodeURIComponent(S.kurum));
    if (S.sube) q.push('sube=' + encodeURIComponent(S.sube));
    try { history.pushState(null, '', 'takip.html' + (q.length ? '?' + q.join('&') : '')); } catch (e) {}
  }
  window.addEventListener('popstate', function () { adresOku(); git(); });

  daSupa().then(function (s) { sb = s; return daBen(); }).then(function (r) {
    if (!r.ben) { location.replace('giris.html?geri=takip.html'); return; }
    var P = r.profil;
    if (!P || P.durum !== 'aktif' || !daHerhangi(P, ['zumre_gor', 'tum_gor', 'kurum_gor', 'yetki_yonet'])) {
      bilgi('Bu sayfa koordinatör, kurum yöneticisi ve zümre başkanı içindir.'); return;
    }
    return rpc('yon_kurumlar').then(function (k) {
      S.kurumlar = k || [];
      adresOku();
      if (!S.kurum && S.kurumlar.length) S.kurum = S.kurumlar[0].id;
      return git();
    });
  }).catch(function (e) { yuk.textContent = hata(e); });

  function git() {
    var is = Promise.resolve();
    if (S.sube) {
      is = rpc('takip_sube', { p_sube: S.sube }).then(function (d) {
        S.detay = d;
        return daTakvim(sb, [S.sube]).then(function (T) { S.T = Object.assign({}, S.T, T || {}); });
      });
    } else if (S.kurum) {
      S.detay = null;
      is = rpc('takip_ozet', { p_kurum: S.kurum }).then(function (o) {
        S.ozet = o;
        var ids = (o.subeler || []).filter(function (s) { return s.ogretmen && s.ders; }).map(function (s) { return s.id; });
        return daTakvim(sb, ids).then(function (T) { S.T = T || {}; });
      });
    }
    return is.then(ciz).catch(function (e) { bilgi(hata(e)); });
  }

  /* Takvime göre fark: pozitif = geride. */
  function plan(sid, guncelNo) {
    var t = S.T[sid];
    if (!t || t.baslangic_yok || !t.plan_no || guncelNo == null) return null;
    return { plan: t.plan_no, fark: t.plan_no - guncelNo, tatil: t.bu_hafta && t.bu_hafta.durum === 'tatil' ? t.bu_hafta.neden : '', yetmiyor: t.yetmiyor };
  }
  function planRozet(p) {
    if (!p) return '<span class="note">—</span>';
    if (p.fark > 0) return '<span class="rozet red">' + p.fark + ' konu geride</span>';
    if (p.fark < 0) return '<span class="rozet">' + (-p.fark) + ' konu ileride</span>';
    return '<span class="rozet ok">Planda</span>';
  }
  /* Kontenjan önerisi: yeni öğrenci alınmalı mı? */
  function kontenjan(s) {
    if (s.kontenjan == null) return { cls: '', yazi: 'Kontenjan girilmedi' };
    if (s.fazla > 0) return { cls: 'red', yazi: 'Kontenjan ' + s.fazla + ' aşıldı' };
    if (s.bos_yer > 0) return { cls: 'bek', yazi: s.bos_yer + ' yer boş' + (s.yedek ? ', yedekten alınabilir' : ', yeni öğrenci alınabilir') };
    return { cls: 'ok', yazi: 'Dolu' };
  }
  function saatYazi(s) { return s.ders_sayisi + ' ders' + (s.saat != null ? ' · ' + s.saat + ' saat' : ''); }

  function ciz() {
    var h = '';
    if (S.sube && S.detay) h = subeHtml(S.detay);
    else h = ozetHtml();
    kok.innerHTML = h; yuk.hidden = true; kok.hidden = false;
  }

  function kurumSecici() {
    if (S.kurumlar.length < 2) return S.kurumlar.length ? '<span class="rozet">' + hx(S.kurumlar[0].ad) + '</span>' : '';
    return '<label class="msj-sube"><span>Kurum</span><select id="tk-kurum">' + S.kurumlar.map(function (k) {
      return '<option value="' + k.id + '"' + (k.id === S.kurum ? ' selected' : '') + '>' + hx(k.ad) + '</option>'; }).join('') + '</select></label>';
  }

  function ozetHtml() {
    var o = S.ozet || { subeler: [] }, l = (o.subeler || []);
    var h = '<section class="pkart"><div class="pbas"><h1>Ders takibi</h1><span style="flex:1"></span>' + kurumSecici() + '</div>' +
      '<p class="note">Kurumdaki her şubenin dersi, öğretmeni, işlenen ders saati, konu ilerlemesi, katılımı ve kontenjanı. Bir şubeye tıklayınca konular, devamsızlık, ödev, sınav ve yedek liste açılır.</p></section>';
    if (!S.kurumlar.length) return h + '<section class="pkart"><p class="pbos">Görebildiğin bir kurum yok.</p></section>';
    if (!l.length) return h + '<section class="pkart"><p class="pbos">Bu kurumda görebildiğin şube yok.</p></section>';
    var atanmis = l.filter(function (s) { return s.ogretmen && s.ders; });
    var ogr = 0, kont = 0, kontVar = 0, yedek = 0, geride = 0, katT = 0, katN = 0, saat = 0, ders = 0, ogretmen = {};
    l.forEach(function (s) {
      ogr += s.ogrenci; yedek += s.yedek; ders += s.ders_sayisi; saat += s.saat || 0;
      if (s.kontenjan != null) { kont += s.kontenjan; kontVar++; }
      if (s.katilim != null) { katT += s.katilim; katN++; }
      if (s.ogretmen) ogretmen[s.ogretmen.id] = 1;
      var p = plan(s.id, s.guncel_no); if (p && p.fark > 0) geride++;
    });
    h += '<section class="pkart"><div class="tk-kutular">' +
      kutu(atanmis.length + (l.length > atanmis.length ? ' / ' + l.length : ''), 'şube' + (l.length > atanmis.length ? ' (atanmış / toplam)' : '')) +
      kutu(Object.keys(ogretmen).length, 'öğretmen') +
      kutu(ders + (saat ? ' · ' + saat + ' sa' : ''), 'işlenen ders' + (saat ? ' · saat' : '')) +
      kutu(ogr + (kontVar ? ' / ' + kont : ''), 'öğrenci' + (kontVar ? ' / kontenjan' : '')) +
      kutu(katN ? '%' + Math.round(katT / katN) : '—', 'ortalama katılım') +
      kutu(geride, 'plandan geride şube', geride ? 'red' : '') +
      kutu(yedek, 'bekleyen yedek') + '</div></section>';
    h += '<section class="pkart"><h2>Şubeler</h2><div class="tablo-kap"><table class="tablo dn-tablo tk-tablo"><thead><tr>' +
      '<th>Öğretmen</th><th>Şube · Ders</th><th>İşlenen</th><th>Konu</th><th>Plan</th><th>Katılım</th><th>Öğrenci</th><th>Ödev</th><th>Sınav</th></tr></thead><tbody>' +
      l.map(function (s) {
        var p = plan(s.id, s.guncel_no), k = kontenjan(s);
        return '<tr data-sube="' + s.id + '" tabindex="0">' +
          '<td>' + (s.ogretmen ? '<b>' + hx(s.ogretmen.ad) + '</b>' : '<span class="note">Atanmadı</span>') + '</td>' +
          '<td><b>' + hx(s.ad) + '</b><br><small class="note">' + hx(s.ders ? s.ders.ad : 'Ders atanmadı') + (s.ders_gunu ? ' · ' + GUN[s.ders_gunu] : '') + '</small></td>' +
          '<td>' + saatYazi(s) + (s.son_yoklama ? '<br><small class="note">son: ' + tarih(s.son_yoklama) + '</small>' : '') + '</td>' +
          '<td>' + (s.guncel ? s.guncel.no + ' / ' + s.toplam_konu + '<br><small class="note">' + hx(s.guncel.baslik) + '</small>' : '—') + '</td>' +
          '<td>' + planRozet(p) + '</td>' +
          '<td>' + yuzde(s.katilim) + (s.devamsizlik ? '<br><small class="note">' + s.devamsizlik + ' devamsızlık</small>' : '') + '</td>' +
          '<td>' + s.ogrenci + (s.kontenjan != null ? ' / ' + s.kontenjan : '') + (s.ayrilan ? ' <small class="note">(' + s.ayrilan + ' ayrıldı)</small>' : '') +
            '<br><span class="rozet ' + k.cls + '">' + hx(k.yazi) + '</span>' + (s.yedek ? ' <small class="note">' + s.yedek + ' yedek</small>' : '') + '</td>' +
          '<td>' + (s.odev ? s.odev + ' ödev<br><small class="note">teslim ' + yuzde(s.odev_teslim) + '</small>' : '—') + '</td>' +
          '<td>' + (s.sinav ? s.sinav + ' sınav<br><small class="note">ort. ' + (s.sinav_ort == null ? '—' : '%' + Math.round(s.sinav_ort)) + '</small>' : '—') + '</td></tr>';
      }).join('') + '</tbody></table></div>' +
      '<p class="note tk-alt">Plan: akademik takvime göre bu hafta işlenmesi gereken konu ile şubenin şu anki konusu karşılaştırılır. Saat: işlenen ders sayısı × şubenin ders saati (girilmişse).</p></section>';
    return h;
  }
  function kutu(deger, ad, cls) { return '<div class="tk-kutu' + (cls ? ' ' + cls : '') + '"><b>' + hx(deger) + '</b><span>' + hx(ad) + '</span></div>'; }

  function subeHtml(d) {
    var s = d.sube || {}, p = plan(s.id, s.guncel_no), k = kontenjan(s);
    var yol = '<nav class="dn-yol"><a href="#" data-geri>Ders takibi</a> <span aria-hidden="true">›</span> ' +
      (s.kurum ? hx(s.kurum.ad) + ' <span aria-hidden="true">›</span> ' : '') + '<span>' + hx(s.ad) + '</span></nav>';
    var dugme = (d.yazabilir ? '<button type="button" class="btn" data-form="ayar">Kontenjan ve ders saati</button> ' : '') +
      (d.yedek_yazar ? '<button type="button" class="btn primary" data-form="yedek">Yedek öğrenci ekle</button>' : '');
    var h = '<section class="pkart" style="--ac:' + hx(s.ders ? s.ders.renk : '') + '">' + yol +
      '<div class="pbas"><h1>' + hx(s.ad) + (s.ders ? ' · ' + hx(s.ders.ad) : '') + '</h1><span style="flex:1"></span>' + dugme + '</div>' +
      '<div class="dn-ozet"><span>Öğretmen: <b>' + hx(s.ogretmen ? s.ogretmen.ad : 'Atanmadı') + '</b></span>' +
      (s.ders_gunu ? '<span>Ders günü: <b>' + GUN[s.ders_gunu] + '</b></span>' : '') +
      '<span>İşlenen: <b>' + saatYazi(s) + '</b>' + (s.ders_saati ? ' <small class="note">(ders ' + s.ders_saati + ' saat)</small>' : '') + '</span>' +
      '<span>Konu: <b>' + (s.guncel ? s.guncel.no + ' / ' + s.toplam_konu + ' · ' + hx(s.guncel.baslik) : '—') + '</b></span>' +
      '<span>Katılım: <b>' + yuzde(s.katilim) + '</b></span>' +
      '<span>Öğrenci: <b>' + s.ogrenci + (s.kontenjan != null ? ' / ' + s.kontenjan : '') + '</b>' + (s.ayrilan ? ' <small class="note">(' + s.ayrilan + ' ayrıldı)</small>' : '') + '</span></div>' +
      '<div class="tk-durum">' + planRozet(p) + ' <span class="rozet ' + k.cls + '">' + hx(k.yazi) + '</span>' +
      (p && p.tatil ? ' <span class="rozet">Bu hafta ders yok: ' + hx(p.tatil) + '</span>' : '') +
      (p && p.yetmiyor ? ' <span class="rozet red">Dönem sonuna ' + p.yetmiyor + ' konu sığmıyor</span>' : '') +
      (p ? ' <small class="note">Takvime göre bu hafta Oturum ' + p.plan + '.</small>' : '') + '</div>' +
      '<div class="dn-ilerleme" aria-label="Konu ilerlemesi"><i style="width:' + (s.toplam_konu ? Math.round(100 * (s.islenen_konu || 0) / s.toplam_konu) : 0) + '%"></i></div></section>';
    if (S.form === 'ayar') h += ayarForm(s);
    if (S.form === 'yedek' || (S.form && S.form.indexOf('yedek:') === 0)) h += yedekForm(d);
    var sek = [['konular', 'Konular ve kazanımlar'], ['ogrenciler', 'Öğrenciler'], ['anlama', 'Konu kontrolü'], ['ksinav', 'Konu sınavı'], ['odevler', 'Ödevler (' + (d.odevler || []).length + ')'],
      ['sinavlar', 'Sınavlar (' + (d.sinavlar || []).length + ')'], ['yedek', 'Yedek liste (' + (d.yedekler || []).filter(function (y) { return y.durum === 'bekliyor'; }).length + ')']];
    h += '<div class="dn-sekmeler tk-sek">' + sek.map(function (x) { return '<button type="button" data-sekme="' + x[0] + '"' + (S.sekme === x[0] ? ' class="on"' : '') + '>' + hx(x[1]) + '</button>'; }).join('') + '</div>';
    if (S.sekme === 'ogrenciler') h += ogrencilerHtml(d);
    else if (S.sekme === 'odevler') h += odevlerHtml(d);
    else if (S.sekme === 'sinavlar') h += sinavlarHtml(d);
    else if (S.sekme === 'yedek') h += yedekHtml(d);
    else if (S.sekme === 'anlama') h += anlamaHtml(d);
    else if (S.sekme === 'ksinav') h += sinavHtml(d);
    else h += konularHtml(d);
    return h;
  }

  /* Konu kontrolü (SQL 25): öğrencilerin "anladım / anlamadım" geri bildirimi, salt okunur (js/anlama.js). */
  function anlamaHtml(d) {
    var id = (d.sube || {}).id;
    setTimeout(function () {
      if (typeof daAnlamaRapor !== 'function') return;
      Promise.all([daAnlamaIcerik().catch(function () { return {}; }), sb.rpc('ogt_anlama_sube', { p_sube: id })]).then(function (a) {
        var el = document.getElementById('tk-anl'), r = a[1];
        if (!el || el.getAttribute('data-sube') !== id) return;
        if (r.error) {
          el.innerHTML = (r.error.code === 'PGRST202' || /Could not find the function/i.test(r.error.message || ''))
            ? '<p class="note">Konu kontrolü veritabanı güncellemesinden (SQL 25) sonra açılır.</p>' : '<p class="hmsg hata">' + hx(r.error.message || '') + '</p>';
          return;
        }
        el.innerHTML = daAnlamaRapor(r.data, a[0]);
      }).catch(function (e) { var el = document.getElementById('tk-anl'); if (el) el.innerHTML = '<p class="hmsg hata">' + hx((e && e.message) || e) + '</p>'; });
    }, 0);
    return '<section class="pkart"><h2>Konu kontrolü</h2><div id="tk-anl" data-sube="' + hx(id) + '"><p class="pbos">Yükleniyor…</p></div></section>';
  }

  /* Konu sınavı (SQL 28): Kahoot gibi sınavın ilk deneme yüzdesi (anlama oranı), salt okunur (js/sinav.js). */
  function sinavHtml(d) {
    var id = (d.sube || {}).id;
    setTimeout(function () {
      if (typeof daSinavRapor !== 'function') return;
      Promise.all([daSinavIcerik(), sb.rpc('ogt_sinav_sube', { p_sube: id }), sb.rpc('ogt_sinav_var')]).then(function (a) {
        var el = document.getElementById('tk-ks'), r = a[1];
        if (!el || el.getAttribute('data-sube') !== id) return;
        if (r.error) {
          el.innerHTML = (r.error.code === 'PGRST202' || /Could not find the function/i.test(r.error.message || ''))
            ? '<p class="note">Konu sınavı veritabanı güncellemesinden (SQL 28) sonra açılır.</p>' : '<p class="hmsg hata">' + hx(r.error.message || '') + '</p>';
          return;
        }
        el.innerHTML = daSinavRapor(r.data, a[0], { hazir: a[2].error ? null : a[2].data });
      }).catch(function (e) { var el = document.getElementById('tk-ks'); if (el) el.innerHTML = '<p class="hmsg hata">' + hx((e && e.message) || e) + '</p>'; });
    }, 0);
    return '<section class="pkart"><h2>Konu sınavı</h2><div id="tk-ks" data-sube="' + hx(id) + '"><p class="pbos">Yükleniyor…</p></div></section>';
  }

  function konularHtml(d) {
    var l = d.konular || [], g = (d.sube || {}).guncel_no;
    if (!l.length) return '<section class="pkart"><p class="pbos">Şubeye ders atanmadı.</p></section>';
    return '<section class="pkart"><h2>Konular ve kazanımlar</h2><p class="note">Her konunun kazanımı, işlendiği gün, o derse katılan ve gelmeyen öğrenciler. Kazanım ortalaması öğretmenin girdiği seviyelerdir (1 gelişiyor, 2 bildi, 3 çok iyi).</p>' +
      '<div class="tablo-kap"><table class="tablo tk-konu"><thead><tr><th>#</th><th>Konu ve kazanım</th><th>İşlendi</th><th>Katılan</th><th>Gelmeyen</th><th>Kazanım</th></tr></thead><tbody>' +
      l.map(function (k) {
        var isl = (k.tarihler || []).length > 0;
        return '<tr class="' + (isl ? 'ok' : 'bekl') + (g === k.no ? ' simdi' : '') + '"><td><b>' + k.no + '</b></td>' +
          '<td><b>' + hx(k.baslik) + '</b>' + (g === k.no ? ' <span class="rozet">şu an</span>' : '') + (k.kazanim ? '<br><small class="note">' + hx(k.kazanim) + '</small>' : '') + '</td>' +
          '<td>' + (isl ? k.tarihler.map(tarih).join(', ') : '<span class="note">—</span>') + '</td>' +
          '<td>' + (isl ? k.gelen : '') + '</td>' +
          '<td>' + ((k.gelmeyen || []).length ? k.gelmeyen.map(function (x) { return '<span class="tk-ad" title="' + hx(DURUM[x.durum] || x.durum) + '">' + hx(x.ad) + (x.durum === 'izinli' ? ' (izinli)' : '') + '</span>'; }).join(', ') : (isl ? '<span class="note">herkes geldi</span>' : '')) + '</td>' +
          '<td>' + (k.kazanim_ort != null ? k.kazanim_ort : '') + '</td></tr>';
      }).join('') + '</tbody></table></div></section>';
  }

  function ogrencilerHtml(d) {
    var l = d.ogrenciler || [], sn = d.sinavlar || [];
    if (!l.length) return '<section class="pkart"><p class="pbos">Şubede öğrenci yok.</p></section>';
    return '<section class="pkart"><h2>Öğrenciler</h2><p class="note">Katılım, devamsız olduğu konular, ödev ve sınav puanları. Öğrenciye tıklayınca bütün kaydı (yoklama geçmişi, projeler) açılır.</p>' +
      '<div class="tablo-kap"><table class="tablo dn-tablo"><thead><tr><th>Öğrenci</th><th>Katılım</th><th>Devamsız olduğu konular</th><th>Ödev</th>' +
      sn.map(function (x) { return '<th title="' + hx(x.ad) + '">' + hx(x.ad.length > 14 ? x.ad.slice(0, 13) + '…' : x.ad) + '<br><small class="note">/' + Number(x.en_yuksek) + '</small></th>'; }).join('') + '</tr></thead><tbody>' +
      l.map(function (g) {
        var dv = g.devamsiz || [];
        return '<tr data-ogrenci="' + g.id + '" tabindex="0"' + (g.aktif ? '' : ' class="pasif"') + '><td><b>' + hx(g.ad) + '</b>' + (g.aktif ? '' : ' <small class="note">(ayrıldı)</small>') + '</td>' +
          '<td>' + yuzde(g.katilim) + '</td>' +
          '<td>' + (dv.length ? dv.map(function (x) { return '<span class="tk-ad" title="' + hx(tarih(x.tarih)) + '">' + (x.no ? x.no + '. ' + hx(x.baslik) : tarih(x.tarih)) + (x.durum === 'izinli' ? ' (izinli)' : '') + '</span>'; }).join(', ') : '<span class="note">yok</span>') + '</td>' +
          '<td>' + g.odev_teslim + ((d.odevler || []).length ? ' / ' + d.odevler.length : '') + (g.odev_tamam ? ' <small class="note">(' + g.odev_tamam + ' tamam)</small>' : '') + '</td>' +
          sn.map(function (x) {
            var p = (g.puanlar || {})[x.id];
            return '<td>' + (!p ? '<span class="note">—</span>' : p.girmedi ? '<span class="note">girmedi</span>' : '<b>' + Number(p.puan) + '</b>') + '</td>';
          }).join('') + '</tr>';
      }).join('') + '</tbody></table></div></section>';
  }

  function odevlerHtml(d) {
    var l = d.odevler || [], n = (d.sube || {}).ogrenci || 0;
    if (!l.length) return '<section class="pkart"><p class="pbos">Bu şubede açık ödev yok.</p></section>';
    return '<section class="pkart"><h2>Ödevler</h2><div class="tablo-kap"><table class="tablo"><thead><tr><th>Ödev</th><th>Verildi</th><th>Son gün</th><th>Teslim</th><th>Tamam</th><th>Bakılacak</th></tr></thead><tbody>' +
      l.map(function (o) {
        return '<tr><td><b>' + hx(o.baslik) + '</b></td><td>' + tarih(o.olusturma) + '</td><td>' + tarih(o.son_tarih) + '</td>' +
          '<td>' + o.teslim + ' / ' + n + '</td><td>' + o.tamam + '</td><td>' + (o.bekleyen ? '<span class="rozet bek">' + o.bekleyen + '</span>' : '0') + '</td></tr>';
      }).join('') + '</tbody></table></div></section>';
  }

  function sinavlarHtml(d) {
    var l = d.sinavlar || [];
    var not = d.sinav_yazar ? 'Sınavı ve puanları <a href="odevler.html?sube=' + encodeURIComponent(d.sube.id) + '&sekme=sinav">Ödev ve sınav</a> sayfasından girersin.' : 'Sınavları ve puanları şubenin öğretmeni girer.';
    if (!l.length) return '<section class="pkart"><h2>Sınavlar</h2><p class="pbos">Bu şubede sınav yok. ' + not + '</p></section>';
    return '<section class="pkart"><h2>Sınavlar</h2><p class="note">' + not + ' Öğrenci puanları Öğrenciler sekmesindedir.</p><div class="tablo-kap"><table class="tablo"><thead><tr><th>Sınav</th><th>Tarih</th><th>Konu</th><th>En yüksek</th><th>Giren</th><th>Girmeyen</th><th>Ortalama</th></tr></thead><tbody>' +
      l.map(function (x) {
        return '<tr><td><b>' + hx(x.ad) + '</b></td><td>' + tarih(x.tarih) + '</td><td>' + hx(x.konu || '—') + '</td><td>' + Number(x.en_yuksek) + '</td>' +
          '<td>' + x.giren + '</td><td>' + x.girmeyen + '</td><td>' + (x.ort == null ? '—' : '%' + Math.round(x.ort)) + '</td></tr>';
      }).join('') + '</tbody></table></div></section>';
  }

  function yedekHtml(d) {
    var l = d.yedekler || [], s = d.sube || {};
    var ust = '<p class="note">Şube dolunca başvuranlar buraya yazılır. Yer açılınca <b>Şubeye al</b> ile öğrenci kaydı açılır (kod ve PIN kendiliğinden verilir, giriş kartı Şubeler sayfasından alınır).' +
      (d.yedek_yazar ? '' : ' Yedek ekleme kurumun şube yetkilisi ya da şubenin öğretmeni içindir.') + '</p>';
    if (!l.length) return '<section class="pkart"><h2>Yedek liste</h2>' + ust + '<p class="pbos">Bekleyen yedek öğrenci yok.</p></section>';
    var DUR = { bekliyor: ['bek', 'Bekliyor'], alindi: ['ok', 'Şubeye alındı'], vazgecti: ['', 'Vazgeçti'] };
    var sira = 0;
    return '<section class="pkart"><h2>Yedek liste</h2>' + ust + '<div class="tablo-kap"><table class="tablo"><thead><tr><th>Sıra</th><th>Ad soyad</th>' +
      (d.yedek_yazar ? '<th>Doğum</th><th>Veli tel</th>' : '') + '<th>Not</th><th>Eklendi</th><th>Durum</th>' + (d.yedek_yazar ? '<th></th>' : '') + '</tr></thead><tbody>' +
      l.map(function (y) {
        var dr = DUR[y.durum] || ['', y.durum], bek = y.durum === 'bekliyor';
        return '<tr data-yedek="' + y.id + '"' + (bek ? '' : ' class="pasif"') + '><td>' + (bek ? ++sira : '') + '</td><td><b>' + hx(y.ad) + '</b></td>' +
          (d.yedek_yazar ? '<td>' + tarih(y.dogum_tarihi) + '</td><td>' + hx(y.veli_telefon || '—') + '</td>' : '') +
          '<td>' + hx(y.notlar || '') + '</td><td>' + tarih(y.olusturma) + '</td><td><span class="rozet ' + dr[0] + '">' + dr[1] + '</span></td>' +
          (d.yedek_yazar ? '<td class="tk-is">' + (bek ? '<button type="button" class="btn primary" data-al="' + y.id + '">Şubeye al</button> <button type="button" class="btn" data-form="yedek:' + y.id + '">Düzenle</button> <button type="button" class="btn" data-ydurum="vazgecti" data-id="' + y.id + '">Vazgeçti</button>'
            : y.durum === 'vazgecti' ? '<button type="button" class="btn" data-ydurum="bekliyor" data-id="' + y.id + '">Listeye geri al</button>' : '') + '</td>' : '') + '</tr>';
      }).join('') + '</tbody></table></div>' +
      (s.kontenjan != null && s.bos_yer === 0 ? '<p class="note">Şube şu an dolu (' + s.ogrenci + ' / ' + s.kontenjan + '). Yine de alabilirsin; kontenjan aşılmış görünür.</p>' : '') + '</section>';
  }

  function ayarForm(s) {
    return '<section class="pkart"><h2>Kontenjan ve ders saati</h2><form id="tk-ayar" class="is-form tk-form">' +
      '<label><span>Kontenjan (öğrenci)</span><input id="tk-kon" type="number" min="1" max="200" value="' + (s.kontenjan == null ? '' : s.kontenjan) + '" placeholder="Örnek: 20"></label>' +
      '<label><span>Bir ders kaç ders saati</span><input id="tk-saat" type="number" min="1" max="10" value="' + (s.ders_saati == null ? '' : s.ders_saati) + '" placeholder="Örnek: 2"></label>' +
      '<p class="note">Boş bırakılırsa "girilmedi" görünür. İşlenen saat = işlenen ders × ders saati.</p>' +
      '<div class="ad-duzen"><button class="btn primary" type="submit">Kaydet</button> <button class="btn" type="button" data-vazgec>Vazgeç</button> <span class="note" id="tk-not"></span></div></form></section>';
  }
  function yedekForm(d) {
    var id = S.form.indexOf('yedek:') === 0 ? S.form.slice(6) : '';
    var y = id ? (d.yedekler || []).find(function (x) { return x.id === id; }) || {} : {};
    return '<section class="pkart"><h2>' + (id ? 'Yedek öğrenciyi düzenle' : 'Yedek öğrenci ekle') + '</h2><form id="tk-yedek" class="is-form tk-form" data-id="' + hx(id) + '">' +
      '<label><span>Ad soyad</span><input id="ty-ad" maxlength="80" required value="' + hx(y.ad || '') + '"></label>' +
      '<label><span>Doğum tarihi (isteğe bağlı)</span><input id="ty-dg" type="date" value="' + hx(y.dogum_tarihi || '') + '"></label>' +
      '<label><span>Veli telefonu (isteğe bağlı)</span><input id="ty-tel" type="text" maxlength="25" value="' + hx(y.veli_telefon || '') + '" placeholder="05xx xxx xx xx"></label>' +
      '<label><span>Not (isteğe bağlı)</span><input id="ty-not" type="text" maxlength="500" value="' + hx(y.notlar || '') + '" placeholder="Örnek: kardeşi bu şubede"></label>' +
      '<p class="note">Veli telefonu ve doğum tarihi yalnız yedek ekleyebilenlere görünür (KVKK).</p>' +
      '<div class="ad-duzen"><button class="btn primary" type="submit">Kaydet</button> <button class="btn" type="button" data-vazgec>Vazgeç</button> <span class="note" id="tk-not"></span></div></form></section>';
  }

  function yenile() { return rpc('takip_sube', { p_sube: S.sube }).then(function (d) { S.detay = d; ciz(); }); }

  kok.addEventListener('change', function (e) {
    if (e.target.id === 'tk-kurum') { S.kurum = e.target.value; S.sube = ''; adresYaz(); git(); }
  });
  kok.addEventListener('click', function (e) {
    if (e.target.closest('[data-geri]')) { e.preventDefault(); S.sube = ''; S.form = ''; adresYaz(); git(); return; }
    var b = e.target.closest('button');
    if (b && b.dataset.sekme) { S.sekme = b.dataset.sekme; ciz(); return; }
    if (b && b.dataset.form) { S.form = b.dataset.form; if (S.form.indexOf('yedek') === 0) S.sekme = 'yedek'; ciz(); var f = kok.querySelector('.tk-form input'); if (f) f.focus(); return; }
    if (b && b.hasAttribute('data-vazgec')) { S.form = ''; ciz(); return; }
    if (b && b.dataset.al) {
      var y = (S.detay.yedekler || []).find(function (x) { return x.id === b.dataset.al; }) || {};
      if (!confirm((y.ad || 'Bu öğrenci') + ' şubeye öğrenci olarak eklenecek. Devam edilsin mi?')) return;
      b.disabled = true;
      rpc('takip_yedek_al', { p_id: b.dataset.al }).then(function (r) { alert((y.ad || 'Öğrenci') + ' şubeye alındı (kod ' + r.etiket + '). Giriş kartını Şubeler sayfasından alabilirsin.'); return yenile(); })
        .catch(function (er) { b.disabled = false; alert(hata(er)); });
      return;
    }
    if (b && b.dataset.ydurum) {
      b.disabled = true;
      rpc('takip_yedek_durum', { p_id: b.dataset.id, p_durum: b.dataset.ydurum }).then(yenile).catch(function (er) { b.disabled = false; alert(hata(er)); });
      return;
    }
    var g = e.target.closest('tr[data-ogrenci]');
    if (g) { location.href = 'ogretmenler.html?ogrenci=' + encodeURIComponent(g.dataset.ogrenci); return; }
    var s = e.target.closest('tr[data-sube]');
    if (s) { S.sube = s.dataset.sube; S.sekme = 'konular'; S.form = ''; adresYaz(); git(); window.scrollTo(0, 0); }
  });
  kok.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && e.target.matches('tr[data-sube], tr[data-ogrenci]')) e.target.click();
  });
  kok.addEventListener('submit', function (e) {
    var f = e.target; if (f.id !== 'tk-ayar' && f.id !== 'tk-yedek') return;
    e.preventDefault();
    var n = document.getElementById('tk-not'); n.textContent = 'Kaydediliyor…';
    function sayi(id) { var v = document.getElementById(id).value; return v === '' ? null : Number(v); }
    var is = f.id === 'tk-ayar'
      ? rpc('takip_sube_ayar', { p_sube: S.sube, p_kontenjan: sayi('tk-kon'), p_ders_saati: sayi('tk-saat') })
      : rpc('takip_yedek_kaydet', { p_id: f.dataset.id || null, p_sube: S.sube, p_ad: document.getElementById('ty-ad').value,
          p_dogum: document.getElementById('ty-dg').value || null, p_tel: document.getElementById('ty-tel').value || null, p_not: document.getElementById('ty-not').value || null });
    is.then(function () { S.form = ''; return yenile(); }).catch(function (er) { n.textContent = hata(er); });
  });
}
