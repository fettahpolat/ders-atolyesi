/* Ders Atölyesi · Dosya yükleme, açma, silme (docs/MIMARI.md 6.73)
   Bütün paneller dosyayı buradan geçirir. DA_AYAR.kurye doluysa dosya Google Drive'a gider (kurye/kurye.js);
   boşsa eskisi gibi Supabase deposuna. js/site.js daDosya() ile yalnız gerekince yüklenir.
   İzin burada değil veritabanındadır (79_dosya_kuryesi.sql; Supabase deposunda kova kuralları). */
(function () {
  var KURYE = daKurye();
  function bekle(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }
  function kimlik(sb) {
    return sb.auth.getSession().then(function (r) {
      var o = r.data && r.data.session;
      return o ? { authorization: 'Bearer ' + o.access_token } : {};
    });
  }
  /* Kuryeye istek; hata iletisi kuryeden Türkçe gelir. e.kod: HTTP durumu (0: ağ yok) */
  function iste(sb, yontem, yol, govde, ham) {
    return kimlik(sb).then(function (b) {
      if (govde && !ham) b['content-type'] = 'application/json';
      return fetch(KURYE + yol, { method: yontem, headers: b, body: ham ? govde : govde ? JSON.stringify(govde) : undefined });
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (d) {
        if (r.ok) return d;
        var e = new Error(d.hata || 'Dosya deposu yanıt vermedi (' + r.status + ').'); e.kod = r.status; throw e;
      });
    }, function () { var e = new Error('Dosya deposuna ulaşılamadı. İnternet bağlantısını kontrol et.'); e.kod = 0; throw e; });
  }

  /* o: {tur, ad (Drive'da görünecek ad), durum(yüzde)} */
  function yukle(sb, kova, yol, blob, o) {
    o = o || {};
    var tur = o.tur || blob.type || 'application/octet-stream', de = o.durum || function () {};
    if (!KURYE) {
      return sb.storage.from(kova).upload(yol, blob, { contentType: tur, upsert: false, cacheControl: '31536000' })
        .then(function (r) { if (r.error) throw r.error; });
    }
    return iste(sb, 'POST', '/yukle', { kova: kova, yol: yol, ad: o.ad || '', tur: tur, boyut: blob.size }).then(function (b) {
      var q = '/yukle?b=' + encodeURIComponent(b.bilet), hata = 0;
      function parca(bas) {
        de(Math.floor(bas / blob.size * 100));
        var p = blob.slice(bas, bas + b.parca);
        return iste(sb, 'PUT', q + '&bas=' + bas + '&n=' + p.size, p, true).then(function (r) { hata = 0; return r; }, function yine(e) {
          /* Bağlantı koptuysa baştan başlamaz: Drive'a nerede kaldığını sorar */
          if ((e.kod && e.kod < 500 && e.kod !== 429) || e.kod === 507 || ++hata > 5) throw e;
          return bekle(1000 * Math.pow(2, hata - 1)).then(function () { return iste(sb, 'GET', q); }).catch(yine);
        }).then(function (r) { if (r.bitti) { de(100); return; } return parca(r.sonraki); });
      }
      return parca(0);
    });
  }
  function depoSil(sb, kova, yol) { return sb.storage.from(kova).remove([yol]).then(function (r) { if (r.error) throw r.error; }); }
  function sil(sb, kova, yol) {
    if (!KURYE) return depoSil(sb, kova, yol);
    return iste(sb, 'POST', '/sil', { kova: kova, yol: yol }).then(function (r) { if (r.yok) return depoSil(sb, kova, yol); });
  }
  /* Süreli adres (resim, video, indirme) */
  function adres(sb, kova, yol) {
    function depo() {
      return sb.storage.from(kova).createSignedUrl(yol, 3600).then(function (r) { if (r.error) throw r.error; return r.data.signedUrl || r.data.signedURL; });
    }
    if (!KURYE) return depo();
    return iste(sb, 'POST', '/ac', { kova: kova, yol: yol }).then(function (r) { return r.adres; }, function (e) {
      if (e.kod === 404) return depo(); // kurye açılmadan önce yüklenmiş
      throw e;
    });
  }
  /* Dosyanın baytları (tahtadaki PDF) */
  function indir(sb, kova, yol) {
    if (!KURYE) return sb.storage.from(kova).download(yol).then(function (r) { if (r.error) throw r.error; return r.data.arrayBuffer(); });
    return adres(sb, kova, yol).then(function (u) { return fetch(u); }).then(function (r) { if (!r.ok) throw new Error('Dosya indirilemedi.'); return r.arrayBuffer(); });
  }
  /* Öğrencinin konu sayfasındaki kaynak. kim: {token} ya da {ogrenci} */
  function kaynak(sb, id, kim) {
    function eski() {
      return sb.functions.invoke('mufredat-dosya', { body: Object.assign({ kaynak: id }, kim) }).then(function (r) {
        var u = r && r.data && r.data.url;
        if (r.error || !/^https:\/\//i.test(u || '')) throw new Error('Dosya şu an açılamıyor.');
        return { adres: u };
      });
    }
    if (!KURYE) return eski();
    return iste(sb, 'POST', '/ac', Object.assign({ kaynak: id }, kim)).catch(function (e) { if (e.kod === 404) return eski(); throw e; });
  }
  /* Öğrenci dosyası (80): işlevin kendisi kuryeden sorulur, içerik base64 metin gelir */
  function gizli(sb, is, p) {
    return kimlik(sb).then(function (b) {
      b['content-type'] = 'application/json';
      return fetch(KURYE + '/gizli', { method: 'POST', headers: b, body: JSON.stringify({ is: is, p: p }) });
    }).then(function (r) {
      if (r.ok) return r.text();
      return r.json().catch(function () { return {}; }).then(function (d) { throw new Error(d.hata || 'Dosya deposu yanıt vermedi (' + r.status + ').'); });
    }, function () { throw new Error('Dosya deposuna ulaşılamadı. İnternet bağlantısını kontrol et.'); });
  }
  function tasi(sb, acik) { return iste(sb, 'POST', '/tasi', { acik: acik }); }
  function durum(sb) { return KURYE ? iste(sb, 'GET', '/durum') : Promise.resolve(null); }

  window.daDosyaIs = { yukle: yukle, sil: sil, adres: adres, indir: indir, kaynak: kaynak, durum: durum, gizli: gizli, tasi: tasi };
})();
