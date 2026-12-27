/* Ders Atölyesi · Ders programı (program.html, docs/MIMARI.md 6.41, SQL 56)
   Öğretmen önce hangi gün hangi kurumda olduğunu işaretler, sonra o günün ders saatlerini yazar ve her saati şubesiyle
   eşleştirir. Eşleşince şubenin ders günü programdaki gün olur. Yönetim rolleri ekibin programını salt okunur görür. */
function initProgram() {
  var kok = document.getElementById('dpr'), yuk = document.getElementById('dpr-yuk'), hx = daHx;
  if (!daAcik()) { yuk.textContent = 'Öğretmen girişi henüz kurulmadı.'; return; }
  var sb, P, KS, V = null, EKIP = null, BOS = [], DERS = [], F = null, MSG = null, mesgul = false, G = { kim: '', kurum: '' };
  var KISA = ['', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'], BUGUN = new Date().getDay() || 7;
  function sec(q) { return q.then(function (r) { if (r.error) throw r.error; return r.data; }); }
  function dugme(is, ad, ek, sinif) { return '<button type="button" class="' + (sinif || 'btn') + '" data-is="' + is + '" ' + (ek || '') + '>' + ad + '</button>'; }
  function saat(t) { return String(t || '').replace(':', '.'); }
  function dk(t) { var a = t.split(':'); return +a[0] * 60 + +a[1]; }
  function sa(n) { return ('0' + Math.floor(n / 60)).slice(-2) + ':' + ('0' + n % 60).slice(-2); }

  daSupa().then(function (s) { sb = s; return daBen(); }).then(function (r) {
    if (!r.ben) { location.replace('giris.html?geri=' + encodeURIComponent('program.html')); return; }
    if (!r.profil) { yuk.textContent = 'Profilin bulunamadı.'; return; }
    P = daOnizProfil(r.profil) || daRolProfil(r.profil);
    if (P.durum !== 'aktif') { yuk.textContent = 'Hesabın henüz onaylanmadı. Zümre başkanın onaylayınca ders programını buradan girebilirsin.'; return; }
    var yonetim = P._rol !== 'ogretmen' && daHerhangi(P, ['zumre_gor', 'tum_gor', 'kurum_gor', 'yetki_yonet']);
    var ogretmen = (!P._rol || P._rol === 'ogretmen') && daHerhangi(P, ['sinif_yonet', 'ders_sec']);
    if (P._oniz) { yuk.textContent = 'Rol önizlemesinde ders programı gösterilmez.'; return; }
    if (!yonetim && !ogretmen) { yuk.textContent = 'Bu sayfa öğretmenler ve yöneticiler içindir.'; return; }
    return Promise.all([
      ogretmen ? sec(sb.rpc('programim')) : null,
      yonetim ? sec(sb.rpc('program_ekip')) : null,
      ogretmen ? sec(sb.rpc('kurumlarim')) : [],
      ogretmen ? bosGetir() : null,
      ogretmen ? sec(sb.from('ogretmen_ders').select('ders_id').eq('ogretmen_id', P.id).eq('durum', 'onaylandi')).then(function (l) {
        return l.length ? sec(sb.from('dersler').select('*').in('id', l.map(function (x) { return x.ders_id; }))) : [];
      }).catch(function () { return []; }) : []
    ]).then(function (a) {
      V = a[0]; EKIP = a[1]; KS = a[2] || []; DERS = (a[4] || []).filter(function (d) { return !d.arsiv && d.aktif !== false; });
      ciz(); yuk.hidden = true; kok.hidden = false;
    });
  }).catch(function (e) {
    yuk.textContent = /programim|program_ekip|schema cache/.test((e && e.message) || '') ? 'Ders programı henüz açılmadı.' : (e && e.message) || String(e);
  });

  function bosGetir() { return sb.rpc('ogretmen_sube_secenekleri').then(function (r) { BOS = r.error ? [] : r.data || []; }, function () { BOS = []; }); }
  function gunBul(id) { return V.gunler.find(function (g) { return g.id === id; }); }
  function gunlerin(n) { return V.gunler.filter(function (g) { return g.gun === n; }); }
  function programda(id) { return V.gunler.some(function (g) { return g.dersler.some(function (d) { return d.sube_id === id; }); }); }
  function eksikSube(g) { return V.subeler.filter(function (s) { return s.kurum_id === g.kurum_id && s.gun === g.gun && !programda(s.id); }); }

  /* ---------- Öğretmenin kendi programı */
  function ciz() {
    var h = '';
    if (MSG) h += '<p class="hmsg ' + (MSG.kotu ? 'hata' : 'ok') + '" role="status">' + hx(MSG.t) + '</p>';
    if (V) h += benim();
    if (EKIP) h += ekip();
    kok.innerHTML = h;
    if (V) daDersZiliDosya().then(function (z) { return z.ayar(document.getElementById('dpr-zil'), V.gunler); }).then(function () {
      if (location.hash === '#zil' && !ciz._kay) { ciz._kay = 1; var e = document.getElementById('zil'); if (e) e.scrollIntoView(); }
    }, function () {}).then(dersSonu); // zil ayarı (6.65)
  }

  /* ---------- Ders bitince öğrenci oturumları (76, MIMARI 6.70). 76 canlı değilse bölüm çıkmaz. */
  function dersSonu(yeni) {
    var yer = document.getElementById('dpr-son');
    if (!yer || !V || !V.gunler.some(function (g) { return g.dersler.some(function (d) { return d.sube_id; }); })) { if (yer) yer.innerHTML = ''; return; }
    return sec(typeof yeni === 'boolean' ? sb.rpc('ders_sonu_kaydet', { p_acik: yeni }) : sb.rpc('ders_sonu_ayarim')).then(function (r) {
      yer.innerHTML = '<section class="pkart dz-ayar" id="ders-sonu"><h2>4. Ders bitince öğrenci oturumları</h2><p class="note">Ders saati bitince yalnız o dersin şubesinde açık kalan öğrenci oturumları kapanır. Öğrenciye 5 dakika önce haber verilir. Dersten sonra giren öğrenci çıkarılmaz.</p>' +
        (typeof yeni === 'boolean' ? '<p class="hmsg ok" role="status">Kaydedildi.</p>' : '') +
        '<label class="dz-an"><input type="checkbox" role="switch"' + (r.acik ? ' checked' : '') + '> <span>' + (r.acik ? 'Ders bitince oturumlar kapanıyor' : 'Ders bitince oturumlar açık kalıyor') + '</span></label>' +
        (r.acik ? '<p class="dz-bugun">' + (r.bugun.length ? '<b>Bugün:</b> ' + r.bugun.map(function (x) { return hx(x.saat) + ' ' + hx(x.ad) + (x.gecti ? ' (geçti)' : ''); }).join(', ') : 'Bugün şubeli dersin yok.') + '</p>' +
          '<p class="note">Aynı şubenin peş peşe iki dersi varsa sonuncusu beklenir. Canlı ders sürüyorsa öğrenci dersten atılmaz, oturum canlı ders bitince kapanır.</p>' : '') + '</section>';
      var k = yer.querySelector('input'); if (typeof yeni === 'boolean') k.focus();
      k.onchange = function () { k.disabled = true; dersSonu(k.checked); };
    }).catch(function (e) {
      if (typeof yeni !== 'boolean') { yer.innerHTML = ''; return; }
      var k = yer.querySelector('input'), p = yer.querySelector('.hmsg') || document.createElement('p'); k.disabled = false; k.checked = !yeni;
      p.className = 'hmsg hata'; p.setAttribute('role', 'alert'); p.textContent = 'Kaydedilemedi: ' + ((e && e.message) || e); yer.querySelector('.note').after(p);
    });
  }
  function benim() {
    var uye = KS.filter(function (k) { return k.uye; }), n = 0, es = 0, kr = {};
    V.gunler.forEach(function (g) { kr[g.kurum_id] = 1; g.dersler.forEach(function (d) { n++; if (d.sube_id) es++; }); });
    var bas = '<section class="pkart"><div class="dp-tbas"><h1>Ders programım</h1>' + (V.gunler.length ? '<button class="btn" type="button" data-is="yazdir">Yazdır</button>' : '') + '</div><p class="note">' +
      (V.donem ? hx(V.donem.ad) + ' eğitim yılı' : 'Eğitim yılı yok') + (n ? ' · ' + n + ' ders · ' + Object.keys(kr).length + ' kurum' + (es < n ? ' · ' + (n - es) + ' ders şubesiz' : ' · hepsi şubesiyle eşleşti') : '') + '</p>';
    if (!V.donem) return bas + '<p class="pbos">Önce zümre başkanının akademik takvime eğitim yılını eklemesi gerekiyor.</p></section>';
    if (!uye.length && !V.gunler.length) {
      var bek = daKurumBekleyen({ hepsi: KS });
      return bas + '<p>' + (bek ? '<b>' + hx(bek) + '</b> için onay bekleniyor. Onaylanınca programını buradan girersin.' : 'Önce ders verdiğin kurumu seç. Zümre başkanın onaylayınca programını buradan girersin.') +
        '</p><button class="btn primary" type="button" data-kurum-sor="1">' + (bek ? 'Kurumlarımı düzenle' : 'Kurumumu seç') + '</button></section>';
    }
    // 1. adım: gün × kurum
    var satirlar = uye.map(function (k) { return { id: k.id, ad: k.ad, uye: true }; });
    V.gunler.forEach(function (g) { if (!satirlar.some(function (k) { return k.id === g.kurum_id; })) satirlar.push({ id: g.kurum_id, ad: g.kurum, uye: false }); });
    var oneri = [];
    V.subeler.forEach(function (s) {
      if (s.gun && satirlar.some(function (k) { return k.uye && k.id === s.kurum_id; }) && !V.gunler.some(function (g) { return g.kurum_id === s.kurum_id && g.gun === s.gun; }) &&
        !programda(s.id) && !oneri.some(function (o) { return o[0] === s.kurum_id && o[1] === s.gun; })) oneri.push([s.kurum_id, s.gun]);
    });
    bas += '<h2>1. Hangi gün hangi kurumdasın?</h2><div class="dpr-mat">' + satirlar.map(function (k) {
      return '<div class="dpr-ks" role="group" aria-label="' + hx(k.ad) + '"><b>' + hx(k.ad) + (k.uye ? '' : ' <small>(artık kayıtlı değilsin)</small>') + '</b><div>' + [1, 2, 3, 4, 5, 6, 7].map(function (n) {
        var g = V.gunler.find(function (x) { return x.gun === n && x.kurum_id === k.id; });
        return dugme('gun', KISA[n], 'data-k="' + k.id + '" data-g="' + n + '" aria-pressed="' + !!g + '" aria-label="' + DA_GUN[n] + '"' + (!g && !k.uye ? ' disabled' : ''), 'dpr-g' + (g ? ' on' : ''));
      }).join('') + '</div></div>';
    }).join('') + '</div>';
    oneri.sort(function (a, b) { return a[1] - b[1]; });
    if (oneri.length) bas += '<div class="dpr-oneri"><span>Şubelerine göre gittiğin günler: <b>' + oneri.map(function (o) {
      return DA_GUN[o[1]] + ' ' + hx((satirlar.find(function (k) { return k.id === o[0]; }) || {}).ad); }).join(', ') + '</b></span>' + dugme('oneri', 'Bu günleri ekle', '', 'btn primary') + '</div>';
    bas += '<p class="note">Aynı gün iki kuruma gidiyorsan ikisini de işaretle. Kurumun listede yoksa <button type="button" class="tk-link" data-kurum-sor="1">kurumlarını düzenle</button>.</p></section>';
    benim._oneri = oneri;
    if (!V.gunler.length) return bas;
    // 2. adım: günlerin dersleri
    return bas + '<section class="pkart"><h2>2. Ders saatlerin ve şubelerin</h2><p class="note">Her ders saatini yaz ve şubesini seç. Şube eşleşince ders günü ve haftalık planı bu programa göre hesaplanır.</p><div class="dpr-gunler">' +
      [1, 2, 3, 4, 5, 6, 7].filter(function (n) { return gunlerin(n).length; }).map(function (n) {
        return '<div class="dpr-gun' + (n === BUGUN ? ' bugun' : '') + '"><h3>' + DA_GUN[n] + (n === BUGUN ? ' <span class="dp-chip bu">Bugün</span>' : '') + '</h3>' + gunlerin(n).map(function (g) {
          return '<div class="dpr-kr"><h4>' + hx(g.kurum) + '</h4>' + (g.dersler.length ? '' : '<p class="pbos">Henüz ders yazılmadı.</p>') + g.dersler.map(function (d) {
            return F && F.id === d.id ? form(g) : ders(d, g.gun, true);
          }).join('') + eksikSube(g).map(function (s) {
            return F && F.gun === g.id && F.sube === s.id && !F.id ? '' : dugme('sube', '<b>' + hx(s.ad) + '</b> <small>saatini yaz</small>', 'data-gun="' + g.id + '" data-s="' + s.id + '"', 'dpr-eksik');
          }).join('') + (F && !F.id && F.gun === g.id ? form(g) : dugme('ekle', '+ Ders ekle', 'data-gun="' + g.id + '"', 'btn dpr-ekle')) + '</div>';
        }).join('') + '</div>';
      }).join('') + '</div></section>';
  }
  function ders(d, gun, benimMi) {
    var fark = d.sube_id && d.sube_gun && d.sube_gun !== gun;
    return '<div class="dpr-ders' + (d.sube_id ? '' : ' bos') + '" style="--ac:' + hx(d.renk || '#94a3b8') + '"><span class="dpr-sa">' + '<span>' + saat(d.bas) + '</span><span>' + saat(d.bit) + '</span></span><div><b>' + hx(d.ad) + '</b><small>' +
      (d.sube_id ? hx(d.ders || '') : 'Şubeyle eşleşmedi') + (fark ? '<br><span class="dpr-fark">Şubede ders günü ' + DA_GUN[d.sube_gun] + ' yazıyor</span>' : '') + '</small></div>' +
      (benimMi ? dugme('duzenle', d.sube_id ? 'Düzenle' : 'Eşleştir', 'data-id="' + d.id + '" aria-label="' + hx(d.ad) + (d.sube_id ? ' dersini düzenle' : ' dersini şubeyle eşleştir') + '"', 'btn') : '') + '</div>';
  }
  function form(g) {
    var ben = V.subeler.filter(function (s) { return s.kurum_id === g.kurum_id; }), bk = BOS.find(function (k) { return k.id === g.kurum_id; }), bos = bk ? bk.bos_subeler || [] : [];
    var kr = KS.filter(function (k) { return k.id === g.kurum_id; }), uyan = DERS.filter(function (d) { return !kr.length || daDersAcik({ ogt: true, id: '', liste: kr }, d); });
    function op(v, ad) { return '<option value="' + hx(v) + '"' + (F.sube === v ? ' selected' : '') + '>' + hx(ad) + '</option>'; }
    return '<form class="dpr-form" data-form><div class="dpr-iki"><label>Başlangıç<input type="time" name="bas" required value="' + hx(F.bas) + '"></label><label>Bitiş<input type="time" name="bit" required value="' + hx(F.bit) + '"></label></div>' +
      '<label>Şube<select name="sube">' + op('', 'Şubesiz (adını yaz)') + (ben.length ? '<optgroup label="Şubelerim">' + ben.map(function (s) {
        return op(s.id, s.ad + ' · ' + s.ders + (s.gun && s.gun !== g.gun ? ' (' + DA_GUN[s.gun] + ')' : '')); }).join('') + '</optgroup>' : '') +
      (bos.length && uyan.length ? '<optgroup label="Boş şubeler (sana atanır)">' + bos.map(function (s) { return op('bos:' + s.id, s.ad + ' · ' + (s.ogr_sayi || 0) + ' öğrenci' + (s.ders_gunu && s.ders_gunu !== g.gun ? ' (' + DA_GUN[s.ders_gunu] + ')' : '')); }).join('') + '</optgroup>' : '') + '</select></label>' +
      '<label data-ad' + (F.sube ? ' hidden' : '') + '>Dersin adı<input type="text" name="ad" maxlength="60" value="' + hx(F.ad) + '" placeholder="Örn. 4A ya da Zümre toplantısı"></label>' +
      '<label data-drs' + (/^bos:/.test(F.sube) ? '' : ' hidden') + '>Bu şubede vereceğin ders<select name="ders">' + uyan.map(function (d) { return '<option value="' + d.id + '"' + (F.ders === d.id ? ' selected' : '') + '>' + hx(d.ad + (d.sinif ? ' (' + d.sinif + ')' : '')) + '</option>'; }).join('') + '</select></label>' +
      '<p class="hmsg hata" role="alert"' + (F.hata ? '' : ' hidden') + '>' + hx(F.hata || '') + '</p><div class="dpr-dug"><button class="btn primary" type="submit">Kaydet</button>' + dugme('vazgec', 'Vazgeç') + (F.id ? dugme('sil', 'Sil', '', 'btn dpr-sil') : '') + '</div></form>';
  }
  /* Yeni ders için saat önerisi: o günün son dersinin bitişinden 10 dakika sonra, aynı uzunlukta */
  function yeniSaat(g) {
    var l = []; gunlerin(g.gun).forEach(function (x) { l = l.concat(x.dersler); });
    if (!l.length) return ['', ''];
    var s = l.sort(function (a, b) { return a.bas < b.bas ? -1 : 1; })[l.length - 1], b = dk(s.bit) + 10, u = dk(s.bit) - dk(s.bas);
    return b + u < 1440 ? [sa(b), sa(b + u)] : ['', ''];
  }

  /* ---------- Ekibin programı (salt okunur) */
  function ekip() {
    var K = EKIP.kisiler, kr = {};
    K.forEach(function (k) { k.gunler.forEach(function (g) { kr[g.kurum_id] = g.kurum; }); });
    var l = K.filter(function (k) { return (!G.kim || k.id === G.kim) && (!G.kurum || k.gunler.some(function (g) { return g.kurum_id === G.kurum; })); }), yok = l.filter(function (k) { return !k.gunler.length; });
    function sc(is, ad, bos, op, d) { return '<label>' + ad + '<select data-suz="' + is + '"><option value="">' + bos + '</option>' + op.map(function (o) { return '<option value="' + hx(o[0]) + '"' + (o[0] === d ? ' selected' : '') + '>' + hx(o[1]) + '</option>'; }).join('') + '</select></label>'; }
    var h = '<section class="pkart"><div class="dp-tbas"><h1>Öğretmenlerin ders programı</h1><button class="btn" type="button" data-is="yazdir">Yazdır</button></div><p class="note">' + (EKIP.donem ? hx(EKIP.donem.ad) + ' eğitim yılı · ' : '') +
      K.length + ' öğretmen. Programı her öğretmen kendisi girer.</p><div class="dpr-suz">' + sc('kim', 'Öğretmen', 'Bütün öğretmenler', K.map(function (k) { return [k.id, k.ad]; }), G.kim) +
      sc('kurum', 'Kurum', 'Bütün kurumlar', Object.keys(kr).map(function (x) { return [x, kr[x]]; }).sort(function (a, b) { return a[1].localeCompare(b[1], 'tr'); }), G.kurum) + '</div>';
    if (yok.length) h += '<p class="dpr-yok"><b>Programını girmeyen ' + yok.length + ' öğretmen:</b> ' + yok.map(function (k) { return hx(k.ad); }).join(', ') + '</p>';
    h += '<div class="dpr-gunler">' + [1, 2, 3, 4, 5, 6, 7].map(function (n) {
      var ic = l.map(function (k) {
        return k.gunler.filter(function (g) { return g.gun === n && (!G.kurum || g.kurum_id === G.kurum); }).map(function (g) {
          return '<div class="dpr-kr"><h4>' + hx(k.ad) + ' <small>' + hx(g.kurum) + '</small></h4>' + (g.dersler.length ? g.dersler.map(function (d) { return ders(d, n, false); }).join('') : '<p class="pbos">Ders saati yazılmamış.</p>') + '</div>'; }).join('');
      }).join('');
      return ic ? '<div class="dpr-gun' + (n === BUGUN ? ' bugun' : '') + '"><h3>' + DA_GUN[n] + (n === BUGUN ? ' <span class="dp-chip bu">Bugün</span>' : '') + '</h3>' + ic + '</div>' : '';
    }).join('') + '</div>';
    if (l.length === yok.length) h += '<p class="pbos">Gösterilecek program yok.</p>';
    return h + '</section>';
  }

  /* ---------- İşlemler */
  function calis(is, iyi) {
    if (mesgul) return Promise.resolve();
    mesgul = true; kok.setAttribute('aria-busy', 'true');
    return is().then(function (r) { if (r) V = r; F = null; MSG = iyi ? { t: iyi } : null; }, function (e) {
      var t = (e && e.message) || String(e);
      if (F) F.hata = t; else MSG = { t: t, kotu: 1 };
    }).then(function () { mesgul = false; kok.removeAttribute('aria-busy'); ciz(); });
  }
  function odak(s) { var e = kok.querySelector(s); if (e) { e.focus(); e.scrollIntoView({ block: 'nearest' }); } }
  function formOku(f) { F.bas = f.bas.value; F.bit = f.bit.value; F.sube = f.sube.value; F.ad = f.ad.value; F.ders = f.ders.value; }
  kok.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-is]'); if (!b || mesgul) return;
    var is = b.dataset.is, g, d;
    if (is === 'yazdir') { window.print(); return; }
    if (is === 'gun') {
      g = V.gunler.find(function (x) { return x.kurum_id === b.dataset.k && x.gun === +b.dataset.g; });
      if (g && g.dersler.length && !confirm(DA_GUN[g.gun] + ' ' + g.kurum + ' programındaki ' + g.dersler.length + ' ders saati silinsin mi? Şubelerin ve öğrencilerin durur.')) return;
      calis(function () { return sec(g ? sb.rpc('program_gun_sil', { p_id: g.id }) : sb.rpc('program_gun_kaydet', { p_kurum: b.dataset.k, p_gun: +b.dataset.g })); })
        .then(function () { odak('[data-is="gun"][data-k="' + b.dataset.k + '"][data-g="' + b.dataset.g + '"]'); });
    } else if (is === 'oneri') {
      var l = benim._oneri;
      calis(function () { return l.reduce(function (p, o) { return p.then(function () { return sec(sb.rpc('program_gun_kaydet', { p_kurum: o[0], p_gun: o[1] })); }); }, Promise.resolve()); }, 'Günler eklendi. Şimdi şubelerinin saatlerini yaz.');
    } else if (is === 'ekle' || is === 'sube') {
      g = gunBul(b.dataset.gun); var s = yeniSaat(g);
      F = { gun: g.id, bas: s[0], bit: s[1], sube: b.dataset.s || '', ad: '' }; MSG = null; ciz(); odak('[data-form] [name=bas]');
    } else if (is === 'duzenle') {
      V.gunler.forEach(function (x) { x.dersler.forEach(function (y) { if (y.id === b.dataset.id) { g = x; d = y; } }); });
      F = { id: d.id, gun: g.id, bas: d.bas, bit: d.bit, sube: d.sube_id || '', ad: d.ad }; MSG = null; ciz(); odak('[data-form] [name=' + (d.sube_id ? 'bas' : 'sube') + ']');
    } else if (is === 'vazgec') { F = null; ciz(); }
    else if (is === 'sil') {
      if (!confirm('Bu ders saati programdan silinsin mi? Şube ve öğrenciler durur.')) return;
      var id = F.id; calis(function () { return sec(sb.rpc('program_ders_sil', { p_id: id })); }, 'Ders saati silindi.');
    }
  });
  kok.addEventListener('change', function (e) {
    var t = e.target;
    if (t.dataset.suz) { G[t.dataset.suz] = t.value; ciz(); odak('[data-suz="' + t.dataset.suz + '"]'); return; }
    var f = t.closest('[data-form]');
    if (f && t.name === 'sube') { f.querySelector('[data-ad]').hidden = !!t.value; f.querySelector('[data-drs]').hidden = !/^bos:/.test(t.value); }
  });
  kok.addEventListener('submit', function (e) {
    e.preventDefault(); if (mesgul || !F) return;
    formOku(e.target); F.hata = '';
    var g = gunBul(F.gun), al = /^bos:/.test(F.sube) ? F.sube.slice(4) : '', sid = al || F.sube, bk = BOS.find(function (k) { return k.id === g.kurum_id; });
    var s = al ? bk.bos_subeler.find(function (x) { return x.id === al; }) : V.subeler.find(function (x) { return x.id === sid; }), sg = s && (al ? s.ders_gunu : s.gun), degis = false;
    if (F.bit <= F.bas) { F.hata = 'Bitiş saati başlangıçtan sonra olmalı.'; ciz(); return; }
    if (!sid && !F.ad.trim()) { F.hata = 'Şube seç ya da dersin adını yaz.'; ciz(); return; }
    if (s && sg && sg !== g.gun) {
      if (!confirm(s.ad + ' şubesinin ders günü şu an ' + DA_GUN[sg] + '. ' + DA_GUN[g.gun] + ' olarak değişsin mi? Haftalık planı da yeni güne göre hesaplanır.')) return;
      degis = true;
    }
    if (al && !confirm(s.ad + ' şubesi sana atanacak; öğrenci listesi de seninle gelir. Devam edilsin mi?')) return;
    calis(function () {
      return (al ? sec(sb.rpc('ogretmen_sube_al', { p_sube: al, p_ders: F.ders })).then(function () {
        F.sube = al; return Promise.all([sec(sb.rpc('programim')), bosGetir()]).then(function (a) { V = a[0]; }); // saat kaydı düşerse şube yine benim listemde görünür
      }) : Promise.resolve()).then(function () {
        return sec(sb.rpc('program_ders_kaydet', { p_id: F.id || null, p_gun_id: g.id, p_bas: F.bas, p_bit: F.bit, p_ad: F.ad, p_sube: sid || null, p_gun_degis: degis }));
      });
    }, 'Kaydedildi.').then(function () { if (F) odak('[data-form] [role=alert]'); });
  });
}
