// İşlem ve Algoritma, Oturum 13 (6.88): zengin tahta (kalem, kura, süre, robot denemesi, cevap açma, baskı), anında kontrol eden kâğıt, boş baskı, portfolyo.
//   SURE=300000 node tarayici.js oturum13-ekran.js      Ekransız hesap denemesi de buradadır (daDonguYol).
const K='00000000-0000-4000-8000-0000000000',DERS='ozelislemvealgoritma',KOD=DERS+'-13',TEL={width:390,height:844},TAH={width:1366,height:768},fs=require('fs'),path=require('path'),R=process.env.CIKTI||'/tmp/da-deneme/resim';
const {yol,en}=require('../../../../js/sunum-ders.js');
module.exports=async({ac,git,t,m,tas,foto,sql})=>{
  let kusur=0;const T=(ad,ok,ek)=>{if(!ok)kusur++;console.log(ok?'  geçti':'  KUSUR',ad,ok?'':'→ '+String(ek===undefined?'':ek).slice(0,500))};
  const s=async q=>{const[e,o]=await sql(q);if(e)T('SQL',false,e);return o},gor=(p,ad)=>p.screenshot({path:path.join(R,ad+'.png')});
  T('3 x [sağa, yukarı] altı adım',JSON.stringify(yol('ru',3,[0,5]))==='[[0,5],[1,5],[1,4],[2,4],[2,3],[3,3],[3,2]]');
  T('robot haritadan çıkmaz',['r','ru','rru'].every(p=>yol(p,en(p,[0,5],9,6),[0,5]).every(k=>k[0]<9&&k[1]>=0)));
  const KD=JSON.parse(fs.readFileSync(path.join(__dirname,'../../../../js/etkinlik/algoritma.json'),'utf8')).kagit;T('ipucu her yere var',KD.filter(x=>x.an).every(x=>x.Y.every((y,i)=>!Array.isArray(y[4])||x.an['y'+i])&&Object.values(x.an).every(y=>y.length===2)));
  // Ders ve 32 konusu 54'ten; 4A şubesi, öğrenci b8 (jeton8, kâğıt) ve b9 (jeton9, telefon)
  await s(`insert into dersler(kod,zumre_id,ad,sinif,renk,renk_acik,aktif,panelden,kurum_turu) select '${DERS}',zumre_id,'İşlem ve algoritma','4. Sınıf','#2b6fab','#e6eef5',true,true,'bilgi_evi' from dersler where kod='robotik' on conflict do nothing`);
  await s(fs.readFileSync(path.join(__dirname,'../../../../supabase/54_etkinlik_kagitlari.sql'),'utf8'));
  await s(`insert into ogretmen_ders(ogretmen_id,ders_id,durum) select '${K}03',id,'onaylandi' from dersler where kod='${DERS}' on conflict do nothing;
    insert into subeler(id,ders_id,ogretmen_id,ad,kurum_id,sinif_kodu) select '${K}a8',(select id from dersler where kod='${DERS}'),ogretmen_id,'Deneme 4A',kurum_id,'ALGO8' from subeler where id='${K}a1' on conflict do nothing;
    insert into ogrenciler(id,sube_id,etiket,ad_soyad,pin) values('${K}b8','${K}a8','Ö08','Deneme Öğrenci','1008'),('${K}b9','${K}a8','Ö09','Örnek Çocuk','1009') on conflict do nothing; insert into ogrenci_oturumlari(anahtar,ogrenci_id) values('jeton8','${K}b8'),('jeton9','${K}b9') on conflict do nothing`);
  const hata=[];const dinle=p=>p.on('pageerror',e=>hata.push(e.message.split('\n')[0]));
  const tasti=p=>p.evaluate(()=>{const e=document.querySelector('.slide.on .sl');return[e.scrollHeight-e.clientHeight,e.scrollWidth-e.clientWidth,getComputedStyle(e).getPropertyValue('--olcek')]});

  const tahta=async()=>{ // öğretmenin tahtası
    const g=await ac(0,K+'03',TAH);dinle(g);await git(g,`ders.html?k=${KOD}&tahta=1`,1500);await g.waitForSelector('.drt .slide.on',{timeout:15000});await t(g,1500);
    T('12 sayfa',await m(g,'#cnt')==='1 / 12',await m(g,'#cnt'));
    T('süre, kura, kalem, tam ekran, yazdır düğmeleri',(await g.$$eval('.bnav button',l=>l.filter(b=>b.offsetWidth).map(b=>b.textContent+b.title).join('|'))).match(/Süre.*Kura.*Kalem.*Tam ekran.*Yazdır/s),await m(g,'.bnav'));
    T('canlı ders düğmesi de var',await g.locator('#cnl-dug').isVisible().catch(()=>false));
    for(let i=1;i<=12;i++){const o=await tasti(g);T(`sayfa ${i} sığıyor`,o[0]<=2&&o[1]<=2,o);if(+o[2]&&+o[2]<.75)console.log('   küçüldü',i,o[2]);await gor(g,'o13-tahta-'+String(i).padStart(2,'0'));if(i<12){await g.click('#enext');await t(g,420)}}
    T('▶ ◀ metinde kalmadı (emoji çıkmasın)',!/[▲▼◀▶]/.test(await g.$$eval('.drt .slide',l=>l.map(x=>x.textContent).join(''))));
    // robot
    await g.evaluate(()=>{location.hash='#5'});await t(g,500);T('başta 3 x [sağa yukarı]',await m(g,'.dng-n')==='3'&&await g.locator('.dng-ic .okc').count()===2);
    await g.click('[data-n="1"]');T('sayı 4 olur, uzun kod 8 ok',await m(g,'.dng-n')==='4'&&await g.locator('.dng-ok .okc').count()===8);T('düğmeye basınca sayfa çevrilmez',await m(g,'#cnt')==='5 / 12');
    await g.click('.dng-harita');T('haritaya dokununca sayfa çevrilmez',await m(g,'#cnt')==='5 / 12');
    await g.click('[data-kos]');await t(g,1400);T('tur sayılıyor',/tur.*\/ 4/.test(await m(g,'.dng-tur')),await m(g,'.dng-tur'));await gor(g,'o13-robot');await g.waitForFunction(()=>/Bitti/.test(document.querySelector('.dng-tur').textContent),null,{timeout:15000});T('biter: 4 tur, 8 adım',/4 tur.*8 adım/.test(await m(g,'.dng-tur')));
    await g.click('[data-p="rru"]');T('uzun parçada sayı haritaya göre sınırlanır',+(await m(g,'.dng-n'))<=4);
    T('soru olan sayfalarda kura düğmesi, 9. sayfada da',await g.$$eval('.drt .slide .hand',l=>l.length>2&&l.every(x=>x.querySelectorAll('.ksor').length===1))&&await g.locator('.sl-soru .note .ksor').count()===1);
    // cevap
    await g.evaluate(()=>{location.hash='#9'});await t(g,500);T('cevap başta gizli',await g.locator('.slide.on .drt-cv:visible').count()===0);await g.locator('.slide.on [data-cevap]').first().click();T('cevap açılır, sayfa çevrilmez',/7 x \[/.test(await m(g,'.slide.on .drt-soru li'))&&await m(g,'#cnt')==='9 / 12',await m(g,'.slide.on .drt-soru li'));await gor(g,'o13-cevap');
    T('kâğıt bağlantısı doğru',(await g.getAttribute('[data-kagit]','href'))===`etkinlik.html?k=${KOD}&e=13-1`,await g.getAttribute('[data-kagit]','href'));
    // araçlar
    await g.locator('.bnav button',{hasText:'Süre'}).click();T('süre açılır',await g.locator('.tpanel').isVisible());await g.locator('.tpanel .tx').click();
    await g.locator('.bnav button',{hasText:'Kura'}).click();await t(g,1500);T('kura 4A listesinden',/^[12]$|Deneme/.test(await g.locator('.kpanel input').inputValue())&&/giriş yapan/.test(await m(g,'.kbilgi')),await m(g,'.kpanel'));await gor(g,'o13-kura');await g.locator('.kpanel .tx').click();
    await g.locator('.bnav button',{hasText:'Kalem'}).click();await t(g,900);await g.mouse.move(400,300);await g.mouse.down();for(let i=0;i<12;i++)await g.mouse.move(400+i*22,300+(i%2)*40);await g.mouse.up();await t(g,500);T('kalem çiziyor, sayfa çevrilmiyor',await m(g,'#cnt')==='9 / 12'&&await g.evaluate(()=>{const c=[...document.querySelectorAll('.stage canvas')];return c.some(x=>x.width&&x.getContext('2d').getImageData(0,0,x.width,x.height).data.some(v=>v))}));await gor(g,'o13-kalem');
    await g.keyboard.press('Escape');await t(g,300);
    await g.setViewportSize({width:1032,height:703});await g.emulateMedia({media:'print'});await t(g,400);const bt=await g.$$eval('.drt .slide',l=>l.map((x,i)=>{const e=x.querySelector('.sl'),r=x.getBoundingClientRect(),a=[...e.children].filter(c=>c.offsetHeight).map(c=>c.getBoundingClientRect());return[i+1,Math.round(r.top-Math.min(...a.map(c=>c.top))),Math.round(Math.max(...a.map(c=>c.bottom))-r.bottom)]}).filter(x=>x[1]>1||x[2]>1));T('baskıda hiçbir sayfa kesilmez',!bt.length,JSON.stringify(bt));const pdf=await g.pdf({preferCSSPageSize:true,path:path.join(R,'o13-tahta-baski.pdf')});const sy=(pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g)||[]).length;T('baskıda 12 yatay sayfa',sy===12,sy);await g.emulateMedia({media:'screen'});await g.setViewportSize(TAH);
    // listede olmayan oturum eski düz sunumla açılır
    await git(g,`ders.html?k=${DERS}-12&tahta=1`,2500);T('Oturum 12 düz sunumla açılır',await g.locator('.dr-tahta').count()===1&&await g.locator('.drt').count()===0);
    await git(g,`ders.html?k=${KOD}`,3500);T('konu sayfasında boş kâğıt düğmesi',await g.locator('.etk-bosyaz').count()===1);T('öğretmende “Konuyu öğren” yok',!/Konuyu öğren/.test(await m(g,'#dr',9000)));await foto(g,'o13-ogretmen-konu');await g.context().close()};

  const tel=async()=>{ // telefonda öğrenci: anlatım
    const p=await ac(9,null,TEL);dinle(p);await git(p,'portfolyo.html',2500);await git(p,`ders.html?k=${KOD}`,2500);T('öğrencide konu anlatımı düğmesi',/Konuyu öğren/.test(await m(p,'#dr',3000)));T('öğrencide boş baskı düğmesi yok',await p.locator('.etk-bosyaz').count()===0);T('telefonda konu taşmaz',await tas(p)<=0,await tas(p));await foto(p,'o13-tel-konu');
    await p.click('text=Konu anlatımını aç');await p.waitForSelector('.drt .slide.on',{timeout:15000});await t(p,1200);T('öğrencide kura, kalem, süre yok',await p.locator('.bnav .tool:visible').count()===0);
    for(let i=1;i<=12;i++){const o=await tasti(p);T(`telefonda sayfa ${i} yana taşmaz`,o[1]<=2&&await tas(p)<=0,o);if([1,3,5,9,10].includes(i))await gor(p,'o13-tel-'+i);if(i<12){await p.click('#enext');await t(p,300)}}
    await p.click('.bx');await p.waitForSelector('.dr-bas',{timeout:9000});await git(p,`etkinlik.html?k=${KOD}&e=13-1`,2500);await p.locator('[data-k0="3"]').scrollIntoViewIfNeeded();await p.locator('[data-k0="3"]').click();await p.locator('[data-y="3"]').click();await t(p,400);T('telefonda dokunarak yapıştırır, hemen ✓',await p.locator('.et-is.d').count()===1&&/Doğru/.test(await m(p,'#et-anlik')),await m(p,'#et-anlik'));T('telefonda kâğıt taşmaz',await tas(p)<=0);await gor(p,'o13-tel-kagit');await p.context().close()};

  const kagit=async()=>{ // öğrencinin kâğıdı → kayıt → portfolyo → öğretmen
    const p=await ac(8,null,TAH);dinle(p);await git(p,'portfolyo.html',2500);await git(p,`etkinlik.html?k=${KOD}&e=13-1`,1500);await p.waitForSelector('#et-anlik',{timeout:12000});await t(p,600);
    const koy=async(k,y)=>{const n=p.locator(`[data-k0="${k}"]`),a=await n.boundingBox();await p.mouse.move(a.x+20,a.y+8);await p.mouse.down();const z=await p.locator(`[data-y="${y}"]`).boundingBox();await p.mouse.move(a.x+60,a.y-20,{steps:4});await p.mouse.move(z.x+z.width/2,z.y+z.height/2,{steps:8});await p.mouse.up();await t(p,350)};
    T('başta işaret yok',await p.locator('.et-is').count()===0&&/0 \/ 5 doğru/.test(await m(p,'#et-anlik')),await m(p,'#et-anlik'));await foto(p,'o13-kagit-bos');
    await p.evaluate(()=>window.scrollTo(0,document.body.scrollHeight));await t(p,200);
    await koy(0,0);T('doğru kart hemen ✓',await p.locator('.et-is.d').count()===1&&/1 \/ 5.*Doğru! Yukarı/.test(await m(p,'#et-anlik')),await m(p,'#et-anlik'));
    await koy(5,2);T('yanlış kart hemen ✗ ve ipucu',await p.locator('.et-is.y').count()===1&&/iki ok birlikte/.test(await m(p,'#et-anlik')),await m(p,'#et-anlik'));T('boş yer yanlış sayılmaz',await p.locator('.et-is').count()===2);T('ipucu çalışırken ekranda',await p.$eval('#et-anlik',e=>{const r=e.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight+1}));
    // çizim
    await p.click('[data-arac=kalem]');await p.click('[data-r="#dc2626"]');const kg=await p.locator('#et-kagit').boundingBox(),nk=(x,y)=>[kg.x+x/595.3*kg.width,kg.y+y/713.2*kg.height];
    await p.evaluate(()=>document.querySelector('[data-y="2"]').scrollIntoView({block:'center'}));await t(p,250);const kg2=await p.locator('#et-kagit').boundingBox(),n2=(x,y)=>[kg2.x+x/595.3*kg2.width,kg2.y+y/713.2*kg2.height];
    for(let e=0;e<=20;e++){const a=e/20*2*Math.PI,q=n2(95+22*Math.cos(a),436+13*Math.sin(a));if(!e){await p.mouse.move(...q);await p.mouse.down()}else await p.mouse.move(...q)}await p.mouse.up();await t(p,300);T('çizim yanlış işaretini ve ipucunu silmez',await p.locator('.et-is.y').count()===1&&/iki ok birlikte/.test(await m(p,'#et-anlik')),await m(p,'#et-anlik'));await gor(p,'o13-kagit-ekran');await foto(p,'o13-kagit-yanlis');
    await p.waitForFunction(()=>/Kaydedildi/.test(document.getElementById('et-durum').textContent),null,{timeout:12000});
    let v=JSON.parse(await s(`select jsonb_build_object('k',jsonb_array_length(veri->'k'),'c',jsonb_array_length(veri->'c'),'p',puan,'t',toplam,'v',teslim is not null)::text from etkinlik_kagitlari where ogrenci_id='${K}b8'`)||'{}');T('yarım çalışma da kaydedildi: 2 kart, 1 çizim, 1/5',v.k===2&&v.c===1&&v.p===1&&v.t===5&&!v.v,JSON.stringify(v));
    await p.click('[data-arac=el]');await p.evaluate(()=>window.scrollTo(0,document.body.scrollHeight));await t(p,200);
    for(const[k,y]of[[1,1],[2,2],[3,3],[4,4]])await koy(k,y);T('hepsi doğru',await p.locator('.et-anlik.tam').count()===1&&/5 \/ 5.*Hepsi doğru/.test(await m(p,'#et-anlik')),await m(p,'#et-anlik'));
    await p.click('#et-geri');T('geri alınca işaret de geri gelir',/4 \/ 5/.test(await m(p,'#et-anlik')),await m(p,'#et-anlik'));await p.click('#et-ileri');
    await p.click('#et-ver');await p.waitForFunction(()=>/öğretmenine gitti/.test(document.getElementById('et-durum').textContent));await p.evaluate(()=>window.scrollTo(0,0));await foto(p,'o13-kagit-tam');
    await p.click('#et-kontrol');T('Kontrol et hâlâ çalışır',/Hepsi doğru/.test(await m(p,'#et-sonuc')));T('öğrencide boş baskı yok',await p.locator('#et-bosyaz').count()===0);
    await p.evaluate(()=>Object.keys(localStorage).filter(k=>/^da_etk_/.test(k)).forEach(k=>localStorage.removeItem(k)));await git(p,`etkinlik.html?k=${KOD}&e=13-1`,2500);T('başka bilgisayarda aynı hâlde açılır',/5 \/ 5/.test(await m(p,'#et-anlik'))&&await p.locator('#et-svg path').count()===1);
    // portfolyo
    await git(p,'portfolyo.html?sekme=projeler',3500);await p.waitForSelector('.etk-kucuk',{timeout:9000});T('portfolyoda kâğıt',/Çalışma kâğıtlarım \(1\).*Kod Sıkıştırma.*Oturum 13.*5 \/ 5 doğru.*Öğretmene verildi/.test(await m(p,'#kagit-port',900)),await m(p,'#kagit-port',900));
    T('küçük resimde 5 kart ve çizim',await p.locator('.etk-kucuk .et-k').count()===5&&await p.locator('.etk-kucuk .et-svg path').count()===1);T('sekmede sayı',/Portfolyo Galerim \(1\)/.test(await m(p,'.psekme',900)));await t(p,600);await foto(p,'o13-portfolyo');await p.locator('.etk-port li').first().screenshot({path:path.join(R,'o13-kucuk.png')});
    await p.setViewportSize(TEL);await t(p,500);T('telefonda portfolyo taşmaz',await tas(p)<=0,await tas(p));await foto(p,'o13-portfolyo-tel');
    // eski kâğıtta anında kontrol yok, eskisi gibi çizilir
    await p.setViewportSize(TAH);await git(p,`etkinlik.html?k=${DERS}-17&e=17-1`,2500);T('öbür kâğıtta anında kontrol yok',await p.locator('#et-kagit').count()===1&&await p.locator('#et-anlik').count()===0);await p.context().close();

    const g=await ac(0,K+'03',TAH);dinle(g);await g.addInitScript(()=>{window.BASKI=[];window.print=()=>{window.BASKI.push([document.querySelectorAll('.et-k').length,document.querySelectorAll('.et-is').length,[...document.querySelectorAll('.et-t')].filter(x=>x.value).length]);if(window.OTO!==0)setTimeout(()=>window.dispatchEvent(new Event('afterprint')),50)}});
    await git(g,`ders.html?k=${KOD}`,3500);T('öğretmen tabloda görür',/Deneme Öğrenci.*Verildi.*5\/5.*Örnek Çocuk/.test(await m(g,'#dr-etk',600)),await m(g,'#dr-etk',600));await g.locator('.etk-tablo a').first().click();await g.waitForSelector('#et-anlik');await t(g,900);T('öğretmen öğrencinin kâğıdını işaretli görür',await g.locator('.et-is.d').count()===5&&await g.locator('#et-svg path').count()===1);T('öğrencinin kâğıdında boş baskı yok, Yazdır var',await g.locator('#et-bosyaz').count()===0&&await g.locator('#et-yaz').count()===1);await foto(g,'o13-ogretmen-kagit');
    await g.emulateMedia({media:'print'});await g.evaluate(()=>window.dispatchEvent(new Event('beforeprint')));let d=await g.pdf({preferCSSPageSize:true,printBackground:true,path:path.join(R,'o13-kagit-dolu.pdf')});T('dolu kâğıt tek sayfa',(d.toString('latin1').match(/\/Type\s*\/Page[^s]/g)||[]).length===1);await g.emulateMedia({media:'screen'});
    // öğretmenin kendi denemesi varken boş basılır, deneme geri gelir
    await git(g,`etkinlik.html?k=${KOD}&e=13-1`,2500);await g.locator('[data-k0="0"]').click();await g.locator('[data-y="0"]').click();await t(g,300);T('öğretmen dokunarak da yapıştırır',await g.locator('.et-is.d').count()===1);
    await g.click('#et-bosyaz');await t(g,400);T('boş basıldı: kart, işaret, yazı yok',JSON.stringify(await g.evaluate(()=>window.BASKI))==='[[0,0,0]]',JSON.stringify(await g.evaluate(()=>window.BASKI)));T('deneme geri geldi',await g.locator('.et-k').count()===1&&/1 \/ 5/.test(await m(g,'#et-anlik')));
    await git(g,`etkinlik.html?k=${KOD}&e=13-1&yazdir=1`,3000);T('konu sayfasındaki düğme baskıyı kendisi açar',JSON.stringify(await g.evaluate(()=>window.BASKI))==='[[0,0,0]]',JSON.stringify(await g.evaluate(()=>window.BASKI)));
    await g.evaluate(()=>{window.OTO=0;document.getElementById('et-bosyaz').click()});await g.emulateMedia({media:'print'});await g.evaluate(()=>window.dispatchEvent(new Event('beforeprint')));d=await g.pdf({preferCSSPageSize:true,printBackground:true,path:path.join(R,'o13-kagit-bos.pdf')});T('boş kâğıt tek sayfa',(d.toString('latin1').match(/\/Type\s*\/Page[^s]/g)||[]).length===1);await g.emulateMedia({media:'screen'});
    // öğretmenin öğrenci görünümü
    await git(g,`portfolyo.html?gorunum=${K}b8&sekme=projeler`,4500);await g.waitForSelector('.etk-kucuk',{timeout:9000}).catch(()=>{});T('öğretmen portfolyoda da görür',/Çalışma kâğıtlarım \(1\)/.test(await m(g,'#kagit-port',400)),await m(g,'#og',900));T('oradan öğrencinin kâğıdı açılır',(await g.getAttribute('.etk-res','href').catch(()=>''))===`etkinlik.html?k=${KOD}&e=13-1&ogr=${K}b8`);await foto(g,'o13-ogretmen-portfolyo');await g.context().close();
    // SQL 97 canlıda yokken bölüm gizlenir, sayfa bozulmaz
    const q=await ac(8,null,TAH);dinle(q);await q.route(/rpc\/ogr_etkinlik_portfolyo/,r=>r.fulfill({status:404,headers:{'access-control-allow-origin':'*'},contentType:'application/json',body:'{"code":"PGRST202","message":"Could not find the function"}'}));await git(q,'portfolyo.html?sekme=projeler',3500);T('97 yokken bölüm yok, portfolyo açık',await q.locator('#kagit-port').count()===0&&/Portfolyo Galerim/.test(await m(q,'#og',3000)));await q.context().close()};
  const kosu=async(ad,f)=>{try{await f()}catch(e){T(ad+' yarım kaldı',false,e.message)}};
  await Promise.all([kosu('tahta',tahta),kosu('telefon',tel),kosu('kâğıt',kagit)]);
  T('sayfa hatası yok',!hata.length,[...new Set(hata)].join(' | '));
  console.log(kusur?kusur+' KUSUR':'Oturum 13: HEPSİ GEÇTİ');process.exitCode=kusur?1:0;if(kusur)process.exit(1);
};
