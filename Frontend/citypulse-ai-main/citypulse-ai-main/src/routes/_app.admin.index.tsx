import { createFileRoute, Link } from "@tanstack/react-router";
import { KpiCard, PageHeader, SectionCard } from "@/components/shared/ui-kit";
import { useStore } from "@/context/AppStore";
import { DEMO_AUDIT_LOGS, DEMO_USERS } from "@/data/mock";

export const Route = createFileRoute("/_app/admin/")({
  head: () => ({
    meta: [
      { title: "Administration — PoliSync AI" },
      { name: "description", content: "System administration overview for users, roles and audit activity." },
      { property: "og:title", content: "Administration — PoliSync AI" },
      { property: "og:description", content: "System administration overview for users, roles and audit activity." },
    ],
  }),
  component: AdminPage,
});

function AdminPage() {
  const { incidents } = useStore();
  return (
    <div className="space-y-4">
      <PageHeader title="Administration" subtitle="Platform users, access control and audit activity." />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Users" value={DEMO_USERS.length} />
        <KpiCard label="Active users" value={DEMO_USERS.filter((u) => u.status === "Active").length} tone="success" />
        <KpiCard label="Incidents" value={incidents.length} />
        <KpiCard label="Audit events" value={DEMO_AUDIT_LOGS.length} />
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        {[
          { to: "/admin/users", title: "User Management", desc: "Create, suspend and inspect platform accounts." },
          { to: "/admin/roles", title: "Roles & Permissions", desc: "Department access matrix across the platform." },
          { to: "/admin/audit-logs", title: "Audit Logs", desc: "Every privileged action recorded with actor and IP." },
        ].map((c) => (
          <Link key={c.to} to={c.to} className="panel block p-4 transition-colors hover:border-ring">
            <p className="text-sm font-semibold">{c.title}</p>
            <p className="mt-1 text-xs text-muted-foreground">{c.desc}</p>
          </Link>
        ))}
      </div>
      <SectionCard title="Recent audit activity" bodyClassName="p-0">
        <ul className="divide-y divide-border">
          {DEMO_AUDIT_LOGS.slice(0, 5).map((l) => (
            <li key={l.id} className="px-4 py-2.5 text-sm"><span className="font-medium">{l.actor}</span> <span className="text-muted-foreground">{l.action} · {l.target}</span></li>
          ))}
        </ul>
      </SectionCard>
    </div>
  );
}
