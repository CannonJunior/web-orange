/**
 * Backups page for managing device backups.
 */

import { useEffect, useState } from 'react'
import { useBackupsStore, useDevicesStore } from '../store'
import { BackupList } from '../components/backups'
import { Button, Modal, Progress } from '../components/common'
import { PlusIcon, ArrowPathIcon } from '@heroicons/react/24/outline'
import { useWebSocket } from '../hooks'

export default function BackupsPage() {
  const {
    backups,
    selectedBackup,
    isLoading,
    error,
    activeTaskId,
    fetchBackups,
    selectBackup,
    createBackup,
    deleteBackup,
    restoreBackup,
    clearError,
  } = useBackupsStore()

  const { selectedDevice } = useDevicesStore()

  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showDetailsModal, setShowDetailsModal] = useState(false)
  const [progress, setProgress] = useState(0)
  const [progressStatus, setProgressStatus] = useState('')

  // WebSocket for progress updates
  const { subscribeToTask, isConnected } = useWebSocket({
    onProgress: (taskId, data) => {
      if (taskId === activeTaskId) {
        setProgress(data.percent)
        setProgressStatus(data.status || '')
      }
    },
    onTaskComplete: (taskId) => {
      if (taskId === activeTaskId) {
        setProgress(100)
        setProgressStatus('Complete')
        fetchBackups()
      }
    },
  })

  useEffect(() => {
    fetchBackups()
    clearError()
  }, [fetchBackups, clearError])

  useEffect(() => {
    if (activeTaskId && isConnected) {
      subscribeToTask(activeTaskId)
    }
  }, [activeTaskId, isConnected, subscribeToTask])

  const handleCreateBackup = async () => {
    const udid = selectedDevice?.udid
    const taskId = await createBackup({ udid, full: true })
    if (taskId) {
      setProgress(0)
      setProgressStatus('Starting backup...')
    }
    setShowCreateModal(false)
  }

  const handleDeleteBackup = async () => {
    if (selectedBackup) {
      await deleteBackup(selectedBackup.backup_id)
      setShowDetailsModal(false)
    }
  }

  const handleRestoreBackup = async () => {
    if (selectedBackup) {
      const udid = selectedDevice?.udid
      const taskId = await restoreBackup(selectedBackup.backup_id, { udid })
      if (taskId) {
        setProgress(0)
        setProgressStatus('Starting restore...')
      }
      setShowDetailsModal(false)
    }
  }

  return (
    <div className="p-4">
      <div className="flex justify-between items-center mb-4">
        <p className="text-sm text-ios-gray-500 dark:text-ios-gray-400">
          {backups.length} backup{backups.length !== 1 ? 's' : ''}
        </p>
        <div className="flex gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => fetchBackups()}
            disabled={isLoading}
          >
            <ArrowPathIcon className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </Button>
          <Button
            size="sm"
            onClick={() => setShowCreateModal(true)}
            disabled={!selectedDevice?.paired}
          >
            <PlusIcon className="w-4 h-4 mr-1" />
            New Backup
          </Button>
        </div>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-ios-red/10 text-ios-red rounded-ios text-sm">
          {error}
        </div>
      )}

      {activeTaskId && (
        <div className="mb-4 p-4 bg-white dark:bg-ios-gray-800 rounded-ios shadow-ios">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-ios-gray-900 dark:text-white">
              {progressStatus || 'Processing...'}
            </span>
            <span className="text-sm text-ios-gray-500">{Math.round(progress)}%</span>
          </div>
          <Progress value={progress} />
        </div>
      )}

      <BackupList
        backups={backups}
        selectedId={selectedBackup?.backup_id}
        isLoading={isLoading}
        onBackupSelect={(backup) => {
          selectBackup(backup.backup_id)
          setShowDetailsModal(true)
        }}
      />

      {/* Create Backup Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Create Backup"
        size="sm"
      >
        <div className="text-center py-4">
          <p className="text-sm text-ios-gray-600 dark:text-ios-gray-400 mb-4">
            Create a full backup of {selectedDevice?.name || 'your device'}?
          </p>
          <div className="flex gap-3 justify-center">
            <Button variant="secondary" onClick={() => setShowCreateModal(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreateBackup}>
              Create Backup
            </Button>
          </div>
        </div>
      </Modal>

      {/* Backup Details Modal */}
      <Modal
        isOpen={showDetailsModal}
        onClose={() => setShowDetailsModal(false)}
        title="Backup Details"
        size="md"
      >
        {selectedBackup && (
          <div>
            <dl className="space-y-3">
              <div>
                <dt className="text-sm text-ios-gray-500">Device</dt>
                <dd className="font-medium">{selectedBackup.device_name}</dd>
              </div>
              <div>
                <dt className="text-sm text-ios-gray-500">iOS Version</dt>
                <dd className="font-medium">{selectedBackup.ios_version || 'Unknown'}</dd>
              </div>
              <div>
                <dt className="text-sm text-ios-gray-500">Size</dt>
                <dd className="font-medium">{selectedBackup.size_human || 'Unknown'}</dd>
              </div>
              <div>
                <dt className="text-sm text-ios-gray-500">Encrypted</dt>
                <dd className="font-medium">{selectedBackup.is_encrypted ? 'Yes' : 'No'}</dd>
              </div>
            </dl>
            <div className="flex gap-3 mt-6">
              <Button variant="danger" onClick={handleDeleteBackup}>
                Delete
              </Button>
              <Button
                onClick={handleRestoreBackup}
                disabled={!selectedDevice?.paired}
              >
                Restore to Device
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
