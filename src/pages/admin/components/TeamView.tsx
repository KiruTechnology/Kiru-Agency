import { useState } from 'react';
import { Users, MoreHorizontal, X } from 'lucide-react';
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
import { Badge } from '@/components/ui/badge';
import { EmptyState, PersonAvatar, FormField } from '@/pages/admin/components/ui';

type TeamViewProps = {
  team: any[];
  pendingMembers: any[];
  canManage: boolean;
  onUpdate: (input: any) => Promise<boolean>;
  onAssign?: (userId: string, role: string) => Promise<boolean>;
  search: string;
};

export function TeamView({
  team,
  pendingMembers,
  canManage,
  onUpdate,
  onAssign,
  search,
}: TeamViewProps) {
  const [pendingRole, setPendingRole] = useState<"admin" | "manager" | "staff">("staff");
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
                    onValueChange={(v) => setPendingRole(v as any)}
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
                    className="bg-gold text-navy-deep hover:bg-gold-deep disabled:opacity-50"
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
              {canManage && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-muted-foreground"
                  aria-label={`Edit ${member.name}`}
                >
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              )}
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
        {!filtered.length && (
          <EmptyState
            title="No teammates found"
            description="Try searching by name, role, or email."
          />
        )}
      </div>
    </div>
  );
}
