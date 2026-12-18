import { useState } from 'react';
import { Filter, Plus, X } from 'lucide-react';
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
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ClientStatusBadge, EmptyState, FormField } from '@/pages/admin/components/ui';
import type { ClientRecord, ClientStatus } from '@/components/admin/adminData';

type NewClient = Omit<ClientRecord, 'id' | 'initials' | 'tone' | 'projects' | 'linkedAccount'>;

function ClientDialog({
  onSave,
  isCreating = false,
}: {
  onSave: (client: NewClient) => Promise<boolean>;
  isCreating?: boolean;
}) {
  const [creating, setCreating] = useState(false);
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
            const data = new FormData(form);
            setCreating(true);
            try {
              const saved = await onSave({
                name: String(data.get('name')),
                company: String(data.get('company')),
                email: String(data.get('email')),
                service: String(data.get('service')),
                status: String(data.get('status')) as ClientStatus,
              });
              if (saved) form.reset();
            } finally {
              setCreating(false);
            }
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
            <Button type="submit" disabled={creating}>
              {creating ? 'Creating client…' : 'Add client'}
            </Button>
          </DialogFooter>
        </form>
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

type ClientsViewProps = {
  clients: ClientRecord[];
  canManage: boolean;
  canLink: boolean;
  onSave: (client: NewClient) => Promise<boolean>;
  onLink: (clientId: string, email: string) => Promise<boolean>;
  search: string;
};

export function ClientsView({
  clients,
  canManage,
  canLink,
  onSave,
  onLink,
  search,
}: ClientsViewProps) {
  const [statusFilter, setStatusFilter] = useState('All relationships');
  const filtered = clients.filter(
    (client) =>
      `${client.name} ${client.company} ${client.email} ${client.service}`
        .toLowerCase()
        .includes(search.toLowerCase()) &&
      (statusFilter === 'All relationships' ||
        (statusFilter === 'Active' &&
          client.linkedAccount &&
          client.status === 'Active') ||
        (statusFilter === 'Onboarding' &&
          (!client.linkedAccount || client.status === 'Onboarding')) ||
        (statusFilter === 'Paused' &&
          client.linkedAccount &&
          client.status === 'Paused')),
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
        {canManage && (
          <ClientDialog onSave={onSave} />
        )}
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
                    <ClientStatusBadge status={client.linkedAccount ? client.status : 'Onboarding'} />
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
