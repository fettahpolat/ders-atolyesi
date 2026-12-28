-- Ders Atölyesi · 79: Dosya kuryesi (docs/MIMARI.md 6.73)
-- Fettah'ın isteği (2026-12-27): panelden yüklenen her dosya (PDF, video, resim, Word, zip…) Google Drive'da dursun, Supabase ve
-- GitHub dolmasın. Dosyayı Drive'a Cloudflare'deki kurye (kurye/kurye.js) koyar ve oradan getirir. Kim yükler, açar, siler kararı buradadır:
-- kurye her istekte aşağıdaki işlevleri isteği yapanın kendi oturumuyla çağırır, gizli anahtar kullanmaz. Kurallar 08, 16, 30, 32 ve 33'teki
-- depo kurallarıyla aynıdır. "dosyalar" yalnız dosyanın Drive'daki yerini tutar; imza kuryenindir, elle yazılan kaydı kurye açmaz.
-- Yeni kaynak türü "dosya": bir konuya her tür dosya eklenir. Eski kovalar ve kuralları yerinde kalır (kurye kapalıyken onlar kullanılır).
-- Hiçbir satır silinmez ya da değişmez. Tekrar çalıştırılabilir. Önce 08, 16, 30, 32, 33.

begin;

-- ================================================================ 1. TABLO
create table if not exists public.dosyalar (
  id        uuid primary key,
  kova      text not null check (kova in ('sunumlar', 'mufredat', 'tanitim', 'altbilgi')),
  yol       text not null check (char_length(yol) <= 300),
  drive_id  text not null unique check (drive_id ~ '^[A-Za-z0-9_-]{10,200}$'),
  imza      text not null check (char_length(imza) <= 100),
  ad        text not null check (char_length(ad) between 1 and 200),
  tur       text not null check (char_length(tur) <= 120),
  boyut     bigint not null check (boyut > 0),
  yukleyen  uuid references public.profiller(id) on delete set null,
  olusturma timestamptz not null default now(),
  unique (kova, yol)
);
create index if not exists dosyalar_yukleyen_idx on public.dosyalar (yukleyen);
alter table public.dosyalar enable row level security;
revoke all on public.dosyalar from public, anon, authenticated;  -- yalnız aşağıdaki işlevler

-- ================================================================ 2. KURALLAR
-- Dosya başına en büyük boyut (bayt). js/dosya.js SINIR ile aynı kalmalı.
create or replace function public.dosya_siniri(p_kova text) returns bigint
language sql immutable set search_path = public as $$
  select case p_kova when 'sunumlar' then 209715200 when 'mufredat' then 524288000 when 'tanitim' then 209715200 when 'altbilgi' then 1048576 else 0 end::bigint
$$;

-- Bilgisayarda çift tıklayınca çalışan program ve komut dosyaları yüklenmez.
create or replace function public.dosya_uzanti_uygun(p_yol text) returns boolean
language sql immutable set search_path = public as $$
  select coalesce(lower(p_yol) !~ '\.(exe|msi|bat|cmd|com|scr|pif|ps1|vbs|vbe|js|jse|wsf|hta|lnk|reg|dll|cpl|jar)$', false)
$$;

-- Bu yola dosya koyabilir mi? (kovaların eski yükleme kurallarıyla aynı)
create or replace function public.dosya_yazabilir_mi(p_kova text, p_yol text) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(case p_kova
    when 'sunumlar' then public.yetkim('sinif_yonet') and p_yol ~ ('^' || auth.uid()::text || '/[0-9a-f-]{36}\.pdf$')
    when 'mufredat' then public.aktif_mi() and p_yol ~ ('^' || auth.uid()::text || '/[0-9a-f-]{36}\.[a-z0-9]{1,8}$') and public.dosya_uzanti_uygun(p_yol)
    when 'tanitim'  then public.tanitim_yoneticisi() and p_yol ~ '^[0-9a-f-]{36}\.(jpg|png|webp|mp4|webm)$'
    when 'altbilgi' then public.altbilgi_yoneticisi() and p_yol ~ '^[0-9a-f-]{36}\.(png|jpg|webp)$'
    else false end, false)
$$;

