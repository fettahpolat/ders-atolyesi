-- Ders bitince oturum kapanması (6.70): iki öğretmen, iki şube. Önce kur.sh. Her şey geri alınır:  psql -X -h /tmp -p 5499 -U postgres -d deneme -f ders-sonu.sql
-- 03 öğretmen, şubesi a1 (öğrenci b1-b3); 04 başka öğretmen, şubesi a9 (öğrenci b9). Saatler now() etrafında kurulur; gece yarısına 3 saatten yakınken atlanır.
\set ON_ERROR_STOP 1
select (now() at time zone 'Europe/Istanbul')::time not between '03:00' and '21:00' as gece \gset
\if :gece
\echo Gece yarısına yakın: ders sonu denemesi atlandı.
\quit
\endif
begin;
create temp table sonuc(ad text, ok boolean); grant all on sonuc to public;
create function pg_temp.kim(u text) returns void language plpgsql as $$ begin execute 'reset role'; if u in ('anon') then perform set_config('t.uid','',false); execute 'set role anon'; else perform set_config('t.uid','00000000-0000-4000-8000-0000000000'||u,false); execute 'set role authenticated'; end if; end $$;
create function pg_temp.hata(ad text, q text, re text) returns void language plpgsql as $$ begin execute q; insert into sonuc values(ad,false); exception when others then insert into sonuc values(ad||' ['||left(sqlerrm,70)||']', sqlerrm ~ re); end $$;
create function pg_temp.ol(ad text, k boolean) returns void language sql as $$ insert into sonuc values(ad,coalesce(k,false)) $$;
create function pg_temp.id(n text) returns uuid language sql as $$ select ('00000000-0000-4000-8000-0000000000'||n)::uuid $$;
-- d(20): şu andan 20 dakika sonrası, İstanbul saati, dakikaya yuvarlı; an(20) aynı anın zaman damgası
create function pg_temp.d(dk int) returns time language sql as $$ select date_trunc('minute', now() at time zone 'Europe/Istanbul' + make_interval(mins=>dk))::time $$;
create function pg_temp.an(dk int) returns timestamptz language sql as $$ select date_trunc('minute', now()) + make_interval(mins=>dk) $$;
create function pg_temp.ders(p_id text, p_gun text, p_bas int, p_bit int, p_sube text) returns void language sql as $$ insert into program_dersleri(id,gun_id,bas,bit,ad,sube_id) values(pg_temp.id(p_id),pg_temp.id(p_gun),pg_temp.d(p_bas),pg_temp.d(p_bit),'x',pg_temp.id(p_sube)) on conflict (id) do update set bas=excluded.bas,bit=excluded.bit $$;
-- Öğrenci dk dakika önce (eksi: önce) girmiş gibi oturum açar; dönüş: kapanacağı an, şimdiden dakika olarak
create function pg_temp.giris(p_j text, p_ogr text, p_dk int default 0) returns numeric language plpgsql as $$ declare v timestamptz; begin
  insert into ogrenci_oturumlari(anahtar,ogrenci_id,olusturma,bitis) values(p_j,pg_temp.id(p_ogr),now()+make_interval(mins=>p_dk),now()+make_interval(mins=>p_dk+50)) returning bitis into v; return round(extract(epoch from v-now())/60); end $$;
create function pg_temp.kalan(p_j text) returns numeric language sql as $$ select round(extract(epoch from bitis-now())/60) from ogrenci_oturumlari where anahtar=p_j $$;

