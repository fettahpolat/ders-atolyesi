-- 95 · Veli onayının kanıtı şifreli Drive'da (docs/MIMARI.md 6.74). 81, 89 ve 80'den sonra. Tekrar çalıştırılabilir.
-- Fettah'ın kararı (2026-12-31, "Kanıt Drive'a"): velinin adı, IP adresi ve tarayıcısı Supabase'de kalmaz; kurye bunları (cevaplar, zaman ve
-- metin sürümüyle birlikte) şifreleyip Drive'a koyar, veritabanında yalnız dosyanın yeri kalır. Evet/hayır cevapları sitede kalır: site izinlere her an bakar.
-- Taşıma 80'deki taşıma açıkken (dosya_ayar.acik) olur; veli kaydettikten sonraki ilk kurye turunda (en çok 15 dakika).
begin;

alter table public.veli_izinleri alter column ad drop not null;
alter table public.veli_izinleri add column if not exists kanit_id    uuid;
alter table public.veli_izinleri add column if not exists kanit_drive text;
alter table public.veli_izinleri add column if not exists kanit_imza  text;
do $$ begin
  alter table public.veli_izinleri add constraint veli_izinleri_kanit_yer_kontrol
    check ((kanit_drive is null and kanit_id is null and kanit_imza is null)
        or (kanit_drive ~ '^[A-Za-z0-9_-]{10,200}$' and kanit_id is not null and char_length(kanit_imza) <= 100 and ad is null and ip is null and tarayici is null));
exception when duplicate_object then null; end $$;

-- Kanıtı Drive'a taşınmamış kayıt: içinde ad, IP ya da tarayıcı olan (89 öncesi kayıtlarda IP yoktur)
create or replace function public.veli_kanit_metni(z public.veli_izinleri) returns text
language sql immutable as $$
  select jsonb_build_object('izin', z.id, 'ogrenci', z.ogrenci_id, 'surum', z.surum, 'ad', z.ad, 'yakinlik', z.yakinlik, 'izinler', z.izinler,
           'zaman', z.zaman, 'ip', z.ip, 'tarayici', z.tarayici)::text
$$;
revoke all on function public.veli_kanit_metni(public.veli_izinleri) from public, anon, authenticated;

-- 81'deki işlevin yenisi: taşınacak kanıtları da verir (yalnız taşıma açıkken)
create or replace function public.kurye_isler(p_anahtar text) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare v_acik boolean; v_tasi jsonb; v_kanit jsonb;
begin
  perform public.kurye_denetle(p_anahtar);
  select acik into v_acik from public.dosya_ayar where tek;
  if v_acik then
    select jsonb_agg(jsonb_build_object('tur', x.tur, 'kayit', x.kayit, 'boyut', x.boyut)) into v_tasi from (
      select * from (
        select 'proje' as tur, d.proje_id as kayit, octet_length(d.icerik_b64) as boyut from public.ogrenci_proje_dosya d
          join public.ogrenci_projeleri p on p.id = d.proje_id where d.icerik_b64 is not null and p.guncelleme < now() - interval '1 day'
        union all
        select 'mesaj', d.mesaj_id, octet_length(d.icerik_b64) from public.mesaj_dosya d
          join public.mesajlar m on m.id = d.mesaj_id where d.icerik_b64 is not null and m.olusturma < now() - interval '1 day'
        union all
        select 'ses', s.mesaj_id, octet_length(s.icerik_b64) from public.arkadas_ses s
         where s.icerik_b64 is not null and s.olusturma < now() - interval '1 day' and s.olusturma > now() - interval '29 days'
      ) b where boyut > 0 and public.drive_izinli(b.tur, b.kayit) order by random() limit 8) x;
    select jsonb_agg(jsonb_build_object('id', z.id, 'v', public.veli_kanit_metni(z))) into v_kanit
      from (select * from public.veli_izinleri where kanit_drive is null and (ad is not null or ip is not null or tarayici is not null) order by id limit 20) z;
  end if;
  return jsonb_build_object('tasi', coalesce(v_tasi, '[]'::jsonb), 'kanit', coalesce(v_kanit, '[]'::jsonb),
    'geri', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'drive_id', drive_id, 'imza', imza, 'boyut', boyut)) from
      (select * from public.gizli_dosyalar where not public.drive_izinli(tur, kayit) order by random() limit 4) g), '[]'::jsonb),
    'sil', coalesce((select jsonb_agg(drive_id) from (select drive_id from public.dosya_cop order by random() limit 10) c), '[]'::jsonb));
