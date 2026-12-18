/**
 * TeamView.tsx - Team Management View
 *
 * ============================================================================
 * OVERVIEW
 * ============================================================================
 * Displays the Kiru workspace team members and manages pending workspace access
 * requests. Accessible at /admin (Team section).
 *
 * ============================================================================
 * TWO MAIN SECTIONS
 * ============================================================================
 *
 * 1. PENDING WORKSPACE ACCESS
 *    - Shows accounts that signed up but haven't been assigned a workspace role
 *    - Each pending member has:
 *      * Name and email display
 *      * Role dropdown (Staff / Manager / Admin)
 *      * Assign button to grant access
 *    - Only visible to admins (canManage && onAssign)
 *    - When assigned, calls onAssign(userId, role) which creates a user_roles record
 *
 * 2. TEAM MEMBER CARDS
 *    - Grid of all team members with their profiles
 *    - Each card shows:
 *      * Avatar with initials
 *      * Name and job title
 *      * Workspace role badge
 *      * Account status (Active / Invited / Inactive) with color indicator
 *      * Open task count
 *      * Email link (mailto:)
 *    - Admins can edit profile (MoreHorizontal button opens TeamProfileDialog)
 *
 * ============================================================================
 * TEAM MEMBER PROVISIONING FLOW
 * ============================================================================
 *
 * Step 1: User signs up at /auth → creates auth.users + profiles rows
 * Step 2: User has no user_roles row → appears in "Pending workspace access"
 * Step 3: Admin selects role from dropdown → clicks Assign
 * Step 4: onAssign() calls assignWorkspaceRole() → inserts into user_roles table
 * Step 5: User refreshes → useAuth detects role → grants /admin access
 *
 * ============================================================================
 * ACCESS CONTROL
 * ============================================================================
 * - Pending access section: Only shown to admins (role === 'admin')
 * - Profile edit button: Only shown to admins (canManage)
 * - Role assignment: Admin-only via RLS policies on user_roles table
 *
 * PROPS:
 * - team: Array of team member objects (from get_workspace_directory RPC)
 * - pendingMembers: Array of profiles without user_roles entries
 * - canManage: Boolean (admin or manager)
 * - onUpdate: Callback to update team member profile
 * - onAssign: Callback to assign workspace role (admin only)
 * - search: Search query string for filtering
 */

import { useState } from 'react';
import { MoreHorizontal } from 'lucide-react';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import {
  EmptyState,
  PersonAvatar,
  FormField,
  PasswordConfirmDialog,
} from '@/pages/admin/components/ui';
import type { TeamMember } from '@/components/admin/adminData';

