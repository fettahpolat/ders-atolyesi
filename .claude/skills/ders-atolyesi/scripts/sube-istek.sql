-- Şube açma ve silme isteği: izin ve kural denetimleri (6.63). Önce kur.sh. Her şey geri alınır:  psql -X -h /tmp -p 5499 -U postgres -d deneme -f sube-istek.sql
-- 03 öğretmen, 08 zümre başkanı (tam yetkili), 09 başka zümrenin başkanı, 04 başka kurumun öğretmeni, 05 tam yetkisi olmayan zümre başkanı, 06 kurum yöneticisi
\set ON_ERROR_STOP 1
begin;
create temp table sonuc(ad text, ok boolean); grant all on sonuc to public;
create function pg_temp.kim(u text) returns void language plpgsql as $$ begin execute 'reset role'; if u in ('anon') then perform set_config('t.uid','',false); execute 'set role anon'; else perform set_config('t.uid','00000000-0000-4000-8000-0000000000'||u,false); execute 'set role authenticated'; end if; end $$;
create function pg_temp.hata(ad text, q text, re text) returns void language plpgsql as $$ begin execute q; insert into sonuc values(ad,false); exception when others then insert into sonuc values(ad||' ['||left(sqlerrm,70)||']', sqlerrm ~ re); end $$;
create function pg_temp.ol(ad text, k boolean) returns void language sql as $$ insert into sonuc values(ad,coalesce(k,false)) $$;
-- Öğrenciye ait her kaydın özeti: arşive kaldırınca ve geri alınca aynı kalmalı
create function pg_temp.ozet() returns text language plpgsql security definer as $$ declare t text; h text; o text := ''; begin
  foreach t in array array['ogrenciler','yoklamalar','yoklama_kayit','kazanimlar','ogrenci_projeleri','mesajlar','odevler','sinavlar','sinav_puanlari','ogrenci_oturumlari','takvim_olaylari'] loop
    execute format('select count(*)||coalesce(md5(string_agg(x::text,'','' order by x::text)),'''') from public.%I x', t) into h; o := o||t||h||' '; end loop; return o; end $$;
insert into auth.users(id,email,raw_user_meta_data) select ('00000000-0000-4000-8000-0000000000'||n)::uuid,'k'||n||'@deneme',jsonb_build_object('ad_soyad',ad) from (values('04','Uzak Öğretmen'),('05','Sade Başkan'),('06','Kurum Yöneticisi')) k(n,ad);
set session_replication_role=replica;
insert into kurumlar(id,ad) values('00000000-0000-4000-8000-0000000000c2','Uzak Kurum');
update profiller set durum='aktif',unvan='ogretmen',yetkiler=(select yetkiler from unvanlar where kod='ogretmen'),zumre_id=(select zumre_id from dersler where kod='robotik') where id::text ~ '0[456]$';
update profiller set unvan='zumre_baskani',yetkiler=(select yetkiler from unvanlar where kod='zumre_baskani') where id::text like '%05';
update profiller set unvan='kurum_yoneticisi',yetkiler=(select yetkiler from unvanlar where kod='kurum_yoneticisi')||'sube_kur'::text where id::text like '%06';
insert into kurum_uyeleri(kisi_id,kurum_id,gorev) values('00000000-0000-4000-8000-000000000004','00000000-0000-4000-8000-0000000000c2','ogretmen');
insert into kurum_uyeleri(kisi_id,kurum_id,gorev) select ('00000000-0000-4000-8000-0000000000'||n)::uuid,(select id from kurumlar where ad='Deneme Bilgi Evi'),g from (values('05','ogretmen'),('06','yonetici')) x(n,g);
insert into ogretmen_ders(ogretmen_id,ders_id,durum) select ('00000000-0000-4000-8000-0000000000'||n)::uuid,(select id from dersler where kod='robotik'),'onaylandi' from unnest(array['04','05']) n;
insert into yoklamalar(id,sube_id,tarih,oturum_id) select '00000000-0000-4000-8000-0000000000d1','00000000-0000-4000-8000-0000000000a1','2026-12-01',id from oturumlar where kod='robotik-1';
insert into yoklama_kayit(yoklama_id,ogrenci_id,durum) select '00000000-0000-4000-8000-0000000000d1',id,'var' from ogrenciler where sube_id='00000000-0000-4000-8000-0000000000a1';
set session_replication_role=origin;
create temp table s(k text primary key,v text); grant all on s to public;
insert into s select 'kurum',id::text from kurumlar where ad='Deneme Bilgi Evi'; insert into s select 'robotik',id::text from dersler where kod='robotik'; insert into s select 'dijital',id::text from dersler where kod='dijital';
create function pg_temp.s(a text) returns uuid language sql as $$ select v::uuid from s where k=a $$;
insert into s select 'once',pg_temp.ozet();
\set S '''00000000-0000-4000-8000-0000000000a1'''

-- Kapılar: ziyaretçi, öğrenci, doğrudan tablo
select pg_temp.kim('anon');
select pg_temp.hata('ziyaretçi/öğrenci istek gönderemez',$$select sube_ekle_iste(null,null,'x')$$,'permission denied');
select pg_temp.hata('ziyaretçi/öğrenci silme isteyemez',$$select sube_sil_iste('00000000-0000-4000-8000-0000000000a1')$$,'permission denied');
select pg_temp.hata('ziyaretçi/öğrenci karar veremez',$$select sube_istek_karar(null,true)$$,'permission denied');
select pg_temp.hata('ziyaretçi/öğrenci geri alamaz',$$select sube_geri_al(null)$$,'permission denied');
select pg_temp.hata('anon istek tablosunu okuyamaz','select * from sube_istekleri','permission denied');
select pg_temp.kim('03');
select pg_temp.hata('öğretmen şubeyi doğrudan silemez',$$delete from subeler where id='00000000-0000-4000-8000-0000000000a1'$$,'permission denied');
select pg_temp.hata('öğretmen doğrudan şube açamaz',$$insert into subeler(ders_id,ad,kurum_id) values(pg_temp.s('robotik'),'Kaçak',pg_temp.s('kurum'))$$,'permission denied');
select pg_temp.hata('öğretmen istek tablosunu okuyamaz','select * from sube_istekleri','permission denied');
select pg_temp.hata('öğretmen istek tablosuna yazamaz',$$update sube_istekleri set durum='onaylandi'$$,'permission denied');
select pg_temp.hata('öğretmen arşiv tablosunu okuyamaz','select * from sube_arsivi','permission denied');
select pg_temp.hata('öğretmen iç işlevle şube açamaz',$$select sube_istek_ac(auth.uid(),pg_temp.s('kurum'),pg_temp.s('robotik'),'x',null)$$,'permission denied');
select pg_temp.hata('öğretmen iç işlevle arşivleyemez',$$select sube_arsivle('00000000-0000-4000-8000-0000000000a1',auth.uid())$$,'permission denied');

-- Ekleme isteği
select pg_temp.hata('başka kuruma şube isteyemez',$$select sube_ekle_iste('00000000-0000-4000-8000-0000000000c2',pg_temp.s('robotik'),'5-A')$$,'kayıtlı değil');
select pg_temp.hata('onaylı olmayan derse şube isteyemez',$$select sube_ekle_iste(pg_temp.s('kurum'),pg_temp.s('dijital'),'5-A')$$,'onaylı dersleri');
select pg_temp.hata('adsız şube isteyemez',$$select sube_ekle_iste(pg_temp.s('kurum'),pg_temp.s('robotik'),'  ')$$,'karakter');
select pg_temp.hata('olmayan gün',$$select sube_ekle_iste(pg_temp.s('kurum'),pg_temp.s('robotik'),'5-A',9::smallint)$$,'Geçersiz');
select pg_temp.hata('var olan şubeyi yeniden isteyemez',$$select sube_ekle_iste(pg_temp.s('kurum'),pg_temp.s('robotik'),' deneme 1')$$,'zaten var');
insert into s select 'e1',sube_ekle_iste(pg_temp.s('kurum'),pg_temp.s('robotik'),'  5-A   Cuma ',5::smallint,'Yeni grup')->>'id';
select pg_temp.hata('aynı isteği ikinci kez gönderemez',$$select sube_ekle_iste(pg_temp.s('kurum'),pg_temp.s('robotik'),'5-a cuma')$$,'bekleyen');
select pg_temp.ol('onaydan önce şube açılmadı',(select count(*) from subeler)=1);
select pg_temp.ol('öğretmen isteğini bekliyor görür',sube_isteklerim()#>>'{istekler,0,durum}'='bekliyor' and sube_isteklerim()#>>'{istekler,0,ad}'='5-A Cuma');
select pg_temp.ol('öğretmenin doğrudan açabileceği ders yok',sube_isteklerim()->'dogrudan'='[]'::jsonb);
select pg_temp.hata('öğretmen kendi isteğini onaylayamaz',$$select sube_istek_karar(pg_temp.s('e1'),true)$$,'yetkin yok');
select pg_temp.ol('öğretmen bekleyen listesini boş görür',sube_istekleri_bekleyen()='[]'::jsonb and sube_istek_sayi()=0);
select pg_temp.kim('04');
select pg_temp.hata('başka öğretmen isteği onaylayamaz',$$select sube_istek_karar(pg_temp.s('e1'),true)$$,'yetkin yok');
select pg_temp.hata('başka öğretmen isteği geri çekemez',$$select sube_istek_vazgec(pg_temp.s('e1'))$$,'sana ait değil');
select pg_temp.hata('başka kurumun öğretmeni şubeyi sildiremez',$$select sube_sil_iste('00000000-0000-4000-8000-0000000000a1')$$,'sende değil');
select pg_temp.ol('başka öğretmen isteği görmez',sube_isteklerim()->'istekler'='[]'::jsonb);
select pg_temp.kim('09');
select pg_temp.hata('başka zümrenin başkanı onaylayamaz',$$select sube_istek_karar(pg_temp.s('e1'),true)$$,'yetkin yok');
select pg_temp.ol('başka zümrenin başkanına düşmez',sube_istek_sayi()=0);
select pg_temp.kim('06');
select pg_temp.hata('kurum yöneticisi onaylayamaz',$$select sube_istek_karar(pg_temp.s('e1'),true)$$,'yetkin yok');
select pg_temp.kim('05');
select pg_temp.ol('zümrenin başkanına düşer (kurumda yönetici olmasa da)',sube_istek_sayi()=1 and sube_istekleri_bekleyen()#>>'{0,ogretmen}'='Deneme Öğretmen' and sube_istekleri_bekleyen()#>>'{0,aciklama}'='Yeni grup');
select sube_istek_karar(pg_temp.s('e1'),true) is null;
select pg_temp.hata('aynı isteğe ikinci kez karar verilemez',$$select sube_istek_karar(pg_temp.s('e1'),false)$$,'kapanmış');
select pg_temp.kim('03');
select pg_temp.ol('onaylanınca şube öğretmenin oldu',(select count(*) from subeler where ad='5-A Cuma' and ogretmen_id=auth.uid() and ders_gunu=5 and guncel_oturum_id is not null and baslangic is not null)=1);
select pg_temp.ol('öğretmen onaylandığını görür, kimin onayladığı dönmez',sube_isteklerim()#>>'{istekler,0,durum}'='onaylandi' and sube_isteklerim()::text !~ '(karar_veren|Başkan)');
insert into s select 'e2',sube_ekle_iste(pg_temp.s('kurum'),pg_temp.s('robotik'),'6-B')->>'id'; insert into s select 'e3',sube_ekle_iste(pg_temp.s('kurum'),pg_temp.s('robotik'),'6-C')->>'id';
insert into s select 'e4',sube_ekle_iste(pg_temp.s('kurum'),pg_temp.s('robotik'),'6-D')->>'id';
select sube_istek_vazgec(pg_temp.s('e3')) is null;
select pg_temp.kim('08');
select sube_istek_karar(pg_temp.s('e2'),false,'Bu grup için salon yok') is null;
select pg_temp.hata('geri çekilen istek onaylanamaz',$$select sube_istek_karar(pg_temp.s('e3'),true)$$,'kapanmış');
reset role; delete from ogretmen_ders where ogretmen_id='00000000-0000-4000-8000-000000000003';
select pg_temp.kim('08');
select pg_temp.ol('sonradan dersi alınan öğretmenin isteğinde engel yazar',sube_istekleri_bekleyen()#>>'{0,engel}' ~ 'onaylı dersleri');
select pg_temp.hata('engelli istek onaylanamaz',$$select sube_istek_karar(pg_temp.s('e4'),true)$$,'onaylı dersleri');
select sube_istek_karar(pg_temp.s('e4'),false) is null;
reset role; insert into ogretmen_ders(ogretmen_id,ders_id,durum) values('00000000-0000-4000-8000-000000000003',pg_temp.s('robotik'),'onaylandi');
select pg_temp.kim('03');
select pg_temp.ol('ret nedeni öğretmene ulaşır, şube açılmaz',(select bool_or(x->>'red_nedeni'='Bu grup için salon yok' and x->>'durum'='reddedildi') from jsonb_array_elements(sube_isteklerim()->'istekler') x) and not exists(select 1 from subeler where ad like '6-%'));

-- Silme isteği
insert into s select 'd1',sube_sil_iste(:S,'Kurs bitti')->>'id';
select pg_temp.hata('aynı şube için ikinci silme isteği olmaz',$$select sube_sil_iste('00000000-0000-4000-8000-0000000000a1')$$,'bekleyen');
select pg_temp.ol('onaydan önce şube ve öğrencileri yerinde',(select count(*) from ogrenciler where sube_id=:S)=3 and (select ogretmen_id=auth.uid() from subeler where id=:S));
select pg_temp.kim('anon'); select pg_temp.ol('onaydan önce öğrenci girişi çalışır',ogr_profil('jeton1') is not null);
select pg_temp.kim('08');
select pg_temp.ol('başkan öğrenci ve kayıt sayısını görür',sube_istekleri_bekleyen()#>>'{0,ogrenci}'='3' and sube_istekleri_bekleyen()#>>'{0,yoklama}'='1');
select sube_istek_karar(pg_temp.s('d1'),true) is null;
select pg_temp.ol('arşivdeki şube başkanın listelerinden çıkar',not exists(select 1 from subeler where id=:S) and kurum_sube_verisi(pg_temp.s('kurum'))::text not like '%Deneme 1%' and not exists(select 1 from ogrenciler where sube_id=:S));
select pg_temp.hata('arşivdeki şube kalıcı silinemez',$$select kurum_sube_sil('00000000-0000-4000-8000-0000000000a1')$$,'arşivde|öğrenci var');
select pg_temp.hata('arşivdeki şube başka öğretmene verilemez',$$select sube_yonet('00000000-0000-4000-8000-0000000000a1',null,'00000000-0000-4000-8000-000000000005')$$,'arşivde');
select pg_temp.hata('arşivdeki şubenin kurumu silinemez',$$select kurum_sil(pg_temp.s('kurum'))$$,'bağlı');
reset role; select pg_temp.hata('arşivdeki satır doğrudan da silinemez',$$delete from subeler where id='00000000-0000-4000-8000-0000000000a1'$$,'arşivde');
select pg_temp.ol('hiçbir öğrenci kaydı değişmedi',pg_temp.ozet()=(select v from s where k='once'));
select pg_temp.kim('03');
select pg_temp.ol('arşivdeki şube öğretmende görünmez',not exists(select 1 from subeler where id=:S) and not exists(select 1 from ogrenciler where sube_id=:S) and ogretmen_sube_secenekleri()::text not like '%Deneme 1%');
select pg_temp.hata('öğretmen arşivdekini kendine alamaz',$$select ogretmen_sube_al('00000000-0000-4000-8000-0000000000a1',pg_temp.s('robotik'))$$,'arşivde');
select pg_temp.hata('öğretmen arşivden geri alamaz',$$select sube_geri_al('00000000-0000-4000-8000-0000000000a1')$$,'yetkin yok');
select pg_temp.ol('öğretmen arşiv listesini göremez',sube_arsiv_listesi(pg_temp.s('kurum'))='[]'::jsonb);
select pg_temp.kim('anon');
select pg_temp.hata('açık öğrenci oturumu çalışmaz',$$select ogr_profil('jeton1')$$,'.');
select pg_temp.hata('sınıf kodu bulunmaz',$$select ogr_sube_dogrula('DENE01',pg_temp.s('kurum'))$$,'sınıf kodu yok');
select pg_temp.hata('PIN ile girilmez',$$select ogr_giris('00000000-0000-4000-8000-0000000000b1','1001',pg_temp.s('kurum'))$$,'kapatıldı');
select pg_temp.kim('09'); select pg_temp.hata('başka zümrenin başkanı geri alamaz',$$select sube_geri_al('00000000-0000-4000-8000-0000000000a1')$$,'yetkin yok');
select pg_temp.kim('05');
select pg_temp.ol('başkan arşivi öğrenci sayısıyla görür',sube_arsiv_listesi(pg_temp.s('kurum'))#>>'{0,ogrenci}'='3');
select pg_temp.ol('geri alınca öğretmenine döner',(sube_geri_al(:S)->>'ogretmen')::boolean);
select pg_temp.kim('03'); select pg_temp.ol('öğretmen şubesini ve öğrencilerini yeniden görür',(select count(*) from ogrenciler where sube_id=:S)=3);
select pg_temp.kim('anon'); select pg_temp.ol('öğrenci aynı oturumla devam eder',ogr_profil('jeton1') is not null);
reset role; select pg_temp.ol('geri alınca da kayıtlar aynı',pg_temp.ozet()=(select v from s where k='once'));

-- Öğretmen ile zümre başkanı aynı kişi: beklemeden işlenir
select pg_temp.kim('05');
select pg_temp.ol('başkan kendi şubesini hemen açar',sube_ekle_iste(pg_temp.s('kurum'),pg_temp.s('robotik'),'Başkanın sınıfı')->>'durum'='onaylandi');
select pg_temp.ol('başkanın şubesi açıldı',(select count(*) from subeler where ad='Başkanın sınıfı' and ogretmen_id=auth.uid())=1);
select pg_temp.ol('başkan kendi şubesini hemen arşive kaldırır',(select sube_sil_iste(id)->>'durum' from subeler where ad='Başkanın sınıfı')='onaylandi');
select pg_temp.ol('kendi işi onay kuyruğuna düşmez',sube_istek_sayi()=0);
-- Pasif öğretmen, bırakılan şube
select pg_temp.kim('03'); insert into s select 'd2',(sube_sil_iste((select id from subeler where ad='5-A Cuma'))->>'id');
select ogretmen_sube_birak((select id from subeler where ad='5-A Cuma')) is null;
select pg_temp.kim('08'); select pg_temp.hata('bırakılmış şubenin silme isteği onaylanamaz',$$select sube_istek_karar(pg_temp.s('d2'),true)$$,'artık bu öğretmende');
reset role; update profiller set durum='pasif' where id='00000000-0000-4000-8000-000000000003';
select pg_temp.kim('03'); select pg_temp.hata('pasif öğretmen istek gönderemez',$$select sube_ekle_iste(pg_temp.s('kurum'),pg_temp.s('robotik'),'9-Z')$$,'yetkin yok');
reset role;
\pset tuples_only on
\pset format unaligned
select 'KALDI '||ad from sonuc where not ok;
select count(*) filter (where ok)||' / '||count(*)||' denetim geçti' from sonuc;
do $$ begin if exists(select 1 from sonuc where not ok) then raise exception 'şube isteği denetimi kaldı'; end if; end $$;
rollback;
