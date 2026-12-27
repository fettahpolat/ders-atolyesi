-- Canlı derste kalem ve kura (77, MIMARI 6.47). Önce kur.sh. Her şey geri alınır:  psql -X -h /tmp -p 5499 -U postgres -d deneme -f canli-tahta.sql
-- 03 dersin öğretmeni, 08 zümre başkanı, 04 başka öğretmen; a1 ve a2 şubeleri; b1-b3 a1'in öğrencileri, b9 a2'nin
\set ON_ERROR_STOP 1
begin;
create temp table sonuc(ad text, ok boolean); grant all on sonuc to public;
create temp table d(id uuid); grant all on d to public;
create function pg_temp.kim(u text) returns void language plpgsql as $$ begin execute 'reset role'; if u = 'anon' then perform set_config('t.uid','',false); execute 'set role anon'; else perform set_config('t.uid','00000000-0000-4000-8000-0000000000'||u,false); execute 'set role authenticated'; end if; end $$;
create function pg_temp.hata(ad text, q text, re text) returns void language plpgsql as $$ begin execute q; insert into sonuc values(ad,false); exception when others then insert into sonuc values(ad||' ['||left(sqlerrm,70)||']', sqlerrm ~ re); end $$;
create function pg_temp.ol(ad text, k boolean) returns void language sql as $$ insert into sonuc values(ad,coalesce(k,false)) $$;
create function pg_temp.ek() returns jsonb language sql as $$ select '{"g":1920,"h":1080,"sy":49,"sg":1920,"sh":1031,"g0":1920,"h0":1031,"kod":"x"}'::jsonb $$;
create function pg_temp.b(n text) returns text language sql as $$ select '00000000-0000-4000-8000-0000000000'||n $$;
insert into auth.users(id,email,raw_user_meta_data) values(pg_temp.b('04')::uuid,'k04@deneme','{"ad_soyad":"Uzak Öğretmen"}');
set session_replication_role=replica;
update profiller set durum='aktif',unvan='ogretmen',yetkiler=(select yetkiler from unvanlar where kod='ogretmen') where id::text ~ '04$';
insert into subeler(id,ders_id,ogretmen_id,ad,kurum_id) select pg_temp.b('a2')::uuid,ders_id,pg_temp.b('04')::uuid,'Uzak 1',kurum_id from subeler where id=pg_temp.b('a1')::uuid;
insert into ogrenciler(id,sube_id,etiket,ad_soyad,pin) values(pg_temp.b('b9')::uuid,pg_temp.b('a2')::uuid,'Ö01','Uzak Öğrenci','1009');
insert into ogrenci_oturumlari(anahtar,ogrenci_id) values('jeton9',pg_temp.b('b9')::uuid);
set session_replication_role=origin;

select pg_temp.kim('03');
insert into d select (ogt_canli_baslat(pg_temp.b('a1')::uuid,'robotik-1',2)->>'id')::uuid;
select pg_temp.ol('ders başlayınca tahta sürümü 0', (ogt_canli_subeler('robotik-1')->'ders'->>'tahta') = '0');
select pg_temp.ol('öğretmen çizer', ogt_canli_cizim((select id from d),2,pg_temp.ek(),array[11,12],'[{"no":11,"t":"ciz","n":[[1,2],[3,4]]},{"no":12,"t":"elips"}]') = 'tamam');
select pg_temp.kim('anon');
select pg_temp.ol('öğrenci görür, sıra ve ölçü doğru', (select r->'sira' = '[11,12]' and jsonb_array_length(r->'yeni') = 2 and r->'yeni'->0->'n' = '[[1,2],[3,4]]' and r->'ekran'->>'sh' = '1031' and not r->'ekran' ? 'kod' and r->'kura' = 'null' from ogr_canli_tahta('jeton1') r));
select pg_temp.ol('elindekiler yeniden gelmez', (select r->'sira' = '[11,12]' and r->'yeni'->0->>'no' = '12' and jsonb_array_length(r->'yeni') = 1 from ogr_canli_tahta('jeton1',11) r));
select pg_temp.ol('yoklama yeni sürümü söyler', (ogr_canli('jeton1')->'ders'->>'tahta')::bigint > 0);
select pg_temp.ol('başka şubenin öğrencisi görmez', ogr_canli_tahta('jeton9') is null);
select pg_temp.ol('yanlış anahtar görmez', ogr_canli_tahta('yok') is null);
select pg_temp.hata('öğrenci çizemez', format('select ogt_canli_cizim(%L,2,''{}'',''{}'',''[]'')',(select id from d)), 'permission denied');
select pg_temp.hata('öğrenci kura açamaz', format('select ogt_canli_kura(%L,''{}'')',(select id from d)), 'permission denied');
select pg_temp.hata('tablo kapalı (tahta)', 'select 1 from canli_tahta', 'permission denied');
select pg_temp.hata('tablo kapalı (çizim)', 'select 1 from canli_cizim', 'permission denied');
select pg_temp.kim('04');
select pg_temp.ol('başka öğretmen çizemez', ogt_canli_cizim((select id from d),2,pg_temp.ek(),array[99],'[{"no":99}]') is null);
select pg_temp.ol('başka öğretmen kura açamaz', not ogt_canli_kura((select id from d),'{"n":5}'));
select pg_temp.hata('tablo kapalı (personel)', 'select 1 from canli_cizim', 'permission denied');
select pg_temp.kim('08'); select pg_temp.ol('zümre başkanı da başkasının dersine çizemez', ogt_canli_cizim((select id from d),2,pg_temp.ek(),array[99],'[{"no":99}]') is null);

