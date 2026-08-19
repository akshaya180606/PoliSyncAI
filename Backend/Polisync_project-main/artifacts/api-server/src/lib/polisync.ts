import { EventEmitter } from "node:events";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

export type Role =
  | "CITIZEN"
  | "POLICE_OFFICER"
  | "TRAFFIC_OFFICER"
  | "MUNICIPAL_OFFICER"
  | "HOSPITAL_ADMIN"
  | "AMBULANCE_DRIVER"
  | "ENVIRONMENTAL_OFFICER"
  | "DISASTER_MANAGEMENT_OFFICER"
  | "CITY_COMMISSIONER"
  | "SYSTEM_ADMIN";
export type IncidentCategory =
  | "ACCIDENT"
  | "FIRE"
  | "FLOOD"
  | "ROAD_DAMAGE"
  | "GARBAGE_OVERFLOW"
  | "WATER_LEAKAGE"
  | "FALLEN_TREE"
  | "OTHER";
export type Severity = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
export type IncidentStatus =
  | "SUBMITTED"
  | "UNDER_REVIEW"
  | "ASSIGNED"
  | "IN_PROGRESS"
  | "RESOLVED"
  | "REJECTED";

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  departmentId?: string;
  mobile?: string;
  active: boolean;
  passwordHash: string;
  createdAt: string;
}
export interface Department {
  id: string;
  name: string;
  code: string;
}
export interface Location {
  latitude: number;
  longitude: number;
  address?: string;
  zone?: string;
}
export interface Incident {
  id: string;
  incidentCode: string;
  title: string;
  description: string;
  category: IncidentCategory;
  severity: Severity;
  status: IncidentStatus;
  reportedBy: string;
  assignedDepartment?: string;
  assignedOfficer?: string;
  location: Location;
  imageUrl?: string;
  aiAnalysis?: AiAnalysis;
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
}
export interface StatusHistory {
  id: string;
  incidentId: string;
  oldStatus?: IncidentStatus;
  newStatus: IncidentStatus;
  changedBy: string;
  comment?: string;
  timestamp: string;
}
export interface AiAnalysis {
  classification: IncidentCategory;
  confidence: number;
  severity: Severity;
  recommendedDepartment: string;
  reason: string;
  recommendedAction: string;
  demo: true;
}
export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: "EMERGENCY" | "INCIDENT_UPDATE" | "TRAFFIC" | "WEATHER" | "SYSTEM";
  priority: "LOW" | "NORMAL" | "HIGH" | "CRITICAL";
  read: boolean;
  createdAt: string;
}
export interface Hospital {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  emergencyAvailable: boolean;
  availableBeds: number;
  icuBeds: number;
  ambulanceSupport: boolean;
  phone: string;
  active: boolean;
}
export type AmbulanceStatus =
  | "AVAILABLE"
  | "ASSIGNED"
  | "EN_ROUTE"
  | "ARRIVED"
  | "COMPLETED"
  | "OFFLINE";
export interface Ambulance {
  id: string;
  vehicleNumber: string;
  driver: string;
  status: AmbulanceStatus;
  latitude: number;
  longitude: number;
  currentIncident?: string;
  destinationHospital?: string;
  eta?: number;
  active: boolean;
}
export interface TrafficData {
  id: string;
  zone: string;
  location: Location;
  congestionLevel: "LOW" | "MODERATE" | "HEAVY" | "SEVERE";
  averageSpeed: number;
  vehicleCount: number;
  recordedAt: string;
  demo: true;
}
export interface EnvironmentalData {
  id: string;
  location: Location;
  aqi: number;
  temperature: number;
  humidity: number;
  rainfall: number;
  floodRisk: "LOW" | "MODERATE" | "HIGH" | "SEVERE";
  recordedAt: string;
  demo: true;
}
export interface AuditLog {
  id: string;
  userId?: string;
  action: string;
  entityType: string;
  entityId?: string;
  timestamp: string;
  ipAddress?: string;
  details?: string;
}
export interface StoredData {
  users: User[];
  departments: Department[];
  incidents: Incident[];
  history: StatusHistory[];
  notifications: Notification[];
  hospitals: Hospital[];
  ambulances: Ambulance[];
  traffic: TrafficData[];
  environment: EnvironmentalData[];
  auditLogs: AuditLog[];
}

export const events = new EventEmitter();
export const now = (): string => new Date().toISOString();
export const id = (prefix: string): string =>
  `${prefix}_${crypto.randomUUID().replaceAll("-", "").slice(0, 12)}`;
