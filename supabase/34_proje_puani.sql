-- Ders Atölyesi · 34: Öğrenci projesine ayrı değerlendirme puanı (0-100)
-- Fettah'ın isteği (2026-12-22): "Ayrı alan olsun" — öğretmenin Oynat ve Değerlendir penceresinde verdiği puan
-- öğretmen notunun içinde değil, kendi alanında dursun; karnede ve listelerde sayı olarak görünsün.
-- Yapılanlar:
--   1) ogrenci_projeleri tablosuna iki boş sütun eklenir: puan (0-100) ve puan_ayrinti (sistemin ölçüt dökümü).
--      Var olan satırlara dokunulmaz, ikisi de boş başlar.
--   2) ogretmen_proje_degerlendir'e iki isteğe bağlı giriş eklenir (p_puan, p_puan_ayrinti). Verilmezse eski puan
--      korunur; eski çağrılar (Değerlendir & Kazanımı Kaydet) aynen çalışır. Yetki denetimi aynı (kazanim_gir).
--   3) Öğrencinin kendi portfolyosu (ogr_profil), öğretmenin öğrenci görünümü (ogt_ogrenci_profil) ve yönetim öğrenci
--      ayrıntısı (yon_ogrenci_detay) proje listesine 'puan' alanını da koyar (yalnız bir alan eklenir, başka değişiklik yok).
-- Hiçbir satır silinmez ya da değişmez. Tekrar çalıştırılabilir.

begin;

alter table public.ogrenci_projeleri
  add column if not exists puan smallint,
  add column if not exists puan_ayrinti jsonb;

do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'ogrenci_projeleri_puan_aralik') then
    alter table public.ogrenci_projeleri add constraint ogrenci_projeleri_puan_aralik check (puan is null or puan between 0 and 100);
  end if;
end $$;

-- Eski 4 girişli sürüm kaldırılır (aynı adla iki sürüm olunca çağrı karışır); yerine 6 girişli sürüm gelir.
drop function if exists public.ogretmen_proje_degerlendir(uuid, smallint, text, text);

create or replace function public.ogretmen_proje_degerlendir(
  p_proje_id uuid, p_seviye smallint, p_not text default null, p_rozet text default null,
  p_puan smallint default null, p_puan_ayrinti jsonb default null)
returns void
language plpgsql security definer set search_path = public as $function$
declare
  v_p public.ogrenci_projeleri;
begin
  select * into v_p from public.ogrenci_projeleri where id = p_proje_id;
  if v_p.id is null then
    raise exception 'Proje bulunamadı.';
  end if;
  if not public.subede_yetkim('kazanim_gir', v_p.sube_id) then
    raise exception 'Bu şubede değerlendirme yapma yetkin yok.';
  end if;
  if p_seviye is not null and p_seviye not between 1 and 3 then
    raise exception 'Seviye 1 ile 3 arasında olmalıdır.';
  end if;
  if p_puan is not null and p_puan not between 0 and 100 then
    raise exception 'Puan 0 ile 100 arasında olmalıdır.';
  end if;
  if p_puan_ayrinti is not null and octet_length(p_puan_ayrinti::text) > 20000 then
    raise exception 'Puan ayrıntısı çok uzun.';
  end if;

  update public.ogrenci_projeleri
     set seviye = p_seviye,
         ogretmen_notu = left(nullif(btrim(coalesce(p_not, '')), ''), 500),
         rozet = left(nullif(btrim(coalesce(p_rozet, '')), ''), 40),
         puan = coalesce(p_puan, puan),
         puan_ayrinti = case when p_puan is not null then p_puan_ayrinti else puan_ayrinti end,
         degerlendiren = auth.uid(),
         degerlendirme_tarihi = now(),
         guncelleme = now()
   where id = p_proje_id;

  -- Projenin bağlı olduğu oturum varsa kazanımlar tablosuna da işle
  if v_p.oturum_id is not null and p_seviye between 1 and 3 then
    insert into public.kazanimlar (ogrenci_id, oturum_id, seviye, guncelleme)
    values (v_p.ogrenci_id, v_p.oturum_id, p_seviye, now())
    on conflict (ogrenci_id, oturum_id) do update
      set seviye = excluded.seviye,
          guncelleme = now();
  end if;
end $function$;

revoke all on function public.ogretmen_proje_degerlendir(uuid, smallint, text, text, smallint, jsonb) from public, anon;
grant execute on function public.ogretmen_proje_degerlendir(uuid, smallint, text, text, smallint, jsonb) to authenticated;

-- Proje listesi döndüren üç işleve 'puan' alanı (işlevin geri kalanı olduğu gibi kalır; yetkiler korunur)
do $$
declare f text; d text;
begin
  foreach f in array array['public.ogr_profil(text)', 'public.ogt_ogrenci_profil(uuid)', 'public.yon_ogrenci_detay(uuid)'] loop
    d := pg_get_functiondef(f::regprocedure);
    if position('''puan'', p.puan' in d) = 0 then
      if position('''rozet'', p.rozet,' in d) = 0 then
        raise exception '% içinde beklenen satır bulunamadı', f;
      end if;
      d := replace(d, '''rozet'', p.rozet,', '''rozet'', p.rozet, ''puan'', p.puan,');
      execute d;
    end if;
  end loop;
end $$;

notify pgrst, 'reload schema';

commit;
