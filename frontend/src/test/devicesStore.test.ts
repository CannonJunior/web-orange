import { describe, it, expect, vi, beforeEach } from 'vitest'
import { useDevicesStore } from '../store/devicesStore'
import * as devicesApi from '../api/devices'

// Mock the API module
vi.mock('../api/devices')

describe('devicesStore', () => {
  beforeEach(() => {
    // Reset store state
    useDevicesStore.setState({
      devices: [],
      selectedDevice: null,
      isLoading: false,
      error: null,
    })
    vi.clearAllMocks()
  })

  describe('fetchDevices', () => {
    it('fetches devices and updates state', async () => {
      const mockDevices = [
        { udid: '123', name: 'iPhone', paired: true },
        { udid: '456', name: 'iPad', paired: false },
      ]
      vi.mocked(devicesApi.listDevices).mockResolvedValue(mockDevices as any)

      await useDevicesStore.getState().fetchDevices()

      expect(useDevicesStore.getState().devices).toHaveLength(2)
      expect(useDevicesStore.getState().isLoading).toBe(false)
      expect(useDevicesStore.getState().error).toBeNull()
    })

    it('sets error state on failure', async () => {
      vi.mocked(devicesApi.listDevices).mockRejectedValue(new Error('Network error'))

      await useDevicesStore.getState().fetchDevices()

      expect(useDevicesStore.getState().error).toBe('Network error')
      expect(useDevicesStore.getState().isLoading).toBe(false)
    })

    it('sets loading state during fetch', async () => {
      let resolvePromise: (value: any) => void
      const promise = new Promise((resolve) => {
        resolvePromise = resolve
      })
      vi.mocked(devicesApi.listDevices).mockReturnValue(promise as any)

      const fetchPromise = useDevicesStore.getState().fetchDevices()
      expect(useDevicesStore.getState().isLoading).toBe(true)

      resolvePromise!([])
      await fetchPromise
      expect(useDevicesStore.getState().isLoading).toBe(false)
    })
  })

  describe('selectDevice', () => {
    it('selects device by udid', () => {
      useDevicesStore.setState({
        devices: [
          { udid: '123', name: 'iPhone' } as any,
          { udid: '456', name: 'iPad' } as any,
        ],
      })

      useDevicesStore.getState().selectDevice('123')

      expect(useDevicesStore.getState().selectedDevice?.udid).toBe('123')
    })

    it('clears selection when udid is null', () => {
      useDevicesStore.setState({
        devices: [{ udid: '123', name: 'iPhone' } as any],
        selectedDevice: { udid: '123', name: 'iPhone' } as any,
      })

      useDevicesStore.getState().selectDevice(null)

      expect(useDevicesStore.getState().selectedDevice).toBeNull()
    })

    it('sets null when udid not found', () => {
      useDevicesStore.setState({
        devices: [{ udid: '123', name: 'iPhone' } as any],
      })

      useDevicesStore.getState().selectDevice('nonexistent')

      expect(useDevicesStore.getState().selectedDevice).toBeNull()
    })
  })

  describe('clearError', () => {
    it('clears error state', () => {
      useDevicesStore.setState({ error: 'Some error' })

      useDevicesStore.getState().clearError()

      expect(useDevicesStore.getState().error).toBeNull()
    })
  })
})
