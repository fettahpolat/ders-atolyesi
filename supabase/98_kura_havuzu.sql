-- 98 · Tahta kurasında kimler çıkar (docs/MIMARI.md 6.4.1). İki kez çalıştırılabilir; yalnız okur, tablo ve kayıt değişmez.
--
-- Fettah'ın isteği (2027-01-02): kura önceki yoklamaya hiçbir zaman bakmasın; ders saatinde giriş yapanlar çıksın; ne giriş ne
-- o günün yoklaması varsa öğrenci adı çıkmasın.
--   * Derse giriş yapan: şubenin programdaki dersinden 15 dakika önce ya da ders sürerken giriş yapan. Sabah evden giren sayılmaz.
--   * Canlı derse (60) katılan her zaman derstedir.
--   * Ders saati bilinmiyorsa (şube programda yok, ya da programda olmayan saatte canlı ders açıldı) o an sitede olan derstedir.
--   * Bugünün yoklaması öğretmenin sözüdür ve önce gelir: var/geç çıkar, yok/izinli giriş yapmış olsa da çıkmaz.
--   * Hiçbiri yoksa liste boştur; bütün sınıf listesine dönülmez.
-- 29 (cevrimici_mi), 56, 60, 70 ve 71 gerekir.
begin;

-- Bir öğretmenin o günkü dersleri, şube şube; en çok 30 dakika arayla süren dersler tek ders (76'daki kural). Tatil ve iptal yoktur.
create or replace function public.sube_dersleri_gun(p_ogretmen uuid, p_gun date) returns table (sube_id uuid, bas timestamptz, son timestamptz)
language sql stable set search_path = public as $$
  with l as (select z.sube_id, z.bas, z.bitis, max(z.bitis) over (partition by z.sube_id order by z.bas rows between unbounded preceding and 1 preceding) once
               from public.zil_gunluk(p_ogretmen, p_gun) z where z.neden is null and z.sube_id is not null),
       g as (select l.*, count(*) filter (where once is null or l.bas > once + interval '30 minutes') over (partition by l.sube_id order by l.bas) no from l)
  select g.sube_id, (p_gun + min(g.bas)) at time zone 'Europe/Istanbul', (p_gun + max(g.bitis)) at time zone 'Europe/Istanbul' from g group by g.sube_id, g.no
$$;

-- Kuraya girecekler: {mevcut, derste, ogrenciler: [{id, ad, giris, yoklama}]}. Şubeyi göremeyene null.
create or replace function public.kura_havuzu(p_sube uuid) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare v_gun date := (now() at time zone 'Europe/Istanbul')::date; v_ogt uuid; v_bas timestamptz; v_canli uuid; v_saatsiz boolean; v_liste jsonb;
begin
  if not public.subeyi_gorur_mu(p_sube) then return null; end if;
  select s.ogretmen_id into v_ogt from public.subeler s where s.id = p_sube;
  select max(x.bas) into v_bas from public.sube_dersleri_gun(v_ogt, v_gun) x
   where x.sube_id = p_sube and now() between x.bas - interval '15 minutes' and x.son + interval '10 minutes';
  select c.id into v_canli from public.canli_dersler c where c.sube_id = p_sube and public.canli_suruyor(c);
  v_saatsiz := v_bas is null and (v_canli is not null or not exists (
    select 1 from public.program_dersleri d join public.program_gunleri g on g.id = d.gun_id where d.sube_id = p_sube and g.donem_id = public.program_donemi()));
  with y as (   -- aynı gün iki ders kaydı varsa birinde gelen gelmiştir
    select k.ogrenci_id, bool_or(k.durum in ('var', 'gec')) geldi
      from public.yoklamalar l join public.yoklama_kayit k on k.yoklama_id = l.id where l.sube_id = p_sube and l.tarih = v_gun group by 1
  ), o as (
    select g.id, public.ogrenci_adi(g) ad, y.geldi,
           coalesce(exists (select 1 from public.canli_katilim k where k.ders_id = v_canli and k.ogrenci_id = g.id)
             or exists (select 1 from public.ogrenci_giris_yoklama e where e.ogrenci_id = g.id and e.sube_id = p_sube and e.tarih = v_gun and e.giris_zamani >= v_bas - interval '15 minutes')
             or (v_saatsiz and public.cevrimici_mi(g.id)), false) giris
      from public.ogrenciler g left join y on y.ogrenci_id = g.id where g.sube_id = p_sube and g.aktif
  )
  select coalesce(jsonb_agg(jsonb_build_object('id', o.id, 'ad', o.ad, 'giris', o.giris, 'yoklama', coalesce(o.geldi, false)) order by o.ad), '[]')
    into v_liste from o where coalesce(o.geldi, o.giris);
  return jsonb_build_object('mevcut', (select count(*) from public.ogrenciler g where g.sube_id = p_sube and g.aktif),
    'derste', v_bas is not null or v_saatsiz, 'ogrenciler', v_liste);
end $$;

-- Giriş yapan öğretmenin şu an dersi olan şubesi: {sube_id, bas} ya da null. Kura kutusu önce bu şubeyle açılır.
create or replace function public.kura_dersim() returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object('sube_id', x.sube_id, 'bas', x.bas)
    from public.sube_dersleri_gun(auth.uid(), (now() at time zone 'Europe/Istanbul')::date) x
   where public.aktif_mi() and now() >= x.bas - interval '5 minutes' and now() < x.son order by x.bas desc limit 1
$$;

revoke all on function public.sube_dersleri_gun(uuid, date), public.kura_havuzu(uuid), public.kura_dersim() from public, anon, authenticated;
grant execute on function public.kura_havuzu(uuid), public.kura_dersim() to authenticated;

commit;

notify pgrst, 'reload schema';
