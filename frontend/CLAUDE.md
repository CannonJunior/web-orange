# Frontend Module

## Critical Configuration
- **Port 9091**: The entire application (frontend + backend) runs on port 9091
- **Production**: Built frontend is served by the backend from `dist/` directory
- **Development**: Use Vite dev server on port 5173 (proxies API to backend on 9091)
- **Node.js**: Use Node 18+ for development

## Structure
- `src/api/` - API client functions
- `src/hooks/` - Custom React hooks
- `src/store/` - Zustand state stores
- `src/components/` - React components
- `src/pages/` - Page components
- `dist/` - Built frontend (served by backend)

## Running (Production)
From project root:
```bash
./start.sh
```
Access at http://localhost:9091

## Running (Development with Hot Reload)
```bash
# Terminal 1: Start backend
cd backend && uvicorn main:app --port 9091 --reload

# Terminal 2: Start Vite dev server
cd frontend && npm run dev
```
Access at http://localhost:5173 (proxies to backend)

## Building
```bash
npm run build
```
Output goes to `dist/` and is served by backend on port 9091.

## Testing
```bash
npm test
```

## Capacitor (iOS)
```bash
npm run build
npx cap sync
npx cap run ios  # Requires macOS with Xcode
```
