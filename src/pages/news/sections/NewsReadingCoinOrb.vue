<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { BaseIcon } from '@/components/base'
import { useFloatingDrag, useI18n, useMemberFacade, useMobileShell, useToast } from '@/composables'
import { LOYALTY_RULES, UI_TIMING } from '@/constants'
import { newsService } from '@/services'

const props = defineProps({
  article: { type: Object, required: true },
})

const { isVi } = useI18n()
const { activeUserId } = useMemberFacade()
const { notify } = useToast()
const { mountedShell } = useMobileShell()

const READ_DURATION_MS = LOYALTY_RULES.newsReadDurationMs
const RING_RADIUS = 23
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS

const elapsedMs = ref(0)
const justAwarded = ref(false)
let readingTimer = null

const isRewarded = computed(() => newsService.isRewarded(props.article?.id))
const rewardPoints = computed(() => {
  const raw = props.article?.rewardPoints
  return raw === null || raw === undefined || raw === ''
    ? LOYALTY_RULES.newsReadRewardPoints
    : Number(raw)
})
const progress = computed(() => (isRewarded.value ? 1 : Math.min(1, elapsedMs.value / READ_DURATION_MS)))
const remainingSec = computed(() => Math.max(0, Math.ceil((READ_DURATION_MS - elapsedMs.value) / 1000)))
const dashOffset = computed(() => RING_CIRCUMFERENCE * (1 - progress.value))

const {
  elRef: coinEl,
  dragging,
  style: coinStyle,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
} = useFloatingDrag({
  threshold: UI_TIMING.floatingDragTapThresholdPx,
  onTap() {
    if (isRewarded.value) {
      notify(
        isVi.value
          ? `Đã nhận +${rewardPoints.value} điểm đọc bài viết này (chỉ cộng 1 lần).`
          : `Already claimed +${rewardPoints.value} reading points for this article.`,
      )
    } else {
      notify(
        isVi.value
          ? `Đọc thêm ${remainingSec.value} giây nữa để nhận +${rewardPoints.value} điểm!`
          : `Read ${remainingSec.value}s more to earn +${rewardPoints.value} points!`,
      )
    }
  },
})

function stopTimer() {
  if (readingTimer) {
    clearInterval(readingTimer)
    readingTimer = null
  }
}

function startReadingSession(article) {
  stopTimer()
  elapsedMs.value = 0
  justAwarded.value = false
  if (!article?.id) return

  newsService.recordView(article)
  if (newsService.isRewarded(article.id)) return

  let lastTickAt = Date.now()
  readingTimer = setInterval(() => {
    const now = Date.now()
    if (typeof document !== 'undefined' && document.hidden) {
      lastTickAt = now
      return
    }
    const deltaMs = Math.min(UI_TIMING.newsReadingMaxTickDeltaMs, Math.max(0, now - lastTickAt))
    lastTickAt = now
    elapsedMs.value += deltaMs
    if (elapsedMs.value >= READ_DURATION_MS) {
      stopTimer()
      const rewardResult = newsService.completeReadingReward(article)
      if (rewardResult.awarded) {
        justAwarded.value = true
        notify(
          isVi.value
            ? `Chúc mừng! Bạn vừa nhận +${rewardResult.points} điểm đọc bài viết`
            : `Congrats! You earned +${rewardResult.points} reading points`,
        )
      }
    }
  }, UI_TIMING.newsReadingTickIntervalMs)
}

watch(
  () => [props.article?.id, activeUserId.value],
  () => startReadingSession(props.article),
  { immediate: true },
)

onBeforeUnmount(stopTimer)
</script>

