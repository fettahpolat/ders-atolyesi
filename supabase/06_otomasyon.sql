-- Ders Atölyesi · 06 otomasyon
-- Ders bitti ekranı (tek kayıtta yoklama + kazanım + "işlendi" ve şubeyi sonraki oturuma geçirme)
-- ve ders kataloğunun siteden kendiliğinden veritabanına yazılması.
-- 05_yetkiler.sql'den SONRA çalışır; tekrar çalıştırmak güvenlidir.
begin;

-- ---------------------------------------------------------------- YOKLAMA: İŞLENDİ İŞARETİ
alter table public.yoklamalar add column if not exists islendi boolean not null default false;

-- ---------------------------------------------------------------- SİSTEM BİLGİLERİ
-- Küçük anahtar/değer tablosu (ör. veritabanındaki katalog sürümü). Herkes okur, yalnız RPC yazar.
create table if not exists public.sistem (
  anahtar     text primary key,
  deger       text,
  guncelleme  timestamptz not null default now()
);
alter table public.sistem enable row level security;
revoke all on public.sistem from anon, authenticated;
grant select on public.sistem to authenticated;
drop policy if exists sistem_oku on public.sistem;
create policy sistem_oku on public.sistem for select to authenticated using (true);

-- ---------------------------------------------------------------- DERS BİTTİ
-- SECURITY INVOKER: çağıranın kendi satır kurallarıyla çalışır (yoklama_al, kazanim_gir,
-- sinif_yonet). Hepsi tek işlemde olur; biri yasaksa hiçbiri kaydedilmez.
--   p_kayit   : [{"ogrenci_id": "...", "durum": "var|yok|gec|izinli", "katilim": 1-3|null}]
--   p_kazanim : [{"ogrenci_id": "...", "seviye": 0-3}]   (0 = işareti kaldır)
--   p_islendi : true ise oturum işlendi sayılır, şube bir sonraki oturuma geçer
--               (şube zaten daha ileri bir oturumdaysa geri alınmaz).
create or replace function public.ders_bitti(p_sube uuid, p_tarih date, p_oturum uuid,
  p_kayit jsonb default '[]'::jsonb, p_kazanim jsonb default '[]'::jsonb, p_islendi boolean default false)
returns jsonb language plpgsql security invoker set search_path = public as $$
declare
  v_yid uuid; v_sonraki uuid; v_sno int; v_simdi int; n int; v_ilerledi boolean := false;
begin
  if p_sube is null or p_tarih is null then raise exception 'Şube ve tarih gerekli' using errcode = '22023'; end if;

  if jsonb_array_length(coalesce(p_kayit, '[]'::jsonb)) > 0 then
    insert into yoklamalar (sube_id, tarih, oturum_id, islendi)
    values (p_sube, p_tarih, p_oturum, coalesce(p_islendi, false))
    on conflict (sube_id, tarih) do update set oturum_id = excluded.oturum_id,
      islendi = excluded.islendi or (yoklamalar.islendi and yoklamalar.oturum_id is not distinct from excluded.oturum_id)
    returning id into v_yid;

    insert into yoklama_kayit (yoklama_id, ogrenci_id, durum, katilim)
    select v_yid, r.ogrenci_id, r.durum, r.katilim
    from jsonb_to_recordset(p_kayit) as r(ogrenci_id uuid, durum text, katilim smallint)
    on conflict (yoklama_id, ogrenci_id) do update set durum = excluded.durum, katilim = excluded.katilim;
  end if;

  if p_oturum is not null and jsonb_array_length(coalesce(p_kazanim, '[]'::jsonb)) > 0 then
    insert into kazanimlar (ogrenci_id, oturum_id, seviye, guncelleme)
    select r.ogrenci_id, p_oturum, r.seviye, now()
    from jsonb_to_recordset(p_kazanim) as r(ogrenci_id uuid, seviye smallint)
    where r.seviye between 1 and 3
    on conflict (ogrenci_id, oturum_id) do update set seviye = excluded.seviye, guncelleme = now();

    delete from kazanimlar k
    using jsonb_to_recordset(p_kazanim) as r(ogrenci_id uuid, seviye smallint)
    where k.oturum_id = p_oturum and k.ogrenci_id = r.ogrenci_id and coalesce(r.seviye, 0) = 0;
  end if;

  if coalesce(p_islendi, false) and p_oturum is not null then
    select o2.id, o2.no into v_sonraki, v_sno
    from oturumlar o1 join oturumlar o2 on o2.ders_id = o1.ders_id and o2.no > o1.no
    where o1.id = p_oturum order by o2.no limit 1;
    if v_sonraki is not null then
      select o.no into v_simdi from subeler s join oturumlar o on o.id = s.guncel_oturum_id where s.id = p_sube;
      if v_simdi is null or v_simdi < v_sno then
        update subeler set guncel_oturum_id = v_sonraki where id = p_sube;
        get diagnostics n = row_count;
        v_ilerledi := n > 0;
      end if;
    end if;
  end if;

  return jsonb_build_object('yoklama_id', v_yid, 'ilerledi', v_ilerledi, 'sonraki_no', v_sno);