select pg_temp.kim('03');
select pg_temp.ol('geri al: çıkan silinir', ogt_canli_cizim((select id from d),2,pg_temp.ek(),array[12],'[]') = 'tamam');
select pg_temp.ol('silinen öğrencide de gider', ogr_canli_tahta('jeton1')->'sira' = '[12]');
select pg_temp.ol('burada olmayan çizgi istenince "eksik"', ogt_canli_cizim((select id from d),2,pg_temp.ek(),array[11,12],'[]') = 'eksik');
select pg_temp.hata('aşırı çok çizgi', format('select ogt_canli_cizim(%L,2,''{}'',(select array_agg(i) from generate_series(1,3001) i),''[]'')',(select id from d)), 'çok büyük');
select pg_temp.hata('ölçüsüz çizim', format('select ogt_canli_cizim(%L,2,''{"g":5}'',''{5}'',''[{"no":5}]'')',(select id from d)), 'ölçüsü');
select ogt_canli_cizim((select id from d),2,pg_temp.ek(),array[12],'[]');
select ogt_canli_slayt((select id from d),3);
select pg_temp.ol('sayfa değişince eski çizim gelmez', (select r->'sira' = '[]' and r->'yeni' = '[]' and r->>'slayt' = '3' from ogr_canli_tahta('jeton2') r));

select pg_temp.ol('kura açılır', ogt_canli_kura((select id from d),jsonb_build_object('havuz',array[pg_temp.b('b1'),pg_temp.b('b2'),pg_temp.b('b9')],'cekilen','[]'::jsonb,'goster',null,'cek',0,'gecen',0)));
select pg_temp.ol('havuzda yalnız kendi şubesinin adları', (select r->'kura'->'havuz' = '["Çınar Deneme","İpek Örnek"]' and r->'kura'->'goster' = 'null' and (r->'kura'->>'isim')::boolean from ogr_canli_tahta('jeton1') r));
select ogt_canli_kura((select id from d),jsonb_build_object('havuz',array[pg_temp.b('b1'),pg_temp.b('b2')],'cekilen',array[pg_temp.b('b2'),pg_temp.b('b9'),pg_temp.b('b1')],'goster',pg_temp.b('b1'),'cek',1798367184256,'gecen',1500));
select pg_temp.ol('çıkan ad, çekilenler sırası ve geçen süre', (select k->>'goster' = 'Çınar Deneme' and k->'cekilen' = '["İpek Örnek","Çınar Deneme"]' and k->>'cek' = '1798367184256' and (k->>'gecen')::int between 1500 and 4000 from (select ogr_canli_tahta('jeton1')->'kura' k) x));
select pg_temp.ol('kimlik öğrenciye gitmez', ogr_canli_tahta('jeton1')::text !~ '00000000-0000');
select ogt_canli_kura((select id from d),jsonb_build_object('havuz',array[pg_temp.b('b9')],'cekilen',array[pg_temp.b('b9')],'goster',pg_temp.b('b9'),'cek',5));
select pg_temp.ol('başka şubenin adı hiç çıkmaz', ogr_canli_tahta('jeton1')::text !~ 'Uzak');
select ogt_canli_kura((select id from d),'{"n":4,"cekilen":[3],"goster":3,"cek":7,"gecen":10}');
select pg_temp.ol('numara kurası', (select k->>'goster' = '3' and k->'havuz' = '[1,2,3,4]' and not (k->>'isim')::boolean from (select ogr_canli_tahta('jeton1')->'kura' k) x));
select ogt_canli_kura((select id from d),null);
select pg_temp.ol('öğretmen kapatınca kapanır', ogr_canli_tahta('jeton1')->'kura' = 'null');

select ogt_canli_cizim((select id from d),3,pg_temp.ek(),array[21],'[{"no":21}]'); select ogt_canli_kura((select id from d),'{"n":4,"cekilen":[],"goster":null,"cek":0}');
select ogt_canli_baslat(pg_temp.b('a1')::uuid,'robotik-2',3);
select pg_temp.ol('konu değişince ikisi de silinir', (select r->'sira' = '[]' and r->'kura' = 'null' and r->>'surum' = '0' from ogr_canli_tahta('jeton1') r));
select ogt_canli_cizim((select id from d),3,pg_temp.ek(),array[21],'[{"no":21}]'); select ogt_canli_bitir((select id from d));
select pg_temp.ol('biten derse çizilemez', ogt_canli_cizim((select id from d),3,pg_temp.ek(),array[22],'[{"no":22}]') is null);
select pg_temp.ol('biten dersten öğrenciye bir şey gelmez', ogr_canli_tahta('jeton1') is null);
reset role;
select pg_temp.ol('ders bitince kayıt kalmaz', not exists(select 1 from canli_tahta) and not exists(select 1 from canli_cizim));
select case when ok then 'TAMAM ' else 'KALDI ' end || ad from sonuc;
do $$ declare n int; begin select count(*) into n from sonuc where not ok; if n > 0 then raise exception '% denetim kaldı', n; end if; raise notice 'HEPSİ GEÇTİ (%)', (select count(*) from sonuc); end $$;
rollback;
