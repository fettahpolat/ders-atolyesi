-- Ders zili: izin, saat ve takvim denetimleri (6.65). Önce kur.sh. Her şey geri alınır:  psql -X -h /tmp -p 5499 -U postgres -d deneme -f ders-zili.sql
-- 03 öğretmen, 04 başka öğretmen; öğrenci jeton1 "Deneme 1" (a1) şubesinde, jeton9 04'ün şubesinde (a9)
\set ON_ERROR_STOP 1
begin;
create temp table sonuc(ad text, ok boolean); grant all on sonuc to public;
create function pg_temp.kim(u text) returns void language plpgsql as $$ begin execute 'reset role'; if u in ('anon') then perform set_config('t.uid','',false); execute 'set role anon'; else perform set_config('t.uid','00000000-0000-4000-8000-0000000000'||u,false); execute 'set role authenticated'; end if; end $$;
create function pg_temp.hata(ad text, q text, re text) returns void language plpgsql as $$ begin execute q; insert into sonuc values(ad,false); exception when others then insert into sonuc values(ad||' ['||left(sqlerrm,70)||']', sqlerrm ~ re); end $$;
create function pg_temp.ol(ad text, k boolean) returns void language sql as $$ insert into sonuc values(ad,coalesce(k,false)) $$;
create function pg_temp.id(n text) returns uuid language sql as $$ select ('00000000-0000-4000-8000-0000000000'||n)::uuid $$;
insert into auth.users(id,email,raw_user_meta_data) values(pg_temp.id('04'),'k04@deneme','{"ad_soyad":"Uzak Öğretmen"}');
set session_replication_role=replica;
-- Takvim denemeden denemeye değişmesin: tek yıl, tatil yok. 2027-03-03 çarşamba.
delete from takvim_olaylari; delete from donemler;
insert into donemler(id,ad,baslangic,bitis,aktif) values(pg_temp.id('e0'),'Deneme yılı',current_date-400,current_date+800,true);
insert into kurumlar(id,ad) values(pg_temp.id('c2'),'Uzak Kurum');
update profiller set durum='aktif',unvan='ogretmen',yetkiler=(select yetkiler from unvanlar where kod='ogretmen') where id=pg_temp.id('04');
insert into subeler(id,ders_id,ogretmen_id,ad,kurum_id,sinif_kodu) values(pg_temp.id('a9'),(select id from dersler where kod='robotik'),pg_temp.id('04'),'Uzak şube',pg_temp.id('c2'),'DENE09');
insert into ogrenciler(id,sube_id,etiket,ad_soyad,pin) values(pg_temp.id('b9'),pg_temp.id('a9'),'Ö09','Uzak Öğrenci','1009');
insert into ogrenci_oturumlari(anahtar,ogrenci_id) values('jeton9',pg_temp.id('b9'));
insert into program_gunleri(id,ogretmen_id,donem_id,kurum_id,gun) select pg_temp.id(i),pg_temp.id('03'),pg_temp.id('e0'),k.id,g from (values('f1',3),('f2',4)) x(i,g), kurumlar k where k.ad='Deneme Bilgi Evi';
insert into program_dersleri(id,gun_id,bas,bit,ad,sube_id) values
 (pg_temp.id('d1'),pg_temp.id('f1'),'15:45','17:50','x',pg_temp.id('a1')), (pg_temp.id('d2'),pg_temp.id('f1'),'17:55','18:30','Kulüp',null),
 (pg_temp.id('d3'),pg_temp.id('f1'),'20:00','20:40','Geç ders',null), (pg_temp.id('d4'),pg_temp.id('f2'),'09:00','10:00','Perşembe dersi',null);
set session_replication_role=origin;
create function pg_temp.g(gun date) returns text language sql as $$ select coalesce(string_agg(ad||case when neden is null then '' else ' ('||neden||')' end,', ' order by bas),'-') from zil_gunluk(pg_temp.id('03'),gun) $$;

-- Kapılar
select pg_temp.kim('anon');
select pg_temp.hata('ziyaretçi öğretmen zilini okuyamaz','select ders_zilim()','permission denied');
select pg_temp.hata('ziyaretçi ayar yazamaz',$$select ders_zili_kaydet(true,true,true,'can','can',50)$$,'permission denied');
select pg_temp.hata('ziyaretçi ders ayarı yazamaz',$$select ders_zili_ders(null,true)$$,'permission denied');
select pg_temp.hata('ziyaretçi iç işlevi çağıramaz',$$select zil_satirlari(null,current_date)$$,'permission denied');
select pg_temp.hata('ziyaretçi ayar tablosunu okuyamaz','select * from zil_ayar','permission denied');
select pg_temp.ol('uydurma jeton boş döner',ogr_zil('yok') is null and ogr_zil(null) is null);
select pg_temp.ol('zil kapalıyken öğrenciye saat gitmez',ogr_zil('jeton1')->'bugun'='[]' and not ogr_zil('jeton1') ? 'ayar');
select pg_temp.kim('03');
select pg_temp.hata('öğretmen tabloyu doğrudan okuyamaz','select * from zil_ders','permission denied');
select pg_temp.hata('öğretmen başka öğretmenin gününü iç işlevle okuyamaz',$$select * from zil_gunluk('00000000-0000-4000-8000-000000000004',current_date)$$,'permission denied');

