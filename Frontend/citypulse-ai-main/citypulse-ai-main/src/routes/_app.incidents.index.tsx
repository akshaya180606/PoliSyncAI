import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PageHeader, SectionCard, EmptyState } from "@/components/shared/ui-kit";
import { SeverityBadge, StatusBadge } from "@/components/shared/badges";
import { useStore } from "@/context/AppStore";
import { downloadCsv, formatDateTime } from "@/lib/incident-utils";
import { SEVERITY_ORDER } from "@/services/incidentService";

export const Route = createFileRoute("/_app/incidents/")({
  head: () => ({
    meta: [
      { title: "Incident Management — PoliSync AI" },
      { name: "description", content: "Search, filter and manage every reported incident across city departments." },
      { property: "og:title", content: "Incident Management — PoliSync AI" },
      { property: "og:description", content: "Search, filter and manage every reported incident across city departments." },
    ],
  }),
  component: IncidentsPage,
});

function IncidentsPage() {
  const { incidents } = useStore();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");
  const [severity, setSeverity] = useState("all");

  const rows = useMemo(() => incidents
    .filter((i) => (status === "all" || i.status === status) && (severity === "all" || i.severity === severity))
    .filter((i) => `${i.id} ${i.title} ${i.location} ${i.category} ${i.department}`.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity]), [incidents, q, status, severity]);

  return (
    <div className="space-y-4">
      <PageHeader title="Incident Management" subtitle="All reports routed through the PoliSync network."
        actions={<Button size="sm" variant="outline" onClick={() => downloadCsv("polisync-incidents.csv", rows.map((i) => ({ id: i.id, title: i.title, category: i.category, severity: i.severity, status: i.status, location: i.location, department: i.department, createdAt: i.createdAt })))}><Download className="size-4" />Export CSV</Button>} />

      <SectionCard title="Filters" bodyClassName="grid gap-2 sm:grid-cols-3">
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search ID, title, location…" aria-label="Search incidents" />
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger aria-label="Filter by status"><SelectValue /></SelectTrigger>
          <SelectContent>{["all","Submitted","Under Review","Assigned","In Progress","Resolved"].map((s) => <SelectItem key={s} value={s}>{s === "all" ? "All statuses" : s}</SelectItem>)}</SelectContent>
        </Select>
        <Select value={severity} onValueChange={setSeverity}>
          <SelectTrigger aria-label="Filter by severity"><SelectValue /></SelectTrigger>
          <SelectContent>{["all","Critical","High","Medium","Low"].map((s) => <SelectItem key={s} value={s}>{s === "all" ? "All severities" : s}</SelectItem>)}</SelectContent>
        </Select>
      </SectionCard>

      <SectionCard title={`${rows.length} incidents`} bodyClassName="p-0">
        {rows.length === 0 ? <div className="p-4"><EmptyState title="No matching incidents" description="Adjust your filters or search term." /></div> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <tr>{["ID","Title","Category","Severity","Status","Location","Department","Reported"].map((h) => <th key={h} className="whitespace-nowrap px-4 py-2 font-medium">{h}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-border">
                {rows.map((i) => (
                  <tr key={i.id} className="hover:bg-muted/40">
                    <td className="whitespace-nowrap px-4 py-2 font-mono text-xs"><Link to="/incidents/$id" params={{ id: i.id }} className="text-primary hover:underline">{i.id}</Link></td>
                    <td className="max-w-[16rem] truncate px-4 py-2">{i.title}</td>
                    <td className="whitespace-nowrap px-4 py-2 text-muted-foreground">{i.category}</td>
                    <td className="px-4 py-2"><SeverityBadge severity={i.severity} /></td>
                    <td className="px-4 py-2"><StatusBadge status={i.status} /></td>
                    <td className="whitespace-nowrap px-4 py-2 text-muted-foreground">{i.location}</td>
                    <td className="whitespace-nowrap px-4 py-2 text-muted-foreground">{i.department}</td>
                    <td className="whitespace-nowrap px-4 py-2 text-xs text-muted-foreground">{formatDateTime(i.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </SectionCard>
    </div>
  );
}