export const publicUser = (user: User) => {
  const { passwordHash: _passwordHash, ...safe } = user;
  return safe;
};

const dataFile = path.resolve(
  process.env.POLISYNC_DATA_FILE ?? "data/polisync.json",
);
export const hashPassword = (password: string) => {
  const salt = crypto.randomBytes(16);
  const derived = crypto.scryptSync(password, salt, 32);
  return `${salt.toString("hex")}:${derived.toString("hex")}`;
};
export const verifyPassword = (password: string, storedHash: string) => {
  const [saltHex, digestHex] = storedHash.split(":");
  if (!saltHex || !digestHex) return false;
  const derived = crypto.scryptSync(password, Buffer.from(saltHex, "hex"), 32);
  const expected = Buffer.from(digestHex, "hex");
  return derived.length === expected.length && crypto.timingSafeEqual(derived, expected);
};
export const bootstrapPassword =
  process.env.POLISYNC_DEMO_PASSWORD ?? crypto.randomBytes(24).toString("hex");
const demoPassword = hashPassword(bootstrapPassword);
const demoUsers: User[] = [
  ["citizen", "Asha Raman", "CITIZEN"],
  ["police", "Arun Kumar", "POLICE_OFFICER"],
  ["traffic", "Meera Iyer", "TRAFFIC_OFFICER"],
  ["municipal", "Karthik Rao", "MUNICIPAL_OFFICER"],
  ["commissioner", "Dr. Priya Menon", "CITY_COMMISSIONER"],
  ["admin", "PoliSync Admin", "SYSTEM_ADMIN"],
].map(([key, name, role], index) => ({
  id: `USR-${String(index + 1).padStart(3, "0")}`,
  email: `${key}@polisync.ai`,
  name,
  role: role as Role,
  departmentId:
    role === "POLICE_OFFICER"
      ? "dept-police"
      : role === "TRAFFIC_OFFICER"
        ? "dept-traffic"
        : role === "MUNICIPAL_OFFICER"
          ? "dept-municipal"
          : undefined,
  active: true,
  passwordHash: demoPassword,
  createdAt: "2026-08-01T08:00:00.000Z",
}));

const departments: Department[] = [
  { id: "dept-police", name: "Police", code: "POLICE" },
  { id: "dept-traffic", name: "Traffic Intelligence", code: "TRAFFIC" },
  { id: "dept-municipal", name: "Municipal Corporation", code: "MUNICIPAL" },
  { id: "dept-emergency", name: "Emergency Services", code: "EMERGENCY" },
  { id: "dept-hospital", name: "Hospitals", code: "HOSPITAL" },
  { id: "dept-environment", name: "Environment", code: "ENVIRONMENT" },
  { id: "dept-disaster", name: "Disaster Management", code: "DISASTER" },
];

const hospitals: Hospital[] = [
  {
    id: "HOS-001",
    name: "KG Hospital",
    address: "Arts College Road, Coimbatore",
    latitude: 11.006,
    longitude: 76.966,
    emergencyAvailable: true,
    availableBeds: 42,
    icuBeds: 8,
    ambulanceSupport: true,
    phone: "+91 422 2212121",
    active: true,
  },
  {
    id: "HOS-002",
    name: "PSG Hospitals",
    address: "Peelamedu, Coimbatore",
    latitude: 11.025,
    longitude: 77.001,
    emergencyAvailable: true,
    availableBeds: 28,
    icuBeds: 5,
    ambulanceSupport: true,
    phone: "+91 422 4345353",
    active: true,
  },
  {
    id: "HOS-003",
    name: "Ganga Hospital",
    address: "Mettupalayam Road, Coimbatore",
    latitude: 11.035,
    longitude: 76.948,
    emergencyAvailable: true,
    availableBeds: 16,
    icuBeds: 3,
    ambulanceSupport: true,
    phone: "+91 422 2485000",
    active: true,
  },
];

const ambulances: Ambulance[] = [
  {
    id: "AMB-001",
    vehicleNumber: "TN 38 AC 1024",
    driver: "S. Prakash",
    status: "AVAILABLE",
    latitude: 11.0168,
    longitude: 76.9558,
    active: true,
  },
  {
    id: "AMB-002",
    vehicleNumber: "TN 38 AC 1048",
    driver: "R. Nandhini",
    status: "EN_ROUTE",
    latitude: 11.028,
    longitude: 76.971,
    currentIncident: "INC-2026-00120",
    destinationHospital: "HOS-001",
    eta: 7,
    active: true,
  },
  {
    id: "AMB-003",
    vehicleNumber: "TN 38 AC 1099",
    driver: "V. Suresh",
    status: "AVAILABLE",
    latitude: 11.004,
    longitude: 76.987,
    active: true,
  },
];

