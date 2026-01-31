"""Tests for devices API endpoints."""

import pytest
from unittest.mock import patch, AsyncMock
from fastapi.testclient import TestClient


class TestListDevices:
    """Tests for GET /api/devices endpoint."""

    def test_list_devices_returns_devices(self, client, mock_device_info):
        """Expected case: Returns list of connected devices."""
        with patch("api.devices.device_service") as mock_service:
            mock_service.list_devices.return_value = [
                type("DeviceInfo", (), mock_device_info)()
            ]

            response = client.get("/api/devices")

            assert response.status_code == 200
            data = response.json()
            assert data["success"] is True
            assert len(data["data"]) == 1
            assert data["data"][0]["udid"] == "test-udid-12345"
            assert data["data"][0]["name"] == "Test iPhone"

    def test_list_devices_empty_when_no_devices(self, client):
        """Edge case: Returns empty list when no devices connected."""
        with patch("api.devices.device_service") as mock_service:
            mock_service.list_devices.return_value = []

            response = client.get("/api/devices")

            assert response.status_code == 200
            data = response.json()
            assert data["success"] is True
            assert data["data"] == []

    def test_list_devices_handles_service_error(self, client):
        """Failure case: Handles service errors gracefully."""
        with patch("api.devices.device_service") as mock_service:
            mock_service.list_devices.side_effect = Exception("Connection failed")

            response = client.get("/api/devices")

            # Service returns empty list on error
            assert response.status_code == 200


class TestGetDevice:
    """Tests for GET /api/devices/{udid} endpoint."""

    def test_get_device_returns_device_info(self, client, mock_device_info):
        """Expected case: Returns device info for valid UDID."""
        with patch("api.devices.device_service") as mock_service:
            mock_service.get_device.return_value = type("DeviceInfo", (), mock_device_info)()

            response = client.get("/api/devices/test-udid-12345")

            assert response.status_code == 200
            data = response.json()
            assert data["success"] is True
            assert data["data"]["udid"] == "test-udid-12345"

    def test_get_device_not_found(self, client):
        """Edge case: Returns 404 for non-existent UDID."""
        with patch("api.devices.device_service") as mock_service:
            mock_service.get_device.return_value = None

            response = client.get("/api/devices/nonexistent-udid")

            assert response.status_code == 404

    def test_get_device_handles_special_characters(self, client, mock_device_info):
        """Edge case: Handles UDIDs with special characters."""
        udid = "00008030-000A1234567890AB"
        with patch("api.devices.device_service") as mock_service:
            device = type("DeviceInfo", (), {**mock_device_info, "udid": udid})()
            mock_service.get_device.return_value = device

            response = client.get(f"/api/devices/{udid}")

            assert response.status_code == 200


class TestPairDevice:
    """Tests for POST /api/devices/{udid}/pair endpoint."""

    def test_pair_device_success(self, client):
        """Expected case: Successfully pairs device."""
        with patch("api.devices.device_service") as mock_service:
            mock_service.pair_device = AsyncMock(return_value=type(
                "PairingResult", (), {
                    "udid": "test-udid",
                    "state": "paired",
                    "message": "Success"
                }
            )())

            response = client.post("/api/devices/test-udid/pair", json={"timeout": 60})

            assert response.status_code == 200
            data = response.json()
            assert data["success"] is True

    def test_pair_device_timeout(self, client):
        """Edge case: Uses custom timeout value."""
        with patch("api.devices.device_service") as mock_service:
            mock_service.pair_device = AsyncMock(return_value=type(
                "PairingResult", (), {
                    "udid": "test-udid",
                    "state": "paired",
                    "message": "Success"
                }
            )())

            response = client.post("/api/devices/test-udid/pair", json={"timeout": 120})

            assert response.status_code == 200
            mock_service.pair_device.assert_called_once_with("test-udid", timeout=120)

    def test_pair_device_failure(self, client):
        """Failure case: Returns error when pairing fails."""
        with patch("api.devices.device_service") as mock_service:
            mock_service.pair_device = AsyncMock(return_value=type(
                "PairingResult", (), {
                    "udid": "test-udid",
                    "state": "pairing_failed",
                    "message": "User declined"
                }
            )())

            response = client.post("/api/devices/test-udid/pair")

            assert response.status_code == 200
            data = response.json()
            assert data["data"]["state"] == "pairing_failed"
