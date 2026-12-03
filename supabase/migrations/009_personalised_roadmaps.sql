create table if not exists public.roadmap_orders (
  id uuid primary key default gen_random_uuid(),
  order_reference text not null unique,
  name text not null,
  email text not null,
  linkedin_url text,
  answers jsonb not null default '{}'::jsonb,
  additional_context text,
  resume_path text,
  razorpay_order_id text not null unique,
  razorpay_payment_id text unique,
  amount integer not null default 19900 check (amount = 19900),
  currency text not null default 'INR' check (currency = 'INR'),
  status text not null default 'pending_payment' check (status in ('pending_payment','paid','in_progress','completed','delivered')),
  deliverable_path text,
  delivery_message_id text,
  delivery_error text,
  paid_at timestamptz,
  completed_at timestamptz,
  delivered_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists roadmap_orders_status_updated_idx on public.roadmap_orders(status, updated_at desc);
create index if not exists roadmap_orders_email_created_idx on public.roadmap_orders(lower(email), created_at desc);

alter table public.roadmap_orders enable row level security;
revoke all on public.roadmap_orders from anon, authenticated;
grant select, insert, update on public.roadmap_orders to service_role;
