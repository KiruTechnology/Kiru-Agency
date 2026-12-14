ALTER TABLE public.profiles ADD COLUMN username text;
UPDATE public.profiles
SET username = left(coalesce(nullif(trim(both '._-' from lower(regexp_replace(coalesce(nullif(full_name, ''), 'member'), '[^a-zA-Z0-9._-]+', '-', 'g'))), ''), 'member'), 16) || '-' || substr(replace(user_id::text, '-', ''), 1, 8)
WHERE username IS NULL OR btrim(username) = '';
ALTER TABLE public.profiles ALTER COLUMN username SET NOT NULL;
ALTER TABLE public.profiles ADD CONSTRAINT profiles_username_format CHECK (username ~ '^[a-z0-9][a-z0-9._-]{2,29}$');
CREATE UNIQUE INDEX profiles_username_lower_idx ON public.profiles (lower(username));

DROP POLICY IF EXISTS "Managers can update team profiles" ON public.profiles;
CREATE POLICY "Administrators can update team profiles" ON public.profiles FOR UPDATE TO authenticated
USING ((select public.has_role((select auth.uid()), 'admin'::public.app_role)))
WITH CHECK ((select public.has_role((select auth.uid()), 'admin'::public.app_role)));

CREATE OR REPLACE FUNCTION public.handle_new_kiru_profile()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_base text;
  v_username text;
  v_counter integer := 0;
BEGIN
  v_base := lower(regexp_replace(
    coalesce(nullif(btrim(NEW.raw_user_meta_data ->> 'username'), ''), nullif(NEW.raw_user_meta_data ->> 'full_name', ''), nullif(NEW.raw_user_meta_data ->> 'name', ''), split_part(coalesce(NEW.email, ''), '@', 1), 'user'),
    '[^a-zA-Z0-9._-]+', '-', 'g'
  ));
  v_base := trim(both '._-' from v_base);
  IF length(v_base) < 3 THEN v_base := 'user'; END IF;
  v_base := left(v_base, 30);
  PERFORM pg_advisory_xact_lock(hashtext(v_base));
  v_username := v_base;
  WHILE EXISTS (SELECT 1 FROM public.profiles p WHERE lower(p.username) = v_username) LOOP
    v_counter := v_counter + 1;
    v_username := left(v_base, 30 - length(v_counter::text) - 1) || '-' || v_counter::text;
  END LOOP;
  INSERT INTO public.profiles (user_id, full_name, avatar_url, username)
  VALUES (
    NEW.id,
    coalesce(nullif(NEW.raw_user_meta_data ->> 'full_name', ''), nullif(NEW.raw_user_meta_data ->> 'name', ''), split_part(coalesce(NEW.email, ''), '@', 1), ''),
    nullif(NEW.raw_user_meta_data ->> 'avatar_url', ''),
    v_username
  ) ON CONFLICT (user_id) DO NOTHING;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.handle_new_kiru_profile() FROM PUBLIC, anon, authenticated;

ALTER TABLE public.clients ADD COLUMN client_user_id uuid REFERENCES public.profiles(user_id) ON DELETE SET NULL;
CREATE UNIQUE INDEX clients_client_user_id_unique ON public.clients(client_user_id) WHERE client_user_id IS NOT NULL;
CREATE INDEX clients_client_user_id_idx ON public.clients(client_user_id);
DROP POLICY IF EXISTS "Staff can view clients" ON public.clients;
CREATE POLICY "Staff and linked clients can view client records" ON public.clients FOR SELECT TO authenticated USING (
  (select public.has_role((select auth.uid()), 'admin'::public.app_role)) OR
  (select public.has_role((select auth.uid()), 'manager'::public.app_role)) OR
  (select public.has_role((select auth.uid()), 'staff'::public.app_role)) OR
  client_user_id = (select auth.uid())
);

