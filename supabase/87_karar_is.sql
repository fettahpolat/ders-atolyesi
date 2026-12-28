-- 87 · Toplantı kararı iş takibinde (docs/MIMARI.md 6.79). İki kez çalıştırılabilir, mevcut kayda dokunmaz. 58, 82 ve 86'dan sonra.
--
-- Karar, kişinin "Kendi işlerim" listesine bağlanır (isler.karar_id). Durum ve son gün iki yerde birlikte değişir:
-- iş bitince karar "yapıldı", karar yapıldı işaretlenince iş "bitti" olur. İş silinirse karar durur; karar silinirse iş durur.
-- Kararı yalnız o zümrenin başkanı ve tam yetkili bağlar (idari_yetkim, 39).

begin;

alter table public.isler add column if not exists karar_id uuid references public.toplanti_kararlari(id) on delete set null;
create unique index if not exists isler_karar on public.isler (karar_id, veren) where karar_id is not null;

-- İş → karar. Kişinin zümre yetkisi kalktıysa karar değişmez.
create or replace function public.is_karar_yansit() returns trigger
language plpgsql security definer set search_path = public as $$
declare v_durum text := case new.durum when 'bitti' then 'tamam' when 'iptal' then 'iptal' else 'acik' end;
begin
  if new.karar_id is null or not coalesce(public.idari_yetkim((select t.zumre_id from public.toplanti_kararlari k join public.toplantilar t on t.id = k.toplanti_id where k.id = new.karar_id)), false) then return null; end if;
  update public.toplanti_kararlari set durum = v_durum, son_gun = new.son_gun,
         kapanis = case when v_durum = 'acik' then null when durum = v_durum then kapanis else public.is_bugun() end
   where id = new.karar_id and (durum, son_gun) is distinct from (v_durum, new.son_gun);
  return null;
end $$;
drop trigger if exists is_karar_yansit on public.isler;
create trigger is_karar_yansit after update of durum, son_gun on public.isler
  for each row when ((old.durum, old.son_gun) is distinct from (new.durum, new.son_gun)) execute function public.is_karar_yansit();

-- Karar → iş. "Sürüyor" olan iş, karar açık kaldıkça sürüyor kalır.
create or replace function public.karar_is_yansit() returns trigger
language plpgsql security definer set search_path = public as $$
declare r record; v_durum text;
begin
  for r in select i.id, i.durum, i.son_gun from public.isler i where i.karar_id = new.id for update loop
    v_durum := case new.durum when 'tamam' then 'bitti' when 'iptal' then 'iptal' else case when r.durum in ('acik','suruyor') then r.durum else 'acik' end end;
    if (r.durum, r.son_gun) is not distinct from (v_durum, new.son_gun) then continue; end if;
    update public.isler set durum = v_durum, son_gun = new.son_gun, tanim = least(tanim, new.son_gun),
           bitis = case when v_durum in ('acik','suruyor') then null when durum = v_durum then bitis else public.is_bugun() end where id = r.id;
    if r.durum <> v_durum then insert into public.is_hareketleri (is_id, kisi, ne, deger) values (r.id, auth.uid(), 'durum', v_durum); end if;
  end loop;
  return null;
end $$;
drop trigger if exists karar_is_yansit on public.toplanti_kararlari;
create trigger karar_is_yansit after update of durum, son_gun on public.toplanti_kararlari
  for each row when ((old.durum, old.son_gun) is distinct from (new.durum, new.son_gun)) execute function public.karar_is_yansit();

