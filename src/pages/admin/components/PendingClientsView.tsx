/**
 * PendingClientsView.tsx - Client Approval Workflow
 * 
 * ============================================================================
 * OVERVIEW
 * ============================================================================
 * Admin view for managing client signups awaiting email confirmation and
 * admin approval. Accessible at /admin (Pending clients section).
 * 
 * ============================================================================
 * CLIENT ONBOARDING FLOW
 * ============================================================================
 * 
 * Step 1: Client signs up at /auth → selects "I am a Client"
 * Step 2: System creates pending_clients record (status: pending_confirmation)
 * Step 3: Supabase sends confirmation email
 * Step 4: Client confirms email → status changes to "confirmed"
 * Step 5: Client appears in "Confirmed - Awaiting Admin Approval" section
 * Step 6: Admin clicks "Approve" → creates clients row + sets status "approved"
 * Step 7: Admin links client_user_id → client gets portal access
 * 
 * ============================================================================
 * THREE SECTIONS
 * ============================================================================
 * 
 * 1. METRICS CARDS
 *    - Awaiting Confirmation: Count of pending_confirmation records
 *    - Confirmed: Count of confirmed records awaiting admin approval
 *    - Approved: Count of approved records
 *    - Rejected: Count of rejected records
 * 
 * 2. AWAITING EMAIL CONFIRMATION
 *    - Shows clients who signed up but haven't clicked the email confirmation link
 *    - Read-only (no admin action possible until they confirm)
 *    - Informational: tells admin these clients can't access portal yet
 * 
 * 3. CONFIRMED - AWAITING ADMIN APPROVAL
 *    - Shows clients who confirmed email but need admin approval
 *    - Each has "Approve" and "Reject" buttons
 *    - Approve: Creates clients row, sets pending_clients status to "approved"
 *    - Reject: Sets pending_clients status to "rejected"
 * 
 * 4. PROCESSED
 *    - Combined list of approved and rejected clients, sorted by date
 *    - Shows status badge (green for approved, red for rejected)
 * 
 * ============================================================================
 * APPROVE LOGIC (in Admin.tsx orchestrator)
 * ============================================================================
 * 1. Updates pending_clients: status='approved', approved_at=now(), approved_by=current user
 * 2. Fetches the pending client's email and full_name
 * 3. Inserts into clients table with status='lead', client_user_id=null
 * 4. Refreshes workspace data
 * 
 * ============================================================================
 * ACCESS CONTROL
 * ============================================================================
 * - Only admins can approve/reject (canManage check in Admin.tsx)
 * - RLS policies on pending_clients table restrict access to admins/managers
 * - Rejected clients cannot sign in to the portal
 */

import { useState } from 'react';
import { Mail, CheckCircle2, X } from 'lucide-react';
import { Metric, EmptyState } from '@/pages/admin/components/ui';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

type PendingClientsViewProps = {
  pendingClients: any[];
  onApprove: (id: string) => Promise<void>;
  onReject: (id: string) => Promise<void>;
};

export function PendingClientsView({
  pendingClients,
  onApprove,
  onReject,
}: PendingClientsViewProps) {
  const [approving, setApproving] = useState<string | null>(null);
  const [rejecting, setRejecting] = useState<string | null>(null);

  // Categorize pending clients by status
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

      {/* Metrics Cards */}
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
        <Metric
          label="Rejected"
          value={String(rejected.length)}
          note="Access denied"
          icon={X}
        />
      </div>

      {/* Section 1: Awaiting Email Confirmation (Read-only) */}
      {pendingConfirmation.length > 0 ? (
        <section className="border border-navy/20 bg-card rounded-lg overflow-hidden">
          <div className="border-b border-navy/10 bg-navy/10 px-5 py-4">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-gold-deep">
              Awaiting Email Confirmation ({pendingConfirmation.length})
            </h2>
          </div>
          <div className="divide-y divide-navy/10">
            {pendingConfirmation.map((client) => (
              <div key={client.id} className="px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gold/10 text-gold-deep font-semibold text-xs">
                      {client.full_name.split(' ').map((n: string) => n[0]).join('').toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-primary-foreground">{client.full_name}</p>
                      <p className="mt-0.5 text-xs text-navy-soft/70">{client.email}</p>
                    </div>
                  </div>
                  <p className="mt-2 text-xs text-muted-foreground">
                    Requested {new Date(client.created_at).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="border-gold/30 bg-gold/10 text-gold-deep text-xs">
                    Pending Confirmation
                  </Badge>
                </div>
              </div>
            ))}
          </div>
          <div className="px-5 py-4 text-center text-xs text-muted-foreground">
            These clients have signed up but haven’t confirmed their email yet. They cannot access the portal until they confirm and an admin approves them.
          </div>
        </section>
      ) : (
        <EmptyState
          title="No clients awaiting confirmation"
          description="All client signups have been confirmed or there are none yet."
        />
      )}

      {/* Section 2: Confirmed - Awaiting Admin Approval (Actionable) */}
      {confirmed.length > 0 ? (
        <section className="border border-border bg-card rounded-lg overflow-hidden mt-6">
          <div className="border-b border-border bg-muted/40 px-5 py-4">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              Confirmed - Awaiting Admin Approval ({confirmed.length})
            </h2>
          </div>
          <div className="divide-y divide-border">
            {confirmed.map((client) => (
              <div key={client.id} className="px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary/10 text-primary font-semibold text-xs">
                      {client.full_name.split(' ').map((n: string) => n[0]).join('').toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-primary-foreground">{client.full_name}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">{client.email}</p>
                    </div>
                  </div>
                  <p className="mt-2 text-xs text-muted-foreground">
                    Confirmed {new Date(client.confirmed_at || client.created_at).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="border-primary/30 bg-primary/10 text-primary text-xs">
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

      {/* Section 3: Processed (Approved + Rejected) */}
      {(approved.length > 0 || rejected.length > 0) ? (
        <section className="border border-border bg-card rounded-lg overflow-hidden mt-6">
          <div className="border-b border-border bg-muted/40 px-5 py-4">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              Processed ({approved.length + rejected.length})
            </h2>
          </div>
          <div className="divide-y divide-border">
            {[...approved, ...rejected]
              .sort((a: any, b: any) => new Date(b.approved_at || b.created_at).getTime() - new Date(a.approved_at || a.created_at).getTime())
              .map((client: any) => (
                <div key={client.id} className="px-5 py-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-muted font-semibold text-xs">
                      {client.full_name.split(' ').map((n: string) => n[0]).join('').toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-primary-foreground">{client.full_name}</p>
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
