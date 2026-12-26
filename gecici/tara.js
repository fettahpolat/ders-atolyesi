// GEÇİCİ: bütün sayfa türlerini her rolde, telefon ve bilgisayarda açar; ölçer, görüntüyü günlüğe yazar. Main'e girmez.
const K='00000000-0000-4000-8000-0000000000',TEL={width:390,height:844},MASA={width:1280,height:800};
const fs=require('fs'),path=require('path'),sharp=require('sharp');
const D='/tmp/gor';fs.mkdirSync(D,{recursive:true});
const SEC0=new RegExp(process.env.SEC||'.'),SEC2=new RegExp(process.env.SEC2||'.'),SEC={test:x=>SEC0.test(x)&&SEC2.test(x)};
const OGT=K+'03',BAS=K+'08';
const A1=K+'a1';
const icerik=['dijital','robotik','tasarim','dijital-1','robotik-6','atolye-dijital-1','ek-dijital-10','ek-tasarim-14','klavye','lisanslar','oyunlar','satranc','etkinlik','blok-sozlugu','cizimi-tahmin','hikaye-makinesi','dogru-mu','komut-ustasi','makineye-ogret','oneri-makinesi','resim-makinesi','yz-avi','oku','okuldan','sinav','mbot','mbot-1','mbot-rehber','tahta-mbot-1','ogrenci-mbot-1'];
const ROL={
 ziyaretci:[0,null,'',['index','giris','portfolyo',...icerik,'tahta-dijital-1','tahta-robotik-6','ogrenci-tasarim-1','kitap','istek']],
 ogrenci:[1,null,'',['index','portfolyo','portfolyo.html?sekme=odev','portfolyo.html?sekme=mesaj','portfolyo.html?sekme=arkadas','portfolyo.html?sekme=atolye','portfolyo.html?sekme=scratch','portfolyo.html?sekme=projeler','portfolyo.html?sekme=hesaplar','portfolyo.html?sekme=profil','robotik','robotik-6','ogrenci-robotik-6','mbot','mbot-1','ogrenci-mbot-1','mbot-rehber','oyunlar','satranc','klavye','istek','kitap','sinav']],
 ogretmen:[0,OGT,'ogretmen',['index','panel*','dersplan','program','mufredat','okuldan','sinif',...['ogr','kart','bitti','yok','kaz','defter','portfolyo','takvim','ayar','sunum','anlama','ksinav','tinkercad','yeni'].map(s=>'sinif.html?sube='+A1+'&sekme='+s),'ogrenciler','yarismalar','yarisma-takvimi','defter','odevler','odevler.html#sinav','rapor','scratch','kitap','oyunlar','klavye','satranc','mesajlar','mesajlar.html?sube='+A1+'&ogr='+K+'b1','ekip','istek','egitimler','profil','robotik','robotik-6','mbot','mbot-1','mbot-rehber','tahta-mbot-1','ogretmen','sunum','tahta-robotik-6','ders','etkinlik','takip']],
 zumre:[0,BAS,'zumre',['index','panel*','mufredat','robotik-yeni','robotik-yeni-1','okuldan','ogretmenler','program','subeler','ogrenciler','yarismalar','yarisma-takvimi','takip','rapor','mesajlar.html?denetim=1','ekip','istek','toplanti','egitimler','profil']],
 kurum:[0,BAS,'kurum',['panel*']],koordinator:[0,BAS,'koordinator',['panel*']],sef:[0,BAS,'sef',['panel*']],gelistirici:[0,BAS,'gelistirici',['panel*','panel.html?rolsec=1']]
};
const olc=()=>{
 const W=innerWidth,mob=W<700,r={};
 const gor=e=>{const s=getComputedStyle(e);if(s.visibility==='hidden'||s.display==='none'||+s.opacity===0)return null;const b=e.getBoundingClientRect();return b.width>0&&b.height>0?b:null};
 const ad=e=>{let s=e.tagName.toLowerCase();if(e.id)s+='#'+e.id;else if(typeof e.className==='string'&&e.className)s+='.'+e.className.trim().split(/\s+/).slice(0,3).join('.');const p=e.parentElement;return (p&&p.className&&typeof p.className==='string'?p.className.trim().split(/\s+/)[0]+'>':'')+s};
 const kir=e=>{for(let p=e.parentElement;p&&p!==document.body;p=p.parentElement){const s=getComputedStyle(p);if(s.overflowX!=='visible')return true}return false};
 const T=[],KY=[],KU=[],KO=[],FU=[],hep=[...document.body.querySelectorAll('*')].filter(e=>!e.closest('svg')||e.tagName==='svg');
 const lum=c=>{const f=c.map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*f[0]+.7152*f[1]+.0722*f[2]};
 const renk=s=>{const m=s.match(/rgba?\(([^)]+)\)/);if(!m)return null;const a=m[1].split(/[ ,\/]+/).map(Number);return{c:a.slice(0,3),a:a.length>3?a[3]:1}};
 for(const e of hep){
  const yan=e.closest('.yan');
  if(yan&&!document.body.classList.contains('yan-acik')&&document.body.classList.contains('yan-kapali'))continue;
  const b=gor(e);if(!b)continue;const s=getComputedStyle(e);
  if((b.right>W+2||b.left<-2)&&!kir(e)&&b.left<W+400&&b.right>-50&&!yan)T.push(ad(e)+' '+Math.round(b.left)+'-'+Math.round(b.right));
  const yaz=[...e.childNodes].some(n=>n.nodeType===3&&n.data.trim());
  if(yaz){
   if(e.scrollWidth>e.clientWidth+2&&s.overflowX!=='visible'&&s.overflowX!=='auto'&&s.overflowX!=='scroll'&&e.clientWidth)KY.push(ad(e)+' "'+e.textContent.trim().slice(0,30)+'"');
   if(e.scrollHeight>e.clientHeight+4&&s.overflowY==='hidden'&&e.clientHeight)KY.push('dikey '+ad(e)+' "'+e.textContent.trim().slice(0,30)+'"');
   const fs=parseFloat(s.fontSize);if(fs<12)FU.push(ad(e)+' '+fs);
   const f=renk(s.color);let bg=null,res=false;for(let p=e;p;p=p.parentElement){const q=getComputedStyle(p);if(q.backgroundImage!=='none'){res=true;break}const z=renk(q.backgroundColor);if(z&&z.a>.98){bg=z.c;break}if(z&&z.a>0){res=true;break}}
   if(f&&f.a>.9&&!res){bg=bg||[255,255,255];const x=lum(f.c),y=lum(bg),o=(Math.max(x,y)+.05)/(Math.min(x,y)+.05);if(o<(fs>=24||fs>=18.6&&+s.fontWeight>=700?3:4.5)&&!e.disabled)KO.push(ad(e)+' '+o.toFixed(1)+' "'+e.textContent.trim().slice(0,24)+'"')}
  }
  if(/^(A|BUTTON|SELECT|INPUT|TEXTAREA|SUMMARY)$/.test(e.tagName)&&e.type!=='hidden'){
   const ic=e.tagName==='A'&&s.display==='inline';const kut=/checkbox|radio/.test(e.type||'');
   if(!ic&&!kut&&b.height<(mob?40:28))KU.push(ad(e)+' '+Math.round(b.width)+'x'+Math.round(b.height));
  }
 }
 const u=(l,n)=>[...new Set(l)].slice(0,n||10);
 r.tasma=u(T,8);r.sayfa=document.documentElement.scrollWidth-W;r.kesik=u(KY);r.kucuk=u(KU,14);r.kontrast=u(KO);r.ufak=u(FU,8);
 const h1=document.querySelector('main h1,.wrap h1,h1');if(h1&&gor(h1)){const b=h1.getBoundingClientRect(),s=getComputedStyle(h1);r.h1=[h1.textContent.trim().slice(0,40),s.fontSize,Math.round(b.left),Math.round(b.top+scrollY)]}else r.h1=null;
 const w=document.querySelector('main,.wrap');if(w){const b=w.getBoundingClientRect();r.ana=[ad(w),Math.round(b.left),Math.round(b.width)]}
 const dg={};document.querySelectorAll('main button,main a.btn,.wrap button').forEach(e=>{if(!gor(e))return;const s=getComputedStyle(e);const k=[s.borderRadius,s.backgroundColor,s.fontSize].join('|');(dg[k]=dg[k]||[]).push(ad(e))});r.dugme=Object.entries(dg).map(([k,v])=>k+' ×'+v.length+' '+v[0]).slice(0,14);
 r.boy=document.documentElement.scrollHeight;
 // ortme: ekrandaki düğmelerin ortasında başka bir şey var mı
 const or=[];document.querySelectorAll('a,button,input,select').forEach(e=>{const b=gor(e);if(!b||b.top<0||b.bottom>innerHeight||b.left<0||b.right>W)return;const q=document.elementFromPoint(b.left+b.width/2,b.top+b.height/2);if(q&&!e.contains(q)&&!q.contains(e)&&!(e.labels&&[...e.labels].some(l=>l.contains(q))))or.push(ad(e)+' < '+ad(q))});r.ortme=u(or,6);
 return r;
};
module.exports=async({ac,git})=>{
 const isler=[];
 for(const [rol,[no,uid,kod,sayfa]] of Object.entries(ROL))for(const [ek,vp] of [['tel',TEL],['masa',MASA],['tab',{width:768,height:1024}]]){
  // her rol/ekranı iki parçaya böl
  const l=sayfa.filter(y=>ek!=='tab'||/^(index|panel\*|robotik-6|portfolyo|mesajlar|giris)$/.test(y)).filter(y=>SEC.test(rol+'-'+ek+'-'+y));for(let i=0;i<4;i++)isler.push([rol,ek,vp,no,uid,kod,l.filter((_,j)=>j%4===i)]);
 }
 const J=[];
 const cek=async(p,ad,uzun)=>{
  try{const r=await p.evaluate(olc);J.push({ad,...r});}catch(e){J.push({ad,hata:e.message.slice(0,150)})}
  try{let b=await p.screenshot({type:'png',fullPage:true,timeout:15000});const m=await sharp(b).metadata();const h=Math.min(m.height,uzun||2400);await sharp(b).extract({left:0,top:0,width:m.width,height:h}).webp({quality:55}).toFile(path.join(D,ad+'.webp'));}catch(e){console.log('FOTO',ad,e.message.slice(0,100))}
 };
 // telefonda en alta inince alt çubuğun altında kalan düğme/yazı var mı; açılan durumların ekran hâli
const alt=async(p,ad)=>{
 const r=await p.evaluate(()=>{const D=document.querySelector('.dok');const f=D&&getComputedStyle(D).display!=='none';scrollTo(0,1e6);if(!f)return{dok:0};const u=D.getBoundingClientRect().top,l=[];
  document.querySelectorAll('main a,main button,main input,main select,main textarea,footer a,body>*:not(.dok):not(script):not(.yan):not(main):not(footer) button').forEach(e=>{const s=getComputedStyle(e),b=e.getBoundingClientRect();if(s.visibility==='hidden'||!b.width||!b.height)return;for(let q=e.parentElement;q;q=q.parentElement){if(/auto|scroll|hidden/.test(getComputedStyle(q).overflowY)&&q!==document.body&&q!==document.documentElement&&q.getBoundingClientRect().bottom<=u+1)return}if(b.bottom>u+1)l.push((e.className||e.tagName)+' '+e.textContent.trim().slice(0,30)+' '+Math.round(b.bottom-u))});
  return{dok:D.querySelectorAll('a').length,alt:l.slice(0,6)}});
 J.push({ad:ad+'#alt',...r});if(r.alt&&r.alt.length)await ekran(p,ad+'-ALT');
};
const ekran=async(p,ad)=>{try{const b=await p.screenshot({type:'png'});await sharp(b).webp({quality:62}).toFile(D+'/'+ad+'.webp')}catch(e){console.log('EKRAN',ad,e.message.split('\n')[0])}};
const durum=async(p,ad,y)=>{const gz=()=>p.evaluate(()=>{const d=document.querySelector('.dok');if(!d)return'yok';const b=d.getBoundingClientRect();if(!b.height)return'gizli';const e=document.elementFromPoint(b.left+30,b.top+20);return e&&e.closest('.dok')?'gorunur':'ustu kapali'});
 const yap=async(n,f)=>{try{await f();await p.waitForTimeout(900);J.push({ad:ad+'#'+n,cubuk:await gz()});await ekran(p,ad+'-'+n)}catch(e){console.log('DURUM',ad,n,e.message.split('\n')[0])}};
 if(/^mesajlar.*ogr=/.test(y)){await p.evaluate(()=>scrollTo(0,0));await yap('SOHBET',()=>p.waitForTimeout(300));await yap('YAZARKEN',()=>p.focus('#msj-metin'))}
 if(/atolye$/.test(y))await yap('TAM',()=>p.click('[data-a="tw-tam"]'));
 if(y==='scratch')await yap('TAM',()=>p.click('#sc-tam'));
 if(y==='oyunlar'){await p.reload();await p.waitForTimeout(2500);await yap('OYUN',async()=>{await p.locator('main a,main button').filter({hasText:/^Oyna$/}).first().click();await p.waitForTimeout(1200);await p.locator('main button').filter({hasText:/Balon patlat|Soru yarışı/}).first().click();await p.waitForTimeout(1200)});await yap('OYUNTAM',async()=>{await p.evaluate(()=>{const b=document.querySelector('[data-kabuk=tam]');if(b)b.click();else throw Error('dugme yok')})})}
 if(/^tahta|^ogrenci-/.test(y))await yap('EKRAN',()=>p.waitForTimeout(100));
};
const calis=async([rol,ek,vp,no,uid,kod,l])=>{
  if(!l.length)return;
  const p=await ac(no,uid,vp);
  if(kod)await p.context().addInitScript(([u,k,adi])=>{if(origin==='null')return;localStorage.setItem('da_rol',JSON.stringify({kisi:u,kod:k,ad:adi}))},[uid,kod,{zumre:'Zümre başkanı',kurum:'Kurum yöneticisi',koordinator:'Koordinatör',sef:'Şef',gelistirici:'Yazılım geliştirici'}[kod]||'Öğretmen']);
  if(rol==='ogrenci')await git(p,'portfolyo.html',2500); // oturum özeti yazılsın
  for(const y0 of l){
   const yild=y0.endsWith('*'),y=y0.replace('*',''),ad=(rol+'-'+ek+'-'+y.replace(/00000000-0000-4000-8000-0000000000/g,'').replace(/\.html/,'').replace(/[?&=#]+/g,'_')).replace(/[^\w-]/g,'');
   try{
    await git(p,y.includes('.html')?y:y+'.html',1500);await p.waitForFunction(()=>![...document.querySelectorAll('.da-yuk')].some(e=>e.offsetParent),null,{timeout:6000}).catch(()=>console.log('BEKLEDI',ad));await p.waitForTimeout(700);await cek(p,ad);
    if(ek==='tel')await alt(p,ad);
    if(yild){
     const n=await p.evaluate(()=>document.querySelectorAll('.psira button').length);
     for(let i=0;i<n;i++){await p.evaluate(i=>{const b=document.querySelectorAll('.psira button')[i];b&&b.click()},i);await p.waitForTimeout(700);
      const m=await p.evaluate(()=>{const a=[...document.querySelectorAll('.palt')].find(x=>!x.hidden);return a?a.querySelectorAll('button').length:0});
      if(m<2){await cek(p,ad+'-k'+i);continue}
      for(let j=0;j<m;j++){await p.evaluate(j=>{const a=[...document.querySelectorAll('.palt')].find(x=>!x.hidden);a.querySelectorAll('button')[j].click()},j);await p.waitForTimeout(600);await cek(p,ad+'-k'+i+'-'+j)}}
    }
    if(['index','panel','oyunlar'].includes(y)&&await p.$('.yan-ac')){await git(p,y+'.html',1500);await p.waitForFunction(()=>![...document.querySelectorAll('.da-yuk')].some(e=>e.offsetParent),null,{timeout:15000}).catch(()=>{});await p.waitForTimeout(500);await p.evaluate(()=>scrollTo(0,0));await p.click('.yan-ac');await p.waitForTimeout(500);await cek(p,ad+'-MENU',900)}
    if(ek==='tel')await durum(p,ad,y);
   }catch(e){console.log('OLMADI',ad,e.message.split('\n')[0])}
  }
  await p.context().close();
 };
 let i=0;await Promise.all(Array.from({length:4},async()=>{while(i<isler.length){const x=isler[i++];await calis(x)}}));
 fs.writeFileSync(D+'/olcum.json',JSON.stringify(J));console.log('BITTI',J.length);
};
