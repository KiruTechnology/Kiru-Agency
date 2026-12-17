export type AdminSection =
  | 'overview'
  | 'clients'
  | 'active-clients'
  | 'pending-clients'
  | 'projects'
  | 'all-projects'
  | 'team'
  | 'tasks'
  | 'calendar'
  | 'chat'
  | 'visitors'
  | 'reports'
  | 'revenue';

export interface AdminNavigationItem {
  id: AdminSection;
  label: string;
  icon: string; // lucide-react icon name
  children?: AdminNavigationItem[];
}

export const ADMIN_NAVIGATION: AdminNavigationItem[] = [
  { id: 'overview', label: 'Overview', icon: 'LayoutDashboard' },
  {
    id: 'clients',
    label: 'Clients',
    icon: 'Building2',
    children: [
      { id: 'active-clients', label: 'Active', icon: 'User' },
      { id: 'pending-clients', label: 'Pending', icon: 'UserPlus' },
    ],
  },
  {
    id: 'projects',
    label: 'Projects',
    icon: 'FolderKanban',
    children: [
      { id: 'all-projects', label: 'All Projects', icon: 'FolderKanban' },
      { id: 'tasks', label: 'Tasks', icon: 'ListTodo' },
    ],
  },
  { id: 'team', label: 'Team', icon: 'Users' },
  { id: 'calendar', label: 'Calendar', icon: 'CalendarDays' },
  { id: 'chat', label: 'Team chat', icon: 'MessageCircle' },
  { id: 'visitors', label: 'Visitors', icon: 'FileText' },
  { id: 'reports', label: 'Reports', icon: 'BarChart3' },
  { id: 'revenue', label: 'Revenue', icon: 'TrendingUp' },
];

export interface AdminContextValue {
  user: any;
  role: string | null;
  clients: any[];
  projects: any[];
  team: any[];
  tasks: any[];
  activities: any[];
  conversations: any[];
  pendingMembers: any[];
  pendingClients: any[];
  visitors: any[];
  reportsData: any[];
  revenueData: any;
  unreadCount: number;
  totalNotifications: number;
  canManage: boolean;
  canViewRevenue: boolean;
  refreshWorkspace: () => Promise<boolean>;
  addClient: (client: any) => Promise<boolean>;
  linkClientAccount: (clientId: string, email: string) => Promise<boolean>;
  addProject: (project: any) => Promise<boolean>;
  addRequirement: (request: any) => Promise<boolean>;
  changeProjectProgress: (projectId: string, progress: number) => void;
  updateTeamProfile: (profile: any) => Promise<boolean>;
  assignRole: (userId: string, role: string) => Promise<boolean>;
  addTask: (task: any) => Promise<boolean>;
  changeTaskStatus: (id: string, status: string) => void;
  addActivity: (activity: any) => Promise<boolean>;
  updateMeetingStatus: (requestId: string, status: string) => void;
  sendMessage: (conversationId: string, text: string) => Promise<void>;
  addConversation: (title: string) => Promise<string>;
  approvePendingClient: (id: string) => Promise<void>;
  rejectPendingClient: (id: string) => Promise<void>;
  recordProjectPayment: (input: any) => Promise<void>;
}
