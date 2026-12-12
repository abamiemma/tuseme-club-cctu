import { useMemo, useState } from "react";
import {
  ArrowUpRight,
  CalendarDays,
  Check,
  Clock,
  MapPin,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Users,
  Wand2,
} from "lucide-react";
import type { Activity, ActivityType, PageKey } from "../types";
import { useClub } from "../lib/store";
import { fmt, relativeDay, time12 } from "../lib/date";
import { typeBar, typeTone } from "../lib/meta";
import { Avatar, Badge, Button, EmptyState, PageHeader, ProgressBar, Select, TextInput } from "../components/ui";
import { ActivityModal } from "../components/modals";
import { cn } from "../utils/cn";

type StatusFilter = "All" | "Upcoming" | "Completed" | "Draft";

export function Activities({ onNavigate }: { onNavigate: (page: PageKey) => void }) {
  const { data, currentUser, toggleRsvp } = useClub();
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");
  const [typeFilter, setTypeFilter] = useState<"All" | ActivityType>("All");
  const [query, setQuery] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Activity | null>(null);

  const flagship =
    data.activities.find((a) => a.flagship && a.status === "Upcoming") ??
    data.activities.find((a) => a.status === "Upcoming");
  const activities = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.activities
      .filter((a) => statusFilter === "All" || a.status === statusFilter)
      .filter((a) => typeFilter === "All" || a.type === typeFilter)
      .filter(
        (a) =>
          !q ||
          a.title.toLowerCase().includes(q) ||
          a.venue.toLowerCase().includes(q) ||
          a.description.toLowerCase().includes(q)
      )
      .sort((a, b) => {
        if (a.status === "Upcoming" && b.status !== "Upcoming") return -1;
        if (b.status === "Upcoming" && a.status !== "Upcoming") return 1;
        return a.date.localeCompare(b.date);
      });
  }, [data.activities, statusFilter, typeFilter, query]);

  const upcoming = data.activities.filter((a) => a.status === "Upcoming");
  const completed = data.activities.filter((a) => a.status === "Completed");
  const totalRsvps = data.activities.reduce((sum, a) => sum + a.rsvps, 0);
  const memberName = (id: string) => data.members.find((m) => m.id === id)?.name ?? "Club member";
  const featuredAttending = flagship ? flagship.rsvpedBy.includes(currentUser.id) : false;

  const openNew = () => {
    setEditing(null);
    setModalOpen(true);
  };
  const openEdit = (activity: Activity) => {
    setEditing(activity);
    setModalOpen(true);
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="Our programme"
        title="Activities & rehearsals"
        description="The work behind the words — participatory theatre, workshops, outreach and the spaces where we practise speaking out."
        actions={
          <Button variant="accent" onClick={openNew}>
            <Plus size={15} /> New activity
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: "Upcoming", value: upcoming.length, tint: "bg-plum-100 text-plum-700", icon: <CalendarDays size={15} /> },
          { label: "Completed", value: completed.length, tint: "bg-green-100 text-green-600", icon: <Check size={15} /> },
          { label: "Total sign-ups", value: totalRsvps, tint: "bg-orange-100 text-orange-600", icon: <Users size={15} /> },
          { label: "Creative sessions", value: data.activities.filter((a) => ["Rehearsal", "Performance"].includes(a.type)).length, tint: "bg-sun-100 text-sun-600", icon: <Wand2 size={15} /> },
        ].map((stat) => (
          <div key={stat.label} className="card flex items-center gap-3 p-3.5">
            <span className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-lg", stat.tint)}>{stat.icon}</span>
            <div>
              <p className="font-display text-[20px] font-extrabold leading-none text-ink">{stat.value}</p>
              <p className="mt-0.5 text-[10.5px] font-semibold text-muted">{stat.label}</p>
            </div>
          </div>
        ))}
      </div>

      {flagship && (
        <section className="card relative overflow-hidden">
          <div className="grid md:grid-cols-[0.92fr_1.08fr]">
            <div className="relative min-h-[210px] overflow-hidden">
              <img
                src={flagship.type === "Outreach" ? "./images/outreach.jpg" : "./images/community-circle.jpg"}
                alt="TUSEME members taking part in a club activity"
                className="absolute inset-0 h-full w-full object-cover"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-plum-950/70 via-plum-950/10 to-transparent md:bg-gradient-to-r md:from-transparent md:via-transparent md:to-paper" />
              <div className="absolute left-4 top-4 flex items-center gap-1.5 rounded-full bg-plum-950/85 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.12em] text-sun-400 backdrop-blur">
                <Sparkles size={11} /> Flagship · {flagship.type}
              </div>
              <div className="absolute bottom-4 left-4 rounded-xl bg-white/95 px-3 py-2 text-plum-950 shadow-lift backdrop-blur">
                <p className="text-[8.5px] font-bold uppercase tracking-[0.12em] text-orange-600">
                  {fmt(flagship.date, { weekday: undefined })}
                </p>
                <p className="font-display text-[16px] font-extrabold leading-tight">
                  {time12(flagship.start)}
                </p>
              </div>
            </div>
            <div className="flex flex-col justify-center p-5 sm:p-7">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone={typeTone[flagship.type]}>{flagship.type}</Badge>
                <Badge tone={flagship.status === "Upcoming" ? "green" : "neutral"}>{flagship.status}</Badge>
                <span className="text-[10px] font-semibold text-muted">{relativeDay(flagship.date)}</span>
              </div>
              <h2 className="mt-3 font-display text-[24px] font-extrabold leading-[1.08] tracking-[-0.03em] text-ink sm:text-[28px]">
                {flagship.title}
              </h2>
              <p className="mt-2 max-w-lg text-[11.5px] leading-relaxed text-muted">{flagship.description}</p>
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[10.5px] text-ink-soft">
                <span className="flex items-center gap-1.5">
                  <Clock size={11} className="text-orange-500" /> {time12(flagship.start)} – {time12(flagship.end)}
                </span>
                <span className="flex items-center gap-1.5">
                  <MapPin size={11} className="text-orange-500" /> {flagship.venue}
                </span>
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <Button
                  variant={featuredAttending ? "soft" : "primary"}
                  onClick={() => toggleRsvp(flagship.id)}
                >
                  {featuredAttending ? (
                    <>
                      <Check size={14} /> You're on the list
                    </>
                  ) : (
                    "RSVP for this activity"
                  )}
                </Button>
                <Button variant="outline" onClick={() => onNavigate("calendar")}>
                  Calendar <ArrowUpRight size={13} />
                </Button>
                <button
                  onClick={() => openEdit(flagship)}
                  className="focus-ring inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-[11.5px] font-semibold text-muted transition hover:bg-canvas hover:text-ink"
                >
                  <Pencil size={12} /> Edit details
                </button>
              </div>
              <div className="mt-4 flex items-center gap-3 border-t border-line pt-3">
                <div className="flex items-center gap-1.5">
                  <Avatar name={memberName(flagship.leadId)} size="xs" />
                  <span className="text-[9.5px] text-muted">
                    Led by {memberName(flagship.leadId)}
                  </span>
                </div>
                <span className="ml-auto text-[9.5px] font-semibold text-ink-soft">
                  {flagship.rsvps}/{flagship.capacity} signed up
                </span>
              </div>
            </div>
          </div>
        </section>
      )}

      <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="no-scrollbar flex gap-1 overflow-x-auto rounded-xl border border-line bg-white p-1">
            {(["All", "Upcoming", "Completed", "Draft"] as StatusFilter[]).map((status) => {
              const count = data.activities.filter((a) => status === "All" || a.status === status).length;
              return (
                <button
                  key={status}
                  onClick={() => setStatusFilter(status)}
                  className={cn(
                    "focus-ring inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-[11.5px] font-semibold transition",
                    statusFilter === status
                      ? "bg-plum-900 text-white"
                      : "text-ink-soft hover:bg-canvas hover:text-ink"
                  )}
                >
                  {status}
                  <span
                    className={cn(
                      "rounded-full px-1.5 py-0.5 text-[9px] font-bold leading-none",
                      statusFilter === status ? "bg-white/20" : "bg-ink/[0.06] text-muted"
                    )}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="flex items-center gap-2">
            <div className="relative flex-1 sm:w-[210px]">
              <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
              <TextInput
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search activities…"
                className="h-9 py-0 pl-8 text-[12px]"
              />
            </div>
            <Select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as "All" | ActivityType)}
              className="h-9 w-[140px] py-0 text-[12px]"
            >
              <option value="All">All types</option>
              {(["Rehearsal", "Workshop", "Dialogue", "Outreach", "Performance", "Meeting", "Fundraiser", "Launch"] as ActivityType[]).map(
                (type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                )
              )}
            </Select>
          </div>
        </div>

        {activities.length === 0 ? (
          <EmptyState
            icon={<Sparkles size={18} />}
            title="No activities match this view"
            description="Try another filter, or start something new for the club."
            action={
              <Button variant="accent" size="sm" onClick={openNew}>
                <Plus size={13} /> Plan an activity
              </Button>
            }
          />
        ) : (
          <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-3">
            {activities.map((activity) => {
              const attending = activity.rsvpedBy.includes(currentUser.id);
              const isPast = activity.status === "Completed";
              return (
                <article
                  key={activity.id}
                  className="card group flex flex-col overflow-hidden transition hover:-translate-y-0.5 hover:shadow-lift"
                >
                  <div className={cn("h-1", typeBar[activity.type])} />
                  <div className="flex flex-1 flex-col p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge tone={typeTone[activity.type]}>{activity.type}</Badge>
                        {activity.flagship && <Badge tone="sun">Flagship</Badge>}
                        {activity.status === "Draft" && <Badge tone="outline">Draft</Badge>}
                      </div>
                      <button
                        onClick={() => openEdit(activity)}
                        aria-label={`Edit ${activity.title}`}
                        className="focus-ring grid h-6 w-6 shrink-0 place-items-center rounded-md text-muted/60 transition hover:bg-canvas hover:text-plum-700"
                      >
                        <Pencil size={12} />
                      </button>
                    </div>
                    <div className="mt-3 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.06em] text-muted">
                      <span className={cn("h-1.5 w-1.5 rounded-full", isPast ? "bg-green-500" : "bg-orange-500")} />
                      {fmt(activity.date)} · {time12(activity.start)}
                    </div>
                    <h3 className="mt-1.5 text-[13.5px] font-bold leading-snug text-ink">{activity.title}</h3>
                    <p className="mt-1 line-clamp-2 text-[10.5px] leading-relaxed text-muted">{activity.description}</p>
                    <div className="mt-2.5 space-y-1">
                      <p className="flex items-start gap-1.5 text-[10px] text-ink-soft">
                        <MapPin size={10} className="mt-0.5 shrink-0 text-orange-500" /> {activity.venue}
                      </p>
                      <p className="flex items-center gap-1.5 text-[10px] text-ink-soft">
                        <Users size={10} className="text-plum-500" />
                        {isPast ? `${activity.rsvps} attended` : `${activity.rsvps} of ${activity.capacity} signed up`}
                      </p>
                    </div>
                    {!isPast && (
                      <ProgressBar
                        value={(activity.rsvps / Math.max(1, activity.capacity)) * 100}
                        tone={activity.type === "Outreach" ? "orange" : "plum"}
                        className="mt-2.5"
                      />
                    )}
                    <div className="mt-auto flex items-center justify-between gap-2 border-t border-line/70 pt-3">
                      <div className="flex min-w-0 items-center gap-1.5">
                        <Avatar name={memberName(activity.leadId)} size="xs" />
                        <span className="truncate text-[9.5px] text-muted">{memberName(activity.leadId)}</span>
                      </div>
                      {!isPast ? (
                        <Button
                          size="sm"
                          variant={attending ? "soft" : "outline"}
                          className="text-[10px]"
                          onClick={() => toggleRsvp(activity.id)}
                        >
                          {attending ? (
                            <>
                              <Check size={10} /> Going
                            </>
                          ) : (
                            "RSVP"
                          )}
                        </Button>
                      ) : (
                        <span className="text-[9.5px] font-bold uppercase tracking-wide text-green-600">Completed</span>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <div className="rounded-2xl border border-plum-100 bg-plum-50/70 p-5 sm:flex sm:items-center sm:justify-between sm:gap-6">
        <div className="flex items-start gap-3">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-white text-plum-700">
            <Wand2 size={16} />
          </span>
          <div>
            <p className="text-[12.5px] font-bold text-plum-900">The TUSEME method</p>
            <p className="mt-1 max-w-xl text-[11px] leading-relaxed text-plum-800/70">
              Every activity should inform, involve and leave something behind — a shared insight, a new
              skill, or a practical next step. Plan with the audience in mind.
            </p>
          </div>
        </div>
        <Button variant="outline" size="sm" className="mt-3 sm:mt-0" onClick={() => openNew()}>
          <Plus size={13} /> Add to the programme
        </Button>
      </div>

      <ActivityModal open={modalOpen} onClose={() => setModalOpen(false)} activity={editing} />
      <div className="flex items-center justify-center gap-2 pb-1 text-center">
        <p className="text-[9.5px] text-muted/70">
          {upcoming.length} activities in the current plan · updated by the executive committee
        </p>
        <button
          onClick={() => onNavigate("calendar")}
          className="text-[9.5px] font-bold text-plum-700 hover:underline"
        >
          Open calendar
        </button>
      </div>
    </div>
  );
}
