/**
 * Hook for auto-refreshing device list.
 */

import { useEffect, useCallback } from 'react'
import { useDevicesStore } from '../store/devicesStore'
import { useSettingsStore } from '../store/settingsStore'

export function useDeviceRefresh() {
  const { fetchDevices } = useDevicesStore()
  const { autoRefresh, refreshInterval } = useSettingsStore()

  const refresh = useCallback(() => {
    fetchDevices(true)
  }, [fetchDevices])

  useEffect(() => {
    // Initial fetch
    refresh()

    if (!autoRefresh) return

    // Set up interval
    const intervalId = setInterval(refresh, refreshInterval)

    return () => clearInterval(intervalId)
  }, [autoRefresh, refreshInterval, refresh])

  return { refresh }
}
