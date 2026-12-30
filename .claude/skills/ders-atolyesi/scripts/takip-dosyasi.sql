-- Kurumların ders takip Excel'i: kim yazar, kim okur (6.83). Önce kur.sh. Her şey geri alınır:  psql -X -h /tmp -p 5499 -U postgres -d deneme -f takip-dosyasi.sql
-- 03 şubenin öğretmeni, 04 başka kurumun öğretmeni, 05 tam yetkisi olmayan zümre başkanı, 09 başka zümrenin başkanı
\set ON_ERROR_STOP 1
begin;
create temp table sonuc(ad text, ok boolean); grant all on sonuc to public;
create function pg_temp.kim(u text) returns void language plpgsql as $$ begin execute 'reset role'; if u = 'anon' then perform set_config('t.uid','',false); execute 'set role anon'; else perform set_config('t.uid','00000000-0000-4000-8000-0000000000'||u,false); execute 'set role authenticated'; end if; end $$;
create function pg_temp.hata(ad text, q text, re text) returns void language plpgsql as $$ begin execute q; insert into sonuc values(ad,false); exception when others then insert into sonuc values(ad||' ['||left(sqlerrm,70)||']', sqlerrm ~ re); end $$;
create function pg_temp.ol(ad text, k boolean) returns void language sql as $$ insert into sonuc values(ad,coalesce(k,false)) $$;
insert into auth.users(id,email,raw_user_meta_data) select ('00000000-0000-4000-8000-0000000000'||n)::uuid,'k'||n||'@deneme',jsonb_build_object('ad_soyad',ad) from (values('04','Uzak Öğretmen'),('05','Sade Başkan')) k(n,ad);
set session_replication_role=replica;
insert into kurumlar(id,ad) values('00000000-0000-4000-8000-0000000000c2','Uzak Kurum');
update profiller set durum='aktif',unvan='ogretmen',yetkiler=(select yetkiler from unvanlar where kod='ogretmen'),zumre_id=(select zumre_id from dersler where kod='robotik') where id::text ~ '0[45]$';
update profiller set unvan='zumre_baskani',yetkiler=(select yetkiler from unvanlar where kod='zumre_baskani') where id::text like '%05';
insert into kurum_uyeleri(kisi_id,kurum_id,gorev) values('00000000-0000-4000-8000-000000000004','00000000-0000-4000-8000-0000000000c2','ogretmen');
insert into subeler(id,ders_id,ogretmen_id,ad,kurum_id) select '00000000-0000-4000-8000-0000000000a9',id,'00000000-0000-4000-8000-000000000004','Uzak 1','00000000-0000-4000-8000-0000000000c2' from dersler where kod='robotik';
set session_replication_role=origin;
create temp table s(k text primary key,v uuid); grant all on s to public;
insert into s select 'kurum',id from kurumlar where ad='Deneme Bilgi Evi'; insert into s select 'zumre',zumre_id from dersler where kod='robotik'; insert into s select 'baska',id from zumreler where ad='Başka Zümre';
create function pg_temp.s(a text) returns uuid language sql as $$ select v from s where k=a $$;
\set A1 '''00000000-0000-4000-8000-0000000000a1'''
\set C2 '''00000000-0000-4000-8000-0000000000c2'''

