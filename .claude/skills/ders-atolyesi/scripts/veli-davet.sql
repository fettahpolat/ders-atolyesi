-- Yarışma davetini veliye gönderme (89, MIMARI 6.82): izin, kanıt, kapılar. Önce kur.sh. Her şey geri alınır:  psql -X -h /tmp -p 5499 -U postgres -d deneme -f veli-davet.sql
-- 03 daveti gönderen öğretmen, 04 başka öğretmen
\set ON_ERROR_STOP 1
\o /dev/null
begin;
create temp table sonuc(ad text, ok boolean); grant all on sonuc to public;
create function pg_temp.kim(u text) returns void language plpgsql as $$ begin execute 'reset role'; if u in ('anon') then perform set_config('t.uid','',false); execute 'set role anon'; else perform set_config('t.uid','00000000-0000-4000-8000-0000000000'||u,false); execute 'set role authenticated'; end if; end $$;
create function pg_temp.hata(ad text, q text, re text) returns void language plpgsql as $$ begin execute q; insert into sonuc values(ad,false); exception when others then insert into sonuc values(ad||' ['||left(sqlerrm,70)||']', sqlerrm ~ re); end $$;
create function pg_temp.ol(ad text, k boolean) returns void language sql as $$ insert into sonuc values(ad,coalesce(k,false)) $$;
insert into auth.users(id,email,raw_user_meta_data) values('00000000-0000-4000-8000-000000000004','k04@deneme','{"ad_soyad":"Uzak Öğretmen"}');
update profiller set durum='aktif',unvan='ogretmen',yetkiler=(select yetkiler from unvanlar where kod='ogretmen'),zumre_id=(select zumre_id from dersler where kod='robotik') where id::text like '%04';
insert into yarismalar(id,ad,olusturan,tanitim_nedir) values('00000000-0000-4000-8000-0000000000e1','Deneme Turnuvası','00000000-0000-4000-8000-000000000003','Robot yarışı');
set session_replication_role=replica;
update ogrenciler set veli_telefon='0532 111 22 33', veli_eposta='veli1@ornek.com' where id='00000000-0000-4000-8000-0000000000b1';
update ogrenciler set veli_telefon='12-34-56-7', veli_eposta=null where id='00000000-0000-4000-8000-0000000000b2';
insert into yarisma_davetleri(id,yarisma_id,ogrenci_id,davet_eden) values
 ('00000000-0000-4000-8000-0000000000d1','00000000-0000-4000-8000-0000000000e1','00000000-0000-4000-8000-0000000000b1','00000000-0000-4000-8000-000000000003'),
 ('00000000-0000-4000-8000-0000000000d2','00000000-0000-4000-8000-0000000000e1','00000000-0000-4000-8000-0000000000b2','00000000-0000-4000-8000-000000000003');
set session_replication_role=origin;
select pg_temp.ol('yarışmaya tanıtım kodu verildi', (select tanitim_kod ~ '^[23456789A-HJ-NP-Z]{12}$' from yarismalar where id='00000000-0000-4000-8000-0000000000e1'));
select pg_temp.hata('geçersiz e-posta reddedilir',$$update ogrenciler set veli_eposta='abc' where id='00000000-0000-4000-8000-0000000000b1'$$,'veli_eposta_kontrol');
select pg_temp.ol('whatsapp numarası 0532 -> 90532', whatsapp_numara('0532 111 22 33')='905321112233' and whatsapp_numara('12') is null and whatsapp_numara('+90 532 111 22 33')='905321112233');

create temp table kd as select tanitim_kod k from yarismalar where id='00000000-0000-4000-8000-0000000000e1'; grant all on kd to public;
-- kapılar
select pg_temp.kim('anon');
select pg_temp.hata('ziyaretçi '||f,'select '||f,'permission denied') from unnest(array['ogt_davet_veli(null)','ogt_davet_whatsapp(null)','ogt_davet_eposta_hazirla(null)','davet_eposta_sonuc(null,true,null)','ogt_veli_gecmis(null)','ogt_davet_paylasildi(null,''kopya'')']) f;
select pg_temp.hata('ziyaretçi gönderim tablosunu okuyamaz','select * from davet_gonderimleri','permission denied');
select pg_temp.ol('ziyaretçi tanıtımı kodla görür', (select yarisma_tanitim(k)->>'nedir' from kd)='Robot yarışı');
select pg_temp.ol('yanlış kodla tanıtım boş', yarisma_tanitim('AAAAAAAAAAAA') is null);
select pg_temp.ol('tanıtımda öğrenci bilgisi yok', not (select yarisma_tanitim(k)::text ~ 'veli|ogrenci' from kd));
select pg_temp.kim('03');
select pg_temp.hata('öğretmen sonucu yazamaz','select davet_eposta_sonuc(null,true,null)','permission denied');
select pg_temp.hata('öğretmen tabloyu okuyamaz','select * from davet_gonderimleri','permission denied');

