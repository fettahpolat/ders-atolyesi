-- Ders Atölyesi · 66: PolatCraft'a yeni bloklar (kapı, basamak, kiremit, mermer; docs/MIMARI.md 6.58)
-- 65'ten sonra. Tablolara ve dünyalara dokunmaz; yalnız sınıf dünyasında konabilen blok aralığı 65'ten 76'ya çıkar.
-- Tekrar çalıştırılabilir. 65 yeniden çalışırsa ardından bu da çalışmalı.
create or replace function public.pc_blok_olur(b int)   -- js/pc-dunya.js koyulur() ile aynı
returns boolean language sql immutable set search_path = public as $$
  select b = 0 or (b between 2 and 76 and b not between 41 and 47)
$$;
revoke all on function public.pc_blok_olur(int) from public, anon, authenticated;
