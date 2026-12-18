import { supabase } from "@/integrations/supabase/client";
import { throwOnError } from "./shared";

export async function assignWorkspaceRole(input: {
  userId: string;
  role: "admin" | "manager" | "staff";
  currentUserId: string;
}) {
  // Rule: System rejects a second admin — check current admin count before assigning admin
  if (input.role === "admin") {
    const { data: existingAdmins } = await supabase
      .from("user_roles")
      .select("user_id")
      .eq("role", "admin");
    const adminCount = existingAdmins?.length ?? 0;
    if (adminCount > 0) {
      throw new Error("A workspace admin already exists. Only one admin is allowed.");
    }
  }

  // Remove any existing roles for this user first, then assign the new one
  // (prevents duplicate user_role rows when shifting roles back and forth)
  const { error: deleteError } = await supabase
    .from("user_roles")
    .delete()
    .eq("user_id", input.userId);
  if (deleteError) throw deleteError;

  const { data, error } = await supabase.from("user_roles").insert({
    user_id: input.userId,
    role: input.role,
  }).select("user_id").single();
  throwOnError(error);
  return data;
}

export async function changeWorkspaceRole(input: {
  userId: string;
  role: "admin" | "manager" | "staff";
  currentUserId: string;
}) {
  // Rule: Admin can never change their own role
  if (input.userId === input.currentUserId) {
    throw new Error("You cannot change your own role.");
  }

  // Rule: System rejects a second admin — check current admin count before assigning admin
  if (input.role === "admin") {
    const { data: existingAdmins } = await supabase
      .from("user_roles")
      .select("user_id")
      .eq("role", "admin");
    const adminCount = existingAdmins?.length ?? 0;
    if (adminCount > 0) {
      throw new Error("A workspace admin already exists. Only one admin is allowed.");
    }
  }

  // Remove any existing roles for this user, then assign the new one
  const { error: deleteError } = await supabase
    .from("user_roles")
    .delete()
    .eq("user_id", input.userId);
  if (deleteError) throw deleteError;

  const { data, error } = await supabase.from("user_roles").insert({
    user_id: input.userId,
    role: input.role,
  }).select("user_id, role").single();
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
  const roleIds = new Set((rolesData ?? []).map((r) => r.user_id).filter(Boolean));

  // Step 2: Fetch all user_ids that are pending clients (client signups, not staff)
  const { data: pendingClientsData } = await supabase
    .from("pending_clients")
    .select("user_id");
  const pendingClientIds = new Set(
    (pendingClientsData ?? []).map((r) => r.user_id).filter(Boolean),
  );

  // Step 3: Fetch all profiles and filter client-side (avoids PostgREST .not("in", array) syntax issues)
  const { data: profiles, error } = await supabase
    .from("profiles")
    .select("user_id, full_name")
    .order("created_at", { ascending: false });
  if (error) throw error;

  return (profiles ?? [])
    .filter((p) => !roleIds.has(p.user_id) && !pendingClientIds.has(p.user_id))
    .map((p) => ({
      user_id: p.user_id,
      full_name: p.full_name,
      email: null,
    }));
}
    
export async function updateWorkspaceTeamProfile(input: {
  userId: string;
  fullName?: string | null;
  jobTitle?: string | null;
}) {
  const updates: Record<string, string | null> = {};

  if (input.fullName !== undefined) {
    updates.full_name = input.fullName;
  }
  if (input.jobTitle !== undefined) {
    updates.job_title = input.jobTitle;
  }

  const { data, error } = await supabase
    .from("profiles")
    .update(updates)
    .eq("user_id", input.userId)
    .select("user_id, full_name, job_title")
    .maybeSingle();

  throwOnError(error);

  if (!data) {
    throw new Error(
      "No profile was updated. Check that the user exists and your account has permission to edit this profile."
    );
  }

  return data;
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

