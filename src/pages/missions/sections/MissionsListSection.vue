<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { BaseButton, BaseCard, BaseChipGroup, BaseIcon } from '@/components/base'
import { useFormat, useI18n, useToast } from '@/composables'
import { LOYALTY_RULES } from '@/constants'
import { MISSION_TYPES } from '@/mocks'
import { missionService } from '@/services'
import { completedMissionsCount, memberState } from '@/stores'
import { todayIso, toLocalIso } from '@/utils'

const router = useRouter()
const { isVi, locale, pickLocale, t } = useI18n()
const { fmtDate } = useFormat()
const { notify } = useToast()

const filter = ref('all')
const filterItems = computed(() => [
  { value: 'all', label: t('missions.filterAll') },
  { value: 'active', label: t('missions.filterActive') },
  { value: 'done', label: t('missions.filterDone') },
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
  const list = Array.isArray(memberState.checkinDates) ? [...memberState.checkinDates] : []
  if (memberState.dailyCheckinDate && !list.includes(memberState.dailyCheckinDate)) {
    list.push(memberState.dailyCheckinDate)
  }
  return new Set(list)
})

/**
 * Real-time Monday (T2) -> Sunday (CN) calendar strip for the current week:
 * - Past days (< today): locked; shows check if checked in or dimmed "Đã qua" if missed
 * - Today (=== today): clickable to check in (+15 pts), or shows green check once completed
 * - Future days (> today): locked until that day arrives
 */
const weekDays = computed(() => {
  const labelsVi = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN']
  const labelsEn = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  const now = new Date()
  const todayStr = todayIso()
  // JS getDay(): Sun=0, Mon=1..Sat=6 -> offset from Monday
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
          ? 'past-done'
          : 'past-missed'
        : iso === todayStr
          ? checked
            ? 'today-done'
            : 'today-ready'
          : 'future'
    return {
      iso,
      label: isVi.value ? viLabel : labelsEn[dayOffset],
      dayNum: dayDate.getDate(),
      checked,
      state,
      clickable: state === 'today-ready',
    }
  })
})

const checkedInToday = computed(() => checkedDatesSet.value.has(todayIso()))

const visibleMissions = computed(() => {
  const list = [...allMissions.value]
  const filtered =
    filter.value === 'active'
      ? list.filter((m) => !m.completed)
      : filter.value === 'done'
        ? list.filter((m) => m.completed)
        : list
  return filtered.sort((a, b) => Number(a.completed) - Number(b.completed))
})

function formatDeadline(val) {
  if (!val) return ''
  if (/^\d{4}-\d{2}-\d{2}/.test(val)) return fmtDate(val)
  return locale.value === 'en' && val === 'Hôm nay' ? 'Today' : val
}

function onDailyCheckin() {
  const checkinResult = missionService.dailyCheckin()
  if (checkinResult.ok) {
    notify(t('missions.checkinSuccess', { pts: checkinResult.points }))
  } else {
    notify(t('missions.checkinAlready'))
  }
}

