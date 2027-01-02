// Geçici: karanlık mod ve orta boy ekran
const K='00000000-0000-4000-8000-0000000000',S=K+'a1';
module.exports=async({ac,git,foto,sql})=>{
  await sql(`set session_replication_role=replica; insert into yoklamalar(sube_id,tarih,oturum_id,islendi) select '${S}',current_date-7,id,true from oturumlar where kod='robotik-6'; update subeler set guncel_oturum_id=(select id from oturumlar where kod='robotik-7') where id='${S}'`);
  for(const [ad,vp,koyu] of [['koyu-masa',{width:1280,height:900},1],['koyu-tel',{width:390,height:844},1],['orta',{width:820,height:1000},0]]){
    const p=await ac(0,K+'03',vp);if(koyu)await p.addInitScript(()=>{if(origin!=='null')localStorage.setItem('da_tema','koyu')});
    await git(p,'dersplan.html?sube='+S,3500);await foto(p,'x-plan-'+ad);await git(p,'sinif.html?sekme=devir',3500);await foto(p,'x-devir-'+ad);await p.context().close();
  }
};
