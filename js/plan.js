/* Ders Atölyesi · Ders planı (dersplan.html?sube=ID ya da ?ders=KOD)
   Öğretmen sol menüde "Derslerim"e tıklar: önce kurum, sonra ders seçer, sonra bu sayfa dersin planını açar.
   Akademik takvime göre: bu hafta hangi oturum, hangi gün ve tarihte anlatılacak, gelecek hafta hangi konu,
   ve o şubenin bütün dönem takvimi (haftalar + tatiller + telafi günleri). Hesap veritabanındaki takvim_durumu (SQL 13, 20;
   docs/MIMARI.md §5.5) ile yapılır; yeni tablo yoktur. Veri, kişinin kendi satır kurallarıyla okunur. */

/* Takvim, haftanın konusunu ders haftalarını sayarak bulur; şube tatili telafi edip öne geçtiyse ya da geride kaldıysa bu sayı
   sınıftaki konu değildir (6.11). Burada tarihler takvimden, konular şubeden gelir: yoklaması olan derste yoklamanın konusu,
   bu haftadan sonra şubenin şu anki konusu ve ardından sırayla gelenler. Kaydı olmayan geçmiş hafta iki kayıt arasındaysa öncekinden
   sırayla sürer, değilse takvimdeki gibi kalır. ilerde: bu haftanın konusu takvimden kaç oturum önde (eksi: geride).
   Hiç konu işlenmemişse ya da şu anki konu yoksa takvim olduğu gibi döner. T değişmez, kopyası döner.
   T: takvim_durumu, O: dersin oturumları, Y: yoklamalar ve yoklamasız işlenen konular (SQL 100) {tarih, oturum_id, islendi}, guncel: oturum id,
   muf: sube_mufredat_haftalari (yalnız T.mufredat ise), bugun: 'YYYY-AA-GG'. Deneme: scripts/ilerleyen-plan.js */
function daIlerleyenPlan(T, O, Y, guncel, muf, bugun) {
  var L = T && T.mufredat ? muf || [] : O.map(function (o) { return { no: o.no, oturum_id: o.id }; });
  var sira = function (id) { return L.findIndex(function (x) { return x.oturum_id && x.oturum_id === id; }); };
  var kay = (Y || []).filter(function (y) { return y.oturum_id && sira(y.oturum_id) >= 0; }), g = guncel ? sira(guncel) : -1;
  if (!T || !T.haftalar || g < 0 || !kay.some(function (y) { return y.islendi; })) return T;
  function pzt(t) { var d = new Date(t + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 6) % 7); return d.toISOString().slice(0, 10); }
  // Haftanın ders günleri, her gün o gün işlenen konuların sırası; işlendi denen yoksa yoklaması alınanlar
  var hafta = {};
  kay.map(function (y) { return y.tarih; }).sort().filter(function (t, i, l) { return l.indexOf(t) === i; }).forEach(function (t) {
    var l = kay.filter(function (y) { return y.tarih === t; }), i = l.filter(function (y) { return y.islendi; });
    (hafta[pzt(t)] = hafta[pzt(t)] || []).push((i.length ? i : l).map(function (y) { return sira(y.oturum_id); }));
  });
  var haftalar = Object.keys(hafta).sort(), oncesi = -1; // oncesi: son geçmiş dersin konusu
  var bu = pzt(bugun), p = -1, bos = 0, son = '', kacinci = 0, bitis = null, H = T.haftalar;
  function yaz(h, l) { // l: konuların listedeki yeri
    var x = L[l[l.length - 1]], y = Object.assign({}, h, { no: x ? x.no : null, ozel: !!(x && x.ozel) });
    delete y.baslik; delete y.hafta_no; delete y.nolar;
    if (x && x.baslik) y.baslik = x.baslik;
    if (l.length > 1) y.nolar = l.map(function (i) { return L[i].no; });
    if (l[l.length - 1] === L.length - 1) bitis = h.tarih;
    return y;
  }
  var yeni = H.map(function (h, i) {
    if (h.durum === 'tatil') return h;
    var w = pzt(h.tarih), gun = hafta[w] || [];
    kacinci = w === son ? kacinci + 1 : 0; son = w;
    // Haftanın son dersi, planda satırı olmayan ders günlerini de alır
    var sonDers = !H.slice(i + 1).some(function (x) { return x.durum !== 'tatil' && pzt(x.tarih) === w; });
    var l = [].concat.apply([], sonDers ? gun.slice(kacinci) : gun.slice(kacinci, kacinci + 1)).filter(function (x, j, a) { return a.indexOf(x) === j; }).sort(function (a, b) { return a - b; });
    if (l.length) { bos = 0; oncesi = l[l.length - 1]; return yaz(h, l); }
    if (w < bu) {
      bos++;
      var ileri = haftalar.find(function (x) { return x > w; });
      if (oncesi >= 0 && ileri && oncesi + 1 < Math.max.apply(null, [].concat.apply([], hafta[ileri]))) return yaz(h, [++oncesi]);
      return h;
    }
    if (p < 0) {
      var buHafta = [].concat.apply([], hafta[bu] || []);
      if (buHafta.indexOf(g) >= 0) p = g + 1; // bu haftanın dersinde şu anki konu vardı
      else if (g === L.length - 1 && kay.some(function (y) { return y.islendi && y.oturum_id === guncel; })) p = L.length; // son konu da bitti
      else { // hemen önündeki ek haftalar, onlara ayrılan hafta geçmediyse
        var ek = 0; while (g - ek - 1 >= 0 && L[g - ek - 1].ozel) ek++;
        p = g - Math.max(0, ek - bos);
      }
    }
    return yaz(h, [p++]);
  });
  // Bu hafta ders yoksa şu anki konudan bir öncesi bitmiş sayılır
  var son1 = yeni.filter(function (h) { return h.durum !== 'tatil' && h.no && pzt(h.tarih) === bu; }).pop();
  var ilerde = T.mufredat || !T.plan_no ? {} : { ilerde: (son1 ? son1.no : p >= L.length ? L[L.length - 1].no : L[g].no - 1) - T.plan_no };
  return Object.assign({}, T, { haftalar: yeni, ilerleyen: true }, ilerde, p < 0 ? {} : { tahmini_bitis: bitis, yetmiyor: Math.max(0, L.length - p) });
}

