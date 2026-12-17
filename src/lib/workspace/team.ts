export async function listProfilesWithoutRole(): Promise<{
  user_id: string;
  email: string | null;
  full_name: string | null;
}[]> {
<<<<<<< HEAD
  const { data: rolesData, error: rolesError } = await supabase
    .from("user_roles")
    .select("user_id");
=======
  // Step 1: Fetch all user_ids that already have roles assigned
  const { data: rolesData } = await supabase.from("user_roles").select("user_id");
  const excludedIds = (rolesData ?? []).map((r) => r.user_id);

  // Step 2: Fetch profiles that don't have a role assigned
  // Note: profiles table does NOT have an email column (email lives in auth.users)
  // Email fetch from auth.users is commented out due to RLS restrictions on client
  let query = supabase
    .from("profiles")
    .select("user_id, full_name")
    .order("created_at", { ascending: false });

  if (excludedIds.length > 0) {
    query = query.not("user_id", "in", excludedIds);
  }

  const { data: profiles, error } = await query;
  if (error) throw error;

  return profiles.map((p) => ({
    user_id: p.user_id,
    full_name: p.full_name,
    email: null, // email not fetched from auth.users due to RLS restrictions
  }));
}
>>>>>>> 42a486113afcfe058f707adac2b89f76c286ef32

  throwOnError(rolesError);

  const excludedIds = Array.from(
    new Set((rolesData ?? []).map((r) => r.user_id).filter(Boolean))
  );

  let query = supabase
    .from("profiles")
    .select("user_id, full_name")
    .order("created_at", { ascending: false });

  if (excludedIds.length > 0) {
    const quotedList = `(${excludedIds.map((id) => `"${id}"`).join(",")})`;
    query = query.not("user_id", "in", quotedList);
  }

  const { data: profiles, error } = await query;
  throwOnError(error);

  return (profiles ?? []).map((p) => ({
    user_id: p.user_id,
    full_name: p.full_name,
    email: null,
  }));
}