DROP POLICY IF EXISTS "Staff can view projects" ON public.projects;
CREATE POLICY "Staff and linked clients can view projects" ON public.projects FOR SELECT TO authenticated USING (
  (select public.has_role((select auth.uid()), 'admin'::public.app_role)) OR
  (select public.has_role((select auth.uid()), 'manager'::public.app_role)) OR
  (select public.has_role((select auth.uid()), 'staff'::public.app_role)) OR
  client_id IN (SELECT c.id FROM public.clients c WHERE c.client_user_id = (select auth.uid()))
);

DROP POLICY IF EXISTS "Managers and task assignees can view tasks" ON public.tasks;
CREATE POLICY "Team and project clients can view tasks" ON public.tasks FOR SELECT TO authenticated USING (
  (select public.has_role((select auth.uid()), 'admin'::public.app_role)) OR
  (select public.has_role((select auth.uid()), 'manager'::public.app_role)) OR
  EXISTS (SELECT 1 FROM public.task_assignees ta WHERE ta.task_id = tasks.id AND ta.user_id = (select auth.uid())) OR
  project_id IN (SELECT p.id FROM public.projects p WHERE p.client_id IN (SELECT c.id FROM public.clients c WHERE c.client_user_id = (select auth.uid())))
);

CREATE TABLE public.project_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  created_by uuid NOT NULL REFERENCES public.profiles(user_id) ON DELETE CASCADE,
  request_type text NOT NULL CHECK (request_type IN ('requirement', 'feature_request')),
  title text NOT NULL CHECK (length(btrim(title)) BETWEEN 3 AND 160),
  description text NOT NULL DEFAULT '' CHECK (length(description) <= 5000),
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'reviewing', 'accepted', 'in_progress', 'completed', 'declined')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.project_requests TO authenticated;
GRANT ALL ON public.project_requests TO service_role;
ALTER TABLE public.project_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Team and request owners can view project requests" ON public.project_requests FOR SELECT TO authenticated USING (
  (select public.has_role((select auth.uid()), 'admin'::public.app_role)) OR
  (select public.has_role((select auth.uid()), 'manager'::public.app_role)) OR
  (select public.has_role((select auth.uid()), 'staff'::public.app_role)) OR
  (request_type = 'feature_request' AND created_by = (select auth.uid()) AND project_id IN (
    SELECT p.id FROM public.projects p WHERE p.client_id IN (SELECT c.id FROM public.clients c WHERE c.client_user_id = (select auth.uid()))
  ))
);
CREATE POLICY "Team and linked clients can create project requests" ON public.project_requests FOR INSERT TO authenticated WITH CHECK (
  (
    ((select public.has_role((select auth.uid()), 'admin'::public.app_role)) OR
     (select public.has_role((select auth.uid()), 'manager'::public.app_role)) OR
     (select public.has_role((select auth.uid()), 'staff'::public.app_role)))
    AND created_by = (select auth.uid())
    AND request_type = 'requirement'
  ) OR (
    request_type = 'feature_request'
    AND created_by = (select auth.uid())
    AND project_id IN (SELECT p.id FROM public.projects p WHERE p.client_id IN (SELECT c.id FROM public.clients c WHERE c.client_user_id = (select auth.uid())))
  )
);
CREATE POLICY "Workspace members can update project requests" ON public.project_requests FOR UPDATE TO authenticated
USING (
  (select public.has_role((select auth.uid()), 'admin'::public.app_role)) OR
  (select public.has_role((select auth.uid()), 'manager'::public.app_role)) OR
  (select public.has_role((select auth.uid()), 'staff'::public.app_role))
)
WITH CHECK (
  (select public.has_role((select auth.uid()), 'admin'::public.app_role)) OR
  (select public.has_role((select auth.uid()), 'manager'::public.app_role)) OR
  (select public.has_role((select auth.uid()), 'staff'::public.app_role))
);
CREATE POLICY "Administrators can delete project requests" ON public.project_requests FOR DELETE TO authenticated
USING ((select public.has_role((select auth.uid()), 'admin'::public.app_role)));
CREATE INDEX project_requests_project_created_idx ON public.project_requests(project_id, created_at DESC);
CREATE INDEX project_requests_created_by_idx ON public.project_requests(created_by);
CREATE TRIGGER project_requests_updated_at BEFORE UPDATE ON public.project_requests FOR EACH ROW EXECUTE FUNCTION public.update_kiru_updated_at();

