-- Ders Atölyesi · 29: Çevrimiçi öğrenci, mesaj güvenliği, zümre denetimi, takvimde zümre başkanı (2026-12-21)
--
-- Fettah'ın isteği (2026-12-21):
--   * Sitede çevrimiçi olan öğrenci mesajlarda belli olsun; panelde sistemde olan öğrenciler öğretmende ve zümre
--     başkanında görünsün. Öğrenci yalnız kendi sınıfındaki çevrimiçi arkadaşlarını görsün.
--   * Mesajlarda hakaret vb. filtre, virüslü/zararlı dosya engeli, genel güvenlik.
--   * Öğrenciden öğrenciye mesajları öğretmen görmesin, yalnız zümre başkanı görsün.
--   * Zümre başkanı akademik takvimde tam erişimle her işlemi yapabilsin.
--
-- Hiçbir tablo, satır, mesaj, öğrenci ya da takvim olayı SİLİNMEZ. Tekrar çalıştırılabilir.
-- Yeni tablolar (doğrudan erişim yok, yalnız RPC):
--   * ogrenci_nabiz   : öğrenci × son görülme (site açıkken dakikada bir yenilenir)
--   * mesaj_engelleri : filtreye takılan öğrenci mesajı denemeleri (yalnız zümre başkanı görür)
-- Yeni / değişen fonksiyonlar:
--   * ogr_nabiz(token)                    yeni   öğrenci "buradayım" der
--   * cevrimici_mi(öğrenci)               yeni   son 3 dakikada görüldü ve oturumu açık mı
--   * cevrimici_ogrenciler()              yeni   personel: kendi şubeleri + zümre başkanına zümresi
--   * ogr_cikis(token)                    değişti çıkışta çevrimiçi işareti de kalkar
--   * ogr_arkadaslar(token)               değişti her arkadaşa "cevrimici" eklendi
--   * metin_uygunsuz(metin)               yeni   hakaret/küfür denetimi (Türkçe karakter, 0/1/3, harf tekrarı, aralıklı yazım)
--   * ogr_mesaj_denetle(...)              yeni   küfür + izin verilmeyen bağlantı + (arkadaşa) telefon numarası
--   * ogr_mesaj_gonder, ogr_arkadas_mesaj_gonder  değişti: filtreye takılırsa {engellendi, hata} döner ve deneme kaydedilir
--   * mesaj_dosya_denetle                 değişti dosyanın gerçek türü (ilk baytlar) uzantıyla uyuşmalı; .exe gizlenmiş
--                                                 dosya, makrolu Office, JavaScript'li PDF reddedilir
--   * arkadas_denetcisi_mi(şube)          yeni   zümre başkanı (zümresindeki şube) ya da tam yetkili
--   * ogt_arkadas_mesajlar, ogt_arkadas_mesaj_kaldir  değişti: şubenin öğretmeni değil, yalnız zümre başkanı
--   * zb_arkadas_subeler(), zb_mesaj_engelleri(şube)  yeni   zümre başkanının denetim ekranı
--   * takvim_yoneticisi(), takvim_yazabilir()          değişti: zumre_gor (zümre başkanı) da tam takvim yetkilisi
-- Kural: her UPDATE/DELETE'te WHERE var (Supabase safeupdate).

begin;

-- ================================================================ 1. ÇEVRİMİÇİ
create table if not exists public.ogrenci_nabiz (
  ogrenci_id uuid primary key references public.ogrenciler(id) on delete cascade,
  son        timestamptz not null default now()
);
alter table public.ogrenci_nabiz enable row level security;
revoke all on public.ogrenci_nabiz from public, anon, authenticated;

