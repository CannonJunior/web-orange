/**
 * Files page for browsing and transferring files.
 */

import { useEffect, useState } from 'react'
import { useFilesStore, useDevicesStore } from '../store'
import { CategoryTabs, FileList } from '../components/files'
import { Button, Progress, EmptyState } from '../components/common'
import { ArrowDownTrayIcon, DevicePhoneMobileIcon } from '@heroicons/react/24/outline'
import { useWebSocket } from '../hooks'

export default function FilesPage() {
  const {
    categories,
    selectedCategory,
    files,
    selectedFiles,
    isLoading,
    error,
    activeTaskId,
    fetchCategories,
    selectCategory,
    browseFiles,
    toggleFileSelection,
    clearSelection,
    pullCategory,
    clearError,
  } = useFilesStore()

  const { selectedDevice } = useDevicesStore()
  const [progress, setProgress] = useState(0)
  const [progressStatus, setProgressStatus] = useState('')

  const { subscribeToTask, isConnected } = useWebSocket({
    onProgress: (taskId, data) => {
      if (taskId === activeTaskId) {
        setProgress(data.percent)
        setProgressStatus(data.current_file || '')
      }
    },
    onTaskComplete: (taskId) => {
      if (taskId === activeTaskId) {
        setProgress(100)
        setProgressStatus('Complete')
      }
    },
  })

  useEffect(() => {
    fetchCategories()
    clearError()
  }, [fetchCategories, clearError])

  useEffect(() => {
    if (selectedCategory && selectedDevice?.paired) {
      browseFiles(selectedDevice.udid, selectedCategory.id)
    }
  }, [selectedCategory, selectedDevice, browseFiles])

  useEffect(() => {
    if (activeTaskId && isConnected) {
      subscribeToTask(activeTaskId)
    }
  }, [activeTaskId, isConnected, subscribeToTask])

  const handleDownloadCategory = async () => {
    if (!selectedCategory || !selectedDevice) return

    const taskId = await pullCategory({
      udid: selectedDevice.udid,
      category_id: selectedCategory.id,
      local_path: `~/Downloads/${selectedCategory.name}`,
    })

    if (taskId) {
      setProgress(0)
      setProgressStatus('Starting download...')
    }
  }

  if (!selectedDevice?.paired) {
    return (
      <div className="p-4">
        <EmptyState
          icon={<DevicePhoneMobileIcon className="w-12 h-12" />}
          title="No device selected"
          description="Select a paired device from the Devices tab to browse files."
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

      <CategoryTabs
        categories={categories}
        selectedId={selectedCategory?.id}
        onSelect={(category) => selectCategory(category.id)}
      />

      {activeTaskId && (
        <div className="my-4 p-4 bg-white dark:bg-ios-gray-800 rounded-ios shadow-ios">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-ios-gray-900 dark:text-white truncate">
              {progressStatus || 'Downloading...'}
            </span>
            <span className="text-sm text-ios-gray-500">{Math.round(progress)}%</span>
          </div>
          <Progress value={progress} />
        </div>
      )}

      {selectedCategory && (
        <div className="mt-4">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h2 className="font-semibold text-ios-gray-900 dark:text-white">
                {selectedCategory.name}
              </h2>
              <p className="text-sm text-ios-gray-500">
                {selectedCategory.description}
              </p>
            </div>
            <Button
              size="sm"
              onClick={handleDownloadCategory}
              disabled={isLoading || !!activeTaskId}
            >
              <ArrowDownTrayIcon className="w-4 h-4 mr-1" />
              Download All
            </Button>
          </div>

          {selectedFiles.length > 0 && (
            <div className="mb-4 flex items-center justify-between p-3 bg-ios-blue/10 rounded-ios">
              <span className="text-sm text-ios-blue font-medium">
                {selectedFiles.length} file{selectedFiles.length !== 1 ? 's' : ''} selected
              </span>
              <Button variant="ghost" size="sm" onClick={clearSelection}>
                Clear
              </Button>
            </div>
          )}

          <FileList
            files={files}
            selectedPaths={selectedFiles}
            isLoading={isLoading}
            onToggleSelection={toggleFileSelection}
          />
        </div>
      )}
    </div>
  )
}
