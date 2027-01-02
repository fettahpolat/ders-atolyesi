/* Ders Atölyesi · İş takibi (isler.html) · SQL 82, 87 ve 91, docs/MIMARI.md 6.75, 6.79, 6.84
   Kendi listem (yalnız sahibi görür), bana gelenler, üstlerimden taleplerim, alttakilere verdiğim işler.
   Kim kime iş verir ya da talep gönderir kuralını veritabanı uygular (is_ust_mu). Ortak iskelet: js/yarisma.js yrTemel. */
function initIsler() {
  var T = yrTemel('İş takibi', 'itk', 'isler.html'), hx = T.hx;
  var L = [], KIM = [], KAR = null, REH = null, S = { sekme: 'kendi', biten: false, form: '', ac: '', sor: '', kisi: '' }, mesgul = false, LISTE = 'yonetim', yalnizKendi = false;
  var SEKME = {
    kendi: { ad: 'Kendi işlerim', yeni: 'İş ekle', bos: 'Listen boş. Yapacağın ilk işi ekle.', not: 'Bu listeyi yalnız sen görürsün.' },
    gelen: { ad: 'Bana gelenler', bos: 'Sana gelen açık iş ya da talep yok.', not: 'Üstlerinin verdiği işler ve sana gelen talepler.' },
    talep: { ad: 'Taleplerim', yeni: 'Talep gönder', bos: 'Açık talebin yok.', not: 'Koordinatöründen ve öbür üstlerinden istediklerin.' },
    verdim: { ad: 'Verdiğim işler', yeni: 'İş ver', bos: 'Takip ettiğin açık iş yok.', not: 'Verdiğin işleri kim, ne zaman bitirdi buradan görürsün.' },
    kisiler: { ad: 'Kişiler', not: 'İş yürüttüğün kişilerin e-postası ve telefonu. Bu rehberi yalnız sen görürsün.' }
  };

  T.basla(function () {
    var P = T.P;
    if (P._oniz) { T.bilgi('Rol önizlemesinde iş takibi gösterilmez.'); return; }
    // Zümre başkanı aynı zamanda ders verir: öğretmen rolündeki listesi yönetim listesinden ayrıdır
    LISTE = P._rol === 'ogretmen' || (!P._rol && P.unvan === 'ogretmen') ? 'ogretmen' : 'yonetim';
    yalnizKendi = LISTE === 'ogretmen' && P.unvan !== 'ogretmen';
    return getir().then(function () { adres(); if (!SEKME[S.sekme] || !sekmeler().some(function (k) { return k === S.sekme; })) S.sekme = 'kendi'; ciz(); T.goster(); isAc(); }, function (e) { T.bilgi(hata(e)); });
  }, true);

  function hata(e) {
    var m = (e && e.message) || String(e || '');
    return /is_\w+/.test(m) && /could not find|does not exist|schema cache/i.test(m) ? 'İş takibi henüz açılmadı.' : T.hata(e);
  }
  function rpc(ad, p) { return T.sec(T.sb.rpc(ad, p)); }
  function getir() { return Promise.all([rpc('is_listesi'), rpc('is_kisiler'), rpc('is_kararlari').catch(function () { return null; }), rpc('is_rehber_listesi').catch(function () { return null; })]).then(function (a) {
    L = a[0]; KIM = a[1]; KAR = a[2]; REH = a[3]; // REH null: 91 yok, Kişiler sekmesi ve iletişim satırı çıkmaz
    // 87 yoksa null: karar düğmesi çıkmaz, kişi önerileri azalır
    (KAR ? KAR.bagli : []).forEach(function (b) { var i = bul(b.is_id); if (i) i.karar = b; });
  }); }
  function kucuk(s) { return String(s || '').trim().replace(/\s+/g, ' ').toLocaleLowerCase('tr'); }
  /* "Kiminle?" seçenekleri, gruplu; aynı ad bir kez çıkar */
  function kiminle(secili) {
    var g = {}, h = '', ek = function (ad, l) {
      l = l.filter(function (x) { var k = kucuk(x.ad); if (!k || g[k]) return false; g[k] = 1; return true; }).sort(function (a, b) { return a.ad.localeCompare(b.ad, 'tr'); });
      if (l.length) h += '<optgroup label="' + ad + '">' + l.map(function (x) { return '<option value="' + hx(x.ad) + '"' + (kucuk(x.ad) === kucuk(secili) ? ' selected' : '') + '>' + hx(x.ad + (x.ek ? ' · ' + x.ek : '')) + '</option>'; }).join('') + '</optgroup>';
    }, al = function (k) { return (KAR ? KAR.kisiler : []).filter(function (x) { return x.grup === k; }); };
    ek('Rehberim', (REH || []).map(function (k) { return { ad: k.ad, ek: k.gorev }; }));
    ek('Siteyi kullananlar', KIM.map(function (k) { return { ad: k.ad, ek: k.unvan }; }));
    ek('Öğretmenler', al('ogretmen')); ek('Bilgi evi yöneticileri', al('yonetici')); ek('Toplantılarda adı geçenler', al('toplanti'));
    ek('Daha önce yazdıkların', L.filter(function (i) { return i.tur === 'kendi' && i.ilgili; }).map(function (i) { return { ad: i.ilgili }; }));
    return '<option value="">Seçilmedi</option>' + h + '<option value="*">Başka biri, adını yazacağım</option>';
  }
  function adres() { var u = new URLSearchParams(location.search).get('sekme'); if (u) S.sekme = u; else if (!yalnizKendi && !say('kendi') && L.some(function (i) { return i.yeni && yer(i) === 'gelen'; })) S.sekme = 'gelen'; }
  /* toplanti.html'den gelince o işi açıp gösterir (?is=) */
  function isAc() { var i = bul(new URLSearchParams(location.search).get('is')); if (!i || yer(i) !== S.sekme) return; S.ac = i.id; S.biten = !acik(i); ciz(); document.getElementById('itk-' + i.id).scrollIntoView({ block: 'center' }); }
  function bugun() { return new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/Istanbul' }); }
  function fark(a, b) { return Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 864e5); }
  function ekle(t, n) { return new Date(Date.parse(t + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10); }
  function acik(i) { return i.durum === 'acik' || i.durum === 'suruyor'; }
  function yer(i) { return i.tur === 'kendi' ? (i.liste === LISTE ? 'kendi' : 'baska') : i.alan_ben ? 'gelen' : i.tur === 'talep' ? 'talep' : 'verdim'; }
  function bul(id) { return L.find(function (i) { return i.id === id; }); }
  function kisiler(ust) { return KIM.filter(function (k) { return k.ust === ust; }); }
  function sekmeler() {
    if (yalnizKendi) return REH ? ['kendi', 'kisiler'] : ['kendi'];
    return ['kendi', 'gelen', 'talep', 'verdim', 'kisiler'].filter(function (k) {
      if (k === 'kisiler') return !!REH;
      var var1 = L.some(function (i) { return yer(i) === k; });
      return k === 'verdim' ? var1 || kisiler(false).length : k === 'talep' ? var1 || kisiler(true).length || T.P.unvan === 'zumre_baskani' || T.P.unvan === 'kurum_yoneticisi' : true;
    });
  }
  function say(k) { return k === 'kisiler' ? REH.length : L.filter(function (i) { return yer(i) === k && acik(i); }).length; }

  function durumAd(i) {
    var t = i.tur === 'talep';
    return { acik: t ? 'Yanıt bekliyor' : 'Başlanmadı', suruyor: t ? 'Kabul edildi, yapılıyor' : 'Sürüyor', bitti: t ? 'Karşılandı' : 'Bitti', red: 'Karşılanmadı', iptal: 'Vazgeçildi' }[i.durum];
  }
  function sureAd(i) {
    var f;
    if (!acik(i)) {
      if (i.durum !== 'bitti') return T.tarih(i.bitis) + ' günü kapandı';
      f = fark(i.tanim, i.bitis);
      return (f > 0 ? f + ' günde bitti' : 'Aynı gün bitti') + (i.son_gun ? i.bitis > i.son_gun ? ', ' + fark(i.son_gun, i.bitis) + ' gün geç' : ', zamanında' : '');
    }
    if (!i.son_gun) return '';
    f = fark(bugun(), i.son_gun);
    return f > 0 ? f + ' gün kaldı' : f === 0 ? 'Son gün bugün' : -f + ' gün gecikti';
  }
  function sureSinif(i) { if (!acik(i) || !i.son_gun) return ''; var f = fark(bugun(), i.son_gun); return f < 0 ? ' gec' : f <= 2 ? ' yakin' : ''; }

  function ciz() {
    var sk = SEKME[S.sekme], hepsi = L.filter(function (i) { return yer(i) === S.sekme; }), l = hepsi.filter(function (i) { return acik(i) === !S.biten; });
    if (S.sekme === 'kendi' && !S.biten && S.kisi) { var sz = l.filter(function (i) { return S.kisi === '-' ? !i.ilgili : kucuk(i.ilgili) === S.kisi; }); if (sz.length) l = sz; else S.kisi = ''; }
    if (S.biten) l.sort(function (a, b) { return a.bitis < b.bitis ? 1 : a.bitis > b.bitis ? -1 : 0; });
    var ac = hepsi.filter(acik), gec = ac.filter(function (i) { return i.son_gun && i.son_gun < bugun(); }).length, h = '';
    h += '<section class="pkart"><h1>İş takibi</h1><p id="itk-msg" class="hmsg yr-msg" role="status" hidden></p>' + rolNotu();
    if (sekmeler().length > 1) h += '<div class="itk-sek" role="tablist" aria-label="İş listeleri">' + sekmeler().map(function (k) {
      var yeni = L.some(function (i) { return i.yeni && yer(i) === k; });
      return '<button type="button" role="tab" aria-selected="' + (k === S.sekme) + '" data-a="sekme" data-k="' + k + '">' + SEKME[k].ad + ' <em>' + say(k) + '</em>' + (yeni ? '<i class="itk-nok" title="Yeni"><span class="itk-gizli">yeni var</span></i>' : '') + '</button>';
    }).join('') + '</div>';
    if (S.sekme === 'kisiler') { T.kok.innerHTML = h + kisiSayfa(); return; }
    h += '<p class="note">' + sk.not + '</p><div class="itk-arac"><div class="itk-sec" role="group" aria-label="Göster">' +
      [[false, 'Açık', ac.length], [true, 'Kapanan', hepsi.length - ac.length]].map(function (x) { return '<button type="button" aria-pressed="' + (S.biten === x[0]) + '" data-a="biten" data-k="' + (x[0] ? 1 : '') + '">' + x[1] + ' (' + x[2] + ')</button>'; }).join('') + '</div>' +
      (sk.yeni && !S.form ? '<button type="button" class="btn primary" data-a="yeni">' + sk.yeni + '</button>' : '') + '</div>';
    if (S.sekme === 'kendi' && !S.biten) h += kararSec() + kisiSuz(ac);
    if (gec && !S.biten) h += '<p class="itk-gec">' + gec + ' işin son günü geçti.</p>';
    if (S.form === 'yeni') h += form({});
    h += '</section>';
    h += l.length ? '<ul class="itk-liste">' + l.map(satir).join('') + '</ul>' : S.form === 'yeni' ? '' : '<p class="pbos itk-bos">' + (S.biten ? 'Kapanan kayıt yok.' : sk.bos) + '</p>';
    T.kok.innerHTML = h;
  }
  /* Kişi rehberi (91, 6.84): işe ad üzerinden bağlanır, "Kiminle?" seçilince satırda e-posta ve telefon çıkar */
  function rehber(ad) { var k = kucuk(ad); return k ? (REH || []).find(function (r) { return kucuk(r.ad) === k; }) : null; }
  function ulas(r) {
    return (r.eposta ? '<a class="btn" href="mailto:' + hx(encodeURIComponent(r.eposta).replace(/%40/g, '@')) + '">' + hx(r.eposta) + '</a>' : '') +
      (r.telefon ? '<a class="btn" href="tel:' + hx(r.telefon.replace(/[^0-9+]/g, '')) + '">' + hx(r.telefon) + '</a>' : '');
  }
  function kisiSayfa() {
    var g = {}, eksik = L.filter(function (i) { var k = kucuk(i.ilgili); if (i.tur !== 'kendi' || i.liste !== LISTE || !acik(i) || !k || g[k] || rehber(k)) return false; g[k] = 1; return true; }).map(function (i) { return i.ilgili; });
    eksik.sort(function (a, b) { return a.localeCompare(b, 'tr'); });
    var h = '<p class="note">' + SEKME.kisiler.not + '</p>' + (S.form === 'kisi' ? kisiForm({ ad: S.ad }) : '<div class="itk-arac"><button type="button" class="btn primary" data-a="kisiyeni">Kişi ekle</button></div>');
    if (eksik.length && S.form !== 'kisi') h += '<p class="note">Açık işlerinde adı geçen, bilgisi henüz yazılmamış kişiler:</p><div class="itk-dug">' + eksik.map(function (a) { return '<button type="button" class="btn" data-a="kisiyeni" data-k="' + hx(a) + '">' + hx(a) + ': bilgi ekle</button>'; }).join('') + '</div>';
    h += '</section>';
    var l = REH.slice().sort(function (a, b) { return a.ad.localeCompare(b.ad, 'tr'); });
    return h + (l.length ? '<ul class="itk-liste">' + l.map(function (r) {
      if (S.form === 'k:' + r.id) return '<li class="itk-oge duz">' + kisiForm(r) + '</li>';
      return '<li class="itk-oge" data-kisi="' + r.id + '"><b>' + hx(r.ad) + '</b>' + (r.gorev ? '<p class="itk-kim">' + hx(r.gorev) + '</p>' : '') + '<div class="itk-dug itk-kbil">' + ulas(r) +
        '<button type="button" class="btn" data-a="kisiduz" data-k="' + r.id + '">Değiştir</button><button type="button" class="btn" data-a="kisisil" data-k="' + r.id + '">Sil</button></div></li>';
    }).join('') + '</ul>' : S.form === 'kisi' ? '' : '<p class="pbos itk-bos">Rehberin boş. İlk kişiyi ekle.</p>');
  }
  function kisiForm(r) {
    return '<form class="itk-form" data-f="kisi" data-id="' + hx(r.id || '') + '"><h2>' + (r.id ? 'Kişiyi değiştir' : 'Kişi ekle') + '</h2><div class="itk-iki">' +
      '<label>Adı soyadı<input name="ad" required minlength="2" maxlength="80" autocomplete="off" value="' + hx(r.ad || '') + '"></label>' +
      '<label>Görevi (isteğe bağlı)<input name="gorev" maxlength="80" autocomplete="off" value="' + hx(r.gorev || '') + '" placeholder="Örnek: Koordinatör"></label>' +
      '<label>E-posta<input name="eposta" type="email" maxlength="160" autocomplete="off" value="' + hx(r.eposta || '') + '"></label>' +
      '<label>Telefon<input name="telefon" type="tel" maxlength="20" autocomplete="off" value="' + hx(r.telefon || '') + '" placeholder="0500 000 00 00"></label></div>' +
      (r.id ? '<p class="note">Adını değiştirirsen kendi listendeki işlerde de değişir.</p>' : '') + '<p class="hmsg hata" data-hata role="alert" hidden></p>' +
      '<div class="itk-dug"><button class="btn primary">Kaydet</button><button type="button" class="btn" data-a="vazgec">Vazgeç</button></div></form>';
  }
  /* İşin satırında, "Kiminle?"nin altında */
  function kisiSatir(i) {
    if (!REH || i.tur !== 'kendi' || !i.ilgili) return '';
    var r = rehber(i.ilgili); if (S.form === 'i:' + i.id) return kisiForm(r || { ad: i.ilgili });
    return r || acik(i) ? '<div class="itk-dug itk-kbil">' + (r ? ulas(r) : '') + (acik(i) ? dg('iskisi', r ? 'Bilgiyi değiştir' : 'E-posta ve telefon ekle', i) : '') + '</div>' : '';
  }
  /* Kararların tarihi altında çoklu seçim; seçilen, Kendi işlerim listesine girer */
  var KIMLE = { sef: 'Şef', koordinator: 'Koordinatör', danisman: 'Eğitim danışmanı', zumre: 'Zümre' };
  function kararAd(k) { return T.tarih(k.tarih) + ' ' + (KIMLE[k.kime] || '').toLocaleLowerCase('tr') + ' toplantısı'; }
  function kararSec() {
    var l = LISTE === 'yonetim' && KAR ? KAR.secenek : [], son = '', h = '';
    if (!l.length || S.form === 'yeni') return '';
    if (S.form !== 'karar') return '<p class="itk-rol"><span>Toplantılarda alınan ' + l.length + ' açık karar bu listede değil.</span> <button type="button" class="btn" data-a="kararsec">Karar seç ve ekle</button></p>';
    l.forEach(function (k) {
      if (k.toplanti_id !== son) { h += (son ? '</fieldset>' : '') + '<fieldset class="itk-kisi itk-kar"><legend>' + hx(kararAd(k)) + '</legend><label class="hep"><input type="checkbox" data-hepsi> <span>Hepsini seç</span></label>'; son = k.toplanti_id; }
      h += '<label><input type="checkbox" name="karar" value="' + k.id + '"> <span>' + hx(k.metin) + (k.sorumlu || k.son_gun ? '<small>' + hx([k.sorumlu, k.son_gun && 'son gün ' + T.tarih(k.son_gun)].filter(Boolean).join(' · ')) + '</small>' : '') + '</span></label>';
    });
    return '<form class="itk-form" data-f="karar"><h2>Hangi kararları listene alıyorsun?</h2>' + h + '</fieldset><p class="note">Karar toplantının altında da durur. Birinde bitince öbüründe de biter.</p><p class="hmsg hata" data-hata role="alert" hidden></p><div class="itk-dug"><button class="btn primary">Seçtiklerimi ekle</button><button type="button" class="btn" data-a="vazgec">Vazgeç</button></div></form>';
  }
  function kisiSuz(ac) {
    var g = {}, bos = 0; ac.forEach(function (i) { var k = kucuk(i.ilgili); if (!k) bos++; else (g[k] = g[k] || { ad: i.ilgili, n: 0 }).n++; });
    var l = Object.keys(g).sort(function (a, b) { return g[a].ad.localeCompare(g[b].ad, 'tr'); }); if (!l.length || ac.length < 2) return '';
    return '<div class="itk-suz"><label>Kiminle yapılacak<select data-suz>' + T.secenek([['', 'Hepsi (' + ac.length + ')']].concat(l.map(function (k) { return [k, g[k].ad + ' (' + g[k].n + ')']; }), bos ? [['-', 'Kişi seçilmeyenler (' + bos + ')']] : []), S.kisi) + '</select></label></div>';
  }
  function rolNotu() {
    if (!yalnizKendi) return '';
    var n = L.filter(function (i) { return i.tur === 'kendi' ? i.liste === 'yonetim' && acik(i) : i.alan_ben && acik(i) || i.yeni; }).length, r = yonetimRolu();
    return '<p class="itk-rol">Bu, öğretmenlik işlerinin listesi. ' + (n ? 'Yönetim listende ' + n + ' kayıt var.' : 'Yönetim işlerin ayrı listede durur.') +
      (r ? ' <button type="button" class="btn" data-a="rol">' + hx(r.ad) + ' listesine geç</button>' : '') + '</p>';
  }
  function yonetimRolu() { var l = daYanRoller().filter(function (r) { return r.id !== 'ogretmen' && r.id !== 'gelistirici'; }); return l.find(function (r) { return r.id === 'zumre'; }) || l[0]; }

  function satir(i) {
    if (S.form === i.id) return '<li class="itk-oge duz">' + form(i) + '</li>';
    var ac = S.ac === i.id, sec = i.tur === 'kendi' && acik(i), kim = i.tur === 'kendi' ? (i.ilgili && !sec ? 'Kiminle: ' + i.ilgili : '') : i.alan_ben ? i.veren + (i.veren_unvan ? ' (' + i.veren_unvan + ')' : '') + (i.tur === 'talep' ? ' senden istedi' : ' verdi')
      : i.alan + (i.alan_unvan ? ' (' + i.alan_unvan + ')' : '') + (i.alan_gordu ? '' : ' · henüz görmedi');
    var g = i.son_gun ? fark(i.tanim, i.son_gun) : 0;
    return '<li class="itk-oge' + sureSinif(i) + (acik(i) ? '' : ' kapali') + '" id="itk-' + i.id + '"><div class="itk-bas"><button type="button" class="itk-ad" data-a="ac" data-id="' + i.id + '" aria-expanded="' + ac + '"><b>' + hx(i.baslik) + '</b>' +
      (i.yeni ? '<span class="itk-rz yeni">Yeni</span>' : '') + (i.onemli ? '<span class="itk-rz onemli">Önemli</span>' : '') + '<span class="itk-rz ' + i.durum + '">' + durumAd(i) + '</span></button>' + hizli(i) + '</div>' +
      (i.karar ? '<p class="itk-kim"><a href="toplanti.html?t=' + i.karar.toplanti_id + '">' + hx(kararAd(i.karar)) + '</a> kararı</p>' : '') +
      (sec ? '<label class="itk-kmn">Kiminle?<select data-kiminle="' + i.id + '">' + kiminle(i.ilgili) + '</select></label>' : '') +
      (kim ? '<p class="itk-kim">' + hx(kim) + '</p>' : '') +
      kisiSatir(i) +
      '<p class="itk-tar"><span>Tanımlandı: ' + T.tarih(i.tanim) + '</span><span>Son gün: ' + (i.son_gun ? T.tarih(i.son_gun) + (g > 0 ? ' (' + g + ' gün süre)' : ' (aynı gün)') : 'yok') + '</span>' + (sureAd(i) ? '<b class="itk-sure">' + sureAd(i) + '</b>' : '') + '</p>' +
      (ac ? ayrinti(i) : '') + '</li>';
  }
  function dg(a, ad, i, ek, sinif) { return '<button type="button" class="btn' + (sinif || '') + '" data-a="' + a + '" data-id="' + i.id + '"' + (ek ? ' data-k="' + ek + '"' : '') + '>' + ad + '</button>'; }
  function hizli(i) { return i.alan_ben && acik(i) ? dg('durum', i.tur === 'talep' ? 'Karşılandı' : 'Bitti', i, 'bitti', ' itk-bit') : ''; }
  function ayrinti(i) {
    var d = '';
    if (i.alan_ben) {
      if (i.durum === 'acik') d += dg('durum', i.tur === 'talep' ? 'Kabul et' : 'Başladım', i, 'suruyor');
      if (acik(i) && i.tur === 'talep') d += dg('sor', 'Karşılanamaz', i, 'red');
      if (!acik(i) && i.durum !== 'iptal') d += dg('durum', 'Yeniden aç', i, 'acik');
    }
    if (i.veren_ben) {
      if (acik(i)) d += dg('duzenle', 'Düzenle', i);
      if (i.tur !== 'kendi') d += acik(i) ? dg('sor', 'Vazgeç', i, 'iptal') : dg('sor', i.durum === 'bitti' ? 'Eksik var, yeniden aç' : 'Yeniden aç', i, 'acik');
    }
    if (i.tur === 'kendi') d += dg('sil', 'Sil', i);
    var h = '<div class="itk-ic">' + (i.aciklama ? '<p class="itk-ac">' + hx(i.aciklama) + '</p>' : '');
    if (i.hareketler.length) h += '<ol class="itk-har">' + i.hareketler.map(function (x) {
      return '<li' + (x.ben ? ' class="ben"' : '') + '><small>' + (x.ben ? 'Sen' : hx(x.kim)) + ' · ' + new Date(x.zaman).toLocaleString('tr-TR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Istanbul' }) + '</small>' +
        (x.ne === 'not' ? '' : '<b>' + (x.ne === 'durum' ? hx(durumAd({ tur: i.tur, durum: x.deger })) : x.ne === 'sure' ? (x.deger ? 'Yeni son gün: ' + T.tarih(x.deger) : 'Son gün kaldırıldı') : 'İşin yazısı değişti') + '</b>') + (x.metin ? '<p>' + hx(x.metin) + '</p>' : '') + '</li>';
    }).join('') + '</ol>';
    if (S.sor) h += '<form class="itk-yaz" data-f="sor" data-id="' + i.id + '"><label>' + (S.sor === 'red' ? 'Neden karşılanamıyor?' : S.sor === 'iptal' ? 'Neden vazgeçtin? (isteğe bağlı)' : 'Eksik kalan ne? (isteğe bağlı)') +
      '<textarea name="m" rows="2" maxlength="1000"' + (S.sor === 'red' ? ' required' : '') + '></textarea></label><div class="itk-dug"><button class="btn primary">' + (S.sor === 'red' ? 'Karşılanamaz olarak kapat' : S.sor === 'iptal' ? 'Vazgeç ve kapat' : 'Yeniden aç') + '</button>' + dg('sorma', 'Geri dön', i) + '</div></form>';
    else h += '<form class="itk-yaz" data-f="not" data-id="' + i.id + '"><label>' + (i.tur === 'kendi' ? 'Not ekle' : 'Not yaz (karşı taraf da görür)') + '<textarea name="m" rows="2" maxlength="1000" required></textarea></label><div class="itk-dug"><button class="btn">Notu kaydet</button>' + d + '</div></form>';
    return h + '</div>';
  }

  function form(i) {
    var tur = i.id ? i.tur : { kendi: 'kendi', talep: 'talep', verdim: 'is' }[S.sekme], ust = tur === 'talep', l = kisiler(ust), h = '';
    if (!i.id && tur !== 'kendi' && !l.length) return '<div class="itk-form"><p>' + (ust ? 'Üstlerinden siteye giriş hesabı olan yok. Koordinatörünün hesabı açılınca adı burada çıkar. O güne kadar talebini Kendi işlerim listesine ekleyip "Kiminle?" yerine adını yazabilirsin.' : 'İş verebileceğin kimse yok.') + '</p><div class="itk-dug"><button type="button" class="btn" data-a="vazgec">Kapat</button></div></div>';
    if (!i.id && ust) h += '<label>Kimden istiyorsun?<select name="alan" required>' + T.secenek((l.length > 1 ? [['', 'Seç']] : []).concat(l.map(function (k) { return [k.id, k.ad + ' · ' + k.unvan]; })), '') + '</select></label>';
    if (!i.id && tur === 'is') h += '<fieldset class="itk-kisi"><legend>Kime veriyorsun?</legend>' + l.map(function (k) { return '<label><input type="checkbox" name="alan" value="' + k.id + '"' + (l.length === 1 ? ' checked' : '') + '> <span>' + hx(k.ad) + '<small>' + hx(k.unvan) + '</small></span></label>'; }).join('') + '</fieldset>';
    return '<form class="itk-form" data-f="is" data-id="' + hx(i.id || '') + '" data-tur="' + tur + '"><h2>' + (i.id ? 'Düzenle' : SEKME[S.sekme].yeni) + '</h2>' + h +
      '<label>' + (ust ? 'Ne istiyorsun?' : 'Yapılacak iş') + '<input name="baslik" required minlength="2" maxlength="160" autocomplete="off" value="' + hx(i.baslik || '') + '" placeholder="' + (ust ? 'Örnek: 12 robot setine pil' : 'Örnek: Dönem sonu raporunu hazırla') + '"></label>' +
      '<label>Açıklama (isteğe bağlı)<textarea name="aciklama" rows="3" maxlength="2000">' + hx(i.aciklama || '') + '</textarea></label><div class="itk-iki">' +
      (tur === 'kendi' ? '<label>Tanımlandığı gün<input type="date" name="tanim" required value="' + hx(i.tanim || bugun()) + '"></label>' : '') +
      '<label>Son gün (isteğe bağlı)<input type="date" name="son_gun" value="' + hx(i.son_gun || '') + '"></label>' +
      (tur === 'kendi' ? '<label>Kiminle? (isteğe bağlı)<select name="kisi">' + kiminle(i.ilgili) + '</select></label><label data-baska hidden>Kişinin adı<input name="ilgili" maxlength="80" autocomplete="off" value="' + hx(i.ilgili || '') + '"></label>' : '') + '</div>' +
      '<div class="itk-sureler" role="group" aria-label="Ne kadar sürede bitmeli?"><span>Süre ver:</span>' + [[3, '3 gün'], [7, '1 hafta'], [14, '2 hafta'], [30, '30 gün']].map(function (x) { return '<button type="button" class="btn" data-a="sure" data-k="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>' +
      '<label class="itk-tik"><input type="checkbox" name="onemli"' + (i.onemli ? ' checked' : '') + '> Önemli</label><p class="hmsg hata" data-hata role="alert" hidden></p>' +
      '<div class="itk-dug"><button class="btn primary">' + (i.id ? 'Kaydet' : ust ? 'Talebi gönder' : tur === 'is' ? 'İşi ver' : 'Listeme ekle') + '</button><button type="button" class="btn" data-a="vazgec">Vazgeç</button></div></form>';
  }

  /* İşlem, ardından liste yenilenir */
  function yap(p, ileti, hedef, odakla) {
    if (mesgul) return; mesgul = true;
    p().then(getir).then(function () { var y = window.scrollY; ciz(); zil(); if (ileti) T.mesaj(ileti); if (odakla) { window.scrollTo(0, y); var o = T.kok.querySelector(odakla); if (o) o.focus({ preventScroll: true }); } }, function (e) {
      var u = hedef && hedef.querySelector('[data-hata]');
      if (u) { u.textContent = hata(e); u.hidden = false; } else T.mesaj(hata(e), true);
    }).then(function () { mesgul = false; });
  }
  function zil() {
    daZilIstek('isyeni', L.filter(function (i) { return i.yeni; }).length);
    daZilIstek('isgun', L.filter(function (i) { return i.alan_ben && acik(i) && i.son_gun && i.son_gun <= bugun(); }).length);
  }
  function goruldu(i) { if (!i.yeni) return; i.yeni = false; if (i.alan_ben) i.alan_gordu = true; T.sb.rpc('is_goruldu', { p_id: i.id }).then(zil, function () {}); }

  T.kok.addEventListener('submit', function (ev) {
    var f = ev.target.closest('form[data-f]'); if (!f) return;
    ev.preventDefault(); var id = f.dataset.id || null, e = f.elements;
    if (f.dataset.f === 'not') { yap(function () { return rpc('is_not_ekle', { p_id: id, p_metin: e.m.value }); }, 'Not kaydedildi.'); return; }
    if (f.dataset.f === 'sor') { var d = S.sor; yap(function () { return rpc('is_durum', { p_id: id, p_durum: d, p_not: e.m.value }).then(function () { S.sor = ''; }); }, d === 'acik' ? 'Yeniden açıldı.' : 'Kapatıldı.'); return; }
    if (f.dataset.f === 'karar') {
      var kl = [].map.call(f.querySelectorAll('[name=karar]:checked'), function (x) { return x.value; });
      yap(function () { return rpc('is_karar_ekle', { p_kararlar: kl }).then(function () { S.form = ''; }); }, kl.length + ' karar listene eklendi. Kiminle yapacağını seçebilirsin.', f); return;
    }
    if (f.dataset.f === 'kisi') {
      var kv = { ad: e.ad.value, gorev: e.gorev.value, eposta: e.eposta.value, telefon: e.telefon.value };
      yap(function () { return rpc('is_rehber_kaydet', { p_id: id, p: kv }).then(function () { S.form = ''; S.kisi = ''; }); }, kv.ad.trim() + ' rehberine kaydedildi.', f); return;
    }
    var v = { tur: f.dataset.tur, liste: LISTE, baslik: e.baslik.value, aciklama: e.aciklama.value, son_gun: e.son_gun.value, onemli: e.onemli.checked };
    if (e.tanim) { v.tanim = e.tanim.value; v.ilgili = e.kisi.value === '*' ? e.ilgili.value : e.kisi.value; }
    if (!id && v.tur !== 'kendi') v.alanlar = v.tur === 'talep' ? [e.alan.value] : [].map.call(f.querySelectorAll('[name=alan]:checked'), function (x) { return x.value; });
    yap(function () { return rpc('is_kaydet', { p_id: id, p: v }).then(function () { S.form = ''; S.biten = false; }); },
      id ? 'Kaydedildi.' : v.tur === 'talep' ? 'Talebin gönderildi.' : v.tur === 'is' ? 'İş ' + v.alanlar.length + ' kişiye verildi.' : 'Listene eklendi.', f);
  });
  T.kok.addEventListener('change', function (ev) {
    var e = ev.target, f = e.closest('form'), i = bul(e.dataset.kiminle), y;
    if (e.name === 'kisi') { y = f.querySelector('[data-baska]'); y.hidden = e.value !== '*'; if (!y.hidden) { y.querySelector('input').value = ''; y.querySelector('input').focus(); } }
    else if (e.dataset.hepsi != null) e.closest('fieldset').querySelectorAll('[name=karar]').forEach(function (x) { x.checked = e.checked; });
    else if (e.name === 'karar') { y = e.closest('fieldset'); y.querySelector('[data-hepsi]').checked = !y.querySelector('[name=karar]:not(:checked)'); }
    else if (e.dataset.suz != null) { S.kisi = e.value; S.ac = S.sor = ''; ciz(); T.kok.querySelector('[data-suz]').focus(); }
    else if (i && e.value === '*') { S.form = i.id; S.ac = ''; ciz(); f = T.kok.querySelector('.itk-form'); f.elements.kisi.value = '*'; f.elements.kisi.dispatchEvent(new Event('change', { bubbles: true })); f.scrollIntoView({ block: 'center' }); }
    else if (i) {
      if (mesgul) { e.value = i.ilgili || ''; return; }
      y = e.value;
      yap(function () { return rpc('is_kaydet', { p_id: i.id, p: { baslik: i.baslik, aciklama: i.aciklama, son_gun: i.son_gun, tanim: i.tanim, onemli: i.onemli, ilgili: y } }); }, y ? '“' + i.baslik + '”: ' + y + ' ile yapılacak.' : 'Kişi kaldırıldı.', null, '[data-kiminle="' + i.id + '"]');
    }
  });
  T.kok.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-a]'); if (!b || mesgul) return;
    var a = b.dataset.a, k = b.dataset.k, i = bul(b.dataset.id), f = b.closest('form');
    if (a === 'sekme') { S = { sekme: k, biten: false, form: '', ac: '', sor: '', kisi: '' }; try { history.replaceState(null, '', 'isler.html?sekme=' + k); } catch (e) {} ciz(); T.kok.querySelector('[data-a=sekme][data-k=' + k + ']').focus(); }
    else if (a === 'biten') { S.biten = !!k; S.form = S.ac = S.sor = ''; ciz(); }
    else if (a === 'yeni') { S.form = 'yeni'; S.ac = ''; ciz(); odak(); }
    else if (a === 'kararsec') { S.form = 'karar'; S.ac = ''; ciz(); odak(); }
    else if (a === 'vazgec') { S.form = ''; ciz(); }
    else if (a === 'kisiyeni') { S.form = 'kisi'; S.ad = k || ''; ciz(); odak(); }
    else if (a === 'kisiduz') { S.form = 'k:' + k; ciz(); odak(); }
    else if (a === 'kisisil') { var r1 = REH.find(function (x) { return x.id === k; }); if (r1 && confirm('“' + r1.ad + '” rehberinden silinsin mi? İşlerdeki adı durur, e-postası ve telefonu silinir.')) yap(function () { return rpc('is_rehber_sil', { p_id: k }); }, 'Kişi silindi.'); }
    else if (a === 'sure') f.elements.son_gun.value = ekle((f.elements.tanim && f.elements.tanim.value) || (f.dataset.id && (bul(f.dataset.id) || {}).tanim) || bugun(), +k);
    else if (a === 'rol') { var r = yonetimRolu(); daRolYaz(DA.gercek, r.id, r.ad); location.href = 'isler.html'; }
    else if (!i) return;
    else if (a === 'ac') { S.ac = S.ac === i.id ? '' : i.id; S.sor = ''; S.form = ''; if (S.ac) goruldu(i); ciz(); T.kok.querySelector('[data-a=ac][data-id="' + i.id + '"]').focus(); }
    else if (a === 'iskisi') { S.form = 'i:' + i.id; S.ac = ''; ciz(); odak(); }
    else if (a === 'duzenle') { S.form = i.id; ciz(); odak(); }
    else if (a === 'sor') { S.sor = k; ciz(); T.kok.querySelector('[data-f=sor] textarea').focus(); }
    else if (a === 'sorma') { S.sor = ''; ciz(); }
    else if (a === 'durum') yap(function () { return rpc('is_durum', { p_id: i.id, p_durum: k, p_not: null }); }, k === 'bitti' ? '“' + i.baslik + '” kapandı.' : k === 'acik' ? 'Yeniden açıldı.' : 'Durum kaydedildi.');
    else if (a === 'sil' && confirm('“' + i.baslik + '” listenden silinsin mi? Geri alınamaz.')) yap(function () { return rpc('is_sil', { p_id: i.id }); }, 'Silindi.');
  });
  function odak() { var f = T.kok.querySelector('.itk-form'); if (f) { f.scrollIntoView({ block: 'center' }); var e = f.querySelector('select,input'); if (e) e.focus({ preventScroll: true }); } }
}