create or replace function public.ogr_nabiz(p_token text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_ogr uuid := public.ogr_token_bul(p_token);
begin
  if v_ogr is null then return jsonb_build_object('ok', false); end if;
  insert into public.ogrenci_nabiz (ogrenci_id, son) values (v_ogr, now())
  on conflict (ogrenci_id) do update set son = now();
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.cevrimici_mi(p_ogr uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.ogrenci_nabiz n where n.ogrenci_id = p_ogr and n.son > now() - interval '3 minutes')
     and exists (select 1 from public.ogrenci_oturumlari o where o.ogrenci_id = p_ogr and o.bitis > now())
$$;

create or replace function public.ogr_cikis(p_token text)
returns void language plpgsql security definer set search_path = public as $$
declare v_ogr uuid;
begin
  select ogrenci_id into v_ogr from public.ogrenci_oturumlari where anahtar = p_token;
  delete from public.ogrenci_oturumlari where anahtar = p_token;
  if v_ogr is not null and not exists (select 1 from public.ogrenci_oturumlari where ogrenci_id = v_ogr and bitis > now()) then
    delete from public.ogrenci_nabiz where ogrenci_id = v_ogr;
  end if;
end $$;

-- Personel: şu an sistemde olan öğrenciler. Öğretmen kendi şubelerini, zümre başkanı zümresinin şubelerini,
-- tam yetkili hepsini görür. Kurum yöneticisi ve koordinatör bu listeyi görmez.
create or replace function public.cevrimici_ogrenciler()
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(x order by x->>'kurum_ad', x->>'sube_ad', x->>'ad'), '[]'::jsonb) from (
    select jsonb_build_object(
      'id', g.id, 'ad', public.ogrenci_adi(g), 'etiket', g.etiket,
      'sube_id', s.id, 'sube_ad', s.ad, 'kendi', s.ogretmen_id = auth.uid(),
      'ders_ad', (select d.ad from public.dersler d where d.id = s.ders_id),
      'kurum_ad', (select k.ad from public.kurumlar k where k.id = s.kurum_id),
      'ogretmen_ad', (select p.ad_soyad from public.profiller p where p.id = s.ogretmen_id),
      'son', n.son) x
      from public.ogrenci_nabiz n
      join public.ogrenciler g on g.id = n.ogrenci_id and g.aktif
      join public.subeler s on s.id = g.sube_id
     where n.son > now() - interval '3 minutes'
       and exists (select 1 from public.ogrenci_oturumlari o where o.ogrenci_id = g.id and o.bitis > now())
       and public.aktif_mi()
       and (s.ogretmen_id = auth.uid() or public.tam_yetkili()
            or (public.yetkim('zumre_gor') and (s.ders_id is null or public.ders_zumresi(s.ders_id) = public.benim_zumrem())))
  ) t
$$;

-- ================================================================ 2. METİN FİLTRESİ
-- Metni sadeleştirir: küçük harf, Türkçe harfler → Latin, 0/1/3/4/5/7/@/$ → harf, harf dışı işaretler silinir,
-- tek harflerle aralıklı yazım ("s i k") birleşir, tekrar eden harfler teke iner ("salaaak" → "salak").
create or replace function public.metin_sade(p text)
returns text language sql immutable set search_path = public as $$
  select regexp_replace(
           regexp_replace(
             regexp_replace(
               regexp_replace(
                 translate(lower(replace(replace(coalesce(p, ''), 'İ', 'i'), 'I', 'ı')),
                           'çğıöşüâîû013457@$€!|', 'cgiosuaiuoieastaseii'),
                 '[^a-z\s]', '', 'g'),
               '\s+', ' ', 'g'),
             '\m([a-z]) (?=[a-z]\M)', '\1', 'g'),
           '([a-z])\1+', '\1', 'g')
$$;

