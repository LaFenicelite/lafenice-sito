-- ═══════════════════════════════════════════════════════════════════════
-- La Fenice — Migrazione 002 · Ordini + Spedizioni + Tracking
-- ═══════════════════════════════════════════════════════════════════════
-- Idempotente: eseguibile più volte senza rompere lo schema esistente.
-- Da eseguire nel SQL Editor di Supabase.

-- ─── EXTEND ORDERS ────────────────────────────────────────────────────
-- La tabella orders esiste dalla migrazione 001, la arricchiamo.

alter table public.orders
  add column if not exists order_number text unique,
  add column if not exists currency text not null default 'EUR',
  add column if not exists subtotal numeric(10, 2) not null default 0,
  add column if not exists shipping_cost numeric(10, 2) not null default 0,
  add column if not exists tax_amount numeric(10, 2) not null default 0,
  add column if not exists notes text,
  add column if not exists paid_at timestamptz,
  add column if not exists shipped_at timestamptz,
  add column if not exists delivered_at timestamptz;

-- Sostituiamo il constraint di status con uno più ricco (drop + re-add)
alter table public.orders drop constraint if exists orders_status_check;
alter table public.orders add constraint orders_status_check check (
  status in (
    'pending',       -- creato, non ancora pagato
    'paid',          -- pagamento ricevuto
    'preparing',     -- in preparazione in magazzino
    'shipped',       -- corriere ha ritirato
    'in_transit',    -- in viaggio
    'out_for_delivery', -- in consegna oggi
    'delivered',     -- consegnato
    'cancelled',     -- annullato dall'utente o da noi
    'returned',      -- reso rientrato
    'refunded'       -- rimborsato
  )
);

-- Trigger: genera order_number automatico al primo insert
create or replace function public.generate_order_number()
returns trigger as $$
declare
  next_num integer;
begin
  if new.order_number is null then
    -- Formato: LF-2026-000001 (anno + progressivo 6 cifre)
    select coalesce(max(cast(substring(order_number from 9) as integer)), 0) + 1
      into next_num
      from public.orders
     where order_number like 'LF-' || to_char(now(), 'YYYY') || '-%';
    new.order_number := 'LF-' || to_char(now(), 'YYYY') || '-' || lpad(next_num::text, 6, '0');
  end if;
  return new;
end;
$$ language plpgsql;

drop trigger if exists orders_generate_number on public.orders;
create trigger orders_generate_number
  before insert on public.orders
  for each row execute function public.generate_order_number();

