'use client'

import React, { useState, useEffect } from 'react'
import { Activity, Brain, TrendingUp, AlertCircle, Users, MessageCircle, Zap, Eye } from 'lucide-react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { formatRelativeTime, cn } from '@/lib/utils'

interface IntelligenceItem {
  id: string
  type: 'detection' | 'pattern' | 'prediction' | 'anomaly'
  title: string
  description: string
  confidence: number
  timestamp: Date
  metadata?: {
    affectedGuests?: number
    similarOccurrences?: number
    trend?: 'increasing' | 'decreasing' | 'stable'
    severity?: 'low' | 'medium' | 'high'
  }
}

interface IntelligenceFeedProps {
  className?: string
}

// Mock data generator for demonstration
const generateMockIntelligence = (): IntelligenceItem[] => [
  {
    id: '1',
    type: 'detection',
    title: 'Frustration keywords detected in Room 412',
    description: 'AI detected keywords indicating frustration in guest messages: "disappointed", "unacceptable", "poor service"',
    confidence: 0.92,
    timestamp: new Date(Date.now() - 2 * 60 * 1000),
    metadata: {
      severity: 'high',
      affectedGuests: 1
    }
  },
  {
    id: '2',
    type: 'pattern',
    title: 'Similar complaints pattern identified',
    description: '3 guests this week complained about noise from construction. Potential systemic issue detected.',
    confidence: 0.85,
    timestamp: new Date(Date.now() - 15 * 60 * 1000),
    metadata: {
      affectedGuests: 3,
      similarOccurrences: 7,
      trend: 'increasing'
    }
  },
  {
    id: '3',
    type: 'prediction',
    title: 'High checkout time demand predicted',
    description: 'Based on booking patterns, expect 40% higher late checkout requests tomorrow (Sunday)',
    confidence: 0.78,
    timestamp: new Date(Date.now() - 25 * 60 * 1000),
    metadata: {
      affectedGuests: 12,
      trend: 'increasing'
    }
  },
  {
    id: '4',
    type: 'anomaly',
    title: 'Unusual spike in spa inquiries',
    description: 'Spa booking inquiries up 300% from last hour average - investigate promotional campaign impact',
    confidence: 0.94,
    timestamp: new Date(Date.now() - 8 * 60 * 1000),
    metadata: {
      trend: 'increasing',
      similarOccurrences: 0
    }
  },
  {
    id: '5',
    type: 'detection',
    title: 'Positive sentiment surge detected',
    description: 'AI detected increased positive sentiment mentions about "upgraded room", "exceptional service" in recent reviews',
    confidence: 0.89,
    timestamp: new Date(Date.now() - 45 * 60 * 1000),
    metadata: {
      affectedGuests: 8,
      trend: 'increasing',
      severity: 'low'
    }
  }
]


