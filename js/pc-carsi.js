/* Ders Atölyesi · PolatCraft: Çarşı Kasabası, ev arsaları ve arkadaşla buluşma (docs/MIMARI.md 6.58.4; SQL 73)
   PCCarsi(A): oyunun içinde kurulur. Arsa: kişi başına bir tane; sınıfta pc_arsa'da durur ve sunucu korur, tek başına bu tarayıcıda.
   Çağrı: 7 "Meydanda buluşalım" ve 8 "Yanıma gelin" işaretleri bütün dünyalarda görünür, "Git" ile gidilir. */
function PCCarsi(A) {
  'use strict';
  var K = PCKural, O = A.O, P = A.P, X = A.X, hx = A.hx, haber = A.haber, nota = A.nota, C = {}, et = {}, cagriEl = A.kap.querySelector('.pc-cagri'), cagri = null, cagSaat = 0, sonG = {}, mesgul = false;
  O.arsa = {};
  function burada() { return O.dunya === PC.KASABA; }
  function benimki() { return Object.keys(O.arsa).map(Number).filter(function (n) { return O.arsa[n].benim; })[0] || 0; }
  C.benimki = benimki; C.arsalar = function (l) { O.arsa = {}; (l || []).forEach(function (a) { O.arsa[a[0]] = { ad: a[1], ortak: !!a[2], benim: a[3] === O.no }; }); }; // [no, ad, ortak, oyuncu no]
  /* '' ise değiştirilebilir, değilse neden */
  C.yasak = function (x, z) {
    if (!burada()) return ''; var n = PC.arsaNo(x, z); if (!n) return ''; if (n < 0) return 'Burası herkesin yeri, değiştirilemez.'; if (A.ag.tur !== 'ogrenci') return ''; var a = O.arsa[n];
    return !a ? (benimki() ? PC.arsa(n).ad + ' arsası boş. Senin arsan ' + PC.arsa(benimki()).ad + '.' : 'Bu arsa boş. Almak için Buluş düğmesine bas.') : a.benim || a.ortak ? '' : 'Bu arsa ' + a.ad.split(' ')[0] + ' arkadaşının.';
  };

  /* ---------- dükkâncılar */
  C.dukkancilar = function (sa) {
    if (!burada() || Math.max(Math.abs(P.x), Math.abs(P.z)) > 110) return []; return PC.DUKKAN.map(function (d, i) { var x = d[0] + 0.5, z = d[1] + d[2] * 0.6 + 0.5, u = Math.hypot(x - P.x, z - P.z); return { no: 'd' + i, k: d[3], r: d[3], x: x, y: PC.ORTA + 1, z: z, yon: u < 7 ? Math.atan2(x - P.x, z - P.z) : d[2] > 0 ? 3.1416 : 0, t: sa + i * 3, h: 0.02 }; });
  };
  C.ustaMi = function () { return burada() && PC.DUKKAN.some(function (d) { return (d[3] === 2 || d[3] === 3) && Math.hypot(d[0] - P.x, d[1] - P.z) < 6.5; }); }; // Marangozun ve Demircinin yanında çalışma masası vardır
  function yaz(k, x, y, z, m, uz) { var e = et[k] = et[k] || { isaretli: false }; e.gor = 1; A.etiket(e, x, y, z, m, uz); }
  C.kare = function () { // yazılar: dükkân adları, arsa sahipleri, oyun alanı
    Object.keys(et).forEach(function (k) { et[k].gor = 0; });
    if (burada() && O.hazir) {
      if (Math.max(Math.abs(P.x), Math.abs(P.z)) < 60) { PC.DUKKAN.forEach(function (d, i) { yaz('d' + i, d[0] + 0.5, PC.ORTA + 5.9, d[1] + d[2] * 4 + 0.5, K.KOYLU[d[3]].ad, 42); }); yaz('alan', 18.5, PC.ORTA + 3.4, 1, 'Oyun alanı', 34); }
      PC.ARSALAR.map(function (n) { var a = PC.arsa(n); return [n, a, Math.hypot(a.x + 7 - P.x, a.z + 7 - P.z)]; }).filter(function (q) { return q[2] < 30; }).sort(function (a, b) { return a[2] - b[2]; }).slice(0, 5).forEach(function (q) { var a = O.arsa[q[0]], n = q[1]; yaz('a' + q[0], n.x + 7, PC.ORTA + 3.2, n.z + 7, n.ad + ' · ' + (a ? a.benim ? 'senin arsan' : a.ad.split(' ')[0] + (a.ortak ? ', birlikte' : '') : 'boş arsa'), 32); });
    }
    Object.keys(et).forEach(function (k) { if (!et[k].gor && et[k].et) { et[k].et.remove(); delete et[k]; } });
    if (cagri && Date.now() > cagri.son) kapa();
  };

  /* ---------- arsa al, bırak, birlikte kur */
  function iste(is, no, ortak) {
    if (mesgul) return; if (A.ag.tur === 'yerel') { var Y = A.yerel(); if (is === 'al') Y.arsa = { no: no, ortak: false }; else if (is === 'birak') Y.arsa = null; A.yerelSakla(); C.yerelAc(Y); if (is === 'al') aldi(no); A.panel('bulus'); return; }
    mesgul = true; A.pc('arsa', { p_is: is, p_arsa: no, p_ortak: !!ortak }).then(function (r) { mesgul = false; C.arsalar(r); if (is === 'al') aldi(no); A.panel('bulus'); }, function (e) { mesgul = false; haber(A.hata(e), 4); if (/az önce/.test(e.message || '')) A.pc('arsa', { p_is: 'bak', p_arsa: 0, p_ortak: false }).then(C.arsalar, function () {}); });
  }
  function aldi(no) { X.basari('evsahibi'); [523, 659, 784].forEach(function (f, i) { nota(f, i * 0.1, 0.25, 0.09); }); haber(PC.arsa(no).ad + ' arsası senin. Evini kur!', 4); }
  C.yerelAc = function (Y) { O.arsa = {}; if (Y && Y.arsa) O.arsa[Y.arsa.no] = { ad: 'Sen', ortak: false, benim: true }; };
  function bos() { // durduğun boş arsa, yoksa çarşıya en yakın boş arsa
    var n = burada() ? PC.arsaNo(Math.floor(P.x), Math.floor(P.z)) : 0; if (n > 0 && !O.arsa[n]) return n; var x = burada() ? P.x : 0, z = burada() ? P.z : 0;
    return PC.ARSALAR.filter(function (k) { return !O.arsa[k]; }).map(function (k) { var a = PC.arsa(k); return [k, Math.hypot(a.x + 7 - x, a.z + 7 - z)]; }).sort(function (a, b) { return a[1] - b[1]; }).map(function (a) { return a[0]; })[0] || 0;
  }
  C.arsamaGit = function () { var n = benimki(), a = n && PC.arsa(n); if (a) A.git({ dunya: PC.KASABA, x: a.x + 7, y: PC.ORTA + 1, z: a.z + (a.z < 0 ? 15.5 : -1.5), yon: a.z < 0 ? 0 : 3.1416 }); };
  C.meydanaGit = function () { A.git({ dunya: PC.KASABA, x: (Math.random() - 0.5) * 6, y: PC.ORTA + 1, z: 7 + Math.random() * 3, yon: 0 }); };

  /* ---------- çağrı: 7 meydan, 8 yanıma */
  C.cagriGeldi = function (l) { l.forEach(function (c) { var k = c[0] + ':' + c[7]; if (sonG[k]) return; sonG[k] = 1; cagri = { ad: String(c[1]).split(' ')[0], tur: c[2], dunya: c[3], x: c[4], y: c[5], z: c[6], son: Date.now() + 25000 }; nota(660, 0, 0.14, 0.09); nota(880, 0.15, 0.2, 0.09); cagriEl.hidden = false; cagriEl.innerHTML = '<span><b>' + hx(cagri.ad) + '</b> ' + (c[2] === 7 ? 'meydanda buluşalım diyor.' : 'seni yanına çağırıyor.') + '</span><button type="button" data-cg="git">Git <kbd>' + hx(A.tus.ad('git')) + '</kbd></button><button type="button" data-cg="kapat" aria-label="Kapat">✕</button>'; }); };
  function kapa() { cagri = null; cagriEl.hidden = true; cagriEl.innerHTML = ''; }
  C.cagriyaGit = function () { if (!cagri) return haber('Şu an seni çağıran yok.', 1.5); var c = cagri; kapa(); if (c.tur === 7) return C.meydanaGit(); A.git({ dunya: c.dunya, x: c.x + 1, y: c.y + 0.1, z: c.z + 1 }); };
  cagriEl.addEventListener('click', function (e) { var b = e.target.closest('[data-cg]'); if (b) b.dataset.cg === 'git' ? C.cagriyaGit() : kapa(); });

  /* ---------- Buluş panosu */
  C.panelAdi = { bulus: function () { return 'Buluş'; } };
  C.panelHtml = {
    bulus: function () {
      var y = A.ag.tur === 'yerel', n = benimki(), a = n && PC.arsa(n), b = n ? 0 : bos(), h = '<div class="pc-mn"><button type="button" class="ana" data-is="c-meydan">Çarşı meydanına git</button><button type="button" data-is="ev"' + (A.evVar() ? '' : ' disabled') + '>Evime git</button>' + (y ? '' : '<button type="button" data-is="isaret" data-n="7">Meydanda buluşalım!</button><button type="button" data-is="isaret" data-n="8">Yanıma gelin!</button>') + '</div>';
      if (A.ag.tur !== 'ogretmen') h += '<h3>Ev arsam</h3>' + (a ? '<p class="pc-not">Arsan <b>' + a.ad + '</b>, 14 × 14 blok. ' + (y ? '' : O.arsa[n].ortak ? 'Sınıf arkadaşların da burada kurabilir.' : 'Burada yalnız sen kurabilirsin; arkadaşların gezebilir.') + '</p><div class="pc-sekiz"><button type="button" data-is="c-arsam">Arsama git</button>' + (y ? '' : '<button type="button" data-is="c-ortak" data-n="' + (O.arsa[n].ortak ? 0 : 1) + '">' + (O.arsa[n].ortak ? 'Yalnız ben kurayım' : 'Arkadaşlarım da kursun') + '</button>') + '<button type="button" class="kir" data-is="c-birak">Arsayı bırak</button></div>'
        : b ? '<p class="pc-not">Kasabada herkese bir arsa var. Al, evini kur, arkadaşlarını çağır.</p><div class="pc-sekiz"><button type="button" data-is="c-al" data-n="' + b + '">' + PC.arsa(b).ad + ' arsasını al</button></div>' : '<p class="pc-not">Boş arsa kalmadı. Arkadaşın arsasını sana açabilir.</p>');
      return h + (y ? '' : '<h3>İşaret ver</h3><div class="pc-sekiz">' + A.ISARET.slice(1, 7).map(function (s, i) { return '<button type="button" data-is="isaret" data-n="' + (i + 1) + '">' + s + '</button>'; }).join('') + '</div><h3>Arkadaşlarım nerede</h3><div class="pc-kisiler"><p>Yükleniyor…</p></div>');
    }
  };
  C.tikla = function (is, b) {
    if (is === 'c-meydan') { C.meydanaGit(); return true; } if (is === 'c-arsam') { C.arsamaGit(); return true; } if (is === 'c-al') { iste('al', +b.dataset.n); return true; } if (is === 'c-ortak') { iste('ortak', benimki(), b.dataset.n === '1'); return true; }
    if (is === 'c-birak') { if (!b.dataset.emin) { b.dataset.emin = 1; b.textContent = 'Emin misin? Arsayı başkası alabilir'; return true; } iste('birak', benimki()); return true; } return false;
  };
  C.kapat = kapa; C.cagriVar = function () { return cagri; };
  return C;
}
