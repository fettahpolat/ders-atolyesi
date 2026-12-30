/* Ders Atölyesi · Bu konunun işleri (docs/MIMARI.md 6.83)
   Sayfanın en altında, seçili konu için dört düğme: konu, kazanım ve etkinliği kopyalayıp kurumun ders takip Excel'ini (SQL 90)
   yeni sekmede açar; yoklamayı ve öğrenci değerlendirmesini sayfadan çıkmadan pencerede açar; konuyu işlendi yapar.
   İki yerde durur: Derslerim › ders planı (js/plan.js, konu seçilir) ve konunun kendi sayfası (daKonuIsSayfa, şube seçilir).
   Yalnız öğretmen rolünde ve kendi şubesinde çizilir. Yoklama ve değerlendirme ekranı yeniden yazılmadı: pencerede
   sinif.html?pencere=1 açılır (js/site.js daGomme). Asıl izinler veritabanındadır. */

/* o: {sb, P, sube: id, subeler: [{id, ad}], konu: anahtar, konular: [{id, no, baslik, etiket}], yenile: işlendi olunca (isteğe bağlı), bas: ilk ileti}
   konu.id yoksa (kurumun ek haftası) yalnız adı kopyalanır. */
function daKonuIs(el, o) {
  var hx = daHx, sb = o.sb, url = {}, nb = {}, sira = 0, D = null;
  var S = { sube: o.sube, konu: o.konu };
  function sec(q) { return q.then(function (r) { if (r.error) throw r.error; return r.data; }); }
  function konu() { return o.konular.find(function (k) { return k.anahtar === S.konu; }) || o.konular[0]; }
  function duz(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }
  function trT(t) { var p = String(t).slice(0, 10).split('-'); return p[2] + '.' + p[1] + '.' + p[0]; }
  /* Excel'de yan yana iki hücre: "İşlenen konu" ve "Kazanım / Etkinlik" */
  function yazi(k, n) { return duz(k.baslik) + (n ? '\t' + 'Kazanım: ' + duz(n.kazanim) + (n.etkinlik ? ' Etkinlik: ' + duz(n.etkinlik) : '') : ''); }

  function getir(ileti) {
    var bu = ++sira, k = konu(), s = S.sube;
    return Promise.all([
      s in url ? url[s] : sb.rpc('sube_takip_dosyasi', { p_sube: s }).then(function (r) { return (url[s] = r.error ? undefined : r.data || ''); }, function () { return undefined; }), // undefined: 90 canlı değil
      !k.id ? null : k.id in nb ? nb[k.id] : sec(sb.from('oturumlar').select('id, notebook:icerik->notebook').eq('id', k.id)).then(function (r) {
        var x = r[0] || {}, n = x.notebook || (x.icerik || {}).notebook; return (nb[k.id] = n && n.kazanim ? n : null); }, function () { return null; }),
      !k.id ? null : sec(sb.from('yoklamalar').select('id, tarih, islendi').eq('sube_id', s).eq('oturum_id', k.id).order('tarih', { ascending: false }))
    ]).then(function (a) { if (bu === sira) { D = { url: a[0], nb: a[1], yok: a[2] && a[2][0] || null }; ciz(ileti); } },
      function (e) { if (bu === sira) { D = null; ciz((e && e.message) || 'Bilgiler okunamadı.', true); } });
  }

  function ciz(ileti, kotu) {
    var k = konu(), P = o.P, d = D || {}, odak = el.contains(document.activeElement) && document.activeElement.dataset.ki;
    var y = d.yok, yy = daYetki(P, 'yoklama_al'), kz = daYetki(P, 'kazanim_gir'), ds = D ? '' : ' disabled';
    el.innerHTML = '<h2>Bu konunun işleri</h2><div class="kni-sec">' +
      (o.konular.length > 1 ? '<label>Konu<select data-ki="konu">' + o.konular.map(function (x) { return '<option value="' + hx(x.anahtar) + '"' + (x === k ? ' selected' : '') + '>' + hx(x.etiket) + '</option>'; }).join('') + '</select></label>' : '') +
      (o.subeler.length > 1 ? '<label>Şube<select data-ki="sube">' + o.subeler.map(function (x) { return '<option value="' + hx(x.id) + '"' + (x.id === S.sube ? ' selected' : '') + '>' + hx(x.ad) + '</option>'; }).join('') + '</select></label>' : '') + '</div>' +
      '<p class="kni-konu">' + (k.no ? '<span>Oturum ' + k.no + '</span> ' : '') + hx(k.baslik) + '</p>' +
      '<div class="kni-dug">' +
      (d.url ? '<a class="btn primary" data-ki="excel" href="' + hx(d.url) + '" target="_blank" rel="noopener noreferrer">Kopyala ve Excel’i aç</a>'
        : '<button type="button" class="btn primary" data-ki="kopya"' + ds + '>Konu, kazanım ve etkinliği kopyala</button>') +
      (k.id && yy ? '<button type="button" class="btn" data-ki="yok"' + ds + '>' + (y ? 'Yoklamayı aç' : 'Yoklama al') + '</button>' : '') +
      (k.id && kz ? '<button type="button" class="btn" data-ki="kaz"' + ds + '>Öğrencileri değerlendir</button>' : '') +
      (k.id && yy ? (y && y.islendi ? '<span class="kni-ok">Konu işlendi ✓</span>' : '<button type="button" class="btn" data-ki="islendi"' + ds + '>Konuyu işlendi yap</button>') : '') + '</div>' +
      '<p class="kni-msg' + (kotu ? ' hata' : '') + '" role="status">' + hx(ileti || '') + '</p>' +
      (D ? '<ul class="kni-not">' + (d.url ? '<li>Excel’de “İşlenen konu” hücresine yapıştır; kazanım ve etkinlik yanındaki hücreye kendiliğinden yazılır.</li>'
          : d.url === '' ? '<li>Bu kurumun Excel bağlantısı henüz girilmedi. Zümre başkanı Profilim sayfasından ekleyince dosya buradan açılır.</li>' : '') +
        (!k.id ? '<li>Bu, müfredata eklenmiş bir hafta; yalnız adı kopyalanır. Yoklamasını Sınıflarım’dan al.</li>' : !d.nb ? '<li>Bu konunun kazanım ve etkinlik metni henüz hazır değil, yalnız konu adı kopyalanır.</li>' : '') +
        (y ? '<li>Yoklama ' + trT(y.tarih) + ' tarihinde alındı.</li>' : k.id ? '<li>Bu konunun yoklaması henüz alınmadı.</li>' : '') + '</ul>' +
        '<details><summary>Kopyalanacak yazı</summary><textarea readonly rows="5" aria-label="Kopyalanacak yazı">' + hx(yazi(k, d.nb)) + '</textarea></details>' : '');
    if (odak) { var e = el.querySelector('[data-ki="' + odak + '"]'); if (e) e.focus(); }
  }
  function mesaj(t, kotu) { var m = el.querySelector('.kni-msg'); if (m) { m.textContent = t; m.className = 'kni-msg' + (kotu ? ' hata' : ''); } }

  /* Kopyalama sekme açılmadan biter: yeni sekme öne geçince tarayıcı panoya yazdırmaz. Sekmeyi bağlantının kendisi açar, telefonda engellenmez. */
  function kopyala(t) {
    var a = document.createElement('textarea'), once = document.activeElement, ok = false;
    function yaz(e) { if (e.clipboardData) { e.clipboardData.setData('text/plain', t); e.preventDefault(); } }
    a.value = t; a.readOnly = true; a.className = 'kni-gizli'; document.body.appendChild(a); a.select(); a.setSelectionRange(0, t.length);
    document.addEventListener('copy', yaz);
    try { ok = document.execCommand('copy'); } catch (e) {}
    document.removeEventListener('copy', yaz); a.remove(); if (once && once.focus) once.focus({ preventScroll: true });
    if (ok) return Promise.resolve(true);
    return navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(t).then(function () { return true; }, function () { return false; }) : Promise.resolve(false);
  }
  function kopyaSonuc(ok, acildi) {
    if (ok) mesaj(acildi ? 'Kopyalandı, Excel yeni sekmede açıldı. Orada hücreye tıklayıp yapıştır.' : 'Kopyalandı.');
    else { mesaj('Tarayıcı kopyalamaya izin vermedi. Aşağıdaki yazıyı seçip kendin kopyala.', true); el.querySelector('details').open = true; el.querySelector('textarea').select(); }
  }
  function ac(sekme) {
    var k = konu(), s = o.subeler.find(function (x) { return x.id === S.sube; }) || {};
    daIsPencere((sekme === 'yok' ? 'Yoklama' : 'Öğrencileri değerlendir') + (s.ad ? ' · ' + s.ad : ''),
      daKok() + 'sinif.html?pencere=1&sube=' + encodeURIComponent(S.sube) + '&sekme=' + sekme + '&konu=' + encodeURIComponent(k.id), function (degisti) { if (degisti) bitti(); });
  }
  function bitti(ileti) { return o.yenile ? o.yenile(S.konu, ileti) : getir(ileti); }
  /* Yoklaması olan kaydı işlendi yapar; şube, veritabanındaki kuralla (ders_bitti, 26) sıradaki konuya geçer */
  function islendi(b) {
    var k = konu(), y = D.yok, sb1 = S.sube;
    if (!y) { mesaj('Önce bu konunun yoklamasını al. Kaydettikten sonra konuyu işlendi yapabilirsin.', true); ac('yok'); return; }
    if (!confirm('“' + k.baslik + '” işlendi yapılsın mı?\n\nŞube sıradaki konuya geçer.')) return;
    b.disabled = true; mesaj('Kaydediliyor…');
    sec(sb.from('yoklama_kayit').select('ogrenci_id, durum, katilim').eq('yoklama_id', y.id)).then(function (l) {
      var kay = l.map(function (x) { return { ogrenci_id: x.ogrenci_id, durum: x.durum, katilim: x.katilim }; });
      return (kay.length ? Promise.resolve() : sec(sb.from('yoklamalar').update({ islendi: true }).eq('id', y.id).select('id')).then(function (r) { if (!r.length) throw new Error('Bu ders kaydını değiştirme yetkin yok.'); }))
        .then(function () { return sec(sb.rpc('ders_bitti', { p_sube: sb1, p_tarih: y.tarih, p_oturum: k.id, p_kayit: kay, p_kazanim: [], p_islendi: true })); });
    }).then(function (r) { return bitti('Konu işlendi.' + (r && r.ilerledi ? ' Şube Oturum ' + r.sonraki_no + ' konusuna geçti.' : '')); },
      function (e) { b.disabled = false; mesaj((e && e.message) || 'Kaydedilemedi.', true); });
  }

  el.onchange = function (e) {
    var n = e.target.dataset.ki; if (n !== 'konu' && n !== 'sube') return;
    S[n] = e.target.value; D = null; ciz(); getir();
  };
  el.onclick = function (e) {
    var b = e.target.closest('a[data-ki],button[data-ki]'); if (!b || b.disabled || !D) return;
    var n = b.dataset.ki;
    if (n === 'excel') kopyala(yazi(konu(), D.nb)).then(function (ok) { kopyaSonuc(ok, true); });
    else if (n === 'kopya') kopyala(yazi(konu(), D.nb)).then(function (ok) { kopyaSonuc(ok); });
    else if (n === 'yok' || n === 'kaz') ac(n);
    else if (n === 'islendi') islendi(b);
  };
  el.hidden = false; ciz(o.bas); return getir(o.bas);
}

