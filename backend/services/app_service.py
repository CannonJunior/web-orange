"""App management service wrapping orange.core.apps."""

import asyncio
import logging
import uuid
from pathlib import Path
from typing import Optional

from schemas.app import AppInfo, AppType, TaskInfo

logger = logging.getLogger(__name__)

# In-memory task storage
_tasks: dict[str, dict] = {}


def _format_size(size_bytes: Optional[int]) -> Optional[str]:
    """Format bytes as human-readable string."""
    if size_bytes is None:
        return None
    for unit in ['B', 'KB', 'MB', 'GB', 'TB']:
        if size_bytes < 1024:
            return f"{size_bytes:.1f} {unit}"
        size_bytes /= 1024
    return f"{size_bytes:.1f} PB"


class AppService:
    """Service for app management operations."""

    def __init__(self):
        self._app_managers: dict[str, any] = {}

    def _get_app_manager(self, udid: str):
        """Get or create an app manager for a device."""
        if udid not in self._app_managers:
            try:
                from orange.core.apps.manager import AppManager
                self._app_managers[udid] = AppManager(udid=udid)
            except ImportError as e:
                logger.warning(f"orange.core not available: {e}")
                return None
        return self._app_managers[udid]

    def _convert_app_type(self, orange_type) -> AppType:
        """Convert orange.core AppType to our schema."""
        type_str = str(orange_type).lower()
        if 'system' in type_str:
            return AppType.SYSTEM
        elif 'hidden' in type_str:
            return AppType.HIDDEN
        elif 'any' in type_str:
            return AppType.ANY
        return AppType.USER

    def _convert_app_info(self, orange_app) -> AppInfo:
        """Convert orange.core AppInfo to our schema."""
        size = getattr(orange_app, 'size', None)
        data_size = getattr(orange_app, 'data_size', None)
        total_size = getattr(orange_app, 'total_size', None)

        return AppInfo(
            bundle_id=orange_app.bundle_id,
            name=orange_app.name,
            version=getattr(orange_app, 'version', None),
            short_version=getattr(orange_app, 'short_version', None),
            app_type=self._convert_app_type(getattr(orange_app, 'app_type', 'user')),
            path=getattr(orange_app, 'path', None),
            container_path=getattr(orange_app, 'container_path', None),
            size=size,
            size_human=_format_size(size),
            data_size=data_size,
            data_size_human=_format_size(data_size),
            total_size=total_size,
            total_size_human=_format_size(total_size),
            is_sideloaded=getattr(orange_app, 'is_sideloaded', False),
            is_extractable=getattr(orange_app, 'is_extractable', True),
            min_os_version=getattr(orange_app, 'min_os_version', None),
            executable_name=getattr(orange_app, 'executable_name', None),
        )

    def _parse_app_type(self, app_type_str: str) -> any:
        """Parse app type string to orange.core AppType."""
        try:
            from orange.core.apps.models import AppType as OrangeAppType
            mapping = {
                'user': OrangeAppType.USER,
                'system': OrangeAppType.SYSTEM,
                'hidden': OrangeAppType.HIDDEN,
                'any': OrangeAppType.ANY,
            }
            return mapping.get(app_type_str.lower(), OrangeAppType.USER)
        except ImportError:
            return app_type_str

    def list_apps(
        self,
        udid: str,
        app_type: str = "user",
        calculate_sizes: bool = True,
    ) -> list[AppInfo]:
        """List installed apps on a device."""
        manager = self._get_app_manager(udid)
        if manager is None:
            return []

        try:
            orange_type = self._parse_app_type(app_type)
            apps = manager.list_apps(
                app_type=orange_type,
                calculate_sizes=calculate_sizes,
            )
            return [self._convert_app_info(a) for a in apps]
        except Exception as e:
            logger.error(f"Failed to list apps: {e}")
            return []

    def search_apps(self, udid: str, query: str) -> list[AppInfo]:
        """Search apps by name or bundle ID."""
        manager = self._get_app_manager(udid)
        if manager is None:
            return []

        try:
            apps = manager.search_apps(query=query)
            return [self._convert_app_info(a) for a in apps]
        except Exception as e:
            logger.error(f"Failed to search apps: {e}")
            return []

    def get_app(self, udid: str, bundle_id: str) -> Optional[AppInfo]:
        """Get details for a specific app."""
        manager = self._get_app_manager(udid)
        if manager is None:
            return None

        try:
            app = manager.get_app(bundle_id=bundle_id)
            if app:
                return self._convert_app_info(app)
            return None
        except Exception as e:
            logger.error(f"Failed to get app {bundle_id}: {e}")
            return None

    async def extract_ipa(
        self,
        udid: str,
        bundle_id: str,
        output_path: Optional[str] = None,
    ) -> TaskInfo:
        """Extract an IPA file from an app. Returns task info for progress tracking."""
        task_id = str(uuid.uuid4())
        _tasks[task_id] = {
            "status": "pending",
            "progress": 0.0,
            "message": f"Starting extraction of {bundle_id}...",
        }

        asyncio.create_task(
            self._run_extract(task_id, udid, bundle_id, output_path)
        )

        return TaskInfo(task_id=task_id)

    async def _run_extract(
        self,
        task_id: str,
        udid: str,
        bundle_id: str,
        output_path: Optional[str],
    ):
        """Run IPA extraction in background."""
        manager = self._get_app_manager(udid)
        if manager is None:
            _tasks[task_id] = {
                "status": "failed",
                "progress": 0.0,
                "message": "App manager not available",
            }
            return

        try:
            _tasks[task_id]["status"] = "in_progress"

            def progress_callback(current: int, total: int):
                percent = (current / total * 100) if total > 0 else 0
                _tasks[task_id]["progress"] = percent
                _tasks[task_id]["message"] = f"Extracting: {percent:.1f}%"
                from api.websocket import broadcast_progress
                asyncio.create_task(broadcast_progress(task_id, {
                    "percent": percent,
                    "current": current,
                    "total": total,
                }))

            loop = asyncio.get_event_loop()
            dest_path = Path(output_path) if output_path else Path.cwd()

            def do_extract():
                return manager.extract_ipa(
                    bundle_id=bundle_id,
                    output_path=dest_path,
                    progress_callback=progress_callback,
                )

            ipa_path = await loop.run_in_executor(None, do_extract)

            _tasks[task_id] = {
                "status": "completed",
                "progress": 100.0,
                "message": "Extraction completed",
                "result": {"ipa_path": str(ipa_path)},
            }

            from api.websocket import broadcast_task_complete
            await broadcast_task_complete(task_id, _tasks[task_id])

        except Exception as e:
            logger.error(f"IPA extraction failed: {e}")
            _tasks[task_id] = {
                "status": "failed",
                "progress": 0.0,
                "message": str(e),
            }


# Global service instance
app_service = AppService()