-- Açık kararları kendi yönetim listeme ekler; listemde olan yeniden eklenmez. Dönüş: eklenen sayı.
create or replace function public.is_karar_ekle(p_kararlar uuid[]) returns int
language plpgsql security definer set search_path = public as $$
declare r record; n int := 0; v_yeni int;
begin
  if not public.aktif_mi() then raise exception 'Hesabın aktif değil.' using errcode = '42501'; end if;
  if coalesce(cardinality(p_kararlar), 0) = 0 then raise exception 'Karar seç.'; end if;
  if cardinality(p_kararlar) > 200 then raise exception 'Tek seferde en çok 200 karar eklenebilir.'; end if;
  for r in select k.id, k.metin, k.sorumlu, k.son_gun, k.durum, t.tarih, t.zumre_id from public.toplanti_kararlari k join public.toplantilar t on t.id = k.toplanti_id
            where k.id = any(p_kararlar) order by t.tarih, k.olusturma loop
    if not coalesce(public.idari_yetkim(r.zumre_id), false) then raise exception 'Bu karar için yetkin yok.' using errcode = '42501'; end if;
    if r.durum <> 'acik' then continue; end if;
    insert into public.isler (tur, veren, alan, liste, baslik, aciklama, ilgili, tanim, son_gun, veren_gordu, alan_gordu, karar_id)
    values ('kendi', auth.uid(), auth.uid(), 'yonetim', case when char_length(r.metin) > 160 then left(r.metin, 157) || '…' else rpad(r.metin, greatest(2, char_length(r.metin)), '.') end,
            case when char_length(r.metin) > 160 then r.metin end, r.sorumlu, least(r.tarih, r.son_gun, public.is_bugun()), r.son_gun, now(), now(), r.id)
    on conflict (karar_id, veren) where karar_id is not null do nothing;
    get diagnostics v_yeni = row_count; n := n + v_yeni;
  end loop;
  return n;
end $$;

-- bagli: listemdeki kararlı işler · secenek: listeme eklenebilecek açık kararlar · kisiler: "Kiminle?" önerileri
create or replace function public.is_kararlari() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare v_zumre uuid;
begin
  if not public.aktif_mi() then raise exception 'Hesabın aktif değil.' using errcode = '42501'; end if;
  select p.zumre_id into v_zumre from public.profiller p where p.id = auth.uid();
  if v_zumre is not null and not coalesce(public.idari_yetkim(v_zumre), false) then v_zumre := null; end if;
  return jsonb_build_object(
    'bagli', coalesce((select jsonb_agg(jsonb_build_object('is_id', i.id, 'karar_id', k.id, 'durum', i.durum, 'ilgili', i.ilgili, 'toplanti_id', t.id, 'kime', t.kime, 'tarih', t.tarih))
        from public.isler i join public.toplanti_kararlari k on k.id = i.karar_id join public.toplantilar t on t.id = k.toplanti_id where i.alan = auth.uid()), '[]'::jsonb),
    'secenek', coalesce((select jsonb_agg(jsonb_build_object('id', k.id, 'metin', k.metin, 'sorumlu', k.sorumlu, 'son_gun', k.son_gun, 'toplanti_id', t.id, 'kime', t.kime, 'tarih', t.tarih)
                 order by t.tarih desc, t.olusturma desc, k.son_gun nulls last, k.olusturma)
        from public.toplanti_kararlari k join public.toplantilar t on t.id = k.toplanti_id
       where t.zumre_id = v_zumre and k.durum = 'acik' and not exists (select 1 from public.isler i where i.karar_id = k.id and i.veren = auth.uid())), '[]'::jsonb),
    'kisiler', case when v_zumre is null then '[]'::jsonb else coalesce((select jsonb_agg(distinct jsonb_build_object('ad', x.ad, 'grup', x.grup, 'ek', x.ek)) from (
        select o.ad, 'ogretmen' as grup, null::text as ek from public.idari_ogretmenler o where o.zumre_id = v_zumre
        union all select z.veri->>'yonetici', 'yonetici', b.ad from public.zumre_defter z join public.kurumlar b on b.id = z.kurum_id join public.donemler d on d.id = z.donem_id and d.aktif
                   where z.zumre_id = v_zumre and z.tur = 'kurum'
        union all select k.sorumlu, 'toplanti', null from public.toplanti_kararlari k join public.toplantilar t on t.id = k.toplanti_id where t.zumre_id = v_zumre) x
      where nullif(btrim(x.ad), '') is not null), '[]'::jsonb) end);
end $$;

revoke all on function public.is_karar_yansit(), public.karar_is_yansit(), public.is_karar_ekle(uuid[]), public.is_kararlari() from public, anon, authenticated;
grant execute on function public.is_karar_ekle(uuid[]), public.is_kararlari() to authenticated;

commit;
