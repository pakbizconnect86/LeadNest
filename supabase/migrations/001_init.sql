-- LeadNest schema. Run in Supabase SQL editor (or `supabase db push`).

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text check (char_length(full_name) <= 100),
  language text not null default 'en' check (language in ('en','ur')),
  created_at timestamptz not null default now()
);

-- Written ONLY by the server (service role / payment webhook). Users can read their own row.
create table public.subscriptions (
  user_id uuid primary key references auth.users(id) on delete cascade,
  plan text not null default 'free' check (plan in ('free','pro')),
  status text not null default 'active' check (status in ('active','canceled','past_due')),
  provider text,
  provider_customer_id text,
  current_period_end timestamptz,
  updated_at timestamptz not null default now()
);

create table public.clients (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 120),
  email text check (char_length(email) <= 254),
  phone text check (char_length(phone) <= 30),
  company text check (char_length(company) <= 120),
  created_at timestamptz not null default now()
);
create index on public.clients (user_id, created_at desc);

create table public.client_notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  client_id uuid not null references public.clients(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.client_notes (client_id, created_at desc);

create table public.reminders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  client_id uuid not null references public.clients(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 200),
  due_at timestamptz not null,
  completed boolean not null default false,
  completed_at timestamptz,
  created_at timestamptz not null default now()
);
create index on public.reminders (user_id, completed, due_at);

create table public.quotations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  client_id uuid references public.clients(id) on delete set null,
  number text not null check (char_length(number) between 1 and 40),
  client_name text not null check (char_length(client_name) between 1 and 120),
  client_email text check (char_length(client_email) <= 254),
  client_company text check (char_length(client_company) <= 120),
  currency text not null default 'USD' check (currency in ('USD','PKR')),
  discount_percent numeric(5,2) not null default 0 check (discount_percent between 0 and 100),
  created_at timestamptz not null default now(),
  unique (user_id, number)
);

create table public.quotation_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  quotation_id uuid not null references public.quotations(id) on delete cascade,
  description text not null check (char_length(description) between 1 and 300),
  quantity numeric(12,2) not null check (quantity > 0),
  unit_price numeric(14,2) not null check (unit_price >= 0)
);
create index on public.quotation_items (quotation_id);

-- ---------- Row Level Security ----------
alter table public.profiles enable row level security;
alter table public.subscriptions enable row level security;
alter table public.clients enable row level security;
alter table public.client_notes enable row level security;
alter table public.reminders enable row level security;
alter table public.quotations enable row level security;
alter table public.quotation_items enable row level security;

create policy "own profile read" on public.profiles for select using (id = auth.uid());
create policy "own profile update" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());
-- subscriptions: read-only for users; no insert/update/delete policy => only service role can write.
create policy "own subscription read" on public.subscriptions for select using (user_id = auth.uid());

create policy "own clients" on public.clients for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Child tables: row must be yours AND the parent must be yours.
create policy "own notes" on public.client_notes for all
  using (user_id = auth.uid())
  with check (user_id = auth.uid() and exists (select 1 from public.clients c where c.id = client_id and c.user_id = auth.uid()));
create policy "own reminders" on public.reminders for all
  using (user_id = auth.uid())
  with check (user_id = auth.uid() and exists (select 1 from public.clients c where c.id = client_id and c.user_id = auth.uid()));
create policy "own quotations" on public.quotations for all
  using (user_id = auth.uid())
  with check (user_id = auth.uid() and (client_id is null or exists (select 1 from public.clients c where c.id = client_id and c.user_id = auth.uid())));
create policy "own quotation items" on public.quotation_items for all
  using (user_id = auth.uid())
  with check (user_id = auth.uid() and exists (select 1 from public.quotations q where q.id = quotation_id and q.user_id = auth.uid()));

-- ---------- Plan verification & limits (server-side) ----------
create or replace function public.is_pro(uid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.subscriptions
    where user_id = uid and plan = 'pro' and status = 'active'
      and (current_period_end is null or current_period_end > now())
  );
$$;
revoke execute on function public.is_pro(uuid) from public, anon, authenticated;

create or replace function public.enforce_client_limit() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_pro(new.user_id)
     and (select count(*) from public.clients where user_id = new.user_id) >= 10 then
    raise exception 'PLAN_LIMIT_CLIENTS: free plan allows 10 clients';
  end if;
  return new;
end $$;
create trigger clients_limit before insert on public.clients
  for each row execute function public.enforce_client_limit();

create or replace function public.enforce_reminder_limit() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.completed = false
     and (tg_op = 'INSERT' or old.completed = true)
     and not public.is_pro(new.user_id)
     and (select count(*) from public.reminders
          where user_id = new.user_id and completed = false and id <> new.id) >= 5 then
    raise exception 'PLAN_LIMIT_REMINDERS: free plan allows 5 active reminders';
  end if;
  return new;
end $$;
create trigger reminders_limit before insert or update on public.reminders
  for each row execute function public.enforce_reminder_limit();

-- ---------- New user bootstrap ----------
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name) values (new.id, left(new.raw_user_meta_data->>'full_name', 100));
  insert into public.subscriptions (user_id) values (new.id);
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();
