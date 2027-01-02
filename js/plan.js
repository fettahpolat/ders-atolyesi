/* Ders Atölyesi · Ders planı (dersplan.html?sube=ID ya da ?ders=KOD)
   Öğretmen sol menüde "Derslerim"e tıklar: önce kurum, sonra ders seçer, sonra bu sayfa dersin planını açar.
   Akademik takvime göre: bu hafta hangi oturum, hangi gün ve tarihte anlatılacak, gelecek hafta hangi konu,
   ve o şubenin bütün dönem takvimi (haftalar + tatiller + telafi günleri). Hesap veritabanındaki takvim_durumu (SQL 13, 20;
   docs/MIMARI.md §5.5) ile yapılır; yeni tablo yoktur. Veri, kişinin kendi satır kurallarıyla okunur. */

/* Takvim, haftanın konusunu ders haftalarını sayarak bulur; şube tatili telafi edip öne geçtiyse ya da geride kaldıysa bu sayı
   sınıftaki konu değildir (6.11). Burada tarihler takvimden, konular şubeden gelir: yoklaması olan derste yoklamanın konusu,
   bu haftadan sonra şubenin şu anki konusu ve ardından sırayla gelenler. Kaydı olmayan geçmiş hafta iki kayıt arasındaysa öncekinden
   sırayla sürer, değilse takvimdeki gibi kalır. ilerde: bu haftanın konusu takvimden kaç oturum önde (eksi: geride).
   Hiç konu işlenmemişse ya da şu anki konu yoksa takvim olduğu gibi döner. T değişmez, kopyası döner.
   T: takvim_durumu, O: dersin oturumları, Y: yoklamalar ve yoklamasız işlenen konular (SQL 100) {tarih, oturum_id, islendi}, guncel: oturum id,
   muf: sube_mufredat_haftalari (yalnız T.mufredat ise), bugun: 'YYYY-AA-GG'. Deneme: scripts/ilerleyen-plan.js */
function daIlerleyenPlan(T, O, Y, guncel, muf, bugun) {
  var L = T && T.mufredat ? muf || [] : O.map(function (o) { return { no: o.no, oturum_id: o.id }; });
  var sira = function (id) { return L.findIndex(function (x) { return x.oturum_id && x.oturum_id === id; }); };
  var kay = (Y || []).filter(function (y) { return y.oturum_id && sira(y.oturum_id) >= 0; }), g = guncel ? sira(guncel) : -1;
  if (!T || !T.haftalar || g < 0 || !kay.some(function (y) { return y.islendi; })) return T;
  function pzt(t) { var d = new Date(t + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 6) % 7); return d.toISOString().slice(0, 10); }
  // Haftanın ders günleri, her gün o gün işlenen konuların sırası; işlendi denen yoksa yoklaması alınanlar
  var hafta = {};
  kay.map(function (y) { return y.tarih; }).sort().filter(function (t, i, l) { return l.indexOf(t) === i; }).forEach(function (t) {
    var l = kay.filter(function (y) { return y.tarih === t; }), i = l.filter(function (y) { return y.islendi; });
    (hafta[pzt(t)] = hafta[pzt(t)] || []).push((i.length ? i : l).map(function (y) { return sira(y.oturum_id); }));
  });
  var haftalar = Object.keys(hafta).sort(), oncesi = -1; // oncesi: son geçmiş dersin konusu
  var bu = pzt(bugun), p = -1, bos = 0, son = '', kacinci = 0, bitis = null, H = T.haftalar;
  function yaz(h, l) { // l: konuların listedeki yeri
    var x = L[l[l.length - 1]], y = Object.assign({}, h, { no: x ? x.no : null, ozel: !!(x && x.ozel) });
    delete y.baslik; delete y.hafta_no; delete y.nolar;
    if (x && x.baslik) y.baslik = x.baslik;
    if (l.length > 1) y.nolar = l.map(function (i) { return L[i].no; });
    if (l[l.length - 1] === L.length - 1) bitis = h.tarih;
    return y;
  }
  var yeni = H.map(function (h, i) {
    if (h.durum === 'tatil') return h;
    var w = pzt(h.tarih), gun = hafta[w] || [];
    kacinci = w === son ? kacinci + 1 : 0; son = w;
    // Haftanın son dersi, planda satırı olmayan ders günlerini de alır
    var sonDers = !H.slice(i + 1).some(function (x) { return x.durum !== 'tatil' && pzt(x.tarih) === w; });
    var l = [].concat.apply([], sonDers ? gun.slice(kacinci) : gun.slice(kacinci, kacinci + 1)).filter(function (x, j, a) { return a.indexOf(x) === j; }).sort(function (a, b) { return a - b; });
    if (l.length) { bos = 0; oncesi = l[l.length - 1]; return yaz(h, l); }
    if (w < bu) {
      bos++;
      var ileri = haftalar.find(function (x) { return x > w; });
      if (oncesi >= 0 && ileri && oncesi + 1 < Math.max.apply(null, [].concat.apply([], hafta[ileri]))) return yaz(h, [++oncesi]);
      return h;
    }
    if (p < 0) {
      var buHafta = [].concat.apply([], hafta[bu] || []);
      if (buHafta.indexOf(g) >= 0) p = g + 1; // bu haftanın dersinde şu anki konu vardı
      else if (g === L.length - 1 && kay.some(function (y) { return y.islendi && y.oturum_id === guncel; })) p = L.length; // son konu da bitti
      else { // hemen önündeki ek haftalar, onlara ayrılan hafta geçmediyse
        var ek = 0; while (g - ek - 1 >= 0 && L[g - ek - 1].ozel) ek++;
        p = g - Math.max(0, ek - bos);
      }
    }
    return yaz(h, [p++]);
  });
  // Bu hafta ders yoksa şu anki konudan bir öncesi bitmiş sayılır
  var son1 = yeni.filter(function (h) { return h.durum !== 'tatil' && h.no && pzt(h.tarih) === bu; }).pop();
  var ilerde = T.mufredat || !T.plan_no ? {} : { ilerde: (son1 ? son1.no : p >= L.length ? L[L.length - 1].no : L[g].no - 1) - T.plan_no };
  return Object.assign({}, T, { haftalar: yeni, ilerleyen: true }, ilerde, p < 0 ? {} : { tahmini_bitis: bitis, yetmiyor: Math.max(0, L.length - p) });
}

