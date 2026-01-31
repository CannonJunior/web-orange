"""Service layer for Web-Orange backend.

These services wrap orange.core modules to provide a clean interface
for the API layer.
"""

from services.device_service import device_service
from services.backup_service import backup_service
from services.file_service import file_service
from services.app_service import app_service

__all__ = [
    "device_service",
    "backup_service",
    "file_service",
    "app_service",
]
