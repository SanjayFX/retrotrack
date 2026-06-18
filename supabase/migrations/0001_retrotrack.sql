create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

create or replace function public.current_profile_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role
  from public.profiles
  where id = auth.uid();
$$;

create or replace function public.is_scrum_master()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(public.current_profile_role() = 'scrum_master', false);
$$;

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null,
  email text not null unique,
  role text not null check (role in ('scrum_master', 'team_member', 'product_owner')),
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.sprints (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  goal text,
  start_date date,
  end_date date,
  status text not null default 'planned' check (status in ('active', 'completed', 'planned')),
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  constraint sprints_valid_dates
    check (start_date is null or end_date is null or start_date <= end_date)
);

create table if not exists public.action_items (
  id uuid primary key default gen_random_uuid(),
  sprint_id uuid not null references public.sprints (id) on delete cascade,
  title text not null,
  description text,
  category text not null check (category in ('start', 'stop', 'continue')),
  owner_id uuid references public.profiles (id) on delete set null,
  priority text not null default 'medium' check (priority in ('high', 'medium', 'low')),
  status text not null default 'todo' check (status in ('todo', 'in_progress', 'done')),
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_sprints_status on public.sprints (status);
create index if not exists idx_sprints_created_by on public.sprints (created_by);
create index if not exists idx_action_items_sprint_id on public.action_items (sprint_id);
create index if not exists idx_action_items_owner_id on public.action_items (owner_id);
create index if not exists idx_action_items_status on public.action_items (status);
create index if not exists idx_action_items_priority on public.action_items (priority);
create index if not exists idx_action_items_category on public.action_items (category);

drop trigger if exists set_action_items_updated_at on public.action_items;
create trigger set_action_items_updated_at
before update on public.action_items
for each row
execute function public.set_updated_at();

alter table public.profiles enable row level security;
alter table public.sprints enable row level security;
alter table public.action_items enable row level security;

drop policy if exists "profiles_read_authenticated" on public.profiles;
create policy "profiles_read_authenticated"
on public.profiles
for select
to authenticated
using (true);

drop policy if exists "sprints_read_authenticated" on public.sprints;
create policy "sprints_read_authenticated"
on public.sprints
for select
to authenticated
using (true);

drop policy if exists "action_items_read_authenticated" on public.action_items;
create policy "action_items_read_authenticated"
on public.action_items
for select
to authenticated
using (true);

drop policy if exists "profiles_insert_self" on public.profiles;
create policy "profiles_insert_self"
on public.profiles
for insert
to authenticated
with check (id = auth.uid());

drop policy if exists "profiles_update_self" on public.profiles;
create policy "profiles_update_self"
on public.profiles
for update
to authenticated
using (id = auth.uid())
with check (id = auth.uid() and role in ('scrum_master', 'team_member', 'product_owner'));

drop policy if exists "profiles_scrum_master_all" on public.profiles;
create policy "profiles_scrum_master_all"
on public.profiles
for all
to authenticated
using (public.is_scrum_master())
with check (public.is_scrum_master());

drop policy if exists "sprints_scrum_master_all" on public.sprints;
create policy "sprints_scrum_master_all"
on public.sprints
for all
to authenticated
using (public.is_scrum_master())
with check (public.is_scrum_master());

drop policy if exists "action_items_scrum_master_all" on public.action_items;
create policy "action_items_scrum_master_all"
on public.action_items
for all
to authenticated
using (public.is_scrum_master())
with check (public.is_scrum_master());

drop policy if exists "action_items_team_member_update_owned" on public.action_items;
create policy "action_items_team_member_update_owned"
on public.action_items
for update
to authenticated
using (
  public.current_profile_role() = 'team_member'
  and owner_id = auth.uid()
)
with check (
  public.current_profile_role() = 'team_member'
  and owner_id = auth.uid()
);
