-- 94 · Oyun ilerlemesi de velinin Drive iznine bağlı (docs/MIMARI.md 6.77, 6.74). 83 ve 81'den sonra. Tekrar çalıştırılabilir.
-- Öğrencinin ilerlemesi Drive'a yalnız velisi "Dosyaların Google Drive'da saklanması" iznine evet dediyse gider; yoksa sitenin veritabanında durur.
-- Personelin ilerlemesi eskisi gibi Drive'dadır. Drive'da duran eski kayıtlara bu dosya dokunmaz: taşınmaz, silinmez.
-- İzinsiz öğrenci yeniden kaydettiğinde yeni sürüm veritabanına yazılır; Drive'daki eski sürümü, her güncellemede olduğu gibi, kurye siler.
begin;

alter table public.ilerlemeler add column if not exists icerik_b64 text;
alter table public.ilerlemeler alter column drive_id drop not null;
alter table public.ilerlemeler alter column imza drop not null;
do $$ begin
  alter table public.ilerlemeler add constraint ilerlemeler_yer_kontrol
    check ((drive_id is not null and imza is not null and icerik_b64 is null) or (drive_id is null and icerik_b64 is not null));
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public.ilerlemeler add constraint ilerlemeler_icerik_kontrol check (char_length(icerik_b64) <= 5400000);
exception when duplicate_object then null; end $$;

-- Drive'da dosyası olmayan kayıt çöpe bir şey yazmaz
create or replace function public.ilerleme_birak() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if old.drive_id is not null then insert into public.dosya_cop (drive_id) values (old.drive_id) on conflict do nothing; end if;
  return null;
end $$;
drop trigger if exists ilerleme_yeni on public.ilerlemeler;
create trigger ilerleme_yeni after update on public.ilerlemeler for each row
  when (old.drive_id is distinct from new.drive_id and old.drive_id is not null) execute function public.ilerleme_birak();

-- Bu kişinin ilerlemesi Drive'a gidebilir mi: personel evet, öğrenci yalnız velisi Drive'a evet dediyse
create or replace function public.ilerleme_drive_izinli(p_ogrenci uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select p_ogrenci is null or coalesce(public.veli_izni(p_ogrenci, 'drive'), false)
$$;

-- 83'teki işlevin yenisi: kaydın nerede durduğunu ve Drive'a yazılıp yazılamayacağını da söyler
create or replace function public.ilerleme_yer(p_token text, p_oyun text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare k record; v jsonb;
begin
  select * into k from public.ilerleme_kim(p_token);
  select jsonb_build_object('id', id, 'drive_id', drive_id, 'imza', imza, 'surum', surum, 'icerik', icerik_b64) into v from public.ilerlemeler
   where oyun = p_oyun and (ogrenci_id = k.v_ogr or hesap_id = k.v_hesap);
  return coalesce(v, jsonb_build_object('surum', 0))
      || jsonb_build_object('kisi', coalesce(k.v_ogr, k.v_hesap), 'drive', public.ilerleme_drive_izinli(k.v_ogr));
end $$;

-- 83'teki işlevin yenisi: Drive'a yazılınca veritabanındaki içerik boşalır. İzni olmayan öğrencinin Drive'a yazması reddedilir.
create or replace function public.ilerleme_yazildi(p_anahtar text, p_token text, p_oyun text, p_surum integer, p_id uuid, p_drive_id text, p_imza text, p_boyut bigint)
returns integer language plpgsql volatile security definer set search_path = public as $$
declare k record; v integer;
begin
  perform public.kurye_denetle(p_anahtar);
  select * into k from public.ilerleme_kim(p_token);
  if not public.ilerleme_drive_izinli(k.v_ogr) then raise exception 'Velisi Drive iznini vermedi; ilerleme veritabanında durur.' using errcode = '42501'; end if;
  if coalesce(p_surum, 0) = 0 then
    if (select count(*) from public.ilerlemeler where ogrenci_id = k.v_ogr or hesap_id = k.v_hesap) >= 60 then
      raise exception 'Çok fazla kayıtlı çalışma var.';
    end if;
    insert into public.ilerlemeler (id, ogrenci_id, hesap_id, oyun, drive_id, imza, boyut)
    values (p_id, k.v_ogr, k.v_hesap, p_oyun, p_drive_id, p_imza, p_boyut) on conflict do nothing returning surum into v;
    return v;
  end if;
  update public.ilerlemeler set drive_id = p_drive_id, imza = p_imza, icerik_b64 = null, boyut = p_boyut, surum = surum + 1, guncelleme = now(),
         gun_sayi = case when gun = current_date then gun_sayi + 1 else 1 end, gun = current_date
   where id = p_id and oyun = p_oyun and surum = p_surum and (ogrenci_id = k.v_ogr or hesap_id = k.v_hesap)
     and (gun < current_date or gun_sayi < 2000)
   returning surum into v;
  return v;
end $$;

-- Kurye, Drive izni olmayan öğrencinin ilerlemesini buraya yazar. Yeni sürümü döner; bu arada başka yerden yazıldıysa null.
create or replace function public.ilerleme_db_yaz(p_anahtar text, p_token text, p_oyun text, p_surum integer, p_icerik text)
returns integer language plpgsql volatile security definer set search_path = public as $$
declare k record; v integer;
begin
  perform public.kurye_denetle(p_anahtar);
  select * into k from public.ilerleme_kim(p_token);
  if coalesce(p_icerik, '') = '' then raise exception 'Boş kayıt.'; end if;
  if coalesce(p_surum, 0) = 0 then
    if (select count(*) from public.ilerlemeler where ogrenci_id = k.v_ogr or hesap_id = k.v_hesap) >= 60 then
      raise exception 'Çok fazla kayıtlı çalışma var.';
    end if;
    insert into public.ilerlemeler (id, ogrenci_id, hesap_id, oyun, icerik_b64, boyut)
    values (gen_random_uuid(), k.v_ogr, k.v_hesap, p_oyun, p_icerik, octet_length(p_icerik)) on conflict do nothing returning surum into v;
    return v;
  end if;
  update public.ilerlemeler set drive_id = null, imza = null, icerik_b64 = p_icerik, boyut = octet_length(p_icerik), surum = surum + 1, guncelleme = now(),
         gun_sayi = case when gun = current_date then gun_sayi + 1 else 1 end, gun = current_date
   where oyun = p_oyun and surum = p_surum and (ogrenci_id = k.v_ogr or hesap_id = k.v_hesap)
     and (gun < current_date or gun_sayi < 2000)
   returning surum into v;
  return v;
end $$;

revoke all on function public.ilerleme_birak(), public.ilerleme_drive_izinli(uuid), public.ilerleme_yer(text, text),
  public.ilerleme_yazildi(text, text, text, integer, uuid, text, text, bigint), public.ilerleme_db_yaz(text, text, text, integer, text) from public, anon, authenticated;
grant execute on function public.ilerleme_yer(text, text), public.ilerleme_yazildi(text, text, text, integer, uuid, text, text, bigint),
  public.ilerleme_db_yaz(text, text, text, integer, text) to anon, authenticated;

notify pgrst, 'reload schema';
commit;
