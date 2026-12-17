import { supabase } from "@/integrations/supabase/client";
import type { GroupMember } from "@/components/admin/adminData";
import { throwOnError } from "./shared";

export async function sendWorkspaceMessage(conversationId: string, body: string, authorId: string) {
  const { data, error } = await supabase.from("messages").insert({
    conversation_id: conversationId,
    author_user_id: authorId,
    body,
  }).select("*").single();
  throwOnError(error);
  return data;
}

export async function createWorkspaceConversation(title: string, createdBy: string) {
  const { data, error } = await supabase.rpc("create_workspace_conversation", {
    _title: title,
    _created_by: createdBy,
  });
  throwOnError(error);
  return data;
}

export async function createGroupConversation(input: {
  title: string;
  memberIds: string[];
  createdBy: string;
}): Promise<string> {
  const { data, error } = await supabase.from("conversations").insert({
    title: input.title,
    is_dm: false,
    created_by: input.createdBy,
  }).select("id").single();
  throwOnError(error);

  const conversationId = data.id;

  // Add all members including creator and auto-add admin
  const memberIds = [...new Set([...input.memberIds, input.createdBy])];
  const membersInsert = memberIds.map((userId) => ({
    conversation_id: conversationId,
    user_id: userId,
    added_by: input.createdBy,
  }));

  const { error: membersError } = await supabase
    .from("conversation_members")
    .insert(membersInsert);
  throwOnError(membersError);

  return conversationId;
}

export async function createDirectMessage(input: {
  otherUserId: string;
  createdBy: string;
}): Promise<string> {
  // Check if a DM already exists between these two users
  const { data: existingMembers } = await supabase
    .from("conversation_members")
    .select("conversation_id")
    .eq("user_id", input.createdBy);

  const { data: allConversations } = await supabase
    .from("conversations")
    .select("id, is_dm")
    .in("id", (existingMembers || []).map((m) => m.conversation_id))
    .eq("is_dm", true);

  // Find a DM that includes both users
  for (const conv of (allConversations || [])) {
    const { data: otherMember } = await supabase
      .from("conversation_members")
      .select("user_id")
      .eq("conversation_id", conv.id)
      .eq("user_id", input.otherUserId)
      .single();
    if (otherMember.data) {
      return conv.id;
    }
  }

  const { data, error } = await supabase.from("conversations").insert({
    title: "Direct Message",
    is_dm: true,
    created_by: input.createdBy,
  }).select("id").single();
  throwOnError(error);

  const conversationId = data.id;

  const { error: membersError } = await supabase.from("conversation_members").insert([
    { conversation_id: conversationId, user_id: input.createdBy, added_by: input.createdBy },
    { conversation_id: conversationId, user_id: input.otherUserId, added_by: input.createdBy },
  ]);
  throwOnError(membersError);

  return conversationId;
}

export async function addGroupMember(input: {
  conversationId: string;
  userId: string;
  addedBy: string;
}): Promise<void> {
  // Verify the adder is the group creator or admin
  const { data: conv } = await supabase
    .from("conversations")
    .select("created_by, is_dm")
    .eq("id", input.conversationId)
    .single();
  throwOnError(conv.error);

  if (conv.data.is_dm) {
    throw new Error("Cannot add members to a direct message");
  }

  const isCreator = conv.data.created_by === input.addedBy;
  const { data: roleData } = await supabase.rpc("has_role", {
    _user_id: input.addedBy,
    _role: "admin",
  });
  const isAdmin = roleData.data === true;

  if (!isCreator && !isAdmin) {
    throw new Error("Only the group creator or admin can add members");
  }

  const { error } = await supabase.from("conversation_members").insert({
    conversation_id: input.conversationId,
    user_id: input.userId,
    added_by: input.addedBy,
  });
  throwOnError(error);
}

export async function removeGroupMember(input: {
  conversationId: string;
  userId: string;
  removedBy: string;
}): Promise<void> {
  const { data: conv } = await supabase
    .from("conversations")
    .select("created_by, is_dm")
    .eq("id", input.conversationId)
    .single();
  throwOnError(conv.error);

  if (conv.data.is_dm) {
    throw new Error("Cannot remove members from a direct message");
  }

  const isCreator = conv.data.created_by === input.removedBy;
  const { data: roleData } = await supabase.rpc("has_role", {
    _user_id: input.removedBy,
    _role: "admin",
  });
  const isAdmin = roleData.data === true;

  if (!isCreator && !isAdmin) {
    throw new Error("Only the group creator or admin can remove members");
  }

  // Prevent removing the creator
  const { data: member } = await supabase
    .from("conversation_members")
    .select("user_id")
    .eq("conversation_id", input.conversationId)
    .eq("user_id", input.userId)
    .single();

  if (member && member.data.user_id === conv.data.created_by) {
    throw new Error("Cannot remove the group creator");
  }

  const { error } = await supabase.from("conversation_members")
    .delete()
    .eq("conversation_id", input.conversationId)
    .eq("user_id", input.userId);
  throwOnError(error);
}

