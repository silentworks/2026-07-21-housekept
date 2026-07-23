-- This is a schema file for the database

create table people (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  rotation_order integer not null,
  created_at    timestamptz not null default now()
);

create table cleaning_schedule (
  id            uuid primary key default gen_random_uuid(),
  person_id     uuid not null references people(id) on delete cascade,
  date          date not null,
  status        text not null default 'scheduled'
                check (status in ('scheduled', 'completed', 'missed', 'swapped')),
  swapped_with  uuid references people(id) on delete set null,
  notes         text,
  created_at    timestamptz not null default now(),
  unique (date)
);

alter table people enable row level security;
alter table cleaning_schedule enable row level security;

create policy "Public read access" on people for select using (true);
create policy "Authenticated write access" on people
  for all to authenticated using (true) with check (true);

create policy "Public read access" on cleaning_schedule for select using (true);
create policy "Authenticated write access" on cleaning_schedule
  for all to authenticated using (true) with check (true);

