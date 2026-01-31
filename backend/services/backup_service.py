"""Backup management service wrapping orange.core.backup."""

import asyncio
import logging
import uuid
from pathlib import Path
from typing import Optional

from config import settings
from schemas.backup import BackupInfo, BackupStatus, TaskInfo

logger = logging.getLogger(__name__)

# In-memory task storage (in production, use Redis or similar)
_tasks: dict[str, dict] = {}


def _format_size(size_bytes: int) -> str:
    """Format bytes as human-readable string."""
    for unit in ['B', 'KB', 'MB', 'GB', 'TB']:
        if size_bytes < 1024:
            return f"{size_bytes:.1f} {unit}"
        size_bytes /= 1024
    return f"{size_bytes:.1f} PB"


class BackupService:
    """Service for managing device backups."""

    def __init__(self):
        self._backup_manager = None

    def _get_backup_manager(self):
        """Lazy-load the backup manager from orange.core."""
        if self._backup_manager is None:
            try:
                from orange.core.backup.manager import BackupManager
                self._backup_manager = BackupManager(
                    backup_dir=settings.BACKUP_DIR
                )
            except ImportError as e:
                logger.warning(f"orange.core not available: {e}")
                self._backup_manager = None
        return self._backup_manager

    def _convert_backup_info(self, orange_backup) -> BackupInfo:
        """Convert orange.core BackupInfo to our schema."""
        size_bytes = getattr(orange_backup, 'size_bytes', None)
        size_human = _format_size(size_bytes) if size_bytes else None

        return BackupInfo(
            backup_id=orange_backup.backup_id,
            device_name=getattr(orange_backup, 'device_name', None),
            device_udid=getattr(orange_backup, 'device_udid', None),
            ios_version=getattr(orange_backup, 'ios_version', None),
            build_version=getattr(orange_backup, 'build_version', None),
            backup_date=getattr(orange_backup, 'backup_date', None),
            is_encrypted=getattr(orange_backup, 'is_encrypted', False),
            is_full=getattr(orange_backup, 'is_full', True),
            size_bytes=size_bytes,
            size_human=size_human,
            path=str(orange_backup.path) if hasattr(orange_backup, 'path') and orange_backup.path else None,
            product_type=getattr(orange_backup, 'product_type', None),
            serial_number=getattr(orange_backup, 'serial_number', None),
        )

    def list_backups(self) -> list[BackupInfo]:
        """List all available backups."""
        manager = self._get_backup_manager()
        if manager is None:
            logger.warning("Backup manager not available, returning empty list")
            return []

        try:
            backups = manager.list_backups()
            return [self._convert_backup_info(b) for b in backups]
        except Exception as e:
            logger.error(f"Failed to list backups: {e}")
            return []

    def get_backup(self, backup_id: str) -> Optional[BackupInfo]:
        """Get a specific backup by ID."""
        manager = self._get_backup_manager()
        if manager is None:
            return None

        try:
            # backup_id is typically the device UDID which is the folder name
            backup_path = manager.backup_dir / backup_id
            if backup_path.exists():
                backup = manager.get_backup_info(backup_path)
                return self._convert_backup_info(backup)
            return None
        except Exception as e:
            logger.error(f"Failed to get backup {backup_id}: {e}")
            return None

    def delete_backup(self, backup_id: str) -> bool:
        """Delete a backup."""
        manager = self._get_backup_manager()
        if manager is None:
            return False

        try:
            backup_path = manager.backup_dir / backup_id
            return manager.delete_backup(backup_path)
        except Exception as e:
            logger.error(f"Failed to delete backup {backup_id}: {e}")
            return False

    async def create_backup(
        self,
        udid: Optional[str] = None,
        full: bool = True,
        encrypted: bool = False,
        password: Optional[str] = None,
    ) -> TaskInfo:
        """Create a new backup. Returns task info for progress tracking."""
        task_id = str(uuid.uuid4())
        _tasks[task_id] = {
            "status": BackupStatus.PENDING,
            "progress": 0.0,
            "message": "Starting backup...",
        }

        # Start backup in background
        asyncio.create_task(
            self._run_backup(task_id, udid, full, encrypted, password)
        )

        return TaskInfo(task_id=task_id)

    async def _run_backup(
        self,
        task_id: str,
        udid: Optional[str],
        full: bool,
        encrypted: bool,
        password: Optional[str],
    ):
        """Run backup operation in background."""
        manager = self._get_backup_manager()
        if manager is None:
            _tasks[task_id] = {
                "status": BackupStatus.FAILED,
                "progress": 0.0,
                "message": "Backup manager not available",
            }
            return

        try:
            _tasks[task_id]["status"] = BackupStatus.IN_PROGRESS

            def progress_callback(progress: float):
                _tasks[task_id]["progress"] = progress
                _tasks[task_id]["message"] = f"Backup progress: {progress:.1f}%"
                # Broadcast progress via WebSocket
                from api.websocket import broadcast_progress
                asyncio.create_task(broadcast_progress(task_id, {
                    "percent": progress,
                    "status": "in_progress",
                }))

            loop = asyncio.get_event_loop()

            def do_backup():
                return manager.create_backup(
                    udid=udid,
                    full=full,
                    progress_callback=progress_callback,
                )

            backup_info = await loop.run_in_executor(None, do_backup)

            _tasks[task_id] = {
                "status": BackupStatus.COMPLETED,
                "progress": 100.0,
                "message": "Backup completed",
                "result": self._convert_backup_info(backup_info).model_dump(),
            }

            # Broadcast completion
            from api.websocket import broadcast_task_complete
            await broadcast_task_complete(task_id, _tasks[task_id])

        except Exception as e:
            logger.error(f"Backup failed: {e}")
            _tasks[task_id] = {
                "status": BackupStatus.FAILED,
                "progress": 0.0,
                "message": str(e),
            }

    async def restore_backup(
        self,
        backup_id: str,
        udid: Optional[str] = None,
        password: Optional[str] = None,
        system: bool = False,
        settings: bool = True,
        reboot: bool = True,
    ) -> TaskInfo:
        """Restore a backup to a device. Returns task info for progress tracking."""
        task_id = str(uuid.uuid4())
        _tasks[task_id] = {
            "status": BackupStatus.PENDING,
            "progress": 0.0,
            "message": "Starting restore...",
        }

        # Start restore in background
        asyncio.create_task(
            self._run_restore(task_id, backup_id, udid, password, system, settings, reboot)
        )

        return TaskInfo(task_id=task_id)

    async def _run_restore(
        self,
        task_id: str,
        backup_id: str,
        udid: Optional[str],
        password: Optional[str],
        system: bool,
        settings_restore: bool,
        reboot: bool,
    ):
        """Run restore operation in background."""
        manager = self._get_backup_manager()
        if manager is None:
            _tasks[task_id] = {
                "status": BackupStatus.FAILED,
                "progress": 0.0,
                "message": "Backup manager not available",
            }
            return

        try:
            _tasks[task_id]["status"] = BackupStatus.IN_PROGRESS
            backup_path = manager.backup_dir / backup_id

            def progress_callback(progress: float):
                _tasks[task_id]["progress"] = progress
                _tasks[task_id]["message"] = f"Restore progress: {progress:.1f}%"
                from api.websocket import broadcast_progress
                asyncio.create_task(broadcast_progress(task_id, {
                    "percent": progress,
                    "status": "in_progress",
                }))

            loop = asyncio.get_event_loop()

            def do_restore():
                return manager.restore_backup(
                    udid=udid,
                    backup_path=backup_path,
                    password=password,
                    system=system,
                    settings=settings_restore,
                    reboot=reboot,
                    progress_callback=progress_callback,
                )

            success = await loop.run_in_executor(None, do_restore)

            if success:
                _tasks[task_id] = {
                    "status": BackupStatus.COMPLETED,
                    "progress": 100.0,
                    "message": "Restore completed",
                }
            else:
                _tasks[task_id] = {
                    "status": BackupStatus.FAILED,
                    "progress": 0.0,
                    "message": "Restore failed",
                }

            from api.websocket import broadcast_task_complete
            await broadcast_task_complete(task_id, _tasks[task_id])

        except Exception as e:
            logger.error(f"Restore failed: {e}")
            _tasks[task_id] = {
                "status": BackupStatus.FAILED,
                "progress": 0.0,
                "message": str(e),
            }


# Global service instance
backup_service = BackupService()
