-- 57 · Öğretmenler için ücretsiz eğitimler (docs/MIMARI.md 6.42). İki kez çalıştırılabilir, mevcut kayda dokunmaz.
--
-- Etkin her personel listeyi görür ve eğitim ekler; ekleyen ya da tam yetkili düzeltir, siler.
-- Tabloya doğrudan erişim yok; her şey aşağıdaki üç işlevden geçer. Öğrenci ve ziyaretçi çağıramaz.

create table if not exists public.egitimler (
  id          uuid primary key default gen_random_uuid(),
  ad          text not null check (char_length(ad) between 3 and 140),
  adres       text not null check (adres ~* '^https?://[^\s/]+\.[^\s]+$' and char_length(adres) <= 500),
  veren       text check (char_length(veren) <= 120),
  konu        text not null check (konu in ('genel','kodlama','yz','dijital','ogretim','ozel','dil','sanat','kisisel')),
  dil         text not null default 'tr' check (dil in ('tr','en','diger')),
  belge       text not null default 'bilinmiyor' check (belge in ('var','bazi','yok','bilinmiyor')),
  sure        text check (char_length(sure) <= 60),
  son_gun     date,                                    -- son başvuru günü; boş = her zaman açık
  aciklama    text check (char_length(aciklama) <= 600),
  ekleyen     uuid references public.profiller(id) on delete set null,   -- boş = başlangıç listesi
  olusturma   timestamptz not null default now(),
  guncelleme  timestamptz
);

-- Aynı bağlantı iki kez eklenmesin: http/https, www, büyük harfli alan adı, sondaki / ve utm_ takip ekleri fark sayılmaz.
create or replace function public.egitim_adres_ozu(a text) returns text
language sql immutable set search_path = public as $$
  with x as (select regexp_replace(regexp_replace(btrim(a), '^https?://(www\.)?', '', 'i'), '([?&])utm_[^&#]*', '\1', 'gi') as t),
       y as (select regexp_replace(regexp_replace(regexp_replace(t, '&{2,}', '&', 'g'), '\?&+', '?'), '[?&/]+$', '') as t from x)
  select lower(split_part(t, '/', 1)) || substr(t, char_length(split_part(t, '/', 1)) + 1) from y
$$;
create unique index if not exists egitimler_adres on public.egitimler (public.egitim_adres_ozu(adres));

alter table public.egitimler enable row level security;
revoke all on public.egitimler from public, anon, authenticated;

create or replace function public.egitim_listesi() returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.aktif_mi() then raise exception 'Bu liste onaylı öğretmenler içindir' using errcode = '42501'; end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object('id', e.id, 'ad', e.ad, 'adres', e.adres, 'veren', e.veren, 'konu', e.konu, 'dil', e.dil,
             'belge', e.belge, 'sure', e.sure, 'son_gun', e.son_gun, 'aciklama', e.aciklama, 'olusturma', e.olusturma,
             'ekleyen', p.ad_soyad, 'benim', coalesce(e.ekleyen = auth.uid(), false),
             'yonetir', coalesce(e.ekleyen = auth.uid(), false) or public.tam_yetkili()) order by e.olusturma desc, e.ad)
      from public.egitimler e left join public.profiller p on p.id = e.ekleyen), '[]'::jsonb);
end $$;

-- p_id boşsa ekler, doluysa düzeltir. Kaydın kimliğini döndürür.
create or replace function public.egitim_kaydet(p_id uuid, p jsonb) returns uuid
language plpgsql security definer set search_path = public as $$
declare v_id uuid; v_var text;
        v_ad text := btrim(coalesce(p->>'ad', '')); v_adres text := btrim(coalesce(p->>'adres', ''));
        v_son date := nullif(p->>'son_gun', '')::date;
