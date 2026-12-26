module.exports=async({p,git,foto})=>{
 await p.addInitScript(()=>{window.DA_DENE=1;localStorage.setItem('da_pc_ayar',JSON.stringify({kalite:1,gordu:1,gor:[2,1,4,0]}))});
 const hazir=async()=>{for(let i=0;i<300;i++){if(await p.evaluate(()=>window.DA_PC&&DA_PC.hazir&&DA_PC.M.eksik===0).catch(()=>false))return;await p.waitForTimeout(200)}};
 await git(p,'polatcraft.html');await p.click('[data-is=yerel][data-d="0"]');await hazir();
 await p.evaluate(()=>{DA_PC.saatSabit=330;DA_PC.havaSabit={tur:0,guc:0};DA_PC.git({x:60,y:80,z:60,yon:0,uc:true})});await p.waitForTimeout(500);await hazir();
 const Y=await p.evaluate(()=>{const O=DA_PC;let y=0;for(let x=44;x<77;x++)for(let z=44;z<77;z++)y=Math.max(y,O.M.ur.yuzey(x,z));const l=[];for(let x=44;x<77;x++)for(let z=44;z<77;z++){l.push(x,y,z,4);for(let k=1;k<14;k++)if(O.M.blok(x,y+k,z))l.push(x,y+k,z,0)}O.koy(l);return y+1});
 const bak=async(x,y,z,yon,egim)=>{await p.evaluate(([x,y,z,yon,egim])=>{DA_PC.git({x,y,z,yon,uc:true});DA_PC.P.egim=egim},[x,y,z,yon,egim]);await p.waitForTimeout(700)};
 // hayvanlar
 await p.evaluate(Y=>{const H=DA_PC.M.HAYVAN;DA_PC.ek=t=>['inek','koyun','tavuk','at','kedi','kopek'].map((k,i)=>({l:H[k](t,i,1),x:53.5+i*1.9,y:Y,z:55,yon:2.5,golge:Y})).concat(['inek','koyun','tavuk','at','kedi','kopek'].map((k,i)=>({l:H[k](t,i+1,0),x:53.5+i*1.9,y:Y,z:52,yon:.6,golge:Y})))},Y);await bak(58.3,Y+1.6,59.6,0,-.25);await foto(p,'g-hayvan');
 await p.evaluate(Y=>{const M=DA_PC.M;DA_PC.ek=t=>['kayik','vagon','at','planor'].flatMap((k,i)=>[{l:M.ARAC[k].l(t,1,i),x:54+i*2.8,y:Y+.3,z:54,yon:2.4},{l:M.insan([i,i,i+1,i],t,0),x:54+i*2.8,y:Y+.3+M.ARAC[k].bin,z:54,yon:2.4}])},Y);await bak(58.3,Y+1.6,59.8,0,-.2);await foto(p,'g-arac');
 // bahçe ve düzenek
 await p.evaluate(Y=>{DA_PC.ek=null;const l=[];for(let i=0;i<9;i++)for(let z=52;z<54;z++)l.push(50+i,Y-1,z,212,50+i,Y,z,213+i);l.push(60,Y,53,222,62,Y,53,248,64,Y,53,249,66,Y,53,239,68,Y,53,238);for(let i=48;i<72;i++)l.push(i,Y,50,18,i,Y+1,50,18);l.push(52,Y+1,51,240,55,Y+1,51,244);DA_PC.koy(l)},Y);await bak(57,Y+1.6,58.2,0,-.3);await foto(p,'g-bahce');await bak(65,Y+1.4,57,0,-.25);await foto(p,'g-blok');
 await p.evaluate(Y=>{const l=[];const s=(x,z,on)=>l.push(x,Y,z,226+on,x+1,Y,z,224+on,x+2,Y,z,224+on,x+2,Y,z+1,224+on,x+3,Y,z,232+on);s(50,62,0);s(56,62,1);l.push(62,Y,62,228,63,Y,62,234,64,Y,62,230,63,Y+1,62,232,66,Y,62,236,66,Y+1,62,224,67,Y+1,62,232,67,Y,62,2,69,Y,62,237,69,Y+1,62,233,65,Y,62,227);DA_PC.M.koy(l)},Y);await bak(53.6,Y+1.8,66.4,0,-.5);await foto(p,'g-duzenek');await bak(66,Y+1.4,66.4,0,-.4);await foto(p,'g-mantik');
 // ray
 await p.evaluate(Y=>{const l=[];for(let x=50;x<=58;x++)for(let z=66;z<=72;z++)if(x===50||x===58||z===66||z===72){const h=z===66&&x>52&&x<56?1:0;if(h)l.push(x,Y,z,16);l.push(x,Y+h,z,223)}DA_PC.koy(l)},Y);await bak(54.5,Y+4,77,0,-.55);await foto(p,'g-ray');
 // çanta sekmeleri
 for(const g of ['bahce','duzenek','esya']){await p.evaluate(g=>{const a=JSON.parse(localStorage.da_pc_ayar);DA_PC.panel('canta')},g);await p.click('[data-is=grup][data-g='+g+']');await p.waitForTimeout(150);await foto(p,'g-canta-'+g);await p.click('.pc-pan',{position:{x:4,y:4}})}
 // yağmur, kar, gece fişek
 await bak(60,Y+3,74,0,-.05);await p.evaluate(()=>{DA_PC.havaSabit={tur:1,guc:1}});await p.waitForTimeout(900);await foto(p,'g-yagmur');await p.evaluate(()=>{DA_PC.havaSabit={tur:2,guc:1}});await p.waitForTimeout(2500);await foto(p,'g-kar');
 await p.evaluate(()=>{DA_PC.havaSabit={tur:0,guc:0};DA_PC.saatSabit=900;DA_PC.P.egim=.45;DA_PC.elde(319)});await p.waitForTimeout(300);await p.evaluate(()=>{DA_PC.koyB(null)});for(let i=0;i<9;i++){await p.waitForTimeout(170);if(i>4)await foto(p,'g-fisek'+i)}
 // telefon görünümü
 await p.setViewportSize({width:390,height:760});await p.evaluate(()=>{DA_PC.saatSabit=330;DA_PC.P.egim=-.1;DA_PC.X.bicim(true);DA_PC.X.ver(16,20);DA_PC.X.ver(2,14);DA_PC.X.ver(249,1);DA_PC.X.ver(328,6);DA_PC.X.ver(325,3)});await p.waitForTimeout(600);await foto(p,'g-tel');await p.evaluate(()=>{DA_PC.X.sekme='yap';DA_PC.panel('canta')});await p.waitForTimeout(200);await foto(p,'g-tel-yap');
 // başka dünyalarda köylü kontrolü ve hız
 await p.setViewportSize({width:1000,height:640});console.log(' SONUC ms '+await p.evaluate(()=>DA_PC.M.ms));
};
