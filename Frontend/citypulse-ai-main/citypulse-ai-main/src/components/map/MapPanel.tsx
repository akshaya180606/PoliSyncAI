import { lazy, Suspense, useEffect, useState } from "react";
import type { CityMapProps } from "./CityMap";
import { cn } from "@/lib/utils";

const CityMap = lazy(() => import("./CityMap"));

/** Leaflet is browser-only: render the map after hydration. */
export function MapPanel({ className, ...props }: CityMapProps) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const shell = cn("w-full overflow-hidden rounded-md border border-border bg-muted", className);

  if (!mounted) {
    return (
      <div className={shell} aria-busy="true">
        <div className="flex h-full min-h-56 items-center justify-center text-xs text-muted-foreground">
          Loading city map…
        </div>
      </div>
    );
  }

  return (
    <Suspense
      fallback={
        <div className={shell}>
          <div className="flex h-full min-h-56 items-center justify-center text-xs text-muted-foreground">
            Loading city map…
          </div>
        </div>
      }
    >
      <CityMap className={shell} {...props} />
    </Suspense>
  );
}

export function MapLegend({ items }: { items: { label: string; color: string }[] }) {
  return (
    <ul className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
      {items.map((i) => (
        <li key={i.label} className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <span className="size-2.5 rounded-full" style={{ backgroundColor: i.color }} aria-hidden />
          {i.label}
        </li>
      ))}
    </ul>
  );
}

export const LEGEND_COLORS = {
  critical: "#c0392b",
  high: "#d98218",
  medium: "#2b74b8",
  low: "#6b7787",
  hospital: "#1f8a54",
  police: "#243b6b",
  ambulance: "#0f8fa8",
  traffic: "#8a5a1f",
  waste: "#6b5b23",
  environment: "#2b8a7a",
};
