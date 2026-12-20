create table stages (
  id serial primary key, name text not null check (char_length(name) between 2 and 60), description text,
  event_date date, event_time text, venue text, note text, sort int not null default 0, created_at timestamptz default now());
alter table stages enable row level security; revoke all on stages from anon, authenticated;
alter table contestants
  add column stage_id int references stages(id) on delete set null,
  add column stage_state text not null default 'active' check (stage_state in ('active', 'eliminated', 'withdrawn'));
create index contestants_stage_idx on contestants (stage_id);
create table contestant_stage_log (
  id bigserial primary key, contestant_id uuid not null references contestants(id) on delete cascade,
  from_stage int, to_stage int, decision text not null, note text,
  decided_by uuid references auth.users on delete set null, decided_at timestamptz default now());
alter table contestant_stage_log enable row level security; revoke all on contestant_stage_log from anon, authenticated;
insert into stages (name, description, sort) values
  ('Auditions', 'Selected contestants audition in front of the judges.', 1),
  ('Semi-finals', 'The strongest contestants from the auditions compete again.', 2),
  ('Grand Finale', 'The finalists take the stage on 24 April 2027.', 3);
create or replace view public_contestants as
select id, division_id, contestant_no, referral_code, photo_path, bio,
  case when is_minor then split_part(full_name,' ',1) else coalesce(stage_name, full_name) end as display_name, thumb_path
from contestants where status = 'approved' and stage_state = 'active';
