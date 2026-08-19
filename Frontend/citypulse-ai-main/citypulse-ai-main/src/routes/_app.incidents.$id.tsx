import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeft, Bot } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PageHeader, SectionCard, EmptyState } from "@/components/shared/ui-kit";
import { SeverityBadge, StatusBadge } from "@/components/shared/badges";
import { MapPanel } from "@/components/map/MapPanel";
import { useStore } from "@/context/AppStore";
import { formatDateTime, severityKind } from "@/lib/incident-utils";
import { STATUS_FLOW } from "@/services/incidentService";
import type { IncidentStatus } from "@/types";

export const Route = createFileRoute("/_app/incidents/$id")({
  head: () => ({
    meta: [
      { title: "Incident Detail — PoliSync AI" },
      { name: "description", content: "Full incident record with AI intelligence, timeline and response actions." },
      { property: "og:title", content: "Incident Detail — PoliSync AI" },
      { property: "og:description", content: "Full incident record with AI intelligence, timeline and response actions." },
    ],
  }),
  component: IncidentDetail,
});

function IncidentDetail() {
  const { id } = useParams({ from: "/_app/incidents/$id" });
  const { incidents, setStatus, addNote, user } = useStore();
  const [note, setNote] = useState("");
  const incident = incidents.find((i) => i.id === id);

  if (!incident) {
    return <EmptyState title="Incident not found" description="This record does not exist in the demo dataset." action={<Button size="sm" className="mt-2" asChild><Link to="/incidents">Back to incidents</Link></Button>} />;
  }

  return (
    <div className="space-y-4">
      <Button variant="ghost" size="sm" asChild className="-ml-2"><Link to="/incidents"><ArrowLeft className="size-4" />All incidents</Link></Button>
      <PageHeader title={`${incident.id} · ${incident.title}`} subtitle={`${incident.category} · ${incident.location} · reported by ${incident.reportedBy}`}
        actions={<><SeverityBadge severity={incident.severity} /><StatusBadge status={incident.status} /></>} />

      <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-4">
          <SectionCard title="Description" bodyClassName="space-y-3">
            <p className="text-sm leading-relaxed text-foreground">{incident.description}</p>
            {incident.photoUrl ? <img src={incident.photoUrl} alt={`Evidence submitted for ${incident.id}`} className="h-56 w-full rounded-md object-cover" /> : null}
            <dl className="grid gap-3 sm:grid-cols-3">
              {[["Department", incident.department], ["Assigned team", incident.assignedTeam ?? "Unassigned"], ["Last update", formatDateTime(incident.updatedAt)]].map(([k, v]) => (
                <div key={k} className="rounded-md border border-border p-2.5">
                  <dt className="text-[11px] uppercase tracking-wide text-muted-foreground">{k}</dt>
                  <dd className="mt-0.5 text-sm">{v}</dd>
                </div>
              ))}
            </dl>
          </SectionCard>

          <SectionCard title="Location" bodyClassName="space-y-2">
            <MapPanel className="h-64" center={[incident.lat, incident.lng]} zoom={14}
              markers={[{ id: incident.id, lat: incident.lat, lng: incident.lng, kind: severityKind(incident.severity), title: incident.title, subtitle: incident.location }]} />
          </SectionCard>

          <SectionCard title="Response Timeline" bodyClassName="space-y-3">
            <ol className="space-y-3">
              {STATUS_FLOW.map((s) => {
                const done = STATUS_FLOW.indexOf(incident.status) >= STATUS_FLOW.indexOf(s);
                return (
                  <li key={s} className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-3">
                    <span className={`mt-1 size-2.5 shrink-0 rounded-full ${done ? "bg-primary" : "bg-muted"}`} />
                    <div>
                      <p className={`text-sm ${done ? "font-medium text-foreground" : "text-muted-foreground"}`}>{s}</p>
                    </div>
                  </li>
                );
              })}
            </ol>
            {incident.officerNotes.length ? (
              <ul className="space-y-1.5 border-t border-border pt-3">
                {incident.officerNotes.map((n, idx) => <li key={`${n}-${idx}`} className="text-xs text-muted-foreground">• {n}</li>)}
              </ul>
            ) : null}
          </SectionCard>
        </div>

        <div className="space-y-4">
          <SectionCard title="AI Intelligence" description="Automated classification and recommendation" bodyClassName="space-y-3">
            <div className="flex items-center gap-2 text-sm font-medium"><Bot className="size-4 text-primary" aria-hidden />{incident.ai.classification}</div>
            <div>
              <div className="mb-1 flex items-center justify-between text-xs text-muted-foreground"><span>Confidence</span><span>{incident.ai.confidence}%</span></div>
              <div className="h-1.5 rounded-full bg-muted"><div className="h-1.5 rounded-full bg-primary" style={{ width: `${incident.ai.confidence}%` }} /></div>
            </div>
            <p className="text-xs text-muted-foreground">{incident.ai.reason}</p>
            <div className="rounded-md border border-border bg-muted/40 p-3 text-sm">{incident.ai.recommendation}</div>
            <div>
              <p className="mb-1 text-[11px] uppercase tracking-wide text-muted-foreground">Nearby resources</p>
              <ul className="space-y-1 text-xs text-foreground">{incident.ai.nearbyResources.map((r) => <li key={r}>• {r}</li>)}</ul>
            </div>
          </SectionCard>

          <SectionCard title="Response Actions" bodyClassName="space-y-3">
            <Select value={incident.status} onValueChange={(v) => { setStatus(incident.id, v as IncidentStatus, user?.name ?? "Officer"); toast.success(`Status updated to ${v}`); }}>
              <SelectTrigger aria-label="Update status"><SelectValue /></SelectTrigger>
              <SelectContent>{STATUS_FLOW.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
            </Select>
            <Textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Add an officer note…" aria-label="Officer note" />
            <Button size="sm" onClick={() => { if (!note.trim()) return; addNote(incident.id, note.trim()); setNote(""); toast.success("Note added to case file"); }}>Add note</Button>
          </SectionCard>
        </div>
      </div>
    </div>
  );
}
