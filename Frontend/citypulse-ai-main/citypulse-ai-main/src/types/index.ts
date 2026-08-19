export type Role =
  | "citizen"
  | "police"
  | "traffic"
  | "municipal"
  | "hospital"
  | "ambulance"
  | "environment"
  | "disaster"
  | "commissioner"
  | "admin";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  department: string;
  status: "Active" | "Suspended";
  lastLogin: string;
  phone?: string;
}

export type IncidentCategory =
  | "Accident"
  | "Fire"
  | "Flood"
  | "Road Damage"
  | "Garbage Overflow"
  | "Water Leakage"
  | "Fallen Tree"
  | "Other";

export type Severity = "Low" | "Medium" | "High" | "Critical";

export type IncidentStatus =
  | "Submitted"
  | "Under Review"
  | "Assigned"
  | "In Progress"
  | "Resolved";

export interface TimelineEntry {
  at: string;
  label: string;
  by: string;
  note?: string;
}

export interface Incident {
  id: string;
  title: string;
  description: string;
  category: IncidentCategory;
  severity: Severity;
  status: IncidentStatus;
  location: string;
  lat: number;
  lng: number;
  department: string;
  reportedBy: string;
  reportedByRole: Role;
  createdAt: string;
  updatedAt: string;
  photoUrl?: string;
  assignedTeam?: string;
  officerNotes: string[];
  ai: {
    classification: string;
    confidence: number;
    priority: Severity;
    department: string;
    reason: string;
    recommendation: string;
    nearbyResources: string[];
  };
}

export interface Hospital {
  id: string;
  name: string;
  area: string;
  lat: number;
  lng: number;
  emergency: "Available" | "Limited" | "Full";
  beds: number;
  icu: number;
  ambulance: "Available" | "Dispatched";
  phone: string;
}

export interface Ambulance {
  id: string;
  crew: string;
  status: "Available" | "En Route" | "At Scene" | "Transporting" | "Off Duty";
  lat: number;
  lng: number;
  etaMinutes: number;
  destination: string;
  incidentId?: string;
}

export interface PoliceUnit {
  id: string;
  name: string;
  lat: number;
  lng: number;
  status: "Patrolling" | "Responding" | "Available";
}

export interface TrafficZone {
  id: string;
  name: string;
  lat: number;
  lng: number;
  level: "Low" | "Moderate" | "Heavy" | "Severe";
  avgSpeed: number;
  predicted: { t15: string; t30: string; t60: string };
}

export interface FloodZone {
  id: string;
  name: string;
  lat: number;
  lng: number;
  risk: Severity;
  radius: number;
}

export interface WasteZone {
  id: string;
  name: string;
  lat: number;
  lng: number;
  fillLevel: number;
  status: "Collected" | "Scheduled" | "Overflow Risk";
  nextPickup: string;
  team: string;
}

export type NotificationKind =
  | "Emergency Alert"
  | "Incident Update"
  | "Traffic Advisory"
  | "Weather Warning"
  | "System Notification";

export interface AppNotification {
  id: string;
  kind: NotificationKind;
  title: string;
  message: string;
  at: string;
  read: boolean;
  severity: Severity;
  incidentId?: string;
  audience: Role[] | "all";
}

export interface ChatMessage {
  id: string;
  author: "user" | "ai";
  text: string;
  at: string;
  actions?: { label: string; kind: "report" | "map" | "hospital" | "traffic" }[];
  draft?: {
    category: IncidentCategory;
    location: string;
    description: string;
    severity: Severity;
  };
}

export interface AuditLog {
  id: string;
  actor: string;
  action: string;
  target: string;
  at: string;
  ip: string;
}
