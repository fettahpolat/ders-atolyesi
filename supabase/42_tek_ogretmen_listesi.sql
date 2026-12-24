-- Ders Atölyesi · 42: Tek öğretmen listesi (docs/MIMARI.md 6.31)
-- Site hesabı ile İdari işlerdeki ad (idari_gruplar, idari_musait, idari_ogretmenler) aynı kişidir; eşleşme ada göredir
-- (büyük/küçük harf ve boşluk farkı önemsiz). Hesabın adı değişince idari kayıtlardaki ad da değişir.
-- Çalıştırınca hiçbir satır değişmez. Tekrar çalıştırılabilir. Önce 41 çalışmış olmalı.

create or replace function public.ad_duz(t text) returns text
language sql immutable set search_path = public as $$
  select lower(translate(btrim(regexp_replace(coalesce(t, ''), '\s+', ' ', 'g')), 'Iİ', 'ıi'))
$$;

-- 41'deki idari_ogretmen_adi'nin gövdesi; yetki denetimi çağırandadır
create or replace function public.idari_ad_tasi(p_zumre uuid, p_eski text[], p_yeni text)
returns void language plpgsql security definer set search_path = public as $$
declare y text := btrim(coalesce(p_yeni, '')); m record; h uuid; v_not text;
begin
  if char_length(y) not between 1 and 60 then raise exception 'Ad 1 ile 60 karakter arasında olmalı'; end if;
  update public.idari_gruplar set ogretmen = y where zumre_id = p_zumre and btrim(ogretmen) = any(p_eski) and ogretmen <> y;
  for m in select * from public.idari_musait where zumre_id = p_zumre and btrim(ad) = any(p_eski) and ad <> y order by olusturma loop
    select id into h from public.idari_musait where zumre_id = p_zumre and donem_id = m.donem_id and ad = y order by olusturma limit 1;
    if h is null then update public.idari_musait set ad = y where id = m.id;
    else
      update public.idari_musait set gunler = m.gunler || gunler where id = h;
      delete from public.idari_musait where id = m.id;
    end if;
  end loop;
  select left(string_agg(aciklama, ' · ' order by (ad = y) desc, olusturma), 120) into v_not
    from public.idari_ogretmenler where zumre_id = p_zumre and (ad = any(p_eski) or ad = y) and aciklama <> '';
  delete from public.idari_ogretmenler where zumre_id = p_zumre and ad = any(p_eski) and ad <> y;
  insert into public.idari_ogretmenler (zumre_id, ad, aciklama) values (p_zumre, y, v_not)
    on conflict (zumre_id, ad) do update set aciklama = excluded.aciklama;
end $$;

create or replace function public.idari_ogretmen_adi(p_zumre uuid, p_eski text[], p_yeni text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not coalesce(public.idari_yetkim(p_zumre), false) then raise exception 'Bu işlem için yetkin yok' using errcode = '42501'; end if;
  perform public.idari_ad_tasi(p_zumre, p_eski, p_yeni);
end $$;

-- Hesap adı nereden değişirse değişsin (panel ya da öğretmenin kendi profili) idari kayıtlar da onu izler.
-- Aynı adla ikinci hesap varsa dokunmaz. Yeni ad idari listede başka birininse yalnız yetkili birleştirebilir:
-- öğretmen kendi adını değiştirerek başkasının gruplarını üstüne alamaz.
create or replace function public.profil_ad_idari() returns trigger
language plpgsql security definer set search_path = public as $$
declare e text[]; v_yeni text := btrim(regexp_replace(coalesce(new.ad_soyad, ''), '\s+', ' ', 'g')); eski text := public.ad_duz(old.ad_soyad); yeni text := public.ad_duz(new.ad_soyad);
begin
  if new.zumre_id is null or eski = '' or char_length(v_yeni) not between 1 and 60 then return null; end if;
  if exists (select 1 from public.profiller where zumre_id = new.zumre_id and id <> new.id and public.ad_duz(ad_soyad) = eski) then return null; end if;
  select array_agg(distinct a) into e from (
    select btrim(ogretmen) a from public.idari_gruplar where zumre_id = new.zumre_id and ogretmen is not null
    union select btrim(ad) from public.idari_musait where zumre_id = new.zumre_id
    union select ad from public.idari_ogretmenler where zumre_id = new.zumre_id) x where public.ad_duz(a) in (eski, yeni);
  if e is null or not exists (select 1 from unnest(e) a where public.ad_duz(a) = eski) then return null; end if;
  if yeni <> eski and exists (select 1 from unnest(e) a where public.ad_duz(a) = yeni) and not coalesce(public.idari_yetkim(new.zumre_id), false) then return null; end if;
  perform public.idari_ad_tasi(new.zumre_id, e, v_yeni);
  return null;
end $$;
drop trigger if exists profil_ad_idari on public.profiller;
create trigger profil_ad_idari after update of ad_soyad on public.profiller
  for each row when (old.ad_soyad is distinct from new.ad_soyad) execute function public.profil_ad_idari();

revoke all on function public.idari_ad_tasi(uuid, text[], text), public.profil_ad_idari(), public.ad_duz(text) from public, anon, authenticated;
revoke all on function public.idari_ogretmen_adi(uuid, text[], text) from public, anon;
grant execute on function public.idari_ogretmen_adi(uuid, text[], text) to authenticated;
