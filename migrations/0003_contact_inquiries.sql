-- 0003_contact_inquiries.sql
-- Public contact form submissions from kiru.tech homepage

CREATE TABLE IF NOT EXISTS public.contact_inquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  description text NOT NULL,
  slot text,
  status text NOT NULL DEFAULT 'new',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Row Level Security
ALTER TABLE public.contact_inquiries ENABLE ROW LEVEL SECURITY;

-- Allow anonymous website visitors to submit inquiries
CREATE POLICY "contact_inquiries_insert_anon"
  ON public.contact_inquiries
  FOR INSERT
  TO anon
  WITH CHECK (true);

-- Allow authenticated users (team) to read inquiries
CREATE POLICY "contact_inquiries_select_authenticated"
  ON public.contact_inquiries
  FOR SELECT
  TO authenticated
  USING (true);

-- Allow authenticated users (team) to mark inquiries as contacted
CREATE POLICY "contact_inquiries_update_authenticated"
  ON public.contact_inquiries
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);