function initDersPlan() {
  var kok = document.getElementById('dp'), yuk = document.getElementById('dp-yuk');
  if (!daAcik()) { yuk.textContent = 'Öğretmen girişi henüz kurulmadı.'; return; }
  var URLP = (function () { try { return new URLSearchParams(location.search); } catch (e) { return { get: function () { return null; } }; } })();
  var subeId = URLP.get('sube') || '', dersKod = URLP.get('ders') || '';
  var sb, P;
  var AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  var TUR_AD = { resmi_tatil: 'Resmî tatil', ara_tatil: 'Ara tatil', yariyil: 'Yarıyıl tatili', hava: 'Hava koşulu', zorunlu: 'Zorunlu hal', etkinlik: 'Etkinlik', diger: 'Diğer' };
  var DURUM = {
    islendi: ['İşlendi', 'ok'], kayitsiz: ['Kayıt yok', 'uyar'], bu_hafta: ['Bu hafta', 'bu'],
    planli: ['Planlı', 'plan'], tatil: ['Ders yok', 'tatil']
  };

  function hx(s) { return daHx(s == null ? '' : s); }
  function sec(q) { return q.then(function (r) { if (r.error) throw r.error; return r.data || []; }); }
  function hataYaz(e) { return (e && e.message) || String(e); }
  function tarih(t) { var d = new Date(t + 'T00:00:00'); return d; }
  function gunNo(t) { return tarih(t).getDay() || 7; }
  function tarihUzun(t) { if (!t) return ''; var d = tarih(t); return d.getDate() + ' ' + AY[d.getMonth()] + ' ' + d.getFullYear(); }
  function tarihOrta(t) { if (!t) return ''; var d = tarih(t); return d.getDate() + ' ' + AY[d.getMonth()]; }
  function pzt(t) { var d = tarih(t); d.setDate(d.getDate() - ((d.getDay() || 7) - 1)); return d; }
  function bugunStr() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function bilgi(baslik, metin, dugmeler) {
    kok.innerHTML = '<section class="pkart"><h1>' + hx(baslik) + '</h1><p class="note">' + metin + '</p>' + (dugmeler || '') + '</section>';
    yuk.hidden = true; kok.hidden = false;
  }

  daSupa().then(function (s) { sb = s; return daBen(); }).then(function (r) {
    if (!r.ben) { location.replace('giris.html?geri=' + encodeURIComponent('dersplan.html' + location.search)); return; }
    if (!r.profil) { yuk.textContent = 'Profilin bulunamadı.'; return; }
    P = daOnizProfil(r.profil) || daRolProfil(r.profil);
    if (P.durum !== 'aktif') { bilgi('Ders planı', 'Hesabın henüz onaylanmadı. Zümre başkanın onaylayınca derslerin burada görünür.'); return; }
    if (subeId) return subeAc(subeId);
    if (dersKod) return dersAc(dersKod);
    return liste();
  }).catch(function (e) { yuk.textContent = hataYaz(e); });

  /* Parametre yoksa (menüdeki "Derslerim"): sol menüde seçili kurumun dersleri ve şubeleri (50). "Tüm kurumlarım" seçiliyse
     önce kurum kartları çıkar; karta basınca ?kurum=ID ile o kurum açılır. Tek kurum varsa doğrudan ikinci adım.
     İkinci adımda öğretmen kendine şube alır: onaylı dersini ve kurumun boş şubesini seçer (SQL 19,
     ogretmen_sube_al). Yoklaması olmayan kendi şubesini bırakabilir (ogretmen_sube_birak).
     Boş şube yoksa yeni şube, işi biten şube için silme isteği gönderir; zümre başkanı onaylar (SQL 70, MIMARI 6.63). */
  function istekTarih(t) { return new Date(t).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' }); }
  function kayitYazi(k) { return !k ? '' : (k.ogrenci || 0) + ' öğrenci, ' + (k.yoklama || 0) + ' ders kaydı' + (k.proje ? ', ' + k.proje + ' proje' : ''); }
  function bekleyen(SI, s) { return SI && SI.istekler.find(function (x) { return x.tur !== 'ekle' && x.durum === 'bekliyor' && x.sube_id === s.id; }); }
  /* Şubeyi başka öğretmene devretme (SQL 88, MIMARI 6.80): öğrenci, yoklama, konu yeri, program saati ve kodlar olduğu gibi geçer */
  function devirKutusu(g, SI, ders) {
    var ben = g.S.every(function (s) { return SI.dogrudan.indexOf(s.ders_id) >= 0; });
    var burada = SI.kisiler.filter(function (k) { return k.kurumlar.indexOf(g.id) >= 0; }), obur = SI.kisiler.filter(function (k) { return k.kurumlar.indexOf(g.id) < 0; });
    var op = function (l) { return l.map(function (k) { return '<option value="' + hx(k.id) + '">' + hx(k.ad) + '</option>'; }).join(''); };
    return '<section class="pkart" id="dp-devir"><h2>Şubeni başka öğretmene devret</h2><p class="note">Kurumun değişince kullan. Öğrenciler, yoklamalar, işlenen konular, projeler, ödevler, mesajlar ve ders saati yeni öğretmene geçer. Öğrenciler aynı sınıf kodu ve PIN ile girer.' +
      (ben ? '' : ' İsteğin zümre başkanına gider; onaylayana kadar şube sende kalır.') + '</p>' +
      (!SI.kisiler.length ? '<p class="note"><b>Zümrende devredebileceğin başka öğretmen yok.</b> Yeni öğretmen siteye kayıt olup hesabı onaylanınca burada görünür.</p></section>' :
      '<fieldset class="dp-dev"><legend>Hangi şubeler?</legend>' + g.S.map(function (s) {
        var b = bekleyen(SI, s), k = SI.subeler[s.id] || {};
        return '<label><input type="checkbox" name="dev-sube" value="' + hx(s.id) + '"' + (b ? ' disabled' : g.S.length === 1 ? ' checked' : '') + '><span><b>' + hx(s.ad) + '</b> · ' + hx(ders(s.ders_id).ad || 'Ders') + '<small>' +
          (b ? (b.tur === 'devir' ? 'Devir' : 'Silme') + ' onayı bekliyor' : hx(kayitYazi(k))) + '</small></span></label>';
      }).join('') + '</fieldset>' +
      '<div class="dp-al-satir"><label>Yeni öğretmen<select id="dev-kisi"><option value="">Öğretmen seç</option>' + (burada.length ? '<optgroup label="Bu kurumda">' + op(burada) + '</optgroup>' : '') +
      (obur.length ? '<optgroup label="Zümredeki öbür öğretmenler">' + op(obur) + '</optgroup>' : '') + '</select></label>' +
      '<label>Not (isteğe bağlı)<input id="dev-not" type="text" maxlength="300" autocomplete="off" placeholder="Örnek: 3. haftada kaldık, 2 set eksik"></label>' +
      '<button class="btn primary" type="button" data-dp="devir">' + (ben ? 'Şubeyi devret' : 'Devir isteği gönder') + '</button></div><p class="note" id="dp-devir-durum" role="status"></p>' +
      '<p class="note">Öğretmen listede yoksa önce siteye kayıt olmalı ve hesabı onaylanmalı.</p></section>');
  }
  /* Yeni öğretmenin gördüğü: ona devredilen şubeler, 30 gün */
  function gelenKutusu(SI) {
    if (!SI || !(SI.gelen || []).length) return '';
    return '<section class="pkart" id="dp-gelen"><h2>Sana devredilen şubeler</h2><ul class="dp-istek">' + SI.gelen.map(function (x) {
      var s = x.sonuc || {};
      return '<li><div><b>' + hx(x.ad) + '</b><small>' + hx([x.ders, x.kurum, istekTarih(x.karar_tarihi)].filter(Boolean).join(' · ')) + '</small><small>' + hx((x.veren ? 'Devreden: ' + x.veren + ' · ' : '') + kayitYazi(x)) + '</small>' +
        (x.aciklama ? '<small>Not: ' + hx(x.aciklama) + '</small>' : '') +
        (s.cakisan ? '<small class="dp-uyar">Programında o saatte başka dersin olduğu için ' + s.cakisan + ' ders saati eklenmedi. <a href="program.html">Ders programına kendin ekle.</a></small>' : '') +
        (s.mufredat === 'kendi' ? '<small>Bu derste kendi müfredatın olduğu için ona göre ilerlersin.</small>' : '') +
        '</div><a class="btn" href="dersplan.html?sube=' + encodeURIComponent(x.sube_id) + '">Planı aç</a></li>';
    }).join('') + '</ul></section>';
  }
  /* g: açık kurum, dersler: burada verebildikleri, SI: sube_isteklerim yanıtı */
  function istekBolumu(g, dersler, SI, ders) {
    var dogrudan = function (id) { return SI.dogrudan.indexOf(id) >= 0; }, h = '';
    var hepsiBen = dersler.every(function (d) { return dogrudan(d.id); }) && g.S.every(function (s) { return dogrudan(s.ders_id); });
    var l = SI.istekler.filter(function (x) { return x.kurum_id === g.id; });
    if (dersler.length) h += '<section class="pkart" id="dp-yeni"><h2>Yeni şube aç</h2><p class="note">' + (hepsiBen ? 'Şube hemen açılır ve sana atanır.' : 'İsteğin zümre başkanına gider. Onaylayınca şube açılır ve sana atanır; o zamana kadar hiçbir şey değişmez.') + '</p>' +
      '<div class="dp-al-satir"><label>Ders<select id="yeni-ders">' + dersler.map(function (d) { return '<option value="' + hx(d.id) + '">' + hx(d.ad) + (d.sinif ? ' (' + hx(d.sinif) + ')' : '') + '</option>'; }).join('') + '</select></label>' +
      '<label>Şube adı<input id="yeni-ad" type="text" maxlength="40" autocomplete="off" placeholder="Örnek: 4-B Çarşamba"></label>' +
      '<label>Ders günü<select id="yeni-gun"><option value="">Sonra belli olacak</option>' + [1, 2, 3, 4, 5, 6, 7].map(function (n) { return '<option value="' + n + '">' + DA_GUN[n] + '</option>'; }).join('') + '</select></label></div>' +
      (hepsiBen ? '' : '<div class="dp-al-satir"><label>Not (isteğe bağlı)<input id="yeni-not" type="text" maxlength="300" autocomplete="off" placeholder="Örnek: 15 öğrencilik yeni grup"></label></div>') +
      '<p class="note">Kurumda başka derse giren bir sınıfı (örnek: 5A) kendi dersine de almak için aynı adı yaz: öğrenci listesi o sınıftan gelir, sınıf kodun ayrı olur.</p>' +
      '<div class="dp-al-satir"><button class="btn primary" type="button" data-dp="yeni">' + (hepsiBen ? 'Şubeyi aç' : 'Zümre başkanına gönder') + '</button></div><p class="note" id="dp-yeni-durum" role="status"></p></section>';
    if (g.S.length && SI.kisiler) h += devirKutusu(g, SI, ders);
    if (g.S.length) h += '<section class="pkart" id="dp-sil"><h2>Şube sil</h2><p class="note">' + (hepsiBen ? '' : 'İsteğin zümre başkanına gider; onaylayana kadar şuben olduğu gibi kalır. ') +
      'Silinen şube arşive kalkar: öğrencileri giriş yapamaz, ama yoklama, puan ve projeler silinmez. Zümre başkanı gerekirse geri alır.</p>' +
      '<div class="dp-al-satir"><label>Şube<select id="sil-sube">' + g.S.map(function (s) { return '<option value="' + hx(s.id) + '">' + hx(s.ad) + ' · ' + hx(ders(s.ders_id).ad || 'Ders') + ' · ' + ((SI.subeler[s.id] || {}).ogrenci || 0) + ' öğrenci</option>'; }).join('') + '</select></label>' +
      (hepsiBen ? '' : '<label>Neden (isteğe bağlı)<input id="sil-not" type="text" maxlength="300" autocomplete="off" placeholder="Örnek: Grup birleşti"></label>') +
      '<button class="btn tehlike" type="button" data-dp="sil">' + (hepsiBen ? 'Şubeyi sil' : 'Silme isteği gönder') + '</button></div><p class="note" id="dp-sil-durum" role="status"></p></section>';
    if (l.length) h += '<section class="pkart" id="dp-istek"><h2>Şube isteklerim</h2><ul class="dp-istek">' + l.map(function (x) {
      return '<li><div><b>' + ({ ekle: 'Yeni şube: ', sil: 'Şube silme: ', devir: 'Şube devri: ' }[x.tur] || '') + hx(x.ad) + (x.hedef ? ' → ' + hx(x.hedef) : '') + '</b><small>' + hx([x.ders, x.ders_gunu ? DA_GUN[x.ders_gunu] : '', istekTarih(x.olusturma)].filter(Boolean).join(' · ')) + '</small>' +
        (x.red_nedeni ? '<small>Neden: ' + hx(x.red_nedeni) + '</small>' : '') + '</div><span class="rozet ' + ({ bekliyor: 'bek', onaylandi: 'ok', reddedildi: 'red' }[x.durum] || '') + '">' +
        ({ bekliyor: 'Onay bekliyor', onaylandi: 'Onaylandı', reddedildi: 'Reddedildi' }[x.durum] || '') + '</span>' +
        (x.durum === 'bekliyor' ? '<button class="btn" type="button" data-dp="vazgec" data-id="' + hx(x.id) + '" aria-label="' + hx(x.ad) + ' isteğinden vazgeç">Vazgeç</button>' : '') + '</li>';
    }).join('') + '</ul></section>';
    return h;
  }
  /* Sol menüdeki "Şube işlemleri" bağlantıları (6.71): dersplan.html#dp-yeni, #dp-al, #dp-devir, #dp-sil ilgili kutuya götürür */
  var hedefBakildi = false;
  function hedefeGit() {
    var e = /^#dp-(yeni|al|devir|sil)$/.test(location.hash) && document.getElementById(location.hash.slice(1));
    kok.querySelectorAll('.dp-hedef').forEach(function (x) { x.classList.remove('dp-hedef'); });
    if (!e) return;
    e.classList.add('dp-hedef'); e.tabIndex = -1; e.focus({ preventScroll: true }); e.scrollIntoView({ block: 'start' });
  }
  window.addEventListener('hashchange', function () { daYanCiz(); hedefeGit(); });
  function liste() {
    var kurumSec = URLP.get('kurum') || '';
    return Promise.all([
      sec(sb.from('subeler').select('id, ad, ders_id, ders_gunu, kurum_id, baslangic').eq('ogretmen_id', P.id).order('ad')),
      sec(sb.from('ogretmen_ders').select('ders_id').eq('ogretmen_id', P.id).eq('durum', 'onaylandi')).catch(function () { return []; }),
      sec(sb.from('kurumlar').select('id, ad')).catch(function () { return []; }),
      // SQL 19 canlıda değilse null döner; sayfa eskisi gibi çalışır
      sb.rpc('ogretmen_sube_secenekleri').then(function (r) { return r.error ? null : (r.data || []); }, function () { return null; }),
      daKurumGetir(P),
      daProgramGetir(P),
      // SQL 70 canlıda değilse ya da rol önizlemesindeyse null: istek bölümleri çıkmaz
      P._oniz ? null : sb.rpc('sube_isteklerim').then(function (r) { return r.error ? null : r.data; }, function () { return null; }),
      sec(sb.from('dersler').select('*').in('kod', Object.keys(window.DA_DERS_KURUM || {}).filter(daOrtakDers))).catch(function () { return []; })
    ]).then(function (a) {
      var PR = a[5], S = daProgramSirala(a[0], PR), OD = a[1], K = a[2], SEC = a[3], KS = a[4], SI = a[6], ortak = daOrtakKartlar(a[7]);
      // Karttan ya da eski bağlantıdan gelen kurum, sol menüdeki seçimi de değiştirir
      if (kurumSec && KS.cok && kurumSec !== KS.id && KS.liste.some(function (x) { return x.id === kurumSec; })) { daKurumYaz(P.id, kurumSec); KS.id = kurumSec; daYanCiz(); daKurumSerit(); }
      if (!kurumSec) kurumSec = KS.id;
      var ids = S.map(function (x) { return x.ders_id; }).concat(OD.map(function (x) { return x.ders_id; }))
        .filter(function (v, i, l) { return v && l.indexOf(v) === i; });
      if (!ids.length && !S.length) {
        bilgi('Derslerim', 'Henüz onaylı dersin yok. Panelden verdiğin dersleri seç; zümre başkanın onaylayınca burada kurumunu, dersini ve şubeni seçip kendine atayabilirsin.',
          '<div class="dp-dug"><a class="btn primary" href="panel.html">Panel</a></div>' + ortak);
        return;
      }
      return (ids.length ? sec(sb.from('dersler').select('*').in('id', ids)) : Promise.resolve([])).then(function (D) {
        function ders(id) { return D.find(function (x) { return x.id === id; }) || {}; }
        function kurumAd(id) {
          var k = K.find(function (x) { return x.id === id; }) || (SEC || []).find(function (x) { return x.id === id; });
          return k ? k.ad : 'Kurumu belirtilmemiş';
        }
        var verilen = D.filter(function (d) { return !d.arsiv && OD.some(function (o) { return o.ders_id === d.id; }); })
          .sort(function (x, y) { return (x.ad || '').localeCompare(y.ad || '', 'tr'); });
        // Ders bu kurumun türüne uyuyor mu (6.38)
        function kurumaUyar(id, d) { var k = KS.liste.filter(function (x) { return x.id === id; }); return !k.length || daDersAcik({ ogt: true, id: '', liste: k }, d); }
        var gruplar = [];
        function grup(id) {
          var anah = id || '-', g = gruplar.find(function (x) { return x.id === anah; });
          if (!g) {
            var k = (SEC || []).find(function (x) { return x.id === id; });
            gruplar.push(g = { id: anah, ad: kurumAd(id), S: [], bos: k ? k.bos_subeler || [] : [], uye: !!k });
          }
          return g;
        }
        S.forEach(function (s) { grup(s.kurum_id).S.push(s); });
        (SEC || []).forEach(function (k) { grup(k.id); });
        gruplar.sort(function (x, y) { return x.ad.localeCompare(y.ad, 'tr'); });
        var acik = verilen.filter(function (d) { return !S.some(function (s) { return s.ders_id === d.id; }); });
        var g = gruplar.find(function (x) { return x.id === kurumSec; }) || (gruplar.length === 1 ? gruplar[0] : null);
        var h = '';
        if (!g && !gruplar.length) {
          h = '<section class="pkart"><h1>Derslerim</h1><p class="note">' + (daKurumBekleyen(KS) ? '<b>' + hx(daKurumBekleyen(KS)) + '</b> için onay bekleniyor. Zümre başkanın onaylayınca şubeler burada görünür.' : 'Henüz onaylı bir kurumun yok. Kurumunu seç; zümre başkanın onaylayınca şubeler burada görünür.') + '</p>' +
            (KS.yok ? '' : '<button class="btn primary" type="button" data-kurum-sor="1">' + (daKurumBekleyen(KS) ? 'Kurumlarımı düzenle' : 'Kurumumu seç') + '</button>') + '</section>';
        } else if (!g) {
          // 1. adım: kurum seç
          h = '<section class="pkart"><h1>Derslerim</h1><p class="note">Önce kurumu seç. Orada şubelerini açabilir ya da kendine yeni şube alabilirsin.</p><div class="dp-secim">' +
            gruplar.map(function (x) {
              var dersler = x.S.map(function (s) { return ders(s.ders_id).ad; }).filter(function (v, i, l) { return v && l.indexOf(v) === i; });
              var alt = x.S.length ? x.S.length + ' şube' + (dersler.length ? ' · ' + dersler.join(', ') : '') : 'Henüz şuben yok';
              if (x.bos.length) alt += ' · ' + x.bos.length + ' boş şube';
              return '<a class="dp-sk" href="dersplan.html?kurum=' + encodeURIComponent(x.id) + (/^#dp-(yeni|al|devir|sil)$/.test(location.hash) ? location.hash : '') + '"><b>' + hx(x.ad) + '</b><span>' + hx(alt) + '</span></a>';
            }).join('') + '</div></section>';
          if (acik.length) h += '<section class="pkart"><h2>Şubesi olmayan derslerin</h2><p class="note">Bir kuruma girip bu derslere şube alabilirsin.</p><div class="dp-secim">' + acik.map(function (d) {
            return '<a class="dp-sk" href="dersplan.html?ders=' + encodeURIComponent(d.kod) + '"><b>' + hx(d.ad) + '</b><span>' + hx(d.sinif || '') + ' · şubesi yok</span></a>';
          }).join('') + '</div></section>';
        } else {
          // 2. adım: kurumdaki ders/şube seç, yeni şube al
          h = '<section class="pkart"><div class="dp-tbas"><h1>' + hx(g.ad) + '</h1><a class="btn" href="program.html">Ders programım</a>' + (gruplar.length > 1 && !KS.cok ? '<a class="btn" href="dersplan.html">‹ Kurumlar</a>' : '') + '</div>' +
            (g.S.length ? '<p class="note">Haftalık planını ve akademik takvimini görmek istediğin dersi seç.</p><div class="dp-secim">' +
              g.S.map(function (s) {
                var d = ders(s.ders_id);
                return '<a class="dp-sk" href="dersplan.html?sube=' + encodeURIComponent(s.id) + '" style="--ac:' + hx(d.renk || 'var(--marka)') + '"><b>' + hx(d.ad || 'Ders') + '</b><span>' +
                  hx(s.ad) + (PR[s.id] ? ' · ' + hx(PR[s.id].metin) : s.ders_gunu ? ' · ' + DA_GUN[s.ders_gunu] : '') + (d.sinif ? ' · ' + hx(d.sinif) : '') + '</span>' +
                  (bekleyen(SI, s) ? '<span class="dp-bek">' + (bekleyen(SI, s).tur === 'devir' ? 'Devir' : 'Silme') + ' onayı bekliyor</span>' : '') + '</a>';
              }).join('') + '</div>' : '<p class="note">Bu kurumda henüz şuben yok. ' + (SI ? 'Aşağıdan boş bir şubeyi alabilir ya da yeni şube isteyebilirsin.' : 'Aşağıdan dersini ve şubeni seçip kendine al.') + '</p>') + '</section>';
          if (SEC && g.uye) {
            h += '<section class="pkart" id="dp-al"><h2>Kendine şube al</h2>';
            if (!verilen.some(function (d) { return kurumaUyar(g.id, d); })) h += '<p class="note">Bu kurumda verebileceğin onaylı dersin yok. Panelden bu kurumun dersini seç; zümre başkanın onaylayınca buradan şube alabilirsin.</p>';
            else if (!g.bos.length) h += '<p class="note">Bu kurumda şu an boş şube yok. ' + (SI ? 'Aşağıdan yeni şube isteyebilirsin.' : 'Kurum yetkilisi şube açınca burada görünür.') + '</p>';
            else h += '<p class="note">Vereceğin dersi ve o dersi vereceğin şubeyi seç. Şube sana atanır, öğrenci listesi de seninle gelir.</p>' +
              '<div class="dp-al-satir"><label>Ders<select id="al-ders">' + verilen.filter(function (d) { return kurumaUyar(g.id, d); }).map(function (d) {
                return '<option value="' + hx(d.id) + '">' + hx(d.ad) + (d.sinif ? ' (' + hx(d.sinif) + ')' : '') + '</option>';
              }).join('') + '</select></label>' +
              '<label>Şube<select id="al-sube">' + g.bos.map(function (b) {
                return '<option value="' + hx(b.id) + '">' + hx(b.ad) + (b.ders_gunu ? ' · ' + DA_GUN[b.ders_gunu] : '') + ' · ' + (b.ogr_sayi || 0) + ' öğrenci</option>';
              }).join('') + '</select></label>' +
              '<button class="btn primary" type="button" data-dp="al">Şubeyi kendime al</button></div>';
            if (g.S.length) h += '<details class="dp-birak"><summary>Bir şubeyi bırak</summary><p class="note">Yalnız hiç yoklama alınmamış şubeyi bırakabilirsin. Bırakınca şube boşa düşer, öğrenciler şubede kalır.</p>' +
              '<div class="dp-al-satir"><label>Şube<select id="birak-sube">' + g.S.map(function (s) {
                return '<option value="' + hx(s.id) + '">' + hx(s.ad) + ' · ' + hx(ders(s.ders_id).ad || 'Ders') + '</option>';
              }).join('') + '</select></label><button class="btn" type="button" data-dp="birak">Şubeyi bırak</button></div></details>';
            h += '<p class="note" id="dp-al-durum" role="status"></p></section>';
            if (SI) h += istekBolumu(g, verilen.filter(function (d) { return kurumaUyar(g.id, d); }), SI, ders);
          }
        }
        kok.innerHTML = gelenKutusu(SI) + h + ortak; yuk.hidden = true; kok.hidden = false;
        if (SI && (SI.gelen || []).length) sb.rpc('sube_devir_gordum').then(function (r) { if (!r.error) daZilIstek('devir', 0); }, function () {});
        if (!hedefBakildi) { hedefBakildi = true; hedefeGit(); }
        kok.onclick = function (e) {
          var bt = e.target.closest('button[data-dp]');
          if (!bt || bt.disabled) return;
          var ne = bt.getAttribute('data-dp'), yer = ne === 'yeni' ? 'dp-yeni-durum' : ne === 'sil' ? 'dp-sil-durum' : ne === 'devir' ? 'dp-devir-durum' : 'dp-al-durum', durum = document.getElementById(yer), is;
          var al = function (id) { var e2 = document.getElementById(id); return e2 ? e2.value.trim() : ''; };
          if (ne === 'yeni') {
            if (!al('yeni-ad')) { durum.textContent = 'Önce şubenin adını yaz.'; document.getElementById('yeni-ad').focus(); return; }
            is = sb.rpc('sube_ekle_iste', { p_kurum: g.id, p_ders: al('yeni-ders'), p_ad: al('yeni-ad'), p_ders_gunu: al('yeni-gun') ? +al('yeni-gun') : null, p_aciklama: al('yeni-not') || null });
          } else if (ne === 'sil') {
            var ss = g.S.find(function (x) { return x.id === al('sil-sube'); }), ben2 = SI.dogrudan.indexOf(ss.ders_id) >= 0;
            if (!confirm('"' + ss.ad + '" şubesi ' + (ben2 ? 'silinsin mi?' : 'için silme isteği gönderilsin mi?') + '\n\nŞubede ' + kayitYazi(SI.subeler[ss.id]) + ' var. ' +
              (ben2 ? 'Şube arşive kalkar, kayıtlar silinmez; öğrenciler giriş yapamaz.' : 'Zümre başkanı onaylayana kadar hiçbir şey değişmez.'))) return;
            is = sb.rpc('sube_sil_iste', { p_sube: ss.id, p_aciklama: al('sil-not') || null });
          } else if (ne === 'devir') {
            var ds = g.S.filter(function (x) { return Array.prototype.some.call(kok.querySelectorAll('[name=dev-sube]:checked'), function (c) { return c.value === x.id; }); }), ks = document.getElementById('dev-kisi');
            if (!ds.length) { durum.textContent = 'Önce devredeceğin şubeyi işaretle.'; return; }
            if (!ks.value) { durum.textContent = 'Yeni öğretmeni seç.'; ks.focus(); return; }
            var ben3 = ds.every(function (x) { return SI.dogrudan.indexOf(x.ders_id) >= 0; }), kAd = ks.options[ks.selectedIndex].text;
            if (!confirm(ds.map(function (x) { return '"' + x.ad + '" (' + kayitYazi(SI.subeler[x.id]) + ')'; }).join(', ') + '\n\n' + kAd + (ben3 ? ' adlı öğretmene devredilsin mi? Şube hemen geçer, sende görünmez.' : ' adlı öğretmene devredilmesi için istek gönderilsin mi? Zümre başkanı onaylayana kadar şube sende kalır.'))) return;
            is = sb.rpc('sube_devir_iste', { p_subeler: ds.map(function (x) { return x.id; }), p_hedef: ks.value, p_aciklama: al('dev-not') || null });
          } else if (ne === 'vazgec') {
            is = sb.rpc('sube_istek_vazgec', { p_istek: bt.getAttribute('data-id') });
          } else if (ne === 'al') {
            is = sb.rpc('ogretmen_sube_al', { p_sube: document.getElementById('al-sube').value, p_ders: document.getElementById('al-ders').value });
          } else if (ne === 'birak') {
            var sel = document.getElementById('birak-sube');
            if (!confirm('"' + sel.options[sel.selectedIndex].text + '" şubesini bırakmak istiyor musun?')) return;
            is = sb.rpc('ogretmen_sube_birak', { p_sube: sel.value });
          } else return;
          bt.disabled = true; if (durum) durum.textContent = 'Kaydediliyor…';
          is.then(function (r) {
            if (r.error) throw r.error;
            return liste().then(function () {
              var d2 = document.getElementById(yer) || document.getElementById('dp-al-durum'), hemen = r.data && r.data.durum === 'onaylandi';
              if (d2) d2.textContent = { al: 'Şube sana atandı; eğitim yılına göre bu haftanın konusundan açıldı.', birak: 'Şube bırakıldı.', vazgec: 'İstek geri çekildi.',
                yeni: hemen ? 'Şube açıldı ve sana atandı.' : 'İsteğin zümre başkanına gitti. Sonucu aşağıda, "Şube isteklerim" bölümünde görürsün.',
                devir: hemen ? 'Şube devredildi.' : 'Devir isteğin zümre başkanına gitti. Sonucu aşağıda, "Şube isteklerim" bölümünde görürsün.',
                sil: hemen ? 'Şube arşive kaldırıldı.' : 'Silme isteğin zümre başkanına gitti. Sonucu aşağıda görürsün.' }[ne];
            });
          }).catch(function (er) { bt.disabled = false; if (durum) durum.textContent = hataYaz(er); });
        };
      });
    });
  }

  /* Şubesi açılmamış onaylı ders: oturum listesi ve şube açma yönlendirmesi */
  function dersAc(kod) {
    return sec(sb.from('dersler').select('id, kod, ad, sinif').eq('kod', kod)).then(function (D) {
      var d = D[0];
      if (!d) { bilgi('Ders planı', 'Ders bulunamadı.'); return; }
      return sec(sb.from('oturumlar').select('no, kod, baslik').eq('ders_id', d.id).order('no')).then(function (O) {
        kok.innerHTML = '<section class="pkart dp-bas"><div><span class="dp-ust">' + hx(d.sinif || '') + '</span><h1>' + hx(d.ad) + '</h1>' +
          '<p class="note">Bu ders için henüz şuben yok. Derslerim sayfasında kurumunu seçip bu derse şube alınca ya da yeni şube isteyince haftalık plan akademik takvime göre hesaplanır.</p></div>' +
          '<div class="dp-dug"><a class="btn primary" href="dersplan.html">Şube al</a> <a class="btn" href="' + daSayfa(d.kod) + '">Ders sayfası</a></div></section>' +
          '<section class="pkart"><h2>Oturumlar</h2><table class="dp-tab"><thead><tr><th>Oturum</th><th>Konu</th></tr></thead><tbody>' +
          O.map(function (o) {
            return '<tr><td class="dp-no">' + o.no + '</td><td>' + (daMateryalVar(o.kod) ? '<a href="' + daSayfa(o.kod) + '">' + hx(o.baslik) + '</a>' : hx(o.baslik)) + '</td></tr>';
          }).join('') + '</tbody></table></section>';
        yuk.hidden = true; kok.hidden = false;
      });
    });
  }

  function subeAc(id, konuIs) {
    var V = { konuIs: konuIs };
    return sec(sb.from('subeler').select('id, ad, ders_id, kurum_id, ders_gunu, baslangic, guncel_oturum_id, donem_id, ogretmen_id').eq('id', id)).then(function (S) {
      V.s = S[0];
      if (!V.s) { bilgi('Ders planı', 'Bu şube bulunamadı ya da görme iznin yok.', '<a class="btn" href="dersplan.html">Derslerim</a>'); return; }
      var s = V.s;
      return Promise.all([
        sec(sb.from('dersler').select('id, kod, ad, sinif, renk, renk_acik').eq('id', s.ders_id)),
        sec(sb.from('oturumlar').select('id, no, kod, baslik').eq('ders_id', s.ders_id).order('no')),
        sec(sb.from('kurumlar').select('id, ad').eq('id', s.kurum_id)).catch(function () { return []; }),
        sec(sb.from('donemler').select('id, ad, baslangic, bitis, aktif')).catch(function () { return []; }),
        daTakvim(sb, [s.id]),
        sec(sb.from('takvim_olaylari').select('id, baslangic, bitis, tur, ad, ders_yok, ders_var, yerine_gun, kurum_id, sube_id, aciklama')
          .or('kurum_id.is.null,kurum_id.eq.' + s.kurum_id).order('baslangic'))
          .catch(function () { return sec(sb.from('takvim_olaylari').select('id, baslangic, bitis, tur, ad, ders_yok, kurum_id, sube_id, aciklama')
            .or('kurum_id.is.null,kurum_id.eq.' + s.kurum_id).order('baslangic')); })
          .catch(function () { return null; }),
        sec(sb.from('takvim_turleri').select('kod, ad')).catch(function () { return []; }),
        daProgramGetir(P),
        sec(sb.from('yoklamalar').select('tarih, oturum_id, islendi').eq('sube_id', s.id)).catch(function () { return []; }),
        // SQL 100 canlıda değilse boş: takvim eskisi gibi
        sec(sb.from('islenen_konular').select('tarih, oturum_id').eq('sube_id', s.id)).catch(function () { return []; })
      ]).then(function (a) {
        // Yoklaması olan günde yoklama geçerlidir
        var y = a[8]; a[8] = y.concat(a.pop().filter(function (k) { return !y.some(function (x) { return x.tarih === k.tarih; }); }).map(function (k) { return { tarih: k.tarih, oturum_id: k.oturum_id, islendi: true }; }));
        var t = (a[4] || {})[s.id];
        return t && t.mufredat ? sb.rpc('sube_mufredat_haftalari', { p_sube: s.id }).then(function (r) { a.push(r.error ? null : r.data); return a; }, function () { return a; }) : a;
      }).then(function (a) {
        V.pr = (a[7] || {})[s.id]; V.d = a[0][0] || {}; V.O = a[1]; V.k = a[2][0] || {};
        // Şubenin eğitim yılı, veritabanındaki sube_donem_id ile aynı sırayla: kendi yılı → başlangıcını kapsayan yıl → etkin yıl
        V.donem = a[3].find(function (x) { return x.id === s.donem_id; }) ||
          (s.baslangic && a[3].find(function (x) { return x.baslangic && x.bitis && x.baslangic <= s.baslangic && x.bitis >= s.baslangic; })) ||
          a[3].find(function (x) { return x.aktif; }) || a[3][0] || null;
        (a[6] || []).forEach(function (t) { TUR_AD[t.kod] = t.ad; });
        V.takvim = (a[4] || {})[s.id] || null;
        V.T = daIlerleyenPlan(V.takvim, V.O, a[8], s.guncel_oturum_id, a[9], bugunStr());
        V.olay = a[5] == null ? null : a[5].filter(function (o) {
          return (!o.sube_id || o.sube_id === s.id) && !(o.ders_var && o.yerine_gun && o.yerine_gun !== s.ders_gunu); // başka gün şubelerinin telafisi gösterilmez
        });
        ciz(V);
      });
    });
  }

  /* Şube takvimin önünde mi, gerisinde mi (6.11); konusu kendi yoklamasından gelen şubede */
  function ilerdeMetin(T) {
    if (T.ilerde == null) return '';
    return T.ilerde > 0 ? '<span class="dp-chip ok">' + T.ilerde + ' oturum ilerdesin</span> ' : T.ilerde < 0 ? '<span class="dp-chip uyar">' + (-T.ilerde) + ' oturum geridesin</span> ' : '<span class="dp-chip ok">Plana uygun</span> ';
  }
  function oturum(V, no) { return V.O.find(function (o) { return o.no === no; }); }
  /* Kurum müfredatı (SQL 26): hafta.baslik kurumun başlığıdır, hafta.ozel ana müfredatta olmayan ek haftadır. */
  function dersVar(h) { return !!(h && (h.no || h.ozel)); }
  function nolar(h) { return h.nolar || [h.no]; } // bir derste birden çok konu işlenmiş olabilir
  function etiket(h) { return h.ozel ? 'Ek hafta' : 'Oturum ' + nolar(h).join(', '); }
  function konuH(V, h, bag) {
    if (h.nolar) return h.nolar.map(function (n) { return konuHtml(oturum(V, n), bag); }).join('<br>');
    if (h.ozel) return hx(h.baslik || '');
    var o = oturum(V, h.no);
    if (!o) return hx(h.baslik || '');
    return h.baslik && h.baslik !== o.baslik ? konuHtml({ kod: o.kod, baslik: h.baslik }, bag) : konuHtml(o, bag);
  }
  function donemHaftasi(V, t) {
    if (!V.donem || !V.donem.baslangic || !t) return null;
    return Math.round((pzt(t) - pzt(V.donem.baslangic)) / 6048e5) + 1;
  }
  function konuHtml(o, bag) {
    if (!o) return '';
    var hazir = daMateryalVar(o.kod);
    return bag && hazir ? '<a href="' + konuAdres(o.kod) + '">' + hx(o.baslik) + '</a>' : hx(o.baslik);
  }
  /* Konu sayfası şubeyi bilsin: altındaki yoklama ve değerlendirme bu şubeyle açılır (6.83) */
  function konuAdres(kod) { var a = daSayfa(kod); return a + (a.indexOf('?') < 0 ? '?' : '&amp;') + 'sube=' + encodeURIComponent(subeId); }
  function oturumDugme(o) {
    if (!o) return '';
    var hazir = daMateryalVar(o.kod);
    return hazir ? '<a class="btn primary" href="' + daTahta(o.kod) + '">Tahta sunumu</a> <a class="btn" href="' + konuAdres(o.kod) + '">Oturum sayfası</a>'
      : '<span class="dp-yok">Bu oturumun materyali henüz hazır değil.</span>';
  }

  function ciz(V) {
    var s = V.s, d = V.d, T = V.T, bugun = bugunStr();
    var renk = 'style="--ac:' + hx(d.renk || '#0b4f8c') + ';--acs:' + hx(d.renk_acik || '#e8f0fa') + '"';
    var gun = s.ders_gunu || (s.baslangic ? gunNo(s.baslangic) : null);
    var ust = '<section class="pkart dp-bas" ' + renk + '><div><span class="dp-ust">' + hx([d.sinif, V.k.ad].filter(Boolean).join(' · ')) + '</span>' +
      '<h1>' + hx(d.ad || 'Ders') + ' <small>' + hx(s.ad) + '</small></h1>' +
      '<p class="note">' + (gun ? 'Ders günü: <b>' + (V.pr && V.pr.gun === gun ? hx(V.pr.metin) : DA_GUN[gun]) + '</b>' : 'Ders günü girilmedi') +
      (s.baslangic ? ' · Derse başlama: ' + tarihUzun(s.baslangic) : '') + (V.donem ? ' · Dönem ' + hx(V.donem.ad) : '') + '</p></div>' +
      '<div class="dp-dug"><a class="btn" href="dersplan.html?kurum=' + encodeURIComponent(s.kurum_id || '-') + '">‹ Derslerim</a> <a class="btn" href="sinif.html?sube=' + hx(s.id) + '&amp;sekme=bitti">Ders bitti / yoklama</a> ' +
      '<a class="btn" href="' + daSayfa(d.kod) + '">Ders sayfası</a> <button class="btn" type="button" onclick="window.print()">Yazdır</button></div></section>';

    if (!T || T.baslangic_yok) {
      kok.innerHTML = ust + '<section class="pkart"><h2>Haftalık plan</h2><p class="note">' +
        (T && T.baslangic_yok ? 'Derse başlama tarihi girilmediği için akademik takvime göre plan hesaplanamıyor.'
          : 'Akademik takvim şu an okunamadı (modül kapalı olabilir).') +
        '</p><a class="btn primary" href="sinif.html?sube=' + hx(s.id) + '&amp;sekme=ayar">Başlama tarihini ve ders gününü gir</a></section>' + konuIsYeri(V);
      yuk.hidden = true; kok.hidden = false; konuIsKur(V, []); return;
    }

    var H = T.haftalar || [];
    var bi = -1;
    H.forEach(function (h, i) { if (bi < 0 && pzt(h.tarih).getTime() === pzt(bugun).getTime()) bi = i; });
    var bu = bi >= 0 ? H[bi] : null;
    // Gelecek hafta: takvimde bu haftadan sonraki ilk hafta; ders yoksa ondan sonraki ilk ders haftası da yazılır
    var si = bi >= 0 ? bi + 1 : H.findIndex(function (h) { return h.tarih > bugun; });
    var gelecek = si >= 0 && si < H.length ? H[si] : null;
    var sonrakiDers = null;
    for (var i = (si >= 0 ? si : H.length); i < H.length; i++) { if (H[i].durum !== 'tatil' && dersVar(H[i])) { sonrakiDers = H[i]; break; } }
    var dh = donemHaftasi(V, bugun);

    // Kart 1: Bu hafta
    var k1;
    if (!bu) {
      k1 = kart('Bu hafta', dh && dh > 0 ? 'Dönemin ' + dh + '. haftası' : '', bugun < (H[0] || {}).tarih ? '<p>Ders henüz başlamadı. İlk ders <b>' + tarihUzun(H[0].tarih) + '</b>.</p>' : '<p>Bu hafta takvimde ders yok (dönem dışı).</p>', '');
    } else if (bu.durum === 'tatil') {
      k1 = kart('Bu hafta', 'Dönemin ' + donemHaftasi(V, bu.tarih) + '. haftası', '<p class="dp-tatil">Bu hafta ders yok</p><p>' + hx(bu.neden) + ' (' + tarihOrta(bu.tarih) + ' ' + DA_GUN[gunNo(bu.tarih)] + ')</p>', '');
    } else {
      var o = oturum(V, bu.no);
      var ne = bu.durum === 'islendi' ? '<span class="dp-chip ok">İşlendi</span>' : bu.tarih === bugun ? '<span class="dp-chip bu">Bugün</span>'
        : bu.tarih < bugun ? '<span class="dp-chip uyar">Yoklama girilmedi</span>' : '<span class="dp-chip plan">Anlatılacak</span>';
      k1 = kart('Bu hafta', 'Dönemin ' + donemHaftasi(V, bu.tarih) + '. haftası',
        dersVar(bu) ? '<p class="dp-oturum">' + etiket(bu) + '</p><p class="dp-konu">' + konuH(V, bu, true) + '</p>' : '<p>Müfredattaki oturumlar bitti.</p>',
        bu.no ? oturumDugme(o) : '');
      k1 = k1.replace('<!--ne-->', ne);
    }
    // Kart 2: Anlatma günü
    var k2;
    if (bu && bu.durum !== 'tatil') {
      k2 = kart('Dersi anlatacağın gün', '', '<p class="dp-buyuk">' + DA_GUN[gunNo(bu.tarih)] + '</p><p class="dp-konu">' + tarihUzun(bu.tarih) + '</p>',
        bu.tarih < bugun && bu.durum !== 'islendi' ? '<a class="btn" href="sinif.html?sube=' + hx(s.id) + '&amp;sekme=bitti">Yoklamayı gir</a>' : '');
    } else if (sonrakiDers) {
      k2 = kart('Sonraki ders günü', '', '<p class="dp-buyuk">' + DA_GUN[gunNo(sonrakiDers.tarih)] + '</p><p class="dp-konu">' + tarihUzun(sonrakiDers.tarih) + '</p>', '');
    } else {
      k2 = kart('Dersi anlatacağın gün', '', '<p>Dönem içinde başka ders günü yok.</p>', '');
    }
    // Kart 3: Gelecek hafta
    var k3;
    if (!gelecek) k3 = kart('Gelecek hafta', '', '<p>Dönem sonu. Takvimde başka hafta yok.</p>', '');
    else if (gelecek.durum === 'tatil') {
      k3 = kart('Gelecek hafta', tarihOrta(gelecek.tarih) + ' ' + DA_GUN[gunNo(gelecek.tarih)],
        '<p class="dp-tatil">Ders yok: ' + hx(gelecek.neden) + '</p>' + (sonrakiDers ? '<p>Sonraki ders <b>' + tarihOrta(sonrakiDers.tarih) + '</b>: ' + etiket(sonrakiDers) + ' · ' + konuH(V, sonrakiDers, true) + '</p>' : ''), '');
    } else if (!dersVar(gelecek)) {
      k3 = kart('Gelecek hafta', tarihOrta(gelecek.tarih) + ' ' + DA_GUN[gunNo(gelecek.tarih)], '<p>Müfredattaki oturumlar bitiyor; tekrar ya da proje haftası.</p>', '');
    } else {
      k3 = kart('Gelecek hafta', tarihOrta(gelecek.tarih) + ' ' + DA_GUN[gunNo(gelecek.tarih)],
        '<p class="dp-oturum">' + etiket(gelecek) + '</p><p class="dp-konu">' + konuH(V, gelecek, true) + '</p>', '');
    }
    var durum = ilerdeMetin(T) + daTakvimMetin(T, T.ilerde == null ? T.guncel_no : null);

    // Dönem takvimi tablosu (ay ayraçlı)
    var satir = [], sonAy = '';
    H.forEach(function (h, i) {
      var d0 = tarih(h.tarih), ay = AY[d0.getMonth()] + ' ' + d0.getFullYear();
      if (ay !== sonAy) { satir.push('<tr class="dp-ay"><td colspan="5">' + ay + '</td></tr>'); sonAy = ay; }
      var dd = DURUM[h.durum] || ['', ''];
      var konu = h.durum === 'tatil' ? '<span class="dp-neden">' + hx(h.neden) + '</span>' : dersVar(h) ? konuH(V, h, true) : '<span class="dp-neden">Oturum kalmadı</span>';
      if (h.telafi) konu = '<span class="dp-chip tel">Telafi</span> ' + konu + (h.neden ? ' <small class="dp-neden">' + hx(h.neden) + '</small>' : '');
      satir.push('<tr class="' + (i === bi ? 'dp-bu ' : '') + (h.durum === 'tatil' ? 'dp-t' : '') + (h.tarih < bugun && i !== bi ? ' dp-gecmis' : '') + '">' +
        '<td class="dp-no">' + (h.telafi ? '' : (donemHaftasi(V, h.tarih) || '')) + '</td>' +
        '<td>' + tarihOrta(h.tarih) + ' <small>' + DA_GUN[gunNo(h.tarih)] + '</small></td>' +
        '<td class="dp-no">' + (h.durum === 'tatil' ? '–' : h.ozel ? 'Ek' : h.no ? nolar(h).join(', ') : '') + '</td>' +
        '<td>' + konu + '</td>' +
        '<td><span class="dp-chip ' + dd[1] + '">' + (i === bi && h.durum !== 'tatil' && h.durum !== 'islendi' ? 'Bu hafta' : dd[0]) + '</span></td></tr>');
    });
    var telSay = H.filter(function (h) { return h.telafi; }).length;
    var tablo = '<section class="pkart"><div class="dp-tbas"><h2>Dersin akademik takvimi</h2><span class="note">' + (H.length - telSay) + ' hafta · ' +
      H.filter(function (h) { return h.durum !== 'tatil' && !h.telafi; }).length + ' ders haftası · ' + H.filter(function (h) { return h.durum === 'tatil'; }).length + ' hafta ders yok' +
      (telSay ? ' · ' + telSay + ' telafi dersi' : '') +
      (T.tahmini_bitis ? ' · son oturum ' + tarihOrta(T.tahmini_bitis) : '') + '</span></div>' +
      '<div class="dp-kay"><table class="dp-tab"><thead><tr><th>Dönem haftası</th><th>Ders tarihi</th><th>Oturum</th><th>Konu</th><th>Durum</th></tr></thead><tbody>' +
      satir.join('') + '</tbody></table></div>' +
      (T.mufredat ? '<p class="note">Bu plan kurumun kendi müfredatına göre: kapalı haftalar atlanır, ek haftalar araya girer. <a href="mufredat.html?kurum=' + encodeURIComponent(s.kurum_id || '') + '&amp;ders=' + encodeURIComponent(s.ders_id || '') + '">Müfredatı aç</a></p>' : '') +
      (T.ilerleyen ? '<p class="note">Yoklaması alınan derste o gün işlenen konu yazar. Bu haftadan sonrası şubenin şu anki konusundan sırayla devam eder. Yoklaması olmayan geçmiş haftada sıradan beklenen konu durur.</p>' : '') +
      '<p class="note">Tatil ya da ders yapılamayan haftada oturum numarası ilerlemez; o haftanın oturumu bir sonraki ders haftasına kayar. Koordinatörün eklediği telafi günü ek ders olarak araya girer. Şubeye özel iptal (hastalık, yağış) Sınıflarım › Takvim planı’ndan eklenir.</p></section>';

    var olaylar = (V.olay || []).filter(function (o) {
      return !V.donem || !V.donem.baslangic || (o.bitis >= V.donem.baslangic && (!V.donem.bitis || o.baslangic <= V.donem.bitis));
    });
    var oHtml = V.olay == null ? '' : '<section class="pkart"><h2>Takvimdeki tatil ve etkinlikler</h2>' + (olaylar.length ? '<ul class="dp-olay">' + olaylar.map(function (o) {
      var kapsam = o.sube_id ? 'Bu şube' : o.kurum_id ? 'Kurum' : 'Genel';
      return '<li class="' + (o.bitis < bugun ? 'dp-gecmis' : '') + '"><b>' + tarihOrta(o.baslangic) + (o.bitis !== o.baslangic ? ' – ' + tarihOrta(o.bitis) : '') + '</b>' +
        '<span>' + hx(o.ad) + '</span><small>' + hx(TUR_AD[o.tur] || o.tur) + ' · ' + kapsam + (o.ders_var ? ' · telafi dersi' + (o.yerine_gun ? ' (' + DA_GUN[o.yerine_gun] + ' şubeleri)' : '') : o.ders_yok ? ' · ders yok' : ' · ders var') + '</small></li>';
    }).join('') + '</ul>' : '<p class="note">Bu dönem için takvimde olay yok.</p>') + '</section>';

    kok.innerHTML = ust + '<div class="dp-kartlar">' + k1 + k2 + k3 + '</div>' +
      (durum ? '<section class="pkart dp-durum"><p>' + durum + '</p></section>' : '') + tablo + oHtml + konuIsYeri(V);
    yuk.hidden = true; kok.hidden = false;
    konuIsKur(V, H, bu && bu.durum !== 'tatil' && dersVar(bu) ? bu : sonrakiDers);
    var b = kok.querySelector('tr.dp-bu');
    if (b && b.scrollIntoView) { var k = kok.querySelector('.dp-kay'); if (k) k.scrollTop = Math.max(0, b.offsetTop - 120); }
  }
  /* En altta: seçilen konu için Excel, yoklama, değerlendirme ve "işlendi" (js/konu-is.js, 6.83). Yalnız öğretmen rolünde, kendi şubesinde. */
  function konuIsYeri(V) { return daKurumRolu(P) && V.s.ogretmen_id === P.id && V.O.length ? '<section class="pkart kni" id="konu-is"></section>' : ''; }
  function konuIsKur(V, H, ilk) {
    var el = document.getElementById('konu-is'); if (!el) return;
    var l = [], gor = {}, bas = V.konuIs || {};
    function ekle(h, no, gunlu) {
      var o = no ? oturum(V, no) : null, a = o ? o.id : 'ek:' + h.tarih, ad = !h.nolar && h.baslik || (o || {}).baslik || '';
      if (h === ilk) ilk = a;
      var x = { anahtar: a, id: o && o.id, no: o && o.no, baslik: ad, bos: h.durum === 'kayitsiz', etiket: (o ? 'Oturum ' + o.no : 'Ek hafta') + ' · ' + ad + (gunlu ? ' (' + tarihOrta(h.tarih) + ')' : '') };
      // Kaydı olmayan geçmiş haftanın tahmini konusu sonra gerçek günüyle gelirse gerçek gün yazılır
      if (!gor[a]) l.push(gor[a] = x); else if (gor[a].bos && !x.bos) l[l.indexOf(gor[a])] = gor[a] = x;
    }
    H.forEach(function (h) { if (h.durum !== 'tatil' && dersVar(h)) nolar(h).slice().reverse().forEach(function (no) { ekle(h, no, true); }); });
    // Plan şubenin konusundan ilerlerken arada kalan konular da seçilebilsin (yoklaması geç girilecek ders)
    if (V.T && V.T.ilerleyen) {
      V.takvim.haftalar.forEach(function (h) { if (h.no) { var o = oturum(V, h.no); if (o && !gor[o.id]) ekle(h, h.no, false); } });
      if (!V.T.mufredat) l.sort(function (x, y) { return x.no - y.no; });
    }
    if (!l.length) l = V.O.map(function (o) { return { anahtar: o.id, id: o.id, no: o.no, baslik: o.baslik, etiket: 'Oturum ' + o.no + ' · ' + o.baslik }; });
    var konu = [bas.konu, ilk, V.s.guncel_oturum_id, l[0].anahtar].find(function (a) { return l.some(function (x) { return x.anahtar === a; }); });
    daKonuIs(el, { sb: sb, P: P, sube: V.s.id, subeler: [{ id: V.s.id, ad: V.s.ad }], konu: konu, konular: l, bas: bas.ileti,
      yenile: function (k, ileti) { return subeAc(V.s.id, { konu: k, ileti: ileti }); } });
    if (V.konuIs) el.scrollIntoView({ block: 'end' });
  }
  function kart(baslik, alt, icerik, dugme) {
    return '<section class="pkart dp-kart"><div class="dp-kb"><b>' + hx(baslik) + '</b><!--ne--></div>' + (alt ? '<span class="dp-alt">' + hx(alt) + '</span>' : '') +
      icerik + (dugme ? '<div class="dp-kd">' + dugme + '</div>' : '') + '</section>';
  }
}
if (typeof module !== 'undefined') module.exports = { daIlerleyenPlan: daIlerleyenPlan };
