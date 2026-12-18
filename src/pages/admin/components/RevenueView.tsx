import { useState } from 'react';
import { FolderKanban, CheckCircle2, X, Building2 } from 'lucide-react';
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
import { Metric } from '@/pages/admin/components/ui';

type RevenueViewProps = {
  revenue: any;
  projects: any[];
  canManage: boolean;
  userId: string;
  onRecordPayment: (input: {
    projectId: string;
    amount: number;
    paymentDate: string;
    paymentMethod: string;
    reference: string | null;
    notes: string | null;
    recordedBy: string;
  }) => Promise<void>;
};

export function RevenueView({
  revenue,
  projects,
  canManage,
  userId,
  onRecordPayment,
}: RevenueViewProps) {
  const formatCurrency = (value: number) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value || 0);

  const [formProjectId, setFormProjectId] = useState('');
  const [formAmount, setFormAmount] = useState('');
  const [formPaymentDate, setFormPaymentDate] = useState(new Date().toISOString().split('T')[0]);
  const [formPaymentMethod, setFormPaymentMethod] = useState('bank_transfer');
  const [formReference, setFormReference] = useState('');
  const [formNotes, setFormNotes] = useState('');
  const [recordingPayment, setRecordingPayment] = useState(false);

  const handleRecordPayment = async () => {
    if (!formProjectId || !formAmount || !formPaymentDate) return;
    setRecordingPayment(true);
    try {
      await onRecordPayment({
        projectId: formProjectId,
        amount: parseFloat(formAmount),
        paymentDate: formPaymentDate,
        paymentMethod: formPaymentMethod,
        reference: formReference || null,
        notes: formNotes || null,
        recordedBy: userId,
      });
      setFormProjectId('');
      setFormAmount('');
      setFormPaymentDate(new Date().toISOString().split('T')[0]);
      setFormPaymentMethod('bank_transfer');
      setFormReference('');
      setFormNotes('');
    } catch (caught) {
      // Error handled by parent toast
    } finally {
      setRecordingPayment(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-3xl font-semibold">Revenue</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Track project income, budgets, and payments.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Metric
          label="Total Budget"
          value={formatCurrency(revenue?.totalBudget || 0)}
          note="Across all projects"
          icon={FolderKanban}
        />
        <Metric
          label="Total Paid"
          value={formatCurrency(revenue?.totalPaid || 0)}
          note="Amount received"
          icon={CheckCircle2}
        />
        <Metric
          label="Total Remaining"
          value={formatCurrency(revenue?.totalRemaining || 0)}
          note="Outstanding invoices"
          icon={X}
        />
        <Metric
          label="Paid Projects"
          value={`${revenue?.paidProjects || 0} / ${revenue?.totalProjects || 0}`}
          note="Projects with payments"
          icon={Building2}
        />
      </div>

      <section className="border border-border bg-card rounded-lg overflow-hidden">
        <div className="border-b border-border px-5 py-4">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            Revenue by Client ({revenue?.revenueByClient?.length || 0})
          </h2>
        </div>
        <div className="divide-y divide-border">
          {revenue?.revenueByClient?.length > 0 ? (
            revenue.revenueByClient.map((item: any) => (
              <div key={item.client} className="px-5 py-4 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-primary-foreground">{item.client}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">Client revenue</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-primary-foreground">
                    {formatCurrency(item.amount)}
                  </p>
                </div>
              </div>
            ))
          ) : (
            <div className="px-5 py-12 text-center">
              <p className="text-sm text-muted-foreground">No client revenue data yet.</p>
            </div>
          )}
        </div>
      </section>

      <section className="border border-border bg-card rounded-lg overflow-hidden mt-6">
        <div className="border-b border-border px-5 py-4">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            Revenue by Month ({revenue?.revenueByMonth?.length || 0})
          </h2>
        </div>
        <div className="divide-y divide-border">
          {revenue?.revenueByMonth?.length > 0 ? (
            revenue.revenueByMonth.map((item: any) => (
              <div key={item.month} className="px-5 py-4 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-primary-foreground">{item.month}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-primary-foreground">
                    {formatCurrency(item.amount)}
                  </p>
                </div>
              </div>
            ))
          ) : (
            <div className="px-5 py-12 text-center">
              <p className="text-sm text-muted-foreground">No monthly revenue data yet.</p>
            </div>
          )}
        </div>
      </section>

      {canManage && (
        <section className="border border-border bg-card rounded-lg p-5 mt-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              Record Payment
            </h2>
            <Button type="button" variant="outline" size="sm">
              Add New Payment
            </Button>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label className="text-xs font-medium text-muted-foreground">Select Project</Label>
              <Select
                value={formProjectId}
                onValueChange={setFormProjectId}
                className="w-full"
                disabled={recordingPayment}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Choose project" />
                </SelectTrigger>
                <SelectContent>
                  {projects.map((p: any) => (
                    <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-medium text-muted-foreground">Amount (USD)</Label>
              <Input
                type="number"
                placeholder="0.00"
                value={formAmount}
                onChange={(e) => setFormAmount(e.target.value)}
                disabled={recordingPayment}
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-medium text-muted-foreground">Payment Date</Label>
              <Input
                type="date"
                value={formPaymentDate}
                onChange={(e) => setFormPaymentDate(e.target.value)}
                disabled={recordingPayment}
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-medium text-muted-foreground">Method</Label>
              <Select
                value={formPaymentMethod}
                onValueChange={setFormPaymentMethod}
                disabled={recordingPayment}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Method" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                  <SelectItem value="check">Check</SelectItem>
                  <SelectItem value="cash">Cash</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2 col-span-2 sm:col-span-1">
              <Label className="text-xs font-medium text-muted-foreground">Reference</Label>
              <Input
                placeholder="Reference (optional)"
                value={formReference}
                onChange={(e) => setFormReference(e.target.value)}
                disabled={recordingPayment}
              />
            </div>
            <div className="space-y-2 col-span-2 sm:col-span-2">
              <Label className="text-xs font-medium text-muted-foreground">Notes</Label>
              <Input
                placeholder="Notes (optional)"
                value={formNotes}
                onChange={(e) => setFormNotes(e.target.value)}
                disabled={recordingPayment}
              />
            </div>
          </div>
          <Button
            type="button"
            variant="hero"
            className="w-full mt-4"
            onClick={handleRecordPayment}
            disabled={recordingPayment || !formProjectId || !formAmount}
          >
            {recordingPayment ? 'Recording payment…' : 'Record Payment'}
          </Button>
        </section>
      )}
    </div>
  );
}
