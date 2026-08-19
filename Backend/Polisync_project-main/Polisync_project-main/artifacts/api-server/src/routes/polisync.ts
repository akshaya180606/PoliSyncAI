import { Router, type IRouter, type Request, type Response, type NextFunction } from "express";
import {
  addAudit,
  analyzeIncident,
  bootstrapPassword,
  chat,
  createNotification,
  distanceKm,
  events,
  hashPassword,
  id,
  now,
  publicUser,
  saveStore,
  signToken,
  store,
  userFromToken,
  verifyPassword,
  type IncidentCategory,
  type IncidentStatus,
  type Role,
  type Severity,
  type User,
} from "../lib/polisync";

declare global {
  namespace Express {
    interface Request {
      polisyncUser?: User;
    }
  }
}

const router: IRouter = Router();
const success = (res: Response, data: unknown, message = "Request completed successfully", status = 200) => {
  res.status(status).json({ success: true, message, data, timestamp: now() });
};
const failure = (res: Response, message: string, errorCode: string, status = 400) => {
  res.status(status).json({ success: false, message, errorCode, timestamp: now() });
};
const pathId = (req: Request) => {
  const raw = req.params.id;
  return Array.isArray(raw) ? raw[0] : raw;
};
const bodyString = (body: Record<string, unknown>, key: string, fallback = "") =>
  typeof body[key] === "string" ? body[key] : fallback;
const bodyNumber = (body: Record<string, unknown>, key: string) =>
  typeof body[key] === "number" ? body[key] : Number(body[key]);

const auth = (req: Request, res: Response, next: NextFunction) => {
  const user = userFromToken(req.headers.authorization);
  if (!user) {
    failure(res, "Authentication required", "AUTHENTICATION_REQUIRED", 401);
    return;
  }
  req.polisyncUser = user;
  next();
};
const allow = (...roles: Role[]) => (req: Request, res: Response, next: NextFunction) => {
  if (!req.polisyncUser || !roles.includes(req.polisyncUser.role)) {
    failure(res, "You do not have permission to perform this action", "ACCESS_DENIED", 403);
    return;
  }
  next();
};
const currentUser = (req: Request) => req.polisyncUser as User;

router.get("/health", (_req, res) => {
  success(res, {
    status: "ok",
    database: "demo-persistent-store",
    applicationVersion: "polisync-mvp-1.0",
    demoData: true,
  }, "PoliSync API is healthy");
});

router.post("/auth/register", (req, res) => {
  const body = (req.body ?? {}) as Record<string, unknown>;
  const email = bodyString(body, "email").toLowerCase().trim();
  const password = bodyString(body, "password");
  const name = bodyString(body, "name", "PoliSync Citizen");
  if (!email.includes("@") || password.length < 6) {
    failure(res, "A valid email and a password of at least 6 characters are required", "VALIDATION_ERROR");
    return;
  }
  if (store.users.some((user) => user.email === email)) {
    failure(res, "An account with this email already exists", "DUPLICATE_RESOURCE", 409);
    return;
  }
  const user: User = {
    id: id("USR"),
    email,
    name,
    role: "CITIZEN",
    mobile: bodyString(body, "mobile") || undefined,
    active: true,
    passwordHash: hashPassword(password),
    createdAt: now(),
  };
  store.users.push(user);
  addAudit("REGISTER", "USER", user.id, user.id);
  saveStore();
  success(res, { user: publicUser(user), accessToken: signToken(user), tokenType: "Bearer" }, "Account created", 201);
});

router.post("/auth/login", (req, res) => {
  const body = (req.body ?? {}) as Record<string, unknown>;
  const email = bodyString(body, "email").toLowerCase().trim();
  const password = bodyString(body, "password");
  const user = store.users.find((item) => item.email === email && item.active);
  if (!user || !verifyPassword(password, user.passwordHash)) {
    failure(res, "Invalid email or password", "INVALID_CREDENTIALS", 401);
    return;
  }
  addAudit("LOGIN", "USER", user.id, user.id);
  success(res, { user: publicUser(user), accessToken: signToken(user), tokenType: "Bearer", expiresIn: 86400 }, "Login successful");
});

