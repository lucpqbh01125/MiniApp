<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { BaseIcon } from '@/components/base'
import { useI18n, useImageZoomGesture, useMobileShell } from '@/composables'
import { APP_LIMITS } from '@/constants'
import { resolvePublicImage } from '@/utils'

const props = defineProps({
  open: Boolean,
  image: { type: String, required: true },
  images: { type: Array, default: () => [] },
  activeIndex: { type: Number, default: 0 },
  label: { type: String, default: '' },
})
const emit = defineEmits(['close', 'update:activeIndex'])

const { isVi } = useI18n()
const { mountedShell } = useMobileShell()

function normalizeIndex(val) {
  return Number.isInteger(val) && val >= 0 ? val : 0
}

const currentIdx = ref(normalizeIndex(props.activeIndex))

const items = computed(() => {
  if (Array.isArray(props.images) && props.images.length) return props.images
  return [{ src: props.image, label: props.label }]
})

const activeItem = computed(() => items.value[currentIdx.value] || items.value[0])

const {
  scale,
  dragging,
  imgTransform,
  setZoom,
  resetView,
  onWheel,
  onTouchStart,
  onTouchMove,
  onTouchEnd,
  onMouseDown,
  onMouseMove,
  onMouseUp,
  onMouseLeave,
  onDblClick,
} = useImageZoomGesture({
  getItemCount: () => items.value.length,
  onStep: stepIdx,
})

function selectIdx(idx) {
  currentIdx.value = idx
  emit('update:activeIndex', idx)
  resetView()
}

function stepIdx(delta) {
  const total = items.value.length
  if (total <= 1) return
  selectIdx((currentIdx.value + delta + total) % total)
}

watch(
  () => props.activeIndex,
  (val) => {
    currentIdx.value = normalizeIndex(val)
  },
)

watch(
  () => props.open,
  (val) => {
    if (val) {
      currentIdx.value = normalizeIndex(props.activeIndex)
      resetView()
    }
  },
)

function onKeydown(keyboardEvent) {
  if (!props.open) return
  if (keyboardEvent.key === 'Escape') emit('close')
  else if (keyboardEvent.key === 'ArrowLeft') stepIdx(-1)
  else if (keyboardEvent.key === 'ArrowRight') stepIdx(1)
}

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
})
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
  <Teleport v-if="mountedShell" to=".mobile-shell">
    <Transition name="ios-sheet">
      <div
        v-if="open"
        class="zoom-backdrop"
        role="dialog"
        aria-modal="true"
        :aria-label="label"
        @click.self="emit('close')"
      >
        <header class="zoom-bar">
          <div class="zoom-head-info">
            <span class="zoom-title">{{ label }}</span>
            <small v-if="items.length > 1" class="zoom-sub">
              {{ currentIdx + 1 }}/{{ items.length }} · {{ activeItem.label }}
            </small>
          </div>
          <button type="button" class="zoom-close" :aria-label="isVi ? 'Đóng' : 'Close'" @click="emit('close')">
            <BaseIcon name="close" :size="18" />
          </button>
        </header>

        <div
          class="zoom-stage"
          :class="{ zoomed: scale > 1, dragging }"
          @wheel.prevent="onWheel"
          @touchstart.prevent="onTouchStart"
          @touchmove.prevent="onTouchMove"
          @touchend="onTouchEnd"
          @touchcancel="onTouchEnd"
          @mousedown="onMouseDown"
          @mousemove="onMouseMove"
          @mouseup="onMouseUp"
          @mouseleave="onMouseLeave"
          @dblclick="onDblClick"
        >
          <img
            :src="resolvePublicImage(activeItem.src)"
            :alt="`${label} - ${activeItem.label}`"
            class="zoom-img"
            :style="imgTransform"
            draggable="false"
          />
        </div>

        <!-- 5-Thumbnail Switcher inside Lightbox -->
        <div v-if="items.length > 1" class="zoom-thumbs">
          <button
            v-for="(item, idx) in items"
            :key="item.src"
            type="button"
            class="zt-btn"
            :class="{ active: idx === currentIdx }"
            :aria-label="item.label"
            @click="selectIdx(idx)"
          >
            <img :src="resolvePublicImage(item.src)" :alt="item.label" loading="lazy" decoding="async" />
          </button>
        </div>

        <footer class="zoom-controls">
          <button
            type="button"
            class="zc-btn"
            :disabled="scale <= APP_LIMITS.imageZoomMinScale"
            :aria-label="isVi ? 'Thu nhỏ' : 'Zoom out'"
            @click="setZoom(scale - APP_LIMITS.imageZoomButtonStep)"
          >
            <BaseIcon name="zoomOut" :size="16" />
          </button>
          <button
            v-for="zoomLevel in APP_LIMITS.imageZoomLevels"
            :key="zoomLevel"
            type="button"
            class="zc-pill"
            :class="{ active: Math.round(scale) === zoomLevel }"
            @click="setZoom(zoomLevel)"
          >
            {{ zoomLevel }}×
          </button>
          <button
            type="button"
            class="zc-btn"
            :disabled="scale >= APP_LIMITS.imageZoomMaxScale"
            :aria-label="isVi ? 'Phóng to' : 'Zoom in'"
            @click="setZoom(scale + APP_LIMITS.imageZoomButtonStep)"
          >
            <BaseIcon name="zoomIn" :size="16" />
          </button>
        </footer>
        <p class="zoom-hint">
          {{ isVi ? 'Chụm 2 ngón, chạm đúp hoặc chọn 2×–4× để phóng to sắc nét' : 'Pinch, double-tap, or choose 2×–4× to zoom in' }}
        </p>
      </div>
    </Transition>
  </Teleport>
