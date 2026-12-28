// Rol (6.1): girişte sorulmaz, öğretmenle başlar; geliştirici rolü de olan başkanın menüsünde üç rol. tarayici.js ile; önce kur.sh.
const U=n=>'00000000-0000-4000-8000-0000000000'+n;
module.exports=async({ac,git,t,m,foto})=>{
  let kotu=0;const T=(a,k,e)=>{console.log((k?'  ✓ ':'  ✗ ')+a+(k?'':' → '+JSON.stringify(e)));if(!k)kotu++};
  const ac2=async(n,kod,ekran)=>{const p=await ac(0,U(n),ekran);await p.addInitScript(([u,k])=>{if(origin==='null')return;if(k)localStorage.setItem('da_rol',JSON.stringify({kisi:u,kod:k,ad:k}));else if(!sessionStorage.getItem('rol_ilk')){localStorage.removeItem('da_rol');sessionStorage.setItem('rol_ilk','1')}},[U(n),kod]);return p};
  const menu=p=>p.$$eval('.yan-rol-menu [role=menuitem] span',l=>l.map(e=>e.firstChild.textContent).join());
  let p=await ac2('08','');await git(p,'panel.html?rolsec=1',3500);
  T('rol sorulmaz, panel açılır',!/Hangi rolle/.test(await m(p,'main',5000))&&/Merhaba/.test(await m(p,'main',5000)),await m(p,'main',500));
  T('öğretmen rolüyle başlar',await p.evaluate(()=>DA.profil._rol)==='ogretmen');T('menüde üç rol',await menu(p)==='Öğretmen,Zümre başkanı,Yazılım geliştirici',await menu(p));
  p=await ac2('08','');await git(p,'panel.html?rolsec=1&geri=isler.html',4000);T('girişten gelen sayfasına döner',/isler\.html/.test(p.url()),p.url());
  for(const k of ['zumre','koordinator']){p=await ac2('08',k);await git(p,'panel.html',3000);T(k+' rolünde de üç rol',await menu(p)==='Öğretmen,Zümre başkanı,Yazılım geliştirici',await menu(p));}
  p=await ac2('08','gelistirici',{width:390,height:844});await git(p,'panel.html',3000);const g=await menu(p);T('geliştirici rolünde hepsi',['Öğretmen','Zümre başkanı','Kurum yöneticisi','Koordinatör','Şef','Yazılım geliştirici','Öğrenci'].every(x=>g.split(',').includes(x)),g);
  p=await ac2('03','');await git(p,'panel.html?rolsec=1',3000);T('tek rollü öğretmende Rolüm yok',await p.locator('.yan-roller').count()===0&&/Merhaba/.test(await m(p,'main',5000)));
  console.log(kotu?kotu+' hata':'HEPSİ TAMAM');if(kotu)process.exitCode=1;
};
