/* Ders Atölyesi · Sıfırdan Turnuvaya ekranı (sifirdan-turnuvaya.html, js/turnuva-adim.js, css/turnuva.css, docs/MIMARI.md 6.60)
   Hiç bilmeyen birini ilk günden turnuva gününe götüren 17 adım. Girişsiz açılır; ilerleme girişli kişide hesabında, girişsizde bu bilgisayarda durur (js/ilerleme.js, da_turnuva).
   Adres: #adim=kod, #plan, #sozluk, #kaynak. Adım, soruları doğru cevaplanınca (kod adımlarında sanal saha dersleri de bitince) biter. */
function initTurnuva() {
  'use strict';
  var kap = document.getElementById('ty'), hx = daHx, ANAHTAR = 'da_turnuva', ogr = typeof daYanKim === 'function' && daYanKim() === 'ogrenci', zaman = null;
  document.getElementById('ty-yuk').remove(); kap.hidden = false;
  function oku(k) { try { var v = JSON.parse(daKayit.getItem(k) || 'null'); return v && typeof v === 'object' ? v : {}; } catch (e) { return {}; } }
  function nesne(v) { return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; }
  var S = oku(ANAHTAR); ['soru', 'liste', 'puan', 'cikis', 'oz', 'defter'].forEach(function (k) { S[k] = nesne(S[k]); }); S.koc = S.koc === undefined ? !ogr : !!S.koc; S.son = String(S.son || '');
  if (!isFinite(S.jeton) || S.jeton < 0 || S.jeton > 6) S.jeton = 6; if (S.denetim === undefined) S.denetim = true;
  function sakla() { try { daKayit.setItem(ANAHTAR, JSON.stringify(S)); } catch (e) {} }
  var DERS = (window.daSahaDers || { DERS: [] }).DERS;
  function dersBitti() { return nesne(oku('da_saha_ders').bitti); }
  function adimda(kod) { for (var i = 0; i < TY_ADIM.length; i++) if (TY_ADIM[i].kod === kod) return i; return -1; }
  function soruTamam(a) { return a.soru.every(function (q, i) { return S.soru[a.kod + i] === q[2]; }); }
  function bitti(a, d) { return soruTamam(a) && (a.ders || []).every(function (k) { return (d || dersBitti())[k]; }); }
  function sayi() { var d = dersBitti(); return TY_ADIM.filter(function (a) { return bitti(a, d); }).length; }
  function gunFark(t) { var b = new Date(); b.setHours(0, 0, 0, 0); return Math.round((new Date(t + 'T00:00:00') - b) / 864e5); }

  /* ---------- Üst ---------- */
  function sekme(on) { return '<div class="dn-sekmeler" role="group" aria-label="Bölüm">' + [['', 'Adımlar'], ['plan', 'Buluşma planı'], ['sozluk', 'Sözlük'], ['kaynak', 'Resmî belgeler']].map(function (s) { return '<button type="button" data-git="' + s[0] + '"' + (s[0] === on ? ' class="on" aria-current="true"' : '') + '>' + s[1] + '</button>'; }).join('') + '</div>'; }
  function kocKutu() { return '<label class="ty-koc-sec"><input type="checkbox" data-koc' + (S.koc ? ' checked' : '') + '> Koç notlarını göster</label>'; }

  /* ---------- Bütün adımlar ---------- */
  function anaCiz() {
    var d = dersBitti(), n = sayi(), siradaki = TY_ADIM.filter(function (a) { return !bitti(a, d); })[0], bas = TY_ADIM[adimda(S.son)];
    if (bas && !bitti(bas, d)) siradaki = bas;
    kap.innerHTML = '<div class="ty-ust"><div><h1>Sıfırdan Turnuvaya</h1><p class="ty-alt">Robot yarışmasını hiç bilmiyor musun? Buradan başla. 17 adımda takımı kurar, robotu programlar, projeyi yapar ve turnuvaya hazır olursun. FIRST LEGO League Challenge 2026-27 içindir.</p></div>' + sekme('') + '</div>' +
      '<div class="ty-ilerle"><div class="ty-cubuk" role="progressbar" aria-valuemin="0" aria-valuemax="' + TY_ADIM.length + '" aria-valuenow="' + n + '" aria-label="Biten adım"><i style="width:' + (n / TY_ADIM.length * 100) + '%"></i></div><b>' + n + ' / ' + TY_ADIM.length + ' adım bitti</b>' +
      (siradaki ? '<button type="button" class="btn primary" data-adim="' + siradaki.kod + '">' + (n || S.son ? 'Devam et: ' : 'Başla: ') + hx(siradaki.ad) + '</button>' : '<span class="ty-hepsi">Bütün yolu bitirdin. Artık anlatma sırası sende.</span>') + '</div>' +
      TY_GRUP.map(function (g) { return '<section class="ty-grup"><h2>' + g[1] + ' <small>' + g[2] + '</small></h2><ol class="ty-liste">' + TY_ADIM.map(function (a, i) { if (a.grup !== g[0]) return ''; var b = bitti(a, d), ds = (a.ders || []).filter(function (k) { return d[k]; }).length;
        return '<li><a href="#adim=' + a.kod + '" class="ty-kart' + (b ? ' bitti' : '') + '"><span class="ty-no">' + (i + 1) + '</span><span><b>' + hx(a.ad) + '</b><small>' + hx(a.ozet) + '</small><em>' + (b ? 'Bitti' : a.ders ? ds + ' / ' + a.ders.length + ' ders' : a.dk + ' dk') + '</em></span></a></li>'; }).join('') + '</ol></section>'; }).join('') +
      '<p class="note ty-hak">Ders Atölyesi bu yolu kendi cümleleri ve kendi çizimleriyle hazırladı; resmî bir ürün değildir. Bilgiler ' + TY_BAKIS + ' günü resmî belgelerden okundu. İlerlemen giriş yaptıysan hesabında, yapmadıysan bu bilgisayarda saklanır. FIRST® is a registered trademark of FIRST® (www.firstinspires.org). LEGO® is a registered trademark of the LEGO Group. FIRST® LEGO® League is a jointly held trademark of FIRST and the LEGO Group, neither of which is overseeing, involved with, or responsible for this activity, product, or service.</p>';
  }

  /* ---------- Bir adım ---------- */
  function soruCiz(a) { return '<div class="ty-sorular"><h2>Anladın mı?</h2>' + a.soru.map(function (q, i) { var k = a.kod + i, c = S.soru[k], dogru = c === q[2];
    return '<fieldset class="ty-soru"><legend>' + hx(q[0]) + '</legend>' + q[1].map(function (s, j) { return '<button type="button" data-soru="' + i + '" data-c="' + j + '" class="' + (c === j ? dogru ? 'dogru' : 'yanlis' : '') + '" aria-pressed="' + (c === j) + '">' + hx(s) + '</button>'; }).join('') + '<p role="status">' + (c === undefined ? '' : dogru ? '<b>Doğru.</b> ' + hx(q[3]) : '<b>Olmadı.</b> Yukarıyı bir daha oku, yeniden dene.') + '</p></fieldset>'; }).join('') + '</div>'; }
  function dersCiz(a) { var d = dersBitti(); return '<div class="ty-ders"><h2>Sanal sahada dersler</h2><ol>' + a.ders.map(function (k) { var x = DERS.filter(function (z) { return z.kod === k; })[0]; if (!x) return ''; return '<li><a href="gorev-sahasi.html?ders=' + x.no + '" class="' + (d[k] ? 'bitti' : '') + '"><b>' + hx(x.ad) + '</b><small>' + hx(x.kavram) + '</small><em>' + (d[k] ? 'Bitti' : 'Aç') + '</em></a></li>'; }).join('') + '</ol></div>'; }
  function listeCiz(a) { return '<ul class="ty-isaret">' + a.liste.map(function (m, i) { var k = a.kod + i; return '<li><label><input type="checkbox" data-l="' + k + '"' + (S.liste[k] ? ' checked' : '') + '><span>' + hx(m) + '</span></label></li>'; }).join('') + '</ul>'; }
  function durumCiz(a) { var e = document.getElementById('ty-durum'); if (!e) return; var i = adimda(a.kod), s = TY_ADIM[i + 1], b = bitti(a), kalanDers = (a.ders || []).filter(function (k) { return !dersBitti()[k]; }).length;
    e.className = 'ty-son' + (b ? ' bitti' : ''); e.innerHTML = '<p role="status">' + (b ? '<b>Bu adım bitti.</b>' : 'Adımın bitmesi için: ' + [soruTamam(a) ? '' : 'soruları doğru cevapla', kalanDers ? kalanDers + ' dersi sanal sahada bitir' : ''].filter(Boolean).join(', ') + '.') + '</p><div>' + (i ? '<button type="button" class="btn" data-adim="' + TY_ADIM[i - 1].kod + '">Önceki</button>' : '') + (s ? '<button type="button" class="btn' + (b ? ' primary' : '') + '" data-adim="' + s.kod + '">Sonraki: ' + hx(s.ad) + '</button>' : '<button type="button" class="btn' + (b ? ' primary' : '') + '" data-git="">Bütün adımlar</button>') + '</div>'; }
  function adimCiz(a) {
    var i = adimda(a.kod), g = TY_GRUP.filter(function (x) { return x[0] === a.grup; })[0], d = dersBitti(); S.son = a.kod; sakla();
    kap.innerHTML = '<div class="ty-adim"><nav class="ty-yan" aria-label="Adımlar"><button type="button" class="btn" data-git="">Bütün adımlar</button><ol>' + TY_ADIM.map(function (x, j) { return '<li><a href="#adim=' + x.kod + '" class="' + (bitti(x, d) ? 'bitti' : '') + (j === i ? ' on' : '') + '"' + (j === i ? ' aria-current="step"' : '') + '><span>' + (j + 1) + '</span>' + hx(x.ad) + '</a></li>'; }).join('') + '</ol></nav>' +
      '<article class="ty-metin"><header><div class="ty-baslik"><button type="button" class="btn ty-geri" data-git="">Bütün adımlar</button>' + kocKutu() + '</div><small>Adım ' + (i + 1) + ' / ' + TY_ADIM.length + ' · ' + g[1] + ' · yaklaşık ' + a.dk + ' dakika</small><h1 tabindex="-1">' + hx(a.ad) + '</h1></header>' + a.h +
      (S.koc && a.koc ? '<aside class="ty-koc"><h3>Koç için</h3>' + a.koc + '</aside>' : '') + (a.liste && a.h.indexOf('data-liste') < 0 ? '<h3>Yaptıkça işaretle</h3>' + listeCiz(a) : '') + (a.ders ? dersCiz(a) : '') + soruCiz(a) + '<div id="ty-durum"></div></article></div>';
    var l = kap.querySelector('[data-liste]'); if (l) l.outerHTML = listeCiz(a);
    var o = kap.querySelector('[data-orman]'); if (o) { var var_ = typeof DA_SAYFA_IK !== 'undefined' && DA_SAYFA_IK['yagmur-ormani']; o.innerHTML = var_ ? 'Future Edition için <a href="yagmur-ormani.html">Yağmur Ormanı</a> sayfasına geç.' : 'Future Edition’ın kuralları ve seti ayrıdır.'; }
    kap.querySelectorAll('[data-arac]').forEach(function (e) { ARAC[e.dataset.arac](e); }); durumCiz(a);
  }

  /* ---------- Araçlar ---------- */
  var PARCA = [['Denetleyici', 'Robotun beyni ve pili. Program burada çalışır, bütün kablolar buraya gelir.'], ['Sol ve sağ motor', 'Tekerleri döndürür. İkisi aynı hızda dönerse robot düz gider, biri yavaşlarsa o yana kıvrılır.'], ['Renk algılayıcı', 'Yere ışık verir, ne kadar yansıdığını okur. Mattan 1 cm kadar yukarıda durmalı.'], ['Aparat motoru', 'Kolu, kancayı ya da kasayı hareket ettirir. En çok iki tane koyabilirsin, çünkü iki motor tekerlerde.'], ['Destek tekeri', 'Döner bilye ya da kaygan parça. Robotu dengede tutar, yön vermez.'], ['Düz arka', 'Evden çıkarken duvara dayanır. Robot hep aynı yöne bakarak başlar.']];
  /* Defterin yazdırılan hâli: sayfanın geri kalanı baskıda gizlenir (css/turnuva.css) */
  function kagit() { var k = document.getElementById('ty-kagit') || document.body.appendChild(Object.assign(document.createElement('div'), { id: 'ty-kagit' })); k.innerHTML = '<h1>' + hx(S.defter.takim || 'Proje defteri') + '</h1>' + TY_DEFTER.slice(1).map(function (f) { return '<h2>' + f[1] + '</h2><p>' + hx(S.defter[f[0]] || '') + '</p>'; }).join('');
    document.body.classList.add('ty-yazdir'); window.addEventListener('afterprint', function () { document.body.classList.remove('ty-yazdir'); }, { once: true }); }
  var ARAC = {
    parca: function (e) {
      function ciz(sec) {
        function n(i, x, y) { return '<g class="ty-nok' + (i === sec ? ' on' : '') + '" data-p="' + i + '"><circle cx="' + x + '" cy="' + y + '" r="13"/><text x="' + x + '" y="' + (y + 5) + '">' + (i + 1) + '</text></g>'; }
        e.innerHTML = '<div class="ty-parca"><svg viewBox="0 0 320 230" role="img" aria-label="Üstten görünen robot çizimi">' +
          '<rect x="70" y="45" width="150" height="140" rx="12" fill="#f8fafc" stroke="#334155" stroke-width="3"/><rect x="112" y="22" width="60" height="26" rx="6" fill="#16181d"/><rect x="112" y="182" width="60" height="26" rx="6" fill="#16181d"/><rect x="118" y="52" width="48" height="26" rx="5" fill="#94a3b8"/><rect x="118" y="152" width="48" height="26" rx="5" fill="#94a3b8"/>' +
          '<rect x="104" y="88" width="76" height="54" rx="7" fill="#2f6fdf"/><g fill="#dbeafe">' + [0, 1, 2, 3, 4].map(function (a) { return [0, 1, 2].map(function (b) { return '<rect x="' + (116 + a * 11) + '" y="' + (98 + b * 12) + '" width="7" height="7"/>'; }).join(''); }).join('') + '</g>' +
          '<circle cx="204" cy="115" r="9" fill="#dc2626"/><rect x="186" y="58" width="28" height="32" rx="5" fill="#94a3b8"/><rect x="212" y="68" width="78" height="12" rx="4" fill="#e08a2e" stroke="#7c3a05" stroke-width="2"/><circle cx="86" cy="115" r="9" fill="#cbd5e1" stroke="#475569" stroke-width="2"/><path d="M70 60v110" stroke="#0f766e" stroke-width="7"/><path d="M236 150h44m-12-10 12 10-12 10" fill="none" stroke="#15803d" stroke-width="4"/><text x="258" y="180" class="ty-yon">ileri</text>' +
          n(0, 142, 115) + n(1, 142, 195) + n(2, 204, 140) + n(3, 200, 44) + n(4, 86, 90) + n(5, 48, 150) + '</svg><div><div class="ty-pdug">' + PARCA.map(function (p, i) { return '<button type="button" data-p="' + i + '"' + (i === sec ? ' class="on" aria-pressed="true"' : ' aria-pressed="false"') + '>' + (i + 1) + '. ' + p[0] + '</button>'; }).join('') + '</div><p role="status"><b>' + PARCA[sec][0] + ':</b> ' + PARCA[sec][1] + '</p></div></div>';
      }
      ciz(0); e.onclick = function (o) { var b = o.target.closest('[data-p]'); if (!b) return; ciz(+b.dataset.p); var y = e.querySelector('button[data-p="' + b.dataset.p + '"]'); y.focus({ preventScroll: true }); };
    },
    teker: function (e) {
      e.innerHTML = '<div class="ty-hesap"><label>Teker çapı (cm)<input type="number" min="1" max="20" step="0.1" value="5.6" inputmode="decimal"></label><label>Gidilecek yol (cm)<input type="number" min="1" max="300" step="1" value="50" inputmode="decimal"></label><p role="status"></p></div>';
      var g = e.querySelectorAll('input'), p = e.querySelector('p'); function h() { var c = +g[0].value, y = +g[1].value; if (!(c > 0 && y > 0)) { p.textContent = 'İki kutuya da sıfırdan büyük sayı yaz.'; return; } var t = y / (Math.PI * c), v = function (n, b) { return n.toLocaleString('tr-TR', { maximumFractionDigits: b }); }; p.innerHTML = 'Teker <b>' + v(t, 2) + ' tur</b>, yani <b>' + v(t * 360, 0) + ' derece</b> dönmeli.'; } e.oninput = h; h();
    },
    maccizim: function (e) {
      e.innerHTML = '<div class="ty-masalar">' + [['Sizin sahanız', '#2f6fdf', '#cfe0f5'], ['Öteki takım', '#94a3b8', '#eef2f7']].map(function (m, i) { return '<svg class="ty-masa" viewBox="0 0 310 200" role="img" aria-label="' + m[0] + ': solda ve sağda birer ev olan masa"><g font-size="14" text-anchor="middle"><rect x="5" y="24" width="300" height="146" rx="4" fill="#3b2f26"/><rect x="10" y="29" width="290" height="136" fill="#f3f6ec"/><rect x="10" y="115" width="58" height="50" fill="' + m[2] + '" stroke="' + m[1] + '" stroke-width="2"/><rect x="242" y="115" width="58" height="50" fill="' + m[2] + '" stroke="' + m[1] + '" stroke-width="2"/><text x="39" y="145">Sol ev</text><text x="271" y="145">Sağ ev</text><text x="155" y="17" font-weight="700">' + m[0] + '</text>' +
        (i ? '' : '<path d="M39 112V62h112" fill="none" stroke="#2f6fdf" stroke-width="3" stroke-dasharray="7 5"/><g fill="#0b4f8c"><circle cx="155" cy="62" r="10"/><circle cx="210" cy="88" r="10"/><circle cx="105" cy="92" r="10"/></g><g fill="#fff" font-weight="700"><text x="155" y="67">1</text><text x="210" y="93">2</text><text x="105" y="97">3</text></g><text x="48" y="191">2 teknisyen</text><text x="262" y="191">2 teknisyen</text>') + '</g></svg>'; }).join('') + '</div>';
    },
    puan: function (e) {
      function al(k) { return Math.max(0, S.puan[k] | 0); }
      function hesap(g) { var t = 0, ilk = al(g[0] + '_0'); g[2].forEach(function (s, i) { var v = Math.min(al(g[0] + '_' + i), s[2] || 1); if (s[3] === 'ek') v = g[0] === 14 ? Math.min(v, ilk) : ilk ? v : 0; t += v * s[1]; }); return t; }
      function satir(g) { return '<tr data-g="' + g[0] + '"><th scope="row"><span class="ty-gno">' + g[0] + '</span>' + hx(g[1]) + '</th><td>' + g[2].map(function (s, i) { var k = g[0] + '_' + i, v = Math.min(al(k), s[2] || 1), c = s[2] || 1, kap = s[3] === 'ek' && !al(g[0] + '_0');
        return '<label class="ty-kos' + (kap ? ' kapali' : '') + '">' + (c > 1 ? '<select data-pk="' + k + '"' + (kap ? ' disabled' : '') + '>' + Array.apply(null, Array(c + 1)).map(function (_, n) { return '<option' + (n === v ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select>' : '<input type="checkbox" data-pk="' + k + '"' + (v ? ' checked' : '') + (kap ? ' disabled' : '') + '>') + '<span>' + hx(s[0]) + ' <b>' + (c > 1 ? 'her biri ' : '') + s[1] + '</b></span></label>'; }).join('') + '</td><td><select data-ck="' + g[0] + '" aria-label="' + hx(g[1]) + ', hangi çıkışta"><option value="0">Çıkış seç</option>' + [1, 2, 3, 4, 5, 6].map(function (n) { return '<option value="' + n + '"' + (+S.cikis[g[0]] === n ? ' selected' : '') + '>' + n + '. çıkış</option>'; }).join('') + '</select></td><td class="ty-gp"><b>' + hesap(g) + '</b></td></tr>'; }
      function toplam() { var J = [0, 10, 15, 25, 35, 50, 50], gt = TY_GOREV.reduce(function (t, g) { return t + hesap(g); }, 0), h = '<div class="ty-top"><label>Kalan jeton<select data-jeton>' + [6, 5, 4, 3, 2, 1, 0].map(function (n) { return '<option' + (n === +S.jeton ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select></label><label class="ty-kos"><input type="checkbox" data-denetim' + (S.denetim ? ' checked' : '') + '><span>Denetim <b>20</b></span></label><p role="status">Görev ' + gt + ' + jeton ' + J[S.jeton] + ' + denetim ' + (S.denetim ? 20 : 0) + ' = <b>' + (gt + J[S.jeton] + (S.denetim ? 20 : 0)) + ' puan</b></p></div>';
        var c = [1, 2, 3, 4, 5, 6].map(function (n) { var l = TY_GOREV.filter(function (g) { return +S.cikis[g[0]] === n; }); return l.length ? '<li><b>' + n + '. çıkış:</b> ' + l.map(function (g) { return hx(g[1]); }).join(', ') + ' (' + l.reduce(function (t, g) { return t + hesap(g); }, 0) + ' puan)</li>' : ''; }).join('');
        return h + (c ? '<h4>Maç planın</h4><ul>' + c + '</ul>' : '<p class="note">Çıkış seçince maç planın burada sıralanır.</p>') + '<button type="button" class="btn" data-psil>Hesabı temizle</button>'; }
      e.innerHTML = '<div class="ty-kay"><table class="ptab ty-puan"><thead><tr><th>Görev</th><th>Yapabildiklerin</th><th>Çıkış</th><th>Puan</th></tr></thead><tbody>' + TY_GOREV.map(satir).join('') + '</tbody></table></div><div class="ty-ozet">' + toplam() + '</div>';
      function yenile() { sakla(); e.querySelector('.ty-ozet').innerHTML = toplam(); }
      e.onchange = function (o) { var t = o.target, d = t.dataset; if (d.jeton !== undefined) { S.jeton = +t.value; yenile(); e.querySelector('[data-jeton]').focus(); return; } if (d.denetim !== undefined) { S.denetim = t.checked; yenile(); e.querySelector('[data-denetim]').focus(); return; }
        if (d.ck) { S.cikis[d.ck] = +t.value; yenile(); return; }
        if (d.pk) { S.puan[d.pk] = t.type === 'checkbox' ? t.checked ? 1 : 0 : +t.value; var no = +d.pk.split('_')[0], g = TY_GOREV[no - 1]; if (g[2][0][3] === 'tek' && t.checked) g[2].forEach(function (_, i) { if (no + '_' + i !== d.pk) S.puan[no + '_' + i] = 0; }); e.querySelector('tr[data-g="' + no + '"]').outerHTML = satir(g); yenile(); var y = e.querySelector('[data-pk="' + d.pk + '"]'); if (y) y.focus({ preventScroll: true }); } };
      e.onclick = function (o) { if (!o.target.closest('[data-psil]')) return; S.puan = {}; S.cikis = {}; S.jeton = 6; S.denetim = true; sakla(); ARAC.puan(e); };
    },
    defter: function (e) {
      e.innerHTML = '<div class="ty-defter">' + TY_DEFTER.map(function (f) { return '<label>' + f[1] + (f[2] === 1 ? '<input type="text" maxlength="60" data-d="' + f[0] + '" value="' + hx(S.defter[f[0]] || '') + '">' : '<textarea rows="' + f[2] + '" maxlength="1500" data-d="' + f[0] + '">' + hx(S.defter[f[0]] || '') + '</textarea>') + '</label>'; }).join('') + '<p class="note">Soyadı, telefon, adres yazma. Ortak bilgisayarda çıkmadan önce yazdır ya da sil.</p><div class="sa-gt"><button type="button" class="btn" data-yaz>' + daSg('kaydet') + 'Yazdır ya da PDF yap</button><button type="button" class="btn" data-dsil>Defteri sil</button></div></div>';
      e.oninput = function (o) { var k = o.target.dataset.d; if (!k) return; S.defter[k] = o.target.value; clearTimeout(e.t); e.t = setTimeout(sakla, 400); };
      e.onclick = function (o) { if (o.target.closest('[data-yaz]')) { sakla(); kagit(); window.print(); } else if (o.target.closest('[data-dsil]') && window.confirm('Defterdeki bütün yazılar silinsin mi?')) { S.defter = {}; sakla(); ARAC.defter(e); } };
    },
    juri: function (e) {
      var J = { i: -1, son: 0, k: 0 }, TOP = TY_JURI.reduce(function (t, a) { return t + a[1]; }, 0);
      e.innerHTML = '<div class="ty-juri"><div class="ty-saat"><small></small><b></b></div><div class="sa-gt"><button type="button" class="btn primary" data-j="basla">Provayı başlat</button><button type="button" class="btn" data-j="gec">Sonraki bölüm</button><button type="button" class="btn" data-j="sifir">Baştan</button></div><ol>' + TY_JURI.map(function (j) { return '<li><span>' + j[0] + '</span><b>' + j[1] + ' dk</b></li>'; }).join('') + '</ol></div>';
      function yaz() { if (!e.isConnected) { clearInterval(zaman); return; } var k = J.i < 0 ? TOP * 60 : J.i >= TY_JURI.length ? 0 : Math.max(0, Math.ceil(J.k)); e.querySelector('small').textContent = J.i < 0 ? 'Hazır' : J.i >= TY_JURI.length ? 'Görüşme bitti' : TY_JURI[J.i][0]; var b = e.querySelector('.ty-saat b'); b.textContent = Math.floor(k / 60) + ':' + ('0' + k % 60).slice(-2); b.classList.toggle('az', J.i >= 0 && J.i < TY_JURI.length && k <= 30); e.querySelectorAll('li').forEach(function (l, i) { l.className = i === J.i ? 'on' : i < J.i ? 'gecti' : ''; }); }
      function gec() { J.i++; if (J.i >= TY_JURI.length) clearInterval(zaman); else { J.k = TY_JURI[J.i][1] * 60; J.son = Date.now() + J.k * 1000; } yaz(); }
      function basla() { clearInterval(zaman); J.i = -1; gec(); zaman = setInterval(function () { J.k = (J.son - Date.now()) / 1000; if (J.k <= 0) gec(); else yaz(); }, 250); }
      e.onclick = function (o) { var b = o.target.closest('[data-j]'); if (!b) return; if (b.dataset.j === 'basla' || b.dataset.j === 'gec' && (J.i < 0 || J.i >= TY_JURI.length)) basla(); else if (b.dataset.j === 'gec') gec(); else { clearInterval(zaman); J.i = -1; yaz(); } }; yaz();
    },
    kart: function (e) {
      var sira = [], son = ''; e.innerHTML = '<div class="ty-kartk"><p role="status">Kartı çekmek için düğmeye bas.</p><button type="button" class="btn" data-kart>Soru çek</button></div>';
      e.onclick = function (o) { if (!o.target.closest('[data-kart]')) return; if (!sira.length) { sira = TY_KART.slice(); for (var i = sira.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = sira[i]; sira[i] = sira[j]; sira[j] = t; } if (sira[sira.length - 1] === son) sira.reverse(); } son = sira.pop(); e.querySelector('p').textContent = son; };
    },
    oz: function (e) {
      function ciz() { var hep = [], n = 0; TY_OZ.forEach(function (g, a) { g[1].forEach(function (m, i) { var v = +S.oz[a + '_' + i] || 0; if (v) { n++; hep.push([v, m]); } }); }); hep.sort(function (a, b) { return a[0] - b[0]; }); var top = TY_OZ[0][1].length + TY_OZ[1][1].length;
        e.innerHTML = '<div class="ty-oz">' + TY_OZ.map(function (g, a) { return '<div><h4>' + g[0] + '</h4>' + g[1].map(function (m, i) { var k = a + '_' + i, v = +S.oz[k] || 0; return '<div class="ty-ozs" role="group" aria-label="' + hx(m) + '"><span>' + hx(m) + '</span><span>' + [1, 2, 3, 4].map(function (p) { return '<button type="button" data-o="' + k + '" data-v="' + p + '"' + (v === p ? ' class="on" aria-pressed="true"' : ' aria-pressed="false"') + '>' + p + '</button>'; }).join('') + '</span></div>'; }).join('') + '</div>'; }).join('') + '</div><p class="sa-ip" role="status">' + (n < top ? n + ' / ' + top + ' satır puanlandı.' : hep[0][0] >= 3 ? 'Bütün satırlar 3 ve üstü. Kanıtlarınızı masaya hazırlayın.' : 'Önce buna çalışın: <b>' + hx(hep[0][1]) + '</b> (' + hep[0][0] + ')') + '</p>'; }
      ciz(); e.onclick = function (o) { var b = o.target.closest('[data-o]'); if (!b) return; S.oz[b.dataset.o] = +b.dataset.v; sakla(); ciz(); var y = e.querySelector('[data-o="' + b.dataset.o + '"][data-v="' + b.dataset.v + '"]'); y.focus({ preventScroll: true }); };
    }
  };

  /* ---------- Plan, sözlük, belgeler ---------- */
  function ust(ad, on, alt) { return '<div class="ty-ust"><div><h1 tabindex="-1">' + ad + '</h1><p class="ty-alt">' + alt + '</p></div>' + sekme(on) + '</div>'; }
  function planCiz() {
    var gelecek = TY_TURNUVA.filter(function (t) { return gunFark(t[1]) >= 0; }), t = gelecek.filter(function (x) { return x[0] === S.turnuva; })[0], h = '';
    if (t) { var g = gunFark(t[1]), hf = Math.max(1, g / 7), n = 12 / hf; h = '<p class="ty-geri-say"><b>' + g + ' gün</b> kaldı. 12 buluşma için ' + (n <= 1 ? 'haftada bir buluşma yeter.' : n <= 2 ? 'haftada iki buluşma gerekir.' : n <= 3 ? 'haftada üç buluşma gerekir.' : 'süre çok dar. 1, 2, 3, 5, 8 ve 12. buluşmaları yapın, az görevle gidin.') + '</p>'; }
    kap.innerHTML = ust('Buluşma planı', 'plan', '12 buluşma, her biri yaklaşık 2 saat: bir saat robot, bir saat proje.') + '<div class="pkart ty-tur"><label>Turnuvanı seç<select data-tur><option value="">Henüz belli değil</option>' + gelecek.map(function (x) { return '<option' + (x[0] === S.turnuva ? ' selected' : '') + ' value="' + hx(x[0]) + '">' + hx(x[0]) + ' (' + new Date(x[1] + 'T00:00:00').toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' }) + ')</option>'; }).join('') + '</select></label>' + h + '</div>' +
      '<div class="ty-kay"><table class="ptab ty-plan"><thead><tr><th></th><th>Robot (1 saat)</th><th>Proje (1 saat)</th><th>Önce bu adımlar</th></tr></thead><tbody>' + TY_PLAN.map(function (p, i) { return '<tr><th scope="row"><label><input type="checkbox" data-l="plan' + i + '"' + (S.liste['plan' + i] ? ' checked' : '') + '><span>' + (i + 1) + '. ' + p[0] + '</span></label></th><td data-b="Robot">' + p[1] + '</td><td data-b="Proje">' + p[2] + '</td><td data-b="Adımlar">' + p[3].map(function (k) { return '<a href="#adim=' + k + '">' + hx(TY_ADIM[adimda(k)].ad) + '</a>'; }).join(', ') + '</td></tr>'; }).join('') + '</tbody></table></div><p class="note">4. ve 8. buluşmadan sonra durup bakın: Robot en az iki görevi 10 denemede 8 kez yapıyor mu? Sorun cümlesi ve çözüm belli mi? Değilse yeni işe geçmeyin.</p>';
  }
  function sozlukCiz() { kap.innerHTML = ust('Sözlük', 'sozluk', 'Yarışmada sık duyacağın sözler, kısaca.') + '<label class="ty-ara">Ara<input type="search" data-ara placeholder="örneğin jeton"></label><dl class="ty-soz">' + TY_SOZLUK.map(function (s) { return '<div><dt>' + s[0] + '</dt><dd>' + s[1] + '</dd></div>'; }).join('') + '</dl>'; }
  function kaynakCiz() { kap.innerHTML = ust('Resmî belgeler', 'kaynak', 'Kararı hep bunlar verir. Buradaki bilgiler ' + TY_BAKIS + ' günü okundu.') + '<ul class="ty-kaynak">' + Object.keys(TY_KAYNAK).map(function (k) { var a = TY_KAYNAK[k]; return '<li><a href="' + a[1] + '" target="_blank" rel="noopener">' + hx(a[0]) + '</a> <small>' + a[2] + '</small></li>'; }).join('') + '</ul><p class="note">İngilizce belgeler için tarayıcının çeviri özelliğini kullanabilirsin. Kural tartışmasında çeviriye değil asıl belgeye bakılır.</p>'; }

  /* ---------- Yön ---------- */
  function git(k) { location.hash = k; }
  function ac(ilk) {
    clearInterval(zaman); var h = decodeURIComponent(location.hash.slice(1)), m = h.match(/^adim=(\w+)$/), i = m ? adimda(m[1]) : -1;
    if (i >= 0) adimCiz(TY_ADIM[i]); else if (h === 'plan') planCiz(); else if (h === 'sozluk') sozlukCiz(); else if (h === 'kaynak') kaynakCiz(); else anaCiz();
    if (!ilk) { window.scrollTo(0, 0); var b = kap.querySelector('h1[tabindex]'); if (b) b.focus({ preventScroll: true }); }
  }
  kap.addEventListener('click', function (e) {
    var b = e.target.closest('[data-git],[data-adim],[data-soru]'); if (!b) return; var d = b.dataset;
    if (d.adim) { git('adim=' + d.adim); return; } if (d.git !== undefined) { git(d.git || 'adimlar'); return; }
    var a = TY_ADIM[adimda(S.son)]; S.soru[a.kod + d.soru] = +d.c; sakla(); kap.querySelector('.ty-sorular').outerHTML = soruCiz(a); durumCiz(a); var y = kap.querySelector('[data-soru="' + d.soru + '"][data-c="' + d.c + '"]'); if (y) y.focus({ preventScroll: true });
  });
  kap.addEventListener('change', function (e) {
    var t = e.target, d = t.dataset; if (d.l) { if (t.checked) S.liste[d.l] = 1; else delete S.liste[d.l]; sakla(); }
    if (d.koc !== undefined) { S.koc = t.checked; sakla(); var y = window.scrollY; ac(true); window.scrollTo(0, y); var k = kap.querySelector('[data-koc]'); if (k) k.focus({ preventScroll: true }); }
    if (d.tur !== undefined) { S.turnuva = t.value; sakla(); planCiz(); kap.querySelector('[data-tur]').focus(); }
  });
  kap.addEventListener('input', function (e) { if (e.target.dataset.ara === undefined) return; var q = e.target.value.toLocaleLowerCase('tr').trim(); kap.querySelectorAll('.ty-soz>div').forEach(function (s) { s.hidden = s.textContent.toLocaleLowerCase('tr').indexOf(q) < 0; }); });
  window.addEventListener('hashchange', function () { ac(false); }); window.addEventListener('beforeunload', sakla);
  window.addEventListener('pageshow', function (e) { if (e.persisted) ac(true); });
  window.daTurnuvaDurum = function () { return { bitti: sayi(), adim: TY_ADIM.length, S: S }; };
  ac(true);
}
