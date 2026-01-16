import OpenAI from 'openai'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

export interface SentimentAnalysisResult {
  sentiment: 'positive' | 'neutral' | 'negative'
  confidence: number
  reason: string
}

export interface ConversationSuggestion {
  response: string
  tone: 'professional' | 'friendly' | 'apologetic' | 'urgent'
  confidence: number
  reasoning: string
}

export async function analyzeSentiment(message: string): Promise<SentimentAnalysisResult> {
  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: `You are a sentiment analysis expert for hotel guest communications.
          Analyze the sentiment of guest messages and provide:
          1. Sentiment: positive, neutral, or negative
          2. Confidence score (0-1)
          3. Brief reason for the classification

          Respond in JSON format: { "sentiment": "positive|neutral|negative", "confidence": 0.85, "reason": "brief explanation" }`
        },
        {
          role: "user",
          content: message
        }
      ],
      temperature: 0.1,
      max_tokens: 150
    })

    const result = completion.choices[0]?.message?.content
    if (result) {
      return JSON.parse(result)
    }

    throw new Error('No response from OpenAI')
  } catch (error) {
    console.error('Error analyzing sentiment:', error)
    return {
      sentiment: 'neutral',
      confidence: 0.5,
      reason: 'Analysis failed, defaulting to neutral'
    }
  }
}

function getMockSuggestions(guestMessage: string): ConversationSuggestion[] {
  return [
    {
      response: "Thank you for reaching out to us. We understand your concern and will address it promptly to ensure your comfort during your stay.",
      tone: 'professional',
      confidence: 0.85,
      reasoning: 'Professional acknowledgment with commitment to resolution'
    },
    {
      response: "We sincerely apologize for any inconvenience. Let me personally look into this matter right away and get back to you within the next 15 minutes with a solution.",
      tone: 'apologetic',
      confidence: 0.90,
      reasoning: 'Apologetic tone with specific timeframe shows urgency and care'
    },
    {
      response: "Hi there! Thanks for letting us know about this. We really appreciate your feedback and want to make sure everything is perfect for your stay. Let me see what we can do to help!",
      tone: 'friendly',
      confidence: 0.75,
      reasoning: 'Friendly and approachable response that acknowledges feedback positively'
    }
  ]
}

export async function generateResponseSuggestions(
  guestMessage: string,
  context: string
): Promise<ConversationSuggestion[]> {
  // Check if API key is configured
  if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'your-openai-api-key-here') {
    return getMockSuggestions(guestMessage)
  }

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: `You are a hotel customer service AI assistant. Generate 3 different response suggestions for staff to reply to guest messages.

          Each response should have:
          - A professional, empathetic tone appropriate for luxury hotel service
          - Different approaches (professional, friendly, apologetic, urgent as needed)
          - High confidence scores for well-suited responses

          Context: ${context}

          Respond in JSON format:
          [
            {
              "response": "suggested response text",
              "tone": "professional|friendly|apologetic|urgent",
              "confidence": 0.85,
              "reasoning": "why this response fits"
            }
          ]`
        },
        {
          role: "user",
          content: guestMessage
        }
      ],
      temperature: 0.7,
      max_tokens: 800
    })

    const result = completion.choices[0]?.message?.content
    if (result) {
      return JSON.parse(result)
    }

    throw new Error('No response from OpenAI')
  } catch (error) {
    console.error('Error generating suggestions:', error)
    return [{
      response: "Thank you for contacting us. We'll look into this matter and get back to you shortly.",
      tone: 'professional',
      confidence: 0.6,
      reasoning: 'Generic professional response due to API error'
    }]
  }
}

export async function generateEmbeddings(text: string): Promise<number[]> {
  try {
    const response = await openai.embeddings.create({
      model: "text-embedding-3-small",
      input: text,
    })

    return response.data[0].embedding
  } catch (error) {
    console.error('Error generating embeddings:', error)
    return []
  }
}

export async function semanticSearch(query: string, documents: { id: string, content: string }[]): Promise<string[]> {
  try {
    const queryEmbedding = await generateEmbeddings(query)

    if (queryEmbedding.length === 0) {
      return []
    }

    const documentsWithEmbeddings = await Promise.all(
      documents.map(async (doc) => ({
        ...doc,
        embedding: await generateEmbeddings(doc.content)
      }))
    )

    const similarities = documentsWithEmbeddings
      .map(doc => ({
        id: doc.id,
        similarity: cosineSimilarity(queryEmbedding, doc.embedding)
      }))
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, 5)
      .map(item => item.id)

    return similarities
  } catch (error) {
    console.error('Error in semantic search:', error)
    return []
  }
}

function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length) return 0

  let dotProduct = 0
  let normA = 0
  let normB = 0

  for (let i = 0; i < a.length; i++) {
    dotProduct += a[i] * b[i]
    normA += a[i] * a[i]
    normB += b[i] * b[i]
  }

  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB))
}