create or replace function public.dosya_tur_uygun(p_kova text, p_tur text) returns boolean
language sql immutable set search_path = public as $$
  select coalesce(case p_kova
    when 'sunumlar' then p_tur = 'application/pdf'
    when 'mufredat' then true
    when 'tanitim'  then p_tur in ('image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/webm')
    when 'altbilgi' then p_tur in ('image/jpeg', 'image/png', 'image/webp')
    else false end, false)
$$;

-- ================================================================ 3. KURYENİN ÇAĞIRDIKLARI
-- Yükleme başlamadan: izin yoksa neden yüklenemediğini söyler.
create or replace function public.dosya_yukle_izni(p_kova text, p_yol text, p_boyut bigint, p_tur text)
returns boolean language plpgsql stable security definer set search_path = public as $$
begin
  if not public.dosya_uzanti_uygun(p_yol) then raise exception 'Program dosyası yüklenemez.' using errcode = '22023'; end if;
  if not public.dosya_yazabilir_mi(p_kova, p_yol) then raise exception 'Buraya dosya yükleme yetkin yok.' using errcode = '42501'; end if;
  if not public.dosya_tur_uygun(p_kova, p_tur) then raise exception 'Bu dosya türü buraya yüklenemez.' using errcode = '22023'; end if;
  if coalesce(p_boyut, 0) < 1 or p_boyut > public.dosya_siniri(p_kova) then
    raise exception 'Dosya en çok % MB olabilir.', public.dosya_siniri(p_kova) / 1048576 using errcode = '22023';
  end if;
  if exists (select 1 from public.dosyalar where kova = p_kova and yol = p_yol) then raise exception 'Bu dosya zaten yüklü.' using errcode = '23505'; end if;
  return true;
end $$;

-- Yükleme bitince: dosyanın Drive'daki yeri.
create or replace function public.dosya_kaydet(p_id uuid, p_kova text, p_yol text, p_drive_id text, p_imza text, p_ad text, p_tur text, p_boyut bigint)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  perform public.dosya_yukle_izni(p_kova, p_yol, p_boyut, p_tur);
  insert into public.dosyalar (id, kova, yol, drive_id, imza, ad, tur, boyut, yukleyen)
  values (p_id, p_kova, p_yol, p_drive_id, p_imza, p_ad, p_tur, p_boyut, auth.uid());
  return true;
end $$;

-- Açma (p_is = 'oku') ya da silme (p_is = 'sil') için dosyanın yeri. Yetki yoksa hata, dosya kuryede yoksa null.
-- Girişsiz ziyaretçi yalnız herkese açık iki kovayı (tanıtım sayfası, logo) açar.
create or replace function public.dosya_bul(p_kova text, p_yol text, p_is text default 'oku')
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare v_izin boolean; v_benim boolean := coalesce(public.aktif_mi() and split_part(p_yol, '/', 1) = auth.uid()::text, false);
begin
  if p_is = 'sil' then
    v_izin := case when p_kova in ('sunumlar', 'mufredat') then v_benim when p_kova = 'tanitim' then public.tanitim_yoneticisi()
                   when p_kova = 'altbilgi' then public.altbilgi_yoneticisi() else false end;
  elsif p_is = 'oku' then
    v_izin := case p_kova when 'sunumlar' then v_benim or public.sunum_dosyasini_gorur_mu(p_yol) when 'mufredat' then v_benim or public.mufredat_dosya_gorur(p_yol)
                          when 'tanitim' then true when 'altbilgi' then true else false end;
  end if;
  if not coalesce(v_izin, false) then raise exception 'Bu dosya için yetkin yok.' using errcode = '42501'; end if;
  return (select jsonb_build_object('id', d.id, 'drive_id', d.drive_id, 'imza', d.imza, 'ad', d.ad, 'tur', d.tur, 'boyut', d.boyut)
            from public.dosyalar d where d.kova = p_kova and d.yol = p_yol);
end $$;

-- Konu kaynağının dosyası: öğrenci (jetonla) ya da öğrenci görünümündeki personel. Kural 33'tekidir. Dosya yolu verilmez.
create or replace function public.dosya_kaynak_bul(p_kaynak uuid, p_token text default null, p_ogrenci uuid default null)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare v_yol text;
begin
  if p_token is not null then v_yol := public.ogr_kaynak_dosya(p_token, p_kaynak);
  elsif auth.uid() is not null then v_yol := public.ogt_kaynak_dosya(p_ogrenci, p_kaynak);
  else raise exception 'Bu kaynağı göremezsin.' using errcode = '42501'; end if;
  return (select jsonb_build_object('id', d.id, 'drive_id', d.drive_id, 'imza', d.imza, 'ad', d.ad, 'tur', d.tur, 'boyut', d.boyut)
            from public.dosyalar d where d.kova = 'mufredat' and d.yol = v_yol);
