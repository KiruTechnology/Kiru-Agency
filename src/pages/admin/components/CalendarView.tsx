import { useState, useMemo } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { EmptyState, FormField, PanelHeading, ActivityRow } from '@/pages/admin/components/ui';

type CalendarViewProps = {
  activities: any[];
  clients: any[];
  meetingRequests: any[];
  canManage: boolean;
  onSave: (activity: any) => Promise<boolean>;
  onMeetingStatus: (requestId: string, status: string) => void;
};

export function CalendarView({
  activities,
  clients,
  meetingRequests,
  canManage,
  onSave,
  onMeetingStatus,
}: CalendarViewProps) {
  const [cursor, setCursor] = useState(
    () => new Date(new Date().getFullYear(), new Date().getMonth(), 1),
  );
  const [selectedDate, setSelectedDate] = useState(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  });
  const days = useMemo(() => {
    const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
    const mondayOffset = (first.getDay() + 6) % 7;
    const start = new Date(cursor.getFullYear(), cursor.getMonth(), 1 - mondayOffset);
    return Array.from(
      { length: 42 },
      (_, index) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + index),
    );
  }, [cursor]);
  const selectedActivities = activities
    .filter((activity) => activity.date === selectedDate)
    .sort((a, b) => a.time.localeCompare(b.time));
  const monthLabel = cursor.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const today = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-${String(new Date().getDate()).padStart(2, '0')}`;
  const moveMonth = (amount: number) =>
    setCursor((month) => new Date(month.getFullYear(), month.getMonth() + amount, 1));
  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-3xl font-semibold">Calendar</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Make room for the conversations that move work forward.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            className="flex items-center gap-2 px-4 py-2 border border-border rounded-lg text-sm font-medium hover:bg-muted"
          >
            Add activity
          </button>
        </div>
      </div>
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(290px,0.75fr)]">
        <section className="min-w-0 border border-border bg-card">
          <div className="flex items-center justify-between border-b border-border px-4 py-4 sm:px-5">
            <div>
              <h2 className="font-display text-lg font-semibold">{monthLabel}</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                {activities.length} scheduled activities
              </p>
            </div>
            <div className="flex gap-1">
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="h-8 w-8"
                onClick={() => moveMonth(-1)}
                aria-label="Previous month"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="h-8 w-8"
                onClick={() => {
                  setCursor(new Date());
                  setSelectedDate(today);
                }}
                aria-label="Go to today"
              >
                Today
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="h-8 w-8"
                onClick={() => moveMonth(1)}
                aria-label="Next month"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
          <div className="grid grid-cols-7 border-b border-border bg-muted/30">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => (
              <div
                key={day}
                className="py-2 text-center text-[10px] font-medium uppercase tracking-wider text-muted-foreground sm:text-xs"
              >
                {day}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7">
            {days.map((date, index) => {
              const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
              const inMonth = date.getMonth() === cursor.getMonth();
              const isSelected = key === selectedDate;
              const dayActivities = activities.filter((activity) => activity.date === key);
              return (
                <Button
                  key={`${key}-${index}`}
                  type="button"
                  variant="ghost"
                  onClick={() => setSelectedDate(key)}
                  aria-pressed={isSelected}
                  className={`relative flex h-[58px] min-w-0 flex-col items-center justify-start gap-1 rounded-none border-b border-r border-border p-1 pt-2 text-xs sm:h-[82px] sm:pt-3 ${isSelected ? 'bg-primary/5' : 'hover:bg-muted/50'} ${!inMonth ? 'text-muted-foreground/45' : ''}`}
                >
                  <span
                    className={`grid h-6 w-6 place-items-center rounded-full tabular-nums ${key === today ? 'bg-gold font-semibold text-navy' : isSelected ? 'bg-primary text-primary-foreground' : ''}`}
                  >
                    {date.getDate()}
                  </span>
                  <span className="flex min-h-1.5 items-center gap-0.5">
                    {dayActivities.slice(0, 3).map((activity) => (
                      <span
                        key={activity.id}
                        className={`h-1 w-1 rounded-full ${activity.kind === 'Deadline' ? 'bg-status-cancelled' : activity.kind === 'Focus time' ? 'bg-status-progress' : 'bg-gold'}`}
                      />
                    ))}
                  </span>
                </Button>
              );
            })}
          </div>
        </section>
        <section className="border border-border bg-card">
          <div className="border-b border-border px-5 py-4">
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Selected day
            </p>
            <h2 className="mt-1 font-display text-lg font-semibold">
              {new Date(selectedDate).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            </h2>
          </div>
          {selectedActivities.length ? (
            <div className="divide-y divide-border">
              {selectedActivities.map((activity) => <ActivityRow key={activity.id} activity={activity} />)}
            </div>
          ) : (
            <div className="px-5 py-9 text-center">
              <span className="mx-auto grid h-10 w-10 place-items-center border border-border text-muted-foreground">
                <CalendarDays className="h-4 w-4" />
              </span>
              <p className="mt-3 text-sm font-medium">Nothing on the calendar</p>
            </div>
          )}
        </section>
        <section className="border border-border bg-card">
          <div className="border-b border-border px-5 py-4">
            <h2 className="font-display text-lg font-semibold">Client meeting requests</h2>
          </div>
          {meetingRequests.length ? (
            <ul className="divide-y divide-border">
              {meetingRequests.map((request) => (
                <li key={request.id} className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
                  <div className="min-w-0">
                    <p className="text-sm font-medium">
                      {request.project} · {request.client}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {new Date(request.requestedAt).toLocaleString()} · {request.durationMinutes} min · {request.status}
                    </p>
                    {request.message && (
                      <p className="mt-2 text-sm text-muted-foreground">{request.message}</p>
                    )}
                  </div>
                  {canManage && request.status === 'pending' && (
                    <div className="flex gap-2">
                      <Button type="button" size="sm" onClick={() => onMeetingStatus(request.id, 'approved')}>
                        Approve
                      </Button>
                      <Button type="button" size="sm" variant="outline" onClick={() => onMeetingStatus(request.id, 'declined')}>
                        Decline
                      </Button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-5 py-8 text-sm text-muted-foreground">No client meeting requests.</p>
          )}
        </section>
      </div>
    </div>
  );
}
