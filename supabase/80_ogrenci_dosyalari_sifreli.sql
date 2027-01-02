-- 80 · Öğrenci dosyaları Google Drive'da, şifreli (docs/MIMARI.md 6.73.1). 79'dan sonra. Tekrar çalıştırılabilir.
-- Proje, mesaj eki ve sesli mesaj bugünkü gibi veritabanına yazılır. Bir günden eskisini kurye şifreleyip Drive'a taşır ve
-- buradaki içeriği boşaltır (icerik_b64 = null). Kim görebilir kuralı değişmez: okuyan işlevler aynı, yalnız dosyanın yerini de verir.
-- Taşıma kendiliğinden başlamaz: geliştirici panelden açar (kurye_tasi_ayarla).
begin;

-- ================================================================ 1. TABLOLAR
create table if not exists public.gizli_dosyalar (
  id        uuid primary key,
  tur       text not null check (tur in ('proje', 'mesaj', 'ses')),
  kayit     uuid not null,
  drive_id  text not null unique check (drive_id ~ '^[A-Za-z0-9_-]{10,200}$'),
  imza      text not null check (char_length(imza) <= 100),
  boyut     bigint not null check (boyut > 0),
  olusturma timestamptz not null default now(),
  unique (tur, kayit)
);
-- Kaydı silinmiş ya da yenilenmiş dosyalar: kurye Drive'dan da siler
create table if not exists public.dosya_cop (drive_id text primary key, zaman timestamptz not null default now());
create table if not exists public.dosya_ayar (
  tek        boolean primary key default true check (tek),
  kurye_ozet text check (kurye_ozet ~ '^[0-9a-f]{64}$'),  -- kuryenin parolasının özeti; parolanın kendisi burada yok
  acik       boolean not null default false
);
insert into public.dosya_ayar (tek) values (true) on conflict do nothing;
alter table public.gizli_dosyalar enable row level security;
alter table public.dosya_cop enable row level security;
alter table public.dosya_ayar enable row level security;
revoke all on public.gizli_dosyalar, public.dosya_cop, public.dosya_ayar from public, anon, authenticated;

alter table public.ogrenci_proje_dosya alter column icerik_b64 drop not null;  -- null: Drive'da
alter table public.mesaj_dosya         alter column icerik_b64 drop not null;
alter table public.arkadas_ses         alter column icerik_b64 drop not null;

-- ================================================================ 2. KAYIT SİLİNİNCE YA DA YENİLENİNCE
create or replace function public.gizli_birak() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  with g as (delete from public.gizli_dosyalar where tur = tg_argv[0] and kayit = (to_jsonb(old) ->> tg_argv[1])::uuid returning drive_id)
  insert into public.dosya_cop (drive_id) select drive_id from g on conflict do nothing;
  return null;
end $$;
drop trigger if exists gizli_sil on public.ogrenci_proje_dosya;
create trigger gizli_sil after delete on public.ogrenci_proje_dosya for each row execute function public.gizli_birak('proje', 'proje_id');
drop trigger if exists gizli_yeni on public.ogrenci_proje_dosya;
create trigger gizli_yeni after update on public.ogrenci_proje_dosya for each row when (new.icerik_b64 is not null) execute function public.gizli_birak('proje', 'proje_id');
drop trigger if exists gizli_sil on public.mesaj_dosya;
create trigger gizli_sil after delete on public.mesaj_dosya for each row execute function public.gizli_birak('mesaj', 'mesaj_id');
drop trigger if exists gizli_sil on public.arkadas_ses;
create trigger gizli_sil after delete on public.arkadas_ses for each row execute function public.gizli_birak('ses', 'mesaj_id');

-- ================================================================ 3. KURYENİN ÇAĞIRDIKLARI (parolasını bilen)
create or replace function public.kurye_denetle(p_anahtar text) returns void
language plpgsql stable security definer set search_path = public as $$
begin
  if p_anahtar is null or not exists (select 1 from public.dosya_ayar where kurye_ozet = encode(sha256(convert_to(p_anahtar, 'utf8')), 'hex')) then
    raise exception 'Yetkisiz.' using errcode = '42501';
  end if;
end $$;

-- Taşınacaklar (karışık sırada: biri takılırsa öbürleri beklemesin) ve Drive'dan silinecekler
create or replace function public.kurye_isler(p_anahtar text) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare v_acik boolean; v_tasi jsonb;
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
      ) b where boyut > 0 order by random() limit 8) x;
  end if;
  return jsonb_build_object('tasi', coalesce(v_tasi, '[]'::jsonb),
    'sil', coalesce((select jsonb_agg(drive_id) from (select drive_id from public.dosya_cop order by random() limit 10) c), '[]'::jsonb));
end $$;

create or replace function public.kurye_icerik(p_anahtar text, p_tur text, p_kayit uuid) returns text
language plpgsql stable security definer set search_path = public as $$
begin
  perform public.kurye_denetle(p_anahtar);
  return case p_tur when 'proje' then (select icerik_b64 from public.ogrenci_proje_dosya where proje_id = p_kayit)
                    when 'mesaj' then (select icerik_b64 from public.mesaj_dosya where mesaj_id = p_kayit)
                    when 'ses'   then (select icerik_b64 from public.arkadas_ses where mesaj_id = p_kayit) end;
