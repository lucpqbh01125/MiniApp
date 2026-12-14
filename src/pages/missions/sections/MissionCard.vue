<script setup>
import { BaseButton, BaseCard, BaseIcon } from '@/components/base'
import { useFormat, useI18n } from '@/composables'
import { MISSION_TYPES } from '@/mocks'

defineProps({
  mission: { type: Object, required: true },
  index: { type: Number, default: 0 },
})

const emit = defineEmits(['action'])
const { isVi, locale, pickLocale, t } = useI18n()
const { fmtDate } = useFormat()

function formatDeadline(deadline) {
  if (!deadline) return ''
  if (/^\d{4}-\d{2}-\d{2}/.test(deadline)) return fmtDate(deadline)
  return locale.value === 'en' && deadline === 'Hôm nay' ? 'Today' : deadline
}
</script>

<template>
  <BaseCard
    padded
    class="m-card stagger-in"
    :class="{ done: mission.completed }"
    :style="{ '--i': Math.min(index + 1, 8) }"
  >
    <div class="m-row">
      <span class="lg-ico lg-sm" :class="mission.tone || 'lg-emerald'">
        <BaseIcon :name="mission.icon || 'sparkle'" :size="18" />
      </span>

      <div class="m-body">
        <div class="m-head-line">
          <strong class="m-name">{{ pickLocale(mission.title) }}</strong>
          <span class="m-reward" :class="{ done: mission.completed }">
            <BaseIcon :name="mission.completed ? 'check' : 'coin'" :size="11" />
            +{{ mission.rewardPoints }}{{ isVi ? 'đ' : ' pts' }}
          </span>
        </div>
        <p class="m-desc">{{ pickLocale(mission.desc || mission.description) }}</p>
        <div class="m-cond">
          <span>{{ pickLocale(mission.condition) }}</span>
          <span v-if="mission.deadline" class="m-deadline">
            · {{ t('missions.deadline') }}: {{ formatDeadline(mission.deadline) }}
          </span>
        </div>
      </div>
    </div>

    <div class="m-foot">
      <div class="m-prog-wrap">
        <div class="m-prog-bar">
          <span
            class="m-prog-fill"
            :style="{
              inlineSize: `${mission.target > 0 ? Math.min(100, Math.round(((mission.progress || 0) / mission.target) * 100)) : 0}%`,
            }"
          ></span>
        </div>
        <span class="m-prog-txt">{{ mission.progress }}/{{ mission.target }}</span>
      </div>

      <span v-if="mission.completed" class="m-done-badge">
        <BaseIcon name="check" :size="12" /> {{ t('missions.doneBadge') }}
      </span>
      <BaseButton v-else size="sm" variant="secondary" @click="emit('action', mission)">
        {{ mission.type === MISSION_TYPES.DAILY_CHECKIN ? t('missions.checkinNow') : t('missions.goBtn') }}
      </BaseButton>
    </div>
  </BaseCard>
</template>

<style scoped>
.m-card { display: grid; gap: 0.8571rem; border-radius: 1.4286rem; }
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
</style>
