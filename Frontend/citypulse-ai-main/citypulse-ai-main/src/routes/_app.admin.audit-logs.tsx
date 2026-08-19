import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, SectionCard } from "@/components/shared/ui-kit";
import { DEMO_AUDIT_LOGS } from "@/data/mock";
import { formatDateTime } from "@/lib/incident-utils";

export const Route = createFileRoute("/_app/admin/audit-logs")({
  head: () => ({
    meta: [
      { title: "Audit Logs — PoliSync AI" },
      { name: "description", content: "Immutable record of privileged actions taken inside PoliSync AI." },
      { property: "og:title", content: "Audit Logs — PoliSync AI" },
      { property: "og:description", content: "Immutable record of privileged actions taken inside PoliSync AI." },
    ],
  }),
  component: AuditLogsPage,
});

function AuditLogsPage() {
  return (
    <div className="space-y-4">
      <PageHeader title="Audit Logs" subtitle="Every privileged action, with actor, target and origin IP." />
      <SectionCard title={`${DEMO_AUDIT_LOGS.length} events`} bodyClassName="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <tr>{["Time","Actor","Action","Target","IP"].map((h) => <th key={h} className="whitespace-nowrap px-4 py-2 font-medium">{h}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-border">
              {DEMO_AUDIT_LOGS.map((l) => (
                <tr key={l.id}>
                  <td className="whitespace-nowrap px-4 py-2 text-xs text-muted-foreground">{formatDateTime(l.at)}</td>
                  <td className="whitespace-nowrap px-4 py-2 font-medium">{l.actor}</td>
                  <td className="px-4 py-2">{l.action}</td>
                  <td className="whitespace-nowrap px-4 py-2 text-muted-foreground">{l.target}</td>
                  <td className="whitespace-nowrap px-4 py-2 font-mono text-xs text-muted-foreground">{l.ip}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>
    </div>
  );
}
