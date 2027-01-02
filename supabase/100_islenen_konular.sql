-- Ders Atölyesi · 100 · Yoklaması alınmamış derste işlenen konular (docs/MIMARI.md 6.11)
-- Siteden önceki haftaların yoklaması yok. Öğretmen o haftalardan birinde iki konu işlediyse (örnek: gelmeyen öğretmenin dersine
-- de girdi) Derslerim takvimi bunu bilemez, sonraki konuları bir geriden sayar. Buraya yalnız öyle dersler yazılır:
-- bir satır = o gün işlenen bir konu. Yoklama, devam, kazanım ve öğrenci sayfası bu tabloya bakmaz.
-- Şubeyi gören okur. Siteden yazılmaz. Tekrar çalıştırılabilir.
create table if not exists public.islenen_konular (
  sube_id   uuid not null references public.subeler(id) on delete cascade,
  tarih     date not null,
  oturum_id uuid not null references public.oturumlar(id) on delete cascade,
  olusturma timestamptz not null default now(),
  primary key (sube_id, tarih, oturum_id)
);
alter table public.islenen_konular enable row level security;
revoke all on public.islenen_konular from public, anon, authenticated;
grant select on public.islenen_konular to authenticated;
drop policy if exists islenen_oku on public.islenen_konular;
create policy islenen_oku on public.islenen_konular for select to authenticated using (public.subeyi_gorur_mu(sube_id));