insert into auth.users(id,email,raw_user_meta_data) values(pg_temp.id('04'),'k04@deneme','{"ad_soyad":"Uzak Öğretmen"}');
set session_replication_role=replica;
delete from takvim_olaylari; delete from donemler; delete from program_gunleri; delete from ogrenci_oturumlari; delete from canli_dersler;
insert into donemler(id,ad,baslangic,bitis,aktif) values(pg_temp.id('e0'),'Deneme yılı',current_date-400,current_date+800,true);
insert into kurumlar(id,ad) values(pg_temp.id('c2'),'Uzak Kurum');
update profiller set durum='aktif',unvan='ogretmen',yetkiler=(select yetkiler from unvanlar where kod='ogretmen') where id=pg_temp.id('04');
insert into subeler(id,ders_id,ogretmen_id,ad,kurum_id,sinif_kodu) values(pg_temp.id('a9'),(select id from dersler where kod='robotik'),pg_temp.id('04'),'Uzak şube',pg_temp.id('c2'),'DENE09');
insert into ogrenciler(id,sube_id,etiket,ad_soyad,pin) values(pg_temp.id('b9'),pg_temp.id('a9'),'Ö09','Uzak Öğrenci','1009');
insert into program_gunleri(id,ogretmen_id,donem_id,kurum_id,gun) select pg_temp.id(i),pg_temp.id(o),pg_temp.id('e0'),k,extract(isodow from now() at time zone 'Europe/Istanbul')
  from (values('f1','03',(select id from kurumlar where ad='Deneme Bilgi Evi')),('f9','04',pg_temp.id('c2'))) x(i,o,k);
set session_replication_role=origin;

-- Kapılar
select pg_temp.kim('anon');
select pg_temp.hata('ziyaretçi ayarı okuyamaz','select ders_sonu_ayarim()','permission denied');
select pg_temp.hata('ziyaretçi ayarı yazamaz','select ders_sonu_kaydet(true)','permission denied');
select pg_temp.hata('ziyaretçi iç işlevi çağıramaz',$$select oturum_ders_yenile('x')$$,'permission denied');
select pg_temp.kim('03');
select pg_temp.hata('öğretmen iç işlevi çağıramaz','select * from sube_ders_sonlari(null,current_date)','permission denied');
select pg_temp.ol('başta kapalı',ders_sonu_ayarim()->>'acik'='false');
reset role;

