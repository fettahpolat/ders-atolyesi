-- 92 · Scratch projesi sınırı (Fettah'ın kuralı, 2026-12-30; docs/MIMARI.md 6.85.1)
-- Konudan açılan Scratch'te öğrencinin o konuda en çok 5 projesi olur; konudan bağımsız açılanda sınır yoktur.
-- Eski kural (09, 45): türü ne olursa olsun toplam 60. O sınır yalnız Scratch dışındaki dosya ve bağlantılarda kaldı.
-- Hiçbir proje silinmez ve değişmez. Tekrar çalıştırılabilir. 09 ya da 45 yeniden çalışırsa ardından bu da çalışmalı.
begin;

create or replace function public.konu_proje_dolu(p_ogrenci uuid, p_oturum uuid, p_haric uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select count(*) >= 5 from public.ogrenci_projeleri
   where ogrenci_id = p_ogrenci and oturum_id = p_oturum and tur = 'sb3' and id is distinct from p_haric;
$$;

-- 45'teki işlev; değişen yalnız sınır
create or replace function public.ogr_proje_kaydet(
  p_token text,
  p_oturum_kod text,
  p_baslik text,
  p_dosya_adi text,
  p_tur text,
  p_boyut int,
  p_ozet jsonb,
  p_icerik_b64 text,
  p_link text default null,
  p_proje_id uuid default null
) returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_ogr_id uuid;
  v_sube_id uuid;
  v_ders_id uuid;
  v_oturum_id uuid := null;
  v_pid uuid;
  v_surum int;
  v_acilan text := p_ozet->>'_surum';
  v_sayi int;
  v_eski_oturum uuid;
  v_baslik text := btrim(coalesce(p_baslik, ''));
  v_tur text := coalesce(nullif(btrim(p_tur), ''), 'sb3');
begin
  v_ogr_id := public.ogr_token_bul(p_token);
  if v_ogr_id is null then
    raise exception 'Oturum geçersiz. Tekrar giriş yap.';
  end if;

  select g.sube_id, s.ders_id into v_sube_id, v_ders_id
    from public.ogrenciler g join public.subeler s on s.id = g.sube_id
   where g.id = v_ogr_id;

  if char_length(v_baslik) < 2 or char_length(v_baslik) > 120 then
    raise exception 'Proje başlığı 2 ile 120 karakter arasında olmalıdır.';
  end if;
  if v_tur not in ('sb3','stl','tinkercad','diger') then
    raise exception 'Desteklenmeyen proje türü.';
  end if;
  if coalesce(p_boyut, 0) > 4194304 or char_length(coalesce(p_icerik_b64, '')) > 5600000 then
    raise exception 'Dosya boyutu en çok 4 MB olabilir.';
  end if;
  if v_tur <> 'tinkercad' and (p_icerik_b64 is null or char_length(p_icerik_b64) < 8) then
    raise exception 'Yüklenecek dosya boş görünüyor.';
  end if;
  if v_tur = 'tinkercad' and (p_link is null or btrim(p_link) = '') then
    raise exception 'Tinkercad proje bağlantısı gerekli.';
  end if;

  if p_oturum_kod is not null and btrim(p_oturum_kod) <> '' then
    select id into v_oturum_id from public.oturumlar where kod = btrim(p_oturum_kod) and ders_id = v_ders_id limit 1;
  end if;

  -- Aynı öğrencinin iki kaydı aynı anda gelirse sayım şaşmasın
  perform pg_advisory_xact_lock(hashtextextended('ogr_proje_' || v_ogr_id::text, 0));

  if p_proje_id is not null then
    -- Ortak projeyi iki öğrenci de kaydeder; açtığı sürüm eskidiyse üstüne yazılmaz
    select surum, oturum_id into v_surum, v_eski_oturum from public.ogrenci_projeleri
     where id = p_proje_id and (ogrenci_id = v_ogr_id or public.proje_ortagi_mi(id, v_ogr_id)) for update;
    if v_surum is not null and v_acilan ~ '^[0-9]{1,9}$' and v_acilan::int <> v_surum and public.proje_ortak_mi(p_proje_id) then
      raise exception 'Sen açtıktan sonra bu ortak proje değişti. Arkadaşın yeni hâlini kaydetmiş olabilir.' using errcode = 'DA409';
    end if;
    -- Var olan projeyi dolu bir konuya taşımak da sınıra takılır; konusunda kalan projeye karışılmaz
    if v_surum is not null and v_tur = 'sb3' and v_oturum_id is not null and v_oturum_id is distinct from v_eski_oturum
       and public.konu_proje_dolu(v_ogr_id, v_oturum_id, p_proje_id) then
      raise exception 'Bu konuda en fazla 5 Scratch projen olabilir. Birine devam et ya da konudan bağımsız kaydet.' using errcode = 'DA305';
    end if;
    update public.ogrenci_projeleri
       set oturum_id = coalesce(v_oturum_id, oturum_id),
           baslik = v_baslik,
           dosya_adi = coalesce(nullif(btrim(p_dosya_adi), ''), dosya_adi),
           tur = v_tur,
           boyut = coalesce(p_boyut, 0),
           ozet = coalesce(p_ozet, '{}'::jsonb) - '_surum',
           link = nullif(btrim(coalesce(p_link, '')), ''),
           surum = surum + 1,
           duzenleyen = v_ogr_id,
           guncelleme = now()
     where id = p_proje_id and v_surum is not null
    returning id, surum into v_pid, v_surum;

    if v_pid is null then
      raise exception 'Güncellenecek proje bulunamadı.';
    end if;
  else
    if v_tur = 'sb3' then
      -- Konudan açılan Scratch: konu başına 5. Konudan bağımsız açılan: sınırsız (Fettah, 2026-12-30)
      if v_oturum_id is not null and public.konu_proje_dolu(v_ogr_id, v_oturum_id, null) then
        raise exception 'Bu konuda en fazla 5 Scratch projen olabilir. Birine devam et ya da konudan bağımsız kaydet.' using errcode = 'DA305';
      end if;
    else
      select count(*)::int into v_sayi from public.ogrenci_projeleri where ogrenci_id = v_ogr_id and tur <> 'sb3';
      if v_sayi >= 60 then
        raise exception 'Portfolyonda en fazla 60 dosya ve bağlantı saklayabilirsin. Eski birini silip tekrar dene.';
      end if;
    end if;

    insert into public.ogrenci_projeleri (ogrenci_id, sube_id, oturum_id, baslik, dosya_adi, tur, boyut, ozet, link)
    values (v_ogr_id, v_sube_id, v_oturum_id, v_baslik, nullif(btrim(coalesce(p_dosya_adi, '')), ''),
            v_tur, coalesce(p_boyut, 0), coalesce(p_ozet, '{}'::jsonb) - '_surum', nullif(btrim(coalesce(p_link, '')), ''))
    returning id, surum into v_pid, v_surum;
  end if;

  update public.proje_ortaklari set calisti = true
   where proje_id = v_pid and ogrenci_id = v_ogr_id and not calisti;

  if p_icerik_b64 is not null and char_length(p_icerik_b64) >= 8 then
    insert into public.ogrenci_proje_dosya (proje_id, icerik_b64)
    values (v_pid, p_icerik_b64)
    on conflict (proje_id) do update set icerik_b64 = excluded.icerik_b64;
  end if;

  return jsonb_build_object('id', v_pid, 'ok', true, 'surum', v_surum);
end $$;

revoke all on function public.konu_proje_dolu(uuid, uuid, uuid) from public, anon, authenticated;
notify pgrst, 'reload schema';
commit;
