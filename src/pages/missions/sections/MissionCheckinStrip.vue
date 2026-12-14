<script setup>
import { BaseIcon } from '@/components/base'
import { useI18n } from '@/composables'
import { CHECKIN_DAY_STATES } from '@/constants'

defineProps({
  earnedPoints: { type: Number, required: true },
  totalPossiblePoints: { type: Number, required: true },
  doneCount: { type: Number, required: true },
  totalCount: { type: Number, required: true },
  completionPercent: { type: Number, required: true },
  checkedInToday: { type: Boolean, required: true },
  checkinRewardPoints: { type: Number, required: true },
  weekDays: { type: Array, required: true },
})

const emit = defineEmits(['tap-day'])
const { isVi, t } = useI18n()
</script>

<template>
  <div class="m-hero stagger-in" style="--i: 0">
    <div class="m-hero-head">
      <div class="m-hero-row">
        <p class="m-kicker">{{ t('missions.kicker') }}</p>
        <span class="m-pts-pill">
          <BaseIcon name="coin" :size="13" />
          +{{ earnedPoints }}/{{ totalPossiblePoints }}{{ isVi ? 'đ' : ' pts' }}
        </span>
      </div>
      <h1 class="m-title">{{ doneCount }}/{{ totalCount }} {{ t('missions.completedUnit') }}</h1>
    </div>

    <div class="m-bar">
      <span class="m-fill" :style="{ inlineSize: `${completionPercent}%` }"></span>
    </div>

    <div class="week-box">
      <div class="week-head">
        <strong>{{ t('missions.dailyTitle') }}</strong>
        <span class="week-status">
          {{
            checkedInToday
              ? isVi
                ? `Hôm nay đã nhận +${checkinRewardPoints}đ`
                : `Claimed +${checkinRewardPoints} today`
              : isVi
                ? `Chạm vào hôm nay để +${checkinRewardPoints}đ`
                : `Tap today for +${checkinRewardPoints} pts`
          }}
        </span>
      </div>

      <div
        class="week-grid"
        role="group"
        :aria-label="isVi ? 'Điểm danh tuần từ Thứ 2 đến Chủ Nhật' : 'Weekly check-in Monday to Sunday'"
      >
        <button
          v-for="day in weekDays"
          :key="day.iso"
          type="button"
          class="day-cell"
          :class="`st-${day.state}`"
          :aria-disabled="!day.clickable"
          @click="emit('tap-day', day)"
        >
          <span class="d-dow">{{ day.label }}</span>
          <span class="d-circle">
            <BaseIcon v-if="day.checked" name="check" :size="13" />
            <span v-else-if="day.state === CHECKIN_DAY_STATES.TODAY_READY" class="d-plus">+{{ checkinRewardPoints }}</span>
            <span v-else-if="day.state === CHECKIN_DAY_STATES.PAST_MISSED" class="d-dash">—</span>
            <span v-else class="d-num">+{{ checkinRewardPoints }}</span>
          </span>
          <span class="d-sub">
            {{
              day.state === CHECKIN_DAY_STATES.TODAY_READY
                ? isVi
                  ? 'Nhận'
                  : 'Tap'
                : day.state === CHECKIN_DAY_STATES.TODAY_DONE
                  ? isVi
                    ? 'Xong'
                    : 'Done'
                  : day.state === CHECKIN_DAY_STATES.PAST_MISSED
                    ? isVi
                      ? 'Qua'
                      : 'Past'
                    : day.dayNum
            }}
          </span>
        </button>
      </div>
    </div>
  </div>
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
.m-hero-head { display: grid; gap: 0.3571rem; }
.m-hero-row { display: flex; align-items: center; justify-content: space-between; gap: 0.5714rem; }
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
.m-bar { block-size: 0.4286rem; border-radius: 71.3571rem; background: var(--c-white-a24); overflow: hidden; }
.m-fill {
  display: block;
  block-size: 100%;
  border-radius: 71.3571rem;
  background: linear-gradient(90deg, var(--c-gold-5), var(--c-amber-1));
  transition: inline-size .35s ease;
}
.week-box {
  padding: 0.7143rem;
  border-radius: 1.2857rem;
  background: var(--c-white-a14);
  border: 0.0714rem solid var(--c-white-a22);
  display: grid;
  gap: 0.6429rem;
}
.week-head { display: flex; align-items: center; justify-content: space-between; gap: 0.5714rem; flex-wrap: wrap; }
.week-head strong { font-size: var(--fs-sm); font-weight: 800; }
.week-status { font-size: var(--fs-xs); color: var(--c-gold-4); font-weight: 700; }
.week-grid { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 0.3571rem; }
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
.st-past-missed { opacity: .52; background: var(--c-sky-a14-8); }
.st-past-done, .st-today-done { background: var(--c-emerald-a34-20); border-color: var(--c-emerald-a55-21); }
.st-past-done .d-circle, .st-today-done .d-circle { background: var(--c-emerald-1); color: var(--c-white); }
.st-today-ready {
  cursor: pointer;
  background: linear-gradient(155deg, var(--c-gold-4), var(--c-amber-1));
  border-color: var(--c-white);
  color: var(--c-amber-4);
  box-shadow: 0 0.4286rem 1rem var(--c-amber-a42-3);
}
.st-today-ready .d-circle { background: var(--c-white); color: var(--c-amber-2); }
.st-today-ready .d-sub { opacity: 1; font-weight: 850; }
.st-today-ready:active { transform: scale(.92); }
.st-future { opacity: .76; }

@media (max-width: 23.4375rem) {
  .week-box { padding: 0.6429rem 0.5rem; }
  .week-grid { gap: 0.2143rem; }
  .d-dow { font-size: 0.6629rem; }
  .d-circle { inline-size: 1.6429rem; block-size: 1.6429rem; font-size: 0.6629rem; }
  .d-sub { font-size: 0.6171rem; }
}
</style>
