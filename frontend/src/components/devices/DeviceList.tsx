/**
 * Device list component.
 */

import { DeviceInfo } from '../../api/devices'
import { DeviceCard } from './DeviceCard'
import { EmptyState, Spinner } from '../common'
import { DevicePhoneMobileIcon } from '@heroicons/react/24/outline'

interface DeviceListProps {
  devices: DeviceInfo[]
  selectedUdid?: string | null
  isLoading?: boolean
  onDeviceSelect?: (device: DeviceInfo) => void
}

export function DeviceList({
  devices,
  selectedUdid,
  isLoading,
  onDeviceSelect,
}: DeviceListProps) {
  if (isLoading && devices.length === 0) {
    return (
      <div className="flex justify-center py-12">
        <Spinner size="lg" />
      </div>
    )
  }

  if (devices.length === 0) {
    return (
      <EmptyState
        icon={<DevicePhoneMobileIcon className="w-12 h-12" />}
        title="No devices found"
        description="Connect an iOS device via USB or ensure Wi-Fi sync is enabled."
      />
    )
  }

  return (
    <div className="space-y-3">
      {devices.map((device) => (
        <DeviceCard
          key={device.udid}
          device={device}
          selected={device.udid === selectedUdid}
          onClick={() => onDeviceSelect?.(device)}
        />
      ))}
    </div>
  )
}
