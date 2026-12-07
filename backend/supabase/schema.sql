-- ExploreMate AI — Supabase (PostgreSQL) schema. Run in the Supabase SQL editor.
-- The device_id column is the owner key: an anonymous per-install id (guest) or 'u_<auth user id>' (signed in).
-- The backend uses the SERVICE ROLE key; RLS is enabled with no public policies,
-- so the anon key can never read these tables directly.

create table if not exists saved_places (
  device_id text not null,
  place_id text not null,
  place jsonb not null,
  saved_at timestamptz not null default now(),
  primary key (device_id, place_id)
);

create table if not exists recent_places (
  device_id text not null,
  place_id text not null,
  place jsonb not null,
  explored_at timestamptz not null default now(),
  primary key (device_id, place_id)
);

create table if not exists preferences (
  device_id text primary key,
  language text not null default 'en',
  theme text not null default 'system',
  voice_id text,
  speech_rate real not null default 1,
  updated_at timestamptz not null default now()
);

-- Cache of grounded place info + AI explanations (shared across users).
create table if not exists place_cache (
  cache_key text primary key,
  value jsonb not null,
  expires_at timestamptz not null
);
create index if not exists place_cache_expires_idx on place_cache (expires_at);

-- Daily AI usage per device (enforces the free-tier budget).
create table if not exists ai_usage (
  device_id text not null,
  day date not null default current_date,
  count int not null default 0,
  primary key (device_id, day)
);

alter table saved_places enable row level security;
alter table recent_places enable row level security;
alter table preferences enable row level security;
alter table place_cache enable row level security;
alter table ai_usage enable row level security;

create or replace function increment_ai_usage(p_device text, p_limit int)
returns int language plpgsql security definer as $$
declare c int;
begin
  insert into ai_usage(device_id, day, count) values (p_device, current_date, 1)
  on conflict (device_id, day) do update set count = ai_usage.count + 1
  where ai_usage.count < p_limit
  returning count into c;
  return coalesce(c, -1); -- -1 => limit reached
end $$;
