// Scratch atölyesi (6.85): ekran yüksekliğine sığma, 5 saniyelik otomatik kayıt, Dosya > Bilgisayarına kaydet. tarayici.js ile; BOLUM=boy|kayit|proje|ortak|konu (boşsa hepsi).
const K='00000000-0000-4000-8000-0000000000',EKRAN={width:1366,height:650};
module.exports=async({ac,git,t,m,tas,foto,sql})=>{
  let kotu=0;const T=(a,k,e)=>{console.log((k?'  ✓ ':'  ✗ ')+a+(k?'':' → '+JSON.stringify(e===undefined?'':e)));if(!k)kotu++};
  const B=process.env.BOLUM||process.env.EKRAN||'hepsi',bol=b=>B==='hepsi'||B===b;
  const cer=p=>p.frames().find(f=>/scratch3\/index/.test(f.url())&&f.parentFrame()===p.mainFrame());
  const hazir=async(p,id)=>{await p.waitForFunction(id=>{const f=document.getElementById(id);try{return f&&f.contentWindow.Scratch3Api&&f.contentWindow.daScratchVM&&/^SHOWING/.test(f.contentWindow.daScratchStore.getState().scratchGui.projectState.loadingState)&&f.contentDocument.querySelector('.blocklyToolboxDiv,.blocklyToolbox,[class*=blocks_blocks]')}catch(e){return false}},id||'sc3-frame',{timeout:60000});await t(p,1500);
    /* ekran kartı olmayan makinede çıkan WebGL uyarısı tıklamayı örtmesin */await cer(p).addStyleTag({content:'.ReactModal__Overlay:has([class*="webgl-modal"]){display:none!important}'})};
  const kaydir=(p,x)=>p.evaluate(x=>document.getElementById('sc3-frame').contentWindow.daScratchVM.postSpriteInfo({x}),x); // kuklayı sahnede taşımak gibi
  const x=p=>p.evaluate(()=>{const v=document.getElementById('sc3-frame').contentWindow.daScratchVM;return v.runtime.targets.find(q=>!q.isStage).x});
  const durum=p=>p.$eval('.sc-cubuk .sc3-durum',e=>e.innerText);
  const bekle=async(p,re,sn)=>{const son=Date.now()+(sn||12)*1000;let d='';while(Date.now()<son){d=await durum(p).catch(()=>'');if(re.test(d))return d;await t(p,200)}return ''};
  const ogr=async n=>(await sql(`select ogr_token_bul('jeton${n}')`))[1];
  const liste=async id=>JSON.parse((await sql(`select coalesce(json_agg(json_build_object('id',p.id,'b',p.baslik,'s',p.surum,'ad',p.dosya_adi,'u',p.ozet->>'uygulama','d',length(d.icerik_b64)) order by p.olusturma),'[]') from ogrenci_projeleri p left join ogrenci_proje_dosya d on d.proje_id=p.id where p.ogrenci_id='${id}'`))[1]);
  const menu=async(p,yazi)=>{const f=cer(p);await f.locator('[class*="menu-bar_menu-bar-item"]',{hasText:'Dosya'}).first().click();await t(p,500);await f.locator('[class*="menu_menu-item"]',{hasText:yazi}).first().click({timeout:5000})};
  const temiz=id=>sql(`delete from ogrenci_projeleri where ogrenci_id='${id}'`);

  if(bol('boy')){
    const olc=(p,id)=>p.evaluate(id=>{const f=document.getElementById(id),r=f.getBoundingClientRect(),d=f.contentDocument.documentElement,al=[...f.contentDocument.querySelectorAll('[class*="sprite-selector_add-button"],[class*="action-menu_main-button"]')].map(e=>e.getBoundingClientRect().bottom);return{ust:Math.round(r.top),alt:Math.round(r.bottom),vh:innerHeight,y:scrollY,boy:Math.round(r.height),ic:d.scrollHeight-d.clientHeight,ekle:al.length?Math.round(Math.max(...al)):0}},id);
    await Promise.all([['alcak',EKRAN],['orta',{width:1440,height:789}],['genis',{width:1920,height:950}]].map(async([ad,vp])=>{
      const p=await ac(2,null,vp);await git(p,'portfolyo.html?sekme=atolye',500);await hazir(p);let o=await olc(p,'sc3-frame');
      T(ad+': Scratch ekranın altına tam oturuyor',o.alt<=o.vh&&o.vh-o.alt<=14&&o.y===0,o);T(ad+': yüksekliğin çoğu Scratch’in',o.boy>=o.vh-130,o);
      T(ad+': düzenleyicinin içi taşmıyor',o.ic<=0,o);T(ad+': kukla ekleme düğmesi görünüyor',o.ekle>0&&o.ekle<=o.boy,o);T(ad+': yana taşma yok',await tas(p)<=0,await tas(p));
      await p.screenshot({path:'/tmp/da-deneme/resim/scratch-'+ad+'.png',timeout:90000});
      if(ad==='alcak'){await p.setViewportSize({width:1366,height:800});await t(p,800);o=await olc(p,'sc3-frame');T('pencere büyüyünce yeniden oturuyor',o.alt<=o.vh&&o.vh-o.alt<=14&&o.ic<=0,o);
        await p.locator('.sc-cubuk [data-a=tw-tam]').click();await t(p,500);o=await olc(p,'sc3-frame');T('tam ekran çalışıyor',o.vh-o.alt<=1&&o.ust<70,o)}
      await p.context().close()}));
    const h=await ac(0,K+'03',EKRAN);await git(h,'scratch.html',500);await h.waitForFunction(()=>document.querySelector('#sc-frame[src]'),null,{timeout:20000});await hazir(h,'sc-frame');const o=await olc(h,'sc-frame');
    T('öğretmen sayfası da oturuyor',o.alt<=o.vh&&o.vh-o.alt<=14&&o.ic<=0,o);await h.screenshot({path:'/tmp/da-deneme/resim/scratch-ogretmen.png',timeout:90000});await h.context().close();
    const c=await ac(2,null,{width:390,height:844});await git(c,'portfolyo.html?sekme=atolye',500);await hazir(c);T('telefonda yana taşma yok',await tas(c)<=0,await tas(c));await c.screenshot({path:'/tmp/da-deneme/resim/scratch-telefon.png',timeout:90000});await c.context().close();
  }

  if(bol('kayit')){
    const id=await ogr(1);await temiz(id);const p=await ac(1,null,EKRAN);let gonderilen=[];p.on('request',r=>{if(/ogr_proje_kaydet/.test(r.url())&&r.method()==='POST')gonderilen.push(Date.now())});
    await git(p,'portfolyo.html?sekme=atolye',500);await hazir(p);await t(p,11000);
    T('dokunulmadan kayıt açılmıyor',gonderilen.length===0&&(await liste(id)).length===0,await liste(id));
    const f=cer(p),b=await f.locator('.blocklyFlyout .motion_movesteps').first().boundingBox();
    await p.mouse.move(b.x+12,b.y+14);await p.mouse.down();await p.mouse.move(b.x+260,b.y+60,{steps:8});await p.mouse.move(b.x+330,b.y+90,{steps:4});await p.mouse.up();const an=Date.now();
    const d=await bekle(p,/kaydedildi ✓/,15);let l=await liste(id);
    T('blok sürüklenince kendiliğinden kaydediliyor',l.length===1&&l[0].u==='scratch3'&&l[0].d>1000,[d,l]);T('ilk kayıt en geç 7 saniyede',gonderilen.length&&gonderilen[0]-an<7000,gonderilen[0]-an);
    const n0=gonderilen.length;await t(p,11000);T('değişmeyince yeniden gönderilmiyor',gonderilen.length===n0,gonderilen.length-n0);
    gonderilen=[];for(let i=1;i<=21;i++){await kaydir(p,i);await t(p,1000)}
    const ara=gonderilen.slice(1).map((v,i)=>v-gonderilen[i]);T('çalışırken 5 saniyede bir kaydediliyor',gonderilen.length>=3&&gonderilen.length<=5&&ara.every(v=>v>3500&&v<7500),ara);
    l=await liste(id);T('hep aynı projenin üstüne',l.length===1&&l[0].s>=4,l);
    // bağlantı kopunca
    await p.context().route(/ogr_proje_kaydet/,r=>r.abort());await kaydir(p,77);T('bağlantı yokken söyleniyor',!!await bekle(p,/Kaydedilemedi, yeniden/,12),await durum(p));
    await p.context().unroute(/ogr_proje_kaydet/);T('bağlantı gelince kendiliğinden kaydediliyor',!!await bekle(p,/kaydedildi ✓/,30),await durum(p));
    // ad kutusu
    const ad=f.locator('[class*="project-title-input"] input, input[class*="project-title-input"]').first();await ad.fill('Uzay Oyunum');await ad.press('Enter');await bekle(p,/Uzay Oyunum/,12);l=await liste(id);T('ad kutusu portfolyodaki adı değiştiriyor',l.length===1&&l[0].b==='Uzay Oyunum',l);
    // bilgisayara kaydet
    const once=(await liste(id))[0].s,[inen]=await Promise.all([p.waitForEvent('download',{timeout:15000}).catch(()=>null),menu(p,/Bilgisayar[ıi]na kaydet/i)]);
    T('Dosya > Bilgisayarına kaydet dosyayı indiriyor',!!inen&&inen.suggestedFilename()==='Uzay Oyunum.sb3',inen&&inen.suggestedFilename());
    if(inen){const y=require('fs').readFileSync(await inen.path());T('inen dosya Scratch projesi',y[0]===80&&y[1]===75&&y.includes('project.json'),y.length)}
    T('indirmek portfolyoyu değiştirmiyor',(await liste(id))[0].s===once,await liste(id));await p.screenshot({path:'/tmp/da-deneme/resim/scratch-kayit.png',timeout:90000});await p.context().close();
  }

  if(bol('proje')){
    const id=await ogr(2);await temiz(id);const p=await ac(2,null,EKRAN);await git(p,'portfolyo.html?sekme=atolye',500);await hazir(p);
    await kaydir(p,11);await bekle(p,/kaydedildi ✓/);const ilk=(await liste(id))[0];
    // son saniyedeki değişiklik sekme değişince kaybolmaz
    await kaydir(p,42);await p.locator('.psekme [data-s=projeler]').click();await p.waitForFunction(()=>!document.getElementById('sc3-frame'));await t(p,1500);let l=await liste(id);T('sekme değişince son değişiklik kaydedildi',l.length===1&&l[0].s>ilk.s,l);
    await p.locator('.psekme [data-s=atolye]').click();await hazir(p);T('geri dönünce proje yerinde',await x(p)===42,await x(p));const s1=(await liste(id))[0].s;await t(p,7000);T('açmak kayıt yapmıyor',(await liste(id))[0].s===s1,await liste(id));
    // sayfa yenilenip galeriden devam
    await git(p,'portfolyo.html?sekme=projeler',2500);await p.locator(`[data-a=pr-devam][data-id="${ilk.id}"]`).first().click();await hazir(p);await t(p,1500);T('Devam et projeyi açıyor',await x(p)===42,await x(p));
    await kaydir(p,50);await bekle(p,/kaydedildi ✓/);l=await liste(id);T('devam edilen projenin üstüne kaydediyor',l.length===1&&l[0].id===ilk.id,l);
    // Dosya > Yeni eski projeyi ezmez. Düzenleyici eski projeyi boşaltıp yenisini açarken gelen kayıt da (en kötü an) boş dosya yazmamalı
    await p.evaluate(()=>{const w=document.getElementById('sc3-frame').contentWindow,v=w.daScratchVM,a=v.clear;v.clear=function(){a.apply(v,arguments);w.Scratch3Api.degistir();window.bosAn=(window.bosAn||0)+1;window.daScratch3Kaydet()}});
    await menu(p,/^Yeni$/);await t(p,3000);T('Yeni boş proje açıyor',await x(p)===0,await x(p));await kaydir(p,5);await bekle(p,/kaydedildi ✓/);l=await liste(id);T('Dosya > Yeni ayrı proje oluyor',l.length===2,l);
    const eski=(await sql(`select icerik_b64 from ogrenci_proje_dosya where proje_id='${ilk.id}'`))[1];T('eski proje yerinde, boşken kaydedilmedi',eski.length>1000&&l[0].id===ilk.id&&await p.evaluate(()=>window.bosAn>0),l);
    // yükleme formu otomatik kaydedilen projenin üstüne yazmaz
    await p.setInputFiles('#pr-dosya',{name:'baska.sb3',mimeType:'application/octet-stream',buffer:Buffer.from(eski,'base64')});await t(p,1500);
    T('form çizilince hangi projenin üstüne yazacağını söylüyor',/yeni hâlini kaydet/.test(await m(p,'#yukle-kutu h2')),await m(p,'#yukle-kutu h2'));
    // + Yeni proje
    await p.locator('.psekme [data-s=scratch]').click();await t(p,1200);await p.locator('[data-yeni]').first().click();await hazir(p);T('+ Yeni proje boş açılıyor',await x(p)===0,await x(p));
    await kaydir(p,9);await bekle(p,/kaydedildi ✓/);l=await liste(id);T('+ Yeni proje ayrı kaydediliyor',l.length===3,l);
    // silinen projede çalışmak yeni kayıt açar
    await sql(`delete from ogrenci_projeleri where id='${l[2].id}'`);await kaydir(p,10);await t(p,13000);l=await liste(id);T('silinen projenin çalışması yeni proje olarak kaydediliyor',l.length===3,l);
    await p.context().close();
  }

  if(bol('ortak')){
    const id=await ogr(1),ik=await ogr(2);await sql(`delete from ogrenci_projeleri where baslik like 'Ortak deneme%'`);
    const p=await ac(1,null,EKRAN);await git(p,'portfolyo.html?sekme=atolye',500);await hazir(p);await p.evaluate(()=>document.getElementById('sc3-frame').contentWindow.Scratch3Api.adYaz('Ortak deneme'));await kaydir(p,8);await bekle(p,/Ortak deneme/);
    const [,pid]=await sql(`select id from ogrenci_projeleri where baslik='Ortak deneme' and ogrenci_id='${id}'`);T('önceden yazılan ad kullanılıyor',!!pid);
    const [e]=await sql(`insert into proje_ortaklari(proje_id,ogrenci_id,sube_id,durum) select '${pid}',id,sube_id,'onayli' from ogrenciler where id='${ik}'`);if(e)console.log('ORTAK',e);
    await sql(`update ogrenci_projeleri set surum=surum+1 where id='${pid}'`);const [,sv]=await sql(`select surum from ogrenci_projeleri where id='${pid}'`);
    await kaydir(p,31);T('arkadaşı değiştirince kayıt duruyor ve söylüyor',!!await bekle(p,/Arkadaşın bu ortak projeyi değiştirdi/,12),await durum(p));await t(p,6000);
    T('arkadaşının işi ezilmiyor',(await sql(`select surum from ogrenci_projeleri where id='${pid}'`))[1]===sv);
    await p.locator('.sc-cubuk [data-a=sc3-kopya]').click();await bekle(p,/benim kopyam/);T('kendi kopyası ayrı proje oluyor',(await sql(`select count(*) from ogrenci_projeleri where ogrenci_id='${id}' and baslik='Ortak deneme (benim kopyam)'`))[1]==='1');await p.context().close();
    // öğretmenin öğrenci görünümü hiçbir şey kaydetmez
    const h=await ac(0,K+'03',EKRAN);let yaz=0;h.on('request',r=>{if(/ogr_proje_kaydet/.test(r.url()))yaz++});const [,sb]=await sql(`select sube_id from ogrenciler where id='${id}'`);
    await git(h,'portfolyo.html?gorunum='+id+'&sube='+sb+'&sekme=atolye',3000);if(await h.locator('#sc3-frame').count()){await hazir(h);await kaydir(h,3);await t(h,7000);T('öğretmenin öğrenci görünümünde kayıt yok',yaz===0,yaz)}else T('öğretmen görünümü açıldı',false,await m(h,'main'));
    await sql(`delete from ogrenci_projeleri where baslik like 'Ortak deneme%'`);await h.context().close();
  }
  // konudan açılınca konu başına 5, bağımsızda sınırsız (92, 6.85.1)
  if(bol('konu')){
    const id=await ogr(3);await temiz(id);const kn=async()=>JSON.parse((await sql(`select coalesce(json_agg(json_build_object('b',p.baslik,'k',o.kod) order by p.olusturma),'[]') from ogrenci_projeleri p left join oturumlar o on o.id=p.oturum_id where p.ogrenci_id='${id}'`))[1]);
    const konu=p=>p.$eval('.sc-cubuk .sc3-konu',e=>e.innerText).catch(()=>'');
    for(let i=1;i<=4;i++)await sql(`select ogr_proje_kaydet('jeton3','robotik-2','Eski ${i}','a.sb3','sb3',60,'{}',repeat('QUJD',20))`);
    const p=await ac(3,null,EKRAN);await git(p,'portfolyo.html?oturum=robotik-2&sekme=atolye',500);await hazir(p);T('konudan açılınca konusu yazıyor',/Oturum 2 \(4\/5/.test(await konu(p)),await konu(p));
    await kaydir(p,3);await bekle(p,/kaydedildi ✓/);await t(p,1200);let l=await kn();T('beşinci proje konuya kaydediliyor',l.length===5&&l[4].k==='robotik-2',l);T('sayı güncelleniyor',/5\/5/.test(await konu(p)),await konu(p));
    await kaydir(p,4);await t(p,7000);T('beşinciye çalışmak sürüyor',(await kn()).length===5&&!/dolu/.test(await konu(p)),await konu(p));
    await menu(p,/^Yeni$/);await t(p,2500);T('konu dolunca söyleniyor',/5 projen dolu/.test(await konu(p)),await konu(p));await p.screenshot({path:'/tmp/da-deneme/resim/scratch-konu-dolu.png',timeout:90000});
    await kaydir(p,6);await bekle(p,/kaydedildi ✓/);l=await kn();T('altıncı çalışma kaybolmuyor, konudan bağımsız kaydediliyor',l.length===6&&l[5].k===null&&l.filter(q=>q.k==='robotik-2').length===5,l);await p.context().close();
    const r=await ac(3,null,EKRAN);await git(r,'portfolyo.html?sekme=atolye',500);await hazir(r);T('menüden açılınca bağımsız',/Konudan bağımsız/.test(await konu(r)),await konu(r));await kaydir(r,7);await bekle(r,/kaydedildi ✓/);l=await kn();T('menüden açılan konuya yazılmıyor',l.length===7&&l[6].k===null,l);
    // başka bilgisayarda dolmuş konu: site bilmeden gönderir, veritabanı durdurur
    await sql(`delete from ogrenci_projeleri where ogrenci_id='${id}' and baslik in ('Eski 1','Eski 2')`);await git(r,'portfolyo.html?oturum=robotik-2&sekme=atolye',500);await hazir(r);
    for(let i=1;i<=2;i++)await sql(`select ogr_proje_kaydet('jeton3','robotik-2','Araya ${i}','a.sb3','sb3',60,'{}',repeat('QUJD',20))`);
    await kaydir(r,8);T('araya dolan konuda da kaydediliyor',!!await bekle(r,/kaydedildi ✓/,20),await durum(r));l=await kn();T('araya dolan konuda 5 kalıyor',l.filter(q=>q.k==='robotik-2').length===5&&l.filter(q=>q.k===null).length===3,l);
    await r.context().close();await temiz(id);
  }
  if(kotu){console.log(kotu+' hata');process.exit(1)}console.log('Scratch atölyesi tamam');
};
