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
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
            <ShieldCheck size={16} />
          </span>
          <span>
            <span className="block text-xs font-semibold text-slate-900">Sanctioned by the {t.organiser}</span>
            <span className="block text-[11px] text-slate-500">
              {t.college} • {t.sport} • {t.dates}
            </span>
          </span>
        </span>
        <span className="rounded bg-slate-100 px-2 py-1 font-mono text-[10px] text-slate-600">DOC: {t.id.toUpperCase()}</span>
      </Card>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {t.rules.map((section, i) => (
          <Card key={section.title} className="p-4">
            <div className="text-[10px] font-semibold tracking-wider text-slate-400 uppercase">Section {i + 1}.0</div>
            <h2 className="text-sm font-semibold text-slate-900">{section.title}</h2>
            <div className="mt-3 space-y-2">
              {section.items.map(([title, text]) => (
                <div key={title} className="rounded-lg border border-slate-100 bg-slate-50/60 p-3">
                  <h3 className="text-xs font-semibold text-slate-900">{title}</h3>
                  <p className="mt-1 text-[11px] leading-relaxed text-slate-600">{text}</p>
                </div>
              ))}
            </div>
          </Card>
        ))}
      </div>

      <p className="mt-4 text-center text-[11px] text-slate-500">
        Questions or disputes? Raise them with the {t.organiser} at the pitch desk before your match.
      </p>
    </>
  );
}
