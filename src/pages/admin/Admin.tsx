import { useCallback, useEffect, useState } from 'react';
import { setPageMetadata } from '@/lib/metadata';
import { LogoMark } from '@/components/site/Logo';
import { Link } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Bell, Search } from 'lucide-react';
import {
  Navigation,
  MobileNavigation,
  Overview,
  ClientsView,
  ProjectsView,
  TeamView,
  TasksView,
  CalendarView,
  ChatView,
  VisitorsView,
  PendingClientsView,
  ReportsView,
  RevenueView,
  NotificationsDialog,
} from '@/pages/admin/components';
import {
  assignWorkspaceRole,
  changeWorkspaceRole,
  createProjectPayment,
  createWorkspaceActivity,
  createWorkspaceClient,
  createWorkspaceConversation,
  createDirectMessage,
  createGroupConversation,
  createWorkspaceProject,
  createWorkspaceRequirement,
  createWorkspaceTask,
  generateReport,
  linkWorkspaceClientAccount,
  markVisitorContacted,
  markConversationRead,
  listProfilesWithoutRole,
  loadAdminWorkspace,
  loadGroupMembers,
  loadProjectPayments,
  loadRevenueData,
  loadUserConversations,
  sendWorkspaceMessage,
  toggleAdminOnly,
  editMessage,
  deleteMessage,
  addGroupMember,
  removeGroupMember,
  getWorkspaceUsers,
  updateClientMeetingRequest,
  updateWorkspaceProjectProgress,
  updateWorkspaceTeamProfile,
  updateWorkspaceTaskStatus,
  workspaceErrorMessage,
} from '@/lib/workspaceData';
import type {
  ClientRecord,
  ProjectRecord,
  ProjectRequestRecord,
  MeetingRequestRecord,
  TeamMember,
  TaskRecord,
  ActivityRecord,
  Conversation,
  PendingClientRecord,
  VisitorRecord,
  RevenueSummary,
  ReportFilter,
  GroupMember,
} from '@/components/admin/adminData';

import { Input, Button } from '@/components/ui';
import { SkeletonLoader } from '@/components/SkeletonLoader';

