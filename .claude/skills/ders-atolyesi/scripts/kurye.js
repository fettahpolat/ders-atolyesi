// Dosya kuryesi (6.73): kurye.js gerçek Workers motorunda (miniflare), sahte Google Drive ve yerel veritabanıyla. Canlıya bağlanmaz. Önce kur.sh.
// Kullanım: NODE_PATH=<miniflare@4 kurulu klasör>/node_modules node kurye.js
const {Miniflare}=require('miniflare'),{dis,G,sql}=require('./kurye-sahte'),fs=require('fs');
const YOL=require('path').resolve(__dirname,'../../../../kurye/kurye.js'),O='https://dosya.test',S='https://fettahpolat.dev';
const K=n=>'00000000-0000-4000-8000-0000000000'+n,jwt=n=>'Bearer x.'+Buffer.from(JSON.stringify({sub:K(n)})).toString('base64url')+'.y';
let ok=0,kotu=0;const T=(a,k,e='')=>{k?ok++:(kotu++,console.log('HATA',a,e))};
(async()=>{
 const mf=new Miniflare({modules:true,script:fs.readFileSync(YOL,'utf8'),compatibilityDate:'2026-06-01',kvNamespaces:['DEPO'],bindings:{SUPABASE_URL:'https://x.supabase.co',SUPABASE_ANAHTAR:'k',SITELER:S,GOOGLE_KIMLIK:'g',GOOGLE_GIZLI:'s',KURULUM_SIFRESI:'cok-uzun-sifre-1'},outboundService:dis});
 const f=(y,o={})=>mf.dispatchFetch(O+y,{redirect:'manual',...o});
 const J=(y,g,n,m='POST')=>f(y,{method:m,body:g?JSON.stringify(g):undefined,headers:{origin:S,...(n?{authorization:jwt(n)}:{})}}).then(async r=>({s:r.status,h:r.headers,d:await r.json()}));
 let r=await J('/yukle',{kova:'sunumlar',yol:K('03')+'/'+crypto.randomUUID()+'.pdf',boyut:10,tur:'application/pdf'},'03');T('bağlanmadan 503',r.s===503,JSON.stringify(r));
 // kurulum
 r=await f('/kurulum');T('kurulum sayfası',r.status===200&&/Kurulum şifresi/.test(await r.text()));
 const form=(s,o=O)=>f('/kurulum',{method:'POST',body:new URLSearchParams({sifre:s}).toString(),headers:{'content-type':'application/x-www-form-urlencoded',origin:o}});
 T('yanlış şifre',(await form('x')).status===403);T('başka site',(await form('cok-uzun-sifre-1','https://kotu.test')).status===403);
 r=await form('cok-uzun-sifre-1');T('googlea gider',r.status===303&&/drive\.file/.test(r.headers.get('location')));
 const st=new URL(r.headers.get('location')).searchParams.get('state'),c=r.headers.get('set-cookie').split(';')[0];
 T('çerezsiz dönüş',(await f('/kurulum/donus?code=1&state='+st)).status===403);
 r=await f('/kurulum/donus?code=1&state='+encodeURIComponent(st),{headers:{cookie:c}});T('bağlandı',/Drive bağlandı/.test(await r.text()));
 // yükleme yardımcı
 const yukle=async(kova,yol,buf,tur,n,ad)=>{let b=await J('/yukle',{kova,yol,ad,tur,boyut:buf.length},n);if(b.s!==200)return b;let bas=0,x,d=0;for(;;){x=await f('/yukle?b='+b.d.bilet+'&bas='+bas+'&n='+buf.subarray(bas,bas+b.d.parca).length,{method:'PUT',body:buf.subarray(bas,bas+b.d.parca),headers:{origin:S,authorization:jwt(n)}});const j=await x.json();if(x.status>=500){if(++d>4)return{s:x.status,d:j};const q=await J('/yukle?b='+b.d.bilet,null,n,'GET');if(q.d.bitti)return{s:200,d:q.d};bas=q.d.sonraki;continue}if(x.status!==200||j.bitti)return{s:x.status,d:j,bilet:b.d.bilet};bas=j.sonraki}};
 const buf=Buffer.alloc(20*1048576+12345);for(let i=0;i<buf.length;i+=4096)buf.writeUInt32LE(i,i&~3);
 const sid=crypto.randomUUID(),sy=K('03')+'/'+sid+'.pdf';
 G.kop=1;r=await yukle('sunumlar',sy,buf,'application/pdf','03','Oturum 3: Döngü.pdf');T('20 MB, kopunca devam',r.d.bitti,JSON.stringify(r.d));
 let dv=Object.values(G.f).find(x=>x.b);T('baytlar aynı',dv&&dv.b.equals(buf));T('adı',dv.name==='Oturum 3: Döngü.pdf');
 T('klasör ağacı',Object.values(G.f).filter(x=>!x.b).map(x=>x.name).join()==='Ders Atölyesi Dosyaları,Sunumlar');
 T('aynı yola ikinci kez',(await yukle('sunumlar',sy,buf,'application/pdf','03')).s===403);
 await sql(`insert into sunumlar(id,ogretmen_id,ders_id,baslik,yol,boyut) select '${sid}','${K('03')}',id,'Deneme','${sy}',${buf.length} from dersler where kod='robotik'`);
 r=await J('/ac',{kova:'sunumlar',yol:sy},'03');T('açma',r.s===200,JSON.stringify(r.d));const ad=r.d.adres.replace(O,'');
 T('zümre başkanı açar',(await J('/ac',{kova:'sunumlar',yol:sy},'08')).s===200);
 T('başka zümre açamaz',(await J('/ac',{kova:'sunumlar',yol:sy},'09')).s===403);
 T('ziyaretçi açamaz',(await J('/ac',{kova:'sunumlar',yol:sy})).s===403);
 r=await f(ad,{headers:{origin:S}});T('indirme aynı',Buffer.from(await r.arrayBuffer()).equals(buf)&&r.headers.get('content-type')==='application/pdf'&&r.headers.get('access-control-allow-origin')===S);
 r=await f(ad,{headers:{range:'bytes=100-199'}});T('range',r.status===206&&r.headers.get('content-range')===`bytes 100-199/${buf.length}`&&(await r.arrayBuffer()).byteLength===100);
 r=await f(ad,{method:'HEAD'});T('HEAD',r.status===200);
 r=await f(ad.slice(0,-3)+'AAA');T('bozuk bilet',r.status===403);await r.text();
 r=await f(ad,{headers:{origin:'https://kotu.test'}});T('başka siteye CORS yok',!r.headers.get('access-control-allow-origin'));await r.arrayBuffer();
 T('başkası silemez',(await J('/sil',{kova:'sunumlar',yol:sy},'08')).s===403);
 // yetkisiz yüklemeler
 const yy=n=>K(n)+'/'+crypto.randomUUID();
 for(const [a,k,y,t,n,b] of [['başkasının klasörü','mufredat',yy('08')+'.zip','application/zip','03',9],['pdf olmayan sunum','sunumlar',yy('03')+'.pdf','text/html','03',9],['exe','mufredat',yy('03')+'.exe','application/x','03',9],['tanıtım yetkisiz','tanitim',crypto.randomUUID()+'.jpg','image/jpeg','03',9],['çok büyük','sunumlar',yy('03')+'.pdf','application/pdf','03',3e8],['bilinmeyen kova','x',yy('03')+'.pdf','application/pdf','03',9],['girişsiz','mufredat',yy('03')+'.zip','application/zip',null,9],['yol oyunu','mufredat',K('03')+'/../a.zip','application/zip','03',9]]){r=await J('/yukle',{kova:k,yol:y,tur:t,boyut:b},n);T(a,r.s===403,r.s+JSON.stringify(r.d))}
 // başkası bileti kullanıp kaydedemez, bitmiş yanıt kaybolsa da bir kez kayıt
 const zy=yy('03')+'.docx',z=Buffer.from('merhaba dunya');G.kop=2;r=await yukle('mufredat',zy,z,'application/vnd.openxmlformats-officedocument.wordprocessingml.document','03','Çalışma kâğıdı "1".docx');T('yanıt kaybolunca',r.d.bitti,JSON.stringify(r));
 T('tek kayıt',(await sql(`select count(*) from dosyalar where yol='${zy}'`))[1]==='1');
 // kaynak: öğrenci
 const [e,kid]=await sql(`set t.uid='${K('03')}'; set role authenticated; select mufredat_kaynak_kaydet(null,d.id,(select id from oturumlar where ders_id=d.id order by no limit 1),null,'dosya','Çalışma kâğıdı',null,'${zy}','application/x',13) from dersler d where kod='robotik'`);T('dosya kaynağı',!e,e);
 r=await J('/ac',{kaynak:kid,token:'jeton1'});T('öğrenci açar',r.s===200&&!JSON.stringify(r.d).includes(K('03')),JSON.stringify(r.d));
 let x=await f(r.d.adres.replace(O,''));T('Word indirilir',/^attachment/.test(x.headers.get('content-disposition'))&&/sandbox/.test(x.headers.get('content-security-policy'))&&await x.text()==='merhaba dunya',x.headers.get('content-disposition'));
 T('uydurma jeton',(await J('/ac',{kaynak:kid,token:'yok'})).s===403);T('jetonsuz',(await J('/ac',{kaynak:kid})).s===403);
 T('personel görünümü',(await J('/ac',{kaynak:kid,ogrenci:K('b1')},'03')).s===200);T('ilgisiz personel',(await J('/ac',{kaynak:kid,ogrenci:K('b1')},'09')).s===403);
 // elle yazılmış kayıt açılmaz
 const sahte=yy('03')+'.zip';await sql(`set t.uid='${K('03')}'; set role authenticated; select dosya_kaydet('${crypto.randomUUID()}','mufredat','${sahte}','baskasinindosyasi','uydurma','a','application/zip',5)`);
 T('uydurma imza',(await J('/ac',{kova:'mufredat',yol:sahte},'03')).s===404);
 // herkese açık
 const gy=crypto.randomUUID()+'.jpg';r=await yukle('tanitim',gy,Buffer.from('resim'),'image/jpeg','08','Atölye.jpg');T('tanıtım',r.d.bitti,JSON.stringify(r.d));
 for(let i=0;i<2;i++){x=await f('/a/tanitim/'+gy);T('açık resim '+i,x.status===200&&await x.text()==='resim'&&/immutable/.test(x.headers.get('cache-control')))}
 x=await f('/a/tanitim/'+crypto.randomUUID()+'.jpg');T('eski dosya Supabase\'e',x.status===302&&/supabase/.test(x.headers.get('location')));
 x=await f('/a/sunumlar/'+encodeURIComponent(sy));T('gizli kova açık yoldan',x.status===404);await x.text();
 // silme
 r=await J('/sil',{kova:'sunumlar',yol:sy},'03');T('silme',r.d.ok&&dv.trashed);T('ikinci silme',(await J('/sil',{kova:'sunumlar',yol:sy},'03')).d.yok);
 // durum
 r=await J('/durum',null,'08','GET');T('durum',r.d.bagli&&r.d.sinir>1e10,JSON.stringify(r.d));T('durum yetkisiz',(await J('/durum',null,'03','GET')).s===403);
 G.dolu=true;r=await J('/yukle',{kova:'mufredat',yol:yy('03')+'.zip',tur:'application/zip',boyut:9},'03');T('Drive dolu',r.s===507,JSON.stringify(r));G.dolu=false;
 r=await f('/yukle',{method:'OPTIONS',headers:{origin:S}});T('ön istek',r.status===204&&r.headers.get('access-control-allow-origin')===S);
 T('yetim yok',G.yetim===0);
 console.log(ok+' geçti, '+kotu+' hata');await mf.dispose();process.exit(kotu?1:0)
})().catch(e=>{console.log('KOPTU',e);process.exit(1)});