function onWeekDayTap(day) {
  if (day.state === 'today-ready') {
    onDailyCheckin()
  } else if (day.state === 'today-done') {
    notify(isVi.value ? `Hôm nay bạn đã điểm danh (+${checkinRewardPoints} điểm).` : 'Already checked in today.')
  } else if (day.state === 'past-missed') {
    notify(isVi.value ? `${day.label} (${day.dayNum}) đã qua — không thể điểm danh bù.` : 'Past day cannot be checked in.')
  } else if (day.state === 'future') {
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
    <!-- Hero summary card with Real-Time T2 -> CN Check-in Strip -->
    <div class="m-hero stagger-in" style="--i: 0">
      <div class="m-hero-head">
        <div class="m-hero-row">
          <p class="m-kicker">{{ t('missions.kicker') }}</p>
          <span class="m-pts-pill">
            <BaseIcon name="coin" :size="13" />
            +{{ earnedPoints }}/{{ totalPossiblePoints }}đ
          </span>
        </div>
        <h1 class="m-title">{{ doneCount }}/{{ totalCount }} {{ t('missions.completedUnit') }}</h1>
      </div>

      <div class="m-bar">
        <span class="m-fill" :style="{ inlineSize: `${completionPercent}%` }"></span>
      </div>

      <!-- Real Weekly Check-in T2 -> CN -->
      <div class="week-box">
        <div class="week-head">
          <strong>{{ t('missions.dailyTitle') }}</strong>
          <span class="week-status">
            {{
              checkedInToday
                ? (isVi ? `Hôm nay đã nhận +${checkinRewardPoints}đ` : `Claimed +${checkinRewardPoints} today`)
                : (isVi ? `Chạm vào hôm nay để +${checkinRewardPoints}đ` : `Tap today for +${checkinRewardPoints} pts`)
            }}
          </span>
        </div>

        <div class="week-grid" role="group" aria-label="Điểm danh tuần từ Thứ 2 đến Chủ Nhật">
          <button
            v-for="day in weekDays"
            :key="day.iso"
            type="button"
            class="day-cell"
            :class="`st-${day.state}`"
            :aria-disabled="!day.clickable"
            @click="onWeekDayTap(day)"
          >
            <span class="d-dow">{{ day.label }}</span>
            <span class="d-circle">
              <BaseIcon v-if="day.checked" name="check" :size="13" />
              <span v-else-if="day.state === 'today-ready'" class="d-plus">+{{ checkinRewardPoints }}</span>
              <span v-else-if="day.state === 'past-missed'" class="d-dash">—</span>
              <span v-else class="d-num">+{{ checkinRewardPoints }}</span>
            </span>
            <span class="d-sub">
              {{
                day.state === 'today-ready'
                  ? (isVi ? 'Nhận' : 'Tap')
                  : day.state === 'today-done'
                    ? (isVi ? 'Xong' : 'Done')
                    : day.state === 'past-missed'
                      ? (isVi ? 'Qua' : 'Past')
                      : day.dayNum
              }}
            </span>
          </button>
        </div>
      </div>
    </div>

    <BaseChipGroup v-model="filter" :items="filterItems" :label="t('routes.missions')" />

    <div class="stack">
      <BaseCard
        v-for="(m, idx) in visibleMissions"
        :key="m.id"
        padded
        class="m-card stagger-in"
        :class="{ done: m.completed }"
        :style="{ '--i': Math.min(idx + 1, 8) }"
      >
        <div class="m-row">
          <span class="lg-ico lg-sm" :class="m.tone || 'lg-emerald'">
            <BaseIcon :name="m.icon || 'sparkle'" :size="18" />
          </span>

          <div class="m-body">
            <div class="m-head-line">
              <strong class="m-name">{{ pickLocale(m.title) }}</strong>
              <span class="m-reward" :class="{ done: m.completed }">
                <BaseIcon :name="m.completed ? 'check' : 'coin'" :size="11" />
                +{{ m.rewardPoints }}đ
              </span>
            </div>
            <p class="m-desc">{{ pickLocale(m.desc || m.description) }}</p>
            <div class="m-cond">
              <span>{{ pickLocale(m.condition) }}</span>
              <span v-if="m.deadline" class="m-deadline">· {{ t('missions.deadline') }}: {{ formatDeadline(m.deadline) }}</span>
            </div>
          </div>
        </div>

        <div class="m-foot">
          <div class="m-prog-wrap">
            <div class="m-prog-bar">
              <span
                class="m-prog-fill"
                :style="{ inlineSize: `${m.target > 0 ? Math.min(100, Math.round(((m.progress || 0) / m.target) * 100)) : 0}%` }"
              ></span>
            </div>
            <span class="m-prog-txt">{{ m.progress }}/{{ m.target }}</span>
          </div>

          <span v-if="m.completed" class="m-done-badge">
            <BaseIcon name="check" :size="12" /> {{ t('missions.doneBadge') }}
          </span>
          <BaseButton v-else size="sm" variant="secondary" @click="onMissionAction(m)">
            {{ m.type === MISSION_TYPES.DAILY_CHECKIN ? t('missions.checkinNow') : t('missions.goBtn') }}
          </BaseButton>
        </div>
      </BaseCard>
    </div>
  </section>
</template>

<style scoped>
.m-hero {
  border-radius: 1.8571rem;
  padding: 1.1429rem 1.0714rem 1rem;
  color: var(--c-white);
  background: var(--banner-brand-bg);
  border: var(--banner-brand-border);
  box-shadow: var(--banner-brand-shadow);
  display: grid;
  gap: 0.7857rem;
}
.m-hero-head {
  display: grid;
  gap: 0.3571rem;
}
.m-hero-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5714rem;
}
.m-kicker {
  margin: 0;
  font-size: var(--fs-xs);
  font-weight: 750;
  text-transform: uppercase;
  letter-spacing: .07em;
  color: var(--c-white-a84);
}
.m-title {
  margin: 0;
  font-size: clamp(1.3029rem, 4.6vw, 1.5086rem);
  font-weight: 850;
  letter-spacing: -.022em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.m-pts-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.3571rem;
  padding: 0.3571rem 0.7143rem;
  border-radius: 71.3571rem;
  background: var(--c-white-a20);
  border: 0.0714rem solid var(--c-white-a28);
  font-size: var(--fs-xs);
  font-weight: 800;
  white-space: nowrap;
}
.m-bar {
  block-size: 0.4286rem;
  border-radius: 71.3571rem;
  background: var(--c-white-a24);
  overflow: hidden;
}
.m-fill {
  display: block;
  block-size: 100%;
  border-radius: 71.3571rem;
  background: linear-gradient(90deg, var(--c-gold-5), var(--c-amber-1));
  transition: inline-size .35s ease;
}

/* Weekly T2 -> CN Check-in Strip */
.week-box {
  padding: 0.7143rem;
  border-radius: 1.2857rem;
  background: var(--c-white-a14);
  border: 0.0714rem solid var(--c-white-a22);
  display: grid;
  gap: 0.6429rem;
}
.week-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5714rem;
  flex-wrap: wrap;
}
.week-head strong { font-size: var(--fs-sm); font-weight: 800; }
.week-status { font-size: var(--fs-xs); color: var(--c-gold-4); font-weight: 700; }

