// Canlı siteyi girişsiz açar, tek kişilik dünyada kapı, sandık ve ev eşyasını dener. Sunucuya bir şey yazmaz.
const {chromium}=require('playwright'),U='https://fettahpolat.dev/ders-atolyesi/',crypto=require('crypto'),{execSync}=require('child_process'),fs=require('fs');
(async()=>{fs.mkdirSync('/tmp/r',{recursive:true});let hataN=0;
 for(const f of ['polatcraft.html','js/polatcraft.js','js/pc-dunya.js','js/pc-motor.js','css/polatcraft.css']){let ay=false;for(let i=0;i<20&&!ay;i++){const a=Buffer.from(await(await fetch(U+f+'?t='+Date.now(),{cache:'no-store'})).arrayBuffer()),b=execSync('git show FETCH_HEAD:'+f,{maxBuffer:1e8}),h=x=>crypto.createHash('md5').update(x).digest('hex');ay=h(a)===h(b);if(!ay)await new Promise(r=>setTimeout(r,10000))}console.log(' SONUC',f,ay?'aynı':'FARKLI');if(!ay)hataN++}
 fs.writeFileSync('/tmp/esya.js',execSync('git show FETCH_HEAD:.claude/skills/ders-atolyesi/scripts/polatcraft-esya.js'));
 const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage({viewport:{width:1100,height:680}});const hata=[];p.on('pageerror',e=>hata.push(e.message));p.on('console',m=>m.type()==='error'&&hata.push('konsol '+m.text()));
 let i=0;const foto=(p,ad)=>p.screenshot({path:'/tmp/r/canli-'+ad+'.jpg',type:'jpeg',quality:65});
 await require('/tmp/esya.js')({p,git:async(q,y)=>{await q.goto(U+y);await q.waitForTimeout(1500)},olmali:(k,ad)=>{i++;if(!k)hataN++;console.log(' SONUC '+String(i).padStart(2,'0')+(k?' tamam ':' OLMADI ')+ad)},foto});
 console.log(' SONUC sayfa hatası',hata.length,hata.slice(0,3).join(' | '));console.log(' SONUC TOPLAM',i,'olmayan',hataN);await b.close();if(hataN)process.exit(1)})().catch(e=>{console.log(' SONUC HATA '+e.message);process.exit(1)});
