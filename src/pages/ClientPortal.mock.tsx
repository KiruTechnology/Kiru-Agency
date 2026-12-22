/**
 * ClientPortal.tsx - Client Portal Page
 *
 * *** MOCK / PREVIEW VERSION ***
 * - No auth, router or backend needed: render as <ClientPortal />
 * - useAuth, loadClientPortal, createClientPortalRequest, createClientMeetingRequest,
 *   workspaceErrorMessage and Link are replaced by local mocks (see "MOCK LAYER" below).
 *   Everything else is your original code, unchanged.
 * - Use the "Mock scenario" bar at the top to test: normal data, no projects,
 *   load error, submit error and slow loading (skeleton).
 * - Submitted requests/meetings are kept in memory and show up after the refresh.
 *
 * To go back to the real thing: delete the MOCK LAYER block and restore the
 * three imports marked "ORIGINAL IMPORT" below.
 *
 * ============================================================================
 * OVERVIEW
 * ============================================================================
 * Client-facing dashboard for Kiru CRM. Accessible at /client.
 * Clients can view their projects, submit feature requests, request meetings,
 * and track project progress.
 *
 * ============================================================================
 * ACCESS CONTROL
 * ============================================================================
 * - Requires authenticated user with a clientId (linked to clients table)
 * - Users with staff roles are redirected to /admin
 * - Users without client link are redirected to /auth
 * - Enforced by ClientGuard component in routing
 *
 * ============================================================================
 * MAIN SECTIONS
 * ============================================================================
 *
 * 1. PROJECT LISTING
 *    - Displays all projects linked to the client
 *    - Shows status, progress bar, description, target date
 *    - Empty state if no projects linked yet
 *
 * 2. FEATURE REQUEST FORM
 *    - Allows clients to submit feature requests for active projects
 *    - Fields: project (dropdown), title, description
 *    - Creates record in project_requests table with type "feature_request"
 *
 * 3. MEETING REQUEST FORM
 *    - Allows clients to request meetings with the Kiru team
 *    - Fields: project (dropdown), datetime, duration (15-120 min), optional note
 *    - Creates record in client_meeting_requests table
 *
 * 4. REQUEST HISTORY
 *    - Lists all submitted feature requests with status
 *    - Lists all meeting requests with date, duration, status
 *
 * ============================================================================
 * STATE MANAGEMENT
 * ============================================================================
 * - data: ClientPortalData (client info, projects, requests, meetings)
 * - loading: Data fetch loading state
 * - busy: Form submission loading state
 * - error: Error message display
 * - notice: Success notice display
 *
 * ============================================================================
 * DATA FLOW
 * ============================================================================
 * 1. Component mounts → calls refresh() → loadClientPortal(clientId, user.id)
 * 2. Data loaded → renders projects, forms, history
 * 3. User submits form → createClientPortalRequest or createClientMeetingRequest
 * 4. On success → refresh data → show success notice
 *
 * ============================================================================
 * SECURITY
 * ============================================================================
 * - Requires client_user_id match (RLS on clients table)
 * - Users can only see their own projects and requests
 * - All mutations validated by Supabase RLS policies
 */

import {
  forwardRef,
  useCallback,
  useEffect,
  useState,
  type AnchorHTMLAttributes,
  type FormEvent,
} from 'react';
// ORIGINAL IMPORT: import { Link } from "react-router-dom";
import { ArrowUpRight, CalendarDays, LogOut, RefreshCw, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SkeletonLoader } from '@/components/SkeletonLoader';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
// ORIGINAL IMPORT: import { useAuth } from "@/hooks/useAuth";
import { setPageMetadata } from '@/lib/metadata';
/* ORIGINAL IMPORT:
import {
  createClientMeetingRequest,
  createClientPortalRequest,
  loadClientPortal,
  workspaceErrorMessage,
  type ClientPortalData,
} from "@/lib/workspaceData";
*/

// ============================================================================
// MOCK LAYER (replaces auth, router Link and the workspaceData backend calls)
// ============================================================================

// Shape inferred from how this component reads the data. Field names are mixed
// camelCase (projects, requests) and snake_case (meetings) exactly as the
// component uses them.
type ClientPortalData = {
  client: { company: string };
  projects: {
    id: string;
    name: string;
    status: string;
    description?: string | null;
    progress: number;
    dueDate?: string | null;
  }[];
  requests: {
    id: string;
    title: string;
    description?: string;
    projectId: string;
    createdAt: string;
    status: string;
  }[];
  meetings: {
    id: string;
    project_id: string;
    requested_at: string;
    duration_minutes: number;
    message?: string;
    status: string;
  }[];
};

