import type { LucideIcon } from "lucide-react";
import {
  Ambulance,
  BarChart3,
  Bell,
  Bot,
  Building2,
  CircleAlert,
  ClipboardList,
  Cpu,
  FilePlus2,
  Hospital,
  LayoutDashboard,
  Leaf,
  Map,
  Siren,
  Trash2,
  TrafficCone,
  Users,
} from "lucide-react";
import type { Role } from "@/types";

export interface NavItem {
  label: string;
  to: string;
  icon: LucideIcon;
  roles: Role[] | "all";
  group: "Overview" | "Operations" | "City Systems" | "Insights" | "Administration";
}

const ALL_STAFF: Role[] = [
  "police",
  "traffic",
  "municipal",
  "hospital",
  "ambulance",
  "environment",
  "disaster",
  "commissioner",
  "admin",
];

export const NAV_ITEMS: NavItem[] = [
  { label: "Overview", to: "/overview", icon: LayoutDashboard, roles: ALL_STAFF, group: "Overview" },
  { label: "My Dashboard", to: "/citizen", icon: LayoutDashboard, roles: ["citizen"], group: "Overview" },
  { label: "AI Companion", to: "/ai-companion", icon: Bot, roles: "all", group: "Overview" },
  { label: "Report Incident", to: "/report-incident", icon: FilePlus2, roles: "all", group: "Overview" },
  { label: "My Incidents", to: "/my-incidents", icon: ClipboardList, roles: "all", group: "Overview" },

  { label: "Incidents", to: "/incidents", icon: CircleAlert, roles: ALL_STAFF, group: "Operations" },
  { label: "Emergency", to: "/emergency", icon: Siren, roles: ["police", "ambulance", "hospital", "disaster", "commissioner", "admin"], group: "Operations" },
  { label: "Ambulances", to: "/ambulances", icon: Ambulance, roles: ["ambulance", "hospital", "police", "disaster", "commissioner", "admin"], group: "Operations" },
  { label: "Hospitals", to: "/hospitals", icon: Hospital, roles: "all", group: "Operations" },

  { label: "Traffic", to: "/traffic", icon: TrafficCone, roles: "all", group: "City Systems" },
  { label: "Vehicle Detection", to: "/vehicle-detection", icon: Cpu, roles: ["traffic", "police", "commissioner", "admin"], group: "City Systems" },
  { label: "Environment", to: "/environment", icon: Leaf, roles: "all", group: "City Systems" },
  { label: "Waste", to: "/waste", icon: Trash2, roles: ["municipal", "environment", "commissioner", "admin"], group: "City Systems" },
  { label: "GIS Map", to: "/gis", icon: Map, roles: "all", group: "City Systems" },

  { label: "Notifications", to: "/notifications", icon: Bell, roles: "all", group: "Insights" },
  { label: "Analytics", to: "/analytics", icon: BarChart3, roles: ALL_STAFF, group: "Insights" },

  { label: "Administration", to: "/admin", icon: Building2, roles: ["admin", "commissioner"], group: "Administration" },
  { label: "Users", to: "/admin/users", icon: Users, roles: ["admin", "commissioner"], group: "Administration" },
];

export function navForRole(role: Role): NavItem[] {
  return NAV_ITEMS.filter((i) => i.roles === "all" || i.roles.includes(role));
}

export const PAGE_TITLES: Record<string, string> = {
  "/overview": "PoliSync Command Center",
  "/citizen": "Citizen Dashboard",
  "/ai-companion": "PoliSync AI Companion",
  "/report-incident": "Report an Incident",
  "/my-incidents": "My Incidents",
  "/incidents": "Incident Management",
  "/emergency": "Emergency Command Center",
  "/ambulances": "Ambulance Operations",
  "/hospitals": "Hospital Availability",
  "/traffic": "Traffic Intelligence",
  "/vehicle-detection": "AI Vehicle Detection",
  "/environment": "Environmental Intelligence",
  "/waste": "Smart Waste Management",
  "/gis": "City Intelligence Map",
  "/notifications": "Notifications",
  "/analytics": "City Analytics",
  "/admin": "Administration",
  "/admin/users": "User Management",
  "/admin/roles": "Role Management",
  "/admin/audit-logs": "Audit Logs",
};
