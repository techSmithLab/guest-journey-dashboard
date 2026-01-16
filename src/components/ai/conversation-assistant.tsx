'use client'

import React, { useState, useEffect } from 'react'
import { MessageSquare, Wand2, Copy, Send, Lightbulb } from 'lucide-react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ConversationSuggestion } from '@/lib/ai/openai'
import { ContextualResponse } from '@/lib/ai/claude'
import { cn } from '@/lib/utils'

interface ConversationAssistantProps {
  isVisible: boolean
  onClose: () => void
  guestMessage?: string
  guestContext?: string
  onSendResponse: (response: string) => Promise<void>
}

export function ConversationAssistant({
  isVisible,
  onClose,
  guestMessage,
  guestContext,
  onSendResponse
}: ConversationAssistantProps) {
  const [currentDraft, setCurrentDraft] = useState('')
  const [suggestions, setSuggestions] = useState<ConversationSuggestion[]>([])
  const [empatheticResponse, setEmpatheticResponse] = useState<ContextualResponse | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [selectedTone, setSelectedTone] = useState<'professional' | 'friendly' | 'apologetic' | 'urgent'>('professional')
  const [isSending, setIsSending] = useState(false)

  useEffect(() => {
    if (isVisible && guestMessage) {
      generateSuggestions()
    }
  }, [isVisible, guestMessage])

  const generateSuggestions = async () => {
    if (!guestMessage) return

    setIsGenerating(true)
    try {
      const response = await fetch('/api/ai/suggestions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: guestMessage,
          context: guestContext,
          tone: selectedTone
        })
      })

      const data = await response.json()
      setSuggestions(data.suggestions || [])
      setEmpatheticResponse(data.empatheticResponse)

      if (data.suggestions?.[0]) {
        setCurrentDraft(data.suggestions[0].response)
      }
    } catch (error) {
      console.error('Error generating suggestions:', error)
    } finally {
      setIsGenerating(false)
    }
  }

  const handleToneChange = (tone: typeof selectedTone) => {
    setSelectedTone(tone)
    generateSuggestions()
  }

  const handleSendResponse = async () => {
    if (!currentDraft.trim()) return

    setIsSending(true)
    try {
      await onSendResponse(currentDraft)
      setCurrentDraft('')
      onClose()
    } catch (error) {
      console.error('Error sending response:', error)
    } finally {
      setIsSending(false)
    }
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
  }

  const getToneColor = (tone: string) => {
    switch (tone) {
      case 'professional':
        return 'bg-blue-100 text-blue-800'
      case 'friendly':
        return 'bg-green-100 text-green-800'
      case 'apologetic':
        return 'bg-orange-100 text-orange-800'
      case 'urgent':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  if (!isVisible) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto m-4">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Wand2 className="w-6 h-6 text-blue-600" />
              <h2 className="text-xl font-semibold text-gray-900">AI Conversation Assistant</h2>
            </div>
            <Button variant="ghost" onClick={onClose}>
              ×
            </Button>
          </div>

          {guestMessage && (
            <div className="mt-4 p-4 bg-gray-50 rounded-lg">
              <h3 className="text-sm font-medium text-gray-700 mb-2">Guest Message:</h3>
              <p className="text-gray-900">{guestMessage}</p>
            </div>
          )}
        </div>

        <div className="p-6 space-y-6">
          <div className="flex items-center space-x-2">
            <span className="text-sm font-medium text-gray-700">Response Tone:</span>
            {(['professional', 'friendly', 'apologetic', 'urgent'] as const).map((tone) => (
              <button
                key={tone}
                onClick={() => handleToneChange(tone)}
                className={cn(
                  'px-3 py-1 text-xs rounded-full transition-colors capitalize',
                  selectedTone === tone
                    ? getToneColor(tone)
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                )}
              >
                {tone}
              </button>
            ))}
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Your Response:
              </label>
              <textarea
                value={currentDraft}
                onChange={(e) => setCurrentDraft(e.target.value)}
                className="w-full h-32 p-3 border border-gray-200 rounded-lg resize-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Type your response or select from AI suggestions below..."
              />

              <div className="flex justify-between items-center mt-2">
                <div className="text-xs text-gray-500">
                  {currentDraft.length}/500 characters
                </div>
                <Button
                  onClick={handleSendResponse}
                  disabled={isSending || !currentDraft.trim()}
                  className="flex items-center space-x-2"
                >
                  <Send className="w-4 h-4" />
                  <span>{isSending ? 'Sending...' : 'Send Response'}</span>
                </Button>
              </div>
            </div>

            {empatheticResponse && (
              <Card className="border-l-4 border-blue-500 bg-blue-50">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm flex items-center space-x-2">
                    <Lightbulb className="w-4 h-4 text-blue-600" />
                    <span>Claude&#39;s Empathetic Response</span>
                    <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                      {Math.round(empatheticResponse.confidence * 100)}% confidence
                    </span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-800 mb-3">{empatheticResponse.response}</p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <span className={cn(
                        'text-xs px-2 py-1 rounded-full',
                        empatheticResponse.empathyLevel === 'high' ? 'bg-green-100 text-green-800' :
                        empatheticResponse.empathyLevel === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-gray-100 text-gray-800'
                      )}>
                        {empatheticResponse.empathyLevel} empathy
                      </span>
                    </div>
                    <div className="flex space-x-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => copyToClipboard(empatheticResponse.response)}
                      >
                        <Copy className="w-3 h-3" />
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => setCurrentDraft(empatheticResponse.response)}
                      >
                        Use This
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            <div className="space-y-3">
              <h3 className="text-sm font-medium text-gray-700">AI Suggestions:</h3>

              {isGenerating ? (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  <span className="ml-3 text-sm text-gray-600">Generating suggestions...</span>
                </div>
              ) : (
                suggestions.map((suggestion, index) => (
                  <Card key={index} className="transition-all hover:shadow-md">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-2">
                        <span className={cn(
                          'text-xs px-2 py-1 rounded-full capitalize',
                          getToneColor(suggestion.tone)
                        )}>
                          {suggestion.tone}
                        </span>
                        <span className="text-xs text-gray-500">
                          {Math.round(suggestion.confidence * 100)}% match
                        </span>
                      </div>

                      <p className="text-sm text-gray-800 mb-3">{suggestion.response}</p>

                      <div className="flex items-center justify-between">
                        <p className="text-xs text-gray-600">{suggestion.reasoning}</p>
                        <div className="flex space-x-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => copyToClipboard(suggestion.response)}
                          >
                            <Copy className="w-3 h-3" />
                          </Button>
                          <Button
                            size="sm"
                            onClick={() => setCurrentDraft(suggestion.response)}
                          >
                            Use This
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
