import { useMemo, useState } from "react";
import {
  Activity,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Bell,
  Building2,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CircleDot,
  Clock3,
  Filter,
  LayoutDashboard,
  ListTodo,
  Menu,
  MessageCircle,
  MoreHorizontal,
  Plus,
  Search,
  Send,
  Users,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Link } from "react-router-dom";
import { LogoMark } from "@/components/site/Logo";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import {
  dateKey,
  dateOffset,
  previewActivities,
  previewClients,
  previewConversations,
  previewTasks,
  previewTeam,
  type ActivityRecord,
  type ClientRecord,
  type ClientStatus,
  type Conversation,
  type TaskPriority,
  type TaskRecord,
  type TaskStatus,
  type TeamMember,
} from "@/components/admin/adminData";

type Section = "overview" | "clients" | "team" | "tasks" | "calendar" | "chat";

const navigation: { id: Section; label: string; icon: LucideIcon }[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "clients", label: "Clients", icon: Building2 },
  { id: "team", label: "Team", icon: Users },
  { id: "tasks", label: "Tasks", icon: ListTodo },
  { id: "calendar", label: "Calendar", icon: CalendarDays },
  { id: "chat", label: "Team chat", icon: MessageCircle },
];

const sectionInfo: Record<Section, { title: string; description: string }> = {
  overview: { title: "Overview", description: "A clear view of work across your studio." },
  clients: { title: "Clients", description: "Relationships, services, and active work." },
  team: { title: "Team", description: "People, roles, and today’s availability." },
  tasks: { title: "Tasks", description: "Keep delivery moving, one clear next step at a time." },
  calendar: { title: "Calendar", description: "Meetings, milestones, and protected focus time." },
  chat: { title: "Team chat", description: "Stay close to the work and the people behind it." },
};

const statusCopy: Record<TaskStatus, string> = {
  pending: "Pending",
  in_progress: "In progress",
  completed: "Completed",
  cancelled: "Cancelled",
};

const statusStyle: Record<TaskStatus, string> = {
  pending: "border-status-pending/25 bg-status-pending/10 text-status-pending",
  in_progress: "border-status-progress/25 bg-status-progress/10 text-status-progress",
  completed: "border-status-complete/25 bg-status-complete/10 text-status-complete",
  cancelled: "border-status-cancelled/25 bg-status-cancelled/10 text-status-cancelled",
};

const taskStatusOptions: TaskStatus[] = ["pending", "in_progress", "completed", "cancelled"];
const taskFilters = ["All tasks", "Pending", "In progress", "Completed", "Cancelled"] as const;

function initialsFor(value: string) {
  return value.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase() ?? "").join("");
}

function formatDate(value: string, options: Intl.DateTimeFormatOptions = { month: "short", day: "numeric" }) {
  return new Date(`${value}T12:00:00`).toLocaleDateString("en-US", options);
}

function getInitialsTone(index: number) {
  return ["bg-accent/20 text-gold-deep", "bg-secondary text-secondary-foreground", "bg-primary/10 text-primary", "bg-muted text-muted-foreground"][index % 4];
}

function PersonAvatar({ name, initials, tone, size = "md" }: { name?: string; initials: string; tone?: string; size?: "sm" | "md" | "lg" }) {
  const sizeClass = size === "sm" ? "h-7 w-7 text-[10px]" : size === "lg" ? "h-12 w-12 text-sm" : "h-9 w-9 text-xs";
  return (
    <Avatar className={`${sizeClass} border border-background`}>
      <AvatarFallback className={`${tone ?? "bg-secondary text-secondary-foreground"} font-semibold`}>
        <span aria-label={name}>{initials}</span>
      </AvatarFallback>
    </Avatar>
  );
}

function StatusBadge({ status }: { status: TaskStatus }) {
  return <Badge variant="outline" className={`${statusStyle[status]} whitespace-nowrap`}>{statusCopy[status]}</Badge>;
}

function TaskStatusSelect({ value, onChange }: { value: TaskStatus; onChange: (value: TaskStatus) => void }) {
  return (
    <Select value={value} onValueChange={(next) => onChange(next as TaskStatus)}>
      <SelectTrigger aria-label="Change task status" className="h-8 w-[138px] bg-background text-xs">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {taskStatusOptions.map((status) => <SelectItem key={status} value={status}>{statusCopy[status]}</SelectItem>)}
      </SelectContent>
    </Select>
  );
}

function WorkspaceNavigation({ active, onSelect, compact = false }: { active: Section; onSelect: (section: Section) => void; compact?: boolean }) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 px-5 py-6">
        <LogoMark variant="light" className="h-10 w-10 shrink-0" />
        <div className="min-w-0">
          <p className="font-display text-lg font-semibold leading-none text-primary-foreground">Kiru<span className="text-gold">.</span>tech</p>
          <p className="mt-1.5 text-[10px] font-medium uppercase tracking-[0.18em] text-primary-foreground/50">Workspace</p>
        </div>
      </div>
      <div className="mx-5 mb-5 border-t border-primary-foreground/10" />
      <nav aria-label="Admin navigation" className="space-y-1 px-3">
        {navigation.map((item) => {
          const Icon = item.icon;
          const isActive = active === item.id;
          return (
            <Button
              key={item.id}
              type="button"
              variant="ghost"
              onClick={() => onSelect(item.id)}
              aria-current={isActive ? "page" : undefined}
              className={`relative h-11 w-full justify-start gap-3 px-3 text-sm ${isActive ? "bg-primary-foreground/10 text-primary-foreground hover:bg-primary-foreground/15 hover:text-primary-foreground" : "text-primary-foreground/65 hover:bg-primary-foreground/5 hover:text-primary-foreground"}`}
            >
              {isActive && <span className="absolute inset-y-2 left-0 w-0.5 bg-gold" />}
              <Icon className="h-[18px] w-[18px]" />
              <span>{item.label}</span>
              {item.id === "chat" && <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-gold px-1 text-[10px] font-semibold text-navy">2</span>}
            </Button>
          );
        })}
      </nav>
      {!compact && <div className="mt-auto px-4 pb-5">
        <div className="border-t border-primary-foreground/10 pt-4">
          <div className="flex items-center gap-2.5 rounded-md bg-primary-foreground/5 px-3 py-3">
            <span className="h-2 w-2 rounded-full bg-status-complete" />
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-primary-foreground/85">Sample workspace</p>
              <p className="mt-0.5 text-[10px] text-primary-foreground/45">Preview mode</p>
            </div>
          </div>
        </div>
      </div>}
    </div>
  );
}

