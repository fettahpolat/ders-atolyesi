-- 88 · Öğretmen şubesini başka öğretmene olduğu gibi devreder, zümre başkanı onaylar (docs/MIMARI.md 6.80)
--
-- Öğretmenin kurumu değişince şubesi yeni gelen öğretmene geçer. Devir isteği 70'teki şube isteklerine üçüncü tür olarak eklenir:
-- aynı kişiye düşer (sube_onaylar_mi), aynı ekranda yanıtlanır. Onaya kadar hiçbir şey değişmez.
--
-- Şubenin satırı aynı kalır, yalnız öğretmeni değişir; öğrenci, yoklama, konu, kazanım, proje, ödev, sınav, mesaj, sınıf kodu ve PIN
-- şubeye bağlı olduğu için kendiliğinden gelir. Öğretmene bağlı olan üç şey ayrıca taşınır: ders programındaki saat, öğretmenin o
-- kurumdaki kendi müfredatı (kopyası) ve şubeye verdiği oyunlar (kopyası; 26'da oyun ancak sahibinin şubesinde açılır).
-- Tekrar çalıştırılabilir. Var olan isteklere ve şubelere dokunmaz.

begin;

-- ================================================================ 1. TABLO
alter table public.sube_istekleri add column if not exists hedef_id uuid references public.profiller(id) on delete cascade; -- devir: yeni öğretmen
alter table public.sube_istekleri add column if not exists sonuc jsonb;               -- devir: ne taşındı
alter table public.sube_istekleri add column if not exists goruldu timestamptz;       -- devir: yeni öğretmen gördü
alter table public.sube_istekleri drop constraint if exists sube_istekleri_tur_check;
alter table public.sube_istekleri add constraint sube_istekleri_tur_check check (tur in ('ekle','sil','devir'));
create unique index if not exists sube_istekleri_tek_devir on public.sube_istekleri (sube_id) where durum = 'bekliyor' and tur = 'devir';
create index if not exists sube_istekleri_hedef on public.sube_istekleri (hedef_id) where hedef_id is not null;

-- ================================================================ 2. YARDIMCILAR (dışarıya kapalı)
-- Devrin önünde engel var mı; yoksa null. Gönderirken de onaylarken de aynı denetim çalışır.
create or replace function public.sube_devir_engeli(p_sube uuid, p_veren uuid, p_hedef uuid) returns text
language sql stable security definer set search_path = public as $$
  select case
    when s.id is null or public.sube_arsivde_mi(s.id) then 'Şube artık yok.'
    when s.ogretmen_id is distinct from p_veren then 'Şube artık bu öğretmende değil.'
    when s.ders_id is null or s.kurum_id is null then 'Şubenin dersi ya da kurumu belli değil.'
    when p_hedef is null or p_hedef = p_veren then 'Devredeceğin öğretmeni seç.'
    when not exists (select 1 from public.profiller p where p.id = p_hedef and p.durum = 'aktif' and 'sinif_yonet' = any(p.yetkiler)
                       and p.zumre_id = public.ders_zumresi(s.ders_id)) then 'Yeni öğretmen bu zümrede değil ya da hesabı aktif değil.'
    when exists (select 1 from public.subeler x where x.ogretmen_id = p_hedef and x.kurum_id = s.kurum_id and x.ders_id = s.ders_id
                  and lower(btrim(x.ad)) = lower(btrim(s.ad))) then 'Yeni öğretmenin bu derste aynı adlı bir şubesi var.'
  end
  from (select 1) b left join public.subeler s on s.id = p_sube
$$;

-- Şubeyi devreder. Çağıran işlev yetkiyi denetlemiş olmalı.
create or replace function public.sube_devret(p_sube uuid, p_veren uuid, p_hedef uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare s public.subeler; v_engel text; r record; v_gun uuid; v_yeni uuid; v_eski uuid; v_saat int := 0; v_cakisan int := 0; v_oyun int := 0; v_muf text := 'ortak'; v_sonuc jsonb;
begin
  perform 1 from public.profiller where id in (p_veren, p_hedef) order by id for update;
  select * into s from public.subeler where id = p_sube for update;
  v_engel := public.sube_devir_engeli(p_sube, p_veren, p_hedef);
  if v_engel is not null then raise exception '%', v_engel using errcode = '22023'; end if;

  -- Yeni öğretmen kuruma ve derse eklenir (sube_ata, 17 ile aynı)
  insert into public.kurum_uyeleri (kurum_id, kisi_id, gorev) values (s.kurum_id, p_hedef, 'ogretmen') on conflict do nothing;
  update public.ogretmen_ders set durum = 'onaylandi', karar_veren = auth.uid(), karar_tarihi = now()
   where ogretmen_id = p_hedef and ders_id = s.ders_id and durum <> 'onaylandi';
  if not exists (select 1 from public.ogretmen_ders where ogretmen_id = p_hedef and ders_id = s.ders_id) then
    insert into public.ogretmen_ders (ogretmen_id, ders_id, durum, karar_veren, karar_tarihi) values (p_hedef, s.ders_id, 'onaylandi', auth.uid(), now());
  end if;

  -- Ders programı: bu yılın saatleri yeni öğretmenin programına geçer; o saatte dersi varsa taşınmaz, sayısı söylenir
  for r in select d.id, d.bas, d.bit, g.id as gun_id, g.gun, g.donem_id from public.program_dersleri d join public.program_gunleri g on g.id = d.gun_id
            where d.sube_id = p_sube and g.ogretmen_id = p_veren and g.donem_id = public.program_donemi() loop
    if exists (select 1 from public.program_dersleri x join public.program_gunleri y on y.id = x.gun_id
                where y.ogretmen_id = p_hedef and y.donem_id = r.donem_id and y.gun = r.gun and x.bas < r.bit and x.bit > r.bas) then
      delete from public.program_dersleri where id = r.id;
      v_cakisan := v_cakisan + 1;
    else
      insert into public.program_gunleri (ogretmen_id, donem_id, kurum_id, gun) values (p_hedef, r.donem_id, s.kurum_id, r.gun)
        on conflict (ogretmen_id, donem_id, gun, kurum_id) do nothing;
      select id into v_gun from public.program_gunleri where ogretmen_id = p_hedef and donem_id = r.donem_id and gun = r.gun and kurum_id = s.kurum_id;
      update public.program_dersleri set gun_id = v_gun where id = r.id;
      v_saat := v_saat + 1;
    end if;
    delete from public.program_gunleri g where g.id = r.gun_id and not exists (select 1 from public.program_dersleri d where d.gun_id = g.id);
  end loop;

  -- Veren öğretmenin kendi müfredatı varsa kopyası gelir; yeni öğretmenin kendi müfredatı varsa ona dokunulmaz
  select id into v_eski from public.mufredatlar where kurum_id = s.kurum_id and ders_id = s.ders_id and ogretmen_id = p_veren;
  if v_eski is not null then
    if exists (select 1 from public.mufredatlar where kurum_id = s.kurum_id and ders_id = s.ders_id and ogretmen_id = p_hedef) then v_muf := 'kendi';
    else
      insert into public.mufredatlar (kurum_id, ders_id, ogretmen_id, aciklama, olusturan, guncelleyen)
      select kurum_id, ders_id, p_hedef, aciklama, p_hedef, p_hedef from public.mufredatlar where id = v_eski returning id into v_yeni;
      insert into public.mufredat_haftalari (mufredat_id, sira, oturum_id, baslik, aciklama, kazanim, arac, aktif, kopya_kaynagi, guncelleyen)
      select v_yeni, h.sira, h.oturum_id, h.baslik, h.aciklama, h.kazanim, h.arac, h.aktif, coalesce(h.kopya_kaynagi, h.id), p_hedef
        from public.mufredat_haftalari h where h.mufredat_id = v_eski order by h.sira;
      v_muf := 'kopya';
    end if;
  end if;

  -- Şubeye verilmiş oyunlar: set kopyalanır, atama kopyaya bağlanır; öğrencilerin sonuçları atamada durduğu için kalır
  for r in select a.id as atama, t.* from public.oyun_atamalari a join public.oyun_setleri t on t.id = a.set_id
            where a.sube_id = p_sube and t.ogretmen_id = p_veren loop
    insert into public.oyun_setleri (ogretmen_id, ders_id, baslik, tur, icerik, madde, surum, aktif)
    values (p_hedef, r.ders_id, r.baslik, r.tur, r.icerik, r.madde, r.surum, r.aktif) returning id into v_yeni;
    update public.oyun_atamalari set set_id = v_yeni where id = r.atama;
    if r.aktif then v_oyun := v_oyun + 1; end if;
  end loop;

  update public.canli_dersler set bitti = now() where sube_id = p_sube and bitti is null;
  update public.subeler set ogretmen_id = p_hedef where id = p_sube;
  v_sonuc := jsonb_build_object('saat', v_saat, 'cakisan', v_cakisan, 'mufredat', v_muf, 'oyun', v_oyun);
  perform public.kayit_ekle('sube_devret', p_sube::text, jsonb_build_object('kurum', s.kurum_id, 'ogretmen', p_hedef, 'eski_ogretmen', p_veren, 'ders', s.ders_id, 'ad', s.ad)
    || v_sonuc || public.sube_kayit_sayisi(p_sube));
  return v_sonuc;
end $$;

-- ================================================================ 3. ÖĞRETMEN
-- 70'teki yanıta eklenenler: istekte hedefin adı · kisiler: devredebileceği öğretmenler (yalnız ad) · gelen: ona devredilen şubeler
create or replace function public.sube_isteklerim() returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if not (public.aktif_mi() and public.yetkim('sinif_yonet')) then raise exception 'Şube yetkin yok' using errcode = '42501'; end if;
  return jsonb_build_object(
    'dogrudan', coalesce((select jsonb_agg(distinct x.ders_id) from (
        select ders_id from public.ogretmen_ders where ogretmen_id = auth.uid() and durum = 'onaylandi'
        union select ders_id from public.subeler where ogretmen_id = auth.uid()) x where public.sube_onaylar_mi(x.ders_id)), '[]'::jsonb),
    'subeler', coalesce((select jsonb_object_agg(s.id, public.sube_kayit_sayisi(s.id)) from public.subeler s where s.ogretmen_id = auth.uid()), '{}'::jsonb),
    'istekler', coalesce((select jsonb_agg(jsonb_build_object('id', i.id, 'tur', i.tur, 'durum', i.durum, 'kurum_id', i.kurum_id, 'sube_id', i.sube_id,
          'ad', i.ad, 'ders_gunu', i.ders_gunu, 'ders', d.ad, 'aciklama', i.aciklama, 'red_nedeni', i.red_nedeni, 'hedef', coalesce(nullif(btrim(h.ad_soyad), ''), case when h.id is not null then 'Adı yazılmamış' end),
          'olusturma', i.olusturma, 'karar_tarihi', i.karar_tarihi) order by (i.durum <> 'bekliyor'), coalesce(i.karar_tarihi, i.olusturma) desc)
        from public.sube_istekleri i left join public.dersler d on d.id = i.ders_id left join public.profiller h on h.id = i.hedef_id
       where i.ogretmen_id = auth.uid() and i.durum <> 'vazgecildi' and (i.durum = 'bekliyor' or i.karar_tarihi > now() - interval '60 days')), '[]'::jsonb),
    'kisiler', coalesce((select jsonb_agg(jsonb_build_object('id', p.id, 'ad', btrim(p.ad_soyad), 'zumre_id', p.zumre_id,
          'kurumlar', coalesce((select jsonb_agg(u.kurum_id) from public.kurum_uyeleri u where u.kisi_id = p.id and u.gorev = 'ogretmen'), '[]'::jsonb)) order by p.ad_soyad)
        from public.profiller p
       where p.durum = 'aktif' and 'sinif_yonet' = any(p.yetkiler) and p.id <> auth.uid() and btrim(coalesce(p.ad_soyad, '')) <> ''
         and p.zumre_id in (select public.ders_zumresi(s.ders_id) from public.subeler s where s.ogretmen_id = auth.uid())), '[]'::jsonb),
    'gelen', coalesce((select jsonb_agg(jsonb_build_object('id', i.id, 'sube_id', s.id, 'ad', s.ad, 'kurum', k.ad, 'ders', d.ad, 'veren', nullif(btrim(p.ad_soyad), ''),
          'aciklama', i.aciklama, 'sonuc', i.sonuc, 'karar_tarihi', i.karar_tarihi) || public.sube_kayit_sayisi(s.id) order by i.karar_tarihi desc)
        from public.sube_istekleri i join public.subeler s on s.id = i.sube_id and s.ogretmen_id = auth.uid()
        join public.kurumlar k on k.id = s.kurum_id left join public.dersler d on d.id = s.ders_id left join public.profiller p on p.id = i.ogretmen_id
       where i.tur = 'devir' and i.durum = 'onaylandi' and i.hedef_id = auth.uid() and i.karar_tarihi > now() - interval '30 days'), '[]'::jsonb));
end $$;

-- Bir ya da birkaç şubeyi aynı öğretmene devretme isteği. Biri olmazsa hiçbiri gitmez.
create or replace function public.sube_devir_iste(p_subeler uuid[], p_hedef uuid, p_aciklama text default null) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_ben uuid := auth.uid(); s public.subeler; v_engel text; v_id uuid; v_not text := nullif(left(btrim(coalesce(p_aciklama, '')), 300), ''); v_bek int := 0; v_ok int := 0; x uuid; v_dogru boolean;
begin
  if not (public.aktif_mi() and public.yetkim('sinif_yonet')) then raise exception 'Şube yetkin yok' using errcode = '42501'; end if;
  if coalesce(cardinality(p_subeler), 0) = 0 then raise exception 'Devredeceğin şubeyi seç.' using errcode = '22023'; end if;
  if cardinality(p_subeler) > 40 then raise exception 'Bir seferde en çok 40 şube devredilir.' using errcode = '22023'; end if;
  for x in select distinct u from unnest(p_subeler) u order by u loop
    select * into s from public.subeler where id = x and ogretmen_id = v_ben for update;
    if s.id is null then raise exception 'Bu şube sende değil.' using errcode = '42501'; end if;
    v_engel := public.sube_devir_engeli(x, v_ben, p_hedef);
    if v_engel is not null then raise exception '%: %', s.ad, v_engel using errcode = '22023'; end if;
    if exists (select 1 from public.sube_istekleri where sube_id = x and durum = 'bekliyor') then
      raise exception '% için zaten bekleyen bir isteğin var. Önce ondan vazgeç.', s.ad using errcode = '22023'; end if;
    v_dogru := public.sube_onaylar_mi(s.ders_id);
    insert into public.sube_istekleri (tur, ogretmen_id, kurum_id, ders_id, sube_id, ad, ders_gunu, aciklama, hedef_id)
    values ('devir', v_ben, s.kurum_id, s.ders_id, s.id, left(btrim(s.ad), 60), s.ders_gunu, v_not, p_hedef) returning id into v_id;
    if v_dogru then
      update public.sube_istekleri set sonuc = public.sube_devret(x, v_ben, p_hedef), durum = 'onaylandi', karar_tarihi = now(), karar_veren = v_ben where id = v_id;
      v_ok := v_ok + 1;
    else
      perform public.kayit_ekle('sube_istek', v_id::text, jsonb_build_object('tur', 'devir', 'kurum', s.kurum_id, 'ders', s.ders_id, 'sube', s.id, 'ad', s.ad, 'hedef', p_hedef));
      v_bek := v_bek + 1;
    end if;
  end loop;
  return jsonb_build_object('durum', case when v_bek = 0 then 'onaylandi' else 'bekliyor' end, 'onaylanan', v_ok, 'bekleyen', v_bek);
end $$;

-- Yeni öğretmenin zili: görmediği devir sayısı ve gördüm işareti
create or replace function public.sube_devir_sayi() returns integer
language sql stable security definer set search_path = public as $$
  select count(*)::int from public.sube_istekleri i join public.subeler s on s.id = i.sube_id and s.ogretmen_id = auth.uid()
   where public.aktif_mi() and i.tur = 'devir' and i.durum = 'onaylandi' and i.hedef_id = auth.uid() and i.goruldu is null and i.karar_tarihi > now() - interval '30 days'
$$;
create or replace function public.sube_devir_gordum() returns void
language sql security definer set search_path = public as $$
  update public.sube_istekleri set goruldu = now() where hedef_id = auth.uid() and tur = 'devir' and durum = 'onaylandi' and goruldu is null
$$;

-- ================================================================ 4. ZÜMRE BAŞKANI (70'tekilere devir eklendi)
create or replace function public.sube_istekleri_bekleyen() returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', i.id, 'tur', i.tur, 'ad', i.ad, 'ders_gunu', i.ders_gunu, 'aciklama', i.aciklama, 'olusturma', i.olusturma,
      'ogretmen', coalesce(nullif(btrim(p.ad_soyad), ''), p.eposta), 'kurum', k.ad, 'ders', d.ad, 'sinif', d.sinif,
      'hedef', coalesce(nullif(btrim(h.ad_soyad), ''), h.eposta),
      'hedef_yeni', i.tur = 'devir' and not exists (select 1 from public.kurum_uyeleri u where u.kurum_id = i.kurum_id and u.kisi_id = i.hedef_id and u.gorev = 'ogretmen'),
      'engel', case when i.tur = 'ekle' then public.sube_istek_engeli(i.ogretmen_id, i.kurum_id, i.ders_id, i.ad)
                    when i.tur = 'devir' then public.sube_devir_engeli(i.sube_id, i.ogretmen_id, i.hedef_id)
                    when s.id is null then 'Şube artık yok.'
                    when s.ogretmen_id is distinct from i.ogretmen_id then 'Şube artık bu öğretmende değil.' end)
      || case when i.tur in ('sil', 'devir') and s.id is not null then public.sube_kayit_sayisi(s.id) else '{}'::jsonb end
    order by i.olusturma), '[]'::jsonb)
    from public.sube_istekleri i
    join public.profiller p on p.id = i.ogretmen_id
    join public.kurumlar k on k.id = i.kurum_id
    left join public.dersler d on d.id = i.ders_id
    left join public.subeler s on s.id = i.sube_id
    left join public.profiller h on h.id = i.hedef_id
   where i.durum = 'bekliyor' and public.sube_onaylar_mi(i.ders_id)
