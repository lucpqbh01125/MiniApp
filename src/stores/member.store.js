import { computed, reactive, ref, watch } from 'vue'
import { POINT_BUCKETS, STORAGE_KEYS } from '@/constants'
import {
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
  if (!DEMO_USERS.some((u) => u.id === userId) || userId === activeUserId.value) return
  persistMemberStateNow()
  activeUserId.value = userId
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
