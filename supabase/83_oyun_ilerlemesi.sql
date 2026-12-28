-- 83 · Oyun ilerlemesi hesapta, Google Drive'da şifreli (docs/MIMARI.md 6.77). 80'den sonra. Tekrar çalıştırılabilir.
-- Burada yalnız dosyanın yeri ve sürümü durur; içeriği kurye şifreleyip Drive'a yazar. Herkes yalnız kendi kaydına ulaşır.
begin;

create table if not exists public.ilerlemeler (
  id         uuid primary key,
  ogrenci_id uuid references public.ogrenciler(id) on delete cascade,
  hesap_id   uuid references public.profiller(id) on delete cascade,
  oyun       text not null check (oyun ~ '^(tuval|saha|saha_ders|orman|turnuva|blok_[A-Za-z0-9_-]{1,60})$'),
  drive_id   text not null unique check (drive_id ~ '^[A-Za-z0-9_-]{10,200}$'),
  imza       text not null check (char_length(imza) <= 100),
  boyut      bigint not null check (boyut > 0),
  surum      integer not null default 1,      -- iki bilgisayar birbirinin üstüne yazmasın
  gun        date not null default current_date,
  gun_sayi   integer not null default 1,
  guncelleme timestamptz not null default now(),
  check (num_nonnulls(ogrenci_id, hesap_id) = 1),
  unique (ogrenci_id, oyun),
  unique (hesap_id, oyun)
);
alter table public.ilerlemeler enable row level security;
revoke all on public.ilerlemeler from public, anon, authenticated;

-- Kaydı silinenin dosyası Drive'dan da silinir (80'deki çöp listesi)
create or replace function public.ilerleme_birak() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.dosya_cop (drive_id) values (old.drive_id) on conflict do nothing;
  return null;
end $$;
drop trigger if exists ilerleme_sil on public.ilerlemeler;
create trigger ilerleme_sil after delete on public.ilerlemeler for each row execute function public.ilerleme_birak();
drop trigger if exists ilerleme_yeni on public.ilerlemeler;
create trigger ilerleme_yeni after update on public.ilerlemeler for each row when (old.drive_id <> new.drive_id) execute function public.ilerleme_birak();

-- Kim: öğrenci jetonu varsa öğrenci, yoksa oturumdaki personel
create or replace function public.ilerleme_kim(p_token text, out v_ogr uuid, out v_hesap uuid)
language plpgsql stable security definer set search_path = public as $$
begin
  if p_token is not null then v_ogr := public.ogr_token_bul(p_token);
  elsif public.aktif_mi() then v_hesap := auth.uid(); end if;
  if v_ogr is null and v_hesap is null then raise exception 'Oturumun bitmiş. Yeniden giriş yap.' using errcode = '42501'; end if;
end $$;

create or replace function public.ilerleme_yer(p_token text, p_oyun text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare k record; v jsonb;
begin
  select * into k from public.ilerleme_kim(p_token);
  select jsonb_build_object('id', id, 'drive_id', drive_id, 'imza', imza, 'surum', surum) into v from public.ilerlemeler
   where oyun = p_oyun and (ogrenci_id = k.v_ogr or hesap_id = k.v_hesap);
  return coalesce(v, jsonb_build_object('surum', 0)) || jsonb_build_object('kisi', coalesce(k.v_ogr, k.v_hesap));
end $$;

-- Kurye dosyayı Drive'a koyduktan sonra çağırır. Yeni sürümü döner; bu arada başka yerden yazıldıysa null (dosya kaydı değişmez).
create or replace function public.ilerleme_yazildi(p_anahtar text, p_token text, p_oyun text, p_surum integer, p_id uuid, p_drive_id text, p_imza text, p_boyut bigint)
returns integer language plpgsql volatile security definer set search_path = public as $$
declare k record; v integer;
begin
  perform public.kurye_denetle(p_anahtar);
  select * into k from public.ilerleme_kim(p_token);
  if coalesce(p_surum, 0) = 0 then
    if (select count(*) from public.ilerlemeler where ogrenci_id = k.v_ogr or hesap_id = k.v_hesap) >= 60 then
      raise exception 'Çok fazla kayıtlı çalışma var.';
    end if;
    insert into public.ilerlemeler (id, ogrenci_id, hesap_id, oyun, drive_id, imza, boyut)
    values (p_id, k.v_ogr, k.v_hesap, p_oyun, p_drive_id, p_imza, p_boyut) on conflict do nothing returning surum into v;
    return v;
  end if;
  update public.ilerlemeler set drive_id = p_drive_id, imza = p_imza, boyut = p_boyut, surum = surum + 1, guncelleme = now(),
         gun_sayi = case when gun = current_date then gun_sayi + 1 else 1 end, gun = current_date
   where id = p_id and oyun = p_oyun and surum = p_surum and (ogrenci_id = k.v_ogr or hesap_id = k.v_hesap)
     and (gun < current_date or gun_sayi < 2000)
   returning surum into v;
  return v;
end $$;

revoke all on function public.ilerleme_birak(), public.ilerleme_kim(text), public.ilerleme_yer(text, text),
  public.ilerleme_yazildi(text, text, text, integer, uuid, text, text, bigint) from public, anon, authenticated;
-- anon: öğrencinin veritabanı hesabı yoktur, jetonu sorulur; yazma ayrıca kuryenin parolasını ister
grant execute on function public.ilerleme_yer(text, text), public.ilerleme_yazildi(text, text, text, integer, uuid, text, text, bigint) to anon, authenticated;

notify pgrst, 'reload schema';
commit;
