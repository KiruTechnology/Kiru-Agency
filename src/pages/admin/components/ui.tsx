import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  ArrowRight,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  CircleDot,
  CheckCircle2,
  Filter,
  ListTodo,
  MessageCircle,
  MoreHorizontal,
  Plus,
  Search,
  Send,
  Users,
  X,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Toaster as Sonner } from '@/components/ui/sonner';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { workspaceErrorMessage } from '@/lib/workspace';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';

export function PanelHeading({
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

export function Metric({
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

export function FormField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <Label className="text-xs text-muted-foreground">{label}</Label>
      {children}
    </div>
  );
}

export function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <div className="px-5 py-12 text-center">
      <p className="font-medium">{title}</p>
      <p className="mt-1 text-sm text-muted-foreground">{description}</p>
    </div>
  );
}

export function PersonAvatar({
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

export function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    Active: 'border-status-complete/25 bg-status-complete/10 text-status-complete',
    Onboarding: 'border-status-pending/25 bg-status-pending/10 text-status-pending',
    Paused: 'border-border bg-muted text-muted-foreground',
    pending: 'border-status-pending/25 bg-status-pending/10 text-status-pending',
    in_progress: 'border-status-progress/25 bg-status-progress/10 text-status-progress',
    completed: 'border-status-complete/25 bg-status-complete/10 text-status-complete',
    cancelled: 'border-status-cancelled/25 bg-status-cancelled/10 text-status-cancelled',
  };
  return (
    <Badge variant="outline" className={styles[status] || styles.pending}>
      {status}
    </Badge>
  );
}

export function ClientStatusBadge({ status }: { status: string }) {
  return <StatusBadge status={status} />;
}