-- Hakaret/küfür var mı? Dönüş: bulunan kalıp ya da null. Liste bilerek kısa ve sık kullanılanlarla sınırlıdır;
-- normal sözcüklere takılmaması için ("sıkıcı", "sıktı", "yaramaz", "mal", "it") kökler dikkatle seçildi.
create or replace function public.metin_uygunsuz(p text)
returns text language plpgsql immutable set search_path = public as $$
declare
  v text := public.metin_sade(p);
  v_bitisik text := replace(v, ' ', '');
  t text;
  tam text[] := array['sik','sikik','sikim','sikis','siker','sikerim','sikeyim','sikiyim','sikecem','sikicem','siktir',
    'amk','aq','amq','mk','amina','amini','amcik','pic','got','gotu','gote','gotun','gotune','gotveren','oc','pust',
    'gavat','lavuk','yarak','tasak','ibne','kahpe','dangalak','salak','aptal','ahmak','embesil','beyinsiz','serefsiz',
    'haysiyetsiz','yavsak','kaltak','surtuk','fahise','orospu','dalama','angut','pezevenk','gerizekali',
    'fuck','fck','shit','bitch','asshole','dick'];
  kok text := '^(siktir|sikey|siker|orosp|orspu|ibne|pezev|kahpe|kahbe|serefsiz|salak|aptal|gerizek|dangalak|yavsak|kaltak|surtuk|fahise|amcik|aminak|yarak|gotver|gotlek|haysiyetsiz|embesil|beyinsiz|dalama|angut|fuck|bitch|pust|gavat|lavuk)';
  bitisik text := '(aminakoy|aminakoya|ananisik|ananizisik|orospucoc|gerizekali|siktirgit|sikerim|sikeyim)';
begin
  if v = '' then return null; end if;
  foreach t in array regexp_split_to_array(v, ' ') loop
    if t = any(tam) or t ~ kok then return t; end if;
  end loop;
  if v_bitisik ~ bitisik then return substring(v_bitisik from bitisik); end if;
  return null;
end $$;

-- Öğrenci mesajı denetimi. Dönüş: null (uygun) ya da öğrenciye gösterilecek neden.
-- p_arkadas = true ise (öğrenciden öğrenciye) telefon numarası da engellenir.
create or replace function public.ogr_mesaj_denetle(p_metin text, p_arkadas boolean default false)
returns text language plpgsql immutable set search_path = public as $$
declare
  m text[];
  v_host text;
begin
  if p_metin is null or btrim(p_metin) = '' then return null; end if;
  if public.metin_uygunsuz(p_metin) is not null then
    return 'Mesajında uygun olmayan bir söz var. Lütfen kibar bir dille yaz.';
  end if;
  -- Bağlantılar: yalnız Scratch, Tinkercad ve sitemiz
  for m in select regexp_matches(lower(p_metin), '((https?://)?(www\.)?([a-z0-9-]+\.)+(com|net|org|edu|gov|tr|io|me|xyz|ly|gg|co|app|link|site|info|biz|ru|tk)(/[^\s]*)?)', 'g') loop
    v_host := regexp_replace(regexp_replace(m[1], '^https?://', ''), '/.*$', '');
    if not (v_host ~ '(^|\.)scratch\.mit\.edu$' or v_host ~ '(^|\.)tinkercad\.com$' or v_host ~ '(^|\.)github\.io$') then
      return 'Mesajda yalnız Scratch ve Tinkercad bağlantıları paylaşılabilir.';
    end if;
  end loop;
  if p_arkadas and regexp_replace(p_metin, '[\s().-]', '', 'g') ~ '(\+?90|0)?5[0-9]{9}' then
    return 'Telefon numarası gibi kişisel bilgiler arkadaşlarla paylaşılamaz.';
  end if;
  return null;
end $$;

create table if not exists public.mesaj_engelleri (
  id         uuid primary key default gen_random_uuid(),
  sube_id    uuid references public.subeler(id) on delete cascade,
  ogrenci_id uuid not null references public.ogrenciler(id) on delete cascade,
  kanal      text not null check (kanal in ('ogretmen', 'arkadas')),
  alici_id   uuid references public.ogrenciler(id) on delete set null,
  neden      text not null,
  metin      text,
  olusturma  timestamptz not null default now()
);
create index if not exists mesaj_engelleri_sube_idx on public.mesaj_engelleri (sube_id, olusturma);
alter table public.mesaj_engelleri enable row level security;
revoke all on public.mesaj_engelleri from public, anon, authenticated;

