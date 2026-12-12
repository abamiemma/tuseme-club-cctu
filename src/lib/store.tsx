import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  Activity,
  Announcement,
  ClubData,
  Concern,
  ConcernStatus,
  Member,
  Task,
  TaskStatus,
  ToastMessage,
  Transaction,
} from "../types";
import { CURRENT_USER_ID, seedData } from "../data/seed";
import { todayISO } from "./date";
import { roleLabels, useAuth } from "./auth";

const STORE_KEY = "tuseme-club-v1";
const TABLES = ["members", "activities", "tasks", "announcements", "transactions", "budgets"] as const;
type Table = (typeof TABLES)[number];

const emptyData: ClubData = {
  members: [],
  activities: [],
  tasks: [],
  announcements: [],
  concerns: [],
  transactions: [],
  budgets: [],
};

function loadLocal(): ClubData {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<ClubData>;
      return {
        members: parsed.members ?? seedData.members,
        activities: parsed.activities ?? seedData.activities,
        tasks: parsed.tasks ?? seedData.tasks,
        announcements: parsed.announcements ?? seedData.announcements,
        concerns: parsed.concerns ?? seedData.concerns,
        transactions: parsed.transactions ?? seedData.transactions,
        budgets: parsed.budgets ?? seedData.budgets,
      };
    }
  } catch {
    // A corrupted local store should never block the app.
  }
  return structuredClone(seedData);
}

async function fetchRemote(client: SupabaseClient): Promise<ClubData> {
  const read = async <T,>(table: Table): Promise<T[]> => {
    const { data, error } = await client
      .from(table)
      .select("data")
      .order("created_at", { ascending: true });
    if (error) throw error;
    return (data ?? []).map((row) => row.data as T);
  };

  const [members, activities, tasks, announcements, transactions, budgets] = await Promise.all([
    read<Member>("members"),
    read<Activity>("activities"),
    read<Task>("tasks"),
    read<Announcement>("announcements"),
    read<Transaction>("transactions"),
    read<ClubData["budgets"][number]>("budgets"),
  ]);

  // Concerns are only returned to the welfare team (enforced by the database).
  let concerns: Concern[] = [];
  const response = await client.from("concerns").select("*").order("submitted_at", { ascending: false });
  if (!response.error) {
    concerns = (response.data ?? []).map((row) => ({
      id: String(row.id),
      ref: String(row.ref),
      category: String(row.category),
      message: String(row.message),
      submittedAt: String(row.submitted_at).slice(0, 10),
      status: row.status as ConcernStatus,
      anonymous: Boolean(row.anonymous),
      year: row.year ?? undefined,
    }));
  }

  return { members, activities, tasks, announcements, concerns, transactions, budgets };
}

let counter = 0;
function uid(prefix: string) {
  counter += 1;
  return `${prefix}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}${counter}`;
}

const EXEC_ONLY = "Only executive members can make this change.";
const MONEY_ONLY = "Only the Treasurer can change the club's finances.";

interface ClubContextValue {
  data: ClubData;
  currentUser: Member;
  toasts: ToastMessage[];
  remote: boolean;
  loaded: boolean;
  notify: (text: string, tone?: ToastMessage["tone"]) => void;
  dismissToast: (id: number) => void;
  refresh: () => Promise<void>;
  addActivity: (activity: Omit<Activity, "id">) => void;
  updateActivity: (id: string, patch: Partial<Activity>) => void;
  deleteActivity: (id: string) => void;
  toggleRsvp: (id: string) => void;
  addTask: (task: Omit<Task, "id">) => void;
  updateTask: (id: string, patch: Partial<Task>) => void;
  setTaskStatus: (id: string, status: TaskStatus) => void;
  deleteTask: (id: string) => void;
  addMember: (member: Omit<Member, "id">) => void;
  updateMember: (id: string, patch: Partial<Member>) => void;
  deleteMember: (id: string) => void;
  addAnnouncement: (announcement: Omit<Announcement, "id" | "date" | "reactions">) => void;
  togglePin: (id: string) => void;
  deleteAnnouncement: (id: string) => void;
  reactToAnnouncement: (id: string) => void;
  addConcern: (concern: {
    category: string;
    message: string;
    anonymous: boolean;
    year?: string;
  }) => Promise<string>;
  updateConcernStatus: (id: string, status: ConcernStatus) => void;
  addTransaction: (transaction: Omit<Transaction, "id">) => void;
  deleteTransaction: (id: string) => void;
  toggleApproval: (id: string) => void;
  resetData: () => void | Promise<void>;
  importSample: () => Promise<void>;
}

