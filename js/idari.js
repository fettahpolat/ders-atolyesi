/* Ders Atölyesi · İdari işler (39_idari_isler.sql, 40_idari_ayar.sql, 41_ogretmen_yonetimi.sql, docs/MIMARI.md 6.30, 6.31)
   Zümre panelinin "İdari işler" bölümleri: genel durum, kayıt ve sınavlar, gruplar, öğretmenler, sınav kitapçığı,
   toplantı saatleri, ayarlar. Yalnız ham sayı yazılır; toplam, yüzde, grup sayısı ve kitapçık adedi buradan
   hesaplanır. Bir hücre değişince kaydedilir ve bütün bölümler birlikte yenilenir.
   daIdariYonet(kok, sb, ayar): kok içindeki [data-idr-kok] kutularını doldurur. */
(function () {
  /* Ayarlar bölümünden değiştirilebilen her şey. Kayıt yoksa (idari_ayar) bu geçerlidir.
     sutun.t: 's' yazılan sayı (k: alan kodu), 'y' yüzde (a / b), 'g' grup sayısı.
     esit: kayıt sayısı grupların toplamına eşit olmalı. kitap: adet boşsa 'kaynak' alanından gelir. */
  function S_(k, ad) { return { t: 's', k: k, ad: ad }; }
  function Y_(ad, a, b) { return { t: 'y', ad: ad, a: a, b: b }; }
  function G_() { return { t: 'g', ad: 'Grup' }; }
  var AKADEMI = 'Bilişim Akademisi';
  var VARSAYILAN = {
    programlar: [
      { kod: 'KRG', ad: 'Kodlama ve Robotiğe Giriş', kisa: 'Kodlama', kume: AKADEMI,
        sutun: [S_('online', 'Online başvuru'), S_('kayit', 'Kayıt'), S_('ods', 'ÖDS’ye giren'), Y_('ÖDS katılım', 'ods', 'kayit'), S_('kontenjan', 'Kontenjan'), G_(),
          S_('sinav1', 'KGS 1'), Y_('Katılım', 'sinav1', 'kontenjan'), S_('sinav2', 'KGS 2'), Y_('Katılım', 'sinav2', 'kontenjan')],
        kitap: [{ k: 'kitapcik1', ad: 'KGS 1', kaynak: 'kontenjan' }, { k: 'kitapcik2', ad: 'KGS 2', kaynak: 'kontenjan' }] },
      { kod: 'RK', ad: 'Robotik Kodlama', kisa: 'Robotik Kod.', kume: AKADEMI, esit: true,
        sutun: [G_(), S_('kayit', 'Kayıt'), S_('kontenjan', 'Kontenjan'), Y_('Doluluk', 'kayit', 'kontenjan'),
          S_('sinav1', 'RKS 1'), Y_('Katılım', 'sinav1', 'kayit'), S_('sinav2', 'RKS 2'), Y_('Katılım', 'sinav2', 'kayit')],
        kitap: [{ k: 'kitapcik1', ad: 'RKS 1', kaynak: 'kayit' }, { k: 'kitapcik2', ad: 'RKS 2', kaynak: 'kayit' }] },
      { kod: 'RM', ad: 'Robotik Mühendisliği', kisa: 'Robotik Müh.', kume: AKADEMI, esit: true, sutun: [G_(), S_('kayit', 'Kayıt'), S_('mezun', 'Mezun')], kitap: [] },
      { kod: 'VEX', ad: 'VEX', kisa: 'VEX', kume: AKADEMI, sutun: [], kitap: [] },
      { kod: 'ALG', ad: 'İşlem Algoritma', kisa: 'Algoritma', kume: 'İşlem Algoritma', sutun: [], kitap: [] }
    ],
    ev: [],            // [{id, gizli}] sıra ve gizleme; listede olmayan bilgi evi sonda görünür
    esik: 70, sure: 30,
    goster: { dikkat: true, ogretmen: true },
    rapor: { baslik: 'Zümre idari raporu', grup: true, kayit: true, kitapcik: true, ogretmen: false, toplanti: false }
  };
  var GUN = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'];
  var BOLUM = { ozet: 'Genel durum', kayit: 'Kayıt ve sınavlar', grup: 'Gruplar', ogretmen: 'Öğretmenler', kitapcik: 'Sınav kitapçığı', toplanti: 'Toplantı saatleri', ayar: 'Ayarlar' };
  var S = { donem: '', ev: '', veri: null, yuk: null, hata: '', bilgi: '', ayar: null, ayarYok: false, acik: {}, grupEkle: false }, A = null, SB = null, KOK = null, SIRA = Promise.resolve();

  function h(s) { return daHx(s == null ? '' : String(s)); }
  function sec(q) { return q.then(function (r) { if (r.error) throw r.error; return r.data || []; }); }
  function evAd(k) { return k.ad.replace(/\s*b[iİıI]lg[iİıI]\s*ev[iİıI]\s*$/i, ''); }
  function say(n) { return n == null ? '–' : Number(n).toLocaleString('tr-TR'); }
  function yuzde(a, b) { return a == null || !b ? null : Math.round(a / b * 1000) / 10; }
  function yz(v) { return v == null ? '–' : '%' + String(v).replace('.', ','); }
  function top(l, f) { return l.reduce(function (t, x) { return t + (f(x) || 0); }, 0); }
  /* Hiç sayı yoksa 0 değil "–" */
  function topB(l, f) { return l.some(function (x) { return f(x) != null; }) ? top(l, f) : null; }
  /* Görünen programlar ve bilgi evleri (Ayarlar'daki sıra ve gizleme ile) */
  function PRG() { return S.ayar.programlar.filter(function (p) { return !p.gizli; }); }
  function prg(k) { return S.ayar.programlar.find(function (p) { return p.kod === k; }) || { kod: k, ad: k, kisa: k, sutun: [], kitap: [] }; }
  function sutunlar(p) { return p.sutun.filter(function (s) { return !s.gizli; }); }
  function KPRG() { return PRG().filter(function (p) { return sutunlar(p).length; }); }
  function SINAV() { return [].concat.apply([], PRG().map(function (p) { return p.kitap.filter(function (s) { return !s.gizli; }).map(function (s) { return { ad: s.ad, p: p.kod, alan: s.k, kaynak: s.kaynak }; }); })); }
  function kumeler() { return PRG().reduce(function (l, p) { var k = p.kume || 'Diğer'; if (l.indexOf(k) < 0) l.push(k); return l; }, []); }
  function kumePrg(k) { return PRG().filter(function (p) { return (p.kume || 'Diğer') === k; }).map(function (p) { return p.kod; }); }
  function evHepsi() {
    var sira = S.ayar.ev, i = function (k) { var n = sira.findIndex(function (e) { return e.id === k.id; }); return n < 0 ? 999 : n; };
    return A.kurumlar.slice().sort(function (a, b) { return i(a) - i(b); }).map(function (k) { return { k: k, gizli: !!(sira.find(function (e) { return e.id === k.id; }) || {}).gizli }; });
  }
  function EV() { return evHepsi().filter(function (e) { return !e.gizli; }).map(function (e) { return e.k; }); }
  function kopya(x) { return JSON.parse(JSON.stringify(x)); }
  function ayarBirlestir(a) {
    var v = kopya(VARSAYILAN), l = a && Array.isArray(a.programlar) && a.programlar.length ? a.programlar : v.programlar; a = a || {};
    return { programlar: l.map(function (p) { return Object.assign({}, p, { sutun: p.sutun || [], kitap: p.kitap || [] }); }), ev: a.ev || [], esik: a.esik == null ? v.esik : a.esik,
      sure: a.sure == null ? v.sure : a.sure, goster: Object.assign(v.goster, a.goster), rapor: Object.assign(v.rapor, a.rapor) };
  }
  function grAnahtar(a, b) {
    var s = function (g) { return S.ayar.programlar.findIndex(function (p) { return p.kod === g.program; }); };
    return s(a) - s(b) || a.ad.localeCompare(b.ad, 'tr', { numeric: true });
  }

  /* ---------- Veri */
  function yukle() {
    var d = S.donem, z = A.zumre;
    var q = function (t, a) { return sec(SB.from(t).select(a).eq('donem_id', d).eq('zumre_id', z)); };
    return Promise.all([
      q('idari_sayilar', 'kurum_id, program, alan, deger'),
      q('idari_gruplar', 'id, kurum_id, program, ad, ogretmen, kayit, guncel'),
      sec(SB.from('idari_musait').select('id, ad, gunler, olusturma').eq('donem_id', d).eq('zumre_id', z).order('olusturma')),
      SB.from('idari_ayar').select('ayar').eq('zumre_id', z).then(function (r) {
        if (!r.error) return { v: (r.data || [])[0] };
        if (/idari_ayar/.test(r.error.message || '')) return { yok: true }; // 40 henüz kurulmadı: varsayılan düzen
        throw r.error;
      }),
      SB.from('idari_ogretmenler').select('id, ad, aciklama').eq('zumre_id', z).then(function (r) {
        if (!r.error) return r.data || [];
        if (/idari_ogretmenler/.test(r.error.message || '')) return null; // 41 henüz kurulmadı
        throw r.error;
      })
    ]).then(function (a) {
      if (d !== S.donem) return; // bu arada başka yıl seçildi
      S.ayarYok = !!a[3].yok; S.ayar = ayarBirlestir(a[3].v && a[3].v.ayar);
      var m = {};
      a[0].forEach(function (x) { m[x.kurum_id + '|' + x.program + '|' + x.alan] = x.deger; });
      S.veri = { say: m, grup: a[1].sort(grAnahtar), musait: a[2], ogretmen: a[4] };
    });
  }
  function al(k, p, alan) { var v = S.veri.say[k + '|' + p + '|' + alan]; return v == null ? null : v; }
  function gruplar(k, p) { var pl = PRG().map(function (x) { return x.kod; }), ev = EV().map(function (x) { return x.id; });
    return S.veri.grup.filter(function (g) { return pl.indexOf(g.program) >= 0 && ev.indexOf(g.kurum_id) >= 0 && (!k || g.kurum_id === k) && (!p || (Array.isArray(p) ? p.indexOf(g.program) >= 0 : g.program === p)); }); }
  function ozet(l) {
    var c = l.filter(function (g) { return g.kayit != null && g.guncel != null; });
    return { n: l.length, kayit: top(l, function (g) { return g.kayit; }), guncel: topB(l, function (g) { return g.guncel; }),
      devam: yuzde(top(c, function (g) { return g.guncel; }), top(c, function (g) { return g.kayit; })), eksik: l.length - c.length };
  }

  /* Yazmalar sırayla gider; hata olursa ekran veritabanındaki hâline döner */
  function yaz(is) {
    S.hata = ''; S.bilgi = 'Kaydediliyor…'; durumYaz();
    SIRA = SIRA.then(is).then(function (r) {
      if (r && r.error) throw r.error;
      S.bilgi = 'Kaydedildi'; durumYaz(); return r;
    }).catch(function (e) {
      S.bilgi = ''; S.hata = 'Kaydedilemedi: ' + ((e && e.message) || e);
      return yukle().catch(function () {}).then(ciz);
    });
    return SIRA;
  }
  function durumYaz() {
    KOK.querySelectorAll('.idr-durum').forEach(function (el) { el.textContent = S.hata || S.bilgi; el.classList.toggle('hata', !!S.hata); });
  }

  /* ---------- Ortak parçalar */
  function ust(kod, not, arac) {
    var y = A.donemler.length > 1 ? '<label class="idr-yil">Eğitim yılı <select data-idr-yil>' + A.donemler.map(function (d) {
      return '<option value="' + h(d.id) + '"' + (d.id === S.donem ? ' selected' : '') + '>' + h(d.ad) + '</option>'; }).join('') + '</select></label>'
      : '<span class="rozet">' + h((A.donemler[0] || {}).ad) + '</span>';
    return '<div class="idr-ust"><h2>' + BOLUM[kod] + '</h2>' + y + '<span class="idr-durum' + (S.hata ? ' hata' : '') + '" role="status">' + h(S.hata || S.bilgi) + '</span>' + (arac ? '<span class="idr-arac">' + arac + '</span>' : '') + '</div>' +
      (not ? '<p class="note">' + not + '</p>' : '');
  }
  function sayiKutu(anahtar, v, etiket, yer) {
    return '<input class="idr-say" type="text" inputmode="numeric" autocomplete="off" maxlength="5" data-idr="' + h(anahtar) + '" value="' + (v == null ? '' : v) + '"' +
      (yer != null ? ' placeholder="' + h(yer) + '"' : '') + ' aria-label="' + h(etiket) + '">';
  }
  function cubuk(v) {
    if (v == null) return '<span class="idr-yok">–</span>';
    return '<span class="idr-cub"><i style="width:' + Math.min(100, v) + '%"></i></span><span class="idr-yz">' + yz(v) + '</span>';
  }
  function tablo(bas, govde, alt, sinif) {
    return '<div class="tablo-kay"><table class="ptab idr-tab ' + (sinif || '') + '"><thead><tr>' + bas.map(function (b) { return '<th scope="col">' + b + '</th>'; }).join('') + '</tr></thead><tbody>' +
      govde.join('') + '</tbody>' + (alt ? '<tfoot><tr>' + alt.map(function (b) { return '<td>' + b + '</td>'; }).join('') + '</tr></tfoot>' : '') + '</table></div>';
  }

  /* ---------- 1. Genel durum */
  function dikkat() {
    var L = [];
    EV().forEach(function (k) {
      var ek = function (yer, m) { L.push({ yer: yer, ev: k.id, m: '<b>' + h(evAd(k)) + '</b>: ' + m }); };
      PRG().forEach(function (p) {
        var g = gruplar(k.id, p.kod), t = ozet(g).kayit, v = al(k.id, p.kod, 'kayit'), kon = al(k.id, p.kod, 'kontenjan');
        if (p.esit && v != null && g.length && v !== t) ek('kayit', h(p.ad) + ' kaydı ' + v + ' yazılmış, grupların toplamı ' + t + '.');
        if (kon != null && t > kon) ek('grup', h(p.ad) + ' gruplarında ' + t + ' kayıt var, kontenjan ' + kon + '.');
      });
      gruplar(k.id).forEach(function (g) {
        if (g.kayit != null && g.guncel != null && g.guncel > g.kayit) ek('grup', h(g.ad) + ' grubunda güncel sayı (' + g.guncel + ') kayıttan (' + g.kayit + ') fazla.');
      });
      var az = gruplar(k.id).filter(function (g) { return g.kayit && g.guncel != null && g.guncel / g.kayit * 100 < S.ayar.esik; });
      if (az.length) ek('grup', 'devam oranı %' + S.ayar.esik + ' altında: ' + az.map(function (g) { return h(g.ad) + ' (' + g.kayit + ' → ' + g.guncel + ')'; }).join(', ') + '.');
      var bos = gruplar(k.id).filter(function (g) { return g.guncel == null; });
      if (bos.length) ek('grup', bos.map(function (g) { return h(g.ad); }).join(', ') + ' için güncel sayı girilmemiş.');
    });
    return L;
  }
  function git(yer, ev, ic, ad) { return '<button type="button" class="idr-git" data-idr-git="' + yer + '" data-ev="' + h(ev) + '"' + (ad ? ' aria-label="' + h(ad) + '"' : '') + '>' + ic + '</button>'; }
  function ozetHtml() {
    var t = ozet(gruplar()), KM = kumeler(), birden = KM.length > 1;
    if (!t.n) return ust('ozet') + '<p class="pbos">Bu yıl için henüz grup girilmedi. Grup ekleyince özet burada oluşur.</p><button type="button" class="btn primary" data-idr-git="grup" data-ev="">Gruplara git</button>';
    var kart = function (b, a) { return '<div><b>' + b + '</b>' + a + '</div>'; };
    var hucre = function (o) { return '<td class="s">' + (o.n || '–') + '</td><td class="s">' + (o.n ? say(o.kayit) : '–') + '</td><td class="s">' + (o.n ? say(o.guncel) : '–') + '</td>'; };
    var kumeHucre = function (k) { return birden ? KM.map(function (m) { return hucre(ozet(gruplar(k, kumePrg(m)))); }).join('') : ''; };
    var satir = EV().map(function (k) {
      return '<tr><th scope="row">' + git('grup', k.id, h(evAd(k)), evAd(k) + ' gruplarını aç') + '</th>' + kumeHucre(k.id) + hucre(ozet(gruplar(k.id))) + '<td class="c">' + cubuk(ozet(gruplar(k.id)).devam) + '</td></tr>';
    });
    var ogr = {};
    gruplar().forEach(function (g) { var a = (g.ogretmen || '').trim() || 'Öğretmeni yazılmamış'; (ogr[a] = ogr[a] || []).push(g); });
    var ogrS = Object.keys(ogr).sort(function (a, b) { return ogr[b].length - ogr[a].length || a.localeCompare(b, 'tr'); }).map(function (a) {
      var o = ozet(ogr[a]), ev = EV().filter(function (k) { return ogr[a].some(function (g) { return g.kurum_id === k.id; }); }).map(evAd);
      return '<tr><th scope="row">' + h(a) + '</th><td class="s">' + o.n + '</td><td class="s">' + say(o.kayit) + '</td><td class="s">' + say(o.guncel) + '</td><td>' + h(ev.join(', ')) + '</td></tr>';
    });
    var D = dikkat();
    return ust('ozet', 'Sayılar öbür bölümlere yazdıklarından kendiliğinden hesaplanır. Bir bilgi evinin adına basınca grupları açılır.',
      '<button type="button" class="btn" data-idr-is="excel">Excel indir</button><button type="button" class="btn primary" data-idr-is="pdf">PDF raporu</button>') +
      '<div class="psay">' + kart(say(t.kayit), 'kayıtlı öğrenci') + kart(say(t.guncel), 'güncel öğrenci') + kart(t.n, 'grup') + kart(yz(t.devam), 'devam oranı') + '</div>' +
      (t.eksik ? '<p class="note">Devam oranına güncel ya da kayıt sayısı boş olan ' + t.eksik + ' grup katılmaz.</p>' : '') +
      '<h3>Bilgi evlerine göre</h3><div class="tablo-kay"><table class="ptab idr-tab"><thead><tr><th rowspan="2" scope="col">Bilgi evi</th>' + (birden ? KM : []).concat('Toplam').map(function (m) { return '<th colspan="3" scope="colgroup">' + h(m) + '</th>'; }).join('') + '<th rowspan="2" scope="col">Devam</th></tr><tr>' +
      (birden ? KM : []).concat('').map(function () { return '<th scope="col">Grup</th><th scope="col">Kayıt</th><th scope="col">Güncel</th>'; }).join('') + '</tr></thead><tbody>' + satir.join('') + '</tbody><tfoot><tr><th scope="row">Toplam</th>' +
      kumeHucre(null) + hucre(t) + '<td class="c">' + cubuk(t.devam) + '</td></tr></tfoot></table></div>' +
      (S.ayar.goster.dikkat && D.length ? '<details class="idr-dikkat" data-acik="dikkat"' + (S.acik.dikkat === false ? '' : ' open') + '><summary>Kontrol edilecekler (' + D.length + ')</summary><ul class="uyari">' +
        D.map(function (x) { return '<li class="turuncu">' + x.m + ' ' + git(x.yer, x.ev, 'Düzelt') + '</li>'; }).join('') + '</ul></details>' : '') +
      (S.ayar.goster.ogretmen ? '<h3>Öğretmenlere göre</h3>' + tablo(['Öğretmen', 'Grup', 'Kayıt', 'Güncel', 'Bilgi evi'], ogrS, null, 'idr-ogretmen') : '');
  }

  /* ---------- 2. Kayıt ve sınavlar */
  var AYARDUG = '<button type="button" class="btn" data-idr-git="ayar" data-ev="">Sütunları düzenle</button>';
  /* Toplam yüzdesine yalnız sınavı yapmış (payı girilmiş) bilgi evleri katılır */
  function topYuzde(p, s) {
    var l = EV().filter(function (k) { return al(k.id, p, s.a) != null && al(k.id, p, s.b) != null; });
    return yuzde(topB(l, function (k) { return al(k.id, p, s.a); }), top(l, function (k) { return al(k.id, p, s.b); }));
  }
  function kayitHtml() {
    return ust('kayit', 'Yalnız kutulara sayı yaz; yüzdeler, grup sayıları ve toplamlar kendiliğinden çıkar. Kutudan çıkınca kaydedilir. Sınav katılımının toplamına yalnız sayısı girilmiş bilgi evleri katılır.', AYARDUG) +
      (KPRG().length ? '' : '<p class="pbos">Gösterilecek sütun yok. Ayarlar bölümünden sütun ekle.</p>') +
      KPRG().map(function (pr) {
        var st = sutunlar(pr), p = pr.kod;
        var govde = EV().map(function (k) {
          return '<tr><th scope="row">' + h(evAd(k)) + '</th>' + st.map(function (s) {
            if (s.t === 's') return '<td class="s">' + sayiKutu('s|' + k.id + '|' + p + '|' + s.k, al(k.id, p, s.k), evAd(k) + ', ' + s.ad) + '</td>';
            if (s.t === 'g') return '<td class="s">' + (gruplar(k.id, p).length || '–') + '</td>';
            return '<td class="c">' + cubuk(yuzde(al(k.id, p, s.a), al(k.id, p, s.b))) + '</td>';
          }).join('') + '</tr>';
        });
        var alt = ['Toplam'].concat(st.map(function (s) {
          if (s.t === 's') return say(topB(EV(), function (k) { return al(k.id, p, s.k); }));
          return s.t === 'g' ? gruplar(null, p).length || '–' : cubuk(topYuzde(p, s));
        }));
        return '<h3>' + h(pr.ad) + '</h3>' + tablo(['Bilgi evi'].concat(st.map(function (s) { return h(s.ad); })), govde, alt, 'idr-genis');
      }).join('');
  }

  /* ---------- 3. Gruplar */
  function prgSec(v, ek) {
    var l = PRG(); if (v && !l.some(function (p) { return p.kod === v; })) l = [prg(v)].concat(l);
    return '<select ' + ek + ' aria-label="Program">' + l.map(function (p) { return '<option value="' + h(p.kod) + '"' + (p.kod === v ? ' selected' : '') + '>' + h(p.kisa || p.ad) + '</option>'; }).join('') + '</select>';
  }
  function oncekiYil() { var i = A.donemler.filter(function (d) { return d.baslangic; }).sort(function (a, b) { return a.baslangic < b.baslangic ? -1 : 1; }), n = i.findIndex(function (d) { return d.id === S.donem; }); return n > 0 ? i[n - 1] : null; }
  function grupHtml() {
    var evler = EV(), hepsi = S.ev === 'hepsi', ev = evler.find(function (k) { return k.id === S.ev; }) || evler[0];
    if (!ev || !PRG().length) return ust('grup') + '<p class="pbos">Ayarlar bölümünde en az bir bilgi evi ve bir program açık olmalı.</p>';
    var l = gruplar(hepsi ? null : ev.id), t = ozet(l);
    var govde = [];
    (hepsi ? evler : [ev]).forEach(function (k) {
      if (hepsi && gruplar(k.id).length) govde.push('<tr class="idr-evsat"><td colspan="7">' + h(evAd(k)) + '</td></tr>');
      PRG().forEach(function (p) {
        var pl = gruplar(k.id, p.kod); if (!pl.length) return;
        var o = ozet(pl);
        govde.push('<tr class="grup"><td colspan="2"><b>' + h(p.ad) + '</b> <small>' + o.n + ' grup</small></td><td class="s"><b>' + say(o.kayit) + '</b></td><td class="s"><b>' + say(o.guncel) + '</b></td><td class="c">' + cubuk(o.devam) + '</td><td colspan="2"></td></tr>');
        pl.forEach(function (g) {
          var a = 'g|' + g.id + '|';
          govde.push('<tr><td><input type="text" maxlength="40" data-idr="' + a + 'ad" value="' + h(g.ad) + '" aria-label="Grup adı"></td>' +
            '<td><input type="text" maxlength="60" list="idr-ogr" data-idr="' + a + 'ogretmen" value="' + h(g.ogretmen) + '" placeholder="Yazılmamış" aria-label="' + h(g.ad) + ' öğretmeni"></td>' +
            '<td class="s">' + sayiKutu(a + 'kayit', g.kayit, g.ad + ' kayıt') + '</td><td class="s">' + sayiKutu(a + 'guncel', g.guncel, g.ad + ' güncel') + '</td>' +
            '<td class="c">' + cubuk(yuzde(g.guncel, g.kayit)) + '</td><td>' + prgSec(g.program, 'data-idr="' + a + 'program"') + '</td><td class="act"><button type="button" class="btn idr-sil" data-idr-is="grup-sil" data-id="' + g.id + '" aria-label="' + h(g.ad) + ' grubunu sil">Sil</button></td></tr>');
        });
      });
    });
    var pil = function (id, ad, n, on) { return '<button type="button" data-idr-ev="' + id + '" aria-pressed="' + on + '">' + h(ad) + ' <small>' + n + '</small></button>'; };
    var once = !S.veri.grup.length && oncekiYil();
    return ust('grup', 'Önce bilgi evini seç. Kayıt: dönem başında yazılan öğrenci. Güncel: şu an derse gelen öğrenci.',
      '<button type="button" class="btn" data-idr-git="ogretmen" data-ev="">Öğretmenleri düzenle</button><button type="button" class="btn primary" data-idr-is="ekle-ac" aria-expanded="' + S.grupEkle + '">' + (S.grupEkle ? 'Eklemeyi kapat' : 'Grup ekle') + '</button>') +
      '<div class="idr-evler" role="group" aria-label="Bilgi evi">' + evler.map(function (k) { return pil(k.id, evAd(k), gruplar(k.id).length, !hepsi && k.id === ev.id); }).join('') + pil('hepsi', 'Hepsi', gruplar().length, hepsi) + '</div>' +
      adListesi('idr-ogr') +
      (S.grupEkle ? '<form class="ekle-kutu idr-ekle" data-idr-form="grup">' +
        (hepsi ? '<select name="ev" aria-label="Bilgi evi">' + evler.map(function (k) { return '<option value="' + k.id + '">' + h(evAd(k)) + '</option>'; }).join('') + '</select>' : '<b>' + h(evAd(ev)) + '</b><input type="hidden" name="ev" value="' + ev.id + '">') +
        prgSec('', 'name="program"') +
        '<input type="text" name="ad" maxlength="40" required placeholder="Grup adı (KRG-1)" aria-label="Grup adı">' +
        '<input type="text" name="ogretmen" maxlength="60" list="idr-ogr" placeholder="Öğretmen" aria-label="Öğretmen">' +
        '<input class="idr-say" type="text" inputmode="numeric" name="kayit" maxlength="3" placeholder="Kayıt" aria-label="Kayıt"><button class="btn primary" type="submit">Ekle</button></form>' : '') +
      (l.length ? tablo(['Grup', 'Öğretmen', 'Kayıt', 'Güncel', 'Devam', 'Program', ''], govde, ['Toplam', t.n + ' grup', say(t.kayit), say(t.guncel), cubuk(t.devam), '', ''], 'idr-gruplar')
        : '<p class="pbos">' + (hepsi ? 'Bu yıl' : h(evAd(ev)) + ' için') + ' henüz grup yok.</p>') +
      (once ? '<div class="idr-kopya"><p><b>' + h(once.ad) + '</b> yılının grup adlarını ve öğretmenlerini buraya alabilirsin. Öğrenci sayıları boş gelir.</p><button type="button" class="btn" data-idr-is="yil-kopya">' + h(once.ad) + ' gruplarını kopyala</button></div>' : '');
  }

  /* ---------- 4. Öğretmenler: liste (idari_ogretmenler) + bu yılın gruplarında ve toplantı satırlarında geçen adlar.
     Büyük/küçük harf farkı tek kişi sayılır; o.yazim adın geçen bütün yazılışlarıdır. */
  function duz(a) { return String(a || '').trim().replace(/\s+/g, ' ').toLocaleLowerCase('tr'); }
  function ogretmenler() {
    var m = {}, al_ = function (ad) {
      ad = String(ad || '').trim(); if (!ad) return null;
      var o = m[duz(ad)] = m[duz(ad)] || { ad: ad, yazim: [], grup: [], musait: false, not: '' };
      if (o.yazim.indexOf(ad) < 0) o.yazim.push(ad);
      return o;
    };
    (S.veri.ogretmen || []).forEach(function (x) { var o = al_(x.ad); o.not = o.not || x.aciklama || ''; });
    S.veri.grup.forEach(function (g) { var o = al_(g.ogretmen); if (o) o.grup.push(g); });
    S.veri.musait.forEach(function (x) { var o = al_(x.ad); if (o) o.musait = true; });
    return Object.keys(m).map(function (k) { m[k].k = k; return m[k]; }).sort(function (a, b) { return a.ad.localeCompare(b.ad, 'tr'); });
  }
  function ogrBul(k) { return ogretmenler().find(function (o) { return o.k === k; }); }
  function adListesi(id) { return '<datalist id="' + id + '">' + ogretmenler().map(function (o) { return '<option value="' + h(o.ad) + '">'; }).join('') + '</datalist>'; }
  function ogretmenHtml() {
    if (!S.veri.ogretmen) return ust('ogretmen') + '<p class="pbos">Öğretmen listesi henüz kurulmadı (41. SQL dosyası).</p>';
    var L = ogretmenler(), bosta = S.veri.grup.filter(function (g) { return !(g.ogretmen || '').trim(); }).length;
    var hesap = {}; (A.kisiler || []).forEach(function (k) { hesap[duz(k.ad_soyad)] = k; });
    return ust('ogretmen', 'Adı değiştirince bütün gruplarda ve toplantı saatlerinde de değişir. Aynı kişi iki adla yazılmışsa kısa adın yerine tam adını yaz: ikisi birleşir.',
      '<a class="btn" href="panel.html?bolum=ogretmenler-ve-yetkiler">Site hesapları</a>') +
      '<form class="ekle-kutu idr-ekle idr-ogrekle" data-idr-form="ogretmen"><b>Öğretmen ekle</b><input type="text" name="ad" maxlength="60" required placeholder="Ad soyad" aria-label="Ad soyad">' +
      '<input type="text" name="not" maxlength="120" placeholder="Not (branş, görev)" aria-label="Not"><label class="idr-tik"><input type="checkbox" name="saat"> Toplantı saatlerine de ekle</label><button class="btn primary" type="submit">Ekle</button></form>' +
      adListesi('idr-ogr2') +
      (L.length ? tablo(['Ad soyad', 'Grup', 'Güncel öğrenci', 'Bilgi evi', 'Toplantı saati', 'Site hesabı', 'Not', ''], L.map(function (o) {
        var ev = A.kurumlar.filter(function (k) { return o.grup.some(function (g) { return g.kurum_id === k.id; }); }).map(evAd), hs = hesap[o.k];
        return '<tr><td><input type="text" class="idr-ad" maxlength="60" list="idr-ogr2" data-idr="o|' + h(o.k) + '|ad" value="' + h(o.ad) + '" aria-label="' + h(o.ad) + ', ad soyad"></td>' +
          '<td class="s">' + (o.grup.length || '–') + '</td><td class="s">' + say(ozet(o.grup).guncel) + '</td><td>' + h(ev.join(', ') || '–') + '</td><td>' + (o.musait ? 'Yazıldı' : '–') + '</td>' +
          '<td>' + (hs ? (hs.durum === 'aktif' ? 'Var' : 'Var, aktif değil') : 'Yok') + '</td>' +
          '<td><input type="text" maxlength="120" data-idr="o|' + h(o.k) + '|not" value="' + h(o.not) + '" aria-label="' + h(o.ad) + ', not"></td>' +
          '<td class="act"><button type="button" class="btn idr-sil" data-idr-is="ogretmen-sil" data-id="' + h(o.k) + '" aria-label="' + h(o.ad) + ' öğretmenini sil">Sil</button></td></tr>';
      }), null, 'idr-ogrler') : '<p class="pbos">Henüz öğretmen yok.</p>') +
      (bosta ? '<p class="note">' + bosta + ' grubun öğretmeni yazılmamış. <button type="button" class="idr-git" data-idr-git="grup" data-ev="hepsi">Gruplara git</button></p>' : '');
  }
  function rpcYenile(ad, d) {
    yaz(function () { return SB.rpc(ad, d).then(function (r) { if (r.error) throw r.error; return yukle().then(ciz); }); });
  }
  function ogretmenDegisti(k, alan, v) {
    var o = ogrBul(k); if (!o) return ciz();
    v = v.trim().replace(/\s+/g, ' ');
    if (alan === 'not') {
      if (v === o.not) return ciz();
      var kay = S.veri.ogretmen.find(function (x) { return duz(x.ad) === k; }), ad = kay ? kay.ad : o.ad, z = A.zumre;
      if (kay) kay.aciklama = v; else S.veri.ogretmen.push({ ad: ad, aciklama: v });
      ciz();
      return yaz(function () { return SB.from('idari_ogretmenler').upsert({ zumre_id: z, ad: ad, aciklama: v || null }, { onConflict: 'zumre_id,ad' }); });
    }
    if (!v) return red('Ad boş olamaz.');
    if (v === o.ad && o.yazim.length < 2) return ciz();
    var b = duz(v) !== k && ogrBul(duz(v));
    if (b && !confirm(o.ad + ' ile ' + b.ad + ' aynı kişi olarak birleştirilsin mi?\n\n' + o.ad + ' adına yazılı gruplar ' + b.ad + ' adına geçer. Geri ayırmak için grupları tek tek düzeltmen gerekir.')) return zorCiz();
    rpcYenile('idari_ogretmen_adi', { p_zumre: A.zumre, p_eski: o.yazim.concat(b ? b.yazim : []), p_yeni: b ? b.ad : v });
  }
  /* Vazgeçilen yazı kutuda kalmasın: ciz() odaktaki kutunun yazısını korur */
  function zorCiz() { if (document.activeElement && KOK.contains(document.activeElement)) document.activeElement.blur(); S.hata = S.bilgi = ''; ciz(); }
  function ogretmenSil(k) {
    var o = ogrBul(k); if (!o) return;
    if (!confirm(o.ad + ' öğretmen listesinden silinsin mi?' + (o.grup.length ? '\n\n' + donemAd() + ' yılındaki ' + o.grup.length + ' grubunun öğretmeni boş kalır; gruplar ve öğrenci sayıları silinmez.' : '') + (o.musait ? '\nToplantı saatleri de silinir.' : ''))) return;
    rpcYenile('idari_ogretmen_sil', { p_zumre: A.zumre, p_adlar: o.yazim, p_donem: S.donem });
  }

  /* ---------- 5. Sınav kitapçığı */
  function kitAdet(k, s) { var v = al(k, s.p, s.alan); return v == null && s.kaynak ? al(k, s.p, s.kaynak) : v; }
  function kitapcikHtml() {
    var L = SINAV();
    return ust('kitapcik', 'Basılacak kitapçık sayısı. Boş kutudaki soluk sayı kendiliğinden gelir (kontenjan ya da kayıt). Yedek istersen üstüne kendi sayını yaz; silersen yine otomatik sayıya döner.', AYARDUG.replace('Sütunları', 'Sınavları')) +
      (!L.length ? '<p class="pbos">Henüz sınav yok. Ayarlar bölümünde programın altına sınav ekle.</p>' : tablo(['Bilgi evi'].concat(L.map(function (s) { return h(s.ad); })), EV().map(function (k) {
        return '<tr><th scope="row">' + h(evAd(k)) + '</th>' + L.map(function (s) {
          var o = s.kaynak ? al(k.id, s.p, s.kaynak) : null;
          return '<td class="s">' + sayiKutu('s|' + k.id + '|' + s.p + '|' + s.alan, al(k.id, s.p, s.alan), evAd(k) + ', ' + s.ad, o == null ? '' : o) + '</td>'; }).join('') + '</tr>';
      }), ['Toplam'].concat(L.map(function (s) { return say(topB(EV(), function (k) { return kitAdet(k.id, s); })); }))));
  }

  /* ---------- 6. Toplantı saatleri */
  function dk(s) { var m = /^(\d{1,2})(?:[.:](\d{2}))?$/.exec(s); if (!m) return null; var v = +m[1] * 60 + +(m[2] || 0); return +m[1] < 24 && +(m[2] || 0) < 60 ? v : null; }
  function ss(v) { return ('0' + Math.floor(v / 60)).slice(-2) + '.' + ('0' + v % 60).slice(-2); }
  /* "09.30-15.30" → {bas,bit}; "izin", "yok" ve boş → uygun değil; başka yazı → hatalı */
  function saatCoz(y) {
    y = String(y || '').trim().toLocaleLowerCase('tr');
    if (!y || y === 'izin' || y === 'yok') return { y: y };
    var p = y.split(/\s*[-–]\s*/), a = p.length === 2 ? dk(p[0]) : null, b = p.length === 2 ? dk(p[1]) : null;
    if (a == null || b == null || b <= a) return { y: y, hatali: true };
    return { y: ss(a) + '-' + ss(b), bas: a, bit: b };
  }
  /* Bir günde en çok kişinin birlikte uygun olduğu, en az S.ayar.sure dakikalık en uzun aralık */
  function enUygun(gun) {
    var l = S.veri.musait.map(function (m) { var c = saatCoz(m.gunler[gun]); return { ad: m.ad, bas: c.bas, bit: c.bit }; }), en = null;
    l.forEach(function (x) { if (x.bas == null) return;
      l.forEach(function (z) {
        if (z.bit == null || z.bit - x.bas < S.ayar.sure) return;
        var v = l.filter(function (w) { return w.bas != null && w.bas <= x.bas && w.bit >= z.bit; });
        if (v.length && (!en || v.length > en.kisi.length || (v.length === en.kisi.length && z.bit - x.bas > en.bit - en.bas))) en = { gun: gun, bas: x.bas, bit: z.bit, kisi: v };
      }); });
    if (en) en.yok = l.filter(function (w) { return en.kisi.indexOf(w) < 0; }).map(function (w) { return w.ad; });
    return en;
  }
  function onerilen() {
    return [1, 2, 3, 4, 5, 6, 7].map(enUygun).filter(function (x) { return x && x.kisi.length > 1; })
      .sort(function (a, b) { return b.kisi.length - a.kisi.length || (b.bit - b.bas) - (a.bit - a.bas); }).slice(0, 3);
  }
  function toplantiHtml() {
    var M = S.veri.musait, O = onerilen();
    return ust('toplanti', 'Saati <b>09.30-15.30</b> gibi yaz. İzin günü için <b>izin</b>, uygun değilse <b>yok</b> yaz. Öneriler en az ' + S.ayar.sure + ' dakikalık ortak zamanı arar.') +
      (O.length ? '<div class="idr-oneri">' + O.map(function (o, i) {
        return '<div' + (i ? '' : ' class="ilk"') + '><small>' + (i ? 'Diğer seçenek' : 'En uygun zaman') + '</small><b>' + GUN[o.gun - 1] + ' ' + ss(o.bas) + '–' + ss(o.bit) + '</b><span>' + M.length + ' kişiden ' + o.kisi.length + ' kişi uygun' +
          (o.yok.length ? '<br>Uygun olmayan: ' + h(o.yok.join(', ')) : '') + '</span></div>'; }).join('') + '</div>' : '') +
      (M.length ? tablo(['Öğretmen'].concat(GUN, ['']), M.map(function (m) {
        return '<tr><td><input type="text" class="idr-ad" maxlength="60" data-idr="m|' + m.id + '|ad" value="' + h(m.ad) + '" aria-label="Ad soyad"></td>' + GUN.map(function (g, i) {
          var c = saatCoz(m.gunler[i + 1]);
          return '<td><input type="text" maxlength="20" class="idr-saat ' + (c.hatali ? 'hatali' : c.bas != null ? 'var' : 'yok') + '" data-idr="m|' + m.id + '|' + (i + 1) + '" value="' + h(c.y) + '"' +
            (c.hatali ? ' aria-invalid="true" title="Anlaşılmadı. Örnek: 09.30-15.30"' : '') + ' aria-label="' + h(m.ad + ', ' + g) + '"></td>'; }).join('') +
          '<td class="act"><button type="button" class="btn idr-sil" data-idr-is="musait-sil" data-id="' + m.id + '" aria-label="' + h(m.ad) + ' satırını sil">Sil</button></td></tr>';
      }), null, 'idr-saatler') : '<p class="pbos">Henüz kimse eklenmedi.</p>') +
      '<form class="ekle-kutu idr-ekle" data-idr-form="musait"><b>Öğretmen ekle</b><input type="text" name="ad" maxlength="60" list="idr-ogr3" required placeholder="Ad soyad" aria-label="Ad soyad"><button class="btn primary" type="submit">Ekle</button></form>' + adListesi('idr-ogr3');
  }

  /* ---------- 7. Ayarlar. data-idr="a|yol": yol S.ayar içindeki yer (programlar.0.ad) */
  function yolAl(y) { return y.split('.').reduce(function (o, k) { return o == null ? o : o[k]; }, S.ayar); }
  function ayMetin(y, etiket, en) { return '<input type="text" maxlength="' + (en || 60) + '" data-idr="a|' + y + '" value="' + h(yolAl(y)) + '" aria-label="' + h(etiket) + '">'; }
  function ayTik(y, etiket, ters) { return '<label class="idr-tik"><input type="checkbox" data-idr="a|' + y + '"' + (ters ? ' data-ters="1"' : '') + (!!yolAl(y) !== !!ters ? ' checked' : '') + '> ' + h(etiket) + '</label>'; }
  function aySec(y, l, etiket) { var v = yolAl(y) || ''; return '<select data-idr="a|' + y + '" aria-label="' + h(etiket) + '">' + l.map(function (x) { return '<option value="' + h(x[0]) + '"' + (x[0] === v ? ' selected' : '') + '>' + h(x[1]) + '</option>'; }).join('') + '</select>'; }
  function ayOk(liste, i, n, ad) {
    var b = function (yon, ok, soz, kapali) { return '<button type="button" class="btn idr-ok" data-idr-is="tasi" data-yol="' + liste + '" data-i="' + i + '" data-yon="' + yon + '" aria-label="' + h(ad) + ' ' + soz + '"' + (kapali ? ' disabled' : '') + '>' + ok + '</button>'; };
    return '<span class="idr-oklar">' + b(-1, '↑', 'yukarı', !i) + b(1, '↓', 'aşağı', i === n - 1) + '</span>';
  }
  function aySil(liste, i, ad) { return '<button type="button" class="btn idr-sil" data-idr-is="ay-sil" data-yol="' + liste + '" data-i="' + i + '" aria-label="' + h(ad) + ' sil">Sil</button>'; }
  function ayEkle(tur, i, yazi) { return '<button type="button" class="btn" data-idr-is="ay-ekle" data-tur="' + tur + '" data-i="' + i + '">' + yazi + '</button>'; }
  function ayarHtml() {
    if (S.ayarYok) return ust('ayar') + '<p class="pbos">Ayarlar tablosu henüz kurulmadı (40. SQL dosyası). Kurulana kadar varsayılan düzen kullanılır.</p>';
    var pr = S.ayar.programlar, ev = evHepsi();
    var ac = function (k, baslik, ek, ic) { return '<details class="idr-ay" data-acik="' + h(k) + '"' + (S.acik[k] ? ' open' : '') + '><summary><b>' + h(baslik) + '</b> <small>' + h(ek) + '</small></summary><div class="idr-ayic">' + ic + '</div></details>'; };
    return ust('ayar', 'Değişiklik hemen kaydedilir ve bütün eğitim yıllarında geçerlidir. Gizlediğin şey tablolara ve toplamlara katılmaz, ama sayıları silinmez; yeniden açınca geri gelir.') +
      '<h3>Programlar</h3><p class="note">Bir programa basınca adı, sütunları ve sınavları açılır.</p>' +
      pr.map(function (p, i) {
        var y = 'programlar.' + i, sayilar = p.sutun.filter(function (s) { return s.t === 's'; }).map(function (s) { return [s.k, s.ad]; });
        return ac('p-' + p.kod, p.ad, [p.kume || 'Diğer', p.gizli && 'gizli'].filter(Boolean).join(' · '),
          '<div class="idr-alan"><label>Adı ' + ayMetin(y + '.ad', 'Program adı') + '</label><label>Kısa adı ' + ayMetin(y + '.kisa', 'Kısa ad', 20) + '</label><label>Genel durumda başlığı ' + ayMetin(y + '.kume', 'Genel durumdaki başlığı', 40) + '</label></div>' +
          '<div class="idr-tikler">' + ayTik(y + '.gizli', 'Göster', true) + ayTik(y + '.esit', 'Kayıt, grupların toplamından farklıysa uyar') + '</div>' +
          '<h4>Kayıt ve sınavlar sütunları</h4>' + (p.sutun.length ? '<ul class="idr-liste">' + p.sutun.map(function (s, j) {
            var z = y + '.sutun.' + j;
            return '<li>' + ayOk(y + '.sutun', j, p.sutun.length, s.ad) + ayMetin(z + '.ad', 'Sütun adı', 30) + '<span class="idr-tur">' + (s.t === 's' ? 'Yazılan sayı' : s.t === 'g' ? 'Grup sayısı (otomatik)' :
              aySec(z + '.a', sayilar, 'Yüzdesi alınan') + ' ÷ ' + aySec(z + '.b', sayilar, 'Bölünen toplam')) + '</span>' + ayTik(z + '.gizli', 'Göster', true) + aySil(y + '.sutun', j, s.ad) + '</li>'; }).join('') + '</ul>' : '<p class="note">Sütun yok; bu program yalnız Gruplar bölümünde görünür.</p>') +
          '<div class="ad-duzen">' + ayEkle('sayi', i, 'Sayı sütunu ekle') + (sayilar.length > 1 ? ayEkle('yuzde', i, 'Yüzde sütunu ekle') : '') + (p.sutun.some(function (s) { return s.t === 'g'; }) ? '' : ayEkle('grup', i, 'Grup sayısı ekle')) + '</div>' +
          '<h4>Sınav kitapçıkları</h4>' + (p.kitap.length ? '<ul class="idr-liste">' + p.kitap.map(function (s, j) {
            var z = y + '.kitap.' + j;
            return '<li>' + ayOk(y + '.kitap', j, p.kitap.length, s.ad) + ayMetin(z + '.ad', 'Sınav adı', 30) + '<span class="idr-tur">Adet: ' + aySec(z + '.kaynak', [['', 'Elle yazılır']].concat(sayilar), 'Adet nereden gelsin') + '</span>' + ayTik(z + '.gizli', 'Göster', true) + aySil(y + '.kitap', j, s.ad) + '</li>'; }).join('') + '</ul>' : '') +
          '<div class="ad-duzen">' + ayEkle('kitap', i, 'Sınav ekle') + '</div>' +
          '<div class="idr-aydip">' + ayOk('programlar', i, pr.length, p.ad) + '<span>Programın sırası</span>' + aySil('programlar', i, p.ad).replace('>Sil<', '>Programı sil<') + '</div>');
      }).join('') +
      '<form class="ekle-kutu idr-ekle" data-idr-form="program"><b>Program ekle</b><input type="text" name="ad" maxlength="60" required placeholder="Programın adı" aria-label="Programın adı"><button class="btn primary" type="submit">Ekle</button></form>' +
      '<h3>Bilgi evleri</h3><ul class="idr-liste">' + ev.map(function (e, i) {
        return '<li>' + ayOk('ev', i, ev.length, evAd(e.k)) + '<span class="idr-evad">' + h(evAd(e.k)) + '</span><label class="idr-tik"><input type="checkbox" data-idr="e|' + e.k.id + '"' + (e.gizli ? '' : ' checked') + '> Göster</label></li>'; }).join('') + '</ul>' +
      '<h3>Uyarı ve toplantı sınırları</h3><div class="idr-alan"><label>Devam oranı şunun altındaysa uyar (%) ' + sayiKutu('a|esik', S.ayar.esik, 'Devam uyarı sınırı, yüzde') + '</label><label>En kısa toplantı süresi (dakika) ' + sayiKutu('a|sure', S.ayar.sure, 'En kısa toplantı süresi, dakika') + '</label></div>' +
      '<h3>Genel durumda göster</h3><div class="idr-tikler">' + ayTik('goster.dikkat', 'Kontrol edilecekler') + ayTik('goster.ogretmen', 'Öğretmenlere göre') + '</div>' +
      '<h3>PDF raporu</h3><div class="idr-alan"><label>Raporun başlığı ' + ayMetin('rapor.baslik', 'Raporun başlığı', 80) + '</label></div><div class="idr-tikler">' +
      [['grup', 'Gruplar ve öğrenciler'], ['kayit', 'Kayıt ve sınavlar'], ['kitapcik', 'Sınav kitapçığı'], ['ogretmen', 'Öğretmenlere göre'], ['toplanti', 'Toplantı saatleri']].map(function (x) { return ayTik('rapor.' + x[0], x[1]); }).join('') + '</div>';
  }
  function ayarKaydet() {
    var v = kopya(S.ayar), z = A.zumre;
    ciz();
    return yaz(function () { return SB.from('idari_ayar').upsert({ zumre_id: z, ayar: v, guncelleme: new Date().toISOString() }, { onConflict: 'zumre_id' }); });
  }
  function ayarDegisti(el, yol) {
    var p = yol.split('.'), son = p.pop(), o = p.length ? yolAl(p.join('.')) : S.ayar, v;
    if (el.type === 'checkbox') v = el.checked !== !!el.dataset.ters;
    else if (yol === 'esik' || yol === 'sure') {
      v = sayi(el.value);
      if (v == null || v !== v || (yol === 'esik' ? v > 100 : v < 10 || v > 480)) return red(yol === 'esik' ? 'Oran için 0 ile 100 arasında bir sayı yaz.' : 'Süre için 10 ile 480 arasında bir sayı yaz.');
    } else { v = el.value.trim(); if (!v && son !== 'kaynak' && son !== 'kume' && son !== 'kisa') return red('Ad boş olamaz.'); }
    if (o[son] === v) return ciz();
    o[son] = v; ayarKaydet();
  }
  function evSiraYaz(l) { S.ayar.ev = l.map(function (e) { return { id: e.k.id, gizli: e.gizli }; }); }
  function yeniKod(on) { return on + Math.random().toString(36).slice(2, 8); }
  function ayarEkle(tur, i) {
    var p = S.ayar.programlar[i], ss = p.sutun.filter(function (s) { return s.t === 's'; });
    if (tur === 'sayi') p.sutun.push(S_(yeniKod('x'), 'Yeni sütun'));
    if (tur === 'yuzde') p.sutun.push(Y_('Yeni yüzde', ss[ss.length - 1].k, ss[0].k));
    if (tur === 'grup') p.sutun.push(G_());
    if (tur === 'kitap') p.kitap.push({ k: yeniKod('k'), ad: 'Yeni sınav', kaynak: '' });
    ayarKaydet();
    var l = tur === 'kitap' ? 'kitap' : 'sutun', y = KOK.querySelector('[data-idr="a|programlar.' + i + '.' + l + '.' + (p[l].length - 1) + '.ad"]');
    if (y) { y.focus(); y.select(); }
  }
  function tasi(b) {
    var l = b.dataset.yol, i = +b.dataset.i, j = i + +b.dataset.yon, d = l === 'ev' ? evHepsi() : yolAl(l);
    if (!d[j]) return;
    d.splice(j, 0, d.splice(i, 1)[0]);
    if (l === 'ev') evSiraYaz(d);
    if (l === 'programlar') S.veri.grup.sort(grAnahtar);
    ayarKaydet();
    var y = KOK.querySelectorAll('[data-idr-is="tasi"][data-yol="' + l + '"][data-i="' + j + '"]'), x = Array.prototype.find.call(y, function (q) { return q.dataset.yon === b.dataset.yon && !q.disabled; }) || Array.prototype.find.call(y, function (q) { return !q.disabled; });
    if (x) x.focus();
  }
  /* Sayısı ya da grubu olan (hangi yıl olursa olsun) program ve sütun silinmez, gizlenir */
  function ayarSil(yol, i) {
    var l = yolAl(yol), x = l[i], p = yol === 'programlar' ? x : S.ayar.programlar[+yol.split('.')[1]], kod = x.t === 'y' || x.t === 'g' ? null : x.k;
    var q = function (t, a) { var s = SB.from(t).select('program').eq('zumre_id', A.zumre).eq('program', p.kod); return sec((a ? s.eq('alan', a) : s).limit(1)); };
    var bak = yol === 'programlar' ? Promise.all([q('idari_sayilar'), q('idari_gruplar')]) : kod ? Promise.all([q('idari_sayilar', kod)]) : Promise.resolve([]);
    SIRA.then(function () { return bak; }).then(function (r) {
      if (r.some(function (y) { return y.length; })) { S.bilgi = ''; S.hata = x.ad + ' silinmedi: içinde kayıtlı sayı ya da grup var. Göster işaretini kaldırarak gizleyebilirsin.'; return durumYaz(); }
      if (l.indexOf(x) < 0 || !confirm(x.ad + ' silinsin mi?')) return;
      l.splice(l.indexOf(x), 1);
      if (kod && yol !== 'programlar') {
        p.sutun = p.sutun.filter(function (s) { return s.t !== 'y' || (s.a !== kod && s.b !== kod); });
        p.kitap.forEach(function (s) { if (s.kaynak === kod) s.kaynak = ''; });
      }
      ayarKaydet();
    }).catch(function (e) { S.bilgi = ''; S.hata = 'Silinemedi: ' + ((e && e.message) || e); durumYaz(); });
  }

  /* ---------- Çizim: imleç ve yazılmakta olan kutu korunur */
  var HTML = { ozet: ozetHtml, kayit: kayitHtml, grup: grupHtml, ogretmen: ogretmenHtml, kitapcik: kitapcikHtml, toplanti: toplantiHtml, ayar: ayarHtml };
  function ciz() {
    var a = document.activeElement, an = a && a.getAttribute && KOK.contains(a) ? a.getAttribute('data-idr') : null;
    var kutu = an && a.closest('[data-idr-kok]').getAttribute('data-idr-kok'), v = an && a.value, metin = an && a.type === 'text', sb = metin && a.selectionStart, sn = metin && a.selectionEnd;
    KOK.querySelectorAll('[data-idr-kok]').forEach(function (el) {
      var k = el.getAttribute('data-idr-kok'), kay = Array.prototype.map.call(el.querySelectorAll('.tablo-kay'), function (t) { return t.scrollLeft; });
      if (S.yuk === 'yok') { el.innerHTML = '<h2>' + BOLUM[k] + '</h2><p class="pbos">' + h(S.hata) + '</p>'; return; }
      if (!S.veri) { el.innerHTML = '<h2>' + BOLUM[k] + '</h2><p class="note">Yükleniyor…</p>'; return; }
      el.innerHTML = HTML[k]();
      el.querySelectorAll('.tablo-kay').forEach(function (t, i) { t.scrollLeft = kay[i] || 0; });
    });
    if (!an) return;
    var y = Array.prototype.find.call(KOK.querySelectorAll('[data-idr-kok="' + kutu + '"] [data-idr]'), function (x) { return x.getAttribute('data-idr') === an; });
    if (y && !metin) y.focus({ preventScroll: true });
    else if (y) { y.focus({ preventScroll: true }); if (y.value !== v) y.dataset.idrEski = y.value; y.value = v; try { y.setSelectionRange(sb, sn); } catch (e) {} }
  }

  /* ---------- Yazma */
  function sayi(y) { y = String(y).trim(); return y === '' ? null : /^\d{1,5}$/.test(y) ? +y : NaN; }
  function degisti(el) {
    var p = el.getAttribute('data-idr').split('|'), n;
    if (p[0] === 'a') return ayarDegisti(el, p[1]);
    if (p[0] === 'o') return ogretmenDegisti(p[1], p[2], el.value);
    if (p[0] === 'e') { var el2 = evHepsi(); el2.find(function (x) { return x.k.id === p[1]; }).gizli = !el.checked; evSiraYaz(el2); return ayarKaydet(); }
    if (p[0] === 's') {
      n = sayi(el.value);
      if (n !== n) return red('Yalnız sayı yaz.');
      var anahtar = p.slice(1).join('|'), satir = { donem_id: S.donem, zumre_id: A.zumre, kurum_id: p[1], program: p[2], alan: p[3] };
      if (n === al(p[1], p[2], p[3])) return ciz();
      if (n == null) delete S.veri.say[anahtar]; else S.veri.say[anahtar] = n;
      yaz(function () {
        if (n == null) return SB.from('idari_sayilar').delete().match(satir);
        return SB.from('idari_sayilar').upsert(Object.assign({ deger: n }, satir), { onConflict: 'donem_id,zumre_id,kurum_id,program,alan' });
      });
    } else if (p[0] === 'g') {
      var g = S.veri.grup.find(function (x) { return x.id === p[1]; }), v = el.value.trim();
      if (p[2] === 'kayit' || p[2] === 'guncel') { v = sayi(v); if (v !== v || v > 999) return red('0 ile 999 arasında bir sayı yaz.'); }
      else if (p[2] === 'ad' && !v) return red('Grup adı boş olamaz.');
      else v = v || null;
      if (g[p[2]] === v) return ciz();
      g[p[2]] = v; S.veri.grup.sort(grAnahtar);
      var d = {}; d[p[2]] = v;
      yaz(function () { return SB.from('idari_gruplar').update(d).eq('id', p[1]); });
    } else {
      var m = S.veri.musait.find(function (x) { return x.id === p[1]; }), e = {};
      if (p[2] === 'ad') { if (!el.value.trim()) return red('Ad boş olamaz.'); m.ad = e.ad = el.value.trim(); }
      else { m.gunler = Object.assign({}, m.gunler); var c = saatCoz(el.value).y; if (c) m.gunler[p[2]] = c; else delete m.gunler[p[2]]; e.gunler = m.gunler; }
      yaz(function () { return SB.from('idari_musait').update(e).eq('id', p[1]); });
    }
    ciz();
  }
  function red(m) { S.hata = m; S.bilgi = ''; ciz(); }
  function ekle(f) {
    var tur = f.getAttribute('data-idr-form'), ad = f.elements.ad.value.trim(), t = 'idari_gruplar', satir;
    if (!ad) return;
    if (tur === 'program') {
      var kod = yeniKod('P').toUpperCase(); S.acik['p-' + kod] = true;
      S.ayar.programlar.push({ kod: kod, ad: ad, kisa: ad.slice(0, 20), kume: AKADEMI, esit: true, sutun: [G_(), S_('kayit', 'Kayıt'), S_('kontenjan', 'Kontenjan'), Y_('Doluluk', 'kayit', 'kontenjan')], kitap: [] });
      return ayarKaydet();
    }
    if (tur === 'ogretmen') {
      ad = ad.replace(/\s+/g, ' ');
      if (ogrBul(duz(ad))) { S.bilgi = ''; S.hata = ad + ' listede zaten var.'; return durumYaz(); }
      var yeni = { zumre_id: A.zumre, ad: ad, aciklama: f.elements.not.value.trim() || null }, saat = f.elements.saat.checked && { donem_id: S.donem, zumre_id: A.zumre, ad: ad, gunler: {} };
      f.querySelector('button').disabled = true;
      return yaz(function () {
        return SB.from('idari_ogretmenler').insert(yeni).then(function (r) { if (r.error) throw r.error; return saat ? SB.from('idari_musait').insert(saat) : r; })
          .then(function (r) { if (r.error) throw r.error; return yukle().then(ciz); });
      });
    }
    satir = { donem_id: S.donem, zumre_id: A.zumre, ad: ad };
    if (tur === 'grup') {
      var n = sayi(f.elements.kayit.value); if (n !== n || n > 999) { S.hata = 'Kayıt için 0 ile 999 arasında bir sayı yaz.'; return durumYaz(); }
      if (gruplar(f.elements.ev.value).some(function (g) { return g.ad.toLocaleLowerCase('tr') === ad.toLocaleLowerCase('tr'); })) { S.hata = ad + ' bu bilgi evinde zaten var.'; return durumYaz(); }
      Object.assign(satir, { kurum_id: f.elements.ev.value, program: f.elements.program.value, ogretmen: f.elements.ogretmen.value.trim() || null, kayit: n });
    } else { t = 'idari_musait'; satir.gunler = {}; }
    f.querySelector('button').disabled = true;
    yaz(function () { return SB.from(t).insert(satir).then(function (r) { if (r.error) throw r.error; return yukle().then(ciz); }); });
  }
  function sil(tablo, id) {
    var l = tablo === 'idari_gruplar' ? S.veri.grup : S.veri.musait, x = l.find(function (y) { return y.id === id; });
    if (!x || !confirm(x.ad + ' silinsin mi? Bu işlem geri alınamaz.')) return;
    l.splice(l.indexOf(x), 1); ciz();
    yaz(function () { return SB.from(tablo).delete().eq('id', id); });
  }

  function yilKopya() {
    var o = oncekiYil(), z = A.zumre, d = S.donem; if (!o) return;
    yaz(function () {
      return sec(SB.from('idari_gruplar').select('kurum_id, program, ad, ogretmen').eq('donem_id', o.id).eq('zumre_id', z)).then(function (l) {
        if (!l.length) throw new Error(o.ad + ' yılında grup yok.');
        return SB.from('idari_gruplar').insert(l.map(function (g) { return { donem_id: d, zumre_id: z, kurum_id: g.kurum_id, program: g.program, ad: g.ad, ogretmen: g.ogretmen }; }));
      }).then(function (r) { if (r.error) throw r.error; return yukle().then(ciz); });
    });
  }

  /* ---------- Rapor: PDF (tarayıcının yazdırma penceresi) ve Excel */
  function raporTablolari() {
    var ev = EV(), T = [], L = SINAV(), t = ozet(gruplar()), ogr = {};
    T.push({ tur: 'grup', ad: 'Gruplar ve öğrenciler', bas: ['Bilgi evi', 'Program', 'Grup', 'Kayıt', 'Güncel', 'Devam'], satir: [].concat.apply([], ev.map(function (k) {
      return PRG().map(function (p) { var o = ozet(gruplar(k.id, p.kod)); return o.n ? [evAd(k), p.ad, o.n, o.kayit, say(o.guncel), yz(o.devam)] : null; }).filter(Boolean); })),
      alt: ['Toplam', '', t.n, t.kayit, t.guncel, yz(t.devam)] });
    KPRG().forEach(function (pr) {
      var p = pr.kod, st = sutunlar(pr);
      T.push({ tur: 'kayit', ad: pr.ad, bas: ['Bilgi evi'].concat(st.map(function (s) { return s.ad; })), satir: ev.map(function (k) {
        return [evAd(k)].concat(st.map(function (s) { return s.t === 's' ? say(al(k.id, p, s.k)) : s.t === 'g' ? gruplar(k.id, p).length || '–' : yz(yuzde(al(k.id, p, s.a), al(k.id, p, s.b))); })); }),
        alt: ['Toplam'].concat(st.map(function (s) { return s.t === 's' ? say(topB(ev, function (k) { return al(k.id, p, s.k); })) : s.t === 'g' ? gruplar(null, p).length || '–' : yz(topYuzde(p, s)); })) });
    });
    if (L.length) T.push({ tur: 'kitapcik', ad: 'Sınav kitapçığı', bas: ['Bilgi evi'].concat(L.map(function (s) { return s.ad; })), satir: ev.map(function (k) { return [evAd(k)].concat(L.map(function (s) { return say(kitAdet(k.id, s)); })); }),
      alt: ['Toplam'].concat(L.map(function (s) { return say(topB(ev, function (k) { return kitAdet(k.id, s); })); })) });
    gruplar().forEach(function (g) { var a = (g.ogretmen || '').trim() || 'Öğretmeni yazılmamış'; (ogr[a] = ogr[a] || []).push(g); });
    T.push({ tur: 'ogretmen', ad: 'Öğretmenlere göre', bas: ['Öğretmen', 'Grup', 'Kayıt', 'Güncel', 'Devam'], satir: Object.keys(ogr).sort(function (a, b) { return a.localeCompare(b, 'tr'); }).map(function (a) { var o = ozet(ogr[a]); return [a, o.n, o.kayit, say(o.guncel), yz(o.devam)]; }) });
    T.push({ tur: 'toplanti', ad: 'Toplantı saatleri', bas: ['Öğretmen'].concat(GUN), satir: S.veri.musait.map(function (m) { return [m.ad].concat(GUN.map(function (_, i) { return m.gunler[i + 1] || ''; })); }) });
    return T;
  }
  function donemAd() { return (A.donemler.find(function (d) { return d.id === S.donem; }) || {}).ad || ''; }
  function excel() {
    var L = raporTablolari().map(function (t) { return { name: t.ad, widths: t.bas.map(function (_, i) { return i ? 14 : 24; }), rows: [t.bas].concat(t.satir, t.alt ? [t.alt] : []) }; });
    L.splice(1, 0, { name: 'Grup listesi', widths: [22, 26, 18, 22, 10, 10], rows: [['Bilgi evi', 'Program', 'Grup', 'Öğretmen', 'Kayıt', 'Güncel']].concat([].concat.apply([], EV().map(function (k) {
      return gruplar(k.id).map(function (g) { return [evAd(k), prg(g.program).ad, g.ad, g.ogretmen || '', g.kayit == null ? '' : g.kayit, g.guncel == null ? '' : g.guncel]; }); }))) });
    /* Excel sayfa adı: en çok 31 harf, bazı işaretler yasak, aynı ad iki kez olamaz */
    var adlar = {};
    L.forEach(function (x) { var a = x.name.replace(/[\\/:*?\[\]]/g, ' ').slice(0, 28).trim() || 'Sayfa', n = 1, b = a; while (adlar[b.toLocaleLowerCase('tr')]) b = a + ' ' + (++n); adlar[b.toLocaleLowerCase('tr')] = 1; x.name = b; });
    daExcelIndir('idari-isler-' + donemAd() + '.xlsx', L);
  }
  function pdf() {
    var w = window.open('', '_blank');
    if (!w) { S.hata = 'Rapor penceresi açılamadı. Tarayıcıda açılır pencereye izin ver.'; return durumYaz(); }
    var t = ozet(gruplar()), R = S.ayar.rapor, hz = function (r, e) { return '<tr>' + r.map(function (c, i) { return '<' + e + (i ? '' : ' class="i"') + '>' + h(c) + '</' + e + '>'; }).join('') + '</tr>'; };
    w.document.write('<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><title>' + h(R.baslik + ' ' + donemAd()) + '</title><style>' +
      '@page{size:A4;margin:14mm}*{box-sizing:border-box}body{font:11px/1.45 "Segoe UI",Roboto,Arial,sans-serif;color:#0f1b2d;margin:0 auto;max-width:182mm;padding:12px;-webkit-print-color-adjust:exact;print-color-adjust:exact}' +
      'header{background:#0b4f8c;color:#fff;border-radius:8px;padding:16px 20px;margin-bottom:12px}h1{font-size:22px;margin:0}header p{margin:4px 0 0}' +
      '.k{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.k div{background:#e8f0f9;border-radius:8px;padding:10px 12px}.k b{display:block;font-size:22px;color:#0b4f8c}' +
      'section{break-inside:avoid;margin-top:18px}.r-grup{break-inside:auto}h2{font-size:14px;margin:0 0 6px;color:#0b4f8c}table{width:100%;border-collapse:collapse}tr{break-inside:avoid}' +
      'th,td{padding:4px 6px;text-align:right;border-bottom:1px solid #e2e8f0;font-variant-numeric:tabular-nums}thead th{background:#f1f5f9;font-size:10px;vertical-align:bottom}.i,.r-grup :is(th,td):nth-child(2){text-align:left}tfoot td{font-weight:700;border-top:2px solid #0b4f8c}' +
      '</style></head><body><header><h1>' + h(R.baslik) + '</h1><p>' + h([A.zumreAd && A.zumreAd + ' zümresi', donemAd() + ' eğitim yılı', new Date().toLocaleDateString('tr-TR')].filter(Boolean).join(' · ')) + '</p></header>' +
      '<div class="k"><div><b>' + say(t.kayit) + '</b>kayıtlı öğrenci</div><div><b>' + say(t.guncel) + '</b>güncel öğrenci</div><div><b>' + t.n + '</b>grup</div><div><b>' + yz(t.devam) + '</b>devam oranı</div></div>' +
      raporTablolari().filter(function (x) { return R[x.tur]; }).map(function (x) { return '<section class="r-' + x.tur + '"><h2>' + h(x.ad) + '</h2><table><thead>' + hz(x.bas, 'th') + '</thead><tbody>' + x.satir.map(function (r) { return hz(r, 'td'); }).join('') + '</tbody>' + (x.alt ? '<tfoot>' + hz(x.alt, 'td') + '</tfoot>' : '') + '</table></section>'; }).join('') +
      '</body></html>');
    w.document.close(); w.focus(); setTimeout(function () { w.print(); }, 300);
  }

  /* ---------- Olaylar */
  function bagla(el) {
    el.addEventListener('focusin', function (e) { if (e.target.hasAttribute('data-idr')) delete e.target.dataset.idrEski; });
    el.addEventListener('change', function (e) {
      var t = e.target;
      if (t.hasAttribute('data-idr')) return setTimeout(function () { t.isConnected && degisti(t); }, 0); // odak yeni kutuya geçsin
      if (t.hasAttribute('data-idr-yil')) { S.donem = t.value; S.veri = null; S.hata = S.bilgi = ''; ciz(); getir(); }
    });
    /* Yeniden çizimde değeri elle geri konan kutu 'change' üretmez; çıkarken denetlenir */
    el.addEventListener('focusout', function (e) {
      var t = e.target;
      if (t.dataset && t.dataset.idrEski != null && t.value !== t.dataset.idrEski) { delete t.dataset.idrEski; setTimeout(function () { t.isConnected && degisti(t); }, 0); }
    });
    el.addEventListener('toggle', function (e) { var k = e.target.getAttribute('data-acik'); if (k) S.acik[k] = e.target.open; }, true);
    el.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.type === 'text' && e.target.hasAttribute('data-idr')) e.target.blur(); });
    el.addEventListener('submit', function (e) { if (e.target.hasAttribute('data-idr-form')) { e.preventDefault(); ekle(e.target); } });
    el.addEventListener('click', function (e) {
      var b = e.target.closest('[data-idr-ev],[data-idr-is],[data-idr-git]'); if (!b) return;
      if (b.dataset.idrGit) { if (b.dataset.ev) S.ev = b.dataset.ev; ciz(); if (A.ac) A.ac(b.dataset.idrGit); return; }
      if (b.dataset.idrEv) { S.ev = b.dataset.idrEv; ciz(); var y = el.querySelector('[data-idr-ev="' + S.ev + '"]'); if (y) y.focus(); return; }
      ({ pdf: pdf, excel: excel, 'yil-kopya': yilKopya, tasi: function () { tasi(b); }, 'ay-ekle': function () { ayarEkle(b.dataset.tur, +b.dataset.i); }, 'ay-sil': function () { ayarSil(b.dataset.yol, +b.dataset.i); },
        'ekle-ac': function () { S.grupEkle = !S.grupEkle; ciz(); var y = el.querySelector(S.grupEkle ? '[data-idr-form] [name=ad]' : '[data-idr-is="ekle-ac"]'); if (y) y.focus(); },
         'ogretmen-sil': function () { ogretmenSil(b.dataset.id); }, 'grup-sil': function () { sil('idari_gruplar', b.dataset.id); }, 'musait-sil': function () { sil('idari_musait', b.dataset.id); } })[b.dataset.idrIs]();
    });
  }
  function getir() {
    return yukle().then(function () { S.yuk = 'tamam'; ciz(); }, function (e) {
      var m = String((e && e.message) || e);
      S.yuk = 'yok'; S.hata = /idari_/.test(m) ? 'İdari işler tabloları henüz kurulmadı (39. SQL dosyası).' : m; ciz();
    });
  }

  window.daIdariYonet = function (kok, sb, ayar) {
    var l = kok.querySelectorAll('[data-idr-kok]'); if (!l.length) return;
    KOK = kok; SB = sb; A = ayar;
    if (!A.donemler.some(function (d) { return d.id === S.donem; })) S.donem = (A.donemler.find(function (d) { return d.aktif; }) || A.donemler[0] || {}).id || '';
    l.forEach(bagla);
    if (!A.zumre || !S.donem || !A.kurumlar.length) {
      S.yuk = 'yok'; S.hata = !S.donem ? 'Önce Akademik takvim bölümünden eğitim yılını ekle.' : !A.zumre ? 'Hesabın bir zümreye bağlı değil.' : 'Açık bilgi evi yok.'; return ciz();
    }
    ciz();
    if (!S.veri) getir();
  };
  window.daIdariBolum = function (kod) { return '<section class="pkart idr" data-idr-kok="' + kod + '"><h2>' + BOLUM[kod] + '</h2><p class="note">Yükleniyor…</p></section>'; };
})();
