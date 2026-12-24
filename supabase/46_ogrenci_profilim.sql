-- Ders Atölyesi · 46: Öğrencinin Profilim sayfası: fotoğraf ve PIN (docs/MIMARI.md 6.32)
-- Fettah'ın isteği (2026-12-24): "öğrenci profilinde kendi PIN kodunu değiştirebilsin; sadece adı soyadı, sınıf kodu ve PIN görünsün,
-- ad soyad ve sınıf kodunu değiştiremesin; sadece fotoğraf yükleyip PIN kodunu değiştirebilsin".
--   * Öğrenci yalnız kendi PIN'ini ve fotoğrafını yazar; ad soyad ve sınıf kodunu yazan bir işlev yoktur.
--   * PIN tam 4 rakamdır; dördü aynı olan ve 1234 gibi ilk akla gelenler kabul edilmez. PIN değişince öğrencinin başka
--     bilgisayarlardaki oturumları kapanır, bulunduğu oturum sürer. Öğretmen yeni PIN'i Sınıflarım'da her zamanki yerinde görür.
--   * Fotoğrafı yalnız öğrencinin kendisi ve şubenin öğretmeni görür; öğretmen uygunsuz fotoğrafı kaldırabilir.
-- Mevcut hiçbir satır değişmez. Tekrar çalıştırılabilir.

begin;

create table if not exists public.ogrenci_foto (
  ogrenci_id uuid primary key references public.ogrenciler(id) on delete cascade,
  foto       text not null check (foto ~ '^data:image/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$' and octet_length(foto) <= 200000),
  guncelleme timestamptz not null default now()
);
-- Yalnız aşağıdaki işlevlerle okunur ve yazılır
alter table public.ogrenci_foto enable row level security;
revoke all on public.ogrenci_foto from public, anon, authenticated;

create or replace function public.ogrenci_profil_bilgisi(p_ogr uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object('ad', public.ogrenci_adi(g), 'sinif_kodu', s.sinif_kodu, 'pin', g.pin,
         'foto', (select f.foto from public.ogrenci_foto f where f.ogrenci_id = g.id))
    from public.ogrenciler g join public.subeler s on s.id = g.sube_id where g.id = p_ogr
$$;

create or replace function public.ogr_profilim(p_token text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare v_ogr uuid := public.ogr_token_bul(p_token);
begin
  if v_ogr is null then raise exception 'Oturumun bitmiş. Yeniden giriş yap.'; end if;
  return public.ogrenci_profil_bilgisi(v_ogr);
end $$;

create or replace function public.ogr_pin_degistir(p_token text, p_pin text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_ogr uuid := public.ogr_token_bul(p_token);
  v_pin text := btrim(coalesce(p_pin, ''));
begin
  if v_ogr is null then raise exception 'Oturumun bitmiş. Yeniden giriş yap.'; end if;
  if v_pin !~ '^[0-9]{4}$' then raise exception 'PIN tam 4 rakam olmalı.'; end if;
  if v_pin ~ '^([0-9])\1{3}$' or v_pin in ('0123', '1234', '4321') then
    raise exception 'Bu PIN çok kolay tahmin edilir. Başka bir PIN seç.';
  end if;
  if exists (select 1 from public.ogrenciler where id = v_ogr and pin = v_pin) then
    raise exception 'Yeni PIN eskisiyle aynı olamaz.';
  end if;
  update public.ogrenciler set pin = v_pin where id = v_ogr;
  delete from public.ogrenci_oturumlari where ogrenci_id = v_ogr and anahtar <> p_token;
  return public.ogrenci_profil_bilgisi(v_ogr);
end $$;

-- p_foto null: fotoğrafı kaldır
create or replace function public.ogr_foto_kaydet(p_token text, p_foto text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_ogr uuid := public.ogr_token_bul(p_token);
begin
  if v_ogr is null then raise exception 'Oturumun bitmiş. Yeniden giriş yap.'; end if;
  if p_foto is null then
    delete from public.ogrenci_foto where ogrenci_id = v_ogr;
  else
    if octet_length(p_foto) > 200000 or p_foto !~ '^data:image/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$' then
      raise exception 'Fotoğraf çok büyük ya da biçimi uygun değil.';
    end if;
    insert into public.ogrenci_foto (ogrenci_id, foto) values (v_ogr, p_foto)
    on conflict (ogrenci_id) do update set foto = excluded.foto, guncelleme = now();
  end if;
  return public.ogrenci_profil_bilgisi(v_ogr);
end $$;

-- Öğretmenin öğrenci görünümü (18): aynı bilgi; tek işlem uygunsuz fotoğrafı kaldırmak
create or replace function public.ogt_ogrenci_profilim(p_ogrenci_id uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if p_ogrenci_id is null or not coalesce(public.mesaj_ogretmeni_mi(p_ogrenci_id), false) then
    raise exception 'Bu öğrencinin profilini açamazsın.';
  end if;
  return public.ogrenci_profil_bilgisi(p_ogrenci_id);
end $$;

create or replace function public.ogt_ogrenci_foto_kaldir(p_ogrenci_id uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  if p_ogrenci_id is null or not coalesce(public.mesaj_ogretmeni_mi(p_ogrenci_id), false) then
    raise exception 'Bu öğrencinin fotoğrafını kaldıramazsın.';
  end if;
  delete from public.ogrenci_foto where ogrenci_id = p_ogrenci_id;
  return public.ogrenci_profil_bilgisi(p_ogrenci_id);
end $$;

revoke all on function public.ogrenci_profil_bilgisi(uuid), public.ogr_profilim(text), public.ogr_pin_degistir(text, text),
  public.ogr_foto_kaydet(text, text), public.ogt_ogrenci_profilim(uuid), public.ogt_ogrenci_foto_kaldir(uuid) from public, anon, authenticated;
grant execute on function public.ogr_profilim(text), public.ogr_pin_degistir(text, text), public.ogr_foto_kaydet(text, text) to anon, authenticated;
grant execute on function public.ogt_ogrenci_profilim(uuid), public.ogt_ogrenci_foto_kaldir(uuid) to authenticated;

notify pgrst, 'reload schema';

commit;
