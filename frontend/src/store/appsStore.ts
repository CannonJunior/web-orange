/**
 * Apps state store using Zustand.
 */

import { create } from 'zustand'
import {
  AppInfo,
  AppType,
  ExtractRequest,
  listApps,
  searchApps,
  extractIpa,
} from '../api/apps'

interface AppsState {
  apps: AppInfo[]
  filteredApps: AppInfo[]
  selectedApp: AppInfo | null
  appTypeFilter: AppType
  searchQuery: string
  isLoading: boolean
  error: string | null
  activeTaskId: string | null

  // Actions
  fetchApps: (udid: string, calculateSizes?: boolean) => Promise<void>
  setAppTypeFilter: (appType: AppType) => void
  setSearchQuery: (query: string) => void
  searchApps: (udid: string, query: string) => Promise<void>
  selectApp: (bundleId: string | null) => void
  extractIpa: (bundleId: string, request: ExtractRequest) => Promise<string | null>
  setActiveTask: (taskId: string | null) => void
  clearError: () => void
}

export const useAppsStore = create<AppsState>((set, get) => ({
  apps: [],
  filteredApps: [],
  selectedApp: null,
  appTypeFilter: 'user',
  searchQuery: '',
  isLoading: false,
  error: null,
  activeTaskId: null,

  fetchApps: async (udid, calculateSizes = true) => {
    set({ isLoading: true, error: null })
    try {
      const { appTypeFilter } = get()
      const apps = await listApps(udid, appTypeFilter, calculateSizes)
      set({ apps, filteredApps: apps, isLoading: false })
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : 'Failed to fetch apps',
        isLoading: false,
      })
    }
  },

  setAppTypeFilter: (appType) => {
    set({ appTypeFilter: appType })
  },

  setSearchQuery: (query) => {
    const { apps } = get()
    const filtered = query
      ? apps.filter(
          app =>
            app.name.toLowerCase().includes(query.toLowerCase()) ||
            app.bundle_id.toLowerCase().includes(query.toLowerCase())
        )
      : apps
    set({ searchQuery: query, filteredApps: filtered })
  },

  searchApps: async (udid, query) => {
    if (!query.trim()) {
      const { apps } = get()
      set({ filteredApps: apps, searchQuery: '' })
      return
    }

    set({ isLoading: true, error: null, searchQuery: query })
    try {
      const results = await searchApps(udid, query)
      set({ filteredApps: results, isLoading: false })
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : 'Search failed',
        isLoading: false,
      })
    }
  },

  selectApp: (bundleId) => {
    if (!bundleId) {
      set({ selectedApp: null })
      return
    }

    const { apps } = get()
    const app = apps.find(a => a.bundle_id === bundleId)
    set({ selectedApp: app || null })
  },

  extractIpa: async (bundleId, request) => {
    set({ isLoading: true, error: null })
    try {
      const result = await extractIpa(bundleId, request)
      set({ activeTaskId: result.task_id, isLoading: false })
      return result.task_id
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : 'Failed to extract IPA',
        isLoading: false,
      })
      return null
    }
  },

  setActiveTask: (taskId) => set({ activeTaskId: taskId }),
  clearError: () => set({ error: null }),
}))
