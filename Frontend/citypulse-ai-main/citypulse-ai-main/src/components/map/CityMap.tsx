"use client";
import { useEffect, useMemo, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { CITY_CENTER } from "@/data/mock";

export type MarkerKind =
  | "critical"
  | "high"
  | "medium"
  | "low"
  | "hospital"
  | "police"
  | "ambulance"
  | "traffic"
  | "waste"
  | "environment";

export interface MapMarker {
  id: string;
  lat: number;
  lng: number;
  kind: MarkerKind;
  title: string;
  subtitle?: string;
  details?: string[];
  onSelect?: () => void;
}

export interface MapCircle {
  id: string;
  lat: number;
  lng: number;
  radius: number;
  kind: MarkerKind;
  label: string;
}

const KIND_COLOR: Record<MarkerKind, string> = {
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

const KIND_GLYPH: Record<MarkerKind, string> = {
  critical: "!",
  high: "!",
  medium: "i",
  low: "i",
  hospital: "H",
  police: "P",
  ambulance: "A",
  traffic: "T",
  waste: "W",
  environment: "E",
};

function icon(kind: MarkerKind) {
  const color = KIND_COLOR[kind];
  return L.divIcon({
    className: "",
    html: `<span style="display:grid;place-items:center;width:22px;height:22px;border-radius:999px;background:${color};color:#fff;font:600 11px/1 'IBM Plex Sans',sans-serif;border:2px solid #fff;box-shadow:0 1px 4px rgba(15,23,42,.35)">${KIND_GLYPH[kind]}</span>`,
    iconSize: [22, 22],
    iconAnchor: [11, 11],
  });
}

export interface CityMapProps {
  markers?: MapMarker[];
  circles?: MapCircle[];
  route?: [number, number][];
  center?: [number, number];
  zoom?: number;
  className?: string;
}

export default function CityMap({
  markers = [],
  circles = [],
  route,
  center = CITY_CENTER,
  zoom = 13,
  className,
}: CityMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);
  const key = useMemo(
    () => JSON.stringify({ markers: markers.map((m) => [m.id, m.lat, m.lng, m.kind, m.title, m.subtitle, m.details]), circles, route }),
    [markers, circles, route],
  );

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const map = L.map(containerRef.current, { center, zoom, zoomControl: true, scrollWheelZoom: true });
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);
    mapRef.current = map;
    layerRef.current = L.layerGroup().addTo(map);
    return () => {
      map.remove();
      mapRef.current = null;
      layerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    mapRef.current?.setView(center, zoom);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [center[0], center[1], zoom]);

  useEffect(() => {
    const group = layerRef.current;
    if (!group) return;
    group.clearLayers();

    circles.forEach((c) => {
      L.circle([c.lat, c.lng], {
        radius: c.radius,
        color: KIND_COLOR[c.kind],
        fillColor: KIND_COLOR[c.kind],
        fillOpacity: 0.15,
        weight: 1.5,
      })
        .bindPopup(`<strong>${c.label}</strong>`)
        .addTo(group);
    });

    if (route && route.length > 1) {
      L.polyline(route, { color: KIND_COLOR.ambulance, weight: 5, opacity: 0.75, dashArray: "8 8" }).addTo(group);
    }

    markers.forEach((m) => {
      const details = (m.details ?? []).map((d) => `<div style="color:#475569">${d}</div>`).join("");
      const marker = L.marker([m.lat, m.lng], { icon: icon(m.kind), title: m.title, keyboard: true }).addTo(group);
      marker.bindPopup(
        `<div style="min-width:180px;font-family:'IBM Plex Sans',sans-serif">
           <div style="font-weight:600;margin-bottom:2px">${m.title}</div>
           ${m.subtitle ? `<div style="color:#64748b;font-size:12px;margin-bottom:6px">${m.subtitle}</div>` : ""}
           <div style="font-size:12px;display:grid;gap:2px">${details}</div>
         </div>`,
      );
      if (m.onSelect) marker.on("click", () => m.onSelect?.());
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return <div ref={containerRef} className={className} role="application" aria-label="City intelligence map" />;
}
