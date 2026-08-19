import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, SectionCard } from "@/components/shared/ui-kit";
import { MapPanel } from "@/components/map/MapPanel";
import { DEMO_HOSPITALS } from "@/data/mock";

export const Route = createFileRoute("/_app/hospitals")({
  head: () => ({
    meta: [
      { title: "Hospital Network — PoliSync AI" },
      { name: "description", content: "Live emergency capacity, ICU availability and contact details for city hospitals." },
      { property: "og:title", content: "Hospital Network — PoliSync AI" },
      { property: "og:description", content: "Live emergency capacity, ICU availability and contact details for city hospitals." },
    ],
  }),
  component: HospitalsPage,
});

function HospitalsPage() {
  return (
    <div className="space-y-4">
      <PageHeader title="Hospital Network" subtitle="Emergency capacity across partner hospitals." />
      <SectionCard title="Hospital locations"><MapPanel className="h-[340px]" markers={DEMO_HOSPITALS.map((h) => ({ id: h.id, lat: h.lat, lng: h.lng, kind: "hospital" as const, title: h.name, subtitle: `${h.beds} beds · ICU ${h.icu}` }))} /></SectionCard>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {DEMO_HOSPITALS.map((h) => (
          <SectionCard key={h.id} title={h.name} description={h.area} bodyClassName="space-y-2 text-sm">
            <p className="text-muted-foreground">Emergency: <span className="font-medium text-foreground">{h.emergency}</span></p>
            <p className="text-muted-foreground">Beds free: <span className="font-medium text-foreground">{h.beds}</span> · ICU: <span className="font-medium text-foreground">{h.icu}</span></p>
            <p className="text-muted-foreground">Ambulance: <span className="font-medium text-foreground">{h.ambulance}</span></p>
            <a href={`tel:${h.phone}`} className="inline-block font-mono text-xs text-primary hover:underline">{h.phone}</a>
          </SectionCard>
        ))}
      </div>
    </div>
  );
}