begin
  if not public.aktif_mi() then raise exception 'Eğitim eklemek için hesabın onaylı olmalı' using errcode = '42501'; end if;
  if char_length(v_ad) not between 3 and 140 then raise exception 'Eğitimin adını yaz (3-140 harf)'; end if;
  if v_adres !~* '^https?://' and v_adres ~ '^[^\s/:]+\.[^\s:]+$' then v_adres := 'https://' || v_adres; end if;
  if v_adres !~* '^https?://[^\s/]+\.[^\s]+$' or char_length(v_adres) > 500 then
    raise exception 'Bağlantı geçerli değil. Tarayıcının adres çubuğundan kopyalayıp yapıştır.'; end if;
  if v_adres ~* '^https?://[^/]*@' then raise exception 'Bağlantıda kullanıcı adı ya da şifre olmamalı'; end if;
  select e.ad into v_var from public.egitimler e
   where public.egitim_adres_ozu(e.adres) = public.egitim_adres_ozu(v_adres) and e.id is distinct from p_id;
  if found then raise exception 'Bu bağlantı zaten listede: %', v_var; end if;

  if p_id is null then
    if (select count(*) from public.egitimler where ekleyen = auth.uid() and olusturma > now() - interval '1 day') >= 40 then
      raise exception 'Bir günde en çok 40 eğitim eklenebilir'; end if;
    insert into public.egitimler (ad, adres, veren, konu, dil, belge, sure, son_gun, aciklama, ekleyen)
    values (v_ad, v_adres, nullif(btrim(p->>'veren'), ''), coalesce(p->>'konu', 'genel'), coalesce(p->>'dil', 'tr'),
            coalesce(p->>'belge', 'bilinmiyor'), nullif(btrim(p->>'sure'), ''), v_son, nullif(btrim(p->>'aciklama'), ''), auth.uid())
    returning id into v_id;
  else
    update public.egitimler set ad = v_ad, adres = v_adres, veren = nullif(btrim(p->>'veren'), ''), konu = coalesce(p->>'konu', 'genel'),
           dil = coalesce(p->>'dil', 'tr'), belge = coalesce(p->>'belge', 'bilinmiyor'), sure = nullif(btrim(p->>'sure'), ''),
           son_gun = v_son, aciklama = nullif(btrim(p->>'aciklama'), ''), guncelleme = now()
     where id = p_id and (ekleyen = auth.uid() or public.tam_yetkili())
    returning id into v_id;
    if v_id is null then raise exception 'Bu eğitimi yalnız ekleyen kişi ya da yönetici değiştirebilir' using errcode = '42501'; end if;
  end if;
  return v_id;
exception
  when check_violation then raise exception 'Bir alan çok uzun ya da geçersiz. Kontrol edip yeniden dene.';
  when unique_violation then raise exception 'Bu bağlantı zaten listede';
end $$;

