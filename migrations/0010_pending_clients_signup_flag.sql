-- 0010_pending_clients_signup_flag.sql
-- Add flag to pending_clients to distinguish self-signup from admin-created records.
-- This allows filtering clients that came through the public signup flow.

ALTER TABLE public.pending_clients
  ADD COLUMN IF NOT EXISTS added_via_signup BOOLEAN NOT NULL DEFAULT false;

-- Index for quick lookups by signup origin
CREATE INDEX IF NOT EXISTS idx_pending_clients_added_via_signup ON public.pending_clients(added_via_signup);
