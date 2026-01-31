"""Device-related Pydantic schemas."""

from enum import Enum
from typing import Optional

from pydantic import BaseModel, Field


class ConnectionType(str, Enum):
    """Device connection type."""
    USB = "usb"
    WIFI = "wifi"
    UNKNOWN = "unknown"


class DeviceState(str, Enum):
    """Device connection state."""
    CONNECTED = "connected"
    PAIRED = "paired"
    UNPAIRED = "unpaired"
    DISCONNECTED = "disconnected"
    LOCKED = "locked"


class PairingState(str, Enum):
    """Pairing process state."""
    NOT_PAIRED = "not_paired"
    PAIRING_IN_PROGRESS = "pairing_in_progress"
    WAITING_FOR_USER = "waiting_for_user"
    PAIRED = "paired"
    PAIRING_FAILED = "pairing_failed"


class DeviceInfo(BaseModel):
    """Device information model."""
    udid: str
    name: str
    model: Optional[str] = None
    model_number: Optional[str] = None
    ios_version: Optional[str] = None
    build_version: Optional[str] = None
    serial_number: Optional[str] = None
    connection_type: ConnectionType = ConnectionType.UNKNOWN
    state: DeviceState = DeviceState.DISCONNECTED
    wifi_address: Optional[str] = None
    battery_level: Optional[int] = None
    battery_charging: Optional[bool] = None
    storage_total: Optional[int] = None
    storage_available: Optional[int] = None
    paired: bool = False

    class Config:
        use_enum_values = True


class PairingResult(BaseModel):
    """Result of a pairing operation."""
    udid: str
    state: PairingState
    message: Optional[str] = None

    class Config:
        use_enum_values = True


class WifiEnableResult(BaseModel):
    """Result of enabling Wi-Fi sync."""
    udid: str
    enabled: bool
    wifi_address: Optional[str] = None


# Request/Response models

class PairingRequest(BaseModel):
    """Request to pair with a device."""
    timeout: int = Field(default=60, ge=10, le=300)


class ApiResponse(BaseModel):
    """Base API response model."""
    success: bool
    error: Optional[dict] = None


class DeviceListResponse(ApiResponse):
    """Response containing a list of devices."""
    data: list[DeviceInfo] = []


class DeviceResponse(ApiResponse):
    """Response containing a single device."""
    data: Optional[DeviceInfo] = None


class PairingResponse(ApiResponse):
    """Response for pairing operations."""
    data: Optional[PairingResult] = None


class WifiEnableResponse(ApiResponse):
    """Response for Wi-Fi enable operation."""
    data: Optional[WifiEnableResult] = None
