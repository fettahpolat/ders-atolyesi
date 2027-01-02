/* Ders Atölyesi · Öğrenci Profili, Gömülü Scratch Atölyesi (scratch3/: Scratch'in kendi düzenleyicisi) ve Portfolyo
   KVKK uyumlu giriş: Kurum > Sınıf Kodu > Ad + Soyad Baş Harfi > 4 Haneli PIN.
   Tüm veritabanı erişimi güvenli SECURITY DEFINER RPC'ler üzerinden yapılır. */

(function () {
  var TOKEN_KEY = 'da_ogr_token';
  var OZET_KEY = 'da_ogr_ozet';
  var MAX_BOYUT = 4 * 1024 * 1024; // 4 MB
  var SEVIYE_AD = { 1: 'Henüz değil', 2: 'Kısmen', 3: 'Biliyor' };
  var YOK_AD = { var: 'Var', yok: 'Yok', gec: 'Geç', izinli: 'İzinli' };

  function trTarih(s) {
    if (!s) return '';
    var p = String(s).slice(0, 10).split('-');
    return p.length === 3 ? p[2] + '.' + p[1] + '.' + p[0] : s;
  }
  function boyutYaz(b) {
    if (!b) return '';
    return b < 1024 ? b + ' B' : b < 1048576 ? Math.round(b / 1024) + ' KB' : (b / 1048576).toFixed(1) + ' MB';
  }
  function b64denBlob(b64, mime) {
    var bin = atob(b64), len = bin.length, arr = new Uint8Array(len);
    for (var i = 0; i < len; i++) arr[i] = bin.charCodeAt(i);
    return new Blob([arr], { type: mime || 'application/octet-stream' });
  }
  function bufB64(buf) {
    var bytes = new Uint8Array(buf), chunks = [], step = 8192;
    for (var i = 0; i < bytes.length; i += step) {
      chunks.push(String.fromCharCode.apply(null, bytes.subarray(i, i + step)));
    }
    return btoa(chunks.join(''));
  }

  /* Saf JS .sb3 (ZIP) inceleyici: harici kütüphane olmadan project.json okur */
  function daSb3Incele(arrayBuffer) {
    var u8 = new Uint8Array(arrayBuffer), dv = new DataView(arrayBuffer), n = u8.length;
    var eocd = -1;
    for (var i = Math.max(0, n - 65558); i <= n - 22; i++) {
      if (dv.getUint32(i, true) === 0x06054b50) eocd = i;
    }
    if (eocd < 0) return Promise.resolve(null);
    var cdCount = dv.getUint16(eocd + 10, true);
    var cdOff = dv.getUint32(eocd + 16, true);
    var pos = cdOff, hedef = null, td = new TextDecoder('utf-8');
    for (var k = 0; k < cdCount && pos + 46 <= n; k++) {
      if (dv.getUint32(pos, true) !== 0x02014b50) break;
      var comp = dv.getUint16(pos + 10, true);
      var csize = dv.getUint32(pos + 20, true);
      var nlen = dv.getUint16(pos + 28, true);
      var elen = dv.getUint16(pos + 30, true);
      var clen = dv.getUint16(pos + 32, true);
      var loff = dv.getUint32(pos + 42, true);
      var name = td.decode(u8.subarray(pos + 46, pos + 46 + nlen));
      if (name === 'project.json') { hedef = { comp: comp, csize: csize, loff: loff }; break; }
      pos += 46 + nlen + elen + clen;
    }
    if (!hedef || hedef.loff + 30 > n) return Promise.resolve(null);
    var ln = dv.getUint16(hedef.loff + 26, true), le = dv.getUint16(hedef.loff + 28, true);
    var start = hedef.loff + 30 + ln + le;
    var slice = u8.subarray(start, start + hedef.csize);
    var jsonP;
    if (hedef.comp === 0) {
      jsonP = Promise.resolve(td.decode(slice));
    } else if (hedef.comp === 8 && typeof DecompressionStream !== 'undefined') {
      var ds = new DecompressionStream('deflate-raw');
      var w = ds.writable.getWriter();
      w.write(slice); w.close();
      jsonP = new Response(ds.readable).text();
    } else {
      return Promise.resolve(null);
    }
    return jsonP.then(function (txt) {
      var j = JSON.parse(txt), targets = j.targets || [];
      var kukla = 0, dekor = 0, blok = 0, deg = 0, kiyafet = 0, adlar = [], degAd = [];
      targets.forEach(function (t) {
        if (t.isStage) {
          dekor = (t.costumes || []).length;
        } else {
          kukla++;
          adlar.push(t.name || 'Kukla');
          kiyafet += (t.costumes || []).length;
        }
        if (t.blocks) blok += Object.keys(t.blocks).length;
        if (t.variables) {
          Object.keys(t.variables).forEach(function (vid) {
            deg++;
            var vn = t.variables[vid] && t.variables[vid][0];
            if (vn && degAd.indexOf(vn) < 0) degAd.push(vn);
          });
        }
      });
      return {
        kukla: kukla,
        dekor: dekor,
        blok: blok,
        degisken: deg,
        kiyafet: kiyafet,
        adlar: adlar.slice(0, 12),
        degisken_adlari: degAd.slice(0, 12)
      };
    }).catch(function () { return null; });
  }
  window.daSb3Incele = daSb3Incele;

  /* scratch.mit.edu/projects/123 bağlantısından editör adresini çıkarır; başka adreslerde boş döner. */
  function scratchEditorLink(link) {
    var m = /^https:\/\/scratch\.mit\.edu\/projects\/(\d{1,12})(\/|$|\?|#)/.exec(String(link || '').trim());
    return m ? 'https://scratch.mit.edu/projects/' + m[1] + '/editor' : '';
  }
  window.daScratchEditorLink = scratchEditorLink;
  window.daB64Indir = function (b64, dosyaAdi) {
    var blob = b64denBlob(b64, 'application/x.scratch.sb3');
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = dosyaAdi || 'proje.sb3';
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 3000);
  };

  function initOgrenci() {
    var kok = document.getElementById('og'), yuk = document.getElementById('og-yuk');
    if (!kok || !yuk) return;
    if (!daAcik()) { yuk.textContent = 'Öğrenci portfolyo sistemi henüz yapılandırılmadı.'; return; }

    var qs = new URLSearchParams(location.search);
    var sb;
    var S = {
      motor: 'scratch3',   // 2026-12-22: Blok Atölyesi kaldırıldı; yalnız eski .blok projesine devam ederken 'blok' olur
      token: '',
      profil: null,
      kurumlar: [],
      secKurum: '',
      sinifKodu: '',
      dogrulanmis: null,
      secOgrId: '',
      sekme: qs.get('sekme') || 'dersler',
      oturumKod: qs.get('oturum') || '',
      scKonu: qs.get('oturum') || '',   // Scratch konudan mı açıldı (6.85.1): boşsa konudan bağımsız. oturumKod gibi bu haftanın konusuna dönmez
      scDolu: '',
      projeTur: 'sb3',
      secDosya: null,
      secB64: '',
      secOzet: null,
      twYuklu: false,
      twTam: false,
      gosterSc: false,
      gosterTk: false,
      hata: '',
      mesaj: '',
      modal: null
    };
    /* Süre dolunca site.js daOgrSureDoldu buraya ?sure=1 ile getirir */
    if (/[?&]kapandi=1/.test(location.search)) S.hata = 'Oturumun kapandı. Öğretmenin kapatmış olabilir. Devam etmek için yeniden giriş yap.';
    if (/[?&]bitti=1/.test(location.search)) S.hata = 'Ders bitti, oturumun kapandı. Devam etmek istersen yeniden giriş yap.';
    if (/[?&]sure=1/.test(location.search)) S.hata = 'Oturum süren doldu. Devam etmek için yeniden giriş yap.';

    function kopyalaYazi(metin, etiket, cb) {
      if (!metin) return;
      function ok() {
        S.mesaj = (etiket || 'Bilgi') + ' kopyalandı ✓ (Yapıştırmak için Ctrl+V kullanabilirsin)';
        S.hata = '';
        if (cb) cb(); else ciz();
      }
      function yedek() {
        var t = document.createElement('textarea'); t.value = metin; t.setAttribute('readonly', '');
        t.style.position = 'fixed'; t.style.opacity = '0'; document.body.appendChild(t); t.select();
        try { document.execCommand('copy'); ok(); } catch (x) { if (cb) cb(); }
        document.body.removeChild(t);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(metin).then(ok, yedek);
      else yedek();
    }

    /* Öğretmenin öğrenci görünümü (18, MIMARI 6.13): portfolyo.html?gorunum=<öğrenci>. Öğretmen kendi
       oturumuyla salt okunur ogt_ogrenci_* RPC'lerini çağırır; öğrencinin token'ı ve PIN'i kullanılmaz,
       localStorage'a dokunulmaz, hiçbir yazma çağrısı gönderilmez. */
    S.gorunum = (typeof daGorunum === 'function' && daGorunum()) ? daGorunum().id : '';
    var GOR_YAZMA = /^ogr_(giris|cikis|proje_kaydet|proje_sil|mesaj_gonder|hesap_kaydet|sube_dogrula|kurumlar|odev_teslim|istek_gonder|klavye_kaydet|arkadas_mesaj_gonder|arkadas_mesajlar|ortak_iste|ortak_vazgec|silme_iste|silme_vazgec|pin_degistir|foto_kaydet|arkadas_ses_gonder|arkadas_ses|arkadas_sikayet|arama_baslat|arama_bak|arama_cevapla|arama_bitir|tanima_kaydet)$/;
    function rpc(ad, args) {
      if (!S.gorunum) return /^ogr_(proje_indir|mesaj_dosya|arkadas_ses)$/.test(ad) ? daGizliRpc(sb, ad, args) : sb.rpc(ad, args);
      if (GOR_YAZMA.test(ad)) return Promise.resolve({ data: null, error: new Error('Öğrenci görünümü salt okunurdur; burada hiçbir şey kaydedilmez.') });
      var g = S.gorunum;
      if (ad === 'ogr_profil') return sb.rpc('ogt_ogrenci_profil', { p_ogrenci_id: g });
      if (ad === 'ogr_mesajlar') return sb.rpc('ogt_ogrenci_mesajlar', { p_ogrenci_id: g });
      if (ad === 'ogr_mesaj_okunmamis') return sb.rpc('ogt_ogrenci_mesajlar', { p_ogrenci_id: g }).then(function (r) { return { data: r.data ? r.data.okunmamis || 0 : 0, error: r.error }; });
      if (ad === 'ogr_mesaj_dosya') return daGizliRpc(sb, 'ogt_mesaj_dosya', { p_mesaj_id: args.p_mesaj_id });
      if (ad === 'ogr_proje_indir') return daGizliRpc(sb, 'ogt_ogrenci_proje_indir', { p_ogrenci_id: g, p_proje_id: args.p_proje_id });
      if (ad === 'ogr_ortaklarim') return sb.rpc('ogt_ogrenci_ortaklar', { p_ogrenci_id: g });
      if (ad === 'ogr_profilim') return sb.rpc('ogt_ogrenci_profilim', { p_ogrenci_id: g });
      if (ad === 'ogr_konularim') return sb.rpc('ogt_ogrenci_konularim', { p_ogrenci_id: g });
      if (ad === 'ogr_sertifikalarim') return sb.rpc('ogt_ogrenci_sertifikalar', { p_ogrenci_id: g });
      if (ad === 'ogr_anlamalarim') return sb.rpc('ogt_ogrenci_anlama', { p_ogrenci: g });
      if (ad === 'ogr_yarismalarim') return sb.rpc('ogt_ogrenci_yarismalar', { p_ogrenci_id: g });
      if (ad === 'ogr_tanima') return sb.rpc('ogt_ogrenci_tanima', { p_ogrenci_id: g });
      if (ad === 'ogr_etkinlik_portfolyo') return sb.rpc('ogt_ogrenci_etkinlik_portfolyo', { p_ogrenci: g });
      if (ad === 'ogr_etkinlik_al') return sb.rpc('ogt_etkinlik_al', { p_ogrenci: g, p_kod: args.p_kod, p_kagit: args.p_kagit });
      if (ad === 'ogr_sinavlarim') return sb.rpc('ogt_ogrenci_sinav', { p_ogrenci: g });
      return Promise.resolve({ data: null, error: new Error('Bu işlem öğrenci görünümünde yok.') });
    }

    if (!S.gorunum) { try { S.token = localStorage.getItem(TOKEN_KEY) || ''; } catch (e) {} }

    function oturumuTemizle() {
      S.token = ''; S.profil = null; S.prof = null; S.pinGor = false; S.ort = null; S.yukOrtak = '';
      if (S.gorunum) return;
      S.devam = null; if (SK) sc3Birak(); // aynı bilgisayarda sıradaki öğrenci öncekinin projesini görmesin
      try { localStorage.removeItem(TOKEN_KEY); localStorage.removeItem(OZET_KEY); localStorage.removeItem('da_ogr_bas'); localStorage.removeItem('da_ogr_bitis'); localStorage.removeItem('da_ogr_uyari'); } catch (e) {}
      if (typeof paintStudentBar === 'function') paintStudentBar();
    }
    function haftaKonu(P) { var k = daOgrHafta(P); return (k && k.konular[k.konular.length - 1]) || null; }
    function oturumuKaydet(token, profil) {
      S.token = token; S.profil = profil;
      daOrtakBirlestir(profil, S.ort);
      if (S.konuG) S.konuG.yuklendi = false;
      if (S.ark) { S.ark.yuklendi = false; S.ark.sec = ''; S.ark.konusma = []; S.ark.okunmamis = 0; }
      if (S.gorunum) {
        daGorunumYaz({ id: S.gorunum, ad: profil.ogrenci.gorunen_ad, sube: profil.sube.ad, ders: profil.ders.kod, dersAd: profil.ders.ad,
          kurum: (profil.sube && profil.sube.kurum_ad) || '', renk: profil.ders.renk, hafta: daOgrHafta(profil) });
        if (typeof daGorunumSerit === 'function') daGorunumSerit();
        if (typeof daYanCiz === 'function') daYanCiz();
        if (typeof paintStudentBar === 'function') paintStudentBar();
        document.title = profil.ogrenci.gorunen_ad + ' · Öğrenci görünümü';
        return;
      }
      try {
        localStorage.setItem(TOKEN_KEY, token);
        localStorage.setItem(OZET_KEY, JSON.stringify({
          ad: profil.ogrenci.gorunen_ad,
          sube: profil.sube.ad,
          ders: profil.ders.kod, dersAd: profil.ders.ad,
          kurum: (profil.sube && profil.sube.kurum_ad) || '', renk: profil.ders.renk, hafta: daOgrHafta(profil)
        }));
      } catch (e) {}
      if (typeof paintStudentBar === 'function') paintStudentBar();
    }

    /* ---------- PROFİLİM (SQL 46, MIMARI 6.32): ad soyad ve sınıf kodu salt okunur; öğrenci yalnız fotoğrafını ve PIN'ini değiştirir */
    S.prof = null; S.pinGor = false;
    function profilimGetir() {
      var kim = S.token;
      return Promise.resolve(rpc('ogr_profilim', { p_token: S.token })).then(function (r) {
        if (S.token !== kim) return;
        if (r.error) { if (S.sekme === 'profil' && !S.prof) { S.prof = { hata: hataMetni(r.error) }; ciz(); S.prof = null; } return; }
        S.prof = r.data; avatarTazele();
        if (S.sekme === 'profil') ciz();
      }, function () {});
    }
    /* Fotoğraf varsa o, yoksa baş harfler. Sonradan gelen fotoğraf sayfa yeniden çizilmeden yerine konur. */
    function avatarHtml(sinif) {
      var f = S.prof && S.prof.foto;
      return /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(f || '')
        ? '<img class="' + sinif + '" data-avatar="' + sinif + '" src="' + f + '" alt="Profil fotoğrafı">'
        : '<span class="' + sinif + '" data-avatar="' + sinif + '" aria-hidden="true">' + hx(basHarfler(S.profil.ogrenci.gorunen_ad)) + '</span>';
    }
    function avatarTazele() {
      if (S.profil) Array.prototype.forEach.call(document.querySelectorAll('[data-avatar]'), function (e) { e.outerHTML = avatarHtml(e.dataset.avatar); });
    }
    function sekmeProfil() {
      var p = S.prof, g = !!S.gorunum;
      if (!p || p.hata) return '<section class="pkart"><h2>Profilim</h2><p class="note">' + (p ? hx(p.hata) : 'Yükleniyor…') + '</p></section>';
      return '<div class="pf-duzen">' +
        '<section class="pkart pf-sol"><h2>Fotoğraf</h2><div class="pf-av">' + avatarHtml('pf-foto buyuk') + '</div>' +
          (g ? (p.foto ? '<button class="btn" type="button" data-a="foto-ogt-kaldir">Fotoğrafı kaldır</button>' : '<p class="note">Fotoğraf yüklememiş.</p>')
            : '<input type="file" id="og-foto" accept="image/jpeg,image/png,image/webp" hidden>' +
              '<div class="ad-duzen" style="justify-content:center"><button class="btn primary" type="button" data-a="foto-sec">' + (p.foto ? 'Fotoğrafı değiştir' : 'Fotoğraf yükle') + '</button>' +
              (p.foto ? '<button class="btn" type="button" data-a="foto-sil">Kaldır</button>' : '') + '</div>' +
              '<p class="note">Fotoğrafını yalnız sen ve öğretmenin görür.</p>') +
          '<p class="pf-msg" id="og-msg-foto" role="status" hidden></p></section>' +
        '<div class="pf-sag"><section class="pkart"><h2>Bilgilerim</h2><dl class="og-bilgi">' +
          '<div><dt>Ad soyad</dt><dd>' + hx(p.ad) + '</dd></div>' +
          '<div><dt>Sınıf kodu</dt><dd><code>' + hx(p.sinif_kodu || '—') + '</code></dd></div>' +
          '<div><dt>PIN</dt><dd><code>' + (S.pinGor ? hx(p.pin) : '••••') + '</code> <button class="btn" type="button" data-a="pin-gor" aria-pressed="' + !!S.pinGor + '">' + (S.pinGor ? 'Gizle' : 'Göster') + '</button></dd></div>' +
          '</dl>' + (g ? '' : '<p class="note">Adında ya da sınıf kodunda yanlışlık varsa öğretmenine söyle.</p>') + '</section>' +
        (g ? '' : '<section class="pkart"><h2>PIN değiştir</h2><form id="og-pin-degis"><div class="ogr-grid pf-form">' +
          '<label>Yeni PIN (4 rakam)<input id="pd-1" type="password" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" autocomplete="off" required></label>' +
          '<label>Yeni PIN (tekrar)<input id="pd-2" type="password" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" autocomplete="off" required></label></div>' +
          '<p class="note">Kolay tahmin edilen bir PIN seçme (1111 ya da 1234 gibi) ve kimseye söyleme. Unutursan öğretmenin bakabilir.</p>' +
          '<button class="btn primary" type="submit">PIN\'imi değiştir</button></form><p class="pf-msg" id="og-msg-pin" role="status" hidden></p></section>') +
        '<section class="pkart" id="tnm-kart" hidden></section></div></div>';
    }
    /* Bilişim kartım (93, MIMARI 6.86): girişte sorulan sorulara verdiği cevaplar; ciz() sonrası doldurulur. Modül kapalıysa çıkmaz */
    S.tan = { kim: '', veri: null };
    function tanimaKarti() {
      var el = document.getElementById('tnm-kart'), kim = S.gorunum || S.token;
      if (!el || typeof daTanimaDosya !== 'function' || !(S.moduller || []).some(function (m) { return m.kod === 'ogrenci_tanima' && m.aktif !== false; })) return;
      if (S.tan.kim === kim) { if (S.tan.veri) daTanima.kart(el, S.tan.veri, { sb: sb, jeton: S.token, salt: !!S.gorunum, degisti: function (b) { S.tan.veri = b; tanimaKarti(); } }); return; }
      S.tan = { kim: kim, veri: null };
      Promise.all([rpc('ogr_tanima', { p_token: S.token }), daTanimaDosya()]).then(function (a) {
        if (S.tan.kim !== kim || a[0].error || !a[0].data) return;
        S.tan.veri = a[0].data; tanimaKarti();
      }).catch(function () { S.tan.kim = ''; });
    }
    document.addEventListener('datanima', function (e) { if (!S.gorunum && S.token) { S.tan = { kim: S.token, veri: e.detail }; tanimaKarti(); } });
    function pfMesaj(id, metin, iyi) { var e = document.getElementById(id); if (e) { e.textContent = metin; e.className = 'pf-msg ' + (iyi ? 'ok' : 'hata'); e.hidden = !metin; } }
    /* Kaydeden işlev güncel profili döner */
    function profilimYaz(ad, arg, yer, tamam) {
      return Promise.resolve(rpc(ad, Object.assign({ p_token: S.token }, arg))).then(function (r) {
        if (r.error) throw new Error(hataMetni(r.error));
        S.prof = r.data; ciz(); pfMesaj(yer, tamam, true);
      });
    }

    function profilGetir() {
      return Promise.all([sabirli(function () { return rpc('ogr_profil', { p_token: S.token }); }, function (m) { yuk.textContent = m; }, 180000), ortakGetir()]).then(function (a) {
        var r = a[0];
        if (r.error) throw r.error;
        oturumuKaydet(S.token, r.data);
        if (!S.oturumKod) S.oturumKod = (haftaKonu(r.data) || {}).kod || '';
        ciz();
        okunmamisGetir(); arkOkunmamis(); if (!S.prof) profilimGetir();
      });
    }

    /* ---------- ARKADAŞLA YAPILAN PROJE (SQL 37, js/ortak.js, MIMARI 6.26) */
    S.ort = null; S.ortD = { acik: '', sec: '', mesgul: false, hata: null }; S.ortNo = 0; S.yukOrtak = '';
    /* Hiç hata fırlatmaz: 37 canlı değilse ya da ağ yoksa ortaklık bölümü görünmez, sayfanın kalanı çalışır. */
    function ortakGetir() {
      var no = ++S.ortNo; // bu arada istek gönderildiyse eski yanıt üstüne yazılmasın
      return Promise.resolve(rpc('ogr_ortaklarim', { p_token: S.token })).then(function (r) { if (!r.error && no === S.ortNo) S.ort = r.data || null; }, function () {});
    }
    function ortakKutu(p) { return daOrtakKutusu(p, S.ort, Object.assign({ salt: !!S.gorunum }, S.ortD)); }
    /* Yanıt gelmiş olabilir: yeniden sorar, değiştiyse yalnız gereken yeri çizer (açık oynatıcı ve atölye bozulmaz). */
    function ortakTazele() {
      var eski = JSON.stringify(S.ort), kim = S.token;
      return ortakGetir().then(function () {
        if (!S.profil || S.token !== kim || S.ortD.mesgul || JSON.stringify(S.ort) === eski) return;
        /* Arkadaşı izin alıp ortak projeyi sildiyse listeden de çıksın */
        var var_ = ((S.ort || {}).projelerim || []).map(function (x) { return x.id; });
        if (S.ort && (S.profil.projeler || []).some(function (x) { return !x.sahip && var_.indexOf(x.id) < 0; })) { S.projeSayfa = null; return profilGetir(); }
        ortakCiz();
      });
    }
    function ortakCiz() {
      daOrtakBirlestir(S.profil, S.ort);
      if (S.sekme === 'scratch' && S.projeSayfa) {
        var p = (S.profil.projeler || []).find(function (x) { return x.id === S.projeSayfa; }), k = document.getElementById('ortak-yer');
        if (p && k) { k.innerHTML = ortakKutu(p); return; }
      }
      if (S.sekme === 'projeler' || S.sekme === 'scratch') ciz();
    }
    function ortakIslem(ad, id, arg) {
      if (S.ortD.mesgul) return;
      S.ortNo++; S.ortD.mesgul = true; S.ortD.hata = null; ortakCiz();
      rpc(ad, Object.assign({ p_token: S.token, p_proje: id }, arg || {})).then(function (r) {
        if (r.error) throw r.error;
        S.ort = r.data; S.ortD.acik = ''; S.ortD.sec = '';
      }).catch(function (er) { S.ortD.hata = { id: id, metin: hataMetni(er) }; }).then(function () { S.ortD.mesgul = false; if (S.profil) ortakCiz(); });
    }
    daYokla(function () {
      if (!S.profil || S.gorunum || !S.ort || S.ortD.acik) return;
      if ((S.sekme === 'projeler' || S.sekme === 'scratch') && (S.ort.projelerim.some(function (x) { return x.durum === 'bekliyor'; }) || S.ort.ortak.some(function (x) { return x.ortak_durum === 'bekliyor'; }) || S.ort.projelerim.concat(S.ort.ortak).some(function (x) { return x.silme && x.silme.durum !== 'reddedildi'; }))) ortakTazele();
    }, 20000, 90000);

    /* Kalabalıkta sabır (6.92): sunucu yetişemezse istek kendiliğinden, araları açılarak 12 kez, yaklaşık 4 dakika boyunca denenir; öğrenci düğmeye yeniden basmaz.
       Kalabalık değil de bağlantı yoksa (istek hemen kopuyorsa) boşuna bekletilmez, 4 denemeden sonra söylenir. */
    var KALABALIK = 'Site şu an kalabalık, sıradasın. Bekle…';
    function yogunMu(r) { return !!(r && r.error) && (r.status === 0 || r.status === 429 || r.status >= 500 || /^(57014|DA503|53|08|PGRST00)/.test(r.error.code || '')); }
    function sabirli(is, haber, sure) {
      var n = 0, kop = 0;
      function dene() {
        var t = Date.now();
        return Promise.race([Promise.resolve(is()), new Promise(function (ok) { setTimeout(function () { ok({ data: null, error: { message: '' }, status: 0 }); }, sure || 21000); })]).then(function (r) {
          if (!yogunMu(r)) return r;
          if (r.status === 0 && Date.now() - t < 3000) kop++;
          if (++n > 12 || kop > 4) return { data: null, status: r.status, error: { code: 'DA503', message: navigator.onLine === false || kop > 4 ? 'İnternet bağlantısı yok. Bağlantını kontrol edip yeniden dene.' : 'Site şu an çok kalabalık. Bir dakika sonra yeniden dene.' } };
          if (haber) haber(KALABALIK);
          return new Promise(function (ok) { setTimeout(ok, Math.min(8000, 1500 * n) + Math.random() * Math.min(12000, 2500 * n)); }).then(dene);
        });
      }
      return dene();
    }
    /* Kurum listesi bu bilgisayarda 10 dakika saklanır. Okunamazsa eldeki eski liste kullanılır; o da yoksa hata yazılır.
       Okunamayan liste "kurum yok" sayılmaz: sayılırsa kurum kutusu çıkmaz ve sunucu doğru sınıf kodunu da reddeder. */
    function kurumlarıGetir() {
      var o = null; try { o = JSON.parse(localStorage.getItem('da_kurumlar') || 'null'); } catch (e) {}
      var eski = o && Array.isArray(o.l) && o.l.length ? o.l : null; S.kurumHata = '';
      if (eski && Date.now() - o.t < 600000 && Date.now() >= o.t) { S.kurumlar = eski; return Promise.resolve(); }
      return (eski ? Promise.resolve(rpc('ogr_kurumlar')) : sabirli(function () { return rpc('ogr_kurumlar'); }, function (m) { yuk.textContent = m; })).then(function (r) {
        if (r.error) { S.kurumlar = eski || []; if (!eski && r.error.code !== 'PGRST202') S.kurumHata = hataMetni(r.error); return; }
        S.kurumlar = r.data || [];
        try { localStorage.setItem('da_kurumlar', JSON.stringify({ t: Date.now(), l: S.kurumlar })); } catch (e) {}
      }, function (e) { S.kurumlar = eski || []; if (!eski) S.kurumHata = hataMetni(e); });
    }
    /* Kayıtlı oturumla açılış. Sunucu meşgulse oturum SİLİNMEZ: silinirse bütün sınıf yeniden giriş yapar, kuyruk daha da uzar. */
    function oturumAc() {
      return profilGetir().catch(function (e) {
        if (e && e.code === 'DA503') { S.kurumHata = hataMetni(e); S.kurumlar = []; ciz(); return; }
        oturumuTemizle();
        return kurumlarıGetir().then(ciz);
      });
    }

    daSupa().then(function (s) {
      sb = s;
      return daModuller(sb).then(function (m) { S.moduller = m; });
    }).then(function () {
      if (S.gorunum) {
        return sb.auth.getSession().then(function (r) {
          if (!(r.data && r.data.session)) {
            daGorunumBitir(); S.gorunum = '';
            S.hata = 'Öğrenci görünümünü yalnız öğrencinin öğretmeni, kendi hesabıyla açabilir.';
            try { S.token = localStorage.getItem(TOKEN_KEY) || ''; } catch (e) {}
            return S.token ? oturumAc() : kurumlarıGetir().then(ciz);
          }
          return profilGetir().catch(function (e) {
            kok.innerHTML = '<section class="pkart"><h2>Öğrenci görünümü açılamadı</h2><p class="hmsg hata">' + hx(hataMetni(e)) + '</p>' +
              '<p class="note">Yalnız kendi şubendeki öğrencilerin görünümünü açabilirsin.</p>' +
              '<button class="btn" type="button" onclick="daGorunumKapat()">Kapat</button></section>';
            yuk.hidden = true; kok.hidden = false;
          });
        });
      }
      if (S.token) return oturumAc();
      return kurumlarıGetir().then(ciz);
    }).catch(function (e) {
      yuk.textContent = hataMetni(e);
    });

    /* Giriş: kurum da sunucuya gider; sunucu sınıfın kurumu tutmazsa reddeder.
       Veritabanı henüz eski sürümdeyse (p_kurum_id yok) eski çağrıya düşer. */
    function ogrGiris(id, pin, kurum) {
      return rpc('ogr_giris', { p_ogrenci_id: id, p_pin: pin, p_kurum_id: kurum }).then(function (r) {
        if (r.error && (r.error.code === 'PGRST202' || /Could not find the function/i.test(r.error.message || ''))) {
          return rpc('ogr_giris', { p_ogrenci_id: id, p_pin: pin });
        }
        return r;
      });
    }

    /* ---------- İŞLENEN VE KAÇIRILAN KONULAR (SQL 24: ogr_konularim) */
    S.konuG = { yuklendi: false, yok: false, veri: null, hata: '' };
    function konuGetir() {
      if (!S.token && !S.gorunum) return Promise.resolve();
      return rpc('ogr_konularim', { p_token: S.token }).then(function (r) {
        if (r.error) {
          if (r.error.code === 'PGRST202' || /Could not find the function/i.test(r.error.message || '')) { S.konuG.yok = true; S.konuG.yuklendi = true; ciz(); return; }
          throw r.error;
        }
        S.konuG.veri = r.data || {}; S.konuG.yuklendi = true; ciz();
      }).catch(function (er) { S.konuG.hata = hataMetni(er); S.konuG.yuklendi = true; ciz(); });
    }
    /* ---------- SERTİFİKALARIM (101, MIMARI 6.89): derse geldiği konular ve bittiyse ders; tema ve söz öğretmenin seçtiği.
       Öğretmen açmadıysa ya da 101 canlı değilse sekme çıkmaz. */
    S.srt = { kim: '', yuklendi: false, l: [], acik: -1 };
    function sertifikaGetir() {
      var kim = S.gorunum || S.token;
      Promise.resolve(rpc('ogr_sertifikalarim', { p_token: S.token })).then(function (r) { return r.error ? null : r.data; }, function () { return null; }).then(function (v) {
        if (kim !== (S.gorunum || S.token) || !S.profil) return;
        var ortak = v && { ad: daSertifika.adYaz(v.ad), ders: v.ders, ogretmen: daSertifika.adYaz(v.ogretmen), cu: v.cu, kurum: daSertifika.kurumYaz(v.kurum, v.cu), tasarim: v.tema, soz: daSertifika.soz(v.soz, v.soz_metin, v.sira) };
        S.srt.l = !v ? [] : (v.ders_tarihi ? [Object.assign({}, ortak, { konu: '', tarih: trTarih(v.ders_tarihi) })] : []).concat((v.dortler || []).map(function (k) { return Object.assign({}, ortak, { konular: k.konular, nolar: k.nolar, konu: '', tarih: trTarih(k.tarih) }); })).concat((v.konular || []).map(function (k) { return Object.assign({}, ortak, { konu: k.baslik, tarih: trTarih(k.tarih) }); }));
        S.srt.yuklendi = true; if (S.srt.acik >= S.srt.l.length) S.srt.acik = -1;
        if (S.srt.l.length || S.sekme === 'sertifika') ciz();
      });
    }
    function sekmeSertifika() {
      var L = S.srt.l, b = L[S.srt.acik];
      if (!S.srt.yuklendi) return '<section class="pkart"><h2>Belgelerim</h2><p class="pbos">Yükleniyor…</p></section>';
      return '<section class="pkart" id="srt"><h2>' + (b ? hx(b.konu || daSertifika.turAdi(b)) : 'Belgelerim') + '</h2>' +
        (b ? '<div class="srt-buyuk">' + daSertifika.svg(b) + '</div><div class="ad-duzen" style="margin:12px 0 0"><button class="btn primary" type="button" data-a="srt-yazdir">Yazdır ya da PDF yap</button><button class="btn" type="button" data-a="srt-ac" data-i="-1">Bütün belgelerim</button></div>'
          : '<p class="note">' + L.length + ' belgen var. Büyütmek için üstüne dokun.</p><div class="srt-liste">' + L.map(function (x, i) {
            return '<button type="button" data-a="srt-ac" data-i="' + i + '">' + daSertifika.svg(x).replace(/role="img" aria-label="[^"]*"/, 'aria-hidden="true"') + '<span><b>' + hx(x.konu || daSertifika.turAdi(x)) + '</b><small>' + (x.nolar ? x.nolar.join(', ') + '. oturum, ' : '') + x.tarih + '</small></span></button>';
          }).join('') + '</div>') + '</section>';
    }
    /* Sana uygun yarışmalar (61, MIMARI 6.52): sayı ve en yakın son gün; sayfası yarismalarim.html */
    S.yarG = { kim: '', html: '' };
    function yarismaGetir() {
      function yukle(ad) { return new Promise(function (ok, no) { var el = document.createElement('script'); el.src = 'js/' + ad + '.js?g=' + daKurumGun(); el.onload = ok; el.onerror = no; document.head.appendChild(el); }); }
      var B, kim = S.gorunum || S.token;
      rpc('ogr_yarismalarim', { p_token: S.token }).then(function (r) {
        B = r.error ? null : r.data; if (!B) return;
        return (window.YR_KATALOG ? Promise.resolve() : yukle('yarisma-katalog')).then(function () { return typeof ycUygunlar === 'function' ? null : yukle('yarismalarim'); }).then(function () {
          if (kim !== (S.gorunum || S.token)) return;
          var l = ycUygunlar(B, 0), a = l.find(function (y) { return y._d.k === 'acik' && y._d.son; }), cv = B.istekler.filter(function (i) { return i.durum === 'onay'; }).length, bilgisiz = !B.dogum_tarihi && !B.okul_sinifi, dv = (B.davetler || []).filter(function (d) { return d.durum === 'bekliyor' && !d.takimda; });
          if (!l.length && !bilgisiz && !B.istekler.length && !dv.length) return;
          if (dv.length) S.yarG.html = '<section class="pkart yc-tanit yc-davetler"><div><h2>Yarışma davetin var</h2><p>' + hx(dv.map(function (d) { return d.yarisma; }).join(', ')) + '. Öğretmenin yanıtını bekliyor.</p></div><a class="btn primary" href="yarismalarim.html">Daveti aç</a></section>';
          else S.yarG.html = '<section class="pkart yc-tanit"><div><h2>' + (bilgisiz ? 'Yarışmalara katılmak ister misin?' : l.length ? 'Sana uygun ' + l.length + ' yarışma var' : 'Yarışmaların') + '</h2><p>' +
            (cv ? 'Kabul edilen isteğin var, bak. ' : '') + (bilgisiz ? 'Sınıfını seç, girebileceklerini gör.' : a ? 'En yakını: ' + hx(yrKisaAd(a)) + ', son gün ' + new Date(a._d.son + 'T12:00:00').toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' }) + '.' : 'İncele, sevdiğine katılma isteği gönder.') + '</p></div><a class="btn primary" href="yarismalarim.html">Yarışmalara bak</a></section>';
          ciz();
        });
      }).catch(function () {});
    }
    function yarismaKarti() {
      var kim = S.gorunum || S.token; if (S.yarG.kim !== kim) { S.yarG = { kim: kim, html: '' }; setTimeout(yarismaGetir, 0); }
      return S.yarG.html;
    }
    function konuKarti() {
      if (S.konuG.yok) return '';
      if (!S.konuG.yuklendi) { setTimeout(konuGetir, 0); return '<section class="pkart"><h2>İşlediğimiz Konular</h2><p class="pbos">Yükleniyor…</p></section>'; }
      if (S.konuG.hata) return '<section class="pkart"><h2>İşlediğimiz Konular</h2><p class="hmsg hata">' + hx(S.konuG.hata) + '</p></section>';
      var d = S.konuG.veri || {}, L = d.konular || [];
      if (!L.length) return '<section class="pkart"><h2>İşlediğimiz Konular</h2><p class="pbos">Öğretmenin ilk dersin yoklamasını aldığında işlenen konular burada görünecek.</p></section>';
      var satir = L.slice().reverse().map(function (k) {
        var t = (k.tarihler || []).map(trTarih).join(', ');
        var dr = k.durum === 'katildi' ? '<span class="rozet ok">Katıldın ✓</span>'
          : k.durum === 'kacirdi' ? '<span class="rozet red">Kaçırdın</span>' + (k.seviye === 1 ? '<br><small>Bu konuyu henüz bilmiyorsun</small>' : '')
          : '<span class="rozet bek">Sen gelmeden işlendi</span>';
        var ac = k.durum === 'katildi' ? '' : '<a class="btn" href="' + daSayfa(k.kod) + '">Dersi aç, kendin çalış</a>';
        return '<tr' + (k.durum === 'katildi' ? '' : ' class="kacan"') + '><td>' + t + '</td><td><b>Oturum ' + k.no + ':</b> ' + hx(k.baslik) + '</td><td>' + dr + '</td><td class="act">' + ac + '</td></tr>';
      }).join('');
      var kac = (d.kacirdi || 0) + L.filter(function (k) { return k.durum === 'kayit_yok'; }).length;
      return '<section class="pkart"><h2>İşlediğimiz Konular</h2>' +
        '<p class="note">Sınıfında <b>' + (d.islenen || 0) + '</b> konu işlendi. <b>' + (d.katildi || 0) + '</b> tanesine katıldın' +
        (kac ? ', <b>' + kac + '</b> tanesini kaçırdın. Kaçırdığın dersleri açıp kendin çalışabilir, takıldığın yeri öğretmenine sorabilirsin.' : '. Hiç ders kaçırmadın, harikasın!') + '</p>' +
        '<div style="overflow-x:auto"><table class="ptab"><tr><th>Tarih</th><th>Konu</th><th>Durumum</th><th></th></tr>' + satir + '</table></div></section>';
    }

    /* ---------- SINIF ARKADAŞLARIYLA MESAJ (SQL 24: ogr_arkadaslar, ogr_arkadas_mesajlar, ogr_arkadas_mesaj_gonder) */
    S.ark = { yuklendi: false, yok: false, acik: true, liste: [], sec: '', konusma: [], taslak: '', gonderiyor: false, hata: '', okunmamis: 0 };
    function arkRozetHtml() { return ' <span class="msj-say ark-rozet"' + (S.ark.okunmamis ? '>' + S.ark.okunmamis : ' hidden>') + '</span>'; }
    function arkRozet() {
      Array.prototype.forEach.call(document.querySelectorAll('.ark-rozet'), function (t) { t.textContent = S.ark.okunmamis || ''; t.hidden = !S.ark.okunmamis; });
    }
    function arkSay() { S.ark.okunmamis = S.ark.liste.reduce(function (t, x) { return t + (x.okunmamis || 0); }, 0) + GRUP.okunmamis(); arkRozet(); }
    function arkListeGetir(sessiz) {
      if (!S.token || S.gorunum) return Promise.resolve();
      return Promise.all([rpc('ogr_arkadaslar', { p_token: S.token }), GRUP.getir()]).then(function (iki) {
        var r = iki[0];
        if (r.error) {
          if (r.error.code === 'PGRST202' || /Could not find the function/i.test(r.error.message || '')) { S.ark.yok = true; S.ark.yuklendi = true; if (!sessiz) ciz(); return; }
          throw r.error;
        }
        var d = r.data || {};
        S.ark.neden = d.neden || ''; S.ark.ses = !!d.ses; S.ark.arama = !!d.arama;
        var acikti = S.ark.acik; S.ark.acik = d.acik !== false; S.ark.liste = d.arkadaslar || []; S.ark.yuklendi = true;
        arkSay();
        /* Öğretmen sohbeti açtı/kapattıysa yazma alanı da yenilensin */
        if (!sessiz || (acikti !== S.ark.acik && S.sekme === 'arkadas')) ciz(); else { arkUstCiz(); var sl = document.getElementById('ark-sol'); if (sl) sl.innerHTML = arkSolHtml(); arkRozet(); }
      }).catch(function (er) { if (!sessiz) { S.ark.hata = hataMetni(er); S.ark.yuklendi = true; ciz(); } });
    }
    function arkKonusmaGetir(sessiz) {
      if (!S.token || !S.ark.sec) return Promise.resolve();
      return rpc('ogr_arkadas_mesajlar', { p_token: S.token, p_arkadas: S.ark.sec }).then(function (r) {
        if (r.error) throw r.error;
        S.ark.konusma = r.data || [];
        var el = document.getElementById('ark-liste');
        if (sessiz && el && Array.prototype.some.call(el.querySelectorAll('audio'), function (x) { return !x.paused; })) return arkListeGetir(true); // dinlenen ses kesilmesin
        if (sessiz && el) { var altta = el.scrollHeight - el.scrollTop - el.clientHeight < 60; el.innerHTML = arkKonusmaHtml(); if (altta) el.scrollTop = el.scrollHeight; }
        else { ciz(); el = document.getElementById('ark-liste'); if (el) el.scrollTop = el.scrollHeight; }
        return arkListeGetir(true);
      }).catch(function (er) { if (!sessiz) { S.ark.hata = hataMetni(er); ciz(); } });
    }
    function arkOkunmamis() {
      if (!S.token || S.gorunum || S.sekme === 'arkadas' || !daModulAcik(S.moduller, 'arkadas_mesaj')) return;
      if (Date.now() - (S.ark.son || 0) > 300000) { S.ark.son = Date.now(); arkListeGetir(true); return; } // sesli arama açık mı da buradan öğrenilir
      rpc('ogr_arkadas_okunmamis', { p_token: S.token }).then(function (r) { if (!r.error) { S.ark.okunmamis = r.data || 0; arkRozet(); } }, function () {});
    }
    function arkSolHtml() {
      if (!S.ark.liste.length) return GRUP.sol() + '<p class="pbos">Sınıfında başka öğrenci yok.</p>';
      var say = S.ark.liste.filter(function (x) { return x.cevrimici; }).length;
      var l = S.ark.liste.slice().sort(function (a, b) {
        if (!!b.okunmamis !== !!a.okunmamis) return b.okunmamis ? 1 : -1;
        if (!!b.cevrimici !== !!a.cevrimici) return b.cevrimici ? 1 : -1;
        return 0;
      });
      return GRUP.sol() + '<p class="cv-ozet"><span class="cv-nokta on"></span> ' + (say ? say + ' arkadaşın şu an sitede' : 'Şu an sitede başka arkadaşın yok') + '</p>' + l.map(function (x) {
        return '<button type="button" class="msj-kisi' + (x.id === S.ark.sec ? ' on' : '') + '" data-a="ark-sec" data-id="' + x.id + '">' +
          '<b><span class="cv-nokta' + (x.cevrimici ? ' on' : '') + '" title="' + (x.cevrimici ? 'Şu an sitede' : 'Sitede değil') + '"></span>' + hx(x.ad) + '</b>' +
          (x.okunmamis ? ' <span class="msj-say">' + x.okunmamis + '</span>' : '') +
          '<small>' + (x.son_metin ? (x.son_benden ? 'Sen: ' : '') + hx(x.son_metin) : 'Henüz yazışmadınız') + '</small></button>';
      }).join('');
    }
    function arkKonusmaHtml() {
      var L = S.ark.konusma;
      if (!L.length) return '<p class="pbos" style="text-align:center;margin:30px 0">Henüz mesaj yok. İlk mesajı sen yaz!</p>';
      return L.map(function (m) {
        return '<div class="msj-b ' + (m.benden ? 'ben' : 'o') + '">' + (m.ses_sn
            ? '<button type="button" class="msj-dosya" data-a="ark-ses" data-id="' + m.id + '">▶ Sesli mesaj (' + daSureYaz(m.ses_sn) + ')</button>'
            : '<div class="msj-t">' + hx(m.metin).replace(/\n/g, '<br>') + '</div>') +
          '<small class="msj-z">' + msjZaman(m.zaman) + (m.benden && m.okundu ? ' · görüldü ✓' : '') +
            (m.benden ? '' : m.sikayet ? ' · öğretmenine bildirildi' : ' · <button type="button" class="msj-bildir" data-a="ark-bildir" data-id="' + m.id + '">Öğretmenime bildir</button>') + '</small></div>';
      }).join('');
    }
    function arkUstHtml() {
      var k = S.ark.liste.find(function (x) { return x.id === S.ark.sec; });
      if (!k) return '';
      return '<small class="cv-durum' + (k.cevrimici ? ' on' : '') + '"><span class="cv-nokta' + (k.cevrimici ? ' on' : '') + '"></span>' + (k.cevrimici ? 'Şu an sitede' : 'Sitede değil') + '</small><span style="flex:1"></span>' +
        (S.ark.arama ? '<button class="btn" type="button" data-a="ark-ara"' + (k.cevrimici ? '' : ' disabled title="Arkadaşın sitede olunca arayabilirsin"') + '>' + daSg('telefon') + 'Sesli ara</button>' : '');
    }
    function arkUstCiz() {
      var e = document.getElementById('ark-ust'); if (e) e.innerHTML = arkUstHtml();
      e = document.getElementById('ark-kayit'); if (e) e.hidden = !S.ark.ses;
    }
    /* Sohbet grupları (63, js/grup.js): aynı sekmede; grup açıkken sağ tarafı o çizer */
    var GRUP = daGrup({ rpc: rpc, token: function () { return S.token; }, arkadaslar: function () { return S.ark.liste; }, acik: function () { return S.ark.acik; },
      hata: function (t) { S.ark.hata = t; }, ciz: ciz, zaman: msjZaman, sayildi: function () { if (S.ark.yuklendi) arkSay(); } });
    var ARAMA = daArama({ rpc: rpc, token: function () { return S.gorunum || !S.profil ? '' : S.token; }, acik: function () { return S.ark.arama; } });
    function sekmeArkadas() {
      if (!S.ark.yuklendi) { setTimeout(function () { arkListeGetir(false); }, 0); return '<section class="pkart"><p class="pbos">Sınıf arkadaşların yükleniyor…</p></section>'; }
      if (S.ark.yok) return '<section class="pkart"><h2>' + daSg('ekip') + 'Sınıf Arkadaşlarım</h2><p class="pbos">Arkadaşlarla mesajlaşma çok yakında açılacak.</p></section>';
      var kisi = S.ark.liste.find(function (x) { return x.id === S.ark.sec; });
      return '<section class="pkart msj-kutu">' +
        '<div class="pbas"><h2 style="margin:0">' + daSg('ekip') + 'Sınıf Arkadaşlarım</h2><span style="flex:1"></span><button class="btn" type="button" data-a="ark-yenile">↻ Yenile</button></div>' +
        '<p class="note" style="margin:4px 0 10px">Yalnız kendi sınıfındaki arkadaşlarına yazabilirsin. <b>Bu mesajları zümre başkanı denetleyebilir.</b> Kaba sözler, bağlantılar ve telefon numaraları gönderilmez; kaba söz yazmayı sürdürenin sohbeti kapanır. Seni üzen bir mesajı öğretmenine bildir.</p>' +
        (S.ark.hata ? '<p class="hmsg hata">' + hx(S.ark.hata) + '</p>' : '') +
        '<div class="msj-ogt' + (kisi || GRUP.acik() ? ' sohbet-acik' : '') + '"><div class="msj-sol" id="ark-sol">' + arkSolHtml() + '</div>' +
        '<div class="msj-sag">' + (GRUP.acik() ? GRUP.sag() : kisi
          ? '<div class="pbas"><button class="btn msj-geri" type="button" data-a="ark-geri">← Liste</button><b>' + hx(kisi.ad) + '</b>' +
            '<span class="ark-ust" id="ark-ust">' + arkUstHtml() + '</span></div>' +
            '<div class="msj-liste" id="ark-liste">' + arkKonusmaHtml() + '</div>' +
            (S.ark.acik
              ? '<form id="ark-form" class="msj-form"><textarea id="ark-metin" maxlength="1000" rows="2" placeholder="Mesajını yaz…">' + hx(S.ark.taslak) + '</textarea>' +
                '<div class="msj-alt"><button class="btn" type="button" id="ark-kayit" data-a="ark-kayit"' + (S.ark.ses ? '' : ' hidden') + '>' + daSg('mikrofon') + 'Sesli mesaj</button><span style="flex:1"></span><button class="btn primary" type="submit"' + (S.ark.gonderiyor ? ' disabled' : '') + '>' + (S.ark.gonderiyor ? 'Gönderiliyor…' : 'Gönder ➤') + '</button></div></form>'
              : '<p class="hmsg hata">' + hx(S.ark.neden || 'Arkadaşlarla mesajlaşma şu an kapalı.') + '</p>')
          : '<p class="pbos" style="margin:30px 0;text-align:center">Soldan bir arkadaşını ya da grubunu seç.</p>') + '</div></div>' +
        '<p class="kvkk" style="margin-top:10px">Kibar ol. Kimseyle alay etme, adres, telefon ya da şifre gibi kişisel bilgileri yazma. Rahatsız olduğun bir mesaj gelirse öğretmenine söyle.</p>' +
      '</section>';
    }

    /* ---------- MESAJLAŞMA (öğrenci ↔ kendi öğretmeni) */
    var MSJ_MAX = 3 * 1024 * 1024;
    var MSJ_UZ = ['pdf','png','jpg','jpeg','gif','webp','sb3','sb2','stl','txt','docx','pptx','xlsx'];
    var MSJ_MIME = { pdf: 'application/pdf', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp',
      txt: 'text/plain', sb3: 'application/x.scratch.sb3', stl: 'model/stl',
      docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' };
    S.msj = { yuklendi: false, yok: false, acik: true, ogretmen: '', liste: [], okunmamis: 0, taslak: '', dosya: null, b64: '', gonderiyor: false, hata: '' };

    function msjZaman(z) {
      try { var d = new Date(z); return d.toLocaleString('tr-TR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; }
    }
    function msjBalon(m) {
      var ben = m.yon === 'ogr';
      return '<div class="msj-b ' + (ben ? 'ben' : 'o') + '">' +
        (m.metin ? '<div class="msj-t">' + hx(m.metin).replace(/\n/g, '<br>') + '</div>' : '') +
        (m.dosya_ad && daSesMi(m.dosya_ad) ? '<button type="button" class="msj-dosya" data-a="msj-indir" data-id="' + m.id + '">▶ ' + daSesMi(m.dosya_ad) + '</button>' : m.dosya_ad ? '<button type="button" class="msj-dosya" data-a="msj-indir" data-id="' + m.id + '">' + daSg('atac') + hx(m.dosya_ad) +
          (m.dosya_boyut ? ' <small>(' + boyutYaz(m.dosya_boyut) + ')</small>' : '') + '</button>' : '') +
        '<small class="msj-z">' + msjZaman(m.zaman) + (ben && m.okundu ? ' · görüldü ✓' : '') + '</small></div>';
    }
    function msjListeHtml() {
      var L = S.msj.liste;
      if (!L.length) return '<p class="pbos" style="text-align:center;margin:30px 0">Henüz mesaj yok. Öğretmenine ilk mesajını yaz!</p>';
      return L.map(msjBalon).join('');
    }
    function msjListeyiYenile() {
      var el = document.getElementById('msj-liste');
      if (!el) return;
      var altta = el.scrollHeight - el.scrollTop - el.clientHeight < 60;
      if (Array.prototype.some.call(el.querySelectorAll('audio'), function (x) { return !x.paused; })) return;
      el.innerHTML = msjListeHtml();
      if (altta) el.scrollTop = el.scrollHeight;
    }
    function msjRozet() {
      Array.prototype.forEach.call(document.querySelectorAll('.msj-rozet'), function (t) {
        t.textContent = S.msj.okunmamis ? S.msj.okunmamis : ''; t.hidden = !S.msj.okunmamis;
      });
    }
    function msjRozetHtml() {
      return ' <span class="msj-say msj-rozet"' + (S.msj.okunmamis ? '>' + S.msj.okunmamis : ' hidden>') + '</span>';
    }
    function mesajlariGetir(sessiz) {
      if (!S.token) return Promise.resolve();
      return rpc('ogr_mesajlar', { p_token: S.token }).then(function (r) {
        if (r.error) {
          if (r.error.code === 'PGRST202' || /Could not find the function/i.test(r.error.message || '')) { S.msj.yok = true; S.msj.yuklendi = true; if (!sessiz) ciz(); return; }
          throw r.error;
        }
        var d = r.data || {};
        S.msj.yuklendi = true; S.msj.acik = d.acik !== false; S.msj.ogretmen = d.ogretmen_ad || ''; S.msj.gizli = !!d.gizli;
        S.msj.liste = d.mesajlar || []; S.msj.okunmamis = S.gorunum ? (d.okunmamis || 0) : 0;
        if (sessiz) { msjListeyiYenile(); msjRozet(); } else { ciz(); var el = document.getElementById('msj-liste'); if (el) el.scrollTop = el.scrollHeight; }
      }).catch(function (er) { if (!sessiz) { S.msj.hata = hataMetni(er); S.msj.yuklendi = true; ciz(); } });
    }
    function okunmamisGetir() {
      if (!S.token || S.sekme === 'mesaj') return;
      rpc('ogr_mesaj_okunmamis', { p_token: S.token }).then(function (r) {
        if (r.error) return;
        S.msj.okunmamis = r.data || 0; msjRozet();
      }, function () {});
    }
    daYokla(function () {
      if (!S.profil || (S.sekme !== 'mesaj' && S.sekme !== 'arkadas')) return;
      if (S.sekme === 'mesaj') mesajlariGetir(true); else okunmamisGetir();
      if (S.sekme === 'arkadas') { if (GRUP.secili()) GRUP.konusma(true).then(function () { return arkListeGetir(true); }); else if (S.ark.sec) arkKonusmaGetir(true); else arkListeGetir(true); } else arkOkunmamis();
    }, 20000, 90000);
    daSaat(function () { if (S.profil && S.sekme !== 'mesaj' && S.sekme !== 'arkadas') { okunmamisGetir(); arkOkunmamis(); } }); // yazışma açık değilken öteki sayaçlarla birlikte (6.92)

    function sekmeMesaj(P) {
      if (!S.msj.yuklendi) { setTimeout(function () { mesajlariGetir(false); }, 0); return '<section class="pkart"><p class="pbos">Mesajlar yükleniyor…</p></section>'; }
      if (S.msj.yok) return '<section class="pkart"><h2>' + daSg('mesaj') + 'Öğretmenime Yaz</h2><p class="pbos">Mesajlaşma çok yakında açılacak.</p></section>';
      if (S.msj.gizli) return '<section class="pkart"><h2>' + daSg('mesaj') + 'Öğretmenime Yaz</h2><p class="pbos">Öğrenci ile öğretmeni arasındaki mesajlar gizlidir; yalnız şubenin öğretmeni görür.</p></section>';
      var ogt = S.msj.ogretmen || 'Öğretmenin';
      var dosyaBilgi = S.msj.dosya ? '<span class="msj-ek">' + daSg('atac') + hx(S.msj.dosya.name) + ' (' + boyutYaz(S.msj.dosya.size) + ') <button type="button" class="btn" data-a="msj-dosya-kaldir">✕</button></span>' : '';
      return '<section class="pkart msj-kutu">' +
        '<div class="pbas"><h2 style="margin:0">' + daSg('mesaj') + hx(ogt) + ' ile mesajlarım</h2><span style="flex:1"></span>' +
        '<button class="btn" type="button" data-a="msj-yenile">↻ Yenile</button></div>' +
        '<p class="note" style="margin:4px 0 10px">Buraya yazdıklarını yalnızca kendi öğretmenin görür. Proje dosyanı (.sb3, .stl, PDF, resim) da gönderebilirsin, en çok 3 MB.</p>' +
        (S.msj.hata ? '<p class="hmsg hata">' + hx(S.msj.hata) + '</p>' : '') +
        '<div class="msj-liste" id="msj-liste">' + msjListeHtml() + '</div>' +
        (S.msj.acik
          ? '<form id="msj-form" class="msj-form">' +
              '<textarea id="msj-metin" maxlength="2000" rows="2" placeholder="Mesajını yaz…">' + hx(S.msj.taslak) + '</textarea>' +
              '<div class="msj-alt">' +
                '<label class="btn msj-ekle">' + daSg('atac') + 'Dosya ekle<input id="msj-dosya" type="file" accept=".' + MSJ_UZ.join(',.') + '" hidden></label><button class="btn" type="button" data-a="msj-kayit">' + daSg('mikrofon') + 'Sesli mesaj</button>' +
                dosyaBilgi + '<span style="flex:1"></span>' +
                '<button class="btn primary" type="submit"' + (S.msj.gonderiyor ? ' disabled' : '') + '>' + (S.msj.gonderiyor ? 'Gönderiliyor…' : 'Gönder ➤') + '</button>' +
              '</div></form>'
          : '<p class="pbos">Mesajlaşma şu an kapalı ya da sınıfına henüz öğretmen atanmamış.</p>') +
        '<p class="kvkk" style="margin-top:10px">Kibar ol, adres, telefon ya da şifre gibi kişisel bilgileri yazma.</p>' +
      '</section>';
    }

    /* ---- Ödevlerim (SQL 21: ogr_odevler, ogr_odev_teslim). Öğrenci cevabını ya da proje bağlantısını yazar. */
    S.odev = { yuklendi: false, liste: [], hata: '', not: {} };
    function odevleriGetir() {
      return rpc('ogr_odevler', { p_token: S.token }).then(function (r) {
        if (r.error) throw r.error;
        S.odev.yuklendi = true; S.odev.liste = (r.data && r.data.odevler) || []; S.odev.hata = ''; ciz();
      }).catch(function (er) { S.odev.yuklendi = true; S.odev.hata = hataMetni(er); ciz(); });
    }
    function sekmeOdev() {
      if (!S.odev.yuklendi) { setTimeout(odevleriGetir, 0); return '<section class="pkart"><p class="pbos">Ödevler yükleniyor…</p></section>'; }
      var DUR = { teslim: ['Teslim ettin, öğretmenin bakacak', 'bek'], tamam: ['Tamamlandı', 'ok'], tekrar: ['Öğretmenin tekrar yapmanı istedi', 'red'] };
      var SV = ['', 'Gelişiyor', 'Bildi', 'Çok iyi'], bugun = new Date().toISOString().slice(0, 10);
      return '<section class="pkart"><h2>' + daSg('odev') + 'Ödevlerim</h2>' + (S.odev.hata ? '<p class="hmsg hata">' + hx(S.odev.hata) + '</p>' : '') +
        (S.odev.liste.length ? S.odev.liste.map(function (o) {
          var t = o.teslim, d = t ? DUR[t.durum] : null, gec = o.son_tarih && o.son_tarih < bugun && !t;
          return '<div class="od-oge" data-odev="' + hx(o.id) + '"><div class="od-bas"><b>' + hx(o.baslik) + '</b>' +
            (o.son_tarih ? '<span class="rozet' + (gec ? ' red' : '') + '">Son gün ' + hx(new Date(o.son_tarih + 'T12:00:00').toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' })) + '</span>' : '') +
            (d ? '<span class="rozet ' + d[1] + '">' + d[0] + '</span>' : '<span class="rozet bek">Teslim etmedin</span>') + '</div>' +
            (o.aciklama ? '<p>' + hx(o.aciklama).replace(/\n/g, '<br>') + '</p>' : '') +
            (o.link ? '<p><a href="' + hx(o.link) + '" target="_blank" rel="noopener">Ödevin bağlantısını aç</a></p>' : '') +
            (t && t.ogretmen_notu ? '<p class="is-yanit"><b>Öğretmenin notu:</b> ' + hx(t.ogretmen_notu) + (t.seviye ? ' · ' + SV[t.seviye] : '') + '</p>' : '') +
            (t && t.durum === 'tamam' ? '' : '<form class="od-teslim-form" data-odev="' + hx(o.id) + '">' +
              '<textarea maxlength="4000" rows="3" placeholder="Cevabını yaz">' + hx((t && t.metin) || '') + '</textarea>' +
              '<input type="url" maxlength="400" placeholder="Proje bağlantısı (Scratch, Tinkercad…) isteğe bağlı" value="' + hx((t && t.link) || '') + '">' +
              '<div class="msj-alt"><button class="btn primary" type="submit">' + (t ? 'Yeniden teslim et' : 'Teslim et') + '</button> <span class="note">' + hx(S.odev.not[o.id] || '') + '</span></div></form>') + '</div>';
        }).join('') : '<p class="pbos">Şu an ödevin yok.</p>') +
        '<p class="kvkk">Adres, telefon ya da şifre gibi kişisel bilgileri yazma.</p></section>';
    }
    document.addEventListener('submit', function (e) {
      var f = e.target.closest && e.target.closest('.od-teslim-form'); if (!f) return;
      e.preventDefault();
      if (S.gorunum) return;
      var id = f.dataset.odev, b = f.querySelector('button'); b.disabled = true;
      rpc('ogr_odev_teslim', { p_token: S.token, p_odev: id, p_metin: f.querySelector('textarea').value, p_link: f.querySelector('input').value || null })
        .then(function (r) { if (r.error) throw r.error; S.odev.not[id] = 'Teslim edildi.'; return odevleriGetir(); })
        .catch(function (er) { b.disabled = false; S.odev.not[id] = hataMetni(er); ciz(); });
    });

    function msjDosyaSec(file) {
      if (!file) return;
      var uz = (file.name.split('.').pop() || '').toLowerCase();
      if (MSJ_UZ.indexOf(uz) < 0) { S.msj.hata = 'Bu dosya türü gönderilemez. PDF, resim, .sb3, .stl, Word, PowerPoint ya da Excel gönderebilirsin.'; ciz(); return; }
      if (file.size > MSJ_MAX) { S.msj.hata = 'Dosya 3 MB sınırını aşıyor (' + boyutYaz(file.size) + ').'; ciz(); return; }
      S.msj.hata = '';
      file.arrayBuffer().then(function (buf) { S.msj.dosya = file; S.msj.b64 = bufB64(buf); ciz(); });
    }

    /* ---------- GİRİŞ EKRANI */
    /* Yalnız ilk tıklama sayılır (6.92): cevap gelene kadar düğmeler kapalıdır ve ne beklendiği üzerlerinde yazar. tip: 'kod' (sınıf listesi), 'pin' (giriş), '' (bitti). */
    S.bekle = ''; S.bekleMetin = '';
    function bekleYaz(tip, metin) {
      S.bekle = tip; S.bekleMetin = metin || '';
      Array.prototype.forEach.call(kok.querySelectorAll('#og-kod-form [type=submit], #og-pin-form [type=submit], .og-pick'), function (b) { b.disabled = !!tip; });
      var d = tip && kok.querySelector('#og-' + tip + '-form [type=submit]'); if (d) { d.textContent = S.bekleMetin; d.setAttribute('aria-busy', 'true'); }
    }
    function girisDugme(tip, yazi) {
      return '<button class="btn primary" type="submit"' + (S.bekle ? ' disabled' : '') + (S.bekle === tip ? ' aria-busy="true"' : '') + '>' + (S.bekle === tip ? hx(S.bekleMetin) : yazi) + '</button>';
    }
    function girisHtml() {
      if (S.kurumHata) return '<section class="pkart og-login"><span class="rozet">Öğrenci Girişi</span><h1 style="margin:8px 0 4px;font-size:25px">Sayfa şu an açılamadı</h1>' +
        '<p class="hmsg hata">' + hx(S.kurumHata) + '</p><button class="btn primary" type="button" data-a="giris-yenile">Yeniden dene</button></section>';
      var kSec = S.kurumlar.length
        ? '<label>1. Kurumunu seç (Bilgi Evi ya da Çocuk Üniversitesi)<select id="og-kurum" required><option value="">Seç…</option>' +
          S.kurumlar.map(function (k) {
            return '<option value="' + k.id + '"' + (S.secKurum === k.id ? ' selected' : '') + '>' + hx(k.ad) + '</option>';
          }).join('') + '</select></label>'
        : '';

      var adim2 = '';
      if (S.dogrulanmis) {
        var sbInfo = S.dogrulanmis.sube;
        var ogrList = S.dogrulanmis.ogrenciler || [];
        var secOgr = ogrList.find(function (x) { return x.id === S.secOgrId; });
        adim2 = '<hr style="border:0;border-top:1px solid var(--line);margin:16px 0">' +
          '<div class="ilerleme" style="margin-top:0"><b>' + hx(sbInfo.kurum_ad ? sbInfo.kurum_ad + ' · ' : '') +
          hx(sbInfo.ad) + '</b><br><small>' + hx(sbInfo.ders_ad) + ' (' + hx(sbInfo.sinif_kodu) + ')</small></div>' +
          (ogrList.length
            ? '<div class="og-step"><b>2. Listeden adını soyadını seç:</b><div class="og-list">' +
              ogrList.map(function (o) {
                return '<button type="button" class="og-pick' + (S.secOgrId === o.id ? ' on' : '') + '" data-a="ogr-sec" data-id="' + o.id + '"' + (S.bekle ? ' disabled' : '') + '>' +
                  '<span>' + hx(o.gorunen_ad) + '</span><small>' + hx(o.etiket) + '</small></button>';
              }).join('') + '</div></div>'
            : '<p class="pbos">Bu şubede henüz öğrenci eklenmemiş. Öğretmenine haber ver.</p>');

        if (secOgr) {
          adim2 += '<form id="og-pin-form" class="og-step" style="margin-top:16px">' +
            '<label>3. <b>' + hx(secOgr.gorunen_ad) + '</b> için 4 haneli PIN kodunu gir:' +
            '<input id="og-pin" class="og-pin" type="password" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" placeholder="••••" autocomplete="off" required></label>' +
            girisDugme('pin', 'Profilimi Aç &amp; Derse Katıl') + '</form>';
        }
      }

      return '<section class="pkart og-login">' +
        '<span class="rozet">Öğrenci Girişi</span>' +
        '<h1 style="margin:8px 0 4px;font-size:25px">Öğrenci Profili ve Portfolyo</h1>' +
        '<p class="note">Bilgi evini ve öğretmeninin tahtaya yazdığı <b>Sınıf Kodunu</b> gir, listeden adını soyadını seç ve 4 haneli PIN kodunla kendi ders profilini aç.</p>' +
        (S.hata ? '<p class="hmsg hata">' + hx(S.hata) + '</p>' : '') +
        '<form id="og-kod-form" class="hform" style="margin-top:14px">' +
          kSec +
          '<label>' + (S.kurumlar.length ? '2.' : '1.') + ' Öğretmeninin verdiği Sınıf Kodu' +
            '<input id="og-kod" class="og-code" type="text" maxlength="10" placeholder="Örn. HBE4A1" value="' + hx(S.sinifKodu) + '" required></label>' +
          girisDugme('kod', 'Sınıf Listesini Aç') +
        '</form>' +
        adim2 +
        '<p class="kvkk" style="margin-top:16px"><b>Gizlilik:</b> Sınıf kodunu bilmeden hiç kimse öğrenci listesini göremez. ' +
        'PIN kodunu unutursan öğretmeninden “Sınıflarım” ekranından bakmasını isteyebilirsin.</p>' +
        '</section>';
    }

    /* ---------- PROFİL EKRANI */
    function barCls(y) { return y === null ? '' : y < 50 ? ' low' : y < 75 ? ' mid' : ''; }

    /* ---------- KONU KONTROLÜM (SQL 25: ogr_anlamalarim, js/anlama.js) */
    S.anlG = { yuklendi: false };
    function anlamaGetir() {
      if (S.anlG.yukleniyor) return;
      S.anlG.yukleniyor = true;
      Promise.all([typeof daAnlamaIcerik === 'function' ? daAnlamaIcerik().catch(function () { return {}; }) : {}, rpc('ogr_anlamalarim', { p_token: S.token })]).then(function (a) {
        var r = a[1];
        S.anlG = { yuklendi: true, ic: a[0] };
        if (r.error) {
          if (r.error.code === 'PGRST202' || /Could not find the function/i.test(r.error.message || '')) S.anlG.yok = true;
          else S.anlG.hata = (r.error && r.error.message) || String(r.error);
        } else S.anlG.veri = r.data || {};
        ciz();
      }, function (er) { S.anlG = { yuklendi: true, hata: (er && er.message) || String(er) }; ciz(); });
    }
    function anlamaKarti() {
      if (typeof daAnlamaOgrenciKart !== 'function' || !daModulAcik(S.moduller, 'konu_anlama')) return '';
      if (!S.anlG.yuklendi) { setTimeout(anlamaGetir, 0); return '<section class="pkart"><h2>Konu kontrolüm</h2><p class="pbos">Yükleniyor…</p></section>'; }
      if (S.anlG.yok || (S.anlG.veri && S.anlG.veri.kapali)) return '';
      if (S.anlG.hata) return '<section class="pkart"><h2>Konu kontrolüm</h2><p class="hmsg hata">' + hx(S.anlG.hata) + '</p></section>';
      return daAnlamaOgrenciKart(S.anlG.veri.kayitlar || [], S.anlG.ic || {});
    }

    /* ---------- KONU SINAVLARIM (SQL 28: ogr_sinavlarim, js/sinav.js) */
    S.ksG = { yuklendi: false };
    function sinavGetir() {
      if (S.ksG.yukleniyor) return;
      S.ksG.yukleniyor = true;
      rpc('ogr_sinavlarim', { p_token: S.token }).then(function (r) {
        S.ksG = { yuklendi: true };
        if (r.error) {
          if (r.error.code === 'PGRST202' || /Could not find the function/i.test(r.error.message || '')) S.ksG.yok = true;
          else S.ksG.hata = (r.error && r.error.message) || String(r.error);
        } else S.ksG.veri = r.data || {};
        ciz();
      }, function (er) { S.ksG = { yuklendi: true, hata: (er && er.message) || String(er) }; ciz(); });
    }
    function sinavKarti() {
      if (typeof daSinavOgrenciKart !== 'function' || !daModulAcik(S.moduller, 'konu_sinavi')) return '';
      if (!S.ksG.yuklendi) { setTimeout(sinavGetir, 0); return '<section class="pkart"><h2>Konu sınavlarım</h2><p class="pbos">Yükleniyor…</p></section>'; }
      if (S.ksG.yok || (S.ksG.veri && S.ksG.veri.kapali)) return '';
      if (S.ksG.hata) return '<section class="pkart"><h2>Konu sınavlarım</h2><p class="hmsg hata">' + hx(S.ksG.hata) + '</p></section>';
      return daSinavOgrenciKart(S.ksG.veri, ((S.konuG && S.konuG.veri) || {}).konular || [], !!S.gorunum);
    }

    function sekmeDersler(P) {
      var konular = (P.kazanim && P.kazanim.konular) || [], hk = daOgrHafta(P) || { konular: [] };
      var rows = konular.map(function (k) {
        var sv = k.seviye;
        var pill = sv === 3 ? '<span class="rozet ok">Biliyor ✓</span>'
          : sv === 2 ? '<span class="rozet bek">Kısmen</span>'
          : sv === 1 ? '<span class="rozet red">Tekrar Gerekli</span>'
          : '<span class="pbos">—</span>';
        var prj = k.proje_sayisi > 0 ? ' <span class="rozet" style="margin-left:4px">' + k.proje_sayisi + ' proje ✓</span>' : '';
        var aktif = hk.konular.some(function (o) { return o.kod === k.kod; }), sirada = !!hk.sonraki && hk.sonraki.kod === k.kod;
        return '<tr' + (aktif ? ' class="on"' : '') + '><td><b>' + k.no + '</b></td>' +
          '<td><b>' + hx(k.baslik) + '</b>' + (aktif ? ' <span class="rozet">Bu hafta</span>' : sirada ? ' <span class="rozet bek">Sıradaki</span>' : '') + prj +
          '<br><small style="color:var(--mut,#667)">' + hx(k.arac || '') + '</small></td>' +
          '<td>' + pill + '</td>' +
          '<td class="act">' +
            '<a class="btn" href="' + daSayfa(k.kod) + '">Dersi Aç</a> ' +
            '<button class="btn primary" type="button" data-a="oturum-atolye" data-kod="' + hx(k.kod) + '">Atölyede Yap</button>' +
          '</td></tr>';
      }).join('');

      var sonYok = (P.yoklama && P.yoklama.son_kayitlar) || [];
      var yokRows = sonYok.map(function (y) {
        var rcls = y.durum === 'var' ? 'ok' : (y.durum === 'gec' || y.durum === 'izinli') ? 'bek' : 'red';
        return '<tr><td>' + trTarih(y.tarih) + '</td><td><span class="rozet ' + rcls + '">' + hx(YOK_AD[y.durum] || y.durum) + '</span></td>' +
          '<td>' + (y.oturum_no ? 'Oturum ' + y.oturum_no + ': ' + hx(y.oturum_baslik || '') : '—') + '</td></tr>';
      }).join('');

      return yarismaKarti() + '<section class="pkart">' +
        '<h2>' + hx(P.ders.ad) + ' · Konu ve Kazanım Takibim</h2>' +
        '<p class="note">Her hafta dersi buradan açıp kodlarını ve dekorlarını indirebilir, bitirdiğin projeyi Atölye sekmesinden portfolyona kaydedebilirsin.</p>' +
        (rows ? '<div style="overflow-x:auto"><table class="ptab"><tr><th>#</th><th>Oturum</th><th>Durumum</th><th></th></tr>' + rows + '</table></div>'
          : '<p class="pbos">Bu ders için oturum listesi henüz yüklenmemiş.</p>') +
        '</section>' + konuKarti() + anlamaKarti() + sinavKarti() +
        '<section class="pkart">' +
        '<h2>Son Yoklama Kayıtlarım</h2>' +
        (yokRows ? '<table class="ptab"><tr><th>Tarih</th><th>Durum</th><th>İşlenen Konu</th></tr>' + yokRows + '</table>'
          : '<p class="pbos">Öğretmenin ilk yoklamayı kaydettiğinde burada görünecek. Bugünkü profil girişin öğretmenine iletildi ✓</p>') +
        '</section>';
    }

    function sekmeAtolye(P) {
      var konular = (P.kazanim && P.kazanim.konular) || [];
      var secOturum = konular.find(function (k) { return k.kod === S.oturumKod; }) || konular[0] || null;
      var otSec = '<select id="pr-oturum" aria-label="Oturum seç"><option value="">Genel / Serbest Proje</option>' +
        konular.map(function (k) {
          return '<option value="' + hx(k.kod) + '"' + (S.oturumKod === k.kod ? ' selected' : '') + '>Oturum ' + k.no + ': ' + hx(k.baslik) + '</option>';
        }).join('') + '</select>';

      var dersBtn = secOturum && !daOzelDers(secOturum.kod)
        ? '<a class="btn" href="' + daSayfa(secOturum.kod) + '#varliklar" target="_blank" rel="noopener">Dekor/Kukla &amp; Kod Rehberini Aç ↗</a>'
        : '';

      var ozetHtml = '';
      if (S.secDosya) {
        ozetHtml = '<div class="ilerleme" style="margin:10px 0 0;text-align:left">' +
          '<b>Seçilen dosya:</b> ' + hx(S.secDosya.name) + ' (' + boyutYaz(S.secDosya.size) + ')' +
          (S.secOzet
            ? '<div class="pr-meta" style="margin-top:6px">' +
              '<span class="pr-stat">' + daSg('kisi') + S.secOzet.kukla + ' kukla</span>' +
              '<span class="pr-stat">' + daSg('resim') + S.secOzet.dekor + ' dekor</span>' +
              '<span class="pr-stat">' + daSg('blok') + S.secOzet.blok + ' kod bloğu</span>' +
              '<span class="pr-stat">' + daSg('sayi') + S.secOzet.degisken + ' değişken</span></div>'
            : '') +
          '</div>';
      }

      var hsA = P.hesap || {};
      var aScK = hsA.scratch_kullanici || '', aScS = hsA.scratch_sifre || '';
      var hesapSerit = !daModulAcik(S.moduller, 'ogrenci_hesap') ? '' : '<div class="sc-serit">' +
        (aScK
          ? '<span>' + daSg('blok') + 'Scratch hesabın: <b>' + hx(aScK) + '</b></span>' +
            '<button class="btn" type="button" data-a="kopya-metin" data-val="' + hx(aScK) + '" data-etiket="Scratch kullanıcı adın">' + daSg('kopya') + 'Adı kopyala</button>' +
            (aScS
              ? '<span>Şifre: <b class="sifre-kod">' + (S.gosterSc ? hx(aScS) : '••••••••') + '</b></span>' +
                '<button class="btn" type="button" data-a="sc-goster">' + (S.gosterSc ? daSg('gozkapa') + 'Gizle' : daSg('goz') + 'Göster') + '</button>' +
                '<button class="btn" type="button" data-a="kopya-metin" data-val="' + hx(aScS) + '" data-etiket="Scratch şifren">' + daSg('kopya') + 'Şifreyi kopyala</button>'
              : '<span class="pbos">Şifren kayıtlı değil</span>') +
            '<button class="btn" type="button" data-a="sc-hizli">' + daSg('dunya') + 'scratch.mit.edu ↗</button>'
          : '<span>' + daSg('blok') + 'Scratch kullanıcı adın ve şifren henüz kayıtlı değil.</span>') +
        '<button class="btn" type="button" data-a="sekme" data-s="hesaplar">' + (aScK ? daSg('kalem') + 'Değiştir' : daSg('arti') + 'Kaydet') + '</button>' +
      '</div>';

      var devamBant = '';
      if (S.devam && S.devam.sc3) {
        devamBant = '<div class="devam-bant">' +
          '<b>▶ “' + hx(S.devam.baslik) + '” projene devam ediyorsun</b>' +
          '<p style="margin:4px 0">Proje Scratch düzenleyicisinde açık. Yaptığın değişiklikler kendiliğinden aynı projenin üstüne kaydedilir.</p>' +
          '<div class="ad-duzen"><button class="btn" type="button" data-a="pr-indir" data-id="' + S.devam.id + '">' + daSg('indir') + 'Dosyayı indir</button>' +
          '<button class="btn" type="button" data-a="devam-iptal">Vazgeç, yeni proje olarak kaydet</button></div></div>';
      } else if (S.devam && S.devam.blok) {
        devamBant = '<div class="devam-bant">' +
          '<b>▶ “' + hx(S.devam.baslik) + '” projene devam ediyorsun</b>' +
          '<p style="margin:4px 0">Proje aşağıdaki atölyede açıldı. Bitince <b>' + daSg('kaydet') + 'Üstüne Kaydet</b>e bas; aynı projenin üstüne kaydedilir.</p>' +
          '<div class="ad-duzen"><button class="btn" type="button" data-a="devam-iptal">Vazgeç, yeni proje olarak kaydet</button></div></div>';
      } else if (S.devam) {
        devamBant = '<div class="devam-bant">' +
          '<b>▶ “' + hx(S.devam.baslik) + '” projene devam ediyorsun</b>' +
          '<ol>' +
            '<li>Projen bilgisayarına indirildi (<code>' + hx(S.devam.dosya_adi || 'proje.sb3') + '</code>).</li>' +
            '<li><code>.sb3</code> dosyaları Scratch sitesinde açılır: <a href="https://scratch.mit.edu/projects/editor/" target="_blank" rel="noopener">scratch.mit.edu ↗</a> → <b>Dosya → Bilgisayarından Yükle</b>.</li>' +
            '<li>Bitince <b>Dosya → Bilgisayarına Kaydet</b> yap ve yeni dosyayı aşağıdan yükle. Aynı projenin üstüne kaydedilir.</li>' +
          '</ol>' +
          '<div class="ad-duzen">' +
            '<button class="btn" type="button" data-a="pr-indir" data-id="' + S.devam.id + '">' + daSg('indir') + 'Dosyayı yeniden indir</button>' +
            '<button class="btn" type="button" data-a="devam-iptal">Vazgeç, yeni proje olarak kaydet</button>' +
          '</div></div>';
      }

      var telif = '<p class="note">Düzenleyici, Scratch Vakfı\'nın açık kaynak kodunun değiştirilmiş hâlidir (AGPL-3.0). <a href="lisanslar.html#scratch" target="_blank" rel="noopener">Kaynak kodu ve lisans</a></p>';
      var baska = '<p class="note" style="margin-top:8px"><b>Başka yerde mi çalıştın?</b> Scratch sitesinde (scratch.mit.edu) ya da masaüstündeki <b>Scratch 3 Desktop</b> programında yaptığın <code>.sb3</code> dosyasını, 3D <code>.stl</code> dosyanı ya da proje bağlantını aşağıdan da portfolyona yükleyebilirsin.</p>';
      var tamDug = '<button class="btn" type="button" data-a="tw-tam">' + daSg('tamekran') + 'Tam Ekran</button>';
      /* Scratch ekranın tamamına oturur: üst çubuğun hemen altında tek satır düğme, kalan yükseklik düzenleyicinin (site.js daEkranaSigdir, 6.85).
         Öğrencinin adı, sekmeler, hesap şeridi ve yükleme formu aşağıdadır (profilHtml). */
      var atolye = S.motor === 'scratch3'
        ? '<section class="sc-ekran" data-ekrana-sigdir>' +
            '<div class="sc-cubuk"><b class="sc-cubuk-ad">Scratch' + (kodlamaDersi(P) ? '' : ' <span class="rozet ek">Ek öğrenme</span>') + '</b>' +
              '<span class="sc3-konu">' + sc3KonuHtml() + '</span><span class="sc3-durum">' + sc3DurumHtml() + '</span>' +
              '<div class="ad-duzen">' + dersBtn + '<button class="btn primary" type="button" data-a="kaydet-git">' + daSg('kaydet') + 'Şimdi Kaydet</button>' + tamDug + '</div></div>' +
            '<div id="tw-wrap" class="tw-wrap' + (S.twTam ? ' full' : '') + '">' +
              '<div class="tw-fullbar"><b>Scratch · ' + hx(P.ogrenci.gorunen_ad) + '</b><span class="sc3-durum">' + sc3DurumHtml() + '</span>' +
                '<span><button class="btn primary" type="button" data-a="kaydet-git">' + daSg('kaydet') + 'Şimdi Kaydet</button> ' +
                '<button class="btn" type="button" data-a="tw-tam">Tam Ekrandan Çık (ESC)</button></span></div>' +
              '<iframe id="sc3-frame" class="tw-frame blok-frame" src="scratch3/index.html?s=3" title="Scratch düzenleyicisi" allow="fullscreen; microphone; camera"></iframe>' +
            '</div></section>'
        : '';
      var ust = S.motor === 'scratch3'
        ? '<section class="pkart">' + hesapSerit + devamBant +
            '<p class="note" style="margin-top:8px"><b>Kayıt nasıl olur?</b> Çalışmaya başlayınca projen 5 saniyede bir portfolyona kendiliğinden kaydedilir. Projenin adını Scratch\'in üstündeki ad kutusuna yaz. Scratch\'i bir konudan açarsan o konuda en çok 5 projen olur; menüden açarsan istediğin kadar proje yapabilirsin. Dosyayı bilgisayarına almak için <b>Dosya → Bilgisayarına kaydet</b>.</p>' +
            baska + telif + '</section>'
        : '<section class="pkart">' + hesapSerit + devamBant +
        '<div class="tw-head">' +
          '<div><h2 style="margin:0">Sitede Scratch Atölyesi' + (kodlamaDersi(P) ? '' : ' <span class="rozet ek">Ek öğrenme</span>') + '</h2>' +
          '<p class="note" style="margin:2px 0 0">Blokları sürükle bırak, <b>▶ Başlat</b>a bas. Çalışman bu bilgisayarda kendiliğinden saklanır; bitince <b>' + daSg('kaydet') + 'Portfolyoma Kaydet</b>e bas, öğretmenin görsün!</p></div>' +
          '<div class="ad-duzen">' + dersBtn +
            '<button class="btn primary" type="button" data-a="kaydet-git">' + daSg('kaydet') + (S.devam && S.devam.blok ? 'Üstüne Kaydet' : 'Portfolyoma Kaydet') + '</button>' + tamDug +
          '</div>' +
        '</div>' +
        '<div id="tw-wrap" class="tw-wrap' + (S.twTam ? ' full' : '') + '">' +
          '<div class="tw-fullbar"><b>Scratch Atölyesi · ' + hx(P.ogrenci.gorunen_ad) + '</b>' +
            '<span><button class="btn primary" type="button" data-a="kaydet-git">' + daSg('kaydet') + (S.devam && S.devam.blok ? 'Üstüne Kaydet' : 'Portfolyoma Kaydet') + '</button> ' +
            '<button class="btn" type="button" data-a="tw-tam">Tam Ekrandan Çık (ESC)</button></span></div>' +
          '<iframe id="blok-frame" class="tw-frame blok-frame" src="blok.html?k=' + (S.gorunum ? 'gor-' : 'ogr-') + encodeURIComponent(P.ogrenci.id || 'x') + '" title="Scratch blok kodlama atölyesi" allow="fullscreen; microphone"></iframe>' +
        '</div>' + baska + '</section>';

      return { ust: atolye, alt: ust +
        '<section class="pkart" id="yukle-kutu">' +
        '<h2>' + (S.devam && !S.devam.blok ? daSg('kaydet') + '“' + hx(S.devam.baslik) + '” projesinin yeni hâlini kaydet' : 'Dosya ya da Bağlantı Yükle') + '</h2>' +
        '<p class="note">Scratch <code>.sb3</code> dosyanı, 3D tasarım <code>.stl</code> dosyanı veya Tinkercad proje bağlantını seçip kaydet; öğretmenin projelerini inceleyip rozet ve not verebilsin!</p>' +
        (S.hata ? '<p class="hmsg hata">' + hx(S.hata) + '</p>' : '') +
        (S.mesaj ? '<p class="hmsg">' + hx(S.mesaj) + '</p>' : '') +
        '<form id="og-yukle-form" class="hform" style="max-width:680px" data-ustune="' + (S.devam && !S.devam.blok ? hx(S.devam.id) : '') + '">' +
          '<div class="ad-duzen">' +
            '<label style="flex:1;min-width:220px">Hangi haftanın projesi?' + otSec + '</label>' +
            '<label style="flex:1;min-width:200px">Proje türü' +
              '<select id="pr-tur">' +
                '<option value="sb3"' + (S.projeTur === 'sb3' ? ' selected' : '') + '>Scratch dosyası (.sb3)</option>' +
                '<option value="stl"' + (S.projeTur === 'stl' ? ' selected' : '') + '>Tinkercad 3D (.stl)</option>' +
                '<option value="tinkercad"' + (S.projeTur === 'tinkercad' ? ' selected' : '') + '>Web bağlantısı (Tinkercad veya Scratch sitesi)</option>' +
              '</select></label>' +
          '</div>' +
          '<label>Proje başlığı<input id="pr-baslik" type="text" maxlength="120" placeholder="Örn. Hazine Kâşifi Oyunum" value="' +
            hx(S.devam && !S.devam.blok ? S.devam.baslik : (secOturum ? ('Oturum ' + secOturum.no + ' · ' + secOturum.baslik) : '')) + '" required></label>' +
          (S.projeTur === 'tinkercad'
            ? '<label>Proje bağlantısı (URL)<input id="pr-link" type="url" maxlength="400" placeholder="https://scratch.mit.edu/projects/... veya https://www.tinkercad.com/things/..." required></label>'
            : '<label class="dropz" id="pr-drop">' +
                '<input id="pr-dosya" type="file" accept=".sb3,.sb2,.stl">' +
                '<b>' + daSg('klasor') + 'Dosya seçmek için tıkla veya buraya sürükle-bırak</b><br>' +
                '<small>Desteklenen: .sb3 (Scratch) veya .stl (3D model) · En çok 4 MB</small>' +
                ozetHtml +
              '</label>') +
          (S.ort && S.ort.arkadaslar.length && !(S.devam && !S.devam.blok)
            ? '<label>Bu projeyi kiminle yaptın?<select id="pr-ortak">' + daOrtakSec(S.ort, S.yukOrtak, 'Tek başıma yaptım') + '</select>' +
              '<small>Arkadaşını seçersen proje onun portfolyosunda da görünür. Öğretmenin onaylayınca puan ve not ikinizin olur.</small></label>' : '') +
          '<div class="ad-duzen"><button class="btn primary" id="pr-gonder" type="submit">' + (S.devam && !S.devam.blok ? 'Üstüne Kaydet' : 'Portfolyoma Kaydet') + '</button></div>' +
        '</form>' +
        '</section>' };
    }

    /* ---------- SCRATCH SAYFAM (2026-12-21): Scratch profiline benzer sayfa ve proje sayfası ----------
       Kodlama ve Robotik dersi olmayan öğrencinin Scratch projeleri "Ek öğrenme" olarak saklanır (ozet.ek_ogrenme,
       oturum yok). Proje sayfası: sahnede oynatma (blok.html?oynat=1), Talimatlar ve Notlar (ozet.talimat/notlar),
       öğretmen yorumu, "İçeriye bak" (atölyede açar). Veritabanı değişikliği yok: ozet zaten serbest JSON. */
    function kodlamaDersi(P) { return /robotik|kodlama/i.test(((P && P.ders && (P.ders.kod + ' ' + P.ders.ad)) || '')); }
    function scratchMi(p) { return !!p && (blokMu(p) || p.tur === 'sb3' || (p.tur === 'tinkercad' && !!scratchEditorLink(p.link || ''))); }
    function kapakSrc(p) { var k = p && p.ozet && p.ozet.kapak; return typeof k === 'string' && /^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(k) && k.length < 60000 ? k : ''; }
    function basHarfler(ad) { var q = String(ad || '?').trim().split(/\s+/); return ((q[0] || '?').charAt(0) + (q.length > 1 ? q[q.length - 1].charAt(0) : '')).toLocaleUpperCase('tr-TR'); }
    function ortakMi(p) { return !!p.sahip || /onayli|bekliyor/.test(daOrtakDurum(p, S.ort).durum); }
    /* Ortak projede "Sil" önce öğretmenden izin ister; izin yalnız isteyene verilir (45) */
    function silDugme(p) {
      var s = daOrtakSilme(p, S.ort);
      if (s && s.durum !== 'reddedildi' && !(s.durum === 'onayli' && s.benim)) return '';
      return '<button class="btn" type="button" data-a="pr-sil" data-id="' + p.id + '">Sil</button>';
    }
    /* Var olan projenin üstüne kayıt: açılan sürüm de gider. Bu arada arkadaşı kaydettiyse (DA409) onun işi ezilmez,
       öğrenci isterse kendi çalışması ayrı proje olur. Döner: rpc yanıtı; kopya olduysa r.kopya = yeni başlık. */
    function projeKaydet(arg) {
      if (arg.p_proje_id && S.devam && S.devam.surum) arg.p_ozet = Object.assign({}, arg.p_ozet, { _surum: S.devam.surum });
      return Promise.resolve(rpc('ogr_proje_kaydet', arg)).then(function (r) {
        if (!r.error || r.error.code !== 'DA409') return r;
        if (!confirm('Sen çalışırken bu ortak proje değişti; arkadaşın yeni hâlini kaydetmiş olabilir. Onun çalışması silinmesin diye üstüne yazılmadı.\n\nSenin çalışman ayrı bir proje olarak kaydedilsin mi?')) {
          throw new Error('Kaydedilmedi. Çalışman açık duruyor; yeniden kaydedersen ayrı proje yapabilirsin.');
        }
        var ad = arg.p_baslik.slice(0, 105) + ' (benim kopyam)';
        return Promise.resolve(rpc('ogr_proje_kaydet', Object.assign({}, arg, { p_proje_id: null, p_baslik: ad }))).then(function (q) { q.kopya = ad; return q; });
      });
    }
    function projeKarti(p) {
      var k = kapakSrc(p), oz = p.ozet || {};
      return '<button type="button" class="sc-proje" data-a="sc-proje" data-id="' + p.id + '">' +
        '<span class="sc-kapak">' + (k ? '<img src="' + k + '" alt="">' : '<span class="sc-kapak-bos">' + hx(String(p.baslik || '?').charAt(0).toLocaleUpperCase('tr-TR')) + '</span>') + '</span>' +
        '<b>' + hx(p.baslik) + '</b><small>' + (ortakMi(p) ? '<span class="rozet">Ortak</span> ' : '') + (oz.ek_ogrenme ? '<span class="rozet ek">Ek öğrenme</span> ' : (p.oturum_no ? 'Oturum ' + p.oturum_no + ' · ' : '')) + trTarih(p.olusturma) + '</small></button>';
    }
    function sekmeScratch(P) {
      var tum = (P.projeler || []).filter(scratchMi);
      if (S.projeSayfa) {
        var pp = tum.find(function (x) { return x.id === S.projeSayfa; });
        if (pp) return projeSayfaHtml(P, pp);
        S.projeSayfa = null;
      }
      var blok = tum.reduce(function (t, x) { return t + ((x.ozet && x.ozet.blok) || 0); }, 0);
      var ek = tum.filter(function (x) { return x.ozet && x.ozet.ek_ogrenme; }).length;
      var roz = tum.filter(function (x) { return x.rozet; }).length;
      var sc = (P.hesap || {}).scratch_kullanici || '';
      var kod = kodlamaDersi(P);
      return '<section class="pkart sc-profil">' +
        '<div class="sc-ust">' + avatarHtml('sc-avatar') +
          '<div class="sc-kim"><h2>' + hx(P.ogrenci.gorunen_ad) + '</h2><p class="note">' + hx((P.sube.kurum_ad ? P.sube.kurum_ad + ' · ' : '') + P.sube.ad) +
          (kod ? ' · Kodlama öğreniyorum' : ' · Scratch\'i ek öğrenme olarak öğreniyorum') + '</p></div>' +
          '<div class="sc-dug">' + (sc ? '<button class="btn" type="button" data-a="sc-hizli">' + daSg('dunya') + 'scratch.mit.edu profilim ↗</button>' : '') +
          '<button class="btn primary" type="button" data-a="sekme" data-s="atolye" data-yeni="1">+ Yeni proje</button></div></div>' +
        '<div class="sc-sayac"><div><b>' + tum.length + '</b>Proje</div><div><b>' + blok + '</b>Kod bloğu</div><div><b>' + roz + '</b>Rozet</div>' + (ek ? '<div><b>' + ek + '</b>Ek öğrenme</div>' : '') + '</div>' +
        (!kod ? '<p class="sc-ek-not">Kodlama ve Robotik dersin yok, ama Scratch\'i burada istediğin kadar öğrenebilirsin. Atölyede yaptığın projeler portfolyonda <b>Ek öğrenme</b> olarak saklanır; öğretmenin de görür.</p>' : '') +
        '<h3 class="sc-bas">Projelerim</h3>' +
        (tum.length ? '<div class="sc-izgara">' + tum.map(projeKarti).join('') + '</div>'
          : '<p class="pbos">Henüz Scratch projen yok. <b>+ Yeni proje</b> ile atölyeyi aç; çalıştıkça kendiliğinden buraya kaydedilir.</p>') +
        '</section>';
    }
    function projeSayfaHtml(P, p) {
      var oz = p.ozet || {}, blok = blokMu(p), link = p.tur === 'tinkercad' ? scratchEditorLink(p.link || '') : '';
      var yaz = !S.gorunum; // ortak projeyi iki öğrenci de düzenler (45)
      var sv = p.seviye === 3 ? 'Biliyor ✓' : p.seviye === 2 ? 'Kısmen' : p.seviye === 1 ? 'Geliştirilmeli' : '';
      var oyun = blok
        ? '<div class="sc-oyna"><iframe id="blok-oynat" src="blok.html?oynat=1&k=oynat" title="Projeyi oynat" allow="fullscreen"></iframe></div>' +
          '<p class="note">Yeşil bayrağa bas, proje çalışsın. Kırmızı düğme durdurur.</p>'
        : link
          ? '<div class="sc-oyna sc-oyna-bos"><p>Bu proje Scratch sitesinde duruyor.</p><a class="btn primary" href="' + hx(p.link) + '" target="_blank" rel="noopener">Scratch\'te aç ↗</a></div>'
          : (p.tur === 'sb3' || !p.tur)
            ? '<div class="sc-oyna sc-oyna-sc3"><iframe id="sc3-oynat" src="scratch3/index.html?oynat=1" title="Projeyi oynat" allow="fullscreen; microphone; camera"></iframe></div>' +
              '<p class="note">Yeşil bayrağa bas, proje çalışsın. <b>🔍 Kodlara bak</b> betikleri gösterir (buradaki değişiklik kaydedilmez; geliştirmek için <b>İçeriye bak</b>). ' +
              '<button class="btn" type="button" data-a="pr-indir" data-id="' + p.id + '" style="padding:2px 8px">' + daSg('indir') + 'İndir</button></p>' +
              (S.gorunum && window.ScDeg ? '<div id="sc3-deg" class="sc-yorum"><b>Sistemin değerlendirmesi</b><p class="note">Proje yüklenince burada görünür…</p></div>' : '')
            : '<div class="sc-oyna sc-oyna-bos"><p>Bu projede oynatılacak dosya yok.</p></div>';
      return '<section class="pkart sc-sayfa">' +
        '<div class="sc-sayfa-ust"><button class="btn" type="button" data-a="sc-geri">← Scratch Sayfam</button>' +
          '<div class="sc-baslik">' + avatarHtml('sc-avatar kucuk') + '<div><h2>' + hx(p.baslik) + '</h2>' +
          '<small>' + hx(P.ogrenci.gorunen_ad) + ' · ' + trTarih(p.olusturma) + (oz.ek_ogrenme ? ' · <span class="rozet ek">Ek öğrenme</span>' : (p.oturum_no ? ' · Oturum ' + p.oturum_no : '')) + '</small></div></div>' +
          '<span style="flex:1"></span>' +
          (blok || p.tur === 'sb3' || !p.tur ? '<button class="btn primary" type="button" data-a="pr-devam" data-id="' + p.id + '">İçeriye bak</button>' : '') + '</div>' +
        '<div class="sc-sayfa-govde"><div class="sc-sol">' + oyun +
          '<div class="pr-meta">' + (oz.kukla != null ? '<span class="pr-stat">' + daSg('kisi') + (oz.kukla || 0) + ' kukla</span><span class="pr-stat">' + daSg('resim') + (oz.dekor || 0) + ' dekor</span><span class="pr-stat">' + daSg('blok') + (oz.blok || 0) + ' blok</span>' : '') +
            (oz.degisken ? '<span class="pr-stat">' + daSg('sayi') + oz.degisken + ' değişken</span>' : '') + '</div></div>' +
        '<div class="sc-sag"><div id="ortak-yer">' + ortakKutu(p) + '</div>' +
          '<label class="sc-alan"><b>Talimatlar</b><small>Projen nasıl oynanır? Hangi tuşlar ne yapar?</small>' +
            '<textarea id="sc-talimat" maxlength="1000" rows="4"' + (yaz ? '' : ' readonly') + ' placeholder="Örnek: Yeşil bayrağa bas. Ok tuşlarıyla robotu yürüt, yıldızları topla.">' + hx(oz.talimat || '') + '</textarea></label>' +
          '<label class="sc-alan"><b>Notlar ve Katkılar</b><small>Ne öğrendin, kimden fikir aldın, neyi geliştirmek istiyorsun?</small>' +
            '<textarea id="sc-notlar" maxlength="1000" rows="4"' + (yaz ? '' : ' readonly') + ' placeholder="Örnek: Döngüleri ve değişkenleri öğrendim. Bir sonraki adımda puan tablosu ekleyeceğim.">' + hx(oz.notlar || '') + '</textarea></label>' +
          (yaz ? '<div class="ad-duzen"><button class="btn primary" type="button" data-a="sc-not-kaydet" data-id="' + p.id + '">Kaydet</button><span class="note" id="sc-not-durum"></span></div>' : '') +
          ((p.ogretmen_notu || p.rozet || sv || p.puan != null) ? '<div class="sc-yorum"><b>Öğretmenimin yorumu</b>' + (p.puan != null ? ' <span class="rozet" style="background:#e0e7ff;color:#3730a3">Puan ' + p.puan + '/100</span>' : '') + (p.rozet ? ' <span class="rozet" style="background:#fef3c7;color:#92400e">★ ' + hx(p.rozet) + '</span>' : '') +
            (sv ? ' <span class="rozet">' + sv + '</span>' : '') + (p.ogretmen_notu ? '<p>' + hx(p.ogretmen_notu) + '</p>' : '') + '</div>' : '') +
        '</div></div></section>';
    }
    /* Proje sayfasındaki oynatıcı hazır olunca projeyi yükle */
    window.daBlokOynatHazir = function (api) {
      var id = S.projeSayfa; if (!id) return;
      rpc('ogr_proje_indir', { p_token: S.token, p_proje_id: id }).then(function (r) {
        if (r.error || !r.data || !r.data.icerik_b64 || S.projeSayfa !== id) return;
        try { api.ac(decodeURIComponent(escape(atob(r.data.icerik_b64)))); } catch (e) {}
      }, function () {});
    };
    /* .sb3 proje sayfasında gerçek Scratch oynatıcısı (scratch3/index.html?oynat=1) hazır olunca projeyi yükle.
       Öğretmen öğrenci görünümündeyse ScDeg ile sistemin değerlendirmesi de gösterilir (kaydetmez). */
    window.daScratch3OynatHazir = function (api) {
      var id = S.projeSayfa; if (!id) return;
      rpc('ogr_proje_indir', { p_token: S.token, p_proje_id: id }).then(function (r) {
        if (r.error || !r.data || !r.data.icerik_b64 || S.projeSayfa !== id) return;
        var s = atob(r.data.icerik_b64), u = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
        return api.ac(u.buffer).then(function () {
          var kutu = document.getElementById('sc3-deg'); if (!kutu || !window.ScDeg) return;
          var a = window.ScDeg.analiz(api.json());
          kutu.innerHTML = '<b>Sistemin değerlendirmesi: ' + a.toplam + '/100 · ' + hx(a.turAd) + '</b>' +
            '<ul>' + a.senaryo.slice(0, 6).map(function (c) { return '<li>' + hx(c) + '</li>'; }).join('') + '</ul>' +
            '<p class="note">' + a.olcut.map(function (o) { return hx(o.ad.split(' (')[0]) + ' ' + o.puan + '/' + o.en; }).join(' · ') + '</p>' +
            '<p class="note">Kaydetmek için Sınıf sayfası → Projeler → ▶ Oynat ve Değerlendir.</p>';
        });
      }).catch(function (er) {
        var kutu = document.getElementById('sc3-deg'), sah = document.querySelector('.sc-oyna-sc3');
        var m = '<p class="note" role="alert">Proje oynatıcıya yüklenemedi. Sayfayı yenileyip yeniden dene. (' + hx(String((er && er.message) || er).slice(0, 160)) + ')</p>';
        if (kutu) kutu.innerHTML = m; else if (sah) sah.insertAdjacentHTML('afterend', m);
      });
    };
    /* Talimat ve notlar: proje içeriği aynen kalır, yalnız özet güncellenir (ogr_proje_kaydet, aynı proje) */
    function projeNotKaydet(id, dug) {
      var p = (S.profil.projeler || []).find(function (x) { return x.id === id; }); if (!p) return;
      var d = document.getElementById('sc-not-durum');
      var yeni = { talimat: (document.getElementById('sc-talimat').value || '').trim().slice(0, 1000), notlar: (document.getElementById('sc-notlar').value || '').trim().slice(0, 1000) }, oz;
      dug.disabled = true; if (d) d.textContent = 'Kaydediliyor…';
      /* Ortak projede arkadaşı bu arada kaydetmiş olabilir: içerik ve özet en son hâlinden alınır, yalnız iki yazı değişir */
      Promise.resolve(rpc('ogr_proje_indir', { p_token: S.token, p_proje_id: id })).then(function (r) {
        if (r.error) throw r.error;
        var son = r.data || {}, o0 = p.ozet || {}, o1 = son.ozet || {}, b64 = son.icerik_b64;
        if (['talimat', 'notlar'].some(function (k) { return (o0[k] || '') !== (o1[k] || '') && (o1[k] || '') !== yeni[k]; })) {
          p.ozet = o1; throw new Error('Arkadaşın bu yazıları az önce değiştirmiş: “' + [o1.talimat, o1.notlar].filter(Boolean).join(' / ').slice(0, 300) + '”. Kaydet\'e yeniden basarsan seninki geçerli olur.');
        }
        oz = Object.assign({}, o1, yeni);
        if (S.devam && S.devam.id === id && S.devam.surum === son.surum) p._devam = true;
        return rpc('ogr_proje_kaydet', { p_token: S.token, p_oturum_kod: p.oturum_kod || null, p_baslik: p.baslik, p_dosya_adi: p.dosya_adi || null,
          p_tur: son.tur || p.tur || 'sb3', p_boyut: son.boyut || 0, p_ozet: Object.assign({ _surum: son.surum }, oz), p_icerik_b64: b64 || null, p_link: p.link || null, p_proje_id: id });
      }).then(function (r) {
        if (r.error) throw r.error;
        if (p._devam) { S.devam.surum = r.data && r.data.surum; delete p._devam; }
        p.ozet = oz; dug.disabled = false; if (d) d.textContent = 'Kaydedildi ✓';
      }).catch(function (er) { dug.disabled = false; if (d) d.textContent = hataMetni(er); });
    }

    /* Çalışma kâğıtları (97, 6.88): js/kagit-portfolyo.js */
    var KP = daKagitPortfolyo({ rpc: rpc, kim: function () { return S.gorunum || S.token; }, token: function () { return S.token; }, gorunum: function () { return S.gorunum; }, yenile: function () { if (S.profil && (S.sekme === 'projeler' || S.sekme === 'dersler')) ciz(); } });
    function sekmeProjeler(P) { var k = KP.html(), p = projelerHtml(P); return (P.projeler || []).length ? p + k : k + p; }
    function projelerHtml(P) {
      var liste = P.projeler || [];
      if (!liste.length) {
        return '<section class="pkart"><h2>Portfolyo Galerim</h2>' +
          '<p class="pbos">Henüz kayıtlı projen yok. “Scratch Atölyesi” sekmesinden ilk projeni yapıp kaydedebilirsin!</p>' +
          '<button class="btn primary" type="button" data-a="sekme" data-s="atolye">Scratch Atölyesine Git</button></section>';
      }
      var kartlar = liste.map(function (p) {
        var oz = p.ozet || {};
        var sv = p.seviye === 3 ? '<span class="rozet ok">Biliyor ✓</span>'
          : p.seviye === 2 ? '<span class="rozet bek">Kısmen</span>'
          : p.seviye === 1 ? '<span class="rozet red">Geliştirilmeli</span>' : '';
        var roz = p.rozet ? '<span class="rozet" style="background:#fef3c7;color:#92400e">★ ' + hx(p.rozet) + '</span>' : '';
        var stats = '';
        if (oz.blok || oz.kukla) {
          stats = '<div class="pr-meta">' +
            '<span class="pr-stat">' + daSg('kisi') + (oz.kukla || 0) + ' kukla</span>' +
            '<span class="pr-stat">' + daSg('resim') + (oz.dekor || 0) + ' dekor</span>' +
            '<span class="pr-stat">' + daSg('blok') + (oz.blok || 0) + ' blok</span>' +
            (oz.degisken ? '<span class="pr-stat">' + daSg('sayi') + oz.degisken + ' değişken</span>' : '') +
            '</div>';
        }
        return '<article class="pr-card">' +
          '<div class="pr-meta">' +
            ((p.ozet || {}).ek_ogrenme ? '<span class="rozet ek">Ek öğrenme</span>' : p.oturum_no ? '<span class="rozet">Oturum ' + p.oturum_no + '</span>' : '<span class="rozet">Serbest</span>') +
            '<span class="pr-stat">' + hx(blokMu(p) ? 'BLOK' : (p.tur || 'sb3').toUpperCase()) + (p.boyut ? ' · ' + boyutYaz(p.boyut) : '') + '</span>' +
            sv + roz +
          '</div>' +
          '<h3>' + hx(p.baslik) + '</h3>' +
          '<small style="color:var(--mut,#667)">' + trTarih(p.olusturma) + (p.dosya_adi ? ' · ' + hx(p.dosya_adi) : '') + '</small>' +
          stats +
          (p.puan != null ? '<div class="pr-not"><b>Puan:</b> ' + p.puan + '/100</div>' : '') +
          (p.ogretmen_notu ? '<div class="pr-not"><b>Öğretmen notu:</b> ' + hx(p.ogretmen_notu) + '</div>' : '') +
          ortakKutu(p) +
          '<div class="pr-act">' +
            (p.tur === 'tinkercad' && p.link
              ? (scratchEditorLink(p.link)
                  ? '<a class="btn primary" href="' + hx(scratchEditorLink(p.link)) + '" target="_blank" rel="noopener">▶ Devam et ↗</a>'
                  : '') +
                '<a class="btn' + (scratchEditorLink(p.link) ? '' : ' primary') + '" href="' + hx(p.link) + '" target="_blank" rel="noopener">Projeyi Aç ↗</a>'
              : (p.tur === 'sb3' || !p.tur || blokMu(p) ? '<button class="btn primary" type="button" data-a="pr-devam" data-id="' + p.id + '">▶ Devam et</button>' : '') +
                (scratchMi(p) ? '<button class="btn" type="button" data-a="sc-proje" data-id="' + p.id + '">Proje sayfası</button>' : '<button class="btn" type="button" data-a="pr-incele" data-id="' + p.id + '">İncele / Çalıştır</button>') +
                '<button class="btn" type="button" data-a="pr-indir" data-id="' + p.id + '">' + daSg('indir') + 'İndir</button>') +
            silDugme(p) +
          '</div>' +
        '</article>';
      }).join('');

      return '<section class="pkart">' +
        '<div class="pbas"><h2>Portfolyo Galerim (' + liste.length + ' proje)</h2><span style="flex:1"></span>' +
        '<button class="btn primary" type="button" data-a="sekme" data-s="atolye">+ Yeni Proje Yükle</button></div>' +
        (S.mesaj ? '<p class="hmsg">' + hx(S.mesaj) + '</p>' : '') +
        '<div class="pr-grid">' + kartlar + '</div>' +
        '</section>';
    }

    function modalHtml() {
      if (!S.modal) return '';
      var m = S.modal, oz = m.ozet || {};
      var kuklalar = (oz.adlar || []).length
        ? '<p><b>Kuklalar:</b> ' + oz.adlar.map(function (x) { return '<span class="pr-stat">' + hx(x) + '</span>'; }).join(' ') + '</p>'
        : '';
      var degler = (oz.degisken_adlari || []).length
        ? '<p><b>Değişkenler:</b> ' + oz.degisken_adlari.map(function (x) { return '<span class="pr-stat">' + hx(x) + '</span>'; }).join(' ') + '</p>'
        : '';
      return '<div class="sb3-modal" id="sb3-modal"><div class="sb3-box">' +
        '<div class="pbas"><h2 style="margin:0">' + hx(m.baslik) + '</h2><span style="flex:1"></span>' +
        '<button class="btn" type="button" data-a="modal-kapat">Kapat ✕</button></div>' +
        '<p class="note">' + hx(m.dosya_adi || '') + (m.boyut ? ' · ' + boyutYaz(m.boyut) : '') + '</p>' +
        '<div class="psay">' +
          '<div><b>' + (oz.kukla || 0) + '</b>kukla</div>' +
          '<div><b>' + (oz.dekor || 0) + '</b>dekor</div>' +
          '<div><b>' + (oz.blok || 0) + '</b>kod bloğu</div>' +
          '<div><b>' + (oz.degisken || 0) + '</b>değişken</div>' +
        '</div>' +
        kuklalar + degler +
        (blokMu(m)
          ? '<div class="ilerleme" style="margin-top:14px"><b>Projeyi oynatmak veya geliştirmek için</b> <b>▶ Devam et</b>e bas; proje Scratch Atölyesi sekmesinde açılır.</div>' +
            '<div class="ad-duzen" style="margin-top:14px">' +
              '<button class="btn primary" type="button" data-a="pr-devam" data-id="' + m.id + '">▶ Devam et</button>' +
              '<button class="btn" type="button" data-a="pr-indir" data-id="' + m.id + '">' + daSg('indir') + 'Dosyayı İndir (.blok)</button>' +
            '</div>'
          : '<div class="ilerleme" style="margin-top:14px"><b>Projeyi canlı oynatmak veya geliştirmek için:</b><br>' +
            '1) Aşağıdaki <b>Dosyayı İndir (.sb3)</b> düğmesine bas.<br>' +
            '2) <a href="https://scratch.mit.edu/projects/editor/" target="_blank" rel="noopener">Scratch sitesinde ↗</a> <b>Dosya → Bilgisayarından Yükle</b> seçerek indirilen dosyayı aç ve yeşil bayrağa bas!</div>' +
            '<div class="ad-duzen" style="margin-top:14px">' +
              '<button class="btn" type="button" data-a="pr-indir" data-id="' + m.id + '">' + daSg('indir') + 'Dosyayı İndir (.sb3)</button>' +
              ((m.tur === 'sb3' || !m.tur) ? '<button class="btn primary" type="button" data-a="pr-devam" data-id="' + m.id + '">▶ Devam et</button>' : '') +
              '<button class="btn" type="button" data-a="modal-atolye">Scratch Atölyesine Git</button>' +
            '</div>') +
      '</div></div>';
    }

    function sekmeHesaplar(P) {
      var h = P.hesap || {};
      var scK = h.scratch_kullanici || '';
      var scS = h.scratch_sifre || '';
      var subeTk = (P.sube && P.sube.tinkercad_sinif_kodu) || '';
      var tkKod = h.tinkercad_sinif_kodu || subeTk || '';
      var tkKendiKod = h.tinkercad_kendi_kodu || '';
      var tkTakma = h.tinkercad_takma_ad || '';
      var tkEp = h.tinkercad_eposta || '';
      var tkS = h.tinkercad_sifre || '';
      var tkTemiz = tkKod.replace(/[^A-Za-z0-9]/g, '');

      var scMask = scS ? (S.gosterSc ? hx(scS) : '••••••••') : '<span class="pbos">Kayıtlı değil</span>';
      var tkMask = tkS ? (S.gosterTk ? hx(tkS) : '••••••••') : '<span class="pbos">Kayıtlı değil</span>';

      return '<section class="pkart">' +
        '<h2>' + daSg('anahtar') + 'Scratch &amp; Tinkercad Giriş Bilgilerim</h2>' +
        '<p class="note">Scratch ve Tinkercad kullanıcı adı, takma ad ve şifrelerini buraya kaydet; unuttuğunda tek tıkla bakıp kopyalayabilir, doğrudan giriş ekranına gidebilirsin.</p>' +
        (S.hata ? '<p class="hmsg hata">' + hx(S.hata) + '</p>' : '') +
        (S.mesaj ? '<p class="hmsg">' + hx(S.mesaj) + '</p>' : '') +

        '<div class="hesap-grid">' +
          '<article class="hesap-kart sc">' +
            '<div class="hesap-bas"><h3>' + daSg('blok') + 'Scratch Hesabım</h3>' +
              (scK ? '<span class="rozet ok">Kayıtlı ✓</span>' : '<span class="rozet bek">Henüz kayıtlı değil</span>') + '</div>' +
            '<div class="hesap-satir"><span>Kullanıcı Adı:</span><b>' + (scK ? hx(scK) : '<span class="pbos">Aşağıdan ekle</span>') + '</b>' +
              (scK ? '<button class="btn" type="button" data-a="kopya-metin" data-val="' + hx(scK) + '" data-etiket="Scratch kullanıcı adın">' + daSg('kopya') + 'Kopyala</button>' : '') + '</div>' +
            '<div class="hesap-satir"><span>Şifre:</span><b class="sifre-kod">' + scMask + '</b>' +
              (scS ? '<button class="btn" type="button" data-a="sc-goster">' + (S.gosterSc ? daSg('gozkapa') + 'Gizle' : daSg('goz') + 'Göster') + '</button> ' +
                     '<button class="btn" type="button" data-a="kopya-metin" data-val="' + hx(scS) + '" data-etiket="Scratch şifren">' + daSg('kopya') + 'Kopyala</button>' : '') + '</div>' +
            '<div class="hesap-act">' +
              '<button class="btn primary" type="button" data-a="sekme" data-s="atolye">' + daSg('ac') + 'Tek Tıkla Sitede Scratch Aç (Şifresiz)</button>' +
              '<button class="btn" type="button" data-a="sc-hizli">' + daSg('dunya') + 'scratch.mit.edu profilimi aç ↗</button>' +
            '</div>' +
            '<p class="note" style="margin:6px 0 0">Düğmeye basınca yeni sekmede kendi Scratch profilin açılır ve kullanıcı adın kopyalanır. Giriş yapmamışsan sağ üstteki <b>Giriş Yap</b>a bas, kullanıcı adını yapıştır (Ctrl+V), şifreni buradan bakıp yaz. Scratch, başka bir sitenin seni kendiliğinden içeri almasına izin vermez; bu yüzden şifreyi bir kez senin yazman gerekir.</p>' +
          '</article>' +

          '<article class="hesap-kart tk">' +
            '<div class="hesap-bas"><h3>' + daSg('kup') + 'Tinkercad Hesabım</h3>' +
              ((tkKod || tkEp) ? '<span class="rozet ok">Hazır ✓</span>' : '<span class="rozet bek">Henüz kayıtlı değil</span>') + '</div>' +
            '<div class="hesap-satir"><span>Sınıf Kodu:</span><b>' + (tkKod ? '<code>' + hx(tkKod) + '</code>' : '<span class="pbos">Kayıtlı değil</span>') + '</b>' +
              (subeTk && !tkKendiKod ? '<small class="rozet" title="Öğretmenin şubeye tanımladı">Şubeden otomatik ✓</small>' : '') +
              (tkKod ? '<button class="btn" type="button" data-a="kopya-metin" data-val="' + hx(tkKod) + '" data-etiket="Tinkercad sınıf kodu">' + daSg('kopya') + 'Kopyala</button>' : '') + '</div>' +
            '<div class="hesap-satir"><span>Takma Ad (Nickname):</span><b>' + (tkTakma ? hx(tkTakma) : '<span class="pbos">Aşağıdan ekle</span>') + '</b>' +
              (tkTakma ? '<button class="btn" type="button" data-a="kopya-metin" data-val="' + hx(tkTakma) + '" data-etiket="Tinkercad takma adın">' + daSg('kopya') + 'Kopyala</button>' : '') + '</div>' +
            (tkEp || tkS
              ? '<div class="hesap-satir"><span>E-posta:</span><b>' + (tkEp ? hx(tkEp) : '<span class="pbos">—</span>') + '</b>' +
                  (tkEp ? '<button class="btn" type="button" data-a="kopya-metin" data-val="' + hx(tkEp) + '" data-etiket="Tinkercad e-postan">' + daSg('kopya') + 'Kopyala</button>' : '') + '</div>' +
                '<div class="hesap-satir"><span>Şifre:</span><b class="sifre-kod">' + tkMask + '</b>' +
                  (tkS ? '<button class="btn" type="button" data-a="tk-goster">' + (S.gosterTk ? daSg('gozkapa') + 'Gizle' : daSg('goz') + 'Göster') + '</button> ' +
                         '<button class="btn" type="button" data-a="kopya-metin" data-val="' + hx(tkS) + '" data-etiket="Tinkercad şifren">' + daSg('kopya') + 'Kopyala</button>' : '') + '</div>'
              : '') +
            '<div class="hesap-act">' +
              '<button class="btn primary" type="button" data-a="tk-hizli">' +
                (tkTemiz ? daSg('ac') + 'Tek Tıkla Tinkercad Sınıfıma Gir ↗' : daSg('ac') + 'Tinkercad Girişini Aç ↗') +
              '</button>' +
            '</div>' +
            '<p class="note" style="margin:6px 0 0">' + (tkTemiz
              ? 'Bastığında takma adın otomatik kopyalanır ve doğrudan sınıfının <code>tinkercad.com/joinclass</code> ekranı açılır — Ctrl+V yapıp tek tıkla gir!'
              : 'Öğretmenin verdiği Tinkercad Sınıf Kodunu ve Takma Adını aşağıya kaydedince tek tıkla doğrudan sınıfına girebilirsin.') + '</p>' +
          '</article>' +
        '</div>' +
      '</section>' +

      '<section class="pkart">' +
        '<h2>' + daSg('kalem') + 'Giriş Bilgilerimi Kaydet / Güncelle</h2>' +
        '<form id="og-hesap-form" class="ogr-form-kutu" style="margin:8px 0 0">' +
          '<b style="font-size:14.5px;color:var(--ink)">' + daSg('blok') + 'Scratch (scratch.mit.edu)</b>' +
          '<div class="ogr-grid" style="margin-top:8px">' +
            '<label>Scratch Kullanıcı Adı<input type="text" id="hs-sc-k" maxlength="80" value="' + hx(scK) + '" placeholder="Örn. mert_kodcu4b"></label>' +
            '<label>Scratch Şifresi<input type="text" id="hs-sc-s" maxlength="120" value="' + hx(scS) + '" placeholder="Unuttuğunda buradan bakabilirsin"></label>' +
          '</div>' +
          '<b style="display:block;margin-top:14px;font-size:14.5px;color:var(--ink)">' + daSg('kup') + 'Tinkercad (3D Tasarım &amp; Devreler)</b>' +
          '<div class="ogr-grid" style="margin-top:8px">' +
            '<label>Tinkercad Sınıf Kodu' + (subeTk ? ' <small class="pbos">(boş bırakırsan şubenin kodu ' + hx(subeTk) + ' kullanılır)</small>' : '') +
              '<input type="text" id="hs-tk-kod" maxlength="40" value="' + hx(tkKendiKod) + '" placeholder="' + hx(subeTk || 'Örn. ABCD-1234-EFGH') + '"></label>' +
            '<label>Tinkercad Takma Adı (Nickname)<input type="text" id="hs-tk-takma" maxlength="80" value="' + hx(tkTakma) + '" placeholder="Örn. mert4b"></label>' +
          '</div>' +
          '<details style="margin-top:10px"><summary style="cursor:pointer;font-size:13.5px;color:var(--marka-y);font-weight:600">E-posta ile Tinkercad hesabı kullanıyorsan (isteğe bağlı)</summary>' +
            '<div class="ogr-grid" style="margin-top:8px">' +
              '<label>Tinkercad E-posta<input type="email" id="hs-tk-ep" maxlength="120" value="' + hx(tkEp) + '" placeholder="ornek@mail.com"></label>' +
              '<label>Tinkercad Şifresi<input type="text" id="hs-tk-s" maxlength="120" value="' + hx(tkS) + '" placeholder="İsteğe bağlı"></label>' +
            '</div>' +
          '</details>' +
          '<div class="ad-duzen" style="margin-top:14px">' +
            '<button class="btn primary" id="hs-kaydet-btn" type="submit">' + daSg('kaydet') + 'Giriş Bilgilerimi Kaydet</button>' +
          '</div>' +
        '</form>' +
        '<p class="kvkk" style="margin-top:12px"><b>Güvenlik Notu:</b> Kaydettiğin bilgileri yalnızca senin PIN kodunla açılan kendi profilin ve kendi öğretmenin görebilir. Buraya yalnızca Scratch ve Tinkercad şifreni yaz; e-postanın ya da başka bir hesabın şifresini yazma. PIN kodunu kimseyle paylaşma. Tarayıcı güvenliği gereği başka sitelere otomatik şifre yazılamaz; bu yüzden düğmeler bilgini kopyalayıp doğru sayfayı yeni sekmede açar.</p>' +
      '</section>';
    }

    /* Öğretmenin girdiği Tinkercad sınıf kodu ve kullanıcı adı: profilin üstünde, kopyalanıp tek tıkla girilir */
    function tinkercadKart(P) {
      if (!daModulAcik(S.moduller, 'ogrenci_hesap')) return '';
      var hs = P.hesap || {}, kod = hs.tinkercad_sinif_kodu || (P.sube && P.sube.tinkercad_sinif_kodu) || '', ad = hs.tinkercad_takma_ad || '';
      if (!kod && !ad) return '';
      return '<div class="tk-kart">' +
        '<b class="tk-bas">' + daSg('kup') + 'Tinkercad sınıfım</b>' +
        '<span class="tk-alan">Sınıf kodu: ' + (kod ? '<code>' + hx(kod) + '</code> <button class="btn" type="button" data-a="kopya-metin" data-val="' + hx(kod) + '" data-etiket="Tinkercad sınıf kodu">Kopyala</button>' : '<span class="pbos">öğretmenin henüz girmedi</span>') + '</span>' +
        '<span class="tk-alan">Kullanıcı adım: ' + (ad ? '<code>' + hx(ad) + '</code> <button class="btn" type="button" data-a="kopya-metin" data-val="' + hx(ad) + '" data-etiket="Tinkercad kullanıcı adın">Kopyala</button>' : '<span class="pbos">öğretmenin henüz girmedi</span>') + '</span>' +
        (kod ? '<button class="btn primary" type="button" data-a="tk-hizli">Tinkercad\'e gir ↗</button>' : '') +
        '<small class="tk-not">Tinkercad\'e gir düğmesi sınıfının giriş ekranını açar ve kullanıcı adını kopyalar; açılan kutuya yapıştırman yeter.</small>' +
      '</div>';
    }

    function profilHtml() {
      var P = S.profil;
      var yk = P.yoklama || {}, kz = P.kazanim || {}, pr = P.projeler || [], hs = P.hesap || {};
      var rozetSayi = pr.filter(function (x) { return !!x.rozet; }).length;
      var yuzY = yk.yuzde, yuzK = kz.yuzde;
      var tkVar = !!((hs.tinkercad_sinif_kodu || (P.sube && P.sube.tinkercad_sinif_kodu) || hs.tinkercad_eposta));

      var ogrEk = [];
      if (P.ogrenci.onceki_bilgiler) ogrEk.push('<span class="pr-stat">' + daSg('hedef') + 'Ön bilgi: ' + hx(P.ogrenci.onceki_bilgiler) + '</span>');
      if (P.ogrenci.yarismalar) ogrEk.push('<span class="pr-stat" style="background:#fef3c7;color:#92400e">' + daSg('kupa') + 'Yarışmalarım: ' + hx(P.ogrenci.yarismalar) + '</span>');

      if ((S.sekme === 'mesaj' && !daModulAcik(S.moduller, 'mesaj')) || (S.sekme === 'hesaplar' && !daModulAcik(S.moduller, 'ogrenci_hesap')) || ((S.sekme === 'projeler' || S.sekme === 'scratch') && !daModulAcik(S.moduller, 'portfolyo'))) S.sekme = 'dersler';
      if (S.sekme === 'odev' && (!daModulAcik(S.moduller, 'odev') || S.gorunum)) S.sekme = 'dersler';
      if (S.sekme === 'arkadas' && (!daModulAcik(S.moduller, 'arkadas_mesaj') || S.gorunum)) S.sekme = 'dersler';
      var sKim = S.gorunum || S.token;
      if (typeof daSertifika === 'object' && S.srt.kim !== sKim) { S.srt = { kim: sKim, yuklendi: false, l: [], acik: -1 }; setTimeout(sertifikaGetir, 0); }
      if (S.sekme === 'sertifika' && (typeof daSertifika !== 'object' || (S.srt.yuklendi && !S.srt.l.length))) S.sekme = 'dersler';
      /* Karne kutuları ve kısayollar yalnız ilk sekmede: öbür sekmelerde öğrenci doğrudan içeriği görsün (6.48) */
      var kisa = S.sekme !== 'dersler';
      var baslik = '<section class="pkart' + (kisa ? ' pr-kisa' : '') + '">' +
        '<div class="pbas">' +
          '<div>' + (kisa ? '' : (S.gorunum
            ? (yk.bugun_giris ? '<span class="rozet ok">Bugün giriş yaptı ✓</span>' : '<span class="rozet">Bugün henüz giriş yapmadı</span>')
            : '<span class="rozet ok">Derste Giriş Yapıldı ✓</span>') +
          (P.ogrenci.yas != null ? ' <span class="rozet">' + P.ogrenci.yas + ' yaş</span>' : '')) +
          '<h1 style="margin:' + (kisa ? '0' : '6px') + ' 0 2px">' + hx(P.ogrenci.gorunen_ad) + ' <small style="font-size:15px;color:var(--mut,#667)">(' + hx(P.ogrenci.etiket) + ')</small></h1>' +
          '<p class="note" style="margin:0">' + hx(P.sube.kurum_ad ? P.sube.kurum_ad + ' · ' : '') + hx(P.sube.ad) + ' · ' + hx(P.ders.ad) + '</p>' +
          (ogrEk.length && !kisa ? '<div class="pr-meta" style="margin-top:8px">' + ogrEk.join('') + '</div>' : '') + '</div>' +
          '<span style="flex:1"></span>' +
          (haftaKonu(P) ? '<a class="btn primary" href="' + daSayfa(haftaKonu(P).kod) + '" title="' + hx(haftaKonu(P).baslik) + '">Bu Haftanın Dersi (Oturum ' + haftaKonu(P).no + ')</a>' : '') +
          (!kisa && daModulAcik(S.moduller, 'mesaj') ? '<button class="btn msj-bas" type="button" data-a="sekme" data-s="mesaj" data-kaydir="1">' + daSg('mesaj') + 'Öğretmenime Yaz' + msjRozetHtml() + '</button>' : '') +
          (tkVar && !kisa && !tinkercadKart(P) ? '<button class="btn" type="button" data-a="tk-hizli">' + daSg('kup') + 'Tinkercad’e Gir ↗</button>' : '') +
          (kisa ? '' : '<button class="btn" type="button" data-a="cikis">Çıkış Yap</button>') +
        '</div>' +
        (kisa ? '' : '<div class="psay" style="margin-top:14px">' +
          '<div><b>' + (yuzY === null ? '—' : yuzY + '%') + '</b>Derse Katılım' +
            (yk.toplam ? ' <small>(' + yk.katildigi + '/' + yk.toplam + ' ders)</small>' : ' <small>(henüz yoklama yok)</small>') +
            (yuzY !== null ? '<div class="og-bar' + barCls(yuzY) + '"><span style="width:' + yuzY + '%"></span></div>' : '') +
          '</div>' +
          '<div><b>' + (yuzK === null ? '—' : yuzK + '%') + '</b>Konu Hakimiyeti' +
            (kz.degerlendirilen ? ' <small>(' + kz.biliyor + ' biliyor · ' + kz.kismen + ' kısmen)</small>' : ' <small>(değerlendirme bekleniyor)</small>') +
            (yuzK !== null ? '<div class="og-bar' + barCls(yuzK) + '"><span style="width:' + yuzK + '%"></span></div>' : '') +
          '</div>' +
          '<div><b>' + pr.length + '</b>Portfolyo Projesi <small>' + (rozetSayi ? '★ ' + rozetSayi + ' rozet' : 'ilk projeni ekle!') + '</small></div>' +
        '</div>') +
        (kisa && S.sekme !== 'hesaplar' ? '' : tinkercadKart(P)) +
      '</section>';

      var sekmeler = '<div class="psekme">' +
        [['dersler', daSg('ders') + 'Ders & Konu Takibim'], ['odev', daSg('odev') + 'Ödevlerim'], ['mesaj', daSg('mesaj') + 'Öğretmenime Yaz' + msjRozetHtml()], ['arkadas', daSg('ekip') + 'Sınıf Arkadaşlarım' + arkRozetHtml()], ['atolye', daSg('blok') + 'Scratch Atölyesi & Yükle'], ['scratch', daSg('etkinlik') + 'Scratch Sayfam'], ['projeler', daSg('kupa') + 'Portfolyo Galerim (' + (pr.length + KP.sayi()) + ')'], ['sertifika', daSg('hedef') + 'Belgelerim (' + S.srt.l.length + ')'], ['hesaplar', daSg('anahtar') + 'Hesaplarım'], ['profil', daSg('kisi') + 'Profilim']].filter(function (t) {
          if (t[0] === 'mesaj') return daModulAcik(S.moduller, 'mesaj');
          if (t[0] === 'sertifika') return S.srt.l.length > 0;
          if (t[0] === 'arkadas') return daModulAcik(S.moduller, 'arkadas_mesaj') && !S.gorunum && !S.ark.yok;
          if (t[0] === 'odev') return daModulAcik(S.moduller, 'odev') && !S.gorunum;
          if (t[0] === 'hesaplar') return daModulAcik(S.moduller, 'ogrenci_hesap');
          if (t[0] === 'projeler' || t[0] === 'scratch') return daModulAcik(S.moduller, 'portfolyo');
          return true;
        }).map(function (t) {
          return '<button type="button" class="' + (S.sekme === t[0] ? 'on' : '') + '" data-a="sekme" data-s="' + t[0] + '">' + t[1] + '</button>';
        }).join('') + '</div>';

      var at = S.sekme === 'atolye' ? sekmeAtolye(P) : null;
      var icerik = S.sekme === 'odev' ? sekmeOdev(P) : S.sekme === 'atolye' ? at.alt : S.sekme === 'projeler' ? sekmeProjeler(P) : S.sekme === 'scratch' ? sekmeScratch(P) : S.sekme === 'hesaplar' ? sekmeHesaplar(P) : S.sekme === 'profil' ? sekmeProfil() : S.sekme === 'sertifika' ? sekmeSertifika() : S.sekme === 'mesaj' ? sekmeMesaj(P) : S.sekme === 'arkadas' ? sekmeArkadas() : sekmeDersler(P);
      return (at ? at.ust : '') + baslik + sekmeler + icerik + modalHtml();
    }

    /* ---- Gömülü Scratch atölyesi (blok.html, aynı site) ---- */
    function blokMu(p) { return !!p && p.tur === 'diger' && (/\.blok$/i.test(p.dosya_adi || '') || (p.ozet && p.ozet.uygulama === 'blok')); }
    function blokApi() {
      var f = document.getElementById('blok-frame');
      try { return f && f.contentWindow && f.contentWindow.BlokAtolye || null; } catch (e) { return null; }
    }
    function blokSakla() { var api = blokApi(); if (api && api.sakla) { try { api.sakla(); } catch (e) {} } }
    /* Atölyedeki "Portfolyoma Kaydet": proje JSON olarak (.blok, tür "diger") ogr_proje_kaydet ile saklanır. */
    function blokKaydet(proje, ozet) {
      var guncelle = !!(S.devam && S.devam.blok);
      var baslik = guncelle ? S.devam.baslik : window.prompt('Proje başlığı (portfolyonda böyle görünür):', proje.ad && proje.ad !== 'Projem' ? proje.ad : '');
      if (baslik == null) return Promise.resolve('Kaydetmekten vazgeçildi.');
      baslik = String(baslik).trim().slice(0, 120);
      if (baslik.length < 2) return Promise.reject(new Error('Proje başlığı en az 2 harf olmalı.'));
      var json = JSON.stringify(proje);
      var b64 = btoa(unescape(encodeURIComponent(json)));
      var boyut = new Blob([json]).size;
      if (boyut > MAX_BOYUT) return Promise.reject(new Error('Proje 4 MB sınırını aşıyor; büyük resimleri silip tekrar dene.'));
      var dosyaAdi = baslik.replace(/[\\/:*?"<>|]+/g, ' ').trim().slice(0, 60) + '.blok';
      /* Önceki talimat/notlar korunur; kapak resmi eklenir; Kodlama dersi olmayan öğrencide "Ek öğrenme" */
      var eskiOz = guncelle ? (((S.profil.projeler || []).find(function (x) { return x.id === S.devam.id; }) || {}).ozet || {}) : {};
      ozet = Object.assign({}, ozet || {});
      ['talimat', 'notlar', 'ek_ogrenme'].forEach(function (k) { if (eskiOz[k] != null) ozet[k] = eskiOz[k]; });
      var ek = !kodlamaDersi(S.profil);
      if (ek) ozet.ek_ogrenme = true;
      var api0 = blokApi(), kp = api0 && api0.kapak ? api0.kapak() : null;
      if (kp && kp.length < 60000) ozet.kapak = kp;
      return projeKaydet({
        p_token: S.token, p_oturum_kod: ek ? null : (S.oturumKod || null), p_baslik: baslik, p_dosya_adi: dosyaAdi,
        p_tur: 'diger', p_boyut: boyut, p_ozet: ozet, p_icerik_b64: b64, p_link: null,
        p_proje_id: guncelle ? S.devam.id : null
      }).then(function (r) {
        if (r.error) throw new Error(hataMetni(r.error));
        if (r.kopya) { baslik = r.kopya; guncelle = false; }
        S.devam = { id: (r.data && r.data.id) || (S.devam && S.devam.id), baslik: baslik, blok: true, surum: r.data && r.data.surum };
        var api = blokApi(); if (api) api.portfolyo(blokKaydet, 'Üstüne Kaydet');
        /* Galeri sayısı güncellensin; atölye açıkken sayfa yeniden çizilmez. */
        rpc('ogr_profil', { p_token: S.token }).then(function (q) { if (!q.error && q.data) { S.profil = q.data; daOrtakBirlestir(S.profil, S.ort); } });
        return (guncelle ? '“' + baslik + '” üstüne kaydedildi ✓' : '“' + baslik + '” portfolyona kaydedildi ✓') + (ek ? ' (Ek öğrenme)' : '');
      });
    }
    /* Gerçek Scratch (scratch3/): proje .sb3 olarak ogr_proje_kaydet ile saklanır.
       Otomatik kayıt (6.85): öğrenci bir şey değiştirince 5 saniyede bir portfolyoya yazılır. Yalnız değiştiyse gider, bir kayıt bitmeden
       öbürü başlamaz. Kaydın kopyası bellekte de durur (S.sc3Yedek): sayfa yeniden çizilince iframe yeniden yüklenir, proje oradan açılır. */
    var SK = { is: null, no: 1, kimlik: {}, sonra: 0, metin: '', durum: '', hata: false, cakisma: false, deneme: 0 }; // no: açık projenin sırası, kimlik[no]: portfolyodaki kaydı
    var SC3_ARA = 5000;
    function sc3Api() {
      var f = document.getElementById('sc3-frame');
      try { return (f && f.contentWindow && f.contentWindow.Scratch3Api) || null; } catch (e) { return null; }
    }
    function blobBuf(blob) {
      if (blob.arrayBuffer) return blob.arrayBuffer();
      return new Promise(function (ok, red) { var fr = new FileReader(); fr.onload = function () { ok(fr.result); }; fr.onerror = red; fr.readAsArrayBuffer(blob); });
    }
    function sc3DurumHtml() {
      if (S.gorunum) return 'Öğrenci görünümü: kayıt kapalı.';
      if (SK.cakisma) return '<b class="sc3-kotu">Arkadaşın bu ortak projeyi değiştirdi, kayıt durdu.</b> <button class="hlink" type="button" data-a="sc3-kopya">Benimkini ayrı proje yap</button>';
      return SK.hata ? '<b class="sc3-kotu">' + hx(SK.durum) + '</b>' : hx(SK.durum || 'Çalışmaya başlayınca kendiliğinden kaydedilir.');
    }
    /* Konudan açılan Scratch'te konu başına en çok 5 proje, konudan bağımsız açılanda sınır yok (Fettah, 2026-12-30; veritabanında 92).
       Konu doluyken başlanan çalışma kaybolmasın diye konudan bağımsız kaydedilir ve öğrenciye söylenir. */
    var KONU_SINIR = 5;
    function sc3KonuBul(kod) { return ((S.profil && S.profil.kazanim && S.profil.kazanim.konular) || []).find(function (x) { return x.kod === kod; }); }
    function sc3KonuSay(kod) { return ((S.profil && S.profil.projeler) || []).filter(function (x) { return x.tur === 'sb3' && x.oturum_kod === kod && !x.sahip; }).length; }
    function sc3KonuHtml() {
      if (S.gorunum || !kodlamaDersi(S.profil)) return '';
      var acik = S.devam && S.devam.sc3, k = sc3KonuBul(S.scKonu), dolu = S.scDolu || (!acik && k && sc3KonuSay(k.kod) >= KONU_SINIR ? k.kod : '');
      if (dolu) return '<b class="sc3-dolu">' + (sc3KonuBul(dolu) ? 'Oturum ' + sc3KonuBul(dolu).no : 'Bu konu') + ': ' + KONU_SINIR + ' projen dolu.</b> Bu çalışma konudan bağımsız kaydedilir. <button class="hlink" type="button" data-a="sekme" data-s="projeler">Projelerimi aç</button>';
      return k ? 'Konu: Oturum ' + k.no + ' (' + sc3KonuSay(k.kod) + '/' + KONU_SINIR + ' proje)' : 'Konudan bağımsız';
    }
    function sc3KonuYaz() { Array.prototype.forEach.call(document.querySelectorAll('.sc3-konu'), function (d) { var h = sc3KonuHtml(); if (d.dataset.h !== h) { d.dataset.h = h; d.innerHTML = h; } }); }
    function sc3Durum(m, hata) {
      sc3KonuYaz();
      SK.durum = m || ''; SK.hata = !!hata;
      Array.prototype.forEach.call(document.querySelectorAll('.sc3-durum'), function (d) {
        d.setAttribute('aria-live', hata || SK.cakisma ? 'polite' : 'off'); // beş saniyede bir değişen yazı ekran okuyucuyu bölmesin
        d.innerHTML = sc3DurumHtml();
      });
    }
    function sc3Baslik(api) {
      var ad = (api.ad() || '').trim().replace(/^Scratch Projesi$/, '') || (S.devam && S.devam.sc3 ? S.devam.baslik : '') || S.sc3Ad || '';
      if (ad.length < 2) {
        var k = sc3KonuBul(S.scKonu);
        ad = k ? 'Oturum ' + k.no + ' · ' + k.baslik : 'Scratch projem';
      }
      return ad.slice(0, 120).trim();
    }
    /* Açık projeyle bağı koparır: sıradaki kayıt yeni proje olur */
    function sc3Birak() { SK.no++; S.sc3Yedek = null; S.sc3Ad = ''; S.sc3Kirli = false; SK.metin = ''; SK.cakisma = false; SK.sonra = 0; SK.deneme = 0; sc3Durum(''); }
    function sc3Degisti(api) { return api.degistiMi() || !!(S.devam && S.devam.sc3 && api.ad().trim().length > 1 && api.ad().trim().slice(0, 120).trim() !== S.devam.baslik); }
    function sc3Bekleyen() {
      var api = S.motor === 'scratch3' && !S.gorunum && S.sekme === 'atolye' && S.profil ? sc3Api() : null;
      return !!(api && api.vm() && api.anlik && !(api.mesgul && api.mesgul()) && !SK.cakisma && sc3Degisti(api));
    }
    /* Kayıtlar sıraya girer. Söz, dosya alınınca (gönderilmesi beklenmeden) döner: düzenleyici ondan sonra kapanabilir. */
    function sc3Yakala(elle) {
      var api = sc3Api(), no = SK.no, hedef = S.devam && S.devam.sc3 ? S.devam : null, ek = !kodlamaDersi(S.profil);
      if (!hedef && !SK.kimlik[no] && !ek && S.scKonu && sc3KonuSay(S.scKonu) >= KONU_SINIR) { S.scDolu = S.scKonu; S.scKonu = ''; }
      var baslik = sc3Baslik(api), oturum = S.scKonu;
      return api.anlik().then(function (a) {
        return blobBuf(a.blob).then(function (buf) {
          S.sc3Yedek = buf; S.sc3Kirli = true;
          var ayni = !elle && a.metin === SK.metin && hedef && hedef.baslik === baslik;
          if (ayni) { S.sc3Kirli = false; api.temizle(); return; }
          if (!api.ad().trim()) api.adYaz(baslik);
          var is = (SK.is || Promise.resolve()).then(function () { return sc3Gonder(api, buf, a.metin, no, hedef, baslik, ek, oturum, elle); });
          SK.is = is; is.then(function () { if (SK.is === is) SK.is = null; });
        });
      });
    }
    function sc3Gonder(api, buf, metin, no, hedef, baslik, ek, oturum, elle) {
      if (buf.byteLength > MAX_BOYUT) {
        try { api.degistir(); } catch (e) {}
        SK.sonra = Date.now() + 30000;
        sc3Durum('Proje 4 MB sınırını aştığı için kaydedilemiyor; büyük sesleri ya da resimleri sil.', true);
        return Promise.resolve();
      }
      if (!S.profil) return Promise.resolve();
      /* Kayıt hangi proje için alındıysa ona gider: öğrenci bu arada Dosya > Yeni dese de, ilk kayıt daha yeni bitmiş olsa da */
      var acik = hedef || SK.kimlik[no] || null, profil = S.profil;
      sc3Durum('Kaydediliyor…');
      return daSb3Incele(buf.slice(0)).then(function (oz) {
        if (oz && !oz.dekor) throw new Error('Proje boş görünüyor, üstüne yazılmadı.'); // her Scratch projesinde en az bir dekor olur
        var p = acik ? (profil.projeler || []).find(function (x) { return x.id === acik.id; }) || {} : {}, eskiOz = p.ozet || {};
        var ozet = Object.assign({}, oz || {}, { uygulama: 'scratch3' });
        ['talimat', 'notlar', 'ek_ogrenme'].forEach(function (k) { if (eskiOz[k] != null) ozet[k] = eskiOz[k]; });
        if (ek) ozet.ek_ogrenme = true;
        if (acik && acik.surum) ozet._surum = acik.surum;
        return Promise.resolve(rpc('ogr_proje_kaydet', {
          p_token: S.token, p_oturum_kod: ek ? null : (oturum || null), p_baslik: baslik,
          p_dosya_adi: baslik.replace(/[\\/:*?"<>|]+/g, ' ').trim().slice(0, 60) + '.sb3',
          p_tur: 'sb3', p_boyut: buf.byteLength, p_ozet: ozet, p_icerik_b64: bufB64(buf), p_link: null,
          p_proje_id: acik ? acik.id : null
        })).then(function (r) {
          if (r.error) throw r.error;
          delete ozet._surum;
          var yeni = !acik, d = r.data || {};
          if (acik) { acik.surum = d.surum; acik.baslik = baslik; p.baslik = baslik; p.ozet = ozet; p.boyut = buf.byteLength; p.surum = d.surum; }
          if (yeni) SK.kimlik[no] = { id: d.id, baslik: baslik, sc3: true, surum: d.surum };
          if (no !== SK.no) return; // öğrenci bu arada başka projeye geçti
          if (yeni) S.devam = SK.kimlik[no];
          SK.metin = metin; SK.deneme = 0; SK.sonra = 0;
          if (S.sc3Yedek === buf) S.sc3Kirli = false;
          /* Büyük projede (sesli, resimli) ağı ve veritabanını yormasın */
          if (buf.byteLength > 307200) SK.sonra = Date.now() + (buf.byteLength > 1048576 ? 30000 : 15000);
          try { api.temizle(); } catch (e) {}
          sc3Durum('“' + baslik + '” kaydedildi ✓ ' + new Date().toLocaleTimeString('tr-TR'));
          if (yeni) rpc('ogr_profil', { p_token: S.token }).then(function (q) { if (!q.error && q.data) { S.profil = q.data; daOrtakBirlestir(S.profil, S.ort); sc3KonuYaz(); } });
        });
      }).catch(function (er) {
        if (no !== SK.no) return;
        try { api.degistir(); } catch (e) {}
        var m = hataMetni(er);
        if ((er && er.code === 'DA409') || /ortak proje değişti/.test(m)) { SK.cakisma = true; sc3Durum('', true); return; }
        if ((er && er.code === 'DA305') || /en fazla 5 Scratch projen/.test(m)) { S.scDolu = oturum; S.scKonu = ''; SK.sonra = 0; sc3Durum(''); return; } // başka bilgisayarda dolmuş: sıradaki kayıt konudan bağımsız gider
        if (/Güncellenecek proje bulunamadı/.test(m) && acik) { S.devam = null; SK.no++; return; } // silinmiş: sıradaki kayıt yeni proje olur
        SK.deneme++; SK.sonra = Date.now() + Math.min(60000, SC3_ARA * SK.deneme * 2);
        sc3Durum('Kaydedilemedi, yeniden denenecek. ' + m, true);
        if (elle) alert('Kaydedilemedi: ' + m);
      });
    }
    function sc3Kaydet(elle) {
      var api = sc3Api();
      if (!api || !api.vm() || !api.anlik) { if (elle) alert('Scratch düzenleyicisi henüz yüklenmedi, birkaç saniye sonra tekrar dene.'); return; }
      if (S.gorunum || (SK.cakisma && !elle)) return;
      sc3Yakala(elle).catch(function (er) { sc3Durum('Kaydedilemedi: ' + ((er && er.message) || er), true); });
    }
    /* Ctrl+S (scratch3/index.html) */
    window.daScratch3Kaydet = function () { if (S.gorunum) return false; sc3Kaydet(true); return true; };
    window.daScratch3Hazir = function (api) {
      var ac = S.sc3Ac || S.sc3Yedek, kirli = !S.sc3Ac && S.sc3Kirli; S.sc3Ac = null;
      function basla() { api.adYaz(S.devam && S.devam.sc3 ? S.devam.baslik : S.sc3Ad || ''); SK.metin = api.metin(); if (kirli) { SK.metin = ''; api.degistir(); } }
      if (ac) api.ac(ac.slice(0)).then(basla, function () { S.devam = null; sc3Birak(); alert('Proje açılamadı. Dosya bozuk olabilir.'); });
      else basla();
    };
    /* Dosya > Yeni ya da Bilgisayarından yükle: eski proje portfolyoda kalır, bundan sonrası yeni proje olur */
    window.daScratch3Yeni = function (api) {
      S.devam = null; sc3Birak(); api.adYaz('');
    };
    /* Çıkıştan önce (site.js daYanCikis): son değişiklik gönderilsin; 8 saniyeden çok bekletmez */
    window.daScratchBitir = function () {
      var son = (sc3Bekleyen() ? sc3Yakala().catch(function () {}) : Promise.resolve()).then(function () { return SK.is; });
      return Promise.race([son, new Promise(function (ok) { setTimeout(ok, 8000); })]);
    };
    setInterval(function () { if (!document.hidden && !SK.is && Date.now() >= SK.sonra && sc3Bekleyen()) sc3Kaydet(); }, SC3_ARA);
    document.addEventListener('visibilitychange', function () { if (document.hidden && !SK.is && sc3Bekleyen()) sc3Kaydet(); });
    window.addEventListener('beforeunload', function (e) {
      if (sc3Bekleyen() || (S.sc3Kirli && !S.gorunum)) { e.preventDefault(); e.returnValue = ''; }
    });
    window.daBlokHazir = function (api) {
      if (!S.gorunum) api.portfolyo(blokKaydet, S.devam && S.devam.blok ? 'Üstüne Kaydet' : 'Portfolyoma Kaydet');
      if (S.blokAc) { var m = S.blokAc; S.blokAc = null; try { api.ac(m); } catch (e) { alert('Proje açılamadı: ' + e.message); } }
    };

    function ciz() {
      blokSakla();
      kok.innerHTML = S.profil ? profilHtml() : girisHtml();
      yuk.hidden = true; kok.hidden = false;
      if (S.gorunum) saltOkunur(); else baglaDrop();
      if (S.sekme === 'profil') tanimaKarti();
      if (S.sekme === 'projeler' && S.profil) KP.bagla();
      if (typeof daEkranaSigdir === 'function') daEkranaSigdir();
    }
    /* Öğrenci görünümü: formlar kapalı, kaydetme/silme/çıkış düğmeleri yok (asıl engel: yazma RPC'si çağrılmaz). */
    function saltOkunur() {
      kok.classList.add('salt-okunur');
      Array.prototype.forEach.call(kok.querySelectorAll('form input, form textarea, form select, form button'), function (el) { el.disabled = true; });
      Array.prototype.forEach.call(kok.querySelectorAll('[data-a="cikis"], [data-a="pr-sil"], [data-a="kaydet-git"], [data-a="msj-dosya-kaldir"], [data-a="devam-iptal"]'), function (el) { el.hidden = true; });
      Array.prototype.forEach.call(kok.querySelectorAll('form'), function (f) {
        if (f.querySelector('.gor-not')) return;
        var n = document.createElement('p'); n.className = 'note gor-not'; n.textContent = 'Öğrenci görünümü: burada gönderme ve kaydetme kapalı.';
        f.insertBefore(n, f.firstChild);
      });
    }

    function dosyaHazirla(file) {
      if (!file) return;
      if (file.size > MAX_BOYUT) {
        S.hata = 'Dosya boyutu 4 MB sınırını aşıyor (' + boyutYaz(file.size) + ').';
        ciz(); return;
      }
      S.hata = ''; S.secDosya = file; S.secB64 = ''; S.secOzet = null;
      var ext = (file.name.split('.').pop() || '').toLowerCase();
      if (ext === 'stl') S.projeTur = 'stl';
      else if (ext === 'sb3' || ext === 'sb2') S.projeTur = 'sb3';

      file.arrayBuffer().then(function (buf) {
        S.secB64 = bufB64(buf);
        if (ext === 'sb3') return daSb3Incele(buf);
        return null;
      }).then(function (oz) {
        S.secOzet = oz;
        ciz();
        var bi = document.getElementById('pr-baslik');
        if (bi && !bi.value.trim()) bi.value = file.name.replace(/\.(sb3|sb2|stl)$/i, '').slice(0, 120);
      });
    }

    function baglaDrop() {
      var dz = document.getElementById('pr-drop'), fi = document.getElementById('pr-dosya');
      if (!dz || !fi) return;
      fi.addEventListener('change', function () { if (fi.files && fi.files[0]) dosyaHazirla(fi.files[0]); });
      dz.addEventListener('dragover', function (e) { e.preventDefault(); dz.classList.add('over'); });
      dz.addEventListener('dragleave', function () { dz.classList.remove('over'); });
      dz.addEventListener('drop', function (e) {
        e.preventDefault(); dz.classList.remove('over');
        if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) dosyaHazirla(e.dataTransfer.files[0]);
      });
    }

    /* ---------- OLAYLAR */
    kok.addEventListener('submit', function (e) {
      var f = e.target;
      if (S.gorunum) { e.preventDefault(); return; }
      if (f.id === 'og-kod-form') {
        e.preventDefault();
        if (S.bekle) return;
        S.hata = '';
        var kod = (document.getElementById('og-kod').value || '').trim().toUpperCase();
        var kel = document.getElementById('og-kurum');
        S.secKurum = kel ? kel.value : '';
        S.sinifKodu = kod;
        if (S.kurumlar.length && !S.secKurum) {
          S.hata = 'Önce kurumunu seç. Yanlış kurumla sınıfa girilemez.'; S.dogrulanmis = null; ciz(); return;
        }
        bekleYaz('kod', 'Liste açılıyor, bekle…');
        sabirli(function () { return rpc('ogr_sube_dogrula', { p_sinif_kodu: kod, p_kurum_id: S.secKurum || null }); }, function (m) { bekleYaz('kod', m); }).then(function (r) {
          if (r.error) throw r.error;
          S.dogrulanmis = r.data; S.secOgrId = ''; S.bekle = '';
          ciz();
        }).catch(function (er) { S.hata = hataMetni(er); S.dogrulanmis = null; S.bekle = ''; ciz(); });
      } else if (f.id === 'msj-form') {
        e.preventDefault();
        var metin = (document.getElementById('msj-metin').value || '').trim();
        if (!metin && !S.msj.b64) return;
        S.msj.gonderiyor = true; S.msj.hata = ''; S.msj.taslak = metin; ciz();
        rpc('ogr_mesaj_gonder', { p_token: S.token, p_metin: metin || null,
          p_dosya_b64: S.msj.b64 || null, p_dosya_ad: S.msj.dosya ? S.msj.dosya.name : null }).then(function (r) {
          if (r.error) throw r.error;
          if (r.data && r.data.engellendi) throw new Error(r.data.hata || 'Bu mesaj gönderilemez.');
          S.msj.liste.push(r.data); S.msj.taslak = ''; S.msj.dosya = null; S.msj.b64 = ''; S.msj.gonderiyor = false;
          ciz(); var el = document.getElementById('msj-liste'); if (el) el.scrollTop = el.scrollHeight;
          var ta = document.getElementById('msj-metin'); if (ta) ta.focus();
        }).catch(function (er) { S.msj.gonderiyor = false; S.msj.hata = hataMetni(er); ciz(); });
      } else if (/^grp-/.test(f.id)) {
        e.preventDefault(); GRUP.gonder(f);
      } else if (f.id === 'ark-form') {
        e.preventDefault();
        var am = (document.getElementById('ark-metin').value || '').trim();
        if (!am || !S.ark.sec) return;
        S.ark.gonderiyor = true; S.ark.hata = ''; S.ark.taslak = am; ciz();
        rpc('ogr_arkadas_mesaj_gonder', { p_token: S.token, p_arkadas: S.ark.sec, p_metin: am }).then(function (r) {
          if (r.error) throw r.error;
          if (r.data && r.data.engellendi) throw new Error(r.data.hata || 'Bu mesaj gönderilemez.');
          S.ark.konusma.push(r.data); S.ark.taslak = ''; S.ark.gonderiyor = false;
          ciz(); var el = document.getElementById('ark-liste'); if (el) el.scrollTop = el.scrollHeight;
          var ta = document.getElementById('ark-metin'); if (ta) ta.focus();
          arkListeGetir(true);
        }).catch(function (er) { S.ark.gonderiyor = false; S.ark.hata = hataMetni(er); ciz(); });
      } else if (f.id === 'og-pin-degis') {
        e.preventDefault();
        var p1 = document.getElementById('pd-1').value.trim(), p2 = document.getElementById('pd-2').value.trim(), pb = f.querySelector('[type=submit]');
        if (!/^[0-9]{4}$/.test(p1)) { pfMesaj('og-msg-pin', 'PIN tam 4 rakam olmalı.'); return; }
        if (p1 !== p2) { pfMesaj('og-msg-pin', 'İki PIN aynı değil. Yeniden yaz.'); return; }
        pb.disabled = true;
        profilimYaz('ogr_pin_degistir', { p_pin: p1 }, 'og-msg-pin', 'PIN\'in değişti. Bir sonraki girişte yeni PIN\'ini kullan.')
          .catch(function (er) { pb.disabled = false; pfMesaj('og-msg-pin', er.message); });
      } else if (f.id === 'og-pin-form') {
        e.preventDefault();
        if (S.bekle) return;
        S.hata = '';
        var pin = (document.getElementById('og-pin').value || '').trim();
        bekleYaz('pin', 'Giriş yapılıyor, bekle…');
        sabirli(function () { return ogrGiris(S.secOgrId, pin, S.secKurum || null); }, function (m) { bekleYaz('pin', m); }).then(function (r) {
          if (r.error) throw r.error;
          /* Giriş anı: oturum 50 dakikayla başlar, öğrenci uyarıdan uzatabilir (site.js daOgrSureKur) */
          try { localStorage.setItem('da_ogr_bas', String(Date.now())); localStorage.removeItem('da_ogr_bitis'); localStorage.removeItem('da_ogr_uyari'); } catch (e) {}
          var geri = daGeriTemiz(new URLSearchParams(location.search).get('geri')); // girişe bir ders sayfasından geldiyse oraya döner (6.69)
          if (/[?&](sure|kapandi|bitti)=1/.test(location.search) && history.replaceState) history.replaceState(null, '', location.pathname);
          oturumuKaydet(r.data.token, r.data.profil);
          if (geri && !/^(portfolyo|giris|panel)\.html/.test(geri)) { location.replace(geri); return; }
          if (typeof daOgrSureKur === 'function') daOgrSureKur();
          if (typeof daTanimaSor === 'function') setTimeout(daTanimaSor, 300); // cevaplamadığı sorular (6.86)
          if (!S.oturumKod) S.oturumKod = (haftaKonu(r.data.profil) || {}).kod || '';
          return ortakGetir().then(function () { S.bekle = ''; daOrtakBirlestir(S.profil, S.ort); ciz(); okunmamisGetir(); arkOkunmamis(); profilimGetir(); });
        }).catch(function (er) { S.hata = hataMetni(er); S.bekle = ''; ciz(); });
      } else if (f.id === 'og-yukle-form') {
        e.preventDefault();
        S.hata = ''; S.mesaj = '';
        var baslik = (document.getElementById('pr-baslik').value || '').trim();
        var ot = (document.getElementById('pr-oturum').value || '').trim();
        var tur = (document.getElementById('pr-tur').value || 'sb3');
        /* Otomatik kayıt form çizildikten sonra S.devam'ı doldurabilir: form yalnız üzerinde adı yazan projenin üstüne yazar (6.85) */
        var ustune = (S.devam && !S.devam.blok && tur === 'sb3' && f.dataset.ustune === String(S.devam.id)) ? S.devam.id : null;
        var linkEl = document.getElementById('pr-link');
        var link = linkEl ? linkEl.value.trim() : null;
        if (tur !== 'tinkercad' && !S.secB64) {
          S.hata = 'Lütfen önce bilgisayarına kaydettiğin .sb3 veya .stl dosyasını seç.';
          ciz(); return;
        }
        var btn = document.getElementById('pr-gonder');
        if (btn) { btn.disabled = true; btn.textContent = 'Kaydediliyor…'; }
        projeKaydet({
          p_token: S.token,
          p_oturum_kod: ot || null,
          p_baslik: baslik,
          p_dosya_adi: S.secDosya ? S.secDosya.name : null,
          p_tur: tur,
          p_boyut: S.secDosya ? S.secDosya.size : 0,
          p_ozet: (!kodlamaDersi(S.profil) && (tur === 'sb3' || (tur === 'tinkercad' && scratchEditorLink(link || '')))) ? Object.assign({}, S.secOzet || {}, { ek_ogrenme: true }) : (S.secOzet || {}),
          p_icerik_b64: tur === 'tinkercad' ? null : S.secB64,
          p_link: link || null,
          p_proje_id: ustune
        }).then(function (r) {
          if (r.error) throw r.error;
          var guncel = !!ustune && !r.kopya;
          S.secDosya = null; S.secB64 = ''; S.secOzet = null; if (!(S.devam && S.devam.blok)) { S.devam = null; sc3Birak(); }
          S.mesaj = r.kopya ? '“' + r.kopya + '” ayrı proje olarak kaydedildi ✓' : guncel ? 'Harika! Projenin yeni hâli kaydedildi ✓' : 'Harika! Projen portfolyona kaydedildi ✓';
          S.sekme = 'projeler';
          var ark = !guncel && S.yukOrtak, pid = r.data && r.data.id;
          S.yukOrtak = '';
          return (ark && pid ? rpc('ogr_ortak_iste', { p_token: S.token, p_proje: pid, p_arkadas: ark }).then(function (q) {
            S.mesaj += q.error ? ' Ama arkadaşın eklenemedi (' + hataMetni(q.error) + '). Aşağıdan “Arkadaşımla yaptım” ile yeniden dene.'
              : ' Arkadaşının portfolyosunda da görünüyor; öğretmenine onaya gitti.';
          }) : Promise.resolve()).then(profilGetir);
        }).catch(function (er) {
          S.hata = hataMetni(er);
          ciz();
        });
      } else if (f.id === 'og-hesap-form') {
        e.preventDefault();
        S.hata = ''; S.mesaj = '';
        var btnH = document.getElementById('hs-kaydet-btn');
        if (btnH) { btnH.disabled = true; btnH.textContent = 'Kaydediliyor…'; }
        var scK = (document.getElementById('hs-sc-k') || {}).value || '';
        var scS = (document.getElementById('hs-sc-s') || {}).value || '';
        var tkK = (document.getElementById('hs-tk-kod') || {}).value || '';
        var tkT = (document.getElementById('hs-tk-takma') || {}).value || '';
        var tkE = (document.getElementById('hs-tk-ep') || {}).value || '';
        var tkS = (document.getElementById('hs-tk-s') || {}).value || '';
        rpc('ogr_hesap_kaydet', {
          p_token: S.token,
          p_scratch_kullanici: scK.trim() || null,
          p_scratch_sifre: scS.trim() || null,
          p_tinkercad_sinif_kodu: tkK.trim() || null,
          p_tinkercad_takma_ad: tkT.trim() || null,
          p_tinkercad_eposta: tkE.trim() || null,
          p_tinkercad_sifre: tkS.trim() || null
        }).then(function (r) {
          if (r.error) throw r.error;
          if (S.profil) S.profil.hesap = r.data || {};
          S.mesaj = 'Scratch ve Tinkercad giriş bilgilerin kaydedildi ✓';
          ciz();
        }).catch(function (er) {
          S.hata = hataMetni(er);
          ciz();
        });
      }
    });

    kok.addEventListener('input', function (e) {
      if (e.target && e.target.id === 'msj-metin') S.msj.taslak = e.target.value;
      if (e.target && e.target.id === 'ark-metin') S.ark.taslak = e.target.value;
    });
    kok.addEventListener('change', function (e) {
      if (e.target && e.target.id === 'msj-dosya') { msjDosyaSec(e.target.files && e.target.files[0]); return; }
      if (e.target && e.target.id === 'og-kurum' && S.dogrulanmis) {
        S.secKurum = e.target.value; S.dogrulanmis = null; S.secOgrId = ''; S.hata = ''; ciz(); return;
      }
      var t = e.target;
      if (t.id === 'og-foto') {
        var ff = t.files && t.files[0]; t.value = '';
        if (ff) daFotoKirp(ff, function (veri) { return profilimYaz('ogr_foto_kaydet', { p_foto: veri }, 'og-msg-foto', 'Fotoğrafın kaydedildi.'); }, function (m) { pfMesaj('og-msg-foto', m); });
        return;
      }
      if (t.id === 'pr-ortak') { S.yukOrtak = t.value; return; }
      if (t.hasAttribute('data-ortak-sec')) { S.ortD.sec = t.value; ortakCiz(); return; }
      if (t.id === 'pr-tur') {
        S.projeTur = t.value;
        S.secDosya = null; S.secB64 = ''; S.secOzet = null;
        ciz();
      } else if (t.id === 'pr-oturum') {
        S.oturumKod = t.value;
        ciz();
      }
    });

    kok.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-a]');
      if (!b) return;
      var a = b.dataset.a;
      if (S.gorunum && /^(cikis|pr-sil|kaydet-git|ogr-sec|msj-dosya-kaldir)$/.test(a)) return;
      /* Atölyeden çıkarken düzenleyici kapanır: son saniyelerdeki değişiklik önce alınır, sonra basılan düğme işlenir */
      if (/^(sekme|cikis|oturum-atolye|modal-atolye|devam-iptal|pr-devam)$/.test(a) && sc3Bekleyen()) {
        sc3Yakala().then(function () { return a === 'cikis' ? window.daScratchBitir() : 0; }).then(function () { b.click(); }, function () { var q = sc3Api(); if (q) q.kaydedildi(); b.click(); });
        return;
      }
      if (a === 'giris-yenile') {
        kok.hidden = true; yuk.textContent = 'Yükleniyor…'; yuk.hidden = false; S.kurumHata = '';
        if (S.token) oturumAc(); else kurumlarıGetir().then(ciz);
      } else if (a === 'ogr-sec') {
        S.secOgrId = b.dataset.id; S.hata = ''; ciz();
        var pi = document.getElementById('og-pin'); if (pi) pi.focus();
      } else if (a === 'sekme') {
        if (b.dataset.yeni) { S.devam = null; S.scKonu = ''; S.scDolu = ''; sc3Birak(); S.motor = 'scratch3'; }
        S.sekme = b.dataset.s; S.hata = ''; S.mesaj = ''; S.projeSayfa = null;
        if (S.sekme === 'mesaj') { S.msj.yuklendi = false; S.msj.hata = ''; }
        if (S.sekme === 'odev') { S.odev.yuklendi = false; }
        S.pinGor = false;
        if (S.sekme === 'profil' && !S.prof) profilimGetir();
        if (S.sekme === 'arkadas') { GRUP.kapat(); S.ark.yuklendi = false; S.ark.hata = ''; }
        if (S.sekme === 'sertifika') { S.srt.acik = -1; sertifikaGetir(); }
        if (S.sekme === 'dersler') { S.konuG.yuklendi = false; S.konuG.hata = ''; }
        ciz();
        if (S.sekme === 'atolye') window.scrollTo(0, 0);
        if (S.sekme === 'projeler' || S.sekme === 'scratch') { S.ortD.acik = ''; S.ortD.hata = null; ortakTazele(); }
        if (b.dataset.kaydir) { var ps = document.querySelector('.psekme'); if (ps && ps.scrollIntoView) ps.scrollIntoView({ block: 'start' }); }
      } else if (a === 'srt-ac') {
        S.srt.acik = +b.dataset.i; ciz();
        var se = document.getElementById('srt'); if (se && se.scrollIntoView) se.scrollIntoView({ block: 'start' });
      } else if (a === 'srt-yazdir') {
        if (S.srt.l[S.srt.acik]) daSertifika.yazdir([S.srt.l[S.srt.acik]], 1);
      } else if (a === 'msj-yenile') {
        mesajlariGetir(false);
      } else if (/^grp-/.test(a)) {
        S.ark.sec = ''; GRUP.tikla(a, b);
      } else if (a === 'ark-sec') {
        GRUP.kapat(); S.ark.sec = b.dataset.id; S.ark.konusma = []; S.ark.taslak = ''; S.ark.hata = ''; arkKonusmaGetir(false);
      } else if (a === 'ark-ara') {
        var ak = S.ark.liste.find(function (x) { return x.id === S.ark.sec; }); if (ak) ARAMA.ara(ak.id, ak.ad);
      } else if (a === 'ark-kayit') {
        var kime = S.ark.sec; S.ark.taslak = (document.getElementById('ark-metin') || {}).value || '';
        daSesKayit({ not: 'En çok 60 saniye. Bu kaydı zümre başkanı dinleyebilir; 30 gün sonra silinir.', hata: function (t) { S.ark.hata = t; ciz(); }, gonder: function (k) {
          return Promise.resolve(rpc('ogr_arkadas_ses_gonder', { p_token: S.token, p_arkadas: kime, p_b64: k.b64, p_tur: k.tur, p_sn: k.sn })).then(function (r) {
            if (r.error) throw new Error(hataMetni(r.error));
            if (r.data && r.data.engellendi) throw new Error(r.data.hata);
            S.ark.hata = ''; if (S.ark.sec === kime) arkKonusmaGetir(false);
          });
        } });
      } else if (a === 'ark-ses') {
        b.disabled = true;
        rpc('ogr_arkadas_ses', { p_token: S.token, p_mesaj: b.dataset.id }).then(function (r) { if (r.error) throw r.error; daSesCal(r.data.b64, r.data.tur, b); })
          .catch(function (er) { b.textContent = hataMetni(er); });
      } else if (a === 'ark-bildir') {
        if (!confirm('Bu mesaj öğretmenine bildirilsin mi? Öğretmenin mesajı ve kimin gönderdiğini görür.')) return;
        b.disabled = true;
        rpc('ogr_arkadas_sikayet', { p_token: S.token, p_mesaj: b.dataset.id }).then(function (r) { if (r.error) throw r.error; arkKonusmaGetir(true); })
          .catch(function (er) { b.disabled = false; alert(hataMetni(er)); });
      } else if (a === 'msj-kayit') {
        S.msj.taslak = (document.getElementById('msj-metin') || {}).value || '';
        daSesKayit({ not: 'En çok 60 saniye. Kaydı yalnız öğretmenin dinler.', hata: function (t) { S.msj.hata = t; ciz(); }, gonder: function (k) {
          return Promise.resolve(rpc('ogr_mesaj_gonder', { p_token: S.token, p_metin: null, p_dosya_b64: k.b64, p_dosya_ad: daSesAdi(k) })).then(function (r) {
            if (r.error) throw new Error(hataMetni(r.error));
            S.msj.hata = ''; mesajlariGetir(false);
          });
        } });
      } else if (a === 'ark-geri') {
        S.ark.sec = ''; ciz();
      } else if (a === 'ark-yenile') {
        S.ark.hata = '';
        if (GRUP.secili()) GRUP.konusma(false); else if (S.ark.sec) arkKonusmaGetir(false); else arkListeGetir(false);
      } else if (a === 'msj-dosya-kaldir') {
        S.msj.dosya = null; S.msj.b64 = ''; ciz();
      } else if (a === 'msj-indir') {
        b.disabled = true;
        rpc('ogr_mesaj_dosya', { p_token: S.token, p_mesaj_id: b.dataset.id }).then(function (r) {
          b.disabled = false;
          if (r.error) throw r.error;
          var d = r.data || {};
          if (daSesMi(d.ad)) { daSesCal(d.b64, d.ad.split('.').pop(), b); return; }
          var url = URL.createObjectURL(b64denBlob(d.b64, MSJ_MIME[d.tur] || 'application/octet-stream'));
          var l = document.createElement('a'); l.href = url; l.download = d.ad || 'dosya';
          document.body.appendChild(l); l.click(); document.body.removeChild(l);
          setTimeout(function () { URL.revokeObjectURL(url); }, 3000);
        }).catch(function (er) { b.disabled = false; alert(hataMetni(er)); });
      } else if (a === 'oturum-atolye') {
        if (!(S.devam && S.devam.sc3 && S.scKonu === b.dataset.kod)) { S.devam = null; sc3Birak(); S.motor = 'scratch3'; } // başka konu: yeni çalışma
        S.scKonu = b.dataset.kod; S.scDolu = '';
        S.oturumKod = b.dataset.kod; S.sekme = 'atolye'; S.hata = ''; S.mesaj = ''; ciz();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else if (a === 'tw-tam') {
        S.twTam = !S.twTam;
        var w = document.getElementById('tw-wrap');
        if (w) w.classList.toggle('full', S.twTam);
      } else if (a === 'kaydet-git' && S.motor === 'scratch3') {
        sc3Kaydet(true);
      } else if (a === 'sc3-kopya') {
        var kq = sc3Api(), kad = ((S.devam || {}).baslik || 'Scratch projem').slice(0, 105) + ' (benim kopyam)';
        SK.no++; S.devam = null; SK.cakisma = false; if (kq) kq.adYaz(kad); sc3Kaydet(true);
      } else if (a === 'kaydet-git') {
        var api = blokApi();
        if (!api) { alert('Atölye henüz yüklenmedi, birkaç saniye sonra tekrar dene.'); return; }
        api.portfolyoKaydet();
      } else if (a === 'devam-iptal') {
        S.sc3Ad = S.devam ? S.devam.baslik.slice(0, 110) + ' (kopya)' : ''; SK.no++; SK.metin = ''; SK.cakisma = false; S.devam = null; S.motor = 'scratch3'; S.sc3Kirli = !!S.sc3Yedek; ciz();
      } else if (a === 'pr-devam') {
        var pd = (S.profil.projeler || []).find(function (x) { return x.id === b.dataset.id; }) || {};
        b.disabled = true;
        rpc('ogr_proje_indir', { p_token: S.token, p_proje_id: b.dataset.id }).then(function (r) {
          b.disabled = false;
          if (r.error) throw r.error;
          if (!r.data || !r.data.icerik_b64) { alert('Bu projede açılacak dosya yok.'); return; }
          if (blokMu(pd) || /\.blok$/i.test(r.data.dosya_adi || '')) {
            var metin;
            try { metin = decodeURIComponent(escape(atob(r.data.icerik_b64))); JSON.parse(metin); }
            catch (er) { alert('Bu proje dosyası açılamadı.'); return; }
            if (!confirm('“' + (r.data.baslik || pd.baslik || 'Proje') + '” atölyede açılacak. Atölyede kaydetmediğin bir çalışma varsa onun yerine geçer. Devam edilsin mi?')) return;
            S.blokAc = metin; S.motor = 'blok';
            S.devam = { id: b.dataset.id, baslik: r.data.baslik || pd.baslik || 'Projem', blok: true, surum: r.data.surum };
            if (pd.oturum_kod) S.oturumKod = pd.oturum_kod;
            S.modal = null; S.sekme = 'atolye'; S.hata = ''; S.mesaj = '';
            ciz();
            window.scrollTo({ top: 0, behavior: 'smooth' });
            return;
          }
          var ad = r.data.dosya_adi || ((r.data.baslik || pd.baslik || 'proje') + '.sb3');
          if (/\.sb3$/i.test(ad) || pd.tur === 'sb3') {
            var bin = atob(r.data.icerik_b64), u8 = new Uint8Array(bin.length);
            for (var bi = 0; bi < bin.length; bi++) u8[bi] = bin.charCodeAt(bi);
            S.motor = 'scratch3';
            sc3Birak(); S.sc3Ac = u8.buffer; S.scKonu = pd.oturum_kod || ''; S.scDolu = '';
            S.devam = { id: b.dataset.id, baslik: r.data.baslik || pd.baslik || 'Projem', sc3: true, surum: r.data.surum };
            if (pd.oturum_kod) S.oturumKod = pd.oturum_kod;
            S.modal = null; S.sekme = 'atolye'; S.hata = ''; S.mesaj = '';
            ciz(); window.scrollTo({ top: 0, behavior: 'smooth' });
            return;
          }
          window.daB64Indir(r.data.icerik_b64, ad);
          S.devam = { id: b.dataset.id, baslik: r.data.baslik || pd.baslik || 'Projem', dosya_adi: ad, surum: r.data.surum };
          if (pd.oturum_kod) S.oturumKod = pd.oturum_kod;
          S.modal = null; S.projeTur = 'sb3'; S.secDosya = null; S.secB64 = ''; S.secOzet = null;
          S.sekme = 'atolye'; S.hata = ''; S.mesaj = '';
          ciz();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }).catch(function (er) { b.disabled = false; alert(hataMetni(er)); });
      } else if (a === 'ortak-ac') {
        S.ortD.acik = b.dataset.id; S.ortD.sec = ''; S.ortD.hata = null; ortakCiz();
      } else if (a === 'ortak-kapat') {
        S.ortD.acik = ''; S.ortD.hata = null; ortakCiz();
      } else if (a === 'ortak-gonder') {
        if (S.ortD.sec) ortakIslem('ogr_ortak_iste', b.dataset.id, { p_arkadas: S.ortD.sec });
      } else if (a === 'pin-gor') {
        S.pinGor = !S.pinGor; ciz();
      } else if (a === 'foto-sec') {
        document.getElementById('og-foto').click();
      } else if (a === 'foto-sil') {
        if (confirm('Fotoğrafın kaldırılsın mı?')) profilimYaz('ogr_foto_kaydet', { p_foto: null }, 'og-msg-foto', 'Fotoğrafın kaldırıldı.').catch(function (er) { pfMesaj('og-msg-foto', er.message); });
      } else if (a === 'foto-ogt-kaldir') {
        if (confirm('Öğrencinin fotoğrafı kaldırılsın mı?')) sb.rpc('ogt_ogrenci_foto_kaldir', { p_ogrenci_id: S.gorunum }).then(function (r) {
          if (r.error) throw r.error;
          S.prof = r.data; ciz(); pfMesaj('og-msg-foto', 'Fotoğraf kaldırıldı.', true);
        }).catch(function (er) { pfMesaj('og-msg-foto', hataMetni(er)); });
      } else if (a === 'silme-vazgec') {
        ortakIslem('ogr_silme_vazgec', b.dataset.id);
      } else if (a === 'ortak-vazgec') {
        ortakIslem('ogr_ortak_vazgec', b.dataset.id);
      } else if (a === 'sc-goster') {
        S.gosterSc = !S.gosterSc; ciz();
      } else if (a === 'tk-goster') {
        S.gosterTk = !S.gosterTk; ciz();
      } else if (a === 'kopya-metin') {
        kopyalaYazi(b.dataset.val || '', b.dataset.etiket || 'Bilgi');
      } else if (a === 'sc-hizli') {
        var hs1 = (S.profil && S.profil.hesap) || {};
        var scAd = (hs1.scratch_kullanici || '').trim();
        /* Profil sayfası açılır: giriş yapılmamışsa sağ üstteki "Giriş Yap" ile girilir, sonra yine kendi profilinde kalır. */
        window.open(scAd ? 'https://scratch.mit.edu/users/' + encodeURIComponent(scAd) + '/' : 'https://scratch.mit.edu/', '_blank', 'noopener');
        if (hs1.scratch_kullanici) {
          kopyalaYazi(hs1.scratch_kullanici, 'Scratch kullanıcı adın (' + hs1.scratch_kullanici + ')');
        } else {
          S.mesaj = 'scratch.mit.edu açıldı! İstersen aşağıdan kullanıcı adını ve şifreni kaydedebilirsin.';
          S.sekme = 'hesaplar'; ciz();
        }
      } else if (a === 'tk-hizli') {
        var hs2 = (S.profil && S.profil.hesap) || {};
        var subeKod = (S.profil && S.profil.sube && S.profil.sube.tinkercad_sinif_kodu) || '';
        var tkKod = (hs2.tinkercad_sinif_kodu || subeKod || '').replace(/[^A-Za-z0-9]/g, '');
        if (tkKod) {
          window.open('https://www.tinkercad.com/joinclass/' + encodeURIComponent(tkKod), '_blank', 'noopener');
          if (hs2.tinkercad_takma_ad) {
            kopyalaYazi(hs2.tinkercad_takma_ad, 'Tinkercad takma adın (' + hs2.tinkercad_takma_ad + ')');
          } else {
            S.mesaj = 'Tinkercad sınıfın açıldı! Takma adını (nickname) aşağıya kaydedersen bir dahaki sefere otomatik kopyalanır.';
            S.sekme = 'hesaplar'; ciz();
          }
        } else if (hs2.tinkercad_eposta) {
          window.open('https://www.tinkercad.com/login', '_blank', 'noopener');
          kopyalaYazi(hs2.tinkercad_eposta, 'Tinkercad e-postan');
        } else {
          window.open('https://www.tinkercad.com/joinclass', '_blank', 'noopener');
          S.mesaj = 'Tinkercad açıldı! Sınıf kodunu ve takma adını kaydedersen tek tıkla doğrudan sınıfına girebilirsin.';
          S.sekme = 'hesaplar'; ciz();
        }
      } else if (a === 'cikis') {
        var tok = S.token;
        oturumuTemizle(); try { localStorage.removeItem('da_dzil'); } catch (e) {} // zil de sussun (6.65)
        S.dogrulanmis = null; S.secOgrId = ''; S.hata = ''; S.mesaj = ''; S.gosterSc = false; S.gosterTk = false;
        if (tok) rpc('ogr_cikis', { p_token: tok }).catch(function () {});
        kurumlarıGetir().then(ciz);
      } else if (a === 'pr-indir') {
        b.disabled = true;
        rpc('ogr_proje_indir', { p_token: S.token, p_proje_id: b.dataset.id }).then(function (r) {
          b.disabled = false;
          if (r.error) throw r.error;
          if (!r.data || !r.data.icerik_b64) { alert('Bu projede indirilebilir dosya yok.'); return; }
          window.daB64Indir(r.data.icerik_b64, r.data.dosya_adi || (r.data.baslik + '.sb3'));
        }).catch(function (er) { b.disabled = false; alert(hataMetni(er)); });
      } else if (a === 'sc-proje') {
        S.projeSayfa = b.dataset.id; S.sekme = 'scratch'; S.modal = null; ciz(); window.scrollTo({ top: 0, behavior: 'smooth' });
      } else if (a === 'sc-geri') {
        S.projeSayfa = null; ciz();
      } else if (a === 'sc-not-kaydet') {
        projeNotKaydet(b.dataset.id, b);
      } else if (a === 'pr-incele') {
        var p = (S.profil.projeler || []).find(function (x) { return x.id === b.dataset.id; });
        if (p) { S.modal = p; ciz(); }
      } else if (a === 'modal-kapat') {
        S.modal = null; ciz();
      } else if (a === 'modal-atolye') {
        S.modal = null; S.sekme = 'atolye'; ciz();
      } else if (a === 'pr-sil') {
        var sp = (S.profil.projeler || []).find(function (x) { return x.id === b.dataset.id; }) || { id: b.dataset.id };
        var ortak = ortakMi(sp), si = daOrtakSilme(sp, S.ort), kim = sp.sahip || daOrtakDurum(sp, S.ort).ortak;
        if (ortak && !(si && si.durum === 'onayli' && si.benim)) {
          if (confirm('Bu proje ' + kim + ' ile ortak. Silmek için öğretmeninin izni gerekir. İzin istensin mi?')) ortakIslem('ogr_silme_iste', sp.id);
          return;
        }
        if (!confirm(ortak ? 'Bu proje ' + kim + ' ile ortak. Silersen onun portfolyosundan da silinir ve geri gelmez. Silmek istiyor musun?' : 'Bu projeyi portfolyondan silmek istiyor musun?')) return;
        rpc('ogr_proje_sil', { p_token: S.token, p_proje_id: b.dataset.id }).then(function (r) {
          if (r.error) throw r.error;
          if (S.devam && S.devam.id === b.dataset.id) { S.devam = null; sc3Birak(); }
          S.mesaj = 'Proje silindi.';
          return profilGetir();
        }).catch(function (er) { alert(hataMetni(er)); });
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        if (S.twTam) { S.twTam = false; var w = document.getElementById('tw-wrap'); if (w) w.classList.remove('full'); }
        if (S.modal) { S.modal = null; ciz(); }
      }
    });
  }

  window.initOgrenci = initOgrenci;
})();
