import { describe, expect, it } from 'vitest'
import { resolvePageTransition } from '@/composables/useRouteTransition'
import { TAB_KEYS } from '@/constants'

const makeRoute = (meta = {}) => ({ matched: [{}], meta })

describe('resolvePageTransition', () => {
  it('slides horizontally according to bottom-tab order', () => {
    const home = makeRoute({ tab: TAB_KEYS.HOME })
    const products = makeRoute({ tab: TAB_KEYS.PRODUCTS })
    const account = makeRoute({ tab: TAB_KEYS.ACCOUNT })

    expect(resolvePageTransition(products, home)).toBe('tab-next')
    expect(resolvePageTransition(account, products)).toBe('tab-next')
    expect(resolvePageTransition(home, account)).toBe('tab-prev')
    expect(resolvePageTransition(products, account)).toBe('tab-prev')
  })

  it('uses ios-push entering subpages and ios-pop returning to root tabs', () => {
    const products = makeRoute({ tab: TAB_KEYS.PRODUCTS })
    const detail = makeRoute({ tab: TAB_KEYS.PRODUCTS, back: true })

    expect(resolvePageTransition(detail, products)).toBe('ios-push')
    expect(resolvePageTransition(products, detail)).toBe('ios-pop')
  })

  it('uses history stack direction between two subpages', () => {
    const detailA = makeRoute({ tab: TAB_KEYS.PRODUCTS, back: true })
    const detailB = makeRoute({ tab: TAB_KEYS.PRODUCTS, back: true })

    expect(
      resolvePageTransition(detailB, detailA, { previousHistoryPos: 2, currentHistoryPos: 3 }),
    ).toBe('ios-push')
    expect(
      resolvePageTransition(detailA, detailB, { previousHistoryPos: 3, currentHistoryPos: 2 }),
    ).toBe('ios-pop')
  })

  it('falls back to page-fade on initial mount', () => {
    const home = makeRoute({ tab: TAB_KEYS.HOME })
    expect(resolvePageTransition(home, { matched: [] })).toBe('page-fade')
  })
})