-- ================================================================ 3. DOSYA DENETİMİ
-- Uzantı listesi ve 3 MB sınırı aynı. Ek olarak dosyanın ilk baytları uzantıyla uyuşmalı (resim gibi görünen .exe
-- geçmez), adın içinde çalıştırılabilir uzantı olmamalı (ödev.pdf.exe, ödev.exe.pdf), Office dosyalarında makro
-- (vbaProject.bin), PDF'te JavaScript/otomatik çalıştırma olmamalı.
create or replace function public.mesaj_dosya_denetle(p_ad text, p_b64 text)
returns text language plpgsql immutable set search_path = public as $$
declare
  v_ad text := lower(btrim(coalesce(p_ad, '')));
  v_uz text := lower(substring(coalesce(p_ad, '') from '\.([A-Za-z0-9]{1,5})$'));
  v bytea;
  v_bas bytea;
  v_tamam boolean := false;
begin
  if p_ad is null or p_b64 is null then return null; end if;
  if v_uz is null or v_uz not in ('pdf','png','jpg','jpeg','gif','webp','sb3','sb2','stl','txt','docx','pptx','xlsx') then
    raise exception 'Bu dosya türü gönderilemez. PDF, resim (png/jpg), Scratch (.sb3), .stl, Word, PowerPoint ya da Excel gönderebilirsin.';
  end if;
  if char_length(p_b64) > 4200000 then
    raise exception 'Dosya çok büyük. En çok 3 MB gönderebilirsin.';
  end if;
  if v_ad ~ '\.(exe|bat|cmd|com|scr|pif|js|jse|vbs|vbe|wsf|msi|apk|jar|ps1|sh|html?|svg|hta|lnk|docm|xlsm|pptm|dll)(\.|$)' then
    raise exception 'Güvenlik nedeniyle bu dosya gönderilemez (adında çalıştırılabilir dosya uzantısı var).';
  end if;
  begin
    v := decode(p_b64, 'base64');
  exception when others then
    raise exception 'Dosya bozuk görünüyor. Yeniden seçip dene.';
  end;
  if length(v) < 4 then raise exception 'Dosya boş görünüyor.'; end if;
  v_bas := substring(v from 1 for 16);
  if substring(v_bas from 1 for 2) = '\x4d5a'::bytea or substring(v_bas from 1 for 4) = '\x7f454c46'::bytea then
    raise exception 'Güvenlik nedeniyle bu dosya gönderilemez (programa benziyor).';
  end if;
  v_tamam := case v_uz
    when 'png'  then substring(v_bas from 1 for 4) = '\x89504e47'::bytea
    when 'jpg'  then substring(v_bas from 1 for 3) = '\xffd8ff'::bytea
    when 'jpeg' then substring(v_bas from 1 for 3) = '\xffd8ff'::bytea
    when 'gif'  then substring(v_bas from 1 for 4) = '\x47494638'::bytea
    when 'webp' then substring(v_bas from 1 for 4) = '\x52494646'::bytea and substring(v_bas from 9 for 4) = '\x57454250'::bytea
    when 'pdf'  then position('\x25504446'::bytea in substring(v from 1 for 1024)) > 0
    when 'stl'  then substring(v_bas from 1 for 5) = convert_to('solid', 'UTF8') or length(v) >= 84
    when 'txt'  then position('\x00'::bytea in substring(v from 1 for 8192)) = 0
    else substring(v_bas from 1 for 4) = '\x504b0304'::bytea   -- sb3, sb2, docx, pptx, xlsx: zip
  end;
  if not v_tamam then
    raise exception 'Dosyanın içi, adındaki türle (.%) uyuşmuyor. Güvenlik nedeniyle gönderilemez.', v_uz;
  end if;
  if v_uz in ('docx','pptx','xlsx') and position(convert_to('vbaProject.bin', 'UTF8') in v) > 0 then
    raise exception 'Makro içeren Office dosyaları gönderilemez.';
  end if;
  if v_uz in ('sb3','sb2') and position(convert_to('project.json', 'UTF8') in v) = 0 then
    raise exception 'Bu bir Scratch projesine benzemiyor.';
  end if;
  if v_uz = 'docx' and position(convert_to('word/', 'UTF8') in v) = 0
     or v_uz = 'pptx' and position(convert_to('ppt/', 'UTF8') in v) = 0
     or v_uz = 'xlsx' and position(convert_to('xl/', 'UTF8') in v) = 0 then
    raise exception 'Dosyanın içi, adındaki türle (.%) uyuşmuyor. Güvenlik nedeniyle gönderilemez.', v_uz;
  end if;
  if v_uz = 'pdf' and (position(convert_to('/JavaScript', 'UTF8') in v) > 0 or position(convert_to('/JS', 'UTF8') in v) > 0
                       or position(convert_to('/Launch', 'UTF8') in v) > 0 or position(convert_to('/EmbeddedFile', 'UTF8') in v) > 0) then
    raise exception 'Bu PDF içinde çalışan kod ya da gömülü dosya var. Güvenlik nedeniyle gönderilemez.';
  end if;
  return v_uz;
