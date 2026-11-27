-- Matematik Bölümü Ders Notları — hesap sistemi veritabanı
-- Supabase panelinde: SQL Editor → New query → bu dosyanın tamamını yapıştır → Run.
-- Birden çok kez çalıştırmak güvenlidir.

-- Her kullanıcının ilerlemesi tek satırda durur.
--   veri  : { "mbdn.ilerleme": {...}, "mbdn.takvim": [...], ... }  (tarayıcıdaki kayıtların kopyası)
--   zaman : { "mbdn.ilerleme": 1764000000000, ... }               (her kaydın son değişme zamanı, ms)
create table if not exists public.ilerleme (
  user_id     uuid primary key references auth.users (id) on delete cascade,
  veri        jsonb not null default '{}'::jsonb,
  zaman       jsonb not null default '{}'::jsonb,
  guncellendi timestamptz not null default now()
);

-- Satır düzeyinde güvenlik: herkes YALNIZCA kendi satırını görebilir ve değiştirebilir.
alter table public.ilerleme enable row level security;

drop policy if exists "kendi ilerlemesini okur" on public.ilerleme;
drop policy if exists "kendi ilerlemesini ekler" on public.ilerleme;
drop policy if exists "kendi ilerlemesini gunceller" on public.ilerleme;
drop policy if exists "kendi ilerlemesini siler" on public.ilerleme;

create policy "kendi ilerlemesini okur" on public.ilerleme
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "kendi ilerlemesini ekler" on public.ilerleme
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "kendi ilerlemesini gunceller" on public.ilerleme
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "kendi ilerlemesini siler" on public.ilerleme
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Tablo izinleri: yalnızca giriş yapmış kullanıcılar (hangi satırı göreceklerini RLS belirler).
revoke all on table public.ilerleme from anon;
grant select, insert, update, delete on table public.ilerleme to authenticated;

-- Kötüye kullanıma karşı: bir kullanıcının kaydı 1 MB'ı geçemez.
alter table public.ilerleme drop constraint if exists ilerleme_boyut;
alter table public.ilerleme add constraint ilerleme_boyut check (pg_column_size(veri) < 1000000);
