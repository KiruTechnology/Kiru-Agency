import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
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
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { EmptyState, FormField } from '@/pages/admin/components/ui';
import type {
  ClientRecord,
  ProjectRecord,
  ProjectRequestRecord,
} from '@/components/admin/adminData';

type NewProject = {
  clientId: string;
  name: string;
  description: string;
  dueDate: string | null;
};

type NewRequirement = {
  projectId: string;
  title: string;
  description: string;
  requestType: 'requirement';
};

function ProjectDialog({
  clients,
  onSave,
  isCreating = false,
}: {
  clients: ClientRecord[];
  onSave: (project: NewProject) => Promise<boolean>;
  isCreating?: boolean;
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
              <Button
                type="submit"
                disabled={isCreating}
              >
                {isCreating ? 'Creating project…' : 'Create project'}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}

function RequirementDialog({
  project,
  onSave,
  isSaving = false,
}: {
  project: ProjectRecord;
  onSave: (input: NewRequirement) => Promise<boolean>;
  isSaving?: boolean;
}) {
  const [saving, setSaving] = useState(false);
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
            setSaving(true);
            try {
              const saved = await onSave({
                projectId: project.id,
                title: String(values.get('title')).trim(),
                description: String(values.get('description')).trim(),
                requestType: 'requirement',
              });
              if (saved) form.reset();
            } finally {
              setSaving(false);
            }
          }}
        >
          <FormField label="Requirement">
            <Input name="title" required minLength={3} maxLength={160} />
          </FormField>
          <FormField label="Details">
            <Textarea name="description" rows={4} maxLength={5000} />
          </FormField>
          <DialogFooter>
            <Button type="submit" disabled={saving || isSaving}>
              {saving || isSaving ? 'Saving requirement…' : 'Save requirement'}
            </Button>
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
  isUpdating = false,
}: {
  project: ProjectRecord;
  disabled: boolean;
  onSave: (projectId: string, progress: number) => void;
  isUpdating?: boolean;
}) {
  const [progress, setProgress] = useState(String(project.progress));
  const [updating, setUpdating] = useState(false);

  useEffect(() => setProgress(String(project.progress)), [project.progress]);

  return (
    <form
      className="mt-5 flex items-end gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        const value = Number(progress);
        if (Number.isInteger(value) && value >= 0 && value <= 100) {
          setUpdating(true);
          onSave(project.id, value).finally(() => setUpdating(false));
        }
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
          disabled={disabled || updating}
        />
      </div>
      {!disabled && (
        <Button type="submit" variant="outline" size="sm" disabled={updating || isUpdating}>
          {updating || isUpdating ? 'Updating' : 'Update'}
        </Button>
      )}
    </form>
  );
}

type ProjectsViewProps = {
  projects: ProjectRecord[];
  clients: ClientRecord[];
  requests: ProjectRequestRecord[];
  canManage: boolean;
  isCreatingProject?: boolean;
  onCreate: (project: NewProject) => Promise<boolean>;
  onCreateRequirement: (input: NewRequirement) => Promise<boolean>;
  onProgressChange: (projectId: string, progress: number) => void;
};

export function ProjectsView({
  projects,
  clients,
  requests,
  canManage,
  isCreatingProject,
  onCreate,
  onCreateRequirement,
  onProgressChange,
}: ProjectsViewProps) {
  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-3xl font-semibold">Projects</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Project ownership, delivery progress, and requirements.
          </p>
        </div>
        {canManage && (
          <ProjectDialog clients={clients} onSave={onCreate} isCreating={isCreatingProject} />
        )}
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
              <ProjectProgress
                project={project}
                disabled={!canManage}
                onSave={onProgressChange}
              />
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
    </div>
  );
}