router.post("/auth/refresh", auth, (req, res) => {
  success(res, { accessToken: signToken(currentUser(req)), tokenType: "Bearer", expiresIn: 86400 }, "Token refreshed");
});
router.post("/auth/logout", auth, (req, res) => {
  addAudit("LOGOUT", "USER", currentUser(req).id, currentUser(req).id);
  success(res, null, "Logout recorded");
});
router.get("/users/profile", auth, (req, res) => success(res, publicUser(currentUser(req))));

router.get("/departments", (_req, res) => success(res, store.departments));
router.get("/users", auth, allow("SYSTEM_ADMIN", "CITY_COMMISSIONER"), (_req, res) =>
  success(res, store.users.map(publicUser)),
);

router.post("/ai/analyze-incident", (req, res) => {
  const body = (req.body ?? {}) as Record<string, unknown>;
  const analysis = analyzeIncident(bodyString(body, "title"), bodyString(body, "description"), bodyString(body, "category"));
  success(res, analysis, "Incident analyzed using PoliSync demo AI");
});
router.post("/ai/chat", (req, res) => {
  const body = (req.body ?? {}) as Record<string, unknown>;
  const message = bodyString(body, "message") || bodyString(body, "content");
  if (!message) {
    failure(res, "message is required", "VALIDATION_ERROR");
    return;
  }
  success(res, chat(message), "Demo AI companion response");
});

router.get("/incidents", auth, (req, res) => {
  const query = req.query as Record<string, string | undefined>;
  let incidents = [...store.incidents];
  if (query.search) {
    const search = query.search.toLowerCase();
    incidents = incidents.filter((item) =>
      `${item.incidentCode} ${item.title} ${item.description} ${item.location.address ?? ""}`.toLowerCase().includes(search),
    );
  }
  if (query.category) incidents = incidents.filter((item) => item.category === query.category);
  if (query.severity) incidents = incidents.filter((item) => item.severity === query.severity);
  if (query.status) incidents = incidents.filter((item) => item.status === query.status);
  if (query.departmentId) incidents = incidents.filter((item) => item.assignedDepartment === query.departmentId);
  if (query.mine === "true") incidents = incidents.filter((item) => item.reportedBy === currentUser(req).id);
  const sort = query.sort === "oldest" ? 1 : -1;
  incidents.sort((a, b) => sort * (new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()));
  const page = Math.max(1, Number(query.page ?? 1));
  const limit = Math.min(100, Math.max(1, Number(query.limit ?? 20)));
  const total = incidents.length;
  success(res, { items: incidents.slice((page - 1) * limit, page * limit), page, limit, total, totalPages: Math.ceil(total / limit) });
});
router.get("/incidents/my", auth, (req, res) => success(res, store.incidents.filter((item) => item.reportedBy === currentUser(req).id)));
router.get("/incidents/active", auth, (_req, res) =>
  success(res, store.incidents.filter((item) => !["RESOLVED", "REJECTED"].includes(item.status))),
);
router.get("/incidents/critical", auth, (_req, res) => success(res, store.incidents.filter((item) => item.severity === "CRITICAL" && item.status !== "RESOLVED")));
router.get("/incidents/statistics", auth, (_req, res) => success(res, incidentStatistics()));
router.get("/incidents/department/:id", auth, (req, res) => success(res, store.incidents.filter((item) => item.assignedDepartment === pathId(req))));