.week-grid {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 0.3571rem;
}
.day-cell {
  display: grid;
  justify-items: center;
  gap: 0.2857rem;
  padding: 0.4286rem 0.1429rem 0.3571rem;
  border-radius: 0.9286rem;
  border: 0.0714rem solid var(--c-white-a16);
  background: var(--c-white-a10);
  color: var(--c-white);
  min-inline-size: 0;
  min-block-size: auto;
  cursor: default;
  transition: transform .15s var(--spring-bounce), background .18s;
}
.d-dow { font-size: 0.7314rem; font-weight: 780; letter-spacing: .02em; }
.d-circle {
  inline-size: 1.8571rem;
  block-size: 1.8571rem;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: var(--c-white-a16);
  font-size: 0.7314rem;
  font-weight: 820;
  font-variant-numeric: tabular-nums;
}
.d-sub { font-size: 0.6629rem; font-weight: 700; opacity: .85; }

/* States */
.st-past-missed {
  opacity: .52;
  background: var(--c-sky-a14-8);
}
.st-past-done,
.st-today-done {
  background: var(--c-emerald-a34-20);
  border-color: var(--c-emerald-a55-21);
}
.st-past-done .d-circle,
.st-today-done .d-circle {
  background: var(--c-emerald-1);
  color: var(--c-white);
}
.st-today-ready {
  cursor: pointer;
  background: linear-gradient(155deg, var(--c-gold-4), var(--c-amber-1));
  border-color: var(--c-white);
  color: var(--c-amber-4);
  box-shadow: 0 0.4286rem 1rem var(--c-amber-a42-3);
}
.st-today-ready .d-circle {
  background: var(--c-white);
  color: var(--c-amber-2);
}
.st-today-ready .d-sub { opacity: 1; font-weight: 850; }
.st-today-ready:active { transform: scale(.92); }
.st-future { opacity: .76; }

.m-card {
  display: grid;
  gap: 0.8571rem;
  border-radius: 1.4286rem;
}
.m-card.done {
  background: linear-gradient(180deg, var(--c-white), var(--c-emerald-11));
  border-color: var(--c-emerald-a25-22);
}
.m-row { display: flex; align-items: flex-start; gap: 0.8571rem; }
.m-body { flex: 1; min-inline-size: 0; display: grid; gap: 0.2143rem; }
.m-head-line { display: flex; align-items: flex-start; justify-content: space-between; gap: 0.5714rem; }
.m-name { font-size: var(--fs-title); font-weight: 780; color: var(--ink); line-height: 1.28; }
.m-reward {
  flex: none;
  display: inline-flex;
  align-items: center;
  gap: 0.2143rem;
  padding: 0.2143rem 0.5714rem;
  border-radius: 71.3571rem;
  font-size: var(--fs-xs);
  font-weight: 800;
  background: var(--c-gold-2);
  color: var(--c-amber-2);
}
.m-reward.done { background: var(--c-emerald-4); color: var(--c-forest-1); }
.m-desc { margin: 0; font-size: var(--fs-sm); color: var(--ink-2); line-height: 1.42; }
.m-cond { font-size: var(--fs-xs); color: var(--ink-3); display: flex; flex-wrap: wrap; gap: 0.2857rem; }
.m-deadline { font-weight: 600; }

.m-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.8571rem;
  padding-block-start: 0.5714rem;
  border-block-start: 0.0714rem solid var(--line);
}
.m-prog-wrap { flex: 1; min-inline-size: 0; display: flex; align-items: center; gap: 0.5714rem; }
.m-prog-bar { flex: 1; block-size: 0.4286rem; border-radius: 71.3571rem; background: var(--input-fill); overflow: hidden; }
.m-prog-fill {
  display: block;
  block-size: 100%;
  border-radius: 71.3571rem;
  background: linear-gradient(90deg, var(--c-emerald-1), var(--c-sky-8));
  transition: inline-size .35s ease;
}
.m-card.done .m-prog-fill { background: linear-gradient(90deg, var(--c-emerald-1), var(--c-emerald-2)); }
.m-prog-txt { font-size: var(--fs-xs); font-weight: 750; color: var(--ink-2); white-space: nowrap; }
.m-done-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.2857rem;
  padding: 0.3571rem 0.7143rem;
  border-radius: 71.3571rem;
  background: var(--c-emerald-4);
  color: var(--c-forest-1);
  font-size: var(--fs-xs);
  font-weight: 800;
  white-space: nowrap;
}

@media (max-width: 23.4375rem) {
  .week-box {
    padding: 0.6429rem 0.5rem;
  }
  .week-grid {
    gap: 0.2143rem;
  }
  .d-dow {
    font-size: 0.6629rem;
  }
  .d-circle {
    inline-size: 1.6429rem;
    block-size: 1.6429rem;
    font-size: 0.6629rem;
  }
  .d-sub {
    font-size: 0.6171rem;
  }
}
</style>
