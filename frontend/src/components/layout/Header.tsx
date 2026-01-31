/**
 * iOS-style header component.
 */

import { useLocation } from 'react-router-dom'

const pageTitles: Record<string, string> = {
  '/devices': 'Devices',
  '/backups': 'Backups',
  '/files': 'Files',
  '/apps': 'Apps',
  '/settings': 'Settings',
}

export function Header() {
  const location = useLocation()
  const title = pageTitles[location.pathname] || 'Web Orange'

  return (
    <header className="sticky top-0 z-40 safe-area-top">
      <div className="bg-white/80 dark:bg-ios-gray-900/80 backdrop-blur-ios border-b border-ios-gray-200 dark:border-ios-gray-800">
        <div className="px-4 py-3">
          <h1 className="text-xl font-bold text-ios-gray-900 dark:text-white">
            {title}
          </h1>
        </div>
      </div>
    </header>
  )
}
