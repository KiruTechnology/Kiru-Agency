/**
 * GroupMemberSelector.tsx
 * 
 * Multi-select dropdown for choosing group chat members.
 * Used when creating a new group or adding members to an existing group.
 * 
 * PROPS:
 * - users: Array of workspace users to choose from
 * - selectedIds: Currently selected user IDs
 * - onSelectionChange: Callback when selection changes
 * - disabled: Whether the selector is disabled
 * - excludeSelf: Whether to exclude the current user (already in group)
 * - currentUserId: The current user's ID (used with excludeSelf)
 */

import { useState } from 'react';
import { User, Plus, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface GroupMemberSelectorProps {
  users: { user_id: string; email: string; full_name: string | null; role: string }[];
  selectedIds: string[];
  onSelectionChange: (ids: string[]) => void;
  disabled?: boolean;
  excludeSelf?: boolean;
  currentUserId?: string;
  maxMembers?: number;
}

export function GroupMemberSelector({
  users,
  selectedIds,
  onSelectionChange,
  disabled = false,
  excludeSelf = false,
  currentUserId,
  maxMembers,
}: GroupMemberSelectorProps) {
  const [search, setSearch] = useState('');

  const filteredUsers = users.filter((u) => {
    if (excludeSelf && u.user_id === currentUserId) return false;
    const term = search.toLowerCase();
    return u.email.toLowerCase().includes(term) ||
      (u.full_name && u.full_name.toLowerCase().includes(term));
  });

  const isSelected = (id: string) => selectedIds.includes(id);
  const toggleMember = (id: string) => {
    if (disabled) return;
    if (isSelected(id)) {
      onSelectionChange(selectedIds.filter((sid) => sid !== id));
    } else {
      if (maxMembers && selectedIds.length >= maxMembers) return;
      onSelectionChange([...selectedIds, id]);
    }
  };

  return (
    <div className="space-y-3">
      <div className="space-y-2">
        <Label className="text-xs font-medium text-muted-foreground">Select Members</Label>
        <Input
          placeholder="Search by name or email…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          disabled={disabled}
        />
      </div>

      <div className="max-h-60 overflow-y-auto border border-border rounded-lg p-3 bg-card">
        {filteredUsers.length === 0 ? (
          <div className="p-4 text-center text-xs text-muted-foreground">
            No members found.
          </div>
        ) : (
          filteredUsers.map((user) => {
            const selected = isSelected(user.user_id);
            return (
              <div
                key={user.user_id}
                onClick={() => toggleMember(user.user_id)}
                className={`flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg cursor-pointer transition-colors ${
                  selected
                    ? 'bg-gold/10 border border-gold/20'
                    : 'bg-card hover:bg-muted/50 border-transparent'
                }`}
              >
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-muted font-semibold text-xs">
                    {user.full_name?.split(' ').map((n: string) => n[0]).join('').toUpperCase() || user.email[0].toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-primary-foreground truncate">
                      {user.full_name || user.email}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">
                      {user.email} · {user.role}
                    </p>
                  </div>
                </div>
                <Badge
                  variant={selected ? 'secondary' : 'outline'}
                  className={`text-xs ${selected ? 'bg-gold text-navy-deep' : ''}`}
                >
                  {selected ? <CheckCircle2 className="h-3 w-3 mr-1" /> : ''}Select
                </Badge>
              </div>
            );
          })
        )}
      </div>

      {selectedIds.length > 0 && (
        <div className="flex items-center gap-2 px-3 py-2 bg-muted/30 rounded-lg">
          <span className="text-xs font-medium text-primary-foreground">
            {selectedIds.length} selected
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onSelectionChange([])}
            className="h-7 px-2"
          >
            Clear all
          </Button>
        </div>
      )}
    </div>
  );
}
