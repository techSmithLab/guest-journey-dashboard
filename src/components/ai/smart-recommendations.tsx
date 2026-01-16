'use client'

import React, { useState } from 'react'
import { Sparkles, Clock, TrendingUp, Users, Phone, MessageSquare, Gift, Zap } from 'lucide-react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { AIInsight, Guest } from '@/types'
import { formatRelativeTime, cn } from '@/lib/utils'

interface SmartRecommendationsProps {
  guest?: Guest
  insights: AIInsight[]
  onActionTaken: (insightId: string, action: string) => Promise<void>
  className?: string
}

interface ActionCard {
  id: string
  title: string
  description: string
  action: string
  priority: 'urgent' | 'high' | 'medium' | 'low'
  confidence: number
  icon: React.ReactNode
  estimatedSuccessRate?: number
  estimatedResponseTime?: string
  tags: string[]
  type: 'communication' | 'service' | 'upsell' | 'retention'
}

export function SmartRecommendations({ guest, insights, onActionTaken, className }: SmartRecommendationsProps) {
  const [processingActions, setProcessingActions] = useState<Set<string>>(new Set())

  const transformInsightsToActionCards = (insights: AIInsight[]): ActionCard[] => {
    return insights
      .filter(insight => insight.action && !insight.isResolved)
      .map(insight => {
        const actionCard: ActionCard = {
          id: insight.id,
          title: insight.title,
          description: insight.description,
          action: insight.action!,
          priority: insight.priority,
          confidence: insight.confidence,
          icon: getActionIcon(insight.type, insight.title),
          tags: extractTags(insight.description),
          type: determineActionType(insight.type, insight.description)
        }

        // Add specific enhancements based on action type
        if (insight.type === 'opportunity') {
          actionCard.estimatedSuccessRate = Math.round(insight.confidence * 100)
        }

        if (insight.priority === 'urgent') {
          actionCard.estimatedResponseTime = '15 minutes'
        } else if (insight.priority === 'high') {
          actionCard.estimatedResponseTime = '1 hour'
        }

        return actionCard
      })
      .sort((a, b) => {
        const priorityOrder = { urgent: 4, high: 3, medium: 2, low: 1 }
        return priorityOrder[b.priority] - priorityOrder[a.priority]
      })
  }

  const handleActionClick = async (actionCard: ActionCard) => {
    setProcessingActions(prev => new Set([...prev, actionCard.id]))

    try {
      await onActionTaken(actionCard.id, actionCard.action)
    } catch (error) {
      console.error('Error executing action:', error)
    } finally {
      setProcessingActions(prev => {
        const newSet = new Set(prev)
        newSet.delete(actionCard.id)
        return newSet
      })
    }
  }

  const getActionIcon = (type: AIInsight['type'], title: string) => {
    if (title.toLowerCase().includes('call') || title.toLowerCase().includes('phone')) {
      return <Phone className="w-5 h-5" />
    }
    if (title.toLowerCase().includes('message') || title.toLowerCase().includes('text')) {
      return <MessageSquare className="w-5 h-5" />
    }
    if (title.toLowerCase().includes('offer') || title.toLowerCase().includes('package')) {
      return <Gift className="w-5 h-5" />
    }

    switch (type) {
      case 'alert':
        return <Zap className="w-5 h-5" />
      case 'opportunity':
        return <TrendingUp className="w-5 h-5" />
      case 'prediction':
        return <Clock className="w-5 h-5" />
      case 'recommendation':
        return <Sparkles className="w-5 h-5" />
      default:
        return <Sparkles className="w-5 h-5" />
    }
  }

  const determineActionType = (type: AIInsight['type'], description: string): ActionCard['type'] => {
    if (description.toLowerCase().includes('call') || description.toLowerCase().includes('message')) {
      return 'communication'
    }
    if (description.toLowerCase().includes('offer') || description.toLowerCase().includes('upgrade')) {
      return 'upsell'
    }
    if (description.toLowerCase().includes('retention') || description.toLowerCase().includes('satisfaction')) {
      return 'retention'
    }
    return 'service'
  }

  const extractTags = (description: string): string[] => {
    const tags = []
    if (description.toLowerCase().includes('spa')) tags.push('spa')
    if (description.toLowerCase().includes('dining')) tags.push('dining')
    if (description.toLowerCase().includes('room')) tags.push('room')
    if (description.toLowerCase().includes('urgent')) tags.push('urgent')
    if (description.toLowerCase().includes('complaint')) tags.push('complaint')
    return tags
  }

  const getPriorityColor = (priority: ActionCard['priority']) => {
    switch (priority) {
      case 'urgent':
        return 'border-red-500 bg-gradient-to-br from-red-50 to-pink-50'
      case 'high':
        return 'border-orange-500 bg-gradient-to-br from-orange-50 to-yellow-50'
      case 'medium':
        return 'border-blue-500 bg-gradient-to-br from-blue-50 to-indigo-50'
      case 'low':
        return 'border-gray-300 bg-gradient-to-br from-gray-50 to-slate-50'
    }
  }

  const getTypeColor = (type: ActionCard['type']) => {
    switch (type) {
      case 'communication':
        return 'text-blue-600 bg-blue-100'
      case 'service':
        return 'text-green-600 bg-green-100'
      case 'upsell':
        return 'text-purple-600 bg-purple-100'
      case 'retention':
        return 'text-orange-600 bg-orange-100'
    }
  }

  const actionCards = transformInsightsToActionCards(insights)

  return (
    <div className={cn("space-y-4", className)}>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
            <Sparkles className="w-5 h-5 text-blue-600" />
            <span>Smart Action Recommendations</span>
          </h2>
          <p className="text-sm text-gray-600">
            {guest ? `AI-suggested actions for ${guest.name}` : 'AI-suggested actions for all guests'}
          </p>
        </div>

        {actionCards.length > 0 && (
          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <Users className="w-4 h-4" />
            <span>{actionCards.length} actions available</span>
          </div>
        )}
      </div>

      {actionCards.length === 0 ? (
        <Card className="text-center py-12">
          <CardContent>
            <Sparkles className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-600 mb-2">No recommendations available</h3>
            <p className="text-sm text-gray-500">AI will provide smart actions as guest interactions develop</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {actionCards.map((actionCard) => (
            <Card
              key={actionCard.id}
              className={cn(
                "border-l-4 transition-all duration-300 hover:shadow-lg",
                getPriorityColor(actionCard.priority)
              )}
            >
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-4 flex-1">
                    <div className={cn(
                      "p-3 rounded-xl",
                      actionCard.priority === 'urgent' ? 'bg-red-100 text-red-600' :
                      actionCard.priority === 'high' ? 'bg-orange-100 text-orange-600' :
                      'bg-blue-100 text-blue-600'
                    )}>
                      {actionCard.icon}
                    </div>

                    <div className="flex-1 min-w-0 overflow-hidden">
                      <div className="flex items-center space-x-2 mb-2 flex-wrap">
                        <h3 className="font-semibold text-gray-900 break-words">
                          {actionCard.title}
                        </h3>

                        <span className={cn(
                          'px-2 py-1 text-xs font-medium rounded-full',
                          getTypeColor(actionCard.type)
                        )}>
                          {actionCard.type}
                        </span>

                        {actionCard.priority === 'urgent' && (
                          <span className="px-2 py-1 text-xs font-semibold text-red-600 bg-red-100 rounded-full animate-pulse">
                            URGENT
                          </span>
                        )}
                      </div>

                      <p className="text-sm text-gray-700 mb-3 leading-relaxed break-words">
                        {actionCard.description}
                      </p>

                      <div className="flex flex-wrap gap-2 mb-4">
                        {actionCard.tags.map((tag) => (
                          <span
                            key={tag}
                            className="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded-full"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>

                      <div className="flex items-center space-x-4 text-xs text-gray-500 mb-4">
                        <span>
                          {Math.round(actionCard.confidence * 100)}% confidence
                        </span>
                        {actionCard.estimatedSuccessRate && (
                          <span>
                            {actionCard.estimatedSuccessRate}% success rate
                          </span>
                        )}
                        {actionCard.estimatedResponseTime && (
                          <span>
                            Respond within {actionCard.estimatedResponseTime}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="ml-4">
                    <Button
                      onClick={() => handleActionClick(actionCard)}
                      disabled={processingActions.has(actionCard.id)}
                      className={cn(
                        "min-w-32",
                        actionCard.priority === 'urgent' ? "bg-red-600 hover:bg-red-700" :
                        actionCard.priority === 'high' ? "bg-orange-600 hover:bg-orange-700" :
                        "bg-blue-600 hover:bg-blue-700"
                      )}
                    >
                      {processingActions.has(actionCard.id) ? (
                        <div className="flex items-center space-x-2">
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          <span>Processing...</span>
                        </div>
                      ) : (
                        actionCard.action
                      )}
                    </Button>
                  </div>
                </div>

                {/* Progress bar for confidence level */}
                <div className="mt-4 pt-4 border-t border-gray-100">
                  <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
                    <span>AI Confidence</span>
                    <span>{Math.round(actionCard.confidence * 100)}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-1.5">
                    <div
                      className={cn(
                        "h-1.5 rounded-full",
                        actionCard.confidence > 0.8 ? "bg-green-500" :
                        actionCard.confidence > 0.6 ? "bg-yellow-500" :
                        "bg-red-500"
                      )}
                      style={{ width: `${actionCard.confidence * 100}%` }}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}