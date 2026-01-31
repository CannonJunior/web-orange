/**
 * Devices state store using Zustand.
 */

import { create } from 'zustand'
import { DeviceInfo, listDevices, pairDevice, unpairDevice } from '../api/devices'

interface DevicesState {
  devices: DeviceInfo[]
  selectedDevice: DeviceInfo | null
  isLoading: boolean
  error: string | null

  // Actions
  fetchDevices: (refresh?: boolean) => Promise<void>
  selectDevice: (udid: string | null) => void
  pairDevice: (udid: string, timeout?: number) => Promise<boolean>
  unpairDevice: (udid: string) => Promise<boolean>
  clearError: () => void
}

export const useDevicesStore = create<DevicesState>((set, get) => ({
  devices: [],
  selectedDevice: null,
  isLoading: false,
  error: null,

  fetchDevices: async (refresh = true) => {
    set({ isLoading: true, error: null })
    try {
      const devices = await listDevices(refresh)
      set({ devices, isLoading: false })

      // Update selected device if it exists
      const { selectedDevice } = get()
      if (selectedDevice) {
        const updated = devices.find(d => d.udid === selectedDevice.udid)
        set({ selectedDevice: updated || null })
      }
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : 'Failed to fetch devices',
        isLoading: false,
      })
    }
  },

  selectDevice: (udid) => {
    if (!udid) {
      set({ selectedDevice: null })
      return
    }

    const { devices } = get()
    const device = devices.find(d => d.udid === udid)
    set({ selectedDevice: device || null })
  },

  pairDevice: async (udid, timeout = 60) => {
    set({ isLoading: true, error: null })
    try {
      const result = await pairDevice(udid, timeout)
      if (result.state === 'paired') {
        await get().fetchDevices()
        return true
      }
      set({ error: result.message || 'Pairing failed', isLoading: false })
      return false
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : 'Pairing failed',
        isLoading: false,
      })
      return false
    }
  },

  unpairDevice: async (udid) => {
    set({ isLoading: true, error: null })
    try {
      await unpairDevice(udid)
      await get().fetchDevices()
      return true
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : 'Unpair failed',
        isLoading: false,
      })
      return false
    }
  },

  clearError: () => set({ error: null }),
}))
