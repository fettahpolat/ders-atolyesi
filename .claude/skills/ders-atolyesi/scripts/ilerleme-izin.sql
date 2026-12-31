-- Oyun ilerlemesi velinin Drive iznine bağlı (94, 6.77): izinsiz öğrenci veritabanına, izinli ve personel Drive'a. Geri alınır.
begin;
do $$
declare v jsonb; v_h text; v_s int; v_o2 uuid := (select v_ogr from ilerleme_kim('jeton2'));
begin
  update dosya_ayar set kurye_ozet = encode(sha256(convert_to('deneme-anahtar', 'utf8')), 'hex') where tek;
  delete from ilerlemeler; delete from dosya_cop; delete from veli_izinleri;
  v := ilerleme_yer('jeton2', 'orman');
  if (v ->> 'drive')::boolean then raise exception 'yanıt vermeyen velinin çocuğu Drive''a yazabiliyor'; end if;
  begin perform ilerleme_yazildi('deneme-anahtar', 'jeton2', 'orman', 0, gen_random_uuid(), 'aaaaaaaaaaaa', 'i', 5); v_h := ''; exception when others then v_h := sqlerrm; end;
  if v_h not like '%Drive iznini%' then raise exception 'izinsiz öğrenci Drive''a yazdı (%)', v_h; end if;
  begin perform ilerleme_db_yaz('yanlis', 'jeton2', 'orman', 0, 'eA=='); v_h := ''; exception when others then v_h := sqlerrm; end;
  if v_h not like '%Yetkisiz%' then raise exception 'parolasız veritabanına yazıldı'; end if;
  v_s := ilerleme_db_yaz('deneme-anahtar', 'jeton2', 'orman', 0, 'eyJiIjoxfQ==');
  if v_s <> 1 then raise exception 'ilk kayıt sürümü %', v_s; end if;
  v := ilerleme_yer('jeton2', 'orman');
  if v ->> 'icerik' <> 'eyJiIjoxfQ==' or v ? 'drive_id' and v ->> 'drive_id' is not null then raise exception 'kayıt yeri yanlış %', v; end if;
  if ilerleme_db_yaz('deneme-anahtar', 'jeton2', 'orman', 0, 'eA==') is not null then raise exception 'ikinci ilk kayıt yazıldı'; end if;
  if ilerleme_db_yaz('deneme-anahtar', 'jeton2', 'orman', 5, 'eA==') is not null then raise exception 'eski sürüm üstüne yazıldı'; end if;
  if ilerleme_yer('jeton1', 'orman') ->> 'surum' <> '0' then raise exception 'başkasının kaydı göründü'; end if;
  -- izin gelince Drive'a, geri alınınca veritabanına; Drive'daki eski sürüm çöpe
  insert into veli_izinleri (ogrenci_id, surum, ad, yakinlik, izinler) values (v_o2, 1, 'Deneme Veli', 'anne', '{"drive":true}');
  if not (ilerleme_yer('jeton2', 'orman') ->> 'drive')::boolean then raise exception 'izin verilince Drive açılmadı'; end if;
  v_s := ilerleme_yazildi('deneme-anahtar', 'jeton2', 'orman', 1, (select id from ilerlemeler where ogrenci_id = v_o2), 'aaaaaaaaaaaa', 'i', 5);
  if v_s <> 2 or (select icerik_b64 from ilerlemeler where ogrenci_id = v_o2) is not null then raise exception 'Drive''a geçerken içerik boşalmadı'; end if;
  if exists (select 1 from dosya_cop) then raise exception 'veritabanından Drive''a geçerken çöpe yazıldı'; end if;
  insert into veli_izinleri (ogrenci_id, surum, ad, yakinlik, izinler) values (v_o2, 1, 'Deneme Veli', 'anne', '{"drive":false}');
  v_s := ilerleme_db_yaz('deneme-anahtar', 'jeton2', 'orman', 2, 'eyJiIjozfQ==');
  if v_s <> 3 or (select drive_id from ilerlemeler where ogrenci_id = v_o2) is not null then raise exception 'izin geri alınınca veritabanına geçmedi'; end if;
  if (select array_agg(drive_id) from dosya_cop) <> array['aaaaaaaaaaaa'] then raise exception 'Drive''daki eski sürüm çöpe yazılmadı'; end if;
  delete from ilerlemeler where ogrenci_id = v_o2;
  if (select count(*) from dosya_cop) <> 1 then raise exception 'veritabanındaki kayıt silinince çöpe yazıldı'; end if;
  -- personel (öğrenci jetonu yok) her zaman Drive'a yazabilir: yanıt drive true
  if not public.ilerleme_drive_izinli(null) then raise exception 'personel Drive''a yazamıyor'; end if;
  begin insert into ilerlemeler (id, ogrenci_id, oyun, boyut) values (gen_random_uuid(), v_o2, 'tuval', 1); v_h := ''; exception when others then v_h := sqlerrm; end;
  if v_h = '' then raise exception 'yeri olmayan kayıt kabul edildi'; end if;
  raise notice 'ilerleme izni: tamam';
end $$;
rollback;