CREATE TABLE public.client_meeting_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  requested_by uuid NOT NULL REFERENCES public.profiles(user_id) ON DELETE CASCADE,
  requested_at timestamptz NOT NULL,
  duration_minutes integer NOT NULL DEFAULT 30 CHECK (duration_minutes BETWEEN 15 AND 120),
  message text NOT NULL DEFAULT '' CHECK (length(message) <= 2000),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'declined', 'cancelled')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.client_meeting_requests TO authenticated;
GRANT ALL ON public.client_meeting_requests TO service_role;
ALTER TABLE public.client_meeting_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Team and linked clients can view meeting requests" ON public.client_meeting_requests FOR SELECT TO authenticated USING (
  (select public.has_role((select auth.uid()), 'admin'::public.app_role)) OR
  (select public.has_role((select auth.uid()), 'manager'::public.app_role)) OR
  (select public.has_role((select auth.uid()), 'staff'::public.app_role)) OR
  (requested_by = (select auth.uid()) AND project_id IN (
    SELECT p.id FROM public.projects p WHERE p.client_id IN (SELECT c.id FROM public.clients c WHERE c.client_user_id = (select auth.uid()))
  ))
);
CREATE POLICY "Linked clients can request project meetings" ON public.client_meeting_requests FOR INSERT TO authenticated WITH CHECK (
  requested_by = (select auth.uid()) AND project_id IN (
    SELECT p.id FROM public.projects p WHERE p.client_id IN (SELECT c.id FROM public.clients c WHERE c.client_user_id = (select auth.uid()))
  )
);
CREATE POLICY "Managers can manage meeting requests" ON public.client_meeting_requests FOR UPDATE TO authenticated
USING (
  (select public.has_role((select auth.uid()), 'admin'::public.app_role)) OR
  (select public.has_role((select auth.uid()), 'manager'::public.app_role))
)
WITH CHECK (
  (select public.has_role((select auth.uid()), 'admin'::public.app_role)) OR
  (select public.has_role((select auth.uid()), 'manager'::public.app_role))
);
CREATE INDEX client_meeting_requests_project_created_idx ON public.client_meeting_requests(project_id, created_at DESC);
CREATE INDEX client_meeting_requests_requested_by_idx ON public.client_meeting_requests(requested_by);
CREATE TRIGGER client_meeting_requests_updated_at BEFORE UPDATE ON public.client_meeting_requests FOR EACH ROW EXECUTE FUNCTION public.update_kiru_updated_at();

CREATE OR REPLACE FUNCTION public.validate_client_meeting_request_time()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
BEGIN
  IF NEW.requested_at <= now() THEN
    RAISE EXCEPTION 'Choose a future meeting time';
  END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER client_meeting_requests_future_time BEFORE INSERT OR UPDATE OF requested_at ON public.client_meeting_requests FOR EACH ROW EXECUTE FUNCTION public.validate_client_meeting_request_time();

CREATE OR REPLACE FUNCTION public.link_client_account(_client_id uuid, _account_email text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_user_id uuid;
BEGIN
  IF NOT (select public.has_role((select auth.uid()), 'admin'::public.app_role)) THEN
    RAISE EXCEPTION 'Only an administrator can link a client account';
  END IF;
  SELECT u.id INTO v_user_id
  FROM auth.users u
  WHERE lower(u.email) = lower(btrim(_account_email))
    AND u.email_confirmed_at IS NOT NULL
  LIMIT 1;
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'No confirmed account was found for that email';
  END IF;
  IF EXISTS (SELECT 1 FROM public.clients c WHERE c.client_user_id = v_user_id AND c.id <> _client_id) THEN
    RAISE EXCEPTION 'That account is already linked to another client';
  END IF;
  UPDATE public.clients SET client_user_id = v_user_id WHERE id = _client_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Client record not found';
  END IF;
  RETURN true;
END;
$$;
REVOKE ALL ON FUNCTION public.link_client_account(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.link_client_account(uuid, text) TO authenticated, service_role;
