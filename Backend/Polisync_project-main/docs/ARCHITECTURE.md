# PoliSync architecture

## Runtime

The backend is an Express 5 service mounted at `/api`. The route layer is split by domain in `src/routes/polisync.ts`, while core types, demo data, persistence, mock classification, notification events, and token helpers live in `src/lib/polisync.ts`.

The API keeps the business flow independent from external providers:

- `analyzeIncident()` is the current demo AI adapter.
- `chat()` is the current demo companion adapter.
- `distanceKm()` provides the spatial lookup seam for a future PostGIS service.
- The traffic and environment collections are seeded providers that can later be replaced by integrations.
- `events` emits incident, emergency, notification, and ambulance updates.

## Persistence

For the two-week hackathon MVP, data is persisted to `artifacts/api-server/data/polisync.json` (or `POLISYNC_DATA_FILE`). This keeps the API runnable without requiring a migration step or external API key. The store includes seed data for Coimbatore locations such as Gandhipuram, RS Puram, Ukkadam, Saibaba Colony, and Avinashi Road.

The domain structures intentionally mirror the requested relational model: users, departments, incidents, status history, notifications, hospitals, ambulances, traffic, environmental readings, and audit logs. Moving these collections to PostgreSQL/PostGIS later should not change the route contract.

## Security

- Login issues an HMAC-signed JWT containing `userId`, `email`, `role`, and expiry.
- Passwords are salted scrypt hashes; plaintext passwords are never persisted.
- Routes requiring identity use `Authorization: Bearer <token>`.
- Administrative and assignment actions use role checks.
- CORS origins are configurable with `CORS_ALLOWED_ORIGINS`.

## Realtime

`GET /api/ws` is an SSE-compatible event stream for the preview runtime. It announces the same topic names intended for the future STOMP transport:

- `/topic/incidents`
- `/topic/emergency`
- `/topic/notifications`
- `/topic/traffic`
- `/topic/ambulances`

The event stream exists because the MVP must run without adding an external broker. A production STOMP/WebSocket adapter can subscribe to the same domain events.