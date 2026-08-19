import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, SectionCard } from "@/components/shared/ui-kit";
import { MapPanel } from "@/components/map/MapPanel";
import { DEMO_WASTE_ZONES } from "@/data/mock";

export const Route = createFileRoute("/_app/waste")({
  head: () => ({
    meta: [
      { title: "Waste Management — PoliSync AI" },
      { name: "description", content: "Bin fill levels, collection schedules and overflow risk across city zones." },
      { property: "og:title", content: "Waste Management — PoliSync AI" },
      { property: "og:description", content: "Bin fill levels, collection schedules and overflow risk across city zones." },
    ],
  }),
  component: WastePage,
});

function WastePage() {
  return (
    <div className="space-y-4">
      <PageHeader title="Waste Management" subtitle="Collection schedule, fill levels and overflow risk by zone." />
      <SectionCard title="Collection zones"><MapPanel className="h-[320px]" markers={DEMO_WASTE_ZONES.map((z) => ({ id: z.id, lat: z.lat, lng: z.lng, kind: "waste" as const, title: z.name, subtitle: `${z.fillLevel}% full · ${z.status}` }))} /></SectionCard>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {DEMO_WASTE_ZONES.map((z) => (
          <SectionCard key={z.id} title={z.name} description={`${z.status} · next pickup ${z.nextPickup}`} bodyClassName="space-y-2">
            <div className="h-1.5 rounded-full bg-muted"><div className="h-1.5 rounded-full bg-primary" style={{ width: `${z.fillLevel}%` }} /></div>
            <p className="text-xs text-muted-foreground">{z.fillLevel}% full · team {z.team}</p>
          </SectionCard>
        ))}
      </div>
    </div>
  );
}
