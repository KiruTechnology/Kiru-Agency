import { supabase } from "@/integrations/supabase/client";
import { throwOnError } from "./shared";

export async function createWorkspaceProject(
  input: { clientId: string; name: string; description: string; dueDate: string | null },
  createdBy: string,
) {
  const { data, error } = await supabase.from("projects").insert({
    client_id: input.clientId,
    name: input.name,
    description: input.description,
    due_date: input.dueDate,
    created_by: createdBy,
  }).select("*").single();
  throwOnError(error);
  return data;
}

export async function updateWorkspaceProjectProgress(projectId: string, progress: number) {
  const { data, error } = await supabase.from("projects")
    .update({ progress })
    .eq("id", projectId)
    .select("id, progress")
    .single();
  throwOnError(error);
  return data;
}

export async function createWorkspaceRequirement(
  input: { projectId: string; title: string; description: string; requestType: "requirement" | "feature_request" },
  createdBy: string,
) {
  const { data, error } = await supabase.from("project_requests").insert({
    project_id: input.projectId,
    created_by: createdBy,
    request_type: input.requestType,
    title: input.title,
    description: input.description,
  }).select("*").single();
  throwOnError(error);
  return data;
}
