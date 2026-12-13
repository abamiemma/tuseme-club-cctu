import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  LayoutDashboard,
  CalendarDays,
  Sparkles,
  ListChecks,
  Users,
  Megaphone,
  MessageCircle,
  Wallet,
  ScrollText,
  Lock,
  ChevronUp,
  Search,
  Bell,
  Menu,
  X,
  Command,
  ArrowUpRight,
  Clock,
  MapPin,
  CheckCircle2,
  RotateCcw,
  Mail,
  GraduationCap,
  ShieldCheck,
  ChevronRight,
  Settings2,
  Rocket,
  LogOut,
  type LucideIcon,
} from "lucide-react";
import { cn } from "../utils/cn";
import { useClub } from "../lib/store";
import { roleLabels, useAuth } from "../lib/auth";
import { partnerLogos, useSettings } from "../lib/settings";
import type { PageKey } from "../types";
import { Avatar, Badge, Button, Modal, ProgressBar } from "./ui";
import { InstallAppButton } from "./InstallApp";
import { dayDiff, fmt, greeting, prettyDate, relativeShort, time12 } from "../lib/date";

type NavItem = { key: PageKey; label: string; icon: LucideIcon; short: string };

const groups: { label: string; items: NavItem[] }[] = [
  {
    label: "Workspace",
    items: [
      { key: "overview", label: "Overview", icon: LayoutDashboard, short: "Home" },
      { key: "calendar", label: "Calendar", icon: CalendarDays, short: "Calendar" },
      { key: "activities", label: "Activities", icon: Sparkles, short: "Activities" },
      { key: "tasks", label: "Tasks", icon: ListChecks, short: "Tasks" },
    ],
  },
  {
    label: "The club",
    items: [
      { key: "members", label: "Members", icon: Users, short: "Members" },
      { key: "announcements", label: "Announcements", icon: Megaphone, short: "Notices" },
      { key: "speak-out", label: "Speak Out", icon: MessageCircle, short: "Speak Out" },
      { key: "finances", label: "Finances", icon: Wallet, short: "Finances" },
      { key: "constitution", label: "Constitution", icon: ScrollText, short: "Constitution" },
      { key: "setup", label: "Setup & brand", icon: Settings2, short: "Setup" },
      { key: "golive", label: "Go live", icon: Rocket, short: "Go live" },
    ],
  },
];

const allItems = groups.flatMap((group) => group.items);

export function LogoMark({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-sun-400 shadow-[0_6px_18px_-8px_rgba(255,201,60,0.8)]",
        className
      )}
    >
      <svg viewBox="0 0 32 32" className="h-[23px] w-[23px]" aria-hidden>
        <path
          d="M5 7.5A3.5 3.5 0 0 1 8.5 4h15A3.5 3.5 0 0 1 27 7.5v11a3.5 3.5 0 0 1-3.5 3.5H15l-6 5v-5H8.5A3.5 3.5 0 0 1 5 18.5v-11Z"
          fill="#261243"
        />
        <circle cx="11" cy="13" r="1.9" fill="#FFC93C" />
        <circle cx="16" cy="13" r="1.9" fill="#F2721F" />
        <circle cx="21" cy="13" r="1.9" fill="#FFC93C" />
      </svg>
    </div>
  );
}

