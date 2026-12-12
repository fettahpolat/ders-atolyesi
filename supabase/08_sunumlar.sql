-- =====================================================================
-- Ders Atölyesi · 08 · Öğretmen sunumları (PDF → tahta sunumu)
-- 07'den sonra çalıştırılır; tekrar çalıştırılabilir.
--
-- Öğretmen kendi sunumunu PDF olarak yükler; site her sayfayı bir tahta
-- slaytı olarak gösterir (pdf.js, sitenin içinde). PowerPoint (.pptx)
-- tarayıcıda doğrudan gösterilemez; öğretmen PowerPoint'te
-- "Farklı kaydet > PDF" yapıp PDF'i yükler.
--
-- Dosyalar Supabase Storage'da gizli "sunumlar" kovasında durur:
--   <öğretmen kimliği>/<sunum kimliği>.pdf
-- Ücretsiz plan: toplam 1 GB, dosya başına en çok 50 MB.
--
-- Kim görür: sahibi; dersin zümresini gören (zumre_gor, tum_gor, tam
-- yetkili); sahibi "paylaş" dediyse aynı dersi veren öğretmenler.
-- Yükleme ve silme yalnızca sahibine (sinif_yonet yetkisiyle).
-- =====================================================================

-- ---------------------------------------------------------------- TABLO
create table if not exists public.sunumlar (
  id           uuid primary key default gen_random_uuid(),
  ogretmen_id  uuid not null default auth.uid() references public.profiller(id) on delete cascade,
  ders_id      uuid not null references public.dersler(id) on delete cascade,
  oturum_id    uuid references public.oturumlar(id) on delete set null,
  baslik       text not null check (char_length(btrim(baslik)) between 2 and 120),
  yol          text not null unique,
  boyut        bigint not null check (boyut > 0 and boyut <= 52428800),
  sayfa        int check (sayfa is null or sayfa between 1 and 2000),
  paylas       boolean not null default false,
  olusturma    timestamptz not null default now()
);
create index if not exists sunumlar_ders on public.sunumlar (ders_id, oturum_id);
create index if not exists sunumlar_ogretmen on public.sunumlar (ogretmen_id);

-- Dosya yolu sahibin klasöründe ve sunum kimliğiyle adlandırılmış olmalı.
alter table public.sunumlar drop constraint if exists sunumlar_yol_bicim;
alter table public.sunumlar add constraint sunumlar_yol_bicim
  check (yol = ogretmen_id::text || '/' || id::text || '.pdf');

-- ---------------------------------------------------------------- YARDIMCI
-- Bu sunumu görebilir mi?
create or replace function public.sunumu_gorur_mu(p_ogretmen uuid, p_ders uuid, p_paylas boolean) returns boolean
language sql stable security definer set search_path = public as $$
  select public.aktif_mi() and (
       p_ogretmen = auth.uid()
    or public.tam_yetkili()
    or public.zumreyi_gorur_mu(public.ders_zumresi(p_ders))
    or (p_paylas and public.dersi_veriyor_mu(p_ders)))
$$;

-- Storage kuralı için: bu dosya yolundaki sunumu görebilir mi?
create or replace function public.sunum_dosyasini_gorur_mu(p_yol text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.sunumlar s
                 where s.yol = p_yol and public.sunumu_gorur_mu(s.ogretmen_id, s.ders_id, s.paylas))
$$;

-- Toplam kullanılan alan (geliştirici ve tam yetkili görür): {bayt, adet, sinir}
create or replace function public.sunum_alani() returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if not (public.yetkim('gelistirici') or public.tam_yetkili()) then
    raise exception 'Bu bilgi için yetkin yok.';
  end if;
  return jsonb_build_object(
    'bayt',  coalesce((select sum(boyut) from public.sunumlar), 0),
    'adet',  (select count(*) from public.sunumlar),
    'sinir', 1073741824);
end $$;

