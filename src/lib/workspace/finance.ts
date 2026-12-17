import { supabase } from "@/integrations/supabase/client";
import type { RevenueSummary } from "@/components/admin/adminData";
import { throwOnError } from "./shared";

export async function loadRevenueData(userId: string, userRole: string): Promise<RevenueSummary> {
  const isAdminOrManager = userRole === 'admin' || userRole === 'manager';
  const [projectsResult, paymentsResult] = await Promise.all([
    supabase.from("projects").select("*, clients(company)").order("created_at", { ascending: false }),
    supabase.from("project_payments").select("*").order("created_at", { ascending: false }),
  ]);
  throwOnError(projectsResult.error);
  throwOnError(paymentsResult.error);

  const projectRows = projectsResult.data ?? [];
  const paymentRows = paymentsResult.data ?? [];

  let totalBudget = 0;
  let totalPaid = 0;
  let totalRemaining = 0;
  let paidProjects = 0;
  let unpaidProjects = 0;

  const clientMap = new Map<string, { name: string; amount: number }>();
  const monthMap = new Map<string, number>();

  projectRows.forEach((project: any) => {
    const budget = Number(project.budget_amount || 0);
    const paid = Number(project.paid_amount || 0);
    const remaining = Number(project.remaining_amount || 0);

    totalBudget += budget;
    totalPaid += paid;
    totalRemaining += remaining;

    if (paid > 0) paidProjects += 1;
    if (paid === 0 && budget > 0) unpaidProjects += 1;

    const clientName = project.clients?.company || 'Unknown Client';
    const existing = clientMap.get(clientName) || { name: clientName, amount: 0 };
    existing.amount += paid;
    clientMap.set(clientName, existing);

    const date = new Date(project.created_at);
    const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    const existingMonth = monthMap.get(monthKey) || 0;
    monthMap.set(monthKey, existingMonth + paid);
  });

  const revenueByMonth = Array.from(monthMap.entries())
    .map(([month, amount]) => ({ month, amount }))
    .sort((a, b) => a.month.localeCompare(b.month));

  const revenueByClient = Array.from(clientMap.entries())
    .map(([client, data]) => ({ client: data.name, amount: data.amount }))
    .sort((a, b) => b.amount - a.amount);

  return {
    totalBudget,
    totalPaid,
    totalRemaining,
    totalProjects: projectRows.length,
    paidProjects,
    unpaidProjects,
    revenueByMonth,
    revenueByClient,
  };
}

export async function loadProjectPayments(projectId: string): Promise<any[]> {
  const { data, error } = await supabase
    .from("project_payments")
    .select("*")
    .eq("project_id", projectId)
    .order("payment_date", { ascending: false });
  throwOnError(error);
  return data ?? [];
}

export async function createProjectPayment(input: {
  projectId: string;
  amount: number;
  paymentDate: string;
  paymentMethod: string;
  reference: string | null;
  notes: string | null;
  recordedBy: string;
}) {
  const { data, error } = await supabase.from("project_payments").insert({
    project_id: input.projectId,
    amount: input.amount,
    payment_date: input.paymentDate,
    payment_method: input.paymentMethod,
    reference: input.reference,
    notes: input.notes,
    recorded_by: input.recordedBy,
  }).select("*").single();
  throwOnError(error);
  return data;
}
