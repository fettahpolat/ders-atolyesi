-- Öğrenci sunucusu: kim açar, kim girer, öğretmen ne yapar (104, MIMARI 6.58.7). Önce kur.sh. Her şey geri alınır:  psql -X -h /tmp -p 5499 -U postgres -d deneme -v ON_ERROR_STOP=1 -f ogrenci-sunucusu.sql
-- 03 öğretmen, şubesi a1 (b1-b3, jeton1-3); 04 başka öğretmen, şubesi a5 (b9, baska).
\set ON_ERROR_STOP 1
begin;
create temp table sonuc(ad text, ok boolean); grant all on sonuc to public; create temp table r(k text primary key, v jsonb); grant all on r to public;
create function pg_temp.kim(u text) returns void language plpgsql as $$ begin execute 'reset role'; if u = 'anon' then perform set_config('t.uid','',false); execute 'set role anon'; else perform set_config('t.uid','00000000-0000-4000-8000-0000000000'||u,false); execute 'set role authenticated'; end if; end $$;
create function pg_temp.hata(ad text, q text, re text) returns void language plpgsql as $$ begin execute q; insert into sonuc values(ad,false); exception when others then insert into sonuc values(ad||' ['||left(sqlerrm,70)||']', sqlerrm ~ re); end $$;
create function pg_temp.ol(ad text, k boolean) returns void language sql as $$ insert into sonuc values(ad,coalesce(k,false)) $$;
create function pg_temp.id(n text) returns uuid language sql as $$ select ('00000000-0000-4000-8000-0000000000'||n)::uuid $$;
create function pg_temp.o(p_kuran text) returns int language sql security definer as $$ select id from public.pc_oyun where kuran = pg_temp.id(p_kuran) $$;
create function pg_temp.es(p_tok text, p_o int, p_d int[] default '{}', p_yol text default '400,400,400,1') returns jsonb language sql as $$ select public.ogr_pc_s(p_tok, p_o, 'es', jsonb_build_object('p_sira',0,'p_t',0,'p_yol',p_yol,'p_isaret',0,'p_d',to_jsonb(p_d),'p_yildiz',null,'p_yn',0)) $$;
grant execute on all functions in schema pg_temp to public;
insert into auth.users(id,email,raw_user_meta_data) values(pg_temp.id('04'),'k04@deneme','{"ad_soyad":"Uzak Öğretmen"}');
set session_replication_role=replica; delete from pc_oyun where true; delete from pc_izin where true; delete from pc_kullanim where true;
update profiller set durum='aktif',unvan='ogretmen',yetkiler=(select yetkiler from unvanlar where kod='ogretmen') where id=pg_temp.id('04');
insert into subeler(id,ders_id,ogretmen_id,ad,kurum_id) select pg_temp.id('a5'),ders_id,pg_temp.id('04'),'Uzak',kurum_id from subeler where id=pg_temp.id('a1');
insert into ogrenciler(id,sube_id,etiket,ad_soyad,pin) values(pg_temp.id('b9'),pg_temp.id('a5'),'Ö01','Uzak Öğrenci','1009');
insert into ogrenci_oturumlari(anahtar,ogrenci_id,bitis) values('baska',pg_temp.id('b9'),now()+interval '1 hour');
set session_replication_role=origin;

-- Kapılar
select pg_temp.kim('anon');
select pg_temp.hata('tablo kapalı','select * from pc_davet','permission denied'); select pg_temp.hata('iç işlev kapalı',$$select pc_oyun_is(1,null,'x',true,'es','{}')$$,'permission denied'); select pg_temp.hata('öğretmen işlevi öğrenciye kapalı',$$select ogt_pc_s(1,'kisiler')$$,'permission denied');
select pg_temp.hata('uydurma oturum',$$select ogr_pc_sunucu('x','ac',20)$$,'Oturumun bitti'); select pg_temp.hata('açmadan davet olmaz',$$select ogr_pc_sunucu('jeton1','davet',null,array['00000000-0000-4000-8000-0000000000b2'::uuid])$$,'Önce sunucunu');
select pg_temp.hata('listede olmayan süre',$$select ogr_pc_sunucu('jeton1','ac',600)$$,'listeden'); select pg_temp.hata('başka şubeden arkadaş çağrılmaz',$$select ogr_pc_sunucu('jeton1','ac',20,array['00000000-0000-4000-8000-0000000000b9'::uuid])$$,'kendi sınıfındaki'); select pg_temp.hata('kendini çağıramaz',$$select ogr_pc_sunucu('jeton1','ac',20,array['00000000-0000-4000-8000-0000000000b1'::uuid])$$,'kendi sınıfındaki');

