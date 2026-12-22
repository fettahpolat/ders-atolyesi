-- Ders Atölyesi · 33: Öğretmenin konu kaynakları öğrencinin konu sayfasında
-- Fettah'ın isteği (2026-12-22): "Evet, öğrenci görsün" — öğretmenin Müfredat'ta bir konuya eklediği video, resim,
-- site ve uygulama bağlantıları, o öğretmenin şubesindeki öğrenci konuyu (oturum sayfasını) açınca görünsün.
-- Kural: öğrenci yalnız kendi şubesinin öğretmeninin eklediği kaynakları görür (o öğretmenin "yalnız ben" ya da
-- "herkes" işaretinden bağımsız; kaynak öğretmenin kendi sınıfı için). Başka şubenin öğrencisi, girişsiz ziyaretçi ve
-- başka dersin öğrencisi göremez. Müfredat modülü kapalıysa liste boş döner.
-- Yüklenen dosya (resim/video) "mufredat" kovasında özeldir: öğrencinin Supabase hesabı olmadığı için imzalı bağlantıyı
-- "mufredat-dosya" sunucu işlevi (supabase/functions/mufredat-dosya) üretir; işlev önce ogr_kaynak_dosya ile jetonu ve
-- kuralı denetler. Dosya yolu öğrenciye hiçbir RPC'de verilmez.
-- Öğretmenin öğrenci görünümü (6.13, Şef'in Öğrenci rolü) için ogt_ogrenci_konu_kaynaklari / ogt_kaynak_dosya
-- (öğrenciyi gören personel; 21 ogrenciyi_gorur_mu).
-- Hiçbir tablo değişmez, hiçbir satır silinmez ya da değişmez; yalnız işlev eklenir. Tekrar çalıştırılabilir.

begin;

-- Öğrenci bu kaynağı görebilir mi? (kaynak öğrencinin şubesinin öğretmeninin, aynı dersin bir oturumunda)
create or replace function public.kaynak_ogrenciye_acik(p_kaynak uuid, p_ogr uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select public.modul_acik('mufredat') and exists (
    select 1 from public.mufredat_kaynaklari k
      join public.oturumlar o on o.id = k.oturum_id
      join public.ogrenciler g on g.id = p_ogr and g.aktif
      join public.subeler s on s.id = g.sube_id
     where k.id = p_kaynak and s.ders_id = o.ders_id and s.ogretmen_id is not null and k.ekleyen = s.ogretmen_id)
$$;

-- Bir öğrencinin bir konudaki kaynakları (dosya yolu yok; dosyalı kaynakta yalnız "dosya": true).
create or replace function public.konu_kaynaklari_ogrenci(p_ogr uuid, p_kod text) returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', k.id, 'tur', k.tur, 'baslik', k.baslik, 'url', k.url,
           'dosya', k.dosya_yolu is not null, 'dosya_tur', k.dosya_tur) order by k.olusturma), '[]'::jsonb)
    from public.mufredat_kaynaklari k join public.oturumlar o on o.id = k.oturum_id
   where o.kod = p_kod and public.kaynak_ogrenciye_acik(k.id, p_ogr)
$$;

-- Öğrenci (jetonla): konu sayfasındaki kaynaklar.
create or replace function public.ogr_konu_kaynaklari(p_token text, p_kod text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare v_ogr uuid;
begin
  v_ogr := public.ogr_token_bul(p_token);
  if v_ogr is null then raise exception 'Oturum süresi doldu.'; end if;
  return jsonb_build_object('kaynaklar', public.konu_kaynaklari_ogrenci(v_ogr, p_kod));
end $$;

-- Personel (öğrenci görünümü): aynı liste, öğrenciyi görebilen kişiye.
create or replace function public.ogt_ogrenci_konu_kaynaklari(p_ogrenci uuid, p_kod text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if p_ogrenci is null or not public.ogrenciyi_gorur_mu(p_ogrenci) then raise exception 'Bu öğrenciyi göremezsin.'; end if;
  return jsonb_build_object('kaynaklar', public.konu_kaynaklari_ogrenci(p_ogrenci, p_kod));
end $$;

-- Sunucu işlevi için: jeton ve kural uygunsa dosyanın yolu (yalnız service_role çağırır).
create or replace function public.ogr_kaynak_dosya(p_token text, p_kaynak uuid)
returns text language plpgsql stable security definer set search_path = public as $$
declare v_ogr uuid; v_yol text;
begin
  v_ogr := public.ogr_token_bul(p_token);
  if v_ogr is null then raise exception 'Oturum süresi doldu.'; end if;
  if not public.kaynak_ogrenciye_acik(p_kaynak, v_ogr) then raise exception 'Bu kaynağı göremezsin.'; end if;
  select dosya_yolu into v_yol from public.mufredat_kaynaklari where id = p_kaynak;
  if v_yol is null then raise exception 'Bu kaynakta dosya yok.'; end if;
  return v_yol;
end $$;

-- Sunucu işlevi için: öğrenci görünümündeki personel (kendi oturumuyla çağırır; öğrenciyi görmeli).
create or replace function public.ogt_kaynak_dosya(p_ogrenci uuid, p_kaynak uuid)
returns text language plpgsql stable security definer set search_path = public as $$
declare v_yol text;
begin
  if p_ogrenci is null or not public.ogrenciyi_gorur_mu(p_ogrenci) then raise exception 'Bu öğrenciyi göremezsin.'; end if;
  if not public.kaynak_ogrenciye_acik(p_kaynak, p_ogrenci) then raise exception 'Bu kaynağı göremezsin.'; end if;
  select dosya_yolu into v_yol from public.mufredat_kaynaklari where id = p_kaynak;
  if v_yol is null then raise exception 'Bu kaynakta dosya yok.'; end if;
  return v_yol;
end $$;

revoke all on function public.kaynak_ogrenciye_acik(uuid, uuid), public.konu_kaynaklari_ogrenci(uuid, text),
  public.ogr_konu_kaynaklari(text, text), public.ogt_ogrenci_konu_kaynaklari(uuid, text),
  public.ogr_kaynak_dosya(text, uuid), public.ogt_kaynak_dosya(uuid, uuid) from public, anon, authenticated;
grant execute on function public.ogr_konu_kaynaklari(text, text) to anon, authenticated;
grant execute on function public.ogt_ogrenci_konu_kaynaklari(uuid, text), public.ogt_kaynak_dosya(uuid, uuid) to authenticated;
grant execute on function public.ogr_kaynak_dosya(text, uuid) to service_role;

commit;
