import { describe, expect, it } from 'vitest'
import { createReplyDeck, trySolveMath } from '@/modules/chatbot/services/deck.util'
import { parseGeminiSseLine, readGeminiSseStream } from '@/modules/chatbot/services/gemini.stream'

describe('Chatbot deck & math utilities', () => {
  it('never repeats the same variant consecutively across deck cycles', () => {
    const deck = createReplyDeck()
    const variants = ['A', 'B', 'C']
    let previous = null
    for (let i = 0; i < 30; i++) {
      const picked = deck.pick('greet', variants)
      expect(picked).not.toBe(previous)
      previous = picked
    }
  })

  it('solves arithmetic expressions and guards division by zero', () => {
    expect(trySolveMath('12 x 5')).toEqual({ expr: '12 × 5', result: '60', divZero: false })
    expect(trySolveMath('10 / 4')).toEqual({ expr: '10 ÷ 4', result: '2.5', divZero: false })
    expect(trySolveMath('5 / 0')).toEqual({ expr: '5 ÷ 0', result: null, divZero: true })
    expect(trySolveMath('xin chào')).toBeNull()
  })
})

describe('Gemini SSE stream parser', () => {
  it('joins multiple candidate parts in a single SSE data line', () => {
    const line =
      'data: {"candidates":[{"content":{"parts":[{"text":"Xin "},{"text":"chào!"}]}}]}'
    expect(parseGeminiSseLine(line)).toBe('Xin chào!')
    expect(parseGeminiSseLine('data: [DONE]')).toBe('')
  })

  it('flushes trailing SSE chunk even without a final newline', async () => {
    const encoder = new TextEncoder()
    const stream = new ReadableStream({
      start(controller) {
        controller.enqueue(
          encoder.encode('data: {"candidates":[{"content":{"parts":[{"text":"Phần 1 "}]}}]}\n'),
        )
        // Chunk cuối cố tình không có '\n' để kiểm tra flush buffer
        controller.enqueue(
          encoder.encode('data: {"candidates":[{"content":{"parts":[{"text":"**Phần 2**"}]}}]}'),
        )
        controller.close()
      },
    })
    const fakeResponse = new Response(stream)
    const chunks = []
    const finalText = await readGeminiSseStream(fakeResponse, (text) => chunks.push(text))

    expect(finalText).toBe('Phần 1 Phần 2')
    expect(chunks.at(-1)).toBe('Phần 1 Phần 2')
  })
})
