/**
 * Backup list component.
 */

import { BackupInfo } from '../../api/backups'
import { BackupCard } from './BackupCard'
import { EmptyState, Spinner } from '../common'
import { CloudIcon } from '@heroicons/react/24/outline'

interface BackupListProps {
  backups: BackupInfo[]
  selectedId?: string | null
  isLoading?: boolean
  onBackupSelect?: (backup: BackupInfo) => void
}

export function BackupList({
  backups,
  selectedId,
  isLoading,
  onBackupSelect,
}: BackupListProps) {
  if (isLoading && backups.length === 0) {
    return (
      <div className="flex justify-center py-12">
        <Spinner size="lg" />
      </div>
    )
  }

  if (backups.length === 0) {
    return (
      <EmptyState
        icon={<CloudIcon className="w-12 h-12" />}
        title="No backups found"
        description="Create a backup to get started."
      />
    )
  }

  return (
    <div className="space-y-3">
      {backups.map((backup) => (
        <BackupCard
          key={backup.backup_id}
          backup={backup}
          selected={backup.backup_id === selectedId}
          onClick={() => onBackupSelect?.(backup)}
        />
      ))}
    </div>
  )
}
