-- PolatCraft izin ve kural denetimleri (6.58). Önce kur.sh. Her şey geri alınır:  psql -X -h /tmp -p 5499 -U postgres -d deneme -f polatcraft.sql
\set ON_ERROR_STOP 1
begin;
create temp table sonuc(ad text, ok boolean); grant all on sonuc to public;
create function pg_temp.kim(u text) returns void language plpgsql as $$ begin execute 'reset role'; if u in ('anon') then perform set_config('t.uid','',false); execute 'set role anon'; else perform set_config('t.uid','00000000-0000-4000-8000-0000000000'||u,false); execute 'set role authenticated'; end if; end $$;
create function pg_temp.hata(ad text, q text, re text) returns void language plpgsql as $$ begin execute q; insert into sonuc values(ad,false); exception when others then insert into sonuc values(ad||' ['||left(sqlerrm,70)||']', sqlerrm ~ re); end $$;
create function pg_temp.ol(ad text, k boolean) returns void language sql as $$ insert into sonuc values(ad,coalesce(k,false)) $$;
-- ikinci öğretmen ve şubesi
set session_replication_role=replica;
insert into ogrenciler(id,sube_id,etiket,ad_soyad,pin) values('00000000-0000-4000-8000-0000000000e1','00000000-0000-4000-8000-0000000000e0','Z1','Baska Sube','9001');
insert into subeler(id,ders_id,ogretmen_id,ad,kurum_id,sinif_kodu) select '00000000-0000-4000-8000-0000000000e0',(select id from dersler where kod='robotik'),'00000000-0000-4000-8000-000000000009','Baska',(select id from kurumlar where ad='Deneme Bilgi Evi'),'DENE77';
insert into ogrenci_oturumlari(anahtar,ogrenci_id) values('baska','00000000-0000-4000-8000-0000000000e1'),('bitmis','00000000-0000-4000-8000-0000000000b1');
update ogrenci_oturumlari set bitis=now()-interval '1 minute' where anahtar='bitmis';
set session_replication_role=origin; delete from pc_oyun;
\set S '''00000000-0000-4000-8000-0000000000a1'''
select pg_temp.kim('anon');
select pg_temp.hata('oyun yokken giremez',$$select ogr_pc_gir('jeton1',0)$$,'kapalı');
select pg_temp.hata('anon tablo okuyamaz','select * from pc_parca','permission denied'); select pg_temp.hata('anon oyuncuları okuyamaz','select * from pc_kisi','permission denied');
select pg_temp.hata('anon iç işlevi çağıramaz','select pc_yaz(1,null,array[1,2,3,4],true)','permission denied');
select pg_temp.hata('anon öğretmen işlevini çağıramaz','select ogt_pc_subeler()','permission denied');
select pg_temp.kim('08');
select pg_temp.hata('zümre başkanı başkasının dünyasını açamaz',$$select ogt_pc_ac('00000000-0000-4000-8000-0000000000a1',20)$$,'yalnız şubenin');
select pg_temp.hata('zümre başkanı geri alamaz',$$select ogt_pc_geri('00000000-0000-4000-8000-0000000000a1',null,10)$$,'yalnız şubenin');
select pg_temp.kim('03');
select pg_temp.hata('listede olmayan süre',$$select ogt_pc_ac('00000000-0000-4000-8000-0000000000a1',999)$$,'listeden'); select pg_temp.hata('öğretmen tablo okuyamaz','select * from pc_gunluk','permission denied');
select pg_temp.ol('öğretmen açtı',(ogt_pc_ac(:S,40)#>>'{subeler,0,kalan}')::int between 2390 and 2400);
select ogt_pc_gir(:S,0,'1-2-3-4') is null; 
select pg_temp.kim('anon');
select pg_temp.ol('öğrenci girdi, adı yok',(ogr_pc_gir('jeton1',0,'9<b>-1-1-1')->>'no')::int=2); select ogr_pc_gir('jeton2',0,'') is null;
select pg_temp.hata('başka şubenin öğrencisi giremez',$$select ogr_pc_gir('baska',0)$$,'kapalı'); select pg_temp.hata('bitmiş jeton',$$select ogr_pc_gir('bitmis',0)$$,'Oturumun bitti'); select pg_temp.hata('uydurma jeton',$$select ogr_pc_es('x',0,0,'')$$,'Oturumun bitti'); select pg_temp.hata('boş jeton',$$select ogr_pc_durum(null)$$,'Oturumun bitti'); select pg_temp.hata('olmayan dünya',$$select ogr_pc_gir('jeton1',7)$$,'yok');
select pg_temp.ol('görünüş temizlenir',(select gor from jsonb_to_recordset(ogr_pc_kisiler('jeton1')) as x(gor text,no int) where no=2)='9-1-1-1');
create temp table r(k text primary key,v jsonb); grant all on r to public;
insert into r values('a',ogr_pc_es('jeton1',0,0,'400,400,400,10;5,0,0,11',2,array[40,40,40,48, 41,40,40,50, 40,40,40,53]));
select pg_temp.ol('kendi değişikliği geri gelir, sırayla',(select v->'d' from r where k='a')='[40,40,40,48,41,40,40,50,40,40,40,53]'::jsonb);
insert into r values('b',ogr_pc_es('jeton2',0,0,'0,400,0,1',0,'{}'));
select pg_temp.ol('arkadaş görür',(select v->'d' from r where k='b')=(select v->'d' from r where k='a')); select pg_temp.ol('arkadaşın yolu ve işareti',(select v->'k' from r where k='b')::text like '%400,400,400,10;5,0,0,11", 2]%');
insert into r values('c',ogr_pc_es('jeton2',(select (v->>'s')::bigint from r where k='b'),(select (v->>'t')::bigint from r where k='b')+700,'0,400,0,1',0,'{}'));
select pg_temp.ol('değişen yoksa boş',(select v->'d' from r where k='c')='[]'::jsonb and (select v->'k' from r where k='c')='[]'::jsonb);
insert into r values('d',ogr_pc_es('jeton1',0,0,'0,400,0,1',0,array[0,38,0,0, 13,38,-14,48, 15,38,15,1, 15,39,15,42, 15,40,15,300, 15,41,15,255, 15,95,15,48, 15,0,15,48, 15,42,15,60]));
select pg_temp.ol('meydan, öz taş, geçit, olmayan blok reddedilir',(select jsonb_array_length(v->'r')/4 from r where k='d')=6); reset role;
select pg_temp.ol('yeni bloklar (66-68) konur, ötesi konmaz', pc_blok_olur(66) and pc_blok_olur(249) and not pc_blok_olur(250) and not pc_blok_olur(255) and not pc_blok_olur(41) and not pc_blok_olur(47));
select pg_temp.ol('yalnız geçerli olan yazıldı',(select count(*) from pc_gunluk where yeni=60)=1 and (select count(*) from pc_gunluk)=4); select pg_temp.kim('anon');
insert into r values('e',ogr_pc_es('jeton1',0,0,'0,400,0,1',0,array[500,40,500,48])); select pg_temp.ol('uzağa blok konmaz',(select v->'r' from r where k='e')='[500,40,500,255]'::jsonb);
insert into r values('e2',ogr_pc_es('jeton1',0,0,'zararlı''; drop',0,array[50,40,50,48])); select pg_temp.ol('bozuk yol: değişiklik yok',(select jsonb_array_length(v->'r') from r where k='e2')=4);
select ogr_pc_es('jeton1',0,0,'400,400,400,1',0,array(select unnest(array[60+g%16,41+g/16,60,48]) from generate_series(0,79) g)) is null from generate_series(1,6);
insert into r values('k',ogr_pc_es('jeton1',0,0,'400,400,400,1',0,array(select unnest(array[60+g%16,50+g/16,62,48]) from generate_series(0,79) g))); select pg_temp.ol('10 saniyede 500 blok sınırı',(select jsonb_array_length(v->'r')/4 from r where k='k')=80);
insert into r values('bl',ogr_pc_bolge('jeton2',array[0,0,0,0,-1,0])); select pg_temp.ol('bölge değişenleri verir, tekrar etmez',(select v->'p'->0->>3 from r where k='bl') is not null and (select jsonb_array_length(v->'p') from r where k='bl')=(select count(distinct x) from r, jsonb_array_elements(v->'p') x where k='bl')); reset role;
select pg_temp.ol('dolu bölüm base64, seyrek liste',(select bool_and(case when dolu>640 then true else (select count(*) from generate_series(0,4095) i where get_byte(veri,i)<>255)=dolu end) from pc_parca)); select pg_temp.kim('anon');
insert into r values('y',ogr_pc_es('jeton1',0,0,'400,400,400,1',0,'{}',3,0)); select ogr_pc_es('jeton2',0,0,'400,400,400,1',0,'{}',3,1) is null; insert into r values('y2',ogr_pc_es('jeton2',0,0,'400,400,400,1',0,'{}',44,0)); select pg_temp.ol('yıldız bir kez sayılır, aralık dışı alınmaz',(select v->'yl' from r where k='y2')='[3]'::jsonb and (ogr_pc_durum('jeton2')->>'yildiz')::int=1);
-- öğretmen yönetimi
select pg_temp.kim('03'); select ogt_pc_yapim(:S,2,false); select pg_temp.kim('anon');
insert into r values('t1',ogr_pc_es('jeton1',0,0,'400,400,400,1',0,array[42,40,42,48])),('t2',ogr_pc_es('jeton2',0,0,'400,400,400,1',0,array[43,40,43,49])); select pg_temp.ol('tek öğrencinin yapımı kapanır, öbürü yapar',(select v->>'y' from r where k='t1')='false' and (select v?'r' from r where k='t1') and (select v->>'y' from r where k='t2')='true' and not (select v?'r' from r where k='t2'));
select ogr_pc_gir('jeton1',0,'') is null; insert into r values('t3',ogr_pc_es('jeton1',0,0,'400,400,400,1',0,'{}')); select pg_temp.ol('çıkıp girince kapalı kalır',(select v->>'y' from r where k='t3')='false');
select pg_temp.kim('03'); select ogt_pc_yapim(:S,2,true); select ogt_pc_yapim(:S,null,false); insert into r values('o1',ogt_pc_es(:S,0,0,'400,400,400,1',0,array[44,40,44,51])); select pg_temp.kim('anon'); insert into r values('t4',ogr_pc_es('jeton2',0,0,'400,400,400,1',0,'{}')); select pg_temp.ol('sınıfın yapımı durunca öğretmen yapar, öğrenci yapamaz',not (select v?'r' from r where k='o1') and (select v->>'y' from r where k='t4')='false');
select pg_temp.kim('03'); select ogt_pc_yapim(:S,null,true); select ogt_pc_cagir(:S,1,99999,40,-5); select pg_temp.kim('anon'); insert into r values('ca',ogr_pc_es('jeton2',0,0,'400,400,400,1',0,'{}')); select pg_temp.ol('çağrı sınır içinde gelir',(select v->'c'->>'x' from r where k='ca')='1023' and (select v->'c'->>'dunya' from r where k='ca')='1');
-- geri alma: jeton2, jeton1'in yerini değiştirdi; jeton1 geri alınınca o yer kalır
select ogr_pc_es('jeton2',0,0,'400,400,400,1',0,array[41,40,40,55]) is null; select pg_temp.kim('03'); select pg_temp.ol('geri alma çalıştı',ogt_pc_geri(:S,2,60)>70); reset role;
create function pg_temp.b(x int,y int,z int) returns int language sql as $$ select coalesce((select get_byte(p.veri,(y&15)*256+(z&15)*16+(x&15)) from pc_parca p join pc_dunya d on d.id=p.dunya_id where d.no=0 and p.cx=x>>4 and p.cz=z>>4 and p.cy=y>>4),255) $$;
select pg_temp.ol('geri alınan doğal haline döndü',pg_temp.b(40,40,40)=255 and pg_temp.b(61,41,60)=255); select pg_temp.ol('başkasının sonradan yaptığı kaldı',pg_temp.b(41,40,40)=55 and pg_temp.b(43,40,43)=49 and pg_temp.b(44,40,44)=51);
select pg_temp.kim('03'); select ogt_pc_geri(:S,null,60) is null; reset role; select pg_temp.ol('herkesi geri alma',(select sum(dolu) from pc_parca)=0);
-- 67: kapı, sandık, ev eşyası. Sandık (60,40,60), kapı (62,40,60)-(62,41,60), buzdolabı (64,40,60)-(64,41,60)
select pg_temp.kim('anon'); select ogr_pc_gir('jeton1',0,'') is null, ogr_pc_gir('jeton2',0,'') is null; select ogr_pc_es('jeton1',0,0,'600,400,600,1') is null, ogr_pc_es('jeton2',0,0,'600,400,600,1') is null;
reset role; update pc_kisi set kota=0; select pg_temp.kim('anon');
insert into r values('xe1',ogr_pc_es('jeton1',0,0,'600,400,600,1',0,array[60,40,60,110,62,40,60,77,62,41,60,77,64,40,60,188,64,41,60,188,61,40,61,250,61,41,61,254])); select pg_temp.ol('eşya blokları kabul, 249 üstü ret',(select v->'r' from r where k='xe1')='[61,40,61,255,61,41,61,255]');
insert into r values('xs0',ogr_pc_sandik('jeton1',60,40,60)); select pg_temp.ol('boş sandık açılır',(select v->'ic' from r where k='xs0')='[]');
insert into r values('xs1',ogr_pc_sandik('jeton1',60,40,60,'koy',0,200,60)); insert into r values('xs2',ogr_pc_sandik('jeton2',60,40,60,'koy',0,200,60)); insert into r values('xs3',ogr_pc_sandik('jeton1',60,40,60));
select pg_temp.ol('iki öğrencinin koyduğu birleşir, 99 dolunca yeni göz, ikisi de görür',(select v->'ic' from r where k='xs3')='[200,99,200,21]' and (select v->'ic' from r where k='xs2')=(select v->'ic' from r where k='xs3'));
select pg_temp.ol('son dokunan görünür',(select v->>'kim' from r where k='xs3') is not null and (select v->>'kim' from r where k='xs3')<>(select v->>'kim' from r where k='xs1'));
insert into r values('xs4',ogr_pc_sandik('jeton1',60,40,60,'al',0,200,99)); select pg_temp.ol('alınan göz kapanır',(select v->'ic' from r where k='xs4')='[200,21]');
select pg_temp.hata('olmayan göz alınmaz',$$select ogr_pc_sandik('jeton2',60,40,60,'al',1,200,1)$$,'biri aldı'); select pg_temp.hata('başka eşya alınmaz',$$select ogr_pc_sandik('jeton2',60,40,60,'al',0,201,1)$$,'biri aldı');
select pg_temp.hata('uydurma eşya konmaz',$$select ogr_pc_sandik('jeton1',60,40,60,'koy',0,9999,1)$$,'konmaz'); select pg_temp.hata('eksi adet',$$select ogr_pc_sandik('jeton1',60,40,60,'koy',0,200,-5)$$,'Adet'); select pg_temp.hata('sandık olmayan yer',$$select ogr_pc_sandik('jeton1',62,40,60)$$,'sandık yok');
select pg_temp.hata('başka şube sandığa bakamaz',$$select ogr_pc_sandik('baska',60,40,60)$$,'Dünya|dünya'); select pg_temp.hata('anon sandık tablosu','select * from pc_sandik','permission denied'); select pg_temp.hata('anon iç sandık işlevi',$$select pc_sandik_is(1,null,true,1,1,1,'bak',0,0,0)$$,'permission denied');
do $$ begin for i in 1..17 loop perform ogr_pc_sandik('jeton1',60,40,60,'koy',0,300+case when i>10 then 0 else i end,1) where i<=10; perform ogr_pc_sandik('jeton1',60,40,60,'koy',0,1+i,1) where i>10; end loop; end $$;
select pg_temp.hata('18 göz dolunca almaz',$$select ogr_pc_sandik('jeton1',60,40,60,'koy',0,30,1)$$,'Dolu');
insert into r values('xe2',ogr_pc_es('jeton2',0,0,'600,400,600,1',0,array[60,40,60,0])); select pg_temp.ol('dolu sandık kırılmaz',(select v->'r' from r where k='xe2')='[60,40,60,110]');
insert into r values('xb1',ogr_pc_sandik('jeton1',64,40,60,'koy',0,202,2)); insert into r values('xe3',ogr_pc_es('jeton2',0,0,'600,400,600,1',0,array[64,41,60,0])); select pg_temp.ol('dolu buzdolabının üstü de kırılmaz',(select v->'r' from r where k='xe3')='[64,41,60,188]');
insert into r values('xb2',ogr_pc_sandik('jeton1',64,40,60,'al',0,202,2)),('xe4',ogr_pc_es('jeton2',0,0,'600,400,600,1',0,array[64,40,60,0,64,41,60,0])); select pg_temp.ol('boş buzdolabı kırılır',(select v->'r' from r where k='xe4') is null);
select ogr_pc_es('jeton1',0,0,'900,400,600,1') is null; select pg_temp.hata('uzaktan sandık açılmaz',$$select ogr_pc_sandik('jeton1',60,40,60)$$,'yaklaş'); select ogr_pc_es('jeton1',0,0,'600,400,600,1') is null;
-- yapım kapalıyken kapı döner, başka bir şey olmaz; sandığa yalnız bakılır
select pg_temp.kim('03'); select ogt_pc_yapim(:S,null,false); select pg_temp.kim('anon');
insert into r values('xk1',ogr_pc_es('jeton1',0,0,'600,400,600,1',0,array[62,40,60,81,62,41,60,81])); select pg_temp.ol('yapım kapalıyken kapı açılır',(select v->'r' from r where k='xk1') is null);
insert into r values('xk2',ogr_pc_es('jeton2',0,0,'600,400,600,1',0,'{}')); select pg_temp.ol('öbür öğrenci kapıyı açık görür',(select v->'d' from r where k='xk2') @> '[62,40,60,81]' and (select (v->'d')::text from r where k='xk2') like '%62, 41, 60, 81%');
insert into r values('xk3',ogr_pc_es('jeton1',0,0,'600,400,600,1',0,array[62,40,60,77,62,42,60,2])),('xk4',ogr_pc_es('jeton1',0,0,'600,400,600,1',0,array[62,40,60,78])); select pg_temp.ol('yapım kapalıyken kapıyla birlikte blok konmaz, kapı dönmez',(select v->'r' from r where k='xk3') is not null and (select v->'r' from r where k='xk4') is not null);
select pg_temp.hata('yapım kapalıyken eşya alınmaz',$$select ogr_pc_sandik('jeton1',60,40,60,'al',0,200,1)$$,'Yapım'); select pg_temp.ol('yapım kapalıyken içine bakılır',(ogr_pc_sandik('jeton1',60,40,60)->>'y')='false');
select pg_temp.kim('03'); select ogt_pc_yapim(:S,null,true); select ogt_pc_gir(:S,0,'') is null; select ogt_pc_es(:S,0,0,'600,400,600,1') is null; select pg_temp.ol('öğretmen sandığı görür',jsonb_array_length(ogt_pc_sandik(:S,60,40,60)->'ic')=36);
select pg_temp.kim('08'); select pg_temp.hata('başka öğretmen sandığı açamaz',$$select ogt_pc_sandik('00000000-0000-4000-8000-0000000000a1',60,40,60)$$,'yalnız şubenin');
select pg_temp.kim('03'); select ogt_pc_geri(:S,null,60) is null; reset role; select pg_temp.ol('geri alınan sandık içiyle kalkar',(select count(*) from pc_sandik where cardinality(icerik)>0)=0 and pg_temp.b(60,40,60)=255);
-- 68: düzenek, macera eşyası, çanta anahtarı
select pg_temp.kim('anon'); insert into r values('g1',ogr_pc_gir('jeton1',0,'')),('g2',ogr_pc_gir('jeton2',0,'')),('g3',ogr_pc_gir('jeton1',1,'')); select ogr_pc_gir('jeton1',0,'') is null;
select pg_temp.ol('çanta anahtarı kişiye özel, dünyadan bağımsız',(select v->>'k' from r where k='g1')<>(select v->>'k' from r where k='g2') and (select v->>'k' from r where k='g1')=(select v->>'k' from r where k='g3') and length((select v->>'k' from r where k='g1'))=12); reset role; update pc_kisi set kota=0; select pg_temp.kim('anon');
insert into r values('d1',ogr_pc_es('jeton1',0,0,'600,400,600,1,17,3',0,array[60,40,62,226,61,40,62,224,62,40,62,232,63,40,62,212,64,40,62,249])); select pg_temp.ol('düzenek ve tarla blokları konur',not (select v?'r' from r where k='d1'));
insert into r values('d2',ogr_pc_es('jeton2',0,0,'600,400,600,1',0,'{}')); select pg_temp.ol('taşıt ve evcil hayvan yolun sonunda arkadaşa gider',(select v->'k' from r where k='d2')::text like '%600,400,600,1,17,3%');
select pg_temp.kim('03'); select ogt_pc_yapim(:S,null,false); select pg_temp.kim('anon');
insert into r values('d3',ogr_pc_es('jeton1',0,0,'600,400,600,1',0,array[60,40,62,227,61,40,62,225,62,40,62,233])); select pg_temp.ol('yapım kapalıyken kol lambayı yakar',not (select v?'r' from r where k='d3'));
insert into r values('d4',ogr_pc_es('jeton1',0,0,'600,400,600,1',0,array[60,40,62,226,61,40,62,0])),('d5',ogr_pc_es('jeton1',0,0,'600,400,600,1',0,array[63,40,62,213])); select pg_temp.ol('yapım kapalıyken kablo sökülmez, tarla ekilmez',(select v?'r' from r where k='d4') and (select v?'r' from r where k='d5'));
select pg_temp.kim('03'); select ogt_pc_yapim(:S,null,true); select pg_temp.kim('anon'); select ogr_pc_es('jeton1',0,0,'600,400,600,1',0,array[60,40,60,109]) is null;
insert into r values('d6',ogr_pc_sandik('jeton1',60,40,60,'koy',0,329,3)),('d7',ogr_pc_sandik('jeton1',60,40,60,'koy',0,237,1)); select pg_temp.ol('macera eşyası ve düzenek sandığa girer',(select v->'ic' from r where k='d7')='[329,3,237,1]'); select pg_temp.hata('açık lamba, büyük ekin sandığa girmez',$$select ogr_pc_sandik('jeton1',60,40,60,'koy',0,233,1)$$,'konmaz'); select pg_temp.hata('341 sandığa girmez',$$select ogr_pc_sandik('jeton1',60,40,60,'koy',0,341,1)$$,'konmaz'); reset role;
-- 74: Çarşı Kasabası, arsa, çanta, kural, çağrı
select pg_temp.ol('arsa numaraları sayfadakiyle aynı',pc_arsa_no(-70,-70)=1 and pc_arsa_no(-57,-57)=1 and pc_arsa_no(56,56)=64 and pc_arsa_no(69,69)=64 and pc_arsa_no(-75,0)=0 and pc_arsa_no(74,0)=0 and pc_arsa_no(-71,-60)=-1 and pc_arsa_no(0,0)=-1 and pc_arsa_no(71,71)=-1 and (select count(distinct pc_arsa_no(x,z)) from generate_series(-74,73) x, generate_series(-74,73) z where pc_arsa_no(x,z)>0)=48);
select pg_temp.kim('anon'); insert into r values('c1',ogr_pc_gir('jeton1',5,'')),('c2',ogr_pc_gir('jeton2',5,'')); select pg_temp.ol('kasabaya girilir, arsa boş, kural 0',(select v->>'ku' from r where k='c1')='0' and (select v->'arsa' from r where k='c1')='[]' and not (select v?'c' from r where k='c1'));
select pg_temp.hata('6. dünya yok',$$select ogr_pc_gir('jeton1',6,'')$$,'Böyle bir dünya'); reset role; update pc_kisi set kota=0; select pg_temp.kim('anon');
insert into r values('c3',ogr_pc_es('jeton1',0,0,'-650,390,-650,1',0,array[-65,39,-65,16])); select pg_temp.ol('boş arsaya kurulmaz',(select v->'r' from r where k='c3')='[-65,39,-65,255]');
insert into r values('c4',ogr_pc_arsa('jeton1','al',1)); select pg_temp.ol('arsa alınır',jsonb_array_length((select v from r where k='c4'))=1 and (select v->0->>0 from r where k='c4')='1' and (select (v->0->>3) from r where k='c4')=(select v->>'no' from r where k='c1'));
select pg_temp.hata('ikinci arsa alınmaz',$$select ogr_pc_arsa('jeton1','al',2)$$,'Zaten'); select pg_temp.hata('başkasının arsası alınmaz',$$select ogr_pc_arsa('jeton2','al',1)$$,'az önce'); select pg_temp.hata('çarşı arsa değildir',$$select ogr_pc_arsa('jeton2','al',19)$$,'Böyle bir arsa'); select pg_temp.hata('65 yok',$$select ogr_pc_arsa('jeton2','al',65)$$,'Böyle bir arsa'); select pg_temp.hata('başka şube arsa alamaz',$$select ogr_pc_arsa('baska','al',3)$$,'gir|kapalı');
insert into r values('c5',ogr_pc_es('jeton1',0,0,'-650,390,-650,1',0,array[-65,39,-65,16, -72,39,-65,16, -64,39,-65,77, -64,40,-65,77, -63,39,-65,109, -80,39,-65,16])); select pg_temp.ol('sahibi kurar, yola kurulmaz, kasabanın dışı serbest',(select v->'r' from r where k='c5')='[-72,39,-65,255]');
insert into r values('c6',ogr_pc_es('jeton2',0,0,'-650,390,-650,1',0,array[-65,39,-65,0, -64,39,-65,81, -64,40,-65,81])); select pg_temp.ol('arkadaş kıramaz ama kapıyı açar',(select v->'r' from r where k='c6')='[-65,39,-65,16]' and (select jsonb_array_length(v->'ar') from r where k='c6')=1);
select ogr_pc_sandik('jeton1',-63,39,-65,'koy',0,16,5) is null; select pg_temp.ol('arkadaş sandığa bakar',(ogr_pc_sandik('jeton2',-63,39,-65)->>'y')='false' and ogr_pc_sandik('jeton2',-63,39,-65)->'ic'='[16,5]'); select pg_temp.hata('arkadaş sandıktan alamaz',$$select ogr_pc_sandik('jeton2',-63,39,-65,'al',0,16,1)$$,'sahibinin');
select pg_temp.hata('başkasının arsası ortak yapılamaz',$$select ogr_pc_arsa('jeton2','ortak',1,true)$$,'senin değil'); select pg_temp.hata('başkasının arsası bırakılamaz',$$select ogr_pc_arsa('jeton2','birak',1)$$,'senin değil');
select ogr_pc_arsa('jeton1','ortak',1,true) is null; insert into r values('c7',ogr_pc_es('jeton2',0,0,'-650,390,-650,1',0,array[-62,39,-65,17])); select pg_temp.ol('ortak arsaya arkadaş da kurar',not (select v?'r' from r where k='c7') and (ogr_pc_sandik('jeton2',-63,39,-65,'al',0,16,1)->'ic')='[16,4]'); select ogr_pc_arsa('jeton1','ortak',1,false) is null;
insert into r values('c8',ogr_pc_es('jeton2',0,0,'-650,390,-650,1',0,array[0,39,20,16, -36,38,0,0])); select pg_temp.ol('çarşı ve yol değişmez',(select jsonb_array_length(v->'r') from r where k='c8')=8);
-- çanta
select ogr_pc_canta('jeton1','{"e":{"16":5,"305":2},"can":18,"en":71.25,"z":{},"sv":4,"ev":{"tur":"kedi","r":1},"bas":{"elektrik":1}}') is null; select pg_temp.ol('çanta girişte geri gelir',(ogr_pc_gir('jeton1',5,'')->'c'->>'can')='18'); select pg_temp.ol('çanta kişiye özeldir',not (ogr_pc_gir('jeton2',5,'')?'c'));
select pg_temp.hata('çantaya yazı girmez',$$select ogr_pc_canta('jeton1','{"e":"Merhaba Ayşe"}')$$,'kaydedilemedi'); select pg_temp.hata('uzun sözcük girmez',$$select ogr_pc_canta('jeton1','{"e":"gizlibirmesaj"}')$$,'kaydedilemedi'); select pg_temp.hata('büyük çanta girmez',$$select ogr_pc_canta('jeton1',jsonb_build_object('e',repeat('1 ',4000)))$$,'kaydedilemedi'); select pg_temp.hata('dizi girmez',$$select ogr_pc_canta('jeton1','[1]')$$,'kaydedilemedi');
select pg_temp.hata('anon çanta tablosu','select * from pc_canta','permission denied'); select pg_temp.hata('anon arsa tablosu','select * from pc_arsa','permission denied'); select pg_temp.hata('anon kural değiştiremez',$$select ogt_pc_kural('00000000-0000-4000-8000-0000000000a1',1)$$,'permission denied'); select pg_temp.hata('anon iç arsa işlevi',$$select pc_arsa_is(1,null,true,'al',1,true)$$,'permission denied');
-- çağrı başka dünyadan görünür
select ogr_pc_gir('jeton2',2,'') is null; select ogr_pc_es('jeton2',0,0,'100,400,-200,1',8) is null; insert into r values('c9',ogr_pc_es('jeton1',0,0,'-650,390,-650,1',0,'{}')); select pg_temp.ol('yanıma gelin öbür dünyadan görünür',(select v->'cg'->0->>2 from r where k='c9')='8' and (select v->'cg'->0->>3 from r where k='c9')='2' and (select v->'cg'->0->>4 from r where k='c9')='10' and (select v->'cg'->0->>6 from r where k='c9')='-20');
insert into r values('c10',ogr_pc_es('jeton1',0,(select (v->>'t')::bigint from r where k='c9')+700,'-650,390,-650,1',0,'{}')); select pg_temp.ol('çağrı bir kez gelir',not (select v?'cg' from r where k='c10')); select ogr_pc_es('jeton2',0,0,'100,400,-200,1',9) is null; insert into r values('c11',ogr_pc_es('jeton1',0,0,'-650,390,-650,1',0,'{}')); select pg_temp.ol('9. işaret yoktur',(select v->'cg'->0->>2 from r where k='c11')='8');
-- vuruş ve yaratık yolun sonunda gider
select ogr_pc_gir('jeton2',5,'') is null; select ogr_pc_es('jeton2',0,0,'-650,390,-650,1,4000,0,10002102,41943040') is null; insert into r values('c12',ogr_pc_es('jeton1',0,0,'-650,390,-650,1',0,'{}')); select pg_temp.ol('vuruş ve yaratık arkadaşa ulaşır',(select v->'k' from r where k='c12')::text like '%,4000,0,10002102,41943040%');
-- sınıf kuralı
select pg_temp.kim('08'); select pg_temp.hata('başka öğretmen kural koyamaz',$$select ogt_pc_kural('00000000-0000-4000-8000-0000000000a1',1)$$,'yalnız şubenin'); select pg_temp.hata('başka öğretmen arsa boşaltamaz',$$select ogt_pc_arsa('00000000-0000-4000-8000-0000000000a1','birak',1)$$,'yalnız şubenin');
select pg_temp.kim('03'); select pg_temp.hata('geçersiz kural',$$select ogt_pc_kural('00000000-0000-4000-8000-0000000000a1',6)$$,'geçersiz'); select ogt_pc_kural(:S,9) is null; select pg_temp.kim('anon'); insert into r values('c13',ogr_pc_es('jeton1',0,0,'-650,390,-650,1',0,'{}')); select pg_temp.ol('kural öğrenciye ulaşır',(select v->>'ku' from r where k='c13')='9');
select pg_temp.kim('03'); select ogt_pc_gir(:S,5,'') is null; select pg_temp.hata('öğretmen arsa almaz',$$select ogt_pc_arsa('00000000-0000-4000-8000-0000000000a1','al',5)$$,'öğrenciler'); insert into r values('c14',ogt_pc_es(:S,0,0,'-650,390,-650,1',0,array[-60,39,-65,16, -72,39,-60,17])); select pg_temp.ol('öğretmen her yerde kurar',not (select v?'r' from r where k='c14'));
select pg_temp.ol('öğretmen arsayı boşaltır',ogt_pc_arsa(:S,'birak',1)='[]'::jsonb); select ogt_pc_canta(:S,'{"can":20}') is null; select ogt_pc_cagir(:S,5,0,40,0); select pg_temp.kim('anon'); insert into r values('c15',ogr_pc_es('jeton1',0,0,'-650,390,-650,1',0,'{}')); select pg_temp.ol('öğretmen kasabaya çağırır',(select v->'c'->>'dunya' from r where k='c15')='5'); reset role;
-- silinen öğrencinin arsası ve çantası dünya açılınca gider
insert into pc_arsa(dunya_id,no,kisi,ad) select id,7,gen_random_uuid(),'Silinen' from pc_dunya where no=5; insert into pc_canta(oyun_id,kisi,veri) select id,gen_random_uuid(),'{}' from pc_oyun; select pg_temp.kim('03'); select ogt_pc_ac(:S,40) is null; reset role; select pg_temp.ol('silinen öğrencinin izi temizlenir',(select count(*) from pc_arsa)=0 and (select count(*) from pc_canta)=2);
-- kapat, süre biter, pay dolar, modül kapanır
select pg_temp.kim('03'); select ogt_pc_ac(:S,0) is null; select pg_temp.kim('anon'); select pg_temp.ol('kapanınca eşleşme durur',(ogr_pc_es('jeton1',0,0,'')->>'kapali')='true'); select pg_temp.hata('kapalıyken girilmez',$$select ogr_pc_gir('jeton1',0)$$,'kapalı'); reset role;
insert into pc_kullanim select date_trunc('month',now()),id,2100000000 from pc_oyun; select pg_temp.kim('03'); select pg_temp.hata('aylık pay dolunca açılmaz',$$select ogt_pc_ac('00000000-0000-4000-8000-0000000000a1',20)$$,'payını doldurdu'); reset role; update sistem_modulleri set aktif=false where kod='polatcraft'; select pg_temp.kim('03'); select pg_temp.hata('modül kapalı: öğretmen','select ogt_pc_subeler()','kapalı'); select pg_temp.kim('anon'); select pg_temp.hata('modül kapalı: öğrenci',$$select ogr_pc_durum('jeton1')$$,'kapalı'); reset role;
delete from subeler where id=:S; select pg_temp.ol('şube silinince dünyası da silinir',(select count(*) from pc_oyun)=0 and (select count(*) from pc_dunya)=0 and (select count(*) from pc_parca)=0);
\pset tuples_only on
select 'KALDI '||ad from sonuc where not ok; select count(*)||' denetim, '||count(*) filter(where not ok)||' kusur' from sonuc;

reset role; do $$ begin if exists(select 1 from sonuc where not ok) or (select count(*) from sonuc) < 112 then raise exception 'PolatCraft denetimi kaldı'; end if; end $$;
rollback;
