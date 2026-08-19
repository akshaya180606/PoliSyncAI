import { createFileRoute } from "@tanstack/react-router";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { PageHeader, SectionCard } from "@/components/shared/ui-kit";
import { MapPanel, LEGEND_COLORS } from "@/components/map/MapPanel";
import { DEMO_TRAFFIC, TRAFFIC_TREND } from "@/data/mock";

export const Route = createFileRoute("/_app/traffic")({
  head: () => ({
    meta: [
      { title: "Traffic Management — PoliSync AI" },
      { name: "description", content: "Congestion levels, average speeds and AI traffic predictions by zone." },
      { property: "og:title", content: "Traffic Management — PoliSync AI" },
      { property: "og:description", content: "Congestion levels, average speeds and AI traffic predictions by zone." },
    ],
  }),
  component: TrafficPage,
});

function TrafficPage() {
  return (
    <div className="space-y-4">
      <PageHeader title="Traffic Management" subtitle="Zone congestion, average speed and short-horizon AI predictions." />
      <div className="grid gap-4 xl:grid-cols-[1.3fr_1fr]">
        <SectionCard title="Congestion map"><MapPanel className="h-[360px]" markers={DEMO_TRAFFIC.map((t) => ({ id: t.id, lat: t.lat, lng: t.lng, kind: "traffic" as const, title: t.name, subtitle: `${t.level} · ${t.avgSpeed} km/h` }))} /></SectionCard>
        <SectionCard title="Congestion trend">
          <ResponsiveContainer width="100%" height={330}>
            <LineChart data={TRAFFIC_TREND}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.3} />
              <XAxis dataKey="hour" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Line type="monotone" dataKey="congestion" stroke={LEGEND_COLORS.traffic} strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </SectionCard>
      </div>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {DEMO_TRAFFIC.map((t) => (
          <SectionCard key={t.id} title={t.name} description={`${t.level} congestion · ${t.avgSpeed} km/h`} bodyClassName="space-y-1 text-sm text-muted-foreground">
            <p>+15 min: <span className="text-foreground">{t.predicted.t15}</span></p>
            <p>+30 min: <span className="text-foreground">{t.predicted.t30}</span></p>
            <p>+60 min: <span className="text-foreground">{t.predicted.t60}</span></p>
          </SectionCard>
        ))}
      </div>
    </div>
  );
}
