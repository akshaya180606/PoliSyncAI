import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PageHeader, SectionCard } from "@/components/shared/ui-kit";
import { useStore } from "@/context/AppStore";
import { CITIES } from "@/data/mock";

export const Route = createFileRoute("/_app/settings")({
  head: () => ({
    meta: [
      { title: "Settings — PoliSync AI" },
      { name: "description", content: "Configure your city, alert preferences and prototype data." },
      { property: "og:title", content: "Settings — PoliSync AI" },
      { property: "og:description", content: "Configure your city, alert preferences and prototype data." },
    ],
  }),
  component: SettingsPage,
});

function SettingsPage() {
  const { city, setCity, clearNotifications } = useStore();
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <PageHeader title="Settings" subtitle="Preferences for this prototype session." />
      <SectionCard title="City" description="Switches the operational context label." bodyClassName="space-y-2">
        <Select value={city} onValueChange={(v) => { setCity(v); toast.success(`City context set to ${v}`); }}>
          <SelectTrigger aria-label="Select city"><SelectValue /></SelectTrigger>
          <SelectContent>{CITIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
        </Select>
      </SectionCard>
      <SectionCard title="Prototype data" description="Session state is stored locally in this browser." bodyClassName="flex flex-wrap gap-2">
        <Button variant="outline" size="sm" onClick={() => { clearNotifications(); toast.success("Notifications cleared"); }}>Clear notifications</Button>
        <Button variant="destructive" size="sm" onClick={() => { localStorage.clear(); toast.success("Local demo data reset — reloading"); setTimeout(() => window.location.reload(), 600); }}>Reset demo data</Button>
      </SectionCard>
    </div>
  );
}
