export type TaskStatus = "pending" | "in_progress" | "completed" | "cancelled";
export type TaskPriority = "High" | "Medium" | "Low";
export type ClientStatus = "Active" | "Onboarding" | "Paused";

export interface ClientRecord {
  id: string;
  name: string;
  company: string;
  email: string;
  service: string;
  status: ClientStatus;
  projects: number;
  linkedAccount: boolean;
  initials: string;
  tone: string;
}

export interface TeamMember {
  id: string;
  name: string;
  title: string;
  email: string;
  role: string;
  status: "Active" | "Invited" | "Inactive";
  initials: string;
  tone: string;
  tasks: number;
}

export interface TaskRecord {
  id: string;
  projectId?: string;
  assigneeId?: string;
  title: string;
  project: string;
  client: string;
  assignee: string;
  initials: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string;
}

export interface ProjectRecord {
  id: string;
  clientId: string;
  name: string;
  client: string;
  description: string;
  status: string;
  progress: number;
  dueDate: string | null;
  budget_amount: number | null;
  paid_amount: number;
  remaining_amount: number;
}

export interface ProjectRequestRecord {
  id: string;
  projectId: string;
  title: string;
  description: string;
  requestType: "requirement" | "feature_request";
  status: string;
  createdAt: string;
}

export interface MeetingRequestRecord {
  id: string;
  projectId: string;
  project: string;
  client: string;
  requestedAt: string;
  durationMinutes: number;
  message: string;
  status: string;
}

export interface ActivityRecord {
  id: string;
  clientId?: string;
  title: string;
  date: string;
  time: string;
  kind: "Meeting" | "Review" | "Focus time" | "Deadline";
  people: string;
  client?: string;
}

export interface ChatMessage {
  id: string;
  author: string;
  initials: string;
  text: string;
  time: string;
  mine?: boolean;
}

export interface Conversation {
  id: string;
  title: string;
  subtitle: string;
  initials: string;
  tone: string;
  unread?: number;
  messages: ChatMessage[];
  isDm?: boolean;
  isAdminOnly?: boolean;
  createdBy?: string;
}

export interface GroupMember {
  user_id: string;
  email: string;
  full_name: string | null;
  role: string;
  is_admin: boolean;
  added_at: string;
}

export interface PendingClientRecord {
  id: string;
  email: string;
  full_name: string;
  status: string;
  created_at: string;
  confirmed_at: string | null;
  approved_at: string | null;
  approved_by: string | null;
}

export interface VisitorRecord {
  id: string;
  name: string;
  email: string;
  description: string;
  slot: string | null;
  status: string;
  created_at: string;
}

export function dateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function dateOffset(days: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return dateKey(date);
}

export interface ProjectPaymentRecord {
  id: string;
  project_id: string;
  project_name: string;
  amount: number;
  payment_date: string;
  payment_method: string;
  reference: string | null;
  notes: string | null;
  recorded_by: string;
  created_at: string;
}

export interface RevenueSummary {
  totalBudget: number;
  totalPaid: number;
  totalRemaining: number;
  totalProjects: number;
  paidProjects: number;
  unpaidProjects: number;
  revenueByMonth: { month: string; amount: number }[];
  revenueByClient: { client: string; amount: number }[];
}

export interface ReportData {
  id: string;
  type: "team" | "client" | "project";
  title: string;
  description: string;
  generatedAt: string;
  generatedBy: string;
  period: string;
  records: any[];
  summary: Record<string, any>;
}

export interface ReportFilter {
  type: "team" | "client" | "project";
  period: "1week" | "1month" | "1quarter" | "halfyear" | "1year" | "custom" | "specific";
  startDate: string | null;
  endDate: string | null;
  specificPeriod: string | null;
}
