import { ROUTE_PATHS } from './app.constants'

export const POINT_BUCKETS = Object.freeze({
  AVAILABLE: 'AVAILABLE',
  PENDING: 'PENDING',
})

export const LEDGER_TYPES = Object.freeze({
  EARN: 'EARN',
  REDEEM: 'REDEEM',
  ADJUST: 'ADJUST',
  CANCEL: 'CANCEL',
})

export const POINTS_TABS = Object.freeze({
  HISTORY: 'history',
  WAYS: 'ways',
})

export const LEDGER_FILTER_KEYS = Object.freeze({
  ALL: 'all',
  EARN: 'earn',
  SPEND: 'spend',
  PENDING: 'pending',
})

export const LEDGER_FILTERS = Object.freeze([
  { value: LEDGER_FILTER_KEYS.ALL, labelKey: 'common.all' },
  { value: LEDGER_FILTER_KEYS.EARN, labelKey: 'points.filterEarn' },
  { value: LEDGER_FILTER_KEYS.SPEND, labelKey: 'points.filterSpend' },
  { value: LEDGER_FILTER_KEYS.PENDING, labelKey: 'points.filterPending' },
])

export const VOUCHER_TABS = Object.freeze({
  REDEEM: 'redeem',
  MINE: 'mine',
})

export const VOUCHER_STATUS = Object.freeze({
  AVAILABLE: 'AVAILABLE',
  USED: 'USED',
  EXPIRED: 'EXPIRED',
})

export const VOUCHER_SOURCE = Object.freeze({
  GIFT: 'gift',
  REDEEM: 'redeem',
})

export const LOYALTY_TIERS = Object.freeze([
  { code: 'member', nameKey: 'tiers.member', min: 0, multiplier: '×1,0', multiplierValue: 1, ruleKey: 'tiers.memberRule' },
  { code: 'silver', nameKey: 'tiers.silver', min: 5_000_000, multiplier: '×1,1', multiplierValue: 1.1, ruleKey: 'tiers.silverRule' },
  { code: 'gold', nameKey: 'tiers.gold', min: 10_000_000, multiplier: '×1,2', multiplierValue: 1.2, ruleKey: 'tiers.goldRule' },
])

export const LOYALTY_RULES = Object.freeze({
  spendPerPoint: 10_000,
  invoicePresets: Object.freeze([100_000, 250_000, 500_000, 1_000_000, 2_000_000]),
  newProductReviewPoints: 20,
  newProductMinUsedDays: 14,
  reviewMinChars: 20,
  reviewMaxChars: 1000,
  cropDescMinChars: 15,
  maxUploadPhotos: 4,
  surveyBasicPoints: 30,
  surveyFullPoints: 50,
  surveyMinNeedsForFull: 2,
  cropReportPoints: 5,
  cropReportMonthlyCap: 2,
  tierUpgradeGoldBonus: 100,
  referralInviterPoints: 20,
  referralInviteePoints: 10,
  referralMonthlyCap: 5,
  eventRegisterPoints: 20,
  eventCompletePoints: 30,
})

export const EARN_WAYS = Object.freeze([
  {
    groupKey: 'earnWays.groups.purchase',
    items: [
      { code: 'LC-01', titleKey: 'earnWays.lc01.title', rewardKey: 'earnWays.lc01.reward', to: ROUTE_PATHS.PRODUCTS, icon: 'bag' },
      { code: 'LC-02', titleKey: 'earnWays.lc02.title', rewardKey: 'earnWays.lc02.reward', to: ROUTE_PATHS.PRODUCTS, icon: 'tag' },
      { code: 'LC-03', titleKey: 'earnWays.lc03.title', rewardKey: 'earnWays.lc03.reward', to: ROUTE_PATHS.NEWS, icon: 'sun' },
      { code: 'LC-04', titleKey: 'earnWays.lc04.title', rewardKey: 'earnWays.lc04.reward', to: `${ROUTE_PATHS.NEWS}/dat-truoc-dong-xuan`, icon: 'calendar' },
    ],
  },
  {
    groupKey: 'earnWays.groups.engagement',
    items: [
      { code: 'LC-05', titleKey: 'earnWays.lc05.title', rewardKey: 'earnWays.lc05.reward', to: ROUTE_PATHS.REFERRAL, icon: 'users' },
      { code: 'LC-06', titleKey: 'earnWays.lc06.title', rewardKey: 'earnWays.lc06.reward', to: ROUTE_PATHS.POINTS, icon: 'crown' },
      { code: 'LC-07', titleKey: 'earnWays.lc07.title', rewardKey: 'earnWays.lc07.reward', to: ROUTE_PATHS.FARM, icon: 'leaf' },
      { code: 'LC-08', titleKey: 'earnWays.lc08.title', rewardKey: 'earnWays.lc08.reward', to: ROUTE_PATHS.EVENTS, icon: 'ticket' },
      { code: 'LC-09', titleKey: 'earnWays.lc09.title', rewardKey: 'earnWays.lc09.reward', to: ROUTE_PATHS.REVIEW_WRITE, icon: 'star' },
    ],
  },
  {
    groupKey: 'earnWays.groups.data',
    items: [
      { code: 'LC-10', titleKey: 'earnWays.lc10.title', rewardKey: 'earnWays.lc10.reward', to: ROUTE_PATHS.CROP_REPORT, icon: 'camera' },
      { code: 'LC-11', titleKey: 'earnWays.lc11.title', rewardKey: 'earnWays.lc11.reward', to: ROUTE_PATHS.ACCOUNT, icon: 'chat' },
      { code: 'LC-12', titleKey: 'earnWays.lc12.title', rewardKey: 'earnWays.lc12.reward', to: ROUTE_PATHS.FARM, icon: 'clipboard' },
      { code: 'LC-13', titleKey: 'earnWays.lc13.title', rewardKey: 'earnWays.lc13.reward', to: `${ROUTE_PATHS.NEWS}/bao-bi-thuoc`, icon: 'recycle' },
    ],
  },
])
