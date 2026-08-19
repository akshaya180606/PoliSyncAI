import { createFileRoute } from "@tanstack/react-router";
import { Download } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Button } from "@/components/ui/button";
import { KpiCard, PageHeader, SectionCard } from "@/components/shared/ui-kit";
import { LEGEND_COLORS } from "@/components/map/MapPanel";
import { useStore } from "@/context/AppStore";
import { DEPARTMENT_PERFORMANCE, INCIDENT_TREND, RESPONSE_TIME_TREND } from "@/data/mock";
import { downloadCsv } from "@/lib/incident-utils";

export const Route = createFileRoute("/_app/analytics")({
  head: () => ({
    meta: [
      { title: "Analytics & Reports — PoliSync AI" },
      { name: "description", content: "Department performance, response times and incident trends across the city." },
      { property: "og:title", content: "Analytics & Reports — PoliSync AI" },
      { property: "og:description", content: "Department performance, response times and incident trends across the city." },
    ],
  }),
  component: AnalyticsPage,
});

function AnalyticsPage() {
  const { incidents } = useStore();
  const resolved = incidents.filter((i) => i.status === "Resolved").length;
  return (
    <div className="space-y-4">
      <PageHeader title="Analytics & Reports" subtitle="Operational performance across departments."
        actions={<Button size="sm" variant="outline" onClick={() => downloadCsv("polisync-department-performance.csv", DEPARTMENT_PERFORMANCE)}><Download className="size-4" />Export CSV</Button>} />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Total Incidents" value={incidents.length} />
        <KpiCard label="Resolved" value={resolved} tone="success" />
        <KpiCard label="Resolution Rate" value={`${incidents.length ? Math.round((resolved / incidents.length) * 100) : 0}%`} tone="success" />
        <KpiCard label="Avg Response" value="8.1 min" tone="warning" />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <SectionCard title="Reported vs resolved">
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={INCIDENT_TREND}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.3} />
              <XAxis dataKey="day" tick={{ fontSize: 11 }} /><YAxis tick={{ fontSize: 11 }} /><Tooltip />
              <Line type="monotone" dataKey="reported" stroke={LEGEND_COLORS.critical} strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="resolved" stroke={LEGEND_COLORS.hospital} strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </SectionCard>
        <SectionCard title="Average response time (min)">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={RESPONSE_TIME_TREND}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.3} />
              <XAxis dataKey="day" tick={{ fontSize: 11 }} /><YAxis tick={{ fontSize: 11 }} /><Tooltip />
              <Bar dataKey="minutes" fill={LEGEND_COLORS.traffic} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </SectionCard>
      </div>
      <SectionCard title="Department performance" bodyClassName="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <tr>{["Department","Resolved","Pending","Avg minutes"].map((h) => <th key={h} className="px-4 py-2 font-medium">{h}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-border">
              {DEPARTMENT_PERFORMANCE.map((d) => (
                <tr key={d.department}><td className="px-4 py-2">{d.department}</td><td className="px-4 py-2">{d.resolved}</td><td className="px-4 py-2">{d.pending}</td><td className="px-4 py-2">{d.avgMinutes}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>
    </div>
  );
}
