<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { BaseChipGroup, BaseEmptyState } from '@/components/base'
import { useI18n, useMemberFacade, useToast } from '@/composables'
import { CHECKIN_DAY_STATES, LOYALTY_RULES, MISSION_FILTER_KEYS } from '@/constants'
import { MISSION_TYPES } from '@/mocks'
import { missionService } from '@/services'
import { todayIso, toLocalIso } from '@/utils'
import MissionCard from './MissionCard.vue'
import MissionCheckinStrip from './MissionCheckinStrip.vue'

const router = useRouter()
const { isVi, t } = useI18n()
const { checkinDates, completedMissionsCount, dailyCheckinDate } = useMemberFacade()
const { notify } = useToast()

const filter = ref(MISSION_FILTER_KEYS.ALL)
const filterItems = computed(() => [
  { value: MISSION_FILTER_KEYS.ALL, label: t('missions.filterAll') },
  { value: MISSION_FILTER_KEYS.ACTIVE, label: t('missions.filterActive') },
  { value: MISSION_FILTER_KEYS.DONE, label: t('missions.filterDone') },
])

const checkinRewardPoints = LOYALTY_RULES.dailyCheckinPoints
const allMissions = computed(() => missionService.getAll())
const totalCount = computed(() => allMissions.value.length)
const doneCount = computed(() => completedMissionsCount.value)
const earnedPoints = computed(() =>
  allMissions.value.filter((mission) => mission.completed).reduce((sum, mission) => sum + (mission.rewardPoints || 0), 0),
)
const totalPossiblePoints = computed(() =>
  allMissions.value.reduce((sum, mission) => sum + (mission.rewardPoints || 0), 0),
)
const completionPercent = computed(() => (totalCount.value ? Math.round((doneCount.value / totalCount.value) * 100) : 0))

const checkedDatesSet = computed(() => {
  const list = Array.isArray(checkinDates.value) ? [...checkinDates.value] : []
  if (dailyCheckinDate.value && !list.includes(dailyCheckinDate.value)) {
    list.push(dailyCheckinDate.value)
  }
  return new Set(list)
})

const weekDays = computed(() => {
  const labelsVi = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN']
  const labelsEn = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  const now = new Date()
  const todayStr = todayIso()
  const jsDay = now.getDay()
  const diffToMon = jsDay === 0 ? -6 : 1 - jsDay
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() + diffToMon)

  return labelsVi.map((viLabel, dayOffset) => {
    const dayDate = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + dayOffset)
    const iso = toLocalIso(dayDate)
    const checked = checkedDatesSet.value.has(iso)
    const state =
      iso < todayStr
        ? checked
          ? CHECKIN_DAY_STATES.PAST_DONE
          : CHECKIN_DAY_STATES.PAST_MISSED
        : iso === todayStr
          ? checked
            ? CHECKIN_DAY_STATES.TODAY_DONE
            : CHECKIN_DAY_STATES.TODAY_READY
          : CHECKIN_DAY_STATES.FUTURE
    return {
      iso,
      label: isVi.value ? viLabel : labelsEn[dayOffset],
      dayNum: dayDate.getDate(),
      checked,
      state,
      clickable: state === CHECKIN_DAY_STATES.TODAY_READY,
    }
  })
})

const checkedInToday = computed(() => checkedDatesSet.value.has(todayIso()))

const visibleMissions = computed(() => {
  const list = [...allMissions.value]
  const filtered =
    filter.value === MISSION_FILTER_KEYS.ACTIVE
      ? list.filter((mission) => !mission.completed)
      : filter.value === MISSION_FILTER_KEYS.DONE
        ? list.filter((mission) => mission.completed)
        : list
  return filtered.sort((first, second) => Number(first.completed) - Number(second.completed))
})

function onDailyCheckin() {
  const checkinResult = missionService.dailyCheckin()
  if (checkinResult.ok) {
    notify(t('missions.checkinSuccess', { pts: checkinResult.points }))
  } else {
    notify(t('missions.checkinAlready'))
  }
}

function onWeekDayTap(day) {
  if (day.state === CHECKIN_DAY_STATES.TODAY_READY) {
    onDailyCheckin()
  } else if (day.state === CHECKIN_DAY_STATES.TODAY_DONE) {
    notify(isVi.value ? `Hôm nay bạn đã điểm danh (+${checkinRewardPoints} điểm).` : 'Already checked in today.')
  } else if (day.state === CHECKIN_DAY_STATES.PAST_MISSED) {
    notify(isVi.value ? `${day.label} (${day.dayNum}) đã qua — không thể điểm danh bù.` : 'Past day cannot be checked in.')
  } else if (day.state === CHECKIN_DAY_STATES.FUTURE) {
    notify(isVi.value ? `Đến ${day.label} (${day.dayNum}) mới mở điểm danh +${checkinRewardPoints}đ!` : 'Available when this day arrives.')
  }
}

function onMissionAction(mission) {
  if (mission.completed) return
  if (mission.type === MISSION_TYPES.DAILY_CHECKIN) {
    onDailyCheckin()
    return
  }
  const dest = mission.ctaTo || mission.to
  if (dest) router.push(dest)
}
</script>

<template>
  <section class="stack">
    <MissionCheckinStrip
      :earned-points="earnedPoints"
      :total-possible-points="totalPossiblePoints"
      :done-count="doneCount"
      :total-count="totalCount"
      :completion-percent="completionPercent"
      :checked-in-today="checkedInToday"
      :checkin-reward-points="checkinRewardPoints"
      :week-days="weekDays"
      @tap-day="onWeekDayTap"
    />

    <BaseChipGroup v-model="filter" :items="filterItems" :label="t('routes.missions')" />

    <div v-if="visibleMissions.length" class="stack">
      <MissionCard
        v-for="(mission, index) in visibleMissions"
        :key="mission.id"
        :mission="mission"
        :index="index"
        @action="onMissionAction"
      />
    </div>
    <BaseEmptyState
      v-else
      icon="sparkle"
      :title="
        filter === MISSION_FILTER_KEYS.DONE
          ? isVi
            ? 'Chưa có nhiệm vụ hoàn thành'
            : 'No completed missions yet'
          : isVi
            ? 'Bạn đã hoàn thành tất cả nhiệm vụ!'
            : 'All missions completed!'
      "
      :description="
        filter === MISSION_FILTER_KEYS.DONE
          ? isVi
            ? 'Hoàn thành nhiệm vụ đầu tiên để nhận điểm thưởng ngay.'
            : 'Complete your first mission to earn bonus points.'
          : isVi
            ? 'Tuyệt vời! Hãy chuyển sang mục Đã xong để xem lại thành tích.'
            : 'Awesome! Switch to Done to review your completed missions.'
      "
    />
  </section>
</template>
