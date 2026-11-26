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
  initials: string;
  tone: string;
}

export interface TeamMember {
  id: string;
  name: string;
  title: string;
  email: string;
  role: string;
  status: "Available" | "In a meeting" | "Away";
  initials: string;
  tone: string;
  tasks: number;
}

export interface TaskRecord {
  id: string;
  title: string;
  project: string;
  client: string;
  assignee: string;
  initials: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string;
}

export interface ActivityRecord {
  id: string;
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

export const previewClients: ClientRecord[] = [
  { id: "c1", name: "Amara Okafor", company: "Northstar Health", email: "amara@northstar.example", service: "Product engineering", status: "Active", projects: 2, initials: "NO", tone: "bg-secondary text-secondary-foreground" },
  { id: "c2", name: "Theo Laurent", company: "Linea Finance", email: "theo@linea.example", service: "Platform build", status: "Active", projects: 1, initials: "LF", tone: "bg-accent/20 text-gold-deep" },
  { id: "c3", name: "Priya Desai", company: "Morrow Studio", email: "priya@morrow.example", service: "Product strategy", status: "Onboarding", projects: 1, initials: "MS", tone: "bg-muted text-muted-foreground" },
  { id: "c4", name: "Elliot Park", company: "Fieldnote", email: "elliot@fieldnote.example", service: "Design systems", status: "Active", projects: 3, initials: "FN", tone: "bg-primary/10 text-primary" },
  { id: "c5", name: "Lena Fischer", company: "Atlas Supply Co.", email: "lena@atlas.example", service: "Product engineering", status: "Paused", projects: 0, initials: "AS", tone: "bg-secondary text-secondary-foreground" },
];

export const previewTeam: TeamMember[] = [
  { id: "m1", name: "Maya Chen", title: "Engineering lead", email: "maya@kiru.example", role: "Manager", status: "Available", initials: "MC", tone: "bg-accent/20 text-gold-deep", tasks: 4 },
  { id: "m2", name: "Jonah Reed", title: "Product designer", email: "jonah@kiru.example", role: "Staff", status: "In a meeting", initials: "JR", tone: "bg-secondary text-secondary-foreground", tasks: 3 },
  { id: "m3", name: "Sofia Alvarez", title: "Software engineer", email: "sofia@kiru.example", role: "Staff", status: "Available", initials: "SA", tone: "bg-primary/10 text-primary", tasks: 5 },
  { id: "m4", name: "Noah Williams", title: "Product strategist", email: "noah@kiru.example", role: "Manager", status: "Away", initials: "NW", tone: "bg-muted text-muted-foreground", tasks: 2 },
  { id: "m5", name: "Aisha Patel", title: "QA engineer", email: "aisha@kiru.example", role: "Staff", status: "Available", initials: "AP", tone: "bg-secondary text-secondary-foreground", tasks: 4 },
];

export const previewTasks: TaskRecord[] = [
  { id: "t1", title: "Map patient onboarding journey", project: "Care platform", client: "Northstar Health", assignee: "Maya Chen", initials: "MC", status: "in_progress", priority: "High", dueDate: dateOffset(0) },
  { id: "t2", title: "Review account dashboard concepts", project: "Core banking", client: "Linea Finance", assignee: "Jonah Reed", initials: "JR", status: "pending", priority: "Medium", dueDate: dateOffset(1) },
  { id: "t3", title: "Ship component library v2", project: "Design system", client: "Fieldnote", assignee: "Sofia Alvarez", initials: "SA", status: "in_progress", priority: "High", dueDate: dateOffset(2) },
  { id: "t4", title: "Confirm analytics event schema", project: "Care platform", client: "Northstar Health", assignee: "Aisha Patel", initials: "AP", status: "completed", priority: "Low", dueDate: dateOffset(-1) },
  { id: "t5", title: "Prepare launch handoff", project: "Brand platform", client: "Morrow Studio", assignee: "Noah Williams", initials: "NW", status: "pending", priority: "Medium", dueDate: dateOffset(4) },
  { id: "t6", title: "Retire legacy billing flow", project: "Core banking", client: "Linea Finance", assignee: "Maya Chen", initials: "MC", status: "cancelled", priority: "Low", dueDate: dateOffset(-2) },
];

export const previewActivities: ActivityRecord[] = [
  { id: "a1", title: "Northstar sprint review", date: dateOffset(0), time: "10:30", kind: "Review", people: "Maya, Amara + 2", client: "Northstar Health" },
  { id: "a2", title: "Product team stand-up", date: dateOffset(0), time: "13:00", kind: "Meeting", people: "Kiru product team" },
  { id: "a3", title: "Linea discovery workshop", date: dateOffset(1), time: "09:00", kind: "Meeting", people: "Theo, Jonah + 1", client: "Linea Finance" },
  { id: "a4", title: "Design system review", date: dateOffset(3), time: "14:00", kind: "Review", people: "Jonah, Elliot" },
  { id: "a5", title: "Care platform milestone", date: dateOffset(5), time: "16:00", kind: "Deadline", people: "Maya, Sofia", client: "Northstar Health" },
  { id: "a6", title: "Strategy focus block", date: dateOffset(8), time: "11:00", kind: "Focus time", people: "Noah Williams" },
  { id: "a7", title: "Fieldnote check-in", date: dateOffset(10), time: "15:30", kind: "Meeting", people: "Elliot, Sofia", client: "Fieldnote" },
];

export const previewConversations: Conversation[] = [
  {
    id: "g1", title: "Product team", subtitle: "Maya, Jonah, Sofia + 2", initials: "PT", tone: "bg-primary text-primary-foreground", unread: 2,
    messages: [
      { id: "msg1", author: "Maya Chen", initials: "MC", text: "The Northstar flow is ready for a final pass. I’ve added the latest notes to the project.", time: "9:42 AM" },
      { id: "msg2", author: "You", initials: "EA", text: "Great. Let’s review it together at the sprint check-in.", time: "9:47 AM", mine: true },
      { id: "msg3", author: "Jonah Reed", initials: "JR", text: "I’ll bring the updated interaction states.", time: "10:02 AM" },
    ],
  },
  {
    id: "g2", title: "Northstar · Care platform", subtitle: "Maya, Amara, Aisha", initials: "NH", tone: "bg-accent/20 text-gold-deep",
    messages: [
      { id: "msg4", author: "Amara Okafor", initials: "AO", text: "Thanks for the walkthrough. The care team is happy with the new intake flow.", time: "Yesterday" },
      { id: "msg5", author: "Maya Chen", initials: "MC", text: "Wonderful. We’ll share the build for your review tomorrow.", time: "Yesterday", mine: true },
    ],
  },
  {
    id: "g3", title: "Linea launch", subtitle: "Theo, Jonah, Sofia", initials: "LF", tone: "bg-secondary text-secondary-foreground",
    messages: [
      { id: "msg6", author: "Theo Laurent", initials: "TL", text: "Can we move the workshop to Thursday morning?", time: "Yesterday" },
      { id: "msg7", author: "Jonah Reed", initials: "JR", text: "Thursday at 9 works for me. I’ll send a fresh invite.", time: "Yesterday" },
    ],
  },
];