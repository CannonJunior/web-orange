"""Device management API endpoints."""

from fastapi import APIRouter, HTTPException

from schemas.device import (
    DeviceListResponse,
    DeviceResponse,
    PairingRequest,
    PairingResponse,
    WifiEnableResponse,
)
from services.device_service import device_service

router = APIRouter()


@router.get("/", response_model=DeviceListResponse)
async def list_devices(refresh: bool = True):
    """List all connected devices (USB and Wi-Fi)."""
    devices = device_service.list_devices(refresh=refresh)
    return DeviceListResponse(success=True, data=devices)


@router.get("/{udid}", response_model=DeviceResponse)
async def get_device(udid: str):
    """Get details for a specific device."""
    device = device_service.get_device(udid)
    if not device:
        raise HTTPException(status_code=404, detail=f"Device {udid} not found")
    return DeviceResponse(success=True, data=device)


@router.post("/{udid}/pair", response_model=PairingResponse)
async def pair_device(udid: str, request: PairingRequest = None):
    """Initiate pairing with a device."""
    result = await device_service.pair_device(
        udid,
        timeout=request.timeout if request else 60
    )
    return PairingResponse(success=True, data=result)


@router.delete("/{udid}/pair", response_model=PairingResponse)
async def unpair_device(udid: str):
    """Unpair a device."""
    result = await device_service.unpair_device(udid)
    return PairingResponse(success=True, data=result)


@router.post("/{udid}/wifi/enable", response_model=WifiEnableResponse)
async def enable_wifi_sync(udid: str):
    """Enable Wi-Fi sync for a device."""
    result = await device_service.enable_wifi_sync(udid)
    return WifiEnableResponse(success=True, data=result)
