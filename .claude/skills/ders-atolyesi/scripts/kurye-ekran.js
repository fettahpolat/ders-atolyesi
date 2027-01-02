// Dosya kuryesi ekranda (6.73): öğretmen konuya dosya ekler, öğrenci açar, silinir; tahta sunumu kuryeden gelir. tarayici.js ile, miniflare@4 gerekir.
const {Miniflare}=require('miniflare'),{dis,G}=require('./kurye-sahte'),fs=require('fs'),path=require('path');
const KOK=path.resolve(__dirname,'../../../..'),U=n=>'00000000-0000-4000-8000-0000000000'+n;
module.exports=async({ac,git,t,m,tas,foto,sql})=>{
  let kotu=0;const T=(a,k,e)=>{console.log((k?'  ✓ ':'  ✗ ')+a+(k?'':' → '+(e||'')));if(!k)kotu++};
  await sql('delete from mufredat_kaynaklari where dosya_yolu is not null');await sql('delete from dosyalar');
  const site='http://localhost:'+(process.env.PORT||8175);
  const mf=new Miniflare({modules:true,script:fs.readFileSync(KOK+'/kurye/kurye.js','utf8'),compatibilityDate:'2026-06-01',kvNamespaces:['DEPO'],bindings:{SUPABASE_URL:'https://x.supabase.co',SUPABASE_ANAHTAR:'k',SITELER:site,GOOGLE_KIMLIK:'g',GOOGLE_GIZLI:'s',KURULUM_SIFRESI:'cok-uzun-sifre-1'},outboundService:dis});
  const depo=await mf.getKVNamespace('DEPO');await depo.put('gizli','deneme');await depo.put('yenileme','x');
  const kurye=(await mf.ready).origin;
  const kur=async(p)=>{await p.context().route(/js\/ayarlar\.js/,r=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync(KOK+'/js/ayarlar.js','utf8').replace(/"kurye": "[^"]*"/,'"kurye": "'+kurye+'"')}));return p};
  const [,kurum]=await sql("select id from kurumlar where ad='Deneme Bilgi Evi'"),[,ders]=await sql("select id from dersler where kod='robotik'");
  for(const [ad,ekran] of [['masa',{width:1280,height:900}],['telefon',{width:390,height:844}]]){
    const p=await kur(await ac(0,U('03'),ekran));
    await git(p,'mufredat.html?kurum='+kurum+'&ders='+ders,3000);
    await p.locator('button:has-text("Kaynaklar")').first().click();await t(p,600);
    await p.selectOption('[data-mf-form="kaynak"] select[name=tur]','dosya');await t(p,300);
    await p.fill('[data-mf-form="kaynak"] [name=baslik]','Çalışma kâğıdı '+ad);
    await p.setInputFiles('[data-mf-form="kaynak"] [name=dosya]',{name:'kağıt.docx',mimeType:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',buffer:Buffer.alloc(9*1048576,7)});
    await foto(p,'kurye-form-'+ad);
    await p.click('[data-mf-form="kaynak"] button[type=submit]');await t(p,3500);
    T(ad+': dosya eklendi',/Çalışma kâğıdı/.test(await m(p,'.mf-kaynak')),await m(p,'.mf-mesaj'));
    T(ad+': 9 MB iki parçada Drive\'da',Object.values(G.f).some(f=>f.name==='kağıt.docx'&&f.b.length===9*1048576));
    T(ad+': bağlantı kuryeden',(await p.locator('.mf-kaynak a:has-text("Çalışma kâğıdı")').first().getAttribute('href').catch(()=>'')||'').startsWith(kurye+'/d/'));
    T(ad+': yana taşma yok',await tas(p)<=0,await tas(p));
    await p.selectOption('[data-mf-form="kaynak"] select[name=tur]','dosya');await p.fill('[data-mf-form="kaynak"] [name=baslik]','x');
    await p.setInputFiles('[data-mf-form="kaynak"] [name=dosya]',{name:'oyun.exe',mimeType:'application/octet-stream',buffer:Buffer.from('x')});
    await p.click('[data-mf-form="kaynak"] button[type=submit]');await t(p,500);
    T(ad+': exe reddedilir',/Program dosyası/.test(await m(p,'.mf-mesaj')));
    const [,kod]=await sql("select o.kod from mufredat_kaynaklari k join oturumlar o on o.id=k.oturum_id where k.tur='dosya' limit 1");
    const o=await kur(await ac(1,null,ekran));await git(o,kod+'.html',3000);await foto(o,'kurye-ogrenci-'+ad);
    const adr=await o.locator('.kk-medya a').first().getAttribute('href').catch(()=>'');
    T(ad+': öğrencide "Dosyayı aç"',(adr||'').startsWith(kurye+'/d/'),kod+' '+await m(o,'#konu-kaynak'));
    T(ad+': dosya iner',adr&&(await o.request.get(adr)).status()===200);
    await p.locator('.mf-kaynak [data-mf=ksil]').first().click();await p.locator('.mf-kaynak').waitFor({state:'detached'}).catch(()=>{});
    T(ad+': silinince kalkar',(await sql('select count(*) from dosyalar where kova=\'mufredat\''))[1]==='0'&&!/Çalışma/.test(await m(p,'.mf-kaynak')));
    await o.context().close();
    if(ad==='masa'){ // tahta sunumu (tabloya doğrudan yazma bu düzenekte olmadığı için satır sql ile)
      const pdf=fs.readFileSync(KOK+'/assets/kitap/sifirdan-zirveye-sunum.pdf').toString('base64'),id='00000000-0000-4000-8000-0000000000e1',yol=U('03')+'/'+id+'.pdf';
      await sql(`delete from sunumlar where id='${id}'`);await sql(`insert into sunumlar(id,ogretmen_id,ders_id,baslik,yol,boyut) values('${id}','${U('03')}','${ders}','Deneme sunumu','${yol}',5)`);
      const e=await p.evaluate(async([b,y])=>{try{const sb=await daSupa(),d=await daDosya();await d.yukle(sb,'sunumlar',y,await(await fetch('data:application/pdf;base64,'+b)).blob(),{tur:'application/pdf',ad:'Deneme.pdf'});return ''}catch(e){return e.message}},[pdf,yol]);
      T('PDF yüklendi',!e,e);
      await git(p,'sunum.html?id='+id,5000);T('PDF tahtada açıldı',await p.locator('.pdfslide canvas').count()>1,await m(p,'.stage'));await foto(p,'kurye-tahta');
    }
    await p.context().close();
  }
  const s=await kur(await ac(0,U('08')));
  await s.addInitScript(u=>localStorage.setItem('da_rol',JSON.stringify({kisi:u,kod:'gelistirici',ad:'Yazılım geliştirici'})),U('08'));
  await git(s,'panel.html?bolum=sistem',3500);await foto(s,'kurye-panel');
  T('panelde Drive durumu',/Drive.ın tamamında/.test(await s.locator('[data-depo]').first().textContent().catch(()=>'')),await m(s,'body'));
  /* Kurye kapalıyken her şey eskisi gibi Supabase deposuna gider */
  const e=await ac(0,U('03')),ist=[];e.on('request',r=>{if(/storage\/v1/.test(r.url()))ist.push(r.method()+' '+new URL(r.url()).pathname)});
  await git(e,'mufredat.html?kurum='+kurum+'&ders='+ders,2500);await e.locator('button:has-text("Kaynaklar")').first().click();await t(e,500);
  T('kapalıyken "Dosya" türü yok',await e.locator('[data-mf-form="kaynak"] option[value=dosya]').count()===0);
  await e.evaluate(async()=>{const sb=await daSupa(),d=await daDosya();await d.yukle(sb,'mufredat','a/b.png',new Blob(['x']),{tur:'image/png'}).catch(()=>{});await d.sil(sb,'mufredat','a/b.png').catch(()=>{})});
  T('kapalıyken Supabase deposu',ist.some(x=>/^POST .*object\/mufredat\/a\/b\.png/.test(x))&&ist.some(x=>/^DELETE/.test(x)),ist.join());
  await mf.dispose();if(kotu){console.log(kotu+' hata');process.exit(1)}console.log('Dosya kuryesi ekranları tamam');
};
