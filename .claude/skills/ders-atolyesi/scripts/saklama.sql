-- Saklama süresi (95, 6.87): ayrılma günü, liste, kapalı modül, silme, arşiv. Yalnız uydurma veri; geri alınır.
begin;
create function pg_temp.kim(u text) returns void language plpgsql as $$ begin execute 'reset role'; perform set_config('t.uid','00000000-0000-4000-8000-0000000000'||u,false); execute 'set role authenticated'; end $$;
create temp table s (k text primary key, d text); grant all on s to authenticated;
do $$
declare v_s uuid := (select sube_id from ogrenciler where id = (select v_ogr from ilerleme_kim('jeton1'))); a uuid; b uuid; c uuid;
begin
  if (select aktif from sistem_modulleri where kod = 'saklama_silme') then raise exception 'modül kapalı gelmeliydi'; end if;
  insert into ogrenciler (sube_id, etiket, aktif, gorunen_ad) values (v_s, 'ESKI1', true, 'Eski Bir') returning id into a;
  insert into ogrenciler (sube_id, etiket, aktif, gorunen_ad) values (v_s, 'YENI1', true, 'Yeni Bir') returning id into b;
  insert into ogrenciler (sube_id, etiket, aktif, gorunen_ad) values (v_s, 'GERI1', true, 'Geri Gelen') returning id into c;
  if (select ayrilma from ogrenciler where id = a) is not null then raise exception 'etkin öğrencide ayrılma günü var'; end if;
  update ogrenciler set aktif = false where id in (a, b, c);
  if (select count(*) from ogrenciler where id in (a, b, c) and ayrilma > now() - interval '1 minute') <> 3 then raise exception 'pasife alınınca ayrılma yazılmadı'; end if;
  update ogrenciler set gorunen_ad = 'Eski Bir!', ayrilma = now() - interval '9 years' where id = a;
  if (select ayrilma from ogrenciler where id = a) < now() - interval '1 day' then raise exception 'ayrılma günü elle değiştirildi'; end if;
  update ogrenciler set aktif = true where id = c;
  if (select ayrilma from ogrenciler where id = c) is not null then raise exception 'geri gelende ayrılma kaldı'; end if;
  -- uydurma eski günler (tetikleyici dışından)
  alter table ogrenciler disable trigger ogrenciler_ayrilma;
  update ogrenciler set ayrilma = now() - interval '13 months' where id = a;
  update ogrenciler set ayrilma = now() - interval '11 months' where id = b;
  alter table ogrenciler enable trigger ogrenciler_ayrilma;
  insert into veli_izinleri (ogrenci_id, surum, ad, yakinlik, izinler, zaman) values
    (a, 1, 'Eski Veli', 'anne', '{"drive":true}', now() - interval '14 months'),
    (c, 1, 'Geri Veli', 'baba', '{"drive":true}', now() - interval '4 years'),
    (c, 1, 'Geri Veli', 'baba', '{"drive":false}', now() - interval '2 years');
  insert into veli_izin_arsivi (id, ogrenci_id, surum, ad, yakinlik, izinler, zaman, silinme) values
    (-1, gen_random_uuid(), 1, 'Arşiv Veli', 'anne', '{}', now() - interval '5 years', now() - interval '4 years');
  insert into s values ('a', a), ('b', b), ('c', c);
end $$;
select pg_temp.kim('03');
do $$ declare h text; begin begin perform saklama_listesi(); h := ''; exception when others then h := sqlerrm; end; if h not like '%yetkin%' then raise exception 'öğretmen listeyi gördü'; end if; end $$;
select pg_temp.kim('08');
do $$
declare v jsonb := saklama_listesi(); h text; a text := (select d from s where k = 'a');
begin
  if v -> 'acik' <> 'false' or jsonb_array_length(v -> 'ogrenciler') <> 1 or v -> 'ogrenciler' -> 0 ->> 'id' <> a then raise exception 'liste yanlış %', v; end if;
  if (v ->> 'eski_izin')::int <> 1 or (v ->> 'arsiv')::int <> 1 then raise exception 'izin sayıları yanlış %', v; end if;
  begin perform saklama_sil(); h := ''; exception when others then h := sqlerrm; end;
  if h not like '%kapalı%' then raise exception 'kapalı modülle silindi'; end if;
  if not exists (select 1 from ogrenciler where id = a::uuid) then raise exception 'liste bir şey sildi'; end if;
end $$;
reset role;
update sistem_modulleri set aktif = true where kod = 'saklama_silme';
select pg_temp.kim('08');
insert into s values ('sil1', saklama_sil()::text), ('sil2', saklama_sil()::text);
reset role;
do $$
declare v jsonb := (select d from s where k = 'sil1'); a uuid := (select d from s where k = 'a'); b uuid := (select d from s where k = 'b'); c uuid := (select d from s where k = 'c');
begin
  if v <> '{"ogrenci":1,"eski_izin":1,"arsiv":1}' then raise exception 'silme sayıları %', v; end if;
  if exists (select 1 from ogrenciler where id = a) or not exists (select 1 from ogrenciler where id = b) or not exists (select 1 from ogrenciler where id = c) then raise exception 'yanlış öğrenci silindi'; end if;
  if (select count(*) from veli_izinleri where ogrenci_id = c) <> 1 or (select izinler from veli_izinleri where ogrenci_id = c) <> '{"drive":false}' then raise exception 'geçerli izin silindi ya da eskisi kaldı'; end if;
  if (select count(*) from veli_izin_arsivi) <> 1 or (select ad from veli_izin_arsivi) <> 'Eski Veli' or (select ogrenci from veli_izin_arsivi) <> 'Eski Bir!' then raise exception 'arşiv yanlış'; end if;
  if (select d from s where k = 'sil2')::jsonb <> '{"ogrenci":0,"eski_izin":0,"arsiv":0}' then raise exception 'ikinci silme bir şey buldu'; end if;
  raise notice 'saklama süresi: tamam';
end $$;
set role anon;
do $$ declare h text; begin begin perform * from veli_izin_arsivi; h := ''; exception when others then h := sqlerrm; end; if h = '' then raise exception 'arşiv dışarı açık'; end if; end $$;
reset role;
rollback;
