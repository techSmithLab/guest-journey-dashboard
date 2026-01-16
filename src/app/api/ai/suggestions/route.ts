import { NextRequest, NextResponse } from 'next/server'
import { generateResponseSuggestions } from '@/lib/ai/openai'
import { generateEmpatheticResponse } from '@/lib/ai/claude'

export async function POST(request: NextRequest) {
  try {
    const { message, context, tone } = await request.json()

    if (!message) {
      return NextResponse.json(
        { error: 'Message is required' },
        { status: 400 }
      )
    }

    const [suggestions, empatheticResponse] = await Promise.all([
      generateResponseSuggestions(message, context || ''),
      generateEmpatheticResponse(
        message,
        context || '',
        `Generate a ${tone || 'professional'} response to this guest message.`
      )
    ])

    return NextResponse.json({
      suggestions,
      empatheticResponse,
      message: 'Suggestions generated successfully'
    })
  } catch (error) {
    console.error('Error generating AI suggestions:', error)
    return NextResponse.json(
      { error: 'Failed to generate suggestions' },
      { status: 500 }
    )
  }
}
