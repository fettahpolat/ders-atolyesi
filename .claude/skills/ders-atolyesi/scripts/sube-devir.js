// Şube devri (88, 6.80): kural ve yetki, olduğu gibi geçen kayıtlar, öğretmen → zümre başkanı → yeni öğretmen ekranları. tarayici.js ile; önce kur.sh.
const K='00000000-0000-4000-8000-0000000000',S=K+'a1',Y=K+'e4',U=K+'e5';
module.exports=async({ac,git,t,m,tas,foto,sql})=>{
  let kotu=0;const T=(a,k,e)=>{console.log((k?'  ✓ ':'  ✗ ')+a+(k?'':' → '+String(e||'').slice(0,300)));if(!k)kotu++};
  const q=async s=>{const [e,o]=await sql(s);if(e)throw new Error(e);return String(o).trim()},kim=n=>`set t.uid='${n.length>2?n:K+n}'; set role authenticated; `;
  const red=async(ad,s,re)=>{const [e,o]=await sql(s);T(ad,re.test(e||''),e||o)};
  const iste=(sb,h,n='')=>`select sube_devir_iste(array[${sb.map(x=>`'${x}'`)}]::uuid[],'${h}','${n}')`,karar=(ok)=>`select sube_istek_karar((select id from t_son),${ok})`;
  // Şubeye bağlı her kaydın özeti: devirden önce ve sonra aynı kalmalı
  const TABLO=['ogrenciler','yoklamalar','yoklama_kayit','kazanimlar','ogrenci_projeleri','mesajlar','odevler','sinavlar','konu_islendi','ogrenci_oturumlari','oyun_sonuclari'];
  const ozet=()=>q('select '+TABLO.map(x=>`(select count(*)||coalesce(md5(string_agg(x::text,',' order by x::text)),'') from ${x} x)`).join("||' '||"));
  const temizle=()=>q(`set session_replication_role=replica; delete from sube_istekleri; delete from oyun_sonuclari; delete from oyun_atamalari; delete from oyun_setleri; delete from mufredat_haftalari; delete from mufredatlar;
    delete from program_dersleri; delete from program_gunleri; delete from konu_islendi; delete from odevler; delete from yoklama_kayit; delete from yoklamalar where id='${K}d7'; delete from canli_dersler; delete from subeler where ad in ('Deneme 9'); update subeler set ogretmen_id='${K}03' where id='${S}';
    delete from kurum_uyeleri where kisi_id in ('${Y}','${U}'); delete from ogretmen_ders where ogretmen_id in ('${Y}','${U}'); delete from islem_kaydi where kim in ('${Y}','${U}') or ne like 'sube_%'; delete from profiller where id in ('${Y}','${U}'); delete from auth.users where id in ('${Y}','${U}')`);
  await temizle();const err=[];
  try{
    await q(`insert into auth.users(id,email,raw_user_meta_data) values('${Y}','yeni@deneme','{"ad_soyad":"Yeni Örnek"}'),('${U}','uzak@deneme','{"ad_soyad":"Uzak Örnek"}'); set session_replication_role=replica;
      update profiller set durum='aktif',unvan='ogretmen',yetkiler=(select yetkiler from unvanlar where kod='ogretmen'),zumre_id=(select zumre_id from dersler where kod='robotik') where id='${Y}';
      update profiller set durum='aktif',unvan='ogretmen',yetkiler=(select yetkiler from unvanlar where kod='ogretmen'),zumre_id=(select zumre_id from profiller where id='${K}09') where id='${U}';
      insert into subeler(id,ders_id,ogretmen_id,ad,kurum_id,sinif_kodu) select '${K}a9',ders_id,ogretmen_id,'Deneme 9',kurum_id,'DENE09' from subeler where id='${S}';
      insert into yoklamalar(id,sube_id,tarih,oturum_id) select '${K}d7','${S}','2026-12-01',id from oturumlar where kod='robotik-1'; insert into yoklama_kayit(yoklama_id,ogrenci_id,durum) select '${K}d7',id,'var' from ogrenciler where sube_id='${S}';
      insert into konu_islendi(sube_id,oturum_id) select '${S}',id from oturumlar where kod='robotik-1'; insert into odevler(sube_id,ogretmen_id,baslik) values('${S}','${K}03','Sensör ödevi');
      insert into program_gunleri(id,ogretmen_id,donem_id,kurum_id,gun) select '${K}f1','${K}03',program_donemi(),kurum_id,3 from subeler where id='${S}';
      insert into program_dersleri(gun_id,bas,bit,ad,sube_id) values('${K}f1','10:00','11:00','Deneme 1','${S}'),('${K}f1','13:00','14:00','Deneme 1','${S}');
      insert into program_gunleri(id,ogretmen_id,donem_id,kurum_id,gun) select '${K}f2','${Y}',program_donemi(),(select id from kurumlar where ad='Çocuk Üniversitesi'),3;
      insert into program_dersleri(gun_id,bas,bit,ad) values('${K}f2','13:30','14:30','Başka ders');
      insert into mufredatlar(id,kurum_id,ders_id,ogretmen_id,aciklama) select '${K}e1',kurum_id,ders_id,ogretmen_id,'' from subeler where id='${S}';
      insert into mufredat_haftalari(mufredat_id,sira,baslik) values('${K}e1',1,'Tanışma haftası'),('${K}e1',2,'İkinci hafta');
      insert into oyun_setleri(id,ogretmen_id,baslik,tur,icerik,madde) select '${K}e2','${K}03','Robot soruları',(regexp_match(pg_get_constraintdef(oid),'''([a-z_]+)'''))[1],'{"maddeler":[1]}',1 from pg_constraint where conrelid='oyun_setleri'::regclass and pg_get_constraintdef(oid) like '%tur%' limit 1;
      insert into oyun_atamalari(id,set_id,sube_id,oyunlar) values('${K}e3','${K}e2','${S}',array['x'])`);
    const once=await ozet(),satir=()=>q(`select (to_jsonb(s)-'ogretmen_id')::text from subeler s where id='${S}'`),satir0=await satir();

    // Kapılar
    for(const f of [iste([S],Y),'select sube_devir_sayi()','select sube_devir_gordum()'])await red('girişsiz çağrılamaz: '+f.slice(7,30),'set role anon; '+f,/permission denied/);
    await red('iç işlev dışarıdan çağrılamaz',kim('03')+`select sube_devret('${S}','${K}03','${Y}')`,/permission denied/);
    await red('başkasının şubesi devredilemez',kim(Y)+iste([S],Y),/sende değil/);
    await red('kendine devredemez',kim('03')+iste([S],K+'03'),/öğretmeni seç/);
    await red('başka zümrenin öğretmenine devredemez',kim('03')+iste([S],U),/bu zümrede değil/);
    await red('birinde engel varsa hiçbiri gitmez',kim('03')+iste([S,K+'a7'],Y),/sende değil/);T('yarım istek kalmaz',await q('select count(*) from sube_istekleri')==='0');
    await q(kim('03')+iste([S],Y));T('onaydan önce şube yerinde',await q(`select ogretmen_id from subeler where id='${S}'`)===K+'03');
    await red('aynı şube için ikinci istek olmaz',kim('03')+iste([S],Y),/bekleyen/);
    const id=await q('select id from sube_istekleri');
    for(const [n,ad] of [['03','isteyen'],[Y,'yeni öğretmen'],['09','başka zümrenin başkanı']])await red(ad+' onaylayamaz',kim(n)+`select sube_istek_karar('${id}',true)`,/yetkin yok/);
    T('yeni öğretmen onaydan önce şubeyi görmez',await q(kim(Y)+`select count(*) from subeler where id='${S}'`)==='0');
    await q(`update profiller set durum='pasif' where id='${Y}'`);await red('hesabı kapanan öğretmene onaylanamaz',kim('08')+`select sube_istek_karar('${id}',true)`,/hesabı aktif değil/);await q(`update profiller set durum='aktif' where id='${Y}'`);
    await q(kim('03')+`select sube_istek_vazgec('${id}')`);

    // Öğretmen ekranı
    const sayfa=async(n,u,ekran,rol)=>{const p=await ac(0,n,ekran);if(rol)await p.addInitScript(k=>{if(origin!=='null')localStorage.setItem('da_rol',JSON.stringify({kisi:k,kod:'zumre',ad:'Zümre başkanı'}))},n);p.on('pageerror',e=>err.push(e.message));p.soru='';p.on('dialog',d=>{p.soru=d.message();d.accept().catch(()=>{})});await git(p,u,2800);return p};
    const o=await sayfa(K+'03','dersplan.html#dp-devir'),z=await sayfa(K+'08','panel.html?bolum=onaylar.sube-istekleri#zumre',undefined,1);
    let y=await o.locator('#dp-devir').innerText();T('devir kutusunda şubeler ve kayıt sayısı',/Deneme 1/.test(y)&&/Deneme 9/.test(y)&&/3 öğrenci, 1 ders kaydı/.test(y),y);
    T('listede yeni öğretmen var, başka zümreden kişi yok',await o.locator('#dev-kisi option',{hasText:'Yeni Örnek'}).count()===1&&await o.locator('#dev-kisi option',{hasText:'Uzak Örnek'}).count()===0);
    await o.click('[data-dp=devir]');T('şube seçilmeden gitmez',/işaretle/.test(await o.locator('#dp-devir-durum').innerText()));
    await o.check(`[name=dev-sube][value="${S}"]`);await o.click('[data-dp=devir]');T('öğretmen seçilmeden gitmez',/öğretmeni seç/.test(await o.locator('#dp-devir-durum').innerText()));
    await o.selectOption('#dev-kisi',{label:'Yeni Örnek'});await o.fill('#dev-not','3. haftada <b>kaldık');await foto(o,'sd-ogretmen');await o.click('[data-dp=devir]');await t(o,2000);
    T('göndermeden önce sorar',/zümre başkanı onaylayana kadar/i.test(o.soru)&&/3 öğrenci/.test(o.soru),o.soru);y=await m(o,'#dp',9000);T('bekliyor yazar',/Devir onayı bekliyor/.test(await o.locator('main').innerText()));
    T('isteklerimde yeni öğretmenin adı',/Deneme 1 → Yeni Örnek/.test(await o.locator('#dp-istek').innerText()));T('masaüstünde taşmaz',await tas(o)<=0);

    // Zümre başkanı
    await z.reload();await t(z,2800);let r=z.locator('tr',{hasText:'Şube devri'});y=await r.innerText();T('başkana düşer, not ve sayılar görünür',/Deneme 1 → Yeni Örnek/.test(y)&&/3 öğrenci/.test(y)&&/<b>kaldık/.test(y)&&/kuruma da eklenir/.test(y),y);await foto(z,'sd-baskan');
    await z.evaluate(()=>{window.prompt=()=>'Şube birleşecek'});await r.locator('[data-onay="0"]').click();await t(z,1800);await o.reload();await t(o,2600);T('ret nedeni öğretmene ulaşır, şube kalır',/Şube birleşecek/.test(await o.locator('#dp-istek').innerText())&&await o.locator('.dp-sk',{hasText:'Deneme 1'}).count()===1);
    await q(kim('03')+iste([S],Y,'Tekrar'));await z.reload();await t(z,2800);await z.locator('tr',{hasText:'Şube devri'}).locator('[data-onay="1"]').click();await t(z,2200);T('onaydan önce sorar',/olduğu gibi geçer/.test(z.soru),z.soru);

    // Olduğu gibi geçti mi
    T('şube yeni öğretmende',await q(`select ogretmen_id from subeler where id='${S}'`)===Y);T('şube satırında başka hiçbir şey değişmedi',await satir()===satir0);T('şubenin hiçbir kaydı değişmedi',await ozet()===once);
    T('kuruma ve derse eklendi',await q(`select (select count(*) from kurum_uyeleri where kisi_id='${Y}' and gorev='ogretmen')::text||(select count(*) from ogretmen_ders where ogretmen_id='${Y}' and durum='onaylandi')`)==='11');
    T('boş saat geçti, çakışan geçmedi',await q(`select string_agg(to_char(d.bas,'HH24:MI'),',') from program_dersleri d join program_gunleri g on g.id=d.gun_id where d.sube_id='${S}' and g.ogretmen_id='${Y}'`)==='10:00');
    T('eski öğretmenin programında kalmadı',await q(`select count(*) from program_gunleri where ogretmen_id='${K}03'`)==='0');
    T('müfredat kopyalandı, eskisi duruyor',await q(`select count(*)||','||count(distinct m.ogretmen_id) from mufredatlar m join mufredat_haftalari h on h.mufredat_id=m.id`)==='4,2');
    T('oyun yeni öğretmenin setiyle açık',await q(`select oyun_acik_mi('${K}e3',(select id from ogrenciler where sube_id='${S}' limit 1))`)==='t');
    T('eski öğretmen şubeyi ve öğrencileri görmez',await q(kim('03')+`select (select count(*) from subeler where id='${S}')::text||(select count(*) from ogrenciler where sube_id='${S}')`)==='00');
    const c=await ac(1,null);await git(c,'portfolyo.html',2500);T('öğrenci aynı oturumla devam eder',/Çınar/.test(await c.locator('body').innerText()));

    // Yeni öğretmen, telefonda
    const g=await sayfa(Y,'index.html',{width:390,height:844});T('zilde devir var',await g.evaluate(()=>DA_ZIL_ISTEK.find(x=>x.kod==='devir').n)===1);
    await git(g,'dersplan.html',2800);y=await g.locator('#dp-gelen').innerText();T('gelen şube ve çakışan saat yazar',/Deneme 1/.test(y)&&/3 öğrenci/.test(y)&&/saati eklenmedi/.test(y)&&/Tekrar/.test(y),y);
    T('telefonda taşmaz',await tas(g)<=0);await foto(g,'sd-yeni');T('görünce zilden düşer',await q(kim(Y)+'select sube_devir_sayi()')==='0');
    await git(g,'sinif.html?sube='+S,3000);T('sınıf ekranı yeni öğretmende açılır',/Deneme 1/.test(await g.locator('body').innerText()));
    await o.setViewportSize({width:390,height:844});await git(o,'dersplan.html',2600);T('öğretmen telefonda taşmaz',await tas(o)<=0);await foto(o,'sd-tel');
    T('eski öğretmende kart yok',await o.locator('.dp-sk',{hasText:'Deneme 1'}).count()===0);

    // Karar verecek kişi kendi şubesini devrederse beklemez
    await q(`set session_replication_role=replica; update subeler set ogretmen_id='${K}08' where id='${K}a9'`);T('zümre başkanının kendi devri hemen işlenir',/onaylandi/.test(await q(kim('08')+iste([K+'a9'],K+'03')))&&await q(`select ogretmen_id from subeler where id='${K}a9'`)===K+'03');
    // 88 canlı değilse kutu çıkmaz
    await q('alter function sube_isteklerim() rename to x_isteklerim');try{await o.reload();await t(o,2600);T('SQL yokken sayfa çalışır',await o.locator('#dp-devir').count()===0&&/Deneme 9/.test(await o.locator('main').innerText()))}finally{await q('alter function x_isteklerim() rename to sube_isteklerim')}
    T('sayfa hatası yok',!err.length,err.join(' | '));
  }catch(e){T('yarım kaldı',false,e.stack)}finally{await temizle()}
  console.log(kotu?kotu+' KALDI':'HEPSİ TAMAM');if(kotu)process.exitCode=1;
};
