import { useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock,
  Heart,
  ListChecks,
  Lock,
  MapPin,
  Megaphone,
  MessageCircle,
  Settings2,
  Pin,
  Plus,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
} from "lucide-react";
import type { PageKey, Task } from "../types";
import { useClub } from "../lib/store";
import { useSettings } from "../lib/settings";
import {
  dayDiff,
  fmt,
  fmtMonthYear,
  greeting,
  parseISO,
  prettyDate,
  relativeDay,
  relativeShort,
  time12,
  todayISO,
  weekDates,
} from "../lib/date";
import { announceTagTone, priorityDot, priorityTone, typeTone } from "../lib/meta";
import { Avatar, AvatarStack, Badge, Button, ProgressBar } from "../components/ui";
import { ActivityModal, TaskModal } from "../components/modals";
import { cn } from "../utils/cn";

export function Dashboard({ onNavigate }: { onNavigate: (page: PageKey) => void }) {
  const { data, currentUser, toggleRsvp, setTaskStatus, reactToAnnouncement } = useClub();
  const { settings } = useSettings();
  const [activityOpen, setActivityOpen] = useState(false);
  const [taskOpen, setTaskOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState(todayISO());

  const today = todayISO();
  const activeMembers = data.members.filter((m) => m.status === "Active");
  const upcoming = useMemo(
    () =>
      data.activities
        .filter((a) => a.status === "Upcoming" && dayDiff(a.date) >= 0)
        .sort((a, b) => a.date.localeCompare(b.date) || a.start.localeCompare(b.start)),
    [data.activities]
  );
  const flagship = upcoming.find((a) => a.flagship) ?? upcoming[0];
  const openTasks = data.tasks.filter((t) => t.status !== "done");
  const dueThisWeek = openTasks.filter((t) => dayDiff(t.due) <= 7).length;
  const overdue = openTasks.filter((t) => dayDiff(t.due) < 0);
  const focusTasks = [...openTasks]
    .sort((a, b) => a.due.localeCompare(b.due))
    .slice(0, 4);
  const announcements = [...data.announcements]
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.date.localeCompare(a.date))
    .slice(0, 3);
  const week = weekDates(today);
  const weekActivities = week.map((date) =>
    data.activities.filter((a) => a.date === date && a.status !== "Draft")
  );
  const selectedActivities = data.activities
    .filter((a) => a.date === selectedDate && a.status !== "Draft")
    .sort((a, b) => a.start.localeCompare(b.start));
  const attendance = Math.round(
    activeMembers.reduce((sum, member) => sum + member.attendance, 0) / Math.max(1, activeMembers.length)
  );
  const newJoiners = activeMembers.filter((m) => dayDiff(m.joined) >= -120).length;
  const nextEvent = upcoming[0];
  const memberName = (id: string) => data.members.find((m) => m.id === id)?.name ?? "Club member";

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="eyebrow flex items-center gap-2 text-orange-600">
            {greeting()} <span className="h-1 w-1 rounded-full bg-orange-400" /> {prettyDate()}
          </div>
          <h1 className="page-title mt-1.5">
            Akwaaba, {currentUser.name.split(" ")[0]}.{" "}
            <span aria-hidden className="inline-block">
              👋🏾
            </span>
          </h1>
          <p className="mt-1.5 max-w-xl text-[13px] leading-relaxed text-muted">
            Here's the pulse of TUSEME today.{" "}
            {selectedActivities.length > 0
              ? `${selectedActivities.length} thing${selectedActivities.length > 1 ? "s" : ""} on the agenda.`
              : "The floor is yours — plan the next move."}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" onClick={() => onNavigate("speak-out")}>
            <Lock size={14} className="text-teal-600" /> Speak out
          </Button>
          <Button variant="accent" onClick={() => setActivityOpen(true)}>
            <Plus size={15} /> Plan an activity
          </Button>
        </div>
      </div>

      {!settings.setupComplete && (
        <section className="relative overflow-hidden rounded-2xl border border-sun-200 bg-sun-50">
          <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-sun-400 text-plum-950">
              <Settings2 size={16} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[12px] font-bold text-ink">
                Make this workspace yours — add the CCTU crest and FAWE Ghana mark
              </p>
              <p className="mt-0.5 text-[10.5px] leading-relaxed text-ink-soft">
                Six guided steps: club identity, matching colours, logos and partners, leadership, operations
                and review.
              </p>
            </div>
            <Button variant="primary" size="sm" onClick={() => onNavigate("setup")}>
              Start setup <ArrowRight size={13} />
            </Button>
          </div>
        </section>
      )}

      {/* Hero */}
      <section className="relative overflow-hidden rounded-[24px] bg-plum-950 text-white shadow-plum">
        <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-orange-500 sm:h-80 sm:w-80" />
        <div className="pointer-events-none absolute -bottom-28 right-40 h-40 w-40 rounded-full bg-sun-400/90 blur-[1px]" />
        <div className="hero-texture pointer-events-none absolute inset-0 opacity-60" />
        <div className="pointer-events-none absolute right-0 top-0 h-full w-1/2 bg-gradient-to-l from-plum-950/10 to-plum-950" />
        <div className="relative grid gap-7 p-6 sm:p-8 lg:grid-cols-[1.12fr_0.88fr] lg:items-center lg:p-9">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.16em] text-white/75">
              <span className="h-1.5 w-1.5 rounded-full bg-sun-400" /> {settings.clubName} · {settings.meaning}
            </span>
            <h2 className="mt-4 font-display text-[38px] font-extrabold leading-[0.94] tracking-[-0.04em] sm:text-[46px] lg:text-[50px]">
              Speak out.
              <br />
              Be heard.{" "}
              <span className="font-serif font-normal italic tracking-[-0.01em] text-sun-400">Lead change.</span>
            </h2>
            <p className="mt-4 max-w-md text-[12.5px] leading-relaxed text-white/60 sm:text-[13px]">
              A safe space for students, especially young women, to speak up and drive positive change through
              theatre, dialogue and peer mentorship.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <Button variant="yellow" onClick={() => onNavigate("calendar")}>
                <CalendarDays size={15} /> Explore the calendar
              </Button>
              <Button
                variant="outline"
                className="border-white/20 bg-white/[0.06] text-white hover:border-white/35 hover:bg-white/10"
                onClick={() => onNavigate("constitution")}
              >
                Read our constitution
              </Button>
            </div>
            <div className="mt-6 flex items-center gap-3">
              <AvatarStack names={activeMembers.slice(0, 4).map((m) => m.name)} max={4} />
              <div className="text-[10.5px] leading-tight text-white/50">
                <span className="font-bold text-white/85">{activeMembers.length} members strong.</span>
                <br />
                Every voice counts.
              </div>
            </div>
          </div>

          {flagship && (
            <div className="relative">
              <div className="absolute -right-2 -top-3 hidden rounded-full border border-white/20 bg-plum-900/80 px-3 py-1 text-[9px] font-bold uppercase tracking-[0.14em] text-sun-400 backdrop-blur sm:block">
                Flagship event
              </div>
              <div className="rounded-2xl bg-paper p-4 text-ink shadow-lift sm:p-5">
                <div className="flex items-center justify-between gap-3">
                  <Badge tone="orange">
                    <Sparkles size={11} /> Up next
                  </Badge>
                  <span className="text-[10.5px] font-semibold text-muted">
                    {dayDiff(flagship.date) > 45
                      ? fmt(flagship.date, { weekday: "long" })
                      : relativeDay(flagship.date)}
                  </span>
                </div>
                <div className="mt-3 flex items-start gap-3.5">
                  <div className="flex h-[58px] w-[52px] shrink-0 flex-col items-center justify-center rounded-xl bg-plum-900 text-white">
                    <span className="text-[8.5px] font-bold uppercase tracking-[0.12em] text-sun-400">
                      {fmtMonthYear(parseISO(flagship.date).getFullYear(), parseISO(flagship.date).getMonth()).slice(0, 3)}
                    </span>
                    <span className="font-display text-[22px] font-extrabold leading-tight">
                      {parseISO(flagship.date).getDate()}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <p className="text-[13.5px] font-bold leading-snug">{flagship.title}</p>
                    <p className="mt-1.5 flex items-center gap-1.5 text-[10.5px] text-muted">
                      <Clock size={11} className="shrink-0 text-plum-500" />
                      {time12(flagship.start)} – {time12(flagship.end)}
                    </p>
                    <p className="mt-1 flex items-start gap-1.5 text-[10.5px] leading-snug text-muted">
                      <MapPin size={11} className="mt-0.5 shrink-0 text-plum-500" />
                      {flagship.venue}
                    </p>
                  </div>
                </div>
                <div className="mt-4 flex items-center gap-2">
                  <Button
                    size="sm"
                    variant={flagship.rsvpedBy.includes(currentUser.id) ? "soft" : "primary"}
                    className="flex-1"
                    onClick={() => toggleRsvp(flagship.id)}
                  >
                    {flagship.rsvpedBy.includes(currentUser.id) ? (
                      <>
                        <Check size={13} /> You're going
                      </>
                    ) : (
                      "RSVP for this event"
                    )}
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => onNavigate("calendar")}>
                    Details <ArrowUpRight size={12} />
                  </Button>
                </div>
                <p className="mt-2.5 flex items-center gap-1.5 text-[9.5px] text-muted">
                  <Users size={10} /> {flagship.rsvps} students interested · all are welcome
                </p>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Stats */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          icon={<Users size={17} />}
          tint="bg-plum-100 text-plum-700"
          label="Active members"
          value={activeMembers.length}
          foot={`+${newJoiners} joined this semester`}
        />
        <StatCard
          icon={<Sparkles size={17} />}
          tint="bg-orange-100 text-orange-600"
          label="Upcoming activities"
          value={upcoming.length}
          foot={
            nextEvent
              ? relativeDay(nextEvent.date) === "Today"
                ? "One happening today"
                : `Next ${relativeDay(nextEvent.date).toLowerCase()}`
              : "Nothing scheduled yet"
          }
        />
        <StatCard
          icon={<TrendingUp size={17} />}
          tint="bg-teal-100 text-teal-600"
          label="Average attendance"
          value={`${attendance}%`}
          foot="Healthy and growing"
          progress={attendance}
        />
        <StatCard
          icon={<ListChecks size={17} />}
          tint="bg-sun-100 text-sun-600"
          label="Open tasks"
          value={openTasks.length}
          foot={overdue.length > 0 ? `${overdue.length} overdue · ${dueThisWeek} due soon` : `${dueThisWeek} due this week`}
          warn={overdue.length > 0}
        />
      </section>

      {/* Week + right rail */}
      <section className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="card overflow-hidden xl:col-span-7 xl:self-start">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-4 sm:px-5">
            <div>
              <h2 className="font-display text-[16px] font-extrabold tracking-[-0.02em] text-ink">
                The week ahead
              </h2>
              <p className="mt-0.5 text-[11px] text-muted">A daily look at the TUSEME room</p>
            </div>
            <button
              onClick={() => onNavigate("calendar")}
              className="focus-ring inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11.5px] font-bold text-plum-700 transition hover:bg-plum-50"
            >
              Full calendar <ArrowUpRight size={12} />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1.5 px-3 pt-4 sm:gap-2 sm:px-5">
            {week.map((date, index) => {
              const selected = date === selectedDate;
              const isToday = date === today;
              const events = weekActivities[index];
              return (
                <button
                  key={date}
                  onClick={() => setSelectedDate(date)}
                  className={cn(
                    "focus-ring group relative flex flex-col items-center gap-1.5 rounded-xl border py-2.5 transition sm:py-3",
                    selected
                      ? "border-plum-900 bg-plum-900 text-white shadow-sm"
                      : "border-line bg-white text-ink hover:border-plum-200 hover:bg-plum-50/50"
                  )}
                >
                  <span
                    className={cn(
                      "text-[8.5px] font-bold uppercase tracking-[0.1em] sm:text-[9px]",
                      selected ? "text-white/50" : "text-muted"
                    )}
                  >
                    {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][index]}
                  </span>
                  <span className="font-display text-[15px] font-bold leading-none">
                    {parseISO(date).getDate()}
                  </span>
                  <span className="flex h-1.5 items-center gap-0.5">
                    {events.slice(0, 3).map((event) => (
                      <span
                        key={event.id}
                        className={cn(
                          "h-1.5 w-1.5 rounded-full",
                          selected
                            ? "bg-sun-400"
                            : event.type === "Rehearsal"
                              ? "bg-plum-400"
                              : event.type === "Outreach"
                                ? "bg-orange-400"
                                : event.type === "Dialogue"
                                  ? "bg-teal-600"
                                  : "bg-sun-400"
                        )}
                      />
                    ))}
                    {events.length === 0 && (
                      <span className={cn("h-[3px] w-[3px] rounded-full", isToday ? "bg-orange-400" : "bg-transparent")} />
                    )}
                  </span>
                  {isToday && (
                    <span
                      className={cn(
                        "absolute -top-1 right-1 h-1.5 w-1.5 rounded-full",
                        selected ? "bg-sun-400" : "bg-orange-500"
                      )}
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div className="px-3 pb-3 pt-4 sm:px-5 sm:pb-4">
            <div className="mb-2.5 flex items-center justify-between">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
                {selectedDate === today ? "Today" : fmt(selectedDate)} · {selectedActivities.length}{" "}
                {selectedActivities.length === 1 ? "activity" : "activities"}
              </p>
              <button
                onClick={() => setActivityOpen(true)}
                className="inline-flex items-center gap-1 text-[10.5px] font-bold text-orange-600 hover:underline"
              >
                <Plus size={11} /> Add
              </button>
            </div>
            <div className="space-y-2">
              {selectedActivities.length === 0 && (
                <div className="flex items-center gap-3 rounded-xl border border-dashed border-line bg-canvas/50 px-4 py-5">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-white text-plum-400">
                    <CalendarDays size={16} />
                  </span>
                  <div className="flex-1">
                    <p className="text-[12px] font-semibold text-ink">Nothing planned for this day</p>
                    <p className="text-[10.5px] text-muted">A quiet day — or a chance to start something.</p>
                  </div>
                  <Button size="sm" variant="soft" onClick={() => setActivityOpen(true)}>
                    Plan it
                  </Button>
                </div>
              )}
              {selectedActivities.map((activity) => {
                const attending = activity.rsvpedBy.includes(currentUser.id);
                return (
                  <div
                    key={activity.id}
                    className="group flex flex-col gap-2.5 rounded-xl border border-line bg-white p-3 transition hover:border-plum-200 hover:shadow-soft sm:flex-row sm:items-center sm:gap-3"
                  >
                    <div className="flex w-[68px] shrink-0 flex-col justify-center">
                      <span className="text-[10.5px] font-bold text-ink">{time12(activity.start)}</span>
                      <span className="text-[9.5px] text-muted">{time12(activity.end)}</span>
                    </div>
                    <span className={cn("hidden h-9 w-[3px] shrink-0 rounded-full sm:block", typeTone[activity.type] === "plum" ? "bg-plum-500" : "bg-orange-400")} />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge tone={typeTone[activity.type]}>{activity.type}</Badge>
                        {activity.flagship && <Badge tone="sun">Flagship</Badge>}
                      </div>
                      <p className="mt-1 truncate text-[12.5px] font-semibold text-ink">{activity.title}</p>
                      <p className="mt-0.5 flex items-center gap-1 text-[10px] text-muted">
                        <MapPin size={9.5} className="shrink-0" /> {activity.venue}
                      </p>
                    </div>
                    <div className="flex items-center justify-between gap-2 sm:justify-end">
                      <div className="flex items-center gap-1.5">
                        <Avatar name={memberName(activity.leadId)} size="xs" />
                        <span className="hidden text-[9.5px] text-muted lg:block">
                          {memberName(activity.leadId).split(" ")[0]}
                        </span>
                      </div>
                      <Button
                        size="sm"
                        variant={attending ? "soft" : "outline"}
                        onClick={() => toggleRsvp(activity.id)}
                        className="text-[10.5px]"
                      >
                        {attending ? (
                          <>
                            <Check size={11} /> Going
                          </>
                        ) : (
                          "RSVP"
                        )}
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="flex items-center justify-between border-t border-line bg-canvas/40 px-4 py-3 sm:px-5">
            <p className="text-[10.5px] text-muted">
              {data.activities.filter((a) => a.status === "Upcoming").length} upcoming in total
            </p>
            <div className="flex items-center gap-2.5 text-[9px] text-muted">
              <span className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-plum-400" /> Rehearsal</span>
              <span className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-orange-400" /> Outreach</span>
              <span className="hidden items-center gap-1 sm:flex"><span className="h-1.5 w-1.5 rounded-full bg-teal-600" /> Dialogue</span>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-4 xl:col-span-5">
          <div className="relative overflow-hidden rounded-2xl bg-sun-400 p-5 text-plum-950 shadow-soft">
            <div className="pointer-events-none absolute -bottom-12 -right-8 h-36 w-36 rounded-full bg-orange-500/30" />
            <div className="pointer-events-none absolute right-5 top-4 text-[64px] font-serif leading-none text-plum-950/10">
              “
            </div>
            <div className="relative">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-plum-950/90 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.12em] text-sun-400">
                  <Lock size={10} /> Confidential
                </span>
                <Sparkles size={15} className="text-plum-900/50" />
              </div>
              <h3 className="mt-3.5 max-w-[260px] font-display text-[22px] font-extrabold leading-[1.05] tracking-[-0.025em]">
                A safe space to be heard.
              </h3>
              <p className="mt-2 max-w-[300px] text-[11.5px] leading-relaxed text-plum-950/70">
                Something on your mind? The welfare team is ready to listen — without judgement, and
                anonymously if you prefer.
              </p>
              <div className="mt-4 flex items-center gap-2">
                <Button
                  variant="primary"
                  size="sm"
                  className="flex-1 justify-between"
                  onClick={() => onNavigate("speak-out")}
                >
                  Share a concern <ArrowRight size={13} />
                </Button>
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-plum-950/10 text-plum-900">
                  <MessageCircle size={15} />
                </span>
              </div>
              <p className="mt-2.5 flex items-center gap-1.5 text-[9px] font-semibold text-plum-950/55">
                <ShieldCheck size={10} /> Name optional · We respond within 48 hours
              </p>
            </div>
          </div>

          <div className="card flex-1 overflow-hidden">
            <div className="flex items-center justify-between border-b border-line px-4 py-3.5">
              <div>
                <h3 className="font-display text-[14.5px] font-extrabold tracking-[-0.01em] text-ink">
                  Coming up
                </h3>
                <p className="text-[10.5px] text-muted">Next on the club's calendar</p>
              </div>
              <button
                onClick={() => onNavigate("activities")}
                className="text-[10.5px] font-bold text-plum-700 hover:underline"
              >
                View all
              </button>
            </div>
            <div className="divide-y divide-line/70">
              {upcoming
                .filter((a) => a.id !== flagship?.id)
                .slice(0, 3)
                .map((activity) => (
                  <button
                    key={activity.id}
                    onClick={() => onNavigate("calendar")}
                    className="flex w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-canvas/60"
                  >
                    <div className="flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-lg border border-line bg-canvas/60">
                      <span className="text-[8px] font-bold uppercase tracking-wide text-orange-600">
                        {fmt(activity.date, { weekday: undefined, month: "short" }).split(" ")[1]}
                      </span>
                      <span className="font-display text-[13px] font-extrabold leading-none text-ink">
                        {parseISO(activity.date).getDate()}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[11.5px] font-semibold text-ink">{activity.title}</p>
                      <p className="mt-0.5 flex items-center gap-1 text-[10px] text-muted">
                        <Clock size={9} /> {time12(activity.start)} · {activity.type}
                      </p>
                    </div>
                    <ArrowUpRight size={13} className="shrink-0 text-muted/50" />
                  </button>
                ))}
            </div>
          </div>
        </div>
      </section>

      {/* Tasks + announcements */}
      <section className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="card overflow-hidden xl:col-span-7 xl:self-start">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-4 sm:px-5">
            <div>
              <h2 className="font-display text-[16px] font-extrabold tracking-[-0.02em] text-ink">
                Tasks in motion
              </h2>
              <p className="mt-0.5 text-[11px] text-muted">
                {openTasks.length} open · {data.tasks.filter((t) => t.status === "done").length} completed
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <Button size="sm" variant="outline" onClick={() => setTaskOpen(true)}>
                <Plus size={12} /> Task
              </Button>
              <button
                onClick={() => onNavigate("tasks")}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11.5px] font-bold text-plum-700 transition hover:bg-plum-50"
              >
                Board <ArrowUpRight size={12} />
              </button>
            </div>
          </div>
          <div className="divide-y divide-line/70">
            {focusTasks.map((task: Task) => {
              const member = data.members.find((m) => m.id === task.assigneeId);
              const isOverdue = dayDiff(task.due) < 0;
              return (
                <div key={task.id} className="group flex items-center gap-3 px-4 py-3 transition hover:bg-canvas/50 sm:px-5">
                  <button
                    onClick={() => setTaskStatus(task.id, "done")}
                    aria-label={`Complete ${task.title}`}
                    className="grid h-[18px] w-[18px] shrink-0 place-items-center rounded-[5px] border-[1.5px] border-ink/20 text-white transition hover:border-plum-600 hover:bg-plum-50"
                  >
                    <Check size={11} className="opacity-0 transition group-hover:opacity-40" />
                  </button>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12px] font-semibold text-ink">{task.title}</p>
                    <p className="mt-0.5 flex items-center gap-1.5 text-[10px] text-muted">
                      <span className={cn("h-1.5 w-1.5 rounded-full", priorityDot[task.priority])} />
                      {task.category}
                      <span className="text-line">·</span>
                      <span className={cn(isOverdue && "font-semibold text-rose-600")}>
                        {isOverdue ? "Overdue " : "Due "}
                        {relativeShort(task.due)}
                      </span>
                    </p>
                  </div>
                  <Badge tone={priorityTone[task.priority]} className="hidden sm:inline-flex">
                    {task.priority}
                  </Badge>
                  <Avatar name={member?.name ?? "Club member"} size="xs" />
                </div>
              );
            })}
            {focusTasks.length === 0 && (
              <div className="px-5 py-8 text-center">
                <CheckCircle2 size={22} className="mx-auto text-green-600" />
                <p className="mt-2 text-[12px] font-semibold text-ink">Everything is complete</p>
                <p className="text-[10.5px] text-muted">The club is in good shape. Add the next task when you're ready.</p>
              </div>
            )}
          </div>
          <div className="flex items-center justify-between border-t border-line bg-canvas/40 px-4 py-2.5 sm:px-5">
            <p className="flex items-center gap-1.5 text-[10px] text-muted">
              <AlertCircle size={11} className={overdue.length ? "text-rose-600" : "text-muted"} />
              {overdue.length} overdue · {dueThisWeek} due this week
            </p>
            <ProgressBar
              value={(data.tasks.filter((t) => t.status === "done").length / Math.max(1, data.tasks.length)) * 100}
              tone="green"
              className="w-24"
            />
          </div>
        </div>

        <div className="card overflow-hidden xl:col-span-5 xl:self-start">
          <div className="flex items-center justify-between border-b border-line px-4 py-4">
            <div>
              <h2 className="flex items-center gap-1.5 font-display text-[16px] font-extrabold tracking-[-0.02em] text-ink">
                Club notices
              </h2>
              <p className="mt-0.5 text-[11px] text-muted">Announcements from the executive</p>
            </div>
            <button
              onClick={() => onNavigate("announcements")}
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11.5px] font-bold text-plum-700 transition hover:bg-plum-50"
            >
              View all <ArrowUpRight size={12} />
            </button>
          </div>
          <div className="divide-y divide-line/70">
            {announcements.map((announcement) => {
              const author = data.members.find((m) => m.id === announcement.authorId);
              return (
                <div
                  key={announcement.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => onNavigate("announcements")}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") onNavigate("announcements");
                  }}
                  className={cn(
                    "block w-full cursor-pointer px-4 py-3.5 text-left transition hover:bg-canvas/60 focus-visible:bg-canvas/60 focus-visible:outline-none",
                    announcement.pinned && "border-l-2 border-orange-500 bg-orange-50/30"
                  )}
                >
                  <div className="flex items-center gap-1.5">
                    {announcement.pinned && <Pin size={10} className="text-orange-600" />}
                    <Badge tone={announceTagTone[announcement.tag] ?? "neutral"}>{announcement.tag}</Badge>
                    <span className="ml-auto text-[9.5px] text-muted">{relativeShort(announcement.date)}</span>
                  </div>
                  <p className="mt-1.5 text-[12px] font-semibold leading-snug text-ink">{announcement.title}</p>
                  <p className="mt-1 line-clamp-1 text-[10.5px] leading-relaxed text-muted">{announcement.body}</p>
                  <div className="mt-2 flex items-center gap-2">
                    <Avatar name={author?.name ?? "Exec"} size="xs" />
                    <span className="text-[9.5px] font-medium text-ink-soft">{author?.name}</span>
                    <button
                      onClick={(event) => {
                        event.stopPropagation();
                        reactToAnnouncement(announcement.id);
                      }}
                      className="ml-auto inline-flex items-center gap-1 rounded-full bg-canvas px-2 py-0.5 text-[9.5px] font-semibold text-ink-soft transition hover:bg-plum-100 hover:text-plum-700"
                    >
                      <Heart size={10} /> {announcement.reactions}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="border-t border-line bg-canvas/40 px-4 py-2.5">
            <p className="flex items-center gap-1.5 text-[10px] text-muted">
              <Megaphone size={11} /> Posted by the executive committee
            </p>
          </div>
        </div>
      </section>

      {/* Community */}
      <section className="relative overflow-hidden rounded-2xl bg-plum-900 text-white">
        <div className="grid md:grid-cols-[1.05fr_0.95fr]">
          <div className="relative z-10 p-6 sm:p-8">
            <div className="eyebrow text-sun-400">Our community</div>
            <h2 className="mt-2 max-w-sm font-display text-[26px] font-extrabold leading-[1.05] tracking-[-0.03em] sm:text-[30px]">
              We rehearse the change we want to see.
            </h2>
            <p className="mt-3 max-w-md text-[11.5px] leading-relaxed text-white/55">
              Theatre is our language. Dialogue is our method. Every rehearsal is a small act of courage —
              and every member shapes what comes next.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <Button variant="yellow" size="sm" onClick={() => onNavigate("activities")}>
                Explore our activities <ArrowRight size={13} />
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="border-white/20 bg-transparent text-white hover:bg-white/10"
                onClick={() => onNavigate("members")}
              >
                Meet the team
              </Button>
            </div>
            <div className="mt-5 flex items-center gap-4 text-[9.5px] uppercase tracking-[0.1em] text-white/40">
              <span>
                <strong className="block font-display text-[17px] font-extrabold normal-case tracking-normal text-white">
                  {data.activities.length}
                </strong>
                activities
              </span>
              <span className="h-7 w-px bg-white/15" />
              <span>
                <strong className="block font-display text-[17px] font-extrabold normal-case tracking-normal text-white">
                  {data.members.filter((m) => m.status === "Active").length}
                </strong>
                members
              </span>
              <span className="h-7 w-px bg-white/15" />
              <span>
                <strong className="block font-display text-[17px] font-extrabold normal-case tracking-normal text-white">
                  3
                </strong>
                year groups
              </span>
            </div>
          </div>
          <div className="relative min-h-[190px]">
            <img
              src="./images/community-circle.jpg"
              alt="TUSEME members in a participatory theatre circle"
              className="absolute inset-0 h-full w-full object-cover"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-plum-900 via-plum-900/30 to-transparent" />
            <div className="absolute bottom-4 right-4 max-w-[210px] rounded-xl border border-white/20 bg-plum-950/75 p-3 backdrop-blur-md">
              <p className="font-serif text-[14px] italic leading-snug text-sun-400">
                “When one of us speaks, all of us are heard.”
              </p>
              <p className="mt-1.5 text-[8.5px] uppercase tracking-[0.12em] text-white/45">
                TUSEME ensemble
              </p>
            </div>
          </div>
        </div>
      </section>

      <ActivityModal open={activityOpen} onClose={() => setActivityOpen(false)} defaultDate={selectedDate} />
      <TaskModal open={taskOpen} onClose={() => setTaskOpen(false)} />
    </div>
  );
}

function StatCard({
  icon,
  tint,
  label,
  value,
  foot,
  progress,
  warn,
}: {
  icon: React.ReactNode;
  tint: string;
  label: string;
  value: number | string;
  foot: string;
  progress?: number;
  warn?: boolean;
}) {
  return (
    <div className="card p-3.5 sm:p-4">
      <div className="flex items-start justify-between gap-2">
        <span className={cn("grid h-8.5 w-8.5 place-items-center rounded-lg", tint)}>{icon}</span>
        <span className="text-[8.5px] font-bold uppercase tracking-[0.1em] text-muted/70">This term</span>
      </div>
      <p className="mt-2.5 font-display text-[24px] font-extrabold leading-none tracking-[-0.02em] text-ink">
        {value}
      </p>
      <p className="mt-0.5 text-[11px] font-semibold text-ink-soft">{label}</p>
      {typeof progress === "number" && <ProgressBar value={progress} tone="teal" className="mt-2.5" />}
      <p className={cn("mt-2 text-[9.5px] leading-tight text-muted", warn && "font-semibold text-rose-600")}>{foot}</p>
    </div>
  );
}
