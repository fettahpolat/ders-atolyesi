const K='00000000-0000-4000-8000-0000000000',TEL={width:390,height:844},P=process.env.PARCA;
module.exports=async({ac,git,tas,foto,sql})=>{
 const f=(p,n)=>p.screenshot({path:(process.env.CIKTI)+'/'+n+'.png'});
 const hazir=async(p,ms=60000)=>{for(const s=Date.now()+ms;Date.now()<s;await p.waitForTimeout(300)){const r=await p.evaluate(()=>window.DA_PC?[DA_PC.hazir,DA_PC.M.hazir,DA_PC.M.eksik,DA_PC.M.ms,DA_PC.M.R,DA_PC.M.olcek]:null);if(r&&r[0]&&r[2]===0)return console.log(' hazır',JSON.stringify(r))}console.log('HAZIR OLMADI',JSON.stringify(await p.evaluate(()=>window.DA_PC?[DA_PC.hazir,DA_PC.M.hazir,DA_PC.M.eksik]:document.body.innerText.slice(0,300))))};
 const yeni=async(rol,uid,vp)=>{const p=await ac(rol,uid,vp);p.on('console',m=>console.log('  KONSOL',m.type(),m.text().slice(0,400)));await p.addInitScript(()=>{window.DA_DENE=1;try{localStorage.setItem('da_pc_ayar',JSON.stringify({kalite:1,gordu:1,gor:[0,0,3,3]}))}catch(e){}});return p};
 const kon=(p,x,y,z,yon,eg,uc=true)=>p.evaluate(([x,y,z,a,e,u])=>{DA_PC.git({x,y,z,yon:a,uc:u});DA_PC.P.egim=e},[x,y,z,yon,eg,uc]);
 if(P==='lobi'){const p=await yeni(0,null);await git(p,'polatcraft.html');await foto(p,'lobi-ziyaretci');console.log('tasma',await tas(p));
  const o=await yeni(0,K+'03');await git(o,'polatcraft.html',3000);await foto(o,'lobi-ogretmen');const c=await yeni(1,null);await git(c,'polatcraft.html',3000);await foto(c,'lobi-ogrenci');return}
 if(P[0]==='d'){const d=+P[1],p=await yeni(0,null);await git(p,'polatcraft.html');await p.click(`[data-is=yerel][data-d="${d}"]`);await hazir(p);await p.waitForTimeout(500);await f(p,'d'+d+'-1');
  await kon(p,0,58,40,0,-0.35);await hazir(p);await p.waitForTimeout(600);await f(p,'d'+d+'-2');
  const y=await p.evaluate(()=>DA_PC.M.yildiz[1]);await kon(p,y[0]+4,y[1]+3,y[2]+8,0.4,-0.3);await hazir(p);await p.waitForTimeout(600);await f(p,'d'+d+'-3');console.log('ms',await p.evaluate(()=>[DA_PC.M.ms,DA_PC.M.gorunen,DA_PC.M.olcek,DA_PC.M.R].join()));return}
 if(P==='tel'){const p=await yeni(0,null,TEL);await git(p,'polatcraft.html');await foto(p,'tel-lobi');console.log('tasma',await tas(p));await p.click('[data-is=yerel][data-d="0"]');await hazir(p);await p.evaluate(()=>document.querySelector('.pc-tuval').dispatchEvent(new PointerEvent('pointerdown',{pointerType:'touch',pointerId:5,clientX:200,clientY:200,bubbles:true})));await p.waitForTimeout(400);await f(p,'tel-oyun');
  for(const x of ['canta','harita','menu','isaret']){await p.evaluate(a=>DA_PC.panel(a),x);await p.waitForTimeout(700);await f(p,'tel-'+x)}return}
};