</template>

<style>
.zoom-backdrop {
  position: fixed;
  inset: 0;
  z-index: 80;
  background: var(--c-forest-a95-28);
  backdrop-filter: blur(1.2857rem);
  -webkit-backdrop-filter: blur(1.2857rem);
  display: flex;
  flex-direction: column;
  color: var(--c-white);
  padding-block: max(0.7143rem, var(--safe-top)) max(0.8571rem, var(--safe-bottom));
}
@media (min-width: 32.5rem) and (min-height: 35rem) {
  .zoom-backdrop {
    position: absolute;
    border-radius: 3.1429rem;
    padding-block-start: 3rem;
  }
}

.zoom-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.7143rem;
  padding: 0.7143rem 1rem 0.4286rem;
  flex: none;
}
.zoom-head-info {
  display: grid;
  min-inline-size: 0;
}
.zoom-title {
  font-size: 0.96rem;
  font-weight: 740;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.zoom-sub {
  font-size: 0.7771rem;
  color: var(--c-gold-4);
  font-weight: 680;
}
.zoom-close {
  flex: none;
  inline-size: 2.4286rem;
  block-size: 2.4286rem;
  border-radius: 50%;
  border: 0.0714rem solid var(--c-white-a22);
  background: var(--c-white-a12);
  color: var(--c-white);
  display: grid;
  place-items: center;
  cursor: pointer;
}

.zoom-stage {
  flex: 1;
  min-block-size: 0;
  overflow: hidden;
  display: grid;
  place-items: center;
  padding: 0.7143rem 0.8571rem;
  touch-action: none;
  user-select: none;
  cursor: zoom-in;
}
.zoom-stage.zoomed { cursor: grab; }
.zoom-stage.dragging { cursor: grabbing; }
.zoom-img {
  max-inline-size: 100%;
  max-block-size: 100%;
  object-fit: contain;
  border-radius: 1.1429rem;
  background: var(--c-forest-2);
  padding: 0;
  box-shadow: 0 1.7143rem 3.8571rem var(--c-black-a56);
  transform-origin: center center;
  transition: transform .14s ease-out;
  will-change: transform;
}
.zoom-stage.dragging .zoom-img { transition: none; }

.zoom-thumbs {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.4286rem;
  padding: 0.2857rem var(--page-px) 0.1429rem;
  flex: none;
}
.zt-btn {
  inline-size: clamp(2.65rem, 12vw, 3.2857rem);
  block-size: clamp(2.65rem, 12vw, 3.2857rem);
  padding: 0;
  border-radius: 0.7143rem;
  border: 0.1429rem solid var(--c-white-a16);
  background: var(--c-forest-2);
  overflow: hidden;
  opacity: .58;
  cursor: pointer;
  transition: opacity .16s ease, border-color .16s ease, transform .15s ease;
}
.zt-btn.active {
  opacity: 1;
  border-color: var(--c-emerald-18);
  transform: scale(1.06);
}
.zt-btn img {
  inline-size: 100%;
  block-size: 100%;
  object-fit: cover;
  display: block;
}

.zoom-controls {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.5714rem 1rem 0.2857rem;
  flex: none;
}
.zc-btn,
.zc-pill {
  min-block-size: 2.2857rem;
  border-radius: 71.3571rem;
  border: 0.0714rem solid var(--c-white-a20);
  background: var(--c-white-a12);
  color: var(--c-white);
  font-size: 0.8686rem;
  font-weight: 760;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}
.zc-btn { inline-size: 2.4286rem; }
.zc-btn:disabled { opacity: .35; cursor: not-allowed; }
.zc-pill { padding-inline: 0.7857rem; }
.zc-pill.active {
  background: linear-gradient(135deg, var(--c-emerald-1), var(--c-emerald-2));
  border-color: transparent;
}
.zoom-hint {
  margin: 0;
  padding: 0.1429rem 1rem 0.5714rem;
  text-align: center;
  font-size: 0.7771rem;
  color: var(--c-white-a62);
}
</style>
