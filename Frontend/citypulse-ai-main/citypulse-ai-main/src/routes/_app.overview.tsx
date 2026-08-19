import { createFileRoute, Link } from "@tanstack/react-router";
import { Activity, BarChart3, CircleAlert, Gauge, Leaf, Siren, TrafficCone } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Button } from "@/components/ui/button";
import { KpiCard, PageHeader, SectionCard } from "@/components/shared/ui-kit";
import { SeverityBadge, StatusBadge, DemoTag } from "@/components/shared/badges";
import { MapLegend, MapPanel, LEGEND_COLORS } from "@/components/map/MapPanel";
import { useStore } from "@/context/AppStore";
import {
  DEMO_AMBULANCES,
  DEMO_HOSPITALS,
  DEMO_TRAFFIC,
  DEPARTMENT_PERFORMANCE,
  ENVIRONMENT_SNAPSHOT,
  INCIDENT_TREND,
  RESPONSE_TIME_TREND,
} from "@/data/mock";
import { severityKind } from "@/lib/incident-utils";

export const Route = createFileRoute("/_app/overview")({
  head: () => ({
    meta: [
      { title: "Command Center — PoliSync AI" },
      { name: "description", content: "City-wide command center with live incidents, emergencies, traffic and environmental conditions." },
      { property: "og:title", content: "PoliSync Command Center" },
      { property: "og:description", content: "Unified city operations overview." },
    ],
  }),
  component: OverviewPage,
});

const COLORS = [LEGEND_COLORS.critical, LEGEND_COLORS.high, LEGEND_COLORS.medium, LEGEND_COLORS.hospital, LEGEND_COLORS.police];

function OverviewPage() {
  const { incidents, city } = useStore();
  const active = incidents.filter((i) => i.status !== "Resolved");
  const critical = active.filter((i) => i.severity === "Critical");
  const resolved = incidents.filter((i) => i.status === "Resolved");
  const byCategory = Object.entries(
    incidents.reduce<Record<string, number>>((acc, i) => ({ ...acc, [i.category]: (acc[i.category] ?? 0) + 1 }), {}),
  ).map(([name, value]) => ({ name, value }));

  const markers = incidents.map((i) => ({
    id: i.id,
    lat: i.lat,
    lng: i.lng,
    kind: severityKind(i.severity),
    title: `${i.id} · ${i.category}`,
    subtitle: `${i.location} · ${i.status}`,
    details: [`Severity: ${i.severity}`, `Department: ${i.department}`],
  }));

  return (
    <div className="space-y-5">
      <PageHeader
        title="PoliSync Command Center"
        subtitle={`${city} · unified view of incidents, emergency response, traffic and environment`}
        actions={<><DemoTag label="DEMO DATASET" /><Button variant="outline" size="sm" asChild><Link to="/analytics"><BarChart3 className="size-4" />Generate Report</Link></Button></>}
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-6">
        <KpiCard label="Total Incidents" value={incidents.length} icon={CircleAlert} hint="All time (demo)" />
        <KpiCard label="Active Emergencies" value={critical.length} tone="critical" icon={Siren} hint="Critical & unresolved" />
        <KpiCard label="Response Rate" value="92%" tone="success" icon={Activity} hint="Acknowledged < 15 min" />
        <KpiCard label="Resolved Cases" value={resolved.length} tone="success" icon={Gauge} />
        <KpiCard label="Traffic Congestion" value="68%" tone="warning" icon={TrafficCone} hint="Peak-hour index" />
        <KpiCard label="City AQI" value={ENVIRONMENT_SNAPSHOT.aqi} tone="warning" icon={Leaf} hint={ENVIRONMENT_SNAPSHOT.aqiLabel} />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.6fr_1fr]">
        <SectionCard title="Live City Map" description="Incidents plotted across the city" bodyClassName="space-y-3">
          <MapPanel markers={markers} className="h-[380px]" />
          <MapLegend items={[
            { label: "Critical", color: LEGEND_COLORS.critical },
            { label: "High", color: LEGEND_COLORS.high },
            { label: "Medium", color: LEGEND_COLORS.medium },
            { label: "Low", color: LEGEND_COLORS.low },
          ]} />
        </SectionCard>

        <SectionCard title="AI Governance Insights" description="Generated from the demo dataset" bodyClassName="space-y-3">
          {[
            { text: `Traffic congestion is increasing in ${DEMO_TRAFFIC[1]?.name ?? "Zone 3"}.`, to: "/traffic", cta: "View Department" },
            { text: `${critical.length} high-priority incidents require immediate attention.`, to: "/incidents", cta: "View Incident" },
            { text: "Municipal response time increased during peak hours (18:00–20:00).", to: "/analytics", cta: "View Department" },
            { text: `${DEMO_AMBULANCES.filter((a) => a.status === "Available").length} ambulances available; ${DEMO_HOSPITALS.filter((h) => h.emergency === "Available").length} hospitals accepting emergencies.`, to: "/emergency", cta: "View Incident" },
          ].map((insight) => (
            <div key={insight.text} className="rounded-md border border-border bg-muted/40 p-3">
              <p className="text-sm text-foreground">{insight.text}</p>
              <Button variant="link" size="sm" className="h-auto p-0 text-xs" asChild>
                <Link to={insight.to}>{insight.cta}</Link>
              </Button>
            </div>
          ))}
        </SectionCard>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <SectionCard title="Incidents by Category">
          <ResponsiveContainer width="100%" height={210}>
            <PieChart>
              <Pie data={byCategory} dataKey="value" nameKey="name" innerRadius={45} outerRadius={75} paddingAngle={2}>
                {byCategory.map((entry, idx) => (
                  <Cell key={entry.name} fill={COLORS[idx % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </SectionCard>

        <SectionCard title="Incidents by Department">
          <ResponsiveContainer width="100%" height={210}>
            <BarChart data={DEPARTMENT_PERFORMANCE}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.3} />
              <XAxis dataKey="department" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="resolved" fill={LEGEND_COLORS.police} radius={[4, 4, 0, 0]} />
              <Bar dataKey="pending" fill={LEGEND_COLORS.high} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </SectionCard>

        <SectionCard title="Response & Resolution Trend">
          <ResponsiveContainer width="100%" height={210}>
            <LineChart data={INCIDENT_TREND.map((d, i) => ({ ...d, minutes: RESPONSE_TIME_TREND[i]?.minutes ?? 0 }))}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.3} />
              <XAxis dataKey="day" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Line type="monotone" dataKey="reported" stroke={LEGEND_COLORS.critical} strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="resolved" stroke={LEGEND_COLORS.hospital} strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="minutes" stroke={LEGEND_COLORS.medium} strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </SectionCard>
      </div>

      <SectionCard title="Priority Queue" description="Unresolved incidents ordered by severity" bodyClassName="p-0">
        <ul className="divide-y divide-border">
          {active.slice(0, 6).map((i) => (
            <li key={i.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3">
              <div className="min-w-0">
                <Link to="/incidents/$id" params={{ id: i.id }} className="truncate text-sm font-medium hover:underline">
                  {i.id} · {i.title}
                </Link>
                <p className="mt-0.5 truncate text-xs text-muted-foreground">
                  {i.location} · {i.department}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <SeverityBadge severity={i.severity} />
                <StatusBadge status={i.status} />
              </div>
            </li>
          ))}
        </ul>
      </SectionCard>
    </div>
  );
}
