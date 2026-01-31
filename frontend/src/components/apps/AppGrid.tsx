/**
 * App grid component.
 */

import { AppInfo } from '../../api/apps'
import { AppCard } from './AppCard'
import { EmptyState, Spinner } from '../common'
import { Squares2X2Icon } from '@heroicons/react/24/outline'

interface AppGridProps {
  apps: AppInfo[]
  selectedBundleId?: string | null
  isLoading?: boolean
  onAppSelect?: (app: AppInfo) => void
}

export function AppGrid({
  apps,
  selectedBundleId,
  isLoading,
  onAppSelect,
}: AppGridProps) {
  if (isLoading && apps.length === 0) {
    return (
      <div className="flex justify-center py-12">
        <Spinner size="lg" />
      </div>
    )
  }

  if (apps.length === 0) {
    return (
      <EmptyState
        icon={<Squares2X2Icon className="w-12 h-12" />}
        title="No apps found"
        description="No apps match your search or filter criteria."
      />
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
      {apps.map((app) => (
        <AppCard
          key={app.bundle_id}
          app={app}
          selected={app.bundle_id === selectedBundleId}
          onClick={() => onAppSelect?.(app)}
        />
      ))}
    </div>
  )
}
