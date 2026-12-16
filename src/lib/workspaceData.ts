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

type DirectoryEntry = {
  user_id: string;
  email: string;
  full_name: string;
  job_title: string;
  profile_status: string;
  role: "admin" | "manager" | "staff";
};

const messageOf = (error: unknown) =>
  error instanceof Error ? error.message : "The workspace request failed.";

function initialsFor(value: string) {
  return value.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase() ?? "").join("");
}

function initialsTone(index: number) {
  return [
    "bg-accent/20 text-gold-deep",
    "bg-secondary text-secondary-foreground",
    "bg-primary/10 text-primary",
    "bg-muted text-muted-foreground",
  ][index % 4];
}

function clientStatus(status: string): ClientRecord["status"] {
  if (status === "active") return "Active";
  if (status === "lead") return "Onboarding";
  return "Paused";
}

function taskStatus(status: Tables<"tasks">["status"]): TaskRecord["status"] {
  return status;
}

function taskPriority(priority: string): TaskRecord["priority"] {
  if (priority === "high" || priority === "urgent") return "High";
  if (priority === "low") return "Low";
  return "Medium";
}

function eventKind(eventType: string): ActivityRecord["kind"] {
  if (eventType === "deadline") return "Deadline";
  if (eventType === "focus") return "Focus time";
  if (eventType === "review") return "Review";
  return "Meeting";
}

function localDateKey(value: string) {
  const date = new Date(value);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function projectStatus(status: string) {
  return status.replace(/_/g, " ");
}

function throwOnError(error: { message: string } | null) {
  if (error) throw new Error(error.message);
}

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
    };
  });

  return { clients, projects, projectRequests: requests, team, tasks, activities, meetingRequests, conversations };
}

export async function createWorkspaceClient(
  input: Omit<ClientRecord, "id" | "initials" | "tone" | "projects" | "linkedAccount">,
  createdBy: string,
) {
  const status = input.status === "Active" ? "active" : input.status === "Onboarding" ? "lead" : "on_hold";
  const { data, error } = await supabase.from("clients").insert({
    name: input.name,
    company: input.company,
    email: input.email,
    services: input.service.split(",").map((service) => service.trim()).filter(Boolean),
    status,
    created_by: createdBy,
  }).select("*").single();
  throwOnError(error);
  return data;
}

export async function linkWorkspaceClientAccount(clientId: string, email: string) {
  const { data, error } = await supabase.rpc("link_client_account", {
    _client_id: clientId,
    _account_email: email,
  });
  throwOnError(error);
  return data;
}

export async function updateWorkspaceTeamProfile(input: { userId: string; fullName: string; jobTitle: string }) {
  const { data, error } = await supabase.from("profiles")
    .update({ full_name: input.fullName, job_title: input.jobTitle })
    .eq("user_id", input.userId)
    .select("user_id")
    .single();
  throwOnError(error);
  return data;
}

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

export async function sendWorkspaceMessage(conversationId: string, body: string, authorId: string) {
  const { data, error } = await supabase.from("messages").insert({
    conversation_id: conversationId,
    author_user_id: authorId,
    body,
  }).select("*").single();
  throwOnError(error);
  return data;
}

