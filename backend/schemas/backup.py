"""Backup-related Pydantic schemas."""

from datetime import datetime
from enum import Enum
from typing import Optional

from pydantic import BaseModel, Field


class BackupStatus(str, Enum):
    """Backup operation status."""
    PENDING = "pending"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"
    FAILED = "failed"
    CANCELLED = "cancelled"


class BackupInfo(BaseModel):
    """Backup information model."""
    backup_id: str
    device_name: Optional[str] = None
    device_udid: Optional[str] = None
    ios_version: Optional[str] = None
    build_version: Optional[str] = None
    backup_date: Optional[datetime] = None
    is_encrypted: bool = False
    is_full: bool = True
    size_bytes: Optional[int] = None
    size_human: Optional[str] = None
    path: Optional[str] = None
    product_type: Optional[str] = None
    serial_number: Optional[str] = None

    class Config:
        use_enum_values = True


class TaskInfo(BaseModel):
    """Information about an async task."""
    task_id: str
    status: BackupStatus = BackupStatus.PENDING
    progress: float = 0.0
    message: Optional[str] = None

    class Config:
        use_enum_values = True


# Request/Response models

class BackupCreateRequest(BaseModel):
    """Request to create a backup."""
    udid: Optional[str] = Field(
        default=None,
        description="Device UDID. If not provided, uses first available device."
    )
    full: bool = Field(default=True, description="Create a full backup")
    encrypted: bool = Field(default=False, description="Encrypt the backup")
    password: Optional[str] = Field(
        default=None,
        description="Encryption password (required if encrypted=true)"
    )


class BackupRestoreRequest(BaseModel):
    """Request to restore a backup."""
    udid: Optional[str] = Field(
        default=None,
        description="Target device UDID. If not provided, uses first available device."
    )
    password: Optional[str] = Field(
        default=None,
        description="Backup password if encrypted"
    )
    system: bool = Field(default=False, description="Restore system files")
    settings: bool = Field(default=True, description="Restore settings")
    reboot: bool = Field(default=True, description="Reboot device after restore")


class ApiResponse(BaseModel):
    """Base API response model."""
    success: bool
    error: Optional[dict] = None


class BackupListResponse(ApiResponse):
    """Response containing a list of backups."""
    data: list[BackupInfo] = []


class BackupResponse(ApiResponse):
    """Response containing a single backup."""
    data: Optional[BackupInfo] = None


class BackupCreateResponse(ApiResponse):
    """Response for backup creation (returns task_id)."""
    data: Optional[TaskInfo] = None


class BackupRestoreResponse(ApiResponse):
    """Response for backup restore (returns task_id)."""
    data: Optional[TaskInfo] = None
