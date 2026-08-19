# PoliSync API reference

Base URL: `/api`

Every response uses:

```json
{
  "success": true,
  "message": "Request completed successfully",
  "data": {},
  "timestamp": "2026-08-11T08:30:00.000Z"
}
```

Errors use the same envelope with `success: false`, `errorCode`, and a safe message.

## Authentication

```http
POST /auth/login
Content-Type: application/json

{"email":"citizen@polisync.ai","password":"<configured-demo-password>"}
```

```http
POST /auth/register
Content-Type: application/json

{"name":"Asha Raman","email":"asha@example.com","password":"six-or-more"}
```

`POST /auth/refresh`, `POST /auth/logout`, and `GET /users/profile` accept a Bearer token.

## AI

- `POST /ai/chat` with `{ "message": "There is a pothole near Gandhipuram" }`
- `POST /ai/analyze-incident` with `{ "title", "description", "category?", "location?" }`

The returned analysis includes `classification`, `confidence`, `severity`, `recommendedDepartment`, `reason`, `recommendedAction`, and `demo: true`.

## Incidents

Authenticated endpoints:

- `POST /incidents`
- `GET /incidents`
- `GET /incidents/{id}`
- `GET /incidents/my`
- `GET /incidents/active`
- `GET /incidents/critical`
- `GET /incidents/statistics`
- `GET /incidents/department/{departmentId}`
- `PUT /incidents/{id}`
- `PATCH /incidents/{id}/status` with `{ "status": "IN_PROGRESS", "comment": "Crew dispatched" }`
- `PATCH /incidents/{id}/assign` with `{ "departmentId": "dept-municipal", "officerId": "USR-004" }`
- `DELETE /incidents/{id}` (system administrator)

Create body:

```json
{
  "title": "Large pothole near Gandhipuram",
  "description": "Deep pothole affecting traffic near the bus stand.",
  "category": "ROAD_DAMAGE",
  "location": {
    "latitude": 11.0168,
    "longitude": 76.9558,
    "address": "Gandhipuram bus stand"
  }
}
```

List query parameters include `search`, `category`, `severity`, `status`, `departmentId`, `mine`, `page`, `limit`, and `sort=oldest`.

## City operations

- GIS: `GET /gis/incidents`, `/gis/hospitals`, `/gis/ambulances`, `/gis/traffic`, `/gis/environment`
- Nearby: `GET /gis/nearby/hospitals?latitude=11.0168&longitude=76.9558&radius=25`
- Hospitals: `GET /hospitals`, `/hospitals/{id}`, `/hospitals/nearby`
- Ambulances: `GET /ambulances`, `/ambulances/available`, `/ambulances/{id}`
- Emergency: `GET /emergency/dashboard`, `GET /emergency/active`, `POST /emergency/{incidentId}/dispatch`
- Traffic: `GET /traffic`, `/traffic/prediction`, `/traffic/alternate-route`
- Environment: `GET /environment`, `/environment/aqi`, `/environment/flood-risk`, `/environment/alerts`

All seeded traffic, environment, ambulance, and hospital records are demo records.

## Notifications and analytics

- `GET /notifications`
- `PATCH /notifications/{id}/read`
- `PATCH /notifications/read-all`
- `DELETE /notifications/{id}`
- `GET /analytics/dashboard`
- `GET /analytics/incidents`
- `GET /analytics/response-time`
- `GET /analytics/departments`
- `GET /analytics/traffic`
- `GET /analytics/environment`

## Admin

System administrators can use `/admin/users`, `/admin/roles`, `/admin/departments`, `/admin/audit-logs`, and `/admin/system-health`. City commissioners receive city-wide monitoring access through the operational endpoints but cannot change system users.

## Realtime client example

```ts
const stream = new EventSource(`${API_BASE}/ws`);
stream.addEventListener("/topic/incidents", (event) => {
  const incident = JSON.parse(event.data);
  // Refresh the incident list or detail view.
});
```