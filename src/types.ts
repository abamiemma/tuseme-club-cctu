export type PageKey =
  | "overview"
  | "calendar"
  | "activities"
  | "tasks"
  | "members"
  | "announcements"
  | "speak-out"
  | "finances"
  | "constitution"
  | "setup"
  | "golive";

export interface Member {
  id: string;
  name: string;
  role: string;
  year: string;
  programme: string;
  email: string;
  phone: string;
  joined: string;
  attendance: number;
  status: "Active" | "Alumni" | "Patron";
  exec: boolean;
  pronouns?: string;
  note?: string;
}

export type ActivityType =
  | "Rehearsal"
  | "Workshop"
  | "Dialogue"
  | "Outreach"
  | "Performance"
  | "Meeting"
  | "Fundraiser"
  | "Launch";

export type ActivityStatus = "Upcoming" | "Completed" | "Draft";

export interface Activity {
  id: string;
  title: string;
  type: ActivityType;
  date: string;
  start: string;
  end: string;
  venue: string;
  description: string;
  leadId: string;
  capacity: number;
  rsvps: number;
  status: ActivityStatus;
  rsvpedBy: string[];
  flagship?: boolean;
}

export type TaskStatus = "todo" | "in-progress" | "done";
export type Priority = "High" | "Medium" | "Low";

export interface Task {
  id: string;
  title: string;
  detail?: string;
  assigneeId: string;
  due: string;
  priority: Priority;
  category: string;
  status: TaskStatus;
}

export interface Announcement {
  id: string;
  title: string;
  body: string;
  authorId: string;
  date: string;
  tag: string;
  pinned: boolean;
  reactions: number;
}

export type ConcernStatus = "Received" | "In review" | "Referred" | "Resolved";

export interface Concern {
  id: string;
  ref: string;
  category: string;
  message: string;
  submittedAt: string;
  status: ConcernStatus;
  anonymous: boolean;
  year?: string;
}

export interface Transaction {
  id: string;
  description: string;
  amount: number;
  date: string;
  type: "income" | "expense";
  category: string;
  approved: boolean;
}

export interface BudgetLine {
  category: string;
  budget: number;
}

export interface ClubData {
  members: Member[];
  activities: Activity[];
  tasks: Task[];
  announcements: Announcement[];
  concerns: Concern[];
  transactions: Transaction[];
  budgets: BudgetLine[];
}

export type ToastMessage = { id: number; text: string; tone?: "default" | "success" | "warn" };
