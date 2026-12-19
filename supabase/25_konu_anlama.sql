-- Ders Atölyesi · 25: Konu kontrolü (öğrenci "anladım / anlamadım" geri bildirimi)
-- Fettah'ın isteği (2026-12-19): öğrenci incelediği konunun sonunda neyi anladığını, neyi anlamadığını
-- işaretlesin. Anladıysa tik ve "aferin", anlamadıysa "tekrar incele" desin; anlamadığı alt konu için ayrıntılı
-- açıklama açılsın, öğrenci onu da okuyup "öğrendim / öğrenemedim" desin; öğrenene kadar sürsün. Öğretmen ve
-- yöneticiler bu geri bildirimleri görsün.
--
-- İçerik (alt konular, açıklamalar, kontrol soruları) sitededir: kaynak/anlama_data.py -> anlama.json ve
-- öğrenci sayfaları. Veritabanı yalnız öğrencinin her alt konudaki son durumunu tutar.
-- Hiçbir tablo ya da satır silinmez, mevcut veri değişmez.
-- Yeni tablo (doğrudan erişim yok, yalnız RPC):
--   * konu_anlama : öğrenci × oturum × alt konu (parca) için son durum:
--       anladi (ilk bakışta anladım), anlamadi (anlamadım, açıklamayı okuyor),
--       ogrendi (açıklamadan sonra öğrendim; kontrol sorusunu doğru yanıtladı), ogrenemedi (öğrenemedim).
--     tur = kaç kez "anlamadım/öğrenemedim" dedi, yanlis = kontrol sorusunda kaç yanlış.
-- Yeni RPC'ler:
--   Öğrenci (anon, authenticated; jetonla): ogr_anlama(p_token, p_kod), ogr_anlama_kaydet(...),
--     ogr_anlamalarim(p_token)
--   Personel (authenticated): ogt_anlama_sube(p_sube), ogt_ogrenci_anlama(p_ogrenci)
-- Kim görür: şubeyi gören herkes (subeyi_gorur_mu: şubenin öğretmeni, zümre başkanı, kurum yöneticisi,
--   koordinatör, tam yetkili) ve öğrencinin kendisi. Kimse öğrencinin yerine yazamaz.
-- Modül: konu_anlama (panelden kapatılabilir; kapalıyken kayıt durur, okuma boş döner).
-- Kural: her UPDATE/DELETE'te WHERE var (Supabase safeupdate). Tekrar çalıştırılabilir.

begin;

-- ================================================================ 0. MODÜL
insert into public.sistem_modulleri (kod, ad, aciklama, panel, yetki, sira, yerlesik) values
  ('konu_anlama', 'Konu kontrolü', 'Öğrenci konu sonunda anladım / anlamadım der, anlamadığı kısmın açıklamasını okur; öğretmen görür.', 'ogretmen', null, 100, true)
on conflict (kod) do nothing;

-- ================================================================ 1. TABLO
create table if not exists public.konu_anlama (
  ogrenci_id  uuid not null references public.ogrenciler(id) on delete cascade,
  oturum_id   uuid not null references public.oturumlar(id) on delete cascade,
  parca       smallint not null check (parca between 0 and 9),
  baslik      text not null default '' check (char_length(baslik) <= 80),
  durum       text not null check (durum in ('anladi', 'anlamadi', 'ogrendi', 'ogrenemedi')),
  tur         smallint not null default 0 check (tur between 0 and 999),
  yanlis      smallint not null default 0 check (yanlis between 0 and 999),
  ilk         timestamptz not null default now(),
  son         timestamptz not null default now(),
  primary key (ogrenci_id, oturum_id, parca)
);
create index if not exists konu_anlama_oturum_idx on public.konu_anlama (oturum_id);

alter table public.konu_anlama enable row level security;
revoke all on public.konu_anlama from public, anon, authenticated;

-- ================================================================ 2. YARDIMCILAR (dışarı kapalı)
-- Öğrencinin bütün kayıtları, oturum sırasıyla.
create or replace function public.anlama_kayitlari(p_ogrenci uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object(
           'kod', o.kod, 'no', o.no, 'konu', o.baslik, 'parca', a.parca, 'baslik', a.baslik,
           'durum', a.durum, 'tur', a.tur, 'yanlis', a.yanlis, 'son', a.son)
         order by o.kod, a.parca), '[]'::jsonb)
    from public.konu_anlama a
    join public.oturumlar o on o.id = a.oturum_id
   where a.ogrenci_id = p_ogrenci
$$;

