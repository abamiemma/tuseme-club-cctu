import { useMemo, useState } from "react";
import {
  GraduationCap,
  Mail,
  Pencil,
  Search,
  ShieldCheck,
  UserPlus,
  Users,
} from "lucide-react";
import type { Member } from "../types";
import { useClub } from "../lib/store";
import { dayDiff, fmt } from "../lib/date";
import { Avatar, Badge, Button, EmptyState, PageHeader, ProgressBar, Select, TextInput } from "../components/ui";
import { MemberModal } from "../components/modals";
import { cn } from "../utils/cn";

const roleOrder = [
  "Chairperson",
  "Vice-Chairperson",
  "Secretary",
  "Treasurer",
  "Drama / Creative Coordinator",
  "Public Relations Officer",
  "Welfare & Discipline Coordinator",
  "3rd Year Representative",
  "2nd Year Representative",
  "1st Year Representative",
];

export function Members() {
  const { data } = useClub();
  const [query, setQuery] = useState("");
  const [yearFilter, setYearFilter] = useState("All levels");
  const [roleFilter, setRoleFilter] = useState("Everyone");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Member | null>(null);

  const exec = useMemo(
    () =>
      data.members
        .filter((member) => member.exec)
        .sort((a, b) => {
          const ai = roleOrder.indexOf(a.role);
          const bi = roleOrder.indexOf(b.role);
          return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
        }),
    [data.members]
  );
  const patron = data.members.find((m) => m.status === "Patron");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.members
      .filter((member) => yearFilter === "All levels" || member.year === yearFilter)
      .filter((member) => {
        if (roleFilter === "Executive") return member.exec;
        if (roleFilter === "General members") return !member.exec && member.status === "Active";
        if (roleFilter === "Patron / staff") return member.status === "Patron";
        return true;
      })
      .filter(
        (member) =>
          !q ||
          member.name.toLowerCase().includes(q) ||
          member.role.toLowerCase().includes(q) ||
          member.programme.toLowerCase().includes(q)
      )
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [data.members, query, yearFilter, roleFilter]);

  const active = data.members.filter((member) => member.status === "Active");
  const averageAttendance = Math.round(
    active.reduce((sum, member) => sum + member.attendance, 0) / Math.max(1, active.length)
  );
  const newJoiners = active.filter((member) => dayDiff(member.joined) >= -120).length;

  const openMember = (member: Member | null) => {
    setEditing(member);
    setModalOpen(true);
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="The people"
        title="Members & leadership"
        description="A register of the students, creatives and mentors who make TUSEME what it is. Membership is open to every bona fide CCTU student."
        actions={
          <Button variant="accent" onClick={() => openMember(null)}>
            <UserPlus size={15} /> Add member
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: "Registered members", value: data.members.length, icon: <Users size={16} />, tint: "bg-plum-100 text-plum-700" },
          { label: "Executive committee", value: exec.length, icon: <ShieldCheck size={16} />, tint: "bg-orange-100 text-orange-600" },
          { label: "Average attendance", value: `${averageAttendance}%`, icon: <GraduationCap size={16} />, tint: "bg-teal-100 text-teal-600" },
          { label: "New this semester", value: newJoiners, icon: <UserPlus size={16} />, tint: "bg-sun-100 text-sun-600" },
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

      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-[17px] font-extrabold tracking-[-0.02em] text-ink">The executive</h2>
            <p className="text-[11px] text-muted">Elected for one academic year · renewable once</p>
          </div>
          <Badge tone="outline">{exec.length} officers</Badge>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {exec.map((member, index) => {
            const highlighted = index === 0;
            return (
              <button
                key={member.id}
                onClick={() => openMember(member)}
                className={cn(
                  "group relative overflow-hidden rounded-2xl border p-4 text-left transition hover:-translate-y-0.5 hover:shadow-lift",
                  highlighted
                    ? "border-plum-800 bg-plum-900 text-white shadow-plum"
                    : "border-line bg-white shadow-soft"
                )}
              >
                {highlighted && (
                  <div className="pointer-events-none absolute -right-8 -top-10 h-28 w-28 rounded-full bg-orange-500/80" />
                )}
                <div className="relative flex items-start justify-between gap-2">
                  <Avatar
                    name={member.name}
                    size="lg"
                    className={highlighted ? "bg-sun-400 text-plum-900" : undefined}
                  />
                  <span
                    className={cn(
                      "rounded-full px-2 py-1 text-[8.5px] font-bold uppercase tracking-[0.08em]",
                      highlighted ? "bg-white/10 text-sun-400" : "bg-plum-50 text-plum-700"
                    )}
                  >
                    {member.year}
                  </span>
                </div>
                <p className={cn("relative mt-3 text-[12.5px] font-bold leading-snug", highlighted ? "text-white" : "text-ink")}>
                  {member.name}
                </p>
                <p className={cn("relative mt-0.5 text-[10px] font-semibold", highlighted ? "text-sun-400" : "text-orange-600")}>
                  {member.role}
                </p>
                <p className={cn("relative mt-1.5 line-clamp-1 text-[9.5px]", highlighted ? "text-white/45" : "text-muted")}>
                  {member.programme}
                </p>
                <div className={cn("relative mt-3 flex items-center gap-2 border-t pt-2.5", highlighted ? "border-white/10" : "border-line/70")}>
                  <div className="flex-1">
                    <div className="mb-1 flex items-center justify-between text-[8.5px]">
                      <span className={highlighted ? "text-white/40" : "text-muted"}>Attendance</span>
                      <span className={cn("font-bold", highlighted ? "text-white/80" : "text-ink")}>{member.attendance}%</span>
                    </div>
                    <ProgressBar value={member.attendance} tone={highlighted ? "sun" : "plum"} />
                  </div>
                  <Pencil
                    size={11}
                    className={cn("opacity-0 transition group-hover:opacity-100", highlighted ? "text-white/50" : "text-muted/60")}
                  />
                </div>
              </button>
            );
          })}
        </div>

        {patron && (
          <div className="flex flex-col gap-4 rounded-2xl border border-sun-200 bg-sun-50 p-4 sm:flex-row sm:items-center">
            <Avatar name={patron.name} size="lg" className="bg-sun-400 text-plum-900" />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-[12.5px] font-bold text-ink">{patron.name}</p>
                <Badge tone="sun">Patron · founding member</Badge>
              </div>
              <p className="mt-0.5 text-[10.5px] text-ink-soft">
                {patron.programme} · advisory, non-voting support for the executive
              </p>
            </div>
            <div className="flex items-center gap-2">
              <a
                href={`mailto:${patron.email}`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-sun-200 bg-white px-2.5 py-1.5 text-[10px] font-semibold text-ink-soft transition hover:border-plum-300"
              >
                <Mail size={11} /> Email
              </a>
              <Button size="sm" variant="outline" onClick={() => openMember(patron)}>
                View profile
              </Button>
            </div>
          </div>
        )}
      </section>

      <section className="space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-[17px] font-extrabold tracking-[-0.02em] text-ink">
              Register of members
            </h2>
            <p className="text-[11px] text-muted">{filtered.length} shown · maintained by the Secretary</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-0 flex-1 sm:w-[210px]">
              <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
              <TextInput
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by name, role…"
                className="h-9 py-0 pl-8 text-[12px]"
              />
            </div>
            <Select
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value)}
              className="h-9 w-[122px] py-0 text-[11.5px]"
            >
              <option>All levels</option>
              <option>1st Year</option>
              <option>2nd Year</option>
              <option>3rd Year</option>
              <option>Staff</option>
            </Select>
            <Select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="h-9 w-[145px] py-0 text-[11.5px]"
            >
              <option>Everyone</option>
              <option>Executive</option>
              <option>General members</option>
              <option>Patron / staff</option>
            </Select>
          </div>
        </div>

        <div className="card overflow-hidden">
          <div className="hidden grid-cols-[1.4fr_1fr_0.7fr_1fr_0.8fr_40px] gap-3 border-b border-line bg-canvas/60 px-4 py-2.5 text-[9px] font-bold uppercase tracking-[0.12em] text-muted md:grid">
            <span>Member</span>
            <span>Role</span>
            <span>Level</span>
            <span>Attendance</span>
            <span>Status</span>
            <span />
          </div>
          <div className="divide-y divide-line/70">
            {filtered.map((member) => (
              <button
                key={member.id}
                onClick={() => openMember(member)}
                className="group grid w-full grid-cols-1 gap-2 px-4 py-3 text-left transition hover:bg-plum-50/40 md:grid-cols-[1.4fr_1fr_0.7fr_1fr_0.8fr_40px] md:items-center md:gap-3"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <Avatar name={member.name} size="sm" />
                  <div className="min-w-0">
                    <p className="truncate text-[12px] font-semibold text-ink">{member.name}</p>
                    <p className="truncate text-[9.5px] text-muted">{member.email}</p>
                  </div>
                </div>
                <div className="md:min-w-0">
                  <p className="truncate text-[10.5px] font-medium text-ink-soft">{member.role}</p>
                  <p className="truncate text-[9px] text-muted md:hidden">{member.programme}</p>
                </div>
                <span className="text-[10px] text-muted">{member.year}</span>
                <div className="flex items-center gap-2">
                  <ProgressBar
                    value={member.attendance}
                    tone={member.attendance >= 85 ? "green" : member.attendance >= 70 ? "plum" : "orange"}
                    className="max-w-[86px]"
                  />
                  <span className="text-[9.5px] font-semibold text-ink-soft">{member.attendance}%</span>
                </div>
                <div>
                  <Badge tone={member.status === "Active" ? "green" : member.status === "Patron" ? "sun" : "neutral"}>
                    {member.status}
                  </Badge>
                </div>
                <div className="hidden justify-end md:flex">
                  <Pencil size={12} className="text-muted/50 transition group-hover:text-plum-700" />
                </div>
              </button>
            ))}
          </div>
          {filtered.length === 0 && (
            <div className="p-5">
              <EmptyState
                icon={<Search size={18} />}
                title="No members match"
                description="Try a different name, level or membership filter."
                action={
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setQuery("");
                      setYearFilter("All levels");
                      setRoleFilter("Everyone");
                    }}
                  >
                    Clear filters
                  </Button>
                }
              />
            </div>
          )}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-canvas/40 px-4 py-2.5">
            <p className="text-[9.5px] text-muted">
              Dean of Students' Affairs · recognised student club
            </p>
            <p className="text-[9px] text-muted">
              Register opened{" "}
              {fmt(
                [...data.members].sort((a, b) => a.joined.localeCompare(b.joined))[0]?.joined ??
                  "2026-01-01",
                { weekday: undefined, day: undefined }
              )}
            </p>
          </div>
        </div>
      </section>

      <MemberModal open={modalOpen} onClose={() => setModalOpen(false)} member={editing} />
    </div>
  );
}
