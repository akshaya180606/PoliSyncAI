import { cn } from "@/lib/utils";
import type { IncidentStatus, Severity } from "@/types";

const severityClasses: Record<Severity, string> = {
  Critical: "bg-critical/10 text-critical border-critical/30",
  High: "bg-warning/15 text-warning-foreground border-warning/40",
  Medium: "bg-info/10 text-info border-info/30",
  Low: "bg-muted text-muted-foreground border-border",
};

export function SeverityBadge({ severity, className }: { severity: Severity; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-medium",
        severityClasses[severity],
        className,
      )}
    >
      <span className="size-1.5 rounded-full bg-current" aria-hidden />
      {severity}
    </span>
  );
}

const statusClasses: Record<IncidentStatus, string> = {
  Submitted: "bg-muted text-muted-foreground border-border",
  "Under Review": "bg-info/10 text-info border-info/30",
  Assigned: "bg-primary/10 text-primary border-primary/25",
  "In Progress": "bg-warning/15 text-warning-foreground border-warning/40",
  Resolved: "bg-success/12 text-success border-success/30",
};

export function StatusBadge({ status, className }: { status: IncidentStatus; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium",
        statusClasses[status],
        className,
      )}
    >
      {status}
    </span>
  );
}

export function DemoTag({ label = "DEMO DATA", className }: { label?: string; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px] tracking-wide text-muted-foreground",
        className,
      )}
    >
      {label}
    </span>
  );
}
