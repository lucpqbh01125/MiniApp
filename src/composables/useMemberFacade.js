import { computed } from 'vue'
import { memberService } from '@/services'
import {
  activeUserId,
  activeVouchersCount,
  availablePoints,
  completedMissionsCount,
  currentTier,
  earnedPoints,
  memberState,
  nextTier,
  pendingPoints,
  spentPoints,
} from '@/stores'

/**
 * Facade tách UI khỏi global mutable `memberState` (ISP + DIP):
 * Component chỉ dùng đúng slice dữ liệu & hành động cần thiết thay vì import trực tiếp store.
 */
export function useMemberFacade() {
  const user = computed(() => memberState.user)
  const farm = computed(() => memberState.farm)
  const referral = computed(() => memberState.referral)
  const myVouchers = computed(() => memberState.myVouchers)
  const missions = computed(() => memberState.missions)
  const checkinDates = computed(() => memberState.checkinDates)
  const dailyCheckinDate = computed(() => memberState.dailyCheckinDate)

  return {
    activeUserId,
    user,
    farm,
    referral,
    myVouchers,
    missions,
    checkinDates,
    dailyCheckinDate,
    availablePoints,
    pendingPoints,
    earnedPoints,
    spentPoints,
    currentTier,
    nextTier,
    activeVouchersCount,
    completedMissionsCount,
    updateProfile: (payload) => memberService.updateProfile(payload),
    claimReferralCode: (code) => memberService.claimReferralCode(code),
    addReferralInvite: (name) => memberService.addReferralInvite(name),
    toggleFavorite: (productId) => memberService.toggleFavorite(productId),
    isFavorite: (productId) => memberService.isFavorite(productId),
  }
}
