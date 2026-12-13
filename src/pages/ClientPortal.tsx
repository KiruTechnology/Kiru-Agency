import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, CalendarDays, LogOut, RefreshCw, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SkeletonLoader } from "@/components/SkeletonLoader";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/useAuth";
import { setPageMetadata } from "@/lib/metadata";
import {
  createClientMeetingRequest,
  createClientPortalRequest,
  loadClientPortal,
  workspaceErrorMessage,
  type ClientPortalData,
} from "@/lib/workspaceData";

function minimumLocalMeetingTime() {
  const date = new Date(Date.now() + 60_000);
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 16);
}

const ClientPortal = () => {
  const { user, clientId, signOut } = useAuth();
  const [data, setData] = useState<ClientPortalData | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    setPageMetadata({
      title: "Client portal — Kiru Tech",
      description: "Follow project progress and coordinate with the Kiru team.",
      robots: "noindex, nofollow",
    });
  }, []);

  const refresh = useCallback(async () => {
    if (!user || !clientId) return;
    setLoading(true);
    setError("");
    try {
      setData(await loadClientPortal(clientId, user.id));
    } catch (caught) {
      setError(workspaceErrorMessage(caught));
    } finally {
      setLoading(false);
    }
  }, [clientId, user]);

  useEffect(() => { void refresh(); }, [refresh]);

  const submitRequest = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!user) return;
    const form = event.currentTarget;
    const values = new FormData(form);
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await createClientPortalRequest(String(values.get("projectId")), user.id, {
        title: String(values.get("title")).trim(),
        description: String(values.get("description")).trim(),
      });
      form.reset();
      setNotice("Feature request sent to the Kiru team.");
      await refresh();
    } catch (caught) {
      setError(workspaceErrorMessage(caught));
    } finally {
      setBusy(false);
    }
  };

  const submitMeeting = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!user) return;
    const form = event.currentTarget;
    const values = new FormData(form);
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await createClientMeetingRequest(String(values.get("projectId")), user.id, {
        requestedAt: String(values.get("requestedAt")),
        durationMinutes: Number(values.get("durationMinutes")),
        message: String(values.get("message")).trim(),
      });
      form.reset();
      setNotice("Meeting request sent. The team will follow up.");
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
      <a className="skip-link" href="#client-main">Skip to client portal</a>
      <header className="border-b border-border bg-background px-4 py-4 sm:px-6">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
          <div>
            <p className="font-display text-lg font-semibold text-navy">Kiru<span className="text-gold">.</span>tech</p>
            <p className="text-xs text-muted-foreground">Client portal · {data?.client.company ?? "Your workspace"}</p>
          </div>
          <div className="flex items-center gap-2">
            <Button asChild size="sm" variant="outline"><Link to="/account">Account</Link></Button>
            <Button type="button" size="sm" variant="ghost" onClick={() => void signOut()} aria-label="Sign out"><LogOut className="h-4 w-4" /></Button>
          </div>
        </div>
      </header>
      <div id="client-main" className="mx-auto max-w-6xl space-y-7 px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Project workspace</p>
            <h1 className="mt-2 font-display text-3xl font-semibold">Your projects</h1>
            <p className="mt-2 text-sm text-muted-foreground">Progress, requests, and meeting coordination in one place.</p>
          </div>
          <Button type="button" variant="outline" onClick={() => void refresh()} disabled={loading} className="gap-2">
            <RefreshCw className="h-4 w-4" />Refresh
          </Button>
        </div>

        {error && <p role="alert" className="border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{error}</p>}
        {notice && <p role="status" className="border border-status-complete/30 bg-status-complete/5 p-3 text-sm text-status-complete">{notice}</p>}
        {loading ? (
          <SkeletonLoader label="Loading your project information" size="compact" layout="cards" rows={2} />
        ) : (
          <>
            <section aria-label="Assigned projects" className="grid gap-4 md:grid-cols-2">
              {projects.map((project) => (
                <article key={project.id} className="border border-border bg-card p-5 sm:p-6">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs uppercase tracking-wide text-muted-foreground">{project.status}</p>
                      <h2 className="mt-2 font-display text-xl font-semibold">{project.name}</h2>
                    </div>
                    <span className="grid h-9 w-9 place-items-center bg-secondary text-navy"><ArrowUpRight className="h-4 w-4" /></span>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{project.description || "Your Kiru team is moving this project forward."}</p>
                  <div className="mt-6">
                    <div className="flex justify-between text-xs"><span>Project progress</span><span>{project.progress}%</span></div>
                    <div role="progressbar" aria-label={`${project.name} progress`} aria-valuenow={project.progress} aria-valuemin={0} aria-valuemax={100} className="mt-2 h-2 bg-muted">
                      <span className="block h-full bg-primary transition-[width]" style={{ width: `${project.progress}%` }} />
                    </div>
                  </div>
                  {project.dueDate && <p className="mt-4 text-xs text-muted-foreground">Target date: {project.dueDate}</p>}
                </article>
              ))}
              {!projects.length && <p className="border border-border bg-card p-8 text-sm text-muted-foreground md:col-span-2">There are no projects linked to this account yet.</p>}
            </section>

            {projects.length > 0 && (
              <div className="grid gap-5 lg:grid-cols-2">
                <section className="border border-border bg-card p-5 sm:p-6">
                  <h2 className="font-display text-lg font-semibold">Request a feature</h2>
                  <p className="mt-1 text-sm text-muted-foreground">Share an idea for one of your active projects.</p>
                  <form className="mt-5 space-y-4" onSubmit={submitRequest}>
                    <div className="space-y-2"><Label htmlFor="feature-project">Project</Label><select id="feature-project" name="projectId" required className="h-10 w-full border border-input bg-background px-3 text-sm">{projects.map((project) => <option key={project.id} value={project.id}>{project.name}</option>)}</select></div>
                    <div className="space-y-2"><Label htmlFor="feature-title">Request title</Label><Input id="feature-title" name="title" required minLength={3} maxLength={160} /></div>
                    <div className="space-y-2"><Label htmlFor="feature-description">Details</Label><Textarea id="feature-description" name="description" maxLength={5000} rows={4} /></div>
                    <Button type="submit" disabled={busy} className="gap-2"><Send className="h-4 w-4" />Send request</Button>
                  </form>
                </section>
                <section className="border border-border bg-card p-5 sm:p-6">
                  <h2 className="font-display text-lg font-semibold">Request a meeting</h2>
                  <p className="mt-1 text-sm text-muted-foreground">Choose a time in the future; the team will confirm it.</p>
                  <form className="mt-5 space-y-4" onSubmit={submitMeeting}>
                    <div className="space-y-2"><Label htmlFor="meeting-project">Project</Label><select id="meeting-project" name="projectId" required className="h-10 w-full border border-input bg-background px-3 text-sm">{projects.map((project) => <option key={project.id} value={project.id}>{project.name}</option>)}</select></div>
                    <div className="space-y-2"><Label htmlFor="meeting-time">Requested time</Label><Input id="meeting-time" name="requestedAt" type="datetime-local" required min={minimumLocalMeetingTime()} /></div>
                    <div className="space-y-2"><Label htmlFor="meeting-duration">Duration</Label><select id="meeting-duration" name="durationMinutes" defaultValue="30" className="h-10 w-full border border-input bg-background px-3 text-sm"><option value="15">15 minutes</option><option value="30">30 minutes</option><option value="45">45 minutes</option><option value="60">60 minutes</option><option value="90">90 minutes</option><option value="120">120 minutes</option></select></div>
                    <div className="space-y-2"><Label htmlFor="meeting-message">Note (optional)</Label><Textarea id="meeting-message" name="message" maxLength={2000} rows={3} /></div>
                    <Button type="submit" variant="outline" disabled={busy} className="gap-2"><CalendarDays className="h-4 w-4" />Request meeting</Button>
                  </form>
                </section>
              </div>
            )}

            <section className="border border-border bg-card">
              <div className="border-b border-border px-5 py-4"><h2 className="font-display text-lg font-semibold">Your requests</h2></div>
              {data?.requests.length ? (
                <ul className="divide-y divide-border">{data.requests.map((request) => <li key={request.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"><div><p className="text-sm font-medium">{request.title}</p><p className="mt-1 text-xs text-muted-foreground">{projects.find((project) => project.id === request.projectId)?.name ?? "Project"} · {request.createdAt.slice(0, 10)}</p></div><span className="text-xs capitalize text-muted-foreground">{request.status.replace(/_/g, " ")}</span></li>)}</ul>
              ) : <p className="px-5 py-8 text-sm text-muted-foreground">No feature requests yet.</p>}
            </section>
            <section className="border border-border bg-card">
              <div className="border-b border-border px-5 py-4"><h2 className="font-display text-lg font-semibold">Meeting requests</h2></div>
              {data?.meetings.length ? (
                <ul className="divide-y divide-border">{data.meetings.map((meeting) => <li key={meeting.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"><div><p className="text-sm font-medium">{projects.find((project) => project.id === meeting.project_id)?.name ?? "Project meeting"}</p><p className="mt-1 text-xs text-muted-foreground">{new Date(meeting.requested_at).toLocaleString()} · {meeting.duration_minutes} min</p></div><span className="text-xs capitalize text-muted-foreground">{meeting.status}</span></li>)}</ul>
              ) : <p className="px-5 py-8 text-sm text-muted-foreground">No meetings requested yet.</p>}
            </section>
          </>
        )}
      </div>
    </main>
  );
};

export default ClientPortal;