-- ─── SHIPMENTS ──────────────────────────────────────────────────────────
-- 1 ordine può avere N spedizioni (parziali). Ogni spedizione ha 1 corriere.
create table if not exists public.shipments (
  id uuid primary key default uuid_generate_v4(),
  order_id uuid not null references public.orders(id) on delete cascade,
  carrier text not null,                  -- "BRT", "GLS", "Poste", "DHL", "Sendcloud"
  tracking_number text not null,
  tracking_url text,                      -- URL corriere per tracking
  status text not null default 'pending' check (
    status in ('pending', 'picked_up', 'in_transit', 'out_for_delivery', 'delivered', 'exception')
  ),
  estimated_delivery date,
  actual_delivery timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists shipments_order_id_idx on public.shipments(order_id);
create index if not exists shipments_tracking_idx on public.shipments(tracking_number);

drop trigger if exists shipments_set_updated_at on public.shipments;
create trigger shipments_set_updated_at
  before update on public.shipments
  for each row execute function public.set_updated_at();

-- ─── TRACKING EVENTS ────────────────────────────────────────────────────
-- Timeline eventi per ogni shipment. Popolato da webhook corriere.
create table if not exists public.tracking_events (
  id uuid primary key default uuid_generate_v4(),
  shipment_id uuid not null references public.shipments(id) on delete cascade,
  status text not null,               -- codice status normalizzato
  description text not null,          -- descrizione umana (es. "Consegnato al destinatario")
  location text,                      -- città/hub
  event_at timestamptz not null,      -- quando è avvenuto l'evento (fuso corriere)
  raw_data jsonb,                     -- payload originale dal corriere (per debugging)
  created_at timestamptz not null default now()
);

create index if not exists tracking_events_shipment_idx on public.tracking_events(shipment_id, event_at desc);

-- ─── ADDRESSES (opzionale ma utile) ─────────────────────────────────────
-- Indirizzi salvati dell'utente per checkout più veloce.
create table if not exists public.addresses (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  label text,                          -- "Casa", "Ufficio", "Salone"
  recipient_name text not null,
  street text not null,
  street_number text,
  postal_code text not null,
  city text not null,
  province text,                       -- sigla provincia italiana (FG, MI, RM)
  country text not null default 'IT',
  phone text,
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists addresses_user_idx on public.addresses(user_id);

drop trigger if exists addresses_set_updated_at on public.addresses;
create trigger addresses_set_updated_at
  before update on public.addresses
  for each row execute function public.set_updated_at();

-- ═══ ROW LEVEL SECURITY ═════════════════════════════════════════════════

alter table public.shipments enable row level security;
alter table public.tracking_events enable row level security;
alter table public.addresses enable row level security;

-- shipments: leggibili solo dal proprietario dell'ordine
drop policy if exists shipments_select_own on public.shipments;
create policy shipments_select_own on public.shipments
  for select using (
    exists (
      select 1 from public.orders o
      where o.id = shipments.order_id and o.user_id = auth.uid()
    )
  );

-- tracking_events: idem
drop policy if exists tracking_events_select_own on public.tracking_events;
create policy tracking_events_select_own on public.tracking_events
  for select using (
    exists (
      select 1 from public.shipments s
      join public.orders o on o.id = s.order_id
      where s.id = tracking_events.shipment_id and o.user_id = auth.uid()
    )
  );

-- addresses: proprietario read/write
drop policy if exists addresses_select_own on public.addresses;
create policy addresses_select_own on public.addresses
  for select using (auth.uid() = user_id);

drop policy if exists addresses_insert_own on public.addresses;
create policy addresses_insert_own on public.addresses
  for insert with check (auth.uid() = user_id);

drop policy if exists addresses_update_own on public.addresses;
create policy addresses_update_own on public.addresses
  for update using (auth.uid() = user_id);

drop policy if exists addresses_delete_own on public.addresses;
create policy addresses_delete_own on public.addresses
  for delete using (auth.uid() = user_id);

-- ─── FUNZIONE PUBBLICA: tracking by number + email ──────────────────────
-- Permette a NON-loggati di tracciare l'ordine se hanno codice + email.
-- Bypass RLS con security definer (ma restringiamo ai dati minimi).
create or replace function public.public_track_order(
  p_order_number text,
  p_email text
) returns table (
  order_number text,
  status text,
  shipped_at timestamptz,
  delivered_at timestamptz,
  carrier text,
  tracking_number text,
  tracking_url text,
  events jsonb
) as $$
begin
  return query
  select
    o.order_number,
    o.status,
    o.shipped_at,
    o.delivered_at,
    s.carrier,
    s.tracking_number,
    s.tracking_url,
    coalesce(
      (select jsonb_agg(jsonb_build_object(
        'status', te.status,
        'description', te.description,
        'location', te.location,
        'event_at', te.event_at
      ) order by te.event_at desc)
       from public.tracking_events te
       where te.shipment_id = s.id),
      '[]'::jsonb
    ) as events
  from public.orders o
  join auth.users u on u.id = o.user_id
  left join public.shipments s on s.order_id = o.id
  where o.order_number = p_order_number
    and lower(u.email) = lower(p_email);
end;
$$ language plpgsql security definer;

-- Consentiamo l'esecuzione a chiunque (anche non loggati)
grant execute on function public.public_track_order(text, text) to anon, authenticated;