type MockScenario = 'normal' | 'empty' | 'loadError' | 'submitError' | 'slow';
let mockScenario: MockScenario = 'normal';

const MOCK_LATENCY_MS = 600;
const MOCK_SLOW_LATENCY_MS = 3000;
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const latency = () => sleep(mockScenario === 'slow' ? MOCK_SLOW_LATENCY_MS : MOCK_LATENCY_MS);
const clone = <T,>(value: T): T => JSON.parse(JSON.stringify(value));

// Stable references (a new `user` object per render would make refresh() loop forever)
const MOCK_USER = { id: 'mock-user-1', email: 'client@example.test' };
const MOCK_AUTH = {
  user: MOCK_USER,
  clientId: 'mock-client-1',
  signOut: async () => {
    console.info('[mock] signOut called');
  },
};
function useAuth() {
  return MOCK_AUTH;
}

// Router-free stand-in for react-router-dom's <Link> (works with <Button asChild>)
const Link = forwardRef<
  HTMLAnchorElement,
  { to: string } & AnchorHTMLAttributes<HTMLAnchorElement>
>(({ to, children, ...rest }, ref) => (
  <a
    ref={ref}
    href={to}
    {...rest}
    onClick={(event) => {
      event.preventDefault();
      console.info('[mock] navigate to', to);
    }}
  >
    {children}
  </a>
));
Link.displayName = 'MockLink';

const initialStore = (): ClientPortalData => ({
  client: { company: 'Mwangaza Logistics Ltd' },
  projects: [
    {
      id: 'p-1',
      name: 'Fleet Tracking Dashboard',
      status: 'active',
      description:
        'Live map of delivery vehicles with route history, alerts and driver performance reports.',
      progress: 68,
      dueDate: '2027-02-28',
    },
    {
      id: 'p-2',
      name: 'Customer Mobile App',
      status: 'planning',
      description: 'Order tracking and proof-of-delivery for your customers on Android and iOS.',
      progress: 15,
      dueDate: '2027-05-15',
    },
    {
      id: 'p-3',
      name: 'Invoice Automation',
      status: 'completed',
      description:
        'Automatic invoice generation and payment reminders connected to your accounting system.',
      progress: 100,
      dueDate: '2026-11-30',
    },
    {
      // No description and no due date on purpose: exercises the fallback text / hidden target date
      id: 'p-4',
      name: 'Internal Knowledge Base',
      status: 'active',
      description: null,
      progress: 0,
      dueDate: null,
    },
  ],
  requests: [
    {
      id: 'r-1',
      title: 'Export route history to Excel',
      description: 'Dispatchers need a weekly export of completed routes.',
      projectId: 'p-1',
      createdAt: '2026-12-15T09:12:00.000Z',
      status: 'under_review',
    },
    {
      id: 'r-2',
      title: 'Add dark mode to the dashboard',
      description: 'Night-shift staff find the bright theme tiring.',
      projectId: 'p-1',
      createdAt: '2026-12-02T14:40:00.000Z',
      status: 'planned',
    },
    {
      id: 'r-3',
      title: 'Push notification when a parcel is delayed',
      description: '',
      projectId: 'p-2',
      createdAt: '2026-11-20T07:55:00.000Z',
      status: 'submitted',
    },
    {
      id: 'r-4',
      title: 'Send invoices in both English and Swahili',
      description: 'Some customers prefer Swahili invoices.',
      projectId: 'p-3',
      createdAt: '2026-10-28T11:05:00.000Z',
      status: 'completed',
    },
  ],
  meetings: [
    {
      id: 'm-1',
      project_id: 'p-1',
      requested_at: '2026-12-22T10:00:00.000Z',
      duration_minutes: 45,
      message: 'Walk us through the new alerts module.',
      status: 'pending',
    },
    {
      id: 'm-2',
      project_id: 'p-2',
      requested_at: '2026-12-10T13:30:00.000Z',
      duration_minutes: 60,
      message: 'Kickoff for the mobile app design phase.',
      status: 'confirmed',
    },
    {
      id: 'm-3',
      project_id: 'p-3',
      requested_at: '2026-11-25T08:00:00.000Z',
      duration_minutes: 30,
      message: '',
      status: 'declined',
    },
  ],
});

