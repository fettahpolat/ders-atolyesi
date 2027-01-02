-- Tahta kurasında kimler çıkar (98, MIMARI 6.4.1). Önce kur.sh. Her şey geri alınır:  psql -X -h /tmp -p 5499 -U postgres -d deneme -v ON_ERROR_STOP=1 -f kura.sql
-- 03 öğretmen, şubesi a1 (öğrenci b1-b3) ve a3 (programda yok, öğrenci b8); 04 başka öğretmen. Saatler now() etrafında; gece yarısına yakınken atlanır.
\set ON_ERROR_STOP 1
select (now() at time zone 'Europe/Istanbul')::time not between '03:00' and '21:00' as gece \gset
\if :gece
\echo Gece yarısına yakın: kura denemesi atlandı.
\quit
\endif
begin;
create temp table sonuc(ad text, ok boolean); grant all on sonuc to public;
create function pg_temp.kim(u text) returns void language plpgsql as $$ begin execute 'reset role'; if u = 'anon' then perform set_config('t.uid','',false); execute 'set role anon'; else perform set_config('t.uid','00000000-0000-4000-8000-0000000000'||u,false); execute 'set role authenticated'; end if; end $$;
create function pg_temp.hata(ad text, q text, re text) returns void language plpgsql as $$ begin execute q; insert into sonuc values(ad,false); exception when others then insert into sonuc values(ad||' ['||left(sqlerrm,70)||']', sqlerrm ~ re); end $$;
create function pg_temp.ol(ad text, k boolean) returns void language sql as $$ insert into sonuc values(ad,coalesce(k,false)) $$;
create function pg_temp.id(n text) returns uuid language sql as $$ select ('00000000-0000-4000-8000-0000000000'||n)::uuid $$;
create function pg_temp.d(dk int) returns time language sql as $$ select (now() at time zone 'Europe/Istanbul' + make_interval(mins=>dk))::time $$;
-- a1'in tek dersi: şu andan p_bas ve p_bit dakika sonra (eksi: önce)
create function pg_temp.ders(p_bas int, p_bit int) returns void language sql as $$ insert into program_dersleri(id,gun_id,bas,bit,ad,sube_id) values(pg_temp.id('d1'),pg_temp.id('f1'),pg_temp.d(p_bas),pg_temp.d(p_bit),'x',pg_temp.id('a1')) on conflict (id) do update set bas=excluded.bas,bit=excluded.bit $$;
create function pg_temp.giris(p_ogr text, p_dk int) returns void language sql as $$ insert into ogrenci_giris_yoklama(sube_id,ogrenci_id,tarih,giris_zamani) select sube_id,id,((now()+make_interval(mins=>p_dk)) at time zone 'Europe/Istanbul')::date,now()+make_interval(mins=>p_dk) from ogrenciler where id=pg_temp.id(p_ogr) on conflict (sube_id,ogrenci_id,tarih) do update set giris_zamani=excluded.giris_zamani $$;
create function pg_temp.yoklama(p_ogr text, p_durum text, p_gun int default 0, p_ders text default 'robotik-1') returns void language plpgsql as $$ declare v uuid; t date := (now() at time zone 'Europe/Istanbul')::date + p_gun; o uuid := (select id from oturumlar where kod=p_ders); begin
  select id into v from yoklamalar where sube_id=pg_temp.id('a1') and tarih=t and oturum_id=o;
  if v is null then insert into yoklamalar(sube_id,tarih,oturum_id) values(pg_temp.id('a1'),t,o) returning id into v; end if;
  delete from yoklama_kayit where yoklama_id=v and ogrenci_id=pg_temp.id(p_ogr); insert into yoklama_kayit(yoklama_id,ogrenci_id,durum) values(v,pg_temp.id(p_ogr),p_durum); end $$;
