-- 0006_project_budget_and_reports.sql
-- Add budget tracking fields to projects and create reports infrastructure

-- Add paid_amount and remaining_amount to projects
ALTER TABLE public.projects
  ADD COLUMN IF NOT EXISTS paid_amount NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (paid_amount >= 0),
  ADD COLUMN IF NOT EXISTS remaining_amount NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (remaining_amount >= 0);

-- Create project_payments table for tracking individual payments
CREATE TABLE IF NOT EXISTS public.project_payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  amount NUMERIC(12, 2) NOT NULL CHECK (amount > 0),
  payment_date timestamptz NOT NULL DEFAULT now(),
  payment_method text DEFAULT 'bank_transfer',
  reference text,
  notes text,
  recorded_by uuid NOT NULL REFERENCES public.profiles(user_id),
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.project_payments TO authenticated;
GRANT ALL ON public.project_payments TO service_role;
ALTER TABLE public.project_payments ENABLE ROW LEVEL SECURITY;

-- Staff can view payments for projects they can access
CREATE POLICY "project_payments_select_for_staff"
  ON public.project_payments
  FOR SELECT
  TO authenticated
  USING (
    public.has_role(auth.uid(), 'admin'::public.app_role)
    OR public.has_role(auth.uid(), 'manager'::public.app_role)
    OR public.has_role(auth.uid(), 'staff'::public.app_role)
  );

-- Managers can insert payments
CREATE POLICY "project_payments_insert_for_managers"
  ON public.project_payments
  FOR INSERT
  TO authenticated
  WITH CHECK (
    public.has_role(auth.uid(), 'admin'::public.app_role)
    OR public.has_role(auth.uid(), 'manager'::public.app_role)
  );

-- Index for fast queries
CREATE INDEX IF NOT EXISTS idx_project_payments_project_id ON public.project_payments(project_id);
CREATE INDEX IF NOT EXISTS idx_project_payments_recorded_by ON public.project_payments(recorded_by);
CREATE INDEX IF NOT EXISTS idx_projects_paid_amount ON public.projects(paid_amount);
CREATE INDEX IF NOT EXISTS idx_projects_remaining_amount ON public.projects(remaining_amount);

-- Trigger to update remaining_amount when paid_amount changes
CREATE OR REPLACE FUNCTION public.update_project_remaining_amount()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public, pg_temp
AS $$
BEGIN
  NEW.remaining_amount = GREATEST(NEW.budget_amount - NEW.paid_amount, 0);
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS projects_remaining_amount_trigger ON public.projects;
CREATE TRIGGER projects_remaining_amount_trigger
  BEFORE UPDATE ON public.projects
  FOR EACH ROW
  EXECUTE FUNCTION public.update_project_remaining_amount();
