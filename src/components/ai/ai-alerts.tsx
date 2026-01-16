'use client'

import React, { useState } from 'react'
import { AlertTriangle, TrendingUp, Clock, Lightbulb, X, ChevronRight } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { AIInsight } from '@/types'
import { formatRelativeTime, cn } from '@/lib/utils'

interface AIAlertsProps {
  insights: AIInsight[]
  onInsightAction: (insight: AIInsight) => void
  onDismiss: (insightId: string) => void
  className?: string
}

export function AIAlerts({ insights, onInsightAction, onDismiss, className }: AIAlertsProps) {
  const [dismissedAlerts, setDismissedAlerts] = useState<Set<string>>(new Set())

  const getInsightIcon = (type: AIInsight['type']) => {
    switch (type) {
      case 'alert':
        return <AlertTriangle className="w-5 h-5" />
      case 'opportunity':
        return <TrendingUp className="w-5 h-5" />
      case 'prediction':
        return <Clock className="w-5 h-5" />
      case 'recommendation':
        return <Lightbulb className="w-5 h-5" />
      default:
        return <Lightbulb className="w-5 h-5" />
    }
  }

  const getPriorityStyles = (priority: AIInsight['priority'], type: AIInsight['type']) => {
    const baseStyles = "relative overflow-hidden"

    switch (priority) {
      case 'urgent':
        return cn(baseStyles, "bg-gradient-to-r from-red-50 to-pink-50 border-l-4 border-red-500")
      case 'high':
        return cn(baseStyles, "bg-gradient-to-r from-orange-50 to-yellow-50 border-l-4 border-orange-500")
      case 'medium':
        return cn(baseStyles, type === 'opportunity' ? "bg-gradient-to-r from-green-50 to-emerald-50 border-l-4 border-green-500" : "bg-gradient-to-r from-blue-50 to-indigo-50 border-l-4 border-blue-500")
      case 'low':
        return cn(baseStyles, "bg-gradient-to-r from-gray-50 to-slate-50 border-l-4 border-gray-400")
      default:
        return cn(baseStyles, "bg-gray-50 border-l-4 border-gray-400")
    }
  }

  const getIconColor = (type: AIInsight['type'], priority: AIInsight['priority']) => {
    switch (type) {
      case 'alert':
        return priority === 'urgent' ? 'text-red-600' : 'text-red-500'
      case 'opportunity':
        return 'text-green-600'
      case 'prediction':
        return 'text-blue-600'
      case 'recommendation':
        return 'text-yellow-600'
      default:
        return 'text-gray-600'
    }
  }

  const handleDismiss = (insightId: string, e: React.MouseEvent) => {
    e.stopPropagation()
    setDismissedAlerts(prev => new Set([...prev, insightId]))
    onDismiss(insightId)
  }

  const handleAction = (insight: AIInsight, e: React.MouseEvent) => {
    e.stopPropagation()
    onInsightAction(insight)
  }

  const visibleInsights = insights
    .filter(insight => !dismissedAlerts.has(insight.id))
    .sort((a, b) => {
      const priorityOrder = { urgent: 4, high: 3, medium: 2, low: 1 }
      return priorityOrder[b.priority] - priorityOrder[a.priority]
    })

  if (visibleInsights.length === 0) {
    return null
  }

  return (
    <div className={cn("space-y-3", className)}>
      {visibleInsights.map((insight) => (
        <Card
          key={insight.id}
          className={cn(
            "transition-all duration-300 hover:shadow-md cursor-pointer",
            getPriorityStyles(insight.priority, insight.type)
          )}
          onClick={() => onInsightAction(insight)}
        >
          <CardContent className="p-4">
            {/* Header with icon, title, and dismiss button */}
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-start space-x-3 flex-1 min-w-0">
                <div className={cn(
                  "p-2 rounded-lg bg-white shadow-sm flex-shrink-0",
                  getIconColor(insight.type, insight.priority)
                )}>
                  {getInsightIcon(insight.type)}
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold text-gray-900 text-sm break-words pr-2">
                    {insight.title}
                  </h3>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => handleDismiss(insight.id, e)}
                className="text-gray-400 hover:text-gray-600 flex-shrink-0 ml-2"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>

            {/* Priority and confidence indicators */}
            <div className="flex flex-wrap items-center gap-2 mb-3">
              {insight.priority === 'urgent' && (
                <div className="flex items-center space-x-1">
                  <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                  <span className="text-xs font-medium text-red-600 uppercase tracking-wide">
                    Urgent
                  </span>
                </div>
              )}
              <span className="text-xs text-gray-500">
                {Math.round(insight.confidence * 100)}% confident
              </span>
            </div>

            {/* Description */}
            <p className="text-sm text-gray-700 mb-4 leading-relaxed break-words">
              {insight.description}
            </p>

            {/* Footer with time and action */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <span className="text-xs text-gray-500 order-2 sm:order-1">
                {formatRelativeTime(insight.createdAt)}
              </span>

              {insight.action && (
                <div className="order-1 sm:order-2">
                  <Button
                    size="sm"
                    onClick={(e) => handleAction(insight, e)}
                    className={cn(
                      "text-xs h-7 w-full sm:w-auto",
                      insight.priority === 'urgent' ? "bg-red-600 hover:bg-red-700" :
                      insight.type === 'opportunity' ? "bg-green-600 hover:bg-green-700" :
                      "bg-blue-600 hover:bg-blue-700"
                    )}
                  >
                    {insight.action}
                    <ChevronRight className="w-3 h-3 ml-1" />
                  </Button>
                </div>
              )}
            </div>

            {/* Priority indicator pulse effect for urgent items */}
            {insight.priority === 'urgent' && (
              <div className="absolute inset-0 border border-red-300 rounded-lg animate-pulse opacity-50"></div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

export function AIAlertsBanner({ insights, onInsightAction, className }: {
  insights: AIInsight[]
  onInsightAction: (insight: AIInsight) => void
  className?: string
}) {
  const urgentInsights = insights.filter(i => i.priority === 'urgent')
  const highPriorityInsights = insights.filter(i => i.priority === 'high')

  if (urgentInsights.length === 0 && highPriorityInsights.length === 0) {
    return null
  }

  return (
    <div className={cn("mb-6", className)}>
      {urgentInsights.map((insight) => (
        <div
          key={insight.id}
          className="bg-gradient-to-r from-red-100 to-pink-100 border border-red-200 rounded-lg p-4 mb-3 shadow-sm"
        >
          <div className="flex items-start space-x-3">
            <div className="flex items-center space-x-2 flex-shrink-0">
              <AlertTriangle className="w-5 h-5 text-red-600" />
              <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
            </div>

            <div className="flex-1 min-w-0">
              <div className="mb-2">
                <span className="text-sm font-semibold text-red-900 block">⚠️ AI Alert:</span>
                <span className="text-sm text-red-800 break-words">{insight.title}</span>
              </div>
              <p className="text-xs text-red-700 break-words mb-3">{insight.description}</p>

              {insight.action && (
                <Button
                  size="sm"
                  onClick={() => onInsightAction(insight)}
                  className="bg-red-600 hover:bg-red-700 text-white text-xs w-full sm:w-auto"
                >
                  {insight.action}
                </Button>
              )}
            </div>
          </div>
        </div>
      ))}

      {highPriorityInsights.slice(0, 2).map((insight) => (
        <div
          key={insight.id}
          className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-3 mb-2 shadow-sm"
        >
          <div className="flex flex-col sm:flex-row sm:items-center space-y-3 sm:space-y-0 sm:space-x-3">
            <div className="flex items-start space-x-3 flex-1 min-w-0">
              <div className="p-1 bg-blue-100 rounded flex-shrink-0">
                {getInsightIcon(insight.type)}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-medium text-blue-900 mb-1">
                  {insight.type === 'opportunity' ? '💡 AI Opportunity:' : '🎯 AI Prediction:'}
                </div>
                <span className="text-sm text-blue-800 break-words">{insight.title}</span>
              </div>
            </div>

            {insight.action && (
              <div className="flex-shrink-0">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => onInsightAction(insight)}
                  className="text-xs border-blue-300 text-blue-700 hover:bg-blue-100 w-full sm:w-auto"
                >
                  {insight.action}
                </Button>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  )

  function getInsightIcon(type: AIInsight['type']) {
    switch (type) {
      case 'alert':
        return <AlertTriangle className="w-4 h-4 text-blue-600" />
      case 'opportunity':
        return <TrendingUp className="w-4 h-4 text-blue-600" />
      case 'prediction':
        return <Clock className="w-4 h-4 text-blue-600" />
      case 'recommendation':
        return <Lightbulb className="w-4 h-4 text-blue-600" />
      default:
        return <Lightbulb className="w-4 h-4 text-blue-600" />
    }
  }
}