-- Kuradakiler: 'b1 b3' gibi
create function pg_temp.k(p_sube text default 'a1') returns text language sql as $$ select coalesce(string_agg(right(x->>'id',2),' ' order by x->>'id'),'-') from jsonb_array_elements(kura_havuzu(pg_temp.id(p_sube))->'ogrenciler') x $$;
grant execute on all functions in schema pg_temp to public;

insert into auth.users(id,email,raw_user_meta_data) values(pg_temp.id('04'),'k04@deneme','{"ad_soyad":"Uzak Öğretmen"}');
set session_replication_role=replica;
delete from takvim_olaylari where true; delete from donemler where true; delete from program_gunleri where true; delete from program_dersleri where true; delete from ogrenci_oturumlari where true; delete from ogrenci_nabiz where true;
delete from canli_dersler where true; delete from ogrenci_giris_yoklama where true; delete from yoklama_kayit where true; delete from yoklamalar where true;
insert into donemler(id,ad,baslangic,bitis,aktif) values(pg_temp.id('e0'),'Deneme yılı',current_date-400,current_date+800,true);
update profiller set durum='aktif',unvan='ogretmen',yetkiler=(select yetkiler from unvanlar where kod='ogretmen') where id=pg_temp.id('04');
insert into subeler(id,ders_id,ogretmen_id,ad,kurum_id) select pg_temp.id('a3'),ders_id,ogretmen_id,'Programsız',kurum_id from subeler where id=pg_temp.id('a1');
insert into ogrenciler(id,sube_id,etiket,ad_soyad,pin) values(pg_temp.id('b8'),pg_temp.id('a3'),'Ö01','Programsız Öğrenci','1008');
insert into program_gunleri(id,ogretmen_id,donem_id,kurum_id,gun) select pg_temp.id('f1'),pg_temp.id('03'),pg_temp.id('e0'),kurum_id,extract(isodow from now() at time zone 'Europe/Istanbul') from subeler where id=pg_temp.id('a1');
set session_replication_role=origin;
select pg_temp.ders(-20,40);

-- Kapılar
select pg_temp.kim('anon'); select pg_temp.hata('ziyaretçi listeyi okuyamaz',$$select kura_havuzu('00000000-0000-4000-8000-0000000000a1')$$,'permission denied'); select pg_temp.hata('ziyaretçi dersi okuyamaz','select kura_dersim()','permission denied');
select pg_temp.kim('04'); select pg_temp.ol('başka öğretmen okuyamaz',kura_havuzu(pg_temp.id('a1')) is null); select pg_temp.ol('başka öğretmenin o an dersi yok',kura_dersim() is null);
select pg_temp.kim('03'); select pg_temp.hata('iç işlev kapalı','select * from sube_dersleri_gun(null,current_date)','permission denied');
select pg_temp.ol('o an dersi olan şube bulunur',kura_dersim()->>'sube_id' = pg_temp.id('a1')::text);

-- Kimse yokken ad çıkmaz; önceki yoklama ve önceki giriş hiçbir zaman sayılmaz
select pg_temp.ol('giriş de yoklama da yok: boş, mevcut 3',pg_temp.k()='-' and kura_havuzu(pg_temp.id('a1'))->>'mevcut'='3' and (kura_havuzu(pg_temp.id('a1'))->>'derste')::boolean);
reset role; select pg_temp.yoklama('b1','var',-7), pg_temp.yoklama('b2','var',-1), pg_temp.giris('b3',-1440); select pg_temp.kim('03');
select pg_temp.ol('geçen haftanın yoklaması, dünün yoklaması ve dünkü giriş sayılmaz',pg_temp.k()='-');

-- Ders saatinde giriş
reset role; select pg_temp.giris('b1',-10), pg_temp.giris('b2',-90), pg_temp.giris('b3',-30); select pg_temp.kim('03');
select pg_temp.ol('derste ve 10 dk önce giren çıkar, sabah evden giren çıkmaz',pg_temp.k()='b1 b3');

