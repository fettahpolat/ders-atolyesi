// Oyun ilerlemesi (83, 6.77): kurye sahte Drive'la, ekran gerçek tarayıcıda. tarayici.js ile, miniflare@4 gerekir; önce kur.sh.
const {Miniflare}=require('miniflare'),{dis,G}=require('./kurye-sahte'),fs=require('fs'),path=require('path');
const KOK=path.resolve(__dirname,'../../../..'),U=n=>'00000000-0000-4000-8000-0000000000'+n;
module.exports=async({ac,git,t,tas,foto,sql})=>{
  let kotu=0;const T=(a,k,e)=>{console.log((k?'  ✓ ':'  ✗ ')+a+(k?'':' → '+JSON.stringify(e)));if(!k)kotu++};
  const site='http://localhost:'+(process.env.PORT||8175),q=async s=>{const [e,o]=await sql(s);if(e)throw new Error(e);return o};
  await q('delete from ilerlemeler; delete from dosya_cop; delete from veli_izinleri; update dosya_ayar set kurye_ozet=null, acik=false where tek');
  const izin=(j,e)=>q(`insert into veli_izinleri(ogrenci_id,surum,ad,yakinlik,izinler) select v_ogr,1,'Deneme Veli','anne','{"drive":${e}}' from ilerleme_kim('${j}')`);
  await izin('jeton1',true); // 94: Drive'a yalnız velisi izin veren öğrencinin ilerlemesi gider
  const mf=new Miniflare({modules:true,script:fs.readFileSync(KOK+'/kurye/kurye.js','utf8'),compatibilityDate:'2026-06-01',kvNamespaces:['DEPO'],bindings:{SUPABASE_URL:'https://x.supabase.co',SUPABASE_ANAHTAR:'k',SITELER:site,GOOGLE_KIMLIK:'g',GOOGLE_GIZLI:'s',KURULUM_SIFRESI:'cok-uzun-sifre-1'},outboundService:dis});
  const depo=await mf.getKVNamespace('DEPO');await depo.put('gizli','deneme');await depo.put('yenileme','x');const kurye=(await mf.ready).origin;
  const jwt=n=>'Bearer x.'+Buffer.from(JSON.stringify({sub:U(n)})).toString('base64url')+'.y';
  const f=async(m,oyun,kim,surum,b)=>{const r=await mf.dispatchFetch(kurye+'/ilerleme?oyun='+oyun+(surum===undefined?'':'&surum='+surum),{method:m,body:b,headers:{origin:site,...(kim?{authorization:kim}:{})}});return{s:r.status,t:await r.text(),n:+r.headers.get('x-surum'),k:r.headers.get('x-kisi')}};
  const O1='Ogrenci jeton1',O2='Ogrenci jeton2',dosya=()=>Object.values(G.f).filter(x=>/^ilerleme-/.test(x.name||''));
  // kurye
  let r=await f('PUT','tuval',O1,0,'{"a":1}');T('parola tanınmadan yazılmaz',r.s===403&&!dosya().length,r);
  await mf.dispatchFetch(kurye+'/tasi',{method:'POST',body:'{"acik":true}',headers:{origin:site,authorization:jwt('08')}});
  r=await f('GET','tuval',O1);T('kayıt yokken boş',r.s===200&&r.t===''&&r.n===0&&!!r.k,r);
  r=await f('PUT','tuval',O1,0,'{"a":"çalışma"}');T('ilk kayıt',r.s===200&&JSON.parse(r.t).surum===1,r);
  r=await f('GET','tuval',O1);T('geri okunur',r.t==='{"a":"çalışma"}'&&r.n===1,r);
  T('Drive\'da okunmaz, adı kişiyi söylemez',dosya().length===1&&!dosya()[0].b.includes('çalışma')&&/^ilerleme-[0-9a-f]{8}\.kilitli$/.test(dosya()[0].name));
  T('başka öğrenci göremez',(await f('GET','tuval',O2)).t==='');T('girişsiz olmaz',(await f('GET','tuval')).s===403);T('uydurma jeton olmaz',(await f('GET','tuval','Ogrenci yok')).s===403);
  T('bilinmeyen oyun yazılmaz',(await f('PUT','baska',O1,0,'x')).s===403&&dosya().length===1);
  T('eski sürüm üstüne yazamaz',(await f('PUT','tuval',O1,0,'x')).s===409);
  r=await f('PUT','tuval',O1,1,'{"a":2}');await new Promise(k=>setTimeout(k,900));T('yeni kayıtta eski dosya silinir',JSON.parse(r.t).surum===2&&dosya().length===1&&await q('select count(*) from dosya_cop')==='0',dosya().length);
  const iki=await Promise.all([f('PUT','tuval',O1,2,'b1'),f('PUT','tuval',O1,2,'b2')]);T('aynı anda iki kayıttan biri geçer',iki.map(x=>x.s).sort().join()==='200,409',iki);
  G.kirp=true;r=await f('PUT','tuval',O1,3,'bozuk');G.kirp=false;T('eksik kopya kabul edilmez',r.s===502&&/^b[12]$/.test((await f('GET','tuval',O1)).t),r);
  T('çok büyük kayıt',(await f('PUT','tuval',O1,3,'x'.repeat(4000001))).s===413);
  T('parolasız işlev',(await sql("set role anon; select ilerleme_yazildi('x','jeton1','tuval',3,gen_random_uuid(),'aaaaaaaaaaaa','i',5)"))[0]!=='');T('tablo kapalı',(await sql('set role anon; select * from ilerlemeler'))[0]!=='');
  // 94: velisi Drive'a izin vermeyen öğrenci veritabanında
  const dn=dosya().length,yer=()=>q("select (drive_id is null)::text||'/'||(icerik_b64 is null)::text from ilerlemeler where oyun='orman' and ogrenci_id=(select v_ogr from ilerleme_kim('jeton2'))");
  r=await f('PUT','orman',O2,0,'{"b":"veritabanı"}');T('izinsiz: veritabanına yazılır, Drive\'a gitmez',r.s===200&&JSON.parse(r.t).surum===1&&dosya().length===dn&&await yer()==='true/false',[r,dosya().length,await yer()]);
  r=await f('GET','orman',O2);T('izinsiz: geri okunur',r.t==='{"b":"veritabanı"}'&&r.n===1,r);
  await izin('jeton2',true);r=await f('PUT','orman',O2,1,'{"b":2}');T('izin gelince sonraki kayıt Drive\'a',r.s===200&&dosya().length===dn+1&&await yer()==='false/true'&&(await f('GET','orman',O2)).t==='{"b":2}',[r,await yer()]);
  await izin('jeton2',false);r=await f('PUT','orman',O2,2,'{"b":3}');T('izin geri alınınca veritabanına, Drive\'daki çöpe',r.s===200&&await yer()==='true/false'&&await q('select count(*) from dosya_cop')==='1'&&(await f('GET','orman',O2)).t==='{"b":3}',[r,await yer()]);
  T('izinsiz: eski sürüm üstüne yazamaz',(await f('PUT','orman',O2,2,'x')).s===409);
  await q("delete from ilerlemeler where oyun='orman'");T('veritabanındaki kayıt silinince çöpe bir şey yazılmaz',await q('select count(*) from dosya_cop')==='1');await q('delete from dosya_cop');
  await q('delete from ilerlemeler');T('kayıt silinince çöpe yazılır',await q('select count(*) from dosya_cop')==='1');await q('delete from dosya_cop');
  // ekran
  const kur=async(p)=>{await p.context().route(/js\/ayarlar\.js/,x=>x.fulfill({contentType:'text/javascript',body:fs.readFileSync(KOK+'/js/ayarlar.js','utf8').replace(/"kurye": "[^"]*"/,'"kurye": "'+kurye+'"')}));return p};
  const hazir=p=>p.waitForFunction(()=>window.daTuvalDurum,null,{timeout:20000}),say=p=>p.evaluate(()=>JSON.parse(daKayit.getItem('da_tuval')||'{"p":[]}').p.length),yerel=p=>p.evaluate(()=>localStorage.getItem('da_tuval'));
  let p=await kur(await ac(1));await git(p,'kod-tuvali.html',500);await hazir(p);await p.click('[data-is="yeni"]').catch(()=>{});await t(p,900);
  await p.evaluate(()=>{const d=JSON.parse(daKayit.getItem('da_tuval')||'{}');d.x=1;daKayit.setItem('da_tuval',JSON.stringify(d));dispatchEvent(new Event('pagehide'))});await t(p,2500);
  T('öğrenci: tarayıcıda kayıt yok',await yerel(p)===null);T('öğrenci: hesaba yazıldı',+await q("select count(*) from ilerlemeler where oyun='tuval' and ogrenci_id is not null")===1);
  const n=await say(p),p2=await kur(await ac(1,null,{width:390,height:844}));await git(p2,'kod-tuvali.html',500);await hazir(p2);T('başka bilgisayarda aynı çalışma',await say(p2)===n&&n>0,[n,await say(p2)]);T('telefonda yana taşma yok',await tas(p2)<=1);
  await p2.reload();await hazir(p2);await t(p2,3500);T('yenileyince soru çıkmaz',await p2.locator('.ilr-dug').count()===0);
  // iki yerde birden
  await p2.context().close();await p.reload();await hazir(p);await t(p,2500);const su=await f('GET','tuval',O1),oteki=JSON.parse(su.t);oteki.ok={kare:1};T('öteki bilgisayar yazdı',(await f('PUT','tuval',O1,su.n,JSON.stringify(oteki))).s===200);
  await p.evaluate(()=>{const d=JSON.parse(daKayit.getItem('da_tuval'));d.haf=null;d.fark=1;daKayit.setItem('da_tuval',JSON.stringify(d));dispatchEvent(new Event('pagehide'))});await p.waitForSelector('.ilr-dug',{timeout:8000}).catch(()=>{});
  T('iki yerde değişince sorar',await p.locator('.ilr-dug').count()===1);await foto(p,'ilerleme-cakisma');await p.click('.ilr-dug [data-c="1"]').catch(()=>{});await t(p,1500);await hazir(p);T('oradaki kaldı',/"kare":1/.test(await p.evaluate(()=>daKayit.getItem('da_tuval'))));
  // bu bilgisayarda kalan eski çalışma
  await q('delete from ilerlemeler');const eski='{"p":[],"ok":{"kare":1},"isaret":1}';
  const p3=await kur(await ac(2));await p3.addInitScript(v=>{if(origin!=='null'&&!sessionStorage.getItem('kondu')){localStorage.setItem('da_tuval',v);sessionStorage.setItem('kondu','1')}},eski);
  await git(p3,'kod-tuvali.html',500);await p3.waitForSelector('.ilr-dug',{timeout:12000}).catch(()=>{});await foto(p3,'ilerleme-eski');T('eski çalışma sorulur',/senin mi|Sana aitse/.test(await p3.locator('.ilr-dug').innerText().catch(()=>'')));
  await p3.click('.ilr-dug [data-c="1"]').catch(()=>{});await hazir(p3);T('hesaba alındı, bilgisayardan silindi',await yerel(p3)===null&&await q("select count(*) from ilerlemeler where oyun='tuval'")==='1',await yerel(p3));
  // ziyaretçi, öğretmen, ulaşılamayan kurye, öteki oyunlar
  const z=await kur(await ac(0));await git(z,'kod-tuvali.html',500);await hazir(z);await z.evaluate(()=>daKayit.setItem('da_tuval','{"p":[]}'));T('girişsiz: bu bilgisayarda durur',await yerel(z)==='{"p":[]}');
  const o=await kur(await ac(0,U('03')));await git(o,'kod-tuvali.html',500);await hazir(o);await o.evaluate(()=>{daKayit.setItem('da_tuval','{"p":[],"o":1}');dispatchEvent(new Event('pagehide'))});await t(o,2000);T('öğretmen kendi hesabına yazar',await q("select count(*) from ilerlemeler where hesap_id is not null")==='1'&&await yerel(o)===null);
  for(const [s,k,d] of [['gorev-sahasi','da_saha','daSahaDurum'],['yagmur-ormani','da_orman','daOrmanDurum'],['sifirdan-turnuvaya','da_turnuva','daTurnuvaDurum']]){await git(p,s+'.html',500);const var1=await p.waitForFunction(x=>window[x],d,{timeout:15000}).then(()=>true,()=>false);await p.evaluate(x=>{daKayit.setItem(x,'{"deneme":1}');dispatchEvent(new Event('pagehide'))},k);await t(p,1800);T(s+' hesaba yazar',var1&&await q(`select count(*) from ilerlemeler where oyun='${k.slice(3)}'`)==='1'&&await p.evaluate(x=>localStorage.getItem(x),k)===null)}
  // PolatCraft tek başına (84): dünya, çanta ve görev hesapta; başka bilgisayarda aynı dünya
  const pc=async(kim,on)=>{const c=await kur(await ac(...kim));await c.addInitScript(v=>{window.DA_DENE=1;if(origin==='null')return;localStorage.setItem('da_pc_ayar',JSON.stringify({kalite:0,gordu:1,gor:[2,1,4,0]}));if(v&&!sessionStorage.getItem('kondu')){localStorage.setItem('da_pc_yerel_0',v);sessionStorage.setItem('kondu','1')}},on||null);await git(c,'polatcraft.html',300);return c};
  const pcAc=async c=>{await c.waitForSelector('[data-ac=dun]',{timeout:20000});for(let i=0;i<20;i++){if(await c.evaluate(()=>{const d=document.querySelector('[data-ac=dun]'),v=d&&d.open&&d.dataset.acik;if(d){d.open=true;d.dataset.acik=1}return !!v}))break;await t(c,250)}await c.click('[data-ac=dun] [data-is=yerel][data-d="0"]');await c.waitForFunction(()=>window.DA_PC&&DA_PC.hazir,null,{timeout:30000})},pcKac=()=>q("select count(*) from ilerlemeler where oyun='pc_yerel_0'"),pcYerel=c=>c.evaluate(()=>Object.keys(localStorage).filter(k=>/^da_pc_(yerel|mac_y|grv_y)/.test(k)));
  for(const x of [p,p3,z,o])await x.context().close();const c1=await pc([1]);await pcAc(c1);await c1.evaluate(()=>DA_PC.koy([5,70,5,54]));await t(c1,1800);await c1.evaluate(()=>DA_PC.cik());await t(c1,1500);
  T('PolatCraft: çıkınca hesaba yazılır',await pcKac()==='1',await pcKac());T('PolatCraft: tarayıcıda dünya yok',!(await pcYerel(c1)).length,await pcYerel(c1));await c1.context().close();
  const c2=await pc([1]);await pcAc(c2);T('PolatCraft: başka bilgisayarda aynı dünya',await c2.evaluate(()=>DA_PC.M.blok(5,70,5))===54);await c2.context().close();
  const c3=await pc([2],JSON.stringify({tohum:7,d:{'0,0':[70*256+85,54]},yildiz:[]}));await c3.waitForSelector('.ilr-dug',{timeout:12000}).catch(()=>{});T('PolatCraft: bilgisayardaki eski dünya sorulur',await c3.locator('.ilr-dug').count()===1);await c3.click('.ilr-dug [data-c="1"]').catch(()=>{});await t(c3,1500);T('PolatCraft: eski dünya hesaba geçti',await pcKac()==='2'&&!(await pcYerel(c3)).includes('da_pc_yerel_0'),[await pcKac(),await pcYerel(c3)]);await c3.context().close();
  // sınıf dünyasının görevi (85): tek kayıtta, kişiye özel anahtarla; bilgisayardaki eski kayıt sorulmadan sahibine geçer
  await q("insert into pc_oyun(sube_id,bitis) select sube_id,now()+interval '1 hour' from ogrenciler where id=(select v_ogr from ilerleme_kim('jeton1')) on conflict (sube_id) where kuran is null do update set bitis=excluded.bitis");
  const an=await q("select left(md5('pc:'||o.id||':'||g.id),12) from pc_oyun o join ogrenciler g on g.sube_id=o.sube_id where g.id=(select v_ogr from ilerleme_kim('jeton1'))"),grvK=()=>q("select count(*) from ilerlemeler where oyun='pc_grv_x'"),gk='da_pc_grv_'+an;
  const sinif=async(eski)=>{const c=await kur(await ac(1));await c.addInitScript(([k,v])=>{window.DA_DENE=1;if(origin==='null')return;localStorage.setItem('da_pc_ayar',JSON.stringify({kalite:0,gordu:1,gor:[2,1,4,0]}));if(v&&!sessionStorage.getItem('kondu')){for(const x of [k,'da_pc_grv_aaaaaaaaaaaa'])localStorage.setItem(x,v);sessionStorage.setItem('kondu','1')}},[gk,eski||null]);await git(c,'polatcraft.html',300);return c};
  const gir=async c=>{await c.click('.pc-oyna[data-is=sinif]',{timeout:20000});await c.waitForFunction(()=>window.DA_PC&&DA_PC.hazir&&DA_PC.GV,null,{timeout:30000})},gor=c=>c.evaluate(()=>DA_PC.GV.V()),var_=(c,k)=>c.evaluate(x=>localStorage.getItem(x)!==null,k);
  const g1=await sinif(JSON.stringify({g:{sira:{i:2,k:[],n:{},a:{},o:{},s:{},d:5,b:0}},ac:'',haf:null}));T('sınıf görevi: soru çıkmaz',await g1.locator('.ilr-dug').count()===0);await gir(g1);T('sınıf görevi: bilgisayardaki eski görev alınır',(await gor(g1)).g.sira?.i===2,await gor(g1));
  await g1.evaluate(()=>{DA_PC.GV.V().g.sira.i=3});await g1.evaluate(()=>DA_PC.cik());await t(g1,2000);T('sınıf görevi: çıkınca hesaba yazılır',await grvK()==='1',await grvK());
  await git(g1,'polatcraft.html',1500);T('sınıf görevi: hesaba ulaşınca kopya silinir, başkasınınki durur',!await var_(g1,gk)&&await var_(g1,'da_pc_grv_aaaaaaaaaaaa'));await g1.context().close();
  const g2=await sinif();await gir(g2);T('sınıf görevi: başka bilgisayarda kaldığı yerden',(await gor(g2)).g.sira?.i===3,await gor(g2));T('sınıf görevi: tarayıcıda kalmaz',!await var_(g2,gk)&&!await var_(g2,'da_pc_grv_x'));await g2.context().close();
  const g3=await sinif(JSON.stringify({g:{sira:{i:4,k:[],n:{},a:{},o:{},s:{},d:5,b:0}},ac:'',haf:null,an:Date.now()+1000}));await gir(g3);T('sınıf görevi: kurye yokken yapılan daha yeni kopya alınır',(await gor(g3)).g.sira?.i===4,await gor(g3));await g3.context().close();
  const y=await ac(2);await y.context().route(/js\/ayarlar\.js/,x=>x.fulfill({contentType:'text/javascript',body:fs.readFileSync(KOK+'/js/ayarlar.js','utf8').replace(/"kurye": "[^"]*"/,'"kurye": "http://localhost:1"')}));
  await git(y,'kod-tuvali.html',500);await hazir(y);T('kurye yokken oyun açılır, uyarır',/bu bilgisayarda duruyor/.test(await y.locator('.ilr-cip').innerText().catch(()=>'')));
  await mf.dispose();console.log(kotu?kotu+' hata':'HEPSİ TAMAM');if(kotu)process.exitCode=1;
};
