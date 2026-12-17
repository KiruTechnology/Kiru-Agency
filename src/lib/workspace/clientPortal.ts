import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import type { ProjectRecord, ProjectRequestRecord } from "@/components/admin/adminData";
import { projectStatus } from "./mappers";
import { throwOnError } from "./shared";

export interface ClientPortalData {
  client: Tables<"clients">;
  projects: ProjectRecord[];
  requests: ProjectRequestRecord[];
  meetings: Tables<"client_meeting_requests">[];
}

export async function loadClientPortal(clientId: string, userId: string): Promise<ClientPortalData> {
  const [clientResult, projectsResult, requestsResult, meetingsResult] = await Promise.all([
    supabase.from("clients").select("*").eq("id", clientId).eq("client_user_id", userId).single(),
    supabase.from("projects").select("*").eq("client_id", clientId).order("updated_at", { ascending: false }),
    supabase.from("project_requests").select("*").eq("created_by", userId).eq("request_type", "feature_request").order("created_at", { ascending: false }),
    supabase.from("client_meeting_requests").select("*").eq("requested_by", userId).order("created_at", { ascending: false }),
  ]);
  [clientResult, projectsResult, requestsResult, meetingsResult].forEach(({ error }) => throwOnError(error));
  const projectRows = projectsResult.data ?? [];
  const projects = projectRows.map((project) => ({
    id: project.id,
    clientId: project.client_id,
    name: project.name,
    client: clientResult.data.company,
    description: project.description,
    status: projectStatus(project.status),
    progress: project.progress,
    dueDate: project.due_date,
  }));
  return {
    client: clientResult.data,
    projects,
    requests: (requestsResult.data ?? []).map((request) => ({
      id: request.id,
      projectId: request.project_id,
      title: request.title,
      description: request.description,
      requestType: "feature_request",
      status: request.status,
      createdAt: request.created_at,
    })),
    meetings: meetingsResult.data ?? [],
  };
}

export async function createClientPortalRequest(
  projectId: string,
  userId: string,
  input: { title: string; description: string },
) {
  const { data, error } = await supabase.from("project_requests").insert({
    project_id: projectId,
    created_by: userId,
    request_type: "feature_request",
    title: input.title,
    description: input.description,
  }).select("*").single();
  throwOnError(error);
  return data;
}

export async function createClientMeetingRequest(
  projectId: string,
  userId: string,
  input: { requestedAt: string; durationMinutes: number; message: string },
) {
  const { data, error } = await supabase.from("client_meeting_requests").insert({
    project_id: projectId,
    requested_by: userId,
    requested_at: new Date(input.requestedAt).toISOString(),
    duration_minutes: input.durationMinutes,
    message: input.message,
  }).select("*").single();
  throwOnError(error);
  return data;
}

export async function updateClientMeetingRequest(requestId: string, status: "approved" | "declined") {
  const { data, error } = await supabase.from("client_meeting_requests")
    .update({ status })
    .eq("id", requestId)
    .select("id")
    .single();
  throwOnError(error);
  return data;
}
