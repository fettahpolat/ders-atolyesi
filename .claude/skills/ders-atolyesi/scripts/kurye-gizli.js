// Öğrenci dosyaları (80, 6.73.1): kurye gerçek Workers motorunda, sahte Drive ve yerel veritabanıyla. Canlıya bağlanmaz. Önce kur.sh.
// Kullanım: NODE_PATH=<miniflare@4 kurulu klasör>/node_modules node kurye-gizli.js
const {Miniflare}=require('miniflare'),{dis,G,sql}=require('./kurye-sahte'),fs=require('fs'),path=require('path');
const O='https://dosya.test',S='https://fettahpolat.dev',K=n=>'00000000-0000-4000-8000-0000000000'+n;
const jwt=n=>'Bearer x.'+Buffer.from(JSON.stringify({sub:K(n)})).toString('base64url')+'.y';
let ok=0,kotu=0;const T=(a,k,e='')=>{k?ok++:(kotu++,console.log('HATA',a,e))};
const ac=()=>new Miniflare({modules:true,script:fs.readFileSync(path.resolve(__dirname,'../../../../kurye/kurye.js'),'utf8'),compatibilityDate:'2026-06-01',kvNamespaces:['DEPO'],bindings:{SUPABASE_URL:'https://x.supabase.co',SUPABASE_ANAHTAR:'k',SITELER:S,GOOGLE_KIMLIK:'g',GOOGLE_GIZLI:'s',KURULUM_SIFRESI:'cok-uzun-sifre-1'},outboundService:dis});
(async()=>{
 let mf=ac();const f=(y,o={})=>mf.dispatchFetch(O+y,{redirect:'manual',...o});
 const J=(y,g,n,m='POST')=>f(y,{method:m,body:g?JSON.stringify(g):undefined,headers:{origin:S,...(n?{authorization:jwt(n)}:{})}}).then(async r=>{const t=await r.text();let d=t;try{d=JSON.parse(t)}catch(e){}return{s:r.status,d,t}});
 const form=(o)=>f('/kurulum',{method:'POST',body:new URLSearchParams({sifre:'cok-uzun-sifre-1',...o}).toString(),headers:{'content-type':'application/x-www-form-urlencoded',origin:O}});
 const bagla=async(o={})=>{const r=await form(o);const st=new URL(r.headers.get('location')).searchParams.get('state'),c=r.headers.get('set-cookie').split(';')[0];return (await f('/kurulum/donus?code=1&state='+encodeURIComponent(st),{headers:{cookie:c}})).text()};
 const cron=async()=>{await (await mf.getWorker()).scheduled({cron:'* * * * *'});await new Promise(k=>setTimeout(k,300))};
 const dolas=async(n=4)=>{for(let i=0;i<n;i++)await cron()};
 const q=async(s)=>{const [e,o]=await sql(s);if(e)throw new Error(e+' | '+s.slice(0,120));return o};
 const kilitli=()=>Object.entries(G.f).filter(([,x])=>/kilitli$/.test(x.name)&&!/^onay-/.test(x.name)),onay=()=>Object.values(G.f).filter(x=>/^onay-[0-9a-f]{8}\.kilitli$/.test(x.name||''));
 await q('delete from gizli_dosyalar; delete from dosya_cop; update dosya_ayar set kurye_ozet=null, acik=false where tek'); // önceki denemeden kalan
 T('bağlandı',/Drive bağlandı/.test(await bagla()));
 // öğrenci bugünkü gibi yazar
 const b64=Buffer.from('öğrencinin gizli projesi '.repeat(3000)).toString('base64');
 const kaydet=(b,id)=>q(`set role anon; select ogr_proje_kaydet('jeton1',null,'Kedi oyunu','kedi.sb3','sb3',${Math.floor(b.length*.75)},'{}','${b}',null,${id?`'${id}'`:'null'})->>'id'`);
 const pid=await kaydet(b64);
 const [oid,sid]=(await q(`select ogrenci_id||' '||sube_id from ogrenci_projeleri where id='${pid}'`)).split(' ');
 const mid=await q(`insert into mesajlar(sube_id,ogrenci_id,ogretmen_id,yon,dosya_ad,dosya_tur,dosya_boyut,olusturma) values('${sid}','${oid}',null,'ogr','odev.pdf','pdf',12,now()-interval '2 days') returning id`).catch(async e=>{const y=await q("select pg_get_constraintdef(oid) from pg_constraint where conrelid='mesajlar'::regclass and contype='c'");throw new Error(e.message+'\n'+y)});
 const mb=Buffer.from('mesaj eki içeriği').toString('base64');await q(`insert into mesaj_dosya values('${mid}','${mb}')`);
 const alici=await q(`select id from ogrenciler where sube_id='${sid}' and id<>'${oid}' limit 1`);
 const aid=await q(`insert into arkadas_mesajlar(sube_id,gonderen_id,alici_id,metin,ses_sn) values('${sid}','${oid}','${alici}','(ses)',3) returning id`);
 const sb=Buffer.from('ses verisi').toString('base64');await q(`insert into arkadas_ses(mesaj_id,tur,icerik_b64,olusturma) values('${aid}','webm','${sb}',now()-interval '2 days')`);
 const eskit=()=>q(`update ogrenci_projeleri set guncelleme=now()-interval '2 days' where id='${pid}'`);
 const bos=async(t,k,i)=>await q(`select icerik_b64 is null from ${t} where ${k}='${i}'`)==='t';
 await eskit();await dolas(1);T('açılmadan taşınmaz',kilitli().length===0);
 T('öğretmen açamaz',(await J('/tasi',{acik:true},'03')).s===403);T('girişsiz açamaz',(await J('/tasi',{acik:true})).s!==200);
 let r=await J('/tasi',{acik:true},'08');T('geliştirici açar',r.s===200&&r.d.acik===true,r.t);
 T('başka anahtarla tanıtılamaz',(await sql(`set t.uid='${K('08')}'; set role authenticated; select kurye_tasi_ayarla('${'a'.repeat(64)}',true)`))[0]!=='');
 T('parolasız iş listesi yok',(await sql(`set role anon; select kurye_isler('x')`))[0]!=='');T('parolasız içerik yok',(await sql(`set role anon; select kurye_icerik(null,'proje','${pid}')`))[0]!=='');
 // veli izni (81): yanıt yokken ve hayır denince taşınmaz
 const izin=(o,d)=>q(`insert into veli_izinleri(ogrenci_id,surum,ad,yakinlik,izinler) values('${o}',1,'Deneme Veli','anne','{"drive":${d},"foto":true,"ses":true}')`);
 await dolas(2);T('veli yanıtı yokken taşınmaz',kilitli().length===0);await izin(oid,false);await dolas(1);T('veli hayır deyince taşınmaz',kilitli().length===0);
 await q("insert into veli_izinleri(ogrenci_id,surum,ad,yakinlik,izinler) select id,1,'Deneme Veli','anne','{\"drive\":true,\"foto\":true,\"ses\":true}' from ogrenciler");
 // bozuk yükleme ve dolu Drive: veri yerinde kalır
 G.kirp=true;await dolas(1);G.kirp=false;T('eksik kopyada veri kalır',!await bos('ogrenci_proje_dosya','proje_id',pid)&&kilitli().length===0);
 G.dolu=true;await dolas(1);G.dolu=false;T('Drive doluyken veri kalır',!await bos('mesaj_dosya','mesaj_id',mid));
 // taşırken öğrenci yeniden kaydederse
 const b2=Buffer.from('ikinci sürüm '.repeat(2000)).toString('base64');
 await q(`update ogrenci_projeleri set guncelleme=now() where id<>'${pid}'`);
 await q(`update mesajlar set olusturma=now() where id='${mid}'`);await q(`update arkadas_ses set olusturma=now() where mesaj_id='${aid}'`);
 G.arada=()=>kaydet(b2,pid);await dolas(1);T('arada değişen taşınmaz',await q(`select icerik_b64='${b2}' from ogrenci_proje_dosya where proje_id='${pid}'`)==='t'&&kilitli().length===0,kilitli().length);
 await dolas(1);T('yeni kaydedilen bir gün bekler',!await bos('ogrenci_proje_dosya','proje_id',pid));
 // taşı
 await eskit();await q(`update mesajlar set olusturma=now()-interval '2 days' where id='${mid}'`);await q(`update arkadas_ses set olusturma=now()-interval '2 days' where mesaj_id='${aid}'`);
 await dolas();T('üçü de taşındı',await bos('ogrenci_proje_dosya','proje_id',pid)&&await bos('mesaj_dosya','mesaj_id',mid)&&await bos('arkadas_ses','mesaj_id',aid),kilitli().length);
 T('Drive\'da okunmaz',kilitli().length>=3&&kilitli().every(([,x])=>!x.b.includes(b2.slice(0,40))&&!x.b.includes(mb)&&!x.b.includes('ikinci')&&!/Kedi|kedi|odev/.test(JSON.stringify({...x,b:0}))));
 // okuma
 const oku=(is,p,n)=>J('/gizli',{is,p},n);
 T('öğrenci projesini alır',(await oku('ogr_proje_indir',{p_token:'jeton1',p_proje_id:pid})).t===b2);
 T('öğretmen sınıftan alır',(await oku('ogt_proje_dosya',{p_proje:pid},'03')).t===b2);
 T('öğrenci görünümünde',(await oku('ogt_ogrenci_proje_indir',{p_ogrenci_id:oid,p_proje_id:pid},'03')).t===b2);
 T('ilgisiz öğretmen alamaz',(await oku('ogt_proje_dosya',{p_proje:pid},'09')).s===403);T('girişsiz alamaz',(await oku('ogt_proje_dosya',{p_proje:pid})).s!==200);
 T('uydurma jeton',(await oku('ogr_proje_indir',{p_token:'yok',p_proje_id:pid})).s===403);
 T('mesaj eki',(await oku('ogr_mesaj_dosya',{p_token:'jeton1',p_mesaj_id:mid})).t===mb);T('mesaj eki öğretmende',(await oku('ogt_mesaj_dosya',{p_mesaj_id:mid},'03')).t===mb);
 T('sesli mesaj',(await oku('ogr_arkadas_ses',{p_token:'jeton1',p_mesaj:aid})).t===sb);
 T('listede olmayan işlev',(await oku('ogr_profil',{p_token:'jeton1'})).s===404);
 T('özet',(d=>d.gizli&&d.gizli.acik&&d.gizli.adet>=3)((await J('/durum',null,'08','GET')).d));
 // değişen ve silinen Drive'dan da gider
 let say=kilitli().length;await kaydet(b64,pid);await dolas(1);T('yeni sürümde eskisi silinir',kilitli().length===say-1);
 T('yeni sürüm hemen açılır',(await oku('ogr_proje_indir',{p_token:'jeton1',p_proje_id:pid})).t===b64);
 say=kilitli().length;await q(`delete from mesajlar where id='${mid}'`);await q(`delete from arkadas_mesajlar where id='${aid}'`);await dolas(1);T('silinen mesaj ve ses Drive\'dan gider',kilitli().length===say-2&&await q('select count(*) from dosya_cop')==='0',kilitli().length);
 // izin geri alınınca dosya veritabanına döner, yeniden verilince yine taşınır; ortağın velisi de izin vermeli
 await eskit();await dolas(2);T('izinliyken taşındı',await bos('ogrenci_proje_dosya','proje_id',pid));
 await izin(oid,false);await dolas(3);T('izin geri alınınca aynen döner',await q(`select icerik_b64='${b64}' from ogrenci_proje_dosya where proje_id='${pid}'`)==='t'&&await q(`select count(*) from gizli_dosyalar where kayit='${pid}'`)==='0'&&await q('select count(*) from dosya_cop')==='0');
 T('dönen dosya açılır',(await oku('ogr_proje_indir',{p_token:'jeton1',p_proje_id:pid})).t===b64);
 await izin(oid,true);await q(`delete from proje_ortaklari where proje_id='${pid}'; insert into proje_ortaklari(proje_id,ogrenci_id,sube_id,durum) values('${pid}','${alici}','${sid}','onayli')`);await izin(alici,false);
 await dolas(2);T('ortağın velisi hayır dediyse taşınmaz',!await bos('ogrenci_proje_dosya','proje_id',pid));await q(`delete from proje_ortaklari where proje_id='${pid}'`);
 T('parolasız geri yazılamaz',(await sql(`set role anon; select kurye_geri('x','${pid}','AAAA')`))[0]!=='');
 // kapatma
 await J('/tasi',{acik:false},'08');await eskit();await dolas(1);T('durdurulunca taşınmaz',!await bos('ogrenci_proje_dosya','proje_id',pid));
 await J('/tasi',{acik:true},'08');await dolas(2);T('yeniden taşınır',await bos('ogrenci_proje_dosya','proje_id',pid));
 // yedek anahtar: kuryenin deposu silinse de dosyalar açılır
 T('yanlış şifreyle yedek yok',(await form({sifre:'x',is:'yedek'})).status===403);
 const yedek=/<code>([\w-]{43})<\/code>/.exec(await (await form({is:'yedek'})).text())?.[1];T('yedek anahtar',!!yedek);
 // veli onayının kanıtı (95): ad ve IP veritabanından çıkar, şifreli Drive'da durur, öğretmen kuryeden açar
 await dolas(2);T('onay kanıtı Drive\'a taşındı',await q("select count(*) from veli_izinleri where ad is not null or ip is not null")==='0'&&onay().length>0&&!onay().some(x=>String(x.b).includes('Deneme Veli')),onay().length);
 const zid=await q(`select id from veli_izinleri where ogrenci_id='${oid}' order by id desc limit 1`),kn=await oku('ogt_veli_kanit',{p_izin:+zid},'03');
 T('öğretmen kanıtı açar',kn.s===200&&JSON.parse(Buffer.from(kn.t,'base64').toString()).ad==='Deneme Veli',kn.t.slice(0,80));T('başkası açamaz',(await oku('ogt_veli_kanit',{p_izin:+zid},'09')).s!==200);
 await mf.dispose();mf=ac();T('bozuk yedek',(await form({yedek:'abc'})).status===400);await bagla({yedek});
 T('yedekle geri açılır',(await oku('ogr_proje_indir',{p_token:'jeton1',p_proje_id:pid})).t===b64);
 await mf.dispose();mf=ac();await bagla();T('başka anahtarla açılmaz',(await oku('ogr_proje_indir',{p_token:'jeton1',p_proje_id:pid})).s===404);T('başka anahtar taşıyamaz',(await J('/tasi',{acik:true},'08')).s===403);
 console.log(ok+' geçti, '+kotu+' hata');await mf.dispose();process.exit(kotu?1:0)
})().catch(e=>{console.log('KOPTU',e);process.exit(1)});