const ClubContext = createContext<ClubContextValue | null>(null);

export function ClubProvider({ children }: { children: ReactNode }) {
  const auth = useAuth();
  const remote = auth.status !== "local";
  const [data, setData] = useState<ClubData>(() => (remote ? emptyData : loadLocal()));
  const [loaded, setLoaded] = useState(!remote);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const timers = useRef<number[]>([]);

  const backend = useMemo<SupabaseClient | null>(
    () => (remote && auth.client && auth.profile && auth.perms.approved ? auth.client : null),
    [remote, auth.client, auth.profile, auth.perms.approved]
  );

  useEffect(() => {
    if (remote) return;
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(data));
    } catch {
      // Storage may be unavailable in private browsing.
    }
  }, [data, remote]);

  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  const notify = useCallback((text: string, tone: ToastMessage["tone"] = "default") => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
    const timer = window.setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 4200);
    timers.current.push(timer);
  }, []);

  const dismissToast = useCallback(
    (id: number) => setToasts((prev) => prev.filter((t) => t.id !== id)),
    []
  );

  const refresh = useCallback(async () => {
    if (!backend) return;
    try {
      const next = await fetchRemote(backend);
      setData(next);
      setLoaded(true);
    } catch (error) {
      const message = error instanceof Error ? error.message : (error as { message?: string })?.message;
      notify(`Couldn't load club data: ${message ?? "unknown error"}`, "warn");
    }
  }, [backend, notify]);

  // Load shared data and keep it live while connected.
  useEffect(() => {
    if (!remote) return;
    if (!backend) {
      setData(emptyData);
      setLoaded(false);
      return;
    }
    let timer: number | undefined;
    refresh();
    const channel = backend
      .channel("club-sync")
      .on("postgres_changes", { event: "*", schema: "public" }, () => {
        window.clearTimeout(timer);
        timer = window.setTimeout(refresh, 400);
      })
      .subscribe();
    return () => {
      window.clearTimeout(timer);
      backend.removeChannel(channel);
    };
  }, [remote, backend, refresh]);

  const run = useCallback(
    async (job: (client: SupabaseClient) => PromiseLike<{ error: { message: string } | null }>) => {
      if (!backend) return;
      const { error } = await job(backend);
      if (error) {
        notify(`That change couldn't be saved: ${error.message}`, "warn");
        refresh();
      }
    },
    [backend, notify, refresh]
  );

  const currentUser = useMemo<Member>(() => {
    if (!remote) {
      return data.members.find((m) => m.id === CURRENT_USER_ID) ?? data.members[0] ?? seedData.members[0];
    }
    const linked = auth.profile?.member_id
      ? data.members.find((m) => m.id === auth.profile?.member_id)
      : undefined;
    if (linked) return linked;
    const name = auth.profile?.full_name || auth.profile?.email?.split("@")[0] || "Guest";
    return {
      id: auth.profile?.member_id ?? auth.session?.user.id ?? "guest",
      name,
      role: roleLabels[auth.role],
      year: "",
      programme: "",
      email: auth.profile?.email ?? "",
      phone: "",
      joined: todayISO(),
      attendance: 100,
      status: auth.role === "patron" ? "Patron" : "Active",
      exec: auth.perms.edit,
    };
  }, [remote, data.members, auth.profile, auth.session, auth.role, auth.perms.edit]);

  const value = useMemo<ClubContextValue>(() => {
    const perms = auth.perms;
    const allow = (ok: boolean, message: string) => {
      if (!ok) notify(message, "warn");
      return ok;
    };
    const save = (table: Table, item: { id: string }) =>
      run((client) => client.from(table).upsert({ id: item.id, data: item }));
    const drop = (table: Table, id: string) =>
      run((client) => client.from(table).delete().eq("id", id));

    return {
      data,
      currentUser,
      toasts,
      remote,
      loaded,
      notify,
      dismissToast,
      refresh,

      addActivity: (activity) => {
        if (!allow(perms.edit, EXEC_ONLY)) return;
        const item: Activity = { ...activity, id: uid("a") };
        setData((prev) => ({ ...prev, activities: [item, ...prev.activities] }));
        save("activities", item);
        notify("Activity added to the club calendar", "success");
      },
      updateActivity: (id, patch) => {
        if (!allow(perms.edit, EXEC_ONLY)) return;
        const existing = data.activities.find((a) => a.id === id);
        if (!existing) return;
        const next = { ...existing, ...patch };
        setData((prev) => ({
          ...prev,
          activities: prev.activities.map((a) => (a.id === id ? next : a)),
        }));
        save("activities", next);
        notify("Activity updated", "success");
      },
      deleteActivity: (id) => {
        if (!allow(perms.edit, EXEC_ONLY)) return;
        setData((prev) => ({ ...prev, activities: prev.activities.filter((a) => a.id !== id) }));
        drop("activities", id);
        notify("Activity removed from the calendar", "warn");
      },
      toggleRsvp: (id) => {
        if (remote && !perms.approved) return;
        setData((prev) => ({
          ...prev,
          activities: prev.activities.map((a) => {
            if (a.id !== id) return a;
            const going = a.rsvpedBy.includes(currentUser.id);
            return {
              ...a,
              rsvpedBy: going
                ? a.rsvpedBy.filter((x) => x !== currentUser.id)
                : [...a.rsvpedBy, currentUser.id],
              rsvps: Math.max(0, a.rsvps + (going ? -1 : 1)),
            };
          }),
        }));
        if (remote) run((client) => client.rpc("toggle_rsvp", { p_activity: id }));
      },

      addTask: (task) => {
        if (!allow(perms.edit, EXEC_ONLY)) return;
        const item: Task = { ...task, id: uid("t") };
        setData((prev) => ({ ...prev, tasks: [item, ...prev.tasks] }));
        save("tasks", item);
        notify("Task created", "success");
      },
      updateTask: (id, patch) => {
        const existing = data.tasks.find((t) => t.id === id);
        if (!existing) return;
        if (!allow(perms.edit || existing.assigneeId === currentUser.id, EXEC_ONLY)) return;
        const next = { ...existing, ...patch };
        setData((prev) => ({ ...prev, tasks: prev.tasks.map((t) => (t.id === id ? next : t)) }));
        save("tasks", next);
      },
      setTaskStatus: (id, status) => {
        const existing = data.tasks.find((t) => t.id === id);
        if (!existing) return;
        if (
          !allow(
            perms.edit || existing.assigneeId === currentUser.id,
            "You can update tasks that are assigned to you."
          )
        )
          return;
        const next = { ...existing, status };
        setData((prev) => ({ ...prev, tasks: prev.tasks.map((t) => (t.id === id ? next : t)) }));
        save("tasks", next);
        if (status === "done") notify("Nice work. Task completed", "success");
      },
      deleteTask: (id) => {
        if (!allow(perms.edit, EXEC_ONLY)) return;
        setData((prev) => ({ ...prev, tasks: prev.tasks.filter((t) => t.id !== id) }));
        drop("tasks", id);
        notify("Task deleted", "warn");
      },

      addMember: (member) => {
        if (!allow(perms.edit, EXEC_ONLY)) return;
        const item: Member = { ...member, id: uid("m") };
        setData((prev) => ({ ...prev, members: [...prev.members, item] }));
        save("members", item);
        notify(`${member.name} added to the register`, "success");
      },
      updateMember: (id, patch) => {
        if (!allow(perms.edit, EXEC_ONLY)) return;
        const existing = data.members.find((m) => m.id === id);
        if (!existing) return;
        const next = { ...existing, ...patch };
        setData((prev) => ({ ...prev, members: prev.members.map((m) => (m.id === id ? next : m)) }));
        save("members", next);
        notify("Member updated", "success");
      },
      deleteMember: (id) => {
        if (!allow(perms.edit, EXEC_ONLY)) return;
        setData((prev) => ({ ...prev, members: prev.members.filter((m) => m.id !== id) }));
        drop("members", id);
        notify("Member removed from the register", "warn");
      },

      addAnnouncement: (announcement) => {
        if (!allow(perms.edit, EXEC_ONLY)) return;
        const item: Announcement = { ...announcement, id: uid("n"), date: todayISO(), reactions: 0 };
        setData((prev) => ({ ...prev, announcements: [item, ...prev.announcements] }));
        save("announcements", item);
        notify("Announcement shared with the club", "success");
      },
      togglePin: (id) => {
        if (!allow(perms.edit, EXEC_ONLY)) return;
        const existing = data.announcements.find((a) => a.id === id);
        if (!existing) return;
        const next = { ...existing, pinned: !existing.pinned };
        setData((prev) => ({
          ...prev,
          announcements: prev.announcements.map((a) => (a.id === id ? next : a)),
        }));
        save("announcements", next);
      },
      deleteAnnouncement: (id) => {
        if (!allow(perms.edit, EXEC_ONLY)) return;
        setData((prev) => ({
          ...prev,
          announcements: prev.announcements.filter((a) => a.id !== id),
        }));
        drop("announcements", id);
        notify("Announcement deleted", "warn");
      },
      reactToAnnouncement: (id) => {
        if (remote && !perms.approved) return;
        setData((prev) => ({
          ...prev,
          announcements: prev.announcements.map((a) =>
            a.id === id ? { ...a, reactions: a.reactions + 1 } : a
          ),
        }));
        if (remote) run((client) => client.rpc("react_announcement", { p_id: id }));
      },

      addConcern: async ({ category, message, anonymous, year }) => {
        if (remote) {
          if (!auth.client) throw new Error("The club database isn't connected.");
          const { data: ref, error } = await auth.client.rpc("submit_concern", {
            p_category: category,
            p_message: message,
            p_anonymous: anonymous,
            p_year: year ?? null,
          });
          if (error) throw new Error(error.message);
          return String(ref);
        }
        const highest = data.concerns.reduce((max, item) => {
          const n = Number(item.ref.split("-")[1]);
          return Number.isFinite(n) ? Math.max(max, n) : max;
        }, 1048);
        const ref = `TSM-${highest + 1}`;
        const concern: Concern = {
          id: uid("c"),
          ref,
          category,
          message,
          submittedAt: todayISO(),
          status: "Received",
          anonymous,
          year,
        };
        setData((prev) => ({ ...prev, concerns: [concern, ...prev.concerns] }));
        return ref;
      },
      updateConcernStatus: (id, status) => {
        if (!allow(perms.concerns, "Only the welfare team can update concerns.")) return;
        setData((prev) => ({
          ...prev,
          concerns: prev.concerns.map((c) => (c.id === id ? { ...c, status } : c)),
        }));
        if (remote) run((client) => client.from("concerns").update({ status }).eq("id", id));
        notify("Response status updated", "success");
      },

      addTransaction: (transaction) => {
        if (!allow(perms.money, MONEY_ONLY)) return;
        const item: Transaction = { ...transaction, id: uid("f") };
        setData((prev) => ({ ...prev, transactions: [item, ...prev.transactions] }));
        save("transactions", item);
        notify("Transaction recorded", "success");
      },
      deleteTransaction: (id) => {
        if (!allow(perms.money, MONEY_ONLY)) return;
        setData((prev) => ({
          ...prev,
          transactions: prev.transactions.filter((t) => t.id !== id),
        }));
        drop("transactions", id);
        notify("Transaction removed", "warn");
      },
      toggleApproval: (id) => {
        if (!allow(perms.money, MONEY_ONLY)) return;
        const existing = data.transactions.find((t) => t.id === id);
        if (!existing) return;
        const next = { ...existing, approved: !existing.approved };
        setData((prev) => ({
          ...prev,
          transactions: prev.transactions.map((t) => (t.id === id ? next : t)),
        }));
        save("transactions", next);
      },

      resetData: async () => {
        if (!remote) {
          setData(structuredClone(seedData));
          notify("Workspace reset to the sample club data", "success");
          return;
        }
        if (!allow(perms.admin, "Only an administrator can clear the club data.")) return;
        for (const table of TABLES) {
          await run((client) => client.from(table).delete().neq("id", ""));
        }
        await refresh();
        notify("All shared club data has been cleared", "warn");
      },
      importSample: async () => {
        if (!remote) return;
        if (!allow(perms.admin, "Only an administrator can load demo content.")) return;
        const rows: Record<Table, { id: string }[]> = {
          members: seedData.members,
          activities: seedData.activities,
          tasks: seedData.tasks,
          announcements: seedData.announcements,
          transactions: seedData.transactions,
          budgets: seedData.budgets.map((b) => ({ ...b, id: b.category })),
        };
        for (const table of TABLES) {
          await run((client) =>
            client.from(table).upsert(rows[table].map((item) => ({ id: item.id, data: item })))
          );
        }
        await refresh();
        notify("Demo content loaded. Remember to clear it before launch.", "success");
      },
    };
  }, [data, toasts, notify, dismissToast, currentUser, remote, loaded, auth, run, refresh]);

  return <ClubContext.Provider value={value}>{children}</ClubContext.Provider>;
}

export function useClub() {
  const ctx = useContext(ClubContext);
  if (!ctx) throw new Error("useClub must be used inside ClubProvider");
  return ctx;
}
