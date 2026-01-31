/**
 * Device card component showing device info.
 */

import { DeviceInfo } from '../../api/devices'
import { Card, CardContent, Badge } from '../common'
import {
  DevicePhoneMobileIcon,
  WifiIcon,
  SignalIcon,
  BoltIcon,
} from '@heroicons/react/24/outline'

interface DeviceCardProps {
  device: DeviceInfo
  selected?: boolean
  onClick?: () => void
}

export function DeviceCard({ device, selected, onClick }: DeviceCardProps) {
  const connectionIcon = device.connection_type === 'wifi' ? WifiIcon : SignalIcon
  const ConnectionIcon = connectionIcon

  const stateVariant = {
    connected: 'success' as const,
    paired: 'info' as const,
    unpaired: 'warning' as const,
    disconnected: 'danger' as const,
    locked: 'warning' as const,
  }[device.state] || 'default'

  return (
    <Card
      onClick={onClick}
      hoverable
      className={`
        transition-all
        ${selected ? 'ring-2 ring-ios-blue' : ''}
      `}
    >
      <CardContent className="flex items-center gap-4">
        <div className="flex-shrink-0 w-12 h-12 bg-ios-gray-100 dark:bg-ios-gray-700 rounded-ios flex items-center justify-center">
          <DevicePhoneMobileIcon className="w-7 h-7 text-ios-gray-500 dark:text-ios-gray-400" />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-ios-gray-900 dark:text-white truncate">
              {device.name}
            </h3>
            <ConnectionIcon className="w-4 h-4 text-ios-gray-400 flex-shrink-0" />
          </div>

          <div className="flex items-center gap-2 mt-1">
            <span className="text-sm text-ios-gray-500 dark:text-ios-gray-400">
              {device.model || 'Unknown Model'}
            </span>
            {device.ios_version && (
              <span className="text-sm text-ios-gray-400 dark:text-ios-gray-500">
                iOS {device.ios_version}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 mt-2">
            <Badge variant={stateVariant} dot>
              {device.state}
            </Badge>

            {device.battery_level !== undefined && (
              <div className="flex items-center gap-1 text-sm text-ios-gray-500">
                {device.battery_charging && (
                  <BoltIcon className="w-3 h-3 text-ios-green" />
                )}
                <span>{device.battery_level}%</span>
              </div>
            )}
          </div>
        </div>

        <div className="flex-shrink-0">
          <svg
            className="w-5 h-5 text-ios-gray-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 5l7 7-7 7"
            />
          </svg>
        </div>
      </CardContent>
    </Card>
  )
}