revoke execute on function public.sunumu_gorur_mu(uuid, uuid, boolean), public.sunum_dosyasini_gorur_mu(text),
  public.sunum_alani() from public, anon;
grant execute on function public.sunumu_gorur_mu(uuid, uuid, boolean), public.sunum_dosyasini_gorur_mu(text),
  public.sunum_alani() to authenticated;

-- ---------------------------------------------------------------- TABLO KURALLARI
alter table public.sunumlar enable row level security;
revoke all on public.sunumlar from anon;
grant select, insert, update, delete on public.sunumlar to authenticated;

drop policy if exists sunum_oku on public.sunumlar;
create policy sunum_oku on public.sunumlar for select to authenticated
  using (public.sunumu_gorur_mu(ogretmen_id, ders_id, paylas));

-- Yalnızca kendi adına ve verdiği (ya da şubesi olan) ders için.
drop policy if exists sunum_ekle on public.sunumlar;
create policy sunum_ekle on public.sunumlar for insert to authenticated
  with check (ogretmen_id = auth.uid() and public.yetkim('sinif_yonet')
    and (public.dersi_veriyor_mu(ders_id)
         or exists (select 1 from public.subeler sb where sb.ders_id = sunumlar.ders_id and sb.ogretmen_id = auth.uid()))
    and (oturum_id is null or exists (select 1 from public.oturumlar o where o.id = oturum_id and o.ders_id = sunumlar.ders_id)));

-- Başlık, oturum ve paylaşım değişebilir; dosya, sahip ve ders değişmez (tetikleyici).
drop policy if exists sunum_duzenle on public.sunumlar;
create policy sunum_duzenle on public.sunumlar for update to authenticated
  using (ogretmen_id = auth.uid() and public.yetkim('sinif_yonet'))
  with check (ogretmen_id = auth.uid()
    and (oturum_id is null or exists (select 1 from public.oturumlar o where o.id = oturum_id and o.ders_id = sunumlar.ders_id)));

drop policy if exists sunum_sil on public.sunumlar;
create policy sunum_sil on public.sunumlar for delete to authenticated
  using (ogretmen_id = auth.uid() and public.aktif_mi());

create or replace function public.sunum_sabit() returns trigger
language plpgsql set search_path = public as $$
begin
  if new.id <> old.id or new.ogretmen_id <> old.ogretmen_id or new.ders_id <> old.ders_id
     or new.yol <> old.yol or new.boyut <> old.boyut or new.olusturma <> old.olusturma then
    raise exception 'Sunumun dosyası, sahibi ve dersi değiştirilemez.';
  end if;
  return new;
end $$;
drop trigger if exists sunum_sabit on public.sunumlar;
create trigger sunum_sabit before update on public.sunumlar
  for each row execute function public.sunum_sabit();

-- ---------------------------------------------------------------- DOSYA KOVASI
-- Gizli kova; yalnızca PDF; dosya başına en çok 50 MB.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('sunumlar', 'sunumlar', false, 52428800, array['application/pdf'])
on conflict (id) do update set public = false, file_size_limit = 52428800,
  allowed_mime_types = array['application/pdf'];

drop policy if exists sunum_dosya_yukle on storage.objects;
create policy sunum_dosya_yukle on storage.objects for insert to authenticated
  with check (bucket_id = 'sunumlar' and public.yetkim('sinif_yonet')
    and (storage.foldername(name))[1] = auth.uid()::text
    and name ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}\.pdf$');

drop policy if exists sunum_dosya_oku on storage.objects;
create policy sunum_dosya_oku on storage.objects for select to authenticated
  using (bucket_id = 'sunumlar' and (
    ((storage.foldername(name))[1] = auth.uid()::text and public.aktif_mi())
    or public.sunum_dosyasini_gorur_mu(name)));

drop policy if exists sunum_dosya_sil on storage.objects;
create policy sunum_dosya_sil on storage.objects for delete to authenticated
  using (bucket_id = 'sunumlar' and (storage.foldername(name))[1] = auth.uid()::text and public.aktif_mi());
