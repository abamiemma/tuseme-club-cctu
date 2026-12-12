import { useEffect, useState, type FormEvent } from "react";
import { Trash2 } from "lucide-react";
import type { Activity, ActivityType, Member, Task, Transaction } from "../types";
import { useClub } from "../lib/store";
import { todayISO } from "../lib/date";
import { Button, Field, Modal, Select, Textarea, TextInput, Toggle } from "./ui";

const activityTypes: ActivityType[] = [
  "Rehearsal",
  "Workshop",
  "Dialogue",
  "Outreach",
  "Performance",
  "Meeting",
  "Fundraiser",
  "Launch",
];

const categories = [
  "Logistics",
  "Membership",
  "Communications",
  "Creative",
  "Administration",
  "Governance",
  "Welfare",
  "Finance",
];

const years = ["1st Year", "2nd Year", "3rd Year", "Staff"];

const formFooter = (onClose: () => void, formId: string, label: string) => (
  <>
    <Button type="button" variant="outline" onClick={onClose}>
      Cancel
    </Button>
    <Button type="submit" form={formId} variant="accent">
      {label}
    </Button>
  </>
);

export function ActivityModal({
  open,
  onClose,
  activity,
  defaultDate,
}: {
  open: boolean;
  onClose: () => void;
  activity?: Activity | null;
  defaultDate?: string;
}) {
  const { addActivity, updateActivity, deleteActivity, currentUser, data } = useClub();
  const [form, setForm] = useState({
    title: "",
    type: "Rehearsal" as ActivityType,
    date: todayISO(),
    start: "16:00",
    end: "18:00",
    venue: "",
    description: "",
    leadId: currentUser.id,
    capacity: 30,
    status: "Upcoming" as Activity["status"],
  });

  useEffect(() => {
    if (!open) return;
    if (activity) {
      setForm({
        title: activity.title,
        type: activity.type,
        date: activity.date,
        start: activity.start,
        end: activity.end,
        venue: activity.venue,
        description: activity.description,
        leadId: activity.leadId,
        capacity: activity.capacity,
        status: activity.status,
      });
    } else {
      setForm({
        title: "",
        type: "Rehearsal",
        date: defaultDate ?? todayISO(),
        start: "16:00",
        end: "18:00",
        venue: "",
        description: "",
        leadId: currentUser.id,
        capacity: 30,
        status: "Upcoming",
      });
    }
  }, [open, activity, defaultDate, currentUser.id]);

  const update = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.venue.trim()) return;
    if (activity) {
      updateActivity(activity.id, form);
    } else {
      addActivity({
        ...form,
        rsvps: 0,
        rsvpedBy: [],
        flagship: false,
      });
    }
    onClose();
  };

  const leads = data.members.filter((m) => m.status !== "Alumni");

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={activity ? "Edit activity" : "Plan a new activity"}
      subtitle="Activities appear on the club calendar and the overview dashboard."
      footer={formFooter(onClose, "activity-form", activity ? "Save changes" : "Add to calendar")}
    >
      <form id="activity-form" onSubmit={submit} className="space-y-4">
        <Field label="Activity title">
          <TextInput
            autoFocus
            value={form.title}
            onChange={(e) => update("title", e.target.value)}
            placeholder="e.g. Rehearsal — Voices of Tomorrow"
            required
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Type">
            <Select value={form.type} onChange={(e) => update("type", e.target.value as ActivityType)}>
              {activityTypes.map((type) => (
                <option key={type}>{type}</option>
              ))}
            </Select>
          </Field>
          <Field label="Status">
            <Select value={form.status} onChange={(e) => update("status", e.target.value as Activity["status"])}>
              <option>Upcoming</option>
              <option>Completed</option>
              <option>Draft</option>
            </Select>
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <Field label="Date">
            <TextInput type="date" value={form.date} onChange={(e) => update("date", e.target.value)} required />
          </Field>
          <Field label="Starts">
            <TextInput type="time" value={form.start} onChange={(e) => update("start", e.target.value)} required />
          </Field>
          <Field label="Ends">
            <TextInput type="time" value={form.end} onChange={(e) => update("end", e.target.value)} required />
          </Field>
        </div>
        <Field label="Venue">
          <TextInput
            value={form.venue}
            onChange={(e) => update("venue", e.target.value)}
            placeholder="e.g. Assembly Hall Annex"
            required
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Activity lead">
            <Select value={form.leadId} onChange={(e) => update("leadId", e.target.value)}>
              {leads.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Capacity">
            <TextInput
              type="number"
              min={1}
              value={form.capacity}
              onChange={(e) => update("capacity", Number(e.target.value))}
            />
          </Field>
        </div>
        <Field label="Description" hint="optional">
          <Textarea
            value={form.description}
            onChange={(e) => update("description", e.target.value)}
            placeholder="What will happen, who is it for, and what should members bring?"
          />
        </Field>
        {activity && (
          <div className="flex items-center justify-between rounded-xl bg-rose-100/40 px-3.5 py-2.5">
            <p className="text-[11.5px] text-ink-soft">This removes the activity from all calendars.</p>
            <button
              type="button"
              onClick={() => {
                deleteActivity(activity.id);
                onClose();
              }}
              className="inline-flex items-center gap-1.5 text-[11.5px] font-bold text-rose-600 hover:underline"
            >
              <Trash2 size={13} /> Delete
            </button>
          </div>
        )}
      </form>
    </Modal>
  );
}

