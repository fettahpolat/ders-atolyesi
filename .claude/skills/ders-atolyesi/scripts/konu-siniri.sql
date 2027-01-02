-- Konu başına 5 Scratch projesi, konudan bağımsızda sınırsız (92, 6.85.1). Geri alınır, veri kalmaz.
begin;
do $$
declare v_ogr uuid := ogr_token_bul('jeton1'); v_k1 text; v_k2 text; v_id uuid; v_son uuid; v_kod text; v_n int; i int; v_ozet jsonb := '{}'; v_ic text := repeat('QUJD', 20);
begin
  select min(o.kod), max(o.kod) into v_k1, v_k2 from oturumlar o join subeler s on s.ders_id = o.ders_id join ogrenciler g on g.sube_id = s.id where g.id = v_ogr;
  if v_k1 is null or v_k1 = v_k2 then raise exception 'deneme verisi eksik'; end if;
  delete from ogrenci_projeleri where ogrenci_id = v_ogr;
  for i in 1..5 loop v_id := (ogr_proje_kaydet('jeton1', v_k1, 'Konu ' || i, 'a.sb3', 'sb3', 60, v_ozet, v_ic)->>'id')::uuid; end loop;
  begin perform ogr_proje_kaydet('jeton1', v_k1, 'Konu 6', 'a.sb3', 'sb3', 60, v_ozet, v_ic); v_kod := ''; exception when others then v_kod := sqlstate; end;
  if v_kod <> 'DA305' then raise exception 'altıncı proje engellenmedi (%)', v_kod; end if;
  perform ogr_proje_kaydet('jeton1', v_k1, 'Konu 5 yeni', 'a.sb3', 'sb3', 60, v_ozet, v_ic, null, v_id);
  perform ogr_proje_kaydet('jeton1', v_k2, 'Öbür konu', 'a.sb3', 'sb3', 60, v_ozet, v_ic);
  perform ogr_proje_kaydet('jeton1', v_k1, 'Model', 'a.stl', 'stl', 60, v_ozet, v_ic);
  for i in 1..70 loop v_son := (ogr_proje_kaydet('jeton1', null, 'Serbest ' || i, 'a.sb3', 'sb3', 60, v_ozet, v_ic)->>'id')::uuid; end loop;
  begin perform ogr_proje_kaydet('jeton1', v_k1, 'Taşı', 'a.sb3', 'sb3', 60, v_ozet, v_ic, null, v_son); v_kod := ''; exception when others then v_kod := sqlstate; end;
  if v_kod <> 'DA305' then raise exception 'dolu konuya taşıma engellenmedi (%)', v_kod; end if;
  perform ogr_proje_kaydet('jeton1', null, 'Serbest son', 'a.sb3', 'sb3', 60, v_ozet, v_ic, null, v_son);
  delete from ogrenci_projeleri where id = v_id;
  perform ogr_proje_kaydet('jeton1', v_k1, 'Silinenin yerine', 'a.sb3', 'sb3', 60, v_ozet, v_ic);
  -- önceden 5'i aşmış öğrencinin projeleri durur ve kaydedilir
  update ogrenci_projeleri set oturum_id = (select oturum_id from ogrenci_projeleri where baslik = 'Konu 1' and ogrenci_id = v_ogr) where id = v_son;
  perform ogr_proje_kaydet('jeton1', v_k1, 'Altıncı ama eski', 'a.sb3', 'sb3', 60, v_ozet, v_ic, null, v_son);
  for i in 1..59 loop perform ogr_proje_kaydet('jeton1', null, 'Bağlantı ' || i, null, 'tinkercad', 0, v_ozet, null, 'https://www.tinkercad.com/things/a'); end loop;
  begin perform ogr_proje_kaydet('jeton1', null, 'Bağlantı 61', null, 'tinkercad', 0, v_ozet, null, 'https://www.tinkercad.com/things/a'); v_kod := ''; exception when others then v_kod := sqlerrm; end;
  if v_kod not like '%60 dosya%' then raise exception 'Scratch dışı 60 sınırı çalışmıyor (%)', v_kod; end if;
  if has_function_privilege('anon', 'konu_proje_dolu(uuid,uuid,uuid)', 'execute') then raise exception 'iç işlev dışarıya açık'; end if;
  raise notice 'KONU SINIRI: HEPSİ GEÇTİ';
end $$;
rollback;