export function IntelligenceFeed({ className }: IntelligenceFeedProps) {
  const [intelligenceItems, setIntelligenceItems] = useState<IntelligenceItem[]>([])
  const [isLive, setIsLive] = useState(true)

  useEffect(() => {
    // Initialize with mock data
    setIntelligenceItems(generateMockIntelligence())

    // Simulate real-time updates
    if (isLive) {
      const interval = setInterval(() => {
        // Simulate new intelligence item every 30 seconds
        if (Math.random() > 0.7) {
          const newItem = generateRandomIntelligenceItem()
          setIntelligenceItems(prev => [newItem, ...prev].slice(0, 20))
        }
      }, 30000)

      return () => clearInterval(interval)
    }
  }, [isLive])

  const generateRandomIntelligenceItem = (): IntelligenceItem => {
    const types: IntelligenceItem['type'][] = ['detection', 'pattern', 'prediction', 'anomaly']
    const type = types[Math.floor(Math.random() * types.length)]

    const items = {
      detection: [
        'Positive sentiment spike in guest feedback',
        'Multiple requests for same amenity detected',
        'Guest satisfaction keywords trending upward'
      ],
      pattern: [
        'Weekend booking pattern shows different preferences',
        'Recurring issue with specific room type identified',
        'Guest communication timing patterns detected'
      ],
      prediction: [
        'Increased demand for business center predicted',
        'Higher room service requests expected tonight',
        'Potential checkout delays predicted for tomorrow'
      ],
      anomaly: [
        'Unusual activity in guest portal detected',
        'Unexpected increase in compliment frequency',
        'Atypical guest behavior pattern identified'
      ]
    }

    return {
      id: `live-${Date.now()}-${Math.random()}`,
      type,
      title: items[type][Math.floor(Math.random() * items[type].length)],
      description: 'AI monitoring systems detected this pattern in real-time guest data analysis.',
      confidence: 0.6 + Math.random() * 0.3,
      timestamp: new Date(),
      metadata: {
        affectedGuests: Math.floor(Math.random() * 10) + 1,
        trend: Math.random() > 0.5 ? 'increasing' : 'stable',
        severity: Math.random() > 0.7 ? 'high' : Math.random() > 0.4 ? 'medium' : 'low'
      }
    }
  }

  const getTypeIcon = (type: IntelligenceItem['type']) => {
    switch (type) {
      case 'detection':
        return <Eye className="w-4 h-4" />
      case 'pattern':
        return <Brain className="w-4 h-4" />
      case 'prediction':
        return <TrendingUp className="w-4 h-4" />
      case 'anomaly':
        return <AlertCircle className="w-4 h-4" />
      default:
        return <Activity className="w-4 h-4" />
    }
  }

  const getTypeColor = (type: IntelligenceItem['type']) => {
    switch (type) {
      case 'detection':
        return 'text-blue-600 bg-blue-100'
      case 'pattern':
        return 'text-purple-600 bg-purple-100'
      case 'prediction':
        return 'text-green-600 bg-green-100'
      case 'anomaly':
        return 'text-orange-600 bg-orange-100'
      default:
        return 'text-gray-600 bg-gray-100'
    }
  }

  const getSeverityColor = (severity?: string) => {
    switch (severity) {
      case 'high':
        return 'text-red-600'
      case 'medium':
        return 'text-orange-600'
      case 'low':
        return 'text-green-600'
      default:
        return 'text-gray-600'
    }
  }

  const getTrendIcon = (trend?: string) => {
    if (trend === 'increasing') return '↗️'
    if (trend === 'decreasing') return '↘️'
    return '→'
  }

  return (
    <Card className={cn("", className)}>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Activity className="w-5 h-5 text-blue-600" />
            <span>Real-time Intelligence Feed</span>
            <div className="flex items-center space-x-1 ml-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm text-green-600 font-normal">Live</span>
            </div>
          </div>

          <button
            onClick={() => setIsLive(!isLive)}
            className={cn(
              'px-3 py-1 text-xs rounded-full transition-colors',
              isLive
                ? 'bg-green-100 text-green-800 hover:bg-green-200'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            )}
          >
            {isLive ? 'Live' : 'Paused'}
          </button>
        </CardTitle>
      </CardHeader>

      <CardContent>
        <div className="space-y-4 max-h-96 overflow-y-auto">
          {intelligenceItems.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Brain className="w-8 h-8 mx-auto mb-2 text-gray-300" />
              <p className="text-sm">Monitoring guest data patterns...</p>
            </div>
          ) : (
            intelligenceItems.map((item) => (
              <div
                key={item.id}
                className="border-l-4 border-blue-200 bg-gray-50 rounded-r-lg p-4 hover:bg-gray-100 transition-colors"
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <div className={cn(
                      'p-1.5 rounded-lg',
                      getTypeColor(item.type)
                    )}>
                      {getTypeIcon(item.type)}
                    </div>

                    <Badge variant="outline">
                      {item.type}
                    </Badge>

                    <span className="text-xs text-gray-500">
                      {formatRelativeTime(item.timestamp)}
                    </span>
                  </div>

                  <span className="text-xs text-gray-600">
                    {Math.round(item.confidence * 100)}%
                  </span>
                </div>

                <h4 className="font-medium text-gray-900 text-sm mb-1">
                  {item.title}
                </h4>

                <p className="text-xs text-gray-600 mb-3 leading-relaxed">
                  {item.description}
                </p>

                {item.metadata && (
                  <div className="flex flex-wrap gap-2 text-xs">
                    {item.metadata.affectedGuests && (
                      <span className="flex items-center space-x-1 text-gray-500">
                        <Users className="w-3 h-3" />
                        <span>{item.metadata.affectedGuests} guests</span>
                      </span>
                    )}

                    {item.metadata.similarOccurrences && (
                      <span className="flex items-center space-x-1 text-gray-500">
                        <MessageCircle className="w-3 h-3" />
                        <span>{item.metadata.similarOccurrences} similar</span>
                      </span>
                    )}

                    {item.metadata.trend && (
                      <span className="flex items-center space-x-1 text-gray-500">
                        <span>{getTrendIcon(item.metadata.trend)}</span>
                        <span>{item.metadata.trend}</span>
                      </span>
                    )}

                    {item.metadata.severity && (
                      <Badge
                        variant={item.metadata.severity === 'high' ? 'destructive' : 'secondary'}
                        className={cn(
                          'text-xs',
                          getSeverityColor(item.metadata.severity)
                        )}
                      >
                        {item.metadata.severity} priority
                      </Badge>
                    )}
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        {intelligenceItems.length > 0 && (
          <div className="mt-4 pt-4 border-t border-gray-100 text-center">
            <p className="text-xs text-gray-500">
              Showing latest {intelligenceItems.length} intelligence updates
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}