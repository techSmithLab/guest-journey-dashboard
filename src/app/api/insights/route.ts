import { NextRequest, NextResponse } from 'next/server'
import { getAIInsights } from '@/lib/data'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const guestId = searchParams.get('guestId')
    
    const insights = await getAIInsights(guestId || undefined)
    return NextResponse.json(insights)
  } catch (error) {
    console.error('Error fetching AI insights:', error)
    return NextResponse.json(
      { error: 'Failed to fetch AI insights' },
      { status: 500 }
    )
  }
}