end $$;

-- Dosya Drive'dan kalkınca kaydı da kalkar.
create or replace function public.dosya_kaldir(p_kova text, p_yol text)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  perform public.dosya_bul(p_kova, p_yol, 'sil');  -- yetki yoksa hata
  delete from public.dosyalar where kova = p_kova and yol = p_yol;
  return found;
end $$;

-- Geliştirici panelindeki satır: kaç dosya, ne kadar yer.
create or replace function public.dosya_ozet() returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if not (public.yetkim('gelistirici') or public.tam_yetkili()) then raise exception 'Bu bilgi için yetkin yok.' using errcode = '42501'; end if;
  return (select jsonb_build_object('adet', count(*), 'bayt', coalesce(sum(boyut), 0)) from public.dosyalar);
end $$;

revoke all on function public.dosya_siniri(text), public.dosya_uzanti_uygun(text), public.dosya_yazabilir_mi(text, text), public.dosya_tur_uygun(text, text),
  public.dosya_yukle_izni(text, text, bigint, text), public.dosya_kaydet(uuid, text, text, text, text, text, text, bigint), public.dosya_bul(text, text, text),
  public.dosya_kaynak_bul(uuid, text, uuid), public.dosya_kaldir(text, text), public.dosya_ozet() from public, anon, authenticated;
grant execute on function public.dosya_yukle_izni(text, text, bigint, text), public.dosya_kaydet(uuid, text, text, text, text, text, text, bigint),
  public.dosya_kaldir(text, text), public.dosya_ozet() to authenticated;
grant execute on function public.dosya_bul(text, text, text), public.dosya_kaynak_bul(uuid, text, uuid) to anon, authenticated;

-- ================================================================ 4. BÜYÜYEN SINIRLAR VE "DOSYA" TÜRÜ
alter table public.sunumlar drop constraint if exists sunumlar_boyut_check;
alter table public.sunumlar add constraint sunumlar_boyut_check check (boyut > 0 and boyut <= 209715200);
alter table public.mufredat_kaynaklari drop constraint if exists mufredat_kaynaklari_boyut_check;
alter table public.mufredat_kaynaklari add constraint mufredat_kaynaklari_boyut_check check (boyut is null or boyut between 0 and 524288000);
alter table public.mufredat_kaynaklari drop constraint if exists mufredat_kaynaklari_tur_check;
alter table public.mufredat_kaynaklari add constraint mufredat_kaynaklari_tur_check check (tur in ('video', 'resim', 'site', 'uygulama', 'youtube', 'dosya'));

-- 30'daki işlev; ek: "dosya" türü, her uzantı (program dosyası hariç), yeni boyut sınırı. İzinleri 30'daki gibi kalır.
create or replace function public.mufredat_kaynak_kaydet(p_id uuid, p_ders uuid, p_oturum uuid, p_anahtar uuid, p_tur text,
  p_baslik text, p_url text default null, p_dosya_yolu text default null, p_dosya_tur text default null, p_boyut bigint default null,
  p_herkes boolean default false)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  v_id uuid; v_tur text := lower(btrim(coalesce(p_tur, ''))); v_bas text := btrim(coalesce(p_baslik, ''));
  v_url text := nullif(btrim(coalesce(p_url, '')), ''); v_yol text := nullif(btrim(coalesce(p_dosya_yolu, '')), ''); v_eski public.mufredat_kaynaklari;
