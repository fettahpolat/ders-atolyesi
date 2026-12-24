-- Ders Atölyesi · 40: İdari işlerin ayarları (docs/MIMARI.md 6.30)
-- Zümre başkanı program, sütun, yüzde, kitapçık, bilgi evi sırası ve uyarı sınırlarını siteden değiştirir.
--   idari_ayar : zümre başına tek satır; ayar = js/idari.js VARSAYILAN ile aynı biçimde JSON
-- 39'daki sabit program ve alan listeleri biçim denetimine çevrilir (yeni program ve sütun eklenebilsin diye).
-- Hiçbir satır değişmez ya da silinmez; eski değerlerin hepsi yeni denetimden geçer. Tekrar çalıştırılabilir.
-- Önce 39_idari_isler.sql çalışmış olmalı.

create table if not exists public.idari_ayar (
  zumre_id   uuid primary key references public.zumreler(id) on delete cascade,
  ayar       jsonb not null default '{}'::jsonb
             check (jsonb_typeof(ayar) = 'object' and char_length(ayar::text) <= 40000),
  guncelleme timestamptz not null default now()
);
alter table public.idari_ayar enable row level security;
revoke all on public.idari_ayar from public, anon, authenticated;
grant select, insert, update, delete on public.idari_ayar to authenticated;
drop policy if exists idari_ayar_yetkili on public.idari_ayar;
create policy idari_ayar_yetkili on public.idari_ayar for all to authenticated
  using (public.idari_yetkim(zumre_id)) with check (public.idari_yetkim(zumre_id));

alter table public.idari_sayilar drop constraint if exists idari_sayilar_program_check;
alter table public.idari_sayilar add  constraint idari_sayilar_program_check check (program ~ '^[A-Z0-9]{1,12}$');
alter table public.idari_sayilar drop constraint if exists idari_sayilar_alan_check;
alter table public.idari_sayilar add  constraint idari_sayilar_alan_check check (alan ~ '^[a-z0-9_]{1,20}$');
alter table public.idari_gruplar drop constraint if exists idari_gruplar_program_check;
alter table public.idari_gruplar add  constraint idari_gruplar_program_check check (program ~ '^[A-Z0-9]{1,12}$');
