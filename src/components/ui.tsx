import type { ButtonHTMLAttributes, ReactNode } from "react";

/*
 * Shared UI kit. Server-safe (no hooks) so server components can use it too; the client-only
 * Modal lives in ./Modal. Colours, radii and shadows come from the tokens in app/globals.css.
 */

export function Card({ className = "", children }: { className?: string; children: ReactNode }) {
  return <div className={`rounded-card border border-line bg-surface shadow-card ${className}`}>{children}</div>;
}

/** Card title row: title + muted subtitle, optional icon and right-side action. */
export function CardHeader({ title, sub, icon, action }: { title: ReactNode; sub?: ReactNode; icon?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="flex min-w-0 items-start gap-3">
        {icon && <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-control bg-brand-soft text-brand">{icon}</span>}
        <div className="min-w-0">
          <h3 className="text-base leading-6 font-semibold text-ink">{title}</h3>
          {sub && <p className="text-sm text-subtle">{sub}</p>}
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
    <Card className="flex flex-col p-4">
      <div className="flex items-start justify-between gap-2 text-xs font-medium text-muted">
        {label}
        {icon && <span className="text-brand">{icon}</span>}
      </div>
      <div className="mt-2 truncate font-display text-display font-bold text-ink tabular-nums">
        {value}
        {unit && <span className="ml-1 font-sans text-sm font-normal text-subtle">{unit}</span>}
      </div>
      {note && <div className="mt-1 text-xs text-subtle">{note}</div>}
      {progress !== undefined && (
        <div className="mt-auto pt-3">
          <div className="h-1.5 overflow-hidden rounded-full bg-well-strong">
            <div className={`h-full rounded-full transition-[width] duration-500 ${bar}`} style={{ width: `${Math.min(1, Math.max(0, progress)) * 100}%` }} />
          </div>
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
    <div role="group" aria-label={label} className="inline-flex max-w-full gap-0.5 overflow-x-auto rounded-control bg-well-strong p-1">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={o.value === value}
          onClick={() => onChange(o.value)}
          className={`min-h-8 rounded-chip px-3 text-xs font-semibold whitespace-nowrap transition-colors ${
            o.value === value ? "bg-surface text-ink shadow-raised" : "text-muted hover:text-ink"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

const badgeTones = {
  brand: "bg-brand-soft text-brand-strong",
  solid: "bg-brand text-white",
  neutral: "bg-well-strong text-muted",
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  danger: "bg-danger-soft text-danger",
  info: "bg-info-soft text-info",
  gold: "bg-gold-soft text-gold",
};
export type BadgeTone = keyof typeof badgeTones;

/** Status pill. `dot` adds a leading dot; `live` makes it pulse. */
export function Badge({
  tone = "brand",
  dot = false,
  live = false,
  className = "",
  children,
}: {
  tone?: BadgeTone;
  dot?: boolean;
  live?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-semibold whitespace-nowrap ${badgeTones[tone]} ${className}`}>
      {(dot || live) && (
        <span className="relative flex h-1.5 w-1.5">
          {live && <span className="absolute inset-0 animate-ping rounded-full bg-current opacity-60" />}
          <span className="relative h-1.5 w-1.5 rounded-full bg-current" />
        </span>
      )}
      {children}
    </span>
  );
}

const btnVariants = {
  primary: "bg-ink text-white hover:bg-ink/85",
  accent: "bg-brand text-white hover:bg-brand-strong",
  outline: "border border-line-strong bg-surface text-body hover:border-field-line hover:bg-well",
  soft: "bg-well-strong text-body hover:bg-line",
  success: "bg-success-soft text-success hover:bg-success-line",
  ghost: "text-muted hover:bg-well-strong hover:text-ink",
};
const btnSizes = {
  xs: "h-7 px-2.5 text-xs [&_svg]:size-3.5",
  sm: "h-9 px-3.5 text-sm [&_svg]:size-4",
  md: "h-11 px-5 text-sm [&_svg]:size-4",
};
export type ButtonVariant = keyof typeof btnVariants;
export type ButtonSize = keyof typeof btnSizes;

/** Button classes, for links styled as buttons. `icon` makes it square (icon-only). */
export const btn = (variant: ButtonVariant = "primary", size: ButtonSize = "md", icon = false) =>
  `inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full font-semibold whitespace-nowrap transition-colors select-none active:translate-y-px disabled:pointer-events-none disabled:opacity-45 ${btnSizes[size]} ${btnVariants[variant]} ${icon ? "aspect-square px-0!" : ""}`;

export function Button({
  variant = "primary",
  size = "md",
  icon = false,
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant; size?: ButtonSize; icon?: boolean }) {
  return <button className={`${btn(variant, size, icon)} ${className}`} {...props} />;
}

/** Inline text link with brand colour, e.g. "All fixtures ›". */
export const linkClass = "inline-flex min-h-8 items-center gap-0.5 text-sm font-semibold text-brand underline-offset-4 hover:text-brand-strong hover:underline";

/** Filter chip. */
export function Pill({ active = false, onClick, children }: { active?: boolean; onClick?: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`inline-flex min-h-9 items-center gap-1.5 rounded-full px-3.5 text-sm font-semibold whitespace-nowrap transition-colors ${
        active ? "bg-ink text-white" : "border border-line bg-surface text-muted hover:border-field-line hover:text-ink"
      }`}
    >
      {children}
    </button>
  );
}

export function SectionHeader({ title, icon, action }: { title: string; icon?: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
      <div className="flex min-w-0 items-center gap-2.5">
        {icon && <span className="shrink-0 text-brand">{icon}</span>}
        <h2 className="min-w-0 font-display text-2xl leading-tight font-bold text-ink">{title}</h2>
      </div>
      {action}
    </div>
  );
}

/** Text inputs, selects and textareas. Red border once the user leaves an invalid field. */
export const fieldClass =
  "block min-h-10 w-full rounded-control border border-field-line bg-surface px-3 py-2 text-sm text-ink transition-colors hover:border-subtle disabled:cursor-not-allowed disabled:bg-well disabled:text-subtle user-invalid:border-danger";

/** Small centred number box: score entry, stat lines. */
export const numberFieldClass =
  "h-9 w-11 rounded-chip border border-field-line bg-surface px-1 text-center text-sm font-bold text-ink tabular-nums transition-colors hover:border-subtle";

/** Shared table styling: put `tableHead` on <thead> and `tableBody` on <tbody>. */
export const tableHead = "text-label font-semibold text-subtle uppercase [&_abbr]:no-underline [&_th]:py-2.5 [&_th]:font-semibold";
export const tableBody = "divide-y divide-line-soft [&_td]:py-2.5";

/** Uppercase eyebrow label above a group of content. */
export const labelClass = "text-label font-semibold text-muted uppercase";

export function Field({ label, hint, children }: { label: string; hint?: ReactNode; children: ReactNode }) {
  return (
    <label className="block space-y-1.5">
      <span className="block text-sm font-medium text-body">{label}</span>
      {children}
      {hint && <span className="block text-xs text-subtle">{hint}</span>}
    </label>
  );
}

const noticeTones = {
  info: "border-info-line bg-info-soft text-info",
  success: "border-success-line bg-success-soft text-success",
  warning: "border-warning-line bg-warning-soft text-warning",
  danger: "border-danger-line bg-danger-soft text-danger",
};

/** Tinted callout: alerts, form errors, announcements. */
export function Notice({
  tone = "info",
  icon,
  title,
  action,
  className = "",
  role,
  children,
}: {
  tone?: keyof typeof noticeTones;
  icon?: ReactNode;
  title?: ReactNode;
  action?: ReactNode;
  className?: string;
  role?: "alert" | "status";
  children?: ReactNode;
}) {
  return (
    <div role={role} className={`flex flex-wrap items-start gap-3 rounded-card border px-4 py-3 text-sm ${noticeTones[tone]} ${className}`}>
      {icon && <span className="mt-0.5 shrink-0">{icon}</span>}
      <div className="min-w-0 flex-1">
        {title && <div className="font-semibold">{title}</div>}
        {children}
      </div>
      {action && <div className="w-full pl-0 sm:w-auto sm:self-center">{action}</div>}
    </div>
  );
}

/** Empty-state message inside a card. */
export function Empty({ children }: { children: ReactNode }) {
  return <p className="rounded-control border border-dashed border-line px-4 py-8 text-center text-sm text-subtle">{children}</p>;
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
      aria-hidden
      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-chip border text-xs font-bold ${
        accent ? "border-brand-line bg-brand-soft text-brand-strong" : "border-line bg-well text-muted"
      }`}
    >
      {initialsOf(name)}
    </span>
  );
}

export function Avatar({ name, accent = false, className = "h-8 w-8 text-xs" }: { name: string; accent?: boolean; className?: string }) {
  return (
    <span
      aria-hidden
      className={`flex shrink-0 items-center justify-center rounded-full font-bold ${accent ? "bg-brand text-white" : "bg-well-strong text-muted"} ${className}`}
    >
      {initialsOf(name)}
    </span>
  );
}
