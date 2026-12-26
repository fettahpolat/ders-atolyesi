module.exports=async x=>{const fs=require('fs');fs.mkdirSync('/tmp/gor',{recursive:true});const M=require('../.claude/skills/ders-atolyesi/scripts/tuval-hafta-ekran.js');
await M({...x,foto:(p,n)=>p.screenshot({path:'/tmp/gor/'+n+'.jpg',type:'jpeg',quality:70,fullPage:true})});console.log('BITTI');process.exitCode=0;};
