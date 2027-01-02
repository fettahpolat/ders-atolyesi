-- Ders Atölyesi · 99 · Ara tatil ve yarıyıl hafta sonu derslerini de kapsar (docs/MIMARI.md 5.5)
-- MEB takvimi tatilleri pazartesi-cuma yazar (16-20 Kasım, 25 Ocak - 5 Şubat, 8-12 Mart). Takvime de öyle girildiği için
-- cumartesi ve pazar şubelerinde o hafta ders varmış gibi oturum numarası veriliyordu. Bitiş, haftanın pazarına uzar.
-- Yalnız 13 ile gelen üç genel olayın bitişi değişir; elle değiştirilmiş olaya, yoklamaya ve şubenin şu anki konusuna dokunmaz.
-- Tatilden önceki hafta sonu (14-15 Kasım, 23-24 Ocak, 6-7 Mart) ders haftasıdır. Kurum ders yapıyorsa telafi günü eklenir.
-- Tekrar çalıştırılabilir.
update public.takvim_olaylari o set bitis = v.yeni
  from (values
    ('ara_tatil', date '2026-11-16', date '2026-11-20', date '2026-11-22'),
    ('yariyil',   date '2027-01-25', date '2027-02-05', date '2027-02-07'),
    ('ara_tatil', date '2027-03-08', date '2027-03-12', date '2027-03-14')
  ) as v(tur, bas, eski, yeni)
 where o.tur = v.tur and o.baslangic = v.bas and o.bitis = v.eski
   and o.kurum_id is null and o.sube_id is null and o.ders_yok;
