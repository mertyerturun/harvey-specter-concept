-- Retainer requests submitted through the site's contact form.
-- Written only by the server with the service role key; row level security denies every other role.

create table public.retainer_requests (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 2 and 120),
  email text not null check (char_length(email) between 3 and 254),
  company text check (char_length(company) <= 120),
  matter text not null check (char_length(matter) between 20 and 2000),
  -- Salted SHA-256 of the visitor's IP address: used for rate limiting, never the address itself
  ip_hash text not null check (char_length(ip_hash) = 64),
  user_agent text check (char_length(user_agent) <= 512)
);

comment on table public.retainer_requests is 'Retainer requests from the contact form. Server-side access only.';

-- Serves the rate-limit query: recent requests for one ip_hash
create index retainer_requests_ip_hash_created_at_idx
  on public.retainer_requests (ip_hash, created_at desc);

alter table public.retainer_requests enable row level security;

-- No policies on purpose: the anon and authenticated roles can neither read nor write.
-- The service role bypasses RLS and is only ever used by the server.
revoke all on table public.retainer_requests from anon, authenticated;