-- İki öğretmenin dersi: 03'ünki 20, 04'ünkü 30 dakika sonra bitiyor. Ayarı yalnız 03 açar.
select pg_temp.ders('d1','f1',-60,20,'a1'), pg_temp.ders('d9','f9',-60,30,'a9');
select pg_temp.ol('ayar kapalıyken oturum 50 dakika',pg_temp.giris('t1','b1')=50 and pg_temp.giris('t9','b9')=50);
select pg_temp.kim('03'); select ders_sonu_kaydet(true) is null;
select pg_temp.ol('açınca bugünün bitişi yazar',ders_sonu_ayarim()->>'acik'='true' and jsonb_array_length(ders_sonu_ayarim()->'bugun')=1 and ders_sonu_ayarim()#>>'{bugun,0,saat}'=to_char(pg_temp.an(20) at time zone 'Europe/Istanbul','HH24.MI'));
reset role;
select pg_temp.ol('açık oturum da ders sonuna çekilir',(select bitis=pg_temp.an(20) and ders_sonu=bitis from ogrenci_oturumlari where anahtar='t1'));
select pg_temp.ol('başka öğretmenin öğrencisi etkilenmez',pg_temp.kalan('t9')=50 and pg_temp.giris('t9b','b9')=50);
select pg_temp.kim('04'); select pg_temp.ol('başka öğretmenin ayarı kapalı kalır',ders_sonu_ayarim()->>'acik'='false'); select ders_sonu_kaydet(true) is null; reset role;
select pg_temp.ol('o da açınca kendi saatinde kapanır, 03''ünki değişmez',(select bitis from ogrenci_oturumlari where anahtar='t9')=pg_temp.an(30) and (select bitis from ogrenci_oturumlari where anahtar='t1')=pg_temp.an(20));
select pg_temp.ol('zil ayarına dokunmaz',(select not acik from zil_ayar where kisi_id=pg_temp.id('03')));

-- Giriş, uzatma, nabız
select pg_temp.kim('anon');
select pg_temp.ol('nabız kalan süreyi ve ders sonunu verir',(select abs((x->>'kalan_sn')::int-(x->>'ders_sn')::int)<2 and (x->>'kalan_sn')::int between 1130 and 1200 from ogr_nabiz('t1') x));
select pg_temp.ol('ders sonunda biten oturum uzatılamaz',ogr_sure_durum('t1')->'secenekler'='[]');
select pg_temp.hata('uzatma isteği reddedilir',$$select ogr_sure_uzat('t1',10)$$,'uzatılamaz');
reset role;
select pg_temp.ders('d1','f1',-60,75,'a1'); select pg_temp.giris('t2','b2',-20);
select pg_temp.kim('anon');
select pg_temp.ol('ders sürerken uzatılır ama ders sonunu geçmez',(select x->'secenekler'='[10, 20, 40]' from ogr_sure_durum('t2') x));
select pg_temp.ol('uzatma işler',(select (x->>'kalan_sn')::int between 4190 and 4200 from (select ogr_sure_uzat('t2',40) x offset 0) q));
select pg_temp.ol('kalan boşluk kadar seçenek',(select jsonb_array_length(x->'secenekler')=1 and (x->'secenekler'->>0)::int between 4 and 5 from ogr_sure_durum('t2') x));
select pg_temp.ol('öğretmen dersi uzatınca oturum da uzar',(ogr_nabiz('t1')->>'kalan_sn')::int=3000);
reset role;
select pg_temp.kim('03'); select ders_sonu_kaydet(false) is null; reset role;
select pg_temp.ol('ayar kapanınca sınır kalkar',(select ders_sonu is null from ogrenci_oturumlari where anahtar='t2'));
select pg_temp.kim('03'); select ders_sonu_kaydet(true) is null; reset role;

-- Ders bitti: 2 dakika önce biten ders
delete from ogrenci_oturumlari; select pg_temp.ders('d1','f1',-60,-2,'a1');
select pg_temp.ol('ders bitmeden girenin oturumu kapanmış',pg_temp.giris('t1','b1',-30)<0);
select pg_temp.ol('dersten sonra giren kapanmaz',pg_temp.giris('t2','b2',0)=50);
select pg_temp.ol('onun önünde ders sonu yok',(select ders_sonu is null from ogrenci_oturumlari where anahtar='t2'));
select pg_temp.kim('anon');
select pg_temp.hata('kapanan anahtar işe yaramaz',$$select ogr_profil('t1')$$,'süresi doldu');
select pg_temp.ol('nabız nedeni söyler: ders bitti',ogr_nabiz('t1')='{"ok": false, "ders": true}');
select pg_temp.ol('dersten sonra girenin nabzı sürer',(ogr_nabiz('t2')->>'ok')::boolean and ogr_nabiz('t2')->'ders_sn'='null');
select pg_temp.ol('bilinmeyen anahtarda neden ders değil',ogr_nabiz('yok')='{"ok": false, "ders": false}');
reset role;
insert into ogrenci_oturumlari(anahtar,ogrenci_id,olusturma,bitis) values('t3',pg_temp.id('b3'),now()-interval '60 minutes',now()-interval '20 minutes');
select pg_temp.kim('anon'); select pg_temp.ol('kendi süresi önce dolmuşsa neden ders değil',ogr_nabiz('t3')->>'ders'='false'); reset role;

-- Peş peşe dersler: 10 dakika ara tek ders sayılır, 40 dakika ara ayrıdır; başka şubenin dersi sayılmaz
delete from ogrenci_oturumlari; select pg_temp.ders('d1','f1',-60,10,'a1'), pg_temp.ders('d2','f1',20,45,'a1');
select pg_temp.ol('peş peşe iki derste son ders beklenir',pg_temp.giris('t1','b1')=round(extract(epoch from pg_temp.an(45)-now())/60));
select pg_temp.ders('d2','f1',50,70,'a1');
select pg_temp.ol('uzun arada ilk ders kapatır',(pg_temp.giris('t2','b2')=round(extract(epoch from pg_temp.an(10)-now())/60)));
delete from program_dersleri where id=pg_temp.id('d2');
insert into subeler(id,ders_id,ogretmen_id,ad,kurum_id,sinif_kodu) select pg_temp.id('a2'),ders_id,ogretmen_id,'Deneme 2',kurum_id,'DENE02' from subeler where id=pg_temp.id('a1');
insert into ogrenciler(id,sube_id,etiket,ad_soyad,pin) values(pg_temp.id('b8'),pg_temp.id('a2'),'Ö08','İkinci Şube','1008') on conflict do nothing;
select pg_temp.ders('d2','f1',15,40,'a2');
select pg_temp.ol('aynı öğretmenin öteki şubesi kendi saatinde',pg_temp.giris('t3','b3')=round(extract(epoch from pg_temp.an(10)-now())/60) and pg_temp.giris('t8','b8')=round(extract(epoch from pg_temp.an(40)-now())/60));

-- Tatil ve iptal: ders yoksa kapatma yok
insert into takvim_olaylari(baslangic,bitis,tur,ad,sube_id) select g,g,'diger','Gezi',pg_temp.id('a1') from (select (now() at time zone 'Europe/Istanbul')::date g) x;
delete from ogrenci_oturumlari;
select pg_temp.ol('iptal edilen ders kapatmaz, öteki şube etkilenmez',pg_temp.giris('t1','b1')=50 and pg_temp.giris('t8','b8')<50);
delete from takvim_olaylari;

-- Canlı ders sürerken ders saati bitti: derstekini atmaz, bitince en geç 3 dakika
delete from ogrenci_oturumlari; select pg_temp.ders('d1','f1',-60,1,'a1');
select pg_temp.giris('t1','b1',-10);
insert into canli_dersler(sube_id,ogretmen_id,oturum_id) select pg_temp.id('a1'),pg_temp.id('03'),(select id from oturumlar where ders_id=(select ders_id from subeler where id=pg_temp.id('a1')) limit 1);
select pg_temp.kim('anon'); select ogr_canli('t1','katildi') is null; reset role;
select pg_temp.ol('canlı ders sürerken 3 dakika kalır',pg_temp.kalan('t1')=3);
select pg_temp.kim('anon'); select pg_temp.ol('canlı derste de uzatma yok',ogr_sure_durum('t1')->'secenekler'='[]'); reset role;
update canli_dersler set bitti=now() where sube_id=pg_temp.id('a1'); update ogrenci_oturumlari set bitis=now()+interval '40 minutes' where anahtar='t1';
select pg_temp.ol('canlı ders bitince yine ders sonu geçerli',pg_temp.kalan('t1')<=1);

-- Öğretmen pasifse ya da ders sonradan geçmişe alındıysa uyarısız kapanma olmaz
delete from ogrenci_oturumlari; select pg_temp.ders('d1','f1',-60,30,'a1'); select pg_temp.giris('t1','b1',-5); select pg_temp.ders('d1','f1',-60,-1,'a1');
select pg_temp.kim('anon'); select pg_temp.ol('geçmişe alınan ders sonu öğrenciyi uyarısız çıkarmaz',(ogr_nabiz('t1')->>'kalan_sn')::int>1000); reset role;
update profiller set durum='pasif' where id=pg_temp.id('03'); select pg_temp.ders('d1','f1',-60,30,'a1');
select pg_temp.ol('pasif öğretmenin ayarı işlemez',pg_temp.giris('t2','b2')=50);
\pset tuples_only on
\pset format unaligned
select 'KALDI '||ad from sonuc where not ok;
select count(*) filter (where ok)||' / '||count(*)||' denetim geçti' from sonuc;
do $$ begin if exists(select 1 from sonuc where not ok) then raise exception 'ders sonu denetimi kaldı'; end if; end $$;
rollback;
