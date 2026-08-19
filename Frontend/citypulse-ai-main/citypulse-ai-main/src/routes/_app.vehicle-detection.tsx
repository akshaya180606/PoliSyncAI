import { createFileRoute } from "@tanstack/react-router";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { PageHeader, SectionCard } from "@/components/shared/ui-kit";
import { DemoTag } from "@/components/shared/badges";
import { LEGEND_COLORS } from "@/components/map/MapPanel";
import { VEHICLE_DETECTION } from "@/data/mock";

export const Route = createFileRoute("/_app/vehicle-detection")({
  head: () => ({
    meta: [
      { title: "Vehicle Detection — PoliSync AI" },
      { name: "description", content: "Simulated computer-vision vehicle counts and violation detection at city junctions." },
      { property: "og:title", content: "Vehicle Detection — PoliSync AI" },
      { property: "og:description", content: "Simulated computer-vision vehicle counts and violation detection at city junctions." },
    ],
  }),
  component: VehicleDetectionPage,
});

function VehicleDetectionPage() {
  return (
    <div className="space-y-4">
      <PageHeader title="AI Vehicle Detection" subtitle="Simulated computer-vision feed analytics at monitored junctions." actions={<DemoTag label="SIMULATED CV OUTPUT" />} />
      <div className="grid gap-4 lg:grid-cols-2">
        <SectionCard title="Vehicle mix by type">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={VEHICLE_DETECTION.byType}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.3} />
              <XAxis dataKey="type" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="count" fill={LEGEND_COLORS.police} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </SectionCard>
        <SectionCard title="Recent detections" bodyClassName="p-0">
          <ul className="divide-y divide-border">
            {VEHICLE_DETECTION.events.map((e) => (
              <li key={e.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 px-4 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{e.label}</p>
                  <p className="text-xs text-muted-foreground">{e.junction} · {e.at}</p>
                </div>
                <span className="self-center font-mono text-xs text-muted-foreground">{e.confidence}%</span>
              </li>
            ))}
          </ul>
        </SectionCard>
      </div>
    </div>
  );
}
