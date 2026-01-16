import { NextRequest, NextResponse } from 'next/server'
import { markInsightAsResolved } from '@/lib/data'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    await markInsightAsResolved(id)
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error resolving insight:', error)
    return NextResponse.json(
      { error: 'Failed to resolve insight' },
      { status: 500 }
    )
  }
}