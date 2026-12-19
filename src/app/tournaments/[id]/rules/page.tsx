import { ShieldCheck } from "lucide-react";
import { Card } from "@/components/ui";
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

      <Card className="mb-4 flex flex-wrap items-center justify-between gap-3 p-4">
        <span className="flex items-center gap-3">
          <span className="flex h-8 w-8 items-center justify-center rounded-control bg-success-soft text-success">
            <ShieldCheck size={16} />
          </span>
          <span>
            <span className="block text-sm font-semibold text-ink">Sanctioned by the {t.organiser}</span>
            <span className="block text-xs text-subtle">
              {t.college} • {t.sport} • {t.dates}
            </span>
          </span>
        </span>
        <span className="rounded-chip bg-well-strong px-2 py-1 font-mono text-xs text-muted">DOC: {t.id.toUpperCase()}</span>
      </Card>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {t.rules.map((section, i) => (
          <Card key={section.title} className="p-4">
            <div className="text-label font-semibold text-subtle uppercase">Section {i + 1}.0</div>
            <h2 className="text-sm font-semibold text-ink">{section.title}</h2>
            <div className="mt-3 space-y-2">
              {section.items.map(([title, text]) => (
                <div key={title} className="rounded-control border border-line-soft bg-well p-3">
                  <h3 className="text-sm font-semibold text-ink">{title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-muted">{text}</p>
                </div>
              ))}
            </div>
          </Card>
        ))}
      </div>

      <p className="mt-4 text-center text-xs text-subtle">
        Questions or disputes? Raise them with the {t.organiser} at the pitch desk before your match.
      </p>
    </>
  );
}
