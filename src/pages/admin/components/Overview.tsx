import { Building2, CalendarDays, CheckCircle2, ListTodo, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  PanelHeading,
  Metric,
  TaskRow,
  ActivityRow,
} from '@/pages/admin/components/ui';
import type {
  ActivityRecord,
  ClientRecord,
  TaskRecord,
  TeamMember,
} from '@/components/admin/adminData';

type OverviewProps = {
  clients: ClientRecord[];
  team: TeamMember[];
  tasks: TaskRecord[];
  activities: ActivityRecord[];
  onNavigate: (section: string) => void;
};

export function Overview({ clients, team, tasks, activities, onNavigate }: OverviewProps) {
  const taskStatusOptions = ['pending', 'in_progress', 'completed', 'cancelled'];
  const taskStatusLabels: Record<string, string> = {
    pending: 'Pending',
    in_progress: 'In progress',
    completed: 'Completed',
    cancelled: 'Cancelled',
  };
  const taskStatusColors: Record<string, string> = {
    pending: 'bg-status-pending/25',
    in_progress: 'bg-status-progress/25',
    completed: 'bg-status-complete/25',
    cancelled: 'bg-status-cancelled/25',
  };
  const todayDate = new Date();
  const today = `${todayDate.getFullYear()}-${String(todayDate.getMonth() + 1).padStart(2, '0')}-${String(todayDate.getDate()).padStart(2, '0')}`;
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
            {todayDate.toLocaleDateString('en-US', {
              month: 'long',
              day: 'numeric',
              year: 'numeric',
            })}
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
            <div className="mt-3 flex h-2 overflow-hidden bg-muted" aria-label="Task status overview">
              {taskStatusOptions.map((status) => (
                <span
                  key={status}
                  className={`h-full ${taskStatusColors[status]}`}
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
                  <span className={`h-1.5 w-1.5 rounded-full ${taskStatusColors[status]}`} />
                  {taskStatusLabels[status]}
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