end $$;

-- ================================================================ 4. ÖĞRENCİ MESAJ GÖNDERME (filtreli)
create or replace function public.ogr_mesaj_gonder(p_token text, p_metin text default null,
  p_dosya_b64 text default null, p_dosya_ad text default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_ogr uuid := public.ogr_token_bul(p_token);
  v_sube public.subeler;
  v_metin text := nullif(btrim(coalesce(p_metin, '')), '');
  v_uz text;
  v_neden text;
  v_m public.mesajlar;
begin
  if v_ogr is null then raise exception 'Oturumun bitmiş. Yeniden giriş yap.'; end if;
  if not public.modul_acik('mesaj') then raise exception 'Mesajlaşma şu an kapalı.'; end if;
  select s.* into v_sube from public.subeler s join public.ogrenciler g on g.sube_id = s.id where g.id = v_ogr;
  if v_sube.ogretmen_id is null then raise exception 'Sınıfının henüz öğretmeni atanmamış.'; end if;
  if v_metin is null and p_dosya_b64 is null then raise exception 'Boş mesaj gönderilemez.'; end if;
  if (select count(*) from public.mesajlar where ogrenci_id = v_ogr and yon = 'ogr'
        and olusturma > now() - interval '10 minutes') >= 20 then
    raise exception 'Çok hızlı mesaj gönderdin. Biraz bekleyip tekrar dene.';
  end if;
  v_neden := coalesce(public.ogr_mesaj_denetle(v_metin, false),
                      case when public.metin_uygunsuz(p_dosya_ad) is not null then 'Dosyanın adında uygun olmayan bir söz var.' end);
  if v_neden is not null then
    insert into public.mesaj_engelleri (sube_id, ogrenci_id, kanal, neden, metin)
    values (v_sube.id, v_ogr, 'ogretmen', v_neden, left(coalesce(v_metin, '') || coalesce(' [dosya: ' || p_dosya_ad || ']', ''), 300));
    return jsonb_build_object('engellendi', true, 'hata', v_neden);
  end if;
  v_uz := public.mesaj_dosya_denetle(p_dosya_ad, p_dosya_b64);
  if v_uz is not null and (select count(*) from public.mesajlar where ogrenci_id = v_ogr and yon = 'ogr'
        and dosya_ad is not null and olusturma > now() - interval '1 day') >= 10 then
    raise exception 'Bugün en çok 10 dosya gönderebilirsin.';
  end if;
  insert into public.mesajlar (sube_id, ogrenci_id, yon, metin, dosya_ad, dosya_tur, dosya_boyut)
  values (v_sube.id, v_ogr, 'ogr', left(v_metin, 2000),
          case when v_uz is null then null else left(btrim(p_dosya_ad), 120) end, v_uz,
          case when v_uz is null then null else (char_length(p_dosya_b64) * 3 / 4) end)
  returning * into v_m;
  if v_uz is not null then
    insert into public.mesaj_dosya (mesaj_id, icerik_b64) values (v_m.id, p_dosya_b64);
  end if;
  return public.mesaj_satiri(v_m);
end $$;

create or replace function public.ogr_arkadas_mesaj_gonder(p_token text, p_arkadas uuid, p_metin text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_ogr uuid := public.ogr_token_bul(p_token);
  v_metin text := nullif(btrim(coalesce(p_metin, '')), '');
  v_neden text;
  v_m public.arkadas_mesajlar;
begin
  if v_ogr is null then raise exception 'Oturumun bitmiş. Yeniden giriş yap.'; end if;
  if not public.modul_acik('arkadas_mesaj') then raise exception 'Arkadaşlarla mesajlaşma şu an kapalı.'; end if;
  if not public.arkadas_mi(v_ogr, p_arkadas) then raise exception 'Yalnız kendi sınıfındaki arkadaşlarına yazabilirsin.'; end if;
  if v_metin is null then raise exception 'Boş mesaj gönderilemez.'; end if;
  if (select count(*) from public.arkadas_mesajlar where gonderen_id = v_ogr and olusturma > now() - interval '10 minutes') >= 20 then
    raise exception 'Çok hızlı mesaj gönderdin. Biraz bekleyip tekrar dene.';
  end if;
  if (select count(*) from public.arkadas_mesajlar where gonderen_id = v_ogr and olusturma > now() - interval '1 day') >= 200 then
    raise exception 'Bugün yeterince mesaj gönderdin. Yarın devam edebilirsin.';
  end if;
  v_neden := public.ogr_mesaj_denetle(v_metin, true);
  if v_neden is not null then
    insert into public.mesaj_engelleri (sube_id, ogrenci_id, kanal, alici_id, neden, metin)
    select g.sube_id, v_ogr, 'arkadas', p_arkadas, v_neden, left(v_metin, 300) from public.ogrenciler g where g.id = v_ogr;
    return jsonb_build_object('engellendi', true, 'hata', v_neden);
  end if;
  insert into public.arkadas_mesajlar (sube_id, gonderen_id, alici_id, metin)
  select g.sube_id, v_ogr, p_arkadas, left(v_metin, 1000) from public.ogrenciler g where g.id = v_ogr
  returning * into v_m;
  return public.arkadas_mesaj_satiri(v_m, v_ogr);
end $$;

-- Sınıf arkadaşları: 24'teki gibi, her arkadaşa "cevrimici" eklendi
create or replace function public.ogr_arkadaslar(p_token text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare v_ogr uuid := public.ogr_token_bul(p_token);
begin
  if v_ogr is null then raise exception 'Oturumun bitmiş. Yeniden giriş yap.'; end if;
  return jsonb_build_object(
    'acik', public.modul_acik('arkadas_mesaj'),
    'arkadaslar', coalesce((select jsonb_agg(x order by (x->>'son_zaman') desc nulls last, x->>'ad') from (
      select jsonb_build_object(
        'id', b.id, 'ad', public.ogrenci_adi(b), 'cevrimici', public.cevrimici_mi(b.id),
        'son_metin', sm.metin, 'son_benden', sm.gonderen_id = v_ogr, 'son_zaman', sm.olusturma,
        'okunmamis', (select count(*) from public.arkadas_mesajlar m
                       where m.alici_id = v_ogr and m.gonderen_id = b.id and m.okundu is null and m.kaldirildi is null)::int) x
        from public.ogrenciler a
        join public.ogrenciler b on b.sube_id = a.sube_id and b.id <> a.id and b.aktif
        left join lateral (select m.metin, m.gonderen_id, m.olusturma from public.arkadas_mesajlar m
                            where m.kaldirildi is null
                              and ((m.gonderen_id = v_ogr and m.alici_id = b.id) or (m.gonderen_id = b.id and m.alici_id = v_ogr))
                            order by m.olusturma desc limit 1) sm on true
       where a.id = v_ogr) t), '[]'::jsonb));
end $$;

-- ================================================================ 5. ÖĞRENCİLER ARASI MESAJ: YALNIZ ZÜMRE BAŞKANI
create or replace function public.arkadas_denetcisi_mi(p_sube uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select public.aktif_mi() and (public.tam_yetkili() or exists (
    select 1 from public.subeler s
     where s.id = p_sube and public.yetkim('zumre_gor')
       and (s.ders_id is null or public.ders_zumresi(s.ders_id) = public.benim_zumrem())))
$$;

create or replace function public.ogt_arkadas_mesajlar(p_sube uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not public.arkadas_denetcisi_mi(p_sube) then raise exception 'Öğrencilerin birbirine yazdığı mesajları yalnız zümre başkanı görür.'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', m.id, 'metin', m.metin, 'zaman', m.olusturma, 'okundu', m.okundu,
      'kaldirildi', m.kaldirildi,
      'gonderen_id', m.gonderen_id, 'gonderen', (select public.ogrenci_adi(g) from public.ogrenciler g where g.id = m.gonderen_id),
      'alici_id', m.alici_id, 'alici', (select public.ogrenci_adi(g) from public.ogrenciler g where g.id = m.alici_id))
    order by m.olusturma desc)
    from (select * from public.arkadas_mesajlar where sube_id = p_sube order by olusturma desc limit 300) m), '[]'::jsonb);
end $$;

create or replace function public.ogt_arkadas_mesaj_kaldir(p_id uuid, p_kaldir boolean default true)
returns void language plpgsql security definer set search_path = public as $$
declare v_sube uuid;
begin
  select sube_id into v_sube from public.arkadas_mesajlar where id = p_id;
  if v_sube is null or not public.arkadas_denetcisi_mi(v_sube) then raise exception 'Bu mesajı yalnız zümre başkanı kaldırabilir.'; end if;
  update public.arkadas_mesajlar
     set kaldirildi = case when coalesce(p_kaldir, true) then now() else null end,
         kaldiran = case when coalesce(p_kaldir, true) then auth.uid() else null end
   where id = p_id;
  insert into public.islem_kaydi (kim, ne, hedef, ayrinti)
  values (auth.uid(), case when coalesce(p_kaldir, true) then 'arkadas_mesaj_kaldir' else 'arkadas_mesaj_geri' end, p_id::text,
          jsonb_build_object('sube_id', v_sube));
end $$;

-- Zümre başkanının denetim listesi: denetleyebildiği şubeler, son 7 günün mesaj ve engel sayıları
create or replace function public.zb_arkadas_subeler()
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(x order by (x->>'engel7')::int desc, (x->>'mesaj7')::int desc, x->>'kurum_ad', x->>'ad'), '[]'::jsonb) from (
    select jsonb_build_object('id', s.id, 'ad', s.ad,
      'kurum_ad', (select k.ad from public.kurumlar k where k.id = s.kurum_id),
      'ders_ad', (select d.ad from public.dersler d where d.id = s.ders_id),
      'ogretmen_ad', (select p.ad_soyad from public.profiller p where p.id = s.ogretmen_id),
      'mesaj7', (select count(*) from public.arkadas_mesajlar m where m.sube_id = s.id and m.olusturma > now() - interval '7 days'),
      'toplam', (select count(*) from public.arkadas_mesajlar m where m.sube_id = s.id),
      'engel7', (select count(*) from public.mesaj_engelleri e where e.sube_id = s.id and e.olusturma > now() - interval '7 days'),
      'cevrimici', (select count(*) from public.ogrenciler g where g.sube_id = s.id and g.aktif and public.cevrimici_mi(g.id))) x
      from public.subeler s
     where public.arkadas_denetcisi_mi(s.id)
       and exists (select 1 from public.ogrenciler g where g.sube_id = s.id and g.aktif)
  ) t
