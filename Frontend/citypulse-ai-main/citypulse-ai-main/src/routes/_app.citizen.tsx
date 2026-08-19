import { createFileRoute, Link } from "@tanstack/react-router";
import { Ambulance, Bot, CloudRain, FilePlus2, Hospital, Leaf, Search, Siren, TrafficCone } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { KpiCard, PageHeader, SectionCard, EmptyState } from "@/components/shared/ui-kit";
import { SeverityBadge, StatusBadge, DemoTag } from "@/components/shared/badges";
import { useStore } from "@/context/AppStore";
import { ENVIRONMENT_SNAPSHOT } from "@/data/mock";
import { formatDateTime } from "@/lib/incident-utils";

export const Route = createFileRoute("/_app/citizen")({
  head: () => ({
    meta: [
      { title: "Citizen Dashboard — PoliSync AI" },
      { name: "description", content: "Report city issues, track complaints and see live conditions in your neighbourhood." },
      { property: "og:title", content: "Citizen Dashboard — PoliSync AI" },
      { property: "og:description", content: "Report city issues, track complaints and see live conditions in your neighbourhood." },
    ],
  }),
  component: CitizenPage,
});

const QUICK = [
  { label: "Report Incident", to: "/report-incident", icon: FilePlus2 },
  { label: "AI Companion", to: "/ai-companion", icon: Bot },
  { label: "Track Complaint", to: "/my-incidents", icon: Search },
  { label: "Find Hospital", to: "/hospitals", icon: Hospital },
  { label: "Traffic Updates", to: "/traffic", icon: TrafficCone },
  { label: "Weather Alerts", to: "/environment", icon: CloudRain },
];

function CitizenPage() {
  const { user, incidents, notify } = useStore();
  const mine = incidents.filter((i) => i.reportedBy === user?.name);
  const active = mine.filter((i) => i.status !== "Resolved");
  const resolved = mine.filter((i) => i.status === "Resolved");
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good Morning" : hour < 17 ? "Good Afternoon" : "Good Evening";

  const sos = () => {
    notify({
      kind: "Emergency Alert",
      title: "SOS raised by citizen",
      message: `Emergency assistance requested by ${user?.name}. Nearest police unit and ambulance notified. (DEMO simulation)`,
      severity: "Critical",
      audience: "all",
    });
    toast.error("SOS sent to Emergency Command Center", { description: "Nearest units notified — demo simulation." });
  };

  return (
    <div className="space-y-5">
      <PageHeader title={`${greeting}, ${user?.name.split(" ")[0] ?? "Citizen"}`} subtitle="Your city, connected." actions={<DemoTag />} />

      <div className="panel grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 border-critical/30 bg-critical/5 p-4">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-critical">Emergency Assistance</p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Raises an SOS to the Emergency Command Center with your location.
          </p>
        </div>
        <Button variant="destructive" onClick={sos} className="shrink-0">
          <Siren className="size-4" /> SOS
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        {QUICK.map((q) => (
          <Link key={q.label} to={q.to} className="panel flex flex-col items-center gap-2 p-4 text-center transition-colors hover:border-ring">
            <q.icon className="size-5 text-primary" aria-hidden />
            <span className="text-xs font-medium">{q.label}</span>
          </Link>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="My Active Reports" value={active.length} icon={FilePlus2} />
        <KpiCard label="Resolved Reports" value={resolved.length} tone="success" icon={Ambulance} />
        <KpiCard label="Nearby Incidents" value={incidents.filter((i) => i.status !== "Resolved").length} tone="warning" icon={Siren} />
        <KpiCard label="Current AQI" value={ENVIRONMENT_SNAPSHOT.aqi} hint={ENVIRONMENT_SNAPSHOT.aqiLabel} tone="warning" icon={Leaf} />
      </div>

      <SectionCard title="Recent Reports" description="Your submissions and their live status" bodyClassName="p-0" action={<Button size="sm" variant="outline" asChild><Link to="/my-incidents">View all</Link></Button>}>
        {mine.length === 0 ? (
          <div className="p-4">
            <EmptyState title="No reports yet" description="Use the AI Companion or Report Incident to raise your first civic issue." action={<Button size="sm" className="mt-2" asChild><Link to="/report-incident">Report Incident</Link></Button>} />
          </div>
        ) : (
          <ul className="divide-y divide-border">
            {mine.slice(0, 5).map((i) => (
              <li key={i.id} className="grid gap-2 px-4 py-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
                <div className="min-w-0">
                  <Link to="/incidents/$id" params={{ id: i.id }} className="font-mono text-xs text-primary hover:underline">{i.id}</Link>
                  <p className="truncate text-sm font-medium">{i.category} · {i.location}</p>
                  <p className="text-xs text-muted-foreground">{formatDateTime(i.createdAt)}</p>
                </div>
                <div className="flex items-center gap-2"><SeverityBadge severity={i.severity} /><StatusBadge status={i.status} /></div>
              </li>
            ))}
          </ul>
        )}
      </SectionCard>
    </div>
  );
}
