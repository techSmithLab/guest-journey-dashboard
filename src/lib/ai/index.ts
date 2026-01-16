import { analyzeSentiment, generateResponseSuggestions, semanticSearch } from './openai'
import { generateEmpatheticResponse, analyzeGuestJourney, predictGuestNeeds, generatePersonalizedOutreach } from './claude'
import { prisma } from '../db'
import { AIInsight, Guest, Touchpoint } from '@/types'

export class AIService {
  static async processGuestMessage(
    guestId: string,
    message: string,
    context?: string
  ) {
    try {
      const guest = await prisma.guest.findUnique({
        where: { id: guestId },
        include: {
          touchpoints: {
            orderBy: { timestamp: 'desc' },
            take: 10
          }
        }
      })

      if (!guest) {
        throw new Error('Guest not found')
      }

      const [sentimentResult, suggestions, empatheticResponse] = await Promise.all([
        analyzeSentiment(message),
        generateResponseSuggestions(message, context || ''),
        generateEmpatheticResponse(
          message,
          this.buildGuestHistoryContext(guest.touchpoints as any[]),
          context || ''
        )
      ])

      await this.createTouchpoint(guestId, message, sentimentResult.sentiment, context)

      if (sentimentResult.sentiment === 'negative' && sentimentResult.confidence > 0.7) {
        await this.createAlertInsight(
          guestId,
          'Negative Sentiment Detected',
          `Guest expressed ${sentimentResult.sentiment} sentiment: ${sentimentResult.reason}`,
          0.9,
          'Contact guest immediately'
        )
      }

      return {
        sentiment: sentimentResult,
        suggestions: suggestions,
        empatheticResponse: empatheticResponse,
        guestContext: guest
      }
    } catch (error) {
      console.error('Error processing guest message:', error)
      throw error
    }
  }

  static async generateGuestInsights(guestId: string): Promise<AIInsight[]> {
    try {
      const guest = await prisma.guest.findUnique({
        where: { id: guestId },
        include: {
          touchpoints: {
            orderBy: { timestamp: 'desc' },
            take: 20
          }
        }
      })

      if (!guest) {
        throw new Error('Guest not found')
      }

      const touchpointData = guest.touchpoints.map(tp => ({
        timestamp: tp.timestamp.toISOString(),
        type: tp.type,
        channel: tp.channel,
        content: tp.content,
        sentiment: tp.sentiment
      }))

      const [journeyInsights, needsPrediction] = await Promise.all([
        analyzeGuestJourney(touchpointData),
        predictGuestNeeds(
          {
            name: guest.name,
            stayDuration: Math.ceil((new Date(guest.checkOut).getTime() - new Date(guest.checkIn).getTime()) / (1000 * 60 * 60 * 24)),
            roomType: guest.roomNumber,
            previousStays: 0, // Would need to query historical data
            preferences: [] // Would extract from past interactions
          },
          touchpointData.slice(0, 5)
        )
      ])

      const insights: AIInsight[] = [
        ...journeyInsights.map(insight => ({
          id: `insight-${Date.now()}-${Math.random()}`,
          type: 'recommendation' as const,
          priority: insight.priority,
          title: insight.insight,
          description: insight.suggestedActions.join(', '),
          confidence: 0.8,
          action: insight.actionable ? insight.suggestedActions[0] : undefined,
          createdAt: new Date()
        })),
        {
          id: `prediction-${Date.now()}`,
          type: 'prediction' as const,
          priority: needsPrediction.confidence > 0.7 ? 'high' : 'medium',
          title: 'Guest Needs Prediction',
          description: needsPrediction.predictions.join(', '),
          confidence: needsPrediction.confidence,
          action: needsPrediction.recommendedPreemptiveActions[0],
          createdAt: new Date()
        }
      ]

      await this.saveInsights(guestId, insights)

      return insights
    } catch (error) {
      console.error('Error generating guest insights:', error)
      return []
    }
  }

