-- Öğretmen oyunu kendi şubesinde açar, kapatır (103, MIMARI 6.58.6). Önce kur.sh. Her şey geri alınır:  psql -X -h /tmp -p 5499 -U postgres -d deneme -v ON_ERROR_STOP=1 -f oyun-izni.sql
-- 03 öğretmen: a1 (b1-b3, jeton1-3) ve aynı sınıfın öbür dersi a2 (b7, kardes). 04 başka öğretmen: a4, yine aynı sınıf. Saatler now() etrafında; gece yarısına yakınken atlanır.
\set ON_ERROR_STOP 1
select (now() at time zone 'Europe/Istanbul')::time not between '03:00' and '21:00' as gece \gset
\if :gece
\echo Gece yarısına yakın: oyun izni denemesi atlandı.
\quit
\endif
begin;
create temp table sonuc(ad text, ok boolean); grant all on sonuc to public;
create function pg_temp.kim(u text) returns void language plpgsql as $$ begin execute 'reset role'; if u = 'anon' then perform set_config('t.uid','',false); execute 'set role anon'; else perform set_config('t.uid','00000000-0000-4000-8000-0000000000'||u,false); execute 'set role authenticated'; end if; end $$;
create function pg_temp.hata(ad text, q text, re text) returns void language plpgsql as $$ begin execute q; insert into sonuc values(ad,false); exception when others then insert into sonuc values(ad||' ['||left(sqlerrm,70)||']', sqlerrm ~ re); end $$;
create function pg_temp.ol(ad text, k boolean) returns void language sql as $$ insert into sonuc values(ad,coalesce(k,false)) $$;
create function pg_temp.id(n text) returns uuid language sql as $$ select ('00000000-0000-4000-8000-0000000000'||n)::uuid $$;
create function pg_temp.d(dk int) returns time language sql as $$ select (now() at time zone 'Europe/Istanbul' + make_interval(mins=>dk))::time $$;
create function pg_temp.ders(p_id text, p_sube text, p_bas int, p_bit int) returns void language sql as $$ insert into program_dersleri(id,gun_id,bas,bit,ad,sube_id) select pg_temp.id(p_id),g.id,pg_temp.d(p_bas),pg_temp.d(p_bit),'x',s.id from subeler s join program_gunleri g on g.ogretmen_id=s.ogretmen_id where s.id=pg_temp.id(p_sube) on conflict (id) do update set bas=excluded.bas,bit=excluded.bit $$;
create function pg_temp.sil() returns void language sql security definer as $$ delete from program_dersleri where true; delete from zil_ders where true; delete from canli_dersler where true; delete from pc_izin where true; delete from takvim_olaylari where true $$;
grant execute on all functions in schema pg_temp to public;

insert into auth.users(id,email,raw_user_meta_data) values(pg_temp.id('04'),'k04@deneme','{"ad_soyad":"Uzak Öğretmen"}');
set session_replication_role=replica;
delete from takvim_olaylari where true; delete from donemler where true; delete from program_gunleri where true; delete from canli_dersler where true; delete from pc_oyun where true;
insert into donemler(id,ad,baslangic,bitis,aktif) values(pg_temp.id('e0'),'Deneme yılı',current_date-400,current_date+800,true);
update profiller set durum='aktif',unvan='ogretmen',yetkiler=(select yetkiler from unvanlar where kod='ogretmen') where id=pg_temp.id('04');
insert into subeler(id,ders_id,ogretmen_id,ad,kurum_id,sinif_kodu) select pg_temp.id(x.i),(select id from dersler where kod=x.d),pg_temp.id(x.o),s.ad,s.kurum_id,x.k from subeler s, (values('a2','tasarim','03','DENE02'),('a4','dijital','04','DENE04')) x(i,d,o,k) where s.id=pg_temp.id('a1');
insert into ogrenciler(id,sube_id,etiket,ad_soyad,pin) values(pg_temp.id('b7'),pg_temp.id('a2'),'Ö01','Çınar Deneme','1001');
insert into ogrenci_oturumlari(anahtar,ogrenci_id,bitis) values('kardes',pg_temp.id('b7'),now()+interval '1 hour'),('bitmis',pg_temp.id('b1'),now()-interval '1 minute');
insert into program_gunleri(id,ogretmen_id,donem_id,kurum_id,gun) select pg_temp.id(x.i),pg_temp.id(x.o),pg_temp.id('e0'),s.kurum_id,extract(isodow from now() at time zone 'Europe/Istanbul') from subeler s, (values('f1','03'),('f4','04')) x(i,o) where s.id=pg_temp.id('a1');
set session_replication_role=origin;

