import { computed, reactive, ref, watch } from 'vue'
import { POINT_BUCKETS, STORAGE_KEYS, VOUCHER_STATUS } from '@/constants'
import { REVIEWS_SEED } from '@/mocks/community.mock'
import { REWARDS_MOCK } from '@/mocks/loyalty.mock'
import { DEMO_USERS, findDemoUserById } from '@/mocks/users.mock'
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

function resolveAssignedUserId() {
  const saved = safeStorageGet(STORAGE_KEYS.assignedUserId)
  if (typeof saved === 'string' && DEMO_USERS.some((u) => u.id === saved)) {
    return saved
  }
  const picked = DEMO_USERS[Math.floor(Math.random() * DEMO_USERS.length)].id
  safeStorageSet(STORAGE_KEYS.assignedUserId, picked)
  return picked
}

export const activeUserId = ref(resolveAssignedUserId())
export const allDemoUsers = DEMO_USERS

export function createInitialMemberState(userId = activeUserId.value) {
  const seed = findDemoUserById(userId)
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
  }
}

function hydrateMemberState(userId = activeUserId.value) {
  const key = `${STORAGE_KEYS.memberStatePrefix}${userId}`
  const saved = safeStorageGet(key)
  const base = createInitialMemberState(userId)
  if (!saved || typeof saved !== 'object') return base
  const savedReferral = saved.referral && typeof saved.referral === 'object' ? saved.referral : {}
  return {
    ...base,
    ...saved,
    user: { ...base.user, ...(saved.user && typeof saved.user === 'object' ? saved.user : {}) },
    farm: { ...base.farm, ...(saved.farm && typeof saved.farm === 'object' ? saved.farm : {}) },
    referral: {
      ...base.referral,
      ...savedReferral,
      invited: Array.isArray(savedReferral.invited) ? savedReferral.invited : base.referral.invited,
      claimedCodes: Array.isArray(savedReferral.claimedCodes) ? savedReferral.claimedCodes : (base.referral.claimedCodes || []),
    },
    stock: { ...base.stock, ...(saved.stock && typeof saved.stock === 'object' ? saved.stock : {}) },
    ledger: Array.isArray(saved.ledger) ? saved.ledger : base.ledger,
    myVouchers: Array.isArray(saved.myVouchers) ? saved.myVouchers : base.myVouchers,
    reviews: Array.isArray(saved.reviews) ? saved.reviews : base.reviews,
    helpfulVoted: Array.isArray(saved.helpfulVoted) ? saved.helpfulVoted : base.helpfulVoted,
    registrations:
      saved.registrations && typeof saved.registrations === 'object' && !Array.isArray(saved.registrations)
        ? saved.registrations
        : base.registrations,
    cropReports: Array.isArray(saved.cropReports) ? saved.cropReports : base.cropReports,
    favorites: Array.isArray(saved.favorites) ? saved.favorites : base.favorites,
    readNewsIds: Array.isArray(saved.readNewsIds) ? saved.readNewsIds : base.readNewsIds,
    rewardedNewsIds: Array.isArray(saved.rewardedNewsIds) ? saved.rewardedNewsIds : base.rewardedNewsIds,
    likedNewsIds: Array.isArray(saved.likedNewsIds) ? saved.likedNewsIds : base.likedNewsIds,
    newsViewBoosts:
      saved.newsViewBoosts && typeof saved.newsViewBoosts === 'object' && !Array.isArray(saved.newsViewBoosts)
        ? saved.newsViewBoosts
        : base.newsViewBoosts,
    missions: Array.isArray(saved.missions) && saved.missions.length ? saved.missions : base.missions,
    recentActivities: Array.isArray(saved.recentActivities) ? saved.recentActivities : base.recentActivities,
    checkinDates: Array.isArray(saved.checkinDates) ? saved.checkinDates : base.checkinDates,
    rewardedReviewProductIds: Array.isArray(saved.rewardedReviewProductIds)
      ? saved.rewardedReviewProductIds
      : base.rewardedReviewProductIds,
  }
}

export const memberState = reactive(hydrateMemberState(activeUserId.value))

let saveTimer = null
let pendingUserId = activeUserId.value

function persistMemberStateNow(targetUserId = pendingUserId || activeUserId.value) {
  clearTimeout(saveTimer)
  saveTimer = null
  safeStorageSet(`${STORAGE_KEYS.memberStatePrefix}${targetUserId}`, memberState)
}

watch(
  memberState,
  () => {
    clearTimeout(saveTimer)
    pendingUserId = activeUserId.value
    saveTimer = setTimeout(() => persistMemberStateNow(pendingUserId), 180)
  },
  { deep: true },
)

if (typeof window !== 'undefined') {
  window.addEventListener('beforeunload', () => persistMemberStateNow(activeUserId.value))
}

export function switchDemoUser(userId) {
  if (!DEMO_USERS.some((u) => u.id === userId) || userId === activeUserId.value) return
  persistMemberStateNow(activeUserId.value)
  activeUserId.value = userId
  pendingUserId = userId
  safeStorageSet(STORAGE_KEYS.assignedUserId, userId)
  const next = hydrateMemberState(userId)
  Object.assign(memberState, next)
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

export const activeVouchersCount = computed(
  () => (memberState.myVouchers || []).filter((v) => v.status === VOUCHER_STATUS.AVAILABLE).length,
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