select pg_temp.kim('05');
select pg_temp.ol('başkan bütün açık kurumları görür, bağlantı boş', (select count(*) >= 2 and bool_and(x->>'url' is null) from jsonb_array_elements(takip_dosyasi_listesi(pg_temp.s('zumre'))) x));
select takip_dosyasi_kaydet(pg_temp.s('zumre'), pg_temp.s('kurum'), '  https://docs.google.com/spreadsheets/d/deneme-1/edit?usp=sharing#gid=0 ');
select takip_dosyasi_kaydet(pg_temp.s('zumre'), :C2, 'https://drive.google.com/file/d/deneme-2/view');
select pg_temp.ol('kaydedilen bağlantı kırpılmış gelir', (select x->>'url' = 'https://docs.google.com/spreadsheets/d/deneme-1/edit?usp=sharing#gid=0' from jsonb_array_elements(takip_dosyasi_listesi(pg_temp.s('zumre'))) x where x->>'ad'='Deneme Bilgi Evi'));
select pg_temp.hata('başka site reddedilir', format('select takip_dosyasi_kaydet(%L,%L,%L)', pg_temp.s('zumre'), pg_temp.s('kurum'), 'https://ornek.com/a'), 'Google Drive');
select pg_temp.hata('benzer adres reddedilir', format('select takip_dosyasi_kaydet(%L,%L,%L)', pg_temp.s('zumre'), pg_temp.s('kurum'), 'https://docs.google.com.ornek.com/a'), 'Google Drive');
select pg_temp.hata('betik adresi reddedilir', format('select takip_dosyasi_kaydet(%L,%L,%L)', pg_temp.s('zumre'), pg_temp.s('kurum'), 'javascript:alert(1)//https://docs.google.com/a'), 'Google Drive');
select pg_temp.hata('satır sonu ve ikinci adres reddedilir', format('select takip_dosyasi_kaydet(%L,%L,%L)', pg_temp.s('zumre'), pg_temp.s('kurum'), E'https://docs.google.com/a\nhttps://ornek.com'), 'Google Drive');
select pg_temp.hata('başkan başka zümreye yazamaz', format('select takip_dosyasi_kaydet(%L,%L,%L)', pg_temp.s('baska'), pg_temp.s('kurum'), 'https://docs.google.com/a'), 'zümre başkanı');
select pg_temp.ol('zümresinin şubesinin bağlantısını okur', sube_takip_dosyasi(:A1) like '%deneme-1%');

select pg_temp.kim('03');
select pg_temp.ol('öğretmen kendi şubesinin kurumundaki bağlantıyı okur', sube_takip_dosyasi(:A1) like '%deneme-1%');
select pg_temp.ol('öğretmen başka öğretmenin şubesininkini okuyamaz', sube_takip_dosyasi('00000000-0000-4000-8000-0000000000a9') is null);
select pg_temp.hata('öğretmen yazamaz', format('select takip_dosyasi_kaydet(%L,%L,%L)', pg_temp.s('zumre'), pg_temp.s('kurum'), 'https://docs.google.com/a'), 'zümre başkanı');
select pg_temp.hata('öğretmen listeyi göremez', format('select takip_dosyasi_listesi(%L)', pg_temp.s('zumre')), 'zümre başkanı');
select pg_temp.hata('tabloya doğrudan erişim yok', 'select * from zumre_takip_dosyalari', 'permission denied');
select pg_temp.kim('04');
select pg_temp.ol('öbür kurumun öğretmenine kendi kurumununki gelir', sube_takip_dosyasi('00000000-0000-4000-8000-0000000000a9') like '%deneme-2%');
select pg_temp.kim('09');
select pg_temp.hata('başka zümrenin başkanı yazamaz', format('select takip_dosyasi_kaydet(%L,%L,%L)', pg_temp.s('zumre'), pg_temp.s('kurum'), 'https://docs.google.com/a'), 'zümre başkanı');
select pg_temp.ol('başka zümrenin başkanı okuyamaz', sube_takip_dosyasi(:A1) is null);
select pg_temp.kim('anon');
select pg_temp.hata('girişsiz okunamaz', format('select sube_takip_dosyasi(%L)', '00000000-0000-4000-8000-0000000000a1'), 'permission denied');

reset role; update profiller set durum='beklemede' where id::text like '%03'; select pg_temp.kim('03');
select pg_temp.ol('onayı kalkan öğretmen okuyamaz', sube_takip_dosyasi(:A1) is null);
select pg_temp.kim('05');
select takip_dosyasi_kaydet(pg_temp.s('zumre'), pg_temp.s('kurum'), '');
select pg_temp.ol('boş kaydedilince bağlantı kalkar', sube_takip_dosyasi(:A1) is null);
reset role;
select case when ok then '  ✓ ' else '  ✗ ' end || ad from sonuc;
select case when bool_and(ok) then 'HEPSİ GEÇTİ ' || count(*) else 'TUTMAYAN VAR' end from sonuc;
do $$ begin if exists (select 1 from sonuc where not ok) then raise exception 'denetim tutmadı'; end if; end $$;
rollback;
