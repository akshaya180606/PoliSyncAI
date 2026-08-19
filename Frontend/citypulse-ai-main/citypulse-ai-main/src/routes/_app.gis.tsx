import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageHeader, SectionCard } from "@/components/shared/ui-kit";
import { MapLegend, MapPanel, LEGEND_COLORS } from "@/components/map/MapPanel";
import { useStore } from "@/context/AppStore";
import { DEMO_AMBULANCES, DEMO_FLOOD_ZONES, DEMO_HOSPITALS, DEMO_POLICE_UNITS, DEMO_TRAFFIC } from "@/data/mock";
import { severityKind } from "@/lib/incident-utils";
import type { MarkerKind } from "@/components/map/CityMap";

export const Route = createFileRoute("/_app/gis")({
  head: () => ({
    meta: [
      { title: "City Intelligence Map — PoliSync AI" },
      { name: "description", content: "GIS command map layering incidents, hospitals, ambulances, police units and hazard zones." },
      { property: "og:title", content: "City Intelligence Map — PoliSync AI" },
      { property: "og:description", content: "GIS command map layering incidents, hospitals, ambulances, police units and hazard zones." },
    ],
  }),
  component: GisPage,
});

const LAYERS = [
  { key: "incidents", label: "Incidents" },
  { key: "hospitals", label: "Hospitals" },
  { key: "ambulances", label: "Ambulances" },
  { key: "police", label: "Police units" },
  { key: "traffic", label: "Traffic zones" },
  { key: "flood", label: "Flood risk zones" },
] as const;

type LayerKey = (typeof LAYERS)[number]["key"];

function GisPage() {
  const { incidents } = useStore();
  const [on, setOn] = useState<Record<LayerKey, boolean>>({ incidents: true, hospitals: true, ambulances: true, police: false, traffic: true, flood: true });

  const markers: { id: string; lat: number; lng: number; kind: MarkerKind; title: string; subtitle?: string }[] = [];
  if (on.incidents) incidents.forEach((i) => markers.push({ id: i.id, lat: i.lat, lng: i.lng, kind: severityKind(i.severity), title: `${i.id} · ${i.category}`, subtitle: `${i.location} · ${i.status}` }));
  if (on.hospitals) DEMO_HOSPITALS.forEach((h) => markers.push({ id: h.id, lat: h.lat, lng: h.lng, kind: "hospital", title: h.name, subtitle: `${h.beds} beds · ICU ${h.icu} · ${h.emergency}` }));
  if (on.ambulances) DEMO_AMBULANCES.forEach((a) => markers.push({ id: a.id, lat: a.lat, lng: a.lng, kind: "ambulance", title: a.id, subtitle: `${a.status} · ETA ${a.etaMinutes} min` }));
  if (on.police) DEMO_POLICE_UNITS.forEach((p) => markers.push({ id: p.id, lat: p.lat, lng: p.lng, kind: "police", title: p.name, subtitle: p.status }));
  if (on.traffic) DEMO_TRAFFIC.forEach((t) => markers.push({ id: t.id, lat: t.lat, lng: t.lng, kind: "traffic", title: t.name, subtitle: `${t.level} · ${t.avgSpeed} km/h` }));
  if (on.flood) DEMO_FLOOD_ZONES.forEach((f) => markers.push({ id: f.id, lat: f.lat, lng: f.lng, kind: "flood", title: f.name, subtitle: `${f.risk} flood risk` }));

  return (
    <div className="space-y-4">
      <PageHeader title="City Intelligence Map" subtitle="Layered GIS view of every operational entity in the city." />
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_16rem]">
        <SectionCard title="Live map" bodyClassName="space-y-3">
          <MapPanel markers={markers} className="h-[540px]" zoom={12} />
          <MapLegend items={[
            { label: "Critical", color: LEGEND_COLORS.critical },
            { label: "High", color: LEGEND_COLORS.high },
            { label: "Hospital", color: LEGEND_COLORS.hospital },
            { label: "Ambulance", color: LEGEND_COLORS.ambulance },
            { label: "Police", color: LEGEND_COLORS.police },
            { label: "Traffic", color: LEGEND_COLORS.traffic },
            { label: "Flood", color: LEGEND_COLORS.flood },
          ]} />
        </SectionCard>
        <SectionCard title="Layers" bodyClassName="space-y-2">
          {LAYERS.map((l) => (
            <label key={l.key} className="flex cursor-pointer items-center justify-between gap-2 rounded-md border border-border px-3 py-2 text-sm">
              <span>{l.label}</span>
              <input type="checkbox" checked={on[l.key]} onChange={(e) => setOn((p) => ({ ...p, [l.key]: e.target.checked }))} className="size-4 accent-[var(--color-primary)]" />
            </label>
          ))}
        </SectionCard>
      </div>
    </div>
  );
}