-- Ayar
select pg_temp.ol('başta zil kapalı, dersler açık sayılır',ders_zilim()#>>'{ayar,acik}'='false' and ders_zilim()->'dersler'='{}');
select pg_temp.ol('ayar kaydolur',(ders_zili_kaydet(true,true,false,'can','elise',250)->'ayar')='{"acik":true,"ogrenci":true,"soyle":false,"giris":"can","cikis":"elise","seviye":100}');
select pg_temp.hata('listede olmayan biçimde ses kodu',$$select ders_zili_kaydet(true,true,true,'<b>','can',50)$$,'listeden');
select pg_temp.ol('derse teneffüs yazılır, sıraya girer',ders_zili_ders(pg_temp.id('d1'),true,'[{"bas":"17:10","bit":"17:15"},{"bas":"16:40","bit":"16:50"}]')#>'{dersler,00000000-0000-4000-8000-0000000000d1,aralar}'='[{"bas":"16:40","bit":"16:50"},{"bas":"17:10","bit":"17:15"}]');
select pg_temp.hata('dersin dışında teneffüs',$$select ders_zili_ders(pg_temp.id('d1'),true,'[{"bas":"15:45","bit":"15:50"}]')$$,'dersin içinde');
select pg_temp.hata('üst üste teneffüs',$$select ders_zili_ders(pg_temp.id('d1'),true,'[{"bas":"16:40","bit":"16:50"},{"bas":"16:45","bit":"16:55"}]')$$,'üst üste');
select pg_temp.hata('ters teneffüs',$$select ders_zili_ders(pg_temp.id('d1'),true,'[{"bas":"16:50","bit":"16:40"}]')$$,'sonra olmalı');
select pg_temp.hata('bozuk saat',$$select ders_zili_ders(pg_temp.id('d1'),true,'[{"bas":"99:99","bit":"16:40"}]')$$,'saatini yaz');
select pg_temp.hata('beş teneffüs',$$select ders_zili_ders(pg_temp.id('d1'),true,'[1,2,3,4,5]')$$,'en çok 4');
select pg_temp.hata('dizi olmayan',$$select ders_zili_ders(pg_temp.id('d1'),true,'{}')$$,'okunamadı');
select pg_temp.kim('04');
select pg_temp.hata('başka öğretmenin dersine yazamaz',$$select ders_zili_ders(pg_temp.id('d1'),false)$$,'bulunamadı');
select pg_temp.ol('başka öğretmenin ayarını görmez',ders_zilim()#>>'{ayar,acik}'='false' and ders_zilim()->'bugun'='[]' and ders_zilim()->'dersler'='{}');

-- Saatler: sunucu saati, İstanbul, milisaniye
reset role;
select pg_temp.ol('15.45 İstanbul = 12.45 UTC',zil_ms('2027-03-03','15:45')=(extract(epoch from timestamptz '2027-03-03 12:45+00')*1000)::bigint);
select pg_temp.ol('sunucu saati gerçek saat',abs((select x from (select set_config('t.uid','00000000-0000-4000-8000-000000000003',false), (ders_zilim()->>'simdi')::numeric x) q)-extract(epoch from clock_timestamp())*1000)<5000);
select pg_temp.ol('iki ders arası teneffüs bulunur',(zil_satirlari(pg_temp.id('03'),'2027-03-03')#>>'{0,sonraki}')::bigint=zil_ms('2027-03-03','17:55'));
select pg_temp.ol('uzun boşluk teneffüs sayılmaz',zil_satirlari(pg_temp.id('03'),'2027-03-03')#>'{1,sonraki}'='null');
select pg_temp.ol('ders içi teneffüs satırda',jsonb_array_length(zil_satirlari(pg_temp.id('03'),'2027-03-03')#>'{0,aralar}')=2);
select pg_temp.ol('öğrenci satırı yalnız kendi şubesi',jsonb_array_length(zil_satirlari(pg_temp.id('03'),'2027-03-03',pg_temp.id('a1')))=1);
update program_dersleri set bit='17:00' where id=pg_temp.id('d1');
select pg_temp.ol('ders kısalınca dışarıda kalan teneffüs düşer',jsonb_array_length(zil_satirlari(pg_temp.id('03'),'2027-03-03')#>'{0,aralar}')=1);
-- Takvim
select pg_temp.ol('yalnız o günün dersleri',pg_temp.g('2027-03-03')='Deneme 1, Kulüp, Geç ders' and pg_temp.g('2027-03-04')='Perşembe dersi' and pg_temp.g('2027-03-05')='-');
insert into takvim_olaylari(baslangic,bitis,tur,ad) values('2027-03-10','2027-03-11','resmi_tatil','Bayram');
insert into takvim_olaylari(baslangic,bitis,tur,ad,sube_id) values('2027-03-17','2027-03-17','diger','Gezi',pg_temp.id('a1'));
insert into takvim_olaylari(baslangic,bitis,tur,ad,kurum_id) values('2027-03-24','2027-03-24','hava','Kar',pg_temp.id('c2'));
insert into takvim_olaylari(baslangic,bitis,tur,ad,ders_yok,ders_var,yerine_gun) values('2027-03-27','2027-03-27','diger','Telafi',false,true,4),('2027-03-11','2027-03-11','diger','Telafi',false,true,3);
select pg_temp.ol('tatilde zil yok, nedeni yazar',pg_temp.g('2027-03-10')='Deneme 1 (Bayram), Kulüp (Bayram), Geç ders (Bayram)' and zil_satirlari(pg_temp.id('03'),'2027-03-10')='[]');
select pg_temp.ol('şubenin iptali yalnız o dersi düşürür',pg_temp.g('2027-03-17')='Deneme 1 (Gezi), Kulüp, Geç ders');
select pg_temp.ol('başka kurumun tatili etkilemez',pg_temp.g('2027-03-24')='Deneme 1, Kulüp, Geç ders');
select pg_temp.ol('telafi günü perşembe programı çalar',pg_temp.g('2027-03-27')='Perşembe dersi');
select pg_temp.ol('tatile denk gelen telafide ders var',pg_temp.g('2027-03-11') ~ '^Perşembe dersi \(Bayram\), Deneme 1, Kulüp');
select pg_temp.ol('yıl bitince zil yok',pg_temp.g(((current_date+801)+((3-extract(isodow from current_date+801)::int+7)%7)))='-');

-- Bugün: öğrenci ne görür (gece yarısına yakın çalışırsa da geçsin diye saatler sabit)
delete from takvim_olaylari; delete from program_gunleri where ogretmen_id=pg_temp.id('03');
insert into program_gunleri(id,ogretmen_id,donem_id,kurum_id,gun) select pg_temp.id('f3'),pg_temp.id('03'),pg_temp.id('e0'),k.id,extract(isodow from now() at time zone 'Europe/Istanbul') from kurumlar k where k.ad='Deneme Bilgi Evi';
insert into program_dersleri(id,gun_id,bas,bit,ad,sube_id) values(pg_temp.id('d5'),pg_temp.id('f3'),'10:00','11:00','x',pg_temp.id('a1')),(pg_temp.id('d6'),pg_temp.id('f3'),'11:10','12:00','Başka sınıf',null);
select pg_temp.kim('anon');
select pg_temp.ol('öğrenci kendi dersini ve teneffüsün sonunu görür',jsonb_array_length(ogr_zil('jeton1')->'bugun')=1 and ogr_zil('jeton1')#>'{bugun,0,sonraki}'<>'null' and ogr_zil('jeton1')#>>'{ayar,cikis}'='elise');
select pg_temp.ol('öğrenciye öğretmen adı ve başka sınıf gitmez',ogr_zil('jeton1')::text !~ '(Deneme Öğretmen|Başka sınıf|00000000)');
select pg_temp.ol('başka öğretmenin öğrencisi görmez',ogr_zil('jeton9')->'bugun'='[]');
select pg_temp.kim('03'); select ders_zili_ders(pg_temp.id('d5'),false) is null;
select pg_temp.kim('anon'); select pg_temp.ol('kapatılan ders öğrenciye kapalı gider',ogr_zil('jeton1')#>>'{bugun,0,acik}'='false');
select pg_temp.kim('03'); select ders_zili_kaydet(true,false,true,'can','can',50) is null;
select pg_temp.kim('anon'); select pg_temp.ol('öğretmen istemezse öğrencide çalmaz',ogr_zil('jeton1')->'bugun'='[]');
reset role; delete from program_dersleri where id=pg_temp.id('d5'); select pg_temp.ol('silinen dersin zil ayarı da gider',not exists(select 1 from zil_ders where ders_id=pg_temp.id('d5')));
update profiller set durum='pasif' where id=pg_temp.id('03'); select pg_temp.kim('03'); select pg_temp.hata('pasif öğretmen kullanamaz','select ders_zilim()','yetkin yok');
reset role;
\pset tuples_only on
\pset format unaligned
select 'KALDI '||ad from sonuc where not ok;
select count(*) filter (where ok)||' / '||count(*)||' denetim geçti' from sonuc;
do $$ begin if exists(select 1 from sonuc where not ok) then raise exception 'ders zili denetimi kaldı'; end if; end $$;
rollback;
