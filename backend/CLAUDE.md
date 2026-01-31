# Backend Module

## Critical Configuration
- **Port 9091**: This backend MUST run on port 9091. Never change without explicit user permission.
- **Serves Frontend**: The backend serves the built frontend from `../frontend/dist/`
- **Virtual Environment**: Use `venv_linux` for all Python commands.

## Structure
- `main.py` - FastAPI application entry point (serves API + frontend)
- `config.py` - Configuration via python-dotenv
- `api/` - API route handlers
- `schemas/` - Pydantic models
- `services/` - Wrappers for orange.core modules

## Running (Recommended)
From project root:
```bash
./start.sh
```

## Running (Manual)
```bash
cd backend
source ../venv_linux/bin/activate
uvicorn main:app --host 127.0.0.1 --port 9091 --reload
```

Note: The frontend must be built first (`cd frontend && npm run build`) for the web UI to work.

## Testing
```bash
source ../venv_linux/bin/activate
pytest ../tests/backend/
```

## API Endpoints
- `/api/devices` - Device management
- `/api/backups` - Backup operations
- `/api/files` - File transfer
- `/api/apps` - App management
- `/ws` - WebSocket for real-time updates
- `/health` - Health check
- `/*` - Frontend static files (when built)
