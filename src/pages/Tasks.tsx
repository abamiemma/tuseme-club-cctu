import { useMemo, useState, type ReactNode } from "react";
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  ListChecks,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  Users,
} from "lucide-react";
import type { Task, TaskStatus } from "../types";
import { useClub } from "../lib/store";
import { dayDiff, relativeShort } from "../lib/date";
import { priorityTone } from "../lib/meta";
import { Avatar, Badge, Button, EmptyState, PageHeader, ProgressBar, TextInput } from "../components/ui";
import { TaskModal } from "../components/modals";
import { cn } from "../utils/cn";

const columns: { key: TaskStatus; label: string; blurb: string; accent: string; icon: ReactNode }[] = [
  {
    key: "todo",
    label: "To do",
    blurb: "Ready when you are",
    accent: "bg-ink/40",
    icon: <ListChecks size={14} />,
  },
  {
    key: "in-progress",
    label: "In progress",
    blurb: "Being worked on now",
    accent: "bg-orange-500",
    icon: <Sparkles size={14} />,
  },
  {
    key: "done",
    label: "Done",
    blurb: "Shipped & celebrated",
    accent: "bg-green-600",
    icon: <CheckCircle2 size={14} />,
  },
];

export function Tasks() {
  const { data, currentUser, setTaskStatus, deleteTask } = useClub();
  const [query, setQuery] = useState("");
  const [scope, setScope] = useState<"all" | "mine">("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const [defaultStatus, setDefaultStatus] = useState<TaskStatus>("todo");

  const tasks = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.tasks
      .filter((task) => (scope === "mine" ? task.assigneeId === currentUser.id : true))
      .filter(
        (task) =>
          !q ||
          task.title.toLowerCase().includes(q) ||
          task.category.toLowerCase().includes(q) ||
          task.detail?.toLowerCase().includes(q)
      )
      .sort((a, b) => a.due.localeCompare(b.due));
  }, [data.tasks, query, scope, currentUser.id]);

  const openNew = (status: TaskStatus) => {
    setEditing(null);
    setDefaultStatus(status);
    setModalOpen(true);
  };
  const openEdit = (task: Task) => {
    setEditing(task);
    setModalOpen(true);
  };

  const done = data.tasks.filter((t) => t.status === "done").length;
  const overdue = data.tasks.filter((t) => t.status !== "done" && dayDiff(t.due) < 0).length;
  const dueThisWeek = data.tasks.filter(
    (t) => t.status !== "done" && dayDiff(t.due) >= 0 && dayDiff(t.due) <= 7
  ).length;
  const completion = Math.round((done / Math.max(1, data.tasks.length)) * 100);


  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="Get it done"
        title="Task board"
        description="The small moving parts behind every rehearsal, outreach and meeting. Assign, track and close the loop."
        actions={
          <Button variant="accent" onClick={() => openNew("todo")}>
            <Plus size={15} /> New task
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: "Open tasks", value: data.tasks.length - done, icon: <ListChecks size={15} />, tint: "bg-plum-100 text-plum-700" },
          { label: "Due this week", value: dueThisWeek, icon: <ListChecks size={15} />, tint: "bg-orange-100 text-orange-600" },
          { label: "Overdue", value: overdue, icon: <AlertCircle size={15} />, tint: "bg-rose-100 text-rose-600" },
          { label: "Completion", value: `${completion}%`, icon: <CheckCircle2 size={15} />, tint: "bg-green-100 text-green-600" },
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

      <div className="card flex flex-col gap-3 p-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="no-scrollbar flex gap-1 overflow-x-auto rounded-lg bg-canvas p-1">
          {(["all", "mine"] as const).map((option) => (
            <button
              key={option}
              onClick={() => setScope(option)}
              className={cn(
                "focus-ring inline-flex shrink-0 items-center gap-1.5 rounded-md px-3 py-1.5 text-[11.5px] font-semibold transition",
                scope === option ? "bg-white text-ink shadow-sm" : "text-muted hover:text-ink"
              )}
            >
              {option === "all" ? <Users size={12} /> : <Avatar name={currentUser.name} size="xs" />}
              {option === "all" ? "Whole club" : "My tasks"}
              <span className="rounded-full bg-ink/[0.06] px-1.5 py-0.5 text-[9px] font-bold leading-none text-muted">
                {option === "all"
                  ? data.tasks.filter((t) => t.status !== "done").length
                  : data.tasks.filter((t) => t.status !== "done" && t.assigneeId === currentUser.id).length}
              </span>
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <TextInput
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search tasks…"
              className="h-9 w-full py-0 pl-8 text-[12px] sm:w-[220px]"
            />
          </div>
          <span className="hidden text-[10px] text-muted sm:block">Sorted by due date</span>
        </div>
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-3">
        {columns.map((column) => {
          const columnTasks = tasks.filter((task) => task.status === column.key);
          return (
            <div key={column.key} className="flex flex-col rounded-2xl border border-line bg-canvas/60 p-2.5">
              <div className="flex items-center justify-between gap-2 px-1.5 pb-2.5 pt-1">
                <div className="flex items-center gap-2">
                  <span className={cn("h-2 w-2 rounded-full", column.accent)} />
                  <div>
                    <p className="text-[12px] font-bold text-ink">
                      {column.label}{" "}
                      <span className="ml-0.5 text-[10px] font-semibold text-muted">{columnTasks.length}</span>
                    </p>
                    <p className="text-[9.5px] text-muted">{column.blurb}</p>
                  </div>
                </div>
                <button
                  onClick={() => openNew(column.key)}
                  className="focus-ring grid h-7 w-7 place-items-center rounded-lg bg-white text-ink-soft shadow-sm transition hover:text-plum-700"
                  aria-label={`Add task to ${column.label}`}
                >
                  <Plus size={13} />
                </button>
              </div>

              <div className="space-y-2">
                {columnTasks.map((task) => {
                  const member = data.members.find((m) => m.id === task.assigneeId);
                  const isOverdue = task.status !== "done" && dayDiff(task.due) < 0;
                  return (
                    <article
                      key={task.id}
                      className={cn(
                        "group rounded-xl border border-line bg-white p-3.5 shadow-[0_1px_2px_rgba(35,26,51,0.03)] transition hover:border-plum-200 hover:shadow-soft",
                        task.status === "done" && "bg-white/70"
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <Badge tone={priorityTone[task.priority]}>
                          <span className={cn("h-1 w-1 rounded-full", task.priority === "High" ? "bg-rose-600" : task.priority === "Medium" ? "bg-sun-500" : "bg-ink/40")} />
                          {task.priority}
                        </Badge>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => openEdit(task)}
                            className="text-muted/60 transition hover:text-plum-700"
                            aria-label={`Edit ${task.title}`}
                          >
                            <Pencil size={11.5} />
                          </button>
                          <button
                            onClick={() => deleteTask(task.id)}
                            className="text-[9px] font-semibold text-muted/50 transition hover:text-rose-600"
                            aria-label={`Delete ${task.title}`}
                          >
                            <Trash2 size={11.5} />
                          </button>
                        </div>
                      </div>
                      <button onClick={() => openEdit(task)} className="mt-2 block w-full text-left">
                        <p
                          className={cn(
                            "text-[12px] font-semibold leading-snug text-ink",
                            task.status === "done" && "text-muted line-through decoration-ink/25"
                          )}
                        >
                          {task.title}
                        </p>
                        {task.detail && (
                          <p className="mt-1 line-clamp-2 text-[10px] leading-relaxed text-muted">{task.detail}</p>
                        )}
                      </button>
                      <div className="mt-2 flex items-center gap-1.5 text-[9.5px]">
                        <span className="rounded-full bg-canvas px-1.5 py-0.5 font-semibold text-ink-soft">
                          {task.category}
                        </span>
                        <span
                          className={cn(
                            "ml-auto font-semibold",
                            isOverdue ? "text-rose-600" : "text-muted"
                          )}
                        >
                          {isOverdue ? "Overdue " : task.status === "done" ? "Done " : "Due "}
                          {task.status === "done" ? "" : relativeShort(task.due)}
                        </span>
                      </div>
                      <div className="mt-2.5 flex items-center gap-2 border-t border-line/60 pt-2.5">
                        <Avatar name={member?.name ?? "Club member"} size="xs" />
                        <span className="min-w-0 flex-1 truncate text-[9.5px] text-muted">
                          {member?.name ?? "Unassigned"}
                        </span>
                        {task.status !== "done" ? (
                          <button
                            onClick={() => setTaskStatus(task.id, task.status === "todo" ? "in-progress" : "done")}
                            className={cn(
                              "focus-ring inline-flex h-6.5 items-center gap-1 rounded-md px-2 text-[9.5px] font-bold transition",
                              task.status === "in-progress"
                                ? "bg-green-100 text-green-600 hover:bg-green-600 hover:text-white"
                                : "bg-plum-50 text-plum-700 hover:bg-plum-900 hover:text-white"
                            )}
                          >
                            {task.status === "in-progress" ? <Check size={10} /> : <ArrowRight size={10} />}
                            {task.status === "in-progress" ? "Complete" : "Start"}
                          </button>
                        ) : (
                          <button
                            onClick={() => setTaskStatus(task.id, "todo")}
                            className="focus-ring inline-flex h-6.5 items-center gap-1 rounded-md px-2 text-[9.5px] font-bold text-muted transition hover:bg-canvas hover:text-ink"
                          >
                            <RotateCcw size={10} /> Reopen
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
                {columnTasks.length === 0 && (
                  <div className="rounded-xl border border-dashed border-line bg-white/50 px-3 py-8 text-center">
                    <p className="text-[11px] font-semibold text-ink-soft">Nothing here</p>
                    <p className="mt-0.5 text-[9.5px] text-muted">
                      {column.key === "done" ? "Completed tasks will appear here." : "Add a task to keep things moving."}
                    </p>
                    <button
                      onClick={() => openNew(column.key)}
                      className="mt-2 text-[10px] font-bold text-plum-700 hover:underline"
                    >
                      + Add task
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {tasks.length === 0 && (
        <EmptyState
          icon={<Search size={18} />}
          title="No tasks found"
          description="Clear the search or add a new task to get the club moving."
          action={
            <Button variant="accent" size="sm" onClick={() => openNew("todo")}>
              <Plus size={13} /> New task
            </Button>
          }
        />
      )}

      <div className="card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-green-100 text-green-600">
            <CheckCircle2 size={16} />
          </span>
          <div>
            <p className="text-[11.5px] font-bold text-ink">Club momentum · {completion}% complete</p>
            <p className="text-[10px] text-muted">
              {done} of {data.tasks.length} tasks closed. Every small win counts.
            </p>
          </div>
        </div>
        <ProgressBar value={completion} tone="green" className="w-full sm:w-40" />
      </div>

      <p className="text-center text-[9.5px] leading-relaxed text-muted/70">
        The Executive Committee meets at least once a month. Minutes are recorded by the Secretary and
        confirmed at the following meeting.
      </p>

      <TaskModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        task={editing}
        defaultStatus={defaultStatus}
      />
    </div>
  );
}
