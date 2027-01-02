-- Blok oyununun yeni adı: Blok İstanbul (Fettah, 2027-01-02, "Oyunun adı blok İstanbul olsun"; MIMARI 6.58.8). 104'ten sonra çalışır; ikinci kez çalışması zararsızdır.
-- Yalnız görünen ad değişir. Modül kodu (polatcraft), tablolar, sayfa adresi ve kayıtlar aynıdır; eski kayıt ve bağlantı bozulmaz.
update public.sistem_modulleri set ad = 'Blok İstanbul' where kod = 'polatcraft';

-- Öğrencinin ve öğretmenin gördüğü hata yazılarındaki eski ad; işlevlerin geri kalanı ve izinleri aynen kalır
do $$
declare f record;
begin
  for f in select p.oid from pg_proc p where p.pronamespace = 'public'::regnamespace and p.prokind = 'f' and p.prosrc like '%PolatCraft%' loop
    execute replace(pg_get_functiondef(f.oid), 'PolatCraft', 'Blok İstanbul');
  end loop;
end $$;