-- ================================================================ 3. ÖĞRENCİ RPC'LERİ (jetonla)
-- Bir konudaki kendi durumları.
create or replace function public.ogr_anlama(p_token text, p_kod text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare v_ogr uuid;
begin
  v_ogr := public.ogr_token_bul(p_token);
  if v_ogr is null then raise exception 'Oturum süresi doldu.'; end if;
  if not public.modul_acik('konu_anlama') then return jsonb_build_object('kapali', true, 'parcalar', '[]'::jsonb); end if;
  return jsonb_build_object('kapali', false, 'parcalar', coalesce((
    select jsonb_agg(jsonb_build_object('parca', a.parca, 'durum', a.durum, 'tur', a.tur, 'yanlis', a.yanlis, 'son', a.son) order by a.parca)
      from public.konu_anlama a join public.oturumlar o on o.id = a.oturum_id
     where a.ogrenci_id = v_ogr and o.kod = p_kod), '[]'::jsonb));
end $$;

-- Bir alt konunun durumunu yazar. p_yanlis: bu adımda kontrol sorusunda yapılan yanlış sayısı (eklenir).
create or replace function public.ogr_anlama_kaydet(p_token text, p_kod text, p_parca int, p_durum text,
                                                    p_baslik text default '', p_yanlis int default 0)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_ogr uuid;
  v_otr uuid;
  v_tur smallint := case when p_durum in ('anlamadi', 'ogrenemedi') then 1 else 0 end;
  v_yan smallint := greatest(0, least(50, coalesce(p_yanlis, 0)));
begin
  v_ogr := public.ogr_token_bul(p_token);
  if v_ogr is null then raise exception 'Oturum süresi doldu.'; end if;
  if not public.modul_acik('konu_anlama') then return jsonb_build_object('kaydedildi', false); end if;
  if p_durum is null or p_durum not in ('anladi', 'anlamadi', 'ogrendi', 'ogrenemedi') then raise exception 'Geçersiz durum.'; end if;
  if p_parca is null or p_parca < 0 or p_parca > 9 then raise exception 'Geçersiz alt konu.'; end if;
  select id into v_otr from public.oturumlar where kod = p_kod;
  if v_otr is null then raise exception 'Konu bulunamadı.'; end if;
  insert into public.konu_anlama as a (ogrenci_id, oturum_id, parca, baslik, durum, tur, yanlis)
  values (v_ogr, v_otr, p_parca::smallint, left(coalesce(p_baslik, ''), 80), p_durum, v_tur, v_yan)
  on conflict (ogrenci_id, oturum_id, parca) do update
     set durum = excluded.durum,
         baslik = case when excluded.baslik <> '' then excluded.baslik else a.baslik end,
         tur = least(999, a.tur + excluded.tur),
         yanlis = least(999, a.yanlis + excluded.yanlis),
         son = now();
  return jsonb_build_object('kaydedildi', true);
end $$;

-- Bütün konulardaki kendi durumları (portfolyo "Konu kontrolüm").
create or replace function public.ogr_anlamalarim(p_token text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare v_ogr uuid;
begin
  v_ogr := public.ogr_token_bul(p_token);
  if v_ogr is null then raise exception 'Oturum süresi doldu.'; end if;
  if not public.modul_acik('konu_anlama') then return jsonb_build_object('kapali', true, 'kayitlar', '[]'::jsonb); end if;
  return jsonb_build_object('kapali', false, 'kayitlar', public.anlama_kayitlari(v_ogr));
end $$;

-- ================================================================ 4. PERSONEL RPC'LERİ
-- Şubenin bütün aktif öğrencilerinin konu kontrolü (şubeyi gören herkes; salt okunur).
create or replace function public.ogt_anlama_sube(p_sube uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if p_sube is null or not public.aktif_mi() or not public.subeyi_gorur_mu(p_sube) then
    raise exception 'Bu şubeyi göremezsin.';
  end if;
  return jsonb_build_object(
    'kapali', not public.modul_acik('konu_anlama'),
    'ogrenciler', coalesce((
      select jsonb_agg(jsonb_build_object(
               'id', g.id, 'etiket', g.etiket, 'ad', coalesce(nullif(g.ad_soyad, ''), g.gorunen_ad, g.etiket),
               'kayitlar', public.anlama_kayitlari(g.id))
             order by g.etiket)
        from public.ogrenciler g
       where g.sube_id = p_sube and g.aktif = true), '[]'::jsonb));
end $$;

-- Tek öğrencinin konu kontrolü (öğrenci görünümü ve denetim; öğrenciyi gören herkes).
create or replace function public.ogt_ogrenci_anlama(p_ogrenci uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if p_ogrenci is null or not public.ogrenciyi_gorur_mu(p_ogrenci) then
    raise exception 'Bu öğrenciyi göremezsin.';
  end if;
  return jsonb_build_object('kapali', not public.modul_acik('konu_anlama'), 'kayitlar', public.anlama_kayitlari(p_ogrenci));
end $$;

-- ================================================================ 5. YETKİLER
revoke all on function
  public.anlama_kayitlari(uuid),
  public.ogr_anlama(text, text), public.ogr_anlama_kaydet(text, text, int, text, text, int), public.ogr_anlamalarim(text),
  public.ogt_anlama_sube(uuid), public.ogt_ogrenci_anlama(uuid)
  from public, anon, authenticated;

grant execute on function
  public.ogr_anlama(text, text), public.ogr_anlama_kaydet(text, text, int, text, text, int), public.ogr_anlamalarim(text)
  to anon, authenticated;

grant execute on function
  public.ogt_anlama_sube(uuid), public.ogt_ogrenci_anlama(uuid)
  to authenticated;

commit;