<template>
  <Teleport v-if="mountedShell" to=".mobile-shell">
    <div
      ref="coinEl"
      class="read-coin-orb"
      :class="{ done: isRewarded, fresh: justAwarded, dragging }"
      :style="coinStyle"
      role="status"
      aria-live="polite"
      :aria-label="
        isRewarded
          ? isVi
            ? 'Đã nhận điểm đọc tin'
            : 'Reading points claimed'
          : isVi
            ? `Còn ${remainingSec} giây để nhận điểm`
            : `${remainingSec} seconds left to earn points`
      "
      @pointerdown="onPointerDown"
      @pointermove="onPointerMove"
      @pointerup="onPointerUp"
      @pointercancel="onPointerCancel"
    >
      <svg class="coin-svg" viewBox="0 0 58 58" aria-hidden="true">
        <circle class="coin-track" cx="29" cy="29" :r="RING_RADIUS" />
        <circle
          class="coin-arc"
          cx="29"
          cy="29"
          :r="RING_RADIUS"
          :stroke-dasharray="RING_CIRCUMFERENCE"
          :stroke-dashoffset="dashOffset"
        />
      </svg>

      <div class="coin-core">
        <template v-if="isRewarded">
          <BaseIcon name="check" :size="17" class="coin-check" />
          <span class="coin-lbl">+{{ rewardPoints }}{{ isVi ? 'đ' : ' pts' }}</span>
        </template>
        <template v-else>
          <BaseIcon name="coin" :size="15" class="coin-gold" />
          <span class="coin-sec">{{ remainingSec }}s</span>
        </template>
      </div>

      <span v-if="!isRewarded" class="coin-tag">+{{ rewardPoints }}{{ isVi ? 'đ' : ' pts' }}</span>
    </div>
  </Teleport>
</template>

<style>
.read-coin-orb {
  position: fixed;
  inset-inline-end: max(var(--page-px), var(--safe-right));
  inset-block-start: 26%;
  z-index: 48;
  inline-size: 4.1429rem;
  block-size: 4.1429rem;
  border-radius: 50%;
  background: var(--c-white-a94);
  backdrop-filter: saturate(180%) blur(1rem);
  -webkit-backdrop-filter: saturate(180%) blur(1rem);
  box-shadow:
    0 0.7143rem 1.8571rem -0.4286rem var(--c-amber-a46-4),
    0 0.2857rem 0.8571rem var(--c-sky-a14-8),
    inset 0 0.0714rem 0.0714rem var(--c-white);
  display: grid;
  place-items: center;
  cursor: grab;
  user-select: none;
  touch-action: none;
  transition: transform .18s var(--spring-bounce), box-shadow .2s ease;
}
.read-coin-orb.dragging {
  cursor: grabbing;
  transform: scale(1.08);
  transition: none;
}
.read-coin-orb.done {
  background: linear-gradient(145deg, var(--c-emerald-5), var(--c-emerald-4));
  box-shadow:
    0 0.7143rem 1.7143rem -0.4286rem var(--c-emerald-a45-23),
    0 0.2143rem 0.7143rem var(--c-sky-a12-9);
}
.read-coin-orb.fresh {
  animation: coin-pop .55s var(--spring-bounce);
}
@media (min-width: 32.5rem) and (min-height: 35rem) {
  .read-coin-orb {
    position: absolute;
    inset-inline-end: 1.2857rem;
    inset-block-start: 25%;
  }
}
.coin-svg {
  display: block;
  inline-size: 100%;
  block-size: 100%;
  transform: rotate(-90deg);
}
.coin-track {
  fill: none;
  stroke: var(--c-amber-a18-5);
  stroke-width: 4.5;
}
.read-coin-orb.done .coin-track {
  stroke: var(--c-emerald-a20-15);
}
.coin-arc {
  fill: none;
  stroke: var(--c-amber-1);
  stroke-width: 4.5;
  stroke-linecap: round;
  transition: stroke-dashoffset .12s linear, stroke .25s ease;
}
.read-coin-orb.done .coin-arc {
  stroke: var(--c-emerald-2);
}
.coin-core {
  position: absolute;
  inset: 0;
  z-index: 2;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  line-height: 1;
  gap: 0.0714rem;
  text-align: center;
}
.coin-gold { color: var(--c-amber-8); }
.coin-sec {
  font-size: 0.8rem;
  font-weight: 850;
  color: var(--c-amber-7);
  font-variant-numeric: tabular-nums;
}
.coin-check { color: var(--c-emerald-2); }
.coin-lbl {
  font-size: 0.7314rem;
  font-weight: 850;
  color: var(--c-forest-1);
}
.coin-tag {
  position: absolute;
  inset-block-start: -0.5rem;
  inset-inline-end: -0.5rem;
  padding: 0.1429rem 0.4286rem;
  border-radius: 71.3571rem;
  background: linear-gradient(135deg, var(--c-amber-1), var(--c-amber-3));
  color: var(--c-white);
  font-size: 0.6629rem;
  font-weight: 850;
  border: 0.1071rem solid var(--c-white);
  box-shadow: 0 0.2143rem 0.5714rem var(--c-amber-a36-6);
  pointer-events: none;
}
@keyframes coin-pop {
  0% { transform: scale(.86); }
  50% { transform: scale(1.18); }
  100% { transform: scale(1); }
}
</style>
