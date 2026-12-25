-- 54 · İşlem ve Algoritma dersi ve ekranda yapılan çalışma kâğıtları (docs/MIMARI.md 6.39)
-- Bu dosyayı kaynak/etkinlik/uret_sql.py yazar; metinleri kaynak/etkinlik/mufredat.py içinde değiştir.
--
-- Fettah'ın isteği (2026-12-25): açtığı derse 4. sınıf müfredatı aktarılsın; öğrenci kâğıtları çıktı almış gibi sitede yapsın.
--   etkinlik_kagitlari  öğrenci × konu × kâğıt: yapılan çalışma (jsonb), kontrol sonucu, teslim zamanı, öğretmen notu
--   ogr_etkinlik_liste / ogr_etkinlik_al / ogr_etkinlik_kaydet        öğrenci, kendi jetonuyla, yalnız kendi dersinin açık konusunda
--   ogt_etkinlik_sube / ogt_etkinlik_al / ogt_etkinlik_not            öğrenciyi ya da şubeyi gören personel
-- Tabloya doğrudan erişim yoktur. Modül kapalıyken kayıt durur.
-- Ders: panelden açılan "ozelislemvealgoritma" dersi hâlâ boşsa 2 bölüm ve 32 konu eklenir, kurum türü boşsa Bilgi Evi olur.
-- Derste tek bir konu bile varsa konulara dokunulmaz. Ders taslak kalır; yayına Fettah alır. Hiçbir kayıt silinmez. Tekrar çalıştırılabilir.

begin;

insert into public.sistem_modulleri (kod, ad, aciklama, panel, yetki, sira, yerlesik) values
  ('etkinlik', 'Çalışma kâğıtları', 'Öğrenci çalışma kâğıdını ekranda keser, yapıştırır, çizer ve yazar; öğretmen görür ve not yazar.', 'ogretmen', null, 86, true)
on conflict (kod) do nothing;

create table if not exists public.etkinlik_kagitlari (
  ogrenci_id  uuid not null references public.ogrenciler(id) on delete cascade,
  oturum_id   uuid not null references public.oturumlar(id) on delete cascade,
  kagit       text not null check (kagit ~ '^[0-9]{1,3}-[0-9]{1,2}$'),
  veri        jsonb not null check (jsonb_typeof(veri) = 'object'),
  puan        smallint check (puan between 0 and 999),
  toplam      smallint check (toplam between 1 and 999),
  teslim      timestamptz,
  ogretmen_notu text check (char_length(ogretmen_notu) <= 500),
  not_yazan   uuid references public.profiller(id) on delete set null,
  ilk         timestamptz not null default now(),
  son         timestamptz not null default now(),
  primary key (ogrenci_id, oturum_id, kagit)
);
create index if not exists etkinlik_kagitlari_oturum_idx on public.etkinlik_kagitlari (oturum_id);
create index if not exists etkinlik_kagitlari_not_yazan_idx on public.etkinlik_kagitlari (not_yazan);
alter table public.etkinlik_kagitlari enable row level security;
revoke all on public.etkinlik_kagitlari from public, anon, authenticated;

-- ------------------------------------------------------------------ YARDIMCILAR (dışarı kapalı)
create or replace function public.etkinlik_oturum(p_ogr uuid, p_kod text) returns uuid
language plpgsql stable security definer set search_path = public as $$
declare v uuid;
begin
  select o.id into v from public.oturumlar o join public.subeler s on s.ders_id = o.ders_id join public.ogrenciler g on g.sube_id = s.id
   where o.kod = p_kod and g.id = p_ogr and o.durum = 'hazir';
  if v is null then raise exception 'Bu konu senin dersinde yok ya da henüz açılmadı.' using errcode = '42501'; end if;
  return v;
end $$;

create or replace function public.etkinlik_ozetleri(p_ogr uuid, p_oturum uuid) returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('kagit', kagit, 'puan', puan, 'toplam', toplam, 'teslim', teslim, 'not', nullif(ogretmen_notu, '') is not null, 'son', son) order by kagit), '[]'::jsonb)
    from public.etkinlik_kagitlari where ogrenci_id = p_ogr and oturum_id = p_oturum
$$;

