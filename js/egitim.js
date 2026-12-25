/* Ders Atölyesi · Ücretsiz eğitimler (egitimler.html) · SQL 57 ve 59, docs/MIMARI.md 6.42
   Öğretmenler buldukları ücretsiz eğitimin bağlantısını ekler, hepsi aynı listeyi görür.
   Ekleyen ya da tam yetkili düzeltir ve siler; kuralı veritabanı uygular. Ortak iskelet: js/yarisma.js yrTemel. */
function initEgitimler() {
  var T = yrTemel('Ücretsiz eğitimler', 'eg', 'egitimler.html'), hx = T.hx;
  var KONU = [['genel', 'Her konudan'], ['kodlama', 'Kodlama ve robotik'], ['yz', 'Yapay zekâ'], ['dijital', 'Dijital beceriler'], ['ogretim', 'Öğretim ve sınıf'],
    ['ozel', 'Özel eğitim ve rehberlik'], ['dil', 'Yabancı dil'], ['sanat', 'Tasarım ve sanat'], ['kisisel', 'Kişisel gelişim']];
  var DIL = [['tr', 'Türkçe'], ['en', 'İngilizce'], ['diger', 'Başka dil']];
  var BELGE = [['bilinmiyor', 'Bilmiyorum'], ['var', 'Evet, belge veriyor'], ['bazi', 'Bazı eğitimlerinde'], ['ucretli', 'Belgesi ücretli'], ['yok', 'Hayır']];
  var L = [], S = { ara: '', konu: '', dil: '', belge: false, benim: false, form: '' }, mesgul = false, yeniId = '';

  T.basla(function () { return getir().then(function () { ciz(); T.goster(); }, function (e) { T.bilgi(hata(e)); }); }, true);

  function hata(e) {
    var m = (e && e.message) || String(e || '');
    return /egitim_\w+/.test(m) && /could not find|does not exist|schema cache/i.test(m) ? 'Ücretsiz eğitimler sayfası henüz açılmadı.' : T.hata(e);
  }
  function getir() { return T.sec(T.sb.rpc('egitim_listesi')).then(function (l) { L = l; }); }
  function ad(l, k) { var x = l.find(function (y) { return y[0] === k; }); return x ? x[1] : ''; }
  function bugun() { return typeof daKurumGun === 'function' ? daKurumGun() : new Date().toISOString().slice(0, 10); }
  function gecti(e) { return !!e.son_gun && e.son_gun < bugun(); }
  function alan(u) { return String(u).replace(/^https?:\/\/(www\.)?/i, '').split(/[/?#]/)[0].toLowerCase(); }
  function duz(x) { return String(x || '').toLocaleLowerCase('tr').replace(/[ıçğöşüâî]/g, function (c) { return { 'ı': 'i', 'ç': 'c', 'ğ': 'g', 'ö': 'o', 'ş': 's', 'ü': 'u', 'â': 'a', 'î': 'i' }[c]; }); }

  function suz() {
    var q = duz(S.ara.trim()).split(/\s+/).filter(Boolean);
    return L.filter(function (e) {
      if (S.konu && e.konu !== S.konu || S.dil && e.dil !== S.dil) return false;
      if (S.belge && e.belge !== 'var' && e.belge !== 'bazi' || S.benim && !e.benim) return false;
      var m = duz([e.ad, e.veren, e.aciklama, ad(KONU, e.konu), alan(e.adres), e.ekleyen].join(' '));
      return q.every(function (k) { return m.indexOf(k) >= 0; });
    });
  }

  function ciz() {
    T.kok.innerHTML = '<section class="pkart"><div class="pbas"><h1>Ücretsiz eğitimler</h1><span style="flex:1"></span>' +
      (T.P._oniz || S.form ? '' : '<button type="button" class="btn primary" data-a="yeni">Eğitim ekle</button>') + '</div>' +
      '<p class="note">Öğretmenler için ücretsiz eğitimlerin ortak listesi. Bulduğun eğitimi ekle, öbür öğretmenler de yararlansın.</p>' +
      '<p id="eg-msg" class="hmsg yr-msg" role="status" hidden></p>' + (S.form === 'yeni' ? form({}) : '') +
      '<div class="yr-suz"><label>Ara<input type="search" data-s="ara" value="' + hx(S.ara) + '" placeholder="Scratch, yapay zekâ, BTK…"></label>' +
      '<label>Konu<select data-s="konu">' + T.secenek([['', 'Bütün konular']].concat(KONU), S.konu) + '</select></label>' +
      '<label>Dil<select data-s="dil">' + T.secenek([['', 'Bütün diller']].concat(DIL), S.dil) + '</select></label></div>' +
      '<div class="eg-tik"><label><input type="checkbox" data-s="belge"' + (S.belge ? ' checked' : '') + '> Belge verenler</label>' +
      '<label><input type="checkbox" data-s="benim"' + (S.benim ? ' checked' : '') + '> Benim eklediklerim</label></div></section><div id="eg-liste"></div>';
    listeCiz();
  }
  function listeCiz() {
    var l = suz(), acik = l.filter(function (e) { return !gecti(e); }), eski = l.filter(gecti), h = '';
    h += '<p class="eg-say" role="status">' + (acik.length ? acik.length + ' eğitim' : '') + '</p>';
    if (acik.length) h += '<div class="eg-kartlar">' + acik.map(kart).join('') + '</div>';
    else h += '<p class="pbos">' + (!L.length ? 'Liste boş. İlk eğitimi sen ekle.' : S.benim && !L.some(function (e) { return e.benim; }) ? 'Henüz eğitim eklemedin.' : 'Bu aramaya uyan eğitim yok. Süzgeci değiştirip yeniden dene.') + '</p>';
    if (eski.length) h += '<details class="eg-eski"><summary>Başvurusu bitenler (' + eski.length + ')</summary><div class="eg-kartlar">' + eski.map(kart).join('') + '</div></details>';
    document.getElementById('eg-liste').innerHTML = h;
  }
  function kart(e) {
    if (S.form === e.id) return '<article class="eg-kart eg-duz" id="eg-' + e.id + '">' + form(e) + '</article>';
    var belge = e.belge === 'var' ? 'Belge veriyor' : e.belge === 'bazi' ? 'Bazılarında belge var' : e.belge === 'ucretli' ? 'Belgesi ücretli' : e.belge === 'yok' ? 'Belge yok' : '';
    var bilgi = [e.veren, e.sure].filter(Boolean).map(hx).join(' · ');
    return '<article class="eg-kart' + (e.id === yeniId ? ' yeni' : '') + '" id="eg-' + e.id + '"><div class="yt-rz"><span class="eg-rz">' + hx(ad(KONU, e.konu)) + '</span>' +
      (e.dil !== 'tr' ? '<span class="eg-rz">' + hx(ad(DIL, e.dil)) + '</span>' : '') + (belge ? '<span class="eg-rz' + (e.belge === 'yok' || e.belge === 'ucretli' ? '' : ' belge') + '">' + belge + '</span>' : '') + '</div>' +
      '<h2>' + hx(e.ad) + '</h2>' + (bilgi ? '<p class="eg-veren">' + bilgi + '</p>' : '') + (e.aciklama ? '<p class="eg-ac">' + hx(e.aciklama) + '</p>' : '') +
      (e.son_gun ? '<p class="eg-son">' + (gecti(e) ? 'Başvuru bitti: ' : 'Son başvuru: ') + T.tarih(e.son_gun) + '</p>' : '') +
      '<div class="eg-alt"><a class="btn primary" href="' + hx(/^https?:\/\//i.test(e.adres) ? e.adres : '#') + '" target="_blank" rel="noopener noreferrer" aria-label="' + hx(e.ad) + ' eğitimine git, yeni sekmede açılır">Eğitime git</a>' +
      (e.yonetir && !T.P._oniz ? '<button type="button" class="btn" data-a="duzenle" data-id="' + e.id + '">Düzenle</button><button type="button" class="btn" data-a="sil" data-id="' + e.id + '">Sil</button>' : '') + '</div>' +
      '<small class="eg-kim">' + hx(alan(e.adres)) + (e.ekleyen ? ' · ' + (e.benim ? 'Sen ekledin' : hx(e.ekleyen) + ' ekledi') : '') + '</small></article>';
  }
  function form(e) {
    function g(k, n, ek) { return '<input name="' + k + '" maxlength="' + n + '" value="' + hx(e[k] || '') + '" ' + (ek || '') + '>'; }
    return '<form class="yr-form eg-form" data-id="' + hx(e.id || '') + '"><h2>' + (e.id ? 'Eğitimi düzenle' : 'Eğitim ekle') + '</h2>' +
      '<label>Bağlantı' + g('adres', 500, 'required inputmode="url" autocomplete="off" placeholder="https://…"') + '</label>' +
      '<label>Eğitimin adı' + g('ad', 140, 'required minlength="3" autocomplete="off"') + '</label>' +
      '<div class="yr-suz"><label>Konu<select name="konu">' + T.secenek(KONU, e.konu || 'genel') + '</select></label>' +
      '<label>Veren kurum (isteğe bağlı)' + g('veren', 120) + '</label><label>Dil<select name="dil">' + T.secenek(DIL, e.dil || 'tr') + '</select></label>' +
      '<label>Belge veriyor mu?<select name="belge">' + T.secenek(BELGE, e.belge || 'bilinmiyor') + '</select></label>' +
      '<label>Süre (isteğe bağlı)' + g('sure', 60, 'placeholder="3 saat"') + '</label>' +
      '<label>Son başvuru (varsa)<input type="date" name="son_gun" value="' + hx(e.son_gun || '') + '"></label></div>' +
      '<label>Kısa bilgi (isteğe bağlı)<textarea name="aciklama" rows="3" maxlength="600" placeholder="Ne öğretiyor, kime uygun?">' + hx(e.aciklama || '') + '</textarea></label>' +
      '<p class="note">Yalnız ücretsiz eğitim ekle.' + (e.id ? '' : ' Adın, eklediğin eğitimin altında öğretmenlere görünür.') + '</p>' +
      '<p class="hmsg hata" data-hata role="alert" hidden></p>' +
      '<div class="eg-alt"><button class="btn primary">' + (e.id ? 'Kaydet' : 'Listeye ekle') + '</button><button type="button" class="btn" data-a="vazgec">Vazgeç</button></div></form>';
  }
  function odak() { var f = T.kok.querySelector('.eg-form'); if (f) { f.scrollIntoView({ block: 'start' }); f.elements.adres.focus({ preventScroll: true }); } }

  function suzgec(ev) {
    var k = ev.target.dataset && ev.target.dataset.s; if (!k) return;
    var v = ev.target.type === 'checkbox' ? ev.target.checked : ev.target.value;
    if (S[k] === v) return;
    S[k] = v; if (S.form && S.form !== 'yeni') S.form = '';
    listeCiz();
  }
  T.kok.addEventListener('input', suzgec);
  T.kok.addEventListener('change', suzgec);
  T.kok.addEventListener('submit', function (ev) {
    var f = ev.target.closest('.eg-form'); if (!f) return;
    ev.preventDefault(); if (mesgul) return;
    var v = {}, id = f.dataset.id || null, uy = f.querySelector('[data-hata]'), b = f.querySelector('.btn.primary');
    ['ad', 'adres', 'veren', 'konu', 'dil', 'belge', 'sure', 'son_gun', 'aciklama'].forEach(function (k) { v[k] = f.elements[k].value.trim(); });
    mesgul = true; b.disabled = true; uy.hidden = true;
    T.sec(T.sb.rpc('egitim_kaydet', { p_id: id, p: v })).then(function (y) {
      yeniId = y; S.form = '';
      if (!id) { S.ara = S.konu = S.dil = ''; S.belge = S.benim = false; } // yeni eğitim süzgeç yüzünden gizli kalmasın
      return getir().then(function () {
        ciz(); T.mesaj(id ? 'Eğitim güncellendi.' : 'Eğitim listeye eklendi. Bütün öğretmenler görebilir.');
        var k = document.getElementById('eg-' + y); if (k) k.scrollIntoView({ block: 'center' });
      });
    }).catch(function (e) { if (uy.isConnected) { uy.textContent = hata(e); uy.hidden = false; b.disabled = false; } else T.mesaj(hata(e), true); })
      .then(function () { mesgul = false; });
  });
  T.kok.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-a]'); if (!b || mesgul) return;
    var a = b.dataset.a, e = L.find(function (x) { return x.id === b.dataset.id; });
    if (a === 'yeni') { S.form = 'yeni'; ciz(); odak(); }
    else if (a === 'vazgec') { S.form = ''; ciz(); }
    else if (a === 'duzenle' && e) { S.form = e.id; ciz(); odak(); }
    else if (a === 'sil' && e && confirm('“' + e.ad + '” listeden silinsin mi? Öbür öğretmenler de artık göremez.')) {
      mesgul = true; b.disabled = true;
      T.sec(T.sb.rpc('egitim_sil', { p_id: e.id })).then(getir).then(function () { ciz(); T.mesaj('Eğitim silindi.'); })
        .catch(function (h) { b.disabled = false; T.mesaj(hata(h), true); }).then(function () { mesgul = false; });
    }
  });
}
