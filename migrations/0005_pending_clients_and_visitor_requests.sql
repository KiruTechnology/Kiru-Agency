-- 0005_pending_clients_and_visitor_requests.sql
-- Tracks client signups awaiting email confirmation and admin approval

CREATE TABLE IF NOT EXISTS public.pending_clients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL UNIQUE,
  full_name text NOT NULL,
  status text NOT NULL DEFAULT 'pending_confirmation' CHECK (status IN ('pending_confirmation', 'confirmed', 'approved', 'rejected')),
  created_at timestamptz NOT NULL DEFAULT now(),
  confirmed_at timestamptz,
  approved_at timestamptz,
  approved_by uuid REFERENCES public.profiles(user_id)
);

ALTER TABLE public.pending_clients ENABLE ROW LEVEL SECURITY;

-- Admins can view all pending clients
CREATE POLICY "pending_clients_select_for_admins"
  ON public.pending_clients
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles ur
      WHERE ur.user_id = auth.uid() AND ur.role IN ('admin', 'manager')
    )
  );

-- Anyone can insert their own pending client record (self-signup)
CREATE POLICY "pending_clients_insert_self"
  ON public.pending_clients
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Unauthenticated cannot access (must sign up first)
-- No policy for anon, so they cannot read or insert

-- Index for quick lookups by email
CREATE INDEX IF NOT EXISTS idx_pending_clients_email ON public.pending_clients(email);
CREATE INDEX IF NOT EXISTS idx_pending_clients_status ON public.pending_clients(status);