/* Sayfanın üstünde açılan pencere; içinde sitenin başka bir sayfası (?pencere=1) durur. Telefonun geri tuşu da kapatır.
   kapaninca(degisti): içeride bir şey kaydedildi mi (js/sinif.js 'sn-kaydedildi' olayı) */
function daIsPencere(baslik, adres, kapaninca) {
  var once = document.activeElement, kirli = false, degisti = false, acik = true;
  var d = document.createElement('div'); d.className = 'kni-ort';
  d.innerHTML = '<div class="kni-pen" role="dialog" aria-modal="true" aria-labelledby="kni-b"><div class="kni-ust"><h2 id="kni-b">' + daHx(baslik) + '</h2><button type="button" class="btn" data-kapat="1">Kapat</button></div>' +
    '<iframe title="' + daHx(baslik) + '"></iframe></div>';
  var f = d.querySelector('iframe'); f.src = adres;
  f.addEventListener('load', function () {
    var w; try { w = f.contentWindow.document; } catch (e) { return; }
    w.addEventListener('change', function (e) { if (e.target.matches('input[type=radio],select[data-katilim]')) kirli = true; });
    w.addEventListener('click', function (e) { if (e.target.closest('[data-a="herkes-var"],[data-a="giris-var"]')) kirli = true; });
    w.addEventListener('sn-kaydedildi', function () { kirli = false; degisti = true; });
    w.addEventListener('keydown', tus);
  });
  function tus(e) { if (e.key === 'Escape') { e.preventDefault(); history.back(); } }
  function geri() { // geri tuşu, Esc ve Kapat buraya düşer
    if (!acik) return;
    if (kirli && !confirm('Kaydetmediğin işaretler var. Yine de kapatılsın mı?')) { history.pushState({ kni: 1 }, ''); return; }
    acik = false; window.removeEventListener('popstate', geri); document.removeEventListener('keydown', tus);
    d.remove(); document.documentElement.classList.remove('kni-acik');
    if (once && document.contains(once)) once.focus({ preventScroll: true });
    if (kapaninca) kapaninca(degisti);
  }
  d.addEventListener('click', function (e) { if (e.target === d || e.target.closest('[data-kapat]')) history.back(); });
  document.addEventListener('keydown', tus); window.addEventListener('popstate', geri);
  history.pushState({ kni: 1 }, '');
  document.documentElement.classList.add('kni-acik'); document.body.appendChild(d); d.querySelector('[data-kapat]').focus();
}

