import { prisma } from './db'
import { Guest, TimelineEvent, AIInsight, DashboardMetrics } from '@/types'

export async function getGuests(): Promise<Guest[]> {
  const guests = await prisma.guest.findMany({
    orderBy: {
      checkIn: 'desc'
    }
  })

  return guests.map(guest => ({
    id: guest.id,
    name: guest.name,
    email: guest.email,
    phone: guest.phone || undefined,
    checkIn: guest.checkIn,
    checkOut: guest.checkOut,
    roomNumber: guest.roomNumber,
    bookingReference: guest.bookingReference,
    totalSpend: guest.totalSpend,
    satisfactionScore: guest.satisfactionScore,
    status: guest.status.toLowerCase().replace('_', '-') as Guest['status'],
    profileImage: guest.profileImage || undefined
  }))
}

export async function getGuestById(id: string): Promise<Guest | null> {
  const guest = await prisma.guest.findUnique({
    where: { id },
    include: {
      touchpoints: true,
      aiInsights: true
    }
  })

  if (!guest) return null

  return {
    id: guest.id,
    name: guest.name,
    email: guest.email,
    phone: guest.phone || undefined,
    checkIn: guest.checkIn,
    checkOut: guest.checkOut,
    roomNumber: guest.roomNumber,
    bookingReference: guest.bookingReference,
    totalSpend: guest.totalSpend,
    satisfactionScore: guest.satisfactionScore,
    status: guest.status.toLowerCase().replace('_', '-') as Guest['status'],
    profileImage: guest.profileImage || undefined
  }
}

export async function getTimelineEvents(guestId: string): Promise<TimelineEvent[]> {
  const touchpoints = await prisma.touchpoint.findMany({
    where: { guestId },
    include: {
      aiInsights: true
    },
    orderBy: {
      timestamp: 'desc'
    }
  })

  return touchpoints.map(tp => ({
    id: tp.id,
    guestId: tp.guestId,
    timestamp: tp.timestamp,
    type: tp.type.toLowerCase().replace('_', '-') as TimelineEvent['type'],
    channel: tp.channel.toLowerCase().replace('_', '-') as TimelineEvent['channel'],
    sentiment: tp.sentiment.toLowerCase() as TimelineEvent['sentiment'],
    content: tp.content,
    staff: tp.staff || undefined,
    metadata: tp.metadata as Record<string, any> || undefined,
    aiRecommendations: tp.aiInsights.map(insight => ({
      id: insight.id,
      type: insight.type.toLowerCase() as AIInsight['type'],
      priority: insight.priority.toLowerCase() as AIInsight['priority'],
      title: insight.title,
      description: insight.description,
      confidence: insight.confidence,
      action: insight.action || undefined,
      createdAt: insight.createdAt
    }))
  }))
}

export async function getAIInsights(guestId?: string): Promise<AIInsight[]> {
  const insights = await prisma.aIInsight.findMany({
    where: guestId ? { guestId } : undefined,
    orderBy: [
      { priority: 'desc' },
      { createdAt: 'desc' }
    ],
    take: 20
  })

  return insights.map(insight => ({
    id: insight.id,
    type: insight.type.toLowerCase() as AIInsight['type'],
    priority: insight.priority.toLowerCase() as AIInsight['priority'],
    title: insight.title,
    description: insight.description,
    confidence: insight.confidence,
    action: insight.action || undefined,
    metadata: insight.metadata as Record<string, any> || undefined,
    createdAt: insight.createdAt
  }))
}

export async function getDashboardMetrics(): Promise<DashboardMetrics> {
  const [
    totalGuests,
    checkedInGuests,
    avgSatisfaction,
    totalRevenue,
    pendingInsights
  ] = await Promise.all([
    prisma.guest.count(),
    prisma.guest.count({ where: { status: 'CHECKED_IN' } }),
    prisma.guest.aggregate({
      _avg: { satisfactionScore: true }
    }),
    prisma.guest.aggregate({
      _sum: { totalSpend: true }
    }),
    prisma.aIInsight.count({
      where: {
        priority: { in: ['HIGH', 'URGENT'] },
        isResolved: false
      }
    })
  ])

  // Calculate active conversations (guests with recent touchpoints)
  const activeConversations = await prisma.touchpoint.groupBy({
    by: ['guestId'],
    where: {
      timestamp: {
        gte: new Date(Date.now() - 24 * 60 * 60 * 1000) // Last 24 hours
      }
    }
  })

  // Calculate average response time (mock for now)
  const responseTime = 12 // minutes

  return {
    totalGuests,
    activeConversations: activeConversations.length,
    avgSatisfactionScore: avgSatisfaction._avg.satisfactionScore || 0,
    totalRevenue: totalRevenue._sum.totalSpend || 0,
    pendingAlerts: pendingInsights,
    responseTime
  }
}

export async function markInsightAsResolved(insightId: string): Promise<void> {
  await prisma.aIInsight.update({
    where: { id: insightId },
    data: { isResolved: true }
  })
}

export async function createTouchpoint(data: {
  guestId: string
  type: string
  channel: string
  sentiment: string
  content: string
  staff?: string
  metadata?: Record<string, any>
}): Promise<void> {
  await prisma.touchpoint.create({
    data: {
      guestId: data.guestId,
      timestamp: new Date(),
      type: data.type.toUpperCase() as any,
      channel: data.channel.toUpperCase() as any,
      sentiment: data.sentiment.toUpperCase() as any,
      content: data.content,
      staff: data.staff,
      metadata: data.metadata
    }
  })
}