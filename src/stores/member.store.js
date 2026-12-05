import { computed, reactive, ref, watch } from 'vue'
import { LEDGER_TYPES, POINT_BUCKETS, STORAGE_KEYS, VOUCHER_SOURCE, VOUCHER_STATUS } from '@/constants'
import {
  buildMissionsForUser,
  DEMO_USERS,
  findDemoUserById,
  REVIEWS_SEED,
  REWARDS_MOCK,
} from '@/mocks'
import {
  createId,
  resolveCurrentTier,
  resolveNextTier,
  safeStorageGet,
  safeStorageSet,
  sumEarnedPoints,
  sumLedgerByBucket,
  sumSpentPoints,
  todayIso,
} from '@/utils'

function normalizePhoneDigits(raw) {
  const digits = String(raw || '').replace(/\D+/g, '')
  if (digits.startsWith('84') && digits.length === 11) return `0${digits.slice(2)}`
  return digits
}

function formatPhonePretty(digits) {
  if (digits.length === 10) return `${digits.slice(0, 4)} ${digits.slice(4, 7)} ${digits.slice(7)}`
  return digits
}

const savedCustomUsers = safeStorageGet(STORAGE_KEYS.customUsers)
export const customUsers = ref(Array.isArray(savedCustomUsers) ? savedCustomUsers : [])

export const allDemoUsers = DEMO_USERS
export const allMembers = computed(() => [...DEMO_USERS, ...customUsers.value])

export function findAnyUserById(id) {
  return allMembers.value.find((u) => u.id === id) || findDemoUserById(id)
}

export function findAnyUserByPhone(rawPhone) {
  const target = normalizePhoneDigits(rawPhone)
  if (!target) return null
  return allMembers.value.find((u) => normalizePhoneDigits(u.user.phone) === target) || null
}

export function findAnyUserByCode(code) {
  const clean = String(code || '').trim().toUpperCase()
  if (!clean) return null
  return allMembers.value.find((u) => u.user.referralCode.toUpperCase() === clean) || null
}

const savedAuth = safeStorageGet(STORAGE_KEYS.authSession)
export const isAuthenticated = ref(Boolean(savedAuth && savedAuth.userId))
export const authSession = reactive(
  savedAuth && typeof savedAuth === 'object'
    ? { ...savedAuth }
    : { userId: '', method: '', loggedInAt: '', zaloQrUrl: '' },
)
export const pendingRefCode = ref('')

function resolveAssignedUserId() {
  if (savedAuth?.userId && allMembers.value.some((u) => u.id === savedAuth.userId)) {
    return savedAuth.userId
  }
  const saved = safeStorageGet(STORAGE_KEYS.assignedUserId)
  if (typeof saved === 'string' && allMembers.value.some((u) => u.id === saved)) {
    return saved
  }
  const picked = DEMO_USERS[0].id
  safeStorageSet(STORAGE_KEYS.assignedUserId, picked)
  return picked
}

export const activeUserId = ref(resolveAssignedUserId())

export function createInitialMemberState(userId = activeUserId.value) {
  const seed = findAnyUserById(userId)
  return {
    user: structuredClone(seed.user),
    ledger: structuredClone(seed.ledger),
    myVouchers: structuredClone(seed.myVouchers),
    stock: Object.fromEntries(REWARDS_MOCK.map((r) => [r.id, r.stock])),
    reviews: structuredClone(REVIEWS_SEED),
    helpfulVoted: [],
    registrations: {},
    farm: structuredClone(seed.farm),
    surveyFirstDone: true,
    cropReports: [],
    referral: structuredClone(seed.referral),
    favorites: [],
    readNewsIds: [...(seed.readNewsIds || [])],
    rewardedNewsIds: [...(seed.rewardedNewsIds || [])],
    likedNewsIds: [...(seed.likedNewsIds || [])],
    newsViewBoosts: {},
    missions: structuredClone(seed.missions || []),
    recentActivities: structuredClone(seed.recentActivities || []),
    dailyCheckinDate: '',
    checkinDates: [],
    rewardedReviewProductIds: [],
    zaloFollowRewarded: false,
  }
}

function hydrateMemberState(userId = activeUserId.value) {
  const key = `${STORAGE_KEYS.memberStatePrefix}${userId}`
  const saved = safeStorageGet(key)
  const base = createInitialMemberState(userId)
  if (!saved || typeof saved !== 'object') return base
  return {
    ...base,
    ...saved,
    user: { ...base.user, ...(saved.user || {}) },
    farm: { ...base.farm, ...(saved.farm || {}) },
    referral: { ...base.referral, ...(saved.referral || {}) },
    stock: { ...base.stock, ...(saved.stock || {}) },
    missions: Array.isArray(saved.missions) && saved.missions.length ? saved.missions : base.missions,
  }
}

export const memberState = reactive(hydrateMemberState(activeUserId.value))

let saveTimer = null
function persistMemberStateNow() {
  clearTimeout(saveTimer)
  safeStorageSet(`${STORAGE_KEYS.memberStatePrefix}${activeUserId.value}`, memberState)
}

watch(
  memberState,
  () => {
    clearTimeout(saveTimer)
    saveTimer = setTimeout(persistMemberStateNow, 180)
  },
  { deep: true },
)

if (typeof window !== 'undefined') {
  window.addEventListener('beforeunload', persistMemberStateNow)
}

export function switchDemoUser(userId) {
  if (!allMembers.value.some((u) => u.id === userId) || userId === activeUserId.value) return
  persistMemberStateNow()
  activeUserId.value = userId
  safeStorageSet(STORAGE_KEYS.assignedUserId, userId)
  const next = hydrateMemberState(userId)
  Object.assign(memberState, next)
}