const traffic: TrafficData[] = [
  ["Gandhipuram", 11.0168, 76.9558, "HEAVY", 18, 1240],
  ["Avinashi Road", 11.0145, 77.003, "SEVERE", 11, 1860],
  ["RS Puram", 11.01, 76.952, "MODERATE", 27, 760],
  ["Ukkadam", 10.9925, 76.961, "LOW", 39, 390],
  ["Saibaba Colony", 11.023, 76.938, "MODERATE", 25, 610],
].map(([zone, latitude, longitude, congestionLevel, averageSpeed, vehicleCount], index) => ({
  id: `TRF-${String(index + 1).padStart(3, "0")}`,
  zone: String(zone),
  location: { latitude: Number(latitude), longitude: Number(longitude), zone: String(zone) },
  congestionLevel: congestionLevel as TrafficData["congestionLevel"],
  averageSpeed: Number(averageSpeed),
  vehicleCount: Number(vehicleCount),
  recordedAt: "2026-08-11T08:30:00.000Z",
  demo: true,
}));

const environment: EnvironmentalData[] = [
  ["Gandhipuram", 11.0168, 76.9558, 68, 29, 72, 0, "LOW"],
  ["Ukkadam", 10.9925, 76.961, 83, 28, 78, 4, "MODERATE"],
  ["Avinashi Road", 11.0145, 77.003, 92, 30, 69, 0, "HIGH"],
].map(([zone, latitude, longitude, aqi, temperature, humidity, rainfall, floodRisk], index) => ({
  id: `ENV-${String(index + 1).padStart(3, "0")}`,
  location: { latitude: Number(latitude), longitude: Number(longitude), zone: String(zone) },
  aqi: Number(aqi),
  temperature: Number(temperature),
  humidity: Number(humidity),
  rainfall: Number(rainfall),
  floodRisk: floodRisk as EnvironmentalData["floodRisk"],
  recordedAt: "2026-08-11T08:30:00.000Z",
  demo: true,
}));

const initialData = (): StoredData => ({
  users: demoUsers,
  departments,
  incidents: [
    {
      id: "inc-seed-001",
      incidentCode: "INC-2026-00120",
      title: "Traffic collision on Avinashi Road",
      description: "Two vehicles involved near the flyover. Emergency response requested.",
      category: "ACCIDENT",
      severity: "CRITICAL",
      status: "IN_PROGRESS",
      reportedBy: "USR-001",
      assignedDepartment: "dept-police",
      assignedOfficer: "USR-002",
      location: { latitude: 11.0145, longitude: 77.003, address: "Avinashi Road" },
      aiAnalysis: analyzeIncident("Traffic collision", "Two vehicles involved", "ACCIDENT"),
      createdAt: "2026-08-11T07:12:00.000Z",
      updatedAt: "2026-08-11T07:18:00.000Z",
    },
    {
      id: "inc-seed-002",
      incidentCode: "INC-2026-00119",
      title: "Large pothole near Gandhipuram",
      description: "Deep pothole affecting traffic near the bus stand.",
      category: "ROAD_DAMAGE",
      severity: "HIGH",
      status: "ASSIGNED",
      reportedBy: "USR-001",
      assignedDepartment: "dept-municipal",
      assignedOfficer: "USR-004",
      location: { latitude: 11.0168, longitude: 76.9558, address: "Gandhipuram bus stand" },
      aiAnalysis: analyzeIncident("Large pothole", "Deep pothole affecting traffic", "ROAD_DAMAGE"),
      createdAt: "2026-08-10T16:44:00.000Z",
      updatedAt: "2026-08-10T17:00:00.000Z",
    },
    {
      id: "inc-seed-003",
      incidentCode: "INC-2026-00118",
      title: "Overflowing waste collection point",
      description: "Waste has not been collected for two days.",
      category: "GARBAGE_OVERFLOW",
      severity: "MEDIUM",
      status: "RESOLVED",
      reportedBy: "USR-001",
      assignedDepartment: "dept-municipal",
      assignedOfficer: "USR-004",
      location: { latitude: 11.023, longitude: 76.938, address: "Saibaba Colony" },
      createdAt: "2026-08-09T09:20:00.000Z",
      updatedAt: "2026-08-10T12:30:00.000Z",
      resolvedAt: "2026-08-10T12:30:00.000Z",
    },
  ],
  history: [],
  notifications: [
    {
      id: "not-seed-001",
      userId: "USR-001",
      title: "Emergency response active",
      message: "Incident INC-2026-00120 is being handled by Police and Emergency Services.",
      type: "EMERGENCY",
      priority: "HIGH",
      read: false,
      createdAt: "2026-08-11T07:18:00.000Z",
    },
    {
      id: "not-seed-002",
      userId: "USR-001",
      title: "Complaint assigned",
      message: "Your complaint INC-2026-00119 was assigned to the Municipal Corporation.",
      type: "INCIDENT_UPDATE",
      priority: "NORMAL",
      read: false,
      createdAt: "2026-08-10T17:00:00.000Z",
    },
  ],
  hospitals,
  ambulances,
  traffic,
  environment,
  auditLogs: [],
});

