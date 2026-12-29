-- 89 · Yarışma davetini veliye gönderme (docs/MIMARI.md 6.82). 72 ve 81'den sonra. Tekrar çalıştırılabilir.
-- Öğrenci kartına veli e-postası eklenir. Öğretmen davet ettiği öğrencinin velisine düzenleyebildiği metni
-- WhatsApp'ta (kendi hesabından, sohbet hazır açılır) ya da e-postayla (site Resend ile, tanıtım PDF'i ekli) gönderir.
-- Gönderim yalnız velisi veli sayfasında "Yarışma davetleri" iznine evet dediyse olur (81, izin kodu: iletisim).
-- Yarışmanın tanıtım sayfası (yarisma-tanitim.html?k=) girişsiz açılır; öğrenci bilgisi içermez.
begin;

-- ================================================================ 1. VELİ E-POSTASI
alter table public.ogrenciler add column if not exists veli_eposta text;
do $$ begin
  alter table public.ogrenciler add constraint ogrenciler_veli_eposta_kontrol
    check (veli_eposta is null or (char_length(veli_eposta) <= 120 and veli_eposta ~* '^[^@[:space:]]+@[^@[:space:]]+\.[a-z]{2,}$'));
exception when duplicate_object then null; end $$;

-- 73'ün tetikleyicileri veli_eposta ile yenilenir: yeni ders şubesine ve kardeş şubelere o da gider.
create or replace function public.sinif_listesi_kopyala() returns trigger
language plpgsql security definer set search_path = public as $$
declare kaynak uuid;
begin
  if new.kurum_id is null then return null; end if;
  if exists (select 1 from public.ogrenciler where sube_id = new.id) then return null; end if;
  select k.id into kaynak
    from public.sinif_kardesleri(new.id) k(id)
   order by (select count(*) from public.ogrenciler o where o.sube_id = k.id and o.aktif) desc, k.id
   limit 1;
  if kaynak is null then return null; end if;
  insert into public.ogrenciler (sube_id, etiket, aktif, gorunen_ad, pin, ad_soyad, dogum_tarihi, veli_telefon, veli_eposta,
                                 onceki_bilgiler, yarismalar, okul_sinifi)
  select new.id, o.etiket, true, o.gorunen_ad, o.pin, o.ad_soyad, o.dogum_tarihi, o.veli_telefon, o.veli_eposta,
         o.onceki_bilgiler, o.yarismalar, o.okul_sinifi
    from public.ogrenciler o where o.sube_id = kaynak and o.aktif
  on conflict (sube_id, etiket) do nothing;
  return null;
end $$;
revoke all on function public.sinif_listesi_kopyala() from public, anon, authenticated;

create or replace function public.sinif_ogrenci_yay() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if pg_trigger_depth() > 1 then return null; end if;
  if tg_op = 'INSERT' then
    insert into public.ogrenciler (sube_id, etiket, aktif, gorunen_ad, pin, ad_soyad, dogum_tarihi, veli_telefon, veli_eposta,
                                   onceki_bilgiler, yarismalar, okul_sinifi)
    select k.id, new.etiket, true, new.gorunen_ad, new.pin, new.ad_soyad, new.dogum_tarihi, new.veli_telefon, new.veli_eposta,
           new.onceki_bilgiler, new.yarismalar, new.okul_sinifi
      from public.sinif_kardesleri(new.sube_id) k(id)
    on conflict (sube_id, etiket) do nothing;
    return null;
  end if;
  if (new.etiket, new.gorunen_ad, new.pin, new.ad_soyad, new.dogum_tarihi, new.veli_telefon, new.veli_eposta,
      new.onceki_bilgiler, new.yarismalar, new.okul_sinifi)
     is not distinct from
     (old.etiket, old.gorunen_ad, old.pin, old.ad_soyad, old.dogum_tarihi, old.veli_telefon, old.veli_eposta,
      old.onceki_bilgiler, old.yarismalar, old.okul_sinifi) then
    return null;
  end if;
  update public.ogrenciler o
     set etiket = new.etiket, gorunen_ad = new.gorunen_ad, pin = new.pin, ad_soyad = new.ad_soyad,
         dogum_tarihi = new.dogum_tarihi, veli_telefon = new.veli_telefon, veli_eposta = new.veli_eposta,
         onceki_bilgiler = new.onceki_bilgiler, yarismalar = new.yarismalar, okul_sinifi = new.okul_sinifi
   where o.sube_id in (select k.id from public.sinif_kardesleri(new.sube_id) k(id))
     and o.etiket = old.etiket
     and (new.etiket = old.etiket or not exists (
           select 1 from public.ogrenciler y where y.sube_id = o.sube_id and y.etiket = new.etiket));
  return null;
