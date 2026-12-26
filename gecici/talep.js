const K='00000000-0000-4000-8000-0000000000',TEL={width:390,height:844};
module.exports=async({ac,git,tas,foto,sql})=>{const kusur=[];let n=0;
  // Öğrenci talepleri (6.54): kendi sayfasında; yalnız seçili kurumun öğrencileri, menüdeki sayı da öyle. Öğretmene ikinci kurum eklenir, en sonda çalışır.
  {
    const [e] = await sql(`set session_replication_role=replica;
      insert into kurumlar(ad) values('Deneme İkinci Kurum');
      insert into kurum_uyeleri(kisi_id,kurum_id,gorev) select '${K}03',id,'ogretmen' from kurumlar where ad='Deneme İkinci Kurum';
      insert into subeler(id,ders_id,ogretmen_id,ad,kurum_id,sinif_kodu) select '${K}a2',(select id from dersler where kod='robotik'),'${K}03','Deneme 2',(select id from kurumlar where ad='Deneme İkinci Kurum'),'DENE02';
      insert into ogrenciler(id,sube_id,etiket,ad_soyad,pin) values('${K}c1','${K}a2','Ö01','Öteki Kurumlu','2001');
      insert into ornek_izinleri(ogrenci_id,oturum_id) select x::uuid,(select id from oturumlar where kod='robotik-6') from unnest(array['${K}b3','${K}c1']) x;
      insert into ogrenci_projeleri(id,ogrenci_id,sube_id,baslik,tur) values('${K}d1','${K}b1','${K}a1','Uzay oyunu','sb3');
      insert into proje_ortaklari(proje_id,ogrenci_id,sube_id) values('${K}d1','${K}b2','${K}a1')`);
    if (e) kusur.push('talep verisi kurulamadı: ' + e);
    const ids = JSON.parse((await sql(`select json_object_agg(sinif_kodu,kurum_id) from subeler where ogretmen_id='${K}03'`))[1]);
    for (const [ekran, vp] of [['masa'], ['tel', TEL]]) {
      const p = await ac(0, K + '03', vp), bek = (ad, ok) => { n++; if (!ok) kusur.push(`talepler-${ekran} | ${ad}`); };
      p.on('pageerror', x => kusur.push('talepler-' + ekran + ' | sayfa hatası: ' + x.message));
      const say = id => p.evaluate(i => { const e = document.querySelector('#' + i + ' .yan-say'); return !e ? 'yok' : e.hidden ? '' : e.textContent; }, id);
      const sec = async (id, y) => { await git(p, y, 1500); await p.evaluate(i => daKurumYaz(DA.profil.id, i), id); await git(p, y, 2500); return p.evaluate(() => document.querySelector('main').innerText); };
      const son = ekran === 'tel' ? 0 : 1; // masaüstünde onaylanan proje telefonda bekleyenlerden düşer
      let y = await sec(ids.DENE02, 'talepler.html');
      bek('ikinci kurumda yalnız kendi öğrencisi', /Öteki Kurumlu/.test(y) && !/Çınar|Işık/.test(y) && await say('yan-talep') === '1');
      y = await sec('', 'talepler.html');
      bek('kurum seçilmeyince hepsi', /Öteki Kurumlu/.test(y) && /Işık/.test(y) && await say('yan-talep') === String(2 + son));
      y = await sec(ids.DENE01, 'talepler.html');
      bek('birinci kurumda yalnız kendi öğrencileri', /Işık/.test(y) && !/Öteki/.test(y) && await say('yan-talep') === String(1 + son));
      bek('talep, mesaj sayısına karışmıyor', await say('yan-msj') === '');
      if (son) await p.click('.yan-ac');
      await p.waitForTimeout(400); await foto(p, 'talepler-' + ekran);
      bek('yana taşma', await tas(p) <= 1);
      if (son) {
        await p.click('#ortak-istek [data-izin="1"]'); await p.waitForTimeout(1500);
        bek('onaylanınca sayı düşüyor', await say('yan-talep') === '1' && (await sql(`select durum from proje_ortaklari where proje_id='${K}d1'`))[1] === 'onayli');
      }
      await git(p, 'index.html', 2500); await foto(p, 'talepler-ana-' + ekran);
      bek('ana sayfadaki simgede sayı', await p.evaluate(() => document.querySelector('[data-yan-say="yan-talep"]').textContent) === '1');
      await git(p, 'mesajlar.html', 2500);
      bek('mesajlarda talep kutusu kalmadı', !/indirme istekleri|Arkadaşla yapılan projeler/.test(await p.evaluate(() => document.querySelector('main').innerText)));
      await foto(p, 'talepler-mesajlar-' + ekran);
      await p.context().close();
    }
  }

 console.log(n+' denetim, kusur: '+JSON.stringify(kusur));};