$$;

create or replace function public.zb_mesaj_engelleri(p_sube uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not public.arkadas_denetcisi_mi(p_sube) then raise exception 'Bu kaydı yalnız zümre başkanı görür.'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', e.id, 'zaman', e.olusturma, 'kanal', e.kanal, 'neden', e.neden, 'metin', e.metin,
      'ogrenci', (select public.ogrenci_adi(g) from public.ogrenciler g where g.id = e.ogrenci_id),
      'alici', (select public.ogrenci_adi(g) from public.ogrenciler g where g.id = e.alici_id)) order by e.olusturma desc)
    from (select * from public.mesaj_engelleri where sube_id = p_sube order by olusturma desc limit 200) e), '[]'::jsonb);
end $$;

update public.sistem_modulleri
   set aciklama = 'Öğrenci kendi şubesindeki arkadaşlarına yazı ile mesaj atar. Bu mesajları yalnız zümre başkanı görür ve uygunsuz olanı kaldırır; hakaret, izin verilmeyen bağlantı ve telefon numarası engellenir.'
 where kod = 'arkadas_mesaj';

-- ================================================================ 6. TAKVİM: ZÜMRE BAŞKANI TAM YETKİLİ
create or replace function public.takvim_yoneticisi() returns boolean
language sql stable security definer set search_path = public as $$
  select public.aktif_mi() and (public.tam_yetkili() or public.yetkim('takvim_yonet') or public.yetkim('zumre_gor'))