end $$;
revoke all on function public.sinif_ogrenci_yay() from public, anon, authenticated;
drop trigger if exists ogrenciler_sinif_yay on public.ogrenciler;
create trigger ogrenciler_sinif_yay after insert or update of etiket, gorunen_ad, pin, ad_soyad, dogum_tarihi, veli_telefon, veli_eposta,
  onceki_bilgiler, yarismalar, okul_sinifi on public.ogrenciler
  for each row execute function public.sinif_ogrenci_yay();

-- ================================================================ 2. YARIŞMA TANITIMI
alter table public.yarismalar add column if not exists tanitim_nedir   text;
alter table public.yarismalar add column if not exists tanitim_katilim text;
alter table public.yarismalar add column if not exists davet_metni     text;
alter table public.yarismalar add column if not exists tanitim_kod     text;
do $$ begin
  alter table public.yarismalar add constraint yarismalar_tanitim_kontrol check (char_length(tanitim_nedir) <= 2000 and char_length(tanitim_katilim) <= 2000);
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public.yarismalar add constraint yarismalar_davet_metni_kontrol check (char_length(davet_metni) <= 2000);
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public.yarismalar add constraint yarismalar_tanitim_kod_kontrol check (tanitim_kod ~ '^[23456789A-HJ-NP-Z]{12}$');
exception when duplicate_object then null; end $$;
create unique index if not exists yarismalar_tanitim_kod on public.yarismalar (tanitim_kod);

-- Tahmin edilemeyen 12 harflik kod: tanıtım bağlantısı yarışma listesini dolaşmaya yaramaz.
create or replace function public.tanitim_kodu_yeni() returns text
language sql volatile security definer set search_path = public as $$
  select string_agg(substr('23456789ABCDEFGHJKLMNPQRSTUVWXYZ', (get_byte(b, i) & 31) + 1, 1), '')
    from (select substr(uuid_send(gen_random_uuid()), 1, 6) || substr(uuid_send(gen_random_uuid()), 1, 6) b) x, generate_series(0, 11) i
$$;
revoke all on function public.tanitim_kodu_yeni() from public, anon, authenticated;
create or replace function public.yarisma_tanitim_kod_ver() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.tanitim_kod is null then new.tanitim_kod := public.tanitim_kodu_yeni(); end if;
  return new;
end $$;
revoke all on function public.yarisma_tanitim_kod_ver() from public, anon, authenticated;
drop trigger if exists yarismalar_tanitim_kod on public.yarismalar;
create trigger yarismalar_tanitim_kod before insert or update on public.yarismalar
  for each row execute function public.yarisma_tanitim_kod_ver();
update public.yarismalar set tanitim_kod = public.tanitim_kodu_yeni() where tanitim_kod is null;

-- Girişsiz: velinin açtığı tanıtım sayfası. Yalnız yarışmanın kendi bilgisi döner.
create or replace function public.yarisma_tanitim(p_kod text) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object('ad', ad, 'duzenleyen', duzenleyen, 'son_basvuru', son_basvuru, 'tarih', tarih, 'en_az', en_az, 'en_cok', en_cok,
           'baglanti', baglanti, 'notlar', notlar, 'nedir', tanitim_nedir, 'katilim', tanitim_katilim, 'durum', durum)
    from public.yarismalar where tanitim_kod = upper(btrim(coalesce(p_kod, ''))) and durum <> 'tamamlandi'
$$;
revoke all on function public.yarisma_tanitim(text) from public, anon, authenticated;
grant execute on function public.yarisma_tanitim(text) to anon, authenticated;

