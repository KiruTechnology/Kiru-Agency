/**
 * ChatView.tsx - Team Chat with Group/DM Support
 *
 * *** MOCK / PREVIEW VERSION ***
 * - Local in-memory mock conversations, messages, users and handlers: render as <ChatView />
 * - The real permission rules are LIVE here. Use the "Mock viewer" bar at the top to switch
 *   between admin / manager / staff and see exactly what each role can do.
 *
 * ============================================================================
 * OVERVIEW
 * ============================================================================
 * Team chat component for the Kiru Admin workspace. Supports:
 * - Direct Messages (DM) between two users
 * - Group conversations with multiple members
 * - Member management (add/remove by group creator or admin)
 * - Message editing (message owner only - DM or group)
 * - Message deletion (owner; admins may also delete messages in GROUPS, never in DMs)
 * - Admin-only send restriction (group creator or admin can toggle)
 * - Admin is automatically added to all groups
 * - Admins cannot see DMs they are not part of
 *
 * ============================================================================
 * PROPS
 * ============================================================================
 * - conversations: All conversations the user is a member of
 * - onSendMessage: Send a message to a conversation
 * - onCreateConversation: Create a basic conversation (legacy)
 * - canCreate: Whether user can create conversations
 * - search: Search filter for conversations
 * - userId: Current user ID
 * - userRole: Current user role (admin/manager/staff)
 * - workspaceUsers: All workspace users for member selection
 * - onCreateGroup: Create a group conversation with members
 * - onCreateDm: Create a direct message with a user
 * - onEditMessage: Edit a message's body
 * - onDeleteMessage: Delete a message
 * - onToggleAdminOnly: Toggle admin-only send mode
 * - onAddMember: Add a member to a group
 * - onRemoveMember: Remove a member from a group
 * - onLoadMembers: Load members for a selected conversation
 */

import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
  Plus,
  Send,
  MessageCircle,
  Users,
  ShieldCheck,
  Edit2,
  Trash2,
  UserPlus,
  Search,
  X,
  CheckCircle2,
  RefreshCw,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Tooltip, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@radix-ui/react-dropdown-menu';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { EmptyState, PersonAvatar } from '@/pages/admin/components/ui';
import {
  EditMessageDialog,
  GroupSettings,
  GroupMemberSelector,
  FormField,
} from '@/pages/admin/components';
import { ChatMessageActions } from '@/pages/admin/components/ChatMessageActions';

// ============================================================================
// MOCK DATA
// ============================================================================
// NOTE: shapes are inferred from how this file reads the data. The member shape
// ({ user_id, email, full_name, role }) is an assumption for <GroupSettings>;
// DMs carry `participant_ids` (used by canUserSeeConversation).

const MOCK_USER_ID = 'u-1';

const MOCK_WORKSPACE_USERS = [
  { user_id: 'u-1', email: 'alex.kimani@example.test', full_name: 'Alex Kimani', role: 'admin' },
  {
    user_id: 'u-2',
    email: 'amina.hassan@example.test',
    full_name: 'Amina Hassan',
    role: 'manager',
  },
  { user_id: 'u-3', email: 'brian.otieno@example.test', full_name: 'Brian Otieno', role: 'staff' },
  {
    user_id: 'u-4',
    email: 'grace.wanjiru@example.test',
    full_name: 'Grace Wanjiru',
    role: 'staff',
  },
  { user_id: 'u-5', email: 'kevin.mutua@example.test', full_name: 'Kevin Mutua', role: 'staff' },
];

const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');

const nowLabel = () =>
  new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });

function mockMessage(
  id: string,
  authorUserId: string,
  text: string,
  time: string,
  extra: Record<string, unknown> = {},
) {
  const user = MOCK_WORKSPACE_USERS.find((u) => u.user_id === authorUserId);
  const name = user?.full_name ?? 'Unknown';
  return {
    id,
    author: name,
    author_user_id: authorUserId,
    initials: initialsOf(name),
    time,
    text,
    mine: false, // recomputed per viewer in viewConversationFor
    edited_at: null as string | null,
    ...extra,
  };
}

/** Per-viewer projection: marks `mine` and names DMs after the *other* person. */
function viewConversationFor(conversation: any, viewerId: string) {
  const next = {
    ...conversation,
    messages: conversation.messages.map((m: any) => ({
      ...m,
      mine: m.author_user_id === viewerId,
    })),
  };
  if (conversation.is_dm) {
    const otherId = conversation.participant_ids.find((id: string) => id !== viewerId);
    const other = MOCK_WORKSPACE_USERS.find((u) => u.user_id === otherId);
    const name = other?.full_name ?? 'Direct message';
    next.title = name;
    next.initials = initialsOf(name);
  }
  return next;
}