create or replace function public.egitim_sil(p_id uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.aktif_mi() then raise exception 'Yetkin yok' using errcode = '42501'; end if;
  delete from public.egitimler where id = p_id and (ekleyen = auth.uid() or public.tam_yetkili());
  if not found then raise exception 'Bu eğitimi yalnız ekleyen kişi ya da yönetici silebilir' using errcode = '42501'; end if;
end $$;

do $$
declare f text;
begin
  foreach f in array array['egitim_adres_ozu(text)','egitim_listesi()','egitim_kaydet(uuid,jsonb)','egitim_sil(uuid)'] loop
    execute format('revoke all on function public.%s from public, anon, authenticated', f);
  end loop;
  foreach f in array array['egitim_listesi()','egitim_kaydet(uuid,jsonb)','egitim_sil(uuid)'] loop
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;

-- Başlangıç listesi: yalnız tablo boşken eklenir; sonradan silinen geri gelmez.
insert into public.egitimler (ad, adres, veren, konu, dil, belge, sure, aciklama)
select * from (values
  ('Öğretmen Bilişim Ağı (ÖBA)', 'https://www.oba.gov.tr/', 'Millî Eğitim Bakanlığı', 'ogretim', 'tr', 'bazi', null,
   'Öğretmenlerin mesleki gelişimi için hazırlanmış eğitimler; Dijital Yetkinlik Eğitim Paketi de burada. Giriş MEBBİS ya da e-Devlet ile. MEB dışında çalışıyorsan önce girişinin açıldığını dene.'),
  ('EBA Akademi', 'https://akademi.eba.gov.tr/', 'Millî Eğitim Bakanlığı', 'genel', 'tr', 'bazi', null,
   'Robotik kodlama, yapay zekâ, siber güvenlik, tasarım ve okuryazarlık becerileri üzerine ücretsiz çevrimiçi eğitimler.'),
  ('BTK Akademi', 'https://www.btkakademi.gov.tr/', 'BTK', 'kodlama', 'tr', 'bazi', null,
   'Yazılım, yapay zekâ ve siber güvenlik ağırlıklı ücretsiz eğitimler. Giriş e-Devlet ile. Belge her eğitimde yok, eğitimin sayfasında yazar.'),
  ('eTwinning Türkiye', 'https://etwinning.meb.gov.tr/', 'Millî Eğitim Bakanlığı', 'ogretim', 'tr', 'bazi', null,
   'Avrupa’daki okullarla ortak proje ve öğretmenler için mesleki gelişim etkinlikleri. Üyelik okul personeline açık.'),
  ('ÖRAV atölyeleri', 'https://www.orav.org.tr/', 'Öğretmen Akademisi Vakfı', 'ogretim', 'tr', 'bilinmiyor', null,
   'Öğretmenler için ücretsiz atölye ve eğitimler. Yeni atölyeler ve başvuru günleri sitede duyurulur.'),
  ('Bilgeİş', 'https://bilgeis.net/', 'ODTÜ', 'dijital', 'tr', 'var', null,
   'Programlama, ofis uygulamaları, bilgi güvenliği, fotoğraf ve video, iletişim üzerine 100 çevrimiçi ders. Dersi bitirene sertifika.'),
  ('Açık Ders Malzemeleri', 'https://acikders.ankara.edu.tr/', 'Ankara Üniversitesi', 'genel', 'tr', 'bilinmiyor', null,
   'Üniversite derslerinin herkese açık ve ücretsiz notları. Bir konuyu derinleştirmek ya da kaynak bulmak için.'),
  ('Raspberry Pi Training Hub', 'https://training-hub.raspberrypi.org/en/courses', 'Raspberry Pi Foundation', 'kodlama', 'en', 'bilinmiyor', '1-8 saat',
   'Scratch ile programlama, Scratch’ten Python’a geçiş, Arduino, fiziksel programlama ve öğretmenler için yapay zekâ okuryazarlığı. Hepsi ücretsiz.'),
  ('micro:bit öğretmen kursları', 'https://microbit.org/teach/professional-development/', 'Micro:bit Educational Foundation', 'kodlama', 'en', 'bilinmiyor', null,
   'Kısa videolarla programlama temelleri, MakeCode ve Python ile micro:bit. Etkinlik planı, poster ve öğrenci kâğıtları da var.'),
  ('AI 101 ve öğretmen eğitimleri', 'https://code.org/en-US/professional-learning', 'Code.org', 'yz', 'en', 'var', null,
   'Yapay zekâyı öğretmene anlatan AI 101 her öğretmene ücretsiz. Kendi hızında ilerleyen kısa modüller de var.'),
  ('Microsoft Learn Educator Center', 'https://learn.microsoft.com/en-us/training/educator-center/', 'Microsoft', 'dijital', 'en', 'bazi', null,
   'Sınıfta yapay zekâ, siber güvenlik, erişilebilirlik ve kodlama üzerine ücretsiz öğretmen eğitimleri. Bitirdikçe rozet kazanılır.'),
  ('Elements of AI', 'https://www.elementsofai.com/', 'Helsinki Üniversitesi ve MinnaLearn', 'yz', 'en', 'bilinmiyor', null,
   'Yapay zekâ nedir, ne yapabilir, ne yapamaz? Programlama bilmeden, kendi hızında izlenen ücretsiz giriş dersi.')
) v(ad, adres, veren, konu, dil, belge, sure, aciklama)
where not exists (select 1 from public.egitimler);
