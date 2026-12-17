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
  email: string;
  full_name: string | null;
}[]> {
  const { data, error } = await supabase
    .from("profiles")
    .select("user_id, email, full_name")
    .not("user_id", "in", `(SELECT user_id FROM public.user_roles)`)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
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