function PanelHeading({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
      <h2 className="font-display text-base font-semibold">{title}</h2>
      {action && onAction && <Button type="button" variant="ghost" size="sm" onClick={onAction} className="h-8 gap-1 px-2 text-xs text-muted-foreground">{action}<ArrowRight className="h-3.5 w-3.5" /></Button>}
    </div>
  );
}

function Metric({ label, value, note, trend, icon: Icon }: { label: string; value: string; note: string; trend: "up" | "down"; icon: LucideIcon }) {
  const TrendIcon = trend === "up" ? ArrowUpRight : ArrowDownRight;
  return (
    <section className="min-w-0 border border-border bg-card p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-muted-foreground">{label}</p>
          <p className="mt-3 font-display text-3xl font-semibold leading-none">{value}</p>
        </div>
        <span className="grid h-9 w-9 shrink-0 place-items-center border border-border bg-background text-muted-foreground"><Icon className="h-4 w-4" /></span>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-1.5 text-xs">
        <span className={trend === "up" ? "inline-flex items-center gap-0.5 text-status-complete" : "inline-flex items-center gap-0.5 text-status-pending"}><TrendIcon className="h-3.5 w-3.5" />{note.split(" ")[0]}</span>
        <span className="text-muted-foreground">{note.split(" ").slice(1).join(" ")}</span>
      </div>
    </section>
  );
}

