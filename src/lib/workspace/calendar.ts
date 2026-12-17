import { supabase } from "@/integrations/supabase/client";
import type { ActivityRecord } from "@/components/admin/adminData";
import { throwOnError } from "./shared";

export async function createWorkspaceActivity(
  activity: Omit<ActivityRecord, "id">,
  createdBy: string,
) {
  const startsAt = new Date(`${activity.date}T${activity.time}:00`);
  const endsAt = new Date(startsAt.getTime() + 60 * 60 * 1000);
  const type = activity.kind === "Deadline" ? "deadline"
    : activity.kind === "Focus time" ? "focus"
      : activity.kind === "Review" ? "review" : "meeting";
  const { data, error } = await supabase.from("calendar_events").insert({
    title: activity.title,
    description: activity.people,
    event_type: type,
    starts_at: startsAt.toISOString(),
    ends_at: endsAt.toISOString(),
    client_id: activity.clientId ?? null,
    created_by: createdBy,
  }).select("*").single();
  throwOnError(error);
  return data;
}
