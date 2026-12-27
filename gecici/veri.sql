set session_replication_role=replica;
\set K '00000000-0000-4000-8000-0000000000'
update ogrenciler set okul_sinifi=6 where id::text like :'K' || 'b%';
insert into ogrenciler(id,sube_id,etiket,ad_soyad,pin,okul_sinifi) select (:'K'||'c'||n)::uuid,(:'K'||'a1')::uuid,'Ö1'||n,(array['Defne Örnek','Emre Deneme','Yağmur Örnek','Bulut Deneme','Nehir Örnek'])[n],'110'||n,5+n%3 from generate_series(1,5) n;
insert into yarismalar(id,ad,duzenleyen,son_basvuru,tarih,en_az,en_cok,katalog_kod,olusturan) values((:'K'||'d1')::uuid,'AI Champs','Jotform',current_date+12,current_date+40,2,3,'ai-champs',(:'K'||'03')::uuid),((:'K'||'d2')::uuid,'Robot Turnuvası','Deneme Bilgi Evi',current_date+30,current_date+60,2,6,null,(:'K'||'03')::uuid);
insert into yarisma_takimlari(id,yarisma_id,ad,olusturan,olusturma) values((:'K'||'e1')::uuid,(:'K'||'d1')::uuid,'Robo Yıldızlar',(:'K'||'03')::uuid,now()),((:'K'||'e2')::uuid,(:'K'||'d1')::uuid,'Mavi Şimşek',(:'K'||'03')::uuid,now()+interval '1 s'),((:'K'||'e3')::uuid,(:'K'||'d2')::uuid,'Çark Takımı',(:'K'||'03')::uuid,now());
insert into yarisma_uyeleri(takim_id,ogrenci_id) values((:'K'||'e1')::uuid,(:'K'||'b1')::uuid),((:'K'||'e1')::uuid,(:'K'||'b2')::uuid),((:'K'||'e3')::uuid,(:'K'||'c1')::uuid),((:'K'||'e3')::uuid,(:'K'||'c2')::uuid),((:'K'||'e3')::uuid,(:'K'||'c3')::uuid);
insert into yarisma_dis_ogrenciler(id,ad_soyad,okul_sinifi,ekleyen) values((:'K'||'f1')::uuid,'Misafir Örnek',6,(:'K'||'03')::uuid),((:'K'||'f2')::uuid,'Konuk Deneme',6,(:'K'||'03')::uuid);
insert into yarisma_davetleri(yarisma_id,takim_id,ogrenci_id,davet_eden) values((:'K'||'d1')::uuid,(:'K'||'e1')::uuid,(:'K'||'c4')::uuid,(:'K'||'03')::uuid);