function ClientDialog({ onSave }: { onSave: (client: Omit<ClientRecord, "id" | "initials" | "tone">) => void }) {
  return (
    <Dialog>
      <DialogTrigger asChild><Button type="button" className="gap-2"><Plus className="h-4 w-4" />Add client</Button></DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Add a client</DialogTitle><DialogDescription>Add a contact to this sample workspace.</DialogDescription></DialogHeader>
        <form className="space-y-4" onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          onSave({ name: String(data.get("name")), company: String(data.get("company")), email: String(data.get("email")), service: String(data.get("service")), status: String(data.get("status")) as ClientStatus, projects: 0 });
          event.currentTarget.reset();
        }}>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Contact name"><Input name="name" placeholder="Alex Morgan" required /></FormField>
            <FormField label="Company"><Input name="company" placeholder="Company name" required /></FormField>
            <FormField label="Email"><Input name="email" type="email" placeholder="alex@company.example" required /></FormField>
            <FormField label="Service"><Input name="service" placeholder="Product engineering" required /></FormField>
          </div>
          <FormField label="Relationship">
            <Select name="status" defaultValue="Onboarding"><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="Active">Active</SelectItem><SelectItem value="Onboarding">Onboarding</SelectItem><SelectItem value="Paused">Paused</SelectItem></SelectContent></Select>
          </FormField>
          <DialogFooter><Button type="submit">Add client</Button></DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function TaskDialog({ team, onSave }: { team: TeamMember[]; onSave: (task: Omit<TaskRecord, "id">) => void }) {
  return (
    <Dialog>
      <DialogTrigger asChild><Button type="button" className="gap-2"><Plus className="h-4 w-4" />New task</Button></DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Create a task</DialogTitle><DialogDescription>Set an owner and due date to get work moving.</DialogDescription></DialogHeader>
        <form className="space-y-4" onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          const assignee = String(data.get("assignee"));
          const member = team.find((person) => person.name === assignee);
          onSave({ title: String(data.get("title")), project: String(data.get("project")), client: String(data.get("client")), assignee, initials: member?.initials ?? initialsFor(assignee), status: "pending", priority: String(data.get("priority")) as TaskPriority, dueDate: String(data.get("dueDate")) });
          event.currentTarget.reset();
        }}>
          <FormField label="Task name"><Input name="title" placeholder="What needs to be done?" required /></FormField>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Project"><Input name="project" placeholder="Project name" required /></FormField>
            <FormField label="Client"><Input name="client" placeholder="Client name" required /></FormField>
            <FormField label="Assignee"><Select name="assignee" defaultValue={team[0]?.name}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{team.map((person) => <SelectItem key={person.id} value={person.name}>{person.name}</SelectItem>)}</SelectContent></Select></FormField>
            <FormField label="Priority"><Select name="priority" defaultValue="Medium"><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="High">High</SelectItem><SelectItem value="Medium">Medium</SelectItem><SelectItem value="Low">Low</SelectItem></SelectContent></Select></FormField>
          </div>
          <FormField label="Due date"><Input name="dueDate" type="date" defaultValue={dateOffset(2)} required /></FormField>
          <DialogFooter><Button type="submit">Create task</Button></DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function ActivityDialog({ selectedDate, onSave }: { selectedDate: string; onSave: (activity: Omit<ActivityRecord, "id">) => void }) {
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState(selectedDate);
  return (
    <Dialog open={open} onOpenChange={(next) => { setOpen(next); if (next) setDate(selectedDate); }}>
      <DialogTrigger asChild><Button type="button" className="gap-2"><Plus className="h-4 w-4" />Add activity</Button></DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Schedule an activity</DialogTitle><DialogDescription>Add a meeting, review, focus block, or deadline.</DialogDescription></DialogHeader>
        <form className="space-y-4" onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          onSave({ title: String(data.get("title")), date, time: String(data.get("time")), kind: String(data.get("kind")) as ActivityRecord["kind"], people: String(data.get("people")) || "Kiru team", client: String(data.get("client")) || undefined });
          event.currentTarget.reset();
          setOpen(false);
        }}>
          <FormField label="Activity name"><Input name="title" placeholder="Project check-in" required /></FormField>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Date"><Input name="date" type="date" value={date} onChange={(event) => setDate(event.target.value)} required /></FormField>
            <FormField label="Time"><Input name="time" type="time" defaultValue="10:00" required /></FormField>
            <FormField label="Type"><Select name="kind" defaultValue="Meeting"><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="Meeting">Meeting</SelectItem><SelectItem value="Review">Review</SelectItem><SelectItem value="Focus time">Focus time</SelectItem><SelectItem value="Deadline">Deadline</SelectItem></SelectContent></Select></FormField>
            <FormField label="People"><Input name="people" placeholder="Maya, Jonah" /></FormField>
          </div>
          <FormField label="Client (optional)"><Input name="client" placeholder="Client or project" /></FormField>
          <DialogFooter><Button type="submit">Save activity</Button></DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function TeamDialog({ onSave }: { onSave: (member: Omit<TeamMember, "id" | "initials" | "tone" | "tasks" | "status">) => void }) {
  return (
    <Dialog>
      <DialogTrigger asChild><Button type="button" className="gap-2"><Plus className="h-4 w-4" />Add teammate</Button></DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Add a teammate</DialogTitle><DialogDescription>Add a sample team profile to this preview.</DialogDescription></DialogHeader>
        <form className="space-y-4" onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          onSave({ name: String(data.get("name")), title: String(data.get("title")), email: String(data.get("email")), role: String(data.get("role")) });
          event.currentTarget.reset();
        }}>
          <FormField label="Full name"><Input name="name" placeholder="Alex Morgan" required /></FormField>
          <FormField label="Work email"><Input name="email" type="email" placeholder="alex@kiru.example" required /></FormField>
          <FormField label="Job title"><Input name="title" placeholder="Software engineer" required /></FormField>
          <FormField label="Workspace role"><Select name="role" defaultValue="Staff"><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="Manager">Manager</SelectItem><SelectItem value="Staff">Staff</SelectItem></SelectContent></Select></FormField>
          <DialogFooter><Button type="submit">Add teammate</Button></DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function FormField({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="space-y-2"><Label className="text-xs text-muted-foreground">{label}</Label>{children}</div>;
}

function Overview({ clients, team, tasks, activities, onNavigate }: { clients: ClientRecord[]; team: TeamMember[]; tasks: TaskRecord[]; activities: ActivityRecord[]; onNavigate: (section: Section) => void }) {
  const today = dateKey(new Date());
  const openTasks = tasks.filter((task) => task.status === "pending" || task.status === "in_progress");
  const meetingsToday = activities.filter((activity) => activity.date === today).sort((a, b) => a.time.localeCompare(b.time));
  const activeClients = clients.filter((client) => client.status === "Active").length;
  const completed = tasks.filter((task) => task.status === "completed").length;
  const greeting = new Date().getHours() < 12 ? "Good morning" : new Date().getHours() < 17 ? "Good afternoon" : "Good evening";
  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div><p className="eyebrow">Thursday · {formatDate(today, { month: "long", day: "numeric", year: "numeric" })}</p><h1 className="mt-3 font-display text-3xl font-semibold sm:text-4xl">{greeting}.</h1><p className="mt-2 max-w-xl text-sm text-muted-foreground">Here’s the shape of work across your studio today.</p></div>
        <Button type="button" variant="outline" onClick={() => onNavigate("calendar")} className="h-10 gap-2 self-start sm:self-auto"><CalendarDays className="h-4 w-4" />Open calendar</Button>
      </div>
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Metric label="Active clients" value={String(activeClients).padStart(2, "0")} note="+2 this quarter" trend="up" icon={Building2} />
        <Metric label="Open tasks" value={String(openTasks.length).padStart(2, "0")} note="+3 this week" trend="up" icon={ListTodo} />
        <Metric label="Completed" value={String(completed).padStart(2, "0")} note="+12% this month" trend="up" icon={CheckCircle2} />
        <Metric label="Team online" value={String(team.filter((person) => person.status === "Available").length).padStart(2, "0")} note="of {team.length} teammates" trend="down" icon={Users} />
      </div>
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(300px,0.9fr)]">
        <section className="min-w-0 border border-border bg-card">
          <PanelHeading title="Priority work" action="All tasks" onAction={() => onNavigate("tasks")} />
          <div className="divide-y divide-border">
            {openTasks.slice(0, 4).map((task) => <TaskRow key={task.id} task={task} onStatusChange={() => undefined} compact />)}
            {openTasks.length === 0 && <p className="px-5 py-8 text-sm text-muted-foreground">No open tasks right now.</p>}
          </div>
        </section>
        <section className="min-w-0 border border-border bg-card">
          <PanelHeading title="Today’s schedule" action="Calendar" onAction={() => onNavigate("calendar")} />
          <div className="divide-y divide-border">
            {meetingsToday.length ? meetingsToday.map((activity) => <ActivityRow key={activity.id} activity={activity} />) : <div className="px-5 py-8 text-sm text-muted-foreground">Nothing scheduled for today.</div>}
          </div>
          <div className="border-t border-border px-5 py-4">
            <div className="flex items-center justify-between text-xs"><span className="text-muted-foreground">Task status</span><span className="font-medium">{tasks.length} total</span></div>
            <div className="mt-3 flex h-2 overflow-hidden bg-muted" aria-label="Task status overview">
              {taskStatusOptions.map((status) => <span key={status} className={`${statusStyle[status].split(" ")[0].replace("border-", "bg-")} h-full`} style={{ width: `${tasks.length ? (tasks.filter((task) => task.status === status).length / tasks.length) * 100 : 0}%` }} />)}
            </div>
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
              {taskStatusOptions.map((status) => <span key={status} className="inline-flex items-center gap-1.5 text-[10px] text-muted-foreground"><span className={`h-1.5 w-1.5 rounded-full ${statusStyle[status].split(" ")[0].replace("border-", "bg-")}`} />{statusCopy[status]}</span>)}
            </div>
          </div>
        </section>
      </div>
      <section className="border border-border bg-card">
        <PanelHeading title="Client portfolio" action="View clients" onAction={() => onNavigate("clients")} />
        <div className="grid sm:grid-cols-2 xl:grid-cols-4">
          {clients.slice(0, 4).map((client, index) => <div key={client.id} className={`flex items-center gap-3 px-5 py-4 ${index % 2 === 0 ? "xl:border-r" : ""} border-border ${index < 2 ? "sm:border-b xl:border-b-0" : ""}`}>
            <span className={`grid h-10 w-10 shrink-0 place-items-center font-semibold text-xs ${client.tone}`}>{client.initials}</span>
            <div className="min-w-0"><p className="truncate text-sm font-medium">{client.company}</p><p className="mt-1 truncate text-xs text-muted-foreground">{client.projects} active {client.projects === 1 ? "project" : "projects"}</p></div>
            <span className={`ml-auto h-2 w-2 shrink-0 rounded-full ${client.status === "Active" ? "bg-status-complete" : client.status === "Paused" ? "bg-muted-foreground/40" : "bg-status-pending"}`} />
          </div>)}
        </div>
      </section>
    </div>
  );
}

