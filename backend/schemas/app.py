"""App management related Pydantic schemas."""

from enum import Enum
from typing import Optional

from pydantic import BaseModel, Field


class AppType(str, Enum):
    """Application type."""
    USER = "user"
    SYSTEM = "system"
    HIDDEN = "hidden"
    ANY = "any"


class AppInfo(BaseModel):
    """Application information model."""
    bundle_id: str
    name: str
    version: Optional[str] = None
    short_version: Optional[str] = None
    app_type: AppType = AppType.USER
    path: Optional[str] = None
    container_path: Optional[str] = None
    size: Optional[int] = None
    size_human: Optional[str] = None
    data_size: Optional[int] = None
    data_size_human: Optional[str] = None
    total_size: Optional[int] = None
    total_size_human: Optional[str] = None
    is_sideloaded: bool = False
    is_extractable: bool = True
    min_os_version: Optional[str] = None
    executable_name: Optional[str] = None
    icon_data: Optional[str] = Field(
        default=None,
        description="Base64 encoded icon image"
    )

    class Config:
        use_enum_values = True


class TaskInfo(BaseModel):
    """Information about an async task."""
    task_id: str


# Request/Response models

class ExtractRequest(BaseModel):
    """Request to extract an IPA."""
    udid: str = Field(..., description="Device UDID")
    output_path: Optional[str] = Field(
        default=None,
        description="Output path for IPA file"
    )


class ApiResponse(BaseModel):
    """Base API response model."""
    success: bool
    error: Optional[dict] = None


class AppListResponse(ApiResponse):
    """Response containing a list of apps."""
    data: list[AppInfo] = []


class AppResponse(ApiResponse):
    """Response containing a single app."""
    data: Optional[AppInfo] = None


class AppSearchResponse(ApiResponse):
    """Response for app search."""
    data: list[AppInfo] = []


class ExtractResponse(ApiResponse):
    """Response for IPA extraction (returns task_id)."""
    data: Optional[TaskInfo] = None
