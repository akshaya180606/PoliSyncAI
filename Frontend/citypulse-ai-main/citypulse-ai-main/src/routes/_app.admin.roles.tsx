import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, SectionCard } from "@/components/shared/ui-kit";
import { ROLE_DEPARTMENTS, ROLE_LABELS } from "@/data/mock";
import type { Role } from "@/types";

export const Route = createFileRoute("/_app/admin/roles")({
  head: () => ({
    meta: [
      { title: "Roles & Permissions — PoliSync AI" },
      { name: "description", content: "Role to department mapping and module access across PoliSync AI." },
      { property: "og:title", content: "Roles & Permissions — PoliSync AI" },
      { property: "og:description", content: "Role to department mapping and module access across PoliSync AI." },
    ],
  }),
  component: RolesPage,
});

const MODULES = ["Incidents", "GIS Map", "Emergency", "Analytics", "Administration"];

function RolesPage() {
  const roles = Object.keys(ROLE_LABELS) as Role[];
  return (
    <div className="space-y-4">
      <PageHeader title="Roles & Permissions" subtitle="Which departments can access which modules." />
      <SectionCard title="Access matrix" bodyClassName="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <tr><th className="px-4 py-2 font-medium">Role</th><th className="px-4 py-2 font-medium">Department</th>{MODULES.map((m) => <th key={m} className="px-4 py-2 font-medium">{m}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-border">
              {roles.map((r) => (
                <tr key={r}>
                  <td className="whitespace-nowrap px-4 py-2 font-medium">{ROLE_LABELS[r]}</td>
                  <td className="whitespace-nowrap px-4 py-2 text-muted-foreground">{ROLE_DEPARTMENTS[r]}</td>
                  {MODULES.map((m) => {
                    const allowed = m === "Administration" ? r === "admin"
                      : m === "Analytics" ? r !== "citizen"
                      : m === "Emergency" ? ["admin","commissioner","police","ambulance","hospital","disaster"].includes(r)
                      : true;
                    return <td key={m} className={`px-4 py-2 ${allowed ? "text-success" : "text-muted-foreground"}`}>{allowed ? "Allowed" : "—"}</td>;
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>
    </div>
  );
}
