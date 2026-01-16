import React from 'react'
import { AlertTriangle, TrendingUp, Lightbulb, Clock, DollarSign, MessageCircle } from 'lucide-react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { AIInsight, DashboardMetrics, Guest } from '@/types'
import { formatCurrency, formatRelativeTime } from '@/lib/utils'

interface RightPanelProps {
  metrics: DashboardMetrics
  currentGuest?: Guest
  aiInsights: AIInsight[]
  onInsightAction?: (insight: AIInsight) => void
}

export function RightPanel({ metrics, currentGuest, aiInsights, onInsightAction }: RightPanelProps) {
  const getInsightIcon = (type: AIInsight['type']) => {
    switch (type) {
      case 'alert':
        return <AlertTriangle className="w-4 h-4 text-red-500" />
      case 'opportunity':
        return <TrendingUp className="w-4 h-4 text-green-500" />
      case 'prediction':
        return <Clock className="w-4 h-4 text-blue-500" />
      case 'recommendation':
        return <Lightbulb className="w-4 h-4 text-yellow-500" />
      default:
        return <Lightbulb className="w-4 h-4 text-gray-500" />
    }
  }

  const getPriorityColor = (priority: AIInsight['priority']) => {
    switch (priority) {
      case 'urgent':
        return 'border-l-red-500 bg-red-50'
      case 'high':
        return 'border-l-orange-500 bg-orange-50'
      case 'medium':
        return 'border-l-yellow-500 bg-yellow-50'
      case 'low':
        return 'border-l-blue-500 bg-blue-50'
      default:
        return 'border-l-gray-500 bg-gray-50'
    }
  }

  const sortedInsights = aiInsights.sort((a, b) => {
    const priorityOrder = { urgent: 4, high: 3, medium: 2, low: 1 }
    return priorityOrder[b.priority] - priorityOrder[a.priority]
  })

  return (
    <div className="h-full flex flex-col p-4 space-y-6">
      {/* Current Guest Info */}
      {currentGuest && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center space-x-2">
              <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white font-semibold">
                {currentGuest.name.split(' ').map(n => n[0]).join('')}
              </div>
              <div>
                <div className="text-gray-900">{currentGuest.name}</div>
                <div className="text-sm text-gray-600 font-normal">Room {currentGuest.roomNumber}</div>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-xs text-gray-500 uppercase tracking-wide">Total Spend</div>
                <div className="text-lg font-semibold text-green-600">
                  {formatCurrency(currentGuest.totalSpend)}
                </div>
              </div>
              <div>
                <div className="text-xs text-gray-500 uppercase tracking-wide">Satisfaction</div>
                <div className="text-lg font-semibold text-blue-600">
                  {currentGuest.satisfactionScore.toFixed(1)}/5
                </div>
              </div>
            </div>
            <div className="text-xs text-gray-500">
              Check-in: {formatRelativeTime(currentGuest.checkIn)}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Key Metrics */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Today's Metrics</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center">
              <div className="flex items-center justify-center space-x-1">
                <MessageCircle className="w-4 h-4 text-blue-500" />
                <span className="text-2xl font-bold text-gray-900">
                  {metrics.activeConversations}
                </span>
              </div>
              <div className="text-xs text-gray-600">Active Chats</div>
            </div>

            <div className="text-center">
              <div className="flex items-center justify-center space-x-1">
                <DollarSign className="w-4 h-4 text-green-500" />
                <span className="text-lg font-bold text-green-600">
                  {formatCurrency(metrics.totalRevenue).replace('$', '')}
                </span>
              </div>
              <div className="text-xs text-gray-600">Revenue</div>
            </div>
          </div>

          <div className="pt-2 border-t border-gray-100">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Avg Response Time</span>
              <span className="text-sm font-medium text-gray-900">
                {metrics.responseTime}min
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* AI Insights */}
      <div className="flex-1 flex flex-col">
        <h3 className="text-base font-semibold text-gray-900 mb-3">
          AI Insights
          {sortedInsights.length > 0 && (
            <span className="ml-2 px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
              {sortedInsights.length}
            </span>
          )}
        </h3>

        <div className="flex-1 overflow-y-auto space-y-3">
          {sortedInsights.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Lightbulb className="w-8 h-8 mx-auto mb-2 text-gray-300" />
              <p className="text-sm">No AI insights available</p>
            </div>
          ) : (
            sortedInsights.map((insight) => (
              <Card key={insight.id} className={`border-l-4 ${getPriorityColor(insight.priority)}`}>
                <CardContent className="p-4">
                  <div className="flex items-start space-x-2">
                    {getInsightIcon(insight.type)}
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-medium text-gray-900 mb-1">
                        {insight.title}
                      </h4>
                      <p className="text-xs text-gray-600 mb-2">
                        {insight.description}
                      </p>

                      <div className="flex items-center justify-between">
                        <span className="text-xs text-gray-500">
                          {Math.round(insight.confidence * 100)}% confidence
                        </span>
                        <span className="text-xs text-gray-400">
                          {formatRelativeTime(insight.createdAt)}
                        </span>
                      </div>

                      {insight.action && onInsightAction && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="mt-2 text-xs"
                          onClick={() => onInsightAction(insight)}
                        >
                          {insight.action}
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  )
}