router.post("/incidents", auth, (req, res) => {
  const body = (req.body ?? {}) as Record<string, unknown>;
  const title = bodyString(body, "title").trim();
  const description = bodyString(body, "description").trim();
  const locationBody = (body.location ?? {}) as Record<string, unknown>;
  const latitude = bodyNumber(locationBody, "latitude");
  const longitude = bodyNumber(locationBody, "longitude");
  if (!title || !description || !Number.isFinite(latitude) || !Number.isFinite(longitude)) {
    failure(res, "title, description, latitude, and longitude are required", "VALIDATION_ERROR");
    return;
  }
  const analysis = analyzeIncident(title, description, bodyString(body, "category"));
  const category = (bodyString(body, "category") || analysis.classification) as IncidentCategory;
  const severity = (bodyString(body, "severity") || analysis.severity) as Severity;
  const sequence = store.incidents.length + 121;
  const incident = {
    id: id("inc"),
    incidentCode: `INC-${new Date().getFullYear()}-${String(sequence).padStart(5, "0")}`,
    title,
    description,
    category,
    severity,
    status: "SUBMITTED" as IncidentStatus,
    reportedBy: currentUser(req).id,
    assignedDepartment: analysis.recommendedDepartment,
    location: {
      latitude,
      longitude,
      address: bodyString(locationBody, "address") || bodyString(body, "address") || undefined,
      zone: bodyString(locationBody, "zone") || undefined,
    },
    imageUrl: bodyString(body, "imageUrl") || undefined,
    aiAnalysis: analysis,
    createdAt: now(),
    updatedAt: now(),
  };
  store.incidents.unshift(incident);
  store.history.unshift({
    id: id("hist"),
    incidentId: incident.id,
    newStatus: "SUBMITTED",
    changedBy: currentUser(req).id,
    comment: "Incident received by PoliSync demo AI workflow",
    timestamp: incident.createdAt,
  });
  createNotification(
    currentUser(req).id,
    "Incident received",
    `Your report ${incident.incidentCode} has been received and classified as ${incident.category}.`,
    incident.severity === "CRITICAL" ? "EMERGENCY" : "INCIDENT_UPDATE",
    incident.severity === "CRITICAL" ? "CRITICAL" : "NORMAL",
  );
  addAudit("CREATE", "INCIDENT", incident.id, currentUser(req).id, incident.incidentCode);
  events.emit("incident", incident);
  saveStore();
  success(res, incident, "Incident created successfully", 201);
});

router.get("/incidents/:id", auth, (req, res) => {
  const incident = store.incidents.find((item) => item.id === pathId(req) || item.incidentCode === pathId(req));
  if (!incident) {
    failure(res, "Incident not found", "INCIDENT_NOT_FOUND", 404);
    return;
  }
  success(res, { ...incident, statusHistory: store.history.filter((item) => item.incidentId === incident.id) });
});
router.put("/incidents/:id", auth, (req, res) => {
  const incident = store.incidents.find((item) => item.id === pathId(req));
  if (!incident) {
    failure(res, "Incident not found", "INCIDENT_NOT_FOUND", 404);
    return;
  }
  const body = (req.body ?? {}) as Record<string, unknown>;
  incident.title = bodyString(body, "title", incident.title);
  incident.description = bodyString(body, "description", incident.description);
  incident.updatedAt = now();
  addAudit("UPDATE", "INCIDENT", incident.id, currentUser(req).id);
  saveStore();
  success(res, incident, "Incident updated successfully");
});
router.patch("/incidents/:id/status", auth, (req, res) => {
  const incident = store.incidents.find((item) => item.id === pathId(req));
  if (!incident) {
    failure(res, "Incident not found", "INCIDENT_NOT_FOUND", 404);
    return;
  }
  const body = (req.body ?? {}) as Record<string, unknown>;
  const nextStatus = bodyString(body, "status") as IncidentStatus;
  const allowed: IncidentStatus[] = ["SUBMITTED", "UNDER_REVIEW", "ASSIGNED", "IN_PROGRESS", "RESOLVED", "REJECTED"];
  if (!allowed.includes(nextStatus)) {
    failure(res, "Invalid incident status", "VALIDATION_ERROR");
    return;
  }
  const previous = incident.status;
  incident.status = nextStatus;
  incident.updatedAt = now();
  if (nextStatus === "RESOLVED") incident.resolvedAt = incident.updatedAt;
  store.history.unshift({
    id: id("hist"),
    incidentId: incident.id,
    oldStatus: previous,
    newStatus: nextStatus,
    changedBy: currentUser(req).id,
    comment: bodyString(body, "comment") || undefined,
    timestamp: incident.updatedAt,
  });
  createNotification(
    incident.reportedBy,
    nextStatus === "RESOLVED" ? "Incident resolved" : "Incident status updated",
    `Your complaint ${incident.incidentCode} is now ${nextStatus.replaceAll("_", " ").toLowerCase()}.`,
  );
  addAudit(nextStatus === "RESOLVED" ? "RESOLVE" : "STATUS_UPDATE", "INCIDENT", incident.id, currentUser(req).id);
  events.emit("incident", incident);
  saveStore();
  success(res, incident, "Incident status updated");
});
router.patch("/incidents/:id/assign", auth, allow("POLICE_OFFICER", "TRAFFIC_OFFICER", "MUNICIPAL_OFFICER", "CITY_COMMISSIONER", "SYSTEM_ADMIN"), (req, res) => {
  const incident = store.incidents.find((item) => item.id === pathId(req));
  if (!incident) {
    failure(res, "Incident not found", "INCIDENT_NOT_FOUND", 404);
    return;
  }
  const body = (req.body ?? {}) as Record<string, unknown>;
  incident.assignedDepartment = bodyString(body, "departmentId", incident.assignedDepartment);
  incident.assignedOfficer = bodyString(body, "officerId", incident.assignedOfficer);
  incident.status = "ASSIGNED";
  incident.updatedAt = now();
  store.history.unshift({ id: id("hist"), incidentId: incident.id, oldStatus: "SUBMITTED", newStatus: "ASSIGNED", changedBy: currentUser(req).id, timestamp: incident.updatedAt });
  createNotification(incident.reportedBy, "Complaint assigned", `Your complaint ${incident.incidentCode} was assigned to a response department.`);
  addAudit("ASSIGN", "INCIDENT", incident.id, currentUser(req).id);
  events.emit("incident", incident);
  saveStore();
  success(res, incident, "Incident assigned successfully");
});
router.delete("/incidents/:id", auth, allow("SYSTEM_ADMIN"), (req, res) => {
  const index = store.incidents.findIndex((item) => item.id === pathId(req));
  if (index === -1) {
    failure(res, "Incident not found", "INCIDENT_NOT_FOUND", 404);
    return;
  }
  const [removed] = store.incidents.splice(index, 1);
  addAudit("DELETE", "INCIDENT", removed.id, currentUser(req).id);
  saveStore();
  success(res, removed, "Incident deleted");
});

