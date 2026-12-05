import {
  findAnyUserByPhone,
  loginAsUser,
  logoutUser,
  pendingRefCode,
  registerAndLoginByPhone,
} from '@/stores'
import { fail, ok } from './http.client'
import { memberService } from './member.service'

const OTP_TTL_MS = 120_000
const activeOtps = new Map()

function normalizeVnPhone(raw) {
  const digits = String(raw || '').replace(/\D+/g, '')
  if (digits.startsWith('84') && digits.length === 11) return `0${digits.slice(2)}`
  return digits
}

function formatVnPhone(digits) {
  if (digits.length === 10) return `${digits.slice(0, 4)} ${digits.slice(4, 7)} ${digits.slice(7)}`
  return digits
}

function consumePendingReferral() {
  const ref = String(pendingRefCode.value || '').trim().toUpperCase()
  if (!ref) return null
  pendingRefCode.value = ''
  const res = memberService.claimReferralCode(ref)
  return res.ok ? res.data : null
}

export const authService = {
  requestOtp(rawPhone) {
    const digits = normalizeVnPhone(rawPhone)
    if (!/^0[35789]\d{8}$/.test(digits)) {
      return fail('Vui lòng nhập số điện thoại Việt Nam hợp lệ (10 số, VD: 0901234286).', 'INVALID_PHONE')
    }

    const otp = String(Math.floor(100000 + Math.random() * 900000))
    const expiresAt = Date.now() + OTP_TTL_MS
    activeOtps.set(digits, { otp, expiresAt })

    const existing = findAnyUserByPhone(digits)
    return ok({
      phone: digits,
      formattedPhone: formatVnPhone(digits),
      otp,
      expiresInSec: Math.round(OTP_TTL_MS / 1000),
      existingUser: existing ? existing.user : null,
    })
  },

  verifyOtpAndLogin({ phone, code, name = '' }) {
    const digits = normalizeVnPhone(phone)
    const cleanCode = String(code || '').replace(/\D+/g, '')
    if (cleanCode.length !== 6) {
      return fail('Vui lòng nhập đủ 6 chữ số mã OTP.', 'INCOMPLETE_OTP')
    }

    const record = activeOtps.get(digits)
    if (!record) {
      return fail('Chưa có mã OTP cho số điện thoại này. Hãy bấm Gửi lại mã.', 'NO_OTP')
    }
    if (Date.now() > record.expiresAt) {
      activeOtps.delete(digits)
      return fail('Mã OTP đã hết hạn (2 phút). Vui lòng gửi lại mã mới.', 'OTP_EXPIRED')
    }
    if (record.otp !== cleanCode) {
      return fail('Mã OTP không chính xác. Vui lòng kiểm tra lại.', 'OTP_MISMATCH')
    }

    activeOtps.delete(digits)
    const existing = findAnyUserByPhone(digits)
    const user = existing
      ? loginAsUser(existing.id, { method: 'otp' })
      : registerAndLoginByPhone({ phone: digits, name, method: 'otp' })

    const refBonus = consumePendingReferral()
    return ok({ user, isNew: !existing, refBonus })
  },

  async loginWithZalo({ userId = '', customName = '', customPhone = '', zaloQrUrl = '' } = {}) {
    // 1. Native Zalo Mini App runtime if available
    if (typeof window !== 'undefined') {
      const zmp = window.zmp || window.ZMP
      if (zmp && typeof zmp.getUserInfo === 'function' && !userId && !customPhone) {
        try {
          if (typeof zmp.authorize === 'function') {
            await zmp.authorize({ scopes: ['scope.userInfo', 'scope.userPhonenumber'] })
          }
          const info = await zmp.getUserInfo({})
          const zName = info?.userInfo?.name || 'Hội viên Zalo'
          const zAvatar = info?.userInfo?.avatar || ''
          const zPhone = customPhone || `09${String(Math.floor(10000000 + Math.random() * 89999999))}`
          const user = registerAndLoginByPhone({
            phone: zPhone,
            name: zName,
            avatar: zAvatar,
            zaloQrUrl,
            method: 'zmp-zalo',
          })
          const refBonus = consumePendingReferral()
          return ok({ user, refBonus, mode: 'zmp' })
        } catch {
          // fall through to standard Zalo consent login
        }
      }
    }

    if (userId) {
      const user = loginAsUser(userId, { method: 'zalo', zaloQrUrl })
      const refBonus = consumePendingReferral()
      return ok({ user, refBonus, mode: 'zalo' })
    }

    const digits = normalizeVnPhone(customPhone)
    if (!/^0[35789]\d{8}$/.test(digits)) {
      return fail('Vui lòng nhập SĐT Zalo hợp lệ (10 số).', 'INVALID_PHONE')
    }
    const cleanName = String(customName || '').trim()
    if (!cleanName) {
      return fail('Vui lòng nhập tên tài khoản Zalo của bạn.', 'NAME_REQUIRED')
    }

    const user = registerAndLoginByPhone({
      phone: digits,
      name: cleanName,
      zaloQrUrl,
      method: zaloQrUrl ? 'zalo-qr' : 'zalo',
    })
    const refBonus = consumePendingReferral()
    return ok({ user, refBonus, mode: zaloQrUrl ? 'zalo-qr' : 'zalo' })
  },

  logout() {
    logoutUser()
    return ok({ loggedOut: true })
  },
}