/* Konunun kendi sayfası: <section id="konu-is" data-konu="tasarim-12" hidden>. Öğretmenin bu derste, seçili kurumda şubesi yoksa boş kalır. */
function daKonuIsSayfa() {
  var el = document.getElementById('konu-is'), kod = el && el.dataset.konu;
  if (!el || el.dataset.kuruldu) return;
  el.dataset.kuruldu = '1';
  function basla() {
    var P = DA.profil; if (!DA.ben || !daKurumRolu(P) || daGorunumAktif()) return;
    var istek = new URLSearchParams(location.search).get('sube') || '', sb;
    daSupa().then(function (s) { sb = s; return sb.from('oturumlar').select('id, no, kod, baslik, ders_id').eq('kod', kod).maybeSingle(); }).then(function (r) {
      var k = r.data; if (!k) return;
      return Promise.all([sb.from('subeler').select('id, ad, kurum_id, guncel_oturum_id').eq('ogretmen_id', P.id).eq('ders_id', k.ders_id).order('ad'), daKurumGetir(P)]).then(function (a) {
        var l = daKurumSuz(a[1], P, a[0].data || [], istek); if (!l.length) return;
        var s = l.find(function (x) { return x.id === istek; }) || l.find(function (x) { return x.guncel_oturum_id === k.id; }) || l[0];
        return daKonuIs(el, { sb: sb, P: P, sube: s.id, subeler: l, konu: k.id, konular: [{ anahtar: k.id, id: k.id, no: k.no, baslik: k.baslik }] });
      });
    }).catch(function () {});
  }
  if (DA.hazir) basla(); else document.addEventListener('dahazir', basla, { once: true });
}
