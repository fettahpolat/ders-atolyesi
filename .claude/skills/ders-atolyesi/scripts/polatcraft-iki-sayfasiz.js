// PolatCraft'ta iki öğrenci aynı sınıfta, tarayıcısız, yerel deneme veritabanıyla (önce kur.sh): arsa, buluşma çağrısı, yastık savaşı, ortak yaratık, sunucudaki çanta (MIMARI 6.58.4).
const {execFile}=require('child_process'),kur=require('./polatcraft-taklit.js');
const lit=v=>v===null||v===undefined?'null':typeof v==='number'||typeof v==='boolean'?String(v):Array.isArray(v)?"'{"+v.join(',')+"}'::int[]":typeof v==='object'?"'"+JSON.stringify(v).replace(/'/g,"''")+"'::jsonb":"'"+String(v).replace(/'/g,"''")+"'";
let say={};const db=(uid)=>(ad,a)=>new Promise(r=>{say[ad]=(say[ad]||0)+1;const q=(uid?`select set_config('t.uid','${uid}',false);set role authenticated;`:`select set_config('t.uid','',false);set role anon;`)+`select 'J'||coalesce(to_jsonb(public.${ad}(${Object.keys(a).map(k=>k+' => '+lit(a[k])).join(', ')}))::text,'null')`;execFile('psql',['-X','-q','-A','-t','-h','/tmp','-p','5499','-U','postgres','-d','deneme','-c',q],{maxBuffer:1e8},(e,o,er)=>{if(e)return r({error:{message:(er.match(/ERROR:\s+(.*)/)||[0,er])[1]}});const l=o.split('\n').filter(x=>x[0]==='J')[0];r({data:JSON.parse(l.slice(1))})})});
const SU='00000000-0000-4000-8000-0000000000a1',OG='00000000-0000-4000-8000-000000000003';
(async()=>{let n=0,k=0;const ol=(a,b)=>{n++;if(!a){k++;console.log('KALDI',b)}else if(process.env.V)console.log('ok',b)};const yon=db(OG);
let r=await yon('ogt_pc_ac',{p_sube:SU,p_dk:40});if(r.error)throw Error(r.error.message);await yon('ogt_pc_kural',{p_sube:SU,p_kural:0});
const ay=()=>JSON.stringify({kalite:0,gordu:1});const A=kur({gercek:1,rpc:db(),depo:{da_ogr_token:'jeton1',da_pc_ayar:ay()}}),B=kur({gercek:1,rpc:db(),depo:{da_ogr_token:'jeton2',da_pc_ayar:ay()}});
const bekle=async(f,ad,sn=14)=>{const t0=Date.now();let ok=false;while(Date.now()-t0<sn*1000){await Promise.all([A.kos(0.2),B.kos(0.2)]);if(f()){ok=true;break}}ol(ok,ad+' '+((Date.now()-t0)/1000).toFixed(1)+'s');return ok};
await bekle(()=>/data-is="sinif" data-d="5">Oyna/.test(A.document['#pc'].innerHTML),'öğrencide Oyna düğmesi');
for(const S of [A,B])S.tikla(S.document['#pc'],{is:'sinif',d:'5'});await bekle(()=>[A,B].every(S=>S.O&&S.O.hazir&&S.O.M.eksik===0),'ikisi kasabada',30);
const a=A.O,b=B.O;await bekle(()=>Object.values(b.kisiler).some(p=>p.ad&&p.sy),'B, A\'yı görüyor');const kA=()=>Object.values(b.kisiler)[0],kB=()=>Object.values(a.kisiler)[0];
ol(a.X.acik&&b.X.acik,'sınıfta bloklar sınırlı');
a.panel('bulus');await bekle(()=>/Yanına git/.test(A.pan().querySelector('.pc-kisiler').innerHTML),'buluş panosunda arkadaş');
const no=(A.ic().match(/c-al" data-n="(\d+)"/)||[])[1];if(no)A.tikla(A.pan(),{is:'c-al',n:no});await bekle(()=>a.CR.benimki()>0,'arsa alındı');await bekle(()=>b.arsa[a.CR.benimki()],'B arsayı görüyor');
const ar=A.g.PC.arsa(a.CR.benimki());A.tikla(A.pan(),{is:'c-arsam'});await Promise.all([A.kos(2.5),B.kos(2.5)]);b.git({x:a.P.x+2,y:a.P.y,z:a.P.z});a.koy([ar.x+5,39,ar.z+5,16]);await bekle(()=>b.M.blok(ar.x+5,39,ar.z+5)===16,'A\'nın bloğu B\'de');
b.kir({x:ar.x+5,y:39,z:ar.z+5,n:[0,1,0],b:16},false,true);ol(/arkadaşının/.test(B.haber())&&b.M.blok(ar.x+5,39,ar.z+5)===16,'B başkasının arsasını kıramıyor: '+B.haber());
// çağrı
a.panel('bulus');A.tikla(A.pan(),{is:'isaret',n:'7'});await bekle(()=>b.CR.cagriVar(),'çağrı B\'ye ulaştı');B.tus('KeyY');await Promise.all([A.kos(2),B.kos(2)]);ol(Math.hypot(b.P.x,b.P.z)<14,'Y ile meydana gidildi');
// yastık savaşı
const vurdur=async(x,z)=>{a.git({x:x,y:39.02,z:z,yon:-1.5708});b.git({x:x+1.8,y:39.02,z:z});await Promise.all([A.kos(4),B.kos(4)]);if(!a.X.adet(330))a.X.ver(330,1);a.elde(330);a.P.yon=-1.5708;a.P.egim=-0.2;const y=kB().sy;const dx=y.x-a.P.x,dz=y.z-a.P.z;a.P.yon=Math.atan2(-dx,-dz);const c=b.X.MC().can,bx=b.P.x;b.YS.korumaSil();a.kir(null);await Promise.all([A.kos(3.5),B.kos(3.5)]);return [c-b.X.MC().can,b.P.x-bx]};
let v=await vurdur(5,5);ol(v[0]===0,'meydanda vurulmuyor '+v+' '+A.haber());v=await vurdur(23,0);ol(v[1]>1,'oyun alanında yastık itiyor '+v);
// eğilme, kask
a.X.ver(335,1);a.X.MC().z[335]=1;a.tusVer('in_',true);await bekle(()=>{const d=B.g.PCKural.durumOku(kA().durum);return d.egil&&d.kask},'eğilme ve kask B\'de görünüyor');a.tusVer('in_',false);
// yaratık: başka dünyada birlikte
await yon('ogt_pc_kural',{p_sube:SU,p_kural:8});await bekle(()=>a.kural===8,'kural ulaştı');for(const O of [a,b]){O.dunyaAc(0,{x:80,y:60,z:80})}await bekle(()=>a.hazir&&b.hazir&&a.M.eksik===0&&b.M.eksik===0&&a.P.yerde&&b.P.yerde,'Vadi',25);
await yon('ogt_pc_kural',{p_sube:SU,p_kural:0});await bekle(()=>a.kural===0,'kural');a.gok=900;b.gok=900;b.git({x:a.P.x+3,y:a.P.y+0.2,z:a.P.z});let e=null;await bekle(()=>{if(!a.YS.yaratiklar().includes(e))e=a.YS.yarat(1,a.P.x-3,a.P.y+1,a.P.z);a.YS.uyan();a.X.MC().can=20;const p=kA();return p&&p.yar&&p.yar.length>0&&p.yar[0].tur===1},'A\'nın zombisi B\'de görünüyor');
const p=kA(),q=p.yar[0];const c0=e.can;b.elde(0);b.YS.vur({p:p,q:q});await bekle(()=>e.can<c0||!a.YS.yaratiklar().includes(e),'B vurunca A\'daki zombinin canı gidiyor '+c0);
a.X.saklaHemen();const ek=a.X.adet(16);a.cik();for(let i=0;i<20&&A.document.body.classList.contains('pc-acik');i++)await A.kos(0.3);ol(!A.document.body.classList.contains('pc-acik'),'çıktı');const C=kur({gercek:1,rpc:db(),depo:{da_ogr_token:'jeton1',da_pc_ayar:ay()}});await C.kos(1.5);C.tikla(C.document['#pc'],{is:'sinif',d:'5'});for(let i=0;i<60&&!(C.O&&C.O.hazir);i++)await C.kos(0.3);ol(C.O.X.adet(330)===1&&C.O.X.MC().z[335]===1,'başka bilgisayarda çanta geri geldi '+JSON.stringify(C.O.X.MC().e));ol(C.O.CR.benimki()===ar.no,'arsa duruyor');
C.O.cik();b.cik();await Promise.all([C.kos(1),B.kos(1)]);console.log(n+' denetim, '+k+' kusur, '+(say.ogr_pc_es||0)+' eşitleme');process.exit(k||n<22?1:0)})().catch(e=>{console.log('HATA',e.stack.split('\n').slice(0,5).join('\n'));process.exit(1)}).then(()=>process.exit());
