// Drive'a şifreli taşınan öğrenci dosyaları ekranda (80, 6.73.1): geliştirici başlatır, öğrenci ve öğretmen eskisi gibi indirir. tarayici.js ile, miniflare@4 gerekir.
const {Miniflare}=require('miniflare'),{dis,G}=require('./kurye-sahte'),fs=require('fs'),path=require('path');
const KOK=path.resolve(__dirname,'../../../..'),U=n=>'00000000-0000-4000-8000-0000000000'+n;
module.exports=async({ac,git,t,m,tas,foto,sql})=>{
  let kotu=0;const T=(a,k,e)=>{console.log((k?'  ✓ ':'  ✗ ')+a+(k?'':' → '+(e||'')));if(!k)kotu++};
  const site='http://localhost:'+(process.env.PORT||8175);
  await sql("delete from gizli_dosyalar; delete from dosya_cop; update dosya_ayar set kurye_ozet=null, acik=false");
  const mf=new Miniflare({modules:true,script:fs.readFileSync(KOK+'/kurye/kurye.js','utf8'),compatibilityDate:'2026-06-01',kvNamespaces:['DEPO'],bindings:{SUPABASE_URL:'https://x.supabase.co',SUPABASE_ANAHTAR:'k',SITELER:site,GOOGLE_KIMLIK:'g',GOOGLE_GIZLI:'s',KURULUM_SIFRESI:'cok-uzun-sifre-1'},outboundService:dis});
  const depo=await mf.getKVNamespace('DEPO');await depo.put('gizli','deneme');await depo.put('yenileme','x');
  const kurye=(await mf.ready).origin;
  const kur=async(p)=>{await p.context().route(/js\/ayarlar\.js/,r=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync(KOK+'/js/ayarlar.js','utf8').replace(/"kurye": "[^"]*"/,'"kurye": "'+kurye+'"')}));return p};
  const ic='örnek proje içeriği '.repeat(500),b64=Buffer.from(ic).toString('base64');
  await sql("delete from ogrenci_projeleri where baslik='Taşınan proje'");
  const [e,pid]=await sql(`select ogr_proje_kaydet('jeton1',null,'Taşınan proje','tasinan.stl','stl',${ic.length},'{}','${b64}')->>'id'`);T('proje yüklendi',!e,e);
  const [,yer]=await sql(`select sube_id||' '||ogrenci_id from ogrenci_projeleri where id='${pid}'`),[sube,ogr]=yer.split(' ');
  await sql("update ogrenci_projeleri set guncelleme=now()-interval '2 days'");
  const [,mid]=await sql(`insert into mesajlar(sube_id,ogrenci_id,yon,dosya_ad,dosya_tur,dosya_boyut,olusturma) values('${sube}','${ogr}','ogr','taşınan.pdf','pdf',9,now()-interval '2 days') returning id`);
  await sql(`insert into mesaj_dosya values('${mid}','${Buffer.from('mesaj eki').toString('base64')}')`);
  await sql("insert into veli_izinleri(ogrenci_id,surum,ad,yakinlik,izinler) select id,1,'Deneme Veli','anne','{\"drive\":true,\"foto\":true,\"ses\":true}' from ogrenciler");
  // geliştirici panelinden başlat
  for(const [ad,ekran] of [['masa',{width:1280,height:900}],['telefon',{width:390,height:844}]]){
    const s=await kur(await ac(0,U('08'),ekran));
    await s.addInitScript(u=>localStorage.setItem('da_rol',JSON.stringify({kisi:u,kod:'gelistirici',ad:'Yazılım geliştirici'})),U('08'));
    await git(s,'panel.html?bolum=sistem',3500);
    if(ad==='masa'){T('panelde kapalı görünür',/taşıma kapalı/.test(await m(s,'[data-depo]')),await m(s,'[data-depo]'));await s.locator('[data-depo] button').first().click();await t(s,1500)}
    T(ad+': panelde açık',/şifrelenip Drive.a taşınıyor/.test(await m(s,'[data-depo]')),await m(s,'[data-depo]'));
    T(ad+': yana taşma yok',await tas(s)<=0,await tas(s));await foto(s,'kurye-gizli-panel-'+ad);await s.context().close();
  }
  for(let i=0;i<4;i++)await (await mf.getWorker()).scheduled({cron:'* * * * *'});await new Promise(k=>setTimeout(k,1500));
  T('veritabanı boşaldı',(await sql(`select (select icerik_b64 is null from ogrenci_proje_dosya where proje_id='${pid}') and (select icerik_b64 is null from mesaj_dosya where mesaj_id='${mid}')`))[1]==='t');
  const iner=async(p,sec)=>{const [d]=await Promise.all([p.waitForEvent('download',{timeout:15000}).catch(()=>null),p.locator(sec).first().click()]);return d?fs.readFileSync(await d.path(),'utf8'):''};
  const o=await kur(await ac(1));await git(o,'portfolyo.html?sekme=projeler',3000);
  if(!await o.locator(`[data-a=pr-indir][data-id="${pid}"]`).count()){await o.locator('[data-s=projeler]').first().click();await t(o,800)}
  T('öğrenci projesini indirir',await iner(o,`[data-a=pr-indir][data-id="${pid}"]`)===ic,await m(o,'body'));
  await o.locator('[data-s=mesaj]').first().click();await t(o,1500);
  T('öğrenci mesaj ekini indirir',await iner(o,`[data-a=msj-indir][data-id="${mid}"]`)==='mesaj eki');
  const h=await kur(await ac(0,U('03')));await git(h,'sinif.html?sube='+sube+'&sekme=portfolyo',3500);
  T('öğretmen sınıf sayfasından indirir',await iner(h,`[data-a=pr-indir][data-id="${pid}"]`)===ic,await m(h,'body'));
  // kurye kapalı adresteyken anlaşılır hata, sayfa bozulmaz
  await h.context().route(u=>u.href.startsWith(kurye),r=>r.abort());let uy='';h.on('dialog',d=>uy=d.message());
  await h.locator(`[data-a=pr-indir][data-id="${pid}"]`).first().click();await t(h,1500);
  T('kuryeye ulaşılamazsa söyler',/ulaşılamadı/.test(uy+await m(h,'body',9000)),uy);
  await sql(`delete from mesajlar where id='${mid}'; delete from ogrenci_projeleri where id='${pid}'`);
  await mf.dispose();if(kotu){console.log(kotu+' hata');process.exit(1)}console.log('Şifreli öğrenci dosyaları ekranları tamam');
};