end $$;

-- Kurye kanıtı Drive'a koyunca çağırır. Kayıt bu arada değişmediyse (aynı metin) ad, IP ve tarayıcı silinir, yeri yazılır.
create or replace function public.kurye_kanit_tasindi(p_anahtar text, p_izin bigint, p_ozet text, p_id uuid, p_drive_id text, p_imza text) returns boolean
language plpgsql security definer set search_path = public as $$
declare z public.veli_izinleri;
begin
  perform public.kurye_denetle(p_anahtar);
  select * into z from public.veli_izinleri where id = p_izin and kanit_drive is null for update;
  if z.id is null or md5(convert_to(public.veli_kanit_metni(z), 'utf8')) <> p_ozet then return false; end if;
  update public.veli_izinleri set ad = null, ip = null, tarayici = null, kanit_id = p_id, kanit_drive = p_drive_id, kanit_imza = p_imza where id = p_izin;
  return true;
end $$;

-- Kaydı silinen kanıtın dosyası Drive'dan da silinir; 96'nın arşivine alınmışsa orada kalır
create or replace function public.veli_kanit_birak() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if old.kanit_drive is not null and not (to_regclass('public.veli_izin_arsivi') is not null
     and exists (select 1 from public.veli_izin_arsivi a where a.id = old.id and a.kanit_drive = old.kanit_drive)) then
    insert into public.dosya_cop (drive_id) values (old.kanit_drive) on conflict do nothing;
  end if;
  return null;
end $$;
revoke all on function public.veli_kanit_birak() from public, anon, authenticated;
drop trigger if exists veli_izinleri_kanit_sil on public.veli_izinleri;
create trigger veli_izinleri_kanit_sil after delete on public.veli_izinleri for each row execute function public.veli_kanit_birak();

-- 89'daki işlevin yenisi: kanıtı taşınmış kayıtta ad, IP ve tarayıcı yerine "kanit" (dosya kuryeden ogt_veli_kanit ile açılır)
create or replace function public.ogt_veli_gecmis(p_ogrenci uuid) returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if not exists (select 1 from public.ogrenciler g where g.id = p_ogrenci and public.subede_yetkim('sinif_yonet', g.sube_id)) then
    raise exception 'Bu öğrencinin veli kaydını göremezsin.' using errcode = '42501';
  end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', id, 'surum', surum, 'ad', ad, 'yakinlik', yakinlik, 'izinler', izinler, 'zaman', zaman,
      'ip', ip, 'tarayici', tarayici, 'kanit', kanit_drive is not null) order by id desc)
    from public.veli_izinleri where ogrenci_id = p_ogrenci), '[]'::jsonb);
end $$;

-- Şubenin öğretmeni bir kaydın kanıtını açar: Drive'daysa kurye çözer (80'deki "kurye" kalıbı), değilse metin olduğu gibi döner
create or replace function public.ogt_veli_kanit(p_izin bigint) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare z public.veli_izinleri;
begin
  select * into z from public.veli_izinleri where id = p_izin;
  if z.id is null or not exists (select 1 from public.ogrenciler g where g.id = z.ogrenci_id and public.subede_yetkim('sinif_yonet', g.sube_id)) then
    raise exception 'Bu kaydı göremezsin.' using errcode = '42501';
  end if;
  perform public.kayit_ekle('veli_kanit_ac', p_izin::text, null);
  if z.kanit_drive is null then return jsonb_build_object('b64', encode(convert_to(public.veli_kanit_metni(z), 'utf8'), 'base64')); end if;
  return jsonb_build_object('kurye', jsonb_build_object('id', z.kanit_id, 'drive_id', z.kanit_drive, 'imza', z.kanit_imza));
end $$;

revoke all on function public.kurye_isler(text), public.kurye_kanit_tasindi(text, bigint, text, uuid, text, text), public.ogt_veli_gecmis(uuid), public.ogt_veli_kanit(bigint)
  from public, anon, authenticated;
grant execute on function public.kurye_isler(text), public.kurye_kanit_tasindi(text, bigint, text, uuid, text, text) to anon;
grant execute on function public.ogt_veli_gecmis(uuid), public.ogt_veli_kanit(bigint) to authenticated;

notify pgrst, 'reload schema';
commit;
