-- This is a seed file for the database

create extension if not exists pgcrypto;

do $$
begin
  if not exists (select 1 from auth.users where email = 'admin@example.com') then
    insert into auth.users (id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
    values (
      '00000000-0000-0000-0000-000000000001',
      'authenticated',
      'authenticated',
      'admin@example.com',
      crypt('password123', gen_salt('bf')),
      now(),
      '{"provider": "email", "providers": ["email"]}',
      '{"sub": "00000000-0000-0000-0000-000000000001", "email": "admin@example.com", "email_verified": true, "phone_verified": false}',
      now(),
      now()
    );

    insert into auth.identities (id, provider, provider_id, user_id, identity_data, last_sign_in_at, created_at, updated_at)
    values (
      '00000000-0000-0000-0000-000000000002',
      'email',
      '00000000-0000-0000-0000-000000000001',
      '00000000-0000-0000-0000-000000000001',
      '{"sub": "00000000-0000-0000-0000-000000000001", "email": "admin@example.com", "email_verified": true, "phone_verified": false}',
      now(),
      now(),
      now()
    );
  end if;
end;
$$;

insert into people (name, rotation_order) values
  ('My My', 1),
  ('Faye Faye', 2),
  ('Ize', 3),
  ('Dave', 4);

with dates as (
  select generate_series('2026-07-20'::date, '2027-07-19'::date, '1 day'::interval)::date as date
),
numbered_dates as (
  select date, row_number() over (order by date) - 1 as rn from dates
)
insert into cleaning_schedule (person_id, date)
select p.id, nd.date
from numbered_dates nd
join people p on p.rotation_order = (nd.rn % 4) + 1
order by nd.date;
