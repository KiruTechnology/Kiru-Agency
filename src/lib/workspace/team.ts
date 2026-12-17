import { supabase } from "@/integrations/supabase/client";
import { throwOnError } from "./shared";

export async function updateWorkspaceTeamProfile(input: { userId: string; fullName: string; jobTitle: string }) {
  const { data, error } = await supabase.from("profiles")
    .update({ full_name: input.fullName, job_title: input.jobTitle })
    .eq("user_id", input.userId)
    .select("user_id")
    .single();
  throwOnError(error);
  return data;
}

export async function assignWorkspaceRole(input: {
  userId: string;
  role: "admin" | "manager" | "staff";
}) {
  const { data, error } = await supabase.from("user_roles").insert({
    user_id: input.userId,
    role: input.role,
  }).select("user_id").single();
  throwOnError(error);
  return data;
}

export async function listProfilesWithoutRole(): Promise<{
  user_id: string;
  email: string | null;
  full_name: string | null;
}[]> {
  // Step 1: Fetch all user_ids that already have roles assigned
  const { data: rolesData } = await supabase.from("user_roles").select("user_id");
  const excludedIds = (rolesData ?? []).map((r) => r.user_id);

  // Step 2: Fetch profiles that don't have a role assigned
  // Note: profiles table does NOT have an email column (email lives in auth.users)
  let query = supabase
    .from("profiles")
    .select("user_id, full_name")
    .order("created_at", { ascending: false });

  if (excludedIds.length > 0) {
    query = query.not("user_id", "in", excludedIds);
  }

  const { data: profiles, error } = await query;
  if (error) throw error;

  // Step 3: Fetch emails from auth.users for these profile user_ids
  const profileIds = profiles.map((p) => p.user_id);
  let emails: Record<string, string | null> = {};

  if (profileIds.length > 0) {
    const { data: authUsers } = await (supabase as any)
      .from("auth.users")
      .select("id, email")
      .in("id", profileIds);

    if (authUsers) {
      emails = Object.fromEntries(authUsers.map((u: any) => [u.id, u.email]));
    }
  }

  return profiles.map((p) => ({
    user_id: p.user_id,
    full_name: p.full_name,
    email: emails[p.user_id] ?? null,
  }));
}

export async function getWorkspaceUsers(): Promise<{
  user_id: string;
  email: string;
  full_name: string | null;
  role: string;
}[]> {
  const { data, error } = await supabase.rpc("get_workspace_directory");
  throwOnError(error);

  return (data || []).map((d: any) => ({
    user_id: d.user_id,
    email: d.email,
    full_name: d.full_name,
    role: d.role,
  }));
}
