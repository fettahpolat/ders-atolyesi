-- Satranç bulmacası kaydı (74, MIMARI 6.44.1). Önce kur.sh. Her şey geri alınır:  psql -X -h /tmp -p 5499 -U postgres -d deneme -f satranc-bulmaca.sql
-- 03 öğretmen, 08 zümre başkanı, 04 başka kurumun öğretmeni
\set ON_ERROR_STOP 1
begin;
create temp table sonuc(ad text, ok boolean); grant all on sonuc to public;
create function pg_temp.kim(u text) returns void language plpgsql as $$ begin execute 'reset role'; if u in ('anon') then perform set_config('t.uid','',false); execute 'set role anon'; else perform set_config('t.uid','00000000-0000-4000-8000-0000000000'||u,false); execute 'set role authenticated'; end if; end $$;
create function pg_temp.hata(ad text, q text, re text) returns void language plpgsql as $$ begin execute q; insert into sonuc values(ad,false); exception when others then insert into sonuc values(ad||' ['||left(sqlerrm,70)||']', sqlerrm ~ re); end $$;
create function pg_temp.ol(ad text, k boolean) returns void language sql as $$ insert into sonuc values(ad,coalesce(k,false)) $$;
insert into auth.users(id,email,raw_user_meta_data) values('00000000-0000-4000-8000-000000000004','k04@deneme','{"ad_soyad":"Uzak Öğretmen"}');
set session_replication_role=replica;
insert into kurumlar(id,ad) values('00000000-0000-4000-8000-0000000000c2','Uzak Kurum');
update profiller set durum='aktif',unvan='ogretmen',yetkiler=(select yetkiler from unvanlar where kod='ogretmen') where id::text ~ '04$';
insert into kurum_uyeleri(kisi_id,kurum_id,gorev) values('00000000-0000-4000-8000-000000000004','00000000-0000-4000-8000-0000000000c2','ogretmen');
set session_replication_role=origin;

select pg_temp.kim('anon');
select pg_temp.ol('boş başlar', ogr_satranc_bulmaca('jeton1') = '{}');
select pg_temp.ol('yazar ve döner', ogr_satranc_bulmaca('jeton1','{"al-1":true,"catal-2":false}') = '{"al-1":true,"catal-2":false}');
select pg_temp.ol('yardımsız geri dönmez, yardımlı yükselir', ogr_satranc_bulmaca('jeton1','{"al-1":false,"catal-2":true}') = '{"al-1":true,"catal-2":true}');
select pg_temp.ol('bozuk kod yazılmaz', ogr_satranc_bulmaca('jeton1','{"<b>":true,"AL-1":true,"al-":true,"mat1-3":"x"}') = '{"al-1":true,"catal-2":true,"mat1-3":false}');
select pg_temp.ol('null yalnız okur', ogr_satranc_bulmaca('jeton1',null) ? 'al-1');
select pg_temp.ol('başkasınınki karışmaz', ogr_satranc_bulmaca('jeton2') = '{}');
select pg_temp.hata('yanlış anahtar', $q$select ogr_satranc_bulmaca('yok','{"al-1":true}')$q$, 'Oturumun bitmiş');
select pg_temp.hata('dizi kabul edilmez', $q$select ogr_satranc_bulmaca('jeton1','["al-1"]')$q$, 'okunamadı');
select pg_temp.hata('aşırı büyük kayıt', $q$select ogr_satranc_bulmaca('jeton1',(select jsonb_object_agg('al-'||i,'x'||repeat('y',100)) from generate_series(1,400) i))$q$, 'okunamadı');
select pg_temp.hata('girişsiz personel listesi yok', 'select ogt_satranc_bulmaca()', 'permission denied');
select pg_temp.hata('tablo kapalı (anon)', 'select 1 from satranc_bulmacalari', 'permission denied');
select ogr_satranc_bulmaca('jeton3',(select jsonb_object_agg(k||'-'||i,true) from generate_series(1,250) i, unnest(array['aa','bb']) k));
select ogr_satranc_bulmaca('jeton3',(select jsonb_object_agg(k||'-'||i,true) from generate_series(1,250) i, unnest(array['cc','dd']) k));
select pg_temp.ol('kişi başına üst sınır 600', (select count(*) from jsonb_object_keys(ogr_satranc_bulmaca('jeton3'))) = 600);

select pg_temp.kim('03');
select pg_temp.hata('tablo kapalı (personel)', 'select 1 from satranc_bulmacalari', 'permission denied');
select pg_temp.ol('öğretmen kendi şubesini görür', (select count(*) = 1 and bool_and(x->>'sube' = 'Deneme 1' and x->'ogrenciler'->0->>'ad' is not null and (x->>'baslamayan')::int = 1 and jsonb_array_length(x->'ogrenciler') = 2) from jsonb_array_elements(ogt_satranc_bulmaca()) x));
select pg_temp.ol('basamak sayıları', (select o->'basamak' = '{"al":1,"catal":1,"mat1":1}' and (o->>'n')::int = 3 and (o->>'yardimsiz')::int = 2 from jsonb_array_elements(ogt_satranc_bulmaca()->0->'ogrenciler') o where o->>'ad' like 'Çınar%'));
select pg_temp.kim('08'); select pg_temp.ol('zümre başkanı görür', jsonb_array_length(ogt_satranc_bulmaca()) = 1);
select pg_temp.kim('04'); select pg_temp.ol('başka kurumun öğretmeni görmez', ogt_satranc_bulmaca() = '[]');
reset role;
update ogrenciler set aktif = false where ad_soyad = 'Çınar Deneme';
select pg_temp.kim('03'); select pg_temp.ol('ayrılan öğrenci listede yok', ogt_satranc_bulmaca()::text !~ 'Çınar'); reset role;
delete from ogrenciler where ad_soyad = 'Çınar Deneme';
select pg_temp.ol('öğrenci silinince kaydı da gider', not exists(select 1 from satranc_bulmacalari where ogrenci_id::text like '%b1'));
\pset format unaligned
\pset tuples_only on
select 'KUSUR: '||ad from sonuc where not ok;
select count(*) filter (where ok)||' / '||count(*)||' geçti' from sonuc;
do $$ begin if exists(select 1 from sonuc where not ok) then raise exception 'kusur var'; end if; end $$;
rollback;