$$;

create or replace function public.sube_istek_karar(p_istek uuid, p_onay boolean, p_neden text default null) returns void
language plpgsql security definer set search_path = public as $$
declare i public.sube_istekleri; v_sube uuid; v_sonuc jsonb; v_neden text := nullif(left(btrim(coalesce(p_neden, '')), 300), '');
begin
  select * into i from public.sube_istekleri where id = p_istek for update;
  if i.id is null or not public.sube_onaylar_mi(i.ders_id) then raise exception 'Bu isteğe karar verme yetkin yok' using errcode = '42501'; end if;
  if i.durum <> 'bekliyor' then raise exception 'Bu istek zaten kapanmış.' using errcode = '22023'; end if;
  if p_onay is null then raise exception 'Karar seçilmedi.' using errcode = '22023'; end if;
  v_sube := i.sube_id;
  if p_onay and i.tur = 'ekle' then v_sube := public.sube_istek_ac(i.ogretmen_id, i.kurum_id, i.ders_id, i.ad, i.ders_gunu);
  elsif p_onay and i.tur = 'devir' then v_sonuc := public.sube_devret(i.sube_id, i.ogretmen_id, i.hedef_id);
  elsif p_onay then perform public.sube_arsivle(i.sube_id, i.ogretmen_id); end if;
  update public.sube_istekleri set durum = case when p_onay then 'onaylandi' else 'reddedildi' end, sube_id = v_sube, sonuc = v_sonuc,
         red_nedeni = case when p_onay then null else v_neden end, karar_tarihi = now(), karar_veren = auth.uid()
   where id = p_istek;
  perform public.kayit_ekle('sube_istek_karar', p_istek::text, jsonb_build_object('onay', p_onay, 'tur', i.tur, 'ogretmen', i.ogretmen_id, 'kurum', i.kurum_id, 'ad', i.ad));
end $$;

-- ================================================================ 5. İZİNLER
revoke all on function public.sube_devir_engeli(uuid, uuid, uuid), public.sube_devret(uuid, uuid, uuid), public.sube_isteklerim(),
  public.sube_devir_iste(uuid[], uuid, text), public.sube_devir_sayi(), public.sube_devir_gordum(), public.sube_istekleri_bekleyen(),
  public.sube_istek_karar(uuid, boolean, text) from public, anon, authenticated;
grant execute on function public.sube_isteklerim(), public.sube_devir_iste(uuid[], uuid, text), public.sube_devir_sayi(), public.sube_devir_gordum(),
  public.sube_istekleri_bekleyen(), public.sube_istek_karar(uuid, boolean, text) to authenticated;

commit;
