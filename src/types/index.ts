export interface Guest {
  id: string
  name: string
  email: string
  phone?: string
  checkIn: Date
  checkOut: Date
  roomNumber: string
  bookingReference: string
  totalSpend: number
  satisfactionScore: number
  status: 'checked-in' | 'checked-out' | 'upcoming' | 'cancelled'
  profileImage?: string
}

export interface Touchpoint {
  id: string
  guestId: string
  timestamp: Date
  type: TouchpointType
  channel: Channel
  sentiment: 'positive' | 'neutral' | 'negative'
  content: string
  staff?: string
  metadata?: Record<string, any>
  aiInsights?: AIInsight[]
}

export type TouchpointType =
  | 'booking'
  | 'check-in'
  | 'room-service'
  | 'complaint'
  | 'compliment'
  | 'request'
  | 'payment'
  | 'check-out'
  | 'follow-up'
  | 'dining'

export type Channel =
  | 'whatsapp'
  | 'instagram'
  | 'email'
  | 'phone'
  | 'in-person'
  | 'website'
  | 'app'

export interface AIInsight {
  id: string
  guestId?: string
  type: 'alert' | 'opportunity' | 'prediction' | 'recommendation'
  priority: 'low' | 'medium' | 'high' | 'urgent'
  title: string
  description: string
  confidence: number
  action?: string
  metadata?: Record<string, any>
  isResolved?: boolean
  createdAt: Date
}

export interface AIResponse {
  id: string
  originalMessage: string
  suggestedResponses: {
    content: string
    tone: 'professional' | 'friendly' | 'apologetic' | 'urgent'
    confidence: number
    reasoning: string
  }[]
  context: string
  generatedAt: Date
}

export interface DashboardMetrics {
  totalGuests: number
  activeConversations: number
  avgSatisfactionScore: number
  totalRevenue: number
  pendingAlerts: number
  responseTime: number
}

export interface TimelineEvent extends Touchpoint {
  isExpanded?: boolean
  aiRecommendations?: AIInsight[]
}