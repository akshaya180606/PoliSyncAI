import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, SectionCard } from "@/components/shared/ui-kit";
import { useStore } from "@/context/AppStore";
import { ROLE_LABELS } from "@/data/mock";
import { formatDateTime } from "@/lib/incident-utils";

export const Route = createFileRoute("/_app/profile")({
  head: () => ({
    meta: [
      { title: "Profile — PoliSync AI" },
      { name: "description", content: "Your PoliSync AI account details, department and activity summary." },
      { property: "og:title", content: "Profile — PoliSync AI" },
      { property: "og:description", content: "Your PoliSync AI account details, department and activity summary." },
    ],
  }),
  component: ProfilePage,
});

function ProfilePage() {
  const { user, incidents } = useStore();
  if (!user) return null;
  const mine = incidents.filter((i) => i.reportedBy === user.name);
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <PageHeader title="Profile" subtitle="Your account within the city network." />
      <SectionCard title="Account details" bodyClassName="grid gap-3 sm:grid-cols-2">
        {[["Name", user.name], ["Email", user.email], ["Role", ROLE_LABELS[user.role]], ["Department", user.department], ["Status", user.status], ["Last login", formatDateTime(user.lastLogin)], ["Reports submitted", String(mine.length)]].map(([k, v]) => (
          <div key={k} className="rounded-md border border-border p-3">
            <p className="text-[11px] uppercase tracking-wide text-muted-foreground">{k}</p>
            <p className="mt-0.5 text-sm font-medium">{v}</p>
          </div>
        ))}
      </SectionCard>
    </div>
  );
}
