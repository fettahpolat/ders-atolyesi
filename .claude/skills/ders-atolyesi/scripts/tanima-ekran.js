// Girişte bilişim soruları (6.86): pencere, 3'er 3'er sorma, atlama, Profilim kartı, öğretmenin uygunluk sayfası. Bitince modülü kapatır, cevapları siler.
const K='00000000-0000-4000-8000-0000000000',U=n=>K+n,TEL={width:390,height:844};
module.exports=async({ac,git,t,m,tas,foto,sql})=>{
  let kusur=0;const T=(ad,ok,ek)=>{if(!ok)kusur++;console.log(ok?'  geçti':'  KUSUR',ad,ok?'':'→ '+String(ek||'').slice(0,500))};
  const temiz=()=>sql("delete from ogrenci_tanima where true; update sistem_modulleri set aktif=false where kod='ogrenci_tanima'; update ogrenciler set okul_sinifi=null, dogum_tarihi=null where id::text like '%b1' or id::text like '%b2'");
  const cevap=async()=>JSON.parse((await sql("select coalesce(json_object_agg(soru,cevap),'{}') from ogrenci_tanima where ogrenci_id::text like '%b1'"))[1]);
  await temiz();
  try{
    // kapalıyken hiçbir şey çıkmaz
    let p=await ac(1);await git(p,'portfolyo.html?sekme=profil',3500);T('kapalıyken pencere yok',await p.locator('#tnm').count()===0);T('kapalıyken kart yok',!(await p.locator('#tnm-kart').isVisible()));await p.context().close();
    let g=await ac(0,U('03'));await git(g,'uygunluk.html',3500);T('kapalıyken öğretmene söylenir',/Sorular şu an öğrencilere kapalı/.test(await m(g,'#ugn',900)),await m(g,'#ugn',900));T('sorular kapalıyken de okunur',await g.locator('.ugn-soru li').count()===12);await g.context().close();

    await sql("update sistem_modulleri set aktif=true where kod='ogrenci_tanima'; update ogrenciler set dogum_tarihi='2016-03-10' where id::text like '%b2'");
    p=await ac(1);const er=[];p.on('pageerror',e=>er.push(e.message));
    await git(p,'portfolyo.html',2500);await p.waitForSelector('#tnm',{timeout:8000});
    T('ilk soru okul sınıfı',/Seni tanıyalım.*1 \/ 3.*kaçıncı sınıftasın/.test(await m(p,'.tnm-ic',400)),await m(p,'.tnm-ic',400));
    T('seçmeden kaydedilmez',await p.locator('.tnm .btn.primary').isDisabled());await foto(p,'tnm-1');
    await p.locator('.tnm label:has-text("5. sınıf")').click();await p.locator('.tnm .btn.primary').click();await p.waitForSelector('text=Hangileriyle kod yazdın?');
    await p.locator('.tnm label:has-text("Scratch")').click();await p.locator('.tnm label:has-text("mBlock")').click();await p.locator('.tnm label:has-text("Daha hiç kod yazmadım")').click();
    T('“hiç” ötekileri kaldırır',await p.locator('.tnm :checked').count()===1);
    await p.locator('.tnm label:has-text("Scratch")').click();T('araç seçilince “hiç” kalkar',await p.locator('.tnm :checked').count()===1&&await p.locator('.tnm [value=scratch]').isChecked());
    await foto(p,'tnm-2');await p.locator('.tnm .btn.primary').click();await p.waitForSelector('text=Hangi yapay zekâ araçlarını kullandın?');
    await p.locator('.tnm label:has-text("Gemini")').click();await p.locator('.tnm label:has-text("Teachable")').click();await foto(p,'tnm-3');await p.locator('.tnm .btn.primary').click();await p.waitForSelector('text=Teşekkürler!');
    T('kalan soru söylenir',/9 soru daha var/.test(await m(p,'.tnm-ic')),await m(p,'.tnm-ic'));await foto(p,'tnm-son');
    let c=await cevap();T('üç cevap kaydedildi',c.sinif?.[0]==='5'&&c.kod_arac?.join()==='scratch'&&c.yz_arac?.length===2,JSON.stringify(c));
    await p.locator('.tnm [data-t=sonra]').click();T('kapanır',await p.locator('#tnm').count()===0);
    await git(p,'portfolyo.html',2800);T('aynı girişte yeniden sorulmaz',await p.locator('#tnm').count()===0);
    // yeni giriş: damga değişir
    await p.evaluate(()=>localStorage.removeItem('da_tanima'));await git(p,'yarismalarim.html',1500);await p.waitForSelector('#tnm',{timeout:8000});
    T('sonraki girişte sıradaki soru, başka sayfada da',/Hangi yarışmalar ilgini çekiyor/.test(await m(p,'.tnm-ic')),await m(p,'.tnm-ic'));
    for(const x of ['Robot yarıştırma','Oyun tasarlama','Yapay zekâ projesi'])await p.locator(`.tnm label:has-text("${x}")`).click();
    T('en çok 3 seçilir',await p.locator('.tnm [value=siber]').isDisabled());
    await p.locator('.tnm .btn.primary').click();await p.waitForSelector('text=hangisi sana daha yakın');await p.locator('.tnm label:has-text("Kendi oyunumu")').click();await p.locator('.tnm .btn.primary').click();
    await p.waitForSelector('text=Yapay zekâyla neler yaptın?');await p.keyboard.press('Escape');T('Esc kapatır',await p.locator('#tnm').count()===0);
    await git(p,'index.html',2500);T('“şimdi değil” deyince bu girişte sorulmaz',await p.locator('#tnm').count()===0);
    // Profilim
    await git(p,'portfolyo.html?sekme=profil',3500);T('Profilim kartı',/Bilişim kartım.*5\. sınıf.*Scratch/.test(await m(p,'#tnm-kart',900)),await m(p,'#tnm-kart',900));await foto(p,'tnm-profil');
    await p.locator('[data-tnd=kod_arac]').click();T('eski cevap işaretli gelir',await p.locator('.tnm [value=scratch]').isChecked());await p.locator('.tnm label:has-text("Daha hiç kod yazmadım")').click();await p.locator('.tnm .btn.primary').click();await t(p,900);
    T('değişen cevap kartta',/hiç kod yazmadım/.test(await m(p,'#tnm-kart',900))&&!/hangisi sana daha yakın/.test(await m(p,'#tnm-kart',900)),await m(p,'#tnm-kart',900));
    await p.locator('#tnm-kart .btn.primary').click();T('kalan sorular Profilim’den',/1 \/ 3/.test(await m(p,'.tnm-ic')),await m(p,'.tnm-ic'));await p.locator('.tnm [data-t=sonra]').click();
    T('sayfa hatası yok',!er.length,er.join(' | '));await p.context().close();
    // robot kullanmadım deyince robot düzeyi atlanır, hepsi bitince söylenir
    await sql(`delete from ogrenci_tanima where true; insert into ogrenci_tanima(ogrenci_id,soru,cevap) select '${U('b1')}',k,array[v] from (values('sinif','5'),('kod_arac','scratch'),('yz_arac','hic'),('ilgi','robot'),('kod_duzey','kendi'),('guvenlik','sifre')) x(k,v)`);
    p=await ac(1,null,TEL);await git(p,'portfolyo.html',2500);await p.waitForSelector('#tnm',{timeout:8000});T('yapay zekâ kullanmayana ne yaptığı sorulmaz',/Hangi robotlarla/.test(await m(p,'.tnm-ic')),await m(p,'.tnm-ic'));await foto(p,'tnm-tel');T('telefonda taşmaz: pencere',await tas(p)<=0);
    const dz=await p.$$eval('.tnm label, .tnm .btn',l=>Math.min(...l.map(x=>x.getBoundingClientRect().height)));T('dokunma alanı en az 44',dz>=44,dz);
    await p.locator('.tnm label:has-text("Daha robotla çalışmadım")').click();await p.locator('.tnm .btn.primary').click();await p.waitForSelector('text=3 boyutlu tasarımda ne yaptın?');
    await p.locator('.tnm label:has-text("Kendi tasarımımı")').click();await p.locator('.tnm .btn.primary').click();await p.waitForSelector('text=Teşekkürler!');await p.locator('.tnm [data-t=devam]').click();
    await p.locator('.tnm label:has-text("Tek başıma")').click();await p.locator('.tnm .btn.primary').click();await p.waitForSelector('text=yarışmaya katıldın mı');await p.locator('.tnm label:has-text("Evet, bir kez")').click();await p.locator('.tnm .btn.primary').click();await p.waitForSelector('text=Bütün soruları cevapladın');
    await p.locator('.tnm [data-t=sonra]').click();await git(p,'portfolyo.html?sekme=profil',3000);T('telefonda taşmaz: kart',await tas(p)<=0);await foto(p,'tnm-tel-profil');await p.context().close();

    // öğretmen
    await sql(`insert into ogrenci_tanima(ogrenci_id,soru,cevap) values('${U('b2')}','ilgi',array['yz','robot']),('${U('b2')}','robot_arac',array['mbot']),('${U('b2')}','robot_duzey',array['sensor']),('${U('b2')}','yz_arac',array['gemini']),('${U('b2')}','yz_is',array['model']),('${U('b2')}','yarisma',array['ister'])`);
    g=await ac(0,U('03'));const eg=[];g.on('pageerror',e=>eg.push(e.message));await git(g,'uygunluk.html',3500);
    let y=await m(g,'#ugn',6000);T('özet',/3 öğrenciden 2 tanesi/.test(y),y.slice(0,500));T('menüde bağlantı',await g.locator('.yan-nav a[href$="uygunluk.html"]').count()===1);
    const op=await g.$$eval('#ugn-k option',l=>l.map(x=>x.value));T('bilişim yarışmaları listelenir',op.length>10&&!op.includes('kanguru-fen')&&!op.includes('meb-gastronomi'),op.length);
    const rob=await g.evaluate(()=>YR_KATALOG.filter(x=>x.alan==='Robotik'&&[...document.querySelectorAll('#ugn-k option')].some(o=>o.value===x.kod)).map(x=>x.kod));
    await g.selectOption('#ugn-k',rob[0]);await t(g,400);y=await m(g,'#ugn-gov',9000);
    T('robotta güçlü aday öne çıkar',/Güçlü aday 1 öğrenci.*İpek Örnek.*Sensör kullanıp/.test(y),y.slice(-1500));T('cevapsız öğrenci ayrı',/Bu alanda henüz cevabı olmayan 1 öğrenci/.test(y),y.slice(-900));await foto(g,'ugn-yarisma');
    await g.locator('[data-kip=ogrenci]').click();await t(g,400);T('öğrenciye göre üç kişi',await g.locator('.ugn-o').count()===3);await g.locator('.ugn-o summary').nth(1).click();await foto(g,'ugn-ogrenci');
    await g.selectOption('[data-o=durum]','yok');await t(g,300);T('cevaplamayan süzülür',await g.locator('.ugn-o').count()===1);await g.selectOption('[data-o=durum]','');
    await g.locator('[data-o=q]').fill('ipek');await t(g,300);T('arama',await g.locator('.ugn-o').count()===1);await g.locator('.ugn-o summary').click();
    const yk=await g.locator('.ugn-on [data-yar]').first();if(await yk.count()){const k=await yk.getAttribute('data-yar');await yk.click();T('öneriden yarışmaya geçer',await g.locator('#ugn-k').inputValue()===k)}else T('öneri çıktı',false,await m(g,'#ugn-ol',900));
    T('öğretmende sayfa hatası yok',!eg.length,eg.join(' | '));await g.context().close();
    const h=await ac(0,U('03'),TEL);await git(h,'uygunluk.html?k='+rob[0],3500);T('telefonda taşmaz: uygunluk',await tas(h)<=0,await tas(h));await foto(h,'ugn-tel');
    // öğrenci görünümü salt okunur
    await h.evaluate(i=>sessionStorage.setItem('da_gorunum',JSON.stringify({id:i,ad:'Çınar Deneme'})),U('b1'));await git(h,'portfolyo.html?sekme=profil',3500);T('öğrenci görünümünde okunur, değişmez',/Bilişim kartım/.test(await m(h,'#tnm-kart',900))&&await h.locator('#tnm-kart button').count()===0&&await h.locator('#tnm').count()===0,await m(h,'#tnm-kart',900));await h.context().close();
    const b=await ac(0,U('09'));await git(b,'uygunluk.html?g=ogrenci',3000);T('başka zümrenin başkanı cevapları görmez',!/Sensör kullanıp|\d+ \/ \d+ cevap/.test(await m(b,'main',5000)),await m(b,'main',2000));await b.context().close();
    // SQL canlıda yokken
    await sql("delete from sistem_modulleri where kod='ogrenci_tanima'; alter function ogt_tanima_listesi() rename to ogt_tanima_listesi_x; alter function ogr_tanima(text) rename to ogr_tanima_x");
    p=await ac(1);await git(p,'portfolyo.html?sekme=profil',3000);T('SQL yokken öğrenci sayfası eskisi gibi',await p.locator('#tnm').count()===0&&/Bilgilerim/.test(await m(p,'main',3000)));
    g=await ac(0,U('03'));await git(g,'uygunluk.html',3000);T('SQL yokken sayfa söyler',/güncellemesinden \(93\)/.test(await m(g,'#ugn',900)),await m(g,'#ugn',900));
  }finally{
    await sql("alter function ogt_tanima_listesi_x() rename to ogt_tanima_listesi");await sql("alter function ogr_tanima_x(text) rename to ogr_tanima");
    await sql("insert into sistem_modulleri(kod,ad,aciklama,panel,aktif,sira,yerlesik) values('ogrenci_tanima','Girişte bilişim soruları','Deneme','ogretmen',false,89,true) on conflict(kod) do nothing");await temiz();
  }
  if(kusur){console.log(kusur+' KUSUR');process.exit(1)}console.log('TANIMA EKRANI: hepsi geçti');
};