end $$;

-- Drive'a ulaştı: içerik ancak kuryenin şifrelediğiyle aynıysa (p_ozet: md5) boşaltılır. Bu arada değiştiyse false döner, veri kalır.
create or replace function public.kurye_tasindi(p_anahtar text, p_tur text, p_kayit uuid, p_ozet text, p_id uuid, p_drive_id text, p_imza text, p_boyut bigint)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  perform public.kurye_denetle(p_anahtar);
  if p_tur = 'proje' then update public.ogrenci_proje_dosya set icerik_b64 = null where proje_id = p_kayit and md5(icerik_b64) = p_ozet;
  elsif p_tur = 'mesaj' then update public.mesaj_dosya set icerik_b64 = null where mesaj_id = p_kayit and md5(icerik_b64) = p_ozet;
  elsif p_tur = 'ses' then update public.arkadas_ses set icerik_b64 = null where mesaj_id = p_kayit and md5(icerik_b64) = p_ozet;
  else return false; end if;
  if not found then return false; end if;
  insert into public.gizli_dosyalar (id, tur, kayit, drive_id, imza, boyut) values (p_id, p_tur, p_kayit, p_drive_id, p_imza, p_boyut);
  return true;
end $$;

create or replace function public.kurye_silindi(p_anahtar text, p_idler text[]) returns void
language plpgsql security definer set search_path = public as $$
begin
  perform public.kurye_denetle(p_anahtar);
  delete from public.dosya_cop where drive_id = any (p_idler);
end $$;

-- Panelden açma/kapama. Kuryenin parolası ilk açışta tanınır, sonra değiştirilemez: yönetici kendini kurye gibi tanıtıp mesaj eklerini okuyamaz.
create or replace function public.kurye_tasi_ayarla(p_ozet text, p_acik boolean) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if not (public.yetkim('gelistirici') or public.tam_yetkili()) then raise exception 'Bu ayar için yetkin yok.' using errcode = '42501'; end if;
  if exists (select 1 from public.dosya_ayar where kurye_ozet is not null and kurye_ozet is distinct from p_ozet) then
    raise exception 'Kuryenin anahtarı değişmiş. Yedek anahtarla geri yükle.' using errcode = '42501';
  end if;
  update public.dosya_ayar set kurye_ozet = p_ozet, acik = coalesce(p_acik, false) where tek;
  perform public.kayit_ekle('ogrenci_dosya_tasima', null, jsonb_build_object('acik', coalesce(p_acik, false)));
  return coalesce(p_acik, false);
end $$;

-- 79'daki özet; ek: öğrenci dosyalarının durumu
create or replace function public.dosya_ozet() returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if not (public.yetkim('gelistirici') or public.tam_yetkili()) then raise exception 'Bu bilgi için yetkin yok.' using errcode = '42501'; end if;
  return (select jsonb_build_object('adet', count(*), 'bayt', coalesce(sum(boyut), 0)) from public.dosyalar)
    || jsonb_build_object('gizli', jsonb_build_object('acik', (select acik from public.dosya_ayar where tek),
         'adet', (select count(*) from public.gizli_dosyalar), 'bayt', (select coalesce(sum(boyut), 0) from public.gizli_dosyalar),
         'bekleyen', (select count(*) from public.ogrenci_proje_dosya where icerik_b64 is not null)
                   + (select count(*) from public.mesaj_dosya where icerik_b64 is not null) + (select count(*) from public.arkadas_ses where icerik_b64 is not null)));
end $$;

