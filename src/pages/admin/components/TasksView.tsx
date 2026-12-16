import { useState } from 'react';
import { Plus } from 'lucide-react';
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
import { EmptyState, FormField, PanelHeading, TaskRow } from '@/pages/admin/components/ui';

type TasksViewProps = {
  tasks: any[];
  team: any[];
  projects: any[];
  canManage: boolean;
  onSave: (task: any) => Promise<boolean>;
  onStatusChange: (id: string, status: string) => void;
  search: string;
};

export function TasksView({
  tasks,
  team,
  projects,
  canManage,
  onSave,
  onStatusChange,
  search,
}: TasksViewProps) {
  const [filter, setFilter] = useState('All tasks');
  const taskFilters = ['All tasks', 'Pending', 'In progress', 'Completed', 'Cancelled'];
  const filtered = tasks.filter((task) => {
    const matchesText = `${task.title} ${task.project} ${task.client} ${task.assignee}`
      .toLowerCase()
      .includes(search.toLowerCase());
    const filterStatus = filter === 'All tasks' || task.status === filter.toLowerCase();
    return matchesText && filterStatus;
  });
  const counts = taskFilters.map((label) => ({
    label,
    count:
      label === 'All tasks'
        ? tasks.length
        : tasks.filter((task) => task.status === label.toLowerCase()).length,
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
        {canManage && <button className="gap-2 flex items-center">New task</button>}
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
              onStatusChange={(status) => onStatusChange(task.id, status)}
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
