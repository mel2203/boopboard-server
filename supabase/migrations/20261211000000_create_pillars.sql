create table public.pillars (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 80),
  description text not null default '' check (char_length(description) <= 500),
  emoji text not null default '✨' check (char_length(emoji) between 1 and 16),
  color text not null default '#F2D15F' check (color ~ '^#[0-9A-Fa-f]{6}$'),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index pillars_user_name_unique
  on public.pillars (user_id, lower(name));

create index pillars_user_sort_order_idx
  on public.pillars (user_id, sort_order, created_at);

alter table public.pillars enable row level security;

revoke all on table public.pillars from anon, authenticated;
grant select, insert, update, delete on table public.pillars to authenticated;

create policy "Users can read their own pillars"
  on public.pillars for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can create their own pillars"
  on public.pillars for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update their own pillars"
  on public.pillars for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete their own pillars"
  on public.pillars for delete to authenticated
  using ((select auth.uid()) = user_id);

create or replace function public.set_pillars_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := pg_catalog.now();
  return new;
end;
$$;

create trigger pillars_set_updated_at
  before update on public.pillars
  for each row execute function public.set_pillars_updated_at();
