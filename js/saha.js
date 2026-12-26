/* Ders Atölyesi · Görev Sahası ekranı (gorev-sahasi.html, js/saha-motor.js, css/saha.css, docs/MIMARI.md 6.56)
   - Sol: saha (tuval), süre, puan, görev kartları. Sağ: bloklarla program (Blockly, js/blockly/).
   - Çalışma: süre sınırı yok, istenen kadar denenir. Maç: 2,5 dakika, 6 jeton, robot eve dönünce yeni program çıkar.
   - Dersler (?ders=N): js/saha-ders.js'deki 14 küçük ders; hedefi program bitince kendisi denetler (6.60).
   - Programlar, düzen ve maç geçmişi yalnız bu tarayıcıda durur (localStorage.da_saha); dosyaya indirilip açılabilir. Sunucuya bir şey gitmez.
   - Saha çizimi ve yerleşim bizimdir. Resmî mat, görev modeli, logo ya da kural kitabı metni buraya konmaz (6.56). */
function initSaha() {
  'use strict';
  var M = daSaha, kap = document.getElementById('sa'), yuk = document.getElementById('sa-yuk'), hx = daHx;
  if (!window.Blockly || !M) { yuk.textContent = 'Görev Sahası yüklenemedi. Sayfayı yenile.'; return; }
  var ANAHTAR = 'da_saha', DERS_ANAHTAR = 'da_saha_ders', EN_COK = 8, DS = window.daSahaDers || { DERS: [] };
  var GRV = {}; M.GOREV.forEach(function (g) { GRV[g.kod] = g; });
  var YUKLER = [['', 'Boş'], ['tohum', '4 tohum'], ['bag', 'Destek bağı']], YONLER = [[-90, 'Yukarı'], [0, 'Sağa'], [90, 'Aşağı'], [180, 'Sola']];

  /* ---------- Bloklar ---------- */
  var R = { har: '#2f6fdf', kol: '#b45309', alg: '#0f766e', kon: '#c2410c', say: '#4d7c0f' };
  function sayi(ad) { return { type: 'input_value', name: ad, check: 'Number' }; }
  function komut(tip, mesaj, args, renk, ipucu, ek) { return Object.assign({ type: tip, message0: mesaj, args0: args || [], previousStatement: null, nextStatement: null, colour: renk, tooltip: ipucu || '', inputsInline: true }, ek || {}); }
  Blockly.common.defineBlocksWithJsonArray([
    { type: 'sh_basla', message0: 'program başlayınca', nextStatement: null, colour: R.kon, tooltip: 'Robot, buraya bağlı blokları sırayla yapar.' },
    komut('sh_ileri', '%1 git %2 cm', [{ type: 'field_dropdown', name: 'Y', options: [['ileri', '1'], ['geri', '-1']] }, sayi('CM')], R.har, 'Robot düz gider, sonra durur.'),
    komut('sh_don', '%1 dön %2 derece', [{ type: 'field_dropdown', name: 'Y', options: [['sağa', '1'], ['sola', '-1']] }, sayi('D')], R.har, 'Robot olduğu yerde döner. Dik dönüş 90 derecedir.'),
    komut('sh_yonel', 'başlangıç yönüne göre %1 dereceye dön', [sayi('D')], R.har, '0: çıkıştaki yön. 90: onun sağı. -90: onun solu. Küçük dönüş hatalarını düzeltir.'),
    komut('sh_hiz', 'hızı yüzde %1 yap', [sayi('V')], R.har, 'Bundan sonraki hareketlerin hızı. Başlangıçta 50.'),
    komut('sh_kol', 'kolu %1', [{ type: 'field_dropdown', name: 'Y', options: [['indir', 'asagi'], ['kaldır', 'yukari']] }], R.kol, 'Kol inince ucu robotun 8 cm önüne uzanır: basar, takılır ya da altına girer.'),
    komut('sh_birak', 'yükü bırak', [], R.kol, 'Yük robotun 5 cm önüne düşer. Yükü çıkış ayarından seçersin.'),
    komut('sh_cizgiye', 'siyah çizgiye kadar ilerle', [], R.alg, 'Renk algılayıcı siyahı görünce durur.'),
    komut('sh_izle', 'çizgiyi izle %1 cm', [sayi('CM')], R.alg, 'Çizginin kenarını izler. Robot çizginin üstünde ya da hemen sağında başlamalı.'),
    komut('sh_mesafeye', 'önünde %1 cm kalana kadar ilerle', [sayi('CM')], R.alg, 'Uzaklık algılayıcısı öndeki engele bakar.'),
    { type: 'sh_mesafe', message0: 'öndeki engelin uzaklığı (cm)', output: 'Number', colour: R.alg },
    { type: 'sh_isik', message0: 'yansıyan ışık (0 siyah, 100 beyaz)', output: 'Number', colour: R.alg },
    { type: 'sh_yon', message0: 'yön (derece)', output: 'Number', colour: R.alg },
    { type: 'sh_siyah', message0: 'siyah görüyor mu', output: 'Boolean', colour: R.alg },
    { type: 'sh_yuklu', message0: 'yükü var mı', output: 'Boolean', colour: R.alg },
    komut('sh_bekle', '%1 saniye bekle', [sayi('S')], R.kon),
    komut('sh_tekrar', '%1 kez tekrarla %2 %3', [sayi('N'), { type: 'input_dummy' }, { type: 'input_statement', name: 'G' }], R.kon),
    komut('sh_surece', '%1 olduğu sürece %2 %3', [{ type: 'input_value', name: 'K', check: 'Boolean' }, { type: 'input_dummy' }, { type: 'input_statement', name: 'G' }], R.kon),
    komut('sh_eger', 'eğer %1 ise %2 %3', [{ type: 'input_value', name: 'K', check: 'Boolean' }, { type: 'input_dummy' }, { type: 'input_statement', name: 'G' }], R.kon),
    komut('sh_egerd', 'eğer %1 ise %2 %3 değilse %4 %5', [{ type: 'input_value', name: 'K', check: 'Boolean' }, { type: 'input_dummy' }, { type: 'input_statement', name: 'G' }, { type: 'input_dummy' }, { type: 'input_statement', name: 'D' }], R.kon),
    { type: 'sh_dur', message0: 'programı bitir', previousStatement: null, colour: R.kon },
    { type: 'sh_sayi', message0: '%1', args0: [{ type: 'field_number', name: 'S', value: 10 }], output: 'Number', colour: R.say },
    { type: 'sh_islem', message0: '%1 %2 %3', args0: [sayi('A'), { type: 'field_dropdown', name: 'O', options: [['+', '+'], ['-', '-'], ['×', '*'], ['÷', '/']] }, sayi('B')], inputsInline: true, output: 'Number', colour: R.say },
    { type: 'sh_kars', message0: '%1 %2 %3', args0: [sayi('A'), { type: 'field_dropdown', name: 'O', options: [['<', '<'], ['>', '>'], ['=', '=']] }, sayi('B')], inputsInline: true, output: 'Boolean', colour: R.say },
    { type: 'sh_ikisi', message0: '%1 %2 %3', args0: [{ type: 'input_value', name: 'A', check: 'Boolean' }, { type: 'field_dropdown', name: 'O', options: [['ve', 've'], ['veya', 'veya']] }, { type: 'input_value', name: 'B', check: 'Boolean' }], inputsInline: true, output: 'Boolean', colour: R.say },
    { type: 'sh_degil', message0: '%1 değil', args0: [{ type: 'input_value', name: 'A', check: 'Boolean' }], inputsInline: true, output: 'Boolean', colour: R.say }
  ]);
  function golge(n) { return { shadow: { type: 'sh_sayi', fields: { S: n } } }; }
  function b(tip, gir, alan) { return { kind: 'block', type: tip, inputs: gir, fields: alan }; }
  var ARAC = { kind: 'categoryToolbox', contents: [
    { kind: 'category', name: 'Hareket', colour: R.har, contents: [b('sh_ileri', { CM: golge(20) }), b('sh_ileri', { CM: golge(20) }, { Y: '-1' }), b('sh_don', { D: golge(90) }), b('sh_don', { D: golge(90) }, { Y: '-1' }), b('sh_hiz', { V: golge(30) }), b('sh_yonel', { D: golge(0) })] },
    { kind: 'category', name: 'Kol ve yük', colour: R.kol, contents: [b('sh_kol'), b('sh_kol', undefined, { Y: 'yukari' }), b('sh_birak')] },
    { kind: 'category', name: 'Algılayıcı', colour: R.alg, contents: [b('sh_cizgiye'), b('sh_izle', { CM: golge(40) }), b('sh_mesafeye', { CM: golge(10) }), b('sh_mesafe'), b('sh_isik'), b('sh_yon'), b('sh_siyah'), b('sh_yuklu')] },
    { kind: 'category', name: 'Kontrol', colour: R.kon, contents: [b('sh_bekle', { S: golge(1) }), b('sh_tekrar', { N: golge(4) }), b('sh_eger'), b('sh_egerd'), b('sh_surece'), b('sh_dur')] },
    { kind: 'category', name: 'İşlem', colour: R.say, contents: [b('sh_islem', { A: golge(1), B: golge(1) }), b('sh_kars', { A: golge(10), B: golge(50) }), b('sh_ikisi'), b('sh_degil')] } ] };

  /* Bloktan motora: js/saha-motor.js'deki düğüm dizisi */
  function dg(bl, ad) { var h = bl.getInputTargetBlock(ad); if (!h) return 0;
    switch (h.type) { case 'sh_sayi': return +h.getFieldValue('S') || 0; case 'sh_mesafe': return { o: 'mesafe' }; case 'sh_isik': return { o: 'isik' }; case 'sh_yon': return { o: 'yon' };
      case 'sh_islem': return { o: h.getFieldValue('O'), a: dg(h, 'A'), b: dg(h, 'B') }; } return 0; }
  function ks(bl, ad) { var h = bl.getInputTargetBlock(ad); if (!h) return null;
    switch (h.type) { case 'sh_siyah': return { o: 'siyah' }; case 'sh_yuklu': return { o: 'yuklu' }; case 'sh_kars': return { o: h.getFieldValue('O'), a: dg(h, 'A'), b: dg(h, 'B') };
      case 'sh_ikisi': return { o: h.getFieldValue('O'), a: ks(h, 'A'), b: ks(h, 'B') }; case 'sh_degil': return { o: 'degil', a: ks(h, 'A') }; } return null; }
  function cevir(bl) { var l = [];
    for (; bl; bl = bl.getNextBlock()) { var n = null, y = bl.getFieldValue('Y'); if (!bl.isEnabled()) continue;
      switch (bl.type) {
        case 'sh_ileri': n = { t: 'ileri', cm: { o: '*', a: +y, b: dg(bl, 'CM') } }; break;
        case 'sh_don': n = { t: 'don', d: { o: '*', a: +y, b: dg(bl, 'D') } }; break;
        case 'sh_yonel': n = { t: 'yonel', d: dg(bl, 'D') }; break; case 'sh_hiz': n = { t: 'hiz', v: dg(bl, 'V') }; break;
        case 'sh_kol': n = { t: 'kol', y: y }; break; case 'sh_birak': n = { t: 'birak' }; break; case 'sh_cizgiye': n = { t: 'cizgiye' }; break;
        case 'sh_izle': n = { t: 'izle', cm: dg(bl, 'CM') }; break; case 'sh_mesafeye': n = { t: 'mesafeye', cm: dg(bl, 'CM') }; break; case 'sh_bekle': n = { t: 'bekle', sn: dg(bl, 'S') }; break;
        case 'sh_tekrar': n = { t: 'tekrar', n: dg(bl, 'N'), g: cevir(bl.getInputTargetBlock('G')) }; break; case 'sh_surece': n = { t: 'surece', k: ks(bl, 'K'), g: cevir(bl.getInputTargetBlock('G')) }; break;
        case 'sh_eger': case 'sh_egerd': n = { t: 'eger', k: ks(bl, 'K'), g: cevir(bl.getInputTargetBlock('G')), d: bl.type === 'sh_egerd' ? cevir(bl.getInputTargetBlock('D')) : [] }; break;
        case 'sh_dur': n = { t: 'dur' }; break; }
      if (n) { n.id = bl.id; l.push(n); } }
    return l; }

  /* Hazır program yazımı: kısa dizi -> Blockly kaydı */
  function zincir(l) { var ilk = null, son = null;
    l.forEach(function (a) { var o = { type: a[0], fields: {}, inputs: {} }; for (var i = 1; i < a.length; i += 2) { if (typeof a[i + 1] === 'number') o.inputs[a[i]] = golge(a[i + 1]); else o.fields[a[i]] = a[i + 1]; } if (son) son.next = { block: o }; else ilk = o; son = o; });
    var bas = { type: 'sh_basla', x: 30, y: 24, deletable: false }; if (ilk) bas.next = { block: ilk }; return { blocks: { languageVersion: 0, blocks: [bas] } }; }
  /* Motor düğümleri -> Blockly kaydı (derslerin açılış programı ve çözümü) */
  function degerBlok(v) { if (typeof v === 'number') return golge(v); return { block: { type: { mesafe: 'sh_mesafe', isik: 'sh_isik', yon: 'sh_yon', siyah: 'sh_siyah', yuklu: 'sh_yuklu' }[v.o] || 'sh_kars', fields: v.a === undefined ? {} : { O: v.o }, inputs: v.a === undefined ? {} : { A: degerBlok(v.a), B: degerBlok(v.b) } } }; }
  function dugumBlok(l) { var ilk = null, son = null;
    (l || []).forEach(function (n) { var o = { type: 'sh_' + n.t, fields: {}, inputs: {} }, v = n.cm;
      if (n.t === 'ileri') { o.fields.Y = v < 0 ? '-1' : '1'; o.inputs.CM = golge(Math.abs(v)); } else if (n.t === 'don') { o.fields.Y = n.d < 0 ? '-1' : '1'; o.inputs.D = golge(Math.abs(n.d)); } else if (n.t === 'yonel') o.inputs.D = golge(n.d); else if (n.t === 'hiz') o.inputs.V = golge(n.v); else if (n.t === 'kol') o.fields.Y = n.y; else if (v !== undefined) o.inputs.CM = golge(v);
      if (n.n) o.inputs.N = golge(n.n); if (n.k) o.inputs.K = degerBlok(n.k); if (n.g) o.inputs.G = { block: dugumBlok(n.g) };
      if (son) son.next = { block: o }; else ilk = o; son = o; }); return ilk; }
  function dersBlok(l) { var k = zincir([]), i = dugumBlok(l); if (i) k.blocks.blocks[0].next = { block: i }; return k; }
  function I(cm) { return ['sh_ileri', 'Y', cm < 0 ? '-1' : '1', 'CM', Math.abs(cm)]; }
  function D(d) { return ['sh_don', 'Y', d < 0 ? '-1' : '1', 'D', Math.abs(d)]; }
  function H(v) { return ['sh_hiz', 'V', v]; }
  /* Üç örnek açık durur; ötekilerde öğrenci ipuçlarıyla kendi yolunu bulur. */
  var ORNEK = {
    kok: { c: { ev: 'sol', x: 24, y: 97, yon: -90, yuk: '' }, b: [H(60), I(56), I(-46)] },
    karinca: { c: { ev: 'sol', x: 30, y: 96, yon: 0, yuk: '' }, b: [H(30), I(75), H(60), I(-75)] },
    tohum: { c: { ev: 'sag', x: 214, y: 96, yon: 180, yuk: 'tohum' }, b: [H(50), I(38), ['sh_birak'], I(-38)] }
  };
  function yeniProgram(no) { return { ad: 'Program ' + no, c: { ev: 'sol', x: 24, y: 97, yon: -90, yuk: '' }, b: zincir([]) }; }

  /* ---------- Saklama ---------- */
  function cikisDuzelt(c) { c = c || {}; var ev = c.ev === 'sag' ? 'sag' : 'sol', E = M.EV[ev], s = function (v, a, o, z) { v = +v; return isFinite(v) ? Math.min(z, Math.max(a, v)) : o; };
    return { ev: ev, x: s(c.x, E.x, E.x + 21, E.x + E.w), y: s(c.y, E.y, E.y + 21, E.y + E.h), yon: M.norm(Math.round(s(c.yon, -360, -90, 360))), yuk: c.yuk === 'tohum' || c.yuk === 'bag' ? c.yuk : '' }; }
  function programDuzelt(p, i) { if (!p || typeof p !== 'object' || !p.b || typeof p.b !== 'object') return null; return { ad: String(p.ad || 'Program ' + (i + 1)).slice(0, 30), c: cikisDuzelt(p.c), b: p.b }; }
  function kayitDuzelt(k) { k = k && typeof k === 'object' ? k : {};
    var p = (Array.isArray(k.p) ? k.p : []).slice(0, EN_COK).map(programDuzelt).filter(Boolean);
    if (!p.length) p = [{ ad: 'Kökü uzat', c: Object.assign({}, ORNEK.kok.c), b: zincir(ORNEK.kok.b) }];
    return { p: p, sec: Math.min(Math.max(0, k.sec | 0), p.length - 1), sapma: k.sapma === 0 || k.sapma === 2 ? k.sapma : 1, duzen: k.duzen ? M.duzenDuzelt(k.duzen) : null,
      mac: (Array.isArray(k.mac) ? k.mac : []).filter(function (m) { return m && isFinite(m.toplam) && isFinite(m.t); }).slice(-20).map(function (m) { return { t: +m.t, toplam: +m.toplam, gorev: m.gorev && typeof m.gorev === 'object' ? m.gorev : {}, jeton: +m.jeton || 0 }; }) }; }
  var S, G; try { S = kayitDuzelt(JSON.parse(localStorage.getItem(ANAHTAR) || 'null')); } catch (e) { S = kayitDuzelt(null); }
  /* Dersler: bitenler ve ders içinde yazılan programlar */
  var DK = { bitti: {}, b: {} }; try { var dk0 = JSON.parse(localStorage.getItem(DERS_ANAHTAR) || 'null'); if (dk0 && typeof dk0 === 'object') DK = { bitti: dk0.bitti && typeof dk0.bitti === 'object' ? dk0.bitti : {}, b: dk0.b && typeof dk0.b === 'object' ? dk0.b : {} }; } catch (e) {}
  function dersSakla() { try { localStorage.setItem(DERS_ANAHTAR, JSON.stringify(DK)); } catch (e) {} }
  function sakla() { if (G && G.mod === 'ders') { dersSakla(); return; } try { localStorage.setItem(ANAHTAR, JSON.stringify(S)); } catch (e) {} }
  /* Bağlantıyla gelen düzen (#duzen=…): koçun kendi matına göre taşıdığı yerleşim */
  var gelen = (location.hash.match(/^#duzen=([\w.\-~]{10,600})$/) || [])[1];
  if (gelen) { try { var gd = {}; gelen.split('~').forEach(function (a) { var x = a.split('_'); if (x.length === 4) gd[x[0]] = { x: x[1], y: x[2], yon: x[3] }; }); S.duzen = M.duzenDuzelt(gd); sakla(); } catch (e) {} }

  var ilkDers = Math.min(DS.DERS.length, parseInt((location.search.match(/[?&]ders=(\d{1,2})/) || [])[1], 10) || 0);
  G = { ders: Math.max(0, ilkDers - 1), dIpucu: 0, dSonuc: null, dP: null, mod: 'calisma', W: null, pr: null, hiz: 1, sayac: false, birikim: 0, son: 0, izgara: false, cetvel: null, imlec: null, ses: '', acik: 'kok', sur: null, parca: '', ipucu: {}, not: 0 };
  function dersi() { return DS.DERS[G.ders]; }
  function yeniDunya() { G.W = G.mod === 'ders' ? DS.dunya(dersi()) : M.dunya({ sapma: S.sapma, duzen: S.duzen || undefined }); G.pr = null; G.not = 0; G.sayac = false; }
  yeniDunya();

  /* ---------- Ekran iskeleti ---------- */
  kap.innerHTML =
    '<div class="sa-ust"><div><h1>Görev Sahası</h1><p class="note">Sanal robotu bloklarla programla, görevleri dene, puanını gör. FIRST LEGO League Challenge 2026-27 yarışmasına hazırlananlar için bağımsız bir çalışma alanıdır. Yeni başlıyorsan <a href="sifirdan-turnuvaya.html">Sıfırdan Turnuvaya</a> yolunu izle.</p></div>' +
    '<div class="dn-sekmeler" role="tablist" aria-label="Çalışma biçimi">' + (DS.DERS.length ? '<button type="button" role="tab" data-mod="ders">Dersler</button>' : '') + '<button type="button" role="tab" data-mod="calisma">Çalışma</button><button type="button" role="tab" data-mod="mac">Maç (2,5 dakika)</button><button type="button" role="tab" data-mod="duzen">Sahayı düzenle</button></div></div>' +
    '<div id="sa-ders"></div><div class="sa-ana"><section class="sa-sol" aria-label="Saha"><div class="sa-gosterge"><div><small>Süre</small><b id="sa-sure"></b></div><div><small id="sa-puan-ad">Puan</small><b id="sa-puan"></b></div><div><small>Jeton</small><b id="sa-jeton" class="sa-jeton"></b></div><p id="sa-haber" role="status" aria-live="polite"></p></div>' +
    '<div class="sa-saha"><canvas id="sa-tuval" aria-label="Sanal görev sahası"></canvas><span id="sa-olcu" class="sa-olcu" hidden></span></div>' +
    '<div class="sa-tus" id="sa-tus"></div><div id="sa-alt"></div></section>' +
    '<section class="sa-sag" aria-label="Program"><div class="sa-prog" id="sa-prog"></div><div class="sa-cikis" id="sa-cikis"></div><div id="sa-blok"></div><div class="sa-dosya"><button type="button" class="btn" data-is="indir">' + daSg('kaydet') + 'Dosyaya kaydet</button><button type="button" class="btn" data-is="ac">Dosyadan aç</button><input type="file" id="sa-dosya" accept=".json,application/json" hidden><span class="note">Programların bu bilgisayarda durur. Başka bilgisayarda çalışacaksan dosyaya kaydet.</span></div></section></div>' +
    '<div id="sa-bilgi"></div>';
  yuk.remove(); kap.hidden = false;
  function $(i) { return document.getElementById('sa-' + i); }
  var tuval = $('tuval'), ctx = tuval.getContext('2d'), olcek = 1, zemin = null;

  /* ---------- Program sekmeleri ve çıkış ayarı ---------- */
  function P() { if (G.mod !== 'ders') return S.p[S.sec]; var d = dersi(); if (!G.dP || G.dP.kod !== d.kod) G.dP = { kod: d.kod, ad: d.ad, c: Object.assign({}, d.c), b: DK.b[d.kod] || dersBlok(d.b) }; return G.dP; }
  function calisiyor() { return !!(G.pr && !G.pr.bitti); }
  function progCiz() {
    if (G.mod === 'ders') { $('prog').innerHTML = '<p class="sa-dprog"><b>Programın</b> <span class="note">Çıkış yeri bu derste hazır.</span> <button type="button" class="btn" data-is="dersbas">Bu programı baştan al</button></p>'; $('cikis').innerHTML = ''; return; }
    $('prog').innerHTML = '<div class="dn-sekmeler">' + S.p.map(function (p, i) { return '<button type="button" data-prog="' + i + '"' + (i === S.sec ? ' class="on" aria-current="true"' : '') + '>' + hx(p.ad) + '</button>'; }).join('') +
      (S.p.length < EN_COK ? '<button type="button" data-is="yeniprog" aria-label="Yeni program">+ Yeni</button>' : '') + '</div>';
    var c = P().c;
    $('cikis').innerHTML = '<label>Adı<input type="text" data-c="ad" maxlength="30" value="' + hx(P().ad) + '"></label>' +
      '<label>Çıkış<select data-c="ev"><option value="sol"' + (c.ev === 'sol' ? ' selected' : '') + '>Sol ev</option><option value="sag"' + (c.ev === 'sag' ? ' selected' : '') + '>Sağ ev</option></select></label>' +
      '<label>Baktığı yön<select data-c="yon">' + YONLER.concat(YONLER.some(function (y) { return y[0] === c.yon; }) ? [] : [[c.yon, c.yon + '°']]).map(function (y) { return '<option value="' + y[0] + '"' + (y[0] === c.yon ? ' selected' : '') + '>' + y[1] + '</option>'; }).join('') + '</select></label>' +
      '<label>Yük<select data-c="yuk">' + YUKLER.map(function (y) { return '<option value="' + y[0] + '"' + (y[0] === c.yuk ? ' selected' : '') + '>' + y[1] + '</option>'; }).join('') + '</select></label>' +
      '<label>Soldan (cm)<input type="number" data-c="x" step="0.5" value="' + c.x + '"></label><label>Yukarıdan (cm)<input type="number" data-c="y" step="0.5" value="' + c.y + '"></label>' +
      (S.p.length > 1 ? '<button type="button" class="btn tehlike" data-is="silprog">Programı sil</button>' : '');
  }
  $('cikis').addEventListener('change', function (e) {
    var k = e.target.dataset.c, v = e.target.value; if (!k) return;
    if (k === 'ad') P().ad = v.trim().slice(0, 30) || 'Program ' + (S.sec + 1);
    else { var c = P().c; if (k === 'ev' && v !== c.ev) { c.x = Math.round((M.EN - c.x) * 2) / 2; if (c.yon === 0) c.yon = 180; else if (c.yon === 180) c.yon = 0; }
      if (k === 'yuk' || k === 'ev') c[k] = v; else c[k] = parseFloat(v.replace(',', '.')); P().c = cikisDuzelt(c); }
    sakla(); progCiz(); kirli();
  });

  /* ---------- Blockly ---------- */
  var ws = Blockly.inject('sa-blok', { toolbox: ARAC, renderer: 'zelos', media: 'js/blockly/media/', sounds: false, trashcan: true, zoom: { controls: true, wheel: false, startScale: 0.75, maxScale: 1.6, minScale: 0.45 }, move: { scrollbars: true, drag: true, wheel: true },
    theme: Blockly.Theme.defineTheme('saha', { base: Blockly.Themes.Classic, fontStyle: { family: '"Segoe UI",Roboto,Arial,sans-serif', weight: '600', size: 12 }, componentStyles: { workspaceBackgroundColour: '#fbfcfe', toolboxBackgroundColour: '#ffffff', toolboxForegroundColour: '#334155', flyoutBackgroundColour: '#eef3f9', flyoutOpacity: 1, scrollbarColour: '#cbd5e1' }, startHats: true }) });
  var yukleniyor = false;
  function blokAc() {
    yukleniyor = true;
    try { Blockly.serialization.workspaces.load(P().b, ws); } catch (e) { ws.clear(); }
    var bas = ws.getBlocksByType('sh_basla'); if (!bas.length) { ws.clear(); Blockly.serialization.workspaces.load(zincir([]), ws); bas = ws.getBlocksByType('sh_basla'); }
    bas[0].setDeletable(false); ws.clearUndo(); setTimeout(function () { yukleniyor = false; Blockly.svgResize(ws); ws.scroll(16, 8); }, 0);
  }
  ws.addChangeListener(function (e) { if (yukleniyor || e.isUiEvent) return; P().b = Blockly.serialization.workspaces.save(ws); if (G.mod === 'ders') DK.b[dersi().kod] = P().b; clearTimeout(G.saklaT); G.saklaT = setTimeout(sakla, 400); });
  if (window.ResizeObserver) new ResizeObserver(function () { Blockly.svgResize(ws); }).observe($('blok'));
  function programOku() { var bas = ws.getBlocksByType('sh_basla')[0]; return bas ? cevir(bas.getNextBlock()) : []; }

  /* ---------- Düğmeler ---------- */
  function haber(m, kotu) { var h = $('haber'); h.textContent = m; h.classList.toggle('kotu', !!kotu); }
  function tusCiz() {
    var c = calisiyor(), W = G.W, h = '';
    if (G.mod === 'duzen') {
      h = '<button type="button" class="btn" data-is="dondur"' + (G.parca ? '' : ' disabled') + '>Seçileni 15° döndür</button><button type="button" class="btn" data-is="duzenkopya">' + daSg('kopya') + 'Düzenin bağlantısını kopyala</button><button type="button" class="btn" data-is="duzensil">İlk düzene dön</button>' + izgaraKutu();
    } else if (G.mod === 'mac' && !G.sayac) h = W.bitti ? '<button type="button" class="btn primary" data-is="macbasla">Yeni maç</button>' : '<button type="button" class="btn primary" data-is="macbasla">Maçı başlat</button><span class="note">Süre başlayınca durmaz. Programlarını önceden hazırla.</span>';
    else {
      h = (c ? '<button type="button" class="btn kirmizi" data-is="al">Robotu durdur ve al</button>' : '<button type="button" class="btn primary" data-is="calistir">' + daSg('oynat') + (G.mod === 'mac' ? hx(P().ad) + ' ile çık' : 'Çalıştır') + '</button>') +
        (!c && W.robot && !M.evde(W) ? '<button type="button" class="btn" data-is="al">Robotu eve al' + (G.mod === 'mac' ? ' (1 jeton)' : '') + '</button>' : '') +
        (G.mod === 'ders' ? (!c && G.dSonuc && G.dSonuc.tamam && G.ders < DS.DERS.length - 1 ? '<button type="button" class="btn primary" data-ders="' + (G.ders + 1) + '">Sonraki ders</button>' : '') + '<label class="sa-sec">Hız<select data-a="hiz">' + [1, 2, 4].map(function (v) { return '<option' + (v === G.hiz ? ' selected' : '') + ' value="' + v + '">' + v + '×</option>'; }).join('') + '</select></label>' + izgaraKutu() : G.mod === 'calisma' ? '<button type="button" class="btn" data-is="bastan">Sahayı baştan kur</button><button type="button" class="btn" data-is="onkez" title="Aynı programı 10 kez, her seferinde küçük farklarla dener ve kaç kez tuttuğunu gösterir"' + (c ? ' disabled' : '') + '>10 kez dene</button>' : '<button type="button" class="btn" data-is="macbitir">Maçı bitir</button>');
      if (G.mod === 'calisma') h += '<label class="sa-sec">Hız<select data-a="hiz">' + [1, 2, 4].map(function (v) { return '<option' + (v === G.hiz ? ' selected' : '') + ' value="' + v + '">' + v + '×</option>'; }).join('') + '</select></label>' +
        '<label class="sa-sec" title="Gerçek robot her seferinde biraz farklı gider">Sapma<select data-a="sapma">' + [[0, 'Yok'], [1, 'Az'], [2, 'Çok']].map(function (v) { return '<option' + (v[0] === S.sapma ? ' selected' : '') + ' value="' + v[0] + '">' + v[1] + '</option>'; }).join('') + '</select></label>' + izgaraKutu();
    }
    $('tus').innerHTML = h;
    kap.querySelectorAll('[data-mod]').forEach(function (d) { var on = d.dataset.mod === G.mod; d.classList.toggle('on', on); d.setAttribute('aria-selected', on ? 'true' : 'false'); });
    G.tusHal = tusHal();
  }
  function izgaraKutu() { return '<label class="sa-sec kutu"><input type="checkbox" data-a="izgara"' + (G.izgara ? ' checked' : '') + '>20 cm ızgara</label>'; }
  function tusHal() { return [G.mod, G.sayac, calisiyor(), !!G.W.robot, G.W.robot && !!M.evde(G.W), G.W.bitti, S.sec, G.parca].join(); }

  function calistir() {
    if (G.mod === 'mac' && !G.sayac) return;
    var kaldi = G.mod === 'calisma' && G.W.robot && !M.evde(G.W);
    var l = programOku(); if (!l.length) { haber('Önce sağdaki "program başlayınca" bloğunun altına blok ekle.', true); return; }
    if (kaldi || G.mod === 'ders') yeniDunya(); if (G.mod === 'ders') { G.dProg = l; G.dSonuc = null; dersCiz(); }
    var h = M.cikis(G.W, P().c); if (h) { haber(h, true); return; }
    G.pr = M.program(G.W, l); G.birikim = 0; G.bildi = false; haber(kaldi ? 'Robot sahada kalmıştı, saha baştan kuruldu. Robot yola çıktı.' : 'Robot yola çıktı.'); kirli(); tusCiz();
  }
  function al() { var W = G.W; if (!W.robot) return; G.pr = null; ws.highlightBlock(null); if (M.al(W)) haber(G.mod === 'mac' ? 'Robot evin dışında alındı: 1 jeton gitti.' : 'Robot eve alındı. Maçta bu 1 jetona mal olurdu.', true); else haber('Robot evde. Yeni programla çıkabilirsin.'); kirli(); tusCiz(); altCiz(); }
  function modAc(m) { if (G.sayac && !confirmMac()) return; var ders = m === 'ders' || G.mod === 'ders'; clearTimeout(G.saklaT); sakla(); G.mod = m; G.parca = ''; kap.classList.toggle('sa-dmod', m === 'ders'); yeniDunya(); ws.highlightBlock(null); if (ders) { G.dSonuc = null; blokAc(); progCiz(); dersCiz(); }
    if (m === 'ders') { haber('Dersi oku, programı tamamla ve Çalıştır’a bas.'); tusCiz(); altCiz(); kirli(); return; }
    haber(m === 'mac' ? 'Maç 150 saniye sürer. Robot eve dönünce başka programla yeniden çıkarsın.' : m === 'duzen' ? 'Parçaları sürükleyerek kendi matındaki yerlerine taşı.' : 'Hazır. Programı çalıştır ya da bir görev seç.'); tusCiz(); altCiz(); kirli(); }
  function confirmMac() { return window.confirm('Maç sürüyor. Bitirmeden çıkarsan bu maç kaydedilmez. Çıkılsın mı?'); }
  function macBasla() { yeniDunya(); G.sayac = true; G.son = 0; G.birikim = 0; haber('Maç başladı. Programı seç ve robotu çıkar.'); tusCiz(); altCiz(); kirli(); }
  function macBitti() { var p = M.puan(G.W), g = {}; G.sayac = false; G.W.bitti = true; G.pr = null; ws.highlightBlock(null); for (var k in p.gorev) g[k] = p.gorev[k].p; S.mac.push({ t: Date.now(), toplam: p.toplam, gorev: g, jeton: p.jeton }); S.mac = S.mac.slice(-20); sakla(); haber('Maç bitti: ' + p.toplam + ' puan.'); tusCiz(); altCiz(); kirli(); }
  /* Sağlamlık: aynı program 10 ayrı sapmayla, ekransız */
  function onKez() {
    var l = programOku(); if (!l.length) { haber('Önce programına blok ekle.', true); return; }
    var say = {}, h = '', i, t = 0, sap = S.sapma || 1;
    M.GOREV.forEach(function (g) { say[g.kod] = []; });
    for (i = 0; i < 10 && !h; i++) { var W = M.dunya({ sapma: sap, tohum: 1000 + i * 37, duzen: S.duzen || undefined }); h = M.calistir(W, P().c, l); var p = M.puan(W); t += p.gorevTop; for (var k in p.gorev) say[k].push(p.gorev[k].p); }
    if (h) { haber(h, true); return; }
    var bos = M.puan(M.dunya({ duzen: S.duzen || undefined, tohum: 1 })).gorev;
    var sat = M.GOREV.filter(function (g) { return say[g.kod].some(function (v) { return v !== bos[g.kod].p; }); }).map(function (g) { var d = say[g.kod], en = M.enCok(g), tam = d.filter(function (v) { return v === en; }).length;
      return '<tr><td>' + hx(g.ad) + '</td><td>' + tam + ' / 10</td><td><span class="sa-on">' + d.map(function (v) { return '<i class="' + (v === en ? 'tam' : v > bos[g.kod].p ? 'yarim' : 'yok') + '"></i>'; }).join('') + '</span></td></tr>'; }).join('');
    G.onkez = '<div class="pkart sa-sonuc"><h2>' + hx(P().ad) + ': 10 deneme</h2>' + (sat ? '<table class="ptab"><thead><tr><th>Görev</th><th>Tam puan</th><th>Denemeler</th></tr></thead><tbody>' + sat + '</tbody></table>' : '<p>Bu program hiçbir görevin puanını değiştirmedi.</p>') +
      '<p class="note">Her denemede robot biraz farklı gider (sapma: ' + (sap === 2 ? 'çok' : 'az') + '). 10’da 8’in altındaysa duvara yaslanma, çizgiye kadar gitme ya da "başlangıç yönüne göre dön" bloğunu dene.</p></div>';
    haber('10 deneme bitti, sonuç aşağıda.'); altCiz();
  }

  /* ---------- Dersler ---------- */
  function dersAc(i) { if (calisiyor()) { haber('Robot çalışırken ders değişmez.', true); return; } clearTimeout(G.saklaT); dersSakla(); G.ders = sinir(i, 0, DS.DERS.length - 1); G.dIpucu = 0; G.dSonuc = null; G.dP = null; yeniDunya(); ws.highlightBlock(null); blokAc(); progCiz(); dersCiz(); tusCiz(); altCiz(); kirli(); haber('Ders ' + (G.ders + 1) + ': ' + dersi().ad);
    try { history.replaceState(null, '', location.pathname + '?ders=' + (G.ders + 1)); } catch (e) {} }
  function dersCiz() {
    var k = $('ders'); if (G.mod !== 'ders') { k.innerHTML = ''; return; }
    var d = dersi(), s = G.dSonuc, bitti = !!DK.bitti[d.kod], n = DS.DERS.filter(function (a) { return DK.bitti[a.kod]; }).length, tamam = s && s.tamam, son = G.ders === DS.DERS.length - 1;
    k.innerHTML = '<div class="sa-dno" role="group" aria-label="Dersler, ' + n + ' / ' + DS.DERS.length + ' bitti">' + DS.DERS.map(function (a, i) { return '<button type="button" data-ders="' + i + '" class="' + (DK.bitti[a.kod] ? 'bitti' : '') + (i === G.ders ? ' on' : '') + '"' + (i === G.ders ? ' aria-current="true"' : '') + ' aria-label="Ders ' + (i + 1) + ': ' + hx(a.ad) + (DK.bitti[a.kod] ? ', bitti' : '') + '" title="' + hx(a.ad) + '">' + (i + 1) + '</button>'; }).join('') + '</div>' +
      '<div class="sa-dk pkart"><div><small>Ders ' + d.no + ' / ' + DS.DERS.length + ' · ' + hx(d.kavram) + (bitti ? ' · bitti' : '') + '</small><h2>' + hx(d.ad) + '</h2>' + d.ne.map(function (t) { return '<p>' + hx(t) + '</p>'; }).join('') + '</div>' +
      '<div class="sa-dg"><p class="sa-dhedef"><b>Hedef:</b> ' + hx(d.gorev) + '</p><ul class="sa-dol">' + d.olcut.map(function (o, i) { var r = s ? s.l[i].ok : null; return '<li class="' + (r === null ? '' : r ? 'ok' : 'yok') + '">' + hx(o[0]) + (r === null ? '' : '<span class="sa-gizli">' + (r ? ', oldu' : ', olmadı') + '</span>') + '</li>'; }).join('') +
        (d.onkez ? '<li class="' + (s && s.on !== undefined ? s.on >= d.onkez ? 'ok' : 'yok' : '') + '">10 denemenin en az ' + d.onkez + '’inde olsun' + (s && s.on !== undefined ? ': <b>' + s.on + ' / 10</b>' : '') + '</li>' : '') + '</ul>' +
      (tamam ? '<p class="sa-dtamam" role="status"><b>Ders bitti.</b> ' + hx(d.neden) + '</p>' : '') + d.ipucu.slice(0, G.dIpucu).map(function (t, i) { return '<p class="sa-ip"><b>İpucu ' + (i + 1) + ':</b> ' + hx(t) + '</p>'; }).join('') +
      '<div class="sa-gt">' + (tamam || bitti ? (son ? '<button type="button" class="btn primary" data-mod="calisma">Görevlere geç</button>' : '<button type="button" class="btn primary" data-ders="' + (G.ders + 1) + '">Sonraki ders</button>') : '') +
        (tamam ? '' : G.dIpucu < d.ipucu.length ? '<button type="button" class="btn" data-is="dipucu">' + (G.dIpucu ? 'Bir ipucu daha' : 'İpucu ver') + '</button>' : '<button type="button" class="btn" data-is="dcoz">Çözümü aç</button>') + '<a class="btn" href="sifirdan-turnuvaya.html">Bütün yol</a></div></div></div>';
  }
  function dersBitti() { // program sonuna kadar gitti: ölçütlere bak
    var d = dersi(), l = G.dProg || [], r = DS.denetle(d, G.W, l), ok = r.every(function (a) { return a.ok; }), s = { l: r, tamam: ok };
    if (d.onkez && ok) { s.on = DS.onKez(d, l); s.tamam = s.on >= d.onkez; }
    G.dSonuc = s; if (s.tamam) { DK.bitti[d.kod] = DK.bitti[d.kod] || Date.now(); dersSakla(); haber('Oldu! ' + d.ad + ' dersini bitirdin.'); } else haber(ok ? 'Bu kez oldu ama 10 denemede ' + s.on + ' kez tuttu. Daha sağlam yap.' : 'Henüz olmadı: ' + r.filter(function (a) { return !a.ok; })[0].ad.toLocaleLowerCase('tr') + ' koşulu eksik.', true);
    dersCiz(); tusCiz();
  }

  /* ---------- Alt bölüm: görev kartları, maç sonucu, düzen ---------- */
  function altCiz() {
    var p = M.puan(G.W), h = '';
    if (G.mod === 'ders') h = ''; else if (G.mod === 'duzen') h = '<div class="pkart"><h2>Kendi sahana benzet</h2><p>Buradaki yerleşim bize aittir, yarışma matıyla aynı değildir. Kendi matında görevlerin yerini ölç, parçaları sürükle. İmlecin yeri cm olarak görünür.</p><p>Bağlantıyı öğrencilerinle paylaşırsan aynı düzen onlarda da açılır.</p></div>';
    else {
      h = (G.onkez && G.mod === 'calisma' ? G.onkez : '') + (G.mod === 'mac' && G.W.bitti ? macSonuc(p) : '');
      h += '<div class="sa-grv">' + M.GOREV.map(function (g) { var a = p.gorev[g.kod], en = M.enCok(g), acik = G.acik === g.kod, ip = G.ipucu[g.kod] || 0;
        return '<div class="sa-g' + (a.p === en ? ' tam' : a.p ? ' yarim' : '') + (acik ? ' acik' : '') + '"><button type="button" class="sa-gb" data-grv="' + g.kod + '" aria-expanded="' + acik + '"><span class="sa-no">' + g.no + '</span><span class="sa-ad"><b>' + hx(g.ad) + '</b><small>' + hx(g.beceri) + ' · ' + ['', 'Kolay', 'Orta', 'Zor'][g.zor] + '</small></span><span class="sa-p">' + a.p + '<small> / ' + en + '</small></span></button>' +
          (acik ? '<div class="sa-gi"><p>' + hx(g.ne) + '</p><ul>' + g.kosul.map(function (k, i) { return '<li' + (a.kosul[i] ? ' class="ok"' : '') + '>' + hx(k[0]) + ': <b>' + k[1] + ' puan</b>' + (k[2] ? ' (en çok ' + k[2] + ')' : '') + '</li>'; }).join('') + '</ul>' + (g.tekKosul ? '<p class="note">İkisinden yalnız biri sayılır.</p>' : '') +
            g.ipucu.slice(0, ip).map(function (t, i) { return '<p class="sa-ip"><b>İpucu ' + (i + 1) + ':</b> ' + hx(t) + '</p>'; }).join('') + '<div class="sa-gt">' + (ip < g.ipucu.length ? '<button type="button" class="btn" data-ip="' + g.kod + '">' + (ip ? 'Bir ipucu daha' : 'İpucu ver') + '</button>' : '') + (ORNEK[g.kod] ? '<button type="button" class="btn" data-orn="' + g.kod + '">Örnek programı aç</button>' : '') + '</div></div>' : '') + '</div>'; }).join('') + '</div>' + (S.mac.length ? gecmis() : '');
    }
    $('alt').innerHTML = h; G.altHal = altHal(p);
  }
  function altHal(p) { return p.toplam + '|' + M.GOREV.map(function (g) { return p.gorev[g.kod].kosul.join(','); }).join('|'); }
  function macSonuc(p) { return '<div class="pkart sa-sonuc"><h2>Maç sonucu: ' + p.toplam + ' puan</h2><table class="ptab"><tbody><tr><td>Görevler</td><td><b>' + p.gorevTop + '</b></td></tr><tr><td>Kalan ' + G.W.jeton + ' jeton</td><td><b>' + p.jeton + '</b></td></tr><tr><td>Robot denetimi (burada hep alınır)</td><td><b>' + p.denetim + '</b></td></tr></tbody></table></div>'; }
  function gecmis() { var en = Math.max.apply(null, S.mac.map(function (m) { return m.toplam; }));
    return '<div class="pkart sa-gecmis"><h2>Maçların</h2><p class="note">En iyi: <b>' + en + ' puan</b>. Son ' + S.mac.length + ' maç, yalnız bu bilgisayarda.</p><table class="ptab"><thead><tr><th>Zaman</th><th>Görev</th><th>Jeton</th><th>Toplam</th></tr></thead><tbody>' + S.mac.slice().reverse().slice(0, 8).map(function (m) { var g = 0; for (var k in m.gorev) g += +m.gorev[k] || 0; return '<tr><td>' + hx(new Date(m.t).toLocaleString('tr-TR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })) + '</td><td>' + g + '</td><td>' + m.jeton + '</td><td><b>' + m.toplam + '</b></td></tr>'; }).join('') + '</tbody></table></div>'; }

  $('bilgi').innerHTML = '<div class="sa-iki"><div class="pkart"><h2>Bu simülasyon neyi öğretir?</h2><ul><li>Yolu cm ve dereceyle planlamayı, programı parçalara bölmeyi.</li><li>Algılayıcı ve tekrar kullanmayı, aynı işi 10 kez deneyip güvenilir yapmayı.</li><li>2,5 dakikayı, çıkış sırasını ve jetonları yönetmeyi.</li></ul><h2>Neyi öğretmez?</h2><ul><li>Robotu ve aparatı yapmayı. Buradaki kol hazırdır.</li><li>Gerçek tekerlek kaymasını, pil durumunu, parçaların ağırlığını ve sıkışmasını. Buradaki “sapma” yalnız bir tahmindir.</li><li>Gerçek mattaki yerleri. Buradaki cm değerleri kendi robotunda yeniden ölçülür.</li></ul></div>' +
    '<div class="pkart"><h2>Kurallar için resmî belge</h2><p>Bu sezonda 15 görev var, burada 8’i sadeleştirilmiş olarak duruyor. 7. görevin rakip takımla alınan ek puanı burada yok. 14. görevde istasyona giren her tohum burada mata da değmiş sayılır, gerçekte bu ayrıca denenir. Puan değerleri 26 Aralık 2026’da resmî kitaptan bakıldı. Maçtan önce hep resmî belgeyi ve son güncellemeleri oku:</p><ul>' +
    '<li><a href="https://firstinspires.blob.core.windows.net/fll/challenge/2026-27/fll-challenge-bioglow-rgr.pdf" target="_blank" rel="noopener">Robot oyunu kural kitabı (İngilizce)</a></li><li><a href="https://firstinspires.blob.core.windows.net/fll/challenge/2026-27/fll-challenge-bioglow-updates.pdf" target="_blank" rel="noopener">Sezon güncellemeleri (İngilizce)</a></li><li><a href="https://www.bilimkahramanlaribulusuyor.org/sezon-dosyalari/" target="_blank" rel="noopener">Bilim Kahramanları Buluşuyor sezon dosyaları</a></li></ul>' +
    '<p class="note">Ders Atölyesi bu simülasyonu kendi çizimi ve kendi cümleleriyle hazırladı; resmî bir ürün değildir. FIRST® is a registered trademark of FIRST® (www.firstinspires.org). LEGO® is a registered trademark of the LEGO Group. FIRST® LEGO® League is a jointly held trademark of FIRST and the LEGO Group, neither of which is overseeing, involved with, or responsible for this activity, product, or service.</p></div></div>';

  /* ---------- Çizim ---------- */
  function boyut() { var w = tuval.parentNode.clientWidth, dpr = Math.min(window.devicePixelRatio || 1, 1.5); if (!w) return; var h = Math.round(w * (M.BOY + 4) / (M.EN + 4)); tuval.style.height = h + 'px'; tuval.width = Math.round(w * dpr); tuval.height = Math.round(h * dpr); olcek = tuval.width / (M.EN + 4); zemin = null; kirli(); }
  function cok(c, q) { c.beginPath(); q.forEach(function (n, i) { if (i) c.lineTo(n.x, n.y); else c.moveTo(n.x, n.y); }); c.closePath(); }
  function daire(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, 7); }
  function yuvarlak(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function yaz(c, t, x, y, b, r, h) { c.fillStyle = r || '#1f2d3d'; c.font = '700 ' + b + 'px "Segoe UI",Roboto,Arial,sans-serif'; c.textAlign = h || 'center'; c.textBaseline = 'middle'; c.fillText(t, x, y); }
  function zeminCiz() { // değişmeyen kat: mat, evler, çizgiler; ayrı tuvalde bir kez çizilir
    zemin = document.createElement('canvas'); zemin.width = tuval.width; zemin.height = tuval.height; var c = zemin.getContext('2d'); c.scale(olcek, olcek);
    c.fillStyle = '#3b2f26'; c.fillRect(0, 0, M.EN + 4, M.BOY + 4); c.translate(2, 2);
    c.fillStyle = '#f3f6ec'; c.fillRect(0, 0, M.EN, M.BOY);
    // Toprak tonları: kendi desenimiz
    var r = 7; function z() { r = (r * 48271) % 2147483647; return r / 2147483647; }
    for (var i = 0; i < 70; i++) { c.save(); c.translate(z() * M.EN, z() * M.BOY); c.rotate(z() * 6.3); c.fillStyle = ['rgba(148,178,110,.20)', 'rgba(196,181,130,.20)', 'rgba(120,168,140,.16)'][i % 3]; c.beginPath(); var b = 3 + z() * 6; c.moveTo(-b, 0); c.quadraticCurveTo(0, -b * 0.7, b, 0); c.quadraticCurveTo(0, b * 0.7, -b, 0); c.fill(); c.restore(); }
    ['sol', 'sag'].forEach(function (k) { var e = M.EV[k]; c.fillStyle = '#cfe0f5'; c.strokeStyle = '#2f6fdf'; c.lineWidth = 0.8; c.fillRect(e.x, e.y, e.w, e.h); c.strokeRect(e.x + 0.4, e.y + 0.4, e.w - 0.8, e.h - 0.8); yaz(c, k === 'sol' ? 'SOL EV' : 'SAĞ EV', e.x + e.w / 2, e.y + 4.5, 4, '#1d4f9c'); });
    c.strokeStyle = '#16181d'; c.lineWidth = 2; c.lineCap = 'butt'; M.CIZGI.forEach(function (l) { c.beginPath(); c.moveTo(l[0], l[1]); c.lineTo(l[2], l[3]); c.stroke(); });
  }
  function etiket(c, no, x, y) { daire(c, x, y, 3.1); c.fillStyle = '#0b4f8c'; c.fill(); c.lineWidth = 0.5; c.strokeStyle = '#fff'; c.stroke(); yaz(c, String(no), x, y + 0.2, 3.6, '#fff'); }
  function ciz() {
    if (!zemin) zeminCiz(); var W = G.W, c = ctx, k; c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(zemin, 0, 0); c.setTransform(olcek, 0, 0, olcek, 2 * olcek, 2 * olcek);
    if (G.izgara) { c.strokeStyle = 'rgba(11,79,140,.28)'; c.lineWidth = 0.25; for (k = 20; k < M.EN; k += 20) { c.beginPath(); c.moveTo(k, 0); c.lineTo(k, M.BOY); c.stroke(); yaz(c, String(k), k, 2.4, 3, '#0b4f8c'); } for (k = 20; k < M.BOY; k += 20) { c.beginPath(); c.moveTo(0, k); c.lineTo(M.EN, k); c.stroke(); yaz(c, String(k), 3.4, k, 3, '#0b4f8c'); } }
    var D = W.duzen, S2 = W.serbest, K = W.kayan;
    // İstasyon ve yuva (yerde)
    var i = W.istasyon; c.fillStyle = '#d9c7a3'; c.strokeStyle = '#8a6a34'; c.lineWidth = 0.9; yuvarlak(c, i.x, i.y, i.w, i.h, 3); c.fill(); c.stroke(); c.strokeStyle = 'rgba(138,106,52,.5)'; c.lineWidth = 0.4; for (k = 1; k < 4; k++) { c.beginPath(); c.moveTo(i.x + 3, i.y + k * 6); c.lineTo(i.x + i.w - 3, i.y + k * 6); c.stroke(); }
    daire(c, W.yuva.x, W.yuva.y, W.yuva.r); c.fillStyle = '#c9a26b'; c.fill(); c.lineWidth = 0.9; c.strokeStyle = '#7a5527'; c.stroke(); daire(c, W.yuva.x, W.yuva.y, 3.2); c.fillStyle = '#5b3d1a'; c.fill();
    W.tohumlar.forEach(function (t) { c.beginPath(); c.ellipse(t.x, t.y, 1.3, 0.9, 0.6, 0, 7); c.fillStyle = '#7c3f12'; c.fill(); });
    W.yaprak.forEach(function (y) { if (!y.ust) yaprak(c, y.x, y.y, 1); });
    // Kök: uzadıkça gövdeden çıkan dallar
    var kk = M.kayanYer(K.kok), kc = M.kayanCok(K.kok); c.strokeStyle = '#8b5a2b'; c.lineWidth = 1.6; c.lineCap = 'round'; [-4, 0, 4].forEach(function (y) { var a = M.nokta({ x: kk.x, y: kk.y, yon: K.kok.yon }, 3, y), bb = M.nokta({ x: kk.x, y: kk.y, yon: K.kok.yon }, 6 + K.kok.s * 0.9, y * 1.7); c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(bb.x, bb.y); c.stroke(); }); cok(c, kc); c.fillStyle = '#a9713c'; c.fill(); c.strokeStyle = '#6d4419'; c.lineWidth = 0.7; c.stroke();
    // Mantar ağı: ipler ve halka
    var mc = M.kayanYer(K.mantar), ms = W.sabit[2].cok; cok(c, ms); c.fillStyle = '#7b4aa0'; c.fill(); c.strokeStyle = '#4c2a68'; c.lineWidth = 0.7; c.stroke();
    var my = { x: D.mantar.x, y: D.mantar.y, yon: D.mantar.yon }; c.strokeStyle = '#d9b8f0'; c.lineWidth = 0.9; [-6, -2, 2, 6].forEach(function (y) { var a = M.nokta(my, -6, y), bb = M.nokta({ x: mc.x, y: mc.y, yon: my.yon }, -2, y * 0.6); c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(bb.x, bb.y); c.stroke(); });
    cok(c, M.kayanCok(K.mantar)); c.fillStyle = '#b98ad6'; c.fill(); c.strokeStyle = '#4c2a68'; c.stroke(); halkaCiz(c, M.halka(K.mantar), W.kanca === 'mantar');
    // Taş, ilk yeri, bayrak
    var tb = Object.assign({}, K.tas, { s: 0 }); c.setLineDash([1.6, 1.2]); cok(c, M.kayanCok(tb)); c.strokeStyle = '#64748b'; c.lineWidth = 0.5; c.stroke(); c.setLineDash([]); cok(c, M.kayanCok(K.tas)); c.fillStyle = '#94a3b8'; c.fill(); c.strokeStyle = '#475569'; c.lineWidth = 0.8; c.stroke(); halkaCiz(c, M.halka(K.tas), W.kanca === 'tas');
    var bn = M.nokta({ x: D.tas.x, y: D.tas.y, yon: D.tas.yon }, 0, 12); c.strokeStyle = '#334155'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(bn.x, bn.y + 4); c.lineTo(bn.x + (W.bayrak ? 7 : 0), W.bayrak ? bn.y + 4 : bn.y - 4); c.stroke(); c.fillStyle = W.bayrak ? '#15803d' : '#dc2626'; if (W.bayrak) c.fillRect(bn.x + 4, bn.y + 4, 5, 3); else c.fillRect(bn.x, bn.y - 4, 5, 3);
    // Kapak
    cok(c, W.sabit[0].cok); c.fillStyle = '#6b8f3f'; c.fill(); c.strokeStyle = '#3f5a1f'; c.lineWidth = 0.7; c.stroke(); var ky = { x: D.kapak.x, y: D.kapak.y, yon: D.kapak.yon }, kp = [M.nokta(ky, -5, -8), M.nokta(ky, W.kapak ? 3 : -1, -8), M.nokta(ky, W.kapak ? 3 : -1, 8), M.nokta(ky, -5, 8)]; cok(c, kp); c.fillStyle = W.kapak ? '#86c04a' : '#c5dba6'; c.fill(); c.stroke(); hedefCiz(c, W.sicak.kapak, W.kapak);
    // Ağaç ve baston
    var ag = W.sabit[1].cember; daire(c, ag.x, ag.y, ag.r); c.fillStyle = '#6d4419'; c.fill(); [[0, 0, 5], [3, -2, 3.4], [-3, 2, 3.4]].forEach(function (a) { daire(c, ag.x + a[0], ag.y + a[1], a[2]); c.fillStyle = 'rgba(63,130,60,.85)'; c.fill(); });
    c.strokeStyle = '#a16207'; c.lineWidth = 1.8; c.beginPath(); if (W.baston) { c.moveTo(ag.x - 8, ag.y + 6); c.lineTo(ag.x - 1, ag.y); } else { c.moveTo(D.baston.x - 3, D.baston.y); c.lineTo(D.baston.x + 5, D.baston.y); } c.stroke(); hedefCiz(c, W.sicak.baston, W.baston);
    // Direk ve bağ
    var di = D.direk; c.setLineDash([1.4, 1.2]); daire(c, di.x, di.y, 6); c.strokeStyle = '#a16207'; c.lineWidth = 0.5; c.stroke(); c.setLineDash([]); daire(c, di.x, di.y, 1.5); c.fillStyle = '#7c2d12'; c.fill(); if (W.bag) bagCiz(c, W.bag.x, W.bag.y);
    // Küçük yuvalar
    evcik(c, S2.orumcek, '#475569', '8'); evcik(c, S2.salyangoz, '#b45309', '@');
    // Karınca
    var an = S2.karinca; c.save(); c.translate(an.x, an.y); c.rotate(an.yon * Math.PI / 180); c.strokeStyle = '#3b1d0c'; c.lineWidth = 0.5; [-1.5, 0, 1.5].forEach(function (x) { c.beginPath(); c.moveTo(x, -3.4); c.lineTo(x, 3.4); c.stroke(); }); [[-2, 2], [0.4, 1.3], [2.6, 1.6]].forEach(function (a) { daire(c, a[0], 0, a[1]); c.fillStyle = '#5a2c12'; c.fill(); }); c.restore();
    W.yaprak.forEach(function (y, n) { if (y.ust) yaprak(c, an.x - Math.cos(an.yon * Math.PI / 180) * 1.1 + (n % 2 ? 1 : -1), an.y - Math.sin(an.yon * Math.PI / 180) * 1.1 + (n < 2 ? -1.1 : 1.1), 0.6); });
    // Kartı açık olan görevin yeri
    if (G.mod === 'ders' && dersi().hedef) { var he = dersi().hedef; daire(c, he.x, he.y, he.r + 1.5); c.fillStyle = 'rgba(21,128,61,.28)'; c.fill(); c.strokeStyle = '#15803d'; c.lineWidth = 0.9; c.stroke(); daire(c, he.x, he.y, 0.8); c.fillStyle = '#15803d'; c.fill(); }
    if (G.mod !== 'duzen' && G.mod !== 'ders' && G.acik) Object.keys(M.PARCA).forEach(function (k) { if (M.PARCA[k][1] !== G.acik) return; var y = k === 'karinca' ? S2.karinca : D[k], o = k === 'kapak' ? M.nokta(D[k], -7) : y; daire(c, o.x, o.y, k === 'tohum' ? 20 : k === 'orumcek' || k === 'salyangoz' || k === 'karinca' ? 7 : 13); c.strokeStyle = 'rgba(234,150,20,.9)'; c.lineWidth = 1.1; c.stroke(); });
    // Görev numaraları
    [[5, D.kok, 0, 11, -10], [3, D.tas, 0, -11, 0], [7, D.mantar, -7, 12.5, 0], [11, D.kapak, -10, 14, 0], [12, D.baston, 0, -9, 0]].forEach(function (a) { var n = M.nokta({ x: a[1].x, y: a[1].y, yon: a[1].yon }, a[2], a[3]); etiket(c, a[0], sinir(n.x, 4, M.EN - 4), sinir(n.y, 4, M.BOY - 4)); });
    etiket(c, 6, W.yuva.x, W.yuva.y - 13.5); etiket(c, 6, D.karinca.x, D.karinca.y - 7.5); etiket(c, 10, D.orumcek.x + 7.5, D.orumcek.y + 1); etiket(c, 10, D.salyangoz.x + 7.5, D.salyangoz.y); etiket(c, 12, di.x - 9, di.y); etiket(c, 14, i.x + i.w / 2, i.y - 4);
    if (G.mod === 'duzen') Object.keys(D).forEach(function (a) { var s = G.parca === a; daire(c, D[a].x, D[a].y, s ? 5 : 3.4); c.strokeStyle = s ? '#dc2626' : '#0b4f8c'; c.lineWidth = s ? 1 : 0.6; c.stroke(); if (s) { var u = M.nokta(D[a], 9); c.beginPath(); c.moveTo(D[a].x, D[a].y); c.lineTo(u.x, u.y); c.stroke(); } });
    else {
      if (W.iz.length > 1) { c.strokeStyle = 'rgba(47,111,223,.55)'; c.lineWidth = 0.9; c.lineJoin = 'round'; c.beginPath(); W.iz.forEach(function (n, j) { if (j) c.lineTo(n.x, n.y); else c.moveTo(n.x, n.y); }); c.stroke(); }
      if (W.robot && (calisiyor() || !M.evde(W))) robotCiz(c, W.robot, W, 1); else robotCiz(c, P().c, { kol: 'yukari', kolT: 0, yuk: P().c.yuk }, G.mod === 'mac' && !G.sayac ? 0.55 : 1);
    }
    if (G.cetvel) { var q = G.cetvel; c.strokeStyle = '#dc2626'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(q.a.x, q.a.y); c.lineTo(q.b.x, q.b.y); c.stroke(); daire(c, q.a.x, q.a.y, 1.2); c.fillStyle = '#dc2626'; c.fill(); }
  }
  function sinir(v, a, b) { return v < a ? a : v > b ? b : v; }
  function yaprak(c, x, y, o) { c.beginPath(); c.ellipse(x, y, 1.9 * o, 1.1 * o, 0.7, 0, 7); c.fillStyle = '#4d9a3a'; c.fill(); c.lineWidth = 0.25; c.strokeStyle = '#2f6a21'; c.stroke(); }
  function halkaCiz(c, n, tak) { daire(c, n.x, n.y, 2); c.strokeStyle = tak ? '#15803d' : '#b45309'; c.lineWidth = 1; c.stroke(); }
  function hedefCiz(c, n, tamam) { daire(c, n.x, n.y, n.r); c.setLineDash([1.2, 1]); c.strokeStyle = tamam ? '#15803d' : '#b45309'; c.lineWidth = 0.6; c.stroke(); c.setLineDash([]); }
  function bagCiz(c, x, y) { daire(c, x, y, 2); c.strokeStyle = '#be185d'; c.lineWidth = 1.1; c.stroke(); }
  function evcik(c, n, renk, tur) { c.setLineDash([1, 1]); daire(c, n.x0, n.y0, n.r + 0.6); c.strokeStyle = '#64748b'; c.lineWidth = 0.4; c.stroke(); c.setLineDash([]); daire(c, n.x, n.y, n.r); c.fillStyle = n.kaydi ? '#fecaca' : '#fff'; c.fill(); c.strokeStyle = renk; c.lineWidth = 0.8; c.stroke();
    if (tur === '8') { for (var i = 0; i < 4; i++) { var a = i * Math.PI / 4 + 0.4; c.beginPath(); c.moveTo(n.x - Math.cos(a) * 2.5, n.y - Math.sin(a) * 2.5); c.lineTo(n.x + Math.cos(a) * 2.5, n.y + Math.sin(a) * 2.5); c.lineWidth = 0.35; c.stroke(); } daire(c, n.x, n.y, 1.1); c.fillStyle = renk; c.fill(); }
    else { c.beginPath(); for (var t = 0; t < 12; t += 0.3) { var r = 0.2 + t * 0.18; c.lineTo(n.x + Math.cos(t) * r, n.y + Math.sin(t) * r); } c.lineWidth = 0.6; c.stroke(); } }
  function robotCiz(c, p, W, alfa) {
    c.save(); c.globalAlpha = alfa; c.translate(p.x, p.y); c.rotate(p.yon * Math.PI / 180);
    var on = M.ROBOT.on, ar = M.ROBOT.arka, y = M.ROBOT.yan, acik = W.kol === 'asagi' ? 1 - (W.kolT || 0) : (W.kolT || 0), u = 2 + acik * (M.ROBOT.uc - on - 2);
    c.fillStyle = 'rgba(15,27,45,.18)'; yuvarlak(c, -ar + 0.8, -y + 1, on + ar, y * 2, 2); c.fill();
    c.fillStyle = '#16181d'; yuvarlak(c, -2.8, -y, 5.6, 2.2, 0.8); c.fill(); yuvarlak(c, -2.8, y - 2.2, 5.6, 2.2, 0.8); c.fill();
    c.fillStyle = '#f8fafc'; c.strokeStyle = '#334155'; c.lineWidth = 0.6; yuvarlak(c, -ar, -y + 1.6, on + ar, y * 2 - 3.2, 1.8); c.fill(); c.stroke();
    c.fillStyle = '#2f6fdf'; yuvarlak(c, -4.6, -3, 7.4, 6, 1); c.fill(); c.fillStyle = '#dbeafe'; for (var i = 0; i < 9; i++) c.fillRect(-3 + (i % 3) * 1.7, -1.9 + Math.floor(i / 3) * 1.6, 0.8, 0.8);
    c.fillStyle = '#dc2626'; daire(c, M.ROBOT.renk, 0, 0.8); c.fill();
    c.fillStyle = acik > 0.5 ? '#b45309' : '#e08a2e'; c.strokeStyle = '#7c3a05'; c.lineWidth = 0.4; yuvarlak(c, on - 1, -M.ROBOT.ucYan, u + 1, M.ROBOT.ucYan * 2, 0.7); c.fill(); c.stroke();
    c.fillStyle = '#0f766e'; c.fillRect(on - 0.9, -4.6, 1.1, 2); c.fillRect(on - 0.9, 2.6, 1.1, 2);
    if (W.yuk === 'tohum') [[-5.4, -3.6], [-5.4, -1.2], [-5.4, 1.2], [-5.4, 3.6]].forEach(function (a) { daire(c, a[0], a[1], 0.9); c.fillStyle = '#7c3f12'; c.fill(); }); if (W.yuk === 'bag') bagCiz(c, 4.6, 3.4);
    c.restore();
  }

  /* ---------- Döngü: yalnız bir şey değişince çizer (eski bilgisayar) ---------- */
  var bekleyen = false; function kirli() { if (!bekleyen) { bekleyen = true; requestAnimationFrame(kare); } }
  function kare(t) {
    bekleyen = false; var W = G.W, suruyor = calisiyor() || G.sayac;
    if (suruyor) { var gec = G.son ? Math.min(0.25, (t - G.son) / 1000) : 0; G.son = t; G.birikim += gec * (G.sayac ? 1 : G.hiz); while (G.birikim >= M.DT) { G.birikim -= M.DT; M.adim(W, G.pr, M.DT, G.sayac); } } else G.son = 0;
    if (G.blokId !== W.blok) { G.blokId = W.blok; ws.highlightBlock(calisiyor() ? W.blok : null); }
    if (W.olay.length !== G.not) { G.not = W.olay.length; if (G.not) haber(W.olay[G.not - 1].m, /takıldı|çarptı|gitti|düştü|oynadı|bulamadı|bulunamadı|çıktı\./.test(W.olay[G.not - 1].m)); }
    if (G.pr && G.pr.bitti && !G.bildi) { G.bildi = true; ws.highlightBlock(null); if (G.mod === 'ders') dersBitti(); else if (!W.bitti && !W.olay.some(function (o) { return W.t - o.t < 0.5; })) haber(M.evde(W) ? 'Program bitti, robot evde.' : 'Program bitti, robot sahada kaldı.'); } else if (calisiyor()) G.bildi = false;
    if (G.sayac && W.bitti) { G.sayac = false; macBitti(); }
    gosterge(); ciz(); if (tusHal() !== G.tusHal) tusCiz(); if (G.mod !== 'duzen' && altHal(M.puan(W)) !== G.altHal) altCiz();
    if (calisiyor() || G.sayac) kirli();
  }
  function gosterge() { var W = G.W, p = M.puan(W), s = G.mod === 'mac' ? Math.max(0, M.SURE - W.t) : W.t, y = function (id, v) { var e = $(id); if (e.textContent !== v) e.textContent = v; };
    s = G.mod === 'mac' ? Math.ceil(s - 0.001) : Math.floor(s); y('sure', Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2)); $('sure').classList.toggle('az', G.mod === 'mac' && G.sayac && s <= 20);
    y('puan', String(G.mod === 'mac' ? p.toplam : p.gorevTop)); y('puan-ad', G.mod === 'mac' ? 'Toplam puan' : 'Görev puanı'); var j = '●●●●●●'.slice(0, W.jeton) + '○○○○○○'.slice(0, 6 - W.jeton); y('jeton', j); $('jeton').title = W.jeton + ' jeton, ' + p.jeton + ' puan'; }

  /* ---------- Saha üstünde sürükleme: robotun yeri, düzen parçaları, cetvel ---------- */
  function yer(e) { var r = tuval.getBoundingClientRect(), o = (M.EN + 4) / r.width; return { x: (e.clientX - r.left) * o - 2, y: (e.clientY - r.top) * o - 2 }; }
  function yarim(v) { return Math.round(v * 2) / 2; }
  function olcu(m) { var o = $('olcu'); o.hidden = !m; o.textContent = m || ''; }
  tuval.addEventListener('pointerdown', function (e) {
    var n = yer(e), c = P().c; G.cetvel = null;
    if (G.mod === 'duzen') { var en = 7, ad = ''; Object.keys(G.W.duzen).forEach(function (k) { var d = Math.hypot(G.W.duzen[k].x - n.x, G.W.duzen[k].y - n.y); if (d < en) { en = d; ad = k; } }); G.parca = ad; if (ad) { G.sur = { t: 'parca', dx: G.W.duzen[ad].x - n.x, dy: G.W.duzen[ad].y - n.y }; haber(M.PARCA[ad][0] + ' seçildi.'); } tusCiz(); }
    else if (G.mod !== 'ders' && !calisiyor() && Math.hypot(c.x - n.x, c.y - n.y) < 9 && !(G.W.robot && !M.evde(G.W))) G.sur = { t: 'robot', dx: c.x - n.x, dy: c.y - n.y };
    else G.sur = { t: 'cetvel', a: { x: yarim(n.x), y: yarim(n.y) } };
    if (G.sur) { try { tuval.setPointerCapture(e.pointerId); } catch (x) {} e.preventDefault(); } kirli();
  });
  tuval.addEventListener('pointermove', function (e) {
    var n = yer(e), s = G.sur; if (!s) { olcu(e.pointerType === 'mouse' && n.x >= 0 && n.y >= 0 && n.x <= M.EN && n.y <= M.BOY ? 'soldan ' + Math.round(n.x) + ', yukarıdan ' + Math.round(n.y) + ' cm' : ''); return; }
    if (s.t === 'parca') { var d = Object.assign({}, S.duzen || M.duzenBos()); d[G.parca] = { x: yarim(n.x + s.dx), y: yarim(n.y + s.dy), yon: d[G.parca].yon }; S.duzen = M.duzenDuzelt(d); yeniDunya(); olcu(M.PARCA[G.parca][0] + ': soldan ' + S.duzen[G.parca].x + ', yukarıdan ' + S.duzen[G.parca].y + ' cm'); }
    else if (s.t === 'robot') { P().c = cikisDuzelt(Object.assign({}, P().c, { x: yarim(n.x + s.dx), y: yarim(n.y + s.dy) })); olcu('soldan ' + P().c.x + ', yukarıdan ' + P().c.y + ' cm'); }
    else { G.cetvel = { a: s.a, b: { x: yarim(n.x), y: yarim(n.y) } }; var x = G.cetvel.b.x - s.a.x, y = G.cetvel.b.y - s.a.y; olcu((Math.round(Math.hypot(x, y) * 2) / 2) + ' cm (yana ' + Math.abs(x) + ', dikine ' + Math.abs(y) + ')'); }
    kirli();
  });
  function birak() { if (!G.sur) return; if (G.sur.t !== 'cetvel') { sakla(); progCiz(); } G.sur = null; kirli(); }
  tuval.addEventListener('pointerup', birak); tuval.addEventListener('pointercancel', birak); tuval.addEventListener('pointerleave', function () { if (!G.sur) olcu(''); });

  /* ---------- Tıklamalar ---------- */
  function sec(i) { S.sec = i; sakla(); blokAc(); progCiz(); tusCiz(); kirli(); }
  function ekle(p) { if (S.p.length >= EN_COK) { haber('En çok ' + EN_COK + ' program olur. Önce birini sil.', true); return false; } S.p.push(p); sec(S.p.length - 1); return true; }
  kap.addEventListener('click', function (e) {
    var d = e.target.closest('[data-is],[data-mod],[data-prog],[data-grv],[data-ip],[data-orn],[data-ders]'); if (!d || d.disabled) return; var x = d.dataset;
    if (x.mod) { if (x.mod !== G.mod) modAc(x.mod); return; }
    if (x.ders) { dersAc(+x.ders); var o = kap.querySelector('.sa-dno [data-ders="' + x.ders + '"]'); if (o) o.focus({ preventScroll: true }); return; }
    if (x.prog) { if (calisiyor()) { haber('Robot çalışırken program değişmez.', true); return; } sec(+x.prog); return; }
    if (x.grv) { G.acik = G.acik === x.grv ? '' : x.grv; altCiz(); kirli(); var g = kap.querySelector('[data-grv="' + x.grv + '"]'); if (g) g.focus({ preventScroll: true }); return; }
    if (x.ip) { G.ipucu[x.ip] = (G.ipucu[x.ip] || 0) + 1; altCiz(); return; }
    if (x.orn) { if (calisiyor()) return; if (S.duzen) haber('Örnek, ilk düzene göre yazıldı. Sahayı taşıdıysan sayıları değiştir.', true); else haber('Örnek açıldı. Çalıştır, sonra sayıları değiştirip ne olduğuna bak.'); ekle({ ad: GRV[x.orn].ad, c: Object.assign({}, ORNEK[x.orn].c), b: zincir(ORNEK[x.orn].b) }); return; }
    switch (x.is) {
      case 'calistir': calistir(); break; case 'al': al(); break; case 'bastan': G.onkez = ''; yeniDunya(); ws.highlightBlock(null); haber('Saha baştan kuruldu.'); tusCiz(); altCiz(); kirli(); break;
      case 'dipucu': G.dIpucu++; dersCiz(); break;
      case 'dersbas': case 'dcoz': if (calisiyor()) break; var dd = dersi(); DK.b[dd.kod] = dersBlok(x.is === 'dcoz' ? dd.coz : dd.b); G.dP = null; dersSakla(); G.dSonuc = null; yeniDunya(); blokAc(); dersCiz(); tusCiz(); kirli(); haber(x.is === 'dcoz' ? 'Çözüm açıldı. Çalıştır, sonra blokları sırayla oku.' : 'Program ilk hâline döndü.'); break;
      case 'onkez': onKez(); break; case 'macbasla': macBasla(); break; case 'macbitir': macBitti(); break;
      case 'yeniprog': if (!calisiyor()) ekle(yeniProgram(S.p.length + 1)); break;
      case 'silprog': if (!calisiyor() && window.confirm('"' + P().ad + '" silinsin mi?')) { S.p.splice(S.sec, 1); sec(Math.max(0, S.sec - 1)); } break;
      case 'dondur': var z = Object.assign({}, S.duzen || M.duzenBos()); z[G.parca] = Object.assign({}, z[G.parca], { yon: z[G.parca].yon + 15 }); S.duzen = M.duzenDuzelt(z); sakla(); yeniDunya(); kirli(); break;
      case 'duzensil': S.duzen = null; G.parca = ''; sakla(); yeniDunya(); haber('Saha ilk düzenine döndü.'); tusCiz(); kirli(); break;
      case 'duzenkopya': var zz = S.duzen || M.duzenBos(), u = location.href.split('#')[0] + '#duzen=' + Object.keys(zz).map(function (k) { return [k, zz[k].x, zz[k].y, zz[k].yon].join('_'); }).join('~');
        (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { haber('Bağlantı kopyalandı.'); }, function () { window.prompt('Bağlantıyı buradan kopyala:', u); }); break;
      case 'indir': var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ tur: 'gorev-sahasi', v: 1, p: S.p, duzen: S.duzen })], { type: 'application/json' })); a.download = 'gorev-sahasi.json'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000); break;
      case 'ac': $('dosya').click(); break;
    }
  });
  kap.addEventListener('change', function (e) { var a = e.target.dataset.a; if (a === 'hiz') G.hiz = +e.target.value; else if (a === 'izgara') { G.izgara = e.target.checked; kirli(); } else if (a === 'sapma') { S.sapma = +e.target.value; sakla(); G.W.sapma = S.sapma; } });
  $('dosya').addEventListener('change', function () { var f = this.files[0], ben = this; if (!f) return; if (f.size > 2e6) { haber('Bu dosya çok büyük, program dosyası değil.', true); return; }
    f.text().then(function (t) { var k = JSON.parse(t); if (!k || k.tur !== 'gorev-sahasi') throw 0; if (!window.confirm('Dosyadaki programlar açılsın mı? Ekrandaki programların yerine geçer.')) return; var y = kayitDuzelt({ p: k.p, duzen: k.duzen, sapma: S.sapma, mac: S.mac }); S = y; yeniDunya(); sec(0); altCiz(); haber('Dosya açıldı.'); }).catch(function () { haber('Bu dosya açılamadı. Görev Sahası’ndan kaydedilmiş bir dosya seç.', true); }).then(function () { ben.value = ''; }); });
  window.addEventListener('resize', boyut); if (window.ResizeObserver) new ResizeObserver(boyut).observe(tuval.parentNode);
  window.addEventListener('beforeunload', function () { sakla(); });
  /* Deneme robotu için: durumu okur, bir şeyi değiştirmez */
  window.daSahaDurum = function () { return { mod: G.mod, sayac: G.sayac, calisiyor: calisiyor(), puan: M.puan(G.W), jeton: G.W.jeton, t: G.W.t, program: programOku(), ders: G.mod === 'ders' ? { no: G.ders + 1, sonuc: G.dSonuc } : null, bitenDers: Object.keys(DK.bitti) }; };
  if (ilkDers && !gelen) { modAc('ders'); boyut(); return; }
  blokAc(); progCiz(); tusCiz(); altCiz(); haber(gelen ? 'Paylaşılan saha düzeni açıldı.' : 'Hazır. İlk program seni bekliyor: Çalıştır’a bas.'); boyut();
}
