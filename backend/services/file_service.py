"""File transfer service wrapping orange.core.transfer."""

import asyncio
import logging
import uuid
from pathlib import Path
from typing import Optional

from schemas.file import FileInfo, DataCategory, AccessMethod, TaskInfo

logger = logging.getLogger(__name__)

# In-memory task storage
_tasks: dict[str, dict] = {}


def _format_size(size_bytes: int) -> str:
    """Format bytes as human-readable string."""
    for unit in ['B', 'KB', 'MB', 'GB', 'TB']:
        if size_bytes < 1024:
            return f"{size_bytes:.1f} {unit}"
        size_bytes /= 1024
    return f"{size_bytes:.1f} PB"


# Default categories when orange.core is not available
DEFAULT_CATEGORIES = [
    DataCategory(
        id="photos",
        name="Photos",
        description="Camera Roll and photo library",
        access_method=AccessMethod.AFC,
        icon="photo",
    ),
    DataCategory(
        id="downloads",
        name="Downloads",
        description="Downloaded files",
        access_method=AccessMethod.AFC,
        icon="download",
    ),
    DataCategory(
        id="books",
        name="Books",
        description="iBooks and PDFs",
        access_method=AccessMethod.AFC,
        icon="book",
    ),
    DataCategory(
        id="recordings",
        name="Voice Memos",
        description="Voice recordings",
        access_method=AccessMethod.AFC,
        icon="microphone",
    ),
    DataCategory(
        id="music",
        name="Music",
        description="Music files",
        access_method=AccessMethod.AFC,
        icon="music",
    ),
    DataCategory(
        id="podcasts",
        name="Podcasts",
        description="Podcast episodes",
        access_method=AccessMethod.AFC,
        icon="podcast",
    ),
]


