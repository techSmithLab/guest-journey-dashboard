import Anthropic from '@anthropic-ai/sdk'

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
})

export interface ContextualResponse {
  response: string
  empathyLevel: 'low' | 'medium' | 'high'
  confidence: number
  keyPoints: string[]
}

export interface GuestInsight {
  insight: string
  actionable: boolean
  priority: 'low' | 'medium' | 'high' | 'urgent'
  suggestedActions: string[]
}

function getMockEmpatheticResponse(guestMessage: string): ContextualResponse {
  return {
    response: "I completely understand your concern, and I sincerely apologize for any inconvenience this has caused. Your comfort and satisfaction are our top priorities, and I want to personally ensure we resolve this matter immediately. Let me connect with the appropriate team right away to address this issue and provide you with a solution that exceeds your expectations.",
    empathyLevel: 'high',
    confidence: 0.88,
    keyPoints: [
      'Acknowledging concern with empathy',
      'Personal responsibility and commitment',
      'Immediate action promise',
      'Exceeding expectations focus'
    ]
  }
}

export async function generateEmpatheticResponse(
  guestMessage: string,
  guestHistory: string,
  currentContext: string
): Promise<ContextualResponse> {
  if (!process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_API_KEY === 'your-anthropic-api-key-here') {
    return getMockEmpatheticResponse(guestMessage)
  }

  try {
    const message = await anthropic.messages.create({
      model: "claude-3-5-sonnet-latest",
      max_tokens: 500,
      temperature: 0.3,
      messages: [
        {
          role: "user",
          content: `You are an expert in hospitality and guest relations. Generate a highly empathetic, contextual response to a guest message.

Guest Message: "${guestMessage}"

Guest History: ${guestHistory}

Current Context: ${currentContext}

Please provide:
1. A warm, understanding response that acknowledges their feelings
2. Specific actions you'll take to address their concern
3. Appropriate empathy level and confidence

Format your response as JSON:
{
  "response": "your empathetic response here",
  "empathyLevel": "low|medium|high",
  "confidence": 0.85,
  "keyPoints": ["point 1", "point 2", "point 3"]
}

Make sure the response feels genuine and human, not robotic.`
        }
      ]
    })

    const content = message.content[0]
    if (content.type === 'text') {
      return JSON.parse(content.text)
    }

    throw new Error('Invalid response format from Claude')
  } catch (error) {
    console.error('Error generating empathetic response:', error)
    return {
      response: "I understand this situation must be frustrating for you. Let me personally look into this right away and ensure we resolve it to your satisfaction.",
      empathyLevel: 'medium',
      confidence: 0.7,
      keyPoints: ['Acknowledging frustration', 'Personal attention', 'Resolution commitment']
    }
  }
}

export async function analyzeGuestJourney(
  touchpoints: Array<{
    timestamp: string
    type: string
    channel: string
    content: string
    sentiment: string
  }>
): Promise<GuestInsight[]> {
  try {
    const message = await anthropic.messages.create({
      model: "claude-3-5-sonnet-latest",
      max_tokens: 800,
      temperature: 0.2,
      messages: [
        {
          role: "user",
          content: `Analyze this guest's journey and provide actionable insights for the hotel staff.

Guest Touchpoints:
${JSON.stringify(touchpoints, null, 2)}

Please identify:
1. Patterns in guest behavior/satisfaction
2. Potential issues or opportunities
3. Recommended actions for staff
4. Priority levels for each insight

Format as JSON array:
[
  {
    "insight": "specific observation about the guest",
    "actionable": true/false,
    "priority": "low|medium|high|urgent",
    "suggestedActions": ["action 1", "action 2"]
  }
]`
        }
      ]
    })

    const content = message.content[0]
    if (content.type === 'text') {
      return JSON.parse(content.text)
    }

    throw new Error('Invalid response format from Claude')
  } catch (error) {
    console.error('Error analyzing guest journey:', error)
    return [{
      insight: 'Unable to analyze journey due to processing error',
      actionable: false,
      priority: 'low',
      suggestedActions: ['Review guest history manually']
    }]
  }
}

export async function predictGuestNeeds(
  guestProfile: {
    name: string
    stayDuration: number
    roomType: string
    previousStays: number
    preferences: string[]
  },
  currentTouchpoints: Array<{ type: string, content: string, sentiment: string }>
): Promise<{
  predictions: string[]
  confidence: number
  timeframe: string
  recommendedPreemptiveActions: string[]
}> {
  try {
    const message = await anthropic.messages.create({
      model: "claude-3-5-sonnet-latest",
      max_tokens: 600,
      temperature: 0.4,
      messages: [
        {
          role: "user",
          content: `Based on this guest's profile and recent interactions, predict their likely needs and preferences.

Guest Profile:
${JSON.stringify(guestProfile, null, 2)}

Recent Touchpoints:
${JSON.stringify(currentTouchpoints, null, 2)}

Provide predictions about:
1. Services they might request
2. Potential issues they might encounter
3. Opportunities to exceed expectations
4. Timeline for when these needs might arise

Format as JSON:
{
  "predictions": ["prediction 1", "prediction 2", "prediction 3"],
  "confidence": 0.75,
  "timeframe": "next 24 hours|next 2 days|during stay",
  "recommendedPreemptiveActions": ["action 1", "action 2"]
}`
        }
      ]
    })

    const content = message.content[0]
    if (content.type === 'text') {
      return JSON.parse(content.text)
    }

    throw new Error('Invalid response format from Claude')
  } catch (error) {
    console.error('Error predicting guest needs:', error)
    return {
      predictions: ['Unable to generate predictions due to processing error'],
      confidence: 0.3,
      timeframe: 'unknown',
      recommendedPreemptiveActions: ['Monitor guest interactions closely']
    }
  }
}

export async function generatePersonalizedOutreach(
  guestName: string,
  occasion: string,
  guestPreferences: string[],
  hotelServices: string[]
): Promise<string> {
  try {
    const message = await anthropic.messages.create({
      model: "claude-3-5-sonnet-latest",
      max_tokens: 300,
      temperature: 0.6,
      messages: [
        {
          role: "user",
          content: `Create a personalized message for a hotel guest.

Guest Name: ${guestName}
Occasion: ${occasion}
Guest Preferences: ${guestPreferences.join(', ')}
Available Hotel Services: ${hotelServices.join(', ')}

Write a warm, personal message that:
1. Acknowledges the guest by name
2. References the occasion naturally
3. Suggests relevant services based on their preferences
4. Feels genuine and not overly sales-y
5. Maintains luxury hotel tone

Keep it concise and actionable.`
        }
      ]
    })

    const content = message.content[0]
    if (content.type === 'text') {
      return content.text
    }

    throw new Error('Invalid response format from Claude')
  } catch (error) {
    console.error('Error generating personalized outreach:', error)
    return `Dear ${guestName}, we hope you're enjoying your stay with us. Please don't hesitate to reach out if there's anything we can do to make your experience even better.`
  }
}
