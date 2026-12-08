create table sponsors (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 60),
  logo_url text not null, link_url text, sort int not null default 0, active boolean not null default true, created_at timestamptz default now());
alter table sponsors enable row level security;
revoke all on sponsors from anon, authenticated;
insert into storage.buckets (id, name, public) values ('sponsor-logos', 'sponsor-logos', true) on conflict do nothing;
insert into sponsors (name, logo_url, sort) values
  ('Wanderlust Tea & Tours', '/sponsors/wanderlust-tea-tours.jpg', 1), ('Dibrik Group', '/sponsors/dibrik-group.jpg', 2), ('Dwell Events Limited', '/sponsors/dwell-events.jpg', 3);
