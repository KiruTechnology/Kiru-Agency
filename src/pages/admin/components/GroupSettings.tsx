/**
 * GroupSettings.tsx
 *
 * Settings panel for group conversations:
 * - Edit group name (creator or admin only)
 * - Toggle "Admin only can send messages" (creator or admin only)
 * - View and manage members (add/remove, creator or admin only)
 *
 * Shows an indicator when admin-only mode is active.
 *
 * PROPS:
 * - conversation: The conversation object
 * - members: Current group members
 * - userId: Current user ID
 * - userRole: Current user role
 * - onUpdateName: Callback to update group name
 * - onToggleAdminOnly: Callback to toggle admin-only mode
 * - onAddMember: Callback to add a member
 * - onRemoveMember: Callback to remove a member
 * - onClose: Callback to close settings
 * - loading: Whether an action is in progress
 */

import { useState } from 'react';
import { X, UserPlus, UserMinus, ShieldCheck, Edit2, Users } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button, Input, Label, Badge, Switch } from '@/components/ui';
import { GroupMemberSelector } from './GroupMemberSelector';

interface GroupSettingsProps {
  open: boolean;
  conversation: {
    id: string;
    title: string;
    is_dm: boolean;
    is_admin_only: boolean;
    created_by: string;
  };
  members: any[];
  userId: string;
  userRole: string;
  onUpdateName: (newName: string) => void;
  onToggleAdminOnly: (enabled: boolean, conversationId?: string) => void;
  onAddMember: (userId: string) => void;
  onRemoveMember: (userId: string) => void;
  onClose: () => void;
  loading?: boolean;
}

export function GroupSettings({
  open,
  conversation,
  members,
  userId,
  userRole,
  onUpdateName,
  onToggleAdminOnly,
  onAddMember,
  onRemoveMember,
  onClose,
  loading = false,
}: GroupSettingsProps) {
  const [groupName, setGroupName] = useState(
    conversation.title === 'Direct Message' && !conversation.is_dm
      ? 'Group Conversation'
      : conversation.title,
  );
  const [newMemberId, setNewMemberId] = useState('');

  const isCreator = conversation.created_by === userId;
  const isAdmin = userRole === 'admin';
  const canManage = isCreator || isAdmin;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Group Settings</DialogTitle>
          <DialogDescription>Manage group members and settings.</DialogDescription>
        </DialogHeader>
        <div className="p-6 space-y-5">
          {/* Group Name */}
          {!conversation.is_dm && (
            <div className="space-y-2">
              <Label className="text-xs font-medium text-muted-foreground">Group Name</Label>
              <Input
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                disabled={loading || !canManage}
                placeholder="Group name"
              />
              {!canManage && (
                <p className="text-xs text-muted-foreground">
                  Only the group creator or admin can rename this group.
                </p>
              )}
            </div>
          )}

          {/* Admin Only Toggle */}
          {!conversation.is_dm && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <Label className="text-xs font-medium text-muted-foreground">
                    Admin Only Messages
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Only admins can send messages in this group.
                  </p>
                </div>
                <Switch
                  checked={conversation.is_admin_only}
                  onCheckedChange={(checked) => {
                    onToggleAdminOnly(checked);
                  }}
                  disabled={loading || !canManage}
                />
              </div>
              {!canManage && (
                <p className="text-xs text-muted-foreground">
                  Only the group creator or admin can change this setting.
                </p>
              )}
            </div>
          )}

          {/* Admin Only Badge */}
          {conversation.is_admin_only && !conversation.is_dm && (
            <Badge
              variant="outline"
              className="text-xs bg-gold/10 text-gold-deep border-gold/20 flex items-center gap-1.5"
            >
              <ShieldCheck className="h-3 w-3" />
              Admin-only messaging active
            </Badge>
          )}

          {/* Member Management */}
          <div className="space-y-2">
            <Label className="text-xs font-medium text-muted-foreground">
              Members ({members.length})
            </Label>
            <div className="space-y-1">
              {members.map((member) => (
                <div
                  key={member.user_id}
                  className="flex items-center justify-between gap-3 px-3 py-2 rounded-lg bg-muted/30"
                >
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-muted font-semibold text-xs">
                      {member.full_name
                        ?.split(' ')
                        .map((n: string) => n[0])
                        .join('')
                        .toUpperCase() || member.email[0].toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-primary-foreground truncate">
                        {member.full_name || member.email}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">{member.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    {member.is_admin && (
                      <Badge variant="secondary" className="text-xs">
                        Admin
                      </Badge>
                    )}
                    {canManage &&
                      member.user_id !== userId &&
                      member.user_id !== conversation.created_by && (
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          onClick={() => onRemoveMember(member.user_id)}
                          disabled={loading}
                          className="h-7 w-7 p-0"
                          aria-label={`Remove ${member.full_name || member.email}`}
                        >
                          <UserMinus className="h-3 w-3" />
                        </Button>
                      )}
                  </div>
                </div>
              ))}
              {canManage && (
                <div className="pt-2">
                  <GroupMemberSelector
                    users={members.map((m) => ({
                      user_id: m.user_id,
                      email: m.email,
                      full_name: m.full_name,
                      role: m.role,
                    }))}
                    selectedIds={[]}
                    onSelectionChange={(ids) => {
                      if (ids.length > 0) {
                        onAddMember(ids[0]);
                        setNewMemberId('');
                      }
                    }}
                    disabled={loading || !canManage}
                  />
                </div>
              )}
              {!canManage && (
                <p className="text-xs text-muted-foreground">
                  Only the group creator or admin can manage members.
                </p>
              )}
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
            Done
          </Button>
          {!conversation.is_dm && canManage && (
            <Button
              type="button"
              onClick={() => {
                onUpdateName(groupName);
                onClose();
              }}
              disabled={loading || groupName === conversation.title}
              className="bg-gold text-navy-deep hover:bg-gold-deep"
            >
              Save Changes
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
