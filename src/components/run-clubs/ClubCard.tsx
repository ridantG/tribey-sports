import { Check, Mountain, Sunrise, Timer } from "lucide-react";
import { AvatarStack, Badge, Button, Card } from "@/components/ui";
import type { Club } from "@/lib/mock-data";

const icons = [Sunrise, Mountain, Timer];

export default function ClubCard({
  club,
  index,
  joined,
  onToggle,
}: {
  club: Club;
  index: number;
  joined: boolean;
  onToggle: () => void;
}) {
  const Icon = icons[index % icons.length];
  return (
    <Card className="p-4">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-orange/10 text-brand-orange">
          <Icon size={18} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-lg leading-tight font-semibold text-slate-900">{club.name}</h3>
            <Badge tone={joined ? "soft" : "neutral"}>{club.badge}</Badge>
          </div>
          <p className="text-xs text-slate-600">{club.when}</p>
        </div>
        <div className="shrink-0 text-right">
          <div className="text-2xl leading-none font-semibold text-slate-900">{(club.count + (joined ? 1 : 0)).toLocaleString("en-US")}</div>
          <div className="text-[11px] text-slate-500">{club.countLabel}</div>
        </div>
      </div>

      <p className="mt-3 text-sm text-slate-700">{club.desc}</p>

      <div className="mt-3 grid grid-cols-3 gap-2 rounded-lg bg-slate-50 px-3 py-2">
        {club.facts.map(([label, value], i) => (
          <div key={label}>
            <div className="text-[10px] text-slate-500">{label}</div>
            <div className={`text-xs font-semibold ${joined && i === 1 ? "text-brand-orange" : "text-slate-900"}`}>{value}</div>
          </div>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-[11px] text-slate-600">
          <AvatarStack initials={club.initials} more={club.more} />
          {club.note}
        </div>
        <div className="flex gap-2">
          <Button variant="soft" size="sm">
            {club.secondary}
          </Button>
          <Button variant={joined ? "accent" : "primary"} size="sm" aria-pressed={joined} onClick={onToggle}>
            {joined ? (
              <>
                <Check size={13} /> Joined
              </>
            ) : (
              club.cta
            )}
          </Button>
        </div>
      </div>
    </Card>
  );
}
