import type { Tables } from "@/integrations/supabase/types";
import type { ActivityRecord, ClientRecord, TaskRecord } from "@/components/admin/adminData";

export function initialsFor(value: string) {
  return value.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase() ?? "").join("");
}

export function initialsTone(index: number) {
  return [
    "bg-accent/20 text-gold-deep",
    "bg-secondary text-secondary-foreground",
    "bg-primary/10 text-primary",
    "bg-muted text-muted-foreground",
  ][index % 4];
}

export function clientStatus(status: string): ClientRecord["status"] {
  if (status === "active") return "Active";
  if (status === "lead") return "Onboarding";
  return "Paused";
}

export function taskStatus(status: Tables<"tasks">["status"]): TaskRecord["status"] {
  return status;
}

export function taskPriority(priority: string): TaskRecord["priority"] {
  if (priority === "high" || priority === "urgent") return "High";
  if (priority === "low") return "Low";
  return "Medium";
}

export function eventKind(eventType: string): ActivityRecord["kind"] {
  if (eventType === "deadline") return "Deadline";
  if (eventType === "focus") return "Focus time";
  if (eventType === "review") return "Review";
  return "Meeting";
}

export function localDateKey(value: string) {
  const date = new Date(value);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function projectStatus(status: string) {
  return status.replace(/_/g, " ");
}
