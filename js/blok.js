/* Ders Atölyesi · Blok Atölyesi
   Scratch benzeri, siteye gömülü kendi blok kodlama uygulamamız (blok.html).
   - Blok düzenleyici: Blockly 12 (js/blockly/, Apache-2.0, depoda; dış servise bağlı değil).
   - Bloklar, çalıştırıcı, sahne, kuklalar, sesler ve kayıt bu dosyada yazıldı.
   - Proje biçimi: JSON (.blok). Tarayıcıda kendiliğinden saklanır (localStorage "da_blok_<k>").
   - Üst sayfa aynı kökenden window.BlokAtolye ile projeyi alır/verir (portfolyo kaydı, devam et). */
(function () {
  'use strict';
  var V = window.BLOK_VARLIK;
  /* Kategori renkleri: blok tabanlı kodlamada alışılmış renk düzeni (öğrenci Scratch'te gördüğü rengi burada da
     görsün diye, Fettah'ın isteği 2026-12-21). Logo, kedi ve adlar kullanılmaz. */
  var RENK = { hareket: '#4c97ff', gorunum: '#9966ff', ses: '#cf63cf', olay: '#ffbf00',
    kontrol: '#ffab19', algi: '#5cb1d6', islem: '#59c059', degisken: '#ff8c1a', kalem: '#0fbd8c' };
  var OYNAT = /[?&]oynat=1(&|$)/.test(location.search);
  var SAHNE_HEDEF = 'sahne';

  function kopya(o) { return JSON.parse(JSON.stringify(o)); }
  function uid() { return 'k' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-3); }
  function kucuk(s) { return String(s == null ? '' : s).trim().toLocaleLowerCase('tr'); }
  function hx(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(id) { return document.getElementById(id); }
  function simdi() { return (window.performance && performance.now) ? performance.now() : Date.now(); }
  var J = JSON.stringify;

  /* ================================================================ PROJE MODELİ */
  var proje = null;

  function yeniKukla(sablon, ad) {
    return { id: uid(), ad: ad || sablon.ad, kilikler: kopya(sablon.kilikler), kilik: 0, x: 0, y: 0, yon: 90,
      boyut: 100, gorunur: true, donus: 'tum', bloklar: null, sesler: [] };
  }
  function sb(tur, deger) { return { shadow: tur === 'sayi' ? { type: 'sayi', fields: { NUM: deger } } : { type: 'metin', fields: { TEXT: deger } } }; }
  function yeniProje() {
    var r = yeniKukla(V.KUKLALAR[0], 'Robi');
    r.bloklar = { blocks: { languageVersion: 0, blocks: [{ type: 'ol_bayrak', x: 40, y: 40,
      next: { block: { type: 'gr_soyle_sn', inputs: { METIN: sb('metin', 'Merhaba!'), S: sb('sayi', 2) } } } }] } };
    return { surum: 1, ad: 'Projem', sahne: { id: SAHNE_HEDEF, ad: 'Sahne', dekorlar: [kopya(V.DEKORLAR[0])], dekor: 0, bloklar: null, sesler: [] },
      kuklalar: [r], degiskenler: [], mesajlar: ['mesaj1'] };
  }
  function guvenliSrc(s) { s = String(s || ''); return /^data:image\/(svg\+xml|png|jpeg|jpg|gif|webp)[;,]/i.test(s) ? s : V.KUKLALAR[10].kilikler[0].src; }
  /* Kendi sesleri: yalnız data: adresli ses (kayıt ya da yükleme), en çok 20 ses, her biri en çok ~1,5 MB */
  function sesleriDuzelt(l) {
    return (Array.isArray(l) ? l : []).filter(function (x) {
      return x && /^data:audio\/(mpeg|mp3|wav|x-wav|wave|ogg|webm|mp4|aac|x-m4a)[;,]/i.test(String(x.src || '')) && String(x.src).length < 2100000;
    }).slice(0, 20).map(function (x, i) { return { ad: String(x.ad || ('ses' + (i + 1))).slice(0, 40), src: String(x.src) }; });
  }
  function sayiVeya(v, d) { v = Number(v); return isFinite(v) ? v : d; }
  /* Dosyadan ya da tarayıcıdan gelen projeyi denetler; eksikleri tamamlar, dış adresli resmi kabul etmez. */
  function projeDuzelt(p) {
    if (!p || typeof p !== 'object' || !Array.isArray(p.kuklalar) || !p.sahne) throw new Error('Bu dosya bir Blok Atölyesi projesi değil.');
    var q = { surum: 1, ad: String(p.ad || 'Projem').slice(0, 80), kuklalar: [], degiskenler: [], mesajlar: [] };
    var s = p.sahne;
    q.sahne = { id: SAHNE_HEDEF, ad: 'Sahne', dekor: 0, bloklar: s.bloklar || null, sesler: sesleriDuzelt(s.sesler),
      dekorlar: (Array.isArray(s.dekorlar) && s.dekorlar.length ? s.dekorlar : [V.DEKORLAR[0]]).map(function (d, i) {
        return { ad: String(d.ad || ('dekor' + (i + 1))).slice(0, 40), src: guvenliSrc(d.src) }; }) };
    q.sahne.dekor = Math.max(0, Math.min(q.sahne.dekorlar.length - 1, Math.floor(sayiVeya(s.dekor, 0))));
    p.kuklalar.slice(0, 60).forEach(function (k) {
      var kl = (Array.isArray(k.kilikler) && k.kilikler.length ? k.kilikler : V.KUKLALAR[10].kilikler).map(function (c, i) {
        return { ad: String(c.ad || ('kılık' + (i + 1))).slice(0, 40), src: guvenliSrc(c.src) }; });
      q.kuklalar.push({ id: String(k.id || uid()), ad: String(k.ad || 'Kukla').slice(0, 40), kilikler: kl,
        kilik: Math.max(0, Math.min(kl.length - 1, Math.floor(sayiVeya(k.kilik, 0)))),
        x: sayiVeya(k.x, 0), y: sayiVeya(k.y, 0), yon: sayiVeya(k.yon, 90), boyut: sayiVeya(k.boyut, 100),
        gorunur: k.gorunur !== false, donus: ['tum', 'sagsol', 'yok'].indexOf(k.donus) >= 0 ? k.donus : 'tum', bloklar: k.bloklar || null, sesler: sesleriDuzelt(k.sesler) });
    });
    (Array.isArray(p.degiskenler) ? p.degiskenler : []).forEach(function (v) {
      if (v && v.id && v.ad) q.degiskenler.push({ id: String(v.id), ad: String(v.ad).slice(0, 40),
        deger: (typeof v.deger === 'number' || typeof v.deger === 'string') ? v.deger : 0, goster: v.goster !== false });
    });
    (Array.isArray(p.mesajlar) ? p.mesajlar : []).forEach(function (m) { if (typeof m === 'string' && m.trim()) q.mesajlar.push(m.trim().slice(0, 40)); });
    if (!q.mesajlar.length) q.mesajlar.push('mesaj1');
    return q;
  }
  function hedefBul(id) {
    if (id === SAHNE_HEDEF) return proje.sahne;
    for (var i = 0; i < proje.kuklalar.length; i++) if (proje.kuklalar[i].id === id) return proje.kuklalar[i];
    return null;
  }
  function kuklaAdla(ad) {
    for (var i = 0; i < proje.kuklalar.length; i++) if (proje.kuklalar[i].ad === ad) return proje.kuklalar[i];
    return null;
  }
  function benzersizAd(ad, liste) {
    var kok = String(ad).replace(/\d+$/, '') || 'Kukla', n = 1, a = ad;
    while (liste.indexOf(a) >= 0) { n++; a = kok + n; }
    return a;
  }

  /* ================================================================ BLOK TANIMLARI */
  var E = { ws: null, secili: null, yukleniyor: false };

  function menuKilik() {
    var h = hedefBul(E.secili);
    var l = (h && h.kilikler) ? h.kilikler.map(function (c) { return [c.ad, c.ad]; }) : [];
    return l.length ? l : [['kılık1', 'kılık1']];
  }
  function menuDekor() {
    return proje.sahne.dekorlar.map(function (d) { return [d.ad, d.ad]; })
      .concat([['sonraki dekor', '__sonraki'], ['önceki dekor', '__onceki'], ['rastgele dekor', '__rastgele']]);
  }
  function digerKuklalar() {
    return proje.kuklalar.filter(function (k) { return k.id !== E.secili; }).map(function (k) { return [k.ad, k.ad]; });
  }
  function menuDegme() { return [['fare imleci', '_fare'], ['kenar', '_kenar']].concat(digerKuklalar()); }
  function menuUzaklik() { return [['fare imleci', '_fare']].concat(digerKuklalar()); }
  function menuKlon() { return (E.secili === SAHNE_HEDEF ? [] : [['kendim', '_kendim']]).concat(digerKuklalar()); }
  function menuMesaj() {
    return proje.mesajlar.slice().sort(function (a, b) { return a.localeCompare(b, 'tr'); })
      .map(function (m) { return [m, m]; }).concat([['Yeni mesaj…', '__yeni']]);
  }
  var HAZIR_SESLER = [['bip', 'bip'], ['zil', 'zil'], ['davul', 'davul'], ['alkış', 'alkis'], ['lazer', 'lazer'], ['zıplama', 'zipla']];
  function menuSes() {
    var h = hedefBul(E.secili);
    return ((h && h.sesler) || []).map(function (x) { return [x.ad, x.ad]; }).concat(HAZIR_SESLER);
  }
  var MENU = { ses: menuSes, kilik: menuKilik, dekor: menuDekor, degme: menuDegme, uzaklik: menuUzaklik, klon: menuKlon, mesaj: menuMesaj };

  function mesajDogrula(v) {
    if (v !== '__yeni') return v;
    var ad = window.prompt('Yeni mesajın adı:', '');
    ad = (ad || '').trim().slice(0, 40);
    if (!ad) return null;
    if (proje.mesajlar.indexOf(ad) < 0) proje.mesajlar.push(ad);
    return ad;
  }

  function tanimla() {
    /* Menüsü projeye göre değişen açılır alan (kılık adları, kuklalar, mesajlar). */
    /* Blockly sınıfları ES6 sınıfıdır; Reflect.construct ile türetiyoruz. */
    var Dinamik = (function () {
      function D(kaynak, dogrulayici) {
        var alan;
        var gen = function () {
          var ops = (MENU[kaynak] || function () { return [['?', '?']]; })();
          var v = alan && alan.value_;
          if (v && v !== '__yeni' && !ops.some(function (o) { return o[1] === v; })) ops = [[v, v]].concat(ops);
          return ops;
        };
        alan = Reflect.construct(Blockly.FieldDropdown, [gen, dogrulayici], D);
        return alan;
      }
      D.prototype = Object.create(Blockly.FieldDropdown.prototype);
      D.prototype.constructor = D;
      D.prototype.doClassValidation_ = function (v) { return v == null ? null : String(v); };
      D.fromJson = function (o) { return new D(o.kaynak, o.kaynak === 'mesaj' ? mesajDogrula : undefined); };
      Object.setPrototypeOf(D, Blockly.FieldDropdown);
      return D;
    })();
    Blockly.fieldRegistry.register('field_dinamik', Dinamik);

    function S(ad) { return { type: 'input_value', name: ad }; }
    function SB(ad) { return { type: 'input_value', name: ad, check: 'Boolean' }; }
    function G(ad) { return { type: 'input_statement', name: ad }; }
    function DD(ad, ops) { return { type: 'field_dropdown', name: ad, options: ops }; }
    function DN(ad, kaynak) { return { type: 'field_dinamik', name: ad, kaynak: kaynak }; }
    var TUM = [];
    function B(type, renk, msg, args, o) {
      o = o || {};
      var d = { type: type, message0: msg, args0: args || [], colour: renk, inputsInline: true };
      if (o.ek) o.ek.forEach(function (m, i) { d['message' + (i + 1)] = m[0]; d['args' + (i + 1)] = m[1] || []; });
      if (o.cikti) { d.output = o.cikti === 'Boolean' ? 'Boolean' : ['Number', 'String']; d.outputShape = o.cikti === 'Boolean' ? 1 : 2; }
      else if (o.sapka) { d.nextStatement = null; }
      else { d.previousStatement = null; if (!o.son) d.nextStatement = null; }
      if (o.ipucu) d.tooltip = o.ipucu;
      TUM.push(d);
    }
    var TUSLAR = [['boşluk', 'bosluk'], ['yukarı ok', 'yukari'], ['aşağı ok', 'asagi'], ['sağ ok', 'sag'], ['sol ok', 'sol'], ['herhangi bir', 'herhangi']];
    'abcdefghijklmnopqrstuvwxyz0123456789'.split('').forEach(function (c) { TUSLAR.push([c, c]); });
    var NOTALAR = [['Do', '60'], ['Re', '62'], ['Mi', '64'], ['Fa', '65'], ['Sol', '67'], ['La', '69'], ['Si', '71'], ['İnce Do', '72']];

    TUM.push({ type: 'sayi', message0: '%1', args0: [{ type: 'field_number', name: 'NUM', value: 0 }], output: ['Number', 'String'], outputShape: 2, colour: '#ffffff' });
    TUM.push({ type: 'metin', message0: '%1', args0: [{ type: 'field_input', name: 'TEXT', text: '' }], output: ['Number', 'String'], outputShape: 2, colour: '#ffffff' });

    var h = RENK.hareket;
    B('hr_adim', h, '%1 adım git', [S('N')], { ipucu: 'Baktığı yöne doğru ilerler.' });
    B('hr_saga', h, 'sağa %1 derece dön', [S('N')]);
    B('hr_sola', h, 'sola %1 derece dön', [S('N')]);
    B('hr_git_xy', h, 'x: %1 y: %2 noktasına git', [S('X'), S('Y')]);
    B('hr_git', h, '%1 git', [DD('NE', [['rastgele bir yere', 'rastgele'], ['fare imlecine', 'fare']])]);
    B('hr_suzul', h, '%1 saniyede x: %2 y: %3 noktasına kay', [S('S'), S('X'), S('Y')]);
    B('hr_yon', h, '%1 yönüne dön', [S('N')], { ipucu: '90 sağ, -90 sol, 0 yukarı, 180 aşağı.' });
    B('hr_fareye_don', h, 'fare imlecine doğru dön', []);
    B('hr_x_degistir', h, 'x’i %1 değiştir', [S('N')]);
    B('hr_x_yap', h, 'x’i %1 yap', [S('N')]);
    B('hr_y_degistir', h, 'y’yi %1 değiştir', [S('N')]);
    B('hr_y_yap', h, 'y’yi %1 yap', [S('N')]);
    B('hr_kenar_sek', h, 'kenara değersen geri sek', []);
    B('hr_donus_stili', h, 'dönme biçimi %1', [DD('NE', [['her yöne', 'tum'], ['sağa-sola', 'sagsol'], ['dönmesin', 'yok']])]);
    B('hr_x', h, 'x konumu', [], { cikti: 1 });
    B('hr_y', h, 'y konumu', [], { cikti: 1 });
    B('hr_yon_r', h, 'yön', [], { cikti: 1 });

    var g = RENK.gorunum;
    B('gr_soyle_sn', g, '%1 de, %2 saniye', [S('METIN'), S('S')]);
    B('gr_soyle', g, '%1 de', [S('METIN')]);
    B('gr_dusun_sn', g, '%1 diye düşün, %2 saniye', [S('METIN'), S('S')]);
    B('gr_dusun', g, '%1 diye düşün', [S('METIN')]);
    B('gr_kilik_yap', g, 'kılığı %1 yap', [DN('KILIK', 'kilik')]);
    B('gr_sonraki_kilik', g, 'sonraki kılığa geç', []);
    B('gr_dekor_yap', g, 'dekoru %1 yap', [DN('DEKOR', 'dekor')]);
    B('gr_boyut_degistir', g, 'boyutu %1 değiştir', [S('N')]);
    B('gr_boyut_yap', g, 'boyutu %% %1 yap', [S('N')]);
    var EFEKT = [['renk', 'renk'], ['saydamlık', 'hayalet'], ['parlaklık', 'parlaklik']];
    B('gr_efekt_degistir', g, '%1 etkisini %2 değiştir', [DD('E', EFEKT), S('N')]);
    B('gr_efekt_yap', g, '%1 etkisini %2 yap', [DD('E', EFEKT), S('N')]);
    B('gr_efekt_temizle', g, 'etkileri temizle', []);
    B('gr_goster', g, 'görün', []);
    B('gr_gizle', g, 'gizlen', []);
    B('gr_one', g, 'en öne geç', []);
    B('gr_katman', g, '%2 katman %1 git', [DD('YON', [['öne', 'one'], ['arkaya', 'arka']]), S('N')]);
    B('gr_kilik_r', g, 'kılık %1', [DD('NE', [['numarası', 'no'], ['adı', 'ad']])], { cikti: 1 });
    B('gr_dekor_r', g, 'dekor %1', [DD('NE', [['numarası', 'no'], ['adı', 'ad']])], { cikti: 1 });
    B('gr_boyut_r', g, 'boyut', [], { cikti: 1 });

    var s = RENK.ses;
    B('ss_nota', s, '%1 notasını %2 saniye çal', [DD('NOTA', NOTALAR), S('S')]);
    B('ss_ses', s, '%1 sesini başlat', [DN('SES', 'ses')]);
    B('ss_ses_bitir', s, '%1 sesini sonuna kadar çal', [DN('SES', 'ses')]);
    B('ss_calgi', s, 'çalgıyı %1 yap', [DD('NE', [['piyano', 'piyano'], ['org', 'org'], ['flüt', 'flut'], ['elektronik', 'synth']])]);
    B('ss_duzey', s, 'ses düzeyini %% %1 yap', [S('N')]);
    B('ss_sustur', s, 'bütün sesleri sustur', []);

    var o = RENK.olay;
    B('ol_bayrak', o, '▶ Başlat’a basılınca', [], { sapka: 1 });
    B('ol_tus', o, '%1 tuşuna basılınca', [DD('TUS', TUSLAR)], { sapka: 1 });
    B('ol_tik', o, 'bana tıklanınca', [], { sapka: 1 });
    B('ol_mesaj_al', o, '%1 mesajı gelince', [DN('MESAJ', 'mesaj')], { sapka: 1 });
    B('ol_yayinla', o, '%1 mesajını gönder', [DN('MESAJ', 'mesaj')]);
    B('ol_yayinla_bekle', o, '%1 mesajını gönder ve bekle', [DN('MESAJ', 'mesaj')]);

    var k = RENK.kontrol;
    B('kt_bekle', k, '%1 saniye bekle', [S('S')]);
    B('kt_tekrarla', k, '%1 kez tekrarla', [S('N')], { ek: [['%1', [G('DO')]]] });
    B('kt_surekli', k, 'sürekli tekrarla', [], { ek: [['%1', [G('DO')]]], son: 1 });
    B('kt_eger', k, 'eğer %1 ise', [SB('C')], { ek: [['%1', [G('DO')]]] });
    B('kt_eger_degilse', k, 'eğer %1 ise', [SB('C')], { ek: [['%1', [G('DO')]], ['değilse', []], ['%1', [G('YOKSA')]]] });
    B('kt_olana_bekle', k, '%1 olana kadar bekle', [SB('C')]);
    B('kt_olana_tekrar', k, '%1 olana kadar tekrarla', [SB('C')], { ek: [['%1', [G('DO')]]] });
    B('kt_durdur', k, '%1 durdur', [DD('NE', [['hepsini', 'hepsi'], ['bu betiği', 'bu'], ['kuklanın öbür betiklerini', 'diger']])]);
    B('kt_klon_baslayinca', k, 'kopya olarak başlayınca', [], { sapka: 1 });
    B('kt_klon_olustur', k, '%1 kopyasını oluştur', [DN('HEDEF', 'klon')]);
    B('kt_klon_sil', k, 'bu kopyayı sil', [], { son: 1 });

    var a = RENK.algi;
    B('al_degiyor', a, '%1 değiyor mu?', [DN('NE', 'degme')], { cikti: 'Boolean' });
    B('al_uzaklik', a, '%1 uzaklığı', [DN('NE', 'uzaklik')], { cikti: 1 });
    B('al_sor', a, '%1 diye sor ve bekle', [S('METIN')]);
    B('al_cevap', a, 'cevap', [], { cikti: 1 });
    B('al_tus', a, '%1 tuşu basılı mı?', [DD('TUS', TUSLAR)], { cikti: 'Boolean' });
    B('al_fare_basili', a, 'fare basılı mı?', [], { cikti: 'Boolean' });
    B('al_fare_x', a, 'fare x', [], { cikti: 1 });
    B('al_fare_y', a, 'fare y', [], { cikti: 1 });
    B('al_zaman', a, 'süreölçer', [], { cikti: 1 });
    B('al_zaman_sifirla', a, 'süreölçeri sıfırla', []);

    var i = RENK.islem;
    B('op_topla', i, '%1 + %2', [S('A'), S('B')], { cikti: 1 });
    B('op_cikar', i, '%1 - %2', [S('A'), S('B')], { cikti: 1 });
    B('op_carp', i, '%1 × %2', [S('A'), S('B')], { cikti: 1 });
    B('op_bol', i, '%1 ÷ %2', [S('A'), S('B')], { cikti: 1 });
    B('op_rastgele', i, '%1 ile %2 arası rastgele', [S('A'), S('B')], { cikti: 1 });
    B('op_buyuk', i, '%1 > %2', [S('A'), S('B')], { cikti: 'Boolean' });
    B('op_kucuk', i, '%1 < %2', [S('A'), S('B')], { cikti: 'Boolean' });
    B('op_esit', i, '%1 = %2', [S('A'), S('B')], { cikti: 'Boolean' });
    B('op_ve', i, '%1 ve %2', [SB('A'), SB('B')], { cikti: 'Boolean' });
    B('op_veya', i, '%1 veya %2', [SB('A'), SB('B')], { cikti: 'Boolean' });
    B('op_degil', i, '%1 değil', [SB('A')], { cikti: 'Boolean' });
    B('op_birlestir', i, '%1 ile %2 birleştir', [S('A'), S('B')], { cikti: 1 });
    B('op_harf', i, '%2 içinde %1. harf', [S('A'), S('B')], { cikti: 1 });
    B('op_uzunluk', i, '%1 uzunluğu', [S('A')], { cikti: 1 });
    B('op_icerir', i, '%1 içinde %2 var mı?', [S('A'), S('B')], { cikti: 'Boolean' });
    B('op_mod', i, '%1 bölü %2 kalanı', [S('A'), S('B')], { cikti: 1 });
    B('op_yuvarla', i, '%1 yuvarla', [S('A')], { cikti: 1 });
    B('op_mat', i, '%1 ( %2 )', [DD('NE', [['mutlak değer', 'mutlak'], ['karekök', 'karekok'], ['aşağı yuvarla', 'asagi'], ['yukarı yuvarla', 'yukari'], ['sin', 'sin'], ['cos', 'cos']]), S('A')], { cikti: 1 });

    var d = RENK.degisken;
    TUM.push({ type: 'dg_al', message0: '%1', args0: [{ type: 'field_variable', name: 'VAR', variable: null }], output: ['Number', 'String'], outputShape: 2, colour: d });
    B('dg_yap', d, '%1 değerini %2 yap', [{ type: 'field_variable', name: 'VAR', variable: null }, S('V')]);
    B('dg_degistir', d, '%1 değerini %2 artır', [{ type: 'field_variable', name: 'VAR', variable: null }, S('V')]);
    B('dg_goster', d, '%1 sahnede görünsün', [{ type: 'field_variable', name: 'VAR', variable: null }]);
    B('dg_gizle', d, '%1 sahnede gizlensin', [{ type: 'field_variable', name: 'VAR', variable: null }]);

    /* Kalem: kukla yürürken arkasında iz bırakır (renk seçici renkli dairelerden oluşur) */
    var kl = RENK.kalem;
    var RENKSEC = { type: 'field_dropdown', name: 'RENK', options: KALEM_RENKLERI.map(function (r) {
      return [{ src: 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22"><circle cx="11" cy="11" r="9.5" fill="' + r[1] + '" stroke="rgba(0,0,0,.25)"/></svg>'),
        width: 22, height: 22, alt: r[0] }, r[1]]; }) };
    B('kl_temizle', kl, 'tümünü sil', [], { ipucu: 'Kalemin sahnede bıraktığı bütün izleri siler.' });
    B('kl_damga', kl, 'damga bas', [], { ipucu: 'Kuklanın o anki görüntüsünü sahneye basar.' });
    B('kl_bastir', kl, 'kalemi bastır', [], { ipucu: 'Bundan sonra kukla yürüdükçe iz bırakır.' });
    B('kl_kaldir', kl, 'kalemi kaldır', []);
    B('kl_renk_yap', kl, 'kalem rengini %1 yap', [RENKSEC]);
    B('kl_renk_degistir', kl, 'kalem rengini %1 değiştir', [S('N')], { ipucu: 'Rengi gökkuşağı boyunca kaydırır (100 = bir tam tur).' });
    B('kl_kalinlik_yap', kl, 'kalem kalınlığını %1 yap', [S('N')]);
    B('kl_kalinlik_degistir', kl, 'kalem kalınlığını %1 değiştir', [S('N')]);

    Blockly.common.defineBlocksWithJsonArray(TUM);
  }
  var KALEM_RENKLERI = [['mavi', '#4c97ff'], ['kırmızı', '#e6322b'], ['turuncu', '#ff8c1a'], ['sarı', '#ffd500'], ['yeşil', '#2fb54a'],
    ['açık yeşil', '#8bd448'], ['turkuaz', '#1ec6c6'], ['lacivert', '#2c3e9e'], ['mor', '#9966ff'], ['pembe', '#ff66b3'],
    ['kahverengi', '#8b5a2b'], ['siyah', '#000000'], ['gri', '#8c8c8c'], ['beyaz', '#ffffff']];

  /* Araç kutusu (blok paleti) */
  function b(type, girdiler, alanlar) {
    var x = { kind: 'block', type: type };
    if (girdiler) { x.inputs = {}; Object.keys(girdiler).forEach(function (k) { x.inputs[k] = sb(typeof girdiler[k] === 'number' ? 'sayi' : 'metin', girdiler[k]); }); }
    if (alanlar) x.fields = alanlar;
    return x;
  }
  function kategoriler(sahneMi) {
    var c = [];
    if (!sahneMi) c.push({ kind: 'category', name: 'Hareket', colour: RENK.hareket, contents: [
      b('hr_adim', { N: 10 }), b('hr_saga', { N: 15 }), b('hr_sola', { N: 15 }), b('hr_git_xy', { X: 0, Y: 0 }), b('hr_git'),
      b('hr_suzul', { S: 1, X: 0, Y: 0 }), b('hr_yon', { N: 90 }), b('hr_fareye_don'), b('hr_x_degistir', { N: 10 }), b('hr_x_yap', { N: 0 }),
      b('hr_y_degistir', { N: 10 }), b('hr_y_yap', { N: 0 }), b('hr_kenar_sek'), b('hr_donus_stili'), b('hr_x'), b('hr_y'), b('hr_yon_r')] });
    c.push({ kind: 'category', name: 'Görünüm', colour: RENK.gorunum, contents: (sahneMi ? [] : [
      b('gr_soyle_sn', { METIN: 'Merhaba!', S: 2 }), b('gr_soyle', { METIN: 'Merhaba!' }), b('gr_dusun_sn', { METIN: 'Hmm…', S: 2 }), b('gr_dusun', { METIN: 'Hmm…' }),
      b('gr_kilik_yap'), b('gr_sonraki_kilik')]).concat([b('gr_dekor_yap')]).concat(sahneMi ? [b('gr_efekt_degistir', { N: 25 }), b('gr_efekt_yap', { N: 0 }), b('gr_efekt_temizle'), b('gr_dekor_r')] : [
      b('gr_boyut_degistir', { N: 10 }), b('gr_boyut_yap', { N: 100 }), b('gr_efekt_degistir', { N: 25 }), b('gr_efekt_yap', { N: 0 }), b('gr_efekt_temizle'),
      b('gr_goster'), b('gr_gizle'), b('gr_one'), b('gr_katman', { N: 1 }), b('gr_kilik_r'), b('gr_dekor_r'), b('gr_boyut_r')]) });
    c.push({ kind: 'category', name: 'Ses', colour: RENK.ses, contents: [b('ss_ses_bitir'), b('ss_ses'), b('ss_nota', { S: 0.5 }), b('ss_calgi'), b('ss_duzey', { N: 100 }), b('ss_sustur')] });
    c.push({ kind: 'category', name: 'Olaylar', colour: RENK.olay, contents: [b('ol_bayrak'), b('ol_tus'), b('ol_tik'), b('ol_mesaj_al'), b('ol_yayinla'), b('ol_yayinla_bekle')] });
    c.push({ kind: 'category', name: 'Kontrol', colour: RENK.kontrol, contents: [b('kt_bekle', { S: 1 }), b('kt_tekrarla', { N: 10 }), b('kt_surekli'), b('kt_eger'), b('kt_eger_degilse'),
      b('kt_olana_bekle'), b('kt_olana_tekrar'), b('kt_durdur')].concat(sahneMi ? [b('kt_klon_olustur')] : [b('kt_klon_baslayinca'), b('kt_klon_olustur'), b('kt_klon_sil')]) });
    c.push({ kind: 'category', name: 'Algılama', colour: RENK.algi, contents: (sahneMi ? [] : [b('al_degiyor'), b('al_uzaklik')]).concat([
      b('al_sor', { METIN: 'Adın ne?' }), b('al_cevap'), b('al_tus'), b('al_fare_basili'), b('al_fare_x'), b('al_fare_y'), b('al_zaman'), b('al_zaman_sifirla')]) });
    c.push({ kind: 'category', name: 'İşlemler', colour: RENK.islem, contents: [b('op_topla', { A: '', B: '' }), b('op_cikar', { A: '', B: '' }), b('op_carp', { A: '', B: '' }), b('op_bol', { A: '', B: '' }),
      b('op_rastgele', { A: 1, B: 10 }), b('op_buyuk', { A: '', B: 50 }), b('op_kucuk', { A: '', B: 50 }), b('op_esit', { A: '', B: 50 }), b('op_ve'), b('op_veya'), b('op_degil'),
      b('op_birlestir', { A: 'elma ', B: 'armut' }), b('op_harf', { A: 1, B: 'elma' }), b('op_uzunluk', { A: 'elma' }), b('op_icerir', { A: 'elma', B: 'e' }),
      b('op_mod', { A: '', B: '' }), b('op_yuvarla', { A: '' }), b('op_mat', { A: '' })] });
    c.push({ kind: 'category', name: 'Değişkenler', colour: RENK.degisken, contents: E.ws ? degiskenPaleti(E.ws) : [] });
    c.push({ kind: 'category', name: 'Kalem', colour: RENK.kalem, contents: [b('kl_temizle')].concat(sahneMi ? [] : [b('kl_damga'), b('kl_bastir'), b('kl_kaldir'),
      { kind: 'block', type: 'kl_renk_yap', fields: { RENK: '#4c97ff' } }, b('kl_renk_degistir', { N: 10 }), b('kl_kalinlik_yap', { N: 1 }), b('kl_kalinlik_degistir', { N: 1 })]) });
    return c;
  }
  /* Gerçek blok kodlama düzenindeki gibi tek, sürekli kayan blok paleti: bütün kategoriler alt alta, her birinin
     başında adı. Soldaki renkli daireye tıklanınca palet o kategoriye kayar; palet kaydıkça daire seçili olur. */
  function aracKutusu(sahneMi) {
    var c = kategoriler(sahneMi), l = [];
    E.kat = c.map(function (k) { return { ad: k.name, renk: k.colour }; });
    c.forEach(function (k, i) {
      if (i) l.push({ kind: 'sep', gap: 40 });
      l.push({ kind: 'label', text: k.name, 'web-class': 'ba-pal-baslik' });
      k.contents.forEach(function (x) { l.push(x); });
    });
    return { kind: 'flyoutToolbox', contents: l };
  }
  function paletBasliklari() {
    var f = E.ws && E.ws.getFlyout && E.ws.getFlyout(); if (!f || !f.getContents) return [];
    return f.getContents().filter(function (o) { var e = o.getElement && o.getElement(); return e && e.isLabel && e.isLabel(); })
      .map(function (o) { var e = o.getElement(); return { ad: e.getButtonText(), y: e.getPosition().y }; })
      .filter(function (b) { return (E.kat || []).some(function (c) { return c.ad === b.ad; }); });
  }
  function paletKaydir(hedef, anim) {
    var f = E.ws.getFlyout(), fw = f && f.getWorkspace(); if (!fw || !fw.scrollbar) return;
    var mm = fw.getMetricsManager(), sm = mm.getScrollMetrics(), bas = mm.getViewMetrics().top - sm.top;
    var son = Math.max(0, hedef), t0 = simdi();
    if (!anim) { fw.scrollbar.setY(son); return; }
    (function adim() {
      var o = Math.min(1, (simdi() - t0) / 220), e = 1 - Math.pow(1 - o, 3);
      fw.scrollbar.setY(bas + (son - bas) * e);
      if (o < 1) requestAnimationFrame(adim);
    })();
  }
  function katGit(ad, anim) {
    var fw = E.ws.getFlyout() && E.ws.getFlyout().getWorkspace(); if (!fw) return;
    var bs = paletBasliklari(), sm = fw.getMetricsManager().getScrollMetrics();
    for (var i = 0; i < bs.length; i++) if (bs[i].ad === ad) { katKilit = simdi() + 450; paletKaydir(bs[i].y * fw.scale - sm.top - 6, anim !== false); katSecili(ad); return; }
  }
  var katSec = null, katKilit = 0;
  function katSecili(ad) {
    katSec = ad;
    Array.prototype.forEach.call(document.querySelectorAll('#ba-kat .ba-kat-d'), function (b) {
      var on = b.getAttribute('data-k') === ad; b.classList.toggle('on', on); b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
  }
  function katCiz() {
    var k = $('ba-kat'); if (!k || !E.kat) return;
    k.innerHTML = E.kat.map(function (c) {
      return '<button type="button" class="ba-kat-d" role="tab" data-a="kat" data-k="' + hx(c.ad) + '" style="--kr:' + hx(c.renk) + '">' +
        '<i></i><span>' + hx(c.ad) + '</span></button>';
    }).join('');
    katSecili(katSec && E.kat.some(function (c) { return c.ad === katSec; }) ? katSec : E.kat[0].ad);
  }
  /* Palet kaydıkça hangi kategoride olunduğunu soldaki sütunda göster */
  function katIzle() {
    if (document.hidden || !E.ws || SEKME !== 'kod' || simdi() < katKilit) return;
    var fw = E.ws.getFlyout() && E.ws.getFlyout().getWorkspace(); if (!fw) return;
    var mm = fw.getMetricsManager(), ust = mm.getViewMetrics().top + 20, bs = paletBasliklari(), ad = bs.length ? bs[0].ad : null;
    bs.forEach(function (b) { if (b.y * fw.scale <= ust) ad = b.ad; });
    if (ad && ad !== katSec) katSecili(ad);
  }
  function aracYenile(sahneMi, git) {
    if (!E.ws) return;
    if (sahneMi == null) sahneMi = E.secili === SAHNE_HEDEF;
    E.ws.updateToolbox(aracKutusu(sahneMi));
    katCiz();
    if (git) setTimeout(function () { katGit(git, false); }, 0);
  }
  function degiskenPaleti(ws) {
    var l = [{ kind: 'button', text: 'Değişken Oluştur', callbackKey: 'DEG_OLUSTUR' }];
    var vs = ws.getVariableMap().getAllVariables().slice().sort(function (a, b) { return a.getName().localeCompare(b.getName(), 'tr'); });
    if (!vs.length) { l.push({ kind: 'label', text: 'Önce bir değişken oluştur (ör. puan).' }); return l; }
    var ilk = { VAR: { name: vs[0].getName(), type: '' } };
    vs.forEach(function (v) { l.push({ kind: 'block', type: 'dg_al', fields: { VAR: { name: v.getName(), type: '' } } }); });
    l.push({ kind: 'block', type: 'dg_yap', fields: ilk, inputs: { V: sb('sayi', 0) } });
    l.push({ kind: 'block', type: 'dg_degistir', fields: ilk, inputs: { V: sb('sayi', 1) } });
    l.push({ kind: 'block', type: 'dg_goster', fields: ilk });
    l.push({ kind: 'block', type: 'dg_gizle', fields: ilk });
    return l;
  }

  /* ================================================================ DERLEYİCİ
     Blok JSON'u -> üretici (generator) fonksiyon. Döngüler her turda "yield" eder; böylece
     bütün betikler aynı anda çalışıyor gibi görünür (saniyede 30 adım). */
  var SAPKA = { ol_bayrak: 1, ol_tus: 1, ol_tik: 1, ol_mesaj_al: 1, kt_klon_baslayinca: 1 };
  var sayac = 0;
  function alan(bl, ad) { return bl.fields ? bl.fields[ad] : undefined; }
  function degId(bl) { var v = alan(bl, 'VAR'); return v && typeof v === 'object' ? String(v.id || '') : String(v || ''); }
  function gir(bl, ad) {
    var i = bl.inputs && bl.inputs[ad]; var c = i && (i.block || i.shadow);
    return c ? ifade(c) : '""';
  }
  function sy(bl, ad) { return 'R.say(' + gir(bl, ad) + ')'; }
  function ifade(bl) {
    switch (bl.type) {
      case 'sayi': { var n = Number(alan(bl, 'NUM')); return J(isFinite(n) ? n : 0); }
      case 'metin': return J(String(alan(bl, 'TEXT') == null ? '' : alan(bl, 'TEXT')));
      case 'hr_x': return 'R.yuvarlak(k.x)';
      case 'hr_y': return 'R.yuvarlak(k.y)';
      case 'hr_yon_r': return 'k.yon';
      case 'gr_kilik_r': return alan(bl, 'NE') === 'ad' ? 'R.kilikAd(k)' : '(k.kilik+1)';
      case 'gr_dekor_r': return alan(bl, 'NE') === 'ad' ? 'R.dekorAd()' : '(R.sahne().dekor+1)';
      case 'gr_boyut_r': return 'Math.round(k.boyut)';
      case 'al_degiyor': return 'R.degiyor(k,' + J(String(alan(bl, 'NE') || '')) + ')';
      case 'al_uzaklik': return 'R.uzaklik(k,' + J(String(alan(bl, 'NE') || '')) + ')';
      case 'al_cevap': return 'R.cevap';
      case 'al_tus': return 'R.tusBasili(' + J(String(alan(bl, 'TUS') || '')) + ')';
      case 'al_fare_basili': return 'R.fare.basili';
      case 'al_fare_x': return 'Math.round(R.fare.x)';
      case 'al_fare_y': return 'Math.round(R.fare.y)';
      case 'al_zaman': return 'R.zamanlayici()';
      case 'op_topla': return '(' + sy(bl, 'A') + '+' + sy(bl, 'B') + ')';
      case 'op_cikar': return '(' + sy(bl, 'A') + '-' + sy(bl, 'B') + ')';
      case 'op_carp': return '(' + sy(bl, 'A') + '*' + sy(bl, 'B') + ')';
      case 'op_bol': return '(' + sy(bl, 'A') + '/' + sy(bl, 'B') + ')';
      case 'op_rastgele': return 'R.rastgele(' + gir(bl, 'A') + ',' + gir(bl, 'B') + ')';
      case 'op_buyuk': return '(R.karsilastir(' + gir(bl, 'A') + ',' + gir(bl, 'B') + ')>0)';
      case 'op_kucuk': return '(R.karsilastir(' + gir(bl, 'A') + ',' + gir(bl, 'B') + ')<0)';
      case 'op_esit': return '(R.karsilastir(' + gir(bl, 'A') + ',' + gir(bl, 'B') + ')===0)';
      case 'op_ve': return '(R.dogru(' + gir(bl, 'A') + ')&&R.dogru(' + gir(bl, 'B') + '))';
      case 'op_veya': return '(R.dogru(' + gir(bl, 'A') + ')||R.dogru(' + gir(bl, 'B') + '))';
      case 'op_degil': return '(!R.dogru(' + gir(bl, 'A') + '))';
      case 'op_birlestir': return '(R.str(' + gir(bl, 'A') + ')+R.str(' + gir(bl, 'B') + '))';
      case 'op_harf': return 'R.harf(' + gir(bl, 'A') + ',' + gir(bl, 'B') + ')';
      case 'op_uzunluk': return 'R.str(' + gir(bl, 'A') + ').length';
      case 'op_icerir': return 'R.icerir(' + gir(bl, 'A') + ',' + gir(bl, 'B') + ')';
      case 'op_mod': return 'R.mod(' + gir(bl, 'A') + ',' + gir(bl, 'B') + ')';
      case 'op_yuvarla': return 'Math.round(' + sy(bl, 'A') + ')';
      case 'op_mat': return 'R.mat(' + J(String(alan(bl, 'NE') || '')) + ',' + gir(bl, 'A') + ')';
      case 'dg_al': return 'R.degAl(' + J(degId(bl)) + ')';
      default: return '""';
    }
  }
  function govde(i) {
    var bl = i && (i.block || null), s = '';
    while (bl) { s += komut(bl); bl = bl.next && bl.next.block; }
    return s;
  }
  function ic(bl, ad) { return govde(bl.inputs && bl.inputs[ad]); }
  function komut(bl) {
    var n;
    switch (bl.type) {
      case 'hr_adim': return 'R.adim(k,' + sy(bl, 'N') + ');';
      case 'hr_saga': return 'R.yonAyarla(k,k.yon+' + sy(bl, 'N') + ');';
      case 'hr_sola': return 'R.yonAyarla(k,k.yon-' + sy(bl, 'N') + ');';
      case 'hr_git_xy': return 'R.git(k,' + sy(bl, 'X') + ',' + sy(bl, 'Y') + ');';
      case 'hr_git': return alan(bl, 'NE') === 'fare' ? 'R.git(k,R.fare.x,R.fare.y);' : 'R.git(k,R.rastgele(-240,240),R.rastgele(-180,180));';
      case 'hr_suzul': return 'yield* R.suzul(k,' + sy(bl, 'S') + ',' + sy(bl, 'X') + ',' + sy(bl, 'Y') + ');';
      case 'hr_yon': return 'R.yonAyarla(k,' + sy(bl, 'N') + ');';
      case 'hr_fareye_don': return 'R.fareyeDon(k);';
      case 'hr_x_degistir': return 'R.git(k,k.x+' + sy(bl, 'N') + ',k.y);';
      case 'hr_x_yap': return 'R.git(k,' + sy(bl, 'N') + ',k.y);';
      case 'hr_y_degistir': return 'R.git(k,k.x,k.y+' + sy(bl, 'N') + ');';
      case 'hr_y_yap': return 'R.git(k,k.x,' + sy(bl, 'N') + ');';
      case 'hr_kenar_sek': return 'R.sek(k);';
      case 'hr_donus_stili': return 'k.donus=' + J(String(alan(bl, 'NE') || 'tum')) + ';';
      case 'gr_soyle_sn': return 'yield* R.soyleSn(k,' + gir(bl, 'METIN') + ',' + sy(bl, 'S') + ',"soyle");';
      case 'gr_soyle': return 'R.soyle(k,' + gir(bl, 'METIN') + ',"soyle");';
      case 'gr_dusun_sn': return 'yield* R.soyleSn(k,' + gir(bl, 'METIN') + ',' + sy(bl, 'S') + ',"dusun");';
      case 'gr_dusun': return 'R.soyle(k,' + gir(bl, 'METIN') + ',"dusun");';
      case 'gr_kilik_yap': return 'R.kilikYap(k,' + J(String(alan(bl, 'KILIK') || '')) + ');';
      case 'gr_sonraki_kilik': return 'R.kilikSira(k,1);';
      case 'gr_dekor_yap': return 'R.dekorYap(' + J(String(alan(bl, 'DEKOR') || '')) + ');';
      case 'gr_boyut_degistir': return 'R.boyut(k,k.boyut+' + sy(bl, 'N') + ');';
      case 'gr_boyut_yap': return 'R.boyut(k,' + sy(bl, 'N') + ');';
      case 'gr_efekt_degistir': return 'R.efekt(k,' + J(String(alan(bl, 'E') || 'renk')) + ',' + sy(bl, 'N') + ',true);';
      case 'gr_efekt_yap': return 'R.efekt(k,' + J(String(alan(bl, 'E') || 'renk')) + ',' + sy(bl, 'N') + ',false);';
      case 'gr_efekt_temizle': return 'R.efektTemizle(k);';
      case 'gr_goster': return 'k.gorunur=true;';
      case 'gr_gizle': return 'k.gorunur=false;';
      case 'gr_one': return 'R.katmanGit(k,"en",0);';
      case 'gr_katman': return 'R.katmanGit(k,' + J(String(alan(bl, 'YON') || 'one')) + ',' + sy(bl, 'N') + ');';
      case 'ss_nota': return 'yield* R.nota(' + J(Number(alan(bl, 'NOTA')) || 60) + ',' + sy(bl, 'S') + ');';
      case 'ss_ses': return 'R.ses(' + J(String(alan(bl, 'SES') || 'bip')) + ',k);';
      case 'ss_ses_bitir': return 'yield* R.sesBitir(k,' + J(String(alan(bl, 'SES') || 'bip')) + ');';
      case 'ss_calgi': return 'R.calgi=' + J(String(alan(bl, 'NE') || 'piyano')) + ';';
      case 'ss_duzey': return 'R.sesDuzey(' + sy(bl, 'N') + ');';
      case 'ss_sustur': return 'R.sustur();';
      case 'ol_yayinla': return 'R.yayinla(' + J(String(alan(bl, 'MESAJ') || '')) + ');';
      case 'ol_yayinla_bekle': return 'yield* R.yayinlaBekle(' + J(String(alan(bl, 'MESAJ') || '')) + ');';
      case 'kt_bekle': return 'yield* R.bekle(' + sy(bl, 'S') + ');';
      case 'kt_tekrarla': n = ++sayac; return 'for(var i' + n + '=0,n' + n + '=Math.round(' + sy(bl, 'N') + ');i' + n + '<n' + n + ';i' + n + '++){' + ic(bl, 'DO') + 'yield;}';
      case 'kt_surekli': return 'while(true){' + ic(bl, 'DO') + 'yield;}';
      case 'kt_eger': return 'if(R.dogru(' + gir(bl, 'C') + ')){' + ic(bl, 'DO') + '}';
      case 'kt_eger_degilse': return 'if(R.dogru(' + gir(bl, 'C') + ')){' + ic(bl, 'DO') + '}else{' + ic(bl, 'YOKSA') + '}';
      case 'kt_olana_bekle': return 'while(!R.dogru(' + gir(bl, 'C') + ')){yield;}';
      case 'kt_olana_tekrar': return 'while(!R.dogru(' + gir(bl, 'C') + ')){' + ic(bl, 'DO') + 'yield;}';
      case 'kt_durdur': {
        var ne = alan(bl, 'NE');
        if (ne === 'hepsi') return 'R.durdur();return;';
        if (ne === 'diger') return 'R.digerleriniDurdur(k);';
        return 'return;';
      }
      case 'kt_klon_olustur': return 'R.klonOlustur(k,' + J(String(alan(bl, 'HEDEF') || '_kendim')) + ');';
      case 'kt_klon_sil': return 'if(k.klon){R.klonSil(k);return;}';
      case 'al_sor': return 'yield* R.sor(k,' + gir(bl, 'METIN') + ');';
      case 'al_zaman_sifirla': return 'R.zamanSifirla();';
      case 'dg_yap': return 'R.degYap(' + J(degId(bl)) + ',' + gir(bl, 'V') + ');';
      case 'dg_degistir': return 'R.degYap(' + J(degId(bl)) + ',R.say(R.degAl(' + J(degId(bl)) + '))+' + sy(bl, 'V') + ');';
      case 'dg_goster': return 'R.degGoster(' + J(degId(bl)) + ',true);';
      case 'dg_gizle': return 'R.degGoster(' + J(degId(bl)) + ',false);';
      case 'kl_temizle': return 'R.kalemTemizle();';
      case 'kl_damga': return 'R.damga(k);';
      case 'kl_bastir': return 'R.kalemBastir(k,true);';
      case 'kl_kaldir': return 'R.kalemBastir(k,false);';
      case 'kl_renk_yap': return 'R.kalem(k).renk=' + J(/^#[0-9a-f]{6}$/i.test(String(alan(bl, 'RENK'))) ? String(alan(bl, 'RENK')) : '#4c97ff') + ';';
      case 'kl_renk_degistir': return 'R.kalemRenkKaydir(k,' + sy(bl, 'N') + ');';
      case 'kl_kalinlik_yap': return 'R.kalemKalinlik(k,' + sy(bl, 'N') + ',false);';
      case 'kl_kalinlik_degistir': return 'R.kalemKalinlik(k,' + sy(bl, 'N') + ',true);';
      default: return '';
    }
  }
  function olayAdi(bl) {
    switch (bl.type) {
      case 'ol_bayrak': return 'bayrak';
      case 'ol_tus': return 'tus:' + (alan(bl, 'TUS') || 'bosluk');
      case 'ol_tik': return 'tik';
      case 'ol_mesaj_al': return 'mesaj:' + kucuk(alan(bl, 'MESAJ'));
      case 'kt_klon_baslayinca': return 'klon';
    }
    return null;
  }
  function uretec(kod) {
    /* Kod yalnızca yukarıdaki sabit parçalardan ve JSON.stringify ile kaçışlanmış değerlerden oluşur. */
    return new Function('R', 'k', '"use strict";return (function*(){' + kod + '})();');
  }
  /* Bir yığını (sapka ya da sapkasız) çalıştırılabilir betiğe çevirir. */
  function betikYap(bl, anahtar) {
    var ol = SAPKA[bl.type] ? olayAdi(bl) : null;
    var kod = ol ? govde(bl.next) : govde({ block: bl });
    return { olay: ol, fn: uretec(kod), anahtar: anahtar };
  }
  function hedefBetikleri(h) {
    var l = [];
    var bloklar = (h.bloklar && h.bloklar.blocks && h.bloklar.blocks.blocks) || [];
    bloklar.forEach(function (bl, i) {
      if (SAPKA[bl.type]) {
        try { l.push(betikYap(bl, h.id + ':' + (bl.id || i))); } catch (e) { R.hataGoster(h.ad + ': ' + e.message); }
      }
    });
    return l;
  }
  function bloklariSay(st) {
    var n = 0;
    (function gez(bl) {
      if (!bl) return; n++;
      if (bl.inputs) Object.keys(bl.inputs).forEach(function (k) { if (bl.inputs[k].block) gez(bl.inputs[k].block); });
      if (bl.next) gez(bl.next.block);
    })({ next: null });
    var top = (st && st.blocks && st.blocks.blocks) || [];
    top.forEach(function (t) { (function gez(bl) {
      if (!bl) return; n++;
      if (bl.inputs) Object.keys(bl.inputs).forEach(function (k) { if (bl.inputs[k].block) gez(bl.inputs[k].block); });
      if (bl.next) gez(bl.next.block);
    })(t); });
    return n - 1;
  }

  /* ================================================================ ÇALIŞTIRICI */
  var R = {
    iplikler: [], katman: [], betikler: {}, fare: { x: 0, y: 0, basili: false }, tuslar: {}, cevap: '',
    zamanBas: simdi(), calgi: 'piyano', duzey: 1, soru: null, hata: '', hataZaman: 0, resimler: {}, sesler: [], aktif: null
  };
  R.sahne = function () { return proje.sahne; };
  R.yuvarlak = function (v) { return Math.round(v * 100) / 100; };
  R.say = function (v) {
    if (typeof v === 'number') return isFinite(v) || Math.abs(v) === Infinity ? (isNaN(v) ? 0 : v) : 0;
    if (typeof v === 'boolean') return v ? 1 : 0;
    var s = String(v == null ? '' : v).trim();
    if (s === '') return 0;
    var n = Number(s);
    return isNaN(n) ? 0 : n;
  };
  R.str = function (v) {
    if (typeof v === 'number') { if (!isFinite(v)) return isNaN(v) ? '0' : (v > 0 ? 'Sonsuz' : '-Sonsuz'); return String(Number.isInteger(v) ? v : parseFloat(v.toFixed(10))); }
    if (typeof v === 'boolean') return v ? 'doğru' : 'yanlış';
    return String(v == null ? '' : v);
  };
  R.dogru = function (v) {
    if (typeof v === 'boolean') return v;
    if (typeof v === 'number') return v !== 0 && !isNaN(v);
    var s = kucuk(v);
    return !(s === '' || s === '0' || s === 'false' || s === 'yanlış' || s === 'yanlis');
  };
  function sayisalMi(v) { if (typeof v === 'number') return !isNaN(v); if (typeof v === 'boolean') return false; var s = String(v).trim(); return s !== '' && !isNaN(Number(s)); }
  R.karsilastir = function (a, b) {
    if (sayisalMi(a) && sayisalMi(b)) { var x = Number(a), y = Number(b); return x === y ? 0 : (x > y ? 1 : -1); }
    var p = kucuk(R.str(a)), q = kucuk(R.str(b));
    return p === q ? 0 : (p.localeCompare(q, 'tr') > 0 ? 1 : -1);
  };
  R.rastgele = function (a, b) {
    var x = R.say(a), y = R.say(b), lo = Math.min(x, y), hi = Math.max(x, y);
    var ondalik = String(a).indexOf('.') >= 0 || String(b).indexOf('.') >= 0 || !Number.isInteger(lo) || !Number.isInteger(hi);
    if (ondalik) return lo + Math.random() * (hi - lo);
    return lo + Math.floor(Math.random() * (hi - lo + 1));
  };
  R.harf = function (i, s) { s = R.str(s); i = Math.floor(R.say(i)); return i >= 1 ? s.charAt(i - 1) : ''; };
  R.icerir = function (a, b) { return kucuk(R.str(a)).indexOf(kucuk(R.str(b))) >= 0; };
  R.mod = function (a, b) { a = R.say(a); b = R.say(b); if (b === 0) return 0; var r = a % b; if (r !== 0 && (r < 0) !== (b < 0)) r += b; return r; };
  R.mat = function (op, a) {
    a = R.say(a);
    switch (op) {
      case 'mutlak': return Math.abs(a);
      case 'karekok': return a < 0 ? 0 : Math.sqrt(a);
      case 'asagi': return Math.floor(a);
      case 'yukari': return Math.ceil(a);
      case 'sin': return parseFloat(Math.sin(a * Math.PI / 180).toFixed(10));
      case 'cos': return parseFloat(Math.cos(a * Math.PI / 180).toFixed(10));
    }
    return a;
  };

  /* ---- görüntü */
  R.resim = function (src) {
    var r = R.resimler[src];
    if (!r) { r = new Image(); r.src = src; R.resimler[src] = r; }
    return r;
  };
  function kilikResmi(k) { var c = k.kilikler[k.kilik] || k.kilikler[0]; return c ? R.resim(c.src) : null; }
  function boyutlar(k) {
    var im = kilikResmi(k);
    var w = (im && (im.naturalWidth || im.width)) || 60, h = (im && (im.naturalHeight || im.height)) || 60;
    return { w: w, h: h };
  }
  function aci(k) { return k.donus === 'tum' ? (k.yon - 90) * Math.PI / 180 : 0; }
  R.kutu = function (k) {
    var b = boyutlar(k), s = k.boyut / 100, w = b.w * s / 2, h = b.h * s / 2, a = aci(k);
    var c = Math.abs(Math.cos(a)), sn = Math.abs(Math.sin(a));
    var gw = w * c + h * sn, gh = w * sn + h * c;
    return { sol: k.x - gw, sag: k.x + gw, alt: k.y - gh, ust: k.y + gh };
  };
  R.kuklaCiz = function (ctx, k, ox, oy, carpisma) {
    if (!k.gorunur) return;
    var im = kilikResmi(k);
    if (!im || !im.complete || !(im.naturalWidth || im.width)) return;
    var b = boyutlar(k), s = k.boyut / 100;
    ctx.save();
    ctx.translate(240 + k.x - ox, 180 - k.y - oy);
    if (k.donus === 'tum') ctx.rotate(aci(k));
    else if (k.donus === 'sagsol' && k.yon < 0) ctx.scale(-1, 1);
    ctx.scale(s, s);
    if (!carpisma && k.efekt) {
      var f = '';
      if (k.efekt.renk) f += 'hue-rotate(' + (k.efekt.renk * 1.8) + 'deg) ';
      if (k.efekt.parlaklik) f += 'brightness(' + Math.max(0, 100 + k.efekt.parlaklik) + '%)';
      if (f) ctx.filter = f;
      ctx.globalAlpha = Math.max(0, Math.min(1, 1 - (k.efekt.hayalet || 0) / 100));
    }
    ctx.drawImage(im, -b.w / 2, -b.h / 2, b.w, b.h);
    ctx.restore();
  };
  var tuval2 = document.createElement('canvas'), ctx2 = null;
  function cizim2(w, h) {
    tuval2.width = w; tuval2.height = h;
    if (!ctx2) ctx2 = tuval2.getContext('2d', { willReadFrequently: true });
    ctx2.setTransform(1, 0, 0, 1, 0, 0); ctx2.globalCompositeOperation = 'source-over'; ctx2.clearRect(0, 0, w, h);
    return ctx2;
  }
  function opakVarMi(c, w, h) {
    try {
      var d = c.getImageData(0, 0, w, h).data;
      for (var i = 3; i < d.length; i += 4) if (d[i] > 40) return true;
    } catch (e) { return false; }
    return false;
  }
  R.noktadaMi = function (k, x, y) {
    if (!k.gorunur) return false;
    var b = R.kutu(k);
    if (x < b.sol || x > b.sag || y < b.alt || y > b.ust) return false;
    var c = cizim2(1, 1);
    R.kuklaCiz(c, k, x + 240, 180 - y, true);
    return opakVarMi(c, 1, 1);
  };
  R.cakisiyor = function (a, b) {
    if (!a.gorunur || !b.gorunur || a === b) return false;
    var p = R.kutu(a), q = R.kutu(b);
    var sol = Math.max(p.sol, q.sol, -240), sag = Math.min(p.sag, q.sag, 240), alt = Math.max(p.alt, q.alt, -180), ust = Math.min(p.ust, q.ust, 180);
    if (sag <= sol || ust <= alt) return false;
    var w = Math.max(1, Math.ceil(sag - sol)), h = Math.max(1, Math.ceil(ust - alt));
    var c = cizim2(w, h);
    R.kuklaCiz(c, a, sol + 240, 180 - ust, true);
    c.globalCompositeOperation = 'destination-in';
    R.kuklaCiz(c, b, sol + 240, 180 - ust, true);
    return opakVarMi(c, w, h);
  };
  function ornekleri(ad) { return R.katman.filter(function (x) { return x.ad === ad || (x.klon && x.asil.ad === ad); }); }
  R.degiyor = function (k, ne) {
    if (k === proje.sahne || !k.gorunur) return false;
    if (ne === '_fare') return R.noktadaMi(k, R.fare.x, R.fare.y);
    if (ne === '_kenar') { var b = R.kutu(k); return b.sol < -240 || b.sag > 240 || b.alt < -180 || b.ust > 180; }
    return ornekleri(ne).some(function (o) { return o !== k && R.cakisiyor(k, o); });
  };
  R.uzaklik = function (k, ne) {
    var x, y;
    if (ne === '_fare') { x = R.fare.x; y = R.fare.y; }
    else { var o = kuklaAdla(ne); if (!o || k === proje.sahne) return 10000; x = o.x; y = o.y; }
    return Math.round(Math.sqrt((k.x - x) * (k.x - x) + (k.y - y) * (k.y - y)) * 100) / 100;
  };
  /* Kukla sahneden tamamen kaçmasın: en az 15 piksel içeride kalır. */
  function sinirla(k) {
    if (k === proje.sahne) return;
    var b = boyutlar(k), s = k.boyut / 100, w = b.w * s / 2, h = b.h * s / 2, p = 15;
    k.x = Math.max(-240 - w + Math.min(p, w), Math.min(240 + w - Math.min(p, w), k.x));
    k.y = Math.max(-180 - h + Math.min(p, h), Math.min(180 + h - Math.min(p, h), k.y));
  }
  R.git = function (k, x, y) {
    if (k === proje.sahne) return;
    var x0 = k.x, y0 = k.y;
    k.x = R.say(x); k.y = R.say(y); sinirla(k);
    if (k.kalem && k.kalem.asagi) kalemCizgi(k, x0, y0, k.x, k.y);
  };
  /* ---- kalem katmanı: dekorun üstünde, kuklaların altında; 2 kat çözünürlük */
  var kalemTuval = document.createElement('canvas'), kalemCtx = null;
  kalemTuval.width = 960; kalemTuval.height = 720;
  function kc() { if (!kalemCtx) { kalemCtx = kalemTuval.getContext('2d'); if (kalemCtx) { kalemCtx.setTransform(2, 0, 0, 2, 0, 0); kalemCtx.lineCap = 'round'; kalemCtx.lineJoin = 'round'; } } return kalemCtx; }
  R.kalemVar = false;
  R.kalem = function (k) { if (!k.kalem) k.kalem = { asagi: false, renk: '#4c97ff', kalinlik: 1 }; return k.kalem; };
  function kalemCizgi(k, x0, y0, x1, y1) {
    var c = kc(); if (!c) return;
    c.strokeStyle = k.kalem.renk; c.fillStyle = k.kalem.renk; c.lineWidth = k.kalem.kalinlik;
    if (x0 === x1 && y0 === y1) { c.beginPath(); c.arc(240 + x1, 180 - y1, Math.max(0.5, k.kalem.kalinlik / 2), 0, Math.PI * 2); c.fill(); }
    else { c.beginPath(); c.moveTo(240 + x0, 180 - y0); c.lineTo(240 + x1, 180 - y1); c.stroke(); }
    R.kalemVar = true;
  }
  R.kalemBastir = function (k, asagi) {
    if (k === proje.sahne) return;
    var p = R.kalem(k); p.asagi = !!asagi;
    if (asagi) kalemCizgi(k, k.x, k.y, k.x, k.y);
  };
  R.kalemTemizle = function () { var c = kc(); if (c) c.clearRect(0, 0, 480, 360); R.kalemVar = false; };
  R.damga = function (k) { var c = kc(); if (!c || k === proje.sahne) return; R.kuklaCiz(c, k, 0, 0, false); R.kalemVar = true; };
  R.kalemKalinlik = function (k, n, ekle) { var p = R.kalem(k); p.kalinlik = Math.max(1, Math.min(200, (ekle ? p.kalinlik : 0) + R.say(n))); };
  R.kalemRenkKaydir = function (k, n) {
    var p = R.kalem(k), h = p.renk.replace('#', ''), r = parseInt(h.slice(0, 2), 16) / 255, g = parseInt(h.slice(2, 4), 16) / 255, b = parseInt(h.slice(4, 6), 16) / 255;
    var mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn, hu = 0, sa = 0;
    if (d) { sa = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); hu = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; hu /= 6; }
    else { sa = 1; l = Math.min(0.5, Math.max(0.3, l)); }   // siyah/gri/beyazdan kaydırınca renk görünsün
    hu = ((hu + R.say(n) / 100) % 1 + 1) % 1;
    function f(t) { t = (t + 1) % 1; var q = l < 0.5 ? l * (1 + sa) : l + sa - l * sa, pp = 2 * l - q;
      var v = t < 1 / 6 ? pp + (q - pp) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? pp + (q - pp) * (2 / 3 - t) * 6 : pp; return ('0' + Math.round(v * 255).toString(16)).slice(-2); }
    p.renk = '#' + f(hu + 1 / 3) + f(hu) + f(hu - 1 / 3);
  };
  R.adim = function (k, n) { if (k === proje.sahne) return; var r = (90 - k.yon) * Math.PI / 180; R.git(k, k.x + n * Math.cos(r), k.y + n * Math.sin(r)); };
  R.yonAyarla = function (k, d) {
    if (k === proje.sahne) return;
    d = R.say(d); d = ((d + 180) % 360 + 360) % 360 - 180; if (d === -180) d = 180;
    k.yon = Math.round(d * 1000) / 1000;
  };
  R.fareyeDon = function (k) {
    var dx = R.fare.x - k.x, dy = R.fare.y - k.y;
    if (dx || dy) R.yonAyarla(k, 90 - Math.atan2(dy, dx) * 180 / Math.PI);
  };
  R.sek = function (k) {
    if (k === proje.sahne) return;
    var b = R.kutu(k), yon = k.yon;
    if (b.sol < -240) { k.x += -240 - b.sol; yon = -yon; }
    else if (b.sag > 240) { k.x -= b.sag - 240; yon = -yon; }
    if (b.ust > 180) { k.y -= b.ust - 180; yon = 180 - yon; }
    else if (b.alt < -180) { k.y += -180 - b.alt; yon = 180 - yon; }
    R.yonAyarla(k, yon);
  };
  R.bekle = function* (sn) {
    var bit = simdi() + Math.max(0, sn) * 1000;
    yield;
    while (simdi() < bit) yield;
  };
  R.suzul = function* (k, sn, x, y) {
    var x0 = k.x, y0 = k.y, t0 = simdi(), d = Math.max(0, sn) * 1000;
    if (d <= 0) { R.git(k, x, y); yield; return; }
    while (true) {
      var p = Math.min(1, (simdi() - t0) / d);
      R.git(k, x0 + (x - x0) * p, y0 + (y - y0) * p);
      if (p >= 1) break;
      yield;
    }
  };
  R.soyle = function (k, m, tur) { if (k === proje.sahne) return; var t = R.str(m); k.balon = t === '' ? null : { metin: t.slice(0, 330), tur: tur }; };
  R.soyleSn = function* (k, m, sn, tur) { R.soyle(k, m, tur); var b = k.balon; yield* R.bekle(sn); if (k.balon === b) k.balon = null; };
  R.kilikYap = function (k, ad) {
    if (k === proje.sahne) return;
    for (var i = 0; i < k.kilikler.length; i++) if (k.kilikler[i].ad === ad) { k.kilik = i; return; }
    if (sayisalMi(ad)) { var n = Math.round(Number(ad)) - 1, L = k.kilikler.length; k.kilik = ((n % L) + L) % L; }
  };
  R.kilikSira = function (k, d) { if (k === proje.sahne) return; var L = k.kilikler.length; k.kilik = ((k.kilik + d) % L + L) % L; };
  R.kilikAd = function (k) { var c = k.kilikler && k.kilikler[k.kilik]; return c ? c.ad : ''; };
  R.dekorAd = function () { var d = proje.sahne.dekorlar[proje.sahne.dekor]; return d ? d.ad : ''; };
  R.dekorYap = function (ad) {
    var s = proje.sahne, L = s.dekorlar.length;
    if (ad === '__sonraki') s.dekor = (s.dekor + 1) % L;
    else if (ad === '__onceki') s.dekor = (s.dekor - 1 + L) % L;
    else if (ad === '__rastgele') { if (L > 1) { var y = s.dekor; while (y === s.dekor) y = Math.floor(Math.random() * L); s.dekor = y; } }
    else {
      for (var i = 0; i < L; i++) if (s.dekorlar[i].ad === ad) { s.dekor = i; return; }
      if (sayisalMi(ad)) s.dekor = ((Math.round(Number(ad)) - 1) % L + L) % L;
    }
  };
  R.boyut = function (k, n) { if (k === proje.sahne) return; k.boyut = Math.max(5, Math.min(500, R.say(n))); sinirla(k); };
  R.efekt = function (k, tur, n, ekle) {
    k.efekt = k.efekt || { renk: 0, hayalet: 0, parlaklik: 0 };
    var v = ekle ? (k.efekt[tur] || 0) + n : n;
    if (tur === 'hayalet') v = Math.max(0, Math.min(100, v));
    if (tur === 'parlaklik') v = Math.max(-100, Math.min(100, v));
    k.efekt[tur] = v;
  };
  R.efektTemizle = function (k) { k.efekt = { renk: 0, hayalet: 0, parlaklik: 0 }; };
  R.katmanGit = function (k, yon, n) {
    var i = R.katman.indexOf(k); if (i < 0) return;
    R.katman.splice(i, 1);
    var j = yon === 'en' ? R.katman.length : (yon === 'one' ? i + Math.round(n) : i - Math.round(n));
    R.katman.splice(Math.max(0, Math.min(R.katman.length, j)), 0, k);
  };

  /* ---- ses (Web Audio; dosya gerekmez) */
  function sesBaglam() {
    if (!R.ac) {
      try {
        R.ac = new (window.AudioContext || window.webkitAudioContext)();
        R.ana = R.ac.createGain(); R.ana.gain.value = R.duzey; R.ana.connect(R.ac.destination);
      } catch (e) { R.ac = null; }
    }
    if (R.ac && R.ac.state === 'suspended') R.ac.resume();
    return R.ac;
  }
  R.sesDuzey = function (n) { R.duzey = Math.max(0, Math.min(100, R.say(n))) / 100; if (R.ana) R.ana.gain.value = R.duzey; };
  function osc(tip, frek, bas, sure, guc, bitisFrek) {
    var ac = R.ac, o = ac.createOscillator(), g = ac.createGain();
    o.type = tip; o.frequency.setValueAtTime(frek, bas);
    if (bitisFrek) o.frequency.exponentialRampToValueAtTime(bitisFrek, bas + sure);
    g.gain.setValueAtTime(0.0001, bas); g.gain.exponentialRampToValueAtTime(guc, bas + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, bas + sure);
    o.connect(g); g.connect(R.ana); o.start(bas); o.stop(bas + sure + 0.05);
    R.sesler.push(o); o.onended = function () { var i = R.sesler.indexOf(o); if (i >= 0) R.sesler.splice(i, 1); };
  }
  function gurultu(bas, sure, guc, filtre, frek) {
    var ac = R.ac, n = Math.floor(ac.sampleRate * sure), buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    var s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = buf; f.type = filtre; f.frequency.value = frek; g.gain.value = guc;
    s.connect(f); f.connect(g); g.connect(R.ana); s.start(bas);
    R.sesler.push(s); s.onended = function () { var i = R.sesler.indexOf(s); if (i >= 0) R.sesler.splice(i, 1); };
  }
  /* Kendi sesi (kayıt / yükleme): data: adresi bir kez çözülür, saklanır */
  R.tampon = {};
  function sesTamponu(src) {
    var ac = sesBaglam(); if (!ac) return Promise.reject(new Error('ses yok'));
    if (R.tampon[src]) return R.tampon[src];
    var b64 = src.slice(src.indexOf(',') + 1), ikili = atob(b64), dizi = new Uint8Array(ikili.length);
    for (var i = 0; i < ikili.length; i++) dizi[i] = ikili.charCodeAt(i);
    R.tampon[src] = new Promise(function (ok, red) { ac.decodeAudioData(dizi.buffer, ok, red); });
    return R.tampon[src];
  }
  R.sesCal = function (src, bitince) {
    return sesTamponu(src).then(function (buf) {
      var ac = R.ac, kay = ac.createBufferSource(); kay.buffer = buf; kay.connect(R.ana);
      kay.onended = function () { R.sesler = R.sesler.filter(function (x) { return x !== kay; }); if (bitince) bitince(); };
      R.sesler.push(kay); kay.start(); return buf.duration;
    });
  };
  function kendiSesi(k, ad) {
    var l = (k && ((k.klon && k.asil) ? k.asil.sesler : k.sesler)) || [];
    for (var i = 0; i < l.length; i++) if (l[i].ad === ad) return l[i];
    return null;
  }
  R.sesBitir = function* (k, ad) {
    var o = kendiSesi(k, ad);
    if (!o) { R.ses(ad, k); yield* R.bekle(ad === 'zil' ? 0.9 : 0.35); return; }
    var bitti = false, t0 = simdi();
    R.sesCal(o.src, function () { bitti = true; }).catch(function () { bitti = true; });
    yield;
    while (!bitti && simdi() - t0 < 60000) yield;
  };
  R.ses = function (tur, k) {
    var o = kendiSesi(k, tur);
    if (o) { R.sesCal(o.src).catch(function () { R.hataGoster('“' + tur + '” sesi çalınamadı.'); }); return; }
    var ac = sesBaglam(); if (!ac) return; var t = ac.currentTime;
    if (tur === 'bip') osc('sine', 880, t, 0.18, 0.4);
    else if (tur === 'zil') { osc('sine', 1318, t, 0.9, 0.3); osc('sine', 1760, t, 0.7, 0.18); }
    else if (tur === 'davul') { osc('sine', 150, t, 0.35, 0.8, 45); gurultu(t, 0.12, 0.4, 'lowpass', 900); }
    else if (tur === 'alkis') { gurultu(t, 0.08, 0.7, 'highpass', 1500); gurultu(t + 0.09, 0.1, 0.5, 'highpass', 1400); }
    else if (tur === 'lazer') osc('sawtooth', 1400, t, 0.3, 0.25, 180);
    else if (tur === 'zipla') osc('square', 220, t, 0.25, 0.2, 880);
  };
  R.nota = function* (midi, sn) {
    var ac = sesBaglam(), sure = Math.max(0.05, Math.min(10, sn));
    if (ac) {
      var tip = { piyano: 'triangle', org: 'square', flut: 'sine', synth: 'sawtooth' }[R.calgi] || 'triangle';
      osc(tip, 440 * Math.pow(2, (midi - 69) / 12), ac.currentTime, sure, tip === 'square' || tip === 'sawtooth' ? 0.18 : 0.45);
    }
    yield* R.bekle(sn);
  };
  R.sustur = function () { R.sesler.slice().forEach(function (s) { try { s.stop(); } catch (e) {} }); R.sesler = []; };

  /* ---- algılama, değişkenler */
  R.tusBasili = function (t) { return t === 'herhangi' ? Object.keys(R.tuslar).some(function (x) { return R.tuslar[x]; }) : !!R.tuslar[t]; };
  R.zamanlayici = function () { return Math.round((simdi() - R.zamanBas) / 10) / 100; };
  R.zamanSifirla = function () { R.zamanBas = simdi(); };
  function degBul(id) { for (var i = 0; i < proje.degiskenler.length; i++) if (proje.degiskenler[i].id === id) return proje.degiskenler[i]; return null; }
  R.degAl = function (id) { var v = degBul(id); return v ? v.deger : 0; };
  R.degYap = function (id, d) { var v = degBul(id); if (v) v.deger = (typeof d === 'number' || typeof d === 'string') ? d : R.str(d); };
  R.degGoster = function (id, g) { var v = degBul(id); if (v) v.goster = g; };
  R.sor = function* (k, soru) {
    while (R.soru) yield;
    var gorunurKukla = k !== proje.sahne && k.gorunur;
    if (gorunurKukla) R.soyle(k, soru, 'soyle');
    R.soru = { k: k, metin: gorunurKukla ? '' : R.str(soru), bitti: false };
    soruGoster();
    while (!R.soru.bitti) yield;
    if (gorunurKukla) k.balon = null;
    R.soru = null;
  };

  /* ---- olaylar, iplikler, kopyalar */
  function hedefId(k) { return k.klon ? k.asil.id : k.id; }
  function ornekler() { return [proje.sahne].concat(R.katman); }
  R.derle = function () {
    sayac = 0; R.betikler = {};
    [proje.sahne].concat(proje.kuklalar).forEach(function (h) { R.betikler[h.id] = hedefBetikleri(h); });
  };
  R.baslat = function (k, betik) {
    for (var i = 0; i < R.iplikler.length; i++) {
      var t = R.iplikler[i];
      if (t.k === k && t.anahtar === betik.anahtar && !t.bitti) { t.gen = betik.fn(R, k); return t; }
    }
    var y = { k: k, anahtar: betik.anahtar, gen: betik.fn(R, k), bitti: false };
    R.iplikler.push(y);
    return y;
  };
  R.olay = function (ad, sadece) {
    var l = [];
    ornekler().forEach(function (k) {
      if (sadece && k !== sadece) return;
      (R.betikler[hedefId(k)] || []).forEach(function (b) { if (b.olay === ad) l.push(R.baslat(k, b)); });
    });
    return l;
  };
  R.yayinla = function (m) { return R.olay('mesaj:' + kucuk(m)); };
  R.yayinlaBekle = function* (m) {
    var l = R.yayinla(m);
    yield;
    while (l.some(function (t) { return !t.bitti; })) yield;
  };
  R.klonOlustur = function (k, hedef) {
    var a = hedef === '_kendim' ? k : kuklaAdla(hedef);
    if (!a || a === proje.sahne) return;
    if (R.katman.filter(function (x) { return x.klon; }).length >= 300) return;
    var asil = a.klon ? a.asil : a;
    var c = { klon: true, asil: asil, id: uid(), ad: asil.ad, kilikler: asil.kilikler, kilik: a.kilik, x: a.x, y: a.y, yon: a.yon,
      boyut: a.boyut, gorunur: a.gorunur, donus: a.donus, efekt: kopya(a.efekt || { renk: 0, hayalet: 0, parlaklik: 0 }), balon: null, kalem: a.kalem ? kopya(a.kalem) : null, sesler: asil.sesler };
    var i = R.katman.indexOf(a);
    R.katman.splice(i < 0 ? R.katman.length : i, 0, c);
    R.olay('klon', c);
  };
  R.klonSil = function (k) {
    var i = R.katman.indexOf(k); if (i >= 0) R.katman.splice(i, 1);
    R.iplikler.forEach(function (t) { if (t.k === k) t.bitti = true; });
  };
  R.digerleriniDurdur = function (k) { R.iplikler.forEach(function (t) { if (t.k === k && t !== R.aktif) t.bitti = true; }); };
  R.durdur = function () {
    R.iplikler.forEach(function (t) { t.bitti = true; });
    R.iplikler = [];
    R.katman = R.katman.filter(function (x) { return !x.klon; });
    R.katman.concat([proje.sahne]).forEach(function (k) { k.balon = null; k.efekt = { renk: 0, hayalet: 0, parlaklik: 0 }; });
    R.sustur();
    if (R.soru) { R.soru = null; soruGoster(); }
  };
  R.bayrak = function () {
    degiskenSenk(); E.kaydet(); R.durdur(); R.derle(); sesBaglam();
    R.zamanBas = simdi();
    R.olay('bayrak');
  };
  R.hataGoster = function (m) { R.hata = m; R.hataZaman = simdi(); };
  R.adimAt = function () {
    var l = R.iplikler.slice();
    for (var i = 0; i < l.length; i++) {
      var t = l[i];
      if (t.bitti) continue;
      R.aktif = t;
      try { if (t.gen.next().done) t.bitti = true; }
      catch (e) { t.bitti = true; R.hataGoster('Betik hatası: ' + (e && e.message || e)); if (window.console) console.error(e); }
    }
    R.aktif = null;
    R.iplikler = R.iplikler.filter(function (t) { return !t.bitti; });
  };

  /* ---- sahne çizimi */
  var tuval, ctx;
  function satirlar(c, metin, gen) {
    var kelime = metin.split(/\s+/), l = [], s = '';
    kelime.forEach(function (w) {
      while (c.measureText(w).width > gen) { var j = w.length - 1; while (j > 1 && c.measureText(w.slice(0, j)).width > gen) j--; if (s) { l.push(s); s = ''; } l.push(w.slice(0, j)); w = w.slice(j); }
      var d = s ? s + ' ' + w : w;
      if (c.measureText(d).width > gen && s) { l.push(s); s = w; } else s = d;
    });
    if (s) l.push(s);
    return l;
  }
  function yuvarlakKutu(c, x, y, w, h, r) {
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  function balonCiz(c, k) {
    if (!k.balon || !k.gorunur) return;
    c.font = '600 13px "Segoe UI", Arial, sans-serif';
    var l = satirlar(c, k.balon.metin, 150), w = 16 + Math.max(30, Math.max.apply(null, l.map(function (s) { return c.measureText(s).width; }))), h = 12 + l.length * 17;
    var b = R.kutu(k), x = 240 + b.sag - 4, y = 180 - b.ust - h - 10, sola = false;
    if (x + w > 476) { x = 240 + b.sol - w + 4; sola = true; }
    x = Math.max(4, Math.min(476 - w, x)); y = Math.max(4, Math.min(356 - h - 10, y));
    c.save(); c.fillStyle = '#fff'; c.strokeStyle = '#94a3b8'; c.lineWidth = 2;
    yuvarlakKutu(c, x, y, w, h, 10); c.fill(); c.stroke();
    if (k.balon.tur === 'dusun') {
      var ax = sola ? x + w - 12 : x + 12;
      [[0, 8, 5], [sola ? 6 : -6, 16, 3]].forEach(function (p) { c.beginPath(); c.arc(ax + p[0], y + h + p[1], p[2], 0, 7); c.fill(); c.stroke(); });
    } else {
      var kx = sola ? x + w - 18 : x + 18;
      c.beginPath(); c.moveTo(kx - 7, y + h - 1); c.lineTo(sola ? kx + 6 : kx - 6, y + h + 10); c.lineTo(kx + 7, y + h - 1); c.fill();
      c.beginPath(); c.moveTo(kx - 7, y + h); c.lineTo(sola ? kx + 6 : kx - 6, y + h + 10); c.lineTo(kx + 7, y + h); c.stroke();
    }
    c.fillStyle = '#0f1b2d'; c.textBaseline = 'top';
    l.forEach(function (s, i) { c.fillText(s, x + 8, y + 7 + i * 17); });
    c.restore();
  }
  function gostergeCiz(c) {
    var y = 6;
    c.font = '600 12px "Segoe UI", Arial, sans-serif'; c.textBaseline = 'middle';
    proje.degiskenler.forEach(function (v) {
      if (!v.goster) return;
      var deger = R.str(v.deger).slice(0, 40), aw = c.measureText(v.ad).width, dw = Math.max(26, c.measureText(deger).width + 12);
      c.save(); c.fillStyle = 'rgba(241,245,249,.95)'; c.strokeStyle = '#94a3b8'; c.lineWidth = 1;
      yuvarlakKutu(c, 6, y, aw + dw + 22, 24, 5); c.fill(); c.stroke();
      c.fillStyle = '#334155'; c.fillText(v.ad, 13, y + 12);
      c.fillStyle = RENK.degisken; yuvarlakKutu(c, 13 + aw + 6, y + 3, dw, 18, 4); c.fill();
      c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText(deger, 13 + aw + 6 + dw / 2, y + 12.5);
      c.restore(); y += 29;
    });
  }
  R.ciz = function () {
    if (!ctx) return;
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    ctx.clearRect(0, 0, 480, 360);
    var s = proje.sahne, d = s.dekorlar[s.dekor], im = d && R.resim(d.src);
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, 480, 360);
    if (im && im.complete && im.naturalWidth) {
      ctx.save();
      if (s.efekt && (s.efekt.renk || s.efekt.parlaklik)) ctx.filter = 'hue-rotate(' + ((s.efekt.renk || 0) * 1.8) + 'deg) brightness(' + (100 + (s.efekt.parlaklik || 0)) + '%)';
      if (s.efekt && s.efekt.hayalet) ctx.globalAlpha = 1 - s.efekt.hayalet / 100;
      ctx.drawImage(im, 0, 0, 480, 360); ctx.restore();
    }
    if (R.kalemVar) ctx.drawImage(kalemTuval, 0, 0, 480, 360);
    R.katman.forEach(function (k) { R.kuklaCiz(ctx, k, 0, 0, false); });
    R.katman.forEach(function (k) { balonCiz(ctx, k); });
    gostergeCiz(ctx);
    if (R.hata && simdi() - R.hataZaman < 6000) {
      ctx.font = '600 12px "Segoe UI", Arial, sans-serif'; ctx.fillStyle = 'rgba(185,28,28,.92)';
      var w = Math.min(468, ctx.measureText(R.hata).width + 16);
      ctx.fillRect(6, 330, w, 24); ctx.fillStyle = '#fff'; ctx.textBaseline = 'middle'; ctx.fillText(R.hata, 14, 342, w - 16);
    }
  };

  var son = simdi(), birikim = 0, ADIM = 1000 / 30;
  function dongu() {
    var t = simdi(); birikim += Math.min(250, t - son); son = t;
    var n = 0;
    while (birikim >= ADIM && n < 4) { R.adimAt(); birikim -= ADIM; n++; }
    if (n >= 4) birikim = 0;
    R.ciz();
    calisiyorGoster();
    window.requestAnimationFrame(dongu);
  }

  /* ================================================================ DÜZENLEYİCİ */
  function wsDurumu() {
    var top = E.ws.getTopBlocks(true);
    return { blocks: { languageVersion: 0, blocks: top.map(function (bl) {
      return Blockly.serialization.blocks.save(bl, { addCoordinates: true, doFullSerialization: true }); }) } };
  }
  E.kaydet = function () {
    if (!E.ws || !E.secili) return;
    var h = hedefBul(E.secili);
    if (h) h.bloklar = wsDurumu();
  };
  function degiskenSenk() {
    if (!E.ws) return;
    var vs = E.ws.getVariableMap().getAllVariables();
    vs.forEach(function (v) {
      var x = degBul(v.getId());
      if (x) x.ad = v.getName();
      else proje.degiskenler.push({ id: v.getId(), ad: v.getName(), deger: 0, goster: true });
    });
  }
  function wsYukle(h) {
    E.yukleniyor = true;
    Blockly.Events.disable();
    try {
      E.ws.clear();
      proje.degiskenler.forEach(function (v) { E.ws.getVariableMap().createVariable(v.ad, '', v.id); });
      var st = h.bloklar && h.bloklar.blocks ? h.bloklar.blocks : { languageVersion: 0, blocks: [] };
      Blockly.serialization.blocks && st.blocks.forEach(function (b) {
        try { Blockly.serialization.blocks.append(b, E.ws, { recordUndo: false }); }
        catch (e) { if (window.console) console.warn('Blok yüklenemedi', e); }
      });
    } finally {
      Blockly.Events.enable();
      E.yukleniyor = false;
    }
    degiskenSenk();
    E.ws.clearUndo();
    E.ws.scrollCenter && setTimeout(function () { if (!E.ws.getTopBlocks(false).length) E.ws.scrollCenter(); }, 0);
  }
  var oncekiTur = null;
  E.sec = function (id) {
    if (E.secili && E.secili !== id) E.kaydet();
    E.secili = id;
    var sahneMi = id === SAHNE_HEDEF;
    wsYukle(hedefBul(id));
    aracYenile(sahneMi, oncekiTur === sahneMi ? katSec : null); oncekiTur = sahneMi;
    arayuz();
  };
  E.yukleProje = function (p) {
    R.durdur(); R.kalemTemizle();
    proje = p;
    R.katman = proje.kuklalar.slice();
    R.katman.forEach(function (k) { k.balon = null; k.efekt = { renk: 0, hayalet: 0, parlaklik: 0 }; });
    proje.sahne.efekt = { renk: 0, hayalet: 0, parlaklik: 0 };
    E.secili = null;
    var ad = $('ba-ad'); if (ad) ad.value = proje.ad;
    E.sec(proje.kuklalar.length ? proje.kuklalar[0].id : SAHNE_HEDEF);
    R.derle();
    E.degisti();
  };

  /* Değişince tarayıcıya kendiliğinden saklanır (sayfa yenilense de iş kaybolmaz). */
  var ANAHTAR = 'da_blok_' + ((location.search.match(/[?&]k=([A-Za-z0-9_-]{1,60})/) || [])[1] || 'genel');
  var saklaZaman = null;
  E.degisti = function () {
    clearTimeout(saklaZaman);
    saklaZaman = setTimeout(E.sakla, 800);
  };
  E.sakla = function () {
    if (OYNAT) return;   // oynatıcı (proje sayfası) tarayıcıya yazmaz
    E.kaydet();
    try { localStorage.setItem(ANAHTAR, JSON.stringify(temizProje())); durum(''); }
    catch (e) { durum('Proje bu tarayıcıya sığmadı; Bilgisayara Kaydet ile dosya olarak sakla.'); }
  };
  /* Çalışma anı alanlarını (kopya, balon, etki) dışarıda bırakan proje kopyası. */
  function temizProje() {
    return {
      surum: 1, ad: proje.ad,
      sahne: { id: SAHNE_HEDEF, ad: 'Sahne', dekorlar: proje.sahne.dekorlar, dekor: proje.sahne.dekor, bloklar: proje.sahne.bloklar, sesler: proje.sahne.sesler || [] },
      kuklalar: proje.kuklalar.map(function (k) {
        return { id: k.id, ad: k.ad, kilikler: k.kilikler, kilik: k.kilik, x: R.yuvarlak(k.x), y: R.yuvarlak(k.y), yon: k.yon,
          boyut: k.boyut, gorunur: k.gorunur, donus: k.donus, bloklar: k.bloklar, sesler: k.sesler || [] };
      }),
      degiskenler: proje.degiskenler.map(function (v) { return { id: v.id, ad: v.ad, deger: v.deger, goster: v.goster }; }),
      mesajlar: proje.mesajlar.slice()
    };
  }
  function ozet() {
    var blok = 0;
    [proje.sahne].concat(proje.kuklalar).forEach(function (h) { blok += bloklariSay(h.bloklar); });
    return { kukla: proje.kuklalar.length, dekor: proje.sahne.dekorlar.length, blok: blok, degisken: proje.degiskenler.length,
      adlar: proje.kuklalar.map(function (k) { return k.ad; }).slice(0, 30),
      degisken_adlari: proje.degiskenler.map(function (v) { return v.ad; }).slice(0, 30), uygulama: 'blok' };
  }

  /* Bir yığına tıklanınca o yığın çalışır; yeniden tıklanırsa durur. */
  function blokTiklandi(id) {
    var bl = E.ws.getBlockById(id); if (!bl) return;
    var kok = bl.getRootBlock(), h = hedefBul(E.secili); if (!h) return;
    var anahtar = 'tik:' + kok.id;
    var var_ = R.iplikler.filter(function (t) { return t.anahtar === anahtar && t.k === h && !t.bitti; });
    if (var_.length) { var_.forEach(function (t) { t.bitti = true; }); return; }
    if (kok.outputConnection) {
      try {
        var st = Blockly.serialization.blocks.save(kok);
        var deger = uretec('k.balon={metin:R.str(' + ifade(st) + '),tur:"soyle"};var _b=k.balon;yield* R.bekle(2);if(k.balon===_b)k.balon=null;');
        if (h !== proje.sahne) R.baslat(h, { fn: deger, anahtar: anahtar });
      } catch (e) { R.hataGoster(e.message); }
      return;
    }
    degiskenSenk(); E.kaydet(); R.derle(); sesBaglam();
    try { R.baslat(h, betikYap(Blockly.serialization.blocks.save(kok), anahtar)); }
    catch (e) { R.hataGoster('Betik hatası: ' + e.message); }
  }

  /* ---- arayüz */
  function durum(m) { var d = $('ba-durum'); if (d) d.textContent = m || ''; }
  function calisiyorGoster() {
    var b = $('ba-basla'); if (b) b.classList.toggle('on', R.iplikler.length > 0);
  }
  function kilikOnizleme(src) { return '<img src="' + hx(src) + '" alt="" draggable="false">'; }
  function arayuz() {
    var h = hedefBul(E.secili), sahneMi = E.secili === SAHNE_HEDEF;
    var kl = $('ba-kuklalar'), ss = $('ba-sahne-sec');
    var sahneKart = '<button type="button" class="ba-kart ba-sahne-kart' + (sahneMi ? ' on' : '') + '" data-hedef="' + SAHNE_HEDEF + '">' +
      kilikOnizleme(proje.sahne.dekorlar[proje.sahne.dekor].src) + '<span>Sahne</span><small>' + proje.sahne.dekorlar.length + ' dekor</small></button>';
    if (ss) ss.innerHTML = '<b class="ba-kb">Sahne</b>' + sahneKart;
    var skAd = $('ba-sekme-kilik-ad'); if (skAd) skAd.textContent = sahneMi ? 'Dekorlar' : 'Kılıklar';
    kl.innerHTML = (ss ? '' : sahneKart) +
      proje.kuklalar.map(function (k) {
        return '<div class="ba-kart' + (k.id === E.secili ? ' on' : '') + '" data-hedef="' + hx(k.id) + '" role="button" tabindex="0">' +
          kilikOnizleme((k.kilikler[k.kilik] || k.kilikler[0]).src) + '<span>' + hx(k.ad) + '</span>' +
          '<button type="button" class="ba-sil" data-kukla-sil="' + hx(k.id) + '" title="Kuklayı sil" aria-label="' + hx(k.ad) + ' kuklasını sil">×</button></div>';
      }).join('') +
      '<button type="button" class="ba-kart ba-ekle" data-a="kukla-ekle"><b>+</b><span>Kukla ekle</span></button>';
    var bi = $('ba-bilgi');
    if (sahneMi) {
      bi.innerHTML = '<b class="ba-bilgi-baslik">Sahne seçili</b><span class="ba-not">Sahnenin de kendi betikleri olabilir (dekor değiştirme, mesaj, ses). Kuklaya dönmek için aşağıdan bir kukla seç.</span>';
    } else {
      bi.innerHTML = '<label class="ba-genis">Kukla <input id="ba-k-ad" type="text" maxlength="40" value="' + hx(h.ad) + '"></label>' +
        '<label><span class="ba-ok">↔</span> x <input id="ba-k-x" type="number" step="1"></label><label><span class="ba-ok">↕</span> y <input id="ba-k-y" type="number" step="1"></label>' +
        '<label class="ba-onay"><input id="ba-k-gor" type="checkbox"> Göster</label>' +
        '<label>Boyut <input id="ba-k-boyut" type="number" step="10" min="5" max="500"></label><label>Yön <input id="ba-k-yon" type="number" step="15"></label>' +
        '<button type="button" class="ba-dug kucuk" data-a="kukla-cogalt">Çoğalt</button>';
      bilgiTazele(true);
    }
    var ks = $('ba-kilikler');
    if (!$('ba-kl-liste')) ks.innerHTML = '<div class="ba-kl-liste" id="ba-kl-liste"></div><div class="ba-kl-duzen" id="ba-kl-duzen"></div>';
    var liste = sahneMi ? proje.sahne.dekorlar : h.kilikler, secIdx = sahneMi ? proje.sahne.dekor : h.kilik;
    $('ba-kl-liste').innerHTML = liste.map(function (c, i) {
      return '<div class="ba-kilik' + (i === secIdx ? ' on' : '') + '" data-kilik="' + i + '" role="button" tabindex="0" title="' + hx(c.ad) + '">' +
        '<em>' + (i + 1) + '</em>' + kilikOnizleme(c.src) + '<span>' + hx(c.ad) + '</span>' +
        (liste.length > 1 ? '<button type="button" class="ba-sil" data-kilik-sil="' + i + '" aria-label="Sil">×</button>' : '') + '</div>';
    }).join('') +
      '<div class="ba-kl-ekle">' +
      '<button type="button" class="ba-yuvarlak" data-a="kilik-ciz" title="' + (sahneMi ? 'Yeni dekor çiz' : 'Yeni kılık çiz') + '" aria-label="Çiz">🖌</button>' +
      '<button type="button" class="ba-yuvarlak" data-a="kilik-ekle" title="Kütüphaneden seç" aria-label="Kütüphane">🔍</button>' +
      '<button type="button" class="ba-yuvarlak" data-a="kilik-yukle" title="Bilgisayardan resim yükle" aria-label="Resim yükle">⤒</button></div>';
    boyaGuncelle(); sesCiz();
  }
  /* Çizim düzenleyicisi (js/blok-boya.js): seçili kılığı ya da dekoru açar; çizildikçe kılığa yazar. */
  var boya = null, boyaSon = null;
  function boyaGuncelle() {
    if (SEKME !== 'kilik' || !window.BlokBoya) return;
    var h = hedefBul(E.secili); if (!h) return;
    var sahneMi = h === proje.sahne, liste = sahneMi ? h.dekorlar : h.kilikler, idx = sahneMi ? h.dekor : h.kilik, c = liste[idx];
    if (!c) return;
    var anahtar = E.secili + ':' + idx;
    if (boya && boya.anahtar === anahtar && boya.dekor === sahneMi && c.src === boyaSon) return;
    boyaSon = c.src;
    if (boya && boya.dekor === sahneMi) { boya.anahtar = anahtar; boya.hedef = E.secili; boya.idx = idx; boya.api.yukle(c.src); return; }
    if (boya) boya.api.kapat();
    boya = { anahtar: anahtar, dekor: sahneMi, hedef: E.secili, idx: idx };
    boya.api = window.BlokBoya.ac({ kok: $('ba-kl-duzen'), src: c.src, dekor: sahneMi, degisti: function (png) {
      var hh = hedefBul(boya.hedef); if (!hh) return;
      var l = hh === proje.sahne ? hh.dekorlar : hh.kilikler; if (!l[boya.idx]) return;
      l[boya.idx].src = png; boyaSon = png;
      arayuz(); E.degisti();
    } });
  }
  /* ---- Sesler sekmesi: kuklanın kendi sesleri (mikrofonla kayıt ya da dosya), hazır sesler */
  var sesSec = 0, kayit = null;
  function sesCiz() {
    var kap = $('ba-sesler'); if (!kap || SEKME !== 'ses') return;
    var h = hedefBul(E.secili); if (!h) return;
    var l = h.sesler || (h.sesler = []);
    sesSec = Math.max(0, Math.min(sesSec, l.length - 1));
    var x = l[sesSec];
    kap.innerHTML = '<div class="ba-kl-liste">' + l.map(function (o, i) {
      return '<div class="ba-kilik ba-ses' + (i === sesSec ? ' on' : '') + '" data-ses="' + i + '" role="button" tabindex="0" title="' + hx(o.ad) + '">' +
        '<em>' + (i + 1) + '</em><b class="ba-ses-ikon" aria-hidden="true">🔊</b><span>' + hx(o.ad) + '</span>' +
        '<button type="button" class="ba-sil" data-ses-sil="' + i + '" aria-label="Sil">×</button></div>';
    }).join('') +
      '<div class="ba-kl-ekle">' +
      '<button type="button" class="ba-yuvarlak" data-a="ses-kaydet" title="Mikrofonla ses kaydet (en çok 10 saniye)" aria-label="Ses kaydet">🎤</button>' +
      '<button type="button" class="ba-yuvarlak" data-a="ses-yukle" title="Bilgisayardan ses dosyası yükle" aria-label="Ses yükle">⤒</button></div></div>' +
      '<div class="ba-ses-duzen">' +
      (kayit ? '<div class="ba-kayit" role="status"><i></i> Kaydediliyor… <b id="ba-kayit-sn">0</b> / 10 sn <button type="button" class="bb-d" data-a="ses-dur">⏹ Durdur</button></div>' : '') +
      (x ? '<div class="ba-ses-bas"><label>Ses <input id="ba-ses-ad" type="text" maxlength="40" value="' + hx(x.ad) + '"></label>' +
        '<button type="button" class="ba-cal" data-a="ses-cal" aria-label="Çal">▶</button></div>' +
        '<canvas id="ba-ses-dalga" class="ba-ses-dalga" width="600" height="160"></canvas>'
        : '<p class="ba-not">' + hx(h.ad) + ' için henüz kendi sesin yok. 🎤 ile kendi sesini kaydet ya da ⤒ ile bilgisayardan bir ses dosyası (mp3, wav, en çok 1,5 MB) yükle.</p>') +
      '<h4 class="ba-hazir-bas">Hazır sesler <small>her kuklada var, “sesini başlat” bloğunda seçilir</small></h4><div class="ba-hazir-ses">' +
      HAZIR_SESLER.map(function (o) { return '<button type="button" class="bb-d" data-a="hazir-cal" data-hses="' + o[1] + '">▶ ' + hx(o[0]) + '</button>'; }).join('') + '</div></div>';
    if (x) dalgaCiz(x.src);
  }
  function dalgaCiz(src) {
    var c = $('ba-ses-dalga'), g = c && c.getContext && c.getContext('2d'); if (!g) return;
    g.fillStyle = '#f9f9f9'; g.fillRect(0, 0, 600, 160);
    sesTamponu(src).then(function (buf) {
      var d = buf.getChannelData(0), adim = Math.max(1, Math.floor(d.length / 600));
      g.fillStyle = '#cf63cf';
      for (var i = 0; i < 600; i++) {
        var mx = 0; for (var j = i * adim; j < (i + 1) * adim && j < d.length; j++) mx = Math.max(mx, Math.abs(d[j]));
        var y = Math.max(1, mx * 74); g.fillRect(i, 80 - y, 1, y * 2);
      }
    }).catch(function () { g.fillStyle = '#8c91a3'; g.font = '14px Arial'; g.fillText('Ses çözülemedi; bu tarayıcı bu biçimi çalamıyor olabilir.', 12, 84); });
  }
  function sesEkle(blob, ad) {
    if (!blob || blob.size > 1500000) { alert('Ses en çok 1,5 MB olabilir. Daha kısa bir ses seç.'); return; }
    var fr = new FileReader();
    fr.onload = function () {
      var src = String(fr.result || '');
      if (!/^data:audio\//i.test(src)) src = src.replace(/^data:[^;,]*/, 'data:audio/webm');
      if (sesleriDuzelt([{ ad: 'x', src: src }]).length !== 1) { alert('Bu ses biçimi kullanılamıyor. mp3, wav ya da ogg dosyası seç.'); return; }
      var h = hedefBul(E.secili); if (!h) return;
      var l = h.sesler || (h.sesler = []);
      if (l.length >= 20) { alert('Bir kuklada en çok 20 ses olabilir.'); return; }
      l.push({ ad: benzersizAd(String(ad || 'ses').slice(0, 40) || 'ses', l.map(function (o) { return o.ad; })), src: src });
      sesSec = l.length - 1; sesCiz(); E.degisti();
    };
    fr.readAsDataURL(blob);
  }
  function sesKaydet() {
    if (kayit) return;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) { alert('Bu tarayıcı ses kaydetmeyi desteklemiyor. ⤒ ile ses dosyası yükleyebilirsin.'); return; }
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (st) {
      var parca = [], mr = new MediaRecorder(st);
      kayit = { mr: mr, t0: simdi() };
      mr.ondataavailable = function (e) { if (e.data && e.data.size) parca.push(e.data); };
      mr.onstop = function () {
        st.getTracks().forEach(function (t) { t.stop(); });
        clearInterval(kayit && kayit.zaman); kayit = null;
        sesEkle(new Blob(parca, { type: (mr.mimeType || 'audio/webm').split(';')[0] }), 'kayıt');
        sesCiz();
      };
      mr.start();
      kayit.zaman = setInterval(function () {
        var sn = Math.floor((simdi() - kayit.t0) / 1000), e = $('ba-kayit-sn'); if (e) e.textContent = sn;
        if (sn >= 10) mr.stop();
      }, 250);
      sesCiz();
    }, function () { alert('Mikrofona izin verilmedi. Tarayıcının adres çubuğundaki mikrofon simgesinden izin verebilirsin.'); });
  }
  function sesAdDegisti(h, eski, yeni) {
    (function gez(o) {
      if (!o || typeof o !== 'object') return;
      if (o.fields && o.fields.SES === eski) o.fields.SES = yeni;
      Object.keys(o).forEach(function (k) { gez(o[k]); });
    })(h.bloklar);
  }
  var BOS_KILIK = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="2" height="2"/>');
  var BOS_DEKOR = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="480" height="360"><rect width="480" height="360" fill="#fff"/></svg>');
  /* Kod / Kılıklar sekmesi: kılıklar sol alanı doldurur, kod gizlenir */
  var SEKME = 'kod';
  function sekmeSec(s) {
    SEKME = s === 'kilik' || s === 'ses' ? s : 'kod';
    Array.prototype.forEach.call(document.querySelectorAll('.ba-sekmeler [data-s]'), function (b) {
      b.classList.toggle('on', b.dataset.s === SEKME); b.setAttribute('aria-selected', b.dataset.s === SEKME ? 'true' : 'false');
    });
    var ka = $('ba-kilikler'); if (ka) ka.hidden = SEKME !== 'kilik';
    var sa = $('ba-sesler'); if (sa) sa.hidden = SEKME !== 'ses';
    $('ba').classList.toggle('kilik-sekme', SEKME !== 'kod');
    if (SEKME === 'kod') setTimeout(function () { Blockly.svgResize(E.ws); }, 30);
    else if (SEKME === 'kilik') boyaGuncelle();
    else sesCiz();
  }
  function bilgiTazele(zorla) {
    var h = hedefBul(E.secili); if (!h || h === proje.sahne) return;
    [['ba-k-x', Math.round(h.x)], ['ba-k-y', Math.round(h.y)], ['ba-k-yon', Math.round(h.yon)], ['ba-k-boyut', Math.round(h.boyut)]].forEach(function (p) {
      var el = $(p[0]); if (el && (zorla || document.activeElement !== el) && String(el.value) !== String(p[1])) el.value = p[1];
    });
    var g = $('ba-k-gor'); if (g && g.checked !== h.gorunur) g.checked = h.gorunur;
  }
  setInterval(function () { if (proje) bilgiTazele(false); }, 250);

  function kukladaAdDegisti(eski, yeni) {
    E.kaydet();
    [proje.sahne].concat(proje.kuklalar).forEach(function (h) {
      (function gez(o) {
        if (!o || typeof o !== 'object') return;
        if (o.fields) ['NE', 'HEDEF'].forEach(function (f) { if (o.fields[f] === eski) o.fields[f] = yeni; });
        Object.keys(o).forEach(function (k) { if (k !== 'fields') gez(o[k]); });
      })(h.bloklar);
    });
    wsYukle(hedefBul(E.secili));
  }

  /* Kütüphane penceresi */
  function kutuphane(tur) {
    var m = $('ba-modal'), ic = $('ba-modal-ic'), sahneMi = E.secili === SAHNE_HEDEF, l;
    if (tur === 'kukla') {
      $('ba-modal-baslik').textContent = 'Kukla seç';
      l = '<div class="ba-modal-filtre"><input type="search" data-ara placeholder="Ara" aria-label="Kukla ara">' +
        [['', 'Tümü'], ['hayvan', 'Hayvanlar'], ['insan', 'İnsanlar'], ['fantastik', 'Fantastik'], ['nesne', 'Nesneler']].map(function (f, i) {
          return '<button type="button" class="ba-filtre' + (i ? '' : ' on') + '" data-filtre="' + f[0] + '">' + f[1] + '</button>'; }).join('') + '</div>' +
        '<button type="button" class="ba-sec" data-a="kukla-ciz"><b class="ba-buyukarti">🖌</b><span>Kendin çiz</span></button>' +
        '<button type="button" class="ba-sec" data-a="kukla-yukle"><b class="ba-buyukarti">⤒</b><span>Resimden kukla</span></button>' +
        V.KUKLALAR.map(function (k, i) { return '<button type="button" class="ba-sec" data-kukla-ekle="' + i + '" data-tur="' + hx(k.tur || 'nesne') + '" data-ad="' + hx(kucuk(k.ad)) + '">' + kilikOnizleme(k.kilikler[0].src) + '<span>' + hx(k.ad) + '</span></button>'; }).join('');
    } else if (sahneMi) {
      $('ba-modal-baslik').textContent = 'Dekor seç';
      l = V.DEKORLAR.map(function (d, i) { return '<button type="button" class="ba-sec genis" data-dekor-ekle="' + i + '">' + kilikOnizleme(d.src) + '<span>' + hx(d.ad) + '</span></button>'; }).join('');
    } else {
      $('ba-modal-baslik').textContent = 'Kılık seç';
      l = [];
      V.KUKLALAR.forEach(function (k, i) { k.kilikler.forEach(function (c, j) { l.push('<button type="button" class="ba-sec" data-kilik-ekle="' + i + ':' + j + '">' + kilikOnizleme(c.src) + '<span>' + hx(c.ad) + '</span></button>'); }); });
      l = l.join('');
    }
    ic.innerHTML = l;
    m.hidden = false;
  }
  function kutuphaneKapat() { $('ba-modal').hidden = true; }
  function modalSuz() {
    var f = document.querySelector('.ba-filtre.on'), tur = f ? f.dataset.filtre : '', a = document.querySelector('[data-ara]'), q = a ? kucuk(a.value) : '';
    Array.prototype.forEach.call(document.querySelectorAll('#ba-modal-ic [data-kukla-ekle]'), function (b) {
      b.hidden = (tur && b.dataset.tur !== tur) || (q && b.dataset.ad.indexOf(q) < 0);
    });
  }

  /* Bilgisayardan resim: büyükse küçültülür (proje dosyası şişmesin). */
  function resimOku(dosya) {
    return new Promise(function (ok, red) {
      if (!dosya || !/^image\/(png|jpeg|gif|webp|svg\+xml)$/.test(dosya.type)) { red(new Error('PNG, JPG, GIF, WEBP ya da SVG resmi seç.')); return; }
      if (dosya.size > 5 * 1024 * 1024) { red(new Error('Resim en çok 5 MB olabilir.')); return; }
      var fr = new FileReader();
      fr.onerror = function () { red(new Error('Resim okunamadı.')); };
      fr.onload = function () {
        var src = fr.result;
        if (dosya.type === 'image/svg+xml') { if (src.length > 400000) { red(new Error('SVG çok büyük.')); return; } ok(src); return; }
        var im = new Image();
        im.onload = function () {
          var s = Math.min(1, 480 / im.width, 360 / im.height), w = Math.max(1, Math.round(im.width * s)), h = Math.max(1, Math.round(im.height * s));
          var c = document.createElement('canvas'); c.width = w; c.height = h;
          c.getContext('2d').drawImage(im, 0, 0, w, h);
          var png = c.toDataURL('image/png');
          ok(png.length > 700000 ? c.toDataURL('image/jpeg', 0.85) : png);
        };
        im.onerror = function () { red(new Error('Resim açılamadı.')); };
        im.src = src;
      };
      fr.readAsDataURL(dosya);
    });
  }
  var yuklemeHedefi = null;
  function resimSec(hedef) { yuklemeHedefi = hedef; var f = $('ba-resim'); f.value = ''; f.click(); }

  function kuklaEkle(sablon, ad) {
    E.kaydet();
    var k = yeniKukla(sablon, benzersizAd(ad || sablon.ad, proje.kuklalar.map(function (x) { return x.ad; })));
    k.x = Math.round(Math.random() * 200 - 100); k.y = Math.round(Math.random() * 120 - 60);
    proje.kuklalar.push(k); R.katman.push(k);
    k.efekt = { renk: 0, hayalet: 0, parlaklik: 0 };
    E.sec(k.id); E.degisti();
  }

  function dosyaIndir(ad, metin) {
    var blob = new Blob([metin], { type: 'application/json' }), url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url; a.download = ad; document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 3000);
  }
  function dosyaAdi() { return (proje.ad || 'projem').replace(/[\\/:*?"<>|]+/g, ' ').trim().slice(0, 60) + '.blok'; }

  /* ---- soru kutusu */
  function soruGoster() {
    var k = $('ba-sor'); if (!k) return;
    if (!R.soru) { k.hidden = true; return; }
    $('ba-sor-metin').textContent = R.soru.metin || '';
    $('ba-sor-metin').hidden = !R.soru.metin;
    k.hidden = false;
    var g = $('ba-sor-girdi'); g.value = ''; setTimeout(function () { g.focus(); }, 0);
  }
  function soruCevapla() {
    if (!R.soru) return;
    R.cevap = $('ba-sor-girdi').value; R.soru.bitti = true; $('ba-sor').hidden = true;
    tuval.focus();
  }

  /* ---- sahnede fare ve klavye */
  function sahneKoordinat(e) {
    var r = tuval.getBoundingClientRect();
    return { x: Math.max(-240, Math.min(240, (e.clientX - r.left) / r.width * 480 - 240)),
      y: Math.max(-180, Math.min(180, 180 - (e.clientY - r.top) / r.height * 360)) };
  }
  var surukle = null;
  function tuvalOlaylari() {
    tuval.addEventListener('pointermove', function (e) {
      var p = sahneKoordinat(e); R.fare.x = p.x; R.fare.y = p.y;
      if (surukle) {
        if (Math.abs(p.x - surukle.px) + Math.abs(p.y - surukle.py) > 3) surukle.oynadi = true;
        if (surukle.oynadi) { surukle.k.x = p.x - surukle.dx; surukle.k.y = p.y - surukle.dy; sinirla(surukle.k); }
      }
    });
    tuval.addEventListener('pointerdown', function (e) {
      tuval.focus(); sesBaglam();
      var p = sahneKoordinat(e); R.fare.x = p.x; R.fare.y = p.y; R.fare.basili = true;
      var ust = null;
      for (var i = R.katman.length - 1; i >= 0; i--) if (R.noktadaMi(R.katman[i], p.x, p.y)) { ust = R.katman[i]; break; }
      if (ust) {
        surukle = { k: ust, dx: p.x - ust.x, dy: p.y - ust.y, px: p.x, py: p.y, oynadi: false };
        try { tuval.setPointerCapture(e.pointerId); } catch (er) {}
      } else {
        if (!Object.keys(R.betikler).length) R.derle();
        R.olay('tik', proje.sahne);
      }
      e.preventDefault();
    });
    function birak() {
      R.fare.basili = false;
      if (!surukle) return;
      var s = surukle; surukle = null;
      if (!s.oynadi) { E.kaydet(); if (!Object.keys(R.betikler).length) R.derle(); R.olay('tik', s.k); }
      else {
        if (!s.k.klon && s.k.id !== E.secili) E.sec(s.k.id);
        E.degisti();
      }
    }
    tuval.addEventListener('pointerup', birak);
    tuval.addEventListener('pointercancel', birak);
    window.addEventListener('pointerup', function () { R.fare.basili = false; });
  }
  function tusAdi(e) {
    var m = { ' ': 'bosluk', Spacebar: 'bosluk', ArrowUp: 'yukari', ArrowDown: 'asagi', ArrowRight: 'sag', ArrowLeft: 'sol', Up: 'yukari', Down: 'asagi', Right: 'sag', Left: 'sol' };
    if (m[e.key]) return m[e.key];
    if (e.key && e.key.length === 1) { var c = e.key.toLowerCase(); if (/^[a-z0-9]$/.test(c)) return c; var tr = { 'ı': 'i', 'ğ': 'g', 'ü': 'u', 'ş': 's', 'ö': 'o', 'ç': 'c' }; if (tr[c]) return tr[c]; }
    return null;
  }
  function yaziAlaniMi(t) {
    return t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable ||
      (t.closest && (t.closest('.blocklyWidgetDiv') || t.closest('.blocklyDropDownDiv') || t.closest('.ba-kod'))));
  }
  function klavye() {
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { kutuphaneKapat(); $('ba').classList.remove('buyuk'); }
      if (yaziAlaniMi(e.target) || e.ctrlKey || e.metaKey || e.altKey) return;
      var t = tusAdi(e); if (!t) return;
      if (t === 'bosluk' || t === 'yukari' || t === 'asagi' || t === 'sag' || t === 'sol') e.preventDefault();
      var ilk = !R.tuslar[t];
      R.tuslar[t] = true;
      if (!Object.keys(R.betikler).length) R.derle();
      R.olay('tus:' + t); if (ilk || true) R.olay('tus:herhangi');
    });
    document.addEventListener('keyup', function (e) { var t = tusAdi(e); if (t) R.tuslar[t] = false; });
    window.addEventListener('blur', function () { R.tuslar = {}; });
  }

  /* ---- düğmeler ve tıklamalar */
  function arayuzOlaylari() {
    var kok = $('ba');
    kok.addEventListener('click', function (e) {
      var t = e.target.closest('[data-a],[data-hedef],[data-kukla-sil],[data-kilik],[data-kilik-sil],[data-kukla-ekle],[data-kilik-ekle],[data-dekor-ekle],[data-filtre],[data-ses],[data-ses-sil]');
      if (!t) { if (e.target === $('ba-modal')) kutuphaneKapat(); return; }
      var a = t.dataset.a, h = hedefBul(E.secili);
      if (t.dataset.kuklaSil) {
        e.stopPropagation();
        var ks = hedefBul(t.dataset.kuklaSil);
        if (!ks || !confirm('“' + ks.ad + '” kuklası ve betikleri silinsin mi?')) return;
        E.kaydet(); R.durdur();
        proje.kuklalar = proje.kuklalar.filter(function (k) { return k !== ks; });
        R.katman = R.katman.filter(function (k) { return k !== ks; });
        E.secili = null; E.sec(proje.kuklalar.length ? proje.kuklalar[0].id : SAHNE_HEDEF); E.degisti();
        return;
      }
      if (t.dataset.kilikSil != null) {
        e.stopPropagation();
        var liste = h === proje.sahne ? h.dekorlar : h.kilikler, i = Number(t.dataset.kilikSil);
        if (liste.length <= 1) return;
        liste.splice(i, 1);
        if (h === proje.sahne) h.dekor = Math.min(h.dekor, liste.length - 1); else h.kilik = Math.min(h.kilik, liste.length - 1);
        arayuz(); E.degisti(); return;
      }
      if (t.dataset.hedef) { if (t.dataset.hedef !== E.secili) E.sec(t.dataset.hedef); return; }
      if (t.dataset.kilik != null) {
        if (h === proje.sahne) h.dekor = Number(t.dataset.kilik); else h.kilik = Number(t.dataset.kilik);
        arayuz(); E.degisti(); return;
      }
      if (t.dataset.sesSil != null) {
        e.stopPropagation();
        var sl = h.sesler || [], si = Number(t.dataset.sesSil);
        if (!sl[si] || !confirm('“' + sl[si].ad + '” sesi silinsin mi?')) return;
        sl.splice(si, 1); sesCiz(); E.degisti(); return;
      }
      if (t.dataset.ses != null && !t.dataset.a) { sesSec = Number(t.dataset.ses); sesCiz(); return; }
      if (t.dataset.filtre != null) {
        Array.prototype.forEach.call(document.querySelectorAll('.ba-filtre'), function (b) { b.classList.toggle('on', b === t); });
        modalSuz(); return;
      }
      if (t.dataset.kuklaEkle != null) { kutuphaneKapat(); kuklaEkle(V.KUKLALAR[Number(t.dataset.kuklaEkle)]); return; }
      if (t.dataset.kilikEkle) {
        var p = t.dataset.kilikEkle.split(':'), c = kopya(V.KUKLALAR[Number(p[0])].kilikler[Number(p[1])]);
        c.ad = benzersizAd(c.ad, h.kilikler.map(function (x) { return x.ad; }));
        h.kilikler.push(c); h.kilik = h.kilikler.length - 1; kutuphaneKapat(); arayuz(); E.degisti(); return;
      }
      if (t.dataset.dekorEkle != null) {
        var d = kopya(V.DEKORLAR[Number(t.dataset.dekorEkle)]);
        d.ad = benzersizAd(d.ad, proje.sahne.dekorlar.map(function (x) { return x.ad; }));
        proje.sahne.dekorlar.push(d); proje.sahne.dekor = proje.sahne.dekorlar.length - 1; kutuphaneKapat(); arayuz(); E.degisti(); return;
      }
      switch (a) {
        case 'basla': R.bayrak(); tuval.focus(); break;
        case 'sekme': sekmeSec(t.dataset.s); break;
        case 'kat': katGit(t.dataset.k); break;
        case 'dur': R.durdur(); break;
        case 'buyuk': kok.classList.toggle('buyuk'); setTimeout(function () { Blockly.svgResize(E.ws); }, 50); break;
        case 'kukla-ekle': kutuphane('kukla'); break;
        case 'kukla-yukle': kutuphaneKapat(); resimSec('kukla'); break;
        case 'kilik-ekle': kutuphane(E.secili === SAHNE_HEDEF ? 'dekor' : 'kilik'); break;
        case 'kilik-yukle': resimSec('kilik'); break;
        case 'ses-kaydet': sesKaydet(); break;
        case 'ses-dur': if (kayit) kayit.mr.stop(); break;
        case 'ses-yukle': { var sd = $('ba-ses-dosya'); sd.value = ''; sd.click(); break; }
        case 'ses-cal': { var so = (h.sesler || [])[sesSec]; if (so) R.sesCal(so.src).catch(function () { alert('Bu ses çalınamadı.'); }); break; }
        case 'hazir-cal': R.ses(t.dataset.hses); break;
        case 'kilik-ciz': {
          var sm = h === proje.sahne, l = sm ? h.dekorlar : h.kilikler;
          l.push({ ad: benzersizAd(sm ? 'dekor' + (l.length + 1) : 'kılık' + (l.length + 1), l.map(function (x) { return x.ad; })), src: sm ? BOS_DEKOR : BOS_KILIK });
          if (sm) h.dekor = l.length - 1; else h.kilik = l.length - 1;
          arayuz(); E.degisti(); break;
        }
        case 'kukla-ciz': {
          kutuphaneKapat();
          kuklaEkle({ ad: 'Kukla', kilikler: [{ ad: 'kılık1', src: BOS_KILIK }] }, 'Çizimim');
          sekmeSec('kilik'); break;
        }
        case 'modal-kapat': kutuphaneKapat(); break;
        case 'kukla-cogalt': {
          E.kaydet();
          var y = kopya(temizProje().kuklalar.filter(function (k) { return k.id === E.secili; })[0]);
          y.id = uid(); y.ad = benzersizAd(y.ad, proje.kuklalar.map(function (k) { return k.ad; })); y.x += 20; y.y -= 20;
          proje.kuklalar.push(y); R.katman.push(y); y.efekt = { renk: 0, hayalet: 0, parlaklik: 0 };
          E.sec(y.id); E.degisti(); break;
        }
        case 'yeni':
          if (!confirm('Yeni proje açılsın mı? Kaydetmediğin değişiklikler bu tarayıcıdan silinir.')) return;
          E.yukleProje(yeniProje()); durum('Yeni proje açıldı.'); break;
        case 'ac': $('ba-dosya').value = ''; $('ba-dosya').click(); break;
        case 'indir': E.kaydet(); dosyaIndir(dosyaAdi(), JSON.stringify(temizProje())); durum('Proje bilgisayara indirildi: ' + dosyaAdi()); break;
        case 'portfolyo': portfolyoyaKaydet(); break;
      }
    });
    kok.addEventListener('keydown', function (e) {
      if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('[role="button"]')) { e.preventDefault(); e.target.click(); }
    });
    kok.addEventListener('change', function (e) {
      var t = e.target, h = hedefBul(E.secili);
      if (t.id === 'ba-ses-dosya') { var sf = t.files && t.files[0]; if (sf) sesEkle(sf, sf.name.replace(/\.[^.]+$/, '')); return; }
      if (t.id === 'ba-ses-ad' && h && h.sesler && h.sesler[sesSec]) {
        var yeni = t.value.trim().slice(0, 40), eski = h.sesler[sesSec].ad;
        if (!yeni || yeni === eski) { t.value = eski; return; }
        yeni = benzersizAd(yeni, h.sesler.map(function (o) { return o.ad; }));
        E.kaydet(); h.sesler[sesSec].ad = yeni; sesAdDegisti(h, eski, yeni); wsYukle(h); sesCiz(); E.degisti(); return;
      }
      if (t.id === 'ba-dosya') {
        var f = t.files && t.files[0]; if (!f) return;
        if (f.size > 8 * 1024 * 1024) { alert('Dosya çok büyük.'); return; }
        f.text().then(function (s) {
          var p;
          try { p = projeDuzelt(JSON.parse(s)); } catch (er) { alert(er.message && er.message.indexOf('JSON') < 0 ? er.message : 'Bu dosya açılamadı. .blok uzantılı bir proje seç. (Scratch .sb3 dosyaları burada açılmaz.)'); return; }
          if (!/\.(blok|json)$/i.test(f.name)) { /* yine de açılır */ }
          E.yukleProje(p); durum('“' + p.ad + '” açıldı.');
        });
        return;
      }
      if (t.id === 'ba-resim') {
        var r = t.files && t.files[0]; if (!r) return;
        resimOku(r).then(function (src) {
          var ad = r.name.replace(/\.[^.]+$/, '').slice(0, 30) || 'resim';
          if (yuklemeHedefi === 'kukla') { kuklaEkle({ ad: ad, kilikler: [{ ad: ad, src: src }] }, ad); return; }
          var hh = hedefBul(E.secili);
          if (hh === proje.sahne) {
            hh.dekorlar.push({ ad: benzersizAd(ad, hh.dekorlar.map(function (x) { return x.ad; })), src: src }); hh.dekor = hh.dekorlar.length - 1;
          } else {
            hh.kilikler.push({ ad: benzersizAd(ad, hh.kilikler.map(function (x) { return x.ad; })), src: src }); hh.kilik = hh.kilikler.length - 1;
          }
          arayuz(); E.degisti();
        }).catch(function (er) { alert(er.message); });
        return;
      }
      if (t.id === 'ba-ad') { proje.ad = (t.value || '').trim().slice(0, 80) || 'Projem'; E.degisti(); return; }
      if (!h || h === proje.sahne) return;
      if (t.id === 'ba-k-ad') {
        var yeni = (t.value || '').trim().slice(0, 40);
        if (!yeni || yeni === h.ad) { t.value = h.ad; return; }
        yeni = benzersizAd(yeni, proje.kuklalar.filter(function (k) { return k !== h; }).map(function (k) { return k.ad; }));
        var eski = h.ad; h.ad = yeni; t.value = yeni; kukladaAdDegisti(eski, yeni); arayuz(); E.degisti(); return;
      }
      if (t.id === 'ba-k-gor') { h.gorunur = t.checked; E.degisti(); return; }
    });
    kok.addEventListener('input', function (e) {
      if (e.target.hasAttribute && e.target.hasAttribute('data-ara')) { modalSuz(); return; }
      var t = e.target, h = hedefBul(E.secili); if (!h || h === proje.sahne || t.value === '' || isNaN(Number(t.value))) return;
      var v = Number(t.value);
      if (t.id === 'ba-k-x') R.git(h, v, h.y);
      else if (t.id === 'ba-k-y') R.git(h, h.x, v);
      else if (t.id === 'ba-k-yon') R.yonAyarla(h, v);
      else if (t.id === 'ba-k-boyut') R.boyut(h, v);
      else return;
      E.degisti();
    });
    $('ba-sor-form').addEventListener('submit', function (e) { e.preventDefault(); soruCevapla(); });
  }

  /* ---- portfolyo (üst sayfa verirse) */
  var portfolyoKaydet = null;
  function portfolyoyaKaydet() {
    if (!portfolyoKaydet) return;
    E.kaydet(); R.durdur();
    var veri = temizProje(), dug = $('ba-portfolyo');
    dug.disabled = true; durum('Portfolyona kaydediliyor…');
    Promise.resolve().then(function () { return portfolyoKaydet(veri, ozet()); }).then(function (m) {
      dug.disabled = false; durum(m || 'Portfolyona kaydedildi ✓');
    }).catch(function (er) { dug.disabled = false; durum('Kaydedilemedi: ' + ((er && er.message) || er)); });
  }

  /* ================================================================ BAŞLANGIÇ */
  function tema() {
    return Blockly.Theme.defineTheme('dersAtolyesi', {
      base: Blockly.Themes.Classic,
      fontStyle: { family: '"Helvetica Neue", Helvetica, Arial, sans-serif', weight: '500', size: 12 },
      componentStyles: { workspaceBackgroundColour: '#f9f9f9', toolboxBackgroundColour: '#ffffff', toolboxForegroundColour: '#575e75',
        flyoutBackgroundColour: '#f9f9f9', flyoutForegroundColour: '#575e75', flyoutOpacity: 1, scrollbarColour: '#cecdce',
        insertionMarkerColour: '#000000', insertionMarkerOpacity: 0.2, cursorColour: '#4c97ff' },
      startHats: true
    });
  }
  function baslat() {
    if (!window.Blockly || !V) { document.body.innerHTML = '<p style="padding:20px">Blok Atölyesi yüklenemedi. Sayfayı yenile.</p>'; return; }
    tanimla();
    var p = null;
    if (OYNAT) document.body.classList.add('oynat');
    try { var s = OYNAT ? null : localStorage.getItem(ANAHTAR); if (s) p = projeDuzelt(JSON.parse(s)); } catch (e) { p = null; }
    proje = p || yeniProje();
    E.ws = Blockly.inject('ba-blockly', {
      toolbox: aracKutusu(false), renderer: 'zelos', theme: tema(), media: 'js/blockly/media/', sounds: true,
      trashcan: true, grid: { spacing: 40, length: 2, colour: '#dddddd', snap: false },
      zoom: { controls: true, wheel: true, startScale: 0.72, maxScale: 2, minScale: 0.35, scaleSpeed: 1.15 },
      move: { scrollbars: true, drag: true, wheel: false }
    });
    oncekiTur = false;
    katCiz(); setInterval(katIzle, 250);
    E.ws.registerButtonCallback('DEG_OLUSTUR', function () { Blockly.Variables.createVariableButtonHandler(E.ws, null, ''); });
    E.ws.addChangeListener(function (e) {
      if (E.yukleniyor) return;
      if (e.type === Blockly.Events.CLICK && e.targetType === 'block' && e.blockId) { blokTiklandi(e.blockId); return; }
      if (e.type === Blockly.Events.VAR_CREATE || e.type === Blockly.Events.VAR_RENAME) degiskenSenk();
      if (e.type === Blockly.Events.VAR_DELETE) {
        proje.degiskenler = proje.degiskenler.filter(function (v) { return v.id !== e.varId; });
      }
      if (e.type === Blockly.Events.VAR_CREATE || e.type === Blockly.Events.VAR_RENAME || e.type === Blockly.Events.VAR_DELETE)
        setTimeout(function () { aracYenile(null, 'Değişkenler'); }, 0);
      if (!e.isUiEvent) E.degisti();
    });
    tuval = $('ba-sahne'); tuval.width = 960; tuval.height = 720; ctx = tuval.getContext('2d');
    tuvalOlaylari(); klavye(); arayuzOlaylari();
    E.yukleProje(proje);
    if (p && !OYNAT) durum('Kaldığın yerden devam ediyorsun.');
    if (window.ResizeObserver) new ResizeObserver(function () { Blockly.svgResize(E.ws); }).observe($('ba-blockly'));
    window.requestAnimationFrame(dongu);
    /* Aynı sitedeki üst sayfaya hazır olduğunu bildir (portfolyo kaydı, devam et). */
    try {
      if (window.parent && window.parent !== window) {
        if (OYNAT) { if (typeof window.parent.daBlokOynatHazir === 'function') window.parent.daBlokOynatHazir(window.BlokAtolye); }
        else if (typeof window.parent.daBlokHazir === 'function') window.parent.daBlokHazir(window.BlokAtolye);
      }
    } catch (e) {}
  }

  /* Üst sayfa (aynı site) için: projeyi al, aç, portfolyo düğmesini göster. */
  window.BlokAtolye = {
    proje: function () { E.kaydet(); return kopya(temizProje()); },
    ozet: function () { E.kaydet(); return ozet(); },
    ac: function (p) { E.yukleProje(projeDuzelt(typeof p === 'string' ? JSON.parse(p) : p)); E.sakla(); },
    portfolyo: function (fn, etiket) {
      portfolyoKaydet = typeof fn === 'function' ? fn : null;
      var d = $('ba-portfolyo'); if (d) { d.hidden = !portfolyoKaydet; if (etiket) d.textContent = etiket; }
    },
    sakla: function () { E.sakla(); },
    /* Sahnenin küçük resmi (portfolyo kapağı): 200×150 JPEG, data adresi */
    kapak: function () {
      try {
        R.ciz();
        var c = document.createElement('canvas'); c.width = 200; c.height = 150;
        var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 200, 150); x.drawImage(tuval, 0, 0, 200, 150);
        return c.toDataURL('image/jpeg', 0.6);
      } catch (e) { return null; }
    },
    oynatici: OYNAT,
    portfolyoKaydet: function () { portfolyoyaKaydet(); },
    anahtar: ANAHTAR,
    _R: R, _derle: function (st) { sayac = 0; return govde({ block: st }); }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', baslat); else baslat();
})();
