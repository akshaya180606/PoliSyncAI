/**
 * API abstraction layer.
 *
 * Every function here is a mock that resolves from the local demo dataset.
 * When a Spring Boot backend is available, replace the body of each function
 * with a `fetch(`${API_BASE}/...`)` call — the signatures are the contract.
 */
import {
  AQI_TREND,
  DEMO_AMBULANCES,
  DEMO_AUDIT_LOGS,
  DEMO_FLOOD_ZONES,
  DEMO_HOSPITALS,
  DEMO_POLICE_UNITS,
  DEMO_TRAFFIC,
  DEMO_USERS,
  DEMO_WASTE_ZONES,
  DEPARTMENT_PERFORMANCE,
  ENVIRONMENT_SNAPSHOT,
  INCIDENT_TREND,
  RESPONSE_TIME_TREND,
  TRAFFIC_TREND,
  VEHICLE_DETECTION,
} from "@/data/mock";

export const API_BASE = "/api"; // future Spring Boot gateway

const latency = <T,>(value: T, ms = 350): Promise<T> =>
  new Promise((resolve) => setTimeout(() => resolve(value), ms));

export const emergencyService = {
  listAmbulances: () => latency(DEMO_AMBULANCES),
  listHospitals: () => latency(DEMO_HOSPITALS),
  listPoliceUnits: () => latency(DEMO_POLICE_UNITS),
  recommendGreenCorridor: (ambulanceId: string) =>
    latency({
      ambulanceId,
      route: "Avinashi Road → Hope College → Racecourse → City General Hospital",
      baselineMinutes: 14,
      optimisedMinutes: 8,
      note: "AI recommends this route based on current traffic conditions. (DEMO simulation — not a live routing engine.)",
    }, 600),
};

export const trafficService = {
  listZones: () => latency(DEMO_TRAFFIC),
  trend: () => latency(TRAFFIC_TREND),
  detection: () => latency(VEHICLE_DETECTION),
  recommendAlternateRoute: (zoneId: string) =>
    latency({
      zoneId,
      route: "Sathy Road → Tatabad → Mettupalayam Road",
      savingMinutes: 9,
      note: "Alternate route derived from demo congestion values.",
    }, 600),
};

export const environmentService = {
  snapshot: () => latency(ENVIRONMENT_SNAPSHOT),
  trends: () => latency(AQI_TREND),
  floodZones: () => latency(DEMO_FLOOD_ZONES),
  wasteZones: () => latency(DEMO_WASTE_ZONES),
};

export const analyticsService = {
  incidentTrend: () => latency(INCIDENT_TREND),
  responseTime: () => latency(RESPONSE_TIME_TREND),
  departmentPerformance: () => latency(DEPARTMENT_PERFORMANCE),
};

export const adminService = {
  listUsers: () => latency(DEMO_USERS),
  listAuditLogs: () => latency(DEMO_AUDIT_LOGS),
};
