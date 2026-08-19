import type { Severity } from "@/types";
import type { MarkerKind } from "@/components/map/CityMap";

export function severityKind(s: Severity): MarkerKind {
  return s === "Critical" ? "critical" : s === "High" ? "high" : s === "Medium" ? "medium" : "low";
}

export function timeAgo(iso: string): string {
  const diff = (Date.now() - new Date(iso).getTime()) / 60000;
  if (diff < 1) return "just now";
  if (diff < 60) return `${Math.round(diff)} min ago`;
  if (diff < 1440) return `${Math.round(diff / 60)} h ago`;
  return `${Math.round(diff / 1440)} d ago`;
}

export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
}

export function toCsv(rows: Record<string, string | number>[]): string {
  if (!rows.length) return "";
  const first = rows[0] as Record<string, string | number>;
  const headers = Object.keys(first);
  const lines = rows.map((r) => headers.map((h) => `"${String(r[h] ?? "")}"`).join(","));
  return [headers.join(","), ...lines].join("\n");
}

export function downloadCsv(filename: string, rows: Record<string, string | number>[]) {
  const blob = new Blob([toCsv(rows)], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
