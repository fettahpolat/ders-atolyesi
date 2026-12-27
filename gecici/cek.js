const K='00000000-0000-4000-8000-0000000000';
module.exports=async({ac,git,foto,tas})=>{for(const [e,v] of [['masa',{width:1280,height:900}],['tel',{width:390,height:844}]]){const p=await ac(0,K+'03',v);
 await git(p,'takimlar.html',3500);await foto(p,'liste-'+e);
 await p.click('a[data-git="'+K+'e1"]');await p.waitForTimeout(500);await foto(p,'takim-'+e);
 await git(p,'takimlar.html?y='+K+'d1&t='+K+'e2',3500);const c=p.locator('.yr-aday input:not([disabled])');await c.nth(0).check();await c.nth(1).check();await p.waitForTimeout(400);await foto(p,'sec-'+e);
 await p.evaluate(()=>scrollTo(0,document.querySelector('#ekle').offsetTop-80));await p.waitForTimeout(700);await p.screenshot({path:'/tmp/gor/ekran-'+e+'.png'});
 await p.click('.yr-alt [data-a=ekle]',{trial:true});await p.evaluate(()=>{document.querySelectorAll('.yr-aday input:checked').forEach(x=>x.click())});
 await git(p,'takimlar.html?kur=1&y='+K+'d1',3500);await foto(p,'kur-'+e);await git(p,'yarismalar.html?y='+K+'d1',3500);await foto(p,'yarisma-'+e);console.log(e,await tas(p));await p.context().close();}};