function TaskRow({ task, onStatusChange, compact = false }: { task: TaskRecord; onStatusChange: (status: TaskStatus) => void; compact?: boolean }) {
  return (
    <div className={`flex min-w-0 items-center gap-3 px-4 sm:px-5 ${compact ? "py-3.5" : "py-4"}`}>
      <span className={`hidden h-2 w-2 shrink-0 rounded-full sm:block ${task.priority === "High" ? "bg-status-cancelled" : task.priority === "Medium" ? "bg-status-pending" : "bg-status-progress"}`} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{task.title}</p>
        <p className="mt-1 truncate text-xs text-muted-foreground">{task.project}<span className="px-1.5">·</span>{task.client}</p>
      </div>
      <div className="hidden min-w-[100px] items-center gap-2 md:flex"><PersonAvatar name={task.assignee} initials={task.initials} size="sm" /><span className="truncate text-xs text-muted-foreground">{task.assignee.split(" ")[0]}</span></div>
      {!compact && <div className="hidden sm:block"><PriorityBadge priority={task.priority} /></div>}
      {compact ? <StatusBadge status={task.status} /> : <TaskStatusSelect value={task.status} onChange={onStatusChange} />}
      {!compact && <span className="hidden w-16 text-right text-xs text-muted-foreground lg:block">{formatDate(task.dueDate)}</span>}
    </div>
  );
}

function PriorityBadge({ priority }: { priority: TaskPriority }) {
  const styles: Record<TaskPriority, string> = { High: "text-status-cancelled", Medium: "text-status-pending", Low: "text-muted-foreground" };
  return <span className={`inline-flex min-w-[66px] items-center gap-1.5 text-xs ${styles[priority]}`}><CircleDot className="h-3 w-3" />{priority}</span>;
}

function ActivityRow({ activity }: { activity: ActivityRecord }) {
  const marker = activity.kind === "Deadline" ? "bg-status-cancelled" : activity.kind === "Focus time" ? "bg-status-progress" : "bg-gold";
  return <div className="flex gap-3 px-5 py-4">
    <div className="w-12 shrink-0 pt-0.5 text-xs font-medium tabular-nums text-muted-foreground">{activity.time}</div>
    <div className={`mt-0.5 h-9 w-0.5 shrink-0 ${marker}`} />
    <div className="min-w-0"><p className="truncate text-sm font-medium">{activity.title}</p><p className="mt-1 truncate text-xs text-muted-foreground">{activity.people}</p></div>
  </div>;
}

