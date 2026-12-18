import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import type {
  ActivityRecord,
  ClientRecord,
  Conversation,
  MeetingRequestRecord,
  ProjectRecord,
  ProjectRequestRecord,
  TaskRecord,
  TeamMember,
} from "@/components/admin/adminData";
import {
  clientStatus,
  eventKind,
  initialsFor,
  initialsTone,
  localDateKey,
  projectStatus,
  taskPriority,
  taskStatus,
} from "./mappers";
import { throwOnError } from "./shared";

type DirectoryEntry = {
  user_id: string;
  email: string;
  full_name: string;
  job_title: string;
  profile_status: string;
  role: "admin" | "manager" | "staff";
};

export interface AdminWorkspaceData {
  clients: ClientRecord[];
  projects: ProjectRecord[];
  projectRequests: ProjectRequestRecord[];
  team: TeamMember[];
  tasks: TaskRecord[];
  activities: ActivityRecord[];
  meetingRequests: MeetingRequestRecord[];
  conversations: Conversation[];
}

export async function loadAdminWorkspace(currentUserId: string): Promise<AdminWorkspaceData> {
  const [
    clientsResult,
    projectsResult,
    tasksResult,
    assignmentsResult,
    activitiesResult,
    meetingsResult,
    conversationsResult,
    requestsResult,
    directoryResult,
  ] = await Promise.all([
    supabase.from("clients").select("*").order("created_at", { ascending: false }),
    supabase.from("projects").select("*").order("updated_at", { ascending: false }),
    supabase.from("tasks").select("*").order("created_at", { ascending: false }),
    supabase.from("task_assignees").select("*"),
    supabase.from("calendar_events").select("*").order("starts_at", { ascending: true }),
    supabase.from("client_meeting_requests").select("*").order("created_at", { ascending: false }),
    supabase.from("conversations").select("*").order("updated_at", { ascending: false }),
    supabase.from("project_requests").select("*").order("created_at", { ascending: false }),
    supabase.rpc("get_workspace_directory"),
  ]);
  [
    clientsResult,
    projectsResult,
    tasksResult,
    assignmentsResult,
    activitiesResult,
    meetingsResult,
    conversationsResult,
    requestsResult,
    directoryResult,
  ].forEach(({ error }) => throwOnError(error));

  const clientRows = clientsResult.data ?? [];
  const projectRows = projectsResult.data ?? [];
  const taskRows = tasksResult.data ?? [];
  const directoryRows: DirectoryEntry[] = directoryResult.data ?? [];
  const conversationRows = conversationsResult.data ?? [];
  const conversationIds = conversationRows.map((conversation) => conversation.id);
  let memberships: Tables<"conversation_members">[] = [];
  let messageRows: Tables<"messages">[] = [];
  if (conversationIds.length) {
    const [membersResult, messagesResult] = await Promise.all([
      supabase.from("conversation_members").select("*").in("conversation_id", conversationIds),
      supabase.from("messages").select("*").in("conversation_id", conversationIds).order("created_at"),
    ]);
    throwOnError(membersResult.error);
    throwOnError(messagesResult.error);
    memberships = membersResult.data ?? [];
    messageRows = messagesResult.data ?? [];
  }

  const clientsById = new Map(clientRows.map((client) => [client.id, client]));
  const projectsById = new Map(projectRows.map((project) => [project.id, project]));
  const directoryById = new Map(directoryRows.map((person) => [person.user_id, person]));
  const rolesById = new Map<string, Set<DirectoryEntry["role"]>>();
  directoryRows.forEach((person) => {
    const roles = rolesById.get(person.user_id) ?? new Set<DirectoryEntry["role"]>();
    roles.add(person.role);
    rolesById.set(person.user_id, roles);
  });
  const roleRank: DirectoryEntry["role"][] = ["admin", "manager", "staff"];
  const team: TeamMember[] = [...rolesById.entries()].map(([id, roles], index) => {
    const person = directoryById.get(id)!;
    const name = person.full_name || person.email;
    const openTasks = taskRows.filter((task) =>
      task.status === "pending" || task.status === "in_progress",
    );
    const taskCount = (assignmentsResult.data ?? []).filter((assignment) =>
      assignment.user_id === id && openTasks.some((task) => task.id === assignment.task_id),
    ).length;
    return {
      id,
      name,
      title: person.job_title || "Workspace member",
      email: person.email,
      role: roleRank.find((role) => roles.has(role)) ?? "staff",
      status: person.profile_status === "active"
        ? "Active"
        : person.profile_status === "invited" ? "Invited" : "Inactive",
      initials: initialsFor(name),
      tone: initialsTone(index),
      tasks: taskCount,
    };
  });
  const teamById = new Map(team.map((person) => [person.id, person]));
  const clients: ClientRecord[] = clientRows.map((client, index) => ({
    id: client.id,
    name: client.name,
    company: client.company,
    email: client.email,
    service: client.services.join(", ") || "Not specified",
    status: clientStatus(client.status),
    projects: projectRows.filter((project) => project.client_id === client.id).length,
    linkedAccount: client.client_user_id !== null,
    initials: initialsFor(client.company || client.name),
    tone: initialsTone(index),
  }));
  const projects: ProjectRecord[] = projectRows.map((project) => ({
    id: project.id,
    clientId: project.client_id,
    name: project.name,
    client: clientsById.get(project.client_id)?.company ?? "Unknown client",
    description: project.description,
    status: projectStatus(project.status),
    progress: project.progress,
    dueDate: project.due_date,
  }));
  const projectById = new Map(projects.map((project) => [project.id, project]));
  const assignmentsByTask = new Map<string, string[]>();
  (assignmentsResult.data ?? []).forEach((assignment) => {
    const users = assignmentsByTask.get(assignment.task_id) ?? [];
    users.push(assignment.user_id);
    assignmentsByTask.set(assignment.task_id, users);
  });
  const tasks: TaskRecord[] = taskRows.map((task) => {
    const project = projectById.get(task.project_id);
    const assigneeId = assignmentsByTask.get(task.id)?.[0];
    const person = assigneeId ? teamById.get(assigneeId) : undefined;
    return {
      id: task.id,
      projectId: task.project_id,
      assigneeId,
      title: task.title,
      project: project?.name ?? "Unknown project",
      client: project?.client ?? "",
      assignee: person?.name ?? "Unassigned",
      initials: person?.initials ?? "--",
      status: taskStatus(task.status),
      priority: taskPriority(task.priority),
      dueDate: task.due_at ? localDateKey(task.due_at) : "",
    };
  });
  const activities: ActivityRecord[] = (activitiesResult.data ?? []).map((activity) => {
    const start = new Date(activity.starts_at);
    return {
      id: activity.id,
      clientId: activity.client_id ?? undefined,
      title: activity.title,
      date: `${start.getFullYear()}-${String(start.getMonth() + 1).padStart(2, "0")}-${String(start.getDate()).padStart(2, "0")}`,
      time: `${String(start.getHours()).padStart(2, "0")}:${String(start.getMinutes()).padStart(2, "0")}`,
      kind: eventKind(activity.event_type),
      people: activity.description || "Kiru team",
      client: activity.client_id ? clientsById.get(activity.client_id)?.company : undefined,
    };
  });
  const meetingRequests: MeetingRequestRecord[] = (meetingsResult.data ?? []).map((meeting) => {
    const project = projectById.get(meeting.project_id);
    return {
      id: meeting.id,
      projectId: meeting.project_id,
      project: project?.name ?? "Unknown project",
      client: project?.client ?? "Unknown client",
      requestedAt: meeting.requested_at,
      durationMinutes: meeting.duration_minutes,
      message: meeting.message,
      status: meeting.status,
    };
  });
  const requests: ProjectRequestRecord[] = (requestsResult.data ?? []).map((request) => ({
    id: request.id,
    projectId: request.project_id,
    title: request.title,
    description: request.description,
    requestType: request.request_type as ProjectRequestRecord["requestType"],
    status: request.status,
    createdAt: request.created_at,
  }));
  const membershipsByConversation = new Map<string, string[]>();
  memberships.forEach((membership) => {
    const ids = membershipsByConversation.get(membership.conversation_id) ?? [];
    ids.push(membership.user_id);
    membershipsByConversation.set(membership.conversation_id, ids);
  });
  const conversations: Conversation[] = conversationRows.map((conversation) => {
    const participantNames = (membershipsByConversation.get(conversation.id) ?? [])
      .map((id) => directoryById.get(id)?.full_name)
      .filter((name): name is string => Boolean(name));
    const messages = messageRows
      .filter((message) => message.conversation_id === conversation.id)
      .map((message) => {
        const author = directoryById.get(message.author_user_id)?.full_name || "Workspace member";
        const date = new Date(message.created_at);
        return {
          id: message.id,
          author: message.author_user_id === currentUserId ? "You" : author,
          initials: initialsFor(author),
          text: message.body,
          time: date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }),
          mine: message.author_user_id === currentUserId,
        };
      });
    const title = conversation.title;
    return {
      id: conversation.id,
      title,
      subtitle: participantNames.length ? participantNames.join(", ") : "Workspace conversation",
      initials: initialsFor(title),
      tone: "bg-primary/10 text-primary",
      messages,
      is_dm: conversation.is_dm ?? false,
      is_admin_only: conversation.is_admin_only ?? false,
      created_by: conversation.created_by,
      unread: conversation.unread ?? 0,
    };
  });

  return { clients, projects, projectRequests: requests, team, tasks, activities, meetingRequests, conversations };
}
