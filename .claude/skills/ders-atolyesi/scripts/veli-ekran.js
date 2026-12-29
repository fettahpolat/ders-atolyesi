// Veli girişi ve izinleri (81, 6.74): yayın kilidi, mektup, kod, izin formu, izinlerin etkisi ve yetkiler. tarayici.js ile; önce kur.sh.
const U=n=>'00000000-0000-4000-8000-0000000000'+n;
module.exports=async({ac,git,t,m,tas,foto,sql})=>{
  let kotu=0;const T=(a,k,e)=>{console.log((k?'  ✓ ':'  ✗ ')+a+(k?'':' → '+(e||'')));if(!k)kotu++};
  const q=async s=>{const [e,o]=await sql(s);if(e)throw new Error(e);return o},red=async(s,re)=>{const [e]=await sql(s);return re.test(e)},kim=n=>`set t.uid='${U(n)}'; set role authenticated; `;
  const O='00000000-0000-4000-8000-0000000000b1',SB='00000000-0000-4000-8000-0000000000a1',PNG="'data:image/png;base64,iVBORw0KGgo='";
  const asil=await q('select metin from veli_metinleri where surum=1');
  await q(`delete from veli_izinleri; delete from veli_oturumlari; delete from veli_kodlari; delete from ogrenci_foto where ogrenci_id='${O}'; update veli_metinleri set yayin=null`);
  // yayınlanmadan hiçbir şey açılmaz
  T('taslakken giriş kapalı',await red("set role anon; select veli_giris('ABCDE12345')",/açılmadı/));T('taslakken kod üretilmez',await red(kim('03')+`select veli_kodu_uret(array['${O}']::uuid[])`,/yayında değil/));
  T('eksik metin yayınlanamaz',await red(kim('08')+'select veli_metin_yayinla(1)',/doldurulacak/));T('öğretmen yayınlayamaz',await red(kim('03')+'select veli_metin_yayinla(1)',/yetkin yok/));
  const g=await ac(0,U('08'));await g.addInitScript(u=>localStorage.setItem('da_rol',JSON.stringify({kisi:u,kod:'gelistirici',ad:'Yazılım geliştirici'})),U('08'));await git(g,'veli.html?taslak=1',2500);
  T('geliştirici taslağı görür',/yer doldurulacak/.test(await m(g,'#veli',9000))&&!await g.locator('[data-a=yayinla]').count(),await m(g,'#veli'));await foto(g,'veli-taslak');
  let h=await ac(0,U('03'));await git(h,'sinif.html?sube='+SB+'&sekme=kart',3000);T('taslakken kartlarda veli bölümü yok',await h.locator('.pin-kart').count()>0&&!await h.locator('.vl-ust').count());await h.context().close();
  // doldur ve ekrandan yayınla
  await q(`update veli_metinleri set metin=regexp_replace(metin::text,'\\[DOLDUR[^]]*\\]','Deneme bilgisi','g')::jsonb where surum=1`);
  await git(g,'veli.html?taslak=1',2500);await g.locator('[data-a=yayinla]').click();await t(g,1500);T('yayınlandı',/Yayında:/.test(await m(g,'#veli')),await m(g,'#veli'));
  T('yayındaki metin SQL tekrarında değişmez',(await q(`insert into veli_metinleri(surum,metin) values(1,'{}') on conflict (surum) do update set metin=excluded.metin where veli_metinleri.yayin is null; select metin ? 'bolumler' from veli_metinleri where surum=1`)).endsWith('t'));
  // öğretmen mektup basar
  T('başka öğretmen kod üretemez',await red(kim('09')+`select veli_kodu_uret(array['${O}']::uuid[])`,/kod veremezsin/));T('başka öğretmen durumu göremez',await red(kim('09')+`select ogt_veli_durum('${SB}')`,/göremezsin/));
  for(const f of ['veli_kodu_uret(null)','ogt_veli_durum(null)','veli_metni()','veli_metin_yayinla(1)',`veli_izni('${O}','ses')`,`veli_token_bul('x')`])T('girişsiz çağrılamaz: '+f,await red('set role anon; select '+f,/permission denied/));
  for(const r of ['anon','authenticated'])for(const x of ['kodlari','oturumlari','izinleri','metinleri'])T(r+' veli_'+x+' okuyamaz',await red(`set role ${r}; select * from veli_${x}`,/permission denied/));
  h=await ac(0,U('03'));await h.addInitScript(()=>{window.print=()=>{}});await git(h,'sinif.html?sube='+SB+'&sekme=kart',3500);
  await foto(h,'veli-kartlar');T('kart sayfası taşmaz',await tas(h)<=0);
  await h.locator('.vl-ust [data-a=veli-mektup]').click();await t(h,2000);
  const mk=await h.evaluate(()=>[...document.querySelectorAll('#kart-baski .veli-mektup')].map(x=>[x.querySelector('p b').textContent,x.querySelector('.vm-kod').textContent,x.textContent]));
  T('her öğrenciye mektup',mk.length===+await q(`select count(*) from ogrenciler where sube_id='${SB}' and aktif`)&&mk.every(x=>/^[2-9A-Z]{5}-[2-9A-Z]{5}$/.test(x[1])),JSON.stringify(mk).slice(0,200));
  T('mektupta PIN yok',!mk.some(x=>/PIN/.test(x[2])));
  await h.emulateMedia({media:'print'});await foto(h,'veli-mektup');await h.pdf({path:(process.env.CIKTI||'/tmp/da-deneme/resim')+'/veli-mektup.pdf',preferCSSPageSize:true});await h.emulateMedia({media:'screen'});
  const kod=await q(kim('03')+`select veli_kodu_uret(array['${O}']::uuid[])->0->>'kod'`);T('yeni mektup eskisini kapatır',(await q(`select count(*) from veli_kodlari where ogrenci_id='${O}'`))==='1');
  // veli
  for(const [ad,ekran] of [['masa',{width:1280,height:900}],['telefon',{width:390,height:844}]]){
    const v=await ac(0,null,ekran);await git(v,'veli.html',2000);
    await v.locator('#vl-kod').fill('YANLIS2345');await v.locator('#vl-giris button').click();await t(v,800);T(ad+': yanlış kod',/Kod tanınmadı/.test(await m(v,'#veli')));
    await v.locator('#vl-kod').fill(' '+kod.toLowerCase().replace('-',' '));await v.locator('#vl-giris button').click();await t(v,1200);
    T(ad+': form açılır, kurum notu görünmez',/Bilgilendirme/.test(await m(v,'#veli',9000))&&!/arızi/.test(await m(v,'#veli',9000)),await m(v,'#veli'));
    if(ad==='masa')T('hiçbir izin önceden seçili değil',await v.locator('#vl-form input[type=radio]:checked').count()===0);
    T(ad+': taşmaz',await tas(v)<=0,await tas(v));await foto(v,'veli-'+ad);
    if(ad==='masa'){
      await v.locator('#vl-form [type=submit]').click();await t(v,500);T('yanıtsız kaydedilmez',await q('select count(*) from veli_izinleri')==='0');
      await v.locator('[name=iz-drive][value="1"]').check();await v.locator('[name=iz-foto][value="0"]').check();await v.locator('[name=iz-ses][value="0"]').check();await v.locator('[name=iz-iletisim][value="1"]').check();
      await v.locator('#vl-ad').fill('Deneme Veli');await v.locator('#vl-yakin').selectOption('anne');await v.locator('#vl-form [type=submit]').click();await t(v,1500);
      T('kaydedildi',/Kaydedildi/.test(await m(v,'#veli')),await m(v,'#veli'));T('kayıt doğru',await q(`select izinler->>'drive'||(izinler->>'foto')||(izinler->>'ses')||surum||yakinlik from veli_izinleri`)==='truefalsefalse1anne');
    } else {T('telefonda son yanıtlar gelir',await v.locator('[name=iz-foto][value="0"]').isChecked());await v.locator('[data-a=cik]').click();await t(v,700);T('çıkış oturumu siler',await v.locator('#vl-kod').count()===1&&await q('select count(*) from veli_oturumlari')==='1')}
    await v.context().close();
  }
  // etkisi
  T('fotoğraf yüklenemez',await red(`set role anon; select ogr_foto_kaydet('jeton1',${PNG})`,/fotoğrafına izin/));T('sesli mesaj gönderemez',await red(`insert into arkadas_mesajlar(id,sube_id,gonderen_id,alici_id,metin,ses_sn) values('${U('f1')}','${SB}','${O}','${U('b2')}','x',1); insert into arkadas_ses(mesaj_id,tur,icerik_b64) values('${U('f1')}','webm','AAAA')`,/sesli mesaja izin/));
  await q(`delete from arkadas_mesajlar where id='${U('f1')}'`);
  T('yanıtsız velinin çocuğu eskisi gibi yükler',!(await sql(`set role anon; select ogr_foto_kaydet('jeton2',${PNG})`))[0]);
  const jt=await q(`set role anon; select veli_giris('${kod}')`),kay=(s,iz)=>`set role anon; select veli_kaydet('${jt}',${s},'Deneme Veli','anne','${iz}')`;
  T('eksik yanıt reddedilir',await red(kay(1,'{"drive":true}'),/Her soruya/));T('eski metne onay reddedilir',await red(kay(9,'{"drive":true,"foto":true,"ses":true}'),/Metin yenilendi/));
  await q(kay(1,'{"drive":true,"foto":true,"ses":true,"iletisim":true,"baska":true}'));T('fazla alan saklanmaz',await q("select izinler ? 'baska' from veli_izinleri order by id desc limit 1")==='f');
  T('izin verince foto yüklenir',!(await sql(`set role anon; select ogr_foto_kaydet('jeton1',${PNG})`))[0]);await q(kay(1,'{"drive":true,"foto":false,"ses":true,"iletisim":true}'));T('geri alınca foto silinir',await q(`select count(*) from ogrenci_foto where ogrenci_id='${O}'`)==='0');
  await git(h,'sinif.html?sube='+SB+'&sekme=kart',3000);T('öğretmen yanıtı görür',/1 \/ \d+ yanıtlandı/.test(await m(h,'.vl-ust'))&&/Drive ✓ · fotoğraf ✗ · ses ✓/.test(await m(h,`[data-kart="${O}"]`)),await m(h,'.vl-ust'));await foto(h,'veli-durum');
  await q(`update veli_oturumlari set bitis=now()-interval '1 minute'`);T('süre bitince kapanır',await red(`set role anon; select veli_form('${jt}')`,/Süre doldu/));
  await sql(`delete from veli_izinleri; delete from veli_oturumlari; delete from veli_kodlari; delete from ogrenci_foto where ogrenci_id in ('${O}','${U('b2')}'); update veli_metinleri set yayin=null, yayinlayan=null, metin='${asil.replace(/'/g,"''")}'::jsonb where surum=1`);
  if(kotu){console.log(kotu+' hata');process.exit(1)}console.log('Veli sayfası tamam');
};
