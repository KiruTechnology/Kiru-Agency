import { useState } from 'react';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { EmptyState, FormField, TaskRow } from '@/pages/admin/components/ui';
import { dateOffset } from '@/components/admin/adminData';
import type {
  ProjectRecord,
  TaskRecord,
  TaskStatus,
  TeamMember,
} from '@/components/admin/adminData';

type TasksViewProps = {
  tasks: TaskRecord[];
  team: TeamMember[];
  projects: ProjectRecord[];
  canManage: boolean;
  isCreatingTask?: boolean;
  onSave: (task: Omit<TaskRecord, 'id'>) => Promise<boolean>;
  onStatusChange: (id: string, status: TaskStatus) => void;
  search: string;
};

function isTaskStatus(status: string): status is TaskStatus {
  return (
    status === 'pending' ||
    status === 'in_progress' ||
    status === 'completed' ||
    status === 'cancelled'
  );
}

function TaskDialog({
  team,
  projects,
  onSave,
  isCreating = false,
}: {
  team: TeamMember[];
  projects: ProjectRecord[];
  onSave: (task: Omit<TaskRecord, 'id'>) => Promise<boolean>;
  isCreating?: boolean;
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
              No projects yet. Create a project first in the <strong>Projects</strong> section,
              then assign tasks.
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
                priority: String(data.get('priority')) as TaskRecord['priority'],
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
              <Button type="submit" disabled={isCreating}>
                {isCreating ? 'Creating task…' : 'Create task'}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}

export function TasksView({
  tasks,
  team,
  projects,
  canManage,
  isCreatingTask,
  onSave,
  onStatusChange,
  search,
}: TasksViewProps) {
  const [filter, setFilter] = useState('All tasks');
  const taskFilters = ['All tasks', 'Pending', 'In progress', 'Completed', 'Cancelled'];
  const statusByFilter: Partial<Record<string, TaskStatus>> = {
    Pending: 'pending',
    'In progress': 'in_progress',
    Completed: 'completed',
    Cancelled: 'cancelled',
  };
  const filtered = tasks.filter((task) => {
    const matchesText = `${task.title} ${task.project} ${task.client} ${task.assignee}`
      .toLowerCase()
      .includes(search.toLowerCase());
    const filterStatus = filter === 'All tasks' || task.status === statusByFilter[filter];
    return matchesText && filterStatus;
  });
  const counts = taskFilters.map((label) => ({
    label,
    count:
      label === 'All tasks'
        ? tasks.length
        : tasks.filter((task) => task.status === statusByFilter[label]).length,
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
        {canManage && (
          <TaskDialog team={team} projects={projects} onSave={onSave} isCreating={isCreatingTask} />
        )}
      </div>
      <div className="flex gap-1 overflow-x-auto border-b border-border" role="tablist" aria-label="Filter tasks">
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
              onStatusChange={(status) => {
                if (isTaskStatus(status)) onStatusChange(task.id, status);
              }}
            />
          ))}
          {!filtered.length && (
            <EmptyState
              title="No tasks in this view"
              description="Create a task or choose another status filter."
            />
          )}
        </div>
      </section>
    </div>
  );
}