const MOCK_CONVERSATIONS: any[] = [
  {
    id: 'c-1',
    title: 'Engineering',
    subtitle: 'Sprint planning & releases',
    initials: 'EN',
    is_dm: false,
    is_admin_only: false,
    created_by: 'u-1',
    unread: 3,
    messages: [
      mockMessage('m-1', 'u-2', 'Morning team, sprint planning is at 10:00 today.', '08:42'),
      mockMessage('m-2', 'u-1', 'Thanks Amina. I will bring the updated backlog.', '08:45'),
      mockMessage('m-3', 'u-3', 'The auth refactor PR is ready for review.', '09:02'),
      mockMessage('m-4', 'u-1', 'On it. Give me twenty minutes.', '09:05'),
      mockMessage('m-5', 'u-4', 'Staging deploy finished, all checks green.', '09:31'),
      mockMessage('m-6', 'u-5', 'Nice. I will smoke test the checkout flow now.', '09:34', {
        edited_at: '2026-12-19T09:36:00Z',
      }),
      mockMessage(
        'm-6b',
        'u-3',
        'Found a flaky test in the payments suite, looking into it.',
        '09:50',
      ),
      mockMessage('m-6c', 'u-2', 'Please add it to the board so we do not lose track.', '09:52'),
      mockMessage('m-6d', 'u-1', 'Agreed. Brian, can you own that one?', '09:55'),
      mockMessage('m-6e', 'u-3', 'Yes, I will have a fix by end of day.', '09:57'),
      mockMessage('m-6f', 'u-4', 'I can pair with you after lunch if that helps.', '10:03'),
      mockMessage('m-6g', 'u-3', 'That would be great, thanks Grace.', '10:04'),
    ],
  },
  {
    id: 'c-2',
    title: 'Announcements',
    subtitle: 'Company-wide updates',
    initials: 'AN',
    is_dm: false,
    is_admin_only: true,
    created_by: 'u-2',
    unread: 0,
    messages: [
      mockMessage('m-7', 'u-2', 'Reminder: the office closes at noon this Friday.', 'Mon 14:10'),
      mockMessage('m-8', 'u-1', 'Q4 planning doc is now in the shared drive.', 'Tue 09:00', {
        edited_at: '2026-12-15T09:05:00Z',
      }),
      mockMessage('m-9', 'u-2', 'Welcome Kevin to the team!', 'Wed 11:20'),
    ],
  },
  {
    id: 'c-3',
    title: '',
    subtitle: 'Direct message',
    initials: '',
    is_dm: true,
    is_admin_only: false,
    created_by: 'u-2',
    participant_ids: ['u-1', 'u-2'],
    unread: 1,
    messages: [
      mockMessage('m-10', 'u-2', 'Do you have a minute to talk about the roadmap?', '13:10'),
      mockMessage('m-11', 'u-1', 'Sure, give me five minutes to wrap up.', '13:12'),
      mockMessage('m-12', 'u-2', 'No rush. Ping me when you are free.', '13:13'),
    ],
  },
  {
    id: 'c-4',
    title: '',
    subtitle: 'Direct message',
    initials: '',
    is_dm: true,
    is_admin_only: false,
    created_by: 'u-3',
    participant_ids: ['u-1', 'u-3'],
    unread: 0,
    messages: [
      mockMessage('m-13', 'u-1', 'Can you share the API docs link?', 'Yesterday'),
      mockMessage('m-14', 'u-3', 'Here you go: https://docs.example.test/api', 'Yesterday'),
    ],
  },
  {
    id: 'c-7',
    title: '',
    subtitle: 'Direct message',
    initials: '',
    is_dm: true,
    is_admin_only: false,
    created_by: 'u-3',
    // Brian <-> Grace only: the admin (Alex) must NOT see this one
    participant_ids: ['u-3', 'u-4'],
    unread: 0,
    messages: [
      mockMessage('m-20', 'u-3', 'Private: are you free to pair this afternoon?', '11:02'),
      mockMessage('m-21', 'u-4', 'Yes, after standup works.', '11:05'),
    ],
  },
  {
    id: 'c-5',
    title: 'Design Review',
    subtitle: 'UI feedback & mockups',
    initials: 'DR',
    is_dm: false,
    is_admin_only: false,
    created_by: 'u-4',
    unread: 0,
    messages: [
      mockMessage('m-15', 'u-4', 'Uploaded the new dashboard mockups to Figma.', '10:15'),
      mockMessage('m-16', 'u-3', 'Love the spacing. Could the sidebar be a bit narrower?', '10:22'),
      mockMessage('m-17', 'u-4', 'Good call, will tweak and re-share.', '10:25'),
      mockMessage('m-18', 'u-1', 'Looks great overall. Approved from my side.', '10:40'),
    ],
  },
  {
    id: 'c-6',
    title: 'Random',
    subtitle: 'Off-topic chatter',
    initials: 'RN',
    is_dm: false,
    is_admin_only: false,
    created_by: 'u-1',
    unread: 0,
    messages: [], // intentionally empty to preview the empty state
  },
  // Extra groups so the conversation list has to scroll
  ...Array.from({ length: 14 }, (_, i) => ({
    id: `c-g${i + 1}`,
    title: `Project Team ${i + 1}`,
    subtitle: 'Archived project channel',
    initials: `P${i + 1}`,
    is_dm: false,
    is_admin_only: false,
    created_by: 'u-2',
    unread: 0,
    messages: [
      mockMessage(`m-g${i + 1}`, 'u-2', `Kickoff notes for project ${i + 1}.`, 'Last week'),
    ],
  })),
];

