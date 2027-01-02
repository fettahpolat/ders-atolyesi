// Zümre takibi (86, 6.78) ve zümre toplantısı gündemi: yetki, dönem ayrımı, kayıt kuralları, ekran. tarayici.js ile; önce kur.sh.
const U=n=>'00000000-0000-4000-8000-0000000000'+n;
module.exports=async({ac,git,t,m,tas,foto,sql})=>{
  let kotu=0;const T=(a,k,e)=>{console.log((k?'  ✓ ':'  ✗ ')+a+(k?'':' → '+(e||'')));if(!k)kotu++};
  const q=async s=>{const [e,o]=await sql(s);if(e)throw new Error(e);return o},red=async(s,re)=>{const [e]=await sql(s);return re.test(e)},kim=n=>`set t.uid='${U(n)}'; set role authenticated; `;
  const temizle=()=>q(`delete from zumre_defter; delete from toplantilar; delete from kurumlar where ad like 'Örnek % Evi'`);
  await temizle();
  await q(`insert into kurumlar(ad,tur) values('Örnek Birinci Evi','bilgi_evi'),('Örnek İkinci Evi','bilgi_evi')`);
  const Z=await q(`select zumre_id from profiller where id='${U('08')}'`),D=await q(`select id from donemler where aktif limit 1`),K1=await q(`select id from kurumlar where ad='Örnek Birinci Evi'`),K2=await q(`select id from kurumlar where ad='Örnek İkinci Evi'`);
  const kay=(n,o,id)=>kim(n)+`select zumre_defter_kaydet(${id?`'${id}'`:'null'},'${Z}','${JSON.stringify(Object.assign({donem_id:D,yari:1},o))}')`,lis=(n,y=1)=>kim(n)+`select zumre_defter_listesi('${Z}','${D}',${y})`;
  const err=[],baskan=async ekran=>{const p=await ac(0,U('08'),ekran);await p.addInitScript(u=>localStorage.setItem('da_rol',JSON.stringify({kisi:u,kod:'zumre',ad:'Zümre başkanı'})),U('08'));p.on('pageerror',e=>err.push(e.message));return p};
  try{
    for(const [n,ad] of [['03','öğretmen'],['09','başka zümrenin başkanı']]){
      T(ad+' okuyamaz',await red(lis(n),/zümre başkanı görür/));T(ad+' yazamaz',await red(kay(n,{tur:'ilke',ad:'x'}),/zümre başkanı yazar/));
      T(ad+' taşıyamaz',await red(kim(n)+`select zumre_defter_kopyala('${Z}','${D}',2)`,/zümre başkanı yazar/));}
    for(const f of [`zumre_defter_listesi('${Z}','${D}',1)`,`zumre_defter_kaydet(null,'${Z}','{}')`,'zumre_defter_sil(null)',`zumre_defter_kopyala('${Z}','${D}',1)`])T('girişsiz çağrılamaz: '+f.split('(')[0],await red('set role anon; select '+f,/permission denied/));
    for(const r of ['anon','authenticated'])T(r+' tabloyu okuyamaz',await red(`set role ${r}; select * from zumre_defter`,/permission denied/));
    T('dağıtılan toplamı aşamaz',await red(kay('08',{tur:'malzeme',ad:'Set',toplam:5,dagit:{[K1]:3,[K2]:3}}),/fazla olamaz/));
    T('bitiş başlangıçtan önce olamaz',await red(kay('08',{tur:'gorev',kurum_id:K1,gun:3,ogretmen:'A',bas:'12:00',bit:'10:00'}),/sonra olmalı/));
    T('tek saat yazılamaz',await red(kay('08',{tur:'gorev',kurum_id:K1,gun:3,ogretmen:'A',bas:'12:00'}),/birlikte/));
    T('tanınmayan tür',await red(kay('08',{tur:'ogrenci',ad:'x'}),/geçersiz/));T('boş ad',await red(kay('08',{tur:'ilke',ad:' '}),/yaz/));
    const I=await q(kay('08',{tur:'ilke',ad:'Gizli'}));T('başkası kimliğini bilse de silemez',await red(kim('09')+`select zumre_defter_sil('${I}')`,/bulunamadı/));T('başkası düzeltemez',await red(kay('09',{ad:'y'},I),/zümre başkanı yazar/));
    await q(kim('08')+`select zumre_defter_sil('${I}')`);
    // ekran
    const p=await baskan();p.on('dialog',d=>d.accept().catch(()=>{}));
    const secDonem=async y=>{await p.locator('#zt-don').selectOption(D+'|'+y);await t(p,1200)},sek=async k=>{await p.locator(`[data-a=sekme][data-k=${k}]`).click();await t(p,400)},gonder=async()=>{await p.locator('form.itk-form .btn.primary').click();await t(p,1200)},yazi=()=>m(p,'#zt',6000);
    await git(p,'zumre-takibi.html',2500);await secDonem(1);
    T('menüde bağlantı',await p.locator('.yan-nav a[href$="zumre-takibi.html"]').count()===1);T('dönem boş uyarısı',/Bu dönem henüz boş/.test(await yazi()),await yazi());
    const k=p.locator(`li[data-ev="${K1}"]`);await k.locator('[name=yonetici]').fill('Yönetici <b>Bir');await k.locator('[name=program]').selectOption('geldi');await t(p,1500);
    T('yönetici ve program kaydedilir, tek satır',await q(`select count(*)||(min(veri->>'yonetici'))||min(veri->>'program') from zumre_defter where tur='kurum'`)==='1Yönetici <b>Birgeldi');T('rozet güncellenir',/Program geldi/.test(await k.innerText()));
    await sek('gorev');
    const gorev=async(o,ev,g,b,s)=>{await p.locator('[data-a=yeni]').click();await p.locator('[name=ogretmen]').fill(o);await p.locator('[name=kurum_id]').selectOption(ev);await p.locator('[name=gun]').selectOption(g);if(b){await p.locator('[name=bas]').fill(b);await p.locator('[name=bit]').fill(s)}await gonder()};
    await gorev('Işık Öğretmen',K1,'3','10:00','12:00');T('dağılımda görünür',/10\.00–12\.00/.test(await yazi())&&!/çakışıyor/.test(await yazi()),await yazi());
    await gorev('ışık öğretmen',K2,'3','11:00','13:00');T('aynı kişinin çakışan saati söylenir',await p.locator('.zt-gun .cakis').count()===2);
    await gorev('Başka Öğretmen',K2,'5');T('saatsiz yazılabilir',/Saat yok/.test(await yazi()));await foto(p,'zt-dagilim');T('masaüstünde taşmaz',await tas(p)<=0);
    await sek('malzeme');await p.locator('[data-a=yeni]').click();await p.locator('[name=ad]').fill('Kutu oyunu');const evler=await p.locator('.zt-dag input').count();await p.locator('[name=toplam]').fill(String(evler*5+1));await p.locator('[name=geldi]').check();await p.locator('[data-a=esit]').click();
    T('eşit paylaştırır, artanı söyler',/5 tane yazıldı, 1 tane arttı/.test(await p.locator('[data-hata]').innerText()));await gonder();T('kalan hesaplanır',/1 tane dağıtılmadı/.test(await yazi()),await yazi());await foto(p,'zt-malzeme');
    await p.locator('[data-a=duzenle]').click();await p.locator('.zt-dag input').first().fill('99');await gonder();T('fazla dağıtım formda söylenir',/fazla olamaz/.test(await p.locator('[data-hata]').innerText()));await p.locator('[data-a=vazgec]').click();
    await sek('etkinlik');await p.locator('[data-a=yeni]').click();await p.locator('[name=ad]').fill('Algoritma tiyatrosu');await gonder();T('etkinlik eklenir, eksik dersler söylenir',/Algoritma tiyatrosu/.test(await yazi())&&/Etkinliği yazılmamış dersler/.test(await yazi()));
    await sek('ilke');await p.locator('[data-a=yeni]').click();await p.locator('[name=ad]').fill('Birlikte ilerleriz');await p.locator('[name=not]').fill('Kimse öne geçmez');await gonder();T('ilke eklenir',/Kimse öne geçmez/.test(await yazi()));
    await secDonem(2);T('yeni dönem boş başlar',/Bu dönem henüz boş/.test(await yazi())&&!/Birlikte/.test(await yazi()));
    await p.locator('[data-a=kopya]').click();await t(p,1500);T('önceki dönemden gelir, dağılım gelmez, program yeniden toplanır',await q(`select string_agg(tur||coalesce(veri->>'program',''),',' order by tur) from zumre_defter where yari=2`)==='etkinlik,ilke,kurumtoplanacak,malzeme');
    T('dolu döneme yeniden taşınmaz',await red(kim('08')+`select zumre_defter_kopyala('${Z}','${D}',2)`,/kayıt var/));
    await secDonem(1);T('eski dönem durur',/Birlikte ilerleriz/.test(await yazi()));await p.locator('[data-a=duzenle]').click();await p.locator('[data-a=sil]').click();await t(p,1200);T('silinir',/İlke yazılmadı/.test(await yazi()));
    // telefon
    await sek('kurum');await foto(p,'zt-evler');
    const c=await baskan({width:390,height:844});
    for(const s of ['kurum','gorev','malzeme','etkinlik','ilke']){await git(c,'zumre-takibi.html?sekme='+s,1800);T('telefonda taşmaz: '+s,await tas(c)<=0);await foto(c,'zt-tel-'+s)}
    // zümre toplantısı
    const yari=await c.locator('#zt-don').inputValue().then(v=>v.split('|')[1]);await q(kay('08',{yari:+yari,tur:'ilke',ad:'Toplantıda görünen ilke'}));
    // yalnız nottan oluşan danışman tutanağı yeni gündeme düzen olmaz
    await q(kim('08')+`select toplanti_kaydet(null,'${Z}','{"kime":"danisman","tarih":"2026-12-01","maddeler":[{"k":"ozel","ad":"Eski not","dk":5,"not":"x"}]}')`);await q(`update toplantilar set durum='yapildi'`);
    await git(p,'toplanti.html',3000);T('dört muhatap',await p.locator('.tpl-kk').count()===4);T('eksik program söylenir',/ders programı toplanmadı/.test(await m(p,'#tpl',9000)));
    await p.locator('[data-is=yeni][data-k=danisman]').click();await p.locator('[data-form=yeni] .btn.primary').click();await t(p,1800);T('tutanak yeni gündemi bozmaz',/Öğrenme durumu/.test(await m(p,'#tpl',9000))&&!/Eski not/.test(await m(p,'#tpl',9000)));
    await p.locator('[data-is=geri]').click();await p.locator('[data-is=yeni][data-k=zumre]').click();await p.locator('[data-form=yeni] .btn.primary').click();await t(p,1800);
    let y=await m(p,'#tpl',12000);T('zümre gündemi ve ilkeler',/Zümre toplantısı/.test(y)&&/Konuyu öğrenemeyen/.test(y)&&/Toplantıda görünen ilke/.test(y)&&/Yıl sonu etkinliği/.test(y),y.slice(0,600));await foto(p,'zt-toplanti');T('toplantı taşmaz',await tas(p)<=0);
    await p.locator('[data-is=sun]').click();await t(p,600);T('sunum açılır',/Zümre toplantısı/.test(await p.locator('.tpl-sun').innerText()));await p.locator('.tpl-sun [data-s=kapat]').click();
    // yetkisiz ve SQL'siz
    const o=await ac(0,U('03'));await git(o,'zumre-takibi.html',2000);T('öğretmene kapalı',/zümre başkanı içindir/.test(await m(o,'#zt',900)),await m(o,'#zt',900));T('öğretmen menüsünde yok',await o.locator('.yan-nav a[href$="zumre-takibi.html"]').count()===0);
    await p.route('**/rpc/zumre_defter_listesi*',r=>r.fulfill({status:404,contentType:'application/json',body:'{"code":"PGRST202","message":"Could not find the function public.zumre_defter_listesi in the schema cache"}'}));
    await git(p,'zumre-takibi.html',2000);T('SQL yokken sayfa söyler',/henüz açılmadı/.test(await m(p,'#zt',900)));await git(p,'toplanti.html',2800);T('SQL yokken toplantı açılır',await p.locator('.tpl-kk').count()===4);
    T('sayfa hatası yok',!err.length,err.join(' | '));
  } finally {await temizle();}
  console.log(kotu?kotu+' hata':'HEPSİ TAMAM');if(kotu)process.exitCode=1;
};
