/**
 * WebSocket hook for real-time updates.
 */

import { useEffect, useRef, useCallback, useState } from 'react'

export interface WebSocketMessage {
  type: string
  channel?: string
  task_id?: string
  data?: Record<string, unknown>
}

export interface ProgressData {
  percent: number
  status?: string
  current_file?: string
  completed_files?: number
  total_files?: number
}

interface UseWebSocketOptions {
  onDeviceConnected?: (data: { udid: string; name: string }) => void
  onDeviceDisconnected?: (data: { udid: string }) => void
  onProgress?: (taskId: string, data: ProgressData) => void
  onTaskComplete?: (taskId: string, data: Record<string, unknown>) => void
  autoConnect?: boolean
}

export function useWebSocket(options: UseWebSocketOptions = {}) {
  const {
    onDeviceConnected,
    onDeviceDisconnected,
    onProgress,
    onTaskComplete,
    autoConnect = true,
  } = options

  const wsRef = useRef<WebSocket | null>(null)
  const [isConnected, setIsConnected] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const reconnectTimeoutRef = useRef<number | null>(null)
  const subscribedChannelsRef = useRef<Set<string>>(new Set())

  const connect = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      return
    }

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
    const wsUrl = `${protocol}//${window.location.host}/ws`

    try {
      wsRef.current = new WebSocket(wsUrl)

      wsRef.current.onopen = () => {
        setIsConnected(true)
        setError(null)

        // Resubscribe to previous channels
        subscribedChannelsRef.current.forEach(channel => {
          wsRef.current?.send(JSON.stringify({ type: 'subscribe', channel }))
        })
      }

      wsRef.current.onclose = () => {
        setIsConnected(false)
        // Attempt to reconnect after 3 seconds
        reconnectTimeoutRef.current = window.setTimeout(() => {
          connect()
        }, 3000)
      }

      wsRef.current.onerror = () => {
        setError('WebSocket connection error')
        setIsConnected(false)
      }

      wsRef.current.onmessage = (event) => {
        try {
          const message: WebSocketMessage = JSON.parse(event.data)

          switch (message.type) {
            case 'device_connected':
              onDeviceConnected?.(message.data as { udid: string; name: string })
              break
            case 'device_disconnected':
              onDeviceDisconnected?.(message.data as { udid: string })
              break
            case 'progress':
              if (message.task_id && message.data) {
                onProgress?.(message.task_id, message.data as unknown as ProgressData)
              }
              break
            case 'task_complete':
              if (message.task_id) {
                onTaskComplete?.(message.task_id, message.data || {})
              }
              break
          }
        } catch {
          console.error('Failed to parse WebSocket message')
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to connect')
    }
  }, [onDeviceConnected, onDeviceDisconnected, onProgress, onTaskComplete])

  const disconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current)
    }
    wsRef.current?.close()
    wsRef.current = null
    setIsConnected(false)
  }, [])

  const subscribe = useCallback((channel: string) => {
    subscribedChannelsRef.current.add(channel)
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'subscribe', channel }))
    }
  }, [])

  const subscribeToTask = useCallback((taskId: string) => {
    subscribe(`task_progress:${taskId}`)
  }, [subscribe])

  const unsubscribe = useCallback((channel: string) => {
    subscribedChannelsRef.current.delete(channel)
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'unsubscribe', channel }))
    }
  }, [])

  useEffect(() => {
    if (autoConnect) {
      connect()
    }

    return () => {
      disconnect()
    }
  }, [autoConnect, connect, disconnect])

  return {
    isConnected,
    error,
    connect,
    disconnect,
    subscribe,
    subscribeToTask,
    unsubscribe,
  }
}
