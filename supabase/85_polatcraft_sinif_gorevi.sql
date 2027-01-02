-- Ders Atölyesi · 85: PolatCraft sınıf dünyasındaki görev ilerlemesi de hesapta (docs/MIMARI.md 6.77; Fettah'ın isteği, 2026-12-28)
-- Kişinin bütün sınıf dünyalarındaki görevi tek kayıttır: pc_grv_x. Siteden önce çalıştırılır. Tekrar çalıştırılabilir. Önce 83, 84.
alter table public.ilerlemeler drop constraint if exists ilerlemeler_oyun_check;
alter table public.ilerlemeler add constraint ilerlemeler_oyun_check
  check (oyun ~ '^(tuval|saha|saha_ders|orman|turnuva|blok_[A-Za-z0-9_-]{1,60}|pc_yerel_[0-9]|pc_mac_y|pc_grv_[xy])$');