-- izin yokken
select pg_temp.ol('izin yokken durum: izin boş, telefon ve e-posta görünür', (select x->>'izin' is null and x->>'eposta'='veli1@ornek.com' and x->>'telefon'='0532 111 22 33' from ogt_davet_veli('00000000-0000-4000-8000-0000000000d1') x));
select pg_temp.hata('izin yokken WhatsApp açılmaz',$$select ogt_davet_whatsapp('00000000-0000-4000-8000-0000000000d1')$$,'izin vermedi');
select pg_temp.hata('izin yokken e-posta gitmez',$$select ogt_davet_eposta_hazirla('00000000-0000-4000-8000-0000000000d1')$$,'izin vermedi');
select pg_temp.kim('04');
select pg_temp.hata('başka öğretmen daveti göremez',$$select ogt_davet_veli('00000000-0000-4000-8000-0000000000d1')$$,'yalnız gönderen');
select pg_temp.hata('başka öğretmen veli geçmişini göremez',$$select ogt_veli_gecmis('00000000-0000-4000-8000-0000000000b1')$$,'göremezsin');

-- veli izin verir (kanıt başlıklardan)
select pg_temp.kim('anon'); reset role;
select set_config('request.headers','{"x-forwarded-for":"203.0.113.7, 10.0.0.1","user-agent":"Mozilla/5.0 Deneme"}',true);
insert into veli_izinleri(ogrenci_id,surum,ad,yakinlik,izinler) values('00000000-0000-4000-8000-0000000000b1',1,'Deneme Veli','anne','{"iletisim":true}'),('00000000-0000-4000-8000-0000000000b2',1,'İkinci Veli','baba','{"iletisim":true}');
select set_config('request.headers','',true);
select pg_temp.ol('kanıt: IP ve tarayıcı kaydedildi', (select ip='203.0.113.7' and tarayici='Mozilla/5.0 Deneme' from veli_izinleri where ogrenci_id='00000000-0000-4000-8000-0000000000b1' order by id desc limit 1));
select pg_temp.kim('03');
select pg_temp.ol('öğretmen veli geçmişini IP ile görür', (select ogt_veli_gecmis('00000000-0000-4000-8000-0000000000b1')->0->>'ip')='203.0.113.7');
select pg_temp.ol('izinle WhatsApp numarası döner', ogt_davet_whatsapp('00000000-0000-4000-8000-0000000000d1')='905321112233');
select pg_temp.hata('geçersiz telefonla WhatsApp açılmaz',$$select ogt_davet_whatsapp('00000000-0000-4000-8000-0000000000d2')$$,'geçerli bir veli telefonu');
select pg_temp.hata('e-postası olmayana e-posta gitmez',$$select ogt_davet_eposta_hazirla('00000000-0000-4000-8000-0000000000d2')$$,'e-postası yok');
select pg_temp.ol('e-posta hazırlanır, adres döner', (select x->>'eposta'='veli1@ornek.com' and x->>'yarisma'='Deneme Turnuvası' from ogt_davet_eposta_hazirla('00000000-0000-4000-8000-0000000000d1') x));
select pg_temp.hata('aynı veliye 10 dakikada ikinci e-posta olmaz',$$select ogt_davet_eposta_hazirla('00000000-0000-4000-8000-0000000000d1')$$,'az önce');
reset role;
select davet_eposta_sonuc(id,true,null) from davet_gonderimleri where yol='eposta';
select pg_temp.kim('03');
select pg_temp.ol('geçmişte WhatsApp açıldı ve e-posta gitti', (select string_agg(g->>'yol'||':'||(g->>'durum'),',' order by g->>'yol') from jsonb_array_elements(ogt_davet_veli('00000000-0000-4000-8000-0000000000d1')->'gonderimler') g)='eposta:gitti,whatsapp:acildi');
reset role;
update yarisma_davetleri set durum='kabul' where id='00000000-0000-4000-8000-0000000000d1';
select pg_temp.kim('03');
select pg_temp.hata('yanıtlanmış davete gönderim olmaz',$$select ogt_davet_whatsapp('00000000-0000-4000-8000-0000000000d1')$$,'yanıtlandı');
-- kardeş şubeye yayılma
reset role;
select pg_temp.ol('veli e-postası satırda', (select veli_eposta from ogrenciler where id='00000000-0000-4000-8000-0000000000b1')='veli1@ornek.com');
reset role;
\o
\pset format unaligned
\pset tuples_only on
select 'KALDI '||ad from sonuc where not ok;
select count(*) filter (where ok)||'/'||count(*)||' veliye davet denetimi geçti' from sonuc;
do $$ begin if exists(select 1 from sonuc where not ok) then raise exception 'veliye davet denetimi kaldı'; end if; end $$;
rollback;
