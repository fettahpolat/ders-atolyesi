/* Ders Atölyesi · Ana sayfadaki arama (docs/MIMARI.md 6.94)
   Öğretmen ana sayfanın üstündeki kutuya bir kelime yazar; menüdeki sayfalar ve ders konularının içi (başlık, kavram, görev, araç,
   ek etkinlik, tartışma sorusu) aranır. Konular arama.json'dan, panelden eklenen derslerinki (ozel…) veritabanından, ikisi de kutuya
   ilk basışta okunur. Öğretmene yalnız kendi kurumunun dersleri çıkar (daDersAcik). Hiçbir şey kaydedilmez. */
(function () {
  var VERI = null;
  function duz(t) { /* "isik" de "Işık"ı bulur */
    var h = { 'ı': 'i', 'ş': 's', 'ğ': 'g', 'ü': 'u', 'ö': 'o', 'ç': 'c', 'â': 'a', 'î': 'i', 'û': 'u' };
    return String(t || '').toLocaleLowerCase('tr').replace(/[ışğüöçâîû]/g, function (c) { return h[c]; }).replace(/[’']/g, '');
  }
  /* Her sözcük geçmeli; sözcüğün başında geçen öndedir: başlık 3, içerik 1 */
  function gecer(sozler, metin) { var m = ' ' + duz(metin).replace(/[^a-z0-9]+/g, ' '), bas = true; for (var i = 0; i < sozler.length; i++) { if (m.indexOf(sozler[i]) < 0) return 0; if (m.indexOf(' ' + sozler[i]) < 0) bas = false; } return bas ? 2 : 1; }
  function bul(veri, sayfalar, yazi, en) { /* {sayfa: [..], konu: [..], toplam} */
    var sz = duz(yazi).split(/[^a-z0-9]+/).filter(Boolean); if (!sz.length) return null;
    var s = sayfalar.map(function (x) { return [gecer(sz, x.ad + ' ' + (x.ek || '')), x]; }).filter(function (x) { return x[0]; }).sort(function (a, b) { return b[0] - a[0]; }).map(function (x) { return x[1]; });
    var k = [];
    (veri || []).forEach(function (o, i) {
      var b = gecer(sz, o.baslik), nerede = '';
      if (!b) for (var j = 0; j < o.ic.length && !nerede; j++) if (gecer(sz, o.ic[j])) nerede = o.ic[j];
      if (!b && !nerede) { /* sözcükler konunun ayrı yerlerindeyse */
        if (sz.length < 2 || !gecer(sz, [o.ders, o.baslik].concat(o.ic).join(' '))) return;
        nerede = o.ic.find(function (x) { return sz.some(function (z) { return gecer([z], x); }); }) || '';
      }
      k.push({ p: b ? 10 + b : gecer(sz, nerede) || .5, i: i, o: o, nerede: nerede });
    });
    k.sort(function (a, b) { return b.p - a.p || a.i - b.i; });
    return { sayfa: s.slice(0, 6), konu: k.slice(0, en || 12), toplam: k.length };
  }
  function yukle() {
    if (VERI) return VERI;
    VERI = Promise.all([
      fetch(daKok() + 'arama.json', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }),
      daKurumGetir(DA.profil).catch(function () { return null; }),
      daSupa().then(function (sb) { return Promise.all([sb.from('dersler').select('id,kod,ad'), sb.from('oturumlar').select('kod,no,baslik,ders_id').like('kod', 'ozel%')]); }).catch(function () { return []; })
    ]).then(function (a) {
      var l = a[0].konular.map(function (x) { var d = x[0].replace(/-\d+$/, ''); return { kod: x[0], dersKod: d, ders: a[0].dersler[d] || '', no: x[0].split('-').pop(), baslik: x[1], ic: x[2] }; }), D = {};
      (((a[2] || [])[0] || {}).data || []).forEach(function (d) { D[d.id] = d; });
      (((a[2] || [])[1] || {}).data || []).forEach(function (o) { var d = D[o.ders_id]; if (d && daOzelDers(o.kod)) l.push({ kod: o.kod, dersKod: d.kod, ders: d.ad, no: o.no, baslik: o.baslik, ic: [] }); });
      return l.filter(function (o) { return daDersAcik(a[1], o.dersKod); });
    });
    VERI.catch(function () { VERI = null; });
    return VERI;
  }
  /* Bulunan sözcüğün çevresi; uzun cümle kısalır */
  function kisalt(t, yazi) {
    if (t.length <= 110) return t;
    var i = Math.max(0, duz(t).indexOf(duz(yazi).split(/[^a-z0-9]+/).filter(Boolean)[0] || '') - 40), s = t.slice(i, i + 105);
    return (i ? '…' + s.replace(/^\S*\s/, '') : s).replace(/\s\S*$/, '') + '…';
  }
  function kur(kok) {
    if (kok.firstChild) return;
    kok.innerHTML = '<label class="ara-k">' + daIkon('ara') + '<input type="search" id="ana-ara" placeholder="Ara: konu, kelime ya da sayfa adı" aria-label="Sitede ara" autocomplete="off" enterkeyhint="search"></label><div class="ara-s" hidden></div>';
    var g = kok.querySelector('input'), s = kok.querySelector('.ara-s'), zt = null, no = 0;
    function sayfalar() { var l = []; DA_YAN.model.forEach(function (x) { x.liste.forEach(function (y) { if (y.href !== 'index.html') l.push(y); }); }); return l; }
    function ciz(r, yazi, durum) {
      var h = '';
      if (r && r.sayfa.length) h += '<h2>Sayfalar</h2><ul>' + r.sayfa.map(function (x) { return '<li><a href="' + daKok() + daHx(x.href) + '"><b>' + daHx(x.ad) + '</b></a></li>'; }).join('') + '</ul>';
      if (r && r.konu.length) h += '<h2>Konular</h2><ul>' + r.konu.map(function (x) {
        return '<li><a href="' + daKok() + daSayfa(x.o.kod) + '"><b>' + daHx(x.o.baslik) + '</b><small>' + daHx(x.o.ders) + ' · Oturum ' + daHx(x.o.no) + '</small>' + (x.nerede ? '<span>' + daHx(kisalt(x.nerede, yazi)) + '</span>' : '') + '</a></li>'; }).join('') + '</ul>' +
        (r.toplam > r.konu.length ? '<p class="note">' + r.toplam + ' konudan ilk ' + r.konu.length + ' tanesi. Bir kelime daha yazarsan liste kısalır.</p>' : '');
      if (durum) h += '<p class="note">' + durum + '</p>'; else if (!h) h = '<p class="note">“' + daHx(yazi) + '” için bir şey bulunamadı. Başka bir kelime dene.</p>';
      s.innerHTML = h; s.hidden = false;
    }
    function ara() {
      var y = g.value.trim(), n = ++no; if (duz(y).replace(/[^a-z0-9]/g, '').length < 2) { s.hidden = true; s.innerHTML = ''; return; }
      var sy = sayfalar(), erken = setTimeout(function () { if (n === no) ciz(bul([], sy, y), y, 'Konular yükleniyor…'); }, 150);
      yukle().then(function (v) { clearTimeout(erken); if (n === no) ciz(bul(v, sy, y), y); }, function () { clearTimeout(erken); if (n === no) ciz(bul([], sy, y), y, 'Konular şu an okunamadı. Biraz sonra yeniden yaz.'); });
    }
    g.addEventListener('focus', function () { if (DA.hazir && DA.ben) yukle().catch(function () {}); });
    g.addEventListener('input', function () { clearTimeout(zt); zt = setTimeout(ara, 120); });
    g.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { g.value = ''; ara(); }
      else if (e.key === 'Enter') { clearTimeout(zt); var a = s.querySelector('a'); if (!s.hidden && a) a.click(); else ara(); }
      else if (e.key === 'ArrowDown') { var b = s.querySelector('a'); if (b) { e.preventDefault(); b.focus(); } }
    });
  }
  if (typeof module !== 'undefined') { module.exports = { bul: bul, duz: duz, kisalt: kisalt }; return; }
  window.daAraKur = function (kok) { if (DA.hazir) kur(kok); };
  var m = document.querySelector('#da-masa .masa-ara'); if (m && !m.hidden) window.daAraKur(m);
})();
