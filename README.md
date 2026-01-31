# Web-Orange

A modern web UI for the Orange iOS file transfer platform. Built with FastAPI backend and React frontend, deployable to iOS via Capacitor.

**Application runs on port 9091** - both the web interface and API are served from this single port.

## Features

- **Device Management**: View connected iOS devices, manage pairing
- **Backup Operations**: Create, restore, and manage device backups
- **File Transfer**: Browse and transfer files by category (photos, music, etc.)
- **App Management**: View installed apps, extract IPAs
- **Real-time Progress**: WebSocket-based progress updates for long operations
- **iOS-style UI**: Modern, iOS-inspired interface with dark mode support

## Quick Start

The easiest way to run Web-Orange:

```bash
./start.sh
```

This script will:
1. Check for and kill any existing processes on port 9091
2. Set up the Python virtual environment
3. Build the frontend (if not already built)
4. Start the server on port 9091

Then open: **http://localhost:9091**

### Start Script Options

```bash
./start.sh           # Normal start
./start.sh --dev     # Development mode with auto-reload
./start.sh --build   # Force rebuild frontend before starting
```

## Architecture

```
web-orange/
├── backend/          # FastAPI Python backend
│   ├── api/          # REST API endpoints
│   ├── schemas/      # Pydantic models
│   └── services/     # orange.core wrappers
├── frontend/         # React + TypeScript + Vite
│   ├── src/
│   │   ├── api/      # API client
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── pages/
│   │   └── store/    # Zustand state management
│   └── dist/         # Built frontend (served by backend)
├── tests/            # Backend (pytest) and frontend (vitest) tests
└── start.sh          # Startup script
```

## Requirements

### Backend
- Python 3.10+
- orange.core package (from /home/junior/src/orange/)

### Frontend
- Node.js 18+
- npm

### iOS Deployment (optional)
- macOS with Xcode
- Apple Developer account

## Manual Setup

If you prefer to run components manually:

### Backend Only

```bash
# Create and activate virtual environment
python3 -m venv venv_linux
source venv_linux/bin/activate

# Install dependencies
pip install -r backend/requirements.txt

# Run server
cd backend
uvicorn main:app --host 127.0.0.1 --port 9091
```

### Build Frontend

```bash
cd frontend
npm install
npm run build
```

The built frontend is automatically served by the backend on port 9091.

### Frontend Development (Standalone)

For frontend development with hot reload:

```bash
# Terminal 1: Start backend
cd backend && uvicorn main:app --port 9091 --reload

# Terminal 2: Start Vite dev server
cd frontend && npm run dev
```

Access via http://localhost:5173 (proxies API requests to backend).

## API Documentation

Access the auto-generated API docs at:
- Swagger UI: http://localhost:9091/docs
- ReDoc: http://localhost:9091/redoc

## Testing

### Backend tests
```bash
source venv_linux/bin/activate
pytest tests/backend/
```

### Frontend tests
```bash
cd frontend
npm test
```

## iOS Deployment (Capacitor)

### Build for iOS

```bash
cd frontend

# Build the web app
npm run build

# Sync with Capacitor
npx cap sync ios

# Open in Xcode
npx cap open ios
```

### Run on iOS Simulator

```bash
npx cap run ios
```

## Configuration

### Environment Variables (.env)

| Variable | Default | Description |
|----------|---------|-------------|
| HOST | 127.0.0.1 | Server bind address |
| PORT | 9091 | Server port (DO NOT CHANGE) |
| ORANGE_CORE_PATH | - | Path to orange package |
| BACKUP_DIR | - | Custom backup directory |
| LOG_LEVEL | INFO | Logging level |
| DEBUG | false | Enable debug mode |
| CORS_ORIGINS | localhost:9091 | Allowed CORS origins |

## Technology Stack

- **Backend**: FastAPI, Pydantic, python-dotenv
- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS
- **State**: Zustand
- **Real-time**: WebSocket
- **iOS**: Capacitor
- **Testing**: pytest, Vitest, React Testing Library

## Troubleshooting

### Port 9091 already in use

The start.sh script automatically handles this, but you can manually check:

```bash
# Find process on port 9091
lsof -i :9091

# Kill specific process
kill <PID>
```

### Frontend not loading

Ensure the frontend is built:

```bash
cd frontend && npm run build
```

Or use `./start.sh --build` to force a rebuild.

## License

MIT
