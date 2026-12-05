alter table public.roadmap_orders drop constraint if exists roadmap_orders_amount_check;
alter table public.roadmap_orders add constraint roadmap_orders_amount_check check (amount in (9950, 19900));
alter table public.roadmap_orders add column if not exists discount_code text;
alter table public.roadmap_orders add column if not exists discount_amount integer not null default 0 check (discount_amount in (0, 9950));
create index if not exists roadmap_orders_discount_code_idx on public.roadmap_orders(discount_code) where discount_code is not null;
