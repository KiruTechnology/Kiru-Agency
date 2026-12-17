import { useCallback, useEffect, useMemo, useState } from 'react';
import { setPageMetadata } from '@/lib/metadata';
import {
  ArrowRight,
  Bell,
  BarChart3,
  Building2,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  CircleDot,
  FileText,
  Filter,
  FolderKanban,
  Home,
  LayoutDashboard,
  ListTodo,
  LogOut,
  Mail,
  Menu,
  MessageCircle,
  MoreHorizontal,
  Plus,
  Search,
  Send,
  TrendingUp,
  User,
  Users,
  X,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { LogoMark } from '@/components/site/Logo';
import { SkeletonLoader } from '@/components/SkeletonLoader';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Textarea } from '@/components/ui/textarea';
import {
  dateKey,
  dateOffset,
  type ActivityRecord,
  type ClientRecord,
  type ClientStatus,
  type Conversation,
  type MeetingRequestRecord,
  type PendingClientRecord,
  type ProjectPaymentRecord,
  type ProjectRecord,
  type ProjectRequestRecord,
  type ReportData,
  type ReportFilter,
  type RevenueSummary,
  type TaskPriority,
  type TaskRecord,
  type TaskStatus,
  type TeamMember,
  type VisitorRecord,
} from '@/components/admin/adminData';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import {
  assignWorkspaceRole,
  createProjectPayment,
  createWorkspaceActivity,
  createWorkspaceClient,
  createWorkspaceConversation,
  createWorkspaceProject,
  createWorkspaceRequirement,
  createWorkspaceTask,
  generateReport,
  linkWorkspaceClientAccount,
  listProfilesWithoutRole,
  loadAdminWorkspace,
  loadProjectPayments,
  loadRevenueData,
  sendWorkspaceMessage,
  updateClientMeetingRequest,
  updateWorkspaceProjectProgress,
  updateWorkspaceTeamProfile,
  updateWorkspaceTaskStatus,
  workspaceErrorMessage,
} from '@/lib/workspaceData';

type Section =
  | 'overview'
  | 'clients'
  | 'projects'
  | 'team'
  | 'tasks'
  | 'calendar'
  | 'chat'
  | 'visitors'
  | 'reports'
  | 'revenue';

const navigation: { id: Section; label: string; icon: LucideIcon }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'clients', label: 'Clients', icon: Building2 },
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'team', label: 'Team', icon: Users },
  { id: 'tasks', label: 'Tasks', icon: ListTodo },
  { id: 'calendar', label: 'Calendar', icon: CalendarDays },
  { id: 'chat', label: 'Team chat', icon: MessageCircle },
  { id: 'visitors', label: 'Visitors', icon: FileText },
  { id: 'reports', label: 'Reports', icon: BarChart3 },
  { id: 'revenue', label: 'Revenue', icon: TrendingUp },
];

const sectionInfo: Record<Section, { title: string; description: string }> = {
  overview: { title: 'Overview', description: 'A clear view of work across your studio.' },
  clients: { title: 'Clients', description: 'Relationships, services, and active work.' },
  projects: {
    title: 'Projects',
    description: 'Project ownership, delivery progress, and requirements.',
  },
  team: { title: 'Team', description: 'People, roles, and today’s availability.' },
  tasks: { title: 'Tasks', description: 'Keep delivery moving, one clear next step at a time.' },
  calendar: { title: 'Calendar', description: 'Meetings, milestones, and protected focus time.' },
  chat: { title: 'Team chat', description: 'Stay close to the work and the people behind it.' },
};

