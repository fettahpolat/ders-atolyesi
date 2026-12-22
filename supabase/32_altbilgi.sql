-- 32 · Altbilgi (footer) ve logo: yazılım geliştirici panelden yönetir (docs/MIMARI.md 6.23)
--
-- Tek satırlık 'altbilgi' tablosu: göster/gizle, logo (herkese açık 'altbilgi' kovasında),
-- yazı ve en çok 6 bağlantı. Satır yoksa sayfalar hazır altbilgiyi gösterir (logo yok).
-- Okuma herkese; yazma yalnız altbilgi_kaydet / altbilgi_sifirla ile ve yalnız 'gelistirici'
-- yetkisi olana. Ayrıca tanıtım sayfasının karşılama yazısından belediyenin adı çıkarılır.
-- Tekrar çalıştırılabilir; hiçbir satır silmez.

create or replace function public.altbilgi_yoneticisi() returns boolean
language sql stable security definer set search_path = public as $$
  select public.yetkim('gelistirici');  -- yetkim: hesap aktif ve yetki kişide var
$$;
revoke all on function public.altbilgi_yoneticisi() from public, anon;
grant execute on function public.altbilgi_yoneticisi() to authenticated;

-- ---------------------------------------------------------------- TABLO
create table if not exists public.altbilgi (
  id           smallint primary key default 1 check (id = 1),
  goster       boolean not null default true,
  logo         text check (logo ~ '^[0-9a-f-]{36}\.(png|jpg|webp)$'),
  logo_ad      text check (char_length(logo_ad) <= 80),
  logo_boy     text not null default 'orta' check (logo_boy in ('kucuk','orta','buyuk')),
  logo_url     text,
  metin        text check (char_length(metin) <= 600),
  baglantilar  jsonb not null default '[]'::jsonb check (jsonb_typeof(baglantilar) = 'array'),
  guncelleyen  uuid references auth.users(id) on delete set null,
  guncellendi  timestamptz not null default now()
);
alter table public.altbilgi enable row level security;
revoke all on public.altbilgi from public, anon, authenticated;
-- Kimin değiştirdiği (guncelleyen) dışarı verilmez.
grant select (goster, logo, logo_ad, logo_boy, logo_url, metin, baglantilar, guncellendi)
  on public.altbilgi to anon, authenticated;
drop policy if exists altbilgi_oku on public.altbilgi;
create policy altbilgi_oku on public.altbilgi for select to anon, authenticated using (true);

-- ---------------------------------------------------------------- YAZMA
-- Bağlantı: https://… ya da bu sitenin bir sayfası (ornek.html, isteğe bağlı ?... #...)
create or replace function public.altbilgi_adres_uygun(p text) returns boolean
language sql immutable set search_path = public as $$
  select coalesce(char_length(p) <= 500 and (
      p ~ '^https://[A-Za-z0-9.-]+\.[A-Za-z]{2,}(:[0-9]{1,5})?([/?#][^[:space:]"<>\\]*)?$'
   or p ~ '^[a-z0-9-]+\.html([?#][A-Za-z0-9=&_#-]*)?$'), false);
$$;
revoke all on function public.altbilgi_adres_uygun(text) from public, anon, authenticated;

