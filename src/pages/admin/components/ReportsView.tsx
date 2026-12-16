import { useState, useMemo } from 'react';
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
import { EmptyState, PanelHeading } from '@/pages/admin/components/ui';

type ReportsViewProps = {
  filter: any;
  setFilter: (filter: any) => void;
  projects: any[];
  team: any[];
  clients: any[];
  generateReport: (type: string, period: string, startDate: string | null, endDate: string | null, userId: string) => Promise<any>;
  userId: string;
};

export function ReportsView({
  filter,
  setFilter,
  projects,
  team,
  clients,
  generateReport,
  userId,
}: ReportsViewProps) {
  const [generatedReports, setGeneratedReports] = useState<any[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [csvData, setCsvData] = useState<string | null>(null);

  const periodOptions = [
    { value: '1week', label: '1 Week' },
    { value: '1month', label: '1 Month' },
    { value: '1quarter', label: '1 Quarter' },
    { value: 'halfyear', label: 'Half Year' },
    { value: '1year', label: 'Annual' },
    { value: 'custom', label: 'Custom Period' },
  ];

  const handleGenerate = async () => {
    setIsGenerating(true);
    try {
      const report = await generateReport(
        filter.type,
        filter.period,
        filter.startDate,
        filter.endDate,
        userId,
      );
      setGeneratedReports((prev) => [report, ...prev]);
    } catch (caught) {
      // Error handled by parent
    } finally {
      setIsGenerating(false);
    }
  };

  const handleExportCsv = () => {
    const latest = generatedReports[0];
    if (!latest) return;
    const headers = Object.keys(latest.records[0] || {}).join(',');
    const rows = latest.records
      .map((row: any) => Object.values(row).join(','))
      .join('\n');
    setCsvData(`${headers}\n${rows}`);
  };

  const filteredRecords = useMemo(() => {
    const latest = generatedReports[0];
    if (!latest) return [];
    const now = new Date();
    let start = new Date(now);
    switch (filter.period) {
      case '1week':
        start.setDate(now.getDate() - 7);
        break;
      case '1month':
        start.setMonth(now.getMonth() - 1);
        break;
      case '1quarter':
        start.setMonth(now.getMonth() - 3);
        break;
      case 'halfyear':
        start.setMonth(now.getMonth() - 6);
        break;
      case '1year':
        start.setFullYear(now.getFullYear() - 1);
        break;
    }
    return latest.records.filter((r: any) => {
      const d = new Date(r.created_at || r.createdAt || now);
      return d >= start;
    });
  }, [generatedReports, filter]);

  const downloadCsv = () => {
    if (!csvData) return;
    const blob = new Blob([csvData], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'report.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-3xl font-semibold">Reports</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Generate and export workspace reports.
        </p>
      </div>

      <section className="border border-border bg-card rounded-lg p-5">
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-2">
              <Label className="text-xs font-medium text-muted-foreground">Report Type</Label>
              <Select value={filter.type} onValueChange={(v) => setFilter({ ...filter, type: v })}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="project">Project Report</SelectItem>
                  <SelectItem value="team">Team Report</SelectItem>
                  <SelectItem value="client">Client Report</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-medium text-muted-foreground">Period</Label>
              <Select value={filter.period} onValueChange={(v) => setFilter({ ...filter, period: v, startDate: null, endDate: null })}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select period" />
                </SelectTrigger>
                <SelectContent>
                  {periodOptions.map((p) => (
                    <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {filter.period === 'custom' && (
              <div className="space-y-2 grid gap-2 sm:grid-cols-2">
                <div>
                  <Label className="text-xs font-medium text-muted-foreground">Start Date</Label>
                  <Input type="date" value={filter.startDate ?? ''} onChange={(e) => setFilter({ ...filter, startDate: e.target.value || null })} />
                </div>
                <div>
                  <Label className="text-xs font-medium text-muted-foreground">End Date</Label>
                  <Input type="date" value={filter.endDate ?? ''} onChange={(e) => setFilter({ ...filter, endDate: e.target.value || null })} />
                </div>
              </div>
            )}
            <div className="flex items-end">
              <Button
                type="button"
                variant="hero"
                className="w-full"
                onClick={handleGenerate}
                disabled={isGenerating}
              >
                {isGenerating ? 'Generating…' : 'Generate Report'}
              </Button>
            </div>
          </div>
        </div>
      </section>

      {generatedReports.length > 0 ? (
        <section className="border border-border bg-card rounded-lg overflow-hidden">
          <div className="border-b border-border px-5 py-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                Generated Reports ({generatedReports.length})
              </h2>
              {csvData && (
                <Button type="button" variant="outline" size="sm" onClick={downloadCsv}>
                  Export CSV
                </Button>
              )}
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-muted/40">
                <tr>
                  {filteredRecords.length > 0 ? (
                    Object.keys(filteredRecords[0]).map((key) => (
                      <th key={key} className="px-4 py-3 font-medium text-muted-foreground">
                        {key.replace(/_/g, ' ').toUpperCase()}
                      </th>
                    ))
                  ) : null}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredRecords.map((record, idx) => (
                  <tr key={idx} className="hover:bg-muted/30">
                    {Object.values(record).map((val, vIdx) => (
                      <td key={vIdx} className="px-4 py-3">
                        {val}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-5 py-4 border-t border-border bg-muted/20">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
              Summary
            </h3>
            <div className="grid gap-2 sm:grid-cols-3 text-sm">
              {Object.entries(generatedReports[0].summary).map(([key, val]) => (
                <div key={key} className="flex justify-between">
                  <span className="text-muted-foreground">{key}</span>
                  <span className="text-primary-foreground font-medium">{val}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : (
        <EmptyState title="No reports generated yet" description="Select a report type and period, then click Generate Report." />
      )}
    </div>
  );
}
