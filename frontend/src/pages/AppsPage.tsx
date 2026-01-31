/**
 * Apps page for viewing and extracting installed apps.
 */

import { useEffect, useState } from 'react'
import { useAppsStore, useDevicesStore } from '../store'
import { AppGrid, SearchBar } from '../components/apps'
import { Button, Modal, Progress, EmptyState } from '../components/common'
import { ArrowDownTrayIcon, DevicePhoneMobileIcon } from '@heroicons/react/24/outline'
import { useWebSocket } from '../hooks'
import { AppInfo } from '../api/apps'

export default function AppsPage() {
  const {
    filteredApps,
    selectedApp,
    searchQuery,
    isLoading,
    error,
    activeTaskId,
    fetchApps,
    setSearchQuery,
    selectApp,
    extractIpa,
    clearError,
  } = useAppsStore()

  const { selectedDevice } = useDevicesStore()
  const [showExtractModal, setShowExtractModal] = useState(false)
  const [progress, setProgress] = useState(0)
  const [progressStatus, setProgressStatus] = useState('')

  const { subscribeToTask, isConnected } = useWebSocket({
    onProgress: (taskId, data) => {
      if (taskId === activeTaskId) {
        setProgress(data.percent)
        setProgressStatus(`Extracting: ${Math.round(data.percent)}%`)
      }
    },
    onTaskComplete: (taskId) => {
      if (taskId === activeTaskId) {
        setProgress(100)
        setProgressStatus('Extraction complete!')
      }
    },
  })

  useEffect(() => {
    if (selectedDevice?.paired) {
      fetchApps(selectedDevice.udid)
    }
    clearError()
  }, [selectedDevice, fetchApps, clearError])

  useEffect(() => {
    if (activeTaskId && isConnected) {
      subscribeToTask(activeTaskId)
    }
  }, [activeTaskId, isConnected, subscribeToTask])

  const handleAppSelect = (app: AppInfo) => {
    selectApp(app.bundle_id)
    setShowExtractModal(true)
  }

  const handleExtract = async () => {
    if (!selectedApp || !selectedDevice) return

    const taskId = await extractIpa(selectedApp.bundle_id, {
      udid: selectedDevice.udid,
    })

    if (taskId) {
      setProgress(0)
      setProgressStatus('Starting extraction...')
    }
  }

  if (!selectedDevice?.paired) {
    return (
      <div className="p-4">
        <EmptyState
          icon={<DevicePhoneMobileIcon className="w-12 h-12" />}
          title="No device selected"
          description="Select a paired device from the Devices tab to view apps."
        />
      </div>
    )
  }

  return (
    <div className="p-4">
      {error && (
        <div className="mb-4 p-3 bg-ios-red/10 text-ios-red rounded-ios text-sm">
          {error}
        </div>
      )}

      <div className="mb-4">
        <SearchBar
          value={searchQuery}
          placeholder="Search apps..."
          onChange={setSearchQuery}
        />
      </div>

      {activeTaskId && (
        <div className="mb-4 p-4 bg-white dark:bg-ios-gray-800 rounded-ios shadow-ios">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-ios-gray-900 dark:text-white">
              {progressStatus}
            </span>
            <span className="text-sm text-ios-gray-500">{Math.round(progress)}%</span>
          </div>
          <Progress value={progress} color="green" />
        </div>
      )}

      <div className="mb-4">
        <p className="text-sm text-ios-gray-500 dark:text-ios-gray-400">
          {filteredApps.length} app{filteredApps.length !== 1 ? 's' : ''}
        </p>
      </div>

      <AppGrid
        apps={filteredApps}
        selectedBundleId={selectedApp?.bundle_id}
        isLoading={isLoading}
        onAppSelect={handleAppSelect}
      />

      {/* Extract Modal */}
      <Modal
        isOpen={showExtractModal}
        onClose={() => setShowExtractModal(false)}
        title="App Details"
        size="md"
      >
        {selectedApp && (
          <div>
            <div className="flex items-center gap-4 mb-4">
              <div className="w-16 h-16 rounded-ios-lg bg-ios-gray-100 dark:bg-ios-gray-700 flex items-center justify-center">
                {selectedApp.icon_data ? (
                  <img
                    src={`data:image/png;base64,${selectedApp.icon_data}`}
                    alt={selectedApp.name}
                    className="w-full h-full rounded-ios-lg object-cover"
                  />
                ) : (
                  <span className="text-2xl">📱</span>
                )}
              </div>
              <div>
                <h3 className="font-semibold text-lg">{selectedApp.name}</h3>
                <p className="text-sm text-ios-gray-500">{selectedApp.bundle_id}</p>
              </div>
            </div>

            <dl className="space-y-2 mb-6">
              <div className="flex justify-between">
                <dt className="text-sm text-ios-gray-500">Version</dt>
                <dd className="text-sm font-medium">
                  {selectedApp.short_version || selectedApp.version || 'Unknown'}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-sm text-ios-gray-500">App Size</dt>
                <dd className="text-sm font-medium">{selectedApp.size_human || 'Unknown'}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-sm text-ios-gray-500">Data Size</dt>
                <dd className="text-sm font-medium">{selectedApp.data_size_human || 'Unknown'}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-sm text-ios-gray-500">Total Size</dt>
                <dd className="text-sm font-medium">{selectedApp.total_size_human || 'Unknown'}</dd>
              </div>
            </dl>

            {selectedApp.is_extractable && (
              <Button
                onClick={handleExtract}
                className="w-full"
                disabled={!!activeTaskId}
              >
                <ArrowDownTrayIcon className="w-4 h-4 mr-2" />
                Extract IPA
              </Button>
            )}

            {!selectedApp.is_extractable && (
              <p className="text-sm text-ios-gray-500 text-center">
                This app cannot be extracted.
              </p>
            )}
          </div>
        )}
      </Modal>
    </div>
  )
}