create or replace function public.altbilgi_kaydet(p jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_logo text := nullif(btrim(coalesce(p->>'logo','')), '');
  v_ad   text := nullif(btrim(coalesce(p->>'logo_ad','')), '');
  v_url  text := nullif(btrim(coalesce(p->>'logo_url','')), '');
  v_met  text := nullif(btrim(coalesce(p->>'metin','')), '');
  v_boy  text := coalesce(nullif(p->>'logo_boy',''), 'orta');
  v_bag  jsonb := '[]'::jsonb;
  b jsonb; b_ad text; b_url text;
begin
  if not public.altbilgi_yoneticisi() then raise exception 'Altbilgiyi yalnız yazılım geliştirici değiştirebilir.'; end if;
  if p is null or jsonb_typeof(p) <> 'object' then raise exception 'Altbilgi bilgisi eksik.'; end if;
  if v_logo is not null and v_logo !~ '^[0-9a-f-]{36}\.(png|jpg|webp)$' then raise exception 'Logo dosyası geçersiz.'; end if;
  if v_logo is not null and not exists (select 1 from storage.objects o where o.bucket_id = 'altbilgi' and o.name = v_logo) then
    raise exception 'Logo dosyası bulunamadı, yeniden yükle.'; end if;
  if char_length(v_ad) > 80 then raise exception 'Logonun adı en çok 80 harf olabilir.'; end if;
  if v_boy not in ('kucuk','orta','buyuk') then raise exception 'Logo boyu geçersiz.'; end if;
  if v_url is not null and not public.altbilgi_adres_uygun(v_url) then raise exception 'Logonun bağlantısı https:// ile başlamalı.'; end if;
  if char_length(v_met) > 600 then raise exception 'Yazı en çok 600 harf olabilir.'; end if;
  if p ? 'baglantilar' and jsonb_typeof(p->'baglantilar') not in ('array','null') then raise exception 'Bağlantılar geçersiz.'; end if;
  if jsonb_typeof(p->'baglantilar') = 'array' then
    if jsonb_array_length(p->'baglantilar') > 6 then raise exception 'En çok 6 bağlantı eklenebilir.'; end if;
    for b in select * from jsonb_array_elements(p->'baglantilar') loop
      b_ad := btrim(coalesce(b->>'ad','')); b_url := btrim(coalesce(b->>'url',''));
      if char_length(b_ad) not between 1 and 40 then raise exception 'Her bağlantının 1-40 harflik bir adı olmalı.'; end if;
      if not public.altbilgi_adres_uygun(b_url) then raise exception 'Bağlantı https:// ile başlamalı: %', b_ad; end if;
      v_bag := v_bag || jsonb_build_object('ad', b_ad, 'url', b_url);
    end loop;
  end if;

  insert into public.altbilgi as a (id, goster, logo, logo_ad, logo_boy, logo_url, metin, baglantilar, guncelleyen, guncellendi)
  values (1, coalesce((p->>'goster')::boolean, true), v_logo, v_ad, v_boy, v_url, v_met, v_bag, auth.uid(), now())
  on conflict (id) do update set goster = excluded.goster, logo = excluded.logo, logo_ad = excluded.logo_ad,
    logo_boy = excluded.logo_boy, logo_url = excluded.logo_url, metin = excluded.metin,
    baglantilar = excluded.baglantilar, guncelleyen = excluded.guncelleyen, guncellendi = excluded.guncellendi;
  perform public.kayit_ekle('altbilgi', 'site', jsonb_build_object('goster', coalesce((p->>'goster')::boolean, true),
    'logo', v_logo is not null, 'baglanti', jsonb_array_length(v_bag)));
  return (select to_jsonb(x) - 'id' - 'guncelleyen' from public.altbilgi x where x.id = 1);
end $$;
revoke all on function public.altbilgi_kaydet(jsonb) from public, anon;
grant execute on function public.altbilgi_kaydet(jsonb) to authenticated;

-- Hazır hâline dön: ayar satırı kalkar, sayfalar hazır altbilgiyi gösterir.
create or replace function public.altbilgi_sifirla() returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.altbilgi_yoneticisi() then raise exception 'Altbilgiyi yalnız yazılım geliştirici değiştirebilir.'; end if;
  delete from public.altbilgi where id = 1;
  perform public.kayit_ekle('altbilgi_sifirla', 'site', '{}'::jsonb);
end $$;
revoke all on function public.altbilgi_sifirla() from public, anon;
grant execute on function public.altbilgi_sifirla() to authenticated;

-- ---------------------------------------------------------------- LOGO KOVASI
-- Herkese açık okunur (altbilgide gösterilir); yalnız görsel, en çok 1 MB, dosya adı rastgele uuid.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('altbilgi', 'altbilgi', true, 1048576, array['image/png','image/jpeg','image/webp'])
on conflict (id) do update set public = true, file_size_limit = 1048576,
  allowed_mime_types = array['image/png','image/jpeg','image/webp'];
drop policy if exists altbilgi_dosya_yukle on storage.objects;
create policy altbilgi_dosya_yukle on storage.objects for insert to authenticated
  with check (bucket_id = 'altbilgi' and public.altbilgi_yoneticisi() and name ~ '^[0-9a-f-]{36}\.(png|jpg|webp)$');
-- Silme isteği dosyayı önce okur; bu yüzden listeleme de yalnız geliştiriciye açılır.
drop policy if exists altbilgi_dosya_gor on storage.objects;
create policy altbilgi_dosya_gor on storage.objects for select to authenticated
  using (bucket_id = 'altbilgi' and public.altbilgi_yoneticisi());
drop policy if exists altbilgi_dosya_sil on storage.objects;
create policy altbilgi_dosya_sil on storage.objects for delete to authenticated
  using (bucket_id = 'altbilgi' and public.altbilgi_yoneticisi());

-- ---------------------------------------------------------------- KARŞILAMA YAZISI
-- Yalnız 16'nın başlangıç metni duruyorsa; elle yazılmış metne dokunmaz.
update public.tanitim_bolumleri
   set metin = 'Bilgisayar atölyelerinde verilen derslerin sunumları, etkinlikleri ve öğrenci çalışmaları.'
 where kod = 'karsilama'
   and metin = 'Küçükçekmece Belediyesi bilgisayar atölyelerinde verilen derslerin sunumları, etkinlikleri ve öğrenci çalışmaları.';
