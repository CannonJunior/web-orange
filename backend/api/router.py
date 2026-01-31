"""API route aggregation."""

from fastapi import APIRouter

from api.devices import router as devices_router
from api.backups import router as backups_router
from api.files import router as files_router
from api.apps import router as apps_router
from api.websocket import router as websocket_router

api_router = APIRouter()

# Include all route modules
api_router.include_router(devices_router, prefix="/devices", tags=["devices"])
api_router.include_router(backups_router, prefix="/backups", tags=["backups"])
api_router.include_router(files_router, prefix="/files", tags=["files"])
api_router.include_router(apps_router, prefix="/apps", tags=["apps"])
api_router.include_router(websocket_router, tags=["websocket"])
