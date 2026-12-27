-- Yalnız görüntü almak için uydurma dolgu verisi (gerçek kişi yok)
set session_replication_role=replica;
\set K '00000000-0000-4000-8000-0000000000'
insert into kurumlar(ad,tur) values('Örnek Mahallesi Bilgi Evi','bilgi_evi') on conflict do nothing;
update subeler set ad='4-A Hafta içi', ders_gunu=3, kontenjan=20, baslangic='2026-10-07', ders_saati=2 where id='00000000-0000-4000-8000-0000000000a1';
insert into ogretmen_ders(ogretmen_id,ders_id,durum) select '00000000-0000-4000-8000-000000000003',id,'onaylandi' from dersler where kod in('dijital','tasarim') on conflict do nothing;
insert into subeler(id,ders_id,ogretmen_id,ad,kurum_id,sinif_kodu,ders_gunu,kontenjan,baslangic)
 select ('00000000-0000-4000-8000-0000000000a'||n)::uuid,(select id from dersler where kod=d),'00000000-0000-4000-8000-000000000003',ad,(select id from kurumlar where ad='Deneme Bilgi Evi'),'DENE0'||n,g,20,('2026-10-0'||(4+n))::date
 from (values(2,'dijital','4-B Cumartesi sabah grubu',6),(3,'tasarim','5-A Pazar',7),(4,'robotik','5-C Çok Uzun Adlı Hafta Sonu Grubu',7)) x(n,d,ad,g);
insert into ogrenciler(id,sube_id,etiket,ad_soyad,pin,okul_sinifi,dogum_tarihi)
 select ('00000000-0000-4000-8000-0000000001'||lpad(n::text,2,'0'))::uuid,'00000000-0000-4000-8000-0000000000a1','Ö'||lpad((n+3)::text,2,'0'),
 (array['Ada Örnek','Bora Deneme','Ceren Uydurma','Deniz Taslak','Efe Numune','Feriha Büyükuzunsoyadlı','Gökçe Deneme','Hakan Örnek','Irmak Taslak','Kerem Numune','Lale Deneme','Muhammed Eymen Karşılaştırmalıoğlu','Nehir Örnek','Ozan Uydurma'])[n],
 (2000+n)::text,4,'2016-03-01'::date+n*20 from generate_series(1,14) n;
insert into ogrenciler(sube_id,etiket,ad_soyad,pin,okul_sinifi,dogum_tarihi)
 select ('00000000-0000-4000-8000-0000000000a'||s)::uuid,'Ö'||lpad(n::text,2,'0'),(array['Pelin','Rüzgar','Selin','Tuna','Umut','Yağmur'])[n]||' '||(array['Deneme','Örnek','Taslak'])[s-1],(3000+s*10+n)::text,5,'2015-05-01'::date+n*30 from generate_series(1,6) n, generate_series(2,4) s;
insert into yoklamalar(id,sube_id,tarih,oturum_id,islendi) select gen_random_uuid(),'00000000-0000-4000-8000-0000000000a1','2026-10-07'::date+(n-1)*7,(select id from oturumlar where kod='robotik-'||n),true from generate_series(1,9) n;
insert into yoklama_kayit(yoklama_id,ogrenci_id,durum,katilim) select y.id,o.id,case when (row_number() over())%7=0 then 'yok' when (row_number() over())%11=0 then 'gec' else 'var' end,1+(row_number() over())%3 from yoklamalar y join ogrenciler o on o.sube_id=y.sube_id;
insert into mesajlar(sube_id,ogrenci_id,ogretmen_id,yon,metin,olusturma) values
('00000000-0000-4000-8000-0000000000a1','00000000-0000-4000-8000-0000000000b1','00000000-0000-4000-8000-000000000003','ogr','Öğretmenim, labirent oyununda kedi duvardan geçiyor. Renk kontrolünü nereye koyacağımı bulamadım, bakabilir misiniz?',now()-interval '3 hours'),
('00000000-0000-4000-8000-0000000000a1','00000000-0000-4000-8000-0000000000b1','00000000-0000-4000-8000-000000000003','ogt','Sürekli tekrarla bloğunun içine koymayı dene.',now()-interval '2 hours'),
('00000000-0000-4000-8000-0000000000a1','00000000-0000-4000-8000-0000000000b1','00000000-0000-4000-8000-000000000003','ogr','Oldu, teşekkür ederim!',now()-interval '1 hours'),
('00000000-0000-4000-8000-0000000000a1','00000000-0000-4000-8000-0000000000b2','00000000-0000-4000-8000-000000000003','ogr','Ödevimi yükledim.',now()-interval '1 day');
insert into odevler(id,sube_id,ogretmen_id,baslik,aciklama,son_tarih) values
('00000000-0000-4000-8000-0000000000c1','00000000-0000-4000-8000-0000000000a1','00000000-0000-4000-8000-000000000003','Labirent oyununa ikinci bölüm ekle','Yeni bir dekor çiz, bitiş noktasına gelince ikinci bölüme geçsin.',current_date+5),
('00000000-0000-4000-8000-0000000000c2','00000000-0000-4000-8000-0000000000a1','00000000-0000-4000-8000-000000000003','Günlük yaşamdan bir algoritma yaz','En az altı adım olsun.',current_date-3);
insert into odev_teslim(odev_id,ogrenci_id,metin,durum,teslim) values('00000000-0000-4000-8000-0000000000c1','00000000-0000-4000-8000-0000000000b2','Bitirdim öğretmenim','teslim',now());
insert into ogrenci_projeleri(ogrenci_id,sube_id,oturum_id,baslik,dosya_adi,tur,boyut,seviye,ogretmen_notu,rozet,puan) 
 select ('00000000-0000-4000-8000-0000000000b'||(1+n%3))::uuid,'00000000-0000-4000-8000-0000000000a1',(select id from oturumlar where kod='robotik-'||(5+n)),(array['Hazine Kaşifi','Canlı Akvaryum','İlk Labirentim ve Düşman Karakterler','Top Sektirme','Elma Toplama'])[n],'proje'||n||'.sb3','sb3',94000+n,case when n<4 then 1+n%3 end,case when n<4 then 'Puan değişkenini güzel kullanmışsın.' end,case when n=1 then 'Yaratıcı' end,case when n<4 then 70+n*6 end from generate_series(1,5) n;
