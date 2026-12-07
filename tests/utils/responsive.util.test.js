import { describe, expect, it } from 'vitest'
import { IPHONE_VIEWPORT_GROUPS, VIEWPORT_HEIGHT_TIERS, VIEWPORT_TIERS } from '@/constants'
import {
  isDesktopShellViewport,
  matchIphoneViewportGroup,
  pxToRem,
  resolveViewportHeightTier,
  resolveViewportProfile,
  resolveViewportTier,
} from '@/utils/responsive.util'

describe('Base responsive viewport utilities', () => {
  it('classifies all 12 iPhone viewport groups (iPhone 6 → iPhone 18 Pro Max) accurately', () => {
    expect(IPHONE_VIEWPORT_GROUPS).toHaveLength(12)

    for (const group of IPHONE_VIEWPORT_GROUPS) {
      const profile = resolveViewportProfile(group.width, group.height)
      expect(profile.tier).toBe(group.tier)
      expect(profile.heightTier).toBe(group.heightTier)
      expect(profile.isDesktopShell).toBe(false)
      expect(profile.isLandscapeMobile).toBe(false)
      expect(profile.orientation).toBe('portrait')
      expect(profile.matchedGroup?.id).toBe(group.id)
    }
  })

  it('handles ultra-compact screens (< 360px), phablets (440–519px), and desktop stage (>= 520×560)', () => {
    const se1 = resolveViewportProfile(320, 568)
    expect(se1.tier).toBe(VIEWPORT_TIERS.ULTRA_COMPACT)
    expect(se1.isCompactWidth).toBe(true)
    expect(se1.isShortHeight).toBe(true)
    expect(se1.isDesktopShell).toBe(false)

    const phablet = resolveViewportProfile(480, 920)
    expect(phablet.tier).toBe(VIEWPORT_TIERS.PRO_MAX)
    expect(phablet.heightTier).toBe(VIEWPORT_HEIGHT_TIERS.TALL)
    expect(phablet.isLargePhone).toBe(true)
    expect(phablet.isDesktopShell).toBe(false)

    const desktop = resolveViewportProfile(1440, 900)
    expect(desktop.tier).toBe(VIEWPORT_TIERS.DESKTOP)
    expect(desktop.isDesktopShell).toBe(true)
    expect(desktop.matchedGroup).toBeNull()

    const minDesktop = resolveViewportProfile(520, 560)
    expect(minDesktop.tier).toBe(VIEWPORT_TIERS.DESKTOP)
    expect(minDesktop.isDesktopShell).toBe(true)
  })

  it('keeps rotated mobile landscape devices out of the desktop iPhone bezel stage', () => {
    const landscapeCases = [
      [667, 375], // iPhone 6/7/8 landscape
      [812, 375], // iPhone X/XS/11 Pro/13 mini landscape
      [844, 390], // iPhone 12/13/14 landscape
      [932, 430], // iPhone 14/15 Pro Max landscape
      [956, 440], // iPhone 16/17/18 Pro Max landscape
    ]

    for (const [width, height] of landscapeCases) {
      const profile = resolveViewportProfile(width, height)
      expect(isDesktopShellViewport(width, height)).toBe(false)
      expect(profile.tier).toBe(VIEWPORT_TIERS.LANDSCAPE_MOBILE)
      expect(profile.heightTier).toBe(VIEWPORT_HEIGHT_TIERS.LANDSCAPE_SHORT)
      expect(profile.isLandscapeMobile).toBe(true)
      expect(profile.isShortHeight).toBe(true)
      expect(profile.orientation).toBe('landscape')
      expect(profile.matchedGroup).toBeNull()
    }
  })

  it('distinguishes short portrait iPhones (667px / 736px) from standard and tall viewports', () => {
    expect(resolveViewportHeightTier(667)).toBe(VIEWPORT_HEIGHT_TIERS.SHORT)
    expect(resolveViewportHeightTier(736)).toBe(VIEWPORT_HEIGHT_TIERS.SHORT)
    expect(resolveViewportHeightTier(780)).toBe(VIEWPORT_HEIGHT_TIERS.STANDARD)
    expect(resolveViewportHeightTier(852)).toBe(VIEWPORT_HEIGHT_TIERS.STANDARD)
    expect(resolveViewportHeightTier(912)).toBe(VIEWPORT_HEIGHT_TIERS.TALL)
    expect(resolveViewportHeightTier(956)).toBe(VIEWPORT_HEIGHT_TIERS.TALL)

    expect(resolveViewportTier(360, 780)).toBe(VIEWPORT_TIERS.COMPACT)
    expect(resolveViewportTier(402, 874)).toBe(VIEWPORT_TIERS.PRO)
    expect(resolveViewportTier(440, 956)).toBe(VIEWPORT_TIERS.PRO_MAX)
  })

  it('matches nearest iPhone group for custom mobile portrait widths', () => {
    expect(matchIphoneViewportGroup(380, 820)?.id).toBe('iphone-notch-375')
    expect(matchIphoneViewportGroup(435, 940)?.id).toBe('iphone-max-new-430')
  })

  it('converts dynamic pixel values to rem accurately for any active root font size', () => {
    expect(pxToRem(14, 14)).toBe('1.0000rem')
    expect(pxToRem(26, 13)).toBe('2.0000rem')
    expect(pxToRem(30, 15)).toBe('2.0000rem')
    expect(pxToRem(0, 13.5)).toBe('0.0000rem')
    expect(pxToRem(14, 0)).toBe('1.0000rem')
  })
})
