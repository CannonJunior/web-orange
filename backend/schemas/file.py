"""File transfer related Pydantic schemas."""

from datetime import datetime
from enum import Enum
from typing import Optional

from pydantic import BaseModel, Field


class AccessMethod(str, Enum):
    """Method used to access files on device."""
    AFC = "afc"
    BACKUP = "backup"
    SERVICE = "service"


class FileInfo(BaseModel):
    """File/directory information model."""
    name: str
    path: str
    size: int = 0
    size_human: Optional[str] = None
    is_directory: bool = False
    modified_time: Optional[datetime] = None
    created_time: Optional[datetime] = None
    permissions: Optional[str] = None


class DataCategory(BaseModel):
    """Data category for file access."""
    id: str
    name: str
    description: Optional[str] = None
    access_method: AccessMethod = AccessMethod.AFC
    icon: Optional[str] = None
    file_count: Optional[int] = None
    total_size: Optional[int] = None
    total_size_human: Optional[str] = None

    class Config:
        use_enum_values = True


class TransferProgress(BaseModel):
    """Progress information for file transfers."""
    total_files: int = 0
    completed_files: int = 0
    total_bytes: int = 0
    completed_bytes: int = 0
    current_file: Optional[str] = None
    failed_files: list[str] = []
    percentage: float = 0.0


class TaskInfo(BaseModel):
    """Information about an async task."""
    task_id: str


# Request/Response models

class TransferRequest(BaseModel):
    """Request for file transfer (pull or push)."""
    udid: str = Field(..., description="Device UDID")
    remote_paths: Optional[list[str]] = Field(
        default=None,
        description="Remote paths for pull operation"
    )
    remote_path: Optional[str] = Field(
        default=None,
        description="Remote destination path for push operation"
    )
    local_paths: Optional[list[str]] = Field(
        default=None,
        description="Local paths for push operation"
    )
    local_path: Optional[str] = Field(
        default=None,
        description="Local destination path for pull operation"
    )


class CategoryTransferRequest(BaseModel):
    """Request to transfer all files in a category."""
    udid: str = Field(..., description="Device UDID")
    category_id: str = Field(..., description="Category ID (photos, music, etc.)")
    local_path: str = Field(..., description="Local destination path")


class ApiResponse(BaseModel):
    """Base API response model."""
    success: bool
    error: Optional[dict] = None


class FileListResponse(ApiResponse):
    """Response containing a list of files."""
    data: list[FileInfo] = []


class CategoryListResponse(ApiResponse):
    """Response containing a list of categories."""
    data: list[DataCategory] = []


class TransferResponse(ApiResponse):
    """Response for transfer operations (returns task_id)."""
    data: Optional[TaskInfo] = None