export function TaskModal({
  open,
  onClose,
  task,
  defaultStatus = "todo",
}: {
  open: boolean;
  onClose: () => void;
  task?: Task | null;
  defaultStatus?: Task["status"];
}) {
  const { addTask, updateTask, deleteTask, data, currentUser } = useClub();
  const [form, setForm] = useState({
    title: "",
    detail: "",
    assigneeId: currentUser.id,
    due: todayISO(),
    priority: "Medium" as Task["priority"],
    category: "Communications",
    status: defaultStatus,
  });

  useEffect(() => {
    if (!open) return;
    if (task) {
      setForm({
        title: task.title,
        detail: task.detail ?? "",
        assigneeId: task.assigneeId,
        due: task.due,
        priority: task.priority,
        category: task.category,
        status: task.status,
      });
    } else {
      setForm({
        title: "",
        detail: "",
        assigneeId: currentUser.id,
        due: todayISO(),
        priority: "Medium",
        category: "Communications",
        status: defaultStatus,
      });
    }
  }, [open, task, defaultStatus, currentUser.id]);

  const update = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    if (task) updateTask(task.id, form);
    else addTask(form);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={task ? "Edit task" : "Add a task"}
      subtitle="Keep the work moving between meetings."
      footer={formFooter(onClose, "task-form", task ? "Save changes" : "Create task")}
    >
      <form id="task-form" onSubmit={submit} className="space-y-4">
        <Field label="Task">
          <TextInput
            autoFocus
            value={form.title}
            onChange={(e) => update("title", e.target.value)}
            placeholder="e.g. Confirm chairs for the General Assembly"
            required
          />
        </Field>
        <Field label="Notes" hint="optional">
          <Textarea
            value={form.detail ?? ""}
            onChange={(e) => update("detail", e.target.value)}
            placeholder="Add context, links or requirements"
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Assignee">
            <Select value={form.assigneeId} onChange={(e) => update("assigneeId", e.target.value)}>
              {data.members
                .filter((m) => m.status === "Active")
                .map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
            </Select>
          </Field>
          <Field label="Due date">
            <TextInput type="date" value={form.due} onChange={(e) => update("due", e.target.value)} />
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Priority">
            <Select
              value={form.priority}
              onChange={(e) => update("priority", e.target.value as Task["priority"])}
            >
              <option>High</option>
              <option>Medium</option>
              <option>Low</option>
            </Select>
          </Field>
          <Field label="Category">
            <Select value={form.category} onChange={(e) => update("category", e.target.value)}>
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </Select>
          </Field>
        </div>
        <Field label="Status">
          <Select value={form.status} onChange={(e) => update("status", e.target.value as Task["status"])}>
            <option value="todo">To do</option>
            <option value="in-progress">In progress</option>
            <option value="done">Done</option>
          </Select>
        </Field>
        {task && (
          <div className="flex items-center justify-between rounded-xl bg-rose-100/40 px-3.5 py-2.5">
            <p className="text-[11.5px] text-ink-soft">Remove this task from the board.</p>
            <button
              type="button"
              onClick={() => {
                deleteTask(task.id);
                onClose();
              }}
              className="inline-flex items-center gap-1.5 text-[11.5px] font-bold text-rose-600 hover:underline"
            >
              <Trash2 size={13} /> Delete
            </button>
          </div>
        )}
      </form>
    </Modal>
  );
}

