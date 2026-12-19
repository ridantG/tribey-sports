import { ShieldCheck } from "lucide-react";
import { Badge, Card, labelClass } from "@/components/ui";
import { PageHeader } from "@/components/tournaments/Console";
import PrintButton from "@/components/tournaments/PrintButton";
import { loadTournament } from "@/lib/tournament-data";

export default async function Page({ params }: PageProps<"/tournaments/[id]/rules">) {
  const t = await loadTournament(params);
  return (
    <>
      <PageHeader
        eyebrow="Rules & Governance"
        title="Tournament Constitution & Code of Conduct"
        sub={`Applies to every registered squad, official and substitute in the ${t.name}.`}
        actions={<PrintButton />}
      />

      <Card className="mb-6 flex flex-wrap items-center justify-between gap-3 p-4 sm:p-5">
        <span className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-control bg-success-soft text-success">
            <ShieldCheck size={20} />
          </span>
          <span>
            <span className="block text-sm font-semibold text-ink">Sanctioned by the {t.organiser}</span>
            <span className="block text-xs text-subtle">
              {t.college} • {t.sport} • {t.dates}
            </span>
          </span>
        </span>
        <Badge tone="neutral" className="font-mono">
          DOC: {t.id.toUpperCase()}
        </Badge>
      </Card>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-6">
        {t.rules.map((section, i) => (
          <Card key={section.title} className="p-4 sm:p-6">
            <div className={labelClass}>Section {i + 1}.0</div>
            <h2 className="mt-1 font-display text-2xl leading-tight font-bold text-ink">{section.title}</h2>
            <div className="mt-4 divide-y divide-line-soft">
              {section.items.map(([title, text]) => (
                <div key={title} className="py-3 first:pt-0 last:pb-0">
                  <h3 className="text-base font-semibold text-ink">{title}</h3>
                  <p className="mt-1 max-w-prose text-sm leading-relaxed text-body">{text}</p>
                </div>
              ))}
            </div>
          </Card>
        ))}
      </div>

      <p className="mx-auto mt-6 max-w-prose text-center text-sm text-muted">
        Questions or disputes? Raise them with the {t.organiser} at the pitch desk before your match.
      </p>
    </>
  );
}
