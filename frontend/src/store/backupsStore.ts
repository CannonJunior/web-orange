/**
 * Backups state store using Zustand.
 */

import { create } from 'zustand'
import {
  BackupInfo,
  BackupCreateRequest,
  BackupRestoreRequest,
  listBackups,
  createBackup,
  deleteBackup,
  restoreBackup,
} from '../api/backups'

interface BackupsState {
  backups: BackupInfo[]
  selectedBackup: BackupInfo | null
  isLoading: boolean
  error: string | null
  activeTaskId: string | null

  // Actions
  fetchBackups: () => Promise<void>
  selectBackup: (backupId: string | null) => void
  createBackup: (request: BackupCreateRequest) => Promise<string | null>
  deleteBackup: (backupId: string) => Promise<boolean>
  restoreBackup: (backupId: string, request: BackupRestoreRequest) => Promise<string | null>
  setActiveTask: (taskId: string | null) => void
  clearError: () => void
}

export const useBackupsStore = create<BackupsState>((set, get) => ({
  backups: [],
  selectedBackup: null,
  isLoading: false,
  error: null,
  activeTaskId: null,

  fetchBackups: async () => {
    set({ isLoading: true, error: null })
    try {
      const backups = await listBackups()
      set({ backups, isLoading: false })
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : 'Failed to fetch backups',
        isLoading: false,
      })
    }
  },

  selectBackup: (backupId) => {
    if (!backupId) {
      set({ selectedBackup: null })
      return
    }

    const { backups } = get()
    const backup = backups.find(b => b.backup_id === backupId)
    set({ selectedBackup: backup || null })
  },

  createBackup: async (request) => {
    set({ isLoading: true, error: null })
    try {
      const result = await createBackup(request)
      set({ activeTaskId: result.task_id, isLoading: false })
      return result.task_id
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : 'Failed to create backup',
        isLoading: false,
      })
      return null
    }
  },

  deleteBackup: async (backupId) => {
    set({ isLoading: true, error: null })
    try {
      await deleteBackup(backupId)
      await get().fetchBackups()
      return true
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : 'Failed to delete backup',
        isLoading: false,
      })
      return false
    }
  },

  restoreBackup: async (backupId, request) => {
    set({ isLoading: true, error: null })
    try {
      const result = await restoreBackup(backupId, request)
      set({ activeTaskId: result.task_id, isLoading: false })
      return result.task_id
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : 'Failed to restore backup',
        isLoading: false,
      })
      return null
    }
  },

  setActiveTask: (taskId) => set({ activeTaskId: taskId }),
  clearError: () => set({ error: null }),
}))
