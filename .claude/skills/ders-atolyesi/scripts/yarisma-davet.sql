-- Yarışmada çoklu takım, dışarıdan öğrenci, davet: izin ve kural denetimleri (6.66). Önce kur.sh. Her şey geri alınır:  psql -X -h /tmp -p 5499 -U postgres -d deneme -f yarisma-davet.sql
-- 03 öğretmen, 04 başka kurumun öğretmeni, 05 tam yetkisi olmayan zümre başkanı, 06 kurum yöneticisi (yarışma açamaz), 08 tam yetkili
\set ON_ERROR_STOP 1
\o /dev/null
begin;
create temp table sonuc(ad text, ok boolean); grant all on sonuc to public;
create function pg_temp.kim(u text) returns void language plpgsql as $$ begin execute 'reset role'; if u in ('anon') then perform set_config('t.uid','',false); execute 'set role anon'; else perform set_config('t.uid','00000000-0000-4000-8000-0000000000'||u,false); execute 'set role authenticated'; end if; end $$;
create function pg_temp.hata(ad text, q text, re text) returns void language plpgsql as $$ begin execute q; insert into sonuc values(ad,false); exception when others then insert into sonuc values(ad||' ['||left(sqlerrm,70)||']', sqlerrm ~ re); end $$;
create function pg_temp.ol(ad text, k boolean) returns void language sql as $$ insert into sonuc values(ad,coalesce(k,false)) $$;
insert into auth.users(id,email,raw_user_meta_data) select ('00000000-0000-4000-8000-0000000000'||n)::uuid,'k'||n||'@deneme',jsonb_build_object('ad_soyad',ad) from (values('04','Uzak Öğretmen'),('05','Sade Başkan'),('06','Kurum Yöneticisi')) k(n,ad);
set session_replication_role=replica;
insert into kurumlar(id,ad) values('00000000-0000-4000-8000-0000000000c2','Uzak Kurum');
update profiller set durum='aktif',unvan='ogretmen',yetkiler=(select yetkiler from unvanlar where kod='ogretmen'),zumre_id=(select zumre_id from dersler where kod='robotik') where id::text ~ '0[456]$';
update profiller set yetkiler=(select yetkiler from unvanlar where kod='zumre_baskani') where id::text like '%05';
update profiller set yetkiler=(select yetkiler from unvanlar where kod='kurum_yoneticisi') where id::text like '%06';
insert into kurum_uyeleri(kisi_id,kurum_id,gorev) select '00000000-0000-4000-8000-000000000006',id,'yonetici' from kurumlar where ad='Deneme Bilgi Evi';
insert into subeler(id,ders_id,ogretmen_id,ad,kurum_id,sinif_kodu) select '00000000-0000-4000-8000-0000000000a2',id,'00000000-0000-4000-8000-000000000004','Uzak 1','00000000-0000-4000-8000-0000000000c2','UZAK01' from dersler where kod='robotik';
insert into ogrenciler(id,sube_id,etiket,ad_soyad,pin) values('00000000-0000-4000-8000-0000000000b9','00000000-0000-4000-8000-0000000000a2','Ö09','Uzak Öğrenci','1009');
insert into ogrenci_oturumlari(anahtar,ogrenci_id) values('jeton9','00000000-0000-4000-8000-0000000000b9');
insert into yarismalar(id,ad,katalog_kod,en_cok,olusturan) values('00000000-0000-4000-8000-0000000000e1','Deneme Turnuvası','deneme-turnuva',2,'00000000-0000-4000-8000-000000000003'),
 ('00000000-0000-4000-8000-0000000000e2','İkinci Yarışma',null,null,'00000000-0000-4000-8000-000000000003');
set session_replication_role=origin;
create temp table s(k text primary key,v text); grant all on s to public;
create function pg_temp.s(a text) returns uuid language sql as $$ select v::uuid from s where k=a $$;
create function pg_temp.dv(o text) returns jsonb language sql as $$ select x from jsonb_array_elements(ogt_yarisma_ek()->'davet') x where o in (x->>'ogrenci_id', x->>'dis_id') order by x->>'zaman' desc limit 1 $$;
\set Y1 '''00000000-0000-4000-8000-0000000000e1'''
\set Y2 '''00000000-0000-4000-8000-0000000000e2'''
\set B1 '''00000000-0000-4000-8000-0000000000b1'''
\set B2 '''00000000-0000-4000-8000-0000000000b2'''
\set B3 '''00000000-0000-4000-8000-0000000000b3'''
\set B9 '''00000000-0000-4000-8000-0000000000b9'''