-- ================================================================ 3. VELİ METNİ: veri sorumlusu ve "Yarışma davetleri" izni
-- 81'in taslak metni (sürüm 1) yenilenir; yayınlanmışsa dokunulmaz.
update public.veli_metinleri set metin = $m${
  "kurum_notu": [
    "Veri sorumlusu bu projenin sahibidir; site bir belediyenin ya da kurumun değildir. Aydınlatma ve açık rıza ayrı alınır: sayfada önce bilgilendirme, sonra ayrı ayrı izinler vardır (Aydınlatma Tebliği m. 5/1-f).",
    "Hukuki sebep açıkça yazılmalıdır; genel ifade yetmez (Aydınlatma Tebliği m. 5/1-g ve h).",
    "Supabase, Cloudflare, Resend ve Google Drive'ın sunucuları yurt dışındadır. Velinin izni düzenli aktarım için tek başına dayanak olmaz: açık rıza yalnız arızi aktarımda geçerlidir (Kanun m. 9/6). Hizmet sağlayıcıyla standart sözleşme (m. 9/4-c, imzadan sonra beş iş günü içinde Kurula bildirim) ya da maddedeki başka bir güvence gerekir.",
    "Veri Sorumluları Sicili'ne (VERBİS) kayıt yükümlülüğü olup olmadığına bakılmalıdır.",
    "Drive ve yarışma daveti soruları bu dayanağın yerine geçmez; dayanak sağlandıktan sonra veliye bırakılan ek tercihlerdir."
  ],
  "sorumlu": "[DOLDUR: veri sorumlusunun (projenin sahibi) adı soyadı, adresi ve başvuru e-postası]",
  "bolumler": [
    {"b": "Ders Atölyesi nedir?", "p": "Ders Atölyesi, çocuğunuzun kursta kullandığı ders sitesidir. Çocuğunuz burada ders sayfalarını açar, ödevini ve projesini yükler, öğretmenine yazar."},
    {"b": "Hangi bilgiler tutulur?", "p": "Bilgiler, öğretmenin siteye girdiği kayıtlardan ve çocuğunuzun siteyi kullanmasından otomatik yollarla toplanır: çocuğunuzun adı soyadı, doğum tarihi, sınıfı, sizin telefon numaranız ve e-posta adresiniz, derse katılımı, sınav ve ödev sonuçları, yüklediği projeler, öğretmeniyle ve sınıf arkadaşlarıyla yazışmaları, sesli mesajları ve yüklediyse profil fotoğrafı."},
    {"b": "Bu formdaki yanıtlarınız nasıl kaydedilir?", "p": "Formu kaydettiğinizde adınız, yakınlığınız, her soruya verdiğiniz yanıt, tarih ve saat, bağlandığınız IP adresi ve tarayıcınızın adı ve sürümü kaydedilir. Bu kayıt, izinleri sizin verdiğinizi gösterebilmek için tutulur ve yalnız çocuğunuzun öğretmeni görür. Yanıtınızı değiştirirseniz eskisi silinmez, yenisi eklenir."},
    {"b": "Ne için kullanılır?", "p": "Dersi yürütmek, çocuğunuzun ilerlemesini izlemek ve size bilgi vermek için. İzin verirseniz çocuğunuzun davet edildiği yarışmaları size e-postayla ve WhatsApp'tan bildirmek için de kullanılır. Reklam için kullanılmaz, satılmaz."},
    {"b": "Hukuki dayanağı nedir?", "p": "[DOLDUR: 6698 sayılı Kanun 5. maddedeki hangi şarta dayanıldığı]"},
    {"b": "Nerede durur, kimlere aktarılır?", "p": "Site; veritabanı için Supabase, dosya iletimi için Cloudflare, e-posta göndermek için Resend, izin verirseniz dosya saklamak için Google Drive hizmetini kullanır. Bu hizmetlerin sunucuları yurt dışındadır. WhatsApp mesajını öğretmen kendi WhatsApp hesabından gönderir. [DOLDUR: 6698 sayılı Kanun 9. maddeye göre yurt dışına aktarımın dayanağı]"},
    {"b": "Kimler görür?", "p": "Çocuğunuzun öğretmeni ve sitenin yetkili yöneticileri kendi görevleri kadarını görür. Öğretmenle yazışmayı yöneticiler göremez. Arkadaşlar arası mesajları zümre başkanı denetleyebilir."},
    {"b": "Ne kadar saklanır?", "p": "Arkadaşlar arası sesli mesajlar 30 gün sonra silinir. Öteki bilgiler için: [DOLDUR: saklama süresi]"},
    {"b": "Haklarınız", "p": "Kanunun 11. maddesine göre: çocuğunuzun bilgilerinin işlenip işlenmediğini, ne amaçla işlendiğini ve amacına uygun kullanılıp kullanılmadığını öğrenebilir; yurt içinde ve yurt dışında kimlere aktarıldığını sorabilir; yanlışsa düzeltilmesini, gerekmiyorsa silinmesini ve bunun aktarılan kişilere bildirilmesini isteyebilir; yalnız otomatik sistemlerin ürettiği aleyhte bir sonuca itiraz edebilir; zarara uğrarsanız giderilmesini isteyebilirsiniz. Başvurunuzu yukarıdaki adrese yazın; en geç 30 gün içinde yanıtlanır."}
  ],
  "izinler": [
    {"kod": "drive", "ad": "Dosyaların Google Drive'da saklanması", "p": "Çocuğumun projeleri, mesaj ekleri ve sesli mesajları şifrelenerek, yurt dışındaki Google Drive'da saklanabilir.", "hayir": "Hayır derseniz dosyalar sitenin veritabanında kalır. Çocuğunuz hepsini aynı şekilde kullanır."},
    {"kod": "foto", "ad": "Profil fotoğrafı", "p": "Çocuğum siteye kendi profil fotoğrafını yükleyebilir. Fotoğrafı yalnız kendisi ve öğretmeni görür.", "hayir": "Hayır derseniz yüklenmiş fotoğraf silinir, yerine adının baş harfleri görünür."},
    {"kod": "ses", "ad": "Arkadaşlarına sesli mesaj", "p": "Çocuğum sınıf arkadaşlarına en çok 60 saniyelik sesli mesaj gönderebilir. Kayıtlar 30 gün sonra silinir.", "hayir": "Hayır derseniz yeni sesli mesaj gönderemez, yazılı mesaj göndermeye devam eder."},
    {"kod": "iletisim", "ad": "Yarışma davetleri", "p": "Çocuğum bir yarışmaya davet edildiğinde, öğretmeni daveti ve yarışmanın tanıtım belgesini bana e-postayla ve WhatsApp'tan gönderebilir. Bunun için telefon numaram ve e-posta adresim kullanılır.", "hayir": "Hayır derseniz size davet gönderilmez. Çocuğunuz daveti sitede görmeye devam eder."}
  ]
}$m$::jsonb
 where surum = 1 and yayin is null;