export const store: StoredData = (() => {
  try {
    if (existsSync(dataFile)) {
      return JSON.parse(readFileSync(dataFile, "utf8")) as StoredData;
    }
  } catch {
    // A corrupt demo snapshot should never prevent the API from starting.
  }
  return initialData();
})();

export const saveStore = () => {
  try {
    mkdirSync(path.dirname(dataFile), { recursive: true });
    writeFileSync(dataFile, JSON.stringify(store, null, 2));
  } catch {
    // The API remains usable if a read-only filesystem is used for a preview.
  }
};

export function analyzeIncident(
  title = "",
  description = "",
  requestedCategory?: string,
): AiAnalysis {
  const text = `${title} ${description}`.toLowerCase();
  let classification: IncidentCategory = "OTHER";
  if (requestedCategory && requestedCategory !== "OTHER") classification = requestedCategory as IncidentCategory;
  else if (/accident|collision|crash|vehicle|injur/.test(text)) classification = "ACCIDENT";
  else if (/pothole|road|street|damage/.test(text)) classification = "ROAD_DAMAGE";
  else if (/fire|smoke|burn/.test(text)) classification = "FIRE";
  else if (/flood|waterlogging|rain/.test(text)) classification = "FLOOD";
  else if (/garbage|waste|trash/.test(text)) classification = "GARBAGE_OVERFLOW";
  else if (/leak|pipe|water/.test(text)) classification = "WATER_LEAKAGE";
  else if (/tree|branch/.test(text)) classification = "FALLEN_TREE";
  const emergency = classification === "ACCIDENT" || classification === "FIRE";
  const severeFlood = classification === "FLOOD" && /severe|danger|trapped/.test(text);
  const severity: Severity =
    emergency || severeFlood ? "CRITICAL" : classification === "ROAD_DAMAGE" ? "HIGH" : "MEDIUM";
  const department =
    classification === "ACCIDENT" || classification === "FIRE"
      ? "dept-emergency"
      : classification === "ROAD_DAMAGE" ||
          classification === "GARBAGE_OVERFLOW" ||
          classification === "WATER_LEAKAGE" ||
          classification === "FALLEN_TREE"
        ? "dept-municipal"
        : classification === "FLOOD"
          ? "dept-disaster"
          : "dept-police";
  const reasons: Record<IncidentCategory, string> = {
    ACCIDENT: "Possible road accident detected; emergency response should be coordinated immediately.",
    FIRE: "Fire-related language detected; dispatch emergency responders and keep the area clear.",
    FLOOD: "Water accumulation or flooding was reported in an urban area.",
    ROAD_DAMAGE: "Road damage reported in an important urban location.",
    GARBAGE_OVERFLOW: "A municipal waste service issue was identified.",
    WATER_LEAKAGE: "A public water infrastructure issue was identified.",
    FALLEN_TREE: "An obstruction or fallen tree may require municipal clearance.",
    OTHER: "The report needs review by the city operations team.",
  };
  const actions: Record<IncidentCategory, string> = {
    ACCIDENT: "Dispatch the nearest available ambulance and notify Police.",
    FIRE: "Dispatch emergency services and request a safe perimeter.",
    FLOOD: "Inspect the location and alert Disaster Management if risk increases.",
    ROAD_DAMAGE: "Dispatch the nearest maintenance team.",
    GARBAGE_OVERFLOW: "Route the complaint to the nearest sanitation team.",
    WATER_LEAKAGE: "Dispatch a municipal water response team.",
    FALLEN_TREE: "Dispatch a clearance crew and check for blocked roads.",
    OTHER: "Route the report to the city operations review queue.",
  };
  return {
    classification,
    confidence: classification === "OTHER" ? 0.61 : classification === "ROAD_DAMAGE" ? 0.94 : 0.89,
    severity,
    recommendedDepartment: department,
    reason: reasons[classification],
    recommendedAction: actions[classification],
    demo: true,
  };
}

