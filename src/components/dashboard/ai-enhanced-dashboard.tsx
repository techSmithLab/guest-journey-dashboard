'use client'

import React, { useState, useEffect } from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ConversationAssistant } from '@/components/ai/conversation-assistant'
import { AIAlerts, AIAlertsBanner } from '@/components/ai/ai-alerts'
import { SmartRecommendations } from '@/components/ai/smart-recommendations'
import { IntelligenceFeed } from '@/components/ai/intelligence-feed'
import { Sidebar } from './sidebar'
import { Timeline } from './timeline'
import { Header } from '@/components/layout/header'
import { Guest, TimelineEvent, AIInsight, DashboardMetrics } from '@/types'
import { MessageSquare, Brain, Activity, ChevronDown, ChevronUp } from 'lucide-react'
import { toast } from 'sonner'

export function AIEnhancedDashboard() {
  const [guests, setGuests] = useState<Guest[]>([])
  const [selectedGuest, setSelectedGuest] = useState<Guest | undefined>()
  const [timelineEvents, setTimelineEvents] = useState<TimelineEvent[]>([])
  const [aiInsights, setAiInsights] = useState<AIInsight[]>([])
  const [metrics, setMetrics] = useState<DashboardMetrics>({
    totalGuests: 0,
    activeConversations: 0,
    avgSatisfactionScore: 0,
    totalRevenue: 0,
    pendingAlerts: 0,
    responseTime: 0
  })

  const [showConversationAssistant, setShowConversationAssistant] = useState(false)
  const [selectedMessage, setSelectedMessage] = useState<string>('')
  const [showTimeline, setShowTimeline] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadDatabaseData()
  }, [])

  const loadDatabaseData = async () => {
    try {
      setLoading(true)

      const [guestsRes, metricsRes, insightsRes] = await Promise.all([
        fetch('/api/guests'),
        fetch('/api/metrics'),
        fetch('/api/insights')
      ])

      if (guestsRes.ok) {
        const guestsData = await guestsRes.json()
        setGuests(guestsData)

        if (guestsData.length > 0) {
          setSelectedGuest(guestsData[0])
          await loadTimelineForGuest(guestsData[0].id)
        }
      }

      if (metricsRes.ok) {
        const metricsData = await metricsRes.json()
        setMetrics(metricsData)
      }

      if (insightsRes.ok) {
        const insightsData = await insightsRes.json()
        setAiInsights(insightsData)
      }

    } catch (error) {
      toast.error('Failed to load dashboard data', {
        description: 'Unable to fetch guests, metrics, or insights from the database'
      })
    } finally {
      setLoading(false)
    }
  }

  const loadTimelineForGuest = async (guestId: string) => {
    try {
      const response = await fetch(`/api/timeline?guestId=${guestId}`)
      if (response.ok) {
        const timelineData = await response.json()
        setTimelineEvents(timelineData)
      }
    } catch (error) {
      toast.error('Failed to load timeline', {
        description: 'Unable to fetch guest timeline events'
      })
    }
  }

  const handleGuestSelect = async (guest: Guest) => {
    setSelectedGuest(guest)
    await loadTimelineForGuest(guest.id)
  }

  const handleMessageClick = (message: string) => {
    setSelectedMessage(message)
    setShowConversationAssistant(true)
  }

  const handleSendResponse = async (response: string) => {
    await new Promise(resolve => setTimeout(resolve, 1000))
  }

  const handleInsightAction = async (insight: AIInsight) => {
    if (insight.type === 'alert' && insight.title.includes('Attention Required')) {
      setSelectedMessage('Guest reported noise from construction work outside the window. Requesting room change or noise resolution.')
      setShowConversationAssistant(true)
    } else {
      setAiInsights(prev => prev.filter(i => i.id !== insight.id))

      try {
        await fetch(`/api/insights/${insight.id}/resolve`, { method: 'POST' })
      } catch (error) {
        toast.error('Failed to resolve insight', {
          description: 'Unable to mark insight as resolved in database'
        })
      }
    }
  }

  const handleDismissInsight = (insightId: string) => {
    setAiInsights(prev => prev.filter(i => i.id !== insightId))
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header currentGuest={selectedGuest} metrics={metrics} />

      <div className="flex">
        <aside className="w-72 bg-white border-r border-gray-200 min-h-screen">
          <Sidebar
            guests={guests}
            selectedGuest={selectedGuest}
            onGuestSelect={handleGuestSelect}
          />
        </aside>

        <main className="flex-1 p-6 space-y-6">
          <AIAlertsBanner
            insights={aiInsights}
            onInsightAction={handleInsightAction}
          />

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <Card className="border-l-4 border-blue-500 bg-gradient-to-r from-blue-50 to-indigo-50">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <MessageSquare className="w-5 h-5 text-blue-600" />
                  <span>AI Conversation Assistant</span>
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-700 mb-4">
                  AI drafting responses in real-time with tone adjustment and empathetic suggestions
                </p>
                <div className="flex space-x-2">
                  <Button
                    onClick={() => handleMessageClick('I need help with something urgently')}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    <MessageSquare className="w-4 h-4 mr-2" />
                    Open AI Assistant
                  </Button>
                  {timelineEvents.length > 0 && (
                    <Button
                      variant="outline"
                      onClick={() => handleMessageClick(timelineEvents[0].content)}
                    >
                      Test with Real Message
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>

            <IntelligenceFeed />
          </div>

          {selectedGuest && (
            <SmartRecommendations
              guest={selectedGuest}
              insights={aiInsights.filter(insight => !insight.id.includes('global'))}
              onActionTaken={async (insightId, action) => {
                setAiInsights(prev => prev.filter(i => i.id !== insightId))
              }}
            />
          )}

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center space-x-2">
                  <Activity className="w-5 h-5 text-gray-600" />
                  <span>Guest Journey Timeline</span>
                  <span className="text-sm font-normal text-gray-500">
                    ({timelineEvents.length} events)
                  </span>
                </CardTitle>
                <Button
                  variant="ghost"
                  onClick={() => setShowTimeline(!showTimeline)}
                >
                  {showTimeline ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </Button>
              </div>
            </CardHeader>
            {showTimeline && (
              <CardContent>
                <Timeline
                  events={timelineEvents}
                  onEventExpand={(event) => {
                    if (event.content) {
                      handleMessageClick(event.content)
                    }
                  }}
                />
              </CardContent>
            )}
          </Card>
        </main>

        <aside className="w-80 bg-white border-l border-gray-200 min-h-screen p-4">
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
                <Brain className="w-5 h-5 text-purple-600" />
                <span>AI Insights</span>
              </h3>

              <AIAlerts
                insights={aiInsights}
                onInsightAction={handleInsightAction}
                onDismiss={handleDismissInsight}
              />
            </div>
          </div>
        </aside>
      </div>

      <ConversationAssistant
        isVisible={showConversationAssistant}
        onClose={() => setShowConversationAssistant(false)}
        guestMessage={selectedMessage}
        guestContext={selectedGuest ? `Guest: ${selectedGuest.name}, Room: ${selectedGuest.roomNumber}, Satisfaction: ${selectedGuest.satisfactionScore}/5` : undefined}
        onSendResponse={handleSendResponse}
      />
    </div>
  )
}