/**
 * Settings state store using Zustand with persistence.
 */

import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type Theme = 'light' | 'dark' | 'system'

interface SettingsState {
  theme: Theme
  serverUrl: string
  autoRefresh: boolean
  refreshInterval: number

  // Actions
  setTheme: (theme: Theme) => void
  setServerUrl: (url: string) => void
  setAutoRefresh: (enabled: boolean) => void
  setRefreshInterval: (interval: number) => void
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      theme: 'system',
      serverUrl: 'http://localhost:9091',
      autoRefresh: true,
      refreshInterval: 5000,

      setTheme: (theme) => set({ theme }),
      setServerUrl: (serverUrl) => set({ serverUrl }),
      setAutoRefresh: (autoRefresh) => set({ autoRefresh }),
      setRefreshInterval: (refreshInterval) => set({ refreshInterval }),
    }),
    {
      name: 'web-orange-settings',
    }
  )
)
