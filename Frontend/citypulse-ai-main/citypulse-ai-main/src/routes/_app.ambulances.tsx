import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, SectionCard } from "@/components/shared/ui-kit";
import { MapPanel } from "@/components/map/MapPanel";
import { DEMO_AMBULANCES } from "@/data/mock";

export const Route = createFileRoute("/_app/ambulances")({
  head: () => ({
    meta: [
      { title: "Ambulance Fleet — PoliSync AI" },
      { name: "description", content: "Track ambulance availability, crews, destinations and live ETAs." },
      { property: "og:title", content: "Ambulance Fleet — PoliSync AI" },
      { property: "og:description", content: "Track ambulance availability, crews, destinations and live ETAs." },
    ],
  }),
  component: AmbulancePage,
});

function AmbulancePage() {
  return (
    <div className="space-y-4">
      <PageHeader title="Ambulance Fleet" subtitle="Crew status, destinations and estimated arrival times." />
      <div className="grid gap-4 xl:grid-cols-[1fr_1fr]">
        <SectionCard title="Fleet positions"><MapPanel className="h-[380px]" markers={DEMO_AMBULANCES.map((a) => ({ id: a.id, lat: a.lat, lng: a.lng, kind: "ambulance" as const, title: a.id, subtitle: `${a.status} · ${a.destination}` }))} /></SectionCard>
        <SectionCard title="Units" bodyClassName="p-0">
          <ul className="divide-y divide-border">
            {DEMO_AMBULANCES.map((a) => (
              <li key={a.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium">{a.id} · {a.crew}</p>
                  <p className="truncate text-xs text-muted-foreground">{a.destination}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-medium">{a.status}</p>
                  <p className="text-xs text-muted-foreground">ETA {a.etaMinutes} min</p>
                </div>
              </li>
            ))}
          </ul>
        </SectionCard>
      </div>
    </div>
  );
}
