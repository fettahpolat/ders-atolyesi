const K='00000000-0000-4000-8000-0000000000',TEL={width:390,height:844},P=process.env.PARCA;
module.exports=async({ac,git,tas,foto,sql})=>{
 const f=(p,n)=>p.screenshot({path:(process.env.CIKTI)+'/'+n+'.png',timeout:60000});
 const hazir=async(p,ms=60000)=>{for(const s=Date.now()+ms;Date.now()<s;await p.waitForTimeout(300)){const r=await p.evaluate(()=>window.DA_PC?[DA_PC.hazir,DA_PC.M.hazir,DA_PC.M.eksik,DA_PC.M.ms,DA_PC.M.R,DA_PC.M.olcek]:null);if(r&&r[0]&&r[2]===0)return console.log(' hazır',JSON.stringify(r))}console.log('HAZIR OLMADI',JSON.stringify(await p.evaluate(()=>window.DA_PC?[DA_PC.hazir,DA_PC.M.hazir,DA_PC.M.eksik]:document.body.innerText.slice(0,300))))};
 const yeni=async(rol,uid,vp)=>{const p=await ac(rol,uid,vp);p.on('console',m=>console.log('  KONSOL',m.type(),m.text().slice(0,400)));await p.addInitScript(()=>{window.DA_DENE=1;setInterval(()=>{if(window.DA_PC)DA_PC.saatSabit=330},50);try{localStorage.setItem('da_pc_ayar',JSON.stringify({kalite:1,gordu:1,gor:[0,0,3,3]}))}catch(e){}});return p};
 const kon=(p,x,y,z,yon,eg,uc=true)=>p.evaluate(([x,y,z,a,e,u])=>{DA_PC.git({x,y,z,yon:a,uc:u});DA_PC.P.egim=e},[x,y,z,yon,eg,uc]);
 if(P==='lobi'){const p=await yeni(0,null);await git(p,'polatcraft.html');await foto(p,'lobi-ziyaretci');console.log('tasma',await tas(p));
  const o=await yeni(0,K+'03');await git(o,'polatcraft.html',3000);await foto(o,'lobi-ogretmen');const c=await yeni(1,null);await git(c,'polatcraft.html',3000);await foto(c,'lobi-ogrenci');return}
 if(P[0]==='d'){const d=+P[1],p=await yeni(0,null);await git(p,'polatcraft.html');await p.click(`[data-is=yerel][data-d="${d}"]`);await hazir(p);await p.waitForTimeout(500);await f(p,'d'+d+'-1');
  await kon(p,0,58,40,0,-0.35);await hazir(p);await p.waitForTimeout(600);await f(p,'d'+d+'-2');
  const y=await p.evaluate(()=>DA_PC.M.yildiz[1]);await kon(p,y[0]+4,y[1]+3,y[2]+8,0.4,-0.3);await hazir(p);await p.waitForTimeout(600);await f(p,'d'+d+'-3');console.log('ms',await p.evaluate(()=>[DA_PC.M.ms,DA_PC.M.gorunen,DA_PC.M.olcek,DA_PC.M.R].join()));return}
 if(P==='kar'){const p=await yeni(0,null);await git(p,'polatcraft.html');await p.click('[data-is=yerel][data-d="0"]');await hazir(p);
  await p.evaluate(()=>{DA_PC.gor3=true;DA_PC.git({x:22,y:DA_PC.M.ur.yuzey(22,22)+1,z:22,yon:2.6});DA_PC.P.egim=-0.15});await p.waitForTimeout(1500);await f(p,'kar-3');
  for(const d of [0,1,2,3,4]){await p.evaluate(d=>DA_PC.dunyaAc(d),d);await p.waitForTimeout(1200);await hazir(p);await p.evaluate(()=>{DA_PC.gor3=false;const h=DA_PC.M.hayvanlar(60,60,Date.now()/1000%86400).filter(a=>a.y>0),T={};h.forEach(a=>T[a.tur]=T[a.tur]||a);const a=Object.values(T)[0]||h[0];if(a)DA_PC.git({x:a.x,y:a.y+0.6,z:a.z+3.2,yon:0,uc:true});DA_PC.P.egim=-0.2});await p.waitForTimeout(700);await hazir(p);
   await p.evaluate(()=>{const h=(DA_PC.hayvan||[]).slice().sort((a,b)=>Math.hypot(a.x-DA_PC.P.x,a.z-DA_PC.P.z)-Math.hypot(b.x-DA_PC.P.x,b.z-DA_PC.P.z));const a=h[0];if(a)DA_PC.git({x:a.x,y:a.y+0.3,z:a.z+3,yon:0,uc:true})});await p.waitForTimeout(500);await f(p,'hayvan-'+d);console.log(' SONUC hayvan',d,await p.evaluate(()=>(DA_PC.hayvan||[]).map(a=>a.tur).join()))}
  return}
 if(P==='esya'){const p=await yeni(0,null,{width:800,height:560});p.on('pageerror',e=>console.log(' SONUC SAYFA HATASI',e.stack.slice(0,300)));try{await require('../.claude/skills/ders-atolyesi/scripts/polatcraft-esya.js')({p,git:(q,y)=>git(q,y,1500),olmali:(k,a)=>console.log((k?' SONUC TAMAM ':' SONUC KALDI ')+a),foto:f})}catch(e){console.log(' SONUC KOPTU',e.message.slice(0,300));await f(p,'esya-koptu')}return}
 if(P==='canta'){for(const [ek,vp] of [['',{width:1100,height:700}],['tel-',TEL]]){const p=await yeni(0,null,vp);await git(p,'polatcraft.html');await p.click('[data-is=yerel][data-d="0"]');await hazir(p);for(const g of ['yapi','ev','mutfak','esya']){await p.evaluate(()=>DA_PC.panel('canta'));await p.click('[data-g='+g+']');await p.waitForTimeout(300);await f(p,ek+'canta-'+g)}
   await p.evaluate(()=>{const P=DA_PC.P,x=Math.floor(P.x),y=Math.floor(P.y),z=Math.floor(P.z);DA_PC.koy([x+20,y,z,98]);DA_PC.sandik('koy',[x+20,y,z],0,192,12).then(()=>DA_PC.sandik('koy',[x+20,y,z],0,310,1)).then(()=>DA_PC.sandik('koy',[x+20,y,z],0,164,3)).then(()=>DA_PC.kullan({x:x+20,y,z,b:98}))});await p.waitForTimeout(700);await f(p,ek+'sandik');await p.context().close()}return}
 if(P==='ev'){const p=await yeni(0,null,{width:1280,height:760});p.on('pageerror',e=>console.log(' SONUC SAYFA HATASI',e.stack.slice(0,300)));await git(p,'polatcraft.html');await p.click('[data-is=yerel][data-d="0"]');await hazir(p);const [KX,KZ]=await p.evaluate(()=>{let en=null;const u=DA_PC.M.ur;for(let X=-260;X<260;X+=12)for(let Z=-260;Z<260;Z+=12){let a=999,b=0;for(let x=0;x<26;x+=5)for(let z=0;z<40;z+=5){const y=u.yuzey(X+x,Z+z);a=Math.min(a,y);b=Math.max(b,y)}const uz=Math.hypot(X,Z);if(uz<60||a<PC.DENIZ+2)continue;const p=(b-a)*20+uz/20;if(!en||p<en[0])en=[p,X,Z,a,b]}console.log(' SONUC yer',en.join());return[en[1]-36,en[2]-34]});await kon(p,48+KX,70,48+KZ,0,0);await p.waitForTimeout(500);await hazir(p);
  const Y=await p.evaluate(([KX,KZ])=>{let y=0;for(let x=36;x<62;x++)for(let z=34;z<62;z++)y=Math.max(y,DA_PC.M.ur.yuzey(x+KX,z+KZ));const l=[],k=(x,a,z,b)=>l.push(x+KX,y+a,z+KZ,b);for(let x=36;x<62;x++)for(let z=34;z<62;z++){k(x,0,z,x>40&&x<56&&z>38&&z<50?16:4);for(let a=1;a<11;a++)k(x,a,z,0)}
   for(let x=41;x<56;x++)for(let z=39;z<50;z++)for(let a=1;a<5;a++){const d=x===41||x===55||z===39||z===49;if(d)k(x,a,z,a>1&&a<4&&((x>43&&x<47&&z===49)||(x>50&&x<54&&z===49)||(z>42&&z<46&&(x===41||x===55)))?19:58);if(a===4&&!d)k(x,a,z,0)}
   // kapı (çift), basamak, çit, lamba
   k(48,1,49,66);k(48,2,49,66);k(49,1,49,74);k(49,2,49,74);k(47,3,50,133-0);k(50,3,50,133);k(48,0,50,18);k(49,0,50,18);
   for(let x=37;x<61;x++)if(x!==48&&x!==49)k(x,1,56,117);k(48,1,56,118);k(49,1,56,118);for(let z=50;z<56;z++){k(48,0,z,18);k(49,0,z,18)}
   // mutfak: arka duvar z=40
   k(42,1,40,172);k(43,1,40,168);k(44,1,40,172);k(45,1,40,176);k(46,1,40,172);k(47,1,40,180);k(47,2,40,180);[42,43,44,45,46].forEach(x=>k(x,3,40,199));k(43,2,40,197);k(42,2,40,196);k(46,2,40,195);
   k(43,1,44,135);k(44,1,44,135);k(43,2,44,192);k(44,2,44,194);k(43,1,43,136+0);k(44,1,43,136);k(43,1,45,138);k(44,1,45,138);
   // salon
   k(53,1,41,186);k(52,1,41,16);k(54,1,41,16);k(53,1,41,16);k(53,2,41,188);k(52,1,45,162);k(53,1,45,162);k(54,1,45,158);[51,52,53,54].forEach(x=>[42,43,44].forEach(z=>k(x,1,z,z===43?154:153)));k(50,1,45,198);k(54,1,47,98+2);k(53,1,47,98+2);k(50,1,40,152);k(49,1,40,62);k(49,2,40,193);
   
   for(let x=39;x<58;x++)for(let z=37;z<52;z++)k(x,5,z,17);for(let x=41;x<56;x++)for(let z=39;z<50;z++)k(x,5,z,16);[[44,44],[51,44]].forEach(q=>{k(q[0],4,q[1],20)});
   k(45,1,46,0);k(42,1,48,99);k(42,2,40,203);k(43,2,40,197);k(55,1,51,152);k(41,1,51,152);[[37,52],[59,52]].forEach(q=>{k(q[0],1,q[1],130)});
   DA_PC.koy(l);return y+1},[KX,KZ]);
  await p.waitForTimeout(500);const c=(n,x,y,z,yo,eg)=>kon(p,x+KX,Y+y,z+KZ,yo,eg).then(()=>p.waitForTimeout(700)).then(()=>hazir(p)).then(()=>p.waitForTimeout(500)).then(()=>f(p,n));
  await p.evaluate(()=>{document.querySelector('.pc-cubuk [data-c="3"]').click()});
  await c('ev-dis',49,1.5,60.5,0,0.02);await c('ev-mutfak',46.5,1.2,46.5,0.5,-0.22);await c('ev-mutfak2',45.6,1,43.2,0.35,-0.3);await c('ev-salon',50.8,1.2,47.8,-0.42,-0.25);await c('ev-salon2',53.5,1.4,42.4,2.7,-0.35);await c('ev-yan',60,5,60,0.75,-0.25);await p.evaluate(()=>{});
  for(const e of [66,98,164,160,192,301,309])await p.evaluate(e=>DA_PC.elde(e),e),await c('el-'+e,49,1.5,54,0,0);
  console.log('ms',await p.evaluate(()=>[DA_PC.M.ms,DA_PC.M.gorunen].join()));return}
 if(P==='birlikte'){const o=await ac(0,K+'03',{width:1100,height:680}),c=await ac(1,null,{width:900,height:600});for(const x of[o,c]){x.on('console',m=>console.log('  KONSOL',m.text().slice(0,300)))}
  let n=0;const t0=Date.now();try{await require('../.claude/skills/ders-atolyesi/scripts/polatcraft.js')({ogt:o,ogr:c,ad:'Çınar Deneme',git:(q,y)=>git(q,y,1800),olmali:(k,a)=>{n++;console.log((k?' SONUC TAMAM ':' SONUC KALDI ')+a)},foto:f})}catch(e){console.log(' SONUC KOPTU',e.message.slice(0,200))}console.log(' SONUC bitti',n,Math.round((Date.now()-t0)/1000)+' sn');return}
 if(P==='tel'){const p=await yeni(0,null,TEL);await git(p,'polatcraft.html');await foto(p,'tel-lobi');console.log('tasma',await tas(p));await p.click('[data-is=yerel][data-d="0"]');await hazir(p);await p.evaluate(()=>document.querySelector('.pc-tuval').dispatchEvent(new PointerEvent('pointerdown',{pointerType:'touch',pointerId:5,clientX:200,clientY:200,bubbles:true})));await p.waitForTimeout(400);await f(p,'tel-oyun');
  for(const x of ['canta','harita','menu','isaret']){await p.evaluate(a=>DA_PC.panel(a),x);await p.waitForTimeout(700);await f(p,'tel-'+x)}return}
};
