import { supabase } from "@/integrations/supabase/client";
import type { ReportData, ReportFilter } from "@/components/admin/adminData";
import { resolveReportDateRange } from "@/lib/reportPeriods";
import { throwOnError } from "./shared";

export async function generateReport(
  type: ReportData['type'],
  period: ReportFilter['period'],
  startDate: string | null,
  endDate: string | null,
  userId: string,
  specificPeriod: string | null = null,
): Promise<ReportData> {
  const dateRange = resolveReportDateRange(period, startDate, endDate, specificPeriod);
  const reportId = `report_${Date.now()}`;
  const title = `${type.charAt(0).toUpperCase() + type.slice(1)} Report - ${dateRange.label}`;
  const description = `Generated on ${new Date().toLocaleDateString()}`;
  const records: any[] = [];

  if (type === 'project') {
    const projectsResult = await supabase
      .from("projects")
      .select("*, clients(company)")
      .order("created_at", { ascending: false });
    throwOnError(projectsResult.error);
    const projectRows = projectsResult.data ?? [];
    projectRows.forEach((p: any) => {
      records.push({
        id: p.id,
        name: p.name,
        client: p.clients?.company || 'Unknown',
        status: p.status,
        progress: p.progress,
        budget: p.budget_amount,
        paid: p.paid_amount,
        remaining: p.remaining_amount,
        created_at: p.created_at,
      });
    });
  } else if (type === 'team') {
    const directoryResult = await supabase.rpc("get_workspace_directory");
    throwOnError(directoryResult.error);
    const directory = directoryResult.data ?? [];
    const roleDatesResult = directory.length > 0
      ? await supabase
          .from("user_roles")
          .select("user_id, created_at")
          .in("user_id", directory.map((member) => member.user_id))
      : { data: [], error: null };
    throwOnError(roleDatesResult.error);
    const joinedAtByUser = new Map<string, string>();
    roleDatesResult.data?.forEach((role) => {
      const currentDate = joinedAtByUser.get(role.user_id);
      if (!currentDate || role.created_at > currentDate) {
        joinedAtByUser.set(role.user_id, role.created_at);
      }
    });
    directory.forEach((d: any) => {
      records.push({
        id: d.user_id,
        name: d.full_name,
        email: d.email,
        role: d.role,
        status: d.profile_status,
        job_title: d.job_title,
        created_at: joinedAtByUser.get(d.user_id) ?? null,
      });
    });
  } else if (type === 'client') {
    const clientsResult = await supabase
      .from("clients")
      .select("*, projects(count)")
      .order("created_at", { ascending: false });
    throwOnError(clientsResult.error);
    const clientRows = clientsResult.data ?? [];
    clientRows.forEach((c: any) => {
      records.push({
        id: c.id,
        name: c.name,
        company: c.company,
        email: c.email,
        status: c.status,
        services: c.services,
        projects: c.projects?.length || 0,
        created_at: c.created_at,
      });
    });
  }

  const reportRecords = records.filter((record) => {
    if (!record.created_at) return false;
    const createdAt = new Date(record.created_at);
    return createdAt >= dateRange.start && createdAt <= dateRange.end;
  });

  const summary: Record<string, any> = {};
  if (type === 'project') {
    summary.totalProjects = reportRecords.length;
    summary.totalBudget = reportRecords.reduce(
      (total, project) => total + Number(project.budget || 0),
      0,
    );
    summary.totalPaid = reportRecords.reduce(
      (total, project) => total + Number(project.paid || 0),
      0,
    );
    summary.totalRemaining = reportRecords.reduce(
      (total, project) => total + Number(project.remaining || 0),
      0,
    );
  } else if (type === 'team') {
    summary.totalMembers = reportRecords.length;
    summary.byRole = reportRecords.reduce((counts: Record<string, number>, member) => {
      counts[member.role] = (counts[member.role] || 0) + 1;
      return counts;
    }, {});
  } else if (type === 'client') {
    summary.totalClients = reportRecords.length;
    summary.activeClients = reportRecords.filter((client) => client.status === 'active').length;
  }

  return {
    id: reportId,
    type,
    title,
    description,
    generatedAt: new Date().toISOString(),
    generatedBy: userId,
    period: dateRange.label,
    records: reportRecords,
    summary,
  };
}