let mockStore = initialStore();

async function loadClientPortal(_clientId: string, _userId: string): Promise<ClientPortalData> {
  await latency();
  if (mockScenario === 'loadError') {
    throw new Error('Mock error: we could not load your project information. Please try again.');
  }
  if (mockScenario === 'empty') {
    return { client: clone(mockStore.client), projects: [], requests: [], meetings: [] };
  }
  return clone(mockStore);
}

async function createClientPortalRequest(
  projectId: string,
  _userId: string,
  input: { title: string; description: string },
): Promise<void> {
  await latency();
  if (mockScenario === 'submitError') {
    throw new Error('Mock error: the server rejected this feature request.');
  }
  mockStore.requests.unshift({
    id: `r-${Date.now()}`,
    title: input.title,
    description: input.description,
    projectId,
    createdAt: new Date().toISOString(),
    status: 'submitted',
  });
}

async function createClientMeetingRequest(
  projectId: string,
  _userId: string,
  input: { requestedAt: string; durationMinutes: number; message: string },
): Promise<void> {
  await latency();
  if (mockScenario === 'submitError') {
    throw new Error('Mock error: the server rejected this meeting request.');
  }
  mockStore.meetings.unshift({
    id: `m-${Date.now()}`,
    project_id: projectId,
    requested_at: new Date(input.requestedAt).toISOString(),
    duration_minutes: input.durationMinutes,
    message: input.message,
    status: 'pending',
  });
}

function workspaceErrorMessage(caught: unknown): string {
  return caught instanceof Error ? caught.message : 'Something went wrong. Please try again.';
}

/**
 * Calculates the minimum allowed meeting time (1 minute from now)
 * Used as the `min` attribute for datetime-local input
 * Ensures clients cannot schedule meetings in the past
 */
function minimumLocalMeetingTime() {
  const date = new Date(Date.now() + 60_000);
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 16);
}