-- Kapılar
select pg_temp.kim('anon');
select pg_temp.hata('ziyaretçi '||f,'select '||f,'permission denied') from unnest(array['ogt_yarisma_ek()','ogt_yarisma_takim_kur(null)','ogt_yarisma_dis_yaz(null,''Kaçak Kişi'')','ogt_yarisma_dis_sil(null)','ogt_yarisma_dis_takim(null,null)',
  'ogt_yarisma_davet(null)','ogt_yarisma_davet_degis(null,''kabul'')','ogt_yarisma_davet_sayi()','ogt_yarisma_davet_gordum()','yarisma_ogrenci_bilgisi(null)']) f;
select pg_temp.hata('ziyaretçi tabloyu okuyamaz: '||t,'select * from '||t,'permission denied') from unnest(array['yarisma_dis_ogrenciler','yarisma_dis_uyeleri','yarisma_davetleri']) t;
select pg_temp.kim('08');
select pg_temp.hata('personel tabloyu doğrudan okuyamaz: '||t,'select * from '||t,'permission denied') from unnest(array['yarisma_dis_ogrenciler','yarisma_dis_uyeleri','yarisma_davetleri']) t;
select pg_temp.hata('iç işlev kapalı: '||f,'select '||f,'permission denied') from unnest(array['yarisma_takima_yaz(null,null,null)','yarisma_mesaj_yaz(null,''x'')','yarisma_dis_gorur_mu(null)','yarisma_takimda_mi(null,null,null)','yarisma_ogrenci_bilgisi(null)']) f;
select pg_temp.kim('06');
select pg_temp.hata('kurum yöneticisi takım kuramaz',$$select ogt_yarisma_takim_kur('00000000-0000-4000-8000-0000000000e1',array['x'])$$,'yetkin yok');
select pg_temp.hata('kurum yöneticisi dış öğrenci ekleyemez',$$select ogt_yarisma_dis_yaz(null,'Dış Öğrenci',5)$$,'yetkin yok');
select pg_temp.hata('kurum yöneticisi davet edemez',$$select ogt_yarisma_davet('00000000-0000-4000-8000-0000000000e1',null,array['00000000-0000-4000-8000-0000000000b1']::uuid[])$$,'yetkin yok');

-- Çoklu takım
select pg_temp.kim('03');
insert into s select 't'||i, ogt->'takimlar'->>(i-1) from (select ogt_yarisma_takim_kur(:Y1,array['  Robo   A ','','Robo B','Robo C']) ogt) x, generate_series(1,3) i;
select pg_temp.ol('tek seferde üç takım, boş ad atlanır',(select string_agg(ad,',' order by ad) from yarisma_takimlari where yarisma_id=:Y1)='Robo A,Robo B,Robo C');
select pg_temp.hata('aynı adda ikinci takım olmaz',$$select ogt_yarisma_takim_kur('00000000-0000-4000-8000-0000000000e1',array['Yeni','robo a'])$$,'zaten var');
select pg_temp.ol('hatada hiçbiri kurulmaz',(select count(*) from yarisma_takimlari where yarisma_id=:Y1)=3);
select pg_temp.hata('adsız takım olmaz',$$select ogt_yarisma_takim_kur('00000000-0000-4000-8000-0000000000e1',array[' '])$$,'adını yaz');
select pg_temp.hata('21 takım olmaz',$$select ogt_yarisma_takim_kur('00000000-0000-4000-8000-0000000000e1',(select array_agg('t'||i) from generate_series(1,21) i))$$,'en çok 20');
select pg_temp.hata('olmayan yarışma',$$select ogt_yarisma_takim_kur(gen_random_uuid(),array['x'])$$,'bulunamadı');

