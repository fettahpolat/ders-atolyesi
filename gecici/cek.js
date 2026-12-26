const K='00000000-0000-4000-8000-0000000000',TEL={width:390,height:844};
module.exports=async({ac,git,tas,foto,sql})=>{
  for(const [ekran,vp] of [['masa'],['tel',TEL]]){
    const [o,z,c]=[await ac(0,K+'03',vp),await ac(0,K+'08',vp),await ac(1,null,vp)];
    await z.addInitScript(()=>{if(origin==='null')return;const r=JSON.parse(localStorage.getItem('da_rol'));localStorage.setItem('da_rol',JSON.stringify(Object.assign(r,{kod:'zumre',ad:'Zümre başkanı'})))});
    try{await require('../.claude/skills/ders-atolyesi/scripts/sube-istek.js')({ogt:o,baskan:z,ogr:c,baskanAd:'Deneme Başkan',git:(q,y)=>git(q,y,2500),olmali:(ok,ad)=>console.log(ok?'TAMAM':'OLMADI',ekran,ad),foto,tas,ek:'-'+ekran})}catch(e){console.log('OLMADI yarım',ekran,e.message.split('\n')[0])}
    await sql(`delete from sube_arsivi; delete from sube_istekleri; delete from subeler where ad in ('Deneme 3','Deneme 4'); update subeler set ogretmen_id='${K}03' where id='${K}a1'`);
  }};
