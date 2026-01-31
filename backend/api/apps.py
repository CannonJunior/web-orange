"""App management API endpoints."""

from typing import Optional

from fastapi import APIRouter, HTTPException

from schemas.app import (
    AppListResponse,
    AppResponse,
    AppSearchResponse,
    ExtractRequest,
    ExtractResponse,
)
from services.app_service import app_service

router = APIRouter()


@router.get("/", response_model=AppListResponse)
async def list_apps(
    udid: str,
    app_type: Optional[str] = "user",
    calculate_sizes: bool = True,
):
    """List installed apps on a device."""
    apps = app_service.list_apps(
        udid=udid,
        app_type=app_type,
        calculate_sizes=calculate_sizes,
    )
    return AppListResponse(success=True, data=apps)


@router.get("/search", response_model=AppSearchResponse)
async def search_apps(udid: str, query: str):
    """Search apps by name or bundle ID."""
    results = app_service.search_apps(udid=udid, query=query)
    return AppSearchResponse(success=True, data=results)


@router.get("/{bundle_id}", response_model=AppResponse)
async def get_app(udid: str, bundle_id: str):
    """Get details for a specific app."""
    app = app_service.get_app(udid=udid, bundle_id=bundle_id)
    if not app:
        raise HTTPException(
            status_code=404,
            detail=f"App {bundle_id} not found on device {udid}"
        )
    return AppResponse(success=True, data=app)


@router.post("/{bundle_id}/extract", response_model=ExtractResponse)
async def extract_ipa(bundle_id: str, request: ExtractRequest):
    """Extract an IPA file from an app. Returns a task_id for progress tracking."""
    task_id = await app_service.extract_ipa(
        udid=request.udid,
        bundle_id=bundle_id,
        output_path=request.output_path,
    )
    return ExtractResponse(success=True, data={"task_id": task_id})