export function TaskStatusSelect({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const taskStatusOptions = ['pending', 'in_progress', 'completed', 'cancelled'];
  const statusCopy: Record<string, string> = {
    pending: 'Pending',
    in_progress: 'In progress',
    completed: 'Completed',
    cancelled: 'Cancelled',
  };
  return (
    <Select value={value} onValueChange={(next) => onChange(next as string)}>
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

export function TaskRow({
  task,
  onStatusChange,
  compact = false,
}: {
  task: any;
  onStatusChange: (status: string) => void;
  compact?: boolean;
}) {
  const priorityStyles: Record<string, string> = {
    High: 'bg-status-cancelled',
    Medium: 'bg-status-pending',
    Low: 'bg-status-progress',
  };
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
          <span
            className={`inline-flex min-w-[66px] items-center gap-1.5 text-xs ${task.priority === 'High' ? 'text-status-cancelled' : task.priority === 'Medium' ? 'text-status-pending' : 'text-muted-foreground'}`}
          >
            <CircleDot className="h-3 w-3" />
            {task.priority}
          </span>
        </div>
      )}
      {compact ? (
        <StatusBadge status={task.status} />
      ) : (
        <TaskStatusSelect value={task.status} onChange={onStatusChange} />
      )}
      {!compact && (
        <span className="hidden w-16 text-right text-xs text-muted-foreground lg:block">
          {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No date'}
        </span>
      )}
    </div>
  );
}

export function PriorityBadge({ priority }: { priority: string }) {
  const styles: Record<string, string> = {
    High: 'text-status-cancelled',
    Medium: 'text-status-pending',
    Low: 'text-muted-foreground',
  };
  return (
    <span
      className={`inline-flex min-w-[66px] items-center gap-1.5 text-xs ${styles[priority] || styles.Low}`}
    >
      <CircleDot className="h-3 w-3" />
      {priority}
    </span>
  );
}

export function ActivityRow({ activity }: { activity: any }) {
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

export function NotificationsDialog({
  activities,
  clients,
  unreadCount,
  teamUnreadCount,
  projectsWithUpdates,
  pendingClientCount,
  newVisitorCount,
  totalNotifications,
  onNavigate,
  onMarkVisitorContacted,
  onMarkConversationRead,
  onClose,
}: {
  activities: any[];
  clients: any[];
  unreadCount: number;
  teamUnreadCount: number;
  projectsWithUpdates: number;
  pendingClientCount: number;
  newVisitorCount: number;
  totalNotifications: number;
  onNavigate: (section: string) => void;
  onMarkVisitorContacted: (visitorId: string) => Promise<void>;
  onMarkConversationRead: (conversationId: string) => Promise<void>;
  onClose: () => void;
}) {
  const recent = activities
    .slice()
    .sort((a, b) => b.date.localeCompare(a.date) || b.time.localeCompare(a.time))
    .slice(0, 6);

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="w-[440px] p-0">
        <DialogHeader className="px-6 py-4">
          <DialogTitle className="text-sm">Notifications</DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            {totalNotifications} item{totalNotifications !== 1 ? 's' : ''} requiring attention
          </DialogDescription>
        </DialogHeader>
        <div className="px-6 py-3 border-b border-border max-h-[60vh] overflow-y-auto">
          {/* Actionable notification items */}
          <div className="space-y-2">
            {pendingClientCount > 0 && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="w-full justify-start gap-2 text-left"
                onClick={() => {
                  onClose();
                  onNavigate('pending-clients');
                }}
              >
                <span className="flex-1">
                  <p className="text-sm font-medium text-primary-foreground">
                    Pending Clients
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Awaiting admin approval
                  </p>
                </span>
                <Badge variant="outline" className="text-[10px]">
                  {pendingClientCount > 9 ? '9+' : pendingClientCount}
                </Badge>
              </Button>
            )}
            {unreadCount > 0 && (
              <div className="flex items-center justify-between gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="flex-1 justify-start gap-2 text-left"
                  onClick={() => {
                    onClose();
                    onNavigate('chat');
                  }}
                >
                  <span className="flex-1">
                    <p className="text-sm font-medium text-primary-foreground">New Messages</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">Team chat</p>
                  </span>
                  <Badge variant="outline" className="text-[10px]">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </Badge>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    onMarkConversationRead('all');
                    onClose();
                  }}
                  className="h-8 w-8 p-0 text-muted-foreground hover:text-gold"
                  aria-label="Mark all messages as read"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            )}
            {teamUnreadCount > 0 && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="w-full justify-start gap-2 text-left"
                onClick={() => {
                  onClose();
                  onNavigate('team');
                }}
              >
                <span className="flex-1">
                  <p className="text-sm font-medium text-primary-foreground">Pending Staff</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Awaiting workspace role assignment
                  </p>
                </span>
                <Badge variant="outline" className="text-[10px]">
                  {teamUnreadCount > 9 ? '9+' : teamUnreadCount}
                </Badge>
              </Button>
            )}
            {projectsWithUpdates > 0 && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="w-full justify-start gap-2 text-left"
                onClick={() => {
                  onClose();
                  onNavigate('projects');
                }}
              >
                <span className="flex-1">
                  <p className="text-sm font-medium text-primary-foreground">
                    Projects with Updates
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">In progress</p>
                </span>
                <Badge variant="outline" className="text-[10px]">
                  {projectsWithUpdates > 9 ? '9+' : projectsWithUpdates}
                </Badge>
              </Button>
            )}
            {newVisitorCount > 0 && (
              <div className="flex items-center justify-between gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="flex-1 justify-start gap-2 text-left"
                  onClick={() => {
                    onClose();
                    onNavigate('visitors');
                  }}
                >
                  <span className="flex-1">
                    <p className="text-sm font-medium text-primary-foreground">
                      New Visitor Requests
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">Contact form submissions</p>
                  </span>
                  <Badge variant="outline" className="text-[10px]">
                    {newVisitorCount > 9 ? '9+' : newVisitorCount}
                  </Badge>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    onMarkVisitorContacted('all');
                    onClose();
                  }}
                  className="h-8 w-8 p-0 text-muted-foreground hover:text-gold"
                  aria-label="Mark all visitors as contacted"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            )}
          </div>

          {/* Recent activity */}
          {recent.length > 0 && (
            <div className="mt-4 pt-2 border-t border-border">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                Recent Activity
              </p>
              <div className="space-y-2">
                {recent.map((activity) => {
                  const client = activity.clientId
                    ? clients.find((c) => c.id === activity.clientId)
                    : undefined;
                  return (
                    <div key={activity.id} className="flex gap-2 text-sm">
                      <div className="grid h-7 w-7 place-items-center rounded-full bg-muted text-xs font-semibold shrink-0">
                        {activity.kind === 'Deadline'
                          ? '!'
                          : activity.kind === 'Focus time'
                            ? 'F'
                            : activity.kind === 'Review'
                              ? 'R'
                              : 'M'}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium leading-none truncate">
                          {activity.title}
                        </p>
                        <p className="mt-0.5 text-[10px] text-muted-foreground truncate">
                          {activity.date} {activity.time}
                          {client ? ` · ${client}` : ''}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {(pendingClientCount === 0 && unreadCount === 0 && teamUnreadCount === 0 && projectsWithUpdates === 0 && newVisitorCount === 0 && recent.length === 0) && (
            <p className="text-xs text-muted-foreground text-center py-8">
              No new notifications.
            </p>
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

export const APP_UI_COMPONENTS = {
  PanelHeading,
  Metric,
  FormField,
  EmptyState,
  PersonAvatar,
  StatusBadge,
  ClientStatusBadge,
  TaskStatusSelect,
  TaskRow,
  PriorityBadge,
  ActivityRow,
  NotificationsDialog,
  PasswordConfirmDialog,
};

/**
 * PasswordConfirmDialog - Prompts for the current user's password before
 * allowing a sensitive action (e.g. changing a role, recording a payment).
 */
function PasswordConfirmDialog({
  onConfirm,
  onClose,
  title = 'Confirm Password',
  description = 'Enter your password to confirm this action.',
}: {
  onConfirm: () => void | Promise<void>;
  onClose: () => void;
  title?: string;
  description?: string;
}) {
  const { user } = useAuth();
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [verifying, setVerifying] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!password) return;
    setVerifying(true);
    setError('');
    try {
      const { error: authError } = await supabase.auth.signInWithPassword({
        email: user?.email || '',
        password,
      });
      if (authError) throw authError;
      await onConfirm();
    } catch (caught) {
      setError(workspaceErrorMessage(caught));
    } finally {
      setVerifying(false);
    }
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-sm">{title}</DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            {description}
          </DialogDescription>
        </DialogHeader>
        <form className="space-y-4 p-6" onSubmit={handleSubmit}>
          <FormField label="Password" required>
            <Input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
            />
          </FormField>
          {error && (
            <p className="text-xs text-destructive">{error}</p>
          )}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={verifying || !password}>
              {verifying ? 'Verifying…' : 'Confirm'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
