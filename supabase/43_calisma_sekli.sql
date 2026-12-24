-- Ders Atölyesi · 43: Öğretmenin çalışma şekli, tam zamanlı ya da part time (docs/MIMARI.md 6.31)
-- Tek öğretmen listesindeki herkes için idari_ogretmenler.calisma; boş = seçilmedi. Ad değişince ya da iki kişi birleşince korunur.
-- Mevcut satırların değeri değişmez. Tekrar çalıştırılabilir. Önce 42 çalışmış olmalı; 41 ya da 42 yeniden çalışırsa ardından bu da çalışmalı.

alter table public.idari_ogretmenler add column if not exists calisma text check (calisma in ('tam', 'part'));

create or replace function public.idari_ad_tasi(p_zumre uuid, p_eski text[], p_yeni text)
returns void language plpgsql security definer set search_path = public as $$
declare y text := btrim(coalesce(p_yeni, '')); m record; h uuid; v_not text; v_cal text;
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
  select calisma into v_cal from public.idari_ogretmenler
    where zumre_id = p_zumre and (ad = any(p_eski) or ad = y) and calisma is not null order by (ad = y) desc, olusturma limit 1;
  delete from public.idari_ogretmenler where zumre_id = p_zumre and ad = any(p_eski) and ad <> y;
  insert into public.idari_ogretmenler (zumre_id, ad, aciklama, calisma) values (p_zumre, y, v_not, v_cal)
    on conflict (zumre_id, ad) do update set aciklama = excluded.aciklama, calisma = excluded.calisma;
end $$;

revoke all on function public.idari_ad_tasi(uuid, text[], text) from public, anon, authenticated;