router.get("/hospitals", (_req, res) => success(res, store.hospitals));
router.get("/hospitals/nearby", (req, res) => {
  const latitude = Number(req.query.latitude);
  const longitude = Number(req.query.longitude);
  const radius = Number(req.query.radius ?? 25);
  const origin = { latitude, longitude };
  success(res, store.hospitals.map((item) => ({ ...item, distanceKm: distanceKm(origin, item) })).filter((item) => item.distanceKm <= radius).sort((a, b) => a.distanceKm - b.distanceKm));
});
router.get("/hospitals/:id", (req, res) => {
  const hospital = store.hospitals.find((item) => item.id === pathId(req));
  if (!hospital) {
    failure(res, "Hospital not found", "HOSPITAL_NOT_FOUND", 404);
    return;
  }
  success(res, hospital);
});
router.patch("/hospitals/:id/availability", auth, allow("HOSPITAL_ADMIN", "SYSTEM_ADMIN"), (req, res) => {
  const hospital = store.hospitals.find((item) => item.id === pathId(req));
  if (!hospital) {
    failure(res, "Hospital not found", "HOSPITAL_NOT_FOUND", 404);
    return;
  }
  const body = (req.body ?? {}) as Record<string, unknown>;
  hospital.availableBeds = bodyNumber(body, "availableBeds");
  hospital.icuBeds = bodyNumber(body, "icuBeds");
  hospital.emergencyAvailable = typeof body.emergencyAvailable === "boolean" ? body.emergencyAvailable : hospital.emergencyAvailable;
  saveStore();
  success(res, hospital, "Hospital availability updated");
});

router.get("/ambulances", (_req, res) => success(res, store.ambulances));
router.get("/ambulances/available", (_req, res) => success(res, store.ambulances.filter((item) => item.status === "AVAILABLE" && item.active)));
router.get("/ambulances/:id", (req, res) => {
  const ambulance = store.ambulances.find((item) => item.id === pathId(req));
  if (!ambulance) {
    failure(res, "Ambulance not found", "AMBULANCE_NOT_FOUND", 404);
    return;
  }
  success(res, ambulance);
});
router.patch("/ambulances/:id/status", auth, (req, res) => {
  const ambulance = store.ambulances.find((item) => item.id === pathId(req));
  if (!ambulance) {
    failure(res, "Ambulance not found", "AMBULANCE_NOT_FOUND", 404);
    return;
  }
  const status = bodyString((req.body ?? {}) as Record<string, unknown>, "status") as typeof ambulance.status;
  ambulance.status = status;
  events.emit("ambulance", ambulance);
  saveStore();
  success(res, ambulance, "Ambulance status updated");
});
router.patch("/ambulances/:id/location", auth, (req, res) => {
  const ambulance = store.ambulances.find((item) => item.id === pathId(req));
  if (!ambulance) {
    failure(res, "Ambulance not found", "AMBULANCE_NOT_FOUND", 404);
    return;
  }
  const body = (req.body ?? {}) as Record<string, unknown>;
  ambulance.latitude = bodyNumber(body, "latitude");
  ambulance.longitude = bodyNumber(body, "longitude");
  saveStore();
  success(res, ambulance, "Ambulance location updated");
});
router.post("/ambulances/:id/assign", auth, (req, res) => {
  const ambulance = store.ambulances.find((item) => item.id === pathId(req));
  if (!ambulance) {
    failure(res, "Ambulance not found", "AMBULANCE_NOT_FOUND", 404);
    return;
  }
  const body = (req.body ?? {}) as Record<string, unknown>;
  ambulance.status = "ASSIGNED";
  ambulance.currentIncident = bodyString(body, "incidentId") || undefined;
  ambulance.destinationHospital = bodyString(body, "hospitalId") || undefined;
  ambulance.eta = bodyNumber(body, "eta") || 12;
  events.emit("ambulance", ambulance);
  saveStore();
  success(res, ambulance, "Ambulance assigned");
});

