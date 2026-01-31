"""Tests for backups API endpoints."""

import pytest
from unittest.mock import patch, AsyncMock
from fastapi.testclient import TestClient


class TestListBackups:
    """Tests for GET /api/backups endpoint."""

    def test_list_backups_returns_backups(self, client, mock_backup_info):
        """Expected case: Returns list of available backups."""
        with patch("api.backups.backup_service") as mock_service:
            mock_service.list_backups.return_value = [
                type("BackupInfo", (), mock_backup_info)()
            ]

            response = client.get("/api/backups")

            assert response.status_code == 200
            data = response.json()
            assert data["success"] is True
            assert len(data["data"]) == 1
            assert data["data"][0]["backup_id"] == "test-backup-id"

    def test_list_backups_empty(self, client):
        """Edge case: Returns empty list when no backups exist."""
        with patch("api.backups.backup_service") as mock_service:
            mock_service.list_backups.return_value = []

            response = client.get("/api/backups")

            assert response.status_code == 200
            data = response.json()
            assert data["data"] == []

    def test_list_backups_handles_error(self, client):
        """Failure case: Handles service errors."""
        with patch("api.backups.backup_service") as mock_service:
            mock_service.list_backups.side_effect = Exception("Disk error")

            response = client.get("/api/backups")

            assert response.status_code == 200


class TestCreateBackup:
    """Tests for POST /api/backups endpoint."""

    def test_create_backup_returns_task_id(self, client):
        """Expected case: Returns task ID for progress tracking."""
        with patch("api.backups.backup_service") as mock_service:
            mock_service.create_backup = AsyncMock(return_value=type(
                "TaskInfo", (), {"task_id": "task-123"}
            )())

            response = client.post("/api/backups", json={
                "udid": "test-udid",
                "full": True,
            })

            assert response.status_code == 200
            data = response.json()
            assert data["success"] is True
            assert "task_id" in data["data"]

    def test_create_backup_with_encryption(self, client):
        """Edge case: Creates encrypted backup."""
        with patch("api.backups.backup_service") as mock_service:
            mock_service.create_backup = AsyncMock(return_value=type(
                "TaskInfo", (), {"task_id": "task-123"}
            )())

            response = client.post("/api/backups", json={
                "udid": "test-udid",
                "full": True,
                "encrypted": True,
                "password": "secret123",
            })

            assert response.status_code == 200
            mock_service.create_backup.assert_called_once()

    def test_create_backup_failure(self, client):
        """Failure case: Handles backup creation failure."""
        with patch("api.backups.backup_service") as mock_service:
            mock_service.create_backup = AsyncMock(side_effect=Exception("No space"))

            response = client.post("/api/backups", json={"udid": "test-udid"})

            assert response.status_code == 500


class TestDeleteBackup:
    """Tests for DELETE /api/backups/{id} endpoint."""

    def test_delete_backup_success(self, client):
        """Expected case: Successfully deletes backup."""
        with patch("api.backups.backup_service") as mock_service:
            mock_service.delete_backup.return_value = True

            response = client.delete("/api/backups/test-backup-id")

            assert response.status_code == 200
            data = response.json()
            assert data["success"] is True

    def test_delete_backup_not_found(self, client):
        """Edge case: Returns 404 for non-existent backup."""
        with patch("api.backups.backup_service") as mock_service:
            mock_service.delete_backup.return_value = False

            response = client.delete("/api/backups/nonexistent")

            assert response.status_code == 404

    def test_delete_backup_error(self, client):
        """Failure case: Handles deletion errors."""
        with patch("api.backups.backup_service") as mock_service:
            mock_service.delete_backup.side_effect = Exception("Permission denied")

            response = client.delete("/api/backups/test-backup-id")

            assert response.status_code == 500
