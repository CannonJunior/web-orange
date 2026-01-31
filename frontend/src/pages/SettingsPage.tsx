/**
 * Settings page for app configuration.
 */

import { useSettingsStore, Theme } from '../store'
import { Card, CardContent } from '../components/common'
import {
  SunIcon,
  MoonIcon,
  ComputerDesktopIcon,
  ServerIcon,
  ArrowPathIcon,
} from '@heroicons/react/24/outline'

const themeOptions: { value: Theme; label: string; icon: typeof SunIcon }[] = [
  { value: 'light', label: 'Light', icon: SunIcon },
  { value: 'dark', label: 'Dark', icon: MoonIcon },
  { value: 'system', label: 'System', icon: ComputerDesktopIcon },
]

export default function SettingsPage() {
  const {
    theme,
    serverUrl,
    autoRefresh,
    refreshInterval,
    setTheme,
    setAutoRefresh,
    setRefreshInterval,
  } = useSettingsStore()

  return (
    <div className="p-4 space-y-6">
      {/* Appearance */}
      <section>
        <h2 className="text-sm font-semibold text-ios-gray-500 dark:text-ios-gray-400 uppercase tracking-wide mb-3 px-1">
          Appearance
        </h2>
        <Card>
          <CardContent className="p-0">
            <div className="divide-y divide-ios-gray-200 dark:divide-ios-gray-700">
              {themeOptions.map((option) => {
                const Icon = option.icon
                const isSelected = theme === option.value

                return (
                  <button
                    key={option.value}
                    onClick={() => setTheme(option.value)}
                    className="w-full flex items-center justify-between px-4 py-3 hover:bg-ios-gray-50 dark:hover:bg-ios-gray-700/50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <Icon className="w-5 h-5 text-ios-gray-500 dark:text-ios-gray-400" />
                      <span className="text-ios-gray-900 dark:text-white">{option.label}</span>
                    </div>
                    {isSelected && (
                      <svg className="w-5 h-5 text-ios-blue" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    )}
                  </button>
                )
              })}
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Connection */}
      <section>
        <h2 className="text-sm font-semibold text-ios-gray-500 dark:text-ios-gray-400 uppercase tracking-wide mb-3 px-1">
          Connection
        </h2>
        <Card>
          <CardContent className="p-0">
            <div className="divide-y divide-ios-gray-200 dark:divide-ios-gray-700">
              <div className="flex items-center justify-between px-4 py-3">
                <div className="flex items-center gap-3">
                  <ServerIcon className="w-5 h-5 text-ios-gray-500 dark:text-ios-gray-400" />
                  <div>
                    <span className="text-ios-gray-900 dark:text-white">Server URL</span>
                    <p className="text-sm text-ios-gray-500">{serverUrl}</p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Auto Refresh */}
      <section>
        <h2 className="text-sm font-semibold text-ios-gray-500 dark:text-ios-gray-400 uppercase tracking-wide mb-3 px-1">
          Refresh
        </h2>
        <Card>
          <CardContent className="p-0">
            <div className="divide-y divide-ios-gray-200 dark:divide-ios-gray-700">
              <div className="flex items-center justify-between px-4 py-3">
                <div className="flex items-center gap-3">
                  <ArrowPathIcon className="w-5 h-5 text-ios-gray-500 dark:text-ios-gray-400" />
                  <span className="text-ios-gray-900 dark:text-white">Auto Refresh Devices</span>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={autoRefresh}
                    onChange={(e) => setAutoRefresh(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-ios-gray-300 dark:bg-ios-gray-600 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-ios-green"></div>
                </label>
              </div>

              {autoRefresh && (
                <div className="px-4 py-3">
                  <label className="text-sm text-ios-gray-600 dark:text-ios-gray-400 mb-2 block">
                    Refresh Interval
                  </label>
                  <select
                    value={refreshInterval}
                    onChange={(e) => setRefreshInterval(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-ios-gray-100 dark:bg-ios-gray-800 rounded-ios text-ios-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-ios-blue"
                  >
                    <option value={3000}>3 seconds</option>
                    <option value={5000}>5 seconds</option>
                    <option value={10000}>10 seconds</option>
                    <option value={30000}>30 seconds</option>
                    <option value={60000}>1 minute</option>
                  </select>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </section>

      {/* About */}
      <section>
        <h2 className="text-sm font-semibold text-ios-gray-500 dark:text-ios-gray-400 uppercase tracking-wide mb-3 px-1">
          About
        </h2>
        <Card>
          <CardContent>
            <div className="text-center">
              <h3 className="text-lg font-semibold text-ios-gray-900 dark:text-white">
                Web Orange
              </h3>
              <p className="text-sm text-ios-gray-500 mt-1">Version 1.0.0</p>
              <p className="text-sm text-ios-gray-400 mt-2">
                iOS file transfer and backup management
              </p>
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  )
}
