export const NOTIFICATION_CATEGORIES = Object.freeze({
  ALL: 'all',
  SYSTEM: 'system',
  MISSION: 'mission',
  POINTS: 'points',
  NEWS: 'news',
  REFERRAL: 'referral',
  USER: 'user',
  CHATBOT: 'chatbot',
  ACHIEVEMENT: 'achievement',
})

export const NOTIFICATION_FILTERS = Object.freeze([
  { value: NOTIFICATION_CATEGORIES.ALL, labelKey: 'notifications.filterAll' },
  { value: NOTIFICATION_CATEGORIES.POINTS, labelKey: 'notifications.filterPoints' },
  { value: NOTIFICATION_CATEGORIES.MISSION, labelKey: 'notifications.filterMission' },
  { value: NOTIFICATION_CATEGORIES.NEWS, labelKey: 'notifications.filterNews' },
  { value: NOTIFICATION_CATEGORIES.REFERRAL, labelKey: 'notifications.filterReferral' },
  { value: NOTIFICATION_CATEGORIES.USER, labelKey: 'notifications.filterUser' },
  { value: NOTIFICATION_CATEGORIES.CHATBOT, labelKey: 'notifications.filterChatbot' },
  { value: NOTIFICATION_CATEGORIES.ACHIEVEMENT, labelKey: 'notifications.filterAchievement' },
  { value: NOTIFICATION_CATEGORIES.SYSTEM, labelKey: 'notifications.filterSystem' },
])

/**
 * Notification Simulator schedule matching flow.md section 4:
 * 5s -> +5s -> +10s -> +20s -> +30s -> +50s -> +60s -> ongoing 60s cadence
 */
export const NOTIFICATION_SIM_SCHEDULE_MS = Object.freeze([
  5_000,
  5_000,
  10_000,
  20_000,
  30_000,
  50_000,
  60_000,
])
