import type { ButtonHTMLAttributes, ReactNode } from "react";

export function Card({ className = "", children }: { className?: string; children: ReactNode }) {
  return <div className={`rounded-xl border border-slate-200/70 bg-white shadow-xs ${className}`}>{children}</div>;
}

/** Card title row: title + muted subtitle, optional icon and right-side action. */
export function CardHeader({ title, sub, icon, action }: { title: ReactNode; sub?: ReactNode; icon?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="flex min-w-0 items-start gap-2.5">
        {icon && <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-brand-orange/10 text-brand-orange">{icon}</span>}
        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
          {sub && <p className="text-[11px] text-slate-500">{sub}</p>}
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
  bar = "bg-brand-orange",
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
      <div className="flex items-start justify-between gap-2 text-[11px] font-medium text-slate-500">
        {label}
        {icon && <span className="text-brand-orange">{icon}</span>}
      </div>
      <div className="mt-2 text-2xl leading-none font-semibold text-slate-900 tabular-nums">
        {value}
        {unit && <span className="ml-1 text-sm font-normal text-slate-400">{unit}</span>}
      </div>
      {note && <div className="mt-1.5 text-[11px] text-slate-500">{note}</div>}
      {progress !== undefined && (
        <div className="mt-3 h-1 rounded-full bg-slate-100">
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
    <div role="group" aria-label={label} className="inline-flex max-w-full gap-0.5 overflow-x-auto rounded-lg bg-slate-100 p-0.5">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={o.value === value}
          onClick={() => onChange(o.value)}
          className={`rounded-md px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap transition ${
            o.value === value ? "bg-white text-slate-900 shadow-xs" : "text-slate-500 hover:text-slate-800"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

const badgeTones = {
  soft: "bg-brand-orange/10 text-brand-orange",
  solid: "bg-brand-orange text-white",
  neutral: "bg-slate-100 text-slate-600",
  green: "bg-emerald-50 text-emerald-700",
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
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap ${badgeTones[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

const btnVariants = {
  primary: "bg-slate-900 text-white hover:opacity-90",
  accent: "bg-brand-orange text-white hover:opacity-90",
  outline: "border border-slate-300 text-slate-700 hover:bg-slate-50",
  soft: "bg-slate-100 text-slate-700 hover:bg-slate-200",
};
const btnSizes = { md: "px-5 py-2.5 text-sm", sm: "px-3.5 py-1.5 text-xs" };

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
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition ${
        active ? "bg-slate-900 text-white" : "border border-slate-200 bg-white text-slate-600 hover:border-slate-400"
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
        {icon && <span className="shrink-0 text-brand-orange">{icon}</span>}
        <h2 className="min-w-0 text-xl leading-tight font-semibold text-brand-navy">{title}</h2>
      </div>
      {action}
    </div>
  );
}

export function Stat({ label, value, unit, accent = false }: { label: string; value: string; unit?: string; accent?: boolean }) {
  return (
    <div className={`rounded-xl border p-3 ${accent ? "border-brand-orange/10 bg-brand-orange/10" : "border-slate-100 bg-white"}`}>
      <div className={`text-[10px] font-semibold tracking-wide uppercase ${accent ? "text-brand-orange" : "text-slate-500"}`}>
        {label}
      </div>
      <div className={`mt-1 text-2xl leading-tight font-semibold ${accent ? "text-brand-orange" : "text-slate-900"}`}>
        {value}
        {unit && <span className="ml-1 text-xs font-normal text-slate-500">{unit}</span>}
      </div>
    </div>
  );
}

const avatarTones = [
  "bg-brand-orange text-white",
  "bg-slate-700 text-white",
  "bg-orange-200 text-brand-orange",
  "bg-slate-200 text-slate-600",
];

export function AvatarStack({ initials, more }: { initials: string[]; more?: string }) {
  return (
    <div className="flex items-center -space-x-1">
      {initials.map((i, n) => (
        <div
          key={i}
          className={`flex h-6 w-6 items-center justify-center rounded-full text-[9px] font-bold ring-2 ring-white ${avatarTones[n % avatarTones.length]}`}
        >
          {i}
        </div>
      ))}
      {more && (
        <div className="flex h-6 items-center justify-center rounded-full bg-slate-100 px-1.5 text-[9px] font-bold text-slate-600 ring-2 ring-white">
          {more}
        </div>
      )}
    </div>
  );
}

/** Tiny filled line chart; `points` are 0–100 heights. */
export function AreaChart({ points, className = "h-24" }: { points: number[]; className?: string }) {
  const step = 100 / (points.length - 1);
  const line = points.map((p, i) => `${i ? "L" : "M"}${(i * step).toFixed(2)},${100 - p}`).join(" ");
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" className={`w-full text-brand-orange ${className}`} aria-hidden>
      <path d={`${line} L100,100 L0,100 Z`} fill="currentColor" fillOpacity=".12" />
      <path d={line} fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export const fieldClass =
  "mt-1 w-full rounded-lg bg-slate-100 px-3 py-2 text-sm text-slate-900 outline-hidden focus:ring-2 focus:ring-brand-orange/40";

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="block text-[10px] font-bold tracking-wide text-slate-600 uppercase">{label}</span>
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
      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md border text-[9px] font-bold ${
        accent ? "border-brand-orange/30 bg-brand-orange/10 text-brand-orange" : "border-slate-200 bg-slate-50 text-slate-600"
      }`}
    >
      {initialsOf(name)}
    </span>
  );
}

export function Avatar({ name, accent = false, className = "h-7 w-7 text-[10px]" }: { name: string; accent?: boolean; className?: string }) {
  return (
    <span
      className={`flex shrink-0 items-center justify-center rounded-full font-bold ${
        accent ? "bg-brand-orange text-white" : "bg-slate-100 text-slate-600"
      } ${className}`}
    >
      {initialsOf(name)}
    </span>
  );
}
