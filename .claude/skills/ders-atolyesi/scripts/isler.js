// İş takibi (82, 6.75): kim kime iş verir, talep, süre, bitti işareti, ayrı listeler, gizlilik. tarayici.js ile; önce kur.sh.
const U=n=>'00000000-0000-4000-8000-0000000000'+n;
module.exports=async({ac,git,t,m,tas,foto,sql})=>{
  let kotu=0;const T=(a,k,e)=>{console.log((k?'  ✓ ':'  ✗ ')+a+(k?'':' → '+(e||'')));if(!k)kotu++};
  const q=async s=>{const [e,o]=await sql(s);if(e)throw new Error(e);return o},red=async(s,re)=>{const [e]=await sql(s);return re.test(e)},kim=n=>`set t.uid='${U(n)}'; set role authenticated; `;
  // geçici kişiler: iki koordinatör (04, 05), kurum yöneticisi (06)
  const temizle=async()=>{await q(`delete from isler; delete from kurum_uyeleri where kisi_id in ('${U('04')}','${U('05')}','${U('06')}'); delete from auth.users where id in ('${U('04')}','${U('05')}','${U('06')}')`)};
  await temizle();
  await q(`insert into auth.users(id,email,raw_user_meta_data) values('${U('04')}','k04@deneme','{"ad_soyad":"Birinci Koordinatör"}'),('${U('05')}','k05@deneme','{"ad_soyad":"İkinci Koordinatör"}'),('${U('06')}','k06@deneme','{"ad_soyad":"Kurum Yöneticisi"}');
    set session_replication_role=replica; update profiller p set durum='aktif',unvan=v.u,yetkiler=(select yetkiler from unvanlar where kod=v.u) from (values('${U('04')}'::uuid,'koordinator'),('${U('05')}','koordinator'),('${U('06')}','kurum_yoneticisi')) v(i,u) where p.id=v.i`);
  const is=(kimden,o)=>kim(kimden)+`select is_kaydet(null,'${JSON.stringify(o)}')`;
  try{
    const l=async n=>JSON.parse(await q(kim(n)+'select is_kisiler()')).map(x=>(x.ust?'+':'-')+x.id.slice(-2)).sort().join(' ');
    T('zümre başkanı: üstte iki koordinatör ve kurum yöneticisi, altta kendi öğretmeni',await l('08')==='+04 +05 +06 -03',await l('08'));
    T('öbür zümrenin başkanı bu öğretmene iş veremez',await l('09')==='+04 +05 +06',await l('09'));
    T('kurum yöneticisi başka kurumun öğretmenini görmez',!(await l('06')).includes('03'),await l('06'));
    T('koordinatör herkese iş verir',await l('04')==='-03 -06 -08 -09',await l('04'));
    T('aşağıdan yukarı iş verilmez',await red(is('08',{tur:'is',alanlar:[U('04')],baslik:'xx'}),/iş veremezsin/));
    T('yukarıdan aşağı talep olmaz',await red(is('04',{tur:'talep',alanlar:[U('08')],baslik:'xx'}),/talep gönderemezsin/));
    T('son gün tanımdan önce olamaz',await red(is('08',{tur:'kendi',baslik:'xx',tanim:'2026-12-10',son_gun:'2026-12-09'}),/önce olamaz/));
    for(const f of ['is_kisiler()','is_listesi()',"is_kaydet(null,'{}')",'is_yeni_sayi()','is_gunu_sayi()',"is_durum(null,'bitti')",'is_sil(null)'])T('girişsiz çağrılamaz: '+f,await red('set role anon; select '+f,/permission denied/));
    for(const r of ['anon','authenticated'])for(const x of ['isler','is_hareketleri'])T(r+' '+x+' okuyamaz',await red(`set role ${r}; select * from ${x}`,/permission denied/));
    const rol=(p,k,ad)=>p.addInitScript(([u,k,ad])=>{localStorage.setItem('da_rol',JSON.stringify({kisi:u,kod:k,ad}))},[p._u,k,ad]);
    const gir=async(n,ekran,k,ad)=>{const p=await ac(0,U(n),ekran);p._u=U(n);if(k)await rol(p,k,ad);await git(p,'isler.html',2500);return p};
    // koordinatör zümre başkanına iş verir
    let k=await gir('04',undefined,'koordinator','Koordinatör');await k.locator('[data-a=sekme][data-k=verdim]').click();await k.locator('[data-a=yeni]').click();
    await k.locator('.itk-kisi label',{hasText:'Deneme Başkan'}).locator('input').check();await k.locator('[name=baslik]').fill('Dönem raporunu hazırla <b>');await k.locator('[data-a=sure][data-k="7"]').click();
    await foto(k,'isler-ver');await k.locator('.itk-form .btn.primary').click();await t(k,1200);
    T('iş verildi, süre 7 gün',/7 gün süre/.test(await m(k,'#itk',3000))&&/henüz görmedi/.test(await m(k,'#itk',3000)),await m(k,'#itk',3000));
    T('zilde yeni iş',await q(kim('08')+'select is_yeni_sayi()')==='1');T('öbür koordinatör görmez',await q(kim('05')+'select is_listesi()')==='[]');
    T('başkası durum değiştiremez',await red(kim('05')+`select is_durum((select id from isler limit 1),'bitti')`,/bulunamadı|permission denied/));
    // zümre başkanı
    const ID=await q('select id from isler');
    T('veren kendisi bitti diyemez',await red(kim('04')+`select is_durum('${ID}','bitti')`,/yapan kişi/));
    let b=await gir('08',undefined,'zumre','Zümre başkanı');
    T('gelen iş kendiliğinden açılır',/Birinci Koordinatör \(Koordinatör\) verdi/.test(await m(b,'#itk',3000)),await m(b,'#itk',3000));T('menüde sayı',await b.locator('#yan-is .yan-say').textContent()==='1');
    await b.locator('[data-a=ac]').click();await t(b,900);T('açınca görüldü olur',await q(kim('08')+'select is_yeni_sayi()')==='0'&&await b.locator('#yan-is .yan-say').isHidden());
    await b.locator('[data-f=not] textarea').fill('Verileri topluyorum');await b.locator('[data-f=not] .btn').first().click();await t(b,1000);await foto(b,'isler-gelen');
    T('koordinatöre bildirim düşer',await q(kim('04')+'select is_yeni_sayi()')==='1');
    await b.locator('.itk-bit').click();await t(b,1000);T('bitti: açık listeden çıkar',/Kapanan \(1\)/.test(await m(b,'#itk',3000)),await m(b,'#itk',3000));
    await git(k,'isler.html?sekme=verdim',2000);await k.locator('[data-a=biten][data-k="1"]').click();T('koordinatör bittiğini ve süresini görür',/Aynı gün bitti, zamanında/.test(await m(k,'#itk',3000)),await m(k,'#itk',3000));
    await k.locator('[data-a=ac]').click();await t(k,500);await k.locator('[data-a=sor]').click();await k.locator('[data-f=sor] textarea').fill('Tablo eksik');await k.locator('[data-f=sor] .btn.primary').click();await t(k,1000);
    T('koordinatör eksikle geri açar',await q('select durum||(bitis is null) from isler')==='aciktrue');
    // talep
    await b.locator('[data-a=sekme][data-k=talep]').click();await b.locator('[data-a=yeni]').click();await b.locator('select[name=alan]').selectOption({label:'İkinci Koordinatör · Koordinatör'});await b.locator('[name=baslik]').fill('12 sete pil');await b.locator('.itk-form .btn.primary').click();await t(b,1200);
    T('talep gönderildi',/Yanıt bekliyor/.test(await m(b,'#itk',3000)),await m(b,'#itk',3000));
    let k2=await gir('05',{width:390,height:844},'koordinator','Koordinatör');await k2.locator('[data-a=ac]').click();await t(k2,600);T('telefonda taşmaz',await tas(k2)<=0);await foto(k2,'isler-talep-tel');
    await k2.locator('[data-a=sor][data-k=red]').click();await k2.locator('[data-f=sor] textarea').fill('Bütçe Ocak ayında');await k2.locator('[data-f=sor] .btn.primary').click();await t(k2,1000);
    await git(b,'isler.html?sekme=talep',2000);await b.locator('[data-a=biten][data-k="1"]').click();await b.locator('[data-a=ac]').click();await t(b,500);T('ret nedeni zümre başkanına ulaşır',/Karşılanmadı[^]*Bütçe Ocak ayında/.test(await m(b,'#itk',3000)),await m(b,'#itk',3000));
    // ayrı listeler: aynı kişi iki rolde
    for(const [ad,gun] of [['Yönetim işi','2026-12-01'],['İkinci iş','']]){await git(b,'isler.html?sekme=kendi',1500);await b.locator('[data-a=yeni]').click();await b.locator('[name=baslik]').fill(ad);if(gun){await b.locator('[name=tanim]').fill(gun);await b.locator('[data-a=sure][data-k="3"]').click();}await b.locator('.itk-form .btn.primary').click();await t(b,1000);}
    T('geciken iş belli olur',/gün gecikti/.test(await m(b,'#itk',3000)),await m(b,'#itk',3000));await foto(b,'isler-kendi');T('masaüstünde taşmaz',await tas(b)<=0);
    let o=await gir('08',{width:390,height:844},'ogretmen','Öğretmen');await o.evaluate(()=>document.querySelectorAll('.ogrrol-dug').forEach(x=>{let k=x;while(k.parentNode!==document.body)k=k.parentNode;k.remove()}));T('öğretmen rolünde yönetim işi görünmez',!/Yönetim işi/.test(await m(o,'#itk',3000))&&/Yönetim listende/.test(await m(o,'#itk',3000)),await m(o,'#itk',3000));
    await o.locator('[data-a=yeni]').click();await o.locator('[name=baslik]').fill('Sınıf işi');await o.locator('.itk-form .btn.primary').click();await t(o,1000);T('öğretmen listesi taşmaz',await tas(o)<=0);await foto(o,'isler-ogretmen-tel');
    await git(b,'isler.html?sekme=kendi',1500);T('sınıf işi yönetim listesinde yok',!/Sınıf işi/.test(await m(b,'#itk',3000)));
    // öğretmen
    let h=await gir('03');await h.locator('[data-a=yeni]').click();await h.locator('[name=baslik]').fill('Yoklama dosyası');await h.locator('.itk-form .btn.primary').click();await t(h,1000);
    T('öğretmen kendi listesini tutar, iş veremez',/Yoklama dosyası/.test(await m(h,'#itk',3000))&&await h.locator('[data-k=verdim]').count()===0);
    T('kendi listesi kimseye görünmez',!/Yoklama/.test(await q(kim('08')+'select is_listesi()'))&&!/Yoklama/.test(await q(kim('04')+'select is_listesi()')));
    await h.locator('[data-a=ac]').click();await h.locator('[data-a=sil]').click();await t(h,1000);T('silinir',/Listen boş/.test(await m(h,'#itk',3000)));
    T('verilen iş silinemez',await red(kim('08')+`select is_sil('${ID}')`,/kendi listendeki/));
    // SQL canlı değilken
    await h.route('**/rpc/is_listesi*',r=>r.fulfill({status:404,contentType:'application/json',body:'{"code":"PGRST202","message":"Could not find the function public.is_listesi without parameters in the schema cache"}'}));
    await git(h,'isler.html',2000);T('SQL yokken sayfa bozulmaz',/henüz açılmadı/.test(await m(h,'#itk',3000)),await m(h,'#itk',3000));
  } finally {await temizle();}
  console.log(kotu?kotu+' hata':'HEPSİ TAMAM');if(kotu)process.exitCode=1;
};