-- Dışarıdan öğrenci
insert into s select 'd1',ogt_yarisma_dis_yaz(null,'  Dış   Öğrenci ',5,'2015-05-05','Uzak Ortaokulu'); insert into s select 'd2',ogt_yarisma_dis_yaz(null,'İkinci Misafir',6);
select pg_temp.hata('aynı kişi iki kez eklenmez',$$select ogt_yarisma_dis_yaz(null,'dış öğrenci',5)$$,'zaten');
select pg_temp.hata('ada telefon yazılmaz',$$select ogt_yarisma_dis_yaz(null,'Ali 05320000000',5)$$,'numara');
select pg_temp.hata('okula telefon yazılmaz',$$select ogt_yarisma_dis_yaz(null,'Ali Veli',5,null,'tel 5320000000')$$,'numara');
select pg_temp.hata('kısa ad olmaz',$$select ogt_yarisma_dis_yaz(null,'A',5)$$,'adını ve soyadını');
select pg_temp.hata('olmayan sınıf',$$select ogt_yarisma_dis_yaz(null,'Ali Veli',13)$$,'sınıfını');
select pg_temp.hata('ileri doğum tarihi',$$select ogt_yarisma_dis_yaz(null,'Ali Veli',5,'2030-01-01')$$,'Doğum');
select pg_temp.ol('düzeltme aynı kaydı değiştirir',ogt_yarisma_dis_yaz(pg_temp.s('d1'),'Dış Öğrenci',6,'2015-05-05','Uzak Ortaokulu')=pg_temp.s('d1'));
select pg_temp.ol('dış öğrenci takıma girer',ogt_yarisma_dis_takim(pg_temp.s('t1'),array[pg_temp.s('d1')])=1);
select pg_temp.ol('ikinci takıma giremez',ogt_yarisma_dis_takim(pg_temp.s('t2'),array[pg_temp.s('d1')])=0);
select pg_temp.ol('ekleyen görür',jsonb_array_length(ogt_yarisma_ek()->'dis')=2 and ogt_yarisma_ek()#>>'{uye,0,takim_id}'=pg_temp.s('t1')::text);
select pg_temp.kim('04');
select pg_temp.ol('başka öğretmen görmez',ogt_yarisma_ek()->'dis'='[]'::jsonb and ogt_yarisma_ek()->'uye'='[]'::jsonb);
select pg_temp.hata('başka öğretmen değiştiremez',$$select ogt_yarisma_dis_yaz(pg_temp.s('d1'),'Başka Ad',5)$$,'yalnız ekleyen');
select pg_temp.hata('başka öğretmen silemez',$$select ogt_yarisma_dis_sil(pg_temp.s('d1'))$$,'yalnız ekleyen');
select pg_temp.hata('başka öğretmen davet edemez',$$select ogt_yarisma_davet('00000000-0000-4000-8000-0000000000e1',null,'{}',array[pg_temp.s('d1')])$$,'listende yok');
select pg_temp.hata('başkasının takımına ekleyemez',$$select ogt_yarisma_dis_takim(pg_temp.s('t1'),array[pg_temp.s('d1')])$$,'yalnız kuran');
insert into s select 'u1',ogt_yarisma_takim_kur(:Y1,array['Uzak Takım'])->'takimlar'->>0;
select pg_temp.ol('başkasının dış öğrencisi kendi takımına da girmez',ogt_yarisma_dis_takim(pg_temp.s('u1'),array[pg_temp.s('d1')])=0);
select pg_temp.hata('başkasının takımını getiremez',$$select ogt_yarisma_takim_kur('00000000-0000-4000-8000-0000000000e2','{}',array[pg_temp.s('t1')])$$,'kendi kurduğun');
select pg_temp.kim('05'); select pg_temp.ol('tam yetkisi olmayan zümre başkanı dış öğrenciyi görmez',ogt_yarisma_ek()->'dis'='[]'::jsonb);
select pg_temp.kim('08'); select pg_temp.ol('tam yetkili görür, ekleyeni yazar',jsonb_array_length(ogt_yarisma_ek()->'dis')=2 and ogt_yarisma_ek()#>>'{dis,0,ekleyen}'='Deneme Öğretmen');

-- Davet: öğrenci 2 önceden katılma isteği göndermiş
select pg_temp.kim('anon'); select ogr_yarisma_iste('jeton2','deneme-turnuva','Robotları seviyorum','tek',true,5) is null;
select pg_temp.kim('03');
select pg_temp.hata('listesinde olmayan öğrenciyi davet edemez',$$select ogt_yarisma_davet('00000000-0000-4000-8000-0000000000e1',null,array['00000000-0000-4000-8000-0000000000b9']::uuid[])$$,'listende yok');
select pg_temp.hata('kimse seçilmeden davet olmaz',$$select ogt_yarisma_davet('00000000-0000-4000-8000-0000000000e1')$$,'Önce öğrenci');
select pg_temp.hata('başkasının takımına davet edemez',$$select ogt_yarisma_davet('00000000-0000-4000-8000-0000000000e1',pg_temp.s('u1'),array['00000000-0000-4000-8000-0000000000b1']::uuid[])$$,'yalnız kuran');
select pg_temp.ol('davet: 1 ve 3 davetli, 2 zaten istemişti, takımdaki atlandı',ogt_yarisma_davet(:Y1,pg_temp.s('t2'),array[:B1,:B2,:B3]::uuid[],array[pg_temp.s('d1')],'Cumartesi hazırlık var')='{"davet":2,"katildi":1,"atlanan":1}');
select pg_temp.ol('isteyen öğrenci takıma girdi, isteği kabul edildi',exists(select 1 from yarisma_uyeleri where takim_id=pg_temp.s('t2') and ogrenci_id=:B2) and (select x->>'durum' from jsonb_array_elements(ogt_yarisma_istekleri()) x where x->>'ogrenci_id'=:B2)='onay');
select pg_temp.ol('yeniden davet yeni kayıt açmaz',ogt_yarisma_davet(:Y1,pg_temp.s('t2'),array[:B1]::uuid[])='{"davet":0,"katildi":0,"atlanan":1}');
select pg_temp.hata('öğretmen öğrenci yerine kabul edemez',$$select ogt_yarisma_davet_degis((pg_temp.dv('00000000-0000-4000-8000-0000000000b1')->>'id')::uuid,'kabul')$$,'öğrencinin kendisi');
insert into s select 'v1',pg_temp.dv(:B1)->>'id'; insert into s select 'v3',pg_temp.dv(:B3)->>'id';
select pg_temp.kim('04');
select pg_temp.ol('başka öğretmen daveti görmez',ogt_yarisma_ek()->'davet'='[]'::jsonb);
select pg_temp.hata('başka öğretmen daveti geri çekemez',$$select ogt_yarisma_davet_degis(pg_temp.s('v1'),'geri')$$,'yalnız gönderen');
reset role; select pg_temp.ol('iki davet ve bir kabul öğrenciye mesaj oldu',(select count(*) from mesajlar where metin ~ 'Deneme Turnuvası' and yon='ogt')=3);
select pg_temp.kim('anon');
select pg_temp.ol('öğrenci davetini, takımını ve notu görür',ogr_yarismalarim('jeton1')#>>'{davetler,0,takim}'='Robo B' and ogr_yarismalarim('jeton1')#>>'{davetler,0,not}'='Cumartesi hazırlık var' and jsonb_array_length(ogr_yarismalarim('jeton1')->'davetler')=1);
select pg_temp.ol('öğrenciye dış öğrenci, başka öğrenci ve öğretmen adı dönmez',ogr_yarismalarim('jeton1')::text !~ '(Dış Öğrenci|Misafir|İpek|Işık|Deneme Öğretmen)');
select pg_temp.hata('başkasının davetini yanıtlayamaz',$$select ogr_yarisma_davet_yanit('jeton9',pg_temp.s('v1'),true)$$,'geçerli değil');
select pg_temp.hata('jetonsuz yanıt olmaz',$$select ogr_yarisma_davet_yanit('yok',pg_temp.s('v1'),true)$$,'Oturumun bitmiş');
select pg_temp.hata('boş yanıt olmaz',$$select ogr_yarisma_davet_yanit('jeton1',pg_temp.s('v1'),null)$$,'Yanıtını seç');
select pg_temp.ol('kabul edince takıma girer',ogr_yarisma_davet_yanit('jeton1',pg_temp.s('v1'),true,true)#>>'{takimlar,0,takim}'='Robo B');
select pg_temp.hata('ikinci kez yanıtlanmaz',$$select ogr_yarisma_davet_yanit('jeton1',pg_temp.s('v1'),false)$$,'geçerli değil');
select pg_temp.ol('takım dolunca kabul yazılır, takıma girmez',ogr_yarisma_davet_yanit('jeton3',pg_temp.s('v3'),true)->'takimlar'='[]'::jsonb);
select pg_temp.kim('03');
select pg_temp.ol('zilde iki yeni yanıt',ogt_yarisma_davet_sayi()=2 and (pg_temp.dv(:B1)->>'yeni')::boolean and (pg_temp.dv(:B1)->>'aile')::boolean);
select ogt_yarisma_davet_gordum() is null; select pg_temp.ol('görülünce zil susar',ogt_yarisma_davet_sayi()=0);

-- Red, geri çekme, yeniden davet (ikinci yarışma, elle eklenmiş)
select ogt_yarisma_davet(:Y2,null,array[:B1,:B3]::uuid[],array[pg_temp.s('d1'),pg_temp.s('d2')]) is null;
insert into s select 'w1',x->>'id' from jsonb_array_elements(ogt_yarisma_ek()->'davet') x where x->>'yarisma_id'=:Y2 and x->>'ogrenci_id'=:B1;
insert into s select 'w3',x->>'id' from jsonb_array_elements(ogt_yarisma_ek()->'davet') x where x->>'yarisma_id'=:Y2 and x->>'ogrenci_id'=:B3;
insert into s select 'wd',x->>'id' from jsonb_array_elements(ogt_yarisma_ek()->'davet') x where x->>'yarisma_id'=:Y2 and x->>'dis_id'=pg_temp.s('d1')::text;
select pg_temp.ol('dış öğrencinin yanıtını öğretmen işaretler; takım yoksa takıma girmez',ogt_yarisma_davet_degis(pg_temp.s('wd'),'kabul')=false);
select ogt_yarisma_davet_degis(pg_temp.s('w3'),'geri') is null;
select pg_temp.kim('anon');
select pg_temp.ol('geri çekilen davet öğrenciden kalkar',not exists(select 1 from jsonb_array_elements(ogr_yarismalarim('jeton3')->'davetler') x where x->>'yarisma'='İkinci Yarışma'));
select pg_temp.hata('geri çekilen davet yanıtlanamaz',$$select ogr_yarisma_davet_yanit('jeton3',pg_temp.s('w3'),true)$$,'geçerli değil');
select ogr_yarisma_davet_yanit('jeton1',pg_temp.s('w1'),false) is null;
select pg_temp.kim('03');
select pg_temp.ol('istemeyen ve geri çekilen yeniden davet edilebilir',ogt_yarisma_davet(:Y2,null,array[:B1,:B3]::uuid[])->>'davet'='2');

-- Takımı öğrencileriyle başka yarışmaya getirme; öğrenci 1 orada zaten takımda
insert into s select 'k1',ogt_yarisma_takim_kur(:Y2,array['Yerel'])->'takimlar'->>0; insert into yarisma_uyeleri(takim_id,ogrenci_id) values(pg_temp.s('k1'),:B1);
select pg_temp.ol('takımlar öğrencileriyle gelir, başka takımdaki atlanır',(select x-'takimlar' from (select ogt_yarisma_takim_kur(:Y2,'{}',array[pg_temp.s('t1'),pg_temp.s('t2')]) x) z)='{"eklenen":2,"atlanan":1}');
select pg_temp.ol('eski yarışmanın takımları aynen durur',(select count(*) from yarisma_uyeleri where takim_id=pg_temp.s('t2'))=2 and (select count(*) from yarisma_takimlari where yarisma_id=:Y1 and olusturan=auth.uid())=3);

-- Silme ve bitiş
select ogt_yarisma_dis_sil(pg_temp.s('d1')) is null;
select pg_temp.ol('dış öğrenciyi silince her yerden çıkar',jsonb_array_length(ogt_yarisma_ek()->'dis')=1 and ogt_yarisma_ek()::text !~ 'Dış Öğrenci');
reset role; select pg_temp.ol('silinen dış öğrenciden satır kalmaz',not exists(select 1 from yarisma_dis_uyeleri where dis_id=pg_temp.s('d1')) and not exists(select 1 from yarisma_davetleri where dis_id=pg_temp.s('d1')));
select pg_temp.kim('03'); update yarismalar set durum='tamamlandi' where id=:Y2;
select pg_temp.hata('biten yarışmaya davet olmaz',$$select ogt_yarisma_davet('00000000-0000-4000-8000-0000000000e2',null,array['00000000-0000-4000-8000-0000000000b2']::uuid[])$$,'tamamlandı');
select pg_temp.kim('anon'); select pg_temp.ol('biten yarışmanın daveti öğrencide durmaz',not exists(select 1 from jsonb_array_elements(ogr_yarismalarim('jeton1')->'davetler') x where x->>'yarisma'='İkinci Yarışma'));
reset role; update sistem_modulleri set aktif=false where kod='yarisma_istek';
select pg_temp.kim('03');
select pg_temp.hata('modül kapalıyken öğrenci davet edilmez',$$select ogt_yarisma_davet('00000000-0000-4000-8000-0000000000e1',null,array['00000000-0000-4000-8000-0000000000b1']::uuid[])$$,'kapalı');
select pg_temp.ol('modül kapalıyken dışarıdaki davet edilir',ogt_yarisma_davet(:Y1,null,'{}',array[pg_temp.s('d2')])->>'davet'='1');
reset role;
\o
\pset format unaligned
\pset tuples_only on
select 'KALDI '||ad from sonuc where not ok;
select count(*) filter (where ok)||'/'||count(*)||' yarışma davet denetimi geçti' from sonuc;
do $$ begin if exists(select 1 from sonuc where not ok) then raise exception 'yarışma davet denetimi kaldı'; end if; end $$;
rollback;
