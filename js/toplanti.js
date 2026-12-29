/* Ders Atölyesi · Toplantı akışı (toplanti.html, docs/MIMARI.md 6.45, SQL 58)
   Zümre başkanı şef, koordinatör, eğitim danışmanı ve zümre öğretmenleri (86) toplantılarını buradan hazırlar. Her muhatabın kendi gündemi vardır;
   maddelerin verisi siteden kendiliğinden gelir (toplanti_veri, daIdariOzet, takvim_durumu, yarışma kataloğu).
   Aynı gündem sunum olarak açılır ve PDF olur. Kapanan toplantıda o günün verisi donar; sonraki toplantı onunla karşılaştırılır.
   Öğrenci adı hiçbir görünümde yer almaz. */
function initToplanti() {
  var kok = document.getElementById('tpl'), yuk = document.getElementById('tpl-yuk'), hx = daHx;
  if (!daAcik()) { yuk.textContent = 'Öğretmen girişi henüz kurulmadı.'; return; }
  var sb, P, Z = '', DONEM = null, L = [], K = [], BAG = null, CANLI = null, DEFTER = null, EVSAY = 0, S = { id: '', yeni: '', karar: '', ekle: false, ac: {}, isle: false }, MSG = null, mesgul = false, SUN = null, SIRA = Promise.resolve();
  var AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];

  /* ---------- Muhataplar: ne duymak ister, hangi maddeler hangi sırayla, kaç dakika */
  var KIME = {
    sef: { ad: 'Şef', ile: 'Şefle toplantı', ne: 'Sonuç ve ihtiyaç: durum ne, nerede eksik var, hangi kararı istiyoruz.',
      akis: [['karar', 3], ['ozet', 3], ['ev', 4], ['kadro', 4], ['ihtiyac', 4], ['kapanis', 2]] },
    koordinator: { ad: 'Koordinatör', ile: 'Koordinatörle toplantı', ne: 'İşleyiş: dersler yürüyor mu, hangi bilgi evinde sorun var, takvimde ne geliyor.',
      akis: [['karar', 5], ['ozet', 3], ['ev', 5], ['devam', 5], ['kadro', 4], ['ders', 5], ['sinav', 4], ['takvim', 4], ['ihtiyac', 3], ['kapanis', 2]] },
    danisman: { ad: 'Eğitim danışmanı', ile: 'Eğitim danışmanıyla toplantı', ne: 'Eğitim niteliği: müfredat nerede, öğrenci ne kadar öğreniyor, hangi konu zor geliyor.',
      akis: [['karar', 4], ['ilerleme', 8], ['ogrenme', 10], ['sinav', 5], ['devam', 4], ['yarisma', 4], ['ihtiyac', 3], ['kapanis', 2]] },
    zumre: { ad: 'Zümre öğretmenleri', ile: 'Zümre toplantısı', ne: 'Birlikte ilerleme: kim hangi konuda, hangi konu öğrenilemedi, ne yapıyoruz.',
      akis: [['karar', 5], ['ilerleme', 8], ['ogrenme', 6], ['destek', 6], ['geribildirim', 6], ['ilke', 5], ['isleyis', 5], ['egitim', 4], ['yilsonu', 5], ['yarisma', 3], ['kapanis', 4]] }
  };
  /* ad, soyle: muhataba göre ne anlatılacağı ('' = hepsi), kaynak: verinin düzeltileceği sayfa, ciz: veri → html */
  var MADDE = {
    karar: { ad: 'Geçen toplantının kararları', soyle: { '': 'Her karar için tek cümle: yapıldı mı, yapılmadıysa neden, yeni tarih ne.' } },
    ozet: { ad: 'Genel durum', soyle: { '': 'Dört sayıyı söyle, geçen toplantıdan bu yana değişeni vurgula.' }, kaynak: ['panel.html?bolum=idari-isler', 'İdari işler'], ciz: vOzet },
    ev: { ad: 'Bilgi evlerine göre durum', soyle: { sef: 'En iyi ve en zayıf bilgi evini söyle, farkın nedenini tek cümleyle açıkla.', '': 'Devamı düşük bilgi evinde ne yapılacağını birlikte belirle.' }, kaynak: ['panel.html?bolum=idari-isler.gruplar', 'Gruplar'], ciz: vEv },
    kadro: { ad: 'Öğretmen ve boş gruplar', soyle: { sef: 'Öğretmeni olmayan grup sayısını ve ne kadar öğretmene ihtiyaç olduğunu söyle.', '': 'Boş gruplara kimin, hangi gün girebileceğini konuş.' }, kaynak: ['panel.html?bolum=idari-isler.gruplar', 'Gruplar'], ciz: vKadro },
    devam: { ad: 'Devamı düşen gruplar', soyle: { danisman: 'Düşüşün dersten mi, saatten mi kaynaklandığını konuş; içerikte ne değişebilir?', '': 'Hangi gruplarda öğrenci azaldı, veliler arandı mı, grup birleştirilecek mi?' }, kaynak: ['panel.html?bolum=idari-isler.gruplar', 'Gruplar'], ciz: vDevam },
    sinav: { ad: 'Kayıt, kontenjan ve sınavlar', soyle: { danisman: 'Sınava katılımı ve sonuçtan ne öğrendiğini söyle.', '': 'Katılım oranını ve sıradaki sınavın hazırlığını söyle.' }, kaynak: ['panel.html?bolum=idari-isler.kayit-ve-sinavlar', 'Kayıt ve sınavlar'], ciz: vSinav },
    ders: { ad: 'Ders ve yoklama kayıtları', soyle: { '': 'Kaydı eksik şubeleri söyle; ders mi yapılmadı, yoklama mı girilmedi ayır.' }, kaynak: ['takip.html', 'Ders takibi'], ciz: vDers },
    ilerleme: { ad: 'Müfredat ilerlemesi', soyle: { zumre: 'Her öğretmen hangi konuda olduğunu söylesin. Kimse öne geçmez, geride kalan yetiştirilir.', '': 'Plana göre geride kalan şubeleri ve telafi planını anlat.' }, kaynak: ['takip.html', 'Ders takibi'], ciz: vIlerleme },
    ogrenme: { ad: 'Öğrenme durumu', soyle: { zumre: 'En çok zorlanılan konuyu aç, iyi öğreten öğretmen nasıl anlattığını göstersin.', '': 'Zorlanılan konuyu bir örnekle anlat ve anlatım önerisi iste.' }, kaynak: ['rapor.html', 'Raporlar'], ciz: vOgrenme },
    yarisma: { ad: 'Yarışmalar', soyle: { '': 'Hangi yarışmaya kaç öğrenciyle girileceğini ve yaklaşan son günü söyle.' }, kaynak: ['yarisma-takvimi.html', 'Yarışma takvimi'], ciz: vYarisma },
    takvim: { ad: 'Önümüzdeki 60 gün', soyle: { '': 'Ders yapılmayacak günleri ve hazırlık isteyen tarihleri söyle.' }, kaynak: ['panel.html?bolum=mufredat-ve-takvim', 'Akademik takvim'], ciz: vTakvim },
    ihtiyac: { ad: 'İhtiyaç ve istekler', soyle: { sef: 'Her isteği neden ve ne zamana kadar gerektiğiyle söyle, onay iste.', danisman: 'İçerik, eğitim ve materyal desteği iste.', '': 'Çözemediğin işi ve beklediğin desteği söyle.' }, yaz: 'Örneğin: 2 öğretmen, 10 robot seti, salon' },
    destek: { ad: 'Konuyu öğrenemeyen öğrenciler', soyle: { '': 'Hangi sınıfta kaç öğrenci geride, onlar için ne yapılıyor, kim rehberliğe yönlendirilecek? Adları sözlü konuş, buraya yazma.' }, yaz: 'Örneğin: 2 sınıfta döngü konusu tekrar edilecek' },
    geribildirim: { ad: 'Müfredat geri bildirimi', soyle: { '': 'Konu konu sor: hangisi işlenemedi, neden, ne kadar öğretilebildi, nasıl anlatılmalı?' }, yaz: 'Örneğin: 6. konu iki derse bölünsün' },
    ilke: { ad: 'Zümre ilkeleri', soyle: { '': 'Ortak kuralları hatırlat. Her öğretmen bu hafta birini nasıl uyguladığını anlatsın.' }, kaynak: ['zumre-takibi.html?sekme=ilke', 'Zümre takibi'], ciz: vIlke },
    isleyis: { ad: 'Ders işleyişi ve şikâyetler', soyle: { '': 'Dersin akışını bozan sorunları ve gelen şikâyetleri dinle, çözümü birlikte belirle.' }, yaz: 'Örneğin: Cumartesi grubunda bilgisayar eksik' },
    egitim: { ad: 'Öğretmenlerin eğitim istekleri', soyle: { '': 'Her öğretmene hangi eğitimi almak istediğini sor, listeyi koordinatöre ilet.' }, yaz: 'Örneğin: 3 öğretmen robotik eğitimi istiyor' },
    yilsonu: { ad: 'Yıl sonu etkinliği', soyle: { '': 'Her dersten bir etkinlik iste: öğrenci ne öğrendiğini velisine nasıl gösterecek?' }, kaynak: ['zumre-takibi.html?sekme=etkinlik', 'Zümre takibi'], ciz: vYilsonu },
    kapanis: { ad: 'Yeni kararlar', soyle: { '': 'Kararları yüksek sesle oku: ne yapılacak, kim yapacak, ne zamana kadar.' } }
  };

  /* ---------- Yardımcılar */
  function sec(q) { return q.then(function (r) { if (r.error) throw r.error; return r.data; }); }
  function rpc(ad, p) { return sec(sb.rpc(ad, p)); }
  function bugun() { return yrBugun(); }
  function gunYaz(t, yil) { var a = String(t).split('-'); return +a[2] + ' ' + AY[a[1] - 1] + (yil ? ' ' + a[0] : ''); }
  function gunAd(t) { return new Date(t + 'T12:00:00').toLocaleDateString('tr-TR', { weekday: 'long' }); }
  function say(n) { return n == null ? '–' : Number(n).toLocaleString('tr-TR'); }
  function yz(n) { return n == null ? '–' : '%' + String(n).replace('.', ','); }
  function top(l, f) { return l.reduce(function (t, x) { return t + (f(x) || 0); }, 0); }
  function sirala(l, f) { return l.slice().sort(function (a, b) { return f(a) - f(b); }); }
  function dugme(is, ad, ek, sinif) { return '<button type="button" class="' + (sinif || 'btn') + '" data-is="' + is + '" ' + (ek || '') + '>' + ad + '</button>'; }
  function kopya(x) { return JSON.parse(JSON.stringify(x)); }
  function bul(id) { return L.find(function (t) { return t.id === id; }); }
  function acikKararlar(kime, haric) { return K.filter(function (k) { var t = bul(k.toplanti_id); return t && k.durum === 'acik' && (!kime || t.kime === kime) && k.toplanti_id !== haric; }); }
  /* Karar maddesi: önceki toplantılardan açık kalanlar + bu toplantıdan sonra kapananlar değil, bir önceki toplantının bütün kararları */
  function oncekiKararlar(t) {
    var o = onceki(t);
    return K.filter(function (k) { var x = bul(k.toplanti_id); return x && x.kime === t.kime && x.id !== t.id && eskiMi(x, t) && k.durum !== 'iptal' && (k.durum === 'acik' || (o && x.id === o.id)); });
  }
  function eskiMi(a, b) { return a.tarih < b.tarih || (a.tarih === b.tarih && L.indexOf(a) > L.indexOf(b)); }
  function onceki(t) { return L.find(function (x) { return x.kime === t.kime && x.id !== t.id && x.durum === 'yapildi' && eskiMi(x, t); }); }
  function maddeAd(m) { return m.ad || (MADDE[m.k] || {}).ad || 'Madde'; }
  function soyle(m, kime) { var s = (MADDE[m.k] || {}).soyle; return s ? s[kime] || s[''] : ''; }
  function acikMadde(t) { return t.maddeler.filter(function (m) { return m.ac !== false; }); }
  function sure(t) { return top(acikMadde(t), function (m) { return m.dk; }); }
  function veri(t) { return t.durum === 'yapildi' && t.veri ? t.veri : CANLI; }

  /* ---------- Açılış */
  daSupa().then(function (s) { sb = s; return daBen(); }).then(function (r) {
    if (!r.ben) { location.replace('giris.html?geri=' + encodeURIComponent('toplanti.html' + location.search)); return; }
    if (!r.profil) { yuk.textContent = 'Profilin bulunamadı.'; return; }
    P = daOnizProfil(r.profil) || daRolProfil(r.profil);
    if (P._oniz) { yuk.textContent = 'Rol önizlemesinde toplantı akışı gösterilmez.'; return; }
    if (P.durum !== 'aktif' || !daHerhangi(P, ['zumre_gor', 'yetki_yonet'])) {
      yuk.textContent = P._rol === 'ogretmen' && daHerhangi(r.profil, ['zumre_gor', 'yetki_yonet']) ? 'Toplantı akışı için sol menüdeki Rolüm düğmesinden Zümre başkanı rolüne geç.' : 'Bu sayfa zümre başkanı içindir.'; return;
    }
    return sec(sb.from('zumreler').select('id, ad')).then(function (z) {
      Z = P.zumre_id || (z[0] || {}).id;
      if (!Z) { yuk.textContent = 'Hesabın bir zümreye bağlı değil.'; return; }
      P._zumre = (z.find(function (x) { return x.id === Z; }) || {}).ad || '';
      return listele().then(veriGetir).then(function () { adres(); ciz(); yuk.hidden = true; kok.hidden = false; });
    });
  }).catch(function (e) {
    var m = (e && e.message) || String(e);
    yuk.textContent = /toplanti_|schema cache/.test(m) ? 'Toplantı akışı henüz açılmadı.' : m;
  });
  function listele() {
    return Promise.all([rpc('toplanti_listesi', { p_zumre: Z }), rpc('is_kararlari').catch(function () { return null; })]).then(function (a) {
      L = a[0].toplantilar; K = a[0].kararlar; BAG = null; // BAG: iş takibime bağlı kararlar (87); işlev yoksa null, düğmeler çıkmaz
      if (a[1]) { BAG = {}; a[1].bagli.forEach(function (b) { BAG[b.karar_id] = b; }); }
    });
  }
  function veriGetir() {
    return Promise.all([
      rpc('toplanti_veri', { p_zumre: Z }),
      Promise.all([sec(sb.from('donemler').select('*')), sec(sb.from('kurumlar').select('id, ad, tur, aktif')), sec(sb.from('profiller').select('ad_soyad, durum, zumre_id'))]).then(function (a) {
        DONEM = a[0].find(function (d) { return d.aktif; }) || a[0][0] || null;
        EVSAY = a[1].filter(function (k) { return k.aktif && k.tur === 'bilgi_evi'; }).length;
        return daIdariOzet(sb, { zumre: Z, donemler: a[0], kurumlar: a[1].filter(function (k) { return k.aktif && k.tur === 'bilgi_evi'; }).sort(function (x, y) { return x.ad.localeCompare(y.ad, 'tr'); }), kisiler: a[2] });
      }).catch(function () { return null; }), // idari tablolar okunamazsa sayfa öbür verilerle açılır
      sec(sb.from('takvim_olaylari').select('*').is('kurum_id', null)).catch(function () { return []; })
    ]).then(function (a) {
      /* Zümre takibinin (6.78) bu dönemki kayıtları; 86 canlı değilse null kalır */
      var h = DONEM && window.daYakinTatil && daYakinTatil.hafta([DONEM], a[2], bugun());
      return (h ? rpc('zumre_defter_listesi', { p_zumre: Z, p_donem: DONEM.id, p_yari: h.durum === 'bitti' || h.donem === 2 ? 2 : 1 }).catch(function () { return null; }) : Promise.resolve(null)).then(function (d) { return a.slice(0, 2).concat([d]); });
    }).then(function (a) {
      var v = a[0]; v.idari = a[1];
      DEFTER = a[2] ? { ev: a[2].filter(function (x) { return x.tur === 'kurum' && x.program === 'geldi'; }).length } : null;
      v.ilke = (a[2] || []).filter(function (x) { return x.tur === 'ilke'; }).map(function (x) { return { ad: x.ad, not: x.not }; });
      v.etkinlik = (a[2] || []).filter(function (x) { return x.tur === 'etkinlik'; }).map(function (x) { return { ad: x.ad, ders: x.ders, sorumlu: x.sorumlu, durum: x.durum }; });
      return daTakvim(sb, v.subeler.map(function (s) { return s.id; })).then(function (T) {
        v.subeler.forEach(function (s) {
          var t = T[s.id]; s.plan = t && !t.baslangic_yok && t.plan_no ? t.plan_no : null;
          s.fark = s.plan != null && s.guncel_no != null ? s.plan - s.guncel_no : null;
          delete s.id;
        });
        v.yakin = yrYaklasan({}, 45).map(function (x) { return { ad: x.ad, olay: x.olay, t: x.t }; }).slice(0, 8);
        CANLI = v;
      });
    });
  }
  function adres() { var id = new URLSearchParams(location.search).get('t'); S.id = bul(id) ? id : ''; }
  function git(id) { S.id = id || ''; S.ekle = false; S.karar = ''; S.yeni = ''; MSG = null; try { history.pushState(null, '', 'toplanti.html' + (id ? '?t=' + id : '')); } catch (e) {} ciz(); window.scrollTo(0, 0); }
  window.addEventListener('popstate', function () { if (SUN) sunKapat(); adres(); ciz(); });

  /* ---------- Veri blokları. Ekranda, sunumda ve PDF'te aynı html kullanılır. */
  function bos(m) { return '<p class="pbos">' + m + '</p>'; }
  function kutular(l) { return '<div class="tpl-kutu">' + l.map(function (x) { return '<div' + (x[2] ? ' class="' + x[2] + '"' : '') + '><b>' + x[0] + '</b><span>' + x[1] + '</span>' + (x[3] ? '<small>' + x[3] + '</small>' : '') + '</div>'; }).join('') + '</div>'; }
  function tablo(bas, satir, sinif) {
    return '<div class="tpl-tab"><table' + (sinif ? ' class="' + sinif + '"' : '') + '><thead><tr>' + bas.map(function (b) { return '<th scope="col">' + b + '</th>'; }).join('') + '</tr></thead><tbody>' +
      satir.map(function (r) { return '<tr>' + r.map(function (c, i) { return i ? '<td>' + c + '</td>' : '<th scope="row">' + c + '</th>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
  }
  function cubuk(v, esik) { return v == null ? '–' : '<span class="tpl-cub' + (esik && v < esik ? ' az' : '') + '"><i style="width:' + Math.min(100, v) + '%"></i></span>' + yz(v); }
  function kisalt(l, n, f) { return l.slice(0, n).map(f); }
  function artan(l, n) { return l.length > n ? '<p class="tpl-not">ve ' + (l.length - n) + ' tane daha</p>' : ''; }
  function fark(y, e, birim) { if (y == null || e == null) return ''; var f = Math.round((y - e) * 10) / 10; return f === 0 ? 'değişmedi' : (f > 0 ? '▲ ' : '▼ ') + String(Math.abs(f)).replace('.', ',') + (birim || ''); }
  var IDARIYOK = 'İdari işlerde bu yılın grupları henüz girilmemiş.';

  function vOzet(v, t) {
    var i = v.idari; if (!i || !i.toplam.n) return bos(IDARIYOK);
    var o = onceki(t), e = o && o.veri && o.veri.idari ? o.veri.idari.toplam : {}, b = i.toplam;
    return kutular([[say(b.kayit), 'kayıtlı öğrenci', '', fark(b.kayit, e.kayit)], [say(b.guncel), 'derse gelen öğrenci', '', fark(b.guncel, e.guncel)],
      [b.n, 'grup', '', fark(b.n, e.n)], [yz(b.devam), 'devam oranı', b.devam != null && b.devam < i.esik ? 'kotu' : 'iyi', fark(b.devam, e.devam, ' puan')]]) +
      (e.n ? '<p class="tpl-not">Oklar ' + gunYaz(o.tarih, true) + ' toplantısına göre değişimi gösterir.</p>' : '');
  }
  function vEv(v) {
    var i = v.idari; if (!i || !i.ev.length) return bos(IDARIYOK);
    var l = i.ev.filter(function (e) { return e.devam != null; }), s = sirala(l, function (e) { return -e.devam; });
    return (s.length > 1 && s[0].devam !== s[s.length - 1].devam ? '<p class="tpl-one">En yüksek devam <b>' + hx(s[0].ad) + '</b> (' + yz(s[0].devam) + '), en düşük <b>' + hx(s[s.length - 1].ad) + '</b> (' + yz(s[s.length - 1].devam) + ').</p>' : '') +
      tablo(['Bilgi evi', 'Grup', 'Kayıt', 'Derse gelen', 'Devam'], i.ev.map(function (e) { return [hx(e.ad), e.n, say(e.kayit), say(e.guncel), cubuk(e.devam, i.esik)]; }));
  }
  function vKadro(v) {
    var i = v.idari; if (!i || !i.toplam.n) return bos(IDARIYOK);
    var l = i.bosGrup, ev = i.ev.filter(function (e) { return e.bos; });
    return kutular([[i.ogretmen, 'gruplarda adı geçen öğretmen'], [l.length, 'öğretmeni yazılmamış grup', l.length ? 'kotu' : 'iyi'], [say(top(l, function (g) { return g.n; })), 'bu gruplardaki öğrenci']]) +
      (ev.length ? tablo(['Bilgi evi', 'Öğretmeni olmayan grup', 'Gruplar'], sirala(ev, function (e) { return -e.bos; }).map(function (e) {
        return [hx(e.ad), e.bos, hx(l.filter(function (g) { return g.ev === e.ad; }).map(function (g) { return g.ad; }).join(', '))]; }), 'sol3') : '<p class="tpl-one">Bütün grupların öğretmeni var.</p>');
  }
  function vDevam(v) {
    var i = v.idari; if (!i || !i.toplam.n) return bos(IDARIYOK);
    var kopan = top(v.subeler, function (s) { return s.kopan; });
    return (i.az.length ? '<p class="tpl-one">Devamı ' + yz(i.esik) + ' altında <b>' + i.az.length + ' grup</b> var.</p>' + tablo(['Grup', 'Bilgi evi', 'Öğretmen', 'Kayıt → gelen', 'Devam'], kisalt(i.az, 10, function (g) {
      return [hx(g.ad), hx(g.ev), hx(g.og || '–'), g.kayit + ' → ' + g.guncel, cubuk(g.devam, i.esik)]; }), 'sol23') + artan(i.az, 10) : '<p class="tpl-one">Devamı ' + yz(i.esik) + ' altında grup yok.</p>') +
      (kopan ? '<p class="tpl-not">Sitedeki yoklamalara göre ' + kopan + ' öğrenci son iki derse gelmedi.</p>' : '');
  }
  function vSinav(v) {
    var i = v.idari, l = i ? i.prg.filter(function (p) { return p.sutun.length; }) : []; if (!l.length) return bos('İdari işlerde kayıt ve sınav sayısı girilmemiş.');
    return l.map(function (p) { return '<h4>' + hx(p.ad) + '</h4><div class="tpl-cip">' + p.sutun.map(function (s) { return '<span>' + hx(s.ad) + ' <b>' + s.v + '</b></span>'; }).join('') + '</div>'; }).join('');
  }
  function gunluSube(v) { return v.subeler.filter(function (s) { return s.ders && s.ogretmen; }); }
  function vDers(v) {
    var l = gunluSube(v); if (!l.length) return bos('Sitede öğretmeni olan şube yok.');
    var yok = l.filter(function (s) { return !s.son_yoklama || yrGunFark(v.bugun, s.son_yoklama) > 8; });
    return kutular([[l.length, 'sitede takip edilen şube'], [top(l, function (s) { return s.son30; }), 'son 30 günde girilen yoklama'], [yok.length, '8 gündür yoklaması olmayan şube', yok.length ? 'kotu' : 'iyi']]) +
      (yok.length ? tablo(['Şube', 'Kurum', 'Öğretmen', 'Son yoklama'], kisalt(yok, 10, function (s) { return [hx(s.ad), hx(s.kurum || '–'), hx(s.ogretmen), s.son_yoklama ? gunYaz(s.son_yoklama) : 'hiç yok']; }), 'solhep') + artan(yok, 10) : '') +
      '<p class="tpl-not">Yalnız siteyi kullanan öğretmenlerin şubeleri sayılır.</p>';
  }
  function vIlerleme(v) {
    var l = gunluSube(v).filter(function (s) { return s.guncel_no != null; }); if (!l.length) return bos('Müfredat takibi yapılan şube yok.');
    var g = l.filter(function (s) { return s.fark > 0; });
    return '<p class="tpl-one"><b>' + l.length + ' şubenin ' + g.length + ' tanesi</b> plandan geride.</p>' +
      tablo(['Şube', 'Ders', 'Kurum', 'Şu anki konu', 'Plana göre'], kisalt(sirala(l, function (s) { return -(s.fark || 0); }), 14, function (s) {
        return [hx(s.ad), hx(s.ders), hx(s.kurum || '–'), s.guncel_no + ' / ' + s.toplam_konu, s.fark == null ? '–' : s.fark > 0 ? '<b class="tpl-az">' + s.fark + ' geride</b>' : s.fark < 0 ? -s.fark + ' ileride' : 'planda']; }), 'sol23') + artan(l, 14) +
      '<p class="tpl-not">Yalnız siteyi kullanan öğretmenlerin şubeleri sayılır.</p>';
  }
  function vOgrenme(v) {
    var h = '', n = v.konu_sinavi || {};
    if (v.kazanim.length) h += '<h4>Öğretmen değerlendirmesi</h4>' + tablo(['Ders', 'Henüz değil', 'Gelişiyor', 'Başardı', 'Başarma'], v.kazanim.map(function (k) { return [hx(k.ders), k.s1, k.s2, k.s3, cubuk(Math.round(100 * k.s3 / (k.s1 + k.s2 + k.s3)))]; }));
    if (v.zor.length) h += '<h4>En çok zorlanılan konular</h4>' + tablo(['Konu', 'Ders', 'Zorlanan / bakan'], v.zor.map(function (z) { return [hx(z.no + '. ' + z.konu), hx(z.ders), z.zorlanan + ' / ' + z.bakan + ' öğrenci']; }), 'sol2');
    if (n.deneme) h += '<p class="tpl-one">Konu sınavlarında ortalama başarı <b>' + yz(n.basari) + '</b> (' + n.ogrenci + ' öğrenci, ' + n.deneme + ' sınav).</p>';
    return h || bos('Değerlendirme, konu kontrolü ya da konu sınavı kaydı henüz yok.');
  }
  function vYarisma(v) {
    var h = '', y = v.yarisma.filter(function (x) { return x.durum !== 'tamamlandi'; });
    if (y.length) h += '<h4>Hazırlandığımız yarışmalar</h4>' + tablo(['Yarışma', 'Durum', 'Takım', 'Öğrenci', 'Son başvuru'], y.map(function (x) { return [hx(x.ad), x.durum === 'basvuruldu' ? 'Başvuruldu' : 'Planlandı', x.takim, x.ogrenci, x.son_basvuru ? gunYaz(x.son_basvuru) : '–']; }), 'sol2');
    if (v.yakin && v.yakin.length) h += '<h4>Başvurusu yaklaşanlar</h4>' + tablo(['Yarışma', 'Gün', 'Kalan'], v.yakin.map(function (x) { return [hx(x.ad), gunYaz(x.t) + ' · ' + hx(x.olay), yrGunFark(x.t, v.bugun) + ' gün']; }), 'sol2');
    return h || bos('Hazırlanılan ya da başvurusu yaklaşan yarışma yok.');
  }
  function vTakvim(v) {
    if (!v.takvim.length) return bos('Akademik takvimde önümüzdeki 60 gün için olay yok.');
    return tablo(['Tarih', 'Olay', 'Ders'], v.takvim.map(function (o) { return [gunYaz(o.bas) + (o.bit !== o.bas ? ' – ' + gunYaz(o.bit) : ''), hx(o.ad) + (o.kurum ? ' <small>(' + hx(o.kurum) + ')</small>' : ''), o.ders_yok ? 'yok' : 'var']; }), 'solhep');
  }
  function vIlke(v) { return v.ilke && v.ilke.length ? '<ul class="tpl-kl">' + v.ilke.map(function (x) { return '<li><b>' + hx(x.ad) + '</b>' + (x.not ? '<small>' + hx(x.not) + '</small>' : '') + '</li>'; }).join('') + '</ul>' : bos('Zümre takibinde ilke yazılmamış.'); }
  function vYilsonu(v) {
    if (!v.etkinlik || !v.etkinlik.length) return bos('Zümre takibinde etkinlik yazılmamış.');
    var D = { fikir: 'Fikir', planlandi: 'Planlandı', hazir: 'Hazır', yapildi: 'Yapıldı' };
    return tablo(['Etkinlik', 'Ders', 'Sorumlu', 'Durum'], v.etkinlik.map(function (x) { return [hx(x.ad), hx(x.ders || '–'), hx(x.sorumlu || '–'), D[x.durum] || '']; }), 'solhep');
  }
  function kararListe(l) {
    return l.length ? '<ul class="tpl-kl">' + l.map(function (k) {
      var g = k.durum === 'acik' && k.son_gun && k.son_gun < bugun();
      return '<li class="' + k.durum + (g ? ' gecti' : '') + '"><b>' + hx(k.metin) + '</b><small>' + [k.sorumlu && hx(k.sorumlu), k.son_gun && gunYaz(k.son_gun) + (g ? ' (günü geçti)' : ''), k.durum === 'tamam' ? 'Yapıldı' : k.durum === 'iptal' ? 'Vazgeçildi' : 'Sürüyor'].filter(Boolean).join(' · ') + '</small></li>'; }).join('') + '</ul>' : '';
  }
  /* Kararlar alındıkları toplantının tarihi altında, yeniden eskiye */
  function tarihli(l, ciz) {
    return L.map(function (t) { var x = l.filter(function (k) { return k.toplanti_id === t.id; }); return x.length ? '<h4 class="tpl-gun">' + gunYaz(t.tarih, true) + ' kararları</h4>' + ciz(x) : ''; }).join('') +
      ciz(l.filter(function (k) { return !bul(k.toplanti_id); }));
  }
  function kararlari(t) { return K.filter(function (k) { return k.toplanti_id === t.id; }); }
  /* Maddenin verisi (düğmesiz): sunum ve PDF */
  function icerik(m, t) {
    if (m.k === 'karar') return tarihli(t.durum === 'yapildi' && t.veri && t.veri.karar ? t.veri.karar : oncekiKararlar(t), kararListe) || bos('Önceki toplantıdan karar yok.');
    if (m.k === 'kapanis') return kararListe(kararlari(t)) || bos('Bu toplantıda henüz karar yazılmadı.');
    var d = MADDE[m.k]; return d && d.ciz ? d.ciz(veri(t), t) : '';
  }
  /* Sunum ve PDF: söylenecek bir şeyi olmayan madde (yazılmamış ihtiyaç, kararı olmayan karar) gösterilmez */
  function gosterilen(t, yeniKarar) {
    var l = acikMadde(t); if (kararlari(t).length && !kararYeri(t)) l = l.concat([{ k: 'kapanis', ad: 'Alınan kararlar', dk: 5 }]);
    return l.filter(function (m) {
      if (m.not) return true;
      if (m.k === 'karar') return !!(t.durum === 'yapildi' && t.veri && t.veri.karar ? t.veri.karar : oncekiKararlar(t)).length;
      if (m.k === 'kapanis') return yeniKarar || kararlari(t).length > 0;
      return !!(MADDE[m.k] && MADDE[m.k].ciz);
    });
  }
  function kararYeri(t) { return acikMadde(t).some(function (m) { return m.k === 'kapanis'; }); }
  function notu(m) { return m.not ? '<div class="tpl-notum">' + hx(m.not).replace(/\n/g, '<br>') + '</div>' : ''; }

  /* ---------- Ana ekran */
  function eksikler() {
    var v = CANLI, i = v.idari, l = [], ek = function (n, m, href, ad) { if (n) l.push([m, href, ad]); }, sb_ = gunluSube(v), G = 'panel.html?bolum=idari-isler.gruplar';
    if (!i || !i.toplam.n) ek(1, 'Bu yılın grupları girilmemiş; sayılar boş gelir.', G, 'Grupları gir');
    else {
      ek(i.eksikSayi, '<b>' + i.eksikSayi + ' grubun</b> kayıt ya da güncel sayısı boş.', G, 'Tamamla');
      ek(i.bosGrup.length, '<b>' + i.bosGrup.length + ' grubun</b> öğretmeni yazılmamış.', G, 'Yaz');
      ek(i.dikkat, 'İdari işlerde <b>' + i.dikkat + ' satır</b> kontrol bekliyor.', 'panel.html?bolum=idari-isler', 'Bak');
      ek(i.hesapsiz, '<b>' + i.hesapsiz + ' öğretmenin</b> site hesabı yok ya da adı farklı yazılmış; dersleri buradan izlenemiyor.', 'panel.html?bolum=ogretmenler-ve-yetkiler', 'Öğretmenler');
    }
    var y = sb_.filter(function (s) { return !s.son_yoklama || yrGunFark(v.bugun, s.son_yoklama) > 8; }).length, g = sb_.filter(function (s) { return s.fark >= 2; }).length;
    ek(y, '<b>' + y + ' şubede</b> 8 gündür yoklama yok.', 'takip.html', 'Ders takibi');
    ek(g, '<b>' + g + ' şube</b> plandan 2 konu ya da daha çok geride.', 'takip.html', 'Ders takibi');
    ek(v.program.girmeyen, '<b>' + v.program.girmeyen + ' öğretmen</b> ders programını girmemiş.', 'program.html', 'Programlar');
    ek(DEFTER ? Math.max(0, EVSAY - DEFTER.ev) : 0, '<b>' + (DEFTER ? EVSAY - DEFTER.ev : 0) + ' bilgi evinin</b> ders programı toplanmadı.', 'zumre-takibi.html', 'Zümre takibi');
    var o = v.onay.hesap + v.onay.ders + v.onay.kurum; ek(o, '<b>' + o + ' onay</b> seni bekliyor (hesap, ders ya da kurum).', 'panel.html?bolum=onaylar', 'Onayla');
    return l;
  }
  function ana() {
    var E = eksikler(), b = bugun();
    var h = '<section class="pkart"><h1>Toplantı akışı</h1><p class="note">Kiminle görüşeceğini seç. Gündem o kişinin sorumluluğuna göre gelir, sayılar siteden kendiliğinden dolar. Sen notunu eklersin; sunum olarak açar ya da PDF alırsın.</p><div class="tpl-kime">' +
      Object.keys(KIME).map(function (k) {
        var x = KIME[k], haz = L.filter(function (t) { return t.kime === k && t.durum === 'hazirlik'; }), son = L.find(function (t) { return t.kime === k && t.durum === 'yapildi'; }), n = acikKararlar(k).length;
        return '<div class="tpl-kk"><h2>' + x.ad + '</h2><p>' + x.ne + '</p><p class="tpl-not">' + (son ? 'Son toplantı ' + gunYaz(son.tarih, true) : 'Henüz toplantı yok') + (n ? ' · <b>' + n + ' açık karar</b>' : '') + '</p>' +
          (S.yeni === k ? '<form data-form="yeni" class="tpl-yeni"><label>Tarih<input type="date" name="tarih" required value="' + b + '"></label><label>Saat<input type="time" name="saat"></label><label class="tam">Yer<input type="text" name="yer" maxlength="80" placeholder="İsteğe bağlı"></label><div class="tpl-dug"><button class="btn primary" type="submit">Gündemi oluştur</button>' + dugme('vazgec', 'Vazgeç') + '</div></form>'
            : haz.map(function (t) { return dugme('ac', gunYaz(t.tarih) + ' toplantısını aç', 'data-id="' + t.id + '"', 'btn primary'); }).join('') + dugme('yeni', 'Yeni toplantı hazırla', 'data-k="' + k + '"', haz.length ? 'btn' : 'btn primary')) + '</div>';
      }).join('') + '</div></section>';
    h += '<section class="pkart"><h2>Toplantıdan önce tamamla' + (E.length ? ' <span class="rozet">' + E.length + '</span>' : '') + '</h2>' + (E.length ? '<p class="note">Bunlar eksik kalırsa toplantıda söyleyeceğin sayılar da eksik olur.</p><ul class="tpl-eksik">' + E.map(function (x) {
      return '<li><span>' + x[0] + '</span><a class="btn" href="' + x[1] + '">' + x[2] + '</a></li>'; }).join('') + '</ul>' : '<p class="pbos">Eksik yok, toplantıya hazırsın.</p>') + '</section>';
    h += '<section class="pkart"><h2>Toplantılar ve kararları</h2>' + (L.length ? '<p class="note">Her karar alındığı toplantının altında durur. Soldaki kutu “yapıldı” demektir.</p>' + L.map(toplantiKart).join('') : '<p class="pbos">Henüz toplantı yok. Toplantıda yazdığın kararlar burada, o günün altında durur.</p>') + '</section>';
    return h;
  }
  /* Kararın takip satırı: yapıldı işaretle, düzenle */
  function kararTakip(l) {
    return !l.length ? '' : '<ul class="tpl-kt">' + l.map(function (k) {
      if (S.karar === k.id) return '<li>' + kararForm(k) + '</li>';
      var is = BAG && BAG[k.id], g = k.durum === 'acik' && k.son_gun && k.son_gun < bugun();
      return '<li class="' + k.durum + (g ? ' gecti' : '') + '"><label><input type="checkbox" data-tamam="' + k.id + '"' + (k.durum === 'tamam' ? ' checked' : '') + '><span><b>' + hx(k.metin) + '</b><small>' +
        [k.sorumlu && hx(k.sorumlu), k.son_gun && 'son gün ' + gunYaz(k.son_gun) + (g ? ' (geçti)' : ''), k.durum === 'iptal' && 'vazgeçildi'].filter(Boolean).join(' · ') + '</small></span></label><span class="tpl-kd">' +
        (is ? (k.durum === 'acik' ? '<a class="tpl-is" href="isler.html?sekme=kendi&amp;is=' + is.is_id + '">İş takibinde' + (is.durum === 'suruyor' ? ', sürüyor' : '') + '</a>' : '') : BAG && k.durum === 'acik' ? dugme('karar-is', 'İş takibine ekle', 'data-id="' + k.id + '" aria-label="' + hx(k.metin) + ' kararını iş takibine ekle"') : '') +
        dugme('karar-duzenle', 'Düzenle', 'data-id="' + k.id + '" aria-label="' + hx(k.metin) + ' kararını düzenle"') + '</span></li>'; }).join('') + '</ul>';
  }
  function eklenecek(t) { return BAG ? kararlari(t).filter(function (k) { return k.durum === 'acik' && !BAG[k.id]; }) : []; }
  function hepsiDugme(t) { var n = eklenecek(t).length; return n > 1 ? dugme('karar-hepsi', n + ' kararı iş takibine ekle', 'data-id="' + t.id + '"') : ''; }
  /* Toplantının kendi kararları: açıklar üstte, bitenler kapalı durur */
  function kararBolum(t) {
    var l = kararlari(t), a = l.filter(function (k) { return k.durum === 'acik'; }), b = l.filter(function (k) { return k.durum !== 'acik'; });
    return kararTakip(a) + (b.length ? '<details class="tpl-biten" data-ac="b' + t.id + '"' + (S.ac['b' + t.id] ? ' open' : '') + '><summary>Kapanan ' + b.length + ' karar</summary>' + kararTakip(b) + '</details>' : '');
  }
  function toplantiKarar(t) { return (hepsiDugme(t) ? '<div class="tpl-dug">' + hepsiDugme(t) + '</div>' : '') + kararBolum(t) + kararForm(); }
  function toplantiKart(t, i) {
    var l = kararlari(t), n = l.filter(function (k) { return k.durum === 'acik'; }).length, id = 't' + t.id, acik = S.ac[id] == null ? i === 0 : S.ac[id];
    return '<details class="tpl-top" data-ac="' + id + '"' + (acik ? ' open' : '') + '><summary><b>' + gunYaz(t.tarih, true) + '</b><span>' + KIME[t.kime].ad + '</span><span>' + (l.length ? n ? n + ' açık karar' : 'Bütün kararlar kapandı' : 'Karar yok') + '</span><span class="rozet' + (t.durum === 'yapildi' ? ' ok' : '') + '">' + (t.durum === 'yapildi' ? 'Yapıldı' : 'Hazırlanıyor') + '</span></summary>' +
      '<div class="tpl-dug">' + dugme('ac', 'Toplantıyı aç', 'data-id="' + t.id + '"') + hepsiDugme(t) + '</div>' + (l.length ? kararBolum(t) : '<p class="pbos">Bu toplantıya karar yazılmadı.</p>') + '</details>';
  }
  function kararForm(k) {
    k = k || {};
    return '<form data-form="karar" data-id="' + (k.id || '') + '" class="tpl-kf"><label class="tam">Karar<input type="text" name="metin" required maxlength="300" value="' + hx(k.metin || '') + '" placeholder="Ne yapılacak?"></label><label>Sorumlu<input type="text" name="sorumlu" maxlength="80" value="' + hx(k.sorumlu || '') + '" placeholder="Kim yapacak?"></label><label>Son gün<input type="date" name="son_gun" value="' + (k.son_gun || '') + '"></label>' +
      (!k.id && BAG ? '<label class="tpl-tik"><input type="checkbox" name="isle"' + (S.isle ? ' checked' : '') + '> İş takibime de ekle</label>' : '') +
      '<div class="tpl-dug"><button class="btn primary" type="submit">' + (k.id ? 'Kaydet' : 'Kararı ekle') + '</button>' + (k.id ? dugme('karar-vaz', 'Vazgeç') + (k.durum === 'iptal' ? '' : dugme('karar-iptal', 'Karardan vazgeçildi', 'data-id="' + k.id + '"')) + dugme('karar-sil', 'Sil', 'data-id="' + k.id + '"', 'btn tpl-sil') : '') + '</div></form>';
  }

  /* ---------- Toplantı ekranı */
  function toplanti(t) {
    var x = KIME[t.kime], kap = t.durum === 'yapildi', l = t.maddeler, kapali = l.filter(function (m) { return m.ac === false; });
    var yok = Object.keys(MADDE).filter(function (k) { return !l.some(function (m) { return m.k === k; }); }), n = 0;
    var h = '<section class="pkart"><div class="dp-tbas"><h1>' + x.ile + '</h1>' + dugme('geri', '‹ Bütün toplantılar') + '</div><p class="note">' + x.ne + '</p>' +
      (kap ? '<p><b>' + gunYaz(t.tarih, true) + ' ' + gunAd(t.tarih) + (t.saat ? ', ' + t.saat.replace(':', '.') : '') + '</b>' + (t.yer ? ' · ' + hx(t.yer) : '') + ' · <span class="rozet ok">Yapıldı</span></p>' + (t.veri ? '<p class="note">Sayılar toplantı günündeki hâliyle saklandı.</p>' : '')
        : '<div class="tpl-bilgi"><label>Tarih<input type="date" data-alan="tarih" value="' + t.tarih + '"></label><label>Saat<input type="time" data-alan="saat" value="' + (t.saat || '') + '"></label><label>Yer<input type="text" data-alan="yer" maxlength="80" value="' + hx(t.yer || '') + '"></label></div>') +
      '<div class="tpl-dug">' + dugme('sun', 'Sunumu başlat', '', 'btn primary') + dugme('pdf', 'PDF al') + (kap ? dugme('yeniden', 'Yeniden aç') : dugme('kapat', 'Toplantı yapıldı')) + dugme('sil', 'Sil', '', 'btn tpl-sil') + '</div>' +
      '<p class="tpl-sure"><b>' + acikMadde(t).length + ' madde, ' + sure(t) + ' dakika</b> <span id="tpl-durum" role="status"></span></p></section><ol class="tpl-akis">';
    l.forEach(function (m, i) {
      if (m.ac === false) return;
      n++;
      var d = MADDE[m.k] || {}, ad = hx(maddeAd(m)), ek = 'data-i="' + i + '" aria-label="' + ad + ': ';
      h += '<li class="pkart" data-m="' + i + '"><div class="tpl-mb"><span class="tpl-no">' + n + '</span><h2>' + ad + '</h2>' + (kap ? '<span class="tpl-dk">' + m.dk + ' dk</span>' :
        '<label class="tpl-dk"><input type="number" min="1" max="120" data-dk="' + i + '" value="' + m.dk + '" aria-label="' + ad + ' süresi, dakika"> dk</label><span class="tpl-tas">' + dugme('yukari', '↑', ek + 'yukarı taşı"' + (n === 1 ? ' disabled' : '')) + dugme('asagi', '↓', ek + 'aşağı taşı"' + (n === acikMadde(t).length ? ' disabled' : '')) + dugme('cikar', 'Çıkar', ek + 'gündemden çıkar"') + '</span>') + '</div>' +
        (soyle(m, t.kime) ? '<p class="tpl-soyle">' + soyle(m, t.kime) + '</p>' : '');
      if (m.k === 'karar') { var ok = kap && t.veri && t.veri.karar; var kl = ok ? t.veri.karar : oncekiKararlar(t); h += ok ? icerik(m, t) : kl.length ? tarihli(kl, kararTakip) : bos('Önceki toplantıdan karar yok.'); }
      else if (m.k === 'kapanis') h += toplantiKarar(t);
      else h += '<div class="tpl-veri">' + icerik(m, t) + '</div>';
      if (kap) h += notu(m);
      else if (m.k !== 'kapanis') h += '<label class="tpl-n">Notum<textarea data-not="' + i + '" rows="2" maxlength="2000" placeholder="' + hx(d.yaz ? d.yaz + '. Boş kalırsa sunumda çıkmaz.' : 'Söylemek istediğini yaz; sunumda ve PDF’te görünür') + '">' + hx(m.not || '') + '</textarea></label>';
      if (d.kaynak && !kap) h += '<p class="tpl-not">Yanlış varsa <a href="' + d.kaynak[0] + '">' + d.kaynak[1] + '</a> sayfasından düzelt.</p>';
      h += '</li>';
    });
    h += '</ol>';
    if (!kararYeri(t)) h += '<section class="pkart"><h2>Bu toplantının kararları</h2>' + toplantiKarar(t) + '</section>';
    if (!kap) h += '<section class="pkart"><h2>Gündeme madde ekle</h2><div class="tpl-ekle">' + kapali.map(function (m) { return dugme('geri-al', '+ ' + hx(maddeAd(m)), 'data-i="' + l.indexOf(m) + '"'); }).join('') + yok.map(function (k) { return dugme('madde', '+ ' + MADDE[k].ad, 'data-k="' + k + '"'); }).join('') +
      '</div><form data-form="ozel" class="tpl-ozel"><label>Kendi maddeni yaz<input type="text" name="ad" maxlength="80" required placeholder="Örneğin: Yıl sonu sergisi"></label><button class="btn" type="submit">Ekle</button></form><p class="tpl-not">Bu toplantıda yaptığın sıra, süre ve madde seçimi, aynı kişiyle bir sonraki toplantıya aynen gelir.</p></section>';
    return h;
  }
  function ciz() {
    var t = S.id && bul(S.id), kay = window.scrollY;
    kok.innerHTML = (MSG ? '<p class="hmsg ' + (MSG.kotu ? 'hata' : 'ok') + '" role="status">' + hx(MSG.t) + '</p>' : '') + (t ? toplanti(t) : ana());
    window.scrollTo(0, kay);
  }

  /* ---------- Kaydetme */
  function calis(is, iyi, once) {
    if (mesgul) return Promise.resolve(false);
    mesgul = true; kok.setAttribute('aria-busy', 'true');
    return SIRA.then(is).then(function (r) { return listele().then(function () { MSG = iyi ? { t: iyi } : null; if (once) once(r); return true; }); }, function (e) { MSG = { t: (e && e.message) || String(e), kotu: 1 }; return false; })
      .catch(function (e) { MSG = { t: (e && e.message) || String(e), kotu: 1 }; return false; })
      .then(function (ok) { mesgul = false; kok.removeAttribute('aria-busy'); ciz(); if (MSG && MSG.kotu) window.scrollTo(0, 0); return ok; });
  }
  /* Sessiz kayıt: yazarken ekran yeniden çizilmez, sırayla gider */
  function kaydet(t, p) {
    durum('Kaydediliyor…');
    SIRA = SIRA.then(function () { return rpc('toplanti_kaydet', { p_id: t.id, p_zumre: Z, p: p }); }).then(function () { durum('Kaydedildi'); }, function (e) { durum('Kaydedilemedi: ' + ((e && e.message) || e), true); });
    return SIRA;
  }
  function durum(m, kotu) { var e = document.getElementById('tpl-durum'); if (e) { e.textContent = m; e.className = kotu ? 'hata' : ''; } }
  function maddeKaydet(t) { kaydet(t, { maddeler: t.maddeler }); }
  function yeniMaddeler(kime) {
    // yalnız serbest nottan oluşan toplantı (sonradan işlenen tutanak) düzen örneği olmaz
    var son = L.find(function (t) { return t.kime === kime && t.maddeler.some(function (m) { return MADDE[m.k] && MADDE[m.k].ciz; }); });
    return son && son.maddeler.length ? son.maddeler.map(function (m) { var x = kopya(m); delete x.not; return x; }) : KIME[kime].akis.map(function (a) { return { k: a[0], dk: a[1] }; });
  }

  kok.addEventListener('submit', function (e) {
    var f = e.target, t = bul(S.id); e.preventDefault(); if (mesgul) return;
    if (f.dataset.form === 'yeni') {
      var kime = S.yeni; calis(function () { return rpc('toplanti_kaydet', { p_id: null, p_zumre: Z, p: { kime: kime, donem_id: DONEM ? DONEM.id : '', tarih: f.tarih.value, saat: f.saat.value, yer: f.yer.value, maddeler: yeniMaddeler(kime) } }); }, '', function (id) { git(id); });
    } else if (f.dataset.form === 'ozel') {
      t.maddeler.splice(sonYer(t), 0, { k: 'ozel', ad: f.ad.value.trim(), dk: 5 }); maddeKaydet(t); ciz();
    } else if (f.dataset.form === 'karar') {
      var id = f.dataset.id || null, eski = id && K.find(function (k) { return k.id === id; });
      if (f.isle) S.isle = f.isle.checked;
      calis(function () { return rpc('toplanti_karar_kaydet', { p_id: id, p_toplanti: id ? null : t.id, p_metin: f.metin.value, p_sorumlu: f.sorumlu.value, p_son_gun: f.son_gun.value || null, p_durum: eski ? eski.durum : 'acik' }).then(function (y) { return !id && f.isle && S.isle ? rpc('is_karar_ekle', { p_kararlar: [y] }) : y; }); }, '', function () { S.karar = ''; })
        .then(function (ok) { if (ok && !id) { var y = kok.querySelector('form[data-form="karar"][data-id=""] [name=metin]'); if (y) y.focus(); } });
    }
  });
  kok.addEventListener('toggle', function (e) { if (e.target.dataset.ac) S.ac[e.target.dataset.ac] = e.target.open; }, true);
  /* Yeni madde "Yeni kararlar"dan önce gelir */
  function sonYer(t) { var i = t.maddeler.findIndex(function (m) { return m.k === 'kapanis' && m.ac !== false; }); return i < 0 ? t.maddeler.length : i; }
  function kararDurum(id, d) { var k = K.find(function (x) { return x.id === id; }); return calis(function () { return rpc('toplanti_karar_kaydet', { p_id: id, p_toplanti: null, p_metin: k.metin, p_sorumlu: k.sorumlu, p_son_gun: k.son_gun, p_durum: d }); }, '', function () { S.karar = ''; }); }
  kok.addEventListener('change', function (e) {
    var el = e.target, t = bul(S.id), p = {};
    if (el.dataset.tamam) { kararDurum(el.dataset.tamam, el.checked ? 'tamam' : 'acik'); return; }
    if (!t) return;
    if (el.dataset.alan) {
      if (el.dataset.alan === 'tarih' && !el.value) { el.value = t.tarih; return; }
      p[el.dataset.alan] = t[el.dataset.alan] = el.value; kaydet(t, p);
    } else if (el.dataset.dk) {
      var n = Math.round(+el.value); if (!(n >= 1 && n <= 120)) { el.value = t.maddeler[el.dataset.dk].dk; return; }
      el.value = t.maddeler[el.dataset.dk].dk = n; kok.querySelector('.tpl-sure b').textContent = acikMadde(t).length + ' madde, ' + sure(t) + ' dakika'; maddeKaydet(t);
    } else if (el.dataset.not) { t.maddeler[el.dataset.not].not = el.value.trim(); maddeKaydet(t); }
  });
  /* Yazarken bir saniye durunca da kaydeder: sayfadan çıkılırsa not kaybolmaz */
  var bekle = 0;
  kok.addEventListener('input', function (e) {
    var n = e.target.dataset.not, t = bul(S.id); if (n == null || !t) return;
    t.maddeler[n].not = e.target.value; clearTimeout(bekle); bekle = setTimeout(function () { if (t.durum === 'hazirlik' && bul(t.id) === t) maddeKaydet(t); }, 1000);
  });
  function notlariOku(t) { kok.querySelectorAll('[data-not]').forEach(function (n) { t.maddeler[n.dataset.not].not = n.value.trim(); }); }
  kok.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-is]'); if (!b || mesgul) return;
    var is = b.dataset.is, t = bul(S.id), i = +b.dataset.i;
    if (t && t.durum === 'hazirlik') notlariOku(t);
    if (is === 'yeni') { S.yeni = b.dataset.k; ciz(); var y = kok.querySelector('[data-form="yeni"] input'); if (y) y.focus(); }
    else if (is === 'vazgec') { S.yeni = ''; ciz(); }
    else if (is === 'ac') git(b.dataset.id);
    else if (is === 'geri') git('');
    else if (is === 'yukari' || is === 'asagi') {
      var j = i, a = is === 'yukari' ? -1 : 1; do { j += a; } while (t.maddeler[j] && t.maddeler[j].ac === false);
      if (!t.maddeler[j]) return;
      var m = t.maddeler[i]; t.maddeler[i] = t.maddeler[j]; t.maddeler[j] = m; maddeKaydet(t); ciz();
      var o = kok.querySelector('[data-is="' + is + '"][data-i="' + j + '"]'); if (o) { (o.disabled ? o.parentNode.querySelector('button:not([disabled])') : o).focus(); o.closest('li').scrollIntoView({ block: 'nearest' }); }
    } else if (is === 'cikar') {
      if (t.maddeler[i].k === 'ozel') { if (!confirm('“' + t.maddeler[i].ad + '” maddesi notuyla birlikte silinsin mi?')) return; t.maddeler.splice(i, 1); } else t.maddeler[i].ac = false;
      maddeKaydet(t); ciz();
    } else if (is === 'geri-al' || is === 'madde') {
      var x = is === 'madde' ? { k: b.dataset.k, dk: 5 } : t.maddeler.splice(i, 1)[0]; delete x.ac;
      t.maddeler.splice(x.k === 'kapanis' ? t.maddeler.length : x.k === 'karar' ? 0 : sonYer(t), 0, x); maddeKaydet(t); ciz();
    } else if (is === 'karar-duzenle') { S.karar = b.dataset.id; ciz(); }
    else if (is === 'karar-is' || is === 'karar-hepsi') {
      var kl = is === 'karar-is' ? [b.dataset.id] : eklenecek(bul(b.dataset.id)).map(function (k) { return k.id; });
      calis(function () { return rpc('is_karar_ekle', { p_kararlar: kl }); }, kl.length > 1 ? kl.length + ' karar iş takibine eklendi. Kiminle yapacağını orada seçebilirsin.' : 'Karar iş takibine eklendi.');
    }
    else if (is === 'karar-vaz') { S.karar = ''; ciz(); }
    else if (is === 'karar-iptal') kararDurum(b.dataset.id, 'iptal');
    else if (is === 'karar-sil') { if (confirm('Karar silinsin mi? Yapılmayacaksa “Karardan vazgeçildi” demek kaydını korur.')) calis(function () { return rpc('toplanti_karar_sil', { p_id: b.dataset.id }); }, 'Karar silindi.', function () { S.karar = ''; }); }
    else if (is === 'sil') {
      var n = kararlari(t).length;
      if (confirm(gunYaz(t.tarih, true) + ' tarihli toplantı silinsin mi? Notların' + (n ? ' ve ' + n + ' karar' : '') + ' da silinir, geri alınamaz.')) calis(function () { return rpc('toplanti_sil', { p_id: t.id }); }, 'Toplantı silindi.', function () { var m = MSG; git(''); MSG = m; });
    } else if (is === 'kapat') {
      if (!confirm('Toplantı yapıldı olarak işaretlensin mi? Bugünkü sayılar bu toplantıyla saklanır.')) return;
      var v = kopya(CANLI); v.karar = kopya(oncekiKararlar(t));
      calis(function () { return rpc('toplanti_kaydet', { p_id: t.id, p_zumre: Z, p: { durum: 'yapildi', maddeler: t.maddeler, veri: v } }); }, 'Toplantı kapandı. Açık kararlar bir sonraki toplantının ilk maddesine gelir.');
    } else if (is === 'yeniden') { if (confirm('Toplantı yeniden açılsın mı? Saklanan sayıların yerine güncel sayılar gelir.')) calis(function () { return rpc('toplanti_kaydet', { p_id: t.id, p_zumre: Z, p: { durum: 'hazirlik' } }); }); }
    else if (is === 'sun') sunAc(t);
    else if (is === 'pdf') pdf(t);
  });

  /* ---------- Sunum: tam ekran, ok tuşları, kaydırma; altta madde süresi */
  function sunAc(t) {
    var l = gosterilen(t, true), d = document.createElement('div');
    d.className = 'tpl-sun'; d.tabIndex = -1; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', 'Toplantı sunumu');
    SUN = { t: t, l: l, i: 0, el: d, bas: 0, odak: document.activeElement, tus: function (e) {
      if (e.key === 'ArrowRight' || e.key === 'PageDown' || (e.key === ' ' && e.target.tagName !== 'BUTTON')) { e.preventDefault(); sunGit(1); }
      else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); sunGit(-1); }
      else if (e.key === 'Escape') sunKapat();
      else if (e.key === 'Tab') { var b = d.querySelectorAll('button:not([disabled])'), ilk = b[0], son = b[b.length - 1]; if (e.shiftKey ? document.activeElement === ilk || document.activeElement === d : document.activeElement === son) { e.preventDefault(); (e.shiftKey ? son : ilk).focus(); } }
    }, say: setInterval(sunSaat, 1000) };
    daTemaSunum(true);
    document.body.appendChild(d); document.documentElement.style.overflow = 'hidden'; document.addEventListener('keydown', SUN.tus);
    var x0 = null; d.addEventListener('touchstart', function (e) { x0 = e.target.closest('.tpl-tab') ? null : e.touches[0].clientX; }, { passive: true });
    d.addEventListener('touchend', function (e) { if (x0 == null) return; var f = e.changedTouches[0].clientX - x0; if (Math.abs(f) > 60) sunGit(f < 0 ? 1 : -1); });
    d.addEventListener('click', function (e) { var b = e.target.closest('button[data-s]'); if (!b) return; b.dataset.s === 'kapat' ? sunKapat() : sunGit(+b.dataset.s); });
    sunCiz(); d.focus();
    if (d.requestFullscreen) d.requestFullscreen().catch(function () {});
    document.addEventListener('fullscreenchange', SUN.fs = function () { if (!document.fullscreenElement && SUN) sunKapat(); });
  }
  function sunKapat() {
    daTemaSunum(false);
    if (!SUN) return; var s = SUN; SUN = null;
    clearInterval(s.say); document.removeEventListener('keydown', s.tus); document.removeEventListener('fullscreenchange', s.fs);
    if (document.fullscreenElement) document.exitFullscreen().catch(function () {});
    s.el.remove(); document.documentElement.style.overflow = ''; if (s.odak && s.odak.isConnected) s.odak.focus();
  }
  function sunGit(a) { var n = SUN.i + a; if (n < 0 || n > SUN.l.length) return; SUN.i = n; sunCiz(); }
  function sunSaat() {
    if (!SUN || !SUN.i) return; var s = Math.floor((Date.now() - SUN.bas) / 1000), e = SUN.el.querySelector('.tpl-ss'), dk = SUN.l[SUN.i - 1].dk;
    if (e) { e.textContent = Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2) + ' / ' + dk + ' dk'; e.classList.toggle('asti', s > dk * 60); }
  }
  function sunCiz() {
    var t = SUN.t, m = SUN.i && SUN.l[SUN.i - 1];
    SUN.bas = Date.now();
    SUN.el.innerHTML = (m ? '<div class="tpl-sl"><header><span class="tpl-no">' + SUN.i + '</span><h2>' + hx(maddeAd(m)) + '</h2></header><div class="tpl-sg">' + icerik(m, t) + notu(m) + '</div></div>'
      : '<div class="tpl-sl kapak"><p>' + hx(P._zumre) + ' zümresi</p><h1>' + KIME[t.kime].ile + '</h1><p>' + gunYaz(t.tarih, true) + (t.yer ? ' · ' + hx(t.yer) : '') + '</p><ol>' + SUN.l.map(function (x) { return '<li>' + hx(maddeAd(x)) + '</li>'; }).join('') + '</ol></div>') +
      '<footer><button type="button" data-s="kapat">Kapat</button><span class="tpl-ss" aria-hidden="true"></span><span>' + (SUN.i + 1) + ' / ' + (SUN.l.length + 1) + '</span><button type="button" data-s="-1"' + (SUN.i ? '' : ' disabled') + '>‹ Geri</button><button type="button" class="ana" data-s="1"' + (SUN.i < SUN.l.length ? '' : ' disabled') + '>İleri ›</button></footer>';
    sunSaat();
  }

  /* ---------- PDF: tarayıcının yazdırma penceresi */
  function pdf(t) {
    var w = window.open('', '_blank');
    if (!w) { MSG = { t: 'PDF penceresi açılamadı. Tarayıcıda açılır pencereye izin ver.', kotu: 1 }; ciz(); window.scrollTo(0, 0); return; }
    var ad = KIME[t.kime].ile, l = gosterilen(t);
    w.document.write('<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><title>' + hx(ad + ' ' + gunYaz(t.tarih, true)) + '</title><style>' +
      '@page{size:A4;margin:14mm}*{box-sizing:border-box}body{font:12px/1.5 "Segoe UI",Roboto,Arial,sans-serif;color:#0f1b2d;margin:0 auto;max-width:182mm;padding:12px;-webkit-print-color-adjust:exact;print-color-adjust:exact}@media print{body{padding:0}}' +
      '.bas{background:#0b4f8c;color:#fff;border-radius:10px;padding:20px 24px;margin-bottom:14px}.bas h1{font-size:25px;margin:0 0 4px}.bas p{margin:0}.gun{columns:2;margin:0 0 6px;padding:12px 16px 12px 34px;background:#f1f5f9;border-radius:10px}.gun li{break-inside:avoid;padding:1px 0}' +
      'section{margin-top:18px}section>h2{display:flex;gap:9px;align-items:center;font-size:16px;margin:0 0 8px;color:#0b4f8c;break-after:avoid}section>h2 i{font-style:normal;font-size:13px;flex:none;width:24px;height:24px;border-radius:50%;background:#0b4f8c;color:#fff;display:grid;place-items:center}h4{margin:10px 0 4px;font-size:12.5px;break-after:avoid}' +
      '.tpl-kutu{display:flex;gap:8px;margin-bottom:8px}.tpl-kutu>div{flex:1;background:#e8f0f9;border-radius:8px;padding:9px 12px}.tpl-kutu b{display:block;font-size:22px;line-height:1.2;color:#0b4f8c}.tpl-kutu span,.tpl-kutu small{display:block}.tpl-kutu .kotu{background:#fdecea}.tpl-kutu .kotu b,.tpl-az{color:#a4231a}.tpl-kutu .iyi{background:#e4f5ec}.tpl-kutu .iyi b{color:#17683f}' +
      'table{width:100%;border-collapse:collapse}tr{break-inside:avoid}th,td{padding:5px 7px;text-align:right;border-bottom:1px solid #e2e8f0;vertical-align:top}th[scope=row]{font-weight:600}thead th{background:#f1f5f9;font-size:11px}th:first-child,.sol2 :is(th,td):nth-child(2),.sol23 :is(th,td):is(:nth-child(2),:nth-child(3)),.sol3 :is(th,td):nth-child(3),.solhep :is(th,td){text-align:left}' +
      '.tpl-cub{display:inline-block;width:60px;height:7px;border-radius:4px;background:#e2e8f0;margin-right:7px;overflow:hidden}.tpl-cub i{display:block;height:100%;background:#1f8a5b}.tpl-cub.az i{background:#c2410c}.tpl-cip{display:flex;flex-wrap:wrap;gap:6px}.tpl-cip span{background:#f1f5f9;border-radius:6px;padding:4px 9px}.tpl-not,.pbos{color:#52606f;margin:6px 0 0}.tpl-one{margin:0 0 7px}' +
      '.tpl-notum{margin-top:8px;padding:8px 12px;border-radius:8px;background:#fff8e6;break-inside:avoid}.tpl-kl{list-style:none;margin:0;padding:0}.tpl-kl li{padding:6px 0;border-bottom:1px solid #e2e8f0;break-inside:avoid}.tpl-kl small{display:block;color:#52606f}.tpl-kl .gecti small{color:#a4231a}' +
      '</style></head><body><div class="bas"><h1>' + ad + '</h1><p>' + hx([P._zumre && P._zumre + ' zümresi', gunYaz(t.tarih, true) + ' ' + gunAd(t.tarih), t.saat && t.saat.replace(':', '.'), t.yer].filter(Boolean).join(' · ')) + '</p></div><ol class="gun">' +
      l.map(function (m) { return '<li>' + hx(maddeAd(m)) + ' (' + m.dk + ' dk)</li>'; }).join('') + '</ol>' +
      l.map(function (m, i) { return '<section><h2><i>' + (i + 1) + '</i>' + hx(maddeAd(m)) + '</h2>' + icerik(m, t) + notu(m) + '</section>'; }).join('') + '</body></html>');
    w.document.close(); w.focus(); setTimeout(function () { w.print(); }, 300);
  }
}
