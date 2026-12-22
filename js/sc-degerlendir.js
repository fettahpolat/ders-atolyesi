/* Scratch proje değerlendirici (elle yazıldı).
   Scratch 3 project.json'unu okur; kuklalara, dekorlara, değişkenlere ve betiklere bakıp
   1) projenin ne olduğunu (oyun, hikâye, animasyon...) ve senaryosunu tahmin eder,
   2) bilgi işlemsel düşünme boyutlarını (0-3) puanlar,
   3) öğretmen ölçütüyle 100 üzerinden puan, güçlü yönler, öneriler ve öğrenciye not taslağı üretir.
   Sonuç bir öneridir: öğretmen puanı ve notu değiştirip kaydeder (sinif.js, ogrenci.js).
   Hem tarayıcıda (window.ScDeg) hem node'da (module.exports) çalışır. */
(function (kok) {
  'use strict';

  var HAT = {
    event_whenflagclicked: 1, event_whenkeypressed: 1, event_whenthisspriteclicked: 1, event_whenstageclicked: 1,
    event_whenbackdropswitchesto: 1, event_whengreaterthan: 1, event_whenbroadcastreceived: 1,
    control_start_as_clone: 1, procedures_definition: 1, event_whentouchingobject: 1,
    videoSensing_whenMotionGreaterThan: 1, makeymakey_whenMakeyKeyPressed: 1
  };
  var VARSAYILAN_KUKLA = /^(sprite|kukla|karakter)\s*\d*$/i;
  var VARSAYILAN_DEG = /^(my variable|değişkenim|degiskenim|benim değişkenim|değişken\d*)$/i;
  var TUS = { 'space': 'boşluk', 'left arrow': 'sol ok', 'right arrow': 'sağ ok', 'up arrow': 'yukarı ok', 'down arrow': 'aşağı ok', 'any': 'herhangi bir' };
  var DOKUNMA_OZEL = { '_mouse_': 'fare imleci', '_edge_': 'kenar' };

  function tusAd(k) { k = String(k || ''); return TUS[k] || (k.length === 1 ? k.toUpperCase() : k); }
  function kirp(s, n) { s = String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; }
  function tirnak(s) { return '“' + kirp(s, 40) + '”'; }
  function liste(a, n) {
    a = a.filter(Boolean); if (n && a.length > n) a = a.slice(0, n).concat(['…']);
    if (a.length < 2) return a.join('');
    return a.slice(0, -1).join(', ') + ' ve ' + a[a.length - 1];
  }
  function benzersiz(a) { var g = {}; return a.filter(function (x) { if (g[x]) return false; g[x] = 1; return true; }); }

  /* Bir girişin (input) değeri: [1,[10,"metin"]] gibi satır içi gölge ya da blok kimliği */
  function girisMetni(bloklar, giris) {
    if (!giris) return null;
    var d = giris[1];
    if (Array.isArray(d)) return d.length > 1 ? String(d[1]) : null;
    if (typeof d === 'string' && bloklar[d]) {
      var b = bloklar[d];
      if (b.fields) { for (var f in b.fields) return String(b.fields[f][0]); }
      if (b.opcode === 'data_variable' && b.fields) return null;
    }
    return null;
  }
  function alanDeger(b, ad) { return b && b.fields && b.fields[ad] ? b.fields[ad][0] : null; }
  /* Bir menü girişinin (ör. dokunma, kılık) değeri gölge bloğun alanındadır */
  function menuDeger(bloklar, b, girisAd) {
    var g = b.inputs && b.inputs[girisAd]; if (!g) return null;
    var id = typeof g[1] === 'string' ? g[1] : null, m = id && bloklar[id];
    if (!m) return null;
    if (m.fields) { for (var f in m.fields) return m.fields[f][0]; }
    return null;
  }

  /* Bir yığının (next zinciri) blokları, iç içe alt yığınlar dahil */
  function yiginBloklari(bloklar, ilkId, sonuc, derin) {
    sonuc = sonuc || []; derin = derin || 0; if (derin > 60) return sonuc;
    var id = ilkId, adim = 0;
    while (id && bloklar[id] && adim++ < 2000) {
      var b = bloklar[id]; sonuc.push(b);
      if (b.inputs) {
        for (var g in b.inputs) {
          var v = b.inputs[g], ic = v && v[1];
          if (typeof ic === 'string' && bloklar[ic] && !bloklar[ic].shadow) yiginBloklari(bloklar, ic, sonuc, derin + 1);
          if (v && v.length > 2 && typeof v[2] === 'string' && bloklar[v[2]] && !bloklar[v[2]].shadow) yiginBloklari(bloklar, v[2], sonuc, derin + 1);
        }
      }
      id = b.next;
    }
    return sonuc;
  }
  function altYigin(bloklar, b, ad) {
    var g = b.inputs && b.inputs[ad]; return g && typeof g[1] === 'string' ? yiginBloklari(bloklar, g[1]) : [];
  }
  function kosulBloklari(bloklar, b) {
    var g = b.inputs && b.inputs.CONDITION; return g && typeof g[1] === 'string' ? yiginBloklari(bloklar, g[1]) : [];
  }

  /* Bir grup bloğun ne yaptığını kısa cümle parçalarına çevir */
  function etkiler(bloklar, liste_) {
    var e = [];
    liste_.forEach(function (b) {
      var op = b.opcode;
      if (op === 'data_changevariableby' || op === 'data_setvariableto') {
        var dn = alanDeger(b, 'VARIABLE'), sayi = girisMetni(bloklar, b.inputs && b.inputs.VALUE);
        e.push(dn ? tirnak(dn) + (op === 'data_changevariableby' ? (sayi && Number(sayi) < 0 ? ' azalıyor' : ' artıyor') : ' değişiyor') : '');
      } else if (/^looks_(say|think)/.test(op)) {
        var m = girisMetni(bloklar, b.inputs && b.inputs.MESSAGE); if (m) e.push(tirnak(m) + ' diyor');
      } else if (op === 'looks_hide') e.push('gizleniyor');
      else if (op === 'looks_show') e.push('görünüyor');
      else if (op === 'control_stop') e.push('oyun/proje duruyor');
      else if (op === 'event_broadcast' || op === 'event_broadcastandwait') {
        var h = menuDeger(bloklar, b, 'BROADCAST_INPUT'); e.push(h ? tirnak(h) + ' haberi gönderiliyor' : 'haber gönderiliyor');
      } else if (op === 'looks_switchbackdropto' || op === 'looks_nextbackdrop') e.push('dekor değişiyor');
      else if (/^sound_play/.test(op)) e.push('ses çalıyor');
      else if (op === 'control_delete_this_clone') e.push('kopya siliniyor');
      else if (op === 'control_create_clone_of') e.push('kopya oluşturuluyor');
      else if (/^motion_(goto|gotoxy|glide)/.test(op)) e.push('yer değiştiriyor');
      else if (/^motion_(move|change[xy]by|turn)/.test(op)) e.push('hareket ediyor');
      else if (/^looks_(switchcostume|nextcostume)/.test(op)) e.push('kılık değiştiriyor');
    });
    return benzersiz(e.filter(Boolean));
  }

  function analiz(proje) {
    if (typeof proje === 'string') proje = JSON.parse(proje);
    var hedefler = (proje && proje.targets) || [];
    var sahne = hedefler.find(function (t) { return t.isStage; }) || { blocks: {}, costumes: [], variables: {}, lists: {} };
    var kuklalar = hedefler.filter(function (t) { return !t.isStage; });

    var ops = {}, toplamBlok = 0, betik = 0, kopuk = 0, yorum = 0;
    var bayrakBetik = 0, hatSay = {}, sozler = [], kural = [], tusKontrol = [], kendiBlok = 0;
    var degKullanim = {}, degOkuma = {};
    var kuklaOzet = [];

    function say(op) { ops[op] = (ops[op] || 0) + 1; }
    function var_(op) { return !!ops[op]; }

    hedefler.forEach(function (t) {
      var B = t.blocks || {}, ad = t.isStage ? 'Sahne' : t.name;
      yorum += Object.keys(t.comments || {}).length;
      var ozet = { ad: ad, tus: [], dokunma: [], soz: 0, surekli: false, kopya: false };
      Object.keys(B).forEach(function (id) {
        var b = B[id];
        if (!b || Array.isArray(b) || b.shadow) { if (Array.isArray(b) && b[0] === 12) degOkuma[b[1]] = 1; return; }
        toplamBlok++; say(b.opcode);
        if (b.opcode === 'data_variable') { var vn = alanDeger(b, 'VARIABLE'); if (vn) degOkuma[vn] = 1; }
        if (b.opcode === 'data_setvariableto' || b.opcode === 'data_changevariableby') {
          var dv = alanDeger(b, 'VARIABLE'); if (dv) degKullanim[dv] = (degKullanim[dv] || 0) + 1;
        }
        if (/^looks_(say|think)/.test(b.opcode)) {
          var m = girisMetni(B, b.inputs && b.inputs.MESSAGE); if (m && sozler.length < 30) sozler.push({ kim: ad, soz: m }); ozet.soz++;
        }
        if (b.opcode === 'control_forever') ozet.surekli = true;
        if (b.opcode === 'control_start_as_clone' || b.opcode === 'control_create_clone_of') ozet.kopya = true;
        if (b.topLevel) {
          if (HAT[b.opcode]) {
            betik++;
            var k = b.opcode + '|' + (alanDeger(b, 'KEY_OPTION') || alanDeger(b, 'BROADCAST_OPTION') || alanDeger(b, 'BACKDROP') || '');
            hatSay[t.name + '|' + k] = (hatSay[t.name + '|' + k] || 0) + 1;
            hatSay['*|' + b.opcode + '|' + k.split('|')[1]] = (hatSay['*|' + b.opcode + '|' + k.split('|')[1]] || 0) + 1;
            if (b.opcode === 'event_whenflagclicked') bayrakBetik++;
            if (b.opcode === 'procedures_definition') kendiBlok++;
            var ic = yiginBloklari(B, b.next);
            if (b.opcode === 'event_whenkeypressed') {
              var et = etkiler(B, ic); var tus = tusAd(alanDeger(b, 'KEY_OPTION'));
              ozet.tus.push(tus); if (et.length) tusKontrol.push({ kim: ad, tus: tus, et: et });
            }
            if (b.opcode === 'event_whenthisspriteclicked') {
              var et2 = etkiler(B, ic); if (et2.length) kural.push(ad + ' tıklanınca ' + liste(et2, 3));
            }
            if (b.opcode === 'event_whenbroadcastreceived') {
              var et3 = etkiler(B, ic); var hb = alanDeger(b, 'BROADCAST_OPTION');
              if (et3.length && kural.length < 14) kural.push(tirnak(hb) + ' haberi gelince ' + ad + ': ' + liste(et3, 3));
            }
          } else if (b.opcode !== 'procedures_prototype') kopuk++;
        }
        // Koşullar: "eğer X'e dokunursa: puan artıyor"
        if (b.opcode === 'control_if' || b.opcode === 'control_if_else' || b.opcode === 'control_wait_until' || b.opcode === 'control_repeat_until') {
          var kb = kosulBloklari(B, b), neyi = [];
          kb.forEach(function (c) {
            if (c.opcode === 'sensing_touchingobject') {
              var ob = menuDeger(B, c, 'TOUCHINGOBJECTMENU'); ob = DOKUNMA_OZEL[ob] || ob;
              if (ob) { neyi.push(tirnak(ob) + ' nesnesine dokununca'); ozet.dokunma.push(ob); }
            } else if (c.opcode === 'sensing_touchingcolor' || c.opcode === 'sensing_coloristouchingcolor') neyi.push('bir renge dokununca');
            else if (c.opcode === 'sensing_keypressed') { var kt = tusAd(menuDeger(B, c, 'KEY_OPTION')); neyi.push(kt + ' tuşuna basılınca'); ozet.tus.push(kt); }
            else if (c.opcode === 'sensing_mousedown') neyi.push('fareye tıklanınca');
            else if (/^operator_(gt|lt|equals)$/.test(c.opcode)) {
              var dd = kb.filter(function (x) { return x.opcode === 'data_variable'; }).map(function (x) { return alanDeger(x, 'VARIABLE'); });
              var ham = [c.inputs && c.inputs.OPERAND1, c.inputs && c.inputs.OPERAND2].map(function (g) { return g && g.length > 2 && Array.isArray(g[1]) && g[1][0] === 12 ? g[1][1] : null; })
                .concat([c.inputs && c.inputs.OPERAND1, c.inputs && c.inputs.OPERAND2].map(function (g) { return g && Array.isArray(g[1]) && g[1][0] === 12 ? g[1][1] : null; }));
              dd = benzersiz(dd.concat(ham.filter(Boolean)));
              if (dd.length) neyi.push(liste(dd.map(tirnak)) + ' belli bir değere gelince');
              else if (kb.some(function (x) { return x.opcode === 'sensing_answer'; })) neyi.push('cevap kontrol edilince');
            }
          });
          if (neyi.length) {
            var et4 = etkiler(B, altYigin(B, b, 'SUBSTACK'));
            if (b.opcode === 'control_wait_until' || b.opcode === 'control_repeat_until') et4 = etkiler(B, yiginBloklari(B, b.next)).slice(0, 3);
            if (et4.length && kural.length < 14) kural.push(ad + ', ' + benzersiz(neyi).slice(0, 2).join(' ya da ') + ' ' + liste(et4, 3));
          }
        }
      });
      if (!t.isStage) kuklaOzet.push(ozet);
    });

    var degiskenler = [], listeler = [];
    hedefler.forEach(function (t) {
      Object.keys(t.variables || {}).forEach(function (k) { var v = t.variables[k]; if (v && v[0] != null) degiskenler.push(String(v[0])); });
      Object.keys(t.lists || {}).forEach(function (k) { var v = t.lists[k]; if (v && v[0] != null) listeler.push(String(v[0])); });
    });
    degiskenler = benzersiz(degiskenler); listeler = benzersiz(listeler);
    var kullanilanDeg = degiskenler.filter(function (d) { return degKullanim[d]; });
    var anlamliDeg = kullanilanDeg.filter(function (d) { return !VARSAYILAN_DEG.test(d.trim()); });
    var dekorlar = (sahne.costumes || []).map(function (c) { return c.name; });
    var kuklaAdlari = kuklalar.map(function (k) { return k.name; });
    var adiDegismemis = kuklaAdlari.filter(function (a) { return VARSAYILAN_KUKLA.test(String(a).trim()); });
    var kilikSay = kuklalar.reduce(function (n, k) { return n + (k.costumes || []).length; }, 0);
    var sesSay = hedefler.reduce(function (n, k) { return n + (k.sounds || []).length; }, 0);
    var uzantilar = proje.extensions || [];

    function herhangi(re) { return Object.keys(ops).some(function (o) { return re.test(o); }); }
    var etkilesim = {
      tus: var_('event_whenkeypressed') || var_('sensing_keypressed'),
      tik: var_('event_whenthisspriteclicked') || var_('event_whenstageclicked') || var_('sensing_mousedown'),
      fare: var_('motion_goto') && JSON.stringify(proje).indexOf('_mouse_') >= 0 || var_('sensing_mousex') || var_('sensing_mousey'),
      soru: var_('sensing_askandwait'),
      ses: var_('sensing_loudness') || uzantilar.indexOf('videoSensing') >= 0
    };
    var etkSay = Object.keys(etkilesim).filter(function (k) { return etkilesim[k]; }).length;

    /* ---- Bilgi işlemsel düşünme boyutları (0-3) ---- */
    var boyut = {};
    boyut.akis = var_('control_repeat_until') || var_('control_wait_until') ? 3 : (var_('control_repeat') || var_('control_forever')) ? 2 : toplamBlok >= 2 ? 1 : 0;
    boyut.veri = listeler.length && herhangi(/^data_(add|delete|insert|replace)/) ? 3 : kullanilanDeg.length ? 2 : herhangi(/^(motion|looks)_/) ? 1 : 0;
    boyut.mantik = herhangi(/^operator_(and|or|not)$/) ? 3 : var_('control_if_else') ? 2 : var_('control_if') ? 1 : 0;
    boyut.etkilesim = (etkilesim.ses || (etkilesim.soru && etkSay >= 2)) ? 3 : (etkilesim.tus || etkilesim.tik || etkilesim.soru || etkilesim.fare) ? 2 : var_('event_whenflagclicked') ? 1 : 0;
    var aynHat = function (re) { return Object.keys(hatSay).some(function (k) { return k.indexOf('*|') !== 0 && re.test(k) && hatSay[k] > 1; }); };
    var bayrakCok = Object.keys(hatSay).filter(function (k) { return k.indexOf('*|event_whenflagclicked') === 0; }).reduce(function (n, k) { return n + hatSay[k]; }, 0) >= 2;
    boyut.paralellik = (var_('control_start_as_clone') || aynHat(/event_whenbroadcastreceived|event_whenbackdropswitchesto|event_whengreaterthan/) ||
      Object.keys(hatSay).some(function (k) { return /^\*\|event_whenbroadcastreceived/.test(k) && hatSay[k] > 1; })) ? 3 :
      (aynHat(/event_whenkeypressed|event_whenthisspriteclicked/)) ? 2 : bayrakCok ? 1 : 0;
    boyut.senkron = (var_('control_wait_until') || var_('event_whenbackdropswitchesto') || var_('event_broadcastandwait')) ? 3 :
      ((var_('event_broadcast') && var_('event_whenbroadcastreceived')) || var_('control_stop')) ? 2 : var_('control_wait') ? 1 : 0;
    boyut.soyutlama = var_('control_start_as_clone') && var_('control_create_clone_of') ? 3 : kendiBlok ? 2 : (betik >= 2 && kuklalar.length >= 1) ? 1 : 0;
    var btToplam = Object.keys(boyut).reduce(function (n, k) { return n + boyut[k]; }, 0);

    /* ---- Proje türü ---- */
    var puanDeg = anlamliDeg.filter(function (d) { return /puan|skor|score|point|can|hayat|live|süre|sure|zaman|time|seviye|level|altın|altin|coin/i.test(d); });
    var tur = 'karisik', isaret = {
      oyun: (etkilesim.tus || etkilesim.fare || etkilesim.tik ? 3 : 0) + (var_('sensing_touchingobject') || var_('sensing_touchingcolor') ? 3 : 0) + (puanDeg.length ? 3 : kullanilanDeg.length ? 1 : 0) + (var_('operator_random') ? 1 : 0) + (var_('control_stop') ? 1 : 0),
      hikaye: (sozler.length >= 3 ? 4 : sozler.length ? 2 : 0) + (dekorlar.length >= 2 && (var_('looks_switchbackdropto') || var_('looks_nextbackdrop')) ? 2 : 0) + (var_('event_broadcast') ? 1 : 0) + (kuklalar.filter(function (k) { return kuklaOzet.find(function (o) { return o.ad === k.name && o.soz; }); }).length >= 2 ? 2 : 0),
      bilgi: (etkilesim.soru ? 5 : 0) + (var_('sensing_answer') && var_('control_if_else') ? 3 : 0),
      cizim: herhangi(/^pen_/) ? 6 : 0,
      muzik: (herhangi(/^music_/) ? 5 : 0) + (herhangi(/^sound_play/) && (ops['sound_playuntildone'] || 0) + (ops['sound_play'] || 0) >= 4 ? 2 : 0),
      animasyon: (herhangi(/^looks_(nextcostume|switchcostume)/) ? 2 : 0) + (var_('control_forever') || var_('control_repeat') ? 2 : 0) + (herhangi(/^motion_glide/) ? 2 : 0) + (etkilesim.tus || etkilesim.tik ? 0 : 1)
    };
    var enIyi = Object.keys(isaret).sort(function (a, b) { return isaret[b] - isaret[a]; })[0];
    if (toplamBlok < 3) tur = 'bos';
    else if (isaret[enIyi] >= 3) tur = enIyi;
    var TUR_AD = { oyun: 'oyun', hikaye: 'hikâye / canlandırma', bilgi: 'bilgi yarışması (soru-cevap)', cizim: 'çizim (kalem) projesi', muzik: 'müzik projesi', animasyon: 'animasyon', karisik: 'serbest proje', bos: 'yeni başlanmış proje' };

    /* ---- Senaryo (betiklere bakarak tahmin) ---- */
    var cumle = [];
    if (tur === 'bos') cumle.push('Projede henüz çok az blok var; ne yapılmak istendiği betiklerden anlaşılamıyor.');
    else {
      cumle.push('Bu proje bir ' + TUR_AD[tur] + ' gibi görünüyor.');
      if (kuklaAdlari.length) cumle.push('Sahnede ' + kuklaAdlari.length + ' kukla var: ' + liste(kuklaAdlari.map(tirnak), 6) + '.');
      if (dekorlar.length > 1) cumle.push(dekorlar.length + ' dekor kullanılmış (' + liste(dekorlar.map(tirnak), 4) + ')' + (var_('looks_switchbackdropto') || var_('looks_nextbackdrop') ? ' ve proje sırasında dekor değişiyor.' : '.'));
      var tusGrup = {};
      tusKontrol.forEach(function (x) { (tusGrup[x.kim] = tusGrup[x.kim] || { tus: [], et: [] }); tusGrup[x.kim].tus.push(x.tus); tusGrup[x.kim].et = benzersiz(tusGrup[x.kim].et.concat(x.et)); });
      kuklaOzet.forEach(function (o) {
        var kt = benzersiz(o.tus);
        if (kt.length && !tusGrup[o.ad]) tusGrup[o.ad] = { tus: kt, et: ['hareket ediyor'] };
      });
      Object.keys(tusGrup).slice(0, 3).forEach(function (k) {
        var tl = benzersiz(tusGrup[k].tus);
        cumle.push('Oyuncu ' + liste(tl, 4) + (tl.length > 1 ? ' tuşlarıyla ' : ' tuşuyla ') + tirnak(k) + ' kuklasını yönetiyor (' + liste(tusGrup[k].et, 2) + ').');
      });
      kural.slice(0, 5).forEach(function (r) { cumle.push(r.charAt(0).toUpperCase() + r.slice(1) + '.'); });
      if (anlamliDeg.length) cumle.push('Değişkenler: ' + liste(anlamliDeg.map(tirnak), 5) + (puanDeg.length ? '; ' + liste(puanDeg.map(tirnak), 3) + ' oyunun puan/süre takibi için kullanılıyor gibi.' : '.'));
      if (sozler.length) cumle.push('Konuşmalardan: ' + sozler.slice(0, 3).map(function (s) { return s.kim + ' ' + tirnak(s.soz); }).join(', ') + '.');
      if (var_('control_create_clone_of')) cumle.push('Kopyalar (klon) oluşturuluyor; aynı nesneden birden çok kez sahneye çıkıyor.');
      if (var_('control_stop') || var_('looks_switchbackdropto')) {
        var bitis = kural.filter(function (r) { return /duruyor|dekor değişiyor/.test(r); });
        if (bitis.length && kural.slice(0, 5).indexOf(bitis[0]) < 0) cumle.push('Bitiş: ' + bitis[0] + '.');
      }
    }

    /* ---- Öğretmen ölçütü (100) ---- */
    var olcut = [];
    function ekle(ad, en, puan, aciklama) { olcut.push({ ad: ad, en: en, puan: Math.max(0, Math.min(en, Math.round(puan))), aciklama: aciklama }); }
    ekle('Kodlama becerisi (döngü, koşul, olay, paralellik...)', 40, btToplam / 21 * 40, btToplam + '/21 boyut puanı');

    var kp = 0, kAcik = [];
    if (kuklalar.length >= 2) { kp += 4; kAcik.push(kuklalar.length + ' kukla'); } else if (kuklalar.length === 1) kp += 2;
    if (dekorlar.length >= 2) { kp += 3; kAcik.push(dekorlar.length + ' dekor'); } else if (dekorlar.length === 1 && !/^(backdrop|dekor)\d*$/i.test(dekorlar[0] || '')) kp += 1;
    if (herhangi(/^looks_(nextcostume|switchcostume)/) && kilikSay > kuklalar.length) { kp += 3; kAcik.push('kılık animasyonu'); }
    if (var_('looks_switchbackdropto') || var_('looks_nextbackdrop')) { kp += 2; kAcik.push('dekor geçişi'); }
    if (sesSay && herhangi(/^sound_play/)) { kp += 3; kAcik.push('ses'); }
    ekle('Kuklalar, dekorlar ve sesler', 15, kp, kAcik.length ? liste(kAcik) : 'tek kukla, hazır görünüm');

    var dp = 0, dAcik = [];
    if (kullanilanDeg.length) { dp += 4; dAcik.push(kullanilanDeg.length + ' değişken kullanılıyor'); }
    if (anlamliDeg.length && anlamliDeg.length === kullanilanDeg.length) { dp += 2; dAcik.push('adları anlamlı'); }
    var okunan = kullanilanDeg.filter(function (d) { return degOkuma[d]; });
    if (okunan.length) { dp += 2; dAcik.push('koşulda/hesapta okunuyor'); }
    if (listeler.length) { dp += 2; dAcik.push('liste var'); }
    ekle('Değişkenler ve veri', 10, dp, dAcik.length ? liste(dAcik) : 'değişken yok');

    var sp = 0, sAcik = [];
    var baslangic = bayrakBetik > 0 && (var_('data_setvariableto') || herhangi(/^motion_(goto|gotoxy)$/) || var_('looks_show') || var_('looks_switchbackdropto'));
    if (tur === 'oyun') {
      if (etkilesim.tus || etkilesim.fare || etkilesim.tik) { sp += 4; sAcik.push('oyuncu kontrolü'); }
      if (var_('sensing_touchingobject') || var_('sensing_touchingcolor')) { sp += 4; sAcik.push('çarpışma/dokunma'); }
      if (puanDeg.length) { sp += 4; sAcik.push('puan/süre/can'); }
      if (var_('control_stop') || var_('looks_switchbackdropto') || sozler.some(function (s) { return /kazan|kaybet|bitti|tebrik|game over|oyun bitti/i.test(s.soz); })) { sp += 4; sAcik.push('oyun sonu'); }
      if (baslangic) { sp += 4; sAcik.push('başlangıç ayarı'); }
    } else if (tur === 'hikaye') {
      var konusan = kuklaOzet.filter(function (o) { return o.soz; }).length;
      if (konusan >= 2) { sp += 5; sAcik.push(konusan + ' karakter konuşuyor'); } else if (konusan) sp += 2;
      if (sozler.length >= 4) { sp += 4; sAcik.push(sozler.length + ' konuşma'); } else if (sozler.length) sp += 2;
      if (var_('looks_switchbackdropto') || var_('looks_nextbackdrop')) { sp += 4; sAcik.push('sahne geçişi'); }
      if (var_('event_broadcast') || var_('control_wait')) { sp += 4; sAcik.push('sıralama/zamanlama'); }
      if (baslangic) { sp += 3; sAcik.push('başlangıç ayarı'); }
    } else if (tur === 'bilgi') {
      var soruS = ops.sensing_askandwait || 0;
      if (soruS >= 3) { sp += 6; sAcik.push(soruS + ' soru'); } else sp += soruS * 2;
      if (var_('control_if_else')) { sp += 5; sAcik.push('doğru/yanlış kontrolü'); }
      if (puanDeg.length || kullanilanDeg.length) { sp += 5; sAcik.push('puan tutuluyor'); }
      if (baslangic) { sp += 4; sAcik.push('başlangıç ayarı'); }
    } else if (tur === 'bos') {
      sp += Math.min(5, toplamBlok);
    } else {
      if (betik >= 3) { sp += 6; sAcik.push(betik + ' betik'); } else sp += betik * 2;
      if (etkSay) { sp += 4; sAcik.push('etkileşim'); }
      if (var_('control_forever') || var_('control_repeat')) { sp += 4; sAcik.push('süreklilik'); }
      if (herhangi(/^(pen|music)_/) || herhangi(/^looks_(nextcostume|switchcostume)/)) { sp += 3; sAcik.push(tur === 'cizim' ? 'kalem' : tur === 'muzik' ? 'müzik' : 'hareket/animasyon'); }
      if (baslangic) { sp += 3; sAcik.push('başlangıç ayarı'); }
    }
    ekle('Senaryo bütünlüğü (' + TUR_AD[tur] + ')', 20, sp, sAcik.length ? liste(sAcik) : 'senaryo öğeleri az');

    var op_ = 0, oAcik = [];
    if (!kopuk && toplamBlok) { op_ += 4; oAcik.push('boşta blok yok'); } else if (kopuk <= 2 && toplamBlok) op_ += 2;
    if (kuklaAdlari.length && !adiDegismemis.length) { op_ += 3; oAcik.push('kukla adları verilmiş'); }
    if (!degiskenler.some(function (d) { return VARSAYILAN_DEG.test(d.trim()); })) op_ += 2;
    if (yorum) { op_ += 2; oAcik.push(yorum + ' açıklama notu'); }
    if (baslangic) op_ += 2;
    if (toplamBlok >= 25) { op_ += 2; oAcik.push(toplamBlok + ' blok'); } else if (toplamBlok >= 10) op_ += 1;
    ekle('Düzen ve özen', 15, op_, oAcik.length ? liste(oAcik) : 'düzenlenebilir');

    var toplam = olcut.reduce(function (n, o) { return n + o.puan; }, 0);
    var seviye = toplam >= 70 ? 3 : toplam >= 40 ? 2 : 1;

    /* ---- Güçlü yönler ve öneriler ---- */
    var guclu = [], oneri = [];
    if (boyut.akis >= 2) guclu.push('Döngüleri kullanmış'); else oneri.push('Tekrarlanan işler için “sürekli tekrarla” ya da “tekrarla” döngüsü kullan');
    if (boyut.mantik >= 2) guclu.push('Koşullarla karar verdiriyor'); else if (boyut.mantik === 1) oneri.push('“eğer … değilse” bloğuyla iki farklı durumu yönet'); else oneri.push('“eğer” bloğuyla projeye karar verme ekle');
    if (kullanilanDeg.length) guclu.push('Değişken kullanmış' + (anlamliDeg.length ? ' (' + liste(anlamliDeg.map(tirnak), 3) + ')' : '')); else oneri.push(tur === 'oyun' ? 'Puanı tutmak için bir “puan” değişkeni oluştur' : 'Bir değişkenle sayı tut (ör. puan, süre, sayaç)');
    if (anlamliDeg.length < kullanilanDeg.length) oneri.push('Değişkenlere ne işe yaradığını anlatan adlar ver');
    if (etkSay >= 2) guclu.push('Kullanıcıyla etkileşimi zengin'); else if (etkSay === 0 && tur !== 'hikaye' && tur !== 'animasyon') oneri.push('Tuş ya da tıklama ile kullanıcıyı projeye kat');
    if (boyut.senkron >= 2) guclu.push('Haber gönder/al ile kuklaları birbirine bağlamış'); else if (kuklalar.length >= 2) oneri.push('Kuklaları “haber gönder / haberi alınca” ile birlikte çalıştır');
    if (boyut.soyutlama >= 2) guclu.push(var_('control_create_clone_of') ? 'Kopya (klon) kullanmış' : 'Kendi bloğunu yapmış');
    if (tur === 'oyun' && !(var_('control_stop') || var_('looks_switchbackdropto'))) oneri.push('Oyuna kazanma ya da kaybetme sonu ekle');
    if (!baslangic && toplamBlok > 5) oneri.push('Yeşil bayrağa basınca kuklaların yerini ve değişkenleri başa al');
    if (kopuk) oneri.push(kopuk + ' boşta duran blok yığınını sil ya da bir olaya bağla');
    if (adiDegismemis.length) oneri.push('Kuklalara ad ver (' + liste(adiDegismemis.map(tirnak), 3) + ' yerine)');
    if (dekorlar.length < 2 && tur !== 'bos') oneri.push('İkinci bir dekor ekleyip geçiş yap');

    /* Öğrenciye not taslağı (öğretmen düzeltebilir, en çok 500 karakter) */
    function kucuk(x) { return x.charAt(0).toLocaleLowerCase('tr') + x.slice(1); }
    var not = (guclu.length ? 'Projende ' + liste(guclu.slice(0, 2).map(function (g) { return kucuk(g).replace(/kullanmış/, 'kullanman').replace(/bağlamış/, 'bağlaman').replace(/yapmış/, 'yapman').replace(/verdiriyor/, 'verdirmen').replace(/zengin$/, 'zengin olması'); })) + ' çok güzel. ' : 'Projeye başlaman güzel. ') +
      (oneri.length ? 'Bir sonraki adımda: ' + oneri.slice(0, 2).join('; ').replace(/^./, function (c) { return c.toLowerCase(); }) + '.' : 'Böyle devam!');
    not = kirp('Puan ' + toplam + '/100. ' + not, 500);

    return {
      tur: tur, turAd: TUR_AD[tur], senaryo: cumle,
      boyut: boyut, btToplam: btToplam, olcut: olcut, toplam: toplam, seviye: seviye,
      guclu: guclu.slice(0, 5), oneri: oneri.slice(0, 5), not: not,
      istatistik: { kukla: kuklalar.length, dekor: dekorlar.length, blok: toplamBlok, betik: betik, degisken: degiskenler.length, liste: listeler.length, ses: sesSay, kilik: kilikSay, kopuk: kopuk }
    };
  }

  var BOYUT_AD = { akis: 'Akış kontrolü', veri: 'Veri', mantik: 'Mantık', etkilesim: 'Etkileşim', paralellik: 'Paralellik', senkron: 'Eş zamanlama', soyutlama: 'Soyutlama' };
  var api = { analiz: analiz, BOYUT_AD: BOYUT_AD };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else kok.ScDeg = api;
})(typeof window !== 'undefined' ? window : this);
