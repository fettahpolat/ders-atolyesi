-- Gelen arama haberi canlı ders yoklamasında (SQL 109, MIMARI 6.93). Kullanım: psql ... -v ON_ERROR_STOP=1 -f arama-haberi.sql (her şey geri alınır)
begin;
do $$
declare a uuid := '00000000-0000-4000-8000-0000000000b1'; b uuid := '00000000-0000-4000-8000-0000000000b2'; s uuid; r jsonb; n int := 0;
begin
  select sube_id into s from ogrenciler where id = a; delete from sesli_aramalar; update canli_dersler set bitti = now();
  r := ogr_canli('jeton1'); if r->>'arama' <> 'false' or r->'ders' <> 'null' or r->>'kanal' <> s::text then raise exception 'arama yokken: %', r; end if; n := n + 1;
  insert into sesli_aramalar(sube_id, arayan_id, aranan_id, teklif) values (s, b, a, 'deneme teklifi, yirmi harften uzun');
  r := ogr_canli('jeton1'); if r->>'arama' <> 'true' then raise exception 'çalarken haber yok: %', r; end if; n := n + 1;
  if r::text like '%' || b || '%' or r::text like '%teklif%' then raise exception 'arayan belli oluyor: %', r; end if; n := n + 1;
  if ogr_canli('jeton2')->>'arama' <> 'false' then raise exception 'arayana da haber gidiyor'; end if; n := n + 1;
  if ogr_canli('jeton3')->>'arama' <> 'false' then raise exception 'başkasına haber gidiyor'; end if; n := n + 1;
  update sesli_aramalar set durum = 'suruyor'; if ogr_canli('jeton1')->>'arama' <> 'false' then raise exception 'açılmış aramada haber sürüyor'; end if; n := n + 1;
  update sesli_aramalar set durum = 'caliyor', olusturma = now() - interval '41 seconds'; if ogr_canli('jeton1')->>'arama' <> 'false' then raise exception 'eski arama'; end if; n := n + 1;
  if ogr_canli('olmayan-jeton') is not null then raise exception 'oturumsuz cevap'; end if; n := n + 1;
  update sesli_aramalar set olusturma = now(); update canli_dersler set bitti = null, son = now(), basladi = now(), sube_id = s where id = (select id from canli_dersler limit 1);
  if found then r := ogr_canli('jeton1', 'katildi'); if r->>'arama' <> 'true' or r->'ders' = 'null' or r->>'kalan_sn' is null then raise exception 'ders sürerken: %', r; end if; n := n + 1; end if;
  raise notice 'tamam: % denetim', n;
end $$;
rollback;
