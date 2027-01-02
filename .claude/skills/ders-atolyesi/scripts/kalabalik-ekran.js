// Kalabalıkta site (6.93): arama ayrıca yoklanmaz, canlı ders yoklaması haber verir; sunucu doluyken sayfa hata vermez, sıra yazısı çıkar ve gider; kayıt bir kez yazılır.
module.exports=async({ac,git,t,m,foto,sql})=>{
  let kusur=0;const T=(ad,ok,ek)=>{if(!ok)kusur++;console.log(ok?'  geçti':'  KUSUR',ad,ok?'':'→ '+String(ek||'').slice(0,500))};
  const B1='00000000-0000-4000-8000-0000000000b1',B2='00000000-0000-4000-8000-0000000000b2',SB='00000000-0000-4000-8000-0000000000a1';
  await sql(`delete from sesli_aramalar; insert into sohbet_ayar(sube_id,yazi,ses,arama) values('${SB}',true,true,true) on conflict(sube_id) do update set yazi=true,ses=true,arama=true`);
  let say={},bozuk={};
  const bagla=p=>p.context().route(/supabase\.co\/rest\/v1\//,async r=>{if(r.request().method()==='OPTIONS')return r.fallback();const f=r.request().url().split('/').pop().split('?')[0];say[f]=(say[f]||0)+1;
    if(bozuk[f]>0){bozuk[f]--;return r.fulfill({status:504,headers:{'access-control-allow-origin':'*'},contentType:'application/json',body:'{"code":"PGRST003","message":"Timed out acquiring connection from connection pool."}'})}return r.fallback()});
  const p=await ac(1);await bagla(p);await git(p,'portfolyo.html',5000);
  T('canlı ders yoklaması arama haberini de taşır',await p.evaluate(()=>window.DA_CANLI_GEC>Date.now()),JSON.stringify(say));
  say={};await t(p,24000);T('24 saniyede arama hiç sorulmadı, canlı ders soruldu',!say.ogr_arama_bak&&say.ogr_canli>=1&&say.ogr_canli<=2,JSON.stringify(say));
  await sql(`insert into sesli_aramalar(sube_id,arayan_id,aranan_id,teklif) values('${SB}','${B2}','${B1}','v=0 deneme teklifi, yirmi harften uzun')`);
  await p.waitForSelector('.ses-ort',{timeout:22000}).catch(()=>{});T('arayan olunca ekran çalar',/Seni arıyor/.test(await m(p,'body',4000)),await m(p,'body'));await foto(p,'kalabalik-arama');
  await p.click('.ses-ort [data-s=bitir]').catch(()=>{});await t(p,800);T('reddedilince kapanır',(await sql(`select durum from sesli_aramalar where aranan_id='${B1}' order by olusturma desc limit 1`))[1].trim()==='reddedildi');
  // sayfadaki haber (yayın kanalı) da hemen baktırır
  say={};await p.evaluate(()=>document.dispatchEvent(new Event('da-arama')));await t(p,1200);T('yayın haberi gelince bir kez bakılır',say.ogr_arama_bak===1,JSON.stringify(say));
  // sunucu dolu: sayfa hata göstermez
  say={};bozuk={ogr_toplu:2,ogr_ortaklarim:3,sistem_modulleri:1};await git(p,'portfolyo.html',1500);
  await p.waitForSelector('#da-sira',{timeout:8000}).catch(()=>{});T('sırada beklendiği yazar',/kalabalık, sırada bekleniyor/.test(await m(p,'#da-sira')),await m(p,'body'));await foto(p,'kalabalik-sira');
  await p.waitForSelector('#og [data-a="cikis"]',{timeout:30000,state:'attached'});await p.waitForFunction(()=>!document.getElementById('da-sira'),null,{timeout:30000}).catch(()=>{});
  T('yer açılınca sayfa gelir, yazı gider',await p.locator('#da-sira').count()===0&&!/okunamadı|yüklenemedi|bağlanılamadı|hata/i.test(await m(p,'#og',6000)),await m(p,'#og',3000));
  T('sunucu yoğunken aralıklar açılır, sonra kapanır',await p.evaluate(()=>{const k=DA_YUK.k;DA_YUK.k=8;const a=daAra(10000);DA_YUK.k=1;const b=daAra(10000);DA_YUK.k=k;return a>=80000&&b<=13000}));
  // kayıt: dolu sunucuda kendiliğinden yeniden gider, bir kez yazılır
  say={};bozuk={ogr_arkadas_mesaj_gonder:2};await sql(`delete from arkadas_mesajlar where metin='kalabalik denemesi'`);
  const ad=await p.evaluate(()=>daSupa().then(s=>s.rpc('ogr_arkadas_mesaj_gonder',{p_token:localStorage.getItem('da_ogr_token'),p_arkadas:'00000000-0000-4000-8000-0000000000b2',p_metin:'kalabalik denemesi'})).then(r=>r.error?r.error.message:'tamam'));
  T('mesaj kendiliğinden yeniden gönderildi ve bir kez yazıldı',ad==='tamam'&&say.ogr_arkadas_mesaj_gonder===3&&(await sql(`select count(*) from arkadas_mesajlar where metin='kalabalik denemesi'`))[1].trim()==='1',ad+JSON.stringify(say));
  await sql(`delete from arkadas_mesajlar where metin='kalabalik denemesi';delete from sesli_aramalar`);
  await p.context().close();console.log(kusur?kusur+' KUSUR':'Hepsi geçti');if(kusur)process.exit(1);
};