export async function editMessage(input: {
  messageId: string;
  newBody: string;
  userId: string;
}): Promise<void> {
  if (!input.newBody.trim()) {
    throw new Error("Message cannot be empty");
  }

  const { data: msg } = await supabase
    .from("messages")
    .select("author_user_id, conversation_id")
    .eq("id", input.messageId)
    .single();
  throwOnError(msg.error);

  const isOwner = msg.data.author_user_id === input.userId;

  // Check if admin
  const { data: roleData } = await supabase.rpc("has_role", {
    _user_id: input.userId,
    _role: "admin",
  });
  const isAdmin = roleData.data === true;

  if (!isOwner && !isAdmin) {
    throw new Error("Only the message owner or admin can edit messages");
  }

  const { error } = await supabase.from("messages")
    .update({ body: input.newBody.trim(), edited_at: new Date().toISOString() })
    .eq("id", input.messageId);
  throwOnError(error);
}

export async function deleteMessage(input: {
  messageId: string;
  userId: string;
}): Promise<void> {
  const { data: msg } = await supabase
    .from("messages")
    .select("author_user_id, conversation_id")
    .eq("id", input.messageId)
    .single();
  throwOnError(msg.error);

  const isOwner = msg.data.author_user_id === input.userId;

  // Check if admin
  const { data: roleData } = await supabase.rpc("has_role", {
    _user_id: input.userId,
    _role: "admin",
  });
  const isAdmin = roleData.data === true;

  if (!isOwner && !isAdmin) {
    throw new Error("Only the message owner or admin can delete messages");
  }

  // Admin cannot delete DM messages
  if (isAdmin && !isOwner) {
    const { data: conv } = await supabase
      .from("conversations")
      .select("is_dm")
      .eq("id", msg.data.conversation_id)
      .single();
    if (conv.data?.is_dm) {
      throw new Error("Admins cannot delete direct messages");
    }
  }

  const { error } = await supabase.from("messages")
    .delete()
    .eq("id", input.messageId);
  throwOnError(error);
}

export async function toggleAdminOnly(input: {
  conversationId: string;
  enabled: boolean;
  userId: string;
}): Promise<void> {
  const { data: conv } = await supabase
    .from("conversations")
    .select("created_by, is_dm")
    .eq("id", input.conversationId)
    .single();
  throwOnError(conv.error);

  if (conv.data.is_dm) {
    throw new Error("Cannot set admin-only on direct messages");
  }

  const isCreator = conv.data.created_by === input.userId;
  const { data: roleData } = await supabase.rpc("has_role", {
    _user_id: input.userId,
    _role: "admin",
  });
  const isAdmin = roleData.data === true;

  if (!isCreator && !isAdmin) {
    throw new Error("Only the group creator or admin can change send permissions");
  }

  const { error } = await supabase.from("conversations")
    .update({ is_admin_only: input.enabled })
    .eq("id", input.conversationId);
  throwOnError(error);
}

export async function loadGroupMembers(conversationId: string): Promise<GroupMember[]> {
  const { data, error } = await supabase
    .from("conversation_members")
    .select(`
      user_id,
      added_by,
      created_at,
      profiles (
        email,
        full_name
      )
    `)
    .eq("conversation_id", conversationId);
  throwOnError(error);

  // Check if current user is admin
  // We'll fetch roles separately
  const members: GroupMember[] = (data || []).map((m: any) => ({
    user_id: m.user_id,
    email: m.profiles?.email || '',
    full_name: m.profiles?.full_name || null,
    role: 'member',
    is_admin: false,
    added_at: m.created_at,
  }));

  return members;
}

export async function markConversationRead(conversationId: string) {
  const { data, error } = await supabase
    .from("conversations")
    .update({ unread: 0 })
    .eq("id", conversationId)
    .select("id")
    .single();
  throwOnError(error);
  return data;
}

export async function loadUserConversations(userId: string): Promise<any[]> {
  const { data, error } = await supabase
    .from("conversation_members")
    .select(`
      conversation_id,
      conversations (
        id,
        title,
        is_dm,
        is_admin_only,
        created_by,
        updated_at
      )
    `)
    .eq("user_id", userId)
    .order("conversations(updated_at)", { ascending: false });
  throwOnError(error);

  return (data || []).map((m: any) => m.conversations).filter(Boolean);
}
