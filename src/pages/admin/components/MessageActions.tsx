/**
 * MessageActions.tsx
 * 
 * Dropdown menu for message actions (Edit, Delete) shown on hover or click.
 * Respects permissions:
 * - Message owner can edit/delete their own messages
 * - Admin can edit any message, delete group messages only (not DMs)
 * 
 * PROPS:
 * - message: The message object
 * - conversationId: The conversation ID
 * - conversationIsDm: Whether the conversation is a DM
 * - userId: Current user ID
 * - userRole: Current user role
 * - onEdit: Callback when edit is selected (passes messageId, currentBody)
 * - onDelete: Callback when delete is selected (passes messageId)
 * - onClose: Callback to close the dropdown
 */

import { useState } from 'react';
import { MoreHorizontal, Edit2, Trash2, X } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@radix-ui/react-dropdown-menu';
import { Button } from '@/components/ui/button';

interface MessageActionsProps {
  message: {
    id: string;
    author_user_id: string;
    body: string;
    edited_at: string | null;
  };
  mine?: boolean;
  conversationId: string;
  conversationIsDm: boolean;
  userId: string;
  userRole: string;
  onEdit: (messageId: string, currentBody: string) => void;
  onDelete: (messageId: string) => void;
  onClose?: () => void;
}

const CAN_EDIT = (message: any, userId: string, userRole: string, mine?: boolean) => {
  const isOwner = mine ?? message.author_user_id === userId;
  const isAdmin = userRole === 'admin';
  return isOwner || isAdmin;
};

const CAN_DELETE = (message: any, conversationIsDm: boolean, userId: string, userRole: string, mine?: boolean) => {
  const isOwner = mine ?? message.author_user_id === userId;
  const isAdmin = userRole === 'admin';
  if (isOwner) return true;
  if (isAdmin && !conversationIsDm) return true; // Admin can delete group messages only
  return false;
};

export function MessageActions({
  message,
  mine,
  conversationId,
  conversationIsDm,
  userId,
  userRole,
  onEdit,
  onDelete,
  onClose,
}: MessageActionsProps) {
  const canEdit = CAN_EDIT(message, userId, userRole, mine);
  const canDelete = CAN_DELETE(message, conversationIsDm, userId, userRole, mine);

  // If no actions available, render nothing
  if (!canEdit && !canDelete) return null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity"
          aria-label="Message actions"
        >
          <MoreHorizontal className="h-4 w-4 text-muted-foreground" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {canEdit && (
          <DropdownMenuItem onSelect={() => {
            onEdit(message.id, message.body);
            onClose?.();
          }}>
            <Edit2 className="mr-2 h-4 w-4" />
            Edit Message
          </DropdownMenuItem>
        )}
        {canDelete && (
          <DropdownMenuItem
            onSelect={() => {
              onDelete(message.id);
              onClose?.();
            }}
            className="text-destructive"
          >
            <Trash2 className="mr-2 h-4 w-4" />
            Delete Message
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
