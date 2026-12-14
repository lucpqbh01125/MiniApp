import { computed, reactive, ref, watch } from 'vue'
import { APP_LIMITS, POINT_BUCKETS, STORAGE_KEYS, UI_TIMING, VOUCHER_STATUS } from '@/constants'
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
  const savedUserId = safeStorageGet(STORAGE_KEYS.assignedUserId)
  if (typeof savedUserId === 'string' && DEMO_USERS.some((demoUser) => demoUser.id === savedUserId)) {
    return savedUserId
  }
  const pickedUserId = DEMO_USERS[Math.floor(Math.random() * DEMO_USERS.length)].id
  safeStorageSet(STORAGE_KEYS.assignedUserId, pickedUserId)
  return pickedUserId
}

export const activeUserId = ref(resolveAssignedUserId())
export const allDemoUsers = DEMO_USERS

export function createInitialMemberState(userId = activeUserId.value) {
  const seed = findDemoUserById(userId)
  return {
    user: structuredClone(seed.user),
    ledger: structuredClone(seed.ledger),
    myVouchers: structuredClone(seed.myVouchers),
    stock: Object.fromEntries(REWARDS_MOCK.map((reward) => [reward.id, reward.stock])),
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
    likedNewsRewardedIds: [...(seed.likedNewsIds || [])],
    newsViewBoosts: {},
    surveyRewardedPoints: 0,
    missions: structuredClone(seed.missions || []),
    recentActivities: structuredClone(seed.recentActivities || []),
    dailyCheckinDate: '',
    checkinDates: [],
    rewardedReviewProductIds: [],
    rewardedEventIds: [],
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
    likedNewsRewardedIds: Array.isArray(saved.likedNewsRewardedIds)
      ? saved.likedNewsRewardedIds
      : base.likedNewsRewardedIds,
    surveyRewardedPoints: Number.isFinite(Number(saved.surveyRewardedPoints))
      ? Math.max(0, Number(saved.surveyRewardedPoints))
      : base.surveyRewardedPoints,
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
    rewardedEventIds: Array.isArray(saved.rewardedEventIds)
      ? saved.rewardedEventIds
      : base.rewardedEventIds,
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
    saveTimer = setTimeout(() => persistMemberStateNow(pendingUserId), UI_TIMING.storePersistDebounceMs)
  },
  { deep: true },
)

if (typeof window !== 'undefined') {
  window.addEventListener('beforeunload', () => persistMemberStateNow(activeUserId.value))
}

export function switchDemoUser(userId) {
  if (!DEMO_USERS.some((demoUser) => demoUser.id === userId) || userId === activeUserId.value) return
  persistMemberStateNow(activeUserId.value)
  const next = hydrateMemberState(userId)
  // Hydrate memberState TRƯỚC khi đổi activeUserId để các sync watcher (như chatbot welcome) đọc đúng tên & cây trồng của user mới
  Object.assign(memberState, next)
  pendingUserId = userId
  activeUserId.value = userId
  safeStorageSet(STORAGE_KEYS.assignedUserId, userId)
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
  () => (memberState.missions || []).filter((mission) => mission.completed).length,
)

export const activeVouchersCount = computed(
  () => (memberState.myVouchers || []).filter((voucher) => voucher.status === VOUCHER_STATUS.AVAILABLE).length,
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
  if (memberState.recentActivities.length > APP_LIMITS.maxRecentActivities) {
    memberState.recentActivities.length = APP_LIMITS.maxRecentActivities
  }
}

export function resetMemberState() {
  Object.assign(memberState, createInitialMemberState(activeUserId.value))
  persistMemberStateNow()
}
