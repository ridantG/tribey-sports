import type { ButtonHTMLAttributes, ReactNode } from "react";

export function Card({ className = "", children }: { className?: string; children: ReactNode }) {
  return <div className={`rounded-card border border-line bg-surface shadow-card ${className}`}>{children}</div>;
}

/** Card title row: title + muted subtitle, optional icon and right-side action. */
export function CardHeader({ title, sub, icon, action }: { title: ReactNode; sub?: ReactNode; icon?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="flex min-w-0 items-start gap-2.5">
        {icon && <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-control bg-brand-soft text-brand">{icon}</span>}
        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-ink">{title}</h3>
          {sub && <p className="text-xs text-subtle">{sub}</p>}
        </div>
      </div>
      {action}
    </div>
  );
}

/** Dashboard KPI tile: label + icon, big value with muted unit, note, optional progress bar (0–1). */
export function StatTile({
  label,
  value,
  unit,
  note,
  icon,
  progress,
  bar = "bg-brand",
}: {
  label: string;
  value: ReactNode;
  unit?: string;
  note?: ReactNode;
  icon?: ReactNode;
  progress?: number;
  bar?: string;
}) {
  return (
    <Card className="p-4">
      <div className="flex items-start justify-between gap-2 text-xs font-medium text-subtle">
        {label}
        {icon && <span className="text-brand">{icon}</span>}
      </div>
      <div className="mt-2 text-2xl leading-none font-semibold text-ink tabular-nums">
        {value}
        {unit && <span className="ml-1 text-sm font-normal text-subtle">{unit}</span>}
      </div>
      {note && <div className="mt-1.5 text-xs text-subtle">{note}</div>}
      {progress !== undefined && (
        <div className="mt-3 h-1 rounded-full bg-well-strong">
          <div className={`h-full rounded-full ${bar}`} style={{ width: `${Math.min(1, Math.max(0, progress)) * 100}%` }} />
        </div>
      )}
    </Card>
  );
}

/** Segmented control (tabs on a grey track). */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: readonly { value: T; label: ReactNode }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div role="group" aria-label={label} className="inline-flex max-w-full gap-0.5 overflow-x-auto rounded-control bg-well-strong p-0.5">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={o.value === value}
          onClick={() => onChange(o.value)}
          className={`rounded-chip px-2.5 py-1 text-xs font-semibold whitespace-nowrap transition ${
            o.value === value ? "bg-surface text-ink shadow-card" : "text-subtle hover:text-ink"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

const badgeTones = {
  soft: "bg-brand-soft text-brand",
  solid: "bg-brand text-white",
  neutral: "bg-well-strong text-muted",
  green: "bg-success-soft text-success",
};

export function Badge({
  tone = "soft",
  className = "",
  children,
}: {
  tone?: keyof typeof badgeTones;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold whitespace-nowrap ${badgeTones[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

const btnVariants = {
  primary: "bg-ink text-white hover:opacity-90",
  accent: "bg-brand text-white hover:opacity-90",
  outline: "border border-line-strong text-body hover:bg-well",
  soft: "bg-well-strong text-body hover:bg-line",
};
const btnSizes = { md: "px-5 py-2.5 text-sm", sm: "px-3.5 py-1.5 text-sm" };

type ButtonVariant = keyof typeof btnVariants;


/** Button classes, for links styled as buttons. */
export const btn = (variant: ButtonVariant = "primary", size: keyof typeof btnSizes = "md") =>
  `inline-flex items-center justify-center gap-1.5 rounded-full font-semibold whitespace-nowrap transition disabled:cursor-not-allowed disabled:opacity-40 ${btnSizes[size]} ${btnVariants[variant]}`;

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant; size?: keyof typeof btnSizes }) {
  return <button className={`${btn(variant, size)} ${className}`} {...props} />;
}

export function Pill({ active = false, onClick, children }: { active?: boolean; onClick?: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold whitespace-nowrap transition ${
        active ? "bg-ink text-white" : "border border-line bg-surface text-muted hover:border-field-line"
      }`}
    >
      {children}
    </button>
  );
}

export function SectionHeader({ title, icon, action }: { title: string; icon?: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-4 flex items-end justify-between gap-3">
      <div className="flex min-w-0 items-center gap-2.5">
        {icon && <span className="shrink-0 text-brand">{icon}</span>}
        <h2 className="min-w-0 text-xl leading-tight font-semibold text-ink">{title}</h2>
      </div>
      {action}
    </div>
  );
}

export const fieldClass =
  "mt-1 w-full rounded-control bg-well-strong px-3 py-2 text-sm text-ink outline-hidden focus:ring-2 focus:ring-brand/40";

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="block text-label font-semibold text-muted uppercase">{label}</span>
      {children}
    </label>
  );
}

const initialsOf = (name: string) =>
  name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

/** Square team crest with initials (e.g. "CS"). */
export function TeamMark({ name, accent = false }: { name: string; accent?: boolean }) {
  return (
    <span
      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-chip border text-xs font-bold ${
        accent ? "border-brand-line bg-brand-soft text-brand" : "border-line bg-well text-muted"
      }`}
    >
      {initialsOf(name)}
    </span>
  );
}

export function Avatar({ name, accent = false, className = "h-7 w-7 text-xs" }: { name: string; accent?: boolean; className?: string }) {
  return (
    <span
      className={`flex shrink-0 items-center justify-center rounded-full font-bold ${
        accent ? "bg-brand text-white" : "bg-well-strong text-muted"
      } ${className}`}
    >
      {initialsOf(name)}
    </span>
  );
}
