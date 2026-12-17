-- 0008_link_pending_clients_to_profiles.sql
-- Link pending_clients to profiles via user_id so client signups don't
-- appear in the staff "Pending workspace access" section.

-- Add user_id column to pending_clients
ALTER TABLE public.pending_clients
  ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES public.profiles(user_id) ON DELETE CASCADE;

-- Index for quick lookups
CREATE INDEX IF NOT EXISTS idx_pending_clients_user_id ON public.pending_clients(user_id);

-- Allow admins to read user_id
-- (existing SELECT policy on pending_clients already covers authenticated admins/managers)
