create table message_templates (
  key text primary key, name text not null, subject text not null check (char_length(subject) <= 150), body text not null check (char_length(body) <= 2000),
  auto_send boolean not null default false, updated_by uuid references auth.users on delete set null, updated_at timestamptz default now());
alter table message_templates enable row level security; revoke all on message_templates from anon, authenticated;
create table message_log (
  id bigserial primary key, contestant_id uuid references contestants(id) on delete set null, template_key text, channel text not null default 'email',
  to_address text, subject text, status text not null, sent_by uuid references auth.users on delete set null, batch text, sent_at timestamptz default now());
create index message_log_sent_idx on message_log (sent_at desc);
alter table message_log enable row level security; revoke all on message_log from anon, authenticated;
-- Default templates (registration_received and approved are automatic; the others are manual) are seeded in the applied migration.
