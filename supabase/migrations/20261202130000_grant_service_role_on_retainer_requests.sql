-- Newer Supabase projects no longer grant Data API roles access to tables created in SQL.
-- The server writes with the service role, so it needs explicit rights on this table.
-- anon and authenticated stay revoked: the browser can never read or write requests.

grant usage on schema public to service_role;
grant select, insert on table public.retainer_requests to service_role;