function ClientsView({ clients, onSave, search }: { clients: ClientRecord[]; onSave: (client: Omit<ClientRecord, "id" | "initials" | "tone">) => void; search: string }) {
  const [statusFilter, setStatusFilter] = useState("All relationships");
  const filtered = clients.filter((client) => `${client.name} ${client.company} ${client.email} ${client.service}`.toLowerCase().includes(search.toLowerCase()) && (statusFilter === "All relationships" || client.status === statusFilter));
  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"><div><h1 className="font-display text-3xl font-semibold">Clients</h1><p className="mt-2 text-sm text-muted-foreground">A thoughtful view of every relationship.</p></div><ClientDialog onSave={onSave} /></div>
      <div className="flex flex-col gap-3 border border-border bg-card p-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 text-sm"><span className="font-medium">{filtered.length}</span><span className="text-muted-foreground">clients</span></div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Select value={statusFilter} onValueChange={setStatusFilter}><SelectTrigger className="w-full gap-2 sm:w-[190px]"><Filter className="h-3.5 w-3.5 text-muted-foreground" /><SelectValue /></SelectTrigger><SelectContent><SelectItem value="All relationships">All relationships</SelectItem><SelectItem value="Active">Active</SelectItem><SelectItem value="Onboarding">Onboarding</SelectItem><SelectItem value="Paused">Paused</SelectItem></SelectContent></Select>
          <Button type="button" variant="outline" className="gap-2" onClick={() => setStatusFilter("All relationships")}><X className="h-3.5 w-3.5" />Clear filters</Button>
        </div>
      </div>
      <section className="overflow-hidden border border-border bg-card">
        <div className="overflow-x-auto"><table className="w-full min-w-[700px] text-left">
          <thead><tr className="border-b border-border bg-muted/40 text-[11px] font-medium uppercase tracking-wider text-muted-foreground"><th className="px-5 py-3">Client</th><th className="px-4 py-3">Service</th><th className="px-4 py-3">Projects</th><th className="px-4 py-3">Relationship</th><th className="px-5 py-3 text-right">Contact</th></tr></thead>
          <tbody className="divide-y divide-border">{filtered.map((client) => <tr key={client.id} className="transition-colors hover:bg-muted/30">
            <td className="px-5 py-4"><div className="flex items-center gap-3"><span className={`grid h-10 w-10 shrink-0 place-items-center text-xs font-semibold ${client.tone}`}>{client.initials}</span><div><p className="font-medium text-sm">{client.company}</p><p className="mt-1 text-xs text-muted-foreground">{client.name}</p></div></div></td>
            <td className="px-4 py-4 text-sm text-muted-foreground">{client.service}</td><td className="px-4 py-4 text-sm">{client.projects}</td>
            <td className="px-4 py-4"><ClientStatusBadge status={client.status} /></td><td className="px-5 py-4 text-right"><a className="text-sm text-primary underline-offset-4 hover:underline" href={`mailto:${client.email}`}>{client.email}</a></td>
          </tr>)}</tbody>
        </table></div>
        {!filtered.length && <EmptyState title="No clients found" description="Try a different search or relationship filter." />}
      </section>
    </div>
  );
}

function ClientStatusBadge({ status }: { status: ClientStatus }) {
  const styles: Record<ClientStatus, string> = { Active: "border-status-complete/25 bg-status-complete/10 text-status-complete", Onboarding: "border-status-pending/25 bg-status-pending/10 text-status-pending", Paused: "border-border bg-muted text-muted-foreground" };
  return <Badge variant="outline" className={styles[status]}>{status}</Badge>;
}

function TeamView({ team, onSave, search }: { team: TeamMember[]; onSave: (member: Omit<TeamMember, "id" | "initials" | "tone" | "tasks" | "status">) => void; search: string }) {
  const filtered = team.filter((person) => `${person.name} ${person.title} ${person.email} ${person.role}`.toLowerCase().includes(search.toLowerCase()));
  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"><div><h1 className="font-display text-3xl font-semibold">Team</h1><p className="mt-2 text-sm text-muted-foreground">The people building thoughtful products together.</p></div><TeamDialog onSave={onSave} /></div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {filtered.map((member) => <section key={member.id} className="border border-border bg-card p-5">
          <div className="flex items-start justify-between"><div className="flex items-center gap-3"><PersonAvatar name={member.name} initials={member.initials} tone={member.tone} size="lg" /><div><h2 className="font-medium">{member.name}</h2><p className="mt-1 text-xs text-muted-foreground">{member.title}</p></div></div><Button type="button" variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground" aria-label={`More options for ${member.name}`}><MoreHorizontal className="h-4 w-4" /></Button></div>
          <div className="mt-5 flex items-center justify-between border-t border-border pt-4"><span className="text-xs text-muted-foreground">Workspace role</span><Badge variant="secondary" className="rounded-sm">{member.role}</Badge></div>
          <div className="mt-3 flex items-center justify-between"><span className="text-xs text-muted-foreground">Availability</span><span className="inline-flex items-center gap-2 text-xs"><span className={`h-2 w-2 rounded-full ${member.status === "Available" ? "bg-status-complete" : member.status === "Away" ? "bg-muted-foreground/40" : "bg-status-pending"}`} />{member.status}</span></div>
          <div className="mt-3 flex items-center justify-between"><span className="text-xs text-muted-foreground">Open tasks</span><span className="text-sm font-medium tabular-nums">{member.tasks}</span></div>
          <a className="mt-4 block truncate border-t border-border pt-4 text-xs text-muted-foreground hover:text-primary" href={`mailto:${member.email}`}>{member.email}</a>
        </section>)}
      </div>
      {!filtered.length && <EmptyState title="No teammates found" description="Try searching by name, role, or email." />}
    </div>
  );
}

function TasksView({ tasks, team, onSave, onStatusChange, search }: { tasks: TaskRecord[]; team: TeamMember[]; onSave: (task: Omit<TaskRecord, "id">) => void; onStatusChange: (id: string, status: TaskStatus) => void; search: string }) {
  const [filter, setFilter] = useState<(typeof taskFilters)[number]>("All tasks");
  const filtered = tasks.filter((task) => {
    const matchesText = `${task.title} ${task.project} ${task.client} ${task.assignee}`.toLowerCase().includes(search.toLowerCase());
    const filterStatus = filter === "All tasks" ? true : statusCopy[task.status] === filter;
    return matchesText && filterStatus;
  });
  const counts = taskFilters.map((label) => ({ label, count: label === "All tasks" ? tasks.length : tasks.filter((task) => statusCopy[task.status] === label).length }));
  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"><div><h1 className="font-display text-3xl font-semibold">Tasks</h1><p className="mt-2 text-sm text-muted-foreground">Make ownership, priority, and progress visible.</p></div><TaskDialog team={team} onSave={onSave} /></div>
      <div className="flex gap-1 overflow-x-auto border-b border-border" role="tablist" aria-label="Filter tasks">
        {counts.map(({ label, count }) => <Button key={label} type="button" variant="ghost" role="tab" aria-selected={filter === label} onClick={() => setFilter(label)} className={`h-10 shrink-0 gap-2 rounded-none border-b-2 px-3 text-xs ${filter === label ? "border-primary text-primary" : "border-transparent text-muted-foreground"}`}>{label}<span className="rounded-sm bg-muted px-1.5 py-0.5 text-[10px]">{count}</span></Button>)}
      </div>
      <section className="overflow-hidden border border-border bg-card">
        <div className="flex items-center justify-between border-b border-border px-5 py-3 text-xs text-muted-foreground"><span>{filtered.length} work items</span><span className="hidden sm:inline">Status can be updated in place</span></div>
        <div className="divide-y divide-border">{filtered.map((task) => <TaskRow key={task.id} task={task} onStatusChange={(status) => onStatusChange(task.id, status)} />)}</div>
        {!filtered.length && <EmptyState title="No tasks in this view" description="Create a task or choose another status filter." />}
      </section>
    </div>
  );
}

