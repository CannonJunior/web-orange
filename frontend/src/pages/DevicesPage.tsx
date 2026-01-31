/**
 * Devices page showing connected iOS devices.
 */

import { useState, useEffect } from 'react'
import { useDevicesStore } from '../store'
import { useDeviceRefresh } from '../hooks'
import { DeviceList, PairingModal } from '../components/devices'
import { Button } from '../components/common'
import { ArrowPathIcon } from '@heroicons/react/24/outline'
import { DeviceInfo } from '../api/devices'

export default function DevicesPage() {
  const {
    devices,
    selectedDevice,
    isLoading,
    error,
    fetchDevices,
    selectDevice,
    pairDevice,
    clearError,
  } = useDevicesStore()

  const [showPairingModal, setShowPairingModal] = useState(false)
  const [deviceToPair, setDeviceToPair] = useState<DeviceInfo | null>(null)

  // Auto-refresh devices
  useDeviceRefresh()

  // Clear error on mount
  useEffect(() => {
    clearError()
  }, [clearError])

  const handleDeviceSelect = (device: DeviceInfo) => {
    selectDevice(device.udid)

    if (!device.paired) {
      setDeviceToPair(device)
      setShowPairingModal(true)
    }
  }

  const handlePair = async (udid: string) => {
    const success = await pairDevice(udid)
    return success
  }

  const handleRefresh = () => {
    fetchDevices(true)
  }

  return (
    <div className="p-4">
      <div className="flex justify-between items-center mb-4">
        <p className="text-sm text-ios-gray-500 dark:text-ios-gray-400">
          {devices.length} device{devices.length !== 1 ? 's' : ''} found
        </p>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleRefresh}
          disabled={isLoading}
        >
          <ArrowPathIcon className={`w-4 h-4 mr-1 ${isLoading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-ios-red/10 text-ios-red rounded-ios text-sm">
          {error}
        </div>
      )}

      <DeviceList
        devices={devices}
        selectedUdid={selectedDevice?.udid}
        isLoading={isLoading}
        onDeviceSelect={handleDeviceSelect}
      />

      <PairingModal
        device={deviceToPair}
        isOpen={showPairingModal}
        onClose={() => {
          setShowPairingModal(false)
          setDeviceToPair(null)
        }}
        onPair={handlePair}
      />
    </div>
  )
}