export function loginAsUser(userId, { method = 'otp', zaloQrUrl = '' } = {}) {
  const target = findAnyUserById(userId)
  if (!target) return null
  if (activeUserId.value !== target.id) {
    persistMemberStateNow()
    activeUserId.value = target.id
    safeStorageSet(STORAGE_KEYS.assignedUserId, target.id)
    Object.assign(memberState, hydrateMemberState(target.id))
  }
  memberState.user.zaloLinked = true
  if (zaloQrUrl) {
    memberState.user.zaloQrUrl = zaloQrUrl
  }
  const session = {
    userId: target.id,
    method,
    loggedInAt: new Date().toISOString(),
    zaloQrUrl: zaloQrUrl || memberState.user.zaloQrUrl || '',
  }
  Object.assign(authSession, session)
  isAuthenticated.value = true
  safeStorageSet(STORAGE_KEYS.authSession, session)
  persistMemberStateNow()
  return memberState.user
}

export function registerAndLoginByPhone({ phone, name = '', avatar = '', zaloQrUrl = '', method = 'otp' }) {
  const digits = normalizePhoneDigits(phone)
  const existing = findAnyUserByPhone(digits)
  if (existing) {
    return loginAsUser(existing.id, { method, zaloQrUrl })
  }

  const formattedPhone = formatPhonePretty(digits)
  const tail = digits.slice(-4) || String(Math.floor(1000 + Math.random() * 9000))
  const displayName = String(name || '').trim() || `Hội viên ${tail}`
  const id = `u-phone-${digits}`
  const referralCode = `VNM-Z${tail}`
  const today = todayIso()

  const newSeed = {
    id,
    user: {
      id,
      name: displayName,
      age: 22,
      bio: 'Hội viên mới Nông Dược HAI · Đã xác thực qua SĐT Zalo.',
      avatar: avatar || '',
      avatarTone: 'linear-gradient(135deg, #0068FF, #0D9488)',
      phone: formattedPhone,
      zaloLinked: true,
      zaloQrUrl: zaloQrUrl || '',
      memberSince: today,
      qualifyingSpend: 0,
      referralCode,
      referredBy: null,
    },
    farm: {
      crop: 'Sầu riêng',
      area: 1,
      province: 'Đồng Tháp',
      stage: 'Chăm sóc định kỳ',
      nextPurchase: today.slice(0, 7),
      needs: ['Phân bón gốc'],
      agreePhoto: true,
    },
    referral: {
      code: referralCode,
      claimedCodes: [],
      invited: [],
    },
    readNewsIds: [],
    rewardedNewsIds: [],
    likedNewsIds: [],
    ledger: [
      {
        id: createId('l'),
        date: today,
        type: LEDGER_TYPES.EARN,
        bucket: POINT_BUCKETS.AVAILABLE,
        points: 20,
        title: 'Quà chào hội viên mới Zalo',
        detail: `Xác thực thành công SĐT ${formattedPhone}`,
      },
    ],
    myVouchers: [
      {
        id: createId('g'),
        title: 'Quà chào hội viên mới',
        source: VOUCHER_SOURCE.GIFT,
        code: `VNM-NEW-${tail}`,
        status: VOUCHER_STATUS.AVAILABLE,
        expires: '2027-06-30',
        desc: 'Tặng riêng cho hội viên đăng nhập qua Zalo.',
      },
    ],
    missions: buildMissionsForUser({}),
    recentActivities: [
      {
        id: createId('act'),
        date: today,
        text: `Đăng nhập & liên kết thành công tài khoản Zalo (${formattedPhone})`,
      },
    ],
  }

  customUsers.value = [...customUsers.value, newSeed]
  safeStorageSet(STORAGE_KEYS.customUsers, customUsers.value)
  return loginAsUser(id, { method, zaloQrUrl })
}

export function logoutUser() {
  persistMemberStateNow()
  Object.assign(authSession, { userId: '', method: '', loggedInAt: '', zaloQrUrl: '' })
  isAuthenticated.value = false
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(STORAGE_KEYS.authSession)
    } catch {
      // ignore
    }
  }
}

export const availablePoints = computed(() =>
  sumLedgerByBucket(memberState.ledger, POINT_BUCKETS.AVAILABLE),
)

export const pendingPoints = computed(() =>
  sumLedgerByBucket(memberState.ledger, POINT_BUCKETS.PENDING),
)

export const earnedPoints = computed(() =>
  sumEarnedPoints(memberState.ledger, POINT_BUCKETS.AVAILABLE),
)

export const spentPoints = computed(() =>
  sumSpentPoints(memberState.ledger, POINT_BUCKETS.AVAILABLE),
)

export const currentTier = computed(() =>
  resolveCurrentTier(memberState.user.qualifyingSpend),
)

export const nextTier = computed(() =>
  resolveNextTier(memberState.user.qualifyingSpend),
)

export const completedMissionsCount = computed(
  () => (memberState.missions || []).filter((m) => m.completed).length,
)

export function appendLedgerEntry(entry) {
  const record = {
    id: createId('l'),
    date: todayIso(),
    ...entry,
  }
  memberState.ledger.push(record)
  return record
}

export function logActivity(text) {
  if (!text) return
  memberState.recentActivities.unshift({
    id: createId('act'),
    date: todayIso(),
    text,
  })
  if (memberState.recentActivities.length > 20) {
    memberState.recentActivities.length = 20
  }
}

export function resetMemberState() {
  Object.assign(memberState, createInitialMemberState(activeUserId.value))
  persistMemberStateNow()
}
