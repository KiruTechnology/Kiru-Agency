import { FileText, Mail, CheckCircle2 } from 'lucide-react';
import { Metric, EmptyState } from '@/pages/admin/components/ui';

type VisitorsViewProps = {
  visitors: any[];
};

export function VisitorsView({ visitors }: VisitorsViewProps) {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-3xl font-semibold">Visitor Requests</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Contact form submissions from the Kiru.tech homepage.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        <Metric
          label="Total Visitors"
          value={String(visitors.length)}
          note="All contact form submissions"
          icon={FileText}
        />
        <Metric
          label="New"
          value={String(visitors.filter((v) => v.status === 'new').length)}
          note="Not yet reviewed"
          icon={Mail}
        />
        <Metric
          label="Contacted"
          value={String(visitors.filter((v) => v.status !== 'new').length)}
          note="Already responded"
          icon={CheckCircle2}
        />
      </div>

      <section className="border border-border bg-card rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px] text-left">
            <thead>
              <tr className="border-b border-border bg-muted/40 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                <th className="px-5 py-3">Visitor</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Project Description</th>
                <th className="px-4 py-3">Preferred Slot</th>
                <th className="px-5 py-3 text-right">Status</th>
                <th className="px-5 py-3 text-right">Received</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {visitors.length ? (
                visitors.map((visitor) => (
                  <tr key={visitor.id} className="transition-colors hover:bg-muted/30">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary/10 text-primary font-semibold text-xs">
                          {(visitor.name ?? 'Unknown')
                            .split(' ')
                            .map((n: string) => n[0])
                            .join('')
                            .toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-primary-foreground">
                            {visitor.name ?? 'Unknown'}
                          </p>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {visitor.email ?? 'No email provided'}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-sm text-muted-foreground">
                      {visitor.email ? (
                        <a
                          href={`mailto:${visitor.email}`}
                          className="text-navy underline underline-offset-2 hover:text-gold"
                        >
                          {visitor.email}
                        </a>
                      ) : (
                        <span className="text-muted-foreground">No email provided</span>
                      )}
                    </td>
                    <td className="px-4 py-4 text-sm">
                      <p className="text-primary-foreground">
                        {visitor.description ?? 'No description provided'}
                      </p>
                    </td>
                    <td className="px-4 py-4 text-sm text-muted-foreground">
                      {visitor.slot ?? 'No slot selected'}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
                          visitor.status === 'new'
                            ? 'border-status-pending/25 bg-status-pending/10 text-status-pending'
                            : visitor.status
                              ? 'border-status-complete/25 bg-status-complete/10 text-status-complete'
                              : 'border-border bg-muted text-muted-foreground'
                        }`}
                      >
                        {visitor.status ? visitor.status.charAt(0).toUpperCase() + visitor.status.slice(1) : 'Unknown'}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right text-sm text-muted-foreground">
                      {visitor.created_at ? new Date(visitor.created_at).toLocaleString() : 'Unknown'}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="px-5 py-12 text-center">
                    <EmptyState
                      title="No visitor requests"
                      description="No contact form submissions have been received yet."
                    />
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