function CalendarView({ activities, onSave }: { activities: ActivityRecord[]; onSave: (activity: Omit<ActivityRecord, "id">) => void }) {
  const [cursor, setCursor] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [selectedDate, setSelectedDate] = useState(() => dateKey(new Date()));
  const days = useMemo(() => {
    const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
    const mondayOffset = (first.getDay() + 6) % 7;
    const start = new Date(cursor.getFullYear(), cursor.getMonth(), 1 - mondayOffset);
    return Array.from({ length: 42 }, (_, index) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + index));
  }, [cursor]);
  const selectedActivities = activities.filter((activity) => activity.date === selectedDate).sort((a, b) => a.time.localeCompare(b.time));
  const monthLabel = cursor.toLocaleDateString("en-US", { month: "long", year: "numeric" });
  const today = dateKey(new Date());
  const moveMonth = (amount: number) => setCursor((month) => new Date(month.getFullYear(), month.getMonth() + amount, 1));
  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"><div><h1 className="font-display text-3xl font-semibold">Calendar</h1><p className="mt-2 text-sm text-muted-foreground">Make room for the conversations that move work forward.</p></div><ActivityDialog selectedDate={selectedDate} onSave={onSave} /></div>
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(290px,0.75fr)]">
        <section className="min-w-0 border border-border bg-card">
          <div className="flex items-center justify-between border-b border-border px-4 py-4 sm:px-5"><div><h2 className="font-display text-lg font-semibold">{monthLabel}</h2><p className="mt-1 text-xs text-muted-foreground">{activities.length} scheduled activities</p></div><div className="flex gap-1"><Button type="button" variant="outline" size="icon" className="h-8 w-8" onClick={() => moveMonth(-1)} aria-label="Previous month"><ChevronLeft className="h-4 w-4" /></Button><Button type="button" variant="outline" size="icon" className="h-8 w-8" onClick={() => { setCursor(new Date()); setSelectedDate(today); }} aria-label="Go to today">Today</Button><Button type="button" variant="outline" size="icon" className="h-8 w-8" onClick={() => moveMonth(1)} aria-label="Next month"><ChevronRight className="h-4 w-4" /></Button></div></div>
          <div className="grid grid-cols-7 border-b border-border bg-muted/30">{["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => <div key={day} className="py-2 text-center text-[10px] font-medium uppercase tracking-wider text-muted-foreground sm:text-xs">{day}</div>)}</div>
          <div className="grid grid-cols-7">
            {days.map((date, index) => {
              const key = dateKey(date);
              const inMonth = date.getMonth() === cursor.getMonth();
              const isSelected = key === selectedDate;
              const dayActivities = activities.filter((activity) => activity.date === key);
              return <Button key={`${key}-${index}`} type="button" variant="ghost" onClick={() => setSelectedDate(key)} aria-pressed={isSelected} aria-label={`${formatDate(key, { weekday: "long", month: "long", day: "numeric" })}${dayActivities.length ? `, ${dayActivities.length} activities` : ""}`} className={`relative flex h-[58px] min-w-0 flex-col items-center justify-start gap-1 rounded-none border-b border-r border-border p-1 pt-2 text-xs sm:h-[82px] sm:pt-3 ${isSelected ? "bg-primary/5" : "hover:bg-muted/50"} ${!inMonth ? "text-muted-foreground/45" : ""}`}>
                <span className={`grid h-6 w-6 place-items-center rounded-full tabular-nums ${key === today ? "bg-gold font-semibold text-navy" : isSelected ? "bg-primary text-primary-foreground" : ""}`}>{date.getDate()}</span>
                <span className="flex min-h-1.5 items-center gap-0.5">{dayActivities.slice(0, 3).map((activity) => <span key={activity.id} className={`h-1 w-1 rounded-full ${activity.kind === "Deadline" ? "bg-status-cancelled" : activity.kind === "Focus time" ? "bg-status-progress" : "bg-gold"}`} />)}</span>
              </Button>;
            })}
          </div>
          <div className="flex flex-wrap gap-4 border-t border-border px-4 py-3 sm:px-5"><CalendarLegend color="bg-gold" label="Meeting / review" /><CalendarLegend color="bg-status-progress" label="Focus time" /><CalendarLegend color="bg-status-cancelled" label="Deadline" /></div>
        </section>
        <section className="border border-border bg-card">
          <div className="border-b border-border px-5 py-4"><p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Selected day</p><h2 className="mt-1 font-display text-lg font-semibold">{formatDate(selectedDate, { weekday: "long", month: "long", day: "numeric" })}</h2></div>
          {selectedActivities.length ? <div className="divide-y divide-border">{selectedActivities.map((activity) => <ActivityRow key={activity.id} activity={activity} />)}</div> : <div className="px-5 py-9 text-center"><span className="mx-auto grid h-10 w-10 place-items-center border border-border text-muted-foreground"><CalendarDays className="h-4 w-4" /></span><p className="mt-3 text-sm font-medium">Nothing on the calendar</p><p className="mt-1 text-xs text-muted-foreground">Leave the day open, or add an activity.</p></div>}
          <div className="border-t border-border p-4"><ActivityDialog selectedDate={selectedDate} onSave={onSave} /></div>
        </section>
      </div>
    </div>
  );
}