const statusCopy: Record<TaskStatus, string> = {
  pending: 'Pending',
  in_progress: 'In progress',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

const statusStyle: Record<TaskStatus, string> = {
  pending: 'border-status-pending/25 bg-status-pending/10 text-status-pending',
  in_progress: 'border-status-progress/25 bg-status-progress/10 text-status-progress',
  completed: 'border-status-complete/25 bg-status-complete/10 text-status-complete',
  cancelled: 'border-status-cancelled/25 bg-status-cancelled/10 text-status-cancelled',
};

const taskStatusOptions: TaskStatus[] = ['pending', 'in_progress', 'completed', 'cancelled'];
const taskFilters = ['All tasks', 'Pending', 'In progress', 'Completed', 'Cancelled'] as const;

function formatDate(
  value: string,
  options: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' },
) {
  return new Date(`${value}T12:00:00`).toLocaleDateString('en-US', options);
}

function PersonAvatar({
  name,
  initials,
  tone,
  size = 'md',
}: {
  name?: string;
  initials: string;
  tone?: string;
  size?: 'sm' | 'md' | 'lg';
}) {
  const sizeClass =
    size === 'sm' ? 'h-7 w-7 text-[10px]' : size === 'lg' ? 'h-12 w-12 text-sm' : 'h-9 w-9 text-xs';
  return (
    <Avatar className={`${sizeClass} border border-background`}>
      <AvatarFallback
        className={`${tone ?? 'bg-secondary text-secondary-foreground'} font-semibold`}
      >
        <span aria-label={name}>{initials}</span>
      </AvatarFallback>
    </Avatar>
  );
}

function StatusBadge({ status }: { status: TaskStatus }) {
  return (
    <Badge variant="outline" className={`${statusStyle[status]} whitespace-nowrap`}>
      {statusCopy[status]}
    </Badge>
  );
}

function TaskStatusSelect({
  value,
  onChange,
}: {
  value: TaskStatus;
  onChange: (value: TaskStatus) => void;
}) {
  return (
    <Select value={value} onValueChange={(next) => onChange(next as TaskStatus)}>
      <SelectTrigger
        aria-label="Change task status"
        className="h-8 w-[138px] bg-background text-xs"
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {taskStatusOptions.map((status) => (
          <SelectItem key={status} value={status}>
            {statusCopy[status]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function WorkspaceNavigation({
  active,
  onSelect,
  compact = false,
  unreadCount = 0,
  user,
  userMenuOpen,
  setUserMenuOpen,
}: {
  active: Section;
  onSelect: (section: Section) => void;
  compact?: boolean;
  unreadCount?: number;
  user: { email?: string | null } | undefined;
  userMenuOpen: boolean;
  setUserMenuOpen: (open: boolean) => void;
}) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 px-5 py-6">
        <LogoMark variant="light" className="h-10 w-10 shrink-0" />
        <div className="min-w-0">
          <p className="font-display text-lg font-semibold leading-none text-primary-foreground">
            Kiru<span className="text-gold">.</span>tech
          </p>
          <p className="mt-1.5 text-[10px] font-medium uppercase tracking-[0.18em] text-primary-foreground/50">
            Workspace
          </p>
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
              aria-current={isActive ? 'page' : undefined}
              className={`relative h-11 w-full justify-start gap-3 px-3 text-sm ${isActive ? 'bg-primary-foreground/10 text-primary-foreground hover:bg-primary-foreground/15 hover:text-primary-foreground' : 'text-primary-foreground/65 hover:bg-primary-foreground/5 hover:text-primary-foreground'}`}
            >
              {isActive && <span className="absolute inset-y-2 left-0 w-0.5 bg-gold" />}
              <Icon className="h-[18px] w-[18px]" />
              <span>{item.label}</span>
              {item.id === 'chat' && unreadCount > 0 && (
                <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-gold px-1 text-[10px] font-semibold text-navy">
                  {unreadCount}
                </span>
              )}
            </Button>
          );
        })}
      </nav>
      {!compact && (
        <div className="relative mt-auto border-t border-primary-foreground/10 bg-navy-deep/30 px-3 pb-4 pt-3">
          <Button
            type="button"
            variant="ghost"
            className="h-auto w-full justify-start gap-3 rounded-lg px-2 py-2.5 text-left text-background hover:bg-primary-foreground/5 hover:text-background"
            onClick={() => setUserMenuOpen((prev) => !prev)}
            aria-label="Open user menu"
            aria-expanded={userMenuOpen}
          >
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-gold/25 bg-gold/10 text-gold">
              <User className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-background">
                {user?.email?.split('@')[0] ?? 'User'}
              </p>
              <p className="truncate text-xs text-background/60">{user?.email ?? 'No email'}</p>
            </div>
            <span className="shrink-0 text-primary-foreground/60 transition-colors">
              {userMenuOpen ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </span>
          </Button>
          {userMenuOpen && (
            <div className="absolute bottom-full left-3 right-3 mb-2 space-y-0.5 rounded-lg border border-primary-foreground/10 bg-navy-deep p-1.5 shadow-elegant">
              <Button
                type="button"
                variant="ghost"
                className="h-10 w-full justify-start gap-3 rounded-md px-3 text-sm text-background/80 hover:bg-primary-foreground/5 hover:text-background"
                asChild
                onClick={() => setUserMenuOpen(false)}
              >
                <Link to="/account">
                  <User className="h-4 w-4 shrink-0 text-gold" />
                  Account
                </Link>
              </Button>
              <Button
                type="button"
                variant="ghost"
                className="h-10 w-full justify-start gap-3 rounded-md px-3 text-sm text-background/80 hover:bg-primary-foreground/5 hover:text-background"
                asChild
                onClick={() => setUserMenuOpen(false)}
              >
                <Link to="/">
                  <Home className="h-4 w-4 shrink-0 text-gold" />
                  Public Site
                </Link>
              </Button>
              <div className="my-1 border-t border-primary-foreground/10" />
              <Button
                type="button"
                variant="ghost"
                className="h-10 w-full justify-start gap-3 rounded-md px-3 text-sm text-background/80 hover:bg-destructive/10 hover:text-destructive"
                onClick={() => {
                  setUserMenuOpen(false);
                  void signOut();
                }}
              >
                <LogOut className="h-4 w-4 shrink-0 text-destructive" />
                Logout
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function PanelHeading({
  title,
  action,
  onAction,
}: {
  title: string;
  action?: string;
  onAction?: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
      <h2 className="font-display text-base font-semibold">{title}</h2>
      {action && onAction && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onAction}
          className="h-8 gap-1 px-2 text-xs text-muted-foreground"
        >
          {action}
          <ArrowRight className="h-3.5 w-3.5" />
        </Button>
      )}
    </div>
  );
}

function Metric({
  label,
  value,
  note,
  icon: Icon,
}: {
  label: string;
  value: string;
  note: string;
  icon: LucideIcon;
}) {
  return (
    <section className="min-w-0 border border-border bg-card p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-muted-foreground">{label}</p>
          <p className="mt-3 font-display text-3xl font-semibold leading-none">{value}</p>
        </div>
        <span className="grid h-9 w-9 shrink-0 place-items-center border border-border bg-background text-muted-foreground">
          <Icon className="h-4 w-4" />
        </span>
      </div>
      <p className="mt-4 text-xs text-muted-foreground">{note}</p>
    </section>
  );
}

function ClientDialog({
  onSave,
}: {
  onSave: (
    client: Omit<ClientRecord, 'id' | 'initials' | 'tone' | 'projects' | 'linkedAccount'>,
  ) => Promise<boolean>;
}) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button type="button" className="gap-2">
          <Plus className="h-4 w-4" />
          Add client
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add a client</DialogTitle>
          <DialogDescription>Add a client record to the workspace.</DialogDescription>
        </DialogHeader>
        <form
          className="space-y-4"
          onSubmit={async (event) => {
            event.preventDefault();
            const form = event.currentTarget;
            const data = new FormData(event.currentTarget);
            const saved = await onSave({
              name: String(data.get('name')),
              company: String(data.get('company')),
              email: String(data.get('email')),
              service: String(data.get('service')),
              status: String(data.get('status')) as ClientStatus,
            });
            if (saved) form.reset();
          }}
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Contact name">
              <Input name="name" placeholder="Alex Morgan" required />
            </FormField>
            <FormField label="Company">
              <Input name="company" placeholder="Company name" required />
            </FormField>
            <FormField label="Email">
              <Input name="email" type="email" placeholder="alex@company.example" required />
            </FormField>
            <FormField label="Service">
              <Input name="service" placeholder="Product engineering" required />
            </FormField>
          </div>
          <FormField label="Relationship">
            <Select name="status" defaultValue="Onboarding">
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Active">Active</SelectItem>
                <SelectItem value="Onboarding">Onboarding</SelectItem>
                <SelectItem value="Paused">Paused</SelectItem>
              </SelectContent>
            </Select>
          </FormField>
          <DialogFooter>
            <Button type="submit">Add client</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function TaskDialog({
  team,
  projects,
  onSave,
}: {
  team: TeamMember[];
  projects: ProjectRecord[];
  onSave: (task: Omit<TaskRecord, 'id'>) => Promise<boolean>;
}) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button type="button" className="gap-2">
          <Plus className="h-4 w-4" />
          New task
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create a task</DialogTitle>
          <DialogDescription>Set an owner and due date to get work moving.</DialogDescription>
        </DialogHeader>
        {!projects.length ? (
          <div className="p-6 text-center">
            <p className="text-sm text-muted-foreground">
              No projects yet. Create a project first in the <strong>Projects</strong> section, then
              assign tasks.
            </p>
          </div>
        ) : (
          <form
            className="space-y-4"
            onSubmit={async (event) => {
              event.preventDefault();
              const form = event.currentTarget;
              const data = new FormData(form);
              const projectId = String(data.get('projectId'));
              const project = projects.find((item) => item.id === projectId);
              const assigneeId = String(data.get('assigneeId') ?? '');
              const member = team.find((person) => person.id === assigneeId);
              if (!project) return;
              const saved = await onSave({
                title: String(data.get('title')),
                projectId,
                project: project.name,
                client: project.client,
                assigneeId: assigneeId || undefined,
                assignee: member?.name ?? 'Unassigned',
                initials: member?.initials ?? '--',
                status: 'pending',
                priority: String(data.get('priority')) as TaskPriority,
                dueDate: String(data.get('dueDate')),
              });
              if (saved) form.reset();
            }}
          >
            <FormField label="Task name">
              <Input name="title" placeholder="What needs to be done?" required />
            </FormField>
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Project">
                <Select name="projectId" defaultValue={projects[0]?.id}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {projects.map((project) => (
                      <SelectItem key={project.id} value={project.id}>
                        {project.name} · {project.client}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FormField>
              <FormField label="Assignee">
                <Select name="assigneeId" defaultValue={team[0]?.id}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a teammate" />
                  </SelectTrigger>
                  <SelectContent>
                    {team.map((person) => (
                      <SelectItem key={person.id} value={person.id}>
                        {person.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FormField>
              <FormField label="Priority">
                <Select name="priority" defaultValue="Medium">
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="High">High</SelectItem>
                    <SelectItem value="Medium">Medium</SelectItem>
                    <SelectItem value="Low">Low</SelectItem>
                  </SelectContent>
                </Select>
              </FormField>
            </div>
            <FormField label="Due date">
              <Input name="dueDate" type="date" defaultValue={dateOffset(2)} required />
            </FormField>
            <DialogFooter>
              <Button type="submit">Create task</Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}

function ProjectDialog({
  clients,
  onSave,
}: {
  clients: ClientRecord[];
  onSave: (project: {
    clientId: string;
    name: string;
    description: string;
    dueDate: string | null;
  }) => Promise<boolean>;
}) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button type="button" className="gap-2">
          <Plus className="h-4 w-4" />
          New project
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create a project</DialogTitle>
          <DialogDescription>Assign the project to an existing client.</DialogDescription>
        </DialogHeader>
        {!clients.length ? (
          <div className="p-6 text-center">
            <p className="text-sm text-muted-foreground">
              No clients yet. Add a client first in the <strong>Clients</strong> section, then
              create a project.
            </p>
          </div>
        ) : (
          <form
            className="space-y-4"
            onSubmit={async (event) => {
              event.preventDefault();
              const form = event.currentTarget;
              const values = new FormData(form);
              const saved = await onSave({
                clientId: String(values.get('clientId')),
                name: String(values.get('name')).trim(),
                description: String(values.get('description')).trim(),
                dueDate: String(values.get('dueDate')) || null,
              });
              if (saved) form.reset();
            }}
          >
            <FormField label="Client">
              <Select name="clientId" defaultValue={clients[0]?.id}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {clients.map((client) => (
                    <SelectItem key={client.id} value={client.id}>
                      {client.company}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormField>
            <FormField label="Project name">
              <Input name="name" required maxLength={160} />
            </FormField>
            <FormField label="Description">
              <Textarea name="description" rows={4} maxLength={5000} />
            </FormField>
            <FormField label="Target date">
              <Input name="dueDate" type="date" />
            </FormField>
            <DialogFooter>
              <Button type="submit">Create project</Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}

function LinkClientAccountDialog({
  client,
  onSave,
}: {
  client: ClientRecord;
  onSave: (clientId: string, email: string) => Promise<boolean>;
}) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button type="button" variant="outline" size="sm">
          Link account
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Link client account</DialogTitle>
          <DialogDescription>
            Link a confirmed account to {client.company}. This gives that account access to this
            client’s projects.
          </DialogDescription>
        </DialogHeader>
        <form
          className="space-y-4"
          onSubmit={async (event) => {
            event.preventDefault();
            const form = event.currentTarget;
            const email = String(new FormData(form).get('email')).trim();
            if (await onSave(client.id, email)) form.reset();
          }}
        >
          <FormField label="Confirmed account email">
            <Input name="email" type="email" required autoComplete="email" />
          </FormField>
          <DialogFooter>
            <Button type="submit">Link account</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function RequirementDialog({
  project,
  onSave,
}: {
  project: ProjectRecord;
  onSave: (input: {
    projectId: string;
    title: string;
    description: string;
    requestType: 'requirement';
  }) => Promise<boolean>;
}) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button type="button" variant="outline" size="sm" className="gap-2">
          <Plus className="h-3.5 w-3.5" />
          Add requirement
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New project requirement</DialogTitle>
          <DialogDescription>Add a delivery requirement for {project.name}.</DialogDescription>
        </DialogHeader>
        <form
          className="space-y-4"
          onSubmit={async (event) => {
            event.preventDefault();
            const form = event.currentTarget;
            const values = new FormData(form);
            const saved = await onSave({
              projectId: project.id,
              title: String(values.get('title')).trim(),
              description: String(values.get('description')).trim(),
              requestType: 'requirement',
            });
            if (saved) form.reset();
          }}
        >
          <FormField label="Requirement">
            <Input name="title" required minLength={3} maxLength={160} />
          </FormField>
          <FormField label="Details">
            <Textarea name="description" rows={4} maxLength={5000} />
          </FormField>
          <DialogFooter>
            <Button type="submit">Save requirement</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function ProjectProgress({
  project,
  disabled,
  onSave,
}: {
  project: ProjectRecord;
  disabled: boolean;
  onSave: (projectId: string, progress: number) => void;
}) {
  const [progress, setProgress] = useState(String(project.progress));
  useEffect(() => setProgress(String(project.progress)), [project.progress]);
  return (
    <form
      className="mt-5 flex items-end gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        const value = Number(progress);
        if (Number.isInteger(value) && value >= 0 && value <= 100) onSave(project.id, value);
      }}
    >
      <div className="min-w-0 flex-1 space-y-2">
        <Label htmlFor={`progress-${project.id}`} className="text-xs">
          Progress (%)
        </Label>
        <Input
          id={`progress-${project.id}`}
          type="number"
          min={0}
          max={100}
          value={progress}
          onChange={(event) => setProgress(event.target.value)}
          disabled={disabled}
        />
      </div>
      {!disabled && (
        <Button type="submit" variant="outline" size="sm">
          Update
        </Button>
      )}
    </form>
  );
}

function ProjectsView({
  projects,
  clients,
  requests,
  canManage,
  onCreate,
  onCreateRequirement,
  onProgressChange,
}: {
  projects: ProjectRecord[];
  clients: ClientRecord[];
  requests: ProjectRequestRecord[];
  canManage: boolean;
  onCreate: (project: {
    clientId: string;
    name: string;
    description: string;
    dueDate: string | null;
  }) => Promise<boolean>;
  onCreateRequirement: (input: {
    projectId: string;
    title: string;
    description: string;
    requestType: 'requirement';
  }) => Promise<boolean>;
  onProgressChange: (projectId: string, progress: number) => void;
}) {
  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-3xl font-semibold">Projects</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Project ownership, delivery progress, and requirements.
          </p>
        </div>
        {canManage && <ProjectDialog clients={clients} onSave={onCreate} />}
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        {projects.map((project) => {
          const projectRequests = requests.filter((request) => request.projectId === project.id);
          return (
            <section key={project.id} className="border border-border bg-card p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs uppercase tracking-wide text-muted-foreground">
                    {project.client} · {project.status}
                  </p>
                  <h2 className="mt-2 font-display text-xl font-semibold">{project.name}</h2>
                </div>
                <RequirementDialog project={project} onSave={onCreateRequirement} />
              </div>
              <p className="mt-3 text-sm text-muted-foreground">
                {project.description || 'No project description yet.'}
              </p>
              {project.dueDate && (
                <p className="mt-3 text-xs text-muted-foreground">Target date: {project.dueDate}</p>
              )}
              <div
                className="mt-5 h-2 bg-muted"
                role="progressbar"
                aria-label={`${project.name} progress`}
                aria-valuenow={project.progress}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div className="h-full bg-primary" style={{ width: `${project.progress}%` }} />
              </div>
              <ProjectProgress project={project} disabled={!canManage} onSave={onProgressChange} />
              <div className="mt-5 border-t border-border pt-4">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Requirements and requests
                </h3>
                {projectRequests.length ? (
                  <ul className="mt-3 divide-y divide-border">
                    {projectRequests.map((request) => (
                      <li key={request.id} className="py-3 first:pt-0 last:pb-0">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-sm font-medium">{request.title}</p>
                          <span className="text-xs capitalize text-muted-foreground">
                            {request.status.replace(/_/g, ' ')}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {request.requestType === 'requirement'
                            ? 'Team requirement'
                            : 'Client feature request'}
                          {request.description ? ` · ${request.description}` : ''}
                        </p>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-3 text-xs text-muted-foreground">
                    No requirements or requests yet.
                  </p>
                )}
              </div>
            </section>
          );
        })}
      </div>
      {!projects.length && (
        <EmptyState
          title="No projects yet"
          description={
            clients.length
              ? 'Create a project to start tracking delivery.'
              : 'Create a client before adding a project.'
          }
        />
      )}
    </div>
  );
}

function ActivityDialog({
  selectedDate,
  clients,
  onSave,
}: {
  selectedDate: string;
  clients: ClientRecord[];
  onSave: (activity: Omit<ActivityRecord, 'id'>) => Promise<boolean>;
}) {
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState(selectedDate);
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) setDate(selectedDate);
      }}
    >
      <DialogTrigger asChild>
        <Button type="button" className="gap-2">
          <Plus className="h-4 w-4" />
          Add activity
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Schedule an activity</DialogTitle>
          <DialogDescription>Add a meeting, review, focus block, or deadline.</DialogDescription>
        </DialogHeader>
        <form
          className="space-y-4"
          onSubmit={async (event) => {
            event.preventDefault();
            const form = event.currentTarget;
            const data = new FormData(form);
            const clientId = String(data.get('clientId') ?? '');
            const saved = await onSave({
              title: String(data.get('title')),
              date,
              time: String(data.get('time')),
              kind: String(data.get('kind')) as ActivityRecord['kind'],
              people: String(data.get('people')) || 'Kiru team',
              clientId: clientId && clientId !== 'none' ? clientId : undefined,
              client: clients.find((client) => client.id === clientId)?.company,
            });
            if (saved) {
              form.reset();
              setOpen(false);
            }
          }}
        >
          <FormField label="Activity name">
            <Input name="title" placeholder="Project check-in" required />
          </FormField>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Date">
              <Input
                name="date"
                type="date"
                value={date}
                onChange={(event) => setDate(event.target.value)}
                required
              />
            </FormField>
            <FormField label="Time">
              <Input name="time" type="time" defaultValue="10:00" required />
            </FormField>
            <FormField label="Type">
              <Select name="kind" defaultValue="Meeting">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Meeting">Meeting</SelectItem>
                  <SelectItem value="Review">Review</SelectItem>
                  <SelectItem value="Focus time">Focus time</SelectItem>
                  <SelectItem value="Deadline">Deadline</SelectItem>
                </SelectContent>
              </Select>
            </FormField>
            <FormField label="Attendees or notes">
              <Input name="people" placeholder="Add attendees or a short note" />
            </FormField>
          </div>
          <FormField label="Client (optional)">
            <Select name="clientId" defaultValue="none">
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">No client</SelectItem>
                {clients.map((client) => (
                  <SelectItem key={client.id} value={client.id}>
                    {client.company}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>
          <DialogFooter>
            <Button type="submit">Save activity</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function FormField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <Label className="text-xs text-muted-foreground">{label}</Label>
      {children}
    </div>
  );
}

function Overview({
  clients,
  team,
  tasks,
  activities,
  onNavigate,
}: {
  clients: ClientRecord[];
  team: TeamMember[];
  tasks: TaskRecord[];
  activities: ActivityRecord[];
  onNavigate: (section: Section) => void;
}) {
  const todayDate = new Date();
  const today = dateKey(todayDate);
  const openTasks = tasks.filter(
    (task) => task.status === 'pending' || task.status === 'in_progress',
  );
  const meetingsToday = activities
    .filter((activity) => activity.date === today)
    .sort((a, b) => a.time.localeCompare(b.time));
  const activeClients = clients.filter((client) => client.status === 'Active').length;
  const completed = tasks.filter((task) => task.status === 'completed').length;
  const greeting =
    new Date().getHours() < 12
      ? 'Good morning'
      : new Date().getHours() < 17
        ? 'Good afternoon'
        : 'Good evening';
  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow">
            {todayDate.toLocaleDateString('en-US', { weekday: 'long' })} ·{' '}
            {formatDate(today, { month: 'long', day: 'numeric', year: 'numeric' })}
          </p>
          <h1 className="mt-3 font-display text-3xl font-semibold sm:text-4xl">{greeting}.</h1>
          <p className="mt-2 max-w-xl text-sm text-muted-foreground">
            Here’s the shape of work across your studio today.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={() => onNavigate('calendar')}
          className="h-10 gap-2 self-start sm:self-auto"
        >
          <CalendarDays className="h-4 w-4" />
          Open calendar
        </Button>
      </div>
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Metric
          label="Active clients"
          value={String(activeClients).padStart(2, '0')}
          note="Current client relationships"
          icon={Building2}
        />
        <Metric
          label="Open tasks"
          value={String(openTasks.length).padStart(2, '0')}
          note="Pending or in progress"
          icon={ListTodo}
        />
        <Metric
          label="Completed"
          value={String(completed).padStart(2, '0')}
          note="Completed tasks"
          icon={CheckCircle2}
        />
        <Metric
          label="Active teammates"
          value={String(team.filter((person) => person.status === 'Active').length).padStart(
            2,
            '0',
          )}
          note={`of ${team.length} workspace members`}
          icon={Users}
        />
      </div>
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(300px,0.9fr)]">
        <section className="min-w-0 border border-border bg-card">
          <PanelHeading
            title="Priority work"
            action="All tasks"
            onAction={() => onNavigate('tasks')}
          />
          <div className="divide-y divide-border">
            {openTasks.slice(0, 4).map((task) => (
              <TaskRow key={task.id} task={task} onStatusChange={() => undefined} compact />
            ))}
            {openTasks.length === 0 && (
              <p className="px-5 py-8 text-sm text-muted-foreground">No open tasks right now.</p>
            )}
          </div>
        </section>
        <section className="min-w-0 border border-border bg-card">
          <PanelHeading
            title="Today’s schedule"
            action="Calendar"
            onAction={() => onNavigate('calendar')}
          />
          <div className="divide-y divide-border">
            {meetingsToday.length ? (
              meetingsToday.map((activity) => <ActivityRow key={activity.id} activity={activity} />)
            ) : (
              <div className="px-5 py-8 text-sm text-muted-foreground">
                Nothing scheduled for today.
              </div>
            )}
          </div>
          <div className="border-t border-border px-5 py-4">
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Task status</span>
              <span className="font-medium">{tasks.length} total</span>
            </div>
            <div
              className="mt-3 flex h-2 overflow-hidden bg-muted"
              aria-label="Task status overview"
            >
              {taskStatusOptions.map((status) => (
                <span
                  key={status}
                  className={`${statusStyle[status].split(' ')[0].replace('border-', 'bg-')} h-full`}
                  style={{
                    width: `${tasks.length ? (tasks.filter((task) => task.status === status).length / tasks.length) * 100 : 0}%`,
                  }}
                />
              ))}
            </div>
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
              {taskStatusOptions.map((status) => (
                <span
                  key={status}
                  className="inline-flex items-center gap-1.5 text-[10px] text-muted-foreground"
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${statusStyle[status].split(' ')[0].replace('border-', 'bg-')}`}
                  />
                  {statusCopy[status]}
                </span>
              ))}
            </div>
          </div>
        </section>
      </div>
      <section className="border border-border bg-card">
        <PanelHeading
          title="Client portfolio"
          action="View clients"
          onAction={() => onNavigate('clients')}
        />
        <div className="grid sm:grid-cols-2 xl:grid-cols-4">
          {clients.slice(0, 4).map((client, index) => (
            <div
              key={client.id}
              className={`flex items-center gap-3 px-5 py-4 ${index % 2 === 0 ? 'xl:border-r' : ''} border-border ${index < 2 ? 'sm:border-b xl:border-b-0' : ''}`}
            >
              <span
                className={`grid h-10 w-10 shrink-0 place-items-center font-semibold text-xs ${client.tone}`}
              >
                {client.initials}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{client.company}</p>
                <p className="mt-1 truncate text-xs text-muted-foreground">
                  {client.projects} active {client.projects === 1 ? 'project' : 'projects'}
                </p>
              </div>
              <span
                className={`ml-auto h-2 w-2 shrink-0 rounded-full ${client.status === 'Active' ? 'bg-status-complete' : client.status === 'Paused' ? 'bg-muted-foreground/40' : 'bg-status-pending'}`}
              />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function TaskRow({
  task,
  onStatusChange,
  compact = false,
}: {
  task: TaskRecord;
  onStatusChange: (status: TaskStatus) => void;
  compact?: boolean;
}) {
  return (
    <div className={`flex min-w-0 items-center gap-3 px-4 sm:px-5 ${compact ? 'py-3.5' : 'py-4'}`}>
      <span
        className={`hidden h-2 w-2 shrink-0 rounded-full sm:block ${task.priority === 'High' ? 'bg-status-cancelled' : task.priority === 'Medium' ? 'bg-status-pending' : 'bg-status-progress'}`}
      />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{task.title}</p>
        <p className="mt-1 truncate text-xs text-muted-foreground">
          {task.project}
          <span className="px-1.5">·</span>
          {task.client}
        </p>
      </div>
      <div className="hidden min-w-[100px] items-center gap-2 md:flex">
        <PersonAvatar name={task.assignee} initials={task.initials} size="sm" />
        <span className="truncate text-xs text-muted-foreground">
          {task.assignee.split(' ')[0]}
        </span>
      </div>
      {!compact && (
        <div className="hidden sm:block">
          <PriorityBadge priority={task.priority} />
        </div>
      )}
      {compact ? (
        <StatusBadge status={task.status} />
      ) : (
        <TaskStatusSelect value={task.status} onChange={onStatusChange} />
      )}
      {!compact && (
        <span className="hidden w-16 text-right text-xs text-muted-foreground lg:block">
          {task.dueDate ? formatDate(task.dueDate) : 'No date'}
        </span>
      )}
    </div>
  );
}

function PriorityBadge({ priority }: { priority: TaskPriority }) {
  const styles: Record<TaskPriority, string> = {
    High: 'text-status-cancelled',
    Medium: 'text-status-pending',
    Low: 'text-muted-foreground',
  };
  return (
    <span className={`inline-flex min-w-[66px] items-center gap-1.5 text-xs ${styles[priority]}`}>
      <CircleDot className="h-3 w-3" />
      {priority}
    </span>
  );
}

function ActivityRow({ activity }: { activity: ActivityRecord }) {
  const marker =
    activity.kind === 'Deadline'
      ? 'bg-status-cancelled'
      : activity.kind === 'Focus time'
        ? 'bg-status-progress'
        : 'bg-gold';
  return (
    <div className="flex gap-3 px-5 py-4">
      <div className="w-12 shrink-0 pt-0.5 text-xs font-medium tabular-nums text-muted-foreground">
        {activity.time}
      </div>
      <div className={`mt-0.5 h-9 w-0.5 shrink-0 ${marker}`} />
      <div className="min-w-0">
        <p className="truncate text-sm font-medium">{activity.title}</p>
        <p className="mt-1 truncate text-xs text-muted-foreground">{activity.people}</p>
      </div>
    </div>
  );
}

function ClientsView({
  clients,
  canManage,
  canLink,
  onSave,
  onLink,
  search,
}: {
  clients: ClientRecord[];
  canManage: boolean;
  canLink: boolean;
  onSave: (
    client: Omit<ClientRecord, 'id' | 'initials' | 'tone' | 'projects' | 'linkedAccount'>,
  ) => Promise<boolean>;
  onLink: (clientId: string, email: string) => Promise<boolean>;
  search: string;
}) {
  const [statusFilter, setStatusFilter] = useState('All relationships');
  const filtered = clients.filter(
    (client) =>
      `${client.name} ${client.company} ${client.email} ${client.service}`
        .toLowerCase()
        .includes(search.toLowerCase()) &&
      (statusFilter === 'All relationships' || client.status === statusFilter),
  );
  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-3xl font-semibold">Clients</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            A thoughtful view of every relationship.
          </p>
        </div>
        {canManage && <ClientDialog onSave={onSave} />}
      </div>
      <div className="flex flex-col gap-3 border border-border bg-card p-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 text-sm">
          <span className="font-medium">{filtered.length}</span>
          <span className="text-muted-foreground">clients</span>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full gap-2 sm:w-[190px]">
              <Filter className="h-3.5 w-3.5 text-muted-foreground" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All relationships">All relationships</SelectItem>
              <SelectItem value="Active">Active</SelectItem>
              <SelectItem value="Onboarding">Onboarding</SelectItem>
              <SelectItem value="Paused">Paused</SelectItem>
            </SelectContent>
          </Select>
          <Button
            type="button"
            variant="outline"
            className="gap-2"
            onClick={() => setStatusFilter('All relationships')}
          >
            <X className="h-3.5 w-3.5" />
            Clear filters
          </Button>
        </div>
      </div>
      <section className="overflow-hidden border border-border bg-card">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left">
            <thead>
              <tr className="border-b border-border bg-muted/40 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                <th className="px-5 py-3">Client</th>
                <th className="px-4 py-3">Service</th>
                <th className="px-4 py-3">Projects</th>
                <th className="px-4 py-3">Relationship</th>
                <th className="px-5 py-3 text-right">Contact</th>
                {canLink && <th className="px-4 py-3">Portal access</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((client) => (
                <tr key={client.id} className="transition-colors hover:bg-muted/30">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <span
                        className={`grid h-10 w-10 shrink-0 place-items-center text-xs font-semibold ${client.tone}`}
                      >
                        {client.initials}
                      </span>
                      <div>
                        <p className="font-medium text-sm">{client.company}</p>
                        <p className="mt-1 text-xs text-muted-foreground">{client.name}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-sm text-muted-foreground">{client.service}</td>
                  <td className="px-4 py-4 text-sm">{client.projects}</td>
                  <td className="px-4 py-4">
                    <ClientStatusBadge status={client.status} />
                  </td>
                  <td className="px-5 py-4 text-right">
                    <a
                      className="text-sm text-primary underline-offset-4 hover:underline"
                      href={`mailto:${client.email}`}
                    >
                      {client.email}
                    </a>
                  </td>
                  {canLink && (
                    <td className="px-4 py-4">
                      {client.linkedAccount ? (
                        <Badge variant="secondary">Linked</Badge>
                      ) : (
                        <LinkClientAccountDialog client={client} onSave={onLink} />
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!filtered.length && (
          <EmptyState
            title="No clients found"
            description="Try a different search or relationship filter."
          />
        )}
      </section>
    </div>
  );
}

function ClientStatusBadge({ status }: { status: ClientStatus }) {
  const styles: Record<ClientStatus, string> = {
    Active: 'border-status-complete/25 bg-status-complete/10 text-status-complete',
    Onboarding: 'border-status-pending/25 bg-status-pending/10 text-status-pending',
    Paused: 'border-border bg-muted text-muted-foreground',
  };
  return (
    <Badge variant="outline" className={styles[status]}>
      {status}
    </Badge>
  );
}

function TeamProfileDialog({
  member,
  onSave,
}: {
  member: TeamMember;
  onSave: (input: { userId: string; fullName: string; jobTitle: string }) => Promise<boolean>;
}) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-muted-foreground"
          aria-label={`Edit ${member.name}`}
        >
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit teammate profile</DialogTitle>
          <DialogDescription>
            Role assignments are managed separately from profile details.
          </DialogDescription>
        </DialogHeader>
        <form
          className="space-y-4"
          onSubmit={async (event) => {
            event.preventDefault();
            const form = event.currentTarget;
            const values = new FormData(form);
            const saved = await onSave({
              userId: member.id,
              fullName: String(values.get('fullName')).trim(),
              jobTitle: String(values.get('jobTitle')).trim(),
            });
            if (saved) form.reset();
          }}
        >
          <FormField label="Full name">
            <Input name="fullName" defaultValue={member.name} required maxLength={120} />
          </FormField>
          <FormField label="Job title">
            <Input name="jobTitle" defaultValue={member.title} maxLength={120} />
          </FormField>
          <DialogFooter>
            <Button type="submit">Save profile</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function TeamView({
  team,
  pendingMembers,
  canManage,
  onUpdate,
  onAssign,
  search,
}: {
  team: TeamMember[];
  pendingMembers: { user_id: string; email: string; full_name: string | null }[];
  canManage: boolean;
  onUpdate: (input: { userId: string; fullName: string; jobTitle: string }) => Promise<boolean>;
  onAssign?: (userId: string, role: 'admin' | 'manager' | 'staff') => Promise<boolean>;
  search: string;
}) {
  const [pendingRole, setPendingRole] = useState<'admin' | 'manager' | 'staff'>('staff');
  const filtered = team.filter((person) =>
    `${person.name} ${person.title} ${person.email} ${person.role}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );
  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-3xl font-semibold">Team</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          The people building thoughtful products together.
        </p>
      </div>
      {pendingMembers.length > 0 && canManage && onAssign && (
        <section className="border border-navy/20 bg-navy/20 p-5 rounded-lg">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-gold-deep mb-4">
            Pending workspace access
          </h2>
          <div className="space-y-3">
            {pendingMembers.map((person) => (
              <div
                key={person.user_id}
                className="flex items-center justify-between gap-3 p-3 bg-navy/10 rounded-lg border border-navy/10"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-primary-foreground">
                    {person.full_name || person.email}
                  </p>
                  <p className="mt-0.5 text-xs text-navy-soft/70">{person.email}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Select
                    value={pendingRole}
                    onValueChange={(v) => setPendingRole(v as 'admin' | 'manager' | 'staff')}
                    className="w-[150px] border-navy/30"
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="staff">Staff</SelectItem>
                      <SelectItem value="manager">Manager</SelectItem>
                      <SelectItem value="admin">Admin</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => void onAssign(person.user_id, pendingRole)}
                    disabled={!pendingRole}
                    className="bg-gold text-navy-deep hover:bg-gold-deep hover:text-primary-foreground disabled:opacity-50"
                  >
                    Assign
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {filtered.map((member) => (
          <section key={member.id} className="border border-border bg-card p-5">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <PersonAvatar
                  name={member.name}
                  initials={member.initials}
                  tone={member.tone}
                  size="lg"
                />
                <div>
                  <h2 className="font-medium">{member.name}</h2>
                  <p className="mt-1 text-xs text-muted-foreground">{member.title}</p>
                </div>
              </div>
              {canManage && <TeamProfileDialog member={member} onSave={onUpdate} />}
            </div>
            <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
              <span className="text-xs text-muted-foreground">Workspace role</span>
              <Badge variant="secondary" className="rounded-sm">
                {member.role}
              </Badge>
            </div>
            <div className="mt-3 flex items-center justify-between">
              <span className="text-xs text-muted-foreground">Account status</span>
              <span className="inline-flex items-center gap-2 text-xs">
                <span
                  className={`h-2 w-2 rounded-full ${member.status === 'Active' ? 'bg-status-complete' : member.status === 'Inactive' ? 'bg-muted-foreground/40' : 'bg-status-pending'}`}
                />
                {member.status}
              </span>
            </div>
            <div className="mt-3 flex items-center justify-between">
              <span className="text-xs text-muted-foreground">Open tasks</span>
              <span className="text-sm font-medium tabular-nums">{member.tasks}</span>
            </div>
            <a
              className="mt-4 block truncate border-t border-border pt-4 text-xs text-muted-foreground hover:text-primary"
              href={`mailto:${member.email}`}
            >
              {member.email}
            </a>
          </section>
        ))}
      </div>
      {!filtered.length && (
        <EmptyState
          title="No teammates found"
          description="Try searching by name, role, or email."
        />
      )}
    </div>
  );
}

function TasksView({
  tasks,
  team,
  projects,
  canManage,
  onSave,
  onStatusChange,
  search,
}: {
  tasks: TaskRecord[];
  team: TeamMember[];
  projects: ProjectRecord[];
  canManage: boolean;
  onSave: (task: Omit<TaskRecord, 'id'>) => Promise<boolean>;
  onStatusChange: (id: string, status: TaskStatus) => void;
  search: string;
}) {
  const [filter, setFilter] = useState<(typeof taskFilters)[number]>('All tasks');
  const filtered = tasks.filter((task) => {
    const matchesText = `${task.title} ${task.project} ${task.client} ${task.assignee}`
      .toLowerCase()
      .includes(search.toLowerCase());
    const filterStatus = filter === 'All tasks' ? true : statusCopy[task.status] === filter;
    return matchesText && filterStatus;
  });
  const counts = taskFilters.map((label) => ({
    label,
    count:
      label === 'All tasks'
        ? tasks.length
        : tasks.filter((task) => statusCopy[task.status] === label).length,
  }));
  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-3xl font-semibold">Tasks</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Make ownership, priority, and progress visible.
          </p>
        </div>
        {canManage && <TaskDialog team={team} projects={projects} onSave={onSave} />}
      </div>
      <div
        className="flex gap-1 overflow-x-auto border-b border-border"
        role="tablist"
        aria-label="Filter tasks"
      >
        {counts.map(({ label, count }) => (
          <Button
            key={label}
            type="button"
            variant="ghost"
            role="tab"
            aria-selected={filter === label}
            onClick={() => setFilter(label)}
            className={`h-10 shrink-0 gap-2 rounded-none border-b-2 px-3 text-xs ${filter === label ? 'border-primary text-primary' : 'border-transparent text-muted-foreground'}`}
          >
            {label}
            <span className="rounded-sm bg-muted px-1.5 py-0.5 text-[10px]">{count}</span>
          </Button>
        ))}
      </div>
      <section className="overflow-hidden border border-border bg-card">
        <div className="flex items-center justify-between border-b border-border px-5 py-3 text-xs text-muted-foreground">
          <span>{filtered.length} work items</span>
          <span className="hidden sm:inline">Status can be updated in place</span>
        </div>
        <div className="divide-y divide-border">
          {filtered.map((task) => (
            <TaskRow
              key={task.id}
              task={task}
              onStatusChange={(status) => onStatusChange(task.id, status)}
            />
          ))}
        </div>
        {!filtered.length && (
          <EmptyState
            title="No tasks in this view"
            description="Create a task or choose another status filter."
          />
        )}
      </section>
    </div>
  );
}

function CalendarView({
  activities,
  clients,
  meetingRequests,
  canManage,
  onSave,
  onMeetingStatus,
}: {
  activities: ActivityRecord[];
  clients: ClientRecord[];
  meetingRequests: MeetingRequestRecord[];
  canManage: boolean;
  onSave: (activity: Omit<ActivityRecord, 'id'>) => Promise<boolean>;
  onMeetingStatus: (requestId: string, status: 'approved' | 'declined') => void;
}) {
  const [cursor, setCursor] = useState(
    () => new Date(new Date().getFullYear(), new Date().getMonth(), 1),
  );
  const [selectedDate, setSelectedDate] = useState(() => dateKey(new Date()));
  const days = useMemo(() => {
    const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
    const mondayOffset = (first.getDay() + 6) % 7;
    const start = new Date(cursor.getFullYear(), cursor.getMonth(), 1 - mondayOffset);
    return Array.from(
      { length: 42 },
      (_, index) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + index),
    );
  }, [cursor]);
  const selectedActivities = activities
    .filter((activity) => activity.date === selectedDate)
    .sort((a, b) => a.time.localeCompare(b.time));
  const monthLabel = cursor.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const today = dateKey(new Date());
  const moveMonth = (amount: number) =>
    setCursor((month) => new Date(month.getFullYear(), month.getMonth() + amount, 1));
  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-3xl font-semibold">Calendar</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Make room for the conversations that move work forward.
          </p>
        </div>
        <ActivityDialog selectedDate={selectedDate} clients={clients} onSave={onSave} />
      </div>
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(290px,0.75fr)]">
        <section className="min-w-0 border border-border bg-card">
          <div className="flex items-center justify-between border-b border-border px-4 py-4 sm:px-5">
            <div>
              <h2 className="font-display text-lg font-semibold">{monthLabel}</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                {activities.length} scheduled activities
              </p>
            </div>
            <div className="flex gap-1">
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="h-8 w-8"
                onClick={() => moveMonth(-1)}
                aria-label="Previous month"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="h-8 w-8"
                onClick={() => {
                  setCursor(new Date());
                  setSelectedDate(today);
                }}
                aria-label="Go to today"
              >
                Today
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="h-8 w-8"
                onClick={() => moveMonth(1)}
                aria-label="Next month"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
          <div className="grid grid-cols-7 border-b border-border bg-muted/30">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => (
              <div
                key={day}
                className="py-2 text-center text-[10px] font-medium uppercase tracking-wider text-muted-foreground sm:text-xs"
              >
                {day}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7">
            {days.map((date, index) => {
              const key = dateKey(date);
              const inMonth = date.getMonth() === cursor.getMonth();
              const isSelected = key === selectedDate;
              const dayActivities = activities.filter((activity) => activity.date === key);
              return (
                <Button
                  key={`${key}-${index}`}
                  type="button"
                  variant="ghost"
                  onClick={() => setSelectedDate(key)}
                  aria-pressed={isSelected}
                  aria-label={`${formatDate(key, { weekday: 'long', month: 'long', day: 'numeric' })}${dayActivities.length ? `, ${dayActivities.length} activities` : ''}`}
                  className={`relative flex h-[58px] min-w-0 flex-col items-center justify-start gap-1 rounded-none border-b border-r border-border p-1 pt-2 text-xs sm:h-[82px] sm:pt-3 ${isSelected ? 'bg-primary/5' : 'hover:bg-muted/50'} ${!inMonth ? 'text-muted-foreground/45' : ''}`}
                >
                  <span
                    className={`grid h-6 w-6 place-items-center rounded-full tabular-nums ${key === today ? 'bg-gold font-semibold text-navy' : isSelected ? 'bg-primary text-primary-foreground' : ''}`}
                  >
                    {date.getDate()}
                  </span>
                  <span className="flex min-h-1.5 items-center gap-0.5">
                    {dayActivities.slice(0, 3).map((activity) => (
                      <span
                        key={activity.id}
                        className={`h-1 w-1 rounded-full ${activity.kind === 'Deadline' ? 'bg-status-cancelled' : activity.kind === 'Focus time' ? 'bg-status-progress' : 'bg-gold'}`}
                      />
                    ))}
                  </span>
                </Button>
              );
            })}
          </div>
          <div className="flex flex-wrap gap-4 border-t border-border px-4 py-3 sm:px-5">
            <CalendarLegend color="bg-gold" label="Meeting / review" />
            <CalendarLegend color="bg-status-progress" label="Focus time" />
            <CalendarLegend color="bg-status-cancelled" label="Deadline" />
          </div>
        </section>
        <section className="border border-border bg-card">
          <div className="border-b border-border px-5 py-4">
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Selected day
            </p>
            <h2 className="mt-1 font-display text-lg font-semibold">
              {formatDate(selectedDate, { weekday: 'long', month: 'long', day: 'numeric' })}
            </h2>
          </div>
          {selectedActivities.length ? (
            <div className="divide-y divide-border">
              {selectedActivities.map((activity) => (
                <ActivityRow key={activity.id} activity={activity} />
              ))}
            </div>
          ) : (
            <div className="px-5 py-9 text-center">
              <span className="mx-auto grid h-10 w-10 place-items-center border border-border text-muted-foreground">
                <CalendarDays className="h-4 w-4" />
              </span>
              <p className="mt-3 text-sm font-medium">Nothing on the calendar</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Leave the day open, or add an activity.
              </p>
            </div>
          )}
          <div className="border-t border-border p-4">
            <ActivityDialog selectedDate={selectedDate} clients={clients} onSave={onSave} />
          </div>
        </section>
      </div>
      <section className="border border-border bg-card">
        <div className="border-b border-border px-5 py-4">
          <h2 className="font-display text-lg font-semibold">Client meeting requests</h2>
        </div>
        {meetingRequests.length ? (
          <ul className="divide-y divide-border">
            {meetingRequests.map((request) => (
              <li
                key={request.id}
                className="flex flex-wrap items-center justify-between gap-4 px-5 py-4"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium">
                    {request.project} · {request.client}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {new Date(request.requestedAt).toLocaleString()} · {request.durationMinutes} min
                    · {request.status}
                  </p>
                  {request.message && (
                    <p className="mt-2 text-sm text-muted-foreground">{request.message}</p>
                  )}
                </div>
                {canManage && request.status === 'pending' && (
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => onMeetingStatus(request.id, 'approved')}
                    >
                      Approve
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => onMeetingStatus(request.id, 'declined')}
                    >
                      Decline
                    </Button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="px-5 py-8 text-sm text-muted-foreground">No client meeting requests.</p>
        )}
      </section>
    </div>
  );
}

function CalendarLegend({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-[10px] text-muted-foreground sm:text-xs">
      <span className={`h-2 w-2 rounded-full ${color}`} />
      {label}
    </span>
  );
}

function ChatView({
  conversations,
  onSendMessage,
  onCreateConversation,
  canCreate,
  search,
}: {
  conversations: Conversation[];
  onSendMessage: (conversationId: string, text: string) => Promise<void>;
  onCreateConversation: (title: string) => Promise<string>;
  canCreate: boolean;
  search: string;
}) {
  const [selectedId, setSelectedId] = useState(conversations[0]?.id ?? '');
  const [draft, setDraft] = useState('');
  const visibleConversations = conversations.filter((conversation) =>
    `${conversation.title} ${conversation.subtitle}`.toLowerCase().includes(search.toLowerCase()),
  );
  const selected =
    conversations.find((conversation) => conversation.id === selectedId) ?? visibleConversations[0];
  const sendMessage = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text || !selected) return;
    try {
      await onSendMessage(selected.id, text);
      setDraft('');
    } catch (caught) {
      toast.error(workspaceErrorMessage(caught));
    }
  };
  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-3xl font-semibold">Team chat</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Keep decisions close to the people doing the work.
        </p>
      </div>
      <section className="grid min-h-[620px] overflow-hidden border border-border bg-card lg:grid-cols-[280px_minmax(0,1fr)]">
        <aside className="border-b border-border lg:border-b-0 lg:border-r">
          <div className="flex items-center justify-between border-b border-border px-4 py-4">
            <div>
              <h2 className="font-medium">Conversations</h2>
              <p className="mt-1 text-[11px] text-muted-foreground">
                {conversations.length} saved threads
              </p>
            </div>
            <Dialog>
              <DialogTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  aria-label="Start a conversation"
                  disabled={!canCreate}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Start a conversation</DialogTitle>
                  <DialogDescription>Create a shared workspace thread.</DialogDescription>
                </DialogHeader>
                <form
                  className="space-y-4"
                  onSubmit={async (event) => {
                    event.preventDefault();
                    const form = event.currentTarget;
                    const values = new FormData(form);
                    try {
                      const id = await onCreateConversation(String(values.get('title')).trim());
                      setSelectedId(id);
                      form.reset();
                    } catch (caught) {
                      toast.error(workspaceErrorMessage(caught));
                    }
                  }}
                >
                  <FormField label="Conversation name">
                    <Input name="title" required maxLength={120} />
                  </FormField>
                  <DialogFooter>
                    <Button type="submit">Create conversation</Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>
          <div className="flex gap-2 overflow-x-auto p-2 lg:block lg:space-y-1 lg:overflow-visible">
            {visibleConversations.map((conversation) => (
              <Button
                key={conversation.id}
                type="button"
                variant="ghost"
                onClick={() => setSelectedId(conversation.id)}
                aria-pressed={selected?.id === conversation.id}
                className={`h-auto min-w-[210px] justify-start gap-3 whitespace-normal px-3 py-3 text-left lg:w-full ${selected?.id === conversation.id ? 'bg-muted' : 'hover:bg-muted/60'}`}
              >
                <span
                  className={`grid h-10 w-10 shrink-0 place-items-center text-xs font-semibold ${conversation.tone}`}
                >
                  {conversation.initials}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs font-medium">{conversation.title}</span>
                  <span className="mt-1 block truncate text-[10px] font-normal text-muted-foreground">
                    {conversation.subtitle}
                  </span>
                </span>
                {conversation.unread ? (
                  <span className="grid h-5 min-w-5 place-items-center rounded-full bg-gold px-1 text-[10px] font-semibold text-navy">
                    {conversation.unread}
                  </span>
                ) : null}
              </Button>
            ))}
            {!visibleConversations.length && (
              <p className="px-3 py-6 text-xs text-muted-foreground">No conversations found.</p>
            )}
          </div>
        </aside>
        {selected ? (
          <div className="flex min-h-[440px] min-w-0 flex-col">
            <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3.5 sm:px-5">
              <div className="flex min-w-0 items-center gap-3">
                <span
                  className={`grid h-9 w-9 shrink-0 place-items-center text-[10px] font-semibold ${selected.tone}`}
                >
                  {selected.initials}
                </span>
                <div className="min-w-0">
                  <h2 className="truncate text-sm font-semibold">{selected.title}</h2>
                  <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                    {selected.subtitle}
                  </p>
                </div>
              </div>
              <Badge variant="outline" className="hidden shrink-0 sm:inline-flex">
                Internal
              </Badge>
            </div>
            <div className="flex-1 space-y-5 overflow-y-auto bg-muted/20 px-4 py-5 sm:px-6">
              <div className="mx-auto w-fit border border-border bg-card px-3 py-1.5 text-[10px] text-muted-foreground">
                Messages
              </div>
              {selected.messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex max-w-[90%] gap-2.5 sm:max-w-[80%] ${message.mine ? 'ml-auto flex-row-reverse' : ''}`}
                >
                  <PersonAvatar
                    name={message.author}
                    initials={message.initials}
                    size="sm"
                    tone={message.mine ? 'bg-primary text-primary-foreground' : undefined}
                  />
                  <div className={`min-w-0 ${message.mine ? 'text-right' : ''}`}>
                    <div
                      className={`mb-1 flex items-baseline gap-2 text-[10px] ${message.mine ? 'justify-end' : ''}`}
                    >
                      <span className="font-medium">{message.author}</span>
                      <span className="text-muted-foreground">{message.time}</span>
                    </div>
                    <p
                      className={`break-words border px-3 py-2.5 text-left text-xs leading-relaxed ${message.mine ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card'}`}
                    >
                      {message.text}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            <form
              onSubmit={sendMessage}
              className="flex items-center gap-2 border-t border-border bg-card p-3 sm:p-4"
            >
              <Input
                aria-label="Write a message"
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                placeholder="Write a message…"
                className="h-10 flex-1"
              />
              <Button
                type="submit"
                size="icon"
                className="h-10 w-10 shrink-0"
                aria-label="Send message"
                disabled={!draft.trim()}
              >
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </div>
        ) : (
          <div className="grid min-h-[360px] place-items-center text-sm text-muted-foreground">
            Choose a conversation to view messages.
          </div>
        )}
      </section>
    </div>
  );
}

function AddTeamMemberDialog({
  pending,
  onAssign,
}: {
  pending: { user_id: string; email: string; full_name: string | null }[];
  onAssign: (userId: string, role: 'admin' | 'manager' | 'staff') => Promise<boolean>;
}) {
  const [role, setRole] = useState<'admin' | 'manager' | 'staff'>('staff');
  return (
    <Dialog>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Give workspace access</DialogTitle>
          <DialogDescription>
            Assign a workspace role to an account that has signed up but has no access yet.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 p-6">
          <p className="text-sm text-muted-foreground">Accounts without workspace access:</p>
          <div className="space-y-2">
            {pending.map((person) => (
              <div
                key={person.user_id}
                className="flex items-center justify-between gap-3 p-3 border border-border rounded-lg bg-card"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">{person.full_name || person.email}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{person.email}</p>
                </div>
                <Select
                  value={role}
                  onValueChange={(v) => setRole(v as 'admin' | 'manager' | 'staff')}
                  className="w-[140px]"
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="staff">Staff</SelectItem>
                    <SelectItem value="manager">Manager</SelectItem>
                    <SelectItem value="admin">Admin</SelectItem>
                  </SelectContent>
                </Select>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => void onAssign(person.user_id, role)}
                  disabled={!role}
                >
                  Assign
                </Button>
              </div>
            ))}
            {!pending.length && (
              <p className="text-xs text-muted-foreground text-center py-4">
                No accounts waiting for workspace access.
              </p>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function NotificationsDialog({
  activities,
  clients,
  onClose,
}: {
  activities: ActivityRecord[];
  clients: ClientRecord[];
  onClose: () => void;
}) {
  const recent = activities
    .slice()
    .sort((a, b) => b.date.localeCompare(a.date) || b.time.localeCompare(a.time))
    .slice(0, 8);
  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="w-[420px] p-0">
        <DialogHeader className="px-6 py-4">
          <DialogTitle className="text-sm">Notifications</DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            Recent workspace activity
          </DialogDescription>
        </DialogHeader>
        <div className="px-6 py-4 max-h-[60vh] overflow-y-auto">
          {recent.length ? (
            <div className="space-y-3">
              {recent.map((activity) => {
                const client = activity.clientId
                  ? clients.find((c) => c.id === activity.clientId)
                  : undefined;
                return (
                  <div key={activity.id} className="flex gap-3 text-sm">
                    <div className="grid h-8 w-8 place-items-center rounded-full bg-muted text-xs font-semibold">
                      {activity.kind === 'Deadline'
                        ? '!'
                        : activity.kind === 'Focus time'
                          ? 'F'
                          : activity.kind === 'Review'
                            ? 'R'
                            : 'M'}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-medium leading-none">{activity.title}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {activity.date} {activity.time}
                        {client ? ` · ${client}` : ''}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground text-center py-8">No recent activity.</p>
          )}
        </div>
        <DialogFooter className="px-6 py-3">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function PendingClientsView({
  pendingClients,
  onApprove,
  onReject,
}: {
  pendingClients: PendingClientRecord[];
  onApprove: (id: string) => Promise<void>;
  onReject: (id: string) => Promise<void>;
}) {
  const [approving, setApproving] = useState<string | null>(null);
  const [rejecting, setRejecting] = useState<string | null>(null);

  const pendingConfirmation = pendingClients.filter((c) => c.status === 'pending_confirmation');
  const confirmed = pendingClients.filter((c) => c.status === 'confirmed');
  const approved = pendingClients.filter((c) => c.status === 'approved');
  const rejected = pendingClients.filter((c) => c.status === 'rejected');

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-3xl font-semibold">Pending Clients</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Client accounts awaiting email confirmation and admin approval.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        <Metric
          label="Awaiting Confirmation"
          value={String(pendingConfirmation.length)}
          note="Checked email but not confirmed"
          icon={Mail}
        />
        <Metric
          label="Confirmed"
          value={String(confirmed.length)}
          note="Email confirmed, awaiting approval"
          icon={CheckCircle2}
        />
        <Metric
          label="Approved"
          value={String(approved.length)}
          note="Approved and active"
          icon={CheckCircle2}
        />
        <Metric label="Rejected" value={String(rejected.length)} note="Access denied" icon={X} />
      </div>

      {pendingConfirmation.length > 0 ? (
        <section className="border border-navy/20 bg-card rounded-lg overflow-hidden">
          <div className="border-b border-navy/10 bg-navy/10 px-5 py-4">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-gold-deep">
              Awaiting Email Confirmation ({pendingConfirmation.length})
            </h2>
          </div>
          <div className="divide-y divide-navy/10">
            {pendingConfirmation.map((client) => (
              <div
                key={client.id}
                className="px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gold/10 text-gold-deep font-semibold text-xs">
                      {client.full_name
                        .split(' ')
                        .map((n) => n[0])
                        .join('')
                        .toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-primary-foreground">
                        {client.full_name}
                      </p>
                      <p className="mt-0.5 text-xs text-navy-soft/70">{client.email}</p>
                    </div>
                  </div>
                  <p className="mt-2 text-xs text-muted-foreground">
                    Requested {new Date(client.created_at).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge
                    variant="outline"
                    className="border-gold/30 bg-gold/10 text-gold-deep text-xs"
                  >
                    Pending Confirmation
                  </Badge>
                </div>
              </div>
            ))}
          </div>
          <div className="px-5 py-4 text-center text-xs text-muted-foreground">
            These clients have signed up but haven’t confirmed their email yet. They cannot access
            the portal until they confirm and an admin approves them.
          </div>
        </section>
      ) : (
        <EmptyState
          title="No clients awaiting confirmation"
          description="All client signups have been confirmed or there are none yet."
        />
      )}

      {confirmed.length > 0 ? (
        <section className="border border-border bg-card rounded-lg overflow-hidden mt-6">
          <div className="border-b border-border bg-muted/40 px-5 py-4">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              Confirmed - Awaiting Admin Approval ({confirmed.length})
            </h2>
          </div>
          <div className="divide-y divide-border">
            {confirmed.map((client) => (
              <div
                key={client.id}
                className="px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary/10 text-primary font-semibold text-xs">
                      {client.full_name
                        .split(' ')
                        .map((n) => n[0])
                        .join('')
                        .toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-primary-foreground">
                        {client.full_name}
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground">{client.email}</p>
                    </div>
                  </div>
                  <p className="mt-2 text-xs text-muted-foreground">
                    Confirmed{' '}
                    {new Date(client.confirmed_at || client.created_at).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge
                    variant="outline"
                    className="border-primary/30 bg-primary/10 text-primary text-xs"
                  >
                    Confirmed
                  </Badge>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => void onApprove(client.id)}
                    disabled={approving === client.id}
                    className="bg-gold text-navy-deep hover:bg-gold-deep disabled:opacity-50"
                  >
                    {approving === client.id ? 'Approving…' : 'Approve'}
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => void onReject(client.id)}
                    disabled={rejecting === client.id}
                    className="text-destructive hover:bg-destructive/10 disabled:opacity-50"
                  >
                    {rejecting === client.id ? 'Rejecting…' : 'Reject'}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {approved.length > 0 || rejected.length > 0 ? (
        <section className="border border-border bg-card rounded-lg overflow-hidden mt-6">
          <div className="border-b border-border bg-muted/40 px-5 py-4">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              Processed ({approved.length + rejected.length})
            </h2>
          </div>
          <div className="divide-y divide-border">
            {[...approved, ...rejected]
              .sort(
                (a, b) =>
                  new Date(b.approved_at || b.created_at).getTime() -
                  new Date(a.approved_at || a.created_at).getTime(),
              )
              .map((client) => (
                <div key={client.id} className="px-5 py-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-muted font-semibold text-xs">
                      {client.full_name
                        .split(' ')
                        .map((n) => n[0])
                        .join('')
                        .toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-primary-foreground">
                        {client.full_name}
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground">{client.email}</p>
                    </div>
                  </div>
                  <span
                    className={`text-xs font-medium ${client.status === 'approved' ? 'text-status-complete' : 'text-destructive'}`}
                  >
                    {client.status.charAt(0).toUpperCase() + client.status.slice(1)}
                  </span>
                </div>
              ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}

function VisitorsView({ visitors }: { visitors: VisitorRecord[] }) {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-3xl font-semibold">Visitor Requests</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Contact form submissions from the Kiru.tech homepage.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        <Metric
          label="Total Visitors"
          value={String(visitors.length)}
          note="All contact form submissions"
          icon={FileText}
        />
        <Metric
          label="New"
          value={String(visitors.filter((v) => v.status === 'new').length)}
          note="Not yet reviewed"
          icon={Mail}
        />
        <Metric
          label="Contacted"
          value={String(visitors.filter((v) => v.status !== 'new').length)}
          note="Already responded"
          icon={CheckCircle2}
        />
      </div>

      <section className="border border-border bg-card rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px] text-left">
            <thead>
              <tr className="border-b border-border bg-muted/40 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                <th className="px-5 py-3">Visitor</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Project Description</th>
                <th className="px-4 py-3">Preferred Slot</th>
                <th className="px-5 py-3 text-right">Status</th>
                <th className="px-5 py-3 text-right">Received</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {visitors.length ? (
                visitors.map((visitor) => (
                  <tr key={visitor.id} className="transition-colors hover:bg-muted/30">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary/10 text-primary font-semibold text-xs">
                          {visitor.name
                            .split(' ')
                            .map((n) => n[0])
                            .join('')
                            .toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-primary-foreground">
                            {visitor.name}
                          </p>
                          <p className="mt-1 text-xs text-muted-foreground">{visitor.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-sm text-muted-foreground">
                      <a
                        href={`mailto:${visitor.email}`}
                        className="text-navy underline underline-offset-2 hover:text-gold"
                      >
                        {visitor.email}
                      </a>
                    </td>
                    <td className="px-4 py-4 text-sm">
                      <p className="text-primary-foreground">{visitor.description}</p>
                    </td>
                    <td className="px-4 py-4 text-sm text-muted-foreground">
                      {visitor.slot || 'No slot selected'}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <Badge
                        variant="outline"
                        className={`${
                          visitor.status === 'new'
                            ? 'border-status-pending/25 bg-status-pending/10 text-status-pending'
                            : 'border-status-complete/25 bg-status-complete/10 text-status-complete'
                        }`}
                      >
                        {visitor.status.charAt(0).toUpperCase() + visitor.status.slice(1)}
                      </Badge>
                    </td>
                    <td className="px-5 py-4 text-right text-sm text-muted-foreground">
                      {new Date(visitor.created_at).toLocaleString()}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="px-5 py-12 text-center">
                    <EmptyState
                      title="No visitor requests"
                      description="No contact form submissions have been received yet."
                    />
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function ReportsView({
  filter,
  setFilter,
  projects,
  team,
  clients,
  generateReport,
  userId,
}: {
  filter: ReportFilter;
  setFilter: (filter: ReportFilter) => void;
  projects: ProjectRecord[];
  team: TeamMember[];
  clients: ClientRecord[];
  generateReport: (
    type: ReportData['type'],
    period: string,
    startDate: string | null,
    endDate: string | null,
    userId: string,
  ) => Promise<ReportData>;
  userId: string;
}) {
  const [generatedReports, setGeneratedReports] = useState<ReportData[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [csvData, setCsvData] = useState<string | null>(null);

  const periodOptions = [
    { value: '1week', label: '1 Week' },
    { value: '1month', label: '1 Month' },
    { value: '1quarter', label: '1 Quarter' },
    { value: 'halfyear', label: 'Half Year' },
    { value: '1year', label: 'Annual' },
    { value: 'custom', label: 'Custom Period' },
  ];

  const handleGenerate = async () => {
    setIsGenerating(true);
    try {
      const report = await generateReport(
        filter.type,
        filter.period,
        filter.startDate,
        filter.endDate,
        userId,
      );
      setGeneratedReports((prev) => [report, ...prev]);
    } catch (caught) {
      toast.error(workspaceErrorMessage(caught));
    } finally {
      setIsGenerating(false);
    }
  };

  const handleExportCsv = () => {
    const latest = generatedReports[0];
    if (!latest) return;
    const headers = Object.keys(latest.records[0] || {}).join(',');
    const rows = latest.records.map((row: any) => Object.values(row).join(',')).join('\n');
    setCsvData(`${headers}\n${rows}`);
  };

  const filteredRecords = useMemo(() => {
    const latest = generatedReports[0];
    if (!latest) return [];
    const now = new Date();
    let start = new Date(now);
    switch (filter.period) {
      case '1week':
        start.setDate(now.getDate() - 7);
        break;
      case '1month':
        start.setMonth(now.getMonth() - 1);
        break;
      case '1quarter':
        start.setMonth(now.getMonth() - 3);
        break;
      case 'halfyear':
        start.setMonth(now.getMonth() - 6);
        break;
      case '1year':
        start.setFullYear(now.getFullYear() - 1);
        break;
    }
    return latest.records.filter((r: any) => {
      const d = new Date(r.created_at || r.createdAt || now);
      return d >= start;
    });
  }, [generatedReports, filter]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-3xl font-semibold">Reports</h1>
        <p className="mt-2 text-sm text-muted-foreground">Generate and export workspace reports.</p>
      </div>

      <section className="border border-border bg-card rounded-lg p-5">
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-2">
              <Label className="text-xs font-medium text-muted-foreground">Report Type</Label>
              <Select
                value={filter.type}
                onValueChange={(v) => setFilter({ ...filter, type: v as ReportFilter['type'] })}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="project">Project Report</SelectItem>
                  <SelectItem value="team">Team Report</SelectItem>
                  <SelectItem value="client">Client Report</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-medium text-muted-foreground">Period</Label>
              <Select
                value={filter.period}
                onValueChange={(v) =>
                  setFilter({
                    ...filter,
                    period: v as ReportFilter['period'],
                    startDate: null,
                    endDate: null,
                  })
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select period" />
                </SelectTrigger>
                <SelectContent>
                  {periodOptions.map((p) => (
                    <SelectItem key={p.value} value={p.value}>
                      {p.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {filter.period === 'custom' && (
              <div className="space-y-2 grid gap-2 sm:grid-cols-2">
                <div>
                  <Label className="text-xs font-medium text-muted-foreground">Start Date</Label>
                  <Input
                    type="date"
                    value={filter.startDate ?? ''}
                    onChange={(e) => setFilter({ ...filter, startDate: e.target.value || null })}
                  />
                </div>
                <div>
                  <Label className="text-xs font-medium text-muted-foreground">End Date</Label>
                  <Input
                    type="date"
                    value={filter.endDate ?? ''}
                    onChange={(e) => setFilter({ ...filter, endDate: e.target.value || null })}
                  />
                </div>
              </div>
            )}
            <div className="flex items-end">
              <Button
                type="button"
                variant="hero"
                className="w-full"
                onClick={handleGenerate}
                disabled={isGenerating}
              >
                {isGenerating ? 'Generating…' : 'Generate Report'}
              </Button>
            </div>
          </div>
        </div>
      </section>

      {generatedReports.length > 0 ? (
        <section className="border border-border bg-card rounded-lg overflow-hidden">
          <div className="border-b border-border px-5 py-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                Generated Reports ({generatedReports.length})
              </h2>
              {csvData && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const blob = new Blob([csvData], { type: 'text/csv' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = 'report.csv';
                    a.click();
                    URL.revokeObjectURL(url);
                  }}
                >
                  Export CSV
                </Button>
              )}
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-muted/40">
                <tr>
                  {filteredRecords.length > 0
                    ? Object.keys(filteredRecords[0]).map((key) => (
                        <th key={key} className="px-4 py-3 font-medium text-muted-foreground">
                          {key.replace(/_/g, ' ').toUpperCase()}
                        </th>
                      ))
                    : null}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredRecords.map((record, idx) => (
                  <tr key={idx} className="hover:bg-muted/30">
                    {Object.values(record).map((val, vIdx) => (
                      <td key={vIdx} className="px-4 py-3">
                        {val}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-5 py-4 border-t border-border bg-muted/20">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
              Summary
            </h3>
            <div className="grid gap-2 sm:grid-cols-3 text-sm">
              {Object.entries(generatedReports[0].summary).map(([key, val]) => (
                <div key={key} className="flex justify-between">
                  <span className="text-muted-foreground">{key}</span>
                  <span className="text-primary-foreground font-medium">{val}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : (
        <EmptyState
          title="No reports generated yet"
          description="Select a report type and period, then click Generate Report."
        />
      )}
    </div>
  );
}

function RevenueView({
  revenue,
  projects,
  canManage,
  onRecordPayment,
}: {
  revenue: RevenueSummary;
  projects: ProjectRecord[];
  canManage: boolean;
  onRecordPayment: (input: {
    projectId: string;
    amount: number;
    paymentDate: string;
    paymentMethod: string;
    reference: string | null;
    notes: string | null;
    recordedBy: string;
  }) => Promise<void>;
}) {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-3xl font-semibold">Revenue</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Track project income, budgets, and payments.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Metric
          label="Total Budget"
          value={new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(
            revenue.totalBudget,
          )}
          note="Across all projects"
          icon={FolderKanban}
        />
        <Metric
          label="Total Paid"
          value={new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(
            revenue.totalPaid,
          )}
          note="Amount received"
          icon={CheckCircle2}
        />
        <Metric
          label="Total Remaining"
          value={new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(
            revenue.totalRemaining,
          )}
          note="Outstanding invoices"
          icon={X}
        />
        <Metric
          label="Paid Projects"
          value={`${revenue.paidProjects} / ${revenue.totalProjects}`}
          note="Projects with payments"
          icon={Building2}
        />
      </div>

      <section className="border border-border bg-card rounded-lg overflow-hidden">
        <div className="border-b border-border px-5 py-4">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            Revenue by Client ({revenue.revenueByClient.length})
          </h2>
        </div>
        <div className="divide-y divide-border">
          {revenue.revenueByClient.length > 0 ? (
            revenue.revenueByClient.map((item) => (
              <div key={item.client} className="px-5 py-4 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-primary-foreground">{item.client}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">Client revenue</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-primary-foreground">
                    {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(
                      item.amount,
                    )}
                  </p>
                </div>
              </div>
            ))
          ) : (
            <div className="px-5 py-12 text-center">
              <p className="text-sm text-muted-foreground">No client revenue data yet.</p>
            </div>
          )}
        </div>
      </section>

      <section className="border border-border bg-card rounded-lg overflow-hidden mt-6">
        <div className="border-b border-border px-5 py-4">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            Revenue by Month ({revenue.revenueByMonth.length})
          </h2>
        </div>
        <div className="divide-y divide-border">
          {revenue.revenueByMonth.length > 0 ? (
            revenue.revenueByMonth.map((item) => (
              <div key={item.month} className="px-5 py-4 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-primary-foreground">{item.month}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-primary-foreground">
                    {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(
                      item.amount,
                    )}
                  </p>
                </div>
              </div>
            ))
          ) : (
            <div className="px-5 py-12 text-center">
              <p className="text-sm text-muted-foreground">No monthly revenue data yet.</p>
            </div>
          )}
        </div>
      </section>

      {canManage && (
        <section className="border border-border bg-card rounded-lg p-5 mt-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              Record Payment
            </h2>
            <Button type="button" variant="outline" size="sm">
              Add New Payment
            </Button>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label className="text-xs font-medium text-muted-foreground">Select Project</Label>
              <Select className="w-full">
                <SelectTrigger>
                  <SelectValue placeholder="Choose project" />
                </SelectTrigger>
                <SelectContent>
                  {projects.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-medium text-muted-foreground">Amount</Label>
              <Input type="number" placeholder="0.00" />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-medium text-muted-foreground">Method</Label>
              <Select defaultValue="bank_transfer">
                <SelectTrigger>
                  <SelectValue placeholder="Method" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                  <SelectItem value="check">Check</SelectItem>
                  <SelectItem value="cash">Cash</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <Button type="button" variant="hero" className="w-full mt-4">
            Record Payment
          </Button>
        </section>
      )}
    </div>
  );
}

function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <div className="px-5 py-12 text-center">
      <p className="font-medium">{title}</p>
      <p className="mt-1 text-sm text-muted-foreground">{description}</p>
    </div>
  );
}

export default function Admina() {
  useEffect(() => {
    setPageMetadata({
      title: 'Command Centre — Kiru Tech',
      description: 'Kiru Tech internal command centre.',
      robots: 'noindex, nofollow',
    });
  }, []);
  const { user, role, signOut } = useAuth();
  const [activeSection, setActiveSection] = useState<Section>('overview');
  const [search, setSearch] = useState('');
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [clients, setClients] = useState<ClientRecord[]>([]);
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [projectRequests, setProjectRequests] = useState<ProjectRequestRecord[]>([]);
  const [meetingRequests, setMeetingRequests] = useState<MeetingRequestRecord[]>([]);
  const [team, setTeam] = useState<TeamMember[]>([]);
  const [pendingMembers, setPendingMembers] = useState<
    {
      user_id: string;
      email: string;
      full_name: string | null;
    }[]
  >([]);
  const [pendingClients, setPendingClients] = useState<PendingClientRecord[]>([]);
  const [visitors, setVisitors] = useState<VisitorRecord[]>([]);
  const [tasks, setTasks] = useState<TaskRecord[]>([]);
  const [activities, setActivities] = useState<ActivityRecord[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [reportsData, setReportsData] = useState<ReportData[]>([]);
  const [revenueData, setRevenueData] = useState<RevenueSummary>({
    totalBudget: 0,
    totalPaid: 0,
    totalRemaining: 0,
    totalProjects: 0,
    paidProjects: 0,
    unpaidProjects: 0,
    revenueByMonth: [],
    revenueByClient: [],
  });
  const [reportFilter, setReportFilter] = useState<ReportFilter>({
    type: 'project',
    period: '1month',
    startDate: null,
    endDate: null,
    specificPeriod: null,
  });
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const section = sectionInfo[activeSection];
  const canManage = role === 'admin' || role === 'manager';
  const canViewRevenue = role === 'admin' || role === 'manager';
  const unreadCount = conversations.reduce(
    (sum, conversation) => sum + (conversation.unread || 0),
    0,
  );
  const teamUnreadCount = team.filter((t) => t.status === 'Invited').length;
  const projectsWithUpdates = projects.filter((p) => p.progress > 0 && p.progress < 100).length;
  const pendingClientCount = pendingClients.filter(
    (c) => c.status === 'pending_confirmation',
  ).length;
  const totalNotifications =
    unreadCount + teamUnreadCount + projectsWithUpdates + pendingClientCount;

  const refreshWorkspace = useCallback(
    async (showLoading = true) => {
      if (!user) {
        setLoading(false);
        return false;
      }
      if (showLoading) setLoading(true);
      setLoadError('');
      try {
        const workspace = await loadAdminWorkspace(user.id);
        setClients(workspace.clients);
        setProjects(workspace.projects);
        setProjectRequests(workspace.projectRequests);
        setMeetingRequests(workspace.meetingRequests);
        setTeam(workspace.team);
        setTasks(workspace.tasks);
        setActivities(workspace.activities);
        setConversations(workspace.conversations);
        try {
          const pending = await listProfilesWithoutRole();
          setPendingMembers(pending);
        } catch {
          // Pending members list is non-fatal
        }
        try {
          const pendingClientsData = await supabase
            .from('pending_clients')
            .select('*')
            .order('created_at', { ascending: false });
          setPendingClients(pendingClientsData.data ?? []);
        } catch {
          // Pending clients list is non-fatal
        }
        try {
          const visitorsData = await supabase
            .from('contact_inquiries')
            .select('*')
            .order('created_at', { ascending: false });
          setVisitors(visitorsData.data ?? []);
        } catch {
          // Visitors list is non-fatal
        }
        try {
          const revenue = await loadRevenueData(user.id, role || 'staff');
          setRevenueData(revenue);
        } catch {
          // Revenue data is non-fatal
        }
        return true;
      } catch (caught) {
        const message = workspaceErrorMessage(caught);
        setLoadError(message);
        return false;
      } finally {
        setLoading(false);
      }
    },
    [user],
  );

  useEffect(() => {
    void refreshWorkspace();
  }, [refreshWorkspace]);

  const mutate = async (operation: () => Promise<unknown>): Promise<boolean> => {
    try {
      await operation();
      if (!(await refreshWorkspace(false))) return false;
      toast.success('Changes saved.');
      return true;
    } catch (caught) {
      toast.error(workspaceErrorMessage(caught));
      return false;
    }
  };
  const addClient = (
    client: Omit<ClientRecord, 'id' | 'initials' | 'tone' | 'projects' | 'linkedAccount'>,
  ) =>
    mutate(async () => {
      if (!user) throw new Error('Sign in to add a client.');
      await createWorkspaceClient(client, user.id);
    });
  const linkClientAccount = (clientId: string, email: string) =>
    mutate(() => linkWorkspaceClientAccount(clientId, email));
  const addProject = (project: {
    clientId: string;
    name: string;
    description: string;
    dueDate: string | null;
  }) =>
    mutate(async () => {
      if (!user) throw new Error('Sign in to create a project.');
      await createWorkspaceProject(project, user.id);
    });
  const addRequirement = (request: {
    projectId: string;
    title: string;
    description: string;
    requestType: 'requirement';
  }) =>
    mutate(async () => {
      if (!user) throw new Error('Sign in to add a requirement.');
      await createWorkspaceRequirement(request, user.id);
    });
  const changeProjectProgress = (projectId: string, progress: number) =>
    mutate(() => updateWorkspaceProjectProgress(projectId, progress));
  const updateTeamProfile = (profile: { userId: string; fullName: string; jobTitle: string }) =>
    mutate(() => updateWorkspaceTeamProfile(profile));
  const assignRole = (userId: string, role: 'admin' | 'manager' | 'staff') =>
    mutate(() => assignWorkspaceRole({ userId, role }));
  const approvePendingClient = async (id: string) => {
    await mutate(async () => {
      const { error } = await supabase
        .from('pending_clients')
        .update({
          status: 'approved',
          approved_at: new Date().toISOString(),
          approved_by: user?.id,
        })
        .eq('id', id);
      if (error) throw error;
      // Also create a client record linked to the pending client's email
      const { data: pending } = await supabase
        .from('pending_clients')
        .select('email, full_name')
        .eq('id', id)
        .single();
      if (pending) {
        await supabase.from('clients').insert({
          name: pending.full_name,
          company: pending.full_name,
          email: pending.email,
          services: [],
          status: 'lead',
          created_by: user?.id,
          client_user_id: null,
        });
      }
    });
  };
  const rejectPendingClient = async (id: string) => {
    await mutate(async () => {
      const { error } = await supabase
        .from('pending_clients')
        .update({
          status: 'rejected',
        })
        .eq('id', id);
      if (error) throw error;
    });
  };
  const recordProjectPayment = async (input: {
    projectId: string;
    amount: number;
    paymentDate: string;
    paymentMethod: string;
    reference: string | null;
    notes: string | null;
    recordedBy: string;
  }) => {
    await mutate(async () => {
      const { error } = await createProjectPayment(input);
      if (error) throw error;
      // Update project paid_amount and remaining_amount
      const { data: project } = await supabase
        .from('projects')
        .select('paid_amount, budget_amount')
        .eq('id', input.projectId)
        .single();
      if (project) {
        const newPaid = Number(project.paid_amount || 0) + input.amount;
        const budget = Number(project.budget_amount || 0);
        const remaining = Math.max(budget - newPaid, 0);
        await supabase
          .from('projects')
          .update({ paid_amount: newPaid, remaining_amount: remaining })
          .eq('id', input.projectId);
      }
    });
  };
  const addTask = (task: Omit<TaskRecord, 'id'>) =>
    mutate(async () => {
      if (!user) throw new Error('Sign in to create a task.');
      await createWorkspaceTask(task, user.id);
    });
  const changeTaskStatus = (id: string, status: TaskStatus) =>
    mutate(() => updateWorkspaceTaskStatus(id, status));
  const addActivity = (activity: Omit<ActivityRecord, 'id'>) =>
    mutate(async () => {
      if (!user) throw new Error('Sign in to schedule an activity.');
      await createWorkspaceActivity(activity, user.id);
    });
  const updateMeetingStatus = (requestId: string, status: 'approved' | 'declined') =>
    mutate(() => updateClientMeetingRequest(requestId, status));
  const sendMessage = async (conversationId: string, text: string) => {
    if (!user) throw new Error('Sign in to send a message.');
    await sendWorkspaceMessage(conversationId, text, user.id);
    await refreshWorkspace(false);
  };
  const addConversation = async (title: string) => {
    if (!user) throw new Error('Sign in to create a conversation.');
    const id = await createWorkspaceConversation(title, user.id);
    await refreshWorkspace(false);
    toast.success('Conversation created.');
    return id;
  };
  const selectSection = (nextSection: Section) => {
    setActiveSection(nextSection);
    setSearch('');
  };

  if (loading) {
    return <SkeletonLoader label="Getting your workspace data" />;
  }

  return (
    <div className="min-h-screen bg-muted/40 text-foreground">
      <a className="skip-link" href="#admin-main">
        Skip to workspace content
      </a>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[248px] flex-col bg-navy lg:flex">
        <WorkspaceNavigation
          active={activeSection}
          onSelect={selectSection}
          unreadCount={unreadCount}
          user={user}
          userMenuOpen={userMenuOpen}
          setUserMenuOpen={setUserMenuOpen}
        />
      </aside>
      <div className="min-w-0 lg:pl-[248px]">
        <header className="sticky top-0 z-20 flex h-[68px] items-center justify-between gap-3 border-b border-border bg-background/95 px-4 backdrop-blur sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <Sheet>
              <SheetTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="h-9 w-9 shrink-0 lg:hidden"
                  aria-label="Open navigation"
                >
                  <Menu className="h-4 w-4" />
                </Button>
              </SheetTrigger>
              <SheetContent
                side="left"
                className="w-[280px] border-navy bg-navy p-0 text-primary-foreground"
              >
                <SheetHeader className="sr-only">
                  <SheetTitle>Kiru workspace navigation</SheetTitle>
                </SheetHeader>
                <WorkspaceNavigation
                  active={activeSection}
                  onSelect={selectSection}
                  compact
                  unreadCount={unreadCount}
                  user={user}
                  userMenuOpen={userMenuOpen}
                  setUserMenuOpen={setUserMenuOpen}
                />
              </SheetContent>
            </Sheet>
            <div className="hidden min-w-0 sm:block">
              <p className="truncate text-xs text-muted-foreground">
                Workspace <span className="px-1.5">/</span>
                <span className="text-foreground">{section.title}</span>
              </p>
              <p className="mt-1 truncate text-sm font-medium">Kiru Tech</p>
            </div>
            <div className="sm:hidden">
              <Link to="/" title="Go Home" className="flex items-center">
                <LogoMark variant="navy" className="h-8 w-8" />
              </Link>
            </div>
          </div>
          <div className="flex min-w-0 items-center justify-end gap-2 sm:gap-3">
            <div className="relative hidden w-48 md:block xl:w-64">
              <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search workspace"
                aria-label="Search workspace"
                className="h-9 pl-9 text-xs"
              />
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="relative h-9 w-9 text-muted-foreground"
              aria-label="Notifications"
              onClick={() => setNotificationsOpen(true)}
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-gold" />
              )}
            </Button>
            {notificationsOpen && (
              <NotificationsDialog
                activities={activities}
                clients={clients}
                onClose={() => setNotificationsOpen(false)}
              />
            )}
          </div>
        </header>
        <main id="admin-main" tabIndex={-1} className="mx-auto max-w-[1440px] p-4 sm:p-6 lg:p-8">
          <div className="mb-4 flex gap-2 md:hidden">
            <div className="relative min-w-0 flex-1">
              <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search this view"
                aria-label="Search this view"
                className="h-9 pl-9 text-xs"
              />
            </div>
            <Button asChild type="button" variant="outline" size="sm" className="shrink-0">
              <Link to="/">Site</Link>
            </Button>
          </div>
          {loadError && (
            <div
              role="alert"
              className="mb-5 flex flex-wrap items-center justify-between gap-3 border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive"
            >
              <span>Could not load workspace data: {loadError}</span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => void refreshWorkspace()}
              >
                Retry
              </Button>
            </div>
          )}
          {activeSection === 'overview' && (
            <Overview
              clients={clients}
              team={team}
              tasks={tasks}
              activities={activities}
              onNavigate={selectSection}
            />
          )}
          {activeSection === 'clients' && (
            <ClientsView
              clients={clients}
              canManage={canManage}
              canLink={role === 'admin'}
              onSave={addClient}
              onLink={linkClientAccount}
              search={search}
            />
          )}
          {activeSection === 'projects' && (
            <ProjectsView
              projects={projects}
              clients={clients}
              requests={projectRequests}
              canManage={canManage}
              onCreate={addProject}
              onCreateRequirement={addRequirement}
              onProgressChange={changeProjectProgress}
            />
          )}
          {activeSection === 'team' && (
            <TeamView
              team={team}
              pendingMembers={pendingMembers}
              canManage={role === 'admin'}
              onUpdate={updateTeamProfile}
              onAssign={assignRole}
              search={search}
            />
          )}
          {activeSection === 'tasks' && (
            <TasksView
              tasks={tasks}
              team={team}
              projects={projects}
              canManage={canManage}
              onSave={addTask}
              onStatusChange={changeTaskStatus}
              search={search}
            />
          )}
          {activeSection === 'calendar' && (
            <CalendarView
              activities={activities}
              clients={clients}
              meetingRequests={meetingRequests}
              canManage={canManage}
              onSave={addActivity}
              onMeetingStatus={updateMeetingStatus}
            />
          )}
          {activeSection === 'chat' && (
            <ChatView
              conversations={conversations}
              onSendMessage={sendMessage}
              onCreateConversation={addConversation}
              canCreate={canManage}
              search={search}
            />
          )}
          {activeSection === 'pending-clients' && (
            <PendingClientsView
              pendingClients={pendingClients}
              onApprove={approvePendingClient}
              onReject={rejectPendingClient}
            />
          )}
          {activeSection === 'visitors' && <VisitorsView visitors={visitors} />}
          {activeSection === 'reports' && (
            <ReportsView
              filter={reportFilter}
              setFilter={setReportFilter}
              projects={projects}
              team={team}
              clients={clients}
              generateReport={generateReport}
              userId={user?.id || ''}
            />
          )}
          {activeSection === 'revenue' && (
            <RevenueView
              revenue={revenueData}
              projects={projects}
              canManage={canManage}
              onRecordPayment={recordProjectPayment}
            />
          )}
          <p className="mt-8 border-t border-border pt-4 text-center text-[10px] text-muted-foreground">
            Workspace records are saved to Kiru Cloud.
          </p>
        </main>
      </div>
    </div>
  );
}
