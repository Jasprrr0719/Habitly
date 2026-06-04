-- ============================================================
--  Habitly — Datenbank-Schema
--  Im Supabase SQL-Editor ausführen (Dashboard > SQL Editor).
-- ============================================================

-- ----------------------------------------------------------------
-- PROFILES: 1:1 mit auth.users, wird per Trigger automatisch befüllt.
-- ----------------------------------------------------------------
create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  email       text,
  full_name   text,
  avatar_url  text,
  height_cm   integer,
  weight_kg   integer,
  age         integer,
  created_at  timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Profile ist nur für den Eigentümer sichtbar"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Profil darf vom Eigentümer aktualisiert werden"
  on public.profiles for update
  using (auth.uid() = id);

-- Profil bei jeder Neuregistrierung automatisch anlegen.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data ->> 'full_name',
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ----------------------------------------------------------------
-- HABITS
-- ----------------------------------------------------------------
create table if not exists public.habits (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null references auth.users(id) on delete cascade,
  title          text not null check (char_length(title) between 1 and 80),
  icon           text not null default 'activity',
  color          text not null default '#3B82F6',
  category       text check (category in ('mindfulness','personal','health','work')),
  reminder_time  text, -- "HH:MM", optional
  created_at     timestamptz not null default now()
);

create index if not exists habits_user_id_idx on public.habits(user_id);

alter table public.habits enable row level security;

create policy "Habits: select eigene"
  on public.habits for select using (auth.uid() = user_id);
create policy "Habits: insert eigene"
  on public.habits for insert with check (auth.uid() = user_id);
create policy "Habits: update eigene"
  on public.habits for update using (auth.uid() = user_id);
create policy "Habits: delete eigene"
  on public.habits for delete using (auth.uid() = user_id);

-- ----------------------------------------------------------------
-- HABIT_COMPLETIONS: ein Eintrag pro (habit, tag)
-- ----------------------------------------------------------------
create table if not exists public.habit_completions (
  id            uuid primary key default gen_random_uuid(),
  habit_id      uuid not null references public.habits(id) on delete cascade,
  user_id       uuid not null references auth.users(id) on delete cascade,
  completed_on  date not null default current_date,
  created_at    timestamptz not null default now(),
  unique (habit_id, completed_on)
);

create index if not exists completions_user_date_idx
  on public.habit_completions(user_id, completed_on);

alter table public.habit_completions enable row level security;

create policy "Completions: select eigene"
  on public.habit_completions for select using (auth.uid() = user_id);
create policy "Completions: insert eigene"
  on public.habit_completions for insert with check (auth.uid() = user_id);
create policy "Completions: delete eigene"
  on public.habit_completions for delete using (auth.uid() = user_id);
