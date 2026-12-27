-- 73 · Bir sınıf birden çok derse girer, öğrenci listesi ortaktır (docs/MIMARI.md 6.68)
--
-- Fettah'ın isteği: Çocuk Üniversitesi'ndeki 5A hem Tasarım Odaklı Düşünme'ye hem Robotik Kodlama'ya girer.
-- Sınıf = aynı kurumda aynı adı taşıyan, arşivde olmayan şubeler (ad büyük/küçük harf ve baştaki/sondaki boşluk
-- farkı gözetilmeden). Her ders şubesi eskisi gibi kendi öğretmeni, sınıf kodu, yoklaması ve kaydıyla durur.
--
--   * Aynı sınıfa aynı ders iki kez verilmez (tetikleyici, dersi olan şubeler arasında).
--   * Sınıfa yeni ders şubesi açılınca (Şubeler'den, öğretmen isteğinin onayından ya da başka yoldan) öğrenci listesi
--     o sınıfın en kalabalık şubesinden kopyalanır: aynı kod (Ö01), aynı PIN, aynı ad ve bilgiler.
--   * Sınıfın bir şubesine öğrenci eklenince diğer şubelerine de eklenir; ad, PIN, doğum, veli telefonu, notlar, okul
--     sınıfı ve kod değişince diğerlerinde de değişir (eşleşme öğrenci koduyla). Öğrenciyi bir dersten çıkarmak
--     (pasif ya da silme) yalnız o dersi etkiler. Hesap bilgileri (Scratch/Tinkercad), yoklama, puan, proje kopyalanmaz.
--   * Yeni işlev `sinif_dersleri(şube)`: aynı sınıfın diğer derslerini (ders, öğretmen, öğrenci sayısı) verir.
--
-- Var olan şubelere, öğrencilere ve kayıtlara dokunmaz (bugün aynı adlı iki şube yok). Tekrar çalıştırılabilir.

begin;

-- ================================================================ 1. YARDIMCI
-- Şubenin aynı sınıftaki kardeşleri (kendisi hariç, arşivdekiler hariç).
create or replace function public.sinif_kardesleri(p_sube uuid) returns setof uuid
language sql stable security definer set search_path = public as $$
  select x.id
    from public.subeler s
    join public.subeler x on x.kurum_id = s.kurum_id and lower(btrim(x.ad)) = lower(btrim(s.ad)) and x.id <> s.id
   where s.id = p_sube and s.kurum_id is not null
     and not exists (select 1 from public.sube_arsivi a where a.sube_id = x.id)
$$;
revoke all on function public.sinif_kardesleri(uuid) from public, anon, authenticated;

-- ================================================================ 2. AYNI SINIFA AYNI DERS İKİ KEZ OLMAZ
create or replace function public.sinif_ders_tekrar_denetle() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.kurum_id is null or new.ders_id is null then return new; end if;
  if tg_op = 'UPDATE' and new.ders_id is not distinct from old.ders_id and new.kurum_id is not distinct from old.kurum_id
     and lower(btrim(new.ad)) = lower(btrim(old.ad)) then
    return new;
  end if;
  if exists (select 1 from public.subeler x
              where x.kurum_id = new.kurum_id and lower(btrim(x.ad)) = lower(btrim(new.ad))
                and x.ders_id = new.ders_id and x.id is distinct from new.id
                and not exists (select 1 from public.sube_arsivi a where a.sube_id = x.id)) then
    raise exception '% sınıfında bu ders zaten var. Başka bir ders seç ya da şubeye başka ad ver.', btrim(new.ad) using errcode = '23505';
  end if;
  return new;
end $$;
revoke all on function public.sinif_ders_tekrar_denetle() from public, anon, authenticated;
drop trigger if exists subeler_sinif_ders_tekrar on public.subeler;
create trigger subeler_sinif_ders_tekrar before insert or update of ders_id, ad, kurum_id on public.subeler
  for each row execute function public.sinif_ders_tekrar_denetle();

-- ================================================================ 3. YENİ DERS ŞUBESİNE LİSTE GELİR
create or replace function public.sinif_listesi_kopyala() returns trigger
language plpgsql security definer set search_path = public as $$
declare kaynak uuid;
begin
  if new.kurum_id is null then return null; end if;
  if exists (select 1 from public.ogrenciler where sube_id = new.id) then return null; end if;
  select k.id into kaynak
    from public.sinif_kardesleri(new.id) k(id)
   order by (select count(*) from public.ogrenciler o where o.sube_id = k.id and o.aktif) desc, k.id
   limit 1;
  if kaynak is null then return null; end if;
  insert into public.ogrenciler (sube_id, etiket, aktif, gorunen_ad, pin, ad_soyad, dogum_tarihi, veli_telefon,
                                 onceki_bilgiler, yarismalar, okul_sinifi)
  select new.id, o.etiket, true, o.gorunen_ad, o.pin, o.ad_soyad, o.dogum_tarihi, o.veli_telefon,
         o.onceki_bilgiler, o.yarismalar, o.okul_sinifi
    from public.ogrenciler o where o.sube_id = kaynak and o.aktif
  on conflict (sube_id, etiket) do nothing;
  return null;
end $$;
revoke all on function public.sinif_listesi_kopyala() from public, anon, authenticated;
drop trigger if exists subeler_sinif_listesi on public.subeler;
create trigger subeler_sinif_listesi after insert on public.subeler
  for each row execute function public.sinif_listesi_kopyala();

-- ================================================================ 4. LİSTE ORTAK KALIR
-- Derinlik denetimi: bu tetikleyicinin yaptığı ekleme/güncelleme yeniden yayılmaz.
create or replace function public.sinif_ogrenci_yay() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if pg_trigger_depth() > 1 then return null; end if;
  if tg_op = 'INSERT' then
    insert into public.ogrenciler (sube_id, etiket, aktif, gorunen_ad, pin, ad_soyad, dogum_tarihi, veli_telefon,
                                   onceki_bilgiler, yarismalar, okul_sinifi)
    select k.id, new.etiket, true, new.gorunen_ad, new.pin, new.ad_soyad, new.dogum_tarihi, new.veli_telefon,
           new.onceki_bilgiler, new.yarismalar, new.okul_sinifi
      from public.sinif_kardesleri(new.sube_id) k(id)
    on conflict (sube_id, etiket) do nothing;
    return null;
  end if;
  -- UPDATE: kişisel bilgiler ve kod. aktif yayılmaz.
  if (new.etiket, new.gorunen_ad, new.pin, new.ad_soyad, new.dogum_tarihi, new.veli_telefon,
      new.onceki_bilgiler, new.yarismalar, new.okul_sinifi)
     is not distinct from
     (old.etiket, old.gorunen_ad, old.pin, old.ad_soyad, old.dogum_tarihi, old.veli_telefon,
      old.onceki_bilgiler, old.yarismalar, old.okul_sinifi) then
    return null;
  end if;
  update public.ogrenciler o
     set etiket = new.etiket, gorunen_ad = new.gorunen_ad, pin = new.pin, ad_soyad = new.ad_soyad,
         dogum_tarihi = new.dogum_tarihi, veli_telefon = new.veli_telefon, onceki_bilgiler = new.onceki_bilgiler,
         yarismalar = new.yarismalar, okul_sinifi = new.okul_sinifi
   where o.sube_id in (select k.id from public.sinif_kardesleri(new.sube_id) k(id))
     and o.etiket = old.etiket
     -- kod değiştiyse ve kardeş şubede yeni kod başka öğrencideyse o şubeye dokunma
     and (new.etiket = old.etiket or not exists (
           select 1 from public.ogrenciler y where y.sube_id = o.sube_id and y.etiket = new.etiket));
  return null;
end $$;
revoke all on function public.sinif_ogrenci_yay() from public, anon, authenticated;
drop trigger if exists ogrenciler_sinif_yay on public.ogrenciler;
create trigger ogrenciler_sinif_yay after insert or update of etiket, gorunen_ad, pin, ad_soyad, dogum_tarihi, veli_telefon,
  onceki_bilgiler, yarismalar, okul_sinifi on public.ogrenciler
  for each row execute function public.sinif_ogrenci_yay();

-- ================================================================ 5. SINIFIN DİĞER DERSLERİ
-- Şubeyi görebilen (kurum yetkilisi ya da şubenin öğretmeni) aynı sınıfın diğer derslerini görür.
-- Başka öğretmenin şubesinin kimliği, kodu, öğrencisi dönmez; yalnız ders, öğretmen adı ve öğrenci sayısı.
create or replace function public.sinif_dersleri(p_sube uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare s public.subeler;
begin
  select * into s from public.subeler where id = p_sube;
  if s.id is null then raise exception 'Şube bulunamadı'; end if;
  if not (public.aktif_mi() and (public.tam_yetkili() or s.ogretmen_id = auth.uid() or public.kurumda_sube_kurar_mi(s.kurum_id))) then
    raise exception 'Bu şubeyi görme yetkin yok' using errcode = '42501';
  end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
             'sube_id', case when x.ogretmen_id = auth.uid() or public.kurumda_sube_kurar_mi(x.kurum_id) then x.id end,
             'ders', d.ad, 'ogretmen', p.ad_soyad, 'ders_gunu', x.ders_gunu,
             'ogrenci', (select count(*) from public.ogrenciler o where o.sube_id = x.id and o.aktif))
           order by d.ad nulls last)
      from public.subeler x
      left join public.dersler d on d.id = x.ders_id
      left join public.profiller p on p.id = x.ogretmen_id
     where x.id in (select k.id from public.sinif_kardesleri(p_sube) k(id))), '[]'::jsonb);
end $$;
revoke all on function public.sinif_dersleri(uuid) from public, anon, authenticated;
grant execute on function public.sinif_dersleri(uuid) to authenticated;

commit;

notify pgrst, 'reload schema';