-- Bugünün yoklaması öğretmenin sözüdür
reset role; select pg_temp.yoklama('b1','yok'), pg_temp.yoklama('b2','gec'); select pg_temp.kim('03');
select pg_temp.ol('yok işaretlenen giriş yapmış olsa da çıkmaz, girmeden gelen çıkar',pg_temp.k()='b2 b3');
reset role; select pg_temp.yoklama('b1','var',0,'robotik-2'), pg_temp.yoklama('b3','izinli'); select pg_temp.kim('03');
select pg_temp.ol('aynı gün ikinci kayıtta gelen çıkar, izinli çıkmaz',pg_temp.k()='b1 b2');
reset role; update ogrenciler set aktif=false where id=pg_temp.id('b2'); select pg_temp.kim('03'); select pg_temp.ol('ayrılan öğrenci çıkmaz',pg_temp.k()='b1');
reset role; update ogrenciler set aktif=true where id=pg_temp.id('b2'); delete from yoklama_kayit where true; delete from yoklamalar where true;

-- Ders saati dışında
select pg_temp.ders(-120,-30); select pg_temp.kim('03');
select pg_temp.ol('ders bitince giriş sayılmaz',pg_temp.k()='-' and not (kura_havuzu(pg_temp.id('a1'))->>'derste')::boolean and kura_dersim() is null);
reset role; select pg_temp.yoklama('b2','var'); select pg_temp.kim('03'); select pg_temp.ol('ders saati dışında da bugünün yoklaması geçer',pg_temp.k()='b2');
reset role; delete from yoklama_kayit where true; delete from yoklamalar where true;
select pg_temp.ders(60,120); select pg_temp.kim('03'); select pg_temp.ol('ders başlamadan giriş sayılmaz',pg_temp.k()='-');
-- Tatil: program dersi olsa da o gün ders yoktur
reset role; select pg_temp.ders(-20,40); select pg_temp.kim('03'); select pg_temp.ol('(tatilden önce giren derstedir)',pg_temp.k() like '%b1%');
reset role; insert into takvim_olaylari(ad,baslangic,bitis) select 'Deneme tatili',d,d from (select (now() at time zone 'Europe/Istanbul')::date d) x; select pg_temp.kim('03');
select pg_temp.ol('tatil günü ders saati sayılmaz',pg_temp.k()='-' and kura_dersim() is null); reset role; delete from takvim_olaylari where true;

-- Canlı ders programdaki saatte değilse: katılan ve o an sitede olan
select pg_temp.ders(-300,-240); delete from ogrenci_giris_yoklama where true;
select pg_temp.kim('03'); create temp table c as select (ogt_canli_baslat(pg_temp.id('a1'),'robotik-1',0)->>'id')::uuid id; select pg_temp.ol('canlı derste kimse yok: boş',pg_temp.k()='-' and (kura_havuzu(pg_temp.id('a1'))->>'derste')::boolean);
reset role; insert into canli_katilim(ders_id,ogrenci_id,durum) select id,pg_temp.id('b1'),'katildi' from c;
insert into ogrenci_oturumlari(anahtar,ogrenci_id) values('kj3',pg_temp.id('b3')),('kj8',pg_temp.id('b8')); select ogr_nabiz('kj3'), ogr_nabiz('kj8'); select pg_temp.kim('03');
select pg_temp.ol('canlı derse katılan ve sitede olan çıkar',pg_temp.k()='b1 b3');
-- Programda olmayan şube
select pg_temp.ol('programda olmayan şubede o an sitede olan çıkar',pg_temp.k('a3')='b8');
reset role; update ogrenci_nabiz set son=now()-interval '10 minutes' where true; select pg_temp.kim('03'); select pg_temp.ol('siteden ayrılınca çıkmaz',pg_temp.k('a3')='-');

reset role;
select case when ok then 'geçti' else 'KALDI' end s, ad from sonuc;
select case when bool_and(ok) then 'HEPSİ GEÇTİ' else 'HATA VAR' end from sonuc;
do $$ begin if exists (select 1 from sonuc where not ok) then raise exception 'Kura denemesi geçmedi'; end if; end $$;
rollback;
