import React, { useState, useEffect } from 'react'
import { DashboardLayout } from '@/components/layout/dashboard-layout'
import { Header } from '@/components/layout/header'
import { Sidebar } from './sidebar'
import { Timeline } from './timeline'
import { RightPanel } from './right-panel'
import { Guest, TimelineEvent, AIInsight, DashboardMetrics } from '@/types'

export function Dashboard() {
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

  useEffect(() => {
    loadMockData()
  }, [])

  const loadMockData = () => {
    const mockGuests: Guest[] = [
      {
        id: '1',
        name: 'Sarah Chen',
        email: 'sarah.chen@email.com',
        phone: '+1-555-0123',
        checkIn: new Date('2024-01-15T15:00:00Z'),
        checkOut: new Date('2024-01-18T11:00:00Z'),
        roomNumber: '412',
        bookingReference: 'HTL-2024-001',
        totalSpend: 1250.00,
        satisfactionScore: 4.2,
        status: 'checked-in'
      },
      {
        id: '2',
        name: 'Michael Rodriguez',
        email: 'michael.r@email.com',
        phone: '+1-555-0456',
        checkIn: new Date('2024-01-16T14:00:00Z'),
        checkOut: new Date('2024-01-20T12:00:00Z'),
        roomNumber: '308',
        bookingReference: 'HTL-2024-002',
        totalSpend: 890.00,
        satisfactionScore: 4.8,
        status: 'checked-in'
      },
      {
        id: '3',
        name: 'Emily Johnson',
        email: 'emily.johnson@email.com',
        checkIn: new Date('2024-01-17T16:00:00Z'),
        checkOut: new Date('2024-01-21T10:00:00Z'),
        roomNumber: '205',
        bookingReference: 'HTL-2024-003',
        totalSpend: 2100.00,
        satisfactionScore: 3.9,
        status: 'upcoming'
      }
    ]

    const mockEvents: TimelineEvent[] = [
      {
        id: '1',
        guestId: '1',
        timestamp: new Date('2024-01-15T10:30:00Z'),
        type: 'booking',
        channel: 'website',
        sentiment: 'positive',
        content: 'Initial booking confirmation for 3-night stay. Premium room with city view requested.',
        metadata: {
          room_type: 'Premium City View',
          rate: '$350/night',
          special_requests: 'Late check-in, high floor'
        }
      },
      {
        id: '2',
        guestId: '1',
        timestamp: new Date('2024-01-15T14:45:00Z'),
        type: 'check-in',
        channel: 'in-person',
        sentiment: 'positive',
        content: 'Smooth check-in process. Guest expressed satisfaction with room upgrade.',
        staff: 'Jessica M.',
        metadata: {
          actual_room: '412',
          upgrade: 'Complimentary suite upgrade',
          check_in_time: '2:45 PM'
        }
      },
      {
        id: '3',
        guestId: '1',
        timestamp: new Date('2024-01-15T20:15:00Z'),
        type: 'complaint',
        channel: 'whatsapp',
        sentiment: 'negative',
        content: 'Guest reported noise from construction work outside the window. Requesting room change or noise resolution.',
        metadata: {
          issue_type: 'Noise complaint',
          severity: 'Medium',
          construction_hours: '7 AM - 6 PM'
        },
        aiInsights: [
          {
            id: 'ai-1',
            type: 'recommendation',
            priority: 'high',
            title: 'Immediate Room Change Recommended',
            description: 'Guest satisfaction at risk. Similar complaints this week suggest systemic issue.',
            confidence: 0.87,
            action: 'Offer room change',
            createdAt: new Date('2024-01-15T20:16:00Z')
          }
        ]
      },
      {
        id: '4',
        guestId: '1',
        timestamp: new Date('2024-01-16T09:30:00Z'),
        type: 'room-service',
        channel: 'phone',
        sentiment: 'neutral',
        content: 'Ordered breakfast room service. Special dietary requirements noted.',
        staff: 'Room Service',
        metadata: {
          order_total: '$45.00',
          dietary_notes: 'Gluten-free options',
          delivery_time: '30 minutes'
        }
      }
    ]

    const mockInsights: AIInsight[] = [
      {
        id: 'insight-1',
        type: 'alert',
        priority: 'urgent',
        title: 'Immediate Attention Required',
        description: 'Guest Sarah\'s sentiment dropped 40% after noise complaint. Risk of negative review.',
        confidence: 0.92,
        action: 'Contact guest within 15 minutes',
        createdAt: new Date('2024-01-15T20:20:00Z')
      },
      {
        id: 'insight-2',
        type: 'opportunity',
        priority: 'medium',
        title: 'Spa Package Recommendation',
        description: 'Perfect timing to offer spa package to Michael. 87% success rate for similar profiles.',
        confidence: 0.78,
        action: 'Send spa offer',
        createdAt: new Date('2024-01-16T10:00:00Z')
      },
      {
        id: 'insight-3',
        type: 'prediction',
        priority: 'high',
        title: 'Potential Late Check-out Request',
        description: 'Emily likely to request late check-out based on booking patterns and flight schedule.',
        confidence: 0.74,
        action: 'Prepare late checkout option',
        createdAt: new Date('2024-01-16T11:30:00Z')
      }
    ]

    const mockMetrics: DashboardMetrics = {
      totalGuests: 24,
      activeConversations: 7,
      avgSatisfactionScore: 4.3,
      totalRevenue: 12750,
      pendingAlerts: 3,
      responseTime: 12
    }

    setGuests(mockGuests)
    setSelectedGuest(mockGuests[0])
    setTimelineEvents(mockEvents)
    setAiInsights(mockInsights)
    setMetrics(mockMetrics)
  }

  const handleGuestSelect = (guest: Guest) => {
    setSelectedGuest(guest)

    const guestEvents = timelineEvents.filter(event => event.guestId === guest.id)
    setTimelineEvents(guestEvents)
  }

  const handleEventExpand = (event: TimelineEvent) => {
    // Handle event expansion
  }

  const handleInsightAction = (insight: AIInsight) => {
    // Execute insight action
    setAiInsights(prev => prev.filter(i => i.id !== insight.id))
  }

  const sidebar = (
    <Sidebar
      guests={guests}
      selectedGuest={selectedGuest}
      onGuestSelect={handleGuestSelect}
    />
  )

  const rightPanel = (
    <RightPanel
      metrics={metrics}
      currentGuest={selectedGuest}
      aiInsights={aiInsights}
      onInsightAction={handleInsightAction}
    />
  )

  const header = (
    <Header
      currentGuest={selectedGuest}
      metrics={metrics}
    />
  )

  return (
    <DashboardLayout
      sidebar={sidebar}
      rightPanel={rightPanel}
      header={header}
    >
      <Timeline
        events={timelineEvents}
        onEventExpand={handleEventExpand}
      />
    </DashboardLayout>
  )
}