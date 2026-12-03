-- Entry fee per category: staff propose, the Super Admin approves. Server-only (no browser access).
create table category_fees (
  category text primary key,
  approved_amount_kes int check (approved_amount_kes >= 0 and approved_amount_kes <= 100000),
  proposed_amount_kes int check (proposed_amount_kes >= 0 and proposed_amount_kes <= 100000),
  proposed_by uuid references auth.users on delete set null, proposed_at timestamptz,
  approved_by uuid references auth.users on delete set null, approved_at timestamptz);
alter table category_fees enable row level security;
revoke all on category_fees from anon, authenticated;
insert into category_fees (category) select distinct category from divisions;
alter table contestants
  add column payment_phone text, add column payment_amount_kes int,
  add column payment_verified_by uuid references auth.users on delete set null, add column payment_verified_at timestamptz;
insert into event_settings (key, value) values ('payment_method', 'null'::jsonb) on conflict (key) do nothing;
-- review_contestant now looks up the approved fee of the contestant's category (see applied version in Supabase).
