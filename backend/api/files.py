"""File transfer API endpoints."""

from typing import Optional

from fastapi import APIRouter, HTTPException

from schemas.file import (
    FileListResponse,
    CategoryListResponse,
    TransferRequest,
    TransferResponse,
    CategoryTransferRequest,
)
from services.file_service import file_service

router = APIRouter()


@router.get("/browse", response_model=FileListResponse)
async def browse_files(
    udid: str,
    category_id: str,
    path: Optional[str] = None,
):
    """List files in a directory within a category."""
    files = file_service.browse(udid=udid, category_id=category_id, path=path)
    return FileListResponse(success=True, data=files)


@router.get("/categories", response_model=CategoryListResponse)
async def list_categories():
    """List available data categories (photos, music, etc.)."""
    categories = file_service.list_categories()
    return CategoryListResponse(success=True, data=categories)


@router.post("/pull", response_model=TransferResponse)
async def pull_files(request: TransferRequest):
    """Download files from device. Returns a task_id for progress tracking."""
    task_id = await file_service.pull(
        udid=request.udid,
        remote_paths=request.remote_paths,
        local_path=request.local_path,
    )
    return TransferResponse(success=True, data={"task_id": task_id})


@router.post("/push", response_model=TransferResponse)
async def push_files(request: TransferRequest):
    """Upload files to device. Returns a task_id for progress tracking."""
    task_id = await file_service.push(
        udid=request.udid,
        local_paths=request.local_paths,
        remote_path=request.remote_path,
    )
    return TransferResponse(success=True, data={"task_id": task_id})


@router.post("/pull-category", response_model=TransferResponse)
async def pull_category(request: CategoryTransferRequest):
    """Download all files in a category. Returns a task_id for progress tracking."""
    task_id = await file_service.pull_category(
        udid=request.udid,
        category_id=request.category_id,
        local_path=request.local_path,
    )
    return TransferResponse(success=True, data={"task_id": task_id})
