-- 75 · Satranç bulmacaları: öğrencinin çözdükleri (docs/MIMARI.md 6.44.1). İki kez çalıştırılabilir, var olan hiçbir kayda dokunmaz.
-- Bulmacalar ve doğru hamleler js/satranc-bulmaca-veri.js içindedir; burada yalnız hangi öğrencinin hangisini çözdüğü durur.
-- Not değildir, öğrenciler arasında sıralama yapılmaz. Tabloya doğrudan erişim yok; her şey iki işlevden geçer.

begin;

create table if not exists public.satranc_bulmacalari (
  ogrenci_id uuid        not null references public.ogrenciler(id) on delete cascade,
  kod        text        not null check (kod ~ '^[a-z0-9]{2,12}-[0-9]{1,3}$'),   -- basamak kodu ve sıra: 'catal-7'
  yardimsiz  boolean     not null default false,                                 -- ipucu almadan, ilk denemede
  zaman      timestamptz not null default now(),
  primary key (ogrenci_id, kod)
);
alter table public.satranc_bulmacalari enable row level security;
revoke all on public.satranc_bulmacalari from public, anon, authenticated;

-- ---------------------------------------------------------------- Öğrenci: çözdüklerini yazar ve okur
-- p_cozulen {"catal-7": true}: true ise yardımsız. Boşsa yalnız okur. Yardımsız çözülen sonradan yardımlıya dönmez.
create or replace function public.ogr_satranc_bulmaca(p_token text, p_cozulen jsonb default '{}')
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_ogr uuid := public.satranc_ogrenci(p_token);
begin
  if p_cozulen is not null and p_cozulen <> '{}'::jsonb then
    if jsonb_typeof(p_cozulen) <> 'object' or length(p_cozulen::text) > 20000 then raise exception 'Kayıt okunamadı.'; end if;
    insert into public.satranc_bulmacalari as b (ogrenci_id, kod, yardimsiz)
    select v_ogr, e.key, e.value = 'true'::jsonb from jsonb_each(p_cozulen) e
     where e.key ~ '^[a-z0-9]{2,12}-[0-9]{1,3}$'
     order by e.key limit greatest(0, 600 - (select count(*) from public.satranc_bulmacalari where ogrenci_id = v_ogr))
    on conflict (ogrenci_id, kod) do update set yardimsiz = true where excluded.yardimsiz and not b.yardimsiz;
  end if;
  return coalesce((select jsonb_object_agg(kod, yardimsiz) from public.satranc_bulmacalari where ogrenci_id = v_ogr), '{}'::jsonb);
end $$;

-- ---------------------------------------------------------------- Personel: gördüğü şubelerde kim ne kadar çözmüş (salt okunur)
create or replace function public.ogt_satranc_bulmaca()
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not public.aktif_mi() then raise exception 'Hesabın onaylı değil.'; end if;
  return (with c as (
      select b.ogrenci_id, count(*) n, count(*) filter (where b.yardimsiz) y, max(b.zaman) son,
             (select jsonb_object_agg(k, m) from (select split_part(x.kod, '-', 1) k, count(*) m from public.satranc_bulmacalari x
                where x.ogrenci_id = b.ogrenci_id group by 1) q) basamak
        from public.satranc_bulmacalari b group by b.ogrenci_id),
    s as (
      select sb.ad, d.ad ders, k.ad kurum,
             jsonb_agg(jsonb_build_object('ad', public.ogrenci_adi(o), 'n', c.n, 'yardimsiz', c.y, 'son', c.son, 'basamak', c.basamak)
                       order by public.ogrenci_adi(o)) filter (where c.n is not null) l,
             count(*) filter (where c.n is null) yok
        from public.subeler sb join public.ogrenciler o on o.sube_id = sb.id and o.aktif
        left join c on c.ogrenci_id = o.id left join public.dersler d on d.id = sb.ders_id left join public.kurumlar k on k.id = sb.kurum_id
       where public.subeyi_gorur_mu(sb.id) group by sb.id, sb.ad, d.ad, k.ad)
    select coalesce(jsonb_agg(jsonb_build_object('sube', ad, 'ders', ders, 'kurum', kurum, 'ogrenciler', l, 'baslamayan', yok) order by kurum, ad)
             filter (where l is not null), '[]'::jsonb) from s);
end $$;

revoke all on function public.ogr_satranc_bulmaca(text, jsonb), public.ogt_satranc_bulmaca() from public, anon, authenticated;
grant execute on function public.ogr_satranc_bulmaca(text, jsonb) to anon, authenticated;
grant execute on function public.ogt_satranc_bulmaca() to authenticated;

commit;