-- Kapılar
select pg_temp.kim('anon');
select pg_temp.hata('ziyaretçi değiştiremez',$$select ogt_pc_izin(null::uuid[],'acik')$$,'permission denied'); select pg_temp.hata('ziyaretçi tabloyu okuyamaz','select * from pc_izin','permission denied');
select pg_temp.hata('iç işlev kapalı',$$select pc_izni('00000000-0000-4000-8000-0000000000a1')$$,'permission denied'); select pg_temp.hata('bitmiş oturum sorulamaz',$$select ogr_pc_izin('bitmis')$$,'Oturumun bitti');
select pg_temp.kim('04'); select pg_temp.hata('başka öğretmen kapatamaz',$$select ogt_pc_izin(array['00000000-0000-4000-8000-0000000000a1'::uuid],'kapali')$$,'yalnız şubenin');
select pg_temp.kim('08'); select pg_temp.hata('zümre başkanı başkasının şubesini kapatamaz',$$select ogt_pc_izin(array['00000000-0000-4000-8000-0000000000a1'::uuid],'kapali')$$,'yalnız şubenin');
select pg_temp.kim('03'); select pg_temp.hata('öğretmen tabloyu okuyamaz','select * from pc_izin','permission denied'); select pg_temp.hata('uydurma durum',$$select ogt_pc_izin(array['00000000-0000-4000-8000-0000000000a1'::uuid],'belki')$$,'listeden');

