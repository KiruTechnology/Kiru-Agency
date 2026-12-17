-- 0007_group_chat_features.sql
-- Group chat, DM, member management, and message edit/delete

-- Add is_dm and is_admin_only to conversations
ALTER TABLE public.conversations
  ADD COLUMN IF NOT EXISTS is_dm boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS is_admin_only boolean NOT NULL DEFAULT false;

-- Index for quick DM lookups
CREATE INDEX IF NOT EXISTS idx_conversations_is_dm ON public.conversations(is_dm);
CREATE INDEX IF NOT EXISTS idx_conversations_created_by ON public.conversations(created_by);

-- Ensure RLS is enabled on conversations (already enabled in 0000)
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;

-- Policy: Users see conversations they are members of
-- Admins can see all GROUPS but NOT DMs they are not part of
DROP POLICY IF EXISTS "conversation_select_for_members_and_admins" ON public.conversations;
CREATE POLICY "conversation_select_for_members_and_admins"
  ON public.conversations
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.conversation_members cm
      WHERE cm.conversation_id = conversations.id
        AND cm.user_id = auth.uid()
    )
    OR (
      public.has_role(auth.uid(), 'admin'::public.app_role)
      AND conversations.is_dm = false
    )
  );

-- Policy: Only creators/admins can update conversation settings (is_admin_only, title)
DROP POLICY IF EXISTS "conversation_creator_or_admin_can_update" ON public.conversations;
CREATE POLICY "conversation_creator_or_admin_can_update"
  ON public.conversations
  FOR UPDATE
  TO authenticated
  USING (
    created_by = auth.uid()
    OR public.has_role(auth.uid(), 'admin'::public.app_role)
  )
  WITH CHECK (
    created_by = auth.uid()
    OR public.has_role(auth.uid(), 'admin'::public.app_role)
  );

-- Remove the old recursive FOR ALL policy if it was already applied
DROP POLICY IF EXISTS "group_creator_can_manage_members" ON public.conversation_members;

-- Policy: Members can see their own memberships; admins see all
-- NOTE: Intentionally does NOT reference conversations table to avoid
-- infinite recursion with conversations SELECT policy.
CREATE POLICY "conversation_members_select_for_members_and_admins"
  ON public.conversation_members
  FOR SELECT
  TO authenticated
  USING (
    user_id = auth.uid()
    OR public.has_role(auth.uid(), 'admin'::public.app_role)
  );

-- Policy: Group creators can add members to their groups; admins can add to any
CREATE POLICY "group_creator_can_insert_members"
  ON public.conversation_members
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.conversations c
      WHERE c.id = conversation_members.conversation_id
        AND c.created_by = auth.uid()
        AND c.is_dm = false
    )
    OR public.has_role(auth.uid(), 'admin'::public.app_role)
  );

-- Policy: Group creators can update memberships; admins can update any
CREATE POLICY "group_creator_can_update_members"
  ON public.conversation_members
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.conversations c
      WHERE c.id = conversation_members.conversation_id
        AND c.created_by = auth.uid()
        AND c.is_dm = false
    )
    OR public.has_role(auth.uid(), 'admin'::public.app_role)
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.conversations c
      WHERE c.id = conversation_members.conversation_id
        AND c.created_by = auth.uid()
        AND c.is_dm = false
    )
    OR public.has_role(auth.uid(), 'admin'::public.app_role)
  );

-- Policy: Group creators can remove members; admins can remove any
CREATE POLICY "group_creator_can_delete_members"
  ON public.conversation_members
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.conversations c
      WHERE c.id = conversation_members.conversation_id
        AND c.created_by = auth.uid()
        AND c.is_dm = false
    )
    OR public.has_role(auth.uid(), 'admin'::public.app_role)
  );

-- Policy: Message owners can edit/delete their own messages
-- Admins can edit any message, delete only group messages (not DMs)
DROP POLICY IF EXISTS "message_owner_or_admin_can_edit_delete" ON public.messages;
CREATE POLICY "message_owner_or_admin_can_edit_delete"
  ON public.messages
  FOR UPDATE
  TO authenticated
  USING (
    author_user_id = auth.uid()
    OR public.has_role(auth.uid(), 'admin'::public.app_role)
  )
  WITH CHECK (
    author_user_id = auth.uid()
    OR public.has_role(auth.uid(), 'admin'::public.app_role)
  );

DROP POLICY IF EXISTS "message_owner_or_admin_can_delete" ON public.messages;
CREATE POLICY "message_owner_or_admin_can_delete"
  ON public.messages
  FOR DELETE
  TO authenticated
  USING (
    author_user_id = auth.uid()
    OR (
      public.has_role(auth.uid(), 'admin'::public.app_role)
      AND EXISTS (
        SELECT 1 FROM public.conversations c
        WHERE c.id = messages.conversation_id
          AND c.is_dm = false
      )
    )
  );

-- Policy: Only send if conversation is not admin-only, OR user is admin/manager
DROP POLICY IF EXISTS "admin_only_send_restriction" ON public.messages;
CREATE POLICY "admin_only_send_restriction"
  ON public.messages
  FOR INSERT
  TO authenticated
  WITH CHECK (
    author_user_id = auth.uid()
    AND (
      NOT EXISTS (
        SELECT 1 FROM public.conversations c
        WHERE c.id = messages.conversation_id
          AND c.is_admin_only = true
      )
      OR public.has_role(auth.uid(), 'admin'::public.app_role)
      OR public.has_role(auth.uid(), 'manager'::public.app_role)
    )
  );

-- Auto-add admin to all new groups via trigger
CREATE OR REPLACE FUNCTION public.auto_add_admin_to_group()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public, pg_temp
AS $$
BEGIN
  IF NEW.is_dm = false THEN
    INSERT INTO public.conversation_members (conversation_id, user_id, added_by, created_at)
    VALUES (NEW.id, NEW.created_by, NEW.created_by, NOW())
    ON CONFLICT (conversation_id, user_id) DO NOTHING;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS auto_add_admin_to_group_trigger ON public.conversations;
CREATE TRIGGER auto_add_admin_to_group_trigger
  AFTER INSERT ON public.conversations
  FOR EACH ROW
  EXECUTE FUNCTION public.auto_add_admin_to_group();
