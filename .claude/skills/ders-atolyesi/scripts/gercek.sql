-- gercek.sh'nin uydurma verisi (gerçek kişi yok). Hesapları giriş sunucusu açtı; burada yalnız unvan, kurum, şube ve öğrenci bağlanır.
set session_replication_role = replica;
insert into public.kurumlar(ad) select 'Deneme Bilgi Evi' where not exists (select 1 from public.kurumlar where ad = 'Deneme Bilgi Evi');
update public.profiller p set durum = 'aktif', unvan = u.kod, yetkiler = u.yetkiler, zumre_id = (select zumre_id from public.dersler where kod = 'robotik')
  from public.unvanlar u where u.kod = regexp_replace(split_part(p.eposta, '@', 1), '2$', '');
insert into public.kurum_uyeleri(kisi_id, kurum_id, gorev)
  select p.id, k.id, case p.unvan when 'kurum_yoneticisi' then 'yonetici' else 'ogretmen' end
  from public.profiller p, public.kurumlar k where k.ad = 'Deneme Bilgi Evi' and p.unvan in ('ogretmen', 'zumre_baskani', 'kurum_yoneticisi');
insert into public.ogretmen_ders(ogretmen_id, ders_id, durum)
  select p.id, d.id, 'onaylandi' from public.profiller p, public.dersler d where p.unvan = 'ogretmen' and d.kod = 'robotik';
insert into public.subeler(id, ders_id, ogretmen_id, ad, kurum_id)
  select '00000000-0000-4000-8000-0000000000a1', d.id, p.id, 'Deneme 1', k.id
  from public.profiller p, public.dersler d, public.kurumlar k where p.eposta like 'ogretmen@%' and d.kod = 'robotik' and k.ad = 'Deneme Bilgi Evi';
insert into public.ogrenciler(sube_id, etiket, ad_soyad) values
  ('00000000-0000-4000-8000-0000000000a1', 'Ö01', 'Çınar Deneme'), ('00000000-0000-4000-8000-0000000000a1', 'Ö02', 'İpek Örnek');