$$;

create or replace function public.takvim_yazabilir(k uuid, s uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select public.aktif_mi() and (
    public.tam_yetkili() or public.yetkim('takvim_yonet') or public.yetkim('zumre_gor')
    or (s is null and k is not null and public.yetkim('kurum_gor') and public.kurumda_mi(k, 'yonetici'))
    or (s is not null and public.subede_yetkim('sinif_yonet', s)))
$$;

-- Zümre başkanı şablonunda takvim_yonet dursun; unvanı zümre başkanı olan aktif kişilerde de olsun (ekleme, silme yok)
update public.unvanlar set yetkiler = yetkiler || array['takvim_yonet']
 where kod = 'zumre_baskani' and not ('takvim_yonet' = any(yetkiler));
update public.profiller set yetkiler = yetkiler || array['takvim_yonet']
 where unvan = 'zumre_baskani' and not ('takvim_yonet' = any(yetkiler));

-- ================================================================ 7. GÜVENLİK DENETİMİ BULGULARI
-- Supabase güvenlik denetimi: iki fonksiyonun arama yolu sabit değildi. Davranış değişmez.
alter function public.ogrenci_adi(public.ogrenciler) set search_path = public;
alter function public.sinav_bitmis(public.konu_sinav_deneme) set search_path = public;

-- ================================================================ 8. YETKİLER
revoke all on function public.cevrimici_mi(uuid), public.metin_sade(text), public.metin_uygunsuz(text),
  public.ogr_mesaj_denetle(text, boolean), public.arkadas_denetcisi_mi(uuid) from public, anon, authenticated;
revoke all on function public.ogr_nabiz(text), public.cevrimici_ogrenciler(), public.zb_arkadas_subeler(),
  public.zb_mesaj_engelleri(uuid) from public, anon;
grant execute on function public.ogr_nabiz(text) to anon, authenticated;
grant execute on function public.cevrimici_ogrenciler(), public.zb_arkadas_subeler(), public.zb_mesaj_engelleri(uuid) to authenticated;
-- Değişen fonksiyonlar create or replace ile eski izinlerini korur.

commit;
