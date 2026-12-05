import {
  LEDGER_TYPES,
  NOTIFICATION_CATEGORIES,
  POINT_BUCKETS,
  ROUTE_PATHS,
  STORE_INFO,
} from '@/constants'
import { appendLedgerEntry, logActivity, memberState, pushNotification } from '@/stores'
import { fail, ok } from './http.client'

const ZALO_FOLLOW_REWARD_POINTS = 15

function getZmpBridge() {
  if (typeof window === 'undefined') return null
  return window.zmp || window.ZMP || null
}

function copySilently(text) {
  if (!text || typeof navigator === 'undefined') return Promise.resolve(false)
  if (navigator.clipboard?.writeText) {
    return navigator.clipboard
      .writeText(text)
      .then(() => true)
      .catch(() => fallbackCopy(text))
  }
  return Promise.resolve(fallbackCopy(text))
}

function fallbackCopy(text) {
  try {
    const el = document.createElement('textarea')
    el.value = text
    el.setAttribute('readonly', '')
    el.style.position = 'fixed'
    el.style.opacity = '0'
    document.body.appendChild(el)
    el.select()
    const success = document.execCommand('copy')
    document.body.removeChild(el)
    return success
  } catch {
    return false
  }
}

function openExternalLink(url) {
  if (typeof window === 'undefined' || !url) return false
  try {
    const opened = window.open(url, '_blank', 'noopener,noreferrer')
    if (!opened) {
      window.location.href = url
    }
    return true
  } catch {
    window.location.href = url
    return true
  }
}

function normalizeVnPhone(raw) {
  const digits = String(raw || '').replace(/\D+/g, '')
  if (digits.startsWith('84') && digits.length === 11) {
    return `0${digits.slice(2)}`
  }
  return digits
}

function formatVnPhone(digits) {
  if (digits.length === 10) {
    return `${digits.slice(0, 4)} ${digits.slice(4, 7)} ${digits.slice(7)}`
  }
  return digits
}

