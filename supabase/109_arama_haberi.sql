-- 109 · Gelen arama haberi canlı ders yoklamasının içinde (MIMARI 6.93)
-- Her öğrencinin sayfası "beni arayan var mı?" diye ayrıca 8-12 saniyede bir soruyordu: 1000 kişide saniyede 100 istek, sunucunun en büyük sürekli yükü.
-- ogr_canli zaten düzenli soruluyor; cevabına "arama" (çalan arama var mı) eklendi. Kimin aradığını söylemez; sayfa true görünce ogr_arama_bak ile bakar.
-- ogr_canli'nin geri kalanı aynıdır (SQL 107'deki gövde). Tablo, veri, izin değişmez; tekrar çalıştırılabilir. Eski sayfalar fazladan alanı okumaz.
-- İki küçük dizin: okunmamış mesaj sayısı, mesajlar yıl boyunca çoğalsa da yalnız okunmamışlara bakarak bulunur.

create or replace function public.ogr_canli(p_token text, p_durum text default null)
 returns jsonb
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
declare v_ogr uuid := public.ogr_token_bul(p_token); v_sube uuid; c public.canli_dersler; v_kalan int; v_arama boolean;
begin
  if v_ogr is null or not public.modul_acik('canli_ders') then return null; end if;
  select sube_id into v_sube from public.ogrenciler where id = v_ogr;
  v_arama := exists (select 1 from public.sesli_aramalar a where a.aranan_id = v_ogr and a.durum = 'caliyor' and a.olusturma > now() - interval '40 seconds');
  select * into c from public.canli_dersler x where x.sube_id = v_sube and public.canli_suruyor(x);
  if not found then return jsonb_build_object('kanal', v_sube, 'ders', null, 'arama', v_arama); end if;
  if p_durum in ('katildi', 'pencere', 'arka', 'kapatti') then
    insert into public.canli_katilim (ders_id, ogrenci_id, durum) values (c.id, v_ogr, p_durum)
    on conflict (ders_id, ogrenci_id) do update set durum = excluded.durum, son = now();
    if p_durum <> 'kapatti' then
      update public.ogrenci_oturumlari set bitis = now() + interval '10 minutes' where anahtar = p_token and bitis < now() + interval '10 minutes';
    end if;
  end if;
  select extract(epoch from bitis - now())::int into v_kalan from public.ogrenci_oturumlari where anahtar = p_token;
  return jsonb_build_object('kanal', v_sube, 'kalan_sn', v_kalan, 'ders', public.canli_json(c), 'arama', v_arama);
end $function$;
revoke all on function public.ogr_canli(text, text) from public;
grant execute on function public.ogr_canli(text, text) to anon, authenticated;

create index if not exists arkadas_mesajlar_okunmamis_idx on public.arkadas_mesajlar (alici_id) where okundu is null and kaldirildi is null;
create index if not exists mesajlar_okunmamis_idx on public.mesajlar (ogrenci_id) where okundu is null;
