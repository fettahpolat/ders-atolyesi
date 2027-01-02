-- 90 · Kurumların ders takip Excel'i: zümre başkanı bağlantıyı girer, öğretmen konunun altından açar (docs/MIMARI.md 6.83)
--
-- zumre_takip_dosyalari: zümre ve kurum başına tek Google Drive bağlantısı. Yalnız o zümrenin başkanı ve tam yetkili yazar
-- (idari_yetkim, 39); öğretmen yalnız kendi şubesinin kurumundaki bağlantıyı okur. Tabloya doğrudan erişim yok.
-- Dosyanın kendisi Drive'da durur; kimin açabildiğini Drive'daki paylaşım belirler. Tekrar çalıştırılabilir, mevcut kayda dokunmaz.

begin;

create table if not exists public.zumre_takip_dosyalari (
  zumre_id   uuid not null references public.zumreler(id) on delete cascade,
  kurum_id   uuid not null references public.kurumlar(id) on delete cascade,
  url        text not null check (char_length(url) <= 600 and url ~ '^https://(docs|drive)\.google\.com/[^[:space:]<>"'']+$'),
  yazan      uuid references public.profiller(id) on delete set null,
  guncelleme timestamptz not null default now(),
  primary key (zumre_id, kurum_id)
);
alter table public.zumre_takip_dosyalari enable row level security;
revoke all on public.zumre_takip_dosyalari from public, anon, authenticated;

-- Zümre başkanının Profilim sayfası: açık kurumlar ve girilmiş bağlantılar
create or replace function public.takip_dosyasi_listesi(p_zumre uuid) returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if not coalesce(public.aktif_mi() and public.idari_yetkim(p_zumre), false) then
    raise exception 'Excel bağlantılarını zümre başkanı görür' using errcode = '42501'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('kurum_id', k.id, 'ad', k.ad, 'url', d.url, 'guncelleme', d.guncelleme) order by k.ad)
    from public.kurumlar k left join public.zumre_takip_dosyalari d on d.kurum_id = k.id and d.zumre_id = p_zumre
   where k.aktif or d.url is not null), '[]'::jsonb);
end $$;

-- Boş bağlantı kaydı siler
create or replace function public.takip_dosyasi_kaydet(p_zumre uuid, p_kurum uuid, p_url text) returns void
language plpgsql security definer set search_path = public as $$
declare v_url text := nullif(btrim(p_url), '');
begin
  if not coalesce(public.aktif_mi() and public.idari_yetkim(p_zumre), false) then
    raise exception 'Excel bağlantısını zümre başkanı girer' using errcode = '42501'; end if;
  if not exists (select 1 from public.kurumlar k where k.id = p_kurum) then raise exception 'Kurum bulunamadı' using errcode = 'P0002'; end if;
  if v_url is null then
    delete from public.zumre_takip_dosyalari d where d.zumre_id = p_zumre and d.kurum_id = p_kurum;
    return;
  end if;
  if char_length(v_url) > 600 or v_url !~ '^https://(docs|drive)\.google\.com/[^[:space:]<>"'']+$' then
    raise exception 'Google Drive bağlantısını yapıştır: https://docs.google.com ya da https://drive.google.com ile başlar.' using errcode = '22023'; end if;
  insert into public.zumre_takip_dosyalari (zumre_id, kurum_id, url, yazan) values (p_zumre, p_kurum, v_url, auth.uid())
    on conflict (zumre_id, kurum_id) do update set url = excluded.url, yazan = excluded.yazan, guncelleme = now();
end $$;

-- Öğretmenin kendi şubesi (ya da zümresinin başkanı): şubenin kurumundaki bağlantı; girilmemişse null
create or replace function public.sube_takip_dosyasi(p_sube uuid) returns text
language sql stable security definer set search_path = public as $$
  select d.url from public.subeler s
    join public.zumre_takip_dosyalari d on d.kurum_id = s.kurum_id and d.zumre_id = public.ders_zumresi(s.ders_id)
   where s.id = p_sube and public.aktif_mi() and not public.sube_arsivde_mi(s.id)
     and (s.ogretmen_id = auth.uid() or public.idari_yetkim(d.zumre_id))
$$;

revoke all on function public.takip_dosyasi_listesi(uuid), public.takip_dosyasi_kaydet(uuid, uuid, text), public.sube_takip_dosyasi(uuid) from public, anon, authenticated;
grant execute on function public.takip_dosyasi_listesi(uuid), public.takip_dosyasi_kaydet(uuid, uuid, text), public.sube_takip_dosyasi(uuid) to authenticated;

commit;
