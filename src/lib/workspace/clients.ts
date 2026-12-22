import { supabase } from "@/integrations/supabase/client";
import type { ClientRecord } from "@/components/admin/adminData";
import { throwOnError } from "./shared";

export async function createWorkspaceClient(
  input: Omit<ClientRecord, "id" | "initials" | "tone" | "projects" | "linkedAccount">,
  createdBy: string,
) {
  // Admin-created clients go to pending_clients first (no account linked yet)
  // They move to clients table only after admin approval
  const { data, error } = await supabase.from("pending_clients").insert({
    email: input.email,
    full_name: input.name,
    status: "pending_confirmation",
    added_via_signup: false, // admin-created, not self-signup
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
