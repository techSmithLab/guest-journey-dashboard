'use client'

import React, { useState, useEffect } from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ConversationAssistant } from '@/components/ai/conversation-assistant'
import { AIAlertsBanner } from '@/components/ai/ai-alerts'
import { SmartRecommendations } from '@/components/ai/smart-recommendations'
import { IntelligenceFeed } from '@/components/ai/intelligence-feed'
import { Sidebar } from './sidebar'
import { Timeline } from './timeline'
import { Header } from '@/components/layout/header'
import { Guest, TimelineEvent, AIInsight, DashboardMetrics } from '@/types'
import { MessageSquare, Zap, Activity, ChevronDown, ChevronUp, X } from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

export function DatabaseDashboard() {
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

      // Load data from API endpoints
      const [guestsRes, metricsRes, insightsRes] = await Promise.all([
        fetch('/api/guests'),
        fetch('/api/metrics'),
        fetch('/api/insights')
      ])

      if (guestsRes.ok) {
        const guestsData = await guestsRes.json()
        setGuests(guestsData)
        // Don't auto-select any guest - start in overview mode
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
    // Auto-expand timeline when a new guest is selected
    setShowTimeline(true)
  }

  const handleMessageClick = (message: string) => {
    setSelectedMessage(message)
    setShowConversationAssistant(true)
  }

  const handleSendResponse = async (response: string) => {
    // Simulate sending response
    await new Promise(resolve => setTimeout(resolve, 1000))
  }

  const handleInsightAction = async (insight: AIInsight) => {
    if (insight.type === 'alert' && insight.title.includes('Attention Required')) {
      setSelectedMessage('Guest reported noise from construction work outside the window. Requesting room change or noise resolution.')
      setShowConversationAssistant(true)
    } else {
      // Remove insight from UI after action
      setAiInsights(prev => prev.filter(i => i.id !== insight.id))

      // Mark as resolved in database
      try {
        await fetch(`/api/insights/${insight.id}/resolve`, { method: 'POST' })
      } catch (error) {
        toast.error('Failed to resolve insight', {
          description: 'Unable to mark insight as resolved in database'
        })
      }
    }
  }


  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard data...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header currentGuest={selectedGuest} metrics={metrics} />

      <div className="flex">
        {/* Left Sidebar */}
        <aside className="w-72 bg-white border-r border-gray-200 min-h-screen">
          <Sidebar
            guests={guests}
            selectedGuest={selectedGuest}
            onGuestSelect={handleGuestSelect}
          />
        </aside>

        {/* Main Content Area - AI Features Dominant */}
        <main className="flex-1 p-6 space-y-6">
          {selectedGuest && (
            <div className="flex justify-end mb-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSelectedGuest(undefined)
                  setTimelineEvents([])
                  setShowTimeline(false)
                }}
                className="text-blue-600 border-blue-200 hover:bg-blue-50"
              >
                Back to Overview
              </Button>
            </div>
          )}
          {selectedGuest && (
            <Card className="border-l-4 border-blue-500 bg-gradient-to-r from-blue-50 to-white shadow-lg">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                      <span className="text-lg font-semibold text-blue-600">
                        {selectedGuest.name.split(' ').map(n => n[0]).join('')}
                      </span>
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-gray-900">{selectedGuest.name}</h2>
                      <p className="text-sm text-gray-600">Room {selectedGuest.roomNumber} • {selectedGuest.bookingReference}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="text-right">
                      <div className={cn(
                        'px-3 py-1 text-sm font-medium rounded-full mb-2',
                        selectedGuest.status === 'checked-in' ? 'bg-green-100 text-green-800' :
                        selectedGuest.status === 'checked-out' ? 'bg-gray-100 text-gray-800' :
                        selectedGuest.status === 'upcoming' ? 'bg-blue-100 text-blue-800' :
                        'bg-red-100 text-red-800'
                      )}>
                        {selectedGuest.status.replace('-', ' ')}
                      </div>
                      <div className="flex items-center space-x-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <div
                            key={star}
                            className={`w-4 h-4 ${
                              star <= Math.round(selectedGuest.satisfactionScore)
                                ? 'text-yellow-400 fill-current'
                                : 'text-gray-300'
                            }`}
                          >
                            ⭐
                          </div>
                        ))}
                        <span className="text-sm text-gray-600 ml-1">
                          {selectedGuest.satisfactionScore.toFixed(1)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <span className="text-gray-500">Check-in:</span>
                    <div className="font-medium">{new Date(selectedGuest.checkIn).toLocaleDateString()}</div>
                  </div>
                  <div>
                    <span className="text-gray-500">Check-out:</span>
                    <div className="font-medium">{new Date(selectedGuest.checkOut).toLocaleDateString()}</div>
                  </div>
                  <div>
                    <span className="text-gray-500">Total Spend:</span>
                    <div className="font-medium">${selectedGuest.totalSpend.toLocaleString()}</div>
                  </div>
                  <div>
                    <span className="text-gray-500">Timeline Events:</span>
                    <div className="font-medium">{timelineEvents.length} events</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* AI Alerts Banner - Show all when no guest selected, or guest-specific when selected */}
          <AIAlertsBanner
            insights={selectedGuest
              ? aiInsights.filter(insight =>
                  insight.guestId === selectedGuest.id ||
                  insight.title.toLowerCase().includes(selectedGuest.name.toLowerCase())
                )
              : aiInsights
            }
            onInsightAction={handleInsightAction}
          />

          {/* AI Features - Always show full AI suite when no guest selected */}
          {!selectedGuest && (
            <div className="space-y-6">
              {/* Primary AI Features Grid */}
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                {/* AI Conversation Assistant */}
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
                    <Button
                      onClick={() => handleMessageClick('I need help with something urgently')}
                      className="bg-blue-600 hover:bg-blue-700"
                    >
                      <MessageSquare className="w-4 h-4 mr-2" />
                      Open AI Assistant
                    </Button>
                  </CardContent>
                </Card>

                {/* Real-time Intelligence Feed */}
                <IntelligenceFeed />
              </div>

              {/* Smart Recommendations - Show all insights when no guest selected */}
              <SmartRecommendations
                insights={aiInsights}
                onActionTaken={async (insightId, action) => {
                  setAiInsights(prev => prev.filter(i => i.id !== insightId))
                }}
              />
            </div>
          )}

          {/* When guest is selected, show focused AI tools for that guest */}
          {selectedGuest && (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
              <Card className="border border-blue-200">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center space-x-2 text-base">
                    <MessageSquare className="w-4 h-4 text-blue-600" />
                    <span>AI Assistant for {selectedGuest.name}</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <Button
                    onClick={() => handleMessageClick(`Help with guest ${selectedGuest.name} in room ${selectedGuest.roomNumber}`)}
                    className="bg-blue-600 hover:bg-blue-700 w-full"
                    size="sm"
                  >
                    <MessageSquare className="w-4 h-4 mr-2" />
                    Draft Response
                  </Button>
                </CardContent>
              </Card>

              <Card className="border border-green-200">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center space-x-2 text-base">
                    <Activity className="w-4 h-4 text-green-600" />
                    <span>Guest Intelligence</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="text-sm space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">AI Confidence:</span>
                      <span className="font-medium">High</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Satisfaction Risk:</span>
                      <span className="font-medium text-green-600">Low</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Guest-specific Smart Recommendations - Only show when guest is selected */}
          {selectedGuest && (
            <SmartRecommendations
              guest={selectedGuest}
              insights={aiInsights.filter(insight =>
                (insight.guestId === selectedGuest.id ||
                 insight.title.toLowerCase().includes(selectedGuest.name.toLowerCase())) &&
                !insight.id.includes('global')
              )}
              onActionTaken={async (insightId, action) => {
                setAiInsights(prev => prev.filter(i => i.id !== insightId))
              }}
            />
          )}

          {/* Guest Journey Timeline */}
          <Card className={cn(
            "transition-all duration-300",
            selectedGuest ? "border-l-4 border-green-500 bg-gradient-to-r from-green-50 to-white" : ""
          )}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center space-x-2">
                  <Activity className="w-5 h-5 text-gray-600" />
                  <span>
                    {selectedGuest ? `${selectedGuest.name}'s Journey Timeline` : 'Guest Journey Timeline'}
                  </span>
                  <span className="text-sm font-normal text-gray-500">
                    ({timelineEvents.length} events)
                  </span>
                </CardTitle>
                <div className="flex items-center space-x-2">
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
              </div>
              {!selectedGuest && (
                <p className="text-sm text-gray-600 mt-2">
                  Select a guest from the sidebar to view their complete journey timeline with touchpoints, interactions, and AI insights.
                </p>
              )}
            </CardHeader>
            {showTimeline && (
              <CardContent>
                {timelineEvents.length > 0 ? (
                  <Timeline
                    events={timelineEvents}
                    onEventExpand={(event) => {
                      if (event.content) {
                        handleMessageClick(event.content)
                      }
                    }}
                  />
                ) : selectedGuest ? (
                  <div className="text-center py-8 text-gray-500">
                    <Activity className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                    <p className="text-sm">No timeline events found for {selectedGuest.name}</p>
                    <p className="text-xs text-gray-400 mt-1">Timeline events will appear as the guest interacts with your services</p>
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <Activity className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                    <p className="text-sm">Select a guest to view their journey timeline</p>
                  </div>
                )}
              </CardContent>
            )}
          </Card>
        </main>

      </div>

      {/* AI Conversation Assistant Modal */}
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
