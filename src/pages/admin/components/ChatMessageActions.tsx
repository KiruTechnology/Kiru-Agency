/**
 * ChatMessageActions.tsx - "..." menu for a single chat message
 *
 * Suggested location: src/pages/admin/components/ChatMessageActions.tsx
 *
 * ============================================================================
 * PERMISSION RULES (single source of truth: getMessagePermissions)
 * ============================================================================
 * | Message                                   | Edit | Delete |
 * |-------------------------------------------|------|--------|
 * | Your own message (DM or group)            |  yes |  yes   |
 * | Someone else's message in a GROUP, admin  |  no  |  yes   |
 * | Someone else's message in a GROUP, other  |  no  |  no    |
 * | Someone else's message in a DM (anyone)   |  no  |  no    |
 *
 * If the viewer may do neither, NOTHING is rendered (no empty "..." button).
 *
 * NOTE: hiding buttons is UX only. The backend / RLS must enforce the same rules.
 *
 * Built on @radix-ui/react-dropdown-menu (portaled, so it is never clipped by the
 * chat panel's overflow-hidden) and the project's Dialog for delete confirmation.
 */

import { useState } from 'react';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { MoreHorizontal, Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

// ============================================================================
// PERMISSIONS
// ============================================================================

export type MessagePermissionInput = {
  /** True when the message was written by the current user. */
  mine?: boolean;
  /** Author's user id (used as a fallback to `mine`). */
  authorUserId?: string | null;
  userId: string;
  userRole: string;
  conversationIsDm: boolean;
};

export function getMessagePermissions({
  mine,
  authorUserId,
  userId,
  userRole,
  conversationIsDm,
}: MessagePermissionInput): { canEdit: boolean; canDelete: boolean } {
  const isOwner = !!mine || (!!authorUserId && authorUserId === userId);
  const isAdmin = userRole === 'admin';

  return {
    // Only the author may edit - admins included, DM or group.
    canEdit: isOwner,
    // Author may delete; admins may additionally delete in groups (never in DMs).
    canDelete: isOwner || (isAdmin && !conversationIsDm),
  };
}

// ============================================================================
// COMPONENT
// ============================================================================

export type ChatMessageActionsProps = MessagePermissionInput & {
  messageId: string;
  /** Current message text, handed to onEdit so the edit dialog can pre-fill. */
  body: string;
  onEdit: (messageId: string, currentBody: string) => void;
  onDelete: (messageId: string) => Promise<void> | void;
  className?: string;
};

export function ChatMessageActions({
  messageId,
  body,
  mine,
  authorUserId,
  userId,
  userRole,
  conversationIsDm,
  onEdit,
  onDelete,
  className = '',
}: ChatMessageActionsProps) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const { canEdit, canDelete } = getMessagePermissions({
    mine,
    authorUserId,
    userId,
    userRole,
    conversationIsDm,
  });

  // Nothing allowed -> nothing rendered.
  if (!canEdit && !canDelete) return null;

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await onDelete(messageId);
      setConfirmOpen(false);
    } catch {
      // Parent shows the error toast; keep the dialog open so the user can retry.
    } finally {
      setDeleting(false);
    }
  };

  const itemClass =
    'flex cursor-pointer select-none items-center gap-2 px-2.5 py-2 text-xs outline-none data-[highlighted]:bg-muted';

  return (
    <>
      {/* modal={false} avoids Radix's focus/pointer-events clash when the menu opens a dialog */}
      <DropdownMenu.Root modal={false}>
        <DropdownMenu.Trigger asChild>
          <button
            type="button"
            aria-label="Message actions"
            className={`grid h-6 w-6 shrink-0 place-items-center rounded text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring data-[state=open]:bg-muted data-[state=open]:text-foreground ${className}`}
          >
            <MoreHorizontal className="h-4 w-4" />
          </button>
        </DropdownMenu.Trigger>

        <DropdownMenu.Portal>
          <DropdownMenu.Content
            side="bottom"
            align={mine ? 'end' : 'start'}
            sideOffset={4}
            collisionPadding={8}
            className="z-[100] min-w-[9rem] overflow-hidden border border-border bg-card p-1 text-foreground shadow-lg"
          >
            {canEdit && (
              <DropdownMenu.Item className={itemClass} onSelect={() => onEdit(messageId, body)}>
                <Pencil className="h-3.5 w-3.5" />
                Edit message
              </DropdownMenu.Item>
            )}
            {canDelete && (
              <DropdownMenu.Item
                className={`${itemClass} text-red-600 data-[highlighted]:bg-red-50 dark:text-red-400 dark:data-[highlighted]:bg-red-950/40`}
                onSelect={() => setConfirmOpen(true)}
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete message
              </DropdownMenu.Item>
            )}
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>

      {/* Delete confirmation */}
      <Dialog open={confirmOpen} onOpenChange={(open) => !deleting && setConfirmOpen(open)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Delete this message?</DialogTitle>
            <DialogDescription>
              This removes the message for everyone in the conversation and can't be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex flex-col gap-2 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => setConfirmOpen(false)}
              disabled={deleting}
            >
              Cancel
            </Button>
            <Button
              type="button"
              className="bg-red-600 text-white hover:bg-red-700"
              onClick={confirmDelete}
              disabled={deleting}
            >
              {deleting ? 'Deleting…' : 'Delete'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