function TeamProfileDialog({
  member,
  onSave,
  isSaving = false,
}: {
  member: TeamMember;
  onSave: (input: { userId: string; fullName: string; jobTitle: string }) => Promise<boolean>;
  isSaving?: boolean;
}) {
  const [saving, setSaving] = useState(false);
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
            setSaving(true);
            try {
              const saved = await onSave({
                userId: member.id,
                fullName: String(values.get('fullName')).trim(),
                jobTitle: String(values.get('jobTitle')).trim(),
              });
              if (saved) form.reset();
            } finally {
              setSaving(false);
            }
          }}
        >
          <FormField label="Full name">
            <Input name="fullName" defaultValue={member.name} required maxLength={120} />
          </FormField>
          <FormField label="Job title">
            <Input name="jobTitle" defaultValue={member.title} maxLength={120} />
          </FormField>
          <DialogFooter>
            <Button type="submit" disabled={saving || isSaving}>
              {saving || isSaving ? 'Saving profile…' : 'Save profile'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

type TeamViewProps = {
  team: TeamMember[];
  pendingMembers: { user_id: string; email: string | null; full_name: string | null }[];
  canManage: boolean;
  currentUserId: string;
  onUpdate: (input: { userId: string; fullName: string; jobTitle: string }) => Promise<boolean>;
  onAssign?: (userId: string, role: 'admin' | 'manager' | 'staff') => Promise<boolean>;
  onChangeRole?: (userId: string, role: 'admin' | 'manager' | 'staff') => Promise<boolean>;
  search: string;
};

export function TeamView({
  team,
  pendingMembers,
  canManage,
  currentUserId,
  onUpdate,
  onAssign,
  onChangeRole,
  search,
}: TeamViewProps) {
  const [changeRoleLoading, setChangeRoleLoading] = useState<Record<string, boolean>>({});
  // Per-member role state — each pending member has their own selected role
  const [pendingRoles, setPendingRoles] = useState<Record<string, 'admin' | 'manager' | 'staff'>>(
    {},
  );
  // Password confirmation state for role changes
  const [showPasswordConfirm, setShowPasswordConfirm] = useState(false);
  const [pendingRoleChange, setPendingRoleChange] = useState<{
    userId: string;
    role: 'admin' | 'manager' | 'staff';
  } | null>(null);

  const getPendingRole = (userId: string) => pendingRoles[userId] ?? 'staff';

  const setPendingRole = (userId: string, value: 'admin' | 'manager' | 'staff') => {
    setPendingRoles((prev) => ({ ...prev, [userId]: value }));
  };

  // Count existing admins in the team to prevent locking out the workspace
  const adminCount = team.filter((person) => person.role === 'admin').length;

  // Filter team members by search query (name, title, email, role)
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

      {/* ========================================================================
          PENDING WORKSPACE ACCESS SECTION
          ======================================================================== */}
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
                    {person.full_name || person.email || person.user_id}
                  </p>
                  <p className="mt-0.5 text-xs text-navy-soft/70">
                    {person.email ?? person.full_name ?? 'No email'}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Select
                    value={getPendingRole(person.user_id)}
                    onValueChange={(value) => {
                      if (value === 'admin' || value === 'manager' || value === 'staff') {
                        setPendingRole(person.user_id, value);
                      }
                    }}
                  >
                    <SelectTrigger className="w-[150px] border-navy/30">
                      <SelectValue placeholder="Role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="staff">Staff</SelectItem>
                      <SelectItem value="manager">Manager</SelectItem>
                      {/* Only one admin exists — show Admin option only if no admin exists yet */}
                      {adminCount === 0 && <SelectItem value="admin">Admin</SelectItem>}
                    </SelectContent>
                  </Select>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => void onAssign(person.user_id, getPendingRole(person.user_id))}
                    disabled={!getPendingRole(person.user_id)}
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

      {/* ========================================================================
          TEAM MEMBER CARDS
          ======================================================================== */}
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
              {canManage && onChangeRole ? (
                <div className="flex items-center gap-2">
                  {/* Rule: Admin can never change their own role */}
                  <Select
                    value={member.role as 'admin' | 'manager' | 'staff'}
                    onValueChange={(value) => {
                      if (value === 'admin' || value === 'manager' || value === 'staff') {
                        // Require password confirmation before changing role
                        setPendingRoleChange({ userId: member.id, role: value });
                        setShowPasswordConfirm(true);
                      }
                    }}
                    disabled={
                      changeRoleLoading[member.id] ||
                      (member.id === currentUserId && member.role === 'admin')
                    }
                  >
                    <SelectTrigger className="w-[140px] border-navy/30">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="staff">Staff</SelectItem>
                      <SelectItem value="manager">Manager</SelectItem>
                      {/* Admin option always visible — backend enforces single-admin rule */}
                      <SelectItem value="admin">Admin</SelectItem>
                    </SelectContent>
                  </Select>
                  {changeRoleLoading[member.id] && (
                    <button className="h-7 w-7 p-0 flex items-center justify-center rounded">
                      <svg
                        className="animate-spin h-4 w-4 text-muted-foreground"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        ></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        ></path>
                      </svg>
                    </button>
                  )}
                </div>
              ) : (
                <Badge variant="secondary" className="rounded-sm">
                  {member.role}
                </Badge>
              )}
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
      {showPasswordConfirm && pendingRoleChange && (
        <PasswordConfirmDialog
          onConfirm={async () => {
            const { userId, role } = pendingRoleChange;
            setChangeRoleLoading((prev) => ({ ...prev, [userId]: true }));
            try {
              await onChangeRole(userId, role);
            } finally {
              setChangeRoleLoading((prev) => {
                const next = { ...prev };
                delete next[userId];
                return next;
              });
              setShowPasswordConfirm(false);
              setPendingRoleChange(null);
            }
          }}
          onClose={() => {
            setShowPasswordConfirm(false);
            setPendingRoleChange(null);
          }}
          title="Confirm Password"
          description="Enter your password to confirm this role change."
        />
      )}
    </div>
  );
}
