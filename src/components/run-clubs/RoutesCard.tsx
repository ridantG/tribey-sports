import { Download, Maximize2, Route } from "lucide-react";
import { AreaChart, Badge, Button, Card, Stat } from "@/components/ui";
import { img } from "@/lib/mock-data";

const PHOTO = "1552674605-db6ffd4facb5";

export default function RoutesCard() {
  return (
    <Card className="p-4">
      <div className="flex items-center justify-between">
        <h3 className="flex items-center gap-2 font-semibold text-slate-900">
          <Route size={16} className="text-brand-orange" /> Popular Campus Routes
        </h3>
        <span className="text-[10px] font-bold text-brand-orange uppercase">GPS Active</span>
      </div>

      <div className="relative mt-3">
        {/* eslint-disable-next-line @next/next/no-img-element -- remote mock photo */}
        <img src={img(PHOTO, 900)} alt="Campus Botanical Loop" loading="lazy" className="h-40 w-full rounded-xl bg-slate-200 object-cover" />
        <div className="absolute inset-x-3 bottom-3 flex items-center justify-between rounded-lg bg-white px-3 py-2">
          <span>
            <span className="block text-[10px] text-slate-500">Route Selection</span>
            <span className="block text-xs font-semibold text-slate-900">Campus Botanical Loop #04</span>
          </span>
          <span className="flex items-center gap-2 text-slate-600">
            <Badge tone="solid">5.2 km</Badge>
            <a href={img(PHOTO, 1600)} target="_blank" rel="noreferrer" aria-label="View route photo full size" className="hover:text-slate-900">
              <Maximize2 size={13} />
            </a>
          </span>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2">
        <Stat label="Distance" value="5.20" unit="km" />
        <Stat label="Avg Time" value="28:15" />
        <Stat accent label="Avg Pace" value="5:26" unit="/km" />
      </div>

      <div className="mt-3 flex items-center justify-between text-[10px] text-slate-600">
        <span>Elevation &amp; Pace Profile</span>
        <b>Gain: +42m • Loss: -38m</b>
      </div>
      <AreaChart points={[48, 40, 36, 38, 44, 40, 34, 30, 42, 62, 70, 52, 40, 54]} className="mt-1 h-16" />
      <div className="mt-1 flex justify-between text-[10px] text-slate-500">
        <span>0 km (Quad)</span>
        <span>2.5 km (Lake)</span>
        <span>5.2 km (Finish)</span>
      </div>

      <div className="mt-3 flex justify-end">
        <Button variant="soft" size="sm">
          <Download size={13} /> Download GPX
        </Button>
      </div>
    </Card>
  );
}
