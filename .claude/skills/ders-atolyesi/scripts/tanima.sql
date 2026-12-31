-- Girişte bilişim soruları (93, 6.86): öğrenci yalnız kendi cevabı, personel yalnız görebildiği öğrenci, modül kapalıyken hiçbir şey. Geri alınır.
begin;
do $$
declare v jsonb; v_h text; v_b1 uuid := '00000000-0000-4000-8000-0000000000b1'; v_kurum uuid; v_ders uuid; v_sube uuid; v_kardes uuid; i int;
begin
  if (select aktif from sistem_modulleri where kod = 'ogrenci_tanima') then raise exception 'modül kapalı gelmeliydi'; end if;
  if ogr_tanima('jeton1') is not null then raise exception 'modül kapalıyken soru döndü'; end if;
  begin perform ogr_tanima_kaydet('jeton1', 'takim', array['tek']); v_h := ''; exception when others then v_h := sqlerrm; end;
  if v_h not like '%kapalı%' then raise exception 'modül kapalıyken yazdı (%)', v_h; end if;
  update sistem_modulleri set aktif = true where kod = 'ogrenci_tanima';

  if ogr_tanima('jeton1') -> 'cevaplar' <> '{}' then raise exception 'boş başlamalı'; end if;
  v := ogr_tanima_kaydet('jeton1', 'kod_arac', array['scratch','mblock','scratch']);
  if v -> 'cevaplar' -> 'kod_arac' <> '["mblock","scratch"]' then raise exception 'cevap yanlış yazıldı %', v; end if;
  v := ogr_tanima_kaydet('jeton1', 'kod_arac', array['python']);
  if v -> 'cevaplar' -> 'kod_arac' <> '["python"]' then raise exception 'cevap değişmedi %', v; end if;
  if ogr_tanima('jeton2') -> 'cevaplar' <> '{}' then raise exception 'başka öğrencinin cevabı göründü'; end if;
  v := ogr_tanima_kaydet('jeton1', 'kod_arac', '{}');
  if v -> 'cevaplar' <> '{}' then raise exception 'boş cevap silmedi'; end if;

  begin perform ogr_tanima('yok'); v_h := ''; exception when others then v_h := sqlerrm; end;
  if v_h not like '%Oturumun bitmiş%' then raise exception 'geçersiz jeton geçti'; end if;
  begin perform ogr_tanima_kaydet('jeton1', 'takim', array['Adım Ali, telefonum']); v_h := ''; exception when others then v_h := sqlerrm; end;
  if v_h not like '%okunamadı%' then raise exception 'serbest yazı kabul edildi'; end if;
  begin perform ogr_tanima_kaydet('jeton1', 'Takım Adı', array['tek']); v_h := ''; exception when others then v_h := sqlerrm; end;
  if v_h not like '%bulunamadı%' then raise exception 'soru kodu denetlenmedi'; end if;
  begin perform ogr_tanima_kaydet('jeton1', 'takim', (select array_agg('a' || x) from generate_series(1, 13) x)); v_h := ''; exception when others then v_h := sqlerrm; end;
  if v_h not like '%fazla%' then raise exception '13 seçenek kabul edildi'; end if;
  for i in 1..40 loop perform ogr_tanima_kaydet('jeton2', 'soru_' || i, array['a']); end loop;
  begin perform ogr_tanima_kaydet('jeton2', 'soru_41', array['a']); v_h := ''; exception when others then v_h := sqlerrm; end;
  if v_h not like '%Daha fazla%' then raise exception '40 sınırı çalışmadı'; end if;
  delete from ogrenci_tanima where ogrenci_id <> v_b1;

  -- Aynı sınıfın ikinci dersi (73): öğrenciye yeniden sorulmaz, silince ikisinden de gider
  perform ogr_tanima_kaydet('jeton1', 'takim', array['tek']);
  select kurum_id into v_kurum from subeler where id = '00000000-0000-4000-8000-0000000000a1';
  insert into subeler (ders_id, ad, kurum_id, sinif_kodu) select id, 'deneme 1', v_kurum, 'KRD931' from dersler where kod = 'tasarim' returning id into v_sube;
  select id into v_kardes from ogrenciler where sube_id = v_sube and etiket = (select etiket from ogrenciler where id = v_b1);
  if v_kardes is null then raise exception 'kardeş kayıt gelmedi'; end if;
  insert into ogrenci_oturumlari (anahtar, ogrenci_id) values ('jetonk', v_kardes);
  if ogr_tanima('jetonk') -> 'cevaplar' -> 'takim' <> '["tek"]' then raise exception 'kardeş şubede cevap görünmedi'; end if;
  perform ogr_tanima_kaydet('jetonk', 'takim', array['takim']);
  if ogr_tanima('jeton1') -> 'cevaplar' -> 'takim' <> '["takim"]' then raise exception 'en yeni cevap geçerli olmadı'; end if;
  perform ogr_tanima_kaydet('jeton1', 'takim', '{}');
  if ogr_tanima('jetonk') -> 'cevaplar' <> '{}' then raise exception 'silinen cevap kardeşte kaldı'; end if;
  perform ogr_tanima_kaydet('jeton1', 'takim', array['fark']);
end $$;

set local role authenticated;
do $$
declare v jsonb; v_h text; v_b1 uuid := '00000000-0000-4000-8000-0000000000b1';
begin
  perform set_config('t.uid', '00000000-0000-4000-8000-000000000003', true);
  v := ogt_tanima_listesi();
  if v -> v_b1::text -> 'takim' <> '["fark"]' then raise exception 'öğretmen kendi öğrencisini göremedi %', v; end if;
  if v ? '00000000-0000-4000-8000-0000000000b2' then raise exception 'cevapsız öğrenci listede'; end if;
  if ogt_ogrenci_tanima(v_b1) -> 'cevaplar' -> 'takim' <> '["fark"]' then raise exception 'öğrenci görünümü boş'; end if;
  perform set_config('t.uid', '00000000-0000-4000-8000-000000000008', true);
  if ogt_tanima_listesi() -> v_b1::text is null then raise exception 'zümre başkanı göremedi'; end if;
  perform set_config('t.uid', '00000000-0000-4000-8000-000000000009', true);
  if not exists (select 1 from ogrenciler where id = v_b1) then raise exception 'deneme verisi değişmiş: 09 adı görüyordu'; end if;
  v := ogt_tanima_listesi();
  if v ? v_b1::text then raise exception 'başka zümrenin başkanı gördü %', v; end if;
  begin perform ogt_ogrenci_tanima(v_b1); v_h := ''; exception when others then v_h := sqlerrm; end;
  if v_h not like '%açamazsın%' then raise exception 'başkası öğrenci görünümünü açtı'; end if;
  begin perform 1 from ogrenci_tanima; v_h := ''; exception when others then v_h := sqlerrm; end;
  if v_h not like '%permission denied%' then raise exception 'tablo doğrudan okundu'; end if;
end $$;
reset role;
do $$
begin
  if has_function_privilege('anon', 'ogt_tanima_listesi()', 'execute') or has_function_privilege('anon', 'tanima_cevaplari(uuid)', 'execute')
     or has_function_privilege('authenticated', 'tanima_bilgisi(uuid)', 'execute') or has_table_privilege('anon', 'ogrenci_tanima', 'select') then raise exception 'iç kapı açık'; end if;
  raise notice 'TANIMA: HEPSİ GEÇTİ';
end $$;
rollback;
