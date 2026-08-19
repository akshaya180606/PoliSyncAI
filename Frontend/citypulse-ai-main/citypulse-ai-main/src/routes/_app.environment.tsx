import { createFileRoute } from "@tanstack/react-router";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Droplets, Leaf, Thermometer, Wind } from "lucide-react";
import { KpiCard, PageHeader, SectionCard } from "@/components/shared/ui-kit";
import { MapPanel, LEGEND_COLORS } from "@/components/map/MapPanel";
import { AQI_TREND, DEMO_FLOOD_ZONES, ENVIRONMENT_SNAPSHOT } from "@/data/mock";

export const Route = createFileRoute("/_app/environment")({
  head: () => ({
    meta: [
      { title: "Environment & Disaster — PoliSync AI" },
      { name: "description", content: "Air quality, rainfall, temperature and flood-risk monitoring for the city." },
      { property: "og:title", content: "Environment & Disaster — PoliSync AI" },
      { property: "og:description", content: "Air quality, rainfall, temperature and flood-risk monitoring for the city." },
    ],
  }),
  component: EnvironmentPage,
});

function EnvironmentPage() {
  const s = ENVIRONMENT_SNAPSHOT;
  return (
    <div className="space-y-4">
      <PageHeader title="Environment & Disaster" subtitle="Air quality, weather and flood-risk intelligence." />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Air Quality Index" value={s.aqi} hint={s.aqiLabel} tone="warning" icon={Leaf} />
        <KpiCard label="Temperature" value={`${s.temperature}°C`} icon={Thermometer} />
        <KpiCard label="Humidity" value={`${s.humidity}%`} icon={Droplets} />
        <KpiCard label="Rainfall (1h)" value={`${s.rainfallMm} mm`} tone="warning" icon={Wind} />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <SectionCard title="AQI trend">
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={AQI_TREND}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.3} />
              <XAxis dataKey="hour" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Area type="monotone" dataKey="aqi" stroke={LEGEND_COLORS.medium} fill={LEGEND_COLORS.medium} fillOpacity={0.2} />
            </AreaChart>
          </ResponsiveContainer>
        </SectionCard>
        <SectionCard title="Flood risk zones" bodyClassName="space-y-3">
          <MapPanel className="h-[220px]" markers={DEMO_FLOOD_ZONES.map((f) => ({ id: f.id, lat: f.lat, lng: f.lng, kind: "flood" as const, title: f.name, subtitle: `${f.risk} risk` }))} />
          <ul className="space-y-1.5 text-sm">
            {DEMO_FLOOD_ZONES.map((f) => (
              <li key={f.id} className="flex items-center justify-between gap-2 rounded-md border border-border px-3 py-2">
                <span>{f.name}</span><span className="text-xs text-muted-foreground">{f.risk} risk</span>
              </li>
            ))}
          </ul>
        </SectionCard>
      </div>
    </div>
  );
}
