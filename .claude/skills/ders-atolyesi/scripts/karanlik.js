// Karanlık mod (6.81): her sayfada yazı okunuyor mu (karşıtlık), açık renkli kutu kalmış mı, düğme çalışıyor mu. tarayici.js ile; önce kur.sh.
const K='00000000-0000-4000-8000-0000000000',S=K+'a1',ORTAK=['index.html','lisanslar.html'];
const OGT=['panel.html','profil.html','sinif.html?sube='+S,'sinif.html?sekme=ayar&sube='+S,'sinif.html?sekme=takvim&sube='+S,'sinif.html?sekme=yeni','sinif.html?sekme=al','sinif.html?sekme=devir','sinif.html?sekme=sil','sinif.html?sekme=ogrenci&sube='+S,'dersplan.html','dersplan.html?sube='+S,'program.html','mufredat.html','mesajlar.html','ekip.html','odevler.html','sinav.html','rapor.html','talepler.html','isler.html','ogrenciler.html','istek.html','yarismalar.html','yarisma-takvimi.html','takimlar.html','uygunluk.html','egitimler.html','okuldan.html','defter.html','robotik.html','robotik-1.html','dijital-3.html','tasarim-2.html','mbot.html'];
const BAS=['panel.html','panel.html?bolum=onaylar.sube-istekleri#zumre','panel.html?bolum=idari-isler#zumre','subeler.html','ogretmenler.html','takip.html','toplanti.html','zumre-takibi.html','isler.html','mufredat.html'];
const OGR=['portfolyo.html','portfolyo.html?sekme=mesaj','portfolyo.html?sekme=odev','portfolyo.html?sekme=profil','portfolyo.html?sekme=galeri','yarismalarim.html'];
// Görünen her yazının arkasındaki gerçek zeminle karşıtlığı; resim ya da geçişli zemin üstündekiler ölçülmez
const olc=()=>{
  const ay=c=>{const m=c.match(/[\d.]+/g);if(!m)return[0,0,0,0];if(/^color\(srgb/.test(c))return[m[0]*255,m[1]*255,m[2]*255,m[3]===undefined?1:+m[3]];return[+m[0],+m[1],+m[2],m[3]===undefined?1:+m[3]]};
  const lum=c=>{const f=c.slice(0,3).map(x=>{x/=255;return x<=.03928?x/12.92:Math.pow((x+.055)/1.055,2.4)});return .2126*f[0]+.7152*f[1]+.0722*f[2]};
  const kar=(a,b)=>a.slice(0,3).map((x,i)=>x*a[3]+b[i]*(1-a[3]));
  const zemin=e=>{const y=[];for(let x=e;x;x=x.parentElement){const s=getComputedStyle(x);if(s.backgroundImage!=='none')return null;const c=ay(s.backgroundColor);if(c[3])y.push(c);if(c[3]>=.999)break}let r=document.documentElement.classList.contains('koyu')?[13,21,32]:[255,255,255];for(const c of y.reverse())r=kar(c,r);return r};
  const ad=e=>{const f=x=>x.tagName.toLowerCase()+(x.id?'#'+x.id:'')+(typeof x.className==='string'&&x.className.trim()?'.'+x.className.trim().split(/\s+/).join('.'):'');return (e.parentElement?f(e.parentElement)+'>':'')+f(e)};
  const O={};let i=0;
  document.querySelectorAll('body *').forEach(e=>{
    if(e.closest('svg,canvas,iframe,script,style,noscript,.da-yuk'))return;i++;const b=e.getBoundingClientRect();if(b.width<2||b.height<2)return;const s=getComputedStyle(e);if(s.visibility!=='visible'||+s.opacity<.3)return;
    const bg=ay(s.backgroundColor);if(bg[3]>.6&&lum(bg)>.6&&b.width*b.height>1500)O['Z'+i]={t:'zemin',ad:ad(e),d:s.backgroundColor};
    if(!e.closest('button,a,input,select'))O['B'+i]={t:'bos',ad:ad(e),d:s.backgroundColor+' '+s.borderTopWidth,bos:bg[3]===0&&s.backgroundImage==='none'};
    const yazi=[...e.childNodes].some(n=>n.nodeType===3&&n.data.trim())||(/^(INPUT|TEXTAREA|SELECT)$/.test(e.tagName)&&!/checkbox|radio|color|range|file/.test(e.type));if(!yazi||e.disabled)return;
    const z=zemin(e);if(!z)return;const y=lum(kar(ay(s.color),z)),q=lum(z),o=(Math.max(y,q)+.05)/(Math.min(y,q)+.05);O['Y'+i]={t:'yazi',o:+o.toFixed(2),ad:ad(e),d:s.color+' / rgb('+z.map(Math.round)+') "'+(e.innerText||e.value||'').trim().slice(0,25)+'"'};
  });return O;
};
module.exports=async({ac,git,t,tas,foto,sql})=>{
  const gor={};let kotu=0,yazi=0;const T=(a,k,e)=>{if(!k){kotu++;console.log('KALDI '+a+(e?' → '+e:''))}};
  const EK=process.env.EKRAN==='tel'?'tel':'masa',vp=EK==='tel'?{width:390,height:844}:undefined;
  const tara=async(p,l,kim)=>{for(const u of l){
    await git(p,u,1800);await p.waitForFunction(()=>![...document.querySelectorAll('.da-yuk')].some(e=>e.offsetParent),null,{timeout:12000}).catch(()=>T(kim+' '+u+' yüklenmedi',false));await t(p,500);const A=await p.evaluate(olc);await p.evaluate(()=>new Promise(r=>{if(!document.documentElement.dataset.koyu)return r();daTemaUygula(true);const b=()=>document.documentElement.classList.contains('koyu')?requestAnimationFrame(()=>requestAnimationFrame(()=>Promise.all(document.getAnimations().filter(x=>x instanceof CSSTransition).map(x=>x.finished.catch(()=>{}))).then(()=>setTimeout(r,200)))):setTimeout(b,30);b()}));
    if(!await p.evaluate(()=>!!document.documentElement.dataset.koyu)){T(kim+' '+u+' karanlık mod yok',false,p.url());continue}
    const B=await p.evaluate(olc);for(const k in B){const b=B[k],a=A[k];if(b.t==='yazi')yazi++;if(b.t==='bos'&&!(a&&a.ad===b.ad&&a.bos&&!b.bos))continue;const bozuk=b.t!=='yazi'||(b.o<4.5&&(!a||b.o<Math.min(a.o,4.5)*.92));if(bozuk){const an=b.t+' '+b.ad;(gor[an]=gor[an]||{n:0,u:kim+' '+u,d:(b.o||'')+' '+b.d}).n++}}
    await foto(p,'kr-'+EK+'-'+kim+'-'+u.replace(/\W+/g,'-').slice(0,40));await p.evaluate(()=>daTemaUygula(false));
  }};
  const ac_=async(n,rol)=>{const p=await ac(rol==='ogrenci'?1:n?0:null,rol==='ogrenci'?null:n,vp);if(rol==='zumre')await p.addInitScript(k=>{if(origin!=='null')localStorage.setItem('da_rol',JSON.stringify({kisi:k,kod:'zumre',ad:'Zümre başkanı'}))},n);p.on('pageerror',e=>T('sayfa hatası',false,e.message));return p};
  const bol=(l,n)=>Array.from({length:n},(_,i)=>l.filter((x,j)=>j%n===i));
  await Promise.all([...bol(OGT,3).map(async l=>tara(await ac_(K+'03'),l,'ogt')),...bol(BAS,2).map(async l=>tara(await ac_(K+'08','zumre'),l,'baskan')),(async()=>tara(await ac_(0,'ogrenci'),OGR,'ogr'))(),(async()=>tara(await ac_(null),ORTAK.concat('giris.html'),'ziyaretci'))()]);
  // Açılır pencereler: sol menü, zil, kurum seçimi
  const w=await ac_(K+'03');
  for(const [ad,ac_yap] of [['menü',()=>w.click('.yan-ac')],['zil',()=>w.click('#da-zil .zil')],['kurum',()=>w.evaluate(()=>daKurumSor())]]){
    await git(w,'index.html',1500);await ac_yap().catch(e=>T(ad+' açılmadı',false,e.message.split('\n')[0]));await t(w,900);const a=await w.evaluate(olc);await w.evaluate(()=>new Promise(r=>{daTemaUygula(true);setTimeout(()=>Promise.all(document.getAnimations().filter(x=>x instanceof CSSTransition).map(x=>x.finished.catch(()=>{}))).then(r),900)}));const b=await w.evaluate(olc);
    for(const k in b){const y=b[k];if(y.t==='yazi')yazi++;if(y.t==='zemin'||(y.t==='yazi'&&y.o<4.5&&(!a[k]||y.o<Math.min(a[k].o,4.5)*.92)))(gor[y.t+' '+y.ad]=gor[y.t+' '+y.ad]||{n:0,u:ad,d:(y.o||'')+' '+y.d}).n++}
    await foto(w,'kr-'+EK+'-pencere-'+ad.replace('ü','u'));await w.evaluate(()=>daTemaUygula(false))}
  // Düğme: geçer, hatırlar, geri döner; sunum ve oyun sayfasında yoktur
  const p=await ac_(K+'03');await git(p,'index.html',1500);await p.click('#da-tema');await t(p,600);T('düğme koyuya geçirir',await p.evaluate(()=>document.documentElement.classList.contains('koyu')));
  await git(p,'panel.html',1500);T('öbür sayfada hatırlar',await p.evaluate(()=>document.documentElement.classList.contains('koyu')&&!!document.querySelector('#koyu-css')));T('taşmaz',await tas(p)<=0);
  await p.emulateMedia({media:'print'});T('baskı aydınlık',await p.evaluate(()=>getComputedStyle(document.querySelector('.pkart')||document.body).backgroundColor)!=='rgb(22, 33, 48)');await p.emulateMedia({media:'screen'});
  await git(p,'tahta-robotik-1.html',1500);T('sunum aydınlık',await p.evaluate(()=>!document.documentElement.classList.contains('koyu')&&!document.querySelector('#da-tema')));
  await git(p,'panel.html',1500);await p.click('#da-tema');await t(p,300);T('düğme aydınlığa döner',await p.evaluate(()=>!document.documentElement.classList.contains('koyu')&&localStorage.getItem('da_tema')==='acik'));
  const l=Object.entries(gor).sort((a,b)=>b[1].n-a[1].n);l.slice(0,+process.env.COK||60).forEach(([a,x])=>console.log(x.n+'× '+a+' ['+x.u+'] '+x.d));kotu+=l.length;
  console.log('Karanlık mod: '+yazi+' yazı ölçüldü, '+(kotu?kotu+' KALDI':'HEPSİ TAMAM'));if(kotu)process.exitCode=1;
};
