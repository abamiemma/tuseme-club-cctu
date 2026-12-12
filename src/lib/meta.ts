import type { ActivityType, ConcernStatus, Priority, TaskStatus } from "../types";
import type { Tone } from "../components/ui";

export const typeTone: Record<ActivityType, Tone> = {
  Rehearsal: "plum",
  Workshop: "blue",
  Dialogue: "teal",
  Outreach: "orange",
  Performance: "rose",
  Meeting: "neutral",
  Fundraiser: "sun",
  Launch: "green",
};

export const typeBar: Record<ActivityType, string> = {
  Rehearsal: "bg-plum-500",
  Workshop: "bg-blue-600",
  Dialogue: "bg-teal-600",
  Outreach: "bg-orange-500",
  Performance: "bg-rose-600",
  Meeting: "bg-ink/40",
  Fundraiser: "bg-sun-400",
  Launch: "bg-green-600",
};

export const typeSoft: Record<ActivityType, string> = {
  Rehearsal: "bg-plum-50 border-plum-100",
  Workshop: "bg-blue-100/40 border-blue-100",
  Dialogue: "bg-teal-100/40 border-teal-100",
  Outreach: "bg-orange-50 border-orange-100",
  Performance: "bg-rose-100/40 border-rose-100",
  Meeting: "bg-ink/[0.03] border-line",
  Fundraiser: "bg-sun-50 border-sun-100",
  Launch: "bg-green-100/40 border-green-100",
};

export const priorityTone: Record<Priority, Tone> = {
  High: "rose",
  Medium: "sun",
  Low: "neutral",
};

export const priorityDot: Record<Priority, string> = {
  High: "bg-rose-600",
  Medium: "bg-sun-400",
  Low: "bg-ink/25",
};

export const concernTone: Record<ConcernStatus, Tone> = {
  Received: "orange",
  "In review": "sun",
  Referred: "blue",
  Resolved: "green",
};

export const taskStatusMeta: Record<TaskStatus, { label: string; tone: Tone }> = {
  todo: { label: "To do", tone: "neutral" },
  "in-progress": { label: "In progress", tone: "orange" },
  done: { label: "Done", tone: "green" },
};

export function formatGHS(amount: number, decimals = 0): string {
  return `GHS ${amount.toLocaleString("en-GH", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

export const announceTagTone: Record<string, Tone> = {
  "Club-wide": "plum",
  Creative: "rose",
  Meeting: "blue",
  Welfare: "teal",
  Administration: "sun",
  Opportunity: "green",
};

export const concernCategories = [
  "Academic pressure",
  "Gender-based violence",
  "Sexual & reproductive health",
  "Mental health",
  "Harassment",
  "Substance abuse",
  "Financial difficulty",
  "Discrimination",
  "Other",
];

export const yearOptions = ["1st Year", "2nd Year", "3rd Year", "Staff"];
