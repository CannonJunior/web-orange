/**
 * iOS-style tab bar navigation.
 */

import { NavLink } from 'react-router-dom'
import {
  DevicePhoneMobileIcon,
  CloudIcon,
  FolderIcon,
  Squares2X2Icon,
  Cog6ToothIcon,
} from '@heroicons/react/24/outline'
import {
  DevicePhoneMobileIcon as DevicePhoneMobileSolidIcon,
  CloudIcon as CloudSolidIcon,
  FolderIcon as FolderSolidIcon,
  Squares2X2Icon as Squares2X2SolidIcon,
  Cog6ToothIcon as Cog6ToothSolidIcon,
} from '@heroicons/react/24/solid'

interface TabItem {
  path: string
  label: string
  icon: typeof DevicePhoneMobileIcon
  activeIcon: typeof DevicePhoneMobileSolidIcon
}

const tabs: TabItem[] = [
  {
    path: '/devices',
    label: 'Devices',
    icon: DevicePhoneMobileIcon,
    activeIcon: DevicePhoneMobileSolidIcon,
  },
  {
    path: '/backups',
    label: 'Backups',
    icon: CloudIcon,
    activeIcon: CloudSolidIcon,
  },
  {
    path: '/files',
    label: 'Files',
    icon: FolderIcon,
    activeIcon: FolderSolidIcon,
  },
  {
    path: '/apps',
    label: 'Apps',
    icon: Squares2X2Icon,
    activeIcon: Squares2X2SolidIcon,
  },
  {
    path: '/settings',
    label: 'Settings',
    icon: Cog6ToothIcon,
    activeIcon: Cog6ToothSolidIcon,
  },
]

export function TabBar() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 safe-area-bottom">
      <div className="bg-white/80 dark:bg-ios-gray-900/80 backdrop-blur-ios border-t border-ios-gray-200 dark:border-ios-gray-800">
        <div className="flex justify-around items-center h-16">
          {tabs.map((tab) => (
            <NavLink
              key={tab.path}
              to={tab.path}
              className={({ isActive }) => `
                flex flex-col items-center justify-center
                w-full h-full
                transition-colors
                ${isActive
                  ? 'text-ios-blue'
                  : 'text-ios-gray-500 hover:text-ios-gray-700 dark:hover:text-ios-gray-300'
                }
              `}
            >
              {({ isActive }) => (
                <>
                  {isActive ? (
                    <tab.activeIcon className="w-6 h-6" />
                  ) : (
                    <tab.icon className="w-6 h-6" />
                  )}
                  <span className="text-xs mt-1 font-medium">{tab.label}</span>
                </>
              )}
            </NavLink>
          ))}
        </div>
      </div>
    </nav>
  )
}
