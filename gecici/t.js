module.exports=async({ac,git,foto})=>{const v=await ac(0),t=await ac(0,null,{width:390,height:844});
await git(v,'robotik-10.html',1500);await v.screenshot({path:'/tmp/da-deneme/resim/masa.png'});
await git(v,'tahta-dijital-1.html',1500);await v.screenshot({path:'/tmp/da-deneme/resim/tahta.png'});
await git(t,'ogrenci-tasarim-5.html',1500);await t.screenshot({path:'/tmp/da-deneme/resim/tel.png'});
const o=await ac(0,'00000000-0000-4000-8000-000000000003');await git(o,'tahta-robotik-1.html',2500);await o.screenshot({path:'/tmp/da-deneme/resim/ogretmen.png'});};
