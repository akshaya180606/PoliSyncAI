import { createFileRoute } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { PageHeader, SectionCard, EmptyState } from "@/components/shared/ui-kit";
import { SeverityBadge } from "@/components/shared/badges";
import { useStore } from "@/context/AppStore";
import { timeAgo } from "@/lib/incident-utils";

export const Route = createFileRoute("/_app/notifications")({
  head: () => ({
    meta: [
      { title: "Notifications — PoliSync AI" },
      { name: "description", content: "Emergency alerts, incident updates, traffic advisories and weather warnings." },
      { property: "og:title", content: "Notifications — PoliSync AI" },
      { property: "og:description", content: "Emergency alerts, incident updates, traffic advisories and weather warnings." },
    ],
  }),
  component: NotificationsPage,
});

function NotificationsPage() {
  const { notifications, markAllRead, markRead, clearNotifications } = useStore();
  return (
    <div className="space-y-4">
      <PageHeader title="Notifications" subtitle="Everything the city network has sent you."
        actions={<><Button size="sm" variant="outline" onClick={markAllRead}>Mark all read</Button><Button size="sm" variant="ghost" onClick={clearNotifications}>Clear</Button></>} />
      {notifications.length === 0 ? <EmptyState title="No notifications" description="Alerts and updates will appear here as the city network reports activity." /> : (
        <SectionCard title={`${notifications.filter((n) => !n.read).length} unread`} bodyClassName="p-0">
          <ul className="divide-y divide-border">
            {notifications.map((n) => (
              <li key={n.id} className={`px-4 py-3 ${n.read ? "" : "bg-muted/40"}`}>
                <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium">{n.title}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">{n.message}</p>
                    <p className="mt-1 text-[11px] text-muted-foreground">{n.kind} · {timeAgo(n.at)}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <SeverityBadge severity={n.severity} />
                    {!n.read ? <Button size="sm" variant="ghost" onClick={() => markRead(n.id)}>Mark read</Button> : null}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </SectionCard>
      )}
    </div>
  );
}
