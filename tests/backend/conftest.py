"""Pytest configuration and fixtures for backend tests."""

import pytest
from unittest.mock import Mock, patch
from fastapi.testclient import TestClient

import sys
from pathlib import Path

# Add backend to path
backend_path = Path(__file__).parent.parent.parent / "backend"
sys.path.insert(0, str(backend_path))


@pytest.fixture
def mock_device_info():
    """Mock device information."""
    return {
        "udid": "test-udid-12345",
        "name": "Test iPhone",
        "model": "iPhone 14 Pro",
        "model_number": "D73AP",
        "ios_version": "17.0",
        "build_version": "21A329",
        "serial_number": "C123456789",
        "connection_type": "usb",
        "state": "connected",
        "wifi_address": None,
        "battery_level": 85,
        "battery_charging": False,
        "storage_total": 128000000000,
        "storage_available": 64000000000,
        "paired": True,
    }


@pytest.fixture
def mock_backup_info():
    """Mock backup information."""
    return {
        "backup_id": "test-backup-id",
        "device_name": "Test iPhone",
        "device_udid": "test-udid-12345",
        "ios_version": "17.0",
        "build_version": "21A329",
        "backup_date": "2024-01-15T10:30:00",
        "is_encrypted": False,
        "is_full": True,
        "size_bytes": 5000000000,
        "size_human": "4.7 GB",
        "path": "/backups/test-backup-id",
        "product_type": "iPhone14,2",
        "serial_number": "C123456789",
    }


@pytest.fixture
def mock_app_info():
    """Mock app information."""
    return {
        "bundle_id": "com.example.testapp",
        "name": "Test App",
        "version": "1.0.0",
        "short_version": "1.0",
        "app_type": "user",
        "path": "/var/containers/Bundle/Application/test",
        "container_path": "/var/mobile/Containers/Data/Application/test",
        "size": 50000000,
        "size_human": "47.7 MB",
        "data_size": 10000000,
        "data_size_human": "9.5 MB",
        "total_size": 60000000,
        "total_size_human": "57.2 MB",
        "is_sideloaded": False,
        "is_extractable": True,
        "min_os_version": "15.0",
        "executable_name": "TestApp",
    }


@pytest.fixture
def mock_device_service():
    """Mock device service."""
    with patch("services.device_service.device_service") as mock:
        yield mock


@pytest.fixture
def mock_backup_service():
    """Mock backup service."""
    with patch("services.backup_service.backup_service") as mock:
        yield mock


@pytest.fixture
def mock_file_service():
    """Mock file service."""
    with patch("services.file_service.file_service") as mock:
        yield mock


@pytest.fixture
def mock_app_service():
    """Mock app service."""
    with patch("services.app_service.app_service") as mock:
        yield mock


@pytest.fixture
def client():
    """Create test client."""
    from main import app
    return TestClient(app)
