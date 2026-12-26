// Yerel dosyalarla tek kişilik deneme ve görüntü galerisi
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');const KOK=process.cwd();
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.woff2':'font/woff2'};
const s=http.createServer((q,r)=>{const f=path.join(KOK,decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[path.extname(f)]||'application/octet-stream'});r.end(d)})}).listen(8123);
const N=process.argv[2]||'senaryo';
(async()=>{fs.mkdirSync('/tmp/r',{recursive:true});let kotu=0,i=0;const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const p=await b.newPage({viewport:{width:1000,height:640}});p.on('pageerror',e=>{kotu++;console.log(' SONUC HATA '+e.message+' '+(e.stack||'').split('\n')[1])});p.on('console',m=>m.type()==='error'&&!/ERR_|Failed to load/.test(m.text())&&console.log(' SONUC konsol '+m.text().slice(0,200)));
 const git=async(q,y)=>{await q.goto('http://localhost:8123/'+y);await q.waitForTimeout(1200)},foto=(p,ad)=>p.screenshot({path:'/tmp/r/'+ad+'.jpg',type:'jpeg',quality:70}),olmali=(k,ad)=>{i++;if(!k)kotu++;console.log(' SONUC '+String(i).padStart(2,'0')+(k?' tamam ':' OLMADI ')+ad)};
 try{ if(N==='senaryo')await require(KOK+'/.claude/skills/ders-atolyesi/scripts/polatcraft-macera.js')({p,git,olmali,foto}); else if(N==='esya'){await require(KOK+'/.claude/skills/ders-atolyesi/scripts/polatcraft-esya.js')({p,git,olmali,foto:async()=>{}});} else await require('./galeri.js')({p,git,foto,olmali}); }catch(e){kotu++;console.log(' SONUC DURDU '+e.message.split('\n')[0]);await foto(p,'durdu-'+N).catch(()=>{})}
 console.log(' SONUC TOPLAM '+N+' '+i+' kötü '+kotu);await b.close();s.close();if(kotu)process.exit(1)})();
