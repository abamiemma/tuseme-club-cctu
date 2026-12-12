export const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function iso(d: Date): string {
  const y = d.getFullYear();
  const m = `${d.getMonth() + 1}`.padStart(2, "0");
  const day = `${d.getDate()}`.padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function parseISO(value: string): Date {
  const [y, m, d] = value.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 12, 0, 0);
}

export const todayISO = () => iso(new Date());

export function addDays(value: string, amount: number): string {
  const d = parseISO(value);
  d.setDate(d.getDate() + amount);
  return iso(d);
}

export function addMonths(year: number, month: number, amount: number) {
  const d = new Date(year, month + amount, 1, 12);
  return { year: d.getFullYear(), month: d.getMonth() };
}

export function startOfWeek(value: string = todayISO()): string {
  const d = parseISO(value);
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return iso(d);
}

export function weekDates(value?: string): string[] {
  const start = startOfWeek(value);
  return Array.from({ length: 7 }, (_, i) => addDays(start, i));
}

export type MonthCell = { date: string; day: number; inMonth: boolean; weekend: boolean };

export function monthMatrix(year: number, month: number): MonthCell[] {
  const first = new Date(year, month, 1, 12);
  const offset = first.getDay() === 0 ? 6 : first.getDay() - 1;
  const start = new Date(year, month, 1 - offset, 12);
  return Array.from({ length: 42 }, (_, i) => {
    const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i, 12);
    const weekday = d.getDay();
    return {
      date: iso(d),
      day: d.getDate(),
      inMonth: d.getMonth() === month,
      weekend: weekday === 0 || weekday === 6,
    };
  });
}

export function fmt(value: string, options: Intl.DateTimeFormatOptions = {}): string {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    ...options,
  }).format(parseISO(value));
}

export function fmtLong(value: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(parseISO(value));
}

export function fmtMonthYear(year: number, month: number): string {
  return `${MONTHS[month]} ${year}`;
}

export function fmtNumber(value: string, options: Intl.DateTimeFormatOptions = {}): string {
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", ...options }).format(
    parseISO(value)
  );
}

export function time12(value: string): string {
  if (!value) return "";
  const [h, m] = value.split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  const hour = h % 12 === 0 ? 12 : h % 12;
  return `${hour}:${`${m || 0}`.padStart(2, "0")} ${suffix}`;
}

export function dayDiff(value: string, from: string = todayISO()): number {
  const a = parseISO(value).getTime();
  const b = parseISO(from).getTime();
  return Math.round((a - b) / 86_400_000);
}

export function relativeDay(value: string): string {
  const diff = dayDiff(value);
  if (diff === 0) return "Today";
  if (diff === 1) return "Tomorrow";
  if (diff === -1) return "Yesterday";
  if (diff > 1 && diff < 7) return `In ${diff} days`;
  if (diff < -1 && diff > -7) return `${Math.abs(diff)} days ago`;
  return fmt(value);
}

export function relativeShort(value: string): string {
  const diff = dayDiff(value);
  if (diff === 0) return "today";
  if (diff === 1) return "tomorrow";
  if (diff === -1) return "yesterday";
  if (diff > 0) return `in ${diff}d`;
  return `${Math.abs(diff)}d ago`;
}

export function prettyDate(value: string = todayISO()): string {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(parseISO(value));
}

export function monthOf(value: string): number {
  return parseISO(value).getMonth();
}

export function yearOf(value: string): number {
  return parseISO(value).getFullYear();
}

export function sortByDate<T extends { date: string }>(items: T[], direction: "asc" | "desc" = "asc") {
  return [...items].sort((a, b) =>
    direction === "asc" ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date)
  );
}

export function greeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}