insert into personel_mesajlar(gonderen,alici,metin) values('00000000-0000-4000-8000-000000000008','00000000-0000-4000-8000-000000000003','Cuma günkü toplantı saat 14.00''te, sınıf defterlerini getirelim.');
insert into yarismalar(id,ad,duzenleyen,son_basvuru,tarih,en_az,en_cok,notlar) values('00000000-0000-4000-8000-0000000000d1','Örnek Robotik ve Yapay Zekâ Proje Yarışması','Deneme Kurumu',current_date+12,current_date+60,2,5,'Uydurma kayıt'),('00000000-0000-4000-8000-0000000000d2','Kodlama Şenliği','Deneme Kurumu',current_date+40,current_date+90,1,3,null);
insert into yarisma_takimlari(id,yarisma_id,ad) values('00000000-0000-4000-8000-0000000000e1','00000000-0000-4000-8000-0000000000d1','Mavi Takım');
insert into yarisma_uyeleri(takim_id,ogrenci_id) values('00000000-0000-4000-8000-0000000000e1','00000000-0000-4000-8000-0000000000b1'),('00000000-0000-4000-8000-0000000000e1','00000000-0000-4000-8000-0000000000b2');
insert into geri_bildirim(gonderen,konu,aciklama,tur) values('00000000-0000-4000-8000-000000000003','Oyunlara süre ayarı eklensin','Bazı oyunlarda süre kısa geliyor.','oneri');
insert into idari_gruplar(donem_id,zumre_id,kurum_id,program,ad,ogretmen,kayit,guncel) select d.id,z.zumre_id,k.id,(array['ROB1','DD101','TOD'])[1+n%3],'Grup '||n,(array['Deneme Öğretmen','Başka Öğretmen'])[1+n%2],18+n,15+n from donemler d,(select zumre_id from dersler where kod='robotik') z,kurumlar k,generate_series(1,5) n where k.ad='Deneme Bilgi Evi' and d.aktif;
insert into idari_ogretmenler(zumre_id,ad,calisma) select zumre_id,x,'tam' from dersler,unnest(array['Deneme Öğretmen','Başka Öğretmen']) x where kod='robotik';
insert into takvim_olaylari(donem_id,baslangic,bitis,tur,ad,ders_yok) select id,'2027-01-18','2027-01-29','yariyil','Yarıyıl tatili',true from donemler where aktif;
insert into takvim_olaylari(donem_id,baslangic,bitis,tur,ad,ders_yok) select id,current_date+4,current_date+4,'etkinlik','Kodlama haftası sergisi',false from donemler where aktif;
insert into program_gunleri(id,ogretmen_id,donem_id,kurum_id,gun) select ('00000000-0000-4000-8000-0000000000f'||g)::uuid,'00000000-0000-4000-8000-000000000003',d.id,k.id,g from donemler d,kurumlar k,generate_series(3,7) g where d.aktif and k.ad='Deneme Bilgi Evi';
insert into program_dersleri(gun_id,bas,bit,ad,sube_id) select ('00000000-0000-4000-8000-0000000000f'||g)::uuid,('1'||n||':00')::time,('1'||n||':50')::time,'4-A Robotik','00000000-0000-4000-8000-0000000000a1' from generate_series(3,7) g,generate_series(0,4,2) n;
insert into toplantilar(zumre_id,kime,tarih,saat,yer) select zumre_id,'koordinator',current_date+6,'14:00','Toplantı salonu' from dersler where kod='robotik';
insert into sinavlar(id,sube_id,ogretmen_id,ad,tarih,en_yuksek) values('00000000-0000-4000-8000-0000000000c9','00000000-0000-4000-8000-0000000000a1','00000000-0000-4000-8000-000000000003','1. yazılı',current_date-10,100);
insert into sinav_puanlari(sinav_id,ogrenci_id,puan) select '00000000-0000-4000-8000-0000000000c9',id,60+(row_number() over())*2 from ogrenciler where sube_id='00000000-0000-4000-8000-0000000000a1';