function initDersPlan() {
  var kok = document.getElementById('dp'), yuk = document.getElementById('dp-yuk');
  if (!daAcik()) { yuk.textContent = 'Öğretmen girişi henüz kurulmadı.'; return; }
  var URLP = (function () { try { return new URLSearchParams(location.search); } catch (e) { return { get: function () { return null; } }; } })();
  var subeId = URLP.get('sube') || '', dersKod = URLP.get('ders') || '';
  // Eski adresler (2026-12-27 – 2027-01-02): şube işleri artık Şube ayarları sayfasında (6.71)
  var eski = /^#dp-(yeni|al|devir|sil)$/.exec(location.hash);
  if (eski) { location.replace('sinif.html?sekme=' + eski[1]); return; }
  var sb, P;
  var AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  var TUR_AD = { resmi_tatil: 'Resmî tatil', ara_tatil: 'Ara tatil', yariyil: 'Yarıyıl tatili', hava: 'Hava koşulu', zorunlu: 'Zorunlu hal', etkinlik: 'Etkinlik', diger: 'Diğer' };
  var DURUM = {
    islendi: ['İşlendi', 'ok'], kayitsiz: ['Kayıt yok', 'uyar'], bu_hafta: ['Bu hafta', 'bu'],
    planli: ['Planlı', 'plan'], tatil: ['Ders yok', 'tatil']
  };

  function hx(s) { return daHx(s == null ? '' : s); }
  function sec(q) { return q.then(function (r) { if (r.error) throw r.error; return r.data || []; }); }
  function hataYaz(e) { return (e && e.message) || String(e); }
  function tarih(t) { var d = new Date(t + 'T00:00:00'); return d; }
  function gunNo(t) { return tarih(t).getDay() || 7; }
  function tarihUzun(t) { if (!t) return ''; var d = tarih(t); return d.getDate() + ' ' + AY[d.getMonth()] + ' ' + d.getFullYear(); }
  function tarihOrta(t) { if (!t) return ''; var d = tarih(t); return d.getDate() + ' ' + AY[d.getMonth()]; }
  function pzt(t) { var d = tarih(t); d.setDate(d.getDate() - ((d.getDay() || 7) - 1)); return d; }
  function bugunStr() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function bilgi(baslik, metin, dugmeler) {
    kok.innerHTML = '<section class="pkart"><h1>' + hx(baslik) + '</h1><p class="note">' + metin + '</p>' + (dugmeler || '') + '</section>';
    yuk.hidden = true; kok.hidden = false;
  }

  daSupa().then(function (s) { sb = s; return daBen(); }).then(function (r) {
    if (!r.ben) { location.replace('giris.html?geri=' + encodeURIComponent('dersplan.html' + location.search)); return; }
    if (!r.profil) { yuk.textContent = 'Profilin bulunamadı.'; return; }
    P = daOnizProfil(r.profil) || daRolProfil(r.profil);
    if (P.durum !== 'aktif') { bilgi('Ders planı', 'Hesabın henüz onaylanmadı. Zümre başkanın onaylayınca derslerin burada görünür.'); return; }
    if (subeId) return subeAc(subeId);
    if (dersKod) return dersAc(dersKod);
    return liste();
  }).catch(function (e) { yuk.textContent = hataYaz(e); });

  /* Parametre yoksa (menüdeki "Derslerim"): sol menüde seçili kurumun dersleri ve şubeleri (50). "Tüm kurumlarım" seçiliyse
     önce kurum kartları çıkar; karta basınca ?kurum=ID ile o kurum açılır. Tek kurum varsa doğrudan ikinci adım.
     Şube açma, alma, bırakma, devretme ve silme burada değil, Şube ayarları sayfasındadır (js/sube-is.js, MIMARI 6.71). */
  /* Yeni öğretmenin gördüğü: ona devredilen şubeler, 30 gün */
  function gelenKutusu(SI) {
    if (!SI || !(SI.gelen || []).length) return '';
    return '<section class="pkart" id="dp-gelen"><h2>Sana devredilen şubeler</h2><ul class="dp-istek">' + SI.gelen.map(function (x) {
      var s = x.sonuc || {};
      return '<li><div><b>' + hx(x.ad) + '</b><small>' + hx([x.ders, x.kurum, daSubeIs.tarih(x.karar_tarihi)].filter(Boolean).join(' · ')) + '</small><small>' + hx((x.veren ? 'Devreden: ' + x.veren + ' · ' : '') + daSubeIs.kayit(x)) + '</small>' +
        (x.aciklama ? '<small>Not: ' + hx(x.aciklama) + '</small>' : '') +
        (s.cakisan ? '<small class="dp-uyar">Programında o saatte başka dersin olduğu için ' + s.cakisan + ' ders saati eklenmedi. <a href="program.html">Ders programına kendin ekle.</a></small>' : '') +
        (s.mufredat === 'kendi' ? '<small>Bu derste kendi müfredatın olduğu için ona göre ilerlersin.</small>' : '') +
        '</div><a class="btn" href="dersplan.html?sube=' + encodeURIComponent(x.sube_id) + '">Planı aç</a></li>';
    }).join('') + '</ul></section>';
  }
  function liste() {
    var kurumSec = URLP.get('kurum') || '';
    return Promise.all([
      daSubeIs.getir(sb, P), daProgramGetir(P),
      sec(sb.from('dersler').select('*').in('kod', Object.keys(window.DA_DERS_KURUM || {}).filter(daOrtakDers))).catch(function () { return []; })
    ]).then(function (a) {
      var V = a[0], PR = a[1], SI = V.SI, KS = V.KS, ortak = daOrtakKartlar(a[2]), ayar = daHerhangi(P, ['sinif_yonet']);
      V.S = daProgramSirala(V.S, PR);
      // Karttan ya da eski bağlantıdan gelen kurum, sol menüdeki seçimi de değiştirir
      if (kurumSec && KS.cok && kurumSec !== KS.id && KS.liste.some(function (x) { return x.id === kurumSec; })) { daKurumYaz(P.id, kurumSec); KS.id = kurumSec; daYanCiz(); daKurumSerit(); }
      if (!kurumSec) kurumSec = KS.id;
      if (!V.D.length && !V.S.length) {
        bilgi('Derslerim', daSubeIs.derssiz, '<div class="dp-dug"><a class="btn primary" href="panel.html">Panel</a></div>' + ortak);
        return;
      }
      function ders(id) { return V.D.find(function (x) { return x.id === id; }) || {}; }
      var gruplar = daSubeIs.gruplar(V), acik = daSubeIs.verilen(V).filter(function (d) { return !V.S.some(function (s) { return s.ders_id === d.id; }); });
      var g = gruplar.find(function (x) { return x.id === kurumSec; }) || (gruplar.length === 1 ? gruplar[0] : null);
      var h = '';
      if (!g && !gruplar.length) {
        h = '<section class="pkart"><h1>Derslerim</h1><p class="note">' + (daKurumBekleyen(KS) ? '<b>' + hx(daKurumBekleyen(KS)) + '</b> için onay bekleniyor. Zümre başkanın onaylayınca şubeler burada görünür.' : 'Henüz onaylı bir kurumun yok. Kurumunu seç; zümre başkanın onaylayınca şubeler burada görünür.') + '</p>' +
          (KS.yok ? '' : '<button class="btn primary" type="button" data-kurum-sor="1">' + (daKurumBekleyen(KS) ? 'Kurumlarımı düzenle' : 'Kurumumu seç') + '</button>') + '</section>';
      } else if (!g) {
        // 1. adım: kurum seç
        h = '<section class="pkart"><h1>Derslerim</h1><p class="note">Önce kurumu seç, sonra dersini.</p><div class="dp-secim">' +
          gruplar.map(function (x) {
            var dersler = x.S.map(function (s) { return ders(s.ders_id).ad; }).filter(function (v, i, l) { return v && l.indexOf(v) === i; });
            var alt = x.S.length ? x.S.length + ' şube' + (dersler.length ? ' · ' + dersler.join(', ') : '') : 'Henüz şuben yok';
            if (x.bos.length) alt += ' · ' + x.bos.length + ' boş şube';
            return '<a class="dp-sk" href="dersplan.html?kurum=' + encodeURIComponent(x.id) + '"><b>' + hx(x.ad) + '</b><span>' + hx(alt) + '</span></a>';
          }).join('') + '</div></section>';
        if (acik.length) h += '<section class="pkart"><h2>Şubesi olmayan derslerin</h2><p class="note">Bu derslere Şube ayarları sayfasından şube alabilirsin.</p><div class="dp-secim">' + acik.map(function (d) {
          return '<a class="dp-sk" href="dersplan.html?ders=' + encodeURIComponent(d.kod) + '"><b>' + hx(d.ad) + '</b><span>' + hx(d.sinif || '') + ' · şubesi yok</span></a>';
        }).join('') + '</div></section>';
      } else {
        // 2. adım: kurumdaki ders/şube seç
        h = '<section class="pkart"><div class="dp-tbas"><h1>' + hx(g.ad) + '</h1><a class="btn" href="program.html">Ders programım</a>' +
          (ayar ? '<a class="btn" href="sinif.html?sekme=' + (g.S.length ? 'ayar' : 'al') + '">Şube ayarları</a>' : '') + (gruplar.length > 1 && !KS.cok ? '<a class="btn" href="dersplan.html">‹ Kurumlar</a>' : '') + '</div>' +
          (g.S.length ? '<p class="note">Haftalık planını ve akademik takvimini görmek istediğin dersi seç.</p><div class="dp-secim">' +
            g.S.map(function (s) {
              var d = ders(s.ders_id), b = daSubeIs.bekleyen(SI, s);
              return '<a class="dp-sk" href="dersplan.html?sube=' + encodeURIComponent(s.id) + '" style="--ac:' + hx(d.renk || 'var(--marka)') + '"><b>' + hx(d.ad || 'Ders') + '</b><span>' +
                hx(s.ad) + (PR[s.id] ? ' · ' + hx(PR[s.id].metin) : s.ders_gunu ? ' · ' + DA_GUN[s.ders_gunu] : '') + (d.sinif ? ' · ' + hx(d.sinif) : '') + '</span>' +
                (b ? '<span class="dp-bek">' + (b.tur === 'devir' ? 'Devir' : 'Silme') + ' onayı bekliyor</span>' : '') + '</a>';
            }).join('') + '</div>' : '<p class="note">Bu kurumda henüz şuben yok. ' + (ayar ? 'Şube ayarları sayfasından boş bir şubeyi alabilir ya da yeni şube açabilirsin.' : 'Kurum yetkilisi sana şube verince burada görünür.') + '</p>') + '</section>';
      }
      kok.innerHTML = gelenKutusu(SI) + h + ortak; yuk.hidden = true; kok.hidden = false;
      if (SI && (SI.gelen || []).length) sb.rpc('sube_devir_gordum').then(function (r) { if (!r.error) daZilIstek('devir', 0); }, function () {});
    });
  }

  /* Şubesi açılmamış onaylı ders: oturum listesi ve şube açma yönlendirmesi */
  function dersAc(kod) {
    return sec(sb.from('dersler').select('id, kod, ad, sinif').eq('kod', kod)).then(function (D) {
      var d = D[0];
      if (!d) { bilgi('Ders planı', 'Ders bulunamadı.'); return; }
      return sec(sb.from('oturumlar').select('no, kod, baslik').eq('ders_id', d.id).order('no')).then(function (O) {
        kok.innerHTML = '<section class="pkart dp-bas"><div><span class="dp-ust">' + hx(d.sinif || '') + '</span><h1>' + hx(d.ad) + '</h1>' +
          '<p class="note">Bu ders için henüz şuben yok. Şube ayarları sayfasından bu derse şube alınca ya da yeni şube açınca haftalık plan akademik takvime göre hesaplanır.</p></div>' +
          '<div class="dp-dug"><a class="btn primary" href="sinif.html?sekme=al">Şube al</a> <a class="btn" href="dersplan.html">‹ Derslerim</a> <a class="btn" href="' + daSayfa(d.kod) + '">Ders sayfası</a></div></section>' +
          '<section class="pkart"><h2>Oturumlar</h2><table class="dp-tab"><thead><tr><th>Oturum</th><th>Konu</th></tr></thead><tbody>' +
          O.map(function (o) {
            return '<tr><td class="dp-no">' + o.no + '</td><td>' + (daMateryalVar(o.kod) ? '<a href="' + daSayfa(o.kod) + '">' + hx(o.baslik) + '</a>' : hx(o.baslik)) + '</td></tr>';
          }).join('') + '</tbody></table></section>';
        yuk.hidden = true; kok.hidden = false;
      });
    });
  }

  function subeAc(id, konuIs) {
    var V = { konuIs: konuIs, hafta: konuIs && konuIs.hafta };
    return sec(sb.from('subeler').select('id, ad, ders_id, kurum_id, ders_gunu, baslangic, guncel_oturum_id, donem_id, ogretmen_id').eq('id', id)).then(function (S) {
      V.s = S[0];
      if (!V.s) { bilgi('Ders planı', 'Bu şube bulunamadı ya da görme iznin yok.', '<a class="btn" href="dersplan.html">Derslerim</a>'); return; }
      var s = V.s;
      return Promise.all([
        sec(sb.from('dersler').select('id, kod, ad, sinif, renk, renk_acik').eq('id', s.ders_id)),
        sec(sb.from('oturumlar').select('id, no, kod, baslik').eq('ders_id', s.ders_id).order('no')),
        sec(sb.from('kurumlar').select('id, ad').eq('id', s.kurum_id)).catch(function () { return []; }),
        sec(sb.from('donemler').select('id, ad, baslangic, bitis, aktif')).catch(function () { return []; }),
        daTakvim(sb, [s.id]),
        sec(sb.from('takvim_olaylari').select('id, baslangic, bitis, tur, ad, ders_yok, ders_var, yerine_gun, kurum_id, sube_id, aciklama')
          .or('kurum_id.is.null,kurum_id.eq.' + s.kurum_id).order('baslangic'))
          .catch(function () { return sec(sb.from('takvim_olaylari').select('id, baslangic, bitis, tur, ad, ders_yok, kurum_id, sube_id, aciklama')
            .or('kurum_id.is.null,kurum_id.eq.' + s.kurum_id).order('baslangic')); })
          .catch(function () { return null; }),
        sec(sb.from('takvim_turleri').select('kod, ad')).catch(function () { return []; }),
        daProgramGetir(P),
        sec(sb.from('yoklamalar').select('tarih, oturum_id, islendi').eq('sube_id', s.id)).catch(function () { return []; }),
        // SQL 100 canlıda değilse boş: takvim eskisi gibi
        sec(sb.from('islenen_konular').select('tarih, oturum_id').eq('sube_id', s.id)).catch(function () { return []; })
      ]).then(function (a) {
        // Yoklaması olan günde yoklama geçerlidir
        var y = a[8]; a[8] = y.concat(a.pop().filter(function (k) { return !y.some(function (x) { return x.tarih === k.tarih; }); }).map(function (k) { return { tarih: k.tarih, oturum_id: k.oturum_id, islendi: true }; }));
        var t = (a[4] || {})[s.id];
        return t && t.mufredat ? sb.rpc('sube_mufredat_haftalari', { p_sube: s.id }).then(function (r) { a.push(r.error ? null : r.data); return a; }, function () { return a; }) : a;
      }).then(function (a) {
        V.pr = (a[7] || {})[s.id]; V.d = a[0][0] || {}; V.O = a[1]; V.k = a[2][0] || {};
        // Şubenin eğitim yılı, veritabanındaki sube_donem_id ile aynı sırayla: kendi yılı → başlangıcını kapsayan yıl → etkin yıl
        V.donem = a[3].find(function (x) { return x.id === s.donem_id; }) ||
          (s.baslangic && a[3].find(function (x) { return x.baslangic && x.bitis && x.baslangic <= s.baslangic && x.bitis >= s.baslangic; })) ||
          a[3].find(function (x) { return x.aktif; }) || a[3][0] || null;
        (a[6] || []).forEach(function (t) { TUR_AD[t.kod] = t.ad; });
        V.takvim = (a[4] || {})[s.id] || null;
        V.T = daIlerleyenPlan(V.takvim, V.O, a[8], s.guncel_oturum_id, a[9], bugunStr());
        V.olay = a[5] == null ? null : a[5].filter(function (o) {
          return (!o.sube_id || o.sube_id === s.id) && !(o.ders_var && o.yerine_gun && o.yerine_gun !== s.ders_gunu); // başka gün şubelerinin telafisi gösterilmez
        });
        ciz(V);
      });
    });
  }

  /* Şube takvimin önünde mi, gerisinde mi (6.11); konusu kendi yoklamasından gelen şubede */
  function ilerdeMetin(T) {
    if (T.ilerde == null) return '';
    return T.ilerde > 0 ? '<span class="dp-chip ok">' + T.ilerde + ' oturum ilerdesin</span> ' : T.ilerde < 0 ? '<span class="dp-chip uyar">' + (-T.ilerde) + ' oturum geridesin</span> ' : '<span class="dp-chip ok">Plana uygun</span> ';
  }
  function oturum(V, no) { return V.O.find(function (o) { return o.no === no; }); }
  /* Kurum müfredatı (SQL 26): hafta.baslik kurumun başlığıdır, hafta.ozel ana müfredatta olmayan ek haftadır. */
  function dersVar(h) { return !!(h && (h.no || h.ozel)); }
  function nolar(h) { return h.nolar || [h.no]; } // bir derste birden çok konu işlenmiş olabilir
  function etiket(h) { return h.ozel ? 'Ek hafta' : 'Oturum ' + nolar(h).join(', '); }
  function konuH(V, h, bag) {
    if (h.nolar) return h.nolar.map(function (n) { return konuHtml(oturum(V, n), bag); }).join('<br>');
    if (h.ozel) return hx(h.baslik || '');
    var o = oturum(V, h.no);
    if (!o) return hx(h.baslik || '');
    return h.baslik && h.baslik !== o.baslik ? konuHtml({ kod: o.kod, baslik: h.baslik }, bag) : konuHtml(o, bag);
  }
  function donemHaftasi(V, t) {
    if (!V.donem || !V.donem.baslangic || !t) return null;
    return Math.round((pzt(t) - pzt(V.donem.baslangic)) / 6048e5) + 1;
  }
  function konuHtml(o, bag) {
    if (!o) return '';
    var hazir = daMateryalVar(o.kod);
    return bag && hazir ? '<a href="' + konuAdres(o.kod) + '">' + hx(o.baslik) + '</a>' : hx(o.baslik);
  }
  /* Konu sayfası şubeyi bilsin: altındaki yoklama ve değerlendirme bu şubeyle açılır (6.83) */
  function konuAdres(kod) { var a = daSayfa(kod); return a + (a.indexOf('?') < 0 ? '?' : '&amp;') + 'sube=' + encodeURIComponent(subeId); }
  function oturumDugme(o) {
    if (!o) return '';
    var hazir = daMateryalVar(o.kod);
    return hazir ? '<a class="btn primary" href="' + daTahta(o.kod) + '">Tahta sunumu</a> <a class="btn" href="' + konuAdres(o.kod) + '">Oturum sayfası</a>'
      : '<span class="dp-yok">Bu oturumun materyali henüz hazır değil.</span>';
  }

  function ciz(V) {
    var s = V.s, d = V.d, T = V.T, bugun = bugunStr();
    var renk = 'style="--ac:' + hx(d.renk || '#0b4f8c') + ';--acs:' + hx(d.renk_acik || '#e8f0fa') + '"';
    var gun = s.ders_gunu || (s.baslangic ? gunNo(s.baslangic) : null);
    var ust = '<section class="pkart dp-bas" ' + renk + '><div><span class="dp-ust">' + hx([d.sinif, V.k.ad].filter(Boolean).join(' · ')) + '</span>' +
      '<h1>' + hx(d.ad || 'Ders') + ' <small>' + hx(s.ad) + '</small></h1>' +
      '<p class="note">' + (gun ? 'Ders günü: <b>' + (V.pr && V.pr.gun === gun ? hx(V.pr.metin) : DA_GUN[gun]) + '</b>' : 'Ders günü girilmedi') +
      (s.baslangic ? ' · Derse başlama: ' + tarihUzun(s.baslangic) : '') + (V.donem ? ' · Dönem ' + hx(V.donem.ad) : '') + '</p></div>' +
      '<div class="dp-dug"><a class="btn" href="dersplan.html?kurum=' + encodeURIComponent(s.kurum_id || '-') + '">‹ Derslerim</a> <a class="btn" href="sinif.html?sube=' + hx(s.id) + '&amp;sekme=bitti">Ders bitti / yoklama</a> ' +
      '<a class="btn" href="' + daSayfa(d.kod) + '">Ders sayfası</a> <button class="btn" type="button" onclick="window.print()">Yazdır</button></div></section>';

    if (!T || T.baslangic_yok) {
      kok.innerHTML = ust + '<section class="pkart"><h2>Haftalık plan</h2><p class="note">' +
        (T && T.baslangic_yok ? 'Derse başlama tarihi girilmediği için akademik takvime göre plan hesaplanamıyor.'
          : 'Akademik takvim şu an okunamadı (modül kapalı olabilir).') +
        '</p><a class="btn primary" href="sinif.html?sube=' + hx(s.id) + '&amp;sekme=ayar">Başlama tarihini ve ders gününü gir</a></section>' + konuIsYeri(V);
      yuk.hidden = true; kok.hidden = false; konuIsKur(V, []); return;
    }

    var H = T.haftalar || [];
    var bi = H.findIndex(function (h) { return pzt(h.tarih).getTime() === pzt(bugun).getTime(); });
    V.hf = haftaSec(H, bugun);
    if (!V.hafta) V.hafta = 'bu';
    var durum = ilerdeMetin(T) + daTakvimMetin(T, T.ilerde == null ? T.guncel_no : null);

    // Dönem takvimi tablosu (ay ayraçlı)
    var satir = [], sonAy = '';
    H.forEach(function (h, i) {
      var d0 = tarih(h.tarih), ay = AY[d0.getMonth()] + ' ' + d0.getFullYear();
      if (ay !== sonAy) { satir.push('<tr class="dp-ay"><td colspan="5">' + ay + '</td></tr>'); sonAy = ay; }
      var dd = DURUM[h.durum] || ['', ''];
      var konu = h.durum === 'tatil' ? '<span class="dp-neden">' + hx(h.neden) + '</span>' : dersVar(h) ? konuH(V, h, true) : '<span class="dp-neden">Oturum kalmadı</span>';
      if (h.telafi) konu = '<span class="dp-chip tel">Telafi</span> ' + konu + (h.neden ? ' <small class="dp-neden">' + hx(h.neden) + '</small>' : '');
      satir.push('<tr class="' + (i === bi ? 'dp-bu ' : '') + (h.durum === 'tatil' ? 'dp-t' : '') + (h.tarih < bugun && i !== bi ? ' dp-gecmis' : '') + '">' +
        '<td class="dp-no">' + (h.telafi ? '' : (donemHaftasi(V, h.tarih) || '')) + '</td>' +
        '<td>' + tarihOrta(h.tarih) + ' <small>' + DA_GUN[gunNo(h.tarih)] + '</small></td>' +
        '<td class="dp-no">' + (h.durum === 'tatil' ? '–' : h.ozel ? 'Ek' : h.no ? nolar(h).join(', ') : '') + '</td>' +
        '<td>' + konu + '</td>' +
        '<td><span class="dp-chip ' + dd[1] + '">' + (i === bi && h.durum !== 'tatil' && h.durum !== 'islendi' ? 'Bu hafta' : dd[0]) + '</span></td></tr>');
    });
    var telSay = H.filter(function (h) { return h.telafi; }).length;
    var dh = donemHaftasi(V, bugun), donemde = dh > 0 && (!V.donem.bitis || bugun <= V.donem.bitis);
    var ozet = (H.length - telSay) + ' hafta · ' + H.filter(function (h) { return h.durum !== 'tatil' && !h.telafi; }).length + ' ders haftası' +
      (telSay ? ' · ' + telSay + ' telafi dersi' : '') + (T.tahmini_bitis ? ' · son oturum ' + tarihOrta(T.tahmini_bitis) : '');
    var tablo = '<section class="pkart" id="dp-takvim"><div class="dp-tbas"><h2>Dersin akademik takvimi</h2>' + (donemde ? '<span class="note">Dönemin ' + dh + '. haftası</span>' : '') + '</div>' +
      '<div class="dph" role="group" aria-label="Hafta seç">' + ['once', 'bu', 'sonra'].map(function (k) { return haftaDugme(V, k); }).join('') + '</div>' +
      '<div class="dph-ayr" id="dp-hafta" aria-live="polite">' + haftaAyrinti(V) + '</div>' + (durum ? '<p class="dp-durum">' + durum + '</p>' : '') +
      '<button type="button" class="dph-liste" data-dpl aria-expanded="' + !!V.listeAcik + '" aria-controls="dp-liste"><span><b>Bütün haftalar</b><small>' + ozet + '</small></span><i class="dph-ok" aria-hidden="true">▾</i></button>' +
      '<div id="dp-liste"' + (V.listeAcik ? '' : ' hidden') + '><div class="dp-kay"><table class="dp-tab"><thead><tr><th>Dönem haftası</th><th>Ders tarihi</th><th>Oturum</th><th>Konu</th><th>Durum</th></tr></thead><tbody>' +
      satir.join('') + '</tbody></table></div>' +
      (T.mufredat ? '<p class="note">Bu plan kurumun kendi müfredatına göre: kapalı haftalar atlanır, ek haftalar araya girer. <a href="mufredat.html?kurum=' + encodeURIComponent(s.kurum_id || '') + '&amp;ders=' + encodeURIComponent(s.ders_id || '') + '">Müfredatı aç</a></p>' : '') +
      (T.ilerleyen ? '<p class="note">Yoklaması alınan derste o gün işlenen konu yazar. Bu haftadan sonrası şubenin şu anki konusundan sırayla devam eder. Yoklaması olmayan geçmiş haftada sıradan beklenen konu durur.</p>' : '') +
      '<p class="note">Tatil ya da ders yapılamayan haftada oturum numarası ilerlemez; o haftanın oturumu bir sonraki ders haftasına kayar. Koordinatörün eklediği telafi günü ek ders olarak araya girer. Şubeye özel iptal (hastalık, yağış) Şube ayarları › Takvim planı’ndan eklenir.</p></div></section>';

    var olaylar = (V.olay || []).filter(function (o) {
      return !V.donem || !V.donem.baslangic || (o.bitis >= V.donem.baslangic && (!V.donem.bitis || o.baslangic <= V.donem.bitis));
    });
    var oHtml = V.olay == null ? '' : '<section class="pkart"><h2>Takvimdeki tatil ve etkinlikler</h2>' + (olaylar.length ? '<ul class="dp-olay">' + olaylar.map(function (o) {
      var kapsam = o.sube_id ? 'Bu şube' : o.kurum_id ? 'Kurum' : 'Genel';
      return '<li class="' + (o.bitis < bugun ? 'dp-gecmis' : '') + '"><b>' + tarihOrta(o.baslangic) + (o.bitis !== o.baslangic ? ' – ' + tarihOrta(o.bitis) : '') + '</b>' +
        '<span>' + hx(o.ad) + '</span><small>' + hx(TUR_AD[o.tur] || o.tur) + ' · ' + kapsam + (o.ders_var ? ' · telafi dersi' + (o.yerine_gun ? ' (' + DA_GUN[o.yerine_gun] + ' şubeleri)' : '') : o.ders_yok ? ' · ders yok' : ' · ders var') + '</small></li>';
    }).join('') + '</ul>' : '<p class="note">Bu dönem için takvimde olay yok.</p>') + '</section>';

    kok.innerHTML = ust + tablo + oHtml + konuIsYeri(V);
    yuk.hidden = true; kok.hidden = false;
    konuIsKur(V, H, V.hf[V.hafta].ders || V.hf[V.hafta].yakin);
    document.getElementById('dp-takvim').onclick = function (e) {
      var w = e.target.closest('[data-dph]'), l = e.target.closest('[data-dpl]');
      if (w) {
        V.hafta = w.getAttribute('data-dph');
        kok.querySelectorAll('[data-dph]').forEach(function (x) { x.setAttribute('aria-pressed', x === w); });
        document.getElementById('dp-hafta').innerHTML = haftaAyrinti(V);
        konuyaGec(V);
      } else if (l) {
        V.listeAcik = !V.listeAcik; l.setAttribute('aria-expanded', V.listeAcik); document.getElementById('dp-liste').hidden = !V.listeAcik;
        // Açılınca bu hafta (yoksa sıradaki) tablonun içinde görünür; sayfa yerinde kalır
        var k = kok.querySelector('.dp-kay'), b = k.querySelector('tr.dp-bu') || k.querySelector('tbody tr:not(.dp-gecmis):not(.dp-ay)');
        if (V.listeAcik && b) k.scrollTop = Math.max(0, b.offsetTop - 120);
      }
    };
  }
  /* Takvimin üç haftası (6.11): {once, bu, sonra}, her biri {l: haftanın günleri, ders: öne çıkan ders, yakin: o hafta ders yoksa en yakın ders}.
     Haftada iki ders (telafi) olabilir: önceki haftada sonuncusu, gelecek haftada ilki, bu haftada bugünkü ya da sıradaki öne çıkar. */
  function haftaSec(H, bugun) {
    var b = pzt(bugun).getTime(), W = {};
    H.forEach(function (h) { var p = pzt(h.tarih).getTime(); (W[p] = W[p] || []).push(h); });
    var P1 = Object.keys(W).map(Number).sort(function (x, y) { return x - y; });
    var dersli = function (l) { return l.filter(function (h) { return h.durum !== 'tatil' && dersVar(h); }); }, hep = dersli(H);
    var once = P1.filter(function (p) { return p < b; }).pop(), sonra = P1.find(function (p) { return p > b; });
    var onceki = hep.filter(function (h) { return pzt(h.tarih).getTime() < b; }).pop(), sonraki = hep.find(function (h) { return pzt(h.tarih).getTime() > b; });
    var bl = W[b] || [], bd = dersli(bl), ol = W[once] || [], sl = W[sonra] || [];
    return {
      once: { l: ol, ders: dersli(ol).pop() || null, yakin: onceki || null },
      bu: { l: bl, ders: bd.find(function (h) { return h.tarih >= bugun; }) || bd[bd.length - 1] || null, yakin: sonraki || null, basla: H.length && bugun < H[0].tarih },
      sonra: { l: sl, ders: dersli(sl)[0] || null, yakin: sonraki || null }
    };
  }
  var HAFTA_AD = { once: 'Önceki hafta', bu: 'Bu hafta', sonra: 'Gelecek hafta' };
  function gunTarih(h) { return tarihOrta(h.tarih) + ' ' + DA_GUN[gunNo(h.tarih)]; }
  /* Derssiz haftanın nedeni */
  function bosHafta(k, w) {
    if (w.l.some(function (h) { return h.durum !== 'tatil'; })) return ['Konular bitti', 'Tekrar ya da proje haftası'];
    if (w.l.length) return ['Ders yok', w.l[0].neden || 'Tatil'];
    return k === 'once' ? ['Ders yok', 'Takvimde daha önce hafta yok'] : k === 'sonra' ? ['Ders yok', 'Takvimde başka hafta yok'] : w.basla ? ['Ders başlamadı', 'İlk ders ' + tarihOrta(w.yakin ? w.yakin.tarih : '')] : ['Ders yok', 'Dönem dışı'];
  }
  function dersChip(h) {
    var b = bugunStr();
    return h.durum === 'islendi' ? '<span class="dp-chip ok">İşlendi</span>' : h.tarih === b ? '<span class="dp-chip bu">Bugün</span>'
      : h.tarih < b ? '<span class="dp-chip uyar">Yoklama girilmedi</span>' : '<span class="dp-chip plan">Anlatılacak</span>';
  }
  function haftaDugme(V, k) {
    var w = V.hf[k], h = w.ders, bos = h ? null : bosHafta(k, w);
    return '<button type="button" class="dph-d" data-dph="' + k + '" aria-pressed="' + (V.hafta === k) + '"><span class="dph-ust"><b>' + HAFTA_AD[k] + '</b>' + (h ? dersChip(h) : '') + '</span>' +
      '<span class="dph-no">' + (h ? etiket(h) : hx(bos[0])) + '</span><span class="dph-konu">' + (h ? konuH(V, h, false) : hx(bos[1])) + '</span>' +
      (h ? '<small>' + gunTarih(h) + '</small>' : w.l.length ? '<small>' + gunTarih(w.l[0]) + '</small>' : '') + '</button>';
  }
  /* Seçili haftanın dersleri: tarih, konu bağlantısı ve işler. Ders yoksa en yakın ders gösterilir. */
  function haftaAyrinti(V) {
    var k = V.hafta, w = V.hf[k], l = w.l.filter(function (h) { return h.durum !== 'tatil' && dersVar(h); }), b = bugunStr(), bas = '';
    if (!l.length) {
      bas = '<p class="dph-bos">' + HAFTA_AD[k] + ': ' + hx(bosHafta(k, w).join(', ')) + '.</p>';
      if (w.yakin) { l = [w.yakin]; bas += '<p class="dph-yakin">' + (k === 'once' ? 'Ondan önceki ders' : 'Sıradaki ders') + '</p>'; }
    }
    return bas + l.map(function (h) {
      var o = h.no ? oturum(V, h.no) : null;
      return '<div class="dph-s"><div><p class="dp-oturum">' + etiket(h) + (h.telafi ? ' · Telafi' : '') + '</p><p class="dp-konu">' + konuH(V, h, true) + '</p><p class="dph-gun">' + DA_GUN[gunNo(h.tarih)] + ', ' + tarihUzun(h.tarih) + '</p></div>' +
        '<div class="dp-kd">' + (o ? oturumDugme(o) : '') + (h.tarih < b && h.durum !== 'islendi' ? ' <a class="btn" href="sinif.html?sube=' + hx(subeId) + '&amp;sekme=bitti">Yoklamayı gir</a>' : '') + '</div></div>';
    }).join('');
  }
  /* Seçili haftanın konusu en alttaki "Bu konunun işleri"ne de geçer */
  function konuyaGec(V) {
    var w = V.hf[V.hafta], h = w.ders || w.yakin, sel = document.querySelector('#konu-is [data-ki="konu"]');
    if (!h || !sel) return;
    var o = h.no ? oturum(V, h.no) : null, a = o ? o.id : 'ek:' + h.tarih;
    if (sel.value === a || !Array.prototype.some.call(sel.options, function (x) { return x.value === a; })) return;
    sel.value = a; sel.dispatchEvent(new Event('change', { bubbles: true }));
  }
  /* En altta: seçilen konu için Excel, yoklama, değerlendirme ve "işlendi" (js/konu-is.js, 6.83). Yalnız öğretmen rolünde, kendi şubesinde. */
  function konuIsYeri(V) { return daKurumRolu(P) && V.s.ogretmen_id === P.id && V.O.length ? '<section class="pkart kni" id="konu-is"></section>' : ''; }
  function konuIsKur(V, H, ilk) {
    var el = document.getElementById('konu-is'); if (!el) return;
    var l = [], gor = {}, bas = V.konuIs || {};
    function ekle(h, no, gunlu) {
      var o = no ? oturum(V, no) : null, a = o ? o.id : 'ek:' + h.tarih, ad = !h.nolar && h.baslik || (o || {}).baslik || '';
      if (h === ilk) ilk = a;
      var x = { anahtar: a, id: o && o.id, no: o && o.no, baslik: ad, bos: h.durum === 'kayitsiz', etiket: (o ? 'Oturum ' + o.no : 'Ek hafta') + ' · ' + ad + (gunlu ? ' (' + tarihOrta(h.tarih) + ')' : '') };
      // Kaydı olmayan geçmiş haftanın tahmini konusu sonra gerçek günüyle gelirse gerçek gün yazılır
      if (!gor[a]) l.push(gor[a] = x); else if (gor[a].bos && !x.bos) l[l.indexOf(gor[a])] = gor[a] = x;
    }
    H.forEach(function (h) { if (h.durum !== 'tatil' && dersVar(h)) nolar(h).slice().reverse().forEach(function (no) { ekle(h, no, true); }); });
    // Plan şubenin konusundan ilerlerken arada kalan konular da seçilebilsin (yoklaması geç girilecek ders)
    if (V.T && V.T.ilerleyen) {
      V.takvim.haftalar.forEach(function (h) { if (h.no) { var o = oturum(V, h.no); if (o && !gor[o.id]) ekle(h, h.no, false); } });
      if (!V.T.mufredat) l.sort(function (x, y) { return x.no - y.no; });
    }
    if (!l.length) l = V.O.map(function (o) { return { anahtar: o.id, id: o.id, no: o.no, baslik: o.baslik, etiket: 'Oturum ' + o.no + ' · ' + o.baslik }; });
    var konu = [bas.konu, ilk, V.s.guncel_oturum_id, l[0].anahtar].find(function (a) { return l.some(function (x) { return x.anahtar === a; }); });
    daKonuIs(el, { sb: sb, P: P, sube: V.s.id, subeler: [{ id: V.s.id, ad: V.s.ad }], konu: konu, konular: l, bas: bas.ileti,
      yenile: function (k, ileti) { return subeAc(V.s.id, { konu: k, ileti: ileti, hafta: V.hafta }); } });
    if (V.konuIs) el.scrollIntoView({ block: 'end' });
  }
}
if (typeof module !== 'undefined') module.exports = { daIlerleyenPlan: daIlerleyenPlan };
