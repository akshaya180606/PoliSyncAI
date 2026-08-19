import { createFileRoute } from "@tanstack/react-router";
import { Ambulance, Hospital, Siren, Timer } from "lucide-react";
import { KpiCard, PageHeader, SectionCard } from "@/components/shared/ui-kit";
import { SeverityBadge } from "@/components/shared/badges";
import { MapPanel } from "@/components/map/MapPanel";
import { useStore } from "@/context/AppStore";
import { DEMO_AMBULANCES, DEMO_HOSPITALS } from "@/data/mock";
import { severityKind } from "@/lib/incident-utils";

export const Route = createFileRoute("/_app/emergency")({
  head: () => ({
    meta: [
      { title: "Emergency Command — PoliSync AI" },
      { name: "description", content: "Coordinate ambulances, hospital capacity and critical incidents in real time." },
      { property: "og:title", content: "Emergency Command — PoliSync AI" },
      { property: "og:description", content: "Coordinate ambulances, hospital capacity and critical incidents in real time." },
    ],
  }),
  component: EmergencyPage,
});

function EmergencyPage() {
  const { incidents } = useStore();
  const critical = incidents.filter((i) => i.severity === "Critical" && i.status !== "Resolved");
  const available = DEMO_AMBULANCES.filter((a) => a.status === "Available");

  return (
    <div className="space-y-4">
      <PageHeader title="Emergency Command Center" subtitle="Live coordination between ambulances, hospitals and field units." />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Active Emergencies" value={critical.length} tone="critical" icon={Siren} />
        <KpiCard label="Ambulances Available" value={available.length} tone="success" icon={Ambulance} />
        <KpiCard label="Hospitals Accepting" value={DEMO_HOSPITALS.filter((h) => h.emergency === "Available").length} tone="success" icon={Hospital} />
        <KpiCard label="Avg Response" value="7.4 min" tone="warning" icon={Timer} />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.4fr_1fr]">
        <SectionCard title="Emergency map">
          <MapPanel className="h-[420px]" markers={[
            ...critical.map((i) => ({ id: i.id, lat: i.lat, lng: i.lng, kind: severityKind(i.severity), title: i.title, subtitle: i.location })),
            ...DEMO_AMBULANCES.map((a) => ({ id: a.id, lat: a.lat, lng: a.lng, kind: "ambulance" as const, title: a.id, subtitle: `${a.status} · ETA ${a.etaMinutes} min` })),
            ...DEMO_HOSPITALS.map((h) => ({ id: h.id, lat: h.lat, lng: h.lng, kind: "hospital" as const, title: h.name, subtitle: `${h.beds} beds · ${h.emergency}` })),
          ]} />
        </SectionCard>
        <SectionCard title="Critical incident queue" bodyClassName="p-0">
          <ul className="divide-y divide-border">
            {critical.map((i) => (
              <li key={i.id} className="px-4 py-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-sm font-medium">{i.title}</p>
                  <SeverityBadge severity={i.severity} />
                </div>
                <p className="mt-0.5 text-xs text-muted-foreground">{i.location} · {i.department}</p>
              </li>
            ))}
            {critical.length === 0 ? <li className="px-4 py-6 text-center text-sm text-muted-foreground">No critical emergencies right now.</li> : null}
          </ul>
        </SectionCard>
      </div>
    </div>
  );
}
