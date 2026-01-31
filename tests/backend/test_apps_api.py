"""Tests for apps API endpoints."""

import pytest
from unittest.mock import patch, AsyncMock
from fastapi.testclient import TestClient


class TestListApps:
    """Tests for GET /api/apps endpoint."""

    def test_list_apps_returns_apps(self, client, mock_app_info):
        """Expected case: Returns list of installed apps."""
        with patch("api.apps.app_service") as mock_service:
            mock_service.list_apps.return_value = [
                type("AppInfo", (), mock_app_info)()
            ]

            response = client.get("/api/apps?udid=test-udid")

            assert response.status_code == 200
            data = response.json()
            assert data["success"] is True
            assert len(data["data"]) == 1
            assert data["data"][0]["bundle_id"] == "com.example.testapp"

    def test_list_apps_with_filter(self, client, mock_app_info):
        """Edge case: Filters by app type."""
        with patch("api.apps.app_service") as mock_service:
            mock_service.list_apps.return_value = [
                type("AppInfo", (), mock_app_info)()
            ]

            response = client.get("/api/apps?udid=test-udid&app_type=system")

            assert response.status_code == 200
            mock_service.list_apps.assert_called_once_with(
                udid="test-udid",
                app_type="system",
                calculate_sizes=True,
            )

    def test_list_apps_no_device(self, client):
        """Failure case: Returns empty when no device specified."""
        response = client.get("/api/apps")

        # FastAPI validation should require udid
        assert response.status_code == 422


class TestSearchApps:
    """Tests for GET /api/apps/search endpoint."""

    def test_search_apps_finds_matches(self, client, mock_app_info):
        """Expected case: Returns matching apps."""
        with patch("api.apps.app_service") as mock_service:
            mock_service.search_apps.return_value = [
                type("AppInfo", (), mock_app_info)()
            ]

            response = client.get("/api/apps/search?udid=test-udid&query=test")

            assert response.status_code == 200
            data = response.json()
            assert len(data["data"]) == 1

    def test_search_apps_no_results(self, client):
        """Edge case: Returns empty list for no matches."""
        with patch("api.apps.app_service") as mock_service:
            mock_service.search_apps.return_value = []

            response = client.get("/api/apps/search?udid=test-udid&query=nonexistent")

            assert response.status_code == 200
            data = response.json()
            assert data["data"] == []

    def test_search_apps_special_characters(self, client, mock_app_info):
        """Edge case: Handles special characters in query."""
        with patch("api.apps.app_service") as mock_service:
            mock_service.search_apps.return_value = [
                type("AppInfo", (), mock_app_info)()
            ]

            response = client.get("/api/apps/search?udid=test-udid&query=com.example")

            assert response.status_code == 200


class TestExtractIpa:
    """Tests for POST /api/apps/{bundle_id}/extract endpoint."""

    def test_extract_ipa_returns_task_id(self, client):
        """Expected case: Returns task ID for progress tracking."""
        with patch("api.apps.app_service") as mock_service:
            mock_service.extract_ipa = AsyncMock(return_value=type(
                "TaskInfo", (), {"task_id": "extract-task-123"}
            )())

            response = client.post(
                "/api/apps/com.example.testapp/extract",
                json={"udid": "test-udid"}
            )

            assert response.status_code == 200
            data = response.json()
            assert data["success"] is True
            assert "task_id" in data["data"]

    def test_extract_ipa_with_output_path(self, client):
        """Edge case: Uses custom output path."""
        with patch("api.apps.app_service") as mock_service:
            mock_service.extract_ipa = AsyncMock(return_value=type(
                "TaskInfo", (), {"task_id": "extract-task-123"}
            )())

            response = client.post(
                "/api/apps/com.example.testapp/extract",
                json={"udid": "test-udid", "output_path": "/custom/path"}
            )

            assert response.status_code == 200
            mock_service.extract_ipa.assert_called_once()

    def test_extract_ipa_failure(self, client):
        """Failure case: Handles extraction errors."""
        with patch("api.apps.app_service") as mock_service:
            mock_service.extract_ipa = AsyncMock(
                side_effect=Exception("App not extractable")
            )

            response = client.post(
                "/api/apps/com.example.testapp/extract",
                json={"udid": "test-udid"}
            )

            assert response.status_code == 500