export const ClientPortalTest = () => {
  // ========================================================================
  // AUTH STATE
  // ========================================================================
  const { user, clientId, signOut } = useAuth();

  // ========================================================================
  // DATA STATE
  // ========================================================================
  const [data, setData] = useState<ClientPortalData | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [scenario, setScenario] = useState<MockScenario>(mockScenario); // MOCK ONLY

  // ========================================================================
  // PAGE METADATA
  // ========================================================================
  useEffect(() => {
    setPageMetadata({
      title: 'Client portal — Kiru Tech',
      description: 'Follow project progress and coordinate with the Kiru team.',
      robots: 'noindex, nofollow',
    });
  }, []);

  // ========================================================================
  // DATA REFRESH
  // ========================================================================
  // Fetches client portal data from the server
  // Called on mount and after any mutation (form submission)
  const refresh = useCallback(async () => {
    if (!user || !clientId) return;
    setLoading(true);
    setError('');
    try {
      setData(await loadClientPortal(clientId, user.id));
    } catch (caught) {
      setError(workspaceErrorMessage(caught));
    } finally {
      setLoading(false);
    }
  }, [clientId, user]);

  // Load data on mount and when user/clientId changes
  useEffect(() => {
    void refresh();
  }, [refresh]);

  // ========================================================================
  // SUBMIT FEATURE REQUEST
  // ========================================================================
  // Creates a project_request of type "feature_request"
  // Linked to the client's user ID and selected project
  const submitRequest = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!user) return;
    const form = event.currentTarget;
    const values = new FormData(form);
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await createClientPortalRequest(String(values.get('projectId')), user.id, {
        title: String(values.get('title')).trim(),
        description: String(values.get('description')).trim(),
      });
      form.reset();
      setNotice('Feature request sent to the Kiru team.');
      await refresh();
    } catch (caught) {
      setError(workspaceErrorMessage(caught));
    } finally {
      setBusy(false);
    }
  };

  // ========================================================================
  // SUBMIT MEETING REQUEST
  // ========================================================================
  // Creates a client_meeting_request linked to client's user ID
  // Includes requested datetime, duration, and optional message
  const submitMeeting = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!user) return;
    const form = event.currentTarget;
    const values = new FormData(form);
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await createClientMeetingRequest(String(values.get('projectId')), user.id, {
        requestedAt: String(values.get('requestedAt')),
        durationMinutes: Number(values.get('durationMinutes')),
        message: String(values.get('message')).trim(),
      });
      form.reset();
      setNotice('Meeting request sent. The team will follow up.');
      await refresh();
    } catch (caught) {
      setError(workspaceErrorMessage(caught));
    } finally {
      setBusy(false);
    }
  };

  const projects = data?.projects ?? [];

  return (
    <main className="min-h-screen bg-muted/40">
      <a className="skip-link" href="#client-main">
        Skip to client portal
      </a>

      {/* MOCK ONLY: scenario switcher for testing the different UI states */}
      <div className="border-b border-dashed border-border bg-muted px-4 py-2 text-xs sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-2">
          <span className="font-medium">Mock scenario:</span>
          <select
            aria-label="Mock scenario"
            value={scenario}
            onChange={(event) => {
              mockScenario = event.target.value as MockScenario;
              setScenario(mockScenario);
              void refresh();
            }}
            className="h-8 border border-input bg-background px-2 text-xs"
          >
            <option value="normal">Normal data</option>
            <option value="empty">No projects (empty state)</option>
            <option value="loadError">Load error</option>
            <option value="submitError">Forms fail on submit</option>
            <option value="slow">Slow loading (3s skeleton)</option>
          </select>
          <span className="text-muted-foreground">
            Switching reloads the data. Submitted forms are kept in memory until you refresh the
            browser.
          </span>
        </div>
      </div>

      {/* Portal Header */}
      <header className="border-b border-border bg-background px-4 py-4 sm:px-6">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
          <div>
            <p className="font-display text-lg font-semibold text-navy">
              Kiru<span className="text-gold">.</span>tech
            </p>
            <p className="text-xs text-muted-foreground">
              Client portal · {data?.client.company ?? 'Your workspace'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button asChild size="sm" variant="outline">
              <Link to="/account">Account</Link>
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => void signOut()}
              aria-label="Sign out"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      <div id="client-main" className="mx-auto max-w-6xl space-y-7 px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Project workspace</p>
            <h1 className="mt-2 font-display text-3xl font-semibold">Your projects</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Progress, requests, and meeting coordination in one place.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={() => void refresh()}
            disabled={loading}
            className="gap-2"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh
          </Button>
        </div>

        {/* Error / Success Messages */}
        {error && (
          <p
            role="alert"
            className="border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
          >
            {error}
          </p>
        )}
        {notice && (
          <p
            role="status"
            className="border border-status-complete/30 bg-status-complete/5 p-3 text-sm text-status-complete"
          >
            {notice}
          </p>
        )}

        {loading ? (
          <SkeletonLoader
            label="Loading your project information"
            size="compact"
            layout="cards"
            rows={2}
          />
        ) : (
          <>
            {/* Project Cards Grid */}
            <section aria-label="Assigned projects" className="grid gap-4 md:grid-cols-2">
              {projects.map((project) => (
                <article key={project.id} className="border border-border bg-card p-5 sm:p-6">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs uppercase tracking-wide text-muted-foreground">
                        {project.status}
                      </p>
                      <h2 className="mt-2 font-display text-xl font-semibold">{project.name}</h2>
                    </div>
                    <span className="grid h-9 w-9 place-items-center bg-secondary text-navy">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    {project.description || 'Your Kiru team is moving this project forward.'}
                  </p>
                  <div className="mt-6">
                    <div className="flex justify-between text-xs">
                      <span>Project progress</span>
                      <span>{project.progress}%</span>
                    </div>
                    <div
                      role="progressbar"
                      aria-label={`${project.name} progress`}
                      aria-valuenow={project.progress}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      className="mt-2 h-2 bg-muted"
                    >
                      <span
                        className="block h-full bg-primary transition-[width]"
                        style={{ width: `${project.progress}%` }}
                      />
                    </div>
                  </div>
                  {project.dueDate && (
                    <p className="mt-4 text-xs text-muted-foreground">
                      Target date: {project.dueDate}
                    </p>
                  )}
                </article>
              ))}
              {!projects.length && (
                <p className="border border-border bg-card p-8 text-sm text-muted-foreground md:col-span-2">
                  There are no projects linked to this account yet.
                </p>
              )}
            </section>

            {projects.length > 0 && (
              <div className="grid gap-5 lg:grid-cols-2">
                {/* Feature Request Form */}
                <section className="border border-border bg-card p-5 sm:p-6">
                  <h2 className="font-display text-lg font-semibold">Request a feature</h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Share an idea for one of your active projects.
                  </p>
                  <form className="mt-5 space-y-4" onSubmit={submitRequest}>
                    <div className="space-y-2">
                      <Label htmlFor="feature-project">Project</Label>
                      <select
                        id="feature-project"
                        name="projectId"
                        required
                        className="h-10 w-full border border-input bg-background px-3 text-sm"
                      >
                        {projects.map((project) => (
                          <option key={project.id} value={project.id}>
                            {project.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="feature-title">Request title</Label>
                      <Input
                        id="feature-title"
                        name="title"
                        required
                        minLength={3}
                        maxLength={160}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="feature-description">Details</Label>
                      <Textarea
                        id="feature-description"
                        name="description"
                        maxLength={5000}
                        rows={4}
                      />
                    </div>
                    <Button type="submit" disabled={busy} className="gap-2">
                      <Send className="h-4 w-4" />
                      Send request
                    </Button>
                  </form>
                </section>

                {/* Meeting Request Form */}
                <section className="border border-border bg-card p-5 sm:p-6">
                  <h2 className="font-display text-lg font-semibold">Request a meeting</h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Choose a time in the future; the team will confirm it.
                  </p>
                  <form className="mt-5 space-y-4" onSubmit={submitMeeting}>
                    <div className="space-y-2">
                      <Label htmlFor="meeting-project">Project</Label>
                      <select
                        id="meeting-project"
                        name="projectId"
                        required
                        className="h-10 w-full border border-input bg-background px-3 text-sm"
                      >
                        {projects.map((project) => (
                          <option key={project.id} value={project.id}>
                            {project.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="meeting-time">Requested time</Label>
                      <Input
                        id="meeting-time"
                        name="requestedAt"
                        type="datetime-local"
                        required
                        min={minimumLocalMeetingTime()}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="meeting-duration">Duration</Label>
                      <select
                        id="meeting-duration"
                        name="durationMinutes"
                        defaultValue="30"
                        className="h-10 w-full border border-input bg-background px-3 text-sm"
                      >
                        <option value="15">15 minutes</option>
                        <option value="30">30 minutes</option>
                        <option value="45">45 minutes</option>
                        <option value="60">60 minutes</option>
                        <option value="90">90 minutes</option>
                        <option value="120">120 minutes</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="meeting-message">Note (optional)</Label>
                      <Textarea id="meeting-message" name="message" maxLength={2000} rows={3} />
                    </div>
                    <Button type="submit" variant="outline" disabled={busy} className="gap-2">
                      <CalendarDays className="h-4 w-4" />
                      Request meeting
                    </Button>
                  </form>
                </section>
              </div>
            )}

            {/* Feature Request History */}
            <section className="border border-border bg-card">
              <div className="border-b border-border px-5 py-4">
                <h2 className="font-display text-lg font-semibold">Your requests</h2>
              </div>
              {data?.requests.length ? (
                <ul className="divide-y divide-border">
                  {data.requests.map((request) => (
                    <li
                      key={request.id}
                      className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
                    >
                      <div>
                        <p className="text-sm font-medium">{request.title}</p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {projects.find((project) => project.id === request.projectId)?.name ??
                            'Project'}{' '}
                          · {request.createdAt.slice(0, 10)}
                        </p>
                      </div>
                      <span className="text-xs capitalize text-muted-foreground">
                        {request.status.replace(/_/g, ' ')}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="px-5 py-8 text-sm text-muted-foreground">No feature requests yet.</p>
              )}
            </section>

            {/* Meeting Request History */}
            <section className="border border-border bg-card">
              <div className="border-b border-border px-5 py-4">
                <h2 className="font-display text-lg font-semibold">Meeting requests</h2>
              </div>
              {data?.meetings.length ? (
                <ul className="divide-y divide-border">
                  {data.meetings.map((meeting) => (
                    <li
                      key={meeting.id}
                      className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
                    >
                      <div>
                        <p className="text-sm font-medium">
                          {projects.find((project) => project.id === meeting.project_id)?.name ??
                            'Project meeting'}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {new Date(meeting.requested_at).toLocaleString()} ·{' '}
                          {meeting.duration_minutes} min
                        </p>
                      </div>
                      <span className="text-xs capitalize text-muted-foreground">
                        {meeting.status}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="px-5 py-8 text-sm text-muted-foreground">
                  No meetings requested yet.
                </p>
              )}
            </section>
          </>
        )}
      </div>
    </main>
  );
};
