-- 15 · Profil sayfası: telefon ve profil fotoğrafı
--
-- Kişi kendi profilinde yalnızca ad_soyad, telefon ve foto alanlarını değiştirebilir
-- (sütun izni + profil_kendi_adi satır kuralı: id = auth.uid()). Durum, unvan ve yetki
-- yine yalnızca RPC'lerle değişir.
-- Fotoğraf tarayıcıda kare kırpılır, 256×256 JPEG'e küçültülür ve data URL olarak bu
-- sütunda durur (yaklaşık 15–40 KB). Depolama alanı (Storage kovası) açılmaz.
-- Şifre değişikliği Supabase Auth ile olur; veritabanı değişikliği gerekmez.
-- Tekrar çalıştırılabilir; hiçbir şey silmez.

alter table public.profiller add column if not exists telefon text;
alter table public.profiller add column if not exists foto text;

do $$ begin
  alter table public.profiller add constraint profiller_telefon_kontrol
    check (telefon is null or (char_length(telefon) <= 20 and telefon ~ '^[0-9 +()-]*$'));
exception when duplicate_object then null; end $$;

do $$ begin
  alter table public.profiller add constraint profiller_foto_kontrol
    check (foto is null or (foto ~ '^data:image/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$' and octet_length(foto) <= 200000));
exception when duplicate_object then null; end $$;

do $$ begin
  alter table public.profiller add constraint profiller_ad_kontrol
    check (char_length(ad_soyad) <= 80);
exception when duplicate_object then null; end $$;

-- Kişi kendi satırında yalnız bu üç sütunu yazar (05'teki izne telefon ve foto eklenir).
revoke insert, update, delete on public.profiller from anon, authenticated;
grant update (ad_soyad, telefon, foto) on public.profiller to authenticated;
