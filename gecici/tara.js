module.exports=async({ac,git})=>{const fs=require('fs');fs.mkdirSync('/tmp/gor',{recursive:true});
 const yap=async(ad,vp,ogr)=>{const p=await ac(ogr?1:0,null,vp),f=(n,full)=>p.screenshot({path:`/tmp/gor/${ad}-${n}.jpg`,type:'jpeg',quality:72,fullPage:!!full});
  await git(p,'gorev-sahasi.html',2000);await f('1bas');await f('1tam',1);
  await p.selectOption('[data-a=hiz]','2');await p.click('[data-is=calistir]');await p.waitForTimeout(900);await f('2giderken');await p.waitForFunction(()=>!daSahaDurum().calisiyor);
  for(const k of['karinca','tohum']){await p.click(`[data-grv=${k}]`);await p.click(`[data-orn=${k}]`);await p.click('[data-is=calistir]');await p.waitForTimeout(1200);await p.evaluate(()=>scrollTo(0,0));await f('3'+k);await p.waitForFunction(()=>!daSahaDurum().calisiyor)}
  await p.click('[data-is=onkez]');await p.waitForTimeout(400);await f('4onkez',1);
  const kat=p.locator('.blocklyToolboxCategory, .blocklyTreeRow').first();await kat.scrollIntoViewIfNeeded().catch(()=>{});await kat.click().catch(e=>console.log('KAT',e.message.slice(0,80)));await p.waitForTimeout(500);await f('5arac');
  await p.click('[data-mod=mac]');await p.click('[data-is=macbasla]');await p.click('[data-prog="0"]');await p.click('[data-is=calistir]');await p.waitForTimeout(3000);await p.click('[data-is=macbitir]');await f('6mac',1);
  await p.click('[data-mod=duzen]');await p.waitForTimeout(300);await f('7duzen');
  if(ogr){await git(p,'index.html',2500);await f('8ana')}
  await p.context().close()};
 await Promise.all([yap('masa',{width:1366,height:768}),yap('tel',{width:390,height:844}),yap('ogr',{width:1280,height:720},1)]);console.log('BITTI')};