export const createNotification = (
  userId: string,
  title: string,
  message: string,
  type: Notification["type"] = "INCIDENT_UPDATE",
  priority: Notification["priority"] = "NORMAL",
) => {
  const notification: Notification = {
    id: id("not"),
    userId,
    title,
    message,
    type,
    priority,
    read: false,
    createdAt: now(),
  };
  store.notifications.unshift(notification);
  events.emit("notification", notification);
  return notification;
};

export const addAudit = (
  action: string,
  entityType: string,
  entityId?: string,
  userId?: string,
  details?: string,
) => {
  store.auditLogs.unshift({
    id: id("audit"),
    userId,
    action,
    entityType,
    entityId,
    timestamp: now(),
    details,
  });
};

export const distanceKm = (a: Location, b: Location) => {
  const earth = 6371;
  const dLat = ((b.latitude - a.latitude) * Math.PI) / 180;
  const dLon = ((b.longitude - a.longitude) * Math.PI) / 180;
  const lat1 = (a.latitude * Math.PI) / 180;
  const lat2 = (b.latitude * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.sin(dLon / 2) ** 2 * Math.cos(lat1) * Math.cos(lat2);
  return earth * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
};

export const signToken = (user: User) => {
  const secret = process.env.JWT_SECRET ?? process.env.SESSION_SECRET ?? crypto.randomBytes(32).toString("hex");
  const header = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url");
  const payload = Buffer.from(
    JSON.stringify({ userId: user.id, email: user.email, role: user.role, exp: Math.floor(Date.now() / 1000) + 86400 }),
  ).toString("base64url");
  const signature = crypto.createHmac("sha256", secret).update(`${header}.${payload}`).digest("base64url");
  return `${header}.${payload}.${signature}`;
};

export const userFromToken = (authorization?: string) => {
  if (!authorization?.startsWith("Bearer ")) return undefined;
  const token = authorization.slice(7);
  const payload = token.split(".")[1];
  if (!payload) return undefined;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as { userId?: string; exp?: number };
    if (!data.userId || (data.exp && data.exp < Math.floor(Date.now() / 1000))) return undefined;
    return store.users.find((user) => user.id === data.userId && user.active);
  } catch {
    return undefined;
  }
};

export const chat = (message: string) => {
  const text = message.toLowerCase();
  if (/pothole|road damage|road/.test(text)) {
    return {
      message: "I can help you report this road damage. I found a likely municipal service issue.",
      suggestedAction: "REPORT_INCIDENT",
      classification: "ROAD_DAMAGE",
      demo: true,
    };
  }
  if (/accident|crash|collision/.test(text)) {
    return {
      message: "This sounds urgent. I can prepare an accident report and coordinate emergency response.",
      suggestedAction: "REPORT_EMERGENCY",
      classification: "ACCIDENT",
      demo: true,
    };
  }
  if (/hospital|medical/.test(text)) {
    const hospital = store.hospitals.find((item) => item.emergencyAvailable);
    return {
      message: `The nearest demo emergency facility in the city directory is ${hospital?.name ?? "KG Hospital"}.`,
      suggestedAction: "FIND_HOSPITAL",
      data: hospital,
      demo: true,
    };
  }
  if (/traffic|congestion|route/.test(text)) {
    return {
      message: "Traffic intelligence shows heavy congestion on Gandhipuram and severe congestion on Avinashi Road.",
      suggestedAction: "VIEW_TRAFFIC",
      data: store.traffic,
      demo: true,
    };
  }
  if (/flood|flooding|water/.test(text)) {
    return {
      message: "The demo environment feed shows elevated flood risk around Avinashi Road. Please avoid waterlogged routes.",
      suggestedAction: "VIEW_FLOOD_RISK",
      data: store.environment.filter((item) => item.floodRisk !== "LOW"),
      demo: true,
    };
  }
  return {
    message: "I can help report incidents, find demo hospitals, check traffic, or review flood risk. What do you need?",
    suggestedAction: "SHOW_HELP",
    demo: true,
  };
};