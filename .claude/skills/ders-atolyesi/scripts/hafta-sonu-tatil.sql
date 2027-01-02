-- Ara tatil ve yarıyıl hafta sonu derslerini de kapsar mı (SQL 99, MIMARI 5.5). Uydurma şubeler; hepsi geri alınır.
begin;
set local session_replication_role = replica;
do $$
declare v_ders uuid := (select id from dersler where kod = 'tasarim'); gun int; h jsonb; eski jsonb := '{}'; yeni jsonb; v_id uuid;
  x text; say0 text; kimlik text := '00000000-0000-4000-8000-0000000000d';
begin
  update donemler set baslangic = '2026-09-23' where aktif;
  for gun in 1..7 loop
    insert into subeler(id, ders_id, kurum_id, ad, ders_gunu, baslangic, guncel_oturum_id)
    values ((kimlik || gun)::uuid, v_ders, (select id from kurumlar limit 1), 'Tatil ' || gun, gun, '2026-09-23', (select id from oturumlar where ders_id = v_ders and no = 14));
    insert into yoklamalar(sube_id, tarih, oturum_id, islendi) values ((kimlik || gun)::uuid, '2026-12-26', (select id from oturumlar where ders_id = v_ders and no = 13), true);
  end loop;
  select md5(string_agg(y::text, '' order by y.id)) || md5((select string_agg(s::text, '' order by s.id) from subeler s)) into say0 from yoklamalar y;
  yeni := takvim_durumu(array(select (kimlik || g)::uuid from generate_series(1, 7) g), '2027-01-02');
  -- Hafta sonu dersleri tatilde, öncesindeki ve sonrasındaki hafta sonu ders
  foreach x in array array['2026-11-21', '2027-01-30', '2027-02-06', '2027-03-13', '2026-11-22', '2027-01-31', '2027-02-07', '2027-03-14'] loop
    gun := extract(isodow from x::date);
    select e into h from jsonb_array_elements(yeni -> (kimlik || gun) -> 'haftalar') e where e ->> 'tarih' = x;
    if h ->> 'durum' is distinct from 'tatil' then raise exception '% tatil değil: %', x, h; end if;
  end loop;
  foreach x in array array['2026-11-14', '2026-11-28', '2027-01-23', '2027-02-13', '2027-03-06', '2027-03-20', '2026-11-15', '2026-11-29', '2027-02-14', '2027-03-21'] loop
    gun := extract(isodow from x::date);
    select e into h from jsonb_array_elements(yeni -> (kimlik || gun) -> 'haftalar') e where e ->> 'tarih' = x;
    if h is null or h ->> 'durum' = 'tatil' then raise exception '% ders değil: %', x, h; end if;
  end loop;
  -- Konu kayar: tatilden önceki dersin numarası tatilden sonra bir artar
  for gun in 6..7 loop
    if (select (b.e ->> 'no')::int - (a.e ->> 'no')::int from jsonb_array_elements(yeni -> (kimlik || gun) -> 'haftalar') a(e), jsonb_array_elements(yeni -> (kimlik || gun) -> 'haftalar') b(e)
         where a.e ->> 'tarih' = (date '2026-11-08' + gun)::text and b.e ->> 'tarih' = (date '2026-11-22' + gun)::text) is distinct from 1 then
      raise exception 'gün %: konu kaymadı', gun; end if;
  end loop;
  -- Eski bitişlerle karşılaştır: hafta içi şubelerin planı aynı, yalnız hafta sonu değişir
  update takvim_olaylari set bitis = bitis - 2 where baslangic in ('2026-11-16', '2027-01-25', '2027-03-08') and tur in ('ara_tatil', 'yariyil');
  eski := takvim_durumu(array(select (kimlik || g)::uuid from generate_series(1, 7) g), '2027-01-02');
  for gun in 1..7 loop
    if (eski -> (kimlik || gun) = yeni -> (kimlik || gun)) is distinct from (gun < 6) then raise exception 'gün % beklenenden farklı', gun; end if;
  end loop;
  if say0 is distinct from (select md5(string_agg(y::text, '' order by y.id)) || md5((select string_agg(s::text, '' order by s.id) from subeler s)) from yoklamalar y) then
    raise exception 'yoklama ya da şube kaydı değişti'; end if;
  raise notice 'hafta sonu tatilleri: hepsi geçti';
end $$;
rollback;
