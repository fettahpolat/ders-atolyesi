-- 107: dili değişen işlevler aynı cevabı veriyor mu (6.91). Önce kur.sh. Kendi verisini kurar, sonunda geri alır.
\set ON_ERROR_STOP 1
begin;
create function pg_temp.olmali(ad text, ok boolean) returns void language plpgsql as $$begin if ok is distinct from true then raise exception 'TUTMADI: %', ad; end if; raise notice 'tamam: %', ad; end$$;
select pg_temp.olmali('sık çağrılan işlevlerde "language sql" kalmadı', not exists (
  select 1 from pg_proc p join pg_language l on l.oid = p.prolang where pronamespace = 'public'::regnamespace and l.lanname = 'sql'
     and proname in ('ogr_token_bul','sube_arsivde_mi','modul_acik','cevrimici_mi','grup_uyesi_mi','grup_okunmamis','ogr_mesaj_okunmamis','ogr_arkadas_okunmamis','yetkim','aktif_mi','subeyi_gorur_mu','subede_yetkim','ogt_mesaj_ozet')));
set local session_replication_role = replica;
delete from arkadas_mesajlar; delete from mesajlar; delete from ogrenci_nabiz;
insert into arkadas_mesajlar(sube_id, gonderen_id, alici_id, metin, okundu, kaldirildi, olusturma)
select '00000000-0000-4000-8000-0000000000a1', ('00000000-0000-4000-8000-0000000000b'||g)::uuid, ('00000000-0000-4000-8000-0000000000b'||a)::uuid, m, ok, ka, now() - z
  from (values (2,1,'eski',now(),null::timestamptz,interval '3 hour'), (2,1,'yeni 1',null,null,interval '2 hour'), (1,2,'benden',null,null,interval '1 hour'), (2,1,'silinen',null,now(),interval '1 minute')) v(g,a,m,ok,ka,z);
insert into mesajlar(sube_id, ogrenci_id, yon, metin, dosya_ad, okundu, olusturma)
select '00000000-0000-4000-8000-0000000000a1', '00000000-0000-4000-8000-0000000000b1', y, m, d, ok, now() - z
  from (values ('ogr','ilk',null,now(),interval '3 hour'), ('ogr','iki',null,null,interval '2 hour'), ('ogt','yanıt',null,null,interval '1 hour'), ('ogr',null,'ek.png',null,interval '1 minute')) v(y,m,d,ok,z);
insert into ogrenci_nabiz values ('00000000-0000-4000-8000-0000000000b2', now()), ('00000000-0000-4000-8000-0000000000b3', now() - interval '10 minutes');
set local session_replication_role = default;

create temp table a on commit drop as select x from jsonb_array_elements(ogr_arkadaslar('jeton1')->'arkadaslar') x;
select pg_temp.olmali('arkadaş listesi: iki kişi, kendisi yok', (select count(*) = 2 and bool_and(x->>'id' not like '%b1') from a));
select pg_temp.olmali('son mesaj kaldırılmamış en yenisi, yönü doğru, okunmamış bir', (select x->>'son_metin' = 'benden' and (x->>'son_benden')::boolean and (x->>'okunmamis')::int = 1 and (x->>'cevrimici')::boolean from a where x->>'id' like '%b2'));
select pg_temp.olmali('yazışmadığı arkadaş: son mesaj boş, çevrimdışı', (select x->'son_metin' = 'null' and x->'son_benden' = 'null' and (x->>'okunmamis')::int = 0 and not (x->>'cevrimici')::boolean from a where x->>'id' like '%b3'));
select pg_temp.olmali('sayaçlar: öğretmenden 1, arkadaştan 1', ogr_mesaj_okunmamis('jeton1') = 1 and ogr_arkadas_okunmamis('jeton1') = 1);
select pg_temp.olmali('bilinmeyen ve boş jeton', ogr_token_bul('yok') is null and ogr_token_bul(null) is null and ogr_mesaj_okunmamis('yok') = 0);
update ogrenci_oturumlari set bitis = now() - interval '1 second' where anahtar = 'jeton2';
select pg_temp.olmali('süresi dolan jeton', ogr_token_bul('jeton2') is null and not cevrimici_mi('00000000-0000-4000-8000-0000000000b2'));

select set_config('t.uid', '00000000-0000-4000-8000-000000000003', true);
select pg_temp.olmali('öğretmenin yazışma özeti', (select x->>'son_metin' = '📎 ek.png' and x->>'son_yon' = 'ogr' and (x->>'okunmamis')::int = 2 from jsonb_array_elements(ogt_mesaj_ozet()) x where x->>'ogrenci_id' like '%b1'));
select pg_temp.olmali('yazışması olmayan öğrenci de özette', (select x->'son_zaman' = 'null' and (x->>'okunmamis')::int = 0 from jsonb_array_elements(ogt_mesaj_ozet()) x where x->>'ogrenci_id' like '%b3'));
select pg_temp.olmali('kendi şubesini görür ve yönetir', subeyi_gorur_mu('00000000-0000-4000-8000-0000000000a1') and subede_yetkim('sinif_yonet', '00000000-0000-4000-8000-0000000000a1') and not tam_yetkili());
select set_config('t.uid', '00000000-0000-4000-8000-000000000009', true);
select pg_temp.olmali('başka zümrenin başkanı görmez', not subeyi_gorur_mu('00000000-0000-4000-8000-0000000000a1') and not exists (select 1 from jsonb_array_elements(ogt_mesaj_ozet()) x where x->>'sube_id' like '%a1'));
select set_config('t.uid', '', true);
select pg_temp.olmali('giriş yapmayan: yetki yok, boş değil "hayır"', yetkim('tum_gor') is false and aktif_mi() is false and subeyi_gorur_mu('00000000-0000-4000-8000-0000000000a1') is false and ogt_mesaj_ozet() = '[]'::jsonb and pm_okunmamis() = 0);
insert into sube_arsivi(sube_id) values ('00000000-0000-4000-8000-0000000000a1');
select pg_temp.olmali('arşivlenen sınıfın jetonu geçmez', ogr_token_bul('jeton1') is null);
rollback;
