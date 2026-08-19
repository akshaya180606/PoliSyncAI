import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, SectionCard } from "@/components/shared/ui-kit";
import { DEMO_USERS, ROLE_LABELS } from "@/data/mock";
import { formatDateTime } from "@/lib/incident-utils";

export const Route = createFileRoute("/_app/admin/users")({
  head: () => ({
    meta: [
      { title: "User Management — PoliSync AI" },
      { name: "description", content: "Platform accounts, departments, roles and last sign-in activity." },
      { property: "og:title", content: "User Management — PoliSync AI" },
      { property: "og:description", content: "Platform accounts, departments, roles and last sign-in activity." },
    ],
  }),
  component: UsersPage,
});

function UsersPage() {
  return (
    <div className="space-y-4">
      <PageHeader title="User Management" subtitle="All accounts registered on the PoliSync platform." />
      <SectionCard title={`${DEMO_USERS.length} users`} bodyClassName="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <tr>{["Name","Email","Role","Department","Status","Last login"].map((h) => <th key={h} className="whitespace-nowrap px-4 py-2 font-medium">{h}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-border">
              {DEMO_USERS.map((u) => (
                <tr key={u.id}>
                  <td className="whitespace-nowrap px-4 py-2 font-medium">{u.name}</td>
                  <td className="whitespace-nowrap px-4 py-2 font-mono text-xs text-muted-foreground">{u.email}</td>
                  <td className="whitespace-nowrap px-4 py-2">{ROLE_LABELS[u.role]}</td>
                  <td className="whitespace-nowrap px-4 py-2 text-muted-foreground">{u.department}</td>
                  <td className="whitespace-nowrap px-4 py-2">{u.status}</td>
                  <td className="whitespace-nowrap px-4 py-2 text-xs text-muted-foreground">{formatDateTime(u.lastLogin)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>
    </div>
  );
}
