ALTER TABLE public.projects
  ADD COLUMN progress smallint NOT NULL DEFAULT 0
  CHECK (progress BETWEEN 0 AND 100);

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT _user_id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_id = auth.uid() AND role = _role
    )
$$;
REVOKE ALL ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated;

CREATE OR REPLACE FUNCTION public.get_workspace_directory()
RETURNS TABLE (
  user_id uuid,
  email text,
  full_name text,
  job_title text,
  profile_status text,
  role public.app_role
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
  SELECT p.user_id, u.email, p.full_name, p.job_title, p.status, ur.role
  FROM public.profiles p
  JOIN auth.users u ON u.id = p.user_id
  JOIN public.user_roles ur ON ur.user_id = p.user_id
  WHERE public.has_role(auth.uid(), 'admin'::public.app_role)
     OR public.has_role(auth.uid(), 'manager'::public.app_role)
     OR public.has_role(auth.uid(), 'staff'::public.app_role)
$$;
REVOKE ALL ON FUNCTION public.get_workspace_directory() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_workspace_directory() TO authenticated;

CREATE OR REPLACE FUNCTION public.create_workspace_task(
  _project_id uuid,
  _assignee_id uuid,
  _title text,
  _description text,
  _status public.task_status,
  _priority text,
  _due_at timestamptz,
  _created_by uuid
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_task_id uuid;
BEGIN
  IF _created_by IS DISTINCT FROM auth.uid() THEN
    RAISE EXCEPTION 'A task must be created by the signed-in user';
  END IF;

  INSERT INTO public.tasks (
    project_id, title, description, status, priority, due_at, created_by
  ) VALUES (
    _project_id, _title, coalesce(_description, ''), _status,
    coalesce(_priority, 'medium'), _due_at, _created_by
  )
  RETURNING id INTO v_task_id;

  IF _assignee_id IS NOT NULL THEN
    INSERT INTO public.task_assignees (task_id, user_id, assigned_by)
    VALUES (v_task_id, _assignee_id, _created_by);
  END IF;

  RETURN v_task_id;
END;
$$;
REVOKE ALL ON FUNCTION public.create_workspace_task(uuid, uuid, text, text, public.task_status, text, timestamptz, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.create_workspace_task(uuid, uuid, text, text, public.task_status, text, timestamptz, uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.create_workspace_conversation(_title text, _created_by uuid)
RETURNS uuid
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_conversation_id uuid;
BEGIN
  IF _created_by IS DISTINCT FROM auth.uid() THEN
    RAISE EXCEPTION 'A conversation must be created by the signed-in user';
  END IF;
  IF _title IS NULL OR btrim(_title) = '' THEN
    RAISE EXCEPTION 'A conversation title is required';
  END IF;

  INSERT INTO public.conversations (title, created_by)
  VALUES (btrim(_title), _created_by)
  RETURNING id INTO v_conversation_id;

  INSERT INTO public.conversation_members (conversation_id, user_id, added_by)
  VALUES (v_conversation_id, _created_by, _created_by);
  RETURN v_conversation_id;
END;
$$;
REVOKE ALL ON FUNCTION public.create_workspace_conversation(text, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.create_workspace_conversation(text, uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.provision_first_admin(_account_email text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
DECLARE
  v_user_id uuid;
BEGIN
  IF _account_email IS NULL OR btrim(_account_email) = '' THEN
    RAISE EXCEPTION 'An account email is required';
  END IF;
  PERFORM pg_advisory_xact_lock(hashtext('kiru-first-admin-bootstrap'));

  SELECT u.id INTO v_user_id
  FROM auth.users u
  WHERE lower(u.email) = lower(btrim(_account_email))
    AND u.email_confirmed_at IS NOT NULL
  LIMIT 1;
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'No confirmed account was found for that email';
  END IF;

  IF EXISTS (SELECT 1 FROM public.user_roles WHERE role = 'admin'::public.app_role) THEN
    IF EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_id = v_user_id AND role = 'admin'::public.app_role
    ) THEN
      RETURN true;
    END IF;
    RAISE EXCEPTION 'An administrator already exists; use the normal role-management process';
  END IF;

  INSERT INTO public.user_roles (user_id, role)
  VALUES (v_user_id, 'admin'::public.app_role)
  ON CONFLICT (user_id, role) DO NOTHING;
  RETURN true;
END;
$$;
REVOKE ALL ON FUNCTION public.provision_first_admin(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.provision_first_admin(text) TO service_role;