const MOCK_MEMBERS: Record<string, any[]> = {
  'c-1': MOCK_WORKSPACE_USERS,
  'c-2': MOCK_WORKSPACE_USERS,
  'c-5': MOCK_WORKSPACE_USERS.filter((u) => ['u-1', 'u-3', 'u-4'].includes(u.user_id)),
  'c-6': MOCK_WORKSPACE_USERS.filter((u) => ['u-1', 'u-2'].includes(u.user_id)),
};

/**
 * Defensive DM privacy guard (the backend / RLS is the real enforcement).
 * A DM is only shown to the two people in it - admins included.
 * Uses participant ids when the conversation carries them; if it carries none we
 * cannot tell, so we trust the backend's filtering and show it.
 */
function canUserSeeConversation(conversation: any, userId: string): boolean {
  if (!conversation?.is_dm) return true;
  const ids: unknown =
    conversation.participant_ids ??
    conversation.member_ids ??
    (Array.isArray(conversation.members)
      ? conversation.members.map((m: any) => m.user_id)
      : undefined);
  if (!Array.isArray(ids) || ids.length === 0) return true;
  return ids.includes(userId);
}

type ChatViewProps = {
  conversations: any[];
  onSendMessage: (conversationId: string, text: string) => Promise<void>;
  onCreateConversation: (title: string) => Promise<string>;
  canCreate: boolean;
  search: string;
  userId: string;
  userRole: string;
  workspaceUsers: { user_id: string; email: string; full_name: string | null; role: string }[];
  selectedGroupMembers: any[];
  onCreateGroup: (title: string, memberIds: string[]) => Promise<string>;
  onCreateDm: (otherUserId: string) => Promise<string>;
  onEditMessage: (messageId: string, newBody: string) => Promise<void>;
  onDeleteMessage: (messageId: string) => Promise<void>;
  onToggleAdminOnly: (enabled: boolean, conversationId?: string) => Promise<void>;
  onAddMember: (conversationId: string, userId: string) => Promise<void>;
  onRemoveMember: (conversationId: string, userId: string) => Promise<void>;
  onLoadMembers: (conversationId: string) => Promise<void>;
};