-- Aç, çağır, gir
insert into r values('bak',ogr_pc_sunucu('jeton1')); select pg_temp.ol('arkadaş listesi kendi şubesi, kendisi yok',(select jsonb_array_length(v->'arkadas')=2 and v->'benim'='null'::jsonb from r where k='bak'));
insert into r values('ac',ogr_pc_sunucu('jeton1','ac',40,array[pg_temp.id('b2')])); select pg_temp.ol('sunucu açıldı, süresi doğru',(select (v#>>'{benim,kalan}')::int between 2390 and 2400 and (v#>>'{benim,davetli}')::int=1 from r where k='ac'));
select pg_temp.ol('çağrılan görür, kuranın adı yazar',(select v#>>'{sunucu,gelen,0,ad}'='Çınar Deneme' and (v#>>'{sunucu,gelen,0,oyun}')::int=pg_temp.o('b1') from (select ogr_pc_durum('jeton2') v) q)); select pg_temp.ol('tek başına oynarken de haber gelir',jsonb_array_length(ogr_pc_izin('jeton2')->'gelen')=1);
select pg_temp.ol('çağrılmayan görmez',(ogr_pc_durum('jeton3')#>'{sunucu,gelen}')='[]'::jsonb and (ogr_pc_durum('baska')#>'{sunucu,gelen}')='[]'::jsonb); select pg_temp.ol('sınıf dünyası bundan etkilenmez',(ogr_pc_durum('jeton2')->>'kalan') is null);
select pg_temp.ol('kuran girer',(ogr_pc_s('jeton1',pg_temp.o('b1'),'gir','{"p_dunya":0,"p_gor":"1-1-1-1"}')->>'no')::int=1); select pg_temp.ol('çağrılan girer',(ogr_pc_s('jeton2',pg_temp.o('b1'),'gir','{"p_dunya":0,"p_gor":""}')->>'no')::int=2);
select pg_temp.hata('çağrılmayan giremez',format($$select ogr_pc_s('jeton3',%s,'gir','{"p_dunya":0}')$$,pg_temp.o('b1')),'davetli değilsin'); select pg_temp.hata('çağrılmayan eşlenemez',format($$select pg_temp.es('jeton3',%s)$$,pg_temp.o('b1')),'davetli değilsin'); select pg_temp.hata('başka şubenin öğrencisi giremez',format($$select ogr_pc_s('baska',%s,'gir','{"p_dunya":0}')$$,pg_temp.o('b1')),'davetli değilsin');
select pg_temp.hata('uydurma iş',format($$select ogr_pc_s('jeton1',%s,'geri','{}')$$,pg_temp.o('b1')),'Bilinmeyen');

-- Aynı haritada
insert into r values('e1',pg_temp.es('jeton1',pg_temp.o('b1'),array[40,40,40,48, 41,40,40,109])),('e2',pg_temp.es('jeton2',pg_temp.o('b1')));
select pg_temp.ol('birinin bloğu öbürüne gider',(select v->'d' from r where k='e2')='[40,40,40,48,41,40,40,109]'::jsonb); select pg_temp.ol('iki kişi: sık eşlenir',(select (v->>'kac')::int=2 and (v->>'a')::int=1000 from r where k='e2'));
select pg_temp.ol('bölge okunur',jsonb_array_length(ogr_pc_s('jeton2',pg_temp.o('b1'),'bolge','{"p_b":[0,0]}')->'p')=1); select pg_temp.ol('kişiler okunur',jsonb_array_length(ogr_pc_s('jeton2',pg_temp.o('b1'),'kisiler'))=2);
select pg_temp.ol('sandığa konur, arkadaşı alır',ogr_pc_s('jeton1',pg_temp.o('b1'),'sandik','{"p_x":41,"p_y":40,"p_z":40,"p_is":"koy","p_goz":0,"p_esya":16,"p_adet":5}')->'ic'='[16,5]'::jsonb and ogr_pc_s('jeton2',pg_temp.o('b1'),'sandik','{"p_x":41,"p_y":40,"p_z":40,"p_is":"al","p_goz":0,"p_esya":16,"p_adet":2}')->'ic'='[16,3]'::jsonb);
select pg_temp.ol('arsa alınır',ogr_pc_s('jeton2',pg_temp.o('b1'),'arsa','{"p_is":"al","p_arsa":1}')#>>'{0,0}'='1'); select ogr_pc_s('jeton2',pg_temp.o('b1'),'canta','{"p_veri":{"e":{"16":3}}}') is null; select pg_temp.ol('çanta geri gelir',ogr_pc_s('jeton2',pg_temp.o('b1'),'gir','{"p_dunya":0}')#>>'{c,e,16}'='3'); select pg_temp.ol('sabah sorulur',ogr_pc_s('jeton2',pg_temp.o('b1'),'sabah') is not null);

-- Öğretmen
select pg_temp.kim('03'); select pg_temp.ol('öğretmen açık sunucuyu görür',(select v#>>'{subeler,0,sunucular,0,ad}'='Çınar Deneme' and (v#>>'{subeler,0,sunucular,0,icerde}')::int=2 and (v#>>'{subeler,0,kalan}')::int=0 from (select ogt_pc_subeler() v) q));
select pg_temp.ol('öğretmen girer, kurar',(ogt_pc_s(pg_temp.o('b1'),'gir','{"p_dunya":0}')->>'no')::int=3 and not ogt_pc_s(pg_temp.o('b1'),'es','{"p_sira":0,"p_t":0,"p_yol":"400,400,400,1","p_d":[44,40,44,51]}')?'r'); select ogt_pc_ac(pg_temp.id('a1'),20) is null; select pg_temp.kim('anon'); select pg_temp.ol('sınıf dünyası ayrı dünyadır',(ogr_pc_gir('jeton1',0)->>'sira')::int=0); 
select pg_temp.kim('04'); select pg_temp.hata('başka öğretmen giremez',format($$select ogt_pc_s(%s,'kisiler')$$,pg_temp.o('b1')),'yalnız şubenin'); select pg_temp.hata('başka öğretmen kapatamaz',format($$select ogt_pc_sunucu_kapat(%s)$$,pg_temp.o('b1')),'yalnız şubenin');
select pg_temp.kim('08'); select pg_temp.hata('zümre başkanı başkasınınkine giremez',format($$select ogt_pc_s(%s,'kisiler')$$,pg_temp.o('b1')),'yalnız şubenin');

-- Çağrıyı geri alma, kapatma, yeniden açma
select pg_temp.kim('anon'); select ogr_pc_sunucu('jeton1','davet',null,array[pg_temp.id('b3')]) is null; select pg_temp.hata('çağrısı geri alınan çıkar',format($$select pg_temp.es('jeton2',%s)$$,pg_temp.o('b1')),'davetli değilsin'); select pg_temp.ol('yeni çağrılan girer, çıkarılan listede yok',(ogr_pc_s('jeton3',pg_temp.o('b1'),'gir','{"p_dunya":0}')->>'no')::int>0 and ogr_pc_s('jeton3',pg_temp.o('b1'),'kisiler')::text not like '%İpek%');
select pg_temp.hata('başkası kapatamaz (kendi sunucusu yok)',$$select ogr_pc_sunucu('jeton3','davet',null,'{}')$$,'Önce sunucunu'); select ogr_pc_sunucu('jeton3','kapat') is null; select pg_temp.ol('arkadaşın kapat demesi seninkini kapatmaz',not pg_temp.es('jeton1',pg_temp.o('b1'))?'kapali');
select ogr_pc_sunucu('jeton1','kapat') is null; select pg_temp.ol('kapanınca herkes çıkar',pg_temp.es('jeton3',pg_temp.o('b1'))->>'kapali'='true' and ogr_pc_durum('jeton3')#>'{sunucu,gelen}'='[]'::jsonb);
select ogr_pc_sunucu('jeton1','ac',20) is null; select pg_temp.ol('yeniden açınca aynı dünya, çağrılanlar durur',(ogr_pc_s('jeton3',pg_temp.o('b1'),'gir','{"p_dunya":0}')->>'sira')::int=3);
reset role; update pc_kisi set son=now()-interval '1 minute' where kisi<>pg_temp.id('b1'); select pg_temp.kim('anon'); select ogr_pc_s('jeton1',pg_temp.o('b1'),'gir','{"p_dunya":0}') is null; select pg_temp.ol('yalnızken seyrek eşlenir',(pg_temp.es('jeton1',pg_temp.o('b1'))->>'a')::int=2500);

-- Öğretmen oyunu kapatınca sunucu da kapanır
select pg_temp.kim('03'); select ogt_pc_izin(array[pg_temp.id('a1')],'kapali') is null; select pg_temp.kim('anon'); select pg_temp.hata('oyun kapalıyken sunucuda oynanmaz',format($$select pg_temp.es('jeton1',%s)$$,pg_temp.o('b1')),'kapalı'); select pg_temp.hata('oyun kapalıyken sunucu açılmaz',$$select ogr_pc_sunucu('jeton2','ac',20)$$,'kapalı'); select pg_temp.ol('kapalıyken çağrı gösterilmez',ogr_pc_durum('jeton3')->'sunucu'='null'::jsonb);
select pg_temp.kim('03'); select pg_temp.ol('açınca eski sunucu kendiliğinden açılmaz',ogt_pc_izin(array[pg_temp.id('a1')],'acik')#>'{subeler,0,sunucular}'='[]'::jsonb);
-- Sınırlar
reset role; insert into pc_kullanim(ay,oyun_id,bayt) values(date_trunc('month',now())::date,pg_temp.o('b1'),1300000000); select pg_temp.kim('anon'); select pg_temp.hata('öğrenci payı dolunca sunucu açılmaz',$$select ogr_pc_sunucu('jeton2','ac',20)$$,'payı doldu'); select pg_temp.kim('03'); select pg_temp.ol('öğretmenin sınıf dünyası yine açılır',(ogt_pc_ac(pg_temp.id('a1'),20)#>>'{subeler,0,kalan}')::int>0); reset role; delete from pc_kullanim where true;
set session_replication_role=replica; insert into ogrenciler(id,sube_id,etiket,pin) select pg_temp.id('f'||n),pg_temp.id('a1'),'Y'||n,'200'||n from generate_series(0,9) n; set session_replication_role=origin; insert into pc_oyun(sube_id,kuran,bitis) select pg_temp.id('a1'),pg_temp.id('f'||n),now()+interval '1 hour' from generate_series(0,9) n;
select pg_temp.kim('anon'); select pg_temp.hata('bir şubede en çok 10 açık sunucu',$$select ogr_pc_sunucu('jeton2','ac',20)$$,'10 sunucu');
reset role; delete from ogrenciler where id=pg_temp.id('b1'); select pg_temp.ol('öğrenci silinince sunucusu da gider, sınıf dünyası durur',not exists(select 1 from pc_oyun where kuran=pg_temp.id('b1')) and exists(select 1 from pc_oyun where sube_id=pg_temp.id('a1') and kuran is null));

select case when ok then 'geçti' else 'KALDI' end s, ad from sonuc;
select case when bool_and(ok) then 'HEPSİ GEÇTİ' else 'HATA VAR' end, count(*) from sonuc;
do $$ begin if exists (select 1 from sonuc where not ok) or (select count(*) from sonuc) < 49 then raise exception 'Öğrenci sunucusu denemesi geçmedi'; end if; end $$;
rollback;