function CalendarLegend({ color, label }: { color: string; label: string }) {
  return <span className="inline-flex items-center gap-1.5 text-[10px] text-muted-foreground sm:text-xs"><span className={`h-2 w-2 rounded-full ${color}`} />{label}</span>;
}

function ChatView({ conversations, setConversations, search }: { conversations: Conversation[]; setConversations: React.Dispatch<React.SetStateAction<Conversation[]>>; search: string }) {
  const [selectedId, setSelectedId] = useState(conversations[0]?.id ?? "");
  const [draft, setDraft] = useState("");
  const visibleConversations = conversations.filter((conversation) => `${conversation.title} ${conversation.subtitle}`.toLowerCase().includes(search.toLowerCase()));
  const selected = conversations.find((conversation) => conversation.id === selectedId) ?? visibleConversations[0];
  const sendMessage = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text || !selected) return;
    const message = { id: `message-${Date.now()}`, author: "You", initials: "EA", text, time: new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }), mine: true };
    setConversations((items) => items.map((conversation) => conversation.id === selected.id ? { ...conversation, messages: [...conversation.messages, message] } : conversation));
    setDraft("");
  };
  return (
    <div className="space-y-5">
      <div><h1 className="font-display text-3xl font-semibold">Team chat</h1><p className="mt-2 text-sm text-muted-foreground">Keep decisions close to the people doing the work.</p></div>
      <section className="grid min-h-[620px] overflow-hidden border border-border bg-card lg:grid-cols-[280px_minmax(0,1fr)]">
        <aside className="border-b border-border lg:border-b-0 lg:border-r">
          <div className="flex items-center justify-between border-b border-border px-4 py-4"><div><h2 className="font-medium">Conversations</h2><p className="mt-1 text-[11px] text-muted-foreground">3 active threads</p></div><Button type="button" variant="ghost" size="icon" className="h-8 w-8" aria-label="Start a conversation"><Plus className="h-4 w-4" /></Button></div>
          <div className="flex gap-2 overflow-x-auto p-2 lg:block lg:space-y-1 lg:overflow-visible">
            {visibleConversations.map((conversation) => <Button key={conversation.id} type="button" variant="ghost" onClick={() => setSelectedId(conversation.id)} aria-pressed={selected?.id === conversation.id} className={`h-auto min-w-[210px] justify-start gap-3 whitespace-normal px-3 py-3 text-left lg:w-full ${selected?.id === conversation.id ? "bg-muted" : "hover:bg-muted/60"}`}>
              <span className={`grid h-10 w-10 shrink-0 place-items-center text-xs font-semibold ${conversation.tone}`}>{conversation.initials}</span><span className="min-w-0 flex-1"><span className="block truncate text-xs font-medium">{conversation.title}</span><span className="mt-1 block truncate text-[10px] font-normal text-muted-foreground">{conversation.subtitle}</span></span>{conversation.unread ? <span className="grid h-5 min-w-5 place-items-center rounded-full bg-gold px-1 text-[10px] font-semibold text-navy">{conversation.unread}</span> : null}
            </Button>)}
            {!visibleConversations.length && <p className="px-3 py-6 text-xs text-muted-foreground">No conversations found.</p>}
          </div>
        </aside>
        {selected ? <div className="flex min-h-[440px] min-w-0 flex-col">
          <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3.5 sm:px-5"><div className="flex min-w-0 items-center gap-3"><span className={`grid h-9 w-9 shrink-0 place-items-center text-[10px] font-semibold ${selected.tone}`}>{selected.initials}</span><div className="min-w-0"><h2 className="truncate text-sm font-semibold">{selected.title}</h2><p className="mt-0.5 truncate text-[11px] text-muted-foreground">{selected.subtitle}</p></div></div><Badge variant="outline" className="hidden shrink-0 sm:inline-flex">Internal</Badge></div>
          <div className="flex-1 space-y-5 overflow-y-auto bg-muted/20 px-4 py-5 sm:px-6">
            <div className="mx-auto w-fit border border-border bg-card px-3 py-1.5 text-[10px] text-muted-foreground">Today</div>
            {selected.messages.map((message) => <div key={message.id} className={`flex max-w-[90%] gap-2.5 sm:max-w-[80%] ${message.mine ? "ml-auto flex-row-reverse" : ""}`}>
              <PersonAvatar name={message.author} initials={message.initials} size="sm" tone={message.mine ? "bg-primary text-primary-foreground" : undefined} />
              <div className={`min-w-0 ${message.mine ? "text-right" : ""}`}><div className={`mb-1 flex items-baseline gap-2 text-[10px] ${message.mine ? "justify-end" : ""}`}><span className="font-medium">{message.author}</span><span className="text-muted-foreground">{message.time}</span></div><p className={`break-words border px-3 py-2.5 text-left text-xs leading-relaxed ${message.mine ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card"}`}>{message.text}</p></div>
            </div>)}
          </div>
          <form onSubmit={sendMessage} className="flex items-center gap-2 border-t border-border bg-card p-3 sm:p-4"><Input aria-label="Write a message" value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Write a message…" className="h-10 flex-1" /><Button type="submit" size="icon" className="h-10 w-10 shrink-0" aria-label="Send message" disabled={!draft.trim()}><Send className="h-4 w-4" /></Button></form>
        </div> : <div className="grid min-h-[360px] place-items-center text-sm text-muted-foreground">Choose a conversation to view messages.</div>}
      </section>
    </div>
  );
}

