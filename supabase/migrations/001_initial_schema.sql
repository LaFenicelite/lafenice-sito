-- ═══════════════════════════════════════════════════════════════════════
-- La Fenice — Schema iniziale Supabase
-- ═══════════════════════════════════════════════════════════════════════
-- Da eseguire nel SQL Editor di Supabase dashboard.
-- Crea tabelle profiles, actions_log, favorites, orders + policies RLS.

-- ─── EXTENSION ──────────────────────────────────────────────────────────
create extension if not exists "uuid-ossp";

-- ═══ 1. profiles ═════════════════════════════════════════════════════════
-- 1 riga per ogni utente Supabase Auth. Legata a auth.users via id.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  gender text not null check (gender in ('F', 'M', 'X')),
  problem text not null check (
    problem in (
      'cute-sensibile', 'secchezza', 'trattati',
      'forfora', 'caduta', 'ricostruzione'
    )
  ),
  current_points integer not null default 15,
  cumulated_points integer not null default 15,
  days_with_us integer not null default 0,
  products_in_ritual integer not null default 0,
  actions_completed integer not null default 1,
  last_activity_days integer not null default 0,
  gdpr_accepted_at timestamptz not null default now(),
  marketing_consent boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists profiles_created_at_idx on public.profiles(created_at desc);

-- Trigger auto-update di updated_at
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- ═══ 2. actions_log ═════════════════════════════════════════════════════
-- Storico delle azioni compiute dall'utente (per Indice di Cura + statistiche).
create table if not exists public.actions_log (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  action_id text not null,      -- es. "acqua-tiepida", "massaggio-5"
  action_category text,          -- "specific" | "general"
  points_earned integer not null default 0,
  completed_at timestamptz not null default now()
);

create index if not exists actions_log_user_id_idx on public.actions_log(user_id, completed_at desc);

-- ═══ 3. favorites ═══════════════════════════════════════════════════════
-- Preferiti (cuoricino) — un prodotto per riga.
create table if not exists public.favorites (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  product_slug text not null,
  added_at timestamptz not null default now(),
  unique (user_id, product_slug)
);

create index if not exists favorites_user_id_idx on public.favorites(user_id);

-- ═══ 4. orders ══════════════════════════════════════════════════════════
-- Ordini + relazione ai prodotti acquistati (per riscatto sconti punti).
create table if not exists public.orders (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'pending' check (
    status in ('pending', 'confirmed', 'shipped', 'delivered', 'cancelled')
  ),
  total_amount numeric(10, 2) not null,
  points_used integer not null default 0,
  points_earned integer not null default 0,
  discount_amount numeric(10, 2) not null default 0,
  shipping_address jsonb,
  tracking_number text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists orders_user_id_idx on public.orders(user_id, created_at desc);

drop trigger if exists orders_set_updated_at on public.orders;
create trigger orders_set_updated_at
  before update on public.orders
  for each row execute function public.set_updated_at();

-- ═══ 5. order_items ═════════════════════════════════════════════════════
create table if not exists public.order_items (
  id uuid primary key default uuid_generate_v4(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_slug text not null,
  quantity integer not null default 1,
  unit_price numeric(10, 2) not null
);

create index if not exists order_items_order_id_idx on public.order_items(order_id);

-- ═══════════════════════════════════════════════════════════════════════
-- ROW LEVEL SECURITY (RLS)
-- ═══════════════════════════════════════════════════════════════════════
-- Ogni utente vede solo i propri dati.

alter table public.profiles enable row level security;
alter table public.actions_log enable row level security;
alter table public.favorites enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- profiles: leggi e aggiorna solo il tuo
drop policy if exists profiles_select_own on public.profiles;
create policy profiles_select_own on public.profiles
  for select using (auth.uid() = id);

drop policy if exists profiles_insert_own on public.profiles;
create policy profiles_insert_own on public.profiles
  for insert with check (auth.uid() = id);

drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own on public.profiles
  for update using (auth.uid() = id);

-- actions_log
drop policy if exists actions_log_select_own on public.actions_log;
create policy actions_log_select_own on public.actions_log
  for select using (auth.uid() = user_id);

drop policy if exists actions_log_insert_own on public.actions_log;
create policy actions_log_insert_own on public.actions_log
  for insert with check (auth.uid() = user_id);

-- favorites
drop policy if exists favorites_select_own on public.favorites;
create policy favorites_select_own on public.favorites
  for select using (auth.uid() = user_id);

drop policy if exists favorites_insert_own on public.favorites;
create policy favorites_insert_own on public.favorites
  for insert with check (auth.uid() = user_id);

drop policy if exists favorites_delete_own on public.favorites;
create policy favorites_delete_own on public.favorites
  for delete using (auth.uid() = user_id);

-- orders
drop policy if exists orders_select_own on public.orders;
create policy orders_select_own on public.orders
  for select using (auth.uid() = user_id);

drop policy if exists orders_insert_own on public.orders;
create policy orders_insert_own on public.orders
  for insert with check (auth.uid() = user_id);

-- order_items: leggibili solo se ordine tuo
drop policy if exists order_items_select_own on public.order_items;
create policy order_items_select_own on public.order_items
  for select using (
    exists (
      select 1 from public.orders o
      where o.id = order_items.order_id and o.user_id = auth.uid()
    )
  );

drop policy if exists order_items_insert_own on public.order_items;
create policy order_items_insert_own on public.order_items
  for insert with check (
    exists (
      select 1 from public.orders o
      where o.id = order_items.order_id and o.user_id = auth.uid()
    )
  );

-- ═══════════════════════════════════════════════════════════════════════
-- FUNCTIONS di utility (opzionali, per dopo)
-- ═══════════════════════════════════════════════════════════════════════

-- Aggiungi punti a un profilo + logga l'azione
create or replace function public.log_action(
  p_action_id text,
  p_category text,
  p_points integer
)
returns void as $$
begin
  insert into public.actions_log (user_id, action_id, action_category, points_earned)
  values (auth.uid(), p_action_id, p_category, p_points);

  update public.profiles
  set
    current_points = least(100, current_points + p_points),
    cumulated_points = cumulated_points + p_points,
    actions_completed = actions_completed + 1,
    last_activity_days = 0
  where id = auth.uid();
end;
$$ language plpgsql security definer;
