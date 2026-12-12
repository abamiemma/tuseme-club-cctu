import { useMemo, useState } from "react";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  Pencil,
  Plus,
  Sparkles,
  Users,
} from "lucide-react";
import type { Activity, ActivityType } from "../types";
import { useClub } from "../lib/store";
import {
  MONTHS,
  WEEKDAYS,
  addMonths,
  dayDiff,
  fmt,
  fmtLong,
  monthMatrix,
  parseISO,
  relativeDay,
  time12,
  todayISO,
} from "../lib/date";
import { typeTone } from "../lib/meta";
import { Avatar, Badge, Button, EmptyState, PageHeader } from "../components/ui";
import { ActivityModal } from "../components/modals";
import { cn } from "../utils/cn";

const typeFilters: ("All" | ActivityType)[] = [
  "All",
  "Rehearsal",
  "Workshop",
  "Dialogue",
  "Outreach",
  "Performance",
  "Meeting",
  "Fundraiser",
  "Launch",
];

export function CalendarPage() {
  const { data, currentUser, toggleRsvp } = useClub();
  const now = parseISO(todayISO());
  const [cursor, setCursor] = useState({ year: now.getFullYear(), month: now.getMonth() });
  const [selectedDate, setSelectedDate] = useState(todayISO());
  const [filter, setFilter] = useState<"All" | ActivityType>("All");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Activity | null>(null);

  const cells = useMemo(() => monthMatrix(cursor.year, cursor.month), [cursor]);
  const monthActivities = data.activities.filter((activity) => {
    const date = parseISO(activity.date);
    return date.getFullYear() === cursor.year && date.getMonth() === cursor.month;
  });
  const filteredActivities = data.activities.filter((a) => filter === "All" || a.type === filter);
  const eventsOn = (date: string) =>
    filteredActivities
      .filter((activity) => activity.date === date)
      .sort((a, b) => a.start.localeCompare(b.start));
  const selectedActivities = eventsOn(selectedDate);
  const memberName = (id: string) => data.members.find((m) => m.id === id)?.name ?? "Club member";

  const openNew = () => {
    setEditing(null);
    setModalOpen(true);
  };
  const openEdit = (activity: Activity) => {
    setEditing(activity);
    setModalOpen(true);
  };
  const moveMonth = (amount: number) => setCursor(addMonths(cursor.year, cursor.month, amount));
  const goToday = () => {
    setCursor({ year: now.getFullYear(), month: now.getMonth() });
    setSelectedDate(todayISO());
  };
  const chooseDay = (date: string, inMonth: boolean) => {
    setSelectedDate(date);
    if (!inMonth) {
      const parsed = parseISO(date);
      setCursor({ year: parsed.getFullYear(), month: parsed.getMonth() });
    }
  };

  const typeCounts = monthActivities.reduce<Record<string, number>>((acc, activity) => {
    acc[activity.type] = (acc[activity.type] ?? 0) + 1;
    return acc;
  }, {});

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="Plan & gather"
        title="Club calendar"
        description="Rehearsals, dialogues, outreach and every moment in between. Click a day to see what's happening."
        actions={
          <>
            <Button variant="outline" onClick={goToday}>
              Today
            </Button>
            <Button variant="accent" onClick={openNew}>
              <Plus size={15} /> New activity
            </Button>
          </>
        }
      />

      <div className="no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-0.5">
        {typeFilters.map((type) => (
          <button
            key={type}
            onClick={() => setFilter(type)}
            className={cn(
              "focus-ring inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold transition",
              filter === type
                ? "border-plum-900 bg-plum-900 text-white"
                : "border-line bg-white text-ink-soft hover:border-plum-200 hover:bg-plum-50"
            )}
          >
            {type !== "All" && (
              <span
                className={cn(
                  "h-1.5 w-1.5 rounded-full",
                  type === "Rehearsal"
                    ? "bg-plum-400"
                    : type === "Outreach"
                      ? "bg-orange-400"
                      : type === "Dialogue"
                        ? "bg-teal-500"
                        : type === "Performance"
                          ? "bg-rose-500"
                          : type === "Launch"
                            ? "bg-green-500"
                            : "bg-sun-400"
                )}
              />
            )}
            {type}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="card overflow-hidden xl:col-span-9">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3.5 sm:px-5">
            <div className="flex items-center gap-2">
              <button
                onClick={() => moveMonth(-1)}
                className="focus-ring grid h-8 w-8 place-items-center rounded-lg border border-line text-ink-soft transition hover:bg-plum-50 hover:text-plum-700"
                aria-label="Previous month"
              >
                <ChevronLeft size={15} />
              </button>
              <h2 className="min-w-[130px] text-center font-display text-[15px] font-extrabold tracking-[-0.01em] text-ink sm:min-w-[160px] sm:text-[16px]">
                {MONTHS[cursor.month]} {cursor.year}
              </h2>
              <button
                onClick={() => moveMonth(1)}
                className="focus-ring grid h-8 w-8 place-items-center rounded-lg border border-line text-ink-soft transition hover:bg-plum-50 hover:text-plum-700"
                aria-label="Next month"
              >
                <ChevronRight size={15} />
              </button>
            </div>
            <div className="flex items-center gap-2 text-[10.5px] text-muted">
              <span className="flex items-center gap-1.5">
                <span className="grid h-4 w-4 place-items-center rounded-full bg-plum-900 text-[7px] font-bold text-white">
                  {monthActivities.length}
                </span>
                activities this month
              </span>
              <span className="hidden h-3 w-px bg-line sm:block" />
              <span className="hidden sm:block">{monthActivities.filter((a) => a.type === "Outreach").length} outreach</span>
            </div>
          </div>

          <div className="grid grid-cols-7 border-b border-line bg-canvas/50">
            {WEEKDAYS.map((day) => (
              <div
                key={day}
                className="py-2.5 text-center text-[9px] font-bold uppercase tracking-[0.12em] text-muted sm:text-[10px]"
              >
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7">
            {cells.map((cell) => {
              const events = eventsOn(cell.date);
              const isToday = cell.date === todayISO();
              const isSelected = cell.date === selectedDate;
              return (
                <button
                  key={cell.date}
                  onClick={() => chooseDay(cell.date, cell.inMonth)}
                  className={cn(
                    "group relative min-h-[68px] border-b border-r border-line/70 p-1.5 text-left transition last:border-r-0 hover:bg-plum-50/40 sm:min-h-[104px] sm:p-2",
                    !cell.inMonth && "bg-canvas/30",
                    isSelected && "bg-plum-50/80"
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={cn(
                        "grid h-5 w-5 place-items-center rounded-full text-[10.5px] font-semibold sm:h-6 sm:w-6 sm:text-[11.5px]",
                        !cell.inMonth && "text-muted/40",
                        cell.inMonth && !isToday && "text-ink",
                        isToday && "bg-orange-500 font-bold text-white",
                        isSelected && !isToday && "bg-plum-100 text-plum-800"
                      )}
                    >
                      {cell.day}
                    </span>
                    {events.length > 0 && (
                      <span className="hidden text-[8.5px] font-semibold text-muted/60 sm:block">
                        {events.length}
                      </span>
                    )}
                  </div>
                  <div className="mt-1 space-y-0.5 sm:mt-1.5 sm:space-y-1">
                    {events.slice(0, 2).map((activity) => (
                      <span
                        key={activity.id}
                        onClick={(event) => {
                          event.stopPropagation();
                          openEdit(activity);
                        }}
                        className={cn(
                          "flex items-center gap-1 overflow-hidden rounded px-1 py-0.5 text-[9.5px] font-semibold transition hover:brightness-[0.98] sm:px-1.5 sm:py-1",
                          activity.type === "Rehearsal"
                            ? "bg-plum-100 text-plum-800"
                            : activity.type === "Outreach"
                              ? "bg-orange-100 text-orange-700"
                              : activity.type === "Dialogue"
                                ? "bg-teal-100 text-teal-600"
                                : activity.type === "Performance"
                                  ? "bg-rose-100 text-rose-600"
                                  : activity.type === "Launch"
                                    ? "bg-green-100 text-green-600"
                                    : activity.type === "Fundraiser"
                                      ? "bg-sun-100 text-sun-600"
                                      : "bg-ink/[0.06] text-ink-soft"
                        )}
                      >
                        <span className="hidden h-1 w-1 shrink-0 rounded-full bg-current sm:block" />
                        <span className="truncate">{activity.title}</span>
                      </span>
                    ))}
                    {events.length > 2 && (
                      <span className="block px-1 text-[8.5px] font-semibold text-muted">
                        +{events.length - 2} more
                      </span>
                    )}
                    {events.length > 0 && (
                      <span className="flex gap-0.5 px-1 sm:hidden">
                        {events.slice(0, 3).map((a) => (
                          <span key={a.id} className="h-1 w-1 rounded-full bg-orange-400" />
                        ))}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-4 xl:col-span-3">
          <div className="card overflow-hidden">
            <div className="border-b border-line px-4 py-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="eyebrow text-orange-600">{relativeDay(selectedDate)}</p>
                  <h3 className="mt-1 font-display text-[16px] font-extrabold leading-tight tracking-[-0.02em] text-ink">
                    {fmtLong(selectedDate).replace(/,.*$/, "")} {parseISO(selectedDate).getDate()}
                  </h3>
                  <p className="text-[10.5px] text-muted">
                    {MONTHS[parseISO(selectedDate).getMonth()]} ·{" "}
                    {selectedActivities.length} {selectedActivities.length === 1 ? "activity" : "activities"}
                  </p>
                </div>
                <button
                  onClick={openNew}
                  className="focus-ring grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-plum-900 text-white transition hover:bg-plum-800"
                  aria-label="Add activity on this day"
                >
                  <Plus size={15} />
                </button>
              </div>
            </div>
            <div className="max-h-[420px] overflow-y-auto">
              {selectedActivities.length === 0 ? (
                <div className="px-4 py-8 text-center">
                  <span className="mx-auto grid h-10 w-10 place-items-center rounded-xl bg-canvas text-plum-400">
                    <CalendarDays size={18} />
                  </span>
                  <p className="mt-2.5 text-[12px] font-semibold text-ink">A clear day</p>
                  <p className="mt-1 text-[10.5px] leading-relaxed text-muted">
                    Nothing is planned. Use the space for a rehearsal, a check-in or rest.
                  </p>
                  <Button size="sm" variant="soft" className="mt-3" onClick={openNew}>
                    <Plus size={12} /> Plan something
                  </Button>
                </div>
              ) : (
                <div className="divide-y divide-line/70">
                  {selectedActivities.map((activity) => {
                    const attending = activity.rsvpedBy.includes(currentUser.id);
                    const past = dayDiff(activity.date) < 0;
                    return (
                      <div key={activity.id} className="px-4 py-3.5">
                        <div className="flex items-start justify-between gap-2">
                          <Badge tone={typeTone[activity.type]}>{activity.type}</Badge>
                          <button
                            onClick={() => openEdit(activity)}
                            className="text-muted transition hover:text-plum-700"
                            aria-label={`Edit ${activity.title}`}
                          >
                            <Pencil size={12.5} />
                          </button>
                        </div>
                        <p className="mt-2 text-[12px] font-bold leading-snug text-ink">{activity.title}</p>
                        <p className="mt-1 flex items-center gap-1.5 text-[10px] text-muted">
                          <Clock size={10} /> {time12(activity.start)} – {time12(activity.end)}
                        </p>
                        <p className="mt-1 flex items-start gap-1.5 text-[10px] leading-snug text-muted">
                          <MapPin size={10} className="mt-0.5 shrink-0" /> {activity.venue}
                        </p>
                        <div className="mt-2.5 flex items-center gap-2">
                          <Avatar name={memberName(activity.leadId)} size="xs" />
                          <span className="text-[9.5px] text-muted">{memberName(activity.leadId)}</span>
                          <span className="ml-auto flex items-center gap-1 text-[9.5px] text-muted">
                            <Users size={9.5} /> {activity.rsvps}
                          </span>
                        </div>
                        {!past && activity.status === "Upcoming" && (
                          <Button
                            size="sm"
                            variant={attending ? "soft" : "outline"}
                            className="mt-2.5 w-full text-[10.5px]"
                            onClick={() => toggleRsvp(activity.id)}
                          >
                            {attending ? "You're going" : "RSVP to attend"}
                          </Button>
                        )}
                        {past && (
                          <p className="mt-2 rounded-lg bg-canvas/70 px-2 py-1 text-center text-[9px] font-semibold uppercase tracking-wide text-muted">
                            Completed · {activity.rsvps} attended
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-plum-100 bg-plum-50 p-4">
            <div className="flex items-center gap-2">
              <span className="grid h-7 w-7 place-items-center rounded-lg bg-white text-plum-700">
                <Sparkles size={13} />
              </span>
              <p className="text-[11.5px] font-bold text-plum-900">This month in numbers</p>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <div className="rounded-lg bg-white px-3 py-2">
                <p className="font-display text-[17px] font-extrabold text-plum-900">{monthActivities.length}</p>
                <p className="text-[9px] uppercase tracking-[0.08em] text-muted">activities</p>
              </div>
              <div className="rounded-lg bg-white px-3 py-2">
                <p className="font-display text-[17px] font-extrabold text-plum-900">
                  {monthActivities.reduce((sum, a) => sum + a.rsvps, 0)}
                </p>
                <p className="text-[9px] uppercase tracking-[0.08em] text-muted">sign-ups</p>
              </div>
            </div>
            <div className="mt-3 space-y-1.5">
              {Object.entries(typeCounts)
                .slice(0, 4)
                .map(([type, count]) => (
                  <div key={type} className="flex items-center justify-between text-[10px]">
                    <span className="flex items-center gap-1.5 text-ink-soft">
                      <span className="h-1.5 w-1.5 rounded-full bg-orange-400" /> {type}
                    </span>
                    <span className="font-semibold text-muted">{count}</span>
                  </div>
                ))}
              {Object.keys(typeCounts).length === 0 && (
                <p className="text-[10px] text-muted">No activities in this month yet.</p>
              )}
            </div>
          </div>

          <div className="flex items-start gap-2 px-1">
            <span className="mt-0.5 h-1.5 w-1.5 shrink-0 rounded-full bg-orange-400" />
            <p className="text-[9.5px] leading-relaxed text-muted">
              Ordinary meetings need 3 days' notice; emergency meetings need 24 hours.
            </p>
          </div>
        </div>
      </div>

      {monthActivities.length === 0 && (
        <EmptyState
          icon={<CalendarDays size={18} />}
          title={`No activities in ${MONTHS[cursor.month]} yet`}
          description="Start with a rehearsal, a Speak Out circle or a planning meeting."
          action={
            <Button variant="accent" size="sm" onClick={openNew}>
              <Plus size={13} /> Plan the first one
            </Button>
          }
        />
      )}

      <ActivityModal open={modalOpen} onClose={() => setModalOpen(false)} activity={editing} defaultDate={selectedDate} />
      <p className="text-center text-[9.5px] text-muted/70 sm:hidden">
        Showing {fmt(todayISO())} · filter {filter === "All" ? "all types" : filter}
      </p>
    </div>
  );
}
