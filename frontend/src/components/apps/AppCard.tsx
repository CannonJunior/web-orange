/**
 * App card component.
 */

import { AppInfo } from '../../api/apps'
import { Badge } from '../common'
import { Squares2X2Icon } from '@heroicons/react/24/outline'

interface AppCardProps {
  app: AppInfo
  selected?: boolean
  onClick?: () => void
}

export function AppCard({ app, selected, onClick }: AppCardProps) {
  return (
    <div
      onClick={onClick}
      className={`
        p-4 bg-white dark:bg-ios-gray-800 rounded-ios shadow-ios
        cursor-pointer hover:shadow-md transition-all
        ${selected ? 'ring-2 ring-ios-blue' : ''}
      `}
    >
      <div className="flex items-start gap-3">
        <div className="flex-shrink-0 w-14 h-14 rounded-ios-lg bg-ios-gray-100 dark:bg-ios-gray-700 flex items-center justify-center overflow-hidden">
          {app.icon_data ? (
            <img
              src={`data:image/png;base64,${app.icon_data}`}
              alt={app.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <Squares2X2Icon className="w-8 h-8 text-ios-gray-400" />
          )}
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-ios-gray-900 dark:text-white truncate">
            {app.name}
          </h3>
          <p className="text-sm text-ios-gray-500 dark:text-ios-gray-400 truncate">
            {app.bundle_id}
          </p>
          <div className="flex items-center gap-2 mt-2">
            {app.short_version && (
              <span className="text-xs text-ios-gray-400">
                v{app.short_version}
              </span>
            )}
            {app.total_size_human && (
              <span className="text-xs text-ios-gray-400">
                {app.total_size_human}
              </span>
            )}
            {app.is_sideloaded && (
              <Badge variant="warning" size="sm">Sideloaded</Badge>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
