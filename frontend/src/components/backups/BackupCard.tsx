/**
 * Backup card component.
 */

import { BackupInfo } from '../../api/backups'
import { Card, CardContent, Badge } from '../common'
import { CloudIcon, LockClosedIcon } from '@heroicons/react/24/outline'

interface BackupCardProps {
  backup: BackupInfo
  selected?: boolean
  onClick?: () => void
}

export function BackupCard({ backup, selected, onClick }: BackupCardProps) {
  const formatDate = (dateStr?: string) => {
    if (!dateStr) return 'Unknown date'
    const date = new Date(dateStr)
    return date.toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  return (
    <Card
      onClick={onClick}
      hoverable
      className={selected ? 'ring-2 ring-ios-blue' : ''}
    >
      <CardContent className="flex items-center gap-4">
        <div className="flex-shrink-0 w-12 h-12 bg-ios-blue/10 rounded-ios flex items-center justify-center">
          <CloudIcon className="w-7 h-7 text-ios-blue" />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-ios-gray-900 dark:text-white truncate">
              {backup.device_name || 'Unknown Device'}
            </h3>
            {backup.is_encrypted && (
              <LockClosedIcon className="w-4 h-4 text-ios-gray-400 flex-shrink-0" />
            )}
          </div>

          <p className="text-sm text-ios-gray-500 dark:text-ios-gray-400 mt-1">
            {formatDate(backup.backup_date)}
          </p>

          <div className="flex items-center gap-2 mt-2">
            <Badge variant={backup.is_full ? 'info' : 'default'}>
              {backup.is_full ? 'Full' : 'Partial'}
            </Badge>
            {backup.size_human && (
              <span className="text-sm text-ios-gray-400">
                {backup.size_human}
              </span>
            )}
            {backup.ios_version && (
              <span className="text-sm text-ios-gray-400">
                iOS {backup.ios_version}
              </span>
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
