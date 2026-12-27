// PolatCraft tek başına, tarayıcısız: can, kırma süresi, toplama, arsa, eğilme, gece yaratığı, tuş seçme (MIMARI 6.58.4). Kullanım: node polatcraft-sayfasiz.js · V=1 hepsini yazar
const kur=require('./polatcraft-taklit.js');(async()=>{let n=0,k=0;const ol=(a,b)=>{n++;if(!a){k++;console.log('KALDI',b)}else if(process.env.V)console.log('ok',b)};
const S=kur({depo:{da_pc_ayar:JSON.stringify({kalite:0,gordu:1})}});await S.kos(0.3);const kok=S.document['#pc'];ol(/Oyna<\/button>/.test(kok.innerHTML),'Oyna düğmesi');
S.tikla(kok,{is:'yerel',d:'5'});for(let i=0;i<40&&!(S.O&&S.O.hazir&&S.O.M.eksik===0);i++)await S.kos(0.5);const O=S.O,P=O.P,X=O.X,YS=O.YS;ol(O.hazir,'açıldı '+O.M.eksik);
ol(X.acik&&X.adet(16)===12&&X.MC().can===20,'sınırlı, başlangıç çantası');ol(P.yerde&&Math.abs(P.y-39)<0.1,'meydanda duruyor '+P.y);
await S.kos(1);ol(X.koyluler().length>=8,'dükkâncılar '+X.koyluler().length);
// koruma
O.kir({x:2,y:38,z:2,n:[0,1,0],b:O.M.blok(2,38,2)},false,true);ol(/meydanı/.test(S.haber()),'meydan korunur');O.kir({x:35,y:38,z:0,n:[0,1,0],b:64},false,true);ol(/herkesin yeri/.test(S.haber()),'yol korunur '+S.haber());
// arsa
O.panel('bulus');ol(/arsasını al/.test(S.ic()),'arsa öneriliyor');const m=S.ic().match(/data-is="c-al" data-n="(\d+)"/);S.tikla(S.pan(),{is:'c-al',n:m[1]});ol(O.CR.benimki()===+m[1]&&/Arsana?/.test(S.ic()),'arsa alındı '+m[1]);S.tikla(S.pan(),{is:'c-arsam'});await S.kos(3);const a=S.g.PC.arsa(+m[1]);ol(Math.abs(P.x-a.x-7)<1,'arsaya gidildi '+[P.x,P.y,P.z,a.x,a.z]);
// arsada kaz: basılı tut
const bak=(x,y,z)=>{const dx=x-P.x,dy=y-P.y-O.goz(),dz=z-P.z;P.yon=Math.atan2(-dx,-dz);P.egim=Math.atan2(dy,Math.hypot(dx,dz))};
O.git({x:a.x+7.5,y:39.01,z:a.z+7.5,yon:0});await S.kos(0.5);O.elde(0);bak(a.x+7.5,38.99,a.z+5.5);let h=O.isin(P.egim,P.yon);ol(h&&h.y===38&&h.b===4,'çimene bakıyor '+JSON.stringify(h));
O.basili(1);await S.kos(0.4);ol(O.M.blok(h.x,38,h.z)===4&&O.tut()&&O.tut().s>0.3,'hemen kırılmıyor');await S.kos(0.6);O.basili(0);ol(O.M.blok(h.x,38,h.z)===0,'basılı tutunca kırıldı');ol(YS.dusenler().length>0||X.adet(3)>0,'eşya düştü');
await S.kos(3);const once=X.adet(3);O.git({x:h.x+0.5,y:39,z:h.z+1.6});await S.kos(1.5);ol(X.adet(3)>=1,'yanına gidince toplandı '+once+' '+X.adet(3)+' '+S.haber());
// ayağının altına
O.git({x:a.x+3.5,y:39.01,z:a.z+3.5,yon:0});await S.kos(0.5);O.elde(16);P.egim=-1.5;const t0=X.adet(16);O.basili(2);await S.kos(0.6);ol(O.M.blok(a.x+3,39,a.z+3)===0&&P.y<39.1&&/zıpla/.test(S.haber()),'yerdeyken altına konmuyor '+S.haber());O.tusVer('zipla',true);await S.kos(0.1);O.tusVer('zipla',false);await S.kos(1);O.basili(0);ol(O.M.blok(a.x+3,39,a.z+3)===16&&P.y>39.9&&X.adet(16)===t0-1,'zıplayınca konuyor, bir eksiliyor '+P.y+' '+X.adet(16));
// eğilme: kenardan düşmez, bir blokluk aralıktan geçer
O.tusVer('in_',true);O.tusVer('ileri',true);P.yon=0;await S.kos(2.5);ol(P.egil&&P.y>39.9&&P.z<a.z+3.2,'eğilince kenardan düşmüyor '+P.y+' '+P.z);O.tusVer('in_',false);await S.kos(1);ol(P.y<39.1&&!P.egil,'kalkınca iniyor '+P.y);O.tusVer('ileri',false);
O.koy([a.x+8,39,a.z+6,16,a.x+8,40,a.z+6,16,a.x+9,40,a.z+6,16,a.x+10,40,a.z+6,16,a.x+10,39,a.z+6,16,a.x+7,39,a.z+6,16,a.x+11,39,a.z+6,16,a.x+7,40,a.z+6,16,a.x+11,40,a.z+6,16]);O.git({x:a.x+9.5,y:39.01,z:a.z+8.5,yon:0});await S.kos(0.3);O.tusVer('ileri',true);await S.kos(1.2);const z1=P.z;O.tusVer('in_',true);await S.kos(2.2);ol(z1>a.z+7&&P.z<a.z+6,'aralıktan yalnız eğilince geçiyor '+z1+' '+P.z);O.tusVer('ileri',false);O.git({x:a.x+9.5,y:39.01,z:a.z+6.5});O.tusVer('in_',false);await S.kos(0.5);ol(P.egil,'üstü kapalıyken kalkmıyor');
// düşme
O.git({x:a.x+2.5,y:39.01,z:a.z+12});await S.kos(3);YS.korumaSil();P.y=49;await S.kos(2.5);ol(X.MC().can<20&&X.MC().can>8,'10 bloktan düşünce can gidiyor '+X.MC().can);const c1=X.MC().can;await S.kos(20);ol(X.MC().can>c1,'can yenileniyor '+X.MC().can);
P.y=90;YS.korumaSil();P.y=70;await S.kos(5);ol(O.baygin&&/Bayıldın/.test(S.ic())||O.baygin,'yüksekten bayılma '+X.MC().can);const e16=X.adet(16);S.tikla(S.pan(),{is:'kapat'});await S.kos(1);ol(!O.baygin&&X.MC().can===20&&X.adet(16)===e16&&Math.hypot(P.x,P.z)<14,'uyandı, çanta duruyor '+P.x);
// kir geçidi: açık dünyaya git, gece
S.tikla(S.pan(),{is:'x'});O.dunyaAc(0);for(let i=0;i<40&&!(O.hazir&&O.M.eksik===0);i++)await S.kos(0.5);O.gok=900;let bx=60;O.git({x:60,z:60});await S.kos(4);ol(O.geceMi(),'gece');YS.korumaSil();let gor=new Set(),enaz=20;for(let i=0;i<60;i++){await S.kos(1);YS.yaratiklar().forEach(e=>gor.add(e.tur));enaz=Math.min(enaz,X.MC().can);if(O.baygin){S.tikla(S.pan(),{is:'kapat'});await S.kos(0.3);O.git({x:60,z:60})}}ol(gor.size>=2,'gece yaratık geliyor '+[...gor]);ol(enaz<20,'yaratık can yakıyor '+enaz);
O.gok=300;for(let i=0;i<25;i++)await S.kos(1);ol(YS.yaratiklar().length===0,'gündüz yok oluyorlar '+YS.yaratiklar().length);
// vurma
O.kuralVer(8);O.gok=900;O.git({x:60,z:60,yon:0});await S.kos(3);O.kuralVer(0);X.ver(334,1);O.elde(334);P.egim=-0.15;P.yon=0;const e=YS.yarat(1,P.x,P.y,P.z-2.2);const c=e.can;O.kir(null);ol(e.can===c-7,'ışık değneği vuruyor '+e.can);for(let i=0;i<6&&YS.yaratiklar().includes(e);i++){await S.kos(0.5);bak(e.x,e.y+0.9,e.z);O.kir(null)}ol(!YS.yaratiklar().includes(e)&&X.MC().bas.gece,'zombi kaçtı');ol(X.omur(334)<1,'alet eskiyor '+X.omur(334));
for(const tur of [2,3,4,5]){O.kuralVer(0);const q=YS.yarat(tur,P.x+3,P.y+1,P.z);await S.kos(3)}O.elde(340);X.ver(340,5);O.koyB(null);await S.kos(1);ol(X.adet(340)===4,'kartopu atıldı');
X.ver(335,1);O.elde(335);O.koyB(null);ol(X.MC().z[335]===1,'kask giyildi');
// tuş değiştirme
O.panel('tuslar');ol(/İleri yürü/.test(S.ic()),'tuş listesi');S.tikla(S.pan(),{is:'t-sec',t:'canta'});S.window._ol('keydown',{code:'KeyX',key:'x'});ol(JSON.parse(S.depo.da_pc_ayar).tus.canta.c==='KeyX','tuş saklandı '+S.depo.da_pc_ayar);S.tikla(S.pan(),{is:'kapat'});S.tus('KeyX');ol(/Eşya yap/.test(S.ic()),'yeni tuş çantayı açtı');S.tikla(S.pan(),{is:'kapat'});
O.panel('tuslar');S.tikla(S.pan(),{is:'t-sec',t:'zipla'});S.window._ol('keydown',{code:'KeyX',key:'x'});const T=JSON.parse(S.depo.da_pc_ayar).tus;ol(T.zipla.c==='KeyX'&&T.canta.c==='Space','çakışınca yer değişti '+JSON.stringify(T));S.tikla(S.pan(),{is:'t-bas'});ol(!JSON.parse(S.depo.da_pc_ayar).tus,'baştaki tuşlar');S.tikla(S.pan(),{is:'kapat'});
// görev: sınırsız, bitince çanta
const cn=JSON.stringify(X.MC().e);O.GV.basla('isikyolu');ol(O.GV.acik()?!X.acik:true,'görevde sınırsız');const gid=S.g.PCGorevK.G[0].id;O.GV.basla(gid);ol(!X.acik&&O.GV.acik()===gid,'görev açıldı');O.panel('canta');ol(/görevin blokları/.test(S.ic()),'görev çantası');S.tikla(S.pan(),{is:'kapat'});O.GV.birak();ol(X.acik&&JSON.stringify(X.MC().e)===cn,'görev bitince çanta geri geldi');
['menu','ayar','harita','bulus','canta','basari','fikir','gorev'].forEach(p=>{O.panel(p);ol(S.ic().length>100&&!/undefined|NaN/.test(S.ic()),'pano '+p+(S.ic().match(/.{30}(undefined|NaN).{20}/)||''))});S.tikla(S.pan(),{is:'kapat'});
O.cik();await S.kos(1);ol(!S.O||S.document.body.classList.contains('pc-acik')===false,'çıkış');const mc=JSON.parse(S.depo.da_pc_mac_y);ol(mc.e[340]>=4,'çanta saklandı');
console.log(n+' denetim, '+k+' kusur');process.exit(k||n<53?1:0)})().catch(e=>{console.log('HATA',e.stack.split('\n').slice(0,6).join('\n'));process.exit(1)});
