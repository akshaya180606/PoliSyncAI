# PoliSync frontend integration

## Base URL and auth

Use a configurable relative base URL in the browser:

```ts
const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "/api";
```

Call `POST ${API_BASE}/auth/login`, store the returned `accessToken` in the frontend auth layer, and send it on protected calls:

```ts
headers: {
  "Content-Type": "application/json",
  Authorization: `Bearer ${accessToken}`,
}
```

The token payload contains `userId`, `email`, `role`, and `exp`. Use `POST /auth/refresh` before expiry and `POST /auth/logout` when the user signs out.

## Core citizen flow

```ts
const chat = await fetch(`${API_BASE}/ai/chat`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ message: "There is a large pothole near Gandhipuram." }),
});
```

The response includes `suggestedAction: "REPORT_INCIDENT"` and `classification: "ROAD_DAMAGE"`. After the citizen confirms the report:

```ts
await fetch(`${API_BASE}/incidents`, {
  method: "POST",
  headers: authenticatedHeaders,
  body: JSON.stringify({
    title: "Large pothole near Gandhipuram",
    description: "Deep pothole affecting traffic near the bus stand.",
    category: "ROAD_DAMAGE",
    location: { latitude: 11.0168, longitude: 76.9558, address: "Gandhipuram" },
  }),
});
```

The returned incident includes its `incidentCode`, AI analysis, department recommendation, and initial status history. Citizens can call `/incidents/my` and `/notifications` to track progress.

## Operations flow

Department users can list incidents, call `/incidents/{id}/assign`, and transition the report with `/incidents/{id}/status`. The backend automatically appends status history and creates a citizen notification for each status update.

For critical accidents, use `/emergency/{incidentId}/dispatch`. The demo response includes the selected ambulance, destination hospital, and a demo ETA.

## Maps

All coordinates are decimal WGS84 latitude/longitude pairs:

```ts
{ latitude: 11.0168, longitude: 76.9558 }
```

Use `/gis/incidents`, `/gis/hospitals`, `/gis/ambulances`, `/gis/traffic`, and `/gis/environment` as map marker sources. Nearby routes accept `latitude`, `longitude`, and optional `radius` in kilometers.

## Realtime

The preview backend exposes `GET ${API_BASE}/ws` as an SSE stream. It sends events using the topic names:

- `/topic/incidents`
- `/topic/emergency`
- `/topic/notifications`
- `/topic/traffic`
- `/topic/ambulances`

```ts
const stream = new EventSource(`${API_BASE}/ws`);
stream.addEventListener("/topic/notifications", ({ data }) => {
  const notification = JSON.parse(data);
  // Update the notification badge.
});
```

The topic names are intentionally stable for a future STOMP/WebSocket transport.

## Demo data note

Hospitals, ambulances, traffic, environmental readings, coordinates, AI analysis, and response times are clearly marked or documented as demo data. The backend must be treated as the source of truth for the connected prototype, but these values should not be presented as live city infrastructure.