export function MemberModal({
  open,
  onClose,
  member,
}: {
  open: boolean;
  onClose: () => void;
  member?: Member | null;
}) {
  const { addMember, updateMember, deleteMember, currentUser } = useClub();
  const [form, setForm] = useState({
    name: "",
    role: "General member",
    year: "1st Year",
    programme: "",
    email: "",
    phone: "",
    status: "Active" as Member["status"],
    exec: false,
    attendance: 80,
    pronouns: "",
  });

  useEffect(() => {
    if (!open) return;
    if (member) {
      setForm({
        name: member.name,
        role: member.role,
        year: member.year,
        programme: member.programme,
        email: member.email,
        phone: member.phone,
        status: member.status,
        exec: member.exec,
        attendance: member.attendance,
        pronouns: member.pronouns ?? "",
      });
    } else {
      setForm({
        name: "",
        role: "General member",
        year: "1st Year",
        programme: "",
        email: "",
        phone: "",
        status: "Active",
        exec: false,
        attendance: 80,
        pronouns: "",
      });
    }
  }, [open, member]);

  const update = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) return;
    if (member) updateMember(member.id, form);
    else addMember({ ...form, joined: todayISO() });
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={member ? "Member profile" : "Add a member"}
      subtitle="Details are kept in the Club's Register of Members."
      footer={formFooter(onClose, "member-form", member ? "Save changes" : "Add member")}
    >
      <form id="member-form" onSubmit={submit} className="space-y-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="Full name">
            <TextInput
              autoFocus
              value={form.name}
              onChange={(e) => update("name", e.target.value)}
              placeholder="e.g. Abena Ofori"
              required
            />
          </Field>
          <Field label="Email">
            <TextInput
              type="email"
              value={form.email}
              onChange={(e) => update("email", e.target.value)}
              placeholder="name@cctu.edu.gh"
              required
            />
          </Field>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="Club role">
            <TextInput value={form.role} onChange={(e) => update("role", e.target.value)} />
          </Field>
          <Field label="Phone">
            <TextInput value={form.phone} onChange={(e) => update("phone", e.target.value)} placeholder="+233 …" />
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <Field label="Level">
            <Select value={form.year} onChange={(e) => update("year", e.target.value)}>
              {years.map((y) => (
                <option key={y}>{y}</option>
              ))}
            </Select>
          </Field>
          <Field label="Status">
            <Select
              value={form.status}
              onChange={(e) => update("status", e.target.value as Member["status"])}
            >
              <option>Active</option>
              <option>Alumni</option>
              <option>Patron</option>
            </Select>
          </Field>
          <Field label="Attendance %">
            <TextInput
              type="number"
              min={0}
              max={100}
              value={form.attendance}
              onChange={(e) => update("attendance", Number(e.target.value))}
            />
          </Field>
        </div>
        <Field label="Programme">
          <TextInput
            value={form.programme}
            onChange={(e) => update("programme", e.target.value)}
            placeholder="e.g. HND Accountancy"
          />
        </Field>
        <Toggle
          checked={form.exec}
          onChange={(v) => update("exec", v)}
          label="Serving on the Executive Committee"
          description="Executive members can be assigned as activity leads."
        />
        {member && member.id !== currentUser.id && (
          <div className="flex items-center justify-between rounded-xl bg-rose-100/40 px-3.5 py-2.5">
            <p className="text-[11.5px] text-ink-soft">Remove this member from the register.</p>
            <button
              type="button"
              onClick={() => {
                deleteMember(member.id);
                onClose();
              }}
              className="inline-flex items-center gap-1.5 text-[11.5px] font-bold text-rose-600 hover:underline"
            >
              <Trash2 size={13} /> Remove
            </button>
          </div>
        )}
      </form>
    </Modal>
  );
}

