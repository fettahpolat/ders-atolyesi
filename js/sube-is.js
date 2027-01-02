/* Ders Atölyesi · Şubenin açılması, alınması, bırakılması, devri ve silinmesi (docs/MIMARI.md 6.71)
   Ekranı Sınıflarım › Şube ayarları'dır (js/sinif.js: sekme=yeni, al, devir, sil). Derslerim (js/plan.js) aynı veriyi kart çizmek için okur.
   Öğretmen onaylı dersini ve kurumun boş şubesini seçip kendine alır, yoklaması olmayan şubesini bırakır (SQL 19). Boş şube yoksa yeni şube,
   işi biten şube için silme isteği gönderir (SQL 70, 6.63); şubesini başka öğretmene devreder (SQL 88, 6.80). Karar gerekiyorsa zümre başkanı
   verir. Asıl izinler veritabanındadır. */
var daSubeIs = (function () {
  var hx = function (s) { return daHx(s == null ? '' : s); };
  function sec(q) { return q.then(function (r) { if (r.error) throw r.error; return r.data || []; }); }
  function tarih(t) { return new Date(t).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' }); }
  function kayit(k) { return !k ? '' : (k.ogrenci || 0) + ' öğrenci, ' + (k.yoklama || 0) + ' ders kaydı' + (k.proje ? ', ' + k.proje + ' proje' : ''); }
  function bekleyen(SI, s) { return SI && SI.istekler.find(function (x) { return x.tur !== 'ekle' && x.durum === 'bekliyor' && x.sube_id === s.id; }); }
  var derssiz = 'Henüz onaylı dersin yok. Panelden verdiğin dersleri seç; zümre başkanın onaylayınca kurumunu, dersini ve şubeni seçip kendine atayabilirsin.';

  /* {S: şubelerim, OD: onaylı derslerim, K: kurumlar, SEC: boş şubeler (SQL 19 yoksa null), KS: sol menüdeki kurum, SI: sube_isteklerim
     (SQL 70 yoksa ya da önizlemede null), D: bu derslerin satırları} */
  function getir(sb, P) {
    return Promise.all([
      sec(sb.from('subeler').select('id, ad, ders_id, ders_gunu, kurum_id, baslangic').eq('ogretmen_id', P.id).order('ad')),
      sec(sb.from('ogretmen_ders').select('ders_id').eq('ogretmen_id', P.id).eq('durum', 'onaylandi')).catch(function () { return []; }),
      sec(sb.from('kurumlar').select('id, ad')).catch(function () { return []; }),
      sb.rpc('ogretmen_sube_secenekleri').then(function (r) { return r.error ? null : (r.data || []); }, function () { return null; }),
      daKurumGetir(P),
      P._oniz ? null : sb.rpc('sube_isteklerim').then(function (r) { return r.error ? null : r.data; }, function () { return null; })
    ]).then(function (a) {
      var V = { S: a[0], OD: a[1], K: a[2], SEC: a[3], KS: a[4], SI: a[5], D: [] };
      var ids = V.S.concat(V.OD).map(function (x) { return x.ders_id; }).filter(function (v, i, l) { return v && l.indexOf(v) === i; });
      return ids.length ? sec(sb.from('dersler').select('*').in('id', ids)).then(function (d) { V.D = d; return V; }) : V;
    });
  }
  function ders(V, id) { return V.D.find(function (x) { return x.id === id; }) || {}; }
  /* Kurum kurum: şubelerim, boş şubeler, üyelik. Öğretmen üyesi olunan ama şubesi olmayan kurum da gelir. */
  function gruplar(V) {
    var l = [];
    function grup(id) {
      var anah = id || '-', g = l.find(function (x) { return x.id === anah; });
      if (!g) {
        var k = (V.SEC || []).find(function (x) { return x.id === id; }), ad = V.K.find(function (x) { return x.id === id; }) || k;
        l.push(g = { id: anah, ad: ad ? ad.ad : 'Kurumu belirtilmemiş', S: [], bos: k ? k.bos_subeler || [] : [], uye: !!k });
      }
      return g;
    }
    V.S.forEach(function (s) { grup(s.kurum_id).S.push(s); });
    (V.SEC || []).forEach(function (k) { grup(k.id); });
    return l.sort(function (x, y) { return x.ad.localeCompare(y.ad, 'tr'); });
  }
  function verilen(V) {
    return V.D.filter(function (d) { return !d.arsiv && V.OD.some(function (o) { return o.ders_id === d.id; }); }).sort(function (x, y) { return (x.ad || '').localeCompare(y.ad || '', 'tr'); });
  }
  /* Bu kurumda verebildiği dersler: kurumun türüne uyanlar (6.38) */
  function burada(V, g) {
    var k = V.KS.liste.filter(function (x) { return x.id === g.id; });
    return verilen(V).filter(function (d) { return !k.length || daDersAcik({ ogt: true, id: '', liste: k }, d); });
  }
  function dogrudan(V, id) { return V.SI.dogrudan.indexOf(id) >= 0; }
  function dersSec(id, l) { return '<label>Ders<select id="' + id + '">' + l.map(function (d) { return '<option value="' + hx(d.id) + '">' + hx(d.ad) + (d.sinif ? ' (' + hx(d.sinif) + ')' : '') + '</option>'; }).join('') + '</select></label>'; }

  function yeni(V, g) {
    var l = burada(V, g); if (!l.length) return derssizBurada;
    var ben = l.every(function (d) { return dogrudan(V, d.id); }) && g.S.every(function (s) { return dogrudan(V, s.ders_id); });
    return '<div id="dp-yeni"><p class="note">' + (ben ? 'Şube hemen açılır ve sana atanır.' : 'İsteğin zümre başkanına gider. Onaylayınca şube açılır ve sana atanır; o zamana kadar hiçbir şey değişmez.') + '</p>' +
      '<div class="dp-al-satir">' + dersSec('yeni-ders', l) +
      '<label>Şube adı<input id="yeni-ad" type="text" maxlength="40" autocomplete="off" placeholder="Örnek: 4-B Çarşamba"></label>' +
      '<label>Ders günü<select id="yeni-gun"><option value="">Sonra belli olacak</option>' + [1, 2, 3, 4, 5, 6, 7].map(function (n) { return '<option value="' + n + '">' + DA_GUN[n] + '</option>'; }).join('') + '</select></label></div>' +
      (ben ? '' : '<div class="dp-al-satir"><label>Not (isteğe bağlı)<input id="yeni-not" type="text" maxlength="300" autocomplete="off" placeholder="Örnek: 15 öğrencilik yeni grup"></label></div>') +
      '<p class="note">Kurumda başka derse giren bir sınıfı (örnek: 5A) kendi dersine de almak için aynı adı yaz: öğrenci listesi o sınıftan gelir, sınıf kodun ayrı olur.</p>' +
      '<div class="dp-al-satir"><button class="btn primary" type="button" data-dp="yeni">' + (ben ? 'Şubeyi aç' : 'Zümre başkanına gönder') + '</button></div></div>';
  }
  var derssizBurada = '<p class="note">Bu kurumda verebileceğin onaylı dersin yok. Panelden bu kurumun dersini seç; zümre başkanın onaylayınca buradan şube alabilirsin.</p><a class="btn" href="panel.html">Panel</a>';
  function al(V, g, sube) {
    var l = burada(V, g), h = '<div id="dp-al"><h3>Kendine şube al</h3>';
    if (!V.SEC) h += '<p class="note">Boş şubeler şu an okunamadı. Sayfayı yenileyip yeniden dene.</p>';
    else if (!g.uye) h += '<p class="note">Bu kurumda öğretmen olarak kayıtlı değilsin. Kurumunu seç; zümre başkanın onaylayınca boş şubeler burada görünür.</p><button class="btn" type="button" data-kurum-sor="1">Kurumumu seç</button>';
    else if (!l.length) h += derssizBurada;
    else if (!g.bos.length) h += '<p class="note">Bu kurumda şu an boş şube yok. ' + (V.SI ? 'Yeni şube aç bölümünden yeni şube isteyebilirsin.' : 'Kurum yetkilisi şube açınca burada görünür.') + '</p>';
    else h += '<p class="note">Vereceğin dersi ve o dersi vereceğin şubeyi seç. Şube sana atanır, öğrenci listesi de seninle gelir.</p><div class="dp-al-satir">' + dersSec('al-ders', l) +
      '<label>Şube<select id="al-sube">' + g.bos.map(function (b) {
        return '<option value="' + hx(b.id) + '">' + hx(b.ad) + (b.ders_gunu ? ' · ' + DA_GUN[b.ders_gunu] : '') + ' · ' + (b.ogr_sayi || 0) + ' öğrenci</option>';
      }).join('') + '</select></label><button class="btn primary" type="button" data-dp="al">Şubeyi kendime al</button></div>';
    h += '</div>';
    if (V.SEC && g.uye && g.S.length) h += '<div id="dp-birak" class="sbi-ayri"><h3>Bir şubeyi bırak</h3><p class="note">Yalnız hiç yoklama alınmamış şubeyi bırakabilirsin. Bırakınca şube boşa düşer, öğrenciler şubede kalır.</p>' +
      '<div class="dp-al-satir">' + subeSec(V, g, 'birak-sube', sube) + '<button class="btn" type="button" data-dp="birak">Şubeyi bırak</button></div></div>';
    return h;
  }
  function subeSec(V, g, id, sube, ek) {
    return '<label>Şube<select id="' + id + '">' + g.S.map(function (s) { return '<option value="' + hx(s.id) + '"' + (s.id === sube ? ' selected' : '') + '>' + hx(s.ad) + ' · ' + hx(ders(V, s.ders_id).ad || 'Ders') + (ek ? ek(s) : '') + '</option>'; }).join('') + '</select></label>';
  }
  /* Öğrenci, yoklama, konu yeri, program saati ve kodlar olduğu gibi geçer (SQL 88, 6.80) */
  function devir(V, g, sube) {
    var SI = V.SI, ben = g.S.every(function (s) { return dogrudan(V, s.ders_id); });
    if (!SI.kisiler) return '<p class="note">Şube devri şu an kullanılamıyor.</p>';
    var bur = SI.kisiler.filter(function (k) { return k.kurumlar.indexOf(g.id) >= 0; }), obur = SI.kisiler.filter(function (k) { return k.kurumlar.indexOf(g.id) < 0; });
    var op = function (l) { return l.map(function (k) { return '<option value="' + hx(k.id) + '">' + hx(k.ad) + '</option>'; }).join(''); };
    return '<div id="dp-devir"><p class="note">Kurumun değişince kullan. Öğrenciler, yoklamalar, işlenen konular, projeler, ödevler, mesajlar ve ders saati yeni öğretmene geçer. Öğrenciler aynı sınıf kodu ve PIN ile girer.' +
      (ben ? '' : ' İsteğin zümre başkanına gider; onaylayana kadar şube sende kalır.') + '</p>' +
      (!SI.kisiler.length ? '<p class="note"><b>Zümrende devredebileceğin başka öğretmen yok.</b> Yeni öğretmen siteye kayıt olup hesabı onaylanınca burada görünür.</p></div>' :
      '<fieldset class="dp-dev"><legend>Hangi şubeler?</legend>' + g.S.map(function (s) {
        var b = bekleyen(SI, s), k = SI.subeler[s.id] || {};
        return '<label><input type="checkbox" name="dev-sube" value="' + hx(s.id) + '"' + (b ? ' disabled' : g.S.length === 1 ? ' checked' : '') + '><span><b>' + hx(s.ad) + '</b> · ' + hx(ders(V, s.ders_id).ad || 'Ders') + '<small>' +
          (b ? (b.tur === 'devir' ? 'Devir' : 'Silme') + ' onayı bekliyor' : hx(kayit(k))) + '</small></span></label>';
      }).join('') + '</fieldset>' +
      '<div class="dp-al-satir"><label>Yeni öğretmen<select id="dev-kisi"><option value="">Öğretmen seç</option>' + (bur.length ? '<optgroup label="Bu kurumda">' + op(bur) + '</optgroup>' : '') +
      (obur.length ? '<optgroup label="Zümredeki öbür öğretmenler">' + op(obur) + '</optgroup>' : '') + '</select></label>' +
      '<label>Not (isteğe bağlı)<input id="dev-not" type="text" maxlength="300" autocomplete="off" placeholder="Örnek: 3. haftada kaldık, 2 set eksik"></label>' +
      '<button class="btn primary" type="button" data-dp="devir">' + (ben ? 'Şubeyi devret' : 'Devir isteği gönder') + '</button></div>' +
      '<p class="note">Öğretmen listede yoksa önce siteye kayıt olmalı ve hesabı onaylanmalı.</p></div>');
  }
  function sil(V, g, sube) {
    var ben = g.S.every(function (s) { return dogrudan(V, s.ders_id); });
    return '<div id="dp-sil"><p class="note">' + (ben ? '' : 'İsteğin zümre başkanına gider; onaylayana kadar şuben olduğu gibi kalır. ') +
      'Silinen şube arşive kalkar: öğrencileri giriş yapamaz, ama yoklama, puan ve projeler silinmez. Zümre başkanı gerekirse geri alır.</p>' +
      '<div class="dp-al-satir">' + subeSec(V, g, 'sil-sube', sube, function (s) { var b = bekleyen(V.SI, s); return ' · ' + ((V.SI.subeler[s.id] || {}).ogrenci || 0) + ' öğrenci' + (b ? ' · onay bekliyor' : ''); }) +
      (ben ? '' : '<label>Neden (isteğe bağlı)<input id="sil-not" type="text" maxlength="300" autocomplete="off" placeholder="Örnek: Grup birleşti"></label>') +
      '<button class="btn tehlike" type="button" data-dp="sil">' + (ben ? 'Şubeyi sil' : 'Silme isteği gönder') + '</button></div></div>';
  }
  function istekler(V, g) {
    var l = V.SI ? V.SI.istekler.filter(function (x) { return x.kurum_id === g.id; }) : [];
    return !l.length ? '' : '<div id="dp-istek" class="sbi-ayri"><h3>Şube isteklerim</h3><ul class="dp-istek">' + l.map(function (x) {
      return '<li><div><b>' + ({ ekle: 'Yeni şube: ', sil: 'Şube silme: ', devir: 'Şube devri: ' }[x.tur] || '') + hx(x.ad) + (x.hedef ? ' → ' + hx(x.hedef) : '') + '</b><small>' + hx([x.ders, x.ders_gunu ? DA_GUN[x.ders_gunu] : '', tarih(x.olusturma)].filter(Boolean).join(' · ')) + '</small>' +
        (x.red_nedeni ? '<small>Neden: ' + hx(x.red_nedeni) + '</small>' : '') + '</div><span class="rozet ' + ({ bekliyor: 'bek', onaylandi: 'ok', reddedildi: 'red' }[x.durum] || '') + '">' +
        ({ bekliyor: 'Onay bekliyor', onaylandi: 'Onaylandı', reddedildi: 'Reddedildi' }[x.durum] || '') + '</span>' +
        (x.durum === 'bekliyor' ? '<button class="btn" type="button" data-dp="vazgec" data-id="' + hx(x.id) + '" aria-label="' + hx(x.ad) + ' isteğinden vazgeç">Vazgeç</button>' : '') + '</li>';
    }).join('') + '</ul></div>';
  }
  function grupBul(V, kurum) { var l = gruplar(V); return l.find(function (x) { return x.id === (kurum || '-'); }) || l[0] || null; }

  /* bolum: yeni | al | devir | sil · kurum: açılacak kurum · sube: seçili gelecek şube · ileti: son işin sonucu */
  function ciz(V, bolum, kurum, sube, ileti) {
    var l = gruplar(V), g = grupBul(V, kurum), KS = V.KS, h = '', son = '<p class="note sbi-durum" id="dp-durum" role="status">' + hx(ileti || '') + '</p>';
    if (!V.D.length && !V.S.length) return '<p class="note">' + derssiz + '</p><a class="btn primary" href="panel.html">Panel</a>' + son;
    if (!g) return '<p class="note">' + (daKurumBekleyen(KS) ? '<b>' + hx(daKurumBekleyen(KS)) + '</b> için onay bekleniyor. Zümre başkanın onaylayınca şubeler burada görünür.' : 'Henüz onaylı bir kurumun yok. Kurumunu seç; zümre başkanın onaylayınca şubeler burada görünür.') + '</p>' +
      (KS.yok ? '' : '<button class="btn primary" type="button" data-kurum-sor="1">' + (daKurumBekleyen(KS) ? 'Kurumlarımı düzenle' : 'Kurumumu seç') + '</button>') + son;
    if (!KS.id && l.length > 1) h += '<div class="dp-al-satir sbi-kurum"><label>Kurum<select id="is-kurum">' + l.map(function (x) { return '<option value="' + hx(x.id) + '"' + (x === g ? ' selected' : '') + '>' + hx(x.ad) + '</option>'; }).join('') + '</select></label></div>';
    if (bolum === 'al') h += al(V, g, sube);
    else if (!V.SI) h += '<p class="note">Bu bölüm şu an kullanılamıyor.</p>';
    else if (bolum === 'yeni') h += yeni(V, g);
    else if (!g.S.length) h += '<p class="note">' + hx(g.ad) + ' kurumunda şuben yok.</p>';
    else h += bolum === 'devir' ? devir(V, g, sube) : sil(V, g, sube);
    return h + son + istekler(V, g);
  }

  /* Düğmeye basılınca: eksik varsa durum satırına yazar. Gönderirse {ileti, hepsi} döner; hepsi: şube listesi değişti, sayfa baştan okunmalı. */
  function yap(sb, V, kok, b, kurum) {
    var ne = b.getAttribute('data-dp'), g = grupBul(V, kurum), SI = V.SI, durum = document.getElementById('dp-durum'), is;
    var deg = function (id) { var e = document.getElementById(id); return e ? e.value.trim() : ''; };
    function dur(t, e) { durum.textContent = t; if (e) e.focus(); return Promise.resolve(null); }
    if (ne === 'yeni') {
      if (!deg('yeni-ad')) return dur('Önce şubenin adını yaz.', document.getElementById('yeni-ad'));
      is = sb.rpc('sube_ekle_iste', { p_kurum: g.id, p_ders: deg('yeni-ders'), p_ad: deg('yeni-ad'), p_ders_gunu: deg('yeni-gun') ? +deg('yeni-gun') : null, p_aciklama: deg('yeni-not') || null });
    } else if (ne === 'sil') {
      var ss = g.S.find(function (x) { return x.id === deg('sil-sube'); }), ben2 = dogrudan(V, ss.ders_id);
      if (!confirm('"' + ss.ad + '" şubesi ' + (ben2 ? 'silinsin mi?' : 'için silme isteği gönderilsin mi?') + '\n\nŞubede ' + kayit(SI.subeler[ss.id]) + ' var. ' +
        (ben2 ? 'Şube arşive kalkar, kayıtlar silinmez; öğrenciler giriş yapamaz.' : 'Zümre başkanı onaylayana kadar hiçbir şey değişmez.'))) return Promise.resolve(null);
      is = sb.rpc('sube_sil_iste', { p_sube: ss.id, p_aciklama: deg('sil-not') || null });
    } else if (ne === 'devir') {
      var isaretli = Array.prototype.map.call(kok.querySelectorAll('[name=dev-sube]:checked'), function (c) { return c.value; });
      var ds = g.S.filter(function (x) { return isaretli.indexOf(x.id) >= 0; }), ks = document.getElementById('dev-kisi');
      if (!ds.length) return dur('Önce devredeceğin şubeyi işaretle.');
      if (!ks.value) return dur('Yeni öğretmeni seç.', ks);
      var ben3 = ds.every(function (x) { return dogrudan(V, x.ders_id); }), kAd = ks.options[ks.selectedIndex].text;
      if (!confirm(ds.map(function (x) { return '"' + x.ad + '" (' + kayit(SI.subeler[x.id]) + ')'; }).join(', ') + '\n\n' + kAd + (ben3 ? ' adlı öğretmene devredilsin mi? Şube hemen geçer, sende görünmez.' : ' adlı öğretmene devredilmesi için istek gönderilsin mi? Zümre başkanı onaylayana kadar şube sende kalır.'))) return Promise.resolve(null);
      is = sb.rpc('sube_devir_iste', { p_subeler: ds.map(function (x) { return x.id; }), p_hedef: ks.value, p_aciklama: deg('dev-not') || null });
    } else if (ne === 'vazgec') is = sb.rpc('sube_istek_vazgec', { p_istek: b.getAttribute('data-id') });
    else if (ne === 'al') is = sb.rpc('ogretmen_sube_al', { p_sube: deg('al-sube'), p_ders: deg('al-ders') });
    else if (ne === 'birak') {
      var sel = document.getElementById('birak-sube');
      if (!confirm('"' + sel.options[sel.selectedIndex].text + '" şubesini bırakmak istiyor musun?')) return Promise.resolve(null);
      is = sb.rpc('ogretmen_sube_birak', { p_sube: sel.value });
    } else return Promise.resolve(null);
    b.disabled = true; durum.textContent = 'Kaydediliyor…';
    return is.then(function (r) {
      if (r.error) throw r.error;
      var hemen = !!(r.data && r.data.durum === 'onaylandi');
      return { hepsi: hemen || ne === 'al' || ne === 'birak', ileti: { al: 'Şube sana atandı; eğitim yılına göre bu haftanın konusundan açıldı.', birak: 'Şube bırakıldı.', vazgec: 'İstek geri çekildi.',
        yeni: hemen ? 'Şube açıldı ve sana atandı.' : 'İsteğin zümre başkanına gitti. Sonucu aşağıda, "Şube isteklerim" bölümünde görürsün.',
        devir: hemen ? 'Şube devredildi.' : 'Devir isteğin zümre başkanına gitti. Sonucu aşağıda, "Şube isteklerim" bölümünde görürsün.',
        sil: hemen ? 'Şube arşive kaldırıldı.' : 'Silme isteğin zümre başkanına gitti. Sonucu aşağıda, "Şube isteklerim" bölümünde görürsün.' }[ne] };
    }).catch(function (er) { b.disabled = false; durum.textContent = (er && er.message) || String(er); return null; });
  }
  return { getir: getir, gruplar: gruplar, verilen: verilen, bekleyen: bekleyen, kayit: kayit, tarih: tarih, derssiz: derssiz, ciz: ciz, yap: yap };
})();
