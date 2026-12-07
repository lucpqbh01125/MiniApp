<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { BaseButton, BaseIcon, BaseNotice } from '@/components/base'
import { useFormat, useI18n, useShare, useToast } from '@/composables'
import { NEWS_CATEGORY_KEYS, ROUTE_PATHS, STORE_INFO } from '@/constants'
import { newsService } from '@/services'
import { activeUserId } from '@/stores'
import { resolvePublicImage } from '@/utils'

const props = defineProps({
  article: { type: Object, required: true },
})

const { t } = useI18n()
const { fmtDate } = useFormat()
const { shareContent } = useShare()
const { notify } = useToast()

const READ_MS = 30000
const elapsedMs = ref(0)
const justAwarded = ref(false)
const mountedShell = ref(false)
let timer = null

// Draggable floating coin position (px from left/top of .mobile-shell or viewport)
const coinEl = ref(null)
const pos = ref({ x: null, y: null })
const dragging = ref(false)
let dragStart = null
let moved = false

const categoryLabel = computed(() =>
  NEWS_CATEGORY_KEYS[props.article.category]
    ? t(NEWS_CATEGORY_KEYS[props.article.category])
    : props.article.category,
)
const isRewarded = computed(() => newsService.isRewarded(props.article.id))
const isLiked = computed(() => newsService.isLiked(props.article.id))
const viewsCount = computed(() => newsService.getViews(props.article))
const likesCount = computed(() => newsService.getLikes(props.article))
const remainingSec = computed(() => Math.max(0, Math.ceil((READ_MS - elapsedMs.value) / 1000)))
const progressRatio = computed(() => (isRewarded.value ? 1 : Math.min(1, elapsedMs.value / READ_MS)))

// SVG circle metrics (r = 25, circumference ~ 157.08)
const RING_R = 25
const RING_C = 2 * Math.PI * RING_R
const dashOffset = computed(() => RING_C * (1 - progressRatio.value))

const coinStyle = computed(() => {
  if (pos.value.x === null || pos.value.y === null) return {}
  return {
    insetInlineStart: `${(pos.value.x / 14).toFixed(4)}rem`,
    insetBlockStart: `${(pos.value.y / 14).toFixed(4)}rem`,
    insetInlineEnd: 'auto',
    insetBlockEnd: 'auto',
  }
})

function getBounds() {
  const isDesktopShell = window.innerWidth >= 520
  const shell = isDesktopShell ? document.querySelector('.mobile-shell') : null
  if (shell) {
    const r = shell.getBoundingClientRect()
    return {
      left: r.left + 14,
      top: r.top + 96,
      width: r.width - 28,
      height: r.height - 178,
      originX: r.left,
      originY: r.top,
    }
  }
  return {
    left: 10,
    top: 66,
    width: window.innerWidth - 20,
    height: window.innerHeight - 150,
    originX: 0,
    originY: 0,
  }
}

function onPointerDown(e) {
  if (e.button && e.button !== 0) return
  const el = coinEl.value
  if (!el) return
  const rect = el.getBoundingClientRect()
  const bounds = getBounds()
  dragging.value = true
  moved = false
  dragStart = {
    px: e.clientX,
    py: e.clientY,
    startX: rect.left - bounds.originX,
    startY: rect.top - bounds.originY,
    w: rect.width,
    h: rect.height,
  }
  el.setPointerCapture?.(e.pointerId)
}

function onPointerMove(e) {
  if (!dragging.value || !dragStart) return
  const dx = e.clientX - dragStart.px
  const dy = e.clientY - dragStart.py
  if (Math.abs(dx) > 5 || Math.abs(dy) > 5) moved = true
  if (!moved) return

  const bounds = getBounds()
  const minX = bounds.left - bounds.originX
  const maxX = minX + bounds.width - dragStart.w
  const minY = bounds.top - bounds.originY
  const maxY = minY + bounds.height - dragStart.h

  pos.value = {
    x: Math.max(minX, Math.min(maxX, dragStart.startX + dx)),
    y: Math.max(minY, Math.min(maxY, dragStart.startY + dy)),
  }
}

function onPointerUp(e) {
  if (!dragging.value) return
  dragging.value = false
  coinEl.value?.releasePointerCapture?.(e.pointerId)
  if (!moved) {
    if (isRewarded.value) {
      notify(`Đã nhận +${props.article.rewardPoints || 10} điểm đọc bài viết này (chỉ cộng 1 lần).`)
    } else {
      notify(`Đọc thêm ${remainingSec.value} giây nữa để nhận +${props.article.rewardPoints || 10} điểm!`)
    }
  }
}