-- ------------------------------------------------------------------ ÖĞRENCİ (jetonla)
create or replace function public.ogr_etkinlik_liste(p_token text, p_kod text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare v_ogr uuid := public.ogr_token_bul(p_token);
begin
  if v_ogr is null then raise exception 'Oturumun bitmiş. Yeniden giriş yap.'; end if;
  return jsonb_build_object('kapali', not public.modul_acik('etkinlik'), 'kagitlar', public.etkinlik_ozetleri(v_ogr, public.etkinlik_oturum(v_ogr, p_kod)));
end $$;

create or replace function public.ogr_etkinlik_al(p_token text, p_kod text, p_kagit text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare v_ogr uuid := public.ogr_token_bul(p_token); v_otr uuid; k public.etkinlik_kagitlari;
begin
  if v_ogr is null then raise exception 'Oturumun bitmiş. Yeniden giriş yap.'; end if;
  v_otr := public.etkinlik_oturum(v_ogr, p_kod);
  select * into k from public.etkinlik_kagitlari where ogrenci_id = v_ogr and oturum_id = v_otr and kagit = p_kagit;
  return jsonb_build_object('ogr', v_ogr, 'kapali', not public.modul_acik('etkinlik'), 'veri', k.veri, 'puan', k.puan, 'toplam', k.toplam, 'teslim', k.teslim, 'not', k.ogretmen_notu);
end $$;

create or replace function public.ogr_etkinlik_kaydet(p_token text, p_kod text, p_kagit text, p_veri jsonb, p_puan int default null, p_toplam int default null, p_teslim boolean default false)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_ogr uuid := public.ogr_token_bul(p_token); v_otr uuid; v_top smallint := case when p_toplam between 1 and 999 then p_toplam end;
begin
  if v_ogr is null then raise exception 'Oturumun bitmiş. Yeniden giriş yap.'; end if;
  if not public.modul_acik('etkinlik') then return jsonb_build_object('kapali', true); end if;
  v_otr := public.etkinlik_oturum(v_ogr, p_kod);
  if p_kagit is null or p_kagit !~ '^[0-9]{1,3}-[0-9]{1,2}$' or split_part(p_kagit, '-', 1) <> substring(p_kod from '-([0-9]+)$') then raise exception 'Bu kâğıt bu konuya ait değil.' using errcode = '22023'; end if;
  if p_veri is null or jsonb_typeof(p_veri) <> 'object' then raise exception 'Çalışma okunamadı.' using errcode = '22023'; end if;
  if octet_length(p_veri::text) > 400000 then raise exception 'Kâğıtta çok fazla çizim var; bir kısmını sil.' using errcode = '22023'; end if;
  if (select count(*) from public.etkinlik_kagitlari where ogrenci_id = v_ogr and oturum_id = v_otr and kagit <> p_kagit) >= 12 then raise exception 'Bu konuda çok fazla kâğıt var.' using errcode = '22023'; end if;
  insert into public.etkinlik_kagitlari as e (ogrenci_id, oturum_id, kagit, veri, puan, toplam, teslim)
  values (v_ogr, v_otr, p_kagit, p_veri, case when v_top is not null then least(greatest(coalesce(p_puan, 0), 0), v_top) end, v_top, case when p_teslim then now() end)
  on conflict (ogrenci_id, oturum_id, kagit) do update
     set veri = excluded.veri, puan = excluded.puan, toplam = excluded.toplam, teslim = coalesce(excluded.teslim, e.teslim), son = now();
  return jsonb_build_object('kaydedildi', true);
end $$;

-- ------------------------------------------------------------------ ÖĞRETMEN
create or replace function public.ogt_etkinlik_sube(p_sube uuid, p_kod text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare v_otr uuid;
begin
  if p_sube is null or not public.aktif_mi() or not public.subeyi_gorur_mu(p_sube) then raise exception 'Bu şubeyi göremezsin.' using errcode = '42501'; end if;
  select o.id into v_otr from public.oturumlar o join public.subeler s on s.ders_id = o.ders_id where o.kod = p_kod and s.id = p_sube;
  if v_otr is null then raise exception 'Bu konu şubenin dersinde yok.' using errcode = '22023'; end if;
  return jsonb_build_object('kapali', not public.modul_acik('etkinlik'), 'ogrenciler', coalesce((
    select jsonb_agg(jsonb_build_object('id', g.id, 'ad', coalesce(nullif(g.ad_soyad, ''), g.gorunen_ad, g.etiket), 'kagitlar', public.etkinlik_ozetleri(g.id, v_otr)) order by g.etiket)
      from public.ogrenciler g where g.sube_id = p_sube), '[]'::jsonb));
end $$;

create or replace function public.ogt_etkinlik_al(p_ogrenci uuid, p_kod text, p_kagit text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare k public.etkinlik_kagitlari; v_ad text;
begin
  if p_ogrenci is null or not public.ogrenciyi_gorur_mu(p_ogrenci) then raise exception 'Bu öğrenciyi göremezsin.' using errcode = '42501'; end if;
  select coalesce(nullif(ad_soyad, ''), gorunen_ad, etiket) into v_ad from public.ogrenciler where id = p_ogrenci;
  select e.* into k from public.etkinlik_kagitlari e join public.oturumlar o on o.id = e.oturum_id where e.ogrenci_id = p_ogrenci and o.kod = p_kod and e.kagit = p_kagit;
  if k.ogrenci_id is null then raise exception 'Öğrenci bu kâğıda henüz başlamadı.' using errcode = 'P0002'; end if;
  return jsonb_build_object('ad', v_ad, 'veri', k.veri, 'puan', k.puan, 'toplam', k.toplam, 'teslim', k.teslim, 'not', k.ogretmen_notu);
end $$;

create or replace function public.ogt_etkinlik_not(p_ogrenci uuid, p_kod text, p_kagit text, p_not text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if p_ogrenci is null or not public.ogrenciyi_gorur_mu(p_ogrenci) then raise exception 'Bu öğrenciyi göremezsin.' using errcode = '42501'; end if;
  if char_length(btrim(coalesce(p_not, ''))) > 500 then raise exception 'Not en çok 500 harf olabilir.' using errcode = '22023'; end if;
  update public.etkinlik_kagitlari e set ogretmen_notu = nullif(btrim(coalesce(p_not, '')), ''), not_yazan = auth.uid()
    from public.oturumlar o where o.id = e.oturum_id and o.kod = p_kod and e.ogrenci_id = p_ogrenci and e.kagit = p_kagit;
  if not found then raise exception 'Öğrenci bu kâğıda henüz başlamadı.' using errcode = 'P0002'; end if;
end $$;

-- ------------------------------------------------------------------ İZİNLER
revoke execute on function public.etkinlik_oturum(uuid, text), public.etkinlik_ozetleri(uuid, uuid) from public, anon, authenticated;
revoke execute on function public.ogr_etkinlik_liste(text, text), public.ogr_etkinlik_al(text, text, text), public.ogr_etkinlik_kaydet(text, text, text, jsonb, int, int, boolean),
  public.ogt_etkinlik_sube(uuid, text), public.ogt_etkinlik_al(uuid, text, text), public.ogt_etkinlik_not(uuid, text, text, text) from public, anon, authenticated;
grant execute on function public.ogr_etkinlik_liste(text, text), public.ogr_etkinlik_al(text, text, text), public.ogr_etkinlik_kaydet(text, text, text, jsonb, int, int, boolean) to anon, authenticated;
grant execute on function public.ogt_etkinlik_sube(uuid, text), public.ogt_etkinlik_al(uuid, text, text), public.ogt_etkinlik_not(uuid, text, text, text) to authenticated;

-- ------------------------------------------------------------------ DERS: 32 OTURUM
do $ders$
declare v_ders uuid; v_modul uuid; v_id uuid; x jsonb; n int := 0;
  v_l constant jsonb := $konu$[
/*KONULAR*/
]$konu$;
begin
  select id into v_ders from public.dersler where kod = 'ozelislemvealgoritma' for update;
  if v_ders is null then raise notice 'Ders bulunamadı; konular eklenmedi.'; return; end if;
  update public.dersler set kurum_turu = 'bilgi_evi' where id = v_ders and kurum_turu is null;
  if exists (select 1 from public.oturumlar where ders_id = v_ders) or (select konu_sayac from public.dersler where id = v_ders) <> 0 then
    raise notice 'Derste konu var; konulara dokunulmadı.'; return; end if;
  update public.dersler set tanitim = 'Bilgisayara dokunmadan bilgisayar gibi düşünmeyi öğreniyoruz: algoritma, koşul, döngü, değişken, arama, sıralama ve şifreleme. Her oturumda bir sınıf oyunu ve ekranda yapılan çalışma kâğıtları var.'
   where id = v_ders and btrim(coalesce(tanitim, '')) = '';
  for x in select value from jsonb_array_elements(v_l) loop
    n := n + 1; v_modul := public.ders_bolum_bul(v_ders, x->>'bolum');
    insert into public.oturumlar (kod, ders_id, modul_id, no, baslik, arac, durum, icerik)
    values ('ozelislemvealgoritma-' || n, v_ders, v_modul, n, x->>'baslik', x->>'arac', 'hazir', public.ders_konu_icerik(x)) returning id into v_id;
    insert into public.ogretmen_notlari (oturum_id, html, icerik, guncelleme)
    values (v_id, '<p>' || replace(replace(replace(x->>'not', '&', '&amp;'), '<', '&lt;'), '>', '&gt;') || '</p>', jsonb_build_object('metin', x->>'not'), now());
  end loop;
  update public.dersler set konu_sayac = n where id = v_ders;
end $ders$;

commit;
