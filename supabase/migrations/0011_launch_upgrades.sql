-- Thumbnails (public, cacheable) and optional manual M-Pesa payment check (off until a fee is set).
alter table contestants add column thumb_path text, add column payment_ref text,
  add column payment_status text not null default 'not_required' check (payment_status in ('not_required','claimed','verified','waived'));
create unique index contestants_payment_ref_unique on contestants (upper(payment_ref)) where payment_ref is not null;
alter table fashion_week_applications add column thumb_path text;
insert into storage.buckets (id, name, public) values ('contestant-thumbs', 'contestant-thumbs', true) on conflict do nothing;
create or replace view public_contestants as
select id, division_id, contestant_no, referral_code, photo_path, bio,
  case when is_minor then split_part(full_name,' ',1) else coalesce(stage_name, full_name) end as display_name,
  thumb_path
from contestants where status = 'approved';
create view public_fashion_week as
select id, kind, full_name as display_name, bio, links, photo_path, thumb_path
from fashion_week_applications where status = 'approved';
revoke all on public_fashion_week from anon, authenticated;
grant select on public_fashion_week to anon, authenticated;
insert into event_settings (key, value) values ('entry_fee_kes', 'null'::jsonb), ('entry_pay_instructions', '""'::jsonb) on conflict (key) do nothing;
-- review_contestant now also requires a verified or waived payment whenever an entry fee is set (see applied version in Supabase).