-- ================================================================ 4. OKUYANLAR (kurallar aynı; ek: "kurye" = Drive'daki yeri)
create or replace function public.gizli_yer(p_tur text, p_kayit uuid) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object('id', id, 'drive_id', drive_id, 'imza', imza) from public.gizli_dosyalar where tur = p_tur and kayit = p_kayit
$$;

CREATE OR REPLACE FUNCTION public.arkadas_ses_ver(p_mesaj uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare v jsonb;
begin
  select jsonb_build_object('tur', s.tur, 'b64', s.icerik_b64, 'kurye', public.gizli_yer('ses', s.mesaj_id)) into v from public.arkadas_ses s
   where s.mesaj_id = p_mesaj and s.olusturma > now() - interval '30 days';
  if v is null then raise exception 'Bu ses kaydının süresi doldu (30 gün).'; end if;
  return v;
end $function$;

CREATE OR REPLACE FUNCTION public.ogr_mesaj_dosya(p_token text, p_mesaj_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_ogr uuid := public.ogr_token_bul(p_token);
  v jsonb;
begin
  if v_ogr is null then raise exception 'Oturumun bitmiş. Yeniden giriş yap.'; end if;
  select jsonb_build_object('ad', m.dosya_ad, 'tur', m.dosya_tur, 'b64', d.icerik_b64, 'kurye', public.gizli_yer('mesaj', m.id)) into v
    from public.mesajlar m join public.mesaj_dosya d on d.mesaj_id = m.id
   where m.id = p_mesaj_id and m.ogrenci_id = v_ogr;
  if v is null then raise exception 'Dosya bulunamadı.'; end if;
  return v;
end $function$;

CREATE OR REPLACE FUNCTION public.ogt_mesaj_dosya(p_mesaj_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare v jsonb; v_ogr uuid;
begin
  select ogrenci_id into v_ogr from public.mesajlar where id = p_mesaj_id;
  if v_ogr is null or not public.mesaj_ogretmeni_mi(v_ogr) then raise exception 'Dosya bulunamadı.'; end if;
  select jsonb_build_object('ad', m.dosya_ad, 'tur', m.dosya_tur, 'b64', d.icerik_b64, 'kurye', public.gizli_yer('mesaj', m.id)) into v
    from public.mesajlar m join public.mesaj_dosya d on d.mesaj_id = m.id where m.id = p_mesaj_id;
  return v;
end $function$;

CREATE OR REPLACE FUNCTION public.ogr_proje_indir(p_token text, p_proje_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_ogr_id uuid;
  v_p record;
begin
  v_ogr_id := public.ogr_token_bul(p_token);
  if v_ogr_id is null then
    raise exception 'Oturum geçersiz. Tekrar giriş yap.';
  end if;

  select p.id, p.baslik, p.dosya_adi, p.tur, p.boyut, p.ozet, p.surum, d.icerik_b64
    into v_p
    from public.ogrenci_projeleri p
    left join public.ogrenci_proje_dosya d on d.proje_id = p.id
   where p.id = p_proje_id and (p.ogrenci_id = v_ogr_id or public.proje_ortagi_mi(p.id, v_ogr_id));

  if v_p.id is null then
    raise exception 'Proje bulunamadı.';
  end if;

  return jsonb_build_object(
    'id', v_p.id,
    'baslik', v_p.baslik,
    'dosya_adi', v_p.dosya_adi,
    'tur', v_p.tur,
    'boyut', v_p.boyut,
    'ozet', v_p.ozet,
    'surum', v_p.surum,
    'icerik_b64', v_p.icerik_b64,
    'kurye', public.gizli_yer('proje', v_p.id)
  );
end $function$;

CREATE OR REPLACE FUNCTION public.ogt_ogrenci_proje_indir(p_ogrenci_id uuid, p_proje_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare v_p record;
begin
  if p_ogrenci_id is null or not public.mesaj_ogretmeni_mi(p_ogrenci_id) then
    raise exception 'Bu öğrencinin projelerini açamazsın.';
  end if;
  select p.id, p.baslik, p.dosya_adi, p.tur, p.boyut, p.ozet, d.icerik_b64
    into v_p
    from public.ogrenci_projeleri p
    left join public.ogrenci_proje_dosya d on d.proje_id = p.id
   where p.id = p_proje_id and (p.ogrenci_id = p_ogrenci_id or public.proje_ortagi_mi(p.id, p_ogrenci_id));
  if v_p.id is null then raise exception 'Proje bulunamadı.'; end if;
  return jsonb_build_object('id', v_p.id, 'baslik', v_p.baslik, 'dosya_adi', v_p.dosya_adi, 'tur', v_p.tur,
    'boyut', v_p.boyut, 'ozet', v_p.ozet, 'icerik_b64', v_p.icerik_b64, 'kurye', public.gizli_yer('proje', v_p.id));
end $function$;

-- Sınıf sayfasındaki proje indirme/oynatma: tablodan okuma kuralıyla (opd_oku) aynı
create or replace function public.ogt_proje_dosya(p_proje uuid) returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if not exists (select 1 from public.ogrenci_projeleri p where p.id = p_proje and public.subeyi_gorur_mu(p.sube_id)) then
    raise exception 'Bu projeyi açamazsın.' using errcode = '42501';
  end if;
  return jsonb_build_object('icerik_b64', (select icerik_b64 from public.ogrenci_proje_dosya where proje_id = p_proje), 'kurye', public.gizli_yer('proje', p_proje));
end $$;

revoke all on function public.gizli_birak(), public.kurye_denetle(text), public.gizli_yer(text, uuid), public.kurye_isler(text), public.kurye_icerik(text, text, uuid),
  public.kurye_tasindi(text, text, uuid, text, uuid, text, text, bigint), public.kurye_silindi(text, text[]), public.kurye_tasi_ayarla(text, boolean),
  public.ogt_proje_dosya(uuid) from public, anon, authenticated;
-- Kuryenin veritabanı hesabı yoktur; "anon" ile gelir, parolası kurye_denetle'de sorulur
grant execute on function public.kurye_isler(text), public.kurye_icerik(text, text, uuid), public.kurye_tasindi(text, text, uuid, text, uuid, text, text, bigint),
  public.kurye_silindi(text, text[]) to anon;
grant execute on function public.kurye_tasi_ayarla(text, boolean), public.ogt_proje_dosya(uuid) to authenticated;

notify pgrst, 'reload schema';
commit;
