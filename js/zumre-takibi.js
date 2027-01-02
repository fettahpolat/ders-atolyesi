/* Ders Atölyesi · Zümre takibi (zumre-takibi.html) · SQL 86, docs/MIMARI.md 6.78
   Zümre başkanının dönem defteri: bilgi evleri, haftalık öğretmen dağılımı, malzeme, yıl sonu etkinliği, ilkeler.
   Kayıtlar yarıyıla bağlıdır; yeni dönem boş açılır, eskisi seçilip bakılır. Ortak iskelet: js/yarisma.js yrTemel.
   Yapılacak iş burada tutulmaz: kararlar Toplantı akışı'nda (6.45), işler İş takibi'ndedir (6.75). */
function initZumreTakibi() {
  var T = yrTemel('Zümre takibi', 'zt', 'zumre-takibi.html'), hx = T.hx;
  var L = [], EV = [], DON = [], DERS = [], OGR = [], PRG = [], PRGYIL = '', ZUMRE = '', H = null, D = { id: '', yari: 1 }, S = { sekme: 'kurum', form: '' }, mesgul = false;
  var GUN = ['', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'];
  var PROGRAM = [['toplanacak', 'Toplanacak'], ['istendi', 'İstendi, bekleniyor'], ['geldi', 'Geldi']], DURUM = [['fikir', 'Fikir'], ['planlandi', 'Planlandı'], ['hazir', 'Hazır'], ['yapildi', 'Yapıldı']];
  var SEKME = {
    kurum: { ad: 'Bilgi evleri', not: 'Her bilgi evinin yöneticisi, ders programı geldi mi, hangi derslerin verildiği doğrulandı mı.' },
    gorev: { ad: 'Haftalık dağılım', yeni: 'Öğretmen yaz', not: 'Hangi öğretmen, hangi gün, hangi bilgi evinde. Programını siteye giren öğretmen kendiliğinden gelir; ötekileri sen yazarsın.' },
    malzeme: { ad: 'Malzeme', yeni: 'Malzeme ekle', not: 'Gelen setler, hangi bilgi evine kaç tane verildi, kaç tane kaldı.' },
    etkinlik: { ad: 'Yıl sonu etkinliği', yeni: 'Etkinlik ekle', not: 'Öğrenci derste ne öğrendiğini velisine gösterir. Her dersten bir etkinlik beklenir.' },
    ilke: { ad: 'Zümre ilkeleri', yeni: 'İlke ekle', not: 'Zümrenin ortak kuralları. Zümre toplantısının gündemine de gelir.' }
  };

  T.basla(function () {
    var P = T.P;
    if (P._oniz) { T.bilgi('Rol önizlemesinde zümre takibi gösterilmez.'); return; }
    if (!daHerhangi(P, ['zumre_gor', 'yetki_yonet'])) { T.bilgi(P._rol === 'ogretmen' && daHerhangi(DA.gercek || P, ['zumre_gor', 'yetki_yonet']) ? 'Zümre takibi için sol menüdeki Rolüm düğmesinden Zümre başkanı rolüne geç.' : 'Bu sayfa zümre başkanı içindir.'); return; }
    var bosla = function () { return []; };
    return Promise.all([T.sec(T.sb.from('zumreler').select('id, ad')), T.sec(T.sb.from('donemler').select('*')), T.sec(T.sb.from('kurumlar').select('id, ad, tur, aktif')),
      T.sec(T.sb.from('dersler').select('ad, zumre_id')), T.sec(T.sb.from('takvim_olaylari').select('*').is('kurum_id', null)).catch(bosla), T.sec(T.sb.rpc('program_ekip')).catch(bosla)]).then(function (a) {
      ZUMRE = P.zumre_id || (a[0][0] || {}).id;
      if (!ZUMRE) { T.bilgi('Hesabın bir zümreye bağlı değil.'); return; }
      DON = a[1].sort(function (x, y) { return x.baslangic < y.baslangic ? 1 : -1; });
      if (!DON.length) { T.bilgi('Önce akademik takvimde eğitim yılı açılmalı.'); return; }
      EV = a[2].filter(function (k) { return k.aktif && k.tur === 'bilgi_evi'; }).sort(adla);
      DERS = a[3].filter(function (d) { return d.zumre_id === ZUMRE; }).map(function (d) { return d.ad; }).sort(function (x, y) { return x.localeCompare(y, 'tr'); });
      PRG = (a[5].kisiler || []); PRGYIL = (a[5].donem || {}).id || '';
      H = daYakinTatil.hafta(a[1], a[4], yrBugun());
      var yil = H && H.yil || DON.find(function (d) { return d.aktif; }) || DON[0];
      D = { id: yil.id, yari: H && (H.durum === 'bitti' || H.donem === 2) ? 2 : 1 };
      var u = new URLSearchParams(location.search).get('sekme'); if (SEKME[u]) S.sekme = u;
      return Promise.all([getir(), adlar()]).then(function () { ciz(); T.goster(); }, function (e) { T.bilgi(hata(e)); });
    });
  }, true);

  function adla(x, y) { return x.ad.localeCompare(y.ad, 'tr'); }
  function hata(e) { var m = (e && e.message) || String(e || ''); return /zumre_defter/.test(m) && /could not find|does not exist|schema cache/i.test(m) ? 'Zümre takibi henüz açılmadı.' : T.hata(e); }
  function getir() { return T.sec(T.sb.rpc('zumre_defter_listesi', { p_zumre: ZUMRE, p_donem: D.id, p_yari: D.yari })).then(function (r) { L = r; }); }
  /* Ad önerileri: idari kayıtlardaki öğretmenler (6.31) ve programını giren hesaplar */
  function adlar() {
    var al = function (t, s) { return T.sec(T.sb.from(t).select(s).eq('zumre_id', ZUMRE)).catch(function () { return []; }); };
    return Promise.all([al('idari_ogretmenler', 'ad'), al('idari_gruplar', 'ad:ogretmen')]).then(function (a) {
      var g = {}; a[0].concat(a[1], PRG).forEach(function (x) { if (x.ad) g[kucuk(x.ad)] = g[kucuk(x.ad)] || x.ad; });
      OGR = Object.keys(g).map(function (k) { return g[k]; }).sort(function (x, y) { return x.localeCompare(y, 'tr'); });
    });
  }
  function kucuk(s) { return String(s || '').trim().replace(/\s+/g, ' ').toLocaleLowerCase('tr'); }
  function tur(t) { return L.filter(function (x) { return x.tur === t; }); }
  function bul(id) { return L.find(function (x) { return x.id === id; }); }
  function evAd(id) { return (EV.find(function (k) { return k.id === id; }) || {}).ad || 'Kapatılmış bilgi evi'; }
  function kurumu(id) { return tur('kurum').find(function (x) { return x.kurum_id === id; }) || { program: 'toplanacak', dersler: false }; }
  function saatAd(x) { return x.bas ? x.bas.replace(':', '.') + '–' + x.bit.replace(':', '.') : ''; }

  function ciz() {
    var sk = SEKME[S.sekme], h = '<section class="pkart"><h1>Zümre takibi</h1><p id="zt-msg" class="hmsg yr-msg" role="status" hidden></p>' + baslik() +
      '<div class="itk-sek" role="tablist" aria-label="Zümre takibi bölümleri">' + Object.keys(SEKME).map(function (k) {
        return '<button type="button" role="tab" aria-selected="' + (k === S.sekme) + '" data-a="sekme" data-k="' + k + '">' + SEKME[k].ad + sekSay(k) + '</button>'; }).join('') + '</div>' +
      '<div class="itk-arac"><p class="note zt-not">' + sk.not + '</p>' + (sk.yeni && S.form !== 'yeni' ? '<button type="button" class="btn primary" data-a="yeni">' + sk.yeni + '</button>' : '') + '</div>';
    if (!L.length) h += '<p class="itk-rol">Bu dönem henüz boş. <button type="button" class="btn" data-a="kopya">Önceki dönemden getir</button> <span>Yöneticiler, malzeme, ilkeler ve yapılmamış etkinlikler gelir; haftalık dağılım yeniden yazılır.</span></p>';
    if (S.form === 'yeni') h += form({ tur: S.sekme });
    T.kok.innerHTML = h + '</section>' + { kurum: kurumlar, gorev: gorevler, malzeme: malzemeler, etkinlik: etkinlikler, ilke: ilkeler }[S.sekme]();
  }
  function sekSay(k) {
    var n = k === 'kurum' ? EV.filter(function (e) { return kurumu(e.id).program !== 'geldi'; }).length : tur(k).length;
    return k === 'kurum' ? (n ? ' <em>' + n + ' program eksik</em>' : '') : ' <em>' + n + '</em>';
  }
  function baslik() {
    var s = [], h = '';
    DON.forEach(function (d) { [2, 1].forEach(function (y) { s.push([d.id + '|' + y, d.ad + ' · ' + y + '. dönem']); }); });
    if (H && H.durum === 'icinde') h = H.tatil && H.tatil.hafta ? 'Bu hafta tatil: ' + hx(H.tatil.ad) : '<b>' + (H.no - H.tatilHafta) + '. ders haftası</b> (tatil haftaları sayılmadan)';
    return '<div class="zt-ust"><label>Dönem<select id="zt-don">' + T.secenek(s, D.id + '|' + D.yari) + '</select></label>' + (h ? '<p>' + h + '</p>' : '') + '<p>Kararlar <a href="toplanti.html">Toplantı akışı</a>, işler <a href="isler.html">İş takibi</a> sayfasında.</p></div>';
  }

  /* ---------- Bilgi evleri: alan değişince kaydedilir */
  function kurumlar() {
    if (!EV.length) return bos('Açık bilgi evi yok.');
    return '<ul class="zt-kart">' + EV.map(function (e) {
      var k = kurumu(e.id), g = {}; haftalik().forEach(function (x) { if (x.kurum_id === e.id) g[kucuk(x.ogretmen)] = x.ogretmen; });
      var l = Object.keys(g).map(function (a) { return g[a]; });
      return '<li class="itk-oge" data-ev="' + e.id + '"><div class="itk-bas"><h2>' + hx(e.ad) + '</h2><span class="itk-rz ' + { toplanacak: 'onemli', istendi: 'suruyor', geldi: 'bitti' }[k.program] + '">' + { toplanacak: 'Program toplanacak', istendi: 'Program istendi', geldi: 'Program geldi' }[k.program] + '</span></div><div class="itk-form zt-kf">' +
        '<label>Yönetici<input name="yonetici" maxlength="80" autocomplete="off" value="' + hx(k.yonetici) + '" placeholder="Adı yazılmadı"></label>' +
        '<label>Ders programı<select name="program">' + T.secenek(PROGRAM, k.program) + '</select></label>' +
        '<label class="itk-tik"><input type="checkbox" name="dersler"' + (k.dersler ? ' checked' : '') + '> Verilen dersler doğrulandı</label>' +
        '<label>Not<textarea name="not" rows="2" maxlength="500">' + hx(k.not) + '</textarea></label></div>' +
        '<p class="itk-kim">' + (l.length ? 'Gelen öğretmen: ' + hx(l.join(', ')) : 'Haftalık dağılımda öğretmen yazılmadı.') + '</p></li>'; }).join('') + '</ul>';
  }

  /* ---------- Haftalık dağılım: elle yazılanlar ve programını giren öğretmenler */
  function haftalik() {
    var l = tur('gorev').slice();
    if (PRGYIL === D.id) PRG.forEach(function (k) { k.gunler.forEach(function (g) {
      var d = g.dersler, x = { gun: g.gun, kurum_id: g.kurum_id, ogretmen: k.ad, oto: true };
      if (d.length) { x.bas = d[0].bas; x.bit = d.reduce(function (m, y) { return y.bit > m ? y.bit : m; }, ''); x.ders = d.map(function (y) { return y.ders; }).filter(function (y, i, t) { return y && t.indexOf(y) === i; }).join(', '); }
      l.push(x); }); });
    return l.sort(function (a, b) { return a.gun - b.gun || (a.bas || '99') .localeCompare(b.bas || '99') || kucuk(a.ogretmen).localeCompare(kucuk(b.ogretmen), 'tr'); });
  }
  function gorevler() {
    var l = haftalik();
    return '<ol class="zt-gun">' + GUN.slice(1).map(function (g, i) {
      var b = l.filter(function (x) { return x.gun === i + 1; });
      return '<li class="pkart"><h2>' + g + ' <em>' + (b.length || '') + '</em></h2>' + (b.length ? '<ul>' + b.map(function (x) {
        if (S.form && S.form === x.id) return '<li>' + form(x) + '</li>';
        var c = b.some(function (y) { return y !== x && kucuk(y.ogretmen) === kucuk(x.ogretmen) && x.bas && y.bas && x.bas < y.bit && y.bas < x.bit; });
        return '<li' + (c ? ' class="cakis"' : '') + '><span class="zt-saat">' + (saatAd(x) || 'Saat yok') + '</span><span><b>' + hx(x.ogretmen) + '</b><small>' + hx([evAd(x.kurum_id), x.ders].filter(Boolean).join(' · ')) + (c ? '<strong> Saatleri çakışıyor</strong>' : '') + '</small></span>' +
          (x.oto ? '<a class="btn" href="program.html" title="Öğretmenin kendi programı">Programından</a>' : dg('duzenle', 'Düzenle', x)) + '</li>'; }).join('') + '</ul>' : '<p class="pbos">Kimse yazılmadı.</p>') + '</li>'; }).join('') + '</ol>';
  }

  /* ---------- Malzeme */
  function verilen(x) { return Object.keys(x.dagit || {}).reduce(function (t, k) { return t + x.dagit[k]; }, 0); }
  function malzemeler() {
    var l = tur('malzeme'); if (!l.length) return S.form ? '' : bos('Takip edilen malzeme yok.');
    return liste(l, function (x) {
      var v = verilen(x), kal = x.toplam == null ? null : x.toplam - v, ev = EV.concat(Object.keys(x.dagit).filter(function (k) { return !EV.some(function (e) { return e.id === k; }); }).map(function (k) { return { id: k, ad: evAd(k) }; }));
      return bas(x, x.geldi ? (kal === 0 ? ['bitti', 'Dağıtıldı'] : ['suruyor', kal == null ? 'Geldi' : kal + ' tane dağıtılmadı']) : ['onemli', 'Gelmedi']) +
        '<p class="itk-tar"><span>Toplam: ' + (x.toplam == null ? 'yazılmadı' : x.toplam) + '</span><span>Verilen: ' + v + '</span></p>' +
        (v ? '<div class="tpl-cip">' + ev.map(function (e) { return '<span>' + hx(e.ad) + ' <b>' + (x.dagit[e.id] || 0) + '</b></span>'; }).join('') + '</div>' : '') + not(x); });
  }

  /* ---------- Yıl sonu etkinliği */
  function etkinlikler() {
    var l = tur('etkinlik'), yok = DERS.filter(function (d) { return !l.some(function (x) { return kucuk(x.ders) === kucuk(d); }); });
    return (yok.length ? '<p class="itk-rol">Etkinliği yazılmamış dersler: ' + hx(yok.join(', ')) + '</p>' : '') + (l.length ? liste(l, function (x) {
      return bas(x, [{ fikir: '', planlandi: 'suruyor', hazir: 'suruyor', yapildi: 'bitti' }[x.durum], DURUM.find(function (d) { return d[0] === x.durum; })[1]]) +
        '<p class="itk-kim">' + hx([x.ders || 'Dersi yazılmadı', x.sorumlu && 'Sorumlu: ' + x.sorumlu].filter(Boolean).join(' · ')) + '</p>' + not(x); }) : S.form ? '' : bos('Etkinlik yazılmadı.'));
  }
  function ilkeler() { var l = tur('ilke'); return l.length ? liste(l, function (x) { return bas(x) + not(x); }) : S.form ? '' : bos('İlke yazılmadı.'); }

  function bos(m) { return '<p class="pbos itk-bos">' + m + '</p>'; }
  function dg(a, ad, x, s) { return '<button type="button" class="btn' + (s || '') + '" data-a="' + a + '" data-id="' + x.id + '">' + ad + '</button>'; }
  function bas(x, r) { return '<div class="itk-bas"><h2>' + hx(x.ad) + '</h2>' + (r ? '<span class="itk-rz ' + r[0] + '">' + r[1] + '</span>' : '') + dg('duzenle', 'Düzenle', x) + '</div>'; }
  function not(x) { return x.not ? '<p class="zt-yazi">' + hx(x.not) + '</p>' : ''; }
  function liste(l, f) { return '<ul class="itk-liste">' + l.map(function (x) { return '<li class="itk-oge">' + (S.form === x.id ? form(x) : f(x)) + '</li>'; }).join('') + '</ul>'; }

  /* ---------- Formlar */
  function alan(ad, n, x, en, ek) { return '<label>' + ad + '<input name="' + n + '" maxlength="' + en + '" autocomplete="off" value="' + hx(x[n]) + '" ' + (ek || '') + '></label>'; }
  function oneri(id, l) { return '<datalist id="' + id + '">' + l.map(function (a) { return '<option value="' + hx(a) + '">'; }).join('') + '</datalist>'; }
  function form(x) {
    var h = '', t = x.tur;
    if (t === 'gorev') h = '<div class="itk-iki">' + alan('Öğretmen', 'ogretmen', x, 80, 'required list="zt-ogr"') +
      '<label>Bilgi evi<select name="kurum_id" required>' + T.secenek([['', 'Seç']].concat(EV.map(function (e) { return [e.id, e.ad]; })), x.kurum_id || '') + '</select></label>' +
      '<label>Gün<select name="gun" required>' + T.secenek([['', 'Seç']].concat(GUN.slice(1).map(function (g, i) { return [i + 1, g]; })), x.gun || '') + '</select></label>' + alan('Ders (isteğe bağlı)', 'ders', x, 80, 'list="zt-ders"') +
      '<label>Başlangıç<input type="time" name="bas" value="' + hx(x.bas) + '"></label><label>Bitiş<input type="time" name="bit" value="' + hx(x.bit) + '"></label></div>' + oneri('zt-ogr', OGR) + oneri('zt-ders', DERS);
    else if (t === 'malzeme') h = '<div class="itk-iki">' + alan('Malzeme', 'ad', x, 80, 'required placeholder="Örnek: Kutu oyunu"') + '<label>Toplam sayı<input type="number" name="toplam" min="0" max="99999" value="' + (x.toplam == null ? '' : x.toplam) + '"></label></div>' +
      '<label class="itk-tik"><input type="checkbox" name="geldi"' + (x.geldi ? ' checked' : '') + '> Geldi</label><fieldset class="zt-dag"><legend>Bilgi evlerine verilen</legend>' +
      EV.map(function (e) { return '<label>' + hx(e.ad) + '<input type="number" min="0" max="99999" data-ev="' + e.id + '" value="' + ((x.dagit || {})[e.id] || '') + '"></label>'; }).join('') + '<button type="button" class="btn" data-a="esit">Toplamı eşit paylaştır</button></fieldset>';
    else if (t === 'etkinlik') h = alan('Etkinlik', 'ad', x, 120, 'required placeholder="Örnek: Algoritma tiyatrosu"') + '<div class="itk-iki">' + alan('Ders', 'ders', x, 80, 'list="zt-ders"') + alan('Sorumlu (isteğe bağlı)', 'sorumlu', x, 80, 'list="zt-ogr"') +
      '<label>Durum<select name="durum">' + T.secenek(DURUM, x.durum || 'fikir') + '</select></label></div>' + oneri('zt-ogr', OGR) + oneri('zt-ders', DERS);
    else h = alan('Başlık', 'ad', x, 120, 'required');
    if (t !== 'gorev') h += '<label>' + (t === 'ilke' ? 'Açıklama' : 'Not (isteğe bağlı)') + '<textarea name="not" rows="3" maxlength="' + (t === 'ilke' ? 1000 : 500) + '">' + hx(x.not) + '</textarea></label>';
    return '<form class="itk-form" data-id="' + (x.id || '') + '" data-tur="' + t + '"><h2>' + (x.id ? 'Düzenle' : SEKME[t].yeni) + '</h2>' + h + '<p class="hmsg hata" data-hata role="alert" hidden></p><div class="itk-dug"><button class="btn primary">Kaydet</button><button type="button" class="btn" data-a="vazgec">Vazgeç</button>' + (x.id ? dg('sil', 'Sil', x, ' tpl-sil') : '') + '</div></form>';
  }

  /* ---------- Kaydetme */
  function yap(p, ileti, kutu) {
    if (mesgul) return Promise.resolve(false); mesgul = true;
    return p().then(getir).then(function () { ciz(); if (ileti) T.mesaj(ileti); return true; }, function (e) {
      if (kutu) { kutu.textContent = hata(e); kutu.hidden = false; } else T.mesaj(hata(e), true); return false;
    }).then(function (r) { mesgul = false; return r; });
  }
  function kaydet(id, v) { v.donem_id = D.id; v.yari = D.yari; return T.sec(T.sb.rpc('zumre_defter_kaydet', { p_id: id || null, p_zumre: ZUMRE, p: v })); }
  /* Bilgi evi kartı: değişiklikler sırayla gider, ekran yeniden çizilmez ki yazılan yer kaybolmasın */
  var SIRA = Promise.resolve();
  function evKaydet(li) {
    var a = function (n) { return li.querySelector('[name=' + n + ']'); }, id = li.dataset.ev;
    var v = { tur: 'kurum', kurum_id: id, yonetici: a('yonetici').value, program: a('program').value, dersler: a('dersler').checked, not: a('not').value };
    SIRA = SIRA.then(function () { return kaydet(null, v); }).then(getir).then(function () { T.mesaj(evAd(id) + ' kaydedildi.'); rozetle(li, id); }, function (e) { T.mesaj(hata(e), true); });
  }
  function rozetle(li, id) {
    var k = kurumu(id), r = li.querySelector('.itk-rz'), b = T.kok.querySelector('[data-a=sekme][data-k=kurum]');
    if (r) { r.className = 'itk-rz ' + { toplanacak: 'onemli', istendi: 'suruyor', geldi: 'bitti' }[k.program]; r.textContent = { toplanacak: 'Program toplanacak', istendi: 'Program istendi', geldi: 'Program geldi' }[k.program]; }
    if (b) b.innerHTML = SEKME.kurum.ad + sekSay('kurum');
    var y = T.kok.querySelector('.itk-rol [data-a=kopya]'); if (y && L.length) y.parentNode.remove();
  }
  T.kok.addEventListener('change', function (ev) {
    var e = ev.target, li = e.closest('li[data-ev]');
    if (e.id === 'zt-don') { var p = e.value.split('|'); SIRA.then(function () { D = { id: p[0], yari: +p[1] }; S.form = ''; yap(function () { return Promise.resolve(); }); }); }
    else if (li) evKaydet(li);
  });
  T.kok.addEventListener('submit', function (ev) {
    var f = ev.target; ev.preventDefault(); if (mesgul) return;
    var e = f.elements, v = { tur: f.dataset.tur };
    ['ad', 'ogretmen', 'kurum_id', 'gun', 'ders', 'bas', 'bit', 'toplam', 'sorumlu', 'durum', 'not'].forEach(function (n) { if (e[n] && e[n].name === n) v[n] = e[n].value; });
    if (e.geldi) v.geldi = e.geldi.checked;
    if (v.tur === 'malzeme') { v.dagit = {}; f.querySelectorAll('[data-ev]').forEach(function (i) { if (+i.value) v.dagit[i.dataset.ev] = +i.value; }); }
    yap(function () { return kaydet(f.dataset.id, v).then(function () { S.form = ''; }); }, 'Kaydedildi.', f.querySelector('[data-hata]'));
  });
  T.kok.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-a]'); if (!b || mesgul) return;
    var a = b.dataset.a, x = bul(b.dataset.id), f = b.closest('form');
    if (a === 'sekme') { SIRA.then(function () { S = { sekme: b.dataset.k, form: '' }; try { history.replaceState(null, '', 'zumre-takibi.html?sekme=' + S.sekme); } catch (e) {} ciz(); T.kok.querySelector('[data-a=sekme][data-k=' + S.sekme + ']').focus(); }); }
    else if (a === 'yeni') { S.form = 'yeni'; ciz(); odak(); }
    else if (a === 'vazgec') { S.form = ''; ciz(); }
    else if (a === 'duzenle' && x) { S.form = x.id; ciz(); odak(); }
    else if (a === 'esit') {
      var i = [].slice.call(f.querySelectorAll('[data-ev]')), t = +f.elements.toplam.value, n = Math.floor(t / i.length), art = t - n * i.length, u = f.querySelector('[data-hata]');
      if (!n) { u.textContent = 'Önce toplam sayıyı yaz; her bilgi evine en az bir tane düşmeli.'; u.hidden = false; return; }
      i.forEach(function (y) { y.value = n; }); u.hidden = !art; u.textContent = art ? 'Her birine ' + n + ' tane yazıldı, ' + art + ' tane arttı.' : '';
    }
    else if (a === 'sil' && x && confirm('“' + (x.ad || x.ogretmen) + '” silinsin mi? Geri alınamaz.')) yap(function () { return T.sec(T.sb.rpc('zumre_defter_sil', { p_id: x.id })).then(function () { S.form = ''; }); }, 'Silindi.');
    else if (a === 'kopya') { var say = 0; yap(function () { return T.sec(T.sb.rpc('zumre_defter_kopyala', { p_zumre: ZUMRE, p_donem: D.id, p_yari: D.yari })).then(function (n) { say = +n || 0; }); }).then(function (ok) { if (ok) T.mesaj(say ? say + ' kayıt getirildi.' : 'Önceki dönemde getirilecek kayıt yok.', !say); }); }
  });
  function odak() { var f = T.kok.querySelector('form.itk-form'); if (f) { f.scrollIntoView({ block: 'center' }); f.querySelector('input,select').focus({ preventScroll: true }); } }
}
