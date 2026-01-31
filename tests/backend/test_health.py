"""Tests for health check endpoint."""

import pytest
from fastapi.testclient import TestClient


class TestHealthCheck:
    """Tests for GET /health endpoint."""

    def test_health_check_returns_healthy(self, client):
        """Expected case: Returns healthy status."""
        response = client.get("/health")

        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "healthy"
        assert data["port"] == 9091

    def test_health_check_is_fast(self, client):
        """Edge case: Health check responds quickly."""
        import time
        start = time.time()
        response = client.get("/health")
        elapsed = time.time() - start

        assert response.status_code == 200
        assert elapsed < 0.5  # Should respond in under 500ms

    def test_health_check_no_auth_required(self, client):
        """Expected case: Health check is publicly accessible."""
        # No auth headers provided
        response = client.get("/health")

        assert response.status_code == 200
