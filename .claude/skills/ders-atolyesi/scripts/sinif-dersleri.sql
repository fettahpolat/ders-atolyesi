-- Bir sınıf birden çok derse girer (73, MIMARI 6.68). Önce kur.sh. Her şey geri alınır:
--   psql -X -h /tmp -p 5499 -U postgres -d deneme -f .claude/skills/ders-atolyesi/scripts/sinif-dersleri.sql
-- 03 öğretmen (robotik + dijital onaylı), 08 tam yetkili, 07 hiçbir kurumda olmayan öğretmen; şube a1 "Deneme 1", öğrenci Ö01-Ö03.
\set ON_ERROR_STOP 1
begin;
create temp table sonuc(ad text, ok boolean); grant all on sonuc to public;
create function pg_temp.kim(u text) returns void language plpgsql as $$ begin execute 'reset role'; if u in ('anon') then perform set_config('t.uid','',false); execute 'set role anon'; else perform set_config('t.uid','00000000-0000-4000-8000-0000000000'||u,false); execute 'set role authenticated'; end if; end $$;
create function pg_temp.hata(ad text, q text, re text) returns void language plpgsql as $$ begin execute q; insert into sonuc values(ad,false); exception when others then insert into sonuc values(ad||' ['||left(sqlerrm,70)||']', sqlerrm ~ re); end $$;
create function pg_temp.ol(ad text, k boolean) returns void language sql as $$ insert into sonuc values(ad,coalesce(k,false)) $$;
-- Sınıfın her şubesindeki aktif öğrenciler: kod|ad|pin, şube adıyla değil kimliğiyle
create function pg_temp.liste(s uuid) returns text language sql security definer as $$
  select coalesce(string_agg(etiket||'|'||coalesce(ad_soyad,'')||'|'||coalesce(pin,''), ',' order by etiket),'') from public.ogrenciler where sube_id=s and aktif $$;
-- Rolden bağımsız sayım (öğretmen boş şubeyi göremez)
create function pg_temp.say(q text) returns bigint language plpgsql security definer as $$ declare n bigint; begin execute q into n; return n; end $$;
insert into auth.users(id,email,raw_user_meta_data) values('00000000-0000-4000-8000-000000000007','k07@deneme','{"ad_soyad":"Dış Öğretmen"}');
set session_replication_role=replica;
update profiller set durum='aktif',unvan='ogretmen',yetkiler=(select yetkiler from unvanlar where kod='ogretmen') where id::text like '%07';
insert into ogretmen_ders(ogretmen_id,ders_id,durum) select '00000000-0000-4000-8000-000000000003',id,'onaylandi' from dersler where kod='dijital' on conflict do nothing;
insert into kurumlar(id,ad) values('00000000-0000-4000-8000-0000000000c3','Öteki Kurum');
set session_replication_role=origin;
create temp table s(k text primary key,v text); grant all on s to public;
insert into s select 'kurum',id::text from kurumlar where ad='Deneme Bilgi Evi'; insert into s select 'robotik',id::text from dersler where kod='robotik'; insert into s select 'dijital',id::text from dersler where kod='dijital';
insert into s values('a1','00000000-0000-4000-8000-0000000000a1');
create function pg_temp.s(a text) returns uuid language sql as $$ select v::uuid from s where k=a $$;
insert into s select 'once_toplam',(select count(*) from ogrenciler)::text;

-- 1. Kurum yetkilisi aynı adla yeni şube açar: liste gelir
select pg_temp.kim('08');
insert into s select 'b',kurum_sube_kaydet(null,pg_temp.s('kurum'),'  deneme 1 ')::text;
select pg_temp.ol('yeni ders şubesine 3 öğrenci aynı kod ve PIN ile geldi',pg_temp.liste(pg_temp.s('b'))=pg_temp.liste(pg_temp.s('a1')) and pg_temp.liste(pg_temp.s('a1'))<>'');
select pg_temp.ol('yeni şubenin kendi sınıf kodu var',(select sinif_kodu from subeler where id=pg_temp.s('b')) is not null and (select sinif_kodu from subeler where id=pg_temp.s('b'))<>'DENE01');
insert into s select 'oteki',kurum_sube_kaydet(null,'00000000-0000-4000-8000-0000000000c3','Deneme 1')::text;
select pg_temp.ol('başka kurumda aynı ad sınıf sayılmaz',pg_temp.liste(pg_temp.s('oteki'))='');

-- 2. Aynı sınıfa aynı ders iki kez verilmez
select pg_temp.kim('03');
select pg_temp.hata('öğretmen boş şubeyi aynı dersle alamaz',$$select ogretmen_sube_al(pg_temp.s('b'),pg_temp.s('robotik'))$$,'zaten var');
select pg_temp.ol('reddedilen alma şubeyi değiştirmedi',pg_temp.say($$select count(*) from subeler where id='$$||pg_temp.s('b')||$$' and ders_id is null and ogretmen_id is null$$)=1);

