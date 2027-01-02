-- Yoklamasız işlenen konuları kim okur, kim yazar (SQL 100, MIMARI 6.11). Önce kur.sh; hepsi geri alınır.
begin;
insert into islenen_konular(sube_id, tarih, oturum_id) select '00000000-0000-4000-8000-0000000000a1', '2026-10-31', id from oturumlar where kod in ('robotik-5', 'robotik-6');
set local role authenticated;
do $$
begin
  perform set_config('t.uid', '00000000-0000-4000-8000-000000000003', true);
  if (select count(*) from islenen_konular) <> 2 then raise exception 'şubenin öğretmeni göremedi'; end if;
  begin
    insert into islenen_konular(sube_id, tarih, oturum_id) select sube_id, '2026-11-07', oturum_id from islenen_konular limit 1;
    raise exception 'siteden yazılabildi' using errcode = 'XX001';
  exception when insufficient_privilege then null; end;
  perform set_config('t.uid', '00000000-0000-4000-8000-000000000009', true);
  if exists (select 1 from islenen_konular) then raise exception 'başka zümrenin başkanı gördü'; end if;
end $$;
set local role anon;
do $$ begin perform 1 from islenen_konular; raise exception 'girişsiz okundu' using errcode = 'XX001'; exception when insufficient_privilege then null; end $$;
reset role;
do $$ begin raise notice 'yoklamasız işlenen konular: hepsi geçti'; end $$;
rollback;
