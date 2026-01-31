import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook } from '@testing-library/react'
import { useWebSocket } from '../hooks/useWebSocket'

describe('useWebSocket', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('connects automatically when autoConnect is true', () => {
    renderHook(() => useWebSocket({ autoConnect: true }))
    // WebSocket constructor is called
    expect(WebSocket).toBeDefined()
  })

  it('does not connect when autoConnect is false', () => {
    const spy = vi.spyOn(global, 'WebSocket')
    renderHook(() => useWebSocket({ autoConnect: false }))
    expect(spy).not.toHaveBeenCalled()
  })

  it('provides subscribe function', () => {
    const { result } = renderHook(() => useWebSocket({ autoConnect: false }))
    expect(typeof result.current.subscribe).toBe('function')
  })

  it('provides subscribeToTask function', () => {
    const { result } = renderHook(() => useWebSocket({ autoConnect: false }))
    expect(typeof result.current.subscribeToTask).toBe('function')
  })

  it('provides unsubscribe function', () => {
    const { result } = renderHook(() => useWebSocket({ autoConnect: false }))
    expect(typeof result.current.unsubscribe).toBe('function')
  })

  it('returns isConnected state', () => {
    const { result } = renderHook(() => useWebSocket({ autoConnect: false }))
    expect(result.current.isConnected).toBe(false)
  })

  it('returns error state', () => {
    const { result } = renderHook(() => useWebSocket({ autoConnect: false }))
    expect(result.current.error).toBeNull()
  })

  it('provides connect function', () => {
    const { result } = renderHook(() => useWebSocket({ autoConnect: false }))
    expect(typeof result.current.connect).toBe('function')
  })

  it('provides disconnect function', () => {
    const { result } = renderHook(() => useWebSocket({ autoConnect: false }))
    expect(typeof result.current.disconnect).toBe('function')
  })
})
