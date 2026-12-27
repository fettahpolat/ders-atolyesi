const K='00000000-0000-4000-8000-0000000000',TEL={width:390,height:844},AD=process.env.AD;
module.exports=async({ac,git})=>{const fs=require('fs');
 const cek=async(ad,p,y,acik)=>{await git(p,y,3000);const s=p.locator('#da-kurum-sor .btn[data-ks-kapat]');if(await s.count())await s.click();
  if(acik){await p.click('.yan-ac');await p.waitForTimeout(600)}
  console.log(AD,ad,JSON.stringify(await p.evaluate(()=>[...document.querySelectorAll('.yan-ac,.top .brand img,.top .bname,.yan-marka img,.yan-marka b,.tgezin,.crumbs')].map(e=>{const r=e.getBoundingClientRect();return [e.className.baseVal||e.className||e.localName,Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height)].join(' ')}))));
  await p.screenshot({path:'/tmp/gor2/'+AD+'-'+ad+'.png'})};
 fs.mkdirSync('/tmp/gor2',{recursive:true});
 const vp={width:1280,height:720};
 await cek('ogretmen-kapali',await ac(0,K+'03',vp),'sinif.html',0);
 await cek('ogretmen-acik',await ac(0,K+'03',vp),'sinif.html',1);
 await cek('ogrenci-kapali',await ac(1,null,vp),'index.html',0);
 await cek('ziyaretci-kapali',await ac(0,null,vp),'index.html',0);
 await cek('ogretmen-tablet',await ac(0,K+'03',{width:800,height:600}),'sinif.html',0);
 await cek('ogretmen-tel',await ac(0,K+'03',TEL),'sinif.html',0);
};
