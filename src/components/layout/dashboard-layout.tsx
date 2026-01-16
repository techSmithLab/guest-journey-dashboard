import React from 'react'
import { cn } from '@/lib/utils'

interface DashboardLayoutProps {
  children: React.ReactNode
  sidebar: React.ReactNode
  rightPanel: React.ReactNode
  header?: React.ReactNode
  className?: string
}

export function DashboardLayout({
  children,
  sidebar,
  rightPanel,
  header,
  className
}: DashboardLayoutProps) {
  return (
    <div className={cn("min-h-screen bg-white", className)}>
      {header && (
        <header className="border-b border-gray-200 bg-white">
          {header}
        </header>
      )}

      <div className="flex h-screen">
        <aside className="w-64 border-r border-gray-200 bg-gray-50/50">
          {sidebar}
        </aside>

        <main className="flex-1 overflow-hidden">
          {children}
        </main>

        <aside className="w-80 border-l border-gray-200 bg-gray-50/50">
          {rightPanel}
        </aside>
      </div>
    </div>
  )
}