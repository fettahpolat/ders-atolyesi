// Canlı siteyi girişsiz açar, tek kişilik dünyada blok koyup kırar. Sunucuya bir şey yazmaz.
const {chromium}=require('playwright'),U='https://fettahpolat.dev/ders-atolyesi/',crypto=require('crypto'),{execSync}=require('child_process'),fs=require('fs');
(async()=>{fs.mkdirSync('/tmp/r',{recursive:true});
 for(const f of ['polatcraft.html','js/polatcraft.js','js/pc-dunya.js','js/pc-motor.js','css/polatcraft.css','js/site.js']){const a=Buffer.from(await(await fetch(U+f)).arrayBuffer()),b=execSync('git show FETCH_HEAD:'+f,{maxBuffer:1e8}),h=x=>crypto.createHash('md5').update(x).digest('hex');console.log(' SONUC',f,h(a)===h(b)?'aynı':'FARKLI')}
 const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage({viewport:{width:1000,height:640}});p.setDefaultTimeout(60000);const hata=[];p.on('pageerror',e=>hata.push(e.message));p.on('console',m=>m.type()==='error'&&hata.push('konsol '+m.text()));
 await p.addInitScript(()=>{window.DA_DENE=1;localStorage.setItem('da_pc_ayar',JSON.stringify({kalite:0,gordu:1,gor:[2,1,4,0]}))});
 await p.goto(U+'polatcraft.html');await p.click('.pc-dn >> nth=0');await p.waitForFunction(()=>window.DA_PC&&DA_PC.hazir&&DA_PC.M.eksik===0);
 const r=await p.evaluate(()=>{const y=DA_PC.M.ur.yuzey(24,24)+1;DA_PC.git({x:21,y:y+2,z:27,yon:-.7});DA_PC.koy([24,y,24,48,24,y+1,24,50]);return[y,DA_PC.M.blok(24,y,24),DA_PC.M.blok(24,y+1,24)]});console.log(' SONUC blok',r.join());
 await p.waitForTimeout(3000);await p.screenshot({path:'/tmp/r/canli.jpg',type:'jpeg',quality:70});
 await p.goto('about:blank');await p.goto(U+'polatcraft.html');await p.click('.pc-dn >> nth=0');await p.waitForFunction(()=>window.DA_PC&&DA_PC.hazir&&DA_PC.M.eksik===0);console.log(' SONUC yeniden açınca',await p.evaluate(y=>DA_PC.M.blok(24,y,24),r[0]));
 console.log(' SONUC hata',hata.length,hata.slice(0,3).join(' | '));await b.close()})().catch(e=>{console.log(' SONUC HATA '+e.message);process.exit(1)});
