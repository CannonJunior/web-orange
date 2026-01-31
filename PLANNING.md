# Web-Orange Architecture & Planning

## Overview

Web-Orange is a web UI for the Orange iOS file transfer platform. It provides a modern, iOS-style interface for managing iOS devices, backups, file transfers, and app extraction.

## Technology Stack

| Layer | Technology | Rationale |
|-------|------------|-----------|
| Backend | FastAPI (Python 3.10+) | Async support, automatic OpenAPI docs, Python ecosystem compatibility with orange.core |
| Frontend | React 18 + TypeScript + Vite | Modern tooling, type safety, fast HMR |
| Styling | Tailwind CSS + Headless UI | Utility-first CSS, accessible components |
| State | Zustand | Minimal boilerplate, TypeScript-first |
| Real-time | WebSocket | Native browser support, bidirectional communication |
| iOS Deploy | Capacitor | Web-to-native bridge, App Store deployment |

## Architecture Decisions

### AD-001: Service Layer Pattern
**Decision:** Backend uses a service layer that wraps orange.core modules.
**Rationale:** Decouples API endpoints from core logic, enables easier testing with mocks.

### AD-002: WebSocket for Progress
**Decision:** Use WebSocket for real-time progress updates instead of polling.
**Rationale:** Efficient for long-running operations (backups, transfers), reduces server load.

### AD-003: Zustand over Redux
**Decision:** Use Zustand for state management.
**Rationale:** Simpler API, less boilerplate, sufficient for this application's complexity.

### AD-004: Category-Based File Access
**Decision:** Primary file access is category-based (photos, music, etc.) rather than raw filesystem.
**Rationale:** Matches orange.core's DataCategory abstraction, provides better UX.

## Project Structure

```
web-orange/
├── backend/                    # FastAPI backend
│   ├── main.py                 # App entry, port 9091
│   ├── config.py               # python-dotenv configuration
│   ├── api/
│   │   ├── __init__.py
│   │   ├── router.py           # Route aggregation
│   │   ├── devices.py          # /api/devices endpoints
│   │   ├── backups.py          # /api/backups endpoints
│   │   ├── files.py            # /api/files endpoints
│   │   ├── apps.py             # /api/apps endpoints
│   │   └── websocket.py        # WebSocket handler
│   ├── schemas/                # Pydantic models
│   │   ├── __init__.py
│   │   ├── device.py
│   │   ├── backup.py
│   │   ├── file.py
│   │   └── app.py
│   └── services/               # orange.core wrappers
│       ├── __init__.py
│       ├── device_service.py
│       ├── backup_service.py
│       ├── file_service.py
│       └── app_service.py
│
├── frontend/                   # React + Capacitor
│   ├── src/
│   │   ├── api/                # API client
│   │   ├── hooks/              # Custom hooks
│   │   ├── store/              # Zustand stores
│   │   ├── components/
│   │   │   ├── common/         # Button, Modal, etc.
│   │   │   ├── layout/         # AppShell, TabBar
│   │   │   ├── devices/
│   │   │   ├── backups/
│   │   │   ├── files/
│   │   │   └── apps/
│   │   └── pages/
│   └── ios/                    # Capacitor iOS project
│
└── tests/
    ├── backend/                # pytest
    └── frontend/               # Vitest
```

## Naming Conventions

### Python (Backend)
- Files: `snake_case.py`
- Classes: `PascalCase`
- Functions/variables: `snake_case`
- Constants: `UPPER_SNAKE_CASE`

### TypeScript (Frontend)
- Files: `PascalCase.tsx` for components, `camelCase.ts` for utilities
- Components: `PascalCase`
- Functions/variables: `camelCase`
- Types/Interfaces: `PascalCase`
- Constants: `UPPER_SNAKE_CASE`

## API Design

### Base URL
- Development: `http://localhost:9091/api`
- Production: `/api` (same-origin)

### Response Format
All API responses follow this structure:
```json
{
  "success": true,
  "data": { ... },
  "error": null
}
```

Error responses:
```json
{
  "success": false,
  "data": null,
  "error": {
    "code": "DEVICE_NOT_FOUND",
    "message": "Device with UDID xxx not found"
  }
}
```

### WebSocket Events
```typescript
// Client -> Server
{ type: "subscribe", channel: "device_events" }
{ type: "subscribe", channel: "task_progress", task_id: "..." }

// Server -> Client
{ type: "device_connected", data: { udid: "...", name: "..." } }
{ type: "device_disconnected", data: { udid: "..." } }
{ type: "progress", task_id: "...", data: { percent: 50, status: "..." } }
{ type: "task_complete", task_id: "...", data: { ... } }
```

## Port Configuration

**CRITICAL: Port 9091 is the designated port for this application.**

- Backend FastAPI: `http://localhost:9091`
- Frontend dev server: `http://localhost:5173` (proxies /api to 9091)
- Production: Single origin on port 9091 serving static frontend

## Security Considerations

1. **Local-only by default:** Backend binds to localhost only
2. **CORS:** Configured for development (localhost origins)
3. **No auth required:** Assumes trusted local network
4. **File access:** Restricted to device categories, no arbitrary filesystem access

## Testing Strategy

Per CLAUDE.md requirements, each feature needs 3 tests:
1. **Expected case:** Happy path with valid inputs
2. **Edge case:** Empty data, boundaries, unusual but valid inputs
3. **Failure case:** Invalid inputs, not found, connection errors

Backend tests use pytest with mocked pymobiledevice3/orange.core.
Frontend tests use Vitest + React Testing Library.
