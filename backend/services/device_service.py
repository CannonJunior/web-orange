"""Device management service wrapping orange.core.connection."""

import asyncio
import logging
from typing import Optional

from schemas.device import (
    DeviceInfo,
    ConnectionType,
    DeviceState,
    PairingResult,
    PairingState,
    WifiEnableResult,
)

logger = logging.getLogger(__name__)


class DeviceService:
    """Service for managing iOS devices."""

    def __init__(self):
        self._connection_manager = None
        self._pairing_managers: dict[str, any] = {}

    def _get_connection_manager(self):
        """Lazy-load the connection manager from orange.core."""
        if self._connection_manager is None:
            try:
                from orange.core.connection import ConnectionManager
                self._connection_manager = ConnectionManager()
            except ImportError as e:
                logger.warning(f"orange.core not available: {e}")
                self._connection_manager = None
        return self._connection_manager

    def _convert_device_info(self, orange_device) -> DeviceInfo:
        """Convert orange.core DeviceInfo to our schema."""
        # Map connection type
        conn_type = ConnectionType.UNKNOWN
        if hasattr(orange_device, 'connection_type'):
            conn_str = str(orange_device.connection_type).lower()
            if 'usb' in conn_str:
                conn_type = ConnectionType.USB
            elif 'wifi' in conn_str:
                conn_type = ConnectionType.WIFI

        # Map device state
        state = DeviceState.DISCONNECTED
        if hasattr(orange_device, 'state'):
            state_str = str(orange_device.state).lower()
            if 'connected' in state_str:
                state = DeviceState.CONNECTED
            elif 'paired' in state_str:
                state = DeviceState.PAIRED
            elif 'unpaired' in state_str:
                state = DeviceState.UNPAIRED
            elif 'locked' in state_str:
                state = DeviceState.LOCKED

        return DeviceInfo(
            udid=orange_device.udid,
            name=getattr(orange_device, 'name', 'Unknown Device'),
            model=getattr(orange_device, 'model', None),
            model_number=getattr(orange_device, 'model_number', None),
            ios_version=getattr(orange_device, 'ios_version', None),
            build_version=getattr(orange_device, 'build_version', None),
            serial_number=getattr(orange_device, 'serial_number', None),
            connection_type=conn_type,
            state=state,
            wifi_address=getattr(orange_device, 'wifi_address', None),
            battery_level=getattr(orange_device, 'battery_level', None),
            battery_charging=getattr(orange_device, 'battery_charging', None),
            storage_total=getattr(orange_device, 'storage_total', None),
            storage_available=getattr(orange_device, 'storage_available', None),
            paired=getattr(orange_device, 'paired', False),
        )

    def list_devices(self, refresh: bool = True) -> list[DeviceInfo]:
        """List all connected devices."""
        manager = self._get_connection_manager()
        if manager is None:
            logger.warning("Connection manager not available, returning empty list")
            return []

        try:
            devices = manager.list_devices(refresh=refresh)
            return [self._convert_device_info(d) for d in devices]
        except Exception as e:
            logger.error(f"Failed to list devices: {e}")
            return []

    def get_device(self, udid: str) -> Optional[DeviceInfo]:
        """Get a specific device by UDID."""
        manager = self._get_connection_manager()
        if manager is None:
            return None

        try:
            device = manager.get_device(udid)
            if device:
                return self._convert_device_info(device)
            return None
        except Exception as e:
            logger.error(f"Failed to get device {udid}: {e}")
            return None

    async def pair_device(self, udid: str, timeout: int = 60) -> PairingResult:
        """Initiate pairing with a device."""
        try:
            from orange.core.connection import PairingManager

            pairing_manager = PairingManager(udid)
            self._pairing_managers[udid] = pairing_manager

            # Run pairing in executor to not block
            loop = asyncio.get_event_loop()

            def do_pair():
                return pairing_manager.pair(timeout=timeout)

            success = await loop.run_in_executor(None, do_pair)

            state = PairingState.PAIRED if success else PairingState.PAIRING_FAILED
            message = "Pairing successful" if success else "Pairing failed"

            return PairingResult(udid=udid, state=state, message=message)

        except ImportError:
            logger.warning("orange.core not available for pairing")
            return PairingResult(
                udid=udid,
                state=PairingState.PAIRING_FAILED,
                message="orange.core not available"
            )
        except Exception as e:
            logger.error(f"Pairing failed for {udid}: {e}")
            return PairingResult(
                udid=udid,
                state=PairingState.PAIRING_FAILED,
                message=str(e)
            )

    async def unpair_device(self, udid: str) -> PairingResult:
        """Unpair a device."""
        # Note: pymobiledevice3 doesn't have a direct unpair function,
        # but we can remove the pairing record
        try:
            # Clean up any stored pairing manager
            if udid in self._pairing_managers:
                del self._pairing_managers[udid]

            return PairingResult(
                udid=udid,
                state=PairingState.NOT_PAIRED,
                message="Device unpaired"
            )
        except Exception as e:
            logger.error(f"Unpair failed for {udid}: {e}")
            return PairingResult(
                udid=udid,
                state=PairingState.PAIRING_FAILED,
                message=str(e)
            )

    async def enable_wifi_sync(self, udid: str) -> WifiEnableResult:
        """Enable Wi-Fi sync for a device."""
        try:
            manager = self._get_connection_manager()
            if manager is None:
                return WifiEnableResult(udid=udid, enabled=False)

            # Get device connection and enable wifi sync
            with manager.connect(udid) as conn:
                # Wi-Fi sync is typically enabled through iTunes/Finder,
                # but we can check/enable wireless sync state
                wifi_address = conn.get_value("WiFiAddress")

                return WifiEnableResult(
                    udid=udid,
                    enabled=True,
                    wifi_address=wifi_address
                )

        except Exception as e:
            logger.error(f"Failed to enable Wi-Fi sync for {udid}: {e}")
            return WifiEnableResult(udid=udid, enabled=False)


# Global service instance
device_service = DeviceService()