class FileService:
    """Service for file transfer operations."""

    def __init__(self):
        self._file_managers: dict[str, any] = {}

    def _get_file_manager(self, udid: str):
        """Get or create a file manager for a device."""
        if udid not in self._file_managers:
            try:
                from orange.core.transfer.manager import FileManager
                self._file_managers[udid] = FileManager(udid=udid)
            except ImportError as e:
                logger.warning(f"orange.core not available: {e}")
                return None
        return self._file_managers[udid]

    def _convert_file_info(self, orange_file) -> FileInfo:
        """Convert orange.core FileInfo to our schema."""
        size = getattr(orange_file, 'size', 0)
        return FileInfo(
            name=orange_file.name,
            path=orange_file.path,
            size=size,
            size_human=_format_size(size) if size else None,
            is_directory=getattr(orange_file, 'is_directory', False),
            modified_time=getattr(orange_file, 'modified_time', None),
            created_time=getattr(orange_file, 'created_time', None),
            permissions=getattr(orange_file, 'permissions', None),
        )

    def list_categories(self) -> list[DataCategory]:
        """List available data categories."""
        try:
            from orange.core.transfer.categories import CATEGORIES

            categories = []
            for cat in CATEGORIES.values():
                access_method = AccessMethod.AFC
                if hasattr(cat, 'access_method'):
                    method_str = str(cat.access_method).lower()
                    if 'backup' in method_str:
                        access_method = AccessMethod.BACKUP
                    elif 'service' in method_str:
                        access_method = AccessMethod.SERVICE

                categories.append(DataCategory(
                    id=cat.id,
                    name=cat.name,
                    description=getattr(cat, 'description', None),
                    access_method=access_method,
                ))
            return categories

        except ImportError:
            logger.warning("orange.core not available, returning default categories")
            return DEFAULT_CATEGORIES

    def browse(
        self,
        udid: str,
        category_id: str,
        path: Optional[str] = None,
    ) -> list[FileInfo]:
        """Browse files in a category directory."""
        manager = self._get_file_manager(udid)
        if manager is None:
            return []

        try:
            files = list(manager.list_category_files(category_id))
            return [self._convert_file_info(f) for f in files]
        except Exception as e:
            logger.error(f"Failed to browse files: {e}")
            return []

    async def pull(
        self,
        udid: str,
        remote_paths: list[str],
        local_path: str,
    ) -> TaskInfo:
        """Download files from device. Returns task info for progress tracking."""
        task_id = str(uuid.uuid4())
        _tasks[task_id] = {
            "status": "pending",
            "progress": 0.0,
            "message": "Starting download...",
        }

        asyncio.create_task(
            self._run_pull(task_id, udid, remote_paths, local_path)
        )

        return TaskInfo(task_id=task_id)

    async def _run_pull(
        self,
        task_id: str,
        udid: str,
        remote_paths: list[str],
        local_path: str,
    ):
        """Run pull operation in background."""
        manager = self._get_file_manager(udid)
        if manager is None:
            _tasks[task_id] = {
                "status": "failed",
                "progress": 0.0,
                "message": "File manager not available",
            }
            return

        try:
            _tasks[task_id]["status"] = "in_progress"

            def progress_callback(progress):
                percent = progress.percentage if hasattr(progress, 'percentage') else 0
                _tasks[task_id]["progress"] = percent
                _tasks[task_id]["message"] = f"Downloading: {getattr(progress, 'current_file', '')}"
                from api.websocket import broadcast_progress
                asyncio.create_task(broadcast_progress(task_id, {
                    "percent": percent,
                    "current_file": getattr(progress, 'current_file', ''),
                    "completed_files": getattr(progress, 'completed_files', 0),
                    "total_files": getattr(progress, 'total_files', 0),
                }))

            loop = asyncio.get_event_loop()

            for remote_path in remote_paths:
                def do_pull():
                    return manager.pull(
                        remote_path=remote_path,
                        local_path=Path(local_path),
                        progress_callback=progress_callback,
                    )
                await loop.run_in_executor(None, do_pull)

            _tasks[task_id] = {
                "status": "completed",
                "progress": 100.0,
                "message": "Download completed",
            }

            from api.websocket import broadcast_task_complete
            await broadcast_task_complete(task_id, _tasks[task_id])

        except Exception as e:
            logger.error(f"Pull failed: {e}")
            _tasks[task_id] = {
                "status": "failed",
                "progress": 0.0,
                "message": str(e),
            }

    async def push(
        self,
        udid: str,
        local_paths: list[str],
        remote_path: str,
    ) -> TaskInfo:
        """Upload files to device. Returns task info for progress tracking."""
        task_id = str(uuid.uuid4())
        _tasks[task_id] = {
            "status": "pending",
            "progress": 0.0,
            "message": "Starting upload...",
        }

        asyncio.create_task(
            self._run_push(task_id, udid, local_paths, remote_path)
        )

        return TaskInfo(task_id=task_id)

    async def _run_push(
        self,
        task_id: str,
        udid: str,
        local_paths: list[str],
        remote_path: str,
    ):
        """Run push operation in background."""
        manager = self._get_file_manager(udid)
        if manager is None:
            _tasks[task_id] = {
                "status": "failed",
                "progress": 0.0,
                "message": "File manager not available",
            }
            return

        try:
            _tasks[task_id]["status"] = "in_progress"

            def progress_callback(progress):
                percent = progress.percentage if hasattr(progress, 'percentage') else 0
                _tasks[task_id]["progress"] = percent
                _tasks[task_id]["message"] = f"Uploading: {getattr(progress, 'current_file', '')}"
                from api.websocket import broadcast_progress
                asyncio.create_task(broadcast_progress(task_id, {
                    "percent": percent,
                    "current_file": getattr(progress, 'current_file', ''),
                    "completed_files": getattr(progress, 'completed_files', 0),
                    "total_files": getattr(progress, 'total_files', 0),
                }))

            loop = asyncio.get_event_loop()

            for local_path in local_paths:
                def do_push():
                    return manager.push(
                        local_path=Path(local_path),
                        remote_path=remote_path,
                        progress_callback=progress_callback,
                    )
                await loop.run_in_executor(None, do_push)

            _tasks[task_id] = {
                "status": "completed",
                "progress": 100.0,
                "message": "Upload completed",
            }

            from api.websocket import broadcast_task_complete
            await broadcast_task_complete(task_id, _tasks[task_id])

        except Exception as e:
            logger.error(f"Push failed: {e}")
            _tasks[task_id] = {
                "status": "failed",
                "progress": 0.0,
                "message": str(e),
            }

    async def pull_category(
        self,
        udid: str,
        category_id: str,
        local_path: str,
    ) -> TaskInfo:
        """Download all files in a category. Returns task info for progress tracking."""
        task_id = str(uuid.uuid4())
        _tasks[task_id] = {
            "status": "pending",
            "progress": 0.0,
            "message": f"Starting {category_id} download...",
        }

        asyncio.create_task(
            self._run_pull_category(task_id, udid, category_id, local_path)
        )

        return TaskInfo(task_id=task_id)

    async def _run_pull_category(
        self,
        task_id: str,
        udid: str,
        category_id: str,
        local_path: str,
    ):
        """Run category pull operation in background."""
        manager = self._get_file_manager(udid)
        if manager is None:
            _tasks[task_id] = {
                "status": "failed",
                "progress": 0.0,
                "message": "File manager not available",
            }
            return

        try:
            _tasks[task_id]["status"] = "in_progress"

            def progress_callback(progress):
                percent = progress.percentage if hasattr(progress, 'percentage') else 0
                _tasks[task_id]["progress"] = percent
                _tasks[task_id]["message"] = f"Downloading: {getattr(progress, 'current_file', '')}"
                from api.websocket import broadcast_progress
                asyncio.create_task(broadcast_progress(task_id, {
                    "percent": percent,
                    "current_file": getattr(progress, 'current_file', ''),
                    "completed_files": getattr(progress, 'completed_files', 0),
                    "total_files": getattr(progress, 'total_files', 0),
                }))

            loop = asyncio.get_event_loop()

            def do_pull_category():
                return manager.pull_category(
                    category_id=category_id,
                    local_path=Path(local_path),
                    progress_callback=progress_callback,
                )

            await loop.run_in_executor(None, do_pull_category)

            _tasks[task_id] = {
                "status": "completed",
                "progress": 100.0,
                "message": f"{category_id} download completed",
            }

            from api.websocket import broadcast_task_complete
            await broadcast_task_complete(task_id, _tasks[task_id])

        except Exception as e:
            logger.error(f"Category pull failed: {e}")
            _tasks[task_id] = {
                "status": "failed",
                "progress": 0.0,
                "message": str(e),
            }


# Global service instance
file_service = FileService()
