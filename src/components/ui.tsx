import {
  useEffect,
  type ButtonHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
  type InputHTMLAttributes,
} from "react";
import { CheckCircle2, Info, AlertTriangle, X } from "lucide-react";
import { cn } from "../utils/cn";
import { useClub } from "../lib/store";

type Variant = "primary" | "accent" | "yellow" | "outline" | "soft" | "ghost" | "danger";
type Size = "sm" | "md" | "lg" | "icon" | "icon-sm";

const variantClasses: Record<Variant, string> = {
  primary:
    "bg-plum-900 text-white hover:bg-plum-800 shadow-[0_10px_20px_-14px_rgba(38,18,67,0.8)]",
  accent:
    "bg-orange-500 text-white hover:bg-orange-600 shadow-[0_10px_20px_-14px_rgba(242,114,31,0.9)]",
  yellow: "bg-sun-400 text-plum-900 hover:bg-sun-500",
  outline: "border border-line bg-white text-ink hover:border-plum-300 hover:bg-plum-50",
  soft: "bg-plum-100 text-plum-800 hover:bg-plum-200/70",
  ghost: "text-ink-soft hover:bg-ink/[0.05] hover:text-ink",
  danger: "bg-rose-100 text-rose-600 hover:bg-rose-100/70",
};

const sizeClasses: Record<Size, string> = {
  sm: "h-8.5 px-3 text-[12.5px] gap-1.5 rounded-lg",
  md: "h-10 px-4 text-[13px] gap-2 rounded-xl",
  lg: "h-11.5 px-5 text-[13.5px] gap-2 rounded-xl",
  icon: "h-10 w-10 rounded-xl",
  "icon-sm": "h-8 w-8 rounded-lg",
};

export function Button({
  variant = "primary",
  size = "md",
  className,
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: Size }) {
  return (
    <button
      className={cn(
        "focus-ring inline-flex shrink-0 select-none items-center justify-center whitespace-nowrap font-semibold transition-all duration-150 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50",
        variantClasses[variant],
        sizeClasses[size],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export type Tone = "plum" | "orange" | "sun" | "teal" | "rose" | "green" | "blue" | "neutral" | "outline";

const toneClasses: Record<Tone, string> = {
  plum: "bg-plum-100 text-plum-700",
  orange: "bg-orange-100 text-orange-700",
  sun: "bg-sun-100 text-sun-600",
  teal: "bg-teal-100 text-teal-600",
  rose: "bg-rose-100 text-rose-600",
  green: "bg-green-100 text-green-600",
  blue: "bg-blue-100 text-blue-600",
  neutral: "bg-ink/[0.06] text-ink-soft",
  outline: "border border-line bg-white text-ink-soft",
};

export function Badge({
  tone = "neutral",
  className,
  children,
}: {
  tone?: Tone;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10.5px] font-bold leading-none tracking-[0.01em]",
        toneClasses[tone],
        className
      )}
    >
      {children}
    </span>
  );
}

const avatarPalette = [
  "bg-plum-100 text-plum-700",
  "bg-orange-100 text-orange-700",
  "bg-sun-100 text-sun-600",
  "bg-teal-100 text-teal-600",
  "bg-rose-100 text-rose-600",
  "bg-blue-100 text-blue-600",
];
const avatarSizes = {
  xs: "h-6 w-6 text-[9px]",
  sm: "h-8 w-8 text-[10.5px]",
  md: "h-10 w-10 text-xs",
  lg: "h-12 w-12 text-sm",
  xl: "h-16 w-16 text-lg",
};

export function initials(name: string) {
  const clean = name.replace(/^(mr|mrs|ms|dr|prof)\.?\s+/i, "");
  const parts = clean.trim().split(/\s+/);
  return `${parts[0]?.[0] ?? ""}${parts[parts.length - 1]?.[0] ?? ""}`.toUpperCase();
}

export function Avatar({
  name,
  size = "md",
  className,
  ring,
}: {
  name: string;
  size?: keyof typeof avatarSizes;
  className?: string;
  ring?: boolean;
}) {
  const hash = [...name].reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  return (
    <span
      title={name}
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full font-bold uppercase tracking-wide",
        avatarPalette[hash % avatarPalette.length],
        avatarSizes[size],
        ring && "ring-2 ring-white",
        className
      )}
    >
      {initials(name)}
    </span>
  );
}

