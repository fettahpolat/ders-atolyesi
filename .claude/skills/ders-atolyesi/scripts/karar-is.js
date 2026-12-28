// Toplantı kararı iş takibinde (87, 6.79): tarih altında kararlar, bağlama, iki yönlü durum, kiminle seçimi. tarayici.js ile; önce kur.sh.
const U=n=>'00000000-0000-4000-8000-0000000000'+n;
module.exports=async({ac,git,t,m,tas,foto,sql})=>{
  let kotu=0;const T=(a,k,e)=>{console.log((k?'  ✓ ':'  ✗ ')+a+(k?'':' → '+(e||'')));if(!k)kotu++};
  const q=async s=>{const [e,o]=await sql(s);if(e)throw new Error(e);return o},red=async(s,re)=>{const [e]=await sql(s);return re.test(e)},kim=n=>`set t.uid='${U(n)}'; set role authenticated; `;
  const temizle=()=>q(`delete from isler; delete from toplantilar; delete from zumre_defter; delete from idari_ogretmenler where ad='Örnek Öğretmen'; delete from kurumlar where ad='Örnek Karar Evi'`);
  await temizle();const err=[];
  const Z=await q(`select zumre_id from profiller where id='${U('08')}'`);
  const top=(kime,tarih)=>q(kim('08')+`select toplanti_kaydet(null,'${Z}','{"kime":"${kime}","tarih":"${tarih}","maddeler":[{"k":"ozel","ad":"Not","dk":5,"not":"x"}]}')`);
  const kar=(id,metin,s,g)=>q(kim('08')+`select toplanti_karar_kaydet(null,'${id}','${metin}',${s?`'${s}'`:'null'},${g?`'${g}'`:'null'})`);
  const iste=(n,...k)=>kim(n)+`select is_karar_ekle(array[${k.map(x=>`'${x}'`)}]::uuid[])`;
  try{
    const A=await top('danisman','2026-12-10'),B=await top('sef','2026-12-20');await q(`update toplantilar set durum='yapildi'`);
    const a1=await kar(A,'Programları topla <b>','Örnek Sorumlu','2026-12-15'),a2=await kar(A,'Uzun '+'karar '.repeat(45)),b1=await kar(B,'Setleri dağıt'),b2=await kar(B,'Bütçeyi sor');
    await q(`insert into idari_ogretmenler(zumre_id,ad) values('${Z}','Örnek Öğretmen'); insert into kurumlar(ad,tur) values('Örnek Karar Evi','bilgi_evi');
      insert into zumre_defter(zumre_id,donem_id,yari,tur,kurum_id,veri) select '${Z}',(select id from donemler where aktif limit 1),1,'kurum',id,'{"yonetici":"Örnek Yönetici","program":"toplanacak"}' from kurumlar where ad='Örnek Karar Evi'`);
    // yetki
    for(const [n,ad] of [['03','öğretmen'],['09','başka zümrenin başkanı']]){T(ad+' kararı bağlayamaz',await red(iste(n,a1),/yetkin yok/));const r=JSON.parse(await q(kim(n)+'select is_kararlari()'));T(ad+' karar ve ad görmez',!r.secenek.length&&!JSON.stringify(r).includes('Örnek'),JSON.stringify(r));}
    for(const f of ['is_kararlari()','is_karar_ekle(null)'])T('girişsiz çağrılamaz: '+f,await red('set role anon; select '+f,/permission denied/));
    const ac_=async(sayfa,ekran)=>{const p=await ac(0,U('08'),ekran);await p.addInitScript(u=>localStorage.setItem('da_rol',JSON.stringify({kisi:u,kod:'zumre',ad:'Zümre başkanı'})),U('08'));p.on('pageerror',e=>err.push(e.message));p.on('dialog',d=>d.accept().catch(()=>{}));await git(p,sayfa,2800);return p};
    // toplantı akışı: karar kendi tarihinin altında
    const p=await ac_('toplanti.html'),kart=x=>p.locator('.tpl-top',{hasText:x}).first();
    T('yeni toplantı üstte ve açık, eski kapalı',/20 Aralık/.test(await p.locator('.tpl-top').first().innerText())&&await kart('20 Aralık 2026').getAttribute('open')!==null&&await kart('10 Aralık 2026').getAttribute('open')===null);
    T('karar yalnız kendi tarihinin altında',await kart('20 Aralık 2026').locator('.tpl-kt li').count()===2&&!/Programları/.test(await kart('20 Aralık 2026').textContent()));
    await kart('20 Aralık 2026').locator('[data-is=karar-is]').first().click();await t(p,1300);T('tek karar eklenir, bağlantı olur',await q('select count(*) from isler')==='1'&&/İş takibinde/.test(await kart('20 Aralık 2026').innerText()));
    await kart('10 Aralık 2026').locator('summary').first().click();await t(p,300);await foto(p,'ki-akis');T('masaüstünde taşmaz',await tas(p)<=0);
    await kart('10 Aralık 2026').locator('[data-tamam]').first().click();await t(p,1300);T('işaretleyince açık kart açık kalır, biten altta',await kart('10 Aralık 2026').getAttribute('open')!==null&&/Kapanan 1 karar/.test(await kart('10 Aralık 2026').innerText()));
    await q(`update toplanti_kararlari set durum='acik',kapanis=null where id='${a1}'`);
    await kart('10 Aralık 2026').locator('[data-is=ac]').click();await t(p,500);let y=await m(p,'#tpl',9000);T('toplantının içinde kararları görünür',/Bu toplantının kararları/.test(y),y);
    await p.locator('[data-form=karar] [name=metin]').fill('Yeni karar');await p.locator('[data-form=karar] [name=isle]').check();await p.locator('[data-form=karar] .btn.primary').click();await t(p,1500);T('yazarken iş takibine de eklenir',await q(`select count(*) from isler where baslik='Yeni karar'`)==='1');
    // iş takibi: çoklu seçim
    const i=await ac_('isler.html');T('eklenmemiş kararlar söylenir',/3 açık karar/.test(await m(i,'#itk',5000)),await m(i,'#itk',5000));
    await i.locator('[data-a=kararsec]').click();await t(i,300);await foto(i,'ki-sec');T('kararlar iki toplantı altında',await i.locator('.itk-kar').count()===2);
    await i.locator('.itk-form .btn.primary').click();await t(i,500);T('seçmeden eklenmez',/Karar seç/.test(await i.locator('[data-hata]').innerText()));
    await i.locator('.itk-kar').nth(1).locator('[data-hepsi]').check();await i.locator('.itk-form .btn.primary').click();await t(i,1500);T('hepsini seç: iki karar eklenir',await q(`select count(*) from isler where karar_id in ('${a1}','${a2}')`)==='2');
    T('uzun karar açıklamada tam durur',await q(`select char_length(baslik)||' '||(aciklama=(select metin from toplanti_kararlari where id='${a2}')) from isler where karar_id='${a2}'`)==='158 true',await q(`select char_length(baslik) from isler where karar_id='${a2}'`));
    T('yeniden eklenmez',await q(iste('08',a1,a2))==='0');
    const I=await q(`select id from isler where karar_id='${a1}'`),sat=i.locator('#itk-'+I);T('sorumlu kişi olarak gelir, toplantısı yazar',await sat.locator('[data-kiminle]').inputValue()==='Örnek Sorumlu'&&/10 Ara.* toplantısı/.test(await sat.innerText()),await sat.innerText());
    const og=await sat.locator('[data-kiminle]').innerHTML();T('öneriler: öğretmen, yönetici, hesaplar',/Örnek Öğretmen/.test(og)&&/Örnek Yönetici · Örnek Karar Evi/.test(og)&&/Siteyi kullananlar/.test(og));
    await sat.locator('[data-kiminle]').selectOption('Örnek Yönetici');await t(i,1300);T('kişi satırdan seçilir, iş bozulmaz',await q(`select ilgili||'|'||baslik||'|'||son_gun from isler where id='${I}'`)==='Örnek Yönetici|Programları topla <b>|2026-12-15');
    await sat.locator('[data-kiminle]').selectOption('*');await i.locator('[name=ilgili]').fill('Yeni Kişi');await i.locator('.itk-form .btn.primary').click();await t(i,1300);T('listede olmayan kişi yazılır',await sat.locator('[data-kiminle]').inputValue()==='Yeni Kişi');
    await i.locator('[data-suz]').selectOption({label:'Yeni Kişi (1)'});await t(i,300);T('kişiye göre süzülür',await i.locator('.itk-oge').count()===1);await i.locator('[data-suz]').selectOption('');await foto(i,'ki-liste');T('iş takibi taşmaz',await tas(i)<=0);
    // iki yönlü durum
    await sat.locator('.itk-bit').click();await t(i,1300);T('iş bitince karar yapıldı olur',await q(`select durum||(kapanis is not null) from toplanti_kararlari where id='${a1}'`)==='tamamtrue');
    await q(kim('08')+`select toplanti_karar_kaydet('${a1}',null,'Programları topla','x','2026-12-30','acik')`);T('karar açılınca iş açılır, son gün gelir',await q(`select durum||son_gun||(bitis is null) from isler where id='${I}'`)==='acik2026-12-30true');
    await q(kim('08')+`select is_durum('${I}','suruyor')`);T('sürüyor: karar açık kalır',await q(`select durum from toplanti_kararlari where id='${a1}'`)==='acik');
    await q(kim('08')+`select toplanti_karar_kaydet('${a1}',null,'Programları topla','x','2026-12-01','acik')`);T('son gün tanımdan önceye çekilince hata olmaz, sürüyor kalır',await q(`select durum||son_gun||tanim from isler where id='${I}'`)==='suruyor2026-12-012026-12-01');
    await q(kim('08')+`select toplanti_karar_kaydet('${a1}',null,'Programları topla','x',null,'iptal')`);T('karardan vazgeçilince iş kapanır',await q(`select durum from isler where id='${I}'`)==='iptal');
    await q(kim('08')+`select is_sil('${I}')`);T('iş silinince karar durur',await q(`select count(*) from toplanti_kararlari where id='${a1}'`)==='1');
    await q(kim('08')+`select toplanti_karar_sil('${a2}')`);T('karar silinince iş durur',await q(`select count(*) from isler where aciklama like 'Uzun%' and karar_id is null`)==='1');
    // telefon, sonraki toplantı
    const c=await ac_('isler.html',{width:390,height:844});T('telefonda taşmaz: iş takibi',await tas(c)<=0);await foto(c,'ki-tel-is');await git(c,'toplanti.html',2500);T('telefonda taşmaz: toplantı',await tas(c)<=0);await foto(c,'ki-tel-akis');
    await git(p,'toplanti.html',2500);await p.locator('[data-is=yeni][data-k=sef]').click();await p.locator('[data-form=yeni] .btn.primary').click();await t(p,1800);y=await m(p,'#tpl',9000);T('sonraki toplantıda eski karar kendi tarihiyle ayrı durur',/20 Aralık 2026 kararları/.test(y),y.slice(0,500));
    await foto(p,'ki-sonraki');
    // öğretmen rolü ve SQL'siz
    const o=await ac(0,U('03'));await git(o,'isler.html',2000);T('öğretmende karar kutusu yok',await o.locator('[data-a=kararsec]').count()===0);
    for(const x of [p,i])await x.route('**/rpc/is_kararlari*',r=>r.fulfill({status:404,contentType:'application/json',body:'{"code":"PGRST202","message":"Could not find the function public.is_kararlari"}'}));
    await git(p,'toplanti.html',2500);T('SQL yokken toplantı açılır, düğme çıkmaz',await p.locator('.tpl-top').count()===3&&await p.locator('[data-is=karar-is]').count()===0);await git(i,'isler.html',2000);T('SQL yokken iş takibi açılır',await i.locator('[data-kiminle]').count()>0);
    T('sayfa hatası yok',!err.length,err.join(' | '));
  } finally {await temizle();}
  console.log(kotu?kotu+' hata':'HEPSİ TAMAM');if(kotu)process.exitCode=1;
};