router.get("/gis/incidents", (_req, res) => success(res, store.incidents.map((item) => ({ id: item.id, incidentCode: item.incidentCode, title: item.title, category: item.category, severity: item.severity, status: item.status, location: item.location }))));
router.get("/gis/hospitals", (_req, res) => success(res, store.hospitals));
router.get("/gis/ambulances", (_req, res) => success(res, store.ambulances));
router.get("/gis/traffic", (_req, res) => success(res, store.traffic));
router.get("/gis/environment", (_req, res) => success(res, store.environment));
router.get("/gis/nearby/hospitals", (req, res) => {
  const latitude = Number(req.query.latitude);
  const longitude = Number(req.query.longitude);
  const radius = Number(req.query.radius ?? 25);
  success(res, store.hospitals.map((item) => ({ ...item, distanceKm: distanceKm({ latitude, longitude }, item) })).filter((item) => item.distanceKm <= radius).sort((a, b) => a.distanceKm - b.distanceKm));
});
router.get("/gis/nearby/ambulances", (req, res) => {
  const latitude = Number(req.query.latitude);
  const longitude = Number(req.query.longitude);
  const radius = Number(req.query.radius ?? 25);
  success(res, store.ambulances.map((item) => ({ ...item, distanceKm: distanceKm({ latitude, longitude }, item) })).filter((item) => item.distanceKm <= radius).sort((a, b) => a.distanceKm - b.distanceKm));
});

router.get("/emergency/active", auth, (_req, res) => success(res, store.incidents.filter((item) => item.severity === "CRITICAL" && !["RESOLVED", "REJECTED"].includes(item.status))));
router.get("/emergency/critical", auth, (_req, res) => success(res, store.incidents.filter((item) => item.severity === "CRITICAL")));
router.get("/emergency/dashboard", auth, (_req, res) => success(res, {
  criticalIncidents: store.incidents.filter((item) => item.severity === "CRITICAL" && item.status !== "RESOLVED"),
  availableAmbulances: store.ambulances.filter((item) => item.status === "AVAILABLE"),
  hospitals: store.hospitals,
  activeResponses: store.incidents.filter((item) => ["ASSIGNED", "IN_PROGRESS"].includes(item.status)),
  demo: true,
}));
router.post("/emergency/:incidentId/dispatch", auth, (req, res) => {
  const incidentId = Array.isArray(req.params.incidentId) ? req.params.incidentId[0] : req.params.incidentId;
  const incident = store.incidents.find((item) => item.id === incidentId || item.incidentCode === incidentId);
  const ambulance = store.ambulances.find((item) => item.status === "AVAILABLE");
  const hospital = store.hospitals.find((item) => item.emergencyAvailable);
  if (!incident || !ambulance || !hospital) {
    failure(res, "Incident, available ambulance, or emergency hospital not found", "DISPATCH_UNAVAILABLE", 409);
    return;
  }
  ambulance.status = "EN_ROUTE";
  ambulance.currentIncident = incident.id;
  ambulance.destinationHospital = hospital.id;
  ambulance.eta = 10;
  incident.status = "IN_PROGRESS";
  incident.assignedDepartment = "dept-emergency";
  createNotification(incident.reportedBy, "Emergency response dispatched", `A demo ambulance has been dispatched for ${incident.incidentCode}.`, "EMERGENCY", "CRITICAL");
  events.emit("emergency", { incident, ambulance, hospital });
  saveStore();
  success(res, { incident, ambulance, hospital, etaMinutes: ambulance.eta, demo: true }, "Demo emergency response dispatched");
});
router.post("/emergency/:incidentId/recommend-route", auth, (req, res) => {
  const incidentId = Array.isArray(req.params.incidentId) ? req.params.incidentId[0] : req.params.incidentId;
  const incident = store.incidents.find((item) => item.id === incidentId || item.incidentCode === incidentId);
  if (!incident) {
    failure(res, "Incident not found", "INCIDENT_NOT_FOUND", 404);
    return;
  }
  success(res, { route: ["Gandhipuram", "RS Puram", "KG Hospital"], etaMinutes: 11, trafficAware: true, demo: true });
});

