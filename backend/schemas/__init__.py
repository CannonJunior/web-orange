"""Pydantic schemas for Web-Orange API."""

from schemas.device import (
    DeviceInfo,
    DeviceListResponse,
    DeviceResponse,
    PairingRequest,
    PairingResponse,
    PairingResult,
    WifiEnableResponse,
)
from schemas.backup import (
    BackupInfo,
    BackupListResponse,
    BackupResponse,
    BackupCreateRequest,
    BackupCreateResponse,
    BackupRestoreRequest,
    BackupRestoreResponse,
)
from schemas.file import (
    FileInfo,
    DataCategory,
    FileListResponse,
    CategoryListResponse,
    TransferRequest,
    TransferResponse,
    CategoryTransferRequest,
)
from schemas.app import (
    AppInfo,
    AppListResponse,
    AppResponse,
    AppSearchResponse,
    ExtractRequest,
    ExtractResponse,
)

__all__ = [
    # Device
    "DeviceInfo",
    "DeviceListResponse",
    "DeviceResponse",
    "PairingRequest",
    "PairingResponse",
    "PairingResult",
    "WifiEnableResponse",
    # Backup
    "BackupInfo",
    "BackupListResponse",
    "BackupResponse",
    "BackupCreateRequest",
    "BackupCreateResponse",
    "BackupRestoreRequest",
    "BackupRestoreResponse",
    # File
    "FileInfo",
    "DataCategory",
    "FileListResponse",
    "CategoryListResponse",
    "TransferRequest",
    "TransferResponse",
    "CategoryTransferRequest",
    # App
    "AppInfo",
    "AppListResponse",
    "AppResponse",
    "AppSearchResponse",
    "ExtractRequest",
    "ExtractResponse",
]