export function AvatarStack({ names, max = 3 }: { names: string[]; max?: number }) {
  const shown = names.slice(0, max);
  const extra = names.length - shown.length;
  return (
    <div className="flex items-center">
      <div className="flex -space-x-2">
        {shown.map((name) => (
          <Avatar key={name} name={name} size="xs" ring />
        ))}
      </div>
      {extra > 0 && <span className="ml-2 text-[11px] font-semibold text-muted">+{extra}</span>}
    </div>
  );
}

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: ReactNode;
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow && <div className="eyebrow mb-2 text-orange-600">{eyebrow}</div>}
        <h1 className="page-title">{title}</h1>
        {description && <p className="mt-1.5 max-w-2xl text-[13.5px] leading-relaxed text-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
  size = "md",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
  size?: "sm" | "md" | "lg";
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open, onClose]);

  if (!open) return null;
  const widths = { sm: "max-w-md", md: "max-w-xl", lg: "max-w-3xl" };

  return (
    <div className="fixed inset-0 z-[70] overflow-y-auto">
      <div
        className="animate-fade-in fixed inset-0 bg-plum-950/45 backdrop-blur-[3px]"
        onClick={onClose}
        aria-hidden
      />
      <div className="relative flex min-h-full items-start justify-center p-3 py-6 sm:items-center sm:p-6">
        <div
          role="dialog"
          aria-modal="true"
          aria-label={title}
          className={cn(
            "animate-pop relative flex max-h-[90vh] w-full flex-col overflow-hidden rounded-2xl border border-white/60 bg-white shadow-lift",
            widths[size]
          )}
        >
          <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4 sm:px-6">
            <div>
              <h2 className="font-display text-[18px] font-extrabold tracking-[-0.02em] text-ink">
                {title}
              </h2>
              {subtitle && <p className="mt-1 text-xs leading-relaxed text-muted">{subtitle}</p>}
            </div>
            <button
              onClick={onClose}
              aria-label="Close dialog"
              className="focus-ring -mr-1 -mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-lg text-muted transition hover:bg-canvas hover:text-ink"
            >
              <X size={17} />
            </button>
          </div>
          <div className="thin-scroll min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6">{children}</div>
          {footer && (
            <div className="flex flex-wrap items-center justify-end gap-2 border-t border-line bg-canvas/60 px-5 py-3.5 sm:px-6">
              {footer}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function Field({
  label,
  hint,
  className,
  children,
}: {
  label: string;
  hint?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <label className={cn("block", className)}>
      <span className="field-label">
        {label}
        {hint && <span className="ml-2 font-medium normal-case tracking-normal text-muted">{hint}</span>}
      </span>
      {children}
    </label>
  );
}

export function TextInput({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn("input-base", className)} {...props} />;
}

export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn("input-base min-h-[96px] resize-y leading-relaxed", className)} {...props} />;
}

export function Select({ className, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        "input-base appearance-none bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2216%22%20height%3D%2216%22%20fill%3D%22none%22%20stroke%3D%22%23777080%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22m4%206%204%204%204-4%22%2F%3E%3C%2Fsvg%3E')] bg-[right_0.85rem_center] bg-no-repeat pr-9",
        className
      )}
      {...props}
    />
  );
}

export function Toggle({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
  description?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="focus-ring flex w-full items-start gap-3 rounded-xl border border-line bg-canvas/50 p-3.5 text-left transition hover:border-plum-300"
    >
      <span
        className={cn(
          "mt-0.5 inline-flex h-5 w-9 shrink-0 items-center rounded-full p-0.5 transition-colors",
          checked ? "bg-plum-900" : "bg-ink/15"
        )}
      >
        <span
          className={cn(
            "h-4 w-4 rounded-full bg-white shadow-sm transition-transform",
            checked && "translate-x-4"
          )}
        />
      </span>
      <span>
        <span className="block text-[13px] font-semibold text-ink">{label}</span>
        {description && <span className="mt-0.5 block text-[11.5px] leading-relaxed text-muted">{description}</span>}
      </span>
    </button>
  );
}

export function ProgressBar({
  value,
  tone = "plum",
  className,
}: {
  value: number;
  tone?: "plum" | "orange" | "sun" | "teal" | "rose" | "green";
  className?: string;
}) {
  const colors = {
    plum: "bg-plum-700",
    orange: "bg-orange-500",
    sun: "bg-sun-400",
    teal: "bg-teal-600",
    rose: "bg-rose-600",
    green: "bg-green-600",
  };
  return (
    <div className={cn("h-1.5 w-full overflow-hidden rounded-full bg-ink/[0.07]", className)}>
      <div
        className={cn("h-full rounded-full transition-all duration-500", colors[tone])}
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </div>
  );
}

export function Tabs<T extends string>({
  tabs,
  value,
  onChange,
  className,
}: {
  tabs: { value: T; label: string; count?: number }[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}) {
  return (
    <div className={cn("no-scrollbar flex gap-1 overflow-x-auto rounded-xl border border-line bg-white p-1", className)}>
      {tabs.map((tab) => (
        <button
          key={tab.value}
          onClick={() => onChange(tab.value)}
          className={cn(
            "focus-ring inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12px] font-semibold transition",
            value === tab.value
              ? "bg-plum-900 text-white shadow-sm"
              : "text-ink-soft hover:bg-canvas hover:text-ink"
          )}
        >
          {tab.label}
          {typeof tab.count === "number" && (
            <span
              className={cn(
                "rounded-full px-1.5 py-0.5 text-[9.5px] font-bold leading-none",
                value === tab.value ? "bg-white/20 text-white" : "bg-ink/[0.06] text-muted"
              )}
            >
              {tab.count}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-line bg-canvas/40 px-6 py-12 text-center">
      <div className="mb-3 grid h-11 w-11 place-items-center rounded-xl bg-white text-plum-600 shadow-soft">
        {icon}
      </div>
      <h3 className="text-[14px] font-bold text-ink">{title}</h3>
      <p className="mt-1 max-w-xs text-xs leading-relaxed text-muted">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function ToastHost() {
  const { toasts, dismissToast } = useClub();
  const icons = {
    default: <Info size={16} />,
    success: <CheckCircle2 size={16} />,
    warn: <AlertTriangle size={16} />,
  };
  return (
    <div
      aria-live="polite"
      aria-atomic="false"
      className="pointer-events-none fixed bottom-20 right-4 z-[90] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2 sm:bottom-5 sm:right-5"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="animate-pop pointer-events-auto flex items-center gap-3 rounded-xl border border-plum-800 bg-plum-900 px-3.5 py-3 text-white shadow-lift"
        >
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-white/10 text-sun-400">
            {icons[toast.tone ?? "default"]}
          </span>
          <p className="flex-1 text-[12.5px] font-medium leading-snug">{toast.text}</p>
          <button
            onClick={() => dismissToast(toast.id)}
            className="text-white/50 transition hover:text-white"
            aria-label="Dismiss notification"
          >
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}
