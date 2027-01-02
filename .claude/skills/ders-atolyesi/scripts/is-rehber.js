// İş takibinde kişi rehberi (91, 6.84): ekleme, değiştirme, silme, işin satırında gösterme, gizlilik. tarayici.js ile; önce kur.sh.
const U=n=>'00000000-0000-4000-8000-0000000000'+n;
module.exports=async({ac,git,t,m,tas,foto,sql})=>{
  let kotu=0;const T=(a,k,e)=>{console.log((k?'  ✓ ':'  ✗ ')+a+(k?'':' → '+(e||'')));if(!k)kotu++};
  const q=async s=>{const [e,o]=await sql(s);if(e)throw new Error(e);return o},red=async(s,re)=>{const [e]=await sql(s);return re.test(e)},kim=n=>`set t.uid='${U(n)}'; set role authenticated; `;
  const kay=(n,o,id)=>kim(n)+`select is_rehber_kaydet(${id?`'${id}'`:'null'},'${JSON.stringify(o)}')`,temizle=()=>q('delete from is_rehber; delete from isler');
  await temizle();const err=[];
  try{
    for(const f of ['is_rehber_listesi()',"is_rehber_kaydet(null,'{}')",'is_rehber_sil(null)'])T('girişsiz çağrılamaz: '+f,await red('set role anon; select '+f,/permission denied/));
    for(const r of ['anon','authenticated'])T(r+' tabloyu okuyamaz',await red(`set role ${r}; select * from is_rehber`,/permission denied/));
    T('ikisi de boşsa kaydedilmez',await red(kay('08',{ad:'Örnek Kişi'}),/E-posta ya da telefon/));
    T('hatalı e-posta',await red(kay('08',{ad:'Örnek Kişi',eposta:'ornek@x'}),/hatalı/));T('hatalı telefon',await red(kay('08',{ad:'Örnek Kişi',telefon:'12ab'}),/hatalı/));
    await q(kim('08')+`select is_kaydet(null,'{"tur":"kendi","baslik":"Programı sor","ilgili":"Işık Örnek"}')`);await q(kim('08')+`select is_kaydet(null,'{"tur":"kendi","baslik":"Bütçeyi sor","ilgili":"ışık  örnek"}')`);
    const gir=async(n,ekran,kod='zumre')=>{const p=await ac(0,U(n),ekran);await p.addInitScript(([u,k])=>localStorage.setItem('da_rol',JSON.stringify({kisi:u,kod:k,ad:k})),[U(n),kod]);p.on('pageerror',e=>err.push(e.message));await git(p,'isler.html',2500);return p};
    const p=await gir('08'),sat=p.locator('.itk-oge',{hasText:'Programı sor'});
    await sat.locator('[data-a=iskisi]').click();await t(p,300);T('işten eklerken ad hazır gelir',await p.locator('[data-f=kisi] [name=ad]').inputValue()==='Işık Örnek');
    await p.locator('[data-f=kisi] [name=eposta]').fill('isik.ornek@ornek.com');await p.locator('[data-f=kisi] [name=telefon]').fill('0500 000 00 00');await p.locator('[data-f=kisi] .primary').click();await t(p,1300);
    T('satırda e-posta ve telefon bağlantısı',await sat.locator('a[href="mailto:isik.ornek@ornek.com"]').count()===1&&await sat.locator('a[href="tel:05000000000"]').count()===1);
    T('aynı kişinin öbür işinde de çıkar',await p.locator('.itk-oge',{hasText:'Bütçeyi sor'}).locator('a[href^=mailto]').count()===1);
    T('masaüstünde taşmaz',await tas(p)<=0);await foto(p,'rehber-is');
    T('aynı ad ikinci kez eklenmez',await red(kay('08',{ad:'IŞIK ÖRNEK',telefon:'05000000001'}),/zaten var/));
    await p.locator('[data-a=sekme][data-k=kisiler]').click();await t(p,300);T('Kişiler sekmesi',/Işık Örnek/.test(await m(p,'.itk-liste',900)),await m(p,'#itk',900));
    await p.locator('[data-a=kisiyeni]').first().click();await p.locator('[name=ad]').fill('Deneme <b>Kişi');await p.locator('[name=gorev]').fill('Koordinatör');await p.locator('[name=eposta]').fill('cok.uzun.bir.adres.deneme.kisisi.icin.yazildi@ornek-uzun-alan-adi.com');await p.locator('[data-f=kisi] .primary').click();await t(p,1300);
    T('yeni kişi eklenir, yazı kaçışlı',/Deneme <b>Kişi/.test(await m(p,'.itk-liste',900)));await foto(p,'rehber-kisiler');
    await p.locator('.itk-oge',{hasText:'Işık Örnek'}).locator('[data-a=kisiduz]').click();await p.locator('[data-f=kisi] [name=ad]').fill('Işık Yeni');await p.locator('[data-f=kisi] [name=telefon]').fill('123');await p.locator('[data-f=kisi] .primary').click();await t(p,1000);
    T('hata formda söylenir',/hatalı/.test(await p.locator('[data-hata]').innerText()));await p.locator('[data-f=kisi] [name=telefon]').fill('+90 500 000 00 01');await p.locator('[data-f=kisi] .primary').click();await t(p,1300);
    T('ad değişince işlerde de değişir',await q(`select count(*) from isler where ilgili='Işık Yeni'`)==='2');
    const ID=await q(`select id from is_rehber where ad='Işık Yeni'`);
    for(const n of ['03','09']){T(n+' başkasının rehberini görmez',await q(kim(n)+'select is_rehber_listesi()')==='[]');T(n+' değiştiremez, silemez',await red(kay(n,{ad:'xx',telefon:'05000000000'},ID),/bulunamadı/)&&await red(kim(n)+`select is_rehber_sil('${ID}')`,/bulunamadı/));}
    const c=await gir('08',{width:390,height:844});T('telefonda taşmaz: işler',await tas(c)<=0);await foto(c,'rehber-tel-is');await git(c,'isler.html?sekme=kisiler',2000);T('telefonda taşmaz: kişiler',await tas(c)<=0);
    const boy=await c.$$eval('.itk-kbil .btn',l=>Math.min(...l.map(x=>x.getBoundingClientRect().height)));T('düğmeler en az 44 piksel',boy>=44,String(boy));await foto(c,'rehber-tel-kisi');
    await p.locator('.itk-oge',{hasText:'Işık Yeni'}).locator('[data-a=kisisil]').click();await t(p,1300);T('silinince işteki ad durur',await q(`select count(*) from is_rehber where ad='Işık Yeni'`)==='0'&&await q(`select count(*) from isler where ilgili='Işık Yeni'`)==='2');
    T('bilgisi eksik kişi önerilir',await p.locator('[data-a=kisiyeni][data-k="Işık Yeni"]').count()===1);
    const o=await gir('03',undefined,'ogretmen');await o.locator('[data-a=sekme][data-k=kisiler]').click();T('öğretmenin kendi rehberi boş gelir',/Rehberin boş/.test(await m(o,'#itk',900)));
    await p.route('**/rpc/is_rehber_listesi*',r=>r.fulfill({status:404,contentType:'application/json',body:'{"code":"PGRST202","message":"Could not find the function public.is_rehber_listesi"}'}));
    await git(p,'isler.html',2000);T('SQL yokken sayfa eskisi gibi',await p.locator('[data-k=kisiler]').count()===0&&await p.locator('[data-a=iskisi]').count()===0&&await p.locator('.itk-oge').count()===2);
    T('sayfa hatası yok',!err.length,err.join(' | '));
  } finally {await temizle();}
  console.log(kotu?kotu+' hata':'HEPSİ TAMAM');if(kotu)process.exitCode=1;
};