-- ================================================================ 3b. ONAYIN KANITI
-- Her veli kaydına (81: veli_izinleri, zaman zaten var) isteğin geldiği IP adresi ve tarayıcı bilgisi eklenir.
-- Değerler PostgREST'in istek başlıklarından sunucuda alınır; tarayıcı bunları değiştiremez ve okuyamaz.
alter table public.veli_izinleri add column if not exists ip       text;
alter table public.veli_izinleri add column if not exists tarayici text;
do $$ begin
  alter table public.veli_izinleri add constraint veli_izinleri_kanit_kontrol check (char_length(ip) <= 100 and char_length(tarayici) <= 400);
exception when duplicate_object then null; end $$;
create or replace function public.veli_izin_kanit() returns trigger
language plpgsql security definer set search_path = public as $$
declare h jsonb;
begin
  begin h := nullif(current_setting('request.headers', true), '')::jsonb; exception when others then h := null; end;
  new.ip := left(btrim(split_part(coalesce(h ->> 'cf-connecting-ip', h ->> 'x-real-ip', h ->> 'x-forwarded-for', ''), ',', 1)), 100);
  new.ip := nullif(new.ip, '');
  new.tarayici := nullif(left(coalesce(h ->> 'user-agent', ''), 400), '');
  return new;
end $$;
revoke all on function public.veli_izin_kanit() from public, anon, authenticated;
drop trigger if exists veli_izinleri_kanit on public.veli_izinleri;
create trigger veli_izinleri_kanit before insert on public.veli_izinleri for each row execute function public.veli_izin_kanit();

-- Onay geçmişi: şubenin öğretmeni bir velinin bütün kayıtlarını (ad, yakınlık, izinler, zaman, IP, tarayıcı) görür.
create or replace function public.ogt_veli_gecmis(p_ogrenci uuid) returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if not exists (select 1 from public.ogrenciler g where g.id = p_ogrenci and public.subede_yetkim('sinif_yonet', g.sube_id)) then
    raise exception 'Bu öğrencinin veli kaydını göremezsin.' using errcode = '42501';
  end if;
  return coalesce((select jsonb_agg(jsonb_build_object('surum', surum, 'ad', ad, 'yakinlik', yakinlik, 'izinler', izinler, 'zaman', zaman, 'ip', ip, 'tarayici', tarayici) order by id desc)
    from public.veli_izinleri where ogrenci_id = p_ogrenci), '[]'::jsonb);