-- Kayıt yokken açık; kapalı; yeniden açık
select pg_temp.kim('anon'); select pg_temp.ol('başta açık',ogr_pc_izin('jeton1')='{"acik":true}'::jsonb and ogr_pc_durum('jeton1')#>>'{izin,acik}'='true');
select pg_temp.kim('03'); select ogt_pc_ac(pg_temp.id('a1'),40) is null;
select pg_temp.ol('kapatınca açık sınıf dünyası da kapanır',(select (x->>'kalan')::int=0 and x->>'izin'='kapali' from jsonb_array_elements(ogt_pc_izin(array[pg_temp.id('a1')],'kapali')->'subeler') x where x->>'id'=pg_temp.id('a1')::text));
select pg_temp.ol('öbür şubesi değişmez',(select x->>'izin'='acik' from jsonb_array_elements(ogt_pc_subeler()->'subeler') x where x->>'id'=pg_temp.id('a2')::text));
select pg_temp.kim('anon'); select pg_temp.ol('öğrencide kapalı',ogr_pc_izin('jeton1')->>'neden'='kapali' and ogr_pc_durum('jeton2')#>>'{izin,acik}'='false');
select pg_temp.ol('aynı öğretmenin öbür dersinin koduyla girip kaçamaz',ogr_pc_izin('kardes')->>'neden'='kapali');
select pg_temp.kim('03'); select ogt_pc_ac(pg_temp.id('a1'),20) is null; select pg_temp.kim('anon'); select pg_temp.ol('kapalıyken öğretmenin açtığı sınıf dünyasına girilir',(ogr_pc_gir('jeton1',5)->>'no')::int>0 and ogr_pc_izin('jeton1')->>'acik'='false');
select pg_temp.kim('03'); select ogt_pc_izin(array[pg_temp.id('a1')],'acik') is null; select pg_temp.kim('anon'); select pg_temp.ol('açınca açılır',ogr_pc_izin('jeton1')->>'acik'='true' and ogr_pc_izin('kardes')->>'acik'='true');

-- Ders saatinde kapalı
reset role; select pg_temp.sil(); select pg_temp.ders('d1','a1',-20,40); select pg_temp.kim('03'); select ogt_pc_izin(array[pg_temp.id('a1')],'ders') is null;
select pg_temp.ol('öğretmen ders saatini görür',(select x->>'derste'='true' and x->>'saatli'='true' and x->>'izin'='ders' from jsonb_array_elements(ogt_pc_subeler()->'subeler') x where x->>'id'=pg_temp.id('a1')::text));
select pg_temp.ol('programsız şube belli',(select x->>'derste'='false' and x->>'saatli'='false' from jsonb_array_elements(ogt_pc_subeler()->'subeler') x where x->>'id'=pg_temp.id('a2')::text));
select pg_temp.kim('anon'); select pg_temp.ol('derste kapalı, ne zaman açılacağı yazar',ogr_pc_izin('jeton1')->>'neden'='ders' and abs((ogr_pc_izin('jeton1')->>'son')::bigint-extract(epoch from now()+interval '40 minutes')*1000)<1000);
select pg_temp.ol('öbür dersin koduyla girip kaçamaz',ogr_pc_izin('kardes')->>'neden'='ders');
reset role; insert into zil_ders(ders_id,aralar) values(pg_temp.id('d1'),jsonb_build_array(jsonb_build_object('bas',to_char(pg_temp.d(-2),'HH24:MI'),'bit',to_char(pg_temp.d(8),'HH24:MI')))); select pg_temp.kim('anon'); select pg_temp.ol('uzun dersin içindeki teneffüste açık',ogr_pc_izin('jeton1')->>'acik'='true');
reset role; delete from zil_ders where true; select pg_temp.ders('d1','a1',5,40); select pg_temp.kim('anon'); select pg_temp.ol('dersten önce açık',ogr_pc_izin('jeton1')->>'acik'='true');
reset role; select pg_temp.ders('d1','a1',-40,-1); select pg_temp.kim('anon'); select pg_temp.ol('ders bitince açık',ogr_pc_izin('jeton1')->>'acik'='true');
reset role; select pg_temp.ders('d1','a1',-20,40); insert into takvim_olaylari(ad,tur,baslangic,bitis,ders_yok) values('Deneme tatili','ara_tatil',current_date-1,current_date+1,true); select pg_temp.kim('anon'); select pg_temp.ol('tatilde açık',ogr_pc_izin('jeton1')->>'acik'='true');
reset role; delete from takvim_olaylari where true; delete from program_dersleri where true; insert into canli_dersler(sube_id,ogretmen_id,oturum_id) select pg_temp.id('a1'),pg_temp.id('03'),(select id from oturumlar where kod='robotik-1');
select pg_temp.kim('anon'); select pg_temp.ol('programsız canlı derste kapalı',ogr_pc_izin('jeton1')->>'neden'='ders' and ogr_pc_izin('jeton1')->'son'='null'::jsonb);

-- Aynı sınıfa giren başka öğretmen: yasağı yalnız kendi dersinin saatinde geçer
reset role; select pg_temp.sil(); select pg_temp.kim('04'); select ogt_pc_izin(array[pg_temp.id('a4')],'kapali') is null; select pg_temp.kim('anon'); select pg_temp.ol('başka öğretmenin kapatması bu şubeyi kapatmaz',ogr_pc_izin('jeton1')->>'acik'='true');
reset role; select pg_temp.ders('d4','a4',-10,30); select pg_temp.kim('anon'); select pg_temp.ol('onun dersi sürerken kapalı',ogr_pc_izin('jeton1')->>'neden'='ders');

-- Bütün şubeler birden
reset role; select pg_temp.sil(); select pg_temp.kim('03'); select pg_temp.hata('araya başkasının şubesi karışırsa hiçbiri kapanmaz',$$select ogt_pc_izin(array['00000000-0000-4000-8000-0000000000a1','00000000-0000-4000-8000-0000000000a4']::uuid[],'kapali')$$,'yalnız şubenin');
select pg_temp.ol('iki şube birden kapanır',(select bool_and(x->>'izin'='kapali') and count(*)=2 from jsonb_array_elements(ogt_pc_izin(array[pg_temp.id('a1'),pg_temp.id('a2')],'kapali')->'subeler') x));
reset role; select pg_temp.ol('başkasının şubesine kayıt yazılmadı',(select count(*) from pc_izin)=2 and (select bool_and(kim=pg_temp.id('03')) from pc_izin));

select case when ok then 'geçti' else 'KALDI' end s, ad from sonuc;
select case when bool_and(ok) then 'HEPSİ GEÇTİ' else 'HATA VAR' end, count(*) from sonuc;
do $$ begin if exists (select 1 from sonuc where not ok) or (select count(*) from sonuc) < 29 then raise exception 'Oyun izni denemesi geçmedi'; end if; end $$;
rollback;