function stopTimer() {
  if (timer) {
    clearInterval(timer)
    timer = null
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
  timer = setInterval(() => {
    const now = Date.now()
    if (typeof document !== 'undefined' && document.hidden) {
      lastTickAt = now
      return
    }
    const delta = Math.min(500, Math.max(0, now - lastTickAt))
    lastTickAt = now
    elapsedMs.value += delta
    if (elapsedMs.value >= READ_MS) {
      stopTimer()
      const res = newsService.completeReadingReward(article)
      if (res.awarded) {
        justAwarded.value = true
        notify(`Chúc mừng! Bạn vừa nhận +${res.points} điểm đọc bài viết`)
      }
    }
  }, 100)
}

watch(
  () => [props.article?.id, activeUserId.value],
  () => startReadingSession(props.article),
  { immediate: true },
)

onMounted(() => {
  mountedShell.value = Boolean(document.querySelector('.mobile-shell'))
})

onBeforeUnmount(stopTimer)

function onToggleLike() {
  const liked = newsService.toggleLike(props.article)
  notify(liked ? 'Đã thích bài viết' : 'Đã bỏ thích bài viết')
}

function onShare() {
  shareContent({
    title: props.article.title,
    url: location.href,
    copiedMsg: t('news.copiedLink'),
  })
}
</script>

<template>
  <article class="article">
    <p class="eyebrow">{{ categoryLabel }}</p>
    <h1 class="page-title">{{ article.title }}</h1>

    <div class="meta-bar">
      <span class="meta-author">{{ article.author || STORE_INFO.name }}</span>
      <span>· {{ fmtDate(article.date) }}</span>
      <span>· {{ t('news.readTime', { min: article.read }) }}</span>
      <span>· {{ viewsCount }} lượt xem</span>
    </div>

    <img
      class="cover"
      :src="resolvePublicImage(article.image)"
      :alt="article.title"
      width="960"
      height="540"
      fetchpriority="high"
    />

    <p class="lead">{{ article.excerpt }}</p>

    <template v-for="(block, idx) in (Array.isArray(article.body) ? article.body : [])" :key="idx">
      <h2 v-if="block[0] === 'h'">{{ block[1] }}</h2>
      <p v-else>{{ block[1] }}</p>
    </template>

    <BaseNotice tone="warn" icon="alert">{{ t('news.disclaimer') }}</BaseNotice>

    <div class="row wrap actions">
      <button
        type="button"
        class="like-btn"
        :class="{ active: isLiked }"
        :aria-pressed="isLiked"
        @click="onToggleLike"
      >
        <BaseIcon name="heart" :size="15" />
        <span>{{ isLiked ? 'Đã thích' : 'Thích' }} ({{ likesCount }})</span>
      </button>
      <BaseButton :to="ROUTE_PATHS.CROP_REPORT" icon="camera" size="sm">{{ t('news.askTech') }}</BaseButton>
      <BaseButton variant="ghost" icon="share" size="sm" @click="onShare">{{ t('common.share') }}</BaseButton>
    </div>

    <!-- Floating Draggable Circular Reading Reward Coin (stays visible while scrolling!) -->
    <Teleport v-if="mountedShell" to=".mobile-shell">
      <div
        ref="coinEl"
        class="read-coin-orb"
        :class="{ done: isRewarded, fresh: justAwarded, dragging }"
        :style="coinStyle"
        role="status"
        aria-live="polite"
        :aria-label="isRewarded ? 'Đã nhận điểm đọc tin' : `Còn ${remainingSec} giây để nhận điểm`"
        @pointerdown="onPointerDown"
        @pointermove="onPointerMove"
        @pointerup="onPointerUp"
        @pointercancel="onPointerUp"
      >
        <svg class="coin-svg" viewBox="0 0 58 58" aria-hidden="true">
          <circle class="coin-track" cx="29" cy="29" :r="RING_R" />
          <circle
            class="coin-arc"
            cx="29"
            cy="29"
            :r="RING_R"
            :stroke-dasharray="RING_C"
            :stroke-dashoffset="dashOffset"
          />
        </svg>

        <div class="coin-core">
          <template v-if="isRewarded">
            <BaseIcon name="check" :size="17" class="coin-check" />
            <span class="coin-lbl">+{{ article.rewardPoints || 10 }}đ</span>
          </template>
          <template v-else>
            <BaseIcon name="coin" :size="15" class="coin-gold" />
            <span class="coin-sec">{{ remainingSec }}s</span>
          </template>
        </div>

        <span v-if="!isRewarded" class="coin-tag">+{{ article.rewardPoints || 10 }}đ</span>
      </div>
    </Teleport>
  </article>
</template>

<style scoped>
.meta-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.2857rem 0.4286rem;
  margin: 0.4286rem 0 1rem;
  font-size: 0.8914rem;
  color: var(--ink-3);
}
.meta-author {
  font-weight: 700;
  color: var(--green-700);
}
.cover { border-radius: 1.2857rem; inline-size: 100%; aspect-ratio: 16 / 9; object-fit: cover; box-shadow: var(--shadow-sm); }
.lead { font-size: 1.1429rem; color: var(--ink-2); margin-block: 1rem; font-weight: 550; }
.article h2 { font-size: 1.2343rem; margin-block: 1.2857rem 0.4286rem; color: var(--ink); }
.article p { font-size: 1.0743rem; line-height: 1.62; }
.actions { margin-block-start: 1.1429rem; }
.like-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.4286rem;
  padding: 0.5714rem 1rem;
  border-radius: 71.3571rem;
  border: 0.0714rem solid var(--line);
  background: var(--card);
  color: var(--ink-2);
  font-size: 0.9371rem;
  font-weight: 700;
  cursor: pointer;
  transition: transform .15s ease, background .18s ease, color .18s ease, border-color .18s ease;
}
.like-btn:active { transform: scale(.95); }
.like-btn.active {
  background: var(--c-rose-5);
  border-color: var(--c-rose-a35-7);
  color: var(--c-rose-2);
}
</style>

<style>
/* Floating draggable reading progress coin inside .mobile-shell — defaults at upper quarter (~26% from top) */
.read-coin-orb {
  position: fixed;
  inset-inline-end: 1rem;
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
@media (min-width: 32.5rem) {
  .read-coin-orb {
    position: absolute;
    inset-inline-end: 1.2857rem;
    inset-block-start: 25%;
  }
}

.coin-svg {
  position: absolute;
  inset: 0;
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
  position: relative;
  z-index: 2;
  display: grid;
  justify-items: center;
  line-height: 1;
  gap: 0.0714rem;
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
