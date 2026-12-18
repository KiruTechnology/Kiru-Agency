import { supabase } from "@/integrations/supabase/client";
import type { ClientRecord } from "@/components/admin/adminData";
import { throwOnError } from "./shared";

export async function createWorkspaceClient(
  input: Omit<ClientRecord, "id" | "initials" | "tone" | "projects" | "linkedAccount">,
  createdBy: string,
) {
  // New clients start as Pending ("lead") since no account is linked yet (client_user_id is null)
  const status = "lead";
  const { data, error } = await supabase.from("clients").insert({
    name: input.name,
    company: input.company,
    email: input.email,
    services: input.service.split(",").map((service) => service.trim()).filter(Boolean),
    status,
    created_by: createdBy,
  }).select("*").single();
  throwOnError(error);
  return data;
}

export async function linkWorkspaceClientAccount(clientId: string, email: string) {
  const { data, error } = await supabase.rpc("link_client_account", {
    _client_id: clientId,
    _account_email: email,
  });
  throwOnError(error);
  return data;
}

export async function markVisitorContacted(visitorId: string) {
  const { data, error } = await supabase
    .from("contact_inquiries")
    .update({ status: "contacted" })
    .eq("id", visitorId)
    .select("id")
    .single();
  throwOnError(error);
  return data;
}
