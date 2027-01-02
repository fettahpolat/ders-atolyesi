// Siteyi gerçek tarayıcıda, yerel deneme veritabanıyla açar; supabase.co istekleri canlıya gitmez, psql'e çevrilir.
// Önce kur.sh. Kullanım: PORT=8181 node tarayici.js deneme.js   (deneme.js için ornek.js'e bak; aynı anda çalışanlara farklı PORT)
// ac(0,uid,ekran) personel · ac(n) öğrenci jetonN · ac(0) ziyaretçi · git(p,'sinif.html') · m(p,seçici) metin · tas(p) yana taşma (0 olmalı) · foto(p,ad) · sql(q)
// SES_IZNI=1: gerçek Chrome gibi, dokunulmayan sayfada ses çıkmaz (robotun tarayıcısı yoksa hep izin verir).
// Sınırı: tabloya doğrudan yazma (insert/update) yok sayılır, yalnız rpc yazar. Storage ve sunucu işlevleri denenmez. REALTIME=1: anlık yayın (broadcast) gerçek sunucudan geçer; kanal adı yalnız uydurma kimlik olsun.
const {chromium}=require('playwright'),fs=require('fs'),http=require('http'),path=require('path'),{spawn}=require('child_process');
const ROOT=path.resolve(__dirname,'../../../..'),REF=fs.readFileSync(path.join(ROOT,'js/ayarlar.js'),'utf8').match(/https:\/\/(\w+)\.supabase/)[1],CIKTI=process.env.CIKTI||'/tmp/da-deneme/resim',T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.json':'application/json'};
http.createServer((q,r)=>{const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,d)=>{r.writeHead(e?404:200,{'content-type':T[path.extname(f)]||'text/plain'});r.end(d)})}).listen(+process.env.PORT||8175);
const sql=q=>new Promise(k=>{const c=spawn('psql',['-h','/tmp','-p','5499','-U','postgres','-d','deneme','-Atq','-f','-']);let o='',x='';c.stdout.on('data',d=>o+=d);c.stderr.on('data',d=>x+=d);c.on('close',()=>k([/ERROR/.test(x)?x.split('ERROR:')[1].split('\n')[0].trim():'',o.trim()]));c.stdin.end(q+';')});
const tip={};
const lit=(v,t)=>v===null?'null':Array.isArray(v)&&/\[\]$/.test(t||'')?`array[${v.map(x=>lit(x)).join(',')}]::${t}`:typeof v==='object'?`'${JSON.stringify(v).replace(/'/g,"''")}'::jsonb`:typeof v==='string'?`'${v.replace(/'/g,"''")}'`:v;
const H={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'};
fs.mkdirSync(CIKTI,{recursive:true});
(async()=>{const S0=setTimeout(()=>{console.log('SÜRE');process.exit(1)},+process.env.SURE||90000);
 // c.route WebSocket'i tutmaz: adı çözdürmeyince deneme sayfaları canlı sunucuya yayın bağlantısı açamaz (routeWebSocket olmaz: sayfada kod çalıştırır, dokunma sayılır)
 const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader',...(process.env.REALTIME?[]:['--host-resolver-rules=MAP *.supabase.co ~NOTFOUND']),...(process.env.SES_IZNI?['--autoplay-policy=document-user-activation-required']:[])],...(process.env.REALTIME&&process.env.HTTPS_PROXY?{proxy:{server:process.env.HTTPS_PROXY,bypass:'localhost,127.0.0.1'}}:{})}); // ekran kartı olmayan makinede WebGL yazılımla çizilir
 async function ac(rol,uid,vp){const c=await b.newContext({viewport:vp||{width:1280,height:900}}),p=await c.newPage();p.setDefaultTimeout(7000);p.setDefaultNavigationTimeout(20000); // sekiz oturum birden açılırken makine yavaşlar
  
  p.on('pageerror',e=>console.log('SAYFA HATASI',e.message));p.on('dialog',d=>{console.log(' soru:',d.message().replace(/\n+/g,' / ').slice(0,140));d.accept(d.type()==='prompt'?process.env.CEVAP||'':undefined)});
  const pre=uid?`set t.uid='${uid}'; set role authenticated; `:'set role anon; ';
  /* deneme canlı dosya kuryesine gitmez; kurye-ekran.js kendi sahte kuryesini bağlar */
  await c.route(/js\/ayarlar\.js/,r=>r.fulfill({contentType:'text/javascript',body:require('fs').readFileSync(path.join(__dirname,'../../../../js/ayarlar.js'),'utf8').replace(/"kurye": "[^"]*"/,'"kurye": ""')}));await c.route(/dosya\.fettahpolat\.dev/,r=>r.abort());
  await c.route(/supabase\.co/,async r=>{const q=r.request();if(q.method()==='OPTIONS')return r.fulfill({status:204,headers:H});const u=new URL(q.url()),ok=(d,s=200)=>r.fulfill({status:s,headers:H,contentType:'application/json',body:JSON.stringify(d)});
   if(u.pathname.includes('/auth/'))return ok({id:uid,email:'o@o.o',aud:'authenticated',app_metadata:{},user_metadata:{}});
   const f=u.pathname.split('/').pop();
   if(!u.pathname.includes('/rpc/')){if(q.method()!=='GET')return ok([]);const one=(q.headers().accept||'').includes('pgrst.object');const w=[...u.searchParams].filter(([k,v])=>/^(eq|in)\./.test(v)).map(([k,v])=>v[0]==='e'?`x.${k}::text='${v.slice(3)}'`:`x.${k}::text=any(string_to_array('${v.slice(4,-1).replace(/"/g,'')}',','))`);
    const cnt=/oturumlar\(count\)/.test(u.searchParams.get('select')||'')?`to_jsonb(x)||jsonb_build_object('oturumlar',jsonb_build_array(jsonb_build_object('count',(select count(*) from oturumlar o where o.ders_id=x.id))))`:'to_jsonb(x)';
    const ord=(u.searchParams.get('order')||'').split(',')[0].split('.')[0];
    const [e,o]=await sql(`${/ogretmen_ders|altbilgi/.test(f)?'':pre}select coalesce(json_agg(${cnt}${ord?` order by x.${ord}`:''}),'[]') from public.${f} x${w.length?' where '+w.join(' and '):''}`);if(e)console.log('REST',f,e);const l=e?[]:JSON.parse(o);return ok(one?l[0]||null:l)}
   if(!(f in tip)){const [,o]=await sql(`select coalesce(json_object_agg(n,format_type(t,null)),'{}') from pg_proc p, unnest(proargnames[1:pronargs],proargtypes::oid[]) a(n,t) where proname='${f}' and pronamespace='public'::regnamespace`);tip[f]=JSON.parse(o||'{}')}
   const d=JSON.parse(q.postData()||'{}');const kume=tip['#'+f]??=(await sql(`select bool_or(proretset) from pg_proc where proname='${f}'`))[1].trim();const [e,o]=await sql(`${pre}select ${kume==='t'?"coalesce(json_agg(x),'[]')":"coalesce(to_json(x),'null')"} from public.${f}(${Object.entries(d).map(([k,v])=>k+'=>'+lit(v,tip[f][k])).join(',')}) x`);
   if(e&&!/^function/.test(e))console.log('  RPC',f,e.slice(0,140));return e?ok({message:e},400):ok(o?JSON.parse(o):null)});
  if(uid){const jwt=['{"alg":"HS256","typ":"JWT"}',JSON.stringify({sub:uid,exp:4e9,role:'authenticated'}),'x'].map(x=>Buffer.from(x).toString('base64url')).join('.');
   await c.addInitScript(([s,u,r])=>{if(origin==='null')return;localStorage.setItem(r,s);localStorage.setItem('da_rol',JSON.stringify({kisi:u,kod:'ogretmen',ad:'Öğretmen'}))},[JSON.stringify({access_token:jwt,refresh_token:'r',token_type:'bearer',expires_in:9e5,expires_at:4e9,user:{id:uid,email:'o@o.o',aud:'authenticated',app_metadata:{},user_metadata:{}}}),uid,'sb-'+REF+'-auth-token']);
  }else if(rol)await c.addInitScript(n=>{if(origin==='null')return;localStorage.setItem('da_ogr_token','jeton'+n);localStorage.setItem('da_ogr_bas',String(Date.now()))},rol);
  return p}
 const git=async(p,y,ms)=>{await p.goto('http://localhost:'+(process.env.PORT||8175)+'/'+y);await p.waitForTimeout(ms||2200)},t=(p,x)=>p.waitForTimeout(x||1100),m=(p,x,n)=>p.$eval(x,e=>e.innerText.replace(/\s*\n+\s*/g,' / ')).then(s=>s.slice(0,n||400)).catch(()=>'-'),
  tas=p=>p.evaluate(()=>document.documentElement.scrollWidth-innerWidth),foto=(p,n)=>p.screenshot({path:path.join(CIKTI,n+'.png'),fullPage:true,timeout:90000});
 await require(path.resolve(process.argv[2]))({ac,git,t,m,tas,foto,sql});
 clearTimeout(S0);await b.close();process.exit()})().catch(e=>{console.log('KOPTU',e.message.slice(0,500));process.exit(1)});