export default function Admin() {
  // ============ Page metadata ============
  useEffect(() => {
    setPageMetadata({
      title: 'Command Centre — Kiru Tech',
      description: 'Kiru Tech internal command centre.',
      robots: 'noindex, nofollow',
    });
  }, []);

  // ============ Auth ============
  const { user, role, signOut } = useAuth();
  const canManage = role === 'admin' || role === 'manager';
  const canViewRevenue = role === 'admin' || role === 'manager';

  // ============ Section state ============
  const [activeSection, setActiveSection] = useState('overview');
  const [search, setSearch] = useState('');

  // ============ UI state ============
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  // ============ Data state ============
  const [clients, setClients] = useState<ClientRecord[]>([]);
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [projectRequests, setProjectRequests] = useState<ProjectRequestRecord[]>([]);
  const [meetingRequests, setMeetingRequests] = useState<MeetingRequestRecord[]>([]);
  const [team, setTeam] = useState<TeamMember[]>([]);
  const [pendingMembers, setPendingMembers] = useState<
    {
      user_id: string;
      email: string;
      full_name: string | null;
    }[]
  >([]);
  const [pendingClients, setPendingClients] = useState<PendingClientRecord[]>([]);
  const [visitors, setVisitors] = useState<VisitorRecord[]>([]);
  const [tasks, setTasks] = useState<TaskRecord[]>([]);
  const [activities, setActivities] = useState<ActivityRecord[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [revenueData, setRevenueData] = useState<RevenueSummary>({
    totalBudget: 0,
    totalPaid: 0,
    totalRemaining: 0,
    totalProjects: 0,
    paidProjects: 0,
    unpaidProjects: 0,
    revenueByMonth: [],
    revenueByClient: [],
  });

  const [reportFilter, setReportFilter] = useState<ReportFilter>({
    type: 'project',
    period: '1month',
    startDate: null,
    endDate: null,
    specificPeriod: null,
  });

  // ============ Chat state ============
  const [workspaceUsers, setWorkspaceUsers] = useState<
    { user_id: string; email: string; full_name: string | null; role: string }[]
  >([]);
  const [selectedGroupMembers, setSelectedGroupMembers] = useState<GroupMember[]>([]);

  // ============ Loading state ============
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  // ============ Derived state ============
  const section = {
    overview: { title: 'Overview', description: 'A clear view of work across your studio.' },
    clients: { title: 'Clients', description: 'Relationships, services, and active work.' },
    projects: {
      title: 'Projects',
      description: 'Project ownership, delivery progress, and requirements.',
    },
    team: { title: 'Team', description: 'People, roles, and today’s availability.' },
    tasks: {
      title: 'Tasks',
      description: 'Keep delivery moving, one clear next step at a time.',
    },
    calendar: {
      title: 'Calendar',
      description: 'Meetings, milestones, and protected focus time.',
    },
    chat: { title: 'Team chat', description: 'Stay close to the work and the people behind it.' },
    visitors: { title: 'Visitors', description: 'Contact form submissions from kiru.tech.' },
    reports: { title: 'Reports', description: 'Generate and export workspace reports.' },
    revenue: { title: 'Revenue', description: 'Track project income and payments.' },
  }[activeSection] || { title: 'Workspace', description: 'Kiru Tech internal command centre.' };

  const unreadCount = conversations.reduce(
    (sum, conversation) => sum + (conversation.unread || 0),
    0,
  );
  const teamUnreadCount = team.filter((t) => t.status === 'Invited').length;
  const projectsWithUpdates = projects.filter((p) => p.progress > 0 && p.progress < 100).length;
  const pendingClientCount = pendingClients.filter(
    (c) => c.status === 'pending_confirmation',
  ).length;
  const newVisitorCount = visitors.filter((v) => v.status === 'new').length;
  const totalNotifications =
    unreadCount + teamUnreadCount + projectsWithUpdates + pendingClientCount + newVisitorCount;

  const navNotificationCounts: Record<string, number> = {
    chat: unreadCount,
    'active-clients': 0,
    'pending-clients': pendingClientCount,
    team: teamUnreadCount,
    'all-projects': projectsWithUpdates,
    tasks: 0,
    visitors: newVisitorCount,
  };

  // ============ Data loading ============
  const refreshWorkspace = useCallback(
    async (showLoading = true) => {
      if (!user) {
        setLoading(false);
        return false;
      }
      if (showLoading) setLoading(true);
      setLoadError('');
      try {
        const workspace = await loadAdminWorkspace(user.id);
        setClients(workspace.clients);
        setProjects(workspace.projects);
        setProjectRequests(workspace.projectRequests);
        setMeetingRequests(workspace.meetingRequests);
        setTeam(workspace.team);
        setTasks(workspace.tasks);
        setActivities(workspace.activities);
        setConversations(workspace.conversations);

        try {
          const pending = await listProfilesWithoutRole();
          console.log('Pending members loaded:', pending);
          setPendingMembers(pending);
        } catch (caught) {
          console.error('Failed to load pending members:', caught);
          toast.error(workspaceErrorMessage(caught));
        }

        try {
          const pendingClientsData = await supabase
            .from('pending_clients')
            .select('*')
            .order('created_at', { ascending: false });
          setPendingClients(pendingClientsData.data ?? []);
        } catch {
          // Non-fatal
        }

        try {
          const visitorsData = await supabase
            .from('contact_inquiries')
            .select('*')
            .order('created_at', { ascending: false });
          setVisitors(visitorsData.data ?? []);
        } catch {
          // Non-fatal
        }

        try {
          const revenue = await loadRevenueData(user.id, role || 'staff');
          setRevenueData(revenue);
        } catch {
          // Non-fatal
        }

        try {
          const users = await getWorkspaceUsers();
          setWorkspaceUsers(users);
        } catch {
          // Non-fatal
        }

        return true;
      } catch (caught) {
        const message = workspaceErrorMessage(caught);
        setLoadError(message);
        return false;
      } finally {
        setLoading(false);
      }
    },
    [user, role],
  );

  useEffect(() => {
    void refreshWorkspace();
  }, [refreshWorkspace]);

  // ============ Mutations ============
  const mutate = async (operation: () => Promise<unknown>): Promise<boolean> => {
    try {
      await operation();
      if (!(await refreshWorkspace(false))) return false;
      toast.success('Changes saved.');
      return true;
    } catch (caught) {
      toast.error(workspaceErrorMessage(caught));
      return false;
    }
  };

  // ============ Action loading states (for submit button feedback) ============
  const [creatingProject, setCreatingProject] = useState(false);
  const [creatingTask, setCreatingTask] = useState(false);
  const [savingActivity, setSavingActivity] = useState(false);
  const [showPaymentConfirm, setShowPaymentConfirm] = useState(false);
  const [pendingPayment, setPendingPayment] = useState<{
    projectId: string;
    amount: number;
    paymentDate: string;
    paymentMethod: string;
    reference: string | null;
    notes: string | null;
    recordedBy: string;
  } | null>(null);

  const addProject = async (project: {
    clientId: string;
    name: string;
    description: string;
    dueDate: string | null;
  }) => {
    setCreatingProject(true);
    try {
      await mutate(async () => {
        if (!user) throw new Error('Sign in to create a project.');
        await createWorkspaceProject(project, user.id);
      });
    } finally {
      setCreatingProject(false);
    }
  };

  const addRequirement = (request: {
    projectId: string;
    title: string;
    description: string;
    requestType: 'requirement';
  }) =>
    mutate(async () => {
      if (!user) throw new Error('Sign in to add a requirement.');
      await createWorkspaceRequirement(request, user.id);
    });

  const addTask = async (task: Omit<TaskRecord, 'id'>) => {
    setCreatingTask(true);
    try {
      await mutate(async () => {
        if (!user) throw new Error('Sign in to create a task.');
        await createWorkspaceTask(task, user.id);
      });
    } finally {
      setCreatingTask(false);
    }
  };

  const addActivity = async (activity: Omit<ActivityRecord, 'id'>) => {
    setSavingActivity(true);
    try {
      await mutate(async () => {
        if (!user) throw new Error('Sign in to schedule an activity.');
        await createWorkspaceActivity(activity, user.id);
      });
    } finally {
      setSavingActivity(false);
    }
  };
  const linkClientAccount = (clientId: string, email: string) =>
    mutate(() => linkWorkspaceClientAccount(clientId, email));

  const addClient = (
    client: Omit<ClientRecord, 'id' | 'initials' | 'tone' | 'projects' | 'linkedAccount'>,
  ) =>
    mutate(async () => {
      if (!user) throw new Error('Sign in to add a client.');
      await createWorkspaceClient(client, user.id);
    });

  const changeProjectProgress = (projectId: string, progress: number) =>
    mutate(() => updateWorkspaceProjectProgress(projectId, progress));

  const updateTeamProfile = (profile: { userId: string; fullName: string; jobTitle: string }) =>
    mutate(() => updateWorkspaceTeamProfile(profile));

  const assignRole = (userId: string, role: 'admin' | 'manager' | 'staff') =>
    mutate(() => assignWorkspaceRole({ userId, role, currentUserId: user?.id || '' }));

  const changeRole = (userId: string, role: 'admin' | 'manager' | 'staff') =>
    mutate(() => changeWorkspaceRole({ userId, role, currentUserId: user?.id || '' }));

  const changeTaskStatus = (id: string, status: TaskRecord['status']) =>
    mutate(() => updateWorkspaceTaskStatus(id, status));

  const updateMeetingStatus = (requestId: string, status: 'approved' | 'declined') =>
    mutate(() => updateClientMeetingRequest(requestId, status));

  const sendMessage = async (conversationId: string, text: string) => {
    if (!user) throw new Error('Sign in to send a message.');
    await sendWorkspaceMessage(conversationId, text, user.id);
    await refreshWorkspace(false);
  };

  const addConversation = async (title: string) => {
    if (!user) throw new Error('Sign in to create a conversation.');
    const id = await createWorkspaceConversation(title, user.id);
    await refreshWorkspace(false);
    toast.success('Conversation created.');
    return id;
  };

  // ============ Group Chat Mutations ============

  const createGroup = async (title: string, memberIds: string[]) => {
    if (!user) throw new Error('Sign in to create a group.');
    const id = await createGroupConversation({ title, memberIds, createdBy: user.id });
    await refreshWorkspace(false);
    toast.success('Group created.');
    return id;
  };

  const createDm = async (otherUserId: string) => {
    if (!user) throw new Error('Sign in to create a direct message.');
    const id = await createDirectMessage({ otherUserId, createdBy: user.id });
    await refreshWorkspace(false);
    return id;
  };

  const handleEditMessage = async (messageId: string, newBody: string) => {
    if (!user) throw new Error('Sign in to edit messages.');
    await editMessage({ messageId, newBody, userId: user.id });
    await refreshWorkspace(false);
  };

  const handleDeleteMessage = async (messageId: string) => {
    if (!user) throw new Error('Sign in to delete messages.');
    await deleteMessage({ messageId, userId: user.id });
    await refreshWorkspace(false);
  };

  const handleToggleAdminOnly = async (conversationId: string, enabled: boolean) => {
    if (!user) throw new Error('Sign in to change settings.');
    await toggleAdminOnly({ conversationId, enabled, userId: user.id });
    await refreshWorkspace(false);
  };

  const handleAddMember = async (conversationId: string, userId: string) => {
    if (!user) throw new Error('Sign in to add members.');
    await addGroupMember({ conversationId, userId, addedBy: user.id });
    await refreshWorkspace(false);
  };

  const handleRemoveMember = async (conversationId: string, userId: string) => {
    if (!user) throw new Error('Sign in to remove members.');
    await removeGroupMember({ conversationId, userId, removedBy: user.id });
    await refreshWorkspace(false);
  };

  const loadMembersForConversation = async (conversationId: string) => {
    try {
      const members = await loadGroupMembers(conversationId);
      setSelectedGroupMembers(members);
    } catch {
      // Non-fatal
    }
  };

  const approvePendingClient = async (id: string) => {
    await mutate(async () => {
      // Step 1: Fetch pending client data first
      const { data: pending, error: fetchError } = await supabase
        .from('pending_clients')
        .select('email, full_name, added_via_signup')
        .eq('id', id)
        .single();
      if (fetchError) throw fetchError;
      if (!pending) throw new Error('Pending client not found');

      // Step 2: Insert into clients table FIRST
      const { error: insertError } = await supabase.from('clients').insert({
        name: pending.full_name,
        company: pending.full_name,
        email: pending.email,
        services: [],
        status: 'lead',
        created_by: user?.id,
        client_user_id: null,
      });
      if (insertError) throw insertError;

      // Step 3: Only delete from pending_clients after successful client insert
      const { error: deleteError } = await supabase
        .from('pending_clients')
        .delete()
        .eq('id', id);
      if (deleteError) throw deleteError;
    });
  };

  const rejectPendingClient = async (id: string) => {
    await mutate(async () => {
      const { error } = await supabase
        .from('pending_clients')
        .update({
          status: 'rejected',
        })
        .eq('id', id);
      if (error) throw error;
    });
  };

  const markVisitorAsContacted = async (visitorId: string) => {
    await mutate(async () => {
      if (visitorId === 'all') {
        await supabase
          .from('contact_inquiries')
          .update({ status: 'contacted' })
          .eq('status', 'new');
      } else {
        await markVisitorContacted(visitorId);
      }
    });
  };

  const markConversationAsRead = async (conversationId: string) => {
    await mutate(async () => {
      if (conversationId === 'all') {
        await supabase
          .from('conversations')
          .update({ unread: 0 })
          .gt('unread', 0);
      } else {
        await markConversationRead(conversationId);
      }
    });
  };

  const recordProjectPayment = async (input: {
    projectId: string;
    amount: number;
    paymentDate: string;
    paymentMethod: string;
    reference: string | null;
    notes: string | null;
    recordedBy: string;
  }) => {
    // Require password confirmation before recording payment
    setPendingPayment(input);
    setShowPaymentConfirm(true);
  };

  const confirmRecordPayment = async () => {
    if (!pendingPayment) return;
    setShowPaymentConfirm(false);
    setPendingPayment(null);
    await mutate(async () => {
      const { error } = await createProjectPayment(pendingPayment);
      if (error) throw error;

      const { data: project } = await supabase
        .from('projects')
        .select('paid_amount, budget_amount')
        .eq('id', pendingPayment.projectId)
        .single();
      if (project) {
        const newPaid = Number(project.paid_amount || 0) + pendingPayment.amount;
        const budget = Number(project.budget_amount || 0);
        const remaining = Math.max(budget - newPaid, 0);
        await supabase
          .from('projects')
          .update({ paid_amount: newPaid, remaining_amount: remaining })
          .eq('id', pendingPayment.projectId);
      }
    });
  };

  const selectSection = (nextSection: string) => {
    setActiveSection(nextSection);
    setSearch('');
  };

  // ============ Render ============
  if (loading) {
    return (
      <SkeletonLoader label="Loading your workspace" size="page" showLogo />
    );
  }

  return (
    <div className="min-h-screen bg-muted/40 text-foreground">
      <a className="skip-link" href="#admin-main">
        Skip to workspace content
      </a>

      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[248px] flex-col bg-navy lg:flex">
        <Navigation
          activeSection={activeSection}
          onSelect={selectSection}
          unreadCount={unreadCount}
          notificationCounts={navNotificationCounts}
          user={user}
          userMenuOpen={userMenuOpen}
          setUserMenuOpen={setUserMenuOpen}
          signOut={signOut}
        />
      </aside>

      <div className="min-w-0 lg:pl-[248px]">
        {/* Top header */}
        <header className="sticky top-0 z-20 flex h-[68px] items-center justify-between gap-3 border-b border-border bg-background/95 px-4 backdrop-blur sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <MobileNavigation
              activeSection={activeSection}
              onSelect={selectSection}
              unreadCount={unreadCount}
              notificationCounts={navNotificationCounts}
              user={user}
              userMenuOpen={userMenuOpen}
              setUserMenuOpen={setUserMenuOpen}
              signOut={signOut}
            />
            <div className="hidden min-w-0 sm:block">
              <p className="truncate text-xs text-muted-foreground">
                Workspace <span className="px-1.5">/</span>
                <span className="text-foreground">{section.title}</span>
              </p>
              <p className="mt-1 truncate text-sm font-medium">Kiru Tech</p>
            </div>
            <div className="sm:hidden">
              <Link to="/" title="Go Home" className="flex items-center">
                <LogoMark variant="navy" className="h-8 w-8" />
              </Link>
            </div>
          </div>
          <div className="flex min-w-0 items-center justify-end gap-2 sm:gap-3">
            <div className="relative hidden w-48 md:block xl:w-64">
              <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search workspace"
                aria-label="Search workspace"
                className="h-9 pl-9 text-xs"
              />
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="relative h-9 w-9 text-muted-foreground"
              aria-label="Notifications"
              onClick={() => setNotificationsOpen(true)}
            >
              <Bell className="h-4 w-4" />
              {totalNotifications > 0 && (
                <span className="absolute right-2 top-2 h-5 min-w-5 items-center justify-center rounded-full bg-gold px-1 text-[10px] font-semibold text-navy">
                  {totalNotifications > 9 ? '9+' : totalNotifications}
                </span>
              )}
            </Button>
            {notificationsOpen && (
              <NotificationsDialog
                activities={activities}
                clients={clients}
                unreadCount={unreadCount}
                teamUnreadCount={teamUnreadCount}
                projectsWithUpdates={projectsWithUpdates}
                pendingClientCount={pendingClientCount}
                newVisitorCount={newVisitorCount}
                totalNotifications={totalNotifications}
                onNavigate={selectSection}
                onMarkVisitorContacted={markVisitorAsContacted}
                onMarkConversationRead={markConversationAsRead}
                onClose={() => setNotificationsOpen(false)}
              />
            )}
          </div>
        </header>

        {/* Main content */}
        <main id="admin-main" tabIndex={-1} className="mx-auto max-w-[1440px] p-4 sm:p-6 lg:p-8">
          <div className="mb-4 flex gap-2 md:hidden">
            <div className="relative min-w-0 flex-1">
              <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search this view"
                aria-label="Search this view"
                className="h-9 pl-9 text-xs"
              />
            </div>
            <Button asChild type="button" variant="outline" size="sm" className="shrink-0">
              <Link to="/">Site</Link>
            </Button>
          </div>
          {loadError && (
            <div
              role="alert"
              className="mb-5 flex flex-wrap items-center justify-between gap-3 border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive"
            >
              <span>Could not load workspace data: {loadError}</span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => void refreshWorkspace()}
              >
                Retry
              </Button>
            </div>
          )}

          {activeSection === 'overview' && (
            <Overview
              clients={clients}
              team={team}
              tasks={tasks}
              activities={activities}
              onNavigate={selectSection}
            />
          )}
          {activeSection === 'active-clients' && (
            <ClientsView
              clients={clients}
              canManage={canManage}
              canLink={role === 'admin'}
              onSave={addClient}
              onLink={linkClientAccount}
              search={search}
            />
          )}
          {activeSection === 'all-projects' && (
            <ProjectsView
              projects={projects}
              clients={clients}
              requests={projectRequests}
              canManage={canManage}
              isCreatingProject={creatingProject}
              onCreate={addProject}
              onCreateRequirement={addRequirement}
              onProgressChange={changeProjectProgress}
            />
          )}
          {activeSection === 'team' && (
            <TeamView
              team={team}
              pendingMembers={pendingMembers}
              canManage={role === 'admin'}
              currentUserId={user?.id || ''}
              onUpdate={updateTeamProfile}
              onAssign={assignRole}
              onChangeRole={changeRole}
              search={search}
            />
          )}
          {activeSection === 'tasks' && (
            <TasksView
              tasks={tasks}
              team={team}
              projects={projects}
              canManage={canManage}
              isCreatingTask={creatingTask}
              onSave={addTask}
              onStatusChange={changeTaskStatus}
              search={search}
            />
          )}
          {activeSection === 'calendar' && (
            <CalendarView
              activities={activities}
              clients={clients}
              meetingRequests={meetingRequests}
              canManage={canManage}
              isSavingActivity={savingActivity}
              onSave={addActivity}
              onMeetingStatus={updateMeetingStatus}
            />
          )}
          {activeSection === 'chat' && (
            <ChatView
              conversations={conversations}
              onSendMessage={sendMessage}
              onCreateConversation={addConversation}
              canCreate={true}
              search={search}
              userId={user?.id || ''}
              userRole={role || 'staff'}
              workspaceUsers={workspaceUsers}
              selectedGroupMembers={selectedGroupMembers}
              onCreateGroup={createGroup}
              onCreateDm={createDm}
              onEditMessage={handleEditMessage}
              onDeleteMessage={handleDeleteMessage}
              onToggleAdminOnly={handleToggleAdminOnly}
              onAddMember={handleAddMember}
              onRemoveMember={handleRemoveMember}
              onLoadMembers={loadMembersForConversation}
            />
          )}
          {activeSection === 'visitors' && (
            <VisitorsView visitors={visitors} onMarkContacted={markVisitorAsContacted} />
          )}
          {activeSection === 'pending-clients' && (
            <PendingClientsView
              pendingClients={pendingClients}
              onApprove={approvePendingClient}
              onReject={rejectPendingClient}
            />
          )}
          {activeSection === 'reports' && (
            <ReportsView
              filter={reportFilter}
              setFilter={setReportFilter}
              projects={projects}
              team={team}
              clients={clients}
              generateReport={generateReport}
              userId={user?.id || ''}
            />
          )}
          {activeSection === 'revenue' && (
            <RevenueView
              revenue={revenueData}
              projects={projects}
              canManage={canManage}
              userId={user?.id || ''}
              onRecordPayment={recordProjectPayment}
            />
          )}
          {showPaymentConfirm && (
            <PasswordConfirmDialog
              onConfirm={confirmRecordPayment}
              onClose={() => {
                setShowPaymentConfirm(false);
                setPendingPayment(null);
              }}
              title="Confirm Password"
              description="Enter your password to confirm recording this payment."
            />
          )}
          <p className="mt-8 border-t border-border pt-4 text-center text-[10px] text-muted-foreground">
            Workspace records are saved to Kiru Cloud.
          </p>
        </main>
      </div>
    </div>
  );
}
