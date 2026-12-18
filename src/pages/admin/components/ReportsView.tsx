import { useState } from 'react';
import { getDaysInMonth, startOfMonth, subMonths } from 'date-fns';
import { Button, Input, Label } from '@/components/ui';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { EmptyState } from '@/pages/admin/components/ui';
import { toast } from 'sonner';
import { workspaceErrorMessage } from '@/lib/workspaceData';
import type {
  ClientRecord,
  ProjectRecord,
  ReportData,
  ReportFilter,
  TeamMember,
} from '@/components/admin/adminData';

function formatExportValue(value: unknown): string {
  if (value == null) return '';
  if (typeof value === 'object') return JSON.stringify(value);
  return String(value);
}

function getReportHeaders(report: ReportData): string[] {
  if (report.records.length > 0) return Object.keys(report.records[0]);
  if (report.type === 'project') {
    return [
      'id',
      'name',
      'client',
      'status',
      'progress',
      'budget',
      'paid',
      'remaining',
      'created_at',
    ];
  }
  if (report.type === 'team') {
    return ['id', 'name', 'email', 'role', 'status', 'job_title', 'created_at'];
  }
  return ['id', 'name', 'company', 'email', 'status', 'services', 'projects', 'created_at'];
}

type ReportsViewProps = {
  filter: ReportFilter;
  setFilter: (filter: ReportFilter) => void;
  projects: ProjectRecord[];
  team: TeamMember[];
  clients: ClientRecord[];
  generateReport: (
    type: ReportData['type'],
    period: ReportFilter['period'],
    startDate: string | null,
    endDate: string | null,
    userId: string,
    specificPeriod?: string | null,
  ) => Promise<ReportData>;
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
  const [generatedReports, setGeneratedReports] = useState<ReportData[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  const periodOptions = [
    { value: '1week', label: '1 Week' },
    { value: '1month', label: '1 Month' },
    { value: '1quarter', label: '1 Quarter' },
    { value: 'halfyear', label: 'Half Year' },
    { value: '1year', label: 'Annual' },
    { value: 'custom', label: 'Custom Period' },
    { value: 'specific', label: 'Specific Period' },
  ];

  const lastMonth = startOfMonth(subMonths(new Date(), 1));
  const lastMonthWeekCount = Math.ceil(getDaysInMonth(lastMonth) / 7);
  const specificPeriodOptions = [
    { value: 'last-month-but-one', label: 'Last month but one' },
    ...[1, 2, 3, 4].map((quarter) => ({
      value: `quarter-${quarter}`,
      label: `Q${quarter} of ${new Date().getFullYear()}`,
    })),
    ...Array.from({ length: lastMonthWeekCount }, (_, index) => ({
      value: `last-month-week-${index + 1}`,
      label: `Week ${index + 1} (days ${index * 7 + 1}-${Math.min((index + 1) * 7, getDaysInMonth(lastMonth))}) of last month`,
    })),
  ];

  const handleGenerate = async () => {
    if (
      filter.period === 'custom' &&
      (!filter.startDate || !filter.endDate || filter.startDate > filter.endDate)
    ) {
      toast.error('Choose a valid start and end date.');
      return;
    }
    if (filter.period === 'specific' && !filter.specificPeriod) {
      toast.error('Choose a specific period.');
      return;
    }

    setIsGenerating(true);
    try {
      const report = await generateReport(
        filter.type,
        filter.period,
        filter.startDate,
        filter.endDate,
        userId,
        filter.specificPeriod,
      );
      setGeneratedReports((prev) => [report, ...prev]);
    } catch (caught) {
      toast.error(workspaceErrorMessage(caught));
    } finally {
      setIsGenerating(false);
    }
  };

  const downloadFile = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
  };

  const handleExportCsv = () => {
    const report = generatedReports[0];
    if (!report) return;
    const headers = getReportHeaders(report);
    const summaryRows = Object.entries(report.summary);
    const toCsvCell = (value: unknown) => {
      const text = formatExportValue(value);
      return `"${text.replace(/"/g, '""')}"`;
    };
    const csvRows = [
      ['Report', report.title],
      ['Period', report.period],
      [],
      ['Summary'],
      ['Metric', 'Value'],
      ...summaryRows,
      [],
      headers,
      ...report.records.map((record) => headers.map((header) => record[header])),
    ];
    const csv = csvRows.map((row) => row.map(toCsvCell).join(',')).join('\r\n');
    downloadFile(
      new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' }),
      `kiru-${report.type}-report-${report.generatedAt.slice(0, 10)}.csv`,
    );
  };

  const handleExportPdf = async () => {
    const report = generatedReports[0];
    if (!report) return;
    const headers = getReportHeaders(report);
    try {
      const [{ jsPDF }, { default: autoTable }] = await Promise.all([
        import('jspdf'),
        import('jspdf-autotable'),
      ]);
      const doc = new jsPDF({ orientation: 'landscape' });
      doc.setFontSize(16);
      doc.text(report.title, 14, 16);
      doc.setFontSize(9);
      doc.text(
        `Generated ${new Date(report.generatedAt).toLocaleString()} | Period: ${report.period}`,
        14,
        23,
      );

      const summaryLines = Object.entries(report.summary).map(
        ([key, value]) => `${key.replace(/([A-Z])/g, ' $1')}: ${formatExportValue(value)}`,
      );
      if (summaryLines.length > 0) {
        doc.text(summaryLines, 14, 30);
      }

      if (report.records.length === 0) {
        doc.setFontSize(10);
        doc.text('No records found for this period.', 14, 40 + summaryLines.length * 5);
      } else {
        autoTable(doc, {
          head: [headers.map((header) => header.replace(/_/g, ' ').toUpperCase())],
          body: report.records.map((record) =>
            headers.map((header) => formatExportValue(record[header])),
          ),
          startY: 34 + summaryLines.length * 5,
          styles: { fontSize: 8, cellPadding: 2, overflow: 'linebreak' },
          headStyles: { fillColor: [22, 92, 92] },
        });
      }
      doc.save(`kiru-${report.type}-report-${report.generatedAt.slice(0, 10)}.pdf`);
    } catch (caught) {
      toast.error(workspaceErrorMessage(caught));
    }
  };

  const latestReport = generatedReports[0];
  const reportHeaders = latestReport ? getReportHeaders(latestReport) : [];
  const reportRecords = latestReport?.records ?? [];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-3xl font-semibold">Reports</h1>
        <p className="mt-2 text-sm text-muted-foreground">Generate and export workspace reports.</p>
      </div>

      <section className="border border-border bg-card rounded-lg p-5">
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-2">
              <Label className="text-xs font-medium text-muted-foreground">Report Type</Label>
              <Select
                value={filter.type}
                onValueChange={(value) =>
                  setFilter({ ...filter, type: value as ReportFilter['type'] })
                }
              >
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
              <Select
                value={filter.period}
                onValueChange={(value) =>
                  setFilter({
                    ...filter,
                    period: value as ReportFilter['period'],
                    startDate: null,
                    endDate: null,
                    specificPeriod: null,
                  })
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select period" />
                </SelectTrigger>
                <SelectContent>
                  {periodOptions.map((p) => (
                    <SelectItem key={p.value} value={p.value}>
                      {p.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {filter.period === 'specific' && (
              <div className="space-y-2">
                <Label className="text-xs font-medium text-muted-foreground">Specific Period</Label>
                <Select
                  value={filter.specificPeriod ?? ''}
                  onValueChange={(specificPeriod) => setFilter({ ...filter, specificPeriod })}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Choose a specific period" />
                  </SelectTrigger>
                  <SelectContent>
                    {specificPeriodOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
            {filter.period === 'custom' && (
              <div className="space-y-2 grid gap-2 sm:grid-cols-2">
                <div>
                  <Label className="text-xs font-medium text-muted-foreground">Start Date</Label>
                  <Input
                    type="date"
                    value={filter.startDate ?? ''}
                    onChange={(event) =>
                      setFilter({ ...filter, startDate: event.target.value || null })
                    }
                  />
                </div>
                <div>
                  <Label className="text-xs font-medium text-muted-foreground">End Date</Label>
                  <Input
                    type="date"
                    value={filter.endDate ?? ''}
                    onChange={(event) =>
                      setFilter({ ...filter, endDate: event.target.value || null })
                    }
                  />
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
                {isGenerating ? 'Getting your report…' : 'Generate Report'}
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
              {latestReport && (
                <div className="flex gap-2">
                  <Button type="button" variant="outline" size="sm" onClick={handleExportCsv}>
                    Export CSV
                  </Button>
                  <Button type="button" variant="outline" size="sm" onClick={handleExportPdf}>
                    Export PDF
                  </Button>
                </div>
              )}
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-muted/40">
                <tr>
                  {reportHeaders.map((key) => (
                    <th key={key} className="px-4 py-3 font-medium text-muted-foreground">
                      {key.replace(/_/g, ' ').toUpperCase()}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {reportRecords.map((record, idx) => (
                  <tr key={idx} className="hover:bg-muted/30">
                    {reportHeaders.map((header) => (
                      <td key={header} className="px-4 py-3">
                        {formatExportValue(record[header])}
                      </td>
                    ))}
                  </tr>
                ))}
                {reportRecords.length === 0 && (
                  <tr>
                    <td
                      colSpan={reportHeaders.length}
                      className="px-4 py-8 text-center text-muted-foreground"
                    >
                      No records found for this period.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="px-5 py-4 border-t border-border bg-muted/20">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
              Summary
            </h3>
            <div className="grid gap-2 sm:grid-cols-3 text-sm">
              {Object.entries(latestReport?.summary ?? {}).map(([key, val]) => (
                <div key={key} className="flex justify-between">
                  <span className="text-muted-foreground">{key}</span>
                  <span className="text-primary-foreground font-medium">
                    {formatExportValue(val)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : (
        <EmptyState
          title="No reports generated yet"
          description="Select a report type and period, then click Generate Report."
        />
      )}
    </div>
  );
}