export function Layout({
  page,
  onNavigate,
  children,
}: {
  page: PageKey;
  onNavigate: (page: PageKey) => void;
  children: ReactNode;
}) {
  const { data, currentUser, resetData, remote } = useClub();
  const { settings } = useSettings();
  const auth = useAuth();
  const visibleGroups = groups.map((group) => ({
    ...group,
    items: group.items.filter((item) => {
      if (item.key === "finances") return auth.perms.viewMoney;
      if (item.key === "setup" || item.key === "golive") return auth.perms.admin;
      return true;
    }),
  }));
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const active = allItems.find((item) => item.key === page) ?? allItems[0];
  const openTasks = data.tasks.filter((task) => task.status !== "done");
  const myTasks = openTasks.filter((task) => task.assigneeId === currentUser.id);
  const dueSoon = openTasks.filter((task) => dayDiff(task.due) <= 2);
  const upcoming = data.activities
    .filter((a) => a.status === "Upcoming" && dayDiff(a.date) >= 0 && dayDiff(a.date) <= 7)
    .sort((a, b) => a.date.localeCompare(b.date));

  const navigate = (next: PageKey) => {
    onNavigate(next);
    setMobileOpen(false);
    setSearchOpen(false);
    setNotificationsOpen(false);
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="min-h-screen bg-canvas">
      <a
        href="#main-content"
        className="sr-only z-[100] rounded-lg bg-sun-400 px-4 py-2 text-[12px] font-bold text-plum-950 focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
      >
        Skip to content
      </a>
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[266px] flex-col overflow-hidden bg-plum-950 text-white print:hidden lg:flex">
        <div className="pointer-events-none absolute -right-24 top-24 h-56 w-56 rounded-full bg-orange-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 -left-16 h-56 w-56 rounded-full bg-sun-400/10 blur-3xl" />
        <button
          onClick={() => navigate("overview")}
          className="focus-ring relative flex items-center gap-3 px-6 pb-7 pt-7 text-left"
        >
          <LogoMark />
          <span>
            <span className="block font-display text-[19px] font-extrabold leading-none tracking-[0.02em]">
              TUSEME
            </span>
            <span className="mt-1.5 block text-[8.5px] font-semibold uppercase leading-none tracking-[0.15em] text-white/45">
              CCTU · {settings.meaning}
            </span>
          </span>
        </button>

        <nav className="relative flex-1 overflow-y-auto px-3.5 pb-4">
          {visibleGroups.map((group) => (
            <div key={group.label} className="mb-5">
              <p className="px-3 pb-2 text-[9.5px] font-bold uppercase tracking-[0.18em] text-white/30">
                {group.label}
              </p>
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = item.key === page;
                  const count =
                    item.key === "tasks"
                      ? myTasks.length
                      : item.key === "speak-out"
                        ? data.concerns.filter((c) => c.status === "Received").length
                        : 0;
                  return (
                    <button
                      key={item.key}
                      onClick={() => navigate(item.key)}
                      className={cn(
                        "focus-ring group relative flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-[13px] font-medium transition",
                        isActive
                          ? "bg-white/[0.09] text-white"
                          : "text-white/55 hover:bg-white/[0.055] hover:text-white/90"
                      )}
                    >
                      {isActive && (
                        <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-full bg-orange-400" />
                      )}
                      <Icon
                        size={17}
                        strokeWidth={isActive ? 2.3 : 1.9}
                        className={isActive ? "text-sun-400" : "text-white/40 group-hover:text-white/65"}
                      />
                      <span className="flex-1">{item.label}</span>
                      {count > 0 && (
                        <span
                          className={cn(
                            "min-w-5 rounded-full px-1.5 py-0.5 text-center text-[9.5px] font-bold leading-none",
                            isActive ? "bg-sun-400 text-plum-900" : "bg-white/10 text-white/60"
                          )}
                        >
                          {count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          <div className="mx-1 mt-1 rounded-xl border border-white/10 bg-white/[0.045] p-4">
            <span className="mb-3 inline-flex h-7 w-7 items-center justify-center rounded-lg bg-orange-500/15 text-orange-300">
              <Lock size={13} />
            </span>
            <p className="text-[12px] font-bold leading-snug">Need a safe ear?</p>
            <p className="mt-1 text-[10.5px] leading-relaxed text-white/45">
              Share a concern confidentially with the welfare team.
            </p>
            <button
              onClick={() => navigate("speak-out")}
              className="focus-ring mt-3 inline-flex items-center gap-1 text-[10.5px] font-bold text-sun-400 hover:text-sun-200"
            >
              Speak out <ArrowUpRight size={12} />
            </button>
          </div>
        </nav>

        <div className="relative border-t border-white/10 p-3.5">
          <InstallAppButton appearance="sidebar" className="mb-2" />
          <button
            onClick={() => navigate("setup")}
            className="focus-ring mb-2 flex w-full items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-2.5 py-2 text-left transition hover:bg-white/[0.08]"
          >
            <span className="flex items-center gap-1">
              {settings.showCctuCrest && (
                <img
                  src={partnerLogos.cctu.src}
                  alt="CCTU crest"
                  className="h-6 w-6 rounded-full bg-white object-contain p-0.5"
                />
              )}
              {settings.showFaweLogo && (
                <img
                  src={partnerLogos.fawe.src}
                  alt="FAWE Ghana"
                  className="h-6 w-6 rounded-full bg-white object-contain p-0.5"
                />
              )}
              {settings.customLogo && (
                <img
                  src={settings.customLogo}
                  alt={`${settings.clubName} logo`}
                  className="h-6 w-6 rounded-full bg-white object-contain p-0.5"
                />
              )}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[9px] font-bold uppercase tracking-[0.08em] text-white/70">
                Official marks
              </span>
              <span className="block truncate text-[8.5px] text-white/35">
                {settings.setupComplete ? "Brand configured" : "Finish your setup"}
              </span>
            </span>
            <ChevronRight size={12} className="text-white/30" />
          </button>
          <button
            onClick={() => setProfileOpen(true)}
            className="focus-ring flex w-full items-center gap-2.5 rounded-xl p-2 text-left transition hover:bg-white/[0.06]"
          >
            <Avatar name={currentUser.name} size="sm" />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[12px] font-semibold text-white">{currentUser.name}</span>
              <span className="block truncate text-[9.5px] uppercase tracking-[0.09em] text-white/35">
                {currentUser.role}
              </span>
            </span>
            <ChevronUp size={14} className="text-white/30" />
          </button>
        </div>
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <div
            className="animate-fade-in absolute inset-0 bg-plum-950/50 backdrop-blur-[2px]"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="animate-slide-in absolute inset-y-0 left-0 flex w-[86%] max-w-[320px] flex-col overflow-y-auto bg-plum-950 p-4 text-white">
            <div className="flex items-center justify-between pb-5">
              <div className="flex items-center gap-2.5">
                <LogoMark className="h-9 w-9" />
                <div>
                  <p className="font-display text-base font-extrabold leading-none tracking-wide">TUSEME</p>
                  <p className="mt-1 text-[8px] uppercase tracking-[0.14em] text-white/40">
                    CCTU · Let us speak out
                  </p>
                </div>
              </div>
              <button
                onClick={() => setMobileOpen(false)}
                className="grid h-8 w-8 place-items-center rounded-lg bg-white/10 text-white/70"
                aria-label="Close menu"
              >
                <X size={16} />
              </button>
            </div>
            {visibleGroups.map((group) => (
              <div key={group.label} className="mb-4">
                <p className="px-2 pb-1.5 text-[9px] font-bold uppercase tracking-[0.16em] text-white/30">
                  {group.label}
                </p>
                {group.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.key}
                      onClick={() => navigate(item.key)}
                      className={cn(
                        "flex w-full items-center gap-3 rounded-lg px-2.5 py-2.5 text-left text-[13px] font-medium transition",
                        item.key === page ? "bg-white/10 text-white" : "text-white/60 hover:bg-white/5"
                      )}
                    >
                      <Icon size={16} className={item.key === page ? "text-sun-400" : "text-white/40"} />
                      {item.label}
                      {item.key === page && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-orange-400" />}
                    </button>
                  );
                })}
              </div>
            ))}
            <InstallAppButton appearance="mobile" className="mb-3" />
            <div className="mt-auto rounded-xl bg-white/[0.06] p-4">
              <p className="text-[11px] font-bold">Confidential support</p>
              <p className="mt-1 text-[10px] leading-relaxed text-white/45">
                The welfare team is one message away.
              </p>
              <Button size="sm" variant="yellow" className="mt-3 w-full" onClick={() => navigate("speak-out")}>
                Speak out <ArrowUpRight size={13} />
              </Button>
            </div>
          </aside>
        </div>
      )}

      {/* Main column */}
      <div className="lg:pl-[266px] print:pl-0">
        <header className="sticky top-0 z-30 border-b border-line/80 bg-canvas/90 backdrop-blur-xl print:hidden">
          <div className="flex h-14 items-center justify-between gap-3 px-4 sm:h-[68px] sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-2.5">
              <button
                onClick={() => setMobileOpen(true)}
                className="grid h-9 w-9 place-items-center rounded-lg border border-line bg-white text-ink-soft lg:hidden"
                aria-label="Open menu"
              >
                <Menu size={17} />
              </button>
              <div className="hidden items-center gap-1.5 text-[11.5px] sm:flex">
                <span className="text-muted">TUSEME workspace</span>
                <ChevronRight size={12} className="text-line" />
                <span className="font-semibold text-ink">{active.label}</span>
              </div>
              <div className="flex items-center gap-2 lg:hidden">
                <LogoMark className="h-8 w-8" />
                <span className="font-display text-[15px] font-extrabold tracking-wide text-ink">TUSEME</span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2">
              <InstallAppButton className="hidden sm:inline-flex" />
              <button
                onClick={() => setSearchOpen(true)}
                className="focus-ring hidden h-9 w-[230px] items-center gap-2 rounded-xl border border-line bg-white px-3 text-[12px] text-muted transition hover:border-plum-200 md:flex xl:w-[290px]"
              >
                <Search size={14} className="text-ink-soft/70" />
                <span className="flex-1 text-left">Search members, activities…</span>
                <span className="flex items-center gap-0.5 rounded-md border border-line bg-canvas px-1.5 py-0.5 text-[9.5px] font-semibold text-muted">
                  <Command size={9} /> K
                </span>
              </button>
              <button
                onClick={() => setSearchOpen(true)}
                className="grid h-9 w-9 place-items-center rounded-lg text-ink-soft transition hover:bg-white md:hidden"
                aria-label="Search"
              >
                <Search size={17} />
              </button>
              <div className="relative">
                <button
                  onClick={() => setNotificationsOpen((prev) => !prev)}
                  className="focus-ring relative grid h-9 w-9 place-items-center rounded-lg text-ink-soft transition hover:bg-white"
                  aria-label="Notifications"
                >
                  <Bell size={17} />
                  {dueSoon.length > 0 && (
                    <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full border-2 border-canvas bg-orange-500" />
                  )}
                </button>
                {notificationsOpen && (
                  <>
                    <div className="fixed inset-0 z-30" onClick={() => setNotificationsOpen(false)} />
                    <div className="animate-pop absolute right-0 top-11 z-40 w-[320px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-line bg-white shadow-lift">
                      <div className="flex items-center justify-between border-b border-line px-4 py-3">
                        <p className="text-[12.5px] font-bold text-ink">Club notifications</p>
                        <Badge tone="orange">{dueSoon.length + upcoming.length} new</Badge>
                      </div>
                      <div className="max-h-[330px] overflow-y-auto p-2">
                        {[
                          ...dueSoon.slice(0, 3).map((task) => ({
                            id: task.id,
                            icon: CheckCircle2,
                            title: task.title,
                            meta: `Task due ${relativeShort(task.due)}`,
                            page: "tasks" as PageKey,
                            tone: "orange" as const,
                          })),
                          ...upcoming.slice(0, 3).map((activity) => ({
                            id: activity.id,
                            icon: CalendarDays,
                            title: activity.title,
                            meta: `${fmt(activity.date)} · ${time12(activity.start)}`,
                            page: "calendar" as PageKey,
                            tone: "plum" as const,
                          })),
                        ].length === 0 ? (
                          <p className="px-3 py-8 text-center text-xs text-muted">You're all caught up.</p>
                        ) : (
                          [
                            ...dueSoon.slice(0, 3).map((task) => ({
                              id: task.id,
                              icon: CheckCircle2,
                              title: task.title,
                              meta: `Task due ${relativeShort(task.due)}`,
                              page: "tasks" as PageKey,
                              tone: "orange" as const,
                            })),
                            ...upcoming.slice(0, 3).map((activity) => ({
                              id: activity.id,
                              icon: CalendarDays,
                              title: activity.title,
                              meta: `${fmt(activity.date)} · ${time12(activity.start)}`,
                              page: "calendar" as PageKey,
                              tone: "plum" as const,
                            })),
                          ].map((item) => {
                            const Icon = item.icon;
                            return (
                              <button
                                key={item.id}
                                onClick={() => navigate(item.page)}
                                className="flex w-full items-start gap-2.5 rounded-xl px-2.5 py-2.5 text-left transition hover:bg-canvas"
                              >
                                <span
                                  className={cn(
                                    "mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg",
                                    item.tone === "orange"
                                      ? "bg-orange-100 text-orange-600"
                                      : "bg-plum-100 text-plum-700"
                                  )}
                                >
                                  <Icon size={13} />
                                </span>
                                <span className="min-w-0">
                                  <span className="block truncate text-[11.5px] font-semibold text-ink">
                                    {item.title}
                                  </span>
                                  <span className="mt-0.5 block text-[10.5px] text-muted">{item.meta}</span>
                                </span>
                              </button>
                            );
                          })
                        )}
                      </div>
                      <button
                        onClick={() => navigate("activities")}
                        className="flex w-full items-center justify-center gap-1 border-t border-line bg-canvas/60 py-2.5 text-[11px] font-bold text-plum-700 hover:bg-plum-50"
                      >
                        Open the calendar <ArrowUpRight size={12} />
                      </button>
                    </div>
                  </>
                )}
              </div>
              <span className="mx-1 hidden h-6 w-px bg-line sm:block" />
              <button
                onClick={() => setProfileOpen(true)}
                className="focus-ring flex items-center gap-2 rounded-full transition hover:opacity-85"
                aria-label="Your profile"
              >
                <Avatar name={currentUser.name} size="sm" className="ring-2 ring-white" />
                <span className="hidden text-left xl:block">
                  <span className="block text-[11.5px] font-semibold leading-tight text-ink">
                    {currentUser.name.split(" ")[0]}
                  </span>
                  <span className="block text-[9px] uppercase tracking-[0.06em] text-muted">
                    {currentUser.role.split(" ")[0]}
                  </span>
                </span>
              </button>
            </div>
          </div>
        </header>

        <main
          key={page}
          id="main-content"
          className="animate-fade-up mx-auto w-full max-w-[1360px] px-4 pb-24 pt-5 sm:px-6 sm:pt-6 lg:px-8 lg:pb-10 lg:pt-8 print:max-w-none print:p-0"
        >
          {children}
        </main>

        <footer className="mx-auto w-full max-w-[1360px] px-4 pb-20 pt-2 sm:px-6 lg:px-8 lg:pb-6 print:hidden">
          <div className="flex flex-col gap-4 rounded-2xl border border-line bg-white px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-4">
              {settings.showCctuCrest && (
                <div className="flex items-center gap-2">
                  <img
                    src={partnerLogos.cctu.src}
                    alt="Cape Coast Technical University crest"
                    className="h-9 w-9 shrink-0 object-contain"
                  />
                  <div className="min-w-0">
                    <p className="text-[9.5px] font-bold leading-tight text-ink">{settings.university}</p>
                    <p className="text-[8.5px] leading-tight text-muted">{settings.office}</p>
                  </div>
                </div>
              )}
              {settings.showCctuCrest && settings.showFaweLogo && <span className="hidden h-7 w-px bg-line sm:block" />}
              {settings.showFaweLogo && (
                <div className="flex items-center gap-2">
                  <img
                    src={partnerLogos.fawe.src}
                    alt="FAWE Ghana Chapter logo"
                    className="h-9 w-9 shrink-0 object-contain"
                  />
                  <div className="min-w-0">
                    <p className="text-[9.5px] font-bold leading-tight text-ink">FAWE Ghana Chapter</p>
                    <p className="text-[8.5px] leading-tight text-muted">Forum for African Women Educationalists</p>
                  </div>
                </div>
              )}
              {settings.customLogo && (
                <>
                  <span className="hidden h-7 w-px bg-line sm:block" />
                  <div className="flex items-center gap-2">
                    <img src={settings.customLogo} alt="Club logo" className="h-9 w-9 shrink-0 object-contain" />
                    <p className="text-[9.5px] font-bold leading-tight text-ink">{settings.clubName}</p>
                  </div>
                </>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[8.5px] leading-tight text-muted">
                {settings.motto} · {settings.email}
              </span>
              {!remote && (
                <button
                  onClick={() => navigate("golive")}
                  className="focus-ring inline-flex items-center gap-1.5 rounded-lg bg-sun-100 px-2.5 py-1.5 text-[9.5px] font-bold text-sun-600 transition hover:bg-sun-200"
                  title="Data is only saved in this browser. Connect a database to go live."
                >
                  <Rocket size={11} /> Demo mode · go live
                </button>
              )}
              <button
                onClick={() => navigate("setup")}
                className="focus-ring inline-flex items-center gap-1.5 rounded-lg border border-line bg-canvas/50 px-2.5 py-1.5 text-[9.5px] font-bold text-plum-800 transition hover:border-plum-300 hover:bg-plum-50"
              >
                <Settings2 size={11} /> {settings.setupComplete ? "Workspace setup" : "Finish setup"}
              </button>
            </div>
          </div>
        </footer>
      </div>

      {/* Mobile bottom navigation */}
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 pb-[max(0.4rem,env(safe-area-inset-bottom))] backdrop-blur-xl print:hidden lg:hidden">
        <div className="grid grid-cols-5">
          {[
            { key: "overview" as PageKey, label: "Home", icon: LayoutDashboard },
            { key: "calendar" as PageKey, label: "Calendar", icon: CalendarDays },
            { key: "tasks" as PageKey, label: "Tasks", icon: ListChecks },
            { key: "speak-out" as PageKey, label: "Speak Out", icon: MessageCircle },
          ].map((item) => {
            const Icon = item.icon;
            const selected = page === item.key;
            return (
              <button
                key={item.key}
                onClick={() => navigate(item.key)}
                className={cn(
                  "relative flex flex-col items-center gap-1 py-2.5 text-[9px] font-semibold",
                  selected ? "text-plum-900" : "text-muted"
                )}
              >
                {selected && <span className="absolute top-0 h-[2.5px] w-7 rounded-full bg-orange-500" />}
                <Icon size={18} strokeWidth={selected ? 2.3 : 1.9} />
                {item.label}
              </button>
            );
          })}
          <button
            onClick={() => setMobileOpen(true)}
            className="flex flex-col items-center gap-1 py-2.5 text-[9px] font-semibold text-muted"
          >
            <Menu size={18} />
            Menu
          </button>
        </div>
      </nav>

      {searchOpen && (
        <SearchPalette
          onClose={() => setSearchOpen(false)}
          onNavigate={navigate}
          onOpenProfile={() => {
            setSearchOpen(false);
            setProfileOpen(true);
          }}
        />
      )}

      <Modal
        open={profileOpen}
        onClose={() => setProfileOpen(false)}
        title={currentUser.name}
        subtitle={`${currentUser.role} · ${currentUser.year}`}
        size="sm"
      >
        <div className="flex items-center gap-3 rounded-xl bg-plum-50 p-3.5">
          <Avatar name={currentUser.name} size="lg" />
          <div className="min-w-0">
            <p className="text-[13px] font-bold text-ink">{currentUser.name}</p>
            <p className="text-[11px] text-muted">{currentUser.programme}</p>
            <div className="mt-1.5 flex items-center gap-1">
              <Badge tone="sun">
                {remote ? `System: ${roleLabels[auth.role]}` : "Executive"}
              </Badge>
              <Badge tone="green">
                <ShieldCheck size={10} /> Good standing
              </Badge>
            </div>
          </div>
        </div>
        {remote && !auth.profile?.member_id && (
          <div className="mt-3 rounded-xl border border-sun-200 bg-sun-50 p-3 text-[10.5px] leading-relaxed text-ink-soft">
            <strong className="text-ink">Your elected office is not linked yet.</strong> Administrator is
            system access, not a Club office. Add your profile under Members with your title (for example
            “Vice President/Chair”), then link it under Go live → Admin tools.
            <div className="mt-2 flex flex-wrap gap-2">
              <Button size="sm" variant="outline" onClick={() => { setProfileOpen(false); navigate("members"); }}>
                Open Members
              </Button>
              {auth.perms.admin && (
                <Button size="sm" variant="ghost" onClick={() => { setProfileOpen(false); navigate("golive"); }}>
                  Link account
                </Button>
              )}
            </div>
          </div>
        )}
        <div className="mt-4 space-y-2.5">
          <div className="flex items-center gap-2 text-[11.5px] text-ink-soft">
            <Mail size={13} className="text-muted" /> {currentUser.email}
          </div>
          <div className="flex items-center gap-2 text-[11.5px] text-ink-soft">
            <GraduationCap size={13} className="text-muted" /> {currentUser.programme}
          </div>
          <div>
            <div className="mb-1.5 flex items-center justify-between text-[10.5px] font-semibold text-muted">
              <span>Activity attendance</span>
              <span className="text-ink">{currentUser.attendance}%</span>
            </div>
            <ProgressBar value={currentUser.attendance} tone="plum" />
          </div>
        </div>
        {remote ? (
          <div className="mt-5 flex flex-col gap-2.5 rounded-xl border border-line bg-canvas/60 p-3">
            <p className="text-[10.5px] leading-relaxed text-muted">
              Signed in as <span className="font-semibold text-ink-soft">{auth.profile?.email}</span> with the{" "}
              <span className="font-semibold text-ink-soft">{roleLabels[auth.role]}</span> role. Club data is
              shared and updates live.
            </p>
            <button
              onClick={() => {
                setProfileOpen(false);
                auth.signOut();
              }}
              className="inline-flex items-center gap-1.5 self-start text-[11px] font-bold text-plum-700 hover:underline"
            >
              <LogOut size={12} /> Sign out
            </button>
          </div>
        ) : (
          <div className="mt-5 rounded-xl border border-line bg-canvas/60 p-3">
            <p className="text-[10.5px] leading-relaxed text-muted">
              This workspace is saved on this device. Resetting restores the sample club data used for this
              demo.
            </p>
            <button
              onClick={() => {
                resetData();
                setProfileOpen(false);
              }}
              className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-bold text-plum-700 hover:underline"
            >
              <RotateCcw size={12} /> Reset workspace data
            </button>
          </div>
        )}
      </Modal>
    </div>
  );
}

function SearchPalette({
  onClose,
  onNavigate,
  onOpenProfile,
}: {
  onClose: () => void;
  onNavigate: (page: PageKey) => void;
  onOpenProfile: () => void;
}) {
  const { data } = useClub();
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const q = query.trim().toLowerCase();

  useEffect(() => {
    inputRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const pages = allItems.filter((item) => !q || item.label.toLowerCase().includes(q));
  const activities = q
    ? data.activities.filter((a) => a.title.toLowerCase().includes(q) || a.venue.toLowerCase().includes(q)).slice(0, 4)
    : [];
  const members = q
    ? data.members.filter((m) => m.name.toLowerCase().includes(q) || m.role.toLowerCase().includes(q)).slice(0, 4)
    : [];
  const nothing = q && pages.length === 0 && activities.length === 0 && members.length === 0;

  return (
    <div className="fixed inset-0 z-[80] flex items-start justify-center p-4 pt-[10vh] sm:pt-[14vh]">
      <div className="animate-fade-in absolute inset-0 bg-plum-950/45 backdrop-blur-[3px]" onClick={onClose} />
      <div
        role="dialog"
        aria-label="Search the workspace"
        className="animate-pop relative w-full max-w-xl overflow-hidden rounded-2xl border border-white/60 bg-white shadow-lift"
      >
        <div className="flex items-center gap-3 border-b border-line px-4 py-3.5">
          <Search size={17} className="text-muted" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search pages, activities, members…"
            className="h-6 flex-1 bg-transparent text-[14px] text-ink outline-none placeholder:text-muted/70"
          />
          <kbd className="rounded-md border border-line bg-canvas px-1.5 py-0.5 text-[9.5px] font-semibold text-muted">
            ESC
          </kbd>
        </div>
        <div className="thin-scroll max-h-[60vh] overflow-y-auto p-2">
          {pages.length > 0 && (
            <div className="mb-1">
              <p className="px-2.5 pb-1 pt-2 text-[9.5px] font-bold uppercase tracking-[0.14em] text-muted">
                Go to
              </p>
              {pages.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.key}
                    onClick={() => onNavigate(item.key)}
                    className="flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left transition hover:bg-canvas"
                  >
                    <Icon size={15} className="text-plum-600" />
                    <span className="text-[12.5px] font-medium text-ink">{item.label}</span>
                    <ArrowUpRight size={12} className="ml-auto text-muted/50" />
                  </button>
                );
              })}
            </div>
          )}
          {members.length > 0 && (
            <div className="mb-1">
              <p className="px-2.5 pb-1 pt-2 text-[9.5px] font-bold uppercase tracking-[0.14em] text-muted">
                Members
              </p>
              {members.map((member) => (
                <button
                  key={member.id}
                  onClick={() => onNavigate("members")}
                  className="flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left transition hover:bg-canvas"
                >
                  <Avatar name={member.name} size="xs" />
                  <span className="text-[12.5px] font-medium text-ink">{member.name}</span>
                  <span className="ml-auto text-[10.5px] text-muted">{member.role}</span>
                </button>
              ))}
            </div>
          )}
          {activities.length > 0 && (
            <div>
              <p className="px-2.5 pb-1 pt-2 text-[9.5px] font-bold uppercase tracking-[0.14em] text-muted">
                Activities
              </p>
              {activities.map((activity) => (
                <button
                  key={activity.id}
                  onClick={() => onNavigate("calendar")}
                  className="flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left transition hover:bg-canvas"
                >
                  <CalendarDays size={15} className="text-orange-500" />
                  <span className="min-w-0 flex-1 truncate text-[12.5px] font-medium text-ink">
                    {activity.title}
                  </span>
                  <span className="flex items-center gap-1 text-[10.5px] text-muted">
                    <Clock size={10} /> {fmt(activity.date)}
                  </span>
                </button>
              ))}
            </div>
          )}
          {nothing && (
            <div className="px-4 py-10 text-center">
              <p className="text-[13px] font-semibold text-ink">No matches for “{query}”</p>
              <p className="mt-1 text-[11.5px] text-muted">Try a member's name, an activity or a page.</p>
            </div>
          )}
          {!q && (
            <div className="mt-1 rounded-xl bg-plum-50 p-3">
              <p className="flex items-center gap-1.5 text-[10.5px] font-bold text-plum-800">
                <Sparkles size={12} /> {greeting()}, {data.members[0]?.name.split(" ")[0]}
              </p>
              <p className="mt-1 text-[10.5px] leading-relaxed text-plum-700/70">
                {prettyDate()} · {data.members.filter((m) => m.status === "Active").length} active members ·{" "}
                {data.activities.filter((a) => a.status === "Upcoming").length} upcoming activities
              </p>
            </div>
          )}
        </div>
        <div className="flex items-center justify-between border-t border-line bg-canvas/60 px-4 py-2">
          <span className="flex items-center gap-1.5 text-[9.5px] text-muted">
            <MapPin size={10} /> Cape Coast Technical University
          </span>
          <button onClick={onOpenProfile} className="text-[9.5px] font-bold text-plum-700 hover:underline">
            View my profile
          </button>
        </div>
      </div>
    </div>
  );
}
