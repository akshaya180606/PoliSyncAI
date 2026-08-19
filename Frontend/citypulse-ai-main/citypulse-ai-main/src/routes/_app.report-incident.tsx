import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Camera, CheckCircle2, MapPin } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PageHeader, SectionCard } from "@/components/shared/ui-kit";
import { DemoTag, SeverityBadge } from "@/components/shared/badges";
import { useStore } from "@/context/AppStore";
import { AREAS } from "@/data/mock";
import type { Incident, IncidentCategory, Severity } from "@/types";

export const Route = createFileRoute("/_app/report-incident")({
  head: () => ({
    meta: [
      { title: "Report an Incident — PoliSync AI" },
      { name: "description", content: "Submit a civic or emergency incident with AI classification and GIS location." },
      { property: "og:title", content: "Report an Incident — PoliSync AI" },
      { property: "og:description", content: "Submit a civic or emergency incident with AI classification and GIS location." },
    ],
  }),
  component: ReportPage,
});

const CATEGORIES: IncidentCategory[] = ["Accident","Fire","Flood","Road Damage","Garbage Overflow","Water Leakage","Fallen Tree","Other"];
const SEVERITIES: Severity[] = ["Low", "Medium", "High", "Critical"];

function ReportPage() {
  const { draft, setDraft, createIncident } = useStore();
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<IncidentCategory>("Road Damage");
  const [severity, setSeverity] = useState<Severity>("Medium");
  const [location, setLocation] = useState("Gandhipuram");
  const [photo, setPhoto] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [created, setCreated] = useState<Incident | null>(null);

  useEffect(() => {
    if (!draft) return;
    if (draft.category) setCategory(draft.category as IncidentCategory);
    if (draft.location) setLocation(draft.location);
    if (draft.description) { setDescription(draft.description); setTitle(draft.description.slice(0, 60)); }
    if (draft.severity) setSeverity(draft.severity);
    setDraft(null);
    toast("Form prefilled from your AI Companion conversation.");
  }, [draft, setDraft]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) { toast.error("Add a short title and description."); return; }
    setSubmitting(true);
    setTimeout(() => {
      const incident = createIncident({ title: title.trim(), description: description.trim(), category, severity, location, ...(photo ? { photoUrl: photo } : {}) });
      setCreated(incident);
      setSubmitting(false);
      toast.success("Incident submitted successfully");
    }, 700);
  };

  if (created) {
    return (
      <div className="mx-auto max-w-2xl space-y-4">
        <PageHeader title="Incident Submitted" subtitle="Your report is now live in the PoliSync network." />
        <SectionCard title="Submission receipt" action={<DemoTag />} bodyClassName="space-y-3">
          <div className="flex items-center gap-2 rounded-md border border-success/30 bg-success/10 p-3 text-sm text-success">
            <CheckCircle2 className="size-4" aria-hidden /> {created.id} created and routed automatically.
          </div>
          <dl className="grid gap-3 sm:grid-cols-2">
            {[
              ["Incident ID", created.id],
              ["AI Classification", created.ai.classification],
              ["AI Confidence", `${created.ai.confidence}%`],
              ["AI Priority", created.ai.priority],
              ["Assigned Department", created.department],
              ["Location", created.location],
              ["Status", created.status],
            ].map(([k, v]) => (
              <div key={k} className="rounded-md border border-border p-3">
                <dt className="text-[11px] uppercase tracking-wide text-muted-foreground">{k}</dt>
                <dd className="mt-0.5 text-sm font-medium">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="flex flex-wrap gap-2">
            <Button asChild><Link to="/incidents/$id" params={{ id: created.id }}>Track Incident</Link></Button>
            <Button variant="outline" asChild><Link to="/gis">View on Map</Link></Button>
            <Button variant="ghost" onClick={() => { setCreated(null); setTitle(""); setDescription(""); }}>Report another</Button>
          </div>
        </SectionCard>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <PageHeader title="Report an Incident" subtitle="AI will classify, prioritise and route your report automatically." actions={<DemoTag />} />
      <form onSubmit={submit}>
        <SectionCard title="Incident details" bodyClassName="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="title">Title</Label>
            <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Large pothole near the bus stand" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="desc">Description</Label>
            <Textarea id="desc" rows={4} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What is happening, how severe is it, who is affected?" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="cat">Category</Label>
              <Select value={category} onValueChange={(v) => setCategory(v as IncidentCategory)}>
                <SelectTrigger id="cat"><SelectValue /></SelectTrigger>
                <SelectContent>{CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="sev">Severity</Label>
              <Select value={severity} onValueChange={(v) => setSeverity(v as Severity)}>
                <SelectTrigger id="sev"><SelectValue /></SelectTrigger>
                <SelectContent>{SEVERITIES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="loc">Location</Label>
            <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
              <Select value={location} onValueChange={setLocation}>
                <SelectTrigger id="loc"><SelectValue /></SelectTrigger>
                <SelectContent>{AREAS.map((a) => <SelectItem key={a.name} value={a.name}>{a.name}</SelectItem>)}</SelectContent>
              </Select>
              <Button type="button" variant="outline" onClick={() => { setLocation("Gandhipuram"); toast("Using approximate current location (demo): Gandhipuram"); }}>
                <MapPin className="size-4" /> Use Current Location
              </Button>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="photo">Photo</Label>
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
              <Input id="photo" type="file" accept="image/*" onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) { setPhoto(URL.createObjectURL(file)); toast.success("Photo attached"); }
              }} />
              <span className="flex items-center gap-1 text-xs text-muted-foreground"><Camera className="size-3.5" aria-hidden /> optional</span>
            </div>
            {photo ? <img src={photo} alt="Attached incident evidence preview" className="mt-2 h-40 w-full rounded-md object-cover" /> : null}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button type="submit" disabled={submitting}>{submitting ? "Analysing & submitting…" : "Submit Incident"}</Button>
            <SeverityBadge severity={severity} />
          </div>
        </SectionCard>
      </form>
    </div>
  );
}
