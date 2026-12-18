-- 0009_fix_workspace_directory.sql
-- Ensure get_workspace_directory returns only users with workspace roles,
-- matching the DM selector. Uses INNER JOIN on user_roles so pending staff
-- (no role yet) are excluded from both GroupMemberSelector and DM Select.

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
