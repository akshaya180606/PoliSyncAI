import { createFileRoute, Link } from "@tanstack/react-router";
import { ClipboardList } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader, SectionCard, EmptyState } from "@/components/shared/ui-kit";
import { SeverityBadge, StatusBadge } from "@/components/shared/badges";
import { useStore } from "@/context/AppStore";
import { formatDateTime } from "@/lib/incident-utils";
import { STATUS_FLOW } from "@/services/incidentService";

export const Route = createFileRoute("/_app/my-incidents")({
  head: () => ({
    meta: [
      { title: "My Incidents — PoliSync AI" },
      { name: "description", content: "Track the status of every incident you reported to the city." },
      { property: "og:title", content: "My Incidents — PoliSync AI" },
      { property: "og:description", content: "Track the status of every incident you reported to the city." },
    ],
  }),
  component: MyIncidents,
});

function MyIncidents() {
  const { user, incidents } = useStore();
  const mine = incidents.filter((i) => i.reportedBy === user?.name);

  return (
    <div className="space-y-4">
      <PageHeader title="My Incidents" subtitle="Every report you submitted, with its live workflow status." actions={<Button size="sm" asChild><Link to="/report-incident">New report</Link></Button>} />
      {mine.length === 0 ? (
        <EmptyState icon={ClipboardList} title="No reports yet" description="Incidents you submit will appear here with live status updates." action={<Button size="sm" className="mt-2" asChild><Link to="/report-incident">Report Incident</Link></Button>} />
      ) : (
        <div className="grid gap-3">
          {mine.map((i) => {
            const step = STATUS_FLOW.indexOf(i.status);
            return (
              <SectionCard key={i.id} title={`${i.id} · ${i.title}`} description={`${i.category} · ${i.location} · ${formatDateTime(i.createdAt)}`} action={<div className="flex gap-2"><SeverityBadge severity={i.severity} /><StatusBadge status={i.status} /></div>} bodyClassName="space-y-3">
                <ol className="grid grid-cols-5 gap-1">
                  {STATUS_FLOW.map((s, idx) => (
                    <li key={s} className="space-y-1">
                      <span className={`block h-1.5 rounded-full ${idx <= step ? "bg-primary" : "bg-muted"}`} />
                      <span className={`block text-[10px] ${idx <= step ? "text-foreground" : "text-muted-foreground"}`}>{s}</span>
                    </li>
                  ))}
                </ol>
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" variant="outline" asChild><Link to="/incidents/$id" params={{ id: i.id }}>View details</Link></Button>
                  <Button size="sm" variant="ghost" asChild><Link to="/gis">View on map</Link></Button>
                </div>
              </SectionCard>
            );
          })}
        </div>
      )}
    </div>
  );
}
