import { ChevronRight, Star } from "lucide-react";
import { Badge, Card } from "@/components/ui";
import type { Venue } from "@/lib/mock-data";

export default function VenueCard({ venue, selected, onSelect }: { venue: Venue; selected: boolean; onSelect: () => void }) {
  const accent = selected ? "text-brand-orange" : "text-slate-900";
  return (
    <button type="button" aria-pressed={selected} onClick={onSelect} className="text-left">
      <Card className={`h-full overflow-hidden transition hover:shadow-md ${selected ? "border-brand-orange! ring-1 ring-brand-orange" : ""}`}>
        <div className="relative">
          {/* eslint-disable-next-line @next/next/no-img-element -- remote mock photo, swap for next/image once real data lands */}
          <img src={venue.photo} alt="" loading="lazy" className="h-44 w-full bg-slate-200 object-cover" />
          {selected && (
            <Badge tone="solid" className="absolute top-2 left-2">
              Selected Pitch
            </Badge>
          )}
          <span className="absolute top-2 right-2 flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-900">
            <Star size={11} className="fill-brand-orange text-brand-orange" /> {venue.rating}
          </span>
        </div>
        <div className="p-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="text-lg leading-tight font-semibold text-slate-900">{venue.name}</h3>
              <p className="text-[11px] text-slate-500">{venue.area}</p>
            </div>
            <div className="text-right">
              <div className={`text-lg font-semibold ${accent}`}>₹{venue.price}</div>
              <div className="text-[10px] text-slate-500">/ player</div>
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 text-[11px]">
            <span className="flex items-center gap-1.5 font-medium text-slate-700">
              {selected && <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />}
              {venue.note}
            </span>
            <span className={`flex items-center gap-0.5 font-semibold ${accent}`}>
              {selected ? "Selected" : venue.cta} <ChevronRight size={12} />
            </span>
          </div>
        </div>
      </Card>
    </button>
  );
}