-- 3. Öğretmen isteğiyle aynı sınıfa yeni ders: onayda liste gelir
insert into s select 'e1',sube_ekle_iste(pg_temp.s('kurum'),pg_temp.s('dijital'),'Deneme 1')->>'id';
select pg_temp.kim('08');
select sube_istek_karar(pg_temp.s('e1'),true);
reset role;
insert into s select 'c',(select sube_id::text from sube_istekleri where id=pg_temp.s('e1'));
select pg_temp.ol('onaylanan istekle açılan şubeye liste geldi',pg_temp.s('c') is not null and pg_temp.liste(pg_temp.s('c'))=pg_temp.liste(pg_temp.s('a1')));
select pg_temp.kim('03');
select pg_temp.hata('boş şubeyi artık dijitalle de alamaz',$$select ogretmen_sube_al(pg_temp.s('b'),pg_temp.s('dijital'))$$,'zaten var');
select pg_temp.hata('aynı adı yeni istekle aynı derse isteyemez',$$select sube_ekle_iste(pg_temp.s('kurum'),pg_temp.s('robotik'),'DENEME 1')$$,'zaten var');

-- 4. Liste ortak kalır
insert into ogrenciler(sube_id,etiket,ad_soyad,pin) values(pg_temp.s('a1'),'Ö04','Yeni Öğrenci','4444');
select pg_temp.ol('eklenen öğrenci sınıfın bütün şubelerinde',pg_temp.liste(pg_temp.s('b'))=pg_temp.liste(pg_temp.s('a1')) and pg_temp.liste(pg_temp.s('c')) like '%Ö04|Yeni Öğrenci|4444%');
update ogrenciler set pin='9999', ad_soyad='Çınar Değişti' where sube_id=pg_temp.s('a1') and etiket='Ö01';
select pg_temp.ol('PIN ve ad değişikliği diğer şubelere geçti',pg_temp.liste(pg_temp.s('c')) like 'Ö01|Çınar Değişti|9999%' and pg_temp.liste(pg_temp.s('b')) like 'Ö01|Çınar Değişti|9999%');
update ogrenciler set etiket='Ö09' where sube_id=pg_temp.s('c') and etiket='Ö02';
select pg_temp.ol('kod değişikliği diğer şubelere geçti',pg_temp.say($$select count(*) from ogrenciler where etiket='Ö09'$$)=3);
update ogrenciler set aktif=false where sube_id=pg_temp.s('c') and etiket='Ö03';
select pg_temp.ol('bir dersten çıkarmak yalnız o dersi etkiler',pg_temp.say($$select count(*) from ogrenciler where etiket='Ö03' and aktif$$)=2 and pg_temp.liste(pg_temp.s('c')) not like '%Ö03%');
select pg_temp.kim('08');
delete from ogrenciler where sube_id=pg_temp.s('b') and etiket='Ö04';
select pg_temp.ol('yetkili boş şubeden öğrenciyi sildi',pg_temp.liste(pg_temp.s('b')) not like '%Ö04%');
select pg_temp.kim('03');
select pg_temp.ol('bir dersten silmek diğerlerinde kaydı bırakır',pg_temp.say($$select count(*) from ogrenciler where etiket='Ö04'$$)=2);
select pg_temp.ol('hesap bilgileri kopyalanmaz',pg_temp.say($$select count(*) from ogrenci_hesaplari h join ogrenciler o on o.id=h.ogrenci_id where o.sube_id in ('$$||pg_temp.s('b')||$$','$$||pg_temp.s('c')||$$')$$)=0);

-- 5. Sınıfın diğer dersleri
select pg_temp.ol('öğretmen kendi şubesinde 2 kardeş görür',jsonb_array_length(sinif_dersleri(pg_temp.s('a1')))=2);
select pg_temp.ol('kendi şubesinin kimliği döner, boş şubeninki dönmez',(select count(*) from jsonb_array_elements(sinif_dersleri(pg_temp.s('a1'))) e where e->>'sube_id' is not null)=1);
select pg_temp.kim('07');
select pg_temp.hata('dış öğretmen sınıfı göremez',$$select sinif_dersleri(pg_temp.s('a1'))$$,'yetkin yok');
select pg_temp.hata('dış öğretmen kardeş işlevini çağıramaz',$$select * from sinif_kardesleri(pg_temp.s('a1'))$$,'permission denied');
select pg_temp.kim('anon');
select pg_temp.hata('ziyaretçi sınıfı göremez',$$select sinif_dersleri(pg_temp.s('a1'))$$,'permission denied');
select pg_temp.kim('08');
select pg_temp.ol('yetkili bütün kardeşlerin kimliğini görür',(select count(*) from jsonb_array_elements(sinif_dersleri(pg_temp.s('a1'))) e where e->>'sube_id' is not null)=2);

-- 6. Arşivdeki şube sınıftan sayılmaz
reset role;
select sube_arsivle(pg_temp.s('c'),'00000000-0000-4000-8000-000000000003');
select pg_temp.kim('03');
insert into ogrenciler(sube_id,etiket,ad_soyad,pin) values(pg_temp.s('a1'),'Ö05','Arşiv Denemesi','5555');
select pg_temp.ol('arşivdeki şubeye öğrenci eklenmez',pg_temp.liste(pg_temp.s('c')) not like '%Ö05%' and pg_temp.liste(pg_temp.s('b')) like '%Ö05%');
select pg_temp.ol('arşivdeki şube sınıfta görünmez',jsonb_array_length(sinif_dersleri(pg_temp.s('a1')))=1);

reset role;
select case when bool_and(ok) then 'HEPSİ GEÇTİ ('||count(*)||')' else 'KALAN: '||string_agg(ad, ' | ') filter (where not ok) end from sonuc;
select ad, ok from sonuc where not ok;
rollback;