router.get("/traffic", (_req, res) => success(res, { items: store.traffic, demo: true }));
router.get("/traffic/zones", (_req, res) => success(res, store.traffic.map((item) => item.zone)));
router.get("/traffic/prediction", (_req, res) => success(res, trafficPrediction()));
router.get("/traffic/alternate-route", (_req, res) => success(res, { recommendedRoute: ["RS Puram", "Mettupalayam Road"], savedMinutes: 12, demo: true }));
router.get("/traffic/:zone", (req, res) => success(res, store.traffic.filter((item) => item.zone.toLowerCase() === String(pathId(req)).toLowerCase())));

router.get("/environment", (_req, res) => success(res, { items: store.environment, demo: true }));
router.get("/environment/aqi", (_req, res) => success(res, store.environment.map((item) => ({ zone: item.location.zone, aqi: item.aqi, recordedAt: item.recordedAt }))));
router.get("/environment/weather", (_req, res) => success(res, store.environment.map((item) => ({ zone: item.location.zone, temperature: item.temperature, humidity: item.humidity, rainfall: item.rainfall }))));
router.get("/environment/flood-risk", (_req, res) => success(res, store.environment.map((item) => ({ zone: item.location.zone, floodRisk: item.floodRisk, rainfall: item.rainfall }))));
router.get("/environment/alerts", (_req, res) => success(res, store.environment.filter((item) => ["HIGH", "SEVERE"].includes(item.floodRisk) || item.aqi > 90)));

router.get("/notifications", auth, (req, res) => success(res, store.notifications.filter((item) => item.userId === currentUser(req).id)));
router.patch("/notifications/:id/read", auth, (req, res) => {
  const notification = store.notifications.find((item) => item.id === pathId(req) && item.userId === currentUser(req).id);
  if (!notification) {
    failure(res, "Notification not found", "NOTIFICATION_NOT_FOUND", 404);
    return;
  }
  notification.read = true;
  saveStore();
  success(res, notification, "Notification marked as read");
});
router.patch("/notifications/read-all", auth, (req, res) => {
  store.notifications.filter((item) => item.userId === currentUser(req).id).forEach((item) => { item.read = true; });
  saveStore();
  success(res, null, "Notifications marked as read");
});
router.delete("/notifications/:id", auth, (req, res) => {
  const index = store.notifications.findIndex((item) => item.id === pathId(req) && item.userId === currentUser(req).id);
  if (index >= 0) store.notifications.splice(index, 1);
  saveStore();
  success(res, null, "Notification deleted");
});

router.get("/analytics/dashboard", auth, (_req, res) => success(res, {
  ...incidentStatistics(),
  averageResponseTimeMinutes: 18,
  departmentPerformance: store.departments.map((department) => ({
    department: department.name,
    assigned: store.incidents.filter((item) => item.assignedDepartment === department.id).length,
    resolved: store.incidents.filter((item) => item.assignedDepartment === department.id && item.status === "RESOLVED").length,
  })),
  incidentCategories: categoryCounts(),
  trafficTrends: store.traffic.map((item) => ({ zone: item.zone, congestionLevel: item.congestionLevel, averageSpeed: item.averageSpeed })),
  environmentalTrends: store.environment,
  demo: true,
}));
router.get("/analytics/incidents", auth, (_req, res) => success(res, { byCategory: categoryCounts(), bySeverity: countBy(store.incidents.map((item) => item.severity)), byStatus: countBy(store.incidents.map((item) => item.status)) }));
router.get("/analytics/response-time", auth, (_req, res) => success(res, [{ period: "Today", minutes: 18 }, { period: "Yesterday", minutes: 24 }, { period: "Last 7 days", minutes: 21 }]));
router.get("/analytics/departments", auth, (_req, res) => success(res, store.departments.map((department) => ({ ...department, incidents: store.incidents.filter((item) => item.assignedDepartment === department.id).length }))));
router.get("/analytics/traffic", auth, (_req, res) => success(res, store.traffic));
router.get("/analytics/environment", auth, (_req, res) => success(res, store.environment));