end $$;
revoke all on function public.ogt_veli_gecmis(uuid) from public, anon, authenticated;
grant execute on function public.ogt_veli_gecmis(uuid) to authenticated;

-- ================================================================ 4. GÖNDERİM KAYDI
create table if not exists public.davet_gonderimleri (
  id         uuid primary key default gen_random_uuid(),
  davet_id   uuid not null references public.yarisma_davetleri(id) on delete cascade,
  yol        text not null check (yol in ('eposta','whatsapp','paylas','kopya')),
  durum      text not null default 'bekliyor' check (durum in ('bekliyor','gitti','hata','acildi')),
  hata       text check (char_length(hata) <= 300),
  gonderen   uuid references public.profiller(id) on delete set null,
  zaman      timestamptz not null default now()
);
create index if not exists davet_gonderimleri_davet on public.davet_gonderimleri (davet_id);
create index if not exists davet_gonderimleri_gonderen on public.davet_gonderimleri (gonderen, zaman);
alter table public.davet_gonderimleri enable row level security;
revoke all on public.davet_gonderimleri from public, anon, authenticated;

-- Davet eden öğretmen davetin velisine yazabilir mi: kendi daveti, bekliyor, öğrenci listesinde.
create or replace function public.davet_benim(p_davet uuid) returns public.yarisma_davetleri
language plpgsql stable security definer set search_path = public as $$
declare d public.yarisma_davetleri;
begin
  select * into d from public.yarisma_davetleri where id = p_davet;
  if d.id is null or d.davet_eden is distinct from auth.uid() then raise exception 'Bu daveti yalnız gönderen öğretmen veliye iletebilir.' using errcode = '42501'; end if;
  if d.durum <> 'bekliyor' then raise exception 'Bu davet yanıtlandı ya da geri çekildi.'; end if;
  if d.ogrenci_id is not null and not public.yarisma_ogrencim_mi(d.ogrenci_id) then raise exception 'Bu öğrenci artık listende değil.' using errcode = '42501'; end if;
  return d;
end $$;
revoke all on function public.davet_benim(uuid) from public, anon, authenticated;

-- 05XX… ya da 5XX… -> 905XX…; 00… -> …; yalnız rakam
create or replace function public.whatsapp_numara(p text) returns text
language sql immutable set search_path = public as $$
  select case when x ~ '^0[1-9][0-9]{9}$' then '90' || substr(x, 2)
              when x ~ '^5[0-9]{9}$' then '90' || x
              when x ~ '^00[1-9][0-9]{6,14}$' then substr(x, 3)
              when x ~ '^[1-9][0-9]{7,14}$' then x end
    from (select regexp_replace(coalesce(p, ''), '[^0-9]', '', 'g') x) y
$$;
revoke all on function public.whatsapp_numara(text) from public, anon, authenticated;

create or replace function public.ogt_davet_veli(p_davet uuid) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare d public.yarisma_davetleri := public.davet_benim(p_davet); g public.ogrenciler; y public.yarismalar;
begin
  select * into y from public.yarismalar where id = d.yarisma_id;
  if d.ogrenci_id is not null then select * into g from public.ogrenciler where id = d.ogrenci_id; end if;
  return jsonb_build_object(
    'dis', d.dis_id is not null,
    'yayinda', public.veli_surum() is not null,
    'izin', case when d.ogrenci_id is not null then public.veli_izni(d.ogrenci_id, 'iletisim') end,
    'telefon', case when public.whatsapp_numara(g.veli_telefon) is not null then g.veli_telefon end,
    'eposta', g.veli_eposta,
    'tanitim_kod', y.tanitim_kod, 'davet_metni', y.davet_metni,
    'gonderimler', coalesce((select jsonb_agg(jsonb_build_object('yol', yol, 'durum', durum, 'hata', hata, 'zaman', zaman) order by zaman desc)
      from public.davet_gonderimleri where davet_id = d.id), '[]'::jsonb));
end $$;

