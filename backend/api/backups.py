"""Backup management API endpoints."""

from fastapi import APIRouter, HTTPException

from schemas.backup import (
    BackupListResponse,
    BackupResponse,
    BackupCreateRequest,
    BackupCreateResponse,
    BackupRestoreRequest,
    BackupRestoreResponse,
)
from services.backup_service import backup_service

router = APIRouter()


@router.get("/", response_model=BackupListResponse)
async def list_backups():
    """List all available backups."""
    backups = backup_service.list_backups()
    return BackupListResponse(success=True, data=backups)


@router.post("/", response_model=BackupCreateResponse)
async def create_backup(request: BackupCreateRequest):
    """Create a new backup. Returns a task_id for progress tracking."""
    task_id = await backup_service.create_backup(
        udid=request.udid,
        full=request.full,
        encrypted=request.encrypted,
        password=request.password,
    )
    return BackupCreateResponse(success=True, data={"task_id": task_id})


@router.get("/{backup_id}", response_model=BackupResponse)
async def get_backup(backup_id: str):
    """Get details for a specific backup."""
    backup = backup_service.get_backup(backup_id)
    if not backup:
        raise HTTPException(status_code=404, detail=f"Backup {backup_id} not found")
    return BackupResponse(success=True, data=backup)


@router.delete("/{backup_id}")
async def delete_backup(backup_id: str):
    """Delete a backup."""
    success = backup_service.delete_backup(backup_id)
    if not success:
        raise HTTPException(status_code=404, detail=f"Backup {backup_id} not found")
    return {"success": True, "data": {"deleted": backup_id}}


@router.post("/{backup_id}/restore", response_model=BackupRestoreResponse)
async def restore_backup(backup_id: str, request: BackupRestoreRequest):
    """Restore a backup to a device. Returns a task_id for progress tracking."""
    task_id = await backup_service.restore_backup(
        backup_id=backup_id,
        udid=request.udid,
        password=request.password,
        system=request.system,
        settings=request.settings,
        reboot=request.reboot,
    )
    return BackupRestoreResponse(success=True, data={"task_id": task_id})