function EmptyState({ title, description }: { title: string; description: string }) {
  return <div className="px-5 py-12 text-center"><p className="font-medium">{title}</p><p className="mt-1 text-sm text-muted-foreground">{description}</p></div>;
}

export default function Admin() {
  const [activeSection, setActiveSection] = useState<Section>("overview");
  const [search, setSearch] = useState("");
  const [clients, setClients] = useState(previewClients);
  const [team, setTeam] = useState(previewTeam);
  const [tasks, setTasks] = useState(previewTasks);
  const [activities, setActivities] = useState(previewActivities);
  const [conversations, setConversations] = useState(previewConversations);
  const section = sectionInfo[activeSection];

  const addClient = (client: Omit<ClientRecord, "id" | "initials" | "tone">) => setClients((items) => [{ ...client, id: `client-${Date.now()}`, initials: initialsFor(client.company), tone: getInitialsTone(items.length) }, ...items]);
  const addTeamMember = (member: Omit<TeamMember, "id" | "initials" | "tone" | "tasks" | "status">) => setTeam((items) => [{ ...member, id: `member-${Date.now()}`, initials: initialsFor(member.name), tone: getInitialsTone(items.length), tasks: 0, status: "Available" }, ...items]);
  const addTask = (task: Omit<TaskRecord, "id">) => setTasks((items) => [{ ...task, id: `task-${Date.now()}` }, ...items]);
  const changeTaskStatus = (id: string, status: TaskStatus) => setTasks((items) => items.map((task) => task.id === id ? { ...task, status } : task));
  const addActivity = (activity: Omit<ActivityRecord, "id">) => setActivities((items) => [...items, { ...activity, id: `activity-${Date.now()}` }]);
  const selectSection = (nextSection: Section) => { setActiveSection(nextSection); setSearch(""); };

  return (
    <div className="min-h-screen bg-muted/40 text-foreground">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[248px] flex-col bg-navy lg:flex"><WorkspaceNavigation active={activeSection} onSelect={selectSection} /></aside>
      <div className="min-w-0 lg:pl-[248px]">
        <header className="sticky top-0 z-20 flex h-[68px] items-center justify-between gap-3 border-b border-border bg-background/95 px-4 backdrop-blur sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <Sheet><SheetTrigger asChild><Button type="button" variant="outline" size="icon" className="h-9 w-9 shrink-0 lg:hidden" aria-label="Open navigation"><Menu className="h-4 w-4" /></Button></SheetTrigger><SheetContent side="left" className="w-[280px] border-navy bg-navy p-0 text-primary-foreground"><SheetHeader className="sr-only"><SheetTitle>Kiru workspace navigation</SheetTitle></SheetHeader><WorkspaceNavigation active={activeSection} onSelect={selectSection} compact /></SheetContent></Sheet>
            <div className="hidden min-w-0 sm:block"><p className="truncate text-xs text-muted-foreground">Workspace <span className="px-1.5">/</span><span className="text-foreground">{section.title}</span></p><p className="mt-1 truncate text-sm font-medium">Kiru Tech</p></div>
            <div className="sm:hidden"><LogoMark variant="navy" className="h-8 w-8" /></div>
          </div>
          <div className="flex min-w-0 items-center justify-end gap-2 sm:gap-3">
            <div className="relative hidden w-48 md:block xl:w-64"><Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" /><Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search workspace" aria-label="Search workspace" className="h-9 pl-9 text-xs" /></div>
            <Button type="button" variant="ghost" size="icon" className="relative h-9 w-9 text-muted-foreground" aria-label="Notifications"><Bell className="h-4 w-4" /><span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-gold" /></Button>
            <span className="hidden h-7 w-px bg-border sm:block" />
            <div className="flex items-center gap-2"><span className="grid h-8 w-8 place-items-center bg-primary text-[10px] font-semibold text-primary-foreground">KT</span><span className="hidden text-xs font-medium sm:inline">Kiru team</span></div>
            <Button asChild type="button" variant="outline" size="sm" className="hidden sm:inline-flex"><Link to="/">Public site</Link></Button>
          </div>
        </header>
        <main className="mx-auto max-w-[1440px] p-4 sm:p-6 lg:p-8">
          <div className="mb-4 flex gap-2 md:hidden"><div className="relative min-w-0 flex-1"><Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" /><Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search this view" aria-label="Search this view" className="h-9 pl-9 text-xs" /></div><Button asChild type="button" variant="outline" size="sm" className="shrink-0"><Link to="/">Site</Link></Button></div>
          {activeSection === "overview" && <Overview clients={clients} team={team} tasks={tasks} activities={activities} onNavigate={selectSection} />}
          {activeSection === "clients" && <ClientsView clients={clients} onSave={addClient} search={search} />}
          {activeSection === "team" && <TeamView team={team} onSave={addTeamMember} search={search} />}
          {activeSection === "tasks" && <TasksView tasks={tasks} team={team} onSave={addTask} onStatusChange={changeTaskStatus} search={search} />}
          {activeSection === "calendar" && <CalendarView activities={activities} onSave={addActivity} />}
          {activeSection === "chat" && <ChatView conversations={conversations} setConversations={setConversations} search={search} />}
          <p className="mt-8 border-t border-border pt-4 text-center text-[10px] text-muted-foreground">Preview workspace · sample data resets when you refresh.</p>
        </main>
      </div>
    </div>
  );
}