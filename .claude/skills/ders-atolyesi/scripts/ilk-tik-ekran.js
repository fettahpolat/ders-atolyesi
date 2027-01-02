// Öğrenci girişi kalabalıkta (6.92): yalnız ilk tıklama sayılır, okunamayan kurum listesi "kurum yok" sayılmaz, meşgul sunucuda oturum silinmez.
module.exports=async({ac,git,t,m,foto,sql})=>{
  let kusur=0;const T=(ad,ok,ek)=>{if(!ok)kusur++;console.log(ok?'  geçti':'  KUSUR',ad,ok?'':'→ '+String(ek||'').slice(0,500))};
  const say={};let bozuk={},gec={};
  const bagla=p=>p.context().route(/supabase\.co\/rest\/v1\/rpc\//,async r=>{if(r.request().method()!=='POST')return r.fallback();const f=r.request().url().split('/').pop();say[f]=(say[f]||0)+1;
    if(gec[f])await new Promise(o=>setTimeout(o,gec[f]));
    if(bozuk[f]>0){bozuk[f]--;return r.fulfill({status:504,headers:{'access-control-allow-origin':'*'},contentType:'application/json',body:'{"code":"PGRST003","message":"Timed out acquiring connection from connection pool."}'})}return r.fallback()});
  const dug=(p,f)=>p.$eval(f+' [type=submit]',b=>({metin:b.textContent,kapali:b.disabled}));
  const cok=(p,f,n)=>p.$eval(f+' [type=submit]',(b,n)=>{for(let i=0;i<n;i++)b.click()},n);
  let p=await ac();await bagla(p);bozuk.ogr_kurumlar=1;
  await git(p,'portfolyo.html',6500);
  T('kurum listesi ikinci denemede gelir',await p.locator('#og-kurum option').count()>1,await m(p,'#og')+await m(p,'#og-yuk'));T('liste iki kez istendi',say.ogr_kurumlar===2,say.ogr_kurumlar);
  gec.ogr_sube_dogrula=2500;const kod='#og-kod-form',pin='#og-pin-form';
  await p.selectOption('#og-kurum',{label:'Deneme Bilgi Evi'});await p.fill('#og-kod','dene01');await cok(p,kod,5);await t(p,300);await cok(p,kod,5);
  let d=await dug(p,kod);T('ilk tıklamadan sonra düğme kapalı ve ne beklendiği yazılı',d.kapali&&/bekle/i.test(d.metin),JSON.stringify(d));await p.press('#og-kod','Enter');await foto(p,'ilk-tik-liste');
  await p.waitForSelector('.og-pick');T('10 tıklama ve Enter: sınıf listesi bir kez istendi',say.ogr_sube_dogrula===1,say.ogr_sube_dogrula);d=await dug(p,kod);T('liste gelince düğme açılır',!d.kapali&&/Sınıf Listesini Aç/.test(d.metin),JSON.stringify(d));
  await p.click('.og-pick >> nth=0');const PIN=(await sql(`select pin from ogrenciler where id='${await p.getAttribute('.og-pick >> nth=0','data-id')}'`))[1].trim();await p.fill('#og-pin','9999');gec.ogr_giris=1500;await cok(p,pin,4);await t(p,300);
  d=await dug(p,pin);T('girişte düğme kapalı',d.kapali&&/bekle/i.test(d.metin),JSON.stringify(d));T('beklerken başka ad seçilemez',await p.locator('.og-pick').first().isDisabled());
  await p.waitForSelector('#og .hmsg.hata');T('4 tıklama: giriş bir kez denendi',say.ogr_giris===1,say.ogr_giris);d=await dug(p,pin);T('yanlış PIN sonrası düğme açılır',!d.kapali,JSON.stringify(d));
  bozuk.ogr_giris=1;gec={};await p.fill('#og-pin',PIN);await cok(p,pin,3);await t(p,700);d=await dug(p,pin);T('sunucu meşgulse sırada olduğu yazar',d.kapali&&/sıradasın/.test(d.metin),JSON.stringify(d));await foto(p,'ilk-tik-sirada');
  await p.waitForSelector('#og [data-a="cikis"]',{timeout:15000,state:'attached'});T('kendiliğinden yeniden denendi ve girdi',say.ogr_giris===3,say.ogr_giris);
  T('sayfanın soruları tek istekte toplandı',say.ogr_toplu>0,JSON.stringify(say));
  /* meşgul sunucuda sayfa yenilenir: oturum durur */
  const tok=()=>p.evaluate(()=>localStorage.getItem('da_ogr_token'));const eski=await tok();bozuk={ogr_profil:2,ogr_toplu:2};await git(p,'portfolyo.html',1500);T('meşgulken oturum silinmez',await tok()===eski&&!!eski);
  await p.waitForSelector('#og [data-a="cikis"]',{timeout:25000,state:'attached'});T('sunucu açılınca portfolyo gelir',true);
  await sql(`update ogrenci_oturumlari set bitis=now()-interval '1 second' where anahtar='${eski}'`);await git(p,'portfolyo.html',3500);T('süresi dolan oturum yine kapanır',!(await tok())&&await p.locator('#og-kod-form').count()===1,await m(p,'#og'));
  await p.context().close();
  /* liste hiç gelmezse hata ve yeniden dene */
  p=await ac();await bagla(p);bozuk={ogr_kurumlar:99};await p.addInitScript(()=>{const s=setTimeout;window.setTimeout=(f,ms,...a)=>s(f,ms>1000&&ms<20000?50:ms,...a)});await git(p,'portfolyo.html',4000);
  T('liste hiç gelmezse kod kutusu değil hata çıkar',await p.locator('#og-kod-form').count()===0&&/kalabalık/.test(await m(p,'#og')),await m(p,'#og'));await foto(p,'ilk-tik-hata');
  bozuk={};await p.click('[data-a="giris-yenile"]');await p.waitForSelector('#og-kurum');T('yeniden dene çalışır',true);await p.context().close();
  console.log(kusur?kusur+' KUSUR':'Hepsi geçti');if(kusur)process.exit(1);
};
