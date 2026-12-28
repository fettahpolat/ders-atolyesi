-- 84 · PolatCraft "Tek başına" kayıtları da hesapta (docs/MIMARI.md 6.77). 83'ten sonra, siteden ÖNCE çalıştırılır. Tekrar çalıştırılabilir.
begin;
alter table public.ilerlemeler drop constraint if exists ilerlemeler_oyun_check;
alter table public.ilerlemeler add constraint ilerlemeler_oyun_check
  check (oyun ~ '^(tuval|saha|saha_ders|orman|turnuva|blok_[A-Za-z0-9_-]{1,60}|pc_yerel_[0-9]|pc_mac_y|pc_grv_y)$');
commit;
