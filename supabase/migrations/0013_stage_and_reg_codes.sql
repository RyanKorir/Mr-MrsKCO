insert into event_settings (key, value) values ('public_stage', '"registration"') on conflict (key) do update set value = '"registration"';
alter table contestants alter column referral_code set default 'REG-' || upper(substr(md5(random()::text), 1, 8));
