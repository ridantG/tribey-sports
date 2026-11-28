import type { ButtonHTMLAttributes, ReactNode } from "react";

export function Card({ className = "", children }: { className?: string; children: ReactNode }) {
  return <div className={`rounded-2xl border border-slate-100 bg-white shadow-xs ${className}`}>{children}</div>;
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
