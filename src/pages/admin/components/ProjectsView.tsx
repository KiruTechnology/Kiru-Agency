import { Plus, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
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
import { EmptyState, FormField, PanelHeading } from '@/pages/admin/components/ui';

type ProjectsViewProps = {
  projects: any[];
  clients: any[];
  requests: any[];
  canManage: boolean;
  onCreate: (project: any) => Promise<boolean>;
  onCreateRequirement: (input: any) => Promise<boolean>;
  onProgressChange: (projectId: string, progress: number) => void;
};

export function ProjectsView({
  projects,
  clients,
  requests,
  canManage,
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
          <button className="gap-2 flex items-center">New project</button>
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
              <div className="mt-5 flex items-end gap-2">
                <div className="min-w-0 flex-1 space-y-2">
                  <Label htmlFor={`progress-${project.id}`} className="text-xs">
                    Progress (%)
                  </Label>
                  <Input
                    id={`progress-${project.id}`}
                    type="number"
                    min={0}
                    max={100}
                    value={project.progress}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      if (Number.isInteger(val) && val >= 0 && val <= 100) {
                        onProgressChange(project.id, val);
                      }
                    }}
                  />
                </div>
              </div>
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
