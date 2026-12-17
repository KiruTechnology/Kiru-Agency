export async function listProfilesWithoutRole(): Promise<{
  user_id: string;
  email: string | null;
  full_name: string | null;
}[]> {
  const { data: rolesData, error: rolesError } = await supabase
    .from("user_roles")
    .select("user_id");

 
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
