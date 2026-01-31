"""
Web-Orange FastAPI Backend

Main application entry point. Runs on port 9091.
CRITICAL: Do not change the port without explicit user permission.

This server serves both the API and the frontend static files,
so the entire application is accessible on port 9091.
"""

import logging
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse

from config import settings
from api.router import api_router

# Path to frontend build directory
FRONTEND_DIR = Path(__file__).parent.parent / "frontend" / "dist"

# Configure logging
logging.basicConfig(
    level=getattr(logging, settings.LOG_LEVEL),
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s"
)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan handler for startup/shutdown events."""
    logger.info(f"Starting Web-Orange backend on {settings.HOST}:{settings.PORT}")
    yield
    logger.info("Shutting down Web-Orange backend")


app = FastAPI(
    title="Web-Orange API",
    description="Web UI backend for Orange iOS file transfer platform",
    version="1.0.0",
    lifespan=lifespan,
    debug=settings.DEBUG,
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API routes
app.include_router(api_router, prefix="/api")


@app.get("/health")
async def health_check():
    """Health check endpoint."""
    return {"status": "healthy", "port": settings.PORT}


# Serve frontend static files if the build directory exists
if FRONTEND_DIR.exists():
    # Mount static assets (js, css, images)
    app.mount("/assets", StaticFiles(directory=FRONTEND_DIR / "assets"), name="assets")

    @app.get("/{full_path:path}")
    async def serve_frontend(request: Request, full_path: str):
        """Serve frontend SPA - returns index.html for all non-API routes."""
        # Check if requesting a specific file that exists
        file_path = FRONTEND_DIR / full_path
        if file_path.is_file():
            return FileResponse(file_path)
        # Otherwise serve index.html for SPA routing
        return FileResponse(FRONTEND_DIR / "index.html")
else:
    @app.get("/")
    async def frontend_not_built():
        """Inform user to build frontend."""
        return {
            "message": "Frontend not built. Run 'cd frontend && npm run build' first.",
            "api_docs": "/docs",
        }


if __name__ == "__main__":
    import uvicorn

    # CRITICAL: Port 9091 - do not change without permission
    uvicorn.run(
        "main:app",
        host=settings.HOST,
        port=settings.PORT,
        reload=settings.DEBUG,
    )