-- WhatsApp: sohbeti açacak numara. Sitedeki öğrencide veli izni ve geçerli numara şart; dışarıdaki öğrencide numara yoktur (kişiyi öğretmen seçer).
create or replace function public.ogt_davet_whatsapp(p_davet uuid) returns text
language plpgsql security definer set search_path = public as $$
declare d public.yarisma_davetleri := public.davet_benim(p_davet); v_n text;
begin
  if d.ogrenci_id is not null then
    if public.veli_izni(d.ogrenci_id, 'iletisim') is not true then raise exception 'Velisi yarışma davetlerine izin vermedi.' using errcode = '42501'; end if;
    select public.whatsapp_numara(veli_telefon) into v_n from public.ogrenciler where id = d.ogrenci_id;
    if v_n is null then raise exception 'Öğrenci kartında geçerli bir veli telefonu yok.'; end if;
  end if;
  insert into public.davet_gonderimleri (davet_id, yol, durum, gonderen) values (d.id, 'whatsapp', 'acildi', auth.uid());
  return v_n;
end $$;

-- Dışarıdaki öğrenci: öğretmen yazıyı paylaştı ya da kopyaladı (kayıt için).
create or replace function public.ogt_davet_paylasildi(p_davet uuid, p_yol text) returns void
language plpgsql security definer set search_path = public as $$
declare d public.yarisma_davetleri := public.davet_benim(p_davet);
begin
  if p_yol not in ('paylas', 'kopya') then raise exception 'Geçersiz yol.'; end if;
  if d.ogrenci_id is not null and public.veli_izni(d.ogrenci_id, 'iletisim') is not true then raise exception 'Velisi yarışma davetlerine izin vermedi.' using errcode = '42501'; end if;
  insert into public.davet_gonderimleri (davet_id, yol, durum, gonderen) values (d.id, p_yol, 'acildi', auth.uid());
end $$;

-- E-posta: davet-eposta işlevi öğretmenin oturumuyla çağırır, adres tarayıcıya dönmez.
create or replace function public.ogt_davet_eposta_hazirla(p_davet uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare d public.yarisma_davetleri := public.davet_benim(p_davet); v_e text; v_id uuid; v_ad text;
begin
  if d.ogrenci_id is null then raise exception 'Dışarıdaki öğrencinin e-postası tutulmaz.'; end if;
  if public.veli_izni(d.ogrenci_id, 'iletisim') is not true then raise exception 'Velisi yarışma davetlerine izin vermedi.' using errcode = '42501'; end if;
  select veli_eposta into v_e from public.ogrenciler where id = d.ogrenci_id;
  if v_e is null then raise exception 'Öğrenci kartında veli e-postası yok.'; end if;
  if (select count(*) from public.davet_gonderimleri where gonderen = auth.uid() and yol = 'eposta' and zaman > now() - interval '1 day') >= 40 then
    raise exception 'Bugün en çok 40 e-posta gönderebilirsin. Yarın yeniden dene.';
  end if;
  if exists (select 1 from public.davet_gonderimleri where davet_id = d.id and yol = 'eposta' and durum in ('bekliyor','gitti') and zaman > now() - interval '10 minutes') then
    raise exception 'Bu veliye az önce e-posta gönderildi.';
  end if;
  insert into public.davet_gonderimleri (davet_id, yol, durum, gonderen) values (d.id, 'eposta', 'bekliyor', auth.uid()) returning id into v_id;
  select coalesce(nullif(btrim(p.ad_soyad), ''), 'Öğretmen') into v_ad from public.profiller p where p.id = auth.uid();
  return jsonb_build_object('id', v_id, 'eposta', v_e, 'ogretmen', v_ad, 'yanit', (select email from auth.users where id = auth.uid()),
    'yarisma', (select ad from public.yarismalar where id = d.yarisma_id));
end $$;

-- Yalnız davet-eposta işlevi (service_role) sonucu yazar.
create or replace function public.davet_eposta_sonuc(p_id uuid, p_ok boolean, p_hata text) returns void
language sql security definer set search_path = public as $$
  update public.davet_gonderimleri set durum = case when p_ok then 'gitti' else 'hata' end, hata = case when p_ok then null else left(p_hata, 300) end
   where id = p_id and yol = 'eposta' and durum = 'bekliyor'
$$;

revoke all on function public.ogt_davet_veli(uuid), public.ogt_davet_whatsapp(uuid), public.ogt_davet_paylasildi(uuid, text),
  public.ogt_davet_eposta_hazirla(uuid), public.davet_eposta_sonuc(uuid, boolean, text) from public, anon, authenticated;
grant execute on function public.ogt_davet_veli(uuid), public.ogt_davet_whatsapp(uuid), public.ogt_davet_paylasildi(uuid, text),
  public.ogt_davet_eposta_hazirla(uuid) to authenticated;
grant execute on function public.davet_eposta_sonuc(uuid, boolean, text) to service_role;

commit;
