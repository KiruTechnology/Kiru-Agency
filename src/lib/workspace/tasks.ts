import { supabase } from "@/integrations/supabase/client";
import type { TaskRecord } from "@/components/admin/adminData";
import { throwOnError } from "./shared";

export async function createWorkspaceTask(
  input: Omit<TaskRecord, "id" | "initials" | "assignee">,
  createdBy: string,
) {
  const { data, error } = await supabase.rpc("create_workspace_task", {
    _project_id: input.projectId ?? "",
    _assignee_id: input.assigneeId ?? null,
    _title: input.title,
    _description: "",
    _status: input.status,
    _priority: input.priority.toLowerCase(),
    _due_at: input.dueDate ? new Date(`${input.dueDate}T23:59:00`).toISOString() : null,
    _created_by: createdBy,
  });
  throwOnError(error);
  return data;
}

export async function updateWorkspaceTaskStatus(taskId: string, status: TaskRecord["status"]) {
  const { data, error } = await supabase.from("tasks")
    .update({ status })
    .eq("id", taskId)
    .select("id")
    .single();
  throwOnError(error);
  return data;
}
