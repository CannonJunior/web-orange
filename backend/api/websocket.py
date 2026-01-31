"""WebSocket endpoint for real-time updates."""

import asyncio
import json
import logging
from typing import Optional

from fastapi import APIRouter, WebSocket, WebSocketDisconnect

router = APIRouter()
logger = logging.getLogger(__name__)


class ConnectionManager:
    """Manages WebSocket connections and message broadcasting."""

    def __init__(self):
        # Map of connection_id -> WebSocket
        self.active_connections: dict[str, WebSocket] = {}
        # Map of channel -> set of connection_ids
        self.subscriptions: dict[str, set[str]] = {}
        self._connection_counter = 0

    async def connect(self, websocket: WebSocket) -> str:
        """Accept a new WebSocket connection and return its ID."""
        await websocket.accept()
        self._connection_counter += 1
        connection_id = f"conn_{self._connection_counter}"
        self.active_connections[connection_id] = websocket
        logger.info(f"WebSocket connected: {connection_id}")
        return connection_id

    def disconnect(self, connection_id: str):
        """Remove a WebSocket connection."""
        if connection_id in self.active_connections:
            del self.active_connections[connection_id]
            # Remove from all subscriptions
            for channel in self.subscriptions.values():
                channel.discard(connection_id)
            logger.info(f"WebSocket disconnected: {connection_id}")

    def subscribe(self, connection_id: str, channel: str):
        """Subscribe a connection to a channel."""
        if channel not in self.subscriptions:
            self.subscriptions[channel] = set()
        self.subscriptions[channel].add(connection_id)
        logger.debug(f"Connection {connection_id} subscribed to {channel}")

    def unsubscribe(self, connection_id: str, channel: str):
        """Unsubscribe a connection from a channel."""
        if channel in self.subscriptions:
            self.subscriptions[channel].discard(connection_id)

    async def send_personal(self, connection_id: str, message: dict):
        """Send a message to a specific connection."""
        if connection_id in self.active_connections:
            websocket = self.active_connections[connection_id]
            await websocket.send_json(message)

    async def broadcast(self, channel: str, message: dict):
        """Broadcast a message to all subscribers of a channel."""
        if channel not in self.subscriptions:
            return

        disconnected = []
        for connection_id in self.subscriptions[channel]:
            if connection_id in self.active_connections:
                try:
                    websocket = self.active_connections[connection_id]
                    await websocket.send_json(message)
                except Exception as e:
                    logger.error(f"Failed to send to {connection_id}: {e}")
                    disconnected.append(connection_id)

        # Clean up disconnected clients
        for connection_id in disconnected:
            self.disconnect(connection_id)


# Global connection manager instance
manager = ConnectionManager()


async def broadcast_device_event(event_type: str, data: dict):
    """Broadcast a device event to all subscribers."""
    await manager.broadcast("device_events", {
        "type": event_type,
        "data": data,
    })


async def broadcast_progress(task_id: str, progress: dict):
    """Broadcast progress update for a specific task."""
    channel = f"task_progress:{task_id}"
    await manager.broadcast(channel, {
        "type": "progress",
        "task_id": task_id,
        "data": progress,
    })
    # Also broadcast to general progress channel
    await manager.broadcast("task_progress", {
        "type": "progress",
        "task_id": task_id,
        "data": progress,
    })


async def broadcast_task_complete(task_id: str, data: dict):
    """Broadcast task completion."""
    channel = f"task_progress:{task_id}"
    message = {
        "type": "task_complete",
        "task_id": task_id,
        "data": data,
    }
    await manager.broadcast(channel, message)
    await manager.broadcast("task_progress", message)


@router.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    """WebSocket endpoint for real-time updates."""
    connection_id = await manager.connect(websocket)

    try:
        while True:
            data = await websocket.receive_json()
            message_type = data.get("type")

            if message_type == "subscribe":
                channel = data.get("channel")
                task_id = data.get("task_id")
                if task_id:
                    channel = f"task_progress:{task_id}"
                if channel:
                    manager.subscribe(connection_id, channel)
                    await manager.send_personal(connection_id, {
                        "type": "subscribed",
                        "channel": channel,
                    })

            elif message_type == "unsubscribe":
                channel = data.get("channel")
                task_id = data.get("task_id")
                if task_id:
                    channel = f"task_progress:{task_id}"
                if channel:
                    manager.unsubscribe(connection_id, channel)
                    await manager.send_personal(connection_id, {
                        "type": "unsubscribed",
                        "channel": channel,
                    })

            elif message_type == "ping":
                await manager.send_personal(connection_id, {"type": "pong"})

    except WebSocketDisconnect:
        manager.disconnect(connection_id)
    except Exception as e:
        logger.error(f"WebSocket error for {connection_id}: {e}")
        manager.disconnect(connection_id)
