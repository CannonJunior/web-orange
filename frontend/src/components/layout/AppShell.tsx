/**
 * Main application shell with iOS-style tab navigation.
 */

import { ReactNode } from 'react'
import { TabBar } from './TabBar'
import { Header } from './Header'

interface AppShellProps {
  children: ReactNode
}

export default function AppShell({ children }: AppShellProps) {
  return (
    <div className="min-h-screen flex flex-col bg-ios-gray-100 dark:bg-ios-gray-900">
      <Header />
      <main className="flex-1 overflow-auto pb-20">
        {children}
      </main>
      <TabBar />
    </div>
  )
}
