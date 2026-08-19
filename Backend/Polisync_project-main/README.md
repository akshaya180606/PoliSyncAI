# PoliSync AI Backend

PoliSync is an AI-assisted urban operations API for Coimbatore demo workflows. It connects citizen reports with municipal, emergency, police, traffic, hospital, ambulance, environmental, notification, and analytics services through one REST API.

This workspace implements the backend contract in the existing Replit TypeScript/Express service so it can run directly in the provided environment. The current MVP uses a small persisted JSON demo store and adapter-shaped mock services; it does not claim to be connected to live government, GPS, traffic, weather, or AI infrastructure.

## MVP workflow

1. Configure `POLISYNC_DEMO_PASSWORD` and log in as `citizen@polisync.ai`.
2. Send a message to `POST /api/ai/chat`, such as `There is a large pothole near Gandhipuram.`
3. Confirm the classification with `POST /api/ai/analyze-incident`.
4. Create the report with `POST /api/incidents`.
5. Move it through `ASSIGNED`, `IN_PROGRESS`, and `RESOLVED` with the incident status endpoint.
6. Read the citizen notification from `GET /api/notifications`.

Accident reports can be dispatched through `POST /api/emergency/{incidentId}/dispatch`; the mock workflow selects the nearest available demo ambulance and emergency hospital.

## Run locally

```bash
cp .env.example .env
pnpm install
pnpm --filter @workspace/api-server run dev
```

The API is available at `http://localhost:8080/api` in a direct local run, and through the Replit preview proxy at `/api`.

Useful checks:

```bash
curl http://localhost:8080/api/health
pnpm --filter @workspace/api-server run typecheck
pnpm --filter @workspace/api-server run build
```

## Demo accounts

All seeded accounts use the development-only password supplied through `POLISYNC_DEMO_PASSWORD`. If the variable is omitted, a random password is generated at startup and printed nowhere; set it explicitly for local demo access.

| Email | Role |
| --- | --- |
| citizen@polisync.ai | Citizen |
| police@polisync.ai | Police officer |
| traffic@polisync.ai | Traffic officer |
| municipal@polisync.ai | Municipal officer |
| commissioner@polisync.ai | City commissioner |
| admin@polisync.ai | System administrator |

Passwords are stored as salted scrypt hashes in the demo store. Set a strong `JWT_SECRET` and replace the demo credentials before using anything outside a local demo.

## Configuration

| Variable | Purpose |
| --- | --- |
| `PORT` | HTTP port injected by the Replit workflow |
| `JWT_SECRET` | HMAC signing secret for access tokens |
| `SESSION_SECRET` | Fallback signing secret for this preview |
| `CORS_ALLOWED_ORIGINS` | Comma-separated frontend origins, or `*` for local development |
| `POLISYNC_DEMO_PASSWORD` | Local-only bootstrap password for seeded demo accounts |
| `POLISYNC_DATA_FILE` | Optional persisted data file location |

## API documentation

- [Frontend integration guide](docs/FRONTEND_INTEGRATION.md)
- [API reference](docs/API_REFERENCE.md)
- [Architecture](docs/ARCHITECTURE.md)

The health endpoint is `GET /api/healthz` (simple health check) or `GET /api/health` (PoliSync status payload).