  static async performSemanticSearch(query: string): Promise<{
    guests: Guest[]
    touchpoints: Touchpoint[]
  }> {
    try {
      const [guests, touchpoints] = await Promise.all([
        prisma.guest.findMany({ take: 50 }),
        prisma.touchpoint.findMany({
          take: 100,
          include: { guest: true },
          orderBy: { timestamp: 'desc' }
        })
      ])

      const guestDocs = guests.map(g => ({
        id: g.id,
        content: `${g.name} ${g.email} Room ${g.roomNumber}`
      }))

      const touchpointDocs = touchpoints.map(tp => ({
        id: tp.id,
        content: tp.content
      }))

      const [relevantGuestIds, relevantTouchpointIds] = await Promise.all([
        semanticSearch(query, guestDocs),
        semanticSearch(query, touchpointDocs)
      ])

      const relevantGuests = guests.filter(g => relevantGuestIds.includes(g.id))
      const relevantTouchpoints = touchpoints.filter(tp => relevantTouchpointIds.includes(tp.id))

      return {
        guests: relevantGuests as any,
        touchpoints: relevantTouchpoints as any
      }
    } catch (error) {
      console.error('Error performing semantic search:', error)
      return { guests: [], touchpoints: [] }
    }
  }

  static async generatePersonalizedMessage(
    guestId: string,
    occasion: string
  ): Promise<string> {
    try {
      const guest = await prisma.guest.findUnique({
        where: { id: guestId },
        include: {
          touchpoints: {
            orderBy: { timestamp: 'desc' },
            take: 5
          }
        }
      })

      if (!guest) {
        throw new Error('Guest not found')
      }

      const preferences = this.extractPreferences(guest.touchpoints as any[])
      const hotelServices = [
        'Spa treatments',
        'Room service',
        'Concierge services',
        'Restaurant reservations',
        'Transportation',
        'Tours and activities'
      ]

      return await generatePersonalizedOutreach(
        guest.name,
        occasion,
        preferences,
        hotelServices
      )
    } catch (error) {
      console.error('Error generating personalized message:', error)
      return `Dear Guest, we hope you're enjoying your stay with us.`
    }
  }

  private static buildGuestHistoryContext(touchpoints: any[]): string {
    return touchpoints
      .map(tp => `${tp.timestamp}: ${tp.type} via ${tp.channel} - ${tp.content.substring(0, 100)}`)
      .join('\n')
  }

  private static async createTouchpoint(
    guestId: string,
    content: string,
    sentiment: 'positive' | 'neutral' | 'negative',
    context?: string
  ) {
    return await prisma.touchpoint.create({
      data: {
        guestId,
        timestamp: new Date(),
        type: 'REQUEST', // Default type, should be inferred
        channel: 'APP', // Default channel, should be determined
        sentiment: sentiment.toUpperCase() as any,
        content,
        metadata: context ? { context } : undefined
      }
    })
  }

  private static async createAlertInsight(
    guestId: string,
    title: string,
    description: string,
    confidence: number,
    action?: string
  ) {
    return await prisma.aIInsight.create({
      data: {
        guestId,
        type: 'ALERT',
        priority: 'HIGH',
        title,
        description,
        confidence,
        action
      }
    })
  }

  private static async saveInsights(guestId: string, insights: AIInsight[]) {
    for (const insight of insights) {
      await prisma.aIInsight.create({
        data: {
          guestId,
          type: insight.type.toUpperCase() as any,
          priority: insight.priority.toUpperCase() as any,
          title: insight.title,
          description: insight.description,
          confidence: insight.confidence,
          action: insight.action
        }
      })
    }
  }

  private static extractPreferences(touchpoints: any[]): string[] {
    const preferences: string[] = []

    touchpoints.forEach(tp => {
      if (tp.content.toLowerCase().includes('spa')) preferences.push('spa services')
      if (tp.content.toLowerCase().includes('restaurant')) preferences.push('dining')
      if (tp.content.toLowerCase().includes('room service')) preferences.push('room service')
      if (tp.content.toLowerCase().includes('quiet')) preferences.push('quiet environment')
      if (tp.content.toLowerCase().includes('view')) preferences.push('room with view')
    })

    return [...new Set(preferences)]
  }
}

export * from './openai'
export * from './claude'