end $$;

-- ---------------------------------------------------------------- KATALOĞU EŞİTLE
-- Site yayınlanınca katalog.json değişir; katalog_duzenle yetkili biri paneli açtığında
-- panel bu fonksiyonu çağırır ve veritabanındaki ders/modül/oturum listesini günceller.
-- Hiçbir şey silinmez (eski şube ve yoklamalar bozulmasın diye); yalnızca ekler ve günceller.
create or replace function public.katalog_esitle(p jsonb, p_surum text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  d jsonb; m jsonb; o jsonb; v_d uuid; v_m uuid; nd int := 0; nm int := 0; no_ int := 0;
begin
  if not (public.yetkim('katalog_duzenle') or public.tam_yetkili()) then
    raise exception 'Bu iş için yetkin yok' using errcode = '42501';
  end if;
  if p is null or jsonb_typeof(p->'dersler') <> 'array' then
    raise exception 'Katalog verisi geçersiz' using errcode = '22023';
  end if;

  for d in select * from jsonb_array_elements(p->'dersler') loop
    v_d := null;
    insert into dersler (kod, zumre_id, ad, sinif, renk, renk_acik, tanitim, sira)
    select d->>'kod', z.id, d->>'ad', d->>'sinif', d->>'renk', d->>'renk_acik', coalesce(d->>'tanitim', ''), (d->>'sira')::int
    from zumreler z where z.ad = coalesce(d->>'zumre', 'Bilişim')
    on conflict (kod) do update set ad = excluded.ad, sinif = excluded.sinif, renk = excluded.renk,
      renk_acik = excluded.renk_acik, tanitim = excluded.tanitim, sira = excluded.sira
    returning id into v_d;
    if v_d is null then continue; end if;
    nd := nd + 1;
    for m in select * from jsonb_array_elements(coalesce(d->'moduller', '[]'::jsonb)) loop
      insert into moduller (ders_id, sira, ad) values (v_d, (m->>'sira')::int, m->>'ad')
      on conflict (ders_id, sira) do update set ad = excluded.ad
      returning id into v_m;
      nm := nm + 1;
      for o in select * from jsonb_array_elements(coalesce(m->'oturumlar', '[]'::jsonb)) loop
        insert into oturumlar (kod, ders_id, modul_id, no, baslik, arac, durum, icerik)
        values (o->>'kod', v_d, v_m, (o->>'no')::int, o->>'baslik', o->>'arac', o->>'durum',
                case when jsonb_typeof(o->'icerik') = 'object' then o->'icerik' end)
        on conflict (kod) do update set modul_id = excluded.modul_id, no = excluded.no, baslik = excluded.baslik,
          arac = excluded.arac, durum = excluded.durum, icerik = excluded.icerik, guncelleme = now()
        where (oturumlar.modul_id, oturumlar.no, oturumlar.baslik, oturumlar.arac, oturumlar.durum, oturumlar.icerik)
              is distinct from (excluded.modul_id, excluded.no, excluded.baslik, excluded.arac, excluded.durum, excluded.icerik);
        no_ := no_ + 1;
      end loop;
    end loop;
  end loop;

  insert into sistem (anahtar, deger, guncelleme) values ('katalog_surumu', p_surum, now())
  on conflict (anahtar) do update set deger = excluded.deger, guncelleme = now();
  perform public.kayit_ekle('katalog_esitle', p_surum, jsonb_build_object('ders', nd, 'modul', nm, 'oturum', no_));
  return jsonb_build_object('ders', nd, 'modul', nm, 'oturum', no_);
end $$;

revoke execute on function public.ders_bitti(uuid, date, uuid, jsonb, jsonb, boolean),
  public.katalog_esitle(jsonb, text) from public, anon;
grant execute on function public.ders_bitti(uuid, date, uuid, jsonb, jsonb, boolean),
  public.katalog_esitle(jsonb, text) to authenticated;

commit;
