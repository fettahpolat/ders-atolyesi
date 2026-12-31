-- Veli onayının kanıtı Drive'da (95, 6.74): kurye ad, IP ve tarayıcıyı alır; veritabanında yalnız yeri kalır. Geri alınır.
begin;
create function pg_temp.kim(u text) returns void language plpgsql as $$ begin execute 'reset role'; if u = 'anon' then perform set_config('t.uid','',false); execute 'set role anon'; else perform set_config('t.uid','00000000-0000-4000-8000-0000000000'||u,false); execute 'set role authenticated'; end if; end $$;
create temp table s (k text primary key, d text); grant all on s to authenticated, anon;
do $$
declare o uuid := (select v_ogr from ilerleme_kim('jeton1')); i bigint; v jsonb; x jsonb;
begin
  update dosya_ayar set kurye_ozet = encode(sha256(convert_to('deneme-anahtar', 'utf8')), 'hex'), acik = false where tek;
  delete from veli_izinleri; delete from dosya_cop;
  insert into veli_izinleri (ogrenci_id, surum, ad, yakinlik, izinler, ip, tarayici) values (o, 1, 'Deneme Veli', 'anne', '{"drive":true}', '203.0.113.7', 'Deneme Tarayıcı') returning id into i;
  if jsonb_array_length(kurye_isler('deneme-anahtar') -> 'kanit') <> 0 then raise exception 'taşıma kapalıyken kanıt verildi'; end if;
  update dosya_ayar set acik = true where tek;
  v := kurye_isler('deneme-anahtar');
  if jsonb_array_length(v -> 'kanit') <> 1 or (v -> 'kanit' -> 0 ->> 'id')::bigint <> i then raise exception 'kanıt listesi yanlış %', v -> 'kanit'; end if;
  x := (v -> 'kanit' -> 0 ->> 'v')::jsonb;
  if x ->> 'ad' <> 'Deneme Veli' or x ->> 'ip' <> '203.0.113.7' or x -> 'izinler' <> '{"drive":true}' or x ->> 'zaman' is null then raise exception 'kanıtın içi eksik %', x; end if;
  insert into s values ('i', i), ('v', v -> 'kanit' -> 0 ->> 'v'), ('o', o);
end $$;
-- öğretmen taşınmadan önce metni görür; başka öğretmen göremez
select pg_temp.kim('03');
insert into s select 'once', ogt_veli_kanit((select d::bigint from s where k = 'i'))::text;
select pg_temp.kim('09');
do $$ declare h text; begin begin perform ogt_veli_kanit((select d::bigint from s where k = 'i')); h := ''; exception when others then h := sqlerrm; end; if h not like '%göremezsin%' then raise exception 'başka biri kanıtı açtı'; end if; end $$;
select pg_temp.kim('anon');
do $$ declare h text; begin begin perform kurye_kanit_tasindi('yanlis', 1, 'x', gen_random_uuid(), 'aaaaaaaaaaaa', 'i'); h := ''; exception when others then h := sqlerrm; end; if h not like '%Yetkisiz%' then raise exception 'parolasız taşındı'; end if; end $$;
insert into s select 'yanlis', kurye_kanit_tasindi('deneme-anahtar', (select d::bigint from s where k = 'i'), md5('başka'), gen_random_uuid(), 'aaaaaaaaaaaa', 'i')::text;
insert into s select 'dogru', kurye_kanit_tasindi('deneme-anahtar', (select d::bigint from s where k = 'i'), md5(convert_to((select d from s where k = 'v'), 'utf8')), gen_random_uuid(), 'bbbbbbbbbbbb', 'imza')::text;
insert into s select 'iki', kurye_kanit_tasindi('deneme-anahtar', (select d::bigint from s where k = 'i'), md5(convert_to((select d from s where k = 'v'), 'utf8')), gen_random_uuid(), 'cccccccccccc', 'imza')::text;
select pg_temp.kim('03');
insert into s select 'sonra', ogt_veli_kanit((select d::bigint from s where k = 'i'))::text;
insert into s select 'gecmis', ogt_veli_gecmis((select d::uuid from s where k = 'o'))::text;
reset role;
do $$
declare i bigint := (select d::bigint from s where k = 'i'); z veli_izinleri; once jsonb := (select d::jsonb from s where k = 'once'); sonra jsonb := (select d::jsonb from s where k = 'sonra'); g jsonb := (select d::jsonb from s where k = 'gecmis');
begin
  if convert_from(decode(once ->> 'b64', 'base64'), 'utf8') <> (select d from s where k = 'v') then raise exception 'taşınmadan önce metin dönmedi %', once; end if;
  if (select d from s where k = 'yanlis') <> 'false' then raise exception 'özeti tutmayan kanıt kabul edildi'; end if;
  if (select d from s where k = 'dogru') <> 'true' or (select d from s where k = 'iki') <> 'false' then raise exception 'taşıma sonucu yanlış'; end if;
  select * into z from veli_izinleri where id = i;
  if z.ad is not null or z.ip is not null or z.tarayici is not null or z.kanit_drive <> 'bbbbbbbbbbbb' then raise exception 'ad, IP ya da tarayıcı veritabanında kaldı'; end if;
  if z.izinler <> '{"drive":true}' or z.yakinlik <> 'anne' then raise exception 'cevaplar silindi'; end if;
  if sonra -> 'kurye' ->> 'drive_id' <> 'bbbbbbbbbbbb' or sonra ? 'b64' then raise exception 'taşındıktan sonra yeri dönmedi %', sonra; end if;
  if not (g -> 0 ->> 'kanit')::boolean or g -> 0 ->> 'ad' is not null then raise exception 'geçmiş yanlış %', g; end if;
  if (select count(*) from islem_kaydi where ne = 'veli_kanit_ac') < 2 then raise exception 'kanıtın açılması kaydedilmedi'; end if;
  if jsonb_array_length(kurye_isler('deneme-anahtar') -> 'kanit') <> 0 then raise exception 'taşınan kanıt yeniden verildi'; end if;
  if veli_izni(z.ogrenci_id, 'drive') is not true then raise exception 'izin okunamıyor'; end if;
  begin update veli_izinleri set ad = 'Geri' where id = i; raise exception 'taşınmış kayda ad yazıldı'; exception when check_violation then null; end;
  delete from veli_izinleri where id = i;
  if (select array_agg(drive_id) from dosya_cop) <> array['bbbbbbbbbbbb'] then raise exception 'silinen kaydın kanıtı çöpe yazılmadı'; end if;
  raise notice 'veli kanıtı: tamam';
end $$;
rollback;
