-- =========================
-- PROFILES
-- =========================
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now()
);

-- Auto-create a profile whenever someone signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1))
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Backfill profiles for accounts that already exist
insert into public.profiles (id, name)
select id, coalesce(raw_user_meta_data->>'name', split_part(email, '@', 1))
from auth.users
on conflict (id) do nothing;

-- =========================
-- EXPENSES
-- =========================
create table public.expenses (
  id uuid primary key default gen_random_uuid(),
  amount numeric(12,2) not null check (amount > 0),
  expense_date date not null default current_date,
  category text not null default 'Other',
  note text,
  paid_by uuid not null references public.profiles(id),
  is_shared boolean not null default false,
  -- percent of the expense the payer is responsible for (50 = equal split)
  payer_share numeric(5,2) not null default 50 check (payer_share between 0 and 100),
  created_by uuid not null default auth.uid() references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index expenses_date_idx on public.expenses (expense_date desc);

-- =========================
-- SETTLEMENTS
-- =========================
create table public.settlements (
  id uuid primary key default gen_random_uuid(),
  from_user uuid not null references public.profiles(id),
  to_user uuid not null references public.profiles(id),
  amount numeric(12,2) not null check (amount > 0),
  settled_on date not null default current_date,
  created_by uuid not null default auth.uid() references public.profiles(id),
  created_at timestamptz not null default now(),
  check (from_user <> to_user)
);

-- =========================
-- ROW LEVEL SECURITY
-- =========================
alter table public.profiles    enable row level security;
alter table public.expenses    enable row level security;
alter table public.settlements enable row level security;

-- Profiles: both of you can see each other; you can edit only your own
create policy "profiles readable by signed-in users"
  on public.profiles for select to authenticated using (true);
create policy "update own profile"
  on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

-- Expenses: everyone signed in can read all; write only your own entries
create policy "expenses readable by signed-in users"
  on public.expenses for select to authenticated using (true);
create policy "insert own expenses"
  on public.expenses for insert to authenticated
  with check (created_by = auth.uid());
create policy "update own expenses"
  on public.expenses for update to authenticated
  using (created_by = auth.uid()) with check (created_by = auth.uid());
create policy "delete own expenses"
  on public.expenses for delete to authenticated
  using (created_by = auth.uid());

-- Settlements: same pattern
create policy "settlements readable by signed-in users"
  on public.settlements for select to authenticated using (true);
create policy "insert own settlements"
  on public.settlements for insert to authenticated
  with check (created_by = auth.uid());
create policy "delete own settlements"
  on public.settlements for delete to authenticated
  using (created_by = auth.uid());