export const zaloService = {
  getRuntimeEnv() {
    if (typeof window === 'undefined') return 'web'
    if (window.ZaloJavaScriptInterface || getZmpBridge()) return 'zmp'
    if (typeof navigator !== 'undefined' && /Zalo/i.test(navigator.userAgent || '')) {
      return 'zalo-browser'
    }
    return 'web'
  },

  isZaloMiniApp() {
    return this.getRuntimeEnv() === 'zmp'
  },

  getOAUrl() {
    return STORE_INFO.zaloUrl
  },

  isFollowingOA() {
    return Boolean(memberState.user.zaloOaFollowed)
  },

  async openOAChat({ message = '', productName = '' } = {}) {
    const cleanMsg = String(message || '').trim()
    const copied = cleanMsg ? await copySilently(cleanMsg) : false
    const zmp = getZmpBridge()
    const oaId = STORE_INFO.zaloOaId || STORE_INFO.zaloPhone

    let mode = 'deep-link'
    if (zmp && typeof zmp.openChat === 'function') {
      try {
        await zmp.openChat({
          type: STORE_INFO.zaloOaId ? 'oa' : 'user',
          id: oaId,
          message: cleanMsg,
        })
        mode = 'zmp'
      } catch {
        openExternalLink(this.getOAUrl())
      }
    } else {
      openExternalLink(this.getOAUrl())
    }

    logActivity(
      productName
        ? `Nhắn tin Zalo OA hỏi tư vấn ${productName}`
        : `Mở cuộc trò chuyện Zalo với ${STORE_INFO.zaloOA}`,
    )

    return ok({ copied, mode, url: this.getOAUrl() })
  },

  async followOA({ openPage = true } = {}) {
    const zmp = getZmpBridge()
    const oaId = STORE_INFO.zaloOaId

    if (zmp && typeof zmp.followOA === 'function' && oaId) {
      try {
        await zmp.followOA({ id: oaId })
      } catch {
        if (openPage) openExternalLink(this.getOAUrl())
      }
    } else if (openPage) {
      openExternalLink(this.getOAUrl())
    }

    memberState.user.zaloOaFollowed = true
    memberState.user.zaloLinked = true

    let bonusAwarded = false
    if (!memberState.zaloFollowRewarded) {
      memberState.zaloFollowRewarded = true
      bonusAwarded = true
      appendLedgerEntry({
        type: LEDGER_TYPES.EARN,
        bucket: POINT_BUCKETS.AVAILABLE,
        points: ZALO_FOLLOW_REWARD_POINTS,
        title: `Quan tâm ${STORE_INFO.zaloOA}`,
        detail: 'Thưởng kết nối Zalo OA lần đầu (+15 điểm)',
      })
      pushNotification({
        category: NOTIFICATION_CATEGORIES.POINTS,
        icon: 'chat',
        tone: 'lg-sky',
        to: ROUTE_PATHS.POINTS,
        dedupeKey: `zalo-oa-follow-${memberState.user.id}`,
        title: {
          vi: `Đã quan tâm ${STORE_INFO.zaloOA} (+${ZALO_FOLLOW_REWARD_POINTS}đ)`,
          en: `Followed ${STORE_INFO.zaloOA} (+${ZALO_FOLLOW_REWARD_POINTS} pts)`,
        },
        body: {
          vi: 'Bạn đã bật thông báo ưu đãi mùa vụ, điểm thưởng và nhắc voucher qua Zalo OA.',
          en: 'You enabled seasonal offers, loyalty points, and voucher alerts via Zalo OA.',
        },
        badge: { vi: `+${ZALO_FOLLOW_REWARD_POINTS}đ`, en: `+${ZALO_FOLLOW_REWARD_POINTS} pts` },
      })
    }

    logActivity(`Đã quan tâm ${STORE_INFO.zaloOA}`)
    return ok({
      followed: true,
      bonusAwarded,
      points: bonusAwarded ? ZALO_FOLLOW_REWARD_POINTS : 0,
    })
  },

  async unfollowOA() {
    const zmp = getZmpBridge()
    if (zmp && typeof zmp.unfollowOA === 'function' && STORE_INFO.zaloOaId) {
      try {
        await zmp.unfollowOA({ id: STORE_INFO.zaloOaId })
      } catch {
        // ignore native cancel
      }
    }
    memberState.user.zaloOaFollowed = false
    logActivity(`Đã tắt thông báo từ ${STORE_INFO.zaloOA}`)
    return ok({ followed: false })
  },

  updateZaloPhone(rawPhone) {
    const digits = normalizeVnPhone(rawPhone)
    if (!/^0[35789]\d{8}$/.test(digits)) {
      return fail('Số điện thoại Zalo chưa hợp lệ (gồm 10 số, bắt đầu bằng 03/05/07/08/09).', 'INVALID_PHONE')
    }
    const formatted = formatVnPhone(digits)
    memberState.user.phone = formatted
    memberState.user.zaloLinked = true
    logActivity(`Cập nhật liên kết SĐT Zalo ${formatted}`)
    return ok({ phone: formatted })
  },

  async shareViaZalo({ title, text, url }) {
    const shareUrl = url || (typeof window !== 'undefined' ? window.location.href : '')
    const zmp = getZmpBridge()

    if (zmp && typeof zmp.openShareSheet === 'function') {
      try {
        await zmp.openShareSheet({
          type: 'link',
          data: {
            link: shareUrl,
            chatOnly: false,
          },
        })
        return { ok: true, method: 'zmp' }
      } catch {
        // fallback below
      }
    }

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title, text, url: shareUrl })
        return { ok: true, method: 'web-share' }
      } catch (err) {
        if (err?.name === 'AbortError') return { ok: false, cancelled: true }
      }
    }

    const copied = await copySilently([text, shareUrl].filter(Boolean).join('\n'))
    return { ok: copied, method: 'clipboard' }
  },

  async makePhoneCall(phone = STORE_INFO.phone) {
    const clean = normalizeVnPhone(phone)
    const zmp = getZmpBridge()
    if (zmp && typeof zmp.openPhone === 'function') {
      try {
        await zmp.openPhone({ phoneNumber: clean })
        return ok({ mode: 'zmp', phone: clean })
      } catch {
        // fallback to tel:
      }
    }
    if (typeof window !== 'undefined') {
      window.location.href = `tel:${clean}`
    }
    return ok({ mode: 'tel', phone: clean })
  },

  async scanQRCode() {
    const zmp = getZmpBridge()
    if (zmp && typeof zmp.scanQRCode === 'function') {
      try {
        const res = await zmp.scanQRCode({})
        const content = String(res?.content || '').trim()
        if (content) return ok({ content, mode: 'zmp' })
      } catch {
        return fail('Không thể quét mã bằng Zalo Camera.', 'ZMP_SCAN_FAILED')
      }
    }
    return fail('ZMP_UNAVAILABLE', 'ZMP_UNAVAILABLE')
  },
}
