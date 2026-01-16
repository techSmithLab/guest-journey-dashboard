'use client'

import React, { useState } from 'react'
import { MessageSquare, Phone, Mail, User, CreditCard, MapPin, Star, AlertCircle } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { TimelineEvent, Channel, TouchpointType } from '@/types'
import { formatDate, formatRelativeTime, cn } from '@/lib/utils'

interface TimelineProps {
  events: TimelineEvent[]
  onEventExpand?: (event: TimelineEvent) => void
}

export function Timeline({ events, onEventExpand }: TimelineProps) {
  const [expandedEventId, setExpandedEventId] = useState<string | null>(null)

  const getChannelIcon = (channel: Channel) => {
    switch (channel) {
      case 'whatsapp':
        return <MessageSquare className="w-4 h-4 text-green-600" />
      case 'phone':
        return <Phone className="w-4 h-4 text-blue-600" />
      case 'email':
        return <Mail className="w-4 h-4 text-gray-600" />
      case 'in-person':
        return <User className="w-4 h-4 text-purple-600" />
      case 'website':
      case 'app':
        return <MapPin className="w-4 h-4 text-indigo-600" />
      default:
        return <MessageSquare className="w-4 h-4 text-gray-500" />
    }
  }

  const getChannelColor = (channel: Channel): string => {
    switch (channel) {
      case 'whatsapp':
        return 'bg-green-100 text-green-800'
      case 'instagram':
        return 'bg-pink-100 text-pink-800'
      case 'email':
        return 'bg-gray-100 text-gray-800'
      case 'phone':
        return 'bg-blue-100 text-blue-800'
      case 'in-person':
        return 'bg-purple-100 text-purple-800'
      case 'website':
        return 'bg-indigo-100 text-indigo-800'
      case 'app':
        return 'bg-cyan-100 text-cyan-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getSentimentColor = (sentiment: 'positive' | 'neutral' | 'negative'): string => {
    switch (sentiment) {
      case 'positive':
        return 'bg-green-500'
      case 'negative':
        return 'bg-red-500'
      case 'neutral':
      default:
        return 'bg-yellow-500'
    }
  }

  const getTypeIcon = (type: TouchpointType) => {
    switch (type) {
      case 'booking':
        return <CreditCard className="w-4 h-4" />
      case 'check-in':
      case 'check-out':
        return <MapPin className="w-4 h-4" />
      case 'complaint':
        return <AlertCircle className="w-4 h-4" />
      case 'compliment':
        return <Star className="w-4 h-4" />
      case 'payment':
        return <CreditCard className="w-4 h-4" />
      default:
        return <MessageSquare className="w-4 h-4" />
    }
  }

  const handleEventClick = (event: TimelineEvent) => {
    const newExpandedId = expandedEventId === event.id ? null : event.id
    setExpandedEventId(newExpandedId)

    if (onEventExpand) {
      onEventExpand({ ...event, isExpanded: newExpandedId === event.id })
    }
  }

  const sortedEvents = [...events].sort((a, b) =>
    new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  )

  return (
    <div className="h-full p-6">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <h2 className="text-2xl font-semibold text-gray-900">Guest Journey Timeline</h2>
          <p className="text-gray-600 mt-1">Complete interaction history and touchpoints</p>
        </div>

        <div className="relative">
          <div className="absolute left-6 top-0 bottom-0 w-px bg-gray-200"></div>

          <div className="space-y-4">
            {sortedEvents.map((event, index) => (
              <div key={event.id} className="relative">
                <div className="absolute left-6 transform -translate-x-1/2">
                  <div
                    className={cn(
                      "w-3 h-3 rounded-full border-2 border-white",
                      getSentimentColor(event.sentiment)
                    )}
                  ></div>
                </div>

                <div className="ml-14">
                  <Card
                    className={cn(
                      "cursor-pointer transition-all duration-200",
                      expandedEventId === event.id
                        ? "shadow-lg border-blue-200"
                        : "hover:shadow-md"
                    )}
                    onClick={() => handleEventClick(event)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start space-x-3">
                          <div className="p-2 bg-gray-100 rounded-lg">
                            {getTypeIcon(event.type)}
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-center space-x-2 mb-1">
                              <h3 className="font-medium text-gray-900 capitalize">
                                {event.type.replace('-', ' ')}
                              </h3>
                              <span className={cn(
                                "px-2 py-1 text-xs font-medium rounded-full flex items-center space-x-1",
                                getChannelColor(event.channel)
                              )}>
                                {getChannelIcon(event.channel)}
                                <span className="capitalize">{event.channel}</span>
                              </span>
                            </div>

                            <p className="text-gray-600 text-sm mb-2 line-clamp-2">
                              {event.content}
                            </p>

                            <div className="flex items-center space-x-4 text-xs text-gray-500">
                              <span>{formatRelativeTime(event.timestamp)}</span>
                              {event.staff && (
                                <span>• Handled by {event.staff}</span>
                              )}
                              <span>• Sentiment: <span className="capitalize">{event.sentiment}</span></span>
                            </div>
                          </div>
                        </div>

                        <div className="text-xs text-gray-400">
                          {formatDate(event.timestamp)}
                        </div>
                      </div>

                      {expandedEventId === event.id && (
                        <div className="mt-4 pt-4 border-t border-gray-100">
                          <div className="space-y-3">
                            {event.metadata && Object.keys(event.metadata).length > 0 && (
                              <div>
                                <h4 className="text-sm font-medium text-gray-700 mb-2">Details</h4>
                                <div className="bg-gray-50 p-3 rounded-lg text-sm">
                                  {Object.entries(event.metadata).map(([key, value]) => (
                                    <div key={key} className="flex justify-between py-1">
                                      <span className="text-gray-600 capitalize">{key.replace('_', ' ')}:</span>
                                      <span className="text-gray-900">{String(value)}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}

                            {event.aiRecommendations && event.aiRecommendations.length > 0 && (
                              <div>
                                <h4 className="text-sm font-medium text-gray-700 mb-2">AI Recommendations</h4>
                                <div className="space-y-2">
                                  {event.aiRecommendations.map((rec) => (
                                    <div key={rec.id} className="bg-blue-50 p-3 rounded-lg border-l-4 border-blue-500">
                                      <div className="flex items-start justify-between">
                                        <div className="flex-1">
                                          <h5 className="text-sm font-medium text-blue-900">{rec.title}</h5>
                                          <p className="text-sm text-blue-700 mt-1">{rec.description}</p>
                                        </div>
                                        {rec.action && (
                                          <Button size="sm" variant="outline" className="ml-2">
                                            {rec.action}
                                          </Button>
                                        )}
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}