begin
  if not public.ders_icerik_ekler_mu(p_ders) then raise exception 'Bu derse kaynak ekleme yetkin yok.' using errcode = '42501'; end if;
  if v_tur not in ('video', 'resim', 'site', 'uygulama', 'youtube', 'dosya') then raise exception 'Kaynak türü geçersiz.' using errcode = '22023'; end if;
  if (p_oturum is null) = (p_anahtar is null) then raise exception 'Kaynağın hangi konuya ait olduğu belli değil.' using errcode = '22023'; end if;
  if p_oturum is not null and not exists (select 1 from public.oturumlar where id = p_oturum and ders_id = p_ders) then
    raise exception 'Seçilen oturum bu derse ait değil.' using errcode = '22023';
  end if;
  if p_anahtar is not null and not exists (
      select 1 from public.mufredat_haftalari h join public.mufredatlar m on m.id = h.mufredat_id
       where m.ders_id = p_ders and h.oturum_id is null and coalesce(h.kopya_kaynagi, h.id) = p_anahtar) then
    raise exception 'Ek hafta bulunamadı.' using errcode = '22023';
  end if;
  if v_bas = '' then raise exception 'Kaynağa bir ad yaz.' using errcode = '22023'; end if;
  if char_length(v_bas) > 160 then raise exception 'Ad en çok 160 harf olabilir.' using errcode = '22023'; end if;
  if v_url is not null and (char_length(v_url) > 1000 or v_url !~* '^https?://[^\s]+$') then
    raise exception 'Bağlantı http:// ya da https:// ile başlamalı.' using errcode = '22023';
  end if;
  if v_tur = 'youtube' and (v_url is null or v_url !~* '^https?://([a-z0-9-]+\.)?(youtube\.com|youtu\.be|youtube-nocookie\.com)/') then
    raise exception 'YouTube bağlantısı youtube.com ya da youtu.be adresi olmalı.' using errcode = '22023';
  end if;
  if v_yol is not null then
    if v_tur not in ('video', 'resim', 'dosya') then raise exception 'Bu kaynak türüne dosya yüklenmez.' using errcode = '22023'; end if;
    if v_yol !~ ('^' || auth.uid()::text || '/[0-9a-f-]{36}\.[a-z0-9]{1,8}$')
       or (v_tur <> 'dosya' and v_yol !~ '\.(jpe?g|png|webp|gif|mp4|webm)$') or not public.dosya_uzanti_uygun(v_yol) then
      raise exception 'Dosya yolu geçersiz.' using errcode = '22023';
    end if;
  end if;
  if v_url is null and v_yol is null then raise exception 'Bağlantı yaz ya da dosya yükle.' using errcode = '22023'; end if;

  if p_id is null then
    if (select count(*) from public.mufredat_kaynaklari where ders_id = p_ders and ekleyen = auth.uid()
          and oturum_id is not distinct from p_oturum and hafta_anahtar is not distinct from p_anahtar) >= 30 then
      raise exception 'Bir konuya en çok 30 kaynak eklenebilir.' using errcode = '22023';
    end if;
    insert into public.mufredat_kaynaklari (ders_id, oturum_id, hafta_anahtar, ekleyen, herkes, tur, baslik, url, dosya_yolu, dosya_tur, boyut)
    values (p_ders, p_oturum, p_anahtar, auth.uid(), coalesce(p_herkes, false), v_tur, v_bas, v_url, v_yol,
            left(nullif(btrim(coalesce(p_dosya_tur, '')), ''), 80), case when v_yol is null then null else least(greatest(coalesce(p_boyut, 0), 0), public.dosya_siniri('mufredat')) end)
    returning id into v_id;
    perform public.kayit_ekle('mufredat_kaynak_ekle', v_id::text, jsonb_build_object('ders', p_ders, 'tur', v_tur, 'baslik', v_bas));
  else
    select * into v_eski from public.mufredat_kaynaklari where id = p_id;
    if v_eski.id is null then raise exception 'Kaynak bulunamadı.' using errcode = 'P0002'; end if;
    if v_eski.ekleyen <> auth.uid() and not public.tam_yetkili() then raise exception 'Bu kaynağı yalnız ekleyen değiştirebilir.' using errcode = '42501'; end if;
    update public.mufredat_kaynaklari set tur = v_tur, baslik = v_bas, url = v_url, herkes = coalesce(p_herkes, herkes),
           dosya_yolu = coalesce(v_yol, dosya_yolu), dosya_tur = case when v_yol is null then dosya_tur else left(nullif(btrim(coalesce(p_dosya_tur, '')), ''), 80) end,
           boyut = case when v_yol is null then boyut else least(greatest(coalesce(p_boyut, 0), 0), public.dosya_siniri('mufredat')) end
     where id = p_id;
    v_id := p_id;
    perform public.kayit_ekle('mufredat_kaynak_degistir', v_id::text, jsonb_build_object('ders', v_eski.ders_id, 'tur', v_tur, 'baslik', v_bas));
  end if;
  return v_id;
end $$;

commit;