router.get("/admin/users", auth, allow("SYSTEM_ADMIN"), (_req, res) => success(res, store.users.map(publicUser)));
router.post("/admin/users", auth, allow("SYSTEM_ADMIN"), (req, res) => {
  const body = (req.body ?? {}) as Record<string, unknown>;
  const user: User = { id: id("USR"), email: bodyString(body, "email"), name: bodyString(body, "name"), role: bodyString(body, "role", "CITIZEN") as Role, active: true, passwordHash: hashPassword(bootstrapPassword), createdAt: now() };
  store.users.push(user);
  saveStore();
  success(res, publicUser(user), "User created", 201);
});
router.get("/admin/roles", auth, allow("SYSTEM_ADMIN"), (_req, res) => success(res, ["CITIZEN", "POLICE_OFFICER", "TRAFFIC_OFFICER", "MUNICIPAL_OFFICER", "HOSPITAL_ADMIN", "AMBULANCE_DRIVER", "ENVIRONMENTAL_OFFICER", "DISASTER_MANAGEMENT_OFFICER", "CITY_COMMISSIONER", "SYSTEM_ADMIN"]));
router.get("/admin/departments", auth, allow("SYSTEM_ADMIN"), (_req, res) => success(res, store.departments));
router.get("/admin/audit-logs", auth, allow("SYSTEM_ADMIN"), (_req, res) => success(res, store.auditLogs));
router.get("/admin/system-health", auth, allow("SYSTEM_ADMIN"), (_req, res) => success(res, { api: "healthy", store: "healthy", realtime: "available", demoData: true }));

router.get("/ws", (req, res) => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.write(`event: connected\ndata: ${JSON.stringify({ topics: ["/topic/incidents", "/topic/emergency", "/topic/notifications", "/topic/traffic", "/topic/ambulances"] })}\n\n`);
  const send = (topic: string, data: unknown) => res.write(`event: ${topic}\ndata: ${JSON.stringify(data)}\n\n`);
  const onIncident = (data: unknown) => send("/topic/incidents", data);
  const onEmergency = (data: unknown) => send("/topic/emergency", data);
  const onNotification = (data: unknown) => send("/topic/notifications", data);
  const onAmbulance = (data: unknown) => send("/topic/ambulances", data);
  events.on("incident", onIncident);
  events.on("emergency", onEmergency);
  events.on("notification", onNotification);
  events.on("ambulance", onAmbulance);
  req.on("close", () => {
    events.off("incident", onIncident);
    events.off("emergency", onEmergency);
    events.off("notification", onNotification);
    events.off("ambulance", onAmbulance);
  });
});

function countBy(values: string[]) {
  return values.reduce<Record<string, number>>((counts, value) => ({ ...counts, [value]: (counts[value] ?? 0) + 1 }), {});
}
function categoryCounts() {
  return countBy(store.incidents.map((item) => item.category));
}
function incidentStatistics() {
  return {
    totalIncidents: store.incidents.length,
    activeIncidents: store.incidents.filter((item) => !["RESOLVED", "REJECTED"].includes(item.status)).length,
    criticalIncidents: store.incidents.filter((item) => item.severity === "CRITICAL" && item.status !== "RESOLVED").length,
    resolvedIncidents: store.incidents.filter((item) => item.status === "RESOLVED").length,
    incidentCategories: categoryCounts(),
  };
}
function trafficPrediction() {
  return {
    current: store.traffic.map((item) => ({ zone: item.zone, level: item.congestionLevel })),
    plus15Minutes: "Expect heavier congestion near Avinashi Road",
    plus30Minutes: "Expect moderate congestion across Gandhipuram",
    plus60Minutes: "Traffic likely to normalize",
    demo: true,
  };
}

export default router;