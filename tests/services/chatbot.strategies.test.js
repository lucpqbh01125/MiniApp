import { beforeEach, describe, expect, it } from 'vitest'
import { buildLocalBotReply, resetLocalResponderState } from '@/modules/chatbot/services/local-responder'
import { createDefaultChatbotStrategies } from '@/modules/chatbot/services/strategies'

describe('chatbot local-responder Strategy Pipeline (OCP)', () => {
  beforeEach(() => {
    resetLocalResponderState()
  })

  it('solves math expressions via mathStrategy', () => {
    const reply = buildLocalBotReply('125 * 4')
    expect(reply.text.vi).toContain('500')
  })

  it('matches accented Vietnamese queries after diacritic normalization', () => {
    const reply = buildLocalBotReply('Điểm thưởng tích thế nào?')
    expect(reply.text.vi.length).toBeGreaterThan(20)
    expect(reply.actions.length).toBeGreaterThan(0)
  })

  it('supports extending with a custom strategy without modifying local-responder (OCP)', () => {
    const customStrategy = {
      id: 'custom_vip',
      handle(ctx) {
        if (ctx.normalizedQuery.includes('vip')) {
          return { text: { vi: 'Xin chào khách VIP!', en: 'Hello VIP!' }, actions: [] }
        }
        return null
      },
    }

    const strategies = [customStrategy, ...createDefaultChatbotStrategies()]
    const reply = buildLocalBotReply('Chế độ VIP có gì?', null, strategies)
    expect(reply.text.vi).toBe('Xin chào khách VIP!')
  })
})