export async function createWorkspaceConversation(title: string, createdBy: string) {
  const { data, error } = await supabase.rpc("create_workspace_conversation", {
    _title: title,
    _created_by: createdBy,
  });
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

export async function loadRevenueData(userId: string, userRole: string): Promise<RevenueSummary> {
  const isAdminOrManager = userRole === 'admin' || userRole === 'manager';
  const [projectsResult, paymentsResult] = await Promise.all([
    supabase.from("projects").select("*, clients(company)").order("created_at", { ascending: false }),
    supabase.from("project_payments").select("*").order("created_at", { ascending: false }),
  ]);
  throwOnError(projectsResult.error);
  throwOnError(paymentsResult.error);

  const projectRows = projectsResult.data ?? [];
  const paymentRows = paymentsResult.data ?? [];

  let totalBudget = 0;
  let totalPaid = 0;
  let totalRemaining = 0;
  let paidProjects = 0;
  let unpaidProjects = 0;

  const clientMap = new Map<string, { name: string; amount: number }>();
  const monthMap = new Map<string, number>();

  projectRows.forEach((project: any) => {
    const budget = Number(project.budget_amount || 0);
    const paid = Number(project.paid_amount || 0);
    const remaining = Number(project.remaining_amount || 0);

    totalBudget += budget;
    totalPaid += paid;
    totalRemaining += remaining;

    if (paid > 0) paidProjects += 1;
    if (paid === 0 && budget > 0) unpaidProjects += 1;

    const clientName = project.clients?.company || 'Unknown Client';
    const existing = clientMap.get(clientName) || { name: clientName, amount: 0 };
    existing.amount += paid;
    clientMap.set(clientName, existing);

    const date = new Date(project.created_at);
    const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    const existingMonth = monthMap.get(monthKey) || 0;
    monthMap.set(monthKey, existingMonth + paid);
  });

  const revenueByMonth = Array.from(monthMap.entries())
    .map(([month, amount]) => ({ month, amount }))
    .sort((a, b) => a.month.localeCompare(b.month));

  const revenueByClient = Array.from(clientMap.entries())
    .map(([client, data]) => ({ client: data.name, amount: data.amount }))
    .sort((a, b) => b.amount - a.amount);

  return {
    totalBudget,
    totalPaid,
    totalRemaining,
    totalProjects: projectRows.length,
    paidProjects,
    unpaidProjects,
    revenueByMonth,
    revenueByClient,
  };
}

export async function loadProjectPayments(projectId: string): Promise<any[]> {
  const { data, error } = await supabase
    .from("project_payments")
    .select("*")
    .eq("project_id", projectId)
    .order("payment_date", { ascending: false });
  throwOnError(error);
  return data ?? [];
}

export async function createProjectPayment(input: {
  projectId: string;
  amount: number;
  paymentDate: string;
  paymentMethod: string;
  reference: string | null;
  notes: string | null;
  recordedBy: string;
}) {
  const { data, error } = await supabase.from("project_payments").insert({
    project_id: input.projectId,
    amount: input.amount,
    payment_date: input.paymentDate,
    payment_method: input.paymentMethod,
    reference: input.reference,
    notes: input.notes,
    recorded_by: input.recordedBy,
  }).select("*").single();
  throwOnError(error);
  return data;
}

export async function generateReport(type: ReportData['type'], period: string, startDate: string | null, endDate: string | null, userId: string): Promise<ReportData> {
  const reportId = `report_${Date.now()}`;
  const title = `${type.charAt(0).toUpperCase() + type.slice(1)} Report - ${period}`;
  const description = `Generated on ${new Date().toLocaleDateString()}`;
  const records: any[] = [];
  const summary: Record<string, any> = {};

  if (type === 'project') {
    const [projectsResult] = await Promise.all([
      supabase.from("projects").select("*, clients(company)").order("created_at", { ascending: false }),
    ]);
    throwOnError(projectsResult.error);
    const projectRows = projectsResult.data ?? [];
    projectRows.forEach((p: any) => {
      records.push({
        id: p.id,
        name: p.name,
        client: p.clients?.company || 'Unknown',
        status: p.status,
        progress: p.progress,
        budget: p.budget_amount,
        paid: p.paid_amount,
        remaining: p.remaining_amount,
        created_at: p.created_at,
      });
    });
    summary.totalProjects = projectRows.length;
    summary.totalBudget = projectRows.reduce((s, p) => s + Number(p.budget_amount || 0), 0);
    summary.totalPaid = projectRows.reduce((s, p) => s + Number(p.paid_amount || 0), 0);
  } else if (type === 'team') {
    const directoryResult = await supabase.rpc("get_workspace_directory");
    throwOnError(directoryResult.error);
    const directory = directoryResult.data ?? [];
    directory.forEach((d: any) => {
      records.push({
        id: d.user_id,
        name: d.full_name,
        email: d.email,
        role: d.role,
        status: d.profile_status,
        job_title: d.job_title,
      });
    });
    summary.totalMembers = directory.length;
    summary.byRole = directory.reduce((acc: any, d: any) => {
      acc[d.role] = (acc[d.role] || 0) + 1;
      return acc;
    }, {});
  } else if (type === 'client') {
    const [clientsResult] = await Promise.all([
      supabase.from("clients").select("*, projects(count)").order("created_at", { ascending: false }),
    ]);
    throwOnError(clientsResult.error);
    const clientRows = clientsResult.data ?? [];
    clientRows.forEach((c: any) => {
      records.push({
        id: c.id,
        name: c.name,
        company: c.company,
        email: c.email,
        status: c.status,
        services: c.services,
        projects: c.projects?.length || 0,
      });
    });
    summary.totalClients = clientRows.length;
    summary.activeClients = clientRows.filter((c: any) => c.status === 'active').length;
  }

  return {
    id: reportId,
    type,
    title,
    description,
    generatedAt: new Date().toISOString(),
    generatedBy: userId,
    period,
    records,
    summary,
  };
}

export function workspaceErrorMessage(error: unknown) {
  return messageOf(error);
}
