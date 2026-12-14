import { afterEach, describe, expect, it, vi } from 'vitest'
import { LOCALES } from '@/constants'
import { request } from '@/services/http.client'
import { formatCurrency, formatDate, formatNumber, normalizeSearchText } from '@/utils/format.util'
import { validateChatPayload } from '../../worker/validators/chat.validator.js'

describe('formatNumber & formatCurrency', () => {
  it('returns em-dash for missing or invalid values', () => {
    const invalidInputs = [null, undefined, '', '   ', Number.NaN, Number.POSITIVE_INFINITY, true, false, {}, []]
    for (const input of invalidInputs) {
      expect(formatNumber(input)).toBe('—')
      expect(formatCurrency(input)).toBe('—')
    }
  })

  it('formats zero and negative zero cleanly without treating as missing', () => {
    expect(formatNumber(0)).toBe('0')
    expect(formatNumber('0')).toBe('0')
    expect(formatNumber(-0)).toBe('0')
    expect(formatCurrency(0)).toBe('0 VND')
    expect(formatCurrency('0')).toBe('0 VND')
    expect(formatCurrency(-0)).toBe('0 VND')
  })

  it('always uses explicit currencyCode suffix (default VND) regardless of locale', () => {
    expect(formatCurrency(1500000, LOCALES.VI)).toBe('1.500.000 VND')
    expect(formatCurrency(1500000, LOCALES.EN)).toBe('1,500,000 VND')
    expect(formatCurrency(1500000, LOCALES.VI, 'USD')).toBe('1.500.000 USD')
  })

  it('strips Vietnamese diacritics in normalizeSearchText for chatbot and search matching', () => {
    expect(normalizeSearchText('Điểm thưởng sầu riêng Đắk Lắk')).toBe('diem thuong sau rieng dak lak')
    expect(normalizeSearchText(null)).toBe('')
  })

  it('parses space-separated datetime strings safely in formatDate', () => {
    expect(formatDate('2026-12-14 09:30:00')).not.toBe('')
    expect(formatDate('invalid-date')).toBe('')
  })
})

describe('worker chat.validator clampNumber null/blank/boolean guards', () => {
  it('uses defaults instead of coercing null, empty string, or false to 0', () => {
    const res = validateChatPayload({
      contents: [{ role: 'user', parts: [{ text: 'Xin chào' }] }],
      generationConfig: {
        temperature: null,
        topP: '',
        maxOutputTokens: false,
      },
    })
    expect(res.ok).toBe(true)
    expect(res.data.generationConfig.temperature).toBeGreaterThan(0)
    expect(res.data.generationConfig.topP).toBeGreaterThan(0.5)
    expect(res.data.generationConfig.maxOutputTokens).toBeGreaterThanOrEqual(420)
  })
})

describe('http.client request invalid response guard', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('returns ERR_INVALID_RESPONSE when a 200 response body is not valid JSON', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: vi.fn().mockRejectedValue(new SyntaxError('Unexpected token <')),
      }),
    )

    const res = await request('/test-invalid')
    expect(res.ok).toBe(false)
    expect(res.error.code).toBe('ERR_INVALID_RESPONSE')
  })

  it('returns ERR_INVALID_RESPONSE when a 200 response JSON is null or primitive', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: vi.fn().mockResolvedValue(null),
      }),
    )

    const res = await request('/test-null')
    expect(res.ok).toBe(false)
    expect(res.error.code).toBe('ERR_INVALID_RESPONSE')
  })
})
