-- Uydurma deneme verisi (gerçek kişi yok). Kimlik sonu: 03 öğretmen, 08 zümre başkanı, 09 başka zümrenin başkanı; şube a1; öğrenci b1-b3 (jeton1-jeton3).
insert into auth.users(id,email,raw_user_meta_data) select ('00000000-0000-4000-8000-0000000000'||n)::uuid,'k'||n||'@deneme',jsonb_build_object('ad_soyad',ad)
 from (values('03','Deneme Öğretmen'),('08','Deneme Başkan'),('09','Başka Başkan')) k(n,ad);
set session_replication_role=replica;
insert into zumreler(ad) values('Başka Zümre');
insert into kurumlar(ad) select 'Deneme Bilgi Evi' where not exists(select 1 from kurumlar where ad='Deneme Bilgi Evi');
update profiller p set durum='aktif',unvan='ogretmen',yetkiler=(select yetkiler from unvanlar where kod='ogretmen'),zumre_id=(select zumre_id from dersler where kod='robotik') where id::text like '00000000-0000-4000-8000-%';
update profiller p set unvan='zumre_baskani',yetkiler=(select array_agg(kod) from yetkiler) where id::text like '%08';
update profiller p set unvan='zumre_baskani',yetkiler=(select yetkiler from unvanlar where kod='zumre_baskani'),zumre_id=(select id from zumreler where ad='Başka Zümre') where id::text like '%09';
insert into kurum_uyeleri(kisi_id,kurum_id,gorev) select id,(select id from kurumlar where ad='Deneme Bilgi Evi'),'ogretmen' from profiller where id::text like '%03';
insert into ogretmen_ders(ogretmen_id,ders_id,durum) select '00000000-0000-4000-8000-000000000003',id,'onaylandi' from dersler where kod='robotik';
insert into subeler(id,ders_id,ogretmen_id,ad,kurum_id,sinif_kodu) select '00000000-0000-4000-8000-0000000000a1',(select id from dersler where kod='robotik'),'00000000-0000-4000-8000-000000000003','Deneme 1',(select id from kurumlar where ad='Deneme Bilgi Evi'),'DENE01';
insert into ogrenciler(id,sube_id,etiket,ad_soyad,pin) select ('00000000-0000-4000-8000-0000000000b'||n)::uuid,'00000000-0000-4000-8000-0000000000a1','Ö0'||n,(array['Çınar Deneme','İpek Örnek','Işık Uzunsoyadlıoğlu'])[n],'100'||n from generate_series(1,3) n;
insert into ogrenci_oturumlari(anahtar,ogrenci_id) select 'jeton'||n,('00000000-0000-4000-8000-0000000000b'||n)::uuid from generate_series(1,3) n;