export function AnnouncementModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { addAnnouncement, currentUser } = useClub();
  const [form, setForm] = useState({ title: "", body: "", tag: "Club-wide", pinned: false });

  useEffect(() => {
    if (open) setForm({ title: "", body: "", tag: "Club-wide", pinned: false });
  }, [open]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.body.trim()) return;
    addAnnouncement({ ...form, authorId: currentUser.id });
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Share an announcement"
      subtitle="Post updates for the whole club. Pinned posts stay at the top of the feed."
      footer={formFooter(onClose, "announcement-form", "Publish announcement")}
    >
      <form id="announcement-form" onSubmit={submit} className="space-y-4">
        <Field label="Headline">
          <TextInput
            autoFocus
            value={form.title}
            onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
            placeholder="e.g. Rehearsal moves to Assembly Hall Annex"
            required
          />
        </Field>
        <Field label="Message">
          <Textarea
            value={form.body}
            onChange={(e) => setForm((p) => ({ ...p, body: e.target.value }))}
            placeholder="Share the details, dates and any action members need to take…"
            className="min-h-[160px]"
            required
          />
        </Field>
        <Field label="Tag">
          <Select value={form.tag} onChange={(e) => setForm((p) => ({ ...p, tag: e.target.value }))}>
            {["Club-wide", "Creative", "Meeting", "Welfare", "Administration", "Opportunity"].map((tag) => (
              <option key={tag}>{tag}</option>
            ))}
          </Select>
        </Field>
        <Toggle
          checked={form.pinned}
          onChange={(v) => setForm((p) => ({ ...p, pinned: v }))}
          label="Pin to the top of the feed"
          description="Use for time-sensitive or club-wide notices."
        />
      </form>
    </Modal>
  );
}

export function TransactionModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { addTransaction } = useClub();
  const [form, setForm] = useState({
    description: "",
    amount: 100,
    date: todayISO(),
    type: "expense" as Transaction["type"],
    category: "Programmes",
    approved: false,
  });

  useEffect(() => {
    if (open)
      setForm({
        description: "",
        amount: 100,
        date: todayISO(),
        type: "expense",
        category: "Programmes",
        approved: false,
      });
  }, [open]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.description.trim() || !form.amount) return;
    addTransaction({ ...form, amount: Number(form.amount) });
    onClose();
  };

  const needsExecutive = form.amount > 300;
  const needsAssembly = form.amount > 1000;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Record a transaction"
      subtitle="The Treasurer maintains these books for every General Assembly report."
      footer={formFooter(onClose, "transaction-form", "Save transaction")}
    >
      <form id="transaction-form" onSubmit={submit} className="space-y-4">
        <Field label="Description">
          <TextInput
            autoFocus
            value={form.description}
            onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
            placeholder="e.g. Printing for Open Mic night"
            required
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Type">
            <Select
              value={form.type}
              onChange={(e) => setForm((p) => ({ ...p, type: e.target.value as Transaction["type"] }))}
            >
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </Select>
          </Field>
          <Field label="Amount (GHS)">
            <TextInput
              type="number"
              min={0}
              step="0.01"
              value={form.amount}
              onChange={(e) => setForm((p) => ({ ...p, amount: Number(e.target.value) }))}
            />
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Date">
            <TextInput
              type="date"
              value={form.date}
              onChange={(e) => setForm((p) => ({ ...p, date: e.target.value }))}
            />
          </Field>
          <Field label="Category">
            <Select
              value={form.category}
              onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
            >
              {[
                "Programmes",
                "Outreach",
                "Publicity",
                "Refreshments",
                "Operations",
                "Logistics",
                "Welfare",
                "Membership dues",
                "Fundraising",
                "Donations",
                "Institutional support",
              ].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </Select>
          </Field>
        </div>
        {form.type === "expense" && (
          <div className="rounded-xl border border-line bg-canvas/60 p-3.5 text-[11.5px] leading-relaxed text-ink-soft">
            <p className="font-bold text-ink">Constitutional approval check</p>
            <p className="mt-1">
              Under GHS 300: routine spending.{" "}
              {needsExecutive && "Above GHS 300: Executive Committee approval required. "}
              {needsAssembly && "Above GHS 1,000: General Assembly approval required."}
            </p>
          </div>
        )}
        <Toggle
          checked={form.approved}
          onChange={(v) => setForm((p) => ({ ...p, approved: v }))}
          label="Approved expense"
          description="Leave off for items awaiting the Executive Committee or General Assembly."
        />
      </form>
    </Modal>
  );
}

export function ConfirmModal({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = "Delete",
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmLabel?: string;
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      size="sm"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            className="bg-rose-600 text-white hover:bg-rose-600/90"
            onClick={() => {
              onConfirm();
              onClose();
            }}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      <p className="text-[13px] leading-relaxed text-ink-soft">{description}</p>
    </Modal>
  );
}