// MOCK: every prop is optional and ignored, so this renders standalone: <ChatView />
export function ChatViewer(_props: Partial<ChatViewProps> = {}) {
  /* ORIGINAL PROPS DESTRUCTURING - restore this (and delete the MOCK block below) to use real data
  const {
    conversations,
    onSendMessage,
    onCreateConversation,
    canCreate,
    search,
    userId,
    userRole,
    workspaceUsers,
    selectedGroupMembers,
    onCreateGroup,
    onCreateDm,
    onEditMessage,
    onDeleteMessage,
    onToggleAdminOnly,
    onAddMember,
    onRemoveMember,
    onLoadMembers,
  } = props;
  */

  // ========================================================================
  // MOCK STATE & HANDLERS (local, in-memory - everything is interactive)
  // ========================================================================
  const [viewerId, setViewerId] = useState(MOCK_USER_ID);
  const userId = viewerId;
  const userRole = MOCK_WORKSPACE_USERS.find((u) => u.user_id === viewerId)?.role ?? 'staff';
  const canCreate = true;
  const search = '';
  const workspaceUsers = MOCK_WORKSPACE_USERS;

  const [rawConversations, setConversations] = useState<any[]>(MOCK_CONVERSATIONS);
  // Per-viewer view of the data: `mine` flags and DM titles depend on who is looking
  const conversations = useMemo(
    () => rawConversations.map((c) => viewConversationFor(c, viewerId)),
    [rawConversations, viewerId],
  );
  const [membersByConversation, setMembersByConversation] =
    useState<Record<string, any[]>>(MOCK_MEMBERS);

  // ========================================================================
  // CONVERSATION STATE
  // ========================================================================
  const [selectedId, setSelectedId] = useState(MOCK_CONVERSATIONS[0]?.id ?? '');
  const selectedGroupMembers = membersByConversation[selectedId] ?? [];

  const updateConversation = (id: string, patch: (c: any) => any) =>
    setConversations((prev) => prev.map((c) => (c.id === id ? patch(c) : c)));

  const onSendMessage = async (conversationId: string, text: string) => {
    updateConversation(conversationId, (c) => ({
      ...c,
      messages: [...c.messages, mockMessage(`m-${Date.now()}`, userId, text, nowLabel())],
    }));
  };
  const onCreateConversation = async (title: string) => {
    const id = `c-${Date.now()}`;
    setConversations((prev) => [
      ...prev,
      {
        id,
        title,
        subtitle: 'New conversation',
        initials: initialsOf(title),
        is_dm: false,
        is_admin_only: false,
        created_by: userId,
        unread: 0,
        messages: [],
      },
    ]);
    return id;
  };
  const onCreateGroup = async (title: string, memberIds: string[]) => {
    const id = await onCreateConversation(title);
    setMembersByConversation((prev) => ({
      ...prev,
      [id]: MOCK_WORKSPACE_USERS.filter(
        (u) => u.user_id === userId || memberIds.includes(u.user_id),
      ),
    }));
    setSelectedId(id);
    return id;
  };
  const onCreateDm = async (otherUserId: string) => {
    const existing = rawConversations.find(
      (c) =>
        c.is_dm && c.participant_ids.includes(userId) && c.participant_ids.includes(otherUserId),
    );
    if (existing) {
      setSelectedId(existing.id);
      return existing.id;
    }
    const id = `c-${Date.now()}`;
    setConversations((prev) => [
      ...prev,
      {
        id,
        title: '',
        subtitle: 'Direct message',
        initials: '',
        is_dm: true,
        is_admin_only: false,
        created_by: userId,
        participant_ids: [userId, otherUserId],
        unread: 0,
        messages: [],
      },
    ]);
    setSelectedId(id);
    return id;
  };
  const onEditMessage = async (messageId: string, newBody: string) => {
    setConversations((prev) =>
      prev.map((c) => ({
        ...c,
        messages: c.messages.map((m: any) =>
          m.id === messageId ? { ...m, text: newBody, edited_at: new Date().toISOString() } : m,
        ),
      })),
    );
  };
  const onDeleteMessage = async (messageId: string) => {
    setConversations((prev) =>
      prev.map((c) => ({ ...c, messages: c.messages.filter((m: any) => m.id !== messageId) })),
    );
  };
  const onToggleAdminOnly = async (enabled: boolean, conversationId?: string) => {
    updateConversation(conversationId ?? selectedId, (c) => ({ ...c, is_admin_only: enabled }));
  };
  const onAddMember = async (conversationId: string, memberId: string) => {
    const user = MOCK_WORKSPACE_USERS.find((u) => u.user_id === memberId);
    if (!user) return;
    setMembersByConversation((prev) => ({
      ...prev,
      [conversationId]: [...(prev[conversationId] ?? []), user],
    }));
  };
  const onRemoveMember = async (conversationId: string, memberId: string) => {
    setMembersByConversation((prev) => ({
      ...prev,
      [conversationId]: (prev[conversationId] ?? []).filter((u) => u.user_id !== memberId),
    }));
  };
  // Stable no-op: nothing to reload in mock mode
  const onLoadMembers = useCallback(async (_conversationId: string) => {}, []);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const stickToBottomRef = useRef(true);
  const lastSeenRef = useRef<{ conversationId: string; lastMessageId: string | null }>({
    conversationId: '',
    lastMessageId: null,
  });

  // Keep the latest onLoadMembers in a ref so timers/effects don't restart every
  // time the parent passes a fresh function identity.
  const onLoadMembersRef = useRef(onLoadMembers);
  useEffect(() => {
    onLoadMembersRef.current = onLoadMembers;
  }, [onLoadMembers]);
  const loadMembersSafe = useCallback(async (conversationId: string) => {
    try {
      await onLoadMembersRef.current(conversationId);
    } catch {
      // Parent shows the error toast
    }
  }, []);

  // ========================================================================
  // COMPUTED STATE
  // ========================================================================
  // DMs the current user is not part of are never shown (even to admins)
  const accessibleConversations = useMemo(
    () => conversations.filter((conversation) => canUserSeeConversation(conversation, userId)),
    [conversations, userId],
  );
  const visibleConversations = accessibleConversations.filter((conversation) =>
    `${conversation.title} ${conversation.subtitle}`.toLowerCase().includes(search.toLowerCase()),
  );
  const selected =
    accessibleConversations.find((conversation) => conversation.id === selectedId) ??
    visibleConversations[0];
  const activeId: string = selected?.id ?? '';

  // Group the user can manage (creator or admin). DMs never have group settings.
  const canManageGroup = useMemo(() => {
    if (!selected) return false;
    const isCreator = selected.created_by === userId;
    const isAdmin = userRole === 'admin';
    return !selected.is_dm && (isCreator || isAdmin);
  }, [selected, userId, userRole]);

  // ========================================================================
  // AUTO-RELOAD STATE
  // ========================================================================
  const [autoReloadEnabled, setAutoReloadEnabled] = useState(true);
  const [reloading, setReloading] = useState(false);

  const reload = useCallback(async () => {
    if (!activeId) return;
    setReloading(true);
    try {
      await loadMembersSafe(activeId);
    } finally {
      setReloading(false);
    }
  }, [activeId, loadMembersSafe]);

  // One effect owns the timer: it exists only while auto-reload is on
  useEffect(() => {
    if (!autoReloadEnabled || !activeId) return;
    const timer = window.setInterval(() => {
      void reload();
    }, 7000);
    return () => window.clearInterval(timer);
  }, [autoReloadEnabled, activeId, reload]);

  const toggleAutoReload = () => {
    const next = !autoReloadEnabled;
    setAutoReloadEnabled(next);
    if (next) void reload();
  };

  // ========================================================================
  // DIALOG STATE
  // ========================================================================
  const [createGroupOpen, setCreateGroupOpen] = useState(false);
  const [createDmOpen, setCreateDmOpen] = useState(false);
  const [editMessageOpen, setEditMessageOpen] = useState(false);
  const [editMessageId, setEditMessageId] = useState('');
  const [editMessageBody, setEditMessageBody] = useState('');
  const [groupSettingsOpen, setGroupSettingsOpen] = useState(false);

  // ========================================================================
  // EDIT MESSAGE STATE
  // ========================================================================
  const [editLoading, setEditLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // ========================================================================
  // GROUP MEMBER SELECTION STATE
  // ========================================================================
  const [groupMembers, setGroupMembers] = useState<string[]>([]);
  const [dmUserId, setDmUserId] = useState('');

  // ========================================================================
  // EFFECTS
  // ========================================================================
  // Load members when the active conversation changes (groups only)
  useEffect(() => {
    if (activeId && !selected?.is_dm) {
      void loadMembersSafe(activeId);
    }
  }, [activeId, selected?.is_dm, loadMembersSafe]);

  // Scrolling: scroll the MESSAGE CONTAINER (never the page), and only
  //  - when switching conversation, or
  //  - when a new message arrives and the user is already near the bottom
  //    (or the new message is their own).
  const scrollToBottom = useCallback((behavior: ScrollBehavior = 'auto') => {
    const el = messagesContainerRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior });
  }, []);

  const handleMessagesScroll = () => {
    const el = messagesContainerRef.current;
    if (!el) return;
    stickToBottomRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
  };

  const lastMessage = selected?.messages?.[selected.messages.length - 1];
  const lastMessageId: string | null = lastMessage?.id ?? null;
  const lastMessageMine = !!lastMessage?.mine;

  useEffect(() => {
    const seen = lastSeenRef.current;
    const switched = seen.conversationId !== activeId;
    const hasNew = seen.lastMessageId !== lastMessageId;
    lastSeenRef.current = { conversationId: activeId, lastMessageId };
    if (switched) {
      stickToBottomRef.current = true;
      scrollToBottom('auto');
    } else if (hasNew && (stickToBottomRef.current || lastMessageMine)) {
      scrollToBottom('smooth');
    }
  }, [activeId, lastMessageId, lastMessageMine, scrollToBottom]);

  // ========================================================================
  // MESSAGE ACTIONS
  // ========================================================================
  const handleEditMessage = (messageId: string, currentBody: string) => {
    setEditMessageId(messageId);
    setEditMessageBody(currentBody);
    setEditMessageOpen(true);
  };

  const handleSaveEditedMessage = async (newBody: string) => {
    setEditLoading(true);
    try {
      await onEditMessage(editMessageId, newBody);
    } finally {
      setEditLoading(false);
      setEditMessageOpen(false);
    }
  };

  const handleDeleteMessage = async (messageId: string) => {
    setDeleteLoading(true);
    try {
      await onDeleteMessage(messageId);
    } finally {
      setDeleteLoading(false);
    }
  };

  // ========================================================================
  // GROUP CREATION
  // ========================================================================
  const handleCreateGroup = async () => {
    if (groupMembers.length === 0) return;
    try {
      await onCreateGroup('New Group', groupMembers);
      setCreateGroupOpen(false);
      setGroupMembers([]);
    } catch (caught) {
      // Error will be shown by parent toast
    }
  };

  const handleCreateDm = async () => {
    if (!dmUserId) return;
    try {
      await onCreateDm(dmUserId);
      setCreateDmOpen(false);
      setDmUserId('');
    } catch (caught) {
      // Error will be shown by parent toast
    }
  };

  // ========================================================================
  // SEND MESSAGE
  // ========================================================================
  const sendMessage = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text || !selected || sending) return;
    setDraft('');
    stickToBottomRef.current = true;
    setSending(true);
    try {
      await onSendMessage(selected.id, text);
    } catch (caught) {
      // Error handled by parent
    } finally {
      setSending(false);
    }
  };

  // ========================================================================
  // RENDER
  // ========================================================================
  return (
    <div className="space-y-5">
      {/* MOCK ONLY: switch who is looking, to verify the permission rules */}
      <div className="flex flex-wrap items-center gap-2 border border-dashed border-border bg-muted/40 px-3 py-2 text-xs">
        <span className="font-medium">Mock viewer:</span>
        <select
          aria-label="Mock viewer"
          value={viewerId}
          onChange={(event) => setViewerId(event.target.value)}
          className="h-8 border border-border bg-card px-2 text-xs"
        >
          {MOCK_WORKSPACE_USERS.map((u) => (
            <option key={u.user_id} value={u.user_id}>
              {u.full_name} ({u.role})
            </option>
          ))}
        </select>
        <span className="text-muted-foreground">
          Admins never see DMs they are not part of; only message owners can edit.
        </span>
      </div>
      <div>
        <h1 className="font-display text-3xl font-semibold">Team chat</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Keep decisions close to the people doing the work.
        </p>
      </div>
      <section className="grid h-[620px] grid-rows-[auto_minmax(0,1fr)] overflow-hidden border border-border bg-card lg:grid-cols-[280px_minmax(0,1fr)] lg:grid-rows-[minmax(0,1fr)]">
        {/* ========================================================================
            CONVERSATION LIST (LEFT SIDEBAR)
            ======================================================================== */}
        <aside className="flex h-full min-h-0 flex-col border-b border-border lg:border-b-0 lg:border-r">
          <div className="relative z-20 flex shrink-0 items-center justify-between border-b border-border bg-card px-4 py-4">
            <div>
              <h2 className="font-medium">Conversations</h2>
              <p className="mt-1 text-[11px] text-muted-foreground">
                {accessibleConversations.length} saved threads
              </p>
            </div>
            <div className="flex gap-1">
              {canCreate && (
                <>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => setCreateGroupOpen(true)}
                        aria-label="Start a group conversation"
                      >
                        <Users className="h-4 w-4" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent side="bottom" className="z-[100]">
                      Create Group
                    </TooltipContent>
                  </Tooltip>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => setCreateDmOpen(true)}
                        aria-label="Start a direct message"
                      >
                        <UserPlus className="h-4 w-4" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent side="bottom" className="z-[100]">
                      Start DM
                    </TooltipContent>
                  </Tooltip>
                </>
              )}
            </div>
          </div>
          <div className="flex min-h-0 flex-1 gap-2 overflow-x-auto overflow-y-hidden p-2 lg:block lg:space-y-1 lg:overflow-x-hidden lg:overflow-y-auto">
            {visibleConversations.map((conversation) => {
              const isDm = conversation.is_dm;
              const isAdminOnly = conversation.is_admin_only;
              const isCreator = conversation.created_by === userId;
              const isAdmin = userRole === 'admin';
              const canManage = !isDm && (isCreator || isAdmin);

              return (
                <Button
                  key={conversation.id}
                  type="button"
                  variant="ghost"
                  onClick={() => setSelectedId(conversation.id)}
                  aria-pressed={selected?.id === conversation.id}
                  className={`h-auto min-w-[210px] shrink-0 justify-start gap-3 whitespace-normal px-3 py-3 text-left lg:w-full ${selected?.id === conversation.id ? 'bg-muted' : 'hover:bg-muted/60'}`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`grid h-10 w-10 shrink-0 place-items-center text-xs font-semibold ${isAdminOnly ? 'bg-gold/20 text-gold-deep' : 'bg-primary/10 text-primary'}`}
                    >
                      {conversation.initials}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-xs font-medium">
                        {conversation.title}
                      </span>
                      <span className="mt-1 block truncate text-[10px] font-normal text-muted-foreground">
                        {conversation.subtitle}
                      </span>
                    </span>
                    {!isDm && (
                      <span className="ml-auto flex items-center gap-1">
                        {isAdminOnly && (
                          <Badge
                            variant="outline"
                            className="text-[10px] text-gold-deep border-gold/20 bg-gold/10 flex items-center gap-1"
                          >
                            <ShieldCheck className="h-2.5 w-2.5" />
                            Admin Only
                          </Badge>
                        )}
                        {canManage && (
                          <span
                            role="button"
                            tabIndex={0}
                            className="grid h-6 w-6 place-items-center text-muted-foreground hover:text-gold"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedId(conversation.id);
                              setGroupSettingsOpen(true);
                            }}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                e.stopPropagation();
                                setSelectedId(conversation.id);
                                setGroupSettingsOpen(true);
                              }
                            }}
                            aria-label="Group settings"
                          >
                            <Edit2 className="h-3 w-3" />
                          </span>
                        )}
                      </span>
                    )}
                    {conversation.unread ? (
                      <span className="grid h-5 min-w-5 place-items-center rounded-full bg-gold px-1 text-[10px] font-semibold text-navy">
                        {conversation.unread}
                      </span>
                    ) : null}
                  </div>
                </Button>
              );
            })}
            {!visibleConversations.length && (
              <p className="px-3 py-6 text-xs text-muted-foreground">No conversations found.</p>
            )}
          </div>
        </aside>

        {/* ========================================================================
            CHAT PANEL (RIGHT)
            ======================================================================== */}
        {selected ? (
          <div className="flex h-full min-h-0 min-w-0 flex-col">
            {/* Fixed Header */}
            <div className="relative z-20 flex shrink-0 items-center justify-between gap-3 border-b border-border bg-card px-4 py-3.5 sm:px-5">
              <div className="flex min-w-0 items-center gap-3">
                <span
                  className={`grid h-9 w-9 shrink-0 place-items-center text-[10px] font-semibold ${selected.is_admin_only ? 'bg-gold/20 text-gold-deep' : 'bg-primary/10 text-primary'}`}
                >
                  {selected.initials}
                </span>
                <div className="min-w-0">
                  <h2 className="truncate text-sm font-semibold">{selected.title}</h2>
                  <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                    {selected.is_dm ? 'Direct Message' : 'Group conversation'}
                    {selected.is_admin_only && ' · Admin only'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className={`h-8 w-8 ${autoReloadEnabled ? 'text-primary' : 'text-muted-foreground'}`}
                      onClick={toggleAutoReload}
                      aria-pressed={autoReloadEnabled}
                      aria-label={autoReloadEnabled ? 'Disable auto-reload' : 'Enable auto-reload'}
                    >
                      <RefreshCw className={`h-4 w-4 ${reloading ? 'animate-spin' : ''}`} />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom" className="z-[100]">
                    {autoReloadEnabled ? 'Disable auto-reload (7s)' : 'Enable auto-reload (7s)'}
                  </TooltipContent>
                </Tooltip>
                {canManageGroup && (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => setGroupSettingsOpen(true)}
                        aria-label="Group settings"
                      >
                        <Users className="h-4 w-4" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent side="bottom" className="z-[100]">
                      Group Settings
                    </TooltipContent>
                  </Tooltip>
                )}
                <Badge variant="outline" className="hidden shrink-0 sm:inline-flex">
                  {selected.is_dm ? 'Direct Message' : 'Group'}
                </Badge>
              </div>
            </div>

            {/* Scrollable Message Area */}
            <div
              ref={messagesContainerRef}
              onScroll={handleMessagesScroll}
              className="min-h-0 flex-1 overflow-y-auto bg-muted/20 px-4 py-5 sm:px-6"
            >
              <div className="mx-auto mb-4 w-fit border border-border bg-card px-3 py-1.5 text-[10px] text-muted-foreground">
                Messages
              </div>
              <div className="flex flex-col space-y-2.5">
                {selected.messages.map((message: any) => (
                  <div
                    key={message.id}
                    className={`flex max-w-[90%] gap-2.5 sm:max-w-[80%] ${message.mine ? 'ml-auto flex-row-reverse' : ''}`}
                  >
                    {/* Avatar column: avatar on top, "..." actions directly underneath */}
                    <div className="flex shrink-0 flex-col items-center gap-1">
                      <PersonAvatar
                        name={message.author}
                        initials={message.initials}
                        size="sm"
                        tone={message.mine ? 'bg-primary text-primary-foreground' : undefined}
                      />
                      {/* Renders nothing when the user may neither edit nor delete this message */}
                      <ChatMessageActions
                        messageId={message.id}
                        authorUserId={message.author_user_id}
                        body={message.text}
                        mine={message.mine}
                        conversationIsDm={!!selected.is_dm}
                        userId={userId}
                        userRole={userRole}
                        onEdit={handleEditMessage}
                        onDelete={handleDeleteMessage}
                      />
                    </div>
                    <div className={`min-w-0 ${message.mine ? 'text-right' : ''}`}>
                      <div
                        className={`mb-1 flex items-baseline gap-2 text-[10px] ${message.mine ? 'justify-end' : ''}`}
                      >
                        <span className="font-medium">{message.author}</span>
                        <span className="text-muted-foreground">{message.time}</span>
                        {message.edited_at && (
                          <span className="text-[9px] text-muted-foreground">edited</span>
                        )}
                      </div>
                      <p
                        className={`break-words border px-3 py-2.5 text-left text-xs leading-relaxed ${message.mine ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card'}`}
                      >
                        {message.text}
                      </p>
                    </div>
                  </div>
                ))}
                {selected.messages.length === 0 && (
                  <div className="grid place-items-center py-16 text-sm text-muted-foreground">
                    No messages yet. Start the conversation!
                  </div>
                )}
              </div>
            </div>

            {/* Fixed Input Form at Bottom */}
            <form
              onSubmit={sendMessage}
              className="flex items-center gap-2 border-t border-border bg-card p-3 sm:p-4 shrink-0"
            >
              <Input
                aria-label="Write a message"
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                placeholder="Write a message…"
                className="h-10 flex-1"
                disabled={sending}
              />
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    type="submit"
                    size="icon"
                    className="h-10 w-10 shrink-0"
                    disabled={!draft.trim() || sending}
                    aria-label="Send message"
                  >
                    {sending ? (
                      <RefreshCw className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>{sending ? 'Sending…' : 'Send message'}</TooltipContent>
              </Tooltip>
            </form>
          </div>
        ) : (
          <div className="grid min-h-[360px] place-items-center text-sm text-muted-foreground">
            Choose a conversation to view messages.
          </div>
        )}
      </section>

      {/* ========================================================================
          CREATE GROUP DIALOG
          ======================================================================== */}
      <Dialog open={createGroupOpen} onOpenChange={setCreateGroupOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Create Group Conversation</DialogTitle>
            <DialogDescription>
              Select members for the new group. You will be added automatically.
            </DialogDescription>
          </DialogHeader>
          <div className="p-6 space-y-4">
            <GroupMemberSelector
              users={workspaceUsers}
              selectedIds={groupMembers}
              onSelectionChange={setGroupMembers}
              disabled={false}
              excludeSelf={true}
              currentUserId={userId}
            />
          </div>
          <DialogFooter className="flex flex-col gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setCreateGroupOpen(false)}
              className="w-full"
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="hero"
              className="w-full bg-gold text-navy-deep hover:bg-gold-deep"
              onClick={handleCreateGroup}
              disabled={groupMembers.length === 0}
            >
              {groupMembers.length === 0 ? 'Select members' : 'Create Group'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ========================================================================
          CREATE DM DIALOG
          ======================================================================== */}
      <Dialog open={createDmOpen} onOpenChange={setCreateDmOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Start Direct Message</DialogTitle>
            <DialogDescription>Select a user to start a private conversation.</DialogDescription>
          </DialogHeader>
          <div className="p-6 space-y-4">
            <FormField label="Select User">
              <Select value={dmUserId} onValueChange={setDmUserId} disabled={!canCreate}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a teammate" />
                </SelectTrigger>
                <SelectContent>
                  {workspaceUsers
                    .filter((u) => u.user_id !== userId)
                    .map((u) => (
                      <SelectItem key={u.user_id} value={u.user_id}>
                        {u.full_name || u.email} ({u.email})
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </FormField>
          </div>
          <DialogFooter className="flex flex-col gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setCreateDmOpen(false)}
              className="w-full"
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="hero"
              className="w-full bg-gold text-navy-deep hover:bg-gold-deep"
              onClick={handleCreateDm}
              disabled={!dmUserId || !canCreate}
            >
              {!dmUserId ? 'Select a user' : 'Create DM'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ========================================================================
          EDIT MESSAGE DIALOG
          ======================================================================== */}
      <EditMessageDialog
        open={editMessageOpen}
        messageId={editMessageId}
        currentBody={editMessageBody}
        onSave={handleSaveEditedMessage}
        onClose={() => setEditMessageOpen(false)}
        loading={editLoading}
      />

      {/* ========================================================================
          GROUP SETTINGS DIALOG
          ======================================================================== */}
      {selected && canManageGroup && (
        <GroupSettings
          open={groupSettingsOpen}
          onClose={() => setGroupSettingsOpen(false)}
          conversation={{
            id: selected.id,
            title: selected.title,
            is_dm: selected.is_dm,
            is_admin_only: selected.is_admin_only,
            created_by: selected.created_by,
          }}
          members={selectedGroupMembers}
          userId={userId}
          userRole={userRole}
          onUpdateName={(newName) => {
            // Group name update handled by parent via onToggleAdminOnly pattern
            // For now, just close
            setGroupSettingsOpen(false);
          }}
          onToggleAdminOnly={onToggleAdminOnly}
          onAddMember={(memberId: string) => onAddMember(selected.id, memberId)}
          onRemoveMember={(memberId: string) => onRemoveMember(selected.id, memberId)}
          loading={false}
        />
      )}
    </div>
  );
}
