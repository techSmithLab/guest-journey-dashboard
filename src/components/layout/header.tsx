import React from 'react'
import { formatCurrency } from '@/lib/utils'
import { DashboardMetrics, Guest } from '@/types'

interface HeaderProps {
  currentGuest?: Guest
  metrics: DashboardMetrics
}

export function Header({ currentGuest, metrics }: HeaderProps) {
  return (
    <div className="px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">
              Guest Journey Dashboard
            </h1>
            {currentGuest && (
              <p className="text-sm text-gray-600">
                Viewing journey for {currentGuest.name} • Room {currentGuest.roomNumber}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center space-x-8">
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900">
              {metrics.activeConversations}
            </div>
            <div className="text-xs text-gray-600">Active Chats</div>
          </div>

          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">
              {metrics.avgSatisfactionScore.toFixed(1)}
            </div>
            <div className="text-xs text-gray-600">Avg Satisfaction</div>
          </div>

          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">
              {formatCurrency(metrics.totalRevenue)}
            </div>
            <div className="text-xs text-gray-600">Revenue Today</div>
          </div>

          {metrics.pendingAlerts > 0 && (
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600">
                {metrics.pendingAlerts}
              </div>
              <div className="text-xs text-gray-600">Urgent Alerts</div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}