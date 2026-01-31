import { Routes, Route, Navigate } from 'react-router-dom'
import { useEffect } from 'react'
import AppShell from './components/layout/AppShell'
import DevicesPage from './pages/DevicesPage'
import BackupsPage from './pages/BackupsPage'
import FilesPage from './pages/FilesPage'
import AppsPage from './pages/AppsPage'
import SettingsPage from './pages/SettingsPage'
import { useSettingsStore } from './store/settingsStore'

function App() {
  const { theme } = useSettingsStore()

  // Apply dark mode class to document
  useEffect(() => {
    const isDark = theme === 'dark' ||
      (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)

    document.documentElement.classList.toggle('dark', isDark)
  }, [theme])

  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<Navigate to="/devices" replace />} />
        <Route path="/devices" element={<DevicesPage />} />
        <Route path="/backups" element={<BackupsPage />} />
        <Route path="/files" element={<FilesPage />} />
        <Route path="/apps" element={<AppsPage />} />
        <Route path="/settings" element={<SettingsPage />} />
      </Routes>
    </AppShell>
  )
}

export default App
