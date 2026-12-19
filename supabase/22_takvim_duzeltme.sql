-- Ders Atölyesi · 22: Takvim düzeltmesi (21'den sonra çalıştırılır)
-- Eğitim yılı kaydedilmiyordu: takvim_donem_kaydet içindeki "update donemler set aktif = ..." satırında WHERE yoktu;
-- Supabase'in API bağlantısı (authenticator, safeupdate eklentisi) WHERE'siz UPDATE/DELETE'i reddediyor
-- ("UPDATE requires a WHERE clause"). Yerel Postgres'te bu eklenti olmadığı için denemede görünmedi.
-- Yalnız fonksiyon yenilenir; tablo ya da veri değişmez. Tekrar çalıştırılabilir.

begin;

create or replace function public.takvim_donem_kaydet(p_id uuid, p_ad text, p_baslangic date, p_bitis date, p_aktif boolean default false)
returns uuid language plpgsql security definer set search_path = public as $$
declare v_id uuid; v_ad text := btrim(coalesce(p_ad, '')); eski public.donemler;
begin
  if not public.takvim_yoneticisi() then
    raise exception 'Akademik takvimi değiştirme yetkin yok' using errcode = '42501';
  end if;
  if char_length(v_ad) not between 2 and 40 then raise exception 'Eğitim yılının adını yaz (ör. 2027-2028).'; end if;
  if p_baslangic is null or p_bitis is null then raise exception 'Başlangıç ve bitiş tarihini gir.'; end if;
  if p_bitis <= p_baslangic then raise exception 'Bitiş tarihi başlangıçtan sonra olmalı.'; end if;
  if p_bitis - p_baslangic > 400 then raise exception 'Bir eğitim yılı en çok 400 gün olabilir.'; end if;
  if exists (select 1 from public.donemler where lower(ad) = lower(v_ad) and id is distinct from p_id) then
    raise exception 'Bu adla bir eğitim yılı zaten var.';
  end if;
  if exists (select 1 from public.donemler d where d.id is distinct from p_id
               and d.baslangic is not null and d.bitis is not null
               and p_baslangic <= d.bitis and p_bitis >= d.baslangic) then
    raise exception 'Bu tarihler başka bir eğitim yılıyla çakışıyor.';
  end if;
  if p_id is null then
    insert into public.donemler (ad, baslangic, bitis, aktif) values (v_ad, p_baslangic, p_bitis, false) returning id into v_id;
  else
    select * into eski from public.donemler where id = p_id for update;
    if eski.id is null then raise exception 'Eğitim yılı bulunamadı.'; end if;
    if eski.aktif and not coalesce(p_aktif, false) then
      raise exception 'Etkin yıl kapatılamaz; önce başka bir yılı etkin yap.';
    end if;
    update public.donemler set ad = v_ad, baslangic = p_baslangic, bitis = p_bitis where id = p_id;
    v_id := p_id;
  end if;
  if coalesce(p_aktif, false) or not exists (select 1 from public.donemler where aktif) then
    update public.donemler set aktif = (id = v_id) where aktif or id = v_id;  -- WHERE şart: canlıda safeupdate WHERE'siz UPDATE'i reddeder
  end if;
  -- Yeni tarihlere göre olayların yılı yeniden bağlanır.
  update public.takvim_olaylari o set donem_id = (select d.id from public.donemler d
           where o.baslangic between d.baslangic and d.bitis order by d.baslangic desc limit 1)
   where o.donem_id is distinct from (select d.id from public.donemler d
           where o.baslangic between d.baslangic and d.bitis order by d.baslangic desc limit 1);
  perform public.kayit_ekle('takvim_donem', v_id::text, jsonb_build_object(
    'ad', v_ad, 'baslangic', p_baslangic, 'bitis', p_bitis, 'aktif', coalesce(p_aktif, false),
    'eski_baslangic', eski.baslangic, 'eski_bitis', eski.bitis, 'yeni', p_id is null));
  return v_id;
end